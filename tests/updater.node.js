// Test des Updaters der Desktop-Version (desktop/updater.js) mit reinem Node – ohne Electron, ohne Netz (Abrufe simuliert).
// Aufruf: node tests/updater.node.js   (auch über tests/run-tests.ps1 -Only updater). Arbeitet nur in einem Temp-Ordner.
// Schlüsselpaare werden bei jedem Lauf neu erzeugt – kein privater Schlüssel im Projekt.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const U = require('../desktop/updater.js');
// Speicherformat des mitgelieferten Spiels (CURRENT_VERSION); die Fälle unten rechnen relativ dazu (SF + 1 = neuer, SF − 1 = älter)
const SF = U.readBundledFormats(path.join(__dirname, '..')).save;

const results = [];
function check(name, fn) {
  try { const r = fn(); results.push([name, r !== false]); } catch (err) { results.push([`${name} – ${err && err.message}`, false]); }
}
async function checkAsync(name, fn) {
  try { const r = await fn(); results.push([name, r !== false]); } catch (err) { results.push([`${name} – ${err && err.message}`, false]); }
}
const throws = (fn, re) => { try { fn(); } catch (err) { return !re || re.test(err.message); } return false; };

// ---------- ZIP schreiben (nur Test) ----------
function buildZip(entries, opt = {}) {
  const parts = [];
  const central = [];
  let off = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'latin1');
    const data = e.data || Buffer.alloc(0);
    const method = e.method != null ? e.method : 8;
    const comp = method === 8 ? zlib.deflateRawSync(data) : data;
    const crc = e.crc != null ? e.crc : U.crc32(data);
    const flags = e.flags || 0;
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(e.localFlags != null ? e.localFlags : flags, 6); h.writeUInt16LE(method, 8);
    h.writeUInt32LE(crc >>> 0, 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(e.usize != null ? e.usize : data.length, 22); h.writeUInt16LE(name.length, 26);
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt16LE(flags, 8); cd.writeUInt16LE(method, 10);
    cd.writeUInt32LE(crc >>> 0, 16); cd.writeUInt32LE(comp.length, 20); cd.writeUInt32LE(e.usize != null ? e.usize : data.length, 24); cd.writeUInt16LE(name.length, 28);
    cd.writeUInt32LE(e.loc != null ? e.loc : off, 42);
    parts.push(h, name, comp);
    central.push(cd, name);
    off += 30 + name.length + comp.length;
  }
  const cdb = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(opt.count != null ? opt.count : entries.length, 8); end.writeUInt16LE(opt.count != null ? opt.count : entries.length, 10);
  end.writeUInt32LE(cdb.length, 12); end.writeUInt32LE(off, 16);
  const pre = opt.zip64 ? (() => { const b = Buffer.alloc(20); b.writeUInt32LE(0x07064b50, 0); return b; })() : Buffer.alloc(0);
  return Buffer.concat([...parts, cdb, pre, end]);
}

// ---------- Paket bauen + signieren ----------
const keyA = crypto.generateKeyPairSync('ed25519');
const keyB = crypto.generateKeyPairSync('ed25519'); // fremder Schlüssel
const pubB64 = (k) => Buffer.from(k.publicKey.export({ format: 'jwk' }).x, 'base64url').toString('base64');
function pkg(version, opt = {}) {
  const files = opt.files || {
    'index.html': Buffer.from(`<!doctype html><title>MIMO ${version}</title>`),
    'js/data/config.js': Buffer.from(`G.VERSION='${version}';`),
    'css/style.css': Buffer.from('body{}'),
    'assets/bild.png': Buffer.from([1, 2, 3]),
  };
  const m = { format: 1, version: opt.manifestVersion || version, minDesktop: opt.minDesktop || '0.6.0', saveFormat: opt.saveFormat || SF, globalFormat: 1, files: {} };
  for (const [f, d] of Object.entries(files)) m.files[f] = U.sha256(d);
  if (opt.dropFromManifest) delete m.files[opt.dropFromManifest];
  const manifest = Buffer.from(JSON.stringify(m));
  const entries = [{ name: 'spieldaten.json', data: manifest }, ...Object.entries(files).map(([name, data]) => ({ name, data }))];
  if (opt.extra) entries.push({ name: opt.extra, data: Buffer.from('x') });
  const zip = buildZip(entries);
  const info = { version, minDesktop: opt.shaMinDesktop || m.minDesktop, zipSha: opt.badSha ? U.sha256(Buffer.from('x')) : U.sha256(zip), manifestSha: U.sha256(manifest) };
  const sig = crypto.sign(null, Buffer.from(U.signedText(info)), (opt.key || keyA).privateKey).toString('base64');
  const sha = `${info.zipSha}  MIMO-spieldaten.zip\n# mimo-spieldaten 1\n# version ${version}\n# min-desktop ${info.minDesktop}\n# manifest ${info.manifestSha}\n# ed25519 ${sig}\n`;
  return { zip, sha };
}

// ---------- Simulierter Server (statt Electron net) ----------
function makeServer() {
  const srv = { release: null, files: {}, abortZip: false, redirectTo: null, calls: [] };
  srv.fetch = async (url, opts) => {
    srv.calls.push(url);
    if (!opts.allowed(url)) throw new U.NetError('Adresse');
    let u = new URL(url);
    if (srv.redirectTo && u.pathname.includes('/releases/download/')) {
      const next = srv.redirectTo + u.pathname;
      if (!opts.redirects || !opts.allowed(next)) throw new U.NetError('Weiterleitung');
      u = new URL(next);
    }
    if (u.pathname.endsWith('/releases/latest')) return Buffer.from(JSON.stringify(srv.release));
    if (u.pathname.includes('/releases/tags/')) { // Vorabtest: genau ein Tag
      const t = u.pathname.split('/').pop();
      if (!srv.tagged || !srv.tagged[t]) throw new U.NetError('HTTP 404');
      return Buffer.from(JSON.stringify(srv.tagged[t]));
    }
    const name = u.pathname.split('/').pop();
    const data = srv.files[name];
    if (!data) throw new U.NetError('HTTP 404');
    if (data.length > opts.maxBytes) throw new U.NetError('zu groß');
    if (name.endsWith('.zip') && srv.abortZip) throw new U.NetError('abgebrochen');
    return data;
  };
  srv.offer = (version, p) => {
    srv.release = { tag_name: `v${version}`, draft: false, prerelease: false, assets: [
      { name: 'MIMO-windows.zip', size: 100 }, { name: U.ZIP_NAME, size: p.zip.length }, { name: U.SHA_NAME, size: p.sha.length }] };
    srv.files = { [U.ZIP_NAME]: p.zip, [U.SHA_NAME]: Buffer.from(p.sha) };
  };
  return srv;
}

const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'mimo-updater-'));
const BUNDLED = path.join(ROOT, 'mitgeliefert');
fs.mkdirSync(path.join(BUNDLED, 'js', 'save'), { recursive: true });
fs.writeFileSync(path.join(BUNDLED, 'index.html'), 'mitgeliefert');
fs.copyFileSync(path.join(__dirname, '..', 'js', 'save', 'migrations.js'), path.join(BUNDLED, 'js', 'save', 'migrations.js'));
fs.copyFileSync(path.join(__dirname, '..', 'js', 'save', 'saveManager.js'), path.join(BUNDLED, 'js', 'save', 'saveManager.js'));
let profileNo = 0;
function makeUpdater(srv, extra = {}) {
  const userData = extra.userData || path.join(ROOT, `Profil Ä ${++profileNo}`); // Leerzeichen + Umlaut im Benutzerordner
  return new U.Updater({
    userData, bundledDir: BUNDLED, appVersion: extra.appVersion || '0.6.0', publicKeys: extra.keys || [pubB64(keyA)], channel: 'channel' in extra ? extra.channel : 'zip',
    enabled: true, testBase: null, readyMs: 30, backupFormat: extra.backupFormat, fetch: srv ? srv.fetch : null,
  });
}
// Ein Programmstart: neue Instanz auf demselben Profil, Wahl, optional „bereit“
function boot(srv, userData, extra = {}) {
  const u = makeUpdater(srv, { ...extra, userData });
  u.chooseAtStart();
  return u;
}
async function install(u, srv, version, opt) {
  srv.offer(version, pkg(version, opt));
  u.setMode('download');
  for (let i = 0; i < 50 && (u.busy || !u.phase || u.phase === 'loading' || u.phase === 'checking'); i++) await new Promise((r) => setTimeout(r, 5));
  return u.phase;
}
const tree = (u) => (fs.existsSync(u.spiel) ? fs.readdirSync(u.spiel).sort().join(',') : '');

