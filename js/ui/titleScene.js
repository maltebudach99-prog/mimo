// Titelbildschirm, gezeichneter Teil: Hintergrund, Lagerfeuer, Runenpodest, Figur mit echter Ausrüstung, Ausrüstungs-Orbit.
// Reines Zeichnen auf eigenem Canvas (kein DOM pro Frame), läuft nur zwischen start() und stop().
// Effektqualität „Niedrig“ (oder „weniger Bewegung“ im Betriebssystem): stehendes Bild, gezeichnet nur bei Änderungen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  // Maße in Vielfachen von this.size
  const PODIUM = { rx: 1.5, ry: 0.4, height: 0.24 };
  const BANNER = { x: 1.68, inner: 1.3, half: 0.36, rise: 2.02, len: 1.2, pole: 0.05 }; // Lage und Umriss in Figurgrößen (Tuch halbe Breite, Höhe der Stange, Tuchlänge)
  const SPIN = { speed: 0.12, ease: 0.35 }; // Drehung des Orbits (rad/s), weiches Anhalten/Anlaufen in Sekunden
  const STONE = { fire: ['#a8694a', '#6d4a42', '#42323a', '#241a22'], cool: ['#6a6488', '#4a4566', '#33304a', '#1c1a2c'] }; // Podest mit / ohne Feuerlicht
  const LAYER = { w: 5.4, alone: 4.2, up: 2.6, down: 1.9 }; // Zwischenbild für Figur und Gefährten (nimmt den Feuerschein an)

  const ha = (hex, a) => G.enemyVisuals.hexAlpha(hex, a);
  const EMPTY_SPOT = '#77738a'; // Rand leerer Ausrüstungsplätze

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
      this.spin = 1;        // 0 = steht (Maus/Fokus auf einem Platz), 1 = volle Drehung; dazwischen weich
      this.highlight = null; // Ausrüstungsplatz unter Maus/Fokus (Orbit hält dann an)
      this.model = null;
      this.spots = G.itemData.slotOrder.map((slot) => ({ slot, x: 0, y: 0, r: 0, depth: 0 }));
      this.order = this.spots.slice(); // nach Tiefe sortiert
      this.embers = [];
      this.company = [];
      this.layer = document.createElement('canvas');
      this.backdrop = new G.TitleBackdrop();
      this.dirty = true;     // Hintergrund neu zeichnen
      this.resolution = 1;   // sinkt auf langsamen Geräten (siehe _watchSpeed)
      this._slow = { frames: 0, time: 0 };
      this._frame = this._frame.bind(this);
      this._onResize = () => this.resize();
    }

    // model: { classDef, look, inventory, worldId, name, bosses } oder null (freier Platz); bosses = Welten mit besiegtem Endboss
    setModel(model) {
      this.model = model;
      if (model) {
        model.initial = Array.from(Array.from((model.name || '').trim() || 'M')[0].toLocaleUpperCase())[0];
        model.trophies = (model.bosses || []).map((id) => 'trophy-' + G.worldData.byId[id].boss).filter(G.icons.has);
      }
      this.company = [];
      const s = model && model.classDef.summons;
      if (s) {
        const ids = s.beast ? [s.beast] : s.souls ? G.summonData.titleServants : [];
        ids.forEach((id, i) => {
          const def = G.summonData.defs[id];
          this.company.push({ x: 0, y: 0, prevX: 0, prevY: 0, side: i % 2 || ids.length === 1 ? 1 : -1, radius: def.radius, anim: i * 1.7, facing: Math.PI / 2, lunge: 0, visual: def.visual });
        });
      }
      if (this.size) this._placeOrbit();
      this.dirty = true;
      this.draw();
    }

    start() {
      if (this.running) return;
      this.running = true;
      window.addEventListener('resize', this._onResize);
      this.resize();
      this._last = performance.now();
      this._slow.frames = this._slow.time = 0;
      this._raf = requestAnimationFrame(this._frame);
    }

    stop() {
      this.running = false;
      cancelAnimationFrame(this._raf);
      window.removeEventListener('resize', this._onResize);
      this.backdrop.release();
      this.dirty = true;
      this.canvas.width = this.canvas.height = 0;
      this.layer.width = this.layer.height = 0; // Speicher freigeben, solange gespielt wird
    }

    animated() {
      return this.mode() !== 'low' && !this.reduced.matches;
    }

    // Die Zeichenfläche liegt im scrollenden Inhalt und reicht mindestens bis unter die Figur: Beim Scrollen (Handy)
    // verschiebt der Browser das fertige Bild, es muss nichts neu gezeichnet werden.
    resize() {
      const root = this.canvas.parentElement;
      const w = root.clientWidth || window.innerWidth;
      const stage = this.stage.getBoundingClientRect();
      const bottom = stage.bottom - root.getBoundingClientRect().top + root.scrollTop;
      const h = Math.max(root.clientHeight || window.innerHeight, w < 900 ? Math.ceil(bottom + 130) : 0);
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, G.config.render.maxPixelRatio) * this.resolution);
      // Handy: Die Adressleiste blendet sich beim Scrollen ein und aus – dafür nicht alles neu zeichnen
      const bar = w < 900 && w === this.w && dpr === this.dpr && h <= this.h && this.h - h < 160 && this.canvas.width > 0;
      if (!bar) {
        this.dpr = dpr;
        this.w = w;
        this.h = h;
        this.canvas.style.height = `${h}px`;
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.dirty = true;
      }
      this.layout();
      this.draw();
    }

    // Läuft das Bild dauerhaft unter etwa 40 Bildern je Sekunde, sinkt die Auflösung stufenweise (Handy bleibt flüssig)
    _watchSpeed(ms) {
      const s = this._slow;
      if (ms > 250) return; // Tab war im Hintergrund
      s.frames++;
      s.time += ms;
      if (s.time < 1500) return;
      const slow = s.time / s.frames > 25;
      s.frames = s.time = 0;
      if (slow && this.dpr > 1) {
        this.resolution *= 0.75;
        this.resize();
      }
    }

    // Lage der Figur aus der freien Fläche zwischen den Menüs (nur bei Größenänderung/neuem Inhalt)
    layout() {
      const c = this.canvas.getBoundingClientRect();
      const s = this.stage.getBoundingClientRect();
      const w = Math.max(200, s.width);
      const h = Math.max(220, s.height);
      const size = Math.min(w / 5.6, h / 4.9); // Radius der Figur samt Rand
      const cy = s.top - c.top + h / 2 - size * 0.37; // unten Platz für die Trophäen
      if (cy !== this.cy) this.dirty = true; // der Horizont richtet sich auf schmalen Bildschirmen nach der Figur
      this.cx = s.left - c.left + w / 2;
      this.cy = cy;
      this.stageTop = s.top - c.top;
      this.stageLeft = s.left - c.left;
      this.stageWidth = w;
      this.size = size;
      this.rx = Math.min(w * 0.42, this.size * 2.7);
      this.ry = Math.min(h * 0.4, this.size * 1.72);
      this.footY = this.cy + this.size * 0.92; // Mitte der Podestfläche, hier stehen die Füße
      this.heroScale = this.size / (G.config.player.radius * 1.95);
      this.heroY = this.footY - this.heroScale * G.config.player.radius * 1.4;
      this.fireX = this.cx - this.rx * 0.98;
      this.fireY = this.cy + this.ry + this.size * 0.4;
      this._placeOrbit();
    }

    // Feste Lage der (unsichtbaren) Fokus-Knöpfe, in Pixeln relativ zur Bühne
    anchor(index) {
      const a = Math.PI / 2 + (TAU * index) / this.spots.length;
      const s = this.stage.getBoundingClientRect();
      return { x: s.width / 2 + Math.cos(a) * this.rx, y: this.cy - this.stageTop + Math.sin(a) * this.ry };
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

    // Banner rechts hinter dem Podest; auf schmalen Bühnen (kleiner Orbit) weiter innen. Der Orbit bleibt immer ≥ 0,98 Figurgrößen
    // außen am Banner vorbei: Dort, wo ein Kreis von hinten (vor dem Banner gezeichnet) nach vorn wechselt, überdeckt ihn nichts.
    _bannerX() {
      return this.cx + Math.max(this.size * BANNER.inner, Math.min(this.size * BANNER.x, this.rx - this.size * 0.98));
    }

    // Liegt die Stelle auf Tuch oder Stange des Banners? (verdeckte hintere Kreise reagieren dort nicht)
    _onBanner(x, y) {
      const s = this.size;
      const bx = this._bannerX();
      const foot = this.footY + s * 0.1;
      const top = foot - s * BANNER.rise;
      const w = s * (BANNER.half + 0.09); // Tuch weht um bis zu 0,09 Figurgrößen zur Seite
      if (x >= bx - w && x <= bx + w && y >= top && y <= top + s * (0.06 + BANNER.len)) return true;
      return x >= bx - s * BANNER.pole && x <= bx + s * BANNER.pole && y >= top - s * 0.08 && y <= foot;
    }

    // Ausrüstungsplatz an einer Bildschirmstelle (vorderster zuerst) oder null
    slotAt(clientX, clientY) {
      if (!this.model) return null;
      const c = this.canvas.getBoundingClientRect();
      const x = clientX - c.left;
      const y = clientY - c.top;
      for (let i = this.order.length - 1; i >= 0; i--) {
        const p = this.order[i];
        if (p.depth < 0.5 && this._onBanner(x, y)) continue; // hinten: vom Banner verdeckt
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
      const dt = Math.max(0, Math.min(0.05, (now - this._last) / 1000)); // rAF-Zeit kann knapp vor _last liegen: nie rückwärts
      const ms = now - this._last;
      this._last = now;
      if (this.animated()) {
        this._watchSpeed(ms);
        this.backdrop.update(dt);
        this.time += dt;
        // Maus/Fokus auf einem Platz: weich anhalten, danach weich wieder anlaufen (Geschwindigkeit glatt, nie ein Sprung)
        const goal = this.highlight ? 0 : 1;
        if (this.spin !== goal) this.spin = goal ? Math.min(1, this.spin + dt / SPIN.ease) : Math.max(0, this.spin - dt / SPIN.ease);
        if (this.spin > 0) {
          const k = this.spin * this.spin * (3 - 2 * this.spin);
          this.orbit = (this.orbit + dt * SPIN.speed * k) % TAU;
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
      if (this.dirty) {
        this.dirty = false;
        this._buildBackdrop(scene);
      }
      this.backdrop.draw(ctx, this.time, this.dpr, this.animated());
      const def = this.model ? this.model.classDef : null;
      const color = def ? this.data.runeColors[def.id] || def.colors.accent : this.data.runeColors.free;
      this.lit = !!scene.fire; // ohne Lagerfeuer kein warmes Feuerlicht auf Figur, Podest und Banner
      this.flick = this.animated() ? 0.5 + 0.28 * Math.sin(this.time * 9) + 0.22 * Math.sin(this.time * 15.7) : 0.5;
      if (this.lit) this._drawFire(ctx);
      // Tiefe über die Reihenfolge: hintere Kreise unter Banner, Podest und Figur, vordere darüber (Wechsel am Orbitrand, dort ist frei)
      if (this.model) for (const p of this.order) if (p.depth < 0.5) this._drawSpot(ctx, p);
      if (this.model) this._drawBanner(ctx);
      this._drawPodium(ctx, color);
      if (scene.candles) this._drawCandles(ctx, scene.candles);
      if (this.model) {
        this._drawFigures(ctx, color);
        this._drawTrophies(ctx);
        for (const p of this.order) if (p.depth >= 0.5) this._drawSpot(ctx, p);
      }
      if (this.animated()) this._drawEmbers(ctx);
    }

    scene() {
      const id = this.model && this.model.worldId;
      return (id && this.data.scenes[id]) || this.data.scenes.default;
    }

    // Hintergrund neu zeichnen: nur bei neuer Größe, Szene, Lage der Figur oder Effektqualität
    _buildBackdrop(scene) {
      const narrow = this.w < 900; // wie in style.css: alles untereinander
      const geo = {
        w: this.w, h: this.h, narrow,
        hy: narrow ? this.cy - this.size * 0.4 : this.h * scene.horizon,
        navBottom: this.stageTop,
      };
      this.canvas.parentElement.style.backgroundColor = scene.ground[1]; // unterhalb des Bildes (Handy)
      this.backdrop.build(scene, geo, this.dpr, this.animated() ? this.quality().density : 0.6);
    }

    // Banner in Klassenfarbe mit dem Anfangsbuchstaben des Spielernamens, rechts hinter dem Podest
    _drawBanner(ctx) {
      const s = this.size;
      const { classDef, initial } = this.model;
      const [cloth, trim, accent] = this.data.bannerColors[classDef.id] || [classDef.colors.body, classDef.colors.trim];
      const x = this._bannerX();
      const foot = this.footY + s * 0.1;
      const top = foot - s * BANNER.rise;
      const w = s * BANNER.half; // halbe Breite
      const len = s * BANNER.len;
      const wind = this.animated() ? Math.sin(this.time * 1.3) : 0.3;
      const sway = s * 0.05 * wind;
      ctx.save();
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(x + s * 0.1, foot, s * 0.3, s * 0.07, 0, 0, TAU);
      ctx.fill();
      const pole = (x1, y1, x2, y2) => {
        for (const [color, k] of [['#150d14', 0.1], ['#7a4c2c', 0.062]]) {
          ctx.strokeStyle = color;
          ctx.lineWidth = s * k;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      };
      pole(x, foot, x, top - s * 0.08);
      // Tuch mit zwei Spitzen
      const y = top + s * 0.06;
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.lineTo(x + w, y);
      ctx.bezierCurveTo(x + w + sway, y + len * 0.4, x + w - sway, y + len * 0.7, x + w + sway * 1.6, y + len);
      ctx.lineTo(x + sway * 1.4, y + len * 0.8);
      ctx.lineTo(x - w + sway * 1.6, y + len);
      ctx.bezierCurveTo(x - w - sway, y + len * 0.7, x - w + sway, y + len * 0.4, x - w, y);
      ctx.closePath();
      ctx.lineWidth = s * 0.1;
      ctx.strokeStyle = '#150d14';
      ctx.stroke();
      ctx.fillStyle = cloth;
      ctx.fill();
      ctx.save();
      ctx.clip();
      const light = ctx.createLinearGradient(x - w, 0, x + w, 0); // Feuerschein von links (sonst kühles Mondlicht), Falte in der Mitte
      light.addColorStop(0, this.lit ? `rgba(255, 190, 110, ${0.3 + 0.08 * this.flick})` : 'rgba(214, 206, 255, 0.16)');
      light.addColorStop(0.45, this.lit ? 'rgba(255, 170, 90, 0.05)' : 'rgba(214, 206, 255, 0.02)');
      light.addColorStop(0.7, 'rgba(14, 4, 18, 0.12)');
      light.addColorStop(1, 'rgba(14, 4, 18, 0.42)');
      ctx.fillStyle = light;
      ctx.fillRect(x - w * 1.4, y, w * 2.8, len * 1.1);
      ctx.strokeStyle = trim;
      ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.82, y);
      ctx.bezierCurveTo(x - w * 0.82 + sway, y + len * 0.4, x - w * 0.82 - sway, y + len * 0.7, x - w * 0.82 + sway * 1.6, y + len * 0.9);
      ctx.lineTo(x + sway * 1.4, y + len * 0.71);
      ctx.lineTo(x + w * 0.82 + sway * 1.6, y + len * 0.9);
      ctx.bezierCurveTo(x + w * 0.82 - sway, y + len * 0.7, x + w * 0.82 + sway, y + len * 0.4, x + w * 0.82, y);
      ctx.stroke();
      ctx.restore();
      ctx.font = `800 ${Math.round(s * 0.5)}px system-ui, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = s * 0.07;
      ctx.strokeStyle = 'rgba(21, 13, 20, 0.75)';
      ctx.strokeText(initial, x + sway * 0.3, y + len * 0.39);
      ctx.fillStyle = trim;
      ctx.fillText(initial, x + sway * 0.3, y + len * 0.39);
      if (accent) { // kleiner Akzent (Krieger, Geistfüchsin): Raute unter dem Buchstaben
        const ax = x + sway * 0.9;
        const ay = y + len * 0.66;
        const r = s * 0.075;
        ctx.beginPath();
        ctx.moveTo(ax, ay - r);
        ctx.lineTo(ax + r, ay);
        ctx.lineTo(ax, ay + r);
        ctx.lineTo(ax - r, ay);
        ctx.closePath();
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.lineWidth = Math.max(1, s * 0.02);
        ctx.strokeStyle = '#150d14';
        ctx.stroke();
      }
      pole(x - w * 1.16, top + s * 0.04, x + w * 1.16, top + s * 0.04);
      for (const [px, py, r] of [[x, top - s * 0.12, 0.085], [x - w * 1.2, top + s * 0.04, 0.06], [x + w * 1.2, top + s * 0.04, 0.06]]) {
        ctx.beginPath();
        ctx.arc(px, py, s * r, 0, TAU);
        ctx.fillStyle = '#e8b23e';
        ctx.fill();
        ctx.lineWidth = Math.max(1, s * 0.018);
        ctx.strokeStyle = '#150d14';
        ctx.stroke();
      }
      ctx.restore();
    }

    // Vor dem Podest: je besiegtem Weltboss eine Trophäe; die Mitte bleibt für das vorderste Ausrüstungssymbol frei
    _drawTrophies(ctx) {
      const list = this.model.trophies;
      const s = this.size;
      const half = Math.ceil(list.length / 2);
      const gap = Math.min(0.47, 1.45 / Math.max(half, 1));
      for (let i = 0; i < list.length; i++) {
        const k = i < half ? half - 1 - i : i - half; // Abstand zur Mitte
        const x = this.cx + (i < half ? -1 : 1) * (0.64 + gap * k) * s;
        const y = this.footY + s * (1.57 - 0.06 * k);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(x + s * 0.05, y + s * 0.26, s * 0.22, s * 0.055, 0, 0, TAU);
        ctx.fill();
        // kleiner Sockel: dunkler Stein, goldene Kante
        ctx.fillStyle = '#2a2050';
        ctx.fillRect(x - s * 0.17, y + s * 0.17, s * 0.34, s * 0.08);
        ctx.fillStyle = '#e8c46a';
        ctx.fillRect(x - s * 0.17, y + s * 0.16, s * 0.34, s * 0.022);
        G.icons.draw(ctx, list[i], x, y, s * 0.54, null, this.dpr);
      }
    }

    _drawCandles(ctx, c) {
      const s = this.size;
      c.spots.forEach(([dx, dy, height], i) => {
        const x = this.cx + dx * s;
        const y = this.footY + dy * s;
        const top = y - height * s;
        const f = this.animated() ? 0.5 + 0.3 * Math.sin(this.time * 7 + i * 2.1) + 0.2 * Math.sin(this.time * 13 + i) : 0.5;
        const R = s * (0.62 + 0.06 * f);
        const g = ctx.createRadialGradient(x, top, 0, x, top, R);
        g.addColorStop(0, ha(c.color, 0.5));
        g.addColorStop(1, ha(c.color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - R, top - R, R * 2, R * 2);
        const b = s * 0.055;
        ctx.fillStyle = '#150d14';
        ctx.fillRect(x - b - 1.5, top - 1.5, b * 2 + 3, height * s + 3);
        ctx.fillStyle = '#d9c8c4';
        ctx.fillRect(x - b, top, b * 2, height * s);
        ctx.fillStyle = 'rgba(40, 16, 50, 0.45)';
        ctx.fillRect(x + b * 0.2, top, b * 0.8, height * s);
        for (const [color, k] of [[c.color, 1], [c.core, 0.5]]) {
          const fh = s * 0.19 * k * (0.85 + 0.3 * f);
          const fw = s * 0.05 * k;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(x, top - fh);
          ctx.quadraticCurveTo(x + fw * 2, top - fh * 0.3, x, top);
          ctx.quadraticCurveTo(x - fw * 2, top - fh * 0.3, x, top - fh);
          ctx.fill();
        }
      });
    }
    _drawFire(ctx) {
      const s = this.size;
      const x = this.fireX;
      const y = this.fireY;
      const flick = this.flick;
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
    }

    // Flaches Steinpodest in Schrägsicht: Schatten am Boden, Sockel, Mantel, Deckfläche mit Runen
    _drawPodium(ctx, color) {
      const s = this.size;
      const pulse = this.animated() ? 0.5 + 0.5 * Math.sin(this.time * 1.4) : 0.6;
      const x = this.cx;
      const y = this.footY;
      const { rx, ry, height } = PODIUM;
      const oval = (dy, k) => {
        ctx.beginPath();
        ctx.ellipse(x, y + dy * s, rx * k * s, ry * k * s, 0, 0, TAU);
      };
      // Zylindermantel von Höhe top bis bottom
      const wall = (top, bottom, k) => {
        ctx.beginPath();
        ctx.ellipse(x, y + top * s, rx * k * s, ry * k * s, 0, Math.PI, 0, true);
        ctx.ellipse(x, y + bottom * s, rx * k * s, ry * k * s, 0, 0, Math.PI);
        ctx.closePath();
      };
      const stone = ctx.createLinearGradient(x - rx * s * 1.1, 0, x + rx * s * 1.1, 0); // zum Feuer hin warm und hell, sonst kühler Stein
      (this.lit ? STONE.fire : STONE.cool).forEach((c, i) => stone.addColorStop([0, 0.3, 0.65, 1][i], c));
      ctx.save();
      // Schatten fällt vom Feuer weg
      const shadow = ctx.createRadialGradient(0, 0, 0.6, 0, 0, 1);
      shadow.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
      shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(x + s * 0.28, y + (height + 0.16) * s);
      ctx.scale(rx * s * 1.42, ry * s * 1.45);
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = Math.max(1.5, s * 0.018);
      ctx.strokeStyle = '#150d14';
      for (const [top, bottom, k] of [[height * 0.62, height + 0.1, 1.12], [0, height * 0.72, 1]]) {
        wall(top, bottom, k);
        ctx.fillStyle = stone;
        ctx.fill();
        ctx.stroke();
        // Fugen
        ctx.beginPath();
        for (let i = 1; i < 12; i++) {
          const a = (Math.PI * (i + (k > 1 ? 0.5 : 0))) / 12;
          const px = x + Math.cos(a) * rx * k * s;
          const py = y + Math.sin(a) * ry * k * s;
          ctx.moveTo(px, py + top * s);
          ctx.lineTo(px, py + bottom * s);
        }
        ctx.globalAlpha = 0.55;
        ctx.stroke();
        ctx.globalAlpha = 1;
        oval(top, k);
        ctx.fillStyle = this.lit ? (k > 1 ? '#4d3a3c' : '#3a2b30') : (k > 1 ? '#3c3858' : '#2c2944');
        ctx.fill();
        ctx.strokeStyle = this.lit ? 'rgba(255, 205, 150, 0.4)' : 'rgba(200, 190, 255, 0.34)'; // Lichtkante
        ctx.stroke();
        ctx.strokeStyle = '#150d14';
      }
      // Deckfläche: Feuerschein von links (nur mit Lagerfeuer), Klassenfarbe aus den Runen
      if (this.lit) {
        oval(0, 1);
        ctx.save();
        ctx.clip();
        const warm = ctx.createRadialGradient(x - rx * s, y + ry * s, 0, x - rx * s, y + ry * s, s * 2.5);
        warm.addColorStop(0, `rgba(255, 160, 80, ${0.5 + 0.14 * this.flick})`);
        warm.addColorStop(1, 'rgba(255, 130, 60, 0)');
        ctx.fillStyle = warm;
        ctx.fill();
        ctx.restore();
      } else if (!this.model) { // freier Platz: Runenschein steigt aus dem leeren Podest
        const up = ctx.createRadialGradient(x, y, s * 0.2, x, y - s * 0.4, s * 1.7);
        up.addColorStop(0, ha(color, 0.46 + 0.14 * pulse));
        up.addColorStop(1, ha(color, 0));
        ctx.fillStyle = up;
        ctx.fillRect(x - s * 1.7, y - s * 2.1, s * 3.4, s * 2.6);
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      const inner = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * rx);
      inner.addColorStop(0, ha(color, 0.3 + 0.1 * pulse));
      inner.addColorStop(1, ha(color, 0.05));
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.arc(0, 0, s * rx, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = ha(color, 0.5 + 0.3 * pulse);
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      for (const r of [1.42, 1.1]) {
        ctx.beginPath();
        ctx.arc(0, 0, s * r, 0, TAU);
        ctx.stroke();
      }
      // Runen: kurze Striche in drei Formen
      ctx.lineWidth = Math.max(1.2, s * 0.028);
      const n = 16;
      const u = s * 0.1;
      for (let i = 0; i < n; i++) {
        ctx.save();
        ctx.rotate((TAU * i) / n - (this.animated() ? this.time * 0.05 : 0));
        ctx.translate(0, -s * 1.26);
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
      ctx.restore();
    }

    // Figur und Gefährten entstehen auf einem Zwischenbild, damit der Feuerschein nur sie trifft (nicht den Hintergrund); ohne Feuer nur die kühle Schattenseite
    _drawFigures(ctx, color) {
      const s = this.size;
      // Gegenlicht in Klassenfarbe: hebt auch dunkle Figuren vom Hintergrund ab
      const back = ctx.createRadialGradient(this.cx, this.heroY, s * 0.2, this.cx, this.heroY, s * 1.6);
      back.addColorStop(0, ha(color, 0.4));
      back.addColorStop(1, ha(color, 0));
      ctx.fillStyle = back;
      ctx.fillRect(this.cx - s * 1.6, this.heroY - s * 1.6, s * 3.2, s * 3.2);
      const wide = this.company.length ? LAYER.w : LAYER.alone;
      const left = this.cx - (wide / 2) * s;
      const top = this.footY - LAYER.up * s;
      const w = wide * s;
      const h = (LAYER.up + LAYER.down) * s;
      const pw = Math.ceil(w * this.dpr);
      const ph = Math.ceil(h * this.dpr);
      if (this.layer.width !== pw || this.layer.height !== ph) {
        this.layer.width = pw;
        this.layer.height = ph;
        this._layerCtx = this.layer.getContext('2d');
      }
      const c = this._layerCtx;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, pw, ph);
      c.setTransform(this.dpr, 0, 0, this.dpr, -left * this.dpr, -top * this.dpr);
      this._drawCompany(c);
      this._drawHero(c);
      c.globalCompositeOperation = 'source-atop';
      if (this.lit) {
        const warm = c.createRadialGradient(this.fireX, this.fireY, s * 0.4, this.fireX, this.fireY, s * 3.7);
        warm.addColorStop(0, `rgba(255, 150, 60, ${0.5 + 0.12 * this.flick})`);
        warm.addColorStop(0.55, `rgba(255, 130, 50, ${0.2 + 0.08 * this.flick})`);
        warm.addColorStop(1, 'rgba(255, 120, 50, 0)');
        c.fillStyle = warm;
        c.fillRect(left, top, w, h);
      }
      const cool = c.createLinearGradient(this.cx, 0, this.cx + s * 1.5, 0); // abgewandte Seite dunkler
      cool.addColorStop(0, 'rgba(18, 8, 30, 0)');
      cool.addColorStop(1, 'rgba(18, 8, 30, 0.24)');
      c.fillStyle = cool;
      c.fillRect(left, top, w, h);
      c.globalCompositeOperation = 'source-over';
      // Schatten der Figur auf dem Podest, vom Feuer weg (ohne Feuer unter der Figur)
      ctx.fillStyle = 'rgba(8, 3, 10, 0.5)';
      ctx.beginPath();
      ctx.ellipse(this.cx + s * (this.lit ? 0.22 : 0.06), this.footY + s * 0.03, s * 0.78, s * 0.19, -0.05, 0, TAU);
      ctx.fill();
      ctx.drawImage(this.layer, left, top, pw / this.dpr, ph / this.dpr);
    }

    _drawHero(ctx) {
      const { classDef, look } = this.model;
      const breathe = this.animated() ? 0.008 * Math.sin(this.time * 2) : 0;
      ctx.save();
      ctx.translate(this.cx, this.footY);
      ctx.scale(this.heroScale * (1 - breathe * 0.5), this.heroScale * (1 + breathe)); // atmet, Füße bleiben stehen
      ctx.translate(0, (this.heroY - this.footY) / this.heroScale);
      const aim = Math.PI / 2; // Blick nach unten zum Spieler
      // Cache-Auflösung ohne Atmen, sonst entstünde jeden Frame ein neues Cache-Bild
      G.equipmentLook.draw(ctx, look, classDef, 0, 0, G.config.player.radius, aim, aim, -1, { time: this.time, walk: 0, res: this.heroScale * this.dpr, detail: true });
      ctx.restore();
    }

    _drawCompany(ctx) {
      if (!this.company.length) return;
      const scale = this.heroScale * 0.78;
      for (const c of this.company) {
        c.anim = this.animated() ? this.time * 0.8 + c.side : 1;
        ctx.save();
        ctx.translate(this.cx + c.side * this.size * 1.36, this.footY - this.size * 0.42);
        ctx.scale(scale, scale);
        G.allyAI.render(ctx, c, c.visual, 1, { noGlow: true, detail: true });
        ctx.restore();
      }
    }

    _drawSpot(ctx, p) {
      const item = this.model.inventory.equippedItem(p.slot);
      const active = this.highlight === p.slot;
      // Rand nur in der Seltenheitsfarbe (Gold nur bei Legendär); leerer Platz grau, ohne Leuchten, mit dem Umriss des Platzes
      const color = item ? G.itemData.rarities[item.rarity].color : EMPTY_SPOT;
      ctx.save();
      ctx.globalAlpha = active ? 1 : (item ? 0.66 : 0.5) + 0.34 * p.depth;
      const r = active ? p.r * 1.14 : p.r;
      if (item) {
        ctx.fillStyle = ha(color, 0.2);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 1.22, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = item ? '#120e30' : 'rgba(18, 14, 48, 0.72)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fill();
      ctx.lineWidth = item ? Math.max(2.5, r * 0.11) : Math.max(1.5, r * 0.06);
      ctx.strokeStyle = color;
      ctx.stroke();
      if (item) {
        G.icons.draw(ctx, item.baseId, p.x, p.y, r * 1.28, item.rarity === 'normal' ? null : color, this.dpr);
      } else {
        ctx.globalAlpha *= 0.6;
        G.icons.draw(ctx, G.itemData.slots[p.slot].symbol, p.x, p.y, r * 1.2, null, this.dpr, 'slot');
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
      const want = Math.round(scene.emberCount * this.quality().density * (this.w < 640 ? 0.6 : 1));
      while (this.embers.length < want) this.embers.push({ x: 0, y: 0, vx: 0, vy: 0, life: Math.random() * -5, max: 1, size: 1, color: '' });
      this.embers.length = want;
      for (const e of this.embers) {
        e.life += dt;
        if (e.life < 0) continue;
        if (e.life >= e.max || !e.color) {
          const fire = Math.random() < 0.6;
          const lit = fire && scene.fire; // ohne Lagerfeuer steigen die Funken in Szenenfarbe vom Podest auf
          e.x = lit ? this.fireX + (Math.random() - 0.5) * 24 : this.cx + (Math.random() - 0.5) * this.size * (fire ? 3.4 : 5);
          e.y = lit ? this.fireY - this.size * 0.3 : this.cy + this.size * (0.6 + Math.random());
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

  TitleScene.SPIN = SPIN; // für die Tests (Drehgeschwindigkeit)
  G.TitleScene = TitleScene;
})();
