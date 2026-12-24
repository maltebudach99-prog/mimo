// MIMO – Update der Spieldateien (Desktop-Version, seit 0.6 Etappe A Teil 2a). Läuft nur im Hauptprozess.
// Kleine Updates tauschen nur die Spieldateien: mitgeliefert ist <resources>\game, ein Paket liegt unter <userData>\Spiel\<Version>\.
// MIMO.exe und der Hauptprozess (resources\app: main.js, preload.js, diese Datei) werden nie getauscht – Smart App Control prüft nur
// Programmdateien. Aus Spiel\ wird nie Code im Hauptprozess geladen (kein require, kein preload): das Paket läuft nur als Spielseite.
//
// Ablauf: chooseAtStart() wählt beim Start genau EINEN Spielordner (main.js friert ihn als GAME_DIR ein). Das Spiel meldet „bereit“
// auf dem Titel; fehlt das beim Probelauf einer neuen Fassung (Ladefehler, Absturz, 60 s ohne „bereit“ oder zwei Starts ohne „bereit“),
// startet beim nächsten Mal die vorige Fassung und das Paket gilt als defekt. Die Abfrage (GitHub releases/latest) liefert Tag und
// Anhänge; geladen wird nur mit Einstellung „Updates laden“. Prüfung vor jedem Schreiben: Ed25519-Signatur über Version, minDesktop,
// ZIP-Hash und Manifest-Hash (vor dem Lesen des ZIP), dann ZIP-Leser mit Grenzen, dann jede Datei gegen das Manifest (beide Richtungen).
// Umschalten ist nur das atomare Umbenennen von zustand.json – „Strom weg“ in jedem Schritt lässt die alte Fassung aktiv.
// Diese Datei lädt Electron erst in init(): ZIP-Leser, Prüfungen und Wahl sind mit reinem Node testbar (tests/updater.node.js).
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const ZIP_NAME = 'MIMO-spieldaten.zip';
const SHA_NAME = 'MIMO-spieldaten.zip.sha256.txt';
const MANIFEST = 'spieldaten.json';
const SIGNATURE = 'signatur.txt'; // = die signierte .sha256.txt des Pakets, liegt im Ordner und wird bei jedem Start erneut geprüft
const STATE_FILE = 'zustand.json';
const SPIEL_DIR = 'Spiel';
const VORAB_FILE = 'vorabtest.json'; // <userData>\vorabtest.json { "tag": "v0.6.1" } – nur von Hand angelegt (Vorab-Testweg, siehe check())
const REPO = 'maltebudach99-prog/mimo';
const API_PATH = `/repos/${REPO}/releases/latest`;
const API_TAG_PATH = `/repos/${REPO}/releases/tags/`; // nur Vorabtest: genau der Tag aus vorabtest.json
const DOWNLOAD_PATH = `/${REPO}/releases/download/`;
const DOWNLOAD_HOSTS = ['objects.githubusercontent.com', 'release-assets.githubusercontent.com']; // geprüft 19.12.2026: github.com → release-assets
const DOWNLOAD_PAGE = 'https://mimofantasy.de/download.html';
const SIGN_CONTEXT = 'mimo-spieldaten:1';

const LIMITS = Object.freeze({
  zipBytes: 20 * 1024 * 1024, entries: 500, fileBytes: 8 * 1024 * 1024, totalBytes: 40 * 1024 * 1024,
  shaBytes: 4096, apiBytes: 1024 * 1024, manifestBytes: 512 * 1024, stateBytes: 64 * 1024, nameLength: 180,
});
const NET = Object.freeze({ apiTimeoutMs: 10000, totalMs: 120000, idleMs: 20000, maxHops: 5, maxAttempts: 3, recheckMs: 3000 });
const READY_MS = 60000;           // Entscheidung 6: 60 s nach Laden der Seite
const KEEP_LIST = 20;             // ok/defekt: nur die letzten Einträge
const MODES = ['off', 'notice', 'download'];
const RETRY_CODES = new Set(['EPERM', 'EBUSY', 'EACCES', 'ENOTEMPTY']);

const VERSION_RE = /^(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/;           // Ordnernamen und gespeicherte Versionen (immer dreiteilig)
const TAG_RE = /^v(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?$/;          // Release-Tag: v0.6 / v0.6.1
const HEX64 = /^[0-9a-f]{64}$/;
const RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9]|conin\$|conout\$)(\..*)?$/i; // reservierte Windows-Namen
const FORBIDDEN_EXT = new Set(['.exe', '.dll', '.node', '.asar', '.cjs', '.mjs', '.bat', '.cmd', '.ps1', '.lnk', '.com', '.scr']);

class CheckError extends Error {} // Datei beschädigt/ungültig → „Datei beschädigt“
class NetError extends Error {}   // Laden fehlgeschlagen → „Update fehlgeschlagen“

