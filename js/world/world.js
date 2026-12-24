// Spielwelt: Größe und Boden-Darstellung. Gezeichnet werden nur sichtbare Kacheln (Culling).
// Aussehen (Bodenfarben, Dekoration) kommt aus dem Thema der aktuellen Arena (js/data/worlds.js).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  // Regenbogenkristall der MIMO-Welt: Farbtöne 50°–320°, nie Rot/Orange (Stilblatt 13: Kristalle sparen 0–35° aus,
  // 40° wäre Legendär-Bernstein, Rot-Pink nah an 360° ebenfalls). Läuft hin und zurück, damit es keinen Sprung über Rot gibt.
  const CRYSTAL_HUES = [];
  for (let h = 50; h <= 320; h += 10) CRYSTAL_HUES.push(`hsl(${h}, 100%, 65%)`);
  function crystalHue(t, offset) {
    const n = CRYSTAL_HUES.length - 1;
    const p = ((t * 120 + offset) % (2 * n * 10) + 2 * n * 10) % (2 * n * 10) / 10; // 0 … 2n
    return CRYSTAL_HUES[Math.floor(p <= n ? p : 2 * n - p)];
  }

  // Zeichenfunktionen für Dekorationen (Mittelpunkt x/y, Größe s, Zeit t, Variante v 0…1)
  const DECOR = {
    tree(ctx, x, y, s, t, v) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 6, s * 0.8, s * 0.45, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = v > 0.5 ? '#1f4a22' : '#24532a';
      ctx.beginPath();
      ctx.arc(x, y, s * 0.75, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#2f6b33';
      ctx.beginPath();
      ctx.arc(x - s * 0.2, y - s * 0.2, s * 0.45, 0, TAU);
      ctx.fill();
    },
    flower(ctx, x, y, s, t, v) {
      const colors = ['#ff7ad9', '#ffd23f', '#9fe0ff', '#ffffff'];
      ctx.fillStyle = colors[Math.floor(v * colors.length)];
      for (let k = 0; k < 5; k++) {
        const a = (TAU * k) / 5;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#ffb020';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, TAU);
      ctx.fill();
    },
    bush(ctx, x, y, s) {
      ctx.fillStyle = '#28572b';
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(x - s * 0.3 + k * s * 0.3, y + (k % 2) * 3, s * 0.32, 0, TAU);
        ctx.fill();
      }
    },
    skull(ctx, x, y) {
      ctx.fillStyle = '#d8d0bc';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, TAU);
      ctx.fill();
      ctx.fillRect(x - 4, y + 3, 8, 4);
      ctx.fillStyle = '#1a1010';
      ctx.fillRect(x - 3.5, y - 2, 2.5, 2.5);
      ctx.fillRect(x + 1, y - 2, 2.5, 2.5);
    },
    iceCrystal(ctx, x, y, s, t, v) {
      ctx.fillStyle = 'rgba(200, 235, 255, 0.85)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        const a = -Math.PI / 2 + (k - 1) * 0.5;
        const len = s * (0.7 + (k === 1 ? 0.4 : 0));
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        ctx.lineTo(x + 3, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    },
    snowPile(ctx, x, y, s) {
      ctx.fillStyle = '#f2f8ff';
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.8, s * 0.35, 0, 0, TAU);
      ctx.fill();
    },
    frozenRock(ctx, x, y, s) {
      ctx.fillStyle = '#7f9fbf';
      ctx.beginPath();
      ctx.arc(x, y, s * 0.45, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#e8f6ff';
      ctx.beginPath();
      ctx.arc(x - 2, y - s * 0.2, s * 0.25, Math.PI, TAU);
      ctx.fill();
    },
    deadTree(ctx, x, y, s) {
      ctx.strokeStyle = '#2b2236';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.5);
      ctx.lineTo(x, y - s * 0.4);
      ctx.moveTo(x, y - s * 0.1);
      ctx.lineTo(x - s * 0.4, y - s * 0.5);
      ctx.moveTo(x, y - s * 0.2);
      ctx.lineTo(x + s * 0.45, y - s * 0.6);
      ctx.stroke();
    },
    wisp(ctx, x, y, s, t, v) {
      const a = 0.4 + 0.4 * Math.sin(t * 3 + v * 20);
      ctx.fillStyle = `rgba(160, 90, 255, ${a * 0.3})`;
      ctx.beginPath();
      ctx.arc(x, y - Math.sin(t * 2 + v * 9) * 4, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(220, 190, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(x, y - Math.sin(t * 2 + v * 9) * 4, 3, 0, TAU);
      ctx.fill();
    },
    crystal(ctx, x, y, s, t, v) {
      const glow = 0.5 + 0.5 * Math.sin(t * 2 + v * 12);
      ctx.fillStyle = `rgba(127, 227, 255, ${0.15 + 0.2 * glow})`;
      ctx.beginPath();
      ctx.arc(x, y, s * 0.8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = v > 0.5 ? '#7fe3ff' : '#c79bff';
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.8);
      ctx.lineTo(x + s * 0.3, y);
      ctx.lineTo(x, y + s * 0.35);
      ctx.lineTo(x - s * 0.3, y);
      ctx.closePath();
      ctx.fill();
    },
    crystalCluster(ctx, x, y, s, t, v) {
      DECOR.crystal(ctx, x - 6, y, s * 0.7, t, v);
      DECOR.crystal(ctx, x + 6, y + 2, s * 0.55, t, 1 - v);
    },
    gem(ctx, x, y, s, t, v) {
      ctx.fillStyle = ['#ff7ad9', '#ffd23f', '#5ee08a'][Math.floor(v * 3)];
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x - 5, y);
      ctx.closePath();
      ctx.fill();
    },
    star(ctx, x, y, s, t, v) {
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + v * 30));
      ctx.fillStyle = G.itemVisuals ? G.itemVisuals.HUES[Math.floor(v * 36)] : '#ffffff';
      ctx.globalAlpha = tw;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const r = k % 2 === 0 ? 7 : 2.5;
        const a = (Math.PI * k) / 4 - Math.PI / 2;
        if (k === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    },
    rainbowCrystal(ctx, x, y, s, t, v) {
      ctx.fillStyle = crystalHue(t, v * 360);
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.8);
      ctx.lineTo(x + s * 0.32, y);
      ctx.lineTo(x, y + s * 0.4);
      ctx.lineTo(x - s * 0.32, y);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    },
    planet(ctx, x, y, s, t, v) {
      ctx.fillStyle = v > 0.5 ? '#3a2a7a' : '#6a2a5a';
      ctx.beginPath();
      ctx.arc(x, y, s * 0.4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 210, 120, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.75, s * 0.2, -0.4, 0, TAU);
      ctx.stroke();
    },
    // ----- Sturmgipfel -----
    runePillar(ctx, x, y, s, t, v) {
      const glow = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + v * 11));
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x + 5, y + s * 0.5, s * 0.6, s * 0.26, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#4b566e';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.36, y + s * 0.5);
      ctx.lineTo(x - s * 0.3, y - s * (0.9 + v * 0.3));
      ctx.lineTo(x + s * 0.06, y - s * (1.15 + v * 0.3));
      ctx.lineTo(x + s * 0.32, y - s * 0.95);
      ctx.lineTo(x + s * 0.38, y + s * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(12, 16, 28, 0.4)'; // Schattenseite
      ctx.beginPath();
      ctx.moveTo(x + s * 0.06, y - s * (1.15 + v * 0.3));
      ctx.lineTo(x + s * 0.32, y - s * 0.95);
      ctx.lineTo(x + s * 0.38, y + s * 0.5);
      ctx.lineTo(x + s * 0.1, y + s * 0.5);
      ctx.closePath();
      ctx.fill();
      // Blitzrune: violetter Schein, gelbweißer Kern
      for (let k = 0; k < 2; k++) {
        ctx.strokeStyle = k === 0 ? `rgba(176, 140, 255, ${0.5 * glow})` : `rgba(255, 244, 190, ${glow})`;
        ctx.lineWidth = k === 0 ? 5 : 1.8;
        ctx.beginPath();
        ctx.moveTo(x + s * 0.06, y - s * 0.75);
        ctx.lineTo(x - s * 0.14, y - s * 0.28);
        ctx.lineTo(x + s * 0.1, y - s * 0.32);
        ctx.lineTo(x - s * 0.08, y + s * 0.18);
        ctx.stroke();
      }
    },
    stormRock(ctx, x, y, s, t, v) { // schwebender Felsbrocken mit Schatten
      const lift = 5 + Math.sin(t * 1.3 + v * 14) * 3;
      const k = 0.7 + v * 0.5;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y + s * 0.5, s * 0.45 * k, s * 0.18 * k, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#263046';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5 * k, y - lift);
      ctx.lineTo(x + s * 0.5 * k, y - lift);
      ctx.lineTo(x + s * 0.12 * k, y + s * 0.55 * k - lift);
      ctx.lineTo(x - s * 0.2 * k, y + s * 0.4 * k - lift);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#56637e';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5 * k, y - lift);
      ctx.lineTo(x - s * 0.22 * k, y - s * 0.3 * k - lift);
      ctx.lineTo(x + s * 0.28 * k, y - s * 0.26 * k - lift);
      ctx.lineTo(x + s * 0.5 * k, y - lift);
      ctx.lineTo(x, y + s * 0.12 * k - lift);
      ctx.closePath();
      ctx.fill();
    },
    cloudWisp(ctx, x, y, s, t, v) {
      const a = 0.08 + 0.05 * Math.sin(t * 0.8 + v * 17);
      ctx.fillStyle = `rgba(196, 208, 235, ${a})`;
      const dx = Math.sin(t * 0.4 + v * 9) * s * 0.4;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(x + dx + (k - 1) * s * 0.7, y + (k % 2) * 5, s * 0.9, s * 0.34, 0, 0, TAU);
        ctx.fill();
      }
    },
  };

  // Gemalter Boden (theme.ground.paint): eine nahtlos wiederholbare Kachel, einmal gezeichnet, danach nur noch kopiert
  const PAINT_SIZE = 1024;
  const PAINTERS = {
    // Felsinseln über einem Wolkenmeer
    skyIslands(ctx, size, colors) {
      let seed = 20260;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      // Jede Form auch an den Nachbarpositionen zeichnen, damit die Ränder zusammenpassen
      const tiled = (draw) => {
        for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
          ctx.save();
          ctx.translate(ox, oy);
          draw();
          ctx.restore();
        }
      };
      ctx.fillStyle = colors.sea;
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 110; i++) {
        const x = rnd() * size;
        const y = rnd() * size;
        const r = 45 + rnd() * 80;
        const c = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        c.addColorStop(0, i % 4 ? 'rgba(166, 180, 218, 0.26)' : 'rgba(12, 16, 30, 0.35)');
        c.addColorStop(1, 'rgba(120, 136, 180, 0)');
        tiled(() => {
          ctx.translate(x, y);
          ctx.scale(1.5, 0.75);
          ctx.fillStyle = c;
          ctx.fillRect(-r, -r, r * 2, r * 2);
        });
      }
      const n = 3;
      const cell = size / n;
      for (let i = 0; i < n * n * 2; i++) { // erst kleine Brocken an den Ecken, dann die großen Inseln
        const small = i < n * n;
        const cx = ((i % n) + (small ? 0 : 0.5) + (rnd() - 0.5) * 0.28) * cell;
        const cy = ((Math.floor(i / n) % n) + (small ? 0 : 0.5) + (rnd() - 0.5) * 0.28) * cell;
        const pts = [];
        const grow = small ? 0.14 + rnd() * 0.1 : 0.84 + rnd() * 0.22;
        for (let k = 0; k < 17; k++) {
          const a = (TAU * (k + rnd() * 0.7)) / 17;
          const r = cell * (0.4 + rnd() * 0.15) * grow;
          pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.94);
        }
        const cracks = [];
        for (let k = 0; k < (small ? 0 : 4); k++) {
          let x = cx + (rnd() - 0.5) * cell * 0.6;
          let y = cy + (rnd() - 0.5) * cell * 0.6;
          const line = [x, y];
          for (let j = 0; j < 3; j++) line.push((x += (rnd() - 0.5) * 60), (y += (rnd() - 0.5) * 46));
          cracks.push(line);
        }
        const slabs = [];
        for (let k = 0; k < (small ? 0 : 5); k++) slabs.push([cx + (rnd() - 0.5) * cell * 0.55, cy + (rnd() - 0.5) * cell * 0.55, 18 + rnd() * 34, rnd() * 3]);
        const path = (list, dy, close) => {
          ctx.beginPath();
          for (let k = 0; k < list.length; k += 2) ctx[k ? 'lineTo' : 'moveTo'](list[k], list[k + 1] + dy);
          if (close) ctx.closePath();
        };
        tiled(() => {
          for (const [dy, color] of [[26, colors.cliffDark], [13, colors.cliff]]) { // Felswand nach unten
            path(pts, dy, true);
            ctx.fillStyle = color;
            ctx.fill();
          }
          path(pts, 0, true);
          ctx.fillStyle = colors.base;
          ctx.fill();
          ctx.save();
          ctx.clip(); // Flecken und Risse bleiben auf der Insel
          ctx.fillStyle = colors.variant;
          for (const [x, y, r, a] of slabs) {
            ctx.beginPath();
            ctx.ellipse(x, y, r * 1.5, r, a, 0, TAU);
            ctx.fill();
          }
          ctx.strokeStyle = colors.cliff;
          ctx.lineWidth = 2;
          for (const line of cracks) {
            path(line, 0, false);
            ctx.stroke();
          }
          ctx.restore();
          path(pts, 0, true);
          ctx.strokeStyle = colors.edge;
          ctx.lineWidth = 3;
          ctx.stroke();
        });
      }
    },
  };

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // Rand außerhalb des Spielfelds (theme.rim, 0.7 WO): je Seite ein nahtloser Streifen der Länge RIM_LEN, dazu vier Eckstücke.
  // Die Kamera darf margin px über die Kante (main.js applyBounds); dahinter wird nichts gezeichnet. Keine Wirkung, kein Hindernis.
  const RIM_LEN = 1024;
  function buildRim(R) {
    const painter = G.worldLooks.rims[R.kind], D = R.depth, rim = { margin: R.margin, depth: D, len: RIM_LEN };
    for (const side of ['top', 'bottom', 'left', 'right']) {
      const across = side === 'top' || side === 'bottom';
      rim[side] = canvas(across ? RIM_LEN : D, across ? D : RIM_LEN);
      painter.strip(rim[side].getContext('2d'), RIM_LEN, D, side, R);
    }
    for (const corner of ['tl', 'tr', 'bl', 'br']) {
      rim[corner] = canvas(D, D);
      painter.corner(rim[corner].getContext('2d'), D, corner, R);
    }
    return rim;
  }

  // Deko-Bilder einer Art vorzeichnen (3 Varianten); half = halbe Bildgröße (Mittelpunkt = Deko-Mitte)
  const DECOR_VARIANTS = 3;
  function bakeDecor(look, s, colors) {
    const list = [];
    for (let k = 0; k < DECOR_VARIANTS; k++) {
      const c = canvas(look.half * 2, look.half * 2), g = c.getContext('2d');
      g.translate(look.half, look.half);
      look.draw(g, s, (k + 0.5) / DECOR_VARIANTS, colors);
      c.half = look.half;
      list.push(c);
    }
    return list;
  }

  class World {
    constructor(cfg) {
      this.width = cfg.width;
      this.height = cfg.height;
      this.tileSize = cfg.tileSize;
      this.cols = Math.ceil(cfg.width / cfg.tileSize);
      this.rows = Math.ceil(cfg.height / cfg.tileSize);
      this.defaultColors = cfg.colors; // Standardfarben (ohne Thema)
      this.colors = cfg.colors;
      this.theme = null;
      this.background = null;
      this.paint = null; // gemalter Boden der Arena (Canvas) oder null
      this.rim = null;   // Rand außerhalb des Spielfelds (theme.rim, 0.7 WO): { margin, depth, len, top, bottom, left, right, tl, tr, bl, br }
      this.decoSprites = null; // vorgezeichnete Deko je Art (theme.decorations.look): { kind: [Canvas …] }
      this._built = []; // die zwei zuletzt gebauten Themen (Weltwechsel hin und zurück ohne neues Malen)
      this.time = 0;
      this.room = null;  // Turm-Raum (G.RoomScene, js/world/roomPainter.js): zeichnet Boden, Wandkante, Hindernisse, Licht
    }

    // Spielfeldgröße (= Spielfeldgrenze aller Systeme). Turm-Raum: Raummaße, sonst cfg.world (main.js applyBounds)
    setSize(width, height) {
      this.width = width;
      this.height = height;
      this.cols = Math.ceil(width / this.tileSize);
      this.rows = Math.ceil(height / this.tileSize);
    }

    // Raum-Szene setzen (null = offene Arena wie bisher)
    setRoom(scene) {
      this.room = scene || null;
    }

    // Thema einer Arena übernehmen (null = Standard)
    setTheme(theme) {
      this.theme = theme;
      this.colors = theme ? theme.ground : this.defaultColors;
      this.background = theme ? theme.background : null;
      const b = theme ? this._build(theme) : null;
      this.paint = b ? b.paint : null;
      this.rim = b ? b.rim : null;
      this.decoSprites = b ? b.deco : null;
    }

    // Gemalten Boden, Rand und Deko-Bilder eines Themas einmal vorzeichnen (beim Weltwechsel, nie im Kampf); die zwei letzten bleiben
    _build(theme) {
      for (const b of this._built) if (b.theme === theme) return b;
      const b = { theme, paint: null, rim: null, deco: null };
      const g = theme.ground;
      if (g.paint) {
        b.paint = canvas(PAINT_SIZE, PAINT_SIZE);
        (PAINTERS[g.paint] || G.worldLooks.ground[g.paint])(b.paint.getContext('2d'), PAINT_SIZE, g);
      }
      if (theme.rim) b.rim = buildRim(theme.rim);
      const deco = theme.decorations;
      if (deco && deco.look) {
        b.deco = {};
        for (const kind of deco.kinds) if (!b.deco[kind]) b.deco[kind] = bakeDecor(G.worldLooks.decor[deco.look][kind], this.tileSize * 0.35, deco.colors);
      }
      this._built.unshift(b);
      if (this._built.length > 2) this._built.length = 2;
      return b;
    }

    // Deterministische Variation pro Kachel (gleiche Kachel = gleiche Farbe, ohne Speicher).
    isVariantTile(col, row) {
      let h = (col * 374761393 + row * 668265263) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) & 7) < 3;
    }

    _hash(col, row) {
      let h = (col * 73856093) ^ (row * 19349663) ^ 0x5bd1e995;
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }

    // Rand: nur die Stücke, die im Bild liegen (Weltkoordinaten der Sicht vx0…vx1, vy0…vy1)
    _renderRim(ctx, vx0, vy0, vx1, vy1) {
      const R = this.rim, D = R.depth, L = R.len, W = this.width, H = this.height;
      const ax = Math.max(0, Math.floor(vx0 / L) * L), bx = Math.min(W, vx1);
      const ay = Math.max(0, Math.floor(vy0 / L) * L), by = Math.min(H, vy1);
      if (vy0 < 0) for (let x = ax; x < bx; x += L) ctx.drawImage(R.top, x, -D);
      if (vy1 > H) for (let x = ax; x < bx; x += L) ctx.drawImage(R.bottom, x, H);
      if (vx0 < 0) for (let y = ay; y < by; y += L) ctx.drawImage(R.left, -D, y);
      if (vx1 > W) for (let y = ay; y < by; y += L) ctx.drawImage(R.right, W, y);
      if (vx0 < 0 && vy0 < 0) ctx.drawImage(R.tl, -D, -D);
      if (vx1 > W && vy0 < 0) ctx.drawImage(R.tr, W, -D);
      if (vx0 < 0 && vy1 > H) ctx.drawImage(R.bl, -D, H);
      if (vx1 > W && vy1 > H) ctx.drawImage(R.br, W, H);
    }

    // Nach der Abdunklung (groundLight): nur Turm-Räume (Laternenlicht, Mondsilber-Kontur); ohne Raum nichts
    renderLit(ctx, camX, camY, viewW, viewH, time) {
      if (this.room) this.room.renderLit(ctx, camX, camY, viewW, viewH, time || 0);
    }

    render(ctx, camX, camY, viewW, viewH, time) {
      if (this.room) { // Turm-Raum: eigener Boden, Wandkante statt Randlinie
        this.room.render(ctx, camX, camY, viewW, viewH, time || 0);
        return;
      }
      const ts = this.tileSize;
      const startCol = Math.max(0, Math.floor(camX / ts));
      const startRow = Math.max(0, Math.floor(camY / ts));
      const endCol = Math.min(this.cols - 1, Math.floor((camX + viewW) / ts));
      const endRow = Math.min(this.rows - 1, Math.floor((camY + viewH) / ts));
      const t = time || 0;

      // Grundfläche des sichtbaren Weltausschnitts in einem Schritt
      const x0 = Math.max(0, camX);
      const y0 = Math.max(0, camY);
      const x1 = Math.min(this.width, camX + viewW);
      const y1 = Math.min(this.height, camY + viewH);
      if (this.paint) {
        for (let y = Math.floor(y0 / PAINT_SIZE) * PAINT_SIZE; y < y1; y += PAINT_SIZE) {
          for (let x = Math.floor(x0 / PAINT_SIZE) * PAINT_SIZE; x < x1; x += PAINT_SIZE) ctx.drawImage(this.paint, x, y);
        }
      } else {
        ctx.fillStyle = this.colors.base;
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

        // Varianten gesammelt zeichnen (nur ein fillStyle-Wechsel)
        ctx.fillStyle = this.colors.variant;
        for (let row = startRow; row <= endRow; row++) {
          for (let col = startCol; col <= endCol; col++) {
            if (this.isVariantTile(col, row)) ctx.fillRect(col * ts, row * ts, ts, ts);
          }
        }
      }

      // Dekoration der Arena (nur sichtbare Kacheln); mit decorations.look als vorgezeichnete Bilder (nur drawImage)
      const deco = this.theme && this.theme.decorations;
      if (deco) {
        const sprites = this.decoSprites;
        for (let row = startRow; row <= endRow; row++) {
          for (let col = startCol; col <= endCol; col++) {
            const h = this._hash(col, row);
            if (h >= deco.density) continue;
            const v = h / deco.density; // 0…1, für Art und Variante
            const kind = deco.kinds[Math.floor(v * deco.kinds.length) % deco.kinds.length];
            const ox = (this._hash(row, col) - 0.5) * ts * 0.5;
            const x = col * ts + ts / 2 + ox, y = row * ts + ts / 2, vv = (v * 7.3) % 1;
            if (sprites) {
              const list = sprites[kind], c = list[Math.floor(vv * list.length)];
              ctx.drawImage(c, Math.round(x) - c.half, y - c.half);
            } else DECOR[kind](ctx, x, y, ts * 0.35, t, vv);
          }
        }
      }

      if (this.rim) {
        this._renderRim(ctx, camX, camY, camX + viewW, camY + viewH);
        return; // die Kante zeichnet der Rand selbst
      }
      ctx.lineWidth = 8;
      const border = this.colors.border;
      ctx.strokeStyle = border === 'rainbow' && G.itemVisuals ? G.itemVisuals.HUES[G.itemVisuals.hue(t, 0)] : border;
      ctx.strokeRect(0, 0, this.width, this.height);
    }
  }

  World.crystalHue = crystalHue; // für tests/worlds.test.html (nie Rot/Orange) und den Regenbogenkristall in worldLooks.js
  // Zeichnung einer Deko-Art in einem Thema: Bild-Vorlage { half, draw } bei decorations.look, sonst Funktion aus DECOR – für tests/worlds.test.html
  World.decorPainter = (theme, kind) => {
    const look = theme.decorations.look;
    return look ? G.worldLooks.decor[look][kind] : DECOR[kind];
  };
  G.World = World;
})();
