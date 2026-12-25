// Boss-Arena der Hauptwelt (0.7 WB0): Gelände nur während eines Bosskampfs in der Hauptwelt (die Hauptwelt hat sonst keine Hindernisse).
// Eine Instanz am Namensraum (G.bossArena). Kollision, Geschoss-Deckung und Laufzeit-Änderungen (Gelände-Befehle des bossKit, B3) laufen
// über das vorhandene Hindernis-System (G.obstacles, js/systems/obstacles.js) – hier nur Anlegen, Entfernen und Zeichnen.
//
// start(arena, cx, cy, W, H)  arena = G.bossData.defs[boss].arena: { pieces: [{ id, dx, dy, r, block?, look }], colors: { … } }.
//                             Stücke sind Kreise (dx/dy relativ zum Kampfort cx/cy, r in px, block 'solid' Standard = Deckung gegen Geschosse).
//                             Der Kampfort wird so weit nach innen geschoben, dass alle Stücke mit EDGE Abstand in der Welt liegen.
//                             Jedes Stück kommt über G.obstacles.add → main.js schiebt Spieler, Gegner, Verbündete und Beute heraus.
//                             Im Turm (G.obstacles.room = eigener Raum) tut start nichts. Bilder je Aussehen und Größe einmal gebacken.
// stop()                      Gelände weg, Hauptwelt wieder ohne Hindernisse und ohne Abfragen (Sieg, Tod, Weltwechsel, enemySystem.clear).
// render(ctx, camX, camY, vw, vh)  nur drawImage der sichtbaren, noch stehenden Stücke (gebrochene fehlen = Gelände-Befehl remove)
//                             und des Schutts gebrochener Stücke (darunter).
// rubble(x, y, r, look)       Schutt eines gebrochenen Stücks (0.7 WB1 Säulenbruch): nur Zeichnung, keine Kollision, höchstens MAX_RUBBLE.
// Aussehen: G.worldLooks.arena[look] = { pad, draw(ctx, x, y, r, C, rnd), rubble?(ctx, x, y, r, C, rnd) } mit C = arena.colors.
// Zustand nur zur Laufzeit (nie gespeichert).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const EDGE = 160; // Mindestabstand der Stücke zur Weltkante (px)
  const MAX_RUBBLE = 8; // Schutt gebrochener Stücke je Kampf (feste Liste, keine Allokation beim Bruch)

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296;
  }

  class BossArena {
    constructor() {
      this.active = false;
      this.cx = 0;
      this.cy = 0;
      this.colors = null;
      this.roomId = 0; // G.obstacles.roomId des eigenen Raums
      this.sprites = new Map(); // Schlüssel look|r → Canvas mit .half
      this.stats = { starts: 0, bakes: 0 };
      this.rubbles = [];
      for (let i = 0; i < MAX_RUBBLE; i++) this.rubbles.push({ x: 0, y: 0, img: null });
      this.nRubble = 0;
    }

    start(arena, cx, cy, W, H) {
      const O = G.obstacles;
      if (this.active || O.room || !arena || !arena.pieces || !arena.pieces.length) return false;
      let reach = 0;
      for (const p of arena.pieces) reach = Math.max(reach, Math.max(Math.abs(p.dx), Math.abs(p.dy)) + p.r);
      const m = Math.min(reach + EDGE, W / 2, H / 2);
      this.cx = Math.max(m, Math.min(W - m, cx));
      this.cy = Math.max(m, Math.min(H - m, cy));
      this.colors = arena.colors || {};
      for (const p of arena.pieces) this._sprite(p.look, p.r); // zuerst backen (unbekanntes Aussehen bricht ab, bevor Gelände steht)
      O.setRoom([], W, H, this.cx, this.cy); // eigener „Raum“ in Weltgröße, zunächst leer (add() braucht einen Raum)
      this.roomId = O.roomId;
      for (const p of arena.pieces) {
        O.add({ shape: 'circle', x: this.cx + p.dx, y: this.cy + p.dy, r: p.r, block: p.block || 'solid', id: p.id, look: p.look });
      }
      for (const p of arena.pieces) { const L = G.worldLooks.arena[p.look]; if (L.rubble) this._sprite(p.look, p.r, true); } // Schutt vorbacken
      this.nRubble = 0;
      this.active = true;
      this.stats.starts++;
      return true;
    }

    stop() {
      if (!this.active) return;
      this.active = false;
      const O = G.obstacles;
      if (O.roomId === this.roomId) O.setRoom(null, O.width, O.height); // nur den eigenen Raum (ein inzwischen gesetzter Turm-Raum bleibt)
      this.sprites.clear();
      this.colors = null;
      this.nRubble = 0;
      for (let i = 0; i < MAX_RUBBLE; i++) this.rubbles[i].img = null;
    }

    rubble(x, y, r, look) {
      if (!this.active || !look || this.nRubble >= MAX_RUBBLE) return false;
      const img = this.sprites.get(look + '|' + r + '|s');
      if (!img) return false;
      const q = this.rubbles[this.nRubble++];
      q.x = x; q.y = y; q.img = img;
      return true;
    }

    _sprite(look, r, rubble) {
      const key = look + '|' + r + (rubble ? '|s' : '');
      if (this.sprites.has(key)) return this.sprites.get(key);
      const L = G.worldLooks && G.worldLooks.arena[look];
      if (!L) throw new Error('Unbekanntes Arena-Aussehen: ' + look);
      const half = Math.ceil(r + (L.pad || 12));
      const cv = document.createElement('canvas');
      cv.width = cv.height = half * 2;
      (rubble ? L.rubble : L.draw).call(L, cv.getContext('2d'), half, half, r, this.colors, rng(r * 7919 + look.length * 131 + (rubble ? 17 : 0)));
      cv.half = half;
      this.sprites.set(key, cv);
      this.stats.bakes++;
      return cv;
    }

    render(ctx, camX, camY, vw, vh) {
      if (!this.active) return;
      for (let i = 0; i < this.nRubble; i++) {
        const q = this.rubbles[i], h = q.img.half;
        if (q.x + h < camX || q.x - h > camX + vw || q.y + h < camY || q.y - h > camY + vh) continue;
        ctx.drawImage(q.img, Math.round(q.x) - h, Math.round(q.y) - h);
      }
      const O = G.obstacles;
      for (let k = 0; k < O.count; k++) {
        if (!O.alive[k]) continue;
        const d = O.def[k];
        if (d && !d.look && d.pts2 && (d.kind === 'root' || (d.kind === 'ice' && d.id))) { this._root(ctx, d, camX, camY, vw, vh); continue; } // Deckungsblock: Wurzelwand (WB2 Dornenhecke), Eisblock (WB3 Ymrak, nur mit Kennung – Eiswände werden gedreht gesetzt)
        const s = d && d.look ? this.sprites.get(d.look + '|' + d.r) : null;
        if (!s) continue;
        const x = O.cx[k], y = O.cy[k];
        if (x + s.half < camX || x - s.half > camX + vw || y + s.half < camY || y - s.half > camY + vh) continue;
        ctx.drawImage(s, Math.round(x) - s.half, Math.round(y) - s.half);
      }
    }

    // Deckungsblöcke im Bosskampf der Hauptwelt (0.7 WB2 Wurzelwand rootWall, WB3 Eisblock iceBlock): Deckungsblock (enemySystem.placeCover) hat kein gebackenes Aussehen –
    // höchstens 3 gleichzeitig, als Vektor gezeichnet: dunkler Rand, Füllung, hellere Oberkante, Dornen bzw. Riss. Farben artStyle.rootWall/iceBlock.
    _root(ctx, d, camX, camY, vw, vh) {
      if (d.x + 60 < camX || d.x - 60 > camX + vw || d.y + 60 < camY || d.y - 60 > camY + vh) return;
      const ice = d.kind === 'ice', C = ice ? G.artStyle.iceBlock : G.artStyle.rootWall, P = d.pts2; // geglättete Punkte aus GroundZones.coverDef
      ctx.beginPath();
      for (let i = 0; i < P.length; i++) { const x = d.x + P[i][0], y = d.y + P[i][1]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.closePath();
      ctx.fillStyle = C.fill; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.edge; ctx.stroke();
      if (ice) { // Eisblock: hellere Oberseite zum Licht (oben links) versetzt, ein dunkler Riss
        ctx.beginPath();
        for (let i = 0; i < P.length; i++) { const x = d.x + P[i][0] * 0.66 - 4, y = d.y + P[i][1] * 0.66 - 5; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.closePath();
        ctx.fillStyle = C.top; ctx.fill();
        ctx.lineWidth = 1.6; ctx.strokeStyle = C.crack;
        ctx.beginPath(); ctx.moveTo(d.x + P[0][0] * 0.5, d.y + P[0][1] * 0.5); ctx.lineTo(d.x + 3, d.y - 2); ctx.lineTo(d.x + P[3][0] * 0.55, d.y + P[3][1] * 0.55);
        ctx.stroke();
        return;
      }
      ctx.lineWidth = 2; ctx.strokeStyle = C.top;
      ctx.beginPath();
      for (let i = 0; i < P.length; i++) { // Dornen nach außen an jeder Ecke
        const px = P[i][0], py = P[i][1], l = Math.sqrt(px * px + py * py) || 1;
        ctx.moveTo(d.x + px * 0.6, d.y + py * 0.6); ctx.lineTo(d.x + px * 0.95, d.y + py * 0.95);
        ctx.moveTo(d.x + px, d.y + py); ctx.lineTo(d.x + px + (px / l) * 7, d.y + py + (py / l) * 7);
      }
      ctx.stroke();
    }
  }

  G.bossArena = new BossArena();
})();
