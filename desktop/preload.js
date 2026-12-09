// MIMO – Brücke der Desktop-Version (läuft in der Sandbox, contextIsolation an).
// Das Spiel sieht nur window.mimoDesktop mit diesen Einträgen – keine Node-Rechte, kein Dateizugriff, kein Netz.
// Gegenstück im Spiel: js/core/platform.js (fehlt die Brücke, läuft alles wie im Browser).
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mimoDesktop', Object.freeze({
  platform: 'desktop',
  quit: () => ipcRenderer.send('mimo:quit'),
  toggleFullscreen: () => ipcRenderer.send('mimo:fullscreen'),
  // .mbsave-Text (saveManager.exportString) als Sicherungsdatei; synchron, damit es auch beim Schließen ankommt
  writeBackup: (slot, text) => ipcRenderer.sendSync('mimo:backup', slot, String(text)) === true,
  // Updates (seit 0.5.1): geprüft und geladen wird nur im Hauptprozess; das Spiel meldet die Einstellung,
  // erfährt die fertig geladene Version und darf „jetzt installieren“ auslösen
  updates: Object.freeze({
    setAuto: (on) => ipcRenderer.send('mimo:update-auto', on === true),
    onReady: (callback) => {
      if (typeof callback !== 'function') return;
      ipcRenderer.on('mimo:update-ready', (event, version) => callback(String(version).slice(0, 32)));
    },
    installNow: () => ipcRenderer.send('mimo:update-install'),
  }),
}));
