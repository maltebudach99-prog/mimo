// MIMO – Update-Paket der Spieldateien bauen und signieren (0.6 Etappe A Teil 2b). Nur für publish.ps1 -DesktopRelease, läuft mit
// reinem Node im Projektordner. Gehört NICHT zur Spieler-Fassung (steht nicht in package.json „files“; publish.ps1 prüft resources\app).
//
// Inhalt: genau die extraResources-Liste aus desktop/package.json (dieselben Dateien wie <resources>\game), dazu spieldaten.json
// { format: 1, version, minDesktop, saveFormat, globalFormat, files }. Eigener ZIP-Schreiber: Namen mit „/“, feste Reihenfolge
// (spieldaten.json zuerst, dann alphabetisch), feste Zeit, kein Data-Descriptor – gleiche Eingaben ergeben ein bitgleiches ZIP.
// version = Tag (v0.6 → 0.6.0), minDesktop = G.MIN_DESKTOP (js/data/config.js), Formate mit demselben Leser wie der Updater.
// Die Prüfsummendatei hat das 6-Zeilen-Format aus desktop/updater.js (parseSignedSha) mit Ed25519-Signatur.
//
// Aufrufe:
//   node spieldaten-paket.js bauen <Projektordner> <Tag> <privater-Schlüssel.pem> <Ausgabeordner> <Desktop-Version X.Y.Z>
//   node spieldaten-paket.js vergleichen <MIMO-spieldaten.zip> <resources\game>  (Paket = mitgelieferte Spieldateien?)
//   node spieldaten-paket.js schluessel <privater-Schlüssel.pem> <main.js>      (nur prüfen: passt der Schlüssel zu PUBLIC_KEYS?)
// Ergebnis als eine JSON-Zeile auf stdout; jeder Fehler → { ok: false } und Ausgang 1.
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const U = require('./updater.js');

const TAG_RE = /^v(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?$/;
const VERSION_RE = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
const DOS_TIME = 0;                                    // 00:00:00
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;  // 01.01.2026 – fest, damit der Bau wiederholbar ist

function fail(msg) { throw new Error(msg); }

// Privater Schlüssel → öffentlicher Teil (Base64, 32 Byte), muss in main.js PUBLIC_KEYS stehen
function loadKey(pemFile, mainFile) {
  if (!fs.existsSync(pemFile)) fail(`privater Schlüssel fehlt: ${pemFile}`);
  let key;
  try { key = crypto.createPrivateKey(fs.readFileSync(pemFile)); } catch (err) { fail('privater Schlüssel nicht lesbar (PEM ohne Passwort erwartet)'); }
  if (key.asymmetricKeyType !== 'ed25519') fail('privater Schlüssel ist kein Ed25519-Schlüssel');
  const pub = Buffer.from(crypto.createPublicKey(key).export({ format: 'jwk' }).x, 'base64url').toString('base64');
  const keys = U.publicKeysInMain(fs.readFileSync(mainFile, 'utf8'));
  if (!keys.includes(pub)) fail('privater Schlüssel passt zu keinem öffentlichen Schlüssel in main.js (PUBLIC_KEYS)');
  return { key, pub };
}

// Dateien aus build.extraResources: { from: "../x", to: "game/x" } → Name im Paket = to ohne "game/"
function gameFiles(projekt) {
  const desktop = path.join(projekt, 'desktop');
  const pkg = JSON.parse(fs.readFileSync(path.join(desktop, 'package.json'), 'utf8'));
  const list = pkg.build && pkg.build.extraResources;
  if (!Array.isArray(list) || !list.length) fail('extraResources fehlt in desktop/package.json');
  const out = new Map();
  const add = (full, name) => {
    U.checkName(name); // dieselben Namensregeln wie beim Laden
    if (out.has(name)) fail(`doppelt: ${name}`);
    out.set(name, fs.readFileSync(full));
  };
  const walk = (full, name) => {
    const st = fs.lstatSync(full);
    if (st.isSymbolicLink()) fail(`Verknüpfung im Spielordner: ${name}`);
    if (st.isDirectory()) { for (const n of fs.readdirSync(full).sort()) walk(path.join(full, n), `${name}/${n}`); }
    else if (st.isFile()) add(full, name);
    else fail(`unbekannter Eintrag: ${name}`);
  };
  for (const e of list) {
    if (!e || typeof e.from !== 'string' || typeof e.to !== 'string' || !e.to.startsWith('game/') || e.filter) fail('extraResources: unerwarteter Eintrag');
    const full = path.resolve(desktop, e.from);
    const rel = path.relative(projekt, full);
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) fail(`extraResources außerhalb des Projekts: ${e.from}`);
    walk(full, e.to.slice(5));
  }
  return out;
}

function zipWrite(entries) {
  const parts = [];
  const central = [];
  let off = 0;
  for (const [n, data] of entries) {
    const name = Buffer.from(n, 'ascii');
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const stored = deflated.length >= data.length;
    const body = stored ? data : deflated;
    const method = stored ? 0 : 8;
    const crc = U.crc32(data);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0, 6); h.writeUInt16LE(method, 8);
    h.writeUInt16LE(DOS_TIME, 10); h.writeUInt16LE(DOS_DATE, 12); h.writeUInt32LE(crc, 14);
    h.writeUInt32LE(body.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(name.length, 26); h.writeUInt16LE(0, 28);
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt16LE(0, 8); cd.writeUInt16LE(method, 10);
    cd.writeUInt16LE(DOS_TIME, 12); cd.writeUInt16LE(DOS_DATE, 14); cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(body.length, 20); cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(name.length, 28);
    cd.writeUInt32LE(off, 42);
    parts.push(h, name, body);
    central.push(cd, name);
    off += 30 + name.length + body.length;
  }
  const cdb = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cdb.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cdb, end]);
}

