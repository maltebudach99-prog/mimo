// Maler der „Versunkenen Sonnenzitadelle“ (0.10 D3b): Boden, Wände, Sperren, Steine und Schmuck in die Bildkacheln der Szene
// (js/world/dungeonScene.js). Daten js/data/dungeonLook.js, Steine js/systems/dungeonProps.js. Alles hängt nur vom Startwert und
// von Weltkoordinaten ab: benachbarte Bildkacheln passen nahtlos, nichts wiederholt sich sichtbar.
// Der Konstruktor sammelt einmal je Karte alle Stücke (Wandsteine, Ecken, Steine, Schmuck) und ordnet sie den Bildkacheln zu;
// paint() zeichnet nur, was den Ausschnitt berührt. Lichtschein und Tropfen (renderMotion) laufen je Bild über fertige Bilder.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // ---------- Zufall und Rauschen aus Koordinaten ----------
  function h2(x, y, s) {
    let h = Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(s | 0, 83492791);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y, s) { // stetiges Rauschen 0…1
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // ---------- Farben ----------
  const rgbCache = new Map();
  function rgb(hex) {
    let c = rgbCache.get(hex);
    if (!c) { const n = parseInt(hex.slice(1), 16); c = [n >> 16, (n >> 8) & 255, n & 255]; rgbCache.set(hex, c); }
    return c;
  }
  const css = (c, a) => 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')';
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const shade = (c, f) => (f > 0 ? mixc(c, [255, 255, 255], f) : mixc(c, [0, 0, 0], -f));

  function poly(g, p) {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
  }
  function body(g, p, fill, ink, lw) {
    poly(g, p);
    g.fillStyle = fill;
    g.fill();
    if (ink) { g.strokeStyle = ink; g.lineWidth = lw || 3; g.lineJoin = 'round'; g.stroke(); }
  }
  function disc(g, x, y, r, fill, ink, lw) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (ink) { g.strokeStyle = ink; g.lineWidth = lw || 3; g.stroke(); }
  }
  function line(g, p, col, lw) {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
  }
  function blob(r, x, y, rx, ry, n, rough) { // unregelmäßige Form um (x, y)
    const p = [], a0 = r() * TAU;
    for (let k = 0; k < n; k++) { const a = a0 + (k + (r() - 0.5) * 0.5) / n * TAU, f = 1 - r() * rough; p.push(x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f); }
    return p;
  }
  function inset(p, x, y, f, dx, dy) {
    const o = [];
    for (let i = 0; i < p.length; i += 2) o.push(x + (p[i] - x) * f + dx, y + (p[i + 1] - y) * f + dy);
    return o;
  }
  function smooth(g, p) { // weiche geschlossene Form
    const n = p.length;
    g.beginPath();
    g.moveTo((p[n - 2] + p[0]) / 2, (p[n - 1] + p[1]) / 2);
    for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[j]) / 2, (p[i + 1] + p[j + 1]) / 2); }
    g.closePath();
  }

  // ---------- Bilder, einmal je Sitzung ----------
  const SPIKES = [[-0.48, -0.48], [0.48, -0.48], [0, 0], [-0.48, 0.48], [0.48, 0.48]]; // Löcher einer Stachelplatte
  const GRAIN = 512;
  let grainImg = null, softImg = null;
  function grain() { // feine Körnung und Flecken (Schwarz/Weiß mit Deckkraft), nahtlos wiederholbar
    if (grainImg) return grainImg;
    const cv = document.createElement('canvas');
    cv.width = cv.height = GRAIN;
    const c = cv.getContext('2d'), im = c.createImageData(GRAIN, GRAIN), d = im.data;
    const oct = (x, y, cells, s) => { // Rauschen mit Rand-Umbruch
      const q = cells / GRAIN, fx0 = x * q, fy0 = y * q, xi = Math.floor(fx0), yi = Math.floor(fy0), fx = fx0 - xi, fy = fy0 - yi;
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), x2 = (xi + 1) % cells, y2 = (yi + 1) % cells;
      const a = h2(xi, yi, s), b = h2(x2, yi, s), e = h2(xi, y2, s), f = h2(x2, y2, s);
      return a + (b - a) * u + (e - a) * v + (a - b - e + f) * u * v;
    };
    for (let y = 0; y < GRAIN; y++) for (let x = 0; x < GRAIN; x++) {
      const v = oct(x, y, 6, 1) * 0.34 + oct(x, y, 17, 2) * 0.28 + oct(x, y, 53, 3) * 0.2 + h2(x, y, 4) * 0.18 - 0.5;
      const i = (y * GRAIN + x) * 4, w = v > 0 ? 255 : 0;
      d[i] = d[i + 1] = d[i + 2] = w;
      d[i + 3] = Math.min(90, Math.abs(v) * (v > 0 ? 150 : 330));
    }
    c.putImageData(im, 0, 0);
    grainImg = cv;
    return cv;
  }
  function soft() { // weicher runder Verlauf (weiß), wird je Farbe eingefärbt
    if (softImg) return softImg;
    softImg = new Map();
    return softImg;
  }
  function glow(hex) {
    const M = soft();
    let cv = M.get(hex);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      const c = cv.getContext('2d'), gr = c.createRadialGradient(64, 64, 0, 64, 64, 64), q = rgb(hex);
      gr.addColorStop(0, css(q, 1)); gr.addColorStop(0.35, css(q, 0.55)); gr.addColorStop(0.7, css(q, 0.14)); gr.addColorStop(1, css(q, 0));
      c.fillStyle = gr;
      c.fillRect(0, 0, 128, 128);
      M.set(hex, cv);
    }
    return cv;
  }

  // ---------- Feste Steine (kräftig, dunkler Fuß, 3 px Kontur) ----------
  const DRAW = {
    shadow(g, x, y, rx, ry) { g.fillStyle = 'rgba(0,0,0,0.42)'; g.beginPath(); g.ellipse(x + 5, y + 8, rx * 1.1, ry * 1.06, 0, 0, TAU); g.fill(); },
    boulder(g, r, x, y, rad, S, ink, ry) { // ein Felsbrocken: Fuß, Körper, helle Deckfläche, Kanten, Risse
      const p = blob(r, x, y, rad * 1.04, (ry || rad) * 1.02, 8, 0.2);
      body(g, inset(p, x, y, 1, 2, 6), css(shade(rgb(S.dark), -0.35)), ink, 3);
      body(g, p, S.base, ink, 3);
      const top = inset(p, x, y, 0.74, -rad * 0.07, -rad * 0.13);
      body(g, top, css(mixc(rgb(S.base), rgb(S.hi), 0.55)), null);
      g.save();
      poly(g, p); g.clip();
      for (let i = 0; i < p.length; i += 2) line(g, [p[i], p[i + 1], top[i], top[i + 1]], css(rgb(S.dark), 0.75), 2); // Kanten zwischen den Flächen
      poly(g, [p[0], p[1], top[0], top[1], top[2], top[3], p[2], p[3]]); g.fillStyle = css(rgb(S.dark), 0.3); g.fill();
      poly(g, top); g.strokeStyle = css(rgb(S.hi), 0.9); g.lineWidth = 2; g.stroke();
      let cx = x + (r() - 0.5) * rad * 0.7, cy = y - rad * 0.55; // Riss
      const c = [cx, cy];
      for (let k = 0; k < 3; k++) { cx += (r() - 0.5) * rad * 0.5; cy += rad * (0.18 + r() * 0.2); c.push(cx, cy); }
      line(g, c, css(rgb(S.dark), 0.95), 2);
      for (let k = 0; k < 6; k++) { g.fillStyle = css(rgb(k & 1 ? S.dark : S.hi), 0.45); g.fillRect(x + (r() - 0.5) * rad * 1.3, y + (r() - 0.5) * rad * 1.2, 3, 2); }
      g.restore();
    },
    rock(g, r, p, L, ink) {
      const S = L.stone, R = p.r;
      DRAW.shadow(g, p.x, p.y, R, R * 0.95);
      const a = r() * TAU, side = r() < 0.5 ? -1 : 1; // ein großer Brocken, ein mittlerer davor, wenige Splitter auf einer Seite
      DRAW.boulder(g, r, p.x - side * R * 0.16, p.y - R * 0.1, R * 0.86, S, ink, R * (0.68 + r() * 0.14));
      DRAW.boulder(g, r, p.x + side * R * 0.58, p.y + R * 0.34, R * (0.4 + r() * 0.1), S, ink, R * 0.36);
      if (r() < 0.6) DRAW.boulder(g, r, p.x - side * R * 0.5, p.y + R * 0.66, R * 0.24, S, ink);
      for (let k = 0; k < 3; k++) { const b = a + k * 0.42, d = R * (1.05 + r() * 0.3), q = R * (0.07 + r() * 0.09); DRAW.boulder(g, r, p.x + Math.cos(b) * d, p.y + Math.sin(b) * d, q, S, ink); }
      if (p.wing === 'glocke' || p.wing === 'mitte') DRAW.mossOn(g, r, p.x - R * 0.3, p.y - R * 0.35, R * 0.34, L);
    },
    mossOn(g, r, x, y, s, L) { for (let k = 0; k < 9; k++) disc(g, x + (r() - 0.5) * s * 2, y + (r() - 0.5) * s * 1.2, s * (0.12 + r() * 0.18), css(shade(rgb(L.floor.joint), r() * 0.3 - 0.15), 0.85)); },
    pillar(g, r, p, L, ink) { // eckiger Sockel, runde Säule von oben, Risse (b11)
      const S = L.stone, R = p.r, x = p.x, y = p.y, q = R * 0.94;
      DRAW.shadow(g, x, y + 4, R * 1.02, R);
      body(g, [x - q, y - q * 0.7, x + q, y - q * 0.7, x + q, y + q * 1.08, x - q, y + q * 1.08], S.dark, ink, 3);
      body(g, [x - q + 3, y - q * 0.7 + 3, x + q - 3, y - q * 0.7 + 3, x + q - 3, y + q * 0.8, x - q + 3, y + q * 0.8], S.base, null);
      disc(g, x, y + R * 0.1, R * 0.86, S.dark, ink, 3);
      disc(g, x, y - R * 0.14, R * 0.86, css(mixc(rgb(S.base), rgb(S.hi), 0.35)), ink, 3);
      g.beginPath(); g.arc(x, y - R * 0.14, R * 0.74, Math.PI * 0.95, Math.PI * 1.75); g.strokeStyle = S.hi; g.lineWidth = 3; g.stroke();
      disc(g, x, y - R * 0.14, R * 0.5, null, css(rgb(S.dark), 0.55), 2);
      const cy = y - R * 0.14;
      for (let k = 0; k < 3; k++) { const a = r() * TAU, l = R * 0.78; line(g, [x + (r() - 0.5) * 6, cy + (r() - 0.5) * 6, x + Math.cos(a + 0.3) * l * 0.5, cy + Math.sin(a + 0.3) * l * 0.5, x + Math.cos(a) * l, cy + Math.sin(a) * l], css(rgb(S.dark), 0.95), 2.2); }
      if (r() < 0.5) { const a = r() * TAU; body(g, blob(r, x + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78, 9, 8, 5, 0.3), S.dark, ink, 2); }
      if (p.wing === 'glocke' || p.wing === 'mitte') DRAW.mossOn(g, r, x - q * 0.7, y + q * 0.8, R * 0.2, L);
    },
    statue(g, r, p, L, ink) { // zerbrochene Statue: Helm, Rumpf, Brocken (b11)
      const S = L.stone, x = p.x, y = p.y, k = p.w / 120;
      DRAW.shadow(g, x, y, p.w / 2, p.h / 2);
      g.save();
      g.translate(x + 24 * k, y + 2 * k); g.rotate(-0.16 + r() * 0.1); g.scale(k, k);
      body(g, [-34, -20, -14, -30, 20, -31, 36, -16, 33, -2, 26, 24, -12, 30, -32, 14], S.dark, ink, 3);
      body(g, [-33, -21, -14, -30, 20, -31, 35, -17, 28, 12, -10, 20, -31, 6], S.base, ink, 2.5);
      line(g, [-25, -16, -12, -24, 18, -25], S.hi, 3);
      line(g, [-20, 2, 0, -8, 22, -4], S.dark, 2.5); line(g, [0, -8, -2, 18], S.dark, 2.5); line(g, [-14, -22, -8, -12, -16, -2], S.dark, 2);
      g.restore();
      g.save();
      g.translate(x - 34 * k, y - 3 * k); g.rotate(0.2); g.scale(k, k);
      disc(g, 0, 4, 25, S.dark, ink, 3);
      disc(g, 0, 0, 24, css(mixc(rgb(S.base), rgb(S.hi), 0.25)), ink, 3);
      disc(g, 0, -24, 6, S.base, ink, 2.5);
      g.beginPath(); g.arc(0, 0, 18, Math.PI * 1.05, Math.PI * 1.7); g.strokeStyle = S.hi; g.lineWidth = 3; g.stroke();
      line(g, [-22, 2, 22, 2], S.dark, 3);
      for (const d of [-10, 0, 10]) line(g, [d, 8, d, 17], '#14151b', 4);
      g.restore();
      for (let n = 0; n < 5; n++) DRAW.boulder(g, r, x + (r() - 0.5) * p.w * 0.95, y + (n & 1 ? 1 : -1) * p.h * (0.34 + r() * 0.12), 6 + r() * 5, S, ink);
    },
    rubble(g, r, p, L, ink) { // Trümmerhaufen: Mauerblöcke durcheinander
      const S = L.stone;
      DRAW.shadow(g, p.x, p.y, p.w / 2, p.h / 2);
      for (let n = 0; n < 6; n++) {
        const bx = p.x + (n % 3 - 1) * p.w * 0.31 + (r() - 0.5) * 10, by = p.y + (n < 3 ? -1 : 1) * p.h * 0.22 + (r() - 0.5) * 8, w = 17 + r() * 7, h = 12 + r() * 5;
        g.save();
        g.translate(bx, by); g.rotate((r() - 0.5) * 1.5);
        body(g, [-w, -h + 5, w, -h + 5, w, h + 6, -w, h + 6], S.dark, ink, 3);
        body(g, [-w, -h, w - 4, -h, w, -h + 5, w, h, -w, h], n & 1 ? S.base : css(mixc(rgb(S.base), rgb(S.hi), 0.3)), ink, 2.5);
        line(g, [-w + 4, -h + 4, w - 7, -h + 4], S.hi, 2.5);
        if (r() < 0.6) line(g, [-w * 0.2, -h + 2, 0, 0, -w * 0.3, h - 2], S.dark, 2);
        g.restore();
      }
      for (let n = 0; n < 5; n++) DRAW.boulder(g, r, p.x + (r() - 0.5) * p.w, p.y + (r() - 0.5) * p.h, 5 + r() * 5, S, ink);
    },
    bell(g, r, p, L, ink) { // gestürzte Bronzeglocke mit Grünspan
      const k = p.w / 92, flip = r() < 0.5 ? -1 : 1;
      DRAW.shadow(g, p.x, p.y, p.w / 2, p.h / 2);
      g.save();
      g.translate(p.x, p.y); g.scale(flip * k, k); g.rotate((r() - 0.5) * 0.24);
      const shape = () => { g.beginPath(); g.moveTo(-36, -17); g.bezierCurveTo(-4, -20, 12, -25, 36, -35); g.quadraticCurveTo(42, 0, 36, 35); g.bezierCurveTo(12, 25, -4, 20, -36, 17); g.quadraticCurveTo(-42, 0, -36, -17); g.closePath(); };
      body(g, [-46, -20, -36, -20, -36, 20, -46, 20], '#54503f', ink, 3);
      shape(); g.fillStyle = '#6c6549'; g.fill(); g.strokeStyle = ink; g.lineWidth = 3.5; g.stroke();
      g.save(); shape(); g.clip();
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-50, 10, 100, 40);
      g.fillStyle = 'rgba(214,206,160,0.35)'; g.beginPath(); g.ellipse(-4, -13, 34, 5, -0.14, 0, TAU); g.fill();
      for (let n = 0; n < 13; n++) { g.fillStyle = n % 3 ? 'rgba(86,160,136,0.75)' : 'rgba(132,196,170,0.7)'; smooth(g, blob(r, -34 + r() * 66, (r() - 0.5) * 60, 4 + r() * 8, 3 + r() * 6, 6, 0.4)); g.fill(); }
      line(g, [-18, -24, -16, 24], '#3e3a2a', 2.5); line(g, [14, -32, 18, 32], '#3e3a2a', 2.5); line(g, [18, -32, 22, 32], '#a49a72', 2);
      g.restore();
      g.beginPath(); g.ellipse(36, 0, 14, 33, 0, 0, TAU); g.fillStyle = '#15140f'; g.fill(); g.strokeStyle = '#8fb39f'; g.lineWidth = 3; g.stroke();
      disc(g, 37, 7, 6.5, '#8f8763', ink, 2.5);
      disc(g, -50, 0, 6, null, ink, 6); disc(g, -50, 0, 6, null, '#8f8763', 2.5);
      g.restore();
      for (let n = 0; n < 3; n++) DRAW.boulder(g, r, p.x + (r() - 0.5) * p.w, p.y + p.h * (0.44 + r() * 0.08), 5 + r() * 4, L.stone, ink);
    },
    crystal(g, r, p, L, ink) { // Kristallgruppe (b19): Spitzen mit Facetten, Fuß aus Fels
      const R = p.r, x = p.x, y = p.y + R * 0.3;
      DRAW.shadow(g, p.x, p.y + 4, R, R * 0.9);
      for (let n = 0; n < 5; n++) { const a = n / 5 * TAU + r(); DRAW.boulder(g, r, p.x + Math.cos(a) * R * 0.72, p.y + R * 0.2 + Math.sin(a) * R * 0.55, R * (0.2 + r() * 0.1), L.stone, ink); }
      const n = 5, order = [1, 3, 0, 4, 2]; // hintere zuerst
      for (const k of order) {
        const t = (k - (n - 1) / 2) / 2, lean = t * 0.5 + (r() - 0.5) * 0.5, l = R * (1.4 - Math.abs(t) * 0.5) * (0.6 + r() * 0.5), w = R * (0.22 + r() * 0.11);
        g.save();
        g.translate(x + t * R * 0.66 + (r() - 0.5) * R * 0.2, y + (k & 1 ? -0.18 : 0.22) * R + (r() - 0.5) * R * 0.2); g.rotate(lean);
        const c1 = '#cdeafb', c2 = '#86bede', c3 = '#4f86aa';
        body(g, [-w, 0, -w * 1.08, -l * 0.62, 0, -l, w * 1.08, -l * 0.66, w, 0, 0, w * 0.7], c2, ink, 3);
        poly(g, [-w, 0, -w * 1.08, -l * 0.62, 0, -l, -w * 0.15, -l * 0.58, 0, w * 0.7]); g.fillStyle = c1; g.fill();
        poly(g, [w * 0.45, -l * 0.6, w * 1.08, -l * 0.66, w, 0, w * 0.4, w * 0.35]); g.fillStyle = c3; g.fill();
        line(g, [-w * 0.62, -l * 0.12, -w * 0.66, -l * 0.55], '#f6fcff', 2.5);
        line(g, [0, -l, -w * 0.15, -l * 0.58, 0, w * 0.5], 'rgba(40,78,108,0.8)', 1.6);
        poly(g, [-w, 0, -w * 1.08, -l * 0.62, 0, -l, w * 1.08, -l * 0.66, w, 0, 0, w * 0.7]); g.strokeStyle = ink; g.lineWidth = 2.5; g.stroke();
        g.restore();
      }
    },
    plate(g, r, x, y, w, h, a, ink) { // zerbrochene Spiegelplatte mit dunklem Rahmen und Nieten (b19)
      g.save();
      g.translate(x, y); g.rotate(a);
      const p = [-w / 2, -h * 0.28, -w * 0.3, -h / 2, w * 0.34, -h * 0.48, w / 2, -h * 0.12, w * 0.4, h * 0.42, -w * 0.16, h / 2, -w * 0.46, h * 0.26];
      body(g, inset(p, 0, 0, 1, 2, 12), '#2b2f42', ink, 3);
      body(g, p, '#4a4f63', ink, 3);
      const q = inset(p, 0, 0, 0.84, 0, 0);
      body(g, q, '#8f99b6', ink, 2);
      g.save(); poly(g, q); g.clip();
      for (let k = -2; k < 4; k++) { const o = k * w * 0.24 + r() * 8; g.fillStyle = k & 1 ? 'rgba(226,232,248,0.55)' : 'rgba(196,205,230,0.35)'; poly(g, [o, -h, o + w * 0.11, -h, o + w * 0.11 - h * 0.8, h, o - h * 0.8, h]); g.fill(); }
      const c = [(r() - 0.5) * w * 0.3, (r() - 0.5) * h * 0.3];
      for (let k = 0; k < 4; k++) { const b = k * 1.6 + r(); line(g, [c[0], c[1], c[0] + Math.cos(b) * w * 0.25, c[1] + Math.sin(b + 0.3) * h * 0.3, c[0] + Math.cos(b) * w * 0.6, c[1] + Math.sin(b) * h * 0.7], 'rgba(40,46,70,0.8)', 1.6); }
      g.restore();
      for (let i = 0; i < p.length; i += 4) disc(g, p[i] * 0.94, p[i + 1] * 0.94, 4, '#aab1c6', ink, 2);
      g.restore();
    },
    mirror(g, r, p, L, ink) {
      DRAW.shadow(g, p.x, p.y, p.w / 2, p.h / 2);
      DRAW.plate(g, r, p.x, p.y, p.w, p.h * 1.08, (r() - 0.5) * 0.12, ink);
      for (let n = 0; n < 4; n++) body(g, blob(r, p.x + (r() - 0.5) * p.w, p.y + p.h * (0.46 + r() * 0.1), 5 + r() * 4, 4 + r() * 3, 4, 0.4), '#a8b2cf', ink, 2);
    },
    mirrorCorner(g, r, p, L, ink) {
      const R = p.r, a = (p.corner === 1 || p.corner === 4 ? -1 : 1) * 0.75;
      DRAW.shadow(g, p.x, p.y, R, R * 0.9);
      DRAW.boulder(g, r, p.x - R * 0.5, p.y + R * 0.45, R * 0.34, L.stone, ink);
      DRAW.boulder(g, r, p.x + R * 0.52, p.y + R * 0.4, R * 0.3, L.stone, ink);
      DRAW.plate(g, r, p.x, p.y, R * 1.9, R * 1.15, a, ink);
    },
  };

  // ---------- Besondere Räume (N4): Truhe, Händlerstand, Strahlsockel ----------
  DRAW.chest = function (g, r, p, L, ink) { // Steintruhe mit Metallbändern (b11), offen mit hellem Inneren
    const x = p.x, y = p.y, w = p.w / 2, h = p.h / 2, B = '#4d6288', BH = '#7f97bf', BD = '#2f3e5a', M = '#a7adbb', MH = '#dfe3ea';
    DRAW.shadow(g, x, y + 2, w, h);
    if (p.open) {
      body(g, [x - w, y - h - 10, x + w, y - h - 10, x + w - 3, y - 4, x - w + 3, y - 4], BD, ink, 3.5); // Deckel nach hinten
      line(g, [x - w + 7, y - h - 4, x + w - 7, y - h - 4], M, 4);
      body(g, [x - w, y - 8, x + w, y - 8, x + w, y + h, x - w, y + h], B, ink, 3.5);
      body(g, [x - w + 7, y - 6, x + w - 7, y - 6, x + w - 9, y + 8, x - w + 9, y + 8], '#141724', ink, 2.5);
    } else {
      body(g, [x - w, y - 4, x + w, y - 4, x + w, y + h, x - w, y + h], B, ink, 3.5);
      body(g, [x - w, y - 6, x - w + 5, y - h - 2, x - w + 16, y - h - 8, x + w - 16, y - h - 8, x + w - 5, y - h - 2, x + w, y - 6, x + w, y + 2, x - w, y + 2], BH, ink, 3.5);
      line(g, [x - w + 15, y - h - 4, x + w - 15, y - h - 4], '#b5c6e2', 3);
      for (const u of [-0.42, 0.42]) line(g, [x + u * w, y - h - 6, x + u * w, y], BD, 2);
    }
    for (const u of [-1, 1]) { body(g, [x + u * w, y - (p.open ? 8 : h - 2), x + u * (w - 11), y - (p.open ? 8 : h + 6), x + u * (w - 11), y + h, x + u * w, y + h], M, ink, 2.5); line(g, [x + u * (w - 4), y, x + u * (w - 4), y + h - 4], MH, 2); }
    body(g, [x - w, y + 2, x + w, y + 2, x + w, y + 9, x - w, y + 9], M, ink, 2.5);
    body(g, [x - 10, y - 4, x + 10, y - 4, x + 10, y + 16, x - 10, y + 16], MH, ink, 2.5);
    disc(g, x, y + 4, 3.4, ink); line(g, [x, y + 5, x, y + 11], ink, 3);
  };
  DRAW.grate = function (g, r, p, L, ink) { // Fallgitter in der Mauer (Varkalon rammt sich darin fest)
    g.save(); g.translate(p.x, p.y); if (p.side) g.rotate(Math.PI / 2);
    const w = (p.side ? p.h : p.w) / 2, h = 17;
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(-w, -h - 4, w * 2, h * 2 + 12);
    for (let u = -w + 16; u < w - 8; u += 22) { body(g, [u - 4.5, -h - 3, u + 4.5, -h - 3, u + 4.5, h + 3, u - 4.5, h + 3], '#4d5563', ink, 2.5); line(g, [u - 1.5, -h, u - 1.5, h], '#aeb9cb', 1.8); }
    for (const v of [-8, 8]) { body(g, [-w + 4, v - 4, w - 4, v - 4, w - 4, v + 4, -w + 4, v + 4], '#5b6473', ink, 2.5); line(g, [-w + 10, v - 1.5, w - 10, v - 1.5], '#c3ccdb', 1.6); }
    for (const u of [-w, w]) { body(g, [u - 13, -h - 8, u + 13, -h - 8, u + 13, h + 8, u - 13, h + 8], L.stone.base, ink, 3); line(g, [u - 8, -h - 4, u + 8, -h - 4], L.stone.hi, 2.4); }
    g.restore();
  };
  DRAW.emitter = function (g, r, p, L, ink) { // Sockel der Lichtstrahlfalle (b11)
    const R = p.r;
    DRAW.shadow(g, p.x, p.y, R, R);
    body(g, [p.x - R, p.y - R * 0.6, p.x + R, p.y - R * 0.6, p.x + R, p.y + R * 1.1, p.x - R, p.y + R * 1.1], L.stone.dark, ink, 3);
    disc(g, p.x, p.y - 2, R * 0.9, L.stone.base, ink, 3);
    line(g, [p.x - 9, p.y - 11, p.x + 9, p.y + 7], L.stone.dark, 3); line(g, [p.x + 9, p.y - 11, p.x - 9, p.y + 7], L.stone.dark, 3);
    disc(g, p.x, p.y - 2, 5.5, '#3a1512', ink, 2);
  };
  DRAW.stall = function (g, r, p, L, ink) { // Glimmhuts Stand (b10): Theke, blaues Tuch, Laterne; dahinter sein Pilzhut
    const x = p.x, y = p.y, w = p.w / 2, h = p.h / 2;
    DRAW.shadow(g, x, y + 6, w, h * 1.1);
    for (const u of [-1, 1]) body(g, [x + u * w - 9, y - h - 34, x + u * w + 9, y - h - 34, x + u * w + 9, y + h, x + u * w - 9, y + h], L.stone.base, ink, 3);
    disc(g, x - 6, y - 26, 21, '#8a4a6c', ink, 3.5); // Glimmhut von oben: Hut, Punkte, Augen
    for (const [a, b, c] of [[-16, -32, 4.5], [-2, -38, 4], [6, -27, 4.5], [-9, -20, 3.5]]) disc(g, x + a, y + b, c, '#e8f6f2');
    g.beginPath(); g.arc(x - 6, y - 26, 16, Math.PI * 1.05, Math.PI * 1.6); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2.5; g.stroke();
    body(g, [x - 16, y - 13, x + 4, y - 13, x + 2, y - 3, x - 14, y - 3], '#f0e2cc', ink, 2.5); disc(g, x - 11, y - 8, 1.8, ink); disc(g, x - 1, y - 8, 1.8, ink);
    body(g, [x - w + 12, y - 2, x + w - 12, y - 2, x + w - 12, y + h, x - w + 12, y + h], css(shade(rgb(L.stone.dark), -0.1)), ink, 3.5); // Theke
    body(g, [x - w + 8, y - 6, x + w - 8, y - 6, x + w - 8, y + 13, x - w + 8, y + 13], L.stone.base, ink, 3);
    line(g, [x - w + 14, y - 2, x + w - 14, y - 2], L.stone.hi, 2.5);
    for (const [a, c, d] of [[-52, '#7fc0a8', 6], [-36, '#9cc8e6', 5], [30, '#dfe3ea', 6]]) { body(g, [x + a - d, y + 7, x + a - d, y - 3, x + a - 2, y - 7, x + a - 2, y - 12, x + a + 2, y - 12, x + a + 2, y - 7, x + a + d, y - 3, x + a + d, y + 7], c, ink, 2.2); line(g, [x + a - d + 3, y - 1, x + a - d + 3, y + 4], '#ffffff', 1.6); } // Fläschchen
    const q = [x - w - 6, y - h - 40, x + w + 6, y - h - 40, x + w + 2, y - h - 14, x + w * 0.62, y - h - 2, x + w * 0.25, y - h - 9, x - w * 0.2, y - h + 1, x - w * 0.6, y - h - 8, x - w - 2, y - h - 4];
    body(g, q, '#3d5c94', ink, 3.5); g.save(); poly(g, q); g.clip(); // Tuch
    for (let k = -4; k < 5; k++) { line(g, [x + k * 24, y - h - 40, x + k * 26 + 5, y - h + 4], 'rgba(20,32,62,0.55)', 4); line(g, [x + k * 24 + 8, y - h - 40, x + k * 26 + 12, y - h + 4], 'rgba(150,180,230,0.4)', 3); }
    line(g, [x - w, y - h - 37, x + w, y - h - 37], '#8fabdc', 3); g.restore();
    disc(g, x + w - 24, y - 8, 9, '#fff0d0', ink, 3); line(g, [x + w - 24, y - 17, x + w - 24, y - 24], ink, 3); // Laterne
  };

  // ---------- Flacher Schmuck (blass, ohne dunklen Fuß) ----------
  const FLAT = {
    pebbles(g, r, f, L) {
      for (let n = 0; n < 5; n++) {
        const x = f.x + (r() - 0.5) * f.size * 2.4, y = f.y + (r() - 0.5) * f.size * 1.8, s = 2.5 + r() * f.size * 0.22;
        const p = blob(r, x, y, s * 1.2, s, 6, 0.25);
        g.fillStyle = 'rgba(0,0,0,0.3)'; poly(g, inset(p, x, y, 1.05, 1.5, 2)); g.fill();
        g.fillStyle = css(mixc(rgb(L.floor.hi), rgb(L.stone.base), 0.38)); poly(g, p); g.fill();
        g.fillStyle = css(rgb(L.stone.hi), 0.28); poly(g, inset(p, x, y, 0.55, -s * 0.15, -s * 0.2)); g.fill();
      }
    },
    puddle(g, r, f, L) {
      const p = blob(r, f.x, f.y, f.size, f.size * 0.56, 9, 0.34), c = rgb(L.floor.puddle);
      smooth(g, inset(p, f.x, f.y, 1.12, 0, 0)); g.fillStyle = css(rgb(L.floor.seam), 0.3); g.fill(); // feuchter Rand
      smooth(g, p); g.fillStyle = css(c, 0.55); g.fill();
      g.strokeStyle = css(shade(c, 0.65), 0.28); g.lineWidth = 2; g.lineCap = 'round';
      g.beginPath(); g.ellipse(f.x - f.size * 0.25, f.y - f.size * 0.1, f.size * 0.28, f.size * 0.11, -0.2, Math.PI * 1.1, Math.PI * 1.8); g.stroke();
    },
    mosaic(g, r, f, L) { // Rest eines Mosaikbands: Bogen aus kleinen Steinen, teils herausgebrochen (b18)
      const R = f.size * 1.5, a0 = r() * TAU, span = 0.7 + r() * 0.6, cx = f.x - Math.cos(a0 + span / 2) * R, cy = f.y - Math.sin(a0 + span / 2) * R, T = L.floor.tiles;
      for (let ring = 0; ring < 3; ring++) {
        const q = R + (ring - 1) * 11, st = 12 / q;
        for (let a = a0; a < a0 + span; a += st) {
          const end = Math.min(a - a0, a0 + span - a) / span;
          if (r() > 0.55 + end * 2) continue;
          const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q;
          g.save(); g.translate(x, y); g.rotate(a + (r() - 0.5) * 0.2);
          g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-5.5, -6, 11, 12);
          g.fillStyle = css(mixc(rgb(T[Math.floor(r() * T.length)]), rgb(L.floor.base), 0.42 + r() * 0.16)); g.fillRect(-4.3, -4.8, 8.6, 9.6);
          g.restore();
        }
      }
    },
    rim(g, r, f, L) { // flache Brocken am Wandfuß
      for (let n = 3 + Math.floor(r() * 3); n > 0; n--) {
        const u = (r() - 0.5) * 90, v = (r() - 0.5) * 16, x = f.x + (f.along ? u : v), y = f.y + (f.along ? v : u), s = 5 + r() * r() * 11, p = blob(r, x, y, s * 1.25, s, 7, 0.25);
        g.fillStyle = 'rgba(0,0,0,0.4)'; poly(g, inset(p, x, y, 1.05, 1.5, 3)); g.fill();
        body(g, p, css(mixc(rgb(L.stone.base), rgb(L.floor.base), 0.4)), 'rgba(10,11,16,0.7)', 2);
        g.fillStyle = css(rgb(L.stone.hi), 0.3); poly(g, inset(p, x, y, 0.62, -s * 0.12, -s * 0.18)); g.fill();
      }
    },
    moss(g, r, f, L) {
      for (let n = 0; n < 16; n++) { const a = r() * TAU, d = Math.sqrt(r()) * f.size; disc(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6, 2 + r() * 5, css(mixc(rgb(L.floor.joint), rgb(L.floor.base), 0.3 + r() * 0.4), 0.5)); }
    },
    shrine(g, r, f, L) { // Heiligtum: Steinring mit Sonne (b10); benutzt erloschen
      const R = f.size, x = f.x, y = f.y, on = !f.used, ink = '#0a0b10', ring = on ? '#aab0c2' : '#656a7a', in1 = on ? '#4c5470' : '#2c303d', sun = on ? '#f4e6cb' : '#4c505e';
      g.fillStyle = 'rgba(0,0,0,0.35)'; disc(g, x + 3, y + 5, R, 'rgba(0,0,0,0.35)');
      disc(g, x, y, R, ring, ink, 3.5); disc(g, x, y, R * 0.8, in1, ink, 3);
      for (let k = 0; k < 16; k++) { const a = (k + 0.5) / 16 * TAU; line(g, [x + Math.cos(a) * R * 0.82, y + Math.sin(a) * R * 0.82, x + Math.cos(a) * R * 0.98, y + Math.sin(a) * R * 0.98], 'rgba(10,11,16,0.6)', 2); }
      g.beginPath(); g.arc(x, y, R * 0.95, Math.PI * 1.05, Math.PI * 1.7); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2.5; g.stroke();
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, l = k % 2 ? 0.56 : 0.7, w = 0.2; body(g, [x + Math.cos(a - w) * R * 0.34, y + Math.sin(a - w) * R * 0.34, x + Math.cos(a) * R * l, y + Math.sin(a) * R * l, x + Math.cos(a + w) * R * 0.34, y + Math.sin(a + w) * R * 0.34], sun, ink, 2); }
      disc(g, x, y, R * 0.28, sun, ink, 3); disc(g, x, y, R * 0.18, in1, ink, 2);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; g.save(); g.translate(x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92); g.rotate(a); body(g, [-10, -11, 10, -11, 10, 11, -10, 11], ring, ink, 3); line(g, [-5, -6, -5, 6], 'rgba(255,255,255,0.5)', 2); g.restore(); }
    },
    stone(g, r, f, L) { // Sonnenstein: Rückweg zum Eingang, vor dem Siegel nur ein blasser Ring
      const R = f.size, x = f.x, y = f.y, ink = '#0a0b10';
      if (!f.on) { g.globalAlpha = 0.5; disc(g, x, y, R, null, L.floor.seam, 5); disc(g, x, y, R * 0.7, null, L.floor.edge, 2.5); g.globalAlpha = 1; return; }
      disc(g, x + 3, y + 5, R, 'rgba(0,0,0,0.4)'); disc(g, x, y, R, '#a7adbb', ink, 3.5); disc(g, x, y, R * 0.74, '#3f4760', ink, 3);
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, w = 0.24; body(g, [x + Math.cos(a - w) * R * 0.3, y + Math.sin(a - w) * R * 0.3, x + Math.cos(a) * R * 0.68, y + Math.sin(a) * R * 0.68, x + Math.cos(a + w) * R * 0.3, y + Math.sin(a + w) * R * 0.3], '#f4e6cb', ink, 1.8); }
      disc(g, x, y, R * 0.28, '#fff4dc', ink, 2.5);
    },
    rug(g, r, f) { // Teppich vor dem Stand
      const w = f.w / 2, h = f.h / 2, x = f.x, y = f.y, ink = 'rgba(10,11,16,0.9)';
      for (let k = -4; k <= 4; k++) for (const u of [-1, 1]) line(g, [x + u * w, y + k * h / 4.6, x + u * (w + 7), y + k * h / 4.6], '#8fa0c0', 3);
      body(g, [x - w, y - h, x + w, y - h, x + w, y + h, x - w, y + h], '#33497a', ink, 3);
      g.strokeStyle = '#8fa6d2'; g.lineWidth = 3; g.strokeRect(x - w + 8, y - h + 8, f.w - 16, f.h - 16);
      g.strokeStyle = 'rgba(143,166,210,0.45)'; g.lineWidth = 2; g.strokeRect(x - w + 15, y - h + 15, f.w - 30, f.h - 30);
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(g, [x + Math.cos(a) * 9, y + Math.sin(a) * 9, x + Math.cos(a) * 19, y + Math.sin(a) * 15], '#c5d2ec', 2.5); }
      disc(g, x, y, 7, '#c5d2ec');
    },
    plate(g, r, f, L) { // Stachelplatte, eingefahren (b11)
      const h = f.size, x = f.x, y = f.y, ink = '#0a0b10';
      body(g, [x - h, y - h, x + h, y - h, x + h, y + h, x - h, y + h], L.stone.dark, ink, 3);
      body(g, [x - h + 7, y - h + 7, x + h - 7, y - h + 7, x + h - 7, y + h - 7, x - h + 7, y + h - 7], css(mixc(rgb(L.stone.dark), rgb(L.stone.base), 0.45)), ink, 2);
      line(g, [x - h + 11, y + h - 11, x - h + 11, y - h + 11, x + h - 11, y - h + 11], css(rgb(L.stone.hi), 0.6), 2);
      for (const [a, b] of SPIKES) disc(g, x + a * h, y + b * h, 7, '#08090d', css(rgb(L.stone.hi), 0.35), 2);
    },
    lane(g, r, f, L) { // Bahn der Lichtstrahlfalle: eingelassene Rinne
      const h = f.h / 2;
      g.fillStyle = 'rgba(8,9,13,0.5)'; g.fillRect(f.x - 20, f.y - h, 40, f.h);
      for (const u of [-20, 20]) line(g, [f.x + u, f.y - h, f.x + u, f.y + h], css(rgb(L.stone.hi), 0.4), 2.5);
      for (let v = -h + 30; v < h - 10; v += 34) line(g, [f.x - 11, f.y + v, f.x + 11, f.y + v], css(rgb(L.stone.base), 0.35), 2);
    },
    shards(g, r, f, L) { // flache Splitter (Kristall, Spiegel)
      for (let n = 0; n < 4; n++) {
        const x = f.x + (r() - 0.5) * f.size * 2.6, y = f.y + (r() - 0.5) * f.size * 2, s = 4 + r() * 6, p = blob(r, x, y, s, s * 0.6, 4, 0.35);
        g.fillStyle = 'rgba(0,0,0,0.28)'; poly(g, inset(p, x, y, 1.1, 1, 2)); g.fill();
        g.fillStyle = css(mixc(rgb(L.floor.joint), rgb(L.floor.base), 0.35), 0.9); poly(g, p); g.fill();
        line(g, [p[0], p[1], p[4], p[5]], css(rgb(L.wall.hi), 0.3), 1.2);
      }
    },
  };

  class DungeonPainter {
    constructor(map, chunk) {
      const D = G.dungeonLook;
      this.map = map;
      this.chunk = chunk;
      this.cols = Math.ceil(map.size * map.tile / chunk);
      this.L = D;
      this.seed = map.seed | 0;
      this.seals = null;  // geholte Siegel (Boss-IDs) → leuchten im Siegeltor (main.js)
      this._wings();
      this.walls = new Map();  // Bildkachel → Wandstücke
      this.solids = new Map();
      this.flats = new Map();
      this.marks = new Map();  // Sonnenzeichen
      this.glows = [];         // bewegte Lichter: { x, y, r, hex, phase }
      this.drips = [];         // Tropfen in Pfützen: { x, y, r, phase, hex }
      this._collectWalls();
      for (const p of map.props || []) this._put(this.solids, p, p.x - 120, p.y - 130, p.x + 120, p.y + 120);
      for (const f of map.flat || []) {
        this._put(this.flats, f, f.x - f.size * 2.5 - 10, f.y - f.size * 2.5 - 10, f.x + f.size * 2.5 + 10, f.y + f.size * 2.5 + 10);
        if (f.kind === 'puddle') this.drips.push({ x: f.x, y: f.y, r: f.size * 0.5, phase: h2(f.seed, 1, 2) * 7, hex: D.wings[f.wing].floor.puddle });
      }
      for (const R of map.rooms) {
        if (map.special && map.special.rooms[R.id]) continue; // dort stehen Heiligtum, Stand oder Truhe
        const T = map.tile, x = (R.x + R.w / 2) * T, y = (R.y + R.h / 2) * T, r = Math.min(R.w, R.h) * T * (R.round ? 0.34 : 0.27);
        this._put(this.marks, { x, y, r, wing: R.wing || 'mitte', seed: R.id * 97 + this.seed }, x - r, y - r, x + r, y + r);
      }
      grain();
    }

    _put(M, item, x0, y0, x1, y1) {
      const C = this.chunk, n = this.cols;
      for (let r = Math.max(0, Math.floor(y0 / C)); r <= Math.min(n - 1, Math.floor(y1 / C)); r++) for (let c = Math.max(0, Math.floor(x0 / C)); c <= Math.min(n - 1, Math.floor(x1 / C)); c++) {
        const k = r * n + c, l = M.get(k);
        if (l) l.push(item); else M.set(k, [item]);
      }
    }

    // Anteil jedes Bereichs je Kachel: nächster Raum (Breitensuche, zuerst durch Gänge), dann weich gemischt (blend)
    _wings() {
      const m = this.map, S = m.size, n = S * S, order = this.L.order, wall = G.dungeonData.tiles.wall;
      const own = new Int8Array(n).fill(-1), q = new Int32Array(n);
      let h = 0, t = 0;
      for (let i = 0; i < n; i++) if (m.roomOf[i] >= 0) { own[i] = Math.max(0, order.indexOf(m.rooms[m.roomOf[i]].wing || 'mitte')); q[t++] = i; }
      for (let pass = 0; pass < 2; pass++) {
        h = 0;
        while (h < t) {
          const i = q[h++], x = i % S;
          const go = (j) => { if (own[j] < 0 && (pass || m.grid[j] !== wall)) { own[j] = own[i]; q[t++] = j; } };
          if (x > 0) go(i - 1);
          if (x < S - 1) go(i + 1);
          if (i >= S) go(i - S);
          if (i < n - S) go(i + S);
        }
      }
      const K = order.length, b = this.L.blend, w = new Float32Array(n * K), tmp = new Float32Array(n);
      for (let k = 0; k < K; k++) { // gleitendes Mittel waagerecht, dann senkrecht
        for (let y = 0; y < S; y++) { let sum = 0; for (let x = -b; x < S; x++) { if (x + b < S) sum += own[y * S + x + b] === k ? 1 : 0; if (x - b - 1 >= 0) sum -= own[y * S + x - b - 1] === k ? 1 : 0; if (x >= 0) tmp[y * S + x] = sum; } }
        for (let x = 0; x < S; x++) { let sum = 0; for (let y = -b; y < S; y++) { if (y + b < S) sum += tmp[(y + b) * S + x]; if (y - b - 1 >= 0) sum -= tmp[(y - b - 1) * S + x]; if (y >= 0) w[(y * S + x) * K + k] = sum; } }
      }
      this.w = w;
      this.own = own;
    }

    wingAt(x, y, roll) { // Bereich an einer Stelle; im Übergang gewürfelt (roll 0…1) nach Anteil
      const m = this.map, S = m.size, T = m.tile, K = this.L.order.length;
      const c = Math.max(0, Math.min(S - 1, Math.floor(x / T))), r = Math.max(0, Math.min(S - 1, Math.floor(y / T))), o = (r * S + c) * K;
      let sum = 0;
      for (let k = 0; k < K; k++) sum += this.w[o + k];
      let p = roll * sum;
      for (let k = 0; k < K; k++) { if (p < this.w[o + k]) return this.L.order[k]; p -= this.w[o + k]; }
      return this.L.order[this.own[r * S + c]];
    }

    color(x, y, part, key) { // gemischte Farbe an einer Stelle (rgb)
      const m = this.map, S = m.size, T = m.tile, K = this.L.order.length;
      const c = Math.max(0, Math.min(S - 1, Math.floor(x / T))), r = Math.max(0, Math.min(S - 1, Math.floor(y / T))), o = (r * S + c) * K;
      let R = 0, Gg = 0, B = 0, sum = 0;
      for (let k = 0; k < K; k++) {
        const f = this.w[o + k];
        if (!f) continue;
        const q = rgb(this.L.wings[this.L.order[k]][part][key]);
        R += q[0] * f; Gg += q[1] * f; B += q[2] * f; sum += f;
      }
      return sum ? [R / sum, Gg / sum, B / sum] : rgb(this.L.wings.mitte[part][key]);
    }

    // Gemauerte Kante rund um jede begehbare Fläche: Läufe je Seite, in ungleiche Blöcke geteilt; Innen- und Außenecken eigene Stücke
    _collectWalls() {
      const m = this.map, S = m.size, T = m.tile, W = G.dungeonData.tiles.wall, B = this.L.band, gr = m.grid;
      const open = (c, r) => c >= 0 && r >= 0 && c < S && r < S && gr[r * S + c] !== W;
      const add = (it, x0, y0, x1, y1) => this._put(this.walls, it, x0 - 12, y0 - 12, x1 + 12, y1 + 12);
      const run = (side, a0, a1, line, conv0, conv1, seed) => { // side N/S/W/E = Seite, auf der die Wand liegt; a0…a1 Längsrichtung px
        let a = a0 + (conv0 ? B : 0);
        const end = a1 - (conv1 ? B : 0), long = a1 - a0;
        const sun = long >= T * 6 && (side === 'N' || side === 'S') && this._roomEdge(side, (a0 + a1) / 2, line);
        const mid = (a0 + a1) / 2, gap = 62;
        let k = 0, slant0 = 0;
        while (a < end - 1) {
          let len = 62 + h2(k, seed, 11) * 62;
          const stop = sun && a < mid - gap ? mid - gap : end;
          if (sun && a >= mid - gap && a < mid + gap) { a = mid + gap; slant0 = 0; continue; }
          if (stop - a - len < 46) len = stop - a;
          const last = a + len >= stop - 1, slant1 = last ? 0 : (h2(k, seed, 12) - 0.5) * 14;
          const it = { t: 'block', side, a, b: a + len, line, s0: slant0, s1: slant1, seed: seed * 31 + k };
          if (side === 'N') add(it, a, line - B, a + len, line); else if (side === 'S') add(it, a, line, a + len, line + B);
          else if (side === 'W') add(it, line - B, a, line, a + len); else add(it, line, a, line + B, a + len);
          slant0 = slant1;
          a += len;
          k++;
        }
        if (sun) {
          const it = { t: 'sun', side, x: mid, y: line, seed };
          add(it, mid - 90, line - 70, mid + 90, line + 70);
          this.glows.push({ x: mid, y: line + (side === 'N' ? 14 : -14), r: 120, hex: this.L.sun, phase: h2(seed, 3, 3) * TAU });
        }
      };
      for (let r = 0; r < S; r++) for (const side of ['N', 'S']) { // waagerechte Kanten: offene Kachel (c, r), Wand darüber bzw. darunter
        const d = side === 'N' ? -1 : 1;
        for (let c = 0; c < S; c++) {
          if (!open(c, r) || open(c, r + d)) continue;
          let e = c;
          while (e + 1 < S && open(e + 1, r) && !open(e + 1, r + d)) e++;
          const line = (side === 'N' ? r : r + 1) * T, c0 = open(c - 1, r + d), c1 = open(e + 1, r + d); // dort knickt die Wand weg (Außenecke)
          run(side, c * T, (e + 1) * T, line, c0, c1, r * 577 + c * 3 + (d > 0 ? 1 : 0));
          const big = e - c >= 3;
          for (const [conv, xx, sgn] of [[c0, c * T, 1], [c1, (e + 1) * T, -1]]) {
            if (conv) { const it = { t: 'post', x: xx + (sgn > 0 ? 0 : -B), y: side === 'N' ? line - B : line, seed: xx * 7 + line }; add(it, it.x, it.y, it.x + B, it.y + B); }
            else { // Innenecke
              const x = sgn > 0 ? xx - B : xx, y = side === 'N' ? line - B : line;
              const v = this._runV(sgn > 0 ? c : e, r, sgn > 0 ? -1 : 1, d, open);
              const it = { t: 'corner', x, y, qx: sgn, qy: side === 'N' ? 1 : -1, big: big && v >= 3, seed: xx * 5 + line };
              add(it, x - 30, y - 30, x + B + 30, y + B + 30);
            }
          }
          c = e;
        }
      }
      for (let c = 0; c < S; c++) for (const side of ['W', 'E']) { // senkrechte Kanten
        const d = side === 'W' ? -1 : 1;
        for (let r = 0; r < S; r++) {
          if (!open(c, r) || open(c + d, r)) continue;
          let e = r;
          while (e + 1 < S && open(c, e + 1) && !open(c + d, e + 1)) e++;
          run(side, r * T, (e + 1) * T, (side === 'W' ? c : c + 1) * T, open(c + d, r - 1), open(c + d, e + 1), c * 733 + r * 5 + (d > 0 ? 2 : 3));
          r = e;
        }
      }
    }

    _runV(c, r, dx, dy, open) { // Länge der senkrechten Wand an einer Innenecke (Kacheln, von der Ecke weg)
      let n = 0;
      while (n < 8 && open(c, r - dy * n) && !open(c + dx, r - dy * n)) n++;
      return n;
    }

    _roomEdge(side, x, line) { // Sonnenstück nur an Räumen, nicht an Gängen
      const m = this.map, T = m.tile, id = m.roomOf[Math.floor((line + (side === 'N' ? 8 : -8)) / T) * m.size + Math.floor(x / T)];
      return id >= 0 && !m.rooms[id].round;
    }

    // ---------- Zeichnen eines Ausschnitts ----------
    paint(ctx, x0, y0, w, h) {
      const key = Math.floor(y0 / this.chunk) * this.cols + Math.floor(x0 / this.chunk), m = this.map, T = m.tile, S = m.size, wall = G.dungeonData.tiles.wall;
      const c0 = Math.max(0, Math.floor(x0 / T)), c1 = Math.min(S - 1, Math.floor((x0 + w - 1) / T)), r0 = Math.max(0, Math.floor(y0 / T)), r1 = Math.min(S - 1, Math.floor((y0 + h - 1) / T));
      let floor = 0, rock = 0;
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (m.grid[r * S + c] === wall) rock++; else floor++;
      ctx.save();
      ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
      if (floor) {
        this._floor(ctx, x0, y0, w, h);
        for (const q of this.marks.get(key) || []) this._sunMark(ctx, q);
        for (const f of this.flats.get(key) || []) FLAT[f.kind](ctx, G.dungeonMap.rng(f.seed), f, this.L.wings[f.wing]);
        this._shadows(ctx, c0, c1, r0, r1);
      }
      if (rock) { // Mauerinneres
        ctx.fillStyle = this.L.deep;
        for (let r = r0; r <= r1; r++) {
          let c = c0;
          while (c <= c1) { if (m.grid[r * S + c] !== wall) { c++; continue; } let e = c; while (e < c1 && m.grid[r * S + e + 1] === wall) e++; ctx.fillRect(c * T, r * T, (e - c + 1) * T, T); c = e + 1; }
        }
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { // Mauerfugen hinter der Wandkante, nach zwei Kacheln Dunkel
          if (m.grid[r * S + c] !== wall) continue;
          let d = 3;
          for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = c + a, y = r + b; if (x >= 0 && y >= 0 && x < S && y < S && m.grid[y * S + x] !== wall) d = Math.min(d, Math.max(Math.abs(a), Math.abs(b))); }
          if (d > 2) continue;
          ctx.fillStyle = css(rgb(this.L.joints), d === 1 ? 0.85 : 0.4);
          for (let y = Math.ceil(r * T / 32) * 32; y < (r + 1) * T; y += 32) { ctx.fillRect(c * T, y, T, 2.5); ctx.fillRect(c * T + (y / 32 & 1 ? 32 : 0), y, 2.5, 32); }
        }
      }
      for (const it of this.walls.get(key) || []) this._wall(ctx, it);
      this._gates(ctx, c0, c1, r0, r1);
      for (const p of this.solids.get(key) || []) { ctx.save(); DRAW[p.draw](ctx, G.dungeonMap.rng(p.seed), p, this.L.wings[p.wing], this.L.ink); ctx.restore(); }
      ctx.restore();
    }

    _seedPt(i, j) { const q = this.L.slab, s = this.seed; return [(i + 0.5 + (h2(i, j, s + 1) - 0.5) * 0.86) * q, (j + 0.5 + (h2(i, j, s + 2) - 0.5) * 0.86) * q]; }

    _cell(i, j) { // Voronoi-Zelle als Vieleck (Halbebenen der Nachbarn)
      const q = this.L.slab, P = this._seedPt(i, j);
      let p = [P[0] - q * 2, P[1] - q * 2, P[0] + q * 2, P[1] - q * 2, P[0] + q * 2, P[1] + q * 2, P[0] - q * 2, P[1] + q * 2];
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
        if (!a && !b) continue;
        const N = this._seedPt(i + a, j + b), nx = N[0] - P[0], ny = N[1] - P[1], lim = (N[0] * N[0] + N[1] * N[1] - P[0] * P[0] - P[1] * P[1]) / 2, o = [];
        for (let k = 0; k < p.length; k += 2) {
          const k2 = (k + 2) % p.length, d1 = p[k] * nx + p[k + 1] * ny - lim, d2 = p[k2] * nx + p[k2 + 1] * ny - lim;
          if (d1 <= 0) o.push(p[k], p[k + 1]);
          if ((d1 < 0 && d2 > 0) || (d1 > 0 && d2 < 0)) { const t = d1 / (d1 - d2); o.push(p[k] + (p[k2] - p[k]) * t, p[k + 1] + (p[k2 + 1] - p[k + 1]) * t); }
        }
        p = o;
        if (p.length < 6) break;
      }
      return { x: P[0], y: P[1], raw: p };
    }

    _warp(p) { // Kanten unterteilen und stetig verbiegen: beide Nachbarn bekommen dieselbe Kante
      const o = [], A = this.L.warp, s = this.seed;
      for (let k = 0; k < p.length; k += 2) {
        const k2 = (k + 2) % p.length, dx = p[k2] - p[k], dy = p[k2 + 1] - p[k + 1], n = Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) / 22));
        for (let i = 0; i < n; i++) {
          const x = p[k] + dx * i / n, y = p[k + 1] + dy * i / n;
          o.push(x + (noise(x / 38, y / 38, s + 5) - 0.5) * A * 2 + (noise(x / 11, y / 11, s + 7) - 0.5) * 4, y + (noise(x / 38, y / 38, s + 6) - 0.5) * A * 2 + (noise(x / 11, y / 11, s + 8) - 0.5) * 4);
        }
      }
      return o;
    }

    _floor(g, x0, y0, w, h) {
      const q = this.L.slab, s = this.seed, cells = [];
      for (let j = Math.floor(y0 / q) - 1; j <= Math.floor((y0 + h) / q) + 1; j++) for (let i = Math.floor(x0 / q) - 1; i <= Math.floor((x0 + w) / q) + 1; i++) {
        const c = this._cell(i, j);
        if (c.raw.length < 6) continue;
        c.p = this._warp(c.raw);
        c.i = i; c.j = j;
        c.wing = this.wingAt(c.x, c.y, h2(i, j, s + 20));
        cells.push(c);
      }
      const mid = this.color(x0 + w / 2, y0 + h / 2, 'floor', 'seam');
      g.fillStyle = css(mid);
      g.fillRect(x0, y0, w, h);
      for (const c of cells) { // Platten: eigener Ton, helle Kante oben links, dunkle unten rechts
        const t = h2(c.i, c.j, s + 21), base = this.color(c.x, c.y, 'floor', 'base');
        const col = mixc(base, this.color(c.x, c.y, 'floor', t < 0.5 ? 'lo' : 'hi'), Math.abs(t - 0.5) * 2);
        const sunk = h2(c.i, c.j, s + 22) < 0.07; // herausgebrochene Platte
        g.fillStyle = css(sunk ? shade(col, -0.34) : col);
        poly(g, c.p);
        g.fill();
        g.save();
        g.clip();
        g.lineJoin = 'round';
        const edge = this.color(c.x, c.y, 'floor', 'edge'), dark = this.color(c.x, c.y, 'floor', 'seam');
        g.translate(sunk ? -2.5 : 3.5, sunk ? -2.5 : 3.5); poly(g, c.p); g.strokeStyle = css(edge, sunk ? 0.25 : 0.5); g.lineWidth = 3.5; g.stroke();
        g.translate(sunk ? 6 : -8, sunk ? 7 : -8); poly(g, c.p); g.strokeStyle = css(dark, sunk ? 0.8 : 0.5); g.lineWidth = sunk ? 12 : 7; g.stroke();
        g.restore();
        this._slabWear(g, c, sunk, dark, edge);
      }
      // Lichtflecken, Körnung
      const cell = 430;
      for (let j = Math.floor((y0 - 260) / cell) - 1; j <= Math.floor((y0 + h + 260) / cell); j++) for (let i = Math.floor((x0 - 260) / cell) - 1; i <= Math.floor((x0 + w + 260) / cell); i++) {
        if (h2(i, j, s + 30) > 0.72) continue;
        const x = (i + h2(i, j, s + 31)) * cell, y = (j + h2(i, j, s + 32)) * cell, R = 110 + h2(i, j, s + 33) * 110;
        const F = this.L.wings[this.wingAt(x, y, 0.5)].floor;
        g.globalAlpha = this.L.lightAlpha * (F.lightUp || 1) * (0.6 + h2(i, j, s + 34) * 0.5);
        g.drawImage(glow(F.light), x - R, y - R * 0.8, R * 2, R * 1.6);
      }
      g.globalAlpha = this.L.grainAlpha;
      for (let y = Math.floor(y0 / GRAIN) * GRAIN; y < y0 + h; y += GRAIN) for (let x = Math.floor(x0 / GRAIN) * GRAIN; x < x0 + w; x += GRAIN) g.drawImage(grain(), x, y);
      g.globalAlpha = 1;
      // Fugen: dunkel, an manchen Ecken Moos, Staub oder Reif
      for (const c of cells) { poly(g, c.p); g.strokeStyle = css(this.color(c.x, c.y, 'floor', 'seam')); g.lineWidth = 3.6; g.lineJoin = 'round'; g.stroke(); }
      for (const c of cells) for (let k = 0; k < c.raw.length; k += 2) {
        const vx = c.raw[k], vy = c.raw[k + 1], gx = Math.round(vx / 4), gy = Math.round(vy / 4);
        if (h2(gx, gy, s + 40) > 0.34) continue;
        const k2 = (k + 2) % c.raw.length, ex = c.raw[k2] - vx, ey = c.raw[k2 + 1] - vy, el = Math.hypot(ex, ey) || 1, n = 5 + Math.floor(h2(gx, gy, s + 41) * 7);
        const col = rgb(this.L.wings[c.wing].floor.joint);
        for (let b = 0; b < n; b++) { // an der Ecke dicht, entlang der Fuge dünner
          const d = h2(gx + b, gy, s + 42) * Math.min(el, 46), ox = vx + ex / el * d, oy = vy + ey / el * d;
          const px = ox + (noise(ox / 38, oy / 38, s + 5) - 0.5) * this.L.warp * 2 + (h2(gx, gy + b, s + 43) - 0.5) * 10, py = oy + (noise(ox / 38, oy / 38, s + 6) - 0.5) * this.L.warp * 2 + (h2(gx + 3, gy + b, s + 44) - 0.5) * 9;
          const z = 1.6 + h2(gx + b, gy + b, s + 45) * 3.4 * (1 - d / 60);
          disc(g, px, py + 1, z, css(shade(col, -0.55), 0.8));
          disc(g, px, py, z * 0.78, css(shade(col, h2(b, gx, s + 46) * 0.3 - 0.2), 0.85));
        }
      }
    }

    // Abnutzung einer Platte: Risse, abgebrochene Ecken, Kratzer; herausgebrochene Platten voller Schotter
    _slabWear(g, c, sunk, dark, edge) {
      const s = this.seed, r = G.dungeonMap.rng((Math.imul(c.i, 92821) ^ Math.imul(c.j, 68917) ^ s) >>> 0), L = this.L.wings[c.wing], n = c.p.length / 2;
      if (sunk) {
        g.save(); poly(g, c.p); g.clip();
        for (let k = 0; k < 26; k++) { const x = c.x + (r() - 0.5) * 150, y = c.y + (r() - 0.5) * 150, z = 3 + r() * 7; body(g, blob(r, x, y, z * 1.2, z, 6, 0.3), css(mixc(rgb(L.floor.lo), rgb(L.stone.base), r() * 0.4)), css(dark, 0.9), 1.5); }
        g.restore();
        return;
      }
      if (r() < L.wear + 0.12) { // Riss quer durch die Platte
        const a = Math.floor(r() * n) * 2, b = ((a / 2 + Math.floor(n * (0.35 + r() * 0.3))) % n) * 2, q = [c.p[a], c.p[a + 1]];
        for (let k = 1; k < 7; k++) { const t = k / 7, f = Math.sin(t * Math.PI) * 15; q.push(c.p[a] + (c.p[b] - c.p[a]) * t + (r() - 0.5) * f, c.p[a + 1] + (c.p[b + 1] - c.p[a + 1]) * t + (r() - 0.5) * f); }
        const stop = r() < 0.5 ? q.length : 8 + Math.floor(r() * 3) * 2;
        line(g, q.slice(0, stop).map((v) => v + 1.6), css(edge, 0.35), 1.6);
        line(g, q.slice(0, stop), css(rgb(L.floor.crack), 0.95), 2.4);
        const k = 4; line(g, [q[k], q[k + 1], q[k] + (r() - 0.5) * 34, q[k + 1] + (r() - 0.5) * 34], css(rgb(L.floor.crack), 0.8), 1.6);
      }
      for (let k = 0; k < 2; k++) if (r() < L.wear + 0.1) { // abgebrochene Kante
        const a = Math.floor(r() * n) * 2, x = c.p[a], y = c.p[a + 1], z = 7 + r() * 9;
        g.save(); poly(g, c.p); g.clip();
        body(g, blob(r, x, y, z * 1.3, z, 7, 0.35), css(shade(dark, 0.06)), null);
        for (let b = 0; b < 3; b++) { const px = x + (r() - 0.5) * z * 2.6, py = y + (r() - 0.5) * z * 2.6; body(g, blob(r, px, py, 2 + r() * 3, 2 + r() * 2, 5, 0.3), css(edge, 0.55), null); }
        g.restore();
      }
      g.save(); poly(g, c.p); g.clip(); // Flecken und Sprenkel
      const lo = rgb(L.floor.lo), hi = rgb(L.floor.hi);
      for (let k = 0; k < 6; k++) { const z = 12 + r() * 23; smooth(g, blob(r, c.x + (r() - 0.5) * 130, c.y + (r() - 0.5) * 130, z * 1.3, z, 7, 0.4)); g.fillStyle = css(k & 1 ? shade(hi, 0.05) : shade(lo, -0.08), 0.35); g.fill(); }
      g.fillStyle = css(shade(lo, -0.3), 0.5); for (let k = 0; k < 14; k++) { const z = 1.5 + r() * 2.5; g.fillRect(c.x + (r() - 0.5) * 140, c.y + (r() - 0.5) * 140, z * 1.3, z); }
      g.fillStyle = css(edge, 0.4); for (let k = 0; k < 11; k++) { const z = 1.5 + r() * 2; g.fillRect(c.x + (r() - 0.5) * 140, c.y + (r() - 0.5) * 140, z * 1.3, z); }
      g.restore();
      for (let k = 0; k < 7; k++) { const x = c.x + (r() - 0.5) * 110, y = c.y + (r() - 0.5) * 110, a = r() * TAU, l = 2 + r() * 9; line(g, [x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], r() < 0.5 ? css(edge, 0.28) : css(dark, 0.5), 1.3); }
    }

    _sunMark(g, q) { // verwitterte Sonnenscheibe im Boden, Stücke fehlen (b18)
      const r = G.dungeonMap.rng((q.seed * 53 + 9) >>> 0), col = rgb(this.L.wings[q.wing].floor.mark), R = q.r, a0 = r() * 0.5;
      g.save();
      g.globalAlpha = this.L.sunAlpha;
      g.strokeStyle = g.fillStyle = css(col);
      g.lineCap = 'butt';
      for (const [rad, lw] of [[R * 0.42, R * 0.045], [R * 0.34, R * 0.022]]) for (let k = 0; k < 14; k++) { if (r() < 0.14) continue; g.lineWidth = lw; g.beginPath(); g.arc(q.x, q.y, rad, k / 14 * TAU, (k + 0.93) / 14 * TAU); g.stroke(); }
      for (let k = 0; k < 12; k++) {
        const a = a0 + k / 12 * TAU, l = k % 2 ? R * 0.7 : R, broke = r() < 0.3, e = broke ? 0.62 : 1, w = 0.1;
        const at = (ang, d) => [q.x + Math.cos(ang) * d, q.y + Math.sin(ang) * d];
        const A = at(a - w, R * 0.47), B = at(a + w, R * 0.47), M = at(a, l);
        const P = (F, t) => [F[0] + (M[0] - F[0]) * t, F[1] + (M[1] - F[1]) * t];
        if (e === 1) { poly(g, [...A, ...M, ...B]); g.fill(); } else { poly(g, [...A, ...P(A, e), ...P(B, e - 0.12), ...B]); g.fill(); const Z = P(A, 0.8), Y = P(B, 0.76); g.save(); g.translate(r() * 10 - 5, r() * 10 - 5); poly(g, [...Z, ...M, ...Y]); g.fill(); g.restore(); }
      }
      g.restore();
    }

    _shadows(g, c0, c1, r0, r1) { // Schatten der Wand auf dem Boden (oben länger)
      const m = this.map, S = m.size, T = m.tile, W = G.dungeonData.tiles.wall, gr = m.grid;
      const wall = (c, r) => c < 0 || r < 0 || c >= S || r >= S || gr[r * S + c] === W;
      const strip = (x, y, w, h, vx, vy) => { const q = g.createLinearGradient(x + (vx < 0 ? w : 0), y + (vy < 0 ? h : 0), x + (vx > 0 ? w : 0), y + (vy > 0 ? h : 0)); q.addColorStop(0, 'rgba(0,0,0,0.62)'); q.addColorStop(0.4, 'rgba(0,0,0,0.26)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); };
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (wall(c, r)) continue;
        const x = c * T, y = r * T;
        if (wall(c, r - 1)) strip(x, y, T, 46, 0, 1);
        if (wall(c, r + 1)) strip(x, y + T - 20, T, 20, 0, -1);
        if (wall(c - 1, r)) strip(x, y, 30, T, 1, 0);
        if (wall(c + 1, r)) strip(x + T - 24, y, 24, T, -1, 0);
      }
    }

    // ---------- Wandstücke ----------
    _wall(g, it) {
      if (it.t === 'block') this._block(g, it);
      else if (it.t === 'post') this._post(g, it);
      else if (it.t === 'corner') this._corner(g, it);
      else this._sun(g, it);
    }

    _face(g, r, q, x, y, W, front) { // Stein mit Deckfläche, heller Oberkante, Vorderseite, Flecken und Schäden; q = Viereck, front = [dx, dy] Dicke
      const ink = this.L.ink, wing = this.wingAt(x, y, r()), L = this.L.wings[wing];
      const tone = (k) => shade(this.color(x, y, 'wall', k), (r() - 0.5) * 0.12);
      body(g, q, css(tone('front')), ink, 3.5);
      const t = q.slice();
      if (front[1] > 0) { t[5] -= front[1]; t[7] -= front[1]; } else if (front[1] < 0) { t[5] -= 6; t[7] -= 6; }
      if (front[0]) { t[2] -= 6; t[4] -= 6; }
      g.save();
      poly(g, q); g.clip();
      poly(g, t); g.fillStyle = css(tone('top')); g.fill();
      g.save(); poly(g, t); g.clip();
      for (let k = 0; k < 3; k++) { const sx = q[0] + r() * (q[2] - q[0]), sy = q[1] + r() * (q[5] - q[1]); g.fillStyle = css(rgb(L.wall.spot), wing === 'glocke' ? 0.6 : 0.3); smooth(g, blob(r, sx, sy, 8 + r() * 16, 5 + r() * 9, 7, 0.4)); g.fill(); }
      g.restore();
      g.globalAlpha = 0.8;
      g.drawImage(grain(), Math.floor(r() * 300), Math.floor(r() * 300), 200, 200, Math.min(q[0], q[6]) - 8, Math.min(q[1], q[3]) - 8, 200, 200);
      g.globalAlpha = 1;
      const hi = css(this.color(x, y, 'wall', 'hi'), 0.95);
      line(g, [t[0] + 4, t[1] + 4, t[2] - 4, t[3] + 4], hi, 2.6);
      line(g, [t[0] + 4, t[1] + 4, t[6] + 4, t[7] - 3], css(this.color(x, y, 'wall', 'hi'), 0.5), 2);
      if (front[1] > 0) line(g, [t[6] + 2, t[7], t[4] - 2, t[5]], css(rgb(ink), 0.55), 2);
      if (r() < L.wear + 0.16) { // Riss
        let cx = t[0] + (t[2] - t[0]) * (0.2 + r() * 0.6), cy = t[1]; const c = [cx, cy];
        for (let k = 0; k < 4; k++) { cx += (r() - 0.5) * 16; cy += (q[5] - q[1]) / 4; c.push(cx, cy); }
        line(g, c, css(shade(this.color(x, y, 'wall', 'front'), -0.5), 0.9), 2.2);
      }
      if (r() < L.wear) { // ausgebrochene Ecke
        const k = Math.floor(r() * 4) * 2, z = 9 + r() * 9;
        body(g, blob(r, q[k], q[k + 1], z * 1.2, z, 7, 0.3), this.L.deep, ink, 2.5);
      }
      g.restore();
      poly(g, q); g.strokeStyle = ink; g.lineWidth = 3.5; g.lineJoin = 'round'; g.stroke();
      if (wing === 'glocke' && r() < 0.3) DRAW.mossOn(g, r, q[6] + r() * (q[4] - q[6]), q[7] - 2, 8, L);
    }

    _block(g, it) {
      const B = this.L.band, r = G.dungeonMap.rng((it.seed * 97 + this.seed) >>> 0), m = (it.a + it.b) / 2, a = it.a, b = it.b, l = it.line, s0 = it.s0, s1 = it.s1;
      if (it.side === 'N') this._face(g, r, [a - s0, l - B, b - s1, l - B, b + s1, l, a + s0, l], m, l + 8, B, [0, 14]);
      else if (it.side === 'S') this._face(g, r, [a - s0, l, b - s1, l, b + s1, l + B, a + s0, l + B], m, l - 8, B, [0, -1]);
      else if (it.side === 'W') this._face(g, r, [l - B, a - s0, l, a + s0, l, b + s1, l - B, b - s1], l + 8, m, B, [1, 0]);
      else this._face(g, r, [l, a - s0, l + B, a + s0, l + B, b + s1, l, b - s1], l - 8, m, B, [1, 0]);
    }

    _post(g, it) { // Pfeiler an Außenecken (Türen, Gangmündungen)
      const B = this.L.band, r = G.dungeonMap.rng((it.seed * 89 + this.seed) >>> 0), x = it.x, y = it.y;
      this._face(g, r, [x - 2, y - 2, x + B + 2, y - 2, x + B + 2, y + B + 2, x - 2, y + B + 2], x + B / 2, y + B / 2, B, [0, 10]);
      const c = css(this.color(x + B / 2, y + B / 2, 'wall', 'front'), 0.8);
      g.strokeStyle = c; g.lineWidth = 2; g.strokeRect(x + 8, y + 7, B - 16, B - 24);
    }

    _corner(g, it) { // Innenecke: schlichter Eckstein, an großen Raumecken mit Sonnenscheibe (b18, b19)
      const B = this.L.band, r = G.dungeonMap.rng((it.seed * 83 + this.seed) >>> 0), x = it.x, y = it.y, cx = x + B / 2, cy = y + B / 2, ink = this.L.ink;
      this._face(g, r, [x, y, x + B, y, x + B, y + B, x, y + B], cx + it.qx * B, cy + it.qy * B, B, [0, it.qy > 0 ? 8 : -1]);
      if (!it.big) return;
      const sx = it.qx, sy = it.qy, ox = sx > 0 ? x : x + B, oy = sy > 0 ? y : y + B, z = 78, top = css(this.color(cx + sx * B, cy + sy * B, 'wall', 'top')), hi = css(this.color(cx + sx * B, cy + sy * B, 'wall', 'hi')), fr = css(this.color(cx + sx * B, cy + sy * B, 'wall', 'front'));
      const q = (a, b) => [ox + sx * a, oy + sy * b];
      body(g, [...q(-4, -4), ...q(z, -4), ...q(z, 20), ...q(46, 30), ...q(30, 46), ...q(20, z), ...q(-4, z)], fr, ink, 3.5);
      body(g, [...q(0, 0), ...q(z - 5, 0), ...q(z - 6, 14), ...q(42, 25), ...q(25, 42), ...q(14, z - 6), ...q(0, z - 5)], top, null);
      for (const [a, b] of [[62, 9], [9, 62], [50, 15], [15, 50]]) line(g, [...q(24, 24), ...q(a, b)], css(rgb(ink), 0.7), 2);
      disc(g, ...q(21, 21), 17, fr, ink, 3.5);
      disc(g, ...q(21, 21), 12, this.L.sun, ink, 2.5);
      g.beginPath(); g.arc(...q(21, 21), 9, Math.PI, Math.PI * 1.6); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; g.stroke();
      line(g, [x + 5, y + 4, x + B - 5, y + 4], hi, 2.4);
    }

    _sun(g, it) { // halbe Sonne mit Steinstrahlen in der Raumwand
      const n = it.side === 'N', d = n ? -1 : 1, x = it.x, y = it.y, ink = this.L.ink, top = css(this.color(x, y - d * 20, 'wall', 'top')), hi = css(this.color(x, y - d * 20, 'wall', 'hi')), fr = css(this.color(x, y - d * 20, 'wall', 'front'));
      body(g, [x - 62, y, x + 62, y, x + 62, y + d * 42, x - 62, y + d * 42], fr, ink, 3.5);
      for (let k = 0; k < 7; k++) {
        const a = (k + 0.5) / 7 * Math.PI, l = k === 3 ? 62 : k % 2 ? 54 : 58, c = Math.cos(a), s = Math.sin(a) * d, w = 0.17;
        const P = (q, rad) => [x + Math.cos(q) * rad, y + Math.sin(q) * rad * d];
        body(g, [...P(a - w, 24), ...P(a - w * 0.9, l * 0.72), x + c * l, y + s * l, ...P(a + w * 0.9, l * 0.72), ...P(a + w, 24)], k & 1 ? fr : top, ink, 3);
        line(g, [x + c * 30, y + s * 30, x + c * l * 0.82, y + s * l * 0.82], hi, 1.8);
      }
      g.beginPath(); g.arc(x, y, 27, n ? Math.PI : 0, n ? TAU : Math.PI); g.closePath(); g.fillStyle = this.L.sun; g.fill(); g.strokeStyle = ink; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.arc(x, y, 20, n ? Math.PI * 1.1 : Math.PI * 0.55, n ? Math.PI * 1.6 : Math.PI * 0.9); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2.5; g.stroke();
    }

    // ---------- Sperren: Arenatür, Siegeltor, rissige Wand ----------
    _gates(g, c0, c1, r0, r1) {
      const m = this.map, S = m.size, T = m.tile, tk = G.dungeonData.tiles, K = G.dungeonData.look;
      for (const E of m.edges) {
        if (!E.gate || !E.gate.length) continue;
        const kind = m.grid[E.gate[0]];
        if (kind === tk.wall) continue;
        let x0 = S, x1 = 0, y0 = S, y1 = 0;
        for (const i of E.gate) { const x = i % S, y = Math.floor(i / S); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        if (x0 > c1 + 1 || x1 < c0 - 1 || y0 > r1 + 1 || y1 < r0 - 1) continue;
        const B = { x: x0 * T, y: y0 * T, w: (x1 - x0 + 1) * T, h: (y1 - y0 + 1) * T }, wide = x1 - x0 >= y1 - y0;
        const cx = B.x + B.w / 2, cy = B.y + B.h / 2;
        if (kind === tk.crack) this._crack(g, B, wide, E);
        else if (kind === tk.sealGate) this._sealGate(g, B, wide, K);
        else if (E.kind === 'riss') this._crackOpen(g, B, wide, E);
        else if (E.kind === 'arena' || E.kind === 'siegel') this._door(g, B, wide, kind === tk.arenaLocked, E.kind === 'siegel' ? K.gates[tk.sealGate] : K.gates[tk.arenaDoor], cx, cy);
      }
    }

    _local(g, B, wide, fn) { // Sperre immer waagerecht zeichnen; senkrechte Sperren gedreht (u quer zum Gang, v entlang)
      g.save();
      g.translate(B.x + B.w / 2, B.y + B.h / 2);
      if (!wide) g.rotate(Math.PI / 2);
      fn(wide ? B.w : B.h, wide ? B.h : B.w);
      g.restore();
    }

    _door(g, B, wide, locked, light, cx, cy) {
      const top = css(this.color(cx, cy, 'wall', 'top')), hi = css(this.color(cx, cy, 'wall', 'hi')), fr = css(this.color(cx, cy, 'wall', 'front')), ink = this.L.ink;
      this._local(g, B, wide, (len) => {
        const h = len / 2;
        g.globalAlpha = locked ? 0.3 : 0.6;
        g.drawImage(glow(light), -h, -44, len, 88);
        g.globalAlpha = 1;
        if (locked) { // geschlossene Steintür aus fünf Segmenten, Sonnenscheibe als Schloss (b11)
          const w = (len - 76) / 5;
          for (let k = 0; k < 5; k++) {
            const a = -h + 38 + k * w;
            body(g, [a, -22, a + w, -22, a + w, 28, a, 28], '#3f4657', ink, 3);
            body(g, [a, -22, a + w, -22, a + w, 15, a, 15], k & 1 ? '#727b91' : '#7f889e', ink, 2.5);
            line(g, [a + 5, -17, a + w - 5, -17], '#b9c6dc', 2.4);
          }
          disc(g, 0, -2, 23, '#3f4657', ink, 3.5);
          disc(g, 0, -2, 17, this.L.sun, ink, 2.5);
          for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(g, [Math.cos(a) * 10, -2 + Math.sin(a) * 10, Math.cos(a) * 14, -2 + Math.sin(a) * 14], '#6b6f80', 2); }
          disc(g, 0, -2, 6, '#3f4657', ink, 1.5);
        } else { line(g, [-h + 36, 0, h - 36, 0], css(rgb(light), 0.35), 12); line(g, [-h + 36, 0, h - 36, 0], light, 4); }
        for (const s of [-1, 1]) { // Torpfosten
          const u = s * (h - 18);
          body(g, [u - 21, -30, u + 21, -30, u + 21, 34, u - 21, 34], fr, ink, 3.5);
          body(g, [u - 21, -30, u + 21, -30, u + 21, 20, u - 21, 20], top, ink, 3);
          line(g, [u - 15, -25, u + 15, -25], hi, 2.6);
          disc(g, u, -5, 9, light, ink, 2.5);
        }
      });
    }

    _sealGate(g, B, wide, K) { // Siegeltor: Steinplatten mit vier Siegeln; geholte leuchten
      const ink = this.L.ink, W = this.L.wings, got = this.seals || [], wings = G.dungeonData.wings;
      this._local(g, B, wide, (len) => {
        const h = len / 2;
        g.globalAlpha = 0.5; g.drawImage(glow(K.gates[3]), -h - 20, -60, len + 40, 120); g.globalAlpha = 1;
        body(g, [-h, -30, h, -30, h, 32, -h, 32], '#474b5a', ink, 4);
        body(g, [-h, -30, h, -30, h, 18, -h, 18], '#7e8291', ink, 3);
        line(g, [-h + 6, -25, h - 6, -25], '#cbccd4', 3);
        line(g, [0, -30, 0, 32], ink, 4);
        for (let k = 0; k < 4; k++) {
          const u = -h + len * (k + 0.5) / 4, on = got.indexOf(wings[k].boss) >= 0, col = W[wings[k].id].wall.hi;
          if (on) { g.globalAlpha = 0.8; g.drawImage(glow(K.gates[3]), u - 42, -48, 84, 84); g.globalAlpha = 1; }
          disc(g, u, -5, 20, '#2b2e3a', ink, 3);
          disc(g, u, -5, 15, on ? K.gates[3] : '#3d4252', ink, 2);
          const c = on ? '#5a5d6b' : col;
          if (k === 0) { for (const d of [-6, 0, 6]) { line(g, [u + d, -13, u + d, 3], c, 2.5); } line(g, [u - 9, -5, u + 9, -5], c, 2.5); }
          else if (k === 1) { g.beginPath(); g.moveTo(u - 8, 2); g.quadraticCurveTo(u - 7, -14, u, -14); g.quadraticCurveTo(u + 7, -14, u + 8, 2); g.closePath(); g.fillStyle = c; g.fill(); disc(g, u, 4, 2.5, c); }
          else if (k === 2) { poly(g, [u, -16, u + 7, -6, u + 3, 5, u - 3, 5, u - 7, -6]); g.fillStyle = c; g.fill(); }
          else { line(g, [u - 7, 4, u + 7, -14], c, 3); line(g, [u + 7, 4, u - 7, -14], c, 3); }
        }
      });
    }

    _crack(g, B, wide, E) { // rissige Wand (b11): Mauer wie ringsum, in der Mitte geborsten
      const r = G.dungeonMap.rng((E.gate[0] * 61 + this.seed) >>> 0), ink = this.L.ink, cx = B.x + B.w / 2, cy = B.y + B.h / 2;
      const top = this.color(cx, cy, 'wall', 'top'), hi = css(this.color(cx, cy, 'wall', 'hi')), fr = css(this.color(cx, cy, 'wall', 'front'));
      this._local(g, B, wide, (len, dep) => {
        const h = len / 2, v = dep / 2;
        g.fillStyle = this.L.deep; g.fillRect(-h, -v, len, dep);
        const n = 4, w = len / n;
        for (let k = 0; k < n; k++) {
          const a = -h + k * w, b = a + w, mid = k === 1 || k === 2, i0 = k === 2 ? 7 : 0, i1 = k === 1 ? 7 : 0;
          g.save();
          if (mid) { const s = k === 1 ? -1 : 1; g.translate((a + b) / 2, s * 3); g.rotate(s * -0.11); g.translate(-(a + b) / 2, 0); } // die mittleren Blöcke sind verrutscht
          body(g, [a + i0, -v, b - i1, -v, b - i1 * 2.4, v, a + i0 * 2.4, v], fr, ink, 3.5);
          body(g, [a + i0, -v, b - i1, -v, b - i1 * 1.9, v - 14, a + i0 * 1.9, v - 14], css(shade(top, (r() - 0.5) * 0.12)), ink, 2.5);
          line(g, [a + i0 + 6, -v + 5, b - i1 - 6, -v + 5], hi, 2.6);
          g.save(); poly(g, [a + i0, -v, b - i1, -v, b - i1 * 2.4, v, a + i0 * 2.4, v]); g.clip(); g.globalAlpha = 0.85; g.drawImage(grain(), Math.floor(r() * 300), Math.floor(r() * 300), 128, 128, a, -v, 128, 128); g.restore();
          if (mid) for (let c = 0; c < 2; c++) { const s = k === 1 ? -1 : 1, y0 = -v + 12 + c * 24; line(g, [0, y0, s * 16, y0 + 6 - r() * 12, s * 30, y0 + 9 - r() * 16, s * 46, y0 + 10 - r() * 20], css(rgb(ink), 0.9), 2.6); }
          g.restore();
        }
        line(g, [-2, -v, 5, -v * 0.4, -5, v * 0.2, 3, v], '#050509', 6);
        for (let k = 0; k < 10; k++) body(g, blob(r, (r() - 0.5) * 90, (k & 1 ? 1 : -1) * (v + 8 + r() * 14), 6 + r() * 7, 5 + r() * 5, 6, 0.3), css(shade(top, -0.1 - r() * 0.2)), ink, 2.5);
      });
    }

    _crackOpen(g, B, wide, E) { // zerschlagene Wand: Stümpfe und Schutt am Rand
      const r = G.dungeonMap.rng((E.gate[0] * 61 + this.seed) >>> 0), cx = B.x + B.w / 2, cy = B.y + B.h / 2, L = this.L.wings[this.wingAt(cx, cy, 0.5)];
      this._local(g, B, wide, (len) => { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) DRAW.boulder(g, r, s * (len / 2 - 6 - r() * 20), -26 + k * 17, 8 + r() * 6, L.stone, this.L.ink); });
    }

    _spike(ctx, x, y, h) { // ein Stachel (ohne Allokation)
      ctx.beginPath(); ctx.moveTo(x - 8, y + 3); ctx.lineTo(x, y + 3 - h); ctx.lineTo(x + 8, y + 3); ctx.lineTo(x, y + 8); ctx.closePath();
      ctx.fillStyle = '#cfd6e4'; ctx.fill(); ctx.strokeStyle = this.L.ink; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 3 - h); ctx.lineTo(x + 8, y + 3); ctx.lineTo(x, y + 8); ctx.closePath(); ctx.fillStyle = '#8a93a8'; ctx.fill();
    }

    // Besondere Räume je Bild: Schein des Heiligtums, Laterne, ausgefahrene Stacheln, bebende rissige Wand
    renderSpecial(ctx, camX, camY, viewW, viewH, time, S) {
      const near = (x, y) => x > camX - 160 && x < camX + viewW + 160 && y > camY - 160 && y < camY + viewH + 160, fog = S.fog;
      for (const id in S.S.rooms) {
        const q = S.S.rooms[id];
        if (fog && !fog.visited[id]) continue;
        if (q.type !== 'falle' && !near(q.x, q.y)) continue;
        if (q.type === 'stein') { if (q.art.on) { ctx.globalAlpha = 0.7 + 0.15 * Math.sin(time * 2.2); ctx.drawImage(glow(this.L.sun), q.x - 150, q.y - 150, 300, 300); } }
        else if (q.type === 'heil' && !q.art.used) { ctx.globalAlpha = 0.72 + 0.14 * Math.sin(time * 2); ctx.drawImage(glow(this.L.sun), q.x - 230, q.y - 230, 460, 460); }
        else if (q.type === 'haendler') { ctx.globalAlpha = 0.6 + 0.07 * Math.sin(time * 3.1); ctx.drawImage(glow('#ffe9c4'), q.x + 68 - 130, q.y - 126 - 130, 260, 260); }
        else if (q.chest && !q.chest.open) { ctx.globalAlpha = 0.5 + 0.12 * Math.sin(time * 2.4); ctx.drawImage(glow(this.L.sun), q.x - 130, q.y - 130, 260, 260); }
        if (q.plates) for (let k = 0; k < q.plates.length; k++) {
          const p = q.plates[k], t = p.up === undefined ? 9 : q.t - p.up, K = G.dungeonSpecialData.trap.spike;
          if (t < 0 || t > K.active + 0.25 || !near(p.x, p.y)) continue;
          const u = t < 0.07 ? t / 0.07 : t > K.active ? 1 - (t - K.active) / 0.25 : 1, h = G.dungeonSpecialData.trap.plate / 2;
          ctx.globalAlpha = 1;
          for (const [a, b] of SPIKES) { const x = p.x + a * h, y = p.y + b * h; this._spike(ctx, x, y, 27 * u); }
        }
      }
      ctx.globalAlpha = 1;
      for (const c of S.S.cracks) if (c.shake > 0) { ctx.globalAlpha = c.shake / 0.15 * 0.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0); ctx.globalAlpha = 1; }
    }

    // ---------- Kleine Bewegung (je Bild): Lichtflimmern an den Sonnen, Tropfen in Pfützen ----------
    renderMotion(ctx, camX, camY, viewW, viewH, time, density, fogged) {
      if (density < 0.5) return; // Effektqualität Niedrig: aus
      const list = this.glows;
      for (let k = 0; k < list.length; k++) {
        const q = list[k];
        if (q.x + q.r < camX || q.x - q.r > camX + viewW || q.y + q.r < camY || q.y - q.r > camY + viewH || fogged(q.x, q.y)) continue;
        ctx.globalAlpha = 0.17 + 0.05 * Math.sin(time * 1.7 + q.phase) + 0.025 * Math.sin(time * 5.3 + q.phase * 2);
        ctx.drawImage(glow(q.hex), q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      }
      ctx.lineWidth = 1.5;
      for (let k = 0; k < this.drips.length; k++) {
        const q = this.drips[k];
        if (q.x + 60 < camX || q.x - 60 > camX + viewW || q.y + 60 < camY || q.y - 60 > camY + viewH || fogged(q.x, q.y)) continue;
        const t = (time + q.phase) % 7;
        if (t > 1.6) continue;
        const f = t / 1.6;
        ctx.globalAlpha = (1 - f) * 0.45;
        ctx.strokeStyle = '#cfe4f2';
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, 2 + q.r * f, 1 + q.r * 0.5 * f, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  DungeonPainter.DRAW = DRAW;
  G.DungeonPainter = DungeonPainter;
})();
