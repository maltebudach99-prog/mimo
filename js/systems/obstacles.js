// Hindernisse mit Kollision (0.6 T2, wiederverwendbar für die Dungeons ab 0.8): statische Kreise und achsenparallele Rechtecke
// eines Raums. Eine Instanz am Namensraum (G.obstacles); jede Nutzung prüft zuerst `active` – ohne Raum (Hauptspiel) gibt es
// keine Hindernisse und keine Abfragen (Zähler `queries` belegt das im Test).
//
// setRoom(list, w, h)  list: [{ shape: 'circle', x, y, r } | { shape: 'rect', x, y, w, h }] in Weltkoordinaten (x/y = Mitte),
//                      null = keine Hindernisse. Daten werden einmal in flache Arrays + Raster (CSR, Zellen CELL px) übernommen.
// resolve(ent)         Kreis (ent.x, ent.y, ent.radius) aus den Hindernissen schieben (Gleiten an der Kante) + Raumgrenze
// overlaps(x, y, r)    liegt der Kreis in einem Hindernis?
// freeSpot(x, y, r, out)  nächster freier Punkt (für Spawn, Beute, Sprungziele)
// segment(x0, y0, x1, y1, r)  Anteil 0…1 der Strecke bis zum ersten Hindernis (1 = frei); hitIndex = getroffenes Hindernis
// sight(x0, y0, x1, y1)       freie Sichtlinie?
// place(ent)           wie resolve, setzt zusätzlich prevX/prevY (neu gesetzte Teilnehmer ohne Zwischenbild)
// steer(ent, dx, dy, look, out, gx, gy)  Umleitung: tangential am Hindernis vorbei; Seite je Hindernis gemerkt
//   (ent.obsSide/obsLast), bei Rechtecken über den kürzeren Weg Ecke → Ziel (gx, gy) gewählt
// Keine Allokation in Abfragen: Ausgaben gehen in mitgegebene Objekte, Doppelte über Stempel (Int32Array).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const CELL = 128;
  const MAX = 96; // Hindernisse je Raum
  const CIRCLE = 1;
  const RECT = 2;
  const EPS = 1e-6;
  const RING_DIRS = 16;
  const RING_STEPS = 8;

  class Obstacles {
    constructor() {
      this.active = false;
      this.count = 0;
      this.width = 0;
      this.height = 0;
      this.kind = new Uint8Array(MAX);
      this.cx = new Float32Array(MAX);
      this.cy = new Float32Array(MAX);
      this.a = new Float32Array(MAX); // Kreis: Radius; Rechteck: halbe Breite
      this.b = new Float32Array(MAX); // Rechteck: halbe Höhe
      this.stamp = new Int32Array(MAX);
      this.stampId = 0;
      this.cols = 0;
      this.rows = 0;
      this.cellStart = new Int32Array(1);
      this.cellItems = new Int32Array(0);
      this.queries = 0;   // Anzahl Abfragen (Test: Hauptspiel bleibt bei 0)
      this.hitIndex = -1; // letztes Hindernis aus segment()
      this._tmp = { x: 0, y: 0, radius: 0 };
    }

    setRoom(list, w, h) {
      this.count = 0;
      this.active = false;
      this.width = w || 0;
      this.height = h || 0;
      if (!list || !list.length || !w || !h) {
        this.cols = this.rows = 0;
        this.cellStart = new Int32Array(1);
        this.cellItems = new Int32Array(0);
        return;
      }
      for (let i = 0; i < list.length && this.count < MAX; i++) {
        const o = list[i];
        const k = this.count++;
        this.cx[k] = o.x;
        this.cy[k] = o.y;
        if (o.shape === 'rect') {
          this.kind[k] = RECT;
          this.a[k] = o.w / 2;
          this.b[k] = o.h / 2;
        } else {
          this.kind[k] = CIRCLE;
          this.a[k] = this.b[k] = o.r;
        }
      }
      // Raster (CSR): erst zählen, dann füllen – nur beim Raumwechsel
      this.cols = Math.max(1, Math.ceil(w / CELL));
      this.rows = Math.max(1, Math.ceil(h / CELL));
      const cells = this.cols * this.rows;
      const counts = new Int32Array(cells + 1);
      const each = (k, fn) => {
        const c0 = this._col(this.cx[k] - this.a[k]), c1 = this._col(this.cx[k] + this.a[k]);
        const r0 = this._row(this.cy[k] - this.b[k]), r1 = this._row(this.cy[k] + this.b[k]);
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) fn(r * this.cols + c);
      };
      for (let k = 0; k < this.count; k++) each(k, (cell) => counts[cell + 1]++);
      for (let i = 1; i <= cells; i++) counts[i] += counts[i - 1];
      const items = new Int32Array(counts[cells]);
      const fill = counts.slice(0, cells);
      for (let k = 0; k < this.count; k++) each(k, (cell) => { items[fill[cell]++] = k; });
      this.cellStart = counts;
      this.cellItems = items;
      this.stamp.fill(0);
      this.stampId = 0;
      this.active = this.count > 0;
    }

    clear() {
      this.setRoom(null, 0, 0);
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

    // Kreis aus einem Hindernis k schieben; true, wenn er drin lag
    _push(ent, k) {
      const r = ent.radius;
      if (this.kind[k] === CIRCLE) {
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

    resolve(ent) {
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
              if (this._push(ent, k)) hit = true;
            }
          }
        }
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

    overlaps(x, y, r) {
      if (!this.active) return false;
      this.queries++;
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
            if (this.kind[k] === CIRCLE) {
              const dx = x - this.cx[k];
              const dy = y - this.cy[k];
              const m = r + this.a[k];
              if (dx * dx + dy * dy < m * m) return true;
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

    // Nächster freier Punkt um (x, y): erst herausschieben, dann Ringsuche. Schreibt in out { x, y }; gibt out zurück.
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
      for (let step = 1; step <= RING_STEPS; step++) {
        const dist = step * Math.max(24, r);
        for (let k = 0; k < RING_DIRS; k++) {
          const ang = (Math.PI * 2 * k) / RING_DIRS;
          t.x = x + Math.cos(ang) * dist;
          t.y = y + Math.sin(ang) * dist;
          this._clampRoom(t);
          if (!this.overlaps(t.x, t.y, r)) {
            out.x = t.x;
            out.y = t.y;
            return out;
          }
        }
      }
      out.x = this.width / 2; // Notfall: Raummitte (die Layouts halten sie frei)
      out.y = this.height / 2;
      return out;
    }

    // Erster Treffer der Strecke (Kreis mit Radius r) mit einem Hindernis: Anteil 0…1, 1 = frei
    segment(x0, y0, x1, y1, r) {
      this.hitIndex = -1;
      if (!this.active) return 1;
      this.queries++;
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
            const t = this.kind[k] === CIRCLE
              ? hitCircle(x0, y0, dx, dy, this.cx[k], this.cy[k], this.a[k] + r)
              : hitRect(x0, y0, dx, dy, this.cx[k], this.cy[k], this.a[k] + r, this.b[k] + r);
            if (t < best) {
              best = t;
              this.hitIndex = k;
            }
          }
        }
      }
      return best;
    }

    sight(x0, y0, x1, y1) {
      return this.segment(x0, y0, x1, y1, 0) >= 1;
    }

    // Umleitung: (dx, dy) Wunschrichtung (Länge 1). Liegt in look px ein Hindernis im Weg, läuft der Teilnehmer
    // tangential daran vorbei – auf der Seite, auf der die Mitte des Hindernisses nicht liegt (gemerkt in ent.obsSide,
    // bis der Weg wieder frei ist: kein Hin- und Herzittern). Schreibt in out { x, y }.
    // gx/gy (optional): eigentliches Ziel – bei Rechtecken (Wandstücken) wird die Seite mit dem kürzeren Weg über die Ecke
    // zum Ziel gewählt (führt zum Durchgang). Die Seite bleibt je Hindernis gemerkt (ent.obsLast), auch wenn der Weg kurz frei
    // ist: an der Ecke schwenkt niemand zurück. ent.obsHit = in diesem Tick umgeleitet.
    steer(ent, dx, dy, look, out, gx, gy) {
      out.x = dx;
      out.y = dy;
      ent.obsHit = false;
      if (!this.active || (dx === 0 && dy === 0)) return out;
      const t = this.segment(ent.x, ent.y, ent.x + dx * look, ent.y + dy * look, ent.radius);
      const k = this.hitIndex;
      if (t >= 1 || k < 0) return out;
      ent.obsHit = true;
      // Normale an der nächsten Stelle des Hindernisses (Kreis: zur Mitte, Rechteck: nächster Punkt)
      let nx;
      let ny;
      if (this.kind[k] === CIRCLE) {
        nx = ent.x - this.cx[k];
        ny = ent.y - this.cy[k];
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
        if (this.kind[k] === RECT) {
          // Wandstück: Seite mit dem kürzeren Weg Teilnehmer → Ecke → Ziel
          const goalX = gx === undefined ? ent.x + dx * look * 4 : gx;
          const goalY = gy === undefined ? ent.y + dy * look * 4 : gy;
          const m = ent.radius + 8;
          let best = Infinity;
          let side = 1;
          for (let sgn = -1; sgn <= 1; sgn += 2) {
            const tx = -ny * sgn;
            const ty = nx * sgn;
            let cbx = 0, cby = 0, cbd = -Infinity;
            for (let c = 0; c < 4; c++) { // Ecke am weitesten in Tangentenrichtung
              const qx = this.cx[k] + (c & 1 ? 1 : -1) * (this.a[k] + m);
              const qy = this.cy[k] + (c & 2 ? 1 : -1) * (this.b[k] + m);
              const dd = (qx - ent.x) * tx + (qy - ent.y) * ty;
              if (dd > cbd) { cbd = dd; cbx = qx; cby = qy; }
            }
            const cost = Math.sqrt((cbx - ent.x) * (cbx - ent.x) + (cby - ent.y) * (cby - ent.y)) + Math.sqrt((goalX - cbx) * (goalX - cbx) + (goalY - cby) * (goalY - cby));
            if (cost < best) { best = cost; side = sgn; }
          }
          ent.obsSide = side;
        } else {
          // Säule: weg von ihrer Mitte
          const cross = dx * (this.cy[k] - ent.y) - dy * (this.cx[k] - ent.x);
          ent.obsSide = cross > 0 ? -1 : 1;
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

  G.Obstacles = Obstacles;
  G.obstacles = new Obstacles();
})();
