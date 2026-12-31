// Musik im Spieldaten-Paket (0.7 U1): passt das Paket mit Musik noch zum veröffentlichten Updater 0.6.1?
// 0.6.1 nimmt nur .html/.webmanifest (oben), .js (js/), .css (css/), .png/.jpg (assets/), ASCII-Namen, höchstens 20 MB gepackt, 8 MB je Datei,
// 40 MB entpackt, 500 Einträge. Die Regeln von 0.6.1 stehen hier fest (nicht aus desktop/updater.js gelesen, das sich ändern darf).
// Baut das ZIP wie desktop/spieldaten-paket.js (gleiche Dateiauswahl, Deflate 9) im Speicher und liest es mit dem Leser des Updaters.
// Aufruf: node tests/musik.node.js   (auch über tests/run-tests.ps1 -Only musik)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const U = require('../desktop/updater.js');
const P = require('../desktop/spieldaten-paket.js');

const ROOT = path.join(__dirname, '..');
const L061 = Object.freeze({ zipBytes: 20 * 1024 * 1024, entries: 500, fileBytes: 8 * 1024 * 1024, totalBytes: 40 * 1024 * 1024, nameLength: 180 });
const GOAL = 16 * 1024 * 1024; // Ziel: Paket mit Musik höchstens etwa 16 MB gepackt
const MB = (b) => (b / 1048576).toFixed(2) + ' MB';

const results = [];
function check(name, fn) {
  try { const r = fn(); results.push([typeof r === 'string' ? `${name} (${r})` : name, r !== false]); } catch (err) { results.push([`${name} – ${err && err.message}`, false]); }
}

// Namensregeln von 0.6.1 (desktop/updater.js checkName, Stand v0.6.1)
function ok061(name) {
  if (!name || name.length > L061.nameLength) return false;
  const parts = name.split('/');
  for (const p of parts) if (!/^[A-Za-z0-9_.-]+$/.test(p) || p === '.' || p === '..' || p.endsWith('.')) return false;
  const ext = path.posix.extname(name);
  const top = parts.length === 1;
  return (top && (ext === '.html' || ext === '.webmanifest'))
    || (!top && ext === '.js' && parts[0] === 'js')
    || (!top && ext === '.css' && parts[0] === 'css')
    || (!top && (ext === '.png' || ext === '.jpg') && parts[0] === 'assets');
}

const files = P.gameFiles(ROOT); // Map name → Buffer (wie beim Paketbau)
const names = [...files.keys()];
const music = names.filter((n) => n.startsWith('js/music/'));
let zip = null;

check('Musikdateien liegen im Paket (js/music/*.js)', () => music.length >= 14 && music.every((n) => /^js\/music\/[a-z0-9]+\.js$/.test(n)) ? `${music.length} Dateien` : false);
check('Jede Datei: Endung, Ordner und ASCII-Name erlaubt in 0.6.1', () => {
  const bad = names.filter((n) => !ok061(n));
  if (bad.length) throw new Error('nicht erlaubt: ' + bad.slice(0, 5).join(', '));
  for (const n of names) U.checkName(n); // und im aktuellen Updater
  return `${names.length} Dateien`;
});
check('Jede Datei höchstens 8 MB, zusammen höchstens 40 MB entpackt, höchstens 500 Einträge', () => {
  let total = 0, max = 0, maxName = '';
  for (const [n, b] of files) { total += b.length; if (b.length > max) { max = b.length; maxName = n; } }
  if (max > L061.fileBytes) throw new Error(`${maxName} ${MB(max)}`);
  if (total > L061.totalBytes) throw new Error('entpackt ' + MB(total));
  if (names.length + 2 > L061.entries) throw new Error('Einträge ' + names.length);
  return `entpackt ${MB(total)}, größte ${maxName} ${MB(max)}`;
});
check('Gepackt höchstens 20 MB (Ziel etwa 16 MB), der Leser des Updaters nimmt es an', () => {
  zip = P.zipWrite([...files.entries()]);
  if (zip.length > L061.zipBytes) throw new Error('gepackt ' + MB(zip.length));
  if (zip.length > GOAL) throw new Error(`gepackt ${MB(zip.length)} – über dem Ziel von ${MB(GOAL)}`);
  const back = U.readZip(zip, Object.assign({}, U.LIMITS, L061));
  const n = back instanceof Map ? back.size : Array.isArray(back) ? back.length : Object.keys(back).length;
  if (n !== names.length) throw new Error('gelesen ' + n);
  return `gepackt ${MB(zip.length)}`;
});

