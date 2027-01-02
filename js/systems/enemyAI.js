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
    zone: 0.4, leap: 0.5, cover: 0.3, shell: 0, bubble: 0.3, link: 0.3, // 0.6 T3 (Turm-Gegner)
    portal: 0.4, wall: 0.4, // 0.6 T3 Teil 2
    swap: 0.4, // 0.6 T3 Teil 3 (Platztausch)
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
  const flowOut = { x: 0, y: 0 }; // Dungeon-Wegeraster (0.10 D2c)
  const blinkOut = { x: 0, y: 0 };
  const STEER_LOOK = 70; // Vorausschau der Umleitung in px (zusätzlich zum Radius)

  // ---------- Bewegung ----------

  function chaseStopDistance(e, p) {
    const a = e.def.attack;
    if (a.type === 'melee') return e.radius + p.radius + a.range * 0.8;
    if (a.type === 'explode') return e.radius + p.radius + a.triggerRange * 0.5;
    return e.radius + p.radius;
  }

  function moveBehavior(e, dt, p, dx, dy, dist, toPlayer) {
    const def = e.def;
    if (def.fixed) { // fest verwurzelt (Kristallmutter, Sporenpilz – 0.6 T3 Teil 2): steht, greift nur an
      e.moveWant = 0;
      return;
    }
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

    const O = G.obstacles;
    let step = e.speed * speedFactor * e.slowFactor * e.auraSpeed * dt; // auraSpeed: Tempo-Aura (Wolkenreiter, 0.6 T3)
    // Dungeon (0.10 D3a): Verfolger holen weit weg auf (catchUp, js/data/dungeon.js) – in Kampfnähe normales Tempo
    if (O.walls && toPlayer && dist > CATCH.near && CATCH.max > 1 && mx * nx + my * ny > 0) step = catchUpStep(step, dist, dt);
    // Dungeon (0.10 D2c): Wand zwischen Gegner und Ziel → dem gemeinsamen Wegeraster folgen (Weg um Ecken und durch Gänge);
    // mit freier Sicht oder beim Rückzug wie bisher. Ohne Dungeon ist O.walls null (keine Abfrage).
    // Das Raster führt zum Spieler; ein Verbündeter als Ziel steht nie hinter einer Wand (enemySystem.targetFor).
    if (O.walls && toPlayer && (mx !== 0 || my !== 0) && mx * nx + my * ny > 0 && (!O.walls.wide(e.x, e.y, p.x, p.y, e.radius) || O.segment(e.x, e.y, p.x, p.y, e.radius, 0, false, true) < 1) && O.walls.flowDir(e.x, e.y, flowOut, laneOf(e), e.radius)) { // D2e: Körperbreite, Seitenversatz je Gegner
      const len = Math.sqrt(mx * mx + my * my);
      let fx = flowOut.x, fy = flowOut.y;
      if (e.flowX !== 0 || e.flowY !== 0) { // D2e: Richtung glätten (kein Zickzack beim Wechsel zwischen Gang, Knick und Raum)
        const k = Math.min(1, dt * FLOW_SMOOTH);
        fx = e.flowX + (fx - e.flowX) * k;
        fy = e.flowY + (fy - e.flowY) * k;
        const fl = Math.sqrt(fx * fx + fy * fy);
        if (fl > 1e-6) { fx /= fl; fy /= fl; } else { fx = flowOut.x; fy = flowOut.y; }
      }
      e.flowX = fx;
      e.flowY = fy;
      mx = fx * len;
      my = fy * len;
    } else if (e.flowX !== 0 || e.flowY !== 0) {
      e.flowX = e.flowY = 0;
    }
    // Wer dem Wegeraster folgt, wird nicht zusätzlich umgeleitet: es führt schon um die Steine (D3b; beides zusammen ließ Gegner zittern)
    if (e.flowX === 0 && e.flowY === 0 && O.active && e.obsGhost <= 0 && (mx !== 0 || my !== 0)) { // Umleitung um Hindernisse (auch beim Rückzug)
      const len = Math.sqrt(mx * mx + my * my);
      O.steer(e, mx / len, my / len, e.radius + STEER_LOOK, steerOut, p.x, p.y);
      mx = steerOut.x * len;
      my = steerOut.y * len;
    }
    e.moveWant = step * Math.sqrt(mx * mx + my * my); // Wunschschritt dieses Ticks (Hängenbleiben, enemySystem.update)
    e.x += mx * step;
    e.y += my * step;
  }

  const FLOW_SMOOTH = 10; // 1/s: Glättung der Richtung im Wegeraster (D2e)
  // Aufholen (0.10 D3a): Faktor steigt von near bis far linear auf max; gedeckelt auf cap × Tempo der schnellsten Klasse
  // (schnellere Arten behalten ihr Tempo, werden aber nie zusätzlich schneller). Nur Tempo, kein Sprung, kein Treffer.
  const CATCH = (G.dungeonData && G.dungeonData.catchUp) || { near: 0, far: 1, max: 1, cap: 1 };
  let catchCap = 0;
  function catchUpStep(step, dist, dt) {
    if (dt <= 0) return step;
    if (!catchCap) for (const id in G.classes) catchCap = Math.max(catchCap, G.classes[id].stats.speed * CATCH.cap);
    const k = Math.min(1, (dist - CATCH.near) / (CATCH.far - CATCH.near));
    const v = step / dt, boosted = v * (1 + (CATCH.max - 1) * k);
    return Math.min(boosted, Math.max(v, catchCap)) * dt;
  }
  // Dungeon (0.10 D2e): fester Seitenversatz −1…1 je Gegner aus der Seriennummer (goldener Schnitt, gleichmäßig verteilt)
  function laneOf(e) {
    const f = (e.serial * 0.6180339887) % 1;
    return f * 2 - 1;
  }

  // ---------- Aktionen ----------

  function canUse(e, a, dist, sys) {
    const p = target(e, sys);
    const Wl = G.obstacles.walls; // Dungeon (0.10 D2d): kein Angriff und keine Fähigkeit ohne Sicht durch die Wand
    if (Wl && !Wl.sees(e.x, e.y, p.x, p.y, 0)) return false;
    switch (a.type) {
      case 'melee': return dist <= a.range + e.radius + p.radius;
      case 'shoot': return dist <= a.range && canSee(e, p); // Geschosse prallen an Hindernissen ab: nur mit Sichtlinie
      case 'explode': return dist <= a.triggerRange + e.radius + p.radius;
      case 'charge': return (a.minRange === undefined || (dist >= a.minRange && dist <= a.maxRange)) && !capped(e, a, sys);
      case 'blink':
        if (a.mode === 'away' || a.mode === 'side') return dist <= a.maxDist;
        return dist >= a.minDist;
      case 'summon': return sys.countMinions(e.serial) < a.maxMinions && sys.canSpawnMore();
      case 'groundStrike':
      case 'strikeLine': return dist <= a.range && !!sys.hazards && !sys.hazards.busy(a.strike.count * (a.lines || 1));
      case 'tornado': return dist <= a.range && !!sys.hazards && sys.hazards.canAddTornados(a.count || 1);
      case 'vortex': return dist <= a.pullRadius && !!sys.hazards && !capped(e, a, sys);
      case 'rods': return dist <= a.range && !!sys.hazards && sys.countMinions(e.serial) === 0 && sys.hazards.wallsOf(e.serial) === 0;
      case 'mapPattern': return !!sys.hazards && !sys.hazards.patternBusy(); // ein kartenweites Muster gleichzeitig
      // 0.6 T3 (Turm-Gegner): Bodenzonen N1, Sprung, Deckungsblock, Schale, Blasenschild, Stromlinie
      case 'zone': return !!sys.zones && dist <= a.range && dist >= (a.minRange || 0) && sys.zones.active.length + zoneCount(a) <= sys.zones.max
        && (!a.zone.maxActive || sys.zones.countTpl(a.zone) + zoneCount(a) <= a.zone.maxActive) && (!a.sight || canSee(e, p)) && !capped(e, a, sys);
      // 0.6 T3 Teil 3: Element-Wechsel (Wechselbalg) = aktuelles Element der Liste; Platztausch (Risswandler, N7)
      case 'element': return canUse(e, a.list[e.cycleIdx % a.list.length], dist, sys);
      case 'swap': return !!sys.zones && dist <= a.range && !capped(e, a, sys) && sys.zones.active.length + 2 <= sys.zones.max && !!swapPartner(e, a, sys);
      case 'leap': return dist >= (a.minRange || 0) && dist <= a.range;
      case 'cover': return !!sys.canPlaceCover && sys.canPlaceCover() && dist <= (a.range || 600);
      case 'shell': return dist <= a.range && e.hp < e.maxHp * (a.below || 1);
      case 'bubble': return !!sys.enemies && bubbleTargets(e, a, sys, false) > 0;
      case 'link': return !!sys.hazards && sys.hazards.wallsOf(e.serial) === 0 && !capped(e, a, sys) && !!linkPartner(e, a, sys);
      // 0.6 T3 Teil 2: Portal (N7) für Diener/Verbündete, Eiswand (Gletscherklotz) über das Hindernis-System
      case 'portal': return !!sys.openPortal && dist <= a.range && sys.portalFree() && !capped(e, a, sys) && sys.zones.active.length < sys.zones.max;
      case 'wall': return !!sys.placeWall && dist >= (a.minRange || 0) && dist <= a.range && sys.canPlaceCover() && !capped(e, a, sys);
      default: // nova, slam, spiral, barrage (Salven nur mit Sichtlinie beim Start; Laser-Salven mit Obergrenze)
        return dist <= (a.range || 600) && (!(a.type === 'barrage' || a.type === 'spiral') || canSee(e, p)) && !capped(e, a, sys);
    }
  }

  function startAction(e, a, index, sys) {
    if (a.type === 'element') { // Wechselbalg: Abklingzeit am Element-Eintrag, ausgeführt wird das aktuelle Element (Farbe zeigt es schon)
      if (index >= 0) e.cooldowns[index] = (a.cooldown || 0) * e.cooldownMult + a.windup;
      const sub = a.list[e.cycleIdx % a.list.length];
      startAction(e, sub, -1, sys);
      e.stateTime = e.stateDuration = Math.max(a.windup, sub.windup);
      e.elemPending = sub; // Unteraktion merken: nur sie schaltet das Element weiter (abgebrochenes Ausholen zählt nicht)
      return;
    }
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
    } else if (a.type === 'leap') {
      // Landepunkt steht ab dem Ausholen fest (Landeschatten = Vorschau), nie in Hindernis oder Graben
      const t = target(e, sys);
      let tx = t.x;
      let ty = t.y;
      if (G.obstacles.active) { // Dungeon: nie über eine Wand (landSpot endet davor); sonst wie freeSpot
        G.obstacles.landSpot(e.x, e.y, tx, ty, e.radius, blinkOut);
        tx = blinkOut.x;
        ty = blinkOut.y;
      }
      e.aimX = tx;
      e.aimY = ty;
    } else if (a.lock) { // Laser-/Geschützsalve (T3 Teil 3): Ziel folgt bis lock s vor dem Schuss, dann eingerastet (update)
      const t = target(e, sys);
      e.aimX = t.x;
      e.aimY = t.y;
    } else if (a.type === 'swap') { // Platztausch: Partner und beide Orte stehen ab jetzt fest (Ankündigung = zwei Portale)
      const o = swapPartner(e, a, sys);
      e.swapSerial = o ? o.serial : 0;
      if (o && sys.zones) {
        sys.zones.add(a.portalZone, e.x, e.y, e.x, e.y, 0, e.serial, 'portal');
        sys.zones.add(a.portalZone, o.x, o.y, o.x, o.y, 0, e.serial, 'portal');
      }
    } else if (a.type === 'vortex' && a.cone) {
      // Sog-Kegel: Richtung beim Ausholen fest (Vorschau zeigt genau diesen Kegel)
      const t = target(e, sys);
      const dx = t.x - e.x;
      const dy = t.y - e.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      e.chargeDirX = dx / len;
      e.chargeDirY = dy / len;
    }
  }

  // ---------- Warn-Obergrenzen (Lesbarkeit im Gewimmel, 0.6 T3) ----------
  // Ein Baustein für alle Linien-/Kegel-Warnungen: Art der Warnung aus der Aktion, Obergrenze je Art aus G.groundZoneData.warnCaps.
  // Gezählt werden alle Gegner (jeder Typ), die eine Aktion derselben Art gerade vorbereiten/ausführen, dazu laufende Zonen-Warnungen
  // (je Gegner eine Gruppe) bzw. Stromlinien. Ist die Art voll, startet kein weiterer Gegner sie (er läuft normal weiter).
  function warnKind(a) {
    switch (a.type) {
      case 'charge': return 'charge';
      case 'vortex': return a.cone ? 'cone' : null;
      case 'zone': return a.zone.cap || (a.layout === 'row' || a.layout === 'web' || a.layout === 'beam' ? a.layout : null);
      case 'link': return 'link';
      case 'portal': return 'portal';
      case 'wall': return 'wall';
      case 'swap': return 'portal'; // Platztausch teilt sich die Obergrenze der Portale
      case 'barrage': return a.laser ? 'laser' : null;
      default: return null;
    }
  }

  // Bosse/Mini-Bosse werden nie gesperrt (ihre Muster sind eigene Mechanik), zählen aber für normale Gegner mit.
  function bossLike(d) {
    return d.category === 'boss' || d.category === 'miniboss';
  }

  function capped(e, a, sys) {
    const kind = warnKind(a);
    const caps = G.groundZoneData.warnCaps;
    if (!kind || !caps[kind] || bossLike(e.def)) return false;
    let n = 0;
    const list = sys.enemies;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o === e || !o.alive || !o.action) continue;
      if ((o.state === 'windup' || o.state === 'channel' || o.state === 'charge') && warnKind(o.action) === kind) n++;
    }
    if (sys.zones) n += sys.zones.warnGroups(kind); // laufende Zonen-Warnungen dieser Art (auch Portal-Ausgänge)
    if (kind === 'wall' && sys.wallCount) n += sys.wallCount(); // stehende Eiswände
    if (kind === 'link' && sys.hazards) { // nur Stromlinien normaler Gegner (nicht die Stabringe der Bosse, Aktion rods)
      const w = sys.hazards.walls.active;
      for (let i = 0; i < w.length; i++) if (w[i].a && w[i].a.def && !w[i].a.def.prop && !bossLike(w[i].a.def)) n++;
    }
    return n >= caps[kind];
  }

  // Anzahl Zonen einer Aktion 'zone' (für die Obergrenze vorab)
  function zoneCount(a) {
    const n = a.count || 1;
    return a.layout === 'beam' && a.bounce ? 2 : n;
  }

  // Bodenzonen legen (N1): layout point (am Ziel, weitere gestreut), row (Reihe entlang Gegner → Ziel, rowAt self|target),
  // web (Linien durch das Ziel), beam (Linie vom Gegner zum Ziel, bounce = zweiter Abschnitt vom Ende im Winkel)
  function layZones(e, sys, a, p) {
    const Z = sys.zones;
    const tpl = a.zone;
    const dmg = actionDamage(e, a);
    const n = a.count || 1;
    let dx = p.x - e.x;
    let dy = p.y - e.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= len;
    dy /= len;
    switch (a.layout) {
      case 'row': {
        const gap = a.gap;
        const cx = a.rowAt === 'self' ? e.x + dx * (e.radius + gap * (n + 1) / 2) : p.x;
        const cy = a.rowAt === 'self' ? e.y + dy * (e.radius + gap * (n + 1) / 2) : p.y;
        for (let k = 0; k < n; k++) {
          const o = (k - (n - 1) / 2) * gap;
          Z.add(tpl, cx + dx * o, cy + dy * o, 0, 0, dmg, e.serial, a.layout);
        }
        break;
      }
      case 'web': {
        const rot = Math.random() * Math.PI;
        const h = tpl.length / 2;
        for (let k = 0; k < n; k++) {
          const ang = rot + (Math.PI * k) / n;
          const c = Math.cos(ang) * h;
          const s = Math.sin(ang) * h;
          Z.add(tpl, p.x - c, p.y - s, p.x + c, p.y + s, dmg, e.serial, a.layout);
        }
        break;
      }
      case 'beam': {
        const x0 = e.x + dx * e.radius;
        const y0 = e.y + dy * e.radius;
        const x1 = x0 + dx * tpl.length;
        const y1 = y0 + dy * tpl.length;
        Z.add(tpl, x0, y0, x1, y1, dmg, e.serial, a.layout);
        if (a.bounce) {
          const ang = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * a.bounce.angle * DEG;
          Z.add(tpl, x1, y1, x1 + Math.cos(ang) * a.bounce.length, y1 + Math.sin(ang) * a.bounce.length, dmg, e.serial, a.layout);
        }
        break;
      }
      case 'spin': { // Drehstrahl (N6, Gefallener Engel): Start spinOffset° neben dem Spieler, dreht dann zu ihm hin
        const side = Math.random() < 0.5 ? -1 : 1;
        const ang = Math.atan2(dy, dx) + side * (a.spinOffset || 35) * DEG;
        const x0 = e.x + Math.cos(ang) * e.radius;
        const y0 = e.y + Math.sin(ang) * e.radius;
        const z = Z.add(tpl, x0, y0, x0 + Math.cos(ang) * tpl.length, y0 + Math.sin(ang) * tpl.length, dmg, e.serial, a.layout);
        if (z) Z.setSpin(z, -side);
        break;
      }
      case 'self': { // an sich selbst (Sporenpilz: Wolke steigt aus dem Pilz auf, wandert dann)
        for (let k = 0; k < n; k++) Z.add(tpl, e.x, e.y, e.x, e.y, dmg, e.serial, a.layout);
        break;
      }
      case 'wall': { // quer zwischen Gegner und Ziel (Wallpflanzer, T4 A3): Mitte at px vor dem Ziel, Abstand gap; Zone setzt den Block (tpl.block)
        const at = Math.min(len * 0.5, a.at || 180);
        const cx = p.x - dx * at;
        const cy = p.y - dy * at;
        for (let k = 0; k < n; k++) {
          const o = (k - (n - 1) / 2) * a.gap;
          Z.add(tpl, cx - dy * o, cy + dx * o, 0, 0, dmg, e.serial, a.layout);
        }
        break;
      }
      default: { // point
        for (let k = 0; k < n; k++) {
          let tx = p.x;
          let ty = p.y;
          if (k > 0) {
            const ang = Math.random() * TAU;
            const r = (a.spread || 0) * (0.4 + 0.6 * Math.random());
            tx += Math.cos(ang) * r;
            ty += Math.sin(ang) * r;
          }
          Z.add(tpl, tx, ty, tx, ty, dmg, e.serial, a.layout);
        }
      }
    }
  }

  const summonOut = { x: 0, y: 0 };

  // Blasenschild (Quallenschirm): Verbündete im Umkreis ohne Schild; apply = false zählt nur. Nie Hindernisse/Bosse/sich selbst.
  function bubbleTargets(e, a, sys, apply) {
    const list = sys.enemies;
    const Wl = G.obstacles.walls;
    const r2 = a.range * a.range;
    let n = 0;
    for (let i = 0; i < list.length && n < a.count; i++) {
      const o = list[i];
      if (o === e || !o.alive || o.def.prop || o.shield > 0 || o.def.category === 'boss' || o.def.category === 'miniboss') continue;
      const dx = o.x - e.x;
      const dy = o.y - e.y;
      if (dx * dx + dy * dy > r2) continue;
      if (Wl && !Wl.sees(e.x, e.y, o.x, o.y, 0)) continue; // Dungeon (0.10 D2d): nie durch die Wand
      n++;
      if (!apply) continue;
      o.shield = o.shieldMax = o.maxHp * a.share;
      o.bubbleTime = a.duration;
      o.bubbleLook = a.look || null; // Seraphkugel: Waben (aegis), sonst Quallenschirm-Blase
      sys.spawnEffect('summon', o.x, o.y, o.radius + 8, 0.4, e.def.visual.accent || '#a8e8ff');
    }
    return n;
  }

  // Partner für die Stromlinie: gleicher Gegnertyp in Reichweite, noch an keiner Linie. a.partner 'any' (Polwächter, T4 A3):
  // jeder normale Gegner (kein Hindernis, keine Elite, kein Boss), weil Eliten höchstens einmal je Typ leben (E4)
  function linkPartner(e, a, sys) {
    const list = sys.enemies;
    if (!sys.hazards) return null;
    const walls = sys.hazards.walls.active;
    const Wl = G.obstacles.walls;
    const r2 = a.range * a.range;
    const any = a.partner === 'any';
    let best = null;
    let bestD = r2;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o === e || !o.alive) continue;
      if (any ? o.def.prop || o.def.category === 'elite' || bossLike(o.def) : o.def !== e.def) continue;
      const dx = o.x - e.x;
      const dy = o.y - e.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= bestD || d2 < 40 * 40) continue;
      if (Wl && !Wl.sees(e.x, e.y, o.x, o.y, 0)) continue; // Dungeon (0.10 D2d): keine Stromlinie durch die Wand
      let used = false;
      for (let j = 0; j < walls.length && !used; j++) if (walls[j].a === o || walls[j].b === o || walls[j].a === e || walls[j].b === e) used = true;
      if (used) continue;
      best = o;
      bestD = d2;
    }
    return best;
  }

  // Partner für den Platztausch (Risswandler, T3 Teil 3): fernster Verbündeter ≥ a.minDist, kein Boss/Hindernis/fester Gegner.
  // Der Partner landet am Ort des Risswandlers – der muss ≥ portal.playerGap vom Spieler sein (sonst kein Tausch).
  function swapPartner(e, a, sys) {
    const p = sys.player;
    const gap = G.groundZoneData.portal.playerGap;
    if ((p.x - e.x) * (p.x - e.x) + (p.y - e.y) * (p.y - e.y) < gap * gap) return null;
    const list = sys.enemies;
    const Wl = G.obstacles.walls;
    let best = null;
    let bestD = a.minDist * a.minDist;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      const d = o.def;
      if (o === e || !o.alive || d.prop || d.fixed || d.turret || d.category === 'boss' || d.category === 'miniboss' || o.state === 'leap' || o.state === 'charge') continue;
      const d2 = (o.x - e.x) * (o.x - e.x) + (o.y - e.y) * (o.y - e.y);
      if (d2 <= bestD) continue;
      if (Wl && !Wl.sees(e.x, e.y, o.x, o.y, 0)) continue; // Dungeon (0.10 D2d): kein Tausch durch die Wand
      best = o;
      bestD = d2;
    }
    return best;
  }

  // Tausch ausführen: beide Orte frei (freeSpot), Partner muss noch leben, Ankunftsort weiter ≥ playerGap vom Spieler
  function settleSwap(b) { // nach dem Platztausch: freie Stelle, kein Interpolieren, kein Rückstoß
    if (G.obstacles.active) {
      G.obstacles.freeSpot(b.x, b.y, b.radius, blinkOut);
      b.x = blinkOut.x;
      b.y = blinkOut.y;
    }
    b.prevX = b.x;
    b.prevY = b.y;
    b.jumped = true;
    b.knockX = b.knockY = 0;
  }

  function doSwap(e, sys) {
    let o = null;
    const list = sys.enemies;
    for (let i = 0; i < list.length && !o; i++) if (list[i].serial === e.swapSerial && list[i].alive) o = list[i];
    e.swapSerial = 0;
    if (!o) return false;
    const p = sys.player;
    const gap = G.groundZoneData.portal.playerGap;
    if ((p.x - e.x) * (p.x - e.x) + (p.y - e.y) * (p.y - e.y) < gap * gap) return false;
    const Wl = G.obstacles.walls; // Dungeon (0.10 D2e): Partner kann in der Ankündigung um die Ecke gelaufen sein – dann kein Tausch
    if (Wl && !Wl.sees(e.x, e.y, o.x, o.y, 0)) return false;
    const ex = e.x;
    const ey = e.y;
    const col = e.def.visual.accent || e.def.visual.eyes;
    sys.spawnEffect('blink', ex, ey, e.radius + 12, 0.35, col);
    sys.spawnEffect('blink', o.x, o.y, o.radius + 12, 0.35, col);
    e.x = o.x;
    e.y = o.y;
    o.x = ex;
    o.y = ey;
    settleSwap(e);
    settleSwap(o);
    return true;
  }

  // Landung nach dem Sprung (auch Auftauchen des Grabwurms): Landepunkt erneut frei suchen (ein Block könnte inzwischen dort stehen)
  function land(e, sys, a) {
    let tx = e.aimX;
    let ty = e.aimY;
    if (G.obstacles.active) {
      G.obstacles.landSpot(e.x, e.y, tx, ty, e.radius, blinkOut);
      tx = blinkOut.x;
      ty = blinkOut.y;
    }
    e.jumped = true;
    e.x = e.prevX = tx;
    e.y = e.prevY = ty;
    hitArea(sys, e.x, e.y, a.radius, actionDamage(e, a), a.effect || null, e);
    sys.spawnEffect('slam', e.x, e.y, a.radius, 0.3, e.def.visual.accent || '#ffffff');
    if (sys.particles) sys.particles.burst('debris', e.x, e.y, 8, e.def.visual.body);
    enterRecover(e, a);
  }

  function updateLeap(e, dt, sys) {
    const a = e.action;
    e.stateTime -= dt;
    e.jumped = true;
    if (e.stateTime <= 0) {
      land(e, sys, a);
      return;
    }
    const k = 1 - e.stateTime / e.stateDuration;
    e.x = e.leapX0 + (e.aimX - e.leapX0) * k;
    e.y = e.leapY0 + (e.aimY - e.leapY0) * k;
  }

  function enterRecover(e, a) {
    e.state = 'recover';
    e.stateTime = e.stateDuration = RECOVER[a.type] || 0.2;
    const E = e.def.elite;
    if (E && a !== e.def.attack) eliteAfter(e, a, E);
  }

  // Turm-Eliten (0.6 T4 A3, def.elite { lock, tired, taken }): E1 Sperre lock s nach jedem Manöver (Grundangriff ausgenommen),
  // E2 nach dem schweren Manöver (Aktion mit heavy: true) tired s erschöpft – steht offen (recover) und nimmt Schaden × taken.
  // Auch ein betäubter/abgebrochener Ansturm zählt (bewusst: wer den Ansturm unterbricht, bekommt das Fenster trotzdem).
  function eliteAfter(e, a, E) {
    e.eliteLock = E.lock;
    if (!a.heavy) return;
    if (a.type === 'cover' && e.coverTime <= 0) return; // Korb fand keinen Platz: kein schweres Manöver, also nicht erschöpft (nur Sperre)
    e.stateTime = e.stateDuration = Math.max(e.stateDuration, E.tired);
    e.tiredTime = E.tired;
    e.takenMult = E.taken;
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
    if (e.elemPending) { // Wechselbalg: dieses Element wird jetzt ausgeführt, die Farbe springt schon auf das nächste
      if (e.elemPending === a) e.cycleIdx++;
      e.elemPending = null;
    }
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
          const own = e.bk && e.bk.wh ? e : null; // 0.7 WB9: Welt-Boss (Aeryx' Blitzkreuz) – Einschläge tragen Boss und Manöver (Mindestanteil)
          for (let k = 0; k < (a.lines || 1); k++) sys.hazards.strikeLine(e.aimX, e.aimY, line + (k * Math.PI) / 2, a.strike, actionDamage(e, a), null, k > 0, own);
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
      case 'swap': // Platztausch (N7, Risswandler): nach der Ankündigung (windup = Portal-Warnung)
        doSwap(e, sys);
        break;
      case 'zone': // Bodenzonen N1 (0.6 T3)
        if (sys.zones) layZones(e, sys, a, p);
        if (a.hold) { // hält still, solange die Zone warnt und wirkt (Drehstrahl, T3 Teil 3)
          e.state = 'channel';
          e.stateTime = e.stateDuration = (a.zone.warn || 1) + a.zone.active;
          return;
        }
        break;
      case 'leap': // Sprung mit Landeschatten; air = 0: Auftauchen (Grabwurm)
        if (!a.air) {
          land(e, sys, a);
          return;
        }
        e.state = 'leap';
        e.stateTime = e.stateDuration = a.air;
        e.leapX0 = e.x;
        e.leapY0 = e.y;
        return;
      case 'cover': { // Deckungsblock hinter (at 'behind') bzw. vor dem Gegner (at 'front')
        const nx = dist > 0 ? dx / dist : 1;
        const ny = dist > 0 ? dy / dist : 0;
        const side = a.at === 'front' ? 1 : -1;
        const d = e.radius + (a.offset || 40);
        if (sys.placeCover(a.block, e.x + nx * d * side, e.y + ny * d * side, a.life, a.reach) !== false) e.coverTime = a.life; // Brandhüter: Korb liegt (Zeichnung); reach (Schneewall T4 B2): nie einsperrend
        break;
      }
      case 'shell': // in die Schale: steht still, nimmt weniger Schaden (absorb)
        e.shellTime = a.duration;
        e.state = 'recover';
        e.stateTime = e.stateDuration = a.duration;
        return;
      case 'bubble':
        bubbleTargets(e, a, sys, true);
        break;
      case 'portal': // Portal (N7): Ausgang mit Abstand zum Spieler, 1 s angekündigt, dann Diener/Verbündeter heraus (enemySystem)
        sys.openPortal(e, a);
        break;
      case 'wall': // Eiswand quer zwischen Gegner und Ziel (nie einsperrend: enemySystem.placeWall prüft die Erreichbarkeit)
        sys.placeWall(e, a, p);
        break;
      case 'link': { // Stromlinie zum Partner (Stromwand mit Vorwarnung, folgt beiden)
        const o = linkPartner(e, a, sys);
        if (o && sys.hazards) sys.hazards.wall(e, o, a.wall, actionDamage(e, a), e.serial);
        break;
      }
      case 'blink': {
        let tx;
        let ty;
        const nx = dist > 0 ? dx / dist : 1;
        const ny = dist > 0 ? dy / dist : 0;
        if (a.mode === 'away') {
          tx = e.x - nx * a.distance;
          ty = e.y - ny * a.distance;
        } else if (a.mode === 'side') { // Seitensprung quer zur Blickrichtung (Flammengeist, 0.6 T3)
          const s = Math.random() < 0.5 ? -1 : 1;
          tx = e.x - ny * s * a.distance;
          ty = e.y + nx * s * a.distance;
        } else if (a.mode === 'toward') { // EIN Schritt auf das Ziel zu (Himmelskrieger, T3 Teil 3), nie näher als minDist
          const step = Math.max(0, Math.min(a.distance, dist - (a.keep || 0)));
          tx = e.x + nx * step;
          ty = e.y + ny * step;
        } else if (a.mode === 'behind') {
          const look = p.aimAngle !== undefined ? p.aimAngle : p.facing || 0;
          tx = p.x - Math.cos(look) * (a.distance + e.radius);
          ty = p.y - Math.sin(look) * (a.distance + e.radius);
        } else {
          tx = p.x - nx * (a.distance + e.radius);
          ty = p.y - ny * (a.distance + e.radius);
        }
        sys.spawnEffect('blink', e.x, e.y, e.radius + 10, 0.3, e.def.visual.accent || e.def.visual.eyes);
        if (G.obstacles.active) { // Blink geht durch Hindernisse, landet aber immer frei (Dungeon: vom Ziel aus sichtbar)
          G.obstacles.landSpot(p.x, p.y, tx, ty, e.radius, blinkOut);
          tx = blinkOut.x;
          ty = blinkOut.y;
        }
        e.jumped = true; // gewollter Ortswechsel (über Gräben erlaubt, Landung frei)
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
        // at 'target' (Keimsaat, T4 A3): im Ring um das Ziel (Abstand ring px, nie auf ihm), sonst um den Beschwörer
        const cx = a.at === 'target' ? p.x : e.x;
        const cy = a.at === 'target' ? p.y : e.y;
        const rot = Math.random() * TAU;
        for (let k = 0; k < free; k++) {
          const ang = (a.at === 'target' ? rot : 0) + (TAU * k) / Math.max(1, free) + Math.random() * 0.5;
          const d = a.at === 'target' ? a.ring : e.radius + minionDef.radius + 16;
          let sx = cx + Math.cos(ang) * d;
          let sy = cy + Math.sin(ang) * d;
          if (G.obstacles.walls) { // Dungeon (0.10 D2d): Diener landen vom Beschwörer (bzw. Ziel) aus, nie hinter der Wand
            G.obstacles.landSpot(cx, cy, sx, sy, minionDef.radius, summonOut);
            sx = summonOut.x;
            sy = summonOut.y;
          }
          sys.spawnEnemy(a.minion, sx, sy, e.scaling, { summoned: true, ownerSerial: e.serial });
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
        if (a.lock) e.channelAngle = Math.atan2(e.aimY - e.y, e.aimX - e.x); // eingerastete Linie (Laser/Geschütz)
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
    if (a.type === 'zone') { // Gegner hält still, solange sein Drehstrahl läuft (hold)
      e.stateTime -= dt;
      if (e.stateTime <= 0) enterRecover(e, a);
      return;
    }
    if (a.type === 'vortex') {
      if (sys.hazards && (!a.cone || inCone(e, sys.player, a.cone))) sys.hazards.pull(e.x, e.y, a.pullRadius, a.pull);
      e.stateTime -= dt;
      if (e.stateTime <= 0) {
        if (a.radius > 0) vortexBlast(e, sys, a); // Sog-Kegel der Sirene: ohne Druckwelle (radius 0)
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
      const toPlayer = a.lock ? e.channelAngle : Math.atan2(t.y - e.y, t.x - e.x);
      fire(e, sys, toPlayer + (Math.random() - 0.5) * (a.spread || 0) * DEG, a);
      e.channelShots--;
      e.channelTimer = a.interval;
    }
    e.stateTime -= dt;
    if (e.stateTime <= 0 || (a.type === 'barrage' && e.channelShots <= 0 && e.channelTimer <= 0)) enterRecover(e, a);
  }

  // Liegt t im Kegel (halber Öffnungswinkel half in Grad) um die beim Ausholen festgelegte Richtung?
  function inCone(e, t, half) {
    const dx = t.x - e.x;
    const dy = t.y - e.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    return (dx * e.chargeDirX + dy * e.chargeDirY) / len >= Math.cos(half * DEG);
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
        const dealt = hitTarget(sys, hit, actionDamage(e, a), a.effect || null, e);
        e.chargeHit = true;
        if (a.push && dealt > 0 && hit === sys.player) hit.pushFrom(e.x, e.y, a.push); // Schildstoß (Lichtwächter, T3 Teil 3)
        if (a.pushSide && dealt > 0 && hit === sys.player) {
          // Walze (Tiefseeschlinger, 0.6 T3): schiebt quer zur Laufrichtung, zur Seite, auf der der Spieler steht
          const side = (hit.x - e.x) * -e.chargeDirY + (hit.y - e.y) * e.chargeDirX >= 0 ? 1 : -1;
          hit.pushFrom(hit.x + e.chargeDirY * side * 10, hit.y - e.chargeDirX * side * 10, a.pushSide);
        }
      }
    }
    e.stateTime -= dt;
    if (e.stateTime <= 0 || hitWall) {
      // Entladung am Ende des Ansturms (Donnerbulle, 0.6 T3): Bodenfläche mit Vorwarnung (delay ≥ 1 s)
      if (a.endBlast) sys.spawnGroundAoe(e.x, e.y, a.endBlast.radius, a.endBlast.delay, actionDamage(e, a) * a.endBlast.damageMult, null);
      // Steinrolle (Mahlsteinträger, T4 B2): der Stein bleibt hinter dem Gegner als Deckung liegen – nie einsperrend (reach), sonst entfällt er
      if (a.coverAfter && sys.placeCover) {
        const d = e.radius + 40;
        if (sys.placeCover(a.coverAfter.block, e.x - e.chargeDirX * d, e.y - e.chargeDirY * d, a.coverAfter.life, true) !== false) e.coverTime = a.coverAfter.life;
      }
      enterRecover(e, a);
    }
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

  // ---------- N5 Geschütz-Prop (0.6 T3 Teil 3; Ferrumgor-Geschütze in T4 mit prop: true) ----------
  // def.turret { turn (rad/s), arc (°) }: Lauf dreht höchstens turn rad/s zum Ziel; Angriff (def.attack) nur mit Sichtlinie und wenn der
  // Lauf auf ±arc zeigt. Fest (kein Rückstoß, nie verschoben), zerstörbar. Laser-/Salvenziel rastet lock s vor dem Schuss ein.
  function updateTurret(e, dt, sys) {
    const def = e.def;
    const T = def.turret;
    if (e.stunTime > 0) {
      e.stunTime -= dt;
      if (e.state === 'channel') enterRecover(e, e.action);
      return;
    }
    const p = sys.targetFor ? sys.targetFor(e, dt) : sys.player;
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const locked = e.state === 'channel' || (e.state === 'windup' && e.action && e.action.lock && e.stateTime <= e.action.lock);
    let d = Math.atan2(dy, dx) - e.facing;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    if (!locked) {
      const m = T.turn * dt;
      e.facing += d > m ? m : d < -m ? -m : d;
    }
    switch (e.state) {
      case 'move': {
        const a = def.attack;
        const hidden = p === sys.player && p.invisibleTime > 0;
        if (!hidden && e.cooldowns[0] <= 0 && Math.abs(d) <= (T.arc || 12) * DEG && canUse(e, a, dist, sys)) startAction(e, a, 0, sys);
        break;
      }
      case 'windup':
        e.stateTime -= dt;
        if (e.action.lock && e.stateTime > e.action.lock) {
          e.aimX = p.x;
          e.aimY = p.y;
        }
        if (e.stateTime <= 0) executeAction(e, sys);
        break;
      case 'channel':
        updateChannel(e, dt, sys);
        break;
      default: // recover
        e.stateTime -= dt;
        if (e.stateTime <= 0) e.state = 'move';
    }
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
    if (e.shellTime > 0) e.shellTime -= dt; // Schale (0.6 T3)
    if (e.eliteLock > 0) e.eliteLock -= dt; // Turm-Elite (T4 A3): E1-Sperre
    if (e.coverTime > 0) e.coverTime -= dt; // gesetzter Deckungsblock steht noch (Zeichnung, z. B. Korb fehlt)
    if (e.tiredTime > 0) { // E2: Erschöpfung läuft ab → Schaden wieder normal
      e.tiredTime -= dt;
      if (e.tiredTime <= 0) e.takenMult = 1;
    }
    if (e.bubbleTime > 0) { // Blasenschild verfällt nach seiner Zeit (Quallenschirm)
      e.bubbleTime -= dt;
      if (e.bubbleTime <= 0) e.shield = e.shieldMax = 0;
    }

    // Zustände: Schaden über Zeit, Verlangsamung, Betäubung
    if (updateStatuses(e, dt, sys)) return; // gestorben
    if (def.behavior === 'scripted') { // eigener Turm-Boss (0.6 T4): Bausteine und Skript in js/systems/bossKit.js
      G.bossKit.update(e, dt, sys);
      return;
    }
    if (def.behavior === 'static') { // Blitzstab u. Ä.: steht nur da, vergeht nach def.lifetime s
      if (def.turret) { // N5 Geschütz (T3 Teil 3): steht, dreht den Lauf, schießt mit Sichtlinie
        updateTurret(e, dt, sys);
        return;
      }
      if (def.lifetime && e.spawnAge >= def.lifetime) {
        e.noReward = true;
        e.alive = false;
      }
      return;
    }
    if (def.lifetime && e.spawnAge >= def.lifetime) { // Diener mit Lebenszeit (Keimling, T4 A3): verwelkt ohne Belohnung
      e.noReward = true;
      e.alive = false;
      return;
    }
    checkPhase(e, sys);
    if (e.stunTime > 0) {
      e.stunTime -= dt;
      if (e.state === 'charge' || e.state === 'channel') enterRecover(e, e.action);
      else if (e.state === 'leap') land(e, sys, e.action); // betäubt in der Luft: sofort (frei) landen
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
      const want = Math.atan2(dy, dx);
      const turn = def.frontShield ? def.frontShield.turn : 0;
      if (turn > 0) { // Frontschild (N4): dreht nur langsam nach – man kann ihn umlaufen
        let d = want - e.facing;
        while (d > Math.PI) d -= TAU;
        while (d < -Math.PI) d += TAU;
        const m = turn * dt;
        e.facing += d > m ? m : d < -m ? -m : d;
      } else e.facing = want;
    }

    switch (e.state) {
      case 'move':
        moveBehavior(e, dt, p, dx, dy, dist, p === sys.player);
        if (def.behavior === 'boss') {
          updateBossPatterns(e, dt, sys, dist);
        } else {
          let started = false;
          const list = e.abilityList;
          const n = e.eliteLock > 0 ? 0 : Math.min(list.length, e.cooldowns.length - 1); // Platz 0 = Grundangriff; Elite-Sperre (E1): nur Grundangriff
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
        if (e.action.lock && e.stateTime > e.action.lock) { // Laserpunkt folgt dem Ziel bis lock s vor dem Schuss
          e.aimX = p.x;
          e.aimY = p.y;
        }
        if (e.stateTime <= 0) executeAction(e, sys);
        break;
      case 'charge':
        updateCharge(e, dt, sys);
        break;
      case 'channel':
        updateChannel(e, dt, sys);
        break;
      case 'leap': // in der Luft: keine Grenze/Hindernisse bis zur Landung (Landepunkt ist frei)
        updateLeap(e, dt, sys);
        if (e.state === 'leap') return;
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

  // ---------- Brücke für den bossKit (0.7 WB1, Aeryx) ----------
  // Ein Welt-Boss mit behavior 'scripted' nutzt seine klassischen Muster weiter (Manöver kind 'classic' in js/data/bosses.js):
  // act() startet die Aktion wie updateBossPatterns, step() führt Ausrichtung und Zustände windup/charge/channel/leap genau wie update()
  // aus und gibt true zurück, solange die Aktion läuft (danach übernimmt der bossKit Erholung, Pause und die nächste Wahl).
  // Betäubt: im Ausholen angehalten, Ansturm/Salve brechen ab (wie update).
  function act(e, a, sys) {
    startAction(e, a, -1, sys);
  }

  function step(e, dt, sys) {
    if (e.stunTime > 0) {
      if (e.state === 'charge' || e.state === 'channel') { enterRecover(e, e.action); return false; }
      if (e.state === 'leap') { land(e, sys, e.action); return false; }
      return e.state === 'windup';
    }
    const p = target(e, sys);
    if (e.state !== 'charge' && !(e.state === 'windup' && e.action.type === 'charge')) e.facing = Math.atan2(p.y - e.y, p.x - e.x);
    switch (e.state) {
      case 'windup':
        e.stateTime -= dt;
        if (e.action.lock && e.stateTime > e.action.lock) { e.aimX = p.x; e.aimY = p.y; }
        if (e.stateTime <= 0) executeAction(e, sys);
        break;
      case 'charge': updateCharge(e, dt, sys); break;
      case 'channel': updateChannel(e, dt, sys); break;
      case 'leap': updateLeap(e, dt, sys); break;
    }
    return e.state === 'windup' || e.state === 'charge' || e.state === 'channel' || e.state === 'leap';
  }

  G.enemyAI = Object.freeze({ update, canUse, phases, act, step, RECOVER, MAX_INVULN });
})();
