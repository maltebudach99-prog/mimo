// Begleiter in der Draufsicht (seit 0.7 F8): Fuchs, Drache, Geisterwolf, Kristallwesen, Schattenkatze. Eine Zeichnung für Spiel und
// Begleiter-Menü (visual.look in js/data/companions.js). +x = Blickrichtung, Mitte = (0, 0), r = Radius (im Spiel 11 px): nur Umriss,
// Augen und Schweif/Flügel/Splitter tragen, keine Schuppen oder Fellhaare. Farben in G.artStyle.companions, Trefferfläche unverändert.
// Live gezeichnet, keine Allokationen pro Bild.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  function fillOut(ctx, fill, C, w) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = w;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  // Schweif nach hinten (Fuß bei −0,8 r), wedelt. style: 'flame' buschig mit geschwungener Spitze (Fuchs), 'shaggy' mit Zotteln (Wolf),
  // 'thin' lange dünne S-Kurve (Katze)
  function tail(ctx, r, sway, o, C) {
    const L = r * C.tail, W = r * C.tailW, x0 = -r * 0.8;
    if (C.tailStyle === 'thin') {
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.bezierCurveTo(x0 - L * 0.35, r * 0.75 + sway, x0 - L * 0.6, -r * 0.85 + sway, x0 - L, r * 0.1 + sway * 1.6);
      ctx.lineCap = 'round';
      ctx.lineWidth = W + o * 1.7;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.lineWidth = W;
      ctx.strokeStyle = C.tailCol;
      ctx.stroke();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.bezierCurveTo(x0 - L * 0.1, -W * 0.7, x0 - L * 0.35, -W * 1.5 + sway * 0.6, x0 - L * 0.72, -W * 0.75 + sway);
    if (C.tailStyle === 'shaggy') {
      ctx.lineTo(x0 - L * 0.78, -W * 1.1 + sway);
      ctx.lineTo(x0 - L * 0.88, -W * 0.35 + sway * 1.2);
    }
    ctx.quadraticCurveTo(x0 - L * 0.92, -W * 0.3 + sway * 1.2, x0 - L, -W * 0.55 + sway * 1.7);
    ctx.quadraticCurveTo(x0 - L * 0.98, W * 0.5 + sway * 1.3, x0 - L * 0.7, W * 0.9 + sway);
    if (C.tailStyle === 'shaggy') {
      ctx.lineTo(x0 - L * 0.62, W * 1.35 + sway * 0.8);
      ctx.lineTo(x0 - L * 0.48, W * 0.95 + sway * 0.7);
    }
    ctx.bezierCurveTo(x0 - L * 0.35, W * 1.2 + sway * 0.5, x0 - L * 0.1, W * 0.7, x0, 0);
    ctx.closePath();
    fillOut(ctx, C.tailCol, C, o);
    ctx.beginPath(); // helle Spitze
    ctx.moveTo(x0 - L * 0.94, -W * 0.38 + sway * 1.5);
    ctx.quadraticCurveTo(x0 - L * 0.9, W * 0.45 + sway * 1.2, x0 - L * 0.66, W * 0.6 + sway);
    ctx.quadraticCurveTo(x0 - L * 0.55, 0 + sway * 0.8, x0 - L * 0.7, -W * 0.45 + sway);
    ctx.closePath();
    ctx.fillStyle = C.tailHi;
    ctx.fill();
  }

  // Vierbeiner: Schweif, Pfoten, Rumpf, Kopf mit Ohren und Schnauze (Maße in G.artStyle.companions)
  function canine(ctx, r, t, C) {
    const sway = Math.sin(t * 5) * r * 0.3;
    const step = Math.sin(t * 9) * r * 0.14;
    const o = Math.max(2, r * 0.21);
    tail(ctx, r, sway, o, C);
    ctx.beginPath(); // Pfoten ragen seitlich heraus
    for (let k = 0; k < 4; k++) {
      const s = k % 2 ? 1 : -1, x = (k < 2 ? r * 0.32 : -r * 0.72) + (k === 0 || k === 3 ? step : -step), y = s * r * (k < 2 ? 0.6 : 0.56);
      ctx.moveTo(x + r * 0.24, y);
      ctx.ellipse(x, y, r * 0.24, r * 0.17, 0, 0, TAU);
    }
    fillOut(ctx, C.paw, C, o);
    ctx.beginPath(); // Rumpf, der Wolf mit Zotteln an den Schultern
    ctx.moveTo(r * 0.5, 0);
    ctx.lineTo(r * 0.42, -r * 0.26);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.3, 0, -r * 0.5);
    if (C.ruff) { ctx.lineTo(-r * 0.02, -r * 1.0); ctx.lineTo(-r * 0.3, -r * 0.55); ctx.lineTo(-r * 0.46, -r * 0.92); }
    ctx.quadraticCurveTo(-r * 1.0, -r * 0.55, -r * 1.02, 0);
    ctx.quadraticCurveTo(-r * 1.0, r * 0.55, C.ruff ? -r * 0.46 : -r * 0.3, C.ruff ? r * 0.92 : r * 0.55);
    if (C.ruff) { ctx.lineTo(-r * 0.3, r * 0.55); ctx.lineTo(-r * 0.02, r * 1.0); }
    ctx.lineTo(0, r * 0.5);
    ctx.quadraticCurveTo(r * 0.2, r * 0.3, r * 0.42, r * 0.26);
    ctx.closePath();
    fillOut(ctx, C.body, C, o);
    ctx.beginPath(); // Rückenlinie
    ctx.moveTo(-r * 0.8, 0);
    ctx.lineTo(-r * 0.1, 0);
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.18;
    ctx.strokeStyle = C.bodyHi;
    ctx.stroke();
    ctx.beginPath(); // Kopf: breite Wangen, Schnauze nach vorn
    if (C.round) ctx.ellipse(r * 0.82, 0, r * 0.52, r * 0.62, 0, 0, TAU);
    else {
      ctx.moveTo(r * 0.36, 0);
      ctx.quadraticCurveTo(r * 0.3, -r * 0.62, r * 0.72, -r * 0.58);
      ctx.quadraticCurveTo(r * 0.98, -r * 0.5, r * 1.06, -r * 0.2);
      ctx.quadraticCurveTo(r * (1.02 + C.snout), -r * 0.2, r * (1.02 + C.snout), 0);
      ctx.quadraticCurveTo(r * (1.02 + C.snout), r * 0.2, r * 1.06, r * 0.2);
      ctx.quadraticCurveTo(r * 0.98, r * 0.5, r * 0.72, r * 0.58);
      ctx.quadraticCurveTo(r * 0.3, r * 0.62, r * 0.36, 0);
    }
    ctx.closePath();
    fillOut(ctx, C.head, C, o);
    if (C.cheek) { // helle Wangen
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(r * 0.76, s * r * 0.52);
        ctx.quadraticCurveTo(r * 1.0, s * r * 0.44, r * 1.08, s * r * 0.14);
        ctx.lineTo(r * (0.96 + C.snout), s * r * 0.12);
        ctx.quadraticCurveTo(r * 0.98, s * r * 0.1, r * 0.76, s * r * 0.52);
        ctx.fillStyle = C.cheek;
        ctx.fill();
      }
    }
    for (let s = -1; s <= 1; s += 2) { // Ohren sitzen auf dem Kopf, Spitzen nach hinten außen; Innenseite dunkel
      ctx.beginPath();
      ctx.moveTo(r * 0.92, s * r * 0.44);
      ctx.lineTo(r * (0.56 - 0.18 * C.ear), s * r * (0.56 + 0.62 * C.ear));
      ctx.lineTo(r * 0.46, s * r * 0.24);
      ctx.closePath();
      fillOut(ctx, C.head, C, o * 0.9);
      ctx.beginPath();
      ctx.moveTo(r * 0.78, s * r * 0.5);
      ctx.lineTo(r * (0.57 - 0.12 * C.ear), s * r * (0.54 + 0.42 * C.ear));
      ctx.lineTo(r * 0.54, s * r * 0.4);
      ctx.closePath();
      ctx.fillStyle = C.earCol;
      ctx.fill();
      ctx.beginPath(); // Auge
      ctx.ellipse(r * 0.9, s * r * 0.25, r * 0.17, r * 0.1, s * 0.5, 0, TAU);
      ctx.fillStyle = C.eye;
      ctx.fill();
    }
    if (C.nose) {
      ctx.beginPath();
      ctx.arc(r * (0.98 + C.snout), 0, r * 0.1, 0, TAU);
      ctx.fillStyle = C.nose;
      ctx.fill();
    }
  }

  function dragon(ctx, r, t, C) {
    const o = Math.max(2.2, r * 0.24);
    const flap = 0.85 + 0.15 * Math.sin(t * 7);
    const sway = Math.sin(t * 4) * r * 0.3;
    ctx.beginPath(); // Schwanz mit heller Spitze
    ctx.moveTo(-r * 0.5, -r * 0.3);
    ctx.quadraticCurveTo(-r * 1.4, -r * 0.2 + sway, -r * 2.1, sway * 1.4);
    ctx.quadraticCurveTo(-r * 1.3, r * 0.25 + sway, -r * 0.5, r * 0.3);
    ctx.closePath();
    fillOut(ctx, C.body, C, o);
    for (let s = -1; s <= 1; s += 2) { // Flügel: drei Zacken nach hinten
      ctx.beginPath();
      ctx.moveTo(r * 0.12, s * r * 0.36);
      ctx.lineTo(r * 0.3, s * r * 2.1 * flap);
      ctx.quadraticCurveTo(-r * 0.2, s * r * 1.6 * flap, -r * 0.6, s * r * 1.85 * flap);
      ctx.quadraticCurveTo(-r * 0.55, s * r * 1.25 * flap, -r * 1.12, s * r * 1.15 * flap);
      ctx.quadraticCurveTo(-r * 0.7, s * r * 0.6, -r * 0.55, s * r * 0.3);
      ctx.closePath();
      fillOut(ctx, C.wing, C, o * 0.9);
      ctx.beginPath(); // Flügelarm
      ctx.moveTo(r * 0.08, s * r * 0.4);
      ctx.lineTo(r * 0.24, s * r * 1.95 * flap);
      ctx.moveTo(r * 0.02, s * r * 0.5);
      ctx.lineTo(-r * 0.52, s * r * 1.7 * flap);
      ctx.lineWidth = r * 0.13;
      ctx.strokeStyle = C.body;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, 0, r * 0.78, r * 0.48, 0, 0, TAU);
    fillOut(ctx, C.body, C, o);
    ctx.beginPath(); // Rückenplatten
    for (let k = 0; k < 3; k++) {
      const x = -r * 0.72 + k * r * 0.36;
      ctx.moveTo(x - r * 0.14, 0);
      ctx.lineTo(x, -r * 0.13);
      ctx.lineTo(x + r * 0.16, 0);
      ctx.lineTo(x, r * 0.13);
      ctx.closePath();
    }
    ctx.fillStyle = C.plate;
    ctx.fill();
    for (let s = -1; s <= 1; s += 2) { // Hörner
      ctx.beginPath();
      ctx.moveTo(r * 0.62, s * r * 0.22);
      ctx.lineTo(r * 0.18, s * r * 0.72);
      ctx.lineTo(r * 0.42, s * r * 0.18);
      ctx.closePath();
      fillOut(ctx, C.plate, C, o * 0.7);
    }
    ctx.beginPath(); // Kopf
    ctx.moveTo(r * 0.36, 0);
    ctx.quadraticCurveTo(r * 0.4, -r * 0.48, r * 0.84, -r * 0.4);
    ctx.quadraticCurveTo(r * 1.36, -r * 0.3, r * 1.38, 0);
    ctx.quadraticCurveTo(r * 1.36, r * 0.3, r * 0.84, r * 0.4);
    ctx.quadraticCurveTo(r * 0.4, r * 0.48, r * 0.36, 0);
    ctx.closePath();
    fillOut(ctx, C.head, C, o);
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.ellipse(r * 0.86, s * r * 0.22, r * 0.17, r * 0.1, s * 0.5, 0, TAU);
      ctx.fillStyle = C.eye;
      ctx.fill();
    }
  }

  function shard(ctx, x, y, a, b) { // Raute
    ctx.moveTo(x + a, y);
    ctx.lineTo(x, y + b);
    ctx.lineTo(x - a, y);
    ctx.lineTo(x, y - b);
    ctx.closePath();
  }
  function crystal(ctx, r, t, C) {
    const o = Math.max(2, r * 0.2);
    ctx.beginPath(); // sechs kreisende Splitter
    for (let k = 0; k < 6; k++) {
      const a = t * 0.9 + (TAU * k) / 6;
      const d = r * (1.45 + 0.08 * Math.sin(t * 3 + k));
      const s = k % 2 ? 0.2 : 0.3;
      shard(ctx, Math.cos(a) * d, Math.sin(a) * d, r * s * 0.75, r * s);
    }
    fillOut(ctx, C.bodyHi, C, o);
    ctx.beginPath(); // Kern: Raute in Blickrichtung etwas länger
    shard(ctx, 0, 0, r * 1.05, r * 0.86);
    fillOut(ctx, C.body, C, o * 1.2);
    ctx.beginPath(); // Schattenseite
    ctx.moveTo(r * 1.0, 0);
    ctx.lineTo(0, r * 0.8);
    ctx.lineTo(-r * 1.0, 0);
    ctx.closePath();
    ctx.fillStyle = C.bodyLo;
    ctx.fill();
    ctx.beginPath(); // helle Facette
    shard(ctx, 0, 0, r * 0.52, r * 0.42);
    ctx.fillStyle = C.eye;
    ctx.fill();
  }

  const DRAW = { fox: canine, wolf: canine, cat: canine, dragon, crystal };

  // id = visual.look; t = Laufzeit der Bewegung (s)
  function draw(ctx, id, r, t) {
    const a0 = ctx.globalAlpha;
    const C = G.artStyle.companions[id];
    if (C.rim) { // heller Außenrand (Schattenkatze auf dunklem Boden)
      ctx.beginPath();
      ctx.ellipse(r * 0.05, 0, r * 1.28, r * 0.92, 0, 0, TAU);
      ctx.globalAlpha = a0 * 0.35;
      ctx.fillStyle = C.rim;
      ctx.fill();
      ctx.globalAlpha = a0;
    }
    DRAW[id](ctx, r, t, C);
    ctx.globalAlpha = a0;
  }

  G.companionLook = Object.freeze({ draw, has: (id) => !!DRAW[id] });
})();
