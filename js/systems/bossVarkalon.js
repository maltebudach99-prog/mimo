// Varkalon, der Torwächter (0.10 D4, Steckbrief docs/patch-0.10-bosse.md Abschnitt 1). Signatur: das Tor vor der Brust – Frontschild (enemy.js
// guardFactor), dreht langsam nach (def.turn im Boss-Kit); in Phase 3 zerbricht er (e.guardOff). Eigene Manöver-Arten:
//   ram     Sturm bis zur Wand; zerschmettert Brocken und seine eigene Wand; prallt er in ein Wandgitter (Kennung gitter-), steckt er fest
//   slam    Kegel nach vorn; plant Querwand einpflanzen und vorschieben; wings zwei fliegende Bruchstücke; grates Gitterstreifen
// Zustand gehört zum Kampf (e.bk). Zeichnung: js/entities/dungeonBosses.js (bk.ram, bk.wall, bk.wings, bk.pose).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DEG = Math.PI / 180;
  const T_RAM = 41, T_SLAM = 42, T_PLANT = 43, T_WING = 44, T_GRATE = 45;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function rectWarn(kit, x, y, ang, len, hw, dur, tag) {
    const w = kit.warn(G.BossKit.W_RECT, x, y, dur);
    if (w) { w.ang = ang; w.len = len; w.hw = hw; w.tag = tag; }
    return w;
  }
  function hitTag(e, kit, tag, amount, id) { // alle Warnungen der Art schlagen zu, der Spieler höchstens einmal
    let hit = false;
    for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (!w.on || w.tag !== tag) continue; if (!hit) hit = kit.hitWarn(w, amount, id); kit.drop(w); }
    return hit;
  }
  function dropTag(kit, tag) { for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === tag) kit.drop(kit.warns[i]); }
  function push(p, dx, dy, by) { const d = Math.sqrt(dx * dx + dy * dy) || 1; if (p.pushX !== undefined) { p.pushX += dx / d * by * 4; p.pushY += dy / d * by * 4; } }
  function wallGone(bk, sys) { // Schildwall wegräumen
    const W = bk.wall;
    if (!W.on) return;
    W.on = false;
    const k = G.obstacles.indexOf(W.def.id);
    if (k >= 0) G.obstacles.remove(k);
    if (sys && sys.particles) sys.particles.burst('debris', W.x, W.y, 14, '#8f96ae');
  }

  // Hält er das Tor gerade vor die Brust? Beim Rammen, Springen, bei den Fallgittern und in der Erholung danach nicht – das sind die
  // Gelegenheiten für alle, die ihn nicht umlaufen können (Fernkämpfer). Die Zeichnung zeigt es: Flügel vor der Brust oder daneben.
  function guards(bk, man) {
    if (bk.phase >= 2 || bk.mode === 'stun' || bk.mode === 'rest') return false;
    return !(man && (man.kind === 'leap' || man.kind === 'grates' || (man.kind === 'ram' && bk.st.stage === 1)));
  }

  const script = {
    init(e) {
      const bk = e.bk, L = G.bossData.maneuvers['var.schildwall'].len / 2, B = 22;
      e.guardOff = false;
      bk.ram = 0;       // Rammarm −1 zurück … 1 vor
      bk.pose = 0;      // Flügel vor der Brust 0…1
      bk.wall = { on: false, x: 0, y: 0, ang: 0, t: 0, def: { shape: 'poly', x: 0, y: 0, pts: [-B, -L, B, -L, B, L, -B, L], block: 'solid', id: 'varkalon-wand' } };
      bk.wings = [{ on: false, x: 0, y: 0, rot: 0, hit: 0 }, { on: false, x: 0, y: 0, rot: 0, hit: 0 }];
      bk.count = { stuck: 0, rams: 0, walls: 0 };
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, man = bk.mode === 'man' ? bk.man : null;
      e.guardOff = !guards(bk, man);
      if (!man || man.kind !== 'ram') bk.ram += (0 - bk.ram) * Math.min(1, dt * 6);
      bk.pose += ((man && man.kind === 'plant' ? 1 : e.guardOff ? 0 : 0.7) - bk.pose) * Math.min(1, dt * 5);
      if (bk.wall.on) { bk.wall.t -= dt; if (bk.wall.t <= 0) wallGone(bk, sys); }
      if (!man || man.kind !== 'wings') bk.wings[0].on = bk.wings[1].on = false;
    },

    // nach der Bewegung: bleibt in der runden Arena (Regel 0.5)
    late(e, dt, kit, sys) {
      const A = sys.bossArea;
      if (!A) return;
      const dx = e.x - A.x, dy = e.y - A.y, d = Math.sqrt(dx * dx + dy * dy), m = A.r - e.radius * 0.6;
      if (d > m) { e.x = A.x + dx / d * m; e.y = A.y + dy / d * m; }
    },

    end(e, kit) { wallGone(e.bk, kit.sys); e.guardOff = false; },

    allow(e, id) { return !(e.bk.wall.on && (id === 'var.schildwall' || id === 'var.k2')); }, // nie zwei Wände

    handlers: {
      ram: {
        start(e, st, m, kit, sys, p) {
          st.ang = Math.atan2(p.y - e.y, p.x - e.x);
          e.facing = st.ang;
          const W = G.obstacles.walls, c = Math.cos(st.ang), s = Math.sin(st.ang);
          // Weg bis zur Wand (Mauer); ohne Dungeon-Wände bis zum Kartenrand
          const far = 2400, t = W ? W.segment(e.x, e.y, e.x + c * far, e.y + s * far, 0) * far : G.BossKit.rayLength(e.x, e.y, st.ang, e.radius * 0.6, far, sys.world, G.Obstacles.SHOT);
          st.len = Math.max(0, t - e.radius * 0.75);
          st.ax = e.x; st.ay = e.y;
          const w = rectWarn(kit, e.x, e.y, st.ang, st.len + e.radius * 0.75, m.width / 2, m.windup, T_RAM);
          return !!w;
        },
        update(e, st, m, dt, kit, sys, p) {
          const bk = e.bk, O = G.obstacles, c = Math.cos(st.ang), s = Math.sin(st.ang);
          st.t += dt;
          e.facing = st.ang;
          if (st.stage === 0) {
            bk.ram = -Math.min(1, st.t / (m.windup * 0.6));
            bk.glow = Math.min(1, st.t / m.windup);
            if (st.t < m.windup) return false;
            st.stage = 1;
            st.n = 0;
            e.state = 'charge';
            bk.count.rams++;
            dropTag(kit, T_RAM);
          }
          bk.ram = Math.min(1, bk.ram + dt * 12);
          const step = Math.min(m.speed * dt, st.len - st.n);
          st.n += step;
          e.x = st.ax + c * st.n; e.y = st.ay + s * st.n;
          // Brocken und die eigene Wand zersplittern
          for (let i = sys.covers.length - 1; i >= 0; i--) {
            const q = sys.covers[i], dx = q.def.x - e.x, dy = q.def.y - e.y, r = e.radius + 46;
            if (dx * dx + dy * dy < r * r) { if (O.def[q.k] === q.def) O.remove(q.k); if (sys.particles) sys.particles.burst('debris', q.def.x, q.def.y, 14, '#8a7f6a'); sys.covers.splice(i, 1); }
          }
          if (bk.wall.on) { const a = Math.cos(bk.wall.ang), b = Math.sin(bk.wall.ang), u = (e.x - bk.wall.x) * a + (e.y - bk.wall.y) * b, v = -(e.x - bk.wall.x) * b + (e.y - bk.wall.y) * a; if (Math.abs(u) < e.radius + 22 && Math.abs(v) < 210 + e.radius * 0.5) wallGone(bk, sys); }
          if (!st.hit && !p.dead) { // trifft nur im gewarnten Streifen
            const dx = p.x - e.x, dy = p.y - e.y, u = dx * c + dy * s, v = Math.abs(-dx * s + dy * c), edge = p.radius * G.groundZoneData.zones.hitEdge;
            if (v <= m.width / 2 + edge && u > -e.radius && u < e.radius + p.radius) {
              st.hit = true;
              const d = kit.hitPlayer(p, kit.damage(e, m.damage), m.id, false);
              if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
              const side = -dx * s + dy * c >= 0 ? 1 : -1;
              push(p, -s * side + c * 0.3, c * side + s * 0.3, m.push); // zur Seite weg, nie vor ihm her
            }
          }
          if (sys.allies) { const l = sys.allies.active; for (let i = l.length - 1; i >= 0; i--) { const a = l[i], r = a.radius + e.radius; if (!a.bossHit && (a.x - e.x) * (a.x - e.x) + (a.y - e.y) * (a.y - e.y) < r * r) { a.bossHit = true; sys.allies.damageAlly(a, kit.damage(e, m.damage), null); } } }
          if (st.n < st.len - 0.5) return false;
          if (sys.allies) for (const a of sys.allies.active) a.bossHit = false;
          if (sys.camera) sys.camera.shake(0.5);
          const fx = e.x + c * e.radius, fy = e.y + s * e.radius;
          if (sys.particles) sys.particles.burst('dust', fx, fy, 20);
          for (let k = 0; k < O.count; k++) { // Prall in ein Wandgitter?
            if (!O.alive[k] || !O.tag[k] || O.tag[k].indexOf('gitter-') !== 0) continue;
            const gx = Math.max(0, Math.abs(fx - O.cx[k]) - O.a[k]), gy = Math.max(0, Math.abs(fy - O.cy[k]) - O.b[k]);
            if (gx * gx + gy * gy > 60 * 60) continue;
            bk.count.stuck++;
            kit.stun(e, m.stun, m.taken);
            if (sys.particles) sys.particles.burst('debris', fx, fy, 20, '#55504c');
            return true;
          }
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_RAM); },
      },

      slam: {
        start(e, st, m, kit, sys, p) {
          st.ang = Math.atan2(p.y - e.y, p.x - e.x);
          e.facing = st.ang;
          const w = kit.warn(G.BossKit.W_SECTOR, e.x, e.y, m.windup);
          if (!w) return false;
          w.ang = st.ang; w.r = m.r; w.half = m.half * DEG; w.tag = T_SLAM;
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          e.facing = st.ang;
          e.bk.glow = Math.min(1, st.t / m.windup);
          e.bk.pose = Math.max(e.bk.pose, 0.6 * Math.min(1, st.t / m.windup));
          if (st.t < m.windup) return false;
          if (hitTag(e, kit, T_SLAM, kit.damage(e, m.damage), m.id)) push(p, p.x - e.x, p.y - e.y, m.push);
          if (sys.camera) sys.camera.shake(0.35);
          if (sys.particles) sys.particles.burst('dust', e.x + Math.cos(st.ang) * 110, e.y + Math.sin(st.ang) * 110, 16);
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_SLAM); },
      },

      plant: {
        can(e) { return !e.bk.wall.on && G.obstacles.room; },
        start(e, st, m, kit, sys, p) {
          const bk = e.bk, A = kit.area(sys);
          st.ang = Math.atan2(p.y - e.y, p.x - e.x);
          e.facing = st.ang;
          const c = Math.cos(st.ang), s = Math.sin(st.ang);
          // Platz der Wand: so weit innen, dass beide Enden frei bleiben (nie eine Tasche an der Mauer)
          st.ax = e.x + c * m.ahead; st.ay = e.y + s * m.ahead;
          const lim = Math.min(A.hw, A.hh) - m.len / 2 - 90, d = Math.hypot(st.ax - A.x, st.ay - A.y);
          if (d > lim) { st.ax = A.x + (st.ax - A.x) / d * lim; st.ay = A.y + (st.ay - A.y) / d * lim; }
          // Schiebeweg endet ebenfalls vor dem Rand
          st.len = 0;
          for (let q = m.slide; q > 0 && !st.len; q -= 25) if (Math.hypot(st.ax + c * q - A.x, st.ay + s * q - A.y) <= lim + 60) st.len = q;
          const w = rectWarn(kit, st.ax - c * m.hw, st.ay - s * m.hw, st.ang, m.hw * 2, m.len / 2, m.windup, T_PLANT);
          if (!w) return false;
          bk.wall.ang = st.ang;
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          const bk = e.bk, W = bk.wall, O = G.obstacles, c = Math.cos(st.ang), s = Math.sin(st.ang);
          st.t += dt;
          bk.glow = Math.min(1, st.t / m.windup);
          if (st.stage === 0) { // Warnung → Wand steht
            e.facing = st.ang;
            if (st.t < m.windup) return false;
            const struck = hitTag(e, kit, T_PLANT, kit.damage(e, m.damage), m.id);
            W.def.x = W.x = st.ax; W.def.y = W.y = st.ay;
            const k = O.add(W.def);
            if (k < 0) return true;
            O.pose(k, W.x, W.y, st.ang); O.commit();
            if (struck) push(p, c, s, 60); // erst jetzt: add/commit löschen Stöße (main.js onChange)
            W.on = true; W.t = m.life;
            bk.count.walls++;
            if (sys.camera) sys.camera.shake(0.4);
            if (sys.particles) sys.particles.burst('dust', W.x, W.y, 18);
            if (!(st.len > 0) || !rectWarn(kit, W.x, W.y, st.ang, st.len + m.hw, m.len / 2, m.warn2, T_PLANT)) return true;
            st.stage = 1; st.t = 0;
            return false;
          }
          const k = W.on ? O.indexOf(W.def.id) : -1;
          if (k < 0) { dropTag(kit, T_PLANT); return true; }
          if (st.stage === 1) { if (st.t < m.warn2) return false; st.stage = 2; st.t = 0; dropTag(kit, T_PLANT); }
          const q = Math.min(1, st.t / m.slideTime), d = st.len * q;
          W.x = W.def.x = st.ax + c * d; W.y = W.def.y = st.ay + s * d;
          if (!st.hit && !p.dead) { // die schiebende Wand trifft einmal und nimmt mit
            const u = (p.x - W.x) * c + (p.y - W.y) * s, v = Math.abs(-(p.x - W.x) * s + (p.y - W.y) * c);
            if (u > -10 && u < 22 + p.radius + 8 && v < m.len / 2 + p.radius * 0.5) { st.hit = true; kit.hitPlayer(p, kit.damage(e, m.damage), m.id, false); }
          }
          O.pose(k, W.x, W.y, st.ang);
          O.sliding = q < 1; // main.js onChange: sanft mitschieben; der letzte Takt räumt gründlich auf (nie in der Wand)
          O.commit();
          O.sliding = false;
          return q >= 1;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_PLANT); },
      },

      wings: {
        start(e, st, m, kit, sys, p) {
          st.ang = Math.atan2(p.y - e.y, p.x - e.x);
          e.facing = st.ang;
          st.ax = e.x; st.ay = e.y;
          let n = 0;
          const side = Math.random() < 0.5 ? -1 : 1;
          for (let k = 0; k < 2; k++) {
            const a = st.ang + k * side * m.spread * DEG, W = G.obstacles.walls, c = Math.cos(a), s = Math.sin(a), q = e.bk.wings[k];
            q.len = m.length * (W ? W.segment(e.x, e.y, e.x + c * m.length, e.y + s * m.length, 0) : 1);
            q.c = c; q.s = s; q.hit = 0;
            if (rectWarn(kit, e.x, e.y, a, q.len, m.width / 2, m.windup, T_WING)) n++;
          }
          return n === 2 || (dropTag(kit, T_WING), false);
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          e.facing = st.ang;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          if (st.stage === 0) { st.stage = 1; dropTag(kit, T_WING); }
          const t = st.t - m.windup, all = m.out + m.back, f = t < m.out ? t / m.out : Math.max(0, 1 - (t - m.out) / m.back), way = t < m.out ? 1 : 2;
          for (let k = 0; k < 2; k++) {
            const q = e.bk.wings[k];
            q.on = t < all;
            q.x = st.ax + q.c * q.len * f; q.y = st.ay + q.s * q.len * f; q.rot += dt * 16;
            const dx = p.x - q.x, dy = p.y - q.y, r = m.width / 2 + p.radius * G.groundZoneData.zones.hitEdge;
            if (q.hit < way && !p.dead && dx * dx + dy * dy < r * r) { q.hit = way; kit.hitPlayer(p, kit.damage(e, m.damage), m.id, false); }
            if (sys.allies) { const l = sys.allies.active; for (let i = l.length - 1; i >= 0; i--) { const a = l[i]; if ((a.x - q.x) * (a.x - q.x) + (a.y - q.y) * (a.y - q.y) < (r + a.radius) * (r + a.radius) * 0.5 && !(a.wingT > kit.clock)) { a.wingT = kit.clock + 0.6; sys.allies.damageAlly(a, kit.damage(e, m.damage), null); } } }
          }
          return t >= all;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_WING); },
      },

      grates: {
        _lay(st, m, kit, sys, odd) { // Streifen im Wechsel; Anfang auf der Arena-Sehne (innerhalb der Mauern)
          const A = kit.area(sys), R = Math.min(A.hw, A.hh), n = Math.ceil(R / m.width), c = Math.cos(st.ang), s = Math.sin(st.ang);
          let laid = 0;
          for (let k = -n; k < n; k++) {
            if ((k & 1) !== odd) continue;
            const u = (k + 0.5) * m.width, h2 = R * R - Math.min(Math.abs(u), R) * Math.min(Math.abs(u), R);
            if (h2 < 90 * 90) continue;
            const h = Math.sqrt(h2) - 6;
            if (rectWarn(kit, A.x - s * u - c * h, A.y + c * u - s * h, st.ang, 2 * h, m.width / 2, m.windup, T_GRATE)) laid++;
          }
          return laid;
        },
        start(e, st, m, kit, sys) {
          st.ang = Math.random() < 0.5 ? 0 : Math.PI / 2;
          st.id = Math.random() < 0.5 ? 0 : 1;
          if (!this._lay(st, m, kit, sys, st.id)) return false;
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          e.bk.grateT = 0.35; e.bk.grateAng = st.ang; e.bk.grateOdd = st.stage ? 1 - st.id : st.id;
          hitTag(e, kit, T_GRATE, kit.damage(e, m.damage), m.id);
          if (sys.camera) sys.camera.shake(0.5);
          if (st.stage === 0) { st.stage = 1; st.t = 0; return !this._lay(st, m, kit, sys, 1 - st.id); }
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_GRATE); },
      },
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.varkalon = script;
})();
