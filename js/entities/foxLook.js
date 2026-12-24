// Geistfüchsin von vorn (seit 0.7 F7): Titelfigur mit Gesicht, weißem Haar, großen Fuchsohren, Karminkragen mit Goldborte, weißem
// Gewand und Fuchsfeuer in den Händen. Die Draufsicht im Spiel bleibt in js/entities/classVisuals.js (freigegebene Figur,
// art-direction.md 12.1); der Schweiffächer kommt von dort (classVisuals.foxTailFan), Anzahl und Form sind dieselben.
// Live gezeichnet, keine Allokationen pro Bild; Farben in G.artStyle.foxspirit.colors, Helfer in G.drawKit.fig.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const F = G.drawKit.fig;

  function fire(ctx, x, y, s, time, C) { // Fuchsfeuer: Flamme nach oben, heller Kern
    G.drawKit.groundGlow(ctx, x, y - s * 0.3, s * 2.4, C.fire, 0.55);
    const f = 1 + 0.08 * Math.sin(time * 6 + x);
    for (let pass = 0; pass < 2; pass++) {
      const k = pass ? 0.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.12 * Math.sin(time * 4), y - s * 1.45 * f * k);
      ctx.quadraticCurveTo(x + s * 0.85 * k, y - s * 0.3 * k, x + s * 0.62 * k, y + s * 0.25 * k);
      ctx.quadraticCurveTo(x, y + s * 0.95 * k, x - s * 0.62 * k, y + s * 0.25 * k);
      ctx.quadraticCurveTo(x - s * 0.8 * k, y - s * 0.4 * k, x + s * 0.12 * Math.sin(time * 4), y - s * 1.45 * f * k);
      ctx.closePath();
      if (!pass) F.out(ctx, 3, C);
      ctx.fillStyle = pass ? C.fireHi : C.fire;
      ctx.fill();
    }
  }

  function weaponFront(ctx, u, base, rank, time, C) { // Hand auf Bildseite rechts bei (3,3 u; −5,2 u)
    const t = F.trim(rank, C);
    const x = 3.4 * u, y = -5.2 * u;
    if (base === 'bellStaff') {
      ctx.beginPath();
      ctx.moveTo(x + 0.3 * u, -0.5 * u);
      ctx.lineTo(x + 0.3 * u, -10.6 * u);
      ctx.lineWidth = 0.5 * u + 2.6;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.lineWidth = 0.5 * u;
      ctx.strokeStyle = C.lacquer;
      ctx.stroke();
      const sw = 0.12 * Math.sin(time * 2) * u;
      for (let s = -1; s <= 1; s += 2) { // zwei Glöckchen an einem Bügel
        ctx.beginPath();
        ctx.moveTo(x + 0.3 * u, -10.6 * u);
        ctx.quadraticCurveTo(x + (0.3 + s * 1.2) * u, -11.6 * u, x + (0.3 + s * 1.25) * u + sw, -10.0 * u);
        ctx.lineWidth = 2;
        ctx.strokeStyle = t || C.gold;
        ctx.stroke();
        F.dot(ctx, x + (0.3 + s * 1.25) * u + sw, -9.6 * u, 0.55 * u, t || C.gold, C, 1.8);
        F.dot(ctx, x + (0.3 + s * 1.25) * u + sw, -9.35 * u, 0.12 * u, C.outline, C, 0.5);
      }
      F.gem(ctx, x + 0.3 * u, -11.0 * u, 0.5 * u, rank === 3 ? C.mimoHi : t || C.fire, C);
      return;
    }
    if (base === 'foxMask') {
      const mx = x + 0.7 * u, my = y - 0.5 * u + 0.12 * u * Math.sin(time * 2);
      ctx.beginPath();
      ctx.moveTo(mx, my + 1.5 * u);
      ctx.quadraticCurveTo(mx + 1.3 * u, my + 0.7 * u, mx + 1.25 * u, my - 0.5 * u);
      ctx.lineTo(mx + 1.35 * u, my - 1.8 * u);
      ctx.lineTo(mx + 0.5 * u, my - 1.05 * u);
      ctx.lineTo(mx - 0.5 * u, my - 1.05 * u);
      ctx.lineTo(mx - 1.35 * u, my - 1.8 * u);
      ctx.lineTo(mx - 1.25 * u, my - 0.5 * u);
      ctx.quadraticCurveTo(mx - 1.3 * u, my + 0.7 * u, mx, my + 1.5 * u);
      ctx.closePath();
      ctx.fillStyle = C.robe;
      ctx.fill();
      F.out(ctx, 2.4, C);
      F.edge(ctx, 1.4, t || C.gold);
      ctx.beginPath(); // Augenschlitze und karminrote Zeichnung
      for (let s = -1; s <= 1; s += 2) {
        ctx.moveTo(mx + s * 0.3 * u, my + 0.1 * u);
        ctx.lineTo(mx + s * 0.85 * u, my - 0.25 * u);
      }
      ctx.lineWidth = 0.26 * u;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      F.gem(ctx, mx, my - 0.55 * u, 0.28 * u, C.collar, C);
      return;
    }
    // Geisterfächer, geöffnet nach oben außen
    ctx.save();
    ctx.translate(x + 0.2 * u, y);
    ctx.rotate(0.35 + 0.05 * Math.sin(time * 1.6));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 3.0 * u, -Math.PI * 0.86, -Math.PI * 0.2);
    ctx.closePath();
    ctx.fillStyle = C.robe;
    ctx.fill();
    F.out(ctx, 2.4, C);
    ctx.beginPath();
    for (let i = 1; i < 6; i++) {
      const a = -Math.PI * 0.86 + (Math.PI * 0.66 * i) / 6;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 2.9 * u, Math.sin(a) * 2.9 * u);
    }
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = C.hairLine;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.7 * u, -Math.PI * 0.85, -Math.PI * 0.21);
    ctx.lineWidth = 0.42 * u;
    ctx.strokeStyle = t || C.fire;
    ctx.stroke();
    ctx.restore();
  }

  // Stehender Karminkragen mit Goldborte (Kragen A), liegt über den Strähnen; ab Legendär zweite Goldlinie
  function collar(ctx, u, rank, C) {
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(0, -6.5 * u);
      ctx.lineTo(s * 2.1 * u, -6.7 * u);
      ctx.lineTo(s * 3.7 * u, -8.9 * u);
      ctx.quadraticCurveTo(s * 2.5 * u, -8.4 * u, s * 1.3 * u, -7.75 * u);
      ctx.quadraticCurveTo(s * 0.6 * u, -7.45 * u, 0, -7.4 * u);
      ctx.closePath();
      ctx.fillStyle = C.collar;
      ctx.fill();
      F.out(ctx, 2.2, C);
      F.edge(ctx, 1.4, rank === 3 ? C.mimo : C.gold);
      if (rank >= 2) {
        ctx.beginPath();
        ctx.moveTo(s * 0.7 * u, -7.0 * u);
        ctx.lineTo(s * 1.9 * u, -7.2 * u);
        ctx.lineTo(s * 2.9 * u, -8.25 * u);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = rank === 3 ? C.mimoHi : C.goldHi;
        ctx.stroke();
      }
    }
  }

  // figure: Schweife der lebenden Figur (player.foxLook) oder null = ruhige Haltung mit 5 Schweifen
  function drawFront(ctx, look, def, x, y, r, time, figure) {
    const C = G.artStyle.foxspirit.colors;
    const u = r * G.artStyle.mage.frontUnit;
    const t = time || 0;
    const rHelm = F.rankOf(look, 'helmet'), rArm = F.rankOf(look, 'armor'), rWp = F.rankOf(look, 'weapon');
    const tHelm = F.trim(rHelm, C), tArm = F.trim(rArm, C);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const sway = 0.2 * Math.sin(t * 1.1) * u;
    ctx.save();
    ctx.translate(x, y + 1.4 * r);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.0 * u, 0.75 * u, 0, 0, TAU);
    ctx.fill();
    // Schweiffächer hinter dem Körper, nach oben geöffnet
    ctx.save();
    ctx.translate(0, -6.6 * u);
    ctx.rotate(Math.PI + 0.02 * Math.sin(t * 1.3));
    ctx.scale(u * 0.205, u * 0.205);
    G.classVisuals.foxTailFan(ctx, figure, t);
    ctx.restore();
    // Langes Haar hinter dem Körper
    ctx.beginPath();
    ctx.moveTo(-2.1 * u, -10.4 * u);
    ctx.quadraticCurveTo(-3.3 * u, -7.0 * u, -2.6 * u + sway * 0.6, -3.6 * u);
    ctx.lineTo(-1.2 * u, -5.0 * u);
    ctx.lineTo(1.2 * u, -5.0 * u);
    ctx.lineTo(2.6 * u + sway * 0.6, -3.6 * u);
    ctx.quadraticCurveTo(3.3 * u, -7.0 * u, 2.1 * u, -10.4 * u);
    ctx.closePath();
    ctx.fillStyle = C.hairShade;
    ctx.fill();
    F.out(ctx, 2.2, C);
    // Füße
    for (let s = -1; s <= 1; s += 2) {
      F.rrect(ctx, s * 0.95 * u - 0.7 * u, -1.0 * u, 1.4 * u, 1.0 * u, 0.4 * u);
      ctx.fillStyle = C.shoe;
      ctx.fill();
      F.out(ctx, 1.8, C);
    }
    // Gewand: weiß, weit fallend, Mittelbahn mit Kante
    ctx.beginPath();
    ctx.moveTo(-1.5 * u, -8.0 * u);
    ctx.lineTo(1.5 * u, -8.0 * u);
    ctx.quadraticCurveTo(1.7 * u, -5.0 * u, 3.0 * u + sway, -0.9 * u);
    ctx.quadraticCurveTo(1.5 * u, -0.3 * u, 0, -0.7 * u);
    ctx.quadraticCurveTo(-1.5 * u, -0.3 * u, -3.0 * u + sway, -0.9 * u);
    ctx.quadraticCurveTo(-1.7 * u, -5.0 * u, -1.5 * u, -8.0 * u);
    ctx.closePath();
    ctx.fillStyle = rArm === 3 ? C.robeMimo : C.robe;
    ctx.fill();
    F.out(ctx, 2.4, C);
    F.edge(ctx, 1.4, tArm || C.hem);
    ctx.beginPath(); // Falten
    for (let s = -1; s <= 1; s += 2) {
      ctx.moveTo(s * 0.9 * u, -4.2 * u);
      ctx.quadraticCurveTo(s * 1.1 * u, -2.6 * u, s * 1.7 * u + sway, -1.2 * u);
    }
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = C.hairLine;
    ctx.stroke();
    F.rrect(ctx, -1.6 * u, -5.3 * u, 3.2 * u, 0.9 * u, 0.25 * u); // Schärpe
    ctx.fillStyle = C.sash;
    ctx.fill();
    F.out(ctx, 1.8, C);
    F.gem(ctx, 0, -4.85 * u, 0.58 * u, rArm === 3 ? C.mimoHi : tArm || C.fire, C);
    const base = wp ? wp.baseId : null;
    if (base) weaponFront(ctx, u, base, rWp, t, C);
    // Weite Ärmel, Hände, Fuchsfeuer (in der Waffenhand nur ohne Waffe)
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(s * 1.4 * u, -7.7 * u);
      ctx.quadraticCurveTo(s * 3.0 * u, -7.2 * u, s * 3.8 * u, -5.4 * u);
      ctx.lineTo(s * 2.7 * u, -4.2 * u);
      ctx.quadraticCurveTo(s * 2.0 * u, -5.6 * u, s * 1.3 * u, -6.0 * u);
      ctx.closePath();
      ctx.fillStyle = C.robe;
      ctx.fill();
      F.out(ctx, 2.2, C);
      F.edge(ctx, 1.2, tArm || C.hem);
      F.dot(ctx, s * 3.45 * u, -5.0 * u, 0.52 * u, C.skin, C, 1.8);
      if (s < 0 || !base) fire(ctx, s * 3.6 * u, -6.4 * u, 0.85 * u, t, C);
    }
    // Ohren
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(s * 0.35 * u, -11.6 * u);
      ctx.quadraticCurveTo(s * 1.5 * u, -13.3 * u, s * 2.85 * u, -13.9 * u);
      ctx.quadraticCurveTo(s * 3.25 * u, -11.9 * u, s * 2.35 * u, -9.9 * u);
      ctx.closePath();
      ctx.fillStyle = C.hair;
      ctx.fill();
      F.out(ctx, 2.4, C);
      ctx.beginPath();
      ctx.moveTo(s * 1.0 * u, -11.6 * u);
      ctx.quadraticCurveTo(s * 1.8 * u, -12.7 * u, s * 2.55 * u, -13.1 * u);
      ctx.quadraticCurveTo(s * 2.7 * u, -11.9 * u, s * 2.1 * u, -10.7 * u);
      ctx.closePath();
      ctx.fillStyle = C.earInner;
      ctx.fill();
    }
    // Haar, Gesicht, Pony, Seitensträhnen
    ctx.beginPath();
    ctx.ellipse(0, -9.7 * u, 2.3 * u, 2.3 * u, 0, 0, TAU);
    ctx.fillStyle = C.hair;
    ctx.fill();
    F.out(ctx, 2.4, C);
    F.face(ctx, 0, -9.1 * u, u, C);
    ctx.beginPath();
    ctx.moveTo(-1.75 * u, -8.7 * u);
    ctx.quadraticCurveTo(-2.0 * u, -11.6 * u, 0, -11.7 * u);
    ctx.quadraticCurveTo(2.0 * u, -11.6 * u, 1.75 * u, -8.7 * u);
    ctx.quadraticCurveTo(1.45 * u, -9.6 * u, 0.95 * u, -9.9 * u);
    ctx.lineTo(0.55 * u, -9.5 * u);
    ctx.lineTo(0, -10.0 * u);
    ctx.lineTo(-0.55 * u, -9.5 * u);
    ctx.lineTo(-0.95 * u, -9.9 * u);
    ctx.quadraticCurveTo(-1.45 * u, -9.6 * u, -1.75 * u, -8.7 * u);
    ctx.closePath();
    ctx.fillStyle = C.hair;
    ctx.fill();
    ctx.beginPath();
    for (let s = -1; s <= 1; s += 2) {
      ctx.moveTo(s * 0.35 * u, -11.6 * u);
      ctx.quadraticCurveTo(s * 0.9 * u, -11.0 * u, s * 0.95 * u, -10.1 * u);
    }
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = C.hairLine;
    ctx.stroke();
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(s * 1.75 * u, -10.4 * u);
      ctx.quadraticCurveTo(s * 2.75 * u, -9.0 * u, s * 2.45 * u + sway * 0.4, -6.4 * u);
      ctx.quadraticCurveTo(s * 1.95 * u, -7.4 * u, s * 1.6 * u, -8.6 * u);
      ctx.closePath();
      ctx.fillStyle = C.hair;
      ctx.fill();
      F.out(ctx, 1.4, C);
      if (tHelm) F.dot(ctx, s * 2.35 * u, -9.6 * u, 0.3 * u, tHelm, C, 1.2); // Ohrring in der Seltenheit des Helms
    }
    collar(ctx, u, rArm, C);
    // Stirnmarke, mit Helm ein Stirnreif
    if (tHelm) {
      ctx.beginPath();
      ctx.arc(0, -9.7 * u, 2.05 * u, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.lineWidth = 0.32 * u;
      ctx.strokeStyle = tHelm;
      ctx.stroke();
    }
    F.gem(ctx, 0, -11.0 * u, 0.42 * u, rHelm === 3 ? C.mimoHi : rHelm === 2 ? C.goldHi : rHelm === 1 ? C.epicHi : C.gold, C);
    ctx.restore();
  }

  G.foxLook = Object.freeze({ drawFront });
})();
