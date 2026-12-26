// Entfesselte Gegner (intern affixes, seit 0.5): würfelt beim Erzeugen eines Wellengegners 0–2 Eigenschaften aus
// G.affixData und wendet sie an. Kein zweites Gegnersystem: die Werte leben auf dem gepoolten Enemy
// (Enemy.spawn setzt sie zurück), dieses System wird von EnemySystem.spawnEnemy/update/_handleDeath aufgerufen.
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
      // Gesperrte Paare: id → Set der Partner (einmal beim Start angelegt)
      this.blocked = {};
      for (const id of this.ids) this.blocked[id] = new Set();
      for (const [a, b] of this.data.forbiddenPairs || []) {
        if (this.blocked[a]) this.blocked[a].add(b);
        if (this.blocked[b]) this.blocked[b].add(a);
      }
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
      if (ex.bossWaves && scaling.affixBossWave) return false;
      // Beschwörungen und Teile (auch summoned: false) tragen das Feld immer → nie entfesselt, keine Teilungsketten
      if (ex.summoned && options && options.summoned !== undefined) return false;
      if (ex.props && def.prop) return false;
      if (this.excludedCategories.has(def.category) || this.excludedIds.has(def.id)) return false;
      return true;
    }

    // Passt die Eigenschaft zu diesem Gegner? (z. B. „explodiert“ nicht für Gegner, die sich selbst sprengen)
    fits(def, id) {
      const a = this.data.list[id];
      if (a.skipAttack && def.attack && a.skipAttack.indexOf(def.attack.type) >= 0) return false;
      if (a.skipOnDeath && def.onDeath) return false;
      return true;
    }

    roll(e, scaling, options) {
      if (!this.eligible(e.def, scaling, options)) return 0;
      const effWave = scaling.affixWave;
      if (this.random() >= this.chanceFor(effWave, scaling.affixWorld)) return 0;
      const first = this._pick(e.def, null);
      if (!first) return 0;
      this.apply(e, first);
      const sec = this.data.second;
      if (this.data.maxAffixes > 1 && effWave >= sec.fromWave && this.random() < sec.chance) {
        const second = this._pick(e.def, first);
        if (second) this.apply(e, second);
      }
      return e.affixCount;
    }

    // Erlaubt als Eigenschaft (nach first)? – passt zum Gegner, nicht doppelt, kein gesperrtes Paar
    _allowed(def, id, first) {
      if (!this.fits(def, id)) return false;
      return !first || (id !== first && !this.blocked[first].has(id));
    }

    // Eingebaute Eigenschaften (def.innate, T3 Teil 3): immer, ohne „Entfesselt“-Vorsilbe, ohne Entfesselt-Belohnung/Quest-Zählung
    innate(e, ids) {
      for (let i = 0; i < ids.length; i++) this.apply(e, ids[i]);
      e.affixInnate = e.affixCount;
      e.affixName = '';
      return e.affixCount;
    }

    // Gewichtete Wahl ohne Allokation; first = bereits vergebene Eigenschaft
    _pick(def, first) {
      const list = this.data.list;
      let total = 0;
      for (let i = 0; i < this.ids.length; i++) if (this._allowed(def, this.ids[i], first)) total += list[this.ids[i]].weight;
      if (total <= 0) return null;
      let r = this.random() * total;
      for (let i = 0; i < this.ids.length; i++) {
        const id = this.ids[i];
        if (!this._allowed(def, id, first)) continue;
        r -= list[id].weight;
        if (r < 0) return id;
      }
      for (let i = this.ids.length - 1; i >= 0; i--) if (this._allowed(def, this.ids[i], first)) return this.ids[i];
      return null;
    }

    // Eine Eigenschaft anwenden (auch für Tests und später den Turm: feste Ebenen-Regel)
    apply(e, id) {
      const a = this.data.list[id] || (this.data.innate && this.data.innate[id]);
      if (!a || e.affixCount >= this.data.maxAffixes) return;
      for (let i = 0; i < e.affixCount; i++) if (e.affixIds[i] === id || (this.blocked[e.affixIds[i]] && this.blocked[e.affixIds[i]].has(id))) return;
      e.affixIds[e.affixCount] = id;
      e.affixSymbols[e.affixCount] = a.symbol;
      e.affixCount++;
      if (a.speedMult && !a.threshold) e.speed = this.cappedSpeed(e, a.speedMult);
      if (a.shieldFrac) e.shield = e.shieldMax = Math.round(e.maxHp * a.shieldFrac);
      if (a.threshold) e.affixFrenzy = a;
      if (a.heal) {
        e.affixHeal = a.heal;
        e.healTimer = a.heal.every * (0.5 + 0.5 * this.random()); // versetzt, damit Heiler nicht im Gleichtakt pulsieren
      }
      if (a.blast) e.affixBlast = a.blast;
      if (a.parts) e.affixParts = a.parts;
      if (e.affixCount === 1) e.affixName = this.nameFor(e.def);
    }

    // Tempo nach „schnell“/„rasend“: höchstens scaling.affixSpeedCap (Anteil der langsamsten Klasse, Daten speedCapFactor),
    // aber nie langsamer als vorher
    cappedSpeed(e, mult) {
      const cap = e.scaling && e.scaling.affixSpeedCap ? e.scaling.affixSpeedCap : Infinity;
      return Math.max(e.speed, Math.min(e.speed * mult, cap));
    }

    nameFor(def) {
      // feste Schlüssel (tests/i18n prüft nur ausgeschriebene G.t-Aufrufe)
      const prefix = this.female.has(def.id) ? G.t('affix.prefix.f') : this.neuter.has(def.id) ? G.t('affix.prefix.n') : G.t('affix.prefix.m');
      return prefix + ' ' + def.name;
    }

    // Je Tick für entfesselte Gegner: rasend unter der Schwelle (einmalig), Heilpuls
    tick(e, dt, sys) {
      const f = e.affixFrenzy;
      if (f && !e.frenzied && e.hp < e.maxHp * f.threshold) {
        e.frenzied = true;
        e.speed = this.cappedSpeed(e, f.speedMult);
        e.damage *= f.damageMult;
        e.flash = 0.15;
      }
      if (e.affixHeal && sys) this._tickHeal(e, dt, sys);
    }

    // Kann der Gegner gerade handeln? Betäubt/eingefroren oder verwirrt (Mondbann) nicht: Heiler heilen dann nicht.
    canAct(e) {
      return e.stunTime <= 0 && !(e.confuseTime > 0);
    }

    _tickHeal(e, dt, sys) {
      if (!this.canAct(e)) return; // betäubt: der Puls wartet
      e.healTimer -= dt;
      if (e.healTimer > 0) return;
      const h = e.affixHeal;
      e.healTimer = h.every;
      const list = sys.enemies;
      const r2 = h.radius * h.radius;
      let n = 0;
      for (let i = 0; i < list.length && n < h.maxTargets; i++) {
        const o = list[i];
        if (o === e || !o.alive || o.hp >= o.maxHp || o.def.prop) continue;
        const cat = o.def.category;
        if (cat === 'boss' || cat === 'miniboss') continue;
        const dx = o.x - e.x;
        const dy = o.y - e.y;
        if (dx * dx + dy * dy > r2) continue;
        o.heal(o.maxHp * h.frac);
        n++;
        sys.spawnEffect('healPlus', o.x, o.y - o.radius, 7, 0.6, G.artStyle.danger.variantHeal);
      }
      sys.spawnEffect('healPulse', e.x, e.y, h.radius, 0.6, G.artStyle.danger.variantHeal);
    }

    // Beim Tod (aus EnemySystem._handleDeath, vor dem Freigeben): Explosion und Teilung.
    // Nicht bei selbst gesprengten oder mit dem Boss verschwundenen Gegnern (noReward) – die zählen nicht als besiegt.
    onDeath(e, sys) {
      if (e.noReward) return;
      const b = e.affixBlast;
      if (b && !sys.blastBlocked()) sys.spawnGroundAoe(e.x, e.y, b.radius, b.delay, e.damage * b.damage, null, true);
      const p = e.affixParts;
      if (p) {
        const ang0 = this.random() * Math.PI * 2;
        for (let k = 0; k < p.count; k++) {
          const ang = ang0 + (Math.PI * 2 * k) / p.count;
          const d = e.radius * 0.6;
          // summoned gesetzt → nie entfesselt; noReward → keine Beute, keine Quest-Zählung
          const part = sys.spawnEnemy(e.def.id, e.x + Math.cos(ang) * d, e.y + Math.sin(ang) * d, e.scaling, { summoned: e.summoned, noReward: true });
          if (!part) break;
          part.group = e.group; // Teile erben die Gruppe (0.8 W1)
          part.radius = Math.max(6, Math.round(e.def.radius * p.radiusFrac));
          part.maxHp = part.hp = Math.max(1, Math.round(e.maxHp * p.hpFrac));
          part.damage *= p.damageFrac; // vom Grundschaden der Welle (nicht vom rasenden Original)
        }
      }
    }

    // Faktoren der Belohnung (null = kein Entfesselter)
    rewardFor(e) {
      return e.affixCount > e.affixInnate ? this.data.reward : null;
    }
  }

  G.AffixSystem = AffixSystem;
})();
