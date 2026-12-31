// Wellensystem: stellt Wellen aus den Gegnerdaten zusammen, lässt Gegner außerhalb des
// Bildschirms erscheinen, erkennt Wellenende, Bosswellen und Niederlage. Wird gespeichert.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // Tempo der langsamsten Klasse (Deckel für das Gegnertempo pro Welle) – einmal aus den Klassendaten
  let slowestClassSpeed = 0;
  function slowestSpeed() {
    if (!slowestClassSpeed && G.classes) slowestClassSpeed = Math.min(...Object.values(G.classes).map((c) => c.stats.speed));
    return slowestClassSpeed || Infinity;
  }

  class WaveSystem {
    // callbacks: onWaveStart(wave, info), onWaveComplete(wave), onDefeat(wave)
    constructor({ config, enemySystem, player, camera, world, callbacks }) {
      this.cfg = config;
      this.enemySystem = enemySystem;
      this.player = player;
      this.camera = camera;
      this.world = world;
      this.callbacks = callbacks || {};
      this.worlds = null; // optional: WorldSystem (Monsterauswahl, Boss, Schwierigkeit, Belohnungen)
      this.queue = [];
      this.mode = 'main'; // 'floor' = Turm-Ebenen (enterFloors)
      this.floorSource = null;
      this.floorIsBoss = null;
      this.floor = 0;
      this.floorPlan = null;
      this.pushes = [];
      this.scaling = this.scalingFor(1);
      this._spawnPos = { x: 0, y: 0 };
      // Fußvolk im Turm (0.6.1, js/data/tower.js fodder): eigener Zähler neben der Warteschlange; Optionen einmal angelegt (keine Allokation je Spawn)
      this.fodder = null;
      this.fodderQ = 0;
      this.fodderPushes = [];
      this.fodderFirst = false;
      this.fodderMiss = 0;
      this.refillMiss = 0; // Turm Stufe II/III (0.7.1): Takte ohne Platz weit genug von der Figur (nur Laufzeit, nicht gespeichert)
      this._fodderPos = { x: 0, y: 0 };
      this._fodderOpts = { fodder: true, noReward: true, summoned: true, hpFactor: 1, dmgFactor: 1, plain: true };
      this.encircleTimer = 0;     // > 0: Sekunden bis zur Umzingelung dieser Welle
      this.encircleWarned = false;
      this.lastEncircleWave = -10;
      this.reset();
    }

    reset() {
      this.wave = 1;
      this.bestWave = 0; // höchste abgeschlossene Welle
      this.prepare(this.cfg.firstCountdown);
    }

    // Countdown bis zum (Neu-)Start der aktuellen Welle
    prepare(seconds) {
      this.state = 'countdown';
      this.countdown = seconds;
      this.queue.length = 0;
      this.fodderQ = 0;
      this.encircleTimer = 0;
    }

    // ---------- Formeln (rein, testbar) ----------

    // Leben/Schaden rechnen mit dem Wellen-Versatz der Welt (waveOffset), Belohnungen mit der echten Welle.
    // damageMult = Standardgegner (× normalDamageFactor), bossDamageMult = Bosse/Mini-Bosse (ohne diesen Faktor).
    // worldDef (optional, Turm): diese Welt statt der aktuellen (Ankerwelt der Ebenen-Kurve); sonst unverändert die aktuelle Welt.
    scalingFor(wave, worldDef) {
      const s = this.cfg.scaling;
      const w = wave - 1;
      const def = worldDef || (this.worlds ? this.worlds.current() : null);
      const e = w + (def ? def.waveOffset || 0 : 0);
      const enemyDamage = (1 + s.damagePerWave * e) * (G.balance ? G.balance.enemyDamage : 1);
      const scaling = {
        hpMult: (1 + s.hpPerWave * e) * (G.balance ? G.balance.enemyHp : 1), // globaler Faktor: js/data/balance.js
        damageMult: enemyDamage * (s.normalDamageFactor || 1),
        bossDamageMult: enemyDamage,
        rewardMult: 1 + s.rewardPerWave * w,
        bossHpMult: (1 + s.bossHpPerWave * e) * (G.balance ? G.balance.enemyHp : 1),
        speedMult: 1 + (s.speedPerWave || 0) * e,                           // Gegnertempo pro Welle (Enemy.spawn)
        speedCap: s.speedCapFactor ? s.speedCapFactor * slowestSpeed() : Infinity,
        affixSpeedCap: G.affixData && G.affixData.speedCapFactor ? G.affixData.speedCapFactor * slowestSpeed() : Infinity, // Entfesselte „schnell“/„rasend“
        itemLevel: wave, // Gegenstandsstufe der Drops
        rarityBoost: 0,  // bessere Item-Seltenheit (Welt-Belohnung)
        // Entfesselte Gegner (0.5): effektive Welle inkl. waveOffset, Welt, Mini-Boss- und Bosswelle gesperrt (js/systems/affixes.js)
        affixWave: e + 1,
        affixWorld: def ? def.id : null,
        affixBlocked: this.isMiniBossWave(wave),
        affixBossWave: this.isBossWave(wave),
      };
      if (def) {
        const diff = def.difficulty;
        const rew = def.rewards;
        scaling.hpMult *= diff.hp;
        scaling.bossHpMult *= diff.hp;
        scaling.damageMult *= diff.damage;
        scaling.bossDamageMult *= diff.damage;
        // Optional (Daten der Welt): Zuwachs je Welle, zusammengesetzt – Endgame-Welten werden steil schwerer
        if (diff.growth) {
          const gh = Math.pow(1 + (diff.growth.hp || 0), w);
          const gd = Math.pow(1 + (diff.growth.damage || 0), w);
          scaling.hpMult *= gh;
          scaling.bossHpMult *= gh;
          scaling.damageMult *= gd;
          scaling.bossDamageMult *= gd;
        }
        // Spätes Wachstum (0.9 P3b, Daten: scaling.late) – Hauptwelten ohne eigenes growth, nur echte Wellen (ohne worldDef: die
        // Turm-Kurve hat eigene Werte)
        const late = s.late;
        if (late && !worldDef && !diff.growth && e > late.from) {
          const q = (e - late.from) * (e - late.from);
          scaling.hpMult *= 1 + late.hp * q;
          scaling.bossHpMult *= 1 + late.hp * q;
          scaling.damageMult *= 1 + late.damage * q;
          scaling.bossDamageMult *= 1 + late.damage * q;
          scaling.rewardMult *= 1 + late.reward * q;
        }
        scaling.rewardMult *= rew.multiplier;
        // 0.6 Etappe S (M1): optional Gegenstandsstufe je Welle (MIMO: 18 + 4·Welle), sonst Welle + Bonus wie bisher
        scaling.itemLevel = wave * (rew.itemLevelPerWave || 1) + rew.itemLevelBonus;
        scaling.rarityBoost = rew.rarityBoost;
      }
      return scaling;
    }

    // Welle, nach der sich die Gegner-Freischaltung richtet (in schwereren Welten höher)
    effectiveWave(wave) {
      return wave + (this.worlds ? this.worlds.tierOffset() : 0);
    }

    budgetFor(wave) {
      const b = this.cfg.budget;
      return b.base + b.linear * wave + b.quadratic * wave * wave;
    }

    isBossWave(wave) {
      return wave % this.cfg.bossEvery === 0;
    }

    isMiniBossWave(wave) {
      return wave % this.cfg.bossEvery === this.cfg.miniBossOffset;
    }

    bossFor(wave) {
      if (this.worlds) return this.worlds.bossId(); // jede Welt hat ihren eigenen Boss
      const rot = this.cfg.bossRotation;
      return rot[(wave / this.cfg.bossEvery - 1) % rot.length];
    }

    maxAliveFor(wave) {
      const s = this.cfg.spawn;
      return Math.min(s.maxAliveCap, s.maxAliveBase + s.maxAlivePerWave * (wave - 1));
    }

    // Zusammensetzung einer Welle: { boss, miniboss, enemies: [ids] }
    compose(wave) {
      let budget = this.budgetFor(wave);
      let boss = null;
      let miniboss = null;
      if (this.isBossWave(wave)) {
        boss = this.bossFor(wave);
        budget *= this.cfg.bossWaveBudgetFactor;
      } else if (this.isMiniBossWave(wave)) {
        const eff = this.effectiveWave(wave);
        let pool;
        if (this.worlds) {
          const list = this.worlds.minibossIds().map((id) => G.enemies[id]);
          pool = list.filter((d) => d.spawn.minWave <= eff);
          if (pool.length === 0) pool = list.slice(0, 1);
        } else {
          pool = Object.values(G.enemies).filter((d) => d.category === 'miniboss' && d.spawn && !d.tower && d.spawn.minWave <= wave); // Turm-Mini-Bosse (T4 A3) nur im Turm
        }
        if (pool.length > 0) {
          // Neuester freigeschalteter Mini-Boss ist am wahrscheinlichsten
          pool.sort((a, b) => a.spawn.minWave - b.spawn.minWave);
          miniboss = Math.random() < 0.6 ? pool[pool.length - 1].id : pool[Math.floor(Math.random() * pool.length)].id;
          budget *= this.cfg.miniBossWaveBudgetFactor;
        }
      }

      let candidates;
      if (this.worlds) {
        // Monsterauswahl der Welt; freigeschaltet nach "effektiver" Welle
        const eff = this.effectiveWave(wave);
        const pool = this.worlds.enemyPool().map((id) => G.enemies[id]).filter((d) => d && d.spawn && d.spawn.threat);
        candidates = pool.filter((d) => d.spawn.minWave <= eff);
        if (candidates.length === 0) candidates = pool.slice().sort((a, b) => a.spawn.threat - b.spawn.threat).slice(0, 2);
      } else {
        candidates = Object.values(G.enemies).filter((d) => d.spawn && d.spawn.threat && d.spawn.minWave <= wave && !d.tower); // Turm-Gegner (0.6 T3) nur im Turm
      }
      return { boss, miniboss, enemies: this.composeFrom(budget, candidates, 0, null) };
    }

    // Gegnerliste aus einem Budget (gewichtete Auswahl, dann gemischt). Auch für die Turm-Ebenen (0.6): eliteShare = Anteil der
    // Auswahl aus elites (nur wenn > 0 – das Hauptspiel ruft mit 0 und würfelt genau wie vorher).
    composeFrom(budget, candidates, eliteShare, elites) {
      const enemies = [];
      let guard = 500;
      while (budget > 0 && guard-- > 0) {
        let from = candidates;
        if (eliteShare > 0 && elites && elites.length && Math.random() < eliteShare) {
          const e = elites.filter((d) => d.spawn.threat <= budget);
          if (e.length) from = elites;
        }
        const affordable = from.filter((d) => d.spawn.threat <= budget);
        if (affordable.length === 0) break;
        let total = 0;
        for (const d of affordable) total += d.spawn.weight;
        let roll = Math.random() * total;
        let pick = affordable[affordable.length - 1];
        for (const d of affordable) {
          roll -= d.spawn.weight;
          if (roll <= 0) {
            pick = d;
            break;
          }
        }
        enemies.push(pick.id);
        budget -= pick.spawn.threat;
      }
      // Mischen, damit Typen nicht blockweise kommen
      for (let i = enemies.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = enemies[i];
        enemies[i] = enemies[j];
        enemies[j] = t;
      }
      return enemies;
    }

    // ---------- Ablauf ----------

    startWave() {
      if (this.mode === 'floor') return this._startFloor();
      const comp = this.compose(this.wave);
      this.scaling = this.scalingFor(this.wave);
      this.queue = comp.enemies;
      this.spawnTimer = 0.5;
      this.enemySystem.maxAlive = this.maxAliveFor(this.wave);
      this.state = 'active';

      const featuredId = comp.boss || comp.miniboss;
      this._planEncircle(!!featuredId);
      if (featuredId) {
        const pos = this._findSpawnPosition(G.enemies[featuredId].radius);
        // Begegnung (0.7 WB0): der Weltboss kommt jede bossEvery-te Welle – Welle 20 = 2. Begegnung (Mini-Bosse und Turm: immer 1)
        const encounter = comp.boss ? Math.max(1, Math.floor(this.wave / this.cfg.bossEvery)) : 1;
        this.enemySystem.spawnEnemy(featuredId, pos.x, pos.y, this.scaling, encounter > 1 ? { encounter } : undefined);
      }
      if (this.callbacks.onWaveStart) {
        this.callbacks.onWaveStart(this.wave, {
          boss: comp.boss ? G.enemies[comp.boss] : null,
          miniboss: comp.miniboss ? G.enemies[comp.miniboss] : null,
          count: comp.enemies.length + (featuredId ? 1 : 0),
        });
      }
    }

    update(dt) {
      if (this.state === 'defeat' || this.state === 'idle') return; // idle: Turm zwischen Ebenen / Rast (nichts läuft)
      if (this.player.dead) {
        this._defeat();
        return;
      }
      if (this.state === 'countdown') {
        this.countdown -= dt;
        if (this.countdown <= 0) this.startWave();
        return;
      }

      // active
      const floor = this.mode === 'floor';
      const sw = floor ? this.floorPlan.spawnWave : this.wave; // Spawntempo im Turm nach der Ankerwelle
      if (floor && this.queue.length === 0 && this.fodderQ === 0 && this.pushes.length > 0 && this.enemySystem.aliveCount() <= this.floorPlan.nextPushAt) {
        this.queue = this.pushes.shift(); // nächster Schub
        if (this.fodderPushes.length) this.fodderQ += this.fodderPushes.shift(); // Fußvolk dieses Schubs
        this.fodderFirst = false;
        this.spawnTimer = Math.min(this.spawnTimer, 0.4);
      }
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && (this.queue.length > 0 || (floor && this.fodderQ > 0))) {
        const s = this.cfg.spawn;
        const rf = floor ? this.floorPlan.refill : null; // Turm Stufe II/III (0.7.1): sofort nachrücken, nie direkt neben der Figur
        const group = rf ? rf.group : Math.min(s.groupMax, 1 + Math.floor((sw - 1) / s.groupPerWaves));
        const cap = floor ? this.floorPlan.eliteCap : null; // Turm-Eliten E4 (T4 A3): ohne Platz zurückgestellt (an den Anfang der Liste = kommt zuletzt dran)
        for (let k = 0; k < group && this.queue.length > 0 && this.enemySystem.canSpawnMore(); k++) {
          const id = this.queue.pop();
          if (cap && !this.enemySystem.eliteAllowed(id, cap)) {
            this.queue.unshift(id);
            continue;
          }
          const pos = this._findSpawnPosition(G.enemies[id].radius);
          if (rf && !this._refillSpot(G.enemies[id], pos, rf)) {
            this.queue.push(id); // kein Platz weit genug weg: im nächsten Takt wieder versuchen
            break;
          }
          this.enemySystem.spawnEnemy(id, pos.x, pos.y, this.scaling);
        }
        if (floor && this.fodderQ > 0 && this.fodder) this._spawnFodder();
        this.spawnTimer = rf ? rf.every : Math.max(s.intervalMin, s.intervalStart - s.intervalPerWave * (sw - 1));
      }
      if (this.encircleTimer > 0) this._updateEncircle(dt);
      if (floor) this._updateOvertime(dt);

      if (this.allSpawned() && this.enemySystem.aliveCount() === 0) this._complete();
    }

    // Alle Gegner der Welle/Ebene sind erschienen (im Turm: auch alle Schübe und das Fußvolk)
    allSpawned() {
      return this.queue.length === 0 && (this.mode !== 'floor' || (this.pushes.length === 0 && this.fodderQ === 0 && this.fodderPushes.length === 0));
    }

    // Fußvolk (0.6.1): höchstens group je Takt (erster Schub firstGroup), nie näher als minDist am Spieler (sonst im nächsten Takt)
    _spawnFodder() {
      const fd = this.fodder, o = this._fodderOpts, p = this.player;
      const r = G.enemies[fd.id].radius;
      o.hpFactor = fd.hp; o.dmgFactor = fd.dmg || 1; o.plain = fd.plain;
      const n = this.fodderFirst ? fd.firstGroup : fd.group;
      for (let k = 0; k < n && this.fodderQ > 0 && this.enemySystem.canSpawnMore(); k++) {
        const pos = this._findSpawnPosition(r);
        if (G.obstacles.active) { const q = this.enemySystem._spawnSpot(G.enemies[fd.id], pos.x, pos.y, this._fodderPos); pos.x = q.x; pos.y = q.y; } // Turm-Raum: Abstand erst nach der Platzkorrektur prüfen
        const dx = pos.x - p.x, dy = pos.y - p.y;
        if (dx * dx + dy * dy < fd.minDist * fd.minDist) { // kein Platz weit genug weg: nach 20 Takten verfällt der Rest (Ebene endet sicher)
          if (++this.fodderMiss > 20) this.fodderQ = 0;
          break;
        }
        if (!this.enemySystem.spawnEnemy(fd.id, pos.x, pos.y, this.scaling, o)) break;
        this.fodderQ--;
        this.fodderMiss = 0;
      }
    }

    // Nachrücken Stufe II/III (0.7.1): Platz am Rand nach der Raum-Korrektur mindestens rf.minDist von der Figur entfernt?
    // Nach rf.maxMiss Takten ohne solchen Platz gilt der weiteste gefundene (die Ebene endet immer). pos wird angepasst.
    // refillMiss zählt über alle Gegner und fällt erst bei Erfolg auf 0: der nächste Gegner kommt spätestens nach maxMiss · every Sekunden.
    _refillSpot(def, pos, rf) {
      if (G.obstacles.active) { const q = this.enemySystem._spawnSpot(def, pos.x, pos.y, this._fodderPos); pos.x = q.x; pos.y = q.y; }
      const p = this.player, dx = pos.x - p.x, dy = pos.y - p.y;
      if (dx * dx + dy * dy >= rf.minDist * rf.minDist || ++this.refillMiss > rf.maxMiss) {
        this.refillMiss = 0;
        return true;
      }
      return false;
    }

    // Ab so vielen Restgegnern Randpfeile (waveHud): Hauptspiel 5, Turm markAt (3)
    markAt() {
      return this.mode === 'floor' ? this.floorPlan.markAt : 5;
    }

    isBossNow() {
      if (this.mode !== 'floor') return this.isBossWave(this.wave);
      if (this.floorPlan) return !!this.floorPlan.boss;
      return !!(this.floorIsBoss && this.floorIsBoss(this.floor)); // Countdown vor der Ebene
    }

    // ---------- Turm (0.6): Ebenen statt Wellen ----------
    // mode 'main' | 'floor'. Im Ebenen-Modus bleiben wave und bestWave unangetastet (Hauptspiel), keine Umzingelung;
    // source(floor) liefert den Plan (TowerSystem.planFloor). Rückrufe: onFloorStart(floor, plan), onFloorComplete(floor),
    // onFloorDefeat(floor) statt der Wellen-Rückrufe. isBoss(floor) (optional): Boss-Ebene schon im Countdown erkennen.
    enterFloors(source, floor, countdown, isBoss) {
      this.mode = 'floor';
      this.floorSource = source;
      this.floorIsBoss = isBoss || null;
      this.floor = floor;
      this.floorPlan = null;
      this.pushes = [];
      this.prepare(countdown);
    }

    // Nächste Ebene nach dem Übergang (Countdown)
    nextFloor(floor, countdown) {
      if (this.mode !== 'floor') return;
      this.floor = floor;
      this.floorPlan = null; // Plan der neuen Ebene entsteht erst beim Start (isBossNow/markAt fangen null ab)
      this.prepare(countdown);
    }

    // Turm ruht (Rast, Ergebnis): nichts spawnt, nichts schließt ab. lost = Lauf endete ohne geschaffte Ebene (Ergebnis nach Tod/Aufgabe):
    // die Anzeige zeigt dann kein „Ebene geschafft“
    idle(lost = false) {
      this.state = 'idle';
      this.idleLost = lost;
      this.queue.length = 0;
      if (this.pushes) this.pushes.length = 0;
      this.fodderQ = 0;
      this.fodderPushes.length = 0;
      this.encircleTimer = 0;
    }

    // Zurück ins Hauptspiel: die angefangene Welle startet mit Countdown neu (wie nach dem Laden)
    leaveFloors(countdown) {
      this.mode = 'main';
      if (this.enemySystem) this.enemySystem.capFree = null; // Hauptwelten unverändert: Teilungen/Beschwörungen ohne Grenze
      this.floorSource = null;
      this.floorIsBoss = null;
      this.floor = 0;
      this.floorPlan = null;
      if (this.pushes) this.pushes.length = 0;
      this.scaling = this.scalingFor(this.wave);
      this.prepare(countdown === undefined ? this.cfg.restartCountdown : countdown);
    }

    _startFloor() {
      const plan = this.floorSource(this.floor);
      this.floorPlan = plan;
      this.scaling = plan.scaling;
      this.pushes = plan.pushes.slice(1);
      this.queue = plan.pushes[0].slice();
      const fd = plan.fodder || null;
      this.fodder = fd;
      this.fodderPushes.length = 0;
      if (fd) for (let k = 1; k < fd.pushes.length; k++) this.fodderPushes.push(fd.pushes[k]);
      this.fodderQ = fd ? fd.pushes[0] : 0;
      this.fodderFirst = true;
      this.fodderMiss = 0;
      this.refillMiss = 0;
      this.enemySystem.capFree = plan.capFree || null; // Grenze auch für Teilungen/Beschwörungen (0.7.1)
      this.spawnTimer = 0.5;
      this.enemySystem.maxAlive = plan.maxAlive;
      this.state = 'active';
      this.encircleTimer = 0;
      this.floorTime = 0;
      this.overtimeTimer = 0;
      this.overtimeSteps = 0;
      const featuredId = plan.boss || plan.miniboss;
      if (featuredId) {
        const pos = this._findSpawnPosition(G.enemies[featuredId].radius);
        if (plan.bossAt) { // eigener Turm-Boss/Mini-Boss (0.6 T4): fester Startpunkt aus den Boss-Daten (relativ zur Raummitte)
          pos.x = this.enemySystem.world.width / 2 + plan.bossAt[0];
          pos.y = this.enemySystem.world.height / 2 + plan.bossAt[1];
        }
        // geliehen und eigene Turm-Bosse: keine Trophäe, Kill zählt als Kategorie 'tower'
        this.enemySystem.spawnEnemy(featuredId, pos.x, pos.y, this.scaling, { borrowed: true });
      }
      if (this.callbacks.onFloorStart) this.callbacks.onFloorStart(this.floor, plan);
    }

    // Gegen Verstecken: nach afterFactor × Sollzeit alle everySec Sekunden +step Tempo/Schaden der lebenden Gegner
    _updateOvertime(dt) {
      const o = this.floorPlan.overtime;
      this.floorTime += dt;
      if (this.floorTime < this.floorPlan.targetSec * o.afterFactor) return;
      this.overtimeTimer -= dt;
      if (this.overtimeTimer > 0) return;
      this.overtimeTimer = o.everySec;
      this.overtimeSteps++;
      this.enemySystem.overtime(o.step);
      if (this.callbacks.onFloorOvertime) this.callbacks.onFloorOvertime(this.overtimeSteps);
    }

    // ---------- Umzingelung ----------

    // Beim Wellenstart: kommt in dieser Welle eine Umzingelung? (Daten: cfg.encircle)
    _planEncircle(bossWave) {
      const c = this.cfg.encircle;
      this.encircleTimer = 0;
      this.encircleWarned = false;
      if (!c || bossWave || this.wave < c.fromWave || this.wave - this.lastEncircleWave < 2) return;
      if (this.queue.length < c.countMin || Math.random() >= c.chance) return;
      this.encircleTimer = c.delay;
      this.lastEncircleWave = this.wave;
    }

    _updateEncircle(dt) {
      const c = this.cfg.encircle;
      this.encircleTimer -= dt;
      if (!this.encircleWarned && this.encircleTimer <= c.warning) {
        this.encircleWarned = true;
        if (this.callbacks.onEncircleWarning) this.callbacks.onEncircleWarning();
      }
      if (this.encircleTimer <= 0) {
        this.encircleTimer = 0;
        this.encircle();
      }
    }

    // Ring aus Gegnern der Warteschlange gleichmäßig um den Spieler. Gibt die Anzahl zurück.
    encircle() {
      const c = this.cfg.encircle;
      const p = this.player;
      const want = Math.min(this.queue.length, c.countMin + Math.floor(Math.random() * (c.countMax - c.countMin + 1)));
      const offset = Math.random() * TAU;
      let n = 0;
      for (let k = 0; k < want && this.enemySystem.canSpawnMore(); k++) {
        const id = this.queue.pop();
        const r = G.enemies[id].radius;
        const ang = offset + (TAU * k) / want;
        const x = Math.max(r, Math.min(this.world.width - r, p.x + Math.cos(ang) * c.radius));
        const y = Math.max(r, Math.min(this.world.height - r, p.y + Math.sin(ang) * c.radius));
        this.enemySystem.spawnEnemy(id, x, y, this.scaling);
        n++;
      }
      return n;
    }

    _complete() {
      if (this.mode === 'floor') {
        // Ebene geschafft: heilen wie zwischen zwei Wellen, dann ruhen – main.js entscheidet (nächste Ebene, Rast, Ende)
        this.player.heal(this.player.maxHp * this.cfg.waveClearHeal);
        this.idle();
        if (this.callbacks.onFloorComplete) this.callbacks.onFloorComplete(this.floor);
        return;
      }
      const finished = this.wave;
      this.bestWave = Math.max(this.bestWave, finished);
      this.player.heal(this.player.maxHp * this.cfg.waveClearHeal);
      this.wave++;
      this.prepare(this.cfg.breakDuration);
      if (this.callbacks.onWaveComplete) this.callbacks.onWaveComplete(finished);
    }

    _defeat() {
      this.state = 'defeat';
      this.queue.length = 0;
      this.fodderQ = 0;
      this.fodderPushes.length = 0;
      this.enemySystem.clear();
      if (this.mode === 'floor') {
        if (this.pushes) this.pushes.length = 0;
        if (this.callbacks.onFloorDefeat) this.callbacks.onFloorDefeat(this.floor);
        return;
      }
      if (this.callbacks.onDefeat) this.callbacks.onDefeat(this.wave);
    }

    restartWave() {
      this.prepare(this.cfg.restartCountdown);
    }

    remainingEnemies() {
      let n = this.queue.length + this.enemySystem.aliveCount();
      if (this.mode === 'floor') {
        for (let k = 0; k < this.pushes.length; k++) n += this.pushes[k].length;
        n += this.fodderQ; // Fußvolk (0.6.1)
        for (let k = 0; k < this.fodderPushes.length; k++) n += this.fodderPushes[k];
      }
      return n;
    }

    // Knapp außerhalb des sichtbaren Bereichs, mit Mindestabstand zum Spieler
    _findSpawnPosition(radius) {
      const s = this.cfg.spawn;
      const cam = this.camera;
      const p = this.player;
      const ring = Math.sqrt(cam.viewWidth * cam.viewWidth + cam.viewHeight * cam.viewHeight) / 2 + s.edgeMargin;
      const out = this._spawnPos;
      let best = -1;
      for (let tries = 0; tries < 12; tries++) {
        const ang = Math.random() * TAU;
        const x = Math.max(radius, Math.min(this.world.width - radius, p.x + Math.cos(ang) * ring));
        const y = Math.max(radius, Math.min(this.world.height - radius, p.y + Math.sin(ang) * ring));
        const d = Math.hypot(x - p.x, y - p.y);
        if (d > best) {
          best = d;
          out.x = x;
          out.y = y;
        }
        if (d >= s.minDistance) break;
      }
      return out;
    }

    serialize() {
      return { wave: this.wave, bestWave: this.bestWave };
    }

    deserialize(d) {
      this.wave = Number.isInteger(d.wave) && d.wave >= 1 ? d.wave : 1;
      this.bestWave = Number.isInteger(d.bestWave) && d.bestWave >= 0 ? d.bestWave : 0;
      this.prepare(this.cfg.firstCountdown); // angefangene Wellen starten nach dem Laden neu
    }
  }

  G.WaveSystem = WaveSystem;
})();
