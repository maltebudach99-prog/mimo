// Plattform-Brücke (seit 0.5 Etappe D): Die Desktop-Version (desktop/preload.js, Electron) stellt window.mimoDesktop bereit.
// Im Browser fehlt es → G.platform = 'web', G.desktop = null, alles wie bisher.
// Nutzen: Beenden-/Vollbild-Knopf nur in der Desktop-Version (Elemente mit data-platform="desktop"), später Download-Hinweis nur
// im Browser (data-platform="web"), zusätzliche Sicherungsdatei (.mbsave über den vorhandenen Export, kein zweites Format).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const bridge = window.mimoDesktop && window.mimoDesktop.platform === 'desktop' ? window.mimoDesktop : null;

  G.platform = bridge ? 'desktop' : 'web';

  // Vorschau noch nicht freigegebener Klassen (0.9): nur, wenn die ungepackte Desktop-Version es erlaubt (G.classSelectOrder)
  let previewAll = false;
  try { previewAll = !!bridge && typeof bridge.previewClasses === 'function' && bridge.previewClasses() === true; } catch (err) { previewAll = false; }
  G.preview = { classes: [], all: previewAll };

  // Sicherungsdatei: höchstens alle 60 s bei Autosaves; bewusstes Speichern, Schließen, Ausblenden, Klassenwahl sofort
  const BACKUP_GAP_MS = 60000;
  const IMMEDIATE = { manual: true, close: true, hidden: true, class: true, import: true };
  let lastBackup = 0;
  const onceDone = {}; // Platz → Text, mit dem die Datei „vor-0.6“ nachweislich vorliegt
  let lastAuto = null; // zuletzt gemeldete Update-Stufe (applySettings läuft bei jeder Änderung)
  let lastFormats = null; // zuletzt gemeldetes höchstes Format { save, global } (erst ab „bereit“)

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
        // Sicherung von vor 0.6 als Datei (seit 0.6): je Platz einmal pro Sitzung; der Hauptprozess legt sie nur an, wenn sie fehlt
        // true = die Datei liegt nachweislich mit genau diesem Text vor (der Hauptprozess vergleicht den Inhalt)
        backupOnce(slot, text) {
          if (!bridge.writeBackupOnce) return false;
          if (onceDone[slot] === text) return true;
          let ok = false;
          try { ok = bridge.writeBackupOnce(slot, text); } catch (err) { ok = false; }
          if (ok) onceDone[slot] = text;
          return ok;
        },
        // Rückfrage vor dem Beenden (Titel und Pausenmenü); beforeQuit speichert. Gegen Fehlklicks, verloren geht nichts.
        // note (optional, Turm 0.6): Zusatzsatz, z. B. „In einer Turm-Ebene zählt das als Niederlage.“
        async confirmQuit(beforeQuit, note) {
          const text = note ? `${G.t('desktop.quitText')} ${note}` : G.t('desktop.quitText');
          const ok = await G.confirmDialog({ title: G.t('desktop.quitTitle'), text, confirmLabel: G.t('desktop.quitOk'), danger: !!note });
          if (!ok) return false;
          if (beforeQuit) beforeQuit();
          bridge.quit();
          return true;
        },
        // Neue Versionen (seit 0.5.1) und Update der Spieldateien (seit 0.6): Stufe 'off' | 'notice' | 'download' an den
        // Hauptprozess, der abfragt und (nur bei 'download') lädt und prüft
        setUpdateLevel(level) {
          if (!bridge.updates || !bridge.updates.setMode || lastAuto === level) return;
          lastAuto = level;
          bridge.updates.setMode(level);
        },
        // Zustand vom Hauptprozess: { phase: 'notice'|'offer'|'loading'|'checking'|'installed'|'failed', version, percent, error }
        onUpdateState(callback) {
          if (bridge.updates && bridge.updates.onState) bridge.updates.onState((st) => { if (st) callback(st); });
        },
        // Einmal beim Start (synchron): laufende Fassung, Meldung vom Start (aktualisiert/Rückfall/Format), vorige Version, Zustand
        updateInfo() {
          try { return bridge.updates && bridge.updates.info ? bridge.updates.info() : null; } catch (err) { return null; }
        },
        // „bereit“ (Titel sichtbar) mit dem höchsten vorhandenen Format; danach nur noch steigende Formate nach dem Speichern
        reportReady(formats) {
          if (!bridge.updates || !bridge.updates.ready) return;
          lastFormats = { save: formats.save, global: formats.global };
          bridge.updates.ready(lastFormats);
        },
        reportFormat(saveFormat, globalFormat) {
          if (!bridge.updates || !bridge.updates.formats || !lastFormats) return;
          if (saveFormat <= lastFormats.save && globalFormat <= lastFormats.global) return;
          lastFormats = { save: Math.max(saveFormat, lastFormats.save), global: Math.max(globalFormat, lastFormats.global) };
          bridge.updates.formats(lastFormats);
        },
        retryUpdate() { if (bridge.updates && bridge.updates.retry) bridge.updates.retry(); },
        // „Erneut prüfen“ (seit 0.6.1); ältere Hauptprozesse kennen es nicht → Knopf bleibt aus
        canRecheckUpdates() { return !!(bridge.updates && bridge.updates.recheck); },
        recheckUpdates() { if (bridge.updates && bridge.updates.recheck) bridge.updates.recheck(); },
        restartForUpdate() { if (bridge.updates && bridge.updates.restart) bridge.updates.restart(); },
        startPrevious() {
          try { return !!(bridge.updates && bridge.updates.startPrevious && bridge.updates.startPrevious()); } catch (err) { return false; }
        },
        openDownload() {
          if (bridge.updates) bridge.updates.openDownload();
        },
        // Verknüpfungen (seit 0.5.1): Frage beim ersten Start der entpackten Fassung; null = von anderer Abfrage verdrängt → nächstes Mal
        async offerShortcuts() {
          if (!bridge.shortcuts || !bridge.shortcuts.shouldAsk()) return;
          const ok = await G.confirmDialog({ title: G.t('desktop.shortcutTitle'), text: G.t('desktop.shortcutText'), confirmLabel: G.t('desktop.shortcutOk'), cancelLabel: G.t('desktop.shortcutNo'), danger: false, primary: true });
          if (ok) this.createShortcuts();
          else if (ok === false) bridge.shortcuts.decline();
        },
        // Auch aus den Einstellungen (Knopf, z. B. nach dem Verschieben des Ordners)
        createShortcuts() {
          const ok = !!bridge.shortcuts && bridge.shortcuts.create();
          G.toast(ok ? G.t('desktop.shortcutDone') : G.t('desktop.shortcutFailed'), ok ? 'success' : 'error');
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
    // Verknüpfungen-Knopf nur, wenn der Hauptprozess es erlaubt (Testbau/ungepackt: aus). Ältere Hauptprozesse ohne allowed: wie bisher.
    const sc = bridge && bridge.shortcuts;
    if (sc && typeof sc.allowed === 'function' && !sc.allowed()) {
      for (const el of (root || document).querySelectorAll('[data-action="create-shortcuts"]')) el.classList.add('hidden');
    }
  };
})();
