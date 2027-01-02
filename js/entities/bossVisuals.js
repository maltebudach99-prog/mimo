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
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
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


  // ===================== Torgrund, der Erdtitan (T4 A2, Bauanleitung art-director 22.12.2026) =====================
  // ~9 Felsbrocken mit dunklen Fugen und 2,5-px-Außenkontur (Fels liegt nah am Boden), heller Innenrand oben, Moos nur innen.
  // 7 Smaragd-Kristalle: im Panzer dunkel, im Kern-Fenster leuchtend; sie erlöschen je 0,6 s einzeln (Feinanzeige), Hauptanzeige ist der
  // Bodenring, der mit der Restzeit von 360° auf 0° schrumpft. P2: linke Schulter + 2 Kristalle weg, Säule in der Hand; P3: Fugen glimmen,
  // Fäuste locker, Kern frei. Felsrolle: Kugel mit Rissen und Moos, Drehung aus der Laufstrecke.
  const TR = 72;
  // Brocken: [x, y, r] in Anteilen von TR (Reihenfolge = Zeichenfolge); 3 = linke Schulter (fällt in P2 ab)
  const T_ROCKS = [[-0.34, 0, 0.44], [0.06, -0.24, 0.36], [0.06, 0.24, 0.36], [0.02, -0.64, 0.3], [0.02, 0.64, 0.3], [0.5, 0, 0.3]];
  const T_FISTS = [[0.62, -0.86, 0.5], [0.62, 0.86, 0.5]]; // Fäuste (40 px)
  const T_JIT = [1, 0.86, 0.97, 0.82, 1.04, 0.9, 0.95]; // feste Zacken je Brocken (7 Ecken)
  // Kristalle: [x, y, Winkel]; Verlust P2: 0 (linke Schulter) + 2; P3: 1, 3, 4 → übrig Brust (5) + Kopf (6)
  const T_CRYS = [[0.02, -0.64, 0.3], [0.02, 0.64, -0.3], [-0.55, -0.2, 0.6], [-0.62, 0.12, -0.2], [-0.42, 0.32, 0.9], [0.14, 0, 0], [0.5, 0, 0]];
  const T_LOST = [[], [0, 2], [0, 2, 1, 3, 4]];
  function rockPath(ctx, x, y, r, seed) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + seed, q = r * T_JIT[(i + seed * 3) % 7 | 0];
      const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  function crystal(ctx, x, y, ang, lit, v, flick, next) { // next: erlischt als Nächster (größer, weißer Rand)
    const k = next ? 1.3 : 1, L = 0.28 * TR * k, W = 0.12 * TR * k, c = Math.cos(ang), s = Math.sin(ang);
    ctx.beginPath();
    ctx.moveTo(x + c * L * 0.5, y + s * L * 0.5);
    ctx.lineTo(x - s * W * 0.5, y + c * W * 0.5);
    ctx.lineTo(x - c * L * 0.5, y - s * L * 0.5);
    ctx.lineTo(x + s * W * 0.5, y - c * W * 0.5);
    ctx.closePath();
    ctx.fillStyle = flick ? '#ffffff' : lit ? v.crystal : v.crystalDark;
    ctx.fill();
    ctx.lineWidth = next ? 3 : 1.5;
    ctx.strokeStyle = next ? '#ffffff' : lit ? v.crystalEdge : v.crystalDarkEdge;
    ctx.stroke();
  }
  function drawTorgrund(ctx, e, x, y) {
    const v = e.def.visual;
    const bk = e.bk;
    const t = e.animTime;
    const phase = bk ? bk.phase : 0;
    const intro = bk && bk.mode === 'intro';
    const win = bk && bk.winT > 0 ? bk.winT : 0;
    const roll = bk && bk.mode === 'man' && bk.man && bk.man.roll;
    const prep = bk ? bk.glow : 0;
    // Bodenschatten
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 16, TR * 1.15, TR * 0.6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Fenster: Bodenring schrumpft mit der Restzeit (Hauptanzeige)
    if (win > 0) {
      const k = win / Math.max(0.1, bk.winMax);
      ctx.strokeStyle = v.crystalEdge;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(x, y, TR * 1.25, -Math.PI / 2, -Math.PI / 2 + TAU * k);
      ctx.stroke();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = v.crystal;
      ctx.beginPath();
      ctx.arc(x, y, TR * 1.05, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    if (roll) { // Felsrolle: Kugel, Drehung aus der Zeit (Laufgeschwindigkeit / Radius)
      const rr = TR * 0.8, rot = t * (520 / rr);
      ctx.rotate(e.facing);
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU);
      ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.body; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, rr - 2, 0, TAU); ctx.clip();
      const off = ((rot * rr) % (TAU * rr)) / TAU; // Streifen wandert durch die Kugel
      ctx.strokeStyle = v.joint; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = -1; i <= 2; i++) { const px = -rr + ((off + i * rr * 0.7) % (rr * 2.1)); ctx.moveTo(px, -rr); ctx.lineTo(px + 10, -rr * 0.2); ctx.lineTo(px - 6, rr * 0.4); ctx.lineTo(px + 4, rr); }
      ctx.stroke();
      ctx.fillStyle = v.moss; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ellipse(ctx, -rr + ((off + rr * 0.4) % (rr * 2)), -rr * 0.3, 12, 8); ellipse(ctx, -rr + ((off + rr * 1.3) % (rr * 2)), rr * 0.35, 10, 7); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      ctx.restore();
      return;
    }
    ctx.rotate(e.facing);
    const loose = phase >= 2 ? Math.sin(t * 3) * 0.15 * TR : 0;
    const lift = 1 + 0.2 * prep;
    const lost = T_LOST[Math.min(2, phase)];
    // Fäuste (unter dem Rumpf), heben sich vor Beben/Stampfer
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < 2; i++) {
        const f = T_FISTS[i];
        const fx = f[0] * TR + (i ? loose : -loose) * 0.5, fy = f[1] * TR, fr = f[2] * TR * lift;
        ctx.beginPath();
        rockPath(ctx, fx, fy, fr, i + 2);
        if (pass === 0) { ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); }
        else { ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = v.rim; ctx.stroke(); }
      }
    }
    if (bk && bk.held) { // Säule in der Hand (P2)
      ctx.beginPath(); ctx.arc(0.75 * TR, 0.86 * TR, 44, 0, TAU);
      ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = '#5a5e4a'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = v.rim; ctx.stroke();
    }
    // Brocken: erst alle dunklen Außenkonturen (Fugen entstehen dazwischen), dann Füllung + heller Rand
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < T_ROCKS.length; i++) {
        if (i === 3 && phase >= 1) continue; // linke Schulter abgeplatzt
        const r = T_ROCKS[i];
        ctx.beginPath();
        rockPath(ctx, r[0] * TR, r[1] * TR, r[2] * TR * (i === 0 ? 1 + 0.02 * Math.sin(t * 1.4) : 1), i);
        if (pass === 0) { ctx.lineWidth = phase >= 2 ? 10 : 7; ctx.strokeStyle = v.dark; ctx.stroke(); }
        else {
          const sh = i === 3 || i === 4; // Schulterplatten heller + kräftiger Rand (art-director A2)
          ctx.fillStyle = sh ? v.shoulder : v.body; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = v.joint; ctx.stroke();
          if (sh) { ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke(); }
        }
      }
    }
    // heller Innenrand an der Oberkante, Moos innen
    ctx.strokeStyle = v.rim; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < T_ROCKS.length; i++) { if (i === 3 && phase >= 1) continue; const r = T_ROCKS[i]; ctx.moveTo(r[0] * TR + Math.cos(-2.4) * r[2] * TR * 0.85, r[1] * TR + Math.sin(-2.4) * r[2] * TR * 0.85); ctx.arc(r[0] * TR, r[1] * TR, r[2] * TR * 0.85, -2.4, -1.0); }
    ctx.stroke();
    ctx.fillStyle = v.moss;
    ctx.beginPath(); ellipse(ctx, -0.42 * TR, -0.12 * TR, 9, 6); ellipse(ctx, -0.2 * TR, 0.16 * TR, 7, 5); ellipse(ctx, 0.12 * TR, -0.3 * TR, 6, 4); ctx.fill();
    if (phase >= 1) { // Bruchrand der Schulter
      ctx.strokeStyle = v.breakEdge; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-0.1 * TR, -0.5 * TR); ctx.lineTo(0.02 * TR, -0.42 * TR); ctx.lineTo(0.12 * TR, -0.5 * TR); ctx.lineTo(0.2 * TR, -0.44 * TR); ctx.stroke();
    }
    if (phase >= 2) { // Fugen glimmen, Kern frei
      ctx.strokeStyle = v.crystalDark; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * TAU * 1.2); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-0.6 * TR, -0.1 * TR); ctx.lineTo(-0.1 * TR, 0); ctx.lineTo(0.3 * TR, -0.1 * TR); ctx.moveTo(-0.1 * TR, 0); ctx.lineTo(0.05 * TR, 0.4 * TR); ctx.stroke();
      ctx.globalAlpha = 1;
      const pulse = 0.5 + 0.5 * Math.sin(t * TAU * 1.2);
      ctx.fillStyle = v.crystal; ctx.beginPath(); ctx.arc(-0.2 * TR, 0, 0.35 * TR * (0.9 + 0.1 * pulse), 0, TAU); ctx.fill();
      ctx.fillStyle = v.core; ctx.globalAlpha = 0.6 + 0.4 * pulse; ctx.beginPath(); ctx.arc(-0.2 * TR, 0, 0.16 * TR, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // Kristalle: im Fenster leuchten so viele, wie Restzeit übrig ist (1 je 0,6 s), der Rest dunkel
    let alive = 0;
    for (let i = 0; i < T_CRYS.length; i++) if (lost.indexOf(i) < 0) alive++;
    const lit = win > 0 ? Math.min(alive, Math.ceil(win / 0.6)) : 0;
    let n = 0;
    const jit = prep > 0 ? Math.sin(t * TAU * 6) : 0;
    if (lit > 0) { // Schein unter den leuchtenden Kristallen
      ctx.globalAlpha = 0.35; ctx.fillStyle = v.crystal;
      ctx.beginPath(); ctx.arc(0, 0, 0.6 * TR, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < T_CRYS.length; i++) {
      if (lost.indexOf(i) >= 0) continue;
      const c = T_CRYS[i];
      const on = n < lit;
      const flick = on && n === lit - 1 && (win % 0.6) < 0.08; // 80 ms Blitz, bevor er erlischt
      crystal(ctx, c[0] * TR + jit, c[1] * TR - jit, c[2], on || intro, v, flick, on && win > 0 && n === lit - 1);
      n++;
    }
    // Augen im Kopf
    ctx.fillStyle = win > 0 ? v.core : v.crystalEdge;
    ctx.beginPath(); ellipse(ctx, 0.66 * TR, -0.08 * TR, 3, 2.5); ellipse(ctx, 0.66 * TR, 0.08 * TR, 3, 2.5); ctx.fill();
    if (e.flash > 0.02) { // Treffer: im Panzer nur matter grauer Schimmer, im Fenster heller
      ctx.globalAlpha = Math.min(1, e.flash / 0.08) * (win > 0 ? 0.45 : 0.2);
      ctx.fillStyle = win > 0 ? v.core : '#9a9c8a';
      ctx.beginPath(); ctx.arc(0, 0, TR * 0.75, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // ===================== Voltharr, der Donnergott (T4 A2, Bauanleitung art-director 22.12.2026) =====================
  // Plattenträger #5566b8 mit dunkler Außenkontur + 2,5-px-Kontur #bfe8ff (Lesbarkeit auf dem Gitterboden), Umhang hinten, Zickzack-Hörner #9ff0ff (kein Gold).
  // Takt als kurzer Einzelschlag (Bodenring r 90, 150 ms; Umhang-Funken 200 ms) – blau-weiß, 1 px, ohne Füllung ≠ Warnung.
  // P2: zweiter Hammer schwebt, linke Schulterplatte gebrochen, gelbe Adern; P3: Ketten an den Armen, Kopfring r 80.
  const VR = 56;
  const DANGER_RIM = '#ff823c'; // Gefahrenrand schwerer Treffer-Objekte (Kettenköpfe)
  // Blitzform (Hörner): Achse u = Basis → Spitze (0..1), w quer (× Länge); vorberechnet, keine Allokation beim Zeichnen
  const BOLT = new Float32Array([0, -0.06, 0.55, -0.26, 0.52, -0.07, 1, -0.2, 0.42, 0.24, 0.45, 0.07, 0, 0.2]); // ϟ
  function boltPath(ctx, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    ctx.moveTo(x0 + dx * BOLT[0] - dy * BOLT[1], y0 + dy * BOLT[0] + dx * BOLT[1]);
    for (let i = 2; i < BOLT.length; i += 2) ctx.lineTo(x0 + dx * BOLT[i] - dy * BOLT[i + 1], y0 + dy * BOLT[i] + dx * BOLT[i + 1]);
    ctx.closePath();
  }
  // Hammer = Stiel (hinter dem Kopf, gegen ang) + Kopf quer zum Stiel mit Blitz-Rune; auch für die Hämmer im Flug
  function hammerHead(ctx, x, y, ang, v, s) {
    const c = Math.cos(ang), sn = Math.sin(ang), hl = 0.95 * VR * s;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - c * hl, y - sn * hl);
    ctx.lineWidth = 10 * s; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.lineWidth = 6 * s; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(x - c * hl, y - sn * hl, 4.5 * s, 0, TAU); // Knauf am Stielende
    ctx.fillStyle = v.horn; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    const hw = 0.25 * VR * s, hh = 0.42 * VR * s;
    ctx.beginPath();
    ctx.moveTo(x + c * hw - sn * hh, y + sn * hw + c * hh);
    ctx.lineTo(x - c * hw - sn * hh, y - sn * hw + c * hh);
    ctx.lineTo(x - c * hw + sn * hh, y - sn * hw - c * hh);
    ctx.lineTo(x + c * hw + sn * hh, y + sn * hw - c * hh);
    ctx.closePath();
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); // dunkle Außenkontur (Lesbarkeit auf dem blauen Gitterboden)
    ctx.fillStyle = v.body; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = v.rim; ctx.stroke();
    // Schlagflächen: dunkle Kappen an beiden Enden des Kopfs (quer zum Stiel) – liest sich als Hammer, nicht als Tafel
    ctx.strokeStyle = v.horn; ctx.lineWidth = 5 * s;
    ctx.beginPath();
    for (let k = -1; k <= 1; k += 2) { const ex = x - sn * hh * k * 0.82, ey = y + c * hh * k * 0.82; ctx.moveTo(ex + c * hw * 0.9, ey + sn * hw * 0.9); ctx.lineTo(ex - c * hw * 0.9, ey - sn * hw * 0.9); }
    ctx.stroke();
    ctx.fillStyle = v.horn; ctx.beginPath(); ctx.arc(x, y, 3.5 * s, 0, TAU); ctx.fill(); // Bolzen in der Mitte
  }
  function zig(ctx, x0, y0, x1, y1, n, amp) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l;
    ctx.moveTo(x0, y0);
    for (let i = 1; i < n; i++) { const k = i / n, o = (i % 2 ? 1 : -1) * amp; ctx.lineTo(x0 + dx * k + nx * o, y0 + dy * k + ny * o); }
    ctx.lineTo(x1, y1);
  }
  function drawVoltharr(ctx, e, x, y) {
    const v = e.def.visual;
    const bk = e.bk;
    const t = e.animTime;
    const phase = bk ? bk.phase : 0;
    const z = bk ? bk.z : 0;
    const intro = bk && bk.mode === 'intro';
    const beat = bk && bk.def.beat ? bk.beatT : 1;
    const hit = beat < 0.15 ? 1 - beat / 0.15 : 0;
    const spark = bk ? bk.glow : 0;
    const H = bk && bk.ham;
    const S = bk && bk.swing;
    // Takt: Bodenring an den Füßen (kurzer Einzelschlag)
    ctx.strokeStyle = v.rim;
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.45 + 0.45 * hit;
    ctx.beginPath(); ctx.arc(x, y, 90 + 4 * hit, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 0.35 - 0.12 * z;
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.ellipse(x + 10 * z, y + 14 + 18 * z, VR * (1 + 0.3 * z), VR * (0.5 + 0.15 * z), 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    if (bk && bk.winT > 0) { // Überladung erschöpft: Fenster +25 % – Ring schrumpft mit der Restzeit
      ctx.strokeStyle = v.horn; ctx.lineWidth = 3; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(x, y, VR * 1.35, -Math.PI / 2, -Math.PI / 2 + TAU * (bk.winT / Math.max(0.1, bk.winMax))); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Kettenschwung: Ketten (harmlos, dünn) und Hammerköpfe (schwer: groß, dunkler Schatten, schwarzer Rand)
    if (S && S.on) {
      ctx.setLineDash(CHAIN_DASH);
      ctx.strokeStyle = v.rim; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < S.n; i++) { const a = S.ang + (i * TAU) / S.n; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * S.r, y + Math.sin(a) * S.r); }
      ctx.stroke();
      ctx.setLineDash(NO_DASH); ctx.globalAlpha = 1;
      for (let i = 0; i < S.n; i++) {
        const a = S.ang + (i * TAU) / S.n, hx = x + Math.cos(a) * S.r, hy = y + Math.sin(a) * S.r;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'; ctx.beginPath(); ctx.arc(hx + 4, hy + 8, S.headR + 6, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(hx, hy, S.headR, 0, TAU);
        ctx.fillStyle = v.body; ctx.fill();
        ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
        ctx.lineWidth = 3; ctx.strokeStyle = DANGER_RIM; ctx.stroke(); // Gefahr = Orange (schwerer Kopf trifft)
        ctx.strokeStyle = v.spark; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let j = 0; j < 4; j++) { const b = t * 7 + j * 1.6 + i; zig(ctx, hx + Math.cos(b) * S.headR, hy + Math.sin(b) * S.headR, hx + Math.cos(b) * (S.headR + 14), hy + Math.sin(b) * (S.headR + 14), 3, 3); }
        ctx.stroke();
      }
    }
    ctx.save();
    ctx.translate(x, y - 10 * z);
    ctx.rotate(e.facing);
    const sc = 1 + 0.15 * z;
    ctx.scale(sc, sc);
    ctx.lineJoin = 'round';
    // Umhang (hinten) mit Funken im Takt
    ctx.beginPath();
    ctx.moveTo(-0.2 * VR, -0.55 * VR); ctx.lineTo(-1.0 * VR, -0.75 * VR); ctx.lineTo(-1.0 * VR, 0.75 * VR); ctx.lineTo(-0.2 * VR, 0.55 * VR); ctx.closePath();
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.cape; ctx.fill();
    ctx.globalAlpha = 0.8; ctx.lineWidth = 2.5; ctx.strokeStyle = v.rim; ctx.stroke(); ctx.globalAlpha = 1;
    if (beat < 0.2) {
      ctx.fillStyle = v.spark;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) { const k = ((bk.beatN * 3 + i) * 0.37) % 1; ctx.moveTo(-1.15 * VR + 2, (k * 1.6 - 0.8) * VR); ctx.arc(-1.15 * VR, (k * 1.6 - 0.8) * VR, 2, 0, TAU); }
      ctx.fill();
    }
    // Torso: Außenschein → Kontur → Füllung
    ctx.beginPath(); ellipse(ctx, 0, 0, 0.5 * VR, 0.9 * VR);
    ctx.globalAlpha = 0.18; ctx.lineWidth = 10; ctx.strokeStyle = v.rim; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill();
    ctx.lineWidth = intro ? 4.5 : 3.5; ctx.strokeStyle = v.rim; ctx.stroke();
    if (phase >= 1) { // helle Adern (kein Gold)
      ctx.strokeStyle = v.vein; ctx.globalAlpha = 0.7; ctx.lineWidth = 1;
      ctx.beginPath(); zig(ctx, -0.35 * VR, -0.5 * VR, 0.2 * VR, -0.1 * VR, 4, 3); zig(ctx, -0.35 * VR, 0.5 * VR, 0.2 * VR, 0.1 * VR, 4, 3); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Schulterplatten (P2: linke gebrochen, zwei Splitter)
    for (let i = 0; i < 2; i++) {
      const sy = (i ? 1 : -1) * 0.7 * VR;
      ctx.beginPath();
      if (i === 0 && phase >= 1) { ctx.moveTo(-0.3 * VR, sy); ctx.ellipse(0, sy, 0.3 * VR, 0.22 * VR, 0, Math.PI, TAU); ctx.lineTo(0.12 * VR, sy + 0.04 * VR); ctx.lineTo(0, sy - 0.04 * VR); ctx.lineTo(-0.12 * VR, sy + 0.05 * VR); ctx.closePath(); }
      else ellipse(ctx, 0, sy, 0.3 * VR, 0.22 * VR);
      ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.body; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = v.rim; ctx.stroke();
    }
    if (phase >= 1) { ctx.fillStyle = v.rim; ctx.beginPath(); ctx.rect(0.32 * VR, -0.95 * VR, 4, 3); ctx.rect(0.38 * VR, -0.85 * VR, 3, 3); ctx.fill(); }
    // Ketten an den Armen (P3)
    if (phase >= 2) {
      ctx.strokeStyle = v.rim; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let s2 = -1; s2 <= 1; s2 += 2) for (let i = 0; i < 6; i++) { const cx = (0.2 + i * 0.12) * VR, cy = s2 * (0.85 + Math.sin(t * 4 + i) * 0.04) * VR; ctx.moveTo(cx + 3, cy); ctx.arc(cx, cy, 3, 0, TAU); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    // Hammer in der Hand (nicht im Flug), P2 zweiter Hammer schwebt an der Schulter
    if (!(H && H.out)) hammerHead(ctx, 0.95 * VR, 1.05 * VR, 0.3, v, 1); // in der rechten Hand: Stiel zur Hand, Kopf nach vorn außen
    if (phase >= 1 && !(H && H.out && H.n > 1)) { // P2: zweiter Hammer schwebt vorn links – Schatten + Schein zeigen „in der Luft“
      const fx = 0.95 * VR, fy = -1.4 * VR + Math.sin(t * 2) * 4;
      ctx.fillStyle = '#000000'; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.ellipse(fx + 14, fy + 28, 0.45 * VR, 0.22 * VR, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.6 + 0.3 * hit; ctx.strokeStyle = v.horn; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(fx, fy, 0.55 * VR, 0, TAU); ctx.stroke();
      ctx.fillStyle = v.spark; ctx.beginPath();
      for (let k = 0; k < 3; k++) { const a = t * 2.5 + (k * TAU) / 3, sx = fx + Math.cos(a) * 0.55 * VR, sy = fy + Math.sin(a) * 0.55 * VR; ctx.moveTo(sx + 3, sy); ctx.arc(sx, sy, 3, 0, TAU); }
      ctx.fill(); ctx.globalAlpha = 1;
      hammerHead(ctx, fx, fy, -0.5 + Math.sin(t * 1.3) * 0.15, v, 0.9);
    }
    // Kopf: Helm (dunkel) mit Kamm, Sehschlitz + leuchtende Augen, Nasenschutz, große Blitzhörner
    const hornHot = spark > 0;
    ctx.beginPath(); // Hörner zuerst (hinter dem Helm): Basis an der Helmseite, Spitze nach hinten außen
    boltPath(ctx, 0.05 * VR, -0.28 * VR, -0.35 * VR, -1.5 * VR);
    boltPath(ctx, 0.05 * VR, 0.28 * VR, -0.35 * VR, 1.5 * VR);
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = hornHot ? '#ffffff' : v.horn; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0.15 * VR, 0, 0.42 * VR, 0, TAU);
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.helm; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.24 * VR, 0); ctx.lineTo(0.02 * VR, 0); ctx.lineWidth = 5; ctx.strokeStyle = '#e8f6ff'; ctx.stroke(); // kurzer Kamm (hinten)
    ctx.beginPath(); ctx.arc(0.15 * VR, 0, 0.3 * VR, -1.0, 1.0); ctx.lineWidth = 6; ctx.strokeStyle = v.rim; ctx.stroke(); // Visier vorn
    ctx.fillStyle = v.horn; ctx.beginPath(); // Augen: zwei helle Ovale vorn
    ctx.ellipse(0.33 * VR, -0.15 * VR, 0.05 * VR, 0.08 * VR, 0, 0, TAU);
    ctx.moveTo(0.33 * VR + 0.05 * VR, 0.15 * VR); ctx.ellipse(0.33 * VR, 0.15 * VR, 0.05 * VR, 0.08 * VR, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.45 * VR, 0); ctx.lineTo(0.7 * VR, 0); ctx.lineWidth = 4; ctx.strokeStyle = v.rim; ctx.stroke(); // Nasenschutz
    if (hornHot || phase >= 2) { // Hornfunken (vor Wurf/Klatsch, P3 dauerhaft dichter)
      ctx.strokeStyle = v.spark; ctx.lineWidth = 1.5;
      ctx.beginPath();
      const nsp = (hornHot ? 4 : 0) + (phase >= 2 ? 2 : 0);
      for (let i = 0; i < nsp; i++) { const b = t * 9 + i * 1.9, s2 = i % 2 ? 1 : -1; zig(ctx, -0.35 * VR, s2 * 1.5 * VR, -0.35 * VR + Math.cos(b) * 14, s2 * 1.5 * VR + Math.sin(b) * 14, 3, 2); }
      ctx.stroke();
    }
    if (phase >= 2) { // Kopfring r 80, dreht langsam
      ctx.strokeStyle = v.rim; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.arc(0.15 * VR, 0, 80, 0, TAU); ctx.stroke();
      ctx.fillStyle = v.spark; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = t * 0.8 + (i * TAU) / 6; ctx.moveTo(0.15 * VR + Math.cos(a) * 80 + 2.5, Math.sin(a) * 80); ctx.arc(0.15 * VR + Math.cos(a) * 80, Math.sin(a) * 80, 2.5, 0, TAU); }
      ctx.fill(); ctx.globalAlpha = 1;
    }
    if (spark > 0 && bk && bk.mode === 'man' && bk.man && bk.man.kind === 'stomp' && bk.man.r > 300) { // Überladung lädt: knisternde Hülle
      ctx.strokeStyle = v.spark; ctx.lineWidth = 2; ctx.globalAlpha = 0.4 + 0.5 * spark;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 3; zig(ctx, Math.cos(a) * 0.6 * VR, Math.sin(a) * 0.9 * VR, Math.cos(a) * 1.3 * VR, Math.sin(a) * 1.4 * VR, 3, 4); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (e.flash > 0.02) {
      ctx.beginPath(); ellipse(ctx, 0, 0, 0.5 * VR, 0.9 * VR);
      ctx.fillStyle = v.spark; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.45; ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();
    // Hämmer im Flug: drehend, 4 Nachbilder
    if (H && H.out) {
      for (let i = 0; i < H.n; i++) {
        for (let j = 3; j >= 0; j--) {
          ctx.globalAlpha = j ? 0.15 * (4 - j) : 1;
          const bx = H.x[i] - Math.cos(H.a[i]) * j * 10, by = H.y[i] - Math.sin(H.a[i]) * j * 10;
          hammerHead(ctx, bx, by, t * 9.4 - j * 0.3, v, 1.4);
        }
        ctx.globalAlpha = 1;
      }
    }
  }
  const CHAIN_DASH = [6, 6];
  const NO_DASH = [];

  // ---------- Mini-Bosse T4 A3 (art-director): dunkle Kontur + heller Rand, keine orangen Körper; Phase 2 sichtbar anders ----------
  const MINI_DASH = [10, 5];
  // gemeinsamer Rahmen: Schatten, Mini-Boss-Ring (orange gestrichelt wie enemyVisuals), Fenster-Ring, Betäubungs-Sterne
  function miniFrame(ctx, e, x, y, r, rim) {
    const bk = e.bk, t = e.animTime, z = bk ? bk.z : 0;
    ctx.globalAlpha = 0.35 - 0.12 * z;
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.ellipse(x + 6 * z, y + 8 + 12 * z, r * 1.2, r * 0.6, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    if (!(bk && bk.burrow)) {
      ctx.setLineDash(MINI_DASH);
      ctx.lineDashOffset = -t * 20;
      ctx.strokeStyle = '#ff7a3a'; ctx.lineWidth = 2.5; // Mini-Ring kräftiger als der goldene Elite-Ring (2 px)
      ctx.beginPath(); ctx.arc(x, y, r + 10, 0, TAU); ctx.stroke();
      ctx.setLineDash(NO_DASH); ctx.lineDashOffset = 0;
    }
    if (bk && bk.winT > 0) { // offenes Fenster (Schaden × mult): kühlweißer Bogen schrumpft mit der Restzeit (nicht violett = nie „Episch“)
      ctx.beginPath(); ctx.arc(x, y, r * 1.55, -Math.PI / 2, -Math.PI / 2 + TAU * (bk.winT / Math.max(0.1, bk.winMax)));
      ctx.strokeStyle = '#0a0c18'; ctx.lineWidth = 5.5; ctx.globalAlpha = 0.7; ctx.stroke();
      ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 3; ctx.globalAlpha = 0.95; ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  function miniStun(ctx, e, x, y, r) {
    const bk = e.bk;
    if (!bk || bk.mode !== 'stun') return;
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    for (let i = 0; i < 3; i++) { const a = e.animTime * 3 + (i * TAU) / 3; star(ctx, x + Math.cos(a) * r * 0.7, y - r * 0.9 + Math.sin(a) * r * 0.25, 6); }
    ctx.fill();
  }
  function miniFlash(ctx, e, rx, ry, color) {
    if (!(e.flash > 0.02)) return;
    ctx.beginPath(); ellipse(ctx, 0, 0, rx, ry);
    ctx.fillStyle = color; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.45; ctx.fill(); ctx.globalAlpha = 1;
  }

  // Skorvash: Salamander (2,2 r lang), 4 Beine, 6 Schwanzglieder mit glühender Spitze; P2 Häutung (heller, Risse, Glühen)
  const SR = 34;
  function drawSkorvash(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const p2 = bk && bk.phase >= 1, z = bk ? bk.z : 0;
    miniFrame(ctx, e, x, y, SR, v.rim);
    ctx.save();
    ctx.translate(x, y - 8 * z);
    ctx.rotate(e.facing);
    const sc = 1 + 0.15 * z; ctx.scale(sc, sc);
    ctx.lineJoin = 'round';
    const run = e.state === 'charge' ? 3 : 1, wig = Math.sin(t * 6 * run);
    const skin = p2 ? v.skin2 : v.body;
    // Schwanz (6 Glieder, schlängelt) – zuerst, liegt unter dem Rumpf
    let tx = -0.85 * SR, ty = 0;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + Math.sin(t * 4 * run - i * 0.7) * 0.35;
      tx += Math.cos(a) * 0.32 * SR; ty += Math.sin(a) * 0.32 * SR;
      const rr = (0.3 - i * 0.04) * SR;
      ctx.beginPath(); ctx.arc(tx, ty, rr, 0, TAU);
      ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = i === 5 ? v.tip : skin; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = v.rim; ctx.stroke();
    }
    ctx.fillStyle = v.tipCore; ctx.beginPath(); ctx.arc(tx, ty, 0.07 * SR + 1.5 * (0.5 + 0.5 * Math.sin(t * 7.5)), 0, TAU); ctx.fill();
    // Beine (4, gegengleich)
    for (let i = 0; i < 4; i++) {
      const fx = (i < 2 ? 0.45 : -0.45) * SR, sy = i % 2 ? 1 : -1, sw = (i === 0 || i === 3 ? wig : -wig) * 0.18 * SR;
      ctx.beginPath(); ctx.moveTo(fx, sy * 0.4 * SR); ctx.lineTo(fx + sw, sy * 0.92 * SR); ctx.lineTo(fx + sw + 0.16 * SR, sy * 1.02 * SR);
      ctx.lineWidth = 8; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = skin; ctx.stroke();
    }
    // Rumpf (breit: deutlich massiger als der Brandhüter)
    ctx.beginPath(); ellipse(ctx, 0, 0, 0.95 * SR, 0.62 * SR);
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = skin; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    if (!p2) { // Schuppenreihe
      ctx.fillStyle = v.scale;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const sx = (-0.6 + i * 0.3) * SR; ctx.moveTo(sx + 0.1 * SR, 0); ctx.arc(sx, 0, 0.1 * SR, 0, TAU); }
      ctx.fill();
    } else { // Häutung: helle Risse + Glühen
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 7.5);
      ctx.fillStyle = v.glow; ctx.beginPath(); ellipse(ctx, 0, 0, 0.6 * SR, 0.22 * SR); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = v.crack; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-0.7 * SR, -0.1 * SR); ctx.lineTo(-0.3 * SR, 0.15 * SR); ctx.lineTo(0.1 * SR, -0.12 * SR); ctx.lineTo(0.5 * SR, 0.1 * SR);
      ctx.moveTo(-0.4 * SR, -0.32 * SR); ctx.lineTo(-0.2 * SR, -0.12 * SR);
      ctx.moveTo(0.2 * SR, 0.34 * SR); ctx.lineTo(0.3 * SR, 0.12 * SR);
      ctx.stroke();
    }
    // Kopf (breit, flach) mit Augen
    ctx.beginPath(); ellipse(ctx, 1.0 * SR, 0, 0.4 * SR, 0.4 * SR);
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = skin; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    const glow = bk ? bk.glow : 0;
    ctx.fillStyle = glow > 0 ? '#ffffff' : v.eyes;
    ctx.beginPath(); ctx.arc(1.12 * SR, -0.16 * SR, 3, 0, TAU); ctx.arc(1.12 * SR, 0.16 * SR, 3, 0, TAU); ctx.fill();
    if (glow > 0) { ctx.fillStyle = v.tipCore; ctx.globalAlpha = 0.5 * glow; ctx.beginPath(); ctx.arc(1.34 * SR, 0, 0.16 * SR, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    miniFlash(ctx, e, 0.95 * SR, 0.45 * SR, v.glow);
    ctx.restore();
    miniStun(ctx, e, x, y, SR);
  }

  // Ylvara: Pflanze von oben – 8 Blätter mit Dornen um eine Knospe; P2 öffnet sich die Knospe (Blüte, heller Kern); unter der Erde nur Hügel
  const YR = 38;
  function drawYlvara(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const p2 = bk && bk.phase >= 1;
    if (bk && bk.burrow) { // Wurzelsprung: abgetaucht – Erdhügel + blasse Blattspitzen
      ctx.fillStyle = 'rgba(42, 36, 24, 0.75)';
      ctx.beginPath(); ctx.arc(x, y, YR * 0.8, 0, TAU); ctx.fill();
      ctx.strokeStyle = v.vein; ctx.lineWidth = 2; ctx.stroke();
      return;
    }
    miniFrame(ctx, e, x, y, YR, v.rim);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(e.facing + Math.sin(t * 0.8) * 0.05);
    ctx.lineJoin = 'round';
    const n = 8, sway = (bk ? bk.glow : 0) * 0.15;
    for (let i = 0; i < n; i++) { // Blätter
      const a = (i * TAU) / n + Math.sin(t * 1.5 + i) * 0.06;
      const L = (i % 2 ? 1.05 : 1.25) * YR * (1 + sway);
      ctx.save(); ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0.2 * YR, 0); ctx.quadraticCurveTo(0.6 * L, -0.28 * YR, L, 0); ctx.quadraticCurveTo(0.6 * L, 0.28 * YR, 0.2 * YR, 0);
      ctx.lineWidth = 4.5; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.body; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = v.vein;
      ctx.beginPath(); ctx.moveTo(0.25 * YR, 0); ctx.lineTo(L * 0.92, 0); ctx.stroke();
      ctx.fillStyle = v.thorn; // Dornen an der Kante
      ctx.beginPath();
      for (let k = 1; k <= 2; k++) { const dx = L * (0.35 + k * 0.2); ctx.moveTo(dx, -0.16 * YR); ctx.lineTo(dx + 4, -0.28 * YR); ctx.lineTo(dx + 6, -0.14 * YR); ctx.moveTo(dx, 0.16 * YR); ctx.lineTo(dx + 4, 0.28 * YR); ctx.lineTo(dx + 6, 0.14 * YR); }
      ctx.fill();
      ctx.restore();
    }
    if (!p2) { // Knospe geschlossen
      ctx.beginPath(); ctx.arc(0, 0, 0.42 * YR, 0, TAU);
      ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.bud; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = v.tip; ctx.stroke();
      ctx.strokeStyle = v.tip; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let k = 0; k < 4; k++) { const a = (k * TAU) / 4 + 0.4; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 0.38 * YR, Math.sin(a) * 0.38 * YR); }
      ctx.stroke();
    } else { // Blüte offen: 5 Blütenblätter + heller Kern (pulsiert langsam)
      for (let k = 0; k < 5; k++) {
        const a = (k * TAU) / 5 + t * 0.2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 0.32 * YR, Math.sin(a) * 0.32 * YR, 0.3 * YR, 0.18 * YR, a, 0, TAU);
        ctx.lineWidth = 3.5; ctx.strokeStyle = v.dark; ctx.stroke();
        ctx.fillStyle = v.bloom; ctx.fill();
      }
      ctx.fillStyle = v.bloomCore; ctx.beginPath(); ctx.arc(0, 0, 0.2 * YR * (1 + 0.08 * Math.sin(t * 2.4)), 0, TAU); ctx.fill();
    }
    ctx.fillStyle = v.eyes; // Augen vorn an der Knospe
    ctx.beginPath(); ctx.arc(0.3 * YR, -0.12 * YR, 3, 0, TAU); ctx.arc(0.3 * YR, 0.12 * YR, 3, 0, TAU); ctx.fill();
    miniFlash(ctx, e, 0.9 * YR, 0.9 * YR, v.bloomCore);
    ctx.restore();
  }

  // Vrenn: Aal – Kopf mit Barteln, 7 Glieder (0,9 → 0,45 r) aus e.bk.lx/ly, gelbe Streifen mit hellem Kern, Funken;
  // P2 zweiter Kopf am Schwanz (Kopftausch tauscht, welcher führt)
  const VNR = 30;
  function eelHead(ctx, x, y, ang, v, s, t, hot, tail) { // tail: zweiter Kopf am Schwanz (Phase 2) – heller Rand
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.strokeStyle = v.spark; ctx.lineWidth = 2.5; ctx.beginPath(); // Barteln
    for (let k = -1; k <= 1; k += 2) { ctx.moveTo(0.8 * VNR, k * 0.2 * VNR); ctx.quadraticCurveTo(1.15 * VNR, k * (0.35 + 0.08 * Math.sin(t * 5)) * VNR, 1.3 * VNR, k * 0.5 * VNR); }
    ctx.stroke();
    ctx.beginPath(); ellipse(ctx, 0.1 * VNR, 0, 0.95 * VNR, 0.72 * VNR);
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill();
    ctx.lineWidth = tail ? 3 : 2; ctx.strokeStyle = tail ? v.stripeCore : v.rim; ctx.stroke();
    ctx.fillStyle = v.belly; ctx.beginPath(); ellipse(ctx, 0.2 * VNR, 0, 0.55 * VNR, 0.3 * VNR); ctx.fill();
    ctx.strokeStyle = v.stripe; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-0.7 * VNR, 0); ctx.lineTo(0.3 * VNR, 0); ctx.stroke();
    ctx.strokeStyle = v.stripeCore; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = hot || tail ? '#ffffff' : v.eyes;
    const er = tail ? 4 / s : 3.2;
    ctx.beginPath(); ctx.arc(0.6 * VNR, -0.32 * VNR, er, 0, TAU); ctx.arc(0.6 * VNR, 0.32 * VNR, er, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawVrenn(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const p2 = bk && bk.phase >= 1;
    const hot = bk ? bk.glow > 0 : false;
    miniFrame(ctx, e, x, y, VNR, v.rim);
    const n = bk && bk.lx ? bk.lx.length : 7;
    // Glieder von hinten nach vorn (liegen unter dem Kopf)
    let tailAng = e.facing;
    for (let i = n - 1; i >= 0; i--) {
      const lx = bk && bk.lx ? bk.lx[i] - e.x + x : x - Math.cos(e.facing) * 20 * (i + 1);
      const ly = bk && bk.lx ? bk.ly[i] - e.y + y : y - Math.sin(e.facing) * 20 * (i + 1);
      const rr = (0.9 - (0.45 * i) / Math.max(1, n - 1)) * VNR;
      if (i === n - 1 && p2) { // zweiter Kopf am Schwanz (blickt nach hinten)
        const px = i > 0 ? (bk && bk.lx ? bk.lx[i - 1] - e.x + x : x) : x, py = i > 0 ? (bk && bk.lx ? bk.ly[i - 1] - e.y + y : y) : y;
        tailAng = Math.atan2(ly - py, lx - px);
        eelHead(ctx, lx, ly, tailAng, v, 0.9, t, hot, true);
        continue;
      }
      ctx.beginPath(); ctx.arc(lx, ly, rr, 0, TAU);
      ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.body; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.fillStyle = (i + Math.floor(t * 4)) % 3 === 0 ? v.stripeCore : v.stripe; // Streifen flackern (Stromlauf)
      ctx.beginPath(); ctx.arc(lx, ly, rr * 0.35, 0, TAU); ctx.fill();
    }
    eelHead(ctx, x, y, e.facing, v, 1, t, hot);
    if (hot || p2) { // Funken um den Kopf
      ctx.strokeStyle = v.spark; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i < (hot ? 4 : 2); i++) { const b = t * 8 + i * 1.7; zig(ctx, x + Math.cos(b) * VNR, y + Math.sin(b) * VNR, x + Math.cos(b) * (VNR + 14), y + Math.sin(b) * (VNR + 14), 3, 2); }
      ctx.stroke();
    }
    if (e.flash > 0.02) {
      ctx.fillStyle = v.stripeCore; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.45;
      ctx.beginPath(); ctx.arc(x, y, VNR, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  // ---------- T4 B1 (Vorgabe art-director: Ausgaben/turm-t4/b1/optik-vorgabe.md) ----------
  // Boss-Rahmen der großen Bosse: Schatten + Fenster-Ring (wie Voltharr)
  function bigFrame(ctx, e, x, y, r, rim) {
    const bk = e.bk, z = bk ? bk.z : 0;
    ctx.globalAlpha = 0.35 - 0.12 * z;
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.ellipse(x + 8 * z, y + 12 + 14 * z, r * 1.1, r * 0.55, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    if (bk && bk.winT > 0) {
      ctx.beginPath(); ctx.arc(x, y, r * 1.4, -Math.PI / 2, -Math.PI / 2 + TAU * (bk.winT / Math.max(0.1, bk.winMax)));
      ctx.strokeStyle = '#0a0c18'; ctx.lineWidth = 5.5; ctx.globalAlpha = 0.7; ctx.stroke();
      ctx.strokeStyle = rim; ctx.lineWidth = 3; ctx.globalAlpha = 0.95; ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Merduun (Nachbesserung Zwischenstand T4 B1, näher an Ausgaben/turm-t4/vorlage-merduun-chatgpt.webp): durchgehender Schlangenleib
  // (eine dunkle Außenkontur, heller Rand, Rückenstreifen, Schuppen-Winkel, verjüngt zum Schwanz) entlang der Glieder bk.lx/ly (Weltlage),
  // Oberkörper mit hellem Gesicht, Armen und großen Schwimmhaut-Händen; Haar = Schlangen mit Köpfen und Augen. +x = Blickrichtung.
  // Phasen am Umriss: P1 Haar angelegt (9, kurz), P2 breit gefächert (11) + Schaumkamm auf dem Rücken, P3 13 größere Schlangen mit
  // leuchtenden Augen + große Gischt am Leib. Gischt = zusammenhängender weißer Schaumkamm am Rücken und Tropfen, nie Kreis/Kegel/Streifen und nie Orange (keine Gefahr).
  const MR = 64;
  const MPTS = new Float32Array(2 * 40); // Leibpunkte (Bildlage), wiederverwendet
  const HAIR = [ // je Phase: Strähnen, Fächer (rad zur Rückrichtung), Länge (× MR), Kopfgröße, Biegung
    { n: 7, spread: 0.95, len: 0.95, head: 1.8, bend: 10 },
    { n: 9, spread: 1.75, len: 1.3, head: 2.2, bend: 16 },
    { n: 11, spread: 1.95, len: 1.5, head: 2.6, bend: 18 },
  ];
  // Schlangenkopf: ovaler Kopf in Richtung a, zwei Augen (glow = leuchtend, halo = Schein)
  function snakeHead(ctx, x, y, a, s, v, glow, halo) {
    const c = Math.cos(a), sn = Math.sin(a);
    ctx.beginPath(); ctx.ellipse(x + c * 2 * s, y + sn * 2 * s, 5.5 * s, 3.6 * s, a, 0, TAU);
    ctx.fillStyle = v.hair; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = v.dark; ctx.stroke();
    const ex = x + c * 3.6 * s, ey = y + sn * 3.6 * s, px = -sn * 1.8 * s, py = c * 1.8 * s;
    if (halo) { ctx.globalAlpha = 0.55; ctx.fillStyle = v.eyes; ctx.beginPath(); ctx.arc(ex, ey, 4.6 * s, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.beginPath(); ctx.moveTo(x + c * 7.2 * s - sn * 1.6 * s, y + sn * 7.2 * s + c * 1.6 * s); ctx.lineTo(x + c * 5.2 * s, y + sn * 5.2 * s); ctx.lineTo(x + c * 7.2 * s + sn * 1.6 * s, y + sn * 7.2 * s - c * 1.6 * s); ctx.lineWidth = 1.2; ctx.strokeStyle = v.dark; ctx.stroke(); // Maul
    ctx.fillStyle = glow ? v.eyeGlow : v.dark;
    ctx.beginPath(); ctx.arc(ex + px, ey + py, (glow ? 1.2 : 0.9) * s, 0, TAU); ctx.arc(ex - px, ey - py, (glow ? 1.2 : 0.9) * s, 0, TAU); ctx.fill();
  }
  function mw(j, n) { const q = 1 - j / n; return MR * (0.12 + 1.13 * Math.pow(q, 1.35)); } // Leibbreite: dick am Oberkörper, spitz zum Schwanz
  // Schaumkamm: Knoten j des Leibs → CRN = Punkt + Normale zur Rückenseite (Richtung − 90°)
  const CRN = new Float32Array(4);
  function crestNode(j, n) {
    const a0 = Math.max(0, j - 1), a1 = Math.min(n, j + 1);
    const dx = MPTS[2 * a1] - MPTS[2 * a0], dy = MPTS[2 * a1 + 1] - MPTS[2 * a0 + 1], L = Math.hypot(dx, dy) || 1;
    CRN[0] = MPTS[2 * j]; CRN[1] = MPTS[2 * j + 1]; CRN[2] = dy / L; CRN[3] = -dx / L;
  }
  function crestH(j, from, to, big, sc, t) { // Kammhöhe: zum Kopf hoch, zum Ende hin auslaufend, leicht wogend
    const q = (j - from) / Math.max(1, to - from), h = (j * 37) % 7;
    const env = Math.pow(Math.sin(Math.PI * (0.18 + 0.82 * q)), 0.7);
    return sc * env * ((big ? 12 + 18 * (1 - q) : 8 + 11 * (1 - q)) * (0.85 + h * 0.05) + 2.5 * Math.sin(t * 4 + j * 1.3));
  }
  // ein Band: außen Schaumbögen zwischen den Knoten (keine Lücken), innen auf dem Leib aufliegend; closeIt = false → nur die Außenkante
  function crestPath(ctx, from, to, sg, sc, big, n, t, closeIt) {
    crestNode(from, n);
    let half = mw(from, n) * 0.5, hh = crestH(from, from, to, big, sc, t);
    let px = CRN[0], py = CRN[1], nx = CRN[2] * sg, ny = CRN[3] * sg;
    if (closeIt) { ctx.moveTo(px + nx * half * 0.3, py + ny * half * 0.3); ctx.lineTo(px + nx * (half + hh), py + ny * (half + hh)); }
    else ctx.moveTo(px + nx * (half + hh), py + ny * (half + hh));
    for (let j = Math.min(to, from + 2); ; j = Math.min(to, j + 2)) { // ein Schaumbogen je zwei Glieder
      crestNode(j, n);
      const half2 = mw(j, n) * 0.5, h2 = crestH(j, from, to, big, sc, t), nx2 = CRN[2] * sg, ny2 = CRN[3] * sg;
      const bump = (half + half2 + hh + h2) * 0.5 + (hh + h2) * 0.35 + 8 * sc;
      const mx = (px + CRN[0]) * 0.5 + (nx + nx2) * 0.5 * bump, my = (py + CRN[1]) * 0.5 + (ny + ny2) * 0.5 * bump;
      ctx.quadraticCurveTo(mx, my, CRN[0] + nx2 * (half2 + h2), CRN[1] + ny2 * (half2 + h2));
      px = CRN[0]; py = CRN[1]; nx = nx2; ny = ny2; half = half2; hh = h2;
      if (j >= to) break;
    }
    if (!closeIt) return;
    for (let j = to; j >= from; j--) { crestNode(j, n); const hf = mw(j, n) * 0.3; ctx.lineTo(CRN[0] + CRN[2] * sg * hf, CRN[1] + CRN[3] * sg * hf); }
    ctx.closePath();
  }
  function drawMerduun(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const phase = bk ? Math.min(2, bk.phase | 0) : 0;
    const intro = bk && bk.mode === 'intro';
    const lids = bk ? bk.lids : 0, gaze = bk ? bk.gaze : 0;
    const calm = G.roomPainter && G.roomPainter.calm;
    if (bk && bk.burrow) { // abgetaucht: nur Wellenring + dunkler Umriss unter Wasser (Ziel bleibt erkennbar)
      ctx.globalAlpha = 0.35; ctx.fillStyle = v.dark;
      ctx.beginPath(); ctx.ellipse(x, y, MR * 1.1, MR * 0.6, e.facing, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.strokeStyle = v.foam; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, MR * (0.9 + 0.15 * Math.sin(t * 6)), 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    bigFrame(ctx, e, x, y, MR, v.eyeGlow);
    // ---- Leib: Punkte 0 = Rücken des Oberkörpers, 1..n = Glieder (Weltlage → Bildlage)
    const has = !!(bk && bk.lx);
    const n = Math.min(39, has ? bk.lx.length : 12);
    const fc = Math.cos(e.facing), fs = Math.sin(e.facing);
    MPTS[0] = x - fc * 0.3 * MR; MPTS[1] = y - fs * 0.3 * MR;
    for (let i = 0; i < n; i++) {
      if (has) { MPTS[2 * i + 2] = bk.lx[i] - e.x + x; MPTS[2 * i + 3] = bk.ly[i] - e.y + y; }
      else { const q = (i + 1) * 40; MPTS[2 * i + 2] = x - fc * q - fs * Math.sin(i * 0.7) * 26; MPTS[2 * i + 3] = y - fs * q + fc * Math.sin(i * 0.7) * 26; }
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // drei Lagen je Abschnitt (dunkle Außenkontur, heller Rand, Körper) → eine durchgehende Form, Breite nimmt zum Schwanz ab
    for (let layer = 0; layer < 3; layer++) {
      ctx.strokeStyle = layer === 0 ? v.dark : layer === 1 ? v.rim : v.body;
      for (let j = 0; j < n; j++) {
        const w = mw(j, n);
        ctx.lineWidth = layer === 0 ? w + 10 : layer === 1 ? w + 5 : w - 2;
        ctx.beginPath(); ctx.moveTo(MPTS[2 * j], MPTS[2 * j + 1]); ctx.lineTo(MPTS[2 * j + 2], MPTS[2 * j + 3]); ctx.stroke();
      }
    }
    // Rückenstreifen + Schuppen-Winkel (zeigen zum Schwanz)
    ctx.strokeStyle = v.belly; ctx.globalAlpha = 0.9;
    for (let j = 0; j < n; j++) {
      ctx.lineWidth = mw(j, n) * 0.22;
      ctx.beginPath(); ctx.moveTo(MPTS[2 * j], MPTS[2 * j + 1]); ctx.lineTo(MPTS[2 * j + 2], MPTS[2 * j + 3]); ctx.stroke();
    }
    ctx.globalAlpha = 0.6; ctx.strokeStyle = v.scale || v.rim; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let j = 0; j < n; j++) {
      const ax = MPTS[2 * j], ay = MPTS[2 * j + 1], bx = MPTS[2 * j + 2], by = MPTS[2 * j + 3];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, w = mw(j, n) * 0.42;
      for (let h = 0; h < 2; h++) {
        const mx = ax + dx * (0.25 + 0.5 * h), my = ay + dy * (0.25 + 0.5 * h);
        const sa = Math.atan2(uy, ux), cx = mx - ux * w * 0.7, cy = my - uy * w * 0.7;
        ctx.moveTo(cx + Math.cos(sa - 1.05) * w, cy + Math.sin(sa - 1.05) * w); ctx.arc(cx, cy, w, sa - 1.05, sa + 1.05);
      }
    }
    ctx.stroke(); ctx.globalAlpha = 1;
    { // Schwanzflosse
      const lx = MPTS[2 * n], ly = MPTS[2 * n + 1], px = MPTS[2 * n - 2], py = MPTS[2 * n - 1];
      const a = Math.atan2(ly - py, lx - px), c = Math.cos(a), s = Math.sin(a);
      ctx.beginPath(); ctx.moveTo(lx - c * 6, ly - s * 6);
      ctx.lineTo(lx + c * 34 - s * 24, ly + s * 34 + c * 24); ctx.lineTo(lx + c * 20, ly + s * 20); ctx.lineTo(lx + c * 34 + s * 24, ly + s * 34 - c * 24);
      ctx.closePath(); ctx.fillStyle = v.fin; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.dark; ctx.stroke();
    }
    // Gischt: zusammenhängender Schaumkamm, der am Rücken aufliegt (eine Seite; P2 vordere Hälfte, P3 höher und länger + schmaler Gegenkamm) + Tropfen
    if (phase >= 1 && !calm) {
      const big = phase >= 2, upto = Math.max(2, Math.min(n, Math.ceil(n * (big ? 0.8 : 0.55))));
      for (let side = 0; side < (big ? 2 : 1); side++) {
        const sg = side ? -1 : 1, sc = side ? 0.45 : 1;
        const from = side ? Math.floor(upto * 0.3) : 0, to = side ? Math.max(from + 2, Math.ceil(upto * 0.75)) : upto;
        ctx.globalAlpha = 0.92; ctx.fillStyle = v.foam;
        ctx.beginPath(); crestPath(ctx, from, to, sg, sc, big, n, t, true); ctx.fill();
        ctx.globalAlpha = 0.7; ctx.strokeStyle = v.fin; ctx.lineWidth = 2; // Außenkante, damit der Kamm sich vom Boden abhebt
        ctx.beginPath(); crestPath(ctx, from, to, sg, sc, big, n, t, false); ctx.stroke();
      }
      ctx.fillStyle = v.foam;
      ctx.globalAlpha = 0.85; ctx.beginPath(); // Tropfen über dem Kamm
      const drops = big ? 12 : 6;
      for (let k = 0; k < drops; k++) {
        const j = 1 + ((k * 5) % Math.max(1, upto - 1)), q = (t * 0.9 + k * 0.17) % 1;
        const bx = MPTS[2 * j], by = MPTS[2 * j + 1], ax = MPTS[2 * j - 2], ay = MPTS[2 * j - 1];
        const a = Math.atan2(by - ay, bx - ax) - Math.PI / 2 + ((k * 0.7) % 1.2) - 0.6, d = mw(j, n) * 0.5 + (big ? 30 : 20) + q * 26;
        const dx = bx + Math.cos(a) * d, dy = by + Math.sin(a) * d, r = (big ? 3.4 : 2.4) * (1 - q * 0.5);
        ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, TAU);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.lineCap = 'butt';
    // ---- Oberkörper, Arme, Haar, Kopf (gedreht: +x = Blickrichtung)
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(e.facing);
    ctx.lineJoin = 'round';
    ctx.beginPath(); ellipse(ctx, -0.1 * MR, 0, 0.5 * MR, 0.66 * MR);
    ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.lineWidth = intro ? 5 : 4; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill();
    ctx.beginPath(); ellipse(ctx, 0.05 * MR, 0, 0.22 * MR, 0.3 * MR); ctx.fillStyle = v.belly; ctx.fill(); // Brustschuppen
    // Arme (helle Haut) nach vorn, große Schwimmhaut-Hände mit vier Fingern
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath(); ctx.moveTo(0.05 * MR, 0.45 * MR * side); ctx.quadraticCurveTo(0.4 * MR, 0.7 * MR * side, 0.78 * MR, 0.6 * MR * side);
      ctx.lineWidth = 11; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.lineWidth = 6; ctx.strokeStyle = v.arm || v.face; ctx.stroke();
      const hx = 0.78 * MR, hy = 0.6 * MR * side;
      ctx.beginPath(); ctx.moveTo(hx, hy);
      for (let f = 0; f < 4; f++) { const a = (-0.55 + f * 0.37) * side + (side > 0 ? 0.25 : -0.25), L = 0.42 * MR; ctx.lineTo(hx + Math.cos(a) * L, hy + Math.sin(a) * L); ctx.lineTo(hx + Math.cos(a + 0.18 * side) * L * 0.62, hy + Math.sin(a + 0.18 * side) * L * 0.62); }
      ctx.closePath();
      ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.fin; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = v.hairTip; ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1;
    }
    // Haar: Schlangen vom Kopf nach hinten/außen
    const H = HAIR[phase], hx0 = 0.32 * MR;
    const glow = phase >= 1 || lids > 0, halo = phase >= 2;
    for (let i = 0; i < H.n; i++) {
      const q = H.n > 1 ? i / (H.n - 1) - 0.5 : 0;
      const a = Math.PI + q * 2 * H.spread + (calm ? 0 : Math.sin(t * 2 + i) * 0.07);
      const L = H.len * MR * (i % 2 ? 0.86 : 1);
      const c = Math.cos(a), s = Math.sin(a), bend = (i % 2 ? H.bend : -H.bend) + (calm ? 0 : 5 * Math.sin(t * 3 + i));
      const sx = hx0 + c * 0.2 * MR, sy = s * 0.2 * MR;
      const mx = hx0 + c * L * 0.55 - s * bend, my = s * L * 0.55 + c * bend, ex = hx0 + c * L + s * bend * 0.7, ey = s * L - c * bend * 0.7;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.lineWidth = 14; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.lineWidth = 9; ctx.strokeStyle = v.hair; ctx.stroke();
      ctx.lineWidth = 1.8; ctx.strokeStyle = v.hairTip; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
      snakeHead(ctx, ex, ey, Math.atan2(ey - my, ex - mx), H.head, v, glow, halo);
    }
    if (phase >= 2) { // P3: Schulter-Schlangen (Zwillingsblick), Doppelring wenn sie blicken
      for (let side = -1; side <= 1; side += 2) {
        const sx = 0.15 * MR, sy = 1.0 * MR * side;
        ctx.beginPath(); ctx.moveTo(-0.1 * MR, 0.45 * MR * side); ctx.quadraticCurveTo(-0.15 * MR, 0.85 * MR * side, sx, sy);
        ctx.lineWidth = 10; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = v.hair; ctx.stroke();
        snakeHead(ctx, sx, sy, side * 0.6, 2.3, v, true, true);
        if (bk && bk.twin && gaze > 0) { ctx.strokeStyle = v.eyeGlow; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, 12, 0, TAU); ctx.stroke(); }
      }
    }
    // Kopf: helles Gesicht (Keil), Nasenrücken, Augen mit Lidern
    ctx.beginPath();
    ctx.moveTo(0.08 * MR, -0.3 * MR); ctx.lineTo(0.55 * MR, -0.22 * MR); ctx.lineTo(0.88 * MR, 0); ctx.lineTo(0.55 * MR, 0.22 * MR); ctx.lineTo(0.08 * MR, 0.3 * MR);
    ctx.quadraticCurveTo(-0.1 * MR, 0, 0.08 * MR, -0.3 * MR); ctx.closePath();
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.face; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.3 * MR, 0); ctx.lineTo(0.82 * MR, 0); ctx.lineWidth = 1.5; ctx.strokeStyle = v.dark; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
    const er = 4.5 + 3 * lids, open = Math.max(lids, gaze, phase >= 1 ? 0.5 : 0.25);
    for (let side = -1; side <= 1; side += 2) {
      const ex = 0.52 * MR, ey = 0.12 * MR * side;
      ctx.fillStyle = v.dark; ctx.beginPath(); ctx.ellipse(ex, ey, er + 1.5, er * open + 1.5, side * 0.25, 0, TAU); ctx.fill();
      ctx.fillStyle = lids > 0 || gaze > 0 ? v.eyeGlow : v.eyes;
      ctx.beginPath(); ctx.ellipse(ex, ey, er, er * open, side * 0.25, 0, TAU); ctx.fill();
      if (gaze > 0) { ctx.strokeStyle = v.eyeGlow; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ex, ey, er + 4, 0, TAU); ctx.stroke(); }
    }
    miniFlash(ctx, e, 0.5 * MR, 0.72 * MR, v.foam);
    ctx.restore();
    if (bk && bk.T && bk.T.strandT > 0 && !calm) { // gestrandet: Tropfen
      ctx.fillStyle = v.foam; ctx.globalAlpha = 0.8; ctx.beginPath();
      for (let i = 0; i < 4; i++) { const q = (t * 1.5 + i * 0.25) % 1, a = i * 1.6; const px = x + Math.cos(a) * MR * 0.7, py = y + Math.sin(a) * MR * 0.5 + q * 18; ctx.moveTo(px + 2.5, py); ctx.arc(px, py, 2.5, 0, TAU); }
      ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  // Isvaldra: schlanke Gestalt mit gefrorener Schleppe (hinten), Zapfenkrone als Stern, Eislanze rechts, Brustkristall.
  // P2 Fächer aus 7 Eisplatten hinter dem Rücken; P3 Thron-Halbkreis (dunkler als die Eisblöcke) zur Thronseite.
  const IR = 56;
  function drawIsvaldra(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const phase = bk ? bk.phase : 0;
    const intro = bk && bk.mode === 'intro';
    const glow = bk ? bk.glow : 0;
    const calm = G.roomPainter && G.roomPainter.calm;
    if (bk && bk.air) ctx.globalAlpha = 0.45; // Teleport: verblasst
    if (phase >= 2 && bk && bk.throne) { // Thron-Halbkreis (Zacken) zur Thronseite
      const a0 = Math.atan2(bk.throne.y - y, bk.throne.x - x);
      ctx.beginPath();
      for (let i = 0; i <= 9; i++) {
        const a = a0 - Math.PI / 2 + (i / 9) * Math.PI, rr = i % 2 ? 130 : 104;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.arc(x, y, 70, a0 + Math.PI / 2, a0 - Math.PI / 2, true);
      ctx.closePath();
      ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.throne; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = v.throneEdge; ctx.stroke();
    }
    bigFrame(ctx, e, x, y, IR, v.crownCore);
    if (bk && bk.air) ctx.globalAlpha = 0.45;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(e.facing);
    ctx.lineJoin = 'round';
    // Schleppe (≈ 170 px) nach hinten, gezackter Eissaum, leicht wehend
    const sw = calm ? 0 : Math.sin(t * 1.6) * 8;
    const A = bk && bk.air ? 0.45 : 1;
    if (phase >= 2) { // P3 größer (nur Zeichnung, Trefferfläche bleibt) + Reifrisse im Boden rundum (dünne Eislinien, nie Fläche/Orange)
      ctx.scale(1.14, 1.14);
      ctx.globalAlpha = 0.9 * A; ctx.strokeStyle = v.crack || v.rim; ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU + 0.2, L = (1.7 + 0.5 * ((i * 7) % 3) / 2) * IR, c = Math.cos(a), s = Math.sin(a);
        ctx.moveTo(c * 0.7 * IR, s * 0.7 * IR);
        ctx.lineTo(c * L * 0.62 - s * 9, s * L * 0.62 + c * 9); ctx.lineTo(c * L * 0.8 + s * 7, s * L * 0.8 - c * 7); ctx.lineTo(c * L, s * L);
        ctx.moveTo(c * L * 0.8 + s * 7, s * L * 0.8 - c * 7); ctx.lineTo(Math.cos(a + 0.22) * L * 0.95, Math.sin(a + 0.22) * L * 0.95); // Abzweig
      }
      ctx.stroke(); ctx.globalAlpha = A;
      // hohe Eiszacken hinter ihr (Prismen mit heller Facette), mittlere am höchsten
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6 - 0.5) * 2.3, c = Math.cos(a), s = Math.sin(a);
        const L = (i === 3 ? 4.0 : i === 2 || i === 4 ? 2.85 : i === 1 || i === 5 ? 2.35 : 1.85) * IR, wd = (i === 3 ? 0.58 : 0.32) * IR, b0 = 0.4 * IR;
        ctx.beginPath();
        ctx.moveTo(c * b0 - s * wd, s * b0 + c * wd); ctx.lineTo(c * L * 0.78 - s * wd, s * L * 0.78 + c * wd); ctx.lineTo(c * L, s * L);
        ctx.lineTo(c * L * 0.78 + s * wd, s * L * 0.78 - c * wd); ctx.lineTo(c * b0 + s * wd, s * b0 - c * wd); ctx.closePath();
        ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
        ctx.fillStyle = v.prism || v.crystal; ctx.fill();
        ctx.beginPath(); // helle Facette (eine Hälfte)
        ctx.moveTo(c * b0, s * b0); ctx.lineTo(c * L * 0.78 - s * wd, s * L * 0.78 + c * wd); ctx.lineTo(c * L, s * L); ctx.closePath();
        ctx.fillStyle = v.crownCore; ctx.globalAlpha = 0.45 * A; ctx.fill(); ctx.globalAlpha = A;
        ctx.beginPath(); ctx.moveTo(c * b0 - s * wd, s * b0 + c * wd); ctx.lineTo(c * L * 0.78 - s * wd, s * L * 0.78 + c * wd); ctx.lineTo(c * L, s * L); ctx.lineTo(c * L * 0.78 + s * wd, s * L * 0.78 - c * wd); ctx.lineTo(c * b0 + s * wd, s * b0 - c * wd); ctx.closePath();
        ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
      }
    }
    if (phase < 2) { // Schleppe (in P3 sitzt sie am Thron: statt der Schleppe die hohen Eiszacken)
    ctx.beginPath();
    ctx.moveTo(-0.3 * IR, -0.42 * IR);
    ctx.quadraticCurveTo(-1.6 * IR, -0.95 * IR + sw, -2.9 * IR, -0.55 * IR + sw);
    for (let i = 0; i <= 6; i++) { const q = i / 6, yy = (-0.55 + 1.1 * q) * IR + sw; ctx.lineTo((i % 2 ? -2.6 : -3.05) * IR, yy); } // Zacken am Saum
    ctx.quadraticCurveTo(-1.6 * IR, 0.95 * IR + sw, -0.3 * IR, 0.42 * IR);
    ctx.closePath();
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.robe; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.globalAlpha = 0.5 * A; ctx.lineWidth = 1.2; ctx.strokeStyle = v.rim; // Reiflinien (Falten)
    ctx.beginPath();
    for (let i = 0; i < 5; i++) { const yy = (i - 2) * 0.17 * IR; ctx.moveTo(-0.5 * IR, yy); ctx.quadraticCurveTo(-1.6 * IR, yy * 1.9 + sw * 0.5, -2.6 * IR, yy * 2.4 + sw); }
    ctx.stroke();
    }
    ctx.globalAlpha = A;
    if (phase >= 1) { // P2: Fächer aus 7 Eisplatten hinter dem Rücken (Kristallkranz)
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6 - 0.5) * 2.6, c = Math.cos(a), s = Math.sin(a), L = (i === 3 ? 2.0 : i % 2 ? 1.55 : 1.8) * IR, wd = 0.2 * IR;
        ctx.beginPath();
        ctx.moveTo(c * 0.25 * IR - s * wd, s * 0.25 * IR + c * wd); ctx.lineTo(c * L * 0.8 - s * wd * 0.8, s * L * 0.8 + c * wd * 0.8); ctx.lineTo(c * L, s * L);
        ctx.lineTo(c * L * 0.8 + s * wd * 0.8, s * L * 0.8 - c * wd * 0.8); ctx.lineTo(c * 0.25 * IR + s * wd, s * 0.25 * IR - c * wd);
        ctx.closePath();
        ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
        ctx.fillStyle = i % 2 ? v.fan2 || v.fan : v.fan; ctx.fill(); // je zweite Platte heller (Fächer liest sich nicht als eine Fläche)
        ctx.lineWidth = 1.8; ctx.strokeStyle = v.rim; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(c * 0.25 * IR, s * 0.25 * IR); ctx.lineTo(c * L * 0.8 - s * wd * 0.8, s * L * 0.8 + c * wd * 0.8); ctx.lineTo(c * L, s * L); ctx.closePath(); // helle Facette (kristallig)
        ctx.fillStyle = v.crownCore; ctx.globalAlpha = 0.3 * A; ctx.fill(); ctx.globalAlpha = A;
        ctx.beginPath(); ctx.moveTo(c * 0.35 * IR, s * 0.35 * IR); ctx.lineTo(c * L * 0.9, s * L * 0.9); ctx.lineWidth = 1; ctx.strokeStyle = v.crownCore; ctx.globalAlpha = 0.5 * A; ctx.stroke(); ctx.globalAlpha = A; // Mittelgrat
      }
    }
    // Leib: schlanke Raute längs der Blickrichtung
    ctx.beginPath(); ctx.moveTo(0.55 * IR, 0); ctx.quadraticCurveTo(0.2 * IR, -0.5 * IR, -0.6 * IR, -0.34 * IR); ctx.lineTo(-0.75 * IR, 0); ctx.lineTo(-0.6 * IR, 0.34 * IR); ctx.quadraticCurveTo(0.2 * IR, 0.5 * IR, 0.55 * IR, 0); ctx.closePath();
    ctx.globalAlpha = 0.25 * A; ctx.lineWidth = 10; ctx.strokeStyle = v.rim; ctx.stroke(); ctx.globalAlpha = A;
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill();
    ctx.lineWidth = intro ? 3.5 : 2.2; ctx.strokeStyle = v.rim; ctx.stroke();
    // Arme mit Krallen nach vorn; rechte Hand hält die Eislanze schräg nach vorn
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath(); ctx.moveTo(0.05 * IR, 0.36 * IR * side); ctx.quadraticCurveTo(0.45 * IR, 0.62 * IR * side, 0.78 * IR, 0.5 * IR * side);
      ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(0.78 * IR, 0.5 * IR * side); ctx.lineTo(0.95 * IR, (0.5 + 0.09 * k) * IR * side); } ctx.lineWidth = 1.6; ctx.stroke();
    }
    const lg = 0.6 + 0.4 * glow;
    ctx.beginPath(); ctx.moveTo(-0.5 * IR, 0.72 * IR); ctx.lineTo(1.9 * IR, 0.3 * IR); // Schaft
    ctx.lineWidth = 10; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.lineWidth = 5.5; ctx.strokeStyle = v.lance; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1.8 * IR, 0.17 * IR); ctx.lineTo(2.45 * IR, 0.22 * IR); ctx.lineTo(1.86 * IR, 0.44 * IR); ctx.closePath(); // Spitze (Kristall)
    ctx.fillStyle = v.lance; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    if (glow > 0) { ctx.globalAlpha = 0.5 * lg * A; ctx.fillStyle = v.crown; ctx.beginPath(); ctx.arc(2.3 * IR, 0.22 * IR, 6 + 8 * glow, 0, TAU); ctx.fill(); ctx.globalAlpha = A; }
    // Brustkristall (Raute, pulsiert ruhig)
    const pk = calm ? 0.8 : 0.7 + 0.3 * Math.sin(t * 2);
    ctx.beginPath(); ctx.moveTo(-0.22 * IR, 0); ctx.lineTo(-0.02 * IR, -0.14 * IR); ctx.lineTo(0.18 * IR, 0); ctx.lineTo(-0.02 * IR, 0.14 * IR); ctx.closePath();
    ctx.fillStyle = v.crystal; ctx.globalAlpha = pk * A; ctx.fill(); ctx.globalAlpha = A;
    ctx.lineWidth = 1.2; ctx.strokeStyle = v.dark; ctx.stroke();
    // Kristallkrone als Stern: 9 Kristallspitzen rundum (vorn die längste, hinten kurz), Kopf als dunkle Mitte mit hellem Kern
    const hx = 0.42 * IR;
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU, fw = Math.cos(a), L = (0.36 + 0.24 * Math.max(0, fw) + (i % 2 ? 0 : 0.06)) * IR, b = 0.16 * IR;
      if (i === 0) ctx.moveTo(hx + Math.cos(a) * L, Math.sin(a) * L); else ctx.lineTo(hx + Math.cos(a) * L, Math.sin(a) * L);
      ctx.lineTo(hx + Math.cos(a + TAU / 18) * b, Math.sin(a + TAU / 18) * b);
    }
    ctx.closePath();
    ctx.lineWidth = 4.5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.crown; ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = v.crownCore; ctx.stroke(); // Facettenkante
    ctx.beginPath(); ctx.arc(hx, 0, 0.12 * IR, 0, TAU);
    ctx.fillStyle = v.robe; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.crownCore; ctx.beginPath(); ctx.arc(hx, 0, 0.05 * IR, 0, TAU); ctx.fill(); // Kronenkern
    ctx.fillStyle = v.face; // Augen (Blickrichtung, hell auf dunklem Kopf)
    ctx.beginPath(); ctx.arc(hx + 0.08 * IR, -0.06 * IR, 1.8, 0, TAU); ctx.arc(hx + 0.08 * IR, 0.06 * IR, 1.8, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    miniFlash(ctx, e, 0.55 * IR, 0.45 * IR, v.crown);
    ctx.restore();
  }

  // ---- T4 B2 Mini-Bosse (Draufsicht, +x = Blickrichtung, ohne Allokation) ----
  // Kelvorn: Anglerfisch – runder Indigo-Leib, breites Maul mit Zahnreihe vorn, Angel mit warmweißem Köder über dem Kopf,
  // Seitenflossen + Schwanzflosse. P2: Köder größer und heller, Flossen gespreizt, Leuchtpunkte am Leib.
  const KR = 34;
  function drawKelvorn(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const p2 = !!(bk && bk.phase >= 1), glow = bk ? bk.glow || 0 : 0, run = e.state === 'charge';
    miniFrame(ctx, e, x, y, KR, v.rim);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(e.facing);
    ctx.lineJoin = 'round';
    const sw = Math.sin(t * (run ? 14 : 5));
    // Schwanzflosse
    ctx.beginPath(); ctx.moveTo(-0.8 * KR, 0);
    ctx.lineTo(-1.45 * KR, -0.5 * KR + sw * 4); ctx.lineTo(-1.25 * KR, sw * 3); ctx.lineTo(-1.45 * KR, 0.5 * KR + sw * 4); ctx.closePath();
    ctx.fillStyle = v.fin; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.dark; ctx.stroke();
    // Seitenflossen (P2 gespreizt)
    const spread = p2 ? 1.25 : 0.95;
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(-0.1 * KR, s * 0.7 * KR);
      ctx.quadraticCurveTo(-0.5 * KR, s * (1.1 * spread) * KR, -0.75 * KR, s * (0.95 * spread + 0.05 * sw) * KR);
      ctx.lineTo(-0.45 * KR, s * 0.62 * KR); ctx.closePath();
      ctx.fillStyle = v.fin; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    }
    // Leib
    ctx.beginPath(); ellipse(ctx, 0, 0, 0.95 * KR, 0.82 * KR);
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.beginPath(); ellipse(ctx, -0.1 * KR, 0, 0.55 * KR, 0.45 * KR); ctx.fillStyle = v.belly; ctx.fill();
    // Maul vorn: dunkler Bogen + Zahnreihe (beim Schnapper weit offen)
    const open = run ? 0.42 : 0.28 + 0.04 * Math.sin(t * 3);
    ctx.beginPath(); ctx.ellipse(0.72 * KR, 0, open * KR, 0.62 * KR, 0, -1.4, 1.4);
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.teeth; ctx.beginPath();
    for (let k = 0; k < 7; k++) {
      const a = -1.2 + k * 0.4, bx = 0.72 * KR + Math.cos(a) * open * KR, by = Math.sin(a) * 0.62 * KR;
      ctx.moveTo(bx, by - 2.2); ctx.lineTo(bx + (p2 ? 7.5 : 5), by); ctx.lineTo(bx, by + 2.2); // P2 längere Zähne
    }
    ctx.fill();
    // Augen (oben auf dem Kopf)
    ctx.fillStyle = v.eyes;
    ctx.beginPath(); ctx.arc(0.3 * KR, -0.36 * KR, 2.8, 0, TAU); ctx.arc(0.3 * KR, 0.36 * KR, 2.8, 0, TAU); ctx.fill();
    if (p2) { ctx.fillStyle = v.lure; ctx.globalAlpha = 0.6; ctx.beginPath(); for (let k = 0; k < 5; k++) { const lx = (-0.5 + k * 0.22) * KR, ly = (k % 2 ? 0.25 : -0.25) * KR; ctx.moveTo(lx + 2, ly); ctx.arc(lx, ly, 2, 0, TAU); } ctx.fill(); ctx.globalAlpha = 1; }
    // Angel: vom Kopf nach vorn gebogen, Köder schwingt
    const lx = 1.45 * KR + Math.sin(t * 2.2) * 4, ly = Math.cos(t * 1.7) * 6;
    ctx.beginPath(); ctx.moveTo(0.1 * KR, 0); ctx.quadraticCurveTo(0.6 * KR, -0.9 * KR, lx, ly);
    ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = v.fin; ctx.stroke();
    const lr = (p2 ? 9 : 5) + (p2 ? 2.5 : 1.5) * Math.sin(t * 6) + glow * 3; // P2: Köder groß und pulsierend (art-director B2a)
    ctx.globalAlpha = (p2 ? 0.55 : 0.3) + 0.2 * glow; ctx.fillStyle = v.lureGlow; ctx.beginPath(); ctx.arc(lx, ly, lr * 2.4, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = v.lure; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, TAU); ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = v.dark; ctx.stroke();
    miniFlash(ctx, e, 0.95 * KR, 0.82 * KR, v.lure);
    ctx.restore();
    miniStun(ctx, e, x, y, KR);
  }

  // Kaldrum: kleines Mammut – graublaues Fell mit Strähnen, Kopf mit Ohren und Rüssel vorn, zwei große helle Stoßzähne nach vorn außen.
  // P2: Reif-Zacken auf dem Rücken, Stoßzähne länger, Eisatem am Rüssel.
  const KDR = 38;
  function drawKaldrum(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const p2 = !!(bk && bk.phase >= 1), run = e.state === 'charge';
    miniFrame(ctx, e, x, y, KDR, v.rim);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(e.facing);
    ctx.lineJoin = 'round';
    const step = Math.sin(t * (run ? 14 : 4));
    // Beine (4 Stumpen unter dem Leib)
    for (let i = 0; i < 4; i++) {
      const fx = (i < 2 ? 0.45 : -0.5) * KDR + (i === 0 || i === 3 ? step : -step) * 3, sy = i % 2 ? 1 : -1;
      ctx.beginPath(); ctx.arc(fx, sy * 0.7 * KDR, 0.2 * KDR, 0, TAU);
      ctx.fillStyle = v.dark; ctx.fill();
    }
    // Leib mit Fell
    ctx.beginPath(); ellipse(ctx, -0.1 * KDR, 0, 1.0 * KDR, 0.78 * KDR);
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.strokeStyle = v.fur; ctx.lineWidth = 2; ctx.beginPath();
    for (let k = 0; k < 9; k++) { const sx = (-0.85 + k * 0.17) * KDR, sy = (k % 3 - 1) * 0.28 * KDR; ctx.moveTo(sx, sy - 6); ctx.quadraticCurveTo(sx - 5, sy, sx - 2, sy + 7); }
    ctx.stroke();
    if (p2) { // Reif-Zacken auf dem Rücken
      ctx.fillStyle = v.frost; ctx.beginPath();
      for (let k = 0; k < 5; k++) { const sx = (-0.7 + k * 0.3) * KDR; ctx.moveTo(sx - 5, 0); ctx.lineTo(sx, -0.22 * KDR); ctx.lineTo(sx + 5, 0); ctx.lineTo(sx, 0.22 * KDR); ctx.closePath(); }
      ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = v.dark; ctx.stroke();
    }
    // Ohren
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.ellipse(0.55 * KDR, s * 0.5 * KDR, 0.22 * KDR, 0.32 * KDR, s * 0.4, 0, TAU);
      ctx.fillStyle = v.fur; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.dark; ctx.stroke();
    }
    // Kopf
    ctx.beginPath(); ctx.arc(0.75 * KDR, 0, 0.42 * KDR, 0, TAU);
    ctx.lineWidth = 4.5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.rim; ctx.stroke();
    // Stoßzähne (nach vorn außen gebogen)
    const tl = p2 ? 1.0 : 0.8;
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(0.95 * KDR, s * 0.2 * KDR);
      ctx.quadraticCurveTo((1.1 + 0.5 * tl) * KDR, s * 0.55 * KDR, (1.25 + 0.55 * tl) * KDR, s * 0.25 * KDR);
      ctx.lineWidth = 8; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = v.tusk; ctx.stroke();
      ctx.lineWidth = 1.2; ctx.strokeStyle = v.tuskEdge; ctx.stroke();
    }
    // Rüssel (schwingt), P2 mit Eisatem
    const ta = Math.sin(t * 2.5) * 0.4;
    ctx.beginPath(); ctx.moveTo(1.05 * KDR, 0); ctx.quadraticCurveTo(1.35 * KDR, ta * 12, 1.5 * KDR, ta * 22);
    ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = v.body; ctx.stroke();
    if (p2) { ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 5); ctx.fillStyle = v.frost; ctx.beginPath(); ctx.arc(1.62 * KDR, ta * 26, 7, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = v.eyes; // Augen
    ctx.beginPath(); ctx.arc(0.85 * KDR, -0.2 * KDR, 2.8, 0, TAU); ctx.arc(0.85 * KDR, 0.2 * KDR, 2.8, 0, TAU); ctx.fill();
    miniFlash(ctx, e, 1.0 * KDR, 0.78 * KDR, v.frost);
    ctx.restore();
    miniStun(ctx, e, x, y, KDR);
  }

  // Gresmol: Riesenkröte – breiter olivgelber Leib mit Warzen, Hinterbeine weit ausgestellt, helle Bauchseiten, violette Augen oben vorn.
  // P2: aufgebläht (größer, Bauch heller), Blasen auf dem Rücken. Im Sprung (bk.z) größer gezeichnet.
  const GR = 36;
  function drawGresmol(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const p2 = !!(bk && bk.phase >= 1), z = bk ? bk.z || 0 : 0, glow = bk ? bk.glow || 0 : 0;
    miniFrame(ctx, e, x, y, GR, v.rim);
    ctx.save();
    ctx.translate(x, y - 8 * z);
    ctx.rotate(e.facing);
    const sc = (1 + 0.15 * z) * (p2 ? 1.08 : 1) * (1 + 0.1 * glow); ctx.scale(sc, sc);
    ctx.lineJoin = 'round';
    // Beine: hinten groß (gespreizt), vorn klein
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(-0.4 * GR, s * 0.5 * GR); ctx.lineTo(-0.95 * GR, s * 0.95 * GR); ctx.lineTo(-0.55 * GR, s * 1.15 * GR);
      ctx.lineWidth = 11; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = v.wart; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.45 * GR, s * 0.5 * GR); ctx.lineTo(0.75 * GR, s * 0.85 * GR);
      ctx.lineWidth = 8; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = v.wart; ctx.stroke();
    }
    // Bauchseiten + Leib
    const breath = 1 + 0.03 * Math.sin(t * 2);
    ctx.beginPath(); ellipse(ctx, 0, 0, 0.98 * GR * breath, 0.9 * GR * breath);
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.belly; ctx.fill();
    ctx.beginPath(); ellipse(ctx, -0.05 * GR, 0, 0.88 * GR, 0.72 * GR); ctx.fillStyle = v.body; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.fillStyle = v.wart; ctx.beginPath(); // Warzen
    for (let k = 0; k < 9; k++) { const a = k * 2.4, d = (0.2 + (k % 3) * 0.18) * GR, wx = -0.1 * GR + Math.cos(a) * d, wy = Math.sin(a) * d * 0.9, wr = 2.2 + (k % 2); ctx.moveTo(wx + wr, wy); ctx.arc(wx, wy, wr, 0, TAU); }
    ctx.fill();
    if (p2) { // Blasen auf dem Rücken
      ctx.globalAlpha = 0.85; ctx.fillStyle = v.bubble; ctx.beginPath(); // größere Blasen (art-director B2a)
      for (let k = 0; k < 6; k++) { const q = (t * 0.6 + k * 0.17) % 1, bx = (-0.55 + k * 0.2) * GR, by = (k % 2 ? 0.3 : -0.3) * GR, br = 4 + 4 * q; ctx.moveTo(bx + br, by); ctx.arc(bx, by, br, 0, TAU); }
      ctx.fill();
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 3); ctx.beginPath(); ellipse(ctx, 0, 0, 1.04 * GR * breath, 0.96 * GR * breath); // aufquellender Umriss
      ctx.lineWidth = 2.5; ctx.strokeStyle = v.bubble; ctx.stroke(); ctx.globalAlpha = 1;
    }
    // Augen oben vorn (violett, hervorstehend)
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.arc(0.55 * GR, s * 0.36 * GR, 0.17 * GR, 0, TAU);
      ctx.fillStyle = v.eyes; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.eyeCore; ctx.beginPath(); ctx.arc(0.6 * GR, s * 0.36 * GR, 2.2, 0, TAU); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0.82 * GR, 0, 0.12 * GR, 0.42 * GR, 0, -1.3, 1.3); // Maulspalt
    ctx.lineWidth = 2.5; ctx.strokeStyle = v.dark; ctx.stroke();
    miniFlash(ctx, e, 0.98 * GR, 0.9 * GR, v.belly);
    ctx.restore();
    miniStun(ctx, e, x, y, GR);
  }

  // Morbarg, der Schimmelfürst (T4 B2b, Vorlage Ausgaben/turm-t4/vorlage-morbarg-chatgpt.webp, Steckbrief B7): von oben ein riesiger runder,
  // getupfter Pilzhut; vier Klauenfüße schauen unter dem Rand hervor, zwei Arme mit Pilzfingern seitlich, Augen unter dem Hutrand vorn (+x).
  // Tupfen glimmen bei Aufladung (bk.glow, Zusatz-Ansage). P2: Risse mit kleinen, matten Austrieben (keine Reife-Uhr – die haben nur die
  // Ableger am Boden). P3: Hut aufgeplatzt, Lamellen sichtbar – sie leuchten nur im Schadensfenster (bk.winT). Sporen um ihn: nur blasse Deko.
  const MBR = 64;
  const MB_SPROUTS = [0.65, -0.65, 2.0, -2.0, 2.85, -2.85]; // P2: Austriebe am Rand (frei von Augen und Armen)
  // Hutumriss: rund, in P3 sechs Lappen mit Kerben (Umriss je Phase unterscheidbar, art-director)
  function capPath(ctx, phase) {
    ctx.beginPath();
    if (phase < 2) { ctx.arc(0, 0, MBR, 0, TAU); return; }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ctx.arc(0, 0, MBR * 1.12, a - 0.42, a + 0.42);
      ctx.lineTo(Math.cos(a + TAU / 12) * MBR * 0.87, Math.sin(a + TAU / 12) * MBR * 0.87);
    }
    ctx.closePath();
  }
  function drawMorbarg(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const phase = bk ? bk.phase : 0, glow = bk ? bk.glow || 0 : 0, z = bk ? bk.z || 0 : 0, win = bk && bk.winT > 0;
    const calm = G.roomPainter && G.roomPainter.calm;
    bigFrame(ctx, e, x, y, MBR, v.gillGlow);
    ctx.save();
    ctx.translate(x, y - 10 * z);
    ctx.rotate(e.facing);
    ctx.scale(1 + 0.12 * z, 1 + 0.12 * z);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const step = calm ? 0 : Math.sin(t * 4);
    // Klauenfüße (4, diagonal unter dem Hut hervor)
    for (let i = 0; i < 4; i++) {
      const a = (i < 2 ? 0.75 : 2.35) * (i % 2 ? -1 : 1), c = Math.cos(a), s = Math.sin(a), L = MBR * (1.08 + 0.04 * step * (i % 2 ? 1 : -1));
      ctx.beginPath();
      for (let k = -1; k <= 1; k++) { const b = a + k * 0.16; ctx.moveTo(c * MBR * 0.8, s * MBR * 0.8); ctx.lineTo(Math.cos(b) * L, Math.sin(b) * L); }
      ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = v.claw; ctx.stroke();
    }
    // Arme mit Pilzfingern (seitlich, leicht nach vorn)
    for (let sd = -1; sd <= 1; sd += 2) {
      const ax = 0.25 * MBR, ay = sd * 1.18 * MBR + sd * 2 * step;
      ctx.beginPath(); ctx.moveTo(0, sd * 0.7 * MBR); ctx.quadraticCurveTo(-0.05 * MBR, sd * 1.05 * MBR, ax, ay);
      ctx.lineWidth = 12; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = v.stem; ctx.stroke();
      ctx.fillStyle = v.finger; ctx.strokeStyle = v.dark; ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const fx = ax + (k - 1) * 8 + 10, fy = ay + sd * (4 + (k === 1 ? 6 : 2)); ctx.beginPath(); ctx.arc(fx, fy, 5.5, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
    if (phase === 1) { // P2: Austriebe ragen über den Rand
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const c = Math.cos(MB_SPROUTS[i]), s = Math.sin(MB_SPROUTS[i]); ctx.moveTo(c * MBR * 0.85, s * MBR * 0.85); ctx.lineTo(c * MBR * 1.1, s * MBR * 1.1); }
      ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = v.stem; ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const sx = Math.cos(MB_SPROUTS[i]) * MBR * 1.14, sy = Math.sin(MB_SPROUTS[i]) * MBR * 1.14; ctx.moveTo(sx + 9, sy); ctx.arc(sx, sy, 9, 0, TAU); }
      ctx.fillStyle = '#a8a070'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    }
    // Hut
    capPath(ctx, phase);
    ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.cap; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, MBR * 0.84, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = v.capDark; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
    if (phase >= 2) { // P3: aufgeplatzt – Riss in der Mitte, darunter Lamellen (leuchten nur im Fenster)
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) { const a = (i / 12) * TAU, rr = MBR * (i % 2 ? 0.62 : 0.72); if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fillStyle = v.crack; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * MBR * 0.6, Math.sin(a) * MBR * 0.6); }
      ctx.lineWidth = 2; ctx.strokeStyle = win ? v.gillGlow : v.gill; ctx.globalAlpha = win ? 0.75 + 0.25 * Math.sin(t * 8) : 0.55; ctx.stroke(); ctx.globalAlpha = 1;
    }
    // Tupfen (glimmen bei Aufladung)
    ctx.fillStyle = v.dots;
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = i * 2.3 + 0.4, d = MBR * (i < 3 ? 0.3 : phase >= 2 ? 0.86 : 0.66), r = i < 3 ? 7 : 5 + (i % 3);
      if (phase >= 2 && d < MBR * 0.62) continue; // innen ist der Hut offen
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d; ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, TAU);
    }
    ctx.fill();
    if (glow > 0.05) { ctx.globalAlpha = 0.5 * glow; ctx.fillStyle = v.gillGlow; ctx.fill(); ctx.globalAlpha = 1; }
    if (phase >= 1) { // P2: Risse mit kleinen matten Austrieben
      ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; ctx.moveTo(Math.cos(a) * MBR * 0.35, Math.sin(a) * MBR * 0.35); ctx.lineTo(Math.cos(a + 0.15) * MBR * 0.7, Math.sin(a + 0.15) * MBR * 0.7); ctx.lineTo(Math.cos(a + 0.05) * MBR * 0.95, Math.sin(a + 0.05) * MBR * 0.95); }
      ctx.lineWidth = 3; ctx.strokeStyle = v.crack; ctx.stroke();
      ctx.fillStyle = v.sprout; ctx.globalAlpha = 0.8; ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.62, sx = Math.cos(a) * MBR * 0.72, sy = Math.sin(a) * MBR * 0.72; ctx.moveTo(sx + 4, sy); ctx.arc(sx, sy, 4, 0, TAU); }
      ctx.fill(); ctx.globalAlpha = 1;
    }
    capPath(ctx, phase); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke(); // helle Kontur gegen den grünlichen Boden
    // Augen unter dem Hutrand vorn
    for (let sd = -1; sd <= 1; sd += 2) {
      ctx.beginPath(); ctx.ellipse(MBR * 0.93, sd * 0.24 * MBR, 6, 8, 0, 0, TAU);
      ctx.fillStyle = v.eyes; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.fillStyle = v.dark; ctx.beginPath(); ctx.arc(MBR * 0.96, sd * 0.24 * MBR, 2.4, 0, TAU); ctx.fill();
    }
    if (e.flash > 0.02) { ctx.fillStyle = v.eyes; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.4; capPath(ctx, phase); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    if (phase >= 2 && !calm) { // P3: schwebende Sporen, nur Deko (blass, klein)
      ctx.fillStyle = v.rim; ctx.globalAlpha = 0.22; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = t * 0.4 + i * 1.05, d = MBR * (1.3 + 0.15 * Math.sin(t + i)); const sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d; ctx.moveTo(sx + 3, sy); ctx.arc(sx, sy, 3, 0, TAU); }
      ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  // Umbrakhal, der Nachthetzer (T4 C1, Vorlage Ausgaben/turm-t4/vorlage-umbrakhal-chatgpt.webp, Steckbrief B5): dreiköpfiger Hund von oben,
  // +x = Blickrichtung. Durchgehende mondblaue Außenkontur, Augen immer hell. Phasen am Umriss: P1 glatte Rückenplatten, P2 Stachelkamm,
  // P3 lange Stacheln + Schattenrauch (blasse Deko, liegt unter den Warnflächen-Rändern, nie Orange). Im Licht (bk.inLight) hellere Kontur.
  const UR = 56;
  const U_HEAD = [[0.92, -0.62, -0.32], [0.92, 0.62, 0.32], [1.12, 0, 0]]; // Kopf: x, y (× UR), Drehung – Mitte zuletzt (liegt oben)
  function umbraHead(ctx, v, s, rim, bright) { // ein Hundekopf, Ursprung am Hals, +x = Schnauze
    ctx.beginPath();
    ctx.moveTo(-0.3 * s, -0.3 * s); ctx.lineTo(-0.42 * s, -0.62 * s); ctx.lineTo(0.02 * s, -0.4 * s); // Ohr
    ctx.quadraticCurveTo(0.4 * s, -0.34 * s, 0.86 * s, -0.12 * s); ctx.lineTo(0.98 * s, 0); ctx.lineTo(0.86 * s, 0.12 * s);
    ctx.quadraticCurveTo(0.4 * s, 0.34 * s, 0.02 * s, 0.4 * s); ctx.lineTo(-0.42 * s, 0.62 * s); ctx.lineTo(-0.3 * s, 0.3 * s);
    ctx.closePath();
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.plate || v.body; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = rim; ctx.stroke();
    for (let q = -1; q <= 1; q += 2) { // Augen: schmale Schlitze
      ctx.beginPath(); ctx.moveTo(0.18 * s, q * 0.3 * s); ctx.lineTo(0.5 * s, q * 0.12 * s); ctx.lineTo(0.22 * s, q * 0.12 * s); ctx.closePath();
      ctx.fillStyle = v.eyes; ctx.fill();
      if (bright) { ctx.lineWidth = 1.5; ctx.strokeStyle = v.eyeCore; ctx.stroke(); }
    }
  }
  function drawUmbrakhal(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const phase = bk ? bk.phase : 0, glow = bk ? bk.glow || 0 : 0, z = bk ? bk.z || 0 : 0;
    const calm = G.roomPainter && G.roomPainter.calm;
    const rim = bk && bk.inLight ? v.spikeCore : v.rim;
    bigFrame(ctx, e, x, y, UR * 1.15, v.spikeCore);
    ctx.save();
    ctx.translate(x, y - 12 * z);
    ctx.rotate(e.facing);
    ctx.scale(1 + 0.14 * z, 1 + 0.14 * z);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const step = calm ? 0 : Math.sin(t * 6), sw = calm ? 0 : Math.sin(t * 2) * 0.18;
    if (phase >= 2) { // Schattenrauch hinten und seitlich
      ctx.strokeStyle = v.smoke; ctx.lineWidth = 20; ctx.globalAlpha = 0.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const sd = i % 2 ? 1 : -1, bx = (0.1 - 0.5 * (i >> 1)) * UR, w = calm ? 0 : Math.sin(t * 1.7 + i) * 0.16 * UR;
        ctx.moveTo(bx, sd * 0.7 * UR); ctx.bezierCurveTo(bx - 0.5 * UR, sd * 1.5 * UR + w, bx + 0.1 * UR, sd * 1.7 * UR - w, bx - 0.7 * UR, sd * 1.95 * UR + w);
      }
      ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = v.smokeCore; ctx.stroke(); ctx.globalAlpha = 1; // heller Kern
    }
    // Schwanz (Stachelschwanz, schwingt)
    const TX = -2.35 * UR, TY = sw * 2.2 * UR + 0.35 * UR;
    ctx.beginPath(); ctx.moveTo(-0.8 * UR, 0); ctx.quadraticCurveTo(-1.6 * UR, sw * UR - 0.35 * UR, TX, TY);
    ctx.lineWidth = 20; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = rim; ctx.stroke(); ctx.lineWidth = 11; ctx.strokeStyle = v.body; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(TX + 10, TY - 11); ctx.lineTo(TX - 24, TY + 8); ctx.lineTo(TX + 6, TY + 12); ctx.closePath();
    ctx.fillStyle = v.spike; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    // Pfoten (4) mit Krallen
    for (let i = 0; i < 4; i++) {
      const sd = i % 2 ? 1 : -1, fx = (i < 2 ? 0.62 : -0.75) * UR + step * (i === 0 || i === 3 ? 5 : -5), fy = sd * (i < 2 ? 1.12 : 0.98) * UR;
      ctx.beginPath(); ctx.moveTo((i < 2 ? 0.3 : -0.6) * UR, sd * 0.5 * UR); ctx.lineTo(fx, fy);
      ctx.lineWidth = 24; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 19; ctx.strokeStyle = rim; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = v.body; ctx.stroke();
      ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(fx + 5, fy + k * 6); ctx.lineTo(fx + 17, fy + k * 7); }
      ctx.lineWidth = 3.5; ctx.strokeStyle = v.claw; ctx.stroke();
    }
    // Rumpf
    ctx.beginPath(); ctx.moveTo(0.85 * UR, -0.62 * UR); ctx.quadraticCurveTo(0.1 * UR, -0.92 * UR, -0.7 * UR, -0.6 * UR); ctx.quadraticCurveTo(-1.25 * UR, 0, -0.7 * UR, 0.6 * UR); ctx.quadraticCurveTo(0.1 * UR, 0.92 * UR, 0.85 * UR, 0.62 * UR); ctx.closePath();
    ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = rim; ctx.stroke();
    // Rückenplatten (P1 Winkel) bzw. Stachelkamm (P2/P3)
    ctx.beginPath();
    for (let i = 0; i < 4; i++) { const bx = (0.45 - 0.38 * i) * UR, h = (0.42 - 0.05 * i) * UR; ctx.moveTo(bx - 0.18 * UR, -h); ctx.lineTo(bx + 0.1 * UR, 0); ctx.lineTo(bx - 0.18 * UR, h); }
    ctx.lineWidth = 6; ctx.strokeStyle = v.plate; ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.spike; ctx.stroke();
    if (phase >= 1) {
      const L = phase >= 2 ? 1.45 : 1.0; // Seitenstacheln ragen über den Rumpf (Umriss je Phase, art-director)
      for (let i = 0; i < 9; i++) {
        const row = i % 3 - 1, col = Math.floor(i / 3), bx = (0.3 - 0.45 * col) * UR, by = row * 0.42 * UR, a = Math.PI - row * 1.15, l = L * (row ? 0.95 : 1.05) * UR, c = Math.cos(a), s = Math.sin(a), wd = 0.13 * UR;
        ctx.beginPath(); ctx.moveTo(bx - s * wd, by + c * wd); ctx.lineTo(bx + c * l, by + s * l); ctx.lineTo(bx + s * wd, by - c * wd); ctx.closePath();
        ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.spike; ctx.fill();
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + c * l * 0.92, by + s * l * 0.92); ctx.lineWidth = 1.6; ctx.strokeStyle = v.spikeCore; ctx.stroke();
      }
    }
    // drei Köpfe
    for (let i = 0; i < 3; i++) {
      const h = U_HEAD[i];
      ctx.save(); ctx.translate(h[0] * UR, h[1] * UR); ctx.rotate(h[2] + (calm ? 0 : Math.sin(t * 2.4 + i * 2) * 0.06));
      umbraHead(ctx, v, UR * (i === 2 ? 0.86 : 0.74), rim, phase >= 2 || glow > 0.05);
      ctx.restore();
    }
    if (glow > 0.05) { // Aufladung im Maul (mondblau, Zusatz-Ansage)
      ctx.globalAlpha = 0.7 * glow; ctx.fillStyle = v.spikeCore; ctx.beginPath(); ctx.arc(2.0 * UR, 0, 5 + 7 * glow, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (e.flash > 0.02) { ctx.fillStyle = v.eyes; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.35; ctx.beginPath(); ctx.ellipse(0, 0, 1.0 * UR, 0.75 * UR, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // Scheinbild (60 %): ein Kopf, matte Augen, weicher Rand – kein Lebensbalken (enemyVisuals ruft shapes.umbraEcho)
  function drawUmbraEcho(ctx, r, t, v) {
    const s = r * 1.15;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.globalAlpha *= 0.85;
    ctx.beginPath(); ctx.moveTo(0.5 * r, -0.55 * r); ctx.quadraticCurveTo(-0.9 * r, -0.9 * r, -1.9 * r, Math.sin(t * 3) * 0.3 * r); ctx.quadraticCurveTo(-0.9 * r, 0.9 * r, 0.5 * r, 0.55 * r); ctx.closePath();
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(143, 160, 200, 0.35)'; ctx.stroke();
    ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.translate(0.55 * r, 0);
    umbraHead(ctx, v, s, v.rim, false);
    ctx.restore();
  }

  // Solvarael, der gefallene Erzengel (T4 C2, Vorlage Ausgaben/turm-t4/vorlage-solvarael-chatgpt.webp, Steckbrief B8): Engel von oben,
  // +x = Blickrichtung. Kräftige dunkle Kontur gegen den hellen Marmor. Phasen am Umriss: P1/P2 drei Flügelpaare, im Kokon (bk.cocoon 2)
  // geschlossene Federhülle ohne Schwert, P3 zwei zerrissene aschgraue Paare. Flügel sind Optik, Trefferfläche bleibt r 60.
  const SVR = 60;
  const S_WING = [[0.95, 1.75], [1.65, 2.05], [2.4, 1.65]]; // Paar: Winkel zur Blickrichtung, Länge (× SVR)
  // ein Flügel ab der Mitte: gebogener Flügelarm, daran 7 lange, runde Federn, nach außen länger; sd = Seite, torn = Federn fehlen
  function solWing(ctx, v, a, L, sd, torn, f1, f2) {
    const n = 7;
    ctx.save(); ctx.rotate(a * sd); ctx.scale(1, sd);
    for (let pass = 0; pass < 2; pass++) { // erst dunkle Kontur aller Federn, dann Füllung (Fächer wirkt als ein Flügel)
      for (let i = 0; i < n; i++) {
        if (torn && (i === 2 || i === 5)) continue;
        const q = 0.24 + (0.72 * i) / (n - 1), bx = q * L, by = -0.3 * SVR * Math.sin(q * Math.PI) - 0.02 * SVR, g = 1.5 - 1.28 * q, len = SVR * (0.6 + 0.5 * q) * (torn && i % 2 ? 0.5 : 1), c = Math.cos(g), s = Math.sin(g), wd = 0.17 * SVR;
        const tx = bx + c * len, ty = by + s * len;
        ctx.beginPath(); ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + c * len * 0.55 + s * wd * 1.5, by + s * len * 0.55 - c * wd * 1.5, tx, ty);
        ctx.quadraticCurveTo(bx + c * len * 0.55 - s * wd * 1.5, by + s * len * 0.55 + c * wd * 1.5, bx, by); ctx.closePath();
        if (pass === 0) { ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke(); } else {
          ctx.fillStyle = f1; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = v.dark; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + c * len * 0.8, by + s * len * 0.8); ctx.lineWidth = 1.6; ctx.strokeStyle = f2; ctx.stroke();
        }
      }
    }
    ctx.beginPath(); ctx.moveTo(0.2 * SVR, 0); ctx.quadraticCurveTo(0.55 * L, -0.62 * SVR, L, -0.04 * SVR); // Flügelarm
    ctx.lineWidth = 15; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = f1; ctx.stroke(); ctx.lineWidth = 1.6; ctx.strokeStyle = v.gold; ctx.stroke();
    ctx.restore();
  }
  function drawSolvarael(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const phase = bk ? bk.phase : 0, glow = bk ? bk.glow || 0 : 0, z = bk ? bk.z || 0 : 0, shell = bk && (bk.cocoon === 1 || bk.cocoon === 2);
    const calm = G.roomPainter && G.roomPainter.calm, flap = calm ? 0 : Math.sin(t * 2.2) * 0.07;
    bigFrame(ctx, e, x, y, SVR * 1.1, v.core);
    ctx.save();
    ctx.translate(x, y - 30 * z);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (shell) { // Federkokon: geschlossen, ohne Blickrichtung
      ctx.scale(1 + flap * 0.3, 1 + flap * 0.3);
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU - Math.PI / 2, r = SVR * (i % 2 ? 1.24 : 1.34); if (i) ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 1.08); else ctx.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 1.08); }
      ctx.closePath(); ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.cocoon; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.rim; ctx.stroke();
      for (let k = 0; k < 3; k++) { // Federlagen
        ctx.beginPath(); const q = 1 - k * 0.27;
        for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU + k * 0.16, r = SVR * q * (i % 2 ? 0.86 : 1.02); if (i) ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 1.08); else ctx.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 1.08); }
        ctx.closePath(); ctx.fillStyle = k % 2 ? v.cocoon : v.feather2; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.dark; ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.beginPath(); ctx.moveTo(0.05 * SVR, -1.28 * SVR); ctx.quadraticCurveTo(0.95 * SVR, 0, 0.05 * SVR, 1.28 * SVR); ctx.moveTo(-0.05 * SVR, -1.28 * SVR); ctx.quadraticCurveTo(-0.95 * SVR, 0, -0.05 * SVR, 1.28 * SVR); ctx.lineWidth = 3; ctx.strokeStyle = v.rim; ctx.stroke(); // angelegte Flügelkanten
      ctx.beginPath(); ctx.moveTo(0, -1.2 * SVR); ctx.lineTo(0, 1.2 * SVR); ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke(); // geschlossene Naht
      ctx.restore();
      return;
    }
    ctx.rotate(e.facing);
    ctx.scale(1 + 0.14 * z, 1 + 0.14 * z);
    const torn = phase >= 2;
    for (let i = torn ? 1 : 2; i >= 0; i--) for (let sd = -1; sd <= 1; sd += 2) solWing(ctx, v, S_WING[i][0] + flap * (i + 1), S_WING[i][1] * SVR, sd, torn, torn ? (i ? v.ash2 : v.ash) : i === 1 ? v.feather2 : v.feather, torn ? '#5a5a6c' : v.rim);
    // Schwert (rechte Hand, nach vorn)
    ctx.beginPath(); ctx.moveTo(0.45 * SVR, 0.5 * SVR); ctx.lineTo(0.62 * SVR, 0.38 * SVR); ctx.lineTo(1.75 * SVR, 0.42 * SVR); ctx.lineTo(1.95 * SVR, 0.52 * SVR); ctx.lineTo(1.75 * SVR, 0.62 * SVR); ctx.lineTo(0.62 * SVR, 0.64 * SVR); ctx.closePath();
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.blade; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = v.gold; ctx.beginPath(); ctx.moveTo(0.62 * SVR, 0.51 * SVR); ctx.lineTo(1.8 * SVR, 0.52 * SVR); ctx.stroke();
    // Körper: Federkrone + leuchtender Kern
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, r = SVR * (i % 2 ? 0.46 : 0.68); if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    if (torn) { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4; ctx.moveTo(Math.cos(a) * 0.2 * SVR, Math.sin(a) * 0.2 * SVR); ctx.lineTo(Math.cos(a + 0.2) * 0.42 * SVR, Math.sin(a + 0.2) * 0.42 * SVR); ctx.lineTo(Math.cos(a) * 0.9 * SVR, Math.sin(a) * 0.9 * SVR); } ctx.lineWidth = 4; ctx.strokeStyle = v.core; ctx.stroke(); } // Lichtrisse
    ctx.beginPath(); ctx.arc(0, 0, SVR * (0.24 + 0.08 * glow), 0, TAU); ctx.fillStyle = v.core; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    if (e.flash > 0.02) { ctx.fillStyle = v.core; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.45; ctx.beginPath(); ctx.arc(0, 0, SVR * 0.7, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // Lichtstele (Teilziel im Kokon): facettierter Kristallpfeiler von oben, pulsierender Kern
  function drawLightStele(ctx, r, t, v) {
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
    ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.lineWidth = 1.5; ctx.strokeStyle = v.accent; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * (0.42 + 0.06 * Math.sin(t * 5)), 0, TAU); ctx.fillStyle = v.core; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.restore();
  }

  // Nyxara, die Grabmotte (Mini-Boss B5, T4 C3): breite Dreiecksflügel mit Augenflecken, Federfühler; P2 Flügel zerfranst, Flecken leuchten
  const NYR = 36;
  function drawNyxara(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime, p2 = !!(bk && bk.phase >= 1), z = bk ? bk.z || 0 : 0;
    miniFrame(ctx, e, x, y, NYR, v.rim);
    ctx.save(); ctx.translate(x, y - 10 * z); ctx.rotate(e.facing); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const k = 0.92 + 0.1 * Math.sin(t * (e.state === 'charge' ? 16 : 6));
    for (let s = -1; s <= 1; s += 2) {
      ctx.save(); ctx.scale(1, s * k);
      ctx.beginPath(); ctx.moveTo(-0.1 * NYR, 0.2 * NYR); ctx.lineTo(-1.25 * NYR, 0.75 * NYR); ctx.lineTo(-0.75 * NYR, 1.25 * NYR); ctx.lineTo(-0.2 * NYR, 0.9 * NYR); ctx.closePath(); // Hinterflügel
      ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.wing2; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.45 * NYR, 0.1 * NYR); ctx.lineTo(0.75 * NYR, 1.75 * NYR);
      if (p2) { ctx.lineTo(0.4 * NYR, 1.45 * NYR); ctx.lineTo(0.2 * NYR, 1.6 * NYR); ctx.lineTo(0.0, 1.2 * NYR); ctx.lineTo(-0.3 * NYR, 1.35 * NYR); } else ctx.lineTo(-0.05 * NYR, 1.4 * NYR);
      ctx.lineTo(-0.6 * NYR, 0.75 * NYR); ctx.lineTo(-0.35 * NYR, 0.15 * NYR); ctx.closePath(); // Vorderflügel
      ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.wing; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.beginPath(); ctx.arc(0.12 * NYR, 0.85 * NYR, 0.27 * NYR, 0, TAU); ctx.fillStyle = v.spotDark; ctx.fill(); // Augenfleck
      ctx.beginPath(); ctx.arc(0.14 * NYR, 0.85 * NYR, (p2 ? 0.18 + 0.03 * Math.sin(t * 6) : 0.12) * NYR, 0, TAU); ctx.fillStyle = v.spot; ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(0.75 * NYR, s * 0.12 * NYR); ctx.quadraticCurveTo(1.15 * NYR, s * 0.2 * NYR, 1.35 * NYR, s * 0.62 * NYR); // Federfühler
      for (let i = 1; i <= 4; i++) { const q = i / 5, fx = (0.75 + 0.6 * q) * NYR, fy = s * (0.12 + 0.5 * q * q) * NYR; ctx.moveTo(fx, fy); ctx.lineTo(fx + 5, fy - s * 6); }
      ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    }
    ctx.beginPath(); ellipse(ctx, -0.05 * NYR, 0, 0.85 * NYR, 0.27 * NYR); ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 4; i++) { const bx = (-0.65 + i * 0.25) * NYR; ctx.moveTo(bx, -0.18 * NYR); ctx.lineTo(bx, 0.18 * NYR); } ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.fillStyle = v.eyes; ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(0.68 * NYR + 4, s * 0.15 * NYR); ctx.arc(0.68 * NYR, s * 0.15 * NYR, 4, 0, TAU); } ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
    miniFlash(ctx, e, 0.9 * NYR, 0.6 * NYR, v.spot);
    ctx.restore();
    miniStun(ctx, e, x, y, NYR);
  }

  // Aurivar, der Tempellöwe (Mini-Boss B8, T4 C3): Zackenmähne, vier Pranken, Schweifquaste; P2 Mähne gesträubt mit violettem Kern
  const AUR = 38;
  function drawAurivar(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime, p2 = !!(bk && bk.phase >= 1), run = e.state === 'charge', z = bk ? bk.z || 0 : 0;
    miniFrame(ctx, e, x, y, AUR, v.rim);
    ctx.save(); ctx.translate(x, y - 10 * z); ctx.rotate(e.facing); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const step = Math.sin(t * (run ? 14 : 4)), sw = Math.sin(t * 2.4) * 0.5;
    ctx.beginPath(); ctx.moveTo(-0.85 * AUR, 0); ctx.quadraticCurveTo(-1.35 * AUR, sw * 0.4 * AUR, -1.7 * AUR, sw * AUR); // Schweif + Quaste
    ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = v.body2; ctx.stroke();
    ctx.beginPath(); ctx.arc(-1.75 * AUR, sw * AUR, 0.18 * AUR, 0, TAU); ctx.fillStyle = v.mane; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.dark; ctx.stroke();
    for (let i = 0; i < 4; i++) { // Pranken mit Krallen
      const s = i % 2 ? 1 : -1, fx = (i < 2 ? 0.75 : -0.65) * AUR + (i === 0 || i === 3 ? step : -step) * 4, fy = s * (i < 2 ? 0.85 : 0.72) * AUR;
      ctx.beginPath(); ctx.arc(fx, fy, 0.25 * AUR, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body2; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.beginPath(); for (let c = -1; c <= 1; c++) { ctx.moveTo(fx + 0.18 * AUR, fy + c * 5); ctx.lineTo(fx + 0.36 * AUR, fy + c * 5.5); } ctx.lineWidth = 2.6; ctx.strokeStyle = v.claw; ctx.stroke();
    }
    ctx.beginPath(); ellipse(ctx, -0.25 * AUR, 0, 0.88 * AUR, 0.58 * AUR); ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    const spikes = 14, R1 = (p2 ? 1.02 : 0.8) * AUR, R0 = 0.55 * AUR; // Mähne
    ctx.beginPath(); for (let i = 0; i < spikes * 2; i++) { const a = (i / (spikes * 2)) * TAU, r = i % 2 ? R0 : R1 * (0.94 + 0.06 * Math.sin(t * 3 + i)); ctx.lineTo(0.5 * AUR + Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.mane; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = v.mane2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0.5 * AUR, 0, 0.5 * AUR, 0, TAU); ctx.fillStyle = p2 ? v.accent : v.mane2; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.25 * AUR, -0.33 * AUR); ctx.quadraticCurveTo(0.95 * AUR, -0.36 * AUR, 1.16 * AUR, 0); ctx.quadraticCurveTo(0.95 * AUR, 0.36 * AUR, 0.25 * AUR, 0.33 * AUR); ctx.closePath(); // Kopf
    ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body2; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.fillStyle = v.eyes; ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(0.78 * AUR + 3.4, s * 0.17 * AUR); ctx.arc(0.78 * AUR, s * 0.17 * AUR, 3.4, 0, TAU); } ctx.fill();
    ctx.beginPath(); ctx.arc(1.1 * AUR, 0, 3, 0, TAU); ctx.fillStyle = v.dark; ctx.fill();
    miniFlash(ctx, e, 1.0 * AUR, 0.7 * AUR, v.mane);
    ctx.restore();
    miniStun(ctx, e, x, y, AUR);
  }

  // Ferrumgor, der Maschinenkoloss (T4 D1, Vorlage Ausgaben/turm-t4/vorlage-ferrumgor-chatgpt.webp, Steckbrief B9): genieteter Kastenrumpf
  // von oben, +x = Blickrichtung (Keil-Visier vorn). Phasen am Umriss: P1 breite Schultern mit Stachelfaust und Kolbenarm, P2 ohne Arme
  // (Schulterplatten aufgeklappt, Kabel), P3 ohne Platten, Kern frei mit Dampf (blasse Deko). Kern leuchtet voll nur im Fenster (bk.winT).
  const FER = 80;
  function ferBox(ctx, v, x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke(); }
  function ferArm(ctx, v, s, sd) { // Unterarm mit Faust (Ursprung = Ellbogen, +x nach vorn); sd −1 = Stachelfaust, +1 = Kolbenarm
    ferBox(ctx, v, -0.1 * s, -0.19 * s, 0.5 * s, 0.38 * s, 6, v.body2);
    ctx.fillStyle = v.accent; ctx.fillRect(0.02 * s, -0.19 * s, 0.09 * s, 0.38 * s);
    if (sd < 0) {
      ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5; ctx.moveTo(0.55 * s + Math.cos(a - 0.17) * 0.26 * s, Math.sin(a - 0.17) * 0.26 * s); ctx.lineTo(0.55 * s + Math.cos(a) * 0.46 * s, Math.sin(a) * 0.46 * s); ctx.lineTo(0.55 * s + Math.cos(a + 0.17) * 0.26 * s, Math.sin(a + 0.17) * 0.26 * s); }
      ctx.lineWidth = 4; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.accent; ctx.fill();
      ctx.beginPath(); ctx.arc(0.55 * s, 0, 0.29 * s, 0, TAU); ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    } else {
      ferBox(ctx, v, 0.36 * s, -0.27 * s, 0.4 * s, 0.54 * s, 8, v.body);
      ctx.fillStyle = v.accent; ctx.fillRect(0.44 * s, -0.27 * s, 0.08 * s, 0.54 * s); ctx.fillRect(0.64 * s, -0.27 * s, 0.08 * s, 0.54 * s);
    }
  }
  function drawFerrumgor(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const phase = bk ? bk.phase : 0, glow = bk ? bk.glow || 0 : 0, z = bk ? bk.z || 0 : 0, win = bk && bk.winT > 0;
    const calm = G.roomPainter && G.roomPainter.calm;
    bigFrame(ctx, e, x, y, FER, v.core);
    ctx.save(); ctx.translate(x, y - 14 * z); ctx.rotate(e.facing); ctx.scale(1 + 0.14 * z, 1 + 0.14 * z);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (phase >= 2) { // zwei Dampffahnen seitlich nach hinten: eigener Umriss in P3 (blass, Deko)
      ctx.fillStyle = v.steam;
      for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; i < 5; i++) { const w = calm ? 0 : Math.sin(t * 2 + i * 0.9) * 0.06 * FER; ctx.globalAlpha = 0.46 - 0.06 * i; ctx.beginPath(); ctx.arc((-0.15 - 0.3 * i) * FER, sd * ((0.85 + 0.2 * i) * FER + w), (0.2 + 0.055 * i) * FER, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (phase >= 2 && !calm) { // aufsteigende Wölkchen
      ctx.fillStyle = v.steam;
      for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1, q = (t * 0.5 + i * 0.125) % 1; ctx.globalAlpha = 0.3 * (1 - q); ctx.beginPath(); ctx.arc((-0.2 - 0.3 * q) * FER, sd * (0.8 + 0.8 * q) * FER, (8 + 16 * q), 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    for (let sd = -1; sd <= 1; sd += 2) {
      if (phase === 0) { // Schulter + Arm
        ctx.save(); ctx.translate(0.2 * FER, sd * 1.12 * FER); ctx.rotate(-sd * 0.12 * (1 + glow)); ferArm(ctx, v, FER * 0.95, sd); ctx.restore();
        ferBox(ctx, v, -0.42 * FER, sd > 0 ? 0.68 * FER : -1.36 * FER, 0.78 * FER, 0.68 * FER, 10, v.body);
        ctx.fillStyle = v.accent; ctx.fillRect(-0.42 * FER, sd * 1.24 * FER - 5, 0.78 * FER, 10);
      } else { // Kabel; P2 zusätzlich aufgeklappte Platte
        ctx.beginPath(); for (let i = 0; i < 3; i++) { const bx = (0.25 - 0.3 * i) * FER, w = calm ? 0 : Math.sin(t * 3 + i * 2) * 6; ctx.moveTo(bx, sd * 0.6 * FER); ctx.quadraticCurveTo(bx + 14, sd * 1.05 * FER, bx - 6 + w, sd * 1.32 * FER); }
        ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = v.body; ctx.stroke();
        ctx.fillStyle = v.core; for (let i = 0; i < 3; i++) { const bx = (0.25 - 0.3 * i) * FER, w = calm ? 0 : Math.sin(t * 3 + i * 2) * 6; ctx.beginPath(); ctx.arc(bx - 6 + w, sd * 1.32 * FER, 4, 0, TAU); ctx.fill(); }
        if (phase === 1) { ctx.save(); ctx.translate(-0.05 * FER, sd * 0.78 * FER); ctx.rotate(sd * 0.32); ferBox(ctx, v, -0.36 * FER, -0.2 * FER, 0.72 * FER, 0.4 * FER, 8, v.body); ctx.fillStyle = v.accent; ctx.fillRect(-0.36 * FER, -4, 0.72 * FER, 8); ctx.restore(); }
      }
    }
    // Rumpf + Kühlrippen
    ferBox(ctx, v, -0.86 * FER, -0.62 * FER, 1.42 * FER, 1.24 * FER, 14, phase >= 2 ? v.body2 : v.body);
    ferBox(ctx, v, -1.02 * FER, -0.36 * FER, 0.24 * FER, 0.72 * FER, 6, v.body2);
    ctx.fillStyle = v.accent; ctx.fillRect(0.34 * FER, -0.58 * FER, 0.12 * FER, 1.16 * FER);
    for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((-0.72 + i * 0.3) * FER, sd * 0.51 * FER, 3, 0, TAU); ctx.fillStyle = v.rim; ctx.fill(); } // Nieten
    const cw = phase >= 2 ? 0.86 : 0.66, ch = phase >= 2 ? 0.8 : phase >= 1 ? 0.52 : 0.4; // Kern: wächst je Phase
    ctx.beginPath(); ctx.roundRect(-0.66 * FER, -ch / 2 * FER, cw * FER, ch * FER, 8); ctx.fillStyle = v.dark; ctx.fill();
    const lit = win ? 0.85 + 0.15 * Math.sin(t * 10) : phase >= 2 ? 0.5 : phase >= 1 ? 0.35 : 0.12;
    for (let i = 0; i < 4; i++) { const by = (-ch / 2 + ch * (i + 0.5) / 4) * FER; ctx.beginPath(); ctx.roundRect(-0.61 * FER, by - ch * FER * 0.085, (cw - 0.1) * FER, ch * FER * 0.17, 4); ctx.fillStyle = v.coreDark; ctx.fill(); ctx.globalAlpha = Math.max(lit, glow * 0.6); ctx.fillStyle = v.core; ctx.fill(); ctx.globalAlpha = 1; }
    // Kopf: Keil mit Visier
    ctx.beginPath(); ctx.moveTo(0.5 * FER, -0.36 * FER); ctx.lineTo(0.86 * FER, -0.3 * FER); ctx.lineTo(1.24 * FER, 0); ctx.lineTo(0.86 * FER, 0.3 * FER); ctx.lineTo(0.5 * FER, 0.36 * FER); ctx.closePath();
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.84 * FER, -0.23 * FER); ctx.lineTo(1.09 * FER, 0); ctx.lineTo(0.84 * FER, 0.23 * FER); ctx.lineWidth = 7; ctx.strokeStyle = v.eyes; ctx.stroke();
    if (e.flash > 0.02) { ctx.fillStyle = v.core; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.35; ctx.beginPath(); ctx.roundRect(-0.86 * FER, -0.62 * FER, 1.42 * FER, 1.24 * FER, 14); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // Abgetrennter Arm (Teilziel): gleicher Unterarm wie am Rumpf, mit abgerissenen Kabeln
  function drawFerrumArm(ctx, r, t, v) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.translate(-0.55 * r, 0);
    ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(-0.1 * r, i * 0.2 * r); ctx.quadraticCurveTo(-0.5 * r, i * 0.45 * r + Math.sin(t * 4 + i) * 4, -0.75 * r, i * 0.35 * r); }
    ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = v.core; ctx.stroke();
    ferArm(ctx, v, r * 2.0, -1);
    ctx.restore();
  }

  // Tickwerk, der Unruhkäfer (Mini-Boss B9, T4 D2): ovaler Messingpanzer, Aufziehschlüssel am Heck, sechs Beine; P2 Panzer offen, Unruh schwingt
  const TKR = 34;
  function drawTickwerk(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime, p2 = !!(bk && bk.phase >= 1), run = e.state === 'charge', z = bk ? bk.z || 0 : 0, S = TKR;
    miniFrame(ctx, e, x, y, S, v.rim);
    ctx.save(); ctx.translate(x, y - 10 * z); ctx.rotate(e.facing); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const step = Math.sin(t * (run ? 20 : 7)) * 0.12;
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, bx = (0.5 - 0.5 * (i >> 1)) * S, k = (i % 4 < 2 ? step : -step) * S; ctx.moveTo(bx, s * 0.5 * S); ctx.lineTo(bx + 0.1 * S + k, s * 1.0 * S); ctx.lineTo(bx - 0.12 * S + k, s * 1.32 * S); }
    ctx.lineWidth = 8; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 4.5; ctx.strokeStyle = v.steel; ctx.stroke();
    ctx.save(); ctx.translate(-1.02 * S, 0); ctx.scale(1, Math.cos(t * (p2 ? 5 : 2.4))); // Aufziehschlüssel (dreht sich um die Längsachse)
    ctx.beginPath(); ctx.moveTo(0.1 * S, 0); ctx.lineTo(-0.3 * S, 0); ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = v.steel; ctx.stroke();
    ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(-0.45 * S + 0.24 * S, s * 0.32 * S); ctx.arc(-0.45 * S, s * 0.32 * S, 0.24 * S, 0, TAU); } ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = v.steel; ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ellipse(ctx, -0.08 * S, 0, 1.0 * S, 0.74 * S); ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = p2 ? v.dark : v.body; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.rim; ctx.stroke();
    if (p2) { // offene Flügeldecken, darunter die schwingende Unruh
      for (let s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.moveTo(0.6 * S, s * 0.28 * S); ctx.quadraticCurveTo(0.2 * S, s * 1.25 * S, -1.15 * S, s * 1.12 * S); ctx.quadraticCurveTo(-0.7 * S, s * 0.5 * S, 0.6 * S, s * 0.28 * S); ctx.closePath(); ctx.lineWidth = 4.5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.rim; ctx.stroke(); }
      ctx.save(); ctx.translate(-0.2 * S, 0); ctx.rotate(Math.sin(t * 9) * 1.1);
      ctx.beginPath(); ctx.arc(0, 0, 0.36 * S, 0, TAU); ctx.moveTo(-0.36 * S, 0); ctx.lineTo(0.36 * S, 0); ctx.moveTo(0, -0.36 * S); ctx.lineTo(0, 0.36 * S); ctx.lineWidth = 3.5; ctx.strokeStyle = v.core; ctx.stroke(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.moveTo(0.65 * S, 0); ctx.lineTo(-1.05 * S, 0); ctx.lineWidth = 3; ctx.strokeStyle = v.dark; ctx.stroke();
      ctx.beginPath(); for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) { const bx = (0.3 - 0.4 * i) * S, by = s * 0.4 * S; ctx.moveTo(bx + 3, by); ctx.arc(bx, by, 3, 0, TAU); } ctx.fillStyle = v.body2; ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0.85 * S, 0, 0.36 * S, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body2; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(1.12 * S, s * 0.2 * S); ctx.quadraticCurveTo(1.55 * S, s * 0.42 * S, 1.6 * S, s * 0.08 * S); } ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 3.6; ctx.strokeStyle = v.steel; ctx.stroke(); // Zangen
    ctx.fillStyle = v.eyes; ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(0.98 * S + 3.6, s * 0.17 * S); ctx.arc(0.98 * S, s * 0.17 * S, 3.6, 0, TAU); } ctx.fill();
    miniFlash(ctx, e, 1.0 * S, 0.74 * S, v.rim);
    ctx.restore();
    miniStun(ctx, e, x, y, S);
  }

  // Ysgrul, der Rissrochen (Mini-Boss B10, T4 D2): breite Rautenflügel, langer Stachelschwanz; P2 leuchtende Risse und Stachelkranz am Flügelrand
  const YSR = 36;
  function drawYsgrul(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime, p2 = !!(bk && bk.phase >= 1), z = bk ? bk.z || 0 : 0, S = YSR;
    miniFrame(ctx, e, x, y, S, v.rim);
    ctx.save(); ctx.translate(x, y - 10 * z); ctx.rotate(e.facing); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const f = Math.sin(t * (e.state === 'charge' ? 12 : 3.5)) * 0.1, sw = Math.sin(t * 2.6) * 0.35;
    ctx.beginPath(); ctx.moveTo(-0.7 * S, 0); ctx.quadraticCurveTo(-1.6 * S, sw * 0.6 * S, -2.4 * S, sw * S); ctx.lineWidth = 9; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = v.body2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2.75 * S, sw * 1.15 * S); ctx.lineTo(-2.3 * S, sw * S - 7); ctx.lineTo(-2.3 * S, sw * S + 7); ctx.closePath(); ctx.fillStyle = v.core; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = v.dark; ctx.stroke();
    if (p2) { ctx.beginPath(); for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 4; i++) { const q = 0.2 + i * 0.22, bx = (0.95 - 1.0 * q) * S, by = s * (0.15 + 1.45 * q) * S; ctx.moveTo(bx - 4, by); ctx.lineTo(bx + 0.42 * S, by + s * 0.12 * S); ctx.lineTo(bx - 2, by + s * 9); } ctx.closePath(); ctx.fillStyle = v.core; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = v.dark; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(1.1 * S, 0); ctx.quadraticCurveTo(0.8 * S, -0.55 * S, (0.05 + f) * S, -1.75 * S); ctx.quadraticCurveTo(-0.35 * S, -0.8 * S, -0.85 * S, 0); ctx.quadraticCurveTo(-0.35 * S, 0.8 * S, (0.05 + f) * S, 1.75 * S); ctx.quadraticCurveTo(0.8 * S, 0.55 * S, 1.1 * S, 0); ctx.closePath();
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = v.rim; ctx.stroke();
    ctx.beginPath(); ellipse(ctx, 0.05 * S, 0, 0.72 * S, 0.34 * S); ctx.fillStyle = v.body2; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = v.dark; ctx.stroke();
    ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(0.25 * S, s * 0.45 * S); ctx.lineTo(0.02 * S, s * 0.75 * S); ctx.lineTo(0.16 * S, s * 0.98 * S); ctx.lineTo(0.02 * S, s * 1.3 * S); } ctx.lineWidth = p2 ? 4 : 2; ctx.strokeStyle = p2 ? v.core : v.body2; ctx.stroke();
    ctx.fillStyle = v.eyes; ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(0.7 * S + 3.6, s * 0.2 * S); ctx.arc(0.7 * S, s * 0.2 * S, 3.6, 0, TAU); } ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = v.dark; ctx.stroke();
    miniFlash(ctx, e, 0.9 * S, 0.8 * S, v.rim);
    ctx.restore();
    miniStun(ctx, e, x, y, S);
  }

  // Vorgrath, der Chaosfürst (T4 E1, Vorlage Ausgaben/turm-t4/vorlage-vorgrath-chatgpt.webp, Steckbrief B10): längs geteilt, +x = Blickrichtung,
  // links (−y) Kaltseite mit Kristallflügel, rechts (+y) Glutseite mit Rauchflügel, dunkle Naht. Aktive Seite an Farbe UND Form: ihr Flügel ist
  // ausgebreitet, der andere angelegt; Ring r 90 in ihrer Farbe (flackert 1 s vor dem Wechsel). P2 Naht breiter, P3 Trümmer kreisen und die Naht klafft,
  // P4 beide Flügel ausgebreitet, doppelt und größer, Ring zweifarbig.
  const VOR = 72;
  function vorHalf(ctx, v, s, open, big, t, calm, hot) { // eine Körperhälfte nach −y gezeichnet (Glutseite gespiegelt); open 0–1 Flügelspannung
    const dim = open < 0.5 && v.coldDim, fill = hot ? (dim ? v.hotDim : v.hot) : dim ? v.coldDim : v.cold; // ruhende Seite dunkler
    const n = big ? 7 : 5, sway = calm ? 0 : Math.sin(t * 2) * 0.05;
    for (let i = 0; i < n; i++) { // Flügel: Kristallklingen bzw. Rauchzungen, Fächer nach hinten außen
      const q = i / (n - 1), a = -(Math.PI - 0.35) + (q * 1.5 + 0.1) * open + sway, L = s * (0.95 + 0.75 * Math.sin(0.5 + q * 2.1)) * (big ? 1.35 : 1.05) * (0.72 + 0.28 * open), c = Math.cos(a), sn = Math.sin(a), bx = -0.15 * s, by = -0.35 * s, wd = s * (hot ? 0.2 : 0.16);
      ctx.beginPath(); ctx.moveTo(bx - sn * wd * 0.6, by + c * wd * 0.6);
      if (hot) { const w = calm ? 0 : Math.sin(t * 3 + i) * 0.12 * s; ctx.quadraticCurveTo(bx + c * L * 0.5 - sn * wd * 2.2, by + sn * L * 0.5 + c * wd * 2.2, bx + c * L - sn * w, by + sn * L + c * w); ctx.quadraticCurveTo(bx + c * L * 0.55 + sn * wd * 1.1, by + sn * L * 0.55 - c * wd * 1.1, bx + sn * wd * 0.6, by - c * wd * 0.6); }
      else { ctx.lineTo(bx + c * L * 0.62 - sn * wd, by + sn * L * 0.62 + c * wd); ctx.lineTo(bx + c * L, by + sn * L); ctx.lineTo(bx + c * L * 0.62 + sn * wd, by + sn * L * 0.62 - c * wd); ctx.lineTo(bx + sn * wd * 0.6, by - c * wd * 0.6); }
      ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = hot && i % 2 ? v.hotDark || fill : fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hot ? v.hotEdge : v.coldEdge; ctx.stroke();
      if (!hot) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + c * L * 0.94, by + sn * L * 0.94); ctx.lineWidth = 1.6; ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(0.35 * s, -0.42 * s); ctx.quadraticCurveTo(0.62 * s, -0.95 * s, 0.98 * s, -0.82 * s); ctx.lineWidth = 0.3 * s; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 0.22 * s; ctx.strokeStyle = fill; ctx.stroke(); // Arm
    ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(1.0 * s, (-0.82 + k * 0.09) * s); ctx.lineTo(1.24 * s, (-0.78 + k * 0.13) * s); } ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = hot ? v.hotEdge : v.coldEdge; ctx.stroke(); // Krallen
    ctx.beginPath(); ctx.moveTo(0.95 * s, 0); ctx.quadraticCurveTo(0.7 * s, -0.6 * s, -0.1 * s, -0.62 * s); ctx.quadraticCurveTo(-0.75 * s, -0.5 * s, -0.85 * s, 0); ctx.closePath(); // Rumpfhälfte
    ctx.lineWidth = 6; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = hot ? v.hotEdge : v.coldEdge; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1.32 * s, -0.02 * s); ctx.lineTo(0.95 * s, -0.36 * s); ctx.lineTo(0.5 * s, -0.4 * s); ctx.lineTo(0.42 * s, -0.02 * s); ctx.closePath(); // Kopfhälfte
    ctx.lineWidth = 5; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hot ? v.hotEdge : v.coldEdge; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.62 * s, -0.36 * s); ctx.quadraticCurveTo(0.35 * s, -0.78 * s, -0.12 * s, -0.7 * s); ctx.lineWidth = 0.21 * s; ctx.strokeStyle = v.dark; ctx.stroke(); ctx.lineWidth = 0.13 * s; ctx.strokeStyle = v.horn; ctx.stroke(); // Horn
    ctx.beginPath(); ctx.moveTo(1.08 * s, -0.12 * s); ctx.lineTo(0.84 * s, -0.25 * s); ctx.lineTo(0.86 * s, -0.13 * s); ctx.closePath(); ctx.fillStyle = v.eyes; ctx.fill(); // Auge
  }
  function drawVorgrath(ctx, e, x, y) {
    const v = e.def.visual, bk = e.bk, t = e.animTime;
    const phase = bk ? bk.phase : 0, glow = bk ? bk.glow || 0 : 0, side = bk ? bk.side : 0, fused = phase >= 3;
    const calm = G.roomPainter && G.roomPainter.calm, S = VOR * (fused ? 1.12 : 1);
    bigFrame(ctx, e, x, y, VOR * 1.1, v.rim);
    // Ring der aktiven Seite (P4 zweifarbig), flackert vor dem Wechsel
    const col = side ? v.hot : v.cold, blink = bk && bk.flick && Math.sin(t * 28) > 0 ? 0.25 : 1;
    ctx.lineWidth = 7; ctx.strokeStyle = v.dark; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(x, y, 96, 0, TAU); ctx.stroke();
    ctx.lineWidth = 4; ctx.globalAlpha = (0.85 + 0.15 * Math.sin(t * 5)) * blink;
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 0.4; ctx.beginPath(); ctx.arc(x, y, 96, a, a + 0.8); ctx.strokeStyle = fused ? (i % 2 ? v.hot : v.cold) : col; ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.facing); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const gap = (phase >= 3 ? 0.03 : phase === 2 ? 0.13 : phase === 1 ? 0.06 : 0.02) * S; // Naht klafft
    const inner = fused ? -1 : 1 - side; // zuerst die inaktive Hälfte, die aktive liegt oben
    for (let k = 0; k < 2; k++) {
      const h = fused ? k : k === 0 ? inner : side, on = fused || h === side;
      ctx.save(); if (h) ctx.scale(1, -1); ctx.translate(0, -gap);
      vorHalf(ctx, v, S, on ? 1 : 0.3, fused, t + h, calm, !!h);
      ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(1.3 * S, 0); for (let i = 1; i <= 6; i++) ctx.lineTo((1.3 - 0.36 * i) * S, (i % 2 ? 1 : -1) * (3 + gap * 0.5)); // Naht
    ctx.lineWidth = 5 + gap * 1.6; ctx.strokeStyle = v.seam; ctx.stroke();
    if (glow > 0.05) { ctx.globalAlpha = 0.8 * glow; ctx.lineWidth = 3; ctx.strokeStyle = v.eyes; ctx.stroke(); ctx.globalAlpha = 1; }
    if (e.flash > 0.02) { ctx.fillStyle = v.eyes; ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.35; ctx.beginPath(); ctx.ellipse(0, 0, 0.9 * S, 0.62 * S, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    if (phase >= 2) { // Trümmer kreisen
      ctx.fillStyle = '#6a6a94'; ctx.strokeStyle = v.dark; ctx.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) { const a = i * 0.785 - (calm ? 0 : t * 0.5), d = VOR * (1.75 + 0.18 * Math.sin(i * 2.3)), r = 6 + (i % 3) * 3, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; ctx.beginPath(); ctx.moveTo(px + r, py); ctx.lineTo(px + r * 0.2, py + r); ctx.lineTo(px - r, py + r * 0.3); ctx.lineTo(px - r * 0.4, py - r); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    }
  }
  // Chaosklon: ganze, blasse Gestalt (kleiner, matte Farben, kein Ring)
  function drawVorClone(ctx, r, t, v) {
    ctx.save(); ctx.globalAlpha *= 0.78; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const s = r * 1.25;
    vorHalf(ctx, v, s, 0.55, false, t, false, false); ctx.save(); ctx.scale(1, -1); vorHalf(ctx, v, s, 0.55, false, t + 1, false, true); ctx.restore();
    ctx.beginPath(); ctx.moveTo(1.25 * s, 0); ctx.lineTo(-0.8 * s, 0); ctx.lineWidth = 4; ctx.strokeStyle = v.seam; ctx.stroke();
    ctx.restore();
  }

  // Form für enemyVisuals.SHAPES (Sterbe-Animation, Vorschau ohne Kampfzustand): Phase-1-Gestalt
  const STILL = { bk: null, radius: 66, def: null, animTime: 0, facing: 0, flash: 0 };
  function shapeOf(draw, size) {
    return (ctx, r, t, v) => {
      STILL.def = STILL.def || { visual: v };
      STILL.def.visual = v;
      STILL.animTime = t;
      ctx.save();
      ctx.scale(r / size, r / size);
      draw(ctx, STILL, 0, 0);
      ctx.restore();
    };
  }

  const DRAW = { pyrkarun: drawPyrkarun, torgrund: drawTorgrund, voltharr: drawVoltharr, skorvash: drawSkorvash, ylvara: drawYlvara, vrenn: drawVrenn, merduun: drawMerduun, isvaldra: drawIsvaldra,
    kelvorn: drawKelvorn, kaldrum: drawKaldrum, gresmol: drawGresmol, morbarg: drawMorbarg, umbrakhal: drawUmbrakhal, solvarael: drawSolvarael, nyxara: drawNyxara, aurivar: drawAurivar, ferrumgor: drawFerrumgor, tickwerk: drawTickwerk, ysgrul: drawYsgrul, vorgrath: drawVorgrath };
  G.bossVisuals = Object.freeze({
    draw(ctx, e, x, y) {
      const f = DRAW[e.def.visual.shape] || (G.dungeonBossLook && G.dungeonBossLook[e.def.visual.shape]); // Wächter des Dungeons (0.10 D4)
      if (f) f(ctx, e, x, y);
    },
    shapes: { pyrkarun: shapeOf(drawPyrkarun, R), torgrund: shapeOf(drawTorgrund, TR), voltharr: shapeOf(drawVoltharr, VR),
      skorvash: shapeOf(drawSkorvash, SR), ylvara: shapeOf(drawYlvara, YR), vrenn: shapeOf(drawVrenn, VNR),
      merduun: shapeOf(drawMerduun, MR), isvaldra: shapeOf(drawIsvaldra, IR),
      kelvorn: shapeOf(drawKelvorn, KR), kaldrum: shapeOf(drawKaldrum, KDR), gresmol: shapeOf(drawGresmol, GR), morbarg: shapeOf(drawMorbarg, MBR), umbrakhal: shapeOf(drawUmbrakhal, UR), umbraEcho: drawUmbraEcho,
      solvarael: shapeOf(drawSolvarael, SVR), lightStele: drawLightStele,
      nyxara: shapeOf(drawNyxara, NYR), aurivar: shapeOf(drawAurivar, AUR),
      ferrumgor: shapeOf(drawFerrumgor, FER), ferrumArm: drawFerrumArm,
      tickwerk: shapeOf(drawTickwerk, TKR), ysgrul: shapeOf(drawYsgrul, YSR),
      vorgrath: shapeOf(drawVorgrath, VOR), vorClone: drawVorClone,
      mortheos: shapeOf((ctx, e, x, y) => { if (G.dungeonBossLook) G.dungeonBossLook.mortheos(ctx, e, x, y); }, 66),
      varkalon: shapeOf((ctx, e, x, y) => { if (G.dungeonBossLook) G.dungeonBossLook.varkalon(ctx, e, x, y); }, 66) },
  });
})();
