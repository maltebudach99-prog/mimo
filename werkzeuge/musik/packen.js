// Musik-Packer (0.7 U1): wandelt die WAV-Vorlagen aus Ausgaben/0.7-musik in Ogg-Opus und legt jedes Stück als
// js/music/<id>.js ab (base64, lädt per <script> auch unter file://, passt zu den Updater-Grenzen von 0.6.1: nur .js unter js/).
// Kein ffmpeg/Python nötig: Electron (desktop/node_modules) bringt den Opus-Encoder von Chromium mit (WebCodecs AudioEncoder).
// Aufruf (PowerShell, im Projektordner):
//   & desktop\node_modules\electron\dist\electron.exe werkzeuge\musik\packen.js [id1,id2 …] [--proben]
// Ohne ids: alle Einträge aus liste.js. --proben: zusätzlich Hörproben (Naht der Wiederholung) als WAV nach Ausgaben/0.7-musik/opus-proben.
'use strict';
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.disableHardwareAcceleration();

app.whenReady().then(() => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, sandbox: false, backgroundThrottling: false },
  });
  ipcMain.on('log', (e, msg) => process.stdout.write(msg + '\n'));
  ipcMain.on('done', (e, code) => { app.exit(code); });
  win.webContents.on('render-process-gone', () => app.exit(3));
  const args = process.argv.slice(2).filter((a) => !a.endsWith('packen.js') && a !== '.');
  win.loadFile(path.join(__dirname, 'packen.html'), { query: { args: JSON.stringify(args) } });
});
