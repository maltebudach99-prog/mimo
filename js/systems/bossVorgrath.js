// Vorgrath, der Chaosfürst (0.6 T4 E1) – Turm-Boss Ebene 100 (Bereich Risse, Arena rissplattform). Steckbrief: docs/turm-bosse-ideen.md B10.
// Signatur Zugewandte Seite: Kaltseite (Linien) und Glutseite (Flächen) wechseln alle side.every s (side.warn s vorher flackert der Ring); die
//   aktive Seite bestimmt, welche geliehenen Manöver er nutzt (def.sides). P3 tauschen die Seiten ihre Fähigkeiten, P4 sind beide zugleich aktiv.
// P2 Klone (enemies.vorClone, 1 Treffer) wiederholen jedes Remix-Manöver kleiner (clone.echo, eigene volle Warnung nach dem Ende des Originals);
//   Platztausch (Handler von Umbrakhal). Zeitriss: Blase, in der alle Geschosse halb so schnell fliegen – auch die eigenen.
// P3 Arena zerbricht (scene.riftOpen): rift.warn s vorher leuchten die Bruchstücke, danach sind sie Abgrund; main.js schiebt Figuren heraus.
//   Die Bruchstücke stehen still (Drift riftPose vorbereitet, nicht genutzt). P4 Rissregen: Kollaps in drei Ringen von außen nach innen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const T_MERGE = 30, T_CLONE = 31, T_FALL = 32;
  const COLD = 0, HOT = 1;
  const DASH = [8, 8], NODASH = [];

  function isClone(o, e) { return o.alive && o.ownerSerial === e.serial && !!o.def.echo; }

  const script = {
    init(e, kit) {
      const bk = e.bk, W = kit.sys.world;
      bk.scene = kit.sys.roomScene ? kit.sys.roomScene() : null;
      bk.cx = W.width / 2; bk.cy = W.height / 2;
      bk.side = COLD; bk.sideT = bk.def.side.every; bk.flick = 0;
      bk.swap = { t: 0, dur: 1, x: 0, y: 0 };              // Platztausch (Handler echoswap)
      bk.snap = { w: -1, t: 0, dmg: 0, o: null, serial: 0 }; // Klon-Echo
      bk.lastMan = null;
      bk.bubble = { t: 0, x: 0, y: 0, r: 0 };              // Zeitriss
      bk.breakT = 0; bk.broken = false;
      bk.count = { split: 0, swap: 0, echo: 0, turns: 0, rain: 0, bubble: 0 };
    },

    end(e, kit) { e.bk.bubble.t = 0; },

    clones(e, sys) { let n = 0; const l = sys.enemies; for (let i = 0; i < l.length; i++) if (isClone(l[i], e)) n++; return n; },

    // Welche Manöver-Gruppe ist dran? P3 (Index 2): Fähigkeiten getauscht; P4: beide
    group(bk) { return bk.phase >= 3 ? -1 : bk.phase === 2 ? 1 - bk.side : bk.side; },

    onPhase(e, n, kit) {
      const bk = e.bk, sys = kit.sys;
      bk.snap.w = -1; bk.swap.t = 0; bk.lastMan = null; bk.bubble.t = 0;
      if (n >= 2) {
        if (sys) { const l = sys.enemies; for (let i = 0; i < l.length; i++) if (isClone(l[i], e)) { l[i].alive = false; l[i].noReward = true; sys.spawnEffect('blink', l[i].x, l[i].y, 40, 0.35, '#c8d4ff'); } }
        if (!bk.broken && bk.breakT <= 0) { bk.breakT = bk.def.rift.warn; e.x = e.prevX = bk.cx; e.y = e.prevY = bk.cy; } // bricht im Phasenauftritt, er steht auf der Mitte
      }
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, D = bk.def, p = sys.player;
      // Arena bricht
      if (bk.breakT > 0) {
        bk.breakT -= dt;
        e.x = bk.cx; e.y = bk.cy; bk.pause = Math.max(bk.pause, 0.4); // bleibt auf der Mitte (Figuren schieben ihn sonst weg), greift noch nicht an
        if (bk.breakT <= 0) {
          bk.broken = true;
          if (bk.scene && bk.scene.riftOpen) bk.scene.riftOpen();
          if (sys.camera) sys.camera.shake(0.9);
        }
      }
      // Seitenwechsel
      if (bk.phase < 3 && bk.mode !== 'intro') {
        bk.sideT -= dt;
        bk.flick = bk.sideT < D.side.warn ? 1 : 0;
        if (bk.sideT <= 0) { bk.side = 1 - bk.side; bk.sideT = D.side.every; bk.flick = 0; bk.count.turns++; }
      } else bk.flick = 0;
      if (bk.swap.t > 0) bk.swap.t -= dt;
      // Zeitblase: Geschosse in der Blase halb so schnell (Rückversatz je Takt)
      const B = bk.bubble;
      if (B.t > 0) {
        B.t -= dt;
        const k = (1 - D.bubble.factor) * dt, r2 = B.r * B.r;
        const h = sys.hostile.active;
        for (let i = 0; i < h.length; i++) if ((h[i].x - B.x) * (h[i].x - B.x) + (h[i].y - B.y) * (h[i].y - B.y) < r2) { h[i].x -= h[i].vx * k; h[i].y -= h[i].vy * k; h[i].life += k; } // Reichweite bleibt
        const s = G.game && G.game.combat ? G.game.combat.projectiles.active : null;
        if (s) for (let i = 0; i < s.length; i++) if ((s[i].x - B.x) * (s[i].x - B.x) + (s[i].y - B.y) * (s[i].y - B.y) < r2) { const d = s[i].speed * k; s[i].x -= s[i].dirX * d; s[i].y -= s[i].dirY * d; s[i].travelled -= d; }
      }
      // Klone: gleiten um den Spieler, wiederholen das letzte Remix-Manöver
      const l = sys.enemies, O = G.obstacles, C = D.clone;
      let k = 0;
      for (let i = 0; i < l.length; i++) {
        const o = l[i];
        if (!isClone(o, e)) continue;
        o.facing = Math.atan2(p.y - o.y, p.x - o.x);
        if (o.echoSnap > 0) { o.echoSnap -= dt; k++; continue; }
        const a = Math.atan2(o.y - p.y, o.x - p.x) + (k % 2 ? -0.35 : 0.35), dx = p.x + Math.cos(a) * C.orbit - o.x, dy = p.y + Math.sin(a) * C.orbit - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1, s = Math.min(d, C.speed * dt);
        o.x += (dx / d) * s; o.y += (dy / d) * s;
        if (O.active) O.resolve(o);
        k++;
      }
      const man = bk.mode === 'man' ? bk.man : null;
      if (man) bk.lastMan = man;
      else if (bk.lastMan) { const m = bk.lastMan; bk.lastMan = null; if (bk.phase === 1 && this._groupOf(bk, m.id) >= 0) this._echo(e, kit, sys); }
      const S = bk.snap;
      if (S.w >= 0) {
        const w = kit.warns[S.w];
        S.t -= dt;
        if (!w.on || w.tag !== T_CLONE) S.w = -1;
        else if (!S.o.alive || S.o.serial !== S.serial) { kit.drop(w); S.w = -1; }
        else if (S.t <= 0) { kit.hitWarn(w, S.dmg, 'vor.lanze'); kit.drop(w); S.w = -1; bk.count.echo++; }
      }
    },

    _groupOf(bk, id) { const G2 = bk.def.sides; return G2.cold.indexOf(id) >= 0 ? COLD : G2.hot.indexOf(id) >= 0 ? HOT : -1; },

    // ein Klon wiederholt das Manöver als schmalen Stoß (nur einer zugleich)
    _echo(e, kit, sys) {
      const bk = e.bk, E = bk.def.clone.echo, p = sys.player, l = sys.enemies, S = bk.snap;
      if (S.w >= 0) return;
      let pick = null, bd = E.length * E.length;
      for (let i = 0; i < l.length; i++) if (isClone(l[i], e)) { const d = (l[i].x - p.x) * (l[i].x - p.x) + (l[i].y - p.y) * (l[i].y - p.y); if (d < bd) { bd = d; pick = l[i]; } }
      if (!pick) return;
      const w = kit.warn(G.BossKit.W_RECT, pick.x, pick.y, E.windup);
      if (!w) return;
      w.ang = Math.atan2(p.y - pick.y, p.x - pick.x); w.len = E.length; w.hw = E.width / 2; w.tag = T_CLONE;
      pick.echoSnap = E.windup + 0.3;
      S.w = kit.warns.indexOf(w); S.t = E.windup; S.dmg = kit.damage(e, E.damage); S.o = pick; S.serial = pick.serial;
    },

    // nach jeder Bewegung: nie im Abgrund stehen (Gedränge, Rückstoß)
    late(e) { if (e.bk.broken && !e.bk.air && G.obstacles.active) G.obstacles.resolve(e); },

    // Sprung zur Mitte (vor dem Verschmelzungsstoß: rundum Platz zum Ausweichen, nie am Abgrund)
    leapTarget(e, m, p, out) { out.x = e.bk.cx; out.y = e.bk.cy; return true; },

    allow(e, id, kit) {
      const bk = e.bk, g = this.group(bk), own = this._groupOf(bk, id);
      if (id === 'vor.zeitfalle' && bk.bubble.t > 0) return false;
      if (own >= 0) return g < 0 || g === own;
      if (id === 'vor.klone' || id === 'vor.spiegel') return this.clones(e, kit.sys) === 0;
      if (id === 'vor.tausch') return this.clones(e, kit.sys) > 0;
      if (id === 'vor.zeitriss') return bk.bubble.t <= 0;
      return true;
    },

    handlers: {
      // Klone rufen: zwei Gestalten links und rechts von ihm
      clones: {
        start(e, st, m, kit, sys) { const cb = sys.callbacks; if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2); return true; },
        update(e, st, m, dt, kit, sys) {
          st.t += dt; e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          for (let k = -1; k <= 1; k += 2) {
            if (!sys.canSpawnMore()) break;
            const a = e.facing + k * 1.57, o = sys.spawnEnemy('vorClone', e.x + Math.cos(a) * 150, e.y + Math.sin(a) * 150, e.scaling, { summoned: true, ownerSerial: e.serial });
            if (o) o.echoSnap = 0;
          }
          e.bk.count.split++;
          return true;
        },
        cancel() {},
      },
      // Platztausch: derselbe Baustein wie Umbrakhals Echotausch (Diener mit def.echo, bk.swap)
      echoswap: {
        start(e, st, m, kit, sys, p) { return G.bossScripts.umbrakhal.handlers.echoswap.start(e, st, m, kit, sys, p); },
        update(e, st, m, dt, kit, sys) { return G.bossScripts.umbrakhal.handlers.echoswap.update(e, st, m, dt, kit, sys); },
        cancel(e) { e.bk.swap.t = 0; },
      },
      // Zeitriss: Blase auf halbem Weg zum Ziel
      bubble: {
        start(e, st, m, kit, sys, p) { const B = e.bk.bubble; B.x = (e.x + p.x) / 2; B.y = (e.y + p.y) / 2; B.r = m.r; B.t = 0; st.ax = B.x; return true; },
        update(e, st, m, dt) {
          st.t += dt; e.bk.glow = Math.min(1, st.t / m.windup); e.bk.bubble.grow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          e.bk.bubble.t = m.dur; e.bk.bubble.grow = 0; e.bk.count.bubble++;
          return true;
        },
        cancel(e) { e.bk.bubble.grow = 0; },
      },
      // Verschmelzungsstoß: Rundumschlag r mit einer Lücke (gap °) genau hinter ihm – durch die Lücke oder hinaus
      merge: {
        start(e, st, m, kit, sys, p) {
          const w = kit.warn(G.BossKit.W_SECTOR, e.x, e.y, m.windup);
          if (!w) return false;
          st.ang = Math.atan2(p.y - e.y, p.x - e.x) + (Math.random() < 0.5 ? 1 : -1) * m.turn * DEG; e.facing = st.ang; // Lücke schräg hinten
          w.ang = st.ang; w.r = m.r; w.half = (180 - m.gap / 2) * DEG; w.tag = T_MERGE;
          st.w0 = kit.warns.indexOf(w);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt; e.facing = st.ang; e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const w = kit.warns[st.w0];
          if (w.on && w.tag === T_MERGE) { kit.hitWarn(w, kit.damage(e, m.damage), m.id); kit.drop(w); }
          if (sys.camera) sys.camera.shake(0.5);
          return true;
        },
        cancel() {},
      },
      // Rissregen: drei Ringe schlagen von außen nach innen ein (rings [[innen, außen, Zeit], …]); Kern bleibt sicher
      collapse: {
        start(e, st, m, kit, sys) {
          for (let i = 0; i < m.rings.length; i++) {
            const R = m.rings[i], w = kit.warn(G.BossKit.W_RING, e.bk.cx, e.bk.cy, R[2]);
            if (!w) continue;
            w.r = (R[0] + R[1]) / 2; w.hw = (R[1] - R[0]) / 2; w.len = 0; w.tag = T_FALL; w.inward = true;
          }
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2.5, 0.4);
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt; e.bk.glow = 0.5 + 0.5 * Math.sin(st.t * 5);
          let left = 0;
          for (let i = 0; i < kit.warns.length; i++) {
            const w = kit.warns[i];
            if (!w.on || w.tag !== T_FALL) continue;
            if (w.t < w.dur) { left++; continue; }
            kit.hitWarn(w, kit.damage(e, m.damage), m.id); kit.drop(w);
            if (sys.camera) sys.camera.shake(0.45);
          }
          e.facing = Math.atan2(p.y - e.y, p.x - e.x);
          if (left) return false;
          e.bk.count.rain++;
          return true;
        },
        cancel(e, st, m, kit) { for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === T_FALL) kit.drop(kit.warns[i]); },
      },
    },

    // Boden: Bruch-Ankündigung, Zeitblase, Platztausch-Zeichen
    renderGround(ctx, e, kit, time) {
      const bk = e.bk, B = bk.bubble;
      if (bk.breakT > 0 && bk.scene && bk.scene.rift) { // Bruchstücke in der gemeinsamen Warnform
        const k = 1 - bk.breakT / bk.def.rift.warn, L = bk.scene.rift.defs, dk = G.drawKit;
        ctx.beginPath();
        for (let i = 0; i < L.length; i++) { const P = L[i].pts; for (let j = 0; j < P.length; j += 2) { const x = L[i].x + P[j], y = L[i].y + P[j + 1]; if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); }
        dk.warnFill(ctx, k, 0, false); dk.warnEdge(ctx, k, 0);
      }
      if (bk.man && bk.man.kind === 'collapse') { // Rissregen: sicherer Kern (Grün wie alle sicheren Flächen)
        const r = bk.man.rings[bk.man.rings.length - 1][0], puls = 0.5 + 0.5 * Math.sin(time * 7);
        ctx.beginPath(); ctx.arc(bk.cx, bk.cy, r, 0, TAU); ctx.globalAlpha = 0.24 + 0.1 * puls; ctx.fillStyle = '#5ee08a'; ctx.fill();
        ctx.globalAlpha = 0.75 + 0.25 * puls; ctx.lineWidth = 4; ctx.strokeStyle = '#dcffe9'; ctx.stroke(); ctx.globalAlpha = 1;
      }
      const g = B.t > 0 ? 1 : B.grow || 0;
      if (g > 0) {
        const a = B.t > 0 ? Math.min(1, B.t) : g;
        ctx.beginPath(); ctx.arc(B.x, B.y, B.r * (B.t > 0 ? 1 : g), 0, TAU);
        ctx.globalAlpha = 0.22 * a; ctx.fillStyle = '#a9c0ff'; ctx.fill(); ctx.globalAlpha = 0.85 * a; ctx.lineWidth = 3; ctx.strokeStyle = '#c8d4ff'; ctx.setLineDash(DASH); ctx.lineDashOffset = -time * 14; ctx.stroke(); ctx.setLineDash(NODASH); ctx.lineDashOffset = 0;
        ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.lineTo(B.x + Math.cos(time * 0.8) * B.r * 0.7, B.y + Math.sin(time * 0.8) * B.r * 0.7); ctx.moveTo(B.x, B.y); ctx.lineTo(B.x + Math.cos(time * 0.13) * B.r * 0.45, B.y + Math.sin(time * 0.13) * B.r * 0.45); ctx.globalAlpha = 0.4 * a; ctx.stroke(); // Uhrzeiger: Zeit läuft langsamer
        ctx.globalAlpha = 1;
      }
      if (bk.swap.t > 0) {
        const k = bk.swap.t / bk.swap.dur;
        ctx.strokeStyle = '#c8d4ff'; ctx.lineWidth = 3; ctx.globalAlpha = 0.9; ctx.setLineDash(DASH);
        ctx.beginPath(); ctx.arc(bk.swap.x, bk.swap.y, 60 + 50 * k, 0, TAU); ctx.moveTo(e.x + 80 + 50 * k, e.y); ctx.arc(e.x, e.y, 80 + 50 * k, 0, TAU); ctx.stroke();
        ctx.setLineDash(NODASH); ctx.globalAlpha = 1;
      }
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.vorgrath = script;
})();