// ---------- Versionen ----------
function parseVersion(text) {
  const s = String(text == null ? '' : text).trim();
  const m = /^v?(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?$/.exec(s);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}
function versionName(v) { return v ? v.join('.') : null; }
function compareVersions(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  return 0;
}
function isNewer(a, b) { return compareVersions(a, b) > 0; }
function isVersionName(s) { return typeof s === 'string' && VERSION_RE.test(s); }

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

// ---------- CRC32 (eigene Tabelle, unabhängig von der Node-Version) ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// ---------- Erlaubte Dateien ----------
// Nur einfache relative Pfade aus [A-Za-z0-9_.-], kein „.“/„..“, kein Punkt am Ende, keine reservierten Namen, Endung klein.
// .html/.webmanifest nur oben, .js nur unter js/, .css nur unter css/, Bilder nur unter assets/, .json nur spieldaten.json.
function checkName(name) {
  if (typeof name !== 'string' || !name || name.length > LIMITS.nameLength) throw new CheckError('Name');
  const parts = name.split('/');
  for (const part of parts) {
    if (!/^[A-Za-z0-9_.-]+$/.test(part) || part === '.' || part === '..' || part.endsWith('.') || RESERVED.test(part)) {
      throw new CheckError(`Pfad: ${name}`);
    }
  }
  const ext = path.posix.extname(name);
  if (ext !== ext.toLowerCase() || FORBIDDEN_EXT.has(ext.toLowerCase())) throw new CheckError(`Endung: ${name}`);
  const top = parts.length === 1;
  const ok = (top && (ext === '.html' || ext === '.webmanifest'))
    || (!top && ext === '.js' && parts[0] === 'js')
    || (!top && ext === '.css' && parts[0] === 'css')
    || (!top && (ext === '.png' || ext === '.jpg') && parts[0] === 'assets')
    || name === MANIFEST;
  if (!ok) throw new CheckError(`Datei nicht erlaubt: ${name}`);
  return name;
}

// ---------- ZIP-Leser (zentrales Verzeichnis + inflateRaw, ohne Zusatzpaket) ----------
// Lehnt ab: zu groß, ZIP64, verschlüsselt, Data-Descriptor, Methode ≠ 0/8, mehrere Datenträger, Offsets außerhalb, überlappende
// Daten, lokaler Kopf ≠ Verzeichnis, doppelte Namen (auch nur Groß-/Kleinschreibung), Länge/CRC falsch, unzulässige Namen.
function readZip(buf, limits = LIMITS) {
  if (!Buffer.isBuffer(buf) || buf.length < 22) throw new CheckError('kein ZIP');
  if (buf.length > limits.zipBytes) throw new CheckError('ZIP zu groß');
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50 && i + 22 + buf.readUInt16LE(i + 20) === buf.length) { eocd = i; break; }
  }
  if (eocd < 0) throw new CheckError('kein ZIP-Ende');
  if (eocd >= 20 && buf.readUInt32LE(eocd - 20) === 0x07064b50) throw new CheckError('ZIP64');
  const disk = buf.readUInt16LE(eocd + 4);
  const cdDisk = buf.readUInt16LE(eocd + 6);
  const countHere = buf.readUInt16LE(eocd + 8);
  const count = buf.readUInt16LE(eocd + 10);
  const cdSize = buf.readUInt32LE(eocd + 12);
  const cdOffset = buf.readUInt32LE(eocd + 16);
  if (disk !== 0 || cdDisk !== 0 || countHere !== count) throw new CheckError('mehrteiliges ZIP');
  if (count === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) throw new CheckError('ZIP64');
  if (count > limits.entries) throw new CheckError('zu viele Einträge');
  if (cdOffset + cdSize !== eocd) throw new CheckError('Verzeichnis außerhalb');

  const out = new Map();
  const seen = new Set();
  const ranges = [];
  let total = 0;
  let p = cdOffset;
  for (let n = 0; n < count; n++) {
    if (p + 46 > eocd || buf.readUInt32LE(p) !== 0x02014b50) throw new CheckError('Verzeichnis kaputt');
    const flags = buf.readUInt16LE(p + 8);
    const method = buf.readUInt16LE(p + 10);
    const crc = buf.readUInt32LE(p + 16);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28);
    const xlen = buf.readUInt16LE(p + 30);
    const clen = buf.readUInt16LE(p + 32);
    const diskStart = buf.readUInt16LE(p + 34);
    const loc = buf.readUInt32LE(p + 42);
    const next = p + 46 + nlen + xlen + clen;
    if (next > eocd) throw new CheckError('Verzeichnis kaputt');
    if (flags & 0x0001 || flags & 0x0040) throw new CheckError('verschlüsselt');
    if (flags & 0x0008) throw new CheckError('Data-Descriptor');
    if (method !== 0 && method !== 8) throw new CheckError('Methode');
    if (diskStart !== 0) throw new CheckError('mehrteiliges ZIP');
    if (csize === 0xffffffff || usize === 0xffffffff || loc === 0xffffffff) throw new CheckError('ZIP64');
    const nameBytes = buf.subarray(p + 46, p + 46 + nlen);
    // Namen nur ASCII (checkName erlaubt nichts anderes); „\“ von Compress-Archive (PowerShell 5.1) → „/“
    let name = nameBytes.toString('latin1');
    if (/[^\x20-\x7e]/.test(name)) throw new CheckError('Name');
    name = name.replace(/\\/g, '/');
    p = next;

    // Lokaler Kopf: muss vor dem Verzeichnis liegen und zum Verzeichnis passen
    if (loc + 30 > cdOffset || buf.readUInt32LE(loc) !== 0x04034b50) throw new CheckError('lokaler Kopf');
    const lflags = buf.readUInt16LE(loc + 6);
    const lmethod = buf.readUInt16LE(loc + 8);
    const lcrc = buf.readUInt32LE(loc + 14);
    const lcsize = buf.readUInt32LE(loc + 18);
    const lusize = buf.readUInt32LE(loc + 22);
    const lnlen = buf.readUInt16LE(loc + 26);
    const lxlen = buf.readUInt16LE(loc + 28);
    if (lflags !== flags || lmethod !== method || lcrc !== crc || lcsize !== csize || lusize !== usize || lnlen !== nlen) {
      throw new CheckError('lokaler Kopf passt nicht');
    }
    if (!buf.subarray(loc + 30, loc + 30 + lnlen).equals(nameBytes)) throw new CheckError('lokaler Name passt nicht');
    const dataStart = loc + 30 + lnlen + lxlen;
    const dataEnd = dataStart + csize;
    if (dataEnd > cdOffset) throw new CheckError('Daten außerhalb');
    ranges.push([loc, dataEnd]);

    if (name.endsWith('/')) { // Ordner-Eintrag: nur Pfad prüfen, keine Daten
      if (usize !== 0 || csize !== 0) throw new CheckError('Ordner mit Daten');
      for (const part of name.slice(0, -1).split('/')) {
        if (!/^[A-Za-z0-9_.-]+$/.test(part) || part === '.' || part === '..' || part.endsWith('.') || RESERVED.test(part)) throw new CheckError('Pfad');
      }
      continue;
    }
    checkName(name);
    const key = name.toLowerCase();
    if (seen.has(key)) throw new CheckError(`doppelt: ${name}`);
    seen.add(key);
    if (usize > limits.fileBytes) throw new CheckError(`Datei zu groß: ${name}`);
    total += usize;
    if (total > limits.totalBytes) throw new CheckError('Summe zu groß');
    const raw = buf.subarray(dataStart, dataEnd);
    let data;
    if (method === 0) {
      if (csize !== usize) throw new CheckError('Größe');
      data = Buffer.from(raw);
    } else {
      try { data = zlib.inflateRawSync(raw, { maxOutputLength: Math.max(1, usize) }); } catch (err) { throw new CheckError(`entpacken: ${name}`); }
    }
    if (data.length !== usize || crc32(data) !== crc) throw new CheckError(`Eintrag kaputt: ${name}`);
    out.set(name, data);
  }
  if (p !== eocd) throw new CheckError('Verzeichnis kaputt');
  ranges.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) if (ranges[i][0] < ranges[i - 1][1]) throw new CheckError('überlappende Daten');
  return out;
}

// ---------- Signierte Prüfsummendatei ----------
// <zipSha>  MIMO-spieldaten.zip
// # mimo-spieldaten 1
// # version 0.6.1
// # min-desktop 0.6.0
// # manifest <sha256 von spieldaten.json>
// # ed25519 <Base64, 64 Byte>
// Signiert ist genau: mimo-spieldaten:1:<version>:<minDesktop>:<zipSha>:<manifestSha>
function parseSignedSha(text) {
  if (typeof text !== 'string' || text.length > LIMITS.shaBytes) throw new CheckError('Prüfsummendatei');
  const lines = text.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
  if (lines.length !== 6) throw new CheckError('Prüfsummendatei');
  const m0 = /^([0-9a-f]{64}) {2}MIMO-spieldaten\.zip$/.exec(lines[0]);
  const v = /^# version (\d{1,4}\.\d{1,4}\.\d{1,4})$/.exec(lines[2]);
  const d = /^# min-desktop (\d{1,4}\.\d{1,4}\.\d{1,4})$/.exec(lines[3]);
  const m = /^# manifest ([0-9a-f]{64})$/.exec(lines[4]);
  const s = /^# ed25519 ([A-Za-z0-9+/]{86}==)$/.exec(lines[5]);
  if (!m0 || lines[1] !== '# mimo-spieldaten 1' || !v || !d || !m || !s) throw new CheckError('Prüfsummendatei');
  return { zipSha: m0[1], version: v[1], minDesktop: d[1], manifestSha: m[1], signature: s[1] };
}
function signedText(info) {
  return `${SIGN_CONTEXT}:${info.version}:${info.minDesktop}:${info.zipSha}:${info.manifestSha}`;
}
// keys: KeyObjects (öffentlich, Ed25519); gültig, wenn einer passt (Ersatzschlüssel)
function verifySignature(info, keys) {
  const sig = Buffer.from(info.signature, 'base64');
  if (sig.length !== 64) return false;
  const data = Buffer.from(signedText(info), 'utf8');
  return keys.some((key) => { try { return crypto.verify(null, data, key, sig); } catch (err) { return false; } });
}
function publicKeysFrom(list) {
  const out = [];
  for (const b64 of list || []) {
    const raw = Buffer.from(String(b64), 'base64');
    if (raw.length !== 32) continue;
    try { out.push(crypto.createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: raw.toString('base64url') }, format: 'jwk' })); } catch (err) { /* ungültig */ }
  }
  return out;
}

