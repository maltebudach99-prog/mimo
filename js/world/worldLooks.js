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
      const nT = noise2(64, rng(301)), nV = noise2(40, rng(302)), nS = noise2(28, rng(303)); // gleiche Muster an allen Seiten (Ecken)
      const cliffW = wave(rnd, len, C.cliffW, 5), l1 = wave(rnd, len, C.lava1, 16), l2 = wave(rnd, len, C.lava2, 30);
      const img = ctx.createImageData(M.W, M.H), d = img.data;
      for (let cy = 0; cy < M.H; cy++) {
        for (let cx = 0; cx < M.W; cx++) {
          const [u, w] = M.uw(cx + 0.5, cy + 0.5), gu = u / len; // Rauschen nahtlos über u = 0 … len (Perioden 64/40/28): Ecken schließen ohne Naht an
          lavaPixel(d, (cy * M.W + cx) * 4, Cl, w, cliffW(u), l1(u), l2(u), nT(gu * 64, w / 16), nV(gu * 40 + w / 90, w / 9), nS(gu * 28, w / 24));
        }
      }
      ctx.putImageData(img, 0, 0);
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
      const nT = noise2(64, rng(301)), nV = noise2(40, rng(302)), nS = noise2(28, rng(303)); // dieselben Muster wie in den Randstreifen
      const img = ctx.createImageData(D, D), d = img.data, t1 = new Uint8ClampedArray(4), t2 = new Uint8ClampedArray(4);
      // Die Ecke führt beide Randstreifen über die Bogenlänge ab ihrer Kante weiter (gleiche Rauschkoordinaten, auch in der Richtung stetig:
      // Streifenanfang u = 0 → rückwärts, Streifenende u = len → vorwärts), um die Diagonale weich gemischt. Dieselben Adern und Krustenschollen
      // wie im Streifen, ohne Naht und ohne Spiegelung – eine glatte Kurve läse sich wie ein Warnring (art-director 24.12.2026).
      const sh = ox === 0 ? 1 : -1, sv = oy === 0 ? 1 : -1, Q = Math.PI / 2;
      const along = (t, g, w) => lavaPixel(t, 0, Cl, w, C.cliffW, C.lava1, C.lava2, nT(g * 64, w / 16), nV(g * 40 + w / 90, w / 9), nS(g * 28, w / 24));
      for (let cy = 0; cy < D; cy++) {
        for (let cx = 0; cx < D; cx++) {
          const px = Math.abs(cx + 0.5 - ox), py = Math.abs(cy + 0.5 - oy), w = Math.hypot(px, py), k = (cy * D + cx) * 4;
          const a = Math.atan2(px, py), b = smooth(0.35, 0.65, a / Q); // a = 0 an der Kante zum Streifen oben/unten, π/2 an der zum Streifen links/rechts
          if (b < 1) along(t1, (sh * a * w) / 1024, w);
          if (b > 0) along(t2, (sv * (Q - a) * w) / 1024, w);
          if (b <= 0) put(d, k, t1[0], t1[1], t1[2]);
          else if (b >= 1) put(d, k, t2[0], t2[1], t2[2]);
          else put(d, k, t1[0] + (t2[0] - t1[0]) * b, t1[1] + (t2[1] - t1[1]) * b, t1[2] + (t2[2] - t1[2]) * b);
        }
      }
      ctx.putImageData(img, 0, 0);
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

  G.worldLooks = Object.freeze({
    ground: { basalt },
    rims: { lavaRim },
    decor: { basalt: basaltDecor },
  });
})();
