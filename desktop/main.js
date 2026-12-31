// MIMO – Desktop-Version (Electron, seit 0.5 Etappe D; als ZIP zum Entpacken seit 0.5.1).
// Lädt das unveränderte Spiel per file:// – dasselbe Spiel wie per Doppelklick und unter https://mimofantasy.de/.
// Ungepackt (npm start): ../index.html. Entpackte Spieler-Fassung (electron-builder, ZIP): <resources>/game/index.html (extraResources).
// MIMO.exe ist die UNVERÄNDERTE electron.exe (signAndEditExecutable und asar aus): Smart App Control kennt sie und lässt sie laufen,
// jede veränderte Programmdatei würde ohne Code-Signatur blockiert (Befund 0.5.1 Etappe B).
// Sicherheit: contextIsolation an, nodeIntegration aus, Sandbox an; das Spiel bekommt nur die kleine Brücke aus preload.js.
// Kein Fernzugriff: Netzwerkanfragen (http/https/ws) werden blockiert, Navigation weg vom Spiel ist gesperrt, neue Fenster ebenso.
// Speichern: localStorage bleibt das Hauptformat (Schlüssel magierballerung.save/.backup, gameId unverändert); zusätzlich schreibt
// das Spiel über die Brücke eine .mbsave-Sicherung (vorhandener Export) nach <userData>/Sicherungen/, ab 0.6 einmalig je Platz
// platz-N.vor-0.6.mbsave mit dem Stand von vor 0.6 (Rückweg zu 0.5.1).
// Neue Versionen (nur entpackt, nur im Hauptprozess, desktop/updater.js): Abfrage von GitHub releases/latest in mimo. Seit 0.6 lädt
// der Hauptprozess mit Einstellung „Updates laden“ kleine Pakete der Spieldateien (signiert, geprüft) nach <userData>\Spiel\<Version>\;
// sonst bleibt es beim Hinweis mit Knopf zur Download-Seite. MIMO.exe und resources\app werden nie getauscht. Die Spielseite bleibt ohne Netz.
'use strict';

const electron = require('electron');
const { app, BrowserWindow, Menu, ipcMain, screen, session, shell } = electron;
const path = require('path');
const fs = require('fs');
const { pathToFileURL, fileURLToPath } = require('url');
const { Updater } = require('./updater.js');

// userData = %APPDATA%\MIMO (aus productName) – gepackt und ungepackt derselbe Ordner und derselbe localStorage (Ursprung file://)
// Mitgelieferte Spieldateien; der Spielordner dieses Laufs (GAME_DIR) wird in start() EINMAL gewählt (mitgeliefert oder ein gültiges
// Paket unter <userData>\Spiel\<Version>\) und danach eingefroren. Netzfilter, isGameUrl, fromGame und openOutside gelten nur dafür.
const BUNDLED_DIR = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.resolve(__dirname, '..');
let GAME_DIR = null;
let GAME_INDEX = null;
let GAME_URL = null; // ohne Fragment/Suche
function setGameDir(dir) {
  if (GAME_DIR !== null) throw new Error('GAME_DIR ist schon gesetzt');
  GAME_DIR = fs.realpathSync.native(dir);
  GAME_INDEX = path.join(GAME_DIR, 'index.html');
  GAME_URL = pathToFileURL(GAME_INDEX).href;
}
const SITE_URL = 'https://mimofantasy.de/'; // Impressum/Datenschutz/Kontakt öffnen im Browser (wie G.config.siteUrl)
const BACKUP_DIR_NAME = 'Sicherungen';
const BACKUP_MAX_BYTES = 4 * 1024 * 1024;
const BACKUP_ROTATE_MS = 60 * 60 * 1000; // „.vorher“-Kopie höchstens einmal pro Stunde erneuern
const MAX_SLOT = 9;
const WINDOW_FILE = 'fenster.json'; // Fenstergröße/-position/Vollbild (gehört zum Gerät, nicht zum Spielstand)
const SETUP_FILE = 'einrichtung.json'; // Antwort auf die Frage nach Verknüpfungen
const SHORTCUT_NAME = 'MIMO';
// Öffentliche Ed25519-Schlüssel für die Signatur der Spieldaten-Pakete (Entscheidung 3; mehrere = Ersatzschlüssel).
// Echter Schlüssel seit 0.6 Etappe A Teil 2b (19.12.2026). Der private Teil liegt nur offline beim Nutzer (nie im Projekt);
// publish.ps1 signiert damit und prüft vor jedem Bau, dass er zu genau diesem Eintrag passt. Test-Schlüssel nie hier eintragen –
// die gibt es nur über die Testbau-Datei (unten), die publish.ps1 in keinem Bau duldet.
const PUBLIC_KEYS = Object.freeze([
  'Enc7TPDDfYVors5pnbCFrvqg/Iwf+uIiDpVS/wLRfeE=', // MIMO-Update-Schlüssel 1 (19.12.2026) – Hauptschlüssel, publish.ps1 signiert damit
  'U3Fme62qYiit3DQy0fWAEJh+J8hvYY/58bBAAOZUObk=', // Ersatzschlüssel (19.12.2026) – privater Teil nur offline (USB), nur bei Verlust von 1
]);
const DISTRIBUTION_FILE = 'vertrieb.json'; // resources/app/vertrieb.json { "kanal": "zip" | "steam" }