function build(projekt, tag, pemFile, outDir, desktopVersion) {
  projekt = path.resolve(projekt);
  const t = TAG_RE.exec(tag || '');
  if (!t) fail(`Tag muss vX.Y oder vX.Y.Z sein: ${tag}`);
  const version = `${Number(t[1])}.${Number(t[2])}.${Number(t[3] || 0)}`;
  if (!VERSION_RE.test(desktopVersion || '')) fail('Desktop-Version muss X.Y.Z sein');
  const mainFile = path.join(projekt, 'desktop', 'main.js');
  const { key } = loadKey(pemFile, mainFile);
  const files = gameFiles(projekt);
  if (!files.has('index.html')) fail('index.html fehlt in extraResources');
  const marker = ['MIMO', 'TESTSCHLUESSEL'].join('-');
  for (const [name, data] of files) if (data.includes(marker)) fail(`Test-Marker in ${name}`);
  const cfg = files.get('js/data/config.js');
  const md = cfg && /G\.MIN_DESKTOP = '(\d{1,4}\.\d{1,4}\.\d{1,4})';/.exec(cfg.toString('utf8'));
  if (!md) fail("G.MIN_DESKTOP = 'X.Y.Z' fehlt in js/data/config.js");
  const minDesktop = md[1];
  if (U.compareVersions(U.parseVersion(minDesktop), U.parseVersion(desktopVersion)) > 0) fail(`minDesktop ${minDesktop} ist höher als die Desktop-Version ${desktopVersion}`);
  if (U.compareVersions(U.parseVersion(minDesktop), U.parseVersion(version)) > 0) fail(`minDesktop ${minDesktop} ist höher als die Paketversion ${version}`);
  const formats = U.readBundledFormats(path.join(projekt)); // liest js/save/migrations.js und saveManager.js wie der Updater
  if (!formats) fail('Speicherformate (CURRENT_VERSION/GLOBAL_FORMAT) nicht gefunden');
  const names = [...files.keys()].sort();
  const manifest = { format: 1, version, minDesktop, saveFormat: formats.save, globalFormat: formats.global, files: {} };
  for (const n of names) manifest.files[n] = U.sha256(files.get(n));
  const manBuf = Buffer.from(`${JSON.stringify(manifest, null, 1)}\n`, 'utf8');
  const zip = zipWrite([[U.MANIFEST, manBuf], ...names.map((n) => [n, files.get(n)])]);
  if (zip.length > U.LIMITS.zipBytes) fail(`ZIP zu groß (${zip.length} Byte)`);
  const info = { version, minDesktop, zipSha: U.sha256(zip), manifestSha: U.sha256(manBuf) };
  const sig = crypto.sign(null, Buffer.from(U.signedText(info), 'utf8'), key).toString('base64');
  const shaText = [
    `${info.zipSha}  ${U.ZIP_NAME}`, '# mimo-spieldaten 1', `# version ${version}`, `# min-desktop ${minDesktop}`,
    `# manifest ${info.manifestSha}`, `# ed25519 ${sig}`, '',
  ].join('\n');
  fs.mkdirSync(outDir, { recursive: true });
  const zipFile = path.join(outDir, U.ZIP_NAME);
  const shaFile = path.join(outDir, U.SHA_NAME);
  fs.writeFileSync(zipFile, zip);
  fs.writeFileSync(shaFile, shaText, 'utf8');
  return { ok: true, version, minDesktop, saveFormat: formats.save, globalFormat: formats.global, files: names.length,
    zipBytes: zip.length, zipSha: info.zipSha, zip: zipFile, sha: shaFile };
}

// Paket ↔ mitgelieferte Spieldateien (dist\win-unpacked\resources\game): gleiche Dateimenge, gleiche Inhalte
function compare(zipFile, gameDir) {
  const files = U.readZip(fs.readFileSync(zipFile));
  const man = JSON.parse(files.get(U.MANIFEST).toString('utf8'));
  const have = U.listFiles(gameDir);
  const want = Object.keys(man.files);
  const diff = [];
  for (const f of want) if (!have.includes(f)) diff.push(`fehlt in game: ${f}`);
  for (const f of have) if (!(f in man.files)) diff.push(`nur in game: ${f}`);
  for (const f of want) if (have.includes(f) && U.sha256(fs.readFileSync(path.join(gameDir, ...f.split('/')))) !== man.files[f]) diff.push(`anders: ${f}`);
  if (diff.length) fail(`Spieldaten-Paket ≠ resources/game: ${diff.slice(0, 5).join(', ')}${diff.length > 5 ? ' …' : ''}`);
  return { ok: true, files: want.length };
}

if (require.main === module) {
  const a = process.argv.slice(2);
  try {
    let r;
    if (a[0] === 'bauen' && a.length === 6) r = build(a[1], a[2], a[3], a[4], a[5]);
    else if (a[0] === 'vergleichen' && a.length === 3) r = compare(a[1], a[2]);
    else if (a[0] === 'schluessel' && a.length === 3) r = { ok: true, publicKey: loadKey(a[1], a[2]).pub };
    else fail('Aufruf: node spieldaten-paket.js bauen <Projekt> <Tag> <Schlüssel.pem> <Ausgabe> <Desktop-Version> | schluessel <Schlüssel.pem> <main.js>');
    process.stdout.write(`${JSON.stringify(r)}\n`);
  } catch (err) {
    process.stdout.write(`${JSON.stringify({ ok: false, error: String(err && err.message) })}\n`);
    process.exitCode = 1;
  }
}

module.exports = { build, zipWrite, gameFiles, loadKey, compare };
