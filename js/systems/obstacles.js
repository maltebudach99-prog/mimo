// Hindernisse mit Kollision (0.6 T2, wiederverwendbar für die Dungeons ab 0.8): Kreise, achsenparallele Rechtecke und freie Formen
// (Polygone) eines Raums. Eine Instanz am Namensraum (G.obstacles); jede Nutzung prüft zuerst `active` – ohne Raum (Hauptspiel) gibt
// es keine Hindernisse und keine Abfragen (Zähler `queries` belegt das im Test).
//
// Gelände-Arten (T2 Teil 2, Daten js/data/terrain.js): fest (block 'solid', Maske 3) blockiert Laufen, Geschosse und Sicht;
// Graben (block 'trench', Maske 1) blockiert nur das Laufen – Geschosse und Sicht gehen darüber. Deko kommt nie hierher.
//
// setRoom(list, w, h, sx, sy)  list: [{ shape: 'circle', x, y, r } | { shape: 'rect', x, y, w, h } |
//                      { shape: 'poly', x, y, pts: [lx0, ly0, lx1, ly1, …] }] in Weltkoordinaten (x/y = Mitte, pts relativ zur Mitte,
//                      schon geglättet über G.terrain.smooth), dazu block ('solid' | 'trench') und id (Kennung für T4).
//                      list = null: kein Raum (Hauptspiel). Ein Raum (auch ohne Hindernisse) bekommt immer Maße und Raster.
//                      sx/sy: Startpunkt des Raums = Notfallpunkt von freeSpot (Standard Mitte).
// resolve(ent, ghost)  Kreis (ent.x, ent.y, ent.radius) aus den Hindernissen schieben (Gleiten an der Kante) + Raumgrenze.
//                      ghost = Gegner im Durchlass: nur Gräben schieben (durch feste Hindernisse darf er, durch Lava nie).
// overlaps(x, y, r, solidOnly)  liegt der Kreis in einem Hindernis (solidOnly: nur feste)?
// freeSpot(x, y, r, out)  nächster freier Punkt (für Spawn, Beute, Sprungziele) – nie in fest oder Graben
// segment(x0, y0, x1, y1, r)  Laufweg: Anteil 0…1 der Strecke bis zum ersten Hindernis (1 = frei); hitIndex = getroffenes Hindernis
// shot(x0, y0, x1, y1)        Geschoss: wie segment mit r = 0, nur feste Hindernisse (fliegt über Gräben)
// sight(x0, y0, x1, y1)       freie Sichtlinie? (nur feste Hindernisse)
// place(ent)           wie resolve, setzt zusätzlich prevX/prevY (neu gesetzte Teilnehmer ohne Zwischenbild)
// steer(ent, dx, dy, look, out, gx, gy)  Umleitung: tangential am Hindernis vorbei; Seite je Hindernis gemerkt
//   (ent.obsSide/obsLast), bei Rechtecken und Polygonen über den kürzeren Weg Ecke → Ziel (gx, gy) gewählt
// decaySide(ent, dt)   je Takt: ohne Kontakt (obsHit) seit 1 s → gemerkte Seite vergessen (0.6 T2 Teil 2, Vorschlag code-pruefer)
//
// Laufzeit (Anfügepunkte T4, ohne Boss-Logik): add(def) → Index | −1, remove(k), move(k, x, y), indexOf(id), alive[k].
//   T2 Teil 4b (B10 driftende Bruchstücke): pose(k, x, y, ang) setzt Mitte und Drehung (Bogenmaß, nur Polygone; Punkte aus
//   def.pts gedreht in den Vorrat, ohne Allokation) OHNE neues Raster; commit() baut danach EINMAL neu (viele Stücke je Takt).
//   ang[k] = aktuelle Drehung (der Maler dreht das zwischengespeicherte Bild mit – kein Neubacken beim Driften).
//   Jede Änderung baut das Raster neu (Ereignis, nie je Takt), zählt `version` hoch und ruft onChange(type, k) auf – main.js schiebt
//   dann Spieler, Gegner, Verbündete und Beute heraus und vergisst gemerkte Seiten. Plätze werden wiederverwendet.
//   Der Raumzustand wird nicht gespeichert: Beim Betreten baut setRoom ihn immer aus den Daten neu (verändert = wieder heil).
// Keine Allokation in Abfragen: Ausgaben gehen in mitgegebene Objekte, Doppelte über Stempel (Int32Array).
//
// Dungeon (0.10 D2b): setRoom(list, w, h, sx, sy, walls) mit walls = G.DungeonWalls (Kachelraster der Karte). Dann ist der Raum
// immer aktiv, und resolve/overlaps/segment/shot/sight/freeSpot beachten zusätzlich die Wände (fest: blockieren Laufen, Geschosse
// und Sicht, auch für Gegner im Durchlass). Ohne Dungeon ist walls null – keine einzige Abfrage des Rasters.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const CELL = 128;
  const MAX = 96;        // Hindernisse je Raum
  const PMAX = 4096;     // Polygonpunkte je Raum
  const CIRCLE = 1;
  const RECT = 2;
  const POLY = 3;
  const WALK = 1;        // Maske: blockiert Laufen
  const SHOT = 2;        // Maske: blockiert Geschosse und Sicht
  const EPS = 1e-6;
  const SKIN = 0.01;     // so weit über den Rand hinaus schieben (Float32-Rundung legt sonst knapp „innen“)
  const RING_DIRS = 16;
  const RING_STEPS = 40;
  const SIDE_FORGET = 1; // s ohne Kontakt → gemerkte Umgehungsseite vergessen
  const NO_CELLS = new Int32Array(1);
  const NO_ITEMS = new Int32Array(0);

  class Obstacles {
    constructor() {
      this.active = false;
      this.room = false;  // true = ein Raum ist gesetzt (add/remove/move möglich)
      this.count = 0;     // Plätze 0 … count−1 (tote haben alive 0)
      this.limit = MAX;   // wirksame Grenze des gesetzten Raums (setRoom)
      this.cap = MAX;     // Plätze insgesamt (Standard 96 je Raum; der Dungeon reserviert mehr, 0.10 D3b)
      this.alive = new Uint8Array(MAX);
      this.width = 0;
      this.height = 0;
      this.kind = new Uint8Array(MAX);
      this.mask = new Uint8Array(MAX);
      this.cx = new Float32Array(MAX);
      this.cy = new Float32Array(MAX);
      this.a = new Float32Array(MAX); // Kreis: Radius; Rechteck/Polygon: halbe Breite des Hüllrechtecks um (cx, cy)
      this.b = new Float32Array(MAX); // Rechteck/Polygon: halbe Höhe des Hüllrechtecks
      this.pStart = new Int32Array(MAX);
      this.pLen = new Int32Array(MAX);
      this.orient = new Int8Array(MAX); // Polygon: +1 = Punkte gegen den Uhrzeigersinn (y nach unten), −1 = im Uhrzeigersinn
      this.ang = new Float32Array(MAX);  // Drehung je Platz (pose, nur Polygone; 0 = wie in den Daten)
      this.lx = new Float32Array(PMAX); // Polygonpunkte relativ zur Mitte (move verschiebt nur die Mitte: keine Drift)
      this.ly = new Float32Array(PMAX);
      this.pTop = 0;
      this._lx2 = new Float32Array(PMAX); // zweiter Vorrat zum Verdichten (ohne Allokation)
      this._ly2 = new Float32Array(PMAX);
      this.tag = new Array(MAX).fill(null);
      this.def = new Array(MAX).fill(null); // Eingangsdaten je Platz (Szene: Bild, Art)
      this.stamp = new Int32Array(MAX);
      this.stampId = 0;
      this.cols = 0;
      this.rows = 0;
      this.cellStart = NO_CELLS;
      this.cellFill = NO_CELLS;
      this.cellItems = NO_ITEMS;
      this.safeX = 0;
      this.safeY = 0;
      this.version = 0;
      this.sliding = false; // commit() eines langsam gleitenden Hindernisses (main.js onChange schiebt nur sanft)
      this.onChange = null; // (type 'add' | 'remove' | 'move', k) → main.js
      this.queries = 0;   // Anzahl Abfragen (Test: Hauptspiel bleibt bei 0)
      this.walls = null;  // Dungeon-Wände (G.DungeonWalls, 0.10 D2b) oder null
      this.hitIndex = -1; // letztes Hindernis aus segment()/shot()
      this._tmp = { x: 0, y: 0, radius: 0 };
      this._qx = 0;       // _polyNear: nächster Randpunkt
      this._qy = 0;
      this._inside = false;
    }

    // Mehr Plätze bereitstellen (0.10 D3b: die ganze Dungeon-Karte ist ein Raum). Nur beim Betreten, nie im Loop;
    // vorhandene Einträge bleiben erhalten. Kleiner wird es nie (Turm und Welten nutzen nur die ersten 96).
    reserve(n) {
      n = Math.floor(n);
      if (!(n > this.cap)) return this.cap;
      const grow = (Ctor, old) => { const a = new Ctor(n); a.set(old); return a; };
      this.alive = grow(Uint8Array, this.alive);
      this.kind = grow(Uint8Array, this.kind);
      this.mask = grow(Uint8Array, this.mask);
      this.cx = grow(Float32Array, this.cx);
      this.cy = grow(Float32Array, this.cy);
      this.a = grow(Float32Array, this.a);
      this.b = grow(Float32Array, this.b);
      this.pStart = grow(Int32Array, this.pStart);
      this.pLen = grow(Int32Array, this.pLen);
      this.orient = grow(Int8Array, this.orient);
      this.ang = grow(Float32Array, this.ang);
      this.stamp = grow(Int32Array, this.stamp);
      for (let k = this.cap; k < n; k++) { this.tag.push(null); this.def.push(null); }
      this.cap = n;
      return n;
    }

    setRoom(list, w, h, sx, sy, walls) {
      this.roomId = (this.roomId || 0) + 1; // jeder setRoom-Aufruf = neuer Raum (G.bossArena räumt nur den eigenen ab, 0.7 WB0)
      this.count = 0;
      this.pTop = 0;
      this.active = false;
      this.alive.fill(0);
      this.tag.fill(null);
      this.def.fill(null);
      this.hitIndex = -1;
      this.width = w || 0;
      this.height = h || 0;
      this.room = !!(list && w && h);
      this.walls = (this.room && walls) || null; // Dungeon-Wände (0.10 D2b), sonst null
      this.limit = this.walls ? this.cap : MAX; // reserve() gilt nur im Dungeon; Turm und Welten bleiben bei 96
      if (!this.room) {
        this.cols = this.rows = 0;
        this.cellStart = NO_CELLS;
        this.cellFill = NO_CELLS;
        this.cellItems = NO_ITEMS;
        return;
      }
      this.safeX = sx === undefined ? w / 2 : sx;
      this.safeY = sy === undefined ? h / 2 : sy;
      for (let i = 0; i < list.length && this.count < this.limit; i++) this._store(this.count++, list[i]);
      this.cols = Math.max(1, Math.ceil(w / CELL));
      this.rows = Math.max(1, Math.ceil(h / CELL));
      const cells = this.cols * this.rows;
      this.cellStart = new Int32Array(cells + 1);
      this.cellFill = new Int32Array(cells + 1);
      let need = 0;
      for (let k = 0; k < this.count; k++) need += this._cellCount(k);
      this.cellItems = new Int32Array(need * 2 + 64);
      this.stamp.fill(0);
      this.stampId = 0;
      this._rebuild();
    }

    clear() {
      this.setRoom(null, 0, 0);
    }

    // Eintrag k aus Daten übernehmen (setRoom und add); false, wenn die Polygonpunkte nicht mehr in den Vorrat passen
    _store(k, o) {
      this.cx[k] = o.x;
      this.cy[k] = o.y;
      this.mask[k] = o.block === 'trench' ? WALK : WALK | SHOT;
      this.tag[k] = o.id || null;
      this.def[k] = o;
      this.ang[k] = 0;
      if (o.shape === 'rect') {
        this.kind[k] = RECT;
        this.a[k] = o.w / 2;
        this.b[k] = o.h / 2;
      } else if (o.shape === 'poly') {
        const n = o.pts.length >> 1;
        if (n < 3) return false;
        if (this.pTop + n > PMAX) this._compact(k);
        if (this.pTop + n > PMAX) return false;
        this.kind[k] = POLY;
        this.pStart[k] = this.pTop;
        this.pLen[k] = n;
        let hw = 0, hh = 0, area = 0;
        for (let i = 0; i < n; i++) {
          const x = o.pts[i * 2], y = o.pts[i * 2 + 1];
          this.lx[this.pTop + i] = x;
          this.ly[this.pTop + i] = y;
          if (Math.abs(x) > hw) hw = Math.abs(x);
          if (Math.abs(y) > hh) hh = Math.abs(y);
          const j = (i + 1) % n;
          area += x * o.pts[j * 2 + 1] - o.pts[j * 2] * y;
        }
        this.pTop += n;
        this.a[k] = hw;
        this.b[k] = hh;
        this.orient[k] = area >= 0 ? 1 : -1;
      } else {
        this.kind[k] = CIRCLE;
        this.a[k] = this.b[k] = o.r;
      }
      this.alive[k] = 1;
      return true;
    }

    // Polygon-Vorrat verdichten (nur lebende, ohne Platz `skip`) – zweiter Vorrat, keine Allokation
    _compact(skip) {
      let top = 0;
      for (let k = 0; k < this.count; k++) {
        if (k === skip || !this.alive[k] || this.kind[k] !== POLY) continue;
        const s = this.pStart[k], n = this.pLen[k];
        for (let i = 0; i < n; i++) { this._lx2[top + i] = this.lx[s + i]; this._ly2[top + i] = this.ly[s + i]; }
        this.pStart[k] = top;
        top += n;
      }
      const tx = this.lx, ty = this.ly;
      this.lx = this._lx2; this.ly = this._ly2;
      this._lx2 = tx; this._ly2 = ty;
      this.pTop = top;
    }

    _cellCount(k) {
      return (this._col(this.cx[k] + this.a[k]) - this._col(this.cx[k] - this.a[k]) + 1) *
        (this._row(this.cy[k] + this.b[k]) - this._row(this.cy[k] - this.b[k]) + 1);
    }

    // Raster (CSR) aus den lebenden Einträgen – nur beim Raumwechsel und bei add/remove/move (Ereignis)
    _rebuild() {
      const cells = this.cols * this.rows;
      const start = this.cellStart;
      start.fill(0);
      let total = 0;
      let alive = 0;
      for (let k = 0; k < this.count; k++) {
        if (!this.alive[k]) continue;
        alive++;
        const c0 = this._col(this.cx[k] - this.a[k]), c1 = this._col(this.cx[k] + this.a[k]);
        const r0 = this._row(this.cy[k] - this.b[k]), r1 = this._row(this.cy[k] + this.b[k]);
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { start[r * this.cols + c + 1]++; total++; }
      }
      for (let i = 1; i <= cells; i++) start[i] += start[i - 1];
      if (total > this.cellItems.length) this.cellItems = new Int32Array(total * 2 + 64); // nur bei Überlauf (Ereignis)
      const fill = this.cellFill;
      for (let i = 0; i <= cells; i++) fill[i] = start[i];
      const items = this.cellItems;
      for (let k = 0; k < this.count; k++) {
        if (!this.alive[k]) continue;
        const c0 = this._col(this.cx[k] - this.a[k]), c1 = this._col(this.cx[k] + this.a[k]);
        const r0 = this._row(this.cy[k] - this.b[k]), r1 = this._row(this.cy[k] + this.b[k]);
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) items[fill[r * this.cols + c]++] = k;
      }
      this.active = alive > 0 || !!this.walls;
      this.version++;
    }

    // ---------- Laufzeit (T4: Bosse verändern den Raum) ----------

    // Neues Hindernis (gleiches Format wie in setRoom) → Index oder −1 (kein Raum, voll, Polygon passt nicht)
    add(def) {
      if (!this.room || !def) return -1;
      let k = 0;
      while (k < this.count && this.alive[k]) k++;
      if (k >= this.limit) return -1;
      if (!this._store(k, def)) return -1;
      if (k === this.count) this.count++;
      this.stamp[k] = 0;
      this._rebuild();
      this._keepSafe();
      if (this.onChange) this.onChange('add', k);
      return k;
    }

    // Entfernen: gemerkte Umgehungsseiten (obsLast/obsSide) setzt der onChange-Empfänger (main.js) zurück; ohne ihn heilt decaySide nach 1 s
    remove(k) {
      if (!this.room || k < 0 || k >= this.count || !this.alive[k]) return false;
      this.alive[k] = 0;
      this.tag[k] = null;
      this.def[k] = null;
      this.stamp[k] = 0;
      if (this.hitIndex === k) this.hitIndex = -1;
      if (k === this.count - 1) while (this.count > 0 && !this.alive[this.count - 1]) this.count--;
      this._rebuild();
      if (this.onChange) this.onChange('remove', k); // main.js: gemerkte Seiten auf k vergessen (Platz wird wiederverwendet)
      return true;
    }

    // Mitte verschieben (Polygonpunkte sind relativ zur Mitte). Ereignisgesteuert, nicht je Takt (Raster wird neu gebaut).
    move(k, x, y) {
      if (!this.room || k < 0 || k >= this.count || !this.alive[k]) return false;
      this.cx[k] = x;
      this.cy[k] = y;
      this._rebuild();
      this._keepSafe();
      if (this.onChange) this.onChange('move', k);
      return true;
    }

    // Mitte und Drehung setzen, ohne das Raster neu zu bauen (danach commit()). Polygone: Punkte aus def.pts um ang gedreht.
    pose(k, x, y, ang) {
      if (!this.room || k < 0 || k >= this.count || !this.alive[k]) return false;
      this.cx[k] = x;
      this.cy[k] = y;
      if (this.kind[k] === POLY && ang !== this.ang[k]) {
        const pts = this.def[k].pts, st = this.pStart[k], n = this.pLen[k];
        const c = Math.cos(ang), sn = Math.sin(ang);
        let hw = 0, hh = 0;
        for (let i = 0; i < n; i++) {
          const px = pts[i * 2], py = pts[i * 2 + 1];
          const rx = px * c - py * sn, ry = px * sn + py * c;
          this.lx[st + i] = rx;
          this.ly[st + i] = ry;
          if (Math.abs(rx) > hw) hw = Math.abs(rx);
          if (Math.abs(ry) > hh) hh = Math.abs(ry);
        }
        this.a[k] = hw;
        this.b[k] = hh;
        this.ang[k] = ang;
      }
      return true;
    }

    // Nach pose(): Raster einmal neu, Notfallpunkt frei halten, Teilnehmer herausschieben (onChange 'move', k = −1 = mehrere)
    commit() {
      if (!this.room) return false;
      this._rebuild();
      this._keepSafe();
      if (this.onChange) this.onChange('move', -1);
      return true;
    }

    indexOf(id) {
      for (let k = 0; k < this.count; k++) if (this.alive[k] && this.tag[k] === id) return k;
      return -1;
    }

    // Notfallpunkt von freeSpot darf nie in einem Hindernis liegen (nach add/move neu suchen)
    _keepSafe() {
      if (!this.overlaps(this.safeX, this.safeY, 24)) return;
      const t = this._tmp;
      const step = 48;
      const maxR = Math.max(this.width, this.height);
      for (let d = step; d < maxR; d += step) {
        for (let i = 0; i < RING_DIRS; i++) {
          const ang = (Math.PI * 2 * i) / RING_DIRS;
          t.x = Math.max(24, Math.min(this.width - 24, this.safeX + Math.cos(ang) * d));
          t.y = Math.max(24, Math.min(this.height - 24, this.safeY + Math.sin(ang) * d));
          if (!this.overlaps(t.x, t.y, 24)) {
            this.safeX = t.x;
            this.safeY = t.y;
            return;
          }
        }
      }
    }

    _col(x) {
      const c = Math.floor(x / CELL);
      return c < 0 ? 0 : c >= this.cols ? this.cols - 1 : c;
    }

    _row(y) {
      const r = Math.floor(y / CELL);
      return r < 0 ? 0 : r >= this.rows ? this.rows - 1 : r;
    }

    // Neuer Stempel für eine Abfrage (jedes Hindernis höchstens einmal je Abfrage)
    _nextStamp() {
      if (++this.stampId > 2e9) {
        this.stamp.fill(0);
        this.stampId = 1;
      }
      return this.stampId;
    }

    // Polygon k: nächster Randpunkt zu (x, y) → this._qx/_qy, innen → this._inside; gibt das Abstandsquadrat zurück.
    // Innen-Test: Strahl nach rechts, halboffenes Intervall (yi > y) !== (yj > y) – Eckpunkte zählen genau einmal.
    _polyNear(k, x, y) {
      const s = this.pStart[k], n = this.pLen[k];
      const ox = this.cx[k], oy = this.cy[k];
      let best = Infinity;
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = ox + this.lx[s + i], yi = oy + this.ly[s + i];
        const xj = ox + this.lx[s + j], yj = oy + this.ly[s + j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj;
        const l2 = ex * ex + ey * ey;
        let u = l2 > EPS ? ((x - xj) * ex + (y - yj) * ey) / l2 : 0;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const qx = xj + ex * u, qy = yj + ey * u;
        const d2 = (x - qx) * (x - qx) + (y - qy) * (y - qy);
        if (d2 < best) { best = d2; this._qx = qx; this._qy = qy; }
      }
      this._inside = inside;
      return best;
    }

    // Kreis aus einem Hindernis k schieben; true, wenn er drin lag
    _push(ent, k) {
      const r = ent.radius;
      const kind = this.kind[k];
      if (kind === CIRCLE) {
        const dx = ent.x - this.cx[k];
        const dy = ent.y - this.cy[k];
        const min = r + this.a[k];
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) return false;
        const d = Math.sqrt(d2);
        if (d < EPS) { // genau in der Mitte: zur Raummitte hin hinaus
          ent.x = this.cx[k] + (this.cx[k] < this.width / 2 ? min : -min);
          return true;
        }
        ent.x = this.cx[k] + (dx / d) * min;
        ent.y = this.cy[k] + (dy / d) * min;
        return true;
      }
      if (kind === POLY) {
        const d2 = this._polyNear(k, ent.x, ent.y);
        const qx = this._qx, qy = this._qy;
        if (this._inside) { // Mitte im Polygon: über den nächsten Randpunkt hinaus
          let ux = qx - ent.x, uy = qy - ent.y;
          const d = Math.sqrt(ux * ux + uy * uy);
          if (d < EPS) { ux = qx - this.cx[k]; uy = qy - this.cy[k]; }
          const l = Math.sqrt(ux * ux + uy * uy) || 1;
          ent.x = qx + (ux / l) * (r + SKIN);
          ent.y = qy + (uy / l) * (r + SKIN);
          return true;
        }
        if (d2 >= r * r) return false;
        const d = Math.sqrt(d2);
        if (d < EPS) return false;
        ent.x = qx + ((ent.x - qx) / d) * (r + SKIN);
        ent.y = qy + ((ent.y - qy) / d) * (r + SKIN);
        return true;
      }
      const hw = this.a[k];
      const hh = this.b[k];
      const qx = Math.max(this.cx[k] - hw, Math.min(this.cx[k] + hw, ent.x));
      const qy = Math.max(this.cy[k] - hh, Math.min(this.cy[k] + hh, ent.y));
      const dx = ent.x - qx;
      const dy = ent.y - qy;
      const d2 = dx * dx + dy * dy;
      if (d2 >= r * r) return false;
      if (d2 > EPS) {
        const d = Math.sqrt(d2);
        ent.x = qx + (dx / d) * r;
        ent.y = qy + (dy / d) * r;
        return true;
      }
      // Mittelpunkt im Rechteck: über die nächste Seite hinaus
      const left = ent.x - (this.cx[k] - hw);
      const right = this.cx[k] + hw - ent.x;
      const top = ent.y - (this.cy[k] - hh);
      const bottom = this.cy[k] + hh - ent.y;
      const m = Math.min(left, right, top, bottom);
      if (m === left) ent.x = this.cx[k] - hw - r;
      else if (m === right) ent.x = this.cx[k] + hw + r;
      else if (m === top) ent.y = this.cy[k] - hh - r;
      else ent.y = this.cy[k] + hh + r;
      return true;
    }

    _clampRoom(ent) {
      const r = ent.radius;
      if (ent.x < r) ent.x = r;
      else if (ent.x > this.width - r) ent.x = this.width - r;
      if (ent.y < r) ent.y = r;
      else if (ent.y > this.height - r) ent.y = this.height - r;
    }

    // ghost (Gegner im Durchlass): nur Gräben schieben – durch feste Hindernisse darf er, durch Lava nie
    resolve(ent, ghost) {
      if (!this.active) return false;
      this.queries++;
      let moved = false;
      for (let pass = 0; pass < 3; pass++) {
        let hit = false;
        const s = this._nextStamp();
        const r = ent.radius;
        const c0 = this._col(ent.x - r), c1 = this._col(ent.x + r);
        const r0 = this._row(ent.y - r), r1 = this._row(ent.y + r);
        for (let row = r0; row <= r1; row++) {
          for (let col = c0; col <= c1; col++) {
            const cell = row * this.cols + col;
            for (let i = this.cellStart[cell]; i < this.cellStart[cell + 1]; i++) {
              const k = this.cellItems[i];
              if (this.stamp[k] === s) continue;
              this.stamp[k] = s;
              if (ghost && this.mask[k] & SHOT) continue;
              if (this._push(ent, k)) hit = true;
            }
          }
        }
        if (this.walls && this.walls.push(ent)) hit = true;
        if (!hit) break;
        moved = true;
        this._clampRoom(ent);
      }
      return moved;
    }

    // Neu gesetzte Teilnehmer (Beschwörung, Sprung der Bestie, Begleiter am Spieler): frei schieben, ohne Zwischenbild
    place(ent) {
      if (!this.active) return false;
      const moved = this.resolve(ent);
      if (moved) {
        ent.prevX = ent.x;
        ent.prevY = ent.y;
      }
      return moved;
    }

    // solidOnly: true = nur Feste (Geschosse halten an), 'trench' = nur Gräben, sonst alle
    overlaps(x, y, r, solidOnly) {
      if (!this.active) return false;
      this.queries++;
      if (this.walls && solidOnly !== 'trench' && this.walls.overlaps(x, y, r)) return true;
      const s = this._nextStamp();
      const c0 = this._col(x - r), c1 = this._col(x + r);
      const r0 = this._row(y - r), r1 = this._row(y + r);
      for (let row = r0; row <= r1; row++) {
        for (let col = c0; col <= c1; col++) {
          const cell = row * this.cols + col;
          for (let i = this.cellStart[cell]; i < this.cellStart[cell + 1]; i++) {
            const k = this.cellItems[i];
            if (this.stamp[k] === s) continue;
            this.stamp[k] = s;
            if (solidOnly === 'trench' ? (this.mask[k] & SHOT) : solidOnly && !(this.mask[k] & SHOT)) continue;
            const kind = this.kind[k];
            if (kind === CIRCLE) {
              const dx = x - this.cx[k];
              const dy = y - this.cy[k];
              const m = r + this.a[k];
              if (dx * dx + dy * dy < m * m) return true;
            } else if (kind === POLY) {
              const d2 = this._polyNear(k, x, y);
              if (this._inside || d2 < r * r) return true;
            } else {
              const qx = Math.max(this.cx[k] - this.a[k], Math.min(this.cx[k] + this.a[k], x));
              const qy = Math.max(this.cy[k] - this.b[k], Math.min(this.cy[k] + this.b[k], y));
              if ((x - qx) * (x - qx) + (y - qy) * (y - qy) < r * r) return true;
            }
          }
        }
      }
      return false;
    }

    // Liegt ein Kreis (Warnung) über einem Graben? Zum Zeichnen der dunklen Unterlage (Lesbarkeit über Lava)
    overTrench(x, y, r) {
      return this.active && this.overlaps(x, y, r, 'trench');
    }

    // Nächster freier Punkt um (x, y): erst herausschieben, dann Ringsuche (bis ~40 Ringe, auch neben großen Lavabecken),
    // zuletzt der Startpunkt des Raums. Schreibt in out { x, y }; gibt out zurück.
    freeSpot(x, y, r, out) {
      out.x = x;
      out.y = y;
      if (!this.active) return out;
      const t = this._tmp;
      t.x = x;
      t.y = y;
      t.radius = r;
      this._clampRoom(t);
      this.resolve(t);
      if (!this.overlaps(t.x, t.y, r)) {
        out.x = t.x;
        out.y = t.y;
        return out;
      }
      const maxD = Math.max(this.width, this.height);
      for (let step = 1; step <= RING_STEPS; step++) {
        const dist = step * Math.max(24, r);
        if (dist > maxD) break;
        for (let k = 0; k < RING_DIRS; k++) {
          const ang = (Math.PI * 2 * k) / RING_DIRS;
          t.x = x + Math.cos(ang) * dist;
          t.y = y + Math.sin(ang) * dist;
          this._clampRoom(t);
          if (!this.overlaps(t.x, t.y, r) && (!this.walls || this.walls.sees(x, y, t.x, t.y, r + 64))) { // Dungeon: nie im Nachbargang
            out.x = t.x;
            out.y = t.y;
            return out;
          }
        }
      }
      out.x = this.safeX; // Notfall: Startpunkt (wird nach add/move frei gehalten)
      out.y = this.safeY;
      return out;
    }

    // Landepunkt eines Sprungs, Teleports oder einer Beschwörung von (fx, fy) nach (tx, ty) → out. Im Dungeon (0.10 D2d) endet die
    // Strecke vor der ersten Wand (Körper r): nie hinter einer Wand, nie im Nachbargang. Ohne Dungeon genau wie freeSpot(tx, ty).
    landSpot(fx, fy, tx, ty, r, out) {
      if (!this.walls) return this.freeSpot(tx, ty, r, out);
      const dx = tx - fx, dy = ty - fy;
      const len = Math.sqrt(dx * dx + dy * dy);
      let k = 1;
      if (len > 1e-6) {
        // Steht der Start schon an der Wand (Körper berührt sie), prüft die Strecke nur die Mittellinie – sonst bliebe alles am Start
        const t = this.walls.segment(fx, fy, tx, ty, this.walls.overlaps(fx, fy, r) ? 0 : r);
        if (t < 1) k = Math.max(0, t - 2 / len);
      }
      this.freeSpot(fx + dx * k, fy + dy * k, r, out);
      if (!this.walls.sees(fx, fy, out.x, out.y, 0)) { out.x = fx; out.y = fy; } // Säule am Ende schob hinter die Wand → am Start
      return out;
    }

    // Teilnehmer neu setzen wie place, im Dungeon aber von (fx, fy) aus gesehen (Diener, Bestie, Begleiter am Spieler): nie hinter
    // einer Wand. Ohne Dungeon genau wie place(ent).
    placeFrom(ent, fx, fy) {
      if (!this.walls) return this.place(ent);
      const o = this._landOut || (this._landOut = { x: 0, y: 0 });
      this.landSpot(fx, fy, ent.x, ent.y, ent.radius, o);
      ent.x = ent.prevX = o.x;
      ent.y = ent.prevY = o.y;
      return true;
    }

    // Erster Treffer der Strecke (Kreis mit Radius r) mit einem Hindernis: Anteil 0…1, 1 = frei. need = Maske (Standard Laufen).
    // Kreuzt die Strecke einen Graben (Lava/Wasser/Abgrund)? Nur Gräben, feste Hindernisse zählen nicht (0.6 T3: Durchlass darf nie
    // über einen Graben führen – enemySystem setzt den Gegner dann auf seine Stelle vom Taktbeginn zurück).
    crossesTrench(x0, y0, x1, y1) {
      return this.segment(x0, y0, x1, y1, 0, WALK, true) < 1;
    }

    segment(x0, y0, x1, y1, r, need, trenchOnly, noWalls) { // noWalls: nur Hindernisse (Umleitung steer)
      this.hitIndex = -1;
      if (!this.active) return 1;
      this.queries++;
      const want = need || WALK;
      const dx = x1 - x0;
      const dy = y1 - y0;
      let best = 1;
      const s = this._nextStamp();
      const c0 = this._col(Math.min(x0, x1) - r), c1 = this._col(Math.max(x0, x1) + r);
      const r0 = this._row(Math.min(y0, y1) - r), r1 = this._row(Math.max(y0, y1) + r);
      for (let row = r0; row <= r1; row++) {
        for (let col = c0; col <= c1; col++) {
          const cell = row * this.cols + col;
          for (let i = this.cellStart[cell]; i < this.cellStart[cell + 1]; i++) {
            const k = this.cellItems[i];
            if (this.stamp[k] === s) continue;
            this.stamp[k] = s;
            if (!(this.mask[k] & want) || (trenchOnly && (this.mask[k] & SHOT))) continue;
            const kind = this.kind[k];
            const t = kind === CIRCLE
              ? hitCircle(x0, y0, dx, dy, this.cx[k], this.cy[k], this.a[k] + r)
              : kind === RECT
                ? hitRect(x0, y0, dx, dy, this.cx[k], this.cy[k], this.a[k] + r, this.b[k] + r)
                : this._hitPoly(k, x0, y0, dx, dy, r, best);
            if (t < best) {
              best = t;
              this.hitIndex = k;
            }
          }
        }
      }
      if (this.walls && !trenchOnly && !noWalls && best > 0) { // Wände blockieren Laufen, Geschosse und Sicht (hitIndex −1 = Wand)
        const t = this.walls.segment(x0, y0, x1, y1, r);
        if (t < best) {
          best = t;
          this.hitIndex = -1;
        }
      }
      return best;
    }

    // Geschosse: nur feste Hindernisse, fliegen über Gräben
    shot(x0, y0, x1, y1) {
      return this.segment(x0, y0, x1, y1, 0, SHOT);
    }

    sight(x0, y0, x1, y1) {
      return this.segment(x0, y0, x1, y1, 0, SHOT) >= 1;
    }

    // ---------- Erreichbarkeit (0.6 T3 Teil 3, ein Baustein für Eiswand-Prüfung und Wege-Sicherung der Gegner) ----------
    // Flutfüllung über ein Raster (Zelle cs px) ab (x, y) für einen Körper mit Radius r (feste Hindernisse UND Gräben sperren).
    // need > 0: bricht ab, sobald so viele Zellen erreicht sind (gibt die Zahl zurück; die Karte gilt danach nicht).
    // need = 0: ganze zusammenhängende Fläche; bleibt als Karte für reachHas/reachNearest gültig (reachVersion = version).
    // Nur bei Ereignissen bzw. höchstens alle groundZoneData.reach.every s (enemySystem) – nie je Bild. Ohne Allokation nach dem
    // ersten Aufruf (Raster wächst nur mit größeren Räumen).
    reachFill(x, y, r, cs, need) {
      if (!this.active) return 0;
      const cols = Math.ceil(this.width / cs);
      const rows = Math.ceil(this.height / cs);
      const n = cols * rows;
      if (!this._rGrid || this._rGrid.length < n) {
        this._rGrid = new Uint8Array(n);
        this._rQueue = new Int32Array(n);
      }
      const seen = this._rGrid;
      const queue = this._rQueue;
      seen.fill(0, 0, n);
      this._rCols = cols;
      this._rRows = rows;
      this._rCs = cs;
      this.reachVersion = -1;
      const c0 = Math.max(0, Math.min(cols - 1, Math.floor(x / cs)));
      const r0 = Math.max(0, Math.min(rows - 1, Math.floor(y / cs)));
      let head = 0;
      let tail = 0;
      queue[tail++] = r0 * cols + c0;
      seen[r0 * cols + c0] = 2; // 2 = erreichbar und frei, 1 = besucht, aber gesperrt
      while (head < tail) {
        const cell = queue[head++];
        if (need > 0 && head >= need) return head;
        const cc = cell % cols;
        const rr = (cell - cc) / cols;
        for (let k = 0; k < 4; k++) {
          const nc = cc + (k === 0 ? 1 : k === 1 ? -1 : 0);
          const nr = rr + (k === 2 ? 1 : k === 3 ? -1 : 0);
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
          const id = nr * cols + nc;
          if (seen[id]) continue;
          if (this.overlaps((nc + 0.5) * cs, (nr + 0.5) * cs, r)) {
            seen[id] = 1;
            continue;
          }
          seen[id] = 2;
          queue[tail++] = id;
        }
      }
      this._rCount = tail;
      if (need === 0) this.reachVersion = this.version;
      return tail;
    }

    // Gilt die Karte noch (seit der letzten vollen Füllung kein Gelände geändert)?
    reachValid() {
      return this.active && this.reachVersion === this.version;
    }

    // Liegt (x, y) auf der erreichbaren Fläche der letzten vollen Füllung? Toleranz: eine Zelle ringsum (Körper an einer Kante).
    reachHas(x, y) {
      if (!this.reachValid()) return true; // ohne gültige Karte nie etwas versetzen
      const cs = this._rCs;
      const c = Math.floor(x / cs);
      const r = Math.floor(y / cs);
      for (let dr = -1; dr <= 1; dr++) {
        const nr = r + dr;
        if (nr < 0 || nr >= this._rRows) continue;
        for (let dc = -1; dc <= 1; dc++) {
          const nc = c + dc;
          if (nc >= 0 && nc < this._rCols && this._rGrid[nr * this._rCols + nc] === 2) return true;
        }
      }
      return false;
    }

    // Treffbar von erreichbarem Boden? Eine Zelle der letzten vollen Füllung (ohne die Toleranz von reachHas), deren Mitte höchstens
    // maxDist px von (x, y) liegt und freie Sichtlinie hat. Ohne gültige Karte true (nie etwas versetzen). Nur bei Ereignissen
    // (enemySystem._guard je Gegner und Kartenstand einmal), ohne Allokation.
    hittableFrom(x, y, maxDist) {
      if (!this.reachValid()) return true;
      const cs = this._rCs, cols = this._rCols, rows = this._rRows;
      const c0 = Math.max(0, Math.floor((x - maxDist) / cs)), c1 = Math.min(cols - 1, Math.floor((x + maxDist) / cs));
      const r0 = Math.max(0, Math.floor((y - maxDist) / cs)), r1 = Math.min(rows - 1, Math.floor((y + maxDist) / cs));
      const m2 = maxDist * maxDist;
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          if (this._rGrid[r * cols + c] !== 2) continue;
          const cx = (c + 0.5) * cs, cy = (r + 0.5) * cs;
          if ((cx - x) * (cx - x) + (cy - y) * (cy - y) > m2) continue;
          if (this.sight(cx, cy, x, y)) return true;
        }
      }
      return false;
    }

    // Nächster freier Punkt der erreichbaren Fläche zu (x, y) für Radius r, mit Abstand zu (gx, gy) zwischen minGap und maxGap
    // (maxGap 0 = egal); sight: nur Zellen mit freier Sichtlinie zu (gx, gy) und ≥ edge px vom Raumrand. Schreibt in out { x, y };
    // false, wenn nichts passt. Nur beim Versetzen/Erzeugen (Ereignis).
    reachNearest(x, y, r, gx, gy, minGap, maxGap, sight, edge, out) {
      if (!this.reachValid()) return false;
      const cs = this._rCs;
      const cols = this._rCols;
      const q = this._rQueue;
      let best = Infinity;
      const lo = minGap * minGap;
      const hi = maxGap > 0 ? maxGap * maxGap : Infinity;
      const m = edge || 0;
      for (let i = 0; i < this._rCount; i++) {
        const cell = q[i];
        const cc = cell % cols;
        const cx = (cc + 0.5) * cs;
        const cy = ((cell - cc) / cols + 0.5) * cs;
        if (cx < m || cy < m || cx > this.width - m || cy > this.height - m) continue;
        const d2 = (cx - x) * (cx - x) + (cy - y) * (cy - y);
        if (d2 >= best) continue;
        const g2 = (cx - gx) * (cx - gx) + (cy - gy) * (cy - gy);
        if (g2 < lo || g2 > hi) continue;
        if (this.overlaps(cx, cy, r)) continue;
        if (sight && !this.sight(cx, cy, gx, gy)) continue;
        best = d2;
        out.x = cx;
        out.y = cy;
      }
      return best < Infinity;
    }

    // Strecke p0 + u·d (Kreis mit Radius r) gegen Polygon k: Start innen oder näher als r = 0; sonst je Kante Kapsel
    // (zwei Endkreise + zwei um r verschobene Kantenstrecken). limit: nur Treffer davor zählen.
    _hitPoly(k, x0, y0, dx, dy, r, limit) {
      const d2 = this._polyNear(k, x0, y0);
      if (this._inside || d2 < r * r - EPS) return 0;
      const s = this.pStart[k], n = this.pLen[k];
      const ox = this.cx[k], oy = this.cy[k];
      let best = limit;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = ox + this.lx[s + j], ay = oy + this.ly[s + j];
        const bx = ox + this.lx[s + i], by = oy + this.ly[s + i];
        if (r > 0) {
          let t = hitCircle(x0, y0, dx, dy, ax, ay, r);
          if (t < best) best = t;
          const ex = bx - ax, ey = by - ay;
          const el = Math.sqrt(ex * ex + ey * ey);
          if (el < EPS) continue;
          const nx = (-ey / el) * r, ny = (ex / el) * r;
          t = hitSeg(x0, y0, dx, dy, ax + nx, ay + ny, ex, ey);
          if (t < best) best = t;
          t = hitSeg(x0, y0, dx, dy, ax - nx, ay - ny, ex, ey);
          if (t < best) best = t;
        } else {
          const t = hitSeg(x0, y0, dx, dy, ax, ay, bx - ax, by - ay);
          if (t < best) best = t;
        }
      }
      return best;
    }

    // je Takt (Gegner: enemySystem vor der KI; Verbündete: allyAI): ohne Kontakt seit SIDE_FORGET s → gemerkte Seite vergessen.
    // obsHit setzt steer in diesem Takt neu; hier wird es nach dem Lesen gelöscht (Takte ohne steer zählen als „ohne Kontakt“).
    decaySide(ent, dt) {
      if (ent.obsHit) ent.obsFree = 0;
      else if ((ent.obsFree = (ent.obsFree || 0) + dt) >= SIDE_FORGET && ent.obsSide) {
        ent.obsSide = 0;
        ent.obsLast = -1;
      }
      ent.obsHit = false;
    }

    // Umleitung: (dx, dy) Wunschrichtung (Länge 1). Liegt in look px ein Hindernis im Weg, läuft der Teilnehmer
    // tangential daran vorbei – auf der Seite, auf der die Mitte des Hindernisses nicht liegt (gemerkt in ent.obsSide,
    // bis der Weg wieder frei ist: kein Hin- und Herzittern). Schreibt in out { x, y }.
    // gx/gy (optional): eigentliches Ziel – bei Rechtecken (Wandstücken) und Polygonen (Gräben) wird die Seite mit dem kürzeren
    // Weg über die Ecke zum Ziel gewählt (führt zum Durchgang). Die Seite bleibt je Hindernis gemerkt (ent.obsLast), auch wenn der
    // Weg kurz frei ist: an der Ecke schwenkt niemand zurück; nach 1 s ohne Kontakt vergisst decaySide sie (T2 Teil 2).
    // Grenze: bei stark konkaven Gräben (U-Form) kann die Ecke in der Bucht liegen – Daten halten Gräben dafür flach gebogen.
    // ent.obsHit = in diesem Tick umgeleitet.
    steer(ent, dx, dy, look, out, gx, gy) {
      out.x = dx;
      out.y = dy;
      ent.obsHit = false;
      if (!this.active || (dx === 0 && dy === 0)) return out;
      const t = this.segment(ent.x, ent.y, ent.x + dx * look, ent.y + dy * look, ent.radius, 0, false, true); // Wände: Wegeraster
      const k = this.hitIndex;
      if (t >= 1 || k < 0) return out;
      ent.obsHit = true;
      ent.obsFree = 0;
      // Normale an der nächsten Stelle des Hindernisses (Kreis: zur Mitte, Rechteck/Polygon: nächster Randpunkt)
      const kind = this.kind[k];
      let nx;
      let ny;
      if (kind === CIRCLE) {
        nx = ent.x - this.cx[k];
        ny = ent.y - this.cy[k];
      } else if (kind === POLY) {
        this._polyNear(k, ent.x, ent.y);
        nx = this._inside ? this._qx - ent.x : ent.x - this._qx;
        ny = this._inside ? this._qy - ent.y : ent.y - this._qy;
        if (nx * nx + ny * ny < EPS) {
          nx = ent.x - this.cx[k];
          ny = ent.y - this.cy[k];
        }
      } else {
        nx = ent.x - Math.max(this.cx[k] - this.a[k], Math.min(this.cx[k] + this.a[k], ent.x));
        ny = ent.y - Math.max(this.cy[k] - this.b[k], Math.min(this.cy[k] + this.b[k], ent.y));
        if (nx * nx + ny * ny < EPS) {
          nx = ent.x - this.cx[k];
          ny = ent.y - this.cy[k];
        }
      }
      const nl = Math.sqrt(nx * nx + ny * ny) || 1;
      nx /= nl;
      ny /= nl;
      if (!ent.obsSide || ent.obsLast !== k) {
        ent.obsLast = k;
        if (kind === CIRCLE) {
          // Säule: weg von ihrer Mitte
          const cross = dx * (this.cy[k] - ent.y) - dy * (this.cx[k] - ent.x);
          ent.obsSide = cross > 0 ? -1 : 1;
        } else {
          // Wandstück/Graben: Seite mit dem kürzeren Weg Teilnehmer → Ecke → Ziel
          const goalX = gx === undefined ? ent.x + dx * look * 4 : gx;
          const goalY = gy === undefined ? ent.y + dy * look * 4 : gy;
          const m = ent.radius + 8;
          let best = Infinity;
          let side = 1;
          for (let sgn = -1; sgn <= 1; sgn += 2) {
            const tx = -ny * sgn;
            const ty = nx * sgn;
            if (kind === POLY) this._polyCorner(k, tx, ty, m, ent.x, ent.y);
            else this._rectCorner(k, tx, ty, m, ent.x, ent.y);
            const cbx = this._qx, cby = this._qy;
            const cost = Math.sqrt((cbx - ent.x) * (cbx - ent.x) + (cby - ent.y) * (cby - ent.y)) + Math.sqrt((goalX - cbx) * (goalX - cbx) + (goalY - cby) * (goalY - cby));
            if (cost < best) { best = cost; side = sgn; }
          }
          ent.obsSide = side;
        }
      }
      // Tangente (senkrecht zur Normalen) auf der gemerkten Seite, mit etwas Wunschrichtung und leichtem Abstand nach außen
      const tx = -ny * ent.obsSide;
      const ty = nx * ent.obsSide;
      const near = 1 - t; // je näher, desto stärker tangential
      let ox = tx * (0.6 + near) + dx * (1 - near) * 0.6 + nx * 0.15;
      let oy = ty * (0.6 + near) + dy * (1 - near) * 0.6 + ny * 0.15;
      const ol = Math.sqrt(ox * ox + oy * oy) || 1;
      out.x = ox / ol;
      out.y = oy / ol;
      return out;
    }

    // Ecke des Rechtecks am weitesten in Tangentenrichtung (Abstand m auf beiden Achsen) → this._qx/_qy
    _rectCorner(k, tx, ty, m, px, py) {
      let cbd = -Infinity;
      for (let c = 0; c < 4; c++) {
        const qx = this.cx[k] + (c & 1 ? 1 : -1) * (this.a[k] + m);
        const qy = this.cy[k] + (c & 2 ? 1 : -1) * (this.b[k] + m);
        const dd = (qx - px) * tx + (qy - py) * ty;
        if (dd > cbd) { cbd = dd; this._qx = qx; this._qy = qy; }
      }
    }

    // Polygonpunkt am weitesten in Tangentenrichtung, um m entlang seiner Eckennormalen nach außen versetzt → this._qx/_qy
    _polyCorner(k, tx, ty, m, px, py) {
      const s = this.pStart[k], n = this.pLen[k];
      const ox = this.cx[k], oy = this.cy[k];
      const o = this.orient[k];
      let cbd = -Infinity;
      for (let i = 0; i < n; i++) {
        const prev = (i + n - 1) % n, next = (i + 1) % n;
        const x = ox + this.lx[s + i], y = oy + this.ly[s + i];
        // Außennormalen der beiden Kanten (Orientierung beachten), Mittel = Eckennormale
        let e1x = this.lx[s + i] - this.lx[s + prev], e1y = this.ly[s + i] - this.ly[s + prev];
        let e2x = this.lx[s + next] - this.lx[s + i], e2y = this.ly[s + next] - this.ly[s + i];
        const l1 = Math.sqrt(e1x * e1x + e1y * e1y) || 1, l2 = Math.sqrt(e2x * e2x + e2y * e2y) || 1;
        e1x /= l1; e1y /= l1; e2x /= l2; e2y /= l2;
        let vx = (e1y + e2y) * o, vy = -(e1x + e2x) * o;
        const vl = Math.sqrt(vx * vx + vy * vy) || 1;
        vx /= vl; vy /= vl;
        const qx = x + vx * m, qy = y + vy * m;
        const dd = (qx - px) * tx + (qy - py) * ty;
        if (dd > cbd) { cbd = dd; this._qx = qx; this._qy = qy; }
      }
    }
  }

  // Strecke p0 + u·d gegen Kreis (Mitte c, Radius R): kleinstes u in [0, 1] oder 1; Start im Kreis = 0
  function hitCircle(x0, y0, dx, dy, cx, cy, R) {
    const fx = x0 - cx;
    const fy = y0 - cy;
    const c = fx * fx + fy * fy - R * R;
    if (c <= 0) return 0;
    const a = dx * dx + dy * dy;
    if (a < EPS) return 1;
    const b = fx * dx + fy * dy;
    if (b >= 0) return 1; // läuft weg
    const disc = b * b - a * c;
    if (disc < 0) return 1;
    const u = (-b - Math.sqrt(disc)) / a;
    return u >= 0 && u < 1 ? u : 1;
  }

  // Strecke p0 + u·d gegen Strecke a + v·e (v in [0, 1]): u in [0, 1) oder 1; parallel = kein Treffer (Endkreise fangen das ab)
  function hitSeg(x0, y0, dx, dy, ax, ay, ex, ey) {
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < EPS) return 1;
    const wx = ax - x0, wy = ay - y0;
    const u = (wx * ey - wy * ex) / den;
    const v = (wx * dy - wy * dx) / den;
    return u >= 0 && u < 1 && v >= 0 && v <= 1 ? u : 1;
  }

  // Strecke gegen achsenparalleles Rechteck (Mitte c, halbe Maße hw/hh) – Slab-Test; Start im Rechteck = 0
  function hitRect(x0, y0, dx, dy, cx, cy, hw, hh) {
    const minX = cx - hw, maxX = cx + hw, minY = cy - hh, maxY = cy + hh;
    if (x0 > minX && x0 < maxX && y0 > minY && y0 < maxY) return 0;
    let t0 = 0;
    let t1 = 1;
    if (Math.abs(dx) < EPS) {
      if (x0 <= minX || x0 >= maxX) return 1;
    } else {
      let a = (minX - x0) / dx;
      let b = (maxX - x0) / dx;
      if (a > b) { const s = a; a = b; b = s; }
      if (a > t0) t0 = a;
      if (b < t1) t1 = b;
      if (t0 > t1) return 1;
    }
    if (Math.abs(dy) < EPS) {
      if (y0 <= minY || y0 >= maxY) return 1;
    } else {
      let a = (minY - y0) / dy;
      let b = (maxY - y0) / dy;
      if (a > b) { const s = a; a = b; b = s; }
      if (a > t0) t0 = a;
      if (b < t1) t1 = b;
      if (t0 > t1) return 1;
    }
    return t0 < 1 ? t0 : 1;
  }

  Obstacles.CIRCLE = CIRCLE; // Formen/Masken für Leser der Felder (bossKit N8 Windschatten, 0.6 T4 B1)
  Obstacles.SHOT = SHOT;
  G.Obstacles = Obstacles;
  G.obstacles = new Obstacles();
})();