// ---------- Testbau (nur lokal, nie in einem Bau von publish.ps1) ----------
// Eine zusätzliche Datei resources/app/testbau.json macht aus einer entpackten Spieler-Fassung einen Testbau: Prüfschalter wie
// ungepackt, lokaler Update-Server (http://127.0.0.1:PORT) und zusätzliche Test-Schlüssel. Wer diese Datei anlegen kann, kann auch
// main.js selbst ändern – der Testbau öffnet also keinen neuen Weg. Er nutzt nie %APPDATA%\MIMO: ohne „profil“ bzw. --profil gilt
// %LOCALAPPDATA%\MIMO-Testbau. Das Fenster heißt dann „MIMO – Testbau“. publish.ps1 bricht ab, wenn die Datei oder der Test-Marker
// (steht nur in testbau.json, nie wörtlich im Code) im Bau auftaucht.
const TESTBAU_FILE = 'testbau.json';
function readTestbau() {
  if (!app.isPackaged) return null;
  let raw;
  try { raw = JSON.parse(fs.readFileSync(path.join(__dirname, TESTBAU_FILE), 'utf8')); } catch (err) { return null; }
  if (!raw || typeof raw !== 'object' || raw.testbau !== true) return null;
  const local = process.env.LOCALAPPDATA || app.getPath('temp');
  const fallback = path.join(local, 'MIMO-Testbau');
  return {
    fallback,
    updateTest: typeof raw.updateTest === 'string' ? raw.updateTest : null,
    publicKeys: Array.isArray(raw.publicKeys) ? raw.publicKeys.filter((k) => typeof k === 'string') : [],
    profile: typeof raw.profil === 'string' && raw.profil ? raw.profil : fallback,
  };
}
const TESTBAU = readTestbau();

// ---------- Schalter für interne Prüfungen (nur ungepackt bzw. Testbau, nie in einer Spieler-Version) ----------
function arg(name) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : null;
}
const DEV = !app.isPackaged || !!TESTBAU;
const opts = {
  profile: DEV ? arg('profil') || (TESTBAU && TESTBAU.profile) : null, // eigener Benutzerordner (Tests berühren nie den echten Spielstand)
  size: DEV ? arg('groesse') : null,          // z. B. 1280x800
  zoom: DEV ? Number(arg('zoom')) || null : null, // Seitenzoom (z. B. 1.5: 960 px Fenster = 640 CSS-px, für Bilder schmaler Ansichten)
  fullscreen: DEV && process.argv.includes('--vollbild'),
  check: DEV ? arg('pruefung') : null,        // JS-Datei, im Spiel ausgeführt (Promise erlaubt); Ergebnis → --ausgabe
  out: DEV ? arg('ausgabe') : null,
  shot: DEV ? arg('bild') : null,             // Bildschirmfoto nach der Prüfung
  quitAfter: DEV && process.argv.includes('--beenden'),
  updateTest: DEV ? arg('update-test') : null,  // lokaler Testserver http://127.0.0.1:PORT statt GitHub (Update der Spieldateien)
  readyMs: DEV ? Number(arg('bereit-ms')) || null : null, // Frist für „bereit“ verkürzen
  crashAt: DEV ? arg('strom-weg') : null,       // „Strom weg“: vor-umbenennen | vor-zustand (nur mit --update-test)
};
// Echter Spielstand (%APPDATA%\MIMO bzw. der Standard-Benutzerordner) – vor setPath bestimmt
const REAL_DIRS = [app.getPath('userData'), path.join(app.getPath('appData'), 'MIMO')].map((d) => path.resolve(d).toLowerCase());
// Testbau: nie der echte Spielstand – dann gilt der Testbau-Ordner
if (TESTBAU) {
  if (REAL_DIRS.includes(path.resolve(opts.profile).toLowerCase())) opts.profile = TESTBAU.fallback;
}
// Eigenes Testprofil (--profil=…), das NICHT der echte Spielstand ist – Bedingung für die Klassen-Vorschau
const OWN_PROFILE = !!opts.profile && !REAL_DIRS.includes(path.resolve(opts.profile).toLowerCase());
if (opts.profile) app.setPath('userData', path.resolve(opts.profile));

