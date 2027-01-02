// Steine im Weg und Schmuck der Dungeon-Räume (0.10 D3b): Anordnung aus dem Startwert (eigener Zufall je Raum, nie Math.random).
// Daten: js/data/dungeonLook.js (G.dungeonProps). Ergebnis an der Karte (reine Daten, nur beim Betreten):
//   map.props      [{ draw, wing, room, shape, x, y, r | w, h, seed, corner? }] – Einträge für G.obstacles.setRoom (ein System, kein zweites)
//   map.propBlock  Uint8Array je Kachel: 1 = Kachelmitte für Körper bis body px durch einen Stein belegt (Wegeraster, Gegnerplätze)
//   map.flat       flacher Schmuck ohne Kollision [{ kind, wing, x, y, size, seed }]
// Regeln: Türen, Raummitte, Gänge und Arenen bleiben frei; zwischen zwei Steinen minGap; zur Wand wallGap oder bündig in der Ecke.
// Nach jedem Stein wird geprüft, dass der Raum zusammenhängend bleibt – sonst fällt er weg.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const between = (r, a) => a[0] + r() * (a[1] - a[0]);
  const wingOf = (R) => R.wing || 'mitte';

  // Türkacheln je Raum: Raumkacheln, an die ein Gang (oder eine Sperre) grenzt
  function doorTiles(m) {
    const out = m.rooms.map(() => []);
    const S = m.size;
    for (const E of m.edges) for (const i of E.tiles) {
      for (const d of [1, -1, S, -S]) {
        const id = m.roomOf[i + d];
        if (id >= 0 && out[id].indexOf(i + d) < 0) out[id].push(i + d);
      }
    }
    return out;
  }

  function hits(p, x, y, r) { // berührt der Kreis den Stein?
    if (p.shape === 'circle') { const q = r + p.r; return (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) < q * q; }
    const dx = Math.max(0, Math.abs(x - p.x) - p.w / 2), dy = Math.max(0, Math.abs(y - p.y) - p.h / 2);
    return dx * dx + dy * dy < r * r;
  }

  function mark(m, p, body, set) { // belegte Kachelmitten eines Steins
    const T = m.tile, S = m.size;
    const hw = (p.shape === 'circle' ? p.r : p.w / 2) + body, hh = (p.shape === 'circle' ? p.r : p.h / 2) + body;
    for (let y = Math.floor((p.y - hh) / T); y <= Math.floor((p.y + hh) / T); y++) for (let x = Math.floor((p.x - hw) / T); x <= Math.floor((p.x + hw) / T); x++) {
      if (hits(p, (x + 0.5) * T, (y + 0.5) * T, body)) set(y * S + x);
    }
  }

  // Alle freien Kacheln des Raums hängen zusammen (4 Nachbarn), und keine Türkachel ist belegt
  function connected(m, R, doors, block) {
    const S = m.size;
    let total = 0, start = -1;
    for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) {
      const i = y * S + x;
      if (m.roomOf[i] === R.id && !block[i]) { total++; if (start < 0) start = i; }
    }
    for (const d of doors) if (block[d]) return false;
    if (start < 0) return false;
    const seen = new Set([start]), q = [start];
    for (let h = 0; h < q.length; h++) for (const d of [1, -1, S, -S]) {
      const j = q[h] + d;
      if (m.roomOf[j] === R.id && !block[j] && !seen.has(j)) { seen.add(j); q.push(j); }
    }
    return q.length === total;
  }

  function place(m) {
    const P = G.dungeonProps, T = m.tile, S = m.size;
    const block = new Uint8Array(S * S);
    const props = [], flat = [];
    m.propBlock = block;
    const doorsOf = doorTiles(m);
    const special = m.special = G.dungeonSpecial.plan(m, doorsOf); // Heiligtum, Händler, Truhen, Fallen (js/systems/dungeonSpecial.js)
    for (const f of special.flat) flat.push(f);
    for (const R of m.rooms) {
      const r = G.dungeonMap.rng((m.seed * 131 + R.id * 7919 + 17) >>> 0);
      const wing = wingOf(R), doors = doorsOf[R.id], mine = [];
      const x0 = R.x * T, y0 = R.y * T, x1 = x0 + R.w * T, y1 = y0 + R.h * T, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const size = (p) => (p.shape === 'circle' ? p.r : Math.hypot(p.w, p.h) / 2);
      const fits = (p) => {
        const s = size(p);
        for (const d of doors) if (hits(p, (d % S + 0.5) * T, (Math.floor(d / S) + 0.5) * T, P.doorClear)) return false;
        if (hits(p, cx, cy, P.centerClear)) return false;
        if (R.id === 0 && hits(p, m.start.x, m.start.y, P.centerClear)) return false; // Startpunkt südlich der Eingangsmitte
        for (const o of mine) if (Math.hypot(o.x - p.x, o.y - p.y) < s + size(o) + P.minGap) return false;
        return true;
      };
      const put = (p) => { // setzen, wenn der Raum zusammenhängend bleibt
        const got = [];
        mark(m, p, P.body, (i) => { if (!block[i]) { block[i] = 1; got.push(i); } });
        if (!connected(m, R, doors, block)) { for (const i of got) block[i] = 0; return false; }
        mine.push(p);
        props.push(p);
        return true;
      };
      for (const p of special.solids) if (p.room === R.id) { mark(m, p, P.body, (i) => { block[i] = 1; }); mine.push(p); props.push(p); } // feste Stücke zuerst
      if (!R.round && !P.noCorner[R.type]) for (let k = 0; k < 4; k++) { // Geröll bündig in den Ecken
        const chance = r(), rad = between(r, P.corner.r), seed = Math.floor(r() * 1e9);
        if (chance > P.cornerChance) continue;
        const px = k & 1 ? x1 - rad * P.corner.inset : x0 + rad * P.corner.inset, py = k & 2 ? y1 - rad * P.corner.inset : y0 + rad * P.corner.inset;
        const p = { shape: 'circle', draw: P.corners[wing], wing, room: R.id, x: px, y: py, r: rad, seed, corner: k + 1 };
        if (fits(p)) put(p);
      }
      const side = Math.min(R.w, R.h);
      const range = P.rooms[R.type] || P.count.find((c) => side <= c.max).n;
      const want = range[0] + Math.floor(r() * (range[1] - range[0] + 1));
      const kinds = P.wings[wing], sum = kinds.reduce((a, k) => a + k.weight, 0);
      for (let n = 0, t = 0; n < want && t < P.tries; t++) {
        let pick = r() * sum, K = kinds[0];
        for (const k of kinds) { if (pick < k.weight) { K = k; break; } pick -= k.weight; }
        if (kinds[0].first > n && t < P.tries / 2) K = kinds[0]; // Erkennungszeichen zuerst
        const scale = 0.92 + r() * 0.2, hw = (K.r || K.w / 2) * scale + P.wallGap, hh = (K.r || K.h / 2) * scale + P.wallGap;
        const px = x0 + hw + r() * (R.w * T - 2 * hw), py = y0 + hh + r() * (R.h * T - 2 * hh), seed = Math.floor(r() * 1e9);
        if (R.w * T < 2 * hw || R.h * T < 2 * hh) continue;
        const p = K.r ? { shape: 'circle', draw: K.draw, wing, room: R.id, x: px, y: py, r: K.r * scale, seed }
          : { shape: 'rect', draw: K.draw, wing, room: R.id, x: px, y: py, w: K.w * scale, h: K.h * scale, seed };
        if (fits(p) && put(p)) n++;
      }
      const edge = (in0, in1) => { // Stelle an einer Raumwand, in0…in1 px nach innen
        const d = in0 + r() * (in1 - in0), s = Math.floor(r() * 4), u = r();
        return s < 2 ? [x0 + u * (x1 - x0), s ? y1 - d : y0 + d] : [s === 2 ? x0 + d : x1 - d, y0 + u * (y1 - y0)];
      };
      addFlat(flat, r, wing, R.w * R.h, 1, (kind) => {
        if (kind === 'mosaic') return edge(30, 110); // Mosaikbänder nur am Rand (b18)
        const q = [x0 + 20 + r() * (R.w * T - 40), y0 + 20 + r() * (R.h * T - 40)];
        return kind === 'puddle' && Math.hypot(q[0] - cx, q[1] - cy) < P.puddleClear ? edge(50, 130) : q;
      }, m);
      if (!R.round) for (let n = Math.floor(2 * (R.w + R.h) * T / P.rim); n > 0; n--) { // Randgeröll
        const [x, y] = edge(8, 30), i = Math.floor(y / T) * S + Math.floor(x / T), seed = Math.floor(r() * 1e9);
        if (m.roomOf[i] !== R.id || doors.indexOf(i) >= 0) continue;
        flat.push({ kind: 'rim', wing, x, y, size: 26, seed, along: Math.min(x - x0, x1 - x) > Math.min(y - y0, y1 - y) });
      }
    }
    for (let k = 0; k < m.edges.length; k++) { // Gänge: nur Schmuck
      const E = m.edges[k], r = G.dungeonMap.rng((m.seed * 211 + k * 6007 + 5) >>> 0);
      const A = m.rooms[E.a], B = m.rooms[E.b];
      addFlat(flat, r, wingOf(A), E.tiles.length / 2, G.dungeonProps.flat.corridor, () => tilePoint(E.tiles[Math.floor(r() * E.tiles.length / 2)], r, m), m);
      addFlat(flat, r, wingOf(B), E.tiles.length / 2, G.dungeonProps.flat.corridor, () => tilePoint(E.tiles[Math.floor((1 + r()) * E.tiles.length / 2)], r, m), m);
    }
    m.props = props;
    m.flat = flat;
    return props;
  }

  const tilePoint = (i, r, m) => [(i % m.size + r()) * m.tile, (Math.floor(i / m.size) + r()) * m.tile];
  const FLAT_SIZE = { pebbles: [14, 30], puddle: [26, 52], mosaic: [60, 120], moss: [24, 52], shards: [16, 34] };
  function addFlat(out, r, wing, tiles, dense, at, m) {
    const F = G.dungeonProps.flat[wing];
    for (const kind in F) {
      const want = tiles / 100 * F[kind] * dense;
      for (let n = Math.floor(want + r()); n > 0; n--) {
        const [x, y] = at(kind), size = between(r, FLAT_SIZE[kind]), seed = Math.floor(r() * 1e9);
        const t = m.grid[Math.floor(y / m.tile) * m.size + Math.floor(x / m.tile)];
        if (t !== G.dungeonData.tiles.floor) continue;
        if (kind === 'puddle' && m.propBlock[Math.floor(y / m.tile) * m.size + Math.floor(x / m.tile)]) continue; // keine Pfütze unter einem Stein
        if (kind === 'puddle' || kind === 'mosaic') { // Großes nie übereinander
          let hit = false;
          for (let k = out.length - 1; k >= 0 && k > out.length - 60 && !hit; k--) { const o = out[k]; hit = (o.kind === 'puddle' || o.kind === 'mosaic') && Math.hypot(o.x - x, o.y - y) < o.size + size + 20; }
          if (hit) continue;
        }
        out.push({ kind, wing, x, y, size, seed });
      }
    }
  }

  // Berührt der Kreis einen Stein der Karte? (Gegnerplätze, nur beim Betreten)
  G.dungeonPropHit = (m, x, y, r) => !!m.props && m.props.some((p) => hits(p, x, y, r));
  G.placeDungeonProps = place;
})();
