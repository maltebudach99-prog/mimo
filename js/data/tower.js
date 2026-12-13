// Turm der 100 Prüfungen (0.6) – nur Werte, keine Logik (Logik: js/systems/tower.js).
// Weitere Blöcke (curve, zones …) folgen in T1 Teil 2 / T5 / T6.
//
// rules  Grundregeln des Turms (keine Texte)
//   floors / floorsPerZone / tiers   Ebenen gesamt, Ebenen je Bereich (letzte = Boss), Schwierigkeitsstufen I–III
//   attempts   Versuche: max und Aufladung (1 je Stunde, Verbrauch beim Start)
//   rest       Rast nach jedem Boss (Ebene 10, 20 … 90)
//   unlock     Turm öffnet nach dem ersten Sieg über den Boss (progression.bossKills)
//   floor      Sollzeit je Ebene in Sekunden (normal / Boss)
//   run        Obergrenze je Verbrauchsgut im Lauf (Prüfung beim Laden)
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const rules = {
    floors: 100,
    floorsPerZone: 10,
    tiers: 3,
    attempts: { max: 3, rechargeMs: 3600000 },
    rest: { everyFloors: 10 },
    unlock: { bossId: 'aeryx' },
    floor: { targetSec: 45, bossTargetSec: 100 },
    run: { maxConsumableStack: 99 },
  };

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  G.towerData = deepFreeze({ rules });
})();
