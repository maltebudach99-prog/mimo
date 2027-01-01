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
// Seit 0.4 Teil D (Mini-Bosse), ebenfalls von stop() aufgeräumt:
//   tornado(x, y, daten, damageMult, owner)    wandernder Wirbel: folgt dem Spieler langsamer als jede Klasse, zieht an, trifft
//                                              alle hitEvery s, was im Kern steht. daten: { radius, pullRadius, pull, speed, turn,
//                                              life, form (Vorwarnung), hitEvery, damage }
//   pull(x, y, radius, anteil)                 Sog zum Punkt für diesen Tick (Anteil am Lauftempo); alle Sogquellen zusammen
//                                              höchstens PULL_CAP → wer wegläuft, kommt immer frei
//   wall(a, b, daten, damageMult, owner)       Stromwand zwischen zwei Gegnern (Blitzstäben); fällt weg, sobald einer stirbt.
//                                              daten: { delay (Vorwarnung), life, width, hitEvery, damage }
//   clearOwner(serial)                         Wirbel, Wände und Muster eines Gegners entfernen (bei seinem Tod)
//   mapPattern(daten, x, y, damageMult, owner) kartenweites Muster um (x, y), Daten in js/data/mapPatterns.js; immer nur
//                                              eines gleichzeitig (patternBusy()). Ruhepunkte/Lücken sind ab der Vorwarnung
//                                              sichtbar, Treffer über enemySystem.hitArea() an Spieler und Verbündeten
//   bolt(x, y, radius)                         Blitz ohne Schaden (nur Bild, Funken, Donner) – Skript-Effekte (0.7 WB1)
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
  const PULL_CAP = 0.6;        // stärkster Sog als Anteil des Lauftempos (alle Quellen zusammen)
  const TORNADO_CAP = 4;       // so viele Wirbel gleichzeitig
  const WIND = '#bfe9ff';      // Wind hellblau
  const MAX_SAFE = 9;          // Ruhepunkte je Muster (islands: 8 Inseln + Mitte)
  const PATTERN_LINGER = 0.4;  // so lange bleibt ein Einschlagmuster nach dem Treffer sichtbar
  const WALL_OUTER = 600;      // so weit über die Arena hinaus reicht die Sturmwand
  const WALL_DASH = [10, 10];  // feste Strichmuster (keine neuen Arrays beim Zeichnen)
  const NO_DASH = [];
  const GUST_DASH = [10, 8];
  const GUST_DASH2 = [14, 12];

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
      this.tornados = new G.Pool(() => ({ x: 0, y: 0, prevX: 0, prevY: 0, dirX: 1, dirY: 0, time: 0, hitTimer: 0, damage: 0, owner: 0, data: null }), 4, TORNADO_CAP);
      this.walls = new G.Pool(() => ({ a: null, b: null, aSerial: 0, bSerial: 0, time: 0, hitTimer: 0, damage: 0, owner: 0, data: null }), 8, 32);
      this.patterns = new G.Pool(() => ({ data: null, x: 0, y: 0, time: 0, damage: 0, owner: 0, angle: 0, offset: 0, hit: false, hitTimer: 0, stage: 0, safe: new Float32Array(2 * MAX_SAFE), safeR: new Float32Array(MAX_SAFE), safeCount: 0 }), 1, 2);
      this.pullX = 0; // Sog dieses Ticks (Anteile des Lauftempos), angewandt in update()
      this.pullY = 0;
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
      this.tornados.releaseAll();
      this.walls.releaseAll();
      this.patterns.releaseAll();
      this.pullX = this.pullY = 0;
    }

    // ---------- Kartenweite Muster (seit 0.4) ----------

    patternBusy() {
      return this.patterns.active.length > 0;
    }

    // safeList (nur kind 'islands'): flache Liste [x, y, r, …] der Sicherheitsflächen (Andockpunkte des Raums)
    mapPattern(data, x, y, damageMult, owner, safeList) {
      if (this.patternBusy()) return null;
      const pt = this.patterns.acquire();
      if (!pt) return null;
      pt.data = data;
      pt.x = x;
      pt.y = y;
      pt.time = 0;
      pt.damage = (data.damage === undefined ? 1 : data.damage) * damageMult;
      pt.owner = owner || 0;
      pt.angle = Math.random() * Math.PI;
      pt.offset = Math.random();
      pt.hit = false;
      pt.hitTimer = 0;
      pt.stage = 0;
      pt.safeCount = 0;
      if (data.kind === 'field') this._planSafe(pt);
      else if (data.kind === 'islands' || data.layout === 'checker') {
        const n = safeList ? Math.min(MAX_SAFE, Math.floor(safeList.length / 3)) : 0;
        for (let k = 0; k < n; k++) {
          pt.safe[2 * k] = safeList[3 * k];
          pt.safe[2 * k + 1] = safeList[3 * k + 1];
          pt.safeR[k] = safeList[3 * k + 2];
        }
        pt.safeCount = n;
      } else if (data.kind === 'gale') {
        this.gust(data.gust, Math.random() * TAU);
        this.volley(x, y, data.debris.count, data.debris, damageMult);
      }
      if (this.audio) this.audio.play('windGust');
      return pt;
    }

    // Ruhepunkte: der erste höchstens safe.near vom Spieler entfernt, die übrigen verteilt (nicht überlappend, auf der Karte)
    _planSafe(pt) {
      const s = pt.data.safe;
      const W = this.world.width;
      const H = this.world.height;
      const m = s.radius + 10;
      const n = Math.min(s.count, MAX_SAFE);
      for (let k = 0; k < n; k++) {
        for (let tries = 0; tries < 12; tries++) {
          const a = Math.random() * TAU;
          const d = k === 0 ? s.near * (0.45 + 0.55 * Math.random()) : s.radius * 2.5 + Math.random() * (s.spread - s.radius * 2.5);
          let x = pt.x + Math.cos(a) * d;
          let y = pt.y + Math.sin(a) * d;
          if (k === 0) { // am Kartenrand nach innen ziehen, Abstand bleibt ≤ near
            x = Math.max(m, Math.min(W - m, x));
            y = Math.max(m, Math.min(H - m, y));
          } else if (x < m || y < m || x > W - m || y > H - m) continue;
          let free = true;
          for (let i = 0; i < pt.safeCount && free; i++) free = (pt.safe[2 * i] - x) ** 2 + (pt.safe[2 * i + 1] - y) ** 2 >= (s.radius * 2.4) ** 2;
          if (!free) continue;
          pt.safe[2 * pt.safeCount] = x;
          pt.safe[2 * pt.safeCount + 1] = y;
          pt.safeCount++;
          break;
        }
      }
    }

    _patternEnd(d) {
      if (d.kind === 'wall' || d.kind === 'islands') return d.windup + d.duration + (d.reverse ? d.reverse.after + PATTERN_LINGER : d.flash ? PATTERN_LINGER : 0);
      if (d.kind === 'gale') return d.gust.windup + d.gust.duration;
      if (d.kind === 'alternate') return d.windup + d.second + PATTERN_LINGER;
      return d.windup + PATTERN_LINGER;
    }

    // Aktueller Radius der Sturmwand
    wallRadius(pt) {
      const d = pt.data;
      return Math.max(d.minRadius, d.arena - d.speed * Math.max(0, pt.time - d.windup));
    }

    // Liegt (x, y) im gefährlichen Teil des Musters? r = Trefferrand des Ziels (wie bei allen Bodenangriffen)
    inDanger(pt, x, y, r) {
      const d = pt.data;
      const dx = x - pt.x;
      const dy = y - pt.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      switch (d.kind) {
        case 'field': {
          if (dist > d.arena) return false;
          const sr = d.safe.radius - r; // ganz im Ruhepunkt
          for (let i = 0; i < pt.safeCount; i++) {
            const sx = x - pt.safe[2 * i];
            const sy = y - pt.safe[2 * i + 1];
            if (sx * sx + sy * sy <= sr * sr) return false;
          }
          return true;
        }
        case 'grid': {
          if (dist > d.arena) return false;
          const c = Math.cos(pt.angle);
          const s = Math.sin(pt.angle);
          const u = dx * c + dy * s + pt.offset * d.cell;
          const v = -dx * s + dy * c + pt.offset * d.cell;
          const half = d.width / 2 + r;
          const du = Math.abs(u - Math.round(u / d.cell) * d.cell);
          const dv = Math.abs(v - Math.round(v / d.cell) * d.cell);
          return du <= half || dv <= half;
        }
        case 'rings': {
          if (dist > d.arena) return false;
          const period = d.band + d.gap;
          const ph = (dist + pt.offset * period) % period; // Ringe liegen bei [0, band) jeder Periode
          return ph < d.band + r || ph > period - r;
        }
        case 'wall':
          return pt.time >= d.windup && dist >= this.wallRadius(pt) - r && dist <= d.arena + WALL_OUTER;
        case 'islands': { // alles in der Arena, außer ganz auf einer Sicherheitsfläche
          if (dist > d.arena + WALL_OUTER) return false;
          if (d.flash && pt.time >= d.windup + d.duration) { // Umkehr (T4 C2): jetzt sind die Kreise die Gefahr, nach dem Einschlag nichts mehr
            if (!d.reverse || pt.stage > 0) return false;
            for (let i = 0; i < pt.safeCount; i++) { const q = pt.safeR[i] + r, ax = x - pt.safe[2 * i], ay = y - pt.safe[2 * i + 1]; if (ax * ax + ay * ay <= q * q) return true; }
            return false;
          }
          for (let i = 0; i < pt.safeCount; i++) {
            const sr = pt.safeR[i] - r;
            const sx = x - pt.safe[2 * i];
            const sy = y - pt.safe[2 * i + 1];
            if (sx * sx + sy * sy <= sr * sr) return false;
          }
          return true;
        }
        case 'alternate': // zwei Schläge im Wechsel: vor dem ersten Gruppe A, danach Gruppe B, dann nichts mehr
          return pt.stage < (pt.data.single ? 1 : 2) && this.altIn(pt, x, y, r, pt.stage);
        default:
          return false;
      }
    }

    // Muster 'alternate' (T4 A2): liegt (x, y, Rand r) in Gruppe g (0 = schlägt zuerst, 1 = danach)? Auch für Tests (Rasterprüfung).
    altIn(pt, x, y, r, g) {
      const d = pt.data;
      const want = (g === 0) === (d.first === 'odd') ? 1 : 0; // Paritaet der Gruppe
      const dx = x - pt.x, dy = y - pt.y;
      if (d.layout === 'checker') { // Schachbrett (T4 C1): ein Schlag, Inseln (safe) ausgenommen
        if (g > 0) return false;
        for (let i = 0; i < pt.safeCount; i++) { const sr = pt.safeR[i] - r, sx = x - pt.safe[2 * i], sy = y - pt.safe[2 * i + 1]; if (sx * sx + sy * sy <= sr * sr) return false; }
        const odd = pt.offset < 0.5 ? 1 : 0, hx = (d.cols * d.cell) / 2, hy = (d.rows * d.cell) / 2;
        const c1 = Math.max(0, Math.min(d.cols - 1, Math.floor((dx - r + hx) / d.cell))), c2 = Math.max(0, Math.min(d.cols - 1, Math.floor((dx + r + hx) / d.cell)));
        const r1 = Math.max(0, Math.min(d.rows - 1, Math.floor((dy - r + hy) / d.cell))), r2 = Math.max(0, Math.min(d.rows - 1, Math.floor((dy + r + hy) / d.cell)));
        for (let i = c1; i <= c2; i++) for (let j = r1; j <= r2; j++) if ((i + j) % 2 === odd) return true;
        return false;
      }
      if (d.layout === 'bands') {
        const half = (d.count * d.width) / 2;
        const k1 = Math.max(0, Math.min(d.count - 1, Math.floor((dx - r + half) / d.width)));
        const k2 = Math.max(0, Math.min(d.count - 1, Math.floor((dx + r + half) / d.width)));
        for (let k = k1; k <= k2; k++) if (k % 2 === want) return true;
        return false;
      }
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= d.center - r || dist > d.arena + WALL_OUTER) return false;
      const w = TAU / d.count;
      let a = Math.atan2(dy, dx);
      if (a < 0) a += TAU;
      const da = dist > r ? Math.asin(Math.min(1, r / dist)) : Math.PI;
      const k1 = Math.floor((a - da) / w), k2 = Math.floor((a + da) / w);
      for (let k = k1; k <= k2; k++) if ((((k % d.count) + d.count) % d.count) % 2 === want) return true;
      return false;
    }

    _hitPattern(pt) {
      const sys = this.enemySystem;
      const p = this.player;
      const r = p.radius * HIT_EDGE;
      if (!p.dead && this.inDanger(pt, p.x, p.y, r)) sys.hitArea(p.x, p.y, 0, pt.damage, null, null, 0);
      const allies = sys.allies;
      if (allies) {
        const list = allies.active;
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i];
          if (this.inDanger(pt, s.x, s.y, s.radius * HIT_EDGE)) sys.hitArea(s.x, s.y, 0, pt.damage, null, null, 0);
        }
      }
    }

    // Sichtbare Einschläge: zufällige gefährliche Punkte im Umkreis des Spielers (Bildschirm)
    _patternBolts(pt) {
      const d = pt.data;
      const p = this.player;
      let n = 0;
      const nb = d.bolts || 12; // Wechsel-Muster ohne eigene Zahl
      for (let tries = 0; tries < nb * 4 && n < nb; tries++) {
        const a = Math.random() * TAU;
        const dist = 60 + Math.random() * 640;
        const x = p.x + Math.cos(a) * dist;
        const y = p.y + Math.sin(a) * dist * 0.7;
        if (!this.inDanger(pt, x, y, 0)) continue;
        if (d.thorns) { if (this.particles) this.particles.burst('thorn', x, y, 7); n++; continue; } // Dornen (WB2 Frühlingssturm): kein Blitz
        this._bolt(x, y, 52, x, y - 260);
        if (this.particles && n % 3 === 0) this.particles.burst('stormSpark', x, y, 6);
        n++;
      }
      if (this.audio) this.audio.play(d.thorns ? 'hit' : 'thunder');
      if (this.camera) this.camera.shake(0.35);
    }

    _updatePatterns(dt) {
      const list = this.patterns.active;
      for (let i = list.length - 1; i >= 0; i--) {
        const pt = list[i];
        const d = pt.data;
        pt.time += dt;
        if (pt.time >= this._patternEnd(d)) {
          this.patterns.releaseAt(i);
          continue;
        }
        if (d.kind === 'alternate') { // erster Schlag nach windup (Gruppe A), zweiter second s später (Gruppe B)
          if (pt.stage === 0 && pt.time >= d.windup) { this._hitPattern(pt); this._patternBolts(pt); pt.stage = 1; }
          else if (pt.stage === 1 && !d.single && pt.time >= d.windup + d.second) { this._hitPattern(pt); this._patternBolts(pt); pt.stage = 2; }
          continue;
        }
        if (d.kind === 'wall' || d.kind === 'islands') {
          if (pt.time < d.windup) continue;
          if (d.flash && pt.time >= d.windup + d.duration) {
            if (d.reverse && pt.stage === 0 && pt.time >= d.windup + d.duration + d.reverse.after) { this._hitPattern(pt); this._patternBolts(pt); pt.stage = 1; }
            continue;
          }
          pt.hitTimer -= dt;
          if (pt.hitTimer <= 0) {
            pt.hitTimer = d.hitEvery;
            this._hitPattern(pt);
          }
        } else if (d.kind !== 'gale' && !pt.hit && pt.time >= d.windup) {
          pt.hit = true;
          this._hitPattern(pt);
          this._patternBolts(pt);
        }
      }
    }

    // ---------- Mini-Bosse: Wirbel, Sog, Stromwände ----------

    tornado(x, y, data, damageMult, owner) {
      const t = this.tornados.acquire();
      if (!t) return null;
      t.x = t.prevX = Math.max(data.radius, Math.min(this.world.width - data.radius, x));
      t.y = t.prevY = Math.max(data.radius, Math.min(this.world.height - data.radius, y));
      const dx = this.player.x - t.x;
      const dy = this.player.y - t.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      t.dirX = dx / d;
      t.dirY = dy / d;
      t.time = 0;
      t.hitTimer = 0;
      t.damage = (data.damage === undefined ? 1 : data.damage) * damageMult;
      t.owner = owner || 0;
      t.data = data;
      return t;
    }

    canAddTornados(n) {
      return this.tornados.active.length + n <= TORNADO_CAP;
    }

    pull(x, y, radius, share) {
      const p = this.player;
      const dx = x - p.x;
      const dy = y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > radius * radius || d2 < 1) return;
      const W = G.obstacles.walls; // Dungeon (0.10 D2d): kein Sog durch die Wand
      if (W && !W.sees(x, y, p.x, p.y, 0)) return;
      const d = Math.sqrt(d2);
      const k = share * (0.6 + 0.4 * (1 - d / radius)); // innen etwas stärker
      this.pullX += (dx / d) * k;
      this.pullY += (dy / d) * k;
    }

    wall(a, b, data, damageMult, owner) {
      const w = this.walls.acquire();
      if (!w) return null;
      w.a = a;
      w.b = b;
      w.aSerial = a.serial;
      w.bSerial = b.serial;
      w.time = 0;
      w.hitTimer = 0;
      w.damage = (data.damage === undefined ? 1 : data.damage) * damageMult;
      w.owner = owner || 0;
      w.data = data;
      return w;
    }

    wallsOf(owner) {
      let n = 0;
      for (let i = 0; i < this.walls.active.length; i++) if (this.walls.active[i].owner === owner) n++;
      return n;
    }

    clearOwner(owner) {
      const t = this.tornados.active;
      for (let i = t.length - 1; i >= 0; i--) if (t[i].owner === owner) this.tornados.releaseAt(i);
      const w = this.walls.active;
      for (let i = w.length - 1; i >= 0; i--) if (w[i].owner === owner) this.walls.releaseAt(i);
      const m = this.patterns.active;
      for (let i = m.length - 1; i >= 0; i--) if (m[i].owner === owner) this.patterns.releaseAt(i);
    }

    _wallIntact(w) {
      return w.a.alive && w.b.alive && w.a.serial === w.aSerial && w.b.serial === w.bSerial; // Pool: gleiche Instanz, anderer Gegner
    }

    _updateTornados(dt) {
      const list = this.tornados.active;
      const p = this.player;
      for (let i = list.length - 1; i >= 0; i--) {
        const t = list[i];
        const d = t.data;
        t.prevX = t.x;
        t.prevY = t.y;
        t.time += dt;
        if (t.time >= d.form + d.life) {
          if (this.particles) this.particles.burst('smoke', t.x, t.y, 4);
          this.tornados.releaseAt(i);
          continue;
        }
        if (t.time < d.form) continue; // Vorwarnung: wächst nur, zieht und trifft noch nicht
        // Langsam zum Spieler drehen (höchstens turn rad/s) und wandern
        const dx = p.x - t.x;
        const dy = p.y - t.y;
        const want = Math.atan2(dy, dx);
        const cur = Math.atan2(t.dirY, t.dirX);
        let diff = want - cur;
        if (diff > Math.PI) diff -= TAU;
        else if (diff < -Math.PI) diff += TAU;
        const turn = Math.max(-d.turn * dt, Math.min(d.turn * dt, diff));
        t.dirX = Math.cos(cur + turn);
        t.dirY = Math.sin(cur + turn);
        t.x = Math.max(d.radius, Math.min(this.world.width - d.radius, t.x + t.dirX * d.speed * dt));
        t.y = Math.max(d.radius, Math.min(this.world.height - d.radius, t.y + t.dirY * d.speed * dt));
        this.pull(t.x, t.y, d.pullRadius, d.pull);
        t.hitTimer -= dt;
        if (t.hitTimer <= 0) {
          t.hitTimer = d.hitEvery;
          this.enemySystem.hitArea(t.x, t.y, d.radius, t.damage, null, null, HIT_EDGE); // Spieler und Verbündete im Kern
        }
        if (this.particles) this.particles.maybe(dt * 8, 'smoke', t.x + (Math.random() - 0.5) * d.radius, t.y + (Math.random() - 0.5) * d.radius);
      }
    }

    _updateWalls(dt) {
      const list = this.walls.active;
      const p = this.player;
      for (let i = list.length - 1; i >= 0; i--) {
        const w = list[i];
        const d = w.data;
        const intact = this._wallIntact(w);
        w.time += dt;
        if (!intact || w.time >= d.delay + d.life) {
          if (!intact) { // Stab zerstört: die Wand reißt sichtbar auf
            const mx = (w.a.x + w.b.x) / 2;
            const my = (w.a.y + w.b.y) / 2;
            if (this.particles) this.particles.burst('stormSpark', mx, my, 10);
            this._bolt(mx, my, 26, mx, my);
          }
          this.walls.releaseAt(i);
          continue;
        }
        if (w.time < d.delay) continue; // Vorwarnung: Warnstreifen (_renderWallWarnings)
        w.hitTimer -= dt;
        if (w.hitTimer > 0 || p.dead) continue;
        // Nächster Punkt der Wand zum Spieler; Treffer über hitArea (trifft dort auch Verbündete)
        const ax = w.a.x;
        const ay = w.a.y;
        const sx = w.b.x - ax;
        const sy = w.b.y - ay;
        const len2 = sx * sx + sy * sy || 1;
        const u = Math.max(0, Math.min(1, ((p.x - ax) * sx + (p.y - ay) * sy) / len2));
        const cx = ax + sx * u;
        const cy = ay + sy * u;
        const reach = d.width + p.radius * HIT_EDGE;
        if ((p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy) > reach * reach) continue;
        w.hitTimer = d.hitEvery;
        this.enemySystem.hitArea(cx, cy, d.width, w.damage, null, null, HIT_EDGE);
        if (this.particles) this.particles.burst('stormSpark', cx, cy, 6);
      }
    }

    // Gesammelter Sog dieses Ticks: höchstens PULL_CAP des Lauftempos, nie während Sprung/Rolle
    _applyPull(dt) {
      let x = this.pullX;
      let y = this.pullY;
      this.pullX = this.pullY = 0;
      const len = Math.sqrt(x * x + y * y);
      const p = this.player;
      if (len <= 0 || p.dead || !p.classDef || p.movementLocked) return;
      if (len > PULL_CAP) {
        x *= PULL_CAP / len;
        y *= PULL_CAP / len;
      }
      const step = p.getMoveSpeed() * dt;
      p.x = Math.max(p.radius, Math.min(this.world.width - p.radius, p.x + x * step));
      p.y = Math.max(p.radius, Math.min(this.world.height - p.radius, p.y + y * step));
      if (G.obstacles.active) G.obstacles.resolve(p); // Turm-Raum: Sog zieht nie in eine Säule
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
      s.owner = null; s.move = null; // 0.7 WB9: Welt-Boss und Manöver (nur Blitzlinien eines Welt-Bosses, sonst leer)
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
    // Angekündigte Blitze (Gegner holen noch aus) und Explosionen Entfesselter (blasts) zählen mit – sonst kämen viele gleichzeitig durch.
    busy(count) {
      let n = this.strikes.active.length + count + (this.enemySystem ? this.enemySystem.blasts || 0 : 0);
      const list = this.enemySystem ? this.enemySystem.enemies : null;
      if (list) {
        for (let i = 0; i < list.length && n <= ENEMY_STRIKE_CAP; i++) {
          const e = list[i];
          const a = e.alive && e.state === 'windup' ? e.action : null;
          if (a && a.strike && (a.type === 'strikeLine' || a.type === 'groundStrike')) n += a.strike.count * (a.lines || 1);
        }
      }
      return n > ENEMY_STRIKE_CAP;
    }

    // Abstand der Kreise einer Blitzlinie: Trefferflächen stoßen genau aneinander
    lineStep(data) {
      return 2 * (data.radius + this.player.radius * HIT_EDGE);
    }

    strikeLine(x, y, angle, data, damageMult, heavy, skipCenter, owner) {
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
        if (owner) { s.owner = owner; s.move = owner.bk.manId; }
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
      if (this.tornados.active.length) this._updateTornados(dt);
      if (this.walls.active.length) this._updateWalls(dt);
      if (this.patterns.active.length) this._updatePatterns(dt);
      this._applyPull(dt); // Sog der Wirbel und des Gegners (Aktion vortex), nach der eigenen Bewegung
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
        if (e.alive && e.state !== 'charge' && e.def.behavior !== 'static') this._shift(e, step * this._weight(w.heavy, e)); // Blitzstäbe stecken fest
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
      if (G.obstacles.active) G.obstacles.resolve(o, o.obsGhost > 0); // Wind schiebt nie in eine Säule (Spieler, Gegner, Verbündete)
    }

    _impact(s) {
      const sys = this.enemySystem;
      const own = s.owner && s.owner.alive && s.owner.bk ? s.owner : null; // 0.7 WB9: Blitzlinie eines Welt-Bosses
      sys.hitArea(s.x, s.y, s.radius, s.damage, null, own, HIT_EDGE, s.move); // Spieler und Verbündete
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

    // Blitz ohne Schaden von oben auf (x, y) mit Funken und Donner (Skript-Effekte, z. B. Aeryx' Säulenbruch 0.7 WB1)
    bolt(x, y, radius) {
      this._bolt(x, y, radius, x, y - Math.min(BOLT_HEIGHT, radius * 4.8));
      if (this.particles) this.particles.burst('stormSpark', x, y, 14);
      if (this.audio) this.audio.play('thunder');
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
      const es = this.enemySystem;
      const from = G.artStyle.warn.denseFrom;
      const dense = es && es.dense !== undefined ? es.dense : list.length >= from[1] ? 2 : list.length >= from[0] ? 1 : 0;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        G.enemyVisuals.drawGroundAoe(ctx, s, dense);
        if (!s.linked) continue;
        // Verbindung der Blitzlinie bzw. Weg des Überschlags
        ctx.strokeStyle = 'rgba(255, 130, 60, 0.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s.linkX, s.linkY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      if (this.patterns.active.length) this._renderPatternGround(ctx);
      this._renderTornadoGround(ctx);
      this._renderWallWarnings(ctx);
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
        ctx.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(u * 14 - k * 0.9));
        ctx.strokeStyle = '#ff823c';
        ctx.beginPath();
        ctx.moveTo(x, -22);
        ctx.lineTo(x + 16, 0);
        ctx.lineTo(x, 22);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // Über allem: Windstreifen und Blitze (viewX/viewY = linke obere Ecke des sichtbaren Ausschnitts)
    renderTop(ctx, viewX, viewY, viewW, viewH) {
      const w = this.wind;
      if (w.active) this._renderStreaks(ctx, viewX, viewY, viewW, viewH);
      if (this.walls.active.length) this._renderWalls(ctx);
      if (this.tornados.active.length) this._renderTornados(ctx);
      if (this.patterns.active.length) this._renderPatternTop(ctx);
      const bolts = this.bolts.active;
      for (let i = 0; i < bolts.length; i++) this._renderBolt(ctx, bolts[i]);
    }

    // Wirbel am Boden: Vorwarnung (oranger Kreis wächst zum Kern), danach hellblauer Sogbereich
    _renderTornadoGround(ctx) {
      const list = this.tornados.active;
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        const d = t.data;
        if (t.time < d.form) {
          const g = this._aoe || (this._aoe = { x: 0, y: 0, radius: 0, time: 0, delay: 1 }); // ohne Allokation je Bild
          g.x = t.x; g.y = t.y; g.radius = d.radius; g.time = t.time; g.delay = d.form;
          G.enemyVisuals.drawGroundAoe(ctx, g);
          ctx.setLineDash(GUST_DASH);
          ctx.strokeStyle = 'rgba(255, 130, 60, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(t.x, t.y, d.pullRadius, 0, TAU);
          ctx.stroke();
          ctx.setLineDash(NO_DASH);
          continue;
        }
        ctx.setLineDash(GUST_DASH2);
        ctx.lineDashOffset = -this.time * 60;
        ctx.strokeStyle = 'rgba(191, 233, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x, t.y, d.pullRadius, 0, TAU);
        ctx.stroke();
        ctx.setLineDash(NO_DASH);
        ctx.lineDashOffset = 0;
        // Kern: hier trifft er (orange Rand wie alle Trefferflächen)
        ctx.fillStyle = 'rgba(255, 90, 40, 0.12)';
        ctx.strokeStyle = 'rgba(255, 120, 60, 0.6)';
        ctx.beginPath();
        ctx.arc(t.x, t.y, d.radius, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Wirbel: drehende hellblaue Windbänder, die nach oben breiter werden
    _renderTornados(ctx) {
      const list = this.tornados.active;
      ctx.lineCap = 'round';
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        const d = t.data;
        const grow = Math.min(1, t.time / d.form);
        const fade = Math.min(1, (d.form + d.life - t.time) / 0.4);
        const r = d.radius * (0.4 + 0.6 * grow);
        ctx.globalAlpha = (0.35 + 0.65 * grow) * fade;
        for (let k = 0; k < 5; k++) {
          const lift = k * r * 0.42;
          const rr = r * (0.55 + k * 0.22);
          const a = this.time * (7 - k * 0.6) + k * 1.3;
          ctx.strokeStyle = k % 2 ? WIND : '#e6f7ff';
          ctx.lineWidth = 4.5 - k * 0.5;
          ctx.beginPath();
          ctx.ellipse(t.x + Math.sin(this.time * 3 + k) * 4, t.y - lift, rr, rr * 0.38, 0, a, a + 4.2);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(120, 150, 180, 0.8)'; // mitgerissene Steinchen
        for (let k = 0; k < 4; k++) {
          const a = this.time * 5 + (TAU * k) / 4;
          ctx.fillRect(t.x + Math.cos(a) * r * 0.9 - 2, t.y - r * 0.6 + Math.sin(a) * r * 0.35 - 2, 4, 4);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Pfad der Gefahrenfläche eines Musters; grow < 0 verkleinert sie (für den hellen Innenrand der Warnform).
    // grid: in lokalen Koordinaten (Aufrufer hat verschoben und gedreht). Füllregel: field/rings evenodd.
    _patternPath(ctx, pt, d, grow) {
      ctx.beginPath();
      if (d.kind === 'field') {
        ctx.arc(pt.x, pt.y, Math.max(1, d.arena + grow), 0, TAU);
        const sr = d.safe.radius - grow;
        for (let k = 0; k < pt.safeCount; k++) {
          ctx.moveTo(pt.safe[2 * k] + sr, pt.safe[2 * k + 1]);
          ctx.arc(pt.safe[2 * k], pt.safe[2 * k + 1], sr, 0, TAU);
        }
      } else if (d.kind === 'grid') {
        const hw = Math.max(0.5, d.width / 2 + grow);
        const n = Math.ceil(d.arena / d.cell) + 1;
        for (let m = -n; m <= n; m++) {
          const c = (m - pt.offset) * d.cell;
          ctx.rect(c - hw, -d.arena, hw * 2, d.arena * 2);
          ctx.rect(-d.arena, c - hw, d.arena * 2, hw * 2);
        }
      } else if (d.kind === 'rings') {
        const period = d.band + d.gap;
        const n = Math.ceil(d.arena / period) + 1;
        for (let m = 0; m <= n; m++) {
          const r = (m - pt.offset) * period + d.band / 2;
          if (r <= d.band / 2) continue;
          const ro = r + d.band / 2 + grow;
          const ri = Math.max(0.5, r - d.band / 2 - grow);
          ctx.moveTo(pt.x + ro, pt.y);
          ctx.arc(pt.x, pt.y, ro, 0, TAU);
          ctx.moveTo(pt.x + ri, pt.y);
          ctx.arc(pt.x, pt.y, ri, 0, TAU);
        }
      }
    }

    // Kartenweite Muster am Boden: Vorwarnung in der gemeinsamen Warnform (drawKit, Stilblatt 13: Füllung wird bis zum
    // Einschlag kräftiger, dunkle Kontur, oranger Rand, heller pulsierender Innenrand), danach kurz hell nachglühend
    _renderPatternGround(ctx) {
      const list = this.patterns.active;
      const kit = G.drawKit;
      const inset = G.artStyle.warn.innerInset;
      const dense = this.enemySystem && this.enemySystem.dense !== undefined ? this.enemySystem.dense : 0;
      for (let i = 0; i < list.length; i++) {
        const pt = list[i];
        const d = pt.data;
        if (d.kind === 'gale') continue; // Pfeile und Windstreifen zeichnet der Wind
        const u = Math.min(1, pt.time / d.windup);
        if (d.kind === 'islands') {
          this._renderIslands(ctx, pt, d, u, dense);
          continue;
        }
        if (d.kind === 'alternate') {
          this._renderAlternate(ctx, pt, d, dense);
          continue;
        }
        const struck = pt.time >= d.windup && d.kind !== 'wall';
        const evenodd = d.kind !== 'grid';
        ctx.save();
        if (d.kind === 'grid' || d.kind === 'rings') { // nur innerhalb der Arena
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, d.arena, 0, TAU);
          ctx.clip();
        }
        if (d.kind === 'grid') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.angle);
        }
        if (struck) { // Nachglühen nach dem Einschlag
          ctx.globalAlpha = 0.5 * Math.max(0, 1 - (pt.time - d.windup) / PATTERN_LINGER);
          this._patternPath(ctx, pt, d, 0);
          ctx.fillStyle = '#ffeca0';
          if (evenodd) ctx.fill('evenodd');
          else ctx.fill();
        } else if (d.kind !== 'wall') {
          this._patternPath(ctx, pt, d, 0);
          kit.warnFill(ctx, u, dense, evenodd);
          kit.warnEdge(ctx, u, dense);
          this._patternPath(ctx, pt, d, -inset);
          kit.warnInner(ctx, this.time, dense);
        } else if (pt.time >= d.windup) {
          const R = this.wallRadius(pt);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, d.arena + WALL_OUTER, 0, TAU);
          ctx.moveTo(pt.x + R, pt.y);
          ctx.arc(pt.x, pt.y, R, 0, TAU);
          ctx.fillStyle = 'rgba(28, 38, 66, 0.55)';
          ctx.fill('evenodd');
          ctx.lineCap = 'round';
          for (let k = 0; k < 10; k++) { // drehende Windbänder in der Wand (Wind hellblau)
            const start = this.time * 1.6 + (TAU * k) / 10;
            ctx.strokeStyle = k % 2 ? 'rgba(191, 233, 255, 0.55)' : 'rgba(230, 247, 255, 0.35)';
            ctx.lineWidth = 3 + (k % 3);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, R + 18 + (k % 4) * 22, start, start + 0.5);
            ctx.stroke();
          }
          // Rand der Gefahr in der Warnform: dunkle Kontur + oranger Rand, heller Innenrand auf der Gefahrenseite (außen)
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, R, 0, TAU);
          kit.warnEdge(ctx, 1, dense);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, R + inset, 0, TAU);
          kit.warnInner(ctx, this.time, dense);
        }
        ctx.restore();
        if (!struck && (d.kind === 'grid' || d.kind === 'rings')) { // Rand der Arena (außerhalb sicher): nur dünn
          ctx.globalAlpha = 0.3 + 0.5 * u;
          ctx.strokeStyle = G.artStyle.danger.warn;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, d.arena, 0, TAU);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    // Pfad der Gruppe g eines Wechsel-Musters (Bänder als Rechtecke, Keile als Ringsektoren ab der sicheren Mitte); grow = nach innen
    _altPath(ctx, pt, d, g, grow) {
      const want = (g === 0) === (d.first === 'odd') ? 1 : 0;
      ctx.beginPath();
      if (d.layout === 'checker') {
        const odd = pt.offset < 0.5 ? 1 : 0, s = Math.max(1, d.cell - 2 * grow);
        for (let i = 0; i < d.cols; i++) for (let j = 0; j < d.rows; j++) if ((i + j) % 2 === odd) ctx.rect(pt.x + (i - d.cols / 2) * d.cell + grow, pt.y + (j - d.rows / 2) * d.cell + grow, s, s);
        return;
      }
      if (d.layout === 'bands') {
        const half = (d.count * d.width) / 2, H = d.arena;
        for (let k = want; k < d.count; k += 2) {
          const x0 = pt.x - half + k * d.width + grow;
          ctx.rect(x0, pt.y - H + grow, Math.max(1, d.width - 2 * grow), 2 * H - 2 * grow);
        }
        return;
      }
      const w = TAU / d.count, R = d.arena - grow, r0 = d.center + grow;
      for (let k = want; k < d.count; k += 2) {
        const da = grow / Math.max(40, r0);
        const a0 = k * w + da, a1 = (k + 1) * w - da;
        ctx.moveTo(pt.x + Math.cos(a0) * r0, pt.y + Math.sin(a0) * r0);
        ctx.arc(pt.x, pt.y, R, a0, a1);
        ctx.arc(pt.x, pt.y, r0, a1, a0, true);
        ctx.closePath();
      }
    }

    // Wechsel-Muster (art-director T4 A2): die schlagende Gruppe in der Warnform, die nächste nur schraffiert; nach jedem Schlag kurz hell
    _renderAlternate(ctx, pt, d, dense) {
      const kit = G.drawKit;
      const inset = G.artStyle.warn.innerInset;
      if (!this._altHatch) { // Schraffur der zweiten Welle einmal als Muster anlegen (Ereignis, nie je Bild)
        const c = document.createElement('canvas');
        c.width = c.height = 20;
        const g2 = c.getContext('2d');
        g2.strokeStyle = 'rgba(255, 90, 40, 0.6)';
        g2.lineWidth = 3;
        g2.beginPath();
        g2.moveTo(-5, 25); g2.lineTo(25, -5);
        g2.moveTo(-15, 15); g2.lineTo(15, -15);
        g2.moveTo(5, 35); g2.lineTo(35, 5);
        g2.stroke();
        this._altHatch = ctx.createPattern(c, 'repeat');
      }
      const t1 = d.windup, t2 = d.windup + d.second;
      for (let g = 0; g < (d.single ? 1 : 2); g++) {
        const start = g === 0 ? 0 : t1, hitAt = g === 0 ? t1 : t2;
        if (pt.time >= hitAt) { // Nachglühen nach dem Schlag
          const k = 1 - (pt.time - hitAt) / PATTERN_LINGER;
          if (k <= 0) continue;
          ctx.globalAlpha = 0.5 * k;
          this._altPath(ctx, pt, d, g, 0);
          ctx.fillStyle = '#ffeca0';
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (pt.time >= start) { // schlägt als Nächstes: volle Warnform
          const u = Math.min(1, (pt.time - start) / (hitAt - start));
          this._altPath(ctx, pt, d, g, 0);
          kit.warnFill(ctx, u, dense, false);
          kit.warnEdge(ctx, u, dense);
          this._altPath(ctx, pt, d, g, inset);
          kit.warnInner(ctx, this.time, dense);
        } else { // zweite Welle schon sichtbar, aber nur schraffiert mit dünnem Rand
          this._altPath(ctx, pt, d, g, 0);
          ctx.fillStyle = this._altHatch;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#ff823c';
          ctx.globalAlpha = 0.7;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      if (!d.single && pt.time < t2) this._altNumbers(ctx, pt, d, pt.time < t1 ? 0 : 1);
    }

    // Reihenfolge 1/2 in die Flächen schreiben (boss-designer T4 A2): „1“ schlägt zuerst, „2“ danach; nach dem ersten Schlag nur noch „2“
    _altNumbers(ctx, pt, d, from) {
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(10, 12, 24, 0.85)';
      ctx.fillStyle = '#fff1e0';
      for (let g = from; g < 2; g++) {
        const want = (g === 0) === (d.first === 'odd') ? 1 : 0, label = g === 0 ? '1' : '2';
        if (d.layout === 'bands') {
          const half = (d.count * d.width) / 2;
          for (let k = want; k < d.count; k += 2) {
            const x = pt.x - half + (k + 0.5) * d.width;
            for (let j = -1; j <= 1; j++) { const y = pt.y + j * 420; ctx.strokeText(label, x, y); ctx.fillText(label, x, y); }
          }
        } else {
          const w = TAU / d.count;
          for (let k = want; k < d.count; k += 2) {
            const a = (k + 0.5) * w;
            for (let j = 0; j < 2; j++) { const r = d.center + 160 + j * 420; const x = pt.x + Math.cos(a) * r, y = pt.y + Math.sin(a) * r; ctx.strokeText(label, x, y); ctx.fillText(label, x, y); }
          }
        }
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.lineWidth = 1;
    }

    // Pfad: Arena minus Sicherheitsflächen (evenodd), grow = Versatz (negativ = nach innen in die Gefahr)
    _islandsPath(ctx, pt, d, grow) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, d.arena + Math.max(0, grow), 0, TAU);
      for (let k = 0; k < pt.safeCount; k++) {
        const r = Math.max(1, pt.safeR[k] - grow);
        ctx.moveTo(pt.safe[2 * k] + r, pt.safe[2 * k + 1]);
        ctx.arc(pt.safe[2 * k], pt.safe[2 * k + 1], r, 0, TAU);
      }
    }

    // Lavaflut (islands): Vorwarnung in der gemeinsamen Warnform, danach rote Schraffur mit dunkler Kontur, glühender Rand
    _renderIslands(ctx, pt, d, u, dense) {
      const kit = G.drawKit;
      const inset = G.artStyle.warn.innerInset;
      if (pt.time < d.windup) {
        this._islandsPath(ctx, pt, d, 0);
        kit.warnFill(ctx, u, dense, true);
        kit.warnEdge(ctx, u, dense);
        this._islandsPath(ctx, pt, d, inset);
        kit.warnInner(ctx, this.time, dense);
        return;
      }
      if (d.flash) { this._renderJudge(ctx, pt, d, dense); return; }
      if (!this._hatch) { // Schraffur einmal als Muster anlegen (Ereignis, nie je Bild)
        const c = document.createElement('canvas');
        c.width = c.height = 28;
        const g = c.getContext('2d');
        g.fillStyle = 'rgba(120, 18, 10, 0.55)';
        g.fillRect(0, 0, 28, 28);
        g.strokeStyle = 'rgba(255, 90, 40, 0.75)';
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(-4, 32); g.lineTo(32, -4);
        g.moveTo(-18, 18); g.lineTo(18, -18);
        g.moveTo(10, 46); g.lineTo(46, 10);
        g.stroke();
        this._hatch = c;
        this._hatchPat = ctx.createPattern(c, 'repeat');
      }
      const k = Math.min(1, (pt.time - d.windup) / 0.3); // Lava steigt in 0,3 s
      ctx.globalAlpha = 0.85 * k;
      this._islandsPath(ctx, pt, d, 0);
      ctx.fillStyle = this._hatchPat;
      ctx.fill('evenodd');
      ctx.globalAlpha = 1;
      // Ränder der Inseln: dunkle Kontur + glühender Saum (Gefahrenseite außen)
      ctx.beginPath();
      for (let s = 0; s < pt.safeCount; s++) {
        ctx.moveTo(pt.safe[2 * s] + pt.safeR[s], pt.safe[2 * s + 1]);
        ctx.arc(pt.safe[2 * s], pt.safe[2 * s + 1], pt.safeR[s], 0, TAU);
      }
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(42, 8, 6, 0.9)';
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(this.time * 6);
      ctx.strokeStyle = '#ff823c';
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Urteil (T4 C2): heller Schlag außerhalb der Kreise, bei Umkehr danach die Kreise selbst in der Warnform
    _renderJudge(ctx, pt, d, dense) {
      const kit = G.drawKit, t1 = d.windup + d.duration, k = 1 - (pt.time - d.windup) / (d.duration + PATTERN_LINGER);
      if (k > 0) { this._islandsPath(ctx, pt, d, 0); ctx.globalAlpha = 0.5 * k; ctx.fillStyle = '#ffeca0'; ctx.fill('evenodd'); ctx.globalAlpha = 1; }
      if (!d.reverse || pt.time < t1) return;
      const u = (pt.time - t1) / d.reverse.after;
      if (u < 1) { this._safeCircles(ctx, pt, 0); kit.warnFill(ctx, u, dense, false); kit.warnEdge(ctx, u, dense); this._safeCircles(ctx, pt, G.artStyle.warn.innerInset); kit.warnInner(ctx, this.time, dense); }
      else { this._safeCircles(ctx, pt, 0); ctx.globalAlpha = 0.5 * Math.max(0, 1 - (pt.time - t1 - d.reverse.after) / PATTERN_LINGER); ctx.fillStyle = '#ffeca0'; ctx.fill(); ctx.globalAlpha = 1; }
    }
    _safeCircles(ctx, pt, inset) {
      ctx.beginPath();
      for (let s = 0; s < pt.safeCount; s++) { const r = pt.safeR[s] - inset; ctx.moveTo(pt.safe[2 * s] + r, pt.safe[2 * s + 1]); ctx.arc(pt.safe[2 * s], pt.safe[2 * s + 1], r, 0, TAU); }
    }

    // Über allem: Ruhepunkte bzw. ruhige Mitte – immer sichtbar, auch unter Gegnern
    _renderPatternTop(ctx) {
      const list = this.patterns.active;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 7);
      for (let i = 0; i < list.length; i++) {
        const pt = list[i];
        const d = pt.data;
        if ((d.kind === 'islands' && !(d.flash && pt.time >= d.windup + d.duration)) || (d.layout === 'checker' && pt.stage < 1 && pt.safeCount > 0)) { // Sicherheitsflächen wie Ruhepunkte (art-direction 11.2 „sicher“ = #5ee08a): grün, heller Rand, Kreuz „hier hin“
          ctx.globalAlpha = 0.3 + 0.12 * pulse;
          ctx.fillStyle = '#5ee08a';
          ctx.beginPath();
          for (let k = 0; k < pt.safeCount; k++) {
            ctx.moveTo(pt.safe[2 * k] + pt.safeR[k], pt.safe[2 * k + 1]);
            ctx.arc(pt.safe[2 * k], pt.safe[2 * k + 1], pt.safeR[k], 0, TAU);
          }
          ctx.fill();
          ctx.globalAlpha = 0.75 + 0.25 * pulse;
          ctx.strokeStyle = '#dcffe9';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k < pt.safeCount; k++) {
            const x = pt.safe[2 * k], y = pt.safe[2 * k + 1];
            ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y);
            ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
          continue;
        }
        if (d.kind === 'alternate' && d.layout === 'wedges' && pt.stage < 2) { // sichere Mitte des Gewitterrads
          ctx.globalAlpha = 0.28 + 0.1 * pulse;
          ctx.fillStyle = '#5ee08a';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, d.center, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 0.75 + 0.25 * pulse;
          ctx.strokeStyle = '#dcffe9';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
          continue;
        }
        if (d.kind === 'field' && pt.time < d.windup) {
          for (let k = 0; k < pt.safeCount; k++) { // Ruhepunkte: grün gefüllt, heller pulsierender Rand, Kreuz „hier hin“
            const x = pt.safe[2 * k];
            const y = pt.safe[2 * k + 1];
            ctx.globalAlpha = 0.3 + 0.12 * pulse;
            ctx.fillStyle = '#5ee08a';
            ctx.beginPath();
            ctx.arc(x, y, d.safe.radius, 0, TAU);
            ctx.fill();
            ctx.globalAlpha = 0.75 + 0.25 * pulse;
            ctx.strokeStyle = '#dcffe9';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y);
            ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        } else if (d.kind === 'wall') {
          const R = pt.time < d.windup ? d.minRadius : Math.max(d.minRadius, this.wallRadius(pt));
          ctx.setLineDash(WALL_DASH);
          ctx.globalAlpha = 0.45 + 0.3 * pulse;
          ctx.strokeStyle = '#dcffe9';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, d.minRadius, 0, TAU);
          ctx.stroke();
          ctx.setLineDash(NO_DASH);
          ctx.globalAlpha = 1;
          if (pt.time < d.windup) { // Vorwarnung in der Warnform: hier beginnt die Wand (Gefahr außen)
            const u = pt.time / d.windup;
            const Rw = Math.max(R, d.arena);
            const dense = this.enemySystem && this.enemySystem.dense !== undefined ? this.enemySystem.dense : 0;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, Rw, 0, TAU);
            G.drawKit.warnEdge(ctx, u, dense);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, Rw + G.artStyle.warn.innerInset, 0, TAU);
            G.drawKit.warnInner(ctx, this.time, dense);
          }
        }
      }
    }

    // Stromwände in der Vorwarnung: Streifen in der gemeinsamen Warnform (drawKit.warnRect) von Stab zu Stab,
    // halbe Breite = data.width (wie beim Treffen; der Spielerrand HIT_EDGE kommt wie bei allen Warnkreisen dazu)
    _renderWallWarnings(ctx) {
      const list = this.walls.active;
      if (!list.length) return;
      const es = this.enemySystem;
      const dense = es && es.dense !== undefined ? es.dense : 0;
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        if (w.time >= w.data.delay) continue;
        const dx = w.b.x - w.a.x;
        const dy = w.b.y - w.a.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len < 1) continue;
        G.drawKit.warnRect(ctx, w.a.x, w.a.y, Math.atan2(dy, dx), len, Math.max(8, w.data.width), w.time / w.data.delay, this.time, dense);
      }
    }

    // Aktive Stromwände: gelbweiße, zuckende Blitzbahn mit violettem Schein
    _renderWalls(ctx) {
      const list = this.walls.active;
      const V = G.enemyVisuals;
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        if (w.time < w.data.delay) continue;
        const fade = Math.min(1, (w.data.delay + w.data.life - w.time) / 0.4);
        ctx.globalAlpha = fade;
        ctx.beginPath();
        V.zap(ctx, w.a.x, w.a.y, w.b.x, w.b.y, w.data.width * 1.2, this.time + i);
        V.strokeZap(ctx, '#fff6cf', 3);
        ctx.beginPath();
        V.zap(ctx, w.a.x, w.a.y, w.b.x, w.b.y, w.data.width * 0.8, this.time * 1.3 + i + 5);
        ctx.strokeStyle = '#ffe98a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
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

  WorldHazards.PULL_CAP = PULL_CAP;
  WorldHazards.HIT_EDGE = HIT_EDGE;
  WorldHazards.MAX_SAFE = MAX_SAFE;
  WorldHazards.TORNADO_CAP = TORNADO_CAP;
  G.WorldHazards = WorldHazards;
})();