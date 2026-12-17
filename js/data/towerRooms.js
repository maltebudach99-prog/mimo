/* =============================================================================
 * towerRooms.js – Raum-Daten des Turms je Bereich (nur Werte, keine Logik)
 *
 * G.towerRooms[bereichId] = {
 *   palette   Grundfarben: floor/slab/wall (Thema), vein/core (Glut: Adern, Kern), coal/coal2 (Kohle), background
 *   wall      thickness = Tiefe der Felskante (Kamera sieht thickness + 24 über den Rand)
 *   light     Lichtstrahl von oben: color, alpha = [min, max], hz = Pulsen, flicker = Flackern
 *   glow      Leuchten der Glut (Kohlebecken, Esse): coreAlpha = [min, max], hz
 *   particles Partikel-Vorlagen { kind, count, colors }
 *   tint      Farbstich über der Szene (rgba-Text), vignette = Stärke des Randdunkels (0–1)
 *   look      Raum-Look (T2 Teil 2): stone (Weg B), texture (Weg A), lava, ob (Hindernisse), brazierLight, edge (Felskante),
 *             deco (Rand-Deko, Randband band px, Auslauf bis fade px, density), mood (Stimmungsebene), rune/runeAlpha
 *   rooms     3 normale Raumvarianten (die Ebene wählt eine davon)
 *   bossArena Raum für Boss-Ebenen (gleiches Format wie ein Raum)
 *
 * Raum: { id, purpose ('cover' | 'choke' | 'circle'), w, h,
 *         start: [x, y]                     Spielerstart und Notfallpunkt (optional, Standard [0, 0])
 *         shafts: [[x, y, winkelGrad], …]   Lichtstrahlen (2–4)
 *         runes:  [[x, y], …]               Bodenrunen (3–4, nie auf Lava)
 *         obstacles: [ … ]                  Hindernisse und Gräben
 *         deco: [ … ]                       flache Deko ohne Kollision (optional)
 *         rim: r }                          runder Arenarand um die Mitte (optional, Bossarena)
 *   Alle x/y sind relativ zur Raummitte (0,0 = Mitte; der Raum reicht von −w/2 … +w/2).
 *   Hindernis (id je Raum eindeutig, sprechend – Kennung für spätere Boss-Veränderungen des Raums):
 *     { id, kind, shape: 'circle', x, y, r }                    Kreis (x/y = Mitte)
 *     { id, kind, shape: 'rect', x, y, w, h }                   Rechteck, achsenparallel (x/y = Mitte)
 *     { id, kind, shape: 'poly', x, y, points: [[lx, ly], …], smooth: n }
 *                                    freie Form; Punkte relativ zu (x, y), n-mal geglättet (G.terrain.smooth)
 *   kind (Eigenschaften je Art in js/data/terrain.js):
 *     fest (blockiert auch Geschosse = Deckung): brazier (Kohlebecken), pillar (Basaltsäule), slab (Wandstück),
 *       anvil (Amboss), rock (Fels, Polygon, smooth 1), corner (gerundeter Eckblock der Bossarena)
 *     Graben (blockiert nur das Laufen, Geschosse fliegen darüber): lava (Lavagraben, Polygon, smooth 2)
 *   deco: { kind: 'forge', x, y, r } = Esse der Bossarena. Rand-Deko (Geröll, Brocken, Flechten) erzeugt der Maler selbst.
 *
 * Regeln: Kreis r 160 um start frei (auch von Lava); Durchgänge ≥ 180 px (Bossarena ≥ 240), auch zwischen Lava und
 * Fels/Wand/Außenkante; jede freie Fläche vom Start aus erreichbar; Lava ≥ 60 und ≤ 300 px breit, ≤ 4 Stücke und
 * ≤ 12 % der Fläche, keine tiefen U-Buchten; Hindernisse ≥ 120 px von der Außenkante (außer corner);
 * höchstens 24 Einträge je Raum.
 * Gleiches Format für spätere Bereiche (B2–B10): einfach neuen Schlüssel ergänzen.
 * ========================================================================== */
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  const glut = {
    // Grundfarben (Thema, Glut, Hintergrund). Glut bleibt Magenta mit rosa Kern – Orange gibt es nur in der Lava (Gefahr).
    palette: {
      floor: '#2e2330', slab: '#2a2030', wall: '#1f1820', vein: '#8a2a5e', core: '#e0a0c8',
      coal: '#160e16', coal2: '#221622', background: '#0b070b',
    },
    wall: { thickness: 56 }, // Felskante: so weit sieht die Kamera über den Rand (+ 24)
    light: { color: '#b8a8d0', alpha: [0.10, 0.16], hz: 1.2, flicker: 0.15 },
    glow: { coreAlpha: [0.50, 0.58], hz: 1.2 },
    particles: [
      { kind: 'ash', count: 26, colors: ['#4a3a48', '#5e5060'] },
      { kind: 'spark', count: 30, colors: ['#e8b4d4', '#b04a8a'] },
    ],
    tint: 'rgba(138, 42, 94, 0.08)',
    vignette: 0.62,
    // Raum-Look T2 Teil 2 (Werte art-director 17.12.2026, Farbton/Helligkeit nachgerechnet; Stilprobe B1, Weg A/B)
    look: {
      // Weg B: Steinplatten per Code (Voronoi, Abstand spacing px), Fugen, Kantenlicht/-schatten
      stone: {
        colors: ['#2a2030', '#30252f', '#382c36', '#433641'], joint: '#120d13', jointWidth: 3,
        light: '#5a4a58', shadow: '#0e090e', spacing: 120,
      },
      // Weg A: Bodenkachel als Bild (Herkunft assets/turm/HERKUNFT.md), im Code entsättigt (saturation), getönt (color: tint),
      // abgedunkelt (multiply: level); contrast = Deckkraft der Kontrast-Überlagerung (overlay)
      texture: { src: 'assets/turm/b1/boden.webp', tint: '#54445a', level: '#7a7a7a', contrast: 0.6 },
      // Lava (Graben): einzige orange Fläche; hellster Punkt Y ≤ 47 % (15 Punkte unter dem Warnrand), Farbton ≥ 24°
      lava: {
        core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8,
        hotAlpha: [0.80, 0.92], hz: 0.5, // Kern-Puls 0,5 Hz (+ Flimmern 0,7/1,1 Hz je ±4 %)
        glow: '#8a2a5e', glowAlpha: [0.16, 0.24], glowHz: 0.8, glowR: 80, // Bodenschein Magenta, nie Orange
      },
      // Hindernisse: Oberseite ≥ 15 Y-Punkte über dem Boden, Kantenring, dunkle Kontur, Schatten (Stilblatt 13)
      ob: {
        pillarTop: '#6c5c6a', pillarSide: '#4a3e4a', pillarEdge: '#8a7a88', brazierRim: '#6c5c6a',
        rockTop: '#685e6c', rockSide: '#463d4a', rockEdge: '#86798c',
        slabTop: '#5a4e5c', slabSide: '#3a3040', slabEdge: '#7a6c7c',
        anvil: '#6a6472', anvilEdge: '#8a8496', outline: '#0e090e', shadow: '#08040a',
      },
      brazierLight: { r: 260, alpha: 0.10 }, // Lichtinsel je Kohlebecken (rosa, Puls 1,2 Hz ±15 %)
      // Rand: Felsmasse außen (jag = Zacken, inset = so weit darf sie ins Feld), Deko nur im Randband
      edge: { mass: '#1c151d', massEdge: '#3e3340', boulder: '#3e3340', boulderEdge: '#54445a', jag: 40, inset: 6 },
      deco: {
        rubble: '#2c222c', boulder: '#3e3340', boulderEdge: '#54445a', ash: '#4a3a48', lichen: '#484a38',
        band: 200, fade: 420, density: 9,
      },
      mood: { fog: '#4a3a48', vignette: '#0b070b', shaft: '#b8a8d0', cool: '#3a2a6a' },
      rune: '#b0629a', runeAlpha: 0.4, // Bodenrunen (Leitform)
    },

    rooms: [
      // 1) Ring aus 8 Kohlebecken (Radius 420), Felsen als Deckung, eine Lavarinne bildet die Ostflanke.
      {
        id: 'kohlebeckenRing', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, -200, 60], [600, 300, 55], [0, -600, 65]],
        runes: [[0, 0], [-600, 200], [600, -250], [0, 600]],
        obstacles: [
          { id: 'becken-1', kind: 'brazier', shape: 'circle', x: 420, y: 0, r: 38 },
          { id: 'becken-2', kind: 'brazier', shape: 'circle', x: 297, y: 297, r: 38 },
          { id: 'becken-3', kind: 'brazier', shape: 'circle', x: 0, y: 420, r: 38 },
          { id: 'becken-4', kind: 'brazier', shape: 'circle', x: -297, y: 297, r: 38 },
          { id: 'becken-5', kind: 'brazier', shape: 'circle', x: -420, y: 0, r: 38 },
          { id: 'becken-6', kind: 'brazier', shape: 'circle', x: -297, y: -297, r: 38 },
          { id: 'becken-7', kind: 'brazier', shape: 'circle', x: 0, y: -420, r: 38 },
          { id: 'becken-8', kind: 'brazier', shape: 'circle', x: 297, y: -297, r: 38 },
          { id: 'becken-9', kind: 'brazier', shape: 'circle', x: -800, y: -400, r: 38 },
          { id: 'becken-10', kind: 'brazier', shape: 'circle', x: 760, y: 430, r: 38 },
          { id: 'fels-1', kind: 'rock', shape: 'poly', x: 540, y: -540, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-2', kind: 'rock', shape: 'poly', x: -650, y: 430, smooth: 1,
            points: [[-58, -10], [-40, -44], [-6, -60], [34, -50], [58, -18], [56, 22], [30, 52], [-14, 56], [-48, 34]] },
          { id: 'fels-3', kind: 'rock', shape: 'poly', x: -340, y: -565, smooth: 1,
            points: [[20, -48], [46, -20], [44, 24], [14, 50], [-26, 44], [-48, 16], [-42, -28], [-14, -50]] },
          { id: 'fels-4', kind: 'rock', shape: 'poly', x: 300, y: 560, smooth: 1,
            points: [[-38, -8], [-22, -34], [14, -38], [40, -12], [34, 24], [2, 38], [-30, 28]] },
          { id: 'lava-ost', kind: 'lava', shape: 'poly', x: 910, y: -150, smooth: 2,
            points: [[-65, -330], [45, -340], [85, -200], [90, -40], [75, 110], [50, 250], [-40, 330],
              [-95, 230], [-110, 60], [-105, -100], [-95, -240]] },
        ],
      },
      // 2) Zwei Plattenwände (Höhe 70) bilden drei Streifen (Mitte 450 px hoch), je 2 Durchgänge (260 px);
      //    in den Außenstreifen teilt je eine Lavarinne den Streifen in zwei Gassen (je ≈ 200 px).
      {
        id: 'plattenflure', purpose: 'choke', w: 2600, h: 1600, start: [0, 0],
        shafts: [[-700, 0, 60], [700, -100, 55], [900, 650, 65]],
        runes: [[0, 0], [-900, -545], [900, 545], [-900, 0]],
        obstacles: [
          // obere Wand (y = −260): Durchgänge bei x −620…−360 und 360…620
          { id: 'wand-n1', kind: 'slab', shape: 'rect', x: -850, y: -260, w: 460, h: 70 },
          { id: 'wand-n2', kind: 'slab', shape: 'rect', x: 0, y: -260, w: 720, h: 70 },
          { id: 'wand-n3', kind: 'slab', shape: 'rect', x: 850, y: -260, w: 460, h: 70 },
          // untere Wand (y = +260): Durchgänge bei x −300…−40 und 620…880
          { id: 'wand-s1', kind: 'slab', shape: 'rect', x: -690, y: 260, w: 780, h: 70 },
          { id: 'wand-s2', kind: 'slab', shape: 'rect', x: 290, y: 260, w: 660, h: 70 },
          { id: 'wand-s3', kind: 'slab', shape: 'rect', x: 980, y: 260, w: 200, h: 70 },
          // Lavarinnen (Mitte y = ±545), Felsen an den Enden der Außenstreifen
          { id: 'lava-nord', kind: 'lava', shape: 'poly', x: 0, y: -555, smooth: 2,
            points: [[-340, -42], [-200, -48], [0, -55], [200, -48], [340, -42], [352, 0],
              [340, 42], [200, 48], [0, 58], [-200, 48], [-340, 42], [-352, 0]] },
          { id: 'lava-sued', kind: 'lava', shape: 'poly', x: -250, y: 555, smooth: 2,
            points: [[-340, -42], [-200, -48], [0, -55], [200, -48], [340, -42], [352, 0],
              [340, 42], [200, 48], [0, 58], [-200, 48], [-340, 42], [-352, 0]] },
          { id: 'fels-1', kind: 'rock', shape: 'poly', x: -650, y: -545, smooth: 1,
            points: [[10, -58], [44, -40], [60, -6], [50, 34], [18, 58], [-22, 56], [-52, 30], [-56, -14], [-34, -48]] },
          { id: 'fels-2', kind: 'rock', shape: 'poly', x: 650, y: -545, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-3', kind: 'rock', shape: 'poly', x: 650, y: 545, smooth: 1,
            points: [[-58, -10], [-40, -44], [-6, -60], [34, -50], [58, -18], [56, 22], [30, 52], [-14, 56], [-48, 34]] },
          { id: 'fels-4', kind: 'rock', shape: 'poly', x: -900, y: 545, smooth: 1,
            points: [[20, -48], [46, -20], [44, 24], [14, 50], [-26, 44], [-48, 16], [-42, -28], [-14, -50]] },
        ],
      },
      // 3) Sechs Säulen im Sechseck (Radius 460) zum Umlaufen, dazu zwei Lavabecken außen (auch um sie lässt sich laufen).
      {
        id: 'saeulenhalle', purpose: 'circle', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-300, -250, 60], [350, 200, 55], [-200, 620, 65]],
        runes: [[0, 0], [-900, 600], [900, -500]],
        obstacles: [
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: 460, y: 0, r: 42 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: 230, y: 398, r: 42 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: -230, y: 398, r: 42 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: -460, y: 0, r: 42 },
          { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -230, y: -398, r: 42 },
          { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: 230, y: -398, r: 42 },
          { id: 'lava-west', kind: 'lava', shape: 'poly', x: -830, y: -320, smooth: 2,
            points: [[-140, -30], [-110, -80], [-50, -105], [30, -100], [100, -70], [140, -20],
              [120, 40], [60, 85], [-30, 100], [-100, 70]] },
          { id: 'lava-ost', kind: 'lava', shape: 'poly', x: 830, y: 300, smooth: 2,
            points: [[-130, -60], [-70, -100], [20, -110], [100, -80], [135, -20], [110, 50],
              [40, 100], [-50, 100], [-110, 60], [-140, 0]] },
          { id: 'fels-1', kind: 'rock', shape: 'poly', x: 700, y: -420, smooth: 1,
            points: [[10, -58], [44, -40], [60, -6], [50, 34], [18, 58], [-22, 56], [-52, 30], [-56, -14], [-34, -48]] },
          { id: 'fels-2', kind: 'rock', shape: 'poly', x: -700, y: 420, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-3', kind: 'rock', shape: 'poly', x: 0, y: 580, smooth: 1,
            points: [[-38, -8], [-22, -34], [14, -38], [40, -12], [34, 24], [2, 38], [-30, 28]] },
          { id: 'fels-4', kind: 'rock', shape: 'poly', x: 0, y: -580, smooth: 1,
            points: [[8, -38], [34, -22], [38, 14], [12, 40], [-24, 34], [-38, 2], [-28, -30]] },
        ],
      },
    ],

    // Runde Schmiede: 4 Eckblöcke (r 420) machen die Halle rund, Esse in der Mitte (Deko, begehbar), Lavarinne
    // (Mittellinie Radius 600, Breite ≈ 70) aus 4 Bögen mit 4 Lücken auf den Achsen (≈ 310 px), 4 Ambosse auf den Diagonalen.
    bossArena: {
      id: 'schmiede', purpose: 'circle', w: 2000, h: 2000, start: [0, 0], rim: 940,
      shafts: [[-400, -300, 60], [500, 200, 55], [600, -500, 60]],
      runes: [[0, -700], [0, 700], [-700, 0], [700, 0]],
      obstacles: [
        { id: 'ecke-so', kind: 'corner', shape: 'circle', x: 1000, y: 1000, r: 420 },
        { id: 'ecke-sw', kind: 'corner', shape: 'circle', x: -1000, y: 1000, r: 420 },
        { id: 'ecke-nw', kind: 'corner', shape: 'circle', x: -1000, y: -1000, r: 420 },
        { id: 'ecke-no', kind: 'corner', shape: 'circle', x: 1000, y: -1000, r: 420 },
        { id: 'amboss-so', kind: 'anvil', shape: 'rect', x: 184, y: 184, w: 90, h: 60 },
        { id: 'amboss-sw', kind: 'anvil', shape: 'rect', x: -184, y: 184, w: 90, h: 60 },
        { id: 'amboss-nw', kind: 'anvil', shape: 'rect', x: -184, y: -184, w: 90, h: 60 },
        { id: 'amboss-no', kind: 'anvil', shape: 'rect', x: 184, y: -184, w: 90, h: 60 },
        { id: 'lava-so', kind: 'lava', shape: 'poly', x: 424, y: 424, smooth: 2,
          points: [[156, -269], [183, -238], [120, -97], [25, 25], [-97, 120], [-238, 183], [-269, 156],
            [-259, 116], [-133, 60], [-25, -25], [60, -133], [116, -259]] },
        { id: 'lava-sw', kind: 'lava', shape: 'poly', x: -424, y: 424, smooth: 2,
          points: [[269, 156], [238, 183], [97, 120], [-25, 25], [-120, -97], [-183, -238], [-156, -269],
            [-116, -259], [-60, -133], [25, -25], [133, 60], [259, 116]] },
        { id: 'lava-nw', kind: 'lava', shape: 'poly', x: -424, y: -424, smooth: 2,
          points: [[-156, 269], [-183, 238], [-120, 97], [-25, -25], [97, -120], [238, -183], [269, -156],
            [259, -116], [133, -60], [25, 25], [-60, 133], [-116, 259]] },
        { id: 'lava-no', kind: 'lava', shape: 'poly', x: 424, y: -424, smooth: 2,
          points: [[-269, -156], [-238, -183], [-97, -120], [25, -25], [120, 97], [183, 238], [156, 269],
            [116, 259], [60, 133], [-25, 25], [-133, -60], [-259, -116]] },
      ],
      // Esse in der Mitte (flach, keine Kollision)
      deco: [{ kind: 'forge', x: 0, y: 0, r: 150 }],
    },
  };

  G.towerRooms = deepFreeze({ glut });
})();
