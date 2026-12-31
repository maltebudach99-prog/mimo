// Paladin „Sonnenwächter“ (0.9): Draufsicht und Titelfigur von vorn. Vorlage (nur lokal): Ausgaben/0.9-paladin/bilder/01-hauptvorlage-final.webp.
// Flügel-Schultern mit einzelnen Federn nach hinten, gewölbter Turmschild vor der linken Seite (linke Hand am Griff), Waffe in der rechten Hand:
// Sonnenhammer (Sonnenstern: große Scheibe mit 8 breiten Strahlen, gemeinsame Kontur), Lichtflegel (Kette, Kugel mit stumpfen Zacken), Flügellanze (lang, schlank).
// Umhang fällt von beiden Schultern, wird nach hinten breiter, Falten und geschwungener Saum. Ausrüstung ändert nur Kanten und Material:
// Episch Violett, Legendär Gold, MIMO Türkis-Weiß. Dunkler Weg (opts.path 'twilight'|'eclipse', ab P3 aus den Talenten): Schwarzstahl mit
// silberweißem Außenrand. Lokale Koordinaten: +x = Blickrichtung, +y = rechte Hand. Trefferfläche = Radius; Waffe in Ruhe ≤ reach × Radius.
// Live gezeichnet, keine Allokationen je Bild (Paletten einmal zusammengesetzt). Farben/Maße: G.artStyle.paladin.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const S = () => G.artStyle.paladin;

  // Palette je Weg einmal zusammensetzen (Grundfarben + Abweichungen)
  const palettes = {};
  function pal(path) {
    const key = path === 'twilight' || path === 'eclipse' ? path : 'light';
    let P = palettes[key];
    if (!P) {
      P = Object.assign({}, S().colors, key === 'light' ? null : S().paths[key]);
      palettes[key] = P;
    }
    return P;
  }
  function rankOf(look, slot) {
    const p = look && look.pieces ? look.pieces[slot] : null;
    return p ? p.rank : -1;
  }
  function trimOf(rank, C) { return rank === 3 ? C.mimo : rank === 2 ? C.gold : rank === 1 ? C.epic : null; }

  // Bewegung der Waffe aus den Daten (items.js bases.*.swing): 'flail' = Lichtflegel, 'thrust' = Flügellanze, sonst Sonnenhammer
  function styleOf(wp) {
    const b = wp && G.itemData ? G.itemData.bases[wp.baseId] : null, st = b ? b.swing : null;
    return st === 'flail' ? 'lightflail' : st === 'thrust' ? 'winglance' : 'sunhammer';
  }

  // Kontur: dünn (×0,7 der übergebenen Stärke). outer() nur für Außenteile (Umhang, Flügel, Schild, Waffenkopf): beim Schwarzstahl
  // davor ein silberweißer Außenrand 1 px, sonst verschwindet die Figur auf dunklen Böden. Innenteile bekommen keinen Rand.
  const K = 0.7;
  function out(ctx, w, C) { ctx.lineWidth = w * K; ctx.strokeStyle = C.outline; ctx.stroke(); }
  function outer(ctx, w, C) {
    if (C.rim) { ctx.lineWidth = w * K + 2; ctx.strokeStyle = C.rim; ctx.stroke(); }
    out(ctx, w, C);
  }
  function line(ctx, w, col) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
  function dot(ctx, x, y, rad, col, C, w) {
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fillStyle = col; ctx.fill(); out(ctx, w, C);
  }
  // Panzerarm: gebogene Röhre aus zwei Teilen (Schulter → Ellbogen → Hand) mit Ringen wie in der Vorlage
  function armorArm(ctx, x0, y0, ex, ey, x1, y1, r, C) {
    const w = r * 0.34;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.lineTo(x1, y1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    out(ctx, (w + 1.4) / K, C); line(ctx, w, C.armorLo);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.lineTo(x1, y1); line(ctx, w * 0.3, C.armorHi);
    ctx.beginPath(); // Ringe: am Ellbogen und mitten am Unterarm
    band(ctx, x0, y0, ex, ey, 0.8, w); band(ctx, ex, ey, x1, y1, 0.35, w);
    ctx.lineCap = 'butt'; line(ctx, 0.7, C.outline); ctx.lineCap = 'round';
  }
  function band(ctx, ax, ay, bx, by, q, w) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w * 0.5, ny = dx / L * w * 0.5;
    const mx = ax + dx * q, my = ay + dy * q;
    ctx.moveTo(mx + nx, my + ny); ctx.lineTo(mx - nx, my - ny);
  }

  // ---------- Umhang ----------
  function capePath(ctx, r, L, sw, C) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.05, -r * 0.6);
    ctx.quadraticCurveTo(-r * 0.7, -r * 1.05, -L, -r * 1.3 + sw);
    ctx.bezierCurveTo(-L - r * 0.42, -r * 0.88 + sw, -L + r * 0.24, -r * 0.42 + sw, -L - r * 0.12, -r * 0.02 + sw * 0.5); // Saum: zwei Wellen
    if (C.torn) { // ausgefranster Saum beim dunklen Weg
      const k = C.torn * 0.1 * r;
      ctx.lineTo(-L - r * 0.24 - k, r * 0.14); ctx.lineTo(-L - r * 0.02, r * 0.34);
      ctx.lineTo(-L - r * 0.3 - k, r * 0.58); ctx.lineTo(-L - r * 0.06, r * 0.78);
      ctx.lineTo(-L - r * 0.2 - k, r * 1.02);
    } else ctx.bezierCurveTo(-L - r * 0.46, r * 0.4 + sw * 0.5, -L + r * 0.22, r * 0.88 + sw, -L - r * 0.04, r * 1.3 + sw);
    ctx.lineTo(-L - r * 0.04, r * 1.3 + sw);
    ctx.quadraticCurveTo(-r * 0.7, r * 1.05, -r * 0.05, r * 0.6);
    ctx.closePath();
  }
  function cape(ctx, r, walk, rank, C) {
    const m = Math.abs(Math.sin(walk));           // Laufen: Umhang länger und schwingend
    const L = r * (1.7 + 0.2 * m), sw = Math.sin(walk) * 0.08 * r;
    capePath(ctx, r, L, sw, C);
    ctx.fillStyle = C.cape; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.beginPath(); // zwei Faltenkeile (Schatten) zum Saum hin
    ctx.moveTo(-r * 0.5, -r * 0.4); ctx.quadraticCurveTo(-L * 0.7, -r * 0.5, -L - r * 0.3, -r * 0.62); ctx.lineTo(-L - r * 0.3, -r * 0.3); ctx.quadraticCurveTo(-L * 0.7, -r * 0.32, -r * 0.5, -r * 0.3); ctx.closePath();
    ctx.moveTo(-r * 0.5, r * 0.3); ctx.quadraticCurveTo(-L * 0.7, r * 0.4, -L - r * 0.3, r * 0.56); ctx.lineTo(-L - r * 0.3, r * 0.86); ctx.quadraticCurveTo(-L * 0.7, r * 0.6, -r * 0.5, r * 0.4); ctx.closePath();
    ctx.fillStyle = C.capeLo; ctx.fill();
    capePath(ctx, r, L, sw, C); // Borte rundum (innen), Stufenkante als feine Linie
    line(ctx, r * 0.3, C.blue);
    const tr = trimOf(rank, C);
    if (tr) { line(ctx, r * 0.3 - 3, tr); line(ctx, r * 0.3 - 5, C.blue); }
    ctx.restore();
    capePath(ctx, r, L, sw, C); outer(ctx, 1.5, C);
    ctx.beginPath(); // feine Faltenlinien
    ctx.moveTo(-r * 0.5, -r * 0.72); ctx.quadraticCurveTo(-L * 0.72, -r * 0.86, -L + r * 0.16, -r * 0.92);
    ctx.moveTo(-r * 0.55, -r * 0.02); ctx.quadraticCurveTo(-L * 0.75, -r * 0.06, -L + r * 0.1, -r * 0.06);
    ctx.moveTo(-r * 0.5, r * 0.72); ctx.quadraticCurveTo(-L * 0.72, r * 0.9, -L + r * 0.16, r * 1.0);
    line(ctx, 0.8, C.fold);
  }

  // ---------- Flügel-Schulter (für +y gezeichnet, links gespiegelt) ----------
  // Schwinge (× Radius, +y = außen): glatte Vorderkante bis zur Spitze, Hinterkante aus vier langen Federn nach hinten zurück zur Schulter
  const WING_TIPS = [[-0.62, 1.12], [-0.94, 0.9], [-1.1, 0.62], [-1.04, 0.34]];
  const WING_NOTCH = [[-0.52, 0.9], [-0.74, 0.68], [-0.82, 0.45]];
  // Federn als runde Bögen: von Kerbe zu Kerbe, Scheitel genau in der Federspitze (Kontrollpunkt = 2 · Spitze − Mitte der Enden)
  const WING_A = [-0.44, 1.16], WING_E = [-0.74, 0.18];
  function wingPath(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(r * 0.22, -r * 0.04);
    ctx.bezierCurveTo(r * 0.36, r * 0.5, r * 0.0, r * 1.08, WING_A[0] * r, WING_A[1] * r);
    let px = WING_A[0], py = WING_A[1];
    for (let i = 0; i < WING_TIPS.length; i++) {
      const t = WING_TIPS[i], n = i < WING_NOTCH.length ? WING_NOTCH[i] : WING_E;
      ctx.quadraticCurveTo((2 * t[0] - (px + n[0]) / 2) * r, (2 * t[1] - (py + n[1]) / 2) * r, n[0] * r, n[1] * r);
      px = n[0]; py = n[1];
    }
    ctx.quadraticCurveTo(-r * 0.5, r * 0.02, -r * 0.3, -r * 0.04);
    ctx.quadraticCurveTo(0, -r * 0.14, r * 0.22, -r * 0.04);
    ctx.closePath();
  }
  function wing(ctx, r, side, rank, C, t) {
    const tr = trimOf(rank, C);
    ctx.save();
    ctx.translate(0, side * r * 0.62);
    ctx.scale(1, side);
    wingPath(ctx, r);
    ctx.fillStyle = C.feather; ctx.fill();
    ctx.save(); ctx.clip(); // Deckfedern innen etwas dunkler, Schwungfedern außen hell
    ctx.beginPath(); ctx.arc(-r * 0.05, r * 0.08, r * 0.5, 0, TAU); ctx.fillStyle = C.featherLo; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    if (tr) { wingPath(ctx, r); line(ctx, r * 0.2, tr); } // Seltenheitsrand innen um den ganzen Flügel
    ctx.restore();
    wingPath(ctx, r); outer(ctx, 1.4, C);
    ctx.beginPath(); // Federlinien von der Wurzel zu den Kerben
    for (let i = 0; i < WING_NOTCH.length; i++) { const n = WING_NOTCH[i]; ctx.moveTo(-r * 0.08, r * 0.24); ctx.quadraticCurveTo(n[0] * r * 0.5, (n[1] * 0.75 + 0.06) * r, n[0] * r, n[1] * r); }
    line(ctx, 0.8, C.vein);
    if (rank >= 2) { // Legendär/MIMO: Raute im Flügel (wie Vorlage)
      ctx.save(); ctx.translate(-r * 0.3, r * 0.55); ctx.rotate(1.03); // längs zur Federrichtung
      ctx.beginPath(); ctx.moveTo(0, -r * 0.2); ctx.lineTo(r * 0.09, 0); ctx.lineTo(0, r * 0.2); ctx.lineTo(-r * 0.09, 0); ctx.closePath();
      if (rank === 3) ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * TAU * 0.8);
      ctx.fillStyle = rank === 3 ? C.mimo : C.gold; ctx.fill(); ctx.globalAlpha = 1; out(ctx, 1, C);
      ctx.restore();
    }
    // Schulterplatte am Flügelansatz
    ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, 0.9, C);
    ctx.beginPath(); ctx.arc(-r * 0.04, -r * 0.04, r * 0.12, 0, TAU); ctx.globalAlpha = 0.7; ctx.fillStyle = C.armorHi; ctx.fill(); ctx.globalAlpha = 1;
    if (tr) { ctx.beginPath(); ctx.arc(0, 0, r * 0.24 - 1, 0.2, Math.PI - 0.2); line(ctx, 1.2, tr); }
    ctx.restore();
  }

  // ---------- Sonnenzeichen ----------
  function sun(ctx, x, y, R, C, rank) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.moveTo(Math.cos(a - 0.3) * R * 0.58, Math.sin(a - 0.3) * R * 0.58); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.lineTo(Math.cos(a + 0.3) * R * 0.58, Math.sin(a + 0.3) * R * 0.58); }
    ctx.fillStyle = rank === 3 ? C.mimoHi : C.eclipse ? C.rim : C.sun; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.58, 0, TAU); ctx.fillStyle = rank === 3 ? C.mimo : C.sun; ctx.fill();
    if (C.eclipse) line(ctx, 1, C.rim);
    if (C.half) { ctx.beginPath(); ctx.arc(0, 0, R * 0.58, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fillStyle = '#0b0c10'; ctx.fill(); }
    ctx.restore();
  }

  // ---------- hoher, gewölbter Turmschild vor der linken Seite ----------
  function shieldPath(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(r * 0.55, -r * 1.75);
    ctx.quadraticCurveTo(r * 1.5, -r * 1.45, r * 1.5, -r * 0.6);
    ctx.quadraticCurveTo(r * 1.4, r * 0.15, r * 0.85, r * 0.4);
    ctx.quadraticCurveTo(r * 0.78, -r * 0.65, r * 0.55, -r * 1.75);
    ctx.closePath();
  }
  function shield(ctx, r, rank, C, t, raise) {
    const tr = trimOf(rank, C);
    ctx.save();
    if (raise) { ctx.translate(r * 0.8, -r * 0.7); ctx.rotate(-raise); ctx.translate(-r * 0.8, r * 0.7); }
    // linker Arm zuerst: Hand liegt hinter dem Schild
    const h = S().shieldHand;
    armorArm(ctx, 0, -r * 0.75, r * 0.4, -r * 1.35, h[0] * r, h[1] * r, r, C);
    shieldPath(ctx, r);
    ctx.fillStyle = C.blue; ctx.fill();
    ctx.save(); ctx.clip();
    line(ctx, r * 0.26, tr || C.steel);                       // Metallrand
    ctx.beginPath(); ctx.moveTo(r * 0.95, -r * 1.5); ctx.quadraticCurveTo(r * 1.32, -r * 1.1, r * 1.3, -r * 0.4); line(ctx, 1.4, C.blueHi); // Glanz der Wölbung
    if (rank === 3) { ctx.globalAlpha = 0.15 + 0.15 * (1 + Math.sin(t * TAU * 0.8)) / 2; shieldPath(ctx, r); line(ctx, r * 0.2, C.mimoHi); ctx.globalAlpha = 1; }
    ctx.restore();
    shieldPath(ctx, r); outer(ctx, 1.5, C);
    sun(ctx, r * 1.14, -r * 0.65, r * 0.3, C, rank);
    ctx.restore();
  }

  // ---------- Helm von oben: Kuppel mit blauem Kamm ----------
  function helmet(ctx, r, rank, C, t) {
    const hr = r * 0.56, tr = trimOf(rank, C);
    ctx.beginPath(); ctx.arc(r * 0.04, 0, hr + r * 0.08, 0, TAU); ctx.fillStyle = C.steel; ctx.fill(); out(ctx, 0.9, C); // Halsring
    ctx.beginPath(); ctx.arc(r * 0.04, 0, hr, 0, TAU);
    ctx.fillStyle = C.armor; ctx.fill(); out(ctx, 1.4, C);
    if (C.eclipse) { ctx.beginPath(); ctx.arc(r * 0.04, 0, hr + 0.8, 0, TAU); line(ctx, 1, C.rim); } // Helm hebt sich von der dunklen Mitte ab
    ctx.beginPath(); ctx.arc(-r * 0.02, -r * 0.1, hr * 0.62, Math.PI * 0.95, Math.PI * 1.7); line(ctx, 1.6, C.armorHi);
    if (tr) { ctx.beginPath(); ctx.arc(r * 0.04, 0, hr - 1, 0, TAU); line(ctx, 1, tr); }
    ctx.beginPath(); // Kamm von hinten nach vorn
    ctx.moveTo(-hr - r * 0.1, -r * 0.13); ctx.quadraticCurveTo(0, -r * 0.17, hr + r * 0.12, -r * 0.1);
    ctx.lineTo(hr + r * 0.12, r * 0.1); ctx.quadraticCurveTo(0, r * 0.17, -hr - r * 0.1, r * 0.13); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); if (C.eclipse) line(ctx, 2.6, C.rim); out(ctx, 1, C);
    ctx.beginPath(); ctx.moveTo(-hr * 0.8, -r * 0.03); ctx.lineTo(hr * 0.85, -r * 0.02); line(ctx, 0.9, C.blueHi);
    if (rank === 3) { ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * TAU * 0.8); dot(ctx, -r * 0.16, 0, 1.6, C.mimoHi, C, 0.6); ctx.globalAlpha = 1; }
  }

  // ---------- Waffen (Ursprung = rechte Hand, +x entlang der Waffe) ----------
  const wcolOut = { tr: null, head: '', accent: '' }; // einmal angelegt, keine Allokation je Bild (Waffen zeichnen nie verschachtelt)
  function wcol(rank, C) {
    const tr = trimOf(rank, C);
    wcolOut.tr = tr;
    wcolOut.head = rank === 2 ? C.gold : rank === 3 ? '#a8f7ee' : C.metal;
    wcolOut.accent = tr || C.steel;
    return wcolOut;
  }
  function stick(ctx, from, to, C, w) {
    ctx.beginPath(); ctx.moveTo(from, 0); ctx.lineTo(to, 0); ctx.lineCap = 'round';
    out(ctx, (w + 1.2) / K, C); line(ctx, w, C.metalLo);
    ctx.beginPath(); ctx.moveTo(from + 1.5, 0); ctx.lineTo(Math.min(to, from + 0.55 * (to - from)), 0); line(ctx, w, C.grip); // blaue Wicklung am Griff
  }
  function sunhammer(ctx, r, rank, C, L, big) { // big: Kopf vergrößert (nur im Schwung)
    const c = wcol(rank, C), disc = r * 0.4 * (big || 1), ray = r * HAMMER_RAY * (big || 1);
    stick(ctx, -r * 0.3, L - disc + 1, C, 2.6);
    ctx.save(); ctx.translate(L, 0);
    // Sonnenstern als eine Form mit gemeinsamer Außenkontur (Vorlage, P2b): 8 Strahlen sitzen direkt auf der Scheibe, einer in
    // Stielrichtung; zwischen den Strahlen läuft der Scheibenrand als kurzer Bogen
    const hw = Math.PI / 8 * 0.86;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      if (i === 0) ctx.moveTo(Math.cos(a - hw) * disc, Math.sin(a - hw) * disc);
      else ctx.arc(0, 0, disc, ((i - 1) / 8) * TAU + hw, a - hw);
      ctx.lineTo(Math.cos(a) * ray, Math.sin(a) * ray);
      ctx.lineTo(Math.cos(a + hw) * disc, Math.sin(a + hw) * disc);
    }
    ctx.arc(0, 0, disc, (7 / 8) * TAU + hw, TAU - hw);
    ctx.closePath();
    ctx.fillStyle = c.head; ctx.fill(); outer(ctx, 1.0, C);
    ctx.beginPath(); ctx.arc(0, 0, disc - 0.6, 0, TAU); ctx.fillStyle = C.metal; ctx.fill();
    if (c.tr) { ctx.beginPath(); ctx.arc(0, 0, disc - 1.2, 0, TAU); line(ctx, 1, c.tr); }
    const sc = C.eclipse ? C.rim : rank === 3 ? C.mimo : rank === 2 ? C.gold : C.vein; // kleines Sonnenzeichen in der Mitte
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.moveTo(Math.cos(a) * disc * 0.42, Math.sin(a) * disc * 0.42); ctx.lineTo(Math.cos(a) * disc * 0.66, Math.sin(a) * disc * 0.66); }
    line(ctx, 0.6, sc);
    ctx.beginPath(); ctx.arc(0, 0, disc * 0.3, 0, TAU);
    ctx.fillStyle = C.eclipse ? '#0b0c10' : rank === 3 ? C.mimoHi : rank === 2 ? C.goldHi : C.light; ctx.fill(); line(ctx, 0.9, sc);
    ctx.restore();
  }
  const HAMMER_RAY = 0.7, FLAIL_BALL = 0.28, FLAIL_NUB = 0.44;
  function lightflail(ctx, r, rank, C, D, swing) {
    const H = r * 0.45;
    stick(ctx, -r * 0.25, H, C, 2.6);
    flailChain(ctx, r, rank, C, H, 0, H + Math.cos(swing) * (D - H), Math.sin(swing) * (D - H));
  }
  // Kette von (x0, y0) bis zur Kugel (bx, by): erkennbare Ringe mit Lücke (gestreckt im Schwung: mehr Ringe, höchstens 12)
  function flailChain(ctx, r, rank, C, x0, y0, bx, by, big) {
    const c = wcol(rank, C), ball = r * FLAIL_BALL * (big || 1), nub = r * FLAIL_NUB * (big || 1);
    const n = Math.max(3, Math.min(12, Math.round(Math.hypot(bx - x0, by - y0) / (r * 0.34)) - 1));
    for (let i = 1; i <= n; i++) {
      const q = i / (n + 1);
      ctx.beginPath(); ctx.arc(x0 + (bx - x0) * q, y0 + (by - y0) * q, r * 0.075, 0, TAU);
      out(ctx, 1, C); line(ctx, 1.1, C.metalLo);
    }
    ctx.save(); ctx.translate(bx, by);
    ctx.beginPath(); // stumpfe Zacken als kurze Trapeze
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU, b = 0.3, tw = 0.12;
      ctx.moveTo(Math.cos(a - b) * ball * 0.9, Math.sin(a - b) * ball * 0.9);
      ctx.lineTo(Math.cos(a - tw) * nub, Math.sin(a - tw) * nub);
      ctx.lineTo(Math.cos(a + tw) * nub, Math.sin(a + tw) * nub);
      ctx.lineTo(Math.cos(a + b) * ball * 0.9, Math.sin(a + b) * ball * 0.9);
      ctx.closePath();
    }
    ctx.fillStyle = c.head; ctx.fill(); outer(ctx, 1, C);
    ctx.beginPath(); ctx.arc(0, 0, ball, 0, TAU); ctx.fillStyle = C.metal; ctx.fill(); outer(ctx, 1.3, C);
    if (c.tr) { ctx.beginPath(); ctx.arc(0, 0, ball - 1.1, 0, TAU); line(ctx, 1, c.tr); }
    ctx.beginPath(); ctx.arc(0, 0, ball * 0.42, 0, TAU);
    ctx.fillStyle = C.eclipse ? '#0b0c10' : rank === 3 ? C.mimo : C.light; ctx.fill(); line(ctx, 0.7, C.eclipse ? C.rim : C.outline);
    ctx.restore();
  }
  function winglance(ctx, r, rank, C, T, big) { // big: Spitze vergrößert, Schaft doppelt so dick (nur im Stoß)
    const b = big || 1, w = b > 1 ? 2 : 1, c = wcol(rank, C), back = -r * 0.62, wx = T - r * 0.66 * b;
    ctx.beginPath(); ctx.moveTo(back, 0); ctx.lineTo(wx + 2, 0); ctx.lineCap = 'round';
    out(ctx, 3.6 * w / K * 0.8, C); line(ctx, 1.8 * w, C.metalLo);
    ctx.beginPath(); ctx.moveTo(-r * 0.12, 0); ctx.lineTo(r * 0.3, 0); line(ctx, 1.8 * w, C.grip);
    ctx.save(); if (b !== 1) { ctx.translate(T, 0); ctx.scale(b, b); ctx.translate(-T, 0); } // Spitze um die Lanzenspitze vergrößert
    const wxs = T - r * 0.66; // Blattansatz in der vergrößerten Spitze
    for (let s = -1; s <= 1; s += 2) { // zwei kleine Flügel am Blattansatz
      ctx.beginPath(); ctx.moveTo(wxs + r * 0.06, 0);
      ctx.quadraticCurveTo(wxs - r * 0.06, s * r * 0.3, wxs - r * 0.34, s * r * 0.26);
      ctx.quadraticCurveTo(wxs - r * 0.14, s * r * 0.08, wxs - r * 0.12, 0); ctx.closePath();
      ctx.fillStyle = rank >= 2 ? c.head : C.feather; ctx.fill(); outer(ctx, 1, C);
    }
    ctx.beginPath(); ctx.moveTo(wxs, -r * 0.1); ctx.quadraticCurveTo(wxs + r * 0.4, -r * 0.1, T, 0); ctx.quadraticCurveTo(wxs + r * 0.4, r * 0.1, wxs, r * 0.1); ctx.closePath();
    ctx.fillStyle = C.metal; ctx.fill(); outer(ctx, 1.2, C);
    ctx.beginPath(); ctx.moveTo(wxs + 1.5, 0); ctx.lineTo(T - 3, 0); line(ctx, 0.8, c.tr || C.metalLo);
    ctx.restore();
    dot(ctx, back, 0, 1.8, c.accent, C, 1);
  }

  // ---------- Grundangriff (0.9 P2b) ----------
  // In Ruhe zeigt die Waffe aus der seitlichen Hand leicht nach innen vorn (Winkel ab der Hand REST). Im Angriff:
  // Sonnenhammer und Lichtflegel schwingen um die Figur über den ganzen Trefferbogen (Seite wechselt je Hieb, opts.side),
  // der Oberkörper dreht mit; die Kugel des Flegels fliegt bis an den Rand der Trefferfläche. Die Flügellanze zieht kurz zurück
  // und stößt bis an das Ende der Reichweite (Körper und Arm gehen nur in der Zeichnung mit). Eine Lichtspur zeigt genau die
  // echte Trefferfläche (opts.attack: range, arcDegrees). Zeiten: G.artStyle.paladin.swing.
  const REST = -0.2;
  // Länge ab Hand, damit die Spitze in Ruhe genau bis reach × Radius reicht
  function lenFor(r, ang, tipExtra) {
    const h = S().hand, R = S().reach * r - tipExtra;
    const hx = h[0] * r, hy = h[1] * r, cx = Math.cos(ang), cy = Math.sin(ang);
    const b = hx * cx + hy * cy, c = hx * hx + hy * hy - R * R;
    return -b + Math.sqrt(b * b - c);
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function clampTo(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // Zustand des laufenden Angriffs, je Bild neu berechnet (einmal angelegt, keine Allokation). th/d = Waffenkopf um die Mitte
  // (Winkel, Abstand), from/to = überstrichener Winkel der Lichtspur, reach = Spitze der Lanze, impact = Einschlag 0 … 1 (−1 = keiner)
  const sw = { on: false, base: '', th: 0, d: 0, torso: 0, lunge: 0, hx: 0, hy: 0, tx: 0, ty: 0, from: 0, to: 0, reach: 0, alpha: 0, impact: -1, ix: 0, iy: 0, lead: 0 };
  // Gezeichnete Trefferfläche des letzten Bilds (Prüfung in den Tests: gleich der echten Reichweite)
  const lastTrail = { range: 0, from: 0, to: 0, tip: 0, base: '' };

  function swingState(base, p, r, R, H, off, side, interval, anim) {
    const W = S().swing, h = S().hand, hx = h[0] * r, hy = h[1] * r;
    sw.on = p >= 0; sw.base = base; sw.torso = 0; sw.lunge = 0; sw.impact = -1; sw.lead = 0;
    if (!sw.on) { sw.alpha = 0; return sw; } // kein Angriff: keine stehende Spur (Tod, Reset, Vorschau)
    // hohes Angriffstempo: Spur endet vor dem nächsten Hieb
    const fade = interval > 0 && anim > 0 ? clampTo(interval / anim * 0.9, W.strike + 0.12, W.fade) : W.fade;
    sw.alpha = p < W.wind ? 0 : p < W.strike ? 1 : clampTo(1 - (p - W.strike) / (fade - W.strike), 0, 1);
    if (base === 'winglance') {
      const L0 = lenFor(r, REST, 0), rx = hx + Math.cos(REST) * L0, ry = hy + Math.sin(REST) * L0;
      const ex = Math.cos(off) * R, ey = Math.sin(off) * R; // Ende der Reichweite in Stoßrichtung
      let e, pull;
      if (p < W.wind) { e = 0; pull = smooth(p / W.wind); }
      else if (p < W.strike) { const u = (p - W.wind) / (W.strike - W.wind); e = 1 - (1 - u) * (1 - u) * (1 - u); pull = 1 - e; }
      else if (p < W.hold) { e = 1; pull = 0; }
      else { e = 1 - smooth((p - W.hold) / (1 - W.hold)); pull = 0; }
      sw.tx = rx + (ex - rx) * e - pull * r * 0.7;
      sw.ty = ry + (ey - ry) * e;
      sw.lunge = W.lunge * r * e - pull * r * 0.1;
      sw.hx = hx + r * 1.1 * e - pull * r * 0.7; sw.hy = hy - r * 0.9 * e; // Hand kommt auf die Stoßlinie
      sw.reach = p >= W.strike ? R : Math.hypot(sw.tx, sw.ty); // nach dem Stoß bleibt die ganze Fläche sichtbar
      sw.from = off - H; sw.to = off + H;
      if (p >= W.strike && p < W.strike + 0.3) { sw.impact = (p - W.strike) / 0.3; sw.ix = ex; sw.iy = ey; }
      return sw;
    }
    const flail = base === 'lightflail';
    const L0 = flail ? lenFor(r, REST, r * FLAIL_NUB) : lenFor(r, REST, r * HAMMER_RAY);
    const rx = hx + Math.cos(REST) * L0, ry = hy + Math.sin(REST) * L0;
    const thR = Math.atan2(ry, rx), dR = Math.hypot(rx, ry);
    const thA = off + side * (H + W.over), thB = off - side * (H + W.over * 0.6);
    const dMax = flail ? R - r * FLAIL_NUB * 1.25 : Math.min(R * 0.55, r * 3.1);
    let th, d;
    if (p < W.wind) { const u = smooth(p / W.wind); th = thR + (thA - thR) * u; d = dR + (dMax * 0.8 - dR) * u; sw.from = sw.to = thA; }
    else if (p < W.strike) {
      const u = (p - W.wind) / (W.strike - W.wind), e = smooth(u);
      th = thA + (thB - thA) * e; d = dMax * (0.8 + 0.2 * Math.min(1, u * 4));
      sw.from = thA; sw.to = th;
      sw.lead = flail ? side * 0.5 * Math.sin(u * Math.PI) : 0; // Griff eilt der Kugel voraus
      const iu = (u - 0.5) / 0.5; // Einschlag, wenn der Kopf die Mitte des Bogens überquert
      if (iu >= 0) { sw.impact = iu * 0.45; sw.ix = Math.cos(off) * dMax; sw.iy = Math.sin(off) * dMax; }
    } else {
      const v = (p - W.strike) / (1 - W.strike), e = smooth(v);
      th = thB + (thR - thB) * e; d = dMax + (dR - dMax) * (flail ? 1 - (1 - v) * (1 - v) * (1 - v) : e); // Flegel: Kugel schnell eingezogen
      if (flail) th -= side * 0.45 * Math.sin(Math.min(1, v * 1.6) * Math.PI) * (1 - v); // Kugel schwingt nach
      sw.from = thA; sw.to = thB;
      const q = 0.45 + v * 1.6; // Einschlag klingt aus
      if (q < 1) { sw.impact = q; sw.ix = Math.cos(off) * dMax; sw.iy = Math.sin(off) * dMax; }
    }
    sw.th = th; sw.d = d;
    sw.torso = W.torso * (th - thR) * (flail ? 0.7 : 1);
    // Lichtspur nur innerhalb der echten Trefferfläche
    sw.from = clampTo(sw.from, off - H, off + H); sw.to = clampTo(sw.to, off - H, off + H);
    return sw;
  }

  // Lichtspur = echte Trefferfläche (Ring von trailIn × Radius bis R, Winkel from … to), halb durchsichtig mit heller Außenkante
  function hitTrail(ctx, r, R, C, wrath) {
    lastTrail.base = sw.base; lastTrail.range = 0;
    if (!(sw.alpha > 0)) return;
    const a0 = Math.min(sw.from, sw.to), a1 = Math.max(sw.from, sw.to);
    if (a1 - a0 < 0.02) return;
    const inner = r * S().swing.trailIn, rOut = sw.base === 'winglance' ? clampTo(sw.reach, inner, R) : R;
    const k = sw.alpha, core = C.eclipse ? C.rim : wrath ? '#fff1c9' : '#ffffff', under = C.eclipse ? '#0b0c10' : '#8fc8ff';
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, rOut, a0, a1); ctx.arc(0, 0, inner, a1, a0, true); ctx.closePath();
    ctx.globalAlpha = (sw.base === 'winglance' ? 0.1 : wrath ? 0.24 : 0.17) * k; ctx.fillStyle = C.eclipse ? '#e6ebf2' : '#cfe6ff'; ctx.fill();
    ctx.globalAlpha = 0.3 * k; ctx.lineWidth = 1; ctx.strokeStyle = core; ctx.stroke(); // feine Seitenkanten
    ctx.beginPath(); ctx.arc(0, 0, rOut, a0, a1); ctx.lineCap = 'butt';
    ctx.globalAlpha = 0.5 * k; line(ctx, wrath ? 6 : 4.5, under);
    ctx.globalAlpha = 0.95 * k; line(ctx, wrath ? 2.6 : 2, core);
    if (sw.base === 'winglance') { // Lichtstreif entlang des Stoßes bis zur Spitze
      const m = (a0 + a1) / 2, tip = Math.min(rOut, Math.hypot(sw.tx, sw.ty));
      ctx.beginPath(); ctx.moveTo(Math.cos(m) * inner, Math.sin(m) * inner); ctx.lineTo(Math.cos(m) * tip, Math.sin(m) * tip); ctx.lineCap = 'round';
      ctx.globalAlpha = 0.5 * k; line(ctx, r * 0.8, under); ctx.globalAlpha = 0.85 * k; line(ctx, r * 0.34, core);
    } else if (sw.d > 0) { // Bahn des Waffenkopfs: heller, breiter Wischer (Wucht)
      const to = clampTo(sw.th, a0, a1), fr = sw.from;
      const b0 = Math.min(fr, to), b1 = Math.max(fr, to);
      if (b1 - b0 > 0.02) {
        const rad = sw.d;
        ctx.beginPath(); ctx.arc(0, 0, rad, b0, b1); ctx.lineCap = 'round';
        ctx.globalAlpha = 0.5 * k; line(ctx, sw.base === 'lightflail' ? r * 0.7 : r * 1.1, under); // blaue Kante ≥ 0,5 (auf Eis sichtbar, P1-Punkt)
        ctx.globalAlpha = 0.55 * k; line(ctx, sw.base === 'lightflail' ? r * 0.28 : r * 0.45, core);
      }
    }
    ctx.restore();
    lastTrail.range = rOut; lastTrail.from = a0; lastTrail.to = a1;
  }

  // Einschlag: Hammer = Ring mit Lichtsplittern bis an den Rand, Flegel = Ring an der Kugel, Lanze = Stern an der Spitze
  function impactFx(ctx, r, R, C, off) {
    const q = sw.impact;
    if (q < 0 || q >= 1) return;
    const core = C.eclipse ? C.rim : C.light, under = C.eclipse ? '#0b0c10' : C.blue, k = 1 - q;
    ctx.save(); ctx.lineCap = 'round';
    const big = sw.base === 'sunhammer';
    const qr = Math.min(1, q * 2), kr = 1 - qr; // Ring und Blitz klingen doppelt so schnell aus (bleiben beim Kopf), Splitter fliegen weiter
    if (qr < 0.5) { ctx.beginPath(); ctx.arc(sw.ix, sw.iy, r * (big ? 0.75 : 0.45) * (1 - qr * 2), 0, TAU); ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff'; ctx.fill(); } // weißer Blitz
    if (kr > 0) {
      ctx.beginPath(); ctx.arc(sw.ix, sw.iy, r * (big ? 0.6 + 1.3 * qr : 0.4 + 0.8 * qr), 0, TAU);
      ctx.globalAlpha = 0.7 * kr; line(ctx, big ? 5 : 4, under); ctx.globalAlpha = 0.95 * kr; line(ctx, big ? 2.4 : 1.8, '#ffffff');
    }
    if (big) { // sieben Lichtsplitter fliegen bis an den Rand der Trefferfläche
      const d0 = Math.hypot(sw.ix, sw.iy), span = Math.max(0, R - d0);
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = off + (i - 3) * 0.2, a1 = d0 + span * Math.min(1, q * 1.1) , a0d = d0 + span * q * 0.55 + r * 0.3;
        ctx.moveTo(Math.cos(a) * a0d, Math.sin(a) * a0d); ctx.lineTo(Math.cos(a) * a1, Math.sin(a) * a1);
      }
      ctx.globalAlpha = 0.7 * k; line(ctx, 5, under); ctx.globalAlpha = k; line(ctx, 2.6, core);
    } else if (sw.base === 'winglance') {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = off + (i / 4) * TAU + Math.PI / 4; ctx.moveTo(sw.ix + Math.cos(a) * r * 0.25, sw.iy + Math.sin(a) * r * 0.25); ctx.lineTo(sw.ix + Math.cos(a) * r * (0.6 + 0.4 * q), sw.iy + Math.sin(a) * r * (0.6 + 0.4 * q)); }
      ctx.globalAlpha = k; line(ctx, 2, core);
    }
    ctx.restore();
  }

  // Waffe im Schwung (Hammer, Flegel): Kopf an (th − torso, d) im gedrehten Oberkörper; Arm streckt sich zur Waffe hin
  function swingArm(ctx, r, base, rank, C) {
    const W = S().swing, phi = sw.th - sw.torso;
    const tx = Math.cos(phi) * sw.d, ty = Math.sin(phi) * sw.d, sx = -r * 0.1, sy = r * 0.8;
    let dx = tx - sx, dy = ty - sy;
    const dist = Math.hypot(dx, dy) || 1; dx /= dist; dy /= dist;
    const arm = Math.min(W.arm * r, dist * 0.45), hx = sx + dx * arm, hy = sy + dy * arm;
    armorArm(ctx, sx, sy, sx + dx * arm * 0.5 - dy * r * 0.25, sy + dy * arm * 0.5 + dx * r * 0.25, hx - dx, hy - dy, r, C);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(dy, dx));
    if (base === 'lightflail') { // Griff eilt voraus, Kette gestreckt bis zur Kugel
      ctx.save(); ctx.rotate(sw.lead); stick(ctx, -r * 0.25, r * 0.45, C, 2.6); ctx.restore();
      flailChain(ctx, r, rank, C, Math.cos(sw.lead) * r * 0.45, Math.sin(sw.lead) * r * 0.45, dist - arm, 0, 1.25);
    } else sunhammer(ctx, r, rank, C, dist - arm, 1.2); // Kopf im Schwung etwas größer (Wucht)
    dot(ctx, 0, 0, r * 0.17, C.armorLo, C, 1);
    ctx.restore();
  }

  // Lanzenstoß: Hand vorn, Spitze genau an (tx, ty) (Rahmen ohne Ausfallschritt)
  function thrustArm(ctx, r, rank, C) {
    const hx = sw.hx, hy = sw.hy, tx = sw.tx - sw.lunge, ty = sw.ty;
    armorArm(ctx, -r * 0.1, r * 0.8, (hx - r * 0.1) * 0.5, (hy + r * 0.8) * 0.5 + r * 0.3, hx - 1, hy, r, C);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(ty - hy, tx - hx));
    winglance(ctx, r, rank, C, Math.hypot(tx - hx, ty - hy), 1.4); // im Stoß: Schaft doppelt so dick, Spitze 1,4-fach
    dot(ctx, 0, 0, r * 0.17, C.armorLo, C, 1);
    ctx.restore();
    lastTrail.tip = Math.hypot(sw.tx, sw.ty);
  }

  function weaponArm(ctx, r, base, rank, walk, C) { // Ruhehaltung (unverändert seit P2)
    const h = S().hand, hx = h[0] * r, hy = h[1] * r;
    armorArm(ctx, -r * 0.1, r * 0.8, -r * 0.45, r * 1.55, hx - 1, hy, r, C); // rechter Arm unter Waffe und Hand
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(REST);
    if (base === 'lightflail') lightflail(ctx, r, rank, C, lenFor(r, REST, r * FLAIL_NUB), Math.sin(walk) * 0.14);
    else if (base === 'winglance') winglance(ctx, r, rank, C, lenFor(r, REST, 0));
    else sunhammer(ctx, r, rank, C, lenFor(r, REST, r * HAMMER_RAY));
    dot(ctx, 0, 0, r * 0.17, C.armorLo, C, 1); // Hand umfasst den Griff
    ctx.beginPath(); ctx.moveTo(-r * 0.05, -r * 0.13); ctx.lineTo(-r * 0.05, r * 0.13); line(ctx, 0.6, C.outline);
    ctx.restore();
  }

  // look: aus equipmentLook.build (oder null = ohne Ausrüstung)
  // opts: { time, walk (Laufphase), swingOffset, side (±1, Seite des Hiebs), attack (echter Grundangriff: range, arcDegrees, animTime),
  //         interval (s zwischen Angriffen), wrath (Heiliger Zorn), path ('light'|'twilight'|'eclipse'), hurt (0..1), down (bool) }
  function drawTop(ctx, look, def, r, progress, opts) {
    const time = opts ? opts.time || 0 : 0, walk = opts ? opts.walk || 0 : 0;
    const offset = opts ? opts.swingOffset || 0 : 0, hurt = opts ? opts.hurt || 0 : 0;
    const C = pal(opts ? opts.path : null);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = styleOf(wp);
    const rArm = rankOf(look, 'armor'), rHelm = rankOf(look, 'helmet'), rWp = rankOf(look, 'weapon');
    ctx.lineJoin = 'round';
    if (opts && opts.down) { drawDown(ctx, r, base, rArm, rHelm, rWp, C, time); return; }
    const att = (opts && opts.attack) || (def && def.attack) || null;
    const R = att && att.range > 0 ? att.range : r * 6, H = att && att.arcDegrees > 0 ? (att.arcDegrees * Math.PI) / 360 : 1;
    swingState(base, progress, r, R, H, offset, opts && opts.side < 0 ? -1 : 1, opts ? opts.interval || 0 : 0, att ? att.animTime || 0 : 0);
    const wrath = !!(opts && opts.wrath);
    ctx.save();
    if (hurt > 0) { ctx.translate(-r * 0.35 * hurt, 0); ctx.rotate(0.3 * hurt); }
    hitTrail(ctx, r, R, C, wrath); // unter der Figur
    ctx.save(); if (sw.on) { ctx.translate(sw.lunge * 0.6, 0); ctx.rotate(sw.torso * 0.45); } // Umhang folgt dem Oberkörper verzögert
    cape(ctx, r, walk + (sw.on ? sw.torso * 1.5 : 0), rArm, C);
    ctx.restore();
    ctx.save(); if (sw.on) { ctx.translate(sw.lunge, 0); ctx.rotate(sw.torso); }
    wing(ctx, r, -1, rArm, C, time);
    wing(ctx, r, 1, rArm, C, time);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r * 0.7, 0, 0, TAU); ctx.fillStyle = C.armorLo; ctx.fill();
    shield(ctx, r, rArm, C, time, hurt * 0.55 + (sw.on ? -sw.torso * 0.25 : 0));
    helmet(ctx, r, rHelm, C, time);
    if (!sw.on) weaponArm(ctx, r, base, rWp, walk, C);
    else if (base === 'winglance') thrustArm(ctx, r, rWp, C);
    else swingArm(ctx, r, base, rWp, C);
    ctx.restore();
    impactFx(ctx, r, R, C, offset);
    if (hurt > 0) { // Aufprall vorn: Stern mit blauem Rand
      ctx.save(); ctx.translate(r * 1.4, -r * 0.25); ctx.globalAlpha = Math.min(1, hurt * 1.5);
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3); ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); }
      ctx.lineCap = 'round'; line(ctx, 4, C.outline); line(ctx, 2.6, C.blue); line(ctx, 1.2, '#ffffff');
      ctx.restore();
    }
    ctx.restore();
  }

  // Besiegt: Figur gekippt, Schild und Waffe liegen daneben
  function drawDown(ctx, r, base, rArm, rHelm, rWp, C, time) {
    const a0 = ctx.globalAlpha;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(-r * 0.2, 0, r * 1.4, r * 0.95, 0, 0, TAU); ctx.globalAlpha = a0 * 0.16; ctx.fillStyle = '#000'; ctx.fill();
    ctx.globalAlpha = a0 * 0.85;
    ctx.save(); ctx.translate(-r * 0.6, -r * 0.55); ctx.rotate(-0.9); ctx.scale(0.9, 0.9); shield(ctx, r, rArm, C, time, 0); ctx.restore();
    ctx.save(); ctx.translate(r * 0.3, r * 1.05); ctx.rotate(0.35);
    if (base === 'lightflail') lightflail(ctx, r, rWp, C, r * 1.5, 0.5);
    else if (base === 'winglance') winglance(ctx, r, rWp, C, r * 1.9);
    else sunhammer(ctx, r, rWp, C, r * 1.25);
    ctx.restore();
    ctx.save(); ctx.rotate(0.5); ctx.scale(0.9, 0.72);
    cape(ctx, r, 0, rArm, C); wing(ctx, r, -1, rArm, C, time); wing(ctx, r, 1, rArm, C, time);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r * 0.7, 0, 0, TAU); ctx.fillStyle = C.armorLo; ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(r * 0.25, -r * 0.05); ctx.scale(0.85, 0.85); helmet(ctx, r, rHelm, C, time); ctx.restore();
    ctx.restore();
    ctx.globalAlpha = a0;
  }

  // Glaube: schmaler Ring unter der Figur (ohne Sonnenzeichen, keine Fläche). faith/max, bei voll pulsiert die Breite (0,8 Hz)
  function drawFaithRing(ctx, x, y, r, faith, max, time, path) {
    const fr = S().faithRing, C = pal(path), R = r * fr.r;
    const q = max > 0 ? Math.max(0, Math.min(1, faith / max)) : 0;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU);
    ctx.globalAlpha = fr.trackAlpha; line(ctx, fr.track, C.outline); ctx.globalAlpha = 1;
    if (q > 0) {
      const full = q >= 1, pulse = full ? 0.4 * (1 + Math.sin(time * TAU * fr.pulse)) : 0;
      ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * q); ctx.lineCap = 'butt';
      line(ctx, fr.under + pulse, C.eclipse ? '#0b0c10' : C.blueLo);
      line(ctx, fr.width + pulse, C.eclipse ? C.rim : full ? '#ffffff' : C.light);
    }
    ctx.restore();
  }

  // Heiliger Zorn: unter der Figur (Bodenschicht). Start: Bodenring 0,5 s; danach warmweißer Schein (18 %) mit 8 langsam
  // drehenden kurzen Strahlen in Himmelblau (kein Puls), letzte Sekunde ausgeblendet. left/total = Zornzeit (s), t = Zeit (s)
  // dark = Talent „Schwarzer Zorn“: schwarzer Schein, silberweiße Strahlen
  function drawWrathAura(ctx, x, y, r, left, total, t, dark) {
    if (!(left > 0)) return;
    const fade = Math.min(1, left), e = total - left;
    ctx.save();
    ctx.globalAlpha = (dark ? 0.32 : 0.18) * fade;
    ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, TAU); ctx.fillStyle = dark ? '#0b0c10' : '#fff1c9'; ctx.fill();
    ctx.globalAlpha = 0.75 * fade;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + t * 0.6;
      ctx.moveTo(x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55); ctx.lineTo(x + Math.cos(a) * r * 2.1, y + Math.sin(a) * r * 2.1);
    }
    ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = dark ? '#e3e8f0' : '#8fc8ff'; ctx.stroke();
    if (e < 0.5) {
      const k = e / 0.5;
      ctx.globalAlpha = 0.85 * (1 - k);
      ctx.beginPath(); ctx.arc(x, y, 120 * (0.3 + 0.7 * k), 0, TAU); ctx.lineWidth = 2 + 4 * (1 - k); ctx.strokeStyle = dark ? '#e3e8f0' : '#fff1c9'; ctx.stroke();
    }
    ctx.restore();
  }

  // Heiliger Zorn über den Gegnern (Fundmarke, 0.9 P2b): im Gedränge deutlich sichtbar. Kranz aus 8 langsam drehenden Strahlen
  // (dunkelblau unterlegt, warmweißer Kern) und ein heller Ring; kein Puls. Letzte Sekunde ausgeblendet.
  function drawWrathMarker(ctx, x, y, r, left, t, dark) {
    if (!(left > 0)) return;
    const fade = Math.min(1, left);
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - t * 0.6;
      ctx.moveTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9); ctx.lineTo(x + Math.cos(a) * r * 2.6, y + Math.sin(a) * r * 2.6);
    }
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.85 * fade; ctx.lineWidth = 5; ctx.strokeStyle = dark ? '#0b0c10' : '#1d5aa3'; ctx.stroke();
    ctx.globalAlpha = fade; ctx.lineWidth = 2.4; ctx.strokeStyle = dark ? '#e3e8f0' : '#fff1c9'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 2.85, 0, TAU);
    ctx.globalAlpha = 0.6 * fade; ctx.lineWidth = 4; ctx.strokeStyle = dark ? '#0b0c10' : '#8fc8ff'; ctx.stroke();
    ctx.globalAlpha = 0.9 * fade; ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.restore();
  }

  // ---------- Titelfigur von vorn (Inventar, Titel; ausgearbeitete Fassung in P4) ----------
  // Titelfigur von vorn (0.9 P4, Vorlage Ausgaben/0.9-paladin/bilder/02-titelfigur.webp): großer Helm mit hohem blauem Kamm und offenem
  // Gesicht (ovale Augen wie die anderen Titelfiguren), Flügel hinter den Schultern, Rüstung mit blauem Schal und blauer Bahn, Umhang mit
  // blauer Borte, Sonnenschild rechts im Bild, Waffe mit sichtbarem Stiel in der Hand links im Bild. Rand der Ausrüstung nach Seltenheit
  // (trimOf: Gold nur Legendär). Konturen wie beim Krieger (out × 0,7 ≈ 2,4 px). Nur Titelbildschirm (vorgebacken über titleScene).
  function drawFront(ctx, look, def, x, y, r, time) {
    const C = pal(null);
    const u = r * G.artStyle.mage.frontUnit;
    const t = time || 0;
    const rArm = rankOf(look, 'armor'), rHelm = rankOf(look, 'helmet'), rWp = rankOf(look, 'weapon'), rBoot = rankOf(look, 'boots');
    const tArm = trimOf(rArm, C), tHelm = trimOf(rHelm, C), tBoot = trimOf(rBoot, C);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = styleOf(wp);
    const W = 3.4, Wi = 2.2; // Außen- und Innenkontur
    const a0 = ctx.globalAlpha;
    const rr = (x0, y0, w, h, k) => { ctx.beginPath(); ctx.moveTo(x0 + k, y0); ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, k); ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, k); ctx.arcTo(x0, y0 + h, x0, y0, k); ctx.arcTo(x0, y0, x0 + w, y0, k); ctx.closePath(); };
    const trim = (col, w) => { if (col) line(ctx, w, col); };
    ctx.save();
    ctx.translate(x, y + 1.4 * r);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4 * u, 0.8 * u, 0, 0, TAU); ctx.fill();
    // Flügel hinter den Schultern: je drei Federlagen, die oberste am längsten, sanftes Wiegen
    const lift = 0.12 * Math.sin(t * 1.3);
    for (let sd = -1; sd <= 1; sd += 2) {
      ctx.save(); ctx.translate(sd * 1.9 * u, -9.8 * u); ctx.rotate(sd * lift * 0.3);
      for (let i = 2; i >= 0; i--) {
        const L = (4.4 - i * 0.65) * u, up = (3.3 - i * 0.75) * u, ang = -0.12 + i * 0.3;
        ctx.save(); ctx.rotate(sd * ang);
        ctx.beginPath(); ctx.moveTo(0, 0.5 * u);
        ctx.quadraticCurveTo(sd * L * 0.45, -up * 0.9, sd * L, -up);
        ctx.quadraticCurveTo(sd * L * 0.78, -up * 0.25, sd * L * 0.55, 0.15 * u);
        ctx.quadraticCurveTo(sd * L * 0.3, 0.55 * u, 0, 0.9 * u); ctx.closePath();
        ctx.fillStyle = i === 0 ? C.feather : i === 1 ? C.featherLo : C.vein; ctx.fill(); out(ctx, W, C);
        if (i === 0) trim(tArm, 1.6);
        ctx.beginPath(); ctx.moveTo(sd * L * 0.2, 0.2 * u); ctx.quadraticCurveTo(sd * L * 0.55, -up * 0.45, sd * L * 0.85, -up * 0.8); line(ctx, 1.1, C.featherLo);
        ctx.restore();
      }
      ctx.restore();
    }
    // Umhang hinter dem Körper mit blauer Borte, Saum schwingt leicht
    const sway = 0.2 * Math.sin(t * 1.1) * u;
    ctx.beginPath();
    ctx.moveTo(-2.6 * u, -8.4 * u); ctx.lineTo(2.6 * u, -8.4 * u);
    ctx.quadraticCurveTo(3.9 * u, -5 * u, 4.1 * u + sway, -1.2 * u);
    ctx.quadraticCurveTo(2 * u + sway, -0.75 * u, 0 + sway, -1.1 * u);
    ctx.quadraticCurveTo(-2 * u + sway, -0.75 * u, -4.1 * u + sway, -1.2 * u);
    ctx.quadraticCurveTo(-3.9 * u, -5 * u, -2.6 * u, -8.4 * u); ctx.closePath();
    ctx.fillStyle = C.cape; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(-4.4 * u + sway, -1.95 * u); ctx.quadraticCurveTo(-2 * u + sway, -1.5 * u, 0 + sway, -1.85 * u); ctx.quadraticCurveTo(2 * u + sway, -1.5 * u, 4.4 * u + sway, -1.95 * u);
    ctx.lineTo(4.4 * u, 0); ctx.lineTo(-4.4 * u, 0); ctx.closePath(); ctx.fillStyle = C.blue; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3.0 * u, -7.6 * u); ctx.quadraticCurveTo(-3.6 * u, -4.5 * u, -3.4 * u, -2.0 * u); line(ctx, 1.2, C.capeLo);
    ctx.beginPath(); ctx.moveTo(3.0 * u, -7.6 * u); ctx.quadraticCurveTo(3.6 * u, -4.5 * u, 3.4 * u, -2.0 * u); line(ctx, 1.2, C.capeLo);
    ctx.restore(); out(ctx, W, C);
    // Beine: Beinschienen mit Kniekachel, breite Stiefel
    for (let sd = -1; sd <= 1; sd += 2) {
      rr(sd > 0 ? 0.2 * u : -1.5 * u, -3.6 * u, 1.3 * u, 2.9 * u, 0.45 * u); ctx.fillStyle = C.armorLo; ctx.fill(); out(ctx, Wi, C);
      ctx.beginPath(); ctx.ellipse(sd * 0.85 * u, -2.75 * u, 0.62 * u, 0.5 * u, 0, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, Wi, C);
      ctx.beginPath(); ctx.moveTo(sd * 0.15 * u, -0.85 * u); ctx.quadraticCurveTo(sd * 0.1 * u, 0.05 * u, sd * 1.0 * u, 0.05 * u); ctx.quadraticCurveTo(sd * 2.0 * u, 0.05 * u, sd * 1.85 * u, -0.6 * u); ctx.quadraticCurveTo(sd * 1.6 * u, -1.05 * u, sd * 0.15 * u, -0.85 * u); ctx.closePath();
      ctx.fillStyle = C.armor; ctx.fill(); out(ctx, Wi, C); trim(tBoot, 1.2);
    }
    // Rumpf: Brustpanzer mit runder Mitte, Gürtel mit Schnalle, Schurzplatten, blaue Bahn mit Spitze
    rr(-2.25 * u, -8.3 * u, 4.5 * u, 4.6 * u, 1.3 * u); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, W, C); trim(tArm, 1.6);
    ctx.beginPath(); ctx.moveTo(-1.5 * u, -7.7 * u); ctx.quadraticCurveTo(-1.85 * u, -6.1 * u, -1.25 * u, -4.6 * u); line(ctx, 1.3, C.armorHi);
    for (let sd = -1; sd <= 1; sd += 2) { rr(sd > 0 ? 0.25 * u : -2.15 * u, -3.75 * u, 1.9 * u, 1.25 * u, 0.4 * u); ctx.fillStyle = C.armorLo; ctx.fill(); out(ctx, Wi, C); trim(tArm, 1.1); }
    ctx.beginPath(); ctx.moveTo(-0.7 * u, -4.0 * u); ctx.lineTo(0.7 * u, -4.0 * u); ctx.lineTo(0.7 * u, -2.5 * u); ctx.lineTo(0, -1.7 * u); ctx.lineTo(-0.7 * u, -2.5 * u); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); out(ctx, Wi, C);
    ctx.beginPath(); ctx.moveTo(0, -3.8 * u); ctx.lineTo(0, -2.3 * u); line(ctx, 1.2, C.blueHi);
    rr(-2.35 * u, -4.35 * u, 4.7 * u, 0.62 * u, 0.25 * u); ctx.fillStyle = C.steel; ctx.fill(); out(ctx, Wi, C);
    ctx.beginPath(); ctx.ellipse(0, -4.04 * u, 0.7 * u, 0.46 * u, 0, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, Wi, C); trim(tArm, 1);
    // Brustmitte: runde Platte (Legendär: kleine Raute in Gold wie in der Vorlage)
    ctx.beginPath(); ctx.arc(0, -6.35 * u, 0.75 * u, 0, TAU); ctx.fillStyle = rArm === 2 ? C.gold : rArm === 3 ? C.mimo : C.armorHi; ctx.fill(); out(ctx, Wi, C);
    // Schal (blau) am Hals
    ctx.beginPath(); ctx.moveTo(-1.6 * u, -8.4 * u); ctx.quadraticCurveTo(0, -7.3 * u, 1.6 * u, -8.4 * u); ctx.quadraticCurveTo(0.9 * u, -7.0 * u, 0, -6.9 * u); ctx.quadraticCurveTo(-0.9 * u, -7.0 * u, -1.6 * u, -8.4 * u); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); out(ctx, Wi, C);
    // Waffenarm (links im Bild) zur Hand am Stiel, Waffe senkrecht neben dem Körper
    const hx = -3.4 * u, hy = -5.0 * u;
    ctx.beginPath(); ctx.moveTo(-2.4 * u, -7.5 * u); ctx.quadraticCurveTo(-3.3 * u, -6.6 * u, hx, hy);
    ctx.lineWidth = 1.15 * u + 3; ctx.strokeStyle = C.outline; ctx.stroke(); ctx.lineWidth = 1.15 * u; ctx.strokeStyle = C.armorLo; ctx.stroke();
    ctx.save(); ctx.translate(hx, hy + 2.2 * u); ctx.rotate(-Math.PI / 2 - 0.06);
    if (base === 'lightflail') lightflail(ctx, u * 3, rWp, C, u * 4.6, 0.25);
    else if (base === 'winglance') winglance(ctx, u * 3, rWp, C, u * 8.2);
    else sunhammer(ctx, u * 4.0, rWp, C, u * 6.6);
    ctx.restore();
    ctx.beginPath(); ctx.arc(hx, hy, 0.68 * u, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, Wi, C); // Faust am Stiel
    ctx.beginPath(); ctx.moveTo(hx - 0.55 * u, hy - 0.15 * u); ctx.lineTo(hx + 0.55 * u, hy - 0.15 * u); line(ctx, 1, C.armorLo);
    // Schulterstücke: rund, zweilagig
    for (let sd = -1; sd <= 1; sd += 2) {
      ctx.beginPath(); ctx.ellipse(sd * 2.45 * u, -7.85 * u, 1.55 * u, 1.25 * u, sd * 0.2, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, W, C); trim(tArm, 1.4);
      ctx.beginPath(); ctx.ellipse(sd * 2.6 * u, -7.45 * u, 0.85 * u, 0.7 * u, 0, 0, TAU); ctx.fillStyle = C.armorLo; ctx.globalAlpha = a0 * 0.55; ctx.fill(); ctx.globalAlpha = a0;
      ctx.beginPath(); ctx.ellipse(sd * 2.2 * u, -8.25 * u, 0.7 * u, 0.35 * u, 0, 0, TAU); ctx.fillStyle = C.armorHi; ctx.globalAlpha = a0 * 0.8; ctx.fill(); ctx.globalAlpha = a0;
    }
    // Großer Sonnenschild rechts im Bild (Schildarm dahinter)
    ctx.beginPath(); ctx.moveTo(1.55 * u, -8.5 * u); ctx.quadraticCurveTo(3.4 * u, -9.0 * u, 4.75 * u, -8.3 * u);
    ctx.quadraticCurveTo(5.0 * u, -4.0 * u, 3.15 * u, -1.05 * u); ctx.quadraticCurveTo(1.45 * u, -3.2 * u, 1.55 * u, -8.5 * u); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill();
    ctx.save(); ctx.clip(); line(ctx, 1.1 * u, tArm || C.steel); ctx.beginPath(); ctx.moveTo(2.2 * u, -8.2 * u); ctx.quadraticCurveTo(2.0 * u, -4.5 * u, 3.0 * u, -2.0 * u); line(ctx, 1.4, C.blueHi); ctx.restore();
    out(ctx, W, C);
    sun(ctx, 3.25 * u, -5.4 * u, 1.25 * u, C, rArm);
    // Kopf: Helm mit Wangenschutz, Gesichtsöffnung mit Spitze zur Stirn, ovale Augen
    const hyH = -10.4 * u, hr = 2.45 * u;
    ctx.beginPath(); ctx.arc(0, hyH, hr, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, W, C); trim(tHelm, 1.6);
    ctx.beginPath(); ctx.arc(-0.8 * u, hyH - 1.0 * u, 0.8 * u, 0, TAU); ctx.fillStyle = C.armorHi; ctx.globalAlpha = a0 * 0.7; ctx.fill(); ctx.globalAlpha = a0;
    ctx.beginPath(); // Gesicht: oben in der Mitte zur Spitze (Herzform der Vorlage), unten rund
    ctx.moveTo(0, hyH - 0.55 * u);
    ctx.quadraticCurveTo(0.9 * u, hyH - 1.05 * u, 1.55 * u, hyH - 0.55 * u);
    ctx.quadraticCurveTo(1.75 * u, hyH + 0.9 * u, 0.9 * u, hyH + 1.55 * u);
    ctx.quadraticCurveTo(0, hyH + 1.95 * u, -0.9 * u, hyH + 1.55 * u);
    ctx.quadraticCurveTo(-1.75 * u, hyH + 0.9 * u, -1.55 * u, hyH - 0.55 * u);
    ctx.quadraticCurveTo(-0.9 * u, hyH - 1.05 * u, 0, hyH - 0.55 * u); ctx.closePath();
    ctx.fillStyle = '#f2cfae'; ctx.fill(); out(ctx, Wi, C);
    ctx.beginPath(); ctx.ellipse(-0.25 * u, hyH + 1.25 * u, 1.0 * u, 0.3 * u, 0, 0, TAU); ctx.fillStyle = '#e2b796'; ctx.globalAlpha = a0 * 0.5; ctx.fill(); ctx.globalAlpha = a0;
    ctx.fillStyle = '#16121c';
    for (let sd = -1; sd <= 1; sd += 2) { ctx.beginPath(); ctx.ellipse(sd * 0.62 * u, hyH + 0.45 * u, 0.24 * u, 0.4 * u, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ffffff';
    for (let sd = -1; sd <= 1; sd += 2) { ctx.beginPath(); ctx.arc(sd * 0.62 * u - 0.07 * u, hyH + 0.3 * u, 0.08 * u, 0, TAU); ctx.fill(); }
    for (let sd = -1; sd <= 1; sd += 2) { ctx.beginPath(); ctx.moveTo(sd * 0.95 * u, hyH - 0.15 * u); ctx.lineTo(sd * 0.3 * u, hyH + 0.05 * u); line(ctx, 0.2 * u, '#16121c'); } // entschlossene Brauen (Vorlage)
    ctx.beginPath(); ctx.arc(0, hyH + 0.85 * u, 0.35 * u, 0.25 * Math.PI, 0.75 * Math.PI); line(ctx, 1.4, '#16121c'); // Lächeln
    // Hoher Kamm: blaue Finne vom Stirnteil über den Helm
    ctx.beginPath();
    ctx.moveTo(-0.55 * u, hyH - 0.75 * u);
    ctx.quadraticCurveTo(-0.75 * u, hyH - hr - 1.4 * u, -0.45 * u, hyH - hr - 2.1 * u);
    ctx.quadraticCurveTo(0, hyH - hr - 2.35 * u, 0.45 * u, hyH - hr - 2.1 * u);
    ctx.quadraticCurveTo(0.75 * u, hyH - hr - 1.4 * u, 0.55 * u, hyH - 0.75 * u);
    ctx.quadraticCurveTo(0, hyH - 0.5 * u, -0.55 * u, hyH - 0.75 * u); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); out(ctx, W, C);
    ctx.beginPath(); ctx.moveTo(-0.15 * u, hyH - 1.0 * u); ctx.quadraticCurveTo(-0.3 * u, hyH - hr - 1.2 * u, -0.05 * u, hyH - hr - 1.8 * u); line(ctx, 1.6, C.blueHi);
    if (rHelm === 3) { // MIMO: kleiner Funke am Kamm (≤ 1 Hz)
      const k = 0.5 + 0.5 * Math.sin(t * TAU * 0.8);
      ctx.beginPath(); ctx.arc(0.9 * u, hyH - hr - 0.9 * u, (0.22 + 0.1 * k) * u, 0, TAU); ctx.fillStyle = C.mimoHi; ctx.fill();
    }
    ctx.restore();
  }

  // Weihe (Fähigkeit consecration): wie der abgenommene Entwurf (entwurf/0.9-paladin/paladin.js) – warmweiße Fläche mit blauer
  // Tönung (hebt sich auch auf Eis ab), Rand dunkelblau unterlegt mit hellem Kern, 8 kreisende Strahlen und Mittelring.
  // dark = dunkler Weg (P3): schwarze Fläche, silberner Kern
  // dark (0.9 P3): true = Weg der Stufe (Zwielicht stahlgrau, Sonnenfinsternis schwarz mit silberweißem Rand)
  function drawConsecration(ctx, x, y, R, t, dark) {
    const F2 = dark ? fx() : FX.light, dk = F2.dark, tw = dark && !dk && curPath === 'twilight';
    const lo = F2.under, hi = dk ? '#e6ebf2' : tw ? F2.core : '#fff1c9';
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
    ctx.globalAlpha = dk ? 0.35 : 0.22; ctx.fillStyle = dk ? '#0b0c10' : tw ? F2.fill : '#fff6dc'; ctx.fill();
    if (!dk) { ctx.globalAlpha = 0.16; ctx.fillStyle = tw ? '#40618f' : '#2f80d8'; ctx.fill(); }
    ctx.globalAlpha = 1; line(ctx, 5, lo); line(ctx, 2.2, hi);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 0.3; ctx.moveTo(Math.cos(a) * R * 0.35, Math.sin(a) * R * 0.35); ctx.lineTo(Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.75); }
    ctx.moveTo(R * 0.25, 0); ctx.arc(0, 0, R * 0.25, 0, TAU);
    ctx.globalAlpha = 0.9; line(ctx, 4, lo); line(ctx, 1.6, hi);
    ctx.globalAlpha = 1; ctx.restore();
  }

  // ---------- Fähigkeiten-Optik je Weg (0.9 P3) ----------
  // Stufe des dunklen Wegs für die Fähigkeiten setzt player.renderGround je Bild (nur Zeichnen, aus den Talentpunkten).
  // Farben je Weg: hell = Warmweiß mit himmelblauer Unterlage; Zwielicht = Silber mit stahlgrauer Unterlage; Sonnenfinsternis = schwarzer
  // Kern mit silberweißem Rand (der helle Rand trägt die Wirkung, schwarz allein verschwindet auf dunklem Boden). Kein Violett, Rot, Eisblau.
  let curPath = 'light';
  function setPath(p) { curPath = p === 'twilight' || p === 'eclipse' ? p : 'light'; }
  function path() { return curPath; }
  const FX = {
    light: { core: '#ffffff', glow: '#fff6dc', fill: '#fff1c9', edge: '#8fc8ff', under: '#1d5aa3', dark: false },
    twilight: { core: '#f2f5fa', glow: '#dfe4ec', fill: '#c3cad5', edge: '#aab4c4', under: '#2a3140', dark: false },
    eclipse: { core: '#e3e8f0', glow: '#e3e8f0', fill: '#0b0c10', edge: '#e3e8f0', under: '#0b0c10', dark: true },
  };
  function fx(p) { return FX[p || curPath] || FX.light; }

  // Lichtsäule (Richtspruch, Himmelsurteil): weiche Säule ohne Kästchen und Stufen – ein Verlauf von unten nach oben (je Weg einmal
  // angelegt und wiederverwendet), schmaler werdend, mit hellem Kern; unten ein flacher Lichtring. k = 0..1 (Ablauf), w = halbe Breite.
  const PILLAR_H = 230;
  const grads = { ctx: null, o: {}, e: {}, c: {} }; // je Leinwand: Art → Farbe → Verlauf (ohne Zeichenketten je Bild)
  function pillarGrad(ctx, key, col, a0) {
    if (grads.ctx !== ctx) { grads.o = {}; grads.e = {}; grads.c = {}; grads.ctx = ctx; }
    const tab = grads[key];
    let g = tab[col];
    if (!g) {
      g = ctx.createLinearGradient(0, 0, 0, -PILLAR_H);
      g.addColorStop(0, G.drawKit.rgba(col, a0));
      g.addColorStop(0.55, G.drawKit.rgba(col, a0 * (key === 'e' ? 0.75 : 0.45))); // Kanten der dunklen Säule laufen später aus
      g.addColorStop(1, G.drawKit.rgba(col, 0));
      tab[col] = g;
    }
    return g;
  }
  function taper(ctx, w0, w1) {
    ctx.beginPath(); ctx.moveTo(-w0, 0); ctx.lineTo(-w1, -PILLAR_H); ctx.lineTo(w1, -PILLAR_H); ctx.lineTo(w0, 0);
    ctx.quadraticCurveTo(0, w0 * 0.35, -w0, 0); ctx.closePath();
  }
  function drawPillar(ctx, x, y, w0, k, p) {
    const F2 = fx(p), a = 1 - k, w = w0 * (1 - 0.45 * k);
    ctx.save(); ctx.translate(x, y);
    ctx.globalAlpha = a;
    taper(ctx, w, w * 0.55); ctx.fillStyle = pillarGrad(ctx, 'o', F2.dark ? F2.fill : F2.glow, F2.dark ? 0.8 : 0.5); ctx.fill();
    if (F2.dark) { // dunkle Säule: silberweiße Kanten
      ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w * 0.55, -PILLAR_H); ctx.moveTo(w, 0); ctx.lineTo(w * 0.55, -PILLAR_H);
      ctx.lineWidth = 3; ctx.strokeStyle = pillarGrad(ctx, 'e', F2.edge, 0.95); ctx.stroke();
    }
    taper(ctx, w * (F2.dark ? 0.34 : 0.28), w * 0.12); ctx.fillStyle = pillarGrad(ctx, 'c', F2.core, 0.9); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, w * 1.45, w * 0.55, 0, 0, TAU);
    ctx.lineWidth = 4; ctx.strokeStyle = F2.under; ctx.stroke();
    ctx.lineWidth = 1.8; ctx.strokeStyle = F2.core; ctx.stroke();
    ctx.restore();
  }

  // Sonnenkreis: Lichtwelle läuft vom Paladin bis an den Rand (echter Radius), außen ein Kranz aus 16 spitzen Sonnenstrahlen.
  // Klar anders als der Zorn (kleiner Strahlenkranz an der Figur) und das Gelöbnis (stehende Kuppel). pull = Talent „Schwarze Sonne“:
  // Strahlen zeigen nach innen. k = 0..1, R = Radius.
  function drawSunCircle(ctx, x, y, R, k, pull, p) {
    const F2 = fx(p), e = 1 - (1 - k) * (1 - k), rr = R * (0.25 + 0.75 * e), a = 1 - k;
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.arc(0, 0, rr * 0.72, 0, TAU, true);
    ctx.globalAlpha = (F2.dark ? 0.5 : 0.4) * a; ctx.fillStyle = F2.fill; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU);
    ctx.globalAlpha = 0.85 * a; ctx.lineWidth = 6; ctx.strokeStyle = F2.under; ctx.stroke();
    ctx.globalAlpha = a; ctx.lineWidth = F2.dark ? 3.2 : 2.4; ctx.strokeStyle = F2.core; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * TAU, ca = Math.cos(ang), sa = Math.sin(ang), hw = 0.07;
      const tipR = pull ? rr - 16 : rr + 15, baseR = pull ? rr - 2 : rr + 2;
      ctx.moveTo(Math.cos(ang - hw) * baseR, Math.sin(ang - hw) * baseR); ctx.lineTo(ca * tipR, sa * tipR); ctx.lineTo(Math.cos(ang + hw) * baseR, Math.sin(ang + hw) * baseR);
    }
    ctx.globalAlpha = a; ctx.fillStyle = F2.dark ? F2.edge : F2.glow; ctx.fill(); // dunkel: weiße Zacken mit schwarzer Kontur (Vorlage 17)
    ctx.lineWidth = F2.dark ? 1.6 : 1.4; ctx.strokeStyle = F2.dark ? F2.fill : F2.under; ctx.stroke();
    ctx.restore();
  }

  // Gelöbnis: stehende achteckige Schutzkuppel (blasse Fläche, doppelter Rand) mit vier Schwurzeichen (kleine Kreuze), die langsam kreisen.
  // Randstärke = verbleibender Schild. Klar anders als Zorn (Strahlen) und Sonnenkreis (laufende Welle). k = Ein-/Ausblenden.
  function octagon(ctx, R) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; if (i) ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); else ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); }
    ctx.closePath();
  }
  function drawVow(ctx, x, y, r, t, k, left) {
    const F2 = fx(), R = r * 3.5, q = Math.max(0.25, Math.min(1, left)); // größer und eckig: hebt sich von der runden Zorn-Marke (r × 2,85) ab
    ctx.save(); ctx.translate(x, y);
    octagon(ctx, R);
    ctx.globalAlpha = (F2.dark ? 0.4 : 0.22) * k; ctx.fillStyle = F2.dark ? F2.fill : F2.edge; ctx.fill();
    ctx.globalAlpha = 0.8 * k; ctx.lineWidth = 3 + 3 * q; ctx.strokeStyle = F2.under; ctx.stroke();
    ctx.globalAlpha = k; ctx.lineWidth = 1.2 + 1.4 * q; ctx.strokeStyle = F2.core; ctx.stroke();
    octagon(ctx, R - 6); ctx.globalAlpha = 0.5 * k; ctx.lineWidth = 1; ctx.strokeStyle = F2.core; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const ang = t * 0.5 + (i / 4) * TAU, cx = Math.cos(ang) * R, cy = Math.sin(ang) * R;
      ctx.moveTo(cx - 7, cy); ctx.lineTo(cx + 7, cy); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 7);
    }
    ctx.lineCap = 'round'; ctx.globalAlpha = k; ctx.lineWidth = 5; ctx.strokeStyle = F2.under; ctx.stroke();
    ctx.lineWidth = 2.2; ctx.strokeStyle = F2.core; ctx.stroke();
    ctx.restore();
  }

  // Strahl der Gnade aus der Waffe (nicht aus dem Schild): Startpunkt an der Waffenhand vor der Figur. Gerader Lichtstrahl mit
  // Unterlage, Glanzpunkte wandern nach vorn. Dunkel: schwarzer Kern mit silberweißen Kanten.
  function beamStart(px, py, r, ang, out) {
    const h = S().hand, fw = r * 1.5, sd = r * h[1] * 0.85;
    out.x = px + Math.cos(ang) * fw - Math.sin(ang) * sd;
    out.y = py + Math.sin(ang) * fw + Math.cos(ang) * sd;
    return out;
  }
  function drawBeam(ctx, x1, y1, x2, y2, width, t) {
    const F2 = fx();
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = width + 6; ctx.strokeStyle = F2.dark ? F2.edge : F2.under; ctx.globalAlpha = F2.dark ? 0.9 : 0.6; ctx.stroke();
    ctx.globalAlpha = F2.dark ? 1 : 0.55; ctx.lineWidth = width; ctx.strokeStyle = F2.dark ? F2.fill : F2.edge; ctx.stroke();
    ctx.globalAlpha = 1; ctx.lineWidth = width * 0.32; ctx.strokeStyle = F2.dark ? F2.edge : F2.core; ctx.stroke();
    const n = 3, gw = Math.max(3, width * 0.35);
    ctx.fillStyle = F2.glow;
    for (let j = 0; j < n; j++) { const u = (t * 1.6 + j / n) % 1; ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, gw, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  // Schwarze Explosion (Talent „Schwarzer Zorn“): schwarzer Kern, silberweißer Ring läuft nach außen. k = 0..1
  function drawDarkBurst(ctx, x, y, R, k) {
    const e = 1 - (1 - k) * (1 - k), a = 1 - k;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R * (0.3 + 0.7 * e), 0, TAU);
    ctx.globalAlpha = 0.6 * a; ctx.fillStyle = '#0b0c10'; ctx.fill();
    ctx.globalAlpha = a; ctx.lineWidth = 2.6; ctx.strokeStyle = '#e3e8f0'; ctx.stroke();
    ctx.restore();
  }

  // Himmelsurteil: Sonne über dem Paladin, solange das Urteil läuft (hell = weiße Sonne mit Strahlen, Sonnenfinsternis = schwarze
  // Sonne mit silberweißer Korona, Bild 18). left = verbleibender Anteil (0..1) zum Ausblenden, t = Zeit (s)
  function drawVerdictSun(ctx, x, y, t, left) {
    const F2 = fx(), R = 26, a = Math.min(1, left * 4, (1 - left) * 8 + 0.2);
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * TAU + t * 0.4, L = i % 2 ? R + 12 : R + 22;
      ctx.moveTo(Math.cos(ang - 0.12) * (R + 2), Math.sin(ang - 0.12) * (R + 2)); ctx.lineTo(Math.cos(ang) * L, Math.sin(ang) * L); ctx.lineTo(Math.cos(ang + 0.12) * (R + 2), Math.sin(ang + 0.12) * (R + 2));
    }
    ctx.fillStyle = F2.glow; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = F2.under; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
    ctx.fillStyle = F2.dark ? '#0b0c10' : F2.fill; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = F2.dark ? F2.edge : F2.under; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = F2.core; ctx.stroke();
    ctx.restore();
  }

  G.paladinLook = Object.freeze({
    drawTop, drawFront, drawFaithRing, drawWrathAura, drawWrathMarker, drawConsecration, palette: pal, lastTrail,
    setPath, path, fx, drawPillar, drawSunCircle, drawVow, beamStart, drawBeam, drawDarkBurst, drawVerdictSun,
  });
})();
