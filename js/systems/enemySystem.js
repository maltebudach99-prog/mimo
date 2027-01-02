// Gegnersystem: Gegner (gepoolt), feindliche Geschosse, Boden-Flächenangriffe, Effekte,
// Belohnungen beim Tod. Die Entscheidungen der Gegner trifft js/systems/enemyAI.js.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const FODDER_SPLIT = Object.freeze({ summoned: true, fodder: true, noReward: true, plain: true });
  const TAU = Math.PI * 2;

  const HARD_CAP = 120;           // absolute Obergrenze (inkl. Beschwörungen)
  const PROJECTILE_DISTANCE = 900; // so weit fliegen feindliche Geschosse
  const STUCK_TIME = 1.2;          // Turm-Raum: so lange ohne Fortschritt an einem Hindernis → Durchlass (s)
  const DETOUR_TIME = 4;           // Umweg an einer langen Wand: so lange ohne Annäherung, aber in Bewegung (s)
  const STUCK_GAIN = 6;            // so viel näher (px) zählt als Fortschritt
  const GHOST_TIME = 1.0;          // Durchlass: so lange ignoriert der Gegner Hindernisse (endet erst frei stehend)

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  class EnemySystem {
    // callbacks: onKilled(enemy), onBossEnrage(enemy), onBossPhase(enemy, phase), onBossSpawn(enemy), onBossDefeated(enemy)
    // showText(x, y, text, style): optional, für Schaden-über-Zeit-Zahlen
    // itemDropper: optional, ItemGenerator (rollDrops) für Item-Drops
    constructor({ world, player, progression, pickups, callbacks, showText, itemDropper }) {
      this.world = world;
      this.player = player;
      this.progression = progression;
      this.pickups = pickups;
      this.callbacks = callbacks || {};
      this.showText = showText || null;
      this.itemDropper = itemDropper || null;
      this.dropBonusProvider = null; // () => { chance, rarity } – z. B. vom Begleiter
      this.materialDropper = null;   // (gegnerDef) => [{ id, count }] – Crafting-Materialien
      this.maxAlive = 18;
      this.roster = null; // Dungeon (0.10 D2e): G.DungeonRoster der Karte (Schlafen/Aufwachen), sonst null
      this.capFree = null; // Turm (0.7.1): Grenze maxAlive gilt auch für Teilungen/Beschwörungen; Liste der ausgenommenen Ids (null = Hauptwelt, ohne Grenze)
      this.featured = null; // Boss oder Mini-Boss mit großem Lebensbalken
      this.particles = null; // optional: G.ParticleSystem (nur Anzeige)
      this.audio = null;     // optional: G.AudioSystem
      this.camera = null;    // optional: Bildschirmwackeln
      this.hazards = null;   // optional: G.WorldHazards – Blitze der Gegner (ohne: diese Aktionen entfallen)
      this.allies = null;    // optional: G.SummonSystem – Gegner greifen auch Verbündete an (Patch 0.3)
      this.affixes = null;   // optional: G.AffixSystem – Entfesselte Gegner (seit 0.5)
      this.dense = 0;        // Dichte-Stufe 0/1/2 der Warnungen → vereinfachte Warnform (je Tick in update berechnet)

      this.pool = new G.Pool(() => new G.Enemy(), 32, HARD_CAP);
      this._spawnFree = { x: 0, y: 0 }; // freier Spawnpunkt im Turm-Raum (obstacles.freeSpot)
      this.props = 0; // aktive Hindernisse (def.prop, z. B. Blitzstäbe)
      this.trenchSaves = 0; // Zähler (Test/Mess-Bot): so oft wurde ein Gegner vor dem Überqueren eines Grabens zurückgesetzt
      this.hostile = new G.Pool(
        () => ({ kind: '', color: '', rim: '', core: '', x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0, angle: 0, radius: 0, damage: 0, effect: null, life: 0, gated: false }),
        64,
        400
      );
      this.groundAoes = new G.Pool(
        () => ({ x: 0, y: 0, radius: 0, delay: 0, time: 0, damage: 0, effect: null, blast: false }),
        8,
        48
      );
      this.blasts = 0; // aktive Explosionen Entfesselter (blast) – zählen zur Obergrenze der Warnkreise
      this.effects = new G.Pool(
        () => ({ kind: '', x: 0, y: 0, radius: 0, time: 0, duration: 0, color: '' }),
        16,
        96
      );
      // Gegner-Tod (0.5 C Teil 3): Form löst sich in feel.dissolve s auf – nur Anzeige, keine Kollision/Belohnung mehr
      this.dying = new G.Pool(() => ({ def: null, x: 0, y: 0, r: 0, facing: 0, t: 0, time: 0 }), 16, G.artStyle.feel.dyingMax);
      this.deathSparks = G.artStyle.feel.deathSparks.high; // Funken je Tod (Effektqualität, main.js applySettings)
      this.flashRings = G.artStyle.feel.flashRings.high;   // Ringe beim Aufblitzen je Bild (Effektqualität)
      // 0.6 T3: Bodenzonen N1 (js/systems/groundZones.js) und Deckungsblöcke der Gegner (Schlacke/Steinsäule über G.obstacles)
      this.zones = new G.GroundZones(this);
      this.covers = []; // { k, def, life } – höchstens groundZoneData.cover.max, Vorlagen je Art einmal angelegt (_coverDefs)
      this._coverDefs = null;
      this._coverOut = { x: 0, y: 0 };
      this.auraCount = 0;    // Gegner mit Tempo-Aura im letzten Takt (nur dann wird gesucht)
      this._renderTime = 0;  // Zeit für Warn-Puls der Bodenzonen
      // 0.6 T3 Teil 2: Sichtkreis (Flüsterschatten; groundLight liest sightScale), Portale N7, Erreichbarkeit der Eiswand
      this.sightScale = 1;
      this.sightOn = false;
      this.bossDark = 0; // Zuschlag auf die Abdunklung (Umbrakhal löscht Laternen, T4 C1; groundLight.darkNow)
      this.portals = new G.Pool(() => ({ x: 0, y: 0, time: 0, warn: 1, owner: 0, minion: '', count: 0, max: 0, carry: 0, scaling: null, src: null }), 2, 4);
      this.reachFills = 0;    // Zähler (Test/Mess-Bot): volle Füllungen der Wegekarte (Wege-Sicherung, T3 Teil 3)
      this.relocCut = 0;      // Zähler: versetzt, weil außerhalb der erreichbaren Fläche
      this.relocHidden = 0;   // Zähler: versetzt, weil am Ende der Ebene lange ohne Sichtlinie
      this.relocUnhit = 0;    // Zähler: fester Gegner versetzt, weil von erreichbarem Boden nicht treffbar
      this.remaining = null;  // () => übrige Gegner der Turm-Ebene (main.js), sonst null
      this._guardTime = 0;
      this.wallsRefused = 0;  // Zähler (Test/Mess-Bot): Eiswände, die nicht gesetzt wurden, weil sie einsperren würden
      this.pocketBreaks = 0;  // Zähler (Test): Deckungsblöcke, die zerbrachen, weil Boss-Gelände sonst eine Tasche geschlossen hätte
    }

    // ---------- Portale N7 (0.6 T3 Teil 2): Ausgang angekündigt, nie direkt neben dem Spieler ----------
    portalFree() {
      return this.portals.active.length < this.portals.maxSize;
    }

    // Ausgang suchen: Ring um den Spieler mit Abstand portal.playerGap … +140 px, frei von Hindernissen, im Raum. → true, wenn geöffnet
    openPortal(e, a) {
      const P = G.groundZoneData.portal;
      const p = this.player;
      const W = this.world;
      const out = this._spawnFree;
      const O = G.obstacles;
      if (!this.portalFree()) return false;
      const base = Math.random() * TAU;
      for (let k = 0; k < 8; k++) {
        const ang = base + (TAU * k) / 8;
        const d = P.playerGap + 40 + Math.random() * 100;
        let x = Math.max(60, Math.min(W.width - 60, p.x + Math.cos(ang) * d));
        let y = Math.max(60, Math.min(W.height - 60, p.y + Math.sin(ang) * d));
        if (O.active) {
          O.freeSpot(x, y, P.radius, out);
          x = out.x;
          y = out.y;
        }
        const gx = x - p.x;
        const gy = y - p.y;
        if (gx * gx + gy * gy < P.playerGap * P.playerGap) continue; // nie direkt neben dem Spieler
        const tpl = a.portalZone;
        const z = this.zones.add(tpl, x, y, x, y, 0, e.serial, 'portal');
        if (!z) return false;
        const q = this.portals.acquire();
        if (!q) { // kann nach portalFree nicht passieren – trotzdem keine Warnung ohne Portal zurücklassen
          this.zones.cancelOwner(e.serial);
          return false;
        }
        q.x = x;
        q.y = y;
        q.time = 0;
        q.warn = z.warn;
        q.owner = e.serial;
        q.minion = a.minion || '';
        q.count = a.count || 0;
        q.max = a.maxMinions || 0;
        q.carry = a.carry || 0;
        q.scaling = e.scaling;
        q.src = e;
        this.spawnEffect('blink', e.x, e.y, e.radius + 10, 0.3, e.def.visual.accent || '#c9d1ff');
        return true;
      }
      return false;
    }

    _updatePortals(dt) {
      const l = this.portals.active;
      for (let i = l.length - 1; i >= 0; i--) {
        const q = l[i];
        q.time += dt;
        if (q.time < q.warn) continue;
        const owner = q.src && q.src.alive && q.src.serial === q.owner ? q.src : null;
        if (owner) { // Portalmagier lebt noch: Diener heraus, dazu ein ferner Verbündeter (Platztausch)
          const free = Math.min(q.count, q.max - this.countMinions(q.owner));
          for (let k = 0; k < free && this.canSpawnMore(); k++) {
            const ang = (TAU * k) / Math.max(1, free) + Math.random() * 0.6;
            this.spawnEnemy(q.minion, q.x + Math.cos(ang) * 14, q.y + Math.sin(ang) * 14, q.scaling, { summoned: true, ownerSerial: q.owner });
          }
          if (q.carry > 0) this._carryThrough(q);
          this.spawnEffect('summon', q.x, q.y, 40, 0.4, '#c9d1ff');
        }
        q.src = null;
        q.scaling = null;
        this.portals.releaseAt(i);
      }
    }

    // Platztausch: der fernste normale Gegner (≥ 520 px vom Spieler) kommt durch den Ausgang. Nie Bosse, Hindernisse, Getarnte.
    _carryThrough(q) {
      const list = this.pool.active;
      const p = this.player;
      let best = null;
      let bestD = 520 * 520;
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        const c = o.def.category;
        if (!o.alive || o.def.prop || c === 'boss' || c === 'miniboss' || o.def.stealth || o.serial === q.owner || o.state !== 'move') continue;
        const dx = o.x - p.x;
        const dy = o.y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > bestD) {
          best = o;
          bestD = d2;
        }
      }
      if (!best) return;
      this.spawnEffect('blink', best.x, best.y, best.radius + 10, 0.3, '#c9d1ff');
      best.x = best.prevX = q.x;
      best.y = best.prevY = q.y;
      best.jumped = true;
    }

    // ---------- Eiswand (Gletscherklotz, 0.6 T3 Teil 2): Block über G.obstacles, gedreht, nie einsperrend ----------
    wallCount() {
      let n = 0;
      for (let i = 0; i < this.covers.length; i++) if (this.covers[i].wall) n++;
      return n;
    }

    // Quer zur Linie Gegner → Ziel, Abstand zur Spielermitte ≥ wall.playerGap. Danach Erreichbarkeit prüfen; sperrt sie ein: wieder weg.
    placeWall(e, a, t) {
      const O = G.obstacles;
      const Wd = G.groundZoneData.wall;
      if (!O.active || !this.canPlaceCover()) return false;
      const defs = this.coverDefs()[a.block];
      if (!defs) return false;
      let d = null;
      for (let i = 0; i < defs.length && !d; i++) {
        let used = false;
        for (let j = 0; j < this.covers.length; j++) if (this.covers[j].def === defs[i]) used = true;
        if (!used) d = defs[i];
      }
      if (!d) return false;
      const p = this.player;
      let dx = e.x - t.x;
      let dy = e.y - t.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= len;
      dy /= len;
      const half = 12; // halbe Dicke der Vorlage (iceWall)
      const at = Math.max(Wd.playerGap + half + 4, len * 0.5);
      if (at > len - e.radius - half - 6) return false; // Golem zu nah: keine Wand
      const x = t.x + dx * at;
      const y = t.y + dy * at;
      const ang = Math.atan2(dy, dx) + Math.PI / 2;
      const W = this.world;
      if (x < d.reach + 20 || y < d.reach + 20 || x > W.width - d.reach - 20 || y > W.height - d.reach - 20) return false;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      // nie in/auf Hindernis oder Graben: Mitte und beide Enden prüfen
      if (O.overlaps(x, y, 20) || O.overlaps(x + ca * 56, y + sa * 56, 16) || O.overlaps(x - ca * 56, y - sa * 56, 16)) return false;
      const pg = Wd.playerGap;
      if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < pg * pg) return false;
      d.x = x;
      d.y = y;
      const k = O.add(d);
      if (k < 0) return false;
      O.pose(k, x, y, ang);
      O.commit();
      if (!this.reachable(p.x, p.y, p.radius, Wd.reach) || this.sealsPocket(x, y, d.reach)) { // sperrt ein oder schließt eine Tasche → nicht setzen
        O.remove(k);
        this.wallsRefused++;
        return false;
      }
      this.covers.push({ k, def: d, life: a.life || Wd.life, wall: true, ang, max: a.life || Wd.life });
      if (this.particles) this.particles.burst('debris', x, y, 8, '#cfe6f5');
      return true;
    }

    // Erreichbarkeit (Flutfüllung über ein Raster mit Zelle reach.grid): Bleibt vom Punkt (x, y) aus eine freie Fläche mit Radius
    // reach erreichbar (Zellen für einen Spieler mit Radius r)? Bricht ab, sobald genug Zellen gefunden sind. Nur beim Setzen (Ereignis).
    reachable(x, y, r, reach) {
      const O = G.obstacles;
      if (!O.active) return true;
      const cs = G.groundZoneData.reach.grid;
      const W = this.world;
      const need = Math.min(Math.ceil(W.width / cs) * Math.ceil(W.height / cs), Math.floor((Math.PI * reach * reach) / (cs * cs)));
      return O.reachFill(x, y, r, cs, need) >= need; // gemeinsamer Baustein (obstacles.reachFill); die Wegekarte gilt danach nicht mehr
    }

    // ---------- Wege-Sicherung (0.6 T3 Teil 3, alle Turm-Räume) ----------
    // Wegekarte = erreichbare Fläche des Spielers (obstacles.reachFill, volle Füllung); neu nur nach einer Geländeänderung oder wenn
    // der Spieler sie verlassen hat. Geprüft höchstens alle reach.every s (nie je Bild).
    _reachFresh() {
      const O = G.obstacles;
      if (!O.active) return false;
      const p = this.player;
      if (O.reachValid() && O.reachHas(p.x, p.y)) return true;
      O.reachFill(p.x, p.y, p.radius, G.groundZoneData.reach.grid, 0);
      this.reachFills++;
      return true;
    }

    // Je reach.every s: Gegner außerhalb der erreichbaren Fläche (länger als cutoff s) oder – wenn nur noch endgameAt Gegner übrig
    // sind – länger als hidden s ohne Sichtlinie zum Spieler werden an die nächste freie erreichbare Stelle versetzt (im zweiten Fall
    // mit Sichtlinie). So endet jede Ebene. Bosse/Mini-Bosse (eigene Arena) und Hindernisse (prop) nie.
    // Feste Gegner/Geschütze (fixed/turret) zusätzlich je Kartenstand einmal: nicht treffbar von erreichbarem Boden (obstacles.hittableFrom,
    // reach.hitGap) → sofort versetzen, auch wenn mehr als endgameAt Gegner übrig sind. Sichtbare/treffbare bleiben stehen.
    _guard(step) {
      if (!this._reachFresh()) return;
      const O = G.obstacles;
      const R = G.groundZoneData.reach;
      const p = this.player;
      const endgame = this.remaining ? this.remaining() <= R.endgameAt : false;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        const d = e.def;
        if (!e.alive || d.prop || d.category === 'boss' || d.category === 'miniboss') continue;
        if (e.state === 'leap' || e.state === 'charge' || e.state === 'channel') continue;
        e.cutTime = O.reachHas(e.x, e.y) ? 0 : e.cutTime + step;
        e.hideTime = endgame && !O.sight(e.x, e.y, p.x, p.y) ? e.hideTime + step : 0;
        if ((d.fixed || d.turret) && e.hitVer !== O.reachVersion) {
          e.hitVer = O.reachVersion;
          if (!O.hittableFrom(e.x, e.y, e.radius + R.hitGap) && this._relocate(e, false)) { this.relocCut--; this.relocUnhit++; e.hitVer = -1; continue; } // neuer Ort: im nächsten Takt erneut prüfen
        }
        if (e.cutTime >= R.cutoff) this._relocate(e, false);
        else if (e.hideTime >= R.hidden) this._relocate(e, true);
      }
    }

    // Versetzen (Ereignis): nächste freie erreichbare Zelle, ≥ playerGap vom Spieler; mit sight zusätzlich Sichtlinie, ≤ near px
    // vom Spieler und ≥ edge px vom Rand. Findet sich nichts, ohne diese Zusatzbedingungen.
    _relocate(e, sight) {
      const O = G.obstacles;
      const R = G.groundZoneData.reach;
      const p = this.player;
      const out = this._spawnFree;
      if (!O.reachNearest(e.x, e.y, e.radius, p.x, p.y, R.playerGap, sight ? R.near : 0, sight, R.edge, out)
        && !O.reachNearest(e.x, e.y, e.radius, p.x, p.y, R.playerGap, 0, false, e.def.fixed || e.def.turret ? R.edge : 0, out)) return false;
      const col = e.def.visual.accent || e.def.visual.eyes;
      this.spawnEffect('blink', e.x, e.y, e.radius + 10, 0.3, col);
      e.x = e.prevX = out.x;
      e.y = e.prevY = out.y;
      e.knockX = e.knockY = 0;
      e.obsGhost = 0;
      e.obsStuck = 0;
      e.obsBest = Infinity;
      e.cutTime = e.hideTime = 0;
      if (e.state === 'windup') e.state = 'move'; // angekündigte Aktion am alten Ort verfällt
      e.elemPending = null;
      e.swapSerial = 0;
      this.spawnEffect('blink', e.x, e.y, e.radius + 10, 0.3, col);
      if (sight) this.relocHidden++;
      else this.relocCut++;
      return true;
    }

    // Feste Gegner (fixed, Geschütz N5) und alle neuen Gegner im Turm-Raum: nie am Rand (fest: ≥ reach.edge) und nie außerhalb der
    // erreichbaren Fläche erscheinen. Schreibt in out.
    _spawnSpot(def, x, y, out) {
      const O = G.obstacles;
      const R = G.groundZoneData.reach;
      const W = this.world;
      // Feste Gegner nie am Rand; in Räumen mit bröckelnden Kanten (T4 A4) nie auf einem Randstück (Tiefe ≤ 180 px)
      const sc = def.fixed || def.turret ? this.roomScene && this.roomScene() : null;
      const edge = sc && sc.crumble && sc.crumble.length ? Math.max(R.edge, 180 + def.radius) : R.edge;
      if (def.fixed || def.turret) {
        x = Math.max(edge, Math.min(W.width - edge, x));
        y = Math.max(edge, Math.min(W.height - edge, y));
      }
      O.freeSpot(x, y, def.radius, out);
      if (O.walls) return out; // Dungeon (0.10 D2e): kein Wege-Raster des Turms (ganze Karte) – Plätze liegen erreichbar im Raum, das Wegeraster führt
      if (def.category === 'boss' || def.category === 'miniboss' || !this._reachFresh() || O.reachHas(out.x, out.y)) return out;
      const p = this.player;
      const px = out.x;
      const py = out.y;
      if (!O.reachNearest(px, py, def.radius, p.x, p.y, 0, 0, false, def.fixed || def.turret ? edge : 0, out)) {
        out.x = px;
        out.y = py;
      }
      return out;
    }

    // ---------- Tempo-Aura (0.6 T3, def.aura { radius, speed }) ----------
    // Jeder Gegner bekommt den größten Faktor einer Aura in Reichweite (nicht stapelnd, nicht auf sich selbst, nie Hindernisse/Bosse).
    _applyAuras() {
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) list[i].auraSpeed = 1;
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const au = a.alive ? a.def.aura : null;
        if (!au) continue;
        const r2 = au.radius * au.radius;
        for (let j = 0; j < list.length; j++) {
          const b = list[j];
          if (b === a || !b.alive || b.def.prop || b.def.category === 'boss') continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          if (dx * dx + dy * dy <= r2 && au.speed > b.auraSpeed) b.auraSpeed = au.speed;
        }
      }
    }

    // Tarnung N3: in Reichweite (stealth.range), beim Angreifen oder getroffen aufblenden, sonst wieder abblenden (reveal s)
    _stealth(e, dt) {
      const p = this.player;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const R = e.def.stealth.range;
      const show = dx * dx + dy * dy <= R * R || e.state !== 'move' || e.flash > 0;
      const k = dt / G.groundZoneData.stealth.reveal;
      e.stealthK = show ? Math.min(1, e.stealthK + k) : Math.max(0, e.stealthK - k * 0.5);
    }

    // Sichtkreis: weich zum Faktor der stärksten Quelle (eine wirkt), nie unter den Mindestradius (groundLight rechnet mit min)
    _updateSight(want, dt) {
      const S = G.groundZoneData.sight;
      this.sightOn = want < 1;
      const k = dt / S.fade;
      if (this.sightScale < want) this.sightScale = Math.min(want, this.sightScale + k);
      else if (this.sightScale > want) this.sightScale = Math.max(want, this.sightScale - k);
    }

    // Eiswand: in den letzten wall.blinkLast s blinkt die helle Kontur (Ablaufen lesbar). Ohne Allokation.
    _renderWalls(ctx) {
      const last = G.groundZoneData.wall.blinkLast;
      for (let i = 0; i < this.covers.length; i++) {
        const c = this.covers[i];
        if (!c.wall || c.life > last) continue;
        const on = Math.sin(c.life * 18) > 0;
        if (!on) continue;
        ctx.save();
        ctx.translate(c.def.x, c.def.y);
        ctx.rotate(c.ang);
        ctx.strokeStyle = 'rgba(234, 246, 255, 0.95)';
        ctx.lineWidth = 3;
        ctx.strokeRect(-70, -12, 140, 24);
        ctx.restore();
      }
    }

    // Fläche der Bodenzonen (unter allen Warnungen; main.js vor hazards.renderGround)
    renderZones(ctx) {
      this.zones.renderGround(ctx);
      if (G.bossKit && (G.bossKit.live || G.bossKit.cr.n)) G.bossKit.renderGround(ctx, this._renderTime); // Zerfall (T4 A4); Schutt, Erstarren, Glühen (Boss-Skript)
    }

    // ---------- Deckungsblöcke (0.6 T3): Schlackeblock (Lavagolem), Steinsäule (Erdwächter) ----------
    // Echte Hindernisse über G.obstacles.add (blockieren Laufen, Geschosse und Sicht – für beide Seiten), höchstens cover.max
    // gleichzeitig, verschwinden nach life s. Vorlagen je Art einmal angelegt und wiederverwendet (keine Allokation beim Setzen).
    // Nie auf dem Spieler (playerGap), nie in Hindernissen/Gräben, nie auf Gegnern. Nur im Turm-Raum.
    coverDefs() {
      if (this._coverDefs) return this._coverDefs;
      const C = G.groundZoneData.cover;
      const out = {};
      for (const id of Object.keys(C.blocks)) {
        const list = [];
        for (let n = 0; n < C.max; n++) list.push(G.GroundZones.coverDef(id));
        out[id] = list;
      }
      return (this._coverDefs = out);
    }

    canPlaceCover() {
      return G.obstacles.active && this.covers.length < G.groundZoneData.cover.max;
    }

    // Block der Art kind bei (x, y) setzen (life s) → true, wenn gesetzt. reach (T4 A3, Wurzelblöcke): danach muss vom Spieler
    // wall.reach px freie Fläche erreichbar bleiben (T4 B1: auch von jedem Begleiter), sonst wird der Block wieder entfernt (nie einsperrend)
    placeCover(kind, x, y, life, reach) {
      const O = G.obstacles;
      if (!this.canPlaceCover()) return false;
      const defs = this.coverDefs()[kind];
      if (!defs) return false;
      let d = null, di = -1;
      for (let i = 0; i < defs.length && !d; i++) {
        let used = false;
        for (let j = 0; j < this.covers.length; j++) if (this.covers[j].def === defs[i]) used = true;
        if (!used) { d = defs[i]; di = i; }
      }
      if (!d) return false;
      const C = G.groundZoneData.cover;
      const W = this.world;
      if (x < d.reach + 20 || y < d.reach + 20 || x > W.width - d.reach - 20 || y > W.height - d.reach - 20) return false;
      if (O.overlaps(x, y, d.reach + 4)) return false; // nie in/auf Hindernis oder Graben
      const p = this.player;
      const pg = d.reach + p.radius + C.playerGap;
      if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < pg * pg) return false;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive) continue;
        const g = d.reach + e.radius + C.enemyGap;
        if ((e.x - x) * (e.x - x) + (e.y - y) * (e.y - y) < g * g) return false;
      }
      const bt = C.blocks[kind].tag; // 0.7 WB3: Kennung (z. B. Ymraks Eisblöcke als Rammziel, bossKit charge ram.tag)
      d.id = bt ? bt + di : null;
      d.x = x;
      d.y = y;
      const k = O.add(d);
      if (k < 0) return false;
      // add hat das Raster schon neu gebaut
      let shut = false;
      if (reach) {
        shut = !this.reachable(p.x, p.y, p.radius, G.groundZoneData.wall.reach);
        if (!shut && this.allies) { // T4 B1: auch kein Begleiter wird eingesperrt
          const L = this.allies.active;
          for (let i = 0; i < L.length && !shut; i++) { const s = L[i]; if (s.alive === false || s.dead) continue; shut = !this.reachable(s.x, s.y, s.radius || 12, G.groundZoneData.wall.reach); }
        }
      }
      if (!shut) shut = this.sealsPocket(x, y, d.reach); // T5: für JEDEN Block (auch ohne reach), sonst schließen Schlackeblöcke Taschen
      if (shut) {
        O.remove(k);
        this.wallsRefused++;
        return false;
      }
      this.covers.push({ k, def: d, life });
      if (this.particles) this.particles.burst('debris', x, y, 6, '#4a3a48');
      return true;
    }

    // Liegt neben einem gerade gesetzten Hindernis (Mitte x, y, Reichweite reach) eine abgeschlossene freie Tasche? Raster und Körper wie
    // die Arena-Prüfung (bossData.rules.terrain), Füllung ab dem sicheren Punkt des Raums. Nur im Turm-Raum, nur bei Ereignissen.
    sealsPocket(x, y, reach) {
      const O = G.obstacles;
      const T = G.bossData && G.bossData.rules && G.bossData.rules.terrain;
      if (!T || !O.active || O.safeX === undefined) return false;
      O.reachFill(O.safeX, O.safeY, T.body, T.grid, 0);
      const W = this.world;
      const cs = T.grid, span = Math.ceil((reach + 2 * cs) / cs), c0 = Math.floor(x / cs), r0 = Math.floor(y / cs);
      for (let rr = r0 - span; rr <= r0 + span; rr++) for (let cc = c0 - span; cc <= c0 + span; cc++) {
        const qx = (cc + 0.5) * cs, qy = (rr + 0.5) * cs;
        if (qx < 0 || qy < 0 || qx > W.width || qy > W.height) continue;
        if (!O.overlaps(qx, qy, T.body) && !O.reachHas(qx, qy)) return true;
      }
      return false;
    }

    // Boss-Gelände (bossKit) hat neben (x, y) eine Tasche geschlossen: Deckungsblöcke der Gegner in der Nähe nacheinander (nächster
    // zuerst) zerbrechen, bis keine Tasche mehr da ist → true. false: ohne nahe Blöcke bleibt eine Tasche (dann nimmt der Boss sein
    // Gelände zurück). Die Blöcke vergehen ohnehin nach wenigen Sekunden; der Kampf des Bosses bleibt unverändert.
    clearPocket(x, y, reach) {
      const O = G.obstacles;
      const lim = (reach + 240) * (reach + 240);
      while (this.sealsPocket(x, y, reach)) {
        let best = -1, bd = lim;
        for (let i = 0; i < this.covers.length; i++) {
          const c = this.covers[i];
          if (O.def[c.k] !== c.def) continue;
          const d2 = (c.def.x - x) * (c.def.x - x) + (c.def.y - y) * (c.def.y - y);
          if (d2 < bd) { bd = d2; best = i; }
        }
        if (best < 0) return false;
        const c = this.covers[best];
        O.remove(c.k);
        if (this.particles) this.particles.burst('debris', c.def.x, c.def.y, 8, '#4a3a48');
        this.covers.splice(best, 1); // Ereignis (selten), nicht je Takt
        this.pocketBreaks++;
      }
      return true;
    }

    _updateCovers(dt) {
      const O = G.obstacles;
      for (let i = this.covers.length - 1; i >= 0; i--) {
        const c = this.covers[i];
        c.life -= dt;
        if (c.life > 0 && O.def[c.k] === c.def) continue;
        if (O.def[c.k] === c.def) {
          O.remove(c.k);
          if (this.particles) this.particles.burst('debris', c.def.x, c.def.y, 8, '#4a3a48');
        }
        this.covers.splice(i, 1); // Ereignis (höchstens alle paar Sekunden), nicht je Takt
      }
    }

    // Raumwechsel/Ende: eigene Blöcke entfernen – nur, wenn der Platz noch genau diesen Block trägt (nie fremde Hindernisse)
    _clearCovers() {
      const O = G.obstacles;
      for (let i = 0; i < this.covers.length; i++) {
        const c = this.covers[i];
        if (O.room && O.def[c.k] === c.def) O.remove(c.k);
      }
      this.covers.length = 0;
    }

    get enemies() {
      return this.pool.active;
    }

    // Ohne Hindernisse wie Blitzstäbe (def.prop): zählen nicht als Gegner der Welle
    aliveCount() {
      return this.pool.active.length - this.props;
    }

    canSpawnMore() {
      return this.pool.active.length < this.maxAlive;
    }

    // ---------- Erzeugen ----------

    spawnEnemy(id, x, y, scaling, options) {
      const def = G.enemies[id];
      if (!def) throw new Error(`Unbekannter Gegnertyp: ${id}`);
      // Turm (0.7.1, Beschluss Nutzer): ist die Grenze voll, keine Teilung und keine Beschwörung. Bosse, Mini-Bosse, Hindernisse
      // (def.prop) und Boss-Mechanik (capFree, js/data/tower.js) sind ausgenommen; Wellen/Schübe prüfen canSpawnMore() selbst.
      if (this.capFree && options && this.aliveCount() >= this.maxAlive && !def.prop && def.category !== 'boss' && def.category !== 'miniboss' && this.capFree.indexOf(id) < 0) return null;
      const e = this.pool.acquire();
      if (!e) return null;
      if (G.obstacles.active) { // Turm-Raum: nie in einem Hindernis erscheinen (Welle, Schub, Beschwörung, Teilung, Boss)
        const free = this._spawnSpot(def, x, y, this._spawnFree); // frei, erreichbar, feste Gegner nie am Rand (Wege-Sicherung)
        x = free.x;
        y = free.y;
      }
      const isBossLike = def.category === 'boss' || def.category === 'miniboss';
      // Bosse/Mini-Bosse: eigenes Leben-Wachstum und Schaden ohne den Grundschaden-Faktor der Standardgegner
      const s = isBossLike && scaling.bossHpMult ? { hpMult: scaling.bossHpMult, damageMult: scaling.bossDamageMult || scaling.damageMult, rewardMult: scaling.rewardMult, itemLevel: scaling.itemLevel, rarityBoost: scaling.rarityBoost } : scaling;
      e.spawn(def, x, y, s, options);
      // Monstergruppe (0.8 W1): Beschworene erben die Gruppe des Beschwörers, Objekte (prop) haben keine
      // Gruppe (0.8 W1): Beschworene erben die ihres Beschwörers, außer def.ownGroup (nur der Schattenling)
      e.group = def.prop ? null : (def.ownGroup ? def.group : this._ownerGroup(options) || def.group) || null;
      if (this.affixes) {
        if (def.innate) this.affixes.innate(e, def.innate); // eingebaute Eigenschaft (Verderbter, T3 Teil 3), nie zusätzlich zufällig
        else this.affixes.roll(e, s, options);
      }
      if (def.prop) this.props++;
      if (isBossLike) this.featured = e;
      e.encounter = (options && options.encounter) || 1; // Begegnung mit diesem Boss im Lauf (0.7 WB0: ab der 2. kommt eine Fähigkeit früher)
      if (def.behavior === 'scripted') G.bossKit.attach(e, this); // eigener Turm-Boss (0.6 T4): Bausteine + Skript
      if (this.particles) this.particles.burst('spawn', x, y, isBossLike ? 30 : 8, def.visual.aura || null);
      if (def.category === 'boss' || def.intro) { // intro: Mini-Boss mit großem Auftritt (seit 0.4)
        if (this.audio) this.audio.play('bossAppear', def.category === 'boss' ? 1 : 0.8);
        if (this.camera) this.camera.shake(def.category === 'boss' ? 0.6 : 0.4);
        if (this.callbacks.onBossSpawn) this.callbacks.onBossSpawn(e);
      }
      return e;
    }

    // Gruppe des Beschwörers (options.ownerSerial), nur beim Erzeugen – nie im Takt
    _ownerGroup(options) {
      const serial = options && options.ownerSerial;
      if (!serial) return null;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) if (list[i].serial === serial) return list[i].group || null;
      return null;
    }

    // Lebende Gegner einer Familie (def.family, Teilung mit Deckel)
    countFamily(family) {
      let n = 0;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) if (list[i].alive && list[i].def.family === family) n++;
      return n;
    }

    // Turm-Eliten E4 (0.6 T4 A3): darf ein Gegner id jetzt erscheinen? cap { perType, max } – höchstens perType lebende Eliten
    // desselben Typs und max Eliten insgesamt. Andere Gegner immer.
    eliteAllowed(id, cap) {
      const d = G.enemies[id];
      if (!cap || !d || d.category !== 'elite') return true;
      let same = 0;
      let all = 0;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive || e.def.category !== 'elite') continue;
        all++;
        if (e.def === d) same++;
      }
      return same < cap.perType && all < cap.max;
    }

    countMinions(ownerSerial) {
      let n = 0;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) if (list[i].alive && list[i].ownerSerial === ownerSerial) n++;
      return n;
    }

    spawnHostile(x, y, angle, spec, damage, effect) {
      const h = this.hostile.acquire();
      if (!h) return;
      h.kind = spec.kind;
      h.color = spec.color;
      h.rim = spec.rim || ''; // optionaler Kontrastrand (B7-Gift)
      h.core = spec.core || '';
      h.x = h.prevX = x;
      h.y = h.prevY = y;
      h.angle = angle;
      h.vx = Math.cos(angle) * spec.speed;
      h.vy = Math.sin(angle) * spec.speed;
      h.radius = spec.radius;
      h.damage = damage;
      h.effect = effect;
      h.life = PROJECTILE_DISTANCE / spec.speed;
      h.gated = false; // schon durch ein Torring-Portal geflogen (0.7 WB7, bossPforte.js)
    }

    // blast: Explosion eines Entfesselten beim Tod (zählt in this.blasts)
    spawnGroundAoe(x, y, radius, delay, damage, effect, blast) {
      const g = this.groundAoes.acquire();
      if (!g) return;
      g.blast = !!blast;
      if (g.blast) this.blasts++;
      g.x = Math.max(0, Math.min(this.world.width, x));
      g.y = Math.max(0, Math.min(this.world.height, y));
      g.radius = radius;
      g.delay = delay;
      g.time = 0;
      g.damage = damage;
      g.effect = effect;
    }

    spawnEffect(kind, x, y, radius, duration, color) {
      const fx = this.effects.acquire();
      if (!fx) return;
      fx.kind = kind;
      fx.x = x;
      fx.y = y;
      fx.radius = radius;
      fx.time = 0;
      fx.duration = duration;
      fx.color = color;
    }

    onBossEnrage(e) {
      if (this.callbacks.onBossEnrage) this.callbacks.onBossEnrage(e);
    }

    // Phasenwechsel (def.phases): phase = Nummer der erreichten Schwelle (1, 2, …)
    onBossPhase(e, phase) {
      if (this.particles) this.particles.burst('spawn', e.x, e.y, 24, e.def.visual.aura || e.def.visual.accent || null);
      if (this.callbacks.onBossPhase) this.callbacks.onBossPhase(e, phase);
    }

    // ---------- Ziele: Spieler oder Verbündete (Patch 0.3) ----------

    // Aktuelles Ziel des Gegners; neue Wahl alle allies.retarget Sekunden oder wenn das Ziel weg ist.
    // Gewicht = Bedrohung ÷ Abstand (Spieler ×1,5, Verbündeter, der diesen Gegner angreift, ×1,3).
    // Bedrohung je Gestalt (0.5 C Teil 4b): `threat` in js/data/summons.js (Standard 1; Köder wie das Trugbild höher,
    // dann greifen Gegner sie bevorzugt an). Bosse und Mini-Bosse zielen immer auf den Spieler.
    // Unsichtbarer Spieler: normale Gegner nehmen Verbündete.
    targetFor(e, dt) {
      const p = this.player;
      const allies = this.allies;
      const cat = e.def.category;
      if (!allies || cat === 'boss' || cat === 'miniboss' || allies.active.length === 0) {
        e.target = p;
        return p;
      }
      const t = e.target;
      const valid = t === p || (t !== null && t.gen === e.targetGen && t.hpFrac > 0);
      e.retargetTimer -= dt;
      if (valid && e.retargetTimer > 0) return t;
      const A = allies.data.allies;
      e.retargetTimer = A.retarget * (0.8 + Math.random() * 0.4);
      let best = p;
      let bestScore = 0;
      if (!p.dead && !(p.invisibleTime > 0)) {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        bestScore = A.playerWeight / Math.max(40, Math.sqrt(dx * dx + dy * dy));
      }
      const list = allies.active;
      const r2 = A.aggroRange * A.aggroRange;
      const W = G.obstacles.walls; // Dungeon (0.10 D2c): Verbündete hinter einer Wand sind kein Ziel (Wegeraster führt zum Spieler)
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (s.hpFrac <= 0) continue;
        const dx = s.x - e.x;
        const dy = s.y - e.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        if (W && W.segment(e.x, e.y, s.x, s.y, 0) < 1) continue;
        const score = (s.lastTarget === e ? A.attackerWeight : 1) * (s.def.threat || 1) / Math.max(40, Math.sqrt(d2));
        if (score > bestScore) {
          bestScore = score;
          best = s;
        }
      }
      e.target = best;
      e.targetGen = best === p ? 0 : best.gen;
      return best;
    }

    // Schaden an ein Ziel (Spieler oder Verbündeter). Gibt den erlittenen Schaden zurück.
    damageTarget(t, amount, effect, attacker) {
      if (t === this.player) {
        if (attacker && attacker.bk) { const d = G.bossKit.classicHit(attacker, t, amount, effect); if (d !== null) return d; } // Welt-Boss (0.7 WB8): Mindestanteil
        return this.player.takeDamage(amount, effect, attacker);
      }
      return this.allies ? this.allies.damageAlly(t, amount, attacker || null) : 0;
    }

    // Flächenschaden: Spieler und alle Verbündeten im Kreis (Rand des Ziels zählt, Faktor für den Spielerradius)
    // move (optional, 0.7 WB9): Manöver-Id eines Welt-Bosses (Blitzkreuz) → Mindestanteil über bossKit.classicHit
    hitArea(x, y, radius, amount, effect, attacker, playerRadiusFactor, move) {
      const p = this.player;
      let dealt = 0;
      const pr = p.radius * (playerRadiusFactor === undefined ? 1 : playerRadiusFactor);
      const W = G.obstacles.walls; // Dungeon (0.10 D2d): hinter einer Wand kein Treffer
      const tol = G.DungeonWalls ? G.DungeonWalls.SIGHT_TOL : 0;
      if (!p.dead && (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) <= (radius + pr) * (radius + pr) && (!W || W.sees(x, y, p.x, p.y, tol))) {
        const nh = p.nextHit;
        if (nh) { nh.from = true; nh.fx = x; nh.fy = y; } // Herkunft für „Treffer von vorn“ (Talent Schildhaltung)
        const d = move && attacker && attacker.bk ? G.bossKit.classicHit(attacker, p, amount, effect, move) : null;
        dealt += d !== null ? d : p.takeDamage(amount, effect, move ? null : attacker);
      }
      if (move) attacker = null; // Blitzlinie eines Welt-Bosses: für Verbündete wie bisher ohne Angreifer (code-pruefer WB9)
      if (this.allies) {
        const list = this.allies.active;
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i];
          const r = radius + s.radius * (playerRadiusFactor === undefined ? 1 : playerRadiusFactor);
          if ((s.x - x) * (s.x - x) + (s.y - y) * (s.y - y) <= r * r && (!W || W.sees(x, y, s.x, s.y, tol))) dealt += this.allies.damageAlly(s, amount, attacker || null);
        }
      }
      return dealt;
    }

    // Erstes berührtes Ziel im Kreis (Spieler zuerst) – z. B. für Ansturm
    touching(x, y, radius) {
      const p = this.player;
      if (!p.dead && (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) <= (radius + p.radius) * (radius + p.radius)) return p;
      if (!this.allies) return null;
      const list = this.allies.active;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        const r = radius + s.radius;
        if ((s.x - x) * (s.x - x) + (s.y - y) * (s.y - y) <= r * r) return s;
      }
      return null;
    }

    // Turm-Überzeit (0.6): alle lebenden Gegner +step Tempo/Schaden je Stufe (linear, bezogen auf die Werte vor der ersten Stufe)
    overtime(step) {
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive || e.def.prop) continue;
        if (e.towerRage === 0) {
          e.rageSpeed = e.speed;
          e.rageDamage = e.damage;
        }
        e.towerRage++;
        e.speed = e.rageSpeed * (1 + step * e.towerRage);
        e.damage = e.rageDamage * (1 + step * e.towerRage);
      }
    }

    clear() {
      if (this.roster) this.roster.release(); // Dungeon (0.10 D2e): wache Raum-Gegner schlafen wieder, keiner geht verloren
      this.pool.releaseAll();
      this.hostile.releaseAll();
      this.groundAoes.releaseAll();
      this.effects.releaseAll();
      this.dying.releaseAll();
      this.featured = null;
      this.props = 0;
      this.blasts = 0;
      this.zones.clear();
      if (G.bossKit) G.bossKit.clear();
      this._clearCovers();
      const pl = this.portals.active;
      for (let i = 0; i < pl.length; i++) pl[i].src = pl[i].scaling = null;
      this.portals.releaseAll();
      this.sightScale = 1;
      this.sightOn = false;
      this.bossDark = 0;
    }

    // Explosion eines Entfesselten jetzt nicht möglich? Sie zählt zur Obergrenze von 36 Warnkreisen (worldHazards.busy)
    blastBlocked() {
      return !!this.hazards && this.hazards.busy(1);
    }

    // ---------- Tod & Belohnung ----------

    // Dungeon (0.10 D2e): Gegner ohne Tod, Belohnung und Effekt aus dem Spiel nehmen (Einschlafen, G.DungeonRoster).
    // Angekündigte Flächen enden wie beim Tod. Nie innerhalb der Schleife über pool.active aufrufen.
    stash(e) {
      const list = this.pool.active;
      const i = list.indexOf(e);
      if (i < 0) return false;
      this.zones.endOwner(e.serial);
      this.zones.cancelOwner(e.serial);
      if (e === this.featured) this.featured = null;
      if (e.def.prop) this.props--;
      e.dungeonRec = null;
      e.alive = false;
      this.pool.releaseAt(i);
      return true;
    }

    _handleDeath(e) {
      const def = e.def;
      if (e.dungeonRec) e.dungeonRec.dead = true; // Dungeon (0.10 D2e): Eintrag des Raums endet (G.DungeonRoster)
      this.zones.endOwner(e.serial); // Drehstrahl/Säge (ownerBound, T3 Teil 3) enden mit dem Gegner
      if (def.burst && e.hp <= 0) this.zones.cancelOwner(e.serial); // Kristall zerstört, bevor er platzt: Warnung weg
      if (def.onDeath && def.onDeath.zone) this.zones.add(def.onDeath.zone, e.x, e.y, e.x, e.y, e.damage * e.markDealt, 0); // Tod = Wolke
      if (def.behavior === 'scripted') { // eigener Turm-Boss: angekündigte Flächen verfallen, Kit gibt den Raum frei
        this.zones.cancelOwner(e.serial);
        G.bossKit.detach(e);
      }
      if (def.prop) { // Hindernis (Blitzstab): zerfällt ohne Belohnung, Talente und Quests merken nichts
        this.props--;
        this.spawnEffect('death', e.x, e.y, e.radius + 6, 0.35, def.visual.accent || def.visual.body);
        if (this.particles) this.particles.burst('stormSpark', e.x, e.y, 10);
        return;
      }
      if (e === this.featured) this.featured = null;
      if (this.hazards && (def.category === 'boss' || def.category === 'miniboss')) this.hazards.clearOwner(e.serial); // Wirbel, Wände
      if (!e.noReward) this._grantRewards(e);
      if (e.ownerSerial && !e.noReward && G.bossKit && G.bossKit.boss && G.bossKit.boss.serial === e.ownerSerial) G.bossKit.minionDied(e, this); // 0.7 WB5 Seelenernte
      if (e.affixCount > 0 && this.affixes) this.affixes.onDeath(e, this); // Entfesselt: explodiert / teilt sich

      if (def.onDeath && def.onDeath.split) {
        const s = def.onDeath.split;
        // T3 Teil 3: cap = höchstens so viele Gegner derselben Familie (def.family) gleichzeitig (Dimensionssplitter); Teile teilen sich nie weiter
        const room = s.cap ? Math.max(0, s.cap - this.countFamily(def.family)) : s.count;
        for (let k = 0; k < Math.min(s.count, room); k++) {
          const ang = (TAU * k) / s.count + Math.random();
          const part = this.spawnEnemy(s.minion, e.x + Math.cos(ang) * 12, e.y + Math.sin(ang) * 12, e.scaling, e.fodder ? FODDER_SPLIT : { summoned: e.summoned }); // Fußvolk-Splitter bleiben Fußvolk (0.6.1)
          if (part && e.group) part.group = e.group; // Teile erben die Gruppe (0.8 W1)
        }
      }

      if (def.category === 'boss' || def.category === 'miniboss') {
        // Diener des Bosses verschwinden mit ihm (ohne Belohnung)
        const list = this.pool.active;
        for (let i = 0; i < list.length; i++) {
          if (list[i].ownerSerial === e.serial && list[i].alive) {
            list[i].alive = false;
            list[i].noReward = true;
            if (list[i].def.burst) this.zones.cancelOwner(list[i].serial); // Ableger warnt schon: keine Wolke nach dem Bosstod
            this.spawnEffect('blink', list[i].x, list[i].y, list[i].radius + 8, 0.3, '#ffffff');
          }
        }
      }

      this._dissolve(e);
      // Bosse/Mini-Bosse zusätzlich: Trümmer, Rauch, Konfetti (wie bisher)
      if (this.particles && (def.category === 'boss' || def.category === 'miniboss')) {
        this.particles.burst('debris', e.x, e.y, 30, def.visual.body);
        this.particles.burst('smoke', e.x, e.y, 10);
        this.particles.burst('confetti', e.x, e.y, def.category === 'boss' ? 40 : 15);
      }
      if (this.audio) this.audio.play('enemyDeath', def.category === 'boss' ? 1.4 : 1);
      if (def.category === 'boss' && this.camera) this.camera.shake(0.7);
      if (def.category === 'boss' && this.callbacks.onBossDefeated) this.callbacks.onBossDefeated(e);
      if (this.callbacks.onKilled) this.callbacks.onKilled(e);
    }

    // Auflösen statt Verschwinden: Form schrumpft/verblasst (Pool dying) + Funken in Körper- und Akzentfarbe.
    // Anzahl der Funken fest je Effektqualität (feel.deathSparks), nicht zusätzlich mit der Dichte verrechnet.
    _dissolve(e) {
      const v = e.def.visual;
      const d = this.dying.acquire(); // Pool voll (sehr viele Tode auf einmal): nur Funken
      if (d) {
        d.def = e.def;
        d.x = e.x;
        d.y = e.y;
        d.r = e.radius;
        d.facing = e.facing;
        d.t = e.animTime;
        d.time = 0;
      }
      const P = this.particles;
      if (!P) return;
      const n = this.deathSparks;
      const sk = G.enemyVisuals.skinOf(e.def), sc = sk ? sk.colors(e.def.id) : null; // Dungeon-Aussehen (0.10 D3)
      const body = sc ? sc[0] : v.body, accent = sc ? sc[1] : v.accent || v.body;
      for (let k = 0; k < n; k++) P.emit('dissolve', e.x + (Math.random() - 0.5) * e.radius, e.y + (Math.random() - 0.5) * e.radius, k % 2 === 0 ? body : accent);
    }

    _grantRewards(e) {
      const r = e.def.rewards;
      const mult = e.scaling.rewardMult;
      // Beschworene Gegner: wenig XP, keine Beute (verhindert Farmen von Beschwörern)
      if (e.summoned) {
        this.progression.addXp(Math.max(1, Math.round(r.xp * mult * 0.25)));
        return;
      }
      const ar = this.affixes ? this.affixes.rewardFor(e) : null; // Entfesselt: etwas mehr XP/Glüglü, leicht höhere Drop-Chance
      this.progression.addXp(Math.max(1, Math.round(r.xp * mult * (ar ? ar.xp : 1))));

      if (Math.random() < r.glueglueChance) {
        const total = Math.max(1, Math.round(randInt(r.glueglue[0], r.glueglue[1]) * mult * (ar ? ar.glueglue : 1)));
        const pieces = e.def.bossReward ? e.def.bossReward.coinShower : 1;
        const per = Math.max(1, Math.floor(total / pieces));
        let rest = total;
        for (let k = 0; k < pieces && rest > 0; k++) {
          const value = k === pieces - 1 ? rest : Math.min(per, rest);
          rest -= value;
          this.pickups.spawn('coin', e.x, e.y, value, pieces > 1 ? 60 + e.radius : 0);
        }
      }
      if (Math.random() < r.healChance) this.pickups.spawn('heal', e.x, e.y, 0, 20);
      if (this.player.usesMana() && Math.random() < r.manaChance) this.pickups.spawn('mana', e.x, e.y, 0, 20);

      if (this.itemDropper) {
        // Boni: Welt (bessere Seltenheit) + Begleiter (mehr/bessere Items)
        const extra = this.dropBonusProvider ? this.dropBonusProvider() : null;
        const bonus = {
          chanceMult: (1 + (extra ? extra.chance : 0)) * (ar ? ar.dropChance : 1),
          rarityBoost: (e.scaling.rarityBoost || 0) + (extra ? extra.rarity : 0),
          table: e.borrowed && this.lootTableProvider ? this.lootTableProvider(e.def.category) : null, // Turm-Boss/Mini-Boss (T5)
          gear: e.borrowed && this.towerGearProvider ? this.towerGearProvider(e.def.category) : null, // Bereich der Turm-Ausrüstung (T5 Teil 2)
        };
        const items = this.itemDropper.rollDrops(e.def, e.scaling.itemLevel || 1, this.player.classId, bonus);
        for (let k = 0; k < items.length; k++) this.pickups.spawnItem(items[k], e.x, e.y, items.length > 1 ? 50 : 0);
      }
      if (this.materialDropper) {
        const mats = this.materialDropper(e.def, e);
        for (let k = 0; k < mats.length; k++) this.pickups.spawnMaterial(mats[k].id, mats[k].count, e.x, e.y, mats.length > 1 ? 40 : 0);
      }

      if (e.def.bossReward && e.def.bossReward.trophy && !e.borrowed) this.progression.addTrophy(e.def.id); // Turm: geliehen = keine Trophäe
    }

    // ---------- Update ----------

    update(dt) {
      const list = this.pool.active;
      const W = this.world.width;
      const H = this.world.height;
      const P = this.particles;
      const O = G.obstacles;
      this._renderTime += dt;
      if (this.auraCount > 0 || this._auraOn) { // Tempo-Aura (Wolkenreiter, 0.6 T3): Faktor für diesen Takt (einmal zurücksetzen, wenn keine mehr da ist)
        this._applyAuras();
        this._auraOn = this.auraCount > 0;
      }
      this.auraCount = 0;
      let sightWant = 1;
      if (O.walls) O.walls.flowFrom(this.player.x, this.player.y); // Dungeon-Wegeraster (0.10 D2c): neu nur beim Feldwechsel
      for (let i = list.length - 1; i >= 0; i--) {
        const e = list[i];
        if (e.alive) {
          if (O.active) this._obstacleBefore(e, dt);
          G.enemyAI.update(e, dt, this);
          if (O.active) this._obstacleAfter(e, dt);
          const def = e.def;
          if (def.aura) this.auraCount++;
          if (def.trail && e.alive && e.state === 'move' && (e.x !== e.prevX || e.y !== e.prevY)) { // Spur (Lavaspur der Magmaschnecke)
            e.trailTimer -= dt;
            if (e.trailTimer <= 0) {
              e.trailTimer = def.trail.every;
              this.zones.add(def.trail.zone, e.x, e.y, e.x, e.y, e.damage * e.markDealt, e.serial);
            }
          }
          if (e.affixCount > 0 && this.affixes) this.affixes.tick(e, dt, this);
          if (def.stealth) this._stealth(e, dt);
          if (def.sight && e.alive && def.sight < sightWant) sightWant = def.sight; // nur eine Quelle wirkt (kleinster Faktor, nie gestapelt)
          if (def.burst && !e.burstLaid && e.alive) { // Kristall: Platz-Warnung so legen, dass sie mit der Lebenszeit endet
            const tpl = def.burst;
            const warn = Math.max(G.groundZoneData.zones.minWarn, tpl.warn || 0);
            if (e.spawnAge >= def.lifetime - warn) {
              e.burstLaid = true;
              this.zones.add(tpl, e.x, e.y, e.x, e.y, e.damage * e.markDealt, e.serial, 'burst');
            }
          }
          e.spawnAge += dt;
          if (e.knockX !== 0 || e.knockY !== 0) {
            e.x = Math.max(e.radius, Math.min(W - e.radius, e.x + e.knockX * dt));
            e.y = Math.max(e.radius, Math.min(H - e.radius, e.y + e.knockY * dt));
            if (O.active && O.resolve(e, e.obsGhost > 0)) e.knockX = e.knockY = 0; // Rückstoß endet an der Säule (kein Zittern)
            const decay = Math.exp(-12 * dt);
            e.knockX *= decay;
            e.knockY *= decay;
            if (Math.abs(e.knockX) + Math.abs(e.knockY) < 2) e.knockX = e.knockY = 0;
          }
          // Elite-/Boss-Aura: aufsteigende Funken
          if (P) {
            const cat = e.def.category;
            if (cat === 'elite') P.maybe(dt * 6, 'aura', e.x + (Math.random() - 0.5) * e.radius * 2, e.y + e.radius * 0.4, '#ffd23f');
            else if (cat === 'miniboss' || cat === 'boss') P.maybe(dt * 10, 'aura', e.x + (Math.random() - 0.5) * e.radius * 2, e.y + e.radius * 0.4, cat === 'boss' ? e.def.visual.particle || '#ff5a3a' : '#ff7a3a'); // eigene Bosse: Farbe aus den Daten (Pyrkarun nie rot)
          }
        }
        if (!e.alive) {
          // _handleDeath hängt neue Gegner (Teilung) nur hinten an – e bleibt an Index i; releaseAt holt dann einen
          // frischen Teil an diese Stelle, der erst im nächsten Tick läuft (harmlos)
          this._handleDeath(e);
          this.pool.releaseAt(i);
        }
      }
      this._separate();
      if (O.active) {
        this._keepOffTrench();
        if (G.bossKit) G.bossKit.crumbleTick(dt, this); // bröckelnde Kanten (T4 A4): Zeitplan, Brüche, Ausweichen
        if (!O.walls) this._guardTime += dt; // im Dungeon ruht die Uhr (sonst riesiger Schritt beim ersten Takt im Turm)
        if (!O.walls && this._guardTime >= G.groundZoneData.reach.every) { // Wege-Sicherung (T3 Teil 3): höchstens alle every s; im Dungeon führt das Wegeraster
          this._guard(this._guardTime);
          this._guardTime = 0;
        }
      }
      this._updateHostile(dt);
      this._updateGroundAoes(dt);
      this.zones.update(dt);
      if (this.covers.length) this._updateCovers(dt);
      if (this.portals.active.length) this._updatePortals(dt);
      this._updateSight(sightWant, dt);
      this.dense = this.denseWarnings(); // einmal je Tick; render und worldHazards.renderGround lesen nur das Feld

      const fx = this.effects.active;
      for (let i = fx.length - 1; i >= 0; i--) {
        fx[i].time += dt;
        if (fx[i].time >= fx[i].duration) this.effects.releaseAt(i);
      }
      const dying = this.dying.active;
      const life = G.artStyle.feel.dissolve;
      for (let i = dying.length - 1; i >= 0; i--) {
        dying[i].time += dt;
        if (dying[i].time >= life) {
          dying[i].def = null;
          this.dying.releaseAt(i);
        }
      }
    }

    // Hindernisse (Turm-Raum): Durchlass nach dem Hängenbleiben zählt herunter. Endet erst, wenn der Gegner frei steht –
    // sonst gäbe es einen sichtbaren Ruck an die Kante.
    _obstacleBefore(e, dt) {
      if (e.obsGhost > 0) {
        e.obsGhost -= dt;
        if (e.obsGhost <= 0 && G.obstacles.overlaps(e.x, e.y, e.radius, true)) e.obsGhost = 0.1; // nur feste (Gräben schiebt resolve immer)
      }
      G.obstacles.decaySide(e, dt); // gemerkte Umgehungsseite nach 1 s ohne Kontakt vergessen
      e.jumped = false; // Sprung/Blinzeln in diesem Tick (enemyAI) – ausgenommen von _keepOffTrench
      e._obsX = e.x;
      e._obsY = e.y;
    }

    // Hängenbleiben: Gegner will laufen, wird von einem Hindernis umgeleitet oder geschoben und kommt seinem Ziel
    // STUCK_TIME s lang nicht näher (auch wenn er an Wänden hin- und herrutscht) → Durchlass. Frei laufende oder
    // kreisende Gegner (Fernkämpfer im Wunschabstand) zählen nie.
    _obstacleAfter(e, dt) {
      if (G.obstacles.walls) { // Dungeon (0.10 D2c): kein Durchlass – das Wegeraster führt um die Wände
        e.obsStuck = 0;
        e.obsBest = Infinity;
        e.obsGhost = 0;
        return;
      }
      const mx = e.x - e._obsX;
      const my = e.y - e._obsY;
      // kaum bewegt UND ein Hindernis berührt (im Pulk eingeklemmt ohne Säule zählt nicht)
      const pushed = e.moveWant > 0 && mx * mx + my * my < e.moveWant * e.moveWant * 0.0625 && G.obstacles.overlaps(e.x, e.y, e.radius + 6);
      if (e.state !== 'move' || e.moveWant <= 0 || e.obsGhost > 0 || (!e.obsHit && !pushed)) {
        e.obsStuck = 0;
        e.obsBest = Infinity;
        return;
      }
      const t = e.target || this.player;
      const d = Math.sqrt((t.x - e.x) * (t.x - e.x) + (t.y - e.y) * (t.y - e.y));
      if (d < e.obsBest - STUCK_GAIN) {
        e.obsBest = d;
        e.obsStuck = 0;
        return;
      }
      e.obsStuck += dt;
      if (e.obsStuck >= (pushed ? STUCK_TIME : DETOUR_TIME)) { // klemmt: 1,2 s; läuft einen Umweg ohne Annäherung: 4 s
        e.obsStuck = 0;
        e.obsBest = Infinity;
        e.obsSide = 0;
        e.obsLast = -1;
        e.obsGhost = GHOST_TIME;
      }
    }

    // Nie über einen Graben (Lava/Wasser/Abgrund) „schlüpfen“ (0.6 T3, Befund bruchstueckringe): Durchlass, Schieben im Pulk oder
    // Rückstoß dürfen einen Gegner nicht auf die andere Seite drücken – dann zurück an die Stelle vom Taktbeginn, Durchlass endet.
    // Sprung und Blinzeln (e.jumped) sind ausgenommen; sie landen über freeSpot immer frei.
    _keepOffTrench() {
      const O = G.obstacles;
      const list = this.pool.active;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive || e.jumped || e.def.behavior === 'static' || e.def.fixed) continue;
        if (e.x === e._obsX && e.y === e._obsY) continue;
        if (!O.crossesTrench(e._obsX, e._obsY, e.x, e.y)) continue;
        e.x = e._obsX;
        e.y = e._obsY;
        e.knockX = e.knockY = 0;
        e.obsGhost = 0;
        e.obsStuck = 0;
        e.obsBest = Infinity;
        this.trenchSaves++;
      }
    }

    // Gegner schieben sich gegenseitig und vom Spieler weg (keine Stapel)
    _separate() {
      const list = this.pool.active;
      const p = this.player;
      const O = G.obstacles;
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (!a.alive) continue;
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          if (!b.alive) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minD = a.radius + b.radius;
          const d2 = dx * dx + dy * dy;
          if (d2 >= minD * minD || d2 < 0.0001) continue;
          const d = Math.sqrt(d2);
          const overlap = minD - d;
          const ma = a.radius * a.radius;
          const mb = b.radius * b.radius;
          const pa = (overlap * mb) / (ma + mb);
          const pb = overlap - pa;
          const nx = dx / d;
          const ny = dy / d;
          if (a.state !== 'charge' && a.state !== 'leap' && a.def.behavior !== 'static' && !a.def.fixed) { // Blitzstäbe (und feste Gegner wie die Kristallmutter) bleiben stehen
            a.x -= nx * pa;
            a.y -= ny * pa;
          }
          if (b.state !== 'charge' && b.state !== 'leap' && b.def.behavior !== 'static' && !b.def.fixed) {
            b.x += nx * pb;
            b.y += ny * pb;
          }
          if (O.active) { // nie gegenseitig in eine Säule schieben
            O.resolve(a, a.obsGhost > 0);
            O.resolve(b, b.obsGhost > 0);
          }
        }
        if (a.state === 'charge' || a.def.behavior === 'static' || a.def.fixed) continue;
        const dx = a.x - p.x;
        const dy = a.y - p.y;
        const minD = a.radius + p.radius;
        const d2 = dx * dx + dy * dy;
        if (d2 < minD * minD && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          a.x += (dx / d) * (minD - d);
          a.y += (dy / d) * (minD - d);
          if (O.active) O.resolve(a, a.obsGhost > 0);
        }
      }
    }

    _updateHostile(dt) {
      const O = G.obstacles;
      const list = this.hostile.active;
      const p = this.player;
      const W = this.world.width;
      const H = this.world.height;
      for (let i = list.length - 1; i >= 0; i--) {
        const h = list[i];
        h.prevX = h.x;
        h.prevY = h.y;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.life -= dt;
        let wall = false;
        if (O.active) { // Deckung: Hindernisse fangen Gegnergeschosse ab (Strecke bis zum Aufprall kürzen)
          const t = O.shot(h.prevX, h.prevY, h.x, h.y); // fliegt über Gräben
          if (t < 1) {
            h.x = h.prevX + (h.x - h.prevX) * t;
            h.y = h.prevY + (h.y - h.prevY) * t;
            wall = true;
          }
        }
        if (!p.dead && segmentHitsCircle(h.prevX, h.prevY, h.x, h.y, p.x, p.y, h.radius + p.radius)) {
          if (p.nextHit) { p.nextHit.kind = 2; p.nextHit.from = true; p.nextHit.fx = h.prevX; p.nextHit.fy = h.prevY; } // Todesursache: Geschoss (0.6.1); Herkunft (0.9 P3)
          p.takeDamage(h.damage, h.effect);
          this.spawnEffect('hit', h.x, h.y, 10, 0.15, h.color);
          this.hostile.releaseAt(i);
          continue;
        }
        // Verbündete fangen Geschosse ebenfalls ab
        const ally = this.allies ? this._allyOnSegment(h) : null;
        if (ally) {
          this.allies.damageAlly(ally, h.damage, null);
          this.spawnEffect('hit', h.x, h.y, 10, 0.15, h.color);
          this.hostile.releaseAt(i);
          continue;
        }
        if (wall) {
          this.spawnEffect('hit', h.x, h.y, 10, 0.15, h.color);
          this.hostile.releaseAt(i);
          continue;
        }
        if (h.life <= 0 || h.x < -50 || h.y < -50 || h.x > W + 50 || h.y > H + 50) this.hostile.releaseAt(i);
      }
    }

    _allyOnSegment(h) {
      const list = this.allies.active;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (segmentHitsCircle(h.prevX, h.prevY, h.x, h.y, s.x, s.y, h.radius + s.radius)) return s;
      }
      return null;
    }

    _updateGroundAoes(dt) {
      const list = this.groundAoes.active;
      for (let i = list.length - 1; i >= 0; i--) {
        const g = list[i];
        g.time += dt;
        if (g.time < g.delay) continue;
        this.hitArea(g.x, g.y, g.radius, g.damage, g.effect, null, 0.5); // Spieler und Verbündete
        this.spawnEffect('slam', g.x, g.y, g.radius, 0.3, '#ff6a3a');
        if (this.particles) this.particles.burst('debris', g.x, g.y, 8, '#8a5a3a');
        if (this.camera && g.radius >= 70 && !g.blast) this.camera.shake(0.25); // große Bossangriffe
        if (g.blast) this.blasts--;
        this.groundAoes.releaseAt(i);
      }
    }

    // ---------- Darstellung ----------

    // Viele Warnungen gleichzeitig (Bodenflächen, Blitze, ausholende Gegner) → vereinfachte Warnform
    // (drawKit.warnCircle, artStyle.warn.denseFrom). Auch von worldHazards.renderGround genutzt, damit alle gleich aussehen.
    denseWarnings() {
      const list = this.pool.active;
      let n = this.groundAoes.active.length + this.zones.warnCount() + (this.hazards ? this.hazards.strikes.active.length : 0);
      if (G.bossKit && G.bossKit.live) n += G.bossKit.nWarn; // eigene Warnungen der Turm-Bosse zählen mit
      for (let i = 0; i < list.length; i++) if (list[i].state === 'windup' || list[i].state === 'charge') n++;
      const from = G.artStyle.warn.denseFrom;
      return n >= from[1] ? 2 : n >= from[0] ? 1 : 0; // Dichte-Stufe 0/1/2
    }

    render(ctx, alpha, viewX, viewY, viewW, viewH) {
      const margin = 120;
      const x0 = viewX - margin;
      const y0 = viewY - margin;
      const x1 = viewX + viewW + margin;
      const y1 = viewY + viewH + margin;

      const aoes = this.groundAoes.active;
      const list = this.pool.active;
      const dense = this.dense;

      // Bodenmarkierungen (unter allem)
      for (let i = 0; i < aoes.length; i++) G.enemyVisuals.drawGroundAoe(ctx, aoes[i], dense);
      this.zones.renderWarn(ctx, dense, this._renderTime); // Vorwarnungen der Bodenzonen (Flächen selbst: renderZones, darunter)
      if (G.bossKit && G.bossKit.live) G.bossKit.renderWarn(ctx, dense, this._renderTime); // eigene Warnformen der Turm-Bosse (0.6 T4)
      if (this.covers.length) this._renderWalls(ctx);

      G.enemyVisuals.beginFrame(this.flashRings);
      // Sterbende Gegner lösen sich auf (unter den lebenden)
      const dying = this.dying.active;
      const life = G.artStyle.feel.dissolve;
      for (let i = 0; i < dying.length; i++) {
        const d = dying[i];
        if (d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) continue;
        G.enemyVisuals.drawDying(ctx, d, d.time / life);
      }

      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive) continue;
        const x = e.prevX + (e.x - e.prevX) * alpha;
        const y = e.prevY + (e.y - e.prevY) * alpha;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        G.enemyVisuals.drawTelegraph(ctx, e, x, y, dense);
        G.enemyVisuals.draw(ctx, e, x, y);
        if (e !== this.featured) G.enemyVisuals.drawOverhead(ctx, e, x, y);
      }

      const shots = this.hostile.active;
      for (let i = 0; i < shots.length; i++) {
        const h = shots[i];
        const x = h.prevX + (h.x - h.prevX) * alpha;
        const y = h.prevY + (h.y - h.prevY) * alpha;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        G.enemyVisuals.drawProjectile(ctx, h, x, y);
      }

      const fx = this.effects.active;
      for (let i = 0; i < fx.length; i++) G.enemyVisuals.drawEffect(ctx, fx[i]);
    }
  }

  function segmentHitsCircle(ax, ay, bx, by, cx, cy, r) {
    const sx = bx - ax;
    const sy = by - ay;
    const len2 = sx * sx + sy * sy;
    let u = len2 > 0 ? ((cx - ax) * sx + (cy - ay) * sy) / len2 : 0;
    if (u < 0) u = 0;
    else if (u > 1) u = 1;
    const dx = ax + sx * u - cx;
    const dy = ay + sy * u - cy;
    return dx * dx + dy * dy <= r * r;
  }

  G.EnemySystem = EnemySystem;
})();
