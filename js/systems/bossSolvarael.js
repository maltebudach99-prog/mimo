// Solvarael, der gefallene Erzengel (0.6 T4 C2) – Turm-Boss Ebene 80 (Bereich Sonne, Arena rundhalle). Steckbrief: docs/turm-bosse-ideen.md B8.
// Signatur Gnadenkegel: Lichtkreis (defs.solvarael.cone, P3 kleiner) wandert auf der Bahn lichtkegel-bahn; wer darin steht, erleidet nur
//   cone.mercy des Schadens (player.mercy). Himmelssturz und Gnadenkranz sind Ringe um den Kegel – er steht dabei still.
// P2 Kokon: Solvarael schwebt unverwundbar in der Mitte, bis alle Lichtstelen (Teilziele, enemies.lightStele an stele-platz-*) zerstört sind;
//   dann Fenster cocoon.window, aus den Stelen werden Trümmer (Deckung). Nach cocoon.limit s zerbricht er von selbst (ohne Fenster).
// Muster Urteil: 5 sichere Kreise (judge), P3 mit Umkehr (mapPatterns.judgementTurn: danach schlagen die Kreise ein). Der Kegel ruht solange.
// Manöver-Arten: beam (Lichtbalken: Drehstrahlen als Bodenzonen), gracering (Ring um den Kegel), stelebeam (Strahlen der Stelen).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const T_RING = 24, T_STELE = 25;
  const DASH = [10, 8], NODASH = [];

  const script = {
    init(e, kit) {
      const bk = e.bk, W = kit.sys.world, sc = kit.sys.roomScene ? kit.sys.roomScene() : null;
      bk.cone = { ang: Math.random() * TAU, x: 0, y: 0, r: bk.def.cone.r[0], hold: 0, on: true };
      bk.cx = W.width / 2; bk.cy = W.height / 2;
      bk.spots = [];
      if (sc) for (const mk of sc.marks) if (mk.id.indexOf('stele-platz-') === 0) bk.spots.push({ x: mk.x, y: mk.y, o: null, serial: 0, up: false, w: -1, fire: 0 });
      bk.cocoon = 0;      // 0 nie, 1 wartet auf das Ende des Auftritts, 2 im Kokon, 3 zerbrochen
      bk.cocoonT = 0;
      bk.pillars = 0;     // vom Himmelssturz zerbrochene Säulen
      bk.count = { fire: 1, ring: 0, beam: 0, stele: 0, broken: 0 };
      this._place(bk);
    },

    end(e, kit) { if (kit.sys && kit.sys.player) kit.sys.player.mercy = 1; },

    _place(bk) { const c = bk.cone, D = bk.def.cone; c.x = bk.cx + Math.cos(c.ang) * D.orbit; c.y = bk.cy + Math.sin(c.ang) * D.orbit; },

    inCone(bk, x, y) { const c = bk.cone; return c.on && (x - c.x) * (x - c.x) + (y - c.y) * (y - c.y) <= c.r * c.r; },

    stelesUp(bk) { let n = 0; for (let i = 0; i < bk.spots.length; i++) if (bk.spots[i].up) n++; return n; },

    onPhase(e, n, kit) {
      const bk = e.bk;
      bk.cone.r = bk.def.cone.r[Math.min(2, n)];
      bk.cone.hold = 0;
      if (n === 1) { bk.cocoon = 1; bk.still = true; e.x = e.prevX = bk.cx; e.y = e.prevY = bk.cy; }
      else this._clearSteles(e, kit.sys);
      if (n >= 2) { bk.still = false; bk.cocoon = 3; }
    },

    _clearSteles(e, sys) {
      const S = e.bk.spots;
      for (let i = 0; i < S.length; i++) { const q = S[i]; if (q.up && q.o && q.o.alive && q.o.serial === q.serial) { q.o.alive = false; q.o.noReward = true; } q.up = false; q.o = null; }
    },

    _breakCocoon(e, kit, sys, won) {
      const bk = e.bk, C = bk.def.cocoon;
      this._clearSteles(e, sys);
      bk.cocoon = 3; bk.still = false; e.invulnTime = 0;
      bk.patT = Math.max(bk.patT, C.window.dur + 4);
      if (won) kit.openWindow(e, C.window.dur, C.window.mult);
      bk.pause = Math.max(bk.pause, C.pause);
      const cb = sys.callbacks;
      if (cb && cb.onBossCall) cb.onBossCall(e, -1, G.t('boss.solvarael.cocoon'), 2, 0.5);
      bk.count.broken++;
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, D = bk.def, c = bk.cone, p = sys.player, C = D.cocoon;
      // Kegel wandert; ruht bei Ringen (hold) und während des Urteils
      c.on = !(sys.hazards && sys.hazards.patternBusy());
      if (c.hold > 0) c.hold -= dt;
      else if (c.on) { c.ang += (D.cone.speed / D.cone.orbit) * dt; this._place(bk); }
      p.mercy = this.inCone(bk, p.x, p.y) ? D.cone.mercy : 1;
      // Kokon
      if (bk.cocoon === 1 && bk.mode !== 'intro') {
        bk.cocoon = 2; bk.cocoonT = 0;
        for (let i = 0; i < bk.spots.length; i++) {
          const q = bk.spots[i], o = sys.spawnEnemy('lightStele', q.x, q.y, e.scaling, { summoned: true, ownerSerial: e.serial });
          q.o = o; q.up = !!o; q.serial = o ? o.serial : 0;
        }
      }
      if (bk.cocoon !== 2) return;
      bk.cocoonT += dt;
      if (bk.patT < 5) bk.patT = 5; // kein Urteil im Kokon
      e.invulnTime = 0.25; // unverwundbar, solange Stelen stehen
      e.x = bk.cx; e.y = bk.cy;
      for (let i = 0; i < bk.spots.length; i++) {
        const q = bk.spots[i];
        if (!q.up || (q.o.alive && q.o.serial === q.serial)) continue;
        q.up = false; q.o = null;
        if (q.w >= 0 && kit.warns[q.w].on && kit.warns[q.w].tag === T_STELE) kit.drop(kit.warns[q.w]); // zerstört: ihr angekündigter Strahl verfällt
        q.w = -1;
        if (sys.placeCover) sys.placeCover('stone', q.x, q.y, C.rubble, true);
        bk.count.stele++;
      }
      if (this.stelesUp(bk) === 0) this._breakCocoon(e, kit, sys, true);
      else if (bk.cocoonT >= C.limit) this._breakCocoon(e, kit, sys, false);
    },

    // Urteil: Mitte + 4 Kreise auf dem Ring (Drehung fest, damit die Wege im Raster geprüft sind)
    patternSafe(e, kit, L, n) {
      const bk = e.bk, J = bk.def.judge;
      L[0] = bk.cx; L[1] = bk.cy; L[2] = J.r; n = 1;
      for (let k = 0; k < 4; k++) { const a = (J.angle + 90 * k) * DEG; L[3 * n] = bk.cx + Math.cos(a) * J.ring; L[3 * n + 1] = bk.cy + Math.sin(a) * J.ring; L[3 * n + 2] = J.r; n++; }
      return n;
    },

    allow(e, id) {
      const bk = e.bk;
      if (bk.cocoon === 1 || bk.cocoon === 2) return id === 'sol.stelenstrahl' || id === 'sol.hagel' || id === 'sol.kranz';
      return id !== 'sol.stelenstrahl';
    },

    handlers: {
      // Lichtbalken: count Drehstrahlen vom Boss, setzen neben dem Ziel an und drehen darauf zu; er steht solange still
      beam: {
        start(e, st, m, kit, sys, p) {
          if (!sys.zones) return false;
          const dir = Math.random() < 0.5 ? 1 : -1, a0 = Math.atan2(p.y - e.y, p.x - e.x) - dir * m.lead * DEG, L = m.zone.length;
          for (let k = 0; k < m.count; k++) {
            const a = a0 + (k * TAU) / m.count, z = sys.zones.add(m.zone, e.x, e.y, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, kit.damage(e, 1), e.serial);
            if (!z) continue;
            z.x2 = e.x + Math.cos(a) * L; z.y2 = e.y + Math.sin(a) * L; z.len = L; z.ang = a; // Länge nicht am Raumrand kürzen
            z.spinW = Math.abs(z.spinW) * dir; st.n++;
          }
          st.ang = a0; st.id = dir;
          return st.n > 0;
        },
        update(e, st, m, dt) {
          st.t += dt;
          const w = m.zone.warn;
          e.bk.glow = Math.min(1, st.t / w);
          e.facing = st.ang + (st.t > w ? (st.t - w) * m.zone.motion.speed * DEG * st.id : 0);
          if (st.t < w + m.zone.active) return false;
          e.bk.count.beam++;
          return true;
        },
        cancel(e, st, m, kit, sys) { if (sys && sys.zones) sys.zones.endOwner(e.serial); },
      },

      // Ring um den Gnadenkegel: from/to ab dem Kegelrand (px); lift = Himmelssturz (Boss hebt ab), breaks = Säulen im Ring zerbrechen
      gracering: {
        start(e, st, m, kit) {
          const c = e.bk.cone;
          if (!c.on) return false;
          const w = kit.warn(G.BossKit.W_RING, c.x, c.y, m.windup);
          if (!w) return false;
          const r0 = c.r + m.from, r1 = c.r + m.to;
          w.r = (r0 + r1) / 2; w.hw = (r1 - r0) / 2; w.len = 0; w.tag = T_RING;
          st.w0 = kit.warns.indexOf(w);
          c.hold = m.windup + 0.3;
          if (m.lift) e.bk.air = true;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const bk = e.bk;
          bk.glow = Math.min(1, st.t / m.windup);
          if (m.lift) bk.z = Math.min(1, st.t / 0.4, Math.max(0, (m.windup - st.t) / 0.25));
          if (st.t < m.windup) return false;
          const w = kit.warns[st.w0];
          if (w.on && w.tag === T_RING) {
            kit.hitWarn(w, kit.damage(e, m.damage), m.id);
            if (m.breaks) for (const [id, d] of kit.orig) { // Ereignis: höchstens pillarMax Säulen je Kampf
              if (bk.pillars >= bk.def.pillarMax || id.indexOf(m.breaks) !== 0 || G.obstacles.indexOf(id) < 0) continue;
              const q = Math.hypot(d.x - w.x, d.y - w.y);
              if (Math.abs(q - w.r) <= w.hw && kit.terrain(e, { cmd: 'remove', target: id, warn: 0, x: d.x, y: d.y })) bk.pillars++;
            }
            kit.drop(w);
          }
          if (sys.camera) sys.camera.shake(m.lift ? 0.5 : 0.25);
          bk.count.ring++;
          return true;
        },
        cancel(e) { e.bk.cone.hold = 0; },
      },

      // Stelenstrahl: die count Stelen nächst dem Ziel feuern je eine Linie
      stelebeam: {
        start(e, st, m, kit, sys, p) {
          const S = e.bk.spots;
          for (let n = 0; n < m.count; n++) {
            let pick = null, bd = Infinity;
            for (let i = 0; i < S.length; i++) { const q = S[i]; if (!q.up || q.fire === e.bk.count.fire) continue; const d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (d < bd) { bd = d; pick = q; } }
            if (!pick) break;
            pick.fire = e.bk.count.fire;
            const w = kit.warn(G.BossKit.W_RECT, pick.x, pick.y, m.windup);
            if (!w) break;
            w.ang = Math.atan2(p.y - pick.y, p.x - pick.x); w.len = m.length; w.hw = m.width / 2; w.tag = T_STELE; st.n++;
            pick.w = kit.warns.indexOf(w);
          }
          e.bk.count.fire++;
          return st.n > 0;
        },
        update(e, st, m, dt, kit) {
          st.t += dt;
          if (st.t < m.windup) return false;
          for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (w.on && w.tag === T_STELE) { kit.hitWarn(w, kit.damage(e, m.damage), m.id); kit.drop(w); } }
          for (let i = 0; i < e.bk.spots.length; i++) e.bk.spots[i].w = -1;
          return true;
        },
        cancel() {},
      },
    },

    // Boden: Gnadenkegel (Silberblau, ruhiger heller Rand, nie Warnform), im Kokon Lichtfäden zu den Stelen
    renderGround(ctx, e, kit, time) {
      const bk = e.bk, c = bk.cone, calm = G.roomPainter && G.roomPainter.calm;
      if (c.on) {
        const puls = calm ? 0 : 0.04 * Math.sin(time * 3), inside = kit.sys && kit.sys.player && kit.sys.player.mercy < 1;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, TAU);
        ctx.globalAlpha = (inside ? 0.36 : 0.26) + puls; ctx.fillStyle = '#9ec5f0'; ctx.fill();
        ctx.globalAlpha = 0.9; ctx.lineWidth = 6; ctx.strokeStyle = '#1c2a40'; ctx.stroke();
        ctx.lineWidth = 3; ctx.strokeStyle = '#f0f6ff'; ctx.stroke();
        ctx.setLineDash(DASH); ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r - 12, 0, TAU); ctx.stroke(); ctx.setLineDash(NODASH);
        if (c.hold <= 0) { // Laufrichtung: drei Winkel vor dem Kegel
          const a = c.ang + Math.PI / 2, co = Math.cos(a), si = Math.sin(a);
          ctx.beginPath();
          for (let k = 0; k < 3; k++) { const u = c.r - 58 + k * 16, x = c.x + co * u, y = c.y + si * u; ctx.moveTo(x - co * 9 - si * 11, y - si * 9 + co * 11); ctx.lineTo(x, y); ctx.lineTo(x - co * 9 + si * 11, y - si * 9 - co * 11); }
          ctx.lineWidth = 3; ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (bk.cocoon === 2) {
        ctx.beginPath();
        for (let i = 0; i < bk.spots.length; i++) if (bk.spots[i].up) { ctx.moveTo(bk.spots[i].x, bk.spots[i].y); ctx.lineTo(e.x, e.y); }
        ctx.globalAlpha = 0.55 + (calm ? 0 : 0.2 * Math.sin(time * 6)); ctx.lineWidth = 7; ctx.strokeStyle = '#1c2a40'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#cfe0f5'; ctx.stroke();
        ctx.globalAlpha = 1;
      }
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.solvarael = script;
})();
