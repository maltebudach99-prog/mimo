// Gresmol, der Fäulnisbalg (0.6 T4 B2) – Mini-Boss B7 (Sporenkeller, Raum faessergewoelbe), Phasen 100/50. Keine Boss-Signatur (keine
// reifenden Ableger – die gehören Morbarg): Platzsprung (leap breaks 'fass-') und Wälzen (charge ram 'fass-', ohne Betäubung) zerbrechen
// Fässer. Ein zerbrochenes Fass wird zur Giftlache (defs.gresmol.barrelZone, eigene Warnung 1 s) – höchstens defs.gresmol.barrelMax je
// Kampf (Nutzer 23.12.2026: 3); danach bleiben die Fässer stehen. Das Entfernen läuft als Gelände-Befehl des Boss-Kits (remove, ohne
// Warnung: der Aufprall ist schon das Ereignis), dadurch gelten Rastertest und Auswurf wie bei Skorvashs Säulen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const BARREL_R = 32; // Fass-Radius im Raum (towerRooms faessergewoelbe)

  function breakBarrel(e, id, kit, sys) {
    const bk = e.bk;
    const c = bk.barrelCmd[id];
    if (!c || bk.barrels >= (bk.def.barrelMax || 0)) return false;
    if (!kit.terrain(e, c)) return false;
    bk.barrels++;
    if (sys.zones && bk.def.barrelZone) sys.zones.add(bk.def.barrelZone, c.x, c.y, c.x, c.y, kit.damage(e, 1), e.serial);
    if (sys.particles) { sys.particles.burst('debris', c.x, c.y, 16, '#5a4a30'); sys.particles.burst('dust', c.x, c.y, 10); }
    return true;
  }

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.gresmol = {
    init(e, kit) {
      const bk = e.bk;
      bk.barrels = 0;
      bk.barrelCmd = {};
      for (const [id, d] of kit.orig) if (id.indexOf('fass-') === 0) bk.barrelCmd[id] = { cmd: 'remove', target: id, warn: 0, x: d.x, y: d.y };
    },

    // Wälzen prallt an einem Fass ab (charge.ram, stun 0)
    onRam(e, tag, kit, sys) { breakBarrel(e, tag, kit, sys); },

    // Platzsprung landet neben Fässern: alle Fässer im Landekreis (r + Fass-Radius) zerbrechen, solange das Kontingent reicht
    onImpact(e, x, y, r, tag, kit, sys) {
      const O = G.obstacles, reach = r + BARREL_R;
      for (const id in e.bk.barrelCmd) {
        if (id.indexOf(tag) !== 0 || O.indexOf(id) < 0) continue;
        const c = e.bk.barrelCmd[id];
        if ((c.x - x) * (c.x - x) + (c.y - y) * (c.y - y) <= reach * reach) breakBarrel(e, id, kit, sys);
      }
    },
  };
})();
