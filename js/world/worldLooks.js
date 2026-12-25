// Gemalte Böden, Ränder und Deko-Bilder der neu gestalteten Hauptwelten (0.7 WO1 Vulkanische Hölle, WO2 MIMO-Dimension).
// Steckbriefe: docs/welten-optik-0.7.md. Farben und Maße stehen im Thema der Welt (js/data/worlds.js: ground, rim, decorations.look),
// hier nur das Zeichnen. Alles wird beim Weltwechsel EINMAL vorgezeichnet (G.World.setTheme), im Kampf nur noch kopiert (drawImage).
// Feste Saat je Bild (kein Zufall je Bild), Böden nahtlos wiederholbar, Ränder liegen außerhalb des Spielfelds (keine Wirkung, kein Hindernis).
//
//   ground[paint](ctx, size, C)           nahtlose Bodenkachel size × size
//   rims[kind].strip(ctx, len, D, side, C) Randstreifen einer Seite ('top'|'bottom'|'left'|'right'), nahtlos entlang der Seite (Länge len)
//   rims[kind].corner(ctx, D, corner, C)   Eckstück D × D ('tl'|'tr'|'bl'|'br')
//   decor[look][kind] = { half, draw(ctx, s, v) }  Deko-Bild um (0, 0), v = Variante 0…1
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // ---------- Hilfen ----------
  function rng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(hex, a) {
    const c = rgb(hex);
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
  }
  function smooth(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  // Wertrauschen auf einem n × n-Gitter, in beide Richtungen nahtlos (Abfrage in Gitterkoordinaten), Werte 0…1
  function noise2(n, rnd) {
    const g = new Float32Array(n * n);
    for (let i = 0; i < g.length; i++) g[i] = rnd();
    return function (gx, gy) {
      let x0 = Math.floor(gx), y0 = Math.floor(gy);
      const fx = gx - x0, fy = gy - y0;
      x0 = ((x0 % n) + n) % n;
      y0 = ((y0 % n) + n) % n;
      const x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = g[y0 * n + x0], b = g[y0 * n + x1], c = g[y1 * n + x0], d = g[y1 * n + x1];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
  }

  // Platten (Voronoi) auf einer nahtlosen Fläche: je Gitterzelle ein Punkt, bei split zwei (kleinere Platten); jitter = Unruhe der Form
  function makePlates(size, cells, rnd, jitter, split) {
    const cs = size / cells, xs = [], ys = [], start = new Int32Array(cells * cells), count = new Int32Array(cells * cells);
    for (let cy = 0; cy < cells; cy++) {
      for (let cx = 0; cx < cells; cx++) {
        const c = cy * cells + cx;
        start[c] = xs.length;
        if (rnd() < split) { // zwei Punkte, je einer in einer Zellhälfte
          const horiz = rnd() < 0.5;
          for (let k = 0; k < 2; k++) {
            const a = (k + 0.5) / 2 + (rnd() - 0.5) * 0.3, b = 0.5 + (rnd() - 0.5) * jitter;
            xs.push((cx + (horiz ? a : b)) * cs);
            ys.push((cy + (horiz ? b : a)) * cs);
          }
          count[c] = 2;
        } else {
          xs.push((cx + 0.5 + (rnd() - 0.5) * jitter) * cs);
          ys.push((cy + 0.5 + (rnd() - 0.5) * jitter) * cs);
          count[c] = 1;
        }
      }
    }
    return { size, cells, cs, n: xs.length, x: Float32Array.from(xs), y: Float32Array.from(ys), start, count };
  }
  // Nächster und zweitnächster Plattenpunkt (Fläche wiederholt sich): e = Abstand zur Fuge (Mittelsenkrechte), dx/dy = Lage zum Mittelpunkt
  function nearest2(P, x, y, V) {
    const cs = P.cs, cells = P.cells, size = P.size;
    const cx = Math.min(cells - 1, (x / cs) | 0), cy = Math.min(cells - 1, (y / cs) | 0);
    let d1 = 1e18, d2 = 1e18, i1 = 0, i2 = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0;
    for (let oy = -1; oy <= 1; oy++) {
      let ny = cy + oy, sy = 0;
      if (ny < 0) { ny += cells; sy = -size; } else if (ny >= cells) { ny -= cells; sy = size; }
      for (let ox = -1; ox <= 1; ox++) {
        let nx = cx + ox, sx = 0;
        if (nx < 0) { nx += cells; sx = -size; } else if (nx >= cells) { nx -= cells; sx = size; }
        const c = ny * cells + nx;
        for (let k = P.start[c], end = k + P.count[c]; k < end; k++) {
          const px = P.x[k] + sx, py = P.y[k] + sy, dx = x - px, dy = y - py, d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; i2 = i1; x2 = x1; y2 = y1; d1 = d; i1 = k; x1 = px; y1 = py; }
          else if (d < d2) { d2 = d; i2 = k; x2 = px; y2 = py; }
        }
      }
    }
    const lx = x2 - x1, ly = y2 - y1;
    V.i1 = i1; V.i2 = i2;
    V.e = (d2 - d1) / (2 * Math.sqrt(lx * lx + ly * ly) || 1);
    V.d1 = Math.sqrt(d1) || 1;
    V.dx = x - x1; V.dy = y - y1;
  }
  function put(d, k, r, g, b) {
    d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
  }
  function polyPath(ctx, pts) {
    ctx.beginPath();
    for (let k = 0; k < pts.length; k += 2) ctx[k ? 'lineTo' : 'moveTo'](pts[k], pts[k + 1]);
    ctx.closePath();
  }
  // Unregelmäßiger Brocken: n Ecken um (x, y), Radius r · (1 ± rough)
  function blob(rnd, x, y, r, n, rough, stretch) {
    const pts = [], a0 = rnd() * TAU, sx = stretch || 1;
    for (let k = 0; k < n; k++) {
      const a = a0 + (TAU * (k + (rnd() - 0.5) * 0.5)) / n, rr = r * (1 - rough + rnd() * rough * 2);
      pts.push(x + Math.cos(a) * rr * sx, y + Math.sin(a) * rr);
    }
    return pts;
  }
  function shrink(pts, cx, cy, k, ox, oy) { // verkleinerte Kopie (Oberseite eines Felsens), leicht zum Licht (oben links) versetzt
    const out = [];
    for (let i = 0; i < pts.length; i += 2) out.push(cx + (pts[i] - cx) * k + ox, cy + (pts[i + 1] - cy) * k + oy);
    return out;
  }
  // Randstreifen: Kante zum Spielfeld bei w = 0, nach außen w > 0. Lage im Bild je Seite (u = entlang der Seite)
  function stripMap(side, len, D) {
    if (side === 'top') return { W: len, H: D, uw: (cx, cy) => [cx, D - cy], at: (u, w) => [u, D - w] };
    if (side === 'bottom') return { W: len, H: D, uw: (cx, cy) => [cx, cy], at: (u, w) => [u, w] };
    if (side === 'left') return { W: D, H: len, uw: (cx, cy) => [cy, D - cx], at: (u, w) => [D - w, u] };
    return { W: D, H: len, uw: (cx, cy) => [cy, cx], at: (u, w) => [w, u] };
  }
  // Eckstück: Spielfeldecke im Bild (Abstand zur Ecke = Abstand zum Spielfeld)
  function cornerPoint(corner, D) {
    return { tl: [D, D], tr: [0, D], bl: [D, 0], br: [0, 0] }[corner];
  }
  // Wellige Linie entlang der Seite: bei u = 0 und u = len genau base (Ecken schließen ohne Sprung an), dazwischen bis ±amp
  function wave(rnd, len, base, amp) {
    const ph = [rnd() * TAU, rnd() * TAU, rnd() * TAU], k = [1 + Math.floor(rnd() * 2), 3 + Math.floor(rnd() * 2), 6 + Math.floor(rnd() * 3)];
    return (u) => {
      const f = smooth(0, 90, Math.min(u, len - u));
      let s = 0;
      for (let i = 0; i < 3; i++) s += Math.sin((TAU * k[i] * u) / len + ph[i]) * (i === 0 ? 0.6 : i === 1 ? 0.3 : 0.1);
      return base + s * amp * f;
    };
  }
  const SIDE_SEED = { top: 11, right: 23, bottom: 37, left: 53, tl: 71, tr: 83, bl: 97, br: 109 };
  const RIM_U = 1024; // Länge eines Randstreifens (RIM_LEN in world.js): Maßstab der Rauschkoordinaten auch in den Ecken

  // Randstreifen pro Pixel: px(t, w, g, u) schreibt die Farbe eines Punkts nach t (w = Abstand zum Spielfeld, u = Lage entlang der Seite, g = u / len).
  // Rauschen in g mit ganzzahligen Perioden ist über u = 0 … len nahtlos, damit die Ecken ohne Naht anschließen.
  function paintStrip(ctx, M, len, px) {
    const img = ctx.createImageData(M.W, M.H), d = img.data, t = new Uint8ClampedArray(4);
    for (let cy = 0; cy < M.H; cy++) {
      for (let cx = 0; cx < M.W; cx++) {
        const [u, w] = M.uw(cx + 0.5, cy + 0.5);
        px(t, w, u / len, u);
        put(d, (cy * M.W + cx) * 4, t[0], t[1], t[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // Eckstück pro Pixel: führt beide Randstreifen über die Bogenlänge ab ihrer Kante weiter (gleiche Rauschkoordinaten, auch in der Richtung stetig:
  // Streifenanfang u = 0 → rückwärts, Streifenende u = len → vorwärts), um die Diagonale weich gemischt – ohne Naht und ohne Spiegelung.
  // px wie bei paintStrip (u = 0: Werte wie an den Streifenenden)
  function paintCorner(ctx, D, ox, oy, px) {
    const img = ctx.createImageData(D, D), d = img.data, t1 = new Uint8ClampedArray(4), t2 = new Uint8ClampedArray(4);
    const sh = ox === 0 ? 1 : -1, sv = oy === 0 ? 1 : -1, Q = Math.PI / 2;
    for (let cy = 0; cy < D; cy++) {
      for (let cx = 0; cx < D; cx++) {
        const px0 = Math.abs(cx + 0.5 - ox), py0 = Math.abs(cy + 0.5 - oy), w = Math.hypot(px0, py0), k = (cy * D + cx) * 4;
        const a = Math.atan2(px0, py0), b = smooth(0.35, 0.65, a / Q); // a = 0 an der Kante zum Streifen oben/unten, π/2 an der zum Streifen links/rechts
        if (b < 1) px(t1, w, (sh * a * w) / RIM_U, 0);
        if (b > 0) px(t2, w, (sv * (Q - a) * w) / RIM_U, 0);
        if (b <= 0) put(d, k, t1[0], t1[1], t1[2]);
        else if (b >= 1) put(d, k, t2[0], t2[1], t2[2]);
        else put(d, k, t1[0] + (t2[0] - t1[0]) * b, t1[1] + (t2[1] - t1[1]) * b, t1[2] + (t2[2] - t1[2]) * b);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // ======================= Vulkanische Hölle (WO1) =======================
  // Boden: große dunkle Basaltplatten (graubraun, kühl), dunkle Fugen, wenige gelblich glimmende Fugen-Gruppen; ruhige Abwechslung durch
  // Aschefelder und erstarrte Lava (dunkle Kruste mit fast erloschenen roten Fäden). Kein Orange als Fläche (Stilblatt 11.1, 15).
  function basalt(ctx, size, C) {
    const rnd = rng(4711), P = makePlates(size, 9, rnd, 0.62, 0.32);
    const lum = new Float32Array(P.n), crust = new Uint8Array(P.n);
    for (let i = 0; i < P.n; i++) {
      lum[i] = 0.9 + rnd() * 0.2;
      crust[i] = rnd() < 0.1 ? 1 : 0;
    }
    // Glutpunkte: nur die Fugen in ihrer Nähe glimmen und blenden nach außen aus (Fugen-Gruppen statt ganzer Plattenumrisse)
    const hot = [];
    for (let k = 0; k < C.hotSpots; k++) hot.push(rnd() * size, rnd() * size, C.hotRadius * (0.7 + rnd() * 0.6));
    const heat = (x, y) => {
      let best = 0;
      for (let k = 0; k < hot.length; k += 3) {
        let dx = Math.abs(x - hot[k]), dy = Math.abs(y - hot[k + 1]);
        if (dx > size / 2) dx = size - dx;
        if (dy > size / 2) dy = size - dy;
        const q = 1 - Math.sqrt(dx * dx + dy * dy) / hot[k + 2];
        if (q > best) best = q;
      }
      return Math.pow(best, 1.3);
    };
    const nAsh = noise2(6, rnd), nTex = noise2(48, rnd), nRope = noise2(24, rnd), nFine = noise2(160, rnd);
    const B = rgb(C.base), S = rgb(C.seam), A = rgb(C.ash), K = rgb(C.crust), KL = rgb(C.crustLine), GL = rgb(C.glow), GH = rgb(C.glowHalo);
    const img = ctx.createImageData(size, size), d = img.data, V = {};
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        nearest2(P, x + 0.5, y + 0.5, V);
        const i = V.i1, e = V.e, gx = (x / size), gy = (y / size);
        let r, g, b;
        if (crust[i]) { // erstarrte Lava: dunkle Kruste, feine fast erloschene Fäden
          r = K[0]; g = K[1]; b = K[2];
          const q = Math.abs(nRope(gx * 24, gy * 24) - 0.5);
          if (q < 0.04) { const k = (1 - q / 0.04) * 0.25; r += (KL[0] - r) * k; g += (KL[1] - g) * k; b += (KL[2] - b) * k; }
        } else {
          r = B[0] * lum[i]; g = B[1] * lum[i]; b = B[2] * lum[i];
          const ash = smooth(0.6, 0.78, nAsh(gx * 6, gy * 6)) * 0.6; // Aschefelder, weich über mehrere Platten
          r += (A[0] - r) * ash; g += (A[1] - g) * ash; b += (A[2] - b) * ash;
        }
        // Struktur: grobe und feine Körnung
        let f = 1 + (nTex(gx * 48, gy * 48) - 0.5) * 0.14 + (nFine(gx * 160, gy * 160) - 0.5) * 0.1;
        // Kante: oben links Licht, unten rechts Schatten (flache Platten mit weicher Fase)
        if (e < 7) {
          const k = (1 - e / 7) * (1 - e / 7);
          f += k * (-(V.dx + V.dy) * 0.7071 / V.d1) * 0.16;
        }
        r *= f; g *= f; b *= f;
        const h = e < 6 && !crust[i] ? heat(x, y) : 0;
        if (h > 0) { // Schein neben der glimmenden Fuge (gedämpft, dunkelrot)
          const k = (1 - e / 6) * (1 - e / 6) * 0.45 * h;
          r += (GH[0] - r) * k; g += (GH[1] - g) * k; b += (GH[2] - b) * k;
        }
        // Fuge (Kante zur Nachbarplatte): dunkel, nahe einem Glutpunkt dunkelrot, ganz nah gedämpft gelblich
        const s = smooth(0.35, 1.5 - h * 0.3, e); // schmal (≈ 1,5 px), damit unter vielen Gegnern kein Netz entsteht
        const t1 = smooth(0, 0.45, h), t2 = smooth(0.45, 1, h);
        const sr = S[0] + (GH[0] - S[0]) * t1 + (GL[0] - GH[0]) * t2, sg = S[1] + (GH[1] - S[1]) * t1 + (GL[1] - GH[1]) * t2, sb = S[2] + (GH[2] - S[2]) * t1 + (GL[2] - GH[2]) * t2;
        r = sr + (r - sr) * s; g = sg + (g - sg) * s; b = sb + (b - sb) * s;
        put(d, (y * size + x) * 4, r, g, b);
      }
    }
    ctx.putImageData(img, 0, 0);
    basaltCracks(ctx, size, rnd, C, hot);
  }

  // Glimmende Risse (0.7 WO1-Nachbesserung, Hitze auch ohne Rand): gewundene, schmale Linien, je Glutpunkt einer bis zwei, dazu freie.
  // Matt: Kern höchstens C.crack (≈ 35 % hell), zum Ende dunkelrot ausblendend – klar dunkler als jede Warnung. 9-fach gezeichnet = nahtlos
  function basaltCracks(ctx, size, rnd, C, hot) {
    const starts = [];
    for (let k = 0; k < hot.length; k += 3) for (let j = rnd() < 0.5 ? 1 : 2; j > 0; j--) starts.push(hot[k], hot[k + 1]);
    for (let k = 0; k < C.cracks; k++) starts.push(rnd() * size, rnd() * size);
    const HC = rgb(C.crack), EC = rgb(C.crackEnd), HA = rgb(C.glowHalo);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let k = 0; k < starts.length; k += 2) {
      const pts = [starts[k], starts[k + 1]], n = 6 + Math.floor(rnd() * 7);
      let a = rnd() * TAU;
      for (let i = 0; i < n; i++) {
        a += (rnd() - 0.5) * 1.1;
        const len = 7 + rnd() * 9, px = pts[pts.length - 2], py = pts[pts.length - 1];
        pts.push(px + Math.cos(a) * len, py + Math.sin(a) * len);
      }
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          for (let i = 2; i < pts.length; i += 2) {
            const t = i / (pts.length - 2), w = 1 - t * 0.6; // vorn heißer und breiter, hinten dunkel und dünn
            ctx.beginPath();
            ctx.moveTo(pts[i - 2] + ox, pts[i - 1] + oy);
            ctx.lineTo(pts[i] + ox, pts[i + 1] + oy);
            ctx.lineWidth = 4.2 * w;
            ctx.strokeStyle = 'rgba(' + HA[0] + ', ' + HA[1] + ', ' + HA[2] + ', ' + (0.42 * w).toFixed(3) + ')';
            ctx.stroke();
            ctx.lineWidth = 1.3 * w;
            ctx.strokeStyle = 'rgba(' + Math.round(HC[0] + (EC[0] - HC[0]) * t) + ', ' + Math.round(HC[1] + (EC[1] - HC[1]) * t) + ', ' + Math.round(HC[2] + (EC[2] - HC[2]) * t) + ', 0.9)';
            ctx.stroke();
          }
        }
      }
    }
    ctx.restore();
  }

  // Rand: Kante mit heller Lippe → Felsabbruch → Lavafluss (dunkelrot bis gelblich, matt, mit Krustenschollen) → schwarzer Fels, Krater, Rauch.
  // Lava ist Gelände (Helligkeit ≤ 47 %, Stilblatt 13), liegt nur außerhalb des Spielfelds.
  // Lippe als Höhenkante statt Rahmen: Licht von oben links, also oben/links hell, unten/rechts im Schatten
  const LIP_LIT = { top: 1, left: 1, tl: 1, tr: 0.5, bl: 0.5, right: 0, bottom: 0, br: 0 };
  function lavaLayers(C, side) {
    const L = rgb(C.lip), K = rgb(C.cliffDark), k = 0.25 + 0.45 * LIP_LIT[side];
    return { lip: [K[0] + (L[0] - K[0]) * k, K[1] + (L[1] - K[1]) * k, K[2] + (L[2] - K[2]) * k], cliff: rgb(C.cliff), cliffDark: rgb(C.cliffDark), floor: rgb(C.floor), lava: rgb(C.lava), mid: rgb(C.lavaMid), hot: rgb(C.lavaHot), crust: rgb(C.crust) };
  }
  // Farbe eines Randpunkts (w = Abstand zum Spielfeld); cliffW/l1/l2 = Felswand und Lavaufer an dieser Stelle, n1–n3 Rauschen
  function lavaPixel(d, k, Cl, w, cliffW, l1, l2, n1, n2, n3) {
    let r, g, b;
    if (w < 2.5) { r = Cl.lip[0]; g = Cl.lip[1]; b = Cl.lip[2]; } // Lippe der Spielfeldkante
    else if (w < cliffW) { // Felswand nach unten: dunkler werdend
      const t = (w - 2.5) / (cliffW - 2.5);
      r = Cl.cliff[0] + (Cl.cliffDark[0] - Cl.cliff[0]) * t; g = Cl.cliff[1] + (Cl.cliffDark[1] - Cl.cliff[1]) * t; b = Cl.cliff[2] + (Cl.cliffDark[2] - Cl.cliff[2]) * t;
      const f = 0.85 + n1 * 0.3; r *= f; g *= f; b *= f;
    } else if (w > l1 && w < l2) { // Lava
      const m = Math.min(w - l1, l2 - w), across = smooth(0, (l2 - l1) * 0.5, m);
      r = Cl.lava[0] + (Cl.mid[0] - Cl.lava[0]) * across; g = Cl.lava[1] + (Cl.mid[1] - Cl.lava[1]) * across; b = Cl.lava[2] + (Cl.mid[2] - Cl.lava[2]) * across;
      const vein = (1 - smooth(0, 0.036, Math.abs(n2 - 0.5))) * across * 0.8; // gelbliche Fließadern in der Mitte
      r += (Cl.hot[0] - r) * vein * 0.85; g += (Cl.hot[1] - g) * vein * 0.85; b += (Cl.hot[2] - b) * vein * 0.85;
      const sh = smooth(0.62, 0.68, n3); // Krustenschollen auf der Lava
      if (sh > 0) { const f = 0.8 + n1 * 0.3; r += (Cl.crust[0] * f - r) * sh; g += (Cl.crust[1] * f - g) * sh; b += (Cl.crust[2] * f - b) * sh; }
      if (m < 3.5) { const k2 = 1 - m / 3.5; r += (Cl.crust[0] * 0.6 - r) * k2; g += (Cl.crust[1] * 0.6 - g) * k2; b += (Cl.crust[2] * 0.6 - b) * k2; } // dunkle Kruste am Ufer
    } else { // Fels unten, nahe der Lava schwach angeglüht
      const f = 0.8 + n1 * 0.4;
      r = Cl.floor[0] * f; g = Cl.floor[1] * f; b = Cl.floor[2] * f;
      const near = Math.min(Math.abs(w - l1), Math.abs(w - l2));
      if (near < 12) { const k2 = (1 - near / 12) * (1 - near / 12) * 0.35; r += (Cl.lava[0] - r) * k2; g += (Cl.lava[1] - g) * k2; b += (Cl.lava[2] - b) * k2; }
    }
    put(d, k, r, g, b);
  }
  // Pixel-Zeichner für paintStrip/paintCorner; cw/a/b = Felswand und Lavaufer je u (Ecken: feste Werte = Streifenenden)
  function lavaPx(Cl, cw, a, b) {
    const nT = noise2(64, rng(301)), nV = noise2(40, rng(302)), nS = noise2(28, rng(303)); // gleiche Muster an allen Seiten und Ecken
    return (t, w, g, u) => lavaPixel(t, 0, Cl, w, cw(u), a(u), b(u), nT(g * 64, w / 16), nV(g * 40 + w / 90, w / 9), nS(g * 28, w / 24));
  }
  // Felsen, Spitzen, Rauch (Vektor) – nur dort, wo kein Lavafluss ist, nie über der Spielfeldkante
  function lavaRocks(ctx, rnd, C, list) {
    for (const [x, y, r, spire] of list) {
      const pts = spire ? blob(rnd, x, y, r, 5 + Math.floor(rnd() * 2), 0.45) : blob(rnd, x, y, r, 6 + Math.floor(rnd() * 3), 0.28);
      ctx.save();
      ctx.translate(4, 6); // Schatten nach unten rechts
      polyPath(ctx, pts);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fill();
      ctx.restore();
      polyPath(ctx, pts);
      ctx.fillStyle = C.rock;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = C.rockEdge;
      ctx.stroke();
      const top = shrink(pts, x, y, spire ? 0.42 : 0.62, -r * 0.12, -r * 0.14);
      polyPath(ctx, top);
      ctx.fillStyle = C.rockTop;
      ctx.fill();
      if (spire) { // Spitze: Grat von der Mitte zu den Ecken, ein fast erloschener Glutriss
        ctx.strokeStyle = rgba(C.rockEdge, 0.8);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let k = 0; k < pts.length; k += 2) { ctx.moveTo(top[k], top[k + 1]); ctx.lineTo(pts[k], pts[k + 1]); }
        ctx.stroke();
        ctx.strokeStyle = rgba(C.lavaMid, 0.55);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - r * 0.1, y + r * 0.1);
        ctx.lineTo(x + r * 0.15, y + r * 0.35);
        ctx.lineTo(x + r * 0.05, y + r * 0.6);
        ctx.stroke();
      }
    }
  }
  function smokePuffs(ctx, rnd, C, list) {
    for (const [x, y, r] of list) {
      for (let k = 0; k < 3; k++) {
        const px = x + (rnd() - 0.5) * r * 0.9, py = y + (rnd() - 0.5) * r * 0.6, pr = r * (0.55 + rnd() * 0.4);
        const grad = ctx.createRadialGradient(px, py, 0, px, py, pr);
        grad.addColorStop(0, rgba(C.smoke, 0.15));
        grad.addColorStop(1, rgba(C.smoke, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
      }
    }
  }
  const lavaRim = {
    strip(ctx, len, D, side, C) {
      const rnd = rng(SIDE_SEED[side] * 977), M = stripMap(side, len, D), Cl = lavaLayers(C, side);
      const cliffW = wave(rnd, len, C.cliffW, 5), l1 = wave(rnd, len, C.lava1, 16), l2 = wave(rnd, len, C.lava2, 30);
      paintStrip(ctx, M, len, lavaPx(Cl, cliffW, l1, l2));
      // Schwarzer Felsgürtel jenseits der Lava (große, sich überlappende Brocken, dazu Spitzen), einzelne Brocken unten vor der Lava.
      // Nicht nahe den Enden (dort schließt das Eckstück an), nie über der Spielfeldkante.
      const rocks = [], spires = [], puffs = [];
      for (let u = 36 + rnd() * 10; u < len - 40; u += 15 + rnd() * 14) {
        const r = 14 + rnd() * 16;
        if (u - r < 30 || u + r > len - 30) continue;
        const [x, y] = M.at(u, l2(u) + r * 0.8 + 4 + rnd() * Math.max(0, D - l2(u) - r * 1.6));
        rocks.push([x, y, r, false]);
        if (rnd() < 0.35) { const [sx, sy] = M.at(u + (rnd() - 0.5) * 10, Math.min(D - 10, l2(u) + 12 + rnd() * 40)); spires.push([sx, sy, 8 + rnd() * 8, true]); }
        if (rnd() < 0.1) { const [px, py] = M.at(u, l2(u) - 6); puffs.push([px, py, 28 + rnd() * 22]); }
      }
      for (let u = 80 + rnd() * 80; u < len - 80; u += 140 + rnd() * 160) { // Brocken auf dem schmalen Ufer unter der Kante
        const r = 7 + rnd() * 6;
        if (l1(u) - cliffW(u) > 2 * r + 8) { const [x, y] = M.at(u, cliffW(u) + r + 3); spires.push([x, y, r, rnd() < 0.5]); }
      }
      lavaRocks(ctx, rnd, C, rocks);
      lavaRocks(ctx, rnd, C, spires);
      smokePuffs(ctx, rnd, C, puffs);
    },
    corner(ctx, D, corner, C) {
      const rnd = rng(SIDE_SEED[corner] * 991), [ox, oy] = cornerPoint(corner, D), Cl = lavaLayers(C, corner);
      // Dieselben Adern und Krustenschollen wie im Streifen – eine glatte Kurve läse sich wie ein Warnring (art-director 24.12.2026)
      paintCorner(ctx, D, ox, oy, lavaPx(Cl, () => C.cliffW, () => C.lava1, () => C.lava2));
      // Krater auf der Diagonale jenseits der Lava: unregelmäßige schwarzbraune Mulde mit Wall aus Basaltbrocken, innen nur ein dunkelroter
      // Glutriss. Kein Kreis, kein heller Ring, keine rote Mitte – sonst wie eine Warnung oder ein Geschoss (art-director 24.12.2026).
      const dx = ox === 0 ? 1 : -1, dy = oy === 0 ? 1 : -1, cw = C.lava2 + 52, kx = ox + dx * cw * 0.7071, ky = oy + dy * cw * 0.7071, KR = C.crater;
      const pit = blob(rnd, kx, ky, KR, 13, 0.18, 1.45), wall = shrink(pit, kx, ky, 1.28, 0, 0);
      ctx.save();
      ctx.translate(3, 5);
      polyPath(ctx, wall);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fill();
      ctx.restore();
      polyPath(ctx, wall);
      ctx.fillStyle = C.rock;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = C.rockEdge;
      ctx.stroke();
      polyPath(ctx, pit);
      ctx.fillStyle = C.craterPit;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.save();
      polyPath(ctx, pit);
      ctx.clip();
      const ry = ky - KR * 0.22 * dy; // Riss quer durch die Mulde, nicht durch die Mitte
      ctx.strokeStyle = rgba(C.craterGlow, 0.55);
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kx - KR * 1.2, ry - KR * 0.12);
      ctx.lineTo(kx - KR * 0.4, ry + KR * 0.16);
      ctx.lineTo(kx + KR * 0.25, ry - KR * 0.06);
      ctx.lineTo(kx + KR * 1.2, ry + KR * 0.2);
      ctx.stroke();
      ctx.restore();
      const rocks = [];
      for (let i = 0; i < 16; i++) { // Randwall: Brocken rund um die Mulde, nie in der Lava, nicht an den Kanten zu den Randstreifen
        const a = (TAU * i) / 16 + rnd() * 0.3, r = 5 + rnd() * 7;
        const x = kx + Math.cos(a) * (KR * 1.3 * 1.45 + rnd() * 10), y = ky + Math.sin(a) * (KR * 1.3 + rnd() * 10);
        if (Math.hypot(x - ox, y - oy) < C.lava2 + r + 4) continue;
        if (Math.min(x, y, D - x, D - y) < r + 4) continue;
        rocks.push([x, y, r, rnd() < 0.3]);
      }
      lavaRocks(ctx, rnd, C, rocks);
      smokePuffs(ctx, rnd, C, [[kx, ky - 8, 40], [kx + 14, ky - 26, 30]]);
    },
  };

  // Deko im Spielfeld: klein, flach, matt, dunkler als jedes Hindernis; nichts wie Beute, Gegner oder Warnung (Steckbrief Vulkan)
  const basaltDecor = {
    lava: { // fast erstarrte Lavapfütze: dunkle Krustenschollen, dazwischen gedämpfte Glut, dunkle Kruste am Rand, kein heller Rand, kein Puls
      half: 40, // Bildhälfte: größte Pfütze reicht ≈ 39 px weit (R · 0,9 · 1,16 · 1,4)
      draw(ctx, s, v, C) {
        const rnd = rng(1000 + Math.floor(v * 97)), R = s * (0.85 + v * 0.35);
        const outer = blob(rnd, 0, 0, R * 0.9, 11, 0.16, 1.4); // flach (Höhe ≈ 70 % der Breite)
        polyPath(ctx, outer);
        ctx.fillStyle = C.crust;
        ctx.fill();
        const inner = shrink(outer, 0, 0, 0.78, 0, 0);
        polyPath(ctx, inner);
        ctx.fillStyle = C.lava;
        ctx.fill();
        ctx.save();
        polyPath(ctx, inner);
        ctx.clip();
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.7);
        grad.addColorStop(0, rgba(C.lavaHot, 0.12));
        grad.addColorStop(0.6, rgba(C.lavaMid, 0.25));
        grad.addColorStop(1, rgba(C.lavaMid, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(-R, -R, R * 2, R * 2);
        for (let k = 0; k < 9; k++) { // Schollen decken fast alles zu, dazwischen nur schmale Glut
          const a = (TAU * k) / 8 + rnd() * 0.5, rr = k === 8 ? 0 : R * (0.32 + rnd() * 0.3);
          const pl = blob(rnd, Math.cos(a) * rr * 1.2, Math.sin(a) * rr, R * (0.3 + rnd() * 0.1), 6, 0.22);
          polyPath(ctx, pl);
          ctx.fillStyle = k % 2 ? C.crust : C.crustTop;
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = rgba(C.rockEdge, 0.7);
          ctx.stroke();
        }
        ctx.restore();
        polyPath(ctx, outer);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = rgba(C.rockEdge, 0.85);
        ctx.stroke();
      },
    },
    rock: { // flache Basaltbrocken von oben, 1–3 Stück, matte Oberseite, dunkle Kontur, Schatten
      half: 30,
      draw(ctx, s, v, C) {
        const rnd = rng(2000 + Math.floor(v * 89)), n = 1 + Math.floor(v * 3);
        for (let k = 0; k < n; k++) {
          const r = s * (n === 1 ? 0.62 : 0.42) * (0.8 + rnd() * 0.4), x = n === 1 ? 0 : (rnd() - 0.5) * s * 0.9, y = n === 1 ? 0 : (rnd() - 0.5) * s * 0.6;
          lavaRocks(ctx, rnd, C, [[x, y, r, v > 0.6 && k === 0]]);
        }
      },
    },
    skull: { // matter Schädel halb in der Asche: Mensch, gehörnt, Bestie – matter als die Knochengegner
      half: 16,
      draw(ctx, s, v, C) {
        const kind = Math.floor(v * 3);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(1.5, 3, 8.5, 4, 0, 0, TAU);
        ctx.fill();
        if (kind === 1) { // Hörner
          ctx.strokeStyle = C.boneDark;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-4, -4); ctx.quadraticCurveTo(-10, -6, -11, -12);
          ctx.moveTo(4, -4); ctx.quadraticCurveTo(10, -6, 11, -12);
          ctx.stroke();
        }
        ctx.beginPath();
        if (kind === 2) ctx.ellipse(0, -1, 5, 7.5, 0, 0, TAU); // Bestie: länglich
        else ctx.arc(0, -1, 6, 0, TAU);
        ctx.fillStyle = C.bone;
        ctx.fill();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = rgba(C.rockEdge, 0.85);
        ctx.stroke();
        ctx.fillStyle = C.rockEdge;
        if (kind === 2) { ctx.fillRect(-3.5, -3, 2.2, 2.6); ctx.fillRect(1.3, -3, 2.2, 2.6); ctx.fillRect(-1.6, 3, 3.2, 1.4); }
        else { ctx.beginPath(); ctx.arc(-2.4, -1.4, 1.5, 0, TAU); ctx.arc(2.4, -1.4, 1.5, 0, TAU); ctx.fill(); ctx.fillRect(-0.6, 1.4, 1.2, 1.4); }
        const grad = ctx.createLinearGradient(0, 0, 0, 7); // halb in der Asche versunken
        grad.addColorStop(0, rgba(C.ash, 0));
        grad.addColorStop(0.5, rgba(C.ash, 0.85));
        grad.addColorStop(1, rgba(C.ash, 0.95));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 4.5, 9, 4.2, 0, 0, TAU);
        ctx.fill();
      },
    },
  };

  // ======================= MIMO-Dimension (WO2) =======================
  // Boden: fast schwarzviolette Platten (≈ 7 %), einzelne Glasplatten mit Blick ins All (Nebel, winzige matte Sterne), ringsum feine kühle Goldlinie;
  // Goldlinien sonst nur in einzelnen Fugen-Gruppen, blasse gebrochene Runenkreise ohne Füllung und ohne Puls. Farbenpracht nur am Rand.
  // Regenbogen nur 50–320° (Stilblatt 13), Gold kühler und blasser als Legendär.
  function star4(ctx, x, y, R, r, rot) { // Vierstern (Spitzen R, Taille r)
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = rot + (Math.PI * k) / 4 - Math.PI / 2, rr = k % 2 ? r : R;
      ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  // gebrochener Doppelkreis mit Strichen, in der Mitte nur ein Punkt – nur Linien. Groß (R ≥ 120) und ohne Vierstern, damit er nicht wie ein
  // Zauber- oder der Zeichenkreis der Geistfüchsin wirkt (art-director 24.12.2026); nie Gold
  function runeCircle(ctx, x, y, R, rot) {
    for (let q = 0; q < 4; q++) {
      const a = rot + (q * TAU) / 4;
      ctx.beginPath();
      ctx.arc(x, y, R, a + 0.2, a + TAU / 4 - 0.2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, R * 0.74, 0, TAU);
    for (let q = 0; q < 12; q++) {
      const a = rot + (q * TAU) / 12, c = Math.cos(a), s = Math.sin(a);
      ctx.moveTo(x + c * R * 0.79, y + s * R * 0.79);
      ctx.lineTo(x + c * R * (q % 3 ? 0.88 : 0.95), y + s * R * (q % 3 ? 0.88 : 0.95));
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, TAU);
    ctx.fill();
  }
  function hash01(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function voidTiles(ctx, size, C) {
    const rnd = rng(9137), P = makePlates(size, 8, rnd, 0.55, 0.3);
    const lum = new Float32Array(P.n), glass = new Uint8Array(P.n);
    for (let i = 0; i < P.n; i++) {
      lum[i] = 0.9 + rnd() * 0.2;
      glass[i] = rnd() < C.glassShare ? 1 : 0;
    }
    const spots = []; // Goldpunkte: nur Fugen in ihrer Nähe tragen eine Goldlinie (wie Leiterbahnen), nach außen ausblendend
    for (let k = 0; k < C.goldSpots; k++) spots.push(rnd() * size, rnd() * size, C.goldRadius * (0.7 + rnd() * 0.6));
    const gold = (x, y) => {
      let best = 0;
      for (let k = 0; k < spots.length; k += 3) {
        let dx = Math.abs(x - spots[k]), dy = Math.abs(y - spots[k + 1]);
        if (dx > size / 2) dx = size - dx;
        if (dy > size / 2) dy = size - dy;
        const q = 1 - Math.sqrt(dx * dx + dy * dy) / spots[k + 2];
        if (q > best) best = q;
      }
      return smooth(0, 0.5, best);
    };
    const nA = noise2(10, rnd), nB = noise2(22, rnd), nTex = noise2(48, rnd), nFine = noise2(160, rnd);
    const B = rgb(C.base), S = rgb(C.seam), GL = rgb(C.glass), NA = rgb(C.nebulaA), NB = rgb(C.nebulaB), ST = rgb(C.star), GO = rgb(C.gold);
    const img = ctx.createImageData(size, size), d = img.data, V = {};
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        nearest2(P, x + 0.5, y + 0.5, V);
        const i = V.i1, e = V.e, gx = x / size, gy = y / size;
        let r, g, b;
        if (glass[i]) { // Glasplatte: dunkles Blauviolett mit Nebel und winzigen, matten Sternen (nichts wie Aufhebbares)
          r = GL[0]; g = GL[1]; b = GL[2];
          const ka = smooth(0.45, 0.85, nA(gx * 10, gy * 10)) * 0.85, kb = smooth(0.5, 0.9, nB(gx * 22, gy * 22)) * 0.7;
          r += (NA[0] - r) * ka; g += (NA[1] - g) * ka; b += (NA[2] - b) * ka;
          r += (NB[0] - r) * kb; g += (NB[1] - g) * kb; b += (NB[2] - b) * kb;
          const h = hash01(x, y);
          if (h < 0.006) { const k = 0.35 + hash01(y, x) * 0.4; r += (ST[0] - r) * k; g += (ST[1] - g) * k; b += (ST[2] - b) * k; }
          if (e < 6) { const k = (1 - e / 6) * (1 - e / 6) * (-(V.dx + V.dy) * 0.7071 / V.d1); if (k > 0) { r += (ST[0] - r) * k * 0.22; g += (ST[1] - g) * k * 0.22; b += (ST[2] - b) * k * 0.22; } } // Lichtkante oben links
        } else {
          r = B[0] * lum[i]; g = B[1] * lum[i]; b = B[2] * lum[i];
          let f = 1 + (nTex(gx * 48, gy * 48) - 0.5) * 0.12 + (nFine(gx * 160, gy * 160) - 0.5) * 0.08;
          if (e < 7) { const k = (1 - e / 7) * (1 - e / 7); f += k * (-(V.dx + V.dy) * 0.7071 / V.d1) * 0.18; }
          r *= f; g *= f; b *= f;
        }
        // Fuge: dunkel; Glasplatten ringsum, sonst nur nahe einem Goldpunkt mit feiner kühler Goldlinie
        const go = glass[i] || glass[V.i2] ? C.glassFrame : gold(x, y) * 0.7;
        const s = smooth(0.35, 1.4, e);
        const sr = S[0] + (GO[0] - S[0]) * go, sg = S[1] + (GO[1] - S[1]) * go, sb = S[2] + (GO[2] - S[2]) * go;
        r = sr + (r - sr) * s; g = sg + (g - sg) * s; b = sb + (b - sb) * s;
        put(d, (y * size + x) * 4, r, g, b);
      }
    }
    ctx.putImageData(img, 0, 0);
    // blasse Runenkreise (nur Linien, kleiner Kontrast), über die Kachelkante hinweg nahtlos
    ctx.strokeStyle = ctx.fillStyle = rgba(C.rune, C.runeAlpha);
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    for (let k = 0; k < C.runes; k++) {
      const x = rnd() * size, y = rnd() * size, R = 120 + rnd() * 30, rot = rnd() * TAU;
      for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) runeCircle(ctx, x + ox, y + oy, R, rot);
    }
  }

  function shade(hex, k) { // k > 0 heller (zu Weiß), k < 0 dunkler (zu Schwarz)
    const c = rgb(hex), t = k > 0 ? 255 : 0, a = Math.abs(k);
    return `rgb(${Math.round(c[0] + (t - c[0]) * a)}, ${Math.round(c[1] + (t - c[1]) * a)}, ${Math.round(c[2] + (t - c[2]) * a)})`;
  }
  // Kristalle nur Cyan, Blau, Violett, Magenta (Regenbogen 50–320°: kein Rot/Orange, kein Legendär-Bernstein)
  const VOID_HUES = [185, 200, 265, 285, 300];
  const hsl = (h, s, l, a) => (a === undefined ? `hsl(${h}, ${s}%, ${l}%)` : `hsla(${h}, ${s}%, ${l}%, ${a})`);
  // Kristallsplitter von oben: Raute von der Basis (x, y) in Richtung a, Verlauf im Farbton zur Spitze (höchstens 310°: Pink nahe 330° wirkt rot; Kanten über Gold bleiben unter 320°),
  // Lichtfacette oben links. vivid: am Rand kräftig (1), im Feld matt (0, nicht wie ein Edelstein-Drop)
  function shard(ctx, x, y, a, len, wd, h, edge, vivid) {
    const c = Math.cos(a), s = Math.sin(a), tx = x + c * len, ty = y + s * len, nx = -s * wd, ny = c * wd, mx = x + c * len * 0.35, my = y + s * len * 0.35;
    const h1 = Math.min(310, h), h2 = Math.min(310, h + 24), grad = ctx.createLinearGradient(x, y, tx, ty);
    grad.addColorStop(0, hsl(h1, vivid ? 50 : 36, vivid ? 30 : 24));
    grad.addColorStop(1, hsl(h2, vivid ? 58 : 43, vivid ? 54 : 44));
    ctx.beginPath();
    ctx.moveTo(x - c * wd * 0.5, y - s * wd * 0.5);
    ctx.lineTo(mx + nx, my + ny);
    ctx.lineTo(tx, ty);
    ctx.lineTo(mx - nx, my - ny);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = edge;
    ctx.stroke();
    const lit = nx + ny < 0 ? 1 : -1; // die Hälfte, deren Seite nach oben links zeigt
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(mx + nx * lit, my + ny * lit);
    ctx.lineTo(tx, ty);
    ctx.closePath();
    ctx.fillStyle = hsl(h2, vivid ? 62 : 48, 62, vivid ? 0.45 : 0.28);
    ctx.fill();
  }

  // Rand: Plattformkante mit kühler Goldlippe → Seitenwand → Abbruch ins All (Nebel, Sterne), zwei Energieströme (Cyan, Magenta), schwebende
  // Steininseln mit Kristallen und einzelnen Goldringen, Trümmer; an den Ecken ein Portal. Alles außerhalb des Spielfelds, nichts pulsiert.
  function voidLayers(C, side) {
    const L = rgb(C.lip), K = rgb(C.cliffDark), k = 0.3 + 0.55 * LIP_LIT[side];
    return { lip: [K[0] + (L[0] - K[0]) * k, K[1] + (L[1] - K[1]) * k, K[2] + (L[2] - K[2]) * k], cliff: rgb(C.cliff), cliffDark: K, space: rgb(C.space),
      nA: rgb(C.nebulaA), nB: rgb(C.nebulaB), sA: rgb(C.streamA), sB: rgb(C.streamB) };
  }
  // Pixel-Zeichner für paintStrip/paintCorner; cw = Seitenwand, s1/s2 = Mittellinie der Ströme je u (Ecken: feste Werte)
  function voidPx(Cl, cw, s1, s2) {
    const nT = noise2(64, rng(401)), nA = noise2(20, rng(402)), nB = noise2(36, rng(403)), nI = noise2(12, rng(404)), nF = noise2(60, rng(405)), nW = noise2(10, rng(406));
    return (t, w, g, u) => {
      const c = cw(u);
      let r, gg, b;
      if (w < 2.5) { r = Cl.lip[0]; gg = Cl.lip[1]; b = Cl.lip[2]; } // Goldlippe der Plattform (Höhenkante: oben/links heller)
      else if (w < c) { // Seitenwand der Plattform
        const q = (w - 2.5) / (c - 2.5), f = 0.85 + nT(g * 64, w / 16) * 0.3;
        r = (Cl.cliff[0] + (Cl.cliffDark[0] - Cl.cliff[0]) * q) * f; gg = (Cl.cliff[1] + (Cl.cliffDark[1] - Cl.cliff[1]) * q) * f; b = (Cl.cliff[2] + (Cl.cliffDark[2] - Cl.cliff[2]) * q) * f;
      } else { // All: fast schwarz, Nebel erst ein Stück unter der Kante
        r = Cl.space[0]; gg = Cl.space[1]; b = Cl.space[2];
        const fade = smooth(c, c + 26, w);
        // zwei Oktaven gegen blockige Flecken; weiche Schwellen, damit der Nebel wie Wolken und nicht wie Tarnmuster wirkt
        const fa = nA(g * 20 + w / 140, w / 22) * 0.68 + nF(g * 60, w / 9) * 0.32, fb = nB(g * 36 - w / 160, w / 30) * 0.68 + nF(g * 60 + 30, w / 11 + 20) * 0.32;
        const ka = smooth(0.42, 0.9, fa) * 0.6 * fade, kb = smooth(0.48, 0.92, fb) * 0.5 * fade;
        r += (Cl.nA[0] - r) * ka; gg += (Cl.nA[1] - gg) * ka; b += (Cl.nA[2] - b) * ka;
        r += (Cl.nB[0] - r) * kb; gg += (Cl.nB[1] - gg) * kb; b += (Cl.nB[2] - b) * kb;
        // Energieströme: breites weiches Band mit hellerem Kern, sanft geschwungen, entlang der Seite ein- und ausblendend
        for (let s = 0; s < 2; s++) {
          const mid = (s ? s2(u) : s1(u)) + (nW(g * 10, s ? 6.5 : 2.5) - 0.5) * 16, dist = Math.abs(w - mid);
          const on = smooth(0.34, 0.58, nI(g * 12, s ? 8.5 : 3.5));
          if (on <= 0 || dist > 27) continue;
          const k = Math.min(1, (1 - smooth(0, 6.2, dist)) * 0.6 + (1 - smooth(2.5, 27, dist)) * 0.5) * on, S = s ? Cl.sB : Cl.sA;
          r += (S[0] - r) * k; gg += (S[1] - gg) * k; b += (S[2] - b) * k;
        }
      }
      t[0] = r; t[1] = gg; t[2] = b;
    };
  }
  function voidStars(ctx, rnd, C, W, H, wAt, minW) { // winzige Sterne im All (1–2 px, matt)
    const n = Math.round((W * H) / 240);
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * H, big = rnd() < 0.08, a = 0.3 + rnd() * (big ? 0.45 : 0.35);
      if (wAt(x, y) < minW) continue;
      ctx.fillStyle = rgba(C.star, a);
      ctx.fillRect(Math.floor(x), Math.floor(y), big ? 2 : 1, big ? 2 : 1);
    }
  }
  function floatShadow(ctx, pts, ox, oy, a) {
    ctx.save();
    ctx.translate(ox, oy);
    polyPath(ctx, pts);
    ctx.fillStyle = `rgba(0, 0, 0, ${a})`;
    ctx.fill();
    ctx.restore();
  }
  function island(ctx, rnd, x, y, r, C, ring) { // schwebende Steininsel (Schatten weit unten rechts) mit Kristallen, manchmal ein Goldring
    const pts = blob(rnd, x, y, r, 7 + Math.floor(rnd() * 3), 0.24, 1.15);
    floatShadow(ctx, pts, 7, 12, 0.5);
    polyPath(ctx, pts);
    ctx.fillStyle = C.stone;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.stoneEdge;
    ctx.stroke();
    polyPath(ctx, shrink(pts, x, y, 0.72, -r * 0.1, -r * 0.12));
    ctx.fillStyle = C.stoneTop;
    ctx.fill();
    // Goldring vor den Kristallen: deren dunkle Kontur trennt Gold und Magenta (gemischt ergäbe das ein rötliches Pink)
    if (ring) {
      const rot = (rnd() - 0.5) * 0.8, ba = rnd() * TAU;
      ctx.strokeStyle = rgba(C.gold, 0.7);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.75, r * 0.5, rot, 0, TAU);
      ctx.stroke();
      const ex = Math.cos(ba) * r * 1.75, ey = Math.sin(ba) * r * 0.5;
      ctx.fillStyle = rgba(C.gold, 0.8);
      ctx.beginPath();
      ctx.arc(x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot), 2.6, 0, TAU);
      ctx.fill();
    }
    const n = 2 + Math.floor(rnd() * 3), h = VOID_HUES[Math.floor(rnd() * VOID_HUES.length)];
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 2.2, len = r * (0.55 + rnd() * 0.45);
      shard(ctx, x - r * 0.1 + (rnd() - 0.5) * r * 0.6, y - r * 0.12 + (rnd() - 0.5) * r * 0.4, a, len, r * (0.16 + rnd() * 0.08), h, C.stoneEdge, 1);
    }
  }
  function debris(ctx, rnd, x, y, r, C) {
    const pts = blob(rnd, x, y, r, 5, 0.3);
    floatShadow(ctx, pts, 3, 6, 0.45);
    polyPath(ctx, pts);
    ctx.fillStyle = C.stone;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.stoneEdge;
    ctx.stroke();
  }
  function portal(ctx, x, y, R, C) { // von oben: Steinring mit kühlem Goldrand und vier Schlusssteinen, innen ein Wirbel (Violett, Blau), dunkle Mitte
    ctx.beginPath();
    ctx.arc(x + 5, y + 9, R, 0, TAU);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, R * 0.74, 0, TAU);
    ctx.fillStyle = C.portal;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = rgba(k % 2 ? C.portalB : C.portalA, 0.9);
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const q = i / 24, a = (k * TAU) / 3 + q * 4.2, rr = R * 0.72 * (1 - q * 0.85);
        ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, y, R, 0, TAU);
    ctx.arc(x, y, R * 0.74, 0, TAU, true);
    ctx.fillStyle = C.stone;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.stoneEdge;
    for (const rr of [R, R * 0.74]) { ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = rgba(C.gold, 0.6);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, R * 0.87, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      ctx.save();
      ctx.translate(x + Math.cos(a) * R * 0.87, y + Math.sin(a) * R * 0.87);
      ctx.rotate(a);
      ctx.fillStyle = C.stoneTop;
      ctx.fillRect(-4, -5, 8, 10);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = C.stoneEdge;
      ctx.strokeRect(-4, -5, 8, 10);
      ctx.restore();
    }
  }
  const voidRim = {
    strip(ctx, len, D, side, C) {
      const rnd = rng(SIDE_SEED[side] * 613), M = stripMap(side, len, D), Cl = voidLayers(C, side);
      const s1 = wave(rnd, len, C.stream1, 12), s2 = wave(rnd, len, C.stream2, 20);
      paintStrip(ctx, M, len, voidPx(Cl, () => C.cliffW, s1, s2));
      voidStars(ctx, rnd, C, M.W, M.H, (x, y) => M.uw(x, y)[1], C.cliffW + 4);
      // Trümmer und schwebende Inseln jenseits des ersten Stroms; nicht nahe den Enden (dort schließt das Eckstück an)
      for (let i = 0; i < 10; i++) {
        const [x, y] = M.at(40 + rnd() * (len - 80), C.cliffW + 18 + rnd() * (D - C.cliffW - 30));
        debris(ctx, rnd, x, y, 3 + rnd() * 4, C);
      }
      for (let u = 76 + rnd() * 70; u < len - 76; u += 140 + rnd() * 150) { // Ring bis 1,75 r: bleibt ≥ 10 px vor dem Streifenende
        const r = 17 + rnd() * 17, [x, y] = M.at(u, C.stream1 + 18 + r + rnd() * Math.max(0, D - C.stream1 - 28 - 2 * r));
        island(ctx, rnd, x, y, r, C, rnd() < 0.3);
      }
    },
    corner(ctx, D, corner, C) {
      const rnd = rng(SIDE_SEED[corner] * 619), [ox, oy] = cornerPoint(corner, D), Cl = voidLayers(C, corner);
      paintCorner(ctx, D, ox, oy, voidPx(Cl, () => C.cliffW, () => C.stream1, () => C.stream2));
      voidStars(ctx, rnd, C, D, D, (x, y) => Math.hypot(x - ox, y - oy), C.cliffW + 4);
      const dx = ox === 0 ? 1 : -1, dy = oy === 0 ? 1 : -1, pw = C.portalAt * 0.7071;
      portal(ctx, ox + dx * pw, oy + dy * pw, C.portalR, C);
    },
  };

  // Deko im Spielfeld: flach, matt, dunkel; nichts wie Beute (kein Goldrand, kein Funkeln), Kristalle nur 50–320° (Steckbrief MIMO)
  const voidDecor = {
    star: { // blasser Vierstern als Einlage im Boden
      half: 22,
      draw(ctx, s, v, C) {
        const R = s * (0.6 + v * 0.25), rot = (v - 0.5) * 0.5;
        star4(ctx, 0, 0, R, R * 0.3, rot);
        ctx.fillStyle = C.glass;
        ctx.fill();
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(C.gold, 0.42);
        ctx.stroke();
        star4(ctx, 0, 0, R * 0.5, R * 0.15, rot);
        ctx.fillStyle = C.glassTop;
        ctx.fill();
      },
    },
    rainbowCrystal: { // halb versunkene Kristallgruppe: dunkle Fassung im Boden, drei Splitter mit Farbverlauf Cyan → Blau (190–245°; Violett
      // bleibt dem Rand, damit die Mitte nicht wie das Schattenreich wirkt – art-director 24.12.2026)
      half: 26,
      draw(ctx, s, v, C) {
        const rnd = rng(3000 + Math.floor(v * 97)), h0 = 190 + v * 25;
        ctx.beginPath();
        ctx.ellipse(0, 3, s * 0.62, s * 0.42, 0, 0, TAU);
        ctx.fillStyle = C.socket;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = C.socketEdge;
        ctx.stroke();
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k - 1) * 0.75 + (rnd() - 0.5) * 0.3, len = s * (0.55 + rnd() * 0.25) * (k === 1 ? 1.15 : 0.85);
          shard(ctx, (k - 1) * s * 0.2, 4, a, len, s * 0.17, Math.round(h0 + k * 12), C.socketEdge, 0);
        }
      },
    },
    planet: { // kleiner matter Planet mit dünnem, blassem Ring und Schatten
      half: 20,
      draw(ctx, s, v, C) {
        const r = s * (0.28 + v * 0.08), col = [C.planetA, C.planetB, C.planetC][Math.floor(v * 3) % 3], rot = -0.35;
        ctx.beginPath();
        ctx.ellipse(3, 6, r * 1.1, r * 0.5, 0, 0, TAU);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fill();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = rgba(C.gold, 0.45);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.75, r * 0.48, rot, Math.PI, TAU); // hinterer Ringbogen
        ctx.stroke();
        const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
        grad.addColorStop(0, shade(col, 0.22));
        grad.addColorStop(0.7, col);
        grad.addColorStop(1, shade(col, -0.45));
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = C.socketEdge;
        ctx.stroke();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = rgba(C.gold, 0.45);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.75, r * 0.48, rot, 0, Math.PI); // vorderer Ringbogen
        ctx.stroke();
      },
    },
  };

  // ---------- Boss-Arena der Hauptwelt (0.7 WB0, js/systems/bossArena.js): Gelände nur im Bosskampf ----------
  // { pad, draw(ctx, x, y, r, C, rnd) }: r = Kollisionsradius (Kreis), gezeichnete Form bleibt nah daran (Wirkfläche = sichtbare Fläche);
  // Farben C aus G.bossData.defs[boss].arena.colors. Matt, Schatten unten rechts, Licht oben links, dunkle Kontur (hebt sich von jedem Boden ab).
  const arena = {
    // Findling: unregelmäßiger, flacher Fels (Farben stone, stoneTop, edge, shadow)
    boulder: {
      pad: 14,
      draw(ctx, x, y, r, C, rnd) {
        const pts = blob(rnd, x, y, r, 11, 0.08, 1);
        ctx.fillStyle = rgba(C.shadow, 0.45);
        polyPath(ctx, shrink(pts, x, y, 1, 5, 7));
        ctx.fill();
        polyPath(ctx, pts);
        ctx.fillStyle = C.stone;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = C.edge;
        ctx.stroke();
        polyPath(ctx, shrink(pts, x, y, 0.72, -r * 0.1, -r * 0.12));
        ctx.fillStyle = C.stoneTop;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = rgba(C.edge, 0.6);
        ctx.beginPath();
        const a = rnd() * TAU;
        ctx.moveTo(x + Math.cos(a) * r * 0.15, y + Math.sin(a) * r * 0.15);
        ctx.lineTo(x + Math.cos(a + 0.4) * r * 0.6, y + Math.sin(a + 0.4) * r * 0.6);
        ctx.stroke();
      },
    },
    // Runensäule des Sturmgipfels (0.7 WB1, Aeryx): von oben ein achteckiger Steinschaft (Kollisionskreis r), Deckfläche zum Licht versetzt,
    // Blitzrune als dünne Goldlinie wie die Deko-Säulen (Gold nur als Linie, nie als Fläche). Farben stone, stoneTop, edge, shadow, rune, runeGlow.
    runePillar: {
      pad: 16,
      draw(ctx, x, y, r, C, rnd) {
        const pts = [];
        const rot = rnd() * 0.4;
        for (let k = 0; k < 8; k++) { const a = rot + (k * TAU) / 8, q = r * (0.96 + rnd() * 0.06); pts.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
        ctx.fillStyle = rgba(C.shadow, 0.5);
        polyPath(ctx, shrink(pts, x, y, 1.02, 6, 8));
        ctx.fill();
        polyPath(ctx, pts);
        ctx.fillStyle = C.stone;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = C.edge;
        ctx.stroke();
        const top = shrink(pts, x, y, 0.74, -r * 0.1, -r * 0.13);
        polyPath(ctx, top);
        ctx.fillStyle = C.stoneTop;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = rgba(C.edge, 0.55);
        ctx.stroke();
        const cx = x - r * 0.1, cy = y - r * 0.13, s = r * 0.62; // Blitzrune auf der Deckfläche
        for (let k = 0; k < 2; k++) {
          ctx.strokeStyle = k === 0 ? rgba(C.runeGlow, 0.35) : C.rune;
          ctx.lineWidth = k === 0 ? 4.5 : 1.6;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + s * 0.18, cy - s * 0.62);
          ctx.lineTo(cx - s * 0.2, cy - s * 0.04);
          ctx.lineTo(cx + s * 0.16, cy - s * 0.02);
          ctx.lineTo(cx - s * 0.14, cy + s * 0.6);
          ctx.stroke();
        }
      },
      // Schutt nach dem Säulenbruch: dunkler Brandfleck, Steinbrocken und ein erloschener Runensplitter (matt, keine Kollision)
      rubble(ctx, x, y, r, C, rnd) {
        const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.15);
        g.addColorStop(0, rgba(C.shadow, 0.55));
        g.addColorStop(1, rgba(C.shadow, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.15, 0, TAU);
        ctx.fill();
        for (let k = 0; k < 7; k++) {
          const a = rnd() * TAU, d = r * (0.15 + rnd() * 0.85), q = r * (0.16 + rnd() * 0.14);
          const pts = blob(rnd, x + Math.cos(a) * d, y + Math.sin(a) * d, q, 6, 0.2, 1);
          polyPath(ctx, pts);
          ctx.fillStyle = k % 3 === 0 ? C.stoneTop : C.stone;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = C.edge;
          ctx.stroke();
        }
        ctx.strokeStyle = rgba(C.runeGlow, 0.3);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + r * 0.05, y - r * 0.2);
        ctx.lineTo(x - r * 0.12, y + r * 0.08);
        ctx.lineTo(x + r * 0.08, y + r * 0.1);
        ctx.stroke();
      },
    },
    // Eisblock des Frostriesen (0.7 WB3, Ymrak): kantiger Block von oben (6 Ecken), Schatten unten rechts, hellere Deckfläche zum Licht,
    // zwei dunkle Risse. Rammziel (Kennung eisblock-…). Farben stone (Eis), stoneTop, edge, shadow, crack.
    iceBlock: {
      pad: 14,
      draw(ctx, x, y, r, C, rnd) {
        const pts = [];
        const rot = rnd() * TAU;
        for (let k = 0; k < 6; k++) { const a = rot + (k * TAU) / 6 + (rnd() - 0.5) * 0.3, q = r * (0.9 + rnd() * 0.14); pts.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
        ctx.fillStyle = rgba(C.shadow, 0.35);
        polyPath(ctx, shrink(pts, x, y, 1.02, 6, 8));
        ctx.fill();
        polyPath(ctx, pts);
        ctx.fillStyle = C.stone;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = C.edge;
        ctx.stroke();
        polyPath(ctx, shrink(pts, x, y, 0.68, -r * 0.1, -r * 0.13));
        ctx.fillStyle = C.stoneTop;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = C.crack;
        ctx.beginPath();
        ctx.moveTo(pts[0] * 0.55 + x * 0.45, pts[1] * 0.55 + y * 0.45);
        ctx.lineTo(x + r * 0.05, y - r * 0.05);
        ctx.lineTo(pts[6] * 0.6 + x * 0.4, pts[7] * 0.6 + y * 0.4);
        ctx.moveTo(x + r * 0.05, y - r * 0.05);
        ctx.lineTo(pts[8] * 0.45 + x * 0.55, pts[9] * 0.45 + y * 0.55);
        ctx.stroke();
      },
    },
  };


  // ======================= Verzauberter Wald (0.7 WB2) =======================
  // Boden: ruhiges, sattes Dunkelgrün (Helligkeit ≈ 28 %), weiche Moosflecken, matte warme Lichtflecken (nicht gelb wie Glüglü), feine
  // Körnung, wenige flache Trittsteine. Kein Schachbrett. Farben aus worlds.js (forest.theme.ground).
  function meadow(ctx, size, C) {
    const rnd = rng(9137);
    const nBig = noise2(5, rnd), nMoss = noise2(12, rnd), nLight = noise2(7, rnd), nTex = noise2(64, rnd), nFine = noise2(180, rnd), nPath = noise2(4, rnd);
    const B = rgb(C.base), V2 = rgb(C.variant), M = rgb(C.moss), L = rgb(C.light), P = rgb(C.path);
    // Kronenschatten (0.7 Nachbesserung, nur mit C.canopy): große, weiche Schattenflächen des Blätterdachs aus zwei Rauschgrößen,
    // eigener Zufall (Steine, Moos und Pfade bleiben, wo sie waren). Ohne Kanten, Ringe oder Rot – nie wie Hindernis oder Warnung.
    const CN = C.canopy ? rgb(C.canopy) : null, nCan = CN ? noise2(2, rng(9151)) : null, nCan2 = CN ? noise2(5, rng(9152)) : null;
    const img = ctx.createImageData(size, size), d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const gx = x / size, gy = y / size;
        const v = smooth(0.3, 0.7, nBig(gx * 5, gy * 5));
        let r = B[0] + (V2[0] - B[0]) * v, g = B[1] + (V2[1] - B[1]) * v, b = B[2] + (V2[2] - B[2]) * v;
        if (CN) {
          const sh = smooth(0.45, 0.7, nCan(gx * 2, gy * 2) * 0.7 + nCan2(gx * 5, gy * 5) * 0.3) * C.canopyShade;
          r += (CN[0] - r) * sh; g += (CN[1] - g) * sh; b += (CN[2] - b) * sh;
        }
        const moss = smooth(0.62, 0.74, nMoss(gx * 12, gy * 12)) * 0.55; // Moosflecken
        r += (M[0] - r) * moss; g += (M[1] - g) * moss; b += (M[2] - b) * moss;
        const path = (1 - smooth(0, 0.035, Math.abs(nPath(gx * 4, gy * 4) - 0.5))) * 0.32; // ausgetretene Pfade, matt
        r += (P[0] - r) * path; g += (P[1] - g) * path; b += (P[2] - b) * path;
        const lit = smooth(0.7, 0.86, nLight(gx * 7, gy * 7)) * 0.22; // Lichtflecken durch das Blätterdach
        r += (L[0] - r) * lit; g += (L[1] - g) * lit; b += (L[2] - b) * lit;
        const f = 1 + (nTex(gx * 64, gy * 64) - 0.5) * 0.12 + (nFine(gx * 180, gy * 180) - 0.5) * 0.12;
        put(d, (y * size + x) * 4, r * f, g * f, b * f);
      }
    }
    ctx.putImageData(img, 0, 0);
    // Trittsteine: wenige flache, moosige Steine (9-fach = nahtlos über die Kachelkante)
    const S = [];
    for (let k = 0; k < C.stones; k++) S.push(rnd() * size, rnd() * size, 7 + rnd() * 7, rnd());
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
      for (let k = 0; k < S.length; k += 4) {
        const x = S[k] + ox * size, y = S[k + 1] + oy * size, r = S[k + 2];
        if (x < -20 || y < -20 || x > size + 20 || y > size + 20) continue;
        const pts = blob(rng(500 + k), x, y, r, 7, 0.18, 1.3);
        polyPath(ctx, pts); ctx.fillStyle = rgba(C.stoneDark, 0.55); ctx.fill();
        polyPath(ctx, shrink(pts, x, y, 0.8, -1, -1.5)); ctx.fillStyle = rgba(C.stone, 0.7); ctx.fill();
        if (S[k + 3] < 0.5) { ctx.fillStyle = rgba(C.moss, 0.7); ctx.beginPath(); ctx.arc(x + r * 0.2, y + r * 0.15, r * 0.35, 0, TAU); ctx.fill(); }
      }
    }
  }

  // Rand: moosige Kante → Böschung → Waldboden mit Bach (dunkles Türkis, matt) → Dickicht mit Baumkronen von oben, Wurzeln, Moosfelsen,
  // türkisen Leuchtpilzen (matt, dunkler als jede Warnung) und seltenen Augen im Dickicht (gelblich, nur außerhalb des Felds).
  const GROVE_LIT = { top: 1, left: 1, tl: 1, tr: 0.5, bl: 0.5, right: 0, bottom: 0, br: 0 };
  function grovePx(C, side, bank, s1, s2) {
    const lip = rgb(C.lip), dark = rgb(C.bankDark), bk = rgb(C.bank), fl = rgb(C.floor), wa = rgb(C.water), wl = rgb(C.waterLight), k0 = 0.3 + 0.5 * GROVE_LIT[side];
    const nT = noise2(64, rng(311)), nW = noise2(30, rng(312)), nM = noise2(20, rng(313));
    return (t, w, g, u) => {
      let r, gg, b;
      const bw = bank(u), a = s1(u), z = s2(u);
      if (w < 2.5) { r = dark[0] + (lip[0] - dark[0]) * k0; gg = dark[1] + (lip[1] - dark[1]) * k0; b = dark[2] + (lip[2] - dark[2]) * k0; }
      else if (w < bw) { const q = (w - 2.5) / (bw - 2.5); r = bk[0] + (dark[0] - bk[0]) * q; gg = bk[1] + (dark[1] - bk[1]) * q; b = bk[2] + (dark[2] - bk[2]) * q; }
      else if (w > a && w < z) { // Bach: dunkles Türkis, zur Mitte etwas heller, feine Strömungslinien
        const m = Math.min(w - a, z - w), ac = smooth(0, (z - a) * 0.5, m);
        r = wa[0] + (wl[0] - wa[0]) * ac * 0.6; gg = wa[1] + (wl[1] - wa[1]) * ac * 0.6; b = wa[2] + (wl[2] - wa[2]) * ac * 0.6;
        const line = (1 - smooth(0, 0.03, Math.abs(nW(g * 30 + w / 60, w / 8) - 0.5))) * ac * 0.5;
        r += (wl[0] - r) * line; gg += (wl[1] - gg) * line; b += (wl[2] - b) * line;
        if (m < 3) { const q = 1 - m / 3; r *= 1 - q * 0.4; gg *= 1 - q * 0.4; b *= 1 - q * 0.4; }
      } else {
        const f = 0.8 + nT(g * 64, w / 16) * 0.35, moss = smooth(0.55, 0.7, nM(g * 20, w / 22)) * 0.4;
        r = fl[0] * f; gg = fl[1] * f; b = fl[2] * f;
        r += (C.mossR - r) * moss; gg += (C.mossG - gg) * moss; b += (C.mossB - b) * moss;
      }
      put(t, 0, r, gg, b);
    };
  }
  function groveCanopy(ctx, rnd, C, x, y, r) { // Baumkrone von oben: Schatten, drei Laubschichten, dunkler Rand, Lichtseite oben links
    ctx.save(); ctx.translate(r * 0.18, r * 0.24);
    ctx.beginPath(); ctx.arc(x, y, r * 1.02, 0, TAU); ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'; ctx.fill();
    ctx.restore();
    const pts = blob(rnd, x, y, r, 11, 0.12);
    polyPath(ctx, pts); ctx.fillStyle = C.leafDark; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.leafEdge; ctx.stroke();
    for (let k = 0; k < 5; k++) { const a = rnd() * TAU, d = r * 0.45 * rnd(); ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.32 + rnd() * 0.2), 0, TAU); ctx.fillStyle = C.leaf; ctx.fill(); }
    for (let k = 0; k < 3; k++) { const a = rnd() * TAU, d = r * 0.3 * rnd(); ctx.beginPath(); ctx.arc(x - r * 0.18 + Math.cos(a) * d, y - r * 0.2 + Math.sin(a) * d, r * (0.16 + rnd() * 0.1), 0, TAU); ctx.fillStyle = C.leafLight; ctx.fill(); }
  }
  function groveMushroom(ctx, C, x, y, r) { // türkiser Leuchtpilz, matt
    ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, TAU); ctx.fillStyle = rgba(C.glow, 0.12); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = C.mushroom; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = C.leafEdge; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); ctx.fillStyle = rgba(C.glow, 0.6); ctx.fill();
  }
  function groveRoots(ctx, rnd, C, M, u, bw) { // Wurzeln, die über die Böschung kriechen (nie ins Feld)
    const [x0, y0] = M.at(u, bw + 18), [x1, y1] = M.at(u + (rnd() - 0.5) * 40, 4), [cx, cy] = M.at(u + (rnd() - 0.5) * 30, bw * 0.6);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = C.leafEdge; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.root; ctx.stroke(); ctx.lineCap = 'butt';
  }
  const groveRim = {
    strip(ctx, len, D, side, C) {
      const rnd = rng(SIDE_SEED[side] * 613), M = stripMap(side, len, D);
      const bank = wave(rnd, len, C.bankW, 5), s1 = wave(rnd, len, C.stream1, 14), s2 = wave(rnd, len, C.stream2, 20);
      paintStrip(ctx, M, len, grovePx(C, side, bank, s1, s2));
      for (let u = 60 + rnd() * 60; u < len - 60; u += 90 + rnd() * 140) groveRoots(ctx, rnd, C, M, u, bank(u));
      for (let u = 40 + rnd() * 30; u < len - 40; u += 34 + rnd() * 30) { // Moosfelsen und Pilze am Ufer
        if (rnd() < 0.5) { const [x, y] = M.at(u, s2(u) + 10 + rnd() * 14); groveMushroom(ctx, C, x, y, 3 + rnd() * 2.5); }
      }
      for (let u = 50 + rnd() * 40; u < len - 50; u += 52 + rnd() * 40) { // Dickicht: Baumkronen jenseits des Bachs
        const r = 30 + rnd() * 26, [x, y] = M.at(u, s2(u) + r * 0.7 + 12 + rnd() * Math.max(0, D - s2(u) - r * 1.4));
        groveCanopy(ctx, rnd, C, x, y, r);
        if (rnd() < 0.07) { // Augen im Dickicht: blasses Gelb, klein, nur jenseits der Bäume
          const [ex, ey] = M.at(u + r * 0.9, Math.min(D - 8, s2(u) + r * 1.6 + 10));
          ctx.fillStyle = rgba(C.eyes, 0.7);
          ctx.beginPath(); ctx.arc(ex - 3.5, ey, 1.6, 0, TAU); ctx.arc(ex + 3.5, ey, 1.6, 0, TAU); ctx.fill();
        }
      }
    },
    corner(ctx, D, corner, C) {
      const rnd = rng(SIDE_SEED[corner] * 617), [ox, oy] = cornerPoint(corner, D);
      paintCorner(ctx, D, ox, oy, grovePx(C, corner, () => C.bankW, () => C.stream1, () => C.stream2));
      // Teich mit Seerosen auf der Diagonale
      const dx = ox === 0 ? 1 : -1, dy = oy === 0 ? 1 : -1, cw = C.stream2 + 56, px = ox + dx * cw * 0.7071, py = oy + dy * cw * 0.7071;
      const pond = blob(rnd, px, py, C.pond, 12, 0.12, 1.3);
      polyPath(ctx, pond); ctx.fillStyle = C.water; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.bankDark; ctx.stroke();
      for (let k = 0; k < 4; k++) { const a = rnd() * TAU, d = C.pond * 0.55 * rnd(); ctx.beginPath(); ctx.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, 5 + rnd() * 3, 0.4, TAU); ctx.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d); ctx.fillStyle = C.leaf; ctx.fill(); }
      groveCanopy(ctx, rnd, C, ox + dx * (cw + C.pond + 40) * 0.7071 + dx * 30, oy + dy * (cw + C.pond + 40) * 0.7071 - dy * 20, 46);
    },
  };

  // Deko im Feld (klein und flach): Blumen (weiß, violett-blau, hellblau), Busch von oben, Leuchtpilz-Gruppe (matt türkis), Moosfels
  const groveDecor = {
    flower: {
      half: 14,
      draw(ctx, s, v, C) {
        const col = v < 0.33 ? C.flowerA : v < 0.66 ? C.flowerB : C.flowerC, rnd = rng(3100 + Math.floor(v * 97)), n = 2 + Math.floor(v * 3);
        for (let k = 0; k < n; k++) {
          const x = (rnd() - 0.5) * s * 0.7, y = (rnd() - 0.5) * s * 0.5;
          for (let q = 0; q < 5; q++) { const a = (q * TAU) / 5; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
          ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fillStyle = C.flowerCore; ctx.fill();
        }
      },
    },
    bush: {
      half: 26,
      draw(ctx, s, v, C) { groveCanopy(ctx, rng(3300 + Math.floor(v * 91)), C, 0, 0, s * (0.42 + v * 0.18)); },
    },
    mushroom: {
      half: 18,
      draw(ctx, s, v, C) { const rnd = rng(3500 + Math.floor(v * 83)); for (let k = 0; k < 3; k++) groveMushroom(ctx, C, (rnd() - 0.5) * s * 0.5, (rnd() - 0.5) * s * 0.4, 2.5 + rnd() * 2); },
    },
    mossRock: {
      half: 24,
      draw(ctx, s, v, C) {
        const rnd = rng(3700 + Math.floor(v * 79)), r = s * (0.35 + v * 0.2), pts = blob(rnd, 0, 0, r, 8, 0.2);
        ctx.save(); ctx.translate(3, 4); polyPath(ctx, pts); ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fill(); ctx.restore();
        polyPath(ctx, pts); ctx.fillStyle = C.stone; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = C.leafEdge; ctx.stroke();
        polyPath(ctx, shrink(pts, 0, 0, 0.6, -r * 0.15, -r * 0.18)); ctx.fillStyle = C.moss; ctx.fill();
      },
    },
  };

  // ======================= Eisreich (0.7 WB3) =======================
  // Boden: helles Blaugrau (≈ 76 %, kein Reinweiß, keine Rottöne), seltene weiche Schneewehen (≤ #c4d3e2, < 15 % der Fläche), flache
  // zugefrorene Platten ohne Kante (höchstens 4 Helligkeitspunkte dunkler) mit feinen Rissen, feine Körnung. Alles Flache ist Boden,
  // alles mit Kante ist ein Gegenstand (art-director WB3). Farben aus worlds.js (ice.theme.ground).
  function snowfield(ctx, size, C) {
    const rnd = rng(7411);
    const nBig = noise2(5, rnd), nDrift = noise2(9, rnd), nPlate = noise2(6, rnd), nTex = noise2(64, rnd), nFine = noise2(200, rnd);
    const B = rgb(C.base), V2 = rgb(C.variant), Dr = rgb(C.drift), Pl = rgb(C.plate);
    const img = ctx.createImageData(size, size), d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const gx = x / size, gy = y / size;
        const v = smooth(0.3, 0.7, nBig(gx * 5, gy * 5));
        let r = B[0] + (V2[0] - B[0]) * v, g = B[1] + (V2[1] - B[1]) * v, b = B[2] + (V2[2] - B[2]) * v;
        const drift = smooth(0.7, 0.82, nDrift(gx * 9, gy * 9)) * 0.7; // Schneewehen, selten
        r += (Dr[0] - r) * drift; g += (Dr[1] - g) * drift; b += (Dr[2] - b) * drift;
        const plate = smooth(0.74, 0.76, nPlate(gx * 6, gy * 6)) * 0.85; // zugefrorene Platten, flach
        r += (Pl[0] - r) * plate; g += (Pl[1] - g) * plate; b += (Pl[2] - b) * plate;
        const f = 1 + (nTex(gx * 64, gy * 64) - 0.5) * 0.05 + (nFine(gx * 200, gy * 200) - 0.5) * 0.06;
        put(d, (y * size + x) * 4, r * f, g * f, b * f);
      }
    }
    ctx.putImageData(img, 0, 0);
    // feine Risse (1 px) nur auf den Platten: kurze Zickzacklinien
    ctx.strokeStyle = rgba(C.crack, 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 400 && k < C.cracks * 40; k++) {
      const x = rnd() * size, y = rnd() * size;
      if (nPlate((x / size) * 6, (y / size) * 6) < 0.78) continue;
      let px = x, py = y, a = rnd() * TAU;
      ctx.moveTo(px, py);
      for (let s = 0; s < 3; s++) { a += (rnd() - 0.5) * 1.4; px += Math.cos(a) * (6 + rnd() * 8); py += Math.sin(a) * (6 + rnd() * 8); ctx.lineTo(px, py); }
    }
    ctx.stroke();
  }

  // Rand: dunkle Kante → Schneeböschung → Eisklippe (dunkles Eisblau, Abbruch) → verschneiter Grund mit Tannen von oben, Eiskristallen
  // (mattes Türkis nur hier, wo der Grund dunkel ist), Burgresten; ganz außen ein sehr schwacher Polarlicht-Schimmer (150–190°, ≤ 25 %).
  const ICE_LIT = { top: 1, left: 1, tl: 1, tr: 0.5, bl: 0.5, right: 0, bottom: 0, br: 0 };
  function icePx(C, side, bank, c1, c2) {
    const lip = rgb(C.lip), sb = rgb(C.bank), cl = rgb(C.cliff), ch = rgb(C.cliffLight), fl = rgb(C.floor), au = rgb(C.aurora), k0 = 0.3 + 0.5 * ICE_LIT[side];
    const nT = noise2(64, rng(411)), nA = noise2(6, rng(412)), nC = noise2(24, rng(413));
    return (t, w, g, u) => {
      let r, gg, b;
      const bw = bank(u), a = c1(u), z = c2(u);
      if (w < 2.5) { r = lip[0]; gg = lip[1]; b = lip[2]; }
      else if (w < bw) { const q = (w - 2.5) / (bw - 2.5) * 0.4; r = sb[0] * (1 - q * 0.3); gg = sb[1] * (1 - q * 0.3); b = sb[2] * (1 - q * 0.3); }
      else if (w < a) { const f = 0.92 + nT(g * 64, w / 16) * 0.12; r = sb[0] * 0.86 * f; gg = sb[1] * 0.86 * f; b = sb[2] * 0.88 * f; }
      else if (w < z) { // Eisklippe: zur Lichtseite heller, feine senkrechte Brüche
        const q = (w - a) / (z - a), lit = (1 - q) * k0, br = (1 - smooth(0, 0.04, Math.abs(nC(g * 24, w / 10) - 0.5))) * 0.35;
        r = cl[0] + (ch[0] - cl[0]) * lit; gg = cl[1] + (ch[1] - cl[1]) * lit; b = cl[2] + (ch[2] - cl[2]) * lit;
        r *= 1 - br; gg *= 1 - br; b *= 1 - br;
      } else {
        const f = 0.85 + nT(g * 64, w / 16) * 0.25;
        r = fl[0] * f; gg = fl[1] * f; b = fl[2] * f;
        const aur = smooth(0.55, 0.8, nA(g * 6, w / 90)) * smooth(z + 40, z + 140, w) * 0.22; // Polarlicht-Schimmer, nur außen
        r += (au[0] - r) * aur; gg += (au[1] - gg) * aur; b += (au[2] - b) * aur;
      }
      put(t, 0, r, gg, b);
    };
  }
  function iceFir(ctx, rnd, C, x, y, r) { // Tanne von oben: Schatten, gezackter Stern in zwei Lagen, Schneekappen, dunkle Mitte
    ctx.save(); ctx.translate(r * 0.2, r * 0.26);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(8, 16, 28, 0.4)'; ctx.fill();
    ctx.restore();
    for (let L = 0; L < 2; L++) {
      const R = r * (L ? 0.62 : 1), n = 9, rot = rnd() * TAU;
      ctx.beginPath();
      for (let k = 0; k < n * 2; k++) { const a = rot + (k * Math.PI) / n, q = k % 2 ? R * 0.62 : R; const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.closePath();
      ctx.fillStyle = L ? C.fir : C.firDark; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = C.edge; ctx.stroke();
    }
    for (let k = 0; k < 5; k++) { const a = rnd() * TAU, d = r * (0.25 + rnd() * 0.5); ctx.beginPath(); ctx.arc(x - r * 0.1 + Math.cos(a) * d, y - r * 0.12 + Math.sin(a) * d, r * (0.1 + rnd() * 0.08), 0, TAU); ctx.fillStyle = C.snow; ctx.fill(); }
    ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, TAU); ctx.fillStyle = C.edge; ctx.fill();
  }
  function iceCrystals(ctx, rnd, x, y, s, body, dark, tip) { // Gruppe aus 3 Kristallspitzen von oben (Raute mit Kante)
    for (let k = 0; k < 3; k++) {
      const a = rnd() * TAU, d = s * 0.35 * rnd(), cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, L = s * (0.45 + rnd() * 0.35), W = L * 0.32, b = rnd() * TAU;
      const c = Math.cos(b), n = Math.sin(b);
      ctx.beginPath();
      ctx.moveTo(cx + c * L, cy + n * L); ctx.lineTo(cx - n * W, cy + c * W); ctx.lineTo(cx - c * L * 0.35, cy - n * L * 0.35); ctx.lineTo(cx + n * W, cy - c * W);
      ctx.closePath();
      ctx.fillStyle = body; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = dark; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + c * L, cy + n * L); ctx.lineTo(cx + c * L * 0.5 - n * W * 0.3, cy + n * L * 0.5 + c * W * 0.3); ctx.lineWidth = 1.6; ctx.strokeStyle = tip; ctx.stroke();
    }
  }
  function iceRuin(ctx, rnd, C, x, y, s) { // Burgrest: zwei, drei graue Quader mit Schneedecke
    const n = 2 + Math.floor(rnd() * 2), rot = rnd() * TAU;
    for (let k = 0; k < n; k++) {
      ctx.save(); ctx.translate(x + (k - n / 2) * s * 0.8 * Math.cos(rot), y + (k - n / 2) * s * 0.8 * Math.sin(rot)); ctx.rotate(rot + (rnd() - 0.5) * 0.3);
      const w = s * (0.7 + rnd() * 0.3), h = s * (0.5 + rnd() * 0.25);
      ctx.fillStyle = 'rgba(8, 16, 28, 0.35)'; ctx.fillRect(-w / 2 + 4, -h / 2 + 5, w, h);
      ctx.fillStyle = C.ruin; ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.lineWidth = 2; ctx.strokeStyle = C.ruinDark; ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = C.snow; ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w * (0.5 + rnd() * 0.4), h * 0.35);
      ctx.restore();
    }
  }
  const iceRim = {
    strip(ctx, len, D, side, C) {
      const rnd = rng(SIDE_SEED[side] * 719), M = stripMap(side, len, D);
      const bank = wave(rnd, len, C.bankW, 4), c1 = wave(rnd, len, C.cliff1, 12), c2 = wave(rnd, len, C.cliff2, 16);
      paintStrip(ctx, M, len, icePx(C, side, bank, c1, c2));
      for (let u = 60 + rnd() * 80; u < len - 80; u += 200 + rnd() * 260) { const [x, y] = M.at(u, c2(u) + 26 + rnd() * 20); iceRuin(ctx, rnd, C, x, y, 26 + rnd() * 10); }
      for (let u = 40 + rnd() * 30; u < len - 40; u += 60 + rnd() * 60) { const [x, y] = M.at(u, (bank(u) + c1(u)) / 2 + 4); if (rnd() < 0.6) iceCrystals(ctx, rnd, x, y, 14 + rnd() * 6, C.crystal, C.crystalDark, C.snow); }
      for (let u = 50 + rnd() * 40; u < len - 50; u += 48 + rnd() * 44) {
        const r = 22 + rnd() * 18, [x, y] = M.at(u, c2(u) + r + 16 + rnd() * Math.max(0, D - c2(u) - r * 2 - 16));
        iceFir(ctx, rnd, C, x, y, r);
      }
    },
    corner(ctx, D, corner, C) {
      const rnd = rng(SIDE_SEED[corner] * 727), [ox, oy] = cornerPoint(corner, D);
      paintCorner(ctx, D, ox, oy, icePx(C, corner, () => C.bankW, () => C.cliff1, () => C.cliff2));
      // zugefrorener See mit Rissen auf der Diagonale (nur Boden, bremst nicht)
      const dx = ox === 0 ? 1 : -1, dy = oy === 0 ? 1 : -1, cw = C.cliff2 + 60, px = ox + dx * cw * 0.7071, py = oy + dy * cw * 0.7071;
      const lake = blob(rnd, px, py, C.lake, 12, 0.12, 1.3);
      polyPath(ctx, lake); ctx.fillStyle = C.lakeIce; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.lip; ctx.stroke();
      polyPath(ctx, shrink(lake, px, py, 0.6, -6, -6)); ctx.fillStyle = rgba(C.lakeLight, 0.5); ctx.fill();
      ctx.strokeStyle = rgba(C.lip, 0.6); ctx.lineWidth = 1.2; ctx.beginPath();
      for (let k = 0; k < 4; k++) { const a = rnd() * TAU; ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * C.lake * 0.8, py + Math.sin(a) * C.lake * 0.7); }
      ctx.stroke();
      iceFir(ctx, rnd, C, ox + dx * (cw + C.lake + 40) * 0.7071 + dx * 30, oy + dy * (cw + C.lake + 40) * 0.7071 - dy * 20, 34);
    },
  };

  // Deko im Feld (flach, dunkle Unterkante, ≤ 70 % hell = kein Hindernis): Eiskristall (Körper #4fb0c8), Schneehaufen, Frostfels
  const frostDecor = {
    iceCrystal: {
      half: 18,
      draw(ctx, s, v, C) { iceCrystals(ctx, rng(4100 + Math.floor(v * 97)), 0, 0, s * (0.5 + v * 0.25), C.crystal, C.crystalDark, C.crystalTip); },
    },
    snowPile: {
      half: 22,
      draw(ctx, s, v, C) {
        const rnd = rng(4300 + Math.floor(v * 89)), r = s * (0.32 + v * 0.16), pts = blob(rnd, 0, 0, r, 9, 0.15, 1.4);
        polyPath(ctx, pts); ctx.fillStyle = C.snow; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = C.under; ctx.stroke();
        polyPath(ctx, shrink(pts, 0, 0, 0.55, -r * 0.12, -r * 0.16)); ctx.fillStyle = C.snowLight; ctx.fill();
      },
    },
    frozenRock: {
      half: 22,
      draw(ctx, s, v, C) {
        const rnd = rng(4500 + Math.floor(v * 83)), r = s * (0.3 + v * 0.18), pts = blob(rnd, 0, 0, r, 7, 0.2);
        ctx.save(); ctx.translate(2, 3); polyPath(ctx, pts); ctx.fillStyle = 'rgba(30, 48, 72, 0.3)'; ctx.fill(); ctx.restore();
        polyPath(ctx, pts); ctx.fillStyle = C.rock; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = C.under; ctx.stroke();
        polyPath(ctx, shrink(pts, 0, 0, 0.55, -r * 0.15, -r * 0.2)); ctx.fillStyle = C.snowLight; ctx.fill();
      },
    },
  };

  arena.basaltColumn = arena.iceBlock; // Basaltsäule des Schlackenfürsten (0.7 WB4): dieselbe sechseckige Säule von oben, Farben aus defs.demonDragon.arena
  // Ruinensäule des Schattenreichs (0.7 WB5, Morvath; art-director): runder Schaft von oben, deutlicher Bodenschatten (nur sie hat einen),
  // Seite dunkel, Deckfläche heller mit zwei Fugenringen und Kapitell-Kreis, feine Lichtkante oben links, Risse. Schutt nach dem
  // Säulensturz: flache Brocken und ein offenes Grab (nie Leuchten, nie Rot). Farben stone (Seite), stoneTop, edge, shadow, crack, rune (Lichtkante).
  arena.ruinPillar = {
    pad: 16,
    draw(ctx, x, y, r, C, rnd) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(x + 6, y + 8, r * 1.02, r * 0.92, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = C.stone; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.edge; ctx.stroke();
      const tx = x - r * 0.08, ty = y - r * 0.1;
      ctx.beginPath(); ctx.arc(tx, ty, r * 0.8, 0, TAU);
      ctx.fillStyle = C.stoneTop; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = rgba(C.edge, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(tx, ty, r * 0.8, Math.PI * 1.05, Math.PI * 1.6);
      ctx.lineWidth = 1; ctx.strokeStyle = C.rune; ctx.stroke(); // Lichtkante oben links
      ctx.beginPath(); ctx.arc(tx, ty, r * 0.56, 0, TAU); ctx.lineWidth = 1.4; ctx.strokeStyle = rgba(C.edge, 0.6); ctx.stroke(); // Fugenring
      ctx.beginPath(); ctx.arc(tx, ty, r * 0.28, 0, TAU); ctx.fillStyle = rgba(C.edge, 0.25); ctx.fill(); ctx.stroke(); // Kapitell
      ctx.strokeStyle = C.crack; ctx.lineWidth = 1.5;
      for (let k = 0; k < 2; k++) {
        const a = rnd() * TAU;
        ctx.beginPath();
        ctx.moveTo(tx + Math.cos(a) * r * 0.3, ty + Math.sin(a) * r * 0.3);
        ctx.lineTo(tx + Math.cos(a + 0.25) * r * 0.55, ty + Math.sin(a + 0.25) * r * 0.55);
        ctx.lineTo(tx + Math.cos(a + 0.1) * r * 0.8, ty + Math.sin(a + 0.1) * r * 0.8);
        ctx.stroke();
      }
    },
    rubble(ctx, x, y, r, C, rnd) {
      ctx.beginPath(); ctx.ellipse(x, y, r * 0.62, r * 0.42, 0.3, 0, TAU); // offenes Grab
      ctx.fillStyle = '#07050c'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.stoneTop; ctx.stroke();
      for (let k = 0; k < 7; k++) {
        const a = rnd() * TAU, d = r * (0.55 + rnd() * 0.6), q = r * (0.14 + rnd() * 0.14);
        const pts = blob(rnd, x + Math.cos(a) * d, y + Math.sin(a) * d, q, 6, 0.2, 1);
        polyPath(ctx, pts);
        ctx.fillStyle = k % 3 === 0 ? C.stoneTop : '#2a2538';
        ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = C.edge; ctx.stroke();
      }
    },
  };

  // Kristallpfeiler des Prismenhüters (0.7 WB6, art-director): eckiger Kristall von oben (Sechseck aus drei Facettenpaaren), matt rosé-grau,
  // ein einziger Glanzpunkt, dunkle Kontur. Steht still (Schilde des Bosses sind rund und kreisen). Schutt: flache Splitter am Boden, kein Leuchten.
  // Farben aus defs.crystalWarden.arena.colors: body, facet, edge, shine, shadow.
  arena.crystalPillar = {
    pad: 16,
    draw(ctx, x, y, r, C, rnd) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(x + 6, y + 8, r * 1.02, r * 0.9, 0, 0, TAU); ctx.fill();
      const a0 = rnd() * TAU;
      const P = [];
      for (let k = 0; k < 6; k++) { const a = a0 + (k / 6) * TAU, q = r * (k % 2 ? 0.92 : 1.04); P.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      polyPath(ctx, P);
      ctx.fillStyle = C.body; ctx.fill();
      for (let k = 0; k < 6; k += 2) { // drei helle Facetten zur Spitze
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(P[2 * k], P[2 * k + 1]); ctx.lineTo(P[(2 * k + 2) % 12], P[(2 * k + 3) % 12]); ctx.closePath();
        ctx.fillStyle = k === 4 ? C.facet : rgba(C.facet, 0.45); ctx.fill();
      }
      ctx.lineWidth = 1.2; ctx.strokeStyle = rgba(C.edge, 0.8);
      ctx.beginPath(); for (let k = 0; k < 6; k++) { ctx.moveTo(x, y); ctx.lineTo(P[2 * k], P[2 * k + 1]); } ctx.stroke();
      polyPath(ctx, P); ctx.lineWidth = 3; ctx.strokeStyle = C.edge; ctx.stroke();
      ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.32, 2, 0, TAU); ctx.fillStyle = C.shine; ctx.fill(); // ein Glanzpunkt
    },
    rubble(ctx, x, y, r, C, rnd) {
      for (let k = 0; k < 8; k++) {
        const a = rnd() * TAU, d = r * (0.2 + rnd() * 0.8), q = r * (0.12 + rnd() * 0.14), b = rnd() * TAU;
        const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(b) * q * 1.6, cy + Math.sin(b) * q * 1.6);
        ctx.lineTo(cx + Math.cos(b + 2.2) * q, cy + Math.sin(b + 2.2) * q);
        ctx.lineTo(cx + Math.cos(b + 4.1) * q, cy + Math.sin(b + 4.1) * q);
        ctx.closePath();
        ctx.fillStyle = k % 3 === 0 ? C.facet : C.body; ctx.fill();
        ctx.lineWidth = 1.2; ctx.strokeStyle = C.edge; ctx.stroke();
      }
    },
  };

  // ---------- Schattenreich (0.7 WB5, art-director) ----------
  // Boden „Gruftplatten“: fast schwarz-violette, unregelmäßige Rechtecke in Reihen (4–5 Größen, nie Schachbrett), matte Fugen, einzelne
  // gebrochene Ecken, sehr wenige zerbrochene Runenkreise (≤ 40 %, kein Puls). Nahtlos: Reihenhöhen und Plattenbreiten je Reihe ergeben size.
  function cryptSplit(rnd, total, sizes) {
    const out = [];
    let left = total;
    while (left > 0) {
      let s = sizes[Math.floor(rnd() * sizes.length)];
      if (left - s < sizes[0]) s = left; // Rest in die letzte Platte
      out.push(s);
      left -= s;
    }
    return out;
  }
  function crypt(ctx, size, C) {
    const rnd = rng(6607);
    const rows = cryptSplit(rnd, size, [64, 80, 96, 112, 128]);
    const rowOf = new Int16Array(size), rowY = new Int32Array(rows.length + 1);
    for (let i = 0, y = 0; i < rows.length; i++) { rowY[i] = y; for (let k = 0; k < rows[i]; k++) rowOf[y + k] = i; y += rows[i]; }
    rowY[rows.length] = size;
    const cuts = [], lum = [], vari = [], corner = [];
    for (let i = 0; i < rows.length; i++) {
      const ws = cryptSplit(rnd, size, [72, 96, 120, 150, 184]), off = Math.floor(rnd() * size), xs = [];
      let x = off;
      for (const w of ws) { xs.push(x % size); x += w; }
      xs.sort((a, b) => a - b);
      cuts.push(xs);
      lum.push(xs.map(() => 0.88 + rnd() * 0.24));
      vari.push(xs.map(() => (rnd() < 0.35 ? 1 : 0)));
      corner.push(xs.map(() => (rnd() < 0.3 ? 5 + Math.floor(rnd() * 8) : 0) * (rnd() < 0.5 ? 1 : -1))); // gebrochene Ecke (+ oben links, − unten rechts)
    }
    const nTex = noise2(48, rnd), nFine = noise2(180, rnd), nBig = noise2(6, rnd);
    const B = rgb(C.base), V2 = rgb(C.variant), J = rgb(C.joint);
    const img = ctx.createImageData(size, size), d = img.data;
    for (let y = 0; y < size; y++) {
      const ri = rowOf[y], xs = cuts[ri], ey = Math.min(y - rowY[ri], rowY[ri + 1] - 1 - y), top = y - rowY[ri];
      for (let x = 0; x < size; x++) {
        let j = xs.length - 1; // Platte: größter Schnitt ≤ x (sonst die letzte, die über den Rand läuft)
        for (let k = 0; k < xs.length; k++) { if (xs[k] <= x) j = k; else break; }
        const x0 = xs[j], x1 = j + 1 < xs.length ? xs[j + 1] : xs[0] + size;
        const xx = x < x0 ? x + size : x;
        const ex = Math.min(xx - x0, x1 - 1 - xx), e = Math.min(ex, ey);
        const gx = x / size, gy = y / size, L = lum[ri][j], c = corner[ri][j];
        let r = vari[ri][j] ? V2[0] : B[0], g = vari[ri][j] ? V2[1] : B[1], b = vari[ri][j] ? V2[2] : B[2];
        const f = L * (1 + (nTex(gx * 48, gy * 48) - 0.5) * 0.1 + (nFine(gx * 180, gy * 180) - 0.5) * 0.08 + (nBig(gx * 6, gy * 6) - 0.5) * 0.08);
        r *= f; g *= f; b *= f;
        let joint = e < 1.5;
        if (c > 0 && (xx - x0) + top < c) joint = true; // Ecke oben links abgebrochen
        if (c < 0 && (x1 - 1 - xx) + (rowY[ri + 1] - 1 - y) < -c) joint = true; // Ecke unten rechts abgebrochen
        if (joint) { r = J[0]; g = J[1]; b = J[2]; }
        else if (e < 4 && (xx - x0 < 4 || top < 4)) { r *= 1.08; g *= 1.08; b *= 1.1; } // feine Lichtkante oben links
        put(d, (y * size + x) * 4, r, g, b);
      }
    }
    ctx.putImageData(img, 0, 0);
    // zerbrochene Runenkreise: wenige, blass, mit Lücken (nie wie ein Angriff)
    ctx.strokeStyle = rgba(C.rune, C.runeAlpha);
    ctx.lineWidth = 1.5;
    for (let k = 0; k < C.runes; k++) {
      const R = 40 + rnd() * 30, cx = 110 + rnd() * (size - 220), cy = 110 + rnd() * (size - 220);
      for (let s = 0; s < 4; s++) {
        const a = rnd() * TAU, len = 0.5 + rnd() * 0.9;
        ctx.beginPath(); ctx.arc(cx, cy, R, a, a + len); ctx.stroke();
        if (s % 2 === 0) { ctx.beginPath(); ctx.arc(cx, cy, R * 0.72, a + 0.3, a + 0.3 + len * 0.7); ctx.stroke(); }
      }
    }
  }

  // Rand: dunkle Kante (gedämpftes Violett) → Böschung → Gruftboden mit Nebelsenke; dahinter Schattenwald (tote Bäume als flacher
  // Astkranz von oben), schlichte Grabsteine; in den Ecken ein violettes Portal (nur am Rand, gebrochener Doppelring, kein Leuchtkern).
  function cryptPx(C, bank) {
    const lip = rgb(C.lip), sl = rgb(C.slope), fl = rgb(C.floor), fog = rgb(C.fog);
    const nT = noise2(64, rng(611)), nF = noise2(8, rng(612));
    return (t, w, g) => {
      let r, gg, b;
      const bw = bank(g * RIM_U);
      if (w < 2.5) { r = lip[0]; gg = lip[1]; b = lip[2]; }
      else if (w < bw) { const q = (w - 2.5) / (bw - 2.5); r = sl[0] + (fl[0] - sl[0]) * q; gg = sl[1] + (fl[1] - sl[1]) * q; b = sl[2] + (fl[2] - sl[2]) * q; }
      else {
        const f = 0.85 + nT(g * 64, w / 16) * 0.25;
        r = fl[0] * f; gg = fl[1] * f; b = fl[2] * f;
        const k = smooth(0.4, 0.75, nF(g * 8, w / 70)) * smooth(bw, bw + 50, w) * (1 - smooth(110, 190, w)) * C.fogAlpha; // Nebelsenke
        r += (fog[0] - r) * k; gg += (fog[1] - gg) * k; b += (fog[2] - b) * k;
      }
      put(t, 0, r, gg, b);
    };
  }
  function deadTree(ctx, rnd, C, x, y, r) { // toter Baum von oben: Stern aus 7–9 gebogenen, spitzen, blattlosen Ästen um einen Stammpunkt
    const n = 7 + Math.floor(rnd() * 3), rot = rnd() * TAU;
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < n; k++) {
        const a = rot + (k * TAU) / n + (rnd() - 0.5) * 0.3, L = r * (0.65 + rnd() * 0.35), bend = (rnd() - 0.5) * 0.9;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.cos(a + bend) * L * 0.55, y + Math.sin(a + bend) * L * 0.55, x + Math.cos(a) * L, y + Math.sin(a) * L);
        ctx.strokeStyle = pass ? C.tree : C.treeEdge; ctx.lineWidth = pass ? 2.2 : 4.5; ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.arc(x, y, r * 0.14, 0, TAU); ctx.fillStyle = C.tree; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = C.treeEdge; ctx.stroke();
  }
  function graveStone(ctx, rnd, C, x, y, s) { // schlichter Grabstein von oben: Rundbogen, flach, schwarze Kontur, kleiner Schatten
    const rot = (rnd() - 0.5) * 0.6, w = s * 0.7, h = s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); ctx.lineTo(-w / 2, -h / 2 + w / 2); ctx.arc(0, -h / 2 + w / 2, w / 2, Math.PI, 0); ctx.lineTo(w / 2, h / 2); ctx.closePath();
    ctx.fillStyle = C.grave; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.edge; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w * 0.2, -h * 0.05); ctx.lineTo(w * 0.2, -h * 0.05); ctx.lineWidth = 1.2; ctx.strokeStyle = rgba(C.edge, 0.7); ctx.stroke();
    ctx.restore();
  }
  const cryptRim = {
    strip(ctx, len, D, side, C) {
      const rnd = rng(SIDE_SEED[side] * 811), M = stripMap(side, len, D);
      const bank = wave(rnd, len, C.bankW, 5);
      paintStrip(ctx, M, len, cryptPx(C, (u) => bank(u)));
      for (let u = 50 + rnd() * 60; u < len - 50; u += 90 + rnd() * 120) { const [x, y] = M.at(u, bank(u) + 18 + rnd() * 26); graveStone(ctx, rnd, C, x, y, 18 + rnd() * 8); }
      for (let u = 40 + rnd() * 40; u < len - 40; u += 46 + rnd() * 50) {
        const r = 22 + rnd() * 20, [x, y] = M.at(u, 96 + r + rnd() * Math.max(0, D - 96 - r * 2));
        deadTree(ctx, rnd, C, x, y, r);
      }
    },
    corner(ctx, D, corner, C) {
      const rnd = rng(SIDE_SEED[corner] * 823), [ox, oy] = cornerPoint(corner, D);
      paintCorner(ctx, D, ox, oy, cryptPx(C, () => C.bankW));
      const dx = ox === 0 ? 1 : -1, dy = oy === 0 ? 1 : -1, cw = 120, px = ox + dx * cw * 0.7071, py = oy + dy * cw * 0.7071;
      ctx.beginPath(); ctx.arc(px, py, C.portal, 0, TAU); ctx.fillStyle = C.portalCore; ctx.fill(); // Portal: dunkler Kern, gebrochener Doppelring
      ctx.lineWidth = 3; ctx.strokeStyle = C.portalRing;
      for (let L = 0; L < 2; L++) for (let s = 0; s < 3; s++) {
        const a = rnd() * TAU + s * 2.1, R = C.portal * (L ? 0.72 : 1);
        ctx.beginPath(); ctx.arc(px, py, R, a, a + 1.4); ctx.globalAlpha = L ? 0.55 : 0.85; ctx.stroke();
      }
      ctx.globalAlpha = 1;
      deadTree(ctx, rnd, C, ox + dx * (cw + C.portal + 50) * 0.7071 + dx * 30, oy + dy * (cw + C.portal + 50) * 0.7071 - dy * 20, 34);
    },
  };

  // Deko im Feld (flach, dunkel, nie heller als eine Warnung): Grabstein, Schädel, Astkranz, fahles Irrlicht (klein, ohne hellen Kern)
  const cryptDecor = {
    grave: { half: 20, draw(ctx, s, v, C) { graveStone(ctx, rng(5100 + Math.floor(v * 97)), C, 0, 0, s * (0.55 + v * 0.2)); } },
    skull: {
      half: 12,
      draw(ctx, s, v, C) {
        const r = s * (0.16 + v * 0.06);
        ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.9, 0, 0, TAU); ctx.fillStyle = C.skull; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = C.edge; ctx.stroke();
        ctx.fillStyle = C.edge;
        ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.1, r * 0.22, 0, TAU); ctx.arc(r * 0.35, -r * 0.1, r * 0.22, 0, TAU); ctx.fill();
      },
    },
    deadTree: { half: 30, draw(ctx, s, v, C) { deadTree(ctx, rng(5300 + Math.floor(v * 89)), C, 0, 0, s * (0.5 + v * 0.3)); } },
    wisp: {
      half: 10,
      draw(ctx, s, v, C) {
        const r = s * (0.1 + v * 0.05);
        ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, TAU); ctx.fillStyle = rgba(C.wisp, 0.12); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = rgba(C.wisp, 0.45); ctx.fill();
      },
    },
  };

  // ---------- Kristallhöhlen (0.7 WB6, art-director) ----------
  // Boden „Höhlenfels“: matter blaugrauer Fels (Flecken base/variant, feine Risse joint), gedämpfte türkise Mineraladern (Linie + breiter
  // Schein, nie heller als vein), wenige flache Pfützen mit Rand und Glanzstrich – keine Kristalle im Feld (sähen wie Beute aus).
  // Nahtlos: Rauschen periodisch, Adern und Pfützen halten Abstand zum Kachelrand.
  function cave(ctx, size, C) {
    const rnd = rng(7717);
    const nBig = noise2(5, rnd), nMid = noise2(22, rnd), nTex = noise2(90, rnd), nCr = noise2(14, rnd), nCr2 = noise2(30, rnd);
    const B = rgb(C.base), V2 = rgb(C.variant), J = rgb(C.joint);
    const img = ctx.createImageData(size, size), d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const gx = x / size, gy = y / size;
        const q = smooth(0.42, 0.62, nBig(gx * 5, gy * 5));
        const f = 1 + (nMid(gx * 22, gy * 22) - 0.5) * 0.14 + (nTex(gx * 90, gy * 90) - 0.5) * 0.1;
        let r = (B[0] + (V2[0] - B[0]) * q) * f, g = (B[1] + (V2[1] - B[1]) * q) * f, b = (B[2] + (V2[2] - B[2]) * q) * f;
        const c1 = Math.abs(nCr(gx * 14, gy * 14) - 0.5), c2 = Math.abs(nCr2(gx * 30, gy * 30) - 0.5);
        if (c1 < 0.012 || c2 < 0.008) { r = J[0]; g = J[1]; b = J[2]; } // Risse
        else if (c1 < 0.03) { r *= 0.9; g *= 0.9; b *= 0.92; }
        put(d, (y * size + x) * 4, r, g, b);
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let k = 0; k < C.veins; k++) { // Mineraladern: geknickte Linie mit breitem, schwachem Schein
      let x = 90 + rnd() * (size - 180), y = 90 + rnd() * (size - 180), a = rnd() * TAU;
      const pts = [x, y];
      for (let s = 0; s < 6; s++) {
        a += (rnd() - 0.5) * 1.1;
        x = Math.max(60, Math.min(size - 60, x + Math.cos(a) * (26 + rnd() * 30)));
        y = Math.max(60, Math.min(size - 60, y + Math.sin(a) * (26 + rnd() * 30)));
        pts.push(x, y);
      }
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
        ctx.strokeStyle = pass ? rgba(C.vein, 0.45) : rgba(C.veinGlow, 0.25); ctx.lineWidth = pass ? 1.5 : 4; ctx.stroke();
      }
    }
    for (let k = 0; k < C.puddles; k++) { // Pfützen: flach, dunkelblau, Rand, ein Glanzstrich
      const rx = 30 + rnd() * 34, ry = rx * (0.5 + rnd() * 0.25), x = 90 + rnd() * (size - 180), y = 90 + rnd() * (size - 180), rot = rnd() * Math.PI;
      const pts = blob(rnd, 0, 0, 1, 9, 0.16, 1);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(rx, ry);
      polyPath(ctx, pts);
      ctx.restore();
      ctx.fillStyle = rgba(C.puddle, 0.85); ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = rgba(C.puddleRim, 0.6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x - rx * 0.2, y - ry * 0.25, rx * 0.42, ry * 0.16, rot, 0, TAU);
      ctx.fillStyle = rgba(C.shine, 0.35); ctx.fill();
    }
  }

  // Kristallformation von oben: 3–5 längliche Prismen als Fächer (±50°) aus einem Fuß, schwacher Schein, Spitzenfacette heller, dunkle Kanten.
  // matte (Deko im Feld): ohne Schein, gedämpfte Farben.
  function crystalShard(ctx, rnd, C, x, y, r, mag, matte) {
    const body = matte ? (mag ? C.magMatte : C.cyanMatte) : mag ? C.mag : C.cyan;
    const tip = matte ? (mag ? C.magMatteTip : C.cyanMatteTip) : mag ? C.magTip : C.cyanTip;
    const dark = matte ? C.edge : mag ? C.magDark : C.cyanDark;
    if (!matte) {
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6);
      gr.addColorStop(0, mag ? C.magGlow : C.cyanGlow); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, TAU); ctx.fill();
    }
    const n = 3 + Math.floor(rnd() * 3), rot = rnd() * TAU;
    for (let k = 0; k < n; k++) {
      const mid = Math.abs(k - (n - 1) / 2) < 0.6, a = rot + (k / (n - 1) - 0.5) * 1.7 + (rnd() - 0.5) * 0.25, L = r * (mid ? 1.05 : 0.55 + rnd() * 0.35), w = r * (mid ? 0.26 : 0.16 + rnd() * 0.08); // Fächer: Prismen in eine Hauptrichtung, das mittlere am größten
      const c = Math.cos(a), s = Math.sin(a), bx = x + c * r * 0.1, by = y + s * r * 0.1;
      ctx.beginPath();
      ctx.moveTo(bx - s * w, by + c * w);
      ctx.lineTo(bx + c * L * 0.75 - s * w, by + s * L * 0.75 + c * w);
      ctx.lineTo(bx + c * L, by + s * L);
      ctx.lineTo(bx + c * L * 0.75 + s * w, by + s * L * 0.75 - c * w);
      ctx.lineTo(bx + s * w, by - c * w);
      ctx.closePath();
      ctx.fillStyle = body; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = dark; ctx.stroke();
      ctx.beginPath(); // Spitzenfacette
      ctx.moveTo(bx + c * L * 0.75 - s * w, by + s * L * 0.75 + c * w); ctx.lineTo(bx + c * L, by + s * L); ctx.lineTo(bx + c * L * 0.62, by + s * L * 0.62); ctx.closePath();
      ctx.fillStyle = tip; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(x, y, r * 0.2, 0, TAU); ctx.fillStyle = dark; ctx.fill();
  }
  function stalagmite(ctx, rnd, C, x, y, r) { // Tropfstein von oben: dunkler Schatten mit hellerer Spitze, nur am Rand
    ctx.beginPath(); ctx.arc(x + 3, y + 4, r, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = C.drip; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = C.edge; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.15, r * 0.4, 0, TAU); ctx.fillStyle = C.dripTip; ctx.fill();
  }
  const caveRim = {
    strip(ctx, len, D, side, C) {
      const rnd = rng(SIDE_SEED[side] * 829), M = stripMap(side, len, D);
      const bank = wave(rnd, len, C.bankW, 5);
      paintStrip(ctx, M, len, cryptPx(C, (u) => bank(u)));
      for (let u = 40 + rnd() * 50; u < len - 40; u += 60 + rnd() * 80) { const [x, y] = M.at(u, bank(u) + 14 + rnd() * 20); stalagmite(ctx, rnd, C, x, y, 6 + rnd() * 6); }
      for (let u = 60 + rnd() * 60; u < len - 60; u += 70 + rnd() * 90) {
        const r = 22 + rnd() * 22, [x, y] = M.at(u, 90 + r + rnd() * Math.max(0, D - 90 - r * 2));
        crystalShard(ctx, rnd, C, x, y, r, rnd() < 0.34, false);
      }
    },
    corner(ctx, D, corner, C) {
      const rnd = rng(SIDE_SEED[corner] * 839), [ox, oy] = cornerPoint(corner, D);
      paintCorner(ctx, D, ox, oy, cryptPx(C, () => C.bankW));
      const dx = ox === 0 ? 1 : -1, dy = oy === 0 ? 1 : -1;
      crystalShard(ctx, rnd, C, ox + dx * 100, oy + dy * 100, 48, corner % 2 === 1, false);
      stalagmite(ctx, rnd, C, ox + dx * 160, oy + dy * 60, 9);
      stalagmite(ctx, rnd, C, ox + dx * 60, oy + dy * 160, 8);
    },
  };

  // Deko im Feld (matt, nie über 45 % Helligkeit, kein weißer Punkt, keine Lichtsäule): Kristallgruppe, Stein, kleine Pfütze
  const caveDecor = {
    crystalCluster: { half: 26, draw(ctx, s, v, C) { const rnd = rng(5500 + Math.floor(v * 97)); crystalShard(ctx, rnd, C, 0, 0, s * (0.35 + v * 0.15), v > 0.62, true); } },
    stone: {
      half: 16,
      draw(ctx, s, v, C) {
        const rnd = rng(5600 + Math.floor(v * 89)), pts = blob(rnd, 0, 0, s * (0.2 + v * 0.1), 7, 0.25, 1);
        polyPath(ctx, pts); ctx.fillStyle = C.stone; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = C.edge; ctx.stroke();
        ctx.beginPath(); ctx.arc(-s * 0.06, -s * 0.07, s * 0.09, 0, TAU); ctx.fillStyle = C.stoneTop; ctx.fill();
      },
    },
    puddle: {
      half: 24,
      draw(ctx, s, v, C) {
        const rx = s * (0.35 + v * 0.15), ry = rx * 0.55;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, v * 3, 0, TAU); ctx.fillStyle = rgba(C.puddle, 0.85); ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = rgba(C.puddleRim, 0.6); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-rx * 0.2, -ry * 0.25, rx * 0.4, ry * 0.15, v * 3, 0, TAU); ctx.fillStyle = rgba(C.shine, 0.35); ctx.fill();
      },
    },
  };

  G.worldLooks = Object.freeze({
    ground: { basalt, voidTiles, meadow, snowfield, crypt, cave },
    rims: { lavaRim, voidRim, groveRim, iceRim, cryptRim, caveRim },
    decor: { basalt: basaltDecor, void: voidDecor, grove: groveDecor, frost: frostDecor, crypt: cryptDecor, cave: caveDecor },
    arena,
  });
})();
