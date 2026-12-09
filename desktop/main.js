// MIMO – Desktop-Version (Electron, seit 0.5 Etappe D; Installer und Updates seit 0.5.1).
// Lädt das unveränderte Spiel per file:// – dasselbe Spiel wie per Doppelklick und unter https://mimofantasy.de/.
// Ungepackt (npm start): ../index.html. Installiert (electron-builder): <resources>/game/index.html (extraResources in package.json).
// Sicherheit: contextIsolation an, nodeIntegration aus, Sandbox an; das Spiel bekommt nur die kleine Brücke aus preload.js.
// Kein Fernzugriff: Netzwerkanfragen (http/https/ws) werden blockiert, Navigation weg vom Spiel ist gesperrt, neue Fenster ebenso.
// Speichern: localStorage bleibt das Hauptformat (Schlüssel magierballerung.save/.backup, gameId unverändert); zusätzlich schreibt
// das Spiel über die Brücke eine .mbsave-Sicherung (vorhandener Export) nach <userData>/Sicherungen/.
// Updates (nur installiert, nur im Hauptprozess): electron-updater fragt GitHub Releases von maltebudach99-prog/mimo
// (publish in package.json → app-update.yml), lädt im Hintergrund, installiert erst nach Rückfrage im Spiel oder beim Beenden.
// Vorher: Kopie der Sicherungsdateien als platz-N.vor-update.mbsave. Die Spielseite selbst bleibt ohne Netz.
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
const UPDATE_LOG = 'update.log';
const UPDATE_LOG_MAX = 256 * 1024;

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
function isGameUrl(url) {
  try {
    const u = new URL(url);
    u.hash = '';
    u.search = '';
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

// Vor einem Update: jede vorhandene platz-N.mbsave als platz-N.vor-update.mbsave kopieren (überschreibt nur das nächste Update).
// Das Spiel hat direkt davor gespeichert und die Sicherung geschrieben.
function snapshotBeforeUpdate() {
  let count = 0;
  const dir = backupDir();
  let names = [];
  try { names = fs.readdirSync(dir); } catch (err) { updateLog.warn('Sicherung vor dem Update: noch kein Ordner Sicherungen'); }
  for (const name of names) {
    const m = /^platz-([1-9])\.mbsave$/.exec(name); // wie MAX_SLOT
    if (!m) continue;
    try { // jede Datei einzeln: ein Fehler hält die anderen Kopien nicht auf
      fs.copyFileSync(path.join(dir, name), path.join(dir, `platz-${m[1]}.vor-update.mbsave`));
      count++;
    } catch (err) {
      updateLog.error(`Sicherung vor dem Update (${name}): ${err && err.message}`);
    }
  }
  updateLog.info(`Sicherung vor dem Update: ${count} Datei(en)`);
  return count;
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

// ---------- Updates (nur installiert) ----------
const updateLog = {
  write(level, msg) {
    try {
      const file = path.join(app.getPath('userData'), UPDATE_LOG);
      try { if (fs.statSync(file).size > UPDATE_LOG_MAX) fs.renameSync(file, `${file}.alt`); } catch (err) { /* noch keine Datei */ }
      fs.appendFileSync(file, `${new Date().toISOString()} ${level} ${typeof msg === 'string' ? msg : JSON.stringify(msg)}\n`, 'utf8');
    } catch (err) { /* Protokoll darf nie stören */ }
  },
  info(m) { this.write('info', m); },
  warn(m) { this.write('warn', m); },
  error(m) { this.write('error', m); },
  debug() {},
};

const updates = {
  updater: null,     // electron-updater, erst bei Bedarf geladen
  auto: false,       // Einstellung „Automatisch nach Updates suchen“ (meldet das Spiel nach dem Laden der Einstellungen)
  checked: false,    // höchstens eine Prüfung pro Programmstart
  ready: null,       // Version des fertig geladenen Updates
  installing: false,
};

function getUpdater() {
  if (updates.updater || !app.isPackaged) return updates.updater;
  const { autoUpdater } = require('electron-updater');
  autoUpdater.logger = updateLog;
  autoUpdater.autoDownload = true;         // Entscheidung 3: im Hintergrund laden
  autoUpdater.allowPrerelease = false;     // Vorabversionen (noch nicht freigegebene Releases) nie
  autoUpdater.allowDowngrade = false;
  autoUpdater.autoInstallOnAppQuit = true; // sonst beim Beenden; aus, sobald die Einstellung abgeschaltet ist
  autoUpdater.on('update-downloaded', (info) => {
    updates.ready = String((info && info.version) || '').slice(0, 32);
    sendUpdateReady();
  });
  autoUpdater.on('error', (err) => updateLog.error(String((err && err.message) || err)));
  updates.updater = autoUpdater;
  return autoUpdater;
}

function sendUpdateReady(target) {
  if (!updates.ready || !updates.auto) return;
  const win = BrowserWindow.getAllWindows()[0];
  const wc = target || (win && win.webContents);
  if (wc && !wc.isDestroyed()) wc.send('mimo:update-ready', updates.ready);
}

// Das Spiel meldet nach jedem Laden der Einstellungen den Schalter; erst dann wird geprüft (einmal pro Start)
function setAutoUpdate(on, sender) {
  updates.auto = on === true;
  const updater = getUpdater();
  if (!updater) return; // ungepackt: nie prüfen
  updater.autoInstallOnAppQuit = updates.auto;
  if (updates.ready) { sendUpdateReady(sender); return; } // z. B. nach Platzwechsel (Seite neu geladen)
  if (updates.auto && !updates.checked) {
    updates.checked = true;
    updater.checkForUpdates().catch((err) => updateLog.error(`Prüfung: ${(err && err.message) || err}`)); // ohne Netz: still weiter
  }
}

function installUpdateNow() {
  const updater = getUpdater();
  if (!updater || !updates.ready || !updates.auto || updates.installing) return;
  updates.installing = true;
  snapshotBeforeUpdate();
  updateLog.info(`Installation jetzt: ${updates.ready}`);
  setImmediate(() => updater.quitAndInstall(true, true)); // still installieren, danach MIMO neu starten
}

app.on('will-quit', () => {
  // „Beim Beenden installieren“: electron-updater installiert beim Ereignis quit – vorher sichern (Fenster sind schon zu,
  // das Spiel hat beim Schließen gespeichert)
  if (!updates.installing && updates.ready && updates.updater && updates.updater.autoInstallOnAppQuit) {
    updates.installing = true;
    snapshotBeforeUpdate();
    updateLog.info(`Installation beim Beenden: ${updates.ready}`);
  }
});

// ---------- Brücke (Gegenstück zu preload.js) ----------
ipcMain.on('mimo:backup', (event, slot, text) => {
  let ok = false;
  try { ok = fromGame(event) && writeBackup(slot, text); } catch (err) { ok = false; }
  event.returnValue = ok;
});
ipcMain.on('mimo:quit', (event) => { if (fromGame(event)) app.quit(); });
ipcMain.on('mimo:fullscreen', (event) => {
  if (!fromGame(event)) return;
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.setFullScreen(!win.isFullScreen());
});
ipcMain.on('mimo:update-auto', (event, on) => { if (fromGame(event)) setAutoUpdate(on === true, event.sender); });
ipcMain.on('mimo:update-install', (event) => { if (fromGame(event)) installUpdateNow(); });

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
