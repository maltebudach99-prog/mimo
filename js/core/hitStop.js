// Treffer-Stopp (seit 0.5 C Teil 3): bei schweren Treffern hält die Spielwelt für Bruchteile einer Sekunde an.
// Nur Anzeige-Gefühl: update(dt) in main.js überspringt die Spielwelt, solange tick(dt) true liefert –
// Eingabe, HUD und Kamera-Wackeln laufen weiter. Werte aus G.artStyle.feel.hitStop (Obergrenze, Mindestabstand 1 s).
// Abschaltbar über die Einstellung „hitStop“ (enabled). Keine Allokation.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class HitStop {
    constructor() {
      this.enabled = true;
      this.remaining = 0; // s Stopp, der noch läuft
      this.pause = 0;     // s bis der nächste Stopp erlaubt ist
    }

    get active() {
      return this.remaining > 0;
    }

    // seconds: gewünschte Dauer (z. B. feel.hitStop.heavy). Während Stopp oder Mindestabstand ohne Wirkung.
    request(seconds) {
      if (!this.enabled || !(seconds > 0) || this.remaining > 0 || this.pause > 0) return false;
      const cfg = G.artStyle.feel.hitStop;
      this.remaining = Math.min(seconds, cfg.cap);
      this.pause = Math.max(cfg.gap, this.remaining); // nächster Stopp frühestens gap s nach dem Beginn dieses Stopps
      return true;
    }

    // Einmal je Logik-Schritt; true = Spielwelt in diesem Schritt anhalten
    tick(dt) {
      if (this.pause > 0) {
        this.pause -= dt;
        if (this.pause < 1e-6) this.pause = 0; // Rundung: 1 s = genau 60 Schritte
      }
      if (this.remaining <= 0) return false;
      this.remaining -= dt;
      if (this.remaining < 1e-6) this.remaining = 0; // Rundung: 0,1 s = genau 6 Schritte bei 60 Hz
      return true;
    }

    clear() {
      this.remaining = 0;
      this.pause = 0;
    }

    // Zähes Ziel für den Krit-Stopp: Kategorie aus feel.hitStop.critOn (Elite, Mini-Boss, Boss) oder Entfesselt.
    // Normale Gegner nicht – im späten Spiel töten viele Krits sie mit einem Schlag, das darf nicht dauernd stocken.
    static tough(target) {
      if (!target || !target.def) return false;
      return target.affixCount > 0 || G.artStyle.feel.hitStop.critOn.indexOf(target.def.category) >= 0;
    }
  }

  G.HitStop = HitStop;
})();
