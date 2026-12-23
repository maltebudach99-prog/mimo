// Umbrakhal, der Nachthetzer (0.6 T4 C1) – Turm-Boss Ebene 50 (Bereich Nacht, Arena thronsaal). Steckbrief: docs/turm-bosse-ideen.md B5.
// Signatur Echo-Jagd: P2 Spaltung legt echo.count Scheinbilder (enemies.umbraEcho, Diener mit ownerSerial, 1 Treffer, lifetime s) an die
//   Echo-Plätze; sie gleiten im Abstand echo.orbit um den Spieler. Licht entlarvt: im Schein einer brennenden Laterne (light.lantern), im
//   Mondfleck (light.moons) oder im Lichtfeld des Mondkreuzes vergehen sie. Nach einem Schattenkegel des Bosses schnappt genau EIN Scheinbild
//   mit einem kleinen Kegel nach (echo.cone, eigene volle Warnung ab dem Treffer des echten Kegels).
// P3 Laternen: Laternenlöschen macht die nächste brennende Laterne aus (Fenster), Dunkelheit + dark.step je Laterne (höchstens dark.max);
//   der Spieler zündet sie durch dark.touch s Berührung wieder an – der Lichtstoß blendet Umbrakhal (Fenster dark.window). In P3 gibt es keine Scheinbilder (Dunkelheit und Scheinbilder nie zugleich).
// Haken: patternSafe (Neumond: brennende Laternen sind in P3 sichere Inseln). Zeichnung: bossVisuals.js (drawUmbrakhal), enemyVisuals.js.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const T_CONE = 21, T_ECHO = 22, T_CROSS = 23;
  const SCAN = 0.1;
  const DASH = [6, 8], NODASH = [];

  function isEcho(o, e) { return o.alive && o.ownerSerial === e.serial && !!o.def.echo; }

  const script = {
    init(e, kit) {
      const bk = e.bk, L = bk.def.light, W = kit.sys.world;
      bk.scene = kit.sys.roomScene ? kit.sys.roomScene() : null;
      bk.lamps = [];
      for (const [id, d] of kit.orig) if (id.indexOf('laterne-') === 0) bk.lamps.push({ id, x: d.x, y: d.y, lit: true, touch: 0 });
      bk.moons = L.moons.map((m) => ({ x: W.width / 2 + m[0], y: W.height / 2 + m[1], r: m[2] }));
      bk.cross = { t: 0, x: 0, y: 0, ang: 0, len: 0, hw: 0 }; // Lichtfeld des Mondkreuzes
      bk.snap = { w: -1, t: 0, dmg: 0, o: null, serial: 0 };                    // nachschnappendes Scheinbild
      bk.swap = { t: 0, dur: 1, x: 0, y: 0 };                 // Echotausch: Ziel (Anzeige an beiden Orten)
      bk.scanT = 0;
      bk.inLight = false;
      bk.count = { split: 0, swap: 0, revealed: 0, doused: 0, relit: 0, snaps: 0 }; // Tests
      this._dark(e, kit);
    },

    end(e, kit) {
      const bk = e.bk;
      if (bk.scene && kit.sys && kit.sys.roomScene && kit.sys.roomScene() === bk.scene) for (let i = 0; i < bk.lamps.length; i++) bk.scene.setLit(bk.lamps[i].id, true);
      if (kit.sys) kit.sys.bossDark = 0;
    },

    _doused(bk) { let n = 0; for (let i = 0; i < bk.lamps.length; i++) if (!bk.lamps[i].lit) n++; return n; },

    _dark(e, kit) { if (kit.sys) kit.sys.bossDark = this._doused(e.bk) * e.bk.def.dark.step; },

    _setLamp(e, kit, q, on) {
      q.lit = on; q.touch = 0;
      if (e.bk.scene) e.bk.scene.setLit(q.id, on);
      this._dark(e, kit);
    },

    echoes(e, sys) { let n = 0; const l = sys.enemies; for (let i = 0; i < l.length; i++) if (isEcho(l[i], e)) n++; return n; },

    _dissolve(o, sys) { o.alive = false; o.noReward = true; sys.spawnEffect('blink', o.x, o.y, o.radius + 14, 0.35, '#c9d1ff'); },

    onPhase(e, n, kit) {
      if (e.bk.snap.w >= 0) e.bk.snap.w = -1; // Warnungen sind schon gelöscht
      e.bk.swap.t = 0;
      if (n >= 2 && kit.sys) { const l = kit.sys.enemies; for (let i = 0; i < l.length; i++) if (isEcho(l[i], e)) this._dissolve(l[i], kit.sys); } // Dunkelheit und Scheinbilder nie zugleich
    },

    // Liegt (x, y) im Licht (brennende Laterne, Mondfleck, Lichtfeld)?
    lightAt(bk, x, y) {
      const R = bk.def.light.lantern;
      for (let i = 0; i < bk.lamps.length; i++) { const q = bk.lamps[i]; if (q.lit && (q.x - x) * (q.x - x) + (q.y - y) * (q.y - y) <= R * R) return true; }
      for (let i = 0; i < bk.moons.length; i++) { const q = bk.moons[i]; if ((q.x - x) * (q.x - x) + (q.y - y) * (q.y - y) <= q.r * q.r) return true; }
      const c = bk.cross;
      if (c.t > 0) {
        const co = Math.cos(c.ang), si = Math.sin(c.ang), dx = x - c.x, dy = y - c.y, u = Math.abs(dx * co + dy * si), v = Math.abs(-dx * si + dy * co);
        if ((u <= c.len / 2 && v <= c.hw) || (v <= c.len / 2 && u <= c.hw)) return true;
      }
      return false;
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, D = bk.def, p = sys.player;
      if (bk.cross.t > 0) bk.cross.t -= dt;
      if (bk.swap.t > 0) bk.swap.t -= dt;
      // Scheinbilder gleiten im Kreis um den Spieler (umlaufen Hindernisse nur durch Herausschieben)
      const l = sys.enemies, O = G.obstacles, E = D.echo;
      let k = 0;
      for (let i = 0; i < l.length; i++) {
        const o = l[i];
        if (!isEcho(o, e)) continue;
        o.facing = Math.atan2(p.y - o.y, p.x - o.x);
        if (o.echoSnap > 0) { o.echoSnap -= dt; k++; continue; } // steht beim Schnappen still
        const a = Math.atan2(o.y - p.y, o.x - p.x) + (k % 2 ? -0.35 : 0.35), tx = p.x + Math.cos(a) * E.orbit, ty = p.y + Math.sin(a) * E.orbit;
        const dx = tx - o.x, dy = ty - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1, s = Math.min(d, E.speed * dt);
        o.x += (dx / d) * s; o.y += (dy / d) * s;
        if (O.active) O.resolve(o);
        k++;
      }
      // Nachschnappen: Treffer nach eigener Warnung; vergeht das Scheinbild vorher, verfällt der Kegel
      const S = bk.snap;
      if (S.w >= 0) {
        const w = kit.warns[S.w];
        S.t -= dt;
        if (!w.on || w.tag !== T_ECHO) S.w = -1;
        else if (!S.o.alive || S.o.serial !== S.serial) { kit.drop(w); S.w = -1; }
        else if (S.t <= 0) { kit.hitWarn(w, S.dmg, 'umb.kegel'); kit.drop(w); S.w = -1; }
      }
      // Licht entlarvt + Laternen anzünden
      bk.scanT -= dt;
      if (bk.scanT > 0) return;
      bk.scanT = SCAN;
      bk.inLight = this.lightAt(bk, e.x, e.y);
      for (let i = 0; i < l.length; i++) if (isEcho(l[i], e) && l[i].spawnAge > 0.6 && this.lightAt(bk, l[i].x, l[i].y)) { this._dissolve(l[i], sys); bk.count.revealed++; }
      for (let i = 0; i < bk.lamps.length; i++) {
        const q = bk.lamps[i];
        if (q.lit) continue;
        const near = !p.dead && (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y) <= D.dark.reach * D.dark.reach;
        q.touch = near ? q.touch + SCAN : Math.max(0, q.touch - SCAN);
        if (q.touch >= D.dark.touch) { this._setLamp(e, kit, q, true); bk.count.relit++; kit.openWindow(e, D.dark.window.dur, D.dark.window.mult); sys.spawnEffect('blink', q.x, q.y, 60, 0.4, '#e8edff'); }
      }
    },

    // Neumond: in P3 sind brennende Laternen sichere Inseln (Muster-Maske, nur soweit sie Platz haben)
    patternSafe(e, kit, L, n) {
      const bk = e.bk;
      if (bk.phase < 2) return n;
      for (let i = 0; i < bk.lamps.length && n < 9; i++) if (bk.lamps[i].lit) { L[3 * n] = bk.lamps[i].x; L[3 * n + 1] = bk.lamps[i].y; L[3 * n + 2] = bk.def.dark.island; n++; }
      return n;
    },

    allow(e, id, kit) {
      const n = this.echoes(e, kit.sys);
      if (id === 'umb.spaltung' || id === 'umb.spiegelspiel') return n === 0;
      if (id === 'umb.tausch') return n > 0;
      if (id === 'umb.loeschen' || id === 'umb.finsternis') return this._doused(e.bk) < e.bk.def.dark.maxOut;
      return true;
    },

    // ein Scheinbild schnappt nach (nur eines zugleich)
    _echoSnap(e, kit, sys) {
      const bk = e.bk, C = bk.def.echo.cone, p = sys.player, l = sys.enemies;
      if (bk.snap.w >= 0) return;
      let pick = null, bd = C.r * C.r;
      for (let i = 0; i < l.length; i++) if (isEcho(l[i], e)) { const d = (l[i].x - p.x) * (l[i].x - p.x) + (l[i].y - p.y) * (l[i].y - p.y); if (d < bd) { bd = d; pick = l[i]; } }
      if (!pick) return;
      const w = kit.warn(G.BossKit.W_SECTOR, pick.x, pick.y, C.windup);
      if (!w) return;
      w.ang = Math.atan2(p.y - pick.y, p.x - pick.x); w.r = C.r; w.half = C.half * DEG; w.tag = T_ECHO;
      pick.echoSnap = C.windup + 0.3;
      const S = bk.snap;
      S.w = kit.warns.indexOf(w); S.t = C.windup; S.dmg = kit.damage(e, C.damage); S.o = pick; S.serial = pick.serial;
      bk.count.snaps++;
    },

    handlers: {
      // Schattenkegel nach vorn auf das Ziel
      cone: {
        start(e, st, m, kit, sys, p) {
          const w = kit.warn(G.BossKit.W_SECTOR, e.x, e.y, m.windup);
          if (!w) return false;
          st.ang = Math.atan2(p.y - e.y, p.x - e.x); e.facing = st.ang;
          w.ang = st.ang; w.r = m.r; w.half = m.half * DEG; w.tag = T_CONE;
          st.w0 = kit.warns.indexOf(w);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.facing = st.ang;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const w = kit.warns[st.w0];
          if (w.on && w.tag === T_CONE) { w.x = e.x; w.y = e.y; kit.hitWarn(w, kit.damage(e, m.damage), m.id); kit.drop(w); }
          if (e.bk.phase === 1) script._echoSnap(e, kit, sys);
          return true;
        },
        cancel() {},
      },

      // Mondkreuz: zwei Balken über Kreuz auf dem Ziel, danach Lichtfeld light s (schadlos, entlarvt)
      mooncross: {
        start(e, st, m, kit, sys, p) {
          st.ang = Math.random() * Math.PI; st.ax = p.x; st.ay = p.y;
          for (let i = 0; i < 2; i++) {
            const a = st.ang + (i * Math.PI) / 2, w = kit.warn(G.BossKit.W_RECT, p.x - Math.cos(a) * m.length / 2, p.y - Math.sin(a) * m.length / 2, m.windup);
            if (!w) { this.cancel(e, st, m, kit); return false; }
            w.ang = a; w.len = m.length; w.hw = m.width / 2; w.tag = T_CROSS;
          }
          e.facing = Math.atan2(p.y - e.y, p.x - e.x);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          let hit = false; // Kreuzung trifft nur einmal
          for (let i = 0; i < kit.warns.length; i++) {
            const w = kit.warns[i];
            if (!w.on || w.tag !== T_CROSS) continue;
            if (!hit) hit = kit.hitWarn(w, kit.damage(e, m.damage), m.id);
            kit.drop(w);
          }
          const c = e.bk.cross;
          c.t = m.light; c.x = st.ax; c.y = st.ay; c.ang = st.ang; c.len = m.length; c.hw = m.width / 2;
          if (sys.camera) sys.camera.shake(0.2);
          return true;
        },
        cancel(e, st, m, kit) { for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === T_CROSS) kit.drop(kit.warns[i]); },
      },

      // Spaltung: Scheinbilder an den Echo-Plätzen (nur freie, nicht im Licht)
      split: {
        start(e, st, m, kit, sys) {
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const sc = e.bk.scene, max = e.bk.def.echo.count;
          let n = 0;
          if (sc) for (const mk of sc.marks) {
            if (n >= max || mk.id.indexOf('echo-platz-') !== 0 || !sys.canSpawnMore()) continue;
            const o = sys.spawnEnemy('umbraEcho', mk.x, mk.y, e.scaling, { summoned: true, ownerSerial: e.serial });
            if (o) { o.echoSnap = 0; n++; }
          }
          e.bk.count.split++;
          return true;
        },
        cancel() {},
      },

      // Echotausch: Boss und ein Scheinbild tauschen nach windup den Platz (Zeichen an beiden Orten)
      echoswap: {
        start(e, st, m, kit, sys, p) {
          const l = sys.enemies;
          let pick = null, bd = -1;
          for (let i = 0; i < l.length; i++) if (isEcho(l[i], e)) { const d = (l[i].x - e.x) * (l[i].x - e.x) + (l[i].y - e.y) * (l[i].y - e.y); if (d > bd) { bd = d; pick = l[i]; } }
          if (!pick) return false;
          st.o = pick; st.id = pick.serial;
          pick.echoSnap = m.windup + 0.2; // bleibt stehen
          const s = e.bk.swap; s.t = s.dur = m.windup; s.x = pick.x; s.y = pick.y;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const o = st.o;
          if (!o.alive || o.serial !== st.id) { e.bk.swap.t = 0; return true; } // zerschlagen oder entlarvt: kein Tausch
          if (st.t < m.windup) return false;
          const ex = e.x, ey = e.y, OB = G.obstacles;
          e.x = o.x; e.y = o.y;
          if (OB.active && OB.overlaps(e.x, e.y, e.radius)) { OB.freeSpot(e.x, e.y, e.radius, kit._out); e.x = kit._out.x; e.y = kit._out.y; }
          e.prevX = e.x; e.prevY = e.y;
          o.x = o.prevX = ex; o.y = o.prevY = ey;
          sys.spawnEffect('blink', e.x, e.y, e.radius + 20, 0.35, '#c9d1ff');
          sys.spawnEffect('blink', ex, ey, e.radius, 0.35, '#c9d1ff');
          e.bk.count.swap++;
          return true;
        },
        cancel(e) { e.bk.swap.t = 0; },
      },

      // Laternenlöschen: heult die nächste brennende Laterne aus
      douse: {
        start(e, st, m, kit, sys) {
          const bk = e.bk;
          let bd = Infinity; st.n = -1;
          for (let i = 0; i < bk.lamps.length; i++) { const q = bk.lamps[i]; if (!q.lit) continue; const d = (q.x - e.x) * (q.x - e.x) + (q.y - e.y) * (q.y - e.y); if (d < bd) { bd = d; st.n = i; } }
          if (st.n < 0) return false;
          e.facing = Math.atan2(bk.lamps[st.n].y - e.y, bk.lamps[st.n].x - e.x);
          bk.dousing = st.n; bk.douseK = 0;
          return true;
        },
        update(e, st, m, dt, kit) {
          st.t += dt;
          e.bk.glow = e.bk.douseK = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          script._setLamp(e, kit, e.bk.lamps[st.n], false);
          e.bk.dousing = -1;
          e.bk.count.doused++;
          return true;
        },
        cancel(e) { e.bk.dousing = -1; },
      },
    },

    // Boden: Lichtfeld des Mondkreuzes, Echotausch-Zeichen, gelöschte Laternen (Berührungsring), Löschfaden
    renderGround(ctx, e, kit, time) {
      const bk = e.bk, c = bk.cross;
      if (c.t > 0) {
        ctx.save();
        ctx.translate(c.x, c.y); ctx.rotate(c.ang);
        ctx.globalAlpha = 0.3 * Math.min(1, c.t);
        ctx.fillStyle = '#c9d1ff';
        ctx.beginPath(); // Kreuz als eine Fläche (Mitte nicht doppelt)
        ctx.rect(-c.len / 2, -c.hw, c.len, 2 * c.hw); ctx.rect(-c.hw, -c.len / 2, 2 * c.hw, c.len / 2 - c.hw); ctx.rect(-c.hw, c.hw, 2 * c.hw, c.len / 2 - c.hw);
        ctx.fill();
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      if (bk.swap.t > 0) { // beide Orte: kühler, enger werdender Ring (kein Schaden, daher keine Warnform)
        const k = bk.swap.t / bk.swap.dur;
        ctx.strokeStyle = '#c9d1ff'; ctx.lineWidth = 3; ctx.globalAlpha = 0.9; ctx.setLineDash(DASH);
        ctx.beginPath(); ctx.arc(bk.swap.x, bk.swap.y, 50 + 50 * k, 0, TAU); ctx.moveTo(e.x + 60 + 50 * k, e.y); ctx.arc(e.x, e.y, 60 + 50 * k, 0, TAU); ctx.stroke();
        ctx.setLineDash(NODASH); ctx.globalAlpha = 1;
      }
      for (let i = 0; i < bk.lamps.length; i++) {
        const q = bk.lamps[i];
        if (bk.dousing === i && bk.man) { // Löschfaden vom Maul zur Laterne
          ctx.strokeStyle = '#8fa0c8'; ctx.lineWidth = 4; ctx.globalAlpha = 0.25 + 0.55 * bk.douseK;
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.globalAlpha = 1;
        }
        if (q.lit) continue;
        ctx.strokeStyle = '#dcffe9'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.55 + 0.25 * Math.sin(time * 5); ctx.setLineDash(DASH); // „hier hin“
        ctx.beginPath(); ctx.arc(q.x, q.y, bk.def.dark.reach, 0, TAU); ctx.stroke(); ctx.setLineDash(NODASH);
        if (q.touch > 0) { ctx.globalAlpha = 1; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(q.x, q.y, bk.def.dark.reach - 6, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, q.touch / bk.def.dark.touch)); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.umbrakhal = script;
})();
