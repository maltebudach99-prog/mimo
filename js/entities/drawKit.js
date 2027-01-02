// Gemeinsame Zeichenhilfen (seit 0.5 Etappe B): Farben mit Deckkraft, Kreis, Vorwarnungen, Ring der Entfesselten.
// Kein zweites Zeichensystem: classVisuals.js und enemyVisuals.js nutzen circle()/rgba() von hier.
// Regeln: keine Allokation je Bild (Farben über den rgba-Cache), Canvas-Zustand zurücksetzen, nur zeichnen.
// Wird vor classVisuals.js/enemyVisuals.js geladen; G.artStyle wird erst beim Zeichnen gelesen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // ---------- Farben ----------
  // "#rrggbb" (nur Langform, kein "#fff" und keine Farbnamen) + Deckkraft → "rgba(r, g, b, a)". Cache ohne Schlüssel-String: Map je Farbe, Array je Stufe (0,025).
  const STEPS = 40;
  const alphaCache = new Map();
  function rgba(hex, alpha) {
    let row = alphaCache.get(hex);
    if (!row) {
      row = new Array(STEPS + 1).fill(null);
      alphaCache.set(hex, row);
    }
    const i = alpha <= 0 ? 0 : alpha >= 1 ? STEPS : Math.round(alpha * STEPS);
    let v = row[i];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = row[i] = `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${i / STEPS})`;
    }
    return v;
  }

  // ---------- Grundformen ----------
  function circlePath(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
  }

  // Kreis mit optionaler Füllung und Umriss (die eine gemeinsame Kreisfunktion)
  function circle(ctx, x, y, r, fill, stroke, lineWidth) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lineWidth || 2;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function ring(ctx, x, y, r, hex, alpha, width) {
    circlePath(ctx, x, y, r);
    ctx.lineWidth = width || 2;
    ctx.strokeStyle = rgba(hex, alpha);
    ctx.stroke();
  }

  // ---------- Figuren (seit 0.5 Etappe C, Geistfüchsin) ----------
  // Umriss um den aktuellen Pfad; lineJoin wird zurückgesetzt
  function outline(ctx, width, color) {
    const join = ctx.lineJoin;
    ctx.lineJoin = 'round';
    ctx.lineWidth = width || G.artStyle.figure.outlineWidth;
    ctx.strokeStyle = color || G.artStyle.figure.outline;
    ctx.stroke();
    ctx.lineJoin = join;
  }

  // Schatten unter einer Figur (Maße wie der Gegnerschatten)
  function shadow(ctx, x, y, r, scale) {
    const s = G.artStyle.shadow;
    const k = scale || 1;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.ellipse(x, y + r * s.offset, r * s.w * k, r * s.h * k, 0, 0, TAU);
    ctx.fill();
  }

  // Weicher Schein: radialer Verlauf einmal je Farbe als Bild (keine Verläufe je Bild);
  // globalAlpha des Aufrufers wird übernommen und wiederhergestellt
  const glowSprites = new Map();
  function glowSprite(hex) {
    let c = glowSprites.get(hex);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, rgba(hex, 0.9));
      gr.addColorStop(0.35, rgba(hex, 0.4));
      gr.addColorStop(1, rgba(hex, 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
      glowSprites.set(hex, c);
    }
    return c;
  }
  function groundGlow(ctx, x, y, r, hex, alpha) {
    if (alpha <= 0 || r <= 0) return;
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * Math.min(1, alpha);
    ctx.drawImage(glowSprite(hex), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = a0;
  }

  // Goldener Zeichenkreis am Boden (Erwachen bereit / Erwachen aktiv): zwei Ringe, acht Zeichen drehen sich langsam
  function sigil(ctx, x, y, r, t, hex, alpha) {
    if (alpha <= 0) return;
    ring(ctx, x, y, r, hex, 0.75 * alpha, 1.5);
    ring(ctx, x, y, r * 0.82, hex, 0.45 * alpha, 1);
    ctx.strokeStyle = rgba(hex, 0.85 * alpha);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = t * 0.4 + (i * TAU) / 8;
      const c = Math.cos(a), s = Math.sin(a);
      const mx = x + c * r * 0.91, my = y + s * r * 0.91;
      ctx.moveTo(mx - s * 3.5, my + c * 3.5);
      ctx.lineTo(mx + c * 3, my + s * 3);
      ctx.lineTo(mx + s * 3.5, my - c * 3.5);
    }
    ctx.stroke();
  }

  // ---------- Vorwarnungen (Stilblatt 13): Füllung + dunkle Kontur + Rand + heller, pulsierender Innenrand ----------
  function fillAlpha(progress, dense) {
    const w = G.artStyle.warn;
    return w.fillMin + (w.fillMax - w.fillMin) * progress + (dense > 1 ? w.dense2Fill : 0); // Stufe 2: kräftiger statt orangem Rand
  }
  // Kontur je Welt (theme.warnEdge { dark, darkAlpha, darkExtra, rim }, 0.7 Abschluss A4: Eisreich); null = Standard aus artStyle
  let warnEdgeLook = null;
  function setWarnEdge(look) {
    warnEdgeLook = look || null;
  }
  // dense 2: nur die dunkle Kontur (der orange Rand entfällt, die Füllung trägt die Farbe)
  function warnStroke(ctx, progress, dense) {
    const d = G.artStyle.danger, w = G.artStyle.warn, e = warnEdgeLook;
    ctx.lineWidth = w.edgeWidth + 2 + (e ? e.darkExtra : 0);
    ctx.strokeStyle = e ? rgba(e.dark, e.darkAlpha) : rgba(d.edgeDark, w.edgeDarkAlpha);
    ctx.stroke();
    if (dense > 1) return;
    ctx.lineWidth = w.edgeWidth;
    ctx.strokeStyle = rgba(e ? e.rim : d.warn, 0.75 + 0.25 * progress);
    ctx.stroke();
  }
  function innerStroke(ctx, t, dense) { // Stufe 2: warmer Innenrand (artStyle.warn.dense2Inner) – hell, aber nicht fast weiß
    const d = G.artStyle.danger, w = G.artStyle.warn;
    ctx.lineWidth = w.innerWidth;
    ctx.strokeStyle = rgba(dense > 1 ? w.dense2Inner : d.inner, w.innerMin + (w.innerMax - w.innerMin) * (0.5 + 0.5 * Math.sin(t * TAU * w.pulseHz)));
    ctx.stroke();
  }

  // progress 0 … 1 (Einschlag), t = Zeit in s (Pulsieren).
  // dense: Dichte-Stufe 0/1/2 (artStyle.warn.denseFrom) → 1 ohne Fortschrittsring, 2 zusätzlich ohne orangen Rand (Leistung);
  // dunkle Kontur, Füllung (zeigt den Fortschritt) und heller pulsierender Innenrand bleiben immer
  function warnCircle(ctx, x, y, r, progress, t, dense) {
    const d = G.artStyle.danger, w = G.artStyle.warn;
    if (G.obstacles && G.obstacles.active && G.obstacles.overTrench(x, y, r)) { // über Lava/Graben: dunkle Unterlage + Kontur
      circlePath(ctx, x, y, r + w.overTrench.contour / 2);
      trenchUnder(ctx);
    }
    circlePath(ctx, x, y, r);
    ctx.fillStyle = rgba(d.warnFill, fillAlpha(progress, dense));
    ctx.fill();
    warnStroke(ctx, progress, dense);
    const ri = Math.max(1, r - w.innerInset);
    circlePath(ctx, x, y, ri);
    innerStroke(ctx, t, dense);
    if (progress < 1 && !dense) { // Fortschritt: heller Ring wächst zum Rand
      circlePath(ctx, x, y, Math.max(1, ri * progress));
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rgba(d.inner, 0.5);
      ctx.stroke();
    }
  }

  // Dunkle Unterlage + Kontur auf dem aktuellen Pfad (Warnung über Lava/Graben, Werte warn.overTrench)
  function trenchUnder(ctx) {
    const u = G.artStyle.warn.overTrench;
    ctx.fillStyle = rgba(u.under, u.underAlpha);
    ctx.fill();
    ctx.lineWidth = u.contour;
    ctx.strokeStyle = rgba(u.under, u.contourAlpha);
    ctx.stroke();
    if (u.halo) { // helle Mittellinie in der dunklen Kontur (4b)
      ctx.lineWidth = u.halo;
      ctx.strokeStyle = rgba(G.artStyle.danger.inner, u.haloAlpha);
      ctx.stroke();
    }
  }
  // Liegt ein Streifen (Ursprung, Richtung, Länge, halbe Breite) über einem Graben? Kreise entlang der Achse (nur im Turm)
  function rectOverTrench(x, y, angle, len, hw) {
    const O = G.obstacles;
    if (!O || !O.active) return false;
    const c = Math.cos(angle), s = Math.sin(angle);
    const step = Math.max(8, hw);
    for (let u = Math.min(hw, len / 2); u < len + step; u += step) {
      const p = Math.min(u, len);
      if (O.overTrench(x + c * p, y + s * p, hw * 1.42)) return true;
      if (p >= len) break;
    }
    return false;
  }

  // Streifen (Ansturm): Ursprung (x, y), Richtung angle, Länge len, halbe Breite hw
  function warnRect(ctx, x, y, angle, len, hw, progress, t, dense) {
    const d = G.artStyle.danger, w = G.artStyle.warn;
    const under = rectOverTrench(x, y, angle, len, hw);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.rect(0, -hw, len, hw * 2);
    if (under) trenchUnder(ctx);
    ctx.fillStyle = rgba(d.warnFill, fillAlpha(progress, dense));
    ctx.fill();
    warnStroke(ctx, progress, dense);
    ctx.beginPath();
    ctx.rect(w.innerInset, -hw + w.innerInset, Math.max(1, len - w.innerInset * 2), Math.max(1, hw * 2 - w.innerInset * 2));
    innerStroke(ctx, t, dense);
    if (progress < 1 && !dense) {
      ctx.fillStyle = rgba(d.inner, 0.2);
      ctx.fillRect(0, -hw, len * progress, hw * 2);
    }
    ctx.restore();
  }

  // Kegel (Nahkampf): Spitze (x, y), Mitte angle, halber Öffnungswinkel half, Reichweite r
  function warnCone(ctx, x, y, angle, half, r, progress, t, dense) {
    const d = G.artStyle.danger, w = G.artStyle.warn;
    ctx.beginPath();
    if (half < Math.PI) ctx.moveTo(x, y); // Vollkreis (Großes Geläut, 0.10 D4) ohne Naht zur Mitte
    ctx.arc(x, y, r, angle - half, angle + half);
    ctx.closePath();
    if (G.obstacles && G.obstacles.active && G.obstacles.overTrench(x + Math.cos(angle) * r * 0.5, y + Math.sin(angle) * r * 0.5, r * 0.55)) trenchUnder(ctx);
    ctx.fillStyle = rgba(d.warnFill, fillAlpha(progress, dense));
    ctx.fill();
    warnStroke(ctx, progress, dense);
    const ri = Math.max(1, r - w.innerInset);
    const hi = Math.max(0.05, half - w.innerInset / ri);
    ctx.beginPath();
    ctx.arc(x, y, ri, angle - hi, angle + hi);
    innerStroke(ctx, t, dense);
    if (progress < 1 && !dense) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, ri * progress), angle - hi, angle + hi);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rgba(d.inner, 0.5);
      ctx.stroke();
    }
  }

  // Bausteine für frei geformte Warnungen (kartenweite Muster): wirken auf den aktuellen Pfad des Aufrufers.
  // Reihenfolge wie bei warnCircle: warnFill → warnEdge (Außenpfad) → warnInner (nach innen versetzter Pfad).
  function warnFill(ctx, progress, dense, evenodd) {
    ctx.fillStyle = rgba(G.artStyle.danger.warnFill, fillAlpha(progress, dense));
    if (evenodd) ctx.fill('evenodd');
    else ctx.fill();
  }
  function warnEdge(ctx, progress, dense) {
    warnStroke(ctx, progress, dense);
  }
  function warnInner(ctx, t, dense) { // dense optional (fehlt = Stufe 0/1)
    innerStroke(ctx, t, dense);
  }

  // ---------- Entfesselte Gegner (Stilblatt 14): rot-goldener Doppelring + bis zu 2 Symbole über dem Kopf ----------
  const SYMBOLS = Object.freeze({
    fast(ctx, x, y, s) { // zwei Pfeilspitzen
      ctx.beginPath();
      ctx.moveTo(x - s * 0.7, y - s * 0.55); ctx.lineTo(x - s * 0.1, y); ctx.lineTo(x - s * 0.7, y + s * 0.55);
      ctx.moveTo(x, y - s * 0.55); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x, y + s * 0.55);
      ctx.stroke();
    },
    shield(ctx, x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.7); ctx.lineTo(x + s * 0.6, y - s * 0.45); ctx.lineTo(x + s * 0.5, y + s * 0.2);
      ctx.lineTo(x, y + s * 0.72); ctx.lineTo(x - s * 0.5, y + s * 0.2); ctx.lineTo(x - s * 0.6, y - s * 0.45);
      ctx.closePath();
      ctx.stroke();
    },
    frenzy(ctx, x, y, s) { // Blitz-Zacke
      ctx.beginPath();
      ctx.moveTo(x + s * 0.2, y - s * 0.75); ctx.lineTo(x - s * 0.35, y + s * 0.05); ctx.lineTo(x + s * 0.15, y + s * 0.05);
      ctx.lineTo(x - s * 0.2, y + s * 0.75);
      ctx.stroke();
    },
    explode(ctx, x, y, s) { // Bombe mit Zündschnur (Teil 2)
      circlePath(ctx, x - s * 0.1, y + s * 0.15, s * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.25, y - s * 0.25); ctx.lineTo(x + s * 0.55, y - s * 0.6);
      ctx.stroke();
    },
    split(ctx, x, y, s) { // zwei Kreise (Teil 2)
      circlePath(ctx, x - s * 0.3, y, s * 0.36); ctx.stroke();
      circlePath(ctx, x + s * 0.3, y, s * 0.36); ctx.stroke();
    },
    heal(ctx, x, y, s) { // Plus (Teil 2)
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y); ctx.lineTo(x + s * 0.6, y);
      ctx.moveTo(x, y - s * 0.6); ctx.lineTo(x, y + s * 0.6);
      ctx.stroke();
    },
  });

  // Ring und Plaketten werden je Radius bzw. Symbol einmal in ein kleines Bild gezeichnet (doppelte Auflösung)
  // und danach nur noch eingesetzt – bei vielen Entfesselten deutlich schneller als Striche je Bild.
  const SPRITE_SCALE = 2;
  const ringSprites = new Map();   // gerundeter Gegnerradius → Canvas
  const plaqueSprites = new Map(); // Symbol-ID → Canvas
  function makeSprite(size, paint) {
    const c = document.createElement('canvas');
    c.width = c.height = Math.ceil(size * SPRITE_SCALE);
    const g = c.getContext('2d');
    g.scale(SPRITE_SCALE, SPRITE_SCALE);
    paint(g, size / 2);
    return c;
  }
  function ringSprite(r) {
    const key = Math.round(r);
    let c = ringSprites.get(key);
    if (!c) {
      const d = G.artStyle.danger, v = G.artStyle.variant;
      c = makeSprite((key + v.ring[0] + 4) * 2, (g, m) => {
        ring(g, m, m, key + v.ring[0], d.edgeDark, 0.6, 4.5);
        ring(g, m, m, key + v.ring[0], d.variant, 0.95, 2.5);
        ring(g, m, m, key + v.ring[1], d.variantGold, 0.9, 1.5);
      });
      ringSprites.set(key, c);
    }
    return c;
  }
  function plaqueSprite(id) {
    let c = plaqueSprites.get(id);
    if (!c) {
      const d = G.artStyle.danger, s = G.artStyle.variant.symbolSize;
      c = makeSprite((s + 3) * 2, (g, m) => {
        circlePath(g, m, m, s + 1.5);
        g.fillStyle = rgba(d.edgeDark, 0.85);
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = d.variantGold;
        g.stroke();
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.lineWidth = 1.6;
        g.strokeStyle = d.inner;
        SYMBOLS[id](g, m, m, s * 0.8);
      });
      plaqueSprites.set(id, c);
    }
    return c;
  }

  // ---------- Zusätze der Entfesselten (0.7 G2, Vorlagen 7–9): je Eigenschaft EIN Zusatz, auf allen Gegnern gleich ----------
  // Je Eigenschaft und gerundetem Radius einmal vorgezeichnet, im Kampf nur drawImage (Farben artStyle.variant.marks).
  // Gegner-Koordinaten (+x = Blickrichtung): schnell hinter dem Körper, rasend/explodiert auf dem Körper, Schild rundum (eine Platte
  // je Viertel Schild), heilt steigt über dem Gegner auf (Weltkoordinaten). „Teilt sich“ zeichnet enemyVisuals (Hälften) + variantSeam.
  const MARK_IDS = ['fast', 'shield', 'frenzy', 'explode', 'split'];
  const markSprites = { fast: [], shield: [], frenzy: [], explode: [], split: [] }; // Index = Radius × 8 + Stufe
  let plusSprite = null;
  const MARK_PAINT = {
    fast(g, m, r, C) { // drei Windstreifen, beginnen in der Bildmitte (dort setzt variantMarksUnder sie hinter die Form) und laufen nach hinten aus:
      // nach hinten dünner und blasser, dunkle Unterlage für helle Böden, Lücken zwischen den Streifen (Warnkreise darunter bleiben sichtbar)
      const w = fastWidth(r, C), dy = Math.max(C.gapMin, r * C.gapR), L = fastLen(r, C);
      const SET = [[-dy, L * C.side], [0, L], [dy, L * C.side]];
      const streak = (y, len, pad, col, a0, a1) => { // spitz zulaufend, vorn rund, Verlauf nach hinten – ohne Fugen
        const h0 = w / 2 + pad, h1 = w * 0.18 + pad, yy = m + y, grad = g.createLinearGradient(m, 0, m - len, 0);
        grad.addColorStop(0, rgba(col, a0)); grad.addColorStop(1, rgba(col, a1));
        g.beginPath();
        g.arc(m, yy, h0, -Math.PI / 2, Math.PI / 2);
        g.lineTo(m - len, yy + h1);
        g.arc(m - len, yy, h1, Math.PI / 2, Math.PI * 1.5);
        g.closePath();
        g.fillStyle = grad; g.fill();
      };
      for (const [y, len] of SET) streak(y, len, 1.75, C.under, C.underAlpha, C.underAlpha * 0.35);
      for (const [y, len] of SET) streak(y, len, 0, C.streak, C.alpha, C.alpha * 0.25);
    },
    shield(g, m, r, C, n) { // n von vier Platten auf den Diagonalen, knapp außerhalb des Körpers (klein: schmaler, ohne Licht – kein Zackenring)
      const r0 = r + C.gap, r1 = r0 + C.depth, small = r < C.small, span = small ? C.span * 0.85 : C.span;
      for (let k = 0; k < n; k++) {
        const a = Math.PI / 4 + (k * Math.PI) / 2;
        g.beginPath();
        g.arc(m, m, r1, a - span, a + span);
        g.arc(m, m, r0, a + span * 0.9, a - span * 0.9, true);
        g.closePath();
        g.lineJoin = 'round';
        g.lineWidth = 3; g.strokeStyle = rgba(C.edge, 0.85); g.stroke();
        g.fillStyle = C.plate; g.fill();
        if (small) continue;
        g.beginPath(); g.arc(m, m, r1 - 1, a - span * 0.8, a + span * 0.8);
        g.lineWidth = 1.3; g.strokeStyle = C.hi; g.stroke();
        circlePath(g, m + Math.cos(a) * (r0 + r1) / 2, m + Math.sin(a) * (r0 + r1) / 2, 1.1);
        g.fillStyle = C.lo; g.fill();
      }
    },
    frenzy(g, m, r, C, hot) { // gezackte Risse über den Körper; rasend: heller, mit warmem Schein
      const w = Math.max(1.4, r * 0.085);
      const lines = [[[0.05, 0.04], [0.3, -0.12], [0.44, 0.05], [0.68, -0.14]], [[-0.04, 0], [-0.3, 0.18], [-0.46, 0.04], [-0.72, 0.24]], [[0, 0.06], [0.1, 0.32], [-0.06, 0.5], [0.08, 0.72]], [[0.02, -0.04], [-0.14, -0.3], [0.02, -0.48], [-0.12, -0.7]]];
      g.lineCap = g.lineJoin = 'round';
      for (let pass = hot ? 0 : 1; pass < 3; pass++) {
        g.beginPath();
        for (const L of lines) { g.moveTo(m + L[0][0] * r, m + L[0][1] * r); for (let i = 1; i < L.length; i++) g.lineTo(m + L[i][0] * r, m + L[i][1] * r); }
        if (pass === 0) { g.lineWidth = w * 3.2; g.strokeStyle = rgba(C.glow, C.glowAlpha); } // Schein bleibt im Körperumriss (Risse ≤ 0,72 r)
        else if (pass === 1) { g.lineWidth = w + 2; g.strokeStyle = rgba(C.edge, 0.8); }
        else { g.lineWidth = w; g.strokeStyle = hot ? C.hot : C.crack; }
        g.stroke();
      }
    },
    explode(g, m, r, C) { // glühender Kern: weicher Schein, heller Mittelpunkt mit dunkler Kante
      const R = Math.max(7, r * 0.62), core = Math.max(3, r * 0.2);
      const grad = g.createRadialGradient(m, m, core * 0.5, m, m, R);
      grad.addColorStop(0, rgba(C.glow, C.glowAlpha));
      grad.addColorStop(0.45, rgba(C.glow, C.glowAlpha * 0.45));
      grad.addColorStop(1, rgba(C.glow, 0));
      circlePath(g, m, m, R); g.fillStyle = grad; g.fill();
      circlePath(g, m, m, core + 0.4); g.lineWidth = 1.6; g.strokeStyle = rgba(C.edge, 0.9); g.stroke(); // dunkler Außenring: hebt sich von Glut ab
      g.fillStyle = C.core; g.fill();
    },
    split(g, m, r, C) { // gerader Spalt längs durch den Körper
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(m - r * 1.05, m); g.lineTo(m + r * 1.05, m);
      g.lineWidth = C.width + 2.4; g.strokeStyle = rgba(C.edge, 0.85); g.stroke();
      g.lineWidth = C.width; g.strokeStyle = C.seam; g.stroke();
    },
  };
  const MARK_EXT = { frenzy: 0.9, explode: 0.7, split: 1.1 }; // Reichweite in r (Schild: r + Platten, schnell: Streifenlänge ab der Bildmitte)
  function fastLen(r, C) { return C.len + r * C.lenR; }
  function fastWidth(r, C) { return Math.max(C.width, r * C.widthR); }
  function markSprite(id, radius, n) {
    const r = Math.round(radius), row = markSprites[id], i = r * 8 + (n || 0);
    let c = row[i];
    if (!c) {
      const C = G.artStyle.variant.marks[id];
      const half = id === 'shield' ? r + C.gap + C.depth + 4 : id === 'fast' ? Math.ceil(Math.max(fastLen(r, C), Math.max(C.gapMin, r * C.gapR)) + fastWidth(r, C) + 6) : Math.ceil(r * MARK_EXT[id] + 6);
      c = makeSprite(half * 2, (g, m) => MARK_PAINT[id](g, m, r, C, n || 0));
      c.half = half;
      row[i] = c;
    }
    return c;
  }
  function healPlus() {
    if (!plusSprite) {
      const C = G.artStyle.variant.marks.heal, s = C.size;
      plusSprite = makeSprite((s + 4) * 2, (g, m) => {
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(m - s, m); g.lineTo(m + s, m); g.moveTo(m, m - s); g.lineTo(m, m + s);
        g.lineWidth = C.width + 3; g.strokeStyle = rgba(C.edge, 0.9); g.stroke(); // dunkle Kante 1,5 px (Wald, Eis)
        g.lineWidth = C.width; g.strokeStyle = C.plus; g.stroke();
      });
      plusSprite.half = s + 4;
    }
    return plusSprite;
  }
  function markAt(ctx, c, x, y) {
    ctx.drawImage(c, x - c.half, y - c.half, c.half * 2, c.half * 2);
  }
  // Hat der Gegner die Eigenschaft als Entfesselter? (eingebaute Eigenschaften, Index < affixInnate, bekommen keinen Zusatz)
  function variantHas(e, id) {
    for (let i = e.affixInnate; i < e.affixCount; i++) if (e.affixIds[i] === id) return true;
    return false;
  }
  // Vor der Gegnerform (lokal, gedreht): Windstreifen „schnell“, flirren leicht nach hinten. back = wie weit die gezeichnete Form hinter der Mitte
  // endet (Schwanz, Umhang; enemyVisuals.backOf) – die Streifen beginnen dahinter und hinter dem Doppelring, sonst verdeckt sie der Körper
  function variantMarksUnder(ctx, e, r, t, back) {
    if (!variantHas(e, 'fast')) return;
    const C = G.artStyle.variant.marks.fast;
    markAt(ctx, markSprite('fast', r, 0), -Math.max(r + C.ring, (back || r) + C.behind) - Math.abs(Math.sin(t * TAU * C.jitterHz)) * 2, 0);
  }
  // Nach der Gegnerform (lokal, gedreht): Risse, Kern, Schildplatten (eine je Viertel Schild, weg mit dem Schild)
  function variantMarksOver(ctx, e, r, t) {
    for (let i = e.affixInnate; i < e.affixCount; i++) {
      const id = e.affixIds[i];
      if (id === 'frenzy') markAt(ctx, markSprite('frenzy', r, e.frenzied ? 1 : 0), 0, 0);
      else if (id === 'explode') {
        const a0 = ctx.globalAlpha;
        ctx.globalAlpha = a0 * (0.8 + 0.2 * Math.sin(t * TAU * G.artStyle.variant.marks.explode.hz));
        markAt(ctx, markSprite('explode', r, 0), 0, 0);
        ctx.globalAlpha = a0;
      } else if (id === 'shield' && e.shield > 0 && e.shieldMax > 0) {
        markAt(ctx, markSprite('shield', r, Math.max(1, Math.min(4, Math.ceil((4 * e.shield) / e.shieldMax)))), 0, 0);
      }
    }
  }
  // Über dem Gegner (Welt): „heilt“ – kleine Pluszeichen steigen rundum auf und verblassen
  function variantMarksTop(ctx, e, x, y, r, t) {
    if (!variantHas(e, 'heal')) return;
    const C = G.artStyle.variant.marks.heal, c = healPlus(), a0 = ctx.globalAlpha;
    for (let k = 0; k < C.count; k++) {
      const u = (t / C.period + k / C.count) % 1, a = 0.9 + (k * TAU) / C.count;
      ctx.globalAlpha = a0 * Math.sin(u * Math.PI);
      markAt(ctx, c, x + Math.cos(a) * (r + 5), y + Math.sin(a) * r * 0.55 + (0.4 - u) * r * 1.1);
    }
    ctx.globalAlpha = a0;
  }
  function variantSeam(ctx, r) {
    markAt(ctx, markSprite('split', r, 0), 0, 0);
  }

  // ---------- Eingefrorene Gegner (0.7 G2, Befund 0.5 Nr. 5.2): eckiger Eisblock über dem Gegner ----------
  // Je gerundetem Radius einmal vorgezeichnet (Farben artStyle.frozen), im Kampf nur drawImage in Weltkoordinaten (dreht nicht mit).
  // Helle Kante zwischen dunkler Unterkontur → lesbar auf Schnee, Eis und dunklen Böden; drei helle Facetten + Glanz = „Eis“, nicht „Schild“.
  const frozenSprites = [];
  function frozenSprite(radius) {
    const r = Math.round(radius);
    let c = frozenSprites[r];
    if (!c) {
      const C = G.artStyle.frozen, small = r < C.small, pad = small ? C.padSmall : C.pad, spike = small ? C.spikeSmall : C.spike;
      const n = r < C.fewUpTo ? C.sidesSmall : C.sides, out = 1 / Math.cos(Math.PI / n + 0.06); // Ecken so weit außen, dass auch die Kantenmitten bei r + pad liegen (inkl. Versatz)
      const half = Math.ceil((r + pad + spike) * out + C.underWidth / 2 + 3);
      c = makeSprite(half * 2, (g, m) => {
        const R = r + pad, px = [], py = [];
        for (let k = 0; k < n; k++) { // Ecken leicht unregelmäßig (±0,06 rad, nie nach innen), jede dritte als Kristallspitze
          const a = -Math.PI / 2 + (k * TAU) / n + (k % 2 ? 0.06 : -0.06);
          const rr = (R + (k % 3 === 0 ? spike : k % 2 ? 0.7 : 0)) * out;
          px.push(m + Math.cos(a) * rr);
          py.push(m + Math.sin(a) * rr);
        }
        g.beginPath();
        for (let k = 0; k < n; k++) if (k) g.lineTo(px[k], py[k]); else g.moveTo(px[k], py[k]);
        g.closePath();
        g.lineJoin = 'round';
        const lit = g.createLinearGradient(m - R, m - R, m + R, m + R); // oben links heller (Licht), unten rechts kälter
        lit.addColorStop(0, rgba(C.shine, C.shineAlpha));
        lit.addColorStop(1, rgba(C.fill, C.fillAlpha));
        g.fillStyle = lit;
        g.fill();
        g.lineWidth = C.underWidth;
        g.strokeStyle = rgba(C.under, C.underAlpha);
        g.stroke();
        g.lineWidth = C.edgeWidth;
        g.strokeStyle = C.edge;
        g.stroke();
        const fx = m - r * 0.25, fy = m - r * 0.3; // Lichtpunkt oben links
        g.lineCap = 'round';
        for (const [o, col, al, w] of [[0.8, C.under, C.facetUnder, 1], [0, C.facet, C.facetAlpha, Math.max(1.3, r * 0.08)]]) { // dunkle Gegenlinie, dann hell
          g.beginPath();
          for (const k of [1, 3, 5]) { g.moveTo(fx + o, fy + o); g.lineTo(fx + o + (px[k] - fx) * 0.8, fy + o + (py[k] - fy) * 0.8); }
          g.lineWidth = w;
          g.strokeStyle = rgba(col, al);
          g.stroke();
        }
        g.beginPath(); // Glanz: heller Bogen oben links am Rand
        g.arc(m, m, R - 1.6, -2.75, -1.95);
        g.lineWidth = 2;
        g.strokeStyle = rgba(C.facet, 0.7);
        g.stroke();
      });
      c.half = half;
      frozenSprites[r] = c;
    }
    return c;
  }
  function frozenShell(ctx, x, y, r) {
    const c = frozenSprite(r);
    ctx.drawImage(c, x - c.half, y - c.half, c.half * 2, c.half * 2);
  }

  // Alle Bilder vorab erzeugen (beim Start, nicht im ersten Kampfbild): Radien aller Gegner, die entfesselt
  // werden können, und alle Symbole; seit 0.7 G2 auch die Zusätze je Eigenschaft und der Eisblock (eingefroren, alle Gegner)
  function prewarm(enemies) {
    for (const id in SYMBOLS) plaqueSprite(id);
    healPlus();
    const parts = G.affixData && G.affixData.list.split ? G.affixData.list.split.parts : null; // Teile von „teilt sich“ haben eigene Radien
    for (const id in enemies) {
      const d = enemies[id];
      if (!d.prop) frozenSprite(d.radius);
      // Radius der Teile wie in AffixSystem.onDeath (js/systems/affixes.js): nur Gegner, die entfesselt werden können
      if (parts && !d.prop && d.category !== 'boss' && d.category !== 'miniboss' && d.category !== 'elite') frozenSprite(Math.max(6, Math.round(d.radius * parts.radiusFrac)));
      if (d.category === 'boss' || d.category === 'miniboss' || d.prop) continue;
      ringSprite(d.radius);
      if (d.category === 'elite') continue; // Eliten werden nie entfesselt
      for (const m of MARK_IDS) if (m !== 'shield') markSprite(m, d.radius, 0);
      markSprite('frenzy', d.radius, 1);
      for (let n = 1; n <= 4; n++) markSprite('shield', d.radius, n); // eine bis vier Platten
    }
  }

  // Ring um den Körper (vor der Gegnerform zeichnen): langsam atmender roter Schein + Doppelring (Bild)
  function variantRing(ctx, x, y, r, t) {
    const d = G.artStyle.danger, v = G.artStyle.variant;
    const pulse = 0.5 + 0.5 * Math.sin(t * TAU * v.glowHz);
    circlePath(ctx, x, y, r + v.ring[0] + 2);
    ctx.fillStyle = rgba(d.variant, 0.07 + 0.08 * pulse);
    ctx.fill();
    const c = ringSprite(r);
    const size = c.width / SPRITE_SCALE;
    ctx.drawImage(c, x - size / 2, y - size / 2, size, size);
  }

  // Symbol-Plaketten in einer Reihe, Mitte (x, y); symbols = Array mit Symbol-IDs, n = Anzahl (≤ maxSymbols)
  function variantSymbols(ctx, x, y, symbols, n) {
    const v = G.artStyle.variant;
    const count = Math.min(n, v.maxSymbols);
    const step = v.symbolSize * 2.5;
    for (let i = 0; i < count; i++) {
      const c = plaqueSprite(symbols[i]);
      const size = c.width / SPRITE_SCALE;
      ctx.drawImage(c, x + (i - (count - 1) / 2) * step - size / 2, y - size / 2, size, size);
    }
  }
  // Mondsichel als Pfad (Kreis R minus Kreis 0,8 R, um 0,55 R in Richtung rot versetzt; Schnittwinkel vorab gerechnet).
  // rot = Richtung der Öffnung. Mondbann-Kreis und Verwirrungs-Symbol (0.5 C Teil 2) – nur Pfad, Farbe setzt der Aufrufer.
  const CRESCENT_OUT = 0.924, CRESCENT_IN = 1.506, CRESCENT_D = 0.55, CRESCENT_R = 0.8;
  function crescentPath(ctx, x, y, r, rot) {
    ctx.beginPath();
    ctx.arc(x, y, r, rot + CRESCENT_OUT, rot + TAU - CRESCENT_OUT);
    ctx.arc(x + Math.cos(rot) * r * CRESCENT_D, y + Math.sin(rot) * r * CRESCENT_D, r * CRESCENT_R, rot - CRESCENT_IN, rot + CRESCENT_IN, true);
    ctx.closePath();
  }

  // ---------- Spielgefühl (seit 0.5 C Teil 3, artStyle.feel) ----------
  // Treffer-Aufblitzen: weiße Fläche (Figur +8 %) + kurzer Ring; k = 1 (gerade getroffen) … 0; noRing: nur Fläche (Budget)
  function hitFlash(ctx, x, y, r, k, noRing) {
    if (k <= 0) return;
    circlePath(ctx, x, y, r * (1 + 0.08 * k));
    ctx.fillStyle = rgba('#ffffff', 0.6 * k);
    ctx.fill();
    if (!noRing) ring(ctx, x, y, r + 4 + 8 * (1 - k), '#ffffff', 0.55 * k, 2);
  }

  // Pinselstrich: sichelförmiger, an den Enden spitz zulaufender Schwung mit hellem Kern (wächst schnell, verblasst).
  // angle = Mitte des Schwungs, spread = Bogenlänge (rad, Vorzeichen = Richtung), progress 0 … 1
  const BRUSH_N = 12;
  function brushStroke(ctx, x, y, angle, radius, spread, width, progress, hex) {
    if (progress >= 1 || progress < 0) return;
    const head = Math.min(1, progress * 2.2);
    const alpha = progress < 0.45 ? 1 : 1 - (progress - 0.45) / 0.55;
    const a0 = angle - spread / 2, a1 = a0 + spread * head;
    ctx.beginPath();
    for (let i = 0; i <= BRUSH_N; i++) {
      const a = a0 + ((a1 - a0) * i) / BRUSH_N;
      ctx.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
    }
    for (let i = BRUSH_N; i >= 0; i--) {
      const u = i / BRUSH_N, a = a0 + (a1 - a0) * u;
      const th = width * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.35 + 0.65 * u);
      ctx.lineTo(x + Math.cos(a) * (radius - th), y + Math.sin(a) * (radius - th));
    }
    ctx.closePath();
    ctx.lineWidth = 2; // dunkle Unterkontur: lesbar auf hellem Wald und Eis (art-director C Teil 3)
    ctx.strokeStyle = rgba('#080a12', 0.35 * alpha);
    ctx.stroke();
    ctx.fillStyle = rgba(hex, 0.55 * alpha);
    ctx.fill();
    ctx.beginPath(); // heller Kern
    for (let i = 3; i <= BRUSH_N; i++) {
      const a = a0 + ((a1 - a0) * i) / BRUSH_N;
      ctx.lineTo(x + Math.cos(a) * (radius - width * 0.3), y + Math.sin(a) * (radius - width * 0.3));
    }
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = rgba('#ffffff', 0.7 * alpha);
    ctx.stroke();
  }

  // Licht am Boden: additiver Schein (nur für dunkle Böden; Mischmodus wird zurückgesetzt)
  // Sprite je Farbe in Zielgröße (Radius auf 20 px gerundet, ungestreckt gezeichnet); höchstens LIGHT_SIZES Größen je Farbe
  const lightSprites = new Map();
  const LIGHT_SIZES = 8;
  function lightSprite(hex, r) {
    let row = lightSprites.get(hex);
    if (!row) {
      row = new Map();
      lightSprites.set(hex, row);
    }
    let c = row.get(r);
    if (!c) {
      if (row.size >= LIGHT_SIZES) row.delete(row.keys().next().value); // älteste Größe weicht (kein Neuaufbau aller)
      c = document.createElement('canvas');
      c.width = c.height = r * 2;
      c.getContext('2d').drawImage(glowSprite(hex), 0, 0, r * 2, r * 2);
      row.set(r, c);
    }
    return c;
  }
  function light(ctx, x, y, r, hex, alpha) {
    if (alpha <= 0 || r <= 0) return;
    const rr = Math.max(20, Math.round(r / 20) * 20);
    const op = ctx.globalCompositeOperation;
    const a0 = ctx.globalAlpha;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a0 * Math.min(1, alpha);
    ctx.drawImage(lightSprite(hex, rr), Math.round(x - rr), Math.round(y - rr));
    ctx.globalAlpha = a0;
    ctx.globalCompositeOperation = op;
  }

  // Dunkle Welt: Boden außerhalb des Lichtkreises um (lx, ly) abdunkeln – ein Sprite + 4 Rechtecke (ganze Pixel gegen Nähte)
  // Sprite in genau der Zielgröße (ungestrecktes Zeichnen ist beim Software-Rastern ca. 4 × schneller); neu nur bei anderer Größe
  const darkSprites = new Map();
  function darkSprite(hex, d) { // innen durchsichtig, außen voll dunkel
    let c = darkSprites.get(hex);
    if (!c || c.width !== d) {
      c = document.createElement('canvas');
      c.width = c.height = d;
      const g = c.getContext('2d');
      const h = d / 2;
      const gr = g.createRadialGradient(h, h, 0, h, h, h);
      gr.addColorStop(0, rgba(hex, 0));
      gr.addColorStop(0.5, rgba(hex, 0)); // hell bis halber Radius, dann weich dunkler (art-director C Teil 3)
      gr.addColorStop(1, rgba(hex, 1));
      g.fillStyle = gr;
      g.fillRect(0, 0, d, d);
      darkSprites.set(hex, c);
    }
    return c;
  }
  function darkness(ctx, vx, vy, vw, vh, lx, ly, radius, alpha, hex) {
    if (alpha <= 0) return;
    const x0 = Math.round(lx - radius), y0 = Math.round(ly - radius), d = Math.round(radius * 2);
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * alpha;
    ctx.drawImage(darkSprite(hex, d), x0, y0);
    ctx.fillStyle = hex;
    ctx.fillRect(vx, vy, vw, Math.max(0, y0 - vy));
    ctx.fillRect(vx, y0 + d, vw, Math.max(0, vy + vh - y0 - d));
    ctx.fillRect(vx, y0, Math.max(0, x0 - vx), d);
    ctx.fillRect(x0 + d, y0, Math.max(0, vx + vw - x0 - d), d);
    ctx.globalAlpha = a0;
  }

  // Bodenspur (gepoolt in G.GroundMarks): m.kind 'paw' | 'scorch' | 'spirit', k = Restanteil 1 … 0
  function groundMark(ctx, m, k) {
    const a = Math.min(1, k * 1.5);
    if (m.kind === 'paw') {
      ctx.fillStyle = rgba(m.color, 0.6 * a);
      const c = Math.cos(m.rot), s = Math.sin(m.rot), z = m.size;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 2.6 * z, 0, TAU);
      for (let i = -1; i <= 1; i++) {
        const tx = m.x + (c * 4.2 - s * i * 2.6) * z, ty = m.y + (s * 4.2 + c * i * 2.6) * z;
        ctx.moveTo(tx + 1.2 * z, ty);
        ctx.arc(tx, ty, 1.2 * z, 0, TAU);
      }
      ctx.fill();
    } else if (m.kind === 'scorch') {
      circlePath(ctx, m.x, m.y, m.size);
      ctx.fillStyle = rgba('#0a0606', 0.35 * a);
      ctx.fill();
    } else { // spirit: dunkler Brandfleck mit türkisem, verblassendem Rand (Fuchsfeuer)
      circlePath(ctx, m.x, m.y, m.size);
      ctx.fillStyle = rgba('#06141a', 0.3 * a);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rgba(m.color, 0.45 * a);
      ctx.stroke();
    }
  }

  // ---------- Räume (0.6 T2): Wandkante, Wandschatten, Lichtstrahl von oben ----------
  // Wandkante AUSSERHALB des Spielfelds (0…w, 0…h): Fläche, helle Oberkante zur Arena, Gussrippen alle rib px, dunkle Kontur.
  // c = { wall, wallTop, rib, outline }. Gezeichnet werden nur die sichtbaren Rippen (vx/vy/vw/vh = Sichtfenster).
  function wall(ctx, w, h, thick, rib, c, vx, vy, vw, vh) {
    ctx.fillStyle = c.wall;
    ctx.fillRect(-thick, -thick, w + thick * 2, thick);
    ctx.fillRect(-thick, h, w + thick * 2, thick);
    ctx.fillRect(-thick, 0, thick, h);
    ctx.fillRect(w, 0, thick, h);
    ctx.fillStyle = c.rib;
    const x0 = Math.max(0, Math.floor(vx / rib) * rib);
    const x1 = Math.min(w, vx + vw);
    for (let x = x0; x <= x1; x += rib) {
      ctx.fillRect(x - 7, -thick, 14, thick - 6);
      ctx.fillRect(x - 7, h + 6, 14, thick - 6);
    }
    const y0 = Math.max(0, Math.floor(vy / rib) * rib);
    const y1 = Math.min(h, vy + vh);
    for (let y = y0; y <= y1; y += rib) {
      ctx.fillRect(-thick, y - 7, thick - 6, 14);
      ctx.fillRect(w + 6, y - 7, thick - 6, 14);
    }
    ctx.fillStyle = c.wallTop; // Oberkante zur Arena
    ctx.fillRect(-6, -6, w + 12, 6);
    ctx.fillRect(-6, h, w + 12, 6);
    ctx.fillRect(-6, 0, 6, h);
    ctx.fillRect(w, 0, 6, h);
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(-1, -1, w + 2, h + 2);
  }

  // Wandschatten nach innen: Verlauf schwarz → durchsichtig, einmal als Streifenbild (kein Verlauf je Bild)
  let shadeStrip = null;
  function wallShadow(ctx, w, h, size, alpha) {
    if (!shadeStrip) {
      shadeStrip = document.createElement('canvas');
      shadeStrip.width = 64;
      shadeStrip.height = 1;
      const g = shadeStrip.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 64, 0);
      gr.addColorStop(0, 'rgba(0, 0, 0, 1)');
      gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 1);
    }
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * alpha;
    ctx.drawImage(shadeStrip, 0, 0, size, h);         // links
    ctx.save();
    ctx.translate(w, h);
    ctx.rotate(Math.PI);
    ctx.drawImage(shadeStrip, 0, 0, size, h);         // rechts
    ctx.restore();
    ctx.save();
    ctx.translate(w, 0);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(shadeStrip, 0, 0, size, w);         // oben
    ctx.restore();
    ctx.save();
    ctx.translate(0, h);
    ctx.rotate(-Math.PI / 2);
    ctx.drawImage(shadeStrip, 0, 0, size, w);         // unten
    ctx.restore();
    ctx.globalAlpha = a0;
  }

  // Schräger Lichtstrahl von oben: Trapez mit Verlauf (oben schmal, hell → unten breit, weich), einmal je Farbe als Bild.
  // (x, y) = Lichtfleck am Boden, angle = Neigung in Grad (Licht fällt von oben links ein), len = Länge, width = Breite unten.
  const shaftSprites = new Map();
  function shaftSprite(hex) {
    let c = shaftSprites.get(hex);
    if (!c) {
      c = document.createElement('canvas');
      c.width = 128;
      c.height = 256;
      const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, rgba(hex, 0));
      gr.addColorStop(0.35, rgba(hex, 0.7));
      gr.addColorStop(1, rgba(hex, 1));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(44, 0);
      g.lineTo(84, 0);
      g.lineTo(128, 256);
      g.lineTo(0, 256);
      g.closePath();
      g.fill();
      const pool = g.createRadialGradient(64, 246, 0, 64, 246, 64); // weicher Fleck am Boden
      pool.addColorStop(0, rgba(hex, 0.8));
      pool.addColorStop(1, rgba(hex, 0));
      g.fillStyle = pool;
      g.fillRect(0, 182, 128, 74);
      shaftSprites.set(hex, c);
    }
    return c;
  }
  function lightShaft(ctx, x, y, width, len, angleDeg, hex, alpha) {
    if (alpha <= 0) return;
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * Math.min(1, alpha);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((90 - angleDeg) * Math.PI) / 180 * -1);
    ctx.drawImage(shaftSprite(hex), -width / 2, -len, width, len);
    ctx.restore();
    ctx.globalAlpha = a0;
  }

  // Element-Optik je Klasse (0.7 F2): Das Spiel-Element bleibt (z. B. 'fire' für Talente,
  // Brennen, Schadensfaktoren) – nur das Aussehen wird für die Klasse der Spielfigur getauscht
  // (Magier-Feuer gold-weiß statt orange, AD 18). Gegner nutzen das nie.
  const lookState = { cls: null };
  function setLookClass(cls) { lookState.cls = cls || null; }
  function elementLookId(id) {
    const map = G.effectData && G.effectData.classElementLooks && G.effectData.classElementLooks[lookState.cls];
    return (map && map[id]) || id;
  }
  function elementLook(id) {
    const els = G.effectData && G.effectData.elements;
    if (!els) return null;
    return els[elementLookId(id)] || els[id] || null;
  }

  // Einschlag des Magiers (0.7 nach F2, Werte G.effectData.mageFx.impact): style 'flame' = ein dünner Ring mit Flammenzungen
  // nach außen, 'spark' = ein dünner Ring mit kurzen Strahlen (kein Doppelring – der gehört der MIMO-Beute). t = 0 … 1.
  function impact(ctx, style, x, y, radius, t, color) {
    const I = G.effectData.mageFx.impact;
    const rr = radius * (0.4 + 0.6 * t);
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, TAU);
    if (style === 'flame') {
      ctx.fillStyle = rgba(color, I.fill);
      ctx.fill();
    }
    ctx.lineWidth = I.ring;
    ctx.strokeStyle = color;
    ctx.stroke();
    if (style === 'flame') {
      const n = I.flames;
      const len = radius * I.flameLen * (1 - 0.6 * t);
      const w = 4 + radius * 0.03;
      const off = x * 0.01; // feste Lage je Einschlag, ohne Zufall
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const a = (TAU * k) / n + off;
        const c = Math.cos(a), s = Math.sin(a);
        const bx = x + c * rr, by = y + s * rr;
        ctx.moveTo(bx - s * w, by + c * w);
        ctx.quadraticCurveTo(bx + c * len * 0.6 - s * w * 0.4, by + s * len * 0.6 + c * w * 0.4, bx + c * len, by + s * len);
        ctx.quadraticCurveTo(bx + c * len * 0.6 + s * w * 0.4, by + s * len * 0.6 - c * w * 0.4, bx + s * w, by - c * w);
        ctx.closePath();
      }
      ctx.fillStyle = rgba(color, 0.55);
      ctx.fill();
      ctx.fillStyle = rgba(I.flameCore, 0.5);
      for (let k = 0; k < n; k++) {
        const a = (TAU * k) / n + off;
        ctx.fillRect(x + Math.cos(a) * (rr + len * 0.3) - 1.2, y + Math.sin(a) * (rr + len * 0.3) - 1.2, 2.4, 2.4);
      }
    } else {
      const n = I.rays;
      const len = radius * I.rayLen * (1 - 0.5 * t);
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const a = (TAU * k) / n + 0.39;
        const c = Math.cos(a), s = Math.sin(a);
        ctx.moveTo(x + c * rr, y + s * rr);
        ctx.lineTo(x + c * (rr + len), y + s * (rr + len));
      }
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Verbündeten-Markierung (art-direction.md 11.2, 0.7 F5): runder GESTRICHELTER Ring am Boden, dreht sich langsam. Gegner nie.
  // r = Ringradius, alpha = Deckkraft; dunkle Unterlage trägt ihn auf Eis
  const ALLY_DASHES = 8;
  function allyRing(ctx, x, y, r, time, alpha) {
    const A = G.artStyle.allyRing;
    const seg = TAU / ALLY_DASHES;
    const a0 = ctx.globalAlpha;
    ctx.beginPath();
    for (let k = 0; k < ALLY_DASHES; k++) {
      const a = time * A.turn + k * seg;
      ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.arc(x, y, r, a, a + seg * A.fill);
    }
    ctx.lineCap = 'butt';
    ctx.globalAlpha = a0 * alpha * 0.55;
    ctx.lineWidth = A.width + 2.2;
    ctx.strokeStyle = A.edge;
    ctx.stroke();
    ctx.globalAlpha = a0 * alpha;
    ctx.lineWidth = A.width;
    ctx.strokeStyle = A.color;
    ctx.stroke();
    ctx.globalAlpha = a0;
  }

  // ---------- Klassenfiguren (0.7 F3–F6): gemeinsame Helfer der js/entities/<klasse>Look.js ----------
  // C = Farben der Klasse aus G.artStyle (outline, epic, gold, mimo, skin, eye). Keine Allokation je Bild.
  const fig = Object.freeze({
    // Rang eines Ausrüstungsteils: −1 kein Teil · 0 Normal · 1 Episch · 2 Legendär · 3 MIMO
    rankOf(look, slot) {
      const p = look && look.pieces ? look.pieces[slot] : null;
      return p ? p.rank : -1;
    },
    // Kantenfarbe der Seltenheit (Gegenstände: Violett nur Episch, Gold nur Legendär, Türkis-Weiß nur MIMO)
    trim(rank, C) {
      return rank === 3 ? C.mimo : rank === 2 ? C.gold : rank === 1 ? C.epic : null;
    },
    out(ctx, w, C) { // dunkle Kontur um den aktuellen Pfad
      ctx.lineWidth = w;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
    },
    edge(ctx, w, color) { // Seltenheitskante auf dem aktuellen Pfad (ohne Farbe: nichts)
      if (!color) return;
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    },
    rrect(ctx, x, y, w, h, rad) { // abgerundetes Rechteck als Pfad
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    },
    limb(ctx, x0, y0, x1, y1, w, color, C) { // Arm/Bein als dicke Linie mit Kontur
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineCap = 'round';
      ctx.lineWidth = w + 2.4;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.lineWidth = w;
      ctx.strokeStyle = color;
      ctx.stroke();
    },
    dot(ctx, x, y, r, color, C, w) { // Kreis mit Kontur (Hand, Knauf)
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = w;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
    },
    gem(ctx, x, y, s, color, C) { // Raute (Stein)
      ctx.beginPath();
      ctx.moveTo(x, y - s * 1.3);
      ctx.lineTo(x + s, y);
      ctx.lineTo(x, y + s * 1.3);
      ctx.lineTo(x - s, y);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
    },
    face(ctx, x, y, u, C) { // Gesicht der Titelfiguren: Haut und zwei dunkle Augen mit Glanzpunkt (wie die Vorlage)
      ctx.beginPath();
      ctx.ellipse(x, y, 1.5 * u, 1.45 * u, 0, 0, TAU);
      ctx.fillStyle = C.skin;
      ctx.fill();
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.ellipse(x + s * 0.68 * u, y + 0.1 * u, 0.24 * u, 0.42 * u, 0, 0, TAU);
        ctx.fillStyle = C.eye;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + s * 0.68 * u - 0.07 * u, y - 0.06 * u, 0.09 * u, 0, TAU);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
    },
  });

  G.drawKit = Object.freeze({
    fig, allyRing,
    wall, wallShadow, lightShaft, setLookClass, elementLookId, elementLook, impact,
    rgba, circlePath, circle, ring, outline, shadow, groundGlow, sigil, crescentPath, warnCircle, warnRect, warnCone, warnFill, warnEdge, warnInner, setWarnEdge,
    variantRing, variantSymbols, variantHas, variantMarksUnder, variantMarksOver, variantMarksTop, variantSeam, frozenShell, prewarm, SYMBOLS, hitFlash, brushStroke, light, darkness, groundMark,
    SPRITE_SCALE, // Auflösung aller vorgezeichneten Bilder (auch Gegnerformen, enemyVisuals)
  });
})();
