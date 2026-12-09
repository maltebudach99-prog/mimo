// Patchnotes: merkt sich die zuletzt gesehene Version und entscheidet, ob die Neuerungen
// nach einem Update einmal automatisch angezeigt werden. Daten: js/data/patchnotes.js.
// reset() behält den Wert absichtlich (wie Einstellungen): Nach "Zurücksetzen" kein erneutes Popup.
// Seit 0.5.1 zusätzlich desktopHint: Hinweis auf die Desktop-Version im Browser gesehen (js/ui/desktopHint.js). Fehlt der Wert
// (ältere Stände) → nicht gesehen, keine Formatänderung. Einmal gesehen bleibt gesehen (für alle Plätze, siehe applyGlobal).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // "0.0.1" < "0.1" < "0.1.2" < "1.0" – fehlende Stellen zählen als 0
  function compareVersions(a, b) {
    const pa = String(a).split('.').map((x) => parseInt(x, 10) || 0);
    const pb = String(b).split('.').map((x) => parseInt(x, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d !== 0) return d < 0 ? -1 : 1;
    }
    return 0;
  }

  function isVersion(v) {
    return typeof v === 'string' && /^\d+(\.\d+){0,2}$/.test(v);
  }

  class PatchNotesSystem {
    constructor({ data, currentVersion }) {
      this.data = data;
      this.currentVersion = currentVersion;
      this.lastSeen = null; // null = noch nie gesehen (neuer Spielstand)
      this.desktopHint = false; // Hinweis auf die Desktop-Version gesehen (nur Browser)
    }

    reset() {}

    // Erstes Spiel überhaupt: aktuelle Version gilt als gesehen (kein Popup für neue Spieler)
    markNewPlayer() {
      if (this.lastSeen === null) this.lastSeen = this.currentVersion;
    }

    markSeen() {
      this.lastSeen = this.currentVersion;
    }

    shouldShow() {
      return this.lastSeen !== null && compareVersions(this.lastSeen, this.currentVersion) < 0;
    }

    // Veröffentlichte Versionen, die neuer sind als die zuletzt gesehene (bis zur aktuellen)
    unseenVersions() {
      if (this.lastSeen === null) return [];
      return this.data.versions.filter(
        (v) => compareVersions(v.version, this.lastSeen) > 0 && compareVersions(v.version, this.currentVersion) <= 0
      );
    }

    serialize() {
      return { lastSeen: this.lastSeen, desktopHint: this.desktopHint };
    }

    deserialize(d) {
      this.lastSeen = isVersion(d.lastSeen) ? d.lastSeen : null;
      if (d.desktopHint === true) this.desktopHint = true; // nie zurück auf false (z. B. beim Laden eines älteren Platzes)
    }

    // Gerätestand (für alle Plätze), siehe SettingsSystem
    serializeGlobal() {
      return this.serialize();
    }

    applyGlobal(d, { adopt }) {
      if (d && !adopt && isVersion(d.lastSeen)) this.lastSeen = d.lastSeen;
      if (d && d.desktopHint === true) this.desktopHint = true;
    }
  }

  G.PatchNotesSystem = PatchNotesSystem;
  G.compareVersions = compareVersions;
})();