// Nur eine Instanz: zwei Fenster würden sich denselben localStorage teilen und gegenseitig überschreiben
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(start);
}

// ---------- Hilfen ----------
function driveFold(href) {
  return href.replace(/^file:\/\/\/([A-Za-z]):/, (m, d) => `file:///${d.toUpperCase()}:`);
}

function isGameUrl(url) {
  if (!GAME_URL) return false;
  try {
    const u = new URL(url);
    u.hash = '';
    u.search = '';
    // Windows: Laufwerksbuchstabe ohne Groß-/Kleinschreibung (file:///c:/… = file:///C:/…), sonst exakt
    if (process.platform === 'win32') return driveFold(u.href) === driveFold(GAME_URL);
    return u.href === GAME_URL;
  } catch (err) {
    return false;
  }
}

function fromGame(event) {
  const frame = event.senderFrame;
  return !!frame && frame === event.sender.mainFrame && isGameUrl(frame.url);
}

// Pfad einer file://-Adresse relativ zum Spielordner, sonst null (kein Ausbruch über „..“ oder andere Laufwerke)
function gameRelative(url) {
  if (!GAME_DIR) return null;
  try {
    const file = fileURLToPath(url);
    const rel = path.relative(GAME_DIR, file);
    return rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? rel : null;
  } catch (err) {
    return null;
  }
}
function insideGameDir(url) {
  return gameRelative(url) !== null;
}

// Datei-Links aus dem Spielordner (impressum.html …) auf die Webseite abbilden, https direkt; alles andere ignorieren
function openOutside(url) {
  let target = null;
  try {
    const u = new URL(url);
    if (u.protocol === 'https:') target = u.href;
    else if (u.protocol === 'file:') {
      const rel = gameRelative(url);
      if (rel && /^[\w-]+\.html$/.test(rel)) target = SITE_URL + rel;
    }
  } catch (err) {
    target = null;
  }
  if (target) shell.openExternal(target);
}

function backupDir() {
  return path.join(app.getPath('userData'), BACKUP_DIR_NAME);
}

// Speicherformat einer .mbsave-Sicherung (seit 0.6, Lücke A): 'MBSAVE2:' + Base64(UTF-8 JSON { format: 2, save: { game, version, data } }).
// Gleiche Regel wie G.SaveFormat.versionOf (game, version ≥ 1, data als Objekt; Prüfsumme wird hier nicht verlangt), sonst -1.
const GAME_ID = 'magierballerung';
function backupFormat(text) {
  try {
    if (typeof text !== 'string' || !text.startsWith('MBSAVE2:')) return -1;
    const env = JSON.parse(Buffer.from(text.slice(8).replace(/\s+/g, ''), 'base64').toString('utf8'));
    const save = env && env.format === 2 ? env.save : null;
    const ok = save && save.game === GAME_ID && Number.isInteger(save.version) && save.version >= 1
      && save.data && typeof save.data === 'object' && !Array.isArray(save.data);
    return ok ? save.version : -1;
  } catch (err) {
    return -1;
  }
}
function fileFormat(file) {
  try {
    if (fs.statSync(file).size > BACKUP_MAX_BYTES * 2) return -1;
    return backupFormat(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    return -1;
  }
}
function writeAtomic(file, text) {
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, file); // erst vollständig schreiben, dann ersetzen
}
// Höchstes Format aller Sicherungsdateien (für den Rückfall des Updaters, nur bei Bedarf gelesen)
function backupsMaxFormat() {
  let max = -1;
  try {
    for (const name of fs.readdirSync(backupDir())) {
      if (/^platz-[1-9]\.([\w.-]+\.)?mbsave$/.test(name)) max = Math.max(max, fileFormat(path.join(backupDir(), name)));
    }
  } catch (err) { /* kein Ordner */ }
  return max;
}

