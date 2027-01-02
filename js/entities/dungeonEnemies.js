// Aussehen der Gegner im Dungeon „Versunkene Sonnenzitadelle“ (0.10 D3, Plan Abschnitt 6): andere Zeichnung derselben Gegner-IDs.
// Verhalten, Werte und Trefferflächen bleiben (js/data/enemies.js); im Turm und in den Welten sehen sie unverändert aus.
// js/entities/enemyVisuals.js fragt draw(), solange setSkin(G.dungeonEnemies) gilt (js/main.js applyWorldTheme).
// Jede Figur wird je Haltung einmal vorgezeichnet: WALK Bilder Laufen, eins im Stand, WIND Bilder Ausholen – im Spiel nur drawImage.
// Blick im Bild nach unten (+y), draw() dreht auf die Laufrichtung (+x).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const K = '#0b0c12', WARM = '#fff0d8', EYE = '#fff1dc', TAU = Math.PI * 2;
  const WALK = 8, WIND = 5, HALF = 46; // HALF: halbe Bildbreite in px bei Größe 1
  const LOOP = TAU / 7; // s: gemeinsame Länge des Laufbilds (alle Schwingungen sind Vielfache davon)
  const DRAW = {};
  // Name und Funkenfarben je Gegner
  const INFO = {
    skeletonWarrior: { name: () => G.t('dungeon.enemy.skeletonWarrior'), r: 14, colors: ['#c8b08a', '#8c6a52'], edge: true },
    skeletonArcher: { name: () => G.t('dungeon.enemy.skeletonArcher'), r: 14, colors: ['#3f7a46', '#d8cca8'], edge: true },
    shadowWolf: { name: () => G.t('dungeon.enemy.shadowWolf'), r: 14, colors: ['#5d6a90', '#ffe9c0'] },
    bloodBat: { name: () => G.t('dungeon.enemy.bloodBat'), r: 11, colors: ['#86bdf0', '#7fbf6a'], size: 1.2, edge: true },
    lightWarden: { name: () => G.t('dungeon.enemy.lightWarden'), r: 24, colors: ['#8a6450', '#5f8f7a'], edge: true },
    darkMage: { name: () => G.t('dungeon.enemy.darkMage'), r: 14, colors: ['#4660cc', '#e0d4b4'], edge: true },
    gunTurret: { name: () => G.t('dungeon.enemy.gunTurret'), r: 20, colors: ['#a8a08a', '#5a8ad6'], still: true },
  };
  const P = (g, p, fill, lw, stroke) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineJoin = 'round'; g.strokeStyle = stroke || K; g.lineWidth = lw; g.stroke(); } };
  const C = (g, x, y, r, fill, lw, stroke) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = stroke || K; g.lineWidth = lw; g.stroke(); } };
  const E = (g, x, y, a, b, rot, fill, lw, stroke) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = stroke || K; g.lineWidth = lw; g.stroke(); } };
  const LN = (g, p, col, w) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  const LIMB = (g, p, col, w, o) => { LN(g, p, K, w + (o || 3.4)); LN(g, p, col, w); };
  const mir = (p) => p.map(([a, b]) => [-a, b]);
  const at = (g, fn) => { g.save(); fn(); g.restore(); };
  const slit = (g, x, y, w, h, tilt) => { // schräges, böses Auge
    for (const d of [-1, 1]) { g.save(); g.translate(d * x, y); g.rotate(d * -(tilt || 0.3)); g.fillStyle = EYE; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, TAU); g.fill(); g.restore(); }
  };
  const glow = (g, x, y, r, a) => { g.save(); g.globalAlpha = a; C(g, x, y, r, WARM); g.globalAlpha = a * 0.6; C(g, x, y, r * 1.6, WARM); g.restore(); };
  const step = (o) => Math.sin((o.t || 0) * 7) * (o.walk || 0);

  function helmet(g, y, r, base, hi, crest) {
    C(g, 0, y, r, base, 2.4);
    g.save(); g.beginPath(); g.arc(0, y, r - 1.2, 0, TAU); g.clip(); E(g, -r * 0.3, y - r * 0.35, r * 0.7, r * 0.5, -0.5, hi); g.restore();
    P(g, [[-2.4, y - r], [2.4, y - r], [3, y + r * 0.72], [-3, y + r * 0.72]], crest, 1.4);
  }
  DRAW.skeletonWarrior = function (g, o) { // Skelettkrieger: Sandsteinhelm, Rippen, Blockarme mit Moos, breites Schwert
    const q = step(o), w = o.wind || 0;
    at(g, () => {
      E(g, -6, 12 + q * 4, 4, 5, 0, '#8f7a5a', 2); E(g, 6, 12 - q * 4, 4, 5, 0, '#8f7a5a', 2);
      // Rippenkasten
      P(g, [[-11, -2], [11, -2], [9, 12], [4, 16], [-4, 16], [-9, 12]], '#6a5a42', 2.2);
      for (let k = 0; k < 3; k++) for (const d of [-1, 1]) LN(g, [[d * 2, 4 + k * 4], [d * (9 - k), 2.5 + k * 4]], '#d8c6a0', 2.2);
      LN(g, [[0, 3], [0, 14]], '#e6d8b6', 2.6);
      // linker Arm (frei)
      LIMB(g, [[15, -4], [19, 5 - q * 3], [16, 14 - q * 4]], '#c8b08a', 7); LN(g, [[16.5, 4.5 - q * 3], [21, 6 - q * 3]], K, 1.4); C(g, 16, 15 - q * 4, 3.6, '#d8c6a0', 2);
      // Schwertarm: Ausholen zieht das Schwert nach hinten außen
      g.save(); g.translate(-15, -3); g.rotate(w * 1.5 + q * 0.12);
      LIMB(g, [[0, 0], [-4, 8], [0, 15]], '#c8b08a', 7); LN(g, [[-6.5, 7.5], [-1.5, 8.5]], K, 1.4);
      g.save(); g.translate(1, 15); g.rotate(-0.62);
      P(g, [[-3.6, 4], [3.6, 4], [4, 26], [0, 33], [-4, 26]], '#dccfae', 2.2); LN(g, [[0.2, 7], [0.2, 26]], '#a8946c', 1.4);
      P(g, [[-7, 1], [7, 1], [7, 5], [-7, 5]], '#a88e66', 1.8); g.restore();
      C(g, 1, 15, 3.6, '#d8c6a0', 2); g.restore();
      // Schultern + Moos
      for (const d of [-1, 1]) { P(g, [[d * 10, -10], [d * 18, -9], [d * 20, -2], [d * 13, 1]], '#c8b08a', 2.2); }
      P(g, [[13, -9], [18, -8], [17, -4], [14, -5]], '#6c8a44'); P(g, [[-16, -8], [-12, -9], [-13, -5]], '#6c8a44');
      // Schädel + Helm
      E(g, 0, 1.5, 6.5, 5.5, 0, '#d8c6a0', 2); P(g, [[-6.5, 0], [6.5, 0], [4, 4], [-4, 4]], '#1a1410'); slit(g, 3.5, 2, 2.8, 1.7);
      helmet(g, -8, 11, '#8c6a52', '#a8846a', '#d8c6a0'); g.beginPath(); g.arc(0, -8, 9.8, 0.35, Math.PI - 0.35); g.strokeStyle = '#c8ae88'; g.lineWidth = 2; g.stroke();
    });
  };

  DRAW.skeletonArcher = function (g, o) { // Skelettschütze: spitze grüne Kapuze, Knochenarme, Bogen quer vorn, Lichtpfeil
    const q = step(o), w = o.wind || 0;
    at(g, () => {
      E(g, -5, 9 + q * 4, 3.4, 4.6, 0, '#b8aa84', 2); E(g, 5, 9 - q * 4, 3.4, 4.6, 0, '#b8aa84', 2);
      const pull = 8 - w * 9, by = 17 + w * 1.5;
      // Bogen
      const bow = () => { g.beginPath(); g.moveTo(-25, by - 5); g.quadraticCurveTo(-15, by + 7, -4, by + 1); g.lineTo(4, by + 1); g.quadraticCurveTo(15, by + 7, 25, by - 5); };
      g.lineCap = 'round'; bow(); g.strokeStyle = K; g.lineWidth = 6.4; g.stroke(); bow(); g.strokeStyle = '#cbb98e'; g.lineWidth = 3.4; g.stroke();
      LN(g, [[-25, by - 5], [0, pull], [25, by - 5]], K, 2.6); LN(g, [[-25, by - 5], [0, pull], [25, by - 5]], '#efe6cc', 1.2);
      // Umhang + Brustkorb
      P(g, [[-8, -8], [-20, -1], [-17, 6], [-7, 6], [0, 9], [7, 6], [17, 6], [20, -1], [8, -8]], '#2f5a36', 2.2);
      P(g, [[-6, 1], [6, 1], [4, 9], [-4, 9]], '#3a3226', 1.6); for (let k = 0; k < 2; k++) LN(g, [[-4, 4 + k * 3], [4, 4 + k * 3]], '#d8cca8', 1.6);
      for (const d of [-1, 1]) { LIMB(g, [[d * 13, 2], [d * 12, 9], [d * (d > 0 ? 3 : 4), d > 0 ? pull + 1 : by]], '#d8cca8', 3.4, 3); }
      // Pfeil
      LN(g, [[0, pull], [0, by + 10]], K, 4); LN(g, [[0, pull], [0, by + 10]], WARM, 2);
      if (w > 0) glow(g, 0, by + 11, 3 + w * 3, 0.25 + w * 0.3);
      P(g, [[-4, by + 8], [4, by + 8], [0, by + 16]], WARM, 1.8);
      // Kapuze
      P(g, [[0, -25], [8, -16], [12, -5], [8, 1], [0, -3], [-8, 1], [-12, -5], [-8, -16]], '#3f7a46', 2.4);
      P(g, [[0, -23], [7, -15], [10, -5], [0, -9]], '#356a3c'); LN(g, [[0, -23], [0, -9]], '#64a066', 1.6);
      P(g, [[-7.5, -0.5], [0, -6], [7.5, -0.5], [4, 5], [0, 7.5], [-4, 5]], '#14180f', 1.8); P(g, [[-3.4, 3.5], [3.4, 3.5], [0, 7]], '#d8cca8');
      slit(g, 3.3, 1.2, 2.6, 1.5); LN(g, [[-8, 0.6], [0, -5.4], [8, 0.6]], '#7fbf7a', 1.3);
    });
  };

  DRAW.shadowWolf = function (g, o) { // R6: Form des vorhandenen Schattenwolfs (js/entities/enemyForms.js shadowWolf, gleiche ID) in Finsterfarben + Lichtriss
    const t = o.t || 0, w = o.wind || 0, r = 15, RIM = '#aab4d2', LO = '#1f2538', B = '#353e5c', HI = '#5d6a90', LEG = '#4c567a';
    const q = (p) => { g.beginPath(); g.moveTo(p[0][0] * r, p[0][1] * r); for (let i = 1; i < p.length; i++) { const a = p[i]; if (a.length > 2) g.quadraticCurveTo(a[0] * r, a[1] * r, a[2] * r, a[3] * r); else g.lineTo(a[0] * r, a[1] * r); } g.closePath(); };
    const fur = (cx, rx, ry, n, tip, a0) => { const a1 = TAU - a0; g.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; if (i) { const m = a - (a1 - a0) / n * 0.35; g.lineTo((cx + Math.cos(m) * rx * tip) * r, Math.sin(m) * ry * tip * r); } const px = (cx + Math.cos(a) * rx) * r, py = Math.sin(a) * ry * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); };
    at(g, () => {
      g.rotate(Math.PI / 2); g.translate(-w * 5, 0); g.scale(1 - w * 0.08, 1 + w * 0.05);
      const sw = Math.sin(t * 7) * r * (0.1 + 0.22 * (o.walk || 0)), st = Math.sin(t * 14) * r * 0.18 * (o.walk || 0);
      const tail = () => { g.beginPath(); g.moveTo(-r * 0.7, -r * 0.14); g.quadraticCurveTo(-r * 1.3, -r * 0.55 + sw * 0.6, -r * 2.2, sw - 3); g.quadraticCurveTo(-r * 1.4, r * 0.45 + sw * 0.6, -r * 0.7, r * 0.14); g.closePath(); };
      const legs = () => { g.beginPath(); for (let k = 0; k < 4; k++) { const e = k % 2 ? 1 : -1, px = (k < 2 ? 0.5 : -0.8) * r, d = k === 0 || k === 3 ? st : -st; g.moveTo(px, e * r * 0.4); g.lineTo(px + d * 0.5, e * r); g.lineTo(px + r * 0.36 + d + (k < 2 ? w * 5 : 0), e * r * 1.1); } g.lineCap = 'round'; };
      const parts = [[() => fur(-0.4, 0.86, 0.62, 9, 1.24, 0.5), LO], [() => fur(0, 0.72, 0.74, 9, 1.28, 0.75), B],
        [() => q([[0.92, 0.4], [0.28, 1.04], [0.42, 0.24]]), B], [() => q([[0.92, -0.4], [0.28, -1.04], [0.42, -0.24]]), B],
        [() => q([[1.82, 0], [1.62, 0.15, 1.2, 0.2], [1.02, 0.54, 0.62, 0.5], [0.3, 0.3, 0.3, 0], [0.3, -0.3, 0.62, -0.5], [1.02, -0.54, 1.2, -0.2], [1.62, -0.15, 1.82, 0]]), '#3f4a6c']];
      g.lineJoin = 'round'; const S = (c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
      tail(); S(RIM, 6.6); legs(); S(RIM, 8.4); for (const [p] of parts) { p(); S(RIM, 6.6); }        // heller Rand außen um die ganze Figur
      tail(); S(K, 4); g.fillStyle = B; g.fill(); legs(); S(K, 6.2); legs(); S(LEG, 3.4);
      for (const [p, c] of parts) { p(); S(K, 3.8); g.fillStyle = c; g.fill(); }
      g.beginPath(); g.moveTo(-r * 1.1, sw * 0.3); g.lineTo(-r * 1.9, sw * 0.9 - 2); S(HI, 2);
      for (const e of [-1, 1]) { q([[0.76, e * 0.46], [0.42, e * 0.8], [0.52, e * 0.34]]); g.fillStyle = HI; g.fill(); }
      q([[1.5, 0], [0.9, 0.15], [0.42, 0], [0.9, -0.15]]); g.fillStyle = HI; g.fill(); C(g, r * 1.68, 0, r * 0.1, K);
      const cr = [[0.1, 0.05], [-0.22, -0.14], [-0.5, 0.12], [-0.84, -0.06], [-1.1, 0.03]].map(([a, b]) => [a * r, b * r]); g.globalAlpha = 0.3 + 0.35 * w; LN(g, cr, WARM, 4); g.globalAlpha = 1; LN(g, cr, '#ffe9c0', 1.5); LN(g, [cr[1], [-0.3 * r, -0.4 * r]], '#ffe9c0', 1.1); LN(g, [cr[2], [-0.62 * r, 0.38 * r]], '#ffe9c0', 1.1);
      for (const e of [-1, 1]) { g.save(); g.translate(r * 1.0, e * r * 0.28); g.rotate(e * 0.45); g.beginPath(); g.ellipse(0, 0, 2.7, 1.4, 0, 0, TAU); g.fillStyle = EYE; g.fill(); g.restore(); }
    });
  };

  DRAW.bloodBat = function (g, o) { // Blutfledermaus: Glassplitter in Blau/Grün um einen hellen Kern, Flügelschlag über die Breite
    const t = o.t || 0, w = o.wind || 0, flap = 0.8 + 0.2 * Math.cos(t * 14) - w * 0.25;
    at(g, () => {
      g.translate(0, Math.sin(t * 7) * 1.5);
      const up = [[[3, -3], [6, -12], [13, -14], [14, -7], [8, -1]], [[15, -15], [26, -19], [23, -10], [16, -8]], [[9, 0], [16, -5], [22, -6], [18, 0], [11, 3]]];
      const col = ['#5f9ede', '#86bdf0', '#7fbf6a'], low = [[[4, 3], [11, 4], [15, 9], [11, 14], [6, 10]], [[13, 3], [20, 2], [21, 7], [16, 7]]];
      for (const d of [-1, 1]) {
        g.save(); g.scale(d * flap, 1);
        up.forEach((p, k) => { P(g, p, col[k], 2); LN(g, [[p[0][0] + 1.4, p[0][1] - 1], [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2 + 2]], k === 2 ? '#b6e09c' : '#d4ecff', 1.1); });
        P(g, low[0], '#6fb25c', 2); P(g, low[1], '#5f9ede', 1.8); LN(g, [[6, 5], [11, 11]], '#b6e09c', 1.1); g.restore();
      }
      if (w > 0) glow(g, 0, 2, 5 + w * 3, 0.2 + 0.25 * w);
      P(g, [[0, -9], [3.4, -1], [2.4, 7], [0, 13], [-2.4, 7], [-3.4, -1]], '#efe2c2', 2); P(g, [[0, -7], [0, 11], [2, 6], [2.8, -1]], '#cdbb92'); slit(g, 1.9, 4, 1.8, 1.3, -0.3); // Augen vorn
    });
  };

  DRAW.lightWarden = function (g, o) { // Lichtschildner: Kupferhelm, breiter gebogener Torschild mit Mittelkeil und Grünspan
    const q = step(o), w = o.wind || 0;
    at(g, () => {
      E(g, -7, -4 + q * 4, 4.4, 5.4, 0, '#5e4838', 2); E(g, 7, -4 - q * 4, 4.4, 5.4, 0, '#5e4838', 2);
      for (const d of [-1, 1]) { P(g, [[d * 8, -13], [d * 17, -11], [d * 20, -3], [d * 14, 1], [d * 8, -2]], '#85604c', 2.2); LIMB(g, [[d * 17, -3], [d * 18, 5 + w * 4]], '#6e5040', 5); }
      P(g, [[13, -11], [17, -9], [15, -6]], '#5f8f7a'); P(g, [[-17, -7], [-13, -8], [-15, -4]], '#5f8f7a');
      E(g, 0, 0, 7, 6, 0, '#3a2c24', 2); slit(g, 3.9, 2, 2.8, 1.7);
      helmet(g, -8, 11, '#85604c', '#a07a62', '#b0907a'); g.beginPath(); g.arc(0, -8, 9.8, 0.35, Math.PI - 0.35); g.strokeStyle = '#b0907a'; g.lineWidth = 2; g.stroke();
      // Schild
      g.translate(0, w * 5);
      const outer = [[-26, 1], [-22, -1], [-12, 5], [0, 7], [12, 5], [22, -1], [26, 1], [23, 18], [12, 24], [0, 26], [-12, 24], [-23, 18]];
      P(g, outer, '#8a6450', 2.6); P(g, [[-22, 5], [-12, 10], [0, 12], [12, 10], [22, 5], [20, 15], [11, 20], [0, 22], [-11, 20], [-20, 15]], '#5e4636', 1.6);
      LN(g, [[-22, 1.4], [-12, 7], [0, 9], [12, 7], [22, 1.4]], '#c0a088', 1.8);
      for (const d of [-1, 1]) { LN(g, [[d * 13, 9], [d * 12, 20]], K, 1.8); P(g, [[d * 15, 9], [d * 20, 7], [d * 19, 13], [d * 16, 15]], '#5f8f7a'); P(g, [[d * 6, 15], [d * 10, 13], [d * 9, 18]], '#5f8f7a'); P(g, [[d * 20, 15], [d * 23, 13], [d * 21, 18]], '#77a892'); }
      P(g, [[-4.6, 8], [0, 5], [4.6, 8], [3.6, 23], [0, 31], [-3.6, 23]], '#a88470', 2.2); P(g, [[0, 6], [3.6, 8.6], [2.8, 22], [0, 29]], '#85604c'); LN(g, [[-2, 9], [-1.6, 21]], '#d0b4a0', 1.2);
      if (w > 0) { g.globalAlpha = 0.35 * w + 0.15; LN(g, [[-22, 19.5], [-12, 25.5], [0, 29], [12, 25.5], [22, 19.5]], WARM, 2.4); g.globalAlpha = 1; }
    });
  };

  DRAW.darkMage = function (g, o) { // Dunkler Magier: königsblaue Lagen, Sonnenfinsternis auf dem Rücken, Stab und Buch
    const q = step(o), w = o.wind || 0;
    at(g, () => {
      const lay = (d, p, c) => { const r = d > 0 ? p : mir(p); P(g, r, c, 2.2); LN(g, [r[1], r[2]], '#e0d4b4', 2); };
      for (const d of [-1, 1]) { lay(d, [[6, -14], [25 + q * d, -6], [18 + q * d, 4], [8, 6]], '#26357e'); lay(d, [[4, -18], [22, -14], [20, -3], [7, 2]], '#3a50b4'); }
      P(g, [[-14, -19], [-7, -23], [7, -23], [14, -19], [10, -4], [0, 2], [-10, -4]], '#4660cc', 2.2); LN(g, [[-9, -18], [-6, -5]], '#2c3c90', 1.4); LN(g, [[9, -18], [6, -5]], '#2c3c90', 1.4);
      glow(g, 0, -14, 6.5, 0.14 + 0.16 * w); C(g, 0, -14, 6.6, WARM, 1.6); C(g, 0, -14, 4.8, '#07070c');
      // Arme, Stab, Buch
      const up = -w * 8;
      LIMB(g, [[-16, -1], [-20, 7 + up]], '#d8cca8', 3.4, 3); LIMB(g, [[16, -1], [19, 9]], '#d8cca8', 3.4, 3);
      LN(g, [[-20, 2 + up], [-20, 21 + up]], K, 4.4); LN(g, [[-20, 2 + up], [-20, 21 + up]], '#cbb98e', 2.2);
      if (w > 0) glow(g, -20, 24 + up, 6 + 3 * w, 0.2 + 0.35 * w);
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; LN(g, [[-20 + Math.cos(a) * 4, 24 + up + Math.sin(a) * 4], [-20 + Math.cos(a) * 6.6, 24 + up + Math.sin(a) * 6.6]], K, 3); LN(g, [[-20 + Math.cos(a) * 4, 24 + up + Math.sin(a) * 4], [-20 + Math.cos(a) * 6.4, 24 + up + Math.sin(a) * 6.4]], WARM, 1.5); }
      C(g, -20, 24 + up, 4, WARM, 1.5); C(g, -20, 24 + up, 2, '#07070c');
      P(g, [[12, 11], [20, 13], [28, 10], [29, 20], [21, 23], [13, 21]], '#8a7a58', 2.2); P(g, [[13.4, 11.6], [20, 14], [20.6, 21.4], [14, 19.6]], '#efe4c8'); P(g, [[20.6, 14], [27, 11.6], [27.6, 19], [21.2, 21.4]], '#e0d3b0'); for (let k = 0; k < 2; k++) { LN(g, [[15, 14.5 + k * 2.6], [18.6, 15.6 + k * 2.6]], '#9a8c6a', 0.9); LN(g, [[22.4, 15.6 + k * 2.6], [26, 14.3 + k * 2.6]], '#9a8c6a', 0.9); }
      // Kapuze vorn
      P(g, [[0, -6], [7, 0], [9, 8], [4, 11], [0, 8], [-4, 11], [-9, 8], [-7, 0]], '#3a50b4', 2.2); LN(g, [[0, -4], [0, 7]], '#5a74e0', 1.3);
      P(g, [[-5.4, 9], [0, 5.5], [5.4, 9], [2.6, 15], [0, 18], [-2.6, 15]], '#101018', 1.6); P(g, [[-2.4, 13.6], [2.4, 13.6], [0, 17.4]], '#d8cca8'); slit(g, 2.7, 10.6, 2.4, 1.5); LN(g, [[-8.4, 8.4], [0, 4.8], [8.4, 8.4]], '#e0d4b4', 1.7);
    });
  };

  DRAW.gunTurret = function (g, o) { // Bolzenturm: Kalksteinring, Buntglas, Sonnenstern, Rohr nach vorn
    const w = o.wind || 0, t = o.t || 0;
    at(g, () => {
      C(g, 0, 0, 25, '#a8a08a', 2.6); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + 0.13; LN(g, [[Math.cos(a) * 19, Math.sin(a) * 19], [Math.cos(a) * 24, Math.sin(a) * 24]], '#857b64', 1.4); }
      g.beginPath(); g.arc(0, 0, 23.4, Math.PI * 1.05, Math.PI * 1.75); g.strokeStyle = '#cfc6ae'; g.lineWidth = 1.8; g.stroke();
      P(g, [[17, -18], [22, -12], [19, -11], [16, -14]], '#a89e86', 1.4);
      C(g, 0, 0, 18.4, '#27407e', 2.2); g.save(); g.beginPath(); g.arc(0, 0, 17.4, 0, TAU); g.clip();
      const gl = ['#3b62b4', '#5a8ad6', '#2f4f98', '#7aa8e4']; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, r = k % 2 ? 9 : 14, b = a + 0.3; P(g, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * (r - 1), Math.sin(b) * (r - 1)], [Math.cos(b) * (r + 5), Math.sin(b) * (r + 5)], [Math.cos(a - 0.05) * (r + 4), Math.sin(a - 0.05) * (r + 4)]], gl[k % 4], 1); } g.restore();
      g.save(); g.rotate(t * 0.15); const st = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU - Math.PI / 2, l = k % 2 ? 6.5 : 16.5; st.push([Math.cos(a) * l, Math.sin(a) * l]); } P(g, st, '#e4dabe', 2); g.restore();
      const ry = -w * 4; P(g, [[-5, 7 + ry], [5, 7 + ry], [6, 32 + ry], [-6, 32 + ry]], '#bfb496', 2.2); LN(g, [[-3, 9 + ry], [-3.4, 28 + ry]], '#e8dfc6', 1.6); P(g, [[-6.4, 12 + ry], [6.4, 12 + ry], [6.6, 15.4 + ry], [-6.6, 15.4 + ry]], '#d8ceb2', 1.6);
      P(g, [[-7, 30 + ry], [7, 30 + ry], [7, 36 + ry], [-7, 36 + ry]], '#d8ceb2', 2); E(g, 0, 36 + ry, 4.6, 2.5, 0, w > 0.3 ? WARM : '#1c1c22', 1.4);
      if (w > 0) { glow(g, 0, 0, 7 + 4 * w, 0.2 + 0.3 * w); glow(g, 0, 37 + ry, 4 + 4 * w, 0.3 * w); }
      C(g, 0, 0, 6.2, WARM, 2);
    });
  };


  const sheets = new Map(); // Gegner-ID → Bilder [Laufen …, Stand, Ausholen …]
  let scale = 2;
  // heller Außenrand (Lesbarkeit auf allen Böden): Umriss der Figur eingefärbt, 1,5 px ringsum, unter der Figur
  function outline(g, cv, n, id, o) {
    const t = document.createElement('canvas'), z = INFO[id].size || 1;
    t.width = t.height = n;
    const c = t.getContext('2d');
    c.setTransform(scale * z, 0, 0, scale * z, n / 2, n / 2);
    DRAW[id](c, o);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#cfd3e0';
    c.fillRect(0, 0, n, n);
    const e = document.createElement('canvas');
    e.width = e.height = n;
    const q = e.getContext('2d');
    for (let k = 0; k < 12; k++) q.drawImage(t, Math.cos(k / 12 * TAU) * 1.5 * scale, Math.sin(k / 12 * TAU) * 1.5 * scale);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 0.55;
    g.drawImage(e, 0, 0);
    g.restore();
  }

  function bake(id) {
    const list = [], n = Math.ceil(HALF * 2 * scale);
    for (let k = 0; k < WALK + 1 + WIND; k++) {
      const o = k < WALK ? { t: k / WALK * LOOP, walk: 1, wind: 0 } : k === WALK ? { t: 0, walk: 0, wind: 0 } : { t: 0, walk: 0, wind: (k - WALK) / WIND };
      const cv = document.createElement('canvas');
      cv.width = cv.height = n;
      const g = cv.getContext('2d');
      g.setTransform(scale, 0, 0, scale, n / 2, n / 2);
      if (INFO[id].edge) outline(g, cv, n, id, o);
      const z = INFO[id].size || 1;
      g.scale(z, z);
      DRAW[id](g, o);
      list.push(cv);
    }
    sheets.set(id, list);
    return list;
  }

  G.dungeonEnemies = Object.freeze({
    INFO, DRAW,
    kit: { K, TAU, P, C, E, LN, LIMB, at, slit }, // Zeichenhilfen für die Wächter (js/entities/dungeonBosses.js)
    has: (id) => !!DRAW[id],
    name: (id) => INFO[id].name(),
    colors: (id) => INFO[id].colors,
    // Beim Betreten alle Bilder bauen (hinter der Einblendung); ratio = Pixeldichte
    prewarm(ratio) {
      const s = Math.max(1.5, Math.min(3, (ratio || 1) * 1.5));
      if (s !== scale) { scale = s; sheets.clear(); }
      for (const id in DRAW) if (!sheets.has(id)) bake(id);
    },
    // Zeichnet in die schon verschobene und auf die Blickrichtung gedrehte Zeichenfläche
    // move: läuft gerade; wind: 0 = nicht, sonst 0…1 Fortschritt des Ausholens
    draw(ctx, id, r, time, move, wind) {
      const list = sheets.get(id) || bake(id), I = INFO[id];
      let k = WALK;
      if (wind > 0) k = WALK + Math.max(1, Math.min(WIND, Math.ceil(wind * WIND)));
      else if ((move && !I.still) || id === 'bloodBat') k = Math.floor((time / LOOP - Math.floor(time / LOOP)) * WALK) % WALK; // der Falter flattert immer
      const h = HALF * r / I.r;
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(list[k], -h, -h, h * 2, h * 2);
      ctx.rotate(Math.PI / 2);
    },
  });
})();
