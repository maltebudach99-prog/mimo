// Skorvash, der Rußläufer (0.6 T4 A3) – Mini-Boss B1 (Ebenen 5/15/25/35, Säulenhalle), Phasen 100/50. Keine Boss-Signatur (keine
// Lava, kein Amboss): Rußsturm (Ansturm mit Rußspur) prallt an einer Säule ab → betäubt + offenes Fenster (bossData ram), die Säule
// zerfällt dabei – höchstens defs.skorvash.crumbleMax Säulen je Kampf (danach bleibt es beim Prall). Zerfallen macht nur Platz frei
// (nie eine Falle), läuft aber trotzdem als Gelände-Befehl des Boss-Kits (remove, ohne Warnung: der Prall ist schon das Ereignis).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.skorvash = {
    init(e, kit) {
      const bk = e.bk;
      bk.crumbled = 0;
      bk.crumbleCmd = {};
      for (const [id, d] of kit.orig) if (id.indexOf('saeule-') === 0) bk.crumbleCmd[id] = { cmd: 'remove', target: id, warn: 0, x: d.x, y: d.y };
    },

    // Prall an einer Säule (charge.ram): Säule zerfällt, solange das Kampf-Kontingent reicht
    onRam(e, tag, kit, sys) {
      const bk = e.bk;
      const c = bk.crumbleCmd[tag];
      if (!c || bk.crumbled >= (bk.def.crumbleMax || 0)) return;
      if (!kit.terrain(e, c)) return;
      bk.crumbled++;
      if (sys.particles) { sys.particles.burst('debris', c.x, c.y, 18, '#3a2a3a'); sys.particles.burst('dust', c.x, c.y, 12); }
    },
  };
})();