// ---------- Manifest ----------
// { format: 1, version, minDesktop, saveFormat, globalFormat, files: { "<pfad>": "<sha256>" } }
// names: Dateinamen des Pakets OHNE spieldaten.json/signatur.txt; getData(name) → Buffer. Dateimenge = Manifest, beide Richtungen.
function checkManifest(buf, version, names, getData) {
  if (!Buffer.isBuffer(buf) || buf.length > LIMITS.manifestBytes) throw new CheckError('Manifest');
  let m;
  try { m = JSON.parse(buf.toString('utf8')); } catch (err) { throw new CheckError('Manifest'); }
  if (!m || typeof m !== 'object' || Array.isArray(m)) throw new CheckError('Manifest');
  if (m.format !== 1 || m.version !== version || !isVersionName(m.minDesktop)) throw new CheckError('Manifest');
  if (!Number.isInteger(m.saveFormat) || m.saveFormat < 1 || m.saveFormat > 1000) throw new CheckError('Manifest');
  if (!Number.isInteger(m.globalFormat) || m.globalFormat < 1 || m.globalFormat > 1000) throw new CheckError('Manifest');
  if (!m.files || typeof m.files !== 'object' || Array.isArray(m.files)) throw new CheckError('Manifest');
  const listed = Object.keys(m.files);
  if (listed.length < 1 || listed.length > LIMITS.entries) throw new CheckError('Manifest');
  const lower = new Set();
  for (const f of listed) {
    if (f === MANIFEST || f === SIGNATURE) throw new CheckError('Manifest');
    checkName(f);
    if (lower.has(f.toLowerCase())) throw new CheckError(`doppelt: ${f}`);
    lower.add(f.toLowerCase());
    if (typeof m.files[f] !== 'string' || !HEX64.test(m.files[f])) throw new CheckError('Manifest');
  }
  if (!m.files['index.html']) throw new CheckError('index.html fehlt');
  const have = new Set(names);
  if (have.size !== listed.length) throw new CheckError('Dateimenge ≠ Manifest');
  for (const f of listed) if (!have.has(f)) throw new CheckError(`fehlt: ${f}`);
  for (const f of have) if (!(f in m.files)) throw new CheckError(`fremde Datei: ${f}`);
  for (const f of listed) {
    const data = getData(f);
    if (!data || sha256(data) !== m.files[f]) throw new CheckError(`Prüfsumme: ${f}`);
  }
  return { version: m.version, minDesktop: m.minDesktop, saveFormat: m.saveFormat, globalFormat: m.globalFormat, files: m.files };
}

// ---------- Paketprüfung (gemeinsam für den Download im Spiel und den Rundlauf in publish.ps1) ----------
// 1. Signierte Prüfsummendatei: Form, Version = erwartet, Signatur (vor jedem Lesen des ZIP)
function checkSignedSha(shaText, version, keys) {
  const info = parseSignedSha(shaText);
  if (info.version !== version || !verifySignature(info, keys)) throw new CheckError('Signatur');
  return info;
}
// 2. ZIP gegen die geprüfte Prüfsummendatei: ZIP-Hash, ZIP-Leser, Manifest-Hash, Manifest + jede Datei, minDesktop wie signiert
function checkPackageZip(zip, info, version) {
  if (sha256(zip) !== info.zipSha) throw new CheckError('Prüfsumme');
  const files = readZip(zip);
  const manBuf = files.get(MANIFEST);
  if (!manBuf || sha256(manBuf) !== info.manifestSha) throw new CheckError('Manifest-Prüfsumme');
  const names = [...files.keys()].filter((f) => f !== MANIFEST);
  const m = checkManifest(manBuf, version, names, (f) => files.get(f));
  if (m.minDesktop !== info.minDesktop) throw new CheckError('minDesktop');
  return { files, names, manBuf, manifest: m };
}

// ---------- Vorabtest (nur von Hand: <userData>\vorabtest.json) ----------
// releases/latest liefert keine Vorabversionen. Für den Test vor -Promote nennt diese Datei genau EINEN Tag; abgefragt wird dann nur
// dieses Release in maltebudach99-prog/mimo (gleiche Hosts, Signatur Pflicht, nur höhere Versionen als aktiv und als „hoechste“).
// Ist die Version schon erreicht, gilt wieder releases/latest (eine vergessene Datei blockiert keine späteren Updates).
function readVorab(userData) {
  try {
    const file = path.join(userData, VORAB_FILE);
    const st = fs.lstatSync(file);
    if (!st.isFile() || st.size > 1024) return null;
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    const tag = raw && typeof raw.tag === 'string' ? raw.tag : '';
    return TAG_RE.test(tag) ? tag : null;
  } catch (err) { return null; }
}
function tagVersion(tag) {
  const m = TAG_RE.exec(String(tag || ''));
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}
// Antwort ohne Kompression? (kein Content-Encoding oder „identity“; Electron liefert Kopfzeilen als Text oder Liste)
function plainEncoding(value) {
  const v = (Array.isArray(value) ? value.join(',') : String(value == null ? '' : value)).trim().toLowerCase();
  return v === '' || v === 'identity';
}

