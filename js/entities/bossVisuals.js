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

  // Form für enemyVisuals.SHAPES (Sterbe-Animation, Vorschau ohne Kampfzustand): Phase-1-Gestalt
  const STILL = { bk: null, def: null, animTime: 0, facing: 0, flash: 0 };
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

  const DRAW = { pyrkarun: drawPyrkarun, torgrund: drawTorgrund, voltharr: drawVoltharr, skorvash: drawSkorvash, ylvara: drawYlvara, vrenn: drawVrenn };
  G.bossVisuals = Object.freeze({
    draw(ctx, e, x, y) {
      const f = DRAW[e.def.visual.shape];
      if (f) f(ctx, e, x, y);
    },
    shapes: { pyrkarun: shapeOf(drawPyrkarun, R), torgrund: shapeOf(drawTorgrund, TR), voltharr: shapeOf(drawVoltharr, VR),
      skorvash: shapeOf(drawSkorvash, SR), ylvara: shapeOf(drawYlvara, YR), vrenn: shapeOf(drawVrenn, VNR) },
  });
})();
