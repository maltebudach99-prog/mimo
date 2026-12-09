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
  const IMMEDIATE = { manual: true, close: true, hidden: true, class: true, import: true, update: true };
  let lastBackup = 0;
  let lastAuto = null; // zuletzt gemeldete Update-Einstellung (applySettings läuft bei jeder Änderung)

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
        // Rückfrage vor dem Beenden (Titel und Pausenmenü); beforeQuit speichert. Gegen Fehlklicks, verloren geht nichts.
        async confirmQuit(beforeQuit) {
          const ok = await G.confirmDialog({ title: G.t('desktop.quitTitle'), text: G.t('desktop.quitText'), confirmLabel: G.t('desktop.quitOk'), danger: false });
          if (!ok) return false;
          if (beforeQuit) beforeQuit();
          bridge.quit();
          return true;
        },
        // Updates (seit 0.5.1): Einstellung „Automatisch nach Updates suchen“ an den Hauptprozess, der prüft und lädt
        setAutoUpdate(on) {
          if (!bridge.updates || lastAuto === !!on) return;
          lastAuto = !!on;
          bridge.updates.setAuto(lastAuto);
        },
        onUpdateReady(callback) {
          if (bridge.updates) bridge.updates.onReady(callback);
        },
        // beforeInstall speichert (Grund 'update' → Sicherungsdatei sofort); der Hauptprozess kopiert sie und installiert
        installUpdate(beforeInstall) {
          if (!bridge.updates) return;
          if (beforeInstall) beforeInstall();
          bridge.updates.installNow();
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