// Lücke A (seit 0.6): Eine Datei mit höherem Format wird nie überschrieben – auch .vorher nicht. Schreibt eine ältere Spielversion
// (z. B. nach einem Rückfall), landet ihr Stand in platz-N.format-<v>.mbsave. Steigt das Format, bleibt der letzte ältere Stand einmalig
// als platz-N.vor-format-<neu>.mbsave liegen (nie überschrieben). Unlesbare vorhandene Datei = -1 (überschreibbar wie bisher).
function writeBackup(slot, text) {
  if (!Number.isInteger(slot) || slot < 1 || slot > MAX_SLOT) return false;
  if (typeof text !== 'string' || !text.startsWith('MBSAVE2:') || text.length > BACKUP_MAX_BYTES) return false;
  const v = backupFormat(text);
  if (v < 1) return false;
  const dir = backupDir();
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `platz-${slot}.mbsave`);
  const before = path.join(dir, `platz-${slot}.vorher.mbsave`);
  const exists = fs.existsSync(file);
  const cur = exists ? fileFormat(file) : -1;
  if (cur > v) { // Datei stammt von einer neueren Spielversion
    writeAtomic(path.join(dir, `platz-${slot}.format-${v}.mbsave`), text);
    return true;
  }
  if (cur >= 1 && cur < v) {
    const keep = path.join(dir, `platz-${slot}.vor-format-${v}.mbsave`);
    if (!fs.existsSync(keep)) {
      const tmp = `${keep}.tmp`;
      fs.copyFileSync(file, tmp);
      fs.renameSync(tmp, keep); // schlägt das fehl, wirft es: nichts wird überschrieben
    }
  }
  // Ältere Fassung behalten, falls die neue einmal unbrauchbar sein sollte – nie über einen neueren Stand
  if (exists) {
    let rotate = true;
    try { rotate = Date.now() - fs.statSync(before).mtimeMs > BACKUP_ROTATE_MS; } catch (err) { rotate = true; }
    if (rotate && fileFormat(before) <= cur) fs.copyFileSync(file, before);
  }
  writeAtomic(file, text);
  return true;
}
// Sicherung von vor 0.6 (seit 0.6): einmalig je Platz, Name fest (nicht aus dem Spiel), nie überschrieben oder rotiert.
// true = Datei liegt (neu angelegt oder schon vorhanden)
const PRE06_TAG = 'vor-0.6';
function writeBackupOnce(slot, text) {
  if (!Number.isInteger(slot) || slot < 1 || slot > MAX_SLOT) return false;
  if (typeof text !== 'string' || !text.startsWith('MBSAVE2:') || text.length > BACKUP_MAX_BYTES) return false;
  const dir = backupDir();
  const file = path.join(dir, `platz-${slot}.${PRE06_TAG}.mbsave`);
  // true nur, wenn die Datei danach nachweislich genau diesen Text enthält (vorhandene Datei wird nie überschrieben, nur verglichen).
  // Das Spiel verlässt sich darauf, wenn die Vorsicherung nicht in den localStorage passt (slots.ensurePre06Backup → 'file').
  if (fs.existsSync(file)) return sameText(file, text);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, text, 'utf8');
  if (fs.existsSync(file)) { fs.unlinkSync(tmp); return sameText(file, text); }
  fs.renameSync(tmp, file);
  return sameText(file, text);
}

