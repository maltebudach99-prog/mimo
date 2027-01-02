// Morbarg, der Schimmelfürst (0.6 T4 B2b) – Turm-Boss Ebene 70 (Bereich Sporen, Arena seuchenbecken). Steckbrief: docs/turm-bosse-ideen.md B7.
// Signatur Pilzgarten (N10 Ableger): Sporenwurf/Aussaat legen Ableger (enemies.moldSprout, Diener mit ownerSerial) – deren Reife-Uhr läuft
//   lifetime s, dann platzen sie zur Giftwolke (burst, höchstens 3 gleichzeitig). Höchstens defs.morbarg.garden.max[Phase] Ableger.
//   In einer Giftlache (mor.giftlache, P2) reifen sie in garden.poolRipen s; eine Wolke der Sporenwelle (P3) lässt sie sofort reifen.
// Manöver-Arten des Skripts: harvest (Erntezeit: alle Ableger reifen nach windup), sporewave (Muster Sporenwelle: Warnkreise an den
//   Rändern, dann treiben Wolken geradeaus über die Arena, Bahnen m.lanes). Haken: salvoSpots (Aussaat auf die Pilz-Plätze), onLand
//   (Plumps: Ableger-Ring), allow (Erntezeit nur mit Ablegern, Giftlache nicht doppelt). Zeichnung: bossVisuals.js (drawMorbarg),
//   Ableger mit Reife-Uhr: enemyVisuals.js (drawMoldSprout).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const SCAN = 0.15; // s zwischen zwei Prüfungen Ableger ↔ Lache/Wolke

  function isSprout(o, e) { return o.alive && o.ownerSerial === e.serial && o.def.burst; }

  // Reife-Uhr vorstellen: Ableger platzt in left s, aber nie vor Ablauf der Wolken-Warnung (sonst verginge er ohne Giftwolke)
  function ripen(o, left) {
    const want = o.def.lifetime - Math.max(left, G.groundZoneData.zones.minWarn, o.def.burst.warn);
    if (o.spawnAge < want) o.spawnAge = want;
  }

  const script = {
    init(e, kit) {
      const bk = e.bk, def = bk.def;
      const sc = kit.sys && kit.sys.roomScene ? kit.sys.roomScene() : null;
      bk.spots = [];
      if (sc) for (const mk of sc.marks) if (mk.id.indexOf(def.garden.spots) === 0) bk.spots.push({ x: mk.x, y: mk.y });
      bk.spotAt = 0;
      bk.scanT = 0;
      bk.harvests = 0;
      bk.waves = 0;
    },

    sprouts(e, sys) {
      let n = 0;
      const l = sys.enemies;
      for (let i = 0; i < l.length; i++) if (isSprout(l[i], e)) n++;
      return n;
    },

    maxSprouts(e) { const M = e.bk.def.garden.max; return M[Math.min(M.length - 1, e.bk.phase || 0)]; },

    update(e, dt, kit, sys) {
      const bk = e.bk;
      bk.scanT -= dt;
      if (bk.scanT > 0 || !sys.zones) return;
      bk.scanT = SCAN;
      const Z = sys.zones.active, l = sys.enemies;
      const pool = G.bossData.maneuvers['mor.giftlache'].zone, wave = G.bossData.maneuvers['mor.sporenwelle'].zone, poolRipen = bk.def.garden.poolRipen;
      for (let i = 0; i < l.length; i++) {
        const o = l[i];
        if (!isSprout(o, e) || o.burstLaid) continue;
        for (let k = 0; k < Z.length; k++) {
          const z = Z[k];
          if ((z.tpl !== pool && z.tpl !== wave) || z.time < z.warn) continue; // erst wenn Lache/Wolke wirkt
          const dx = o.x - z.x, dy = o.y - z.y, r = z.r + o.radius;
          if (dx * dx + dy * dy > r * r) continue;
          ripen(o, z.tpl === wave ? 0 : poolRipen);
          break;
        }
      }
    },

    // Aussaat: die Pilz-Plätze der Arena (reihum ab wechselndem Platz)
    salvoSpots(e, m, p, P) {
      const bk = e.bk, S = bk.spots;
      if (!S.length) return 0;
      const n = Math.min(m.count, S.length);
      for (let k = 0; k < n; k++) { const s = S[(bk.spotAt + k) % S.length]; P[2 * k] = s.x; P[2 * k + 1] = s.y; }
      bk.spotAt = (bk.spotAt + 1) % S.length;
      return n;
    },

    // Plumps: Ring aus Ablegern um den Landepunkt (frei im Raum, höchstens garden.max)
    onLand(e, m, x, y, kit, sys) {
      if (!m.ring) return;
      const O = G.obstacles, W = sys.world, a0 = Math.random() * TAU;
      let have = this.sprouts(e, sys);
      const max = this.maxSprouts(e);
      for (let k = 0; k < m.ring.count && have < max && sys.canSpawnMore(); k++) {
        const a = a0 + (k / m.ring.count) * TAU, sx = x + Math.cos(a) * m.ring.radius, sy = y + Math.sin(a) * m.ring.radius;
        if (sx < 60 || sy < 60 || sx > W.width - 60 || sy > W.height - 60) continue;
        if (O.active && O.overlaps(sx, sy, 34)) continue;
        sys.spawnEnemy('moldSprout', sx, sy, e.scaling, { summoned: true, ownerSerial: e.serial });
        have++;
      }
    },

    allow(e, id, kit) {
      const sys = kit.sys;
      if (id === 'mor.erntezeit' || id === 'mor.ernte') return this.sprouts(e, sys) >= 2;
      if (id === 'mor.giftlache') { const z = G.bossData.maneuvers['mor.giftlache'].zone; return !sys.zones || sys.zones.countTpl(z) === 0; }
      return true;
    },

    handlers: {
      // Erntezeit: Tupfen glimmen windup s, dann reifen alle Ableger (ihre Wolken-Warnung beginnt sofort)
      harvest: {
        start(e, st, m, kit, sys) {
          if (script.sprouts(e, sys) < 1) return false;
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const l = sys.enemies;
          for (let i = 0; i < l.length; i++) if (isSprout(l[i], e)) ripen(l[i], 0);
          e.bk.harvests++;
          return true;
        },
        cancel() {},
      },

      // Sporenwelle: Warnkreise an den Rändern (windup s), dann je Bahn eine Wolke, die geradeaus über die Arena treibt
      sporewave: {
        start(e, st, m, kit, sys) {
          const A = kit.area(sys), r = m.zone.radius;
          st.n = 0;
          for (let k = 0; k < m.lanes.length && k < 8; k++) {
            const L = m.lanes[k], x = A.x + L[0], y = L[1] > 0 ? A.y - A.hh + r + 20 : A.y + A.hh - r - 20;
            const w = kit.warn(G.BossKit.W_CIRCLE, x, y, m.windup);
            if (!w) continue;
            w.r = r;
            st.w = st.w || new Int16Array(8); // einmal je Manöver-Zustand (st wird wiederverwendet)
            st.w[st.n++] = kit.warns.indexOf(w);
          }
          if (!st.n) return false;
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          kit._walk(e, dt, p, sys);
          if (st.t < m.windup) return false;
          const mid = kit.area(sys).y;
          for (let i = 0; i < st.n; i++) {
            const w = kit.warns[st.w[i]];
            if (!w || !w.on) continue;
            const z = sys.zones ? sys.zones.add(m.zone, w.x, w.y, w.x, w.y, kit.damage(e, 1), e.serial) : null;
            if (z) { z.dirX = 0; z.dirY = w.y < mid ? 1 : -1; }
            kit.drop(w);
          }
          st.n = 0;
          e.bk.waves++;
          return true;
        },
        cancel(e, st, m, kit) { for (let i = 0; i < (st.n || 0); i++) { const w = kit.warns[st.w[i]]; if (w && w.on) kit.drop(w); } st.n = 0; },
      },
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.morbarg = script;
})();
