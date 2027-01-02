// Mortheos, der Glockenhüter (0.10 D4, Steckbrief docs/patch-0.10-bosse.md Abschnitt 2). Signatur: Hüter und Glocke sind zwei Orte – alle
// Klangringe gehen von der Glocke aus (bk.bell). Wirft er sie, liegt sie als Hindernis, und er ist bis zum Zurückholen verwundbarer.
//   toll    Glockenschlag: Ring mit Lücken von der Glocke (kit.ring); ab Phase 2 prallt er an der Mauer ab und läuft zurück (echo, Lücken um
//           45 Grad versetzt), in Phase 3 zwei Ringe · swing Kegel nach vorn · hurl Glocke werfen (bleibt liegen, läutet beim Aufschlag)
//   reel    Kette reißt die Glocke zurück (Streifen) · shells zwei Schalen: Keil nach vorn, danach nach beiden Seiten
//   peal    Großes Geläut: die Glocke hängt in der Mitte, sicher ist nur der Schallschatten hinter den vier Steinen (w.sight)
// Der Glockensprung ist das Boss-Kit-Manöver leap mit festem Ziel (leapTarget). Zeichnung: js/entities/dungeonBosses.js.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DEG = Math.PI / 180;
  const T_SWING = 51, T_HURL = 52, T_REEL = 53, T_SHELL = 54, T_PEAL = 55;
  const ID = 'mortheos-glocke';

  function hitTag(kit, tag, amount, id) {
    let hit = false;
    for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (!w.on || w.tag !== tag) continue; if (!hit) hit = kit.hitWarn(w, amount, id); kit.drop(w); }
    return hit;
  }
  function dropTag(kit, tag) { for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === tag) kit.drop(kit.warns[i]); }
  function sector(kit, e, ang, r, half, dur, tag) { const w = kit.warn(G.BossKit.W_SECTOR, e.x, e.y, dur); if (w) { w.ang = ang; w.r = r; w.half = half * DEG; w.tag = tag; } return w; }
  function unblock() { const k = G.obstacles.indexOf(ID); if (k >= 0) G.obstacles.remove(k); }
  function grab(e) { const B = e.bk.bell; unblock(); B.mode = 'held'; B.z = 0; e.bk.winT = 0; } // Glocke wieder an der Kette
  function aim(e, p) { return Math.atan2(p.y - e.y, p.x - e.x); }

  const script = {
    init(e) {
      const bk = e.bk;
      bk.bell = { x: e.x, y: e.y + 90, mode: 'held', z: 0, t: 0, ring: 0, swing: 0, def: { shape: 'circle', x: 0, y: 0, r: 44, block: 'solid', id: ID } };
      bk.echo = { t: -1, ang: 0 };
      bk.broken = false; // Phase 3: zwei Schalen
      bk.count = { throws: 0, tolls: 0, echoes: 0, peals: 0 };
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, B = bk.bell;
      if (B.ring > 0) B.ring -= dt;
      if (B.mode === 'held') { // schleift neben ihm her
        const a = e.facing + 0.5 + B.swing, d = bk.broken ? 62 : 104, k = Math.min(1, dt * 9);
        B.x += (e.x + Math.cos(a) * d - B.x) * k;
        B.y += (e.y + Math.sin(a) * d - B.y) * k;
      } else if (B.mode === 'lying') B.t -= dt;
      const E = bk.echo;
      if (E.t > 0 && bk.mode !== 'intro') { // Nachhall: Ring von der Mauer zurück zur Mitte
        E.t -= dt;
        if (E.t <= 0) {
          const A = kit.area(sys), m = bk.mans[Math.min(bk.mans.length - 1, bk.phase)]['mth.nachhall'];
          if (kit.ring(e, A.x, A.y, m.windup, m, E.ang, A.hw)) bk.count.echoes++;
        }
      }
    },

    late(e, dt, kit, sys) { // bleibt in der Arena
      const A = sys.bossArea;
      if (!A) return;
      const dx = e.x - A.x, dy = e.y - A.y, d = Math.sqrt(dx * dx + dy * dy), m = A.r - e.radius * 0.6;
      if (d > m) { e.x = A.x + dx / d * m; e.y = A.y + dy / d * m; }
    },

    onPhase(e, n) {
      grab(e);
      e.bk.echo.t = -1;
      if (n >= 2) e.bk.broken = true;
    },
    end() { unblock(); },

    // liegt die Glocke, holt er sie spätestens nach lie s zurück
    wants(e) { const B = e.bk.bell; return B.mode === 'lying' && B.t <= 0 ? 'mth.einholen' : null; },
    allow(e, id) {
      const lying = e.bk.bell.mode === 'lying';
      if (id === 'mth.einholen' || id === 'mth.sprung') return lying;
      return !lying || id === 'mth.schlag';
    },
    leapTarget(e, m, p, out) { const B = e.bk.bell; if (B.mode !== 'lying') return false; out.x = B.x; out.y = B.y; unblock(); return true; },
    onLand(e, m, x, y, kit, sys) {
      if (m.cracks && sys.zones) sys.zones.add(m.cracks, x, y, x, y, kit.damage(e, 1), e.serial);
      grab(e); e.bk.bell.ring = 0.6; if (sys.audio) sys.audio.play('thunder', 0.5); },

    handlers: {
      toll: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk, B = bk.bell, A = kit.area(sys);
          if (bk.echo.t > 0) return false; // erst der Nachhall: zwei Ringe gegeneinander könnten die Lücken versperren
          for (let i = 0; i < kit.rings.length; i++) if (kit.rings[i].on && kit.rings[i].speed < 0) return false;
          st.ang = Math.atan2(p.y - B.y, p.x - B.x) + Math.PI / m.lanes.count; // Spieler steht zwischen zwei Lücken
          if (!kit.ring(e, B.x, B.y, m.windup, m, st.ang, A.hw * 2)) return false;
          e.facing = aim(e, p);
          bk.count.tolls++;
          // Nachhall startet, wenn der Ring die Mauer erreicht
          if (m.echo) { bk.echo.t = m.windup + Math.max(0.5, (A.hw - Math.hypot(B.x - A.x, B.y - A.y) * 0.5) / m.speed); bk.echo.ang = st.ang + 45 * DEG; }
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          const B = e.bk.bell;
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (B.mode === 'held') B.swing = Math.sin(st.t * 9) * 0.25 * e.bk.glow;
          if (st.t < m.windup) return false;
          B.swing = 0; B.ring = 0.7;
          if (m.second) kit.ring(e, B.x, B.y, m.second.delay, m, st.ang + m.second.rotate * DEG, kit.area(sys).hw * 2);
          if (sys.camera) sys.camera.shake(0.35);
          if (sys.audio) sys.audio.play('bossAppear', 0.35);
          return true;
        },
        cancel(e) { e.bk.bell.swing = 0; },
      },

      swing: {
        can(e) { return e.bk.bell.mode === 'held'; },
        start(e, st, m, kit, sys, p) {
          st.ang = e.facing = aim(e, p);
          return !!sector(kit, e, st.ang, m.r, m.half, m.windup, T_SWING);
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.facing = st.ang;
          const B = e.bk.bell, q = st.t / m.windup;
          e.bk.glow = Math.min(1, q);
          B.swing = q < 1 ? -1.5 * Math.min(1, q * 1.4) : -1.5 + 2.6 * Math.min(1, (st.t - m.windup) / 0.22);
          if (st.t < m.windup) return false;
          if (st.stage === 0) { st.stage = 1; hitTag(kit, T_SWING, kit.damage(e, m.damage), m.id); if (sys.camera) sys.camera.shake(0.3); }
          if (st.t < m.windup + 0.3) return false;
          B.swing = 0;
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_SWING); e.bk.bell.swing = 0; },
      },

      hurl: {
        can(e) { return e.bk.bell.mode === 'held' && !e.bk.broken; },
        start(e, st, m, kit, sys, p) {
          const A = kit.area(sys);
          let x = p.x, y = p.y;
          const d = Math.hypot(x - A.x, y - A.y), lim = A.hw - 110; // nie an der Mauer (keine Tasche)
          if (d > lim) { x = A.x + (x - A.x) / d * lim; y = A.y + (y - A.y) / d * lim; }
          const w = kit.warn(G.BossKit.W_CIRCLE, x, y, m.windup);
          if (!w) return false;
          w.r = m.r; w.tag = T_HURL;
          st.ax = x; st.ay = y;
          e.facing = Math.atan2(y - e.y, x - e.x);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          const bk = e.bk, B = bk.bell, fly = 0.45;
          st.t += dt;
          bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup - fly) { B.swing = st.t * 14; return false; } // schwingt sie über dem Kopf
          if (st.stage === 0) { st.stage = 1; B.swing = 0; B.mode = 'fly'; st.bx = B.x; st.by = B.y; }
          const q = Math.min(1, (st.t - m.windup + fly) / fly);
          B.x = st.bx + (st.ax - st.bx) * q; B.y = st.by + (st.ay - st.by) * q; B.z = Math.sin(q * Math.PI);
          if (q < 1) return false;
          B.z = 0;
          hitTag(kit, T_HURL, kit.damage(e, m.damage), m.id);
          const O = G.obstacles, A = kit.area(sys);
          B.def.x = B.x; B.def.y = B.y;
          if (O.room && !O.overlaps(B.x, B.y, 46) && O.add(B.def) >= 0) { B.mode = 'lying'; B.t = m.lie; kit.openWindow(e, m.lie + 1.2, m.taken); } else B.mode = 'held';
          B.ring = 0.7;
          bk.count.throws++;
          const t = bk.mans[Math.min(bk.mans.length - 1, bk.phase)]['mth.schlag'];
          kit.ring(e, B.x, B.y, m.toll, t, Math.atan2(sys.player.y - B.y, sys.player.x - B.x) + Math.PI / 4, A.hw * 2); // läutet beim Aufschlag einmal
          if (sys.camera) sys.camera.shake(0.5);
          if (sys.particles) sys.particles.burst('dust', B.x, B.y, 18);
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_HURL); if (e.bk.bell.mode === 'fly') grab(e); e.bk.bell.swing = 0; },
      },

      reel: {
        can(e) { return e.bk.bell.mode === 'lying'; },
        start(e, st, m, kit) {
          const B = e.bk.bell, dx = B.x - e.x, dy = B.y - e.y;
          if (B.mode !== 'lying') return false; // Kette nach einem Wurf, der keinen Platz fand
          st.ang = Math.atan2(dy, dx); st.len = Math.hypot(dx, dy);
          e.facing = st.ang;
          st.ax = B.x; st.ay = B.y;
          const w = kit.warn(G.BossKit.W_RECT, B.x, B.y, m.windup);
          if (!w) return false;
          w.ang = st.ang + Math.PI; w.len = st.len; w.hw = m.width / 2; w.tag = T_REEL;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          const B = e.bk.bell;
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          if (st.stage === 0) { st.stage = 1; unblock(); B.mode = 'fly'; hitTag(kit, T_REEL, kit.damage(e, m.damage), m.id); if (sys.audio) sys.audio.play('windGust'); }
          const q = Math.min(1, (st.t - m.windup) / 0.25);
          B.x = st.ax + (e.x + Math.cos(st.ang) * 90 - st.ax) * q; B.y = st.ay + (e.y + Math.sin(st.ang) * 90 - st.ay) * q;
          if (q < 1) return false;
          grab(e);
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_REEL); if (e.bk.bell.mode === 'fly') grab(e); },
      },

      shells: {
        start(e, st, m, kit, sys, p) {
          st.ang = e.facing = aim(e, p);
          return !!sector(kit, e, st.ang, m.r, m.half, m.windup, T_SHELL);
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.facing = st.ang;
          const dur = st.stage ? m.windup2 : m.windup;
          e.bk.glow = Math.min(1, st.t / dur);
          e.bk.bell.swing = st.stage ? 0.9 * e.bk.glow : -0.45 * e.bk.glow;
          if (st.t < dur) return false;
          hitTag(kit, T_SHELL, kit.damage(e, m.damage), m.id);
          e.bk.bell.ring = 0.5;
          if (sys.camera) sys.camera.shake(0.35);
          if (st.stage === 1) { e.bk.bell.swing = 0; return true; }
          st.stage = 1; st.t = 0; // jetzt nach beiden Seiten: sicher ist es vor und hinter ihm
          const a = sector(kit, e, st.ang + Math.PI / 2, m.r, m.half, m.windup2, T_SHELL), b = sector(kit, e, st.ang - Math.PI / 2, m.r, m.half, m.windup2, T_SHELL);
          if (!a && !b) return true;
          return false;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_SHELL); e.bk.bell.swing = 0; },
      },

      peal: {
        can(e) { return e.bk.bell.mode !== 'fly'; },
        start(e, st, m, kit, sys) {
          for (let i = 0; i < kit.rings.length; i++) if (kit.rings[i].on) { kit.drop(kit.rings[i].w); kit.rings[i].on = false; } // nie Muster und Ring zugleich
          e.bk.echo.t = -1;
          const A = kit.area(sys), w = kit.warn(G.BossKit.W_SECTOR, A.x, A.y, m.windup);
          if (!w) return false;
          w.ang = 0; w.half = Math.PI; w.r = A.hw + 60; w.sight = true; w.tag = T_PEAL;
          grab(e);
          e.bk.bell.mode = 'fly';
          st.ax = e.bk.bell.x; st.ay = e.bk.bell.y; st.bx = A.x; st.by = A.y;
          e.bk.count.peals++;
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          const B = e.bk.bell, q = Math.min(1, st.t / 0.6);
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          B.x = st.ax + (st.bx - st.ax) * q; B.y = st.ay + (st.by - st.ay) * q; B.z = q * 0.8;
          e.facing = Math.atan2(B.y - e.y, B.x - e.x);
          if (st.t < m.windup) return false;
          if (st.stage === 0) { st.stage = 1; B.ring = 1; hitTag(kit, T_PEAL, kit.damage(e, m.damage), m.id); if (sys.camera) sys.camera.shake(0.8); if (sys.audio) sys.audio.play('bossAppear', 0.8); }
          if (st.t < m.windup + 0.5) return false;
          grab(e);
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_PEAL); grab(e); },
      },
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.mortheos = script;
})();
