// Zeichnung der eigenen Turm-Bosse (0.6 T4) – live per Canvas-Code (Draufsicht, +x = Blickrichtung), ohne Allokation je Bild.
// Einstieg: enemyVisuals.draw ruft G.bossVisuals.draw(ctx, e, x, y) für visual.boss; der Zustand kommt aus e.bk (js/systems/bossKit.js).
// Pyrkarun (Bauanleitung art-director, 22.12.2026): Basaltkörper mit rosa 2-px-Kontur und dunkler Außenkontur (Basalt liegt nur
// 3 Helligkeitspunkte über dem Boden), kein Orange/Rot am Körper; P1 Platten + angelegte Flügel, P2 Flügel aufgespannt (3 Fingerknochen,
// Hautsegel mit Rissen), P3 Kern offen (r 26), Adern bis in die Hörner, Segel zerfetzt. Adern 1,2 Hz (nie 3 Hz wie Warnungen).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const R = 70; // Gestaltgröße (Radius im Spiel)

  // Teile der Silhouette (in Anteilen von R) – Rumpf, Hals, Kopf; Schwanz und Flügel werden je Bild berechnet
  const TAIL_N = 8;
  const tailX = new Float32Array(TAIL_N);
  const tailY = new Float32Array(TAIL_N);
  const tailR = new Float32Array(TAIL_N);
  // Fingerknochen: Winkel (Grad zur Körperachse nach hinten-außen gemessen ab +x) und Länge (× R), Knick bei 0,55
  const FINGERS = [[62, 3.7], [78, 3.3], [95, 2.7]];
  const finger = new Float32Array(12); // je Finger: Knick x/y, Spitze x/y (eine Seite, y > 0)

  function ellipse(ctx, x, y, rx, ry) {
    ctx.moveTo(x + rx, y);
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  }

  // Silhouette des Körpers (ohne Flügel) als ein Pfad – für Außenkontur, Kontur und Füllung
  function bodyPath(ctx, t, s) {
    ctx.beginPath();
    for (let i = 0; i < TAIL_N; i++) { ctx.moveTo(tailX[i] + tailR[i], tailY[i]); ctx.arc(tailX[i], tailY[i], tailR[i], 0, TAU); }
    ellipse(ctx, -0.05 * R, 0, 0.8 * R * s, 0.52 * R * s);
    ctx.moveTo(0.7 * R, -0.14 * R); ctx.lineTo(1.05 * R, -0.13 * R); ctx.lineTo(1.05 * R, 0.13 * R); ctx.lineTo(0.7 * R, 0.14 * R); ctx.closePath();
    // Kopf: Keil
    ctx.moveTo(0.9 * R, -0.18 * R); ctx.lineTo(1.3 * R, -0.12 * R); ctx.lineTo(1.45 * R, 0); ctx.lineTo(1.3 * R, 0.12 * R); ctx.lineTo(0.9 * R, 0.18 * R); ctx.closePath();
  }

  function computeTail(t, still) {
    const len = 1.6 * R;
    for (let i = 0; i < TAIL_N; i++) {
      const k = i / (TAIL_N - 1);
      tailX[i] = -0.8 * R - (i + 0.5) * (len / TAIL_N);
      tailY[i] = still ? 0 : Math.sin(t * 2.2 - i * 0.7) * R * 0.07 * (i + 1) * 0.55;
      tailR[i] = R * (0.18 - 0.15 * k);
    }
  }

  // Flügel einer Seite (side = ±1): aufgespannt (open) mit Flattern flap (Bogenmaß)
  function computeFingers(side, flap) {
    for (let i = 0; i < 3; i++) {
      const a = ((FINGERS[i][0] * Math.PI) / 180 + flap) * side;
      const L = FINGERS[i][1] * R;
      const sx = 0.2 * R, sy = 0.38 * R * side;
      // Knick und Spitze: Finger zeigen nach außen und leicht nach hinten
      const ux = -Math.cos(a * side) * 0.35 - 0.2, uy = Math.sin(Math.abs(a)) * side;
      const ul = Math.sqrt(ux * ux + uy * uy);
      finger[i * 4] = sx + (ux / ul) * L * 0.55;
      finger[i * 4 + 1] = sy + (uy / ul) * L * 0.55;
      finger[i * 4 + 2] = sx + (ux / ul) * L * 0.55 + ((ux / ul) - 0.25) * L * 0.45;
      finger[i * 4 + 3] = sy + (uy / ul) * L * 0.55 + (uy / ul) * L * 0.4;
    }
  }

  function wingOpen(ctx, v, side, flap, phase, t) {
    computeFingers(side, flap);
    const sx = 0.2 * R, sy = 0.38 * R * side;
    // Hautsegel zwischen Schulter, Fingerspitzen und Rumpf hinten
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(finger[2], finger[3]);
    const notch = phase >= 2 ? 0.35 : 0.18; // P3 zerfetzt: tiefere Einbuchtungen zwischen den Fingern
    for (let i = 1; i < 3; i++) {
      const mx = (finger[(i - 1) * 4 + 2] + finger[i * 4 + 2]) / 2, my = (finger[(i - 1) * 4 + 3] + finger[i * 4 + 3]) / 2;
      ctx.lineTo(mx + (sx - mx) * notch, my + (sy - my) * notch);
      if (phase >= 2) { // Fransen
        ctx.lineTo(mx + (sx - mx) * (notch - 0.08), my + (sy - my) * (notch - 0.08) + 6 * side);
        ctx.lineTo(mx + (sx - mx) * (notch + 0.05), my + (sy - my) * (notch + 0.05));
      }
      ctx.lineTo(finger[i * 4 + 2], finger[i * 4 + 3]);
    }
    ctx.lineTo(-0.7 * R, 0.42 * R * side);
    ctx.closePath();
    ctx.fillStyle = v.sail;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = v.dark;
    ctx.stroke();
    // Risse im Segel (dunkler)
    ctx.strokeStyle = '#1a1020';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const px = (sx + finger[i * 4 + 2]) * 0.5, py = (sy + finger[i * 4 + 3]) * 0.5;
      ctx.moveTo(px - 8, py - 6 * side); ctx.lineTo(px, py); ctx.lineTo(px + 6, py + 10 * side); ctx.lineTo(px + 14, py + 8 * side);
    }
    ctx.stroke();
    // Fingerknochen (hell, 3 px, dunkle Außenkante)
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? v.bone : v.dark;
      ctx.lineWidth = pass ? 3.5 : 7; // Flügelholme kräftiger (nicht mit Fächerlinien verwechseln)
      if (pass && phase >= 2) ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 2.4); // P3: Knochen leuchten
      ctx.beginPath();
      for (let i = 0; i < 3; i++) { ctx.moveTo(sx, sy); ctx.lineTo(finger[i * 4], finger[i * 4 + 1]); ctx.lineTo(finger[i * 4 + 2], finger[i * 4 + 3]); }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function wingFolded(ctx, v, side) {
    ctx.beginPath();
    ctx.moveTo(0.25 * R, 0.38 * R * side);
    ctx.lineTo(-0.95 * R, 0.78 * R * side);
    ctx.lineTo(-0.45 * R, 0.5 * R * side);
    ctx.closePath();
    ctx.fillStyle = v.sail;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = v.rim;
    ctx.stroke();
    ctx.strokeStyle = '#1a1020';
    ctx.lineWidth = 1;
    ctx.beginPath(); // zwei Grate
    ctx.moveTo(0.1 * R, 0.43 * R * side); ctx.lineTo(-0.7 * R, 0.68 * R * side);
    ctx.moveTo(-0.1 * R, 0.45 * R * side); ctx.lineTo(-0.55 * R, 0.56 * R * side);
    ctx.stroke();
  }

  // 4-zackiger Stern (Betäubung)
  function star(ctx, x, y, s) {
    ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 0.3, y + s * 0.3);
    ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.3, y + s * 0.3); ctx.lineTo(x - s, y); ctx.lineTo(x - s * 0.3, y - s * 0.3); ctx.closePath();
  }

  function drawPyrkarun(ctx, e, x, y) {
    const v = e.def.visual;
    const bk = e.bk;
    const t = e.animTime;
    const phase = bk ? bk.phase : 0;
    const z = bk ? bk.z : 0;
    const mode = bk ? bk.mode : 'walk';
    const stunned = mode === 'stun';
    const intro = mode === 'intro';
    const breathe = stunned ? 0.94 : 1 + 0.03 * Math.sin(t * 1.6);
    // Bodenschatten: im Flug versetzt und weicher (Höhe ablesbar)
    ctx.globalAlpha = 0.35 - 0.12 * z;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(x + 14 * z, y + 18 + 20 * z, R * (1.1 + 0.3 * z), R * (0.55 + 0.15 * z), 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (stunned) { // Ring in Kernrosa am Boden
      ctx.strokeStyle = v.core;
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * TAU * 2);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, R * 1.25, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(x, y - 10 * z);
    ctx.rotate(e.facing + (stunned ? Math.sin(t * 9) * 0.035 : 0));
    const sc = 1 + 0.15 * z;
    ctx.scale(sc, sc);
    ctx.lineJoin = 'round';
    computeTail(t, stunned);
    // Flügel (P2/P3 aufgespannt, im Flug Flattern 2 Hz ±8°)
    const flap = z > 0 ? Math.sin(t * TAU * 2) * 0.14 : 0;
    if (phase >= 1) { wingOpen(ctx, v, 1, flap, phase, t); wingOpen(ctx, v, -1, flap, phase, t); }
    // Körper: dunkle Außenkontur → helle Kontur (2 px) → Füllung
    bodyPath(ctx, t, breathe);
    ctx.lineWidth = intro ? 11 : 10; // dunkle Außenkontur ≈ 3 px sichtbar (art-director T4 A1: Kontrast zum Boden)
    ctx.strokeStyle = v.dark;
    ctx.stroke();
    ctx.lineWidth = intro ? 5 : 4;
    ctx.strokeStyle = v.rim;
    ctx.stroke();
    ctx.fillStyle = v.body;
    ctx.fill();
    if (z > 0) { ctx.globalAlpha = 0.1 * z; ctx.fillStyle = v.rim; ctx.fill(); ctx.globalAlpha = 1; } // im Flug heller
    // Beine (dunkle Ecken)
    ctx.fillStyle = v.dark;
    ctx.beginPath();
    ellipse(ctx, 0.45 * R, 0.55 * R, 0.16 * R, 0.12 * R); ellipse(ctx, 0.45 * R, -0.55 * R, 0.16 * R, 0.12 * R);
    ellipse(ctx, -0.45 * R, 0.55 * R, 0.16 * R, 0.12 * R); ellipse(ctx, -0.45 * R, -0.55 * R, 0.16 * R, 0.12 * R);
    ctx.fill();
    if (phase === 0) { wingFolded(ctx, v, 1); wingFolded(ctx, v, -1); }
    // Flammenspitze am Schwanz (Magenta/Kernrosa, nie Orange)
    const tx = tailX[TAIL_N - 1] - tailR[TAIL_N - 1], ty = tailY[TAIL_N - 1];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = v.flame[i];
      const f = 1 + 0.25 * Math.sin(t * 9 + i * 2);
      ctx.beginPath();
      ctx.ellipse(tx - (8 - i * 3) * f, ty, (14 - i * 4) * f, (8 - i * 2) * f, 0, 0, TAU);
      ctx.fill();
    }
    // Panzerplatten (P1: 6, P2: 2) oder offener Kern (P3)
    const plates = phase === 0 ? 6 : phase === 1 ? 2 : 0;
    ctx.fillStyle = '#4a384a';
    ctx.strokeStyle = '#1a1020';
    ctx.lineWidth = 1;
    for (let i = 0; i < plates; i++) {
      const col = phase === 0 ? (i % 3) - 1 : 0;
      const row = i < 3 && phase === 0 ? -1 : 1;
      const px = 0.28 * R * -col - 0.05 * R, py = (phase === 0 ? 0.14 * row : (i ? 0.14 : -0.14)) * R;
      ctx.beginPath();
      ctx.rect(px - 0.15 * R, py - 0.11 * R, 0.3 * R, 0.22 * R);
      ctx.fill();
      ctx.stroke();
    }
    // Adern (1,2 Hz, höchstens 0,8 Deckkraft)
    const va = Math.min(0.8, 0.55 + 0.45 * Math.sin(t * TAU * 1.2)) * (intro ? 1.25 : 1);
    ctx.strokeStyle = v.vein;
    ctx.globalAlpha = Math.min(1, va);
    ctx.lineWidth = phase >= 2 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(-0.05 * R, 0); ctx.lineTo(0.5 * R, 0.08 * R); ctx.lineTo(0.95 * R, 0.04 * R);
    ctx.moveTo(-0.05 * R, 0); ctx.lineTo(0.5 * R, -0.08 * R); ctx.lineTo(0.95 * R, -0.04 * R);
    ctx.moveTo(-0.05 * R, 0); ctx.lineTo(-0.55 * R, 0.2 * R);
    ctx.moveTo(-0.05 * R, 0); ctx.lineTo(-0.55 * R, -0.2 * R);
    if (phase >= 2) { // bis in die Hörner und Flügelansätze
      ctx.moveTo(0.95 * R, 0.04 * R); ctx.lineTo(1.1 * R, 0.14 * R); ctx.lineTo(0.85 * R, 0.3 * R);
      ctx.moveTo(0.95 * R, -0.04 * R); ctx.lineTo(1.1 * R, -0.14 * R); ctx.lineTo(0.85 * R, -0.3 * R);
      ctx.moveTo(-0.05 * R, 0); ctx.lineTo(0.2 * R, 0.38 * R);
      ctx.moveTo(-0.05 * R, 0); ctx.lineTo(0.2 * R, -0.38 * R);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (phase >= 2 || stunned) { // Kern: P3 offen (r 26, gezackt), sonst nur im Fenster als pulsierender Fleck
      const open = phase >= 2;
      const pulse = stunned ? 0.5 + 0.5 * Math.sin(t * TAU * 2) : 0.5 + 0.5 * Math.sin(t * TAU * 1.2);
      const cr = open ? 26 / sc : 12;
      ctx.fillStyle = v.coreGlow || v.vein; // Kernschein violett, nicht MIMO-Rosa (art-director T4 A1)
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU, rr = i % 2 ? cr * 1.35 : cr;
        const px = -0.05 * R + Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = v.core;
      ctx.globalAlpha = 0.7 + 0.3 * pulse;
      ctx.beginPath();
      ctx.arc(-0.05 * R, 0, cr * (0.75 + 0.15 * pulse), 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    // Hörner (nach hinten außen, 25°)
    ctx.strokeStyle = v.dark;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1.05 * R, 0.12 * R); ctx.lineTo(1.05 * R - Math.cos(0.44) * 0.35 * R, 0.12 * R + Math.sin(0.44) * 0.35 * R);
    ctx.moveTo(1.05 * R, -0.12 * R); ctx.lineTo(1.05 * R - Math.cos(0.44) * 0.35 * R, -0.12 * R - Math.sin(0.44) * 0.35 * R);
    ctx.stroke();
    ctx.strokeStyle = v.bone;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.lineCap = 'butt';
    // Augen
    ctx.fillStyle = v.core;
    ctx.beginPath();
    ellipse(ctx, 1.24 * R, 0.08 * R, 4, 3);
    ellipse(ctx, 1.24 * R, -0.08 * R, 4, 3);
    ctx.fill();
    // Maul-Glimmen vor dem Glutfächer / Glutball (das Feuer des Angriffs darf orange sein)
    if (bk && bk.glow > 0) {
      const gr = R * (0.12 + 0.1 * bk.glow);
      ctx.fillStyle = '#ffd8a0';
      ctx.globalAlpha = 0.6 + 0.4 * bk.glow;
      ctx.beginPath();
      ctx.arc(1.45 * R, 0, gr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#ff823c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Treffer-Blitz 80 ms in Kernrosa (kein Weiß)
    if (e.flash > 0.02) {
      bodyPath(ctx, t, breathe);
      ctx.fillStyle = v.core;
      ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (stunned) { // drei kreisende Sterne über dem Kopf
      const hx = x + Math.cos(e.facing) * 1.05 * R, hy = y + Math.sin(e.facing) * 1.05 * R - 18;
      ctx.fillStyle = v.rim;
      ctx.strokeStyle = v.dark;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = t * 3 + (i / 3) * TAU;
        star(ctx, hx + Math.cos(a) * 0.6 * R, hy + Math.sin(a) * 0.25 * R, 8);
      }
      ctx.fill();
      ctx.stroke();
    }
  }

  // Form für enemyVisuals.SHAPES (Sterbe-Animation, Vorschau ohne Kampfzustand): Phase-1-Gestalt
  const STILL = { bk: null, def: null, animTime: 0, facing: 0, flash: 0 };
  function shape(ctx, r, t, v) {
    STILL.def = STILL.def || { visual: v };
    STILL.def.visual = v;
    STILL.animTime = t;
    ctx.save();
    ctx.scale(r / R, r / R);
    drawPyrkarun(ctx, STILL, 0, 0);
    ctx.restore();
  }

  const DRAW = { pyrkarun: drawPyrkarun };
  G.bossVisuals = Object.freeze({
    draw(ctx, e, x, y) {
      const f = DRAW[e.def.visual.shape];
      if (f) f(ctx, e, x, y);
    },
    shapes: { pyrkarun: shape },
  });
})();
