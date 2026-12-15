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
// Neue Versionen (nur entpackt, nur im Hauptprozess): Abfrage von GitHub releases/latest in mimo, im Spiel nur ein Hinweis mit Knopf
// zur Download-Seite – kein Download, keine Installation. Die Spielseite selbst bleibt ohne Netz.
'use strict';

const { app, BrowserWindow, Menu, ipcMain, screen, session, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL, fileURLToPath } = require('url');

// userData = %APPDATA%\MIMO (aus productName) – gepackt und ungepackt derselbe Ordner und derselbe localStorage (Ursprung file://)
const GAME_DIR = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.resolve(__dirname, '..');
const GAME_INDEX = path.join(GAME_DIR, 'index.html');
const GAME_URL = pathToFileURL(GAME_INDEX).href; // ohne Fragment/Suche
const SITE_URL = 'https://mimofantasy.de/'; // Impressum/Datenschutz/Kontakt öffnen im Browser (wie G.config.siteUrl)
const BACKUP_DIR_NAME = 'Sicherungen';
const BACKUP_MAX_BYTES = 4 * 1024 * 1024;
const BACKUP_ROTATE_MS = 60 * 60 * 1000; // „.vorher“-Kopie höchstens einmal pro Stunde erneuern
const MAX_SLOT = 9;
const WINDOW_FILE = 'fenster.json'; // Fenstergröße/-position/Vollbild (gehört zum Gerät, nicht zum Spielstand)
const SETUP_FILE = 'einrichtung.json'; // Antwort auf die Frage nach Verknüpfungen
const SHORTCUT_NAME = 'MIMO';
const UPDATE_API = 'https://api.github.com/repos/maltebudach99-prog/mimo/releases/latest'; // fest: nur dieses Repository
const UPDATE_TIMEOUT_MS = 10000;
const DOWNLOAD_URL = 'https://mimofantasy.de/download.html'; // fest; öffnet im Standardbrowser

// ---------- Schalter für interne Prüfungen (nur ungepackt, nie in einer Spieler-Version) ----------
function arg(name) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : null;
}
const DEV = !app.isPackaged;
const opts = {
  profile: DEV ? arg('profil') : null,        // eigener Benutzerordner (Tests berühren nie den echten Spielstand)
  size: DEV ? arg('groesse') : null,          // z. B. 1280x800
  fullscreen: DEV && process.argv.includes('--vollbild'),
  check: DEV ? arg('pruefung') : null,        // JS-Datei, im Spiel ausgeführt (Promise erlaubt); Ergebnis → --ausgabe
  out: DEV ? arg('ausgabe') : null,
  shot: DEV ? arg('bild') : null,             // Bildschirmfoto nach der Prüfung
  quitAfter: DEV && process.argv.includes('--beenden'),
};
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

function writeBackup(slot, text) {
  if (!Number.isInteger(slot) || slot < 1 || slot > MAX_SLOT) return false;
  if (typeof text !== 'string' || !text.startsWith('MBSAVE2:') || text.length > BACKUP_MAX_BYTES) return false;
  const dir = backupDir();
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `platz-${slot}.mbsave`);
  const before = path.join(dir, `platz-${slot}.vorher.mbsave`);
  const tmp = `${file}.tmp`;
  // Ältere Fassung behalten, falls die neue einmal unbrauchbar sein sollte
  if (fs.existsSync(file)) {
    let rotate = true;
    try { rotate = Date.now() - fs.statSync(before).mtimeMs > BACKUP_ROTATE_MS; } catch (err) { rotate = true; }
    if (rotate) fs.copyFileSync(file, before);
  }
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, file); // erst vollständig schreiben, dann ersetzen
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

// ---------- Neue Version? (nur entpackte Spieler-Fassung, nur im Hauptprozess) ----------
// Fragt einmal pro Start die Version des neuesten freigegebenen GitHub Release von mimo ab (releases/latest liefert nie
// Vorabversionen oder Entwürfe). Kein Download, keine Installation: das Spiel zeigt nur einen Hinweis mit Knopf zur Download-Seite.
// Eigene Session (ohne Cache/Cookies), weil die Standard-Session für die Spielseite jedes Netz sperrt.
const updates = {
  auto: false,      // Einstellung „Automatisch nach Updates suchen“ (meldet das Spiel nach dem Laden der Einstellungen)
  checked: false,   // höchstens eine Abfrage pro Programmstart
  available: null,  // neuere Version, z. B. '0.6'
};

// 'v0.6' / 'v0.5.2' → [0, 6, 0] / [0, 5, 2]; alles andere → null
function parseVersion(text) {
  const m = /^v?(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?$/.exec(String(text || '').trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}
function isNewer(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

async function checkForUpdate() {
  const current = parseVersion(app.getVersion());
  if (!current) return;
  const ses = session.fromPartition('mimo-versionsabfrage', { cache: false });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPDATE_TIMEOUT_MS);
  try {
    const res = await ses.fetch(UPDATE_API, {
      signal: ctrl.signal,
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MIMO-Desktop' },
      redirect: 'error',
    });
    if (!res.ok) return; // z. B. 404, solange es noch kein Release gibt
    const data = await res.json();
    const latest = data && !data.draft && !data.prerelease ? parseVersion(data.tag_name) : null;
    if (latest && isNewer(latest, current)) {
      updates.available = latest[2] ? latest.join('.') : `${latest[0]}.${latest[1]}`;
      sendUpdateAvailable();
    }
  } catch (err) {
    // ohne Netz oder Zeitüberschreitung: still weiterspielen
  } finally {
    clearTimeout(timer);
  }
}

function sendUpdateAvailable(target) {
  if (!updates.available || !updates.auto) return;
  const win = BrowserWindow.getAllWindows()[0];
  const wc = target || (win && win.webContents);
  if (wc && !wc.isDestroyed()) wc.send('mimo:update-available', updates.available);
}

// Das Spiel meldet nach jedem Laden der Einstellungen den Schalter; erst dann wird abgefragt (einmal pro Start, nur entpackt)
function setAutoUpdate(on, sender) {
  updates.auto = on === true;
  if (!app.isPackaged) return;
  if (updates.available) { sendUpdateAvailable(sender); return; } // z. B. nach Platzwechsel (Seite neu geladen)
  if (updates.auto && !updates.checked) {
    updates.checked = true;
    checkForUpdate();
  }
}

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
  if (!app.isPackaged || process.platform !== 'win32') return false;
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
ipcMain.on('mimo:update-auto', (event, on) => { if (fromGame(event)) setAutoUpdate(on === true, event.sender); });
ipcMain.on('mimo:open-download', (event) => { if (fromGame(event)) shell.openExternal(DOWNLOAD_URL); }); // feste Adresse
// Verknüpfungen: fragen nur, wenn entpackt und noch nie beantwortet
ipcMain.on('mimo:shortcuts-ask', (event) => {
  event.returnValue = fromGame(event) && app.isPackaged && process.platform === 'win32' && !readSetup().shortcutsAsked;
});
ipcMain.on('mimo:shortcuts-create', (event) => {
  let ok = false;
  try { ok = fromGame(event) && createShortcuts(); } catch (err) { ok = false; }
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

function start() {
  Menu.setApplicationMenu(null); // keine Browser-Kürzel (Neu laden, Zoom); F11 kommt unten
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
    title: 'MIMO',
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