// Inhalt der Musikdateien: Ogg Opus, Messwerte vorhanden, jedes Stück aus js/data/music.js vorhanden
const sandbox = { window: {} };
sandbox.window.G = {};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data/music.js'), 'utf8'), sandbox);
const MD = sandbox.window.G.musicData;
check('Jedes Stück aus js/data/music.js hat eine Datei mit Ogg Opus, loopStart/loopDur und Pegel', () => {
  for (const id of Object.keys(MD.tracks)) {
    const file = `js/music/${MD.tracks[id].file}.js`;
    if (!files.has(file)) throw new Error('fehlt: ' + file);
    vm.runInContext(files.get(file).toString('utf8'), sandbox);
    const p = sandbox.window.G.musicPacks[MD.tracks[id].file];
    const head = Buffer.from(p.data.slice(0, 64), 'base64');
    if (p.kind !== 'loop' || !(p.loopStart > 0) || !(p.loopDur > 30) || typeof p.rms !== 'number' || head.toString('latin1', 0, 4) !== 'OggS' || head.toString('latin1', 28, 36) !== 'OpusHead') throw new Error(id + ': Inhalt');
    delete sandbox.window.G.musicPacks[MD.tracks[id].file];
  }
  return `${Object.keys(MD.tracks).length} Stücke`;
});
check('Kurze Klänge: eine Datei, jede Aufnahme aus musicData.samples enthalten', () => {
  const file = `js/music/${MD.sfxFile}.js`;
  vm.runInContext(files.get(file).toString('utf8'), sandbox);
  const items = sandbox.window.G.musicPacks[MD.sfxFile].items;
  // Verweise (like: vorläufige Klänge, die eine andere Aufnahme nutzen) brauchen nur ein vorhandenes Ziel
  const miss = Object.keys(MD.samples).filter((id) => MD.samples[id].like ? !items[MD.samples[id].like] : !items[id] || Buffer.from(items[id].data.slice(0, 8), 'base64').toString('latin1', 0, 4) !== 'OggS');
  if (miss.length) throw new Error('fehlt: ' + miss.join(', '));
  const attacks = Object.keys(items).filter((id) => /^attack_/.test(id));
  if (attacks.length !== 6 || attacks.some((id) => items[id].dur > 0.35)) throw new Error('Angriffe');
  return `${Object.keys(items).length} Klänge, ${MB(files.get(file).length)}`;
});
check('Keine WAV-Originale und keine anderen Tondateien im Projekt außerhalb von Ausgaben/', () => {
  const bad = [];
  const walk = (dir, rel) => {
    for (const n of fs.readdirSync(dir)) {
      if (['Ausgaben', 'entwurf', 'node_modules', '.git', '.claude'].includes(n)) continue;
      const full = path.join(dir, n), r = rel ? rel + '/' + n : n;
      const st = fs.statSync(full);
      if (st.isDirectory()) walk(full, r);
      else if (/\.(wav|mp3|ogg|opus|flac|m4a|aac|webm)$/i.test(n)) bad.push(r);
    }
  };
  walk(ROOT, '');
  if (bad.length) throw new Error(bad.slice(0, 5).join(', '));
});

const passed = results.filter((r) => r[1]).length;
for (const [name, ok] of results) if (!ok) console.log(`FEHLER: ${name}`);
if (process.argv.includes('--liste')) for (const [name, ok] of results) console.log(`${ok ? 'ok  ' : 'FEHL'} ${name}`);
console.log(`${passed} / ${results.length} Tests bestanden`);
process.exit(passed === results.length ? 0 : 1);
