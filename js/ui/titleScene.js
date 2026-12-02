// Titelbildschirm, gezeichneter Teil: Hintergrund, Lagerfeuer, Runenpodest, Figur mit echter Ausrüstung, Ausrüstungs-Orbit.
// Reines Zeichnen auf eigenem Canvas (kein DOM pro Frame), läuft nur zwischen start() und stop().
// Effektqualität „Niedrig“ (oder „weniger Bewegung“ im Betriebssystem): stehendes Bild, gezeichnet nur bei Änderungen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const FONT = 'system-ui, "Segoe UI", "Segoe UI Emoji", "Apple Color Emoji", sans-serif';

  const ha = (hex, a) => G.enemyVisuals.hexAlpha(hex, a);

  class TitleScene {
    // stage: Element, in dessen Fläche die Figur steht; quality(): Voreinstellung aus effects.js; mode(): 'low'|'medium'|'high'
    constructor({ canvas, stage, data, quality, mode }) {
      this.canvas = canvas;
      this.stage = stage;
      this.data = data;
      this.quality = quality;
      this.mode = mode;
      this.reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
      this.ctx = canvas.getContext('2d');
      this.running = false;
      this.time = 0;
      this.orbit = 0;       // Drehung des Orbits
      this.highlight = null; // Ausrüstungsplatz unter Maus/Fokus (Orbit hält dann an)
      this.model = null;
      this.spots = G.itemData.slotOrder.map((slot) => ({ slot, x: 0, y: 0, r: 0, depth: 0 }));
      this.order = this.spots.slice(); // nach Tiefe sortiert
      this.embers = [];
      this.company = [];
      this._frame = this._frame.bind(this);
      this._onResize = () => this.resize();
    }

    // model: { classDef, look, inventory, worldId } oder null (freier Platz)
    setModel(model) {
      this.model = model;
      this.company = [];
      const s = model && model.classDef.summons;
      if (s) {
        const ids = s.beast ? [s.beast] : s.souls ? G.summonData.titleServants : [];
        ids.forEach((id, i) => {
          const def = G.summonData.defs[id];
          this.company.push({ x: 0, y: 0, prevX: 0, prevY: 0, side: i % 2 ? 1 : -1, radius: def.radius, anim: i * 1.7, facing: -Math.PI / 2, lunge: 0, visual: def.visual });
        });
      }
      this._background = null;
      this.draw();
    }

    start() {
      if (this.running) return;
      this.running = true;
      window.addEventListener('resize', this._onResize);
      this.resize();
      this._last = performance.now();
      this._raf = requestAnimationFrame(this._frame);
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this._raf);
      window.removeEventListener('resize', this._onResize);
      this._background = null;
    }

    animated() {
      return this.mode() !== 'low' && !this.reduced.matches;
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, G.config.render.maxPixelRatio);
      this.dpr = dpr;
      this.w = this.canvas.clientWidth || window.innerWidth;
      this.h = this.canvas.clientHeight || window.innerHeight;
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this._background = null;
      this.layout();
      this.draw();
    }

    // Lage der Figur aus der freien Fläche zwischen den Menüs (nur bei Größenänderung/neuem Inhalt)
    layout() {
      const c = this.canvas.getBoundingClientRect();
      const s = this.stage.getBoundingClientRect();
      const w = Math.max(200, s.width);
      const h = Math.max(220, s.height);
      this.cx = s.left - c.left + w / 2;
      this.cy = s.top - c.top + h / 2;
      this.size = Math.min(w / 5.6, h / 4.5); // Radius der Figur samt Rand
      this.rx = Math.min(w * 0.42, this.size * 2.7);
      this.ry = Math.min(h * 0.4, this.size * 1.72);
      this._placeOrbit();
    }

    // Feste Lage der (unsichtbaren) Fokus-Knöpfe, in Pixeln relativ zur Bühne
    anchor(index) {
      const a = Math.PI / 2 + (TAU * index) / this.spots.length;
      const s = this.stage.getBoundingClientRect();
      return { x: s.width / 2 + Math.cos(a) * this.rx, y: s.height / 2 + Math.sin(a) * this.ry };
    }

    _placeOrbit() {
      for (let i = 0; i < this.spots.length; i++) {
        const p = this.spots[i];
        const a = Math.PI / 2 + this.orbit + (TAU * i) / this.spots.length;
        p.depth = (Math.sin(a) + 1) / 2; // 0 = hinten, 1 = vorne
        p.x = this.cx + Math.cos(a) * this.rx;
        p.y = this.cy + Math.sin(a) * this.ry;
        p.r = this.size * (0.29 + 0.12 * p.depth);
      }
      this.order.sort((a, b) => a.depth - b.depth);
    }

    // Ausrüstungsplatz an einer Bildschirmstelle (vorderster zuerst) oder null
    slotAt(clientX, clientY) {
      if (!this.model) return null;
      const c = this.canvas.getBoundingClientRect();
      const x = clientX - c.left;
      const y = clientY - c.top;
      for (let i = this.order.length - 1; i >= 0; i--) {
        const p = this.order[i];
        if (Math.hypot(x - p.x, y - p.y) <= p.r + 6) return p.slot;
      }
      return null;
    }

    spot(slot) {
      return this.spots.find((p) => p.slot === slot);
    }

    setHighlight(slot) {
      if (slot === this.highlight) return;
      this.highlight = slot;
      if (!this.animated()) this.draw();
    }

    _frame(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this._last) / 1000);
      this._last = now;
      if (this.animated()) {
        this.time += dt;
        if (!this.highlight) {
          this.orbit = (this.orbit + dt * 0.12) % TAU;
          this._placeOrbit();
        }
        this._updateEmbers(dt);
        this.draw();
      }
      this._raf = requestAnimationFrame(this._frame);
    }

    // ---------- Zeichnen ----------

    draw() {
      if (!this.running || !this.w) return;
      const ctx = this.ctx;
      const scene = this.scene();
      if (!this._background) this._background = this._paintBackground(scene);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this._background, 0, 0);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const colors = this.model ? this.model.classDef.colors : null;
      this._drawFire(ctx);
      this._drawPodium(ctx, colors ? colors.accent : '#c9a27a');
      if (this.model) {
        for (const p of this.order) if (p.depth < 0.5) this._drawSpot(ctx, p);
        this._drawCompany(ctx);
        this._drawHero(ctx);
        for (const p of this.order) if (p.depth >= 0.5) this._drawSpot(ctx, p);
      }
      if (this.animated()) this._drawEmbers(ctx);
    }

    scene() {
      const id = this.model && this.model.worldId;
      return (id && this.data.scenes[id]) || this.data.scenes.default;
    }

    // Unbewegter Hintergrund, einmal gezeichnet
    _paintBackground(scene) {
      const cv = document.createElement('canvas');
      cv.width = this.canvas.width;
      cv.height = this.canvas.height;
      const ctx = cv.getContext('2d');
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const { w, h } = this;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      for (const [at, color] of scene.sky) sky.addColorStop(at, color);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      // feste Pseudo-Zufallswerte: gleiche Sterne bei jeder Größenänderung
      const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
      for (let i = 0; i < scene.stars; i++) {
        ctx.fillStyle = `rgba(255, 232, 205, ${0.15 + 0.5 * rnd(i + 0.3)})`;
        ctx.beginPath();
        ctx.arc(rnd(i) * w, rnd(i + 99) * h * 0.38, 0.6 + rnd(i + 7) * 0.9, 0, TAU);
        ctx.fill();
      }
      const hy = h * scene.horizon;
      const glow = ctx.createRadialGradient(w / 2, hy, 0, w / 2, hy, w * 0.5);
      glow.addColorStop(0, scene.glow);
      glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      scene.hills.forEach((color, k) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 12; x += 12) {
          const u = x / Math.max(w, 900);
          ctx.lineTo(x, hy - h * (0.045 - k * 0.03) - Math.sin(u * 9 + k * 2.4) * h * 0.022 - Math.sin(u * 23 + k) * h * 0.008);
        }
        ctx.lineTo(w, h);
        ctx.fill();
      });
      const ground = ctx.createLinearGradient(0, hy, 0, h);
      ground.addColorStop(0, 'rgba(42, 26, 28, 0.2)');
      ground.addColorStop(0.25, '#21161a');
      ground.addColorStop(1, '#0f0b0e');
      ctx.fillStyle = ground;
      ctx.fillRect(0, hy, w, h - hy);
      return cv;
    }

    _drawFire(ctx) {
      const s = this.size;
      const x = this.cx - this.rx * 0.98;
      const y = this.cy + this.ry + s * 0.42;
      const flick = this.animated() ? 0.5 + 0.28 * Math.sin(this.time * 9) + 0.22 * Math.sin(this.time * 15.7) : 0.5;
      const R = s * (3.3 + 0.2 * flick);
      const light = ctx.createRadialGradient(x, y, 0, x, y, R);
      light.addColorStop(0, `rgba(255, 160, 70, ${0.42 + 0.06 * flick})`);
      light.addColorStop(0.4, 'rgba(255, 110, 50, 0.14)');
      light.addColorStop(1, 'rgba(255, 110, 50, 0)');
      ctx.fillStyle = light;
      ctx.fillRect(x - R, y - R, R * 2, R * 2);
      ctx.lineCap = 'round';
      ctx.lineWidth = s * 0.11;
      for (const [x1, y1, x2, y2, c] of [[-0.36, 0.08, 0.3, -0.04, '#4a2c1c'], [0.36, 0.08, -0.3, -0.04, '#5a3622']]) {
        ctx.strokeStyle = c;
        ctx.beginPath();
        ctx.moveTo(x + x1 * s, y + y1 * s);
        ctx.lineTo(x + x2 * s, y + y2 * s);
        ctx.stroke();
      }
      for (const [k, color] of [[1, '#ff6a24'], [0.68, '#ffa53a'], [0.36, '#ffe9a8']]) {
        const fh = s * 0.72 * k * (0.9 + 0.2 * flick);
        const fw = s * 0.23 * k;
        const sway = this.animated() ? Math.sin(this.time * 5 + k * 4) * s * 0.05 : 0;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y - fh);
        ctx.bezierCurveTo(x + sway + fw * 0.5, y - fh * 0.6, x + fw * 1.4, y - fh * 0.3, x + fw * 0.7, y);
        ctx.quadraticCurveTo(x, y + fw * 0.35, x - fw * 0.7, y);
        ctx.bezierCurveTo(x - fw * 1.4, y - fh * 0.3, x + sway - fw * 0.5, y - fh * 0.6, x, y - fh);
        ctx.fill();
      }
      this.fireX = x;
      this.fireY = y - s * 0.3;
    }

    _drawPodium(ctx, color) {
      const s = this.size;
      const pulse = this.animated() ? 0.5 + 0.5 * Math.sin(this.time * 1.4) : 0.6;
      ctx.save();
      ctx.translate(this.cx, this.cy + s * 0.16);
      ctx.scale(1, 0.78);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'; // Schatten am Boden, darüber der Steinrand
      ctx.beginPath();
      ctx.arc(0, s * 0.3, s * 1.64, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#54403c';
      ctx.beginPath();
      ctx.arc(0, s * 0.18, s * 1.54, 0, TAU);
      ctx.fill();
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.5);
      g.addColorStop(0, '#4a3a3c');
      g.addColorStop(1, '#241b20');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s * 1.5, 0, TAU);
      ctx.fill();
      const inner = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 1.5);
      inner.addColorStop(0, ha(color, 0.28 + 0.12 * pulse));
      inner.addColorStop(1, ha(color, 0.04));
      ctx.fillStyle = inner;
      ctx.fill();
      ctx.strokeStyle = ha(color, 0.55 + 0.35 * pulse);
      ctx.lineWidth = Math.max(1.5, s * 0.035);
      for (const r of [1.5, 1.16]) {
        ctx.beginPath();
        ctx.arc(0, 0, s * r, 0, TAU);
        ctx.stroke();
      }
      // Runen: kurze Striche in drei Formen
      ctx.lineWidth = Math.max(1, s * 0.024);
      const n = 16;
      const u = s * 0.085;
      for (let i = 0; i < n; i++) {
        ctx.save();
        ctx.rotate((TAU * i) / n - (this.animated() ? this.time * 0.05 : 0));
        ctx.translate(0, -s * 1.33);
        ctx.beginPath();
        ctx.moveTo(0, -u);
        ctx.lineTo(0, u);
        if (i % 3 === 0) { ctx.moveTo(0, -u); ctx.lineTo(u, -u * 0.2); ctx.lineTo(0, u * 0.3); }
        else if (i % 3 === 1) { ctx.moveTo(-u * 0.8, -u * 0.4); ctx.lineTo(u * 0.8, u * 0.4); }
        else { ctx.moveTo(0, -u); ctx.lineTo(u * 0.8, 0); ctx.moveTo(0, -u); ctx.lineTo(-u * 0.8, 0); }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawHero(ctx) {
      const { classDef, look } = this.model;
      const r = G.config.player.radius;
      const breathe = this.animated() ? 1 + 0.014 * Math.sin(this.time * 2) : 1;
      const scale = (this.size / (r * 1.75)) * breathe;
      ctx.save();
      ctx.translate(this.cx, this.cy);
      ctx.scale(scale, scale);
      const aim = -Math.PI / 2; // Blick nach oben wie in der Inventar-Vorschau
      // Cache-Auflösung ohne Atmen, sonst entstünde jeden Frame ein neues Cache-Bild
      if (look) G.equipmentLook.draw(ctx, look, classDef, 0, 0, r, aim, aim, -1, { time: this.time, walk: 0, res: (this.size / (r * 1.75)) * this.dpr });
      else G.classVisuals.draw(ctx, classDef, 0, 0, r, aim, aim, -1);
      ctx.restore();
    }

    _drawCompany(ctx) {
      if (!this.company.length) return;
      const r = G.config.player.radius;
      const scale = (this.size / (r * 1.75)) * 0.58;
      for (const c of this.company) {
        const x = this.cx + c.side * this.size * 1.72;
        const y = this.cy + this.size * 0.7;
        c.anim = this.animated() ? this.time * 0.8 + c.side : 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        G.allyAI.render(ctx, c, c.visual, 1, null);
        ctx.restore();
      }
    }

    _drawSpot(ctx, p) {
      const item = this.model.inventory.equippedItem(p.slot);
      const active = this.highlight === p.slot;
      const color = item ? G.itemData.rarities[item.rarity].color : '#cbb8a8';
      ctx.save();
      ctx.globalAlpha = active ? 1 : (item ? 0.62 : 0.3) + 0.36 * p.depth;
      const r = active ? p.r * 1.14 : p.r;
      if (item) {
        ctx.fillStyle = ha(color, 0.22);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 1.22, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#17121a';
      } else ctx.fillStyle = 'rgba(23, 18, 26, 0.4)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fill();
      ctx.lineWidth = item ? Math.max(2.5, r * 0.1) : 1.5;
      ctx.strokeStyle = color;
      ctx.stroke();
      if (item) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `${Math.round(r * 1.02)}px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.icon, p.x, p.y + r * 0.06);
      }
      if (active) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 6, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }

    // ---------- Funken (feste Anzahl, wiederverwendet) ----------

    _updateEmbers(dt) {
      const scene = this.scene();
      const want = Math.round(scene.emberCount * this.quality().density);
      while (this.embers.length < want) this.embers.push({ x: 0, y: 0, vx: 0, vy: 0, life: Math.random() * -5, max: 1, size: 1, color: '' });
      this.embers.length = want;
      for (const e of this.embers) {
        e.life += dt;
        if (e.life < 0) continue;
        if (e.life >= e.max || !e.color) {
          const fire = Math.random() < 0.6;
          e.x = fire ? (this.fireX || 0) + (Math.random() - 0.5) * 24 : this.cx + (Math.random() - 0.5) * this.size * 5;
          e.y = fire ? this.fireY || 0 : this.cy + this.size * (0.6 + Math.random());
          e.vx = (Math.random() - 0.4) * 16;
          e.vy = -22 - Math.random() * 38;
          e.max = 2.5 + Math.random() * 3;
          e.life = 0;
          e.size = 1 + Math.random() * 1.9;
          e.color = !fire && this.model ? this.model.classDef.colors.accent : scene.embers[Math.floor(Math.random() * scene.embers.length)];
        }
        e.x += (e.vx + Math.sin(this.time * 2 + e.max * 9) * 9) * dt;
        e.y += e.vy * dt;
      }
    }

    _drawEmbers(ctx) {
      for (const e of this.embers) {
        if (e.life < 0 || !e.color) continue;
        const a = Math.min(1, e.life * 3) * (1 - e.life / e.max);
        ctx.fillStyle = e.color;
        ctx.globalAlpha = a * 0.25;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * 3, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  G.TitleScene = TitleScene;
})();