// ---------- Dateisystem-Hilfen ----------
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
// Virenscanner/Indexer halten Dateien kurz fest: 5 Versuche mit 50–200 ms
function retry(fn) {
  for (let i = 0; ; i++) {
    try { return fn(); } catch (err) {
      if (i >= 4 || !RETRY_CODES.has(err && err.code)) throw err;
      sleepSync(50 + i * 40);
    }
  }
}
// Löscht einen Baum, folgt aber nie Verknüpfungen/Junctions (die werden nur selbst entfernt)
function removeTree(p) {
  let st;
  try { st = fs.lstatSync(p); } catch (err) { return; }
  if (st.isSymbolicLink()) { try { retry(() => fs.unlinkSync(p)); } catch (err) { retry(() => fs.rmdirSync(p)); } return; }
  if (st.isDirectory()) {
    for (const name of fs.readdirSync(p)) removeTree(path.join(p, name));
    retry(() => fs.rmdirSync(p));
    return;
  }
  retry(() => fs.unlinkSync(p));
}
// Alle Dateien eines Ordners (relativ, mit „/“); Verknüpfungen oder Sonderdateien → Fehler
function listFiles(dir, rel = '', out = []) {
  if (out.length > LIMITS.entries + 2) throw new CheckError('zu viele Dateien');
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const r = rel ? `${rel}/${name}` : name;
    const st = fs.lstatSync(full);
    if (st.isSymbolicLink()) throw new CheckError(`Verknüpfung: ${r}`);
    if (st.isDirectory()) listFiles(full, r, out);
    else if (st.isFile()) out.push(r);
    else throw new CheckError(`Sonderdatei: ${r}`);
  }
  return out;
}
function writeFileSynced(file, data, flag = 'w') {
  const fd = fs.openSync(file, flag);
  try { fs.writeSync(fd, data); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
}
// Mitgelieferte Fassung: Formate aus dem Quelltext lesen (nur Text, nie ausführen). Nicht gefunden → null (= kein Rückfallziel)
function readBundledFormats(dir) {
  const grab = (file, re) => {
    try { const m = re.exec(fs.readFileSync(path.join(dir, file), 'utf8')); return m ? Number(m[1]) : null; } catch (err) { return null; }
  };
  const save = grab('js/save/migrations.js', /CURRENT_VERSION:\s*(\d{1,4})\s*,/);
  const global = grab('js/save/saveManager.js', /const GLOBAL_FORMAT = (\d{1,4});/);
  return save && global ? { save, global } : null;
}
function cleanFormats(f) {
  const ok = (n, min) => Number.isInteger(n) && n >= min && n <= 1000;
  return f && typeof f === 'object' && ok(f.save, -1) && ok(f.global, 0) ? { save: f.save, global: f.global } : null;
}

// ---------- Zustand (<userData>\Spiel\zustand.json) ----------
function emptyState() {
  return { v: 1, aktiv: null, vorher: null, hoechste: null, probe: null, ok: [], defekt: [], meldung: null, maxFormat: { save: -1, global: 0 } };
}
const MESSAGE_KINDS = new Set(['aktualisiert', 'rueckfall', 'beschaedigt', 'format']);
// Nur bekannte Felder mit geprüften Werten (kein Pfadausbruch über eine veränderte Datei)
function sanitizeState(raw) {
  const s = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.v !== 1) return null;
  if (isVersionName(raw.aktiv)) s.aktiv = raw.aktiv;
  if (isVersionName(raw.vorher) && raw.vorher !== s.aktiv) s.vorher = raw.vorher;
  if (isVersionName(raw.hoechste)) s.hoechste = raw.hoechste;
  const p = raw.probe;
  if (p && typeof p === 'object' && isVersionName(p.version) && Number.isInteger(p.starts) && p.starts >= 0 && p.starts <= 100) {
    s.probe = { version: p.version, starts: p.starts, fehl: p.fehl === true };
  }
  const list = (a) => (Array.isArray(a) ? [...new Set(a.filter(isVersionName))].slice(-KEEP_LIST) : []);
  s.ok = list(raw.ok);
  s.defekt = list(raw.defekt);
  const msg = raw.meldung;
  if (msg && typeof msg === 'object' && MESSAGE_KINDS.has(msg.kind) && isVersionName(msg.version)) {
    s.meldung = { kind: msg.kind, version: msg.version, old: isVersionName(msg.old) ? msg.old : null };
  }
  s.maxFormat = cleanFormats(raw.maxFormat) || s.maxFormat;
  return s;
}

// ---------- Updater ----------
class Updater {
  // opts: userData, bundledDir, appVersion, publicKeys (Base64-Liste), channel ('zip'|'steam'|null), enabled (gepackt oder Testmodus),
  //       testBase ('http://127.0.0.1:PORT' nur ungepackt), readyMs, crashAt (nur Test: 'vor-umbenennen'|'vor-zustand'),
  //       backupFormat () → höchstes Format der Sicherungsdateien (main.js), fetch (nur Tests: (url, opts) → Promise<Buffer>)
  constructor(opts) {
    this.userData = opts.userData;
    this.spiel = path.join(opts.userData, SPIEL_DIR);
    this.bundledDir = opts.bundledDir;
    this.appV = parseVersion(opts.appVersion) || [0, 0, 0];
    this.bundledName = versionName(this.appV);
    this.bundledFormats = readBundledFormats(opts.bundledDir);
    this.keys = publicKeysFrom(opts.publicKeys);
    this.channel = opts.channel;
    this.enabled = opts.enabled === true;
    this.testBase = typeof opts.testBase === 'string' && /^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(opts.testBase) ? opts.testBase : null;
    this.readyMs = Number.isInteger(opts.readyMs) && opts.readyMs > 0 ? opts.readyMs : READY_MS;
    this.crashAt = opts.crashAt || null;
    this.backupFormat = typeof opts.backupFormat === 'function' ? opts.backupFormat : () => -1;
    this.fetchImpl = opts.fetch || null;
    // Abfrage: nur gepackt bzw. im Testmodus und nicht bei Steam. Pakete zusätzlich nur mit kanal „zip“ und mindestens einem Schlüssel.
    this.queryOn = this.enabled && this.channel !== 'steam';
    this.packagesOn = this.enabled && this.channel === 'zip' && this.keys.length > 0;
    this.pick = null;
    this.vorabFile = this.queryOn ? readVorab(opts.userData) : null;
    this.state = emptyState();
    this.startMessage = null;
    this.readyDone = false;
    this.readyTimer = null;
    this.checkCache = new Map();
    // Laufzeit (je Programmstart)
    this.mode = 'off';
    this.checked = false;
    this.phase = null;      // null | 'notice' | 'offer' | 'loading' | 'checking' | 'installed' | 'failed'
    this.offerInfo = null;  // { tag, version }
    this.percent = 0;
    this.error = null;
    this.busy = false;
    this.attempts = 0;
    this.switched = false;  // „Vorige Version starten“ gewählt → Neustart erlaubt
    this.search = null;     // seit 0.6.1, solange keine neue Version bekannt ist: null | 'searching' | 'checkfail' (nur Zeile in den Einstellungen)
    this.searching = false; // Abfrage läuft (nie zwei gleichzeitig)
    this.lastCheckAt = 0;
    this.send = () => {};
  }

  // ----- Zustand lesen/schreiben (nur Hauptprozess; tmp + fsync + rename, Kopie .bak) -----
  _readFile(file) {
    try {
      const st = fs.statSync(file);
      if (!st.isFile() || st.size > LIMITS.stateBytes || st.size === 0) return null;
      return sanitizeState(JSON.parse(fs.readFileSync(file, 'utf8')));
    } catch (err) { return null; }
  }
  readState() {
    const file = path.join(this.spiel, STATE_FILE);
    return this._readFile(file) || this._readFile(`${file}.bak`) || emptyState();
  }
  writeState(s) {
    fs.mkdirSync(this.spiel, { recursive: true });
    const file = path.join(this.spiel, STATE_FILE);
    const text = JSON.stringify(s);
    for (const target of [file, `${file}.bak`]) {
      const tmp = `${target}.tmp`;
      writeFileSynced(tmp, text);
      retry(() => fs.renameSync(tmp, target));
    }
  }

  // ----- Ordnerprüfung (bei jedem Start, Ergebnis je Lauf zwischengespeichert) -----
  // Gültig nur: Name = Versionsmuster, echter Ordner direkt unter Spiel\ (realpath, keine Junction), Signatur gültig,
  // Dateimenge = Manifest (beide Richtungen), jede Datei mit SHA-256, jede Datei per realpath im Ordner, minDesktop passt.
  checkInstalled(version) {
    if (this.checkCache.has(version)) return this.checkCache.get(version);
    let result = null;
    try { result = this._checkInstalled(version); } catch (err) { result = null; }
    this.checkCache.set(version, result);
    return result;
  }
  _checkInstalled(version) {
    if (!isVersionName(version)) return null;
    const dir = path.join(this.spiel, version);
    const st = fs.lstatSync(dir);
    if (st.isSymbolicLink() || !st.isDirectory()) return null;
    const realSpiel = fs.realpathSync.native(this.spiel);
    const realDir = fs.realpathSync.native(dir);
    if (path.relative(realSpiel, realDir) !== version) return null;
    const info = parseSignedSha(fs.readFileSync(path.join(realDir, SIGNATURE), 'utf8'));
    if (info.version !== version || !verifySignature(info, this.keys)) return null;
    if (isNewer(parseVersion(info.minDesktop), this.appV)) return null;
    const manBuf = fs.readFileSync(path.join(realDir, MANIFEST));
    if (sha256(manBuf) !== info.manifestSha) return null;
    const names = listFiles(realDir).filter((f) => f !== MANIFEST && f !== SIGNATURE);
    const m = checkManifest(manBuf, version, names, (f) => {
      const full = path.join(realDir, ...f.split('/'));
      const real = fs.realpathSync.native(full);
      const rel = path.relative(realDir, real);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
      return fs.readFileSync(real);
    });
    if (m.minDesktop !== info.minDesktop) return null;
    return { dir: realDir, manifest: m };
  }

