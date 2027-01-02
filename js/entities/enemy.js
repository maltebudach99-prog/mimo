// Gegner-Instanz. Wird nur über den Pool im EnemySystem erzeugt und per spawn() neu belegt.
// Erfüllt die Ziel-Schnittstelle des CombatSystems: x, y, radius, isAlive(), takeDamage(amount).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const MAX_ACTIONS = 8;
  const MAX_SPOTS = 8; // höchstens so viele Blitzstäbe/Wirbel je Aktion
  let nextSerial = 1;
  const NO_ABILITIES = Object.freeze([]); // Fußvolk (0.6.1): nur Nahangriff

  class Enemy {
    constructor() {
      this.cooldowns = new Float32Array(MAX_ACTIONS); // pro Aktion (attack = 0, abilities = 1…)
      this.spots = new Float32Array(2 * MAX_SPOTS);   // Orte von Blitzstäben/Wirbeln, beim Ausholen festgelegt (seit 0.4)
      this.spotCount = 0;
      this.def = null;
      this.alive = false;
      this.markTaken = 1;
      this.markDealt = 1;
      this.hpGuard = 0;
      this.takenMult = 1; // eigene Turm-Bosse (0.6 T4): Faktor auf erlittenen Schaden (Flug, Betäubungsfenster, Phase) – setzt bossKit
      this.bk = null;     // Zustand des Boss-Kits (nur behavior scripted)
      // Entfesselt (seit 0.5): feste Arrays, damit beim Würfeln nichts angelegt wird (js/systems/affixes.js)
      this.affixIds = [null, null];
      this.affixSymbols = [null, null];
      this.affixCount = 0;
      this.group = null; // Monstergruppe (0.8 W1, setzt enemySystem.spawnEnemy; Beschworene erben sie)
      this.dungeonRec = null; // Dungeon (0.10 D2e): Eintrag des Raums (G.DungeonRoster), sonst null
      this.flowX = 0;
      this.flowY = 0;
      // Hindernisse (0.6 T2, js/systems/obstacles.js): Umleitungsseite, Zeit ohne Fortschritt, Durchlass-Zeit nach dem Hängenbleiben
      this.obsSide = 0;
      this.obsLast = -1;  // Hindernis, zu dem obsSide gehört
      this.obsHit = false; // in diesem Tick umgeleitet
      this.obsStuck = 0;
      this.cutTime = 0;  // Wege-Sicherung (T3 Teil 3): s außerhalb der erreichbaren Fläche bzw. ohne Sichtlinie am Ende der Ebene
      this.hideTime = 0;
      this.hitVer = -1;  // feste Gegner: Kartenstand (obstacles.reachVersion), für den die Treffbarkeit zuletzt geprüft wurde
      this.obsGhost = 0;
      this.obsFree = 0;  // Sekunden ohne Kontakt (decaySide)
      this.moveWant = 0;
      this.obsBest = Infinity; // kleinster Abstand zum Ziel seit Beginn der Umleitung
      this._obsX = 0; // Position vor dem Tick (Fortschrittsmessung)
      this._obsY = 0;
    }

    // scaling: { hpMult, damageMult, rewardMult }
    spawn(def, x, y, scaling, options) {
      this.def = def;
      this.serial = nextSerial++;
      this.dungeonRec = null; // Dungeon (0.10 D2e): Eintrag des Raums (G.DungeonRoster), setzt der Dungeon nach dem Erzeugen
      this.flowX = this.flowY = 0; // Dungeon (0.10 D2e): geglättete Richtung im Wegeraster (0/0 = keine)
      this.x = this.prevX = x;
      this.y = this.prevY = y;
      this.radius = def.radius;
      // Fußvolk im Turm (0.6.1): weniger Leben (hpFactor), ohne Fähigkeiten (plain), keine Kill-Effekte/kein Lebensraub (fodder)
      this.fodder = !!(options && options.fodder);
      this.maxHp = Math.max(1, Math.round(def.hp * scaling.hpMult * (options && options.hpFactor ? options.hpFactor : 1)));
      this.hp = this.maxHp;
      this.damage = def.damage * scaling.damageMult * (options && options.dmgFactor ? options.dmgFactor : 1); // Fußvolk (0.6.1): weniger Schaden
      // Tempo pro Welle (Patch 0.3.2): höchstens bis zum Deckel, schnelle Gegner werden nie langsamer
      this.speed = scaling.speedMult ? Math.max(def.speed, Math.min(def.speed * scaling.speedMult, scaling.speedCap || Infinity)) : def.speed;
      this.scaling = scaling;
      this.alive = true;
      this.noReward = false;
      this.summoned = !!(options && options.summoned);
      this.ownerSerial = options && options.ownerSerial ? options.ownerSerial : 0;
      this.sparkOf = 0; // Seelenfunke: Kennung seines Knochenkönigs (0.7 WB5, bossMorvath.js) – bei jedem Spawn neu (Pool)
      // Turm (0.6): geliehener Boss/Mini-Boss (keine Trophäe, kein Boss-Erstsieg) und Überzeit-Stufen – bei jedem Spawn neu (Pool)
      this.borrowed = !!(options && options.borrowed);
      this.encounter = 1; // Begegnung mit diesem Boss im Lauf (enemySystem.spawnEnemy setzt sie, 0.7 WB0)
      this.towerRage = 0;
      this.rageSpeed = 0;
      this.rageDamage = 0;

      this.facing = 0;
      this.animTime = Math.random() * 10;
      this.flash = 0;
      this.knockX = 0;   // Rückschlag-Geschwindigkeit (klingt schnell ab)
      this.knockY = 0;
      this.spawnAge = 0; // für die Erscheinen-Animation
      this.strafeDir = Math.random() < 0.5 ? -1 : 1;
      this.strafeTimer = 1 + Math.random() * 2;
      this.obsSide = 0; // Pool: nie den Hindernis-Zustand des vorigen Gegners übernehmen
      this.obsLast = -1;
      this.obsHit = false;
      this.obsStuck = 0;
      this.cutTime = 0;
      this.hideTime = 0;
      this.hitVer = -1;
      this.obsGhost = 0;
      this.obsFree = 0;
      this.moveWant = 0;
      this.obsBest = Infinity;
      this._obsX = x; // Taktbeginn (enemySystem._keepOffTrench): neu Erschienene nie an die Stelle des vorigen Gegners setzen
      this._obsY = y;
      this.jumped = false; // Sprung/Blinzeln in diesem Tick
      // 0.6 T3 (Turm-Gegner): Spur, Tempo-Aura, Schale, Blasenschild, Sprung
      this.trailTimer = def.trail ? def.trail.every * Math.random() : 0;
      this.auraSpeed = 1;    // Faktor einer Tempo-Aura in Reichweite (enemySystem._applyAuras)
      this.shellTime = 0;    // in der Schale: erlittener Schaden × def.shellFactor (absorb)
      this.bubbleTime = 0;   // Blasenschild (Quallenschirm): Restzeit, danach verfällt der Schild
      this.bubbleLook = null; // Aussehen des Blasenschilds (T3 Teil 3: Seraphkugel aegis = Waben), null = Quallenschirm
      this.cycleIdx = 0;     // Element-Wechsel (Wechselbalg, T3 Teil 3): aktuelles Element = nächster Angriff
      this.elemPending = null; 
      this.swapSerial = 0;   // Platztausch (Risswandler): Partner
      this.affixInnate = 0;  // eingebaute Eigenschaften (Verderbter): zählen nicht als „Entfesselt“ (Name, Belohnung, Quests)
      this.stealthK = def.stealth ? 0 : 1; // Tarnung N3 (0.6 T3 Teil 2): 0 = getarnt (nur Kontur), 1 = voll sichtbar
      this.burstLaid = false; // Kristall (Kristallmutter): Platz-Warnung schon gelegt
      this.leapX0 = x;       // Sprung: Absprungpunkt (Ziel = aimX/aimY, beim Ausholen festgelegt)
      this.leapY0 = y;
      this.eliteLock = 0;    // Turm-Elite (0.6 T4 A3, def.elite): Sperre nach jedem Manöver (E1)
      this.tiredTime = 0;    // Turm-Elite: erschöpft nach dem schweren Manöver (E2, Schaden × def.elite.taken über takenMult)
      this.coverTime = 0;    // eigener Deckungsblock steht noch s (Brandhüter: Korb abgeworfen, T4 A3 – nur Zeichnung)

      // Zustandsautomat: move | windup | charge | channel | recover | phase (Phasenwechsel)
      this.state = 'move';
      this.stateTime = 0;
      this.stateDuration = 0;
      this.action = null;
      this.chargeDirX = 0;
      this.chargeDirY = 0;
      this.chargeHit = false;
      this.aimX = 0;     // Mitte der Blitzlinie (strikeLine), festgelegt beim Ausholen
      this.aimY = 0;
      this.aimStep = 0;  // Abstand ihrer Kreise
      this.spotCount = 0;
      this.channelTimer = 0;
      this.channelAngle = 0;
      this.channelShots = 0;

      // Startverzögerung, damit nicht alle Gegner im selben Moment angreifen
      for (let i = 0; i < MAX_ACTIONS; i++) this.cooldowns[i] = 0.5 + Math.random();

      // Boss
      // Zustände durch Spielerangriffe
      this.burnTime = 0;
      this.burnSpirit = false; // Geistbrand (türkis), nur Optik
      this.burnGold = false;   // Magier-Feuer (0.7 F2): gold-weiß statt orange, nur Optik
      this.burnDps = 0;
      this.poisonTime = 0;
      this.poisonDps = 0;
      this.bleedTime = 0;
      this.bleedDps = 0;
      this.slowTime = 0;
      this.slowFactor = 1;
      this.stunTime = 0;
      this.dotAccum = 0;
      this.dotTextTimer = 0;
      // Talente (Patch 0.2): Stapel, eingefroren, Markierungen/Flüche, Zähler pro Ziel
      this.burnStacks = 0;
      this.poisonStacks = 0;
      this.bleedStacks = 0;
      this.burnBase = 0;
      this.poisonBase = 0;
      this.bleedBase = 0;
      this.frozenTime = 0;       // Betäubung durch Eis = eingefroren
      // Verwirrung (0.5 C Teil 2, z. B. Mondbann): greift den nächsten Gegner an statt den Spieler (enemyAI.updateConfused)
      this.confuseTime = 0;
      this.confuseHit = 0;       // Schaden je Schlag gegen Gegner (schon mit dem Spielerschaden verrechnet)
      this.confuseEvery = 1;     // Sekunden zwischen den Schlägen
      this.confuseRange = 0;     // Suchweite für das nächste Opfer
      this.confuseTimer = 0;
      this.confuseSeek = 0;      // bis zur nächsten Suche
      this.confuseFoe = null;    // aktuelles Opfer (Gegner aus dem Pool)
      this.confuseFoeSerial = 0; // Seriennummer beim Anvisieren (Pool-Wiederverwendung erkennen)
      this.marks = null;        // { id: { time, taken, dealt, color } } – nur angelegt, wenn markiert
      this.markCount = 0;
      this.markTaken = 1;        // Faktor auf erlittenen Schaden (Markierungen)
      this.markDealt = 1;        // Faktor auf verursachten Schaden (Flüche)
      this.takenMult = 1;
      this.guardOff = false; // Frontschild unten (Varkalon: Phase 3, festgefahren)
      this.hpGuard = 0; // Phasenschutz der Welt-Bosse (0.7 WB8, setzt bossKit): Leben fällt nie unter diesen Wert (0 = aus)
      this.bk = null;
      this.lastHitSplash = false; // letzter Treffer war eine Explosion (Talent „Kettenreaktion“)
      this.talentCounters = null; // Zähler einzelner Talente pro Ziel (z. B. „3× verlangsamt in 4 s“)
      this.target = null;         // Ziel: Spieler oder Verbündeter (Patch 0.3, Wahl in EnemySystem.targetFor)
      this.targetGen = 0;         // Generation des Verbündeten beim Anvisieren (Pool-Wiederverwendung erkennen)
      this.retargetTimer = Math.random() * 0.5; // versetzt, damit nicht alle Gegner im selben Tick wählen

      this.patternList = def.patterns || null;
      this.abilityList = options && options.plain ? NO_ABILITIES : def.abilities; // wechselt mit den Phasen (def.phases, seit 0.4); Fußvolk: keine
      this.patternIndex = 0;
      this.patternTimer = 1.5;
      this.enraged = false;
      this.phase = 0;        // Anzahl erreichter Phasen-Schwellen
      this.invulnTime = 0;   // kurz unverwundbar beim Phasenwechsel
      this.cooldownMult = 1;
      // Entfesselt: zurücksetzen (Pool-Wiederverwendung); AffixSystem.roll belegt sie danach ggf. neu
      this.affixCount = 0;
      this.affixIds[0] = this.affixIds[1] = null;
      this.affixSymbols[0] = this.affixSymbols[1] = null;
      this.affixName = '';
      this.affixFrenzy = null; // Daten der Eigenschaft „rasend“
      this.frenzied = false;
      this.affixHeal = null;   // Daten der Eigenschaft „heilt“
      this.healTimer = 0;
      this.affixBlast = null;  // „explodiert beim Tod“
      this.affixParts = null;  // „teilt sich beim Tod“
      this.shield = 0;         // muss zuerst gebrochen werden
      this.shieldMax = 0;
      if (options && options.noReward) this.noReward = true;
    }

    isAlive() {
      return this.alive;
    }

    // shieldMult > 1: Schild bricht schneller (z. B. Fuchsgebrüll ×2), das Leben bekommt nur den Rest
    takeDamage(amount, shieldMult) {
      if (!this.alive || this.invulnTime > 0) return;
      this.hp -= this.absorb(amount, shieldMult);
      if (!(this.hpGuard > 0 && this.hp <= this.hpGuard)) this.flash = 0.1; // Phasenschutz hält: kein Trefferblitz (art-director WB8)
      if (this.hp <= 0) {
        this.hp = 0;
        this.alive = false;
      }
    }

    // Frontschild N4 (0.6 T3 Teil 2, def.frontShield { arc (Grad), factor, turn }): Treffer aus Richtung (sx, sy) innerhalb des
    // Bogens vor dem Gegner → Schaden × factor (1 = ungeschützt). Der Gegner dreht nur langsam nach (enemyAI), man kann ihn umlaufen.
    guardFactor(sx, sy) {
      const f = this.def.frontShield;
      if (!f || this.state === 'recover' || this.guardOff) return 1; // nach einer Aktion kurz offen
      return G.inFront(this.x, this.y, this.facing, sx, sy, f.arc) ? f.factor : 1; // gemeinsamer Helfer (player.js)
    }

    // Schild (Entfesselt) fängt Schaden zuerst ab; gibt den Rest zurück, der aufs Leben geht
    absorb(amount, shieldMult) {
      if (this.shellTime > 0 && amount > 0) amount *= this.def.shellFactor || 1; // Schale (Magmaschnecke, 0.6 T3): jeder Schaden, auch DoT
      if (this.takenMult !== 1 && amount > 0) amount *= this.takenMult; // eigene Turm-Bosse (bossKit): Flug ×0,2, Fenster ×1,3, Phase 3 ×1,15
      if (this.shield <= 0 || amount <= 0) return this._guarded(amount);
      const m = shieldMult > 1 ? shieldMult : 1;
      const a = Math.min(this.shield, amount * m);
      this.shield -= a;
      return this._guarded(amount - a / m);
    }

    // Phasenschutz (0.7 WB8): der Rest, der aufs Leben geht, endet beim Schutzwert – für jede Quelle (Treffer, Dauerschaden, Begleiter,
    // Verbündete), weil alles über absorb läuft
    _guarded(amount) {
      if (!(this.hpGuard > 0) || amount <= 0) return amount;
      return Math.min(amount, Math.max(0, this.hp - this.hpGuard));
    }

    // Leichter Rückschlag weg von (fromX, fromY). Bosse kaum, Ansturm gar nicht.
    knockback(fromX, fromY, force) {
      if (!this.alive || this.state === 'charge' || this.def.behavior === 'static' || this.def.fixed) return; // Blitzstäbe/feste Gegner stecken fest
      const cat = this.def.category;
      const k = cat === 'boss' ? 0.1 : cat === 'miniboss' ? 0.25 : cat === 'elite' || cat === 'strong' ? 0.5 : 1;
      const dx = this.x - fromX;
      const dy = this.y - fromY;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      this.knockX += (dx / d) * force * k;
      this.knockY += (dy / d) * force * k;
      const sp = Math.sqrt(this.knockX * this.knockX + this.knockY * this.knockY);
      const cap = Math.max(400, force); // starke Stöße (Fähigkeiten) dürfen weiter schleudern
      if (sp > cap) {
        this.knockX *= cap / sp;
        this.knockY *= cap / sp;
      }
    }

    heal(amount) {
      if (this.alive) this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    // Schaden über Zeit: stärkster Wert zählt; mit `stacks: N` stapelt er bis N-mal (dps × Stapel)
    _dot(kind, e) {
      const timeKey = kind + 'Time';
      const baseKey = kind + 'Base';
      const stackKey = kind + 'Stacks';
      const active = this[timeKey] > 0;
      this[baseKey] = active ? Math.max(this[baseKey], e.dps) : e.dps; // stärkster Grundwert
      if (e.stacks > 1) this[stackKey] = active ? Math.min(e.stacks, this[stackKey] + 1) : 1;
      else if (!active) this[stackKey] = 1;
      this[kind + 'Dps'] = this[baseKey] * this[stackKey];
      this[timeKey] = Math.max(this[timeKey], e.duration);
    }

    // Markierung/Fluch: { id, duration, taken?, dealt?, color?, max?, shape? } – erhöht erlittenen bzw. senkt verursachten
    // Schaden; mit max: stapelt sich je Anwendung bis max (Verbrauch: consumeMark)
    applyMark(m) {
      if (!this.alive) return;
      if (!this.marks) this.marks = {};
      let cur = this.marks[m.id];
      if (!cur) {
        cur = this.marks[m.id] = { time: 0, taken: 1, dealt: 1, color: '#ffd23f', stacks: 0, shape: null };
        this.markCount++;
      }
      cur.stacks = cur.time > 0 ? Math.min(m.max || 1, cur.stacks + 1) : 1;
      cur.shape = m.shape || null;
      cur.time = Math.max(cur.time, m.duration);
      cur.taken = m.taken || 1;
      cur.dealt = m.dealt || 1;
      if (m.color) cur.color = m.color;
      this._recomputeMarks();
    }

    _recomputeMarks() {
      let t = 1;
      let d = 1;
      if (this.marks) {
        for (const id in this.marks) {
          const m = this.marks[id];
          if (m.time > 0) {
            t *= m.taken;
            d *= m.dealt;
          }
        }
      }
      this.markTaken = t;
      this.markDealt = d;
    }

    // Markierung entfernen; gibt die Stapel zurück
    consumeMark(id) {
      if (!this.hasMark(id)) return 0;
      const m = this.marks[id];
      const n = m.stacks;
      m.time = 0;
      m.stacks = 0;
      this._recomputeMarks();
      return n;
    }

    hasMark(id) {
      return !!(this.marks && this.marks[id] && this.marks[id].time > 0);
    }

    // Zustand prüfen (für Talente): burn | poison | bleed | slow | stun | frozen | marked | <Markierungs-id>
    hasStatus(name) {
      switch (name) {
        case 'burn': return this.burnTime > 0;
        case 'poison': return this.poisonTime > 0;
        case 'bleed': return this.bleedTime > 0;
        case 'slow': return this.slowTime > 0;
        case 'stun': return this.stunTime > 0;
        case 'frozen': return this.frozenTime > 0 && this.stunTime > 0;
        case 'confuse': return this.confuseTime > 0;
        case 'marked': return this.markCount > 0 && (this.markTaken !== 1 || this.markDealt !== 1);
        default: return this.hasMark(name);
      }
    }

    // effects: { burn|poison|bleed: { dps, duration, stacks? }, slow: { factor, duration }, stun: { duration, freeze? },
    //            mark: { id, duration, taken?, dealt? } }; element 'ice' + Betäubung = eingefroren.
    // Bosse/Mini-Bosse: Betäubung 30 %, Verlangsamung halb so stark, angekündigte Angriffe werden nicht abgebrochen.
    applyStatus(effects, element) {
      if (!this.alive) return;
      const resistant = this.def.category === 'boss' || this.def.category === 'miniboss';
      if (effects.burn) {
        this._dot('burn', effects.burn);
        this.burnSpirit = element === 'spirit'; // Geistbrand der Geistfüchsin: türkis statt orange (nur Optik)
        this.burnGold = element === 'fire' && !!G.drawKit && G.drawKit.elementLookId('fire') === 'mageFire'; // Magier: gold-weiß (nur Optik)
      }
      if (effects.poison) this._dot('poison', effects.poison);
      if (effects.bleed) this._dot('bleed', effects.bleed);
      if (effects.slow) {
        const f = resistant ? 1 - (1 - effects.slow.factor) * 0.5 : effects.slow.factor;
        this.slowFactor = this.slowTime > 0 ? Math.min(this.slowFactor, f) : f;
        this.slowTime = Math.max(this.slowTime, effects.slow.duration);
      }
      if (effects.stun && resistant && effects.stun.bossSlow) {
        // Bosse/Mini-Bosse: verlangsamt statt betäubt (z. B. Fuchsgebrüll), Vorwarnungen laufen weiter
        const bs = effects.stun.bossSlow;
        const f = 1 - (1 - bs.factor) * 0.5;
        this.slowFactor = this.slowTime > 0 ? Math.min(this.slowFactor, f) : f;
        this.slowTime = Math.max(this.slowTime, bs.duration);
      } else if (effects.stun) {
        const d = effects.stun.duration * (resistant ? 0.3 : 1);
        if (d > this.stunTime) this.stunTime = d;
        if (effects.stun.freeze || element === 'ice') this.frozenTime = Math.max(this.frozenTime, d);
        // Betäubung bricht eine angekündigte Aktion ab (Ansturm/Kanal laufen aus) – nicht bei Bossen/Mini-Bossen,
        // sonst ließen sie sich mit häufigen kurzen Betäubungen dauerhaft unterbrechen (Patch 0.2)
        if (this.state === 'windup' && !resistant) {
          this.state = 'move';
          this.action = null;
        }
      }
      if (effects.mark) this.applyMark(effects.mark);
      if (effects.confuse) this._confuse(effects.confuse);
    }

    // Verwirrung: { duration, eliteFactor, hit, every, seekRange, bossSlow }. Bosse werden nur verlangsamt; Elite, Entfesselte
    // und Mini-Bosse bleiben kürzer verwirrt (× eliteFactor). Normale Gegner brechen eine angekündigte Aktion ab, Mini-Bosse
    // führen sie zu Ende (Vorwarnungen bleiben verlässlich) und sind erst danach verwirrt. Hindernisse (Blitzstab) nie.
    _confuse(c) {
      const cat = this.def.category;
      if (this.def.prop) return;
      if (cat === 'boss') {
        if (!c.bossSlow) return;
        const f = 1 - (1 - c.bossSlow.factor) * 0.5;
        this.slowFactor = this.slowTime > 0 ? Math.min(this.slowFactor, f) : f;
        this.slowTime = Math.max(this.slowTime, c.bossSlow.duration);
        return;
      }
      const short = cat === 'miniboss' || cat === 'elite' || this.affixCount > 0;
      const d = c.duration * (short ? (c.eliteFactor === undefined ? 0.5 : c.eliteFactor) : 1);
      if (d > this.confuseTime) this.confuseTime = d;
      this.confuseHit = Math.max(this.confuseHit, c.hit || 0);
      this.confuseEvery = c.every || 1;
      this.confuseRange = c.seekRange || 300;
      if (this.state === 'windup' && cat !== 'miniboss') {
        this.state = 'move';
        this.action = null;
      }
    }
  }

  Enemy.MAX_ACTIONS = MAX_ACTIONS;
  Enemy.MAX_SPOTS = MAX_SPOTS;
  G.Enemy = Enemy;
})();
