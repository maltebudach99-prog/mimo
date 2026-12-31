// Vorschau-Schalter für noch nicht freigegebene Klassen (0.9 P2: Paladin bis zur Abnahme von P4).
// Regeln: Nur die ungepackte Desktop-Version (Testverknüpfung) darf gesperrte Klassen zeigen – gepackte Spieler-Versionen,
// der Testbau und der Browser nie. publish.ps1 -DesktopRelease bricht ab, solange in G.classRelease ein false steht.
// Aufruf: node tests/vorschau.node.js   (auch über tests/run-tests.ps1 -Only vorschau)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const results = [];
function check(name, fn) {
  try { const r = fn(); results.push([typeof r === 'string' ? `${name} (${r})` : name, r !== false]); } catch (err) { results.push([`${name} – ${err && err.message}`, false]); }
}

// ---------- Hauptprozess: Antwort auf mimo:preview-classes ----------
const mainJs = read('desktop/main.js');
const handler = /ipcMain\.on\('mimo:preview-classes',\s*\(event\)\s*=>\s*\{\s*event\.returnValue\s*=\s*([^;]+);\s*\}\);/.exec(mainJs);
check('desktop/main.js beantwortet mimo:preview-classes mit einem einzigen Ausdruck', () => !!handler);
// Eigenes Testprofil: Definition von OWN_PROFILE aus main.js mit nachgebautem app/path auswerten
const ownDef = /const OWN_PROFILE = ([^;]+);/.exec(mainJs);
const nodePath = require('path');
const REAL = ['C:/Users/x/AppData/Roaming/MIMO'];
const REAL_DIRS = REAL.map((d) => nodePath.resolve(d).toLowerCase());
function ownProfile(profile) {
  return new Function('opts', 'REAL_DIRS', 'path', `return (${ownDef[1]});`)({ profile }, REAL_DIRS, nodePath);
}
function answer(isPackaged, fromGame, testbau, profile = 'C:/Test/MIMO-0.6-Test') {
  const fn = new Function('app', 'fromGame', 'event', 'TESTBAU', 'opts', 'OWN_PROFILE', `return (${handler[1]});`);
  return fn({ isPackaged }, () => fromGame, {}, testbau, { profile }, ownProfile(profile));
}
check('main.js: OWN_PROFILE vergleicht mit dem echten Ordner (REAL_DIRS)', () => !!ownDef && /REAL_DIRS\.includes/.test(ownDef[1]));
check('ungepackt mit --profil auf den echten %APPDATA%\\MIMO: aus', () => answer(false, true, null, REAL[0]) === false && answer(false, true, null, REAL[0].toUpperCase()) === false);
check('gepackte Version (Spieler): immer aus', () => answer(true, true, null) === false);
check('gepackter Testbau: aus', () => answer(true, true, { profile: 'x' }) === false);
check('ungepackt (Testverknüpfung „MIMO 0.6 Test“): an', () => answer(false, true, null) === true);
check('fremde Seite/Unterrahmen: aus', () => answer(false, false, null) === false);
check('ungepackt ohne eigenes Testprofil (echtes %APPDATA%\\MIMO): aus', () => answer(false, true, null, null) === false);
check('Ausdruck hängt an app.isPackaged', () => /!\s*app\.isPackaged/.test(handler[1]) && !/\|\|/.test(handler[1]));

// ---------- Brücke: nur echtes true ----------
const preload = read('desktop/preload.js');
check('preload: previewClasses gibt nur bei === true an', () => /previewClasses:\s*\(\)\s*=>\s*ipcRenderer\.sendSync\('mimo:preview-classes'\)\s*===\s*true/.test(preload));

// ---------- Spiel: js/core/platform.js + js/data/classes.js ----------
function game(bridge, extra) {
  const window = { mimoDesktop: bridge };
  const sandbox = { window, console, Date, Math, Object, JSON, Number, String, Array };
  vm.createContext(sandbox);
  window.G = { t: (k) => k };
  vm.runInContext(read('js/core/platform.js'), sandbox, { filename: 'platform.js' });
  if (extra) extra(window.G);
  vm.runInContext(read('js/data/classes.js'), sandbox, { filename: 'classes.js' });
  return window.G;
}
const desktop = (answerFn) => ({ platform: 'desktop', quit() {}, toggleFullscreen() {}, writeBackup() { return true; }, previewClasses: answerFn });