function sameText(file, text) {
  try { return fs.readFileSync(file, 'utf8') === text; } catch (err) { return false; }
}

// ---------- Fensterzustand (<userData>/fenster.json) ----------
function windowFile() {
  return path.join(app.getPath('userData'), WINDOW_FILE);
}

function loadWindowState() {
  try {
    const s = JSON.parse(fs.readFileSync(windowFile(), 'utf8'));
    const b = s && s.bounds;
    if (!b || ![b.x, b.y, b.width, b.height].every(Number.isFinite)) return null;
    // Nur übernehmen, wenn die Titelleiste noch auf einem Bildschirm liegt (Bildschirm abgesteckt?)
    const visible = screen.getAllDisplays().some(({ workArea: a }) =>
      b.x + 100 <= a.x + a.width && b.x + b.width - 100 >= a.x && b.y >= a.y - 20 && b.y + 40 <= a.y + a.height);
    if (!visible) return null;
    return { bounds: b, maximized: s.maximized === true, fullscreen: s.fullscreen === true };
  } catch (err) {
    return null; // keine oder kaputte Datei → Standardgröße
  }
}

function saveWindowState(win) {
  try {
    const state = { bounds: win.getNormalBounds(), maximized: win.isMaximized(), fullscreen: win.isFullScreen() };
    fs.writeFileSync(windowFile(), JSON.stringify(state), 'utf8');
  } catch (err) {
    // Fenstergröße ist Komfort – nie das Beenden stören
  }
}

// ---------- Neue Version / Update der Spieldateien (desktop/updater.js, nur entpackt bzw. Testmodus) ----------
// Vertriebs-Schalter in resources/app (nie aus Spiel\): "zip" = Abfrage + Pakete, "steam" = nichts (Steam aktualisiert selbst).
// Fehlt die Datei oder ist sie kaputt: nur der Hinweis wie in 0.5.1, keine Pakete (vorsichtige Wahl).
function readDistribution() {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, DISTRIBUTION_FILE), 'utf8'));
    return d && (d.kanal === 'zip' || d.kanal === 'steam') ? d.kanal : null;
  } catch (err) {
    return null;
  }
}
let updater = null; // erst in start() (nach requestSingleInstanceLock und setPath('userData'))

// ---------- Verknüpfungen (Desktop + Startmenü, nur entpackte Spieler-Fassung) ----------
// Beim ersten Start fragt das Spiel; die Antwort steht in <userData>/einrichtung.json. Über die Einstellungen jederzeit erneut.
// Angelegt über Electron (shell.writeShortcutLink), keine Skripte. Ziel ist die laufende MIMO.exe – nach dem Verschieben des
// Ordners einfach erneut anlegen.
function setupFile() {
  return path.join(app.getPath('userData'), SETUP_FILE);
}
function readSetup() {
  try { return JSON.parse(fs.readFileSync(setupFile(), 'utf8')) || {}; } catch (err) { return {}; }
}
function writeSetup(changes) {
  try { fs.writeFileSync(setupFile(), JSON.stringify({ ...readSetup(), ...changes }), 'utf8'); } catch (err) { /* nur Komfort */ }
}

function shortcutPaths() {
  return [
    path.join(app.getPath('desktop'), `${SHORTCUT_NAME}.lnk`),
    path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', `${SHORTCUT_NAME}.lnk`),
  ];
}

function createShortcuts() {
  if (!app.isPackaged || TESTBAU || process.platform !== 'win32') return false; // Testbau legt nie Verknüpfungen an
  const options = {
    target: process.execPath,
    cwd: path.dirname(process.execPath),
    icon: path.join(__dirname, 'icon.ico'), // resources/app/icon.ico (asar aus → echte Datei)
    iconIndex: 0,
    description: 'MIMO – Fantasy Survival RPG',
  };
  let ok = true;
  for (const file of shortcutPaths()) {
    try { ok = shell.writeShortcutLink(file, 'create', options) && ok; } catch (err) { ok = false; }
  }
  writeSetup({ shortcutsAsked: true, shortcuts: ok });
  return ok;
}

