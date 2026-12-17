// Turm-Räume (0.6 T2): Szene eines Raums aus den Daten (js/data/towerRooms.js, Gelände-Arten js/data/terrain.js).
// T2 Teil 2 – neuer Look (Stilprobe B1, Werte art-director in zone.look):
//   Boden    zwei Wege im Vergleich (der Nutzer entscheidet, danach bleibt nur einer): 'painted' = unregelmäßige Steinplatten
//            (Voronoi + Lloyd) per Code, 'texture' = Bodenkachel als Bild (assets/turm/…, Herkunft assets/turm/HERKUNFT.md), im Code
//            per Canvas-Mischmodus umgefärbt (entsättigt → Palette, dunkler; unter file:// nur drawImage, nie getImageData).
//            Beide: einmal vorgerendert, keine Rechtecke im Bild.
//   Stimmung Ebene in ¼-Auflösung je Raum: Wolken-Hell/Dunkel (bricht die Wiederholung), Nebel, Lichtinseln, kühle Ecken.
//   Rand     unregelmäßige Felskante statt gerader Wand (vorgerenderte Streifen), Rand-Deko (Brocken, Geröll, Asche, Flechten,
//            Risse) nur im Randband, zur Mitte hin auslaufend – ruhige Mitte für 40 Gegner und Warnkreise.
//   Gelände  Lava (Graben): Kruste, Glut-Verlauf, Puls ≤ 1,2 Hz, Bodenschein Magenta (Orange nur in der Lava).
//   Hindernisse  heller als der Boden, Kantenring, dunkle Kontur, Schatten (Stilblatt-Regel „Hindernis = heller + Kontur“).
// Nur Anzeige; Kollision: js/systems/obstacles.js. Laufzeit-Änderungen (T4) gleicht render() über G.obstacles.version ab.
//
// G.RoomScene(zone, room, zoneId)  zone = G.towerRooms[id], room = zone.rooms[i] oder zone.bossArena
//   .w / .h            Raummaße (= Spielfeldgrenze, main.js applyBounds)
//   .startX / .startY  Spielerstart (Daten `start`, Standard Mitte) = Notfallpunkt von G.obstacles.freeSpot
//   .obstacles         Hindernisse in Weltkoordinaten (für G.obstacles.setRoom; Ausgangszustand, wird nie verändert)
//   .theme             Thema für world/weather/groundLight (Hintergrund, Partikel, Tönung, Vignette)
//   .margin            so weit sieht die Kamera über den Rand (Felskante)
//   .render(ctx, camX, camY, viewW, viewH, t)
// G.roomPainter.RUNES[zoneId](ctx, x, y, s)   Leitform je Bereich (auch für die Übersicht/Siegel später)
// G.roomPainter.setFloorStyle('painted' | 'texture') → Promise (lädt die Bodenbilder); bis zur Wahl des Nutzers (T2 Teil 2)
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const TILE = 1024;     // Kachel Weg B (Weg A: Bildgröße)
  const MOOD = 4;        // Stimmungsebene in ¼-Auflösung
  const EDGE_IN = 70;    // so weit reicht der Felskanten-Streifen ins Feld (Schatten)
  const PAD = 26;        // Bildrand der Hindernis-Bilder für Schatten und Kontur

  let floorStyle = 'painted';
  const textures = new Map(); // src → Image
  const tiles = new Map();    // zoneId:style → Canvas (je Bereich einmal)

  // Kleiner fester Zufall (gleicher Raum = gleiches Bild)
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) >>> 0;
      s ^= s >>> 13;
      return (s >>> 0) / 4294967296;
    };
  }
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }
  const rgba = (hex, a) => G.drawKit.rgba(hex, a);
  function polyPath(g, pts, ox, oy) {
    g.beginPath();
    g.moveTo(pts[0][0] + ox, pts[0][1] + oy);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] + ox, pts[i][1] + oy);
    g.closePath();
  }
  // Unregelmäßiger Umriss (Fels, Brocken): n Punkte auf einem Kreis mit Radius r·(1 ± j)
  function blobPoints(rnd, r, n, j) {
    const pts = [];
    const a0 = rnd() * TAU;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU + (rnd() - 0.5) * (TAU / n) * 0.5;
      const d = r * (1 - j + rnd() * j * 2);
      pts.push([Math.cos(a) * d, Math.sin(a) * d]);
    }
    return pts;
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // ---------- Leitformen (ohne Farbe erkennbar) ----------
  const RUNES = {
    // B1 Glut: auf der Spitze stehende Raute, darin drei senkrechte Flammenstriche (oben spitz, nicht gewellt wie Wasser)
    glut(ctx, x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s * 0.8, y);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - s * 0.8, y);
      ctx.closePath();
      ctx.stroke();
      for (let k = -1; k <= 1; k++) {
        const fx = x + k * s * 0.28;
        const top = y - s * (k === 0 ? 0.62 : 0.42);
        ctx.beginPath();
        ctx.moveTo(fx, y + s * 0.42);
        ctx.lineTo(fx, y - s * 0.05);
        ctx.quadraticCurveTo(fx + s * 0.1, top + s * 0.18, fx, top);
        ctx.stroke();
      }
    },
  };

  // ---------- Boden Weg B: unregelmäßige Steinplatten (Voronoi auf dem Torus, einmal Lloyd) ----------
  function clipHalf(poly, mx, my, nx, ny) { // behält Punkte mit (p − m)·n ≤ 0
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const da = (a[0] - mx) * nx + (a[1] - my) * ny;
      const db = (b[0] - mx) * nx + (b[1] - my) * ny;
      if (da <= 0) out.push(a);
      if ((da <= 0) !== (db <= 0)) {
        const u = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
      }
    }
    return out;
  }
  function voronoiCells(sites, n, cell, size) {
    const cells = [];
    for (let gy = 0; gy < n; gy++) {
      for (let gx = 0; gx < n; gx++) {
        const s = sites[gy * n + gx];
        let poly = [[s[0] - cell * 3, s[1] - cell * 3], [s[0] + cell * 3, s[1] - cell * 3], [s[0] + cell * 3, s[1] + cell * 3], [s[0] - cell * 3, s[1] + cell * 3]];
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (!dx && !dy) continue;
            const qx = gx + dx, qy = gy + dy;
            const o = sites[((qy + n) % n) * n + ((qx + n) % n)];
            const ox = o[0] + Math.floor(qx / n) * size;
            const oy = o[1] + Math.floor(qy / n) * size;
            poly = clipHalf(poly, (s[0] + ox) / 2, (s[1] + oy) / 2, ox - s[0], oy - s[1]);
          }
        }
        cells.push(poly);
      }
    }
    return cells;
  }
  function paintStones(L, seed) {
    const size = TILE;
    const n = Math.max(4, Math.round(size / L.stone.spacing));
    const cell = size / n;
    const rnd = rng(seed);
    let sites = [];
    for (let gy = 0; gy < n; gy++) for (let gx = 0; gx < n; gx++) sites.push([(gx + 0.15 + rnd() * 0.7) * cell, (gy + 0.15 + rnd() * 0.7) * cell]);
    let cells = voronoiCells(sites, n, cell, size);
    // Lloyd: Punkte in die Schwerpunkte (gleichmäßigere Platten), danach neu schneiden
    sites = cells.map((p) => {
      let x = 0, y = 0;
      for (const q of p) { x += q[0]; y += q[1]; }
      return [((x / p.length) % size + size) % size, ((y / p.length) % size + size) % size];
    });
    cells = voronoiCells(sites.map((s, i) => s), n, cell, size);
    const c = canvas(size, size);
    const g = c.getContext('2d');
    g.fillStyle = L.stone.joint;
    g.fillRect(0, 0, size, size);
    g.lineJoin = 'round';
    for (let i = 0; i < cells.length; i++) {
      const p = cells[i];
      const col = L.stone.colors[Math.floor(rnd() * L.stone.colors.length)];
      const shade = (rnd() - 0.5) * 0.06;
      for (let oy = -size; oy <= size; oy += size) {
        for (let ox = -size; ox <= size; ox += size) {
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          for (const q of p) { minX = Math.min(minX, q[0] + ox); maxX = Math.max(maxX, q[0] + ox); minY = Math.min(minY, q[1] + oy); maxY = Math.max(maxY, q[1] + oy); }
          if (maxX < 0 || maxY < 0 || minX > size || minY > size) continue;
          g.save();
          polyPath(g, p, ox, oy);
          g.fillStyle = col;
          g.fill();
          g.clip();
          // leichter Verlauf je Platte (oben links heller) ±3 %
          const gr = g.createLinearGradient(minX, minY, maxX, maxY);
          gr.addColorStop(0, shade > 0 ? `rgba(255,255,255,${0.035 + shade})` : 'rgba(255,255,255,0.02)');
          gr.addColorStop(1, `rgba(0,0,0,${0.10 - shade})`);
          g.fillStyle = gr;
          g.fillRect(minX, minY, maxX - minX, maxY - minY);
          // Kantenlicht oben/links, Kantenschatten unten/rechts (innen, über Clip)
          g.lineWidth = 3;
          g.strokeStyle = rgba(L.stone.light, 0.55);
          polyPath(g, p, ox + 1.5, oy + 1.5);
          g.stroke();
          g.lineWidth = 4;
          g.strokeStyle = rgba(L.stone.shadow, 0.6);
          polyPath(g, p, ox - 2, oy - 2);
          g.stroke();
          g.restore();
          g.lineWidth = L.stone.jointWidth;
          g.strokeStyle = L.stone.joint;
          polyPath(g, p, ox, oy);
          g.stroke();
        }
      }
    }
    // feine Körnung ±2 % (gemalter Look), nahtlos
    for (let k = 0; k < 14000; k++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.035)';
      g.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 2, 1 + rnd() * 1.5);
    }
    return c;
  }

  // ---------- Boden Weg A: Bodenkachel als Bild, im Code umgefärbt ----------
  function loadTexture(src) {
    let img = textures.get(src);
    if (!img) {
      img = new Image();
      img.decoding = 'async';
      img.src = src;
      textures.set(src, img);
    }
    return img;
  }
  function paintTexture(L) {
    const T = L.texture;
    const img = loadTexture(T.src);
    if (!img.complete || !img.naturalWidth) return null;
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = canvas(w, h);
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'overlay'; // mehr Kontrast (Platten, Fugen)
    g.globalAlpha = T.contrast;
    g.drawImage(img, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'saturation'; // Orange der Vorlage raus
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'color'; // Farbton/Sättigung der Palette, Helligkeit der Vorlage
    g.fillStyle = T.tint;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'multiply'; // dunkler (Bodenhelligkeit der Palette)
    g.fillStyle = T.level;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    return c;
  }
  function floorTile(zone, zoneId) {
    const key = zoneId + ':' + floorStyle;
    let t = tiles.get(key);
    if (!t) {
      t = floorStyle === 'texture' && zone.look.texture ? paintTexture(zone.look) : null;
      if (t || floorStyle !== 'texture') tiles.set(key, t || (t = paintStones(zone.look, hashStr(zoneId))));
      else t = paintStones(zone.look, hashStr(zoneId)); // Textur noch nicht geladen: Ersatz nicht merken (nächster Versuch beim nächsten Bau)
    }
    return t;
  }

  // ---------- Hindernisse (vorgemalte Bilder, Mitte = Bildmitte) ----------
  function shadowUnder(g, draw, L) { // weicher Schatten in zwei Lagen (+5/+7 und +8/+11)
    g.save();
    g.fillStyle = rgba(L.ob.shadow, 0.35);
    g.translate(8, 11);
    draw();
    g.fill();
    g.translate(-3, -4);
    g.fillStyle = rgba(L.ob.shadow, 0.4);
    draw();
    g.fill();
    g.restore();
  }
  function spriteFor(o, zone, zoneId) {
    const P = zone.palette;
    const L = zone.look;
    const O = L.ob;
    const rune = RUNES[zoneId];
    const ext = o.shape === 'rect' ? Math.max(o.w, o.h) : o.shape === 'poly' ? polyExtent(o.pts) * 2 : o.r * 2;
    const w = (o.shape === 'rect' ? o.w : ext) + PAD * 2;
    const h = (o.shape === 'rect' ? o.h : ext) + PAD * 2;
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const cx = w / 2;
    const cy = h / 2;
    g.lineJoin = 'round';
    switch (o.kind) {
      case 'brazier': {
        const r = o.r;
        const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
        shadowUnder(g, circ, L);
        circ();
        g.fillStyle = O.brazierRim;
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = O.pillarEdge; // Kantenring innen
        g.beginPath();
        g.arc(cx, cy, r - 1.5, 0, TAU);
        g.stroke();
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        g.beginPath();
        g.arc(cx, cy, r + 1, 0, TAU);
        g.stroke();
        for (let k = 0; k < 6; k++) { // Halterungen
          const a = (k * TAU) / 6 + 0.3;
          g.fillStyle = O.pillarEdge;
          g.beginPath();
          g.arc(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, 2.6, 0, TAU);
          g.fill();
        }
        g.fillStyle = P.coal; // Kohleschale
        g.beginPath();
        g.arc(cx, cy, r * 0.64, 0, TAU);
        g.fill();
        const rnd = rng(hashStr(o.kind + o.x + ':' + o.y));
        for (let k = 0; k < 10; k++) { // Kohlen mit Glutrand (Magenta, nie Orange)
          const a = rnd() * TAU;
          const d = rnd() * r * 0.44;
          g.fillStyle = k % 3 ? P.coal2 : P.vein;
          g.beginPath();
          g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 + rnd() * 4, 0, TAU);
          g.fill();
        }
        break;
      }
      case 'pillar': {
        const r = o.r;
        const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
        shadowUnder(g, circ, L);
        circ();
        g.fillStyle = O.pillarSide; // Säulenfuß (Ring)
        g.fill();
        const top = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx - 2, cy - 3, r * 0.85);
        top.addColorStop(0, O.pillarEdge);
        top.addColorStop(0.45, O.pillarTop);
        top.addColorStop(1, O.pillarTop);
        g.fillStyle = top; // Oberseite (etwas kleiner = Höhe)
        g.beginPath();
        g.arc(cx - 2, cy - 3, r * 0.82, 0, TAU);
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = O.pillarEdge;
        g.stroke();
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        g.beginPath();
        g.arc(cx, cy, r + 1, 0, TAU);
        g.stroke();
        if (rune) {
          g.strokeStyle = rgba(P.core, 0.5);
          g.lineWidth = 2;
          rune(g, cx - 2, cy - 3, r * 0.46);
        }
        break;
      }
      case 'rock': {
        const pts = o.pts2;
        const path = () => polyPath(g, pts, cx, cy);
        shadowUnder(g, path, L);
        path();
        g.fillStyle = O.rockSide;
        g.fill();
        // Oberseite: gleiche Form, etwas kleiner und nach oben links versetzt (Höhe), mit Verlauf
        g.save();
        g.translate(cx - 2, cy - 3);
        g.scale(0.84, 0.84);
        polyPath(g, pts, 0, 0);
        const e = polyExtent(o.pts);
        const gr = g.createLinearGradient(-e, -e, e, e);
        gr.addColorStop(0, O.rockEdge);
        gr.addColorStop(0.35, O.rockTop);
        gr.addColorStop(1, O.rockSide);
        g.fillStyle = gr;
        g.fill();
        g.lineWidth = 2 / 0.84;
        g.strokeStyle = O.rockEdge;
        g.stroke();
        // Kanten der Bruchflächen
        const rnd = rng(hashStr('rock' + o.x + ':' + o.y));
        g.strokeStyle = rgba(O.outline, 0.45);
        g.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) {
          const a = pts[Math.floor(rnd() * pts.length)];
          g.beginPath();
          g.moveTo(a[0] * 0.95, a[1] * 0.95);
          g.lineTo(a[0] * (0.15 + rnd() * 0.3), a[1] * (0.15 + rnd() * 0.3));
          g.stroke();
        }
        g.restore();
        path();
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        g.stroke();
        break;
      }
      case 'slab': {
        const x = PAD;
        const y = PAD;
        const box = () => { g.beginPath(); g.roundRect(x, y, o.w, o.h, 6); };
        shadowUnder(g, box, L);
        box();
        g.fillStyle = O.slabSide; // Frontleiste (dunkel, unten)
        g.fill();
        g.beginPath();
        g.roundRect(x, y, o.w, o.h - 14, 6);
        g.fillStyle = O.slabTop; // Oberseite
        g.fill();
        g.fillStyle = rgba(O.outline, 0.35); // Rippen (Gussnähte)
        for (let k = 50; k < o.w - 30; k += 90) g.fillRect(x + k - 3, y + 4, 6, o.h - 22);
        g.lineWidth = 3;
        g.strokeStyle = O.slabEdge; // Kantenring
        g.beginPath();
        g.roundRect(x + 1.5, y + 1.5, o.w - 3, o.h - 17, 5);
        g.stroke();
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        g.beginPath();
        g.roundRect(x - 1, y - 1, o.w + 2, o.h + 2, 7);
        g.stroke();
        if (rune && o.w >= 300) {
          g.strokeStyle = rgba(P.core, 0.45);
          g.lineWidth = 2;
          rune(g, x + o.w / 2, y + (o.h - 14) / 2 + 1, (o.h - 14) * 0.34);
        }
        break;
      }
      case 'anvil': {
        const x = PAD;
        const y = PAD;
        const box = () => { g.beginPath(); g.roundRect(x, y, o.w, o.h, 6); };
        // Glutspalt um den Sockel (Magenta, Kern rosa)
        g.strokeStyle = rgba(P.vein, 0.55);
        g.lineWidth = 8;
        g.beginPath();
        g.roundRect(x - 6, y - 6, o.w + 12, o.h + 12, 10);
        g.stroke();
        g.strokeStyle = rgba(P.core, 0.5);
        g.lineWidth = 2;
        g.stroke();
        shadowUnder(g, box, L);
        box();
        g.fillStyle = O.slabSide; // Sockel
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        g.stroke();
        g.fillStyle = O.anvil; // Amboss: Körper mit Horn
        g.beginPath();
        g.moveTo(x + o.w * 0.12, y + o.h * 0.22);
        g.lineTo(x + o.w * 0.72, y + o.h * 0.22);
        g.quadraticCurveTo(x + o.w * 0.98, y + o.h * 0.3, x + o.w * 0.96, y + o.h * 0.5);
        g.quadraticCurveTo(x + o.w * 0.86, y + o.h * 0.52, x + o.w * 0.72, y + o.h * 0.6);
        g.lineTo(x + o.w * 0.6, y + o.h * 0.8);
        g.lineTo(x + o.w * 0.24, y + o.h * 0.8);
        g.lineTo(x + o.w * 0.12, y + o.h * 0.6);
        g.closePath();
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = O.anvilEdge;
        g.stroke();
        break;
      }
      case 'lava':
        return lavaSprites(o, L);
      default: // corner: wird als Mauerwerk direkt gezeichnet (zu groß für ein Bild)
        return null;
    }
    return { base: c, hot: null, glow: null, ox: cx, oy: cy };
  }
  function polyExtent(pts) {
    let e = 0;
    for (let i = 0; i < pts.length; i += 2) e = Math.max(e, Math.abs(pts[i]), Math.abs(pts[i + 1]));
    return e;
  }

  // Lava: Grundbild (Kruste, Rand, Mitte), heiße Kerne (eigenes Bild, Deckkraft pulsiert), Bodenschein (Magenta, ¼ Auflösung)
  function lavaSprites(o, L) {
    const V = L.lava;
    const pts = o.pts2;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    const pad = 14;
    const w = maxX - minX + pad * 2;
    const h = maxY - minY + pad * 2;
    const ox = -minX + pad, oy = -minY + pad;
    const rnd = rng(hashStr('lava' + o.x + ':' + o.y));
    // Punkte im Inneren (für Kerne und Krustenschollen)
    const inner = [];
    for (let k = 0; k < 400 && inner.length < 24; k++) {
      const x = minX + rnd() * (maxX - minX), y = minY + rnd() * (maxY - minY);
      if (inPoly(pts, x, y)) inner.push([x, y]);
    }
    const thick = Math.min(maxX - minX, maxY - minY);
    const base = canvas(w, h);
    let g = base.getContext('2d');
    g.lineJoin = 'round';
    g.save();
    polyPath(g, pts, ox, oy);
    g.clip();
    g.fillStyle = V.mid;
    g.fillRect(0, 0, w, h);
    for (const p of inner) { // weiche dunklere Flecken (Fließen)
      const r = thick * (0.2 + rnd() * 0.35);
      const gr = g.createRadialGradient(p[0] + ox, p[1] + oy, 0, p[0] + ox, p[1] + oy, r);
      gr.addColorStop(0, rgba(V.rim, 0.35));
      gr.addColorStop(1, rgba(V.rim, 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    polyPath(g, pts, ox, oy); // Übergang Rand: dunkler Saum innen
    g.lineWidth = V.crust * 2 + 22;
    g.strokeStyle = rgba(V.rim, 0.75);
    g.stroke();
    g.lineWidth = V.crust * 2 + 8;
    g.strokeStyle = rgba(V.rim, 0.9);
    g.stroke();
    // Kruste (unregelmäßig: dicke Linie mit Ausbuchtungen = Schollen am Rand)
    g.lineWidth = V.crust * 2;
    g.strokeStyle = V.crustColor;
    g.stroke();
    for (let i = 0; i < pts.length; i += 3) {
      if (rnd() < 0.45) continue;
      const p = pts[i];
      g.fillStyle = V.crustColor;
      g.beginPath();
      g.arc(p[0] + ox, p[1] + oy, V.crust * (0.8 + rnd() * 1.4), 0, TAU);
      g.fill();
    }
    for (let k = 0; k < Math.min(6, inner.length >> 2); k++) { // treibende Krustenschollen
      const p = inner[k * 4];
      const sp = blobPoints(rnd, 6 + rnd() * 10, 6, 0.35);
      polyPath(g, sp, p[0] + ox, p[1] + oy);
      g.fillStyle = V.crustColor;
      g.fill();
      g.lineWidth = 1.2;
      g.strokeStyle = rgba(V.crustEdge, 0.8);
      g.stroke();
    }
    g.restore();
    // Krustenkante außen: hell oben/links, dunkle Kontur
    polyPath(g, pts, ox, oy);
    g.lineWidth = 2.5;
    g.strokeStyle = rgba(L.ob.outline, 0.9);
    g.stroke();
    polyPath(g, pts, ox - 1, oy - 1);
    g.lineWidth = 1.5;
    g.strokeStyle = rgba(V.crustEdge, 0.9);
    g.stroke();
    // Risse in der Kruste
    g.strokeStyle = rgba(V.mid, 0.6);
    g.lineWidth = 1.2;
    for (let i = 0; i < pts.length; i += 4) {
      const p = pts[i];
      const q = inner.length ? inner[i % inner.length] : p;
      g.beginPath();
      g.moveTo(p[0] + ox, p[1] + oy);
      g.lineTo(p[0] + (q[0] - p[0]) * 0.12 + ox, p[1] + (q[1] - p[1]) * 0.12 + oy);
      g.stroke();
    }

    // heiße Kerne (eigenes Bild: Deckkraft 0,80–0,92 bei 0,5 Hz + Flimmern)
    const hot = canvas(w, h);
    g = hot.getContext('2d');
    g.save();
    polyPath(g, pts, ox, oy);
    g.clip();
    for (let k = 0; k < inner.length; k += 2) {
      const p = inner[k];
      const r = thick * (0.18 + rnd() * 0.3);
      const gr = g.createRadialGradient(p[0] + ox, p[1] + oy, 0, p[0] + ox, p[1] + oy, r);
      gr.addColorStop(0, rgba(V.core, 0.95));
      gr.addColorStop(0.55, rgba(V.core, 0.45));
      gr.addColorStop(1, rgba(V.core, 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    polyPath(g, pts, ox, oy); // Kerne nie bis in die Kruste
    g.lineWidth = V.crust * 2 + 14;
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = 'rgba(0,0,0,0.85)';
    g.stroke();
    g.restore();

    // Bodenschein (Magenta, nicht Orange): ¼-Auflösung, außen bis V.glowR
    const gr = V.glowR;
    const glow = canvas((w + gr * 2) / MOOD, (h + gr * 2) / MOOD);
    g = glow.getContext('2d');
    g.scale(1 / MOOD, 1 / MOOD);
    g.shadowColor = L.lava.glow;
    g.shadowBlur = gr / MOOD;
    g.fillStyle = L.lava.glow;
    polyPath(g, pts, ox + gr, oy + gr);
    g.fill();
    g.fill();
    return { base, hot, glow, ox, oy, gx: ox + gr, gy: oy + gr, phase: rnd() * TAU };
  }

  // ---------- Rand: Felskante (vorgerendert) und Rand-Deko (kleine Bilder, je Bild nur die sichtbaren) ----------
  function edgeStrips(scene, L, rnd) {
    const W = scene.w, H = scene.h, M = scene.margin;
    const E = L.edge;
    // Kantenlinie je Seite: Abstand der Felsmasse vom Spielfeldrand (≥ 0 nach außen, nur wenig nach innen)
    const line = (len) => {
      const pts = [];
      let v = 0;
      for (let x = 0; x <= len; x += 40) {
        v = v * 0.6 + (rnd() - 0.5) * E.jag;
        pts.push([x, Math.max(-E.inset, v - E.jag * 0.15)]);
      }
      return pts;
    };
    // Streifen oben/unten über die ganze Breite (mit Ecken), links/rechts dazwischen
    const strips = [];
    const make = (side) => {
      const horiz = side === 'top' || side === 'bottom';
      const len = horiz ? W + M * 2 : H - EDGE_IN * 2;
      const deep = M + EDGE_IN;
      const c = canvas(horiz ? len : deep, horiz ? deep : len);
      const g = c.getContext('2d');
      // lokale Koordinaten: u entlang der Seite, v = Tiefe ins Feld (0 = Spielfeldrand, −M = außen)
      g.save();
      if (side === 'top') g.setTransform(1, 0, 0, 1, 0, M);
      else if (side === 'bottom') g.setTransform(1, 0, 0, -1, 0, EDGE_IN);
      else if (side === 'left') g.setTransform(0, 1, 1, 0, M, 0);
      else g.setTransform(0, 1, -1, 0, EDGE_IN, 0);
      // Schatten der Felskante ins Feld
      const sh = g.createLinearGradient(0, 0, 0, EDGE_IN);
      sh.addColorStop(0, rgba(L.ob.shadow, 0.6));
      sh.addColorStop(1, rgba(L.ob.shadow, 0));
      g.fillStyle = sh;
      g.fillRect(0, 0, len, EDGE_IN);
      // Felsmasse außen
      const pts = line(len);
      g.beginPath();
      g.moveTo(0, -M);
      for (const p of pts) g.lineTo(p[0], -p[1] - 4);
      g.lineTo(len, -M);
      g.closePath();
      g.fillStyle = E.mass;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = E.massEdge;
      g.stroke();
      // Brocken auf der Kante (teils im Fels, nie weit ins Feld)
      for (let u = 10; u < len; u += 24 + rnd() * 70) {
        const r = 12 + rnd() * 30;
        const bp = blobPoints(rnd, r, 7, 0.3);
        const by = -r * (0.35 + rnd() * 0.9);
        polyPath(g, bp, u, by + 4);
        g.fillStyle = rgba(L.ob.shadow, 0.6);
        g.fill();
        polyPath(g, bp, u, by);
        g.fillStyle = E.boulder;
        g.fill();
        g.lineWidth = 1.2;
        g.strokeStyle = E.boulderEdge;
        g.stroke();
      }
      g.restore();
      strips.push({ c, side });
    };
    make('top');
    make('bottom');
    make('left');
    make('right');
    return strips;
  }

  // Deko-Bilder je Bereich (Geröll, Brocken, Asche, Flechten, Risse) – wenige Varianten, viele Fundstellen
  function decoSprites(L, rnd) {
    const D = L.deco;
    const out = { rubble: [], boulder: [], ash: [], lichen: [], crack: [] };
    for (let v = 0; v < 6; v++) { // Geröll: 4–9 Splitter
      const c = canvas(40, 40);
      const g = c.getContext('2d');
      const n = 4 + Math.floor(rnd() * 6);
      for (let k = 0; k < n; k++) {
        const s = blobPoints(rnd, 1.5 + rnd() * 3.5, 5, 0.35);
        const x = 8 + rnd() * 24, y = 8 + rnd() * 24;
        polyPath(g, s, x + 1, y + 1.5);
        g.fillStyle = rgba(L.ob.shadow, 0.6);
        g.fill();
        polyPath(g, s, x, y);
        g.fillStyle = D.rubble;
        g.fill();
      }
      out.rubble.push(c);
    }
    for (let v = 0; v < 6; v++) { // Brocken (Kulisse: dunkler als jedes Hindernis)
      const r = 8 + rnd() * 15;
      const c = canvas(r * 2 + 16, r * 2 + 16);
      const g = c.getContext('2d');
      const s = blobPoints(rnd, r, 7, 0.28);
      polyPath(g, s, r + 8 + 3, r + 8 + 4);
      g.fillStyle = rgba(L.ob.shadow, 0.6);
      g.fill();
      polyPath(g, s, r + 8, r + 8);
      g.fillStyle = D.boulder;
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = D.boulderEdge;
      g.stroke();
      out.boulder.push(c);
    }
    for (let v = 0; v < 3; v++) { // Asche-/Kohlehäufchen (weicher Rand)
      const c = canvas(64, 64);
      const g = c.getContext('2d');
      for (let k = 0; k < 7; k++) {
        const x = 18 + rnd() * 28, y = 18 + rnd() * 28, r = 6 + rnd() * 12;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, rgba(D.ash, 0.55));
        gr.addColorStop(1, rgba(D.ash, 0));
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
      }
      out.ash.push(c);
    }
    if (D.lichen) {
      for (let v = 0; v < 3; v++) { // Aschenflechten (entsättigt)
        const c = canvas(48, 48);
        const g = c.getContext('2d');
        for (let k = 0; k < 26; k++) {
          const a = rnd() * TAU, d = rnd() * 16;
          g.fillStyle = rgba(D.lichen, 0.5 + rnd() * 0.4);
          g.beginPath();
          g.arc(24 + Math.cos(a) * d, 24 + Math.sin(a) * d, 1.2 + rnd() * 2.2, 0, TAU);
          g.fill();
        }
        out.lichen.push(c);
      }
    }
    for (let v = 0; v < 5; v++) { // Risse (1 px, verzweigt)
      const c = canvas(120, 120);
      const g = c.getContext('2d');
      g.strokeStyle = rgba(L.stone.joint, 0.9);
      g.lineCap = 'round';
      const branch = (x, y, a, len, wdt) => {
        g.lineWidth = wdt;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          a += (rnd() - 0.5) * 0.9;
          x += Math.cos(a) * len / 5;
          y += Math.sin(a) * len / 5;
          g.lineTo(x, y);
          if (rnd() < 0.25 && wdt > 0.8) branch(x, y, a + (rnd() < 0.5 ? 0.9 : -0.9), len * 0.45, wdt * 0.6);
        }
        g.stroke();
      };
      branch(60, 60, rnd() * TAU, 50, 1.6);
      branch(60, 60, rnd() * TAU, 40, 1.3);
      out.crack.push(c);
    }
    return out;
  }

  // Fundstellen der Deko: nur im Randband (voll bis band, auslaufend bis fade), nie auf Hindernissen, Lava oder im Startkreis
  function scatterDeco(scene, L, rnd) {
    const D = L.deco;
    const W = scene.w, H = scene.h;
    const list = [];
    const O = scene.obstacles;
    const blocked = (x, y, r) => {
      if ((x - scene.startX) ** 2 + (y - scene.startY) ** 2 < (D.fade * 0.6) ** 2) return true;
      for (const o of O) {
        if (o.shape === 'circle') { if ((x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + r + 6) ** 2) return true; }
        else if (o.shape === 'rect') { if (Math.abs(x - o.x) < o.w / 2 + r + 6 && Math.abs(y - o.y) < o.h / 2 + r + 6) return true; }
        else if (inPoly(o.pts2, x - o.x, y - o.y) || polyNear(o.pts2, x - o.x, y - o.y) < r + 10) return true;
      }
      return false;
    };
    const tries = Math.round(((W + H) * 2 / 100) * D.density);
    for (let k = 0; k < tries; k++) {
      const x = rnd() * W, y = rnd() * H;
      const d = Math.min(x, y, W - x, H - y);
      const p = d <= D.band ? 1 : d >= D.fade ? 0 : 1 - ((d - D.band) / (D.fade - D.band)) * 0.75;
      if (d > D.fade || rnd() > p) continue;
      const corner = Math.min(x, W - x) < D.band && Math.min(y, H - y) < D.band;
      const roll = rnd();
      let kind = roll < 0.5 ? 'rubble' : roll < 0.62 ? 'crack' : roll < 0.78 ? 'ash' : roll < 0.92 ? 'boulder' : 'lichen';
      if (kind === 'lichen' && !D.lichen) kind = 'rubble';
      if (kind === 'lichen' && rnd() < 0.6) kind = 'rubble'; // Flechten selten (≤ 1 je 400 px Rand)
      if (kind === 'boulder' && d > D.band * 0.7 && !corner) kind = 'rubble';
      if (blocked(x, y, kind === 'boulder' ? 24 : 14)) continue;
      list.push({ kind, v: Math.floor(rnd() * 6), x, y });
      if (corner && kind === 'boulder' && rnd() < 0.7) list.push({ kind: 'rubble', v: Math.floor(rnd() * 6), x: x + (rnd() - 0.5) * 50, y: y + (rnd() - 0.5) * 50 });
    }
    // Risse und Geröll auch um Felsen/Säulen und am Lavarand (Gelände wirkt eingebettet)
    for (const o of O) {
      if (o.kind === 'corner') continue;
      const n = o.kind === 'lava' ? 5 : 2;
      for (let k = 0; k < n; k++) {
        const a = rnd() * TAU;
        const ext = o.shape === 'circle' ? o.r : o.shape === 'rect' ? Math.max(o.w, o.h) / 2 : polyExtent(o.pts) * 0.8;
        const x = o.x + Math.cos(a) * (ext + 18 + rnd() * 30), y = o.y + Math.sin(a) * (ext + 18 + rnd() * 30);
        if (x < 20 || y < 20 || x > W - 20 || y > H - 20 || blocked(x, y, 10)) continue;
        list.push({ kind: k % 2 ? 'crack' : 'rubble', v: Math.floor(rnd() * 6), x, y });
      }
    }
    return list;
  }
  function polyNear(pts, x, y) {
    let best = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1], ex = pts[i][0] - ax, ey = pts[i][1] - ay;
      const l2 = ex * ex + ey * ey || 1;
      const u = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / l2));
      best = Math.min(best, Math.hypot(x - ax - ex * u, y - ay - ey * u));
    }
    return best;
  }

  // ---------- Stimmungsebene (¼ Auflösung): Wolken-Hell/Dunkel, Nebel, Lichtinseln, kühle Ecken ----------
  function moodLayer(scene, L, rnd) {
    const W = scene.w, H = scene.h;
    const c = canvas(W / MOOD, H / MOOD);
    const g = c.getContext('2d');
    g.scale(1 / MOOD, 1 / MOOD);
    const M = L.mood;
    const soft = (x, y, r, hex, a) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(hex, a));
      gr.addColorStop(0.45, rgba(hex, a * 0.5));
      gr.addColorStop(1, rgba(hex, 0));
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    // Wolken-Hell/Dunkel ±4 % (bricht die Kachel-Wiederholung)
    for (let k = 0; k < 14; k++) soft(rnd() * W, rnd() * H, 260 + rnd() * 380, rnd() < 0.5 ? '#000000' : '#ffffff', rnd() < 0.5 ? 0.12 : 0.035);
    // kühle Gegeninseln in den Ecken (warm-kalt-Verlauf der Referenz)
    if (M.cool) for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) soft(x, y, 420, M.cool, 0.14);
    // Nebel am Rand (in der Mitte kaum)
    for (let k = 0; k < 10; k++) {
      const side = k % 4;
      const x = side === 0 ? rnd() * W * 0.15 : side === 1 ? W - rnd() * W * 0.15 : rnd() * W;
      const y = side === 2 ? rnd() * H * 0.15 : side === 3 ? H - rnd() * H * 0.15 : rnd() * H;
      soft(x, y, 300 + rnd() * 220, M.fog, 0.12 + rnd() * 0.06);
    }
    // Lichtinseln unter den Lichtschächten (kühl)
    for (const sh of scene.shafts) soft(sh.x, sh.y, 200, M.shaft, 0.10);
    // Randabdunklung zur Felskante (weich, alle vier Seiten)
    const edge = (x0, y0, x1, y1) => {
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, rgba(M.vignette, 0.55));
      gr.addColorStop(1, rgba(M.vignette, 0));
      g.fillStyle = gr;
    };
    edge(0, 0, 0, 260); g.fillRect(0, 0, W, 260);
    edge(0, H, 0, H - 260); g.fillRect(0, H - 260, W, 260);
    edge(0, 0, 260, 0); g.fillRect(0, 0, 260, H);
    edge(W, 0, W - 260, 0); g.fillRect(W - 260, 0, 260, H);
    return c;
  }

  // Esse der Bossarena: flache, begehbare Bodengrube (keine Kontur wie ein Hindernis), Glut Magenta/Rosa, nie Orange
  function forgeSprite(d, L, P) {
    const r = d.r;
    const c = canvas(r * 2 + 20, r * 2 + 20);
    const g = c.getContext('2d');
    const cx = r + 10, cy = r + 10;
    g.fillStyle = L.stone.colors[0];
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
    const inner = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r);
    inner.addColorStop(0, 'rgba(0,0,0,0)');
    inner.addColorStop(1, 'rgba(0,0,0,0.45)'); // Schatten innen (vertieft)
    g.fillStyle = inner;
    g.fill();
    g.strokeStyle = L.stone.joint;
    for (let k = 1; k <= 3; k++) { // Ringfugen
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, cy, r * (0.28 + k * 0.2), 0, TAU);
      g.stroke();
    }
    g.strokeStyle = rgba(P.vein, 0.55); // Glutspeichen
    g.lineWidth = 4;
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8 + 0.2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3);
      g.lineTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86);
      g.stroke();
    }
    g.lineWidth = 3;
    g.strokeStyle = L.stone.light;
    g.beginPath();
    g.arc(cx, cy, r - 1.5, 0, TAU);
    g.stroke();
    return { c, r: r + 10 };
  }

  // Gebackener Boden (Kachel + Stimmung + Esse + Rand-Deko + Runen + Beckenlicht) – EIN geteiltes Bild für die gerade gezeichnete
  // Szene; jede Gelände-Änderung (add/move/remove) backt neu: in T4 nur selten verändern, nicht mehrmals je Sekunde.
  // Raumwechsel = neu backen (Ereignis); je Bild wird nur ein Ausschnitt gezeichnet
  const bake = { c: null, owner: null, style: '', version: -1 };
  function bakeGround(sc) {
    const W = sc.w, H = sc.h;
    if (!bake.c || bake.c.width !== W || bake.c.height !== H) bake.c = canvas(W, H);
    const g = bake.c.getContext('2d');
    g.clearRect(0, 0, W, H);
    const tile = sc.floorTile;
    for (let y = 0; y < H; y += tile.height) {
      for (let x = 0; x < W; x += tile.width) g.drawImage(tile, x, y);
    }
    g.drawImage(sc.mood, 0, 0, W, H);
    for (let i = 0; i < sc.forges.length; i++) {
      const f = sc.forges[i];
      g.drawImage(f.s.c, f.x - f.s.r, f.y - f.s.r);
    }
    const D = sc.decoSprites;
    for (let i = 0; i < sc.deco.length; i++) {
      const d = sc.deco[i];
      const set = D[d.kind];
      const s = set[d.v % set.length];
      g.drawImage(s, d.x - s.width / 2, d.y - s.height / 2);
    }
    for (let i = 0; i < sc.runes.length; i++) g.drawImage(sc.runeSprite, sc.runes[i].x - 66, sc.runes[i].y - 66);
    // ruhiges Bodenlicht der Kohlebecken (groß, daher gebacken; der Glutkern pulsiert weiter live)
    const O = G.obstacles;
    const L = sc.zone.look;
    if (O.room) {
      for (let k = 0; k < O.count; k++) {
        if (O.alive[k] && O.def[k].kind === 'brazier') G.drawKit.groundGlow(g, O.cx[k], O.cy[k], L.brazierLight.r, sc.zone.palette.core, L.brazierLight.alpha);
      }
    }
    bake.owner = sc;
    bake.style = floorStyle;
    bake.version = O.room ? O.version : -1;
  }

  class RoomScene {
    constructor(zone, room, zoneId) {
      this.zone = zone;
      this.room = room;
      this.zoneId = zoneId;
      this.w = room.w;
      this.h = room.h;
      this.margin = zone.wall.thickness + 24;
      const ox = room.w / 2;
      const oy = room.h / 2;
      const st = room.start || [0, 0];
      this.startX = st[0] + ox;
      this.startY = st[1] + oy;
      const kinds = G.terrainKinds;
      // Hindernisse in Weltkoordinaten (für G.obstacles: Ausgangszustand, Kennung, Art). Polygone einmal geglättet
      // (G.terrain.smooth – einzige Stelle), pts = flache Liste relativ zur Mitte, pts2 = dieselben Punkte als Paare (Zeichnen)
      this.obstacles = room.obstacles.map((o) => {
        const base = { id: o.id || null, kind: o.kind, block: (kinds[o.kind] || kinds.pillar).block, shape: o.shape, x: o.x + ox, y: o.y + oy };
        if (o.shape === 'rect') { base.w = o.w; base.h = o.h; }
        else if (o.shape === 'poly') {
          const sm = G.terrain.smooth(o.points, o.smooth || 0);
          base.pts2 = sm;
          base.pts = sm.flatMap((p) => p);
        } else base.r = o.r;
        return base;
      });
      this.decoData = (room.deco || []).map((d) => ({ kind: d.kind, x: d.x + ox, y: d.y + oy, r: d.r }));
      this.runes = room.runes.map(([x, y]) => ({ x: x + ox, y: y + oy }));
      this.shafts = room.shafts.map(([x, y, a], i) => ({ x: x + ox, y: y + oy, a, phase: i * 1.7 }));
      this.rim = room.rim || 0; // runder Arenarand (Bossarena)
      const seed = hashStr(zoneId + ':' + room.id);
      const rnd = rng(seed);
      const L = zone.look;
      this._style = floorStyle;
      this.floorTile = floorTile(zone, zoneId);
      this.runeSprite = this._runeSprite();
      this.mood = moodLayer(this, L, rnd);
      this.edge = edgeStrips(this, L, rnd);
      this.decoSprites = decoSprites(L, rnd);
      this.deco = scatterDeco(this, L, rnd);
      this.forges = this.decoData.filter((d) => d.kind === 'forge').map((d) => ({ x: d.x, y: d.y, s: forgeSprite(d, L, zone.palette) }));
      // Bilder je Platz in G.obstacles (gleiche Reihenfolge wie this.obstacles); Laufzeit-Änderungen über _sync
      this.sprites = this.obstacles.map((o) => spriteFor(o, zone, zoneId));
      this._spriteDef = this.obstacles.slice();
      this._version = -1;
      this.theme = {
        background: zone.palette.background,
        ground: { base: zone.palette.floor, variant: zone.palette.slab, border: zone.palette.wall },
        decorations: null,
        weather: zone.particles,
        tint: zone.tint,
        vignette: zone.vignette,
      };
    }

    // Bodenrune als eingelassene Platte (einmal gemalt)
    _runeSprite() {
      const P = this.zone.palette;
      const L = this.zone.look;
      const rune = RUNES[this.zoneId];
      const c = canvas(132, 132);
      const g = c.getContext('2d');
      g.fillStyle = 'rgba(0, 0, 0, 0.25)';
      g.beginPath();
      g.arc(66, 66, 56, 0, TAU);
      g.fill();
      g.strokeStyle = rgba(L.rune, L.runeAlpha);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(66, 66, 54, 0, TAU);
      g.stroke();
      g.beginPath();
      g.arc(66, 66, 46, 0, TAU);
      g.stroke();
      if (rune) {
        g.lineWidth = 4.5;
        g.lineJoin = 'round';
        g.lineCap = 'round';
        rune(g, 66, 66, 34);
      }
      void P;
      return c;
    }

    // Abgleich mit G.obstacles nach Laufzeit-Änderungen (T4): Bilder nur für neue Einträge bauen (Ereignis, nicht je Bild)
    _sync(O) {
      this._version = O.version;
      for (let k = 0; k < O.count; k++) {
        const d = O.alive[k] ? O.def[k] : null;
        if (d && this._spriteDef[k] !== d) {
          if (d.shape === 'poly' && !d.pts2) { // Laufzeit-Eintrag ohne Paare: aus der flachen Liste
            d.pts2 = [];
            for (let i = 0; i < d.pts.length; i += 2) d.pts2.push([d.pts[i], d.pts[i + 1]]);
          }
          this.sprites[k] = spriteFor(d, this.zone, this.zoneId);
          this._spriteDef[k] = d;
        }
      }
    }

    _visible(x, y, r, vx, vy, vw, vh) {
      return x + r >= vx && x - r <= vx + vw && y + r >= vy && y - r <= vy + vh;
    }

    render(ctx, camX, camY, viewW, viewH, t) {
      const z = this.zone;
      const P = z.palette;
      const L = z.look;
      const kit = G.drawKit;
      const O = G.obstacles;
      const W = this.w;
      const H = this.h;
      if (this._style !== floorStyle) { // Wahl Weg A/B (nur bis zur Entscheidung des Nutzers)
        this._style = floorStyle;
        this.floorTile = floorTile(z, this.zoneId);
      }
      if (O.room && O.version !== this._version) this._sync(O);
      if (bake.owner !== this || bake.style !== floorStyle || (O.room && bake.version !== O.version)) bakeGround(this); // Ereignis: Raum, Stil, Gelände
      // Boden: gebackenes Bild, nur der sichtbare Ausschnitt (auf das Spielfeld beschnitten)
      const x0 = Math.max(0, camX);
      const y0 = Math.max(0, camY);
      const x1 = Math.min(W, camX + viewW);
      const y1 = Math.min(H, camY + viewH);
      if (x1 > x0 && y1 > y0) {
        const bw = x1 - x0, bh = y1 - y0;
        ctx.drawImage(bake.c, x0, y0, bw, bh, x0, y0, bw, bh);
        // Glut der Esse (Bossarena), Arenarand – animiert, über dem gebackenen Boden
        for (let i = 0; i < this.forges.length; i++) {
          const f = this.forges[i];
          if (!this._visible(f.x, f.y, f.s.r, camX, camY, viewW, viewH)) continue;
          const fp = 0.5 + 0.5 * Math.sin(t * TAU * z.glow.hz);
          kit.groundGlow(ctx, f.x, f.y, f.s.r * 1.1, P.vein, 0.22 * (0.85 + 0.15 * fp));
          kit.groundGlow(ctx, f.x, f.y, 70, P.core, 0.3 + 0.08 * fp);
        }
        if (this.rim) this._rim(ctx, t, P);
      }

      // Gelände und Hindernisse aus G.obstacles (Lage = aktuelle Mitte; T4 kann verschieben/entfernen/hinzufügen)
      const glow = z.glow;
      const gp = 0.5 + 0.5 * Math.sin(t * TAU * glow.hz);
      const core = glow.coreAlpha[0] + (glow.coreAlpha[1] - glow.coreAlpha[0]) * gp;
      const V = L.lava;
      const n = O.room ? O.count : 0;
      for (let pass = 0; pass < 2; pass++) { // erst Gräben (Boden), dann Feste
        for (let k = 0; k < n; k++) {
          if (!O.alive[k]) continue;
          const s = this.sprites[k];
          const d = O.def[k];
          const lava = d.kind === 'lava';
          if ((pass === 0) !== lava) continue;
          const ox = O.cx[k], oy = O.cy[k];
          const r = Math.max(O.a[k], O.b[k]);
          if (!this._visible(ox, oy, r + 120, camX, camY, viewW, viewH)) continue;
          if (d.kind === 'corner') {
            this._corner(ctx, ox, oy, O.a[k], L);
            continue;
          }
          if (!s) continue;
          if (lava) {
            const lp = 0.5 + 0.5 * Math.sin(t * TAU * V.glowHz + s.phase);
            const ga = V.glowAlpha[0] + (V.glowAlpha[1] - V.glowAlpha[0]) * lp;
            ctx.globalAlpha = ga;
            ctx.drawImage(s.glow, ox - s.gx, oy - s.gy, s.glow.width * MOOD, s.glow.height * MOOD);
            ctx.globalAlpha = 1;
            ctx.drawImage(s.base, ox - s.ox, oy - s.oy);
            const hp = 0.5 + 0.5 * Math.sin(t * TAU * V.hz + s.phase);
            const flick = 0.04 * Math.sin(t * TAU * 0.7 + s.phase * 2) + 0.04 * Math.sin(t * TAU * 1.1 + s.phase);
            ctx.globalAlpha = Math.max(0, Math.min(1, V.hotAlpha[0] + (V.hotAlpha[1] - V.hotAlpha[0]) * hp + flick));
            ctx.drawImage(s.hot, ox - s.ox, oy - s.oy);
            ctx.globalAlpha = 1;
            continue;
          }
          ctx.drawImage(s.base, ox - s.ox, oy - s.oy);
          if (d.kind === 'brazier') kit.groundGlow(ctx, ox, oy, O.a[k] * 1.0, P.core, core); // Glutkern (≤ 0,58, rosa)
        }
      }

      // Lichtstrahlen von oben (flackern leicht)
      const Li = z.light;
      for (let i = 0; i < this.shafts.length; i++) {
        const sh = this.shafts[i];
        if (!this._visible(sh.x, sh.y, 420, camX, camY, viewW, viewH)) continue;
        const f = 1 + Li.flicker * Math.sin(t * TAU * Li.hz + sh.phase);
        const a = (Li.alpha[0] + (Li.alpha[1] - Li.alpha[0]) * (0.5 + 0.5 * Math.sin(t * 0.7 + sh.phase))) * f;
        kit.lightShaft(ctx, sh.x, sh.y, 220, 520, sh.a, Li.color, a);
      }

      // Felskante statt gerader Wand (vorgerenderte Streifen; nur wenn sichtbar)
      const M = this.margin;
      for (let i = 0; i < this.edge.length; i++) {
        const e = this.edge[i];
        let ex, ey;
        if (e.side === 'top') { ex = -M; ey = -M; }
        else if (e.side === 'bottom') { ex = -M; ey = H - EDGE_IN; }
        else if (e.side === 'left') { ex = -M; ey = EDGE_IN; }
        else { ex = W - EDGE_IN; ey = EDGE_IN; }
        const ew = e.c.width, eh = e.c.height;
        if (ex + ew < camX || ex > camX + viewW || ey + eh < camY || ey > camY + viewH) continue;
        ctx.drawImage(e.c, ex, ey);
      }
      // ganz außen: Hintergrund hinter der Felsmasse (Ecken der Seitenstreifen)
    }

    // Runder Arenarand der Bossarena: dunkler Unterstrich, Glutband, rosa Innenlinie (Phase 2 später heller, ≤ 0,7)
    _rim(ctx, t, P) {
      const cx = this.w / 2, cy = this.h / 2, r = this.rim;
      const p = 0.5 + 0.5 * Math.sin(t * TAU * 0.6);
      ctx.lineWidth = 22;
      ctx.strokeStyle = 'rgba(14, 9, 14, 0.5)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = 12;
      ctx.strokeStyle = rgba(P.vein, 0.45 + 0.1 * p);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = rgba(P.core, 0.35);
      ctx.beginPath();
      ctx.arc(cx, cy, r - 9, 0, TAU);
      ctx.stroke();
    }

    // Gerundeter Eckblock der Bossarena: Fels wie die Kante, Kantenring zur Arena hin
    _corner(ctx, x, y, r, L) {
      const O = L.ob;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-this.margin, -this.margin, this.w + this.margin * 2, this.h + this.margin * 2);
      ctx.clip();
      ctx.fillStyle = rgba(O.shadow, 0.5);
      ctx.beginPath();
      ctx.arc(x, y, r + 34, 0, TAU);
      ctx.fill();
      ctx.fillStyle = L.edge.mass;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = O.slabSide; // Mauerringe
      for (let k = 1; k <= 3; k++) {
        ctx.beginPath();
        ctx.arc(x, y, r - 30 - k * 46, 0, TAU);
        ctx.stroke();
      }
      ctx.lineWidth = 8;
      ctx.strokeStyle = O.slabEdge; // Kantenring zur Arena
      ctx.beginPath();
      ctx.arc(x, y, r - 4, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = rgba(O.outline, 0.9);
      ctx.beginPath();
      ctx.arc(x, y, r + 1, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Weg A/B wählen (bis zur Entscheidung des Nutzers): lädt die Bodenbilder aller Bereiche mit Textur, danach zeichnen die
  // Szenen beim nächsten Bild mit dem neuen Boden
  function setFloorStyle(style) {
    floorStyle = style === 'texture' ? 'texture' : 'painted';
    if (floorStyle !== 'texture') return Promise.resolve(floorStyle);
    const waits = [];
    for (const id of Object.keys(G.towerRooms || {})) {
      const T = G.towerRooms[id].look && G.towerRooms[id].look.texture;
      if (!T) continue;
      const img = loadTexture(T.src);
      tiles.delete(id + ':texture');
      if (!img.complete) waits.push(new Promise((res) => { img.onload = img.onerror = res; }));
    }
    return Promise.all(waits).then(() => floorStyle);
  }

  G.RoomScene = RoomScene;
  // Beim Verlassen des Turms: gebackenes Bild und Szene freigeben (Ereignis)
  function release() {
    bake.owner = null;
    bake.version = -1;
    if (bake.c) { bake.c.width = 1; bake.c.height = 1; }
  }
  G.roomPainter = Object.freeze({ RUNES, TILE, setFloorStyle, release, get floorStyle() { return floorStyle; } });
})();