  formatsOf(version) {
    if (version === null) return this.bundledFormats;
    const r = this.checkInstalled(version);
    return r ? { save: r.manifest.saveFormat, global: r.manifest.globalFormat } : null;
  }
  // Höchstes bekanntes Format: gemeldet vom Spiel (zustand.json) und aus den Sicherungsdateien
  maxFormat(s) {
    const files = this.backupFormat();
    return { save: Math.max(s.maxFormat.save, Number.isInteger(files) ? files : -1), global: s.maxFormat.global };
  }
  formatOk(version, s) {
    const f = this.formatsOf(version);
    const max = this.maxFormat(s);
    return !!f && f.save >= max.save && f.global >= max.global;
  }
  // Rückfallziel ohne „exclude“: erst vorige Paket-Fassung, dann mitgeliefert; nur mit passendem Format (Punkt 6).
  // Passt keine: beste gültige Fassung, formatOk = false (das Spiel zeigt dann den Hinweis „neueres Format“).
  fallbackTarget(s, exclude) {
    const cands = [];
    if (s.vorher && s.vorher !== exclude && this.checkInstalled(s.vorher)) cands.push(s.vorher);
    cands.push(null);
    for (const c of cands) if (this.formatOk(c, s)) return { version: c, formatOk: true };
    return { version: cands[0], formatOk: false };
  }
  _fallBack(s, failed, kind) {
    const t = this.fallbackTarget(s, failed);
    if (kind === 'rueckfall') s.defekt = [...new Set([...s.defekt, failed])].slice(-KEEP_LIST);
    s.meldung = { kind: t.formatOk ? kind : 'format', version: failed, old: t.version || this.bundledName };
    s.aktiv = t.version;
    s.vorher = null;
    s.probe = null;
  }

  _cleanNew() {
    let names = [];
    try { names = fs.readdirSync(this.spiel); } catch (err) { return; }
    for (const name of names) if (/^\.neu-/.test(name)) { try { removeTree(path.join(this.spiel, name)); } catch (err) { /* nächster Start */ } }
  }

  // ----- Start: genau eine Fassung wählen (vor dem Fenster) -----
  chooseAtStart() {
    const bundled = { dir: this.bundledDir, version: this.bundledName, source: 'mitgeliefert', formats: this.bundledFormats };
    if (!this.packagesOn) { this.pick = bundled; return bundled; } // Steam/kein Schlüssel/ungepackt: Spiel\ wird ignoriert
    fs.mkdirSync(this.spiel, { recursive: true });
    this._cleanNew();
    const s = this.readState();
    const before = JSON.stringify(s);
    // Mitgelieferte Fassung gleich oder neuer (neues ZIP entpackt) → sie gewinnt, Paketstand wird geleert
    if (s.aktiv && compareVersions(parseVersion(s.aktiv), this.appV) <= 0) { s.aktiv = null; s.probe = null; s.meldung = null; }
    if (s.vorher && compareVersions(parseVersion(s.vorher), this.appV) <= 0) s.vorher = null;
    if (!s.aktiv) s.vorher = null;
    // Probelauf der neuen Fassung ohne „bereit“ (Fehlstart oder zwei Starts ohne „bereit“) → Rückfall, Paket defekt
    if (s.aktiv && s.probe && s.probe.version === s.aktiv && (s.probe.fehl || s.probe.starts >= 2)) this._fallBack(s, s.aktiv, 'rueckfall');
    // Ordner beschädigt/verändert → vorige Fassung bzw. mitgeliefert (nicht defekt: darf neu geladen werden)
    for (let i = 0; i < 3 && s.aktiv && !this.checkInstalled(s.aktiv); i++) this._fallBack(s, s.aktiv, 'beschaedigt');
    if (s.aktiv && !this.checkInstalled(s.aktiv)) s.aktiv = null;
    // Probelauf zählen (nur Fassungen, die noch nie „bereit“ gemeldet haben)
    if (s.aktiv && !s.ok.includes(s.aktiv)) {
      const p = s.probe && s.probe.version === s.aktiv ? s.probe : { version: s.aktiv, starts: 0, fehl: false };
      s.probe = { version: p.version, starts: p.starts + 1, fehl: p.fehl };
    } else s.probe = null;
    if (JSON.stringify(s) !== before) this.writeState(s);
    this.state = s;
    this.startMessage = s.meldung;
    if (!s.aktiv) { this.pick = bundled; return bundled; }
    const r = this.checkInstalled(s.aktiv);
    this.pick = { dir: r.dir, version: s.aktiv, source: 'paket', formats: { save: r.manifest.saveFormat, global: r.manifest.globalFormat } };
    return this.pick;
  }

  probing() { return !!(this.state.probe && this.pick && this.pick.source === 'paket' && this.state.probe.version === this.pick.version); }

  // Fehlstart (Ladefehler, Absturz, 60 s ohne „bereit“) → beim nächsten Start Rückfall
  markFailed() {
    if (this.readyDone || !this.probing()) return;
    if (this.state.probe.fehl) return;
    this.state.probe = { ...this.state.probe, fehl: true };
    try { this.writeState(this.state); } catch (err) { /* nächster Start zählt die Starts */ }
  }
  pageLoaded() { // erstes Laden der Seite: Frist beginnt (Neuladen setzt sie nicht zurück)
    if (this.readyTimer || this.readyDone || !this.probing()) return;
    this.readyTimer = setTimeout(() => this.markFailed(), this.readyMs);
  }
  windowClosed() { if (this.readyTimer) { clearTimeout(this.readyTimer); this.readyTimer = null; } }
  // Spieler schließt das Fenster vor „bereit“ (sauberes Schließen): dieser Start zählt nicht als „Start ohne bereit“.
  // Abstürze/harte Abbrüche lösen kein „close“ aus und zählen weiter.
  windowClosing() {
    this.windowClosed();
    if (this.readyDone || !this.probing() || this.state.probe.fehl) return;
    this.state.probe = { ...this.state.probe, starts: Math.max(0, this.state.probe.starts - 1) };
    try { this.writeState(this.state); } catch (err) { /* zählt dann mit */ }
  }

