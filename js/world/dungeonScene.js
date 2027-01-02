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

  class DungeonScene {
    constructor(map) {
      const L = G.dungeonData.look, Rd = G.dungeonData.render;
      this.map = map;
      this.seed = map.seed;
      if (!map.props) G.placeDungeonProps(map); // Steine im Weg (D3b): vor dem Wegeraster, das um sie herumführt
      this.walls = new G.DungeonWalls().load(map);
      this.w = map.size * map.tile;
      this.h = map.size * map.tile;
      this.startX = map.start.x;
      this.startY = map.start.y;
      this.margin = 0;
      this.obstacles = map.props; // für G.obstacles.setRoom (Kollision, Geschosse, Sicht)
      this.lightWorld = null;
      this.look = L;
      this.fog = null; // G.DungeonFog (main.js), null = alles sichtbar
      this.chunk = Rd.chunk;
      this.cols = Math.ceil(this.w / Rd.chunk);
      this.cache = new Map(); // Schlüssel → { cv, used } (used = Bildnummer der letzten Benutzung; ältestes wird wiederverwendet)
      this.frame = 0;
      this.built = 0;         // gebaute Bilder (Tests, Messung)
      this.spare = []; // frei gewordene Leinwände
      this.painter = new G.DungeonPainter(map, Rd.chunk);
      this.density = 1;       // Effektqualität (main.js): kleine Bewegung aus bei Niedrig
      this._fogged = (x, y) => { // liegt die Stelle in einem noch nicht betretenen Raum?
        const f = this.fog, id = f ? map.roomOf[Math.floor(y / map.tile) * map.size + Math.floor(x / map.tile)] : -1;
        return id >= 0 && !f.visited[id];
      };
      this.special = null; // G.DungeonSpecial (main.js dungeonEnter)
      this._secret = {};   // Geheimkammer → ihr Gang-Ende (Seite der rissigen Wand)
      for (const E of map.edges) if (E.kind === 'riss') { const A = map.rooms[E.a], B = map.rooms[E.target]; this._secret[E.target] = { x: Math.sign(A.cx - B.cx), y: Math.sign(A.cy - B.cy), gate: map.special.cracks.find((c) => c.room === E.target) }; }
      this.locks = null; // verschlossene Arenatüren (D3a, main.js dungeonLockSync): { x, y, text, w } – Schild über der Tür
      this.theme = {
        background: L.background,
        ground: { base: L.floor, variant: L.floorAlt, border: L.wallEdge },
        decorations: null,
        weather: L.weather,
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

    renderLit(ctx, camX, camY, viewW, viewH, time) { // Lichtflimmern und Tropfen (D3b)
      if (this.special) this.painter.renderSpecial(ctx, camX, camY, viewW, viewH, time || 0, this.special);
      this.painter.renderMotion(ctx, camX, camY, viewW, viewH, time || 0, this.density, this._fogged);
    }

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

    // Kachel i hat sich geändert (Tor öffnet, Riss zerschlagen): ihr Bild neu bauen, sobald es gebraucht wird. Sperren ragen etwas
    // über ihre Kacheln hinaus (D3b): gate = alle Kacheln der Sperre → auch die Nachbarbilder im Umkreis von 64 px
    invalidateTile(i) {
      const T = this.map.tile, S = this.map.size;
      this._drop(Math.floor((i % S) * T / this.chunk), Math.floor(Math.floor(i / S) * T / this.chunk));
    }
    invalidateGate(gate) {
      const T = this.map.tile, S = this.map.size, C = this.chunk, seen = new Set();
      for (const i of gate) for (const dx of [-T, T * 2]) for (const dy of [-T, T * 2]) {
        const c = Math.floor(((i % S) * T + dx) / C), r = Math.floor((Math.floor(i / S) * T + dy) / C);
        if (!seen.has(r * this.cols + c)) { seen.add(r * this.cols + c); this._drop(c, r); }
      }
    }
    _drop(c, r) {
      const key = r * this.cols + c, e = this.cache.get(key);
      if (e) { this.cache.delete(key); this.spare.push(e); }
    }
    // Umkreis neu zeichnen (Truhe offen, Heiligtum benutzt)
    invalidateArea(x, y, r) {
      const C = this.chunk;
      for (let b = Math.floor((y - r) / C); b <= Math.floor((y + r) / C); b++) for (let a = Math.floor((x - r) / C); a <= Math.floor((x + r) / C); a++) this._drop(a, b);
    }
    // Geholte Siegel leuchten im Siegeltor
    setSeals(list) {
      this.painter.seals = list;
      for (const E of this.map.edges) if (E.kind === 'siegel' && E.gate) this.invalidateGate(E.gate);
    }

    _get(c, r) {
      const key = r * this.cols + c;
      const e = this.cache.get(key);
      if (e) { e.used = this.frame; return e.cv; } // ohne Umsortieren der Map (keine Last je Bild)
      return this._build(c, r, key);
    }

    _build(c, r, key) {
      const C = this.chunk, max = G.dungeonData.render.cacheMax;
      let e = this.spare.pop();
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

    // Vorzeichnen eines Ausschnitts (Weltkoordinaten): Boden, Wände, Sperren, Steine und Schmuck (js/world/dungeonPainter.js)
    _paint(ctx, x0, y0, w, h) {
      this.painter.paint(ctx, x0, y0, w, h);
    }

    // Nicht betretener Raum: schwarz, am Rand weich auslaufend (D3b, ein Bild in neun Teilen gestreckt)
    _dark(ctx, x, y, w, h) {
      const E = this.look.fogEdge;
      if (!this._fogImg) {
        const cv = this._fogImg = document.createElement('canvas'), n = E * 2 + 2;
        cv.width = cv.height = n;
        const c = cv.getContext('2d'), im = c.createImageData(n, n);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const d = Math.min(1, Math.min(i, j, n - 1 - i, n - 1 - j) / E);
          im.data[(j * n + i) * 4 + 3] = 255 * (0.35 + 0.65 * d * d * (3 - 2 * d));
        }
        c.putImageData(im, 0, 0);
      }
      const q = this._fogImg, E2 = E + 2;
      ctx.fillRect(x + E, y + E, w - 2 * E, h - 2 * E);
      ctx.drawImage(q, 0, 0, E, E, x, y, E, E); ctx.drawImage(q, E2, 0, E, E, x + w - E, y, E, E);
      ctx.drawImage(q, 0, E2, E, E, x, y + h - E, E, E); ctx.drawImage(q, E2, E2, E, E, x + w - E, y + h - E, E, E);
      ctx.drawImage(q, E, 0, 2, E, x + E, y, w - 2 * E, E); ctx.drawImage(q, E, E2, 2, E, x + E, y + h - E, w - 2 * E, E);
      ctx.drawImage(q, 0, E, E, 2, x, y + E, E, h - 2 * E); ctx.drawImage(q, E2, E, E, 2, x + w - E, y + E, E, h - 2 * E);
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
          const sd = this._secret[k];
          if (sd) { // Geheimkammer: samt Mauern unsichtbar, bis man sie gefunden hat
            // (ringsum samt Mauerfugen; auf der Seite des Gangs bleibt nur die rissige Wand mit ihren Pfeilern sichtbar)
            const b = L.secretEdge, g = sd.gate;
            ctx.fillStyle = L.fogSecret;
            ctx.fillRect(x - (sd.x < 0 ? 0 : b), y - (sd.y < 0 ? 0 : b), w + (sd.x ? b : 2 * b), h + (sd.y ? b : 2 * b));
            if (sd.x) { const ex = sd.x < 0 ? x - b : x + w; ctx.fillRect(ex, y - b, b, g.y0 - 44 - (y - b)); ctx.fillRect(ex, g.y1 + 44, b, y + h + b - g.y1 - 44); }
            else { const ey = sd.y < 0 ? y - b : y + h; ctx.fillRect(x - b, ey, g.x0 - 44 - (x - b), b); ctx.fillRect(g.x1 + 44, ey, x + w + b - g.x1 - 44, b); }
            ctx.fillStyle = L.fog;
            continue;
          }
          this._dark(ctx, x, y, w, h);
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
