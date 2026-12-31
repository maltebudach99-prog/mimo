// Kernmechanik des Paladins „Glaube“ und „Heiliger Zorn“ (0.9 Etappe P2). Werte: classes.js → paladin.faith (nur Klassen mit faith).
// Glaube ist technisch das vorhandene Mana (player.mana / maxMana 100) mit eigenem Namen, eigener Farbe und eigenem Symbol – kein
// zweites Ressourcensystem. Unterschiede zum Mana (player.usesMana() = false): keine Regeneration, keine Mana-Kugeln, kein Mana aus
// Ausrüstung/Trophäen/Talenten, keine Mana-Rabatte, kein Auffüllen – jede Welle beginnt mit start (höchstens carry mitgenommen).
// Zufluss: eigener treffender Hieb +gainSwing (einmal je Hieb, nicht je Ziel), treffende Fähigkeit +gainAbility (höchstens alle
// abilityGap s), eingesteckter Treffer mit echtem Schaden +gainHurt (höchstens alle hurtGap s). Alles zusammen höchstens capPerSec je
// Sekunde. Nicht gezählt: Folgeschaden (noProc), Fußvolk, Objekte (prop), Verbündete, vom Schild geschluckte Treffer.
// Heiliger Zorn (Aktion classPower, ab vollem Glauben): wrath.duration s mehr Schaden/Tempo, weniger erlittener Schaden, Lichtwelle
// öfter; währenddessen kein Zufluss, die Anzeige läuft auf 0. Lichtwelle: jeder wave.every-te treffende Hieb.
// Nicht gespeichert (nach Laden und Turm-Rast Startwert).
// 0.9 P3: Talentwerte (player._talent) faithGain (mehr aus eigenen Treffern), faithHurt (mehr aus eingesteckten Treffern), waveEvery
// (Lichtwelle öfter, mindestens jeder Hieb), wrathKeep (Glaube nach dem Zorn). Ein laufender Zorn hält zwischen den Wellen an
// (paused, gesetzt von main.js) und läuft mit der nächsten Welle weiter – er wächst dabei nicht.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class HolyFaith {
    constructor({ player }) {
      this.player = player;
      this.wrath = 0;          // verbleibende Zornzeit (s), 0 = aus
      this.wrathTotal = 0;
      this.swings = 0;         // treffende Hiebe seit der letzten Lichtwelle
      this._swing = false;     // läuft gerade ein Hieb (performAttack)?
      this._swingHit = false;
      this._abilityGap = 0;
      this._hurtGap = 0;
      this._window = 0;        // Zufluss in der laufenden Sekunde
      this._windowTime = 0;
      this.onWrath = null;     // (an: bool) => void – Klang, Partikel, Hinweis (main.js)
      this.onReady = null;     // () => void – Glaube eben voll geworden (Hinweis mit der echten Taste)
      this.paused = null;      // () => bool – zwischen den Wellen (main.js): Zorn-Zeit steht
      this.stats = { gained: 0, waves: 0, wraths: 0 }; // Messung (Bot), nie gespeichert
    }

    data() {
      const d = this.player.classDef;
      return d && d.faith ? d.faith : null;
    }

    active() {
      return !!this.data() && !this.player.dead;
    }

    // Klassenwechsel, Laden, Wiederbeleben, Niederlage: Startwert
    reset() {
      const d = this.data();
      this.wrath = this.wrathTotal = 0;
      this.swings = 0;
      this._swing = this._swingHit = false;
      this._abilityGap = this._hurtGap = 0;
      this._window = this._windowTime = 0;
      if (d) this.player.mana = Math.min(this.player.maxMana, d.start);
    }

    // Neue Welle: höchstens carry mitnehmen, mindestens start; ein laufender Zorn läuft mit seiner Restzeit weiter (die Leiste ist dann die Zorn-Zeit)
    waveStart() {
      const d = this.data();
      if (!d) return;
      const p = this.player;
      if (this.wrath <= 0) p.mana = Math.min(p.maxMana, Math.max(d.start, Math.min(d.carry, p.mana)));
      this.swings = 0;
    }

    _talent(name) {
      return this.player._talent ? this.player._talent(name) : 0;
    }

    fraction() {
      const p = this.player;
      return p.maxMana > 0 ? Math.max(0, Math.min(1, p.mana / p.maxMana)) : 0;
    }

    full() {
      const p = this.player;
      return !!this.data() && p.maxMana > 0 && p.mana >= p.maxMana;
    }

    gain(amount) {
      const d = this.data();
      const p = this.player;
      if (!d || amount <= 0 || this.wrath > 0 || p.dead) return 0;
      const room = Math.min(p.maxMana - p.mana, d.capPerSec - this._window);
      const add = Math.max(0, Math.min(amount, room));
      if (add <= 0) return 0;
      const before = p.mana;
      p.mana += add;
      this._window += add;
      this.stats.gained += add;
      if (before < p.maxMana && p.mana >= p.maxMana && this.onReady) this.onReady();
      return add;
    }

    update(dt) {
      if (!this.data()) return;
      this._windowTime += dt;
      if (this._windowTime >= 1) {
        this._windowTime -= 1;
        this._window = 0;
      }
      if (this._abilityGap > 0) this._abilityGap -= dt;
      if (this._hurtGap > 0) this._hurtGap -= dt;
      if (this.wrath > 0 && !(this.paused && this.paused())) {
        this.wrath -= dt;
        const p = this.player;
        p.mana = this.wrathTotal > 0 ? Math.max(0, p.maxMana * (this.wrath / this.wrathTotal)) : 0; // Anzeige läuft auf 0
        if (this.wrath <= 0) this._endWrath();
      }
    }

    // ---------- Heiliger Zorn ----------

    // Aktion classPower. Rückgabe 'ok' | 'notReady' | 'none' (Klasse ohne Glauben) | 'active'
    activate() {
      const d = this.data();
      if (!d || this.player.dead) return 'none';
      if (this.wrath > 0) return 'active';
      if (!this.full()) return 'notReady';
      this.wrath = this.wrathTotal = d.wrath.duration;
      this.swings = 0;
      this.stats.wraths++;
      if (this.onWrath) this.onWrath(true);
      return 'ok';
    }

    _endWrath() {
      if (this.wrath <= 0 && this.wrathTotal === 0) return;
      const was = this.wrathTotal > 0;
      this.wrath = this.wrathTotal = 0;
      const keep = was ? this._talent('wrathKeep') : 0; // „Ewiger Glaube“
      this.player.mana = Math.min(Math.max(this.player.mana, keep), this.player.maxMana);
      if (was && this.onWrath) this.onWrath(false);
    }

    // Faktoren für player.js (1 ohne Zorn)
    damageMult() { const d = this.data(); return d && this.wrath > 0 ? d.wrath.damageMult : 1; }
    attackSpeedMult() { const d = this.data(); return d && this.wrath > 0 ? d.wrath.attackSpeedMult : 1; }
    damageTakenMult() { const d = this.data(); return d && this.wrath > 0 ? d.wrath.damageTakenMult : 1; }

    // ---------- Zufluss (combat.js, player.js) ----------

    beginSwing() {
      this._swing = !!this.data();
      this._swingHit = false;
    }

    // Nach dem Hieb: einmal Glaube je treffendem Hieb, Lichtwelle bei jedem every-ten treffenden Hieb
    endSwing(combat, player, damage, opts) {
      if (!this._swing) return;
      this._swing = false;
      if (!this._swingHit) return;
      const d = this.data();
      this.gain(d.gainSwing * (1 + this._talent('faithGain')));
      this.swings++;
      const every = Math.max(1, (this.wrath > 0 ? d.wrath.waveEvery : d.wave.every) + Math.round(this._talent('waveEvery'))); // „Lange Schatten“: −1
      if (this.swings >= every) {
        this.swings = 0;
        this._wave(combat, player, damage, opts);
      }
    }

    _wave(combat, player, damage, opts) {
      const w = this.data().wave;
      const o = this._waveOpts || (this._waveOpts = {});
      Object.assign(o, opts);
      o.noProc = true;   // Folgeschaden: kein Glaube, keine Auslöser
      o.effects = null;
      o.guaranteedCrit = false;
      o.extraCritMult = 0;
      o.source = 'basic';
      o.repeat = false;
      combat.fireProjectiles(w.spec, player, player.aimAngle, 1, 0, damage * w.damage, 'magic', o);
      this.stats.waves++;
    }

    // Eigener Treffer (combat.dealDamage, nur ohne noProc)
    onHit(target, opts) {
      if (!this.data() || !target || target.fodder || (target.def && target.def.prop)) return;
      if (opts.source === 'basic' && this._swing) { this._swingHit = true; return; }
      if (opts.source === 'ability' && this._abilityGap <= 0) {
        if (this.gain(this.data().gainAbility * (1 + this._talent('faithGain'))) > 0) this._abilityGap = this.data().abilityGap;
      }
    }

    // Eingesteckter Treffer mit echtem Schaden (player.takeDamage; ganz vom Schild geschluckt = dealt 0)
    onHurt(dealt) {
      const d = this.data();
      if (!d || !(dealt > 0) || this._hurtGap > 0) return;
      if (this.gain(d.gainHurt * (1 + this._talent('faithHurt'))) > 0) this._hurtGap = d.hurtGap; // „Märtyrer“: doppelt
    }
  }

  G.HolyFaith = HolyFaith;
})();