  // „bereit“ vom Titel (idempotent); formats = höchstes Format aus Plätzen, .backup, Gerätestand
  onReady(formats) {
    const f = cleanFormats(formats);
    const s = this.state;
    let changed = this._raise(s, f);
    if (!this.readyDone) {
      this.readyDone = true;
      this.windowClosed();
      if (this.probing()) { s.ok = [...new Set([...s.ok, s.probe.version])].slice(-KEEP_LIST); s.probe = null; changed = true; }
      if (this.startMessage && s.meldung && JSON.stringify(s.meldung) === JSON.stringify(this.startMessage)) { s.meldung = null; changed = true; }
      if (this.packagesOn) this._cleanOld();
    }
    if (changed && this.packagesOn) { try { this.writeState(s); } catch (err) { /* beim nächsten Speichern erneut */ } }
  }
  onFormats(formats) {
    const f = cleanFormats(formats);
    if (this._raise(this.state, f) && this.packagesOn) { try { this.writeState(this.state); } catch (err) { /* später */ } }
  }
  _raise(s, f) { // maxFormat steigt nur (nie senken – sicherer Weg)
    if (!f) return false;
    const save = Math.max(s.maxFormat.save, f.save);
    const global = Math.max(s.maxFormat.global, f.global);
    if (save === s.maxFormat.save && global === s.maxFormat.global) return false;
    s.maxFormat = { save, global };
    return true;
  }
  // Alte Ordner erst nach „bereit“ löschen; behalten: aktiv, vorher, laufende Fassung
  _cleanOld() {
    const keep = new Set([this.state.aktiv, this.state.vorher, this.pick && this.pick.source === 'paket' ? this.pick.version : null]);
    let names = [];
    try { names = fs.readdirSync(this.spiel); } catch (err) { return; }
    for (const name of names) {
      if (isVersionName(name) && !keep.has(name)) { try { removeTree(path.join(this.spiel, name)); } catch (err) { /* nächstes Mal */ } }
    }
  }

