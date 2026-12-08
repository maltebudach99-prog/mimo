// Kernmechanik der Geistfüchsin „Schweife“ (0.5 Etappe C). Werte: classes.js → foxspirit.tails (nur Klassen mit tails).
// Jede Welle beginnt mit tails.start Schweifen; eigene Treffer/Kills laden Geistenergie, je energyPerTail wächst ein
// Schweif bis tails.max. Jeder Schweif gibt +damagePerTail Schaden (player.getDamageMultiplier) und verstärkt Fähigkeiten
// mit perTail (js/systems/abilities.js). Beim Grundangriff je Schweif eine Chance auf ein zusätzliches Fuchsfeuer.
// Nicht gespeichert (startet jede Welle neu). Verbrauch (Geistkugel, Erwachen) über abilities.js: spend(n, after);
// Vorschau beim Aufladen: setPreview(n, k).
// Anzeige: Anzahl an der Figur (player.foxLook.tails, classVisuals), Energie in der Fähigkeitsleiste (hud.js).
// Talente (0.5 C Teil 4b): tailEnergy (Sammeltempo), tailStart (Schweife zum Wellenbeginn); onGrow → main.js meldet den
// Talent-Auslöser tailGained.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class SpiritTails {
    constructor({ player }) {
      this.player = player;
      this.count = 0;   // aktuelle Schweife (0 = Klasse ohne Schweife)
      this.energy = 0;  // Geistenergie zum nächsten Schweif (0 … energyPerTail)
      this.onGrow = null;  // (anzahl) => void – nur Anzeige (Partikel, Klang)
      this.random = Math.random; // austauschbar (Tests)
      this.reset();
    }

    // Werte der aktuellen Klasse oder null
    data() {
      const d = this.player.classDef;
      return d && d.tails ? d.tails : null;
    }

    active() {
      return !!this.data() && !this.player.dead;
    }

    // Neue Welle, Klassenwechsel, Laden, Niederlage
    reset() {
      const d = this.data();
      // Talentwert tailStart (0.5 C Teil 4b, „Schweifvorsprung“): ganze Schweife mehr zum Wellenbeginn
      this.count = d ? Math.min(d.max, d.start + Math.max(0, Math.floor(this._talent('tailStart')))) : 0;
      this.energy = 0;
      this._syncLook(false);
    }

    // Anteil der Leiste bis zum nächsten Schweif (0 … 1; bei max. Schweifen 1)
    fraction() {
      const d = this.data();
      if (!d) return 0;
      if (this.count >= d.max) return 1;
      return Math.min(1, this.energy / d.energyPerTail);
    }

    gain(amount) {
      const d = this.data();
      if (!d || amount <= 0 || this.count >= d.max) return;
      this.energy += amount;
      while (this.energy >= d.energyPerTail && this.count < d.max) {
        this.energy -= d.energyPerTail;
        this.count++;
        this._syncLook(true);
        if (this.onGrow) this.onGrow(this.count);
      }
      if (this.count >= d.max) this.energy = 0;
    }

    // Verbrauch (Teil 2: Geistkugel bis zu 4; Erwachen alle 9, danach bleiben `after`). Gibt die verbrauchten Schweife zurück.
    spend(n, after) {
      const d = this.data();
      if (!d) return 0;
      const used = Math.max(0, Math.min(n, this.count));
      this.count -= used;
      if (after !== undefined && this.count < after) this.count = Math.min(d.max, after);
      // Angefangene Geistenergie bleibt erhalten (Entscheid des Nutzers, 0.5 C Teil 3); bei 9 Schweifen ist sie ohnehin 0
      if (this.count >= d.max) this.energy = 0;
      this._syncLook(false);
      return used;
    }

    // Anzeige an der Figur, solange eine Fähigkeit mit Verbrauch auflädt (Geistkugel): n Schweife leuchten, k = Fortschritt 0 … 1
    setPreview(n, k) {
      const look = this.player.foxLook;
      if (!look) return;
      look.spend = n;
      look.charge = k;
    }

    damageMult() {
      const d = this.data();
      return d ? 1 + d.damagePerTail * this.count : 1;
    }

    // Aus CombatSystem.dealDamage: nur eigene Treffer (nicht noProc), keine Hindernisse (Blitzstab).
    // Fähigkeiten (source 'ability') treffen oft viele Ziele/mehrfach → eigener, kleinerer Wert abilityHitEnergy.
    onHit(target, killed, source) {
      const d = this.data();
      if (!d || (target.def && target.def.prop)) return;
      const hit = source === 'ability' && d.abilityHitEnergy !== undefined ? d.abilityHitEnergy : d.hitEnergy;
      // Talentwert tailEnergy (0.5 C Teil 4b, „Geisthunger“): Anteil mehr Geistenergie (0.04 = +4 %)
      this.gain((hit + (killed ? d.killEnergy : 0)) * (1 + this._talent('tailEnergy')));
    }

    _talent(name) {
      const p = this.player;
      return p._talent ? p._talent(name) || 0 : 0;
    }

    // Aus CombatSystem.performAttack (Geschoss-Grundangriff): je Schweif chancePerTail auf ein zielsuchendes Fuchsfeuer
    onBasicAttack(combat, player, damage, opts) {
      const d = this.data();
      const x = d && d.extraShot;
      if (!x || this.count <= 0 || player.buffs.basicOverride) return;
      if (this.random() >= x.chancePerTail * this.count) return;
      const angle = player.aimAngle + (this.random() - 0.5) * 0.9;
      combat.fireProjectiles(x.spec, player, angle, 1, 0, damage * x.damage, 'magic', opts);
    }

    // Figur: Anzahl + Auffächern eines neuen Schweifs (player.foxLook, Zeichnung classVisuals → foxspirit)
    _syncLook(grown) {
      const look = this.player.foxLook;
      if (!look) return;
      look.tails = Math.max(1, this.count);
      if (grown) look.grow = 0;
    }
  }

  G.SpiritTails = SpiritTails;
})();
