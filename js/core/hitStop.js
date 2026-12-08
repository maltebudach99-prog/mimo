// Treffer-Stopp (seit 0.5 C Teil 3): bei schweren Treffern hält die Spielwelt für Bruchteile einer Sekunde an.
// Nur Anzeige-Gefühl: update(dt) in main.js überspringt die Spielwelt, solange tick(dt) true liefert –
// Eingabe, HUD und Kamera-Wackeln laufen weiter. Werte aus G.artStyle.feel.hitStop (Obergrenze, Pause danach).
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

    // seconds: gewünschte Dauer (z. B. feel.hitStop.heavy). Während Stopp oder Pause ohne Wirkung.
    request(seconds) {
      if (!this.enabled || !(seconds > 0) || this.remaining > 0 || this.pause > 0) return false;
      const cfg = G.artStyle.feel.hitStop;
      this.remaining = Math.min(seconds, cfg.cap);
      this.pause = this.remaining + cfg.cooldown;
      return true;
    }

    // Einmal je Logik-Schritt; true = Spielwelt in diesem Schritt anhalten
    tick(dt) {
      if (this.pause > 0) this.pause = Math.max(0, this.pause - dt);
      if (this.remaining <= 0) return false;
      this.remaining -= dt;
      if (this.remaining < 1e-6) this.remaining = 0; // Rundung: 0,1 s = genau 6 Schritte bei 60 Hz
      return true;
    }

    clear() {
      this.remaining = 0;
      this.pause = 0;
    }
  }

  G.HitStop = HitStop;
})();
