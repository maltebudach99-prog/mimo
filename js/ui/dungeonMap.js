// Karten des Dungeons (0.10 D2f, Plan Abschnitt 3 Punkt 8): ein Bild mit 1 Pixel je Kachel, nur Aufgedecktes (G.DungeonFog).
// Es ändert sich nur, wenn der Spieler ein Feld wechselt und dabei etwas aufdeckt (fog.dirty): dann werden nur diese Pixel gesetzt.
//   G.DungeonMiniMap   kleine Karte oben rechts im HUD: ein drawImage je Bild (Ausschnitt um den Spieler) + Punkt des Spielers
//   G.DungeonMapMenu   große Karte (Taste der Weltkarte, M / Controller / Knopf): verschieben mit Maus, Finger oder linkem Stick,
//                      zoomen mit Mausrad, zwei Fingern oder rechtem Stick. Zeichnet nur bei Eingaben (Spiel pausiert), nie im Game Loop.
// Farben und Maße: G.dungeonData.mini, bigMap, mapColors. Texte über G.t (dungeon.map.*).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function rgba(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }

  // Bild der Karte (gemeinsam für kleine und große Karte)
  class DungeonMapImage {
    constructor() {
      this.roomOpen = null; // (Raum-Index) → true = Kampfraum mit Gegnern (D3a, main.js)
      this.canvas = null;
      this.ctx = null;
      this.data = null;
      this.map = null;
      this.fog = null;
      this.colors = null;
    }

    load(map, fog) {
      this.map = map;
      this.fog = fog;
      const S = map.size;
      this.canvas = document.createElement('canvas');
      this.canvas.width = S;
      this.canvas.height = S;
      this.ctx = this.canvas.getContext('2d');
      this.data = this.ctx.createImageData(S, S);
      const C = G.dungeonData.mapColors;
      this.colors = { floor: rgba(C.floor), corridor: rgba(C.corridor), wall: rgba(C.wall), open: rgba(C.open), 2: rgba(C[2]), 3: rgba(C[3]), 4: rgba(C[4]), 5: rgba(C[5]) };
      for (let i = 0; i < fog.seen.length; i++) if (fog.seen[i]) this._px(i);
      fog.dirty.length = 0;
      this.ctx.putImageData(this.data, 0, 0);
    }

    _px(i) {
      const m = this.map, k = m.grid[i], T = G.dungeonData.tiles;
      const ro = m.roomOf[i];
      const c = k === T.wall || k === T.crack ? this.colors.wall : k === T.floor ? (ro < 0 ? this.colors.corridor : this.roomOpen && this.roomOpen(ro) ? this.colors.open : this.colors.floor) : this.colors[k];
      const d = this.data.data, o = i * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }

    // Neu Aufgedecktes übernehmen (nur wenn etwas dazukam)
    flush() {
      const dirty = this.fog && this.fog.dirty;
      if (!dirty || !dirty.length) return false;
      for (let k = 0; k < dirty.length; k++) this._px(dirty[k]);
      dirty.length = 0;
      this.ctx.putImageData(this.data, 0, 0);
      return true;
    }

    // Raum neu (D3a: geräumt → Bodenfarbe statt „noch Gegner“); roomOpen(id) liefert main.js
    refreshRoom(id) {
      const R = this.map && this.map.rooms[id];
      if (!R) return;
      const S = this.map.size;
      for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) { const i = y * S + x; if (this.fog.seen[i] && this.map.roomOf[i] === id) this._px(i); }
      this.ctx.putImageData(this.data, 0, 0);
    }

    // Kachel i neu (Tor geöffnet)
    refresh(i) {
      if (!this.fog.seen[i]) return;
      this._px(i);
      this.ctx.putImageData(this.data, 0, 0);
    }
  }

  // Kleine Karte im HUD (Bildschirmkoordinaten der Kampfanzeige)
  class DungeonMiniMap {
    constructor(image) {
      this.image = image;
      this.rect = { x: 0, y: 0, w: 0, h: 0 }; // letzte Lage (Tippen öffnet die große Karte)
    }

    render(ctx, hudW, player) {
      const im = this.image;
      if (!im.canvas) return;
      im.flush();
      const M = G.dungeonData.mini, C = G.dungeonData.mapColors, T = im.map.tile, S = im.map.size;
      const size = M.size, tp = M.tilePx, span = size / tp; // Kacheln im Ausschnitt
      const narrow = hudW < M.narrowW; // schmal: HUD-Knöpfe stehen als Spalte rechts – Karte links daneben
      const x = hudW - size - (narrow ? M.narrowRight : M.right), y = M.top;
      this.rect.x = x; this.rect.y = y; this.rect.w = size; this.rect.h = size;
      const ptx = player.x / T, pty = player.y / T;
      const sx = Math.max(0, Math.min(S - span, ptx - span / 2)), sy = Math.max(0, Math.min(S - span, pty - span / 2));
      ctx.fillStyle = M.back;
      ctx.fillRect(x, y, size, size);
      const smooth = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im.canvas, sx, sy, span, span, x, y, size, size);
      ctx.imageSmoothingEnabled = smooth;
      ctx.strokeStyle = M.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
      ctx.fillStyle = C.player; // Punkt mit dunklem Rand (auf hellem Raumton lesbar)
      ctx.strokeStyle = C.outline;
      ctx.beginPath();
      ctx.arc(x + (ptx - sx) * tp, y + (pty - sy) * tp, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    hit(hx, hy) {
      const r = this.rect;
      return r.w > 0 && hx >= r.x && hy >= r.y && hx <= r.x + r.w && hy <= r.y + r.h;
    }
  }

  // Große Karte
  class DungeonMapMenu {
    constructor({ image, loop, input, gamepad, canOpen, player, info }) {
      this.image = image;
      this.loop = loop;
      this.input = input;
      this.gamepad = gamepad;
      this.canOpen = canOpen;
      this.player = player;
      this.info = info; // () => Text unter der Karte (Siegel, Wiederbelebungen) oder ''
      this.isOpen = false;
      this.zoom = 3;
      this.cx = 0; // Mitte der Ansicht in Kacheln
      this.cy = 0;
      this.pointers = new Map();
      this.pinch = 0;
      this.root = document.createElement('div');
      this.root.id = 'dungeon-map';
      this.root.className = 'overlay hidden';
      this.root.setAttribute('role', 'dialog');
      this.root.setAttribute('aria-modal', 'true');
      this.root.innerHTML = '<div class="panel dmap-panel"><header class="dmap-head"><h1 id="dungeon-map-title"></h1>' +
        '<p class="muted dmap-info" id="dungeon-map-info"></p><button type="button" class="inv-close" id="dungeon-map-close" data-close-action="menuWorlds">✕</button></header>' +
        '<canvas id="dungeon-map-canvas" class="dmap-canvas"></canvas><p class="muted dmap-hint" id="dungeon-map-hint"></p>' +
        '<div class="dmap-legend" id="dungeon-map-legend"></div></div>';
      document.body.appendChild(this.root);
      this.canvas = this.root.querySelector('#dungeon-map-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.root.setAttribute('aria-labelledby', 'dungeon-map-title');
      this.root.querySelector('#dungeon-map-close').addEventListener('click', () => this.close());
      const cv = this.canvas;
      cv.addEventListener('pointerdown', (e) => {
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        this.pinch = 0;
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* Zeiger schon weg */ }
      });
      cv.addEventListener('pointermove', (e) => this._move(e));
      const up = (e) => { this.pointers.delete(e.pointerId); this.pinch = 0; };
      cv.addEventListener('pointerup', up);
      cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', (e) => {
        e.preventDefault();
        const f = e.deltaY < 0 ? G.dungeonData.bigMap.wheel : 1 / G.dungeonData.bigMap.wheel;
        const r = cv.getBoundingClientRect();
        this._zoomAt(f, e.clientX - r.left, e.clientY - r.top);
      }, { passive: false });
      window.addEventListener('resize', () => { if (this.isOpen) this.draw(); });
      window.addEventListener('keydown', (e) => { // wie die anderen Fenster: Zurück (Esc) schließt, Taste der Weltkarte (M) schaltet um
        if (!this.isOpen || G.confirmDialog.isOpen()) return;
        if (G.controls.matches(e, 'back') || (G.controls.matches(e, 'menuWorlds') && !e.repeat && !this._opening)) { // _opening: dasselbe M hat sie gerade geöffnet
          this.close();
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }, true);
    }

    toggle() { if (this.isOpen) this.close(); else this.open(); }

    open() {
      if (this.isOpen || !this.image.canvas || !this.canOpen()) return false;
      this.isOpen = true;
      const T = this.image.map.tile;
      this.cx = this.player.x / T;
      this.cy = this.player.y / T;
      this.root.querySelector('#dungeon-map-title').textContent = G.t('dungeon.map.title');
      this.root.querySelector('#dungeon-map-info').textContent = this.info ? this.info() : '';
      this.root.querySelector('#dungeon-map-hint').textContent = G.t('dungeon.map.hint');
      this.root.querySelector('#dungeon-map-close').title = G.t('common.close');
      const C = G.dungeonData.mapColors;
      this.root.querySelector('#dungeon-map-legend').innerHTML =
        `<span><i class="dmap-dot" style="background:${C.player}"></i>${G.t('dungeon.map.you')}</span><span><i class="dmap-ring" style="border-color:${C.start}"></i>${G.t('dungeon.map.entrance')}</span><span><i style="background:${C[3]}"></i>${G.t('dungeon.map.sealGate')}</span>` +
        `<span><i style="background:${C[2]}"></i>${G.t('dungeon.map.arena')}</span><span><i style="background:${C[5]}"></i>${G.t('dungeon.map.arenaLocked')}</span><span><i style="background:${C.open}"></i>${G.t('dungeon.map.open')}</span><span><i style="background:${C.floor}"></i>${G.t('dungeon.map.room')}</span>`;
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'dungeonMap');
      this._opening = true;
      setTimeout(() => { this._opening = false; }, 0);
      if (this.gamepad) this.gamepad.stickHook = (l, r, dt) => this._pad(l, r, dt);
      this.draw();
      return true;
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.pointers.clear();
      if (this.gamepad && this.gamepad.stickHook) this.gamepad.stickHook = null;
      this.loop.setPaused(false, 'dungeonMap');
    }

    _move(e) {
      const p = this.pointers.get(e.pointerId);
      if (!p) return;
      if (this.pointers.size >= 2) { // zwei Finger: Abstand = Zoom
        p.x = e.clientX; p.y = e.clientY;
        const [a, b] = [...this.pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (this.pinch > 0 && d > 0) {
          const r = this.canvas.getBoundingClientRect();
          this._zoomAt(d / this.pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        }
        this.pinch = d;
        return;
      }
      const s = this._scale();
      this.cx -= (e.clientX - p.x) / s;
      this.cy -= (e.clientY - p.y) / s;
      p.x = e.clientX; p.y = e.clientY;
      this._clamp();
      this.draw();
    }

    // Controller: linker Stick verschiebt, rechter Stick (oben/unten) zoomt; ersetzt im Kartenfenster die Menü-Navigation
    _pad(l, r, dt) {
      if (!this.isOpen) return false;
      let changed = false;
      if (l.mag > 0) {
        const v = G.dungeonData.bigMap.padSpeed * dt / this._scale();
        this.cx += l.x * v; this.cy += l.y * v;
        this._clamp();
        changed = true;
      }
      if (r.mag > 0 && Math.abs(r.y) > 0.2) {
        this._zoomAt(Math.pow(2, -r.y * dt * 2), this.canvas.clientWidth / 2, this.canvas.clientHeight / 2, true);
        changed = true;
      }
      if (changed) this.draw();
      return true;
    }

    _scale() { // Bildpunkte je Kachel
      return this.zoom * Math.max(0.5, Math.min(this.canvas.clientWidth, this.canvas.clientHeight) / this.image.map.size);
    }

    _zoomAt(f, sx, sy, noDraw) {
      const B = G.dungeonData.bigMap, s0 = this._scale();
      const wx = this.cx + (sx - this.canvas.clientWidth / 2) / s0, wy = this.cy + (sy - this.canvas.clientHeight / 2) / s0;
      this.zoom = Math.max(B.minZoom, Math.min(B.maxZoom, this.zoom * f));
      const s1 = this._scale();
      this.cx = wx - (sx - this.canvas.clientWidth / 2) / s1;
      this.cy = wy - (sy - this.canvas.clientHeight / 2) / s1;
      this._clamp();
      if (!noDraw) this.draw();
    }

    _clamp() {
      const S = this.image.map.size;
      this.cx = Math.max(0, Math.min(S, this.cx));
      this.cy = Math.max(0, Math.min(S, this.cy));
    }

    draw() {
      const cv = this.canvas, im = this.image;
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      im.flush();
      const c = this.ctx, s = this._scale(), T = im.map.tile;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = '#060504';
      c.fillRect(0, 0, w, h);
      c.imageSmoothingEnabled = false;
      const ox = w / 2 - this.cx * s, oy = h / 2 - this.cy * s;
      c.drawImage(im.canvas, ox, oy, im.map.size * s, im.map.size * s);
      const C = G.dungeonData.mapColors;
      c.strokeStyle = C.start; // Eingang: hohler Ring (nicht mit Spieler oder Siegeltor verwechselbar)
      c.lineWidth = 2;
      c.beginPath(); c.arc(ox + im.map.start.x / T * s, oy + im.map.start.y / T * s, Math.max(5, s * 1.4), 0, Math.PI * 2); c.stroke();
      c.fillStyle = C.player;
      c.strokeStyle = C.outline;
      c.lineWidth = 2;
      c.beginPath(); c.arc(ox + this.player.x / T * s, oy + this.player.y / T * s, Math.max(4, s * 1.2), 0, Math.PI * 2); c.fill(); c.stroke();
    }
  }

  G.DungeonMapImage = DungeonMapImage;
  G.DungeonMiniMap = DungeonMiniMap;
  G.DungeonMapMenu = DungeonMapMenu;
})();
