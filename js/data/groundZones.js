// Bodenzonen (N1), Fessel (N2) und Deckungsblöcke der Gegner (0.6 T3) – nur Werte, keine Logik.
// Logik: js/systems/groundZones.js (Pool am EnemySystem), Fessel am Spieler (js/entities/player.js root()),
// Deckungsblöcke über G.obstacles (enemySystem.placeCover). Auch für die Turm-Bosse (T4) gedacht: dieselben Daten-Bausteine.
//
// zones   max          höchstens so viele Bodenzonen gleichzeitig (Pool); ist er voll, entfällt die neue Zone (nie die Warnung einer
//                      laufenden ersetzen)
//         perOwner     höchstens so viele Zonen je Gegner (Spuren), damit sich das Gewimmel die Obergrenze teilt
//         minWarn      Vorwarnung jeder Zone in s (Fairness: ≥ 1 s); Ausnahme Fessel: rootWarn (≥ 0,6 s)
//         hitEdge      Anteil des Spielerradius, der zum Treffer zählt (wie Stromwände)
// looks   Aussehen der aktiven Fläche je Art (Warnung = gemeinsame Warnform aus drawKit). Felder: fill, rim, core, alpha
// root    N2 Fessel: maxDuration (s, ≤ 1,2), guard = Schutzzeit danach (nie nahtlos)
// cover   Deckungsblöcke: max gleichzeitig (alle Gegner), playerGap/enemyGap = Mindestabstand beim Setzen, blocks = Vorlagen
//         (Format wie Hindernisse in towerRooms: kind aus js/data/terrain.js, shape circle/poly). Bilder werden beim Raumbau vorgewärmt.
//
// Zonen-Vorlage an einer Gegneraktion (enemies.js, type 'zone' oder trail.zone):
//   { shape: 'circle' | 'line', radius (Kreis; Linie = halbe Breite), length (Linie), warn, active, fade,
//     dps (Anteil des Gegnerschadens je s, solange aktiv) | hit (Anteil, einmal beim Aktivwerden),
//     hitEvery (s, mit dps), effect ({ slow } | { root }), look }
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const data = {
    zones: { max: 24, perOwner: 4, minWarn: 1, rootWarn: 0.6, hitEdge: 0.5 },
    looks: {
      lava:  { fill: '#b4661e', rim: '#8a2a5e', core: '#e0a0c8', alpha: 0.5 },  // Lavaspur der Magmaschnecke (B1)
      web:   { fill: '#5a1f48', rim: '#d070b0', core: '#f4c8e4', alpha: 0.75 }, // Glutnetz der Feuerspinne (B1, Linien)
      ember: { fill: '#8a2a5e', rim: '#d070b0', core: '#e0a0c8', alpha: 0.6 },  // Funkenreihe des Flammengeists (B1)
      root:  { fill: '#2e3a1f', rim: '#6a8a3a', core: '#c8d890', alpha: 0.75 }, // Wurzelfessel (B3)
      rock:  { fill: '#4a4a42', rim: '#8a8a78', core: '#d9d2b8', alpha: 0.7 },  // Felsen-Einschlag (B3)
      beam:  { fill: '#2a3a6a', rim: '#8fd0ff', core: '#c8f0ff', alpha: 0.8 },  // springender Strahl (B4)
      foam:  { fill: '#1f4a5a', rim: '#8fd8e8', core: '#e0fff8', alpha: 0.5 },  // Strömung/Schaum (B2)
    },
    root: { maxDuration: 1.2, guard: 1.6 },
    // Warn-Obergrenzen je Art (Lesbarkeit im Gewimmel): höchstens so viele Warnungen der Art gleichzeitig, über alle Gegnertypen.
    // cone = Sog-Kegel (Sirene), charge = Ansturm-Streifen (Donnerbulle, Lavagolem, Walze des Tiefseeschlingers), row = Reihen
    // (Funkenreihe, Steinschleuderer-Linie), web = Glutnetz, beam = Kettenstrahl, link = Stromlinien (Funkenkette). Logik: enemyAI capped().
    warnCaps: { cone: 2, charge: 3, row: 3, web: 2, beam: 2, link: 3 },
    cover: {
      max: 6, playerGap: 70, enemyGap: 6,
      blocks: {
        slag: { kind: 'rock', shape: 'poly', smooth: 1, points: [[-26, -14], [-6, -28], [20, -20], [28, 4], [10, 26], [-18, 22], [-30, 4]] }, // Schlackeblock (Lavagolem)
        stone: { kind: 'pillar', shape: 'circle', r: 22 }, // Steinsäule (Erdwächter)
      },
    },
  };

  function deepFreeze(o) {
    Object.freeze(o);
    for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object' && !Object.isFrozen(o[k])) deepFreeze(o[k]);
    return o;
  }
  G.groundZoneData = deepFreeze(data);
})();
