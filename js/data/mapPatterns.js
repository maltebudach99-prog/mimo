// Kartenweite Muster (reine Daten, seit 0.4). Logik: js/systems/worldHazards.js (mapPattern), Auslöser: Gegneraktion
// { type: 'mapPattern', pattern: '<id>' } in js/data/enemies.js – später auch Turm (0.5) und Dungeons (0.7).
// „Kartenweit“ = Arena um den Spieler beim Auslösen (Radius arena). Es läuft immer nur ein Muster gleichzeitig.
//
// Gemeinsam: kind, windup (Vorwarnung in s, ≥ 1), damage (× Schaden des Auslösers), arena (Radius in Pixeln)
//   field   Blitzregen auf der ganzen Arena außer den Ruhepunkten: safe { count, radius, near (größter Abstand des
//           nächsten Ruhepunkts zum Spieler), spread }, bolts (Anzahl sichtbarer Einschläge)
//   grid    Gitter aus Blitzlinien (Breite width, Abstand cell), gedreht; dazwischen sicher
//   rings   konzentrische Ringe um den Spieler: band (Breite der Ringe), gap (sicherer Abstand dazwischen)
//   wall    Sturmwand: alles außerhalb des Radius ist gefährlich, er schrumpft mit speed bis minRadius (ruhige Mitte),
//           dauert duration s, trifft alle hitEvery s
//   gale    Orkan in eine Richtung (gust wie das Wetter, mit Richtungspfeilen) plus fliegende Trümmer (debris wie volley)
// Fairness (prüft tests/enemies.test.html rechnerisch): sichere Zone mit der langsamsten Klasse in windup − 0,25 s erreichbar.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const mapPatterns = {
    // Himmelsriss: Blitzregen, wenige gut sichtbare Ruhepunkte
    skyRift: { kind: 'field', windup: 1.4, arena: 900, damage: 1.5, bolts: 16, safe: { count: 5, radius: 80, near: 200, spread: 620 } },
    // Donnernetz: Gitter mit Lücken quer über die Arena
    thunderNet: { kind: 'grid', windup: 1.3, arena: 900, damage: 1.2, cell: 240, width: 44, bolts: 14 },
    // Blitzkreise: Ringe um den Spieler
    stormRings: { kind: 'rings', windup: 1.3, arena: 900, damage: 1.2, band: 64, gap: 120, bolts: 14 },
    // Gewitterherz (nur Phase 3): Sturmwand zieht sich zusammen, die Mitte bleibt ruhig
    stormHeart: { kind: 'wall', windup: 1.2, arena: 900, damage: 0.6, speed: 70, minRadius: 260, duration: 10, hitEvery: 0.6 },
    // Großer Sturmruf: Orkan in eine Richtung, Trümmer mit freiem Weg dazwischen
    greatGale: {
      kind: 'gale', windup: 1.2, damage: 1,
      gust: { windup: 1.2, duration: 2.4, playerShare: 0.5, enemySpeed: 0 },
      debris: { radius: 55, windup: 1.6, count: 7, spread: 520, gap: 60, damage: 0.6 },
    },
  };

  const freeze = (o) => { Object.freeze(o); for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) freeze(v); return o; };
  for (const id of Object.keys(mapPatterns)) mapPatterns[id].id = id;
  G.mapPatterns = freeze(mapPatterns);
})();
