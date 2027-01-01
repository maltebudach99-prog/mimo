// Bodenzonen N1 (0.6 T3): gepoolte Flächen am Boden – Warnung (≥ 1 s) → aktiv (Schaden/Verlangsamung/Fessel) → verblassen.
// Ein Baustein für alle Gegner (Lavaspur, Glutnetz, Funkenreihe, Wurzelfessel, Felsen, Strahl) und später die Turm-Bosse (T4).
// Gehört zum EnemySystem (enemySystem.zones): update im Takt, aufgeräumt mit enemySystem.clear(). Keine Allokation im Takt.
// Formen: Kreis (x, y, r) und Linie (x, y → x2, y2, halbe Breite r). Treffer über _strike: Spieler und jeder Verbündete einzeln mit contains (auch entlang ganzer Linien).
// Zeichnen in zwei Ebenen: renderGround (aktive/verblassende Flächen, VOR allen Warnungen – main.js ruft es vor hazards.renderGround)
// und renderWarn (Vorwarnungen in der gemeinsamen Warnform, in enemySystem.render nach den Boden-Flächenangriffen).
// Daten: js/data/groundZones.js (Obergrenzen, Aussehen, Fessel, Deckungsblöcke).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const CIRCLE = 0;
  const LINE = 1;
  const SPIN = 1;  // N6 (T3 Teil 3): Linie dreht sich um ihren Anfang (Drehstrahl)
  const BOOM = 2;  // N6: Klinge fliegt die Bahn hin und zurück (Bumerang)
  const DEG = Math.PI / 180;
  const GROW_DASH = [6, 6], NO_DASH = []; // Endgröße wachsender Zonen in der Warnung (keine Allokation je Bild)

  class GroundZones {
    constructor(sys) {
      this.sys = sys;
      const D = G.groundZoneData.zones;
      this.max = D.max;
      this.pool = new G.Pool(() => ({
        shape: CIRCLE, x: 0, y: 0, x2: 0, y2: 0, r: 0, warn: 0, active: 0, fade: 0, time: 0,
        dps: 0, hit: 0, hitEvery: 0.5, hitTimer: 0, effect: null, look: null, owner: 0, fired: false, cap: null,
        tpl: null, r0: 0, growTo: 0, growTime: 0, driftSpeed: 0, driftTurn: 0, dirX: 0, dirY: 0, // T3 Teil 2: wachsend/wandernd (B7)
        motion: 0, len: 0, ang: 0, spinW: 0, bx: 0, by: 0, ownerBound: false, // T3 Teil 3: N6 Drehstrahl/Bumerang
        trigger: 0, trigDelay: 0, trigT: -1, mineR: 0, // T3 Teil 3: Mine (liegt scharf, löst bei Nähe aus)
      }), 8, D.max);
      this.dropped = 0; // Zähler (Test/Mess-Bot): Zonen, die wegen der Obergrenze entfallen sind
      this._pt = { x: 0, y: 0 };
    }

    get active() {
      return this.pool.active;
    }

    countTpl(tpl) {
      let n = 0;
      const l = this.pool.active;
      for (let i = 0; i < l.length; i++) if (l[i].tpl === tpl) n++;
      return n;
    }

    countOwner(owner) {
      let n = 0;
      const l = this.pool.active;
      for (let i = 0; i < l.length; i++) if (l[i].owner === owner) n++;
      return n;
    }

    // Laufende Warn-Gruppen einer Art (row/web/beam): Zonen in der Warnung, je Gegner (owner) einmal gezählt. Ohne Allokation.
    warnGroups(kind) {
      const l = this.pool.active;
      let n = 0;
      for (let i = 0; i < l.length; i++) {
        const z = l[i];
        if (z.cap !== kind || z.time >= z.warn) continue;
        let seen = false;
        for (let j = 0; j < i && !seen; j++) seen = l[j].cap === kind && l[j].owner === z.owner && l[j].time < l[j].warn;
        if (!seen) n++;
      }
      return n;
    }

    // Warnungen, die gerade laufen (für enemySystem.denseWarnings)
    warnCount() {
      let n = 0;
      const l = this.pool.active;
      for (let i = 0; i < l.length; i++) if (l[i].time < l[i].warn) n++;
      return n;
    }

    // Neue Zone nach Vorlage tpl (Daten an der Gegneraktion). damage = Schaden des Gegners (Anteile dps/hit beziehen sich darauf).
    // Linie: (x, y) → (x2, y2). Gibt die Zone zurück oder null (Obergrenze/je Gegner voll – nie eine laufende Warnung ersetzen).
    add(tpl, x, y, x2, y2, damage, owner, cap) {
      const D = G.groundZoneData.zones;
      if (owner && this.countOwner(owner) >= (tpl.perOwner || D.perOwner)) return null;
      const pl = this.sys.player;
      if (tpl.minGap && pl && (pl.x - x) * (pl.x - x) + (pl.y - y) * (pl.y - y) < tpl.minGap * tpl.minGap) return null; // Mine nie am Spieler
      if (tpl.maxActive && this.countTpl(tpl) >= tpl.maxActive) { // je Vorlage gedeckelt (Lachen/Wolken füllen nie den gemeinsamen Pool)
        this.dropped++;
        return null;
      }
      const z = this.pool.acquire();
      if (!z) {
        this.dropped++;
        return null;
      }
      const W = this.sys.world;
      z.shape = tpl.shape === 'line' ? LINE : CIRCLE;
      z.x = Math.max(0, Math.min(W.width, x));
      z.y = Math.max(0, Math.min(W.height, y));
      z.x2 = Math.max(0, Math.min(W.width, x2));
      z.y2 = Math.max(0, Math.min(W.height, y2));
      const Wl = G.obstacles.walls;
      if (Wl && z.shape === LINE) { // Dungeon (0.10 D2d): Linie endet an der ersten Wand
        const t = Wl.segment(z.x, z.y, z.x2, z.y2, 0);
        if (t < 1) { z.x2 = z.x + (z.x2 - z.x) * t; z.y2 = z.y + (z.y2 - z.y) * t; }
      }
      z.r = tpl.radius;
      const isRoot = !!(tpl.effect && tpl.effect.root);
      const slows = !!(tpl.effect && (tpl.effect.slow || tpl.effect.cold));
      // Fairness: nie kürzer als die Mindestwarnung; mit Slow/Kälte länger (Fluchtweg mit gedeckeltem Tempo, T3 Teil 2)
      z.warn = Math.max(isRoot ? D.rootWarn : slows ? G.groundZoneData.slow.slowWarn : D.minWarn, tpl.warn || 0);
      z.active = tpl.active;
      z.fade = tpl.fade || 0.4;
      z.time = 0;
      z.dps = (tpl.dps || 0) * damage;
      z.hit = (tpl.hit || 0) * damage;
      z.hitEvery = tpl.hitEvery || 0.5;
      z.hitTimer = 0;
      z.effect = tpl.effect || null;
      z.look = G.groundZoneData.looks[tpl.look] || G.groundZoneData.looks.lava;
      z.owner = owner || 0;
      z.cap = tpl.cap || cap || null; // Warnart für die Warn-Obergrenzen (row/web/beam/frost/pool/spore/burst/portal), sonst null
      z.fired = false;
      // wachsend (grow): Radius r0 → growTo in growTime s ab dem Aktivwerden; wandernd (drift): Richtung zum Ziel bei der Ablage
      z.tpl = tpl;
      z.r0 = z.r;
      z.growTo = tpl.grow ? tpl.grow.to : 0;
      z.growTime = tpl.grow ? tpl.grow.time : 0;
      z.driftSpeed = tpl.drift ? tpl.drift.speed : 0;
      z.driftTurn = tpl.drift ? tpl.drift.turn || 0 : 0;
      z.dirX = 0;
      z.dirY = 0;
      // N6 (T3 Teil 3): motion { kind: 'spin', speed (°/s), dir (±1) } | { kind: 'boomerang' } – nur Linien; ownerBound: endet mit dem Gegner
      const mo = tpl.motion;
      z.motion = mo && z.shape === LINE ? (mo.kind === 'spin' ? SPIN : BOOM) : 0;
      z.len = Math.sqrt((z.x2 - z.x) * (z.x2 - z.x) + (z.y2 - z.y) * (z.y2 - z.y)) || 1;
      z.ang = Math.atan2(z.y2 - z.y, z.x2 - z.x);
      z.spinW = z.motion === SPIN ? mo.speed * DEG * (mo.dir || 1) : 0;
      z.bx = z.x;
      z.by = z.y;
      z.ownerBound = !!tpl.ownerBound;
      // Mine: trigger { radius, delay } – nach der Warnung (scharf) liegt sie bis zum Ende von active; Nähe → nach delay Explosion (r)
      z.trigger = tpl.trigger ? tpl.trigger.radius : 0;
      z.trigDelay = tpl.trigger ? tpl.trigger.delay || 0 : 0;
      z.trigT = -1;
      z.mineR = tpl.trigger ? tpl.trigger.body || 12 : 0;
      if (z.driftSpeed > 0) {
        const p = this.sys.player;
        const dx = p ? p.x - z.x : 1;
        const dy = p ? p.y - z.y : 0;
        const l = Math.sqrt(dx * dx + dy * dy) || 1;
        z.dirX = dx / l;
        z.dirY = dy / l;
      }
      return z;
    }

    clear() {
      this.pool.releaseAll();
    }

    // Drehsinn eines Drehstrahls nach dem Ablegen setzen (enemyAI: dreht zum Spieler hin, Start daneben)
    setSpin(z, dir) {
      if (z && z.motion === SPIN) z.spinW = Math.abs(z.spinW) * (dir < 0 ? -1 : 1);
    }

    // Zonen mit ownerBound eines Gegners beenden (Gegner gestorben): Warnungen weg, aktive verblassen sofort
    endOwner(owner) {
      const l = this.pool.active;
      for (let i = l.length - 1; i >= 0; i--) {
        const z = l[i];
        if (z.owner !== owner || !z.ownerBound) continue;
        if (z.time < z.warn) this.pool.releaseAt(i);
        else if (z.time < z.warn + z.active) z.time = z.warn + z.active;
      }
    }

    // Noch nicht ausgelöste Zonen eines Gegners entfernen (Kristall zerstört, bevor er platzt). Gibt die Anzahl zurück.
    cancelOwner(owner) {
      const l = this.pool.active;
      let n = 0;
      for (let i = l.length - 1; i >= 0; i--) {
        if (l[i].owner !== owner || l[i].time >= l[i].warn) continue;
        this.pool.releaseAt(i);
        n++;
      }
      return n;
    }

    // Nächster Punkt der Zone zu (px, py) → this._pt
    _nearest(z, px, py) {
      const pt = this._pt;
      if (z.shape === CIRCLE) {
        pt.x = z.x;
        pt.y = z.y;
        return pt;
      }
      const sx = z.x2 - z.x;
      const sy = z.y2 - z.y;
      const len2 = sx * sx + sy * sy || 1;
      const u = Math.max(0, Math.min(1, ((px - z.x) * sx + (py - z.y) * sy) / len2));
      pt.x = z.x + sx * u;
      pt.y = z.y + sy * u;
      return pt;
    }

    // Liegt (px, py) mit Radius pr in der Zone? (Spieler: Trefferrand hitEdge)
    contains(z, px, py, pr) {
      if (z.motion === BOOM && z.time >= z.warn) { // Bumerang: nur die Klinge trifft
        const r = z.r + pr;
        return (px - z.bx) * (px - z.bx) + (py - z.by) * (py - z.by) <= r * r;
      }
      const pt = this._nearest(z, px, py);
      const reach = z.r + pr;
      if ((px - pt.x) * (px - pt.x) + (py - pt.y) * (py - pt.y) > reach * reach) return false;
      const W = G.obstacles.walls; // Dungeon (0.10 D2d): Fläche wirkt nicht hinter einer Wand
      return !W || W.sees(pt.x, pt.y, px, py, G.DungeonWalls.SIGHT_TOL);
    }

    update(dt) {
      const list = this.pool.active;
      const edge = G.groundZoneData.zones.hitEdge;
      for (let i = list.length - 1; i >= 0; i--) {
        const z = list[i];
        z.time += dt;
        if (z.time >= z.warn + z.active + z.fade) {
          this.pool.releaseAt(i);
          continue;
        }
        if (z.time < z.warn || z.time >= z.warn + z.active) continue;
        if (z.growTo > z.r0) z.r = z.r0 + (z.growTo - z.r0) * Math.min(1, (z.time - z.warn) / (z.growTime || 1));
        if (z.driftSpeed > 0) this._drift(z, dt);
        if (z.motion === SPIN) {
          z.ang += z.spinW * dt;
          z.x2 = z.x + Math.cos(z.ang) * z.len;
          z.y2 = z.y + Math.sin(z.ang) * z.len;
        } else if (z.motion === BOOM) {
          const u = Math.min(1, (z.time - z.warn) / (z.active || 1));
          const f = u < 0.5 ? u * 2 : 2 - u * 2;
          z.bx = z.x + (z.x2 - z.x) * f;
          z.by = z.y + (z.y2 - z.y) * f;
        }
        if (z.trigger > 0) { // Mine: liegt scharf; Spieler/Verbündeter in trigger px → nach trigDelay Explosion im Radius r, dann verblassen
          if (z.trigT < 0 && this._near(z, z.trigger)) z.trigT = z.trigDelay;
          if (z.trigT >= 0) {
            z.trigT -= dt;
            if (z.trigT <= 0) {
              this._strike(z, z.hit, edge);
              z.time = z.warn + z.active;
              z.trigT = -2; // ausgelöst (Explosion wird gezeichnet)
            }
          }
          continue;
        }
        // aktiv: einmaliger Treffer beim Aktivwerden (hit, Fessel) und/oder Schaden über Zeit (dps).
        // Spieler und Verbündete werden je für sich mit contains geprüft (auch entlang ganzer Linien).
        if (!z.fired) {
          z.fired = true;
          if (z.hit > 0 || (z.effect && z.effect.root)) this._strike(z, z.hit, edge);
          // T4 A3: Block nach der Warnung (Wurzelblock des Steinhirten) – nie auf dem Spieler, nie einsperrend (placeCover reach)
          if (z.tpl.block && this.sys.placeCover) this.sys.placeCover(z.tpl.block, z.x, z.y, z.tpl.blockLife, true);
        }
        if (z.dps > 0) {
          z.hitTimer -= dt;
          if (z.hitTimer <= 0 && this._strike(z, z.dps * z.hitEvery, edge)) z.hitTimer = z.hitEvery;
        }
      }
    }

    // Wandernde Zone (Sporenwolke): dreht höchstens driftTurn rad/s zum Spieler (langsam, man kann ihr ausweichen), bleibt im Raum
    _drift(z, dt) {
      const p = this.sys.player;
      if (p && z.driftTurn > 0) {
        const want = Math.atan2(p.y - z.y, p.x - z.x);
        const cur = Math.atan2(z.dirY, z.dirX);
        let d = want - cur;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        const m = z.driftTurn * dt;
        const a = cur + (d > m ? m : d < -m ? -m : d);
        z.dirX = Math.cos(a);
        z.dirY = Math.sin(a);
      }
      const W = this.sys.world;
      z.x = Math.max(z.r, Math.min(W.width - z.r, z.x + z.dirX * z.driftSpeed * dt));
      z.y = Math.max(z.r, Math.min(W.height - z.r, z.y + z.dirY * z.driftSpeed * dt));
      z.x2 = z.x;
      z.y2 = z.y;
    }

    // Spieler oder Verbündeter näher als d an der Zonenmitte? (Mine)
    _near(z, d) {
      const p = this.sys.player;
      if (p && !p.dead && (p.x - z.x) * (p.x - z.x) + (p.y - z.y) * (p.y - z.y) <= (d + p.radius) * (d + p.radius)) return true;
      const al = this.sys.allies;
      if (!al) return false;
      const list = al.active;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if ((s.x - z.x) * (s.x - z.x) + (s.y - z.y) * (s.y - z.y) <= (d + s.radius) * (d + s.radius)) return true;
      }
      return false;
    }

    // Treffer einer Zone an Spieler und Verbündeten in der Fläche → true, wenn jemand getroffen wurde. Reine Fessel (amount 0)
    // nur am Spieler.
    _strike(z, amount, edge) {
      const sys = this.sys;
      const p = sys.player;
      let any = false;
      if (p && !p.dead && this.contains(z, p.x, p.y, p.radius * edge)) {
        any = true;
        if (amount > 0) {
          if (p.nextHit) p.nextHit.kind = 1; // Todesursache: Bodenfläche (0.6.1)
          const d = p.takeDamage(amount, z.effect, null);
          if (z.tpl && z.tpl.push && d > 0 && p.pushFrom) p.pushFrom(z.x, z.y, z.tpl.push); // Schub (Polstoß, T4 A3), nur wenn der Treffer ankam
        } else if (p.applyEffect && z.effect) p.applyEffect(z.effect);
      }
      if (amount > 0 && sys.allies) {
        const list = sys.allies.active;
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i];
          if (this.contains(z, s.x, s.y, s.radius * edge)) {
            any = true;
            sys.allies.damageAlly(s, amount, null);
          }
        }
      }
      return any;
    }

    // Aktive und verblassende Flächen (unter allen Warnungen). Kreise als Fläche + Rand, Linien als Strich mit hellem Kern.
    renderGround(ctx) {
      const list = this.pool.active;
      if (!list.length) return;
      const kit = G.drawKit;
      for (let i = 0; i < list.length; i++) {
        const z = list[i];
        if (z.time < z.warn) continue;
        const t = z.time - z.warn;
        const k = t < z.active ? Math.min(1, t / 0.12) : Math.max(0, 1 - (t - z.active) / z.fade);
        if (k <= 0) continue;
        const L = z.look;
        const a = L.alpha * k;
        if (z.trigger > 0) { this._drawMine(ctx, z, t, a, kit); continue; }
        if (z.motion === BOOM) { this._drawBlade(ctx, z, t, a, kit); continue; }
        if (z.shape === CIRCLE) {
          ctx.fillStyle = kit.rgba(L.fill, a);
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
          ctx.fill();
          if (L.outline) { ctx.lineWidth = 6; ctx.strokeStyle = kit.rgba(L.outline, Math.min(1, a + 0.3)); ctx.stroke(); } // dunkle Außenkontur (Giftwolke, T4 B2b)
          ctx.lineWidth = L.outline ? 3 : 2;
          ctx.strokeStyle = kit.rgba(L.rim, Math.min(1, a + 0.2));
          ctx.stroke();
          if (L.spokes) { // Spinnennetz (Netzkriecher, T3 Teil 2): Speichen + Innenring – anders als das gerade Glutnetz
            ctx.strokeStyle = kit.rgba(L.core, a);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let k = 0; k < L.spokes; k++) {
              const an = (Math.PI * 2 * k) / L.spokes;
              ctx.moveTo(z.x, z.y);
              ctx.lineTo(z.x + Math.cos(an) * z.r, z.y + Math.sin(an) * z.r);
            }
            ctx.moveTo(z.x + z.r * 0.55, z.y);
            ctx.arc(z.x, z.y, z.r * 0.55, 0, Math.PI * 2);
            ctx.stroke();
          } else if (L.dots) { // Punktwolke statt Kernscheibe (Sporen, Seuche, Lache – kein harter Kern, art-director)
            ctx.fillStyle = kit.rgba(L.core, a * 0.8);
            ctx.beginPath();
            for (let k = 0; k < L.dots; k++) {
              const an = k * 2.399 + z.owner * 0.7;
              const d = z.r * (0.2 + 0.6 * ((k * 0.618) % 1));
              const px = z.x + Math.cos(an) * d;
              const py = z.y + Math.sin(an) * d;
              ctx.moveTo(px + 2.2, py);
              ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            }
            ctx.fill();
          } else {
            ctx.fillStyle = kit.rgba(L.core, a * 0.55);
            ctx.beginPath();
            ctx.arc(z.x, z.y, z.r * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(z.x, z.y);
          ctx.lineTo(z.x2, z.y2);
          ctx.strokeStyle = kit.rgba(L.fill, a);
          ctx.lineWidth = z.r * 2;
          ctx.stroke();
          ctx.strokeStyle = kit.rgba(L.rim, Math.min(1, a + 0.15));
          ctx.lineWidth = Math.max(2, z.r * 0.7);
          ctx.stroke();
          ctx.strokeStyle = kit.rgba(L.core, a);
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineCap = 'butt';
        }
      }
    }

    // Mine (T3 Teil 3): liegend = kleiner Körper + blinkende Lampe + dünner Auslöserring; ausgelöst = Explosionsblitz im Radius r
    _drawMine(ctx, z, t, a, kit) {
      const L = z.look;
      if (z.trigT === -2) { // explodiert: kurzer Blitz, verblasst
        const f = Math.max(0, 1 - (t - z.active) / z.fade);
        ctx.fillStyle = kit.rgba(L.core, 0.5 * f);
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r * (1 + 0.15 * (1 - f)), 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      if (t >= z.active) return;
      ctx.strokeStyle = kit.rgba(L.rim, 0.35);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.trigger, 0, Math.PI * 2);
      ctx.stroke();
      const mr = z.mineR * (L.size || 1);
      ctx.fillStyle = kit.rgba(L.fill, Math.min(1, a + 0.1));
      ctx.beginPath();
      ctx.arc(z.x, z.y, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = kit.rgba(L.rim, Math.min(1, a + 0.1));
      ctx.stroke();
      const blink = (t * 2.5) % 1 < 0.5 ? 1 : 0.35; // 1,25 Hz, kleine Lampe
      ctx.fillStyle = kit.rgba(L.core, blink);
      ctx.beginPath();
      ctx.arc(z.x, z.y, 2.6 + 1.4 * blink, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bumerang-Klinge (T3 Teil 3): Bahn schwach, Sägeblatt mit Zähnen dreht sich
    _drawBlade(ctx, z, t, a, kit) {
      const L = z.look;
      if (t >= z.active) return;
      ctx.strokeStyle = kit.rgba(L.rim, 0.18);
      ctx.lineWidth = z.r * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(z.x, z.y);
      ctx.lineTo(z.x2, z.y2);
      ctx.stroke();
      ctx.lineCap = 'butt';
      const rot = t * 14;
      const n = 10;
      ctx.fillStyle = kit.rgba(L.fill, Math.min(1, a + 0.1));
      ctx.beginPath();
      for (let k = 0; k < n * 2; k++) {
        const an = rot + (Math.PI * k) / n;
        const rr = k % 2 ? z.r * 0.78 : z.r;
        if (k === 0) ctx.moveTo(z.bx + Math.cos(an) * rr, z.by + Math.sin(an) * rr);
        else ctx.lineTo(z.bx + Math.cos(an) * rr, z.by + Math.sin(an) * rr);
      }
      ctx.closePath();
      ctx.fill();
      if (L.shade) { // dunkler Schattenring unter der hellen Kante (Gefahr-Säge ≠ Deko-Zahnrad)
        ctx.lineWidth = 5;
        ctx.strokeStyle = kit.rgba(L.shade, Math.min(1, a + 0.2));
        ctx.stroke();
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = kit.rgba(L.rim, Math.min(1, a + 0.2));
      ctx.stroke();
      ctx.fillStyle = kit.rgba(L.core, a);
      ctx.beginPath();
      ctx.arc(z.bx, z.by, z.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vorwarnungen in der gemeinsamen Warnform (über Lava mit dunkler Unterlage – drawKit kümmert sich darum)
    renderWarn(ctx, dense, time) {
      const list = this.pool.active;
      const kit = G.drawKit;
      for (let i = 0; i < list.length; i++) {
        const z = list[i];
        if (z.trigger > 0 && z.trigT >= 0 && z.trigDelay > 0) { // Mine ausgelöst: Explosionsradius in der Warnform
          kit.warnCircle(ctx, z.x, z.y, z.r, 1 - z.trigT / z.trigDelay, time, dense);
          continue;
        }
        if (z.time >= z.warn) continue;
        const progress = z.time / z.warn;
        if (z.trigger > 0) kit.warnCircle(ctx, z.x, z.y, z.mineR + 4, progress, time, dense); // scharf-Warnung (klein)
        else if (z.shape === CIRCLE) {
          kit.warnCircle(ctx, z.x, z.y, z.r, progress, time, dense);
          if (z.growTo > z.r0) { // wachsend (Dornenfeld T4 A3, B7): Endgröße schon in der Warnung als dünner gestrichelter Außenring
            ctx.setLineDash(GROW_DASH);
            ctx.strokeStyle = 'rgba(255, 241, 224, 0.7)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(z.x, z.y, z.growTo, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash(NO_DASH);
          }
        } else {
          const dx = z.x2 - z.x;
          const dy = z.y2 - z.y;
          kit.warnRect(ctx, z.x, z.y, Math.atan2(dy, dx), Math.sqrt(dx * dx + dy * dy), z.r, progress, time, dense);
          if (z.motion === SPIN) this._spinArrow(ctx, z); // Drehsinn anzeigen
        }
      }
    }
  }

  // Drehpfeil an der Spitze eines Drehstrahls (Warnung): kurzer Bogen in Drehrichtung mit Pfeilspitze, dunkle Kontur + heller Kern
  GroundZones.prototype._spinArrow = function (ctx, z) {
    const s = z.spinW < 0 ? -1 : 1;
    const R = z.len * 0.85;
    const a0 = z.ang;
    const a1 = z.ang + s * 0.32;
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? '#fff1e0' : '#2a0806';
      ctx.lineWidth = pass ? 2 : 4.5;
      ctx.beginPath();
      ctx.arc(z.x, z.y, R, Math.min(a0, a1), Math.max(a0, a1));
      const hx = z.x + Math.cos(a1) * R;
      const hy = z.y + Math.sin(a1) * R;
      const tx = -Math.sin(a1) * s;
      const ty = Math.cos(a1) * s;
      ctx.moveTo(hx - tx * 10 + Math.cos(a1) * 6, hy - ty * 10 + Math.sin(a1) * 6);
      ctx.lineTo(hx, hy);
      ctx.lineTo(hx - tx * 10 - Math.cos(a1) * 6, hy - ty * 10 - Math.sin(a1) * 6);
      ctx.stroke();
    }
  };

  // Neue Hindernis-Definition eines Deckungsblocks (Vorlage aus groundZoneData.cover.blocks[id]) – für enemySystem.coverDefs und das
  // Vorwärmen der Bilder beim Raumbau (roomPainter: gleiche Form-Signatur → kein Neubacken im Kampf). Nur beim Aufbau, nie je Takt.
  GroundZones.coverDef = function (id) {
    const b = G.groundZoneData.cover.blocks[id];
    if (!b) return null;
    const kinds = G.terrainKinds;
    const d = { id: null, kind: b.kind, block: (kinds[b.kind] || kinds.pillar).block, shape: b.shape, x: 0, y: 0, cover: true, r: 0, reach: 0 };
    if (b.shape === 'poly') {
      d.pts2 = G.terrain.smooth(b.points, b.smooth || 0);
      d.pts = d.pts2.flatMap((p) => p);
      for (let i = 0; i < d.pts.length; i += 2) d.reach = Math.max(d.reach, Math.hypot(d.pts[i], d.pts[i + 1]));
    } else {
      d.r = b.r;
      d.reach = b.r;
    }
    return d;
  };

  GroundZones.CIRCLE = CIRCLE;
  GroundZones.LINE = LINE;
  G.GroundZones = GroundZones;
})();
