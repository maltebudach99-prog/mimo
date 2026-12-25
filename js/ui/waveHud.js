// Wellen-HUD auf dem Canvas: aktuelle Welle (groß), Einblendungen, Boss-Lebensbalken,
// Richtungspfeile zu den letzten Gegnern. Kein DOM im Game Loop.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const BANNER_DURATION = 2.8;
  const BOSS_INTRO_DURATION = 3;
  const LEFT_EDGE = 244; // bis hier reichen Stufe, XP und Glüglü (HUD-Einheiten)
  const BANNER_MARGIN = 10; // Abstand der großen Einblendung zum Rand und zu den Menüknöpfen
  const HALF = 92;       // halbe Breite der Wellenanzeige

  // Text über dem Boss-Lebensbalken: Beiname vorn (0.7 WB0, Beschluss 1 der Welt-Bosse; def.epithet als Getter mit G.t, der alte Name bleibt
  // in den Daten), dazu „Phase n“ bzw. „wütend!“. Nur beim Zeichnen des Balkens (G.t setzt die Platzhalter ein).
  const lbl = { def: null, key: -1, text: '' }; // zuletzt gebauter Text (neu nur bei anderem Boss, Phase oder Wut)
  function bossLabel(f, stepped) {
    const key = f.enraged ? -2 : stepped ? f.phase : -1;
    if (lbl.def === f.def && lbl.key === key) return lbl.text;
    const name = f.def.epithet ? G.t('wave.bossEpithet', { epithet: f.def.epithet, name: f.def.name }) : f.def.name;
    lbl.def = f.def;
    lbl.key = key;
    lbl.text = f.enraged ? G.t('wave.bossEnraged', { name }) : stepped ? G.t('wave.bossPhase', { name, phase: f.phase + 1 }) : name;
    return lbl.text;
  }

  function outlinedText(ctx, text, x, y, fill, strokeWidth) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)'; // 0.7: kräftiger, wie die Textkontur im HUD (über dem gemalten Weltrand lesbar)
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  class WaveHud {
    constructor() {
      this.queue = [];
      this.banner = null;
      this.bossIntro = null; // { name, title, time } – große Namenseinblendung beim Boss-Auftritt
      this.centerX = 0;
      this.top = 0;          // > 0: kein Platz neben den Menüknöpfen → einzeilig darunter
      // Lage der Menüknöpfe nur bei Änderungen messen, nie im Game Loop
      this.buttons = { left: Infinity, bottom: 0 };
      const el = document.querySelector('.hud-buttons');
      if (el) {
        const measure = () => {
          const r = el.getBoundingClientRect();
          this.buttons.left = r.width > 0 ? r.left : Infinity;
          this.buttons.bottom = r.bottom;
        };
        window.addEventListener('resize', measure);
        if (window.ResizeObserver) new ResizeObserver(measure).observe(el);
        measure();
      }
    }

    // Freien Platz zwischen Stufenanzeige und Menüknöpfen suchen: Bildmitte, sonst Mitte der Lücke, sonst darunter
    place(viewW, scale) {
      const right = Math.min(viewW, this.buttons.left / scale - 8);
      this.top = 0;
      this.centerX = viewW / 2;
      if (this.centerX - HALF >= LEFT_EDGE && this.centerX + HALF <= right) return;
      if (right - LEFT_EDGE >= HALF * 2) this.centerX = (LEFT_EDGE + right) / 2;
      else {
        this.top = this.buttons.bottom / scale + 4;
        this.centerX = (LEFT_EDGE + viewW) / 2;
      }
    }

    // Boss-Auftritt: Name fährt mit Balken von den Seiten ein (unabhängig von den Bannern)
    showBossIntro(name, title) {
      this.bossIntro = { name, title: title || '', time: 0 };
    }

    showBanner(title, subtitle, color) {
      const b = { title, subtitle: subtitle || '', color: color || '#ffffff', time: 0 };
      if (this.banner) this.queue.push(b);
      else this.banner = b;
    }

    clearBanners() {
      this.queue.length = 0;
      this.banner = null;
      this.bossIntro = null;
    }

    update(dt) {
      if (this.bossIntro) {
        this.bossIntro.time += dt;
        if (this.bossIntro.time >= BOSS_INTRO_DURATION) this.bossIntro = null;
      }
      if (!this.banner) return;
      this.banner.time += dt;
      if (this.banner.time >= BANNER_DURATION) this.banner = this.queue.shift() || null;
    }

    render(ctx, viewW, viewH, waves, enemySystem, camera, worldName, scale) {
      this._scale = scale || 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const cx = this.centerX || viewW / 2;
      const compact = this.top > 0;
      if (worldName && !compact) {
        ctx.font = 'bold 12px system-ui, sans-serif';
        outlinedText(ctx, worldName.toUpperCase(), cx, 13, '#c9d1d9', 3);
      }

      // Aktuelle Welle (oben Mitte, groß; ohne Platz kleiner unter den Menüknöpfen); im Turm die Ebene (worldName = Bereich)
      const floor = waves.mode === 'floor';
      const boss = waves.isBossNow();
      ctx.font = compact ? 'bold 22px system-ui, sans-serif' : 'bold 34px system-ui, sans-serif';
      const heading = floor ? G.t('tower.floorTitle', { floor: waves.floor }) : G.t('wave.title', { wave: waves.wave });
      outlinedText(ctx, heading, cx, compact ? this.top + 18 : 46, boss ? '#ff7a5a' : floor ? '#d8c8ff' : '#ffffff', compact ? 4 : 5);
      ctx.font = '14px system-ui, sans-serif';
      let info = '';
      if (waves.state === 'countdown') info = G.t('wave.countdown', { seconds: Math.ceil(waves.countdown) });
      else if (waves.state === 'active') info = G.t('wave.remaining', { count: waves.remainingEnemies() });
      else if (floor && waves.state === 'idle' && !waves.idleLost) info = G.t('tower.hudIdle');
      if (info) outlinedText(ctx, info, cx, compact ? this.top + 35 : 66, '#c9d1d9', 3);

      // Großer Lebensbalken für Boss / Mini-Boss
      const f = enemySystem.featured;
      if (f && f.alive) {
        const isBoss = f.def.category === 'boss';
        const w = Math.min(isBoss ? 620 : 420, viewW - (viewW < 700 ? 160 : 40)); // schmal: Platz für die Buttons rechts
        const h = isBoss ? 20 : 14;
        const x = (viewW - w) / 2;
        const y = compact ? this.top + 60 : 92;
        ctx.font = `bold ${isBoss ? 18 : 15}px system-ui, sans-serif`;
        const phases = G.enemyAI.phases(f.def);
        const stepped = f.phase > 0 && !f.enraged; // Phasen (seit 0.4); Wut zeigt weiter „wütend“
        const label = bossLabel(f, stepped);
        outlinedText(ctx, label, viewW / 2, y - 6, isBoss ? '#ffb07a' : '#ffd23f', 4);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
        ctx.fillStyle = '#3a1010';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = f.enraged || (stepped && f.phase >= 2) ? '#ff3b3b' : stepped ? '#ff6a2a' : isBoss ? '#d6452f' : '#e0a030';
        ctx.fillRect(x, y, (w * f.hp) / f.maxHp, h);
        if (f.invulnTime > 0) { // Phasenwechsel: Balken schimmert, solange er unverwundbar ist
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.fillRect(x, y, (w * f.hp) / f.maxHp, h);
        }
        // Alle Schwellen (Wut oder Phasen): kommende hell und mit Spitze, erreichte schwach
        if (phases) {
          for (let k = 0; k < phases.length; k++) {
            const mx = Math.round(x + w * phases[k].threshold);
            const reached = k < f.phase;
            ctx.fillStyle = reached ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.85)';
            ctx.fillRect(mx - 1, y - (reached ? 0 : 3), 2, h + (reached ? 0 : 6));
            if (f.bk && f.bk.markFlash > 0 && k === f.phase - 1) { // eigene Turm-Bosse (Phasenauftritt): erreichte Marke blitzt
              ctx.globalAlpha = Math.min(1, f.bk.markFlash) * (0.6 + 0.4 * Math.sin(f.bk.markFlash * 18));
              ctx.fillStyle = '#f4d0e4';
              ctx.fillRect(mx - 3, y - 6, 6, h + 12);
              ctx.globalAlpha = 1;
            }
          }
        }
        // Phasenschutz hält (0.7 WB8, art-director): Streifen am Ende der Füllung, Siegel (Raute mit Loch) auf der gedeckelten Marke
        // (letzte Phase: linkes Ende), darunter „Geschützt“ – stahlgrau, klar anders als Auftritt-Schimmer (weiß) und Fenster (kühlweiß)
        let numX = viewW / 2;
        if (f.bk && f.bk.guarded && f.hpGuard > 0) {
          const gx = Math.round(x + (w * Math.min(f.hp, f.hpGuard)) / f.maxHp), s = Math.round(h * 0.4) + 1, sy = y + h / 2;
          ctx.fillStyle = 'rgba(200, 210, 222, 0.45)';
          for (let sx = gx - 18; sx < gx - 2; sx += 6) if (sx >= x) ctx.fillRect(sx, y, 3, h);
          ctx.beginPath();
          ctx.moveTo(gx, sy - s); ctx.lineTo(gx + s, sy); ctx.lineTo(gx, sy + s); ctx.lineTo(gx - s, sy); ctx.closePath();
          ctx.fillStyle = '#5b6878'; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = '#0a0c18'; ctx.stroke();
          ctx.lineWidth = 1; ctx.strokeStyle = '#e8f0ff'; ctx.stroke(); // heller Rand: lesbar auch auf rotem Füllton
          ctx.fillStyle = '#0a0c18'; ctx.fillRect(gx - 2, sy - 2, 4, 4);
          ctx.font = 'bold 13px system-ui, sans-serif';
          outlinedText(ctx, viewW < 700 ? G.t('boss.guardedShort') : G.t('boss.guarded'), viewW / 2, y + h + 17, '#b8c4d2', 4); // schmal kurz (0.7 WB9)
          ctx.font = '12px system-ui, sans-serif';
          const half = ctx.measureText(`${Math.ceil(f.hp)} / ${f.maxHp}`).width / 2 + s + 6; // Lebenszahl weicht der Raute aus
          if (Math.abs(gx - numX) < half) numX = gx > numX ? gx - half : gx + half;
        }
        ctx.font = '12px system-ui, sans-serif';
        ctx.textBaseline = 'middle';
        outlinedText(ctx, `${Math.ceil(f.hp)} / ${f.maxHp}`, numX, y + h / 2 + 1, '#ffffff', 3);
        ctx.textBaseline = 'alphabetic';
        // Debuff-Pegel des Bosses (T4 B1, N9: Versteinerung/Kälte) – schmaler Balken unter dem Lebensbalken, nur solange aktiv
        const g = G.bossKit && G.bossKit.boss === f ? G.bossKit.gauge : null;
        if (g && g.on && g.def) {
          const gw = Math.min(220, w * 0.4), gx = (viewW - gw) / 2, gy = y + h + 8;
          const col = g.def.look === 'stone' ? '#9aa8b8' : '#cfe6f5';
          ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
          ctx.fillRect(gx - 2, gy - 2, gw + 4, 10);
          ctx.fillStyle = '#1a2230';
          ctx.fillRect(gx, gy, gw, 6);
          ctx.fillStyle = col;
          ctx.fillRect(gx, gy, gw * g.v, 6);
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textBaseline = 'middle';
          outlinedText(ctx, g.def.label, gx - 8 - ctx.measureText(g.def.label).width / 2, gy + 3, col, 3);
          ctx.textBaseline = 'alphabetic';
        }
      }

      // Pfeile zu den letzten Gegnern außerhalb des Bildschirms
      if (waves.state === 'active' && waves.allSpawned() && enemySystem.aliveCount() <= waves.markAt()) {
        this._renderIndicators(ctx, viewW, viewH, enemySystem, camera, floor); // Turm: zusätzlich Ring um sichtbare Restgegner
      }

      // Boss-Auftritt: dunkle Balken oben/unten, Name groß in der unteren Bildhälfte
      const bi = this.bossIntro;
      if (bi) {
        const t = bi.time;
        const inK = Math.min(1, t / 0.4);
        const outK = Math.min(1, (BOSS_INTRO_DURATION - t) / 0.5);
        const k = Math.max(0, Math.min(inK, outK));
        const ease = 1 - (1 - k) * (1 - k);
        const barH = 46 * ease;
        ctx.fillStyle = `rgba(0, 0, 0, ${0.55 * k})`;
        ctx.fillRect(0, 0, viewW, barH);
        ctx.fillRect(0, viewH - barH, viewW, barH);
        ctx.save();
        ctx.globalAlpha = k;
        const slide = (1 - ease) * 120;
        ctx.font = 'bold 44px system-ui, sans-serif';
        outlinedText(ctx, bi.name, viewW / 2 - slide, viewH * 0.68, '#ff7a5a', 7);
        ctx.fillStyle = `rgba(255, 122, 90, ${0.8 * k})`;
        const lw = Math.min(360, viewW * 0.5) * ease;
        ctx.fillRect(viewW / 2 - lw / 2 + slide, viewH * 0.68 + 12, lw, 3);
        if (bi.title) {
          ctx.font = 'bold 18px system-ui, sans-serif';
          outlinedText(ctx, bi.title, viewW / 2 + slide, viewH * 0.68 + 38, '#ffffff', 4);
        }
        ctx.restore();
      }

      // Einblendung (Mitte)
      const b = this.banner;
      if (b) {
        const t = b.time;
        const alpha = Math.min(1, t / 0.3, (BANNER_DURATION - t) / 0.6);
        const scale = 1 + Math.max(0, 0.3 - t) * 1.2;
        const y = viewH * 0.36;
        // Reichen die Menüknöpfe bis zur Einblendung (Handy hochkant), bleibt sie links davon; zu lange Texte werden kleiner
        const s = this._scale;
        const right = this.buttons.bottom / s > y - 70 ? Math.min(viewW, this.buttons.left / s) : viewW;
        const room = right - 2 * BANNER_MARGIN;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(right / 2, y);
        ctx.font = 'bold 64px system-ui, sans-serif';
        if (b.titleW === undefined) b.titleW = ctx.measureText(b.title).width + 8;
        const ts = Math.min(scale, room / b.titleW);
        ctx.save();
        ctx.scale(ts, ts);
        outlinedText(ctx, b.title, 0, 0, b.color, 8);
        ctx.restore();
        if (b.subtitle) {
          ctx.font = 'bold 24px system-ui, sans-serif';
          if (b.subtitleW === undefined) b.subtitleW = ctx.measureText(b.subtitle).width + 5;
          const ss = Math.min(scale, room / b.subtitleW);
          ctx.translate(0, 40 * scale);
          ctx.scale(ss, ss);
          outlinedText(ctx, b.subtitle, 0, 0, '#ffffff', 5);
        }
        ctx.restore();
      }
    }

    _renderIndicators(ctx, viewW, viewH, enemySystem, camera, ring) {
      const list = enemySystem.enemies;
      const cx = viewW / 2;
      const cy = viewH / 2;
      const margin = 28;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive) continue;
        const sx = (e.x - camera.renderX) / this._scale; // HUD kann verkleinert sein
        const sy = (e.y - camera.renderY) / this._scale;
        if (sx >= 0 && sx <= viewW && sy >= 0 && sy <= viewH) {
          if (ring) {
            ctx.strokeStyle = '#b48cff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, sy, e.radius / this._scale + 8, 0, Math.PI * 2);
            ctx.stroke();
          }
          continue;
        }
        const ang = Math.atan2(sy - cy, sx - cx);
        // Schnittpunkt mit dem Bildschirmrand
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        const tx = dx !== 0 ? (cx - margin) / Math.abs(dx) : Infinity;
        const ty = dy !== 0 ? (cy - margin) / Math.abs(dy) : Infinity;
        const d = Math.min(tx, ty);
        ctx.save();
        ctx.translate(cx + dx * d, cy + dy * d);
        ctx.rotate(ang);
        ctx.fillStyle = e.def.category === 'boss' || e.def.category === 'miniboss' ? '#ff7a3a' : '#ff4a4a';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-8, -9);
        ctx.lineTo(-8, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  WaveHud.bossLabel = bossLabel; // für Tests (Beiname vorn)
  G.WaveHud = WaveHud;
})();
