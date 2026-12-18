/* =============================================================================
 * terrain.js – Gelände-Arten der Räume (0.6 T2 Teil 2; wiederverwendbar für die Dungeons ab 0.8)
 *
 * G.terrainKinds[kind] = { block }
 *   block 'solid'  = fest: blockiert Laufen, Geschosse und Sicht (Säule, Fels, Kohlebecken, Wandstück, Amboss, Eckblock)
 *         'trench' = Graben: blockiert nur Laufen (Spieler, Gegner, Verbündete, Beute im Flug); Geschosse und Sicht gehen
 *                    darüber (Lava, Wasser, Abgrund)
 *         'none'   = Deko: nur Optik, keine Kollision (Geröll, Moos, Risse, Esse-Grube, Portalring …) – kommt nie in G.obstacles
 * Markierungen (towerRooms `marks`) sind keine Gelände-Art: Flächen mit Kennung ohne Kollision; `becomes` nennt die Art,
 * in die T4 sie verwandeln kann (z. B. Gezeitenfläche → water, Spalte → chasm).
 *
 * G.terrain.smooth(points, n) – Chaikin-Glättung (n-mal, höchstens 3) für freie Formen (Polygon). Einzige Stelle, an der
 *   geglättet wird: Kollision (G.obstacles) und Zeichnung (roomPainter) nutzen dieselben Punkte – was man sieht, blockiert.
 *   points: [[x, y], …] (geschlossenes Polygon) → neues Array [[x, y], …]. Nur beim Raumaufbau/Ereignis, nie im Game Loop.
 * ========================================================================== */
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const kinds = {
    // fest
    pillar: { block: 'solid' },
    brazier: { block: 'solid' },
    rock: { block: 'solid' },
    slab: { block: 'solid' },
    anvil: { block: 'solid' },
    corner: { block: 'solid' },
    coil: { block: 'solid' },     // B4 Spulenturm
    lantern: { block: 'solid' },  // B5 Laterne
    root: { block: 'solid' },     // B3 Wurzelwall (Polygon)
    throne: { block: 'solid' },   // B5 Thron (auch B6 Eisthron)
    ice: { block: 'solid' },      // B6 Eisblock (Polygon, T2 Teil 4a)
    barrel: { block: 'solid' },   // B7 Fass (Kreis)
    pipe: { block: 'solid' },     // B7 Rohr (Rechteck)
    altar: { block: 'solid' },    // B8 Altar (Rechteck)
    console: { block: 'solid' },  // B9 Konsole/Pult (Rechteck, T2 Teil 4b)
    cog: { block: 'solid' },      // B9 Zahnradblock (Kreis)
    // Graben
    lava: { block: 'trench' },
    water: { block: 'trench' },   // B2 Wasserbecken/-graben
    chasm: { block: 'trench' },   // Abgrund (B3-Spalten, T4)
    // Deko (nur Szene)
    rubble: { block: 'none' },
    moss: { block: 'none' },
    crack: { block: 'none' },
    forge: { block: 'none' },
    portal: { block: 'none' },
    fall: { block: 'none' },
    ruin: { block: 'none' },
    runestone: { block: 'none' },
    scorch: { block: 'none' },
    moon: { block: 'none' },
  };
  for (const k of Object.keys(kinds)) Object.freeze(kinds[k]);
  G.terrainKinds = Object.freeze(kinds);

  const MAX_SMOOTH = 3;
  function smooth(points, n) {
    let pts = points;
    const times = Math.max(0, Math.min(MAX_SMOOTH, n | 0));
    for (let s = 0; s < times; s++) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
        out.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      pts = out;
    }
    return pts.map((p) => [p[0], p[1]]);
  }

  G.terrain = Object.freeze({ smooth, MAX_SMOOTH });
})();