  // ----- Netz -----
  // Vorabtest nur, solange der genannte Tag neuer ist als die aktive Fassung
  get vorabTag() {
    const v = this.vorabFile ? tagVersion(this.vorabFile) : null;
    return v && isNewer(v, this.activeVersion()) ? this.vorabFile : null;
  }
  apiPath() { const t = this.vorabTag; return t ? API_TAG_PATH + t : API_PATH; }
  apiUrl() { return (this.testBase || 'https://api.github.com') + this.apiPath(); }
  assetUrl(tag, name) { return `${this.testBase || 'https://github.com'}${DOWNLOAD_PATH}${tag}/${name}`; }
  allowedUrl(url, api) {
    let u;
    try { u = new URL(url); } catch (err) { return false; }
    if (u.username || u.password) return false;
    if (this.testBase) return u.protocol === 'http:' && u.origin === this.testBase && (!api || (u.pathname === this.apiPath() && !u.search));
    if (u.protocol !== 'https:' || u.port !== '') return false;
    if (api) return u.hostname === 'api.github.com' && u.pathname === this.apiPath() && !u.search;
    if (u.hostname === 'github.com') return u.pathname.startsWith(DOWNLOAD_PATH);
    return DOWNLOAD_HOSTS.includes(u.hostname);
  }
  fetchBuffer(url, opts) {
    if (this.fetchImpl) return this.fetchImpl(url, { ...opts, allowed: (u) => this.allowedUrl(u, opts.api) });
    return this._netFetch(url, opts);
  }
  // Electron net: eigene Session ohne Cache/Cookies, Weiterleitung nur manuell zu erlaubten Hosts, Größe beim Laden mitgezählt
  _netFetch(url, { maxBytes, redirects, api, onProgress, totalMs = NET.totalMs, idleMs = NET.idleMs }) {
    return new Promise((resolve, reject) => {
      if (!this.allowedUrl(url, api)) { reject(new NetError('Adresse')); return; }
      const req = this.net.request({ url, session: this.ses, redirect: 'manual', useSessionCookies: false, credentials: 'omit', cache: 'no-store' });
      let done = false;
      let hops = 0;
      let total = 0;
      let expected = -1;
      const chunks = [];
      let idleTimer = null;
      const finish = (err, buf) => {
        if (done) return;
        done = true;
        clearTimeout(totalTimer);
        clearTimeout(idleTimer);
        if (err) { try { req.abort(); } catch (e) { /* schon zu */ } reject(err instanceof NetError || err instanceof CheckError ? err : new NetError(String(err && err.message))); }
        else resolve(buf);
      };
      const bump = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => finish(new NetError('Leerlauf')), idleMs); };
      const totalTimer = setTimeout(() => finish(new NetError('Zeitüberschreitung')), totalMs);
      bump();
      req.setHeader('User-Agent', 'MIMO-Desktop');
      req.setHeader('Accept', api ? 'application/vnd.github+json' : 'application/octet-stream');
      // 0.6.1: ohne Kompression. Sonst schickt GitHub gzip, content-length ist die gepackte Größe, Electron liefert aber entpackt.
      req.setHeader('Accept-Encoding', 'identity');
      req.on('redirect', (status, method, next) => {
        hops++;
        if (!redirects || hops > NET.maxHops || !this.allowedUrl(next, false)) { finish(new NetError('Weiterleitung')); return; }
        bump();
        req.followRedirect();
      });
      req.on('response', (res) => {
        if (res.statusCode !== 200) { finish(new NetError(`HTTP ${res.statusCode}`)); return; }
        const len = Number(res.headers['content-length']);
        // Größenvergleich nur ohne Content-Encoding (bzw. identity): mit Kompression ist content-length die gepackte Größe.
        // Die Obergrenze gilt immer (vorab für content-length, beim Laden für jedes gelieferte Byte).
        if (Number.isFinite(len)) { if (plainEncoding(res.headers['content-encoding'])) expected = len; if (len > maxBytes) { finish(new NetError('zu groß')); return; } }
        res.on('data', (chunk) => {
          if (done) return;
          total += chunk.length;
          if (total > maxBytes) { finish(new NetError('zu groß')); return; }
          chunks.push(chunk);
          bump();
          if (onProgress) onProgress(total, expected);
        });
        res.on('end', () => {
          if (expected >= 0 && total !== expected) finish(new NetError('unvollständig'));
          else finish(null, Buffer.concat(chunks, total));
        });
        res.on('aborted', () => finish(new NetError('abgebrochen')));
        res.on('error', (e) => finish(e));
      });
      req.on('abort', () => finish(new NetError('abgebrochen')));
      req.on('error', (e) => finish(e));
      req.end();
    });
  }

  // ----- Abfrage und Laden (nur Hauptprozess; das Spiel meldet nur die Einstellung) -----
  activeVersion() {
    const v = this.state.aktiv && this.phase === 'installed' ? this.state.aktiv : this.pick ? this.pick.version : this.bundledName;
    return parseVersion(v);
  }
  setMode(mode) {
    if (!MODES.includes(mode)) return;
    const was = this.mode;
    this.mode = mode;
    if (!this.queryOn || mode === 'off') return;
    if (!this.checked) { this.checked = true; this.check(); return; }
    if (mode === 'download' && was !== 'download' && this.phase === 'offer') { this.download(); return; }
    this.sendState(); // z. B. nach Neuladen der Seite (Platzwechsel)
  }
  async check() {
    if (this.searching) return;
    this.searching = true;
    this.lastCheckAt = Date.now();
    let data;
    try {
      const buf = await this.fetchBuffer(this.apiUrl(), { maxBytes: LIMITS.apiBytes, redirects: false, api: true, totalMs: NET.apiTimeoutMs, idleMs: NET.apiTimeoutMs });
      data = JSON.parse(buf.toString('utf8'));
    } catch (err) { // ohne Netz, 404, Rate-Limit: weiterspielen; seit 0.6.1 steht es in den Einstellungen („Erneut prüfen“), kein Fenster
      this.searching = false;
      this._setSearch('checkfail');
      return;
    }
    this.searching = false;
    this._setSearch(null);
    if (!data || typeof data !== 'object' || data.draft) return;
    const vorab = this.vorabTag;
    if (vorab ? data.tag_name !== vorab : data.prerelease) return; // Vorabversion nur mit vorabtest.json und genau diesem Tag
    const m = TAG_RE.exec(String(data.tag_name || ''));
    if (!m) return;
    const tag = m[0];
    const v = [Number(m[1]), Number(m[2]), Number(m[3] || 0)];
    if (!isNewer(v, this.activeVersion())) return;
    const version = versionName(v);
    const assets = Array.isArray(data.assets) ? data.assets : [];
    const asset = (name) => assets.find((a) => a && a.name === name) || null;
    const zipA = asset(ZIP_NAME);
    const shaA = asset(SHA_NAME);
    const s = this.state;
    const higherThanSeen = !s.hoechste || isNewer(v, parseVersion(s.hoechste)); // kein Zurückspielen eines älteren signierten Pakets
    const packaged = this.packagesOn && zipA && shaA && Number(zipA.size) > 0 && Number(zipA.size) <= LIMITS.zipBytes
      && Number(shaA.size) <= LIMITS.shaBytes && !s.defekt.includes(version) && higherThanSeen;
    this.offerInfo = { tag, version };
    if (!packaged) this._setPhase('notice');
    else if (this.mode === 'download') this.download();
    else this._setPhase('offer');
  }
  async download() {
    if (!this.packagesOn || !this.offerInfo || this.busy || this.mode !== 'download') return;
    if (this.attempts >= NET.maxAttempts) return;
    this.busy = true;
    this.attempts++;
    const { tag, version } = this.offerInfo;
    this.error = null;
    this.percent = 0;
    this._setPhase('loading');
    const tmp = path.join(this.spiel, `.neu-${version}-${crypto.randomBytes(4).toString('hex')}`);
    try {
      const shaText = (await this.fetchBuffer(this.assetUrl(tag, SHA_NAME), { maxBytes: LIMITS.shaBytes, redirects: true })).toString('utf8');
      const info = checkSignedSha(shaText, version, this.keys);
      if (isNewer(parseVersion(info.minDesktop), this.appV)) { this._setPhase('notice'); return; } // Programm zu alt → heutiger Hinweis
      const zip = await this.fetchBuffer(this.assetUrl(tag, ZIP_NAME), {
        maxBytes: LIMITS.zipBytes, redirects: true,
        onProgress: (got, all) => {
          const pct = all > 0 ? Math.min(99, Math.floor((got / all) * 100)) : 0;
          if (pct >= this.percent + 5) { this.percent = pct; this.sendState(); }
        },
      });
      this._setPhase('checking');
      const { files, names, manBuf } = checkPackageZip(zip, info, version);
      const dir = path.join(tmp, 'spiel');
      for (const f of names) {
        const full = path.join(dir, ...f.split('/'));
        fs.mkdirSync(path.dirname(full), { recursive: true });
        writeFileSynced(full, files.get(f), 'wx'); // auf die Platte, bevor umbenannt wird
      }
      writeFileSynced(path.join(dir, MANIFEST), manBuf, 'wx');
      writeFileSynced(path.join(dir, SIGNATURE), shaText, 'wx');
      this._crash('vor-umbenennen');
      const target = path.join(this.spiel, version);
      if (version === this.state.aktiv || (this.pick && this.pick.version === version && this.pick.source === 'paket')) throw new CheckError('läuft');
      removeTree(target); // Rest eines früheren, nie aktivierten Versuchs
      retry(() => fs.renameSync(dir, target));
      this.checkCache.delete(version);
      if (!this.checkInstalled(version)) throw new CheckError('Nachprüfung');
      this._crash('vor-zustand');
      const s = this.state;
      s.vorher = s.aktiv;
      s.aktiv = version;
      s.hoechste = version;
      s.probe = null;
      s.meldung = { kind: 'aktualisiert', version, old: null };
      this.writeState(s); // Umschalten = genau dieser atomare Schritt
      this._setPhase('installed');
    } catch (err) {
      this.error = err instanceof CheckError ? 'check' : 'download';
      this._setPhase('failed');
    } finally {
      try { removeTree(tmp); } catch (err) { /* beim nächsten Start */ }
      this.busy = false;
    }
  }
  // Nur Testmodus (ungepackt): „Strom weg“ – harter Abbruch sofort (process.exit liefe in Electron bis zum nächsten Ereignis weiter)
  _crash(at) { if (this.crashAt === at && this.testBase) process.kill(process.pid, 'SIGKILL'); }
  retry() { if (this.phase === 'failed' && this.mode === 'download') this.download(); }
  // Knopf „Erneut prüfen“ (Einstellungen, seit 0.6.1): nur nach fehlgeschlagener Abfrage, nie parallel, höchstens alle 3 s
  recheck() {
    if (!this.queryOn || this.mode === 'off' || this.search !== 'checkfail' || this.searching || this.offerInfo) return;
    if (Date.now() - this.lastCheckAt < NET.recheckMs) return;
    this._setSearch('searching');
    this.check();
  }
  // Suche ohne bekannte neue Version: nur melden, wenn sich etwas ändert ('idle' löscht die Zeile im Spiel). Auch bei Stufe „Aus“
  // (Wechsel während einer Abfrage), sonst bliebe „sucht …“ im Spiel stehen; die Zeile zeigt das Spiel bei „Aus“ ohnehin nicht.
  _setSearch(search) {
    if (this.search === search) return;
    this.search = search;
    if (!this.offerInfo) this.send(this.publicState() || { phase: 'idle', version: '', percent: 0, error: null });
  }

  // „Vorige Version starten“ (Entscheidung 5): nur mit passendem Format; danach Neustart durch den Spieler
  previousInfo() {
    const s = this.state;
    if (!this.packagesOn || !s.aktiv) return null;
    const t = this.fallbackTarget(s, s.aktiv);
    return { version: t.version || this.bundledName, allowed: t.formatOk };
  }
  startPrevious() {
    const s = this.state;
    const info = this.previousInfo();
    if (!info || !info.allowed || this.busy) return false;
    const t = this.fallbackTarget(s, s.aktiv);
    s.defekt = [...new Set([...s.defekt, s.aktiv])].slice(-KEEP_LIST); // nicht erneut anbieten (erst die nächste Version)
    s.aktiv = t.version;
    s.vorher = null;
    s.probe = null;
    s.meldung = null;
    this.writeState(s);
    this.switched = true;
    return true;
  }
  canRestart() { return this.phase === 'installed' || this.switched; }

  info() {
    return {
      running: this.pick ? this.pick.version : this.bundledName,
      source: this.pick ? this.pick.source : 'mitgeliefert',
      packages: this.packagesOn,
      message: this.readyDone ? null : this.startMessage,
      previous: this.previousInfo(),
      state: this.publicState(),
    };
  }
  publicState() {
    if (this.phase && this.offerInfo) return { phase: this.phase, version: this.offerInfo.version, percent: this.percent, error: this.error };
    if (this.search) return { phase: this.search, version: '', percent: 0, error: null }; // seit 0.6.1: 'searching' | 'checkfail'
    return null;
  }
  _setPhase(phase) { this.phase = phase; this.sendState(); }
  sendState() { if (this.mode !== 'off' && this.publicState()) this.send(this.publicState()); }

  // ----- Electron anbinden (Brücke, Fenster) -----
  // deps: { electron, fromGame, relaunch, getWindow }
  init(deps) {
    const { ipcMain, net, session, shell } = deps.electron;
    this.net = net;
    this.ses = session.fromPartition('mimo-spieldaten', { cache: false });
    this.send = (st) => {
      const win = deps.getWindow();
      if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) win.webContents.send('mimo:pkg-state', st);
    };
    const on = (channel, fn) => ipcMain.on(channel, (event, ...args) => {
      if (!deps.fromGame(event)) { if (event.returnValue === undefined) event.returnValue = null; return; }
      try { fn(event, ...args); } catch (err) { if (event.returnValue === undefined) event.returnValue = null; }
    });
    on('mimo:update-mode', (e, mode) => this.setMode(typeof mode === 'string' ? mode : 'off'));
    on('mimo:open-download', () => shell.openExternal(DOWNLOAD_PAGE)); // feste Adresse
    on('mimo:ready', (e, formats) => this.onReady(formats));
    on('mimo:formats', (e, formats) => this.onFormats(formats));
    on('mimo:pkg-info', (e) => { e.returnValue = this.info(); });
    on('mimo:pkg-retry', () => { if (this.packagesOn) this.retry(); });
    on('mimo:update-recheck', () => this.recheck()); // seit 0.6.1: „Erneut prüfen“ in den Einstellungen
    on('mimo:pkg-previous', (e) => { e.returnValue = this.startPrevious() === true; });
    on('mimo:pkg-restart', () => { if (this.packagesOn && this.canRestart()) deps.relaunch(); });
  }
  attachWindow(win) {
    const wc = win.webContents;
    wc.once('did-finish-load', () => this.pageLoaded());
    wc.on('did-fail-load', (e, code, desc, url, isMainFrame) => { if (isMainFrame && code !== -3) this.markFailed(); });
    wc.on('render-process-gone', (e, d) => { if (!d || d.reason !== 'clean-exit') this.markFailed(); });
    win.on('close', () => this.windowClosing());
    win.on('closed', () => this.windowClosed());
  }
}


