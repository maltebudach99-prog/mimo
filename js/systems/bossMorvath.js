// Knochenkönig Morvath „der Gruftherr“ (0.7 WB5) – Welt-Boss des Schattenreichs (auch Turm-Boss). Steckbrief: docs/welt-bosse-ideen.md W4.
// Signatur Seelenernte: Stirbt ein Diener des Königs (Gruftruf, Grabaufbruch – bossKit.minionDied), fällt ein Seelenfunke (Gegner
//   soulSpark: Hindernis mit 1 Leben, ein Treffer zerstört ihn, tut nie Schaden). Er schwebt mit def.sparkSpeed px/s zum König; erreicht er
//   ihn, steigt der Seelenstand (3 Orbs am König, je 2 Funken). Höchstens def.sparkMax Funken gleichzeitig (darüber fällt keiner).
//   Seelenstand def.soulLance → nächster Zug Seelenlanze (ab Phase 2, Stand wird beim Start auf 0 gesetzt); in Phase 1 höchstens def.soulCapP1.
// Portalschritt (leap target 'portal'): an einen der 3 festen Randorte def.portals (relativ zur Arena-Mitte), nie an den, an dem er steht.
//   Ohne Arena (Turm) gibt es keinen Portalschritt (allow).
// Funken sind keine Diener (ownerSerial fehlt, sonst zählten sie gegen die Diener-Grenze); sie tragen sparkOf = Kennung des Königs.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function isSpark(o, e) { return o.alive && o.def === G.enemies.soulSpark && o.sparkOf === e.serial; }

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.morvath = {
    init(e) {
      e.bk.souls = 0;
      e.bk.sparks = 0;
    },

    onMinionDeath(e, m, kit, sys) {
      const bk = e.bk;
      if (m.def.prop || bk.sparks >= bk.def.sparkMax || !sys.canSpawnMore()) return;
      const s = sys.spawnEnemy('soulSpark', m.x, m.y, e.scaling, { summoned: true });
      if (!s) return;
      s.sparkOf = e.serial;
      bk.sparks++;
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, def = bk.def;
      const list = sys.pool.active;
      const v = def.sparkSpeed * dt;
      const cap = bk.phase === 0 ? def.soulCapP1 : def.soulLance;
      let n = 0;
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        if (!isSpark(o, e)) continue;
        const dx = e.x - o.x, dy = e.y - o.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        o.facing = Math.atan2(dy, dx);
        if (d <= e.radius + o.radius) { // eingesogen
          o.alive = false;
          o.noReward = true;
          bk.souls = Math.min(cap, bk.souls + 1);
          if (sys.particles) sys.particles.burst('dissolve', e.x, e.y, 6, e.def.visual.soul);
          continue;
        }
        const k = Math.min(1, v / d);
        o.x += dx * k;
        o.y += dy * k;
        n++;
      }
      bk.sparks = n;
      if (bk.phase === 0 && bk.souls > def.soulCapP1) bk.souls = def.soulCapP1;
    },

    // Seelenlanze geht allen anderen Zügen vor, sobald der Stand voll ist (ab Phase 2)
    wants(e) {
      const bk = e.bk;
      if (bk.phase < 1 || bk.souls < bk.def.soulLance) return null;
      bk.souls = 0;
      return 'mo.lanze';
    },

    allow(e, id) { return id !== 'mo.portal' || !!(G.bossArena && G.bossArena.active); },

    leapTarget(e, m, p, out) {
      const A = G.bossArena;
      if (!A || !A.active) return false;
      const P = e.bk.def.portals;
      let best = -1, bestD = -1;
      for (let i = 0; i < P.length; i++) {
        const x = A.cx + P[i][0], y = A.cy + P[i][1];
        const db = Math.hypot(e.x - x, e.y - y);
        if (db < 160) continue; // steht schon dort
        const r = db * (0.6 + Math.random() * 0.8); // fester Ort, aber nicht immer derselbe
        if (r > bestD) { bestD = r; best = i; }
      }
      if (best < 0) return false;
      out.x = A.cx + P[best][0];
      out.y = A.cy + P[best][1];
      return true;
    },

    end(e, kit) {
      const sys = kit.sys;
      if (!sys) return;
      const list = sys.pool.active;
      for (let i = 0; i < list.length; i++) if (isSpark(list[i], e)) { list[i].alive = false; list[i].noReward = true; }
      e.bk.sparks = 0;
    },
  };
})();
