// Voltharr, der Donnergott (0.6 T4 A2) – Signatur Taktschlag + Spulennetz: def.beat (Takt-Zähler des Boss-Kits, Manöver beginnen nur auf
// einem Schlag, alle Warnzeiten sind Vielfache von 0,6 s) und die Spulen der Arena (def.coils = Kennungs-Anfang) als Sprungziele und
// Blitzquellen. Eigene Manöver-Arten hier:
//   boomerang  Hammer-Bumerang: count Hämmer (spread Grad) fliegen length px hin (out s) und zurück (back s); trifft je Weg einmal
//   zones      Stromwand: Bodenzonen (Vorlage m.zone) entlang einer Leitbahn (layout 'conduit') oder als Dreieck über die Spulen 1/3/5
//              bzw. 2/4/6 (layout 'triangle', Innenraum sicher)
//   swing      Kettenschwung: Ringwarnung (r, band), danach heads Hammerköpfe (headR) turn °/s für dur s um den Boss; Kette harmlos
// Haken für das Kit: leapTarget (Spulensprung: Spule am Spieler bzw. letzte Spule der Warnreihe), salvoSpots (Warnreihe: 4 Spulen
// nacheinander), onImpact (Überladung in Phase 3 zerstört bis zu def.burnMax Spulen – der Brandfleck der Arena bleibt).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const MAXH = 2; // Hämmer gleichzeitig
  const HEADS = 4;
  const TRI = [[0, 2, 4], [1, 3, 5]];

  function alive(c) { return c.alive && G.obstacles.indexOf(c.id) >= 0; }

  const script = {
    init(e, kit) {
      const bk = e.bk;
      const def = bk.def;
      bk.coils = [];
      for (let i = 1; i <= 9; i++) {
        const id = def.coils + i;
        const d = kit.orig.get(id);
        if (!d) continue;
        bk.coils.push({ id, x: d.x, y: d.y, alive: true, charge: 0, cmd: { cmd: 'remove', target: id, warn: 0, x: d.x, y: d.y } });
      }
      // Leitbahnen (Markierungen conduit) als Strecken; Enden an der nächsten Spule (für „lebt die Bahn noch?“)
      bk.conduits = [];
      const sc = kit.sys && kit.sys.roomScene ? kit.sys.roomScene() : null;
      if (sc) for (const mk of sc.marks) {
        if (mk.kind !== 'conduit') continue;
        const c = Math.cos(mk.angle), s = Math.sin(mk.angle), h = mk.len / 2;
        const q = { x0: mk.x - c * h, y0: mk.y - s * h, x1: mk.x + c * h, y1: mk.y + s * h, a: -1, b: -1 };
        let da = Infinity, db = Infinity;
        bk.coils.forEach((co, i) => {
          const d0 = Math.hypot(co.x - q.x0, co.y - q.y0), d1 = Math.hypot(co.x - q.x1, co.y - q.y1);
          if (d0 < da) { da = d0; q.a = i; }
          if (d1 < db) { db = d1; q.b = i; }
        });
        bk.conduits.push(q);
      }
      bk.burned = 0;
      bk.rowLast = -1;
      bk.ham = { n: 0, out: false, x: new Float32Array(MAXH), y: new Float32Array(MAXH), a: new Float32Array(MAXH), hit: new Uint8Array(MAXH) };
      bk.swing = { on: false, ang: 0, r: 0, n: 0, headR: 0, last: new Float32Array(HEADS) };
      bk.tri = -1; bk.triT = 0;
    },

    update(e, dt) {
      const bk = e.bk;
      for (let i = 0; i < bk.coils.length; i++) if (bk.coils[i].charge > 0) bk.coils[i].charge -= dt;
      if (bk.triT > 0) bk.triT -= dt;
    },

    // Spulensprung: in der Kombo K2 die letzte Spule der Warnreihe, sonst die lebende Spule am nächsten zum Spieler (nicht die eigene)
    leapTarget(e, m, p, out) {
      const bk = e.bk;
      let pick = -1;
      if (bk.rowLast >= 0 && bk.chain && alive(bk.coils[bk.rowLast])) pick = bk.rowLast;
      bk.rowLast = -1;
      if (pick < 0) {
        let bd = Infinity;
        for (let i = 0; i < bk.coils.length; i++) {
          const c = bk.coils[i];
          if (!alive(c) || Math.hypot(c.x - e.x, c.y - e.y) < 200) continue;
          const d = Math.hypot(c.x - p.x, c.y - p.y);
          if (d < bd) { bd = d; pick = i; }
        }
      }
      if (pick < 0) return false;
      out.x = bk.coils[pick].x;
      out.y = bk.coils[pick].y;
      return true;
    },

    onLand(e, m, x, y) {
      for (const c of e.bk.coils) if (Math.hypot(c.x - x, c.y - y) < 60) c.charge = 1.2; // Spule lädt
    },

    // Warnreihe: bis zu count lebende Spulen nacheinander rund um das Sechseck, beginnend an der Spule nächst dem Spieler
    salvoSpots(e, m, p, P) {
      const bk = e.bk;
      const L = bk.coils.length;
      let start = -1, bd = Infinity;
      for (let i = 0; i < L; i++) {
        if (!alive(bk.coils[i])) continue;
        const d = Math.hypot(bk.coils[i].x - p.x, bk.coils[i].y - p.y);
        if (d < bd) { bd = d; start = i; }
      }
      if (start < 0) return 0;
      const dir = Math.random() < 0.5 ? 1 : -1;
      let n = 0;
      for (let k = 0; k < L && n < m.count; k++) {
        const i = (((start + dir * k) % L) + L) % L;
        const c = bk.coils[i];
        if (!alive(c)) continue;
        P[2 * n] = c.x; P[2 * n + 1] = c.y; n++;
        c.charge = 0.6 + 0.6 * n; // blinkt im Takt der Reihenfolge
        bk.rowLast = i;
      }
      return n;
    },

    // Überladung (Phase 3, breaks): nächste lebende Spule bis 200 px außerhalb des Rings wird zerstört (höchstens def.burnMax je Kampf)
    onImpact(e, x, y, r, prefix, kit, sys) {
      const bk = e.bk;
      if (bk.burned >= bk.def.burnMax) return;
      let pick = null, bd = Infinity;
      for (const c of bk.coils) {
        if (!alive(c) || c.id.indexOf(prefix) !== 0) continue;
        const d = Math.hypot(c.x - x, c.y - y);
        if (d <= r + 200 && d < bd) { bd = d; pick = c; } // Entladung springt bis 200 px über den Ring hinaus auf die nächste Spule
      }
      if (!pick) return;
      pick.alive = false;
      bk.burned++;
      kit.terrain(e, pick.cmd);
      if (sys.particles) sys.particles.burst('stormSpark', pick.x, pick.y, 20);
    },

    handlers: {
      boomerang: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          const H = bk.ham;
          st.ang = Math.atan2(p.y - e.y, p.x - e.x);
          e.facing = st.ang;
          H.n = Math.min(MAXH, m.count);
          for (let i = 0; i < H.n; i++) {
            const a = st.ang + (H.n > 1 ? (i / (H.n - 1) - 0.5) * m.spread * DEG : 0);
            H.a[i] = a; H.x[i] = e.x; H.y[i] = e.y; H.hit[i] = 0;
            const w = kit.warn(G.BossKit.W_RECT, e.x, e.y, m.windup);
            if (w) { w.ang = a; w.len = m.length; w.hw = m.width / 2; w.tag = 11; }
          }
          H.out = false;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const bk = e.bk;
          const H = bk.ham;
          e.facing = st.ang;
          if (st.t < m.windup) { bk.glow = Math.min(1, Math.max(0, (st.t - (m.windup - 0.3)) / 0.3)); return false; } // Hörner funken
          H.out = true;
          const u = st.t - m.windup;
          const leg = u < m.out ? 0 : 1;
          const dist = leg === 0 ? m.length * (u / m.out) : m.length * Math.max(0, 1 - (u - m.out) / m.back);
          const p = sys.player;
          const edge = G.groundZoneData.zones.hitEdge;
          for (let i = 0; i < H.n; i++) {
            H.x[i] = e.x + Math.cos(H.a[i]) * dist;
            H.y[i] = e.y + Math.sin(H.a[i]) * dist;
            const bit = leg === 0 ? 1 : 2;
            const rr = m.width / 2 + p.radius * edge;
            if (!(H.hit[i] & bit) && !p.dead && (p.x - H.x[i]) ** 2 + (p.y - H.y[i]) ** 2 <= rr * rr) {
              H.hit[i] |= bit;
              const d = kit.hitPlayer(p, kit.damage(e, m.damage), m.id, false);
              if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
            }
          }
          if (u < m.out + m.back) return false;
          H.out = false;
          for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === 11) kit.drop(kit.warns[i]);
          return true;
        },
        cancel(e) { e.bk.ham.out = false; },
      },

      zones: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          if (!sys.zones) return false;
          const dmg = kit.damage(e, 1);
          if (m.layout === 'triangle') {
            // ohne Array/Closure je Start: freie Dreiecke als Bitmaske zählen, dann zufällig eines wählen
            let mask = 0, cnt = 0;
            for (let t = 0; t < TRI.length; t++) {
              const T = TRI[t]; let ok = true;
              for (let k = 0; k < 3; k++) { const c = bk.coils[T[k]]; if (!c || !alive(c)) { ok = false; break; } }
              if (ok) { mask |= 1 << t; cnt++; }
            }
            if (cnt) {
              let pick = Math.floor(Math.random() * cnt), t = 0;
              for (; t < TRI.length; t++) if (mask & (1 << t)) { if (pick === 0) break; pick--; }
              const T = TRI[t];
              for (let k = 0; k < 3; k++) {
                const a = bk.coils[T[k]], b = bk.coils[T[(k + 1) % 3]];
                sys.zones.add(m.zone, a.x, a.y, b.x, b.y, dmg, e.serial);
              }
              bk.tri = t; bk.triT = m.zone.warn + m.zone.active;
              return true;
            }
          }
          // eine Leitbahn (beide Enden an lebenden Spulen), die dem Spieler am nächsten liegt
          let best = null, bd = Infinity;
          for (const q of bk.conduits) {
            if (q.a < 0 || q.b < 0 || !alive(bk.coils[q.a]) || !alive(bk.coils[q.b])) continue;
            const vx = q.x1 - q.x0, vy = q.y1 - q.y0, l2 = vx * vx + vy * vy || 1;
            const t = Math.max(0, Math.min(1, ((p.x - q.x0) * vx + (p.y - q.y0) * vy) / l2));
            const d = Math.hypot(q.x0 + vx * t - p.x, q.y0 + vy * t - p.y);
            if (d < bd) { bd = d; best = q; }
          }
          if (!best) return false;
          sys.zones.add(m.zone, best.x0, best.y0, best.x1, best.y1, dmg, e.serial);
          return true;
        },
        update(e, st, m, dt) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          return st.t >= m.zone.warn;
        },
      },

      swing: {
        start(e, st, m, kit) {
          const w = kit.warn(G.BossKit.W_RING, e.x, e.y, m.windup);
          if (!w) return false;
          w.r = m.r; w.hw = m.band / 2; w.len = 0; w.tag = 12;
          st.w0 = kit.warns.indexOf(w);
          const S = e.bk.swing;
          S.ang = Math.random() * TAU; S.r = m.r; S.n = Math.min(HEADS, m.heads); S.headR = m.headR; S.on = false;
          for (let i = 0; i < HEADS; i++) S.last[i] = -9;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const S = e.bk.swing;
          const w = kit.warns[st.w0];
          if (w.on) { w.x = e.x; w.y = e.y; }
          if (st.t < m.windup) { e.bk.glow = st.t / m.windup; return false; }
          S.on = true;
          const u = st.t - m.windup;
          S.ang += m.turn * DEG * dt;
          const p = sys.player;
          const edge = G.groundZoneData.zones.hitEdge;
          const rr = S.headR + p.radius * edge;
          for (let i = 0; i < S.n; i++) {
            const a = S.ang + (i * TAU) / S.n;
            const hx = e.x + Math.cos(a) * S.r, hy = e.y + Math.sin(a) * S.r;
            if (!p.dead && st.t - S.last[i] > 1.0 && (p.x - hx) ** 2 + (p.y - hy) ** 2 <= rr * rr) {
              S.last[i] = st.t;
              const d = kit.hitPlayer(p, kit.damage(e, m.damage), m.id, false);
              if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
            }
          }
          if (u < m.dur) return false;
          S.on = false;
          if (w.on) kit.drop(w);
          return true;
        },
        cancel(e) { e.bk.swing.on = false; },
      },
    },

    // Boden: Spulen pulsieren im Takt (kurzer Einzelschlag, art-director T4 A2), geladene Spulen leuchten, Dreieckswand: Innenraum sicher
    renderGround(ctx, e) {
      const bk = e.bk;
      const hit = bk.beatT < 0.12 ? 1 - bk.beatT / 0.12 : 0;
      for (let i = 0; i < bk.coils.length; i++) {
        const c = bk.coils[i];
        if (!c.alive) continue;
        ctx.globalAlpha = 0.25 + 0.45 * hit + (c.charge > 0 ? 0.3 : 0);
        ctx.strokeStyle = c.charge > 0 ? '#fff6b0' : '#bfe8ff';
        ctx.lineWidth = c.charge > 0 ? 3 : 1.5;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 46 + 3 * hit, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (bk.tri >= 0 && bk.triT > 0) {
        const T = TRI[bk.tri];
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#5ee08a';
        ctx.beginPath();
        ctx.moveTo(bk.coils[T[0]].x, bk.coils[T[0]].y);
        ctx.lineTo(bk.coils[T[1]].x, bk.coils[T[1]].y);
        ctx.lineTo(bk.coils[T[2]].x, bk.coils[T[2]].y);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.voltharr = script;
})();