// ---------- Prüfer für publish.ps1 (nur mit reinem Node: node desktop/updater.js --pruefen …; Electron lädt diese Datei nie als Hauptskript) ----------
// Öffentliche Schlüssel genau so, wie main.js sie dem Spiel gibt (Text von PUBLIC_KEYS; Test-Marker verboten)
const TEST_MARKER = ['MIMO', 'TESTSCHLUESSEL'].join('-'); // zusammengesetzt, damit der Marker in keinem Bau wörtlich steht
// Bekannte Test-Schlüssel (öffentlich, nur Tests): dürfen nie in einem Release stehen – auch ohne Marker-Kommentar
const TEST_PUBLIC_KEYS = Object.freeze(['IOVhTxfoCBqjKADPiYHHcOrj5swYMOpbAtUJHbupeTs=']); // 0.6 Etappe A Teil 2a/2b (Ausgaben/a-probe/2a)
function publicKeysInMain(text) {
  if (text.includes(TEST_MARKER)) throw new Error('main.js enthält den Test-Marker');
  const block = /const PUBLIC_KEYS = Object\.freeze\(\[([\s\S]*?)\]\);/.exec(text);
  if (!block) throw new Error('PUBLIC_KEYS in main.js nicht gefunden');
  // Streng zeilenweise: nur leere Zeilen, reine Kommentarzeilen oder genau ein Schlüssel ('…',) mit optionalem Kommentar dahinter.
  // Auskommentierte Schlüssel zählen damit nicht (Base64 kann selbst „//“ enthalten – deshalb kein einfaches Entfernen von Kommentaren).
  const list = [];
  for (const raw of block[1].split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('//')) continue;
    const m = /^'([A-Za-z0-9+/]{43}=)',?(\s*\/\/.*)?$/.exec(line);
    if (!m) throw new Error(`PUBLIC_KEYS: unerwartete Zeile „${line.slice(0, 40)}“`);
    list.push(m[1]);
  }
  if (list.some((k) => TEST_PUBLIC_KEYS.includes(k))) throw new Error('main.js enthält einen bekannten Test-Schlüssel');
  if (!list.length || publicKeysFrom(list).length !== list.length) throw new Error('PUBLIC_KEYS in main.js ungültig');
  return list;
}
// Rundlauf: dieselben Prüfungen wie der Download im Spiel, danach Einbau in einen leeren Probeordner und die Startprüfung
// (checkInstalled) wie bei jedem Start. Ergebnis als JSON auf stdout; Fehler → Ausgang 1.
function verifyRelease(zipFile, shaFile, version, mainFile) {
  const keysB64 = publicKeysInMain(fs.readFileSync(mainFile, 'utf8'));
  const keys = publicKeysFrom(keysB64);
  const shaText = fs.readFileSync(shaFile, 'utf8');
  if (Buffer.byteLength(shaText) > LIMITS.shaBytes) throw new CheckError('Prüfsummendatei zu groß');
  const zip = fs.readFileSync(zipFile);
  if (zip.length > LIMITS.zipBytes) throw new CheckError('ZIP zu groß');
  const info = checkSignedSha(shaText, version, keys);
  const { files, names, manBuf, manifest } = checkPackageZip(zip, info, version);
  const probe = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mimo-rundlauf-'));
  try {
    const dir = path.join(probe, SPIEL_DIR, version);
    for (const f of names) {
      const full = path.join(dir, ...f.split('/'));
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, files.get(f), { flag: 'wx' });
    }
    fs.writeFileSync(path.join(dir, MANIFEST), manBuf, { flag: 'wx' });
    fs.writeFileSync(path.join(dir, SIGNATURE), shaText, { flag: 'wx' });
    const u = new Updater({ userData: probe, bundledDir: dir, appVersion: version, publicKeys: keysB64, channel: 'zip', enabled: true });
    if (!u.checkInstalled(version)) throw new CheckError('Startprüfung des eingebauten Pakets fehlgeschlagen');
  } finally { removeTree(probe); }
  return { ok: true, version, minDesktop: info.minDesktop, saveFormat: manifest.saveFormat, globalFormat: manifest.globalFormat,
    files: names.length, zipSha: info.zipSha, manifestSha: info.manifestSha, keys: keysB64.length };
}
if (require.main === module) {
  const a = process.argv.slice(2);
  try {
    if (a[0] !== '--pruefen' || a.length !== 5) throw new Error('Aufruf: node updater.js --pruefen <MIMO-spieldaten.zip> <.sha256.txt> <Version X.Y.Z> <main.js>');
    if (!isVersionName(a[3])) throw new Error('Version muss X.Y.Z sein');
    process.stdout.write(`${JSON.stringify(verifyRelease(a[1], a[2], a[3], a[4]))}\n`);
  } catch (err) {
    process.stdout.write(`${JSON.stringify({ ok: false, error: String(err && err.message) })}\n`);
    process.exitCode = 1;
  }
}

module.exports = {
  Updater, checkSignedSha, checkPackageZip, readVorab, publicKeysInMain, verifyRelease, TEST_PUBLIC_KEYS, readZip, checkName, checkManifest, parseSignedSha, signedText, verifySignature, publicKeysFrom, sanitizeState,
  parseVersion, compareVersions, readBundledFormats, removeTree, listFiles, crc32, sha256, CheckError, NetError, plainEncoding, NET,
  ZIP_NAME, SHA_NAME, MANIFEST, SIGNATURE, LIMITS, DOWNLOAD_PAGE,
};