(async function main() {
  // ---------- ZIP-Leser ----------
  const ok1 = buildZip([{ name: 'index.html', data: Buffer.from('a') }, { name: 'js/', data: Buffer.alloc(0), method: 0 }, { name: 'js/a.js', data: Buffer.from('b'.repeat(500)) }]);
  check('ZIP: gültig (deflate + Ordner-Eintrag)', () => { const m = U.readZip(ok1); return m.size === 2 && m.get('js/a.js').length === 500; });
  check('ZIP: „\\“ in Namen (PowerShell 5.1) → „/“', () => U.readZip(buildZip([{ name: 'js\\a.js', data: Buffer.from('x') }])).has('js/a.js'));
  check('ZIP: Methode 0 (stored)', () => U.readZip(buildZip([{ name: 'index.html', data: Buffer.from('abc'), method: 0 }])).get('index.html').toString() === 'abc');
  const bad = [
    ['Pfad ../', [{ name: '../boese.js', data: Buffer.from('x') }]],
    ['Pfad /abs', [{ name: '/index.html', data: Buffer.from('x') }]],
    ['Laufwerk C:', [{ name: 'C:/index.html', data: Buffer.from('x') }]],
    ['NTFS-Stream :', [{ name: 'index.html:x', data: Buffer.from('x') }]],
    ['doppelter Schrägstrich', [{ name: 'js//a.js', data: Buffer.from('x') }]],
    ['Punkt am Ende', [{ name: 'js/a.js.', data: Buffer.from('x') }]],
    ['Leerzeichen', [{ name: 'js/a b.js', data: Buffer.from('x') }]],
    ['Umlaut im Namen', [{ name: 'js/ä.js', data: Buffer.from('x') }]],
    ['reservierter Name CON', [{ name: 'js/con.js', data: Buffer.from('x') }]],
    ['reservierter Name NUL', [{ name: 'assets/NUL.png', data: Buffer.from('x') }]],
    ['.exe', [{ name: 'MIMO.exe', data: Buffer.from('x') }]],
    ['.dll', [{ name: 'js/x.dll', data: Buffer.from('x') }]],
    ['.node', [{ name: 'js/x.node', data: Buffer.from('x') }]],
    ['.asar', [{ name: 'app.asar', data: Buffer.from('x') }]],
    ['.mjs', [{ name: 'js/x.mjs', data: Buffer.from('x') }]],
    ['.cjs', [{ name: 'js/x.cjs', data: Buffer.from('x') }]],
    ['.js außerhalb von js/', [{ name: 'css/x.js', data: Buffer.from('x') }]],
    ['.js oben', [{ name: 'x.js', data: Buffer.from('x') }]],
    ['.json außer spieldaten.json', [{ name: 'js/x.json', data: Buffer.from('x') }]],
    ['Endung groß .JS', [{ name: 'js/x.JS', data: Buffer.from('x') }]],
    ['unbekannte Endung .svg', [{ name: 'assets/x.svg', data: Buffer.from('x') }]],
    ['.html in Unterordner', [{ name: 'js/x.html', data: Buffer.from('x') }]],
    ['doppelt', [{ name: 'js/a.js', data: Buffer.from('x') }, { name: 'js/a.js', data: Buffer.from('y') }]],
    ['doppelt nur Groß/Klein', [{ name: 'js/a.js', data: Buffer.from('x') }, { name: 'js/A.js', data: Buffer.from('y') }]],
    ['verschlüsselt', [{ name: 'js/a.js', data: Buffer.from('x'), flags: 1 }]],
    ['Data-Descriptor', [{ name: 'js/a.js', data: Buffer.from('x'), flags: 8 }]],
    ['Methode 12', [{ name: 'js/a.js', data: Buffer.from('x'), method: 12 }]],
    ['CRC falsch', [{ name: 'js/a.js', data: Buffer.from('x'), crc: 1234 }]],
    ['Länge falsch (Bombe)', [{ name: 'js/a.js', data: Buffer.from('x'.repeat(5000)), usize: 10 }]],
    ['lokaler Kopf ≠ Verzeichnis', [{ name: 'js/a.js', data: Buffer.from('x'), localFlags: 2 }]],
  ];
  for (const [label, entries] of bad) check(`ZIP lehnt ab: ${label}`, () => throws(() => U.readZip(buildZip(entries))));
  check('ZIP lehnt ab: ZIP64', () => throws(() => U.readZip(buildZip([{ name: 'index.html', data: Buffer.from('x') }], { zip64: true })), /ZIP64/));
  check('ZIP lehnt ab: Eintragszahl ≠ Verzeichnis', () => throws(() => U.readZip(buildZip([{ name: 'index.html', data: Buffer.from('x') }], { count: 2 }))));
  check('ZIP lehnt ab: Offset außerhalb', () => throws(() => U.readZip(buildZip([{ name: 'index.html', data: Buffer.from('x'), loc: 999999 }]))));
  check('ZIP lehnt ab: überlappende Daten', () => {
    const z = buildZip([{ name: 'index.html', data: Buffer.from('x') }, { name: 'css/a.css', data: Buffer.from('x') }]);
    // zweiten Verzeichniseintrag auf den ersten lokalen Kopf zeigen lassen
    const cd2 = z.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]), z.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02])) + 4);
    z.writeUInt32LE(0, cd2 + 42);
    return throws(() => U.readZip(z));
  });
  check('ZIP lehnt ab: kein ZIP / abgeschnitten', () => throws(() => U.readZip(Buffer.from('hallo'))) && throws(() => U.readZip(ok1.subarray(0, ok1.length - 5))));
  check('ZIP-Grenzen: > 500 Einträge', () => throws(() => U.readZip(ok1, { ...U.LIMITS, entries: 1 }), /Einträge/));
  check('ZIP-Grenzen: ZIP > 20 MB', () => throws(() => U.readZip(ok1, { ...U.LIMITS, zipBytes: 10 }), /groß/));
  check('ZIP-Grenzen: Datei > 8 MB', () => throws(() => U.readZip(ok1, { ...U.LIMITS, fileBytes: 100 }), /groß/));
  check('ZIP-Grenzen: Summe > 40 MB', () => throws(() => U.readZip(ok1, { ...U.LIMITS, totalBytes: 100 }), /Summe/));
  check('Grenzwerte wie festgelegt (20 MB, 500, 8 MB, 40 MB)', () => U.LIMITS.zipBytes === 20971520 && U.LIMITS.entries === 500 && U.LIMITS.fileBytes === 8388608 && U.LIMITS.totalBytes === 41943040);

  // ---------- Manifest ----------
  const files = { 'index.html': Buffer.from('a'), 'js/a.js': Buffer.from('b') };
  const man = (over = {}) => Buffer.from(JSON.stringify({ format: 1, version: '0.6.1', minDesktop: '0.6.0', saveFormat: (SF), globalFormat: 1, files: { 'index.html': U.sha256(files['index.html']), 'js/a.js': U.sha256(files['js/a.js']) }, ...over }));
  const get = (f) => files[f];
  check('Manifest: gültig', () => U.checkManifest(man(), '0.6.1', ['index.html', 'js/a.js'], get).saveFormat === (SF));
  check('Manifest: fremde Datei (nicht im Manifest)', () => throws(() => U.checkManifest(man(), '0.6.1', ['index.html', 'js/a.js', 'js/b.js'], get), /fremde|Dateimenge/));
  check('Manifest: Datei fehlt (nur im Manifest)', () => throws(() => U.checkManifest(man(), '0.6.1', ['index.html'], get)));
  check('Manifest: Prüfsumme falsch', () => throws(() => U.checkManifest(man(), '0.6.1', ['index.html', 'js/a.js'], (f) => Buffer.from('z')), /Prüfsumme/));
  check('Manifest: Version ≠ Tag', () => throws(() => U.checkManifest(man(), '0.6.2', ['index.html', 'js/a.js'], get)));
  check('Manifest: index.html fehlt', () => throws(() => U.checkManifest(man({ files: { 'js/a.js': U.sha256(files['js/a.js']) } }), '0.6.1', ['js/a.js'], get)));
  check('Manifest: unzulässiger Pfad', () => throws(() => U.checkManifest(man({ files: { 'index.html': U.sha256(files['index.html']), '../x.js': 'a'.repeat(64) } }), '0.6.1', ['index.html', '../x.js'], get)));
  check('Manifest: saveFormat fehlt', () => throws(() => U.checkManifest(man({ saveFormat: 'x' }), '0.6.1', ['index.html', 'js/a.js'], get)));

  // ---------- Signatur ----------
  const p1 = pkg('0.6.1');
  const info1 = U.parseSignedSha(p1.sha);
  check('Signatur: gültig', () => U.verifySignature(info1, U.publicKeysFrom([pubB64(keyA)])));
  check('Signatur: Ersatzschlüssel (zweiter Schlüssel passt)', () => U.verifySignature(info1, U.publicKeysFrom([pubB64(keyB), pubB64(keyA)])));
  check('Signatur: fremder Schlüssel', () => !U.verifySignature(info1, U.publicKeysFrom([pubB64(keyB)])));
  check('Signatur: veränderte Version', () => !U.verifySignature({ ...info1, version: '0.6.9' }, U.publicKeysFrom([pubB64(keyA)])));
  check('Signatur: veränderter ZIP-Hash', () => !U.verifySignature({ ...info1, zipSha: 'b'.repeat(64) }, U.publicKeysFrom([pubB64(keyA)])));
  check('Signatur: veränderter minDesktop', () => !U.verifySignature({ ...info1, minDesktop: '0.5.0' }, U.publicKeysFrom([pubB64(keyA)])));
  check('Prüfsummendatei: streng (Zusatzzeile, Großbuchstaben)', () => throws(() => U.parseSignedSha(p1.sha + '# extra\n')) && throws(() => U.parseSignedSha(p1.sha.toUpperCase())));

  // ---------- Versionen, Zustand ----------
  check('Versionen: v0.6 = 0.6.0, numerisch', () => U.compareVersions(U.parseVersion('v0.6'), U.parseVersion('0.6.0')) === 0 && U.compareVersions(U.parseVersion('0.10.0'), U.parseVersion('0.9.0')) > 0);
  check('Zustand: manipulierte Pfade verworfen', () => {
    const s = U.sanitizeState({ v: 1, aktiv: '..\\..\\Windows', vorher: '0.6.1/../x', probe: { version: 'C:\\x', starts: 1 }, ok: ['0.6.1', '../a'], defekt: [5], maxFormat: { save: (SF), global: 1 } });
    return s.aktiv === null && s.vorher === null && s.probe === null && s.ok.join() === '0.6.1' && s.defekt.length === 0 && s.maxFormat.save === (SF);
  });
  check('Zustand: unbekannte Version v ≠ 1 → leer', () => U.sanitizeState({ v: 2, aktiv: '0.6.1' }) === null);
  check(`Mitgelieferte Formate per Text gelesen (${SF} / 1)`, () => { const f = U.readBundledFormats(path.join(__dirname, '..')); return f && f.save === (SF) && f.global === 1; });
  check('Mitgelieferte Formate: nicht gefunden → null (kein Rückfallziel)', () => U.readBundledFormats(path.join(ROOT, 'gibtsnicht')) === null);

  // ---------- Ablauf (Fehlertabelle) ----------
  let srv = makeServer();
  let u = makeUpdater(srv);
  const prof = u.userData;
  u.chooseAtStart();
  await checkAsync('F1 gültiges Update → installiert, gilt ab nächstem Start', async () => {
    const phase = await install(u, srv, '0.6.1');
    const s = u.readState();
    return phase === 'installed' && s.aktiv === '0.6.1' && s.vorher === null && u.pick.source === 'mitgeliefert' && tree(u) === '0.6.1,zustand.json,zustand.json.bak';
  });
  check('F1 Download nur über erlaubte Adressen (api + github.com/…/releases/download/)', () => srv.calls.every((c) => /^https:\/\/(api\.github\.com\/repos\/maltebudach99-prog\/mimo\/releases\/latest|github\.com\/maltebudach99-prog\/mimo\/releases\/download\/v0\.6\.1\/)/.test(c)));
  u = boot(srv, prof);
  check('F1 Start 1: Paket aktiv, Probelauf läuft', () => u.pick.source === 'paket' && u.pick.version === '0.6.1' && u.probing() && u.info().message.kind === 'aktualisiert');
  u.onReady({ save: (SF), global: 1 });
  check('F1 „bereit“ → ok, Meldung gelöscht, maxFormat gemerkt', () => { const s = u.readState(); return s.ok.includes('0.6.1') && !s.probe && !s.meldung && s.maxFormat.save === (SF) && u.info().message === null; });
  check('„bereit“ idempotent (Seite neu geladen)', () => { u.onReady({ save: (SF - 1), global: 1 }); return u.readState().maxFormat.save === (SF); });
  check('maxFormat sinkt nie', () => { u.onFormats({ save: (SF - 2), global: 0 }); return u.readState().maxFormat.save === (SF) && u.readState().maxFormat.global === 1; });
  u.setMode('off');

  for (const [label, opt, want] of [
    ['F2 falsche Prüfsumme', { badSha: true }, 'check'],
    ['F3 falsche Signatur (fremder Schlüssel)', { key: keyB }, 'check'],
    ['F4 fremde Datei im ZIP', { extra: 'js/fremd.js', dropFromManifest: null }, 'check'],
    ['F5 Pfad ../ im ZIP', { extra: '../boese.js' }, 'check'],
    ['F6 Datei fehlt im Manifest', { dropFromManifest: 'css/style.css' }, 'check'],
    ['F7 Manifest-Version ≠ Tag', { manifestVersion: '0.6.3' }, 'check'],
    ['F8 minDesktop im Manifest ≠ signiert', { shaMinDesktop: '0.6.0', minDesktop: '0.5.0' }, 'check'],
  ]) {
    const v = '0.6.2';
    const before = tree(u);
    const uu = boot(srv, prof);
    uu.onReady({ save: (SF), global: 1 });
    await install(uu, srv, v, opt);
    check(`${label} → abgelehnt („Datei beschädigt“), Spiel\\ unverändert, nicht defekt`, () => uu.phase === 'failed' && uu.error === want && tree(uu) === before && uu.readState().aktiv === '0.6.1' && !uu.readState().defekt.includes(v));
  }
  await checkAsync('F9 Abbruch im Download → „fehlgeschlagen“, keine Reste', async () => {
    const uu = boot(srv, prof);
    uu.onReady({ save: (SF), global: 1 });
    srv.abortZip = true;
    const phase = await install(uu, srv, '0.6.2');
    srv.abortZip = false;
    return phase === 'failed' && uu.error === 'download' && tree(uu) === '0.6.1,zustand.json,zustand.json.bak';
  });
  await checkAsync('F10 Weiterleitung zu fremdem Host → abgelehnt', async () => {
    const uu = boot(srv, prof);
    uu.onReady({ save: (SF), global: 1 });
    srv.redirectTo = 'https://boese.example.com';
    const phase = await install(uu, srv, '0.6.2');
    srv.redirectTo = null;
    return phase === 'failed' && uu.error === 'download';
  });
  await checkAsync('F10b Weiterleitung zu release-assets.githubusercontent.com → erlaubt', async () => {
    const uu = makeUpdater(srv); uu.chooseAtStart();
    srv.redirectTo = 'https://release-assets.githubusercontent.com';
    const phase = await install(uu, srv, '0.6.1');
    srv.redirectTo = null;
    return phase === 'installed';
  });
  check('Erlaubte Adressen: nur https, nur feste Hosts/Pfade', () => {
    const t = makeUpdater(null);
    return t.allowedUrl('https://objects.githubusercontent.com/x') && !t.allowedUrl('http://objects.githubusercontent.com/x')
      && !t.allowedUrl('https://github.com/anderer/repo/releases/download/v1/x') && !t.allowedUrl('https://user:pw@github.com/maltebudach99-prog/mimo/releases/download/v1/x')
      && !t.allowedUrl('https://objects.githubusercontent.com:8443/x') && !t.allowedUrl('https://api.github.com/repos/maltebudach99-prog/mimo/releases', true);
  });
  await checkAsync('F11 minDesktop zu hoch → heutiger Hinweis, nichts geladen', async () => {
    const uu = boot(srv, prof);
    uu.onReady({ save: (SF), global: 1 });
    srv.calls = [];
    const phase = await install(uu, srv, '0.6.2', { minDesktop: '0.7.0' });
    return phase === 'notice' && !srv.calls.some((c) => c.endsWith('.zip')) && uu.readState().aktiv === '0.6.1';
  });
  await checkAsync('Kein Paket am Release → heutiger Hinweis', async () => {
    const uu = boot(srv, prof); uu.onReady({ save: (SF), global: 1 });
    srv.offer('0.6.2', pkg('0.6.2')); srv.release.assets = srv.release.assets.filter((a) => a.name === 'MIMO-windows.zip');
    uu.setMode('download'); await new Promise((r) => setTimeout(r, 20));
    return uu.phase === 'notice';
  });
  await checkAsync('Vorabversion/Entwurf wird ignoriert', async () => {
    const uu = boot(srv, prof); uu.onReady({ save: (SF), global: 1 });
    srv.offer('0.6.2', pkg('0.6.2')); srv.release.prerelease = true;
    uu.setMode('download'); await new Promise((r) => setTimeout(r, 20));
    return uu.phase === null;
  });
  await checkAsync('Stufe „Nur Hinweis“ + Paket → nur Angebot (keine Datei geladen)', async () => {
    const uu = boot(srv, prof); uu.onReady({ save: (SF), global: 1 });
    srv.offer('0.6.2', pkg('0.6.2')); srv.calls = [];
    uu.setMode('notice'); await new Promise((r) => setTimeout(r, 20));
    const offered = uu.phase === 'offer' && srv.calls.length === 1;
    uu.setMode('download');
    for (let i = 0; i < 50 && uu.phase !== 'installed'; i++) await new Promise((r) => setTimeout(r, 5));
    return offered && uu.phase === 'installed'; // Zustimmung („Ja“) → jetzt geladen
  });
  await checkAsync('Stufe „Aus“ → keine Abfrage', async () => {
    const uu = boot(srv, prof); srv.calls = [];
    uu.setMode('off'); await new Promise((r) => setTimeout(r, 20));
    return srv.calls.length === 0 && uu.phase === null;
  });
  // Jetzt: aktiv 0.6.2 (aus dem Test oben), vorher 0.6.1
  u = boot(srv, prof);
  check('Zwei Fassungen: aktiv 0.6.2, vorher 0.6.1, Probelauf', () => u.pick.version === '0.6.2' && u.readState().vorher === '0.6.1' && u.probing());
  // F12 Probelauf ohne „bereit“ (60 s)
  u.pageLoaded();
  await new Promise((r) => setTimeout(r, 60));
  check('F12 60 s ohne „bereit“ → als Fehlstart gemerkt', () => u.readState().probe.fehl === true);
  u = boot(srv, prof);
  check('F12 nächster Start: Rückfall auf vorige Paket-Fassung, defekt, Meldung', () => u.pick.version === '0.6.1' && u.readState().defekt.includes('0.6.2') && u.info().message.kind === 'rueckfall' && u.info().message.old === '0.6.1');
  u.onReady({ save: (SF), global: 1 });
  await checkAsync('F12 defektes Paket wird nicht erneut angeboten (Hinweis statt Laden)', async () => {
    srv.offer('0.6.2', pkg('0.6.2'));
    u.setMode('download'); await new Promise((r) => setTimeout(r, 20));
    return u.phase === 'notice' && u.readState().aktiv === '0.6.1';
  });
  check('Aufräumen nach „bereit“: nur aktiv + vorher bleiben', () => tree(u) === '0.6.1,zustand.json,zustand.json.bak');

  // Fenster vor „bereit“ geschlossen zählt nicht, zwei Starts ohne „bereit“ schon
  {
    const s2 = makeServer(); let a = makeUpdater(s2); const pr = a.userData; a.chooseAtStart(); await install(a, s2, '0.6.1');
    a = boot(s2, pr); a.pageLoaded(); a.windowClosing(); await new Promise((r) => setTimeout(r, 50));
    check('Fenster vor „bereit“ geschlossen → kein Fehlstart, Start zählt nicht', () => a.readState().probe.fehl === false && a.readState().probe.starts === 0);
    a = boot(s2, pr); a.windowClosing();
    a = boot(s2, pr); a.windowClosing();
    a = boot(s2, pr);
    check('Dreimal vor „bereit“ geschlossen → kein Rückfall', () => a.pick.version === '0.6.1');
    a = boot(s2, pr);
    check('Zweiter Start ohne „bereit“ → noch kein Rückfall', () => a.pick.version === '0.6.1' && a.readState().probe.starts === 2);
    a = boot(s2, pr);
    check('Dritter Start nach zwei Starts ohne „bereit“ → Rückfall auf mitgeliefert', () => a.pick.source === 'mitgeliefert' && a.readState().defekt.includes('0.6.1'));
    // Ladefehler/Absturz
    const s3 = makeServer(); let b = makeUpdater(s3); const pb = b.userData; b.chooseAtStart(); await install(b, s3, '0.6.1');
    b = boot(s3, pb); b.markFailed();
    b = boot(s3, pb);
    check('Ladefehler/Absturz (did-fail-load, render-process-gone) → Rückfall beim nächsten Start', () => b.pick.source === 'mitgeliefert' && b.info().message.kind === 'rueckfall');
  }

  // F13 „Strom weg“: vor Umbenennen / vor zustand.json (Prozess endet mitten im Schritt)
  for (const at of ['vor-umbenennen', 'vor-zustand']) {
    const s4 = makeServer(); let c = makeUpdater(s4); const pc = c.userData; c.chooseAtStart();
    c._crash = (where) => { if (where === at) throw Object.assign(new Error('STROM'), { strom: true }); };
    // Ausnahme genau an der Stelle (der echte Prozess-Abbruch per --strom-weg wird mit Electron geprüft)
    s4.offer('0.6.1', pkg('0.6.1'));
    c.mode = 'download'; c.offerInfo = { tag: 'v0.6.1', version: '0.6.1' };
    await c.download();
    // Rest wie nach einem echten Stromausfall hinlegen (im Test räumt finally auf, beim Stromausfall nicht)
    fs.mkdirSync(path.join(c.spiel, '.neu-0.6.1-deadbeef', 'spiel'), { recursive: true });
    c = boot(s4, pc);
    check(`F13 Strom weg ${at} → nächster Start: alte Fassung, .neu-* entfernt`, () => c.pick.source === 'mitgeliefert' && !fs.readdirSync(c.spiel).some((n) => n.startsWith('.neu-')) && c.readState().aktiv === null);
  }

  // Ordner verändert/Junction
  {
    const s5 = makeServer(); let d = makeUpdater(s5); const pd = d.userData; d.chooseAtStart(); await install(d, s5, '0.6.1');
    fs.writeFileSync(path.join(d.spiel, '0.6.1', 'js', 'fremd.js'), 'x');
    d = boot(s5, pd);
    check('Fremde Datei im installierten Ordner → Ordner ungültig, mitgeliefert, Meldung „beschädigt“', () => d.pick.source === 'mitgeliefert' && d.info().message.kind === 'beschaedigt' && !d.readState().defekt.includes('0.6.1'));
    const s6 = makeServer(); let e = makeUpdater(s6); const pe = e.userData; e.chooseAtStart(); await install(e, s6, '0.6.1');
    fs.writeFileSync(path.join(e.spiel, '0.6.1', 'index.html'), 'verändert');
    e = boot(s6, pe);
    check('Veränderte Datei im installierten Ordner → mitgeliefert', () => e.pick.source === 'mitgeliefert');
    // Junction Spiel\0.6.1 → Fremdordner
    const s7 = makeServer(); let f = makeUpdater(s7); const pf = f.userData; f.chooseAtStart(); await install(f, s7, '0.6.1');
    const foreign = path.join(ROOT, 'fremd-0.6.1');
    fs.renameSync(path.join(f.spiel, '0.6.1'), foreign);
    let junctionOk = true;
    try { fs.symlinkSync(foreign, path.join(f.spiel, '0.6.1'), 'junction'); } catch (err) { junctionOk = false; }
    f = boot(s7, pf);
    check('Junction Spiel\\0.6.1 → Fremdordner wird abgelehnt', () => junctionOk && f.pick.source === 'mitgeliefert');
    f.onReady({ save: (SF), global: 1 });
    check('Aufräumen löscht nur die Junction, nie den Fremdordner', () => fs.existsSync(path.join(foreign, 'index.html')) && !fs.existsSync(path.join(f.spiel, '0.6.1')));
    // Mitgelieferte Fassung gleich/neuer gewinnt
    const s8 = makeServer(); let g = makeUpdater(s8); const pg = g.userData; g.chooseAtStart(); await install(g, s8, '0.6.1');
    g = boot(s8, pg, { appVersion: '0.6.1' });
    check('Mitgelieferte Fassung gleicher Version gewinnt (neues ZIP entpackt)', () => g.pick.source === 'mitgeliefert' && g.readState().aktiv === null);
    // zustand.json kaputt → .bak
    const s9 = makeServer(); let h = makeUpdater(s9); const ph = h.userData; h.chooseAtStart(); await install(h, s9, '0.6.1');
    fs.writeFileSync(path.join(h.spiel, 'zustand.json'), '{kaputt');
    h = boot(s9, ph);
    check('zustand.json kaputt → zustand.json.bak', () => h.pick.version === '0.6.1');
    fs.writeFileSync(path.join(h.spiel, 'zustand.json'), ''); fs.writeFileSync(path.join(h.spiel, 'zustand.json.bak'), '');
    h = boot(s9, ph);
    check('zustand.json und .bak leer → mitgeliefert', () => h.pick.source === 'mitgeliefert');
    // Steam: Spiel\ ignoriert
    const s10 = makeServer(); let k = makeUpdater(s10); const pk = k.userData; k.chooseAtStart(); await install(k, s10, '0.6.1');
    k = boot(s10, pk, { channel: 'steam' }); s10.calls = []; k.setMode('download'); await new Promise((r) => setTimeout(r, 20));
    check('Vertrieb „steam“: Spiel\\ ignoriert, keine Abfrage', () => k.pick.source === 'mitgeliefert' && s10.calls.length === 0);
    k = boot(s10, pk, { channel: null }); s10.calls = []; k.setMode('download'); await new Promise((r) => setTimeout(r, 20));
    check('vertrieb.json fehlt: nur Hinweis, keine Pakete', () => k.pick.source === 'mitgeliefert' && k.phase === 'notice' && !s10.calls.some((c) => c.endsWith('.txt')));
    k = boot(s10, pk, { keys: [] });
    check('Ohne gültigen Schlüssel: keine Pakete', () => k.pick.source === 'mitgeliefert');
  }

  // F14 Rückfall bei kleinerem saveFormat
  {
    const s11 = makeServer(); let m = makeUpdater(s11); const pm = m.userData; m.chooseAtStart();
    await install(m, s11, '0.6.1', { saveFormat: (SF) });
    m = boot(s11, pm); m.onReady({ save: (SF), global: 1 });
    m.setMode('off'); m.checked = false;
    await install(m, s11, '0.7.0', { saveFormat: (SF + 1) });
    m = boot(s11, pm); // 0.7.0 im Probelauf, Spieler spielt → neueres Format (SF + 1)
    m.onFormats({ save: (SF + 1), global: 1 });
    m.markFailed();
    m = boot(s11, pm);
    check(`F14 Rückfall: keine Fassung mit saveFormat ≥ ${SF + 1} → Meldung „Format“, beste gültige Fassung`, () => m.info().message.kind === 'format' && m.pick.version === '0.6.1');
    const s12 = makeServer(); let n = makeUpdater(s12); const pn = n.userData; n.chooseAtStart();
    await install(n, s12, '0.6.1', { saveFormat: (SF - 1) });
    n = boot(s12, pn); n.onReady({ save: (SF), global: 1 }); n.setMode('off'); n.checked = false;
    await install(n, s12, '0.6.2', { saveFormat: (SF) });
    n = boot(s12, pn); n.markFailed();
    n = boot(s12, pn);
    check(`F14b vorige Paket-Fassung zu alt (${SF - 1} < ${SF}) → mitgeliefert (${SF}) statt 0.6.1`, () => n.pick.source === 'mitgeliefert' && n.info().message.kind === 'rueckfall');
    const s13 = makeServer(); let o = makeUpdater(s13, { backupFormat: () => (SF + 1) }); const po = o.userData; o.chooseAtStart();
    await install(o, s13, '0.6.1'); o = boot(s13, po, { backupFormat: () => (SF + 1) }); o.markFailed();
    o = boot(s13, po, { backupFormat: () => (SF + 1) });
    check(`F14c Sicherungsdatei mit Format ${SF + 1} zählt mit (localStorage leer)`, () => o.info().message.kind === 'format');
  }

  // „Vorige Version starten“ (Entscheidung 5)
  {
    const s14 = makeServer(); let q = makeUpdater(s14); const pq = q.userData; q.chooseAtStart();
    await install(q, s14, '0.6.1');
    q = boot(s14, pq); q.onReady({ save: (SF), global: 1 });
    check('Vorige Version: angeboten (mitgeliefert 0.6.0)', () => { const p = q.info().previous; return p && p.version === '0.6.0' && p.allowed; });
    check('Vorige Version: Neustart vorher nicht erlaubt', () => !q.canRestart());
    check('Vorige Version: gewählt → aktiv = mitgeliefert, Paket nicht erneut angeboten, Neustart erlaubt', () => q.startPrevious() && q.readState().aktiv === null && q.readState().defekt.includes('0.6.1') && q.canRestart());
    const s15 = makeServer(); let r = makeUpdater(s15); const pr = r.userData; r.chooseAtStart();
    await install(r, s15, '0.6.1'); r = boot(s15, pr); r.onReady({ save: (SF + 1), global: 1 });
    check('Vorige Version: gesperrt bei neuerem Format', () => r.info().previous.allowed === false && r.startPrevious() === false && r.readState().aktiv === '0.6.1');
    const s16 = makeServer(); let w = makeUpdater(s16); w.chooseAtStart();
    check('Vorige Version: ohne Paket nicht angeboten', () => w.info().previous === null);
  }
  // Kein Zurückspielen: Paket mit Version ≤ höchster installierter
  {
    const s17 = makeServer(); let x = makeUpdater(s17); const px = x.userData; x.chooseAtStart();
    await install(x, s17, '0.6.2');
    x = boot(s17, px); x.onReady({ save: (SF), global: 1 });
    x.startPrevious();
    x = boot(s17, px); x.onReady({ save: (SF), global: 1 });
    srv = s17; s17.offer('0.6.1', pkg('0.6.1'));
    x.setMode('download'); await new Promise((r) => setTimeout(r, 30));
    check('Kein Zurückspielen eines älteren signierten Pakets (0.6.1 < höchste 0.6.2)', () => x.phase === 'notice' && x.readState().aktiv === null);
  }

  // ---------- Vorab-Testweg (vorabtest.json, 0.6 Etappe A Teil 2b) ----------
  {
    const vorab = (u, tag) => fs.writeFileSync(path.join(u.userData, 'vorabtest.json'), JSON.stringify({ tag }));
    const prerel = (srv, version, p) => { srv.offer(version, p); const r = { ...srv.release, prerelease: true }; srv.release = { tag_name: 'v0.6.0', draft: false, prerelease: false, assets: [] }; srv.tagged = { [`v${version}`]: r }; };
    const sv = makeServer(); let v = makeUpdater(sv); const pv = v.userData; fs.mkdirSync(pv, { recursive: true }); vorab(v, 'v0.6.3');
    v = boot(sv, pv); v.onReady({ save: (SF), global: 1 });
    check('Vorabtest: Tag aus vorabtest.json erkannt (Fenstertitel)', () => v.vorabTag === 'v0.6.3');
    prerel(sv, '0.6.3', pkg('0.6.3')); sv.calls.length = 0;
    v.setMode('download'); for (let i = 0; i < 50 && v.phase !== 'installed' && v.phase !== 'failed'; i++) await new Promise((r) => setTimeout(r, 5));
    check('Vorabtest: Vorabversion genau dieses Tags wird geladen und eingebaut', () => v.phase === 'installed' && v.readState().aktiv === '0.6.3');
    check('Vorabtest: nur releases/tags/<Tag> abgefragt, nicht latest', () => sv.calls[0] === 'https://api.github.com/repos/maltebudach99-prog/mimo/releases/tags/v0.6.3' && !sv.calls.some((c) => c.endsWith('/latest')));
    check('Vorabtest: andere API-Pfade bleiben gesperrt', () => !v.allowedUrl('https://api.github.com/repos/maltebudach99-prog/mimo/releases/tags/v0.6.4', true) && !v.allowedUrl('https://api.github.com/repos/fremd/mimo/releases/tags/v0.6.3', true));
    v = boot(sv, pv);
    check('Vorabtest: Version erreicht → wieder releases/latest (vergessene Datei blockiert nichts)', () => v.vorabTag === null && v.apiUrl().endsWith('/releases/latest'));
    const sw = makeServer(); let w = makeUpdater(sw); const pw = w.userData; fs.mkdirSync(pw, { recursive: true }); vorab(w, 'v0.6.3');
    w = boot(sw, pw); w.onReady({ save: (SF), global: 1 });
    prerel(sw, '0.6.3', pkg('0.6.3')); sw.tagged['v0.6.3'].tag_name = 'v0.6.4';
    w.setMode('download'); await new Promise((r) => setTimeout(r, 20));
    check('Vorabtest: Antwort mit anderem Tag wird ignoriert', () => w.phase === null);
    const sx = makeServer(); let x = makeUpdater(sx); const px = x.userData; fs.mkdirSync(px, { recursive: true }); vorab(x, 'v0.6.3');
    x = boot(sx, px); x.onReady({ save: (SF), global: 1 });
    prerel(sx, '0.6.3', pkg('0.6.3', { key: keyB }));
    x.setMode('download'); for (let i = 0; i < 50 && x.phase !== 'installed' && x.phase !== 'failed'; i++) await new Promise((r) => setTimeout(r, 5));
    check('Vorabtest: Signatur bleibt Pflicht (fremder Schlüssel → abgelehnt)', () => x.phase === 'failed' && x.error === 'check' && x.readState().aktiv === null);
    const sy = makeServer(); let y = makeUpdater(sy); const py = y.userData; fs.mkdirSync(py, { recursive: true });
    for (const bad of ['{"tag":"v0.6.3/../x"}', '{"tag":"0.6.3"}', 'kaputt', JSON.stringify({ tag: 'v0.6.3', x: 'y'.repeat(2000) })]) {
      fs.writeFileSync(path.join(py, 'vorabtest.json'), bad);
      y = boot(sy, py);
      check(`Vorabtest: ungültige Datei ignoriert (${bad.slice(0, 18)})`, () => y.vorabTag === null);
    }
    vorab(y, 'v0.6.3');
    const st = makeUpdater(sy, { userData: py, channel: 'steam' }); st.chooseAtStart();
    check('Vorabtest: Steam liest keine vorabtest.json', () => st.vorabTag === null);
    const ohne = makeServer(); let o = makeUpdater(ohne); o.chooseAtStart(); o.onReady({ save: (SF), global: 1 });
    prerel(ohne, '0.6.3', pkg('0.6.3')); ohne.release = { ...ohne.tagged['v0.6.3'] };
    o.setMode('download'); await new Promise((r) => setTimeout(r, 20));
    check('Ohne vorabtest.json: Vorabversion aus releases/latest weiter ignoriert', () => o.phase === null);
  }

  // ---------- Release-Weg: Prüfer für publish.ps1 und Bau-Skript (0.6 Etappe A Teil 2b) ----------
  {
    const P = require('../desktop/spieldaten-paket.js');
    const realMain = fs.readFileSync(path.join(__dirname, '..', 'desktop', 'main.js'), 'utf8');
    check('main.js: genau zwei gültige öffentliche Schlüssel (Haupt + Ersatz, seit T3), kein Test-Marker', () => U.publicKeysInMain(realMain).length === 2);
    check('main.js: kein Testbau-Schlüssel aus 2a mehr', () => !realMain.includes('IOVhTxfoCBqjKADPiYHHcOrj5swYMOpbAtUJHbupeTs='));
    const marker = ['MIMO', 'TESTSCHLUESSEL'].join('-');
    check('Prüfer lehnt bekannten Test-Schlüssel ab (auch ohne Marker)', () => throws(() => U.publicKeysInMain(`const PUBLIC_KEYS = Object.freeze([\n  '${U.TEST_PUBLIC_KEYS[0]}',\n]);`), /Test-Schlüssel/));
    check('Prüfer: auskommentierter Schlüssel zählt nicht, „//“ im Base64 bleibt gültig', () => throws(() => U.publicKeysInMain(`const PUBLIC_KEYS = Object.freeze([\n  // '${pubB64(keyA)}',\n]);`), /ungültig/)
      && U.publicKeysInMain(`const PUBLIC_KEYS = Object.freeze([\n  'ab//${pubB64(keyA).slice(4)}', // Kommentar\n]);`).length === 1);
    check('main.js: Testbau nur gepackt, legt nie Verknüpfungen an, nie %APPDATA%\\MIMO', () => /if \(!app\.isPackaged\) return null;/.test(realMain) && /!app\.isPackaged \|\| TESTBAU \|\|/.test(realMain) && /app\.isPackaged && !TESTBAU &&/.test(realMain) && /(real|REAL_DIRS)\.includes\(path\.resolve\(opts\.profile\)/.test(realMain));
    check('Prüfer lehnt main.js mit Test-Marker ab', () => throws(() => U.publicKeysInMain(realMain + `// ${marker}`), /Test-Marker/));
    for (const f of ['main.js', 'updater.js', 'preload.js', 'vertrieb.json', 'package.json']) {
      check(`Ausgelieferte Datei desktop/${f} enthält den Test-Marker nicht wörtlich`, () => !fs.readFileSync(path.join(__dirname, '..', 'desktop', f), 'utf8').includes(marker));
    }
    // Kleines Probe-Projekt mit eigenem Schlüssel (keyA) in main.js
    const proj = path.join(ROOT, 'Projekt Ü');
    const mk = (rel, data) => { const f = path.join(proj, ...rel.split('/')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
    mk('desktop/package.json', JSON.stringify({ build: { extraResources: [
      { from: '../index.html', to: 'game/index.html' }, { from: '../css', to: 'game/css' }, { from: '../js', to: 'game/js' }, { from: '../assets', to: 'game/assets' }] } }));
    mk('desktop/main.js', `const PUBLIC_KEYS = Object.freeze([\n  '${pubB64(keyA)}',\n]);\n`);
    mk('index.html', '<!doctype html><title>MIMO</title>');
    mk('css/style.css', 'body{}');
    mk('js/data/config.js', "G.VERSION = '0.6.1';\nG.MIN_DESKTOP = '0.6.0';\n");
    fs.copyFileSync(path.join(__dirname, '..', 'js', 'save', 'migrations.js'), (mk('js/save/migrations.js', ''), path.join(proj, 'js', 'save', 'migrations.js')));
    fs.copyFileSync(path.join(__dirname, '..', 'js', 'save', 'saveManager.js'), path.join(proj, 'js', 'save', 'saveManager.js'));
    mk('assets/bild.png', Buffer.from([1, 2, 3]));
    const pem = path.join(ROOT, 'probe-privat.pem');
    fs.writeFileSync(pem, keyA.privateKey.export({ type: 'pkcs8', format: 'pem' }));
    const pemB = path.join(ROOT, 'fremd-privat.pem');
    fs.writeFileSync(pemB, keyB.privateKey.export({ type: 'pkcs8', format: 'pem' }));
    const out1 = path.join(ROOT, 'paket1');
    const out2 = path.join(ROOT, 'paket2');
    let b1 = null;
    check('Bau-Skript: Paket gebaut (v0.6.1 → 0.6.1, minDesktop aus G.MIN_DESKTOP, Formate gelesen)', () => { b1 = P.build(proj, 'v0.6.1', pem, out1, '0.6.1'); return b1.version === '0.6.1' && b1.minDesktop === '0.6.0' && b1.saveFormat === (SF) && b1.globalFormat === 1 && b1.files === 6; });
    check('Bau-Skript: bitgleich wiederholbar', () => { P.build(proj, 'v0.6.1', pem, out2, '0.6.1'); return fs.readFileSync(path.join(out1, U.ZIP_NAME)).equals(fs.readFileSync(path.join(out2, U.ZIP_NAME))) && fs.readFileSync(path.join(out1, U.SHA_NAME), 'utf8') === fs.readFileSync(path.join(out2, U.SHA_NAME), 'utf8'); });
    check('Bau-Skript: Namen mit „/“, spieldaten.json zuerst, sonst alphabetisch', () => { const names = [...U.readZip(fs.readFileSync(path.join(out1, U.ZIP_NAME))).keys()]; return names.join(',') === 'spieldaten.json,assets/bild.png,css/style.css,index.html,js/data/config.js,js/save/migrations.js,js/save/saveManager.js'; });
    const mainP = path.join(proj, 'desktop', 'main.js');
    check('Rundlauf (Prüfer wie im Spiel): gültig', () => U.verifyRelease(path.join(out1, U.ZIP_NAME), path.join(out1, U.SHA_NAME), '0.6.1', mainP).ok === true);
    check('Rundlauf: falsche Version → abgelehnt', () => throws(() => U.verifyRelease(path.join(out1, U.ZIP_NAME), path.join(out1, U.SHA_NAME), '0.6.2', mainP), /Signatur/));
    check('Rundlauf: verändertes ZIP → abgelehnt', () => { const z = path.join(ROOT, 'veraendert.zip'); const b = fs.readFileSync(path.join(out1, U.ZIP_NAME)); b[b.length - 30] ^= 1; fs.writeFileSync(z, b); return throws(() => U.verifyRelease(z, path.join(out1, U.SHA_NAME), '0.6.1', mainP)); });
    check('Rundlauf: anderer öffentlicher Schlüssel in main.js → abgelehnt', () => { const m2 = path.join(ROOT, 'main-fremd.js'); fs.writeFileSync(m2, `const PUBLIC_KEYS = Object.freeze([ '${pubB64(keyB)}' ]);`); return throws(() => U.verifyRelease(path.join(out1, U.ZIP_NAME), path.join(out1, U.SHA_NAME), '0.6.1', m2), /Signatur/); });
    // Ersatzschlüssel (T3 Punkt 0a): main.js mit Haupt- UND Ersatzschlüssel; ein Paket mit dem Ersatzschlüssel ist gültig,
    // eines mit einem fremden Schlüssel nicht. Dazu: die echte desktop/main.js führt genau zwei gültige Schlüssel.
    const keyE = crypto.generateKeyPairSync('ed25519');
    const pemE = path.join(ROOT, 'ersatz-privat.pem');
    fs.writeFileSync(pemE, keyE.privateKey.export({ type: 'pkcs8', format: 'pem' }));
    const proj2 = path.join(ROOT, 'proj-ersatz');
    fs.cpSync(proj, proj2, { recursive: true });
    const main2 = path.join(proj2, 'desktop', 'main.js');
    fs.writeFileSync(main2, `const PUBLIC_KEYS = Object.freeze([\n  '${pubB64(keyA)}', // Haupt\n  '${pubB64(keyE)}', // Ersatz\n]);\n`);
    const outE = path.join(ROOT, 'paket-ersatz');
    check('Ersatzschlüssel: Paket mit Ersatzschlüssel gebaut und gültig', () => { P.build(proj2, 'v0.6.1', pemE, outE, '0.6.1'); return U.verifyRelease(path.join(outE, U.ZIP_NAME), path.join(outE, U.SHA_NAME), '0.6.1', main2).ok === true; });
    check('Ersatzschlüssel: Paket mit Hauptschlüssel weiter gültig', () => U.verifyRelease(path.join(out1, U.ZIP_NAME), path.join(out1, U.SHA_NAME), '0.6.1', main2).ok === true);
    check('Ersatzschlüssel: fremder Schlüssel → Bau abgelehnt', () => throws(() => P.build(proj2, 'v0.6.1', pemB, path.join(ROOT, 'p-fremd'), '0.6.1'), /passt zu keinem/));
    check('Ersatzschlüssel: Paket mit fremdem Schlüssel → Prüfung abgelehnt', () => { P.build(proj, 'v0.6.1', pem, path.join(ROOT, 'p-f2'), '0.6.1'); const sig = U.parseSignedSha(fs.readFileSync(path.join(ROOT, 'p-f2', U.SHA_NAME), 'utf8')); return !U.verifySignature(sig, U.publicKeysFrom([pubB64(keyE), pubB64(keyB)])); });
    check('Ersatzschlüssel: echte desktop/main.js hat genau 2 gültige Schlüssel (Haupt + Ersatz)', () => { const k = U.publicKeysInMain(fs.readFileSync(path.join(__dirname, '..', 'desktop', 'main.js'), 'utf8')); return k.length === 2 && new Set(k).size === 2 && U.publicKeysFrom(k).length === 2; });
    const game = path.join(ROOT, 'game');
    for (const d of ['index.html', 'css', 'js', 'assets']) fs.cpSync(path.join(proj, d), path.join(game, d), { recursive: true });
    check('Vergleich Paket ↔ mitgelieferte Spieldateien: gleich', () => P.compare(path.join(out1, U.ZIP_NAME), game).files === 6);
    check('Vergleich: geänderte/zusätzliche Datei in resources/game → Abbruch', () => { fs.writeFileSync(path.join(game, 'css', 'style.css'), 'x'); fs.writeFileSync(path.join(game, 'neu.html'), 'x'); return throws(() => P.compare(path.join(out1, U.ZIP_NAME), game), /anders: css\/style\.css.*nur in game: neu\.html|nur in game: neu\.html.*anders/); });
    check('Bau-Skript: privater Schlüssel passt nicht zu main.js → Abbruch', () => throws(() => P.build(proj, 'v0.6.1', pemB, path.join(ROOT, 'p3'), '0.6.1'), /passt zu keinem/));
    check('Bau-Skript: privater Schlüssel fehlt → Abbruch', () => throws(() => P.build(proj, 'v0.6.1', path.join(ROOT, 'gibtsnicht.pem'), path.join(ROOT, 'p3'), '0.6.1'), /fehlt/));
    check('Bau-Skript: minDesktop höher als Desktop-Version → Abbruch', () => throws(() => P.build(proj, 'v0.6.1', pem, path.join(ROOT, 'p3'), '0.5.1'), /minDesktop/));
    mk('js/test.js', `// ${marker}`);
    check('Bau-Skript: Test-Marker in den Spieldateien → Abbruch', () => throws(() => P.build(proj, 'v0.6.1', pem, path.join(ROOT, 'p3'), '0.6.1'), /Test-Marker/));
    fs.unlinkSync(path.join(proj, 'js', 'test.js'));
    mk('js/werkzeug.exe', 'MZ');
    check('Bau-Skript: unerlaubte Datei (.exe) → Abbruch', () => throws(() => P.build(proj, 'v0.6.1', pem, path.join(ROOT, 'p3'), '0.6.1'), /Endung|nicht erlaubt/));
    fs.unlinkSync(path.join(proj, 'js', 'werkzeug.exe'));
  }

  // ---------- Netz: _netFetch mit nachgebautem Electron net (seit 0.6.1: GitHub schickt gzip, content-length = gepackte Größe) ----------
  {
    const { EventEmitter } = require('events');
    const LIMITS_API = U.LIMITS.apiBytes;
    // plan: { status, headers, chunks: [Buffer], abort } – wie Electron: Antwort-Ereignisse nach req.end(), Daten bereits entpackt
    const netUpd = (plan) => {
      const u = makeUpdater(null);
      const seen = { headers: {}, requests: 0 };
      u.net = { request() {
        seen.requests++;
        const req = new EventEmitter();
        req.setHeader = (k, v) => { seen.headers[String(k).toLowerCase()] = v; };
        req.followRedirect = () => {};
        req.abort = () => {};
        req.end = () => setImmediate(() => {
          const res = new EventEmitter();
          res.statusCode = plan.status || 200;
          res.headers = plan.headers || {};
          req.emit('response', res);
          for (const c of plan.chunks || []) res.emit('data', c);
          if (plan.abort) res.emit('aborted'); else res.emit('end');
        });
        return req;
      } };
      u.ses = {};
      return { u, seen };
    };
    const body = Buffer.from(JSON.stringify({ tag_name: 'v0.6.1', draft: false, prerelease: true, assets: [], text: 'x'.repeat(10000) }));
    const fetchApi = async (plan, max = LIMITS_API) => { const { u, seen } = netUpd(plan); const buf = await u._netFetch(u.apiUrl(), { maxBytes: max, redirects: false, api: true }); return { buf, seen }; };
    const fails = async (plan, re, max = LIMITS_API) => { try { await fetchApi(plan, max); return false; } catch (err) { return err instanceof U.NetError && re.test(err.message); } };
    const halves = [body.subarray(0, 4000), body.subarray(4000)];
    await checkAsync('Netz: Anfrage ohne Kompression (Accept-Encoding: identity), Accept für die API gesetzt', async () => {
      const { seen } = await fetchApi({ headers: { 'content-length': String(body.length) }, chunks: halves });
      return seen.headers['accept-encoding'] === 'identity' && seen.headers.accept === 'application/vnd.github+json' && seen.headers['user-agent'] === 'MIMO-Desktop';
    });
    await checkAsync('Netz: auch beim Laden der Anhänge Accept-Encoding: identity', async () => {
      const { u, seen } = netUpd({ headers: { 'content-length': '3' }, chunks: [Buffer.from('abc')] });
      const buf = await u._netFetch(u.assetUrl('v0.6.1', U.SHA_NAME), { maxBytes: 4096, redirects: true });
      return buf.toString() === 'abc' && seen.headers['accept-encoding'] === 'identity' && seen.headers.accept === 'application/octet-stream';
    });
    await checkAsync('Netz: komprimierte Antwort (gzip) mit kleinerer content-length → vollständig angenommen (Fehler aus 0.6)', async () => {
      const { buf } = await fetchApi({ headers: { 'content-encoding': 'gzip', 'content-length': String(Math.floor(body.length / 4)) }, chunks: halves });
      return buf.equals(body) && JSON.parse(buf.toString('utf8')).tag_name === 'v0.6.1';
    });
    await checkAsync('Netz: komprimiert, Kopfzeile als Liste (["br"]) → angenommen', async () => {
      const { buf } = await fetchApi({ headers: { 'content-encoding': ['br'], 'content-length': '100' }, chunks: halves });
      return buf.equals(body);
    });
    await checkAsync('Netz: unkomprimierte Antwort, Größe passt → angenommen', async () => {
      const { buf } = await fetchApi({ headers: { 'content-length': String(body.length) }, chunks: halves });
      return buf.equals(body);
    });
    await checkAsync('Netz: wirklich abgebrochene Antwort (unkomprimiert, weniger Bytes als content-length) → „unvollständig“', async () => fails({ headers: { 'content-length': String(body.length) }, chunks: [body.subarray(0, body.length - 100)] }, /^unvollständig$/));
    await checkAsync('Netz: „identity“ zählt als unkomprimiert → zu wenig Bytes = „unvollständig“', async () => fails({ headers: { 'content-encoding': 'Identity', 'content-length': String(body.length) }, chunks: [body.subarray(0, 50)] }, /^unvollständig$/));
    await checkAsync('Netz: Verbindung bricht ab (auch komprimiert) → „abgebrochen“', async () => fails({ headers: { 'content-encoding': 'gzip', 'content-length': '10' }, chunks: [body.subarray(0, 50)], abort: true }, /^abgebrochen$/));
    await checkAsync('Netz: Obergrenze bleibt streng – komprimiert mit content-length über der Grenze → „zu groß“', async () => fails({ headers: { 'content-encoding': 'gzip', 'content-length': String(LIMITS_API + 1) }, chunks: halves }, /^zu groß$/));
    await checkAsync('Netz: Obergrenze bleibt streng – komprimiert, entpackt mehr als erlaubt → „zu groß“', async () => fails({ headers: { 'content-encoding': 'gzip', 'content-length': '100' }, chunks: halves }, /^zu groß$/, 5000));
    await checkAsync('Netz: HTTP 404 → Fehler, nichts angenommen', async () => fails({ status: 404, headers: {}, chunks: [] }, /^HTTP 404$/));
    check('Netz: plainEncoding – leer/identity ja, gzip/br/deflate nein', () => [undefined, null, '', 'identity', ' IDENTITY ', ['identity']].every((v) => U.plainEncoding(v))
      && ['gzip', 'br', 'deflate', ['gzip'], 'gzip, identity'].every((v) => !U.plainEncoding(v)));
  }

  // ---------- Suche fehlgeschlagen: Zeile in den Einstellungen + „Erneut prüfen“ (seit 0.6.1) ----------
  {
    const waitIdle = async (u) => { for (let i = 0; i < 100 && (u.searching || u.busy); i++) await new Promise((r) => setTimeout(r, 5)); };
    const mkFailing = (failCount) => {
      const srv = makeServer();
      const inner = srv.fetch;
      srv.failLeft = failCount;
      srv.apiCalls = 0;
      srv.fetch = async (url, opts) => { if (opts.api) { srv.apiCalls++; if (srv.failLeft > 0) { srv.failLeft--; throw new U.NetError('unvollständig'); } } return inner(url, opts); };
      return srv;
    };
    const srv = mkFailing(1);
    srv.release = { tag_name: 'v0.6.1', draft: false, prerelease: false, assets: [] }; // gleiche Version: nichts Neues
    const u = boot(srv, path.join(ROOT, 'Suche 1'), { appVersion: '0.6.1' });
    const sent = [];
    u.send = (st) => sent.push(st);
    u.setMode('notice');
    await waitIdle(u);
    check('Suche fehlgeschlagen → Zustand „checkfail“ an das Spiel (kein Phasenwechsel, kein Fenster)', () => u.publicState() && u.publicState().phase === 'checkfail' && u.phase === null && sent.length === 1 && sent[0].phase === 'checkfail' && u.info().state.phase === 'checkfail');
    u.recheck();
    check('„Erneut prüfen“ sofort danach (< 3 s) → keine neue Abfrage', () => srv.apiCalls === 1 && u.publicState().phase === 'checkfail');
    u.setMode('off');
    u.lastCheckAt = 0;
    u.recheck();
    check('„Erneut prüfen“ bei Stufe „Aus“ → keine Abfrage', () => srv.apiCalls === 1);
    u.setMode('notice');
    u.recheck();
    check('„Erneut prüfen“ → „sucht …“ wird gemeldet', () => sent.some((s) => s.phase === 'searching'));
    await waitIdle(u);
    check('„Erneut prüfen“ erfolgreich, nichts Neues → Zeile gelöscht („idle“), Zustand leer', () => srv.apiCalls === 2 && u.publicState() === null && sent[sent.length - 1].phase === 'idle' && u.phase === null);
    u.lastCheckAt = 0;
    u.recheck();
    check('„Erneut prüfen“ ohne vorherigen Fehler → keine Abfrage', () => srv.apiCalls === 2);
    // Fehler, dann Erfolg mit neuer Version: danach gilt der normale Weg (Angebot/Hinweis)
    const srv2 = mkFailing(1);
    srv2.offer('0.6.2', pkg('0.6.2'));
    const u2 = boot(srv2, path.join(ROOT, 'Suche 2'), { appVersion: '0.6.1' });
    u2.setMode('notice');
    await waitIdle(u2);
    const first = u2.publicState();
    u2.lastCheckAt = 0;
    u2.recheck();
    await waitIdle(u2);
    check('Erst Fehler, dann „Erneut prüfen“ findet 0.6.2 → Angebot wie gewohnt (Phase offer, Version 0.6.2)', () => first && first.phase === 'checkfail' && u2.phase === 'offer' && u2.publicState().phase === 'offer' && u2.publicState().version === '0.6.2' && srv2.apiCalls === 2);
    u2.lastCheckAt = 0;
    u2.recheck();
    check('Mit bekannter neuer Version → „Erneut prüfen“ ohne Wirkung', () => srv2.apiCalls === 2);
    // Stufe „Aus“ während der Abfrage (code-pruefer): Ergebnis wird trotzdem gemeldet, „sucht …“ bleibt nicht stehen
    const srv3 = mkFailing(1);
    srv3.release = { tag_name: 'v0.6.1', draft: false, prerelease: false, assets: [] };
    const u3 = boot(srv3, path.join(ROOT, 'Suche 3'), { appVersion: '0.6.1' });
    const sent3 = [];
    u3.send = (st) => sent3.push(st);
    u3.setMode('notice');
    await waitIdle(u3);
    u3.lastCheckAt = 0;
    u3.recheck();
    u3.setMode('off');
    await waitIdle(u3);
    check('Wechsel auf „Aus“ während „Erneut prüfen“ → Ergebnis („idle“) kommt trotzdem an', () => sent3.length >= 3 && sent3[sent3.length - 1].phase === 'idle' && u3.publicState() === null);
  }

  // ---------- Ergebnis ----------
  try { U.removeTree(ROOT); } catch (err) { /* Temp */ }
  const passed = results.filter((r) => r[1]).length;
  for (const [name, ok] of results) if (!ok) console.log(`FEHLER: ${name}`);
  if (process.argv.includes('--liste')) for (const [name, ok] of results) console.log(`${ok ? 'ok  ' : 'FEHL'} ${name}`);
  console.log(`${passed} / ${results.length} Tests bestanden`);
  process.exit(passed === results.length ? 0 : 1);
})();
