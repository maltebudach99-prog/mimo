// Bodenzonen (N1), Fessel (N2) und Deckungsblöcke der Gegner (0.6 T3) – nur Werte, keine Logik.
// Logik: js/systems/groundZones.js (Pool am EnemySystem), Fessel am Spieler (js/entities/player.js root()),
// Deckungsblöcke über G.obstacles (enemySystem.placeCover). Auch für die Turm-Bosse (T4) gedacht: dieselben Daten-Bausteine.
//
// zones   max          höchstens so viele Bodenzonen gleichzeitig (Pool); ist er voll, entfällt die neue Zone (nie die Warnung einer
//                      laufenden ersetzen)
//         perOwner     höchstens so viele Zonen je Gegner (Spuren), damit sich das Gewimmel die Obergrenze teilt
//         minWarn      Vorwarnung jeder Zone in s (Fairness: ≥ 1 s); Ausnahme Fessel: rootWarn (≥ 0,6 s)
//         hitEdge      Anteil des Spielerradius, der zum Treffer zählt (wie Stromwände)
// looks   Aussehen der aktiven Fläche je Art (Warnung = gemeinsame Warnform aus drawKit). Felder: fill, rim, core, alpha, spokes (Netz), dots (Punktwolke statt Kern)
// root    N2 Fessel: maxDuration (s, ≤ 1,2), guard = Schutzzeit danach (nie nahtlos)
// reach   Wege-Sicherung (T3 Teil 3, alle Turm-Räume; obstacles.reachFill): grid = Rasterzelle px (auch Eiswand-Prüfung), every =
//         Prüftakt s; cutoff = so lange außerhalb der erreichbaren Fläche → versetzen; hidden = so lange ohne Sichtlinie, wenn nur noch
//         endgameAt Gegner übrig sind → versetzen (mit Sichtlinie, ≤ near px vom Spieler); playerGap = Mindestabstand des neuen Orts zum
//         Spieler; edge = Mindestabstand zum Raumrand (feste Gegner/Geschütze beim Erzeugen, Versetzen mit Sichtlinie);
//         hitGap = feste Gegner/Geschütze (fixed/turret) gelten als treffbar, wenn eine erreichbare Zelle höchstens radius + hitGap px
//         entfernt freie Sichtlinie hat (Nahkampf reicht hin, Fernkampf erst recht) – sonst sofort versetzen, egal wie viele Gegner übrig sind
// cover   Deckungsblöcke: max gleichzeitig (alle Gegner), playerGap/enemyGap = Mindestabstand beim Setzen, blocks = Vorlagen
//         (Format wie Hindernisse in towerRooms: kind aus js/data/terrain.js, shape circle/poly). Bilder werden beim Raumbau vorgewärmt.
//
// Zonen-Vorlage an einer Gegneraktion (enemies.js, type 'zone' oder trail.zone):
//   { shape: 'circle' | 'line', radius (Kreis; Linie = halbe Breite), length (Linie), warn, active, fade,
//     dps (Anteil des Gegnerschadens je s, solange aktiv) | hit (Anteil, einmal beim Aktivwerden),
//     hitEvery (s, mit dps), effect ({ slow } | { root } | { cold }), look, cap (Warnart, sonst aus der Aktion),
//     maxActive (höchstens so viele Zonen dieser Vorlage gleichzeitig, T3 Teil 2 – Lachen/Wolken teilen sich den Pool fair),
//     grow (T3 Teil 2, B7: wachsend) { to (End-Radius), time (s bis dahin) } – wächst erst, wenn aktiv; Kante ≤ 20 px/s (Fairness),
//     drift (T3 Teil 2, B7: wandernd) { speed (px/s), turn (rad/s, folgt dem Spieler langsam) } – wandert erst, wenn aktiv }
// slow    Slow-Deckel (T3 Teil 2): alle Verlangsamungen zusammen (stärkster Slow × Kälte) nie unter cap (Tempofaktor);
//         slowWarn = Mindest-Vorwarnung von Zonen mit Slow oder Kälte (Fluchtweg mit verlangsamtem Tempo, balance-analyst)
// cold    Kälte-Stapel (Eiswolf): perStack Verlangsamung je Stapel, max Stapel, duration s (Treffer erneuert), danach decay s je Stapel
// sight   Sichtkreis (Flüsterschatten): factor auf den Lichtkreis, min = fester Mindestradius in px, fade s (weich ein/aus);
//         höchstens eine Quelle wirkt (nicht stapelnd), nur in dunklen Räumen
// stealth N3 Tarnung: body = Alpha der Füllung, rim = Alpha der Kontur (nie weniger), reveal s (Aufblenden); Warnungen nie getarnt
// portal  N7 Portale/Platztausch: warn s (Ausgang angekündigt), playerGap = Mindestabstand des Ausgangs zum Spieler, radius, look
// wall    Eiswand (Gletscherklotz): life, blinkLast (Kontur blinkt), playerGap (Abstand zur Spielermitte), gap (freie Lücke), grid
//         (Zelle der Erreichbarkeitsprüfung), reach (vom Spieler muss so viel freie Fläche erreichbar bleiben, Radius in px)
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const data = {
    zones: { max: 24, perOwner: 4, minWarn: 1, rootWarn: 0.6, hitEdge: 0.5 },
    looks: {
      slag:  { fill: '#5e2412', rim: '#9a4420', core: '#c8703a', alpha: 0.62 }, // Glutplatte des Schlackenfürsten (0.7 WB4): dunkle Glut, dunkler als die Warnung, kein Gelb (Beute/Legendär)
      lava:  { fill: '#b4661e', rim: '#8a2a5e', core: '#e0a0c8', alpha: 0.5 },  // Lavaspur der Magmaschnecke (B1)
      web:   { fill: '#5a1f48', rim: '#d070b0', core: '#f4c8e4', alpha: 0.75 }, // Glutnetz der Feuerspinne (B1, Linien)
      ember: { fill: '#8a2a5e', rim: '#d070b0', core: '#e0a0c8', alpha: 0.6 },  // Funkenreihe des Flammengeists (B1)
      root:  { fill: '#2e3a1f', rim: '#6a8a3a', core: '#c8d890', alpha: 0.75 }, // Wurzelfessel (B3)
      rock:  { fill: '#4a4a42', rim: '#8a8a78', core: '#d9d2b8', alpha: 0.7 },  // Felsen-Einschlag (B3)
      beam:  { fill: '#2a3a6a', rim: '#8fd0ff', core: '#c8f0ff', alpha: 0.8 },  // springender Strahl (B4)
      foam:  { fill: '#1f4a5a', rim: '#8fd8e8', core: '#e0fff8', alpha: 0.5 },  // Strömung/Schaum (B2)
      // T3 Teil 2 (art-director): B5 Portal, B6 Frostfeld/Kristall, B7 Lache/Netz/Sporen/Seuche (Gift-Grün ≤ 40 %, keine Limette)
      portal: { fill: '#0a0c14', rim: '#c9d1ff', core: '#7a6cff', alpha: 0.7 },
      frost:  { fill: '#3a6a90', rim: '#eaf6ff', core: '#ffffff', alpha: 0.45 },
      shard:  { fill: '#1a3050', rim: '#7fd8f0', core: '#ffffff', alpha: 0.6 },
      poison: { fill: '#2a4018', rim: '#a8b088', core: '#c8d8b8', alpha: 0.6, dots: 5 },
      web2:   { fill: '#1c261a', rim: '#c8d8b8', core: '#eef2d0', alpha: 0.7, spokes: 6 }, // Speichen-Netz
      spore:  { fill: '#3a4a28', rim: '#d8d890', core: '#f4f4c0', alpha: 0.4, dots: 9 },
      plague: { fill: '#1a2410', rim: '#a8b088', core: '#c8d8b8', alpha: 0.55, dots: 6 },
      mold:   { fill: '#8a8a3a', rim: '#ececb8', core: '#f4f4c8', outline: '#121a08', alpha: 0.42, dots: 10 }, // T4 B2b Morbarg-Giftwolke: stumpf-oliv, hell genug auf dem Sporenkeller-Boden (nie Limette)
      // T3 Teil 3 (art-director): B8 Speer/Drehstrahl (Perl-Violett, kein Gold-Fleck, kein Silberblau), B9 Säge (Stahl) und Mine (Messing,
      // kleine Lampe), B10 Platztausch und Frontwelle (Riss-Weißviolett, Magenta)
      spear: { fill: '#3a3560', rim: '#e6dcc0', core: '#f2e8c8', alpha: 0.75 },
      spin:  { fill: '#3a3560', rim: '#e6dcc0', core: '#f2e8c8', alpha: 0.75 },
      gravedust: { fill: '#7a6a9a', rim: '#e8e0ff', core: '#f0e8ff', alpha: 0.5, dots: 8 }, // T4 C3 Grabstaub/Flügelstaub (B5): hell auf dem dunklen Boden
      marble: { fill: '#3a3f5e', rim: '#f0f6ff', core: '#e8e4d8', outline: '#12142a', alpha: 0.5, dots: 6 },    // T4 C3 Marmorsplitter/Glockenschlag (B8): dunkel auf dem hellen Boden
      rivet: { fill: '#5a5230', rim: '#fff4c8', core: '#d8d070', alpha: 0.5, dots: 6 },   // T4 D2 Überdruck/Nieten (B9): Messing, hell auf dem Stahlboden
      shardrift: { fill: '#4a2440', rim: '#ffe4f2', core: '#e88ab8', alpha: 0.5, dots: 6 }, // T4 D2 Schollen/Rissfunken (B10): Rose auf dem dunklen Glasboden
      riftline: { fill: '#0a0c14', rim: '#d63a8c', core: '#e6d8ff', alpha: 0.85 }, // T4 E1 Riss-Linie (Vorgrath): offener Spalt mit Rose-Rand
      lightbeam: { fill: '#2a0806', rim: '#ff823c', core: '#fff1e0', alpha: 0.8 }, // T4 C2 Solvaraels Lichtbalken: Boss-Gefahr in Warnfarben (spin der normalen Gegner bleibt)
      spikes: { fill: '#ff3c28', rim: '#ff3c28', core: '#fff1e0', alpha: 0.35 }, // Stachelplatten im Dungeon (0.10 N4, art-director): aktiv klar als Gefahr
      saw:   { fill: '#3a4048', rim: '#b8c0c8', core: '#ff823c', shade: '#2a0806', alpha: 0.9 }, // oranger Kern + dunkler Schattenring ≠ Deko-Zahnräder (art-director)
      mine:  { fill: '#22262c', rim: '#f0e2b0', core: '#ff823c', size: 1.3, alpha: 0.9 }, // scharf: heller Ring, oranger Kern, 30 % größer gezeichnet (art-director)
      swap:  { fill: '#0a0c14', rim: '#e6d8ff', core: '#b02a9c', alpha: 0.7 },
      rift:  { fill: '#2a1a50', rim: '#e6d8ff', core: '#b02a9c', alpha: 0.7 },
      // T4 A3 (art-director): Rußspur/Glutnetz Skorvash, Dornenfeld/Pollen Ylvara, Funkensee Vrenn, Glutkohlen des Brandhüters
      soot:      { fill: '#6a2a4a', rim: '#c060a8', core: '#fff4c8', alpha: 0.35 },
      thorns:    { fill: '#3a5a2a', rim: '#6a8a3a', core: '#d8d0a0', alpha: 0.55, spokes: 8 },
      pollen:    { fill: '#c8d070', rim: '#e8f0a0', core: '#fff8c0', alpha: 0.28, dots: 9 },
      sparkPool: { fill: '#3a4a6a', rim: '#bfe8ff', core: '#ffe85a', alpha: 0.4 },
      coals:     { fill: '#2e2230', rim: '#c060a8', core: '#fff4c8', alpha: 0.6, dots: 6 },
      // T4 B2: Tintenwolke Kelvorn (Indigo, nur langsam – kein Schadens-Look)
      ink:       { fill: '#1c1a40', rim: '#8a86c8', core: '#d8d4f8', alpha: 0.45, dots: 6 },
    },
    root: { maxDuration: 1.2, guard: 1.6 },
    // Warn-Obergrenzen je Art (Lesbarkeit im Gewimmel): höchstens so viele Warnungen der Art gleichzeitig, über alle Gegnertypen.
    // cone = Sog-Kegel (Sirene), charge = Ansturm-Streifen (Donnerbulle, Lavagolem, Walze des Tiefseeschlingers), row = Reihen
    // (Funkenreihe, Steinschleuderer-Linie), web = Glutnetz, beam = Kettenstrahl, link = Stromlinien (Funkenkette). Logik: enemyAI capped().
    // T3 Teil 2: portal = Portal-Ausgänge, wall = Eiswände, frost = Frostfelder, pool = Lachen, spore = Sporenwolken, burst = platzende Kristalle
    // T3 Teil 3: spear = Speerlinien, sweep = Drehstrahlen (Warnung), saw = Sägewürfe, mine = Minen-Warnungen, laser = Laser-Salven
    warnCaps: { cone: 2, charge: 3, row: 3, web: 2, beam: 2, link: 3, portal: 2, wall: 1, frost: 2, pool: 3, spore: 2, burst: 3, spear: 3, sweep: 2, saw: 2, mine: 4, laser: 3 },
    slow: { cap: 0.5, slowWarn: 1.2 },
    cold: { perStack: 0.1, max: 5, duration: 3, decay: 1 },
    sight: { factor: 0.7, min: 210, fade: 1 },
    stealth: { body: 0.12, rim: 0.75, reveal: 0.25 }, // Kontur heller (art-director: getarnt knapp an der Grenze)
    portal: { warn: 1.0, playerGap: 200, radius: 30, look: 'portal' },
    wall: { life: 4, blinkLast: 0.8, playerGap: 100, gap: 80, grid: 32, reach: 300 },
    reach: { grid: 32, every: 0.5, cutoff: 8, hidden: 8, endgameAt: 3, edge: 140, playerGap: 220, near: 520, hitGap: 48 },
    cover: {
      max: 6, playerGap: 70, enemyGap: 6,
      blocks: {
        slag: { kind: 'rock', shape: 'poly', smooth: 1, points: [[-26, -14], [-6, -28], [20, -20], [28, 4], [10, 26], [-18, 22], [-30, 4]] }, // Schlackeblock (Lavagolem)
        stone: { kind: 'pillar', shape: 'circle', r: 22 }, // Steinsäule (Erdwächter)
        boulder: { kind: 'rock', shape: 'poly', smooth: 1, points: [[-38, -12], [-14, -38], [18, -34], [38, -8], [30, 26], [0, 38], [-30, 28]] }, // Steinwurf-Felsen (Torgrund, T4 A2)
        rootWall: { kind: 'root', shape: 'poly', smooth: 1, points: [[-30, -12], [-10, -22], [14, -18], [30, -4], [22, 14], [-4, 20], [-26, 12]] }, // Wurzelwand (Steinhirte/Wurzelblock, T4 A3)
        iceWall: { kind: 'ice', shape: 'poly', smooth: 0, points: [[-70, -12], [70, -12], [70, 12], [-70, 12]] }, // Eiswand (Gletscherklotz, gedreht gesetzt)
        icicle: { kind: 'ice', shape: 'poly', smooth: 0, points: [[0, -26], [12, -8], [24, 4], [8, 10], [0, 24], [-8, 10], [-24, 4], [-12, -8]] }, // Eiszapfen (Isvaldra Zapfenfront, T4 B1: 8 s Mini-Deckung)
        snowWall: { kind: 'ice', shape: 'poly', smooth: 1, points: [[-46, -12], [-20, -18], [20, -18], [46, -10], [42, 12], [0, 16], [-42, 12]] }, // Schneewall (Splitterjäger, T4 B2)
        iceBlock: { kind: 'ice', shape: 'poly', smooth: 0, tag: 'eisbrocken-', points: [[-30, -24], [6, -32], [32, -14], [28, 22], [-4, 32], [-32, 14]] }, // Eisblock (Ymrak 0.7 WB3: Splitterreihe/Brocken, Rammziel → Fenster)
        millstone: { kind: 'rock', shape: 'poly', smooth: 1, points: [[26, 0], [18, 18], [0, 26], [-18, 18], [-26, 0], [-18, -18], [0, -26], [18, -18]] }, // Mühlstein (Mahlsteinträger nach der Steinrolle, T4 B2)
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
