// Vrenn, der Zitteraal (0.6 T4 A3) – Mini-Boss B4 (Ebenen 5/15/25/35, Spulenquadrat), Phasen 100/50. Keine Boss-Signatur (kein Takt).
// Glieder: defs.vrenn.links Glieder folgen dem Kopf im Abstand linkGap (Kette, nur Zeichnung – getroffen wird der Kopf).
// Eigene Manöver-Art:
//   eel  Aal-Sturm: S-Kurve aus m.segs Abschnitten (m.segLen, abwechselnd ±m.bend Grad um die Richtung zum Spieler), jeder Abschnitt
//        mit eigener Streifen-Warnung (m.width) ab Beginn; nach m.windup schlängelt der Kopf mit m.speed die Kurve entlang, trifft
//        einmal, legt die Spur (m.trail, eigene Warnung ≥ 1 s). Ein Hindernis (Spule) beendet den Sturm dort – ohne Betäubung.
//        m.swap: vorher tauscht der Kopf ans Schwanzende (Kopftausch, Phase 2: der zweite Kopf am Schwanz greift an).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DEG = Math.PI / 180;
  const MAXS = 4;                         // Abschnitte je Sturm (höchstens)
  const PTS = new Float32Array(2 * (MAXS + 1)); // Kurvenpunkte (x, y), wiederverwendet
  const LEN = new Float32Array(MAXS);     // Länge je Abschnitt
  const TAG = 14;                          // Warn-Kennung der Sturm-Streifen

  function dropWarns(kit) {
    for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === TAG) kit.drop(kit.warns[i]);
  }

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.vrenn = {
    init(e) {
      const bk = e.bk;
      const n = bk.def.links || 0;
      bk.lx = new Float32Array(n);
      bk.ly = new Float32Array(n);
      const c = Math.cos(e.facing), s = Math.sin(e.facing);
      for (let i = 0; i < n; i++) { bk.lx[i] = e.x - c * bk.def.linkGap * (i + 1); bk.ly[i] = e.y - s * bk.def.linkGap * (i + 1); }
      bk.swapped = false; // Kopftausch: Zeichnung weiß, welcher Kopf gerade führt
    },

    // Glieder folgen (Kette, nach der Bewegung des Kopfes): nur ziehen, wenn ein Glied zu weit vom Vorgänger ist
    late(e) {
      const bk = e.bk;
      const g = bk.def.linkGap;
      let px = e.x, py = e.y;
      for (let i = 0; i < bk.lx.length; i++) {
        const dx = bk.lx[i] - px, dy = bk.ly[i] - py;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > g) { bk.lx[i] = px + (dx / d) * g; bk.ly[i] = py + (dy / d) * g; }
        px = bk.lx[i]; py = bk.ly[i];
      }
    },

    handlers: {
      eel: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          const swap = !!(m.swap && bk.lx.length);
          let x = e.x, y = e.y, n = 0;
          if (swap) { // Kopftausch: Start am Schwanzende (freie Stelle); getauscht wird erst, wenn die Strecke steht
            x = bk.lx[bk.lx.length - 1]; y = bk.ly[bk.ly.length - 1];
            const O = G.obstacles;
            if (O.active && O.overlaps(x, y, e.radius)) { O.freeSpot(x, y, e.radius, kit._out); x = kit._out.x; y = kit._out.y; }
          }
          const sx = x, sy = y;
          const ray = G.BossKit.rayLength;
          const a0 = Math.atan2(p.y - y, p.x - x);
          const side = Math.random() < 0.5 ? -1 : 1;
          let prevW = null; // voriger Streifen (Knick ohne doppelte Füllung, bossKit.renderWarn)
          PTS[0] = x; PTS[1] = y;
          for (let k = 0; k < Math.min(MAXS, m.segs); k++) {
            const ang = a0 + side * (k % 2 === 0 ? 1 : -1) * m.bend * DEG;
            const len = ray(x, y, ang, e.radius * 0.6, m.segLen, sys.world);
            const blocked = len < m.segLen - 1;
            if (len < 20) break;
            const w = kit.warn(G.BossKit.W_RECT, x, y, m.windup);
            if (w) { w.ang = ang; w.len = len + (blocked ? 0 : e.radius * 0.5); w.hw = m.width / 2; w.tag = TAG; w.after = prevW; prevW = w; }
            x += Math.cos(ang) * len; y += Math.sin(ang) * len;
            LEN[n] = len; n++;
            PTS[2 * n] = x; PTS[2 * n + 1] = y;
            if (blocked) break; // Spule/Wand: hier ist Schluss (keine Betäubung)
          }
          if (!n) { dropWarns(kit); return false; } // keine Strecke: kein Manöver, auch kein Tausch
          if (swap) { // der Schwanz wird zum Kopf, die Kette dreht sich um
            const c = bk.lx.length;
            for (let i = c - 1; i > 0; i--) { bk.lx[i] = bk.lx[i - 1]; bk.ly[i] = bk.ly[i - 1]; }
            bk.lx[0] = e.x; bk.ly[0] = e.y;
            for (let i = 0, j = c - 1; i < j; i++, j--) { // Reihenfolge umkehren: altes Kopfende liegt jetzt am Schwanz
              let q = bk.lx[i]; bk.lx[i] = bk.lx[j]; bk.lx[j] = q;
              q = bk.ly[i]; bk.ly[i] = bk.ly[j]; bk.ly[j] = q;
            }
            e.x = e.prevX = sx; e.y = e.prevY = sy;
            bk.swapped = !bk.swapped;
          }
          st.n = n; st.stage = 0; st.len = 0; st.ang = a0;
          e.facing = Math.atan2(PTS[3] - PTS[1], PTS[2] - PTS[0]);
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          if (st.stage === 0) {
            e.bk.glow = Math.min(1, st.t / m.windup);
            if (st.t < m.windup) return false;
            st.stage = 1;
            e.state = 'charge';
            dropWarns(kit);
            if (m.trail && sys.zones) for (let k = 0; k < st.n; k++) sys.zones.add(m.trail, PTS[2 * k], PTS[2 * k + 1], PTS[2 * k + 2], PTS[2 * k + 3], kit.damage(e, 1), e.serial);
          }
          // Schlängeln: Fortschritt st.len entlang der Abschnitte
          st.len += m.speed * dt;
          let rest = st.len, k = 0;
          while (k < st.n - 1 && rest > LEN[k]) { rest -= LEN[k]; k++; }
          const u = Math.min(1, rest / LEN[k]);
          const x0 = PTS[2 * k], y0 = PTS[2 * k + 1], x1 = PTS[2 * k + 2], y1 = PTS[2 * k + 3];
          e.x = x0 + (x1 - x0) * u;
          e.y = y0 + (y1 - y0) * u;
          e.facing = Math.atan2(y1 - y0, x1 - x0);
          if (!st.hit && !p.dead) {
            const hr = m.width / 2 + p.radius * G.groundZoneData.zones.hitEdge;
            if ((p.x - e.x) * (p.x - e.x) + (p.y - e.y) * (p.y - e.y) <= hr * hr) {
              st.hit = true;
              const d = p.takeDamage(kit.damage(e, m.damage), null, e);
              if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
            }
          }
          if (k < st.n - 1 || u < 1) return false;
          if (sys.camera) sys.camera.shake(0.3);
          return true;
        },
        cancel(e, st, m, kit) { dropWarns(kit); },
      },
    },
  };
})();
