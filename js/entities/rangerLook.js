// Waldläufer (seit 0.7 F4): Draufsicht und Titelfigur von vorn. Tropfen-Kapuze mit Spitze nach hinten, Blattumhang, Köcher mit
// Federn, Bogen quer vor der Figur. Ausrüstung ändert nur Kantenfarbe und Material (Episch Violett, Legendär Gold, MIMO Türkis-Weiß),
// nie die Klassenform. Lokale Koordinaten: +x = Blickrichtung, +y = rechte Hand (Aufrufer hat verschoben und gedreht).
// Trefferfläche bleibt der Radius; Bogen und Pfeil reichen nie weiter als artStyle.ranger.reach × Radius.
// Wird live gezeichnet (wenige Pfade, keine Allokationen pro Bild); Farben/Maße in G.artStyle.ranger, Helfer in G.drawKit.fig.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const F = G.drawKit.fig;
  const S = () => G.artStyle.ranger;

  // Blatt von (0, 0) nach +x: Länge len, halbe Breite w
  function leafPath(ctx, len, w) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -w * 1.5, len, 0);
    ctx.quadraticCurveTo(len * 0.45, w * 1.5, 0, 0);
    ctx.closePath();
  }

  function cape(ctx, r, walk, time, rank, C) {
    const t = F.trim(rank, C);
    for (let k = 0; k < 3; k++) {
      const side = k === 2 ? 0 : k * 2 - 1; // außen zuerst, Mitte oben
      ctx.save();
      ctx.translate(-r * 0.3, side * r * 0.38);
      ctx.rotate(Math.PI - side * 0.42 + 0.13 * Math.sin(walk + side * 0.9) + 0.03 * Math.sin(time * 1.3 + side));
      const len = r * (side ? 1.3 : 1.6);
      leafPath(ctx, len, r * (side ? 0.4 : 0.44));
      ctx.fillStyle = side ? C.leafLo : C.leaf;
      ctx.fill();
      F.out(ctx, 2.4, C);
      F.edge(ctx, 1.3, t);
      ctx.beginPath();
      ctx.moveTo(len * 0.4, 0);
      ctx.lineTo(len * 0.88, 0);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = C.vein;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Köcher schräg über der linken Schulter, Federn ragen nach hinten außen heraus
  function quiver(ctx, r, C) {
    ctx.save();
    ctx.translate(-r * 0.42, -r * 0.72);
    ctx.rotate(-2.35);
    ctx.beginPath();
    ctx.rect(-r * 0.35, -r * 0.25, r * 0.85, r * 0.5);
    ctx.fillStyle = C.quiver;
    ctx.fill();
    F.out(ctx, 2.2, C);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(r * (0.72 - 0.08 * Math.abs(i)), i * r * 0.19, r * 0.24, r * 0.1, 0, 0, TAU);
      ctx.fillStyle = C.feather;
      ctx.fill();
      F.out(ctx, 1.3, C);
    }
    ctx.restore();
  }

  function shoulders(ctx, r, rank, C) {
    ctx.beginPath();
    ctx.ellipse(-r * 0.05, 0, r * 0.52, r * 0.84, 0, 0, TAU);
    ctx.fillStyle = C.tunic;
    ctx.fill();
    F.out(ctx, 2.4, C);
    const t = F.trim(rank, C);
    if (!t) return;
    for (let side = -1; side <= 1; side += 2) { // Kante nur außen an den Schultern
      ctx.beginPath();
      ctx.ellipse(-r * 0.05, 0, r * 0.52 - 1.4, r * 0.84 - 1.4, 0, side * Math.PI / 2 - 0.75, side * Math.PI / 2 + 0.75);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = t;
      ctx.stroke();
    }
  }

  function hood(ctx, r, walk, time, rank, C) {
    const R0 = r * 0.6, cx = r * 0.1;
    const tipY = r * 0.12 * Math.sin(walk);
    const a = Math.PI * 0.6;
    const ex = cx + Math.cos(a) * R0, ey = Math.sin(a) * R0;
    ctx.beginPath();
    ctx.arc(cx, 0, R0, -a, a);
    ctx.quadraticCurveTo(-r * 0.62, r * 0.42, -r * 1.12, tipY);
    ctx.quadraticCurveTo(-r * 0.62, -r * 0.42, ex, -ey);
    ctx.closePath();
    ctx.fillStyle = C.hood;
    ctx.fill();
    F.out(ctx, 2.4, C);
    ctx.beginPath(); // Schattenseite (rechts) und Naht zur Spitze
    ctx.moveTo(cx + R0 * 0.6, 0);
    ctx.quadraticCurveTo(-r * 0.1, r * 0.04, -r * 1.0, tipY);
    ctx.quadraticCurveTo(-r * 0.55, r * 0.34, ex, ey - 1.2);
    ctx.quadraticCurveTo(cx + R0 * 0.62, r * 0.42, cx + R0 * 0.6, 0);
    ctx.closePath();
    ctx.fillStyle = C.hoodLo;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, 0, R0 * 0.62, Math.PI * 1.08, Math.PI * 1.62);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = C.hoodHi;
    ctx.stroke();
    ctx.beginPath(); // heller Rand rundum: hebt die Kapuze von Umhang und Waldboden ab
    ctx.moveTo(ex, ey - 2);
    ctx.quadraticCurveTo(-r * 0.58, r * 0.32, -r * 0.98, tipY);
    ctx.quadraticCurveTo(-r * 0.58, -r * 0.32, ex, 2 - ey);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = C.hoodHi;
    ctx.stroke();
    ctx.beginPath(); // Saum vorn: hellgrün, mit Helm in der Farbe der Seltenheit
    ctx.arc(cx, 0, R0 - 2, -1.05, 1.05);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = F.trim(rank, C) || C.hem;
    ctx.stroke();
    if (rank >= 2) { // Stein an der Stirn (Legendär/MIMO)
      ctx.beginPath();
      ctx.moveTo(cx + R0 - 0.5, 0);
      ctx.lineTo(cx + R0 - 4.2, -2.6);
      ctx.lineTo(cx + R0 - 7.4, 0);
      ctx.lineTo(cx + R0 - 4.2, 2.6);
      ctx.closePath();
      ctx.fillStyle = rank === 3 ? C.mimoHi : C.goldHi;
      ctx.fill();
      F.out(ctx, 1.1, C);
    }
  }

  // Angriffstempo: bei sehr schnellen Schüssen bewegt sich die Sehne weniger, damit nichts zappelt
  function calm(interval) {
    return interval > 0 ? Math.max(0.35, Math.min(1, interval / 0.3)) : 1;
  }
  // Spannung der Sehne: in Ruhe gespannt; direkt nach dem Schuss (progress 0) schnellt sie vor und spannt sich wieder
  function pullOf(progress, k) {
    if (progress < 0) return 1;
    const p = Math.min(1, progress);
    return 1 - k * (1 - p * p * (3 - 2 * p));
  }

  // Schulter → Ellbogen (ragt seitlich neben der Kapuze heraus) → Hand; Unterarm mit brauner Armschiene
  function arm(ctx, x0, y0, xe, ye, x1, y1, C) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(xe, ye);
    ctx.lineTo(x1, y1);
    ctx.lineCap = 'round';
    ctx.lineWidth = 6.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 3.8;
    ctx.strokeStyle = C.sleeve;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(xe + (x1 - xe) * 0.25, ye + (y1 - ye) * 0.25);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = C.woodHi;
    ctx.stroke();
  }
  function hand(ctx, x, y, C) {
    ctx.beginPath();
    ctx.arc(x, y, 2.7, 0, TAU);
    ctx.fillStyle = C.skin;
    ctx.fill();
    F.out(ctx, 1.3, C);
  }

  // base: bow | longbow | crossbow. pull 0 … 1, loaded = Pfeil liegt auf, tipCol = Farbe der Pfeilspitze (Element der Waffe)
  function weapon(ctx, r, base, rank, pull, loaded, tipCol, C) {
    const W = S();
    const cross = base === 'crossbow';
    const t = F.trim(rank, C);
    const wood = t || (cross ? C.metal : C.wood);
    const span = r * (cross ? W.span.crossbow : base === 'longbow' ? W.span.longbow : W.span.bow);
    const bx = r * (cross ? 1.75 : 1.45);
    const back = r * (cross ? 0.16 : 0.35); // Bogenenden hinter dem Griff
    const sx = bx - back - pull * r * 0.32; // gespannt liegt die Zughand gerade noch vor der Kapuze
    const hx = cross ? r * 0.86 : sx; // rechte Hand: Sehne bzw. Abzug der Armbrust
    arm(ctx, r * 0.05, r * 0.62, r * (cross ? 0.55 : 0.5 - 0.12 * pull), r * (cross ? 0.8 : 0.82 + 0.14 * pull), hx, r * (cross ? 0.2 : 0.06), C);
    arm(ctx, r * 0.05, -r * 0.62, r * 0.75, -r * (cross ? 0.72 : 0.6), cross ? r * 1.2 : bx - 2, -r * (cross ? 0.22 : 0.08), C);
    if (cross) { // Schaft in Zielrichtung
      ctx.beginPath();
      ctx.rect(r * 0.5, -2.8, bx + 3 - r * 0.5, 5.6);
      ctx.fillStyle = C.woodHi;
      ctx.fill();
      F.out(ctx, 2, C);
    }
    ctx.beginPath(); // Sehne unter dem Bogen
    ctx.moveTo(bx - back, -span);
    ctx.lineTo(sx, 0);
    ctx.lineTo(bx - back, span);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = rank === 3 ? C.mimoHi : C.string;
    ctx.stroke();
    ctx.beginPath(); // Wurfarme
    ctx.moveTo(bx - back, -span);
    const curve = r * (cross ? 0.1 : 0.2); // Armbrust: breiter flacher Querbügel
    ctx.quadraticCurveTo(bx + curve, -span * 0.62, bx, 0);
    ctx.quadraticCurveTo(bx + curve, span * 0.62, bx - back, span);
    ctx.lineCap = 'round';
    ctx.lineWidth = cross ? 5.4 : 6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = cross ? 3 : 3.6;
    ctx.strokeStyle = wood;
    ctx.stroke();
    if (rank >= 1) { // heller Kern: Stufe auch klein sichtbar
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = rank === 3 ? C.mimoHi : rank === 2 ? C.goldHi : C.epicHi;
      ctx.stroke();
    }
    for (let side = -1; side <= 1; side += 2) { // Bogenenden: Horn, bei der Armbrust Metall
      ctx.beginPath();
      ctx.arc(bx - back, side * span, 2.1, 0, TAU);
      ctx.fillStyle = rank === 3 ? C.mimoHi : cross ? C.arrowHead : C.feather;
      ctx.fill();
      F.out(ctx, 1.1, C);
    }
    if (loaded) {
      const tip = r * W.arrowTip;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(tip - 5, 0);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = C.arrow;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tip, 0);
      ctx.lineTo(tip - 7, -3.2);
      ctx.lineTo(tip - 5.4, 0);
      ctx.lineTo(tip - 7, 3.2);
      ctx.closePath();
      ctx.fillStyle = rank === 3 ? C.mimoHi : tipCol || C.arrowHead; // MIMO-Waffe: türkis-weiß
      ctx.fill();
      F.out(ctx, 1.3, C);
    }
    hand(ctx, cross ? r * 1.2 : bx - 1, -r * (cross ? 0.24 : 0.05), C);
    hand(ctx, hx, r * (cross ? 0.22 : 0.05), C);
  }

  // look: Aussehen aus equipmentLook.build (oder null = ohne Ausrüstung); opts: { time, walk (Laufphase), interval, elCol }
  function drawTop(ctx, look, def, r, progress, opts) {
    const C = S().colors;
    const time = opts ? opts.time || 0 : 0;
    const walk = opts ? opts.walk || 0 : 0;
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const armor = F.rankOf(look, 'armor');
    const k = calm(opts ? opts.interval : 0);
    ctx.lineJoin = 'round';
    cape(ctx, r, walk, time, armor, C);
    quiver(ctx, r, C);
    shoulders(ctx, r, armor, C);
    weapon(ctx, r, wp ? wp.baseId : 'bow', F.rankOf(look, 'weapon'), pullOf(progress, k),
      progress < 0 || progress > S().nockFrom || k < 0.6, opts ? opts.elCol : null, C);
    hood(ctx, r, walk, time, F.rankOf(look, 'helmet'), C);
  }

  // ---------- Titelfigur von vorn ----------
  function bowFront(ctx, u, base, rank, C) {
    const t = F.trim(rank, C);
    const h = (base === 'longbow' ? 5.0 : 4.0) * u;
    const cx = 3.3 * u, cy = -5.3 * u;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.14);
    ctx.beginPath();
    ctx.moveTo(-0.5 * u, -h);
    ctx.lineTo(-0.5 * u, h);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = rank === 3 ? C.mimoHi : C.string;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.5 * u, -h);
    ctx.quadraticCurveTo(1.9 * u, -h * 0.55, 1.05 * u, 0);
    ctx.quadraticCurveTo(1.9 * u, h * 0.55, -0.5 * u, h);
    ctx.lineWidth = 0.6 * u + 2.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 0.6 * u;
    ctx.strokeStyle = t || C.wood;
    ctx.stroke();
    ctx.lineWidth = 0.2 * u;
    ctx.strokeStyle = rank === 3 ? C.mimoHi : rank === 2 ? C.goldHi : rank === 1 ? C.epicHi : C.woodHi;
    ctx.stroke();
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.arc(-0.5 * u, s * h, 0.32 * u, 0, TAU);
      ctx.fillStyle = rank === 3 ? C.mimoHi : C.feather;
      ctx.fill();
      F.out(ctx, 1.4, C);
    }
    ctx.restore();
  }

  // Armbrust schräg vor dem Körper, beide Hände am Schaft: Schaft, breiter flacher Bügel an der Spitze, Sehne, Bolzen
  function crossbowFront(ctx, u, rank, C) {
    ctx.save();
    ctx.translate(0.4 * u, -5.0 * u);
    ctx.rotate(0.72);
    F.rrect(ctx, -0.5 * u, -3.6 * u, 1.0 * u, 6.6 * u, 0.3 * u);
    ctx.fillStyle = C.wood;
    ctx.fill();
    F.out(ctx, 2.2, C);
    ctx.beginPath();
    ctx.moveTo(-2.7 * u, -2.5 * u);
    ctx.lineTo(0, -1.3 * u);
    ctx.lineTo(2.7 * u, -2.5 * u);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = rank === 3 ? C.mimoHi : C.string;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2.7 * u, -2.5 * u);
    ctx.quadraticCurveTo(-1.5 * u, -3.4 * u, 0, -3.4 * u);
    ctx.quadraticCurveTo(1.5 * u, -3.4 * u, 2.7 * u, -2.5 * u);
    ctx.lineWidth = 0.65 * u + 2.8;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 0.65 * u;
    ctx.strokeStyle = F.trim(rank, C) || C.metal;
    ctx.stroke();
    ctx.beginPath(); // Bolzen
    ctx.moveTo(0, -1.4 * u);
    ctx.lineTo(0, -4.4 * u);
    ctx.lineWidth = 0.22 * u;
    ctx.strokeStyle = C.arrow;
    ctx.stroke();
    F.gem(ctx, 0, -4.6 * u, 0.4 * u, rank === 3 ? C.mimoHi : C.arrowHead, C);
    F.dot(ctx, 0, -0.6 * u, 0.55 * u, C.skin, C, 1.8);
    F.dot(ctx, 0.1 * u, 1.9 * u, 0.55 * u, C.skin, C, 1.8);
    ctx.restore();
  }

  function leafAt(ctx, x, y, ang, len, w, fill, t, C) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    leafPath(ctx, len, w);
    ctx.fillStyle = fill;
    ctx.fill();
    F.out(ctx, 2, C);
    F.edge(ctx, 1.1, t);
    ctx.beginPath();
    ctx.moveTo(len * 0.25, 0);
    ctx.lineTo(len * 0.8, 0);
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.vein;
    ctx.stroke();
    ctx.restore();
  }

  // Titel, Klassenwahl-Detail: steht mit Blick zum Spieler, Bogen in der Hand (Bildseite rechts), u = r × artStyle.mage.frontUnit
  function drawFront(ctx, look, def, x, y, r, time) {
    const C = S().colors;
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
    ctx.ellipse(0, 0, 3.8 * u, 0.75 * u, 0, 0, TAU);
    ctx.fill();
    // Köcher über der Schulter (Bildseite links), Federn nach oben
    ctx.save();
    ctx.translate(-2.7 * u, -7.9 * u);
    ctx.rotate(-0.42);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 0.55 * u, -2.5 * u + Math.abs(i) * 0.25 * u, 0.32 * u, 0.85 * u, 0, 0, TAU);
      ctx.fillStyle = C.feather;
      ctx.fill();
      F.out(ctx, 1.6, C);
    }
    F.rrect(ctx, -0.95 * u, -1.8 * u, 1.9 * u, 3.6 * u, 0.3 * u);
    ctx.fillStyle = C.quiver;
    ctx.fill();
    F.out(ctx, 2.2, C);
    ctx.restore();
    // Umhang hinter dem Körper: Saum aus Blattspitzen
    ctx.beginPath();
    ctx.moveTo(-2.0 * u, -8.4 * u);
    ctx.lineTo(2.0 * u, -8.4 * u);
    ctx.quadraticCurveTo(3.7 * u, -5.0 * u, 3.5 * u + sway, -1.5 * u);
    ctx.lineTo(2.4 * u + sway, -2.5 * u);
    ctx.lineTo(1.4 * u + sway, -1.1 * u);
    ctx.lineTo(0, -2.4 * u);
    ctx.lineTo(-1.4 * u + sway, -1.1 * u);
    ctx.lineTo(-2.4 * u + sway, -2.5 * u);
    ctx.lineTo(-3.5 * u + sway, -1.5 * u);
    ctx.quadraticCurveTo(-3.7 * u, -5.0 * u, -2.0 * u, -8.4 * u);
    ctx.closePath();
    ctx.fillStyle = C.hoodLo;
    ctx.fill();
    F.out(ctx, 2.4, C);
    F.edge(ctx, 1.3, tArm);
    // Beine und Stiefel
    for (let s = -1; s <= 1; s += 2) {
      F.rrect(ctx, s * 0.95 * u - 0.55 * u, -3.4 * u, 1.1 * u, 2.7 * u, 0.3 * u);
      ctx.fillStyle = C.quiver;
      ctx.fill();
      F.out(ctx, 2, C);
      F.rrect(ctx, s * 1.0 * u - 0.8 * u, -1.15 * u, 1.6 * u, 1.15 * u, 0.4 * u);
      ctx.fillStyle = C.boot;
      ctx.fill();
      F.out(ctx, 2, C);
    }
    // Wams mit Gürtel
    ctx.beginPath();
    ctx.moveTo(-1.5 * u, -8.2 * u);
    ctx.lineTo(1.5 * u, -8.2 * u);
    ctx.lineTo(1.9 * u, -2.8 * u);
    ctx.lineTo(0, -2.2 * u);
    ctx.lineTo(-1.9 * u, -2.8 * u);
    ctx.closePath();
    ctx.fillStyle = C.tunic;
    ctx.fill();
    F.out(ctx, 2.2, C);
    F.edge(ctx, 1.2, tArm);
    F.rrect(ctx, -1.75 * u, -4.7 * u, 3.5 * u, 0.7 * u, 0.2 * u);
    ctx.fillStyle = C.quiver;
    ctx.fill();
    F.out(ctx, 1.6, C);
    F.rrect(ctx, -0.42 * u, -4.85 * u, 0.84 * u, 1.0 * u, 0.2 * u);
    ctx.fillStyle = tArm || C.metal;
    ctx.fill();
    F.out(ctx, 1.4, C);
    const cross = !!wp && wp.baseId === 'crossbow';
    if (!cross) bowFront(ctx, u, wp ? wp.baseId : 'bow', rWp, C);
    // Arme: links am Körper, rechts zum Bogengriff
    if (cross) {
      F.limb(ctx, -2.1 * u, -7.2 * u, -1.4 * u, -4.0 * u, 1.05 * u, C.sleeve, C);
      F.limb(ctx, 2.0 * u, -7.2 * u, 1.3 * u, -5.4 * u, 1.05 * u, C.sleeve, C);
    } else {
      F.limb(ctx, -2.1 * u, -7.2 * u, -2.5 * u, -4.9 * u, 1.05 * u, C.sleeve, C);
      F.limb(ctx, 2.0 * u, -7.2 * u, 3.7 * u, -5.5 * u, 1.05 * u, C.sleeve, C);
      F.dot(ctx, -2.55 * u, -4.5 * u, 0.55 * u, C.skin, C, 1.8);
      F.dot(ctx, 4.3 * u, -5.2 * u, 0.58 * u, C.skin, C, 1.8); // genau auf der Griffmitte
    }
    // Blattkragen über den Schultern: zwei Reihen
    for (let s = -1; s <= 1; s += 2) {
      leafAt(ctx, s * 1.4 * u, -8.3 * u, Math.PI / 2 - s * 0.95, 2.7 * u, 0.72 * u, C.leafLo, tArm, C);
      leafAt(ctx, s * 1.0 * u, -8.3 * u, Math.PI / 2 - s * 0.55, 2.7 * u, 0.75 * u, C.leaf, tArm, C);
    }
    leafAt(ctx, 0, -8.4 * u, Math.PI / 2, 2.4 * u, 0.75 * u, C.leaf, tArm, C);
    if (cross) crossbowFront(ctx, u, rWp, C);
    // Kapuze mit Gesicht
    const tip = 0.35 * u + sway;
    ctx.beginPath();
    ctx.moveTo(-1.9 * u, -7.9 * u);
    ctx.quadraticCurveTo(-3.0 * u, -10.0 * u, -1.7 * u, -12.2 * u);
    ctx.quadraticCurveTo(-0.8 * u, -13.5 * u, tip, -14.4 * u);
    ctx.quadraticCurveTo(1.1 * u, -13.3 * u, 1.8 * u, -12.1 * u);
    ctx.quadraticCurveTo(3.0 * u, -10.0 * u, 1.9 * u, -7.9 * u);
    ctx.quadraticCurveTo(0, -7.1 * u, -1.9 * u, -7.9 * u);
    ctx.closePath();
    ctx.fillStyle = C.hood;
    ctx.fill();
    F.out(ctx, 2.4, C);
    ctx.beginPath(); // Schattenseite
    ctx.moveTo(tip, -14.1 * u);
    ctx.quadraticCurveTo(0.95 * u, -13.1 * u, 1.65 * u, -12.0 * u);
    ctx.quadraticCurveTo(2.75 * u, -10.0 * u, 1.75 * u, -8.1 * u);
    ctx.quadraticCurveTo(2.2 * u, -10.6 * u, tip, -14.1 * u);
    ctx.closePath();
    ctx.fillStyle = C.hoodLo;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-1.75 * u, -11.3 * u);
    ctx.quadraticCurveTo(-1.2 * u, -12.6 * u, -0.4 * u, -13.3 * u);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.hoodHi;
    ctx.stroke();
    // Öffnung: Innenfutter, Haar, Gesicht
    ctx.beginPath();
    ctx.moveTo(0, -12.5 * u); // Öffnung läuft oben spitz zu
    ctx.quadraticCurveTo(2.2 * u, -11.4 * u, 2.0 * u, -9.4 * u);
    ctx.quadraticCurveTo(1.7 * u, -7.9 * u, 0, -7.75 * u);
    ctx.quadraticCurveTo(-1.7 * u, -7.9 * u, -2.0 * u, -9.4 * u);
    ctx.quadraticCurveTo(-2.2 * u, -11.4 * u, 0, -12.5 * u);
    ctx.closePath();
    ctx.fillStyle = C.inner;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = tHelm || C.hem;
    ctx.stroke();
    F.face(ctx, 0, -9.45 * u, u, C);
    ctx.beginPath(); // Haarsträhnen unter der Kapuze
    ctx.moveTo(-1.5 * u, -9.6 * u);
    ctx.quadraticCurveTo(-1.3 * u, -11.3 * u, 0.1 * u, -11.2 * u);
    ctx.quadraticCurveTo(1.4 * u, -11.2 * u, 1.5 * u, -9.6 * u);
    ctx.quadraticCurveTo(1.0 * u, -10.4 * u, 0.5 * u, -10.4 * u);
    ctx.lineTo(0.2 * u, -9.9 * u);
    ctx.lineTo(-0.3 * u, -10.5 * u);
    ctx.quadraticCurveTo(-1.0 * u, -10.4 * u, -1.5 * u, -9.6 * u);
    ctx.closePath();
    ctx.fillStyle = C.hair;
    ctx.fill();
    if (rHelm >= 0) F.gem(ctx, 0, -12.4 * u, 0.6 * u, rHelm === 3 ? C.mimoHi : rHelm === 2 ? C.goldHi : rHelm === 1 ? C.epicHi : C.hem, C);
    ctx.restore();
  }

  G.rangerLook = Object.freeze({ drawTop, drawFront });
})();
