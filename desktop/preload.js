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
  // Sicherung von vor 0.6 (seit 0.6): Sicherungen/platz-N.vor-0.6.mbsave, nur angelegt, wenn die Datei fehlt (nie überschrieben)
  writeBackupOnce: (slot, text) => ipcRenderer.sendSync('mimo:backup-once', slot, String(text)) === true,
  // Neue Versionen (seit 0.5.1): abgefragt wird nur im Hauptprozess; das Spiel meldet die Einstellung, erfährt eine neuere
  // Version und darf die (feste) Download-Seite im Standardbrowser öffnen lassen
  updates: Object.freeze({
    setAuto: (on) => ipcRenderer.send('mimo:update-auto', on === true),
    onAvailable: (callback) => {
      if (typeof callback !== 'function') return;
      ipcRenderer.on('mimo:update-available', (event, version) => callback(String(version).slice(0, 32)));
    },
    openDownload: () => ipcRenderer.send('mimo:open-download'),
  }),
  // Verknüpfungen auf Desktop und im Startmenü (seit 0.5.1, nur entpackte Fassung)
  shortcuts: Object.freeze({
    shouldAsk: () => ipcRenderer.sendSync('mimo:shortcuts-ask') === true,
    create: () => ipcRenderer.sendSync('mimo:shortcuts-create') === true,
    decline: () => ipcRenderer.send('mimo:shortcuts-decline'),
  }),
}));
