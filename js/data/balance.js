// Globale Balance-Faktoren (reine Daten). 1 = unverändert.
// Zum schnellen Nachjustieren an EINER Stelle, z. B. enemyHp: 1.1 = alle Gegner +10 % Leben.
// Eingerechnet dort, wo die Werte ohnehin berechnet werden (kein zweites System):
//   playerDamage  → Player.getDamageMultiplier()   (wirkt auch auf Begleiter, Diener, Bestie)
//   playerHp      → maximale Lebenspunkte des Spielers
//   enemyHp       → Leben der Gegner je Welle (inkl. Bosse)  · enemyDamage → Schaden der Gegner
//   xpRate        → erhaltene Erfahrung · dropChance → Item-Drop-Chance · glueglue → Glüglü aus Münzen
// Die eigentlichen Balance-Werte stehen in progression.js, waves.js, items.js, upgrades.js, abilities.js.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  G.balance = Object.freeze({
    playerDamage: 1,
    playerHp: 1,
    enemyHp: 1.2,      // Patch 0.3.1: Gegner +20 % Leben (Spieltest: zu leicht)
    enemyDamage: 1.15, // Patch 0.3.1: Gegner +15 % Schaden
    xpRate: 1,
    dropChance: 1,
    glueglue: 1,
    // Abflachende Ausrüstungswerte (0.9 P3b): Die Summe aller getragenen Teile zählt je Wert bis soft voll, darüber immer
    // weniger – ohne harte Grenze und ohne Knick (Steigung 1 an der Schwelle, danach 1/√(1+(x−soft)/scale)). Gerechnet nur in
    // inventory._effective (von totals() genutzt) über G.itemMath.diminish; die Items selbst bleiben unverändert. Messung: Ausgaben/0.9-p3b/messung.md
    itemCurve: Object.freeze({
      damage: Object.freeze({ soft: 120, scale: 60 }),
      magicDamage: Object.freeze({ soft: 120, scale: 60 }), // magische Klassen: Schaden + Magieschaden gemeinsam über „damage“ (inventory._effective)
      attackSpeed: Object.freeze({ soft: 60, scale: 40 }),
      critDamage: Object.freeze({ soft: 150, scale: 75 }),
    }),
  });
})();
