// Wetter- und Partikeleffekte der Arenen (Blätter, Glühwürmchen, Glut, Asche, Schnee, Nebel,
// Schimmer, Funkeln, Kosmos). Partikel liegen in Bildschirmkoordinaten, verschieben sich mit der
// Kamera (Parallaxe) und werden am Rand umgebrochen. Gepoolt, keine Allokation pro Frame.
// Arten mit under: true (Wolkenschatten des Sturmgipfels, 0.7 WB1) zeichnet renderUnder() unter Figuren und Warnungen
// (Steckbrief: Wolken nie über Gegnern oder Warnungen), alle anderen render() über der Szene.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // Verhalten je Art: Geschwindigkeit (vx, vy), Größe, Parallaxe
  const KINDS = {
    leaf: { vx: [20, 50], vy: [25, 55], size: [3, 6], parallax: 0.9, colors: ['#5f9e3a', '#8bbf4a', '#c98a2a', '#a6c95a'] },
    firefly: { vx: [-12, 12], vy: [-12, 12], size: [1.5, 3], parallax: 0.7, colors: ['#e8ff7a', '#c9ff6a'] },
    ember: { vx: [-15, 15], vy: [-70, -35], size: [1.5, 3.5], parallax: 0.8, colors: ['#ff7a1a', '#ffb020', '#ff4a1a'] },
    ash: { vx: [-10, 10], vy: [12, 28], size: [1.5, 3], parallax: 0.6, colors: ['#7a6e68', '#5a504c'] },
    spark: { vx: [-14, 14], vy: [-55, -22], size: [1, 2.5], parallax: 0.8, colors: ['#e8b4d4'] }, // Turm-Raum: Farben aus den Raum-Daten
    snow: { vx: [-25, 5], vy: [35, 80], size: [1.5, 4], parallax: 0.85, colors: ['#ffffff', '#e8f4ff'] },
    fog: { vx: [8, 22], vy: [-3, 3], size: [120, 220], parallax: 0.4, colors: ['rgba(60, 20, 90, 0.12)', 'rgba(20, 10, 40, 0.14)'] },
    mote: { vx: [-8, 8], vy: [-20, -6], size: [1.5, 3], parallax: 0.7, colors: ['#b98bff', '#7a4dff'] },
    sparkle: { vx: [-4, 4], vy: [-6, 2], size: [2, 4.5], parallax: 0.75, colors: ['#ffffff', '#9fe0ff', '#c79bff'] },
    stormCloud: { vx: [30, 60], vy: [-4, 4], size: [130, 230], parallax: 0.4, under: true, colors: ['rgba(60, 72, 110, 0.1)', 'rgba(20, 26, 46, 0.13)'] },
    wind: { vx: [380, 620], vy: [-14, 14], size: [26, 60], parallax: 0.8, colors: ['#dfe9f7', '#b9cde6'] },
    // Sternenstaub der MIMO-Dimension (0.7 WO2): klein, matt, langsam, ohne Funkeln – nicht wie Geschosse oder Beute-Funken
    cosmic: { vx: [-6, 6], vy: [-6, 6], size: [1, 1.5], parallax: 0.6, colors: ['#6a78a8', '#4f7f95', '#7a6c9a'] },
    feather: { vx: [-6, 6], vy: [10, 20], size: [4, 7], parallax: 0.75, colors: ['#dce8ff'] }, // Turm B8 (T2 Teil 4a): sinkt langsam, pendelt
  };

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  class WeatherSystem {
    constructor() {
      this.pool = new G.Pool(() => ({ kind: '', x: 0, y: 0, vx: 0, vy: 0, size: 0, phase: 0, color: '', av: 0 }), 64, 256);
      this.avoidX = -1e6; // Spieler in Bildschirmkoordinaten (setAvoid je Bild): Teilchen mit av > 0 weichen aus
      this.avoidY = -1e6;
      this.effects = [];
      this.time = 0;
      this.lastCamX = null;
      this.lastCamY = null;
      this.viewW = 1;
      this.viewH = 1;
      this.tint = null;
      this.tintGround = false; // theme.tintGround: Farbschleier nur über dem Boden (unter Figuren und Warnungen, 0.7 Nachbesserung Schattenreich)
      this.vignette = 0;
      this._vignetteGrad = null;
      this._vignetteKey = '';
    }

    // Wetter einer Arena setzen (theme.weather: [{ kind, count }])
    // Effektqualität: Anteil der Wetterteilchen (0..1)
    setDensity(d) {
      if (this.density === d) return;
      this.density = d;
      if (this._theme !== undefined) this.setTheme(this._theme, this.viewW, this.viewH);
    }

    setTheme(theme, viewW, viewH) {
      this._theme = theme;
      if (this.density === undefined) this.density = 1;
      this.pool.releaseAll();
      this.viewW = viewW || this.viewW;
      this.viewH = viewH || this.viewH;
      this.effects = theme ? theme.weather : [];
      this.tint = theme ? theme.tint : null;
      this.tintGround = !!(theme && theme.tintGround);
      this.vignette = theme ? theme.vignette || 0 : 0;
      this._vignetteKey = '';
      for (const e of this.effects) {
        const n = Math.max(1, Math.round(e.count * this.density));
        for (let i = 0; i < n; i++) this._spawn(e.kind, true, e.colors, e.avoid);
      }
      this.lastCamX = null;
    }

    // colors: Farbvorlage aus den Daten (Turm-Räume), sonst die der Art; avoid: Ausweich-Abstand zum Spieler (px, 0 = aus)
    _spawn(kind, anywhere, colors, avoid) {
      const p = this.pool.acquire();
      if (!p) return;
      const k = KINDS[kind];
      p.kind = kind;
      p.vx = rand(k.vx[0], k.vx[1]);
      p.vy = rand(k.vy[0], k.vy[1]);
      p.size = rand(k.size[0], k.size[1]);
      p.phase = Math.random() * TAU;
      const cs = colors || k.colors;
      p.color = cs ? cs[Math.floor(Math.random() * cs.length)] : '';
      p.av = avoid || 0;
      p.x = Math.random() * this.viewW;
      p.y = anywhere ? Math.random() * this.viewH : (p.vy >= 0 ? -10 : this.viewH + 10);
    }

    // Spielerposition in Bildschirmkoordinaten (nur Zahlen, je Bild aus main.js)
    setAvoid(x, y) {
      this.avoidX = x;
      this.avoidY = y;
    }

    resize(viewW, viewH) {
      this.viewW = viewW;
      this.viewH = viewH;
      this._vignetteKey = '';
    }

    update(dt, camX, camY) {
      this.time += dt;
      let dx = 0;
      let dy = 0;
      if (this.lastCamX !== null) {
        dx = camX - this.lastCamX;
        dy = camY - this.lastCamY;
        if (Math.abs(dx) > 400 || Math.abs(dy) > 400) dx = dy = 0; // Kamerasprung (Laden/Teleport)
      }
      this.lastCamX = camX;
      this.lastCamY = camY;
      const W = this.viewW;
      const H = this.viewH;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const k = KINDS[p.kind];
        p.phase += dt;
        let vx = p.vx;
        if (p.kind === 'leaf' || p.kind === 'snow' || p.kind === 'feather') vx += Math.sin(p.phase * 2) * 15;
        if (p.kind === 'firefly') {
          p.vx += (Math.random() - 0.5) * 30 * dt;
          p.vy += (Math.random() - 0.5) * 30 * dt;
        }
        p.x += vx * dt - dx * k.parallax;
        p.y += p.vy * dt - dy * k.parallax;
        if (p.av > 0) { // Asche/Funken weichen dem Spieler aus (je näher, desto stärker)
          const ax = p.x - this.avoidX, ay = p.y - this.avoidY, d2 = ax * ax + ay * ay;
          if (d2 < p.av * p.av) {
            const d = Math.sqrt(d2) || 1, push = (1 - d / p.av) * 180 * dt;
            p.x += (ax / d) * push;
            p.y += (ay / d) * push;
          }
        }
        const m = k.size[1] > 12 ? p.size : 12; // große Teilchen (Nebel, Wolken, Windstreifen) ganz aus dem Bild laufen lassen
        if (p.x < -m) p.x += W + 2 * m;
        else if (p.x > W + m) p.x -= W + 2 * m;
        if (p.y < -m) p.y += H + 2 * m;
        else if (p.y > H + m) p.y -= H + 2 * m;
      }
    }

    // In Bildschirmkoordinaten nach der Welt zeichnen
    // Wolkenschatten (under) auf dem Boden: im Welt-Koordinatensystem gezeichnet (camX/camY = Kamera), gleiche Bildschirmlage wie bisher
    renderUnder(ctx, camX, camY) {
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        if (!KINDS[p.kind] || !KINDS[p.kind].under) continue;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x + camX, p.y + camY, p.size, 0, TAU);
        ctx.fill();
      }
    }

    // Farbschleier nur über dem Boden (theme.tintGround): nach Boden und Boss-Arena, vor Licht, Beute, Warnungen und Figuren (Weltkoordinaten)
    renderGroundTint(ctx, camX, camY) {
      if (!this.tint || !this.tintGround) return;
      ctx.fillStyle = this.tint;
      ctx.fillRect(camX - 40, camY - 40, this.viewW + 80, this.viewH + 80); // Rand für das Bildschirmwackeln
    }

    render(ctx) {
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        if (KINDS[p.kind] && KINDS[p.kind].under) continue; // renderUnder
        switch (p.kind) {
          case 'leaf':
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.phase * 2);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
            break;
          case 'firefly':
          case 'mote': {
            const a = 0.35 + 0.65 * Math.abs(Math.sin(p.phase * 2.5));
            ctx.globalAlpha = a * 0.35;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 3.5, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = a;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 1;
            break;
          }
          case 'spark': // Funke: kleiner Punkt, Deckkraft ≤ 0,6, kein Puls (Stilblatt: nie heller als eine Warnung)
            ctx.globalAlpha = 0.6;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
            ctx.globalAlpha = 1;
            break;
          case 'ember':
            ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(p.phase * 4));
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
            ctx.globalAlpha = 1;
            break;
          case 'wind': // dünner Windstreifen in Flugrichtung
            ctx.globalAlpha = 0.16 + 0.12 * Math.sin(p.phase * 3);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size, p.y, p.size * 2, 1.3);
            ctx.globalAlpha = 1;
            break;
          case 'fog':
          case 'stormCloud':
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, TAU);
            ctx.fill();
            break;
          case 'sparkle': {
            const a = Math.max(0, Math.sin(p.phase * 1.7));
            if (a < 0.05) break;
            ctx.globalAlpha = a;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - 0.5, p.size, 1);
            ctx.fillRect(p.x - 0.5, p.y - p.size / 2, 1, p.size);
            ctx.globalAlpha = 1;
            break;
          }
          case 'feather': // Feder (B8): schmale Ellipse, Deckkraft 0,45, neigt sich beim Pendeln
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(0.5 * Math.sin(p.phase * 2));
            ctx.globalAlpha = 0.45;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.3, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
            break;
          case 'cosmic':
            ctx.globalAlpha = 0.4;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 1;
            break;
          default: // ash, snow
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, TAU);
            ctx.fill();
        }
      }

      // Farbschleier und Vignette der Arena
      if (this.tint && !this.tintGround) {
        ctx.fillStyle = this.tint;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }
      if (this.vignette > 0) {
        const key = `${this.viewW}x${this.viewH}:${this.vignette}`;
        if (key !== this._vignetteKey) {
          const r = Math.hypot(this.viewW, this.viewH) / 2;
          const g = ctx.createRadialGradient(this.viewW / 2, this.viewH / 2, r * 0.45, this.viewW / 2, this.viewH / 2, r);
          g.addColorStop(0, 'rgba(0, 0, 0, 0)');
          g.addColorStop(1, `rgba(0, 0, 0, ${this.vignette})`);
          this._vignetteGrad = g;
          this._vignetteKey = key;
        }
        ctx.fillStyle = this._vignetteGrad;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }
    }
  }

  G.WeatherSystem = WeatherSystem;
  G.weatherKinds = KINDS;
})();
