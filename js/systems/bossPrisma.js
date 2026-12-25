// Kristallwächter „der Prismenhüter“ (0.7 WB6) – Welt-Boss der Kristallhöhlen (auch Turm-Boss). Steckbrief: docs/welt-bosse-ideen.md W5.
// Signatur Spiegelstrahl (Manöver-Art mirror): Linienwarnung vom Boss zu einem Kristallpfeiler und von dort (bounces Reflexionen) zur
//   Stelle des Spielers beim Start – die ganze Bahn steht ab Sekunde 0 fest (Warnform = Wirkform, Segmente als Kette w.after).
//   Ein Strahl trifft höchstens einmal, auch über mehrere Segmente. Erster Pfeiler: kleinster Winkel zur Linie Boss → Spieler, aber nie der,
//   hinter dem der Spieler steht (Abstand < def.mirror.hide). Ohne Pfeiler (Turm) ein gerader Strahl.
// Prismenraster (Art prismgrid, Muster): Linien zwischen benachbarten Pfeilern + Speichen zur Arena-Mitte, Dreiecke dazwischen sicher.
// Kristallwuchs (Art regrow): leere Pfeilerplätze (zerschlagen oder Wuchsplätze def.growSpots, beim Start leer) wachsen mit Gelände-Warnung nach.
// Resonanz: salvo at 'script' (Kreis um jeden stehenden Pfeiler). Facettenlauf: charge mit ram – Prall am Pfeiler → Splitterring (onRam).
// Prismensprung: leap target 'pillar' (Landepunkt neben einem Pfeiler, zur Mitte hin). Ohne Arena (Turm) entfallen alle Pfeiler-Züge (allow).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const T_BEAM = 41, T_GRID = 42, T_RRING = 43;
  const TMP = [];   // Pfeiler-Indizes (wiederverwendet)
  const ANG = [];   // Winkel um die Arena-Mitte (Raster)

  function pillars(out) {
    const O = G.obstacles;
    out.length = 0;
    if (!G.bossArena || !G.bossArena.active) return out;
    for (let k = 0; k < O.count; k++) if (O.alive[k] && O.tag[k] && O.tag[k].indexOf('kristall-') === 0) out.push(k);
    return out;
  }

  function dropTag(kit, tag) {
    for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (w.on && w.tag === tag) kit.drop(w); }
  }

  function seg(kit, x, y, x2, y2, len, m, tag, prev) {
    const w = kit.warn(G.BossKit.W_RECT, x, y, m.windup);
    if (!w) return null;
    w.ang = Math.atan2(y2 - y, x2 - x); w.len = len; w.hw = m.width / 2; w.tag = tag; w.after = prev; w.run = 0;
    return w;
  }

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.prisma = {
    init(e, kit) {
      const bk = e.bk, O = G.obstacles;
      bk.rr = { w: null, dmg: 0 };
      bk.beamN = 0;
      bk.growT = Object.create(null); // Platz → Uhrzeit, bis zu der ein Wuchs angekündigt ist (kein doppelter Wuchs)
      bk.growCmd = [];
      if (G.bossArena && G.bossArena.active) for (const id of bk.def.growSpots) { const k = O.indexOf(id); if (k >= 0) O.remove(k); } // Wuchsplätze starten leer
    },

    update(e, dt, kit) {
      const r = e.bk.rr;
      if (r.w && (!r.w.on || r.w.tag !== T_RRING)) r.w = null;
      if (r.w && r.w.t >= r.w.dur) { kit.hitWarn(r.w, r.dmg, 'kr.lauf'); kit.drop(r.w); r.w = null; }
    },

    // Facettenlauf prallt am Pfeiler: Splitterring um den Pfeiler (eigene Warnung def.ramRing.warn ≥ 1 s)
    onRam(e, tag, kit, sys) {
      const O = G.obstacles, k = O.indexOf(tag), R = e.bk.def.ramRing, r = e.bk.rr;
      if (k < 0 || r.w) return;
      const w = kit.warn(G.BossKit.W_CIRCLE, O.cx[k], O.cy[k], R.warn);
      if (!w) return;
      w.r = R.r; w.tag = T_RRING;
      r.w = w; r.dmg = kit.damage(e, R.damage);
      if (sys.particles) sys.particles.burst('debris', O.cx[k], O.cy[k], 10, e.def.visual.facet);
    },

    allow(e, id) {
      const need = e.bk.def.needPillars[id];
      if (need === undefined) return true;
      if (id === 'kr.wuchs') return this._free(e) >= 0;
      return pillars(TMP).length >= need;
    },

    _free(e) {
      const O = G.obstacles, kit = G.bossKit;
      if (!G.bossArena || !G.bossArena.active || !kit) return -1;
      const S = e.bk.def.arena.pieces;
      for (let i = 0; i < S.length; i++) if (O.indexOf(S[i].id) < 0 && kit.orig.get(S[i].id) && !(e.bk.growT[S[i].id] > kit.clock)) return i;
      return -1;
    },

    // Resonanz: Kreis um jeden stehenden Pfeiler
    salvoSpots(e, m, p, P) {
      const O = G.obstacles;
      pillars(TMP);
      let n = 0;
      for (let i = 0; i < TMP.length && n < 8; i++) { P[2 * n] = O.cx[TMP[i]]; P[2 * n + 1] = O.cy[TMP[i]]; n++; }
      return n;
    },

    // Prismensprung: neben einen Pfeiler (zur Arena-Mitte versetzt), nicht neben den, an dem er steht
    leapTarget(e, m, p, out) {
      const A = G.bossArena, O = G.obstacles;
      if (!A || !A.active) return false;
      pillars(TMP);
      let best = -1, bs = -1;
      for (let i = 0; i < TMP.length; i++) {
        const k = TMP[i];
        if (Math.hypot(e.x - O.cx[k], e.y - O.cy[k]) < 200) continue;
        const s = Math.random() + Math.min(1, Math.hypot(p.x - O.cx[k], p.y - O.cy[k]) / 400); // lieber nicht direkt auf den Spieler
        if (s > bs) { bs = s; best = k; }
      }
      if (best < 0) return false;
      const dx = A.cx - O.cx[best], dy = A.cy - O.cy[best], l = Math.hypot(dx, dy) || 1, off = O.a[best] + e.radius + 14;
      out.x = O.cx[best] + (dx / l) * off;
      out.y = O.cy[best] + (dy / l) * off;
      return true;
    },

    end(e, kit) { dropTag(kit, T_RRING); },

    handlers: {
      // Spiegelstrahl / Prismenfokus: count Strahlen mit je bounces Reflexionen an Pfeilern
      mirror: {
        start(e, st, m, kit, sys, p) {
          const O = G.obstacles, M = e.bk.def.mirror, bk = e.bk;
          pillars(TMP);
          bk.beamN = 0;
          st.n = 0;
          const used = ANG; used.length = 0; // ANG teilt sich mit prismgrid (laufen nie gleichzeitig)
          const pa = Math.atan2(p.y - e.y, p.x - e.x);
          for (let b = 0; b < m.count; b++) {
            let x = e.x, y = e.y, prev = null, first = true, hops = 0;
            while (hops < m.bounces) {
              let pick = -1, bs = Infinity;
              for (let i = 0; i < TMP.length; i++) {
                const k = TMP[i];
                if (used.indexOf(k) >= 0) continue;
                const d = Math.hypot(O.cx[k] - x, O.cy[k] - y);
                if (d < O.a[k] + 60 || Math.hypot(p.x - O.cx[k], p.y - O.cy[k]) < M.hide) continue; // nie der Deckungspfeiler des Spielers
                let s;
                if (first) { let da = Math.abs(Math.atan2(O.cy[k] - y, O.cx[k] - x) - pa); if (da > Math.PI) da = 2 * Math.PI - da; s = da + b * 0.001 * Math.random(); }
                else s = d;
                if (s < bs) { bs = s; pick = k; }
              }
              if (pick < 0) break;
              used.push(pick);
              const tx = O.cx[pick], ty = O.cy[pick];
              const w = seg(kit, x, y, tx, ty, Math.hypot(tx - x, ty - y), m, T_BEAM, prev);
              if (!w) { st.n = -1; break; }
              w.r = b; // Strahl-Nummer
              prev = w; x = tx; y = ty; hops++; first = false; st.n++;
            }
            if (st.n < 0) { dropTag(kit, T_BEAM); return false; }
            // letztes Segment: zur Stelle des Spielers (Startzeitpunkt), feste Länge
            const w = seg(kit, x, y, p.x, p.y, Math.max(m.length, Math.hypot(p.x - x, p.y - y) + 250), m, T_BEAM, prev); // reicht immer 250 px über den Spieler hinaus
            if (w) { w.r = b; st.n++; } else st.n = -1;
            if (st.n < 0) { dropTag(kit, T_BEAM); return false; } // Warnungsgrenze: nie eine halbe Bahn
            bk.beamN++;
          }
          e.facing = pa;
          return st.n > 0;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const p = sys.player, edge = G.groundZoneData.zones.hitEdge, dmg = kit.damage(e, m.damage);
          for (let b = 0; b < e.bk.beamN; b++) {
            let target = null;
            for (let i = 0; i < kit.warns.length && !target; i++) {
              const w = kit.warns[i];
              if (w.on && w.tag === T_BEAM && w.r === b && !p.dead && G.BossKit.inWarn(w, p.x, p.y, p.radius * edge)) target = w;
            }
            for (let i = 0; i < kit.warns.length; i++) {
              const w = kit.warns[i];
              if (!w.on || w.tag !== T_BEAM || w.r !== b) continue;
              if (!target || w === target) kit.hitWarn(w, dmg, m.id); // ein Strahl = ein Treffer am Spieler
              if (sys.particles && w.after) sys.particles.burst('spark', w.x, w.y, 6, e.def.visual.core);
            }
          }
          dropTag(kit, T_BEAM);
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_BEAM); },
      },

      // Prismenraster (Muster): benachbarte Pfeiler verbunden + Speichen zur Mitte, ein Treffer
      prismgrid: {
        start(e, st, m, kit, sys) {
          const O = G.obstacles, A = G.bossArena;
          pillars(TMP);
          if (TMP.length < 3) return false;
          ANG.length = 0;
          for (let i = 0; i < TMP.length; i++) ANG.push(TMP[i]);
          ANG.sort((a, b) => Math.atan2(O.cy[a] - A.cy, O.cx[a] - A.cx) - Math.atan2(O.cy[b] - A.cy, O.cx[b] - A.cx));
          st.n = 0;
          for (let i = 0; i < ANG.length; i++) {
            const a = ANG[i], b = ANG[(i + 1) % ANG.length];
            if (seg(kit, O.cx[a], O.cy[a], O.cx[b], O.cy[b], Math.hypot(O.cx[b] - O.cx[a], O.cy[b] - O.cy[a]), m, T_GRID, null)) st.n++;
            if (seg(kit, A.cx, A.cy, O.cx[a], O.cy[a], Math.hypot(O.cx[a] - A.cx, O.cy[a] - A.cy), m, T_GRID, null)) st.n++;
          }
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return st.n > 0;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const p = sys.player, edge = G.groundZoneData.zones.hitEdge, dmg = kit.damage(e, m.damage);
          let target = null;
          for (let i = 0; i < kit.warns.length && !target; i++) { const w = kit.warns[i]; if (w.on && w.tag === T_GRID && !p.dead && G.BossKit.inWarn(w, p.x, p.y, p.radius * edge)) target = w; }
          for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (w.on && w.tag === T_GRID && (!target || w === target)) kit.hitWarn(w, dmg, m.id); }
          dropTag(kit, T_GRID);
          if (sys.camera) sys.camera.shake(0.3);
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_GRID); },
      },

      // Kristallwuchs: bis zu max leere Plätze (nächste am Spieler zuerst) wachsen mit Gelände-Warnung windup nach
      regrow: {
        start(e, st, m, kit, sys, p) {
          const O = G.obstacles, S = e.bk.def.arena.pieces;
          st.n = 0;
          for (let n = 0; n < m.max; n++) {
            let pick = null, bd = Infinity;
            for (let i = 0; i < S.length; i++) {
              const d = kit.orig.get(S[i].id);
              if (!d || O.indexOf(S[i].id) >= 0 || e.bk.growT[S[i].id] > kit.clock) continue;
              const dd = Math.hypot(d.x - p.x, d.y - p.y);
              if (dd < bd) { bd = dd; pick = S[i]; }
            }
            if (!pick) break;
            e.bk.growT[pick.id] = kit.clock + m.windup + 1;
            const d = kit.orig.get(pick.id);
            const c = e.bk.growCmd;
            const cmd = c[n] || (c[n] = { cmd: 'add', to: null, warn: 0, x: 0, y: 0, eject: true });
            cmd.to = pick.id; cmd.x = d.x; cmd.y = d.y; cmd.warn = m.windup;
            if (kit.terrain(e, cmd)) st.n++;
          }
          return st.n > 0;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          return st.t >= m.windup;
        },
      },
    },
  };
})();
