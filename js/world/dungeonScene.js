// Szene des Dungeons (0.10 D2b): gleiche Schnittstelle wie ein Turm-Raum (world.setRoom, main.js applyBounds) – Maße, Startpunkt,
// Thema, Wände (G.DungeonWalls für G.obstacles) und Zeichnen. Einfacher Look aus G.dungeonData.look: nur die sichtbaren Kacheln,
// je Farbe ein Pfad (keine Allokation je Bild). D2f ersetzt den Boden durch Bildkacheln und deckt nicht betretene Räume ab.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class DungeonScene {
    constructor(map) {
      const L = G.dungeonData.look;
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
      this._gates = [G.dungeonData.tiles.arenaDoor, G.dungeonData.tiles.sealGate, G.dungeonData.tiles.crack];
      this.theme = {
        background: L.background,
        ground: { base: L.floor, variant: L.floorAlt, border: L.wallEdge },
        decorations: null,
        weather: [],
        tint: L.tint,
        vignette: L.vignette,
      };
    }

    prepare() {}

    renderLit() {}

    render(ctx, camX, camY, viewW, viewH) {
      const m = this.map, T = m.tile, S = m.size, L = this.look;
      const tk = G.dungeonData.tiles;
      ctx.fillStyle = L.background;
      ctx.fillRect(camX, camY, viewW, viewH);
      const c0 = Math.max(0, Math.floor(camX / T)), c1 = Math.min(S - 1, Math.floor((camX + viewW) / T));
      const r0 = Math.max(0, Math.floor(camY / T)), r1 = Math.min(S - 1, Math.floor((camY + viewH) / T));
      const grid = m.grid;
      for (let pass = 0; pass < 2; pass++) { // Boden im Schachbrett (zwei Farben)
        ctx.beginPath();
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          if (grid[r * S + c] === tk.wall || ((r + c) & 1) !== pass) continue;
          ctx.rect(c * T, r * T, T, T);
        }
        ctx.fillStyle = pass ? L.floorAlt : L.floor;
        ctx.fill();
      }
      for (let g = 0; g < this._gates.length; g++) { // Sperren
        const kind = this._gates[g];
        let any = false;
        ctx.beginPath();
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          if (grid[r * S + c] !== kind) continue;
          ctx.rect(c * T + 4, r * T + 4, T - 8, T - 8);
          any = true;
        }
        if (any) { ctx.fillStyle = L.gates[kind]; ctx.fill(); }
      }
      // Wandkante: Seiten einer Wandkachel zum Boden
      ctx.beginPath();
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (grid[r * S + c] !== tk.wall) continue;
        const x = c * T, y = r * T;
        if (c + 1 < S && grid[r * S + c + 1] !== tk.wall) ctx.rect(x + T - 6, y, 6, T);
        if (c > 0 && grid[r * S + c - 1] !== tk.wall) ctx.rect(x, y, 6, T);
        if (r + 1 < S && grid[(r + 1) * S + c] !== tk.wall) ctx.rect(x, y + T - 10, T, 10);
        if (r > 0 && grid[(r - 1) * S + c] !== tk.wall) ctx.rect(x, y, T, 6);
      }
      ctx.fillStyle = L.wallEdge;
      ctx.fill();
    }
  }

  G.DungeonScene = DungeonScene;
})();
