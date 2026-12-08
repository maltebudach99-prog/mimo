// Plattform-Brücke (seit 0.5 Etappe D): Die Desktop-Version (desktop/preload.js, Electron) stellt window.mimoDesktop bereit.
// Im Browser fehlt es → G.platform = 'web', G.desktop = null, alles wie bisher.
// Nutzen: Beenden-/Vollbild-Knopf nur in der Desktop-Version (Elemente mit data-platform="desktop"), später Download-Hinweis nur
// im Browser (data-platform="web"), zusätzliche Sicherungsdatei (.mbsave über den vorhandenen Export, kein zweites Format).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const bridge = window.mimoDesktop && window.mimoDesktop.platform === 'desktop' ? window.mimoDesktop : null;

  G.platform = bridge ? 'desktop' : 'web';

  // Sicherungsdatei: höchstens alle 60 s bei Autosaves; bewusstes Speichern, Schließen, Ausblenden, Klassenwahl sofort
  const BACKUP_GAP_MS = 60000;
  const IMMEDIATE = { manual: true, close: true, hidden: true, class: true, import: true };
  let lastBackup = 0;

  G.desktop = bridge
    ? {
        quit() { bridge.quit(); },
        toggleFullscreen() { bridge.toggleFullscreen(); },
        // makeText: () => .mbsave-Text (saveManager.exportString) – wird nur erzeugt, wenn wirklich geschrieben wird
        backup(slot, makeText, reason) {
          const now = Date.now();
          if (!IMMEDIATE[reason] && now - lastBackup < BACKUP_GAP_MS) return false;
          let text;
          try { text = makeText(); } catch (err) { return false; } // Sicherung darf das Spiel nie stören
          const ok = bridge.writeBackup(slot, text);
          if (ok) lastBackup = now; // nach einem Fehler beim nächsten Speichern erneut versuchen
          return ok;
        },
      }
    : null;

  // Zeigt Elemente nur auf ihrer Plattform (einmal beim Start, kein Game Loop)
  G.applyPlatform = function (root) {
    document.body.dataset.platform = G.platform;
    for (const el of (root || document).querySelectorAll('[data-platform]')) {
      el.classList.toggle('hidden', el.dataset.platform !== G.platform);
    }
  };
})();
