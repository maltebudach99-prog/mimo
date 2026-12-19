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

  class GroundZones {
    constructor(sys) {
      this.sys = sys;
      const D = G.groundZoneData.zones;
      this.max = D.max;
      this.pool = new G.Pool(() => ({
        shape: CIRCLE, x: 0, y: 0, x2: 0, y2: 0, r: 0, warn: 0, active: 0, fade: 0, time: 0,
        dps: 0, hit: 0, hitEvery: 0.5, hitTimer: 0, effect: null, look: null, owner: 0, fired: false, cap: null,
      }), 8, D.max);
      this.dropped = 0; // Zähler (Test/Mess-Bot): Zonen, die wegen der Obergrenze entfallen sind
      this._pt = { x: 0, y: 0 };
    }

    get active() {
      return this.pool.active;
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
      z.r = tpl.radius;
      const isRoot = !!(tpl.effect && tpl.effect.root);
      z.warn = Math.max(isRoot ? D.rootWarn : D.minWarn, tpl.warn || 0); // Fairness: nie kürzer als die Mindestwarnung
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
      z.cap = cap || null; // Warnart für die Warn-Obergrenzen (row/web/beam), sonst null
      z.fired = false;
      return z;
    }

    clear() {
      this.pool.releaseAll();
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
      const pt = this._nearest(z, px, py);
      const reach = z.r + pr;
      return (px - pt.x) * (px - pt.x) + (py - pt.y) * (py - pt.y) <= reach * reach;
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
        // aktiv: einmaliger Treffer beim Aktivwerden (hit, Fessel) und/oder Schaden über Zeit (dps).
        // Spieler und Verbündete werden je für sich mit contains geprüft (auch entlang ganzer Linien).
        if (!z.fired) {
          z.fired = true;
          if (z.hit > 0 || (z.effect && z.effect.root)) this._strike(z, z.hit, edge);
        }
        if (z.dps > 0) {
          z.hitTimer -= dt;
          if (z.hitTimer <= 0 && this._strike(z, z.dps * z.hitEvery, edge)) z.hitTimer = z.hitEvery;
        }
      }
    }

    // Treffer einer Zone an Spieler und Verbündeten in der Fläche → true, wenn jemand getroffen wurde. Reine Fessel (amount 0)
    // nur am Spieler.
    _strike(z, amount, edge) {
      const sys = this.sys;
      const p = sys.player;
      let any = false;
      if (p && !p.dead && this.contains(z, p.x, p.y, p.radius * edge)) {
        any = true;
        if (amount > 0) p.takeDamage(amount, z.effect, null);
        else if (p.applyEffect && z.effect) p.applyEffect(z.effect);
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
        if (z.shape === CIRCLE) {
          ctx.fillStyle = kit.rgba(L.fill, a);
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = kit.rgba(L.rim, Math.min(1, a + 0.2));
          ctx.stroke();
          ctx.fillStyle = kit.rgba(L.core, a * 0.55);
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.r * 0.4, 0, Math.PI * 2);
          ctx.fill();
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

    // Vorwarnungen in der gemeinsamen Warnform (über Lava mit dunkler Unterlage – drawKit kümmert sich darum)
    renderWarn(ctx, dense, time) {
      const list = this.pool.active;
      const kit = G.drawKit;
      for (let i = 0; i < list.length; i++) {
        const z = list[i];
        if (z.time >= z.warn) continue;
        const progress = z.time / z.warn;
        if (z.shape === CIRCLE) kit.warnCircle(ctx, z.x, z.y, z.r, progress, time, dense);
        else {
          const dx = z.x2 - z.x;
          const dy = z.y2 - z.y;
          kit.warnRect(ctx, z.x, z.y, Math.atan2(dy, dx), Math.sqrt(dx * dx + dy * dy), z.r, progress, time, dense);
        }
      }
    }
  }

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
