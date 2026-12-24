// Bestienzähmer (seit 0.7 F6): Draufsicht, Bestienform und Titelfigur von vorn. Mensch mit bemalten Armen, großem hellem Fellumhang,
// dunkler Mähne, großen Hörnern und Zahnkette; Waffe in der rechten Hand, Klauenhandschuh an der linken. Ausrüstung ändert nur
// Kantenfarbe und Material, nie die Klassenform. +x = Blickrichtung, +y = rechte Hand (Aufrufer hat verschoben und gedreht).
// Trefferfläche bleibt der Radius. In Ruhe reicht nichts weiter als 2,3 × Radius; Peitschenhieb und Speerstoß sind Effekte
// bis zur echten Reichweite des Angriffs. Live gezeichnet, keine Allokationen pro Bild; Farben/Maße in G.artStyle.beastmaster.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const F = G.drawKit.fig;
  const S = () => G.artStyle.beastmaster;

  function ease(t) { return 1 - (1 - t) * (1 - t); }

  // Zackiger Fellrand: n Zotteln von Winkel a0 bis a1 (Ellipse rx/ry), Zotteln um tip länger; sway verschiebt die Spitzen
  function furPath(ctx, cx, rx, ry, a0, a1, n, tip, sway) {
    const da = (a1 - a0) / n;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a0) * rx, Math.sin(a0) * ry);
    for (let i = 0; i < n; i++) {
      const am = a0 + da * (i + 0.62), ae = a0 + da * (i + 1);
      const k = tip * (i % 2 ? 1 : 0.82);
      ctx.lineTo(cx + Math.cos(am) * rx * k, Math.sin(am) * ry * k + sway);
      ctx.lineTo(cx + Math.cos(ae) * rx, Math.sin(ae) * ry);
    }
    ctx.closePath();
  }

  function cloak(ctx, r, walk, time, rank, C) {
    const sway = r * (0.12 * Math.sin(walk) + 0.03 * Math.sin(time * 1.2));
    const t = F.trim(rank, C);
    furPath(ctx, -r * 0.3, r * 1.12, r * 1.08, Math.PI * 0.42, Math.PI * 1.58, 11, 1.34, sway); // Umhang nach hinten
    ctx.fillStyle = C.furLo;
    ctx.fill();
    F.out(ctx, 2.4, C);
    F.edge(ctx, 1.5, t);
    furPath(ctx, -r * 0.12, r * 0.86, r * 1.06, Math.PI * 0.34, Math.PI * 1.66, 9, 1.24, sway * 0.5); // heller Kragen darüber
    ctx.fillStyle = C.fur;
    ctx.fill();
    F.out(ctx, 2, C);
    ctx.beginPath(); // Lichtkante links
    ctx.ellipse(-r * 0.12, 0, r * 0.7, r * 0.9, 0, Math.PI * 1.1, Math.PI * 1.5);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = C.furHi;
    ctx.stroke();
  }

  // Nackter Arm mit weißer Bemalung und Lederschiene
  function arm(ctx, x0, y0, x1, y1, rank, C) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineCap = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 5.4;
    ctx.strokeStyle = C.skin;
    ctx.stroke();
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * 2.4, ny = (dx / l) * 2.4;
    ctx.beginPath();
    for (let i = 0; i < 2; i++) {
      const k = 0.22 + i * 0.2;
      ctx.moveTo(x0 + dx * k + nx, y0 + dy * k + ny);
      ctx.lineTo(x0 + dx * k - nx, y0 + dy * k - ny);
    }
    ctx.lineCap = 'butt';
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = C.paint;
    ctx.stroke();
    ctx.beginPath(); // Armschiene
    ctx.moveTo(x0 + dx * 0.66, y0 + dy * 0.66);
    ctx.lineTo(x0 + dx * 0.9, y0 + dy * 0.9);
    ctx.lineWidth = 6;
    ctx.strokeStyle = F.trim(rank, C) || C.leather;
    ctx.stroke();
  }

  // Klauenhandschuh: Faust mit drei hellen Krallen nach vorn
  function clawHand(ctx, x, y, ang, s, C) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    for (let i = -1; i <= 1; i++) {
      ctx.moveTo(s * 0.3, i * s * 0.62 - s * 0.24);
      ctx.quadraticCurveTo(s * 1.3, i * s * 0.7 - s * 0.2, s * 1.95, i * s * 0.5 + s * 0.12);
      ctx.quadraticCurveTo(s * 1.1, i * s * 0.62 + s * 0.3, s * 0.3, i * s * 0.62 + s * 0.24);
    }
    ctx.closePath();
    F.out(ctx, 2.4, C);
    ctx.fillStyle = C.claw;
    ctx.fill();
    F.dot(ctx, 0, 0, s * 0.92, C.leather, C, 1.8);
    ctx.restore();
  }

  // Zwei Hörner seitlich am Kopf, Spitzen nach vorn gebogen; k = Größe. Ringe zeigen die Seltenheit des Helms
  function horns(ctx, r, k, rank, C) {
    const t = F.trim(rank, C);
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.14, s * r * 0.4);
      ctx.bezierCurveTo(-r * 0.2 * k, s * r * 1.02 * k, r * 0.5 * k, s * r * 1.12 * k, r * 1.02 * k, s * r * 0.5 * k);
      ctx.bezierCurveTo(r * 0.62 * k, s * r * 0.74 * k, r * 0.34 * k, s * r * 0.66 * k, r * 0.28, s * r * 0.34);
      ctx.closePath();
      ctx.fillStyle = C.horn;
      F.out(ctx, 3.2, C);
      ctx.fill();
      ctx.beginPath(); // Ringe am Ansatz
      ctx.moveTo(-r * 0.08, s * r * 0.66 * k);
      ctx.lineTo(r * 0.3, s * r * 0.52 * k);
      ctx.moveTo(r * 0.1, s * r * 0.88 * k);
      ctx.lineTo(r * 0.42, s * r * 0.64 * k);
      ctx.lineWidth = t ? 2.6 : 1.4;
      ctx.strokeStyle = t || C.hornLo;
      ctx.stroke();
      if (rank === 3) F.dot(ctx, r * 0.98 * k, s * r * 0.52 * k, 1.8, C.mimoHi, C, 0.8);
    }
  }

  function mane(ctx, r, rx, ry, walk, C, col, hi) {
    furPath(ctx, 0, rx, ry, 0.1, TAU + 0.1, 11, 1.26, r * 0.03 * Math.sin(walk));
    ctx.fillStyle = col;
    ctx.fill();
    F.out(ctx, 2.2, C);
    ctx.beginPath(); // Strähnen von der Stirn nach hinten
    for (let i = -1; i <= 1; i++) {
      ctx.moveTo(rx * 0.6, i * ry * 0.2);
      ctx.quadraticCurveTo(0, i * ry * 0.55, -rx * 0.75, i * ry * 0.42);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = hi;
    ctx.stroke();
  }

  function necklace(ctx, r, rank, C) { // Zahnkette vorn an der Brust, Stein in der Seltenheit der Rüstung
    ctx.beginPath();
    for (let i = -1; i <= 1; i++) {
      const c = Math.cos(i * 0.5), s = Math.sin(i * 0.5), a = r * 0.62, b = r * (i ? 0.92 : 1.02);
      ctx.moveTo(c * a - s * 2.6, s * a + c * 2.6);
      ctx.lineTo(c * b, s * b);
      ctx.lineTo(c * a + s * 2.6, s * a - c * 2.6);
      ctx.closePath();
    }
    F.out(ctx, 2.6, C);
    ctx.fillStyle = C.claw;
    ctx.fill();
    if (rank >= 1) F.gem(ctx, r * 0.7, 0, 2.4, rank === 3 ? C.mimoHi : F.trim(rank, C), C);
  }

  // Winkel des Hiebs: wie bisher über den ganzen Schlagbogen (nur Anzeige, der Treffer fällt beim Auslösen)
  function hitAngle(def, progress, swing) {
    const half = (def.attack.arcDegrees * Math.PI) / 360;
    return swing - half + 2 * half * ease(Math.min(1, progress * 1.4));
  }

  // Spur im Wirkungsbereich, sandfarben mit dunklem Saum
  function sweep(ctx, range, from, to, fade, C) {
    if (Math.abs(to - from) < 0.03 || fade <= 0) return;
    const ga = ctx.globalAlpha;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, range, from, to);
    ctx.closePath();
    ctx.globalAlpha = ga * 0.16 * fade;
    ctx.fillStyle = C.trail;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, range - 2, from, to);
    ctx.lineCap = 'round';
    ctx.globalAlpha = ga * 0.45 * fade;
    ctx.lineWidth = 6;
    ctx.strokeStyle = C.trailEdge;
    ctx.stroke();
    ctx.globalAlpha = ga * 0.9 * fade;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = C.trail;
    ctx.stroke();
    ctx.globalAlpha = ga;
  }

  function lash(ctx, w, col, C) { // Riemen auf dem aktuellen Pfad
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = w + 2.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.stroke();
  }

  function whip(ctx, r, hx, hy, ang, attacking, progress, range, rank, elCol, C) {
    const col = F.trim(rank, C) || C.lash;
    if (attacking) { // schnellt aus der S-Kurve gestreckt bis zur vollen Reichweite
      const k = Math.min(1, progress * 3.2);
      const len = (range - 4) * (0.45 + 0.55 * ease(k));
      const wave = (1 - k) * 16 + Math.sin(progress * Math.PI) * 5;
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(r * 0.95, 0);
      ctx.bezierCurveTo(len * 0.4, -wave, len * 0.65, wave, len, 0);
      lash(ctx, 2.8, col, C);
      ctx.lineWidth = 1;
      ctx.strokeStyle = rank === 3 ? C.mimoHi : C.trail; // helle Mittellinie: auch auf dunklem Boden sichtbar
      ctx.stroke();
      F.gem(ctx, len, 0, 3, rank === 3 ? C.mimoHi : elCol || C.claw, C); // helle Knochenspitze
      ctx.restore();
    } else { // ruhig in einer S-Kurve vor der Hand
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.bezierCurveTo(hx + r * 0.7, hy + r * 0.05, hx + r * 0.1, hy - r * 0.8, hx + r * 0.6, hy - r * 0.9);
      ctx.quadraticCurveTo(hx + r * 1.0, hy - r * 0.9, hx + r * 0.9, hy - r * 0.4);
      lash(ctx, 3, col, C);
      if (rank === 3) { ctx.lineWidth = 1; ctx.strokeStyle = C.mimoHi; ctx.stroke(); }
      F.gem(ctx, hx + r * 0.89, hy - r * 0.32, 2.2, rank === 3 ? C.mimoHi : elCol || C.claw, C);
    }
  }

  function spear(ctx, r, hx, hy, ang, attacking, progress, range, rank, elCol, C) {
    const t = F.trim(rank, C);
    ctx.save();
    if (attacking) ctx.rotate(ang);
    else ctx.translate(hx, hy);
    const push = attacking ? Math.sin(Math.min(1, progress * 1.3) * Math.PI) : 0;
    const tip = attacking ? r * 2 + (range - r * 2) * push : r * 0.98; // Stoß bis zur vollen Reichweite
    const tail = attacking ? tip - r * 2.6 : -r * 1.2;
    ctx.beginPath();
    ctx.moveTo(tail, 0);
    ctx.lineTo(tip - 7, 0);
    lash(ctx, 3, C.leatherHi, C);
    ctx.beginPath();
    ctx.moveTo(tip, 0);
    ctx.lineTo(tip - 9, -4.4);
    ctx.lineTo(tip - 6.5, 0);
    ctx.lineTo(tip - 9, 4.4);
    ctx.closePath();
    ctx.fillStyle = t || C.steel;
    F.out(ctx, 2.8, C);
    ctx.fill();
    F.dot(ctx, tip - 10, 0, 1.9, rank === 3 ? C.mimoHi : elCol || t || C.leaf, C, 1);
    ctx.restore();
  }

  function horn(ctx, x, y, ang, s, rank, C) { // Kriegshorn in der linken Hand
    const t = F.trim(rank, C);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.14);
    ctx.quadraticCurveTo(s * 0.6, -s * 0.2, s * 1.05, -s * 0.72);
    ctx.lineTo(s * 1.4, s * 0.06);
    ctx.quadraticCurveTo(s * 0.7, s * 0.42, -s * 0.3, s * 0.18);
    ctx.closePath();
    ctx.fillStyle = C.horn;
    F.out(ctx, 3, C);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.32, -s * 0.2);
    ctx.lineTo(s * 0.42, s * 0.28);
    ctx.moveTo(s * 1.02, -s * 0.66);
    ctx.lineTo(s * 1.36, s * 0.04);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = t || C.leather;
    ctx.stroke();
    ctx.restore();
  }

  // look: Aussehen aus equipmentLook.build (oder null); opts: { time, walk, swingOffset, elCol, form (buffs.transformForm) }
  function drawTop(ctx, look, def, r, progress, opts) {
    const C = S().colors, W = S();
    const time = opts ? opts.time || 0 : 0;
    const walk = opts ? opts.walk || 0 : 0;
    const swing = opts ? opts.swingOffset || 0 : 0;
    const elCol = opts ? opts.elCol : null;
    const armor = F.rankOf(look, 'armor'), helm = F.rankOf(look, 'helmet'), wr = F.rankOf(look, 'weapon');
    ctx.lineJoin = 'round';
    if (opts && opts.form === W.beastForm) { drawBeast(ctx, r, progress, swing, walk, time, armor, helm, C); return; }
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = wp ? wp.baseId : 'whip';
    const attacking = progress >= 0 && progress < 0.92;
    const range = def.attack.range;
    const ang = attacking ? hitAngle(def, progress, swing) : 0;
    if (attacking) sweep(ctx, range, swing - (def.attack.arcDegrees * Math.PI) / 360, ang, 1 - progress, C);
    cloak(ctx, r, walk, time, armor, C);
    ctx.beginPath(); // Brust
    ctx.ellipse(r * 0.08, 0, r * 0.62, r * 0.76, 0, 0, TAU);
    ctx.fillStyle = C.leather;
    ctx.fill();
    F.out(ctx, 2.2, C);
    const hx = attacking ? Math.cos(ang) * r * 0.95 : r * W.hands[0], hy = attacking ? Math.sin(ang) * r * 0.95 : r * W.hands[1];
    const lx = r * W.hands[2], ly = r * W.hands[3];
    if (base === 'spear') spear(ctx, r, hx, hy, ang, attacking, progress, range, wr, elCol, C);
    else whip(ctx, r, hx, hy, ang, attacking, progress, range, base === 'horn' ? -1 : wr, elCol, C);
    arm(ctx, -r * 0.05, r * 0.92, hx, hy, armor, C);
    arm(ctx, -r * 0.05, -r * 0.92, lx, ly, armor, C);
    F.dot(ctx, hx, hy, 3, C.skin, C, 1.4);
    if (base === 'horn') { F.dot(ctx, lx, ly, 3, C.skin, C, 1.4); horn(ctx, lx - r * 0.12, ly, 0.12, r * 0.66, wr, C); } else clawHand(ctx, lx, ly, 0.12, r * 0.32, C);
    necklace(ctx, r, armor, C);
    horns(ctx, r, 0.92, helm, C);
    mane(ctx, r, r * 0.5, r * 0.46, walk, C, C.mane, C.maneHi);
    if (helm >= 1) F.gem(ctx, r * 0.3, 0, 2.6, helm === 3 ? C.mimoHi : helm === 2 ? C.goldHi : C.epicHi, C);
  }

  // Bestienform: massige braune Bestie mit den eigenen Hörnern und dem hellen Fellkragen, zwei Klauenpranken, blattgrüner Gurt.
  // Erkennungszeichen gegen den Minotaurus von oben: großer heller Kragen, Klauen statt Axt, Blattgrün. Größe: transformScale.
  function drawBeast(ctx, r, progress, swing, walk, time, armor, helm, C) {
    const att = progress >= 0;
    G.drawKit.groundGlow(ctx, 0, 0, r * 2.9, C.trail, 0.5); // sandfarbener Bodenschein der Verwandlung
    const t = F.trim(armor, C);
    ctx.beginPath(); // Schweif
    ctx.moveTo(-r * 0.8, 0);
    ctx.quadraticCurveTo(-r * 1.7, r * 0.25 * Math.sin(time * 3), -r * 2.0, r * 0.5 * Math.sin(time * 3 + walk));
    lash(ctx, 3.4, C.beastLo, C);
    ctx.beginPath(); // Rumpf
    ctx.ellipse(-r * 0.45, 0, r * 1.05, r * 0.92, 0, 0, TAU);
    ctx.fillStyle = C.beast;
    ctx.fill();
    F.out(ctx, 2.6, C);
    ctx.beginPath(); // Gurt
    ctx.moveTo(-r * 0.95, -r * 0.72);
    ctx.quadraticCurveTo(-r * 0.78, 0, -r * 0.95, r * 0.72);
    ctx.lineWidth = 4;
    ctx.strokeStyle = t || C.leaf;
    ctx.stroke();
    const reach = att ? Math.sin(Math.min(1, progress * 1.6) * Math.PI) : 0;
    const step = 0.16 * Math.sin(walk);
    for (let s = -1; s <= 1; s += 2) { // Pranken: die rechte schlägt zu
      const hit = s > 0 ? reach : 0;
      const px = r * (1.12 + 0.3 * hit + step * s), py = s * r * (0.95 - 0.55 * hit);
      F.limb(ctx, -r * 0.05, s * r * 0.88, px, py, 11, C.beast, C);
      clawHand(ctx, px, py, -s * 0.12, r * 0.4, C);
    }
    furPath(ctx, r * 0.02, r * 0.76, r * 0.96, 0.35, TAU - 0.35, 13, 1.24, 0); // heller Kragen als Ring um den dunklen Kopf
    ctx.fillStyle = C.fur;
    ctx.fill();
    F.out(ctx, 2.2, C);
    F.edge(ctx, 1.4, t);
    ctx.beginPath(); // dunkle Schultern im Kragen
    ctx.ellipse(r * 0.02, 0, r * 0.6, r * 0.76, 0, 0, TAU);
    ctx.fillStyle = C.beastLo;
    ctx.fill();
    ctx.beginPath(); // Schnauze
    ctx.ellipse(r * 0.62, 0, r * 0.3, r * 0.26, 0, 0, TAU);
    ctx.fillStyle = C.beastLo;
    ctx.fill();
    F.out(ctx, 2, C);
    horns(ctx, r, 1.12, helm, C);
    mane(ctx, r, r * 0.52, r * 0.48, walk, C, C.beast, C.maneHi);
    ctx.fillStyle = C.goldHi;
    ctx.beginPath();
    ctx.arc(r * 0.4, -r * 0.2, 1.7, 0, TAU);
    ctx.arc(r * 0.4, r * 0.2, 1.7, 0, TAU);
    ctx.fill();
    if (att && progress < 0.9) clawTrails(ctx, G.artStyle.beastmaster.beastClaws, swing, progress, C);
  }

  // Drei Krallenspuren über den Wirkungsbereich des Klauenhiebs (Reichweite/Bogen aus beastForm.basicOverride, geteilt durch die
  // Vergrößerung der Figur, damit die Anzeige zur Trefferfläche passt)
  function clawTrails(ctx, n, swing, progress, C) {
    const P = G.abilityData.byId.beastForm.params;
    const range = P.basicOverride.range / (P.transformScale || 1);
    const half = (P.basicOverride.arcDegrees * Math.PI) / 360;
    const a0 = swing + half, a1 = a0 - 2 * half * ease(Math.min(1, progress * 1.8));
    const fade = 1 - progress;
    const ga = ctx.globalAlpha;
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const rr = range - 2 - i * 8;
        const from = a0 - i * 0.1, to = Math.min(from, a1 + i * 0.1);
        ctx.moveTo(Math.cos(from) * rr, Math.sin(from) * rr);
        ctx.arc(0, 0, rr, from, to, true);
      }
      ctx.globalAlpha = ga * fade * (pass ? 0.95 : 0.5);
      ctx.lineWidth = pass ? 2.6 : 5.6;
      ctx.strokeStyle = pass ? C.trailCore : C.trailEdge;
      ctx.stroke();
    }
    ctx.globalAlpha = ga;
  }

  // ---------- Titelfigur von vorn ----------
  function furFront(ctx, u, s, t, C) { // Fellschulter (s = Bildseite)
    ctx.beginPath();
    ctx.moveTo(s * 0.5 * u, -8.5 * u);
    ctx.lineTo(s * 2.4 * u, -8.8 * u);
    ctx.lineTo(s * 4.0 * u, -8.0 * u);
    ctx.lineTo(s * 3.6 * u, -7.4 * u);
    ctx.lineTo(s * 4.5 * u, -6.7 * u);
    ctx.lineTo(s * 3.7 * u, -6.4 * u);
    ctx.lineTo(s * 4.2 * u, -5.5 * u);
    ctx.lineTo(s * 3.1 * u, -5.7 * u);
    ctx.lineTo(s * 2.7 * u, -4.9 * u);
    ctx.lineTo(s * 2.0 * u, -5.9 * u);
    ctx.lineTo(s * 1.3 * u, -5.7 * u);
    ctx.lineTo(s * 0.9 * u, -6.9 * u);
    ctx.closePath();
    ctx.fillStyle = C.fur;
    ctx.fill();
    F.out(ctx, 2.4, C);
    F.edge(ctx, 1.4, t);
    ctx.beginPath();
    ctx.moveTo(s * 1.4 * u, -8.1 * u);
    ctx.lineTo(s * 3.0 * u, -7.9 * u);
    ctx.moveTo(s * 1.7 * u, -7.2 * u);
    ctx.lineTo(s * 3.1 * u, -6.7 * u);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = C.furHi;
    ctx.stroke();
  }

  function hornFront(ctx, x, y, u, t, C) { // Kriegshorn: Mundstück in der Hand, Schalltrichter schwingt nach außen oben
    ctx.beginPath();
    ctx.moveTo(x + 0.5 * u, y + 0.5 * u);
    ctx.quadraticCurveTo(x - 1.9 * u, y + 0.9 * u, x - 2.5 * u, y - 2.2 * u);
    ctx.lineTo(x - 0.7 * u, y - 2.6 * u);
    ctx.quadraticCurveTo(x - 0.5 * u, y - 0.7 * u, x + 0.5 * u, y - 0.2 * u);
    ctx.closePath();
    F.out(ctx, 4.2, C);
    ctx.fillStyle = C.horn;
    ctx.fill();
    ctx.beginPath(); // Bänder
    ctx.moveTo(x - 1.2 * u, y + 0.35 * u);
    ctx.lineTo(x - 0.45 * u, y - 0.75 * u);
    ctx.moveTo(x - 2.3 * u, y - 1.2 * u);
    ctx.lineTo(x - 0.72 * u, y - 1.65 * u);
    ctx.lineWidth = 0.42 * u;
    ctx.strokeStyle = t || C.leather;
    ctx.stroke();
    ctx.beginPath(); // Schallöffnung
    ctx.ellipse(x - 1.6 * u, y - 2.4 * u, 0.98 * u, 0.42 * u, -0.22, 0, TAU);
    ctx.fillStyle = C.outline;
    ctx.fill();
    ctx.lineWidth = 0.26 * u;
    ctx.strokeStyle = t || C.horn;
    ctx.stroke();
  }

  function clawFront(ctx, x, y, u, C) { // Klauenhandschuh hängend, Krallen nach unten
    clawHand(ctx, x, y, Math.PI / 2, 0.85 * u, C);
  }

  function weaponFront(ctx, u, base, rank, time, C) {
    const t = F.trim(rank, C);
    const y = -3.9 * u;
    let x = 3.3 * u;
    if (base === 'spear') {
      x = 4.4 * u; // Spitze frei neben den Hörnern
      ctx.beginPath();
      ctx.moveTo(x + 0.5 * u, -0.4 * u);
      ctx.lineTo(x + 0.5 * u, -11.6 * u);
      lash(ctx, 0.55 * u, C.leatherHi, C);
      ctx.beginPath();
      ctx.moveTo(x + 0.5 * u, -14.2 * u);
      ctx.lineTo(x + 1.35 * u, -12.2 * u);
      ctx.lineTo(x + 0.5 * u, -11.4 * u);
      ctx.lineTo(x - 0.35 * u, -12.2 * u);
      ctx.closePath();
      ctx.fillStyle = t || C.steel;
      F.out(ctx, 3.6, C);
      ctx.fill();
      leaf(ctx, x + 0.5 * u, -11.0 * u, 0.7, 1.4 * u, C);
      return;
    }
    // Peitsche: aufgerollt an der Hand, Ende pendelt
    const col = base === 'horn' ? C.lash : t || C.lash;
    ctx.beginPath();
    ctx.ellipse(x + 0.35 * u, y + 0.9 * u, 1.15 * u, 1.5 * u, 0, 0, TAU);
    lash(ctx, 0.42 * u, col, C);
    ctx.beginPath();
    ctx.ellipse(x + 0.35 * u, y + 0.75 * u, 0.7 * u, 1.05 * u, 0, 0, TAU);
    lash(ctx, 0.36 * u, col, C);
    ctx.beginPath();
    ctx.moveTo(x + 1.3 * u, y + 1.6 * u);
    ctx.quadraticCurveTo(x + 2.4 * u, y + 2.2 * u, x + (1.7 + 0.25 * Math.sin(time * 1.4)) * u, y + 3.3 * u);
    lash(ctx, 0.32 * u, col, C);
    F.gem(ctx, x + (1.7 + 0.25 * Math.sin(time * 1.4)) * u, y + 3.4 * u, 0.32 * u, rank === 3 ? C.mimoHi : C.claw, C);
  }

  function leaf(ctx, x, y, ang, len, C) { // blattgrüner Schmuck
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -len * 0.5, len, 0);
    ctx.quadraticCurveTo(len * 0.5, len * 0.5, 0, 0);
    ctx.closePath();
    ctx.fillStyle = C.leaf;
    ctx.fill();
    F.out(ctx, 1.6, C);
    ctx.restore();
  }

  function drawFront(ctx, look, def, x, y, r, time) {
    const C = S().colors;
    const u = r * G.artStyle.mage.frontUnit;
    const t = time || 0;
    const rHelm = F.rankOf(look, 'helmet'), rArm = F.rankOf(look, 'armor'), rWp = F.rankOf(look, 'weapon');
    const tHelm = F.trim(rHelm, C), tArm = F.trim(rArm, C);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = wp ? wp.baseId : 'whip';
    ctx.save();
    ctx.translate(x, y + 1.4 * r);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.0 * u, 0.75 * u, 0, 0, TAU);
    ctx.fill();
    // Fellumhang hinter dem Körper
    const sway = 0.2 * Math.sin(t * 1.1) * u;
    ctx.beginPath();
    ctx.moveTo(-2.4 * u, -8.0 * u);
    ctx.lineTo(2.4 * u, -8.0 * u);
    ctx.lineTo(3.3 * u + sway, -2.2 * u);
    ctx.lineTo(2.4 * u + sway, -2.7 * u);
    ctx.lineTo(1.6 * u + sway, -1.5 * u);
    ctx.lineTo(-1.6 * u + sway, -1.5 * u);
    ctx.lineTo(-2.4 * u + sway, -2.7 * u);
    ctx.lineTo(-3.3 * u + sway, -2.2 * u);
    ctx.closePath();
    ctx.fillStyle = C.furLo;
    ctx.fill();
    F.out(ctx, 2.4, C);
    // Beine, Stiefel
    for (let s = -1; s <= 1; s += 2) {
      F.rrect(ctx, s * 1.0 * u - 0.62 * u, -3.3 * u, 1.24 * u, 2.6 * u, 0.3 * u);
      ctx.fillStyle = C.leather;
      ctx.fill();
      F.out(ctx, 2, C);
      F.rrect(ctx, s * 1.08 * u - 0.85 * u, -1.15 * u, 1.7 * u, 1.15 * u, 0.4 * u);
      ctx.fillStyle = C.boot;
      ctx.fill();
      F.out(ctx, 2, C);
    }
    // Rumpf, Gurt mit Blattgrün, Lendenschurz
    F.rrect(ctx, -1.9 * u, -8.1 * u, 3.8 * u, 4.9 * u, 0.9 * u);
    ctx.fillStyle = C.leather;
    ctx.fill();
    F.out(ctx, 2.3, C);
    F.edge(ctx, 1.2, tArm);
    ctx.beginPath();
    ctx.moveTo(-1.2 * u, -3.9 * u);
    ctx.lineTo(1.2 * u, -3.9 * u);
    ctx.lineTo(0.9 * u, -1.9 * u);
    ctx.lineTo(0, -1.4 * u);
    ctx.lineTo(-0.9 * u, -1.9 * u);
    ctx.closePath();
    ctx.fillStyle = C.leatherHi;
    ctx.fill();
    F.out(ctx, 2, C);
    F.edge(ctx, 1.1, tArm);
    F.rrect(ctx, -2.0 * u, -4.6 * u, 4.0 * u, 0.8 * u, 0.25 * u);
    ctx.fillStyle = C.leaf;
    ctx.fill();
    F.out(ctx, 1.8, C);
    F.gem(ctx, 0, -4.2 * u, 0.62 * u, rArm === 3 ? C.mimoHi : tArm || C.claw, C);
    // Arme: nackt, bemalt, mit Schienen
    for (let s = -1; s <= 1; s += 2) {
      F.limb(ctx, s * 2.4 * u, -7.0 * u, s * (s > 0 && base === 'spear' ? 4.5 : 3.2) * u, -4.5 * u, 1.35 * u, C.skin, C);
      ctx.beginPath();
      for (let i = 0; i < 2; i++) {
        ctx.moveTo(s * (2.1 + 0.13 * i) * u, (-5.75 + 0.55 * i) * u);
        ctx.lineTo(s * (3.25 + 0.13 * i) * u, (-6.1 + 0.55 * i) * u);
      }
      ctx.lineWidth = 0.26 * u;
      ctx.strokeStyle = C.paint;
      ctx.stroke();
    }
    if (base === 'horn') {
      hornFront(ctx, -3.5 * u, -4.1 * u, u, F.trim(rWp, C), C);
      F.dot(ctx, -3.4 * u, -4.1 * u, 0.62 * u, C.skin, C, 1.8);
    } else clawFront(ctx, -3.3 * u, -3.9 * u, u, C);
    weaponFront(ctx, u, base, rWp, t, C);
    F.dot(ctx, (base === 'spear' ? 4.75 : 3.35) * u, -4.1 * u, 0.62 * u, C.skin, C, 1.8);
    furFront(ctx, u, -1, tArm, C);
    furFront(ctx, u, 1, tArm, C);
    // Zahnkette
    ctx.beginPath();
    ctx.moveTo(-1.5 * u, -7.7 * u);
    ctx.quadraticCurveTo(0, -6.5 * u, 1.5 * u, -7.7 * u);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      const tx = i * 0.68 * u, ty = (-7.05 + 0.13 * i * i) * u;
      ctx.beginPath();
      ctx.moveTo(tx - 0.3 * u, ty);
      ctx.lineTo(tx + 0.3 * u, ty);
      ctx.lineTo(tx, ty + (i ? 0.95 : 1.3) * u);
      ctx.closePath();
      F.out(ctx, 2.4, C);
      ctx.fillStyle = C.claw;
      ctx.fill();
    }
    // Hörner hinter der Mähne
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      ctx.moveTo(s * 1.3 * u, -10.6 * u);
      ctx.bezierCurveTo(s * 3.9 * u, -10.5 * u, s * 4.6 * u, -13.0 * u, s * 3.1 * u, -14.9 * u);
      ctx.bezierCurveTo(s * 3.3 * u, -13.3 * u, s * 2.6 * u, -12.4 * u, s * 1.2 * u, -12.2 * u);
      ctx.closePath();
      ctx.fillStyle = C.horn;
      F.out(ctx, 4.4, C);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 2.35 * u, -10.6 * u);
      ctx.lineTo(s * 2.05 * u, -12.2 * u);
      ctx.moveTo(s * 3.15 * u, -11.0 * u);
      ctx.lineTo(s * 2.65 * u, -12.6 * u);
      ctx.lineWidth = (tHelm ? 0.5 : 0.24) * u;
      ctx.strokeStyle = tHelm || C.hornLo;
      ctx.stroke();
    }
    // Mähne, Gesicht, Pony
    ctx.beginPath();
    ctx.moveTo(-1.7 * u, -7.8 * u);
    ctx.lineTo(-2.4 * u, -8.6 * u);
    ctx.lineTo(-2.15 * u, -9.5 * u);
    ctx.lineTo(-2.6 * u, -10.4 * u);
    ctx.lineTo(-1.9 * u, -11.2 * u);
    ctx.lineTo(-1.8 * u, -12.2 * u);
    ctx.lineTo(-0.9 * u, -12.1 * u);
    ctx.lineTo(-0.2 * u, -13.1 * u);
    ctx.lineTo(0.5 * u, -12.2 * u);
    ctx.lineTo(1.6 * u, -12.4 * u);
    ctx.lineTo(1.9 * u, -11.2 * u);
    ctx.lineTo(2.6 * u, -10.4 * u);
    ctx.lineTo(2.15 * u, -9.5 * u);
    ctx.lineTo(2.4 * u, -8.6 * u);
    ctx.lineTo(1.7 * u, -7.8 * u);
    ctx.closePath();
    ctx.fillStyle = C.mane;
    ctx.fill();
    F.out(ctx, 2.4, C);
    F.face(ctx, 0, -9.2 * u, u, C);
    ctx.beginPath();
    ctx.moveTo(-1.7 * u, -8.9 * u);
    ctx.lineTo(-1.6 * u, -11.0 * u);
    ctx.lineTo(1.6 * u, -11.0 * u);
    ctx.lineTo(1.7 * u, -8.9 * u);
    ctx.lineTo(1.05 * u, -10.0 * u);
    ctx.lineTo(0.7 * u, -9.4 * u);
    ctx.lineTo(0.15 * u, -10.1 * u);
    ctx.lineTo(-0.4 * u, -9.5 * u);
    ctx.lineTo(-0.95 * u, -10.05 * u);
    ctx.closePath();
    ctx.fillStyle = C.mane;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-1.1 * u, -10.7 * u);
    ctx.lineTo(-0.6 * u, -11.7 * u);
    ctx.moveTo(0.1 * u, -10.8 * u);
    ctx.lineTo(0.1 * u, -12.0 * u);
    ctx.moveTo(1.1 * u, -10.7 * u);
    ctx.lineTo(0.9 * u, -11.6 * u);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = C.maneHi;
    ctx.stroke();
    if (rHelm >= 1) F.gem(ctx, 0, -11.3 * u, 0.6 * u, rHelm === 3 ? C.mimoHi : rHelm === 2 ? C.goldHi : C.epicHi, C);
    ctx.restore();
  }

  G.beastmasterLook = Object.freeze({ drawTop, drawFront });
})();
