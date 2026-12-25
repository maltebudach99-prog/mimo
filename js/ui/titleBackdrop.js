// Titelbildschirm: Hintergrund einer Weltszene aus Daten (G.titleData.scenes) zeichnen.
// Drei Teile: 1. stehendes Bild (Himmel, Silhouetten, Boden) – einmal je Szene/Größe
//             2. Leuchtbild (Ebenen mit pulse: true, z. B. Polarlicht, Lava) – einmal gezeichnet, danach nur an- und abschwellend
//             3. Bewegtes (Schwebeteilchen, Nebel, ferne Blitze) – feste Anzahl, wiederverwendet
// Neue Welt: nur einen Eintrag in titleData.js ergänzen. Bausteine: LAYERS unten, live: drift, mist, flash, candles.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // Feste Pseudo-Zufallswerte: gleiches Bild bei jeder Größenänderung
  const rnd = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const between = (r, u) => r[0] + (r[1] - r[0]) * u;
  const ha = (hex, a) => G.enemyVisuals.hexAlpha(hex, a);

  function poly(ctx, points) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](points[i], points[i + 1]);
    ctx.closePath();
    ctx.fill();
  }

  // Höhe am Himmel: 0 = oberer Rand des sichtbaren Himmels (Handy: unterhalb des Menüs), 1 = Horizont
  const skyY = (g, y) => g.top + y * (g.hy - g.top);

  // ---------- Bausteine ----------
  // g: { w, h, hy (Horizont), s (Höhe der Silhouetten-Einheit) }. x in Anteilen der Breite, Höhen in Vielfachen von s.
  const LAYERS = {
    hills(ctx, l, g) {
      l.colors.forEach((color, k) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, g.h);
        for (let x = 0; x <= g.w + 12; x += 12) {
          const u = x / Math.max(g.w, 900);
          ctx.lineTo(x, g.hy - g.s * (0.15 - k * 0.1) - Math.sin(u * 9 + k * 2.4) * g.s * 0.073 - Math.sin(u * 23 + k) * g.s * 0.027);
        }
        ctx.lineTo(g.w, g.h);
        ctx.fill();
      });
    },

    stars(ctx, l, g) {
      for (let i = 0; i < l.count; i++) {
        ctx.fillStyle = ha(l.color || '#ffe8cd', 0.15 + 0.55 * rnd(i + 0.3));
        ctx.beginPath();
        ctx.arc(rnd(i) * g.w, rnd(i + 99) * g.hy * 1.1, 0.6 + rnd(i + 7) * (l.size || 0.9), 0, TAU);
        ctx.fill();
      }
    },

    // Weicher Lichtfleck: Nebel im All, Kraterglut, Kristallschein (flat < 1 drückt ihn flach)
    glow(ctx, l, g) {
      const r = l.r * g.s;
      ctx.save();
      ctx.translate(l.x * g.w, g.hy - l.y * g.s);
      ctx.scale(l.wide ? (l.wide * g.w) / r : 1, l.flat || 1);
      const c = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      c.addColorStop(0, ha(l.color, l.alpha));
      c.addColorStop(1, ha(l.color, 0));
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.restore();
    },

    trees(ctx, l, g) {
      const step = g.s * 0.3;
      ctx.fillStyle = l.color;
      ctx.strokeStyle = l.color;
      for (let i = -1; i * step < g.w + step; i++) {
        const n = i + l.seed * 50;
        const x = (i + rnd(n) * 0.7) * step;
        const top = between(l.height, rnd(n + 9)) * g.s;
        const base = g.hy + g.s * (l.drop || 0);
        ctx.lineWidth = g.s * 0.045;
        ctx.beginPath();
        ctx.moveTo(x, base + g.s * 0.1);
        ctx.lineTo(x + g.s * 0.02 * (rnd(n + 4) - 0.5), base - top * 0.7);
        ctx.stroke();
        const r = g.s * 0.17 * (0.8 + 0.5 * rnd(n + 2));
        ctx.beginPath();
        for (const [dx, dy, k] of [[0, 0, 1], [-0.85, 0.5, 0.8], [0.85, 0.45, 0.85], [-0.35, 0.95, 0.75], [0.5, 1, 0.7]]) {
          ctx.moveTo(x + dx * r + r * k, base - top + r + dy * r);
          ctx.arc(x + dx * r, base - top + r + dy * r, r * k, 0, TAU);
        }
        ctx.fill();
      }
      ctx.fillRect(0, g.hy + g.s * (l.drop || 0) - g.s * 0.06, g.w, g.s * 0.12); // Unterholz
    },

    // Zackige Berge; snow: Farbe der Schneekappen
    peaks(ctx, l, g) {
      const step = l.width * g.s;
      for (let i = -1; i * step < g.w + step; i++) {
        const n = i + l.seed * 50;
        const x = (i + 0.5 + (rnd(n) - 0.5) * 0.5) * step;
        const top = g.hy - between(l.height, rnd(n + 5)) * g.s;
        const half = step * (0.75 + 0.3 * rnd(n + 3));
        const base = g.hy + g.s * 0.06;
        ctx.fillStyle = l.color;
        poly(ctx, [x - half, base, x - half * 0.35, top + (base - top) * 0.42, x, top, x + half * 0.28, top + (base - top) * 0.34, x + half, base]);
        if (!l.snow) continue;
        const d = (base - top) * 0.4;
        ctx.fillStyle = l.snow;
        poly(ctx, [x, top, x + half * 0.28 * 0.95, top + d * 0.82, x + half * 0.14, top + d * 0.66, x + half * 0.04, top + d, x - half * 0.1, top + d * 0.7, x - half * 0.22, top + d * 1.02, x - half * 0.34, top + d]);
      }
    },

    volcano(ctx, l, g) {
      const x = l.x * g.w;
      const top = g.hy - l.height * g.s;
      const half = l.height * g.s * 1.25;
      const rim = l.height * g.s * 0.17;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.moveTo(x - half, g.hy + g.s * 0.08);
      ctx.quadraticCurveTo(x - rim * 1.9, g.hy - l.height * g.s * 0.35, x - rim, top);
      ctx.lineTo(x - rim * 0.3, top + rim * 0.22);
      ctx.lineTo(x + rim * 0.4, top + rim * 0.12);
      ctx.lineTo(x + rim, top);
      ctx.quadraticCurveTo(x + rim * 1.9, g.hy - l.height * g.s * 0.35, x + half, g.hy + g.s * 0.08);
      ctx.fill();
    },

    // Lavaströme am Vulkan (gleiche x/height wie der Vulkan) und Risse im Boden
    lava(ctx, l, g) {
      const x = l.x * g.w;
      const len = l.height * g.s;
      ctx.lineCap = 'round';
      for (const [color, k] of [[ha(l.color, 0.35), 3], [l.color, 1], ['#ffd98a', 0.35]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = len * 0.028 * k;
        ctx.beginPath();
        for (const [a, b, c, d] of [[-0.06, -0.09, -0.2, 0.82], [0.03, 0.06, 0.02, 0.6], [0.09, 0.14, 0.24, 0.7]]) {
          ctx.moveTo(x + a * len, g.hy - len * 0.98);
          ctx.bezierCurveTo(x + b * len, g.hy - len * 0.75, x + (b + c) * 0.5 * len, g.hy - len * 0.6, x + c * len, g.hy - len * (1 - d));
        }
        ctx.lineJoin = 'round';
        for (const c of l.cracks || []) {
          let px = c * g.w;
          let py = g.hy + g.s * 0.12;
          ctx.moveTo(px, py);
          for (let i = 1; i < 6; i++) {
            px += (rnd(c * 90 + i) - 0.5) * g.s * 0.5;
            py += g.s * 0.09 * i * 0.6;
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }
    },

    aurora(ctx, l, g) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      l.colors.forEach((color, k) => {
        const step = 5;
        for (let x = 0; x < g.w; x += step) {
          const u = x / Math.max(700, g.w);
          const sky = g.hy - g.top;
          const y = skyY(g, 0.62 - k * 0.13) + Math.sin(u * 7 + k * 1.9) * sky * 0.13 + Math.sin(u * 17 + k) * sky * 0.04;
          const len = g.hy * (0.34 + 0.16 * Math.sin(u * 29 + k * 3));
          const a = l.alpha * (0.45 + 0.55 * Math.sin(u * 5 + k * 2.2) ** 2);
          const c = ctx.createLinearGradient(0, y - len, 0, y + g.hy * 0.05);
          c.addColorStop(0, ha(color, 0));
          c.addColorStop(0.8, ha(color, a));
          c.addColorStop(1, ha(color, 0));
          ctx.fillStyle = c;
          ctx.fillRect(x, y - len, step, len + g.hy * 0.05);
        }
      });
      ctx.restore();
    },

    moon(ctx, l, g) {
      const x = l.x * g.w;
      const y = skyY(g, l.y);
      const r = l.r * g.s;
      const halo = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 3.4);
      halo.addColorStop(0, ha(l.color, 0.4));
      halo.addColorStop(1, ha(l.color, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = l.shade;
      for (const [dx, dy, k] of [[-0.35, -0.2, 0.22], [0.3, 0.3, 0.28], [0.15, -0.5, 0.13], [-0.25, 0.5, 0.14]]) {
        ctx.beginPath();
        ctx.arc(x + dx * r, y + dy * r, r * k, 0, TAU);
        ctx.fill();
      }
    },

    // ring: Farbe des Rings (hintere Hälfte liegt hinter dem Planeten)
    planet(ctx, l, g) {
      const x = l.x * g.w;
      const y = skyY(g, l.y);
      const r = l.r * g.s;
      const ring = (from, to) => {
        ctx.beginPath();
        ctx.ellipse(x, y, r * 1.85, r * 0.42, -0.35, from, to);
        ctx.strokeStyle = l.ring;
        ctx.lineWidth = r * 0.14;
        ctx.stroke();
      };
      if (l.ring) ring(Math.PI, TAU);
      const c = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r * 1.05);
      l.colors.forEach((color, i) => c.addColorStop(i / (l.colors.length - 1), color));
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      if (l.ring) ring(0, Math.PI);
    },

    towers(ctx, l, g) {
      const base = g.hy + g.s * 0.08;
      l.items.forEach(([x, height, width, roof], i) => {
        const px = x * g.w;
        const b = width * g.s;
        const top = g.hy - height * g.s;
        ctx.fillStyle = l.color;
        poly(ctx, [px - b * 0.58, base, px - b * 0.5, top, px + b * 0.5, top, px + b * 0.58, base]);
        if (roof) poly(ctx, [px - b * 0.72, top, px, top - b * 1.7, px + b * 0.72, top]);
        else for (const k of [-0.6, -0.12, 0.36]) ctx.fillRect(px + k * b, top - b * 0.24, b * 0.26, b * 0.26);
        ctx.fillStyle = l.window;
        for (let k = 0; k < 3; k++) {
          if (rnd(i * 7 + k) < 0.4) continue;
          ctx.beginPath();
          ctx.ellipse(px + (k - 1) * b * 0.2, top + b * (0.5 + k * 0.62), b * 0.07, b * 0.14, 0, 0, TAU);
          ctx.fill();
        }
      });
    },

    // Deckenzapfen einer Höhle
    stalactites(ctx, l, g) {
      const step = g.s * 0.2;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, g.s * 0.12);
      for (let i = 0; i * step < g.w + step; i++) {
        const x = i * step;
        ctx.lineTo(x + step * 0.5, g.s * (0.12 + between(l.height, rnd(i + 31) ** 2)));
        ctx.lineTo(x + step, g.s * (0.1 + 0.05 * rnd(i + 77)));
      }
      ctx.lineTo(g.w + step, 0);
      ctx.fill();
    },

    crystals(ctx, l, g) {
      l.items.forEach(([x, height, lean], i) => {
        const base = g.hy + g.s * 0.1;
        const color = l.colors[i % l.colors.length];
        for (const [dx, k, tilt] of [[-0.12, 0.6, -0.16], [0.13, 0.72, 0.2], [0, 1, 0]]) {
          const px = x * g.w + dx * height * g.s;
          const len = height * k * g.s;
          const b = len * 0.14;
          const tx = px + (lean + tilt) * len;
          ctx.fillStyle = color[0]; // helle Seite
          poly(ctx, [px - b, base, tx - b, base - len * 0.8, tx, base - len, tx + b * 0.15, base - len * 0.74, px + b * 0.15, base]);
          ctx.fillStyle = color[1]; // dunkle Seite
          poly(ctx, [px + b * 0.15, base, tx + b * 0.15, base - len * 0.74, tx, base - len, tx + b, base - len * 0.8, px + b, base]);
        }
      });
    },

    clouds(ctx, l, g) {
      ctx.fillStyle = l.color;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < l.count; i++) {
        const n = i + l.seed * 40;
        const x = ((i + rnd(n)) / l.count) * g.w;
        const y = skyY(g, between(l.y, rnd(n + 3)));
        const r = g.s * l.size * (0.7 + 0.6 * rnd(n + 8));
        for (const [dx, dy, k] of [[0, 0, 1], [-1.1, 0.2, 0.7], [1.15, 0.18, 0.75], [-2, 0.4, 0.42], [2.1, 0.38, 0.45]]) {
          ctx.moveTo(x + dx * r + r * k * 1.3, y + dy * r);
          ctx.ellipse(x + dx * r, y + dy * r, r * k * 1.3, r * k * 0.62, 0, 0, TAU);
        }
      }
      ctx.fill();
      ctx.restore();
    },
  };
  // Bausteine vor dem Boden (scene.front), undurchsichtig
  const FRONT = {
    // See unter dem Horizont mit Mondspiegelung (waagerechte Lichtstriche) und gestauchter Turmspiegelung
    lake(ctx, l, g) {
      const cx = l.x * g.w;
      const rw = (l.w * g.w) / 2;
      const top = g.hy + 2;
      const rh = g.s * l.depth + (g.h - g.hy) * 0.06;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, top, rw, rh, 0, 0, Math.PI);
      ctx.closePath();
      const f = ctx.createLinearGradient(0, top, 0, top + rh);
      f.addColorStop(0, l.color);
      f.addColorStop(1, l.deep);
      ctx.fillStyle = f;
      ctx.fill();
      ctx.clip();
      const mx = l.moonX * g.w;
      for (let i = 0; i < 14; i++) {
        const y = top + 4 + i * (rh / 14);
        const w = g.s * (0.32 - i * 0.017) * (0.7 + 0.3 * Math.sin(i * 2.3));
        ctx.fillStyle = `rgba(214, 206, 255, ${0.55 - i * 0.03})`;
        ctx.fillRect(mx - w / 2 + Math.sin(i * 1.7) * 6, y, w, 2);
      }
      if (l.towerX) {
        const b = l.towerW * g.s;
        ctx.fillStyle = 'rgba(10, 8, 30, 0.55)';
        ctx.fillRect(l.towerX * g.w - b * 0.5, top, b, g.s * 0.5);
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(191, 184, 255, 0.35)'; // Uferlinie
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - rw, top);
      ctx.lineTo(cx + rw, top);
      ctx.stroke();
    },
    // Kristallgruppen in den unteren Ecken der Bühne (nicht auf schmalen Bildschirmen): [x, y, Größe, Neigung, Farbe]
    shards(ctx, l, g) {
      if (g.narrow) return;
      const u = Math.min(g.w, g.h) / 28;
      for (const [x, y, k, lean, c] of l.items) {
        const px = x * g.w;
        const py = y * g.h;
        const gl = ctx.createRadialGradient(px, py, 0, px, py, u * 2.4 * k);
        gl.addColorStop(0, l.glow[c]);
        gl.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gl;
        ctx.fillRect(px - u * 3, py - u * 3, u * 6, u * 6);
        const h = u * 1.6 * k;
        const w = h * 0.32;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(lean);
        const f = ctx.createLinearGradient(0, -h, 0, 0);
        f.addColorStop(0, l.colors[c][0]);
        f.addColorStop(1, l.colors[c][1]);
        ctx.fillStyle = f;
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.lineTo(w, -h * 0.72);
        ctx.lineTo(w * 0.8, 0);
        ctx.lineTo(-w * 0.8, 0);
        ctx.lineTo(-w, -h * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#140c34';
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-w * 0.1, -h * 0.92);
        ctx.lineTo(w * 0.25, -h * 0.7);
        ctx.lineTo(-w * 0.2, -h * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    },
  };

  // Undurchsichtige Silhouetten verdecken das Leuchtbild dahinter
  const SOLID = new Set(['hills', 'trees', 'peaks', 'volcano', 'towers', 'crystals', 'stalactites', 'clouds']);

  function newCanvas(g, dpr) {
    const cv = document.createElement('canvas');
    cv.width = Math.round(g.w * dpr);
    cv.height = Math.round(g.h * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { cv, ctx };
  }

  class TitleBackdrop {
    constructor() {
      this.scene = null;
      this.image = null;
      this.lights = null;
      this.drift = [];
      this.bolt = { time: 99, next: 5, x: 0, points: new Float32Array(16) };
    }

    // g: { w, h, hy, narrow, navBottom }
    build(scene, g, dpr, density) {
      g.top = g.narrow ? Math.max(0, g.navBottom - 30) : 0;
      g.s = g.narrow ? Math.max(120, (g.hy - g.top) * 1.15) : Math.min(g.hy, g.h * 0.3, 330);
      this.geo = g;
      const { cv, ctx } = newCanvas(g, dpr);
      const sky = ctx.createLinearGradient(0, 0, 0, g.hy);
      for (const [at, color] of scene.sky) sky.addColorStop(at, color);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, g.w, g.h);
      const glow = ctx.createRadialGradient(g.w / 2, g.hy, 0, g.w / 2, g.hy, Math.max(g.w * 0.5, g.s));
      glow.addColorStop(0, ha(scene.glow, 0.42)); // Abendlicht am Horizont
      glow.addColorStop(1, ha(scene.glow, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, g.w, g.h);
      for (const l of scene.layers) if (!l.pulse) LAYERS[l.kind](ctx, l, g);
      const ground = (c) => {
        const f = c.createLinearGradient(0, g.hy, 0, g.h);
        f.addColorStop(0, ha(scene.ground[0], 0.2));
        f.addColorStop(0.2, scene.ground[0]);
        f.addColorStop(1, scene.ground[1]);
        c.fillStyle = f;
        c.fillRect(0, g.hy, g.w, g.h - g.hy);
      };
      ground(ctx);
      for (const l of scene.front || []) FRONT[l.kind](ctx, l, g);
      this._shade(ctx, g);
      this.image = cv;

      this.lights = null;
      if (scene.layers.some((l) => l.pulse)) {
        const p = newCanvas(g, dpr);
        scene.layers.forEach((l) => {
          const solid = SOLID.has(l.kind) && !l.pulse;
          if (!l.pulse && !solid) return;
          p.ctx.globalCompositeOperation = solid ? 'destination-out' : 'source-over';
          LAYERS[l.kind](p.ctx, l, g);
        });
        p.ctx.globalCompositeOperation = 'destination-out';
        for (const l of scene.front || []) FRONT[l.kind](p.ctx, l, g);
        // Texte bleiben auch über dem Leuchten lesbar
        p.ctx.globalCompositeOperation = 'source-atop';
        this._shade(p.ctx, g);
        this.lights = p.cv;
      }
      this._buildLive(scene, g, density);
    }

    // Ruhige dunkle Flächen hinter Menü und Plätzen (schmal: hinter dem Menü oben)
    _shade(ctx, g) {
      const bands = g.narrow
        ? [[0, 0, 0, g.navBottom + 30, 0.72]]
        : [[0, 0, 350, 0, 0.56], [g.w, 0, g.w - 320, 0, 0.56]];
      for (const [x0, y0, x1, y1, a] of bands) {
        const c = ctx.createLinearGradient(x0, y0, x1, y1);
        c.addColorStop(0, `rgba(14, 8, 14, ${a})`);
        c.addColorStop(0.75, `rgba(14, 8, 14, ${a * 0.72})`);
        c.addColorStop(1, 'rgba(14, 8, 14, 0)');
        ctx.fillStyle = c;
        ctx.fillRect(Math.min(x0, x1), 0, g.narrow ? g.w : Math.abs(x1 - x0), g.narrow ? y1 : g.h);
      }
    }

    _buildLive(scene, g, density) {
      this.scene = scene;
      this.drift.length = 0;
      const k = density * (g.narrow ? 0.6 : 1);
      for (const d of scene.drift || []) {
        const n = Math.round(d.count * k);
        for (let i = 0; i < n; i++) {
          this.drift.push({
            d, x: Math.random() * g.w, y: between(d.area, Math.random()) * g.h, size: between(d.size, Math.random()),
            vx: between(d.vx, Math.random()), vy: between(d.vy, Math.random()), phase: Math.random() * TAU,
            color: d.colors[i % d.colors.length],
          });
        }
      }
      this.mist = null;
      if (scene.mist) {
        const { cv, ctx } = newCanvas({ w: 256, h: 64 }, 1);
        ctx.scale(1, 0.25);
        const c = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
        c.addColorStop(0, ha(scene.mist.color, scene.mist.alpha));
        c.addColorStop(1, ha(scene.mist.color, 0));
        ctx.fillStyle = c;
        ctx.fillRect(0, 0, 256, 256);
        this.mist = cv;
      }
      this.bolt.time = 99;
      if (scene.flash) this.bolt.next = between(scene.flash.every, 0.2);
    }

    update(dt) {
      const g = this.geo;
      const scene = this.scene;
      if (!scene) return;
      for (const p of this.drift) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const top = p.d.area[0] * g.h;
        const bottom = p.d.area[1] * g.h;
        if (p.x < -60) p.x = g.w + 50; else if (p.x > g.w + 60) p.x = -50;
        if (p.y < top) p.y = bottom; else if (p.y > bottom) p.y = top;
        p.phase += dt * (p.d.twinkle || 1);
      }
      const f = scene.flash;
      const b = this.bolt;
      if (!f) return;
      b.time += dt;
      b.next -= dt;
      if (b.next > 0) return;
      b.next = between(f.every, Math.random());
      b.time = 0;
      b.x = between(f.x, Math.random()) * g.w;
      let x = b.x;
      for (let i = 0; i < 8; i++) {
        b.points[i * 2] = x;
        b.points[i * 2 + 1] = skyY(g, f.top + (0.95 - f.top) * (i / 7));
        x += (Math.random() - 0.5) * g.s * 0.16;
      }
    }

    draw(ctx, time, dpr, moving) {
      const g = this.geo;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.image, 0, 0);
      if (this.lights) {
        ctx.globalAlpha = moving ? 0.78 + 0.22 * Math.sin(time * 0.7) : 0.9;
        ctx.drawImage(this.lights, 0, 0);
        ctx.globalAlpha = 1;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const scene = this.scene;
      if (moving && scene.flash && this.bolt.time < 0.7) this._drawFlash(ctx, scene.flash);
      if (this.mist) {
        const m = scene.mist;
        for (let i = 0; i < m.count; i++) {
          const w = g.s * (2.2 + rnd(i) * 1.4);
          const span = g.w + w * 2;
          const x = ((rnd(i + 5) * span + time * m.speed * (0.6 + rnd(i + 2))) % span) - w;
          ctx.drawImage(this.mist, x, g.hy - g.s * 0.22 + g.s * 0.5 * rnd(i + 9), w, w * 0.2);
        }
      }
      for (const p of this.drift) {
        const a = p.d.alpha * (p.d.twinkle ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.phase)) : 1);
        if (p.d.stretch) { // Streifen in Flugrichtung: Sternschnuppen, Wind
          const k = p.d.stretch / Math.hypot(p.vx, p.vy);
          ctx.globalAlpha = a;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * k, p.y - p.vy * k);
          ctx.stroke();
          continue;
        }
        const x = p.x + (p.d.sway ? Math.sin(time * 0.8 + p.size * 9 + p.y * 0.01) * p.d.sway : 0);
        ctx.fillStyle = p.color;
        if (p.d.halo) {
          ctx.globalAlpha = a * 0.22;
          ctx.beginPath();
          ctx.arc(x, p.y, p.size * p.d.halo, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(x, p.y, p.size, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Fernes Wetterleuchten mit Blitz: weich, nie den ganzen Bildschirm, mehrere Sekunden Abstand
    _drawFlash(ctx, f) {
      const g = this.geo;
      const b = this.bolt;
      const a = (1 - b.time / 0.7) ** 2;
      const y = skyY(g, 0.55);
      const r = g.s * 1.5;
      const c = ctx.createRadialGradient(b.x, y, 0, b.x, y, r);
      c.addColorStop(0, ha(f.color, 0.34 * a));
      c.addColorStop(1, ha(f.color, 0));
      ctx.fillStyle = c;
      ctx.fillRect(b.x - r, 0, r * 2, g.hy);
      ctx.globalAlpha = a;
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) ctx[i ? 'lineTo' : 'moveTo'](b.points[i * 2], b.points[i * 2 + 1]);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    release() {
      this.image = this.lights = this.mist = null;
      this.drift.length = 0;
    }
  }

  TitleBackdrop.kinds = Object.keys(LAYERS);
  TitleBackdrop.frontKinds = Object.keys(FRONT);
  G.TitleBackdrop = TitleBackdrop;
})();
