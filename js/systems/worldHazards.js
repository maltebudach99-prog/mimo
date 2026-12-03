// Gefahren der Umgebung (Windböen, Blitzeinschläge) – unabhängig von Welten und Wellen, damit Turm und Dungeons sie später
// mit eigenen Daten nutzen können. Daten: Feld "hazards" an der Welt (js/data/worlds.js), verdrahtet in main.js.
//
//   begin(daten, { level, damageMult, boss })  startet die Automatik (level = Welle/Etage; unter fromWave und bei boss, auch Mini-Boss: aus)
//   stop()                                     beendet alles sofort (Wellenende, Niederlage, Weltwechsel, Laden)
//   gust(daten, winkel) / strike(x, y, daten, damageMult)   einzeln auslösen, auch ohne Automatik
//   volley(x, y, anzahl, daten, damageMult)    Gruppe um einen Punkt, immer mit freiem Weg dazwischen
//   strikeLine(x, y, winkel, daten, damageMult) Reihe aus daten.count Kreisen; die Mittellinie ist lückenlos, jeder Punkt wird
//                                              nur einmal getroffen
//   discharge(x, y, radius, kette, damageMult) Entladung, die auf die nächsten Gegner überspringt
//   Die letzten vier nutzt auch die Gegner-KI (Aktionen groundStrike, strikeLine, explode mit chain).
//
// daten: { fromWave, fullWave, heavy, gust, strikes }
//   interval [a, b]   Pause in Sekunden bei fromWave (a) bis fullWave (b), ±20 % Zufall
//   heavy             Anteil der Wirkung je Gegnerkategorie (Schub und Blitzschaden), sonst 1
//   gust              windup, duration, playerShare (Schub als Anteil des Lauftempos), enemySpeed (Pixel je Sekunde)
//   strikes           windup, count [a, b], radius, spread (Umkreis um den Spieler), gap (freier Weg zwischen zwei Kreisen),
//                     damage (Spieler/Verbündete, × damageMult), enemyShare (Anteil des max. Lebens der Gegner)
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const BOLT_TIME = 0.32;
  const BOLT_POINTS = 9;
  const BOLT_HEIGHT = 330; // kurz genug, dass der Blitz klar zu seinem Kreis gehört
  const EDGE = 600; // so nah am Kartenrand weht der Wind nie zum Rand hin
  const STREAKS = 46;
  const HIT_EDGE = 0.5;       // Anteil des Spielerradius, der bei Einschlägen zählt (wie bei allen Bodenangriffen)
  const ENEMY_STRIKE_CAP = 36; // so viele Warnkreise gleichzeitig, dann warten Gegner mit neuen Blitzen

  const lerp = (r, k) => r[0] + (r[1] - r[0]) * k;
  const jitter = () => 0.8 + Math.random() * 0.4;
  const rnd = (n) => { const v = Math.sin(n * 91.7 + 1.3) * 43758.5453; return v - Math.floor(v); };

  class WorldHazards {
    constructor({ world, player, enemySystem }) {
      this.world = world;
      this.player = player;
      this.enemySystem = enemySystem;
      this.particles = null; // optional, nur Anzeige
      this.audio = null;
      this.camera = null;
      this.density = 1;      // Anteil der Windstreifen (Effektqualität)
      this.onGust = null;    // () => {} Beginn der Vorwarnung
      this.strikes = new G.Pool(() => ({ x: 0, y: 0, radius: 0, delay: 0, time: 0, damage: 0, share: 0, heavy: null, linked: false, linkX: 0, linkY: 0, arc: false, silent: false }), 8, 96);
      this.bolts = new G.Pool(() => ({ x: 0, y: 0, fromX: 0, fromY: 0, radius: 0, time: 0, bend: new Float32Array(BOLT_POINTS) }), 8, 96);
      this.wind = { active: false, time: 0, data: null, heavy: null, dx: 1, dy: 0, angle: 0 };
      this.cfg = null;
      this.time = 0;
    }

    begin(cfg, { level, damageMult, boss }) {
      this.stop();
      if (!cfg || boss || level < cfg.fromWave) return;
      this.cfg = cfg;
      this.ramp = Math.min(1, (level - cfg.fromWave) / Math.max(1, cfg.fullWave - cfg.fromWave));
      this.damageMult = damageMult;
      // Erste Gefahr nicht gleich zum Start
      this.gustTimer = cfg.gust ? lerp(cfg.gust.interval, this.ramp) * 0.6 * jitter() : Infinity;
      this.strikeTimer = cfg.strikes ? lerp(cfg.strikes.interval, this.ramp) * 0.6 * jitter() : Infinity;
    }

    stop() {
      this.cfg = null;
      this.wind.active = false;
      this.strikes.releaseAll();
      this.bolts.releaseAll();
    }

    // ---------- Auslösen ----------

    gust(data, angle, heavy) {
      const w = this.wind;
      const p = this.player;
      w.dx = Math.cos(angle);
      w.dy = Math.sin(angle);
      // Nie in eine nahe Kartenkante drücken
      if (p.x < EDGE) w.dx = Math.abs(w.dx);
      else if (p.x > this.world.width - EDGE) w.dx = -Math.abs(w.dx);
      if (p.y < EDGE) w.dy = Math.abs(w.dy);
      else if (p.y > this.world.height - EDGE) w.dy = -Math.abs(w.dy);
      w.angle = Math.atan2(w.dy, w.dx);
      w.data = data;
      w.heavy = heavy || null;
      w.time = 0;
      w.active = true;
      if (this.audio) this.audio.play('windGust');
      if (this.onGust) this.onGust();
    }

    strike(x, y, data, damageMult, heavy) {
      const s = this.strikes.acquire();
      if (!s) return null;
      s.x = Math.max(0, Math.min(this.world.width, x));
      s.y = Math.max(0, Math.min(this.world.height, y));
      s.radius = data.radius;
      s.delay = data.windup;
      s.time = 0;
      s.damage = (data.damage === undefined ? 1 : data.damage) * damageMult;
      s.share = data.enemyShare || 0;
      s.heavy = heavy || null;
      s.linked = s.arc = s.silent = false;
      return s;
    }

    // Automatik: Gruppe um den Spieler, Anzahl steigt mit der Welle
    _volley() {
      const d = this.cfg.strikes;
      this.volley(this.player.x, this.player.y, Math.round(lerp(d.count, this.ramp)), d, this.damageMult, this.cfg.heavy);
    }

    // Gruppe von Einschlägen: einer genau auf (cx, cy), die übrigen im Umkreis mit freiem Weg dazwischen
    volley(cx, cy, want, d, damageMult, heavy) {
      const list = this.strikes.active;
      const minD = 2 * d.radius + d.gap;
      for (let k = 0; k < want; k++) {
        for (let tries = 0; tries < 10; tries++) {
          const a = Math.random() * TAU;
          const dist = k === 0 && tries === 0 ? 0 : minD + Math.random() * (d.spread - minD);
          const x = Math.max(0, Math.min(this.world.width, cx + Math.cos(a) * dist));
          const y = Math.max(0, Math.min(this.world.height, cy + Math.sin(a) * dist));
          let free = true;
          for (let i = 0; i < list.length && free; i++) {
            const need = list[i].radius + d.radius + d.gap;
            free = (list[i].x - x) ** 2 + (list[i].y - y) ** 2 >= need * need;
          }
          if (!free) continue;
          this.strike(x, y, d, damageMult, heavy);
          break;
        }
      }
    }

    // Für Gegner: genug Warnkreise auf dem Feld? (Lesbarkeit; das Wetter der Welt ist davon unabhängig)
    busy(count) {
      return this.strikes.active.length + count > ENEMY_STRIKE_CAP;
    }

    // Abstand der Kreise einer Blitzlinie: Trefferflächen stoßen genau aneinander
    lineStep(data) {
      return 2 * (data.radius + this.player.radius * HIT_EDGE);
    }

    strikeLine(x, y, angle, data, damageMult, heavy, skipCenter) {
      const step = this.lineStep(data);
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const mid = (data.count - 1) / 2;
      let prev = null;
      for (let k = 0; k < data.count; k++) {
        const px = x + dx * step * (k - mid);
        const py = y + dy * step * (k - mid);
        // Außerhalb der Karte nichts (Verschieben an den Rand ergäbe doppelte Treffer)
        if ((skipCenter && k === mid) || px < 0 || py < 0 || px > this.world.width || py > this.world.height) {
          prev = null;
          continue;
        }
        const s = this.strike(px, py, data, damageMult, heavy);
        if (!s) return;
        s.silent = k !== mid; // ein Donner je Linie
        if (prev) this._link(s, prev.x, prev.y);
        prev = s;
      }
    }

    _link(s, x, y) {
      s.linked = true;
      s.linkX = x;
      s.linkY = y;
    }

    // kette: { count, range, heavy, strike } – die nächsten count Gegner im Umkreis werden zum Ziel (Warnkreis, dann Überschlag)
    discharge(x, y, radius, chain, damageMult) {
      this._bolt(x, y, radius, x, y);
      if (this.particles) this.particles.burst('stormSpark', x, y, 14);
      if (this.audio) this.audio.play('thunder');
      const enemies = this.enemySystem.enemies;
      let last = -1;
      for (let k = 0; k < chain.count; k++) {
        let best = null;
        let bestD = chain.range * chain.range;
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive) continue;
          const d = (e.x - x) ** 2 + (e.y - y) ** 2;
          if (d > last && d < bestD) {
            best = e;
            bestD = d;
          }
        }
        if (!best) return;
        last = bestD;
        const s = this.strike(best.x, best.y, chain.strike, damageMult, chain.heavy);
        if (!s) return;
        this._link(s, x, y);
        s.arc = true;
        s.silent = k > 0;
      }
    }

    // ---------- Update (nach Spieler, Verbündeten und Gegnern) ----------

    update(dt) {
      this.time += dt;
      if (this.cfg && !this.player.dead) {
        this.gustTimer -= dt;
        this.strikeTimer -= dt;
        if (this.gustTimer <= 0) {
          const g = this.cfg.gust;
          this.gustTimer = (lerp(g.interval, this.ramp) + g.windup + g.duration) * jitter();
          this.gust(g, Math.random() * TAU, this.cfg.heavy);
        }
        if (this.strikeTimer <= 0) {
          this.strikeTimer = lerp(this.cfg.strikes.interval, this.ramp) * jitter();
          this._volley();
        }
      }
      if (this.wind.active) this._updateWind(dt);
      const list = this.strikes.active;
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i];
        s.time += dt;
        if (s.time < s.delay) continue;
        this._impact(s);
        this.strikes.releaseAt(i);
      }
      const bolts = this.bolts.active;
      for (let i = bolts.length - 1; i >= 0; i--) {
        bolts[i].time += dt;
        if (bolts[i].time >= BOLT_TIME) this.bolts.releaseAt(i);
      }
    }

    // Windstärke 0…1 (weich an- und abschwellend); 0 während der Vorwarnung
    windForce() {
      const w = this.wind;
      if (!w.active || w.time < w.data.windup) return 0;
      const u = (w.time - w.data.windup) / w.data.duration;
      return Math.max(0, Math.min(1, u * 5, (1 - u) * 5));
    }

    _updateWind(dt) {
      const w = this.wind;
      w.time += dt;
      if (w.time >= w.data.windup + w.data.duration) {
        w.active = false;
        return;
      }
      const force = this.windForce();
      if (force <= 0) return;
      const p = this.player;
      // Bei Sprung/Rolle bewegt das AbilitySystem den Spieler
      if (!p.dead && p.classDef && !p.movementLocked) this._shift(p, p.getMoveSpeed() * w.data.playerShare * force * dt);
      const step = w.data.enemySpeed * force * dt;
      const enemies = this.enemySystem.enemies;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (e.alive && e.state !== 'charge') this._shift(e, step * this._weight(w.heavy, e));
      }
      const allies = this.enemySystem.allies;
      if (allies) for (let i = 0; i < allies.active.length; i++) this._shift(allies.active[i], step);
    }

    _weight(heavy, e) {
      const k = heavy ? heavy[e.def.category] : undefined;
      return k === undefined ? 1 : k;
    }

    _shift(o, dist) {
      o.x = Math.max(o.radius, Math.min(this.world.width - o.radius, o.x + this.wind.dx * dist));
      o.y = Math.max(o.radius, Math.min(this.world.height - o.radius, o.y + this.wind.dy * dist));
    }

    _impact(s) {
      const sys = this.enemySystem;
      sys.hitArea(s.x, s.y, s.radius, s.damage, null, null, HIT_EDGE); // Spieler und Verbündete
      if (s.share > 0) {
        for (let i = 0; i < sys.enemies.length; i++) {
          const e = sys.enemies[i];
          const r = s.radius + e.radius * 0.5;
          if (!e.alive || (e.x - s.x) ** 2 + (e.y - s.y) ** 2 > r * r) continue;
          const dmg = e.maxHp * s.share * this._weight(s.heavy, e);
          e.takeDamage(dmg);
          if (sys.showText) sys.showText(e.x, e.y - e.radius, String(Math.round(dmg)), 'dot');
        }
      }
      if (s.arc) this._bolt(s.x, s.y, s.radius, s.linkX, s.linkY); // Überschlag vom Auslöser
      else this._bolt(s.x, s.y, s.radius, s.x, s.y - Math.min(BOLT_HEIGHT, s.radius * 4.8));
      if (this.particles) this.particles.burst('stormSpark', s.x, s.y, s.silent ? 6 : 14);
      if (s.silent) return;
      if (this.audio) this.audio.play('thunder');
      if (this.camera) this.camera.shake(0.12);
    }

    // Blitz von (fromX, fromY) nach (x, y); gleicher Punkt = nur Aufleuchten
    _bolt(x, y, radius, fromX, fromY) {
      const b = this.bolts.acquire();
      if (!b) return;
      b.x = x;
      b.y = y;
      b.fromX = fromX;
      b.fromY = fromY;
      b.radius = radius;
      b.time = 0;
      const wild = 58 * Math.min(1, radius / 70);
      for (let i = 0; i < BOLT_POINTS; i++) b.bend[i] = (Math.random() - 0.5) * wild;
      b.bend[BOLT_POINTS - 1] = 0;
      if (fromY === y) b.bend[0] = 0;
    }

    // ---------- Darstellung ----------

    // Unter den Gegnern: Warnkreise (Rot/Orange wie alle Bodenwarnungen) und Windrichtung
    renderGround(ctx) {
      const list = this.strikes.active;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        G.enemyVisuals.drawGroundAoe(ctx, s);
        if (!s.linked) continue;
        // Verbindung der Blitzlinie bzw. Weg des Überschlags
        ctx.strokeStyle = 'rgba(255, 130, 60, 0.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s.linkX, s.linkY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      const w = this.wind;
      if (!w.active || w.time >= w.data.windup) return;
      // Pfeile in Windrichtung rund um den Spieler, laufen während der Vorwarnung los
      const u = w.time / w.data.windup;
      const p = this.player;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(w.angle);
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let k = 0; k < 3; k++) {
        const x = 60 + k * 26;
        ctx.strokeStyle = `rgba(255, 130, 60, ${0.35 + 0.65 * Math.max(0, Math.sin(u * 14 - k * 0.9))})`;
        ctx.beginPath();
        ctx.moveTo(x, -22);
        ctx.lineTo(x + 16, 0);
        ctx.lineTo(x, 22);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Über allem: Windstreifen und Blitze (viewX/viewY = linke obere Ecke des sichtbaren Ausschnitts)
    renderTop(ctx, viewX, viewY, viewW, viewH) {
      const w = this.wind;
      if (w.active) this._renderStreaks(ctx, viewX, viewY, viewW, viewH);
      const bolts = this.bolts.active;
      for (let i = 0; i < bolts.length; i++) this._renderBolt(ctx, bolts[i]);
    }

    _renderStreaks(ctx, viewX, viewY, viewW, viewH) {
      const w = this.wind;
      const warn = Math.min(1, w.time / w.data.windup);
      const force = this.windForce();
      const blowing = w.time >= w.data.windup;
      const a = blowing ? 0.35 + 0.45 * force : 0.2 + 0.4 * warn;
      const len = blowing ? 70 + 110 * force : 30 + 60 * warn;
      const travel = w.time * (blowing ? 900 : 620);
      const m = 200;
      const W = viewW + 2 * m;
      const H = viewH + 2 * m;
      const n = Math.max(12, Math.round(STREAKS * this.density));
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#d6ecff';
      for (let pass = 0; pass < 2; pass++) { // feine und kräftige Streifen gesammelt zeichnen
        ctx.globalAlpha = pass ? a : a * 0.6;
        ctx.lineWidth = pass ? 3.2 : 1.8;
        ctx.beginPath();
        for (let i = pass; i < n; i += 2) {
          const speed = 0.7 + 0.6 * rnd(i + 40);
          let x = (rnd(i) * W + w.dx * travel * speed - viewX) % W;
          let y = (rnd(i + 20) * H + w.dy * travel * speed - viewY) % H;
          if (x < 0) x += W;
          if (y < 0) y += H;
          x += viewX - m;
          y += viewY - m;
          const l = len * (0.6 + rnd(i + 60));
          const bow = Math.sin(this.time * 5 + i) * 7;
          ctx.moveTo(x - w.dx * l, y - w.dy * l);
          ctx.quadraticCurveTo(x - w.dx * l * 0.5 - w.dy * bow, y - w.dy * l * 0.5 + w.dx * bow, x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    _renderBolt(ctx, b) {
      const a = 1 - b.time / BOLT_TIME;
      const glow = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
      glow.addColorStop(0, 'rgba(255, 250, 220, 0.75)');
      glow.addColorStop(0.45, 'rgba(255, 236, 150, 0.3)');
      glow.addColorStop(1, 'rgba(167, 125, 255, 0.05)');
      ctx.globalAlpha = a;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, TAU);
      ctx.fill();
      const dx = b.x - b.fromX;
      const dy = b.y - b.fromY;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1) {
        ctx.globalAlpha = 1;
        return;
      }
      const sky = dx === 0 && dy > 0; // Einschlag von oben läuft oben aus, ein Überschlag ist durchgehend hell
      let fade = '#ffe98a';
      if (sky) {
        fade = ctx.createLinearGradient(0, b.fromY, 0, b.fromY + dy * 0.5);
        fade.addColorStop(0, 'rgba(255, 233, 138, 0)');
        fade.addColorStop(1, '#ffe98a');
      }
      const px = dy / len; // quer zur Richtung
      const py = -dx / len;
      const thick = Math.max(0.6, Math.min(1, b.radius / 70));
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 3; pass++) {
        ctx.globalAlpha = pass === 0 ? a * 0.35 : a;
        ctx.strokeStyle = pass === 0 ? '#a77dff' : pass === 1 ? fade : '#ffffff';
        ctx.lineWidth = (pass === 0 ? 13 : pass === 1 ? 5 : 2) * thick;
        ctx.beginPath();
        const first = pass === 1 || !sky ? 0 : 2;
        for (let i = first; i < BOLT_POINTS; i++) {
          const u = i / (BOLT_POINTS - 1);
          const x = b.fromX + dx * u + px * b.bend[i];
          const y = b.fromY + dy * u + py * b.bend[i];
          if (i === first) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          if (i === 3 || i === 5) { // kurze Verästelung
            const side = (b.bend[i] > 0 ? 34 : -34) * thick;
            const on = (26 * thick) / len;
            ctx.lineTo(x + px * side + dx * on, y + py * side + dy * on);
            ctx.moveTo(x, y);
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  G.WorldHazards = WorldHazards;
})();