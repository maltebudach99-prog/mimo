// Aussehen und Steine der „Versunkenen Sonnenzitadelle“ (0.10 D3b) – nur Daten. Zeichnen: js/world/dungeonPainter.js,
// Anordnung aus dem Startwert: js/systems/dungeonProps.js. Kein Gold, kein Violett, kein Rot/Orange (Farbregeln docs/art-direction.md).
(() => {
  'use strict';
  const G = (window.G = window.G || {});

  G.dungeonLook = {
    order: ['mitte', 'tor', 'glocke', 'kristall', 'spiegel'], // Reihenfolge der Anteile je Kachel (Übergänge)
    blend: 3,        // Übergang zwischen zwei Bereichen: Kacheln je Seite (6 Kacheln gemischt)
    slab: 148,       // mittlere Größe der Bodenplatten in px
    warp: 9,         // Wölbung der Plattenkanten in px
    band: 42,        // Dicke der gemauerten Wandkante in px
    deep: '#0b0c13', // Mauerinneres
    joints: '#1f2230', // Mauerfugen hinter der Wandkante
    ink: '#0a0b10',  // Kontur
    sun: '#efe2c8',  // Sonnenscheiben (warmweiß, nie Gold)
    grainAlpha: 0.9, lightAlpha: 0.36, sunAlpha: 0.15,
    // Farben je Bereich. floor: base/hi/lo Platten, seam Fuge, edge helle Plattenkante, joint Bewuchs/Staub in den Fugen, crack Risse,
    // puddle Pfütze, light Lichtfleck (lightUp × so kräftig), mark Sonnenzeichen, tiles Mosaiksteine. wall: top Deckfläche, hi Oberkante, front Vorderseite,
    // spot Flecken (Grünspan, Reif …). stone: Steine und Säulen (fest), dark/hi dazu. wear: Anteile beschädigter Platten und Blöcke.
    wings: {
      tor: {
        floor: { base: '#433d30', hi: '#504937', lo: '#373227', seam: '#1d1a13', edge: '#756b51', joint: '#6b6349', crack: '#191610', puddle: '#2b383d', light: '#d8cba2', mark: '#a2967a', tiles: ['#6f7f86', '#57666c', '#8a8266'] },
        wall: { top: '#9a917c', hi: '#c6bfa9', front: '#6a5f46', spot: '#857858' },
        stone: { base: '#8d8160', hi: '#b8ab84', dark: '#5b523c' }, wear: 0.3,
      },
      glocke: {
        floor: { base: '#303b33', hi: '#3a473d', lo: '#27312a', seam: '#141b16', edge: '#5b7061', joint: '#6b8a3c', crack: '#111713', puddle: '#2b4a55', light: '#a8cdb4', lightUp: 1.4, mark: '#7f9a86', tiles: ['#4f8a78', '#3d6b60', '#6f8f7a'] },
        wall: { top: '#6f8266', hi: '#a3b894', front: '#47573f', spot: '#4f9a82' },
        stone: { base: '#66765c', hi: '#90a282', dark: '#414d3a' }, wear: 0.24,
      },
      kristall: {
        floor: { base: '#2d3f51', hi: '#374c61', lo: '#253544', seam: '#131d27', edge: '#5d7c96', joint: '#8fb4cc', crack: '#101922', puddle: '#2b566f', light: '#a9d8f6', lightUp: 1.4, mark: '#84a6c0', tiles: ['#6fa4c4', '#4c7c9a', '#a9cfe2'] },
        wall: { top: '#8ea8bd', hi: '#cfe2ef', front: '#587085', spot: '#b9d9ea' },
        stone: { base: '#6b8499', hi: '#9db8cb', dark: '#435768' }, wear: 0.2,
      },
      spiegel: {
        floor: { base: '#242a4d', hi: '#2d345c', lo: '#1d2240', seam: '#0d1024', edge: '#535d8d', joint: '#6d7696', crack: '#0b0e20', puddle: '#35527f', light: '#b9c4ee', lightUp: 1.4, mark: '#8289ad', tiles: ['#9aa3c0', '#6a7397', '#c3c9da'] },
        wall: { top: '#8d93aa', hi: '#cdd1df', front: '#575d76', spot: '#a9afc4' },
        stone: { base: '#70778f', hi: '#a3a9bd', dark: '#454b62' }, wear: 0.18,
      },
      mitte: {
        floor: { base: '#323746', hi: '#3c4254', lo: '#292e3b', seam: '#14171f', edge: '#626a82', joint: '#74804f', crack: '#11141b', puddle: '#2c4a66', light: '#f0ddb6', mark: '#a9a79f', tiles: ['#4f7fae', '#3a628c', '#8fa9bd'] },
        wall: { top: '#8c8f9d', hi: '#cbccd4', front: '#585b6c', spot: '#a3a5b0' },
        stone: { base: '#747889', hi: '#a5a8b6', dark: '#474b5a' }, wear: 0.24,
      },
    },
  };

  // Steine im Weg (fest, G.obstacles) und flacher Schmuck (ohne Kollision)
  G.dungeonProps = {
    body: 26,          // Körperhalbmesser, für den das Wegeraster frei bleibt (größter Raum-Gegner 24 px)
    minGap: 96,        // px zwischen zwei Steinen (Rand zu Rand): zwei große Gegner nebeneinander
    wallGap: 84,       // px zur Wand – oder bündig in der Ecke (corner)
    doorClear: 150,    // px um jede Türkachel frei
    centerClear: 120,  // px um die Raummitte frei (Start, Wiederbelebung, Sonnenzeichen)
    cornerChance: 0.7, // Anteil der Raumecken mit Geröllhaufen
    corner: { r: [44, 58], inset: 0.5 }, // Halbmesser, Mitte = Ecke + r × inset (bündig, kein Spalt)
    tries: 60,
    // Anzahl frei stehender Steine je kürzerer Raumseite (Kacheln); rooms geht vor; Arenen bleiben leer
    count: [{ max: 11, n: [2, 3] }, { max: 14, n: [4, 6] }, { max: 99, n: [6, 9] }],
    rooms: { eingang: [3, 4], heil: [0, 1], haendler: [0, 1], schatz: [0, 1], geheim: [0, 1], falle: [0, 0], boss: [0, 0], aurelith: [0, 0] },
    noCorner: { boss: true, aurelith: true },
    // solid: draw = Zeichnung in dungeonPainter.js; Kreis r oder Rechteck w × h (Trefferform); weight Anteil; first: so viele
    // davon zuerst (Erkennungszeichen des Flügels)
    wings: {
      tor: [{ draw: 'rock', r: 42, weight: 4 }, { draw: 'pillar', r: 34, weight: 3 }, { draw: 'statue', w: 120, h: 68, weight: 2 }, { draw: 'rubble', w: 104, h: 64, weight: 2 }],
      glocke: [{ draw: 'bell', w: 104, h: 80, weight: 3, first: 2 }, { draw: 'rock', r: 42, weight: 3 }, { draw: 'pillar', r: 34, weight: 2 }, { draw: 'rubble', w: 100, h: 62, weight: 1 }],
      kristall: [{ draw: 'crystal', r: 46, weight: 5, first: 1 }, { draw: 'rock', r: 40, weight: 2 }, { draw: 'pillar', r: 34, weight: 1 }],
      spiegel: [{ draw: 'mirror', w: 124, h: 60, weight: 3, first: 2 }, { draw: 'pillar', r: 34, weight: 2 }, { draw: 'rubble', w: 96, h: 62, weight: 2 }],
      mitte: [{ draw: 'pillar', r: 36, weight: 4 }, { draw: 'statue', w: 120, h: 68, weight: 2 }, { draw: 'rock', r: 40, weight: 2 }],
    },
    corners: { tor: 'rock', glocke: 'rock', kristall: 'crystal', spiegel: 'mirrorCorner', mitte: 'rock' },
    // flacher Schmuck: Stück je 100 Bodenkacheln; Gänge corridor × so dicht
    rim: 150,          // Randgeröll: alle so viele px Raumwand ein Häufchen flacher Brocken
    puddleClear: 150,  // Pfützen mindestens so weit von der Raummitte
    flat: {
      corridor: 0.6,
      tor: { pebbles: 5, puddle: 0.3, mosaic: 0.9 },
      glocke: { pebbles: 3, puddle: 1.5, mosaic: 0.5, moss: 2.2 },
      kristall: { pebbles: 2, puddle: 0.7, mosaic: 0.5, shards: 3.2 },
      spiegel: { pebbles: 2, puddle: 0.9, mosaic: 0.9, shards: 2.6 },
      mitte: { pebbles: 3.5, puddle: 0.9, mosaic: 1.4, moss: 0.6 },
    },
  };
})();
