// Kartenweite Muster (reine Daten, seit 0.4). Logik: js/systems/worldHazards.js (mapPattern), Auslöser: Gegneraktion
// { type: 'mapPattern', pattern: '<id>' } in js/data/enemies.js – später auch Turm (0.6) und Dungeons (0.7).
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
//   islands (0.6 T4, Turm-Bosse) die ganze Arena ist Gefahr außer den Sicherheitsflächen, die der Auslöser beim Start mitgibt
//           („Muster-Maske“ aus den Andockpunkten des Raums, z. B. Basaltinseln + Mitte, höchstens 9): dauert duration s, trifft
//           alle hitEvery s mit damage – nie sofort tödlich (Tod erst nach mehreren Treffern)
//           reverse { after } (T4 C2, Solvarael): after s nach der Gefahr schlagen einmal die Sicherheitsflächen selbst ein (Umkehr); flash = heller Schlag statt Lava
//   alternate (0.6 T4 A2, Torgrund/Voltharr) zwei Schläge im Wechsel, schwer, nie sofort tödlich: layout 'bands' (count senkrechte Bänder je
//           width px um die Mitte) | 'wedges' (count Keile um die Mitte, sicher bis center px); first = welche Gruppe zuerst schlägt
//           (odd/even Index); windup = Warnung bis zum ersten Schlag, second = s bis zum zweiten Schlag (andere Gruppe); arena = Reichweite
//           layout 'checker' (T4 C1, Umbrakhal): cols × rows Felder je cell px, nur EIN Schlag (single, Hälfte zufällig); Sicherheitsflächen wie islands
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
    // Lavaflut (Pyrkarun, Phase 3): Lava steigt überall außer auf den 8 Basaltinseln und der Mitte. 5,0 s Warnung (T4 A1: längster Weg im Raster 386 px an der Ostwand, gegen
    // 95 px/s ≤ 451 px, Reserve ≈ 0,7 s für Hänger/Verlangsamung, boss-designer; vorher 3,4 s), 3 s Flut, je Treffer 0,9 × Bossschaden alle 0,5 s (Tod nach ca. 1,5–3 s Aufenthalt, nie sofort)
    // Frühlingssturm (0.7 WB2 Hainhüter, Phase 2): Dornen überall außer 3 Lichtungen r 140 (grün markiert), 2,5 s Warnung; nächste Lichtung
    // höchstens near 260 px vom Spieler (Steckbrief ≤ 400; 190 px/s · 2,25 s = 427 px). thorns = Dornen-Partikel statt Blitze, kein Donner.
    // Ymrak (0.7 WB3) Gletscherbruch: 7 Frostbänder à 180 px um den Spieler, erst die geraden, 1,8 s später die ungeraden (wie doubleQuake);
    // aus einem Band sind es höchstens 90 px + Körper (Fluchtweg 2,5 s bzw. 1,8 s gegen 190 px/s)
    glacierBreak: { kind: 'alternate', layout: 'bands', count: 7, width: 180, first: 'even', windup: 2.5, second: 1.8, damage: 1.2, arena: 1300 },
    // Schlackenfürst (0.7 WB4) Schachbrettglut: Felder 200 × 200 (8 × 6) um den Spieler, eine Hälfte schlägt zu (single); vom Feld zum
    // nächsten sicheren höchstens 100 px + Körper (2,5 s gegen 190 px/s)
    slagChecker: { kind: 'alternate', layout: 'checker', cols: 8, rows: 6, cell: 200, single: true, first: 'odd', windup: 2.5, second: 0, damage: 1.2, arena: 1000 },
    springStorm: { kind: 'field', windup: 2.5, arena: 900, damage: 1.0, bolts: 14, thorns: true, safe: { count: 3, radius: 140, near: 260, spread: 520 } },
    lavaFlood: { kind: 'islands', windup: 5.0, arena: 940, damage: 0.9, duration: 3, hitEvery: 0.5 },
    // Torgrund: 9 senkrechte Bänder, Gruppe A = ungerade Bänder (innen), B = gerade (Ränder) 1,8 s später; 3,0 s statt 2,5 s (Steckbrief): am Riss
    // zum Außenplateau bis 256 px Weg im Raster (tower-Test) gegen 95 px/s
    doubleQuake: { kind: 'alternate', layout: 'bands', count: 9, width: 244, first: 'odd', windup: 3.0, second: 1.8, damage: 1.6, arena: 1500 },
    // Voltharr: 12 Keile à 30°, Mitte r 220 sicher; 3,6/1,8 s (6/3 Takte; Steckbrief 2,6 s ist kein Takt-Vielfaches, und ganz außen
    // zwischen den Eckblöcken sind es im Raster bis 288 px Weg gegen 95 px/s)
    thunderWheel: { kind: 'alternate', layout: 'wedges', count: 12, center: 220, first: 'even', windup: 3.6, second: 1.8, damage: 1.6, arena: 1500 },
    // Umbrakhal (Neumond): Felder 600 × 600 um ein halbes Feld versetzt (am Rand halbe Felder, sonst wären es aus den Ecken 584 px), die Hälfte schlägt zu; Weg bis 316 px + Umweg um Hindernisse gegen 95 px/s (Steckbrief 3,0 s reichte nicht)
    newMoon: { kind: 'alternate', layout: 'checker', cols: 5, rows: 4, cell: 600, single: true, first: 'odd', windup: 4.2, second: 0, damage: 1.5, arena: 1500 },
    // Solvarael (Urteil): Mitte + 4 Kreise r 200 sicher; auf den Achsen, weil die Halle dort Nischen bis r 1100 hat; weitester Weg ≈ 450 px gegen 95 px/s. Umkehr: danach aus dem Kreis hinaus (216 px)
    judgement: { kind: 'islands', windup: 5.4, arena: 940, damage: 1.2, duration: 0.4, hitEvery: 0.5, flash: true },
    judgementTurn: { kind: 'islands', windup: 5.4, arena: 940, damage: 1.2, duration: 0.4, hitEvery: 0.5, flash: true, reverse: { after: 2.7 } },
    // Phase 3: zweite Welle schneller (2 Takte)
    thunderWheelFast: { kind: 'alternate', layout: 'wedges', count: 12, center: 220, first: 'even', windup: 3.6, second: 1.2, damage: 1.6, arena: 1500 },
  };

  const freeze = (o) => { Object.freeze(o); for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) freeze(v); return o; };
  for (const id of Object.keys(mapPatterns)) mapPatterns[id].id = id;
  G.mapPatterns = freeze(mapPatterns);
})();
