// Torgrund, der Erdtitan (0.6 T4 A2) – Signatur Panzer/Kern: def.armor (−70 % auf ALLEN Schaden) und nach jedem Beben, jeder Felsrolle
// und jedem Doppelbeben ein offenes Fenster (Manöverfeld window, Zustand im Boss-Kit: bk.winT). Eigene Manöver-Arten hier:
//   throw  Säule werfen: nächste innere Säule (m.pillars) wird herausgerissen (Gelände-Befehl remove), Zielkreis r am Spieler, Einschlag
//          schwer; Trümmer bleiben als flache Deko (ohne Kollision) liegen.
//   rift   Erdspalt: eine Seite (m.sides, Riss-Markierungen mit becomes 'chasm') reißt auf – zwei Streifen-Warnungen (Riss + Rand, m.width),
//          die zweite stagger s später; danach Abgrund (Gelände-Befehl add mit Auswurf). Sockel mit swallowedBy = Riss werden verschluckt
//          (remove + Absturz-Bild). Abgründe bleiben bis zum Kampfende; die Mittelbrücke (|y| ≤ 170) bleibt frei.
// Alles läuft über die Gelände-Befehle des Boss-Kits (Warnung, Auswurf, höchstens ein Befehl je 0,25 s). Zustand gehört zum Kampf.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const MAXD = 4; // Trümmerhaufen (geworfene Säulen)
  const MAXF = 4; // stürzende Sockel (Bild)
  const FALL = 0.8; // s Absturz-Bild
  const BITS = [[-30, -8, 16], [18, -22, 12], [26, 16, 15], [-10, 26, 11], [-38, 20, 8], [4, 0, 13], [40, -4, 7], [-20, -32, 7]];

  function onRiftOpen(e, c) {
    const bk = e.bk;
    bk.riftState[c.rift] = 2;
    const sk = c.socket;
    if (sk) { // Sockel verschluckt: entfernen (nächster Takt des Kits) + Absturz-Bild
      G.bossKit.terrain(e, sk.cmd);
      for (let i = 0; i < MAXF; i++) if (bk.falls[i].t <= 0) { bk.falls[i].t = FALL; bk.falls[i].x = sk.x; bk.falls[i].y = sk.y; break; }
    }
  }
  function onRiftCancel(e, c) { e.bk.riftState[c.rift] = 0; }

  const script = {
    init(e, kit) {
      const bk = e.bk;
      const O = G.obstacles;
      const sc = kit.sys && kit.sys.roomScene ? kit.sys.roomScene() : null;
      bk.pillarCmd = {};
      for (const [id, d] of kit.orig) if (d.kind === 'pillar') bk.pillarCmd[id] = { cmd: 'remove', target: id, warn: 0, x: d.x, y: d.y };
      // Risse je Seite: Befehl (Abgrund) + verschluckter Sockel
      const sockets = {};
      for (const [id, d] of kit.orig) if (d.swallowedBy) sockets[d.swallowedBy] = { x: d.x, y: d.y, cmd: { cmd: 'remove', target: id, warn: 0, x: d.x, y: d.y } };
      bk.rifts = [];
      bk.riftState = [];
      const m = G.bossData.maneuvers['tor.erdspalt'];
      for (let s = 0; m && s < m.sides.length; s++) {
        for (const rid of m.sides[s]) {
          const mk = sc ? sc.marks.find((q) => q.id === rid) : null;
          const n = bk.rifts.length;
          bk.rifts.push({ side: s, id: rid, x: mk ? mk.x : 0, y: mk ? mk.y : 0,
            cmd: { cmd: 'add', to: rid, warn: 0, warnPad: 0, x: mk ? mk.x : 0, y: mk ? mk.y : 0, eject: true, rift: n, socket: sockets[rid] || null, onApply: onRiftOpen, onCancel: onRiftCancel } });
          bk.riftState.push(0); // 0 zu, 1 Warnung, 2 offen
        }
      }
      bk.debris = [];
      for (let i = 0; i < MAXD; i++) bk.debris.push({ on: false, x: 0, y: 0, rot: 0 });
      bk.nDebris = 0;
      bk.falls = [];
      for (let i = 0; i < MAXF; i++) bk.falls.push({ t: 0, x: 0, y: 0 });
      bk.held = false; // Säule in der Hand (Zeichnung)
      bk.riftSide = -1;
      if (!O.active) bk.rifts.length = 0;
    },

    update(e, dt) {
      const f = e.bk.falls;
      for (let i = 0; i < MAXF; i++) if (f[i].t > 0) f[i].t -= dt;
    },

    handlers: {
      throw: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          const O = G.obstacles;
          let best = null, bd = Infinity;
          for (const id of m.pillars) {
            const c = bk.pillarCmd[id];
            if (!c || O.indexOf(id) < 0) continue;
            const d = (c.x - e.x) * (c.x - e.x) + (c.y - e.y) * (c.y - e.y);
            if (d < bd) { bd = d; best = c; }
          }
          if (!best) return false; // alle inneren Säulen schon geworfen
          const w = kit.warn(G.BossKit.W_CIRCLE, p.x, p.y, m.windup);
          if (!w) return false;
          w.r = m.r; w.tag = 10;
          st.w0 = kit.warns.indexOf(w);
          kit.terrain(e, best); // Säule herausreißen (macht Platz frei, nie eine Falle)
          bk.held = true;
          st.ax = best.x; st.ay = best.y;
          e.facing = Math.atan2(p.y - e.y, p.x - e.x);
          if (sys.particles) sys.particles.burst('dust', best.x, best.y, 14);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const w = kit.warns[st.w0];
          e.facing = Math.atan2(w.y - e.y, w.x - e.x);
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const bk = e.bk;
          bk.held = false;
          if (w.on) {
            kit.hitWarn(w, kit.damage(e, m.damage), m.id);
            const d = bk.debris[bk.nDebris % MAXD];
            d.on = true; d.x = w.x; d.y = w.y; d.rot = (bk.nDebris * 1.7) % TAU;
            bk.nDebris++;
            if (sys.particles) sys.particles.burst('dust', w.x, w.y, 18);
            kit.drop(w);
          }
          if (sys.camera) sys.camera.shake(0.5);
          return true;
        },
        cancel(e) { e.bk.held = false; },
      },

      rift: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          let side = -1, bd = Infinity;
          for (let s = 0; s < m.sides.length; s++) {
            let closed = false, sx = 0;
            for (let i = 0; i < bk.rifts.length; i++) if (bk.rifts[i].side === s) { sx = bk.rifts[i].x; if (bk.riftState[i] === 0) closed = true; }
            if (!closed) continue;
            const d = Math.abs(sx - p.x);
            if (d < bd) { bd = d; side = s; }
          }
          if (side < 0) return false; // beide Seiten schon offen
          st.n = side;
          st.stage = 0; // angekündigte Risse
          bk.riftSide = side;
          return true;
        },
        update(e, st, m, dt, kit) {
          st.t += dt;
          const bk = e.bk;
          let k = 0;
          for (let i = 0; i < bk.rifts.length; i++) {
            const r = bk.rifts[i];
            if (r.side !== st.n) continue;
            if (k === st.stage && st.t >= k * m.stagger) {
              if (bk.riftState[i] === 0) {
                r.cmd.warn = m.windup;
                r.cmd.warnPad = Math.max(0, (m.width - (kit.defFor(r.id) ? kit.defFor(r.id).w : 80)) / 2);
                if (kit.terrain(e, r.cmd)) bk.riftState[i] = 1;
              }
              st.stage++;
            }
            k++;
          }
          e.bk.glow = Math.min(1, st.t / m.windup);
          return st.t >= m.windup + m.stagger + 0.3;
        },
      },
    },

    // Boden: Trümmer geworfener Säulen, stürzende Sockel
    renderGround(ctx, e) {
      const bk = e.bk;
      ctx.fillStyle = '#2a2c22';
      ctx.strokeStyle = '#6a6e56';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < MAXD; i++) {
        const d = bk.debris[i];
        if (!d.on) continue;
        const c = Math.cos(d.rot), s = Math.sin(d.rot);
        for (let j = 0; j < BITS.length; j++) {
          const b = BITS[j];
          const x = d.x + b[0] * c - b[1] * s, y = d.y + b[0] * s + b[1] * c;
          ctx.moveTo(x + b[2], y);
          ctx.lineTo(x, y + b[2] * 0.8);
          ctx.lineTo(x - b[2], y + b[2] * 0.2);
          ctx.lineTo(x - b[2] * 0.4, y - b[2] * 0.9);
          ctx.closePath();
        }
      }
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < MAXF; i++) {
        const f = bk.falls[i];
        if (f.t <= 0) continue;
        const k = f.t / FALL; // 1 → 0: Sockel schrumpft in den Abgrund
        ctx.globalAlpha = k;
        ctx.fillStyle = '#3a3e2c';
        ctx.strokeStyle = '#12140e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(f.x, f.y + (1 - k) * 20, 66 * (0.3 + 0.7 * k), 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.torgrund = script;
})();
