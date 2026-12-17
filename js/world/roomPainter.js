// Turm-Räume (0.6 T2): Szene eines Raums aus den Daten (js/data/towerRooms.js) – Plattenboden als einmal vorgemalte Kachel,
// pulsierende Glutadern als zweite Kachel, Bodenrunen (Leitform), Hindernisse als vorgemalte Bilder + leichtes Glühen,
// Lichtstrahlen von oben, Wandkante + Wandschatten (drawKit). Nur Anzeige; Kollision: js/systems/obstacles.js.
//
// G.RoomScene(zone, room, zoneId)  zone = G.towerRooms[id], room = zone.rooms[i] oder zone.bossArena
//   .w / .h            Raummaße (= Spielfeldgrenze, main.js applyBounds)
//   .obstacles         Hindernisse in Weltkoordinaten (für G.obstacles.setRoom)
//   .theme             Thema für world/weather/groundLight (Hintergrund, Partikel, Tönung, Vignette)
//   .margin            so weit sieht die Kamera über den Rand (Wandkante)
//   .render(ctx, camX, camY, viewW, viewH, t)
// G.roomPainter.RUNES[zoneId](ctx, x, y, s)   Leitform je Bereich (auch für die Übersicht/Siegel später)
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const TILE = 1024;

  // Kleiner fester Zufall (gleicher Raum = gleiches Bild)
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) >>> 0;
      s ^= s >>> 13;
      return (s >>> 0) / 4294967296;
    };
  }
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  // ---------- Leitformen (ohne Farbe erkennbar) ----------
  const RUNES = {
    // B1 Glut: auf der Spitze stehende Raute, darin drei senkrechte Flammenstriche (oben spitz, nicht gewellt wie Wasser)
    glut(ctx, x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s * 0.8, y);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - s * 0.8, y);
      ctx.closePath();
      ctx.stroke();
      for (let k = -1; k <= 1; k++) {
        const fx = x + k * s * 0.28;
        const top = y - s * (k === 0 ? 0.62 : 0.42);
        ctx.beginPath();
        ctx.moveTo(fx, y + s * 0.42);
        ctx.lineTo(fx, y - s * 0.05);
        ctx.quadraticCurveTo(fx + s * 0.1, top + s * 0.18, fx, top);
        ctx.stroke();
      }
    },
  };

  // ---------- Boden ----------
  // Basaltplatten: n×n Platten (Kachel nahtlos), leicht unterschiedliche Töne, Kanten, Fugen; Adern separat
  function paintSlabs(z, seed) {
    const P = z.palette;
    const n = Math.max(4, Math.round(TILE / z.floor.slab));
    const s = TILE / n;
    const c = canvas(TILE, TILE);
    const g = c.getContext('2d');
    const rnd = rng(seed);
    g.fillStyle = P.joint;
    g.fillRect(0, 0, TILE, TILE);
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const off = row % 2 ? s / 2 : 0; // versetzte Reihen wie Mauerwerk
        const x = col * s + off;
        const y = row * s;
        const v = rnd();
        g.fillStyle = v < 0.45 ? P.slab : P.floor;
        for (let wrap = -1; wrap <= 0; wrap++) { // nahtlos: über den Rand hinaus noch einmal links
          const xx = x + wrap * TILE;
          g.fillRect(xx + 2, y + 2, s - 4, s - 4);
          g.fillStyle = 'rgba(255, 255, 255, 0.025)'; // obere Kante leicht heller
          g.fillRect(xx + 2, y + 2, s - 4, 3);
          g.fillStyle = 'rgba(0, 0, 0, 0.18)';
          g.fillRect(xx + 2, y + s - 5, s - 4, 3);
          g.fillStyle = v < 0.45 ? P.slab : P.floor;
        }
        // Körnung
        g.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let k = 0; k < 5; k++) g.fillRect((x + rnd() * s) % TILE, y + rnd() * s, 2 + rnd() * 3, 2);
      }
    }
    // feine Risse
    g.strokeStyle = 'rgba(10, 6, 10, 0.55)';
    g.lineWidth = 1.5;
    for (let k = 0; k < 26; k++) {
      let x = rnd() * TILE;
      let y = rnd() * TILE;
      g.beginPath();
      g.moveTo(x, y);
      for (let j = 0; j < 3; j++) g.lineTo((x += (rnd() - 0.5) * 40), (y += (rnd() - 0.5) * 40));
      g.stroke();
    }
    return { canvas: c, step: s, n };
  }

  // Glutadern: in einzelnen Fugen (nicht überall), Kerne an manchen Kreuzungen – Kachel mit Durchsicht, Deckkraft beim Zeichnen
  function paintVeins(z, seed, step, n) {
    const P = z.palette;
    const c = canvas(TILE, TILE);
    const g = c.getContext('2d');
    const rnd = rng(seed ^ 0x9e3779b9);
    g.lineCap = 'round';
    for (let k = 0; k < n * 2.2; k++) {
      // Aderzug: folgt den echten Fugen (versetzte Reihen) – senkrechte Fuge einer Reihe hinab, dann auf der waagrechten
      // Fuge eine halbe Platte zur senkrechten Fuge der nächsten Reihe (Treppe), 2–4 Reihen
      const col = Math.floor(rnd() * n);
      let row = Math.floor(rnd() * n);
      const rows = 2 + Math.floor(rnd() * 3);
      g.beginPath();
      let x = col * step + (row % 2 ? step / 2 : 0);
      let y = row * step;
      g.moveTo(x, y);
      for (let j = 0; j < rows; j++) {
        y += step;
        g.lineTo(x, y);
        if (j < rows - 1) {
          x += (rnd() < 0.5 ? -0.5 : 0.5) * step;
          g.lineTo(x, y);
        }
        row++;
      }
      g.strokeStyle = G.drawKit.rgba(P.vein, 0.5);
      g.lineWidth = 6;
      g.stroke();
      g.strokeStyle = P.vein;
      g.lineWidth = 2.2;
      g.stroke();
      if (rnd() < 0.55) { // Kern an der Kreuzung: Punkt ≤ coreSize, Deckkraft ≤ coreAlpha (Stilblatt: keine hellen Linien)
        g.fillStyle = G.drawKit.rgba(P.core, z.floor.coreAlpha);
        g.beginPath();
        g.arc(x, y, z.floor.coreSize / 2, 0, TAU);
        g.fill();
      }
    }
    return c;
  }

  // ---------- Hindernisse (vorgemalte Bilder, Mitte = Bildmitte) ----------
  const PAD = 26; // Rand für Schatten und Kontur
  function spriteFor(o, z, zoneId) {
    const P = z.palette;
    const w = (o.shape === 'rect' ? o.w : o.r * 2) + PAD * 2;
    const h = (o.shape === 'rect' ? o.h : o.r * 2) + PAD * 2;
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const cx = w / 2;
    const cy = h / 2;
    const rune = RUNES[zoneId];
    switch (o.kind) {
      case 'brazier': {
        const r = o.r;
        g.fillStyle = 'rgba(0, 0, 0, 0.45)'; // Fuß-Schatten
        g.beginPath();
        g.ellipse(cx + 5, cy + 8, r * 1.02, r * 0.92, 0, 0, TAU);
        g.fill();
        g.fillStyle = P.socket; // Sockel
        g.beginPath();
        g.arc(cx, cy, r, 0, TAU);
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = P.edge;
        g.stroke();
        g.lineWidth = 1.5;
        g.strokeStyle = P.outline;
        g.beginPath();
        g.arc(cx, cy, r + 1.5, 0, TAU);
        g.stroke();
        for (let k = 0; k < 6; k++) { // Halterungen
          const a = (k * TAU) / 6 + 0.3;
          g.fillStyle = P.edge;
          g.fillRect(cx + Math.cos(a) * r * 0.78 - 2.5, cy + Math.sin(a) * r * 0.78 - 2.5, 5, 5);
        }
        g.fillStyle = P.coal; // Kohleschale
        g.beginPath();
        g.arc(cx, cy, r * 0.62, 0, TAU);
        g.fill();
        const rnd = rng(hashStr(o.kind + o.x + ':' + o.y));
        for (let k = 0; k < 9; k++) { // Kohlen mit Glutrand
          const a = rnd() * TAU;
          const d = rnd() * r * 0.42;
          g.fillStyle = k % 3 ? '#221622' : P.vein;
          g.beginPath();
          g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 + rnd() * 4, 0, TAU);
          g.fill();
        }
        break;
      }
      case 'pillar': {
        const r = o.r;
        g.fillStyle = 'rgba(0, 0, 0, 0.5)';
        g.beginPath();
        g.ellipse(cx + 7, cy + 10, r * 1.04, r * 0.95, 0, 0, TAU);
        g.fill();
        g.fillStyle = P.socket; // Säulenfuß (Ring)
        g.beginPath();
        g.arc(cx, cy, r, 0, TAU);
        g.fill();
        g.fillStyle = P.pillarTop; // Oberseite (etwas kleiner = Höhe)
        g.beginPath();
        g.arc(cx - 2, cy - 3, r * 0.82, 0, TAU);
        g.fill();
        g.lineWidth = 2.5;
        g.strokeStyle = P.edge;
        g.stroke();
        g.lineWidth = 1.5;
        g.strokeStyle = P.outline;
        g.beginPath();
        g.arc(cx, cy, r + 1, 0, TAU);
        g.stroke();
        if (rune) {
          g.strokeStyle = G.drawKit.rgba(P.vein, 0.85);
          g.lineWidth = 2;
          g.lineJoin = 'round';
          rune(g, cx - 2, cy - 3, r * 0.48);
        }
        break;
      }
      case 'slab': {
        const x = PAD;
        const y = PAD;
        g.fillStyle = 'rgba(0, 0, 0, 0.5)';
        g.fillRect(x + 6, y + 10, o.w, o.h);
        g.fillStyle = P.wall;
        g.fillRect(x, y, o.w, o.h);
        g.fillStyle = P.rib;
        for (let k = 40; k < o.w - 20; k += 80) g.fillRect(x + k - 6, y + 4, 12, o.h - 8);
        g.fillStyle = P.edge; // Oberkante
        g.fillRect(x, y, o.w, 4);
        g.fillStyle = P.wallTop;
        g.fillRect(x, y + 4, o.w, 3);
        g.strokeStyle = P.outline;
        g.lineWidth = 2;
        g.strokeRect(x - 1, y - 1, o.w + 2, o.h + 2);
        if (rune && o.w >= 300) { // Leitform mittig auf langen Wandstücken
          g.strokeStyle = G.drawKit.rgba(P.vein, 0.7);
          g.lineWidth = 2;
          rune(g, x + o.w / 2, y + o.h / 2 + 2, o.h * 0.32);
        }
        break;
      }
      case 'anvil': {
        const x = PAD;
        const y = PAD;
        g.fillStyle = 'rgba(0, 0, 0, 0.5)';
        g.fillRect(x + 6, y + 10, o.w, o.h);
        g.fillStyle = P.socket; // Sockel
        g.fillRect(x, y, o.w, o.h);
        g.strokeStyle = P.outline;
        g.lineWidth = 2;
        g.strokeRect(x - 1, y - 1, o.w + 2, o.h + 2);
        g.fillStyle = P.anvil; // Amboss: Körper mit Horn
        g.beginPath();
        g.moveTo(x + o.w * 0.12, y + o.h * 0.22);
        g.lineTo(x + o.w * 0.72, y + o.h * 0.22);
        g.quadraticCurveTo(x + o.w * 0.98, y + o.h * 0.3, x + o.w * 0.96, y + o.h * 0.5);
        g.quadraticCurveTo(x + o.w * 0.86, y + o.h * 0.52, x + o.w * 0.72, y + o.h * 0.6);
        g.lineTo(x + o.w * 0.6, y + o.h * 0.8);
        g.lineTo(x + o.w * 0.24, y + o.h * 0.8);
        g.lineTo(x + o.w * 0.12, y + o.h * 0.6);
        g.closePath();
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = P.anvilEdge;
        g.stroke();
        g.strokeStyle = G.drawKit.rgba(P.vein, 0.6); // Glutfuge im Sockel
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x + 4, y + o.h - 5);
        g.lineTo(x + o.w - 4, y + o.h - 5);
        g.stroke();
        break;
      }
      default: // corner: wird als Mauerwerk direkt gezeichnet (zu groß für ein Bild)
        return null;
    }
    return c;
  }

  class RoomScene {
    constructor(zone, room, zoneId) {
      this.zone = zone;
      this.room = room;
      this.zoneId = zoneId;
      this.w = room.w;
      this.h = room.h;
      this.margin = zone.wall.thickness + 24;
      const ox = room.w / 2;
      const oy = room.h / 2;
      // Hindernisse in Weltkoordinaten (für G.obstacles) + Zeichenliste
      this.obstacles = room.obstacles.map((o) => (o.shape === 'rect'
        ? { kind: o.kind, shape: 'rect', x: o.x + ox, y: o.y + oy, w: o.w, h: o.h }
        : { kind: o.kind, shape: 'circle', x: o.x + ox, y: o.y + oy, r: o.r }));
      const seed = hashStr(zoneId + ':' + room.id);
      const slabs = paintSlabs(zone, seed);
      this.floorTile = slabs.canvas;
      this.veinTile = paintVeins(zone, seed, slabs.step, slabs.n);
      this.sprites = this.obstacles.map((o) => spriteFor(o, zone, zoneId));
      this.runes = room.runes.map(([x, y]) => ({ x: x + ox, y: y + oy }));
      this.runeSprite = this._runeSprite();
      this.shafts = room.shafts.map(([x, y, a], i) => ({ x: x + ox, y: y + oy, a, phase: i * 1.7 }));
      this.theme = {
        background: zone.palette.background,
        ground: { base: zone.palette.floor, variant: zone.palette.slab, border: zone.palette.wall },
        decorations: null,
        weather: zone.particles,
        tint: zone.tint,
        vignette: zone.vignette,
      };
      this.time = 0;
    }

    // Bodenrune als eingelassene Platte (einmal gemalt)
    _runeSprite() {
      const P = this.zone.palette;
      const rune = RUNES[this.zoneId];
      const c = canvas(132, 132);
      const g = c.getContext('2d');
      g.fillStyle = 'rgba(0, 0, 0, 0.25)';
      g.beginPath();
      g.arc(66, 66, 56, 0, TAU);
      g.fill();
      g.strokeStyle = G.drawKit.rgba(P.rune, 0.5);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(66, 66, 54, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(66, 66, 46, 0, TAU);
      g.stroke();
      if (rune) {
        g.lineWidth = 3.5;
        g.lineJoin = 'round';
        g.lineCap = 'round';
        g.strokeStyle = G.drawKit.rgba(P.rune, 0.5);
        rune(g, 66, 66, 34);
      }
      return c;
    }

    _visible(x, y, r, vx, vy, vw, vh) {
      return x + r >= vx && x - r <= vx + vw && y + r >= vy && y - r <= vy + vh;
    }

    render(ctx, camX, camY, viewW, viewH, t) {
      const z = this.zone;
      const P = z.palette;
      const kit = G.drawKit;
      const W = this.w;
      const H = this.h;
      // Boden: vorgemalte Kachel, nur sichtbare Stücke, auf das Spielfeld beschnitten
      const x0 = Math.max(0, camX);
      const y0 = Math.max(0, camY);
      const x1 = Math.min(W, camX + viewW);
      const y1 = Math.min(H, camY + viewH);
      if (x1 > x0 && y1 > y0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.clip();
        for (let y = Math.floor(y0 / TILE) * TILE; y < y1; y += TILE) {
          for (let x = Math.floor(x0 / TILE) * TILE; x < x1; x += TILE) ctx.drawImage(this.floorTile, x, y);
        }
        // Glutadern pulsieren langsam (veinHz ≤ 1,5 Hz, Deckkraft veinAlpha)
        const va = z.floor.veinAlpha;
        const pulse = 0.5 + 0.5 * Math.sin(t * TAU * z.floor.veinHz);
        ctx.globalAlpha = va[0] + (va[1] - va[0]) * pulse;
        for (let y = Math.floor(y0 / TILE) * TILE; y < y1; y += TILE) {
          for (let x = Math.floor(x0 / TILE) * TILE; x < x1; x += TILE) ctx.drawImage(this.veinTile, x, y);
        }
        ctx.globalAlpha = 1;
        // Bodenrunen (Leitform)
        for (let i = 0; i < this.runes.length; i++) {
          const r = this.runes[i];
          if (this._visible(r.x, r.y, 66, camX, camY, viewW, viewH)) ctx.drawImage(this.runeSprite, r.x - 66, r.y - 66);
        }
        // Wandschatten nach innen
        kit.wallShadow(ctx, W, H, z.wall.shadow, 0.45);
        ctx.restore();
      }

      // Hindernisse: Bodenschein der Becken, Bild, Glut
      const glow = z.glow;
      const gp = 0.5 + 0.5 * Math.sin(t * TAU * glow.hz);
      const core = glow.coreAlpha[0] + (glow.coreAlpha[1] - glow.coreAlpha[0]) * gp;
      for (let i = 0; i < this.obstacles.length; i++) {
        const o = this.obstacles[i];
        const r = o.shape === 'rect' ? Math.max(o.w, o.h) / 2 : o.r;
        if (!this._visible(o.x, o.y, r + 90, camX, camY, viewW, viewH)) continue;
        if (o.kind === 'corner') {
          this._corner(ctx, o, P);
          continue;
        }
        if (o.kind === 'brazier') kit.groundGlow(ctx, o.x, o.y, o.r * 2.6, P.vein, glow.groundAlpha * (0.8 + 0.2 * gp));
        const s = this.sprites[i];
        if (s) ctx.drawImage(s, o.x - s.width / 2, o.y - s.height / 2);
        if (o.kind === 'brazier') { // Glutkern: Punkt in der Schale, Deckkraft coreAlpha (≤ 0,58)
          kit.groundGlow(ctx, o.x, o.y, o.r * 0.7, P.core, core);
        }
      }

      // Lichtstrahlen von oben (flackern leicht)
      const L = z.light;
      for (let i = 0; i < this.shafts.length; i++) {
        const sh = this.shafts[i];
        if (!this._visible(sh.x, sh.y, 420, camX, camY, viewW, viewH)) continue;
        const f = 1 + L.flicker * Math.sin(t * TAU * L.hz + sh.phase);
        const a = (L.alpha[0] + (L.alpha[1] - L.alpha[0]) * (0.5 + 0.5 * Math.sin(t * 0.7 + sh.phase))) * f;
        kit.lightShaft(ctx, sh.x, sh.y, 220, 520, sh.a, L.color, a);
      }

      // Wandkante außerhalb des Spielfelds
      kit.wall(ctx, W, H, z.wall.thickness, z.wall.rib, P, camX, camY, viewW, viewH);
    }

    // Gerundeter Eckblock der Bossarena: Mauerwerk wie die Wand, Kante zur Arena hin
    _corner(ctx, o, P) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-80, -80, this.w + 160, this.h + 160);
      ctx.clip();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r + 40, 0, TAU);
      ctx.fill();
      ctx.fillStyle = P.wall;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = P.rib; // Mauerringe
      ctx.lineWidth = 10;
      for (let k = 1; k <= 3; k++) {
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r - 30 - k * 46, 0, TAU);
        ctx.stroke();
      }
      ctx.lineWidth = 6;
      ctx.strokeStyle = P.wallTop;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r - 3, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = P.outline;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r + 1, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  G.RoomScene = RoomScene;
  G.roomPainter = Object.freeze({ RUNES, TILE });
})();
