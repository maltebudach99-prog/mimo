// Spielfigur: Bewegung, Klasse, Zielen, Angriffe auslösen, Darstellung.
// Klassenwerte kommen aus js/data/classes.js, das Aussehen aus js/entities/classVisuals.js.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const PUSH_DECAY = 9;    // Abklingen eines Stoßes je Sekunde
  const PUSH_GUARD = 0.9;  // Sekunden Schutz vor dem nächsten Stoß

  // Liegt (sx, sy) im Bogen arcDeg (Grad, ganzer Bogen) vor einer Figur bei (cx, cy) mit Blickrichtung facing? Gemeinsamer Helfer
  // für den Frontschild der Gegner (enemy.guardFactor) und „Treffer von vorn“ des Spielers (Talentwert frontGuard, 0.9 P3).
  G.inFront = function (cx, cy, facing, sx, sy, arcDeg) {
    let d = Math.atan2(sy - cy, sx - cx) - facing;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d) * 360 <= arcDeg * Math.PI;
  };

  class Player {
    constructor(cfg, worldWidth, worldHeight) {
      this.cfg = cfg;
      this.worldWidth = worldWidth;
      this.worldHeight = worldHeight;
      this.radius = cfg.radius;
      this.x = 0;
      this.y = 0;
      this.prevX = 0;
      this.prevY = 0;

      this.classId = null;
      this.classDef = null;
      this.maxHp = 0;
      this.hp = 0;
      this.maxMana = 0;
      this.mana = 0;

      this.aimAngle = 0;        // aktuelle Blickrichtung (Bogenmaß) zur Maus
      this.attackAngle = 0;     // Richtung des letzten Angriffs (für die Animation)
      this.attackCooldown = 0;  // Sekunden bis zum nächsten möglichen Angriff
      this.attackAnim = 0;      // verbleibende Animationszeit des letzten Angriffs
      this.attackAnimTime = 0;  // ganze Animationszeit des letzten Angriffs (attackProgress)
      this.attackInterval = 0;  // Abstand der letzten Angriffe in Sekunden (nur Optik)
      this.swingSide = 1;       // Seite des letzten Hiebs (±1, wechselt je Angriff; nur Optik, Paladin 0.9 P2b)
      this._shapeCache = null;  // Grundangriff mit Trefferfläche der Waffe (attackShape), siehe getBasicAttack
      this.noManaTimer = 0;

      // Kampfzustand
      this.dead = false;
      this.hurtFlash = 0;       // rotes Aufblitzen nach Treffer
      this.poisonTime = 0;
      this.poisonDps = 0;
      this.slowTime = 0;
      this.slowFactor = 1;
      this.coldStacks = 0; // Kälte-Stapel (Eiswolf, 0.6 T3 Teil 2): groundZoneData.cold
      this.coldTime = 0;
      this.gaugeSlow = 1; // Debuff-Pegel eines Turm-Bosses (N9, 0.6 T4 B1): Tempofaktor, setzt bossKit je Takt; zurück auf 1 bei Tod/Kampfende
      this.mercy = 1; // Schadensfaktor im Gnadenkegel (Solvarael, T4 C2; setzt bossSolvarael je Takt, sonst 1)
      // Todesursache (0.6.1, nur Laufzeit): nextHit setzt der Aufrufer direkt vor takeDamage (Manöver-Id, Art), lastHit = letzter Treffer,
      // der Schaden machte (Ergebnisfenster im Turm). kind: 0 Gegner/sonst, 1 Bodenfläche, 2 Geschoss, 3 Gift. Feste Objekte, keine Allokation.
      // from/fx/fy (0.9 P3): Herkunft eines Geschosses oder einer Fläche für „Treffer von vorn“ (Nahkampf: Position des Angreifers)
      this.nextHit = { move: null, kind: 0, kill: false, from: false, fx: 0, fy: 0 };
      this.lastHit = { att: null, move: null, kind: 0, kill: false };
      this.rootTime = 0;  // Fessel N2 (0.6 T3): kann nicht laufen (Fähigkeiten/Sprung/Rolle gehen), höchstens groundZoneData.root.maxDuration
      this.rootMax = 0;   // Dauer der laufenden Fessel (Anzeige)
      this.rootGuard = 0; // Schutzzeit danach – nie nahtlos gefesselt

      // Wertequellen (alle optional):
      //   bonusSource  Fortschritt: hpMultiplier(), damageMultiplier(), armorBonus(), manaBonus()
      //   upgrades     Verbesserungen beim Stufenaufstieg (js/systems/upgrades.js)
      //   skillTree    Normalangriff-Verbesserungen (js/systems/skillTree.js)
      //   buffs        aktive Stärkungen, vom AbilitySystem jeden Tick gesetzt
      this.bonusSource = null;
      this.upgrades = null;
      this.skillTree = null;
      this.equipment = null;       // Inventar: totals() mit Werten und passiven Effekten der Ausrüstung
      this.companion = null;       // Begleiter: damageMult(), moveSpeedMult(), critChanceAdd(), armorAdd()
      this.prestige = null;        // Prestige-Boni: damageMult(), hpMult(), moveSpeedMult(), critChanceAdd(), cooldownMult()
      this.mastery = null;         // Klassen-Meisterschaft: damageMult(), hpMult()
      this.talents = null;         // Talente: stat(name) – damage, attackSpeed, critChance, critDamage, armor, hp, …
      this.talentFx = null;        // Talent-Kampfwirkung: beforeDamaged(betrag) → true = abgewehrt
      this.onPassive = null;       // (text) => void, Hinweis bei ausgelösten passiven Effekten
      this.shieldCooldown = 0;     // Kosmischer Schild
      this.lastStandCooldown = 0;  // Letzter Widerstand
      this.chaosCooldown = 0;      // Chaosriss (Chaoskrone)
      this.passiveInvuln = 0;
      this.buffs = { damageMult: 1, attackSpeedMult: 1, damageTakenMult: 1, moveSpeedMult: 1, lifesteal: 0, invulnerable: false, minionDamageMult: 1, minionSpeedMult: 1, beastDamageMult: 1, beastSpeedMult: 1, beastScale: 1, aura: null, basicOverride: null, transformScale: 1, transformForm: null, abilitySet: null, cooldownRate: 0 };
      this.movementLocked = false; // Sprung/Rolle bewegt den Spieler selbst
      this.pushX = 0;           // Stoß durch Gegnertreffer (pushFrom)
      this.pushY = 0;
      this.pushGuard = 0;
      this.nextAttackCrit = false;
      this.nextAttackCritBonus = 0; // Talent: zusätzlicher Krit-Schaden für den garantierten Krit
      this.shield = 0;             // Talent-Schild (fängt Schaden ab), läuft nach shieldTime ab
      this.shieldTime = 0;
      this.invisibleTime = 0;      // Talent: Gegner verlieren dich
      this.undyingTime = 0;        // Talent: kann in dieser Zeit nicht unter 1 Leben fallen
      this.renderLift = 0;         // Höhe beim Sprung (nur Darstellung)
      this.labelLift = 0;          // Platz für Name/Titel über der Figur (setzt main.js); Hinweise an der Figur beginnen darüber (0.7)
      this.onDamaged = null;    // (betrag) => void, z. B. Schadenszahl anzeigen

      // Darstellung: Laufanimation und sichtbare Ausrüstung (js/entities/equipmentLook.js)
      this.walkPhase = 0;
      this.moving = false;
      this._dustTimer = 0;
      this.look = null;          // aktuelles Ausrüstungsaussehen (null = bisheriges Klassenaussehen)
      this._lookVersion = -1;
      this._lookClass = null;
      this.lookTime = 0;
      this.renderScale = 1;      // Auflösung für den Ausrüstungs-Cache (Pixeldichte)
      this.particles = null;     // optional: G.ParticleSystem
      this.foxLook = null;       // lebende Figur (Schweife, Nachschwingen, Atmen) – nur Klassen mit tails (Geistfüchsin)
      this.tails = null;         // optional: G.SpiritTails (Schaden je Schweif)
      this.faith = null;         // optional: G.HolyFaith (Paladin: Glaube = Mana ohne Mana-Regeln, Heiliger Zorn)

      this.reset();
    }

    reset() {
      this.clearClass();
      this.setPosition(this.worldWidth / 2, this.worldHeight / 2);
    }

    // ---------- Berechnete Werte ----------

    // Werte der Ausrüstung (oder null)
    _gear() {
      return this.equipment ? this.equipment.totals() : null;
    }

    // Höhe für kurze Hinweise an der Figur (Mana, Funde, Schaden …): über Name und Titel, gap = Abstand darüber
    textY(gap) {
      return this.y - this.radius - this.labelLift - gap;
    }

    hasPassive(id) {
      const g = this._gear();
      return !!g && g.passives.has(id);
    }

    // Werte des getragenen Effekts id (Turm-Unikate haben eigene Werte, T5 Teil 2); ohne Ausrüstung die Grundwerte aus items.js
    passiveDef(id) {
      const g = this._gear();
      return (g && g.passiveDefs && g.passiveDefs[id]) || G.itemData.passives[id];
    }

    getDamageMultiplier() {
      let m = this.bonusSource ? this.bonusSource.damageMultiplier() : 1;
      if (this.upgrades) m *= this.upgrades.damageMult();
      const g = this._gear();
      if (g) {
        // Magieschaden zählt für Klassen, deren Angriffe magisch sind (Magier)
        const magic = this.classDef && this.classDef.attack.damageType === 'magic' ? g.magicDamage : 0;
        m *= 1 + (g.damage + magic) / 100;
        // Waffenkraft (0.8 W2): eigener Faktor nur aus der getragenen Waffe, nicht im Topf „Schaden“ (zählt nie doppelt)
        if (g.weaponPower) m *= 1 + g.weaponPower / 100;
      }
      if (this.companion) m *= this.companion.damageMult();
      if (this.prestige) m *= this.prestige.damageMult();
      if (this.mastery) m *= this.mastery.damageMult(); // Klassen-Meisterschaft (höchstens +5 % Boni je Klasse)
      if (this.talents) m *= 1 + this.talents.stat('damage');
      if (G.balance) m *= G.balance.playerDamage; // globaler Balance-Faktor (js/data/balance.js)
      if (this.tails) m *= this.tails.damageMult(); // Geistfüchsin: +2 % je Schweif (1 ohne Schweife)
      if (this.faith) m *= this.faith.damageMult(); // Paladin: Heiliger Zorn (1 ohne Zorn)
      return m * this.buffs.damageMult;
    }

    // Wert aus den Talenten (0 ohne Talentsystem)
    _talent(name) {
      return this.talents ? this.talents.stat(name) : 0;
    }

    getAttackSpeedMultiplier() {
      const g = this._gear();
      return (this.upgrades ? this.upgrades.attackSpeedMult() : 1) * (g ? 1 + g.attackSpeed / 100 : 1) * (1 + this._talent('attackSpeed')) * this.buffs.attackSpeedMult * (this.faith ? this.faith.attackSpeedMult() : 1);
    }

    getCritChance() {
      const base = this.classDef ? this.classDef.stats.critChance : 0;
      const g = this._gear();
      const comp = this.companion ? this.companion.critChanceAdd() : 0;
      const pres = this.prestige ? this.prestige.critChanceAdd() : 0;
      return Math.min(0.95, base + (this.upgrades ? this.upgrades.critChanceAdd() : 0) + (g ? g.critChance / 100 : 0) + comp + pres + this._talent('critChance') + (this.buffs.critChance || 0));
    }

    getCritMultiplier() {
      const base = this.classDef ? this.classDef.stats.critMultiplier : 1;
      const g = this._gear();
      return base + (this.upgrades ? this.upgrades.critMultAdd() : 0) + (g ? g.critDamage / 100 : 0) + this._talent('critDamage');
    }

    getMoveSpeed() {
      const base = this.classDef ? this.classDef.stats.speed : 0;
      const g = this._gear();
      let gear = g ? 1 + g.moveSpeed / 100 : 1;
      if (g && g.passives.has('phase')) gear += this.passiveDef('phase').moveSpeed;
      const comp = this.companion ? this.companion.moveSpeedMult() : 1;
      const pres = this.prestige ? this.prestige.moveSpeedMult() : 1;
      return base * (this.upgrades ? this.upgrades.moveSpeedMult() : 1) * gear * comp * pres * (1 + this._talent('moveSpeed')) * this.buffs.moveSpeedMult * this.slowMult();
    }

    getArmor() {
      const base = this.classDef ? this.classDef.stats.armor : 0;
      const level = this.bonusSource && this.bonusSource.armorBonus ? this.bonusSource.armorBonus() : 0;
      const g = this._gear();
      return base + level + (this.upgrades ? this.upgrades.armorAdd() : 0) + (g ? g.armor : 0) + (this.companion ? this.companion.armorAdd() : 0) + this._talent('armor');
    }

    getCooldownMultiplier() {
      const m = (this.upgrades ? this.upgrades.cooldownMult() : 1) * (this.prestige ? this.prestige.cooldownMult() : 1) * Math.max(0.3, 1 - this._talent('cooldown'));
      return this.hasPassive('cooldownSurge') ? m * this.passiveDef('cooldownSurge').cooldownMult : m;
    }

    // Echtes Mana? Der Glaube des Paladins (classDef.faith) nutzt den Mana-Wert, aber keine Mana-Regeln (js/systems/faith.js)
    usesMana() {
      return this.maxMana > 0 && !(this.classDef && this.classDef.faith);
    }

    getManaCostMultiplier() {
      // Glaube: keine Mana-Rabatte (Talente, Unendlichkeit); im Heiligen Zorn kosten Fähigkeiten nichts (die Leiste ist die Zorn-Zeit)
      if (this.classDef && this.classDef.faith) return this.faith && this.faith.wrath > 0 ? 0 : 1;
      const m = Math.max(0.2, 1 - this._talent('manaCost'));
      return this.hasPassive('infinity') ? m * this.passiveDef('infinity').manaCostMult : m;
    }

    getManaRegen() {
      const base = this.classDef ? this.classDef.stats.manaRegen : 0;
      return base * (this.upgrades ? this.upgrades.manaRegenMult() : 1) * (1 + this._talent('manaRegen'));
    }

    getLifesteal() {
      const g = this._gear(); // Waffenbonus Lebensraub (0.8 W2), in Prozent
      return (this.upgrades ? this.upgrades.lifesteal() : 0) + this.buffs.lifesteal + this._talent('lifesteal') + (g && g.lifesteal ? g.lifesteal / 100 : 0);
    }

    // Normalangriff inkl. Verbesserungen aus dem Fähigkeitenbaum (Verwandlung ersetzt ihn für die Dauer)
    getBasicAttack() {
      if (this.buffs.basicOverride) return this.buffs.basicOverride;
      const a = this.skillTree && this.skillTree.classId === this.classId ? this.skillTree.getBasicAttack() : this.classDef.attack;
      return this._weaponShaped(a);
    }

    // Grundart der angelegten Waffe (items.js bases) oder null
    weaponBase() {
      const inv = this.equipment;
      const it = inv && inv.equippedItem ? inv.equippedItem('weapon') : null;
      return it && G.itemData ? G.itemData.bases[it.baseId] || null : null;
    }

    // Waffen mit eigener Trefferfläche (0.9 P2b, bases.*.attackShape, z. B. Flügellanze): Reichweite im Verhältnis zur Klasse
    // (Talente in % wachsen mit), Bogen um den Unterschied verschoben (Talente in ° wachsen mit). Einmal je Änderung berechnet.
    _weaponShaped(a) {
      const base = a && a.type === 'melee' ? this.weaponBase() : null;
      const sh = base ? base.attackShape : null;
      if (!sh) return a;
      const c = this._shapeCache;
      if (c && c.src === a && c.shape === sh) return c.out;
      const k = this.classDef.attack;
      const out = Object.assign({}, a);
      out.range = sh.range * (a.range / k.range);
      out.arcDegrees = Math.max(10, a.arcDegrees + sh.arcDegrees - k.arcDegrees);
      this._shapeCache = { src: a, shape: sh, out };
      return out;
    }

    // Dunkler Weg (Paladin, 0.9 P3): Aussehen 'light' | 'twilight' | 'eclipse' aus den Talentpunkten (classes.js darkPath, nie gespeichert)
    darkPath() {
      const dp = this.classDef && this.classDef.darkPath;
      if (!dp || !this.talents || !this.talents.darkStage) return 'light';
      const st = dp.stages[this.talents.darkStage()];
      return st && st.id !== 'guardian' ? st.id : 'light';
    }

    // Klang des Grundangriffs: eigener Klang der Waffe (bases.*.sound) oder der Klasse
    attackSound() {
      const base = this.weaponBase();
      return (base && base.sound) || 'attack_' + this.classId;
    }

    // Element der angelegten Waffe (färbt Normalangriffe), null = Standardfarben
    getWeaponElement() {
      this.refreshLook();
      return this.look ? this.look.element : null;
    }

    // Aussehen neu bauen, wenn sich Ausrüstung/Transmog/Klasse geändert hat (sonst nichts tun)
    refreshLook() {
      // Element-Optik der Klasse (0.7 F2, nur Aussehen): Magier-Feuer gold-weiß
      if (G.drawKit && G.drawKit.setLookClass) G.drawKit.setLookClass(this.classId);
      const inv = this.equipment;
      if (!inv || !G.equipmentLook || !this.classId) {
        this.look = null;
        return;
      }
      if (inv.version === this._lookVersion && this._lookClass === this.classId) return;
      this._lookVersion = inv.version;
      this._lookClass = this.classId;
      // Magier (0.7 F1) und Klassen mit eigener Zeichnung (F3 ff.): auch ohne Ausrüstung über equipmentLook, damit der Umhang beim Laufen schwingt
      this.look = G.equipmentLook.build(this.classId, (slot) => (inv.appearanceItem ? inv.appearanceItem(slot) : inv.equippedItem(slot)), { bare: this.classId === 'mage' || G.equipmentLook.hasOwnLook(this.classId) });
    }

    // Partikel der Ausrüstung (Glut, Frost, Runen, Sterne …) – nur im Update, nicht beim Zeichnen
    _emitLookParticles(dt) {
      const P = this.particles;
      const look = this.look;
      if (!P || !look || this.dead) return;
      const r = this.radius;
      for (let i = 0; i < look.fx.length; i++) {
        const f = look.fx[i];
        if (Math.random() >= f.rate * dt * P.density) continue;
        let x;
        let y;
        if (f.slot === 'weapon') {
          const d = r + 12;
          x = this.x + Math.cos(this.aimAngle) * d + Math.cos(this.aimAngle + 1.57) * r * 0.6;
          y = this.y + Math.sin(this.aimAngle) * d + Math.sin(this.aimAngle + 1.57) * r * 0.6;
        } else {
          const a = Math.random() * Math.PI * 2;
          const rr = f.slot === 'set' || f.slot === 'aura' ? r + 8 : r * Math.random();
          x = this.x + Math.cos(a) * rr;
          y = this.y + Math.sin(a) * rr;
        }
        P.emit(f.kind, x, y, f.color || null);
      }
    }

    consumeNextAttackCrit() {
      const v = this.nextAttackCrit;
      this.nextAttackCrit = false;
      return v;
    }

    consumeNextAttackCritBonus() {
      const v = this.nextAttackCritBonus;
      this.nextAttackCritBonus = 0;
      return v;
    }

    // Schild aus Talenten (Betrag, Dauer); ein neuer Schild ersetzt einen schwächeren
    addShield(amount, duration) {
      if (amount > this.shield) this.shield = amount;
      this.shieldTime = Math.max(this.shieldTime, duration);
    }

    _computeMaxHp() {
      const mult = (this.bonusSource ? this.bonusSource.hpMultiplier() : 1) * (this.prestige ? this.prestige.hpMult() : 1) * (this.mastery ? this.mastery.hpMult() : 1) * (1 + this._talent('hp')) * (G.balance ? G.balance.playerHp : 1);
      const g = this._gear();
      return Math.round(this.classDef.stats.maxHp * mult) + (this.upgrades ? this.upgrades.hpFlat() : 0) + (g ? Math.round(g.hp) : 0);
    }

    _computeMaxMana() {
      const base = this.classDef.stats.maxMana;
      if (base <= 0) return 0;
      if (this.classDef.faith) return base; // Glaube: fest, nicht aus Ausrüstung, Trophäen oder Talenten
      const g = this._gear();
      const own = (base + (this.bonusSource && this.bonusSource.manaBonus ? this.bonusSource.manaBonus() : 0)) * (1 + this._talent('mana'));
      return Math.round(own) + (g ? Math.round(g.mana) : 0);
    }

    // Nach Stufenaufstieg/Trophäe/Verbesserung: max. Leben und Mana neu berechnen
    refreshBonuses(healFull) {
      if (!this.classDef) return;
      const ratio = this.maxHp > 0 ? this.hp / this.maxHp : 1;
      this.maxHp = this._computeMaxHp();
      this.hp = healFull ? this.maxHp : Math.max(1, Math.round(this.maxHp * ratio * 10) / 10);
      this.maxMana = this._computeMaxMana();
      if (healFull && this.classDef.faith) this.mana = Math.min(this.mana, this.maxMana); // Glaube füllt sich nie von selbst
      else if (healFull) this.mana = this.maxMana;
      else this.mana = Math.min(this.mana, this.maxMana);
    }

    // Schaden nach Rüstung und Stärkungen. Gibt den tatsächlich erlittenen Schaden zurück.
    // attacker: angreifender Gegner bei Nahkampf/Ansturm (für Talente wie „Dornenpanzer“), sonst leer
    // floor (0.6.1, Turm-Bosse): Mindestanteil des Höchstlebens an Rüstung und Schadensfaktoren vorbei (größerer Wert gilt); ≥ 1 = Todesangriff.
    // Ausweichen, Block (Parade, Kosmischer Schild), Unverwundbarkeit, Mana-/Schildpunkte und „Letzter Widerstand“ wirken weiter.
    takeDamage(amount, effect, attacker, floor) {
      const nh = this.nextHit, move = nh.move, kind = nh.kind, kill = nh.kill, from = nh.from, fromX = nh.fx, fromY = nh.fy;
      nh.move = null; nh.kind = 0; nh.kill = false; nh.from = false;
      if (this.dead || !this.classDef || this.buffs.invulnerable || this.passiveInvuln > 0) return 0;
      // Passive Effekte der Ausrüstung (MIMO, Turm-Unikate)
      if (this.hasPassive('phase') && Math.random() < this.passiveDef('phase').dodge) {
        if (this.onPassive) this.onPassive(G.t('msg.dodged'), 'phase');
        return 0;
      }
      if (this.hasPassive('cosmicShield') && this.shieldCooldown <= 0) {
        this.shieldCooldown = this.passiveDef('cosmicShield').cooldown;
        if (this.onPassive) this.onPassive(G.t('msg.blocked'), 'cosmicShield');
        return 0;
      }
      if (this.talentFx && this.talentFx.beforeDamaged(amount)) return 0; // z. B. Talent „Parade“
      const armor = this.getArmor();
      let dealt = amount * (1 - armor / (armor + this.cfg.armorConstant)) * this.buffs.damageTakenMult * Math.max(0.1, 1 + this._talent('damageTaken')) * this.mercy * (this.faith ? this.faith.damageTakenMult() : 1);
      // Talent „Schildhaltung“ (Paladin, frontGuard): Treffer aus dem Bogen vor der Figur (Blickrichtung = Zielrichtung) schwächer.
      // Herkunft: Geschoss/Fläche (nextHit.from) oder Nahkampf-Angreifer; Flächen genau unter der Figur haben keine Richtung.
      const fg = this._talent('frontGuard');
      if (fg > 0) {
        const sx = from ? fromX : attacker && attacker.x !== undefined ? attacker.x : NaN;
        const sy = from ? fromY : attacker && attacker.y !== undefined ? attacker.y : NaN;
        const far = (sx - this.x) * (sx - this.x) + (sy - this.y) * (sy - this.y) > 64;
        if (far && G.inFront(this.x, this.y, this.aimAngle, sx, sy, G.talentData ? G.talentData.frontArc : 120)) dealt *= Math.max(0, 1 - fg);
      }
      if (floor > 0) { const f = floor >= 1 ? floor : floor * this.mercy; if (dealt < f * this.maxHp) dealt = f * this.maxHp; } // Gnadenkegel halbiert den Mindestanteil, nie den Todesangriff
      // Talente: Teil des Schadens vom Mana abziehen, dann Schild
      const ms = this._talent('manaShield');
      if (ms > 0 && this.mana > 0 && this.usesMana()) {
        const fromMana = Math.min(this.mana, dealt * ms);
        this.mana -= fromMana;
        dealt -= fromMana;
      }
      if (this.shield > 0) {
        const absorbed = Math.min(this.shield, dealt);
        this.shield -= absorbed;
        dealt -= absorbed;
      }
      // Talente „Treuer Gefährte“/„Seelenbund“: die Bestie fängt einen Teil ab (Patch 0.3)
      if (this.allies && dealt > 0 && !(floor >= 1)) dealt -= this.allies.absorbForPlayer(dealt, attacker || null); // Todesangriff: die Bestie fängt nichts ab
      if (dealt > 0) { const lh = this.lastHit; lh.att = attacker || null; lh.move = move; lh.kind = kind; lh.kill = kill; }
      this.hp -= dealt;
      if (this.undyingTime > 0 && this.hp < 1) this.hp = 1;
      this.hurtFlash = 0.15;
      if (effect) this.applyEffect(effect);
      if (this.onDamaged) this.onDamaged(dealt);
      if (this.talentFx) this.talentFx.onHurt(dealt, attacker || null);
      if (this.faith && dealt > 0) this.faith.onHurt(dealt); // Glaube nur, wenn Schaden ankam (nicht vom Schild geschluckt)
      if (this.hp <= 0) this._lethal();
      return dealt;
    }

    // Tödlicher Schaden: Talente (z. B. „Phönixfeder“), dann "Letzter Widerstand" (einmal alle 90 s)
    _lethal() {
      if (this.talentFx && this.talentFx.onLethal()) return;
      if (this.hasPassive('lastStand') && this.lastStandCooldown <= 0) {
        const p = this.passiveDef('lastStand');
        this.hp = 1;
        this.lastStandCooldown = p.cooldown;
        this.passiveInvuln = p.invuln;
        this.poisonTime = 0;
        if (this.onPassive) this.onPassive(G.t('msg.lastStand'), 'lastStand');
        return;
      }
      this._die();
    }

    // Tempofaktor aller Verlangsamungen zusammen: stärkster Slow × Kälte-Stapel, nie unter groundZoneData.slow.cap (0.6 T3 Teil 2;
    // Netz, Frostfeld, Eis-Geschosse und Kälte zählen alle hinein; die Fessel ist Stillstand und läuft getrennt)
    // Debuff-Pegel eines Turm-Bosses (N9, 0.6 T4 B1, gaugeSlow): eigener Slow, der stärkere von beiden wirkt (nie gestapelt); sein Deckel
    // steht in bosses.js (Versteinerung −60 %, Kälte −30 %)
    slowMult() {
      if (this.slowFactor >= 1 && this.coldStacks <= 0) return this.gaugeSlow;
      const D = G.groundZoneData;
      const cold = 1 - Math.min(D.cold.max, this.coldStacks) * D.cold.perStack;
      return Math.min(this.gaugeSlow, Math.max(D.slow.cap, this.slowFactor * cold));
    }

    applyEffect(effect) {
      // Gleiche Effekte stapeln nicht, sondern werden aufgefrischt (stärkster Wert zählt)
      if (effect.poison && this._talent('poisonImmune') <= 0) {
        this.poisonDps = this.poisonTime > 0 ? Math.max(this.poisonDps, effect.poison.dps) : effect.poison.dps;
        this.poisonTime = Math.max(this.poisonTime, effect.poison.duration);
      }
      if (effect.slow && this._talent('slowImmune') <= 0) {
        this.slowFactor = this.slowTime > 0 ? Math.min(this.slowFactor, effect.slow.factor) : effect.slow.factor;
        this.slowTime = Math.max(this.slowTime, effect.slow.duration);
      }
      if (effect.cold && this._talent('slowImmune') <= 0) { // Kälte: je Treffer +stacks, erneuert die Dauer (nur Treffer, kein Zeitgeber)
        const C = G.groundZoneData.cold;
        this.coldStacks = Math.min(C.max, this.coldStacks + (effect.cold.stacks || 1));
        this.coldTime = C.duration;
      }
      if (effect.root) this.root(effect.root.duration);
    }

    // Fessel N2 (0.6 T3): kein Laufen für höchstens root.maxDuration s; danach Schutzzeit root.guard (nie nahtlos, nie verlängert).
    // Fähigkeiten, Sprung und Rolle bleiben möglich (Ausweg). → true, wenn gefesselt
    root(duration) {
      if (this.dead || this.rootTime > 0 || this.rootGuard > 0 || this.movementLocked) return false;
      const R = G.groundZoneData.root;
      this.rootTime = this.rootMax = Math.min(R.maxDuration, Math.max(0, duration));
      this.rootGuard = this.rootTime + R.guard;
      return this.rootTime > 0;
    }

    // Stoß weg von (fromX, fromY) über ungefähr distance Pixel (klingt schnell ab). Kurzer Schutz danach, damit mehrere Gegner
    // den Spieler nicht herumreichen; bei Sprung/Rolle wirkungslos.
    pushFrom(fromX, fromY, distance) {
      if (this.dead || this.movementLocked || this.pushGuard > 0) return;
      const dx = this.x - fromX;
      const dy = this.y - fromY;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      this.pushX = (dx / d) * distance * PUSH_DECAY;
      this.pushY = (dy / d) * distance * PUSH_DECAY;
      this.pushGuard = PUSH_GUARD;
    }

    _updatePush(dt) {
      if (this.pushGuard > 0) this.pushGuard -= dt;
      if (this.pushX === 0 && this.pushY === 0) return;
      if (!this.movementLocked) {
        this.x = clamp(this.x + this.pushX * dt, this.radius, this.worldWidth - this.radius);
        this.y = clamp(this.y + this.pushY * dt, this.radius, this.worldHeight - this.radius);
        if (G.obstacles.active && G.obstacles.resolve(this)) this.pushX = this.pushY = 0; // Rückstoß endet an der Säule
      }
      const decay = Math.exp(-PUSH_DECAY * dt);
      this.pushX *= decay;
      this.pushY *= decay;
      if (this.movementLocked || Math.abs(this.pushX) + Math.abs(this.pushY) < 5) this.pushX = this.pushY = 0;
    }

    // Geteilter Schaden (Talent „Seelenbund“: Treffer an der Bestie) – ohne Rüstung, Schild und Talent-Auslöser
    takeSharedDamage(amount) {
      if (this.dead || !this.classDef || this.buffs.invulnerable || this.passiveInvuln > 0 || amount <= 0) return 0;
      this.hp -= amount;
      if (this.undyingTime > 0 && this.hp < 1) this.hp = 1;
      this.hurtFlash = 0.15;
      if (this.hp <= 0) this._lethal();
      return amount;
    }

    // kind (0.9 P3): 'ability' = Heilung aus Fähigkeiten, 'orb' = Heilkugel, sonst leer (Regeneration, Lebensraub, Talente).
    // Faktoren: erhaltene Heilung × dunkler Weg (eigener Faktor, darkHealing) × Fähigkeitsheilung (abilityHealing, nur 'ability').
    // Schwarzer Zorn (blackWrath): im Heiligen Zorn keine Heilung. Überfluss (overheal): Überschuss aus 'ability'/'orb' wird Schild.
    // Heilendes Urteil (healDamage): echte Heilung sammelt sich für den Lichtschaden (talentEffects.onHealed).
    heal(amount, kind) {
      if (this.dead || !this.classDef) return 0;
      if (this.faith && this.faith.wrath > 0 && this._talent('blackWrath') > 0) return 0;
      let mult = (1 + this._talent('healingReceived')) * Math.max(0, 1 + this._talent('darkHealing'));
      if (kind === 'ability') mult *= 1 + this._talent('abilityHealing');
      const want = amount * mult;
      const before = this.hp;
      this.hp = Math.min(this.maxHp, this.hp + want);
      const healed = this.hp - before;
      if ((kind === 'ability' || kind === 'orb') && want > healed) {
        const cap = this._talent('overhealShield');
        if (cap > 0) {
          const next = Math.min(this.maxHp * cap, this.shield + (want - healed));
          if (next > this.shield) { // nur wenn der Schild wirklich wächst (verlängert sonst z. B. das Gelöbnis)
            this.shield = next;
            this.shieldTime = Math.max(this.shieldTime, G.talentData ? G.talentData.overhealTime : 5);
          }
        }
      }
      if (this.allies && healed > 0) this.allies.onPlayerHealed(healed); // „Seelenbund“: Bestie heilt mit
      if (healed > 0 && this.talentFx && this._talent('healDamage') > 0) this.talentFx.onHealed(healed);
      return healed;
    }

    restoreMana(amount) {
      if (this.usesMana()) this.mana = Math.min(this.maxMana, this.mana + amount);
    }

    _die() {
      this.hp = 0;
      this.dead = true;
      this.poisonTime = 0;
      this.slowTime = 0;
      this.rootTime = this.rootGuard = 0;
      this.slowFactor = 1;
      this.coldStacks = this.coldTime = 0;
      this.gaugeSlow = 1;
    }

    revive() {
      if (!this.classDef) return;
      this.dead = false;
      this.hp = this.maxHp;
      this.mana = this.maxMana;
      if (this.faith) this.faith.reset(); // Glaube: Startwert statt voll
      this.poisonTime = 0;
      this.slowTime = 0;
      this.rootTime = this.rootGuard = 0;
      this.slowFactor = 1;
      this.coldStacks = this.coldTime = 0;
      this.gaugeSlow = 1;
      this.lastHit.att = null; this.lastHit.move = null; this.lastHit.kind = 0; this.lastHit.kill = false;
      this.attackCooldown = 0;
      this.attackAnim = 0;
      this.movementLocked = false;
      this.nextAttackCrit = false;
      this.renderLift = 0;
      this.shieldCooldown = 0;
      this.lastStandCooldown = 0;
      this.chaosCooldown = 0;
      this.passiveInvuln = 0;
      this.nextAttackCritBonus = 0;
      this.shield = this.shieldTime = 0;
      this.invisibleTime = 0;
      this.undyingTime = 0;
      this.pushX = this.pushY = this.pushGuard = 0;
    }

    clearClass() {
      this.classId = null;
      this.classDef = null;
      this.maxHp = this.hp = 0;
      this.maxMana = this.mana = 0;
      this.attackCooldown = 0;
      this.attackAnim = 0;
      this.dead = false;
      this.poisonTime = 0;
      this.slowTime = 0;
      this.rootTime = this.rootGuard = 0;
      this.slowFactor = 1;
      this.coldStacks = this.coldTime = 0;
      this.gaugeSlow = 1;
      this.movementLocked = false;
      this.nextAttackCrit = false;
      this.renderLift = 0;
      this.foxLook = null;
      if (this.tails) this.tails.reset();
      if (this.faith) this.faith.reset(); // Zorn endet
    }

    setClass(classId) {
      const def = G.classes[classId];
      if (!def) throw new Error(`Unbekannte Klasse: ${classId}`);
      this.classId = classId;
      this.classDef = def;
      this.maxHp = this.hp = this._computeMaxHp();
      this.maxMana = this.mana = this._computeMaxMana();
      this.attackCooldown = 0;
      this.attackAnim = 0;
      this.dead = false;
      this.foxLook = def.tails && G.classVisuals ? G.classVisuals.createLook() : null;
      if (this.tails) this.tails.reset();
      if (this.faith) this.faith.reset(); // Glaube: Startwert
    }

    // Spielfeldgrenze (Weltgröße; im Turm-Raum kleiner, main.js applyBounds)
    setBounds(width, height) {
      this.worldWidth = width;
      this.worldHeight = height;
    }

    setPosition(x, y) {
      this.x = clamp(x, this.radius, this.worldWidth - this.radius);
      this.y = clamp(y, this.radius, this.worldHeight - this.radius);
      if (G.obstacles.active) G.obstacles.resolve(this); // Turm-Raum: nie in einem Hindernis (Laden, Teleport, Start)
      this.prevX = this.x;
      this.prevY = this.y;
      this.pushX = this.pushY = 0;
    }

    // aim: Mausposition in WELT-Koordinaten (bereits um die Kamera korrigiert).
    update(dt, input, aim, combat) {
      this.prevX = this.x;
      this.prevY = this.y;
      const def = this.classDef;
      if (!def || this.dead) return;

      // Zustände: Gift (ignoriert Rüstung), Verlangsamung
      if (this.hurtFlash > 0) this.hurtFlash -= dt;
      if (this.shieldCooldown > 0) this.shieldCooldown -= dt;
      if (this.lastStandCooldown > 0) this.lastStandCooldown -= dt;
      if (this.passiveInvuln > 0) this.passiveInvuln -= dt;
      if (this.hasPassive('infinity')) this.heal(this.maxHp * this.passiveDef('infinity').regen * dt);
      if (this.chaosCooldown > 0) this.chaosCooldown -= dt; // Chaosriss (Chaoskrone, T5 Teil 2)
      // Talente: Regeneration (Anteil max. Leben pro Sekunde), Schild, Unsichtbarkeit, Unbeugsam
      const regen = this._talent('hpRegen');
      if (regen > 0 && !this.dead) this.heal(this.maxHp * regen * dt);
      if (this.shieldTime > 0) {
        this.shieldTime -= dt;
        if (this.shieldTime <= 0) this.shield = 0;
      }
      if (this.invisibleTime > 0) this.invisibleTime -= dt;
      if (this.undyingTime > 0) this.undyingTime -= dt;
      if (this.poisonTime > 0) {
        this.poisonTime -= dt;
        this.hp -= this.poisonDps * dt;
        if (this.hp <= 0) {
          const lh = this.lastHit; lh.att = null; lh.move = null; lh.kind = 3; lh.kill = false; // Todesursache: Gift
          this._lethal();
          if (this.dead) return;
        }
      }
      if (this.slowTime > 0) {
        this.slowTime -= dt;
        if (this.slowTime <= 0) this.slowFactor = 1;
      }
      if (this.coldStacks > 0) { // Kälte klingt ab: nach der Dauer ein Stapel je decay s
        this.coldTime -= dt;
        if (this.coldTime <= 0) {
          this.coldStacks--;
          this.coldTime = G.groundZoneData.cold.decay;
        }
      }

      // Bewegung – unabhängig vom Angriff, also auch während des Angriffs möglich
      // (außer bei Sprung/Rolle: dann bewegt das AbilitySystem den Spieler)
      if (this.rootGuard > 0) this.rootGuard -= dt;
      if (this.rootTime > 0) this.rootTime -= dt;
      const axis = input.readMoveAxis();
      this.moveDirX = axis.x;
      this.moveDirY = axis.y;
      if (this.rootTime > 0 && !this.movementLocked) this.moving = false; // gefesselt (N2): steht, kann aber angreifen und Fähigkeiten nutzen
      else if (!this.movementLocked) {
        const speed = this.getMoveSpeed();
        this.x = clamp(this.x + axis.x * speed * dt, this.radius, this.worldWidth - this.radius);
        this.y = clamp(this.y + axis.y * speed * dt, this.radius, this.worldHeight - this.radius);
        if (G.obstacles.active) G.obstacles.resolve(this); // Turm-Raum: an Säulen und Wänden entlanggleiten
        // Laufanimation + Staubwolken (nur Darstellung)
        this.moving = axis.x !== 0 || axis.y !== 0;
        if (this.moving) {
          this.walkPhase += dt * speed * 0.055;
          this._dustTimer -= dt;
          if (this._dustTimer <= 0 && this.particles) {
            this._dustTimer = 0.18;
            this.particles.emit('dust', this.x - axis.x * this.radius * 0.6, this.y - axis.y * this.radius * 0.6 + this.radius * 0.5);
          }
        } else {
          this.walkPhase *= 0.8; // Füße zurück in Ruhestellung
        }
      } else {
        this.moving = false;
      }
      this._updatePush(dt);
      this.lookTime += dt;
      // Geistfüchsin: Nachschwingen der Schweife aus der echten Bewegung (auch Sprint/Stoß), Atmen im Stand
      // Verwandlung mit eigener Zeichnung (buffs.transformForm, z. B. Erwachen) blendet die Figur über
      if (this.foxLook && dt > 0) G.classVisuals.updateLook(this.foxLook, dt, (this.x - this.prevX) / dt, (this.y - this.prevY) / dt, this.aimAngle, def.stats.speed, this.buffs.transformForm);
      this.refreshLook();
      this._emitLookParticles(dt);

      // Zielen: Winkel von der (neuen) Spielerposition zum Mauspunkt in der Welt
      const dx = aim.x - this.x;
      const dy = aim.y - this.y;
      if (dx !== 0 || dy !== 0) this.aimAngle = Math.atan2(dy, dx);

      if (this.usesMana()) this.mana = Math.min(this.maxMana, this.mana + this.getManaRegen() * dt);
      else if (this.faith) this.faith.update(dt); // Glaube: Zeitfenster, Zorn-Zeit (keine Regeneration)
      if (this.attackAnim > 0) this.attackAnim -= dt;
      if (this.noManaTimer > 0) this.noManaTimer -= dt;

      // Angriff: Abklingzeit wird exakt fortgeschrieben, damit die Angriffsrate bei
      // gedrückter Maustaste nicht von der Tick-Länge abhängt.
      this.attackCooldown -= dt;
      const attack = this.getBasicAttack();
      if ((input.attackHeld ? input.attackHeld() : input.mouse.leftDown) && this.attackCooldown <= 0 && !this.movementLocked) {
        // attack.manaTempoExp (Magier, Nekromant; 0.9 P5): Kosten ÷ Angriffstempo^Exp, nie teurer als ohne Tempo
        const speed = this.getAttackSpeedMultiplier();
        const tempo = attack.manaTempoExp && speed > 1 ? Math.pow(speed, attack.manaTempoExp) : 1;
        const manaCost = (attack.manaCost / tempo) * this.getManaCostMultiplier();
        if (this.mana >= manaCost) {
          this.mana -= manaCost;
          this.attackInterval = attack.cooldown / speed;
          this.attackCooldown += this.attackInterval;
          this.attackAngle = this.aimAngle;
          this.attackAnim = attack.animTime;
          this.attackAnimTime = attack.animTime; // Ersatz-Angriffe (Verwandlung) dürfen eine eigene Dauer haben (0.9 P5b)
          this.swingSide = -this.swingSide;
          combat.performAttack(this);
        } else {
          this.attackCooldown = 0;
          if (this.noManaTimer <= 0) {
            combat.showText(this.x, this.textY(14), G.t('msg.noMana'), 'info');
            this.noManaTimer = this.cfg.noManaHintInterval;
          }
        }
      } else if (this.attackCooldown < 0) {
        this.attackCooldown = 0;
      }
    }

    // 0 = Angriff gerade ausgelöst … 1 = Animation fertig; -1 = keine Animation aktiv
    attackProgress() {
      if (!this.classDef || this.attackAnim <= 0) return -1;
      return 1 - this.attackAnim / (this.attackAnimTime || this.classDef.attack.animTime);
    }

    // Bodenebene der Klasse (unter Gegnern und Vorwarnungen): Lichtschein, Zeichenkreis, Schatten (Geistfüchsin)
    renderGround(ctx, alpha) {
      if (!this.classDef || !G.classVisuals.hasGround(this.classDef)) return;
      const x = this.prevX + (this.x - this.prevX) * alpha;
      const y = this.prevY + (this.y - this.prevY) * alpha;
      const a0 = ctx.globalAlpha;
      if (this.dead) ctx.globalAlpha = 0.4;
      else if (this.invisibleTime > 0) ctx.globalAlpha = 0.3;
      if (this.faith && G.paladinLook && this.classDef.darkPath) G.paladinLook.setPath(this.darkPath()); // Stufe für Fähigkeiten-Optik (nur Zeichnen)
      G.classVisuals.drawGround(ctx, this.classDef, x, y, this.radius * (this.buffs.transformScale || 1), this.foxLook || this.faith);
      ctx.globalAlpha = a0;
    }

    render(ctx, alpha) {
      const x = this.prevX + (this.x - this.prevX) * alpha;
      let y = this.prevY + (this.y - this.prevY) * alpha;

      // Sprung: Schatten am Boden, Figur angehoben
      if (this.renderLift > 0) {
        ctx.beginPath();
        ctx.ellipse(x, y + this.radius * 0.6, this.radius, this.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fill();
        y -= this.renderLift;
      }

      if (!this.classDef) {
        ctx.beginPath();
        ctx.arc(x, y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.cfg.color;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = this.cfg.outline;
        ctx.stroke();
        return;
      }

      if (this.dead) ctx.globalAlpha = 0.4;
      else if (this.invisibleTime > 0) ctx.globalAlpha = 0.3; // Talent: unsichtbar
      else if (this.buffs.invulnerable) ctx.globalAlpha = 0.6;
      // Talent-Schild: heller Ring, Dicke nach verbleibendem Schild
      if (this.shield > 0) {
        ctx.beginPath();
        ctx.arc(x, y, this.radius + 8, 0, Math.PI * 2);
        ctx.lineWidth = 2 + Math.min(4, (this.shield / Math.max(1, this.maxHp)) * 20);
        ctx.strokeStyle = 'rgba(200, 230, 255, 0.85)';
        ctx.stroke();
      }
      // Fessel (N2, 0.6 T3): Wurzelring um die Figur, Restzeit als Bogen (schließt sich, wenn sie endet)
      if (this.rootTime > 0 && this.rootMax > 0) {
        const k = this.rootTime / this.rootMax;
        const rr = this.radius + 9;
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(20, 24, 12, 0.95)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        // vier Wurzeldornen (als Fessel erkennbar, nicht als Zauberring)
        for (let q = 0; q < 4; q++) {
          const c = Math.cos(q * Math.PI / 2), s = Math.sin(q * Math.PI / 2);
          ctx.moveTo(x + c * (rr + 2), y + s * (rr + 2));
          ctx.lineTo(x + c * (rr + 8), y + s * (rr + 8));
        }
        ctx.stroke();
        ctx.strokeStyle = '#e8f0a0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
        ctx.stroke();
        ctx.lineCap = 'butt';
      }
      // Zustandsringe: grün = vergiftet, blau = verlangsamt
      if (this.poisonTime > 0 || this.slowTime > 0 || this.coldStacks > 0) {
        ctx.beginPath();
        ctx.arc(x, y, this.radius + 6, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = this.poisonTime > 0 ? 'rgba(125, 220, 58, 0.8)' : 'rgba(111, 195, 255, 0.8)';
        ctx.stroke();
        // Kälte-Stapel (0.6 T3 Teil 2): je Stapel ein kurzer Bogen außen (Form, nicht nur Farbe)
        if (this.coldStacks > 0) {
          ctx.strokeStyle = 'rgba(234, 246, 255, 0.9)';
          ctx.lineWidth = 2;
          for (let k = 0; k < this.coldStacks; k++) {
            const a0 = -Math.PI / 2 + k * 0.5 - 1;
            ctx.beginPath();
            ctx.arc(x, y, this.radius + 10, a0, a0 + 0.36);
            ctx.stroke();
          }
        }
      }
      // Aura aktiver Stärkungen (z. B. Schattenmonarch: violettes Leuchten)
      if (this.buffs.aura && G.enemyVisuals) {
        const pulse = 0.5 + 0.5 * Math.sin(this.lookTime * 5);
        ctx.beginPath();
        ctx.arc(x, y, this.radius + 10 + pulse * 4, 0, Math.PI * 2);
        ctx.fillStyle = G.enemyVisuals.hexAlpha(this.buffs.aura, 0.18 + 0.12 * pulse);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = G.enemyVisuals.hexAlpha(this.buffs.aura, 0.7);
        ctx.stroke();
      }
      // Leichtes Wippen beim Laufen
      const bob = this.moving ? Math.abs(Math.sin(this.walkPhase)) * 1.5 : 0;
      // Verwandlung (Talente): Figur größer zeichnen
      const tScale = this.buffs.transformScale || 1;
      if (tScale !== 1) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(tScale, tScale);
        ctx.translate(-x, -y);
      }
      // Ausrüstung auch bei pausiertem Spiel sofort zeigen (nur Versionsvergleich, baut nur bei Änderung neu)
      this.refreshLook();
      G.classVisuals.drawMarker(ctx, this.classDef, x, y, this.radius, this.foxLook || this.faith); // Verwandlung skaliert über ctx mit; Fundring Geistfüchsin (A2), unter der Figur
      if (this.look && G.equipmentLook) {
        // Ebenen: Auren → Füße → Waffe → Körper (Cache) → Schild/Bogen → Schimmer
        const o = this._lookOpts || (this._lookOpts = { time: 0, walk: 0, res: 1, figure: null, interval: 0, form: null, attack: null, side: 1, wrath: false, path: 'light' }); // wiederverwendet, keine Allokation je Bild
        o.time = this.lookTime;
        o.walk = this.walkPhase;
        o.res = this.renderScale;
        o.figure = this.foxLook; // lebende Figur (Geistfüchsin)
        o.form = this.buffs.transformForm;
        o.interval = this.attackInterval || 0; // Sekunden zwischen Angriffen (0.7 F2: Aufleuchten bei hohem Tempo schwächer)
        o.attack = this.getBasicAttack(); // echte Trefferfläche (Paladin zeichnet sie, 0.9 P2b)
        o.side = this.swingSide;
        o.wrath = !!(this.faith && this.faith.wrath > 0);
        o.path = this.darkPath(); // dunkler Weg (Paladin); nach dem Zurücksetzen der Talente sofort wieder hell
        G.equipmentLook.draw(ctx, this.look, this.classDef, x, y - bob, this.radius, this.aimAngle, this.attackAngle, this.attackProgress(), o);
      } else {
        if (G.equipmentLook) G.equipmentLook.drawPlainFeet(ctx, this.classDef, x, y, this.radius, this.aimAngle, this.walkPhase);
        G.classVisuals.draw(ctx, this.classDef, x, y - bob, this.radius, this.aimAngle, this.attackAngle, this.attackProgress(), this.foxLook);
      }
      if (tScale !== 1) ctx.restore();
      if (this.hurtFlash > 0) {
        ctx.beginPath();
        ctx.arc(x, y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 60, 60, 0.5)';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    serialize() {
      return {
        x: Math.round(this.x * 100) / 100,
        y: Math.round(this.y * 100) / 100,
        classId: this.classId,
        hp: Math.round(this.hp * 10) / 10,
        mana: Math.round(this.mana * 10) / 10,
      };
    }

    deserialize(data) {
      if (!data || !Number.isFinite(data.x) || !Number.isFinite(data.y)) {
        throw new Error('Ungültige Spielerposition');
      }
      if (data.classId == null) {
        this.clearClass();
      } else if (Object.prototype.hasOwnProperty.call(G.classes, data.classId)) {
        this.setClass(data.classId);
        if (Number.isFinite(data.hp)) this.hp = clamp(data.hp, 1, this.maxHp);
        if (Number.isFinite(data.mana) && !this.classDef.faith) this.mana = clamp(data.mana, 0, this.maxMana); // Glaube: nach dem Laden Startwert
      } else {
        throw new Error(`Unbekannte Klasse: ${data.classId}`);
      }
      this.setPosition(data.x, data.y);
    }
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  G.Player = Player;
})();
