// Zeichnung der Dungeon-Wächter (0.10 D4) – aus dem geprüften Entwurf (Vorlage b02, schiefergrau). Aufruf über G.bossVisuals.draw
// (visual.shape) mit dem Kampfzustand e.bk (js/systems/bossKit.js, js/systems/bossVarkalon.js). Blick im Entwurf nach unten (+y).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const { K, TAU, P, C, E, LN, LIMB, at, slit } = G.dungeonEnemies.kit;
  const WARM = '#fff0d8';

  // o: t, ram (Rammarm −1 zurück … +1 vor), wall 0..1 (Flügel vor die Brust), broken 0..1 (P3), lean (P3 vorgebeugt), crack (P2)
  function varkalon(g, o) {
    const t = o.t || 0, br = Math.sin(t * 2) * 1.2, ram = o.ram || 0, wall = o.wall || 0, lean = o.lean || 0;
    const M = '#6f7690', D = '#565c74', H = '#8f96ae', HI = '#c0c6d8', W = 3.4;
    at(g, () => {
      const block = (cx, d) => { const p = [[cx - 17, -30 - br], [cx + 17, -30 - br], [cx + 18, 17 - br], [cx - 18, 17 - br]];
        P(g, [[cx + d * 10, -28], [cx + d * 27, -24], [cx + d * 30, 2], [cx + d * 22, 14], [cx + d * 8, 12]], D, W); // Oberarm-Ring dahinter
        P(g, p, H, W); P(g, [[cx - 14, 10 - br], [cx + 15, 10 - br], [cx + 15, 14 - br], [cx - 15, 14 - br]], M); LN(g, [[cx - 13.5, -26.5 - br], [cx + 13.5, -26.5 - br]], HI, 2.4); LN(g, [[cx - 14, -25 - br], [cx - 14.6, 10 - br]], HI, 1.4); LN(g, [[cx - 2, -26 - br], [cx + 2, -16 - br], [cx - 1, -8 - br]], D, 1.6); };
      // Rumpfkuppel
      P(g, [[-22, -42], [-8, -47], [8, -47], [22, -42], [37, -26], [39, 2], [30, 26], [14, 43], [0, 50], [-14, 43], [-30, 26], [-39, 2], [-37, -26]], M, W);
      P(g, [[-30, -12], [-16, -22], [16, -22], [30, -12], [30, 4], [20, 24], [0, 37], [-20, 24], [-30, 4]], D, 2.4);
      P(g, [[-19, -8], [-10, -14], [10, -14], [19, -8], [18, 8], [10, 20], [0, 26], [-10, 20], [-18, 8]], M, 2.4);
      for (const d of [-1, 1]) { LN(g, [[d * 22, -41], [d * 18, -30]], K, 2); LN(g, [[d * 34, -24], [d * 27, -18]], K, 2); }
      LN(g, [[-20, -40], [-8, -44.4], [8, -44.4], [20, -40]], HI, 2);
      const ly = lean * 10; g.save(); g.translate(0, ly);
      // Visier (Augen) – im Bild nicht vorhanden, Spielregel: alle Gegner tragen warmweiße Augen
      P(g, [[-14, 12], [14, 12], [9, 21], [-9, 21]], '#14161e', 2); slit(g, 7.4, 16, 3.6, 1.8, 0.25);
      P(g, [[-8, -46], [8, -46], [8, 14], [0, 24], [-8, 14]], H, 2.8); P(g, [[1, -44], [6, -44], [6, 13], [1, 20]], M); LN(g, [[-5.4, -43], [-5.4, 12]], HI, 2); LN(g, [[-8, -28], [8, -28]], K, 2);
      P(g, [[-8, 33], [8, 33], [5, 46], [0, 50], [-5, 46]], H, 2.4); g.restore();
      // Rammarm (links im Bild)
      const ry = ram * 24;
      block(-44, -1); block(44, 1);
      P(g, [[-71, 10], [-47, 12], [-46, 34 + Math.max(0, ry)], [-70, 34 + Math.max(0, ry)]], M, W); if (ry > 4) LN(g, [[-69, 20 + ry * 0.5], [-48, 20 + ry * 0.5]], D, 3);
      g.save(); g.translate(0, ry); // Rohr aus drei Ringen, nach vorn breiter
      P(g, [[-71, 26], [-43, 26], [-40, 96], [-74, 96]], M, W); P(g, [[-52, 30], [-45, 30], [-43, 92], [-51, 92]], D); LN(g, [[-66, 32], [-68, 90]], HI, 2.2);
      for (const [yy, e] of [[26, 2], [54, 3], [82, 4]]) { P(g, [[-71 - e, yy], [-43 + e, yy], [-42 + e, yy + 11], [-72 - e, yy + 11]], H, 2.6); LN(g, [[-69 - e, yy + 3], [-47 + e, yy + 3]], HI, 1.8); }
      E(g, -57, 97, 18.5, 11, 0, '#7f869e', W); E(g, -57, 96, 12.5, 6.6, 0, M, 1.8); LN(g, [[-63, 95], [-57, 97], [-52, 94]], D, 1.6); g.restore();
      // Flügelarm + Torflügel (wall schiebt ihn vor die Brust)
      const fx = 56 - wall * 46, fy = 38 + wall * 16;
      LIMB(g, [[60, 14], [62 - wall * 18, 28 + wall * 6]], M, 21, 7); LIMB(g, [[62 - wall * 18, 28 + wall * 6], [fx, fy]], H, 24, 7); C(g, 62 - wall * 18, 28 + wall * 6, 13, H, W); LN(g, [[54 - wall * 18, 24 + wall * 6], [66 - wall * 18, 21 + wall * 6]], HI, 2);
      g.save(); g.translate(fx, fy + 36); if (lean) g.rotate(0.06);
      const wing = (p) => P(g, p, '#7a8198', W);
      LN(g, [[-20, -12], [-20, -27], [20, -27], [20, -12]], K, 9); LN(g, [[-20, -12], [-20, -27], [20, -27], [20, -12]], '#55504c', 5);
      const plate = (x0, x1, jagL, jagR) => { const p = [[x0 + 4, -14]]; p.push([x1 - (jagR ? 0 : 4), -14]); if (jagR) p.push([x1 - 9, -5], [x1 - 2, 3], [x1 - 11, 14]); else p.push([x1, 0], [x1 - 4, 14]); p.push([x0 + (jagL ? 0 : 4), 14]); if (jagL) p.push([x0 + 8, 5], [x0 + 1, -4]); else p.push([x0, 0]); wing(p); LN(g, [[x0 + 8, -9.5], [x1 - 10, -9.5]], HI, 2.4); P(g, [[x0 + 6, 5], [x1 - 12, 5], [x1 - 13, 11], [x0 + 8, 11]], D); };
      const band = (bx) => { P(g, [[bx - 7, -17], [bx + 7, -17], [bx + 7, 17], [bx - 7, 17]], '#5f5a56', 2.8); C(g, bx, -9, 2.6, HI, 1.4); C(g, bx, 9, 2.6, HI, 1.4); };
      if (!o.broken) { plate(-64, 62); band(-38); band(40); if (o.crack) { LN(g, [[-6, -14], [0, -4], [-8, 4], [-2, 14]], K, 2.6); LN(g, [[14, -14], [10, -2], [18, 14]], K, 2.2); } }
      else { plate(-64, -4, false, true); band(-38); g.save(); g.translate(22, 6); g.rotate(0.35); plate(-12, 22, true, true); g.restore(); g.save(); g.translate(48, -2); g.rotate(-0.4); plate(-13, 13, true, true); g.restore(); for (const [a, b, r] of [[2, 30, 6], [30, 32, 8], [54, 22, 5], [-16, 26, 4]]) P(g, [[a - r, b], [a - r * 0.2, b - r * 0.8], [a + r, b - r * 0.2], [a + r * 0.4, b + r * 0.7]], H, 2); }
      // Faust umgreift den Bügel
      P(g, [[-15, -43], [13, -43], [17, -34], [15, -20], [-15, -20], [-18, -32]], H, W); for (let k = -1; k < 2; k++) LN(g, [[k * 7.6, -36], [k * 7.6, -21]], K, 2); LN(g, [[-12, -39.6], [11, -39.6]], HI, 2);
      g.restore();
    });
  }

  const O = { t: 0, ram: 0, wall: 0, broken: 0, lean: 0, crack: 0 }; // wiederverwendet

  function drawVarkalon(ctx, e, x, y) {
    const bk = e.bk, r = e.radius, z = bk ? bk.z : 0, stun = bk && bk.mode === 'stun', intro = bk && bk.mode === 'intro';
    // Bodenschatten, im Sprung kleiner und versetzt
    ctx.globalAlpha = 0.34 - 0.12 * z;
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.ellipse(x + 6 + z * 26, y + 18 + z * 60, r * 1.3 * (1 - 0.15 * z), r * 0.85 * (1 - 0.15 * z), 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    if (bk && bk.wall && bk.wall.on) drawWall(ctx, bk.wall);
    if (bk && !e.guardOff && bk.phase < 2 && !intro) { // Schild oben: heller Bogen = von dort weniger Schaden
      const half = e.def.frontShield.arc * Math.PI / 360;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, r * 1.5, e.facing - half, e.facing + half); ctx.strokeStyle = 'rgba(10,12,24,0.55)'; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = 'rgba(207,224,244,0.75)'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineCap = 'butt';
    }
    if (stun) { // steckt fest: heller Ring schrumpft mit der Restzeit (Fenster wie bei allen Bossen)
      ctx.beginPath(); ctx.arc(x, y, r * 1.5, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, bk.stunT / Math.max(0.1, bk.stunMax)));
      ctx.strokeStyle = '#0a0c18'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.save();
    ctx.translate(x + (intro ? Math.sin(e.animTime * 50) * 2.5 : 0), y - z * 34);
    ctx.rotate(e.facing - Math.PI / 2);
    const s = 1 + 0.16 * z - (e.flash > 0.02 ? 0.02 : 0);
    ctx.scale(s, s);
    O.t = e.animTime; O.ram = bk ? bk.ram || 0 : 0; O.wall = bk ? bk.pose || 0 : 0;
    O.broken = bk && bk.phase >= 2 ? 1 : 0; O.lean = O.broken; O.crack = bk && bk.phase >= 1 ? 1 : 0;
    ctx.lineJoin = 'round';
    varkalon(ctx, O);
    if (bk && bk.glow > 0.02) { const ly = O.lean * 10; for (const d of [-1, 1]) { ctx.globalAlpha = bk.glow * 0.3; C(ctx, d * 7.4, 16 + ly, 9 + bk.glow * 3, WARM); ctx.globalAlpha = bk.glow * 0.9; C(ctx, d * 7.4, 16 + ly, 2 + bk.glow * 2.6, WARM); } ctx.globalAlpha = 1; } // Augen glühen beim Ausholen auf
    if (e.flash > 0.02) { ctx.globalAlpha = Math.min(0.45, e.flash * 4); ctx.beginPath(); ctx.ellipse(0, 0, 62, 50, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    if (bk && bk.wings) for (let k = 0; k < 2; k++) { const q = bk.wings[k]; if (q.on) drawPiece(ctx, q); }
  }

  // eingepflanzter Torflügel (Schildwall)
  function drawWall(g, W) {
    g.save();
    g.translate(W.x, W.y); g.rotate(W.ang);
    g.globalAlpha = 0.35; g.fillStyle = '#000000'; g.fillRect(-16, -206, 52, 424); g.globalAlpha = W.t < 1 ? 0.55 + 0.45 * Math.abs(Math.sin(W.t * 12)) : 1;
    P(g, [[-22, -210], [22, -210], [22, 210], [-22, 210]], '#565c74', 4);
    P(g, [[-22, -210], [13, -210], [13, 210], [-22, 210]], '#7a8198', 3);
    LN(g, [[-16, -202], [-16, 202]], '#c0c6d8', 3);
    for (let k = 0; k < 5; k++) { const y = -168 + k * 84; P(g, [[-27, y - 10], [27, y - 10], [27, y + 10], [-27, y + 10]], '#55504c', 3); C(g, -14, y, 3.5, '#c0c6d8', 1.6); C(g, 14, y, 3.5, '#c0c6d8', 1.6); }
    LN(g, [[-6, -120], [2, -96], [-8, -70]], K, 2.5); LN(g, [[4, 60], [-6, 92], [6, 118]], K, 2.5);
    g.restore();
  }
  // fliegendes Bruchstück (Flügelwurf)
  function drawPiece(g, q) {
    g.save();
    g.translate(q.x, q.y); g.globalAlpha = 0.3; E(g, 5, 12, 34, 20, 0, '#000000'); g.globalAlpha = 1; g.rotate(q.rot);
    P(g, [[-34, -14], [20, -18], [34, -4], [24, 6], [30, 16], [-22, 16], [-28, 4]], '#7a8198', 4);
    LN(g, [[-28, -9], [18, -12]], '#c0c6d8', 3); P(g, [[-6, -19], [7, -19], [7, 19], [-6, 19]], '#55504c', 3);
    g.restore();
  }

  // ---------- Mortheos nach b03: Spitzhelm, breiter ausgefranster Umhang, Kette zur runden, gesprungenen Glocke ----------
  const M = { cape: '#3f5f47', capeD: '#2b4433', capeHi: '#6f9478', arm: '#7d9488', armHi: '#b3c6b8', armD: '#566b60', bell: '#4f8a78', bellD: '#2f5a4d', bellHi: '#9ab8a8', moss: '#6f8c4a', ink: '#0d1611' };

  function mortheosBody(g, t, glow, lift, raise) { // Blick nach unten (+y)
    const w = (k) => Math.sin(t * 2.2 + k) * 3;
    // Umhang hinter ihm, unten ausgefranst
    const cape = [[-24, 2], [-46, -16], [-66 + w(0), -52], [-74 + w(1), -72], [-58, -66 + w(2)], [-50 + w(1), -84], [-36, -72 + w(3)], [-24 + w(2), -92], [-8, -78 + w(1)], [6 + w(3), -96], [20, -78 + w(0)], [36 + w(1), -90], [46, -70 + w(2)], [62 + w(2), -78], [68 + w(0), -56], [46, -16], [24, 2]];
    P(g, cape, M.cape, 4, M.ink);
    g.save(); g.beginPath(); g.moveTo(cape[0][0], cape[0][1]); for (let i = 1; i < cape.length; i++) g.lineTo(cape[i][0], cape[i][1]); g.closePath(); g.clip();
    for (const [a, b] of [[-14, -58], [-5, -26], [4, 8], [13, 42]]) P(g, [[a, 4], [a + 8, 4], [b + 16, -98], [b - 4, -98]], M.capeD);
    LN(g, [[-40, -14], [-62, -58]], M.capeHi, 3); LN(g, [[40, -14], [60, -60]], M.capeHi, 2.2);
    for (const [a, b, c] of [[-38, -40, 6], [-26, -62, 4.5], [30, -52, 6], [44, -38, 4], [6, -70, 5]]) C(g, a, b, c, M.moss);
    g.restore();
    // Schultern, Arme, Fäuste
    for (const d of [-1, 1]) {
      const up = d > 0 ? raise : 0;
      E(g, d * 31, 2, 16, 13, d * 0.3, M.arm, 3.4, M.ink); LN(g, [[d * 22, -5], [d * 36, -5]], M.armHi, 2.4);
      LIMB(g, [[d * 38, 8], [d * (42 + up * 6), 24 - up * 8], [d * (34 + up * 10), 38 - up * 6]], M.arm, 14, 6);
      LN(g, [[d * 38, 25 - up * 8], [d * 46, 23 - up * 8]], M.armD, 3);
      C(g, d * (33 + up * 11), 43 - up * 6, 9.5, M.armHi, 3.2, M.ink); LN(g, [[d * 29, 44], [d * 37, 44]], M.armD, 1.8);
    }
    // Spitzhelm
    P(g, [[0, -34], [14, -20], [19, 0], [13, 19], [0, 33], [-13, 19], [-19, 0], [-14, -20]], M.arm, 4, M.ink);
    P(g, [[0, -28], [10, -17], [14, 0], [9, 15], [0, 26], [0, -28]], M.armD); LN(g, [[0, -31], [0, 29]], M.armHi, 3); LN(g, [[-12, -16], [-15, 1]], M.armHi, 2.2);
    P(g, [[-11, 9], [-2, 14], [-2, 20], [-8, 16]], '#0a0f0c'); P(g, [[11, 9], [2, 14], [2, 20], [8, 16]], '#0a0f0c');
    slit(g, 6, 14.6, 3.2 + glow, 1.7 + glow * 0.6, -0.5);
  }

  function bellTop(g, x, y, r, t, broken, half) { // Glocke von oben, Riss; half: −1/1 = eine der beiden Schalen (Phase 3)
    g.save(); g.translate(x, y);
    if (half) { g.beginPath(); g.moveTo(0, -r * 1.3); for (let k = 0; k <= 6; k++) g.lineTo((k & 1 ? 5 : -4) * half, -r * 1.3 + k * r * 0.44); g.lineTo(half * r * 1.5, r * 1.3); g.lineTo(half * r * 1.5, -r * 1.3); g.closePath(); g.clip(); }
    C(g, 0, 0, r, M.bell, 4.5, M.ink); g.beginPath(); g.arc(0, 0, r * 0.93, Math.PI * 1.02, Math.PI * 1.75); g.strokeStyle = M.bellHi; g.lineWidth = 3; g.stroke();
    C(g, 0, 0, r * 0.84, null, 3, M.bellD); C(g, 0, 0, r * 0.74, null, 2, M.bellD);
    C(g, 0, 0, r * 0.45, M.bellHi, 2.5, M.bellD);
    for (const [a, b, c] of [[-0.6, 0.3, 0.13], [0.55, -0.45, 0.11], [0.25, 0.66, 0.12], [-0.35, -0.68, 0.09]]) C(g, a * r, b * r, c * r, M.moss);
    const cr = broken ? 5 : 2.6; LN(g, [[-r * 0.1, r * 0.36], [-r * 0.24, r * 0.58], [-r * 0.14, r * 0.72], [-r * 0.3, r * 0.98]], M.ink, cr);
    if (broken) { LN(g, [[r * 0.2, -r * 0.35], [r * 0.34, -r * 0.6], [r * 0.24, -r * 0.95]], M.ink, 3.5); }
    C(g, 0, 0, r * 0.18, M.armD, 3, M.ink); C(g, 0, 0, r * 0.08, M.ink);
    g.restore();
    if (half) { g.save(); g.translate(x, y); LN(g, [[-4 * half, -r * 0.95], [5 * half, -r * 0.42], [-4 * half, 0], [5 * half, r * 0.44], [-3 * half, r * 0.95]], M.ink, 4); g.restore(); }
  }

  function chain(g, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.round(d / 15)), a = Math.atan2(dy, dx);
    LN(g, [[x0, y0], [x1, y1]], M.ink, 7);
    for (let k = 0; k < n; k++) { const q = (k + 0.5) / n; E(g, x0 + dx * q, y0 + dy * q, 8, k & 1 ? 2.4 : 5, a, k & 1 ? M.armHi : null, 2.6, k & 1 ? M.ink : M.armHi); }
  }

  function drawMortheos(ctx, e, x, y) {
    const bk = e.bk, r = e.radius, t = e.animTime, z = bk ? bk.z : 0, B = bk && bk.bell, intro = bk && bk.mode === 'intro', fc = Math.cos(e.facing), fs = Math.sin(e.facing);
    const glow = bk ? bk.glow : 0, broken = !!(bk && bk.broken), phase = bk ? bk.phase : 0;
    ctx.globalAlpha = 0.34 - 0.12 * z; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(x + 5 + z * 26, y + 14 + z * 60, r * 1.5, r * 1.15, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    if (bk && bk.winT > 0 && bk.winMult > 1) { // Glocke weg: verwundbar – heller Ring schrumpft mit der Restzeit (wie bei allen Bossen)
      ctx.beginPath(); ctx.arc(x, y, r * 1.75, -Math.PI / 2, -Math.PI / 2 + TAU * bk.winT / Math.max(0.1, bk.winMax));
      ctx.strokeStyle = '#0a0c18'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 3; ctx.stroke();
    }
    const bx = B ? B.x : x - fs * 30 + fc * 92, by = B ? B.y : y + fc * 30 + fs * 92, lift = B ? B.z : 0;
    const shake = B && B.ring > 0 ? Math.sin(t * 90) * 4 * B.ring : 0;
    const bell = () => {
      ctx.globalAlpha = 0.4 - 0.12 * lift; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(bx + 5 + lift * 18, by + 8 + lift * 46, 44, 40, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      const yy = by - lift * 30;
      if (!broken) { bellTop(ctx, bx + shake, yy, 44 * (1 + lift * 0.14), t, phase >= 1, 0); if (shake) { ctx.globalAlpha = 0.35; C(ctx, bx - shake * 1.6, yy, 48, null, 3, M.bellHi); ctx.globalAlpha = 1; } }
    };
    const hx = x - fs * 33 + fc * 43, hy = y + fc * 33 + fs * 43; // Faust an der Kette
    if (!broken) { if (B && B.mode !== 'held') { bell(); chain(ctx, hx, hy - z * 34, bx, by - lift * 30); } else { bell(); } }
    ctx.save();
    ctx.translate(x + (intro ? Math.sin(t * 50) * 2.5 : 0), y - z * 34);
    ctx.rotate(e.facing - Math.PI / 2);
    const s = 1 + 0.15 * z;
    ctx.scale(s, s); ctx.lineJoin = 'round';
    mortheosBody(ctx, t, glow, z, B ? Math.min(1, Math.abs(B.swing) % 3) : 0);
    if (broken && !(B && B.mode === 'fly')) { const o = B ? B.swing : 0, sp = 46 + o * 26; bellTop(ctx, -sp, 50 - Math.abs(o) * 8, 40, t, false, -1); bellTop(ctx, sp, 50 - Math.abs(o) * 8, 40, t, false, 1); }
    if (e.flash > 0.02) { ctx.globalAlpha = Math.min(0.45, e.flash * 4); ctx.beginPath(); ctx.ellipse(0, -10, 42, 46, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    if (broken && B && B.mode === 'fly') { // Großes Geläut in Phase 3: beide Schalen schlagen in der Mitte zusammen
      const q = 14 + 10 * Math.abs(Math.sin(t * 6));
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(bx + 14, by + 40, 56, 40, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      bellTop(ctx, bx - q + shake, by - lift * 30, 46, t, false, -1); bellTop(ctx, bx + q + shake, by - lift * 30, 46, t, false, 1);
    }
    if (!broken && (!B || B.mode === 'held')) chain(ctx, hx, hy - z * 34, bx, by);
  }

  G.dungeonBossLook = Object.freeze({ varkalon: drawVarkalon, mortheos: drawMortheos });
})();
