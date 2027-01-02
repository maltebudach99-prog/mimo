// Szene des Dungeons (0.10 D2b): gleiche Schnittstelle wie ein Turm-Raum (world.setRoom, main.js applyBounds) – Maße, Startpunkt,
// Thema, Wände (G.DungeonWalls für G.obstacles) und Zeichnen. Look aus G.dungeonData.look.
// D2f Boden in Bildkacheln (Plan Abschnitt 3 Punkt 7): je chunk px ein vorgezeichnetes Bild (Boden, Fugen, Wände, Wandkanten, Sperren).
// Nur sichtbare Bilder werden gezeichnet; fehlt eines im Bild, wird es sofort gebaut, dazu je Bild höchstens render.prefetch Nachbarn
// im Voraus. Höchstens cacheMax Bilder im Speicher; die zuletzt benutzten bleiben, das älteste wird wiederverwendet (keine neuen
// Leinwände nach dem Füllen). Nicht betretene Räume (fog.visited) werden schwarz übermalt. prepare() baut beim Betreten die Bilder um
// den Start (hinter der Einblendung, main.js).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function hash(c, r) {
    let h = (c * 73856093) ^ (r * 19349663) ^ 0x5bd1e995;
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function shadeHex(hex, f) { // Farbe heller (f > 0) oder dunkler (f < 0)
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))));
    return 'rgb(' + ch(n >> 16) + ',' + ch((n >> 8) & 255) + ',' + ch(n & 255) + ')';
  }

  class DungeonScene {
    constructor(map) {
      const L = G.dungeonData.look, Rd = G.dungeonData.render;
      this.map = map;
      this.seed = map.seed;
      this.walls = new G.DungeonWalls().load(map);
      this.w = map.size * map.tile;
      this.h = map.size * map.tile;
      this.startX = map.start.x;
      this.startY = map.start.y;
      this.margin = 0;
      this.obstacles = []; // Säulen/Glocken je Raum kommen mit D3 (G.obstacles)
      this.lightWorld = null;
      this.look = L;
      this.fog = null; // G.DungeonFog (main.js), null = alles sichtbar
      this.chunk = Rd.chunk;
      this.cols = Math.ceil(this.w / Rd.chunk);
      this.cache = new Map(); // Schlüssel → { cv, used } (used = Bildnummer der letzten Benutzung; ältestes wird wiederverwendet)
      this.frame = 0;
      this.built = 0;         // gebaute Bilder (Tests, Messung)
      this.spare = null;
      // Farbstufen je Bodenplatte (8 Stufen, einmal) statt Farbtexte je Kachel
      this._floor = [];
      for (let k = 0; k < 8; k++) this._floor.push(shadeHex(L.floor, (k / 7 - 0.5) * 2 * L.shade));
      this._gates = [G.dungeonData.tiles.arenaDoor, G.dungeonData.tiles.sealGate, G.dungeonData.tiles.crack, G.dungeonData.tiles.arenaLocked];
      this.locks = null; // verschlossene Arenatüren (D3a, main.js dungeonLockSync): { x, y, text, w } – Schild über der Tür
      this.theme = {
        background: L.background,
        ground: { base: L.floor, variant: L.floorAlt, border: L.wallEdge },
        decorations: null,
        weather: [],
        tint: L.tint,
        vignette: L.vignette,
      };
    }

    // Beim Betreten: Bilder um den Start vorbauen (hinter der Einblendung)
    prepare(viewW, viewH) {
      const C = this.chunk;
      const w = viewW || 1920, h = viewH || 1080;
      const c0 = Math.max(0, Math.floor((this.startX - w / 2) / C) - 1), c1 = Math.min(this.cols - 1, Math.floor((this.startX + w / 2) / C) + 1);
      const r0 = Math.max(0, Math.floor((this.startY - h / 2) / C) - 1), r1 = Math.min(this.cols - 1, Math.floor((this.startY + h / 2) / C) + 1);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) this._get(c, r);
    }

    renderLit() {}

    // Heller Schein unter dem Helden (D3b Lesbarkeit, look.heroGlow): Verlauf einmal als Bild, danach ein drawImage je Bild
    renderHero(ctx, x, y) {
      const H = this.look.heroGlow;
      if (!H || !(H.alpha > 0)) return;
      if (!this._glow || this._glowR !== H.r) {
        const cv = document.createElement('canvas'), d = H.r * 2;
        cv.width = d; cv.height = d;
        const c = cv.getContext('2d'), gr = c.createRadialGradient(H.r, H.r, 0, H.r, H.r, H.r);
        gr.addColorStop(0, 'rgba(' + H.rgb + ',' + H.alpha + ')');
        gr.addColorStop(0.55, 'rgba(' + H.rgb + ',' + (H.alpha * 0.45) + ')');
        gr.addColorStop(1, 'rgba(' + H.rgb + ',0)');
        c.fillStyle = gr;
        c.fillRect(0, 0, d, d);
        this._glow = cv;
        this._glowR = H.r;
      }
      ctx.drawImage(this._glow, x - H.r, y - H.r);
    }

    // Kachel i hat sich geändert (Tor öffnet, Riss zerschlagen): ihr Bild neu bauen, sobald es gebraucht wird
    invalidateTile(i) {
      const T = this.map.tile, S = this.map.size, C = this.chunk;
      const key = Math.floor(Math.floor(i / S) * T / C) * this.cols + Math.floor((i % S) * T / C);
      const e = this.cache.get(key);
      if (e) { this.cache.delete(key); this.spare = e; }
    }

    _get(c, r) {
      const key = r * this.cols + c;
      const e = this.cache.get(key);
      if (e) { e.used = this.frame; return e.cv; } // ohne Umsortieren der Map (keine Last je Bild)
      return this._build(c, r, key);
    }

    _build(c, r, key) {
      const C = this.chunk, max = G.dungeonData.render.cacheMax;
      let e = this.spare;
      this.spare = null;
      if (!e && this.cache.size >= max) { // am längsten unbenutztes Bild wiederverwenden (nur beim Bauen gesucht)
        let oldK = -1, oldU = Infinity;
        for (const [k, v] of this.cache) if (v.used < oldU) { oldU = v.used; oldK = k; }
        e = this.cache.get(oldK);
        this.cache.delete(oldK);
      }
      if (!e) { const cv0 = document.createElement('canvas'); cv0.width = C; cv0.height = C; e = { cv: cv0, used: 0 }; }
      const cv = e.cv;
      const ctx = cv.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, -c * C, -r * C);
      this._paint(ctx, c * C, r * C, C, C);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      e.used = this.frame;
      this.cache.set(key, e);
      this.built++;
      return cv;
    }

    // Vorzeichnen eines Ausschnitts (Weltkoordinaten): Boden in Platten mit leichter Schwankung und Fugen, Sperren, Wandkanten
    _paint(ctx, x0, y0, w, h) {
      const m = this.map, T = m.tile, S = m.size, L = this.look, tk = G.dungeonData.tiles, grid = m.grid;
      ctx.fillStyle = L.wall;
      ctx.fillRect(x0, y0, w, h);
      const c0 = Math.max(0, Math.floor(x0 / T)), c1 = Math.min(S - 1, Math.floor((x0 + w - 1) / T));
      const r0 = Math.max(0, Math.floor(y0 / T)), r1 = Math.min(S - 1, Math.floor((y0 + h - 1) / T));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const k = grid[r * S + c];
        if (k === tk.wall) continue;
        const x = c * T, y = r * T;
        // zwei Platten je Kachel (längs oder quer, je Kachel fest), leicht unterschiedlich hell
        const hv = hash(c, r);
        ctx.fillStyle = this._floor[(hv * 8) | 0];
        ctx.fillRect(x, y, T, T);
        ctx.fillStyle = this._floor[((hash(r, c) * 8) | 0)];
        if (hv < 0.5) ctx.fillRect(x, y + T / 2, T, T / 2); else ctx.fillRect(x + T / 2, y, T / 2, T);
        ctx.fillStyle = L.grout;
        ctx.fillRect(x, y, T, 2);
        ctx.fillRect(x, y, 2, T);
        if (hv < 0.5) ctx.fillRect(x, y + T / 2 - 1, T, 2); else ctx.fillRect(x + T / 2 - 1, y, 2, T);
      }
      for (let g = 0; g < this._gates.length; g++) { // Sperren: Arenatür hellblau, Siegeltor warmweiß, Riss
        const kind = this._gates[g];
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          if (grid[r * S + c] !== kind) continue;
          if (L.gateGlow[kind]) { ctx.fillStyle = L.gateGlow[kind]; ctx.fillRect(c * T, r * T, T, T); }
          ctx.fillStyle = L.gates[kind];
          ctx.fillRect(c * T + 10, r * T + 10, T - 20, T - 20);
          if (kind === tk.arenaLocked) { // Gitterstäbe (D3a)
            ctx.fillStyle = L.lock.bars;
            for (let b = 0; b < 3; b++) { ctx.fillRect(c * T + 16 + b * 14, r * T + 8, 4, T - 16); ctx.fillRect(c * T + 8, r * T + 16 + b * 14, T - 16, 4); }
          }
        }
      }
      ctx.fillStyle = L.wallEdge; // Wandkante: Seiten einer Wandkachel zum Boden
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (grid[r * S + c] !== tk.wall) continue;
        const x = c * T, y = r * T;
        if (c + 1 < S && grid[r * S + c + 1] !== tk.wall) ctx.fillRect(x + T - 6, y, 6, T);
        if (c > 0 && grid[r * S + c - 1] !== tk.wall) ctx.fillRect(x, y, 6, T);
        if (r + 1 < S && grid[(r + 1) * S + c] !== tk.wall) ctx.fillRect(x, y + T - 10, T, 10);
        if (r > 0 && grid[(r - 1) * S + c] !== tk.wall) ctx.fillRect(x, y, T, 6);
      }
    }

    render(ctx, camX, camY, viewW, viewH) {
      const C = this.chunk, L = this.look, cols = this.cols;
      this.frame++;
      ctx.fillStyle = L.background;
      ctx.fillRect(camX, camY, viewW, viewH);
      const c0 = Math.max(0, Math.floor(camX / C)), c1 = Math.min(cols - 1, Math.floor((camX + viewW) / C));
      const r0 = Math.max(0, Math.floor(camY / C)), r1 = Math.min(cols - 1, Math.floor((camY + viewH) / C));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) ctx.drawImage(this._get(c, r), c * C, r * C);
      // im Voraus: fehlende Nachbarbilder des Ausschnitts (höchstens prefetch je Bild)
      let left = G.dungeonData.render.prefetch;
      for (let r = r0 - 1; r <= r1 + 1 && left > 0; r++) for (let c = c0 - 1; c <= c1 + 1 && left > 0; c++) {
        if (c < 0 || r < 0 || c >= cols || r >= cols || this.cache.has(r * cols + c)) continue;
        if ((c1 - c0 + 3) * (r1 - r0 + 3) >= G.dungeonData.render.cacheMax) { left = 0; break; } // Ausschnitt samt Rand passt nicht: nichts vorbauen (Verdrängt wird nur Unbenutztes)
        this._build(c, r, r * cols + c);
        left--;
      }
      // nicht betretene Räume schwarz
      const fog = this.fog;
      if (fog) {
        const m = this.map, T = m.tile, rooms = m.rooms;
        ctx.fillStyle = L.fog;
        for (let k = 0; k < rooms.length; k++) {
          if (fog.visited[k]) continue;
          const R = rooms[k];
          const x = R.x * T, y = R.y * T, w = R.w * T, h = R.h * T;
          if (x > camX + viewW || y > camY + viewH || x + w < camX || y + h < camY) continue;
          ctx.fillRect(x, y, w, h);
        }
      }
      // Schild an verschlossenen Arenatüren: wie viele Kampfräume des Flügels noch offen sind (Text nur bei Änderung neu, main.js)
      const locks = this.locks;
      if (locks && locks.length) {
        const A = G.dungeonData.arenaLock, K = L.lock;
        if (this._lockFontSize !== A.font) { this._lockFontSize = A.font; this._lockFont = 'bold ' + A.font + 'px system-ui, sans-serif'; } // einmal bauen, nicht je Bild
        ctx.font = this._lockFont;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let k = 0; k < locks.length; k++) {
          const q = locks[k];
          if (q.x < camX - 200 || q.x > camX + viewW + 200 || q.y < camY - 100 || q.y > camY + viewH + 100) continue;
          if (!q.w) q.w = ctx.measureText(q.text).width + A.font * 1.2;
          const y = q.y - A.lift, h = A.font * 1.8;
          ctx.fillStyle = K.plate;
          ctx.fillRect(q.x - q.w / 2, y - h / 2, q.w, h);
          ctx.strokeStyle = K.border;
          ctx.lineWidth = 2;
          ctx.strokeRect(q.x - q.w / 2, y - h / 2, q.w, h);
          ctx.fillStyle = K.text;
          ctx.fillText(q.text, q.x, y + 1);
        }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }
  }

  G.DungeonScene = DungeonScene;
})();
