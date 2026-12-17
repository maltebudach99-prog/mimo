/* =============================================================================
 * towerRooms.js – Raum-Daten des Turms je Bereich (nur Werte, keine Logik)
 *
 * G.towerRooms[bereichId] = {
 *   palette   Farben (Hex) für Boden, Wand, Adern, Deko, Hindernisse, Hintergrund
 *   floor     Plattenboden: slab = Kachelgröße (px), veinAlpha = [min, max] der Adern,
 *             veinHz = Pulsfrequenz, coreAlpha/coreSize = Glutkern in den Fugen
 *   wall      Wandkante: thickness = Wanddicke, rib = Rippenabstand, shadow = Schattenbreite
 *   light     Lichtstrahl von oben: color, alpha = [min, max], hz = Pulsen, flicker = Flackern
 *   glow      Leuchten der Glut: coreAlpha = [min, max], hz, groundAlpha = Lichtfleck am Boden
 *   particles Partikel-Vorlagen { kind, count, colors }
 *   tint      Farbstich über der Szene (rgba-Text), vignette = Stärke des Randdunkels (0–1)
 *   rooms     3 normale Raumvarianten (die Ebene wählt eine davon)
 *   bossArena Raum für Boss-Ebenen (gleiches Format wie ein Raum)
 *
 * Raum: { id, purpose ('cover' | 'choke' | 'circle'), w, h,
 *         shafts: [[x, y, winkelGrad], …]   Lichtstrahlen
 *         runes:  [[x, y], …]               Bodenrunen
 *         obstacles: [ … ] }
 *   Alle x/y sind relativ zur Raummitte (0,0 = Mitte; der Raum reicht von −w/2 … +w/2).
 *   Hindernis: { kind, shape: 'circle', x, y, r }  oder  { kind, shape: 'rect', x, y, w, h }
 *   (x/y = Mitte des Hindernisses, Rechteck achsenparallel).
 *   kind: brazier (Kohlebecken), pillar (Basaltsäule mit Rune), slab (Plattenwand-Stück),
 *         anvil (Amboss-Sockel), corner (gerundeter Eckblock der Bossarena).
 *
 * Regeln: Kreis r 160 um (0,0) frei; Durchgänge ≥ 180 px (Bossarena ≥ 240);
 * Hindernisse ≥ 120 px von der Außenkante (außer corner); höchstens 24 je Raum.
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
    palette: {
      floor: '#2a1f28', slab: '#241a22', joint: '#161016', wall: '#1b141c', wallTop: '#2c2230',
      rib: '#241a26', vein: '#8a2a5e', core: '#e0a0c8', smoke: '#4a3a48', rune: '#6e3a5e',
      socket: '#3a2c3c', edge: '#54445a', outline: '#0e090e', coal: '#160e16',
      anvil: '#3a3440', anvilEdge: '#5a5260', background: '#0b070b', pillarTop: '#3a2e3a',
    },
    floor: { slab: 96, veinAlpha: [0.35, 0.55], veinHz: 0.6, coreAlpha: 0.35, coreSize: 6 },
    wall: { thickness: 56, rib: 120, shadow: 70 },
    light: { color: '#e0a0c8', alpha: [0.06, 0.10], hz: 1.2, flicker: 0.15 },
    glow: { coreAlpha: [0.40, 0.58], hz: 1.2, groundAlpha: 0.22 },
    particles: [
      { kind: 'ash', count: 26, colors: ['#4a3a48', '#5e5060'] },
      { kind: 'spark', count: 30, colors: ['#e8b4d4', '#b04a8a'] },
    ],
    tint: 'rgba(138, 42, 94, 0.06)',
    vignette: 0.5,

    rooms: [
      // 1) Ring aus 8 Kohlebecken (Radius 420) + 4 äußere Hindernisse: Deckung gegen Fernkampf.
      {
        id: 'kohlebeckenRing', purpose: 'cover', w: 2400, h: 1600,
        shafts: [[-500, -200, 60], [600, 300, 55], [0, -600, 65]],
        runes: [[0, 0], [-600, 200], [650, -250], [0, 600]],
        obstacles: [
          { kind: 'brazier', shape: 'circle', x: 420, y: 0, r: 38 },
          { kind: 'brazier', shape: 'circle', x: 297, y: 297, r: 38 },
          { kind: 'brazier', shape: 'circle', x: 0, y: 420, r: 38 },
          { kind: 'brazier', shape: 'circle', x: -297, y: 297, r: 38 },
          { kind: 'brazier', shape: 'circle', x: -420, y: 0, r: 38 },
          { kind: 'brazier', shape: 'circle', x: -297, y: -297, r: 38 },
          { kind: 'brazier', shape: 'circle', x: 0, y: -420, r: 38 },
          { kind: 'brazier', shape: 'circle', x: 297, y: -297, r: 38 },
          { kind: 'brazier', shape: 'circle', x: -800, y: -400, r: 38 },
          { kind: 'brazier', shape: 'circle', x: 800, y: 400, r: 38 },
          { kind: 'pillar', shape: 'circle', x: 700, y: -450, r: 42 },
          { kind: 'pillar', shape: 'circle', x: -700, y: 450, r: 42 },
        ],
      },
      // 2) Zwei Plattenwände (Höhe 70) bilden drei Streifen (Mitte 450 px hoch), je 2 Durchgänge (260 px).
      {
        id: 'plattenflure', purpose: 'choke', w: 2600, h: 1600,
        shafts: [[-700, 0, 60], [700, -100, 55]],
        runes: [[0, 0], [-900, 545], [900, -545]],
        obstacles: [
          // obere Wand (y = −260): Durchgänge bei x −620…−360 und 360…620
          { kind: 'slab', shape: 'rect', x: -850, y: -260, w: 460, h: 70 },
          { kind: 'slab', shape: 'rect', x: 0, y: -260, w: 720, h: 70 },
          { kind: 'slab', shape: 'rect', x: 850, y: -260, w: 460, h: 70 },
          // untere Wand (y = +260): Durchgänge bei x −300…−40 und 620…880
          { kind: 'slab', shape: 'rect', x: -690, y: 260, w: 780, h: 70 },
          { kind: 'slab', shape: 'rect', x: 290, y: 260, w: 660, h: 70 },
          { kind: 'slab', shape: 'rect', x: 980, y: 260, w: 200, h: 70 },
          // Säulen in den Außenstreifen
          { kind: 'pillar', shape: 'circle', x: -500, y: -545, r: 40 },
          { kind: 'pillar', shape: 'circle', x: 500, y: -545, r: 40 },
          { kind: 'pillar', shape: 'circle', x: -500, y: 545, r: 40 },
          { kind: 'pillar', shape: 'circle', x: 500, y: 545, r: 40 },
        ],
      },
      // 3) Sechs Säulen im Sechseck (Radius 460, Abstand ≈ 460 px) zum Umlaufen.
      {
        id: 'saeulenhalle', purpose: 'circle', w: 2400, h: 1600,
        shafts: [[-300, -250, 60], [350, 200, 55], [0, 600, 65]],
        runes: [[0, 0], [-800, 500], [800, -500]],
        obstacles: [
          { kind: 'pillar', shape: 'circle', x: 460, y: 0, r: 42 },
          { kind: 'pillar', shape: 'circle', x: 230, y: 398, r: 42 },
          { kind: 'pillar', shape: 'circle', x: -230, y: 398, r: 42 },
          { kind: 'pillar', shape: 'circle', x: -460, y: 0, r: 42 },
          { kind: 'pillar', shape: 'circle', x: -230, y: -398, r: 42 },
          { kind: 'pillar', shape: 'circle', x: 230, y: -398, r: 42 },
        ],
      },
    ],

    // Runde Schmiede: 4 Eckblöcke (r 420) machen die Halle rund, 4 Amboss-Sockel bei ±420/±420.
    bossArena: {
      id: 'schmiede', purpose: 'circle', w: 2000, h: 2000,
      shafts: [[-400, -300, 60], [500, 200, 55]],
      runes: [[0, -700], [0, 700], [-700, 0], [700, 0]],
      obstacles: [
        { kind: 'corner', shape: 'circle', x: 1000, y: 1000, r: 420 },
        { kind: 'corner', shape: 'circle', x: -1000, y: 1000, r: 420 },
        { kind: 'corner', shape: 'circle', x: -1000, y: -1000, r: 420 },
        { kind: 'corner', shape: 'circle', x: 1000, y: -1000, r: 420 },
        { kind: 'anvil', shape: 'rect', x: 420, y: 420, w: 90, h: 60 },
        { kind: 'anvil', shape: 'rect', x: -420, y: 420, w: 90, h: 60 },
        { kind: 'anvil', shape: 'rect', x: -420, y: -420, w: 90, h: 60 },
        { kind: 'anvil', shape: 'rect', x: 420, y: -420, w: 90, h: 60 },
      ],
    },
  };

  G.towerRooms = deepFreeze({ glut });
})();
