// Paladin „Sonnenwächter“ (0.9): Draufsicht und Titelfigur von vorn. Vorlage (nur lokal): Ausgaben/0.9-paladin/bilder/01-hauptvorlage-final.webp.
// Flügel-Schultern mit einzelnen Federn nach hinten, gewölbter Turmschild vor der linken Seite (linke Hand am Griff), Waffe in der rechten Hand:
// Sonnenhammer (Sonnenstern: Scheibe mit 8 langen, schmalen Strahlen), Lichtflegel (Kette, Kugel mit stumpfen Zacken), Flügellanze (lang, schlank).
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
  function ease(t) { return 1 - (1 - t) * (1 - t); }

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
  function sunhammer(ctx, r, rank, C, L) {
    const c = wcol(rank, C), disc = r * 0.4, ray = r * HAMMER_RAY;
    stick(ctx, -r * 0.3, L - disc + 1, C, 2.6);
    ctx.save(); ctx.translate(L, 0);
    ctx.beginPath(); // Sonnenstern als eine Form (Vorlage): 8 Strahlen, einer in Stielrichtung (also vorn/oben/unten/hinten wie im Bild), große Scheibe
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, hw = Math.PI / 8 * 0.86;
      ctx.moveTo(Math.cos(a - hw) * disc, Math.sin(a - hw) * disc);
      ctx.lineTo(Math.cos(a) * ray, Math.sin(a) * ray);
      ctx.lineTo(Math.cos(a + hw) * disc, Math.sin(a + hw) * disc);
      ctx.closePath();
    }
    ctx.moveTo(disc, 0); ctx.arc(0, 0, disc, 0, TAU);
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
    const c = wcol(rank, C), H = r * 0.45, ball = r * FLAIL_BALL, nub = r * FLAIL_NUB;
    stick(ctx, -r * 0.25, H, C, 2.6);
    const bx = H + Math.cos(swing) * (D - H), by = Math.sin(swing) * (D - H);
    for (let i = 1; i <= 3; i++) { // drei erkennbare Kettenringe mit Lücke
      const q = i / 4;
      ctx.beginPath(); ctx.arc(H + (bx - H) * q, by * q, r * 0.075, 0, TAU);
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
  function winglance(ctx, r, rank, C, T) {
    const c = wcol(rank, C), back = -r * 0.62, wx = T - r * 0.66;
    ctx.beginPath(); ctx.moveTo(back, 0); ctx.lineTo(wx + 2, 0); ctx.lineCap = 'round';
    out(ctx, 3.6 / K * 0.8, C); line(ctx, 1.8, C.metalLo);
    ctx.beginPath(); ctx.moveTo(-r * 0.12, 0); ctx.lineTo(r * 0.3, 0); line(ctx, 1.8, C.grip);
    for (let s = -1; s <= 1; s += 2) { // zwei kleine Flügel am Blattansatz
      ctx.beginPath(); ctx.moveTo(wx + r * 0.06, 0);
      ctx.quadraticCurveTo(wx - r * 0.06, s * r * 0.3, wx - r * 0.34, s * r * 0.26);
      ctx.quadraticCurveTo(wx - r * 0.14, s * r * 0.08, wx - r * 0.12, 0); ctx.closePath();
      ctx.fillStyle = rank >= 2 ? c.head : C.feather; ctx.fill(); outer(ctx, 1, C);
    }
    ctx.beginPath(); ctx.moveTo(wx, -r * 0.1); ctx.quadraticCurveTo(wx + r * 0.4, -r * 0.1, T, 0); ctx.quadraticCurveTo(wx + r * 0.4, r * 0.1, wx, r * 0.1); ctx.closePath();
    ctx.fillStyle = C.metal; ctx.fill(); outer(ctx, 1.2, C);
    ctx.beginPath(); ctx.moveTo(wx + 1.5, 0); ctx.lineTo(T - 3, 0); line(ctx, 0.8, c.tr || C.metalLo);
    dot(ctx, back, 0, 1.8, c.accent, C, 1);
  }

  // Haltung: Winkel ab der Hand und Vorstoß (× Radius) je Waffe und Angriffsfortschritt p (−1 = kein Angriff).
  // Ruhewinkel −0,2: die Waffe zeigt aus der seitlichen Hand leicht nach innen vorn.
  const REST = -0.2;
  const poseOut = { ang: 0, dx: 0 };
  function pose(base, p) {
    poseOut.dx = 0;
    if (base === 'winglance') { // gerader Stoß
      poseOut.ang = REST;
      if (p >= 0) poseOut.dx = p < 0.35 ? -0.22 * (p / 0.35) : p < 0.6 ? -0.22 + 0.42 * ease((p - 0.35) / 0.25) : 0.2 * (1 - (p - 0.6) / 0.4);
    } else if (base === 'lightflail') { // weiter Bogen von hinten rechts nach links vorn
      poseOut.ang = p < 0 ? REST : 1.9 - 3.1 * ease(Math.min(1, p * 1.25)) + (p > 0.8 ? 1.0 * (p - 0.8) / 0.2 : 0);
    } else { // Sonnenhammer: holt nach hinten aus und schlägt vorn auf
      poseOut.ang = p < 0 ? REST : p < 0.4 ? REST + 1.5 * ease(p / 0.4) : p < 0.6 ? REST + 1.5 - 2.0 * ease((p - 0.4) / 0.2) : REST - 0.5 + 0.5 * (p - 0.6) / 0.4;
      if (p >= 0 && p < 0.4) poseOut.dx = -0.1 * (p / 0.4);
    }
    return poseOut;
  }
  // Länge ab Hand, damit die Spitze in Ruhe genau bis reach × Radius reicht
  function lenFor(r, ang, tipExtra) {
    const h = S().hand, R = S().reach * r - tipExtra;
    const hx = h[0] * r, hy = h[1] * r, cx = Math.cos(ang), cy = Math.sin(ang);
    const b = hx * cx + hy * cy, c = hx * hx + hy * hy - R * R;
    return -b + Math.sqrt(b * b - c);
  }

  // Schlagspur: Hammer = Lichtring am Aufschlag, Flegel = weiter Bogen, Lanze = gerader Stoß (blaue Kante, warmweißer Kern)
  function attackFx(ctx, r, base, p, C) {
    if (p < 0) return;
    const core = C.eclipse ? C.rim : C.light, edge = C.eclipse ? '#0b0c10' : C.blue;
    const h = S().hand, hx = h[0] * r, hy = h[1] * r;
    ctx.save();
    if (base === 'sunhammer' && p >= 0.55) {
      const q = (p - 0.55) / 0.45, R = r * (0.4 + q * 1.3), a = REST - 0.5, L = lenFor(r, REST, r * HAMMER_RAY);
      ctx.translate(hx + Math.cos(a) * L, hy + Math.sin(a) * L);
      ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
      ctx.globalAlpha = 0.7 * (1 - q); line(ctx, 5, edge); ctx.globalAlpha = 1 - q * 0.7; line(ctx, 2.4, core);
    } else if (base === 'lightflail' && p > 0.05 && p < 0.95) {
      const a1 = pose('lightflail', p).ang, fade = 1 - p * p;
      ctx.translate(hx, hy);
      ctx.beginPath(); ctx.arc(0, 0, r * 1.3, 1.9, a1, true);
      ctx.globalAlpha = 0.6 * fade; line(ctx, 8, edge); ctx.globalAlpha = 0.9 * fade; line(ctx, 4, core);
    } else if (base === 'winglance' && p > 0.4 && p < 0.9) {
      const fade = 1 - (p - 0.4) / 0.5;
      ctx.translate(hx, hy); ctx.rotate(REST);
      ctx.beginPath(); ctx.moveTo(r * 0.7, 0); ctx.lineTo(r * 2.4, 0); ctx.lineCap = 'round';
      ctx.globalAlpha = 0.6 * fade; line(ctx, 6, edge); ctx.globalAlpha = 0.95 * fade; line(ctx, 2.6, core);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function weaponArm(ctx, r, base, rank, p, walk, offset, C) {
    const ps = pose(base, p);
    const ang = ps.ang + (p >= 0 ? offset : 0);
    const h = S().hand, hx = (h[0] + ps.dx) * r, hy = h[1] * r;
    armorArm(ctx, -r * 0.1, r * 0.8, -r * 0.45, r * 1.55, hx - 1, hy, r, C); // rechter Arm unter Waffe und Hand
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    if (base === 'lightflail') {
      const sw = p < 0 ? Math.sin(walk) * 0.14 : -0.45 * Math.sin(Math.max(0, p) * Math.PI);
      lightflail(ctx, r, rank, C, lenFor(r, REST, r * FLAIL_NUB), sw);
    } else if (base === 'winglance') winglance(ctx, r, rank, C, lenFor(r, REST, 0));
    else sunhammer(ctx, r, rank, C, lenFor(r, REST, r * HAMMER_RAY));
    dot(ctx, 0, 0, r * 0.17, C.armorLo, C, 1); // Hand umfasst den Griff
    ctx.beginPath(); ctx.moveTo(-r * 0.05, -r * 0.13); ctx.lineTo(-r * 0.05, r * 0.13); line(ctx, 0.6, C.outline);
    ctx.restore();
  }

  // look: aus equipmentLook.build (oder null = ohne Ausrüstung)
  // opts: { time, walk (Laufphase), swingOffset, path ('light'|'twilight'|'eclipse'), hurt (0..1), down (bool) }
  function drawTop(ctx, look, def, r, progress, opts) {
    const time = opts ? opts.time || 0 : 0, walk = opts ? opts.walk || 0 : 0;
    const offset = opts ? opts.swingOffset || 0 : 0, hurt = opts ? opts.hurt || 0 : 0;
    const C = pal(opts ? opts.path : null);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = wp && (wp.baseId === 'lightflail' || wp.baseId === 'winglance') ? wp.baseId : 'sunhammer';
    const rArm = rankOf(look, 'armor'), rHelm = rankOf(look, 'helmet'), rWp = rankOf(look, 'weapon');
    ctx.lineJoin = 'round';
    if (opts && opts.down) { drawDown(ctx, r, base, rArm, rHelm, rWp, C, time); return; }
    ctx.save();
    if (hurt > 0) { ctx.translate(-r * 0.35 * hurt, 0); ctx.rotate(0.3 * hurt); }
    cape(ctx, r, walk, rArm, C);
    wing(ctx, r, -1, rArm, C, time);
    wing(ctx, r, 1, rArm, C, time);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r * 0.7, 0, 0, TAU); ctx.fillStyle = C.armorLo; ctx.fill();
    attackFx(ctx, r, base, progress, C);
    shield(ctx, r, rArm, C, time, hurt * 0.55);
    helmet(ctx, r, rHelm, C, time);
    weaponArm(ctx, r, base, rWp, progress, walk, offset, C);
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
  function drawWrathAura(ctx, x, y, r, left, total, t) {
    if (!(left > 0)) return;
    const fade = Math.min(1, left), e = total - left;
    ctx.save();
    ctx.globalAlpha = 0.18 * fade;
    ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, TAU); ctx.fillStyle = '#fff1c9'; ctx.fill();
    ctx.globalAlpha = 0.75 * fade;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + t * 0.6;
      ctx.moveTo(x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55); ctx.lineTo(x + Math.cos(a) * r * 2.1, y + Math.sin(a) * r * 2.1);
    }
    ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#8fc8ff'; ctx.stroke();
    if (e < 0.5) {
      const k = e / 0.5;
      ctx.globalAlpha = 0.85 * (1 - k);
      ctx.beginPath(); ctx.arc(x, y, 120 * (0.3 + 0.7 * k), 0, TAU); ctx.lineWidth = 2 + 4 * (1 - k); ctx.strokeStyle = '#fff1c9'; ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Titelfigur von vorn (Inventar, Titel; ausgearbeitete Fassung in P4) ----------
  function drawFront(ctx, look, def, x, y, r, time) {
    const C = pal(null);
    const u = r * G.artStyle.mage.frontUnit;
    const rArm = rankOf(look, 'armor'), rHelm = rankOf(look, 'helmet'), rWp = rankOf(look, 'weapon');
    const tArm = trimOf(rArm, C), tHelm = trimOf(rHelm, C);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = wp && (wp.baseId === 'lightflail' || wp.baseId === 'winglance') ? wp.baseId : 'sunhammer';
    ctx.save();
    ctx.translate(x, y + 1.4 * r);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 4.2 * u, 0.75 * u, 0, 0, TAU); ctx.fill();
    for (let s = -1; s <= 1; s += 2) { // Flügel hinter den Schultern
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(s * 1.6 * u, -8.2 * u); ctx.rotate(s * (-0.9 + i * 0.35));
        ctx.beginPath(); ctx.moveTo(0, -0.5 * u); ctx.quadraticCurveTo(s * 2.4 * u, -1.2 * u, s * 4.2 * u - s * i * 0.5 * u, -0.2 * u); ctx.quadraticCurveTo(s * 2.2 * u, 0.9 * u, 0, 0.5 * u); ctx.closePath();
        ctx.fillStyle = i === 1 ? C.feather : C.featherLo; ctx.fill(); out(ctx, 1.4, C);
        if (tArm && i === 0) line(ctx, 1, tArm);
        ctx.restore();
      }
    }
    ctx.beginPath(); // Umhang
    ctx.moveTo(-2.8 * u, -8.4 * u); ctx.lineTo(2.8 * u, -8.4 * u); ctx.quadraticCurveTo(4.2 * u, -4 * u, 3.9 * u, -1.4 * u);
    ctx.quadraticCurveTo(0, -2.1 * u, -3.9 * u, -1.4 * u); ctx.quadraticCurveTo(-4.2 * u, -4 * u, -2.8 * u, -8.4 * u); ctx.closePath();
    ctx.fillStyle = C.cape; ctx.fill(); ctx.save(); ctx.clip(); line(ctx, 1.2 * u, C.blue); ctx.restore(); out(ctx, 1.6, C);
    for (let s = -1; s <= 1; s += 2) { // Beine
      ctx.beginPath(); ctx.ellipse(s * 0.95 * u, -2.2 * u, 0.75 * u, 1.6 * u, 0, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, 1.4, C);
      ctx.beginPath(); ctx.ellipse(s * 1.0 * u, -0.5 * u, 0.95 * u, 0.55 * u, 0, 0, TAU); ctx.fillStyle = C.armorLo; ctx.fill(); out(ctx, 1.3, C);
    }
    ctx.beginPath(); ctx.ellipse(0, -6.0 * u, 2.3 * u, 2.6 * u, 0, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, 1.6, C); // Brustpanzer
    if (tArm) line(ctx, 1.1, tArm);
    ctx.beginPath(); ctx.moveTo(0, -7.8 * u); ctx.lineTo(0, -3.9 * u); line(ctx, 0.9 * u, C.blue); // blaue Mittelbahn
    ctx.beginPath(); ctx.ellipse(0, -3.7 * u, 2.2 * u, 0.45 * u, 0, 0, TAU); ctx.fillStyle = C.steel; ctx.fill(); out(ctx, 1.2, C); // Gürtel
    for (let s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.arc(s * 2.3 * u, -7.6 * u, 1.0 * u, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, 1.4, C); }
    // Kopf mit Helm und Kamm
    ctx.beginPath(); ctx.arc(0, -10.3 * u, 2.2 * u, 0, TAU); ctx.fillStyle = C.armor; ctx.fill(); out(ctx, 1.6, C);
    if (tHelm) line(ctx, 1.1, tHelm);
    ctx.beginPath(); ctx.ellipse(0, -9.9 * u, 1.35 * u, 1.0 * u, 0, 0, TAU); ctx.fillStyle = '#f0c9a6'; ctx.fill(); out(ctx, 1.1, C);
    ctx.fillStyle = '#16121c'; ctx.beginPath(); ctx.ellipse(-0.5 * u, -9.9 * u, 0.2 * u, 0.3 * u, 0, 0, TAU); ctx.ellipse(0.5 * u, -9.9 * u, 0.2 * u, 0.3 * u, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -12.6 * u); ctx.quadraticCurveTo(0.5 * u, -11.6 * u, 0, -11.1 * u); ctx.quadraticCurveTo(-0.5 * u, -11.6 * u, 0, -12.6 * u); ctx.fillStyle = C.blue; ctx.fill(); out(ctx, 1.1, C);
    // Waffe links (rechte Hand der Figur)
    ctx.save(); ctx.translate(-3.0 * u, -5.0 * u); ctx.rotate(-Math.PI / 2 - 0.25);
    if (base === 'lightflail') lightflail(ctx, u * 3, rWp, C, u * 4.2, 0.6);
    else if (base === 'winglance') winglance(ctx, u * 3, rWp, C, u * 7);
    else sunhammer(ctx, u * 3, rWp, C, u * 3.6);
    dot(ctx, 0, 0, 0.6 * u, C.armorLo, C, 1.2);
    ctx.restore();
    // Turmschild rechts
    ctx.beginPath(); ctx.moveTo(1.3 * u, -8.2 * u); ctx.lineTo(4.3 * u, -8.2 * u); ctx.quadraticCurveTo(4.5 * u, -3.4 * u, 2.8 * u, -1.6 * u); ctx.quadraticCurveTo(1.1 * u, -3.4 * u, 1.3 * u, -8.2 * u); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); ctx.save(); ctx.clip(); line(ctx, 0.9 * u, tArm || C.steel); ctx.restore(); out(ctx, 1.6, C);
    sun(ctx, 2.85 * u, -5.4 * u, 1.0 * u, C, rArm);
    ctx.restore();
  }

  // Weihe (Fähigkeit consecration): wie der abgenommene Entwurf (entwurf/0.9-paladin/paladin.js) – warmweiße Fläche mit blauer
  // Tönung (hebt sich auch auf Eis ab), Rand dunkelblau unterlegt mit hellem Kern, 8 kreisende Strahlen und Mittelring.
  // dark = dunkler Weg (P3): schwarze Fläche, silberner Kern
  function drawConsecration(ctx, x, y, R, t, dark) {
    const lo = dark ? '#0b0c10' : '#1d5aa3', hi = dark ? '#e6ebf2' : '#fff1c9';
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
    ctx.globalAlpha = dark ? 0.35 : 0.22; ctx.fillStyle = dark ? '#0b0c10' : '#fff6dc'; ctx.fill();
    if (!dark) { ctx.globalAlpha = 0.16; ctx.fillStyle = '#2f80d8'; ctx.fill(); }
    ctx.globalAlpha = 1; line(ctx, 5, lo); line(ctx, 2.2, hi);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 0.3; ctx.moveTo(Math.cos(a) * R * 0.35, Math.sin(a) * R * 0.35); ctx.lineTo(Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.75); }
    ctx.moveTo(R * 0.25, 0); ctx.arc(0, 0, R * 0.25, 0, TAU);
    ctx.globalAlpha = 0.9; line(ctx, 4, lo); line(ctx, 1.6, hi);
    ctx.globalAlpha = 1; ctx.restore();
  }

  G.paladinLook = Object.freeze({ drawTop, drawFront, drawFaithRing, drawWrathAura, drawConsecration, pose, palette: pal });
})();