// Vor der Freigabe (G.classRelease.paladin === false) gelten die Sperr-Prüfungen, danach die Freigabe-Prüfungen – beim Release nur den Schalter umlegen.
const REL = game(undefined).classRelease.paladin === true;
if (!REL) {
  check('Browser (ohne Brücke): Paladin nicht wählbar', () => {
    const G = game(undefined);
    return G.preview.all === false && !G.classSelectOrder().includes('paladin');
  });
  check('Desktop ohne previewClasses (alte Brücke 0.8): nicht wählbar', () => {
    const b = desktop(undefined); delete b.previewClasses;
    return !game(b).classSelectOrder().includes('paladin');
  });
  check('Desktop, Hauptprozess sagt nein: nicht wählbar', () => !game(desktop(() => false)).classSelectOrder().includes('paladin'));
  check('Desktop, Brücke wirft einen Fehler: nicht wählbar', () => !game(desktop(() => { throw new Error('x'); })).classSelectOrder().includes('paladin'));
  check('Desktop, Antwort kein echtes true: nicht wählbar', () => !game(desktop(() => 'true')).classSelectOrder().includes('paladin'));
  check('ungepackte Desktop-Version: Paladin am Ende der Klassenwahl', () => {
    const order = game(desktop(() => true)).classSelectOrder();
    return order[order.length - 1] === 'paladin' && order.length === 7;
  });
  check('G.classOrder bleibt bei 6 Klassen ohne Paladin', () => {
    const G = game(desktop(() => true));
    return G.classOrder.length === 6 && !G.classOrder.includes('paladin');
  });
  check('Paladin ist noch gesperrt (G.classRelease.paladin === false)', () => game(undefined).classRelease.paladin === false);
} else {
  check('Freigabe: Browser (ohne Brücke) zeigt den Paladin am Ende', () => { const o = game(undefined).classSelectOrder(); return o.length === 7 && o[6] === 'paladin'; });
  check('Freigabe: Desktop ohne previewClasses (alte Brücke 0.8): wählbar', () => { const b = desktop(undefined); delete b.previewClasses; return game(b).classSelectOrder().includes('paladin'); });
  check('Freigabe: Desktop, Hauptprozess sagt nein: trotzdem wählbar', () => game(desktop(() => false)).classSelectOrder().includes('paladin'));
  check('Freigabe: G.classOrder hat 7 Klassen, Paladin zuletzt', () => { const G = game(undefined); return G.classOrder.length === 7 && G.classOrder[6] === 'paladin'; });
  check('Freigabe: keine Klasse mehr gesperrt', () => !Object.values(game(undefined).classRelease).includes(false));
  check('Freigabe: Vorschau doppelt nichts (Paladin genau einmal)', () => game(desktop(() => true)).classSelectOrder().filter((c) => c === 'paladin').length === 1);
  check('Freigabe: Tests-Vorschau doppelt nichts', () => { const G = game(undefined); G.preview.classes.push('paladin'); return G.classSelectOrder().filter((c) => c === 'paladin').length === 1; });
}
check('Tests können einzelne Klassen freischalten (G.preview.classes)', () => {
  const G = game(undefined);
  G.preview.classes.push('paladin');
  return G.classSelectOrder().includes('paladin');
});

// ---------- publish.ps1: kein Desktop-Release mit gesperrter Klasse ----------
const pub = read('publish.ps1');
check('publish.ps1 prüft G.classRelease vor jedem Desktop-Release', () => {
  const i = pub.indexOf('if ($DesktopRelease) {');
  const j = pub.indexOf("G\\.classRelease", i);
  const k = pub.indexOf('# ----- Freigeben', i);
  return i > 0 && j > i && j < k && /-match ':\\s\*false'\) \{ throw/.test(pub.slice(j, k));
});

const passed = results.filter((r) => r[1]).length;
for (const [name, ok] of results) if (!ok) console.log(`FEHLER: ${name}`);
if (process.argv.includes('--liste')) for (const [name, ok] of results) console.log(`${ok ? 'ok  ' : 'FEHL'} ${name}`);
console.log(`${passed} / ${results.length} Tests bestanden`);
process.exit(passed === results.length ? 0 : 1);
