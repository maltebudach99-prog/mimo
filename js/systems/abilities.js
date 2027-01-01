// Fähigkeiten im Kampf: Wirken (Tasten 1–4 / Q E R F), Abklingzeiten, Mana, und die Bausteine
//   projectile  Geschoss(e) über das CombatSystem (Durchbohren, Explosion, Effekte)
//   chain       Kettenblitz: springt von Ziel zu Ziel
//   nova        Fläche um den Spieler
//   zone        verzögerte/mehrfache Fläche an Maus oder Spieler (folgen, anziehen, Schlussexplosion)
//   beam        Strahl in Mausrichtung über mehrere Treffer
//   melee       Nahkampfbogen, ggf. mehrere Schläge, Hinrichtung
//   leap        Sprung zur Maus mit Aufprall (unverwundbar)
//   dash        Rolle in Laufrichtung (unverwundbar, nächster Angriff kritisch)
//   buff        Stärkung für eine Dauer (Schaden, Tempo, Schadensreduktion, Lebensraub, geteilte Schüsse, Markierungen)
//   field       ortsfestes Feld mit Schockwelle, Wirkung im Kreis und Schlag am Ende (Banner)
// Zusätze für alle Typen (0.5 C Teil 2): Aufladen (chargeTime, chargeMoveMult – erst nach der Ladezeit gewirkt, erneut drücken
// bricht ab), Schweife verbrauchen (tailMin/tailMax/tailMult/tailsAfter über SpiritTails.spend). Verwandlung ist ein buff
// (Bestienform, Erwachen): basicOverride (inherit), transformScale/transformForm, abilitySet, cooldownRate.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  // Diese Bausteine werden nicht wiederholt/verstärkt kopiert (Bewegung, Stärkung, Beschwörung, Umschalten)
  const REPEAT_EXCLUDED = { summon: true, buff: true, dash: true, leap: true, command: true, toggle: true, sacrifice: true, field: true };
  const FIELD_TICK = 0.25; // so oft frischt ein Feld die Verlangsamung auf
  const RAIN_ARROWS = 14; // Pfeilhagel: gleichzeitig sichtbare Pfeile (0.7 F4)
  const BRUSH_RING_LIFE = 0.55; // Pinselstrich-Ring (Irrlichterkreis, Sturmschweife, Irrlichtsturm): Dauer in s
  const INT_FIELDS = { hits: true, count: true, ticks: true, jumps: true }; // perTail.add rundet diese ab
  // Zonen ohne Ring/Partikel/Klang je Treffer (Dauerflächen)
  const QUIET_ZONES = { whirl: true, void: true, arrows: true, foxTrail: true, moon: true, consecration: true };

  // Blatt eines Werts für Schlüssel wie 'damage' oder 'projectile.splashRadius' (wie Talent-Mods in skillTree.js).
  // Verschachtelte Objekte werden kopiert – nur beim Wirken auf einer Kopie benutzt, nie je Bild.
  const _leaf = { o: null, k: '' };
  function leafOf(s, key) {
    if (key.indexOf('.') < 0) {
      _leaf.o = s;
      _leaf.k = key;
      return _leaf;
    }
    const parts = key.split('.');
    let o = s;
    for (let i = 0; i < parts.length - 1; i++) {
      o[parts[i]] = Object.assign({}, o[parts[i]] || {});
      o = o[parts[i]];
    }
    _leaf.o = o;
    _leaf.k = parts[parts.length - 1];
    return _leaf;
  }

  class AbilitySystem {
    constructor({ player, combat, enemySystem, world, skillTree, data }) {
      this.player = player;
      this.combat = combat;
      this.enemySystem = enemySystem;
      this.world = world;
      this.skillTree = skillTree;
      this.data = data;

      this.cooldowns = {};   // Fähigkeits-id → verbleibende Sekunden
      this.castQueue = [];   // Plätze, die seit dem letzten Tick gedrückt wurden
      this.buffs = [];       // { id, stats, remaining, color }
      this.beam = null;      // { stats, ticksLeft, tickTimer, color }
      this.fields = [];      // { id, stats, x, y, remaining, extended, age, tick, color, slow }
      this._crossSide = 1;   // Doppelschlag: Bögen wechseln die Seite (0.7 F3, nur Zeichnung)
      this._brushSide = 1;   // Richtung des nächsten Pinselstrichs (Geistfüchsin, wechselt je Schlag)
      this.motion = null;    // { type, t, duration, fromX, fromY, toX, toY, stats }
      this.verdict = null;   // Himmelsurteil: { stats, wavesLeft, timer, color }

      this.zones = new G.Pool(
        () => ({ id: '', stats: null, x: 0, y: 0, delay: 0, totalDelay: 0, ticksLeft: 0, tickTimer: 0, age: 0, color: '' }),
        8,
        64
      );
      this.strikes = new G.Pool(() => ({ id: '', stats: null, delay: 0 }), 4, 16);
      this.fx = new G.Pool(
        () => ({ kind: '', x: 0, y: 0, angle: 0, radius: 0, arc: 0, time: 0, duration: 0, color: '', points: new Float32Array(24), pointCount: 0 }),
        8,
        64
      );

      this._opts = { critChance: 0, critMultiplier: 1, guaranteedCrit: false, effects: null, extraCritMult: 0, executeThreshold: 0, executeMultiplier: 1, source: 'ability' };
      this._point = { x: 0, y: 0 };
      this._chainHits = [];
      this.onMessage = null; // (text) => void, z. B. "Kein Ziel"
      this.onCast = null;    // (fähigkeitsId) => void
      this.particles = null; // G.ParticleSystem (optional, nur Anzeige)
      this.audio = null;     // G.AudioSystem (optional)
      this.camera = null;    // für Bildschirmwackeln (optional)
      this.summons = null;   // G.SummonSystem: Diener, Bestie (Bausteine summon/command)
      this.talentFx = null;  // optional: G.TalentEffectSystem (Auslöser „Wirken“)
      this.charges = {};     // Fähigkeits-id → verfügbare Aufladungen (nur Fähigkeiten mit charges > 1)
      this.toggles = {};     // Fähigkeits-id → { stats, timer } solange eine Umschalt-Fähigkeit an ist
      this.empower = null;   // { damageMult, free } – nächster Zauber verstärkt (Talente)
      this.tails = null;     // optional: G.SpiritTails (Geistfüchsin: Werte je Schweif, def.perTail)
      this.charging = null;  // Aufladen läuft: zeigt auf _charge (id, def, t, time, moveMult, spend), sonst null
      this._charge = { id: '', def: null, t: 0, time: 0, moveMult: 1, spend: 0 };
      this._castCtx = { def: null, stats: null, fromX: 0, fromY: 0, toX: 0, toY: 0, aimX: 0, aimY: 0, paid: 0 };
      // Lebenspreis (Paladin, dunkler Weg): letzte Zahlung je Fähigkeit { amount, time, used } für „Verschlungenes Licht“ (1× je Wirken)
      this._paid = {};
      this._clock = 0;
      this._jumpHits = []; // Strahl mit Sprüngen (jumps): schon getroffene Ziele dieses Ticks (wiederverwendet)
    }

    // ---------- Wirken ----------

    queueCast(slot) {
      if (this.castQueue.length < 4) this.castQueue.push(slot);
    }

    cooldownFor(id) {
      return this.cooldowns[id] || 0;
    }

    maxCharges(id) {
      const s = this.skillTree.getAbilityStats(id);
      return s.charges > 1 ? Math.floor(s.charges) : 1;
    }

    // Verfügbare Aufladungen (1 Aufladung = normale Fähigkeit ohne Abklingzeit)
    chargesFor(id) {
      const max = this.maxCharges(id);
      if (max <= 1) return this.cooldownFor(id) > 0 ? 0 : 1;
      if (this.charges[id] === undefined) this.charges[id] = max;
      return this.charges[id];
    }

    isToggled(id) {
      return !!this.toggles[id];
    }

    // Kopie der Werte mit verstärktem Schaden (für verstärkte/wiederholte Zauber)
    _scaled(stats, mult) {
      const s = Object.assign({}, stats);
      if (s.damage) s.damage *= mult;
      if (s.finalDamage) s.finalDamage *= mult;
      return s;
    }

    // Werte je Schweif (Geistfüchsin, def.perTail): beim Wirken auf eine Kopie angewandt (keine Allokation je Bild).
    // add: additiv je Schweif, ganzzahlige Felder abgerundet (Schläge 1 + Schweife ÷ 3); mult: Anteil je Schweif.
    _withTails(def, stats) {
      const pt = def.perTail;
      const n = pt && this.tails ? this.tails.count : 0;
      if (!n) return stats;
      const s = Object.assign({}, stats);
      this._tailMods(s, pt.add, pt.mult, n);
      return s;
    }

    // add/mult je Schweif auf die Kopie s anwenden (Schlüssel mit Punkt für verschachtelte Werte, z. B. 'effects.confuse.duration')
    _tailMods(s, add, mult, n) {
      if (add) for (const k in add) {
        const l = leafOf(s, k);
        const v = (l.o[l.k] || 0) + add[k] * n;
        l.o[l.k] = INT_FIELDS[l.k] ? Math.floor(v + 1e-6) : v;
      }
      if (mult) for (const k in mult) {
        const l = leafOf(s, k);
        if (typeof l.o[l.k] === 'number') l.o[l.k] *= 1 + mult[k] * n;
      }
    }

    // Werte beim Wirken: Rang/Talente, je Schweif, feste Werte aus einer Verwandlung (abilitySet, z. B. Peitsche 4 Schläge)
    _castStats(def, id) {
      let s = this._withTails(def, this.skillTree.getAbilityStats(id));
      const set = this.player.buffs.abilitySet && this.player.buffs.abilitySet[id];
      if (set) s = Object.assign({}, s, set);
      return s;
    }

    // Wie viele Schweife diese Fähigkeit jetzt verbrauchen würde (Anzeige an Figur/Fähigkeitsleiste)
    tailSpendFor(stats) {
      return stats.tailMax > 0 && this.tails ? Math.min(stats.tailMax, this.tails.count) : 0;
    }

    // Talent „Arkanes Echo“: Fähigkeit kostenlos mit Schadensfaktor wiederholen (nur Schadensfähigkeiten)
    // extra (optional, 0.9 P3 „Doppeltes Urteil“): { delay } s später, free = ohne Preis, Glaube und Auslöser (noProc)
    recast(def, stats, aim, mult, extra) {
      if (!def || REPEAT_EXCLUDED[def.type] || this.player.dead) return false;
      const s = this._scaled(stats, mult);
      if (extra) {
        if (extra.delay) s.delay = (s.delay || 0) + extra.delay;
        if (extra.free) { s.noProc = true; s.hpCost = 0; s.manaCost = 0; }
      }
      return this._execute(def, s, aim) === true;
    }

    // Lebenspreis zurück (Talent „Verschlungenes Licht“): genau der zuletzt für id gezahlte Betrag, höchstens einmal je Wirken und nur
    // innerhalb window s nach dem Wirken. Direkt aufs Leben, nicht über heal() (keine Heilfaktoren, kein Überfluss). → erstatteter Betrag
    refundLife(id, window) {
      const r = id ? this._paid[id] : null;
      if (!r || r.used || this._clock - r.time > window) return 0;
      r.used = true;
      const p = this.player;
      if (p.dead) return 0;
      const before = p.hp;
      p.hp = Math.min(p.maxHp, p.hp + r.amount);
      return p.hp - before;
    }

    // Steht (x, y) in einem laufenden Bodenfeld der Fähigkeit id (z. B. Weihe für „Heiliger Boden“)?
    inZone(id, x, y) {
      const list = this.zones.active;
      for (let i = 0; i < list.length; i++) {
        const z = list[i];
        if (z.id !== id || z.delay > 0) continue;
        const r = z.stats.radius;
        if ((x - z.x) * (x - z.x) + (y - z.y) * (y - z.y) <= r * r) return true;
      }
      return false;
    }

    // Volle Abklingzeit (für die Anzeige)
    maxCooldownFor(id) {
      return this.skillTree.getAbilityStats(id).cooldown * this.player.getCooldownMultiplier();
    }

    _fillOpts(stats) {
      const o = this._opts;
      const p = this.player;
      o.critChance = p.getCritChance();
      o.critMultiplier = p.getCritMultiplier();
      o.guaranteedCrit = !!stats.guaranteedCrit;
      o.extraCritMult = stats.extraCritMult || 0;
      o.effects = stats.effects || null;
      o.executeThreshold = stats.executeThreshold || 0;
      o.executeMultiplier = stats.executeMultiplier || 1;
      o.element = stats.element || null;
      o.knockback = stats.pullIn ? -(stats.knockback || 300) : stats.knockback || 0; // Herrscherhand, Kriegshorn … (pullIn: zieht an)
      o.source = stats.source || 'ability'; // für Talente („Fähigkeitsschaden“); Talent-Zonen: 'talent'
      // Jedes Mal neu setzen: „Fass!“ setzt noProc auf dieses Objekt (Fehler bis 0.1: danach lösten
      // Fähigkeiten keine MIMO-Effekte mehr aus). Talent-Zonen lösen keine weiteren Talente aus.
      o.noProc = !!stats.noProc;
      o.abilityId = stats.abilityId || null; // für Talent-Bedingungen („nur Feuerball“)
      o.shieldBreak = stats.shieldBreak || 0; // > 1: Schilde der Entfesselten brechen schneller (Fuchsgebrüll)
      o.allyKind = '';
      o.splash = false;
      o.noLeech = !!stats.noLeech; // dunkler Weg: mit Leben bezahlte Fähigkeiten geben keinen Lebensraub
      o.repeat = false; // true = Dauerschaden (Puls, Flächen-Ticks, Strahl): nie Treffer-Stopp
      return o;
    }

    // Wie _fillOpts, aber als Dauerschaden markiert (Treffer-Stopp nur bei Einzeltreffern, Stilblatt Abschnitt 16)
    _repeatOpts(stats) {
      const o = this._fillOpts(stats);
      o.repeat = true;
      return o;
    }

    // Bodenfeld aus Talenten (brennender Boden, Eisfläche, Giftwolke …) – nutzt die vorhandenen Zonen
    spawnTalentZone(stats, x, y, color) {
      this._spawnZone('talent', stats, x, y, stats.delay || 0, color);
    }

    // Alle laufenden Abklingzeiten verkürzen (z. B. Talent „Siegeszug“)
    reduceCooldowns(seconds) {
      for (const id in this.cooldowns) {
        if (this.cooldowns[id] > 0) this.cooldowns[id] = Math.max(0, this.cooldowns[id] - seconds);
      }
    }

    // Partikel/Klang für ein Element (nur Anzeige; ohne angeschlossene Effekte passiert nichts)
    _elementBurst(element, x, y, radius, count) {
      const P = this.particles;
      if (!P || !G.effectData) return;
      const el = G.drawKit.elementLook(element) || G.effectData.elements.physical; // Optik je Klasse (0.7 F2)
      const n = Math.max(1, Math.round(count));
      for (let k = 0; k < n; k++) {
        const a = Math.random() * TAU;
        const r = radius * Math.sqrt(Math.random());
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        P.burst(el.impact, px, py, 1, null, a, 1.2);
        if (el.smoke && k % 2 === 0) P.burst(el.smoke, px, py, 1);
        if (element === 'ice' && k % 2 === 0) P.burst('frost', px, py, 1);
      }
    }

    _sound(id, vol) {
      if (this.audio) this.audio.play(id, vol);
    }

    _damage(stats) {
      return stats.damage * this.player.getDamageMultiplier();
    }

    // Zielpunkt an der Maus, auf die Reichweite begrenzt
    _targetPoint(range, aim) {
      const p = this.player;
      const dx = aim.x - p.x;
      const dy = aim.y - p.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      const out = this._point;
      if (d > range && d > 0) {
        out.x = p.x + (dx / d) * range;
        out.y = p.y + (dy / d) * range;
      } else {
        out.x = aim.x;
        out.y = aim.y;
      }
      out.x = Math.max(0, Math.min(this.world.width, out.x));
      out.y = Math.max(0, Math.min(this.world.height, out.y));
      return out;
    }

    // Gibt zurück: 'ok' | 'empty' | 'cooldown' | 'mana' | 'busy' | 'notarget' | 'dead' | 'tails' | 'cancel'
    // Fähigkeiten mit chargeTime: 'ok' = Aufladen beginnt (Mana/Abklingzeit/Schweife erst beim Auslösen)
    tryCast(slot, aim) {
      const p = this.player;
      if (!p.classDef || p.dead) return 'dead';
      const id = this.skillTree.idAt(slot);
      if (!id) return 'empty';
      if (this.motion) return 'busy';
      const def = this.data.byId[id];
      // Aufladen läuft: dieselbe Taste bricht ab, jede andere Fähigkeit bricht ab und wird normal gewirkt
      if (this.charging) {
        const same = this.charging.id === id;
        this._stopCharge();
        if (same) {
          this.combat.showText(p.x, p.textY(14), G.t('msg.chargeCancel'), 'info');
          return 'cancel';
        }
      }
      // Umschalt-Fähigkeit ausschalten: kostenlos, kurze Sperre gegen Doppeldruck
      if (def.type === 'toggle' && this.toggles[id]) {
        this.toggles[id] = null;
        this.cooldowns[id] = 0.5;
        return 'ok';
      }
      const max = this.maxCharges(id);
      if (max > 1 ? this.chargesFor(id) <= 0 : this.cooldownFor(id) > 0) return 'cooldown';
      const stats = this._castStats(def, id);
      if (!this._tailsReady(stats)) return 'tails';
      const emp = this.empower && !REPEAT_EXCLUDED[def.type] ? this.empower : null;
      const manaCost = emp && emp.free ? 0 : stats.manaCost * p.getManaCostMultiplier();
      if (manaCost > p.mana) {
        this.combat.showText(p.x, p.textY(14), (p.classDef && p.classDef.faith ? G.t('msg.noFaith') : G.t('msg.noMana')), 'info');
        return 'mana';
      }
      if (stats.chargeTime > 0) {
        this._startCharge(def, stats);
        return 'ok';
      }
      return this._commit(def, id, stats, aim, emp, manaCost);
    }

    // Pflicht-Schweife (tailMin, z. B. Erwachen nur bei 9) – sonst Hinweis
    _tailsReady(stats) {
      if (!(stats.tailMin > 0) || (this.tails && this.tails.count >= stats.tailMin)) return true;
      if (this.onMessage) this.onMessage(G.t('msg.needTails', { count: stats.tailMin }));
      return false;
    }

    // Wirken nach allen Prüfungen: Schweife verbrauchen (Werte je verbrauchtem Schweif), ausführen, Kosten und Abklingzeit
    _commit(def, id, stats, aim, emp, manaCost) {
      const p = this.player;
      const max = this.maxCharges(id);
      const spend = this.tailSpendFor(stats);
      if (spend > 0 && stats.tailMult) {
        stats = Object.assign({}, stats);
        this._tailMods(stats, null, stats.tailMult, spend);
      }
      const ctx = this._castCtx;
      ctx.fromX = p.x;
      ctx.fromY = p.y;
      // Lebenspreis (Paladin, dunkler Weg: stats.hpCost × aktuelles Leben): kein Treffer – kein Glaube, kein hurt, kein Aufblitzen; tötet nie.
      // Vor dem Wirken bezahlt, damit Kills des Wirkens selbst („Verschlungenes Licht“) die Erstattung finden; ohne Ziel zurück.
      const paid = stats.hpCost > 0 && !p.dead ? p.hp * Math.min(0.9, stats.hpCost) : 0;
      let rec = null;
      if (paid > 0) {
        p.hp -= paid;
        rec = this._paid[id];
        if (!rec) rec = this._paid[id] = { amount: 0, time: 0, used: true };
        rec.amount = paid;
        rec.time = this._clock;
        rec.used = false;
      }
      ctx.paid = paid;
      const result = this._execute(def, emp && emp.damageMult !== 1 ? this._scaled(stats, emp.damageMult) : stats, aim);
      if (result !== true) {
        if (rec) { if (!rec.used) p.hp += paid; rec.used = true; ctx.paid = 0; }
        // false = kein Ziel; Text = eigener Hinweis (z. B. "Keine Seelen in der Nähe")
        if (this.onMessage) this.onMessage(typeof result === 'string' ? result : G.t('msg.noTarget'));
        return 'notarget';
      }
      if (this.tails && (spend > 0 || stats.tailsAfter !== undefined)) this.tails.spend(spend, stats.tailsAfter);
      if (emp) this.empower = null;
      p.mana -= manaCost;
      const cd = stats.cooldown * p.getCooldownMultiplier();
      if (max > 1) {
        this.charges[id] = this.chargesFor(id) - 1;
        if (this.cooldownFor(id) <= 0) this.cooldowns[id] = cd; // lädt eine Aufladung nach der anderen
      } else {
        this.cooldowns[id] = cd;
      }
      if (this.onCast) this.onCast(id);
      if (this.talentFx) {
        ctx.def = def;
        ctx.stats = stats;
        ctx.toX = this.motion ? this.motion.toX : p.x;
        ctx.toY = this.motion ? this.motion.toY : p.y;
        ctx.aimX = aim.x;
        ctx.aimY = aim.y;
        this.talentFx.onCast(ctx);
      }
      return 'ok';
    }

    // ---------- Aufladen (Baustein, z. B. Geistkugel) ----------

    _startCharge(def, stats) {
      const c = this._charge;
      c.id = def.id;
      c.def = def;
      c.t = 0;
      c.time = stats.chargeTime;
      c.moveMult = stats.chargeMoveMult || 1;
      c.spend = this.tailSpendFor(stats);
      this.charging = c;
      if (this.tails) this.tails.setPreview(c.spend, 0);
      this._recomputeBuffs();
      this._sound('tailGrow', 0.4);
    }

    _stopCharge() {
      if (!this.charging) return;
      this.charging = null;
      if (this.tails) this.tails.setPreview(0, 0);
      this._recomputeBuffs();
    }

    // Je Tick: Fortschritt, Partikel; fertig → auslösen. Kosten, Abklingzeit und Schweife werden erst jetzt geprüft.
    _updateCharge(dt, aim) {
      const c = this.charging;
      if (!c) return;
      const p = this.player;
      c.t += dt;
      if (c.t < c.time) {
        if (this.tails) this.tails.setPreview(this.tails.count < c.spend ? this.tails.count : c.spend, c.t / c.time);
        if (this.particles && Math.random() < dt * 30) {
          const a = Math.random() * TAU;
          const d = 30 + Math.random() * 20;
          this.particles.emit('foxfire', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
        }
        return;
      }
      const def = c.def;
      const id = c.id;
      this._stopCharge();
      if (!this.skillTree.isEquipped(id) || this.cooldownFor(id) > 0) return;
      const stats = this._castStats(def, id);
      if (!this._tailsReady(stats)) return;
      const emp = this.empower && !REPEAT_EXCLUDED[def.type] ? this.empower : null;
      const manaCost = emp && emp.free ? 0 : stats.manaCost * p.getManaCostMultiplier();
      if (manaCost > p.mana) {
        this.combat.showText(p.x, p.textY(14), (p.classDef && p.classDef.faith ? G.t('msg.noFaith') : G.t('msg.noMana')), 'info');
        return;
      }
      this._commit(def, id, stats, aim, emp, manaCost);
    }

    _execute(def, stats, aim) {
      const p = this.player;
      const color = def.color;
      switch (def.type) {
        case 'projectile':
          this.combat.fireProjectiles(stats, p, p.aimAngle, stats.count, stats.spread, this._damage(stats), 'ability', this._fillOpts(stats));
          break;
        case 'chain':
          return this._castChain(stats, aim, color);
        case 'nova':
          this.combat.hitArea(p.x, p.y, stats.radius, this._damage(stats), this._fillOpts(stats));
          if (stats.fx) this.spawnFx(stats.fx === 'sunCircle' && stats.pullIn ? 'sunCircleIn' : stats.fx, p.x, p.y, stats.radius, color); // z. B. Irrlichterkreis: Pinselstrich-Ring; Sonnenkreis (Paladin, „Schwarze Sonne“: Strahlen nach innen)
          else if (stats.element === 'ice' && G.effectData && G.effectData.mageFx && G.drawKit.elementLookId('fire') === 'mageFire') this._spawnFx('shardRing', p.x, p.y, stats.radius, 0.45, color); // Eisnova (0.7 F2): runder Splitterkranz
          else this._spawnFx('ring', p.x, p.y, stats.radius, 0.4, color);
          this._elementBurst(stats.element, p.x, p.y, stats.radius, 18);
          if (stats.element === 'ice' && this.particles) this.particles.burst('iceShard', p.x, p.y, 10);
          this._sound(stats.element === 'ice' ? 'crit' : 'explosion', 0.7);
          break;
        case 'zone':
          for (let k = 0; k < stats.count; k++) {
            let x;
            let y;
            if (stats.target === 'self') {
              x = p.x;
              y = p.y;
            } else {
              const pt = this._targetPoint(stats.range, aim);
              x = pt.x;
              y = pt.y;
              if (stats.count > 1 && (k > 0 || stats.delaySpread)) {
                const a = Math.random() * TAU;
                const r = stats.spread * Math.sqrt(Math.random());
                x += Math.cos(a) * r;
                y += Math.sin(a) * r;
              }
            }
            const delay = stats.delay + (stats.delaySpread ? Math.random() * stats.delaySpread : k * 0.25);
            this._spawnZone(def.id, stats, x, y, delay, color);
          }
          break;
        case 'beam':
          this.beam = { stats, ticksLeft: stats.ticks, tickTimer: 0, color, healed: 0 };
          if (stats.castSound) this._sound(stats.castSound);
          break;
        case 'melee': {
          this._strike(def.id, stats, color);
          for (let k = 1; k < stats.hits; k++) {
            const s = this.strikes.acquire();
            if (!s) break;
            s.id = def.id;
            s.stats = stats;
            s.delay = k * stats.strikeInterval;
          }
          break;
        }
        case 'leap': {
          const pt = this._targetPoint(stats.range, aim);
          this._startMotion('leap', pt.x, pt.y, stats);
          break;
        }
        case 'dash': {
          let dx = p.moveDirX || 0;
          let dy = p.moveDirY || 0;
          let distance = stats.distance;
          if (stats.toAim) {
            // Teleport/Sprung zur Maus (höchstens distance weit), z. B. Talent „Phasensprung“
            dx = aim.x - p.x;
            dy = aim.y - p.y;
            distance = Math.min(distance, Math.sqrt(dx * dx + dy * dy));
          }
          if (dx === 0 && dy === 0) {
            dx = Math.cos(p.aimAngle);
            dy = Math.sin(p.aimAngle);
          }
          const len = Math.sqrt(dx * dx + dy * dy);
          const tx = Math.max(p.radius, Math.min(this.world.width - p.radius, p.x + (dx / len) * distance));
          const ty = Math.max(p.radius, Math.min(this.world.height - p.radius, p.y + (dy / len) * distance));
          this._startMotion('dash', tx, ty, stats);
          // Schildstoß (Paladin): Schaden entlang des Vorstoßes (Ziel nach Hindernis-Kürzung aus motion)
          if (stats.damage && this.motion) this.combat.hitLine(p.x, p.y, this.motion.toX, this.motion.toY, stats.width || 60, this._damage(stats), this._fillOpts(stats));
          // Ausweich-/Teleport-Effekt: Rauch am Start, Staub entlang des Weges
          if (this.particles) {
            this.particles.burst(stats.element === 'shadow' ? 'shadowSmoke' : 'dust', p.x, p.y, 10);
            this.particles.burst(stats.element === 'holy' ? 'holySpark' : 'spawn', p.x, p.y, 6); // Paladin: kein Violett (gehört Nekromant/Episch)
          }
          this._sound('dash');
          if (stats.nextAttackCrit) p.nextAttackCrit = true;
          if (stats.nextAttackCritBonus) p.nextAttackCritBonus = stats.nextAttackCritBonus; // Talent „Hinterhalt“
          if (stats.resetAttack) p.attackCooldown = 0;
          break;
        }
        case 'sacrifice': {
          // Alle Diener sprengen: je Diener eine Explosion und Heilung (z. B. Talent-Fähigkeit „Opfergabe“)
          if (!this.summons) return false;
          const pos = this.summons.sacrifice();
          if (pos.length === 0) return G.t('msg.noServantsToSacrifice');
          const dmg = this._damage(stats);
          const o = this._fillOpts(stats);
          for (let k = 0; k < pos.length; k += 2) {
            this.combat.hitArea(pos[k], pos[k + 1], stats.radius, dmg, o);
            this.combat.spawnEffect('explosion', pos[k], pos[k + 1], stats.radius, 0.35, color);
            p.heal(p.maxHp * (stats.healPerMinion || 0), 'ability');
          }
          this._sound('explosion', 0.8);
          break;
        }
        case 'toggle':
          // Dauer-Aura um den Spieler, kostet Mana pro Sekunde (z. B. Talent „Wintersturm“)
          this.toggles[def.id] = { stats, timer: 0, color };
          this._spawnFx('ring', p.x, p.y, stats.radius, 0.4, color);
          break;
        case 'summon':
          return this._castSummon(stats, aim);
        case 'command': {
          // Befehl an die Klassenbestie: auf das Ziel nahe dem Zielpunkt springen
          if (!this.summons || !this.summons.beast()) return G.t('msg.beastMissing');
          const target = this.combat.nearestTarget(aim.x, aim.y, 200, null) || this.combat.nearestTarget(p.x, p.y, stats.range, null);
          if (!target || Math.hypot(target.x - p.x, target.y - p.y) > stats.range + 200) return false;
          this.summons.commandBeast(target, this._damage(stats), stats.radius, this._fillOpts(stats));
          if (stats.focusTime && this.summons.beast()) this.summons.beast().focus = target;
          this._sound('crit', 0.7);
          break;
        }
        case 'buff': {
          const existing = this.buffs.find((b) => b.id === def.id);
          if (existing) {
            existing.remaining = stats.duration;
            existing.trail = this._trailZone(stats); // neues Objekt: liegende Spur-Zonen behalten ihre Werte
            existing.basic = this._basicFor(stats);
          } else {
            this.buffs.push({ id: def.id, stats, remaining: stats.duration, color, trailTimer: 0, pulseTimer: 0, trail: this._trailZone(stats), basic: this._basicFor(stats) });
          }
          if (stats.healOnCast) p.heal(p.maxHp * stats.healOnCast, 'ability');
          if (stats.shieldPct) p.addShield(p.maxHp * stats.shieldPct, stats.duration); // Gelöbnis (Paladin)
          this._recomputeBuffs();
          this._spawnFx('ring', p.x, p.y, 60, 0.4, color);
          if (stats.castSound) this._sound(stats.castSound);
          break;
        }
        case 'verdict':
          // Himmelsurteil (Paladin): Säulenwellen auf jeden Gegner im Bild, erste sofort (_updateVerdict)
          this.verdict = { stats, wavesLeft: stats.waves, timer: 0, color };
          if (stats.healOnCast) p.heal(p.maxHp * stats.healOnCast, 'ability');
          if (stats.castSound) this._sound(stats.castSound);
          if (this.camera) this.camera.shake(0.25);
          break;
        case 'field': {
          // Ein Feld je Fähigkeit: Neu aufstellen ersetzt das alte (dessen Schlag am Ende entfällt)
          const old = this.fields.findIndex((f) => f.id === def.id);
          if (old >= 0) this.fields.splice(old, 1);
          this.fields.push({
            id: def.id, stats, x: p.x, y: p.y, remaining: stats.duration, extended: 0, age: 0, tick: 0, color,
            slow: stats.fieldSlow ? { slow: { factor: stats.fieldSlow, duration: FIELD_TICK * 2 } } : null,
          });
          if (stats.damage) this.combat.hitArea(p.x, p.y, stats.radius, this._damage(stats), this._fillOpts(stats));
          if (stats.healOnCast) p.heal(p.maxHp * stats.healOnCast, 'ability');
          this._spawnFx('groundRing', p.x, p.y, stats.radius, 0.6, color);
          if (this.particles) this.particles.burst('dust', p.x, p.y, 14);
          if (this.camera) this.camera.shake(0.3);
          if (stats.castSound) this._sound(stats.castSound);
          this._recomputeBuffs();
          break;
        }
      }
      return true;
    }

    // Normalangriff während einer Verwandlung: basicOverride wie angegeben (Bestienform) oder mit inherit auf dem eigenen
    // Grundangriff aufgebaut (Rang-Werte bleiben, Schaden × damageMult, Geschoss ergänzt) – einmal je Wirken
    _basicFor(stats) {
      const o = stats.basicOverride;
      if (!o || !o.inherit) return o || null;
      const p = this.player;
      const raw = p.skillTree && p.skillTree.classId === p.classId ? p.skillTree.getBasicAttack() : p.classDef.attack;
      const base = p._weaponShaped ? p._weaponShaped(raw) : raw; // eigene Trefferfläche der Waffe (Flügellanze, 0.9 P2b) gilt mit
      const out = Object.assign({}, base, o);
      out.projectile = Object.assign({}, base.projectile, o.projectile);
      out.damage = base.damage * (o.damageMult || 1);
      return out;
    }

    // Werte der Bodenspur einer Stärkung (trailEvery …, z. B. Fuchsfährte) – einmal je Wirken, die Zonen eines Wirkens teilen sich das Objekt
    _trailZone(stats) {
      if (!stats.trailEvery) return null;
      const z = {};
      z.radius = stats.trailRadius;
      z.damage = stats.damage || 0;
      z.interval = stats.trailTick;
      z.ticks = Math.max(1, Math.round(stats.trailDuration / stats.trailTick));
      z.life = stats.trailDuration;
      z.delay = 0;
      z.count = 1;
      z.visual = 'foxTrail';
      z.effects = stats.effects || null;
      z.element = stats.element;
      z.abilityId = stats.abilityId;
      z.source = 'ability';
      return z;
    }

    // Stärkungen mit Spur (trailEvery) oder Puls (pulseInterval, z. B. Geistglut) – je Tick aus update()
    _updateBuffEffects(b, dt) {
      const s = b.stats;
      const p = this.player;
      if (b.trail) {
        b.trailTimer -= dt;
        if (b.trailTimer <= 0) {
          b.trailTimer += s.trailEvery;
          this._spawnZone(b.id, b.trail, p.x, p.y, 0, b.color);
          if (this.particles) this.particles.emit('foxfire', p.x, p.y);
        }
      }
      if (s.pulseInterval) {
        b.pulseTimer -= dt;
        if (b.pulseTimer > 0) return;
        b.pulseTimer += s.pulseInterval;
        this.combat.hitArea(p.x, p.y, s.pulseRadius, this._damage(s), this._repeatOpts(s));
        if (s.healPerBurning) {
          // Heilung je brennendem Gegner im Radius, gedeckelt je Puls
          const list = this.enemySystem.enemies;
          const r2 = s.pulseRadius * s.pulseRadius;
          let n = 0;
          for (let i = 0; i < list.length; i++) {
            const e = list[i];
            if (!e.alive || e.burnTime <= 0) continue;
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            if (dx * dx + dy * dy <= r2) n++;
          }
          if (n > 0) p.heal(p.maxHp * Math.min(s.healMax || Infinity, n * s.healPerBurning));
        }
        if (this.particles) {
          for (let k = 0; k < 4; k++) {
            const a = Math.random() * TAU;
            this.particles.emit('foxfire', p.x + Math.cos(a) * s.pulseRadius, p.y + Math.sin(a) * s.pulseRadius);
          }
        }
      }
    }

    _castChain(stats, aim, color) {
      const p = this.player;
      const c = this.combat;
      // Erstes Ziel: nahe der Maus und in Reichweite, sonst das nächste Ziel am Spieler
      let first = c.nearestTarget(aim.x, aim.y, 160, null);
      if (first && Math.hypot(first.x - p.x, first.y - p.y) > stats.range) first = null;
      if (!first) first = c.nearestTarget(p.x, p.y, stats.range, null);
      if (!first) return false;

      const hits = this._chainHits;
      hits.length = 0;
      const fx = this.fx.acquire();
      if (fx) {
        fx.kind = 'chain';
        fx.time = 0;
        fx.duration = 0.3;
        fx.color = color;
        fx.points[0] = p.x;
        fx.points[1] = p.y;
        fx.pointCount = 1;
      }
      const opts = this._fillOpts(stats);
      const damage = this._damage(stats);
      let t = first;
      for (let j = 0; j <= stats.jumps && t; j++) {
        hits.push(t);
        if (fx && fx.pointCount < 12) {
          fx.points[fx.pointCount * 2] = t.x;
          fx.points[fx.pointCount * 2 + 1] = t.y;
          fx.pointCount++;
        }
        c.dealDamage(t, damage, opts);
        t = c.nearestTarget(t.x, t.y, stats.jumpRange, hits);
      }
      this._sound('crit', 0.6);
      return true;
    }

    // Beschwören: Seelen erwecken (mode 'raise') oder feste Gestalt rufen (mode 'conjure')
    _castSummon(stats, aim) {
      const s = this.summons;
      if (!s) return false;
      const p = this.player;
      if (p._talent && p._talent('noServants') > 0) return G.t('msg.noServantsLonely');
      if (stats.mode === 'raise') {
        const n = s.raiseSouls(p.x, p.y, stats.radius, stats.maxMinions, stats.duration, stats.power);
        if (n === 0) return s.count('servant') >= Math.min(stats.maxMinions, G.summonData.servants.maxHard) ? 'Schon alle Diener erweckt' : 'Keine Seelen in der Nähe';
        this._spawnFx('ring', p.x, p.y, stats.radius, 0.5, '#8f6bff');
      } else {
        const pt = this._targetPoint(stats.range, aim);
        const n = s.conjure(stats.conjure, stats.count, pt.x, pt.y, stats.duration, stats.power);
        if (n === 0) return G.t('msg.tooManyAllies');
        this._spawnFx('ring', pt.x, pt.y, 60, 0.4, stats.ringColor || '#8f6bff');
      }
      this._sound('levelUp', 0.25);
      return true;
    }

    _strike(id, stats, color) {
      const p = this.player;
      const kills = this.combat.hitArc(p.x, p.y, p.aimAngle, stats.range, (stats.arc * DEG) / 2, this._damage(stats), this._fillOpts(stats));
      // Pinselstrich (0.5 C Teil 3, Geistfüchsin): brush 'sweep' ersetzt den Hieb, 'roar' kommt zur Schockwelle dazu
      const kind = stats.fx === 'wave' ? 'wave' : stats.fx === 'heavy' ? 'heavySlash' : stats.fx === 'cross' ? 'crossSlash' : stats.fx === 'scythe' ? 'scythe' : stats.fx === 'thorn' ? 'thorn' : 'slash';
      const fx = stats.brush === 'sweep' ? null : this._spawnFx(kind, p.x, p.y, stats.range, stats.fx === 'wave' ? 0.35 : stats.fx === 'heavy' ? 0.3 : stats.fx === 'cross' || stats.fx === 'scythe' ? 0.45 : stats.fx === 'thorn' ? 0.35 : 0.22, color); // Doppelschlag länger: beide Schläge zugleich sichtbar (X)
      if (fx) {
        fx.angle = p.aimAngle;
        fx.arc = stats.arc * DEG;
        if (kind === 'crossSlash') {
          this._crossSide = -this._crossSide;
          fx.arc *= this._crossSide; // Vorzeichen = Seite des Bogens
        }
      }
      if (stats.brush) {
        const b = this._spawnFx(stats.brush === 'roar' ? 'brushRoar' : 'brush', p.x, p.y, stats.range, G.artStyle.feel.brush.life, color);
        if (b) {
          this._brushSide = -this._brushSide || 1; // Schläge wechseln die Richtung
          b.angle = p.aimAngle;
          b.arc = stats.arc * DEG * this._brushSide;
        }
      }
      if (stats.resetOnKill && kills > 0) this.cooldowns[id] = 0;
    }

    _spawnZone(id, stats, x, y, delay, color) {
      const z = this.zones.acquire();
      if (!z) return;
      z.id = id;
      z.stats = stats;
      z.x = x;
      z.y = y;
      z.delay = z.totalDelay = Math.max(0, delay);
      z.ticksLeft = stats.ticks;
      z.tickTimer = 0;
      z.age = 0;
      z.color = color;
    }

    _startMotion(type, tx, ty, stats) {
      const p = this.player;
      const O = G.obstacles;
      if (O.active) {
        // Turm-Raum: Laufsprung/Rolle (dash) endet vor dem ersten Hindernis; Sprung (leap) und Teleport fliegen darüber,
        // landen aber immer auf freiem Boden
        if (type === 'dash' && !stats.toAim) {
          const t = O.segment(p.x, p.y, tx, ty, p.radius);
          if (t < 1) {
            const k = Math.max(0, t - 0.02);
            tx = p.x + (tx - p.x) * k;
            ty = p.y + (ty - p.y) * k;
          }
        }
        // Dungeon (0.10 D2d): Sprung und Teleport enden vor der Wand (landSpot), sonst wie freeSpot
        const free = O.landSpot(p.x, p.y, tx, ty, p.radius, this._motionFree || (this._motionFree = { x: 0, y: 0 }));
        tx = free.x;
        ty = free.y;
      }
      this.motion = { type, t: 0, duration: stats.duration, fromX: p.x, fromY: p.y, toX: tx, toY: ty, stats };
      p.movementLocked = true;
      this._recomputeBuffs();
    }

    // Öffentliche Optik für Fähigkeiten und Talente (talentEffects nova fx): 'brushRing' = drei Pinselstriche laufen als Ring
    // nach außen (Geistfüchsin, Stilblatt Abschnitt 13; unter den Gegnern, mit Zauberlicht in groundLight)
    spawnFx(kind, x, y, radius, color) {
      const f = this._spawnFx(kind, x, y, radius, kind === 'brushRing' ? BRUSH_RING_LIFE : 0.4, color);
      if (f) f.angle = Math.random() * TAU;
      return f;
    }

    _spawnFx(kind, x, y, radius, duration, color) {
      const f = this.fx.acquire();
      if (!f) return null;
      f.kind = kind;
      f.x = x;
      f.y = y;
      f.radius = radius;
      f.time = 0;
      f.duration = duration;
      f.color = color;
      f.pointCount = 0;
      return f;
    }

    // ---------- Update ----------

    update(dt, aim) {
      const p = this.player;
      this._clock += dt;
      // Talente können Abklingzeiten schneller laufen lassen (z. B. „Zeitkrümmung“)
      // Verwandlungen ebenso (cooldownRate der Stärkung, z. B. Erwachen: 1 = doppelt so schnell)
      const cdDt = dt * (1 + (p._talent ? p._talent('cooldownRate') : 0) + (p.buffs.cooldownRate || 0));
      for (const id in this.cooldowns) {
        if (this.cooldowns[id] > 0) {
          this.cooldowns[id] = Math.max(0, this.cooldowns[id] - cdDt);
          // Aufladungen: fertig → +1, und weiter laden, solange nicht voll
          if (this.cooldowns[id] === 0 && this.charges[id] !== undefined) {
            const max = this.maxCharges(id);
            this.charges[id] = Math.min(max, this.charges[id] + 1);
            if (this.charges[id] < max) this.cooldowns[id] = this.skillTree.getAbilityStats(id).cooldown * p.getCooldownMultiplier();
          }
        }
      }
      this._updateToggles(dt);
      while (this.castQueue.length > 0) this.tryCast(this.castQueue.shift(), aim);
      if (!p.dead) this._updateCharge(dt, aim);
      if (p.dead) {
        this.clear();
        return;
      }

      this._updateMotion(dt);

      const strikes = this.strikes.active;
      for (let i = strikes.length - 1; i >= 0; i--) {
        const s = strikes[i];
        s.delay -= dt;
        if (s.delay <= 0) {
          this._strike(s.id, s.stats, this.data.byId[s.id].color);
          this.strikes.releaseAt(i);
        }
      }

      this._updateZones(dt);
      this._updateBeam(dt);
      this._updateVerdict(dt);
      this._updateFields(dt);

      let strike = null;
      for (let i = this.buffs.length - 1; i >= 0; i--) {
        const b = this.buffs[i];
        b.remaining -= dt;
        if (b.trail || b.stats.pulseInterval) this._updateBuffEffects(b, dt);
        if (b.remaining > 0) continue;
        this.buffs.splice(i, 1);
        if (b.stats.markOnHit && b.stats.strikeDamage) strike = b;
      }
      this._recomputeBuffs();
      if (strike) this._strikeMarked(strike.stats, strike.color); // nach dem Neuberechnen: markiert nicht noch einmal

      const fx = this.fx.active;
      for (let i = fx.length - 1; i >= 0; i--) {
        fx[i].time += dt;
        if (fx[i].time >= fx[i].duration) this.fx.releaseAt(i);
      }
    }

    _inField(f, x, y, r) {
      const dx = x - f.x;
      const dy = y - f.y;
      const reach = f.stats.radius + (r || 0);
      if (dx * dx + dy * dy > reach * reach) return false;
      const W = G.obstacles.walls; // Dungeon (0.10 D2d): nie durch die Wand
      return !W || W.sees(f.x, f.y, x, y, G.DungeonWalls.SIGHT_TOL);
    }

    _updateFields(dt) {
      for (let i = this.fields.length - 1; i >= 0; i--) {
        const f = this.fields[i];
        f.age += dt;
        f.remaining -= dt;
        f.tick -= dt;
        if (f.slow && f.tick <= 0) {
          f.tick += FIELD_TICK;
          const list = this.enemySystem.enemies;
          for (let k = 0; k < list.length; k++) {
            const e = list[k];
            if (e.alive && this._inField(f, e.x, e.y, e.radius)) this.combat.applyStatusFromPlayer(e, f.slow, null);
          }
        }
        if (f.remaining > 0) continue;
        this.fields.splice(i, 1);
        const s = f.stats;
        if (s.finalDamage) {
          const o = this._fillOpts(s);
          o.effects = null; // die Betäubung gehört nur zum Aufstellen
          this.combat.hitArea(f.x, f.y, s.radius, s.finalDamage * this.player.getDamageMultiplier(), o);
        }
        this._spawnFx('groundRing', f.x, f.y, s.radius, 0.6, f.color);
        if (this.particles) this.particles.burst('debris', f.x, f.y, 16, '#9aa4b2');
        if (this.camera) this.camera.shake(0.3);
        this._sound('explosion', 0.8);
      }
    }

    // Gegner besiegt (alle Ursachen): Felder mit extendPerKill halten länger
    onEnemyKilled(e) {
      for (let i = 0; i < this.fields.length; i++) {
        const f = this.fields[i];
        const s = f.stats;
        if (!s.extendPerKill || !this._inField(f, e.x, e.y, e.radius)) continue;
        const add = Math.min(s.extendPerKill, (s.extendMax || 0) - f.extended);
        if (add <= 0) continue;
        f.extended += add;
        f.remaining += add;
      }
    }

    // Schlag auf alle Gegner mit der Markierung, stärker je Stapel; die Markierung ist danach verbraucht
    _strikeMarked(stats, color) {
      const id = stats.markOnHit.id;
      const list = this.enemySystem.enemies;
      const base = stats.strikeDamage * this.player.getDamageMultiplier();
      let n = 0;
      const W = G.obstacles.walls; // Dungeon (0.10 D2d): hinter einer Wand bleibt die Markierung liegen
      const pl = this.player;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive || !e.hasMark(id)) continue;
        if (W && !W.sees(pl.x, pl.y, e.x, e.y, 0)) continue;
        const stacks = e.consumeMark(id);
        this._spawnFx('pillar', e.x, e.y, e.radius + 10, 0.6, color);
        this.combat.dealDamage(e, base * stacks, this._fillOpts(stats));
        n++;
      }
      if (n > 0) {
        if (this.camera) this.camera.shake(0.3);
        this._sound('explosion', 0.8);
      }
    }

    _updateToggles(dt) {
      const p = this.player;
      for (const id in this.toggles) {
        const t = this.toggles[id];
        if (!t) continue;
        const s = t.stats;
        // abgewählt (z. B. Talent entfernt) oder kein Mana mehr → aus
        const cost = (s.manaPerSecond || 0) * p.getManaCostMultiplier() * dt;
        if (p.dead || !this.skillTree.isEquipped(id) || p.mana < cost) {
          this.toggles[id] = null;
          continue;
        }
        p.mana -= cost;
        t.timer -= dt;
        if (t.timer <= 0) {
          t.timer += s.interval;
          this.combat.hitArea(p.x, p.y, s.radius, this._damage(s), this._repeatOpts(s)); // Dauer-Fähigkeit: kein Treffer-Stopp
        }
      }
    }

    _updateMotion(dt) {
      const m = this.motion;
      if (!m) return;
      const p = this.player;
      m.t += dt;
      const k = Math.min(1, m.t / m.duration);
      const e = m.type === 'leap' ? k : 1 - (1 - k) * (1 - k);
      p.x = m.fromX + (m.toX - m.fromX) * e;
      p.y = m.fromY + (m.toY - m.fromY) * e;
      p.renderLift = m.type === 'leap' ? Math.sin(Math.PI * k) * 45 : 0;
      if (k >= 1) {
        p.movementLocked = false;
        p.renderLift = 0;
        this.motion = null;
        if (m.type === 'leap') {
          this.combat.hitArea(p.x, p.y, m.stats.radius, this._damage(m.stats), this._fillOpts(m.stats));
          this._spawnFx('ring', p.x, p.y, m.stats.radius, 0.45, '#ffb36b');
          if (this.particles) {
            this.particles.burst('debris', p.x, p.y, 16, '#8a7a5a');
            this.particles.burst('dust', p.x, p.y, 12);
          }
          if (this.camera) this.camera.shake(0.35);
          this._sound('explosion', 0.8);
        } else if (this.particles) {
          this.particles.burst(m.stats.element === 'shadow' ? 'shadowSmoke' : 'dust', p.x, p.y, 8);
        }
      }
    }

    _updateZones(dt) {
      const list = this.zones.active;
      const p = this.player;
      for (let i = list.length - 1; i >= 0; i--) {
        const z = list[i];
        const s = z.stats;
        z.age += dt;
        if (s.follow) {
          z.x = p.x;
          z.y = p.y;
        }
        if (z.delay > 0) {
          z.delay -= dt;
          continue;
        }
        if (s.pull) this._pull(z, dt);
        z.tickTimer -= dt;
        if (z.tickTimer > 0) continue;
        this.combat.hitArea(z.x, z.y, s.radius, this._damage(s), s.ticks > 1 ? this._repeatOpts(s) : this._fillOpts(s));
        if ((s.healPct || s.cleanse) && !p.dead && (p.x - z.x) * (p.x - z.x) + (p.y - z.y) * (p.y - z.y) <= s.radius * s.radius) {
          if (s.healPct) p.heal(p.maxHp * s.healPct, 'ability'); // Weihe: heilt darin
          if (s.cleanse) { p.poisonTime = 0; p.slowTime = 0; p.slowFactor = 1; p.coldStacks = 0; } // Talent „Reinigung“: Gift und Verlangsamung weg
        }
        if (s.visual === 'judgment') this._spawnFx('holyPillar', z.x, z.y, s.radius * 0.6, 0.6, z.color); // Richtspruch: Lichtsäule (oben ausgeblendet)
        if (!QUIET_ZONES[s.visual]) {
          // Magier-Feuerflächen (0.7): Flammen-Einschlag statt gefülltem Ring (weniger und dünnere Ringe)
          const flame = s.element === 'fire' && G.effectData && G.effectData.mageFx && G.drawKit.elementLookId('fire') === 'mageFire';
          const rc = s.visual === 'judgment' && G.paladinLook ? G.paladinLook.fx().edge : z.color; // Richtspruch: Farbe je Weg (dunkler Weg silberweiß)
          this._spawnFx(flame ? 'flameRing' : 'ring', z.x, z.y, s.radius, 0.35, rc);
          this._elementBurst(s.element, z.x, z.y, s.radius, 8);
          if (s.ticks <= 1 || z.ticksLeft === s.ticks) this._sound('explosion', 0.5);
        } else if (s.visual === 'whirl' && this.particles) {
          this.particles.burst('dust', z.x, z.y, 3);
        }
        z.ticksLeft--;
        z.tickTimer += s.interval;
        if (z.ticksLeft <= 0) {
          if (s.finalDamage) {
            this.combat.hitArea(z.x, z.y, s.radius, s.finalDamage * p.getDamageMultiplier(), this._fillOpts(s));
            this._spawnFx('ring', z.x, z.y, s.radius * 1.2, 0.5, z.color);
          }
          this.zones.releaseAt(i);
        }
      }
    }

    // Schwarzes Loch: zieht Gegner zur Mitte (Bosse schwächer)
    _pull(z, dt) {
      const list = this.enemySystem.enemies;
      const reach = z.stats.radius * 1.3;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive || e.state === 'charge') continue;
        const dx = z.x - e.x;
        const dy = z.y - e.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > reach || d < 4) continue;
        if (G.obstacles.walls && !G.obstacles.walls.sees(z.x, z.y, e.x, e.y, G.DungeonWalls.SIGHT_TOL)) continue; // Dungeon (0.10 D2d)
        const resist = e.def.category === 'boss' || e.def.category === 'miniboss' ? 0.3 : 1;
        const step = Math.min(d - 2, z.stats.pull * resist * dt);
        e.x += (dx / d) * step;
        e.y += (dy / d) * step;
        if (G.obstacles.active) G.obstacles.resolve(e, e.obsGhost > 0); // Sog zieht nie in eine Säule oder Lava
      }
    }

    _updateBeam(dt) {
      const b = this.beam;
      if (!b) return;
      const p = this.player;
      b.tickTimer -= dt;
      if (b.tickTimer > 0) return;
      const s = b.stats;
      const x2 = p.x + Math.cos(p.aimAngle) * s.length;
      const y2 = p.y + Math.sin(p.aimAngle) * s.length;
      const jumps = s.jumps > 0 ? Math.floor(s.jumps) : 0;
      const hits = jumps ? this._jumpHits : null;
      this.combat.hitLine(p.x, p.y, x2, y2, s.width, this._damage(s), this._repeatOpts(s), hits);
      // Talent „Gebrochenes Licht“: vom ersten Getroffenen springt der Strahl auf jumps weitere Gegner (nicht auf dem Strahl)
      if (jumps && hits.length) this._beamJumps(hits, jumps, s, b.color);
      if (s.healPct && this.combat.lastHits > 0 && b.healed < (s.healTicks || Infinity)) { // Strahl der Gnade: heilt je treffendem Tick
        b.healed++;
        p.heal(p.maxHp * s.healPct, 'ability');
      }
      b.ticksLeft--;
      b.tickTimer += s.interval;
      if (b.ticksLeft <= 0) this.beam = null;
    }

    // Sprünge des Strahls: je Sprung das nächste noch nicht getroffene Ziel in jumpRange vom letzten, gleicher Tick-Schaden
    _beamJumps(hits, jumps, s, color) {
      let from = hits[0];
      const dmg = this._damage(s);
      const o = this._repeatOpts(s);
      for (let k = 0; k < jumps; k++) {
        const t = this.combat.nearestTarget(from.x, from.y, s.jumpRange || 200, hits, true);
        if (!t) break;
        this.combat.dealDamage(t, dmg, o);
        const f = this._spawnFx('beamJump', from.x, from.y, 0, 0.14, color);
        if (f) { f.points[0] = from.x; f.points[1] = from.y; f.points[2] = t.x; f.points[3] = t.y; f.pointCount = 2; }
        hits.push(t);
        from = t;
      }
    }

    // Himmelsurteil: alle interval s eine Welle Lichtsäulen auf jeden lebenden Gegner im Bild (damage je Säule)
    _updateVerdict(dt) {
      const v = this.verdict;
      if (!v) return;
      v.timer -= dt;
      if (v.timer > 0) return;
      v.timer += v.stats.interval;
      const cam = this.camera;
      const list = this.enemySystem.enemies;
      const dmg = this._damage(v.stats);
      const o = this._fillOpts(v.stats);
      const W = G.obstacles.walls; // Dungeon (0.10 D2d): nur Gegner, die der Spieler sieht
      const pl = this.player;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive) continue;
        if (W && !W.sees(pl.x, pl.y, e.x, e.y, 0)) continue;
        if (cam && cam.viewWidth > 0 && (e.x < cam.x - e.radius || e.x > cam.x + cam.viewWidth + e.radius || e.y < cam.y - e.radius || e.y > cam.y + cam.viewHeight + e.radius)) continue;
        this._spawnFx('holyPillar', e.x, e.y, v.stats.radius, 0.6, v.color);
        this.combat.dealDamage(e, dmg, o);
      }
      this._sound('explosion', 0.5);
      if (--v.wavesLeft <= 0) this.verdict = null;
    }

    _recomputeBuffs() {
      const out = this.player.buffs;
      out.damageMult = 1;
      out.attackSpeedMult = 1;
      out.damageTakenMult = 1;
      out.moveSpeedMult = 1;
      out.lifesteal = 0;
      out.minionDamageMult = 1; // Schattendiener / gerufene Wesen
      out.minionSpeedMult = 1;
      out.beastDamageMult = 1;  // Klassenbestie
      out.beastSpeedMult = 1;
      out.beastScale = 1;
      out.aura = null;          // Leuchtfarbe um den Spieler (z. B. Schattenmonarch)
      out.basicOverride = null; // Verwandlung: Normalangriff ersetzt (z. B. Talent „Bestienform“, Erwachen)
      out.transformScale = 1;
      out.transformForm = null; // Verwandlung mit eigener Zeichnung der Klasse (z. B. 'foxAwaken')
      out.abilitySet = null;    // feste Fähigkeitswerte während der Verwandlung (z. B. Peitsche immer 4 Schläge)
      out.cooldownRate = 0;     // Abklingzeiten laufen schneller (+1 = doppelt so schnell)
      out.critChance = 0;
      out.shotCount = 1;        // jedes eigene Geschoss teilt sich (z. B. Jagdmond)
      out.shotSpread = 0;
      out.shotPierce = 0;
      out.shotDamage = 1;
      out.shotStyle = null;
      out.markOnHit = null;     // Markierung, die jeder eigene Treffer setzt
      for (let i = 0; i < this.fields.length; i++) {
        const f = this.fields[i];
        if (!this._inField(f, this.player.x, this.player.y)) continue;
        if (f.stats.fieldDamageMult) out.damageMult *= f.stats.fieldDamageMult;
        if (f.stats.fieldAttackSpeedMult) out.attackSpeedMult *= f.stats.fieldAttackSpeedMult;
        if (f.stats.fieldTakenMult) out.damageTakenMult *= Math.max(0.1, f.stats.fieldTakenMult);
      }
      let bossSouls = 0;
      for (let i = 0; i < this.buffs.length; i++) {
        const s = this.buffs[i].stats;
        if (s.basicOverride) out.basicOverride = this.buffs[i].basic || s.basicOverride;
        if (s.transformScale) out.transformScale = Math.max(out.transformScale, s.transformScale);
        if (s.transformForm) out.transformForm = s.transformForm;
        if (s.abilitySet) out.abilitySet = s.abilitySet;
        if (s.cooldownRate) out.cooldownRate += s.cooldownRate;
        if (s.minionDamageMult) out.minionDamageMult *= s.minionDamageMult;
        if (s.minionSpeedMult) out.minionSpeedMult *= s.minionSpeedMult;
        if (s.beastDamageMult) out.beastDamageMult *= s.beastDamageMult;
        if (s.beastSpeedMult) out.beastSpeedMult *= s.beastSpeedMult;
        if (s.beastScale) out.beastScale = Math.max(out.beastScale, s.beastScale);
        if (s.aura) out.aura = s.aura;
        if (s.bossSouls) bossSouls = Math.max(bossSouls, this.buffs[i].remaining);
        if (s.damageMult) out.damageMult *= s.damageMult;
        if (s.attackSpeedMult) out.attackSpeedMult *= s.attackSpeedMult;
        if (s.damageTakenMult) out.damageTakenMult *= Math.max(0.1, s.damageTakenMult);
        if (s.moveSpeedMult) out.moveSpeedMult *= s.moveSpeedMult;
        if (s.lifesteal) out.lifesteal += s.lifesteal;
        if (s.critChance) out.critChance += s.critChance;
        if (s.shotCount > out.shotCount) {
          out.shotCount = s.shotCount;
          out.shotSpread = s.shotSpread || 0;
          out.shotPierce = s.shotPierce || 0;
          out.shotDamage = s.shotDamage || 1;
          out.shotStyle = s.shotStyle || null;
        }
        if (s.markOnHit) out.markOnHit = s.markOnHit;
      }
      const ext = this.externalBuffs ? this.externalBuffs() : null; // Turm-Buffs aus Quillons Kammer (js/systems/towerConsumables.js)
      if (ext) {
        for (let i = 0; i < ext.length; i++) {
          const s = ext[i].stats;
          if (s.damageMult) out.damageMult *= s.damageMult;
          if (s.damageTakenMult) out.damageTakenMult *= Math.max(0.1, s.damageTakenMult);
          if (s.moveSpeedMult) out.moveSpeedMult *= s.moveSpeedMult;
          if (s.cooldownRate) out.cooldownRate += s.cooldownRate;
        }
      }
      if (this.charging) out.moveSpeedMult *= this.charging.moveMult; // Aufladen: langsamer
      if (bossSouls > 0 && this.summons) this.summons.bossSoulTime = Math.max(this.summons.bossSoulTime, bossSouls);
      out.invulnerable = !!this.motion && (this.motion.type === 'leap' || !!this.motion.stats.invulnerable);
    }

    // Nach Tod, Laden, Neustart
    clear() {
      for (const id in this.cooldowns) delete this.cooldowns[id];
      for (const id in this._paid) this._paid[id].used = true; // Lebenspreis-Erstattung verfällt
      for (const id in this.charges) delete this.charges[id];
      for (const id in this.toggles) delete this.toggles[id];
      this.empower = null;
      this.castQueue.length = 0;
      this.zones.releaseAll();
      this.strikes.releaseAll();
      this.fx.releaseAll();
      this.buffs.length = 0;
      this.beam = null;
      this.verdict = null;
      this.fields.length = 0;
      this.motion = null;
      this.charging = null;
      if (this.tails) this.tails.setPreview(0, 0);
      this.player.movementLocked = false;
      this.player.renderLift = 0;
      this._recomputeBuffs();
    }

    // ---------- Darstellung ----------

    // camX/camY/viewW/viewH: sichtbarer Ausschnitt (für den Himmel des Jagdmonds)
    renderGround(ctx, camX, camY, viewW, viewH) {
      const list = this.zones.active;
      const t = performance.now() / 1000;
      if (viewW) {
        for (let i = 0; i < this.buffs.length; i++) {
          const sky = this.buffs[i].stats.sky; // 'moon' (Jagdmond) | 'eclipse' (Mondfinsternis, Variante des Neunschwanz-Erwachens)
          if (sky === 'moon' || sky === 'eclipse') this._renderMoon(ctx, this.buffs[i], camX, camY, viewW, viewH, sky === 'eclipse');
        }
      }
      for (let i = 0; i < this.fields.length; i++) if (this.fields[i].stats.visual === 'banner') this._renderBanner(ctx, this.fields[i], t);
      // Puls-Auren (z. B. Geistglut): durchsichtige Fläche mit klarem Rand, unter den Gegnern
      for (let i = 0; i < this.buffs.length; i++) {
        const b = this.buffs[i];
        if (!b.stats.pulseRadius) continue;
        const p = this.player;
        const ha = G.enemyVisuals.hexAlpha;
        const pr = b.stats.pulseRadius;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pr, 0, TAU);
        ctx.fillStyle = ha(b.color, 0.08 + 0.04 * Math.sin(t * 5));
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ha(b.color, 0.75);
        ctx.stroke();
        // ab 7 Schweifen kreisende Glutfunken (nur Optik)
        if (this.tails && this.tails.count >= 7) {
          ctx.fillStyle = ha('#dffbff', 0.9);
          for (let k = 0; k < 6; k++) {
            const a = t * 1.6 + (TAU * k) / 6;
            ctx.beginPath();
            ctx.arc(p.x + Math.cos(a) * pr * 0.92, p.y + Math.sin(a) * pr * 0.92, 2.5, 0, TAU);
            ctx.fill();
          }
        }
      }
      // Aufladen (z. B. Geistkugel): Ring zieht sich um den Spieler zusammen, voller Kreis = gleich fertig
      if (this.charging) {
        const c = this.charging;
        const p = this.player;
        const k = Math.min(1, c.t / c.time);
        const col = c.def.color;
        G.drawKit.ring(ctx, p.x, p.y, 58 - 30 * k, col, 0.35 + 0.5 * k, 2.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 62, -Math.PI / 2, -Math.PI / 2 + k * TAU);
        ctx.lineWidth = 3;
        ctx.strokeStyle = G.drawKit.rgba('#dffbff', 0.85);
        ctx.stroke();
      }
      // Umschalt-Auren (z. B. Frostwirbel): kreisende Bögen um den Spieler
      for (const id in this.toggles) {
        const tg = this.toggles[id];
        if (!tg) continue;
        const p = this.player;
        const ha = G.enemyVisuals.hexAlpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, tg.stats.radius, 0, TAU);
        ctx.fillStyle = ha(tg.color, 0.1);
        ctx.fill();
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, tg.stats.radius * (0.6 + k * 0.17), t * 3 + k * 2, t * 3 + k * 2 + 1.4);
          ctx.lineWidth = 3;
          ctx.strokeStyle = ha(tg.color, 0.7 - k * 0.15);
          ctx.stroke();
        }
      }
      for (let i = 0; i < list.length; i++) {
        const z = list[i];
        const s = z.stats;
        const r = s.radius;
        const ha = G.enemyVisuals.hexAlpha;
        if (z.delay > 0) {
          // Vorschau: wo es gleich einschlägt. Seit 0.7 F2 bewusst anders als Gegnerwarnungen (die füllen sich von innen):
          // fast keine Füllung, dünner Rand und ein Ring, der von außen auf den Rand zuläuft
          const k = 1 - z.delay / Math.max(0.01, z.totalDelay);
          ctx.beginPath();
          ctx.arc(z.x, z.y, r, 0, TAU);
          ctx.fillStyle = ha(z.color, 0.06);
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = ha(z.color, 0.45);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(z.x, z.y, r * (1 + 0.35 * (1 - k)), 0, TAU);
          ctx.lineWidth = 2;
          // Magier: heller Goldring (mageFx.preview), sicher weg vom Warnrand der Gegner
          const pv = G.effectData && G.effectData.mageFx && G.drawKit && G.drawKit.elementLookId('fire') === 'mageFire' ? G.effectData.mageFx.preview : z.color;
          ctx.strokeStyle = ha(pv, 0.35 + 0.55 * k);
          ctx.stroke();
          if (s.visual === 'meteor' || s.visual === 'fire') {
            // fallender Brocken; Magier (0.7 F2): gold-weißer Kern mit dunklem Rand statt Orange
            const h = (1 - k) * 220;
            const bx = z.x + (1 - k) * 60;
            const by = z.y - h;
            const br = s.visual === 'meteor' ? 16 : 8;
            const mf = G.drawKit && G.effectData && G.effectData.mageFx && G.drawKit.elementLookId('fire') === 'mageFire' ? G.effectData.mageFx : null;
            if (mf) {
              ctx.beginPath();
              ctx.arc(bx, by, br + 2, 0, TAU);
              ctx.fillStyle = mf.edge;
              ctx.fill();
            }
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, TAU);
            ctx.fillStyle = mf ? mf.meteor : '#ff7a1a';
            ctx.fill();
            if (mf) {
              ctx.beginPath();
              ctx.arc(bx - br * 0.2, by - br * 0.2, br * 0.45, 0, TAU);
              ctx.fillStyle = mf.center;
              ctx.fill();
            }
          }
          continue;
        }
        switch (s.visual) {
          case 'consecration': // Weihe (Paladin), Zeichnung in paladinLook.js
            if (G.paladinLook) G.paladinLook.drawConsecration(ctx, z.x, z.y, r, t, G.paladinLook.path() !== 'light'); // dunkler Weg: Farben der Stufe
            break;
          case 'whirl':
            for (let k = 0; k < 3; k++) {
              ctx.beginPath();
              ctx.arc(z.x, z.y, r * (0.55 + k * 0.2), t * 12 + k * 2, t * 12 + k * 2 + 1.6);
              ctx.lineWidth = 4;
              ctx.strokeStyle = ha(z.color, 0.75 - k * 0.2);
              ctx.stroke();
            }
            break;
          case 'void': {
            // Fläche fast durchsichtig (Beute und Boden bleiben sichtbar), Wirkradius als klarer Rand
            ctx.beginPath();
            ctx.arc(z.x, z.y, r, 0, TAU);
            ctx.fillStyle = `rgba(2, 14, 18, ${0.16 + 0.03 * Math.sin(t * 6)})`;
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = ha(z.color, 0.9);
            ctx.stroke();
            for (let k = 0; k < 4; k++) {
              ctx.beginPath();
              ctx.arc(z.x, z.y, r * (0.3 + k * 0.17), -t * 4 + k, -t * 4 + k + 2.2);
              ctx.lineWidth = 3;
              ctx.strokeStyle = ha(k % 2 && s.core ? s.core : z.color, 0.8);
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(z.x, z.y, 18, 0, TAU);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = s.core || z.color;
            ctx.stroke();
            break;
          }
          case 'arrows':
            ctx.beginPath();
            ctx.arc(z.x, z.y, r, 0, TAU);
            ctx.fillStyle = ha(z.color, 0.1);
            ctx.fill();
            ctx.strokeStyle = ha(z.color, 0.9);
            ctx.lineWidth = 2;
            ctx.stroke(); // Wirkradius als klarer Rand (0.7 F4)
            // Pfeile: feste Plätze je Zeitfenster statt Zufall je Bild (kein Flimmern); fallen kurz und stecken dann im Boden
            for (let pass = 0; pass < 2; pass++) {
              ctx.beginPath();
              for (let k = 0; k < RAIN_ARROWS; k++) {
                const u = t * 2.6 + k * 0.618;
                const n = Math.floor(u), f = u - n;
                const a = n * 2.399 + k * 1.7;
                const d = r * 0.94 * Math.sqrt((n * 0.7549 + k * 0.5698) % 1);
                const fall = f < 0.35 ? (1 - f / 0.35) * 60 : 0;
                const ax = z.x + Math.cos(a) * d - fall * 0.3;
                const ay = z.y + Math.sin(a) * d - fall;
                ctx.moveTo(ax - 5, ay - 16);
                ctx.lineTo(ax, ay);
                ctx.moveTo(ax - 8, ay - 14); // Federn
                ctx.lineTo(ax - 4, ay - 12.5);
                ctx.lineTo(ax - 2.5, ay - 17);
              }
              ctx.lineCap = 'round';
              ctx.lineWidth = pass ? 1.8 : 4;
              ctx.strokeStyle = pass ? '#e6f4d2' : 'rgba(14, 26, 16, 0.6)';
              ctx.stroke();
            }
            ctx.lineCap = 'butt';
            break;
          case 'curse': {
            // Fluchfeld: fast durchsichtiger Kreis mit klarem Rand und kreisenden Runen
            ctx.beginPath();
            ctx.arc(z.x, z.y, r, 0, TAU);
            ctx.fillStyle = `rgba(20, 10, 40, ${0.14 + 0.03 * Math.sin(t * 5)})`;
            ctx.fill();
            ctx.lineWidth = 5;
            ctx.strokeStyle = 'rgba(7, 4, 13, 0.4)';
            ctx.stroke();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = ha('#a98bff', 0.95);
            ctx.stroke();
            ctx.fillStyle = ha('#8f6bff', 0.85);
            for (let k = 0; k < 6; k++) {
              const a = t * 0.8 + (TAU * k) / 6;
              const rx = z.x + Math.cos(a) * r * 0.75;
              const ry = z.y + Math.sin(a) * r * 0.75;
              ctx.beginPath(); // Rauten statt Pluszeichen (0.7 F5): Plus gehört der Heilung
              ctx.moveTo(rx, ry - 7);
              ctx.lineTo(rx + 4, ry);
              ctx.lineTo(rx, ry + 7);
              ctx.lineTo(rx - 4, ry);
              ctx.closePath();
              ctx.fill();
            }
            break;
          }
          case 'net': {
            // Fangnetz: Netzmaschen über dem Gebiet
            ctx.beginPath();
            ctx.arc(z.x, z.y, r, 0, TAU);
            ctx.fillStyle = ha(z.color, 0.12);
            ctx.fill();
            ctx.save();
            ctx.clip();
            ctx.strokeStyle = ha(z.color, 0.7);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let k = -r; k <= r; k += 18) {
              ctx.moveTo(z.x + k - r, z.y - r);
              ctx.lineTo(z.x + k + r, z.y + r);
              ctx.moveTo(z.x + k + r, z.y - r);
              ctx.lineTo(z.x + k - r, z.y + r);
            }
            ctx.stroke();
            ctx.restore();
            ctx.lineWidth = 2;
            ctx.strokeStyle = ha(z.color, 0.9);
            ctx.beginPath();
            ctx.arc(z.x, z.y, r, 0, TAU);
            ctx.stroke();
            break;
          }
          case 'moon': {
            // Mondbann: blasser Mondlichtkreis (durchsichtig, unter den Gegnern), klarer Rand und kreisende Sicheln.
            // Nie gestrichelt (gestrichelter Ring = Verbündete, Stilblatt 11.2); verblasst zum Ende
            const K = G.drawKit;
            const fade = s.ticks > 0 ? Math.min(1, z.ticksLeft / s.ticks + 0.3) : 1;
            K.circlePath(ctx, z.x, z.y, r);
            ctx.fillStyle = K.rgba(z.color, (0.1 + 0.03 * Math.sin(t * 3)) * fade);
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = K.rgba(z.color, 0.85 * fade);
            ctx.stroke();
            K.ring(ctx, z.x, z.y, r - 7, '#ffffff', 0.3 * fade, 1.5);
            ctx.fillStyle = K.rgba('#eef2ff', 0.8 * fade);
            for (let k = 0; k < 5; k++) {
              const a = t * 0.9 + (TAU * k) / 5;
              K.crescentPath(ctx, z.x + Math.cos(a) * r * 0.72, z.y + Math.sin(a) * r * 0.72, 7, a + Math.PI / 2);
              ctx.fill();
            }
            ctx.fillStyle = K.rgba('#eef2ff', 0.4 * fade);
            K.crescentPath(ctx, z.x, z.y, 17, -0.6);
            ctx.fill();
            break;
          }
          case 'foxTrail': {
            // Fuchsfährte: schwacher Schein (viele Stücke überlappen) + Pfotenabdruck aus Fuchsfeuer, verblasst bis zum Ende
            const fade = s.ticks > 0 ? z.ticksLeft / s.ticks : 0;
            ctx.beginPath();
            ctx.arc(z.x, z.y, r * (0.7 + 0.3 * fade), 0, TAU);
            ctx.fillStyle = ha(z.color, 0.02 + 0.05 * fade);
            ctx.fill();
            ctx.fillStyle = ha('#dffbff', 0.25 + 0.6 * fade);
            ctx.beginPath();
            ctx.arc(z.x, z.y + 2, 4.2, 0, TAU);
            ctx.moveTo(z.x - 3.3, z.y - 4.5);
            ctx.arc(z.x - 5.2, z.y - 4.5, 1.9, 0, TAU);
            ctx.moveTo(z.x + 1.9, z.y - 7);
            ctx.arc(z.x, z.y - 7, 1.9, 0, TAU);
            ctx.moveTo(z.x + 7.1, z.y - 4.5);
            ctx.arc(z.x + 5.2, z.y - 4.5, 1.9, 0, TAU);
            ctx.fill();
            break;
          }
          case 'fire': {
            if (!(G.drawKit && G.drawKit.elementLookId('fire') === 'mageFire')) { // andere Klassen: Fläche wie bisher
              ctx.beginPath();
              ctx.arc(z.x, z.y, r, 0, TAU);
              ctx.fillStyle = ha(z.color, 0.15);
              ctx.fill();
              break;
            }
            // Feuerfläche des Magiers (0.7 F2): blasse Fläche, klarer Rand mit dunkler Außenlinie, wenige flackernde Flammenzungen
            ctx.beginPath();
            ctx.arc(z.x, z.y, r, 0, TAU);
            ctx.fillStyle = ha(z.color, 0.1);
            ctx.fill();
            const MF = G.effectData && G.effectData.mageFx;
            if (MF) {
              ctx.lineWidth = 3;
              ctx.strokeStyle = MF.zoneEdge;
              ctx.stroke();
            }
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = ha(z.color, 0.7);
            ctx.stroke();
            const n = r > 60 ? 7 : 4;
            for (let k = 0; k < n; k++) {
              const a = (TAU * k) / n + i * 0.7;
              const d = r * (0.3 + 0.4 * ((k * 37 + i * 11) % 10) / 10);
              const fx = z.x + Math.cos(a) * d;
              const fy = z.y + Math.sin(a) * d;
              const fl = 0.6 + 0.4 * Math.sin(t * 9 + k * 1.7);
              ctx.beginPath();
              ctx.moveTo(fx - 3, fy);
              ctx.quadraticCurveTo(fx, fy - 11 * fl, fx + 3, fy);
              ctx.closePath();
              ctx.fillStyle = ha(z.color, 0.55);
              ctx.fill();
              if (MF) {
                ctx.fillStyle = ha(MF.center, 0.6);
                ctx.fillRect(fx - 1, fy - 4 * fl, 2, 3);
              }
            }
            break;
          }
          default:
            ctx.beginPath();
            ctx.arc(z.x, z.y, r, 0, TAU);
            ctx.fillStyle = ha(z.color, 0.15);
            ctx.fill();
        }
      }
      this._renderGroundFx(ctx);
    }

    // Jagdmond: nachtblauer Schleier und großer, blasser Mond oben im Bild – unter Gegnern, Vorwarnungen und Beute-Text
    // eclipse (Mondfinsternis): dunklerer Himmel, eine dunkle Scheibe schiebt sich vor den Mond, goldener Lichtkranz
    _renderMoon(ctx, b, x, y, w, h, eclipse) {
      const k = Math.min(1, (b.stats.duration - b.remaining) / 0.6, b.remaining / 0.5);
      if (k <= 0) return;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.fillStyle = eclipse ? 'rgba(8, 10, 34, 0.38)' : 'rgba(14, 24, 70, 0.3)';
      ctx.fillRect(x, y, w, h);
      const r = Math.min(150, Math.min(w, h) * 0.2);
      const mx = x + w * 0.5;
      const my = y + h * 0.2 + (1 - k) * 60;
      if (eclipse) {
        // kleiner und durchsichtig: Gegner unter der Scheibe bleiben lesbar (art-director/Bildprüfung C Teil 4b)
        const er = r * 0.6;
        ctx.beginPath();
        ctx.arc(mx, my - r * 0.3, er * 1.3, 0, TAU);
        ctx.fillStyle = 'rgba(224, 176, 74, 0.08)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mx, my - r * 0.3, er * 1.05, 0, TAU);
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(224, 176, 74, 0.6)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(mx, my - r * 0.3, er, 0, TAU);
        ctx.fillStyle = 'rgba(6, 8, 22, 0.32)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(201, 212, 255, 0.45)';
        ctx.stroke();
        ctx.restore();
        return;
      }
      ctx.beginPath();
      ctx.arc(mx, my, r * 1.35, 0, TAU);
      ctx.fillStyle = 'rgba(201, 220, 255, 0.07)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, TAU);
      ctx.fillStyle = 'rgba(223, 233, 255, 0.2)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(223, 233, 255, 0.5)';
      ctx.stroke();
      ctx.fillStyle = 'rgba(120, 140, 190, 0.16)';
      ctx.beginPath();
      ctx.arc(mx - r * 0.35, my - r * 0.2, r * 0.22, 0, TAU);
      ctx.moveTo(mx + r * 0.6, my + r * 0.3);
      ctx.arc(mx + r * 0.3, my + r * 0.3, r * 0.3, 0, TAU);
      ctx.moveTo(mx + r * 0.38, my - r * 0.45);
      ctx.arc(mx + r * 0.25, my - r * 0.45, r * 0.13, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Kriegsbanner: Boden golden/stahlgrau und fast durchsichtig, Rot nur im Stoff (darf nie wie eine Gegner-Vorwarnung aussehen)
    _renderBanner(ctx, f, t) {
      const r = f.stats.radius;
      const k = Math.min(1, f.age / 0.25); // Banner fährt in den Boden
      const last = f.remaining < 2 ? 0.55 + 0.45 * Math.sin(t * 12) : 1; // letzte 2 s: Rand blinkt
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, TAU);
      ctx.fillStyle = 'rgba(154, 164, 178, 0.1)';
      ctx.fill();
      const BN = G.artStyle.warrior.fx; // 0.7 F3: Stahl/Weiß mit dunklem Saum statt Gold (Gold = Legendär)
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = G.drawKit.rgba(BN.edge, 0.6 * last);
      ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = G.drawKit.rgba(BN.core, 0.9 * last);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 0.9, 0, TAU);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(190, 200, 214, 0.5)';
      ctx.stroke();
      // kreisende Runen zwischen den beiden Ringen
      ctx.strokeStyle = BN.steel;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = t * 0.25 + (TAU * i) / 12;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const x = f.x + c * r * 0.95;
        const y = f.y + s * r * 0.95;
        ctx.moveTo(x - c * 6, y - s * 6);
        ctx.lineTo(x + c * 6, y + s * 6);
        ctx.moveTo(x - s * 4, y + c * 4);
        ctx.lineTo(x + (i % 2 ? c * 6 : s * 4), y + (i % 2 ? s * 6 : -c * 4));
      }
      ctx.stroke();
      // Stange und wehender Stoff (leicht durchsichtig, damit Beute und Gegner dahinter erkennbar bleiben)
      const lift = (1 - k) * 160;
      const top = f.y - 118 - lift;
      ctx.save();
      ctx.globalAlpha = 0.85 * k;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + 2, 16, 6, 0, 0, TAU);
      ctx.fill();
      ctx.lineCap = 'round';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#4a525e';
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - lift);
      ctx.lineTo(f.x, top);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#9aa4b2';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(f.x + 2, top + 6);
      for (let i = 1; i <= 6; i++) ctx.lineTo(f.x + 2 + i * 10, top + 6 + Math.sin(t * 5 + i * 0.8) * i * 0.9);
      ctx.lineTo(f.x + 48, top + 32 + Math.sin(t * 5 + 4) * 4);
      for (let i = 6; i >= 1; i--) ctx.lineTo(f.x + 2 + i * 10, top + 58 + Math.sin(t * 5 + i * 0.8) * i * 0.9);
      ctx.lineTo(f.x + 2, top + 58);
      ctx.closePath();
      ctx.fillStyle = BN.bannerCloth;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#c4ccd4';
      ctx.stroke();
      // helles Schwert-Zeichen auf dem Stoff
      const ex = f.x + 24;
      const ey = top + 32 + Math.sin(t * 5 + 1.8) * 2;
      ctx.strokeStyle = BN.core;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex, ey - 15);
      ctx.lineTo(ex, ey + 15);
      ctx.moveTo(ex - 8, ey + 6);
      ctx.lineTo(ex + 8, ey + 6);
      ctx.stroke();
      // Spitze
      ctx.fillStyle = BN.plate;
      ctx.beginPath();
      ctx.moveTo(f.x, top - 16);
      ctx.lineTo(f.x + 6, top);
      ctx.lineTo(f.x - 6, top);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Schockwellen von Feldern und Lichtsäulen: unter Gegnern und Vorwarnungen, durchsichtig
    _renderGroundFx(ctx) {
      const ha = G.enemyVisuals.hexAlpha;
      const fx = this.fx.active;
      for (let i = 0; i < fx.length; i++) {
        const f = fx[i];
        const k = f.time / f.duration;
        if (f.kind === 'groundRing') {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * (0.25 + 0.75 * k), 0, TAU);
          ctx.lineWidth = 2 + 6 * (1 - k);
          ctx.strokeStyle = ha(f.color, 0.8 * (1 - k));
          ctx.stroke();
        } else if (f.kind === 'holyPillar' && G.paladinLook) { // Paladin (0.9 P3): weiche Lichtsäule ohne Stufen, Farbe je Weg (paladinLook.drawPillar)
          G.paladinLook.drawPillar(ctx, f.x, f.y, f.radius, k);
        } else if (f.kind === 'holyPillar') { // ohne paladinLook (Testseiten): Lichtsäule in 3 Stufen
          const w = f.radius * (1 - 0.5 * k), a = 1 - k;
          for (let s = 0; s < 3; s++) {
            const m = s === 0 ? 1 : s === 1 ? 0.6 : 0.25, y0 = f.y - 90 * (s + 1);
            ctx.fillStyle = ha(f.color, 0.28 * a * m); ctx.fillRect(f.x - w, y0, w * 2, 90);
            ctx.fillStyle = ha('#ffffff', 0.5 * a * m); ctx.fillRect(f.x - w * 0.25, y0, w * 0.5, 90);
          }
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, w * 1.4, w * 0.6, 0, 0, TAU);
          ctx.lineWidth = 2;
          ctx.strokeStyle = ha(f.color, 0.9 * a);
          ctx.stroke();
        } else if (f.kind === 'pillar') {
          const w = f.radius * (1 - 0.5 * k);
          ctx.fillStyle = ha(f.color, 0.28 * (1 - k));
          ctx.fillRect(f.x - w, f.y - 260, w * 2, 260);
          ctx.fillStyle = ha('#ffffff', 0.5 * (1 - k));
          ctx.fillRect(f.x - w * 0.25, f.y - 260, w * 0.5, 260);
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, w * 1.4, w * 0.6, 0, 0, TAU);
          ctx.lineWidth = 2;
          ctx.strokeStyle = ha(f.color, 0.9 * (1 - k));
          ctx.stroke();
        } else if (f.kind === 'brush') { // Pinselstrich unter den Gegnern (eigene Effekte, Stilblatt Abschnitt 13)
          G.drawKit.brushStroke(ctx, f.x, f.y, f.angle, f.radius * 0.85, f.arc, G.artStyle.feel.brush.width, k, f.color);
        } else if (f.kind === 'brushRoar') { // zwei Striche laufen nach außen
          const w = G.artStyle.feel.brush.width;
          G.drawKit.brushStroke(ctx, f.x, f.y, f.angle, f.radius * (0.45 + 0.2 * k), f.arc, w, k, f.color);
          if (k > 0.15) G.drawKit.brushStroke(ctx, f.x, f.y, f.angle, f.radius * (0.75 + 0.2 * k), f.arc * 1.1, w * 1.2, (k - 0.15) / 0.85, f.color);
        } else if (f.kind === 'brushRing') { // drei Pinselstriche laufen als Ring nach außen (Irrlichterkreis)
          const w = G.artStyle.feel.brush.width * 1.2;
          const r = f.radius * (0.3 + 0.7 * (1 - (1 - k) * (1 - k)));
          for (let j = 0; j < 3; j++) G.drawKit.brushStroke(ctx, f.x, f.y, f.angle + (j * TAU) / 3 + k * 1.2, r, TAU / 3.2, w, k, f.color);
        }
      }
    }

    // Krieger-Hiebe (0.7 F3): Schwerthieb = breiter, schwerer Bogen; Doppelschlag = schmale Bögen, die sich kreuzen (Seite = Vorzeichen von f.arc)
    _renderWarriorSlash(ctx, f, k) {
      const W = G.artStyle.warrior.fx;
      const heavy = f.kind === 'heavySlash';
      const side = f.arc < 0 ? -1 : 1;
      const half = Math.abs(f.arc) / 2;
      const sweep = Math.min(1, k * 2.2); // Bogen läuft in der ersten Hälfte mit
      const fade = heavy ? 1 - k * k : 1 - k * k * k;
      const rr = f.radius;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (heavy) { // schwere Fläche (höchstens 55 % Deckkraft) und zweiter, innerer Bogen
        const a0 = f.angle - half;
        const a1 = a0 + 2 * half * sweep;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, rr, a0, a1);
        ctx.closePath();
        ctx.globalAlpha = fade;
        ctx.fillStyle = W.fill;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(f.x, f.y, rr, a0, a1);
        this._slashStroke(ctx, W, W.heavyWidth, fade);
        ctx.beginPath();
        ctx.arc(f.x, f.y, rr * 0.72, a0, a1);
        ctx.globalAlpha = 0.55 * fade;
        ctx.lineWidth = W.heavyWidth * 0.45;
        ctx.strokeStyle = W.steel;
        ctx.stroke();
      } else { // Doppelschlag: von innen (eine Seite) nach außen (andere Seite) – gespiegelt kreuzen sich die beiden Schläge zum X
        const n = 14;
        const m = Math.max(1, Math.round(n * sweep));
        ctx.beginPath();
        for (let j = 0; j <= m; j++) {
          const u = j / n;
          const a = f.angle + side * half * (2 * u - 1);
          const d = rr * (W.crossIn + (1 - W.crossIn) * u) * (1 + W.crossBulge * Math.sin(u * Math.PI));
          const x = f.x + Math.cos(a) * d;
          const y = f.y + Math.sin(a) * d;
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        this._slashStroke(ctx, W, W.crossWidth, fade);
      }
      ctx.restore();
    }
    _renderThorn(ctx, f, k) {
      const C = G.artStyle.beastmaster.colors;
      const a0 = f.angle - f.arc / 2;
      const a1 = a0 + f.arc * Math.min(1, k * 1.8); // Ranke wandert durch den Bogen
      const ha = G.enemyVisuals.hexAlpha;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.radius, a0, a1);
      ctx.closePath();
      ctx.fillStyle = ha(f.color, 0.16 * (1 - k));
      ctx.fill();
      ctx.save();
      ctx.globalAlpha *= 1 - k * k;
      ctx.translate(f.x, f.y);
      ctx.rotate(a1);
      ctx.lineCap = 'round';
      const len = f.radius - 3, wave = 9 * (1 - k);
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.bezierCurveTo(len * 0.4, -wave, len * 0.7, wave, len, 0);
        for (let i = 1; i <= 7; i++) { // Dornen abwechselnd oben und unten
          const x = 16 + ((len - 16) * i) / 7.6, s = i % 2 ? 1 : -1;
          ctx.moveTo(x, 0);
          ctx.lineTo(x + 5, s * 8);
        }
        ctx.lineWidth = pass ? 3 : 6.5;
        ctx.strokeStyle = pass ? f.color : C.outline;
        ctx.stroke();
      }
      ctx.restore();
    }
    _slashStroke(ctx, W, w, fade) { // dunkler Saum (Eis), Stahl, heller Kern
      ctx.globalAlpha = 0.6 * fade;
      ctx.lineWidth = w + 5;
      ctx.strokeStyle = W.edge;
      ctx.stroke();
      ctx.globalAlpha = 0.9 * fade;
      ctx.lineWidth = w;
      ctx.strokeStyle = W.steel;
      ctx.stroke();
      ctx.globalAlpha = fade;
      ctx.lineWidth = Math.max(1.2, w * 0.35);
      ctx.strokeStyle = W.core;
      ctx.stroke();
    }

    // Schildwall (0.7 F3): Ring aus kreisenden Schildplatten statt einfachem Kreis
    _renderShieldRing(ctx, x, y, r, t, b) {
      const W = G.artStyle.warrior.fx;
      const R = r + W.shieldGap;
      const k = Math.min(1, (b.stats.duration - b.remaining) / 0.25, b.remaining / 0.4); // ein- und ausblenden
      ctx.save();
      ctx.globalAlpha = 0.55 * k;
      ctx.beginPath();
      ctx.arc(x, y, R, 0, TAU);
      ctx.lineWidth = 4;
      ctx.strokeStyle = W.edge;
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = W.core;
      ctx.stroke();
      ctx.globalAlpha = k;
      ctx.lineJoin = 'round';
      const n = W.shieldPlates;
      for (let i = 0; i < n; i++) {
        const a = t * W.shieldHz * TAU + (i / n) * TAU;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const px = x + c * R;
        const py = y + s * R;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(-3, -6);
        ctx.lineTo(3, -6);
        ctx.quadraticCurveTo(6, 0, 3, 6);
        ctx.lineTo(-3, 6);
        ctx.quadraticCurveTo(-1, 0, -3, -6);
        ctx.closePath();
        ctx.fillStyle = W.plate;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = W.edge;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(1, -4);
        ctx.lineTo(1, 4);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = W.plateLo;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    renderTop(ctx) {
      const p = this.player;
      const ha = G.enemyVisuals.hexAlpha;
      const t = performance.now() / 1000;

      // Stärkungen als Aura
      for (let i = 0; i < this.buffs.length; i++) {
        const b = this.buffs[i];
        if (b.stats.ring === 'shield') { this._renderShieldRing(ctx, p.x, p.y - p.renderLift, p.radius, t, b); continue; }
        if (b.stats.ring === 'vow' && G.paladinLook) { // Gelöbnis (Paladin, 0.9 P3): eigene Schutzkuppel, Rand = verbleibender Schild
          const k = Math.min(1, (b.stats.duration - b.remaining) / 0.25, b.remaining / 0.4);
          const full = p.maxHp * (b.stats.shieldPct || 0.2);
          G.paladinLook.drawVow(ctx, p.x, p.y - p.renderLift, p.radius, t, k, full > 0 ? p.shield / full : 0);
          continue;
        }
        if (b.stats.ring === 'thin') { // Berserkerwut (0.7 F3): dünn und weiß statt Rot (Rot gehört den Gegnern)
          const W = G.artStyle.warrior.fx;
          ctx.beginPath();
          ctx.arc(p.x, p.y - p.renderLift, p.radius + 10 + i * 5 + Math.sin(t * 6) * 2, 0, TAU);
          ctx.lineWidth = W.thinWidth + 2;
          ctx.strokeStyle = W.edge;
          ctx.stroke();
          ctx.lineWidth = W.thinWidth;
          ctx.strokeStyle = W.thin;
          ctx.stroke();
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y - p.renderLift, p.radius + 10 + i * 5 + Math.sin(t * 6) * 2, 0, TAU);
        ctx.lineWidth = 3;
        ctx.strokeStyle = ha(b.color, 0.8);
        ctx.stroke();
      }

      // Himmelsurteil (Paladin): Sonne über der Figur, solange es läuft (Sonnenfinsternis: schwarze Sonne)
      if (this.verdict && G.paladinLook && p.classDef && p.classDef.faith) G.paladinLook.drawVerdictSun(ctx, p.x, p.y - 150, t, this.verdict.wavesLeft / Math.max(1, this.verdict.stats.waves));
      // Strahl der Gnade (Paladin, 0.9 P3): aus der Waffe, Farben je Weg
      if (this.beam && G.paladinLook && p.classDef && p.classDef.faith) {
        const s = this.beam.stats;
        const st = G.paladinLook.beamStart(p.x, p.y, p.radius, p.aimAngle, this._point);
        G.paladinLook.drawBeam(ctx, st.x, st.y, p.x + Math.cos(p.aimAngle) * s.length, p.y + Math.sin(p.aimAngle) * s.length, s.width, t);
      } else if (this.beam) {
        const s = this.beam.stats;
        const x2 = p.x + Math.cos(p.aimAngle) * s.length;
        const y2 = p.y + Math.sin(p.aimAngle) * s.length;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(x2, y2);
        const MF = G.effectData && G.effectData.mageFx;
        if (MF) {
          ctx.lineWidth = s.width + 5; // dunkle Kontur (0.7 F2): auf hellem Boden lesbar
          ctx.strokeStyle = MF.beamEdge;
          ctx.stroke();
        }
        ctx.lineWidth = s.width;
        ctx.strokeStyle = ha(this.beam.color, 0.35);
        ctx.stroke();
        if (s.core) { // zweite Farbe um den hellen Kern (Arkaner Strahl: Gold)
          ctx.lineWidth = s.width * 0.55;
          ctx.strokeStyle = s.core;
          ctx.stroke();
        }
        ctx.lineWidth = s.width * (s.core ? 0.22 : 0.35);
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        // drei helle Lichtpunkte wandern den Strahl entlang (zeigen die Richtung)
        const gw = Math.max(2, s.width * 0.3);
        if (MF) ctx.fillStyle = MF.beamGlint;
        for (let j = 0; MF && j < 3; j++) {
          const u = (t * 1.6 + j / 3) % 1;
          ctx.fillRect(p.x + (x2 - p.x) * u - gw / 2, p.y + (y2 - p.y) * u - gw / 2, gw, gw);
        }
      }

      const fx = this.fx.active;
      for (let i = 0; i < fx.length; i++) {
        const f = fx[i];
        if (f.kind === 'groundRing' || f.kind === 'pillar' || f.kind === 'holyPillar' || f.kind === 'brush' || f.kind === 'brushRoar' || f.kind === 'brushRing') continue; // schon in renderGround
        const k = f.time / f.duration;
        ctx.globalAlpha = 1 - k;
        if (f.kind === 'flameRing') {
          G.drawKit.impact(ctx, 'flame', f.x, f.y, f.radius, k, f.color);
        } else if (f.kind === 'shardRing') {
          // Eisnova (0.7 F2): runder Kranz aus Eissplittern, Spitzen nach außen, dunkle Kontur, kaum Fläche
          const mf = G.effectData.mageFx;
          const e = 1 - (1 - k) * (1 - k);
          const rr = f.radius * (0.3 + 0.7 * e);
          ctx.beginPath();
          ctx.arc(f.x, f.y, rr, 0, TAU);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = ha(f.color, 0.5);
          ctx.stroke();
          ctx.beginPath();
          for (let j = 0; j < 18; j++) {
            const a = (TAU * j) / 18 + (j % 2) * 0.08;
            const len = j % 2 ? 9 : 14;
            const ca = Math.cos(a), sa = Math.sin(a);
            const bx = f.x + ca * (rr - 4), by = f.y + sa * (rr - 4);
            ctx.moveTo(f.x + ca * (rr + len), f.y + sa * (rr + len));
            ctx.lineTo(bx - sa * 3.5, by + ca * 3.5);
            ctx.lineTo(bx + sa * 3.5, by - ca * 3.5);
            ctx.closePath();
          }
          ctx.fillStyle = mf.shard;
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = mf.shardEdge;
          ctx.stroke();
        } else if (f.kind === 'ring') {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * (0.3 + 0.7 * k), 0, TAU);
          ctx.fillStyle = ha(f.color, 0.25);
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = f.color;
          ctx.stroke();
        } else if (f.kind === 'forceWave' || f.kind === 'soundWave') { // 0.7 F5/F6: Kraftstoß (Keilstriche) bzw. Schallwellen (drei Ringe)
          const rr = f.radius * (0.3 + 0.7 * Math.min(1, k * 1.35));
          const rings = f.kind === 'soundWave' ? 3 : 1;
          ctx.beginPath();
          ctx.arc(f.x, f.y, rr, 0, TAU);
          ctx.fillStyle = ha(f.color, 0.08 * (1 - k));
          ctx.fill();
          for (let pass = 0; pass < 2; pass++) {
            ctx.beginPath();
            for (let j = 0; j < rings; j++) {
              const r2 = rr * (1 - j * 0.2);
              ctx.moveTo(f.x + r2, f.y);
              ctx.arc(f.x, f.y, r2, 0, TAU);
            }
            if (rings === 1) {
              for (let j = 0; j < 10; j++) {
                const a = (TAU * j) / 10 + 0.2;
                ctx.moveTo(f.x + Math.cos(a) * rr * 0.6, f.y + Math.sin(a) * rr * 0.6);
                ctx.lineTo(f.x + Math.cos(a) * rr * 0.93, f.y + Math.sin(a) * rr * 0.93);
              }
            }
            ctx.lineWidth = pass ? 3 : 6.5;
            ctx.strokeStyle = pass ? ha(f.color, 1 - k * k) : 'rgba(7, 4, 13, 0.35)';
            ctx.stroke();
          }
        } else if (f.kind === 'heavySlash' || f.kind === 'crossSlash') {
          this._renderWarriorSlash(ctx, f, k);
        } else if (f.kind === 'thorn') { // Dornenpeitsche (0.7 F6): Ranke mit Dornen fegt durch den Bogen
          this._renderThorn(ctx, f, k);
        } else if (f.kind === 'scythe') { // Schattensense (0.7 F5): dunkle Sichelfläche mit hellem Schwung bis zur vollen Reichweite
          const a0 = f.angle - f.arc / 2;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, a0, a0 + f.arc * Math.min(1, k * 2.2));
          ctx.arc(f.x, f.y, f.radius * 0.55, a0 + f.arc * Math.min(1, k * 2.2), a0, true);
          ctx.closePath();
          ctx.fillStyle = ha('#1a0f33', 0.45 * (1 - k));
          ctx.fill();
          for (let pass = 0; pass < 2; pass++) { // dunkle Außenkontur, heller Kern
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius - 3, a0, a0 + f.arc * Math.min(1, k * 2.2));
            ctx.lineWidth = pass ? 2.2 : 9;
            ctx.strokeStyle = pass ? ha('#efe2ff', 1 - k * k) : 'rgba(7, 4, 13, 0.55)';
            ctx.globalAlpha = pass ? 1 : 1 - k;
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          G.drawKit.brushStroke(ctx, f.x, f.y, f.angle, f.radius, f.arc, G.artStyle.necromancer.scytheWidth, k, f.color);
        } else if (f.kind === 'slash') {
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.arc(f.x, f.y, f.radius, f.angle - f.arc / 2, f.angle + f.arc / 2);
          ctx.closePath();
          ctx.fillStyle = ha(f.color, 0.3);
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = f.color;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, f.angle - f.arc / 2, f.angle + f.arc / 2);
          ctx.stroke();
        } else if (f.kind === 'wave') {
          // Schockwelle im Kegel (Fuchsgebrüll): drei Bögen laufen nach außen, Fläche fast durchsichtig
          const half = f.arc / 2;
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.arc(f.x, f.y, f.radius * (0.35 + 0.65 * k), f.angle - half, f.angle + half);
          ctx.closePath();
          ctx.fillStyle = ha(f.color, 0.2 * (1 - k * 0.5));
          ctx.fill();
          for (let j = 0; j < 3; j++) {
            const rr = f.radius * Math.min(1, 0.2 + k * 0.9 + j * 0.12);
            ctx.beginPath();
            ctx.arc(f.x, f.y, rr, f.angle - half, f.angle + half);
            ctx.lineWidth = 5 - j * 1.4;
            ctx.strokeStyle = j === 0 ? '#dffbff' : f.color;
            ctx.stroke();
          }
        } else if ((f.kind === 'sunCircle' || f.kind === 'sunCircleIn') && G.paladinLook) {
          G.paladinLook.drawSunCircle(ctx, f.x, f.y, f.radius, k, f.kind === 'sunCircleIn');
        } else if (f.kind === 'darkBurst' && G.paladinLook) {
          G.paladinLook.drawDarkBurst(ctx, f.x, f.y, f.radius, k);
        } else if (f.kind === 'beamJump' && f.pointCount > 1) { // Strahl der Gnade springt („Gebrochenes Licht“): gerader Lichtstrich
          ctx.beginPath();
          ctx.moveTo(f.points[0], f.points[1]);
          ctx.lineTo(f.points[2], f.points[3]);
          ctx.lineCap = 'round';
          ctx.lineWidth = 7;
          ctx.strokeStyle = ha(G.paladinLook ? G.paladinLook.fx().under : '#1d5aa3', 0.55);
          ctx.stroke();
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = f.color;
          ctx.stroke();
          ctx.lineCap = 'butt';
        } else if (f.kind === 'chain' && f.pointCount > 1) {
          ctx.lineWidth = 3;
          ctx.strokeStyle = f.color;
          ctx.beginPath();
          ctx.moveTo(f.points[0], f.points[1]);
          for (let j = 1; j < f.pointCount; j++) {
            const ax = f.points[(j - 1) * 2];
            const ay = f.points[(j - 1) * 2 + 1];
            const bx = f.points[j * 2];
            const by = f.points[j * 2 + 1];
            // Zickzack zwischen zwei Punkten
            for (let s = 1; s <= 4; s++) {
              const u = s / 4;
              const jitter = s < 4 ? (Math.random() - 0.5) * 18 : 0;
              ctx.lineTo(ax + (bx - ax) * u + jitter, ay + (by - ay) * u + jitter);
            }
          }
          if (G.effectData && G.effectData.mageFx) { // dunkle Kontur (0.7 F2), danach Farbe und weißer Kern auf demselben Pfad
            ctx.lineWidth = 6;
            ctx.strokeStyle = G.effectData.mageFx.chainEdge;
            ctx.stroke();
          }
          ctx.lineWidth = 3;
          ctx.strokeStyle = f.color;
          ctx.stroke();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          // Verzweigungen: kurze Seitenäste an jedem Sprung
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = f.color;
          ctx.beginPath();
          for (let j = 1; j < f.pointCount; j++) {
            const ax = f.points[(j - 1) * 2];
            const ay = f.points[(j - 1) * 2 + 1];
            const bx = f.points[j * 2];
            const by = f.points[j * 2 + 1];
            const mx = (ax + bx) / 2;
            const my = (ay + by) / 2;
            for (let b = 0; b < 2; b++) {
              const a = Math.atan2(by - ay, bx - ax) + (b ? 0.9 : -0.9) + (Math.random() - 0.5) * 0.6;
              const len = 14 + Math.random() * 18;
              ctx.moveTo(mx, my);
              const kx = mx + Math.cos(a) * len * 0.5 + (Math.random() - 0.5) * 8;
              const ky = my + Math.sin(a) * len * 0.5 + (Math.random() - 0.5) * 8;
              ctx.lineTo(kx, ky);
              ctx.lineTo(mx + Math.cos(a) * len, my + Math.sin(a) * len);
            }
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  G.AbilitySystem = AbilitySystem;
})();