// ---------- Brücke (Gegenstück zu preload.js) ----------
ipcMain.on('mimo:backup', (event, slot, text) => {
  let ok = false;
  try { ok = fromGame(event) && writeBackup(slot, text); } catch (err) { ok = false; }
  event.returnValue = ok;
});
ipcMain.on('mimo:backup-once', (event, slot, text) => {
  let ok = false;
  try { ok = fromGame(event) && writeBackupOnce(slot, text); } catch (err) { ok = false; }
  event.returnValue = ok;
});
ipcMain.on('mimo:quit', (event) => { if (fromGame(event)) app.quit(); });
ipcMain.on('mimo:fullscreen', (event) => {
  if (!fromGame(event)) return;
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.setFullScreen(!win.isFullScreen());
});
// Verknüpfungen: fragen nur, wenn entpackt und noch nie beantwortet
// Vorschau noch nicht freigegebener Klassen (0.9: Paladin bis P4): NUR die ungepackte Fassung (Testverknüpfung „MIMO 0.6 Test“).
// Gepackte Spieler-Versionen und der Testbau sagen immer nein, ebenso ungepackt ohne eigenes Testprofil (--profil) oder mit --profil
// auf den echten Ordner: sonst könnte ein Paladin im echten Spielstand landen (tests/vorschau.node.js prüft das). Hinweis: Jeder
// ungepackte Start ohne Testprofil hebt %APPDATA%\MIMO trotzdem auf das aktuelle Format – ungepackt nur mit Testprofil starten.
ipcMain.on('mimo:preview-classes', (event) => {
  event.returnValue = fromGame(event) && !app.isPackaged && OWN_PROFILE;
});
ipcMain.on('mimo:shortcuts-ask', (event) => {
  event.returnValue = fromGame(event) && app.isPackaged && !TESTBAU && process.platform === 'win32' && !readSetup().shortcutsAsked;
});
// Knopf „Verknüpfungen anlegen“ in den Einstellungen: nur in der echten entpackten Fassung (nie im Testbau, seit 0.6 T3)
ipcMain.on('mimo:shortcuts-allowed', (event) => {
  event.returnValue = fromGame(event) && app.isPackaged && !TESTBAU && process.platform === 'win32';
});
ipcMain.on('mimo:shortcuts-create', (event) => {
  let ok = false;
  try { ok = fromGame(event) && app.isPackaged && !TESTBAU && createShortcuts(); } catch (err) { ok = false; }
  event.returnValue = ok;
});
ipcMain.on('mimo:shortcuts-decline', (event) => { if (fromGame(event)) writeSetup({ shortcutsAsked: true, shortcuts: false }); });

// ---------- Start ----------
function lockDownSession(ses) {
  // Kein Fernzugriff: nur lokale Dateien und eingebettete Daten
  ses.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url;
    let ok = /^(data|blob):/i.test(url) || (DEV && /^devtools:/i.test(url));
    if (!ok && /^file:/i.test(url)) ok = insideGameDir(url); // nur Dateien aus dem Spielordner
    callback({ cancel: !ok });
  });
  const allowed = new Set(['clipboard-sanitized-write', 'fullscreen']); // „Kopieren“ beim Export, Vollbild
  ses.setPermissionRequestHandler((wc, permission, callback) => callback(allowed.has(permission)));
  ses.setPermissionCheckHandler((wc, permission) => allowed.has(permission));
}

// Testbau und Vorabtest stehen im Fenstertitel, damit niemand sie vergisst
function windowTitle() {
  const parts = ['MIMO'];
  if (TESTBAU) parts.push('Testbau');
  if (updater && updater.vorabTag) parts.push(`Vorabtest ${updater.vorabTag}`);
  return parts.join(' – ');
}

