// Nekromant (seit 0.7 F5): Draufsicht und Titelfigur von vorn. Knochenkrone mit Zacken ringsum, spitzer Kragen, Rauchmantel, Waffe
// in der rechten Hand, Seelenflamme in der linken. Ein violetter Außenrand liegt um die ganze Figur, damit sie auf dunklem Boden
// sichtbar bleibt. Ausrüstung ändert nur Kantenfarbe und Material, nie die Klassenform. +x = Blickrichtung, +y = rechte Hand.
// Trefferfläche bleibt der Radius; Waffen reichen nie weiter als 2,3 × Radius vom Mittelpunkt (artStyle.necromancer.weaponLen).
// Live gezeichnet, keine Allokationen pro Bild; Farben/Maße in G.artStyle.necromancer, Helfer in G.drawKit.fig.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const F = G.drawKit.fig;
  const S = () => G.artStyle.necromancer;

  // ---------- Umrisse (einmal für den Außenrand, einmal für die Füllung) ----------
  // Rauchzunge Nr. i (−2 … 2) des Mantels nach hinten; schwingt beim Laufen
  function tonguePath(ctx, r, i, walk, time) {
    const y0 = i * r * 0.3;
    const len = r * (i === 0 ? 1.95 : Math.abs(i) === 1 ? 1.75 : 1.4);
    const sw = r * (0.16 * Math.sin(walk + i * 0.8) + 0.07 * Math.sin(time * S().flicker * 2 + i * 1.9));
    const tx = -len, ty = y0 * 1.75 + sw;
    ctx.beginPath();
    ctx.moveTo(r * 0.1, y0 - r * 0.36);
    ctx.quadraticCurveTo(-len * 0.55, y0 * 1.2 - r * 0.42 - sw, tx, ty);
    ctx.quadraticCurveTo(-len * 0.45, y0 * 1.3 + r * 0.12 - sw * 0.5, -len * 0.4, y0 + r * 0.34);
    ctx.lineTo(r * 0.1, y0 + r * 0.36);
    ctx.closePath();
  }
  function collarPath(ctx, r, side) { // spitzer Kragenflügel
    ctx.beginPath();
    ctx.moveTo(r * 0.5, side * r * 0.12);
    ctx.lineTo(r * 0.38, side * r * 0.72);
    ctx.lineTo(-r * 0.3, side * r * 1.42); // Spitze schräg nach hinten außen
    ctx.quadraticCurveTo(-r * 0.34, side * r * 0.8, -r * 0.5, side * r * 0.36);
    ctx.closePath();
  }
  const TONGUES = [-2, 2, -1, 1, 0];

  function rimmed(ctx, pass, C) { // 0 = feiner heller Saum (sichtbar im Gedränge vor violetten Gegnern), 1 = violetter Außenrand
    ctx.lineWidth = pass ? 6 : 7.6;
    ctx.strokeStyle = pass ? C.rim : C.rimHi;
    ctx.stroke();
  }

  function mantle(ctx, r, walk, time, rank, C) {
    for (let pass = 0; pass < 2; pass++) { // erst der Saum aller Teile, dann der Rand – keine hellen Linien im Inneren
      for (let k = 0; k < 5; k++) { tonguePath(ctx, r, TONGUES[k], walk, time); rimmed(ctx, pass, C); }
      for (let side = -1; side <= 1; side += 2) { collarPath(ctx, r, side); rimmed(ctx, pass, C); }
    }
    const t = F.trim(rank, C);
    for (let k = 0; k < 5; k++) {
      const i = TONGUES[k];
      tonguePath(ctx, r, i, walk, time);
      ctx.fillStyle = i % 2 ? C.robe : C.robeLo;
      F.out(ctx, 2.6, C);
      ctx.fill();
      ctx.beginPath(); // Falte gerade nach hinten; Rüstung färbt sie in der Seltenheit
      ctx.moveTo(-r * 0.45, i * r * 0.36);
      ctx.lineTo(-r * (i === 0 ? 1.45 : 1.15), i * r * 0.47 + r * 0.1 * Math.sin(walk + i * 0.8));
      ctx.lineWidth = t ? 1.7 : 1.3;
      ctx.strokeStyle = t || C.fold;
      ctx.stroke();
    }
  }

  function collar(ctx, r, rank, C) {
    const t = F.trim(rank, C);
    for (let side = -1; side <= 1; side += 2) {
      collarPath(ctx, r, side);
      ctx.fillStyle = C.robeHi;
      ctx.fill();
      F.out(ctx, 2.2, C);
      ctx.beginPath();
      ctx.moveTo(r * 0.3, side * r * 0.68);
      ctx.lineTo(-r * 0.24, side * r * 1.26);
      ctx.quadraticCurveTo(-r * 0.28, side * r * 0.8, -r * 0.42, side * r * 0.42);
      ctx.lineWidth = t ? 2.2 : 1.6;
      ctx.strokeStyle = t || C.collarEdge;
      ctx.stroke();
    }
  }

  // Kopf: dunkles Haar mit glänzenden Strähnen, darum die Knochenkrone (Zacken ringsum)
  function head(ctx, r, time, rank, C) {
    const cx = r * 0.05, R0 = r * 0.44;
    const t = F.trim(rank, C);
    ctx.beginPath(); // Kapuze: dunkle Scheibe mit Zipfel nach hinten, trägt die Krone
    ctx.arc(cx, 0, r * 0.68, -2.2, 2.2);
    ctx.quadraticCurveTo(-r * 0.75, r * 0.3, -r * 0.98, 0);
    ctx.quadraticCurveTo(-r * 0.75, -r * 0.3, cx + Math.cos(2.2) * r * 0.68, -Math.sin(2.2) * r * 0.68);
    ctx.closePath();
    ctx.fillStyle = C.hood;
    ctx.fill();
    F.out(ctx, 2.2, C);
    ctx.beginPath();
    for (let k = 0; k < 8; k++) { // Zacken, hinten kürzer
      const a = (TAU * k) / 8;
      const long = k === 0 ? 1.1 : k === 1 || k === 7 ? 0.94 : k === 2 || k === 6 ? 0.84 : 0.7;
      ctx.moveTo(cx + Math.cos(a - 0.24) * R0 * 0.92, Math.sin(a - 0.24) * R0 * 0.92);
      ctx.lineTo(cx + Math.cos(a) * r * long, Math.sin(a) * r * long);
      ctx.lineTo(cx + Math.cos(a + 0.24) * R0 * 0.92, Math.sin(a + 0.24) * R0 * 0.92);
    }
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.fillStyle = C.bone;
    ctx.fill();
    F.dot(ctx, cx, 0, R0, C.hair, C, 2);
    ctx.beginPath(); // Strähnen von vorn nach hinten: Kopfmitte wirkt nicht wie ein Loch
    for (let i = 0; i < 3; i++) { // alle in dieselbe Richtung geschwungen, unterschiedlich lang
      const y0 = (i - 1) * R0 * 0.36;
      ctx.moveTo(cx + R0 * (0.5 - 0.12 * i), y0 - R0 * 0.1);
      ctx.quadraticCurveTo(cx, y0 - R0 * 0.24, cx - R0 * (0.35 + 0.12 * i), y0 + R0 * 0.24);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.hairHi;
    ctx.stroke();
    ctx.beginPath(); // Kronreif
    ctx.arc(cx, 0, R0 - 1.2, 0, TAU);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = t || C.boneLo;
    ctx.stroke();
    if (rank >= 1) {
      const pulse = rank === 3 ? 0.4 * Math.sin(time * TAU * 0.8) : 0;
      F.gem(ctx, cx + R0 - 1, 0, 2.6 + pulse, rank === 3 ? C.mimoHi : rank === 2 ? C.goldHi : C.epicHi, C);
    }
  }

  function sleeve(ctx, r, side, hx, hy, C) {
    ctx.beginPath();
    ctx.moveTo(r * 0.1, side * r * 0.62);
    ctx.lineTo(hx, hy);
    ctx.lineCap = 'round';
    ctx.lineWidth = 8.6;
    ctx.strokeStyle = C.rim;
    ctx.stroke();
    ctx.lineWidth = 6.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.robeHi;
    ctx.stroke();
  }

  // Flamme mit Fuß bei (x, y), Spitze in Richtung ang; size = Länge
  function flame(ctx, x, y, ang, size, time, C) {
    const f = 1 + 0.12 * Math.sin(time * TAU * S().flicker);
    const wob = 0.18 * Math.sin(time * 5.3);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    for (let pass = 0; pass < 2; pass++) {
      const s = size * f * (pass ? 0.52 : 1);
      ctx.beginPath();
      ctx.moveTo(s, wob * s);
      ctx.quadraticCurveTo(s * 0.45, -s * 0.12, s * 0.1, -s * 0.42);
      ctx.quadraticCurveTo(-s * 0.42, -s * 0.3, -s * 0.34, 0);
      ctx.quadraticCurveTo(-s * 0.42, s * 0.3, s * 0.1, s * 0.42);
      ctx.quadraticCurveTo(s * 0.5, s * 0.22, s, wob * s);
      ctx.closePath();
      if (!pass) F.out(ctx, 2.6, C);
      ctx.fillStyle = pass ? C.flameHi : C.flame;
      ctx.fill();
    }
    ctx.restore();
  }

  // Schädel in Blickrichtung +x
  function skull(ctx, x, y, s, eye, C) {
    ctx.beginPath();
    ctx.arc(x, y, s, 0.62, TAU - 0.62);
    ctx.lineTo(x + s * 1.45, y - s * 0.42);
    ctx.lineTo(x + s * 1.45, y + s * 0.42);
    ctx.closePath();
    ctx.fillStyle = C.bone;
    F.out(ctx, 3, C);
    ctx.fill();
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.arc(x + s * 0.42, y - s * 0.42, s * 0.28, 0, TAU);
    ctx.arc(x + s * 0.42, y + s * 0.42, s * 0.28, 0, TAU);
    ctx.fill();
  }

  function swingAngle(progress) {
    const W = S();
    if (progress < 0) return W.rest;
    const from = W.swing[0], to = W.swing[1];
    if (progress < 0.6) { const p = progress / 0.6; return from + (to - from) * (1 - (1 - p) * (1 - p)); }
    return to + (W.rest - to) * ((progress - 0.6) / 0.4);
  }

  // Sichelklinge als Pfad; Griffende (0, 0), Klinge nach +x, Spitze krümmt sich nach innen (−y)
  function sicklePath(ctx, L) {
    ctx.beginPath();
    ctx.moveTo(L * 0.3, L * 0.1);
    ctx.quadraticCurveTo(L * 0.78, L * 0.3, L, -L * 0.12);
    ctx.quadraticCurveTo(L * 1.02, -L * 0.5, L * 0.6, -L * 0.62);
    ctx.quadraticCurveTo(L * 0.8, -L * 0.34, L * 0.68, -L * 0.14);
    ctx.quadraticCurveTo(L * 0.56, L * 0.02, L * 0.3, -L * 0.06);
    ctx.closePath();
  }

  function weapon(ctx, r, base, rank, progress, time, elCol, C) {
    const W = S();
    const hx = r * W.hands[0], hy = r * W.hands[1];
    const t = F.trim(rank, C);
    const eye = elCol || C.soul;
    const L = r * W.weaponLen;
    if (base === 'skull') { // Schädel schwebt vor der offenen Hand, Stoß beim Angriff
      const push = progress >= 0 ? (1 - progress) * r * 0.3 : 0;
      const x = hx + r * 0.42 + push, y = hy - r * 0.05 + 1.2 * Math.sin(time * 3);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.5, 0, TAU);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = t || C.flame;
      ctx.stroke();
      skull(ctx, x, y, r * 0.3, rank === 3 ? C.mimo : eye, C);
      F.dot(ctx, hx, hy, 2.8, C.skin, C, 1.3);
      return;
    }
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(swingAngle(progress));
    ctx.lineJoin = 'round';
    if (base === 'boneStaff') {
      const top = L - r * 0.36;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, 0);
      ctx.lineTo(top, 0);
      ctx.lineCap = 'round';
      ctx.lineWidth = 5.8;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = t || C.bone;
      ctx.stroke();
      F.dot(ctx, -r * 0.85, 0, 2.4, t || C.boneLo, C, 1.2);
      skull(ctx, top, 0, r * 0.27, rank === 3 ? C.mimo : eye, C);
    } else { // Schattenklinge = Sichel
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, 0);
      ctx.lineTo(L * 0.42, 0);
      ctx.lineCap = 'round';
      ctx.lineWidth = 5.4;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = C.grip;
      ctx.stroke();
      sicklePath(ctx, L);
      ctx.fillStyle = C.steel;
      F.out(ctx, 3.4, C);
      ctx.fill();
      ctx.beginPath(); // Schneide außen: hell, in der Farbe der Seltenheit
      ctx.moveTo(L * 0.42, L * 0.13);
      ctx.quadraticCurveTo(L * 0.8, L * 0.2, L * 0.94, -L * 0.14);
      ctx.quadraticCurveTo(L * 0.95, -L * 0.42, L * 0.68, -L * 0.56);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = t || C.steelHi;
      ctx.stroke();
      if (rank === 3) { ctx.lineWidth = 0.9; ctx.strokeStyle = C.mimoHi; ctx.stroke(); }
      F.dot(ctx, L * 0.34, 0, 2.2, rank === 3 ? C.mimoHi : elCol || t || C.boneLo, C, 1.1);
    }
    F.dot(ctx, 0, 0, 2.9, C.skin, C, 1.3);
    ctx.restore();
  }

  // look: Aussehen aus equipmentLook.build (oder null); opts: { time, walk (Laufphase), elCol }
  function drawTop(ctx, look, def, r, progress, opts) {
    const C = S().colors, W = S();
    const time = opts ? opts.time || 0 : 0;
    const walk = opts ? opts.walk || 0 : 0;
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const armor = F.rankOf(look, 'armor');
    const lx = r * W.hands[2], ly = r * W.hands[3];
    ctx.lineJoin = 'round';
    mantle(ctx, r, walk, time, armor, C);
    sleeve(ctx, r, -1, lx - 2, ly, C);
    sleeve(ctx, r, 1, r * W.hands[0] - 2, r * W.hands[1], C);
    collar(ctx, r, armor, C);
    F.dot(ctx, lx, ly, 2.9, C.skin, C, 1.3);
    flame(ctx, lx + r * 0.3, ly, -0.25, r * (progress >= 0 && progress < 0.5 ? 0.72 : 0.6), time, C);
    weapon(ctx, r, wp ? wp.baseId : 'shadowBlade', F.rankOf(look, 'weapon'), progress, time, opts ? opts.elCol : null, C);
    head(ctx, r, time, F.rankOf(look, 'helmet'), C);
  }

  // ---------- Titelfigur von vorn ----------
  function skullFront(ctx, x, y, s, eye, C) { // kleiner Schädel von vorn
    ctx.beginPath();
    ctx.arc(x, y, s, Math.PI * 0.82, Math.PI * 2.18);
    ctx.lineTo(x + s * 0.5, y + s * 1.15);
    ctx.lineTo(x - s * 0.5, y + s * 1.15);
    ctx.closePath();
    ctx.fillStyle = C.bone;
    F.out(ctx, 3, C);
    ctx.fill();
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.arc(x - s * 0.4, y + s * 0.15, s * 0.28, 0, TAU);
    ctx.arc(x + s * 0.4, y + s * 0.15, s * 0.28, 0, TAU);
    ctx.fill();
  }

  function weaponFront(ctx, u, base, rank, time, C) {
    const t = F.trim(rank, C);
    const x = 3.5 * u;
    if (base === 'skull') {
      const y = -7.4 * u + 0.15 * u * Math.sin(time * 2);
      ctx.beginPath();
      ctx.arc(x + 0.3 * u, y + 0.1 * u, 1.65 * u, 0, TAU);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = t || C.flame;
      ctx.stroke();
      skullFront(ctx, x + 0.3 * u, y, 1.05 * u, rank === 3 ? C.mimo : C.soul, C);
      return;
    }
    const staff = base === 'boneStaff';
    ctx.save();
    ctx.translate(x, -5.2 * u);
    ctx.rotate(0.08);
    ctx.beginPath();
    ctx.moveTo(0, staff ? 4.6 * u : 2.2 * u);
    ctx.lineTo(0, staff ? -4.6 * u : -2.6 * u);
    ctx.lineWidth = 0.6 * u + 2.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 0.6 * u;
    ctx.strokeStyle = staff ? t || C.bone : C.grip;
    ctx.stroke();
    if (staff) skullFront(ctx, 0, -5.2 * u, 1.0 * u, rank === 3 ? C.mimo : C.soul, C);
    else { // Sichel: Klinge bogenförmig nach innen über die Schulter
      ctx.beginPath();
      ctx.moveTo(-0.4 * u, -2.2 * u);
      ctx.quadraticCurveTo(2.3 * u, -3.6 * u, 1.0 * u, -6.0 * u);
      ctx.quadraticCurveTo(-0.4 * u, -7.9 * u, -2.8 * u, -7.0 * u);
      ctx.quadraticCurveTo(-0.4 * u, -6.6 * u, 0.0 * u, -4.9 * u);
      ctx.quadraticCurveTo(0.2 * u, -3.6 * u, -0.4 * u, -2.2 * u);
      ctx.closePath();
      ctx.fillStyle = C.steel;
      F.out(ctx, 4, C);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.5 * u, -3.0 * u);
      ctx.quadraticCurveTo(1.7 * u, -4.2 * u, 0.7 * u, -5.8 * u);
      ctx.quadraticCurveTo(-0.3 * u, -7.2 * u, -2.0 * u, -7.05 * u);
      ctx.lineWidth = 0.32 * u;
      ctx.strokeStyle = t || C.steelHi;
      ctx.stroke();
      F.gem(ctx, 0, -2.3 * u, 0.5 * u, t || C.boneLo, C);
    }
    ctx.restore();
  }

  function drawFront(ctx, look, def, x, y, r, time) {
    const C = S().colors;
    const u = r * G.artStyle.mage.frontUnit;
    const t = time || 0;
    const rHelm = F.rankOf(look, 'helmet'), rArm = F.rankOf(look, 'armor'), rWp = F.rankOf(look, 'weapon');
    const tHelm = F.trim(rHelm, C), tArm = F.trim(rArm, C);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const sway = 0.22 * Math.sin(t * 1.1) * u;
    ctx.save();
    ctx.translate(x, y + 1.4 * r);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.0 * u, 0.75 * u, 0, 0, TAU);
    ctx.fill();
    // Mantel: weitet sich nach unten und läuft in Rauchzungen aus
    ctx.beginPath();
    ctx.moveTo(-1.9 * u, -8.2 * u);
    ctx.lineTo(1.9 * u, -8.2 * u);
    ctx.quadraticCurveTo(2.7 * u, -4.4 * u, 4.4 * u + sway, -1.9 * u);
    ctx.quadraticCurveTo(3.4 * u, -1.6 * u, 3.3 * u + sway, -0.1 * u);
    ctx.quadraticCurveTo(2.4 * u, -0.5 * u, 2.0 * u, -1.2 * u);
    ctx.quadraticCurveTo(1.6 * u, -0.2 * u, 0.8 * u + sway, 0.2 * u);
    ctx.quadraticCurveTo(0.5 * u, -0.7 * u, 0, -1.1 * u);
    ctx.quadraticCurveTo(-0.6 * u, -0.1 * u, -1.5 * u + sway, 0.15 * u);
    ctx.quadraticCurveTo(-1.6 * u, -0.8 * u, -2.0 * u, -1.3 * u);
    ctx.quadraticCurveTo(-2.6 * u, -0.6 * u, -3.5 * u + sway, -0.3 * u);
    ctx.quadraticCurveTo(-3.3 * u, -1.6 * u, -4.3 * u + sway, -2.2 * u);
    ctx.quadraticCurveTo(-2.7 * u, -4.4 * u, -1.9 * u, -8.2 * u);
    ctx.closePath();
    ctx.lineWidth = 6.4;
    ctx.strokeStyle = C.rim;
    ctx.stroke();
    ctx.fillStyle = C.robe;
    F.out(ctx, 3, C);
    ctx.fill();
    ctx.beginPath(); // Falten
    for (let s = -1; s <= 1; s += 2) {
      ctx.moveTo(s * 1.5 * u, -6.4 * u);
      ctx.quadraticCurveTo(s * 1.9 * u, -3.8 * u, s * 2.9 * u + sway, -1.5 * u);
    }
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.fold;
    ctx.stroke();
    // Mittelbahn mit Kante in der Seltenheit
    ctx.beginPath();
    ctx.moveTo(-0.9 * u, -7.8 * u);
    ctx.lineTo(0.9 * u, -7.8 * u);
    ctx.lineTo(1.15 * u, -2.2 * u);
    ctx.lineTo(0, -1.2 * u);
    ctx.lineTo(-1.15 * u, -2.2 * u);
    ctx.closePath();
    ctx.fillStyle = C.robeHi;
    ctx.fill();
    F.out(ctx, 2, C);
    F.edge(ctx, 1.3, tArm || C.collarEdge);
    F.rrect(ctx, -1.75 * u, -5.1 * u, 3.5 * u, 0.7 * u, 0.2 * u);
    ctx.fillStyle = C.grip;
    ctx.fill();
    F.out(ctx, 1.8, C);
    F.gem(ctx, 0, -4.75 * u, 0.62 * u, rArm === 3 ? C.mimoHi : tArm || C.flame, C);
    // Waffe (Bildseite rechts), Arme, Seelenflamme in der freien Hand
    weaponFront(ctx, u, wp ? wp.baseId : 'shadowBlade', rWp, t, C);
    F.limb(ctx, -1.9 * u, -7.0 * u, -3.2 * u, -5.5 * u, 1.2 * u, C.robeHi, C);
    F.limb(ctx, 1.9 * u, -7.0 * u, 3.2 * u, -5.4 * u, 1.2 * u, C.robeHi, C);
    F.dot(ctx, -3.5 * u, -5.3 * u, 0.55 * u, C.skin, C, 1.8);
    F.dot(ctx, 3.55 * u, -5.2 * u, 0.55 * u, C.skin, C, 1.8);
    flame(ctx, -3.6 * u, -6.7 * u, -Math.PI / 2, 1.9 * u, t, C);
    // Zwei kleine Schädel schweben neben den Schultern (nur Schmuck, nur auf der Titelfigur)
    skullFront(ctx, -4.4 * u, -10.3 * u + 0.18 * u * Math.sin(t * 1.7), 0.62 * u, C.flame, C);
    if (!wp || wp.baseId !== 'skull') skullFront(ctx, 5.4 * u, -6.4 * u + 0.18 * u * Math.sin(t * 1.7 + 2), 0.62 * u, C.flame, C); // neben, nicht vor der Waffe
    // Kragen: zwei spitze Flügel
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(0, -7.0 * u);
      ctx.lineTo(s * 1.9 * u, -7.5 * u);
      ctx.lineTo(s * 3.3 * u, -10.1 * u);
      ctx.quadraticCurveTo(s * 1.9 * u, -9.2 * u, s * 1.2 * u, -8.6 * u);
      ctx.closePath();
      ctx.fillStyle = C.robeHi;
      ctx.fill();
      F.out(ctx, 2.2, C);
      F.edge(ctx, 1.4, tArm || C.collarEdge);
    }
    // Haar/Kapuze, Gesicht
    ctx.beginPath();
    ctx.moveTo(-1.9 * u, -8.0 * u);
    ctx.quadraticCurveTo(-2.6 * u, -11.6 * u, 0, -11.9 * u);
    ctx.quadraticCurveTo(2.6 * u, -11.6 * u, 1.9 * u, -8.0 * u);
    ctx.quadraticCurveTo(0, -7.3 * u, -1.9 * u, -8.0 * u);
    ctx.closePath();
    ctx.fillStyle = C.hair;
    ctx.fill();
    F.out(ctx, 2.4, C);
    F.face(ctx, 0, -9.3 * u, u, C);
    ctx.beginPath(); // Pony
    ctx.moveTo(-1.6 * u, -9.2 * u);
    ctx.quadraticCurveTo(-1.5 * u, -11.2 * u, 0, -11.2 * u);
    ctx.quadraticCurveTo(1.5 * u, -11.2 * u, 1.6 * u, -9.2 * u);
    ctx.lineTo(0.9 * u, -10.1 * u);
    ctx.lineTo(0.35 * u, -9.75 * u);
    ctx.lineTo(-0.2 * u, -10.2 * u);
    ctx.lineTo(-0.9 * u, -9.8 * u);
    ctx.closePath();
    ctx.fillStyle = C.hair;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-1.1 * u, -10.3 * u);
    ctx.lineTo(-0.7 * u, -10.8 * u);
    ctx.moveTo(0.2 * u, -10.3 * u);
    ctx.lineTo(0.5 * u, -10.8 * u);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = C.hairHi;
    ctx.stroke();
    // Knochenkrone: fünf Zacken, die mittlere am höchsten
    ctx.beginPath();
    ctx.moveTo(-2.2 * u, -10.7 * u);
    ctx.lineTo(-2.8 * u, -13.2 * u);
    ctx.lineTo(-1.75 * u, -12.0 * u);
    ctx.lineTo(-1.4 * u, -14.0 * u);
    ctx.lineTo(-0.68 * u, -12.3 * u);
    ctx.lineTo(0, -14.9 * u);
    ctx.lineTo(0.68 * u, -12.3 * u);
    ctx.lineTo(1.4 * u, -14.0 * u);
    ctx.lineTo(1.75 * u, -12.0 * u);
    ctx.lineTo(2.8 * u, -13.2 * u);
    ctx.lineTo(2.2 * u, -10.7 * u);
    ctx.quadraticCurveTo(0, -11.6 * u, -2.2 * u, -10.7 * u);
    ctx.closePath();
    F.out(ctx, 4.4, C);
    ctx.fillStyle = C.bone;
    ctx.fill();
    ctx.beginPath(); // Reif
    ctx.moveTo(-2.15 * u, -11.0 * u);
    ctx.quadraticCurveTo(0, -11.95 * u, 2.15 * u, -11.0 * u);
    ctx.lineWidth = 0.42 * u;
    ctx.strokeStyle = tHelm || C.boneLo;
    ctx.stroke();
    F.gem(ctx, 0, -12.1 * u, 0.55 * u, rHelm === 3 ? C.mimoHi : rHelm === 2 ? C.goldHi : rHelm === 1 ? C.epicHi : C.flame, C);
    ctx.restore();
  }

  G.necromancerLook = Object.freeze({ drawTop, drawFront });
})();
