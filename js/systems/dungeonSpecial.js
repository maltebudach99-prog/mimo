// Besondere Räume des Dungeons (0.10 D3, N4): Heiligtum, Händler, Truhen, rissige Wände, Fallen. Daten js/data/dungeonSpecial.js.
// Plan (plan): reine Daten aus Karte und Startwert, von G.placeDungeonProps vor den Steinen gesetzt (map.special).
// Laufzeit (DungeonSpecial): nur Regeln – Wirkungen (Heilen, Beute, Speichern, Texte) ruft sie über `on` in js/main.js auf.
// Verbrauchtes steht in lauf.verbraucht (Zahlen, Format 25 unverändert): h<Raum> Heiligtum, s<Raum> Truhe, r<Geheimkammer> Wand, g Geschenk.
// Fallen sind Bodenzonen (G.GroundZones, dieselben Warnungen wie überall); Gegner in der Fläche verlieren ebenfalls Leben.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const HOLD = 1; // Verbraucht-Wert

  // ---------- Plan ----------
  function plan(m, doorsOf) {
    const D = G.dungeonSpecialData, T = m.tile, S = m.size, out = { rooms: {}, solids: [], flat: [], cracks: [] };
    for (const R of m.rooms) {
      const x0 = R.x * T, y0 = R.y * T, cx = x0 + R.w * T / 2, cy = y0 + R.h * T / 2, wing = R.wing || 'mitte', seed = m.seed * 17 + R.id * 311;
      const solid = (p) => { p.wing = wing; p.room = R.id; p.seed = seed; p.fixed = true; out.solids.push(p); return p; };
      const flat = (kind, x, y, size, extra) => { const f = Object.assign({ kind, wing, x, y, size, seed, room: R.id }, extra); out.flat.push(f); return f; };
      if (R.type === 'heil') out.rooms[R.id] = { type: 'heil', x: cx, y: cy, art: flat('shrine', cx, cy, D.shrine.radius) };
      else if (R.type === 'haendler') {
        const A = D.trader;
        solid({ shape: 'rect', draw: 'stall', x: cx, y: cy + A.stall.dy, w: A.stall.w, h: A.stall.h });
        flat('rug', cx, cy + A.rug.dy, A.rug.w / 2, { w: A.rug.w, h: A.rug.h });
        out.rooms[R.id] = { type: 'haendler', x: cx, y: cy + A.rug.dy, inside: false };
      } else if (D.loot[R.type]) {
        const p = solid({ shape: 'rect', draw: 'chest', x: cx, y: cy, w: D.chest.w, h: D.chest.h, open: false });
        out.rooms[R.id] = { type: R.type, x: cx, y: cy, chest: p };
        if (R.type === 'falle') traps(m, R, doorsOf[R.id], out, flat, solid);
      }
    }
    for (const R of m.rooms) if (R.type === 'boss') { // Arena: Sonnenstein in der Mitte (Rückweg nach dem Siegel), Gitter in Varkalons Mauern
      const cx = (R.x + R.w / 2) * T, cy = (R.y + R.h / 2) * T;
      const art = { kind: 'stone', wing: R.wing || 'mitte', x: cx, y: cy, size: D.stone.radius, seed: m.seed * 17 + R.id * 311, room: R.id, on: false };
      out.flat.push(art);
      out.rooms[R.id] = { type: 'stein', x: cx, y: cy, art };
      if (R.boss === 'mortheos') { // vier gestürzte Steine auf den Diagonalen: Schallschatten beim Großen Geläut
        const d = D.bellStone.at * Math.SQRT1_2;
        for (let k = 0; k < 4; k++) out.solids.push({ shape: 'circle', draw: 'rock', id: 'stein-' + R.id + '-' + k, x: cx + (k & 1 ? d : -d), y: cy + (k & 2 ? d : -d), r: D.bellStone.r, wing: R.wing, room: R.id, seed: m.seed * 7 + R.id * 41 + k, fixed: true });
      }
      if (R.boss !== 'varkalon') continue;
      const E = m.edges.find((e) => e.kind === 'arena' && e.target === R.id), A = m.rooms[E.a], dx = Math.sign(A.cx - R.cx), dy = Math.sign(A.cy - R.cy), h = R.w * T / 2;
      for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        if (a === dx && b === dy) continue; // Türseite
        const w = a ? 34 : D.grate, hh = a ? D.grate : 34;
        out.solids.push({ shape: 'rect', draw: 'grate', id: 'gitter-' + R.id + '-' + (a + 1) + (b + 1), x: cx + a * (h - 17), y: cy + b * (h - 17), w, h: hh, side: a ? 1 : 0, wing: R.wing, room: R.id, seed: R.id, fixed: true });
      }
    }
    for (const E of m.edges) if (E.kind === 'riss') {
      let a = S, b = 0, c = S, d = 0;
      for (const i of E.gate) { const x = i % S, y = Math.floor(i / S); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
      out.cracks.push({ edge: E, room: E.target, x0: a * T, y0: c * T, x1: (b + 1) * T, y1: (d + 1) * T, hits: 0, at: -9, shake: 0 });
    }
    return out;
  }

  // Fallenraum: Platten im Raster (zwei Gruppen), zwei Strahlen zwischen den Plattenspalten. Danach wird geprüft, dass ein Weg frei
  // bleibt, den nie eine Falle trifft – von jeder Tür zu jeder Tür und zur Truhe; sonst fallen Fallen weg.
  function traps(m, R, doors, out, flat, solid) {
    const K = G.dungeonSpecialData.trap, T = m.tile, S = m.size, r = G.dungeonMap.rng((m.seed * 401 + R.id * 97 + 3) >>> 0);
    const x0 = R.x * T, y0 = R.y * T, w = R.w * T, h = R.h * T, cx = x0 + w / 2, cy = y0 + h / 2, plates = [], beams = [];
    const nx = Math.floor((R.w - 1) / K.step), ny = Math.floor((R.h - 1) / K.step), ox = cx - (nx - 1) * K.step * T / 2, oy = cy - (ny - 1) * K.step * T / 2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = ox + i * K.step * T, y = oy + j * K.step * T, skip = r() > K.chance;
      if (skip || Math.hypot(x - cx, y - cy) < 130) continue;
      if (doors.some((d) => Math.hypot((d % S + 0.5) * T - x, (Math.floor(d / S) + 0.5) * T - y) < 150)) continue;
      plates.push({ x, y, group: (i + j) % 2 });
    }
    while (plates.length > K.max) plates.splice(Math.floor(r() * plates.length), 1);
    for (const s of [-1, 1]) { // Strahl senkrecht zwischen zwei Spalten links und rechts der Mitte, einmal oben, einmal unten offen
      const x = cx + s * (nx % 2 ? 1.5 : 1) * K.step * T * (nx % 2 ? 1 : 1), a = y0 + 0.9 * T, b = y0 + h - 0.9 * T, gap = K.beamGap * T;
      if (x - x0 < 1.5 * T || x0 + w - x < 1.5 * T) continue;
      const q = s < 0 ? { x, y: a, y2: b - gap } : { x, y: a + gap, y2: b };
      if (doors.some((d) => Math.abs((d % S + 0.5) * T - x) < 130 && Math.min(Math.abs((Math.floor(d / S) + 0.5) * T - q.y), Math.abs((Math.floor(d / S) + 0.5) * T - q.y2)) < 130)) continue;
      beams.push(q);
    }
    while (!safe(m, R, doors, plates, beams)) { if (beams.length) beams.pop(); else if (plates.length) plates.pop(); else break; }
    for (const p of plates) flat('plate', p.x, p.y, K.plate / 2);
    for (const b of beams) {
      flat('lane', b.x, (b.y + b.y2) / 2, (b.y2 - b.y) / 2, { h: b.y2 - b.y });
      solid({ shape: 'circle', draw: 'emitter', x: b.x, y: b.y, r: 23 });
      solid({ shape: 'circle', draw: 'emitter', x: b.x, y: b.y2, r: 23 });
    }
    out.rooms[R.id].plates = plates;
    out.rooms[R.id].beams = beams;
    out.rooms[R.id].t = 0;
  }

  // Trifft irgendeine Falle je diesen Punkt (Spieler mit Sicherheitsabstand)?
  function danger(x, y, plates, beams) {
    const K = G.dungeonSpecialData.trap;
    for (const p of plates) if (Math.hypot(x - p.x, y - p.y) < K.spike.radius + K.sure) return true;
    for (const b of beams) { const dy = y < b.y ? b.y - y : y > b.y2 ? y - b.y2 : 0; if (Math.hypot(x - b.x, dy) < K.beam.radius + K.sure) return true; }
    return false;
  }

  function safe(m, R, doors, plates, beams) {
    const C = G.dungeonSpecialData.chest, T = m.tile, S = m.size, g = 16, nx = R.w * T / g, ny = R.h * T / g, x0 = R.x * T, y0 = R.y * T;
    const cx = x0 + R.w * T / 2, cy = y0 + R.h * T / 2, ok = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + (i + 0.5) * g, y = y0 + (j + 0.5) * g;
      const wall = x - x0 < 18 || y - y0 < 18 || x0 + R.w * T - x < 18 || y0 + R.h * T - y < 18, box = Math.abs(x - cx) < C.w / 2 + 18 && Math.abs(y - cy) < C.h / 2 + 18;
      const post = beams.some((b) => Math.hypot(x - b.x, y - b.y) < 42 || Math.hypot(x - b.x, y - b.y2) < 42);
      if (!wall && !box && !post && !danger(x, y, plates, beams)) ok[j * nx + i] = 1;
    }
    const at = (x, y) => { // nächste sichere Zelle
      let best = -1, bd = 60;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (ok[j * nx + i]) { const d = Math.hypot(x0 + (i + 0.5) * g - x, y0 + (j + 0.5) * g - y); if (d < bd) { bd = d; best = j * nx + i; } }
      return best;
    };
    const goals = doors.map((d) => at((d % S + 0.5) * T, (Math.floor(d / S) + 0.5) * T)).concat([at(cx, cy + C.h / 2 + 26)]);
    if (goals.indexOf(-1) >= 0) return false;
    const seen = new Uint8Array(nx * ny), q = [goals[0]];
    seen[goals[0]] = 1;
    for (let k = 0; k < q.length; k++) { const i = q[k] % nx, j = (q[k] - i) / nx; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, n = v * nx + u; if (u >= 0 && v >= 0 && u < nx && v < ny && ok[n] && !seen[n]) { seen[n] = 1; q.push(n); } } }
    return goals.every((n) => seen[n]);
  }

  // ---------- Laufzeit ----------
  class DungeonSpecial {
    // on: { heal(hp, mana), gift(anteil), shop() → geöffnet?, loot(art) , cracked(riss), hitCrack(riss, x, y), save(), changed(raum, x, y) }
    constructor(map, used, on) {
      this.map = map;
      this.S = map.special;
      this.used = used || {};
      this.on = on;
      this.time = 0;
      for (const id in this.S.rooms) {
        const q = this.S.rooms[id];
        if (q.chest) q.chest.open = !!this.used['s' + id];
        if (q.type === 'stein') q.art.on = false; // main.js setzt es nach dem Siegel (stone)
        if (q.type === 'heil') q.art.used = !!this.used['h' + id];
        q.key = (q.type === 'heil' ? 'h' : 's') + id;
        if (q.plates) this._reset(q);
        q.inside = true; // beim Fortsetzen auf dem Teppich nicht sofort öffnen
      }
    }

    update(dt, player, sys, damage) {
      this.time += dt;
      const m = this.map, D = G.dungeonSpecialData, i = Math.floor(player.y / m.tile) * m.size + Math.floor(player.x / m.tile);
      for (const c of this.S.cracks) if (c.shake > 0) c.shake -= dt;
      const id = m.roomOf[i], q = id >= 0 ? this.S.rooms[id] : null;
      if (this.trapRoom && this.trapRoom !== q) this._rest();
      if (!q || player.dead) return;
      const dx = player.x - q.x, dy = player.y - q.y;
      if (q.type === 'heil') {
        if (!this.used[q.key] && dx * dx + dy * dy < D.shrine.use * D.shrine.use && this.on.needs()) {
          this.used[q.key] = HOLD;
          q.art.used = true;
          this.on.heal(D.shrine.heal, D.shrine.mana, q.x, q.y);
          this.on.changed(q.x, q.y, D.shrine.radius + 20);
          this.on.save();
        }
        return;
      }
      if (q.type === 'stein') { // Sonnenstein: bringt zum Eingang zurück (erst nach dem Siegel, nie direkt nach dem Auftauchen)
        const on = q.art.on && dx * dx + dy * dy < D.stone.use * D.stone.use;
        if (!on) q.inside = false;
        else if (!q.inside) { q.inside = true; this.on.travel(q.x, q.y); }
        return;
      }
      if (q.type === 'haendler') {
        const A = D.trader, on = Math.abs(dx) < A.rug.w / 2 && Math.abs(dy) < A.rug.h / 2;
        if (!on) q.inside = false;
        else if (!q.inside && this.calm(sys, player, A.calm)) {
          q.inside = this.on.shop();
          if (!q.inside) return; // gerade kein Fenster möglich: gleich noch einmal
          if (!this.used.g && player.hp < player.maxHp) { this.used.g = HOLD; this.on.gift(A.gift, q.x, q.y); this.on.save(); }
        }
        return;
      }
      if (q.chest && !this.used[q.key]) {
        const C = D.chest, ex = Math.max(0, Math.abs(dx) - C.w / 2), ey = Math.max(0, Math.abs(dy) - C.h / 2), reach = player.radius + C.reach;
        const near = ex * ex + ey * ey < reach * reach, left = near ? C.rooms - this.on.cleared() : 0;
        if (left > 0) { if (this.time - (this.told || -9) > 4) { this.told = this.time; this.on.locked(left); } } // noch versiegelt
        else if (near) { // Beute und Markierung im selben Takt, dann einmal speichern
          this.used[q.key] = HOLD;
          q.chest.open = true;
          this.on.loot(q.type, q.x, q.y);
          this.on.changed(q.x, q.y, 80);
          this.on.save();
        }
      }
      if (q.type === 'falle') this._traps(q, dt, sys, damage);
    }

    calm(sys, p, d) {
      const l = sys.enemies;
      for (let k = 0; k < l.length; k++) { const e = l[k]; if (e.alive && (e.x - p.x) * (e.x - p.x) + (e.y - p.y) * (e.y - p.y) < d * d) return false; }
      return true;
    }

    _reset(q) {
      q.t = 0;
      for (const p of q.plates) p.at = p.up = undefined;
      for (const b of q.beams) b.at = undefined;
    }

    _rest() { // Raum verlassen: Fallen ruhen und beginnen beim nächsten Mal von vorn
      this._reset(this.trapRoom);
      this.trapRoom = null;
    }

    _beat(q, dt, period, off) { // fällt in diesen Takt ein Auslösen?
      const t1 = q.t - G.dungeonSpecialData.trap.start;
      return t1 >= off && Math.floor((t1 - off) / period) > Math.floor((t1 - dt - off) / period);
    }

    // Fallen laufen nur, solange der Spieler im Raum ist; die erste Warnung kommt start s nach dem Betreten
    _traps(q, dt, sys, damage) {
      const K = G.dungeonSpecialData.trap;
      this.trapRoom = q;
      q.t += dt;
      const dmg = K.damage * damage;
      for (let g = 0; g < 2; g++) if (this._beat(q, dt, K.period, g * K.period / 2)) for (const p of q.plates) if (p.group === g) { sys.zones.add(K.spike, p.x, p.y, p.x, p.y, dmg, 0); p.at = q.t; }
      for (let k = 0; k < q.beams.length; k++) if (this._beat(q, dt, K.beamPeriod, k * K.beamPeriod / 2)) { const b = q.beams[k]; sys.zones.add(K.beam, b.x, b.y, b.x, b.y2, dmg, 0); b.at = q.t; b.hit = false; }
      // Gegner in derselben Fläche: einmal je Auslösen
      for (const p of q.plates) if (p.at !== undefined && q.t - p.at >= K.spike.warn) { this._hurt(sys, p.x, p.y, p.x, p.y, K.spike.radius); p.at = undefined; p.up = q.t; }
      for (const b of q.beams) if (b.at !== undefined && q.t - b.at >= K.beam.warn) { this._hurt(sys, b.x, b.y, b.x, b.y2, K.beam.radius); b.at = undefined; }
    }

    _hurt(sys, x, y, x2, y2, r) {
      const l = sys.enemies, K = G.dungeonSpecialData.trap;
      for (let k = 0; k < l.length; k++) {
        const e = l[k];
        if (!e.alive) continue;
        const qy = Math.max(y, Math.min(y2, e.y)), q = r + e.radius * 0.5;
        if ((e.x - x) * (e.x - x) + (e.y - qy) * (e.y - qy) < q * q) e.takeDamage(e.maxHp * K.enemy);
      }
    }

    // Treffer des Spielers an einer rissigen Wand (js/systems/combat.js → DungeonWalls.strike): Kreis um (x, y), wahlweise Bogen
    strike(x, y, r, angle, half) {
      for (const c of this.S.cracks) {
        if (c.broken) continue;
        const qx = Math.max(c.x0, Math.min(c.x1, x)), qy = Math.max(c.y0, Math.min(c.y1, y)), dx = qx - x, dy = qy - y, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r + 6) continue;
        if (half !== undefined && d > 24) { let a = Math.atan2(dy, dx) - angle; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > half + 0.5) continue; }
        if (d > 8 && this.map.propBlock && G.obstacles.walls && G.obstacles.walls.segment(x, y, x + dx * (d - 7) / d, y + dy * (d - 7) / d, 0) < 1) continue; // andere Wand dazwischen
        if (this.time - c.at < G.dungeonSpecialData.crack.gap) continue;
        c.at = this.time;
        c.hits++;
        c.shake = 0.15;
        this.on.hitCrack(c, qx, qy);
        if (c.hits >= G.dungeonSpecialData.crack.hits) this.open(c, false);
      }
    }

    // Siegel geholt: Sonnenstein der Arena leuchtet; standing = Spieler steht vielleicht darauf (erst weggehen)
    stone(room) {
      const q = this.S.rooms[room];
      if (!q || q.type !== 'stein' || q.art.on) return;
      q.art.on = true;
      q.inside = true;
      this.on.changed(q.x, q.y, 80);
    }

    open(c, silent) {
      c.broken = true;
      this.used['r' + c.room] = HOLD;
      this.on.cracked(c, silent);
      if (!silent) this.on.save();
    }

    // Fortgesetzter Lauf: schon zerschlagene Wände öffnen
    restore() {
      for (const c of this.S.cracks) if (this.used['r' + c.room] && !c.broken) this.open(c, true);
    }
  }

  G.DungeonSpecial = DungeonSpecial;
  G.dungeonSpecial = { plan, danger, safe };
})();
