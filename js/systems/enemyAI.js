// Gegner-KI: Bewegung (Verhalten), Auswahl und Ausführung von Aktionen (Angriffe, Fähigkeiten,
// Boss-Muster). Arbeitet nur mit Daten aus js/data/enemies.js und der EnemySystem-Schnittstelle:
//   sys.player, sys.world, sys.spawnHostile(), sys.spawnGroundAoe(), sys.spawnEnemy(),
//   sys.countMinions(), sys.canSpawnMore(), sys.spawnEffect(), sys.onBossEnrage(), sys.onBossPhase() (optional, seit 0.4)
//   sys.hazards (js/systems/worldHazards.js): Blitze für groundStrike, strikeLine und explode mit chain (seit 0.4)
//   Patch 0.3 (optional): sys.targetFor(e, dt), sys.damageTarget(), sys.hitArea(), sys.touching() –
//   Ziel ist der Spieler oder ein Verbündeter (e.target); Flächenangriffe treffen alle.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  const RECOVER = Object.freeze({
    melee: 0.25, shoot: 0.2, explode: 0, charge: 0.5, blink: 0.3,
    summon: 0.3, nova: 0.3, slam: 0.4, spiral: 0.3, barrage: 0.3, groundStrike: 0.4, strikeLine: 0.5,
    tornado: 0.4, vortex: 0.6, rods: 0.5, mapPattern: 0.5,
  });
  const SPOT_MARGIN = 60; // Blitzstäbe und Wirbel nie direkt am Kartenrand

  function setSpot(e, k, x, y, world) {
    e.spots[2 * k] = Math.max(SPOT_MARGIN, Math.min(world.width - SPOT_MARGIN, x));
    e.spots[2 * k + 1] = Math.max(SPOT_MARGIN, Math.min(world.height - SPOT_MARGIN, y));
  }

  // Orte für rods (Ring um das Ziel) und tornado (Fächer vor dem Gegner): beim Ausholen festgelegt,
  // die Vorschau (enemyVisuals) zeigt genau diese Punkte
  function planSpots(e, a, sys) {
    const t = target(e, sys);
    const n = Math.min(a.count || 1, e.spots.length / 2);
    e.spotCount = n;
    if (a.type === 'rods') {
      const rot = Math.random() * TAU;
      for (let k = 0; k < n; k++) {
        const ang = rot + (TAU * k) / n;
        setSpot(e, k, t.x + Math.cos(ang) * a.ring, t.y + Math.sin(ang) * a.ring, sys.world);
      }
      return;
    }
    const base = Math.atan2(t.y - e.y, t.x - e.x);
    const d = e.radius + a.tornado.radius + 30;
    for (let k = 0; k < n; k++) {
      const ang = base + (k - (n - 1) / 2) * 0.9;
      setSpot(e, k, e.x + Math.cos(ang) * d, e.y + Math.sin(ang) * d, sys.world);
    }
  }

  // Aktuelles Ziel (Spieler oder Verbündeter, gesetzt in update über sys.targetFor)
  function target(e, sys) {
    return e.target || sys.player;
  }

  function hitTarget(sys, t, amount, effect, attacker) {
    return sys.damageTarget ? sys.damageTarget(t, amount, effect, attacker) : t.takeDamage(amount, effect, attacker);
  }

  // Flächenschaden um (x, y): Spieler und Verbündete
  function hitArea(sys, x, y, radius, amount, effect, attacker) {
    if (sys.hitArea) return sys.hitArea(x, y, radius, amount, effect, attacker);
    const p = sys.player;
    const dx = p.x - x;
    const dy = p.y - y;
    return dx * dx + dy * dy <= (radius + p.radius) * (radius + p.radius) ? p.takeDamage(amount, effect, attacker) : 0;
  }

  // Einzige Grenzfunktion der Gegner: Raumgrenze und (im Turm-Raum) Hindernisse – außer während des Durchlasses nach dem
  // Hängenbleiben (obsGhost, enemySystem.update)
  function clampToWorld(e, world) {
    const r = e.radius;
    if (e.x < r) e.x = r;
    else if (e.x > world.width - r) e.x = world.width - r;
    if (e.y < r) e.y = r;
    else if (e.y > world.height - r) e.y = world.height - r;
    const O = G.obstacles;
    if (O.active) O.resolve(e, e.obsGhost > 0); // Durchlass: durch feste Hindernisse, nie durch Gräben (Lava)
  }

  // Sichtlinie zum Ziel (nur im Raum mit Hindernissen; sonst immer frei)
  function canSee(e, t) {
    const O = G.obstacles;
    return !O.active || O.sight(e.x, e.y, t.x, t.y);
  }
  const steerOut = { x: 0, y: 0 };
  const blinkOut = { x: 0, y: 0 };
  const STEER_LOOK = 70; // Vorausschau der Umleitung in px (zusätzlich zum Radius)

  // ---------- Bewegung ----------

  function chaseStopDistance(e, p) {
    const a = e.def.attack;
    if (a.type === 'melee') return e.radius + p.radius + a.range * 0.8;
    if (a.type === 'explode') return e.radius + p.radius + a.triggerRange * 0.5;
    return e.radius + p.radius;
  }

  function moveBehavior(e, dt, p, dx, dy, dist) {
    const def = e.def;
    const nx = dist > 0 ? dx / dist : 0;
    const ny = dist > 0 ? dy / dist : 0;
    let mx = 0;
    let my = 0;
    let speedFactor = 1;

    switch (def.behavior) {
      case 'zigzag': {
        if (dist > chaseStopDistance(e, p)) {
          const wave = Math.sin(e.animTime * 6) * 0.9;
          mx = nx - ny * wave;
          my = ny + nx * wave;
          const len = Math.sqrt(mx * mx + my * my) || 1;
          mx /= len;
          my /= len;
        }
        break;
      }
      case 'kite':
      case 'boss': {
        const m = def.movement;
        if (!canSee(e, p)) { // hinter einer Säule: nie verstecken – auf das Ziel zu, bis die Sicht frei ist
          mx = nx;
          my = ny;
          break;
        }
        e.strafeTimer -= dt;
        if (e.strafeTimer <= 0) {
          e.strafeDir = -e.strafeDir;
          e.strafeTimer = 1.5 + Math.random() * 2;
        }
        if (dist < m.minRange) {
          mx = -nx;
          my = -ny;
        } else if (dist > m.maxRange) {
          mx = nx;
          my = ny;
        } else {
          // Seitwärts kreisen, leicht Richtung Wunschabstand korrigieren
          const correction = (dist - m.preferredRange) / (m.maxRange - m.minRange);
          mx = -ny * e.strafeDir + nx * correction;
          my = nx * e.strafeDir + ny * correction;
          speedFactor = 0.6;
        }
        break;
      }
      default: // chase
        if (dist > chaseStopDistance(e, p)) {
          mx = nx;
          my = ny;
        }
    }

    const step = e.speed * speedFactor * e.slowFactor * dt;
    const O = G.obstacles;
    if (O.active && e.obsGhost <= 0 && (mx !== 0 || my !== 0)) { // Umleitung um Hindernisse (auch beim Rückzug)
      const len = Math.sqrt(mx * mx + my * my);
      O.steer(e, mx / len, my / len, e.radius + STEER_LOOK, steerOut, p.x, p.y);
      mx = steerOut.x * len;
      my = steerOut.y * len;
    }
    e.moveWant = step * Math.sqrt(mx * mx + my * my); // Wunschschritt dieses Ticks (Hängenbleiben, enemySystem.update)
    e.x += mx * step;
    e.y += my * step;
  }

  // ---------- Aktionen ----------

  function canUse(e, a, dist, sys) {
    const p = target(e, sys);
    switch (a.type) {
      case 'melee': return dist <= a.range + e.radius + p.radius;
      case 'shoot': return dist <= a.range && canSee(e, p); // Geschosse prallen an Hindernissen ab: nur mit Sichtlinie
      case 'explode': return dist <= a.triggerRange + e.radius + p.radius;
      case 'charge': return a.minRange === undefined || (dist >= a.minRange && dist <= a.maxRange);
      case 'blink':
        if (a.mode === 'away') return dist <= a.maxDist;
        return dist >= a.minDist;
      case 'summon': return sys.countMinions(e.serial) < a.maxMinions && sys.canSpawnMore();
      case 'groundStrike':
      case 'strikeLine': return dist <= a.range && !!sys.hazards && !sys.hazards.busy(a.strike.count * (a.lines || 1));
      case 'tornado': return dist <= a.range && !!sys.hazards && sys.hazards.canAddTornados(a.count || 1);
      case 'vortex': return dist <= a.pullRadius && !!sys.hazards;
      case 'rods': return dist <= a.range && !!sys.hazards && sys.countMinions(e.serial) === 0 && sys.hazards.wallsOf(e.serial) === 0;
      case 'mapPattern': return !!sys.hazards && !sys.hazards.patternBusy(); // ein kartenweites Muster gleichzeitig
      default: // nova, slam, spiral, barrage (Salven nur mit Sichtlinie beim Start)
        return dist <= (a.range || 600) && (!(a.type === 'barrage' || a.type === 'spiral') || canSee(e, p));
    }
  }

  function startAction(e, a, index, sys) {
    e.action = a;
    e.state = 'windup';
    e.stateTime = e.stateDuration = a.windup;
    if (index >= 0) e.cooldowns[index] = (a.cooldown || 0) * e.cooldownMult + a.windup;
    if (a.type === 'charge' || a.type === 'strikeLine') {
      // Richtung wird zu Beginn festgelegt und angezeigt → Spieler kann ausweichen
      const t = target(e, sys);
      e.aimX = t.x;
      e.aimY = t.y;
      e.aimStep = a.strike && sys.hazards ? sys.hazards.lineStep(a.strike) : 0;
      const dx = t.x - e.x;
      const dy = t.y - e.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      e.chargeDirX = dx / len;
      e.chargeDirY = dy / len;
      e.facing = Math.atan2(dy, dx);
    } else if (a.type === 'rods' || a.type === 'tornado') {
      planSpots(e, a, sys); // Vorschau = spätere Stäbe/Wände bzw. Wirbel
    }
  }

  function enterRecover(e, a) {
    e.state = 'recover';
    e.stateTime = e.stateDuration = RECOVER[a.type] || 0.2;
  }

  function actionDamage(e, a) {
    return e.damage * (a.damageMult || 1) * e.markDealt; // Flüche (Talente) senken den Schaden
  }

  function fire(e, sys, angle, a) {
    sys.spawnHostile(
      e.x + Math.cos(angle) * e.radius,
      e.y + Math.sin(angle) * e.radius,
      angle,
      a.projectile,
      actionDamage(e, a),
      a.effect || null
    );
  }

  function executeAction(e, sys) {
    const a = e.action;
    const p = target(e, sys);
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const toPlayer = Math.atan2(dy, dx);

    switch (a.type) {
      case 'melee': {
        let dealt = 0;
        if (a.aoe) {
          // Rundumschlag: trifft Spieler und Verbündete im Umkreis
          dealt = hitArea(sys, e.x, e.y, a.aoe + e.radius, actionDamage(e, a), a.effect || null, e);
        } else if (dist <= a.range + e.radius + p.radius) {
          dealt = hitTarget(sys, p, actionDamage(e, a), a.effect || null, e); // e = Nahkampf-Angreifer (Talente)
        }
        if (a.lifesteal && dealt > 0) e.heal(dealt * a.lifesteal);
        if (a.push && dealt > 0 && p === sys.player) p.pushFrom(e.x, e.y, a.push); // nur wenn der Treffer ankam
        sys.spawnEffect(a.aoe ? 'slam' : 'slash', a.aoe ? e.x : e.x + Math.cos(toPlayer) * e.radius, a.aoe ? e.y : e.y + Math.sin(toPlayer) * e.radius, a.aoe ? a.aoe + e.radius : a.range + 10, 0.25, '#ffffff');
        break;
      }
      case 'shoot': {
        const count = a.count || 1;
        const spread = (a.spread || 0) * DEG;
        for (let k = 0; k < count; k++) {
          const angle = count > 1 ? toPlayer - spread / 2 + (spread * k) / (count - 1) : toPlayer;
          fire(e, sys, angle, a);
        }
        break;
      }
      case 'explode': {
        hitArea(sys, e.x, e.y, a.radius, actionDamage(e, a), a.effect || null, null); // Explosion trifft alle
        e.noReward = true; // selbst gesprengt = keine Belohnung
        e.hp = 0;
        e.alive = false;
        if (a.chain && sys.hazards) sys.hazards.discharge(e.x, e.y, a.radius, a.chain, actionDamage(e, a)); // springt über
        else sys.spawnEffect('explosion', e.x, e.y, a.radius, 0.35, '#ff7a1a');
        return;
      }
      case 'groundStrike': // Einschläge auf der Position des Ziels (Warnkreise, Daten wie beim Wetter)
        if (sys.hazards) sys.hazards.volley(p.x, p.y, a.strike.count, a.strike, actionDamage(e, a));
        break;
      case 'strikeLine': // Linie durch den zu Beginn festgelegten Punkt, lines: 2 = Kreuz
        if (sys.hazards) {
          const line = Math.atan2(e.chargeDirY, e.chargeDirX);
          for (let k = 0; k < (a.lines || 1); k++) sys.hazards.strikeLine(e.aimX, e.aimY, line + (k * Math.PI) / 2, a.strike, actionDamage(e, a), null, k > 0);
        }
        break;
      case 'tornado': // wandernde Wirbel an den angekündigten Orten (count > 1: gefächert)
        if (sys.hazards) {
          for (let k = 0; k < e.spotCount; k++) sys.hazards.tornado(e.spots[2 * k], e.spots[2 * k + 1], a.tornado, actionDamage(e, a), e.serial);
        }
        break;
      case 'mapPattern': // kartenweit um das Ziel (Daten: js/data/mapPatterns.js)
        if (sys.hazards) sys.hazards.mapPattern(G.mapPatterns[a.pattern], p.x, p.y, actionDamage(e, a), e.serial);
        break;
      case 'vortex': // Sog: e.stateDuration s ziehen, dann Druckwelle (updateChannel)
        e.state = 'channel';
        e.stateTime = e.stateDuration = a.duration;
        return;
      case 'rods': { // Blitzstäbe im Ring, benachbarte verbinden sich zu Stromwänden
        if (!sys.hazards) break;
        let first = null;
        let prev = null;
        for (let k = 0; k < e.spotCount; k++) {
          const rod = sys.spawnEnemy(a.minion, e.spots[2 * k], e.spots[2 * k + 1], e.scaling, { summoned: true, ownerSerial: e.serial, noReward: true });
          if (!rod) break;
          sys.spawnEffect('slam', rod.x, rod.y, 30, 0.3, '#ffe98a');
          if (prev) sys.hazards.wall(prev, rod, a.wall, actionDamage(e, a), e.serial);
          else first = rod;
          prev = rod;
        }
        if (first && prev && first !== prev && e.spotCount > 2) sys.hazards.wall(prev, first, a.wall, actionDamage(e, a), e.serial); // Ring schließen
        break;
      }
      case 'charge':
        e.state = 'charge';
        e.stateTime = e.stateDuration = a.duration;
        e.chargeHit = false;
        return;
      case 'blink': {
        let tx;
        let ty;
        const nx = dist > 0 ? dx / dist : 1;
        const ny = dist > 0 ? dy / dist : 0;
        if (a.mode === 'away') {
          tx = e.x - nx * a.distance;
          ty = e.y - ny * a.distance;
        } else if (a.mode === 'behind') {
          const look = p.aimAngle !== undefined ? p.aimAngle : p.facing || 0;
          tx = p.x - Math.cos(look) * (a.distance + e.radius);
          ty = p.y - Math.sin(look) * (a.distance + e.radius);
        } else {
          tx = p.x - nx * (a.distance + e.radius);
          ty = p.y - ny * (a.distance + e.radius);
        }
        sys.spawnEffect('blink', e.x, e.y, e.radius + 10, 0.3, e.def.visual.accent || e.def.visual.eyes);
        if (G.obstacles.active) { // Blink geht durch Hindernisse, landet aber immer frei
          G.obstacles.freeSpot(tx, ty, e.radius, blinkOut);
          tx = blinkOut.x;
          ty = blinkOut.y;
        }
        e.x = e.prevX = tx;
        e.y = e.prevY = ty;
        clampToWorld(e, sys.world);
        e.prevX = e.x;
        e.prevY = e.y;
        sys.spawnEffect('blink', e.x, e.y, e.radius + 10, 0.3, e.def.visual.accent || e.def.visual.eyes);
        break;
      }
      case 'summon': {
        const free = Math.min(a.count, a.maxMinions - sys.countMinions(e.serial));
        const minionDef = G.enemies[a.minion];
        for (let k = 0; k < free; k++) {
          const ang = (TAU * k) / Math.max(1, free) + Math.random() * 0.5;
          const d = e.radius + minionDef.radius + 16;
          sys.spawnEnemy(a.minion, e.x + Math.cos(ang) * d, e.y + Math.sin(ang) * d, e.scaling, { summoned: true, ownerSerial: e.serial });
        }
        sys.spawnEffect('summon', e.x, e.y, e.radius + 30, 0.5, e.def.visual.accent || '#9b59ff');
        break;
      }
      case 'nova': {
        const offset = Math.random() * TAU;
        for (let k = 0; k < a.count; k++) fire(e, sys, offset + (TAU * k) / a.count, a);
        break;
      }
      case 'slam': {
        for (let k = 0; k < a.count; k++) {
          let tx = p.x;
          let ty = p.y;
          if (k > 0) {
            const ang = Math.random() * TAU;
            const r = a.spread * (0.4 + 0.6 * Math.random());
            tx += Math.cos(ang) * r;
            ty += Math.sin(ang) * r;
          }
          sys.spawnGroundAoe(tx, ty, a.radius, a.delay, actionDamage(e, a), a.effect || null);
        }
        break;
      }
      case 'spiral':
        e.state = 'channel';
        e.stateTime = e.stateDuration = a.duration;
        e.channelTimer = 0;
        e.channelAngle = toPlayer;
        return;
      case 'barrage':
        e.state = 'channel';
        e.stateTime = e.stateDuration = a.shots * a.interval + 0.1;
        e.channelTimer = 0;
        e.channelShots = a.shots;
        return;
    }
    enterRecover(e, a);
  }

  // Druckwelle am Ende des Sogs: Schaden über hitArea, Stoß nur, wenn der Treffer beim Spieler ankam
  function vortexBlast(e, sys, a) {
    const p = sys.player;
    const before = p.hp;
    hitArea(sys, e.x, e.y, a.radius, actionDamage(e, a), a.effect || null, null);
    if (a.push && p.hp < before) p.pushFrom(e.x, e.y, a.push);
    sys.spawnEffect('slam', e.x, e.y, a.radius, 0.35, '#bfe9ff'); // Wind hellblau
    if (sys.particles) sys.particles.burst('smoke', e.x, e.y, 10);
    if (sys.camera) sys.camera.shake(0.3);
  }

  function updateChannel(e, dt, sys) {
    const a = e.action;
    if (a.type === 'vortex') {
      if (sys.hazards) sys.hazards.pull(e.x, e.y, a.pullRadius, a.pull);
      e.stateTime -= dt;
      if (e.stateTime <= 0) {
        vortexBlast(e, sys, a);
        enterRecover(e, a);
      }
      return;
    }
    e.channelTimer -= dt;
    if (a.type === 'spiral') {
      while (e.channelTimer <= 0) {
        for (let k = 0; k < a.arms; k++) fire(e, sys, e.channelAngle + (TAU * k) / a.arms, a);
        e.channelTimer += a.interval;
        e.channelAngle += a.turnSpeed * a.interval;
      }
    } else if (e.channelTimer <= 0 && e.channelShots > 0) {
      const t = target(e, sys);
      const toPlayer = Math.atan2(t.y - e.y, t.x - e.x);
      fire(e, sys, toPlayer + (Math.random() - 0.5) * (a.spread || 0) * DEG, a);
      e.channelShots--;
      e.channelTimer = a.interval;
    }
    e.stateTime -= dt;
    if (e.stateTime <= 0 || (a.type === 'barrage' && e.channelShots <= 0 && e.channelTimer <= 0)) enterRecover(e, a);
  }

  function updateCharge(e, dt, sys) {
    const a = e.action;
    const step = a.speed * dt;
    e.x += e.chargeDirX * step;
    e.y += e.chargeDirY * step;
    const bx = e.x;
    const by = e.y;
    clampToWorld(e, sys.world);
    const hitWall = bx !== e.x || by !== e.y;
    if (!e.chargeHit) {
      // Ansturm = Nahkampf: trifft den Ersten, der im Weg steht (Spieler oder Verbündeter)
      let hit = null;
      if (sys.touching) hit = sys.touching(e.x, e.y, e.radius + 4);
      else {
        const p = sys.player;
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const reach = e.radius + p.radius + 4;
        if (dx * dx + dy * dy <= reach * reach) hit = p;
      }
      if (hit) {
        hitTarget(sys, hit, actionDamage(e, a), a.effect || null, e);
        e.chargeHit = true;
      }
    }
    e.stateTime -= dt;
    if (e.stateTime <= 0 || hitWall) enterRecover(e, a);
  }

  // ---------- Phasen (seit 0.4) ----------
  // def.phases: [{ threshold, patterns?, abilities?, cooldownMultiplier?, speedMultiplier?, pause? }], absteigende Schwellen.
  // patterns (behavior 'boss') bzw. abilities (Abklingzeiten) ersetzen die bisherige Liste; fehlt sie, bleibt die alte.
  // Beim Wechsel bricht die laufende Aktion ab, der Gegner hält pause Sekunden inne und ist höchstens MAX_INVULN lang unverwundbar.
  // def.enrage ist der Sonderfall mit einer Schwelle: Liste wird ergänzt, keine Pause (Verhalten wie vor 0.4).
  const MAX_INVULN = 1;
  const DEFAULT_PAUSE = 0.8;
  const phaseCache = new Map();

  function phases(def) {
    let list = phaseCache.get(def);
    if (list !== undefined) return list;
    list = null;
    if (def.phases && def.phases.length) {
      list = def.phases.map((p) => Object.freeze({
        threshold: p.threshold,
        patterns: p.patterns || null,
        abilities: p.abilities || null,
        cooldownMultiplier: p.cooldownMultiplier || 1,
        speedMultiplier: p.speedMultiplier || 1,
        pause: p.pause === undefined ? DEFAULT_PAUSE : p.pause,
        invulnerable: Math.min(MAX_INVULN, p.pause === undefined ? DEFAULT_PAUSE : p.pause),
        enrage: false,
      }));
    } else if (def.enrage) {
      const r = def.enrage;
      list = [Object.freeze({
        threshold: r.threshold,
        patterns: def.patterns ? def.patterns.concat(r.extraPatterns || []) : null,
        abilities: null,
        cooldownMultiplier: r.cooldownMultiplier,
        speedMultiplier: r.speedMultiplier,
        pause: 0,
        invulnerable: 0,
        enrage: true,
      })];
    }
    if (list) Object.freeze(list);
    phaseCache.set(def, list);
    return list;
  }

  // Ist die nächste Schwelle erreicht? Wut nur aus der Bewegung heraus (wie vor 0.4), Phasen sofort.
  function checkPhase(e, sys) {
    const list = phases(e.def);
    if (!list || e.phase >= list.length) return;
    if (e.hp > e.maxHp * list[e.phase].threshold) return;
    if (list[e.phase].enrage && e.state !== 'move') return;
    let next = e.phase;
    while (next < list.length && e.hp <= e.maxHp * list[next].threshold) next++; // großer Treffer: gleich in die tiefste Phase
    enterPhase(e, sys, list, next);
  }

  function enterPhase(e, sys, list, next) {
    const ph = list[next - 1];
    e.phase = next;
    e.cooldownMult = ph.cooldownMultiplier;
    e.speed = e.def.speed * ph.speedMultiplier;
    if (ph.patterns) e.patternList = ph.patterns;
    if (ph.abilities) {
      e.abilityList = ph.abilities;
      for (let i = 1; i < e.cooldowns.length; i++) e.cooldowns[i] = 0.6 + 0.5 * i; // nicht alles gleich nach der Pause
    }
    if (ph.enrage) {
      e.enraged = true;
      sys.onBossEnrage(e);
      return;
    }
    e.state = 'phase';
    e.action = null;
    e.stateTime = e.stateDuration = ph.pause;
    e.invulnTime = ph.invulnerable;
    e.patternIndex = 0;
    if (sys.onBossPhase) sys.onBossPhase(e, next);
  }

  // ---------- Boss ----------

  function updateBossPatterns(e, dt, sys, dist) {
    const def = e.def;
    e.patternTimer -= dt;
    if (e.patternTimer > 0) return;
    // Nächstes ausführbares Muster suchen (z. B. Beschwörung überspringen, wenn genug Diener da sind)
    const list = e.patternList;
    for (let tries = 0; tries < list.length; tries++) {
      const a = list[e.patternIndex % list.length];
      e.patternIndex++;
      if ((a.type !== 'summon' && a.type !== 'mapPattern') || canUse(e, a, dist, sys)) { // volle Diener / laufendes Muster überspringen
        startAction(e, a, -1, sys);
        return;
      }
    }
    e.patternTimer = def.patternPause * e.cooldownMult;
  }

  // ---------- Zustände ----------

  // Gibt true zurück, wenn der Gegner durch Schaden über Zeit gestorben ist.
  function updateStatuses(e, dt, sys) {
    let dps = 0;
    if (e.burnTime > 0) {
      e.burnTime -= dt;
      dps += e.burnDps;
    }
    if (e.poisonTime > 0) {
      e.poisonTime -= dt;
      dps += e.poisonDps;
    }
    const bleeding = e.bleedTime > 0;
    if (bleeding) {
      e.bleedTime -= dt;
      dps += e.bleedDps;
    }
    if (e.slowTime > 0) {
      e.slowTime -= dt;
      if (e.slowTime <= 0) e.slowFactor = 1;
    }
    if (e.frozenTime > 0) e.frozenTime -= dt;
    if (e.confuseTime > 0) {
      e.confuseTime -= dt;
      if (e.confuseTime <= 0) {
        e.confuseTime = 0;
        e.confuseHit = 0;
        e.confuseFoe = null;
      }
    }
    // Markierungen/Flüche aus Talenten laufen ab
    if (e.markCount > 0) {
      let changed = false;
      for (const id in e.marks) {
        const m = e.marks[id];
        if (m.time > 0) {
          m.time -= dt;
          if (m.time <= 0) changed = true;
        }
      }
      if (changed) e._recomputeMarks();
    }
    if (dps > 0 && !(e.invulnTime > 0)) {
      const dmg = dps * dt;
      // Talent „Blutmond“: Blutungen heilen den Spieler um einen Teil ihres Schadens (nur wenn er wirklich ankommt)
      if (bleeding) {
        const p = sys.player;
        const leech = p && p._talent ? p._talent('bleedLeech') : 0;
        if (leech > 0) p.heal(e.bleedDps * dt * leech);
      }
      e.hp -= e.absorb(dmg); // Schild der Entfesselten zuerst
      e.dotAccum += dmg;
      e.dotTextTimer -= dt;
      if (e.dotTextTimer <= 0 && e.dotAccum >= 1) {
        if (sys.showText) sys.showText(e.x, e.y - e.radius - 6, String(Math.round(e.dotAccum)), 'dot');
        e.dotAccum = 0;
        e.dotTextTimer = 0.5;
      }
      if (e.hp <= 0) {
        e.hp = 0;
        e.alive = false;
        return true;
      }
    }
    return false;
  }

  // ---------- Verwirrung (Baustein seit 0.5 C Teil 2, Werte am Gegner aus Enemy._confuse) ----------

  // Nächster lebender Gegner im Umkreis (ohne sich selbst und Hindernisse); alle 0,4 s neu gesucht
  function findConfuseFoe(e, sys) {
    const list = sys.enemies;
    const r2 = e.confuseRange * e.confuseRange;
    let best = null;
    let bestD = r2;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o === e || !o.alive || o.def.prop) continue;
      const dx = o.x - e.x;
      const dy = o.y - e.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD) {
        bestD = d2;
        best = o;
      }
    }
    e.confuseFoe = best;
    e.confuseFoeSerial = best ? best.serial : 0;
  }

  // Läuft zum Opfer und schlägt alle confuseEvery s zu (Schaden confuseHit, ohne Talente/Lebensraub/Schweif-Energie).
  // Kein Opfer: torkelt auf der Stelle. Spieler und Verbündete werden in dieser Zeit nicht angegriffen.
  function updateConfused(e, dt, sys) {
    e.confuseSeek -= dt;
    let foe = e.confuseFoe;
    if (!foe || !foe.alive || foe.serial !== e.confuseFoeSerial || e.confuseSeek <= 0) {
      e.confuseSeek = 0.4;
      findConfuseFoe(e, sys);
      foe = e.confuseFoe;
    }
    if (e.confuseTimer > 0) e.confuseTimer -= dt;
    if (!foe) {
      e.facing += dt * 4; // torkeln
      return;
    }
    const dx = foe.x - e.x;
    const dy = foe.y - e.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    e.facing = Math.atan2(dy, dx);
    const reach = e.radius + foe.radius + 6;
    if (dist > reach) {
      const step = Math.min(dist - reach, e.speed * e.slowFactor * dt);
      e.x += (dx / dist) * step;
      e.y += (dy / dist) * step;
      return;
    }
    if (e.confuseTimer > 0 || e.confuseHit <= 0 || foe.invulnTime > 0) return;
    e.confuseTimer = e.confuseEvery;
    const amount = Math.round(e.confuseHit);
    foe.takeDamage(amount, 1);
    if (sys.showText) sys.showText(foe.x, foe.y - foe.radius - 6, String(amount), 'dot');
    if (sys.spawnEffect) sys.spawnEffect('confuseHit', foe.x, foe.y, foe.radius + 4, 0.25, '#c9d4ff');
  }

  // ---------- Haupt-Update ----------

  function update(e, dt, sys) {
    const def = e.def;
    e.prevX = e.x;
    e.prevY = e.y;
    e.moveWant = 0;
    e.animTime += dt;
    if (e.flash > 0) e.flash -= dt;
    if (def.regen) e.heal(def.regen * e.scaling.hpMult * dt);
    for (let i = 0; i < e.cooldowns.length; i++) e.cooldowns[i] -= dt;
    if (e.invulnTime > 0) e.invulnTime -= dt;

    // Zustände: Schaden über Zeit, Verlangsamung, Betäubung
    if (updateStatuses(e, dt, sys)) return; // gestorben
    if (def.behavior === 'static') { // Blitzstab u. Ä.: steht nur da, vergeht nach def.lifetime s
      if (def.lifetime && e.spawnAge >= def.lifetime) {
        e.noReward = true;
        e.alive = false;
      }
      return;
    }
    checkPhase(e, sys);
    if (e.stunTime > 0) {
      e.stunTime -= dt;
      if (e.state === 'charge' || e.state === 'channel') enterRecover(e, e.action);
      clampToWorld(e, sys.world);
      return;
    }
    // Verwirrt (Mondbann): greift den nächsten Gegner an, nicht den Spieler. Laufende Aktionen enden vorher normal.
    if (e.confuseTime > 0 && e.state === 'move') {
      updateConfused(e, dt, sys);
      clampToWorld(e, sys.world);
      return;
    }

    // Unsichtbarer Spieler (Talente): normale Gegner verlieren ihn – keine neuen Angriffe, sie bleiben stehen.
    // Bosse und Mini-Bosse sehen weiter (faire Bosskämpfe); laufende Aktionen enden normal.
    // Ziel wählen: Spieler oder Verbündeter (Bosse/Mini-Bosse immer der Spieler)
    const p = sys.targetFor ? sys.targetFor(e, dt) : sys.player;
    if (p === sys.player && p.invisibleTime > 0 && e.state === 'move' && def.category !== 'boss' && def.category !== 'miniboss') {
      clampToWorld(e, sys.world);
      return;
    }

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (e.state !== 'charge' && !(e.state === 'windup' && e.action.type === 'charge')) {
      e.facing = Math.atan2(dy, dx);
    }

    switch (e.state) {
      case 'move':
        moveBehavior(e, dt, p, dx, dy, dist);
        if (def.behavior === 'boss') {
          updateBossPatterns(e, dt, sys, dist);
        } else {
          let started = false;
          const list = e.abilityList;
          const n = Math.min(list.length, e.cooldowns.length - 1); // Platz 0 = Grundangriff
          for (let i = 0; i < n && !started; i++) {
            const a = list[i];
            if (e.cooldowns[i + 1] <= 0 && canUse(e, a, dist, sys)) {
              startAction(e, a, i + 1, sys);
              started = true;
            }
          }
          if (!started && e.cooldowns[0] <= 0 && canUse(e, def.attack, dist, sys)) startAction(e, def.attack, 0, sys);
        }
        break;
      case 'windup':
        e.stateTime -= dt;
        if (e.stateTime <= 0) executeAction(e, sys);
        break;
      case 'charge':
        updateCharge(e, dt, sys);
        break;
      case 'channel':
        updateChannel(e, dt, sys);
        break;
      case 'recover':
      case 'phase': // Phasenwechsel: kurz innehalten, danach weiter mit der neuen Liste
        e.stateTime -= dt;
        if (e.stateTime <= 0) {
          e.state = 'move';
          if (def.behavior === 'boss') e.patternTimer = def.patternPause * e.cooldownMult;
        }
        break;
    }
    clampToWorld(e, sys.world);
  }

  G.enemyAI = Object.freeze({ update, canUse, phases, RECOVER, MAX_INVULN });
})();
