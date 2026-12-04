// Entfesselte Gegner (intern affixes, seit 0.5): würfelt beim Erzeugen eines Wellengegners 0–2 Eigenschaften aus
// G.affixData und wendet sie an. Kein zweites Gegnersystem: die Werte leben auf dem gepoolten Enemy
// (Enemy.spawn setzt sie zurück), dieses System wird von EnemySystem.spawnEnemy/update aufgerufen.
// Keine Allokation im Game Loop: tick() prüft nur Zahlen; Namen werden einmal beim Erzeugen gebaut.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class AffixSystem {
    constructor(data) {
      this.data = data || G.affixData;
      this.ids = Object.keys(this.data.list);
      this.excludedCategories = new Set(this.data.exclude.categories);
      this.excludedIds = new Set(this.data.exclude.ids);
      this.female = new Set(this.data.gender.f);
      this.neuter = new Set(this.data.gender.n);
      this.random = Math.random; // Tests ersetzen das
    }

    // Chance auf eine Eigenschaft je Gegner: effektive Welle (echte Welle + waveOffset), Welt-ID
    chanceFor(effWave, worldId) {
      const c = this.data.chance;
      if (effWave < c.fromWave) return 0;
      const k = Math.min(1, (effWave - c.fromWave) / Math.max(1, c.toWave - c.fromWave));
      const base = c.start + (c.max - c.start) * k;
      const mult = (worldId && this.data.worldMult[worldId]) || 1;
      return Math.min(1, base * mult);
    }

    // Darf dieser Gegner entfesselt werden? options = Spawn-Optionen (Beschwörung/Teilung haben welche)
    eligible(def, scaling, options) {
      const ex = this.data.exclude;
      if (!scaling || !scaling.affixWave) return false; // nur Wellengegner (Kontext aus WaveSystem.scalingFor)
      if (ex.minibossWaves && scaling.affixBlocked) return false;
      if (ex.summoned && options && options.summoned !== undefined) return false;
      if (ex.props && def.prop) return false;
      if (this.excludedCategories.has(def.category) || this.excludedIds.has(def.id)) return false;
      return true;
    }

    roll(e, scaling, options) {
      if (!this.eligible(e.def, scaling, options)) return 0;
      const effWave = scaling.affixWave;
      if (this.random() >= this.chanceFor(effWave, scaling.affixWorld)) return 0;
      const first = this._pick(null);
      this.apply(e, first);
      const sec = this.data.second;
      if (this.data.maxAffixes > 1 && effWave >= sec.fromWave && this.random() < sec.chance) {
        const second = this._pick(first);
        if (second) this.apply(e, second);
      }
      return e.affixCount;
    }

    // Gewichtete Wahl ohne Allokation; skip = bereits vergebene Eigenschaft
    _pick(skip) {
      const list = this.data.list;
      let total = 0;
      for (let i = 0; i < this.ids.length; i++) if (this.ids[i] !== skip) total += list[this.ids[i]].weight;
      let r = this.random() * total;
      for (let i = 0; i < this.ids.length; i++) {
        const id = this.ids[i];
        if (id === skip) continue;
        r -= list[id].weight;
        if (r < 0) return id;
      }
      for (let i = this.ids.length - 1; i >= 0; i--) if (this.ids[i] !== skip) return this.ids[i];
      return null;
    }

    // Eine Eigenschaft anwenden (auch für Tests und später den Turm: feste Ebenen-Regel)
    apply(e, id) {
      const a = this.data.list[id];
      if (!a || e.affixCount >= this.data.maxAffixes) return;
      for (let i = 0; i < e.affixCount; i++) if (e.affixIds[i] === id) return;
      e.affixIds[e.affixCount] = id;
      e.affixSymbols[e.affixCount] = a.symbol;
      e.affixCount++;
      if (a.speedMult && !a.threshold) e.speed *= a.speedMult;
      if (a.shieldFrac) e.shield = e.shieldMax = Math.round(e.maxHp * a.shieldFrac);
      if (a.threshold) e.affixFrenzy = a;
      if (e.affixCount === 1) e.affixName = this.nameFor(e.def);
    }

    nameFor(def) {
      const g = this.female.has(def.id) ? 'f' : this.neuter.has(def.id) ? 'n' : 'm';
      return G.t('affix.prefix.' + g) + ' ' + def.name;
    }

    // Je Tick für entfesselte Gegner: rasend unter der Schwelle (einmalig)
    tick(e) {
      const f = e.affixFrenzy;
      if (f && !e.frenzied && e.hp < e.maxHp * f.threshold) {
        e.frenzied = true;
        e.speed *= f.speedMult;
        e.damage *= f.damageMult;
        e.flash = 0.15;
      }
    }
  }

  G.AffixSystem = AffixSystem;
})();
