// MIMO – Brücke der Desktop-Version (läuft in der Sandbox, contextIsolation an).
// Das Spiel sieht nur window.mimoDesktop mit diesen Einträgen – keine Node-Rechte, kein Dateizugriff, kein Netz.
// Gegenstück im Spiel: js/core/platform.js (fehlt die Brücke, läuft alles wie im Browser).
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// Nur einfache, geprüfte Werte über die Brücke
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : null);
const int = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : null);
function cleanFormats(f) {
  return f && typeof f === 'object' ? { save: int(f.save, -1, 1000), global: int(f.global, 0, 1000) } : null;
}
function cleanState(st) {
  if (!st || typeof st !== 'object') return null;
  return { phase: str(st.phase, 16), version: str(st.version, 32), percent: int(st.percent, 0, 100) || 0, error: str(st.error, 16) };
}
function cleanInfo(i) {
  if (!i || typeof i !== 'object') return null;
  const m = i.message && typeof i.message === 'object' ? { kind: str(i.message.kind, 16), version: str(i.message.version, 32), old: str(i.message.old, 32) } : null;
  const p = i.previous && typeof i.previous === 'object' ? { version: str(i.previous.version, 32), allowed: i.previous.allowed === true } : null;
  return { running: str(i.running, 32), source: str(i.source, 16), packages: i.packages === true, message: m, previous: p, state: cleanState(i.state) };
}

contextBridge.exposeInMainWorld('mimoDesktop', Object.freeze({
  platform: 'desktop',
  quit: () => ipcRenderer.send('mimo:quit'),
  // Vorschau neuer Klassen (seit 0.9): true nur in der ungepackten Fassung (Hauptprozess entscheidet)
  previewClasses: () => ipcRenderer.sendSync('mimo:preview-classes') === true,
  toggleFullscreen: () => ipcRenderer.send('mimo:fullscreen'),
  // .mbsave-Text (saveManager.exportString) als Sicherungsdatei; synchron, damit es auch beim Schließen ankommt
  writeBackup: (slot, text) => ipcRenderer.sendSync('mimo:backup', slot, String(text)) === true,
  // Sicherung von vor 0.6 (seit 0.6): Sicherungen/platz-N.vor-0.6.mbsave, nur angelegt, wenn die Datei fehlt (nie überschrieben)
  writeBackupOnce: (slot, text) => ipcRenderer.sendSync('mimo:backup-once', slot, String(text)) === true,
  // Neue Versionen (seit 0.5.1) und Update der Spieldateien (seit 0.6): abgefragt, geladen und geprüft wird nur im Hauptprozess
  // (desktop/updater.js). Das Spiel meldet die Einstellung, „bereit“ und das höchste Speicherformat, erfährt den Zustand und darf
  // zustimmen bzw. den Neustart auslösen. Keine Adresse, kein Pfad und keine Version kommt aus dem Spiel.
  updates: Object.freeze({
    setMode: (mode) => ipcRenderer.send('mimo:update-mode', String(mode).slice(0, 16)), // 'off' | 'notice' | 'download'
    onState: (callback) => {
      if (typeof callback !== 'function') return;
      ipcRenderer.on('mimo:pkg-state', (event, st) => callback(cleanState(st)));
    },
    info: () => cleanInfo(ipcRenderer.sendSync('mimo:pkg-info')),
    ready: (formats) => ipcRenderer.send('mimo:ready', cleanFormats(formats)),
    formats: (formats) => ipcRenderer.send('mimo:formats', cleanFormats(formats)),
    retry: () => ipcRenderer.send('mimo:pkg-retry'),
    recheck: () => ipcRenderer.send('mimo:update-recheck'), // seit 0.6.1: „Erneut prüfen“ nach fehlgeschlagener Abfrage
    restart: () => ipcRenderer.send('mimo:pkg-restart'),
    startPrevious: () => ipcRenderer.sendSync('mimo:pkg-previous') === true,
    openDownload: () => ipcRenderer.send('mimo:open-download'),
  }),
  // Verknüpfungen auf Desktop und im Startmenü (seit 0.5.1, nur entpackte Fassung)
  shortcuts: Object.freeze({
    shouldAsk: () => ipcRenderer.sendSync('mimo:shortcuts-ask') === true,
    allowed: () => ipcRenderer.sendSync('mimo:shortcuts-allowed') === true, // seit 0.6 T3: im Testbau/ungepackt nein → Knopf aus

    create: () => ipcRenderer.sendSync('mimo:shortcuts-create') === true,
    decline: () => ipcRenderer.send('mimo:shortcuts-decline'),
  }),
}));
