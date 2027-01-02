// Kampfsystem: führt Angriffe aus, bewegt Spieler-Projektile, prüft Treffer, würfelt Krits,
// wendet Zustandseffekte an. Stellt Treffer-Helfer für Fähigkeiten bereit (Fläche, Bogen, Linie).
//
// Ziele (Übungspuppen, Monster) brauchen: x, y, radius, isAlive(), takeDamage(amount);
// optional maxHp/hp (für Hinrichtung) und applyStatus(effects).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  const DOT_KINDS = ['burn', 'poison', 'bleed'];
  // Talentwerte je Zustand (vorberechnet, keine Zeichenketten pro Treffer)
  const DOT_KEYS = {
    burn: { damage: 'burnDamage', duration: 'burnDuration', stacks: 'burnStacks' },
    poison: { damage: 'poisonDamage', duration: 'poisonDuration', stacks: 'poisonStacks' },
    bleed: { damage: 'bleedDamage', duration: 'bleedDuration', stacks: 'bleedStacks' },
  };

  const EXPLOSION_COLORS = {
    magicBolt: '#3fd8c8',
    fireball: '#ff9a3a',
    shadowOrb: '#e0b04a',
    explosiveArrow: '#ffd968', // 0.7 F4: gold-weiß statt orange
    poisonArrow: '#a8c22a',
    frostArrow: '#9fe0ff',
    shadowBolt: '#8f6bff',
    shadowBlade: '#8f6bff',
    soulSpear: '#6fd3ff',
  };
  // Einschlag-Form der Magier-Geschosse (nur Optik): Feuerball → Flammen, Zaubergeschoss → Funkenstern; sonst klassisch
  function explosionStyle(p) {
    if (p.allyKind || !G.drawKit || !G.effectData || !G.effectData.mageFx || G.drawKit.elementLookId('fire') !== 'mageFire') return '';
    return p.kind === 'fireball' ? 'flame' : p.kind === 'magicBolt' ? 'spark' : '';
  }
  // Feuer der Verbündeten: gold-weiß statt orange (0.7 F8), übrige Elemente unverändert
  function allyElement(id) {
    return G.effectData.elements[id === 'fire' ? 'goldFire' : id];
  }
  // Explosionsfarbe eines Geschosses; Magier-Feuerball (0.7 F2) gold statt orange, Verbündete unverändert
  function explosionColor(p) {
    if (p.kind === 'fireball' && !p.allyKind && G.drawKit && G.effectData && G.effectData.mageFx && G.drawKit.elementLookId(p.element || 'fire') === 'mageFire') return G.effectData.mageFx.explosion;
    if (p.kind === 'fireball' && p.allyKind) return '#ffd968'; // Begleiter (0.7 F8): gold-weiß
    return EXPLOSION_COLORS[p.kind] || '#fff3c4';
  }

  class CombatSystem {
    constructor(cfg, world) {
      this.world = world;
      this.player = null;                 // für Lebensraub (setPlayer)
      this.targets = [];                  // feste Ziele (Übungspuppen) – werden hier aktualisiert
      this.targetGroups = [this.targets]; // + Live-Listen anderer Systeme (z. B. Gegner-Pool)
      this.projectiles = new G.Pool(() => new G.Projectile(), 64, cfg.maxProjectiles);
      this.effects = new G.Pool(
        () => ({ kind: '', x: 0, y: 0, radius: 0, time: 0, duration: 0, color: '', style: '' }),
        16,
        cfg.maxEffects
      );
      this.damageNumbers = new G.DamageNumbers(cfg.maxDamageNumbers, { merge: cfg.damageNumberMerge, cap: cfg.damageNumberCap, critExtra: cfg.damageNumberCritExtra, nearFade: cfg.damageNumberNearFade, nearAlpha: cfg.damageNumberNearAlpha });
      // Wiederverwendetes Optionsobjekt für Normalangriffe (keine Allokation pro Angriff)
      this._basicOpts = { critChance: 0, critMultiplier: 1, guaranteedCrit: false, effects: null, extraCritMult: 0, executeThreshold: 0, executeMultiplier: 1, source: 'basic' };
      this.talentFx = null; // optional: G.TalentEffectSystem (Talent-Schaden und -Auslöser)
      this.tails = null;    // optional: G.SpiritTails (Geistfüchsin: Geistenergie, zusätzliches Fuchsfeuer)
      this.faith = null;    // optional: G.HolyFaith (Paladin: Glaube aus treffenden Hieben/Fähigkeiten, Lichtwelle)
      this.lastHits = 0;    // Treffer des letzten hitLine (Strahl der Gnade)
      this.onTrail = null;  // (trailSpec, x, y) – Bodenspur von Geschossen (Talente)
      this.onImpact = null; // ({ spec, x, y, damage, dirX, dirY, target }) – Wirkung beim Aufprall (Talente)
      // Schaden aus passiven Item-Effekten löst selbst keine weiteren Effekte aus (noProc)
      this._procOpts = { critChance: 0, critMultiplier: 1, guaranteedCrit: false, effects: null, extraCritMult: 0, executeThreshold: 0, executeMultiplier: 1, noProc: true };
      // Optionale Anzeige-Helfer (Partikel, Klang, Bildschirmwackeln) – ohne sie läuft alles gleich
      this.particles = null;
      this.audio = null;
      this.camera = null;
      this.hitStop = null;     // optional: G.HitStop – kurzer Stopp bei schweren Einzeltreffern
      this.groundMarks = null; // optional: G.GroundMarks – Brandflecken von Explosionen (Elemente mit `mark`)
      this._hitSoundsThisTick = 0;
    }

    // Einschlag-Partikel eines Elements
    _impact(element, x, y, count, dir) {
      const P = this.particles;
      if (!P || !G.effectData) return;
      const el = G.effectData.elements[element || 'physical'] || G.effectData.elements.physical;
      P.burst(el.impact, x, y, count, null, dir, dir === undefined ? undefined : 1.6);
      if (el.smoke) P.burst(el.smoke, x, y, Math.ceil(count / 3));
      if (element === 'ice') P.burst('frost', x, y, Math.ceil(count / 3));
    }

    setPlayer(player) {
      this.player = player;
    }

    addTarget(target) {
      this.targets.push(target);
    }

    // Live-Liste, die ein anderes System verwaltet (wird nur gelesen, nicht aktualisiert)
    addTargetGroup(list) {
      this.targetGroups.push(list);
    }

    // Entfernt alles Fliegende (z. B. nach Laden/Import), Ziele bleiben.
    clearTransient() {
      this.projectiles.releaseAll();
      this.effects.releaseAll();
      this.damageNumbers.clear();
      if (this.groundMarks) this.groundMarks.clear(); // Weltwechsel, Laden, Prestige: Spuren und Stopp verwerfen
      if (this.hitStop) this.hitStop.clear();
    }

    showText(x, y, text, style) {
      this.damageNumbers.spawn(x, y, text, style);
    }

    // ---------- Normalangriff ----------

    // Wird vom Spieler aufgerufen, wenn ein Angriff ausgelöst wird.
    // Richtung = player.aimAngle (zeigt exakt auf den Mauspunkt in Weltkoordinaten).
    performAttack(player) {
      const attack = player.getBasicAttack();
      const damage = attack.damage * player.getDamageMultiplier();
      const opts = this._basicOpts;
      opts.critChance = player.getCritChance() + (attack.critBonus || 0);
      opts.critMultiplier = player.getCritMultiplier();
      opts.guaranteedCrit = player.consumeNextAttackCrit();
      // Talent „Hinterhalt“: der garantierte Krit nach einem Ausweichschritt trifft stärker
      opts.extraCritMult = opts.guaranteedCrit ? player.consumeNextAttackCritBonus() : 0;
      opts.effects = attack.effects || null;
      // Element der angelegten Waffe färbt den Normalangriff (z. B. Vulkan-Stab → Feuer)
      opts.element = player.getWeaponElement ? player.getWeaponElement() : null;
      if (this.audio) this.audio.play(player.attackSound ? player.attackSound() : 'attack_' + player.classId); // Paladin: Klang je Waffe (0.9 P2b)

      if (attack.type === 'projectile') {
        this.fireProjectiles(attack.projectile, player, player.aimAngle, attack.count || 1, attack.spread || 0, damage, attack.damageType, opts);
      } else if (attack.type === 'melee') {
        const faith = this.faith && player === this.player ? this.faith : null;
        if (faith) faith.beginSwing();
        this.hitArc(player.x, player.y, player.aimAngle, attack.range, (attack.arcDegrees * DEG) / 2, damage, opts);
        if (faith) faith.endSwing(this, player, damage, opts); // einmal Glaube je treffendem Hieb, jeder 3. treffende Hieb: Lichtwelle
        // Schwungspur in Waffenfarbe
        if (this.particles && opts.element && opts.element !== 'physical') {
          const el = G.drawKit ? G.drawKit.elementLook(opts.element) : G.effectData.elements[opts.element];
          for (let k = 0; k < 4; k++) {
            const a = player.aimAngle + ((k - 1.5) / 1.5) * (attack.arcDegrees * DEG) * 0.4;
            this.particles.emit(el.impact, player.x + Math.cos(a) * attack.range * 0.8, player.y + Math.sin(a) * attack.range * 0.8, null, a, 0.5);
          }
        }
      }
      if (this.tails && attack.type === 'projectile') this.tails.onBasicAttack(this, player, damage, opts); // zusätzliches Fuchsfeuer
      if (this.talentFx) this.talentFx.onBasicAttack(); // z. B. „jeder 3. Normalangriff“
    }

    // Fächer aus count Geschossen um angle; Startpunkt auf der Linie Spieler → Ziel
    fireProjectiles(spec, player, angle, count, spreadDeg, damage, damageType, opts) {
      const spread = spreadDeg * DEG;
      const offset = player.radius + 4;
      // Zeitweise geteilte Schüsse (Stärkung, z. B. Jagdmond): nur eigene Schüsse, nicht Verbündete/Folgeeffekte
      const b = player === this.player && !opts.noProc && player.buffs && player.buffs.shotCount > 1 ? player.buffs : null;
      const split = b ? b.shotCount : 1;
      const splitSpread = b ? b.shotSpread * DEG : 0;
      if (b) damage *= b.shotDamage;
      for (let k = 0; k < count; k++) {
        const base = count > 1 ? angle - spread / 2 + (spread * k) / (count - 1) : angle;
        for (let j = 0; j < split; j++) {
          const a = split > 1 ? base - splitSpread / 2 + (splitSpread * j) / (split - 1) : base;
          const p = this.projectiles.acquire();
          if (!p) return;
          const dx = Math.cos(a);
          const dy = Math.sin(a);
          p.launch(spec, player.x + dx * offset, player.y + dy * offset, dx, dy, damage, damageType, opts);
          if (!b) continue;
          p.style = b.shotStyle;
          if (p.pierce >= 0 && p.splashRadius <= 0) p.pierce = b.shotPierce < 0 ? -1 : p.pierce + b.shotPierce; // Explosionen durchbohren nicht
        }
      }
    }

    // ---------- Schaden ----------

    // opts: { critChance, critMultiplier, guaranteedCrit?, extraCritMult?, effects?,
    //         executeThreshold?, executeMultiplier? }. Gibt den Schaden zurück.
    dealDamage(target, baseDamage, opts) {
      if (target.invulnTime > 0) return 0; // Boss im Phasenwechsel (höchstens 1 s): keine Zahlen, keine Auslöser
      // Talente: bedingter Schaden/Krit (z. B. gegen Elite, Fähigkeitsschaden, Stapel) – nur eigene Treffer
      const talentHit = !opts.noProc && this.talentFx;
      const critBonus = talentHit ? this.talentFx.critBonus(target, opts) : 0;
      const crit = !!opts.guaranteedCrit || Math.random() < opts.critChance + critBonus;
      let mult = crit ? opts.critMultiplier + (opts.extraCritMult || 0) : 1;
      if (talentHit) mult *= this.talentFx.damageFactor(target, opts);
      else if (this.talentFx && opts.source === 'ally') mult *= this.talentFx.allyDamageFactor(target, opts); // Talente für Verbündete
      if (target.markTaken !== undefined && target.markTaken !== 1) mult *= target.markTaken; // Markierungen (alle Quellen)
      if (target.guardFactor && this.player && target.def && target.def.frontShield) mult *= target.guardFactor(this.player.x, this.player.y); // Frontschild (N4, 0.6 T3 Teil 2): von vorn geschützt
      const executing = opts.executeThreshold > 0 && target.maxHp > 0 && target.hp / target.maxHp <= opts.executeThreshold;
      if (executing) mult *= opts.executeMultiplier;
      // Waffenboni je Ziel (0.8 W2): Gruppe + Boss addiert, einmal an dieser Stelle (Einzeltreffer, Fläche, Verbündete, Auslöser)
      const tb = this.targetBonus(target);
      const amount = Math.round(baseDamage * mult * tb);
      // Folgeschaden (MIMO-Effekte, Talente „Anteil am Treffer“, Schweife) rechnet ohne den Zielbonus – das neue Ziel bekommt seinen eigenen
      const chain = tb !== 1 ? amount / tb : amount;
      const wasAlive = target.isAlive();
      target.lastHitSplash = !!opts.splash;
      target.takeDamage(amount, opts.shieldBreak || 1); // shieldBreak: Schilde der Entfesselten brechen schneller (Fuchsgebrüll)
      if (opts.effects && target.applyStatus && target.isAlive()) this.applyStatusFromPlayer(target, opts.effects, opts);
      // Phasenschutz der Welt-Bosse (0.7 WB8) hält: keine Schadenszahl (es geht kein Leben ab; Siegel und „Geschützt“ zeigen es)
      if (!(target.hpGuard > 0 && target.hp <= target.hpGuard)) this.damageNumbers.spawnHit(target, target.x, target.y - target.radius - 6, amount, crit || executing); // gleicher Gegner: kurz zusammengefasst (0.7)
      const pl = this.player;
      // Treffer-Feedback: Aufblitzen (takeDamage), leichter Rückschlag, Partikel, Klang
      // Rückschlag: Fähigkeiten können ihn verstärken (opts.knockback, z. B. Herrscherhand)
      // Talent-Treffer (noProc) stoßen nur zurück, wenn sie es ausdrücklich angeben (z. B. Schildschlag); Verbündete nie
      if (pl && target.knockback && (!opts.noProc || (opts.knockback && opts.source === 'talent'))) target.knockback(pl.x, pl.y, opts.knockback || (crit ? 220 : 120));
      if (this.particles) {
        const dir = pl ? Math.atan2(target.y - pl.y, target.x - pl.x) : undefined;
        // Optik je Klasse (0.7 F2): Magier-Feuer gold-weiß; Verbündete behalten ihre Farben
        this._impact(opts.allyKind || !G.drawKit ? opts.element : G.drawKit.elementLookId(opts.element || 'physical'), target.x, target.y, crit ? 6 : 3, dir); // 'physical' nur für die Klassen-Optik (Paladin: Licht)
      }
      if (this.audio && this._hitSoundsThisTick < 2) {
        this._hitSoundsThisTick++;
        this.audio.play(crit ? 'crit' : 'hit');
      }
      if (crit && amount >= (target.maxHp || Infinity) * G.artStyle.feel.hitStop.critShare) {
        if (this.camera) this.camera.shake(0.12);
        // Treffer-Stopp nur für eigene Einzeltreffer (Normalangriff, Fähigkeit) gegen zähe Ziele (G.HitStop.tough),
        // nie Dauerschaden/Talente/Verbündete
        if (this.hitStop && !opts.noProc && !opts.repeat && (opts.source === 'basic' || opts.source === 'ability') && G.HitStop.tough(target)) {
          this.hitStop.request(G.artStyle.feel.hitStop.heavy);
        }
      }
      const killed = wasAlive && !target.isAlive() && !target.fodder; // Fußvolk im Turm (0.6.1): keine Kill-Effekte
      if (pl && !opts.noProc) {
        if (pl.buffs && pl.buffs.markOnHit && target.applyMark && target.isAlive()) target.applyMark(pl.buffs.markOnHit); // z. B. Mondmal
        // Lebensraub nur aus eigenen Treffern (Patch 0.2: nicht mehr aus Schaden von Verbündeten/Folgeeffekten)
        const ls = opts.noLeech ? 0 : pl.getLifesteal(); // dunkler Weg (0.9 P3): mit Leben bezahlte Fähigkeiten ohne Lebensraub
        if (ls > 0 && !target.fodder) pl.heal(amount * ls); // Fußvolk (0.6.1): kein Lebensraub, mehr Gegner heilen nicht mehr
        if (pl.equipment) this._itemProcs(target, chain, crit, killed);
        if (this.tails) this.tails.onHit(target, killed, opts.source); // Geistfüchsin: Geistenergie aus eigenen Treffern/Kills
        if (this.faith) this.faith.onHit(target, opts); // Paladin: Glaube aus eigenen Treffern
      }
      if (talentHit) this.talentFx.onHit(target, chain, crit, killed, opts);
      else if (this.talentFx && opts.source === 'ally') this.talentFx.onAllyHit(target, chain, crit, killed, opts);
      return amount;
    }

    // Faktor der Waffenboni gegen dieses Ziel: 1 + (Gruppenbonus der Zielgruppe + Bossbonus bei Bossen) / 100. Objekte (prop) haben
    // keine Gruppe und zählen nicht als Boss. Ohne Spieler/Ausrüstung 1.
    targetBonus(target) {
      const pl = this.player;
      const g = pl && pl.equipment ? pl.equipment.totals() : null;
      if (!g || !g.groupDamage || !target) return 1;
      let add = target.group ? g.groupDamage[target.group] || 0 : 0;
      const def = target.def;
      if (g.bossDamage > 0 && def && !def.prop && G.weaponBonusData && G.weaponBonusData.bossCategories.indexOf(def.category) >= 0) add += g.bossDamage;
      return add > 0 ? 1 + add / 100 : 1;
    }

    // Zustände aus Angriffen des Spielers und seiner Verbündeten: Schaden über Zeit wächst mit dem
    // Spielerschaden (Patch 0.2) und mit Talenten; Dauer ebenfalls über Talente. Keine Allokation (Zwischenspeicher).
    applyStatusFromPlayer(target, effects, opts) {
      const pl = this.player;
      if (!pl || !pl.classDef) {
        target.applyStatus(effects, opts && opts.element);
        return;
      }
      const s = this._statusScratch || (this._statusScratch = {
        burn: { dps: 0, duration: 0, stacks: 0 }, poison: { dps: 0, duration: 0, stacks: 0 }, bleed: { dps: 0, duration: 0, stacks: 0 },
        slow: { factor: 1, duration: 0 }, stun: { duration: 0, freeze: false, bossSlow: null }, mark: null,
        confuse: { duration: 0, eliteFactor: 0.5, hit: 0, every: 1, seekRange: 0, bossSlow: null },
      });
      const out = this._statusOut || (this._statusOut = {});
      for (const k in out) out[k] = undefined;
      const dmg = pl.getDamageMultiplier();
      const dotDmg = dmg * this.targetBonus(target); // Schaden über Zeit: Waffenboni je Ziel einmal hier (Ticks laufen ohne dealDamage)
      const dot = pl._talent('dotDamage');
      for (let i = 0; i < DOT_KINDS.length; i++) {
        const k = DOT_KINDS[i];
        const e = effects[k];
        if (!e) continue;
        const keys = DOT_KEYS[k];
        const o = s[k];
        o.dps = e.dps * dotDmg * (1 + dot + pl._talent(keys.damage));
        o.duration = e.duration * (1 + pl._talent(keys.duration));
        o.stacks = Math.max(e.stacks || 0, pl._talent(keys.stacks));
        out[k] = o;
      }
      if (effects.slow) {
        s.slow.factor = Math.max(0.05, effects.slow.factor * (1 - pl._talent('slowStrength')));
        s.slow.duration = effects.slow.duration * (1 + pl._talent('slowDuration'));
        out.slow = s.slow;
      }
      // Talent „Lähmgift“: Gift verlangsamt zusätzlich
      const ps = out.poison ? pl._talent('poisonSlow') : 0;
      if (ps > 0 && !out.slow) {
        s.slow.factor = Math.max(0.05, 1 - ps);
        s.slow.duration = out.poison.duration;
        out.slow = s.slow;
      }
      if (effects.stun) {
        s.stun.duration = effects.stun.duration * (1 + pl._talent('stunDuration'));
        s.stun.freeze = !!effects.stun.freeze;
        s.stun.bossSlow = effects.stun.bossSlow || null; // Bosse/Mini-Bosse: verlangsamt statt betäubt (Fuchsgebrüll)
        out.stun = s.stun;
      }
      if (effects.mark) {
        // Talent „Fluchkunde“: Markierungen/Flüche halten länger
        const md = pl._talent('markDuration');
        if (md) {
          const m = s.mark || (s.mark = { id: '', duration: 0, taken: 1, dealt: 1, color: '' });
          Object.assign(m, effects.mark);
          m.duration = effects.mark.duration * (1 + md);
          out.mark = m;
        } else {
          out.mark = effects.mark;
        }
      }
      if (effects.confuse) {
        // Verwirrung (Mondbann): Schläge gegen Gegner wachsen mit dem Spielerschaden; Dauer über Talentwert confuseDuration (Teil 4)
        const c = effects.confuse;
        const o = s.confuse;
        o.duration = c.duration * (1 + pl._talent('confuseDuration'));
        o.eliteFactor = c.eliteFactor === undefined ? 0.5 : c.eliteFactor;
        o.hit = (c.hit || 0) * dmg;
        o.every = c.every || 1;
        o.seekRange = c.seekRange || 300;
        o.bossSlow = c.bossSlow || null;
        out.confuse = o;
      }
      target.applyStatus(out, opts && opts.element);
      if (this.talentFx && target.isAlive()) this.talentFx.onStatusApplied(target, out, opts);
    }

    // Passive Effekte der MIMO-Items und Turm-Unikate (Werte des getragenen Teils: player.passiveDef)
    _itemProcs(target, amount, crit, killed) {
      const pl = this.player;
      if (pl.hasPassive('starfall')) {
        const P = pl.passiveDef('starfall');
        if (Math.random() < P.chance) {
          this.spawnEffect('explosion', target.x, target.y, P.radius, 0.4, '#ffe14a');
          this.hitArea(target.x, target.y, P.radius, amount * P.damage, this._procOpts);
        }
      }
      if (crit && pl.hasPassive('bigBang')) {
        const P = pl.passiveDef('bigBang');
        if (Math.random() < P.chance) {
          this.spawnEffect('explosion', target.x, target.y, P.radius, 0.5, '#ff7ad9');
          this.hitArea(target.x, target.y, P.radius, amount * P.damage, this._procOpts);
        }
      }
      if (killed && pl.hasPassive('prism')) {
        const P = pl.passiveDef('prism');
        pl.heal(pl.maxHp * P.heal);
        pl.restoreMana(P.mana);
      }
      if (pl.hasPassive('chaosRift') && !(pl.chaosCooldown > 0)) { // Chaoskrone: höchstens alle cooldown s ein Riss am Ziel
        const P = pl.passiveDef('chaosRift');
        pl.chaosCooldown = P.cooldown;
        this.spawnEffect('explosion', target.x, target.y, P.radius, 0.6, '#9b5cff');
        this.hitArea(target.x, target.y, P.radius, amount * P.damage, this._procOpts);
      }
    }

    // Alle Ziele im Kreis. Gibt die Anzahl getöteter Ziele zurück.
    // Dungeon (0.10 D2d): Ziele hinter einer Wand bleiben verschont (Sicht vom Ursprung, G.DungeonWalls.sees) – gilt für hitArea,
    // hitArc, hitLine und nearestTarget; ohne Dungeon ist W null (keine Abfrage).
    hitArea(x, y, radius, damage, opts) {
      let kills = 0;
      const W = G.obstacles.walls;
      if (W) W.strike(x, y, radius); // rissige Wand (0.10 N4)
      for (let g = 0; g < this.targetGroups.length; g++) {
        const group = this.targetGroups[g];
        for (let i = 0; i < group.length; i++) {
          const t = group[i];
          if (!t.isAlive()) continue;
          const dx = t.x - x;
          const dy = t.y - y;
          const r = radius + t.radius;
          if (dx * dx + dy * dy > r * r) continue;
          if (W && !W.sees(x, y, t.x, t.y, G.DungeonWalls.SIGHT_TOL)) continue;
          this.dealDamage(t, damage, opts);
          if (!t.isAlive()) kills++;
        }
      }
      return kills;
    }

    // Alle Ziele im Kreisbogen (halfArc in Bogenmaß). Gibt die Anzahl getöteter Ziele zurück.
    hitArc(x, y, angle, range, halfArc, damage, opts) {
      let kills = 0;
      const W = G.obstacles.walls;
      if (W) W.strike(x, y, range, angle, halfArc); // rissige Wand (0.10 N4)
      for (let g = 0; g < this.targetGroups.length; g++) {
        const group = this.targetGroups[g];
        for (let i = 0; i < group.length; i++) {
          const t = group[i];
          if (!t.isAlive()) continue;
          const dx = t.x - x;
          const dy = t.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist - t.radius > range) continue;
          // Ziele, die den Spieler berühren, werden immer getroffen; sonst Winkel prüfen
          // (mit Zuschlag für den Zielradius, damit Ränder des Bogens fair sind).
          if (dist > t.radius) {
            const diff = Math.abs(G.classVisuals.normalizeAngle(Math.atan2(dy, dx) - angle));
            if (diff > halfArc + Math.asin(t.radius / dist)) continue;
          }
          if (W && !W.sees(x, y, t.x, t.y, G.DungeonWalls.SIGHT_TOL)) continue;
          this.dealDamage(t, damage, opts);
          if (!t.isAlive()) kills++;
        }
      }
      return kills;
    }

    // Alle Ziele entlang einer Linie mit Breite width. Gibt die Anzahl getöteter Ziele zurück.
    // lastHits = getroffene Ziele (Strahl der Gnade heilt nur bei Treffern)
    // collect (optional): Liste, in die die getroffenen Ziele kommen (vorher geleert, nächstes zum Start zuerst) – Strahl mit Sprüngen
    hitLine(x1, y1, x2, y2, width, damage, opts, collect) {
      let kills = 0;
      if (collect) collect.length = 0;
      let bestU = 2;
      let hits = 0;
      const sx = x2 - x1;
      const sy = y2 - y1;
      const len2 = sx * sx + sy * sy;
      const W = G.obstacles.walls;
      if (W && W.onStrike) { const t = W.segment(x1, y1, x2, y2, 0); W.strike(x1 + sx * t, y1 + sy * t, width / 2 + 4); } // rissige Wand (0.10 N4)
      for (let g = 0; g < this.targetGroups.length; g++) {
        const group = this.targetGroups[g];
        for (let i = 0; i < group.length; i++) {
          const t = group[i];
          if (!t.isAlive()) continue;
          let u = len2 > 0 ? ((t.x - x1) * sx + (t.y - y1) * sy) / len2 : 0;
          if (u < 0) u = 0;
          else if (u > 1) u = 1;
          const cx = x1 + sx * u - t.x;
          const cy = y1 + sy * u - t.y;
          const r = width / 2 + t.radius;
          if (cx * cx + cy * cy > r * r) continue;
          if (W && !W.sees(x1, y1, t.x, t.y, G.DungeonWalls.SIGHT_TOL)) continue;
          if (!t.fodder && !(t.def && t.def.prop)) hits++; // Fußvolk/Objekte heilen nicht (wie seit 0.6.1)
          if (collect) {
            if (u < bestU) { bestU = u; collect.unshift(t); } else collect.push(t);
          }
          this.dealDamage(t, damage, opts);
          if (!t.isAlive()) kills++;
        }
      }
      this.lastHits = hits;
      return kills;
    }

    // Nächstes lebendes Ziel zu (x, y) innerhalb maxDist, das nicht in exclude steht
    // Turm-Raum (noSight = false): Ziele mit freier Sichtlinie gehen vor; verdeckte zählen mit 3-fachem Abstand und nur als
    // Rückfall. Sicht wird nur für Kandidaten geprüft, die den bisher Besten schlagen könnten (40 Gegner bleiben billig).
    nearestTarget(x, y, maxDist, exclude, noSight) {
      const O = G.obstacles;
      const sight = O.active && !noSight;
      const W = O.walls; // Dungeon: Ziele hinter einer Wand nie (auch nicht als Rückfall, auch nicht mit noSight)
      let best = null;
      let bestD = maxDist * maxDist;
      let hidden = null;
      let hiddenD = maxDist * maxDist;
      for (let g = 0; g < this.targetGroups.length; g++) {
        const group = this.targetGroups[g];
        for (let i = 0; i < group.length; i++) {
          const t = group[i];
          if (!t.isAlive() || (exclude && exclude.includes(t))) continue;
          const dx = t.x - x;
          const dy = t.y - y;
          const d = dx * dx + dy * dy;
          if (d > bestD) continue;
          if (W && !W.sees(x, y, t.x, t.y, G.DungeonWalls.SIGHT_TOL)) continue;
          if (sight && !O.sight(x, y, t.x, t.y)) {
            if (d < hiddenD) {
              hiddenD = d;
              hidden = t;
            }
            continue;
          }
          bestD = d;
          best = t;
        }
      }
      if (best && hidden && hiddenD * 9 < bestD) return hidden; // verdeckt, aber dreimal näher als das beste freie Ziel
      return best || hidden;
    }

    // own: eigenes Geschoss des Spielers (nur Optik, z. B. Druckwelle in Zauberfarbe beim Magier)
    // style: 'flame' | 'spark' = Einschlag-Form des Magiers ohne zweite Druckwelle (nur Optik)
    spawnEffect(kind, x, y, radius, duration, color, own, style) {
      const e = this.effects.acquire();
      if (!e) return;
      e.kind = kind;
      e.x = x;
      e.y = y;
      e.radius = radius;
      e.time = 0;
      e.duration = duration;
      e.color = color || '#fff3c4';
      e.style = style || '';
      if (kind === 'explosion') {
        // Explosion: Druckwelle (zweiter, schnellerer Ring) + Trümmer + Klang; Magier-Formen ohne Druckwelle (weniger Ringe)
        const w = e.style ? null : this.effects.acquire();
        if (w) {
          w.kind = 'shockwave';
          w.style = '';
          w.x = x;
          w.y = y;
          w.radius = radius * 1.6;
          w.time = 0;
          w.duration = duration * 1.2;
          // Magier (0.7 F2, Daten mageFx.shockwave): Druckwelle in der Zauberfarbe statt Weiß – weniger helle Ringe im Gedränge
          const mf = G.effectData && G.effectData.mageFx;
          w.color = own && mf && mf.shockwave === 'spell' && G.drawKit && G.drawKit.elementLookId('fire') === 'mageFire' ? e.color : '#ffffff';
        }
        if (this.particles) {
          this.particles.burst('spark', x, y, 6, e.color);
          this.particles.burst('smoke', x, y, 3);
        }
        if (this.audio) this.audio.play('explosion', 0.6);
      }
    }

    // Zielsuchende Geschosse (Talente): drehen sich zum nächsten Ziel in der Nähe (homing = Drehrate in rad/s)
    _steer(p, dt) {
      const t = this.nearestTarget(p.x, p.y, 450, p.hitList.length ? p.hitList : null); // Turm-Raum: freie Ziele zuerst (Sicht nur für bessere Kandidaten)
      if (!t) return;
      const want = Math.atan2(t.y - p.y, t.x - p.x);
      const cur = Math.atan2(p.dirY, p.dirX);
      let diff = want - cur;
      while (diff > Math.PI) diff -= TAU;
      while (diff < -Math.PI) diff += TAU;
      const step = Math.max(-p.homing * dt, Math.min(p.homing * dt, diff));
      p.dirX = Math.cos(cur + step);
      p.dirY = Math.sin(cur + step);
    }

    // Erstes noch nicht getroffene Ziel auf dem Weg des Projektils in diesem Tick (Strecken-Test,
    // damit schnelle Pfeile nicht durch kleine Ziele "durchtunneln").
    _findProjectileHit(p) {
      const segX = p.x - p.prevX;
      const segY = p.y - p.prevY;
      const segLenSq = segX * segX + segY * segY;
      for (let g = 0; g < this.targetGroups.length; g++) {
        const group = this.targetGroups[g];
        for (let i = 0; i < group.length; i++) {
          const t = group[i];
          if (!t.isAlive() || (p.hitList.length > 0 && p.hitList.includes(t))) continue;
          let u = segLenSq > 0 ? ((t.x - p.prevX) * segX + (t.y - p.prevY) * segY) / segLenSq : 0;
          if (u < 0) u = 0;
          else if (u > 1) u = 1;
          const cx = p.prevX + segX * u - t.x;
          const cy = p.prevY + segY * u - t.y;
          const r = p.radius + t.radius;
          if (cx * cx + cy * cy <= r * r) return t;
        }
      }
      return null;
    }

    update(dt) {
      this._hitSoundsThisTick = 0;
      const list = this.projectiles.active;
      const P = this.particles;
      const impacts = this._impactQueue || (this._impactQueue = []);
      const O = G.obstacles;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.homing > 0) this._steer(p, dt);
        const alive = p.update(dt);
        // Talente: Bodenspur (z. B. brennender Boden hinter dem Feuerball)
        if (p.trail && this.onTrail) {
          p.trailDist += p.speed * dt;
          if (p.trailDist >= p.trail.every) {
            p.trailDist = 0;
            this.onTrail(p.trail, p.x, p.y);
          }
        }
        // Flugspur je Element (Glut, Frost, Funken, Regenbogen …)
        if (P && p.element) {
          p.trailTimer -= dt;
          if (p.trailTimer <= 0) {
            p.trailTimer = 0.035;
            const el = p.allyKind ? allyElement(p.element) : G.drawKit.elementLook(p.element);
            if (el && el.trail) P.emit(el.trail, p.x - p.dirX * 6, p.y - p.dirY * 6, null, Math.atan2(-p.dirY, -p.dirX), 1.4);
          }
        }
        let wall = false;
        if (O.active) { // Deckung: Hindernisse fangen Geschosse ab – Strecke bis zum Aufprall kürzen, Ziele nur davor
          const t = O.shot(p.prevX, p.prevY, p.x, p.y); // fliegt über Gräben
          if (t < 1) {
            p.x = p.prevX + (p.x - p.prevX) * t;
            p.y = p.prevY + (p.y - p.prevY) * t;
            wall = true;
          }
        }
        const target = this._findProjectileHit(p);
        if (target) {
          if (p.splashRadius > 0) {
            this.hitArea(p.x, p.y, p.splashRadius, p.damage, p);
            this.spawnEffect('explosion', p.x, p.y, p.splashRadius, 0.3, explosionColor(p), !p.allyKind, explosionStyle(p));
            if (this.groundMarks && !p.allyKind) this.groundMarks.addElement(p.element, p.x, p.y, p.splashRadius);
          } else {
            this.dealDamage(target, p.damage, p);
            const sparkEl = p.element && p.element !== 'rainbow' && G.effectData ? (p.allyKind ? allyElement(p.element) : G.drawKit.elementLook(p.element)) : null;
            this.spawnEffect('spark', p.x, p.y, 10, 0.15, sparkEl ? sparkEl.color : undefined);
          }
          p.hitList.push(target);
          // Springendes Geschoss (Schildwurf, 0.9 P3): zum nächsten noch nicht getroffenen Ziel in jumpRange, sonst verschwindet es
          if (p.jumps > 0) {
            const next = this.nearestTarget(p.x, p.y, p.jumpRange, p.hitList);
            if (next) {
              const dx = next.x - p.x, dy = next.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
              p.dirX = dx / d;
              p.dirY = dy / d;
              p.jumps--;
              p.travelled = 0;
              p.range = Math.max(p.range, p.jumpRange * 1.4);
              continue;
            }
            this.projectiles.releaseAt(i);
            continue;
          }
          // Talente: Wirkung beim ersten Aufprall (Splitter, Giftwolke …) – nach der Schleife ausführen
          if (p.onImpact && this.onImpact) {
            impacts.push({ spec: p.onImpact, x: p.x, y: p.y, damage: p.damage, dirX: p.dirX, dirY: p.dirY, target });
            p.onImpact = null;
          }
          if (p.pierce === 0) {
            this.projectiles.releaseAt(i);
            continue;
          }
          if (p.pierce > 0) p.pierce--;
        }
        if (wall) { // Aufprall an der Säule: Splash explodiert dort, alles andere verpufft (auch durchbohrende/zielsuchende)
          if (O.walls && p.splashRadius <= 0) O.walls.strike(p.x, p.y, 8); // rissige Wand (0.10 N4)
          if (p.splashRadius > 0) {
            this.hitArea(p.x, p.y, p.splashRadius, p.damage, p);
            this.spawnEffect('explosion', p.x, p.y, p.splashRadius, 0.3, explosionColor(p), !p.allyKind, explosionStyle(p));
          } else {
            this.spawnEffect('spark', p.x, p.y, 10, 0.15);
          }
          this.projectiles.releaseAt(i);
          continue;
        }
        const outside = p.x < 0 || p.y < 0 || p.x > this.world.width || p.y > this.world.height;
        if (!alive || outside) {
          if (p.kind === 'magicBolt') this.spawnEffect('fizzle', p.x, p.y, 14, 0.2, '#e0b04a');
          this.projectiles.releaseAt(i);
        }
      }
      for (let k = 0; k < impacts.length; k++) this.onImpact(impacts[k]);
      impacts.length = 0;

      const effects = this.effects.active;
      for (let i = effects.length - 1; i >= 0; i--) {
        const e = effects[i];
        e.time += dt;
        if (e.time >= e.duration) this.effects.releaseAt(i);
      }

      for (let i = 0; i < this.targets.length; i++) this.targets[i].update(dt);
      this.damageNumbers.update(dt);
    }

    // Unter Gegnern und Vorwarnungen: große, langsame Geschosse (Schattenkugel)
    renderGround(ctx, alpha) {
      const list = this.projectiles.active;
      for (let i = 0; i < list.length; i++) if (list[i].ground) list[i].render(ctx, alpha);
    }

    // Unter dem Spieler: Ziele
    renderTargets(ctx) {
      for (let i = 0; i < this.targets.length; i++) this.targets[i].render(ctx);
    }

    // Projektile, Effekte, Zahlen in einem Aufruf (Testseiten, ältere Aufrufer)
    renderEffects(ctx, alpha) {
      this.renderShots(ctx, alpha);
      this.renderNumbers(ctx);
    }

    // Eigene Geschosse und Explosionen. Seit 0.7 F2 unter den Gegnerwarnungen gezeichnet (main.js, AD 13):
    // Vorwarnungen der Gegner bleiben über allen eigenen Effekten erkennbar
    renderShots(ctx, alpha) {
      const list = this.projectiles.active;
      for (let i = 0; i < list.length; i++) if (!list[i].ground) list[i].render(ctx, alpha);

      const effects = this.effects.active;
      for (let i = 0; i < effects.length; i++) {
        const e = effects[i];
        const t = e.time / e.duration;
        ctx.globalAlpha = 1 - t;
        if (e.style) { this._renderImpact(ctx, e, t); continue; }
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius * (0.4 + 0.6 * t), 0, TAU);
        if (e.kind === 'explosion') {
          ctx.fillStyle = G.enemyVisuals ? G.enemyVisuals.hexAlpha(e.color, 0.35) : 'rgba(140, 100, 255, 0.35)';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = e.color;
          ctx.stroke();
        } else if (e.kind === 'shockwave') {
          ctx.globalAlpha = (1 - t) * 0.6;
          ctx.lineWidth = 2 + 4 * (1 - t);
          ctx.strokeStyle = e.color;
          ctx.stroke();
        } else {
          ctx.lineWidth = 2;
          ctx.strokeStyle = e.color;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    // Einschlag des Magiers (Zeichnung in drawKit.impact, auch für Feuerflächen der Fähigkeiten)
    _renderImpact(ctx, e, t) {
      G.drawKit.impact(ctx, e.style, e.x, e.y, e.radius, t, e.color);
    }

    // Schadenszahlen: ganz oben
    renderNumbers(ctx) {
      const p = this.player;
      if (p) this.damageNumbers.render(ctx, p.x, p.y);
      else this.damageNumbers.render(ctx);
    }
  }

  G.CombatSystem = CombatSystem;
})();
