// Dungeon „Versunkene Sonnenzitadelle“ (0.10): Lauf und Belegung der Räume. Plan docs/patch-0.10-dungeon-plan.md Abschnitt 1 und 3.
// Werte in js/data/dungeon.js (G.dungeonData.sleep), Gegnergruppen in js/data/dungeonRooms.js.
//
// D2e Schlafende Räume: Jeder Gegner eines Raums ist ein Eintrag (rec) mit festem Platz. Schlafend steht er NICHT in der Liste
// des Gegnersystems (kostet keine Rechenzeit in der KI). Er wacht auf, wenn der Spieler seinen Raum betritt oder sein Weg zum
// Spieler höchstens wakeSteps Kacheln lang ist (Wegeraster G.DungeonWalls, D2c). Außerhalb des Wegerasters (Reichweite
// flow.radius = 70 Kacheln) schläft er wieder ein und kehrt an seinen Platz zurück (70 Kacheln liegen nie im Bild).
// Höchstens maxAwake gleichzeitig wach; die übrigen warten schlafend. Kein Gegner geht verloren: Ein Eintrag endet nur mit dem
// Tod seines Gegners (enemySystem._handleDeath markiert rec.dead). enemySystem.clear() legt alle wachen Einträge wieder schlafen.
// Leben bleibt beim Einschlafen erhalten. Geprüft wird nur alle check s (nicht jeden Takt), ohne Allokation.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const WAKE_OPTS = { hpFactor: 1 }; // D3a: wiederverwendet (keine Allokation beim Aufwachen)

  class DungeonRoster {
    constructor() {
      this.recs = [];       // alle Einträge der Karte (nie umsortiert; Index = rec.i)
      this.byRoom = [];     // Raum-Index → Einträge
      this.awake = 0;
      this.left = 0;        // lebende Einträge
      this.timer = 0;
      this.scaling = null;
      this._cand = [];      // Kandidaten zum Aufwachen (wiederverwendet)
      this.wakes = 0;       // Zähler für Tests
      this.onCleared = null; // (raumIndex) => void, wenn der letzte Gegner eines Raums stirbt (D2g)
      this.sleeps = 0;
    }

    // Vorher enemySystem.clear() (main.js dungeonPopulate): noch wache Gegner würden sonst doppelt existieren.
    // Karte belegen: Gruppe je Raum aus dem Startwert (eigener Zufall, gleiche Karte = gleiche Belegung).
    // cleared: Raum-Indizes ohne Gegner (geräumte Räume eines fortgesetzten Laufs, D2h).
    populate(map, scaling, cleared) {
      const R = G.dungeonRooms, S = G.dungeonData.sleep;
      const rnd = G.dungeonMap.rng((map.seed * 31 + 7) >>> 0);
      this.recs.length = 0;
      this.byRoom.length = 0;
      this.awake = 0;
      this.left = 0;
      this.timer = 0;
      this.scaling = scaling;
      const T = map.tile, size = map.size;
      for (const room of map.rooms) {
        const list = [];
        this.byRoom.push(list);
        const groups = R.groups[room.type];
        if (!groups || R.empty.indexOf(room.type) >= 0) continue;
        const grp = groups[Math.floor(rnd() * groups.length)];
        const skip = cleared && cleared.indexOf(room.id) >= 0;
        const extra = Math.min(R.fill.maxExtra, Math.max(0, room.depth - 1) * R.fill.perDepth);
        const ids = [];
        grp.enemies.forEach(([id, n], k) => { for (let j = 0; j < n + (k === 0 ? extra : 0); j++) ids.push(id); });
        // Plätze: freie Bodenkacheln des Raums mit Abstand zum Rand (S.edge Kacheln), zufällig, ohne Doppel
        const spots = [];
        for (let y = room.y + S.edge; y < room.y + room.h - S.edge; y++) for (let x = room.x + S.edge; x < room.x + room.w - S.edge; x++) {
          const i = y * size + x;
          if (map.roomOf[i] === room.id && map.grid[i] === G.dungeonData.tiles.floor && !(map.propBlock && map.propBlock[i])) spots.push(i); // nie in einem Stein (D3b)
        }
        for (let j = 0; j < ids.length && spots.length; j++) {
          const k = Math.floor(rnd() * spots.length);
          const t = spots[k];
          spots[k] = spots[spots.length - 1];
          spots.pop();
          if (skip) continue; // Zufallsfolge bleibt gleich, der Raum bleibt leer
          let hx = (t % size + 0.2 + rnd() * 0.6) * T, hy = (Math.floor(t / size) + 0.2 + rnd() * 0.6) * T;
          if (map.props && G.dungeonPropHit(map, hx, hy, G.dungeonProps.body)) { hx = (t % size + 0.5) * T; hy = (Math.floor(t / size) + 0.5) * T; } // neben einem Stein: Kachelmitte (sicher frei)
          const rec = { i: this.recs.length, id: ids[j], room: room.id, hx, hy, x: hx, y: hy, hp: 0, dead: false, ent: null, serial: 0, steps: 0 };
          this.recs.push(rec);
          list.push(rec);
          this.left++;
        }
      }
      return this.recs.length;
    }

    clear() {
      this.recs.length = 0;
      this.byRoom.length = 0;
      this.awake = 0;
      this.left = 0;
    }

    // Lebende Gegner eines Raums (wach oder schlafend); 0 = geräumt
    roomLeft(roomId) {
      const list = this.byRoom[roomId];
      if (!list) return 0;
      let n = 0;
      for (let k = 0; k < list.length; k++) if (!list[k].dead) n++;
      return n;
    }

    // Takt (main.js, nach enemySystem.update – das Wegeraster ist dann aktuell)
    update(dt, sys, walls, map, player, force) {
      // Tod und Entfernen erkennen: jeden Takt, nur über die wachen Einträge
      if (this.awake > 0) this._sync();
      this.timer -= dt;
      if (this.timer > 0 && !force) return;
      this.timer = G.dungeonData.sleep.check;
      const S = G.dungeonData.sleep;
      // Einschlafen: wach, aber außerhalb des Wegerasters (Weg > flow.radius oder nicht erreichbar)
      if (this.awake > 0) {
        for (let k = 0; k < this.recs.length; k++) {
          const rec = this.recs[k];
          const e = rec.ent;
          if (!e || !e.alive || walls.flowSteps(e.x, e.y) >= 0) continue; // !alive: Tod wird gleich verarbeitet (_sync), nie schlafen legen
          rec.hp = e.hp;
          rec.x = rec.hx; // nicht im Bild (70 Kacheln): zurück an den eigenen Platz
          rec.y = rec.hy;
          rec.ent = null;
          e.dungeonRec = null;
          sys.stash(e);
          this.awake--;
          this.sleeps++;
        }
        // Beschwörungen ohne Eintrag (Diener, Teile) außerhalb des Rasters verschwinden ohne Belohnung
        const list = sys.pool.active;
        for (let i = list.length - 1; i >= 0; i--) {
          const e = list[i];
          if (e.alive && !e.dungeonRec && !e.def.prop && e.def.category !== 'boss' && walls.flowSteps(e.x, e.y) < 0) sys.stash(e);
        }
      }
      // Aufwachen: Raum des Spielers zuerst (Schritte −1), dann nach Weglänge; höchstens maxAwake
      const T = map.tile;
      const pt = Math.floor(player.y / T) * map.size + Math.floor(player.x / T);
      const here = pt >= 0 && pt < map.roomOf.length ? map.roomOf[pt] : -1;
      const cand = this._cand;
      cand.length = 0;
      for (let k = 0; k < this.recs.length; k++) {
        const rec = this.recs[k];
        if (rec.dead || rec.ent) continue;
        let steps;
        if (rec.room === here) steps = -1;
        else {
          steps = walls.flowSteps(rec.x, rec.y);
          if (steps < 0 || steps > S.wakeSteps) continue;
        }
        rec.steps = steps;
        cand.push(rec);
      }
      if (!cand.length) return;
      if (cand.length > 1) cand.sort(byStepsThenIndex);
      for (let k = 0; k < cand.length; k++) {
        const rec = cand[k];
        // nie direkt neben dem Spieler erscheinen (wacht auf, sobald er weitergeht)
        if ((rec.x - player.x) * (rec.x - player.x) + (rec.y - player.y) * (rec.y - player.y) < S.wakeGap * S.wakeGap) continue;
        // Grenze voll: für den Raum des Spielers den fernsten wachen Gegner eines anderen Raums schlafen legen (Raum wirkt nie leer)
        if (this.awake >= S.maxAwake && (rec.steps !== -1 || !this._sleepFarthest(sys, walls, here))) break;
        this._wake(rec, sys);
      }
      cand.length = 0;
    }

    // Arenatür schließt (D4): wache Raum-Gegner in diesem Raum kehren an ihren Platz zurück und schlafen
    dismiss(room, map, sys) {
      for (const rec of this.recs) {
        const e = rec.ent;
        if (!e || !e.alive || map.roomOf[Math.floor(e.y / map.tile) * map.size + Math.floor(e.x / map.tile)] !== room) continue;
        rec.hp = e.hp; rec.x = rec.hx; rec.y = rec.hy; rec.ent = null;
        e.dungeonRec = null;
        sys.stash(e);
        this.awake--;
        this.sleeps++;
      }
    }

    _sleepFarthest(sys, walls, here) {
      let best = null, bd = -1;
      for (let k = 0; k < this.recs.length; k++) {
        const rec = this.recs[k], e = rec.ent;
        if (!e || !e.alive || rec.room === here) continue;
        const d = walls.flowSteps(e.x, e.y);
        if (d > bd) { bd = d; best = rec; }
      }
      if (!best) return false;
      const e = best.ent;
      best.hp = e.hp;
      best.x = e.x; // noch im Wegeraster (evtl. im Bild): bleibt, wo er ist, und läuft beim Aufwachen weiter
      best.y = e.y;
      best.ent = null;
      sys.stash(e);
      this.awake--;
      this.sleeps++;
      return true;
    }

    _wake(rec, sys) {
      const hf = G.dungeonData.strength.enemyHp[rec.id]; // D3a: Lebensfaktor der Art im Dungeon (wie Fußvolk im Turm)
      WAKE_OPTS.hpFactor = hf || 1;
      const e = sys.spawnEnemy(rec.id, rec.x, rec.y, this.scaling, WAKE_OPTS);
      if (!e) return false;
      if (rec.hp > 0) e.hp = Math.min(e.maxHp, rec.hp);
      e.dungeonRec = rec;
      rec.ent = e;
      rec.serial = e.serial;
      this.awake++;
      this.wakes++;
      return true;
    }

    // Wache Einträge: Gegner gestorben (dead, von _handleDeath) oder Platz im Pool neu vergeben (clear) → schläft
    _sync() {
      for (let k = 0; k < this.recs.length; k++) {
        const rec = this.recs[k];
        const e = rec.ent;
        if (!e) continue;
        if (rec.dead) {
          rec.ent = null;
          this.awake--;
          this.left--;
          if (this.onCleared && this.roomLeft(rec.room) === 0) this.onCleared(rec.room); // D2g: letzter Gegner des Raums
        } else if (e.serial !== rec.serial || e.dungeonRec !== rec) { // aus dem Spiel genommen (clear/stash) ohne Tod
          rec.ent = null;
          this.awake--;
        } else {
          rec.x = e.x; // letzter bekannter Platz (Einschlafen setzt ihn zurück)
          rec.y = e.y;
        }
      }
    }

    // enemySystem.clear(): alle wachen Einträge schlafen (Leben bleibt), kein Eintrag geht verloren
    release() {
      for (let k = 0; k < this.recs.length; k++) {
        const rec = this.recs[k];
        const e = rec.ent;
        if (!e) continue;
        if (rec.dead || !e.alive || e.hp <= 0) { rec.dead = true; this.left--; } // gestorben, Tod noch nicht verarbeitet: bleibt tot
        else { rec.hp = e.hp; rec.x = rec.hx; rec.y = rec.hy; }
        e.dungeonRec = null;
        rec.ent = null;
      }
      this.awake = 0;
    }
  }

  function byStepsThenIndex(a, b) { return a.steps - b.steps || a.i - b.i; }

  G.DungeonRoster = DungeonRoster;

  // D2f Aufdecken: Die Karte deckt sich beim Laufen auf. Nur beim Feldwechsel des Spielers (nie jeden Takt):
  // - betretener Raum (roomOf) → ganz aufgedeckt, mit seinem Wandring (visited[raum] = 1, onVisit)
  // - Kacheln im Umkreis reveal.radius mit freier Sicht vom Spieler (Gänge, Türen, Wandkanten)
  // seen (1 Byte je Kachel) und dirty (neu aufgedeckte Kacheln, für die kleine Karte) ohne Allokation im Takt.
  // Nicht betretene Räume übermalt die Szene schwarz (DungeonScene.render).
  class DungeonFog {
    constructor() {
      this.map = null;
      this.walls = null;
      this.seen = new Uint8Array(0);
      this.visited = new Uint8Array(0);
      this.dirty = [];
      this.lastTile = -1;
      this.version = 0;   // zählt bei jeder Änderung (Tests; die Karte liest dirty)
      this.onVisit = null; // (raumIndex) => void
    }

    load(map, walls, visitedIds) {
      this.map = map;
      this.walls = walls;
      this.seen = new Uint8Array(map.size * map.size);
      this.visited = new Uint8Array(map.rooms.length);
      this.dirty.length = 0;
      this.lastTile = -1;
      this.version++;
      if (visitedIds) { // fortgesetzter Lauf (D2h): besuchte Räume und die Gänge zwischen ihnen
        for (const id of visitedIds) if (id >= 0 && id < map.rooms.length) this._room(id, false);
        for (const E of map.edges) if (this.visited[E.a] && this.visited[E.b] && E.tiles) for (const i of E.tiles) this._mark(i);
      }
      return this;
    }

    _mark(i) {
      if (this.seen[i]) return;
      this.seen[i] = 1;
      this.dirty.push(i);
    }

    _room(id, notify) {
      if (this.visited[id]) return;
      this.visited[id] = 1;
      const R = this.map.rooms[id], S = this.map.size;
      for (let y = Math.max(0, R.y - 1); y <= Math.min(S - 1, R.y + R.h); y++) for (let x = Math.max(0, R.x - 1); x <= Math.min(S - 1, R.x + R.w); x++) {
        const i = y * S + x;
        const ro = this.map.roomOf[i];
        if (ro === id || (ro < 0 && this._nearRoom(x, y, id))) this._mark(i);
      }
      this.version++;
      if (notify && this.onVisit) this.onVisit(id);
    }

    _nearRoom(x, y, id) { // Wand- oder Gangkachel direkt am Raum
      const S = this.map.size, ro = this.map.roomOf;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < S && ny < S && ro[ny * S + nx] === id) return true;
      }
      return false;
    }

    update(px, py) {
      const m = this.map;
      if (!m) return false;
      const T = m.tile, S = m.size;
      const tx = Math.floor(px / T), ty = Math.floor(py / T);
      if (tx < 0 || ty < 0 || tx >= S || ty >= S) return false;
      const t = ty * S + tx;
      if (t === this.lastTile) return false;
      this.lastTile = t;
      const before = this.dirty.length;
      const room = m.roomOf[t];
      if (room >= 0) this._room(room, true);
      const R = G.dungeonData.reveal.radius, W = this.walls;
      for (let y = Math.max(0, ty - R); y <= Math.min(S - 1, ty + R); y++) for (let x = Math.max(0, tx - R); x <= Math.min(S - 1, tx + R); x++) {
        const i = y * S + x;
        if (this.seen[i] || (x - tx) * (x - tx) + (y - ty) * (y - ty) > R * R) continue;
        if (W.sees((x + 0.5) * T, (y + 0.5) * T, px, py, T * 0.75)) this._mark(i); // Toleranz am Kachelende: Wandkanten der Gänge zählen mit
      }
      if (this.dirty.length !== before) this.version++;
      return true;
    }

    // Anteil aufgedeckter begehbarer Kacheln (Bericht/Tests)
    share() {
      let a = 0, b = 0;
      const g = this.map.grid;
      for (let i = 0; i < g.length; i++) if (g[i] !== G.dungeonData.tiles.wall) { b++; if (this.seen[i]) a++; }
      return b ? a / b : 0;
    }
  }

  G.DungeonFog = DungeonFog;

  // D2g Lauf (Plan Abschnitt 1): Start, Tod, drei Wiederbelebungen, Siegel, Ende. Der Zustand hat schon die Form des Speicher-Slices
  // `dungeon` (Plan Abschnitt 4, gespeichert ab D2h): { stufe, hoechste, bestwerte, lauf, offen }.
  //   lauf = { seed, stufe, besucht, geraeumt, siegel, wiederbelebungen, verbraucht, letzterBoss, letzterRaum } oder null
  //   offen: Aeryx wurde einmal besiegt (bleibt auch nach Prestige)
  // Nur Daten und Regeln – Betreten, Verlassen, Wiederbeleben und Anzeigen macht main.js.
  // Speicher-Slice 'dungeon' (Format 25, Plan Abschnitt 4): { stufe, hoechste, bestwerte, lauf, offen }.
  // lauf.kampf: beim letzten Speichern mitten im Kampf (wache Gegner) → beim Laden kostet das eine Wiederbelebung (js/main.js).
  // fight() kommt aus js/main.js: null = nicht im Dungeon (gespeicherten Wert behalten), sonst true/false.
  const int = (v, min, max, def) => (Number.isInteger(v) && v >= min && v <= max ? v : def);
  function roomIds(a) { // ganze Zahlen ≥ 0, ohne Doppelte
    const out = [];
    if (Array.isArray(a)) for (const v of a) if (Number.isInteger(v) && v >= 0 && v < 10000 && out.indexOf(v) < 0) out.push(v);
    return out;
  }
  function readRun(L) { // kaputter Lauf → null (nie werfen)
    if (!L || typeof L !== 'object' || Array.isArray(L)) return null;
    const seed = Number.isFinite(L.seed) ? L.seed >>> 0 : 0;
    if (!seed) return null;
    const siegel = [];
    if (Array.isArray(L.siegel)) for (const s of L.siegel) if (typeof s === 'string' && s && siegel.indexOf(s) < 0) siegel.push(s);
    const verbraucht = {};
    if (L.verbraucht && typeof L.verbraucht === 'object' && !Array.isArray(L.verbraucht)) {
      for (const k in L.verbraucht) if (Number.isFinite(L.verbraucht[k]) && L.verbraucht[k] >= 0) verbraucht[k] = L.verbraucht[k];
    }
    const besucht = roomIds(L.besucht);
    if (besucht.indexOf(0) < 0) besucht.unshift(0);
    return {
      seed, stufe: int(L.stufe, 1, 999, 1), besucht, geraeumt: roomIds(L.geraeumt), siegel,
      wiederbelebungen: int(L.wiederbelebungen, 0, G.dungeonData.run.lives, G.dungeonData.run.lives), verbraucht,
      letzterBoss: int(L.letzterBoss, 0, 9999, null), letzterRaum: int(L.letzterRaum, 0, 9999, 0), kampf: L.kampf === true,
    };
  }

  class DungeonRun {
    constructor() {
      this.fight = null;
      this.reset();
    }

    serialize() {
      const L = this.lauf;
      if (L && this.fight) { const f = this.fight(); if (f !== null) L.kampf = f; }
      const bestwerte = {};
      for (const k in this.bestwerte) bestwerte[k] = this.bestwerte[k];
      return { stufe: this.stufe, hoechste: this.hoechste, bestwerte, offen: this.offen,
        lauf: L ? Object.assign({}, L, { besucht: L.besucht.slice(), geraeumt: L.geraeumt.slice(), siegel: L.siegel.slice(), verbraucht: Object.assign({}, L.verbraucht) }) : null };
    }

    deserialize(d) {
      this.reset();
      if (!d || typeof d !== 'object') return;
      this.stufe = int(d.stufe, 1, 999, 1);
      this.hoechste = int(d.hoechste, 0, 999, 0);
      if (d.bestwerte && typeof d.bestwerte === 'object' && !Array.isArray(d.bestwerte)) {
        for (const k in d.bestwerte) if (Number.isFinite(d.bestwerte[k])) this.bestwerte[k] = d.bestwerte[k];
      }
      this.offen = d.offen === true;
      this.lauf = readRun(d.lauf);
    }

    reset() {
      this.stufe = 1;
      this.hoechste = 0;
      this.bestwerte = {};
      this.lauf = null;
      this.offen = false;
    }

    start(seed) {
      this.lauf = { seed: seed >>> 0, stufe: this.stufe, besucht: [0], geraeumt: [], siegel: [], wiederbelebungen: G.dungeonData.run.lives,
        verbraucht: {}, letzterBoss: null, letzterRaum: 0, kampf: false };
      return this.lauf;
    }

    visit(roomId) {
      const L = this.lauf;
      if (!L || L.besucht.indexOf(roomId) >= 0) return false;
      L.besucht.push(roomId);
      return true;
    }

    clearRoom(roomId) {
      const L = this.lauf;
      if (!L || L.geraeumt.indexOf(roomId) >= 0) return false;
      L.geraeumt.push(roomId);
      L.letzterRaum = roomId;
      return true;
    }

    // Siegel eines Wächters (D2 vorläufig: beim Betreten der Arena). Speicherpunkt = diese Arena. → Zahl der Siegel oder −1
    seal(bossId, roomId) {
      const L = this.lauf;
      if (!L || !bossId || L.siegel.indexOf(bossId) >= 0) return -1;
      L.siegel.push(bossId);
      L.letzterBoss = roomId;
      return L.siegel.length;
    }

    gateOpen() {
      return !!this.lauf && this.lauf.siegel.length >= G.dungeonData.run.seals;
    }

    // Tod: → übrige Wiederbelebungen (≥ 0) oder −1 = Lauf vorbei (der vierte Tod)
    die() {
      const L = this.lauf;
      if (!L) return -1;
      if (L.wiederbelebungen <= 0) return -1;
      L.wiederbelebungen--;
      return L.wiederbelebungen;
    }

    // Ende (Sieg oder Tod/Aufgeben): Lauf weg; Sieg hebt die höchste geschaffte Stufe
    end(win) {
      const L = this.lauf;
      if (!L) return null;
      if (win) this.hoechste = Math.max(this.hoechste, L.stufe);
      this.lauf = null;
      return L;
    }
  }

  G.DungeonRun = DungeonRun;
})();
