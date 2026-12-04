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
    return w.fillMin + (w.fillMax - w.fillMin) * progress + (dense > 1 ? 0.06 : 0); // Stufe 2: etwas kräftiger statt orangem Rand
  }
  // dense 2: nur die dunkle Kontur (der orange Rand entfällt, die Füllung trägt die Farbe)
  function warnStroke(ctx, progress, dense) {
    const d = G.artStyle.danger, w = G.artStyle.warn;
    ctx.lineWidth = w.edgeWidth + 2;
    ctx.strokeStyle = rgba(d.edgeDark, w.edgeDarkAlpha);
    ctx.stroke();
    if (dense > 1) return;
    ctx.lineWidth = w.edgeWidth;
    ctx.strokeStyle = rgba(d.warn, 0.75 + 0.25 * progress);
    ctx.stroke();
  }
  function innerStroke(ctx, t) {
    const d = G.artStyle.danger, w = G.artStyle.warn;
    ctx.lineWidth = w.innerWidth;
    ctx.strokeStyle = rgba(d.inner, w.innerMin + (w.innerMax - w.innerMin) * (0.5 + 0.5 * Math.sin(t * TAU * w.pulseHz)));
    ctx.stroke();
  }

  // progress 0 … 1 (Einschlag), t = Zeit in s (Pulsieren).
  // dense: Dichte-Stufe 0/1/2 (artStyle.warn.denseFrom) → 1 ohne Fortschrittsring, 2 zusätzlich ohne orangen Rand (Leistung);
  // dunkle Kontur, Füllung (zeigt den Fortschritt) und heller pulsierender Innenrand bleiben immer
  function warnCircle(ctx, x, y, r, progress, t, dense) {
    const d = G.artStyle.danger, w = G.artStyle.warn;
    circlePath(ctx, x, y, r);
    ctx.fillStyle = rgba(d.warnFill, fillAlpha(progress, dense));
    ctx.fill();
    warnStroke(ctx, progress, dense);
    const ri = Math.max(1, r - w.innerInset);
    circlePath(ctx, x, y, ri);
    innerStroke(ctx, t);
    if (progress < 1 && !dense) { // Fortschritt: heller Ring wächst zum Rand
      circlePath(ctx, x, y, Math.max(1, ri * progress));
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rgba(d.inner, 0.5);
      ctx.stroke();
    }
  }

  // Streifen (Ansturm): Ursprung (x, y), Richtung angle, Länge len, halbe Breite hw
  function warnRect(ctx, x, y, angle, len, hw, progress, t, dense) {
    const d = G.artStyle.danger, w = G.artStyle.warn;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.rect(0, -hw, len, hw * 2);
    ctx.fillStyle = rgba(d.warnFill, fillAlpha(progress, dense));
    ctx.fill();
    warnStroke(ctx, progress, dense);
    ctx.beginPath();
    ctx.rect(w.innerInset, -hw + w.innerInset, Math.max(1, len - w.innerInset * 2), Math.max(1, hw * 2 - w.innerInset * 2));
    innerStroke(ctx, t);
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
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, angle - half, angle + half);
    ctx.closePath();
    ctx.fillStyle = rgba(d.warnFill, fillAlpha(progress, dense));
    ctx.fill();
    warnStroke(ctx, progress, dense);
    const ri = Math.max(1, r - w.innerInset);
    const hi = Math.max(0.05, half - w.innerInset / ri);
    ctx.beginPath();
    ctx.arc(x, y, ri, angle - hi, angle + hi);
    innerStroke(ctx, t);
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
  function warnInner(ctx, t) {
    innerStroke(ctx, t);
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

  // Alle Bilder vorab erzeugen (beim Start, nicht im ersten Kampfbild): Radien aller Gegner, die entfesselt
  // werden können, und alle Symbole
  function prewarm(enemies) {
    for (const id in SYMBOLS) plaqueSprite(id);
    for (const id in enemies) {
      const d = enemies[id];
      if (d.category !== 'boss' && d.category !== 'miniboss' && !d.prop) ringSprite(d.radius);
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

  G.drawKit = Object.freeze({
    rgba, circlePath, circle, ring, outline, shadow, groundGlow, sigil, crescentPath, warnCircle, warnRect, warnCone, warnFill, warnEdge, warnInner,
    variantRing, variantSymbols, prewarm, SYMBOLS,
  });
})();