function start() {
  Menu.setApplicationMenu(null); // keine Browser-Kürzel (Neu laden, Zoom); F11 kommt unten
  // Spielordner wählen: nach requestSingleInstanceLock und setPath('userData'), vor dem Netzfilter; danach eingefroren.
  // Gepackt: Pakete unter <userData>\Spiel\ möglich. Ungepackt nur mit --update-test (lokaler Server), sonst immer der Projektordner.
  const testMode = DEV && !!(opts.updateTest || (TESTBAU && TESTBAU.updateTest));
  updater = new Updater({
    userData: app.getPath('userData'),
    bundledDir: BUNDLED_DIR,
    appVersion: app.getVersion(),
    publicKeys: TESTBAU ? [...PUBLIC_KEYS, ...TESTBAU.publicKeys] : PUBLIC_KEYS, // Test-Schlüssel nur im Testbau
    channel: readDistribution(),
    enabled: app.isPackaged || testMode,
    testBase: testMode ? opts.updateTest || TESTBAU.updateTest : null,
    readyMs: testMode ? opts.readyMs : null,
    crashAt: testMode ? opts.crashAt : null,
    backupFormat: backupsMaxFormat,
  });
  let pick;
  try { pick = updater.chooseAtStart(); } catch (err) { pick = { dir: BUNDLED_DIR }; } // im Zweifel die mitgelieferte Fassung
  setGameDir(pick.dir);
  lockDownSession(session.defaultSession);

  let width = 1280;
  let height = 800;
  if (opts.size && /^\d+x\d+$/.test(opts.size)) [width, height] = opts.size.split('x').map(Number);
  // Gemerkte Größe/Position/Vollbild; Prüfläufe (--groesse, --vollbild, --pruefung) nehmen sie weder noch merken sie sie
  const testRun = !!(opts.size || opts.fullscreen || opts.check);
  const remembered = testRun ? null : loadWindowState();
  const place = remembered ? { ...remembered.bounds, useContentSize: false } : { width, height, useContentSize: true };

  const win = new BrowserWindow({
    ...place,
    minWidth: 960,
    minHeight: 540,
    show: false,
    backgroundColor: '#11131c',
    title: windowTitle(),
    icon: path.join(__dirname, 'icon.ico'), // Fenster und Taskleiste (erzeugt von icon-erstellen.ps1 aus assets/icon-512.png)
    fullscreen: opts.fullscreen || !!(remembered && remembered.fullscreen),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
      devTools: DEV,
      backgroundThrottling: false, // Spiel pausiert selbst, wenn das Fenster verdeckt ist
    },
  });

  win.once('ready-to-show', () => {
    if (remembered && remembered.maximized && !win.isFullScreen()) win.maximize();
    win.show();
  });
  if (!testRun) win.on('close', () => saveWindowState(win));
  win.on('page-title-updated', (e) => e.preventDefault());

  const wc = win.webContents;
  wc.on('will-navigate', (e, url) => { if (!isGameUrl(url)) { e.preventDefault(); openOutside(url); } });
  wc.on('will-redirect', (e, url) => { if (!isGameUrl(url)) e.preventDefault(); });
  wc.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: 'deny' }; });
  wc.on('will-attach-webview', (e) => e.preventDefault());
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.code === 'F11') { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
    else if (DEV && input.control && input.shift && input.code === 'KeyI') { e.preventDefault(); wc.toggleDevTools(); }
  });

  updater.init({
    electron,
    fromGame,
    getWindow: () => win,
    // Neustart nur auf Wunsch des Spielers (Titel/Pausenmenü, nach dem Speichern im Spiel)
    relaunch: () => {
      if (!testRun) saveWindowState(win);
      app.relaunch();
      app.exit(0);
    },
  });
  updater.attachWindow(win);
  if (opts.zoom && opts.zoom >= 0.5 && opts.zoom <= 3) wc.on('did-finish-load', () => wc.setZoomFactor(opts.zoom));
  if (opts.check) wc.once('did-finish-load', () => runCheck(win));
  win.loadFile(GAME_INDEX);
}

// Interne Prüfung (nur ungepackt): Skript läuft im Spiel wie in der Konsole der Entwicklerwerkzeuge
async function runCheck(win) {
  let result;
  try {
    const code = fs.readFileSync(path.resolve(opts.check), 'utf8');
    result = await win.webContents.executeJavaScript(`(async () => { ${code}\n })()`, true);
  } catch (err) {
    result = { error: String(err && err.stack || err) };
  }
  if (opts.out) fs.writeFileSync(path.resolve(opts.out), JSON.stringify(result, null, 2), 'utf8');
  if (opts.shot) {
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.resolve(opts.shot), img.toPNG());
  }
  if (opts.quitAfter) app.quit();
}

app.on('window-all-closed', () => app.quit());
