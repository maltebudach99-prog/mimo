// MIMO – Brücke der Desktop-Version (läuft in der Sandbox, contextIsolation an).
// Das Spiel sieht nur window.mimoDesktop mit diesen vier Einträgen – keine Node-Rechte, kein Dateizugriff.
// Gegenstück im Spiel: js/core/platform.js (fehlt die Brücke, läuft alles wie im Browser).
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mimoDesktop', Object.freeze({
  platform: 'desktop',
  quit: () => ipcRenderer.send('mimo:quit'),
  toggleFullscreen: () => ipcRenderer.send('mimo:fullscreen'),
  // .mbsave-Text (saveManager.exportString) als Sicherungsdatei; synchron, damit es auch beim Schließen ankommt
  writeBackup: (slot, text) => ipcRenderer.sendSync('mimo:backup', slot, String(text)) === true,
}));
