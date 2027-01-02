// Dungeon-Karte „Versunkene Sonnenzitadelle“ (0.10, Etappe D2a): Erzeuger aus dem Versuch D1 (entwurf/0.10-dungeon/versuch/gen.js).
// Werte in js/data/dungeon.js (G.dungeonData), Plan docs/patch-0.10-dungeon-plan.md Abschnitt 2.
// Ein Startwert ergibt immer dieselbe Karte: eigener Zufall aus dem Startwert, nie Math.random.
//
// Aufbau: Makroraster n × n Zellen à cell Kacheln. Mitte = Eingang mit Siegeltor nach Norden (Aurelith), Vorhof im Süden.
// Vier Flügel wachsen als Baum (höchstens eine Schleife) in ihren Vierteln; die Wächter-Arena ist das tiefste Ende des Flügels
// und hat nur eine Tür. Geheimkammern hängen über eine rissige Wand an einem Raum.
//
// G.dungeonMap.generate(seed) → Karte (reine Daten, nur beim Betreten, nie im Spieltakt):
//   { seed, tile, cell, n, size, grid: Uint8Array (Kachelart je Kachel), roomOf: Int16Array (Raum-Index je Kachel, −1 = kein Raum),
//     rooms: [{ id, type, cx, cy, wing, depth, x, y, w, h, round, boss? }], edges: [{ a, b, kind, tiles, door, gate?, target? }],
//     start: { x, y } (px) }
// G.dungeonMap.flood(map, fromTile, open) → Uint8Array (1 = erreichbar); open = { Kachelart: 1 } der begehbaren Arten.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // Zufall aus dem Startwert (mulberry32): gleiche Folge auf jedem Rechner
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  function shuffle(r, a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  const inWing = (W, x, y) => x >= W.x[0] && x <= W.x[1] && y >= W.y[0] && y <= W.y[1];

  function generate(seed) {
    const D = G.dungeonData;
    for (let attempt = 0; attempt < D.map.attempts; attempt++) {
      const m = tryGen(D, seed, attempt);
      if (m) return m;
    }
    throw new Error('Kein gültiger Dungeon-Plan für Startwert ' + seed);
  }

  function tryGen(D, seed, attempt) {
    const N = D.map.n;
    const C = D.counts;
    const r = rng(seed * 7919 + attempt * 104729 + 13);
    const cellRoom = new Int16Array(N * N).fill(-1);
    const rooms = [];
    const edges = [];
    const add = (type, cx, cy, wing, depth) => {
      const id = rooms.length;
      rooms.push({ id, type, cx, cy, wing: wing || null, depth: depth || 0 });
      cellRoom[cy * N + cx] = id;
      return id;
    };
    const link = (a, b, kind) => edges.push({ a, b, kind });
    const free = (x, y) => x >= 0 && y >= 0 && x < N && y < N && cellRoom[y * N + x] < 0;
    const nFight = ri(r, C.fight[0], C.fight[1]);
    const nSecret = ri(r, C.secret[0], C.secret[1]);
    const nSpecial = ri(r, C.special[0], C.special[1]);
    if (1 + nFight + D.wings.length + 1 + C.shrine + nSecret + nSpecial > D.map.maxRooms) return null; // Eingang + Kampf + Wächter + Aurelith + …
    const M = D.center;
    const eing = add('eingang', M.entrance[0], M.entrance[1]);
    const aur = add('aurelith', M.aurelith[0], M.aurelith[1]);
    const vor = add('vorhof', M.forecourt[0], M.forecourt[1]);
    link(eing, aur, 'siegel');
    link(eing, vor, 'offen');
    const fromRoom = { entrance: eing, forecourt: vor };
    // Kampfräume je Flügel (der Vorhof zählt als einer), Heiligtümer und besondere Räume zufällig auf die Flügel
    const nw = D.wings.length;
    const wingFight = new Array(nw).fill(C.fightPerWing[0]);
    let rest = nFight - 1 - nw * C.fightPerWing[0];
    while (rest > 0) {
      const i = ri(r, 0, nw - 1);
      if (wingFight[i] < C.fightPerWing[1]) { wingFight[i]++; rest--; }
    }
    if (rest < 0) return null;
    const extras = D.wings.map(() => []);
    const specials = shuffle(r, D.specials.optional.slice()).slice(0, nSpecial - 1).concat([D.specials.always]);
    const order = [];
    for (let i = 0; i < nw; i++) order.push(i);
    shuffle(r, order).slice(0, C.shrine).forEach((w) => extras[w].push('heil'));
    for (const t of specials) extras[ri(r, 0, nw - 1)].push(t);
    for (let wi = 0; wi < nw; wi++) {
      const W = D.wings[wi];
      const content = shuffle(r, new Array(wingFight[wi]).fill('kampf').concat(extras[wi]));
      const k0 = content.indexOf('kampf'); // der erste Raum eines Flügels ist immer ein Kampfraum
      content.splice(k0, 1);
      content.unshift('kampf');
      const tree = [add(content[0], W.start[0], W.start[1], W.id, 1)];
      link(fromRoom[W.from], tree[0], 'offen');
      for (let i = 1; i < content.length; i++) {
        const cand = [];
        for (const id of tree) {
          const R = rooms[id];
          for (const [dx, dy] of DIRS) {
            const x = R.cx + dx, y = R.cy + dy;
            if (free(x, y) && inWing(W, x, y)) cand.push([id, x, y]);
          }
        }
        if (!cand.length) return null;
        const [pid, x, y] = cand[Math.floor(r() * cand.length)];
        const id = add(content[i], x, y, W.id, rooms[pid].depth + 1);
        tree.push(id);
        link(pid, id, 'offen');
      }
      // Wächter-Arena an das tiefste Ende (gleich tiefe Räume in zufälliger, aber fester Reihenfolge)
      const keyed = tree.map((id) => ({ id, d: rooms[id].depth, k: r() }));
      keyed.sort((a, b) => b.d - a.d || a.k - b.k);
      let placed = false;
      for (const e of keyed) {
        const R = rooms[e.id];
        const opts = [];
        for (const [dx, dy] of DIRS) {
          const x = R.cx + dx, y = R.cy + dy;
          if (free(x, y) && inWing(W, x, y)) opts.push([x, y]);
        }
        if (!opts.length) continue;
        const [x, y] = opts[Math.floor(r() * opts.length)];
        const b = add('boss', x, y, W.id, R.depth + 1);
        rooms[b].boss = W.boss;
        link(e.id, b, 'arena');
        placed = true;
        break;
      }
      if (!placed) return null;
      // eine Schleife je Flügel (Labyrinth statt reiner Baum), nie zur Arena
      const loops = [];
      for (const a of tree) for (const b of tree) {
        if (a >= b) continue;
        const A = rooms[a], B = rooms[b];
        if (Math.abs(A.cx - B.cx) + Math.abs(A.cy - B.cy) !== 1) continue;
        if (edges.some((E) => (E.a === a && E.b === b) || (E.a === b && E.b === a))) continue;
        loops.push([a, b]);
      }
      if (loops.length && r() < C.loopChance) {
        const [a, b] = loops[Math.floor(r() * loops.length)];
        link(a, b, 'offen');
      }
    }
    // Geheimkammern: freie Nachbarzelle eines normalen Raums (nicht Arena, nicht Aurelith), Zugang nur über die rissige Wand
    const hosts = shuffle(r, rooms.filter((R) => R.type !== 'boss' && R.type !== 'aurelith' && R.type !== 'geheim').map((R) => R.id));
    let made = 0;
    for (const h of hosts) {
      if (made >= nSecret) break;
      const R = rooms[h];
      const opts = [];
      for (const [dx, dy] of DIRS) {
        const x = R.cx + dx, y = R.cy + dy;
        if (free(x, y) && !(x === M.noSecretX && y >= M.noSecretY[0] && y <= M.noSecretY[1])) opts.push([x, y]);
      }
      if (!opts.length) continue;
      const [x, y] = opts[Math.floor(r() * opts.length)];
      const s = add('geheim', x, y, R.wing, R.depth + 1);
      link(h, s, 'riss');
      made++;
    }
    if (made < nSecret) return null;
    if (rooms.length < D.map.minRooms || rooms.length > D.map.maxRooms) return null;
    return build(D, seed, r, rooms, edges);
  }

  function build(D, seed, r, rooms, edges) {
    const P = D.map;
    const T = D.tiles;
    const CELL = P.cell, CORR = P.corridor, MARGIN = P.margin;
    const SIZE = P.n * CELL;
    const grid = new Uint8Array(SIZE * SIZE); // 0 = Wand
    const roomOf = new Int16Array(SIZE * SIZE).fill(-1);
    for (const R of rooms) {
      const [lo, hi] = D.sizes[R.type];
      const round = !!D.round[R.type];
      let w = ri(r, lo, hi);
      let h = ri(r, lo, hi);
      if (round) h = w;
      const maxOff = CELL - 2 * MARGIN;
      w = Math.min(w, maxOff);
      h = Math.min(h, maxOff);
      const mid = round || !!D.centered[R.type];
      const ox = mid ? Math.floor((CELL - w) / 2) : MARGIN + ri(r, 0, maxOff - w);
      const oy = mid ? Math.floor((CELL - h) / 2) : MARGIN + ri(r, 0, maxOff - h);
      R.x = R.cx * CELL + ox;
      R.y = R.cy * CELL + oy;
      R.w = w;
      R.h = h;
      R.round = round;
      const ccx = R.x + w / 2, ccy = R.y + h / 2, rad = w / 2;
      for (let y = R.y; y < R.y + h; y++) for (let x = R.x; x < R.x + w; x++) {
        if (round) {
          const dx = x + 0.5 - ccx, dy = y + 0.5 - ccy;
          if (dx * dx + dy * dy > rad * rad) continue;
        }
        grid[y * SIZE + x] = T.floor;
        roomOf[y * SIZE + x] = R.id;
      }
    }
    const carve = (x0, y0, x1, y1, list) => {
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
        const i = y * SIZE + x;
        if (roomOf[i] >= 0) continue;
        if (grid[i] === T.wall) grid[i] = T.floor; // eine schon gesetzte Sperre eines anderen Gangs bleibt
        list.push(i);
      }
    };
    // Gangmitte entlang der Wand: runde/zentrierte Räume mittig, sonst zufällig
    const lane = (R, alongY) => {
      const lo = alongY ? R.y : R.x, len = alongY ? R.h : R.w;
      if (R.round || D.centered[R.type]) return lo + Math.floor((len - CORR) / 2);
      return lo + 2 + ri(r, 0, Math.max(0, len - CORR - 4));
    };
    for (const E of edges) {
      let A = rooms[E.a], B = rooms[E.b];
      const list = [];
      const horiz = A.cy === B.cy;
      if ((horiz && A.cx > B.cx) || (!horiz && A.cy > B.cy)) { const t = A; A = B; B = t; }
      if (horiz) {
        const ya = lane(A, true), yb = lane(B, true), bx = (A.cx + 1) * CELL;
        const ax = A.round ? A.x + (A.w >> 1) : A.x + A.w - 1, bxx = B.round ? B.x + (B.w >> 1) : B.x;
        carve(ax, ya, bx + 1, ya + CORR - 1, list);
        carve(bx - 2, Math.min(ya, yb), bx + 1, Math.max(ya, yb) + CORR - 1, list);
        carve(bx - 2, yb, bxx, yb + CORR - 1, list);
        E.door = { x: bx - 2, y: yb, w: CORR, h: CORR, horiz };
      } else {
        const xa = lane(A, false), xb = lane(B, false), by = (A.cy + 1) * CELL;
        const ay = A.round ? A.y + (A.h >> 1) : A.y + A.h - 1, byy = B.round ? B.y + (B.h >> 1) : B.y;
        carve(xa, ay, xa + CORR - 1, by + 1, list);
        carve(Math.min(xa, xb), by - 2, Math.max(xa, xb) + CORR - 1, by + 1, list);
        carve(xb, by - 2, xb + CORR - 1, byy, list);
        E.door = { x: xb, y: by - 2, w: CORR, h: CORR, horiz };
      }
      E.tiles = list;
      // Siegeltor, rissige Wand, Arenatür: die Gangkacheln direkt vor dem Zielraum → eine Kachel dicke Sperre
      if (E.kind !== 'offen') {
        const target = rooms[E.kind === 'siegel' ? (rooms[E.a].type === 'aurelith' ? E.a : E.b) : E.b];
        const mark = E.kind === 'siegel' ? T.sealGate : E.kind === 'riss' ? T.crack : T.arenaDoor;
        const gate = [];
        for (const i of list) {
          const x = i % SIZE, y = (i / SIZE) | 0;
          for (const [dx, dy] of DIRS) {
            if (roomOf[(y + dy) * SIZE + x + dx] === target.id) { gate.push(i); break; }
          }
        }
        for (const i of gate) grid[i] = mark;
        E.gate = gate;
        E.target = target.id;
      }
    }
    const e0 = rooms[0];
    return {
      seed, tile: P.tile, cell: CELL, n: P.n, size: SIZE, grid, roomOf, rooms, edges,
      start: { x: (e0.x + e0.w / 2) * P.tile, y: (e0.y + e0.h / 2 + P.startOffset) * P.tile },
    };
  }

  // Erreichbarkeit auf Kachelebene (Prüfung, später Aufdecken): open = { Kachelart: 1 }
  function flood(m, fromTile, open) {
    const S = m.size;
    const seen = new Uint8Array(S * S);
    const q = new Int32Array(S * S);
    let h = 0, t = 0;
    seen[fromTile] = 1;
    q[t++] = fromTile;
    while (h < t) {
      const i = q[h++], x = i % S, y = (i / S) | 0;
      for (let k = 0; k < 4; k++) {
        const nx = x + DIRS[k][0], ny = y + DIRS[k][1];
        if (nx < 0 || ny < 0 || nx >= S || ny >= S) continue;
        const j = ny * S + nx;
        if (!seen[j] && open[m.grid[j]]) { seen[j] = 1; q[t++] = j; }
      }
    }
    return seen;
  }

  // ---------- D2b: Begehbarkeitsraster (Wände) ----------
  // Eigenes Raster neben den Hindernissen eines Raums (G.obstacles bleibt klein): 1 Byte je Kachel, 1 = fest.
  // Wand, Siegeltor und rissige Wand sind fest, Boden und (offene) Arenatür nicht. Außerhalb der Karte ist alles fest.
  // G.obstacles fragt es nur, solange ein Dungeon gesetzt ist (setRoom(…, walls)); im Hauptspiel und im Turm gibt es keinen Aufruf
  // (Zähler queries, Test). Keine Allokation in den Abfragen.
  //   push(ent)                 Kreis (ent.x, ent.y, ent.radius) aus den festen Kacheln schieben → true, wenn verschoben
  //   overlaps(x, y, r)         berührt der Kreis eine feste Kachel?
  //   segment(x0, y0, x1, y1, r)  Anteil 0…1 der Strecke bis zur ersten festen Kachel (r = 0: Kachel-Schritte, exakt;
  //                             r > 0: Kreis in Schritten ≤ 8 px, danach fein eingegrenzt – nur bei Ereignissen: Sprünge, Dash;
  //                             die Umleitung obstacles.steer fragt die Wände nicht, im Dungeon führt das Wegeraster)
  //   setSolid(i, solid)        Kachel i fest/frei (Tür, Tor, Riss; D3/D4) → version zählt hoch
  //
  // D2c Wegeraster (ein gemeinsames für alle Gegner und Begleiter): Breitensuche über die freien Kacheln vom Feld des Spielers,
  // höchstens G.dungeonData.flow.radius Schritte. Neu nur, wenn der Spieler das Feld wechselt oder sich die Wände ändern
  // (flowFrom je Takt ist sonst ein Vergleich). flowDir(x, y, out): Richtung zum Nachbarfeld mit dem kleinsten Abstand
  // (8 Nachbarn, schräg nur, wenn beide geraden Nachbarn frei sind – keine Ecke schneiden) → false außerhalb der Reichweite
  // oder im Feld des Spielers. flowSteps(x, y): Wegelänge in Kacheln (−1 = außerhalb; für D2e Aufwachen).
  const SKIN = 0.01;
  // Toleranz der Sicht für Wirkungen, deren Ursprung knapp in der Wand liegen kann (Einschlag an der Wandkante)
  const SIGHT_TOL = 24;
  class DungeonWalls {
    constructor() {
      this.size = 0;
      this.tile = 64;
      this.solid = new Uint8Array(0);
      this.queries = 0;
      this.version = 0;
      this.map = null;
    }

    load(map) {
      const T = G.dungeonData.tiles;
      this.map = map;
      this.size = map.size;
      this.tile = map.tile;
      this.solid = new Uint8Array(map.size * map.size);
      for (let i = 0; i < this.solid.length; i++) {
        const k = map.grid[i];
        this.solid[i] = k === T.floor || k === T.arenaDoor ? 0 : 1;
      }
      this.version++;
      this.prop = map.propBlock || null; // D3b: Kachelmitten, die ein Stein belegt (G.placeDungeonProps) – Wege führen daran vorbei
      const n = map.size * map.size;
      this.flowDist = new Uint16Array(n);
      this.flowMark = new Int32Array(n);
      this.flowQueue = new Int32Array(n);
      this.flowGen = 0;
      this.flowTile = -1;
      this.flowVersion = -1;
      this.flowBuilds = 0;
      this.flowCount = 0;
      return this;
    }

    flowFrom(x, y) {
      const S = this.size, T = this.tile;
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      if (tx < 0 || ty < 0 || tx >= S || ty >= S) return false;
      const start = ty * S + tx;
      if (start === this.flowTile && this.flowVersion === this.version) return false;
      this.flowTile = start;
      this.flowVersion = this.version;
      this.flowBuilds++;
      const gen = ++this.flowGen;
      const mark = this.flowMark, dist = this.flowDist, q = this.flowQueue, solid = this.solid;
      const max = G.dungeonData.flow.radius, prop = this.prop;
      let h = 0, t = 0;
      mark[start] = gen;
      dist[start] = 0;
      q[t++] = start;
      while (h < t) {
        const i = q[h++];
        const d = dist[i];
        if (d >= max || (prop && prop[i] && i !== start)) continue; // Steinkachel: Abstand gilt (niemand fällt aus dem Raster), aber kein Durchgang
        const cx = i % S;
        if (cx + 1 < S && !solid[i + 1] && mark[i + 1] !== gen) { mark[i + 1] = gen; dist[i + 1] = d + 1; q[t++] = i + 1; }
        if (cx > 0 && !solid[i - 1] && mark[i - 1] !== gen) { mark[i - 1] = gen; dist[i - 1] = d + 1; q[t++] = i - 1; }
        if (i + S < solid.length && !solid[i + S] && mark[i + S] !== gen) { mark[i + S] = gen; dist[i + S] = d + 1; q[t++] = i + S; }
        if (i >= S && !solid[i - S] && mark[i - S] !== gen) { mark[i - S] = gen; dist[i - S] = d + 1; q[t++] = i - S; }
      }
      this.flowCount = t;
      return true;
    }

    flowSteps(x, y) {
      const S = this.size, T = this.tile;
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      if (tx < 0 || ty < 0 || tx >= S || ty >= S) return -1;
      const i = ty * S + tx;
      return this.flowMark[i] === this.flowGen ? this.flowDist[i] : -1;
    }

    flowDir(x, y, out, lane, r) {
      const S = this.size, T = this.tile;
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      if (tx < 0 || ty < 0 || tx >= S || ty >= S) return false;
      const i = ty * S + tx;
      const gen = this.flowGen, mark = this.flowMark, dist = this.flowDist, prop = this.prop;
      if (mark[i] !== gen || dist[i] === 0) return false;
      let best = prop && prop[i] ? Infinity : dist[i] * 2, bx = 0, by = 0; // Abstand ×2: schräger Schritt zählt wie zwei gerade (kürzere Wege bevorzugt gerade)
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (!ox && !oy) continue;
          const nx = tx + ox, ny = ty + oy;
          if (nx < 0 || ny < 0 || nx >= S || ny >= S) continue;
          const j = ny * S + nx;
          if (mark[j] !== gen || (prop && prop[j] && dist[j] !== 0)) continue;
          if (ox && oy && (this.solid[ty * S + nx] || this.solid[ny * S + tx] || (prop && (prop[ty * S + nx] || prop[ny * S + tx])))) continue;
          const c = dist[j] * 2 + (ox && oy ? 1 : 0);
          // am Stein (D3b): nur zu Feldern, die ohne Umweg um ihn erreichbar sind
          if (prop && prop[i] && c < best && G.obstacles.segment(x, y, (nx + 0.5) * T, (ny + 0.5) * T, Math.max(0, (r || 16) - 6), 0, false, true) < 1) continue;
          if (c < best) { best = c; bx = ox; by = oy; }
        }
      }
      if (!bx && !by) return false;
      // Ziel: Mitte des Nachbarfelds; liegt auch das übernächste Feld in gerader Linie frei, gleich dorthin (ruhigerer Lauf)
      let gx = (tx + bx + 0.5) * T, gy = (ty + by + 0.5) * T;
      const j = (ty + by) * S + tx + bx;
      if (dist[j] > 0) {
        const j2x = tx + bx * 2, j2y = ty + by * 2;
        if (j2x >= 0 && j2y >= 0 && j2x < S && j2y < S) {
          const j2 = j2y * S + j2x;
          if (mark[j2] === gen && dist[j2] < dist[j] && !this.solid[j2] && !(prop && (prop[j2] || prop[(ty + by) * S + j2x] || prop[j2y * S + tx + bx])) && (!bx || !by || (!this.solid[(ty + by) * S + j2x] && !this.solid[j2y * S + tx + bx]))) {
            gx = (j2x + 0.5) * T;
            gy = (j2y + 0.5) * T;
          }
        }
      }
      // D2e Auffächern: das Ziel liegt nicht auf der Wegmitte, sondern je Gegner (lane −1…1) quer zur Laufrichtung versetzt –
      // innerhalb der freien Breite am Zielpunkt (Strahlen je Seite, höchstens 3 Kacheln). So nutzen Gegner die Gangbreite und
      // laufen nicht im Gänsemarsch auf der kürzesten Linie. Laufweg in Körperbreite frei, sonst halber bzw. kein Versatz.
      if (lane && r > 0) {
        const bdx = gx - x, bdy = gy - y;
        const bl = Math.sqrt(bdx * bdx + bdy * bdy);
        if (bl > 1) {
          const nx = -bdy / bl, ny = bdx / bl, reach = 3 * T;
          const up = this._ray(gx, gy, gx + nx * reach, gy + ny * reach) * reach;
          const dn = this._ray(gx, gy, gx - nx * reach, gy - ny * reach) * reach;
          const half = (up + dn) / 2 - r - 4;
          if (half > 0) {
            let off = (up - dn) / 2 + lane * half * G.dungeonData.lane;
            for (let k = 0; k < 2; k++) {
              const qx = gx + nx * off, qy = gy + ny * off;
              if (this._wide(x, y, qx, qy, r + 2) && !(prop && G.obstacles.segment(x, y, qx, qy, r, 0, false, true) < 1)) { gx = qx; gy = qy; break; }
              off /= 2;
            }
          }
        }
      }
      const dx = gx - x, dy = gy - y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1e-6) { out.x = bx; out.y = by; } else { out.x = dx / len; out.y = dy / len; }
      return true;
    }

    // Strecke in Breite 2·w frei: drei Strahlen (Mitte und beide Ränder), ohne Allokation. D2e: Auffächern und „direkt laufen“
    // (enemyAI: Mittelstrahl frei, Körper streift aber eine Wandecke → dem Wegeraster folgen statt an der Ecke zu hängen)
    wide(x0, y0, x1, y1, w) {
      this.queries++;
      return this._wide(x0, y0, x1, y1, w);
    }

    _wide(x0, y0, x1, y1, w) {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1e-6) return true;
      const ox = -dy / len * w, oy = dx / len * w;
      return this._ray(x0, y0, x1, y1) >= 1 && this._ray(x0 + ox, y0 + oy, x1 + ox, y1 + oy) >= 1 && this._ray(x0 - ox, y0 - oy, x1 - ox, y1 - oy) >= 1;
    }

    // Treffer des Spielers auf rissige Wände (0.10 N4): Kreis um (x, y), wahlweise Bogen (angle, half). onStrike setzt main.js, solange es
    // in der Karte noch eine unzerstörte gibt; sonst null (kein Aufwand)
    strike(x, y, r, angle, half) { if (this.onStrike) this.onStrike(x, y, r, angle, half); }

    setSolid(i, solid) {
      this.solid[i] = solid ? 1 : 0;
      this.version++; // Wegeraster baut beim nächsten flowFrom neu
    }

    get width() { return this.size * this.tile; }
    get height() { return this.size * this.tile; }

    blocked(tx, ty) {
      if (tx < 0 || ty < 0 || tx >= this.size || ty >= this.size) return true;
      return this.solid[ty * this.size + tx] === 1;
    }

    blockedAt(x, y) {
      return this.blocked(Math.floor(x / this.tile), Math.floor(y / this.tile));
    }

    overlaps(x, y, r) {
      this.queries++;
      const T = this.tile;
      const tx0 = Math.floor((x - r) / T), tx1 = Math.floor((x + r) / T);
      const ty0 = Math.floor((y - r) / T), ty1 = Math.floor((y + r) / T);
      const r2 = r * r;
      for (let ty = ty0; ty <= ty1; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          if (!this.blocked(tx, ty)) continue;
          const qx = x < tx * T ? tx * T : x > tx * T + T ? tx * T + T : x;
          const qy = y < ty * T ? ty * T : y > ty * T + T ? ty * T + T : y;
          const dx = x - qx, dy = y - qy;
          if (dx * dx + dy * dy < r2 || (dx === 0 && dy === 0)) return true;
        }
      }
      return false;
    }

    // Aus allen berührten festen Kacheln schieben (Gleiten an der Kante). Mitte in einer festen Kachel: zur nächsten
    // Seite mit freier Nachbarkachel (sonst zur nächsten Seite; die Schleife von obstacles.resolve wiederholt).
    push(ent) {
      this.queries++;
      const T = this.tile;
      const r = ent.radius;
      let moved = false;
      const tx0 = Math.floor((ent.x - r) / T), tx1 = Math.floor((ent.x + r) / T);
      const ty0 = Math.floor((ent.y - r) / T), ty1 = Math.floor((ent.y + r) / T);
      for (let ty = ty0; ty <= ty1; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          if (!this.blocked(tx, ty)) continue;
          const x = ent.x, y = ent.y;
          const L = tx * T, R = L + T, U = ty * T, D = U + T;
          if (x > L && x < R && y > U && y < D) {
            // Mitte in der Kachel: kürzester Weg zu einer Seite mit freier Nachbarkachel
            const dl = x - L + (this.blocked(tx - 1, ty) ? T * 4 : 0); // belegte Nachbarkachel = Umweg
            const dr = R - x + (this.blocked(tx + 1, ty) ? T * 4 : 0);
            const du = y - U + (this.blocked(tx, ty - 1) ? T * 4 : 0);
            const dd = D - y + (this.blocked(tx, ty + 1) ? T * 4 : 0);
            const m = Math.min(dl, dr, du, dd);
            if (m === dl) ent.x = L - r - SKIN;
            else if (m === dr) ent.x = R + r + SKIN;
            else if (m === du) ent.y = U - r - SKIN;
            else ent.y = D + r + SKIN;
            moved = true;
            continue;
          }
          const qx = x < L ? L : x > R ? R : x;
          const qy = y < U ? U : y > D ? D : y;
          // Ecke nur, wenn sie wirklich vorsteht: setzt sich die Wand zur Körpermitte hin fort, löst die Nachbarkachel den
          // Flächenkontakt (sonst ruckelt das Gleiten an glatten Wänden über jede Kachelnaht)
          if (qx !== x && qy !== y && (this.blocked(x < L ? tx - 1 : tx + 1, ty) || this.blocked(tx, y < U ? ty - 1 : ty + 1))) continue;
          const dx = x - qx, dy = y - qy;
          const d2 = dx * dx + dy * dy;
          if (d2 >= r * r) continue;
          const d = Math.sqrt(d2);
          if (d > 1e-9) {
            const f = (r - d + SKIN) / d;
            ent.x += dx * f;
            ent.y += dy * f;
          } else if (x <= L) ent.x = L - r - SKIN;
          else if (x >= R) ent.x = R + r + SKIN;
          else if (y <= U) ent.y = U - r - SKIN;
          else ent.y = D + r + SKIN;
          moved = true;
        }
      }
      return moved;
    }

    // D2d Sichtbaustein: erreicht eine Wirkung von (ox, oy) das Ziel (tx, ty)? Strahl vom Ziel zum Ursprung; der Ursprung darf bis
    // tol px in der Wand liegen (Einschlag eines Geschosses an der Wand). Für Flächen, Bögen, Linien, Zielwahl, Landung, Beute.
    sees(ox, oy, tx, ty, tol) {
      this.queries++;
      const t = this._ray(tx, ty, ox, oy);
      if (t >= 1) return true;
      if (!tol) return false;
      const dx = ox - tx, dy = oy - ty;
      return (1 - t) * Math.sqrt(dx * dx + dy * dy) <= tol;
    }

    segment(x0, y0, x1, y1, r) {
      this.queries++;
      if (r > 0) return this._sweep(x0, y0, x1, y1, r);
      return this._ray(x0, y0, x1, y1);
    }

    // Strahl durch das Kachelraster (Amanatides & Woo): Anteil bis zum Eintritt in die erste feste Kachel
    _ray(x0, y0, x1, y1) {
      const T = this.tile;
      let tx = Math.floor(x0 / T), ty = Math.floor(y0 / T);
      if (this.blocked(tx, ty)) return 0;
      const dx = x1 - x0, dy = y1 - y0;
      const ex = Math.floor(x1 / T), ey = Math.floor(y1 / T);
      const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
      const ddx = dx !== 0 ? Math.abs(T / dx) : Infinity;
      const ddy = dy !== 0 ? Math.abs(T / dy) : Infinity;
      let mx = dx !== 0 ? ((dx > 0 ? (tx + 1) * T - x0 : x0 - tx * T) / Math.abs(dx)) : Infinity;
      let my = dy !== 0 ? ((dy > 0 ? (ty + 1) * T - y0 : y0 - ty * T) / Math.abs(dy)) : Infinity;
      for (let n = 0; n < 4 * this.size + 4; n++) {
        if (tx === ex && ty === ey) return 1;
        let t;
        if (Math.abs(mx - my) < 1e-9) { // genau durch eine Kachelecke: blockiert, wenn eine der beiden Seiten fest ist (keine Eckritzen)
          t = mx;
          if (t >= 1) return 1;
          if (this.blocked(tx + sx, ty) || this.blocked(tx, ty + sy)) return t;
          mx += ddx; my += ddy; tx += sx; ty += sy;
        } else if (mx < my) { t = mx; mx += ddx; tx += sx; } else { t = my; my += ddy; ty += sy; }
        if (t >= 1) return 1;
        if (this.blocked(tx, ty)) return t;
      }
      return 1;
    }

    // Kreis entlang der Strecke: erster Schritt mit Berührung, dann halbieren (Laufwege, Sprünge – nur bei Ereignissen)
    _sweep(x0, y0, x1, y1, r) {
      if (this.overlaps(x0, y0, r)) return 0;
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1e-9) return 1;
      const step = Math.max(2, Math.min(r * 0.25, this.tile * 0.125)) / len; // ≤ 8 px: Streifen an Ecken bleibt unter 1 px
      let lo = 0, hi = -1;
      for (let t = step; ; t += step) {
        const u = t > 1 ? 1 : t;
        if (this.overlaps(x0 + dx * u, y0 + dy * u, r)) { hi = u; break; }
        lo = u;
        if (u >= 1) return 1;
      }
      for (let k = 0; k < 8; k++) {
        const mid = (lo + hi) / 2;
        if (this.overlaps(x0 + dx * mid, y0 + dy * mid, r)) hi = mid; else lo = mid;
      }
      return lo;
    }
  }

  DungeonWalls.SIGHT_TOL = SIGHT_TOL;
  G.DungeonWalls = DungeonWalls;
  G.dungeonMap = { generate, flood, rng };
})();
