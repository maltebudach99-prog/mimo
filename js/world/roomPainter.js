// Turm-Räume (0.6 T2): Szene eines Raums aus den Daten (js/data/towerRooms.js, Gelände-Arten js/data/terrain.js).
// Ein gemeinsamer Maler für alle Bereiche – nur die Daten (zone.look) unterscheiden sich (Farben, Plattenart, Akzente, Deko).
// Boden per Code gemalt (Entscheidung des Nutzers 18.12.2026, „Weg B“; keine Bilddateien):
//   Boden    Platten durch rekursives Teilen des Raums: look.floor.split 'free' = unregelmäßige Steinplatten, 'axis' = Fliesen /
//            Gitterplatten. Plattengröße, Fugenstärke, Kantenschattierung und Risse hängen vom Abstand zum Rand ab (Mitte groß und
//            ruhig, Rand klein und kräftig – Platz für 40 Gegner und Warnkreise). Je Platte Farb-/Helligkeitsschwankung, Licht von oben.
//   Stimmung Ebene in ¼-Auflösung: Lichtinsel in der Mitte, Wolken-Hell/Dunkel, Nebel, Lichtinseln unter den Strahlen, kühle Ecken.
//   Rand     unregelmäßige Felskante, Rand-Deko (Brocken, große Felsbrocken, Geröll, Asche, Flechten, Risse) nur im Randband.
//
// Zwei Ebenen (T2 Teil 3, für T4-Bosse, die Gelände oft ändern):
//   statisch  EIN gebackenes Bild je gezeichneter Szene: Boden, Stimmung, feste Deko, Markierungen (marks), Runen. Neu NUR bei
//             Raumwechsel (stats.bakes) – nie bei Geländeänderungen.
//   Gelände   je Bild, nur sichtbare Stücke aus G.obstacles: Gräben (Lava, Wasser, Abgrund), feste Hindernisse, Licht der Becken,
//             Spulen, Laternen. Bilder je Stück im Cache des Bereichs (Schlüssel = Form-Signatur ohne Lage; LRU, ≤ 64 Stücke
//             und ≤ CACHE_BYTES). add/remove/move ändern nur, welches Bild wo liegt – kein Neubacken.
// Nur Anzeige; Kollision: js/systems/obstacles.js. Laufzeit-Änderungen gleicht render() über G.obstacles.version ab (_sync, Ereignis).
//
// G.RoomScene(zone, room, zoneId)  zone = G.towerRooms[id], room = zone.rooms[i] oder zone.bossArena
//   .w / .h            Raummaße (= Spielfeldgrenze, main.js applyBounds)
//   .startX / .startY  Spielerstart (Daten `start`, Standard Mitte) = Notfallpunkt von G.obstacles.freeSpot
//   .obstacles         Hindernisse in Weltkoordinaten (für G.obstacles.setRoom; Ausgangszustand, wird nie verändert)
//   .marks             Markierungen in Weltkoordinaten ({ id, kind, x, y, r | w/h | pts, becomes }) – Kennungen für T4
//   .markDef(id, kind) fertige Gelände-Definition einer Markierung mit `becomes` (z. B. Gezeitenfläche → Wasser oder Fels) für
//                      G.obstacles.add(); das Bild dazu ist beim Raumbau schon im Cache (kein Ruckeln beim ersten Wechsel)
//   .theme             Thema für world/weather/groundLight (Hintergrund, Partikel, Tönung, Vignette)
//   .margin            so weit sieht die Kamera über den Rand (Felskante)
//   .render(ctx, camX, camY, viewW, viewH, t)     Boden + Gelände (vor der Abdunklung)
//   .renderLit(ctx, camX, camY, viewW, viewH, t)  nach der Abdunklung (groundLight): Laternen-/Portallicht, Mondsilber-Kontur
//   .setLit(id, on) / .isLit(id)  B5-Laterne löschen/entzünden (Daten lit; gelöscht = kein Licht/Glühen, Glas bleibt) – T4
//   .memoryBytes()     Speicher der Szene in Byte (nur Messung/Test, nie im Loop)
// G.roomPainter.RUNES[zoneId](ctx, x, y, s)   Leitform je Bereich (auch für die Übersicht/Siegel später)
// G.roomPainter.setFlashes(on)                Einstellung „Blitze“ (B4: Aufblitzen der Spulen ≤ 0,15 s; aus = ruhiges Leuchten)
// G.roomPainter.stats                         { bakes, sprites, hits } – Zähler für Tests/Messung
// G.roomPainter.release()                     beim Verlassen des Turms: gebackenes Bild und Cache freigeben
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const MOOD = 4;        // Stimmungsebene in ¼-Auflösung
  const EDGE_IN = 70;    // so weit reicht der Felskanten-Streifen ins Feld (Schatten)
  const PAD = 26;        // Bildrand der Hindernis-Bilder für Schatten und Kontur
  const MAXK = 96;       // = Plätze in G.obstacles
  const CACHE_MAX = 64;  // Bilder je Bereich (Stücke)
  const CACHE_BYTES = 40 * 1024 * 1024;
  const FLASH = 0.15;    // s Aufblitzen (Stilblatt 6c B4)
  const NEAR = 0.45;     // Licht auf Hindernissen (vibe.overLight): Anteil des Lichtradius um die Quelle
  // Grabenart je Platz (Ereignis _sync, im Loop nur Zahlen)
  const TR_NONE = 0, TR_LAVA = 1, TR_WATER = 2, TR_CHASM = 3;
  const EX_NONE = 0, EX_BRAZIER = 1, EX_COIL = 2, EX_LANTERN = 3, EX_MACHINE = 4; // 4b: Konsole/Zahnradblock (B9)
  // Ersatz, falls ein Bereich Wasser einsetzt (T4), aber kein look.water hat
  const EV_KINDS = Object.freeze(['dust', 'sparks']); // Ereignis-Arten ohne events.kinds (B1: gleiche Auswahl wie in 3b)
  const DEF_WATER = Object.freeze({ deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 });

  let flashes = true;
  let calm = false; // „Effekte reduzieren“ (Effektqualität Niedrig oder System: weniger Bewegung) – nur Räume mit look.vibe
  const stats = { bakes: 0, sprites: 0, hits: 0, fx: 0 }; // fx = gezeichnete Blasen/Ereignis-Teilchen (vibe, Test „Effekte reduzieren“)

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
  function hexRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // Farbe heller/dunkler (f > 1 heller) und Richtung b mischen (t) – nur beim Malen (Ereignis)
  function tone(hex, f, b, t) {
    const a = hexRgb(hex);
    const c = b ? hexRgb(b) : a;
    const m = t || 0;
    const ch = (i) => Math.max(0, Math.min(255, Math.round((a[i] * (1 - m) + c[i] * m) * f)));
    return `rgb(${ch(0)}, ${ch(1)}, ${ch(2)})`;
  }
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // Ganzzahl-Hash (Zeitfenster, Index) für Ereignisse und Blasen ohne Zustand; u01 → 0..1
  function hash2(a, b) {
    let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x27d4eb2f, 0xc2b2ae35);
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 12;
    return h >>> 0;
  }
  const u01 = (h) => h / 4294967296;
  // Glut-Flackern 0..1: Summe zweier Sinus (vibe.flicker.hz, je Becken versetzt); ohne Blitze ≤ 0,8 Hz, mit „Effekte reduzieren“
  // langsam und schwach (0,5 Hz, ± 12 % um die Mitte)
  function glowFlicker(t, ph, V) {
    if (calm) return 0.5 + 0.12 * Math.sin(t * TAU * 0.5 + ph);
    const F = V.flicker;
    const h0 = flashes ? F.hz[0] : 0.5, h1 = flashes ? F.hz[1] : 0.8;
    return 0.5 + 0.5 * (0.6 * Math.sin(t * TAU * h0 + ph) + 0.4 * Math.sin(t * TAU * h1 + ph * 1.7));
  }
  // Deckkraft des Glutbilds der Becken (0,38–0,6); ohne Blitze nur 40 % Ausschlag (Änderung < 0,06 je 0,3 s)
  function glowAlpha(t, ph, V) {
    const amp = flashes && !calm ? V.flicker.amp : V.flicker.amp * 0.4;
    return 0.6 - amp * (1 - glowFlicker(t, ph, V));
  }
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
  function polyExtent(pts) {
    let e = 0;
    for (let i = 0; i < pts.length; i += 2) e = Math.max(e, Math.abs(pts[i]), Math.abs(pts[i + 1]));
    return e;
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
  function circlePts(r, n) {
    const pts = [];
    for (let i = 0; i < n; i++) pts.push([Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r]);
    return pts;
  }
  function rectPts(w, h) {
    return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  }

  // ---------- Leitformen (ohne Farbe erkennbar) ----------
  const RUNES = {
    // B9 Zahnrad: Zahnkranz (8 Zähne als kurze Striche) um eine Achse mit Keil – kein Sechseck (gehört B4)
    zahnrad(ctx, x, y, s) {
      ctx.beginPath();
      ctx.arc(x, y, s * 0.62, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        ctx.moveTo(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62);
        ctx.lineTo(x + Math.cos(a) * s * 0.95, y + Math.sin(a) * s * 0.95);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, s * 0.2, 0, TAU);
      ctx.moveTo(x, y - s * 0.2);
      ctx.lineTo(x, y - s * 0.42);
      ctx.stroke();
    },
    // B10 Risse: Kreis, von einem Zickzack-Riss geteilt, die Hälften leicht versetzt
    risse(ctx, x, y, s) {
      ctx.beginPath();
      ctx.arc(x - s * 0.06, y, s * 0.7, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.06, y, s * 0.7, -Math.PI * 0.4, Math.PI * 0.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.1, y - s);
      ctx.lineTo(x + s * 0.12, y - s * 0.45);
      ctx.lineTo(x - s * 0.12, y);
      ctx.lineTo(x + s * 0.12, y + s * 0.45);
      ctx.lineTo(x - s * 0.1, y + s);
      ctx.stroke();
    },
    // B6 Frost: sechsstrahliger Eiskristall mit Seitenzweigen (ohne Rahmen – Sechseck gehört B4)
    frost(ctx, x, y, s) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU - Math.PI / 2, c = Math.cos(a), n = Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + c * s, y + n * s);
        for (const sg of [-1, 1]) {
          const b = a + sg * 0.7;
          ctx.moveTo(x + c * s * 0.55, y + n * s * 0.55);
          ctx.lineTo(x + c * s * 0.55 + Math.cos(b) * s * 0.28, y + n * s * 0.55 + Math.sin(b) * s * 0.28);
        }
        ctx.stroke();
      }
    },
    // B7 Sporen: Pilzhut (Halbkreis) mit Stiel, darunter drei Sporenpunkte im Bogen
    sporen(ctx, x, y, s) {
      ctx.beginPath();
      ctx.arc(x, y - s * 0.1, s * 0.75, Math.PI, TAU);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.18, y - s * 0.1);
      ctx.lineTo(x - s * 0.12, y + s * 0.55);
      ctx.lineTo(x + s * 0.12, y + s * 0.55);
      ctx.lineTo(x + s * 0.18, y - s * 0.1);
      ctx.stroke();
      for (const k of [-1, 0, 1]) {
        ctx.beginPath();
        ctx.arc(x + k * s * 0.55, y + s * (0.6 + Math.abs(k) * -0.2) + s * 0.25, s * 0.07, 0, TAU);
        ctx.stroke();
      }
    },
    // B8 Sonne: Kreis mit acht kurzen Strahlen, darin ein Flügelpaar (zwei Bögen)
    sonne(ctx, x, y, s) {
      ctx.beginPath();
      ctx.arc(x, y, s * 0.45, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.moveTo(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62);
        ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      }
      ctx.moveTo(x - s * 0.3, y + s * 0.05);
      ctx.quadraticCurveTo(x - s * 0.15, y - s * 0.25, x, y + s * 0.05);
      ctx.quadraticCurveTo(x + s * 0.15, y - s * 0.25, x + s * 0.3, y + s * 0.05);
      ctx.stroke();
    },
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
    // B2 Flut: Kreis mit drei liegenden Wellen
    flut(ctx, x, y, s) {
      ctx.beginPath();
      ctx.arc(x, y, s, 0, TAU);
      ctx.stroke();
      for (let k = -1; k <= 1; k++) {
        const wy = y + k * s * 0.38;
        ctx.beginPath();
        ctx.moveTo(x - s * 0.62, wy);
        ctx.bezierCurveTo(x - s * 0.3, wy - s * 0.24, x - s * 0.1, wy + s * 0.24, x + s * 0.12, wy);
        ctx.bezierCurveTo(x + s * 0.3, wy - s * 0.2, x + s * 0.45, wy + s * 0.16, x + s * 0.62, wy);
        ctx.stroke();
      }
    },
    // B3 Wurzel: Quadrat auf der Kante, darin ein Stamm mit drei Wurzeln nach unten und zwei Ästen nach oben
    wurzel(ctx, x, y, s) {
      ctx.strokeRect(x - s * 0.78, y - s * 0.78, s * 1.56, s * 1.56);
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.55);
      ctx.lineTo(x, y + s * 0.2);
      ctx.moveTo(x, y + s * 0.2);
      ctx.lineTo(x - s * 0.45, y + s * 0.6);
      ctx.moveTo(x, y + s * 0.2);
      ctx.lineTo(x, y + s * 0.62);
      ctx.moveTo(x, y + s * 0.2);
      ctx.lineTo(x + s * 0.45, y + s * 0.6);
      ctx.moveTo(x, y - s * 0.2);
      ctx.lineTo(x - s * 0.38, y - s * 0.52);
      ctx.moveTo(x, y - s * 0.2);
      ctx.lineTo(x + s * 0.38, y - s * 0.52);
      ctx.stroke();
    },
    // B4 Donner: Sechseck mit Zickzack-Blitz
    donner(ctx, x, y, s) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + Math.PI / 6;
        if (i) ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
        else ctx.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.12, y - s * 0.66);
      ctx.lineTo(x - s * 0.3, y + s * 0.05);
      ctx.lineTo(x + s * 0.08, y + s * 0.05);
      ctx.lineTo(x - s * 0.14, y + s * 0.66);
      ctx.stroke();
    },
    // B5 Nacht: Spitzbogen mit Mondsichel darin
    nacht(ctx, x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.7, y + s);
      ctx.lineTo(x - s * 0.7, y - s * 0.1);
      ctx.quadraticCurveTo(x - s * 0.62, y - s * 0.75, x, y - s);
      ctx.quadraticCurveTo(x + s * 0.62, y - s * 0.75, x + s * 0.7, y - s * 0.1);
      ctx.lineTo(x + s * 0.7, y + s);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + s * 0.15, s * 0.36, Math.PI * 0.3, Math.PI * 1.7);
      ctx.arc(x + s * 0.16, y + s * 0.15, s * 0.28, Math.PI * 1.62, Math.PI * 0.38, true);
      ctx.closePath();
      ctx.stroke();
    },
  };

  // ---------- Boden: Platten durch rekursives Teilen ----------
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
  function polyInfo(p) {
    let area = 0, cx = 0, cy = 0, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const cr = a[0] * b[1] - b[0] * a[1];
      area += cr;
      cx += (a[0] + b[0]) * cr;
      cy += (a[1] + b[1]) * cr;
      if (a[0] < minX) minX = a[0];
      if (a[0] > maxX) maxX = a[0];
      if (a[1] < minY) minY = a[1];
      if (a[1] > maxY) maxY = a[1];
    }
    area /= 2;
    const s = Math.abs(area) > 1e-6 ? 1 / (6 * area) : 0;
    return { area: Math.abs(area), cx: s ? cx * s : (minX + maxX) / 2, cy: s ? cy * s : (minY + maxY) / 2, w: maxX - minX, h: maxY - minY, minX, minY, maxX, maxY };
  }
  // Konvexes Polygon um d nach innen versetzen (Fuge); bei sehr kurzen Kanten auf Skalierung zurückfallen
  function inset(p, d, info) {
    const n = p.length;
    let sgn = 0;
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; sgn += a[0] * b[1] - b[0] * a[1]; }
    sgn = sgn >= 0 ? 1 : -1;
    const lines = [];
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n];
      const ex = b[0] - a[0], ey = b[1] - a[1];
      const l = Math.hypot(ex, ey) || 1;
      const nx = (-ey / l) * sgn, ny = (ex / l) * sgn; // nach innen
      lines.push([a[0] + nx * d, a[1] + ny * d, ex, ey]);
    }
    const out = [];
    for (let i = 0; i < n; i++) {
      const L1 = lines[(i + n - 1) % n], L2 = lines[i];
      const den = L1[2] * L2[3] - L1[3] * L2[2];
      let x, y;
      if (Math.abs(den) < 1e-6) { x = L2[0]; y = L2[1]; }
      else {
        const t = ((L2[0] - L1[0]) * L2[3] - (L2[1] - L1[1]) * L2[2]) / den;
        x = L1[0] + L1[2] * t;
        y = L1[1] + L1[3] * t;
      }
      if (Math.hypot(x - p[i][0], y - p[i][1]) > d * 4) { // spitze Ecke: Richtung Mitte
        const k = d / (Math.hypot(info.cx - p[i][0], info.cy - p[i][1]) || 1);
        x = p[i][0] + (info.cx - p[i][0]) * Math.min(0.5, k);
        y = p[i][1] + (info.cy - p[i][1]) * Math.min(0.5, k);
      }
      out.push([x, y]);
    }
    return out;
  }
  function roundCorners(p, r) { // eine Chaikin-Runde mit Anteil r (weiche Ecken)
    if (r <= 0) return p;
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      out.push([a[0] * (1 - r) + b[0] * r, a[1] * (1 - r) + b[1] * r]);
      out.push([a[0] * r + b[0] * (1 - r), a[1] * r + b[1] * (1 - r)]);
    }
    return out;
  }
  // Kanten leicht unregelmäßig (behauener Stein): Kanten > 28 px unterteilen, Punkte quer um ±j px versetzen
  function roughEdges(p, j, rnd) {
    if (j <= 0) return p;
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      out.push(a);
      const ex = b[0] - a[0], ey = b[1] - a[1];
      const l = Math.hypot(ex, ey);
      const n = Math.floor(l / 28);
      for (let k = 1; k < n; k++) {
        const u = k / n, d = (rnd() - 0.5) * 2 * j;
        out.push([a[0] + ex * u - (ey / l) * d, a[1] + ey * u + (ex / l) * d]);
      }
    }
    return out;
  }
  // Rand-Faktor 0 (Mitte) … 1 (Rand): Abstand zur nächsten Raumkante über das Randband F.band
  function edgeOf(x, y, W, H, F) {
    const d = Math.min(x, y, W - x, H - y);
    return Math.pow(clamp01(1 - d / F.band), F.curve || 1);
  }
  // Plattenliste eines Raums (nur Geometrie + Farben; gemalt wird beim Backen)
  function floorPlates(W, H, F, rnd) {
    const out = [];
    const stack = [];
    if (F.split === 'axis') { // Fliesen in Reihen (wie Mauerwerk): Startreihen, dann teilen
      let y = 0;
      while (y < H - 1) {
        const rh = Math.min(H - y, F.big * (0.7 + rnd() * 0.5));
        let x = -rnd() * F.big * 0.6;
        while (x < W - 1) {
          const rw = F.big * (0.9 + rnd() * 0.9);
          const x0 = Math.max(0, x), x1 = Math.min(W, x + rw);
          if (x1 - x0 > 4) stack.push({ p: [[x0, y], [x1, y], [x1, y + rh], [x0, y + rh]], depth: 0 });
          x += rw;
        }
        y += rh;
      }
    } else { // Startraster aus verzogenen Vierecken (gemeinsame Ecken, nahtlos) – keine langen Schnitte quer durch den Raum
      const cols = Math.max(2, Math.round(W / (F.big * 1.3))), rows = Math.max(2, Math.round(H / (F.big * 1.3)));
      const cw = W / cols, ch = H / rows;
      const vx = [], vy = [];
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= cols; i++) {
          const inX = i > 0 && i < cols, inY = j > 0 && j < rows;
          vx.push(i * cw + (inX ? (rnd() - 0.5) * cw * 0.5 : 0));
          vy.push(j * ch + (inY ? (rnd() - 0.5) * ch * 0.5 : 0));
        }
      }
      const at = (i, j) => [vx[j * (cols + 1) + i], vy[j * (cols + 1) + i]];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) stack.push({ p: [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], depth: 0 });
    }
    while (stack.length) {
      const it = stack.pop();
      const info = polyInfo(it.p);
      const e = edgeOf(info.cx, info.cy, W, H, F);
      const target = (F.big + (F.small - F.big) * e) * (0.75 + rnd() * 0.55);
      const size = Math.sqrt(info.area);
      const long = Math.max(info.w, info.h) / (Math.min(info.w, info.h) || 1);
      if ((size <= target && long < 2.6) || it.depth > 16 || size < F.small * 0.55) {
        out.push({ p: it.p, info, e });
        continue;
      }
      let ang, at;
      if (F.split === 'axis') {
        ang = info.w >= info.h ? 0 : Math.PI / 2;
        at = 0.3 + rnd() * 0.4;
      } else {
        ang = (info.w >= info.h ? 0 : Math.PI / 2) + (rnd() - 0.5) * (F.skew || 1.1);
        at = 0.35 + rnd() * 0.3;
      }
      const nx = Math.cos(ang), ny = Math.sin(ang);
      // Schnittpunkt entlang der Normalen zwischen Minimum und Maximum der Projektion
      let lo = Infinity, hi = -Infinity;
      for (const q of it.p) { const v = q[0] * nx + q[1] * ny; if (v < lo) lo = v; if (v > hi) hi = v; }
      const v = lo + (hi - lo) * at;
      const mx = nx * v, my = ny * v;
      const a = clipHalf(it.p, mx, my, nx, ny);
      const b = clipHalf(it.p, mx, my, -nx, -ny);
      if (a.length < 3 || b.length < 3) { out.push({ p: it.p, info, e }); continue; }
      stack.push({ p: a, depth: it.depth + 1 }, { p: b, depth: it.depth + 1 });
    }
    // Ecksplitter am Rand: von großen Randplatten eine Ecke abtrennen (Bruchstücke wie in der Referenz)
    if (F.chips) {
      const n0 = out.length;
      for (let i = 0; i < n0; i++) {
        const pl = out[i];
        if (pl.e < 0.45 || rnd() > F.chips || pl.p.length < 3) continue;
        const k = Math.floor(rnd() * pl.p.length);
        const c = pl.p[k];
        const ang = rnd() * TAU;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const dir = (c[0] - pl.info.cx) * nx + (c[1] - pl.info.cy) * ny >= 0 ? 1 : -1;
        const cut = Math.sqrt(pl.info.area) * (0.22 + rnd() * 0.18);
        const mx = c[0] - nx * dir * cut, my = c[1] - ny * dir * cut;
        const a = clipHalf(pl.p, mx, my, nx * dir, ny * dir);
        const b = clipHalf(pl.p, mx, my, -nx * dir, -ny * dir);
        if (a.length < 3 || b.length < 3) continue;
        pl.p = a;
        pl.info = polyInfo(a);
        const ib = polyInfo(b);
        out.push({ p: b, info: ib, e: pl.e });
      }
    }
    // Farbe, Fuge, Rundung je Platte (einmal)
    for (const pl of out) {
      const e = pl.e;
      const jw = F.jointWidth[0] + (F.jointWidth[1] - F.jointWidth[0]) * e;
      const ins = inset(pl.p, jw / 2, pl.info);
      pl.draw = roughEdges(roundCorners(ins, F.round * (0.7 + rnd() * 0.6)), F.split === 'axis' ? 0.5 : 0.9 + 1.2 * e, rnd);
      const base = F.colors[Math.floor(rnd() * F.colors.length)];
      const v = 1 + (rnd() - 0.5) * 2 * F.vary * (0.6 + 0.4 * e);
      pl.color = tone(base, v);
      pl.mottle = rnd();
      pl.crack = rnd() < F.cracks * (0.25 + e) && Math.sqrt(pl.info.area) > 70;
      pl.accent = !!F.accent && rnd() < F.accent.share * (F.accent.edge ? 0.2 + e : 1);
      pl.seed = Math.floor(rnd() * 1e9);
    }
    return out;
  }

  // Boden malen (beim Backen): Fugengrund, ruhige Mitte, Platten mit Kantenlicht, Risse, Akzente
  function paintFloor(g, sc) {
    const F = sc.zone.look.floor;
    const W = sc.w, H = sc.h;
    g.fillStyle = F.joint;
    g.fillRect(0, 0, W, H);
    // ruhige Mitte: Fugen dort zur Plattenfarbe hin aufhellen (Fuge schwächer)
    const calm = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.62);
    calm.addColorStop(0, rgba(F.colors[1], F.calm));
    calm.addColorStop(0.55, rgba(F.colors[1], F.calm * 0.6));
    calm.addColorStop(1, rgba(F.colors[1], 0));
    g.fillStyle = calm;
    g.fillRect(0, 0, W, H);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const pl of sc.plates) {
      const p = pl.draw, I = pl.info, e = pl.e;
      polyPath(g, p, 0, 0);
      g.fillStyle = pl.color;
      g.fill();
      g.save();
      g.clip();
      // Flecken (gemalter Stein): ein heller, ein dunkler weicher Fleck
      const r = Math.max(I.w, I.h) * 0.55;
      if (F.mottle > 0) {
        const fx = I.cx + (pl.mottle - 0.5) * I.w * 0.6, fy = I.cy + (((pl.mottle * 7) % 1) - 0.5) * I.h * 0.6;
        const gr = g.createRadialGradient(fx, fy, 0, fx, fy, r);
        gr.addColorStop(0, pl.mottle < 0.5 ? `rgba(0,0,0,${F.mottle})` : `rgba(255,255,255,${F.mottle * 0.4})`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(I.minX, I.minY, I.w, I.h);
      }
      // Licht von oben: Verlauf hell oben → dunkel unten
      const lg = g.createLinearGradient(0, I.minY, 0, I.maxY);
      lg.addColorStop(0, `rgba(255,255,255,${0.035 + 0.02 * e})`);
      lg.addColorStop(1, `rgba(0,0,0,${0.08 + 0.06 * e})`);
      g.fillStyle = lg;
      g.fillRect(I.minX, I.minY, I.w, I.h);
      // weiche Kantenschattierung: Kantenlicht oben (Linie nach unten verschoben), Kantenschatten unten
      const bev = F.bevel[0] + (F.bevel[1] - F.bevel[0]) * e;
      g.lineWidth = 6;
      g.strokeStyle = rgba(F.light, 0.22 * bev);
      polyPath(g, p, 0, 3);
      g.stroke();
      g.lineWidth = 2.5;
      g.strokeStyle = rgba(F.light, 0.65 * bev);
      polyPath(g, p, 0, 1.5);
      g.stroke();
      g.lineWidth = 7;
      g.strokeStyle = rgba(F.shadow, 0.3 * bev);
      polyPath(g, p, 0, -3.5);
      g.stroke();
      g.lineWidth = 3;
      g.strokeStyle = rgba(F.shadow, 0.7 * bev);
      polyPath(g, p, 0, -1.5);
      g.stroke();
      // Gitterplatten (B4): feine Stege, Niete in den Ecken
      if (F.grate && pl.mottle < F.grate.share) {
        g.strokeStyle = rgba(F.grate.color, F.grate.alpha);
        g.lineWidth = 1.5;
        const step = F.grate.step;
        const horiz = I.w < I.h;
        g.beginPath();
        if (horiz) for (let y = I.minY + step; y < I.maxY - 4; y += step) { g.moveTo(I.minX, y); g.lineTo(I.maxX, y); }
        else for (let x = I.minX + step; x < I.maxX - 4; x += step) { g.moveTo(x, I.minY); g.lineTo(x, I.maxY); }
        g.stroke();
      }
      if (F.rivet) {
        g.fillStyle = rgba(F.rivet, 0.7);
        for (const q of [[I.minX + 9, I.minY + 9], [I.maxX - 9, I.minY + 9], [I.minX + 9, I.maxY - 9], [I.maxX - 9, I.maxY - 9]]) {
          if (!inPoly(p, q[0], q[1])) continue;
          g.beginPath();
          g.arc(q[0], q[1], 2.2, 0, TAU);
          g.fill();
        }
      }
      g.restore();
      // feiner Riss (wenige, eher am Rand)
      if (pl.crack) {
        const rr = rng(pl.seed);
        const a = p[Math.floor(rr() * p.length)];
        let x = a[0] + (I.cx - a[0]) * 0.08, y = a[1] + (I.cy - a[1]) * 0.08;
        let ang = Math.atan2(I.cy - y, I.cx - x) + (rr() - 0.5) * 0.8;
        const len = Math.sqrt(I.area) * (0.35 + rr() * 0.4);
        g.strokeStyle = rgba(F.joint, 0.75);
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          ang += (rr() - 0.5) * 0.9;
          x += (Math.cos(ang) * len) / 5;
          y += (Math.sin(ang) * len) / 5;
          g.lineTo(x, y);
        }
        g.stroke();
        g.strokeStyle = rgba(F.light, 0.18);
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(x, y + 1);
        g.stroke();
      }
    }
    // Fugen-Akzent je Bereich (Glutadern, Moos, Silberfugen, nasse Fugen) – entlang der Plattenumrisse
    const A = F.accent;
    if (A) {
      for (const pl of sc.plates) {
        if (!pl.accent) continue;
        const rr = rng(pl.seed + 7);
        const p = pl.p;
        const k0 = Math.floor(rr() * p.length);
        const run = A.kind === 'silver' ? p.length : 1 + Math.floor(rr() * 2);
        for (let s = 0; s < run; s++) {
          const a = p[(k0 + s) % p.length], b = p[(k0 + s + 1) % p.length];
          if (A.kind === 'moss') { // Moosbüschel in der Fuge
            const n = Math.max(2, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9));
            for (let i = 0; i < n; i++) {
              const u = i / n + rr() * 0.05;
              g.fillStyle = rgba(rr() < 0.3 ? A.light : A.color, A.alpha * (0.6 + rr() * 0.4));
              g.beginPath();
              g.arc(a[0] + (b[0] - a[0]) * u + (rr() - 0.5) * 4, a[1] + (b[1] - a[1]) * u + (rr() - 0.5) * 4, 1.6 + rr() * 2.6, 0, TAU);
              g.fill();
            }
            continue;
          }
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.lineTo(b[0], b[1]);
          g.lineWidth = A.width;
          g.strokeStyle = rgba(A.color, A.alpha * (A.kind === 'silver' ? 0.6 + 0.4 * pl.e : 1));
          g.stroke();
          if (A.core) {
            g.lineWidth = Math.max(1, A.width * 0.3);
            g.strokeStyle = rgba(A.core, A.coreAlpha);
            g.stroke();
          }
        }
      }
    }
  }

  // ---------- Gelände-Bilder (Cache je Bereich, Schlüssel = Form-Signatur ohne Lage) ----------
  const cache = { zoneId: '', map: new Map(), bytes: 0 };
  function cacheReset(zoneId) {
    cache.zoneId = zoneId;
    cache.map.clear();
    cache.bytes = 0;
  }
  function bytesOf(s) {
    if (!s) return 0;
    let b = 0;
    for (const k of ['base', 'hot', 'glow', 'alt', 'lit']) if (s[k]) b += s[k].width * s[k].height * 4;
    return b;
  }
  // Signatur: Art + Form + Maße bzw. Punkte (relativ zur Mitte, ganze px). Ereignis, nie je Bild.
  function signature(o) {
    let s = o.kind + '|' + o.shape + '|';
    if (o.shape === 'rect') s += Math.round(o.w) + 'x' + Math.round(o.h);
    else if (o.shape === 'poly') { for (let i = 0; i < o.pts.length; i++) s += Math.round(o.pts[i]) + ','; }
    else s += Math.round(o.r);
    return s;
  }
  function spriteOf(o, zone, zoneId) {
    if (cache.zoneId !== zoneId) cacheReset(zoneId);
    const sig = signature(o);
    let s = cache.map.get(sig);
    if (s !== undefined) {
      cache.map.delete(sig); // LRU: ans Ende
      cache.map.set(sig, s);
      stats.hits++;
      return s;
    }
    if (o.shape === 'poly' && !o.pts2) { // Laufzeit-Eintrag ohne Paare: aus der flachen Liste
      o.pts2 = [];
      for (let i = 0; i < o.pts.length; i += 2) o.pts2.push([o.pts[i], o.pts[i + 1]]);
    }
    s = spriteFor(o, zone, zoneId, hashStr(zoneId + sig));
    stats.sprites++;
    if (s && zone.look.litOutline) s.lit = litSprite(o, zone.look, s);
    cache.map.set(sig, s);
    cache.bytes += bytesOf(s);
    while (cache.map.size > CACHE_MAX || cache.bytes > CACHE_BYTES) {
      const first = cache.map.keys().next().value;
      if (first === sig) break;
      cache.bytes -= bytesOf(cache.map.get(first));
      cache.map.delete(first);
    }
    return s;
  }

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
  function outlineRing(g, cx, cy, r, O) {
    g.lineWidth = 2;
    g.strokeStyle = rgba(O.outline, 0.9);
    g.beginPath();
    g.arc(cx, cy, r + 1, 0, TAU);
    g.stroke();
  }

  // ---------- Lebendiger Raum (look.vibe, T2 Teil 3b): Hindernisse als Gegenstände, Schatten in EINE Lichtrichtung ----------
  // Alles hier läuft nur beim Bau eines Bildes (Ereignis), nie je Bild.
  // Lichtrichtung (Einheitsvektor zur Lichtquelle) und Schattenversatz (Gegenrichtung, Länge vibe.shadow.len)
  function lightOf(V) {
    const l = Math.hypot(V.light[0], V.light[1]) || 1;
    const lx = V.light[0] / l, ly = V.light[1] / l;
    return { lx, ly, sx: -lx * V.shadow.len, sy: -ly * V.shadow.len };
  }
  // Schatten: mit vibe ein Wurf in Gegenrichtung des Lichts (weicher Saum + Kern), sonst rundum wie bisher
  function castShadow(g, draw, L) {
    const V = L.vibe;
    if (!V) { shadowUnder(g, draw, L); return; }
    const D = lightOf(V);
    g.save();
    g.fillStyle = rgba(L.ob.shadow, V.shadow.alpha * 0.5);
    g.translate(D.sx * 1.4, D.sy * 1.4);
    draw();
    g.fill();
    g.translate(-D.sx * 0.7, -D.sy * 0.7);
    g.fillStyle = rgba(L.ob.shadow, V.shadow.alpha);
    draw();
    g.fill();
    g.restore();
  }
  // Verlauf quer zur Lichtrichtung: c0 auf der Lichtseite → c2 auf der Schattenseite
  function litGradient(g, cx, cy, r, D, c0, c1, c2) {
    const gr = g.createLinearGradient(cx + D.lx * r, cy + D.ly * r, cx - D.lx * r, cy - D.ly * r);
    gr.addColorStop(0, c0);
    gr.addColorStop(0.45, c1);
    gr.addColorStop(1, c2);
    return gr;
  }

  // Kohlebecken als Metallschale: Ruß am Boden, drei Füße, Schale im Licht, Innenwand, Kohlebett; dazu ein Glutbild (hot),
  // das live mit Flackern überblendet wird (Glut zwischen den Kohlen, Magenta mit rosa Kern – nie Orange)
  function vibeBrazier(g, w, h, cx, cy, r, rnd, L, P) {
    const V = L.vibe, M = V.metal, D = lightOf(V);
    const soot = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.55);
    soot.addColorStop(0, rgba(M.soot, 0.65));
    soot.addColorStop(1, rgba(M.soot, 0));
    g.fillStyle = soot;
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 12; k++) { // Krümel und Asche rund ums Becken
      const a = rnd() * TAU, d = r * (1.04 + rnd() * 0.42);
      g.fillStyle = k % 3 ? rgba(M.soot, 0.8) : rgba(P.coal2, 0.9);
      g.beginPath();
      g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1 + rnd() * 1.6, 0, TAU);
      g.fill();
    }
    const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
    castShadow(g, circ, L);
    for (let k = 0; k < 3; k++) { // drei Füße ragen unter der Schale hervor
      const a = (k * TAU) / 3 + 0.5;
      const fx = cx + Math.cos(a) * r * 0.97, fy = cy + Math.sin(a) * r * 0.97;
      g.fillStyle = M.dark;
      g.beginPath();
      g.arc(fx, fy, 6, 0, TAU);
      g.fill();
      g.fillStyle = M.mid;
      g.beginPath();
      g.arc(fx + D.lx * 2, fy + D.ly * 2, 2.6, 0, TAU);
      g.fill();
    }
    circ(); // Schale außen
    g.fillStyle = litGradient(g, cx, cy, r, D, M.lit, M.mid, M.dark);
    g.fill();
    g.beginPath(); // Innenwand: Lichtseite im Schatten, gegenüber angeleuchtet
    g.arc(cx, cy, r * 0.8, 0, TAU);
    g.fillStyle = litGradient(g, cx, cy, r * 0.8, D, M.dark, tone(M.dark, 1.2), tone(M.mid, 0.85));
    g.fill();
    g.fillStyle = P.coal; // Kohlebett
    g.beginPath();
    g.arc(cx, cy, r * 0.64, 0, TAU);
    g.fill();
    const coals = [];
    for (let k = 0; k < 13; k++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.46;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      const pts = blobPoints(rnd, 3.2 + rnd() * 3.6, 5, 0.3);
      coals.push([x, y, pts]);
      polyPath(g, pts, x, y);
      g.fillStyle = P.coal2;
      g.fill();
      g.fillStyle = rgba(M.mid, 0.3); // Oberseite zum Licht
      g.beginPath();
      g.arc(x + D.lx * 1.5, y + D.ly * 1.5, 1.6, 0, TAU);
      g.fill();
    }
    g.lineWidth = 3; // Randwulst, hell zur Lichtseite
    g.strokeStyle = litGradient(g, cx, cy, r, D, M.lit, M.mid, M.dark);
    g.beginPath();
    g.arc(cx, cy, r - 2, 0, TAU);
    g.stroke();
    g.lineWidth = 1.5; // Kantenring (Stilblatt 13)
    g.strokeStyle = rgba(M.lit, 0.55);
    g.beginPath();
    g.arc(cx, cy, r * 0.8, 0, TAU);
    g.stroke();
    for (let k = 0; k < 8; k++) { // Nieten
      const a = (k * TAU) / 8 + 0.2;
      g.fillStyle = M.dark;
      g.beginPath();
      g.arc(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, 1.7, 0, TAU);
      g.fill();
    }
    outlineRing(g, cx, cy, r, L.ob);
    const hot = canvas(w, h); // Glut zwischen den Kohlen
    const q = hot.getContext('2d');
    q.save();
    q.beginPath();
    q.arc(cx, cy, r * 0.64, 0, TAU);
    q.clip();
    const hg = q.createRadialGradient(cx, cy, 0, cx, cy, r * 0.64);
    hg.addColorStop(0, rgba(P.core, 0.6));
    hg.addColorStop(0.55, rgba(P.vein, 0.55));
    hg.addColorStop(1, rgba(P.vein, 0.15));
    q.fillStyle = hg;
    q.fillRect(0, 0, w, h);
    q.lineJoin = 'round';
    for (const c of coals) { // glühende Fugen, Kohlen decken den Rest
      polyPath(q, c[2], c[0], c[1]);
      q.lineWidth = 2.4;
      q.strokeStyle = rgba(P.core, 0.55);
      q.stroke();
      q.fillStyle = P.coal2;
      q.fill();
    }
    for (let k = 0; k < 5; k++) {
      const a = rnd() * TAU, d = rnd() * r * 0.4;
      q.fillStyle = rgba(P.core, 0.8);
      q.beginPath();
      q.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.4, 0, TAU);
      q.fill();
    }
    q.restore();
    return hot;
  }

  // Basaltsäule: Schaft mit Kanneluren (Seite), Oberseite im Licht, ein Stück oben abgebrochen (tiefer, gezackte Bruchkante)
  function vibePillar(g, cx, cy, r, rnd, L) {
    const V = L.vibe, O = L.ob, D = lightOf(V);
    const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
    castShadow(g, circ, L);
    circ();
    g.fillStyle = O.pillarSide;
    g.fill();
    g.save();
    circ();
    g.clip();
    g.fillStyle = litGradient(g, cx, cy, r, D, rgba(O.pillarEdge, 0.25), rgba(O.pillarSide, 0), rgba(O.shadow, 0.45));
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.lineWidth = 2;
    g.strokeStyle = rgba(O.outline, 0.35);
    for (let k = 0; k < 18; k++) { // Kanneluren
      const a = (k * TAU) / 18;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8);
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.stroke();
    }
    g.restore();
    const tx = cx - 2, ty = cy - 4, tr = r * 0.8; // Oberseite (höher = nach oben versetzt)
    g.beginPath();
    g.arc(tx, ty, tr, 0, TAU);
    g.fillStyle = litGradient(g, tx, ty, tr, D, O.pillarEdge, O.pillarTop, tone(O.pillarTop, 0.82));
    g.fill();
    // Bruch: Stück zwischen a0 − s und a0 + s fehlt, Kante gezackt bis ~40 % nach innen
    const a0 = rnd() * TAU, s = 0.75 + rnd() * 0.35;
    const p1 = [tx + Math.cos(a0 - s) * tr, ty + Math.sin(a0 - s) * tr];
    const p2 = [tx + Math.cos(a0 + s) * tr, ty + Math.sin(a0 + s) * tr];
    const jag = [];
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      const mx = p2[0] + (p1[0] - p2[0]) * u, my = p2[1] + (p1[1] - p2[1]) * u;
      const inw = (0.18 + rnd() * 0.22) * tr * Math.sin(u * Math.PI);
      jag.push([mx - Math.cos(a0) * inw + (rnd() - 0.5) * 4, my - Math.sin(a0) * inw + (rnd() - 0.5) * 4]);
    }
    g.beginPath();
    g.moveTo(p1[0], p1[1]);
    g.arc(tx, ty, tr, a0 - s, a0 + s);
    for (const p of jag) g.lineTo(p[0], p[1]);
    g.closePath();
    g.fillStyle = tone(O.pillarSide, 0.92);
    g.fill();
    g.beginPath(); // Bruchkante: hell, darunter dunkle Stufe
    g.moveTo(p2[0], p2[1]);
    for (const p of jag) g.lineTo(p[0], p[1]);
    g.lineTo(p1[0], p1[1]);
    g.lineWidth = 2.5;
    g.strokeStyle = rgba(O.outline, 0.6);
    g.stroke();
    g.translate(D.lx * 1.2, D.ly * 1.2);
    g.lineWidth = 1.5;
    g.strokeStyle = V.crack;
    g.stroke();
    g.translate(-D.lx * 1.2, -D.ly * 1.2);
    g.lineWidth = 1.2; // feine Risse
    g.strokeStyle = rgba(O.outline, 0.4);
    for (let k = 0; k < 2; k++) {
      const a = a0 + Math.PI + (rnd() - 0.5) * 1.6;
      g.beginPath();
      g.moveTo(tx + Math.cos(a) * tr * 0.95, ty + Math.sin(a) * tr * 0.95);
      g.lineTo(tx + Math.cos(a + 0.3) * tr * 0.45, ty + Math.sin(a + 0.3) * tr * 0.45);
      g.stroke();
    }
    g.lineWidth = 1.5; // Kantenring
    g.strokeStyle = rgba(O.pillarEdge, 0.7);
    g.beginPath();
    g.arc(tx, ty, tr, a0 + s, a0 - s + TAU);
    g.stroke();
    outlineRing(g, cx, cy, r, O);
    for (let k = 0; k < 4; k++) { // Splitter am Fuß auf der Schattenseite
      const a = Math.atan2(-D.ly, -D.lx) + (rnd() - 0.5) * 1.6, d = r + 5 + rnd() * 8;
      polyPath(g, blobPoints(rnd, 2 + rnd() * 2.5, 5, 0.35), cx + Math.cos(a) * d, cy + Math.sin(a) * d);
      g.fillStyle = O.pillarSide;
      g.fill();
    }
    if (V.veins) veinsAt(g, tx, ty, tr * 0.8, rnd, V.veins); // Frostadern (B6) / Marmoradern (B8)
    if (V.growth) growthAt(g, cx, cy, r, rnd, V.growth, D); // Algensaum (B2) / Moos (B3)
  }

  // Adern (vibe.veins { color, alpha, width, n }): feine verzweigte Linien innerhalb von r um (cx, cy) – Frostader (B6), Marmor (B8).
  // Nur beim Bau des Bildes.
  function veinsAt(g, cx, cy, r, rnd, VN) {
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = rgba(VN.color, VN.alpha);
    for (let k = 0; k < VN.n; k++) {
      let a = rnd() * TAU, x = cx + Math.cos(a) * r * 0.9, y = cy + Math.sin(a) * r * 0.9;
      a += Math.PI + (rnd() - 0.5) * 0.9;
      g.lineWidth = VN.width;
      g.beginPath();
      g.moveTo(x, y);
      const steps = 4 + Math.floor(rnd() * 3), st = (r * 1.4) / steps;
      for (let i = 0; i < steps; i++) {
        a += (rnd() - 0.5) * 0.8;
        x += Math.cos(a) * st;
        y += Math.sin(a) * st;
        if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) break;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.restore();
  }

  // Gebrauchsspur auf der abgetretenen Bodenrune (vibe.wear.mark, Bild 132², Mitte 66): 'stain' Fleck mit Krümeln (Ruß, Schleim),
  // 'ring' Pfützenrand, 'scratch' Kratzer, 'cable' Kabel mit Brandfleck, 'frost' Reif-Abrieb. Farben wear.color / wear.edge.
  function wearMark(g, Wr, rr) {
    g.save();
    g.lineCap = 'round';
    const c = Wr.color, e = Wr.edge || Wr.color;
    switch (Wr.mark) {
      case 'stain':
      case 'frost': {
        for (let k = 0; k < 4; k++) {
          const x = 46 + rr() * 40, y = 46 + rr() * 40, r = 18 + rr() * 22;
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, rgba(c, 0.5));
          gr.addColorStop(1, rgba(c, 0));
          g.fillStyle = gr;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        g.fillStyle = rgba(e, Wr.mark === 'frost' ? 0.35 : 0.55);
        for (let k = 0; k < 14; k++) g.fillRect(30 + rr() * 72, 30 + rr() * 72, 1.5 + rr() * 2, 1.5 + rr() * 2);
        break;
      }
      case 'ring': {
        const pts = blobPoints(rr, 34, 9, 0.25);
        polyPath(g, pts, 62 + rr() * 8, 62 + rr() * 8);
        g.lineWidth = 5;
        g.strokeStyle = rgba(c, 0.6);
        g.stroke();
        g.lineWidth = 1;
        g.strokeStyle = rgba(e, 0.25);
        g.stroke();
        break;
      }
      case 'cable': {
        g.lineWidth = 3;
        g.strokeStyle = c;
        g.beginPath(); g.moveTo(0, 30 + rr() * 30); g.bezierCurveTo(40, 120, 90, 10, 132, 70 + rr() * 30); g.stroke();
        g.lineWidth = 1;
        g.strokeStyle = rgba(e, 0.3);
        g.stroke();
        const gr = g.createRadialGradient(80, 70, 0, 80, 70, 26);
        gr.addColorStop(0, rgba(c, 0.6));
        gr.addColorStop(1, rgba(c, 0));
        g.fillStyle = gr;
        g.fillRect(54, 44, 52, 52);
        break;
      }
      default: { // 'scratch'
        g.strokeStyle = rgba(c, 0.7);
        for (let k = 0; k < 5; k++) {
          const y = 36 + k * 14 + rr() * 6;
          g.lineWidth = 1 + rr();
          g.beginPath(); g.moveTo(24 + rr() * 16, y); g.lineTo(96 + rr() * 16, y + 10 + rr() * 6); g.stroke();
        }
      }
    }
    g.restore();
  }

  // Bewuchs (vibe.growth { color, alpha, side }): Flecken am Rand eines Hindernisses – side 1 = Lichtseite, −1 = Schattenseite,
  // 0 = rundum (Algensaum an der Wasserlinie). Nur beim Bau des Bildes.
  function growthAt(g, cx, cy, r, rnd, GR, D) {
    const base = GR.side ? Math.atan2(D.ly * GR.side, D.lx * GR.side) : 0;
    const spread = GR.side ? 2.2 : TAU;
    for (let k = 0; k < 16; k++) {
      const a = base + (GR.side ? (rnd() - 0.5) * spread : rnd() * TAU), d = r * (0.78 + rnd() * 0.3);
      polyPath(g, blobPoints(rnd, 2.2 + rnd() * 3.6, 6, 0.4), cx + Math.cos(a) * d, cy + Math.sin(a) * d);
      g.fillStyle = rgba(GR.color, GR.alpha * (0.6 + rnd() * 0.4));
      g.fill();
    }
  }

  // Spulenturm (B4) als Gegenstand: achteckige Sockelplatte mit Bolzen, vier Wicklungen in Patina (zum Licht gestapelt = Höhe),
  // Isolatorkopf mit Kantenring; Leuchtkern und Aufblitzen bleiben live (_coil)
  function vibeCoil(g, cx, cy, r, rnd, L) {
    const V = L.vibe, O = L.ob, D = lightOf(V), Cu = V.copper;
    const oct = (rr, ox, oy) => {
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8 + TAU / 16;
        const x = ox + Math.cos(a) * rr, y = oy + Math.sin(a) * rr;
        if (k) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.closePath();
    };
    castShadow(g, () => oct(r, cx, cy), L);
    oct(r, cx, cy);
    g.fillStyle = litGradient(g, cx, cy, r, D, O.slabTop, O.slabSide, tone(O.slabSide, 0.75));
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = rgba(O.slabEdge, 0.8);
    g.stroke();
    for (let k = 0; k < 8; k++) { // Bolzen
      const a = (k * TAU) / 8 + TAU / 16;
      g.fillStyle = O.outline;
      g.beginPath();
      g.arc(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86, 1.8, 0, TAU);
      g.fill();
    }
    for (let k = 0; k < 4; k++) { // Wicklungen: jede höher (zum Licht versetzt) und kleiner
      const rr = r * (0.74 - k * 0.09), ox = cx - k * 0.9, oy = cy - k * 1.3;
      g.lineWidth = 5;
      g.strokeStyle = tone(Cu, 0.7 + k * 0.08);
      g.beginPath();
      g.arc(ox, oy, rr, 0, TAU);
      g.stroke();
      g.lineWidth = 1.4; // Glanz auf der Lichtseite
      g.strokeStyle = rgba(V.copperLit || Cu, 0.8);
      const la = Math.atan2(D.ly, D.lx);
      g.beginPath();
      g.arc(ox, oy, rr + 1, la - 0.9, la + 0.9);
      g.stroke();
    }
    const tx = cx - 3, ty = cy - 4, tr = r * 0.36; // Isolatorkopf
    g.beginPath();
    g.arc(tx, ty, tr, 0, TAU);
    g.fillStyle = litGradient(g, tx, ty, tr, D, O.pillarEdge, O.pillarTop, tone(O.pillarTop, 0.75));
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = O.coilRing;
    g.stroke();
    outlineRing(g, cx, cy, r, O);
  }

  // Laterne (B5) als Gegenstand: Steinsockel, Eisenkäfig mit vier Pfosten und Streben, Glas. Das Glasleuchten ist ein eigenes Bild
  // (hot), das renderLit nach der Abdunklung flackernd überblendet (kaltes Mondlicht, nie warm)
  function vibeLantern(g, w, h, cx, cy, r, rnd, L) {
    const V = L.vibe, O = L.ob, D = lightOf(V), M = V.metal, ll = L.lanternLight;
    const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
    castShadow(g, circ, L);
    circ();
    g.fillStyle = litGradient(g, cx, cy, r, D, O.pillarTop, O.pillarSide, tone(O.pillarSide, 0.7));
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = rgba(O.pillarEdge, 0.8);
    g.beginPath();
    g.arc(cx, cy, r - 2, 0, TAU);
    g.stroke();
    const s = r * 0.5, tx = cx - 1.5, ty = cy - 2.5; // Käfig (höher = versetzt)
    g.fillStyle = rgba(ll.color, 0.35); // Glas
    g.fillRect(tx - s, ty - s, s * 2, s * 2);
    g.lineWidth = 2.2;
    g.strokeStyle = M.dark;
    g.strokeRect(tx - s, ty - s, s * 2, s * 2);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(tx, ty - s); g.lineTo(tx, ty + s);
    g.moveTo(tx - s, ty); g.lineTo(tx + s, ty);
    g.stroke();
    g.lineWidth = 1;
    g.strokeStyle = rgba(M.lit, 0.9); // Glanzkante zum Licht
    g.beginPath();
    g.moveTo(tx - s, ty + s); g.lineTo(tx - s, ty - s); g.lineTo(tx + s, ty - s);
    g.stroke();
    for (const [px, py] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { // Pfosten
      g.fillStyle = M.dark;
      g.beginPath();
      g.arc(tx + px * s, ty + py * s, 2.6, 0, TAU);
      g.fill();
    }
    outlineRing(g, cx, cy, r, O);
    const hot = canvas(w, h);
    const q = hot.getContext('2d');
    const gr = q.createRadialGradient(tx, ty, 0, tx, ty, s * 1.1);
    gr.addColorStop(0, rgba(ll.core, 0.95));
    gr.addColorStop(0.5, rgba(ll.color, 0.6));
    gr.addColorStop(1, rgba(ll.color, 0));
    q.fillStyle = gr;
    q.fillRect(tx - s, ty - s, s * 2, s * 2);
    q.lineWidth = 1.2; // Streben bleiben dunkel vor dem Licht
    q.strokeStyle = M.dark;
    q.beginPath();
    q.moveTo(tx, ty - s); q.lineTo(tx, ty + s);
    q.moveTo(tx - s, ty); q.lineTo(tx + s, ty);
    q.stroke();
    return hot;
  }

  // Fels: Seiten dunkel, Oberseite hell zum Licht, Facetten um einen Grat, Lichtkante nur auf der Lichtseite
  // Eisberg (B6): Fuß als dunkler Kranz (Wasserlinie mit heller Reflexlinie), darüber der Körper wie vibeRock in Eisbergfarben; Lichtfacetten in ob.bergSnow statt Weiß (T4 A1).
  // (ob.bergTop/Side/Edge), dann eine breite Glanzkante zur Lichtseite und 3–5 kurze Lichtpunkte auf den hellen Facetten.
  // T4 A1 (art-director): Randberge (edge) bekommen einen Fuß + 14 px nach außen und eine Wasserlinie rundum (zwei Ringe);
  // die Schneekappe wächst bei großen Bergen nur bis ca. 130 px Halbmesser, Deckkraft 0,62 statt 0,8.
  function vibeIceberg(g, cx, cy, pts, ext, rnd, L, edge) {
    const O = L.ob, D = lightOf(L.vibe);
    const out = (p, d) => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] + p[0] / l * d, p[1] + p[1] / l * d]; };
    const foot = edge ? pts.map((p) => out(p, 14)) : pts.map((p) => [p[0] * 1.07, p[1] * 1.07 + 6]); // Fuß: dunkler Kranz (liegt im Wasser)
    polyPath(g, foot, cx, cy);
    g.fillStyle = rgba(O.bergFoot, edge ? 0.9 : 0.85);
    g.fill();
    if (edge) { // Wasserlinie rundum: heller Ring an der Kontur und eine schwache Welle davor
      g.lineWidth = 3;
      g.strokeStyle = rgba(O.bergWater, 0.5);
      polyPath(g, pts.map((p) => out(p, 4)), cx, cy);
      g.stroke();
      g.lineWidth = 2;
      g.strokeStyle = rgba(O.bergWater, 0.22);
      polyPath(g, pts.map((p) => out(p, 22)), cx, cy);
      g.stroke();
    } else {
      g.lineWidth = 2; // Wasserlinie: heller Rand nur an der Unterkante (Verlauf von oben unsichtbar nach unten hell)
      const wl = g.createLinearGradient(0, cy - ext, 0, cy + ext);
      wl.addColorStop(0, rgba(O.bergWater, 0));
      wl.addColorStop(0.55, rgba(O.bergWater, 0));
      wl.addColorStop(1, rgba(O.bergWater, 0.55));
      g.strokeStyle = wl;
      g.stroke();
    }
    const L2 = Object.assign({}, L, { ob: Object.assign({}, O, { rockTop: O.bergTop, rockSide: O.bergSide, rockEdge: O.bergEdge, rockLight: O.bergSnow }) });
    vibeRock(g, cx, cy, pts, ext, rnd, L2, 3); // Facetten deutlich hell/dunkel
    { // Schneekappe: kleinere, zur Lichtseite versetzte Form, bläulich-weiß, gezackter Rand durch die Facettenpunkte
      const big = ext > 150, sc = Math.sqrt(Math.min(1, 150 / ext));
      const sx = cx + D.lx * ext * (big ? 0.3 : 0.22), sy = cy + D.ly * ext * (big ? 0.3 : 0.22) - 3;
      const cap = pts.map((p, i) => { const f = (0.38 + (i % 2 ? 0.06 : -0.04) + rnd() * (big ? 0.12 : 0.05)) * sc; return [p[0] * f, p[1] * f]; });
      polyPath(g, cap, sx, sy);
      g.fillStyle = rgba(O.bergSnow, 0.62);
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = rgba(O.bergSide, 0.5);
      g.stroke();
    }
    const k = 0.8, tx = cx + D.lx * ext * 0.08, ty = cy + D.ly * ext * 0.08 - 2;
    g.save();
    polyPath(g, pts.map((p) => [p[0] * k, p[1] * k]), tx, ty);
    g.lineWidth = 4;
    g.strokeStyle = litGradient(g, tx, ty, ext * k, D, rgba(O.bergGlint, 0.85), rgba(O.bergGlint, 0), rgba(O.bergGlint, 0));
    g.stroke(); // breite Glanzkante nur zur Lichtseite
    g.restore();
    g.fillStyle = rgba(O.bergGlint, 0.9);
    const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) { // Lichtpunkte auf der Lichtseite (kurze Striche quer zum Licht)
      const f = 0.25 + rnd() * 0.45, a = Math.atan2(D.ly, D.lx) + (rnd() - 0.5) * 1.6;
      const px = tx + Math.cos(a) * ext * k * f, py = ty + Math.sin(a) * ext * k * f;
      g.fillRect(px - 3, py - 0.75, 6, 1.5);
    }
  }

  function vibeRock(g, cx, cy, pts, ext, rnd, L, facet) {
    const fk = facet || 1; // Stärke der Facetten-Hell/Dunkel (Eisberg kräftiger)
    const V = L.vibe, O = L.ob, D = lightOf(V);
    const path = () => polyPath(g, pts, cx, cy);
    castShadow(g, path, L);
    path();
    g.fillStyle = O.rockSide;
    g.fill();
    g.save();
    path();
    g.clip();
    g.fillStyle = litGradient(g, cx, cy, ext, D, rgba(O.rockEdge, 0.22), rgba(O.rockSide, 0), rgba(O.shadow, 0.5));
    g.fillRect(cx - ext - 2, cy - ext - 2, ext * 2 + 4, ext * 2 + 4);
    g.restore();
    const k = 0.8;
    const tx = cx + D.lx * ext * 0.08, ty = cy + D.ly * ext * 0.08 - 2;
    const tp = pts.map((p) => [p[0] * k, p[1] * k]);
    polyPath(g, tp, tx, ty);
    g.fillStyle = litGradient(g, tx, ty, ext * k, D, tone(O.rockTop, 1.1), O.rockTop, tone(O.rockTop, 0.8));
    g.fill();
    // Facetten: 4–5 große Bruchflächen um einen kurzen Grat (zur Lichtseite versetzt); Helligkeit je Fläche nach Ausrichtung zum Licht
    const rx = D.lx * ext * 0.15 + (rnd() - 0.5) * 8, ry = D.ly * ext * 0.15 + (rnd() - 0.5) * 8;
    const big = fk > 1 && ext > 250; // T4 A1: große Eisberge mit mehr Bruchflächen (bis 9), Lichtseite höchstens 0,35
    const nF = big ? Math.max(5, Math.min(9, Math.round(ext / 55), tp.length)) : 4 + Math.floor(rnd() * 2), off = Math.floor(rnd() * tp.length);
    const anchors = [];
    for (let f = 0; f < nF; f++) anchors.push((((off + Math.floor(((f + (rnd() - 0.5) * 0.4) * tp.length) / nF)) % tp.length) + tp.length) % tp.length); // nie negativ (eckige Eisblöcke, wenige Punkte)
    g.save();
    polyPath(g, tp, tx, ty);
    g.clip();
    for (let f = 0; f < nF; f++) {
      const i0 = anchors[f], i1 = anchors[(f + 1) % nF];
      let mx = 0, my = 0, cnt = 0;
      g.beginPath();
      g.moveTo(tx + rx, ty + ry);
      for (let i = i0; ; i = (i + 1) % tp.length) {
        g.lineTo(tx + tp[i][0], ty + tp[i][1]);
        mx += tp[i][0]; my += tp[i][1]; cnt++;
        if (i === i1 || cnt > tp.length) break;
      }
      g.closePath();
      let nx = mx / cnt - rx, ny = my / cnt - ry;
      const nl = Math.hypot(nx, ny) || 1;
      const dot = (nx / nl) * D.lx + (ny / nl) * D.ly;
      g.fillStyle = dot > 0 ? rgba(O.rockLight || '#ffffff', Math.min(big ? 0.35 : 0.5, 0.07 * fk * dot)) : rgba('#000000', Math.min(0.5, -0.2 * fk * dot));
      g.fill();
    }
    g.strokeStyle = rgba(O.outline, 0.4); // Grate zwischen den Flächen
    g.lineWidth = 1.3;
    for (let f = 0; f < nF; f++) {
      const q = tp[anchors[f]];
      g.beginPath();
      g.moveTo(tx + rx, ty + ry);
      g.lineTo(tx + q[0], ty + q[1]);
      g.stroke();
    }
    g.restore();
    polyPath(g, tp, tx, ty); // Kantenring schwach rundum, Lichtkante kräftig nur zur Lichtseite
    g.lineWidth = 1.5;
    g.strokeStyle = rgba(O.rockEdge, 0.35);
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = litGradient(g, tx, ty, ext * k, D, rgba(O.rockEdge, 0.95), rgba(O.rockEdge, 0.2), rgba(O.rockEdge, 0));
    g.stroke();
    path();
    g.lineWidth = 2;
    g.strokeStyle = rgba(O.outline, 0.9);
    g.stroke();
    if (V.growth) growthAt(g, tx, ty, ext * k * 0.75, rnd, V.growth, D); // Moos auf der Oberseite (B3)
  }

  // Setzstücke (room.props): Grundradius je Art (× s); Tests prüfen damit Mitte, Durchgänge, Abstand zu Hindernissen
  // Gezeichnet wird in Grundgröße × PROP_SCALE × s (Bildprüfung 3b: in Grundgröße zu klein für die Spielansicht); PROP_R schon skaliert
  // T2 Teil 4a: Maßstab 2,1 (vorher 1,5 = 1,4× größer); PROP_R entsprechend
  const PROP_SCALE = 2.1;
  const PROP_R = Object.freeze({
    anvil: 76, chains: 63, tongs: 55, hammer: 50, slag: 71, blade: 63, ashTrail: 126, tippedBrazier: 105, coalPile: 63, ingots: 55, bucket: 38,
    net: 76, shells: 59, barrel: 80, algae: 76, // B2 (T2 Teil 3c)
    rootTangle: 92, mushrooms: 50, pickaxe: 63, cart: 92, // B3
    wireCoil: 80, burntCoil: 55, scorch: 92, // B4
    candles: 55, cobweb: 80, brokenLantern: 59, // B5
    iceShards: 55, frozenWeapon: 63, snowDrift: 84, // B6 (T2 Teil 4a)
    fungus: 42, tippedBarrel: 63, bones: 50, pipeBits: 63, // B7
    feathers: 46, candleStand: 67, prayerRug: 71, mosaicShards: 59, // B8
    gearPile: 63, oilStain: 84, cable: 76, scrap: 67, // B9 (T2 Teil 4b)
    shards: 59, voidCrack: 88, relic: 59, // B10
  });
  // Ein Setzstück in lokalen Koordinaten (Mitte 0,0, gedreht/skaliert vom Aufrufer).
  // Regel T2 Teil 4a (Test obstacles): Flächen in vibe.props-Farben (dunkler als jede Hindernis-Oberseite), kleine Glanzpunkte
  // in C.glint (≤ 15 % der Fläche, nie heller als Warnungen, nie 0–30°); kein Schlagschatten, keine Höhe, keine kräftige Kontur.
  function propShape(g, kind, C, rnd, P) {
    const fill = (c) => { g.fillStyle = c; g.fill(); };
    const line = (c, wdt) => { g.lineWidth = wdt; g.strokeStyle = c; g.stroke(); };
    const blob = (r, x, y, j) => { polyPath(g, blobPoints(rnd, r, 6, j || 0.3), x, y); };
    switch (kind) {
      case 'anvil': {
        g.beginPath(); g.roundRect(-20, -12, 40, 26, 3); fill(C.wood); // Holzklotz (4a: nicht dunkel, sonst wirkt er wie Kontur)
        g.beginPath();
        g.moveTo(-26, -10); g.lineTo(14, -10); g.quadraticCurveTo(30, -8, 32, 0); g.quadraticCurveTo(22, 2, 14, 4);
        g.lineTo(10, 12); g.lineTo(-16, 12); g.lineTo(-22, 4); g.closePath();
        fill(C.metal);
        { line(rgba(C.dark, 0.25), 1); g.fillStyle = C.lit; g.fillRect(-22, -9, 34, 3); }
        break;
      }
      case 'chains': {
        g.lineCap = 'round';
        for (let j = 0; j < 2; j++) {
          let x = -26, y = -7 + j * 13;
          for (let i = 0; i < 7; i++) {
            const open = j === 0 && i === 6; // gesprengtes Glied
            g.beginPath();
            g.ellipse(x, y, 5.2, 3.2, (i % 2 ? 0.2 : 1.4) + j * 0.3, 0, open ? TAU * 0.7 : TAU);
            line(C.metal, 2.4);
            { g.beginPath(); g.ellipse(x - 0.6, y - 0.6, 4.6, 2.6, (i % 2 ? 0.2 : 1.4) + j * 0.3, 3.6, 5.4); line(C.lit, 0.9); }
            x += 7.6;
            y += Math.sin(i * 0.9 + j) * 3.2;
          }
        }
        g.beginPath(); g.arc(-31, -1, 6.5, 0, TAU); line(C.metal, 3); // schwerer Ring
        break;
      }
      case 'tongs': {
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(-24, -4); g.lineTo(8, 0); g.moveTo(-24, 4); g.lineTo(8, 0); line(C.metal, 3);
        g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(16, -7, 23, -3); g.moveTo(8, 0); g.quadraticCurveTo(16, 7, 23, 3); line(C.metal, 3.6);
        { g.beginPath(); g.moveTo(-22, -4.6); g.lineTo(6, -1.2); line(C.lit, 1); }
        g.beginPath(); g.arc(8, 0, 2.6, 0, TAU); fill(C.dark);
        break;
      }
      case 'hammer': {
        g.beginPath(); g.roundRect(-20, -2.5, 30, 5, 2); fill(C.wood);
        g.beginPath(); g.roundRect(8, -8, 12, 16, 2); fill(C.metal);
        { g.fillStyle = C.lit; g.fillRect(9, -7, 10, 3); }
        break;
      }
      case 'slag': {
        for (let i = 0; i < 6; i++) {
          const a = rnd() * TAU, d = rnd() * 16;
          const x = Math.cos(a) * d, y = Math.sin(a) * d, r = 7 + rnd() * 9;
          blob(r, x, y, 0.35);
          fill(C.slag);
          {
            line(rgba(C.dark, 0.25), 1);
            g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.1); g.lineTo(x + r * 0.1, y + r * 0.2); g.lineTo(x + r * 0.45, y - r * 0.15);
            line(rgba(P.vein, 0.4), 1.3); // matte Glutadern (Magenta, gedeckelt)
          }
        }
        break;
      }
      case 'blade': {
        g.beginPath(); g.roundRect(-28, -2, 9, 4, 1.5); fill(C.wood); // Griff
        g.beginPath(); g.roundRect(-20, -7, 4, 14, 1); fill(C.dark); // Parierstange
        g.beginPath(); g.moveTo(-16, -3); g.lineTo(6, -3); g.lineTo(9, -1); g.lineTo(7, 1); g.lineTo(10, 3); g.lineTo(-16, 3); g.closePath();
        fill(C.metal);
        { g.beginPath(); g.moveTo(-16, -2.6); g.lineTo(6, -2.6); line(C.lit, 1); }
        g.beginPath(); g.moveTo(16, 4); g.lineTo(29, 7); g.lineTo(17, 10); g.closePath(); fill(C.metal); // abgebrochene Spitze
        break;
      }
      case 'ashTrail': { // Aschespur (flach, ohne Schatten), läuft nach +x aus
        for (let i = 0; i < 10; i++) {
          const u = i / 9, x = -52 + u * 104, y = (rnd() - 0.5) * 14, r = 16 - u * 8 + rnd() * 5;
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, rgba(C.ash, 0.5 * (1 - u * 0.6)));
          gr.addColorStop(1, rgba(C.ash, 0));
          g.fillStyle = gr;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        for (let i = 0; i < 9; i++) { g.fillStyle = P.coal2; g.beginPath(); g.arc(-50 + rnd() * 90, (rnd() - 0.5) * 16, 1 + rnd() * 1.8, 0, TAU); g.fill(); }
        break;
      }
      case 'tippedBrazier': { // umgestürztes Becken, Kohle nach +x verstreut
        {
          const gr = g.createRadialGradient(28, 0, 0, 28, 0, 30);
          gr.addColorStop(0, rgba(C.ash, 0.45));
          gr.addColorStop(1, rgba(C.ash, 0));
          g.fillStyle = gr;
          g.fillRect(-2, -30, 60, 60);
        }
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(-14, -8); g.lineTo(-34, -18); g.moveTo(-16, 6); g.lineTo(-36, 13); g.moveTo(-20, 0); g.lineTo(-38, -2); line(C.dark, 3.2);
        g.beginPath(); g.ellipse(-6, 0, 20, 17, 0, 0, TAU); fill(C.metal);
        {
          g.beginPath(); g.ellipse(-8, -3, 15, 11, 0, Math.PI * 1.05, Math.PI * 1.7); line(C.lit, 1.4);
          g.beginPath(); g.ellipse(10, 0, 7, 15.5, 0, 0, TAU); fill(C.dark); // Öffnung
          for (let i = 0; i < 14; i++) {
            const x = 14 + rnd() * 34, y = (rnd() - 0.5) * (8 + x * 0.7);
            blob(2 + rnd() * 3, x, y, 0.35);
            g.fillStyle = i % 5 ? P.coal2 : P.coal;
            g.fill();
            if (i % 4 === 0) line(rgba(P.vein, 0.35), 1);
          }
        }
        break;
      }
      case 'coalPile': {
        for (let i = 0; i < 16; i++) {
          const a = rnd() * TAU, d = Math.sqrt(rnd()) * 20;
          blob(3 + rnd() * 4, Math.cos(a) * d, Math.sin(a) * d * 0.8, 0.35);
          fill(i % 3 ? P.coal2 : P.coal);
          if (i % 5 === 0) line(rgba(P.vein, 0.35), 1);
        }
        break;
      }
      case 'ingots': {
        const bar = (x, y) => {
          g.beginPath(); g.moveTo(x - 11, y - 4.5); g.lineTo(x + 11, y - 4.5); g.lineTo(x + 13, y + 4.5); g.lineTo(x - 13, y + 4.5); g.closePath();
          fill(C.metal);
          { line(rgba(C.dark, 0.25), 1); g.fillStyle = C.lit; g.fillRect(x - 10, y - 4, 20, 2.4); }
        };
        bar(-6, 6); bar(10, 7); bar(2, -4);
        break;
      }
      case 'bucket': {
        g.beginPath(); g.arc(0, 0, 13, 0, TAU); fill(C.metal);
        {
          g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.fillStyle = C.dark; g.fill(); // Löschwasser
          g.beginPath(); g.arc(-2, -2, 6, 3.6, 4.8); line(rgba('#9aa0b0', 0.25), 1.2);
          g.beginPath(); g.arc(0, 0, 12.5, 3.5, 5.2); line(C.lit, 1.2);
          g.beginPath(); g.arc(0, 0, 16, 0.3, Math.PI - 0.3); line(C.dark, 1.5); // Henkel
        }
        break;
      }
      // ---- B2 Wasser ----
      case 'net': { // Fischernetz, flach: verzogenes Gitter, eine Ecke zerrissen, zwei Korkschwimmer
        const q = [[-32, -18], [27, -23], [34, 17], [-25, 23]];
        const at = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        g.lineCap = 'round';
        for (let i = 0; i <= 6; i++) {
          const u = i / 6;
          for (let dir = 0; dir < 2; dir++) {
            const p = dir ? at(q[0], q[1], u) : at(q[0], q[3], u), e = dir ? at(q[3], q[2], u) : at(q[1], q[2], u);
            const cut = dir === 0 && i >= 4 ? 0.55 : 1; // zerrissen: Fäden enden früh
            const m = at(p, e, 0.5);
            g.beginPath();
            g.moveTo(p[0], p[1]);
            g.quadraticCurveTo(m[0] + (rnd() - 0.5) * 6, m[1] + (rnd() - 0.5) * 6, p[0] + (e[0] - p[0]) * cut, p[1] + (e[1] - p[1]) * cut);
            line(C.metal, 1.1);
          }
        }
        for (const c of [q[0], q[2]]) { g.beginPath(); g.arc(c[0], c[1], 4.2, 0, TAU); fill(C.wood); line(rgba(C.dark, 0.25), 1); }
        break;
      }
      case 'shells': { // Muscheln: drei bis vier Fächer mit Rippen
        const n = 3 + Math.floor(rnd() * 2);
        for (let i = 0; i < n; i++) {
          const a = rnd() * TAU, d = 4 + rnd() * 12, s = 6 + rnd() * 4;
          g.save();
          g.translate(Math.cos(a) * d, Math.sin(a) * d);
          g.rotate(rnd() * TAU);
          g.beginPath(); g.moveTo(0, s * 0.45); g.arc(0, s * 0.45, s, Math.PI + 0.4, TAU - 0.4); g.closePath();
          fill(C.shell || C.lit);
          {
            for (let j = 1; j < 5; j++) {
              const aa = Math.PI + 0.4 + (j * (Math.PI - 0.8)) / 5;
              g.beginPath(); g.moveTo(0, s * 0.45); g.lineTo(Math.cos(aa) * s * 0.95, s * 0.45 + Math.sin(aa) * s * 0.95); line(rgba(C.dark, 0.25), 1);
            }
          }
          g.beginPath(); g.arc(0, s * 0.45, s * 0.7, Math.PI + 0.9, Math.PI + 1.5); line(C.glint, 0.9); // Perlmuttschimmer
          g.restore();
        }
        break;
      }
      case 'barrel': { // zerbrochenes Fass: Daubenring mit Lücke, dunkles Inneres, Reifen, ein Brett daneben
        g.beginPath(); g.arc(0, 0, 15, 0, TAU); fill(C.dark);
        g.lineCap = 'butt';
        for (let j = 0; j < 12; j++) {
          if (j >= 2 && j <= 4) continue; // fehlende Dauben
          g.beginPath(); g.arc(0, 0, 13, (j * TAU) / 12 + 0.04, ((j + 1) * TAU) / 12 - 0.04); line(C.wood, 5);
        }
        { g.beginPath(); g.arc(0, 0, 15.5, 5 * TAU / 12, TAU * 1.15); line(C.metal, 1.6); }
        g.save(); g.translate(26, 6); g.rotate(0.5);
        g.beginPath(); g.roundRect(-11, -3, 22, 6, 1.5); fill(C.wood);
        line(rgba(C.dark, 0.25), 1);
        g.restore();
        break;
      }
      case 'algae': { // angespülte Algen, flach: geschwungene Bänder
        g.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + rnd() * 0.5, len = 18 + rnd() * 14;
          let x = (rnd() - 0.5) * 8, y = (rnd() - 0.5) * 8;
          g.beginPath(); g.moveTo(x, y);
          for (let k = 1; k <= 4; k++) {
            const u = k / 4, wob = Math.sin(u * 5 + i) * 4;
            x = Math.cos(a) * len * u - Math.sin(a) * wob; y = Math.sin(a) * len * u + Math.cos(a) * wob;
            g.lineTo(x, y);
          }
          line(C.accent, 3.4 - (i % 2));
          line(rgba(C.lit, 0.25), 0.8);
        }
        break;
      }
      // ---- B3 Erde ----
      case 'rootTangle': { // Wurzelgeflecht: drei, vier verschlungene Stränge, dick → dünn
        g.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a = i * 1.6 + rnd() * 0.6, len = 24 + rnd() * 14;
          for (let seg = 0; seg < 3; seg++) {
            g.beginPath();
            for (let k = 0; k <= 4; k++) {
              const u = (seg + k / 4) / 3, wob = Math.sin(u * 7 + i * 2) * 5;
              const x = Math.cos(a) * (u * 2 - 1) * len - Math.sin(a) * wob, y = Math.sin(a) * (u * 2 - 1) * len + Math.cos(a) * wob;
              if (k) g.lineTo(x, y); else g.moveTo(x, y);
            }
            line(C.root || C.wood, 5.5 - seg * 1.6);
          }
        }
        for (let i = 0; i < 3; i++) { g.beginPath(); g.arc((rnd() - 0.5) * 20, (rnd() - 0.5) * 20, 2.4, 0, TAU); fill(C.dark); }
        break;
      }
      case 'mushrooms': { // Pilzgruppe: drei Hüte mit hellen Punkten
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * 9 + (rnd() - 0.5) * 5, y = (rnd() - 0.5) * 10, r = 4 + rnd() * 4.5;
          g.beginPath(); g.arc(x, y, r, 0, TAU); fill(C.cap || C.lit);
          {
            line(rgba(C.dark, 0.25), 1);
            for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (rnd() - 0.5) * r, y + (rnd() - 0.5) * r, 0.9, 0, TAU); g.fillStyle = rgba(C.lit, 0.55); g.fill(); }
          }
        }
        break;
      }
      case 'pickaxe': { // Spitzhacke: Stiel, gebogener Kopf mit Lichtkante
        g.beginPath(); g.roundRect(-26, -2, 36, 4, 2); fill(C.wood);
        g.beginPath(); g.moveTo(6, -16); g.quadraticCurveTo(15, 0, 6, 16); g.lineTo(10, 16); g.quadraticCurveTo(20, 0, 10, -16); g.closePath();
        fill(C.metal);
        { g.beginPath(); g.moveTo(7, -14); g.quadraticCurveTo(14.5, 0, 7, 14); line(C.lit, 1); }
        for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-23 + i * 4, -2.2); g.lineTo(-21.5 + i * 4, 2.2); line(C.glint, 1); } // Griffwicklung (3c-Kann-Punkt)
        break;
      }
      case 'cart': { // umgekippte Lore: Kasten mit offener Seite (+x), vier Räder, verschüttete Erde
        for (let i = 0; i < 10; i++) { const x = 18 + rnd() * 22, y = (rnd() - 0.5) * (10 + (x - 18)); blob(2.5 + rnd() * 3.5, x, y, 0.35); g.fillStyle = i % 3 ? C.ash : C.slag; g.fill(); }
        g.beginPath(); g.roundRect(-24, -14, 36, 28, 3); fill(C.metal);
        {
          line(rgba(C.dark, 0.25), 1);
          g.beginPath(); g.roundRect(7, -12, 7, 24, 2); g.fillStyle = C.dark; g.fill();
          g.beginPath(); g.moveTo(-23, -13); g.lineTo(11, -13); line(C.lit, 1);
          g.beginPath(); g.roundRect(-24, -14, 36, 28, 3); line(rgba(C.wood, 0.9), 1.4); // Rostkante
        }
        for (const [x, y] of [[-18, -16], [4, -16], [-18, 16], [4, 16]]) { g.beginPath(); g.arc(x, y, 3.6, 0, TAU); fill(C.dark); }
        break;
      }
      // ---- B4 Blitz ----
      case 'wireCoil': { // Kupferdraht-Rolle (Patina): Wickelringe, Loch, loses Ende
        g.beginPath(); g.arc(0, 0, 15, 0, TAU); fill(C.dark);
        for (const r of [14, 11.5, 9]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); line(C.accent, 2.2); }
        g.beginPath(); g.arc(0, 0, 4, 0, TAU); fill(C.dark);
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(14, 2); g.bezierCurveTo(24, 10, 30, -8, 37, 4); line(C.accent, 1.6);
        { g.beginPath(); g.arc(0, 0, 14, 3.6, 4.8); line(C.glint, 1.2); }
        break;
      }
      case 'burntCoil': { // durchgebrannte Spule: kleiner Zylinder, Wicklung angeschmolzen, Splitter
        { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 24); gr.addColorStop(0, rgba(C.ash, 0.6)); gr.addColorStop(1, rgba(C.ash, 0)); g.fillStyle = gr; g.fillRect(-24, -24, 48, 48); }
        g.beginPath(); g.arc(0, 0, 12, 0, TAU); fill(C.metal);
        {
          for (const r of [10, 7.5]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); line(C.dark, 1.4); }
          blob(6, 5, -4, 0.45); g.fillStyle = C.slag; g.fill();
          for (let i = 0; i < 4; i++) { const a = rnd() * TAU; g.fillStyle = C.glint; g.fillRect(Math.cos(a) * 17, Math.sin(a) * 17, 2, 2); }
        }
        break;
      }
      case 'scorch': { // Brandspur, flach: Rußfleck mit verzweigten Rissen (Lichtenberg), keine Kontur
        for (let i = 0; i < 5; i++) {
          const x = (rnd() - 0.5) * 22, y = (rnd() - 0.5) * 16, r = 14 + rnd() * 12;
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, rgba(C.slag, 0.7)); gr.addColorStop(1, rgba(C.slag, 0));
          g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        g.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          let a = (i * TAU) / 4 + rnd() * 0.8, x = 0, y = 0;
          g.beginPath(); g.moveTo(0, 0);
          for (let k = 0; k < 5; k++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * 8; y += Math.sin(a) * 8; g.lineTo(x, y); }
          line(rgba(C.ash, 0.85), 1.3);
        }
        break;
      }
      // ---- B5 Schatten ----
      case 'candles': { // Kerzenreste: Wachsfleck, drei Stümpfe, ein kalter Lichtpunkt (3c: 30 % größer, damit im Dunkeln lesbar)
        { blob(18, 0, 2, 0.35); g.fillStyle = rgba(C.ash, 0.55); g.fill(); }
        for (const [x, y, r] of [[-8, -3, 5.5], [6.5, -5, 4.2], [1, 8, 4.7]]) {
          g.beginPath(); g.arc(x, y, r, 0, TAU); fill(C.wax || C.lit);
          { line(rgba(C.dark, 0.25), 1); g.fillStyle = C.dark; g.fillRect(x - 0.6, y - 0.6, 1.2, 1.2); }
        }
        { g.beginPath(); g.arc(-8, -3, 1.8, 0, TAU); g.fillStyle = C.flame || C.glint; g.fill(); }
        break;
      }
      case 'cobweb': { // Spinnweben, flach: Viertelnetz von einer Ecke aus (Ecke bei −x/−y), vier Bögen
        const o = -24, R = 52;
        g.strokeStyle = rgba(C.lit, 0.7);
        g.lineWidth = 1;
        const ray = [];
        for (let i = 0; i <= 5; i++) ray.push((i / 5) * (Math.PI / 2) + (rnd() - 0.5) * 0.12);
        for (const a of ray) { g.beginPath(); g.moveTo(o, o); g.lineTo(o + Math.cos(a) * R, o + Math.sin(a) * R); g.stroke(); }
        for (let k = 1; k <= 4; k++) {
          const rr = (k / 4.4) * R;
          g.beginPath();
          ray.forEach((a, i) => { const x = o + Math.cos(a) * rr, y = o + Math.sin(a) * rr; if (i) { const b = (a + ray[i - 1]) / 2; g.quadraticCurveTo(o + Math.cos(b) * rr * 0.9, o + Math.sin(b) * rr * 0.9, x, y); } else g.moveTo(x, y); });
          g.stroke();
        }
        break;
      }
      case 'brokenLantern': { // zerbrochene Laterne: Käfig gekippt, ein Stab fehlt, Glassplitter, kein Leuchten
        g.save(); g.rotate(0.35);
        g.beginPath(); g.rect(-9, -9, 18, 18); fill(C.dark);
        {
          g.beginPath(); g.moveTo(-9, 9); g.lineTo(-9, -9); g.lineTo(9, -9); g.lineTo(9, 3); line(C.metal, 2);
          g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 9); line(C.metal, 1.2);
          g.beginPath(); g.arc(0, -12, 5, Math.PI, TAU); line(C.metal, 1.4); // Bügel
        }
        g.restore();
        for (let i = 0; i < 4; i++) { const x = 12 + rnd() * 12, y = (rnd() - 0.5) * 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3 + rnd() * 3, y + 1); g.lineTo(x + 1, y + 3 + rnd() * 2); g.closePath(); g.fillStyle = rgba(C.lit, 0.6); g.fill(); }
        break;
      }
      // ---- B6 Eis (T2 Teil 4a) ----
      case 'iceShards': { // Eiszapfen-Bruch: fünf, sechs spitze Splitter, je eine helle Bruchkante (Glanz)
        for (let i = 0; i < 6; i++) {
          const a = rnd() * TAU, d = 4 + rnd() * 16, len = 9 + rnd() * 12, wd = 2.5 + rnd() * 2.5;
          g.save();
          g.translate(Math.cos(a) * d, Math.sin(a) * d);
          g.rotate(rnd() * TAU);
          g.beginPath(); g.moveTo(-len * 0.5, -wd); g.lineTo(len * 0.5, 0); g.lineTo(-len * 0.5, wd); g.closePath();
          fill(i % 2 ? C.ice : C.lit);
          if (i < 3) { g.beginPath(); g.moveTo(-len * 0.45, -wd * 0.7); g.lineTo(len * 0.3, -0.4); line(C.glint, 0.9); }
          g.restore();
        }
        break;
      }
      case 'frozenWeapon': { // gefrorenes Schwert in einer Eisplatte: Platte, Klinge darin, Griff schaut heraus
        blob(19, -4, 0, 0.25); fill(rgba(C.ice, 0.85));
        g.beginPath(); g.moveTo(-20, -2.5); g.lineTo(8, -2.5); g.lineTo(12, 0); g.lineTo(8, 2.5); g.lineTo(-20, 2.5); g.closePath(); fill(C.metal);
        g.beginPath(); g.roundRect(8, -8, 3.5, 16, 1); fill(C.dark); // Parierstange
        g.beginPath(); g.roundRect(11.5, -2, 12, 4, 1.5); fill(C.wood); // Griff
        g.beginPath(); g.moveTo(-18, -1.6); g.lineTo(6, -1.6); line(C.glint, 0.8); // Glanz auf der Klinge
        for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-16 + i * 7, -12 + rnd() * 4); g.lineTo(-12 + i * 7, 10 - rnd() * 4); line(rgba(C.lit, 0.35), 0.8); } // Risse im Eis
        break;
      }
      case 'snowDrift': { // Schneewehe, flach: weiche Wellen in einer Richtung (+x = windabgewandt)
        for (let i = 0; i < 7; i++) {
          const x = -34 + i * 10 + (rnd() - 0.5) * 6, y = (rnd() - 0.5) * 18, r = 15 - Math.abs(i - 3) * 2 + rnd() * 4;
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, rgba(C.snow, 0.75));
          gr.addColorStop(1, rgba(C.snow, 0));
          g.fillStyle = gr;
          g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(-8 + i * 12, -4 + i * 3, 14, 4, 0.2, Math.PI * 1.1, Math.PI * 1.9); line(rgba(C.lit, 0.5), 1); }
        for (let i = 0; i < 4; i++) { g.fillStyle = C.glint; g.fillRect(-30 + rnd() * 60, -10 + rnd() * 20, 1, 1); } // Reif
        break;
      }
      // ---- B7 Gift ----
      case 'fungus': { // Pilzbüschel: vier, fünf Hüte im Kreis, Lamellen dunkel, ein heller Sporenpunkt je Hut
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + rnd() * 0.5, d = i ? 7 + rnd() * 6 : 0, r = i ? 4 + rnd() * 3 : 7;
          const x = Math.cos(a) * d, y = Math.sin(a) * d;
          g.beginPath(); g.arc(x, y, r, 0, TAU); fill(C.cap);
          g.beginPath(); g.arc(x, y, r * 0.45, 0, TAU); fill(C.dark);
          g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, Math.max(0.8, r * 0.18), 0, TAU); fill(C.glint);
        }
        break;
      }
      case 'tippedBarrel': { // umgekipptes Fass: liegender Zylinder (Längsseite), Reifen, ausgelaufene Lache nach +x
        { const gr = g.createRadialGradient(22, 4, 0, 22, 4, 18); gr.addColorStop(0, rgba(C.goo, 0.75)); gr.addColorStop(1, rgba(C.goo, 0)); g.fillStyle = gr; g.fillRect(4, -14, 36, 36); }
        g.beginPath(); g.roundRect(-26, -11, 36, 22, 5); fill(C.wood);
        for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-24, -7 + i * 4.6); g.lineTo(8, -7 + i * 4.6); line(rgba(C.dark, 0.5), 0.8); } // Dauben
        for (const x of [-18, 0]) { g.beginPath(); g.moveTo(x, -11); g.lineTo(x, 11); line(C.metal, 2.4); }
        g.beginPath(); g.ellipse(10, 0, 4.5, 11, 0, 0, TAU); fill(C.dark); // offener Boden
        g.beginPath(); g.moveTo(-17, -10); g.lineTo(-17, -4); line(C.glint, 1); // Glanz am Reifen
        break;
      }
      case 'bones': { // Knochen: zwei, drei lange Knochen mit Gelenkenden, ein Schädel-Rund
        const bone = (x, y, a, len) => {
          g.save(); g.translate(x, y); g.rotate(a);
          g.beginPath(); g.roundRect(-len / 2, -1.6, len, 3.2, 1.5); fill(C.bone);
          for (const ex of [-len / 2, len / 2]) for (const ey of [-1.8, 1.8]) { g.beginPath(); g.arc(ex, ey, 2.2, 0, TAU); fill(C.bone); }
          g.restore();
        };
        bone(-6, -5, 0.4 + rnd() * 0.3, 24);
        bone(4, 6, -0.5 + rnd() * 0.3, 20);
        bone(10, -8, 1.6, 14);
        g.beginPath(); g.arc(-14, 9, 6.5, 0, TAU); fill(C.bone); // Schädel
        g.beginPath(); g.arc(-16, 8, 1.6, 0, TAU); g.arc(-12, 8, 1.6, 0, TAU); fill(C.dark);
        g.beginPath(); g.arc(-15, 6.5, 2.5, 3.4, 4.6); line(C.glint, 0.8);
        break;
      }
      case 'pipeBits': { // Rohrstücke: zwei kurze Rohre mit Flansch, ein Bogen, Schrauben
        const pipe = (x, y, a, len) => {
          g.save(); g.translate(x, y); g.rotate(a);
          g.beginPath(); g.roundRect(-len / 2, -4.5, len, 9, 2); fill(C.metal);
          g.beginPath(); g.roundRect(len / 2 - 3, -6.5, 4, 13, 1); fill(C.dark); // Flansch
          g.beginPath(); g.moveTo(-len / 2 + 2, -3); g.lineTo(len / 2 - 4, -3); line(C.glint, 0.9);
          g.restore();
        };
        pipe(-8, -7, 0.2, 30);
        pipe(6, 9, -0.6, 22);
        g.beginPath(); g.arc(18, -10, 7, Math.PI * 0.5, Math.PI * 1.5); line(C.metal, 4.5); // Bogen
        for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-24 + rnd() * 48, -14 + rnd() * 28, 1.4, 0, TAU); fill(C.dark); }
        break;
      }
      // ---- B8 Licht ----
      case 'feathers': { // Federn: vier, fünf Federn mit Kiel, silberblau; Kiel als feiner Glanz
        for (let i = 0; i < 5; i++) {
          g.save();
          g.translate((rnd() - 0.5) * 26, (rnd() - 0.5) * 22);
          g.rotate(rnd() * TAU);
          const len = 10 + rnd() * 6;
          g.beginPath(); g.ellipse(0, 0, len, 3.2, 0, 0, TAU); fill(i % 2 ? C.lit : C.feather);
          g.beginPath(); g.moveTo(-len * 0.8, 0); g.lineTo(len * 0.6, 0); line(C.glint, 0.5);
          g.restore();
        }
        break;
      }
      case 'candleStand': { // umgestürzter Kerzenständer: langer Schaft, Fuß (Dreibein), Teller mit Kerze, Wachsspur
        { const gr = g.createRadialGradient(26, 2, 0, 26, 2, 12); gr.addColorStop(0, rgba(C.wax, 0.7)); gr.addColorStop(1, rgba(C.wax, 0)); g.fillStyle = gr; g.fillRect(14, -10, 24, 24); }
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(-26, 0); g.lineTo(18, 0); line(C.metal, 3.2); // Schaft
        g.beginPath(); g.moveTo(-26, 0); g.lineTo(-33, -8); g.moveTo(-26, 0); g.lineTo(-34, 6); g.moveTo(-26, 0); g.lineTo(-30, 9); line(C.metal, 2.4);
        g.beginPath(); g.ellipse(18, 0, 3, 8, 0, 0, TAU); fill(C.metal); // Teller
        g.beginPath(); g.roundRect(20, -2.5, 9, 5, 1.5); fill(C.wax); // Kerze
        g.beginPath(); g.moveTo(-24, -1.2); g.lineTo(16, -1.2); line(C.glint, 0.8); // Glanz (Goldlinie, dünn)
        break;
      }
      case 'prayerRug': { // Gebetsteppich, flach: Rechteck mit Bordüre (dünne Goldlinie), Fransen, eine Ecke umgeschlagen
        g.beginPath(); g.moveTo(-30, -18); g.lineTo(30, -18); g.lineTo(30, 10); g.lineTo(22, 18); g.lineTo(-30, 18); g.closePath(); fill(C.cloth);
        g.beginPath(); g.moveTo(30, 10); g.lineTo(22, 18); g.lineTo(21, 9); g.closePath(); fill(C.dark); // umgeschlagene Ecke
        g.beginPath(); g.rect(-25, -13, 50, 26); line(C.glint, 0.7); // Bordüre
        g.beginPath(); g.moveTo(0, -9); g.lineTo(7, 0); g.lineTo(0, 9); g.lineTo(-7, 0); g.closePath(); line(rgba(C.lit, 0.7), 1); // Raute
        for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-32, -16 + i * 4); g.lineTo(-36, -16 + i * 4); line(C.cloth, 0.8); } // Fransen
        break;
      }
      case 'mosaicShards': { // Mosaik-Bruch: herausgebrochene Steinchen, zwei, drei noch im Verband; eines mit Goldkante
        for (let i = 0; i < 12; i++) {
          const a = rnd() * TAU, d = Math.sqrt(rnd()) * 22, sz = 3 + rnd() * 3.5;
          g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(rnd() * 1.5);
          g.beginPath(); g.rect(-sz / 2, -sz / 2, sz, sz); fill(i % 3 ? C.tile : C.lit);
          g.restore();
        }
        g.beginPath(); g.rect(-6, -6, 12, 12); line(rgba(C.dark, 0.6), 1.2); // Loch im Mosaik
        g.beginPath(); g.moveTo(8, -3); g.lineTo(13, -3); line(C.glint, 0.8);
        break;
      }
      // ---- B9 Maschinen ----
      case 'gearPile': { // Zahnradhaufen: drei flache Zahnräder (Stahl, eines Messing), Achslöcher; Glanz am Zahnrand
        const gear = (x, y, r, col) => {
          g.beginPath();
          for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, q = i % 2 ? r : r * 1.22; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
          g.closePath(); fill(col);
          g.beginPath(); g.arc(x, y, r * 0.3, 0, TAU); fill(C.dark);
        };
        gear(-9, -4, 13, C.metal);
        gear(12, 8, 9, C.brass);
        gear(10, -12, 7, C.lit);
        g.beginPath(); g.arc(-9, -4, 12, 3.6, 4.6); line(C.glint, 0.8);
        break;
      }
      case 'oilStain': { // Öllache, flach: dunkler Fleck mit zwei Ausläufern, matter Schimmer (kein Rand)
        blob(26, 0, 0, 0.35); fill(rgba(C.oil, 0.85));
        blob(10, 28, 8, 0.4); fill(rgba(C.oil, 0.7));
        blob(7, -26, -10, 0.4); fill(rgba(C.oil, 0.6));
        g.beginPath(); g.arc(-4, -4, 12, 3.4, 4.4); line(rgba(C.lit, 0.55), 1);
        break;
      }
      case 'cable': { // Kabelstrang: zwei geschwungene Kabel mit Stecker und Messingring
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(-34, 6); g.bezierCurveTo(-12, -22, 6, 22, 30, -4); line(C.cable, 5);
        g.beginPath(); g.moveTo(-30, 14); g.bezierCurveTo(-8, -6, 10, 26, 28, 8); line(C.dark, 3.5);
        g.beginPath(); g.roundRect(26, -9, 10, 10, 2); fill(C.metal); // Stecker
        g.beginPath(); g.arc(-34, 6, 4, 0, TAU); fill(C.brass);
        g.beginPath(); g.moveTo(27, -8); g.lineTo(34, -8); line(C.glint, 0.8);
        break;
      }
      case 'scrap': { // Blechschrott: zwei verbogene Platten mit Nieten, ein Winkel
        g.beginPath(); g.moveTo(-28, -12); g.lineTo(4, -18); g.lineTo(10, 2); g.lineTo(-22, 10); g.closePath(); fill(C.metal);
        g.beginPath(); g.moveTo(0, 6); g.lineTo(26, 0); g.lineTo(30, 18); g.lineTo(6, 20); g.closePath(); fill(C.lit);
        g.beginPath(); g.moveTo(-6, -24); g.lineTo(14, -22); g.lineTo(14, -16); line(C.dark, 3);
        for (const [x, y] of [[-20, -8], [-4, -12], [8, 12], [22, 6]]) { g.beginPath(); g.arc(x, y, 1.6, 0, TAU); fill(C.dark); }
        g.beginPath(); g.moveTo(-26, -12); g.lineTo(2, -17); line(C.glint, 0.8);
        break;
      }
      // ---- B10 Chaos ----
      case 'shards': { // Splitter: spitze Scherben, Kobalt und Rose gedämpft, Glanzkante
        for (let i = 0; i < 6; i++) {
          g.save(); g.translate((rnd() - 0.5) * 34, (rnd() - 0.5) * 26); g.rotate(rnd() * TAU);
          const l = 8 + rnd() * 8;
          g.beginPath(); g.moveTo(-l, 0); g.lineTo(l * 0.4, -4); g.lineTo(l, 1); g.lineTo(0, 4); g.closePath();
          fill(i % 3 === 0 ? C.cobalt : i % 3 === 1 ? C.rose : C.metal);
          g.beginPath(); g.moveTo(-l * 0.8, -0.5); g.lineTo(l * 0.3, -3); line(C.glint, 0.6);
          g.restore();
        }
        break;
      }
      case 'voidCrack': { // Riss im Boden, flach: gezackter dunkler Spalt mit kaltem Kern
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(-40, 0);
        for (let i = 1; i <= 8; i++) g.lineTo(-40 + i * 10, (rnd() - 0.5) * 12);
        line(C.dark, 6);
        g.beginPath(); g.moveTo(-34, 0); g.lineTo(-10, -3); g.lineTo(12, 2); g.lineTo(32, -1); line(rgba(C.cobalt, 0.8), 1.6);
        g.beginPath(); g.moveTo(-8, 0); g.lineTo(-12, 12); g.moveTo(14, 0); g.lineTo(20, -12); line(C.dark, 2.5); // Seitenrisse
        break;
      }
      case 'relic': { // Bruchstück eines anderen Bereichs: halbe Platte mit Fuge und Runenrest (Rose), Bruchkante
        g.beginPath(); g.moveTo(-24, -18); g.lineTo(20, -18); g.lineTo(26, -2); g.lineTo(12, 6); g.lineTo(18, 18); g.lineTo(-24, 18); g.closePath(); fill(C.wood);
        g.beginPath(); g.moveTo(-24, 0); g.lineTo(14, 0); line(C.dark, 2); // Fuge
        g.beginPath(); g.arc(-6, -9, 6, 0.3, 4.2); line(rgba(C.rose, 0.9), 1.6); // Runenrest
        g.beginPath(); g.moveTo(-22, -16); g.lineTo(18, -16); line(C.glint, 0.7);
        break;
      }
      default:
        break;
    }
  }

  // Lava-Fließstreifen: nahtlos kachelbares Bild (256²), Streifen entlang x; live als Muster unter der Kruste verschoben
  function flowTexture(L, rnd) {
    const S = 256;
    const c = canvas(S, S);
    const g = c.getContext('2d');
    const V = L.lava;
    for (let k = 0; k < 30; k++) { // dunkle Krustenfäden (treibende Schlacke) und helle Nähte
      const x = rnd() * S, y = rnd() * S, len = 50 + rnd() * 130, th = 1.5 + rnd() * 3;
      const dark = k % 3 !== 0;
      for (const ox of [0, -S]) for (const oy of [0, -S, S]) { // Kopien über die Kanten (nahtlos)
        const gr = g.createLinearGradient(x + ox, 0, x + ox + len, 0);
        const col = dark ? V.crustColor : V.core;
        gr.addColorStop(0, rgba(col, 0)); // scharfe Bänder: kurzer Ein-/Auslauf, breite Mitte
        gr.addColorStop(0.15, rgba(col, dark ? 0.9 : 0.75));
        gr.addColorStop(0.85, rgba(col, dark ? 0.9 : 0.75));
        gr.addColorStop(1, rgba(col, 0));
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(x + ox + len / 2, y + oy, len / 2, th / 2, 0, 0, TAU);
        g.fill();
      }
    }
    return c;
  }
  function spriteFor(o, zone, zoneId, seed) {
    const P = zone.palette;
    const L = zone.look;
    const O = L.ob;
    const rune = RUNES[zoneId];
    if (o.baked) return null; // fester Randring (B10): ins gebackene Bild gemalt (paintBakedChasms), kein eigenes Bild
    if (o.kind === 'lava' || o.kind === 'water' || o.kind === 'chasm') return trenchSprites(o, L, seed);
    const ext = o.shape === 'rect' ? Math.max(o.w, o.h) : o.shape === 'poly' ? polyExtent(o.pts) * 2 : o.r * 2;
    const w = (o.shape === 'rect' ? o.w : ext) + PAD * 2;
    const h = (o.shape === 'rect' ? o.h : ext) + PAD * 2;
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const cx = w / 2;
    const cy = h / 2;
    const rnd = rng(seed);
    g.lineJoin = 'round';
    const V = L.vibe;
    let hot = null;
    switch (o.kind) {
      case 'brazier': {
        const r = o.r;
        if (V) { hot = vibeBrazier(g, w, h, cx, cy, r, rnd, L, P); break; }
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
        outlineRing(g, cx, cy, r, O);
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
        if (V) { vibePillar(g, cx, cy, r, rnd, L); break; }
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
        outlineRing(g, cx, cy, r, O);
        if (rune) {
          g.strokeStyle = rgba(P.core, 0.5);
          g.lineWidth = 2;
          rune(g, cx - 2, cy - 3, r * 0.46);
        }
        break;
      }
      case 'rock':
      case 'root': {
        const pts = o.pts2;
        const path = () => polyPath(g, pts, cx, cy);
        const root = o.kind === 'root' && !!O.rootSide; // Wurzelfarben nur in B3; anderswo (Vorwärmen der Wurzelwand, T4 A3) wie Fels
        if (V && !root) { vibeRock(g, cx, cy, pts, polyExtent(o.pts), rnd, L); break; }
        castShadow(g, path, L); // ohne vibe = shadowUnder (wie bisher)
        path();
        g.fillStyle = root ? O.rootSide : O.rockSide;
        g.fill();
        // Oberseite: gleiche Form, etwas kleiner und nach oben links versetzt (Höhe), mit Verlauf
        g.save();
        g.translate(cx - 2, cy - 3);
        g.scale(0.84, 0.84);
        polyPath(g, pts, 0, 0);
        const e = polyExtent(o.pts);
        const gr = g.createLinearGradient(-e, -e, e, e);
        gr.addColorStop(0, root ? O.rootEdge : O.rockEdge);
        gr.addColorStop(0.35, root ? O.rootTop : O.rockTop);
        gr.addColorStop(1, root ? O.rootSide : O.rockSide);
        g.fillStyle = gr;
        g.fill();
        g.lineWidth = 2 / 0.84;
        g.strokeStyle = root ? O.rootEdge : O.rockEdge;
        g.stroke();
        g.clip();
        if (root) { // verdrehte Wurzelstränge über die Länge
          const along = (() => { let bx = 0, by = 0; for (const q of pts) if (Math.abs(q[0]) + Math.abs(q[1]) > Math.abs(bx) + Math.abs(by)) { bx = q[0]; by = q[1]; } return Math.atan2(by, bx); })();
          const ca = Math.cos(along), sa = Math.sin(along);
          for (let k = 0; k < 7; k++) {
            const off = (k - 3) * (e * 0.14) + (rnd() - 0.5) * 6;
            g.strokeStyle = rgba(k % 2 ? O.rootEdge : O.outline, k % 2 ? 0.55 : 0.4);
            g.lineWidth = k % 2 ? 3 : 2;
            g.beginPath();
            for (let s = -1; s <= 1.001; s += 0.25) {
              const wob = Math.sin(s * 5 + k) * 5;
              const x = ca * s * e - sa * (off + wob), y = sa * s * e + ca * (off + wob);
              if (s === -1) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.stroke();
          }
        } else {
          g.strokeStyle = rgba(O.outline, 0.45); // Kanten der Bruchflächen
          g.lineWidth = 1.5;
          for (let k = 0; k < 3; k++) {
            const a = pts[Math.floor(rnd() * pts.length)];
            g.beginPath();
            g.moveTo(a[0] * 0.95, a[1] * 0.95);
            g.lineTo(a[0] * (0.15 + rnd() * 0.3), a[1] * (0.15 + rnd() * 0.3));
            g.stroke();
          }
          if (L.floor.accent && L.floor.accent.kind === 'moss') { // Moos auf der Oberseite (B3)
            for (let k = 0; k < 18; k++) {
              const q = pts[Math.floor(rnd() * pts.length)];
              g.fillStyle = rgba(L.floor.accent.color, 0.55);
              g.beginPath();
              g.arc(q[0] * (0.6 + rnd() * 0.35), q[1] * (0.6 + rnd() * 0.35), 2 + rnd() * 4, 0, TAU);
              g.fill();
            }
          }
        }
        g.restore();
        path();
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        g.stroke();
        break;
      }
      case 'slab':
      case 'throne': {
        const x = PAD;
        const y = PAD;
        const box = () => { g.beginPath(); g.roundRect(x, y, o.w, o.h, 6); };
        castShadow(g, box, L);
        box();
        g.fillStyle = O.slabSide; // Frontleiste (dunkel, unten)
        g.fill();
        g.beginPath();
        g.roundRect(x, y, o.w, o.h - 14, 6);
        g.fillStyle = O.slabTop; // Oberseite
        g.fill();
        if (o.kind === 'throne') { // Rückenlehne (oben), Sitz, Armlehnen, Mondsilber-Saum
          g.fillStyle = O.slabSide;
          g.fillRect(x + 8, y + 6, o.w - 16, (o.h - 14) * 0.32);
          g.fillStyle = O.slabEdge;
          g.fillRect(x + 10, y + 8, o.w - 20, 4);
          g.fillStyle = rgba(O.outline, 0.5);
          g.fillRect(x + 8, y + (o.h - 14) * 0.38, 26, (o.h - 14) * 0.55);
          g.fillRect(x + o.w - 34, y + (o.h - 14) * 0.38, 26, (o.h - 14) * 0.55);
          g.strokeStyle = rgba(P.vein, 0.6);
          g.lineWidth = 2;
          g.strokeRect(x + 40, y + (o.h - 14) * 0.42, o.w - 80, (o.h - 14) * 0.46);
        } else {
          g.fillStyle = rgba(O.outline, 0.35); // Rippen (Gussnähte)
          for (let k = 50; k < o.w - 30; k += 90) g.fillRect(x + k - 3, y + 4, 6, o.h - 22);
        }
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
        if (rune && (o.w >= 300 || o.kind === 'throne')) {
          g.strokeStyle = rgba(P.core, 0.45);
          g.lineWidth = 2;
          rune(g, x + o.w / 2, y + (o.h - 14) / 2 + (o.kind === 'throne' ? 12 : 1), (o.h - 14) * (o.kind === 'throne' ? 0.22 : 0.34));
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
        castShadow(g, box, L);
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
      case 'coil': { // B4 Spulenturm: Sockel, drei Wicklungsringe, Kopf; Leuchtkern live (render)
        const r = o.r;
        if (V) { vibeCoil(g, cx, cy, r, rnd, L); break; }
        const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
        shadowUnder(g, circ, L);
        circ();
        g.fillStyle = O.pillarSide;
        g.fill();
        for (let k = 0; k < 3; k++) {
          g.lineWidth = 4;
          g.strokeStyle = k % 2 ? O.coilRing : O.pillarEdge;
          g.beginPath();
          g.arc(cx - k, cy - k * 1.5, r * (0.88 - k * 0.14), 0, TAU);
          g.stroke();
        }
        const top = g.createRadialGradient(cx - r * 0.25, cy - r * 0.3, 1, cx - 3, cy - 4, r * 0.5);
        top.addColorStop(0, O.pillarEdge);
        top.addColorStop(1, O.pillarTop);
        g.fillStyle = top;
        g.beginPath();
        g.arc(cx - 3, cy - 4, r * 0.46, 0, TAU);
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = O.coilRing;
        g.stroke();
        outlineRing(g, cx, cy, r, O);
        break;
      }
      case 'lantern': { // B5 Laterne: Steinsockel, Laternengehäuse (Mondsilber); Licht live
        const r = o.r;
        if (V && L.lanternLight) { hot = vibeLantern(g, w, h, cx, cy, r, rnd, L); break; }
        const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
        shadowUnder(g, circ, L);
        circ();
        g.fillStyle = O.pillarSide;
        g.fill();
        g.fillStyle = O.pillarTop;
        g.beginPath();
        g.arc(cx - 1.5, cy - 2.5, r * 0.78, 0, TAU);
        g.fill();
        g.strokeStyle = O.pillarEdge;
        g.lineWidth = 2;
        g.stroke();
        g.strokeStyle = P.vein; // Gehäuse: Viereck mit Streben
        g.lineWidth = 2;
        g.strokeRect(cx - r * 0.42 - 1.5, cy - r * 0.42 - 2.5, r * 0.84, r * 0.84);
        g.beginPath();
        g.moveTo(cx - r * 0.42 - 1.5, cy - r * 0.42 - 2.5);
        g.lineTo(cx + r * 0.42 - 1.5, cy + r * 0.42 - 2.5);
        g.moveTo(cx + r * 0.42 - 1.5, cy - r * 0.42 - 2.5);
        g.lineTo(cx - r * 0.42 - 1.5, cy + r * 0.42 - 2.5);
        g.stroke();
        outlineRing(g, cx, cy, r, O);
        break;
      }
      // ---- T2 Teil 4a: B6 Eisblock, B7 Fass/Rohr, B8 Altar (immer mit vibe gezeichnet; ohne vibe wie Fels/Wandstück) ----
      case 'iceberg': { // großer Eisberg (T3 Nachbesserung, B6): dunkler Fuß/Wasserlinie, facettierter Körper (ob.berg*), Glanzkante + Lichtpunkte
        if (!V || !O.bergTop) return spriteFor(Object.assign({}, o, { kind: 'ice' }), zone, zoneId, seed);
        vibeIceberg(g, cx, cy, o.pts2, polyExtent(o.pts), rnd, L, !!o.edge);
        if (V.veins) veinsAt(g, cx - 4, cy - 6, polyExtent(o.pts) * 0.55, rnd, V.veins);
        break;
      }
      case 'ice': { // facettierter Eisblock (Farben ob.rock*) mit Frostadern
        if (!V) return spriteFor(Object.assign({}, o, { kind: 'rock' }), zone, zoneId, seed);
        vibeRock(g, cx, cy, o.pts2, polyExtent(o.pts), rnd, L);
        if (V.veins) veinsAt(g, cx - 2, cy - 3, polyExtent(o.pts) * 0.62, rnd, V.veins);
        break;
      }
      case 'barrel': { // Fass (Draufsicht): Deckel aus Brettern, zwei Eisenreifen, Spundloch, Lache am Fuß (Farben ob.pillar*)
        const r = o.r;
        if (!V) return spriteFor(Object.assign({}, o, { kind: 'pillar' }), zone, zoneId, seed);
        const D = lightOf(V), M = V.metal;
        if (V.stain) { // ausgelaufene Lache auf der Schattenseite (flach, unter dem Fass)
          const sx = cx - D.lx * r * 0.6, sy = cy - D.ly * r * 0.6;
          const st = g.createRadialGradient(sx, sy, r * 0.5, sx, sy, r * 1.45);
          st.addColorStop(0, rgba(V.stain, 0.7));
          st.addColorStop(1, rgba(V.stain, 0));
          g.fillStyle = st;
          g.fillRect(0, 0, w, h);
        }
        const circ = () => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); };
        castShadow(g, circ, L);
        circ();
        g.fillStyle = litGradient(g, cx, cy, r, D, O.pillarTop, O.pillarSide, tone(O.pillarSide, 0.75));
        g.fill();
        const tx = cx - 1.5, ty = cy - 3; // Deckel (höher = versetzt)
        g.save();
        g.beginPath(); g.arc(tx, ty, r * 0.84, 0, TAU); g.clip();
        g.fillStyle = litGradient(g, tx, ty, r, D, O.pillarEdge, O.pillarTop, tone(O.pillarTop, 0.8));
        g.fillRect(tx - r, ty - r, r * 2, r * 2);
        g.strokeStyle = rgba(O.outline, 0.45); // Bretterfugen
        g.lineWidth = 1.5;
        for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(tx + k * r * 0.32, ty - r); g.lineTo(tx + k * r * 0.32, ty + r); g.stroke(); }
        g.restore();
        for (const [rr, lw] of [[r - 2.5, 4], [r * 0.84, 2.5]]) { // Reifen außen und am Deckelrand
          g.lineWidth = lw;
          g.strokeStyle = M.mid;
          g.beginPath(); g.arc(rr === r - 2.5 ? cx : tx, rr === r - 2.5 ? cy : ty, rr, 0, TAU); g.stroke();
        }
        g.lineWidth = 1.5; // Glanz am Reifen zur Lichtseite
        g.strokeStyle = rgba(M.lit, 0.9);
        { const la = Math.atan2(D.ly, D.lx); g.beginPath(); g.arc(cx, cy, r - 2.5, la - 0.8, la + 0.8); g.stroke(); }
        g.fillStyle = M.dark; // Spundloch
        g.beginPath(); g.arc(tx + r * 0.38, ty + r * 0.2, r * 0.12, 0, TAU); g.fill();
        outlineRing(g, cx, cy, r, O);
        break;
      }
      case 'pipe': // Rohr (Rechteck): Zylinder quer zur Länge schattiert, Flansche mit Bolzen, Tropfspuren (Farben ob.slab*)
      case 'altar': { // Altar (Rechteck): Marmorplatte mit Adern, Sockelleiste, dünne Goldlinie, Altartuch (Farben ob.slab*)
        if (!V) return spriteFor(Object.assign({}, o, { kind: 'slab' }), zone, zoneId, seed);
        const D = lightOf(V), x = PAD, y = PAD;
        const box = () => { g.beginPath(); g.roundRect(x, y, o.w, o.h, o.kind === 'pipe' ? Math.min(o.w, o.h) / 2 : 5); };
        castShadow(g, box, L);
        if (o.kind === 'pipe') {
          const horiz = o.w >= o.h, th = horiz ? o.h : o.w;
          box();
          const gr = horiz ? g.createLinearGradient(0, y, 0, y + th) : g.createLinearGradient(x, 0, x + th, 0);
          gr.addColorStop(0, O.slabSide);
          gr.addColorStop(0.3, O.slabEdge);
          gr.addColorStop(0.5, O.slabTop);
          gr.addColorStop(1, tone(O.slabSide, 0.6));
          g.fillStyle = gr;
          g.fill();
          const len = horiz ? o.w : o.h;
          for (let s = 70; s < len - 40; s += 150) { // Flansche
            g.fillStyle = V.metal.mid;
            if (horiz) g.fillRect(x + s - 5, y - 3, 10, th + 6); else g.fillRect(x - 3, y + s - 5, th + 6, 10);
            g.fillStyle = O.outline;
            for (const q of [0.2, 0.8]) { g.beginPath(); g.arc(horiz ? x + s : x + th * q, horiz ? y + th * q : y + s, 1.6, 0, TAU); g.fill(); }
          }
          if (V.stain) for (let k = 0; k < 3; k++) { // Tropfspuren (Schleim) über die Länge
            const s = 40 + rnd() * (len - 80);
            g.fillStyle = rgba(V.stain, 0.75);
            g.beginPath();
            if (horiz) g.ellipse(x + s, y + th * 0.7, 6 + rnd() * 6, th * 0.3, 0, 0, TAU); else g.ellipse(x + th * 0.7, y + s, th * 0.3, 6 + rnd() * 6, 0, 0, TAU);
            g.fill();
          }
        } else {
          box();
          g.fillStyle = O.slabSide; // Sockel (Front)
          g.fill();
          g.beginPath();
          g.roundRect(x, y, o.w, o.h - 12, 5);
          g.fillStyle = litGradient(g, x + o.w / 2, y + o.h / 2, Math.max(o.w, o.h) / 2, D, O.slabEdge, O.slabTop, tone(O.slabTop, 0.86));
          g.fill();
          if (V.veins) { g.save(); g.clip(); veinsAt(g, x + o.w / 2, y + (o.h - 12) / 2, Math.max(o.w, o.h) * 0.5, rnd, V.veins); g.restore(); }
          if (V.props.cloth) { // Altartuch quer über die Platte
            g.fillStyle = tone(V.props.cloth, 1.05);
            g.fillRect(x + o.w * 0.38, y, o.w * 0.24, o.h - 6);
          }
          if (V.gold) { // Goldlinie (dünn, Legendär-Nähe: nie Fläche)
            g.lineWidth = V.gold.width;
            g.strokeStyle = rgba(V.gold.color, V.gold.alpha);
            g.beginPath(); g.roundRect(x + 6, y + 5, o.w - 12, o.h - 23, 3); g.stroke();
          }
        }
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        box();
        g.stroke();
        break;
      }
      case 'console': { // B9 Konsole (Rechteck): Stahlgehäuse im Licht, Bildschirm, gelbe Lampen (≥ 50°, nie Limette), Messingleiste
        const D = V ? lightOf(V) : { lx: -0.55, ly: -0.83 }, x = PAD, y = PAD;
        const box = () => { g.beginPath(); g.roundRect(x, y, o.w, o.h, 6); };
        castShadow(g, box, L);
        box();
        g.fillStyle = O.slabSide;
        g.fill();
        g.beginPath();
        g.roundRect(x, y, o.w, o.h - 10, 6);
        g.fillStyle = litGradient(g, x + o.w / 2, y + o.h / 2, Math.max(o.w, o.h) / 2, D, O.slabEdge, O.slabTop, tone(O.slabTop, 0.82));
        g.fill();
        const sw = Math.min(o.w * 0.5, 110), sh = Math.min((o.h - 10) * 0.45, 30);
        g.fillStyle = O.screen || O.slabSide; // Bildschirm
        g.fillRect(x + 10, y + 8, sw, sh);
        g.strokeStyle = rgba(O.outline, 0.8);
        g.lineWidth = 1.5;
        g.strokeRect(x + 10, y + 8, sw, sh);
        g.strokeStyle = rgba(O.slabEdge, 0.35); // Zeilen auf dem Schirm
        g.lineWidth = 1;
        for (let r2 = y + 14; r2 < y + 8 + sh - 3; r2 += 6) { g.beginPath(); g.moveTo(x + 14, r2); g.lineTo(x + 10 + sw * (0.4 + rnd() * 0.5), r2); g.stroke(); }
        const nL = Math.max(2, Math.min(4, Math.floor((o.w - sw - 24) / 18)));
        for (let i = 0; i < nL; i++) { // Lampen
          g.fillStyle = i % 2 ? O.lamp || O.slabEdge : tone(O.lamp || O.slabEdge, 0.6);
          g.beginPath(); g.arc(x + sw + 22 + i * 16, y + 16, 3.6, 0, TAU); g.fill();
        }
        if (O.brass) { g.fillStyle = O.brass; g.fillRect(x + 6, y + o.h - 16, o.w - 12, 3); } // Messingleiste
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        box();
        g.stroke();
        break;
      }
      case 'cog': { // B9 Zahnradblock (Kreis): liegendes Zahnrad auf Sockel – Zahnkranz, Speichenfenster, Messingnabe
        const r = o.r, D = V ? lightOf(V) : { lx: -0.55, ly: -0.83 };
        const teeth = () => {
          g.beginPath();
          const n = Math.max(12, Math.round(r / 5));
          for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, q = i % 2 ? r * 0.86 : r; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
          g.closePath();
        };
        castShadow(g, teeth, L);
        teeth();
        g.fillStyle = litGradient(g, cx, cy, r, D, O.pillarEdge, O.pillarTop, O.pillarSide);
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = rgba(O.outline, 0.9);
        g.stroke();
        g.fillStyle = rgba(O.outline, 0.55); // Speichenfenster
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + 0.3;
          g.beginPath(); g.arc(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.14, 0, TAU); g.fill();
        }
        g.beginPath(); g.arc(cx, cy, r * 0.28, 0, TAU); // Nabe
        g.fillStyle = litGradient(g, cx, cy, r * 0.28, D, O.brassLit || O.pillarEdge, O.brass || O.pillarTop, tone(O.brass || O.pillarTop, 0.6));
        g.fill();
        g.fillStyle = O.outline;
        g.beginPath(); g.arc(cx, cy, r * 0.09, 0, TAU); g.fill();
        g.lineWidth = 1.2; // Lichtkante am Zahnkranz
        g.strokeStyle = rgba(O.pillarEdge, 0.7);
        g.beginPath(); g.arc(cx, cy, r * 0.8, Math.atan2(D.ly, D.lx) - 0.9, Math.atan2(D.ly, D.lx) + 0.9); g.stroke();
        break;
      }
      default: // corner: wird als Mauerwerk direkt gezeichnet (zu groß für ein Bild)
        return null;
    }
    return { base: c, hot, glow: null, alt: null, ox: cx, oy: cy };
  }

  // Mondsilber-Kontur (B5, nach der Abdunklung gezeichnet): dünner Umriss, damit feste Hindernisse im Dunkeln lesbar bleiben
  function litSprite(o, L, s) {
    if (!s || !s.base || o.kind === 'lava' || o.kind === 'water' || o.kind === 'chasm') return null;
    const c = canvas(s.base.width, s.base.height);
    const g = c.getContext('2d');
    g.strokeStyle = rgba(L.litOutline.color, L.litOutline.alpha);
    g.lineWidth = L.litOutline.width;
    g.lineJoin = 'round';
    if (o.shape === 'rect') { g.beginPath(); g.roundRect(s.ox - o.w / 2, s.oy - o.h / 2, o.w, o.h, 6); }
    else if (o.shape === 'poly') polyPath(g, o.pts2, s.ox, s.oy);
    else { g.beginPath(); g.arc(s.ox, s.oy, o.r + 1, 0, TAU); }
    g.stroke();
    return c;
  }

  // Gräben: Lava (Kruste, Glut, Bodenschein), Wasser (Tiefe, nasser Rand, 2 Kaustik-Bilder zum Überblenden, kalter Schein),
  // Abgrund (tiefes Dunkel mit Bruchkante). Zufall nur aus der Signatur (gleiche Form = gleiches Bild, egal wo).
  function trenchSprites(o, L, seed) {
    const pts = o.pts2 || (o.shape === 'rect' ? rectPts(o.w, o.h) : circlePts(o.r, 28));
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    const pad = 14;
    const w = maxX - minX + pad * 2;
    const h = maxY - minY + pad * 2;
    const ox = -minX + pad, oy = -minY + pad;
    const rnd = rng(seed);
    const inner = [];
    for (let k = 0; k < 400 && inner.length < 24; k++) {
      const x = minX + rnd() * (maxX - minX), y = minY + rnd() * (maxY - minY);
      if (inPoly(pts, x, y)) inner.push([x, y]);
    }
    const thick = Math.min(maxX - minX, maxY - minY);
    if (o.kind === 'water') return waterSprites(pts, L, rnd, inner, thick, w, h, ox, oy);
    if (o.kind === 'chasm') return chasmSprites(pts, L, rnd, w, h, ox, oy, o);
    const V = L.lava;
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
    g.lineWidth = V.crust * 2; // Kruste (unregelmäßig: dicke Linie mit Ausbuchtungen = Schollen am Rand)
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
    polyPath(g, pts, ox, oy); // Krustenkante außen: hell oben/links, dunkle Kontur
    g.lineWidth = 2.5;
    g.strokeStyle = rgba(L.ob.outline, 0.9);
    g.stroke();
    polyPath(g, pts, ox - 1, oy - 1);
    g.lineWidth = 1.5;
    g.strokeStyle = rgba(V.crustEdge, 0.9);
    g.stroke();
    g.strokeStyle = rgba(V.mid, 0.6); // Risse in der Kruste
    g.lineWidth = 1.2;
    for (let i = 0; i < pts.length; i += 4) {
      const p = pts[i];
      const q = inner.length ? inner[i % inner.length] : p;
      g.beginPath();
      g.moveTo(p[0] + ox, p[1] + oy);
      g.lineTo(p[0] + (q[0] - p[0]) * 0.12 + ox, p[1] + (q[1] - p[1]) * 0.12 + oy);
      g.stroke();
    }
    // heiße Kerne (Deckkraft 0,80–0,92 bei 0,5 Hz + Flimmern); nur weiche Verläufe → halbe Auflösung (¼ Speicher, T2 Teil 3b)
    const hot = canvas(w / 2, h / 2);
    g = hot.getContext('2d');
    g.scale(0.5, 0.5);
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
    const glow = glowSprite(pts, L.lava.glow, V.glowR, w, h, ox, oy);
    const out = { base, hot, glow, alt: null, ox, oy, gx: ox + V.glowR, gy: oy + V.glowR };
    if (L.vibe) lavaMotion(out, pts, inner);
    return out;
  }
  // Lava in Bewegung (vibe): Umriss unter der Kruste als Path2D (Fließ-Ausschnitt), Fließrichtung entlang der längsten Ausdehnung,
  // Blubber-Stellen (innen, flache Liste relativ zur Mitte). Einmal je Form.
  function lavaMotion(out, pts, inner) {
    // Punkte um d nach innen entlang der Punkt-Normalen (geglättete Formen, auch konkav; anders als inset() nur für konvexe)
    const n = pts.length;
    let sgn = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; sgn += a[0] * b[1] - b[0] * a[1]; }
    sgn = sgn >= 0 ? 1 : -1;
    const fin = [];
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      fin.push([pts[i][0] - (ty / tl) * 10 * sgn, pts[i][1] + (tx / tl) * 10 * sgn]);
    }
    const path = new Path2D();
    path.moveTo(fin[0][0], fin[0][1]);
    for (let i = 1; i < fin.length; i++) path.lineTo(fin[i][0], fin[i][1]);
    path.closePath();
    let bd = 0, fa = 0;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = (pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2;
        if (d > bd) { bd = d; fa = Math.atan2(pts[j][1] - pts[i][1], pts[j][0] - pts[i][0]); }
      }
    }
    const inn = new Float32Array(inner.length * 2);
    for (let i = 0; i < inner.length; i++) { inn[i * 2] = inner[i][0]; inn[i * 2 + 1] = inner[i][1]; }
    out.path = path;
    out.flowA = fa;
    out.flowR = Math.sqrt(bd) / 2 + 20;
    out.inner = inn;
  }
  function glowSprite(pts, color, gr, w, h, ox, oy) { // Bodenschein in ¼-Auflösung
    const glow = canvas((w + gr * 2) / MOOD, (h + gr * 2) / MOOD);
    const g = glow.getContext('2d');
    g.scale(1 / MOOD, 1 / MOOD);
    g.shadowColor = color;
    g.shadowBlur = gr / MOOD;
    g.fillStyle = color;
    polyPath(g, pts, ox + gr, oy + gr);
    g.fill();
    g.fill();
    return glow;
  }
  function waterSprites(pts, L, rnd, inner, thick, w, h, ox, oy) {
    const V = L.water || DEF_WATER;
    const base = canvas(w, h);
    let g = base.getContext('2d');
    g.lineJoin = 'round';
    g.save();
    polyPath(g, pts, ox, oy);
    g.clip();
    g.fillStyle = V.deep;
    g.fillRect(0, 0, w, h);
    for (const p of inner) { // hellere Mitte (Licht von oben fällt durchs Wasser)
      const r = thick * (0.25 + rnd() * 0.35);
      const gr = g.createRadialGradient(p[0] + ox, p[1] + oy, 0, p[0] + ox, p[1] + oy, r);
      gr.addColorStop(0, rgba(V.mid, 0.5));
      gr.addColorStop(1, rgba(V.mid, 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    polyPath(g, pts, ox, oy); // dunkler Saum innen (Tiefe an der Kante)
    g.lineWidth = 26;
    g.strokeStyle = rgba(V.rim, 0.7);
    g.stroke();
    g.lineWidth = 10;
    g.strokeStyle = rgba(V.rim, 0.9);
    g.stroke();
    const Vb = L.vibe;
    if (Vb && Vb.curb) { // Becken mit Höhe (vibe): Schatten des Rands fällt aufs Wasser, Steinrand innen an der Kante (= Kollision)
      const D = lightOf(Vb), C = Vb.curb;
      polyPath(g, pts, ox + D.sx * 1.6, oy + D.sy * 1.6);
      g.lineWidth = C.w * 2 + 10;
      g.strokeStyle = rgba(L.ob.shadow, Vb.shadow.alpha);
      g.stroke();
      polyPath(g, pts, ox, oy); // Innenkante des Rands zum Wasser: dunkle Fuge, darüber der Stein
      g.lineWidth = C.w * 2 + 4;
      g.strokeStyle = rgba(L.ob.outline, 0.8);
      g.stroke();
      g.lineWidth = C.w * 2;
      g.strokeStyle = C.color;
      g.stroke();
      polyPath(g, pts, ox - D.lx * 1.5, oy - D.ly * 1.5); // Lichtkante oben auf dem Rand
      g.lineWidth = C.w * 2 - 6;
      g.strokeStyle = rgba(C.lit, 0.35);
      g.stroke();
    }
    g.restore();
    polyPath(g, pts, ox, oy); // nasser Steinrand: dunkle Kontur, helle Uferlinie oben/links
    g.lineWidth = 3;
    g.strokeStyle = rgba(L.ob.outline, 0.9);
    g.stroke();
    polyPath(g, pts, ox - 1, oy - 1.5);
    g.lineWidth = 1.6;
    g.strokeStyle = rgba(V.lip, 0.8);
    g.stroke();
    const caust = () => { // Kaustik-Netz: unregelmäßige Ringe, innen geklippt, nicht bis zum Rand
      const c = canvas(w, h);
      const q = c.getContext('2d');
      q.save();
      polyPath(q, pts, ox, oy);
      q.clip();
      q.strokeStyle = rgba(V.caustic, 0.75);
      q.lineJoin = 'round';
      const n = Math.max(8, Math.round((w * h) / 2600));
      for (let k = 0; k < n; k++) {
        const x = rnd() * w, y = rnd() * h;
        if (!inPoly(pts, x - ox, y - oy)) continue;
        q.lineWidth = 0.8 + rnd() * 1.2;
        polyPath(q, blobPoints(rnd, 7 + rnd() * 12, 6, 0.4), x, y);
        q.stroke();
      }
      polyPath(q, pts, ox, oy);
      q.lineWidth = 30;
      q.globalCompositeOperation = 'destination-out';
      q.strokeStyle = 'rgba(0,0,0,0.9)';
      q.stroke();
      q.restore();
      return c;
    };
    const hot = caust();
    const alt = caust();
    const glow = glowSprite(pts, V.glow, V.glowR, w, h, ox, oy);
    const out = { base, hot, glow, alt, ox, oy, gx: ox + V.glowR, gy: oy + V.glowR };
    if (Vb && Vb.ripple) { // Stellen für Wasserringe (Tropfen), flache Liste relativ zur Mitte – wie die Blubberstellen der Lava
      out.inner = new Float32Array(inner.length * 2);
      for (let i = 0; i < inner.length; i++) { out.inner[i * 2] = inner[i][0]; out.inner[i * 2 + 1] = inner[i][1]; }
    }
    return out;
  }
  // Abgrund: tiefes Dunkel, Wand der Oberkante, Bruchkante. T2 Teil 4b (B10): o.vis = sichtbare Kanten (1 je Kante i → i+1;
  // fehlt = alle) – verdeckte Kanten liegen in einem Nachbarstück (Überlappung beim Driften) und bekommen keine Linie;
  // o.seam = Saumfarbe des Fragments (6 px, Kobalt/Magenta-Rose); große Stücke (> 0,5 Mio. px) in halber Auflösung (sc = 2)
  function chasmSprites(pts, L, rnd, w, h, ox, oy, o) {
    const sc = w * h > 500000 ? 2 : 1;
    const base = canvas(w / sc, h / sc);
    const g = base.getContext('2d');
    g.scale(1 / sc, 1 / sc);
    paintChasm(g, pts, ox, oy, L, rnd, o && o.vis, o && o.seam);
    return { base, hot: null, glow: null, alt: null, ox, oy, gx: 0, gy: 0, sc };
  }
  function edgePath(g, pts, ox, oy, vis) { // nur sichtbare Kanten als offene Linienzüge
    g.beginPath();
    const n = pts.length;
    let open = false;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      if (vis && !vis[i]) { open = false; continue; }
      if (!open) g.moveTo(a[0] + ox, a[1] + oy);
      g.lineTo(b[0] + ox, b[1] + oy);
      open = true;
    }
  }
  function paintChasm(g, pts, ox, oy, L, rnd, vis, seam) {
    const V = L.chasm || { deep: '#050506', rim: '#18181c', lip: '#4a4a50' };
    g.lineJoin = 'round';
    g.save();
    polyPath(g, pts, ox, oy);
    g.clip();
    g.fillStyle = V.deep;
    g.fillRect(ox - 4000, oy - 4000, 8000, 8000);
    edgePath(g, pts, ox, oy + 6, vis); // Tiefe: Wand der Oberkante sichtbar
    g.lineWidth = 18;
    g.strokeStyle = rgba(V.rim, 0.9);
    g.stroke();
    g.restore();
    for (let i = 0; i < pts.length; i += 2) { // Bruchkante
      if (rnd() < 0.5 || (vis && !vis[i])) continue;
      const p = pts[i];
      g.fillStyle = V.rim;
      g.beginPath();
      g.arc(p[0] + ox, p[1] + oy, 3 + rnd() * 5, 0, TAU);
      g.fill();
    }
    edgePath(g, pts, ox, oy, vis);
    g.lineWidth = 2.5;
    g.strokeStyle = rgba(L.ob.outline, 0.9);
    g.stroke();
    if (seam) { // Fragment-Saum (nur Linie, keine Fläche)
      edgePath(g, pts, ox - 1, oy - 1.5, vis);
      g.lineWidth = 6;
      g.strokeStyle = rgba(seam, 0.55);
      g.stroke();
    }
    edgePath(g, pts, ox - 1, oy - 1.5, vis);
    g.lineWidth = 1.5;
    g.strokeStyle = rgba(seam || V.lip, 0.8);
    g.stroke();
  }
  // Feste Abgrund-Stücke mit baked (B10-Randring) ins gebackene Bild (beim Raumwechsel, nie je Bild)
  function paintBakedChasms(g, sc) {
    const L = sc.zone.look;
    for (const o of sc.obstacles) if (o.baked) paintChasm(g, o.pts2, o.x, o.y, L, rng(hashStr(o.id || 'rand')), o.vis, null);
  }

  // ---------- Rand: Felskante (vorgerendert) und Rand-Deko (kleine Bilder) ----------
  function edgeStrips(scene, L, rnd) {
    const W = scene.w, H = scene.h, M = scene.margin;
    const E = L.edge;
    const line = (len) => { // Abstand der Felsmasse vom Spielfeldrand (≥ 0 nach außen, nur wenig nach innen)
      const pts = [];
      let v = 0;
      for (let x = 0; x <= len; x += 40) {
        v = v * 0.6 + (rnd() - 0.5) * E.jag;
        pts.push([x, Math.max(-E.inset, v - E.jag * 0.15)]);
      }
      return pts;
    };
    const strips = [];
    const make = (side) => {
      const horiz = side === 'top' || side === 'bottom';
      const len = horiz ? W + M * 2 : H - EDGE_IN * 2;
      const deep = M + EDGE_IN;
      const c = canvas(horiz ? len : deep, horiz ? deep : len);
      const g = c.getContext('2d');
      g.save(); // lokal: u entlang der Seite, v = Tiefe ins Feld (0 = Spielfeldrand, −M = außen)
      if (side === 'top') g.setTransform(1, 0, 0, 1, 0, M);
      else if (side === 'bottom') g.setTransform(1, 0, 0, -1, 0, EDGE_IN);
      else if (side === 'left') g.setTransform(0, 1, 1, 0, M, 0);
      else g.setTransform(0, 1, -1, 0, EDGE_IN, 0);
      const sh = g.createLinearGradient(0, 0, 0, EDGE_IN); // Schatten der Felskante ins Feld
      sh.addColorStop(0, rgba(L.ob.shadow, 0.6));
      sh.addColorStop(1, rgba(L.ob.shadow, 0));
      g.fillStyle = sh;
      g.fillRect(0, 0, len, EDGE_IN);
      const pts = line(len); // Felsmasse außen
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
      for (let u = 10; u < len; u += 24 + rnd() * 70) { // Brocken auf der Kante (teils im Fels, nie weit ins Feld)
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

  // Deko-Bilder je Bereich – wenige Varianten, viele Fundstellen
  function decoSprites(L, rnd) {
    const D = L.deco;
    const out = { rubble: [], boulder: [], big: [], ash: [], lichen: [], crack: [] };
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
    const shaded = (r) => { // Brocken mit Oberseite (Licht von oben), Kulisse: dunkler als jedes Hindernis
      const c = canvas(r * 2 + 20, r * 2 + 20);
      const g = c.getContext('2d');
      const s = blobPoints(rnd, r, 8, 0.26);
      const m = r + 10;
      polyPath(g, s, m + 4, m + 6);
      g.fillStyle = rgba(L.ob.shadow, 0.55);
      g.fill();
      polyPath(g, s, m, m);
      g.fillStyle = D.boulder;
      g.fill();
      g.save();
      g.clip();
      const gr = g.createLinearGradient(m - r, m - r, m + r * 0.6, m + r);
      gr.addColorStop(0, rgba(D.boulderEdge, 0.85));
      gr.addColorStop(0.45, rgba(D.boulderEdge, 0.15));
      gr.addColorStop(1, rgba(L.ob.shadow, 0.45));
      g.fillStyle = gr;
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = rgba(L.ob.shadow, 0.5);
      g.lineWidth = 1.2;
      const a = s[Math.floor(rnd() * s.length)];
      g.beginPath();
      g.moveTo(m + a[0], m + a[1]);
      g.lineTo(m + a[0] * 0.2, m + a[1] * 0.2);
      g.stroke();
      g.restore();
      polyPath(g, s, m, m);
      g.lineWidth = 1.2;
      g.strokeStyle = rgba(L.ob.outline, 0.8);
      g.stroke();
      return c;
    };
    for (let v = 0; v < 6; v++) out.boulder.push(shaded(8 + rnd() * 14));
    for (let v = 0; v < 4; v++) out.big.push(shaded(24 + rnd() * 22)); // große Felsbrocken (Ecken, Rand)
    for (let v = 0; v < 3; v++) { // Asche-/Staubhäufchen (weicher Rand)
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
      for (let v = 0; v < 3; v++) { // Flechten/Moos (entsättigt)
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
      g.strokeStyle = rgba(L.floor.joint, 0.9);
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

  // Fundstellen der Deko: nur im Randband (voll bis band, auslaufend bis fade), nie auf Hindernissen, Gräben oder im Startkreis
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
      for (const m of scene.marks) { // Markierungen (Gezeiten, Inseln, Spalten …) frei lassen
        if (m.shape === 'circle' ? (x - m.x) ** 2 + (y - m.y) ** 2 < (m.r + r) ** 2 : m.pts2 ? inPoly(m.pts2, x - m.x, y - m.y) : Math.abs(x - m.x) < m.w / 2 + r && Math.abs(y - m.y) < m.h / 2 + r) return true;
      }
      return false;
    };
    const tries = Math.round(((W + H) * 2 / 100) * D.density);
    for (let k = 0; k < tries; k++) {
      const x = rnd() * W, y = rnd() * H;
      const d = Math.min(x, y, W - x, H - y);
      const p = d <= D.band ? 1 : d >= D.fade ? 0 : 1 - ((d - D.band) / (D.fade - D.band)) * 0.75;
      if (d > D.fade || rnd() > p) continue;
      const corner = Math.min(x, W - x) < D.band * 1.3 && Math.min(y, H - y) < D.band * 1.3;
      const roll = rnd();
      let kind = roll < 0.46 ? 'rubble' : roll < 0.58 ? 'crack' : roll < 0.72 ? 'ash' : roll < 0.9 ? 'boulder' : roll < 0.95 ? 'big' : 'lichen';
      if (kind === 'lichen' && !D.lichen) kind = 'rubble';
      if (kind === 'lichen' && rnd() < 0.6) kind = 'rubble'; // Flechten selten
      if ((kind === 'boulder' || kind === 'big') && d > D.band * 0.7 && !corner) kind = 'rubble';
      if (kind === 'big' && d > D.band * 0.45) kind = 'boulder';
      if (blocked(x, y, kind === 'big' ? 50 : kind === 'boulder' ? 24 : 14)) continue;
      list.push({ kind, v: Math.floor(rnd() * 6), x, y });
      if ((kind === 'boulder' || kind === 'big') && rnd() < 0.8) { // Geröll um Brocken
        for (let j = 0; j < 2; j++) list.push({ kind: 'rubble', v: Math.floor(rnd() * 6), x: x + (rnd() - 0.5) * 70, y: y + (rnd() - 0.5) * 70 });
      }
    }
    // Ecken: je Ecke ein Haufen großer Brocken (Referenz)
    const cs = [[0, 0], [W, 0], [0, H], [W, H]];
    for (const [ex, ey] of cs) {
      for (let j = 0; j < D.cornerPile; j++) {
        const x = ex + (ex ? -1 : 1) * (30 + rnd() * D.band * 0.7), y = ey + (ey ? -1 : 1) * (30 + rnd() * D.band * 0.7);
        if (blocked(x, y, 40)) continue;
        list.push({ kind: j % 3 ? 'boulder' : 'big', v: Math.floor(rnd() * 6), x, y });
      }
    }
    for (const o of O) { // Risse und Geröll um Felsen/Säulen und am Grabenrand (Gelände wirkt eingebettet)
      if (o.kind === 'corner') continue;
      const n = o.block === 'trench' ? 5 : 2;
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

  // ---------- Stimmungsebene (¼ Auflösung): Lichtinsel Mitte, Wolken-Hell/Dunkel, Nebel, Strahlen, kühle Ecken ----------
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
    if (M.center) soft(W / 2, H / 2, Math.max(W, H) * 0.5, M.center, M.centerAlpha || 0.1); // Licht im Raum: Mitte heller
    for (let k = 0; k < 12; k++) soft(rnd() * W, rnd() * H, 280 + rnd() * 380, rnd() < 0.5 ? '#000000' : '#ffffff', rnd() < 0.5 ? 0.1 : 0.03);
    if (M.cool) for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) soft(x, y, 440, M.cool, 0.14);
    for (let k = 0; k < 10; k++) { // Nebel am Rand (in der Mitte kaum)
      const side = k % 4;
      const x = side === 0 ? rnd() * W * 0.15 : side === 1 ? W - rnd() * W * 0.15 : rnd() * W;
      const y = side === 2 ? rnd() * H * 0.15 : side === 3 ? H - rnd() * H * 0.15 : rnd() * H;
      soft(x, y, 300 + rnd() * 220, M.fog, 0.12 + rnd() * 0.06);
    }
    for (const sh of scene.shafts) soft(sh.x, sh.y, 220, M.shaft, 0.10);
    if (L.vibe && L.vibe.corners) for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) soft(x, y, 620, M.vignette, L.vibe.corners); // dunkle Ecken
    const edge = (x0, y0, x1, y1) => { // Randabdunklung zur Felskante (weich, alle vier Seiten)
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, rgba(M.vignette, 0.6));
      gr.addColorStop(1, rgba(M.vignette, 0));
      g.fillStyle = gr;
    };
    edge(0, 0, 0, 300); g.fillRect(0, 0, W, 300);
    edge(0, H, 0, H - 300); g.fillRect(0, H - 300, W, 300);
    edge(0, 0, 300, 0); g.fillRect(0, 0, 300, H);
    edge(W, 0, W - 300, 0); g.fillRect(W - 300, 0, 300, H);
    return c;
  }

  // ---------- Feste Deko und Markierungen (ohne Kollision; gebacken, Bewegtes live) ----------
  function forgeSprite(d, L, P) { // Esse (B1): flache, begehbare Bodengrube, Glut Magenta/Rosa
    const r = d.r;
    const c = canvas(r * 2 + 20, r * 2 + 20);
    const g = c.getContext('2d');
    const cx = r + 10, cy = r + 10;
    g.fillStyle = L.floor.colors[0];
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
    const inner = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r);
    inner.addColorStop(0, 'rgba(0,0,0,0)');
    inner.addColorStop(1, 'rgba(0,0,0,0.45)');
    g.fillStyle = inner;
    g.fill();
    g.strokeStyle = L.floor.joint;
    for (let k = 1; k <= 3; k++) {
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, cy, r * (0.28 + k * 0.2), 0, TAU);
      g.stroke();
    }
    g.strokeStyle = rgba(P.vein, 0.55);
    g.lineWidth = 4;
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8 + 0.2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3);
      g.lineTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86);
      g.stroke();
    }
    g.lineWidth = 3;
    g.strokeStyle = L.floor.light;
    g.beginPath();
    g.arc(cx, cy, r - 1.5, 0, TAU);
    g.stroke();
    return { c, r: r + 10 };
  }

  // Markierungen und feste Deko ins gebackene Bild malen (Weltkoordinaten)
  function paintMarks(g, sc) {
    const L = sc.zone.look, P = sc.zone.palette, F = L.floor;
    const shapePath = (m) => {
      if (m.shape === 'circle') { g.beginPath(); g.arc(m.x, m.y, m.r, 0, TAU); }
      else if (m.shape === 'rect') { g.beginPath(); g.rect(m.x - m.w / 2, m.y - m.h / 2, m.w, m.h); }
      else polyPath(g, m.pts2, m.x, m.y);
    };
    for (const m of sc.marks) {
      switch (m.kind) {
        case 'tide': { // Gezeitenfläche: abgesenkt, nass (dunkler, Wasserfilm in den Fugen), Pegelrand
          shapePath(m);
          g.fillStyle = rgba(L.water.deep, 0.35);
          g.fill();
          g.save();
          g.clip();
          g.strokeStyle = rgba(L.water.caustic, 0.12);
          g.lineWidth = 1;
          const rr = rng(hashStr(m.id));
          for (let k = 0; k < 14; k++) {
            const a = rr() * TAU, d = rr() * (m.r || 120);
            polyPath(g, blobPoints(rr, 8 + rr() * 14, 6, 0.4), m.x + Math.cos(a) * d, m.y + Math.sin(a) * d);
            g.stroke();
          }
          g.restore();
          shapePath(m);
          g.setLineDash([10, 8]);
          g.lineWidth = 2;
          g.strokeStyle = rgba(L.water.lip, 0.35);
          g.stroke();
          g.setLineDash([]);
          break;
        }
        case 'island':
        case 'platform': { // erhöhte Platte: helle Kante oben, Schatten unten
          shapePath(m);
          g.lineWidth = 8;
          g.strokeStyle = rgba(L.ob.shadow, 0.45);
          g.stroke();
          g.save();
          g.translate(0, -2);
          shapePath(m);
          g.lineWidth = 2.5;
          g.strokeStyle = rgba(F.light, 0.55);
          g.stroke();
          g.restore();
          if (m.kind === 'platform' && L.grill) { // Gitterrost (B2 Mitte)
            g.save();
            shapePath(m);
            g.clip();
            g.strokeStyle = rgba(L.grill, 0.55);
            g.lineWidth = 3;
            g.beginPath();
            const r = m.r || Math.max(m.w, m.h) / 2;
            for (let v = -r; v <= r; v += 26) { g.moveTo(m.x + v, m.y - r); g.lineTo(m.x + v, m.y + r); g.moveTo(m.x - r, m.y + v); g.lineTo(m.x + r, m.y + v); }
            g.stroke();
            g.restore();
          }
          break;
        }
        case 'rift': { // Spalte (B3): dunkle Risslinie mit Bruchkanten entlang der Form
          const rr = rng(hashStr(m.id));
          const vert = (m.h || 0) >= (m.w || 0);
          const len = vert ? m.h : m.w;
          g.strokeStyle = rgba(F.joint, 0.95);
          g.lineCap = 'round';
          for (let pass = 0; pass < 2; pass++) {
            g.lineWidth = pass ? 2 : 7;
            g.strokeStyle = pass ? rgba(F.light, 0.25) : rgba(F.joint, 0.9);
            g.beginPath();
            let off = 0;
            for (let s = -len / 2; s <= len / 2; s += 24) {
              off = off * 0.6 + (rr() - 0.5) * m.w * (vert ? 0.5 : 0) + (rr() - 0.5) * (vert ? 0 : m.h * 0.5);
              const x = vert ? m.x + off : m.x + s, y = vert ? m.y + s : m.y + off;
              if (s === -len / 2) g.moveTo(x, y + (pass ? -1 : 0)); else g.lineTo(x, y + (pass ? -1 : 0));
            }
            g.stroke();
          }
          break;
        }
        case 'conduit': { // Leitbahn (B4): Schiene mit Leuchtlinie (gebacken gedämpft, live pulsierend)
          const ang = m.angle || 0;
          g.save();
          g.translate(m.x, m.y);
          g.rotate(ang);
          g.fillStyle = rgba(L.ob.shadow, 0.5);
          g.fillRect(-m.len / 2, -9, m.len, 18);
          g.strokeStyle = rgba(P.vein, 0.65);
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(-m.len / 2, 0);
          g.lineTo(m.len / 2, 0);
          g.stroke();
          g.strokeStyle = rgba(F.light, 0.4);
          g.lineWidth = 1.5;
          g.strokeRect(-m.len / 2, -9, m.len, 18);
          g.restore();
          break;
        }
        case 'rail': { // Schiene (B9): zwei Stahlschienen mit Schwellen und Messingbolzen (flach, begehbar)
          const x0 = m.x - m.w / 2, y0 = m.y - m.h / 2;
          g.fillStyle = rgba(L.ob.shadow, 0.5);
          g.fillRect(x0, y0 - 4, m.w, m.h + 8);
          g.fillStyle = rgba(L.ob.slabSide, 0.9);
          for (let x = x0 + 10; x < x0 + m.w - 10; x += 44) g.fillRect(x, y0 - 2, 14, m.h + 4); // Schwellen
          g.fillStyle = L.ob.slabTop;
          g.fillRect(x0, y0 + 6, m.w, 5);
          g.fillRect(x0, y0 + m.h - 11, m.w, 5);
          g.fillStyle = rgba(L.ob.slabEdge, 0.6);
          g.fillRect(x0, y0 + 6, m.w, 1.5);
          g.fillRect(x0, y0 + m.h - 11, m.w, 1.5);
          g.fillStyle = rgba(L.ob.brass || L.ob.slabEdge, 0.7);
          for (let x = x0 + 17; x < x0 + m.w - 10; x += 44) { g.beginPath(); g.arc(x, y0 + m.h / 2, 2, 0, TAU); g.fill(); }
          break;
        }
        case 'piston': { // Kolbenschlitz (B9, Ruhezustand): vertiefte Rinne in der ausgefahrenen Form, Gelb-Schwarz an den Enden
          const horiz = m.w >= m.h, x0 = m.x - m.w / 2, y0 = m.y - m.h / 2;
          const th = horiz ? m.h : m.w, len = horiz ? m.w : m.h;
          const slot = th * 0.45;
          g.fillStyle = rgba(L.ob.shadow, 0.7);
          if (horiz) g.fillRect(x0, m.y - slot / 2, m.w, slot); else g.fillRect(m.x - slot / 2, y0, slot, m.h);
          g.strokeStyle = rgba(F.light, 0.25);
          g.lineWidth = 1.5;
          if (horiz) { g.beginPath(); g.moveTo(x0, m.y + slot / 2); g.lineTo(x0 + m.w, m.y + slot / 2); g.stroke(); }
          else { g.beginPath(); g.moveTo(m.x + slot / 2, y0); g.lineTo(m.x + slot / 2, y0 + m.h); g.stroke(); }
          const HZ = L.hazard || { color: '#c8b040', alpha: 0.5 };
          const hazard = (u0) => { // Gelb-Schwarz (gedämpft, Deko-Regel: Deckkraft < 60 %)
            for (let k = 0; k < 4; k++) {
              const u = u0 + k * 10;
              g.fillStyle = k % 2 ? rgba('#14151a', 0.6) : rgba(HZ.color, HZ.alpha);
              if (horiz) g.fillRect(x0 + u, m.y - th / 2, 10, th); else g.fillRect(m.x - th / 2, y0 + u, th, 10);
            }
          };
          hazard(0);
          hazard(len - 40);
          if (m.rest === 'split') hazard(len / 2 - 20); // zweigeteilt: Fuge in der Mitte
          break;
        }
        case 'belt': { // Fließband (B9, still): Gummiband mit Rollen an den Kanten, gedämpfte Pfeile zeigen die Richtung
          const x0 = m.x - m.w / 2, y0 = m.y - m.h / 2;
          g.fillStyle = rgba('#15171b', 0.85);
          g.fillRect(x0, y0, m.w, m.h);
          g.fillStyle = rgba(L.ob.slabSide, 0.9);
          g.fillRect(x0, y0 - 6, m.w, 8);
          g.fillRect(x0, y0 + m.h - 2, m.w, 8);
          g.fillStyle = rgba(L.ob.slabEdge, 0.4);
          for (let x = x0 + 8; x < x0 + m.w; x += 36) { g.fillRect(x, y0 - 5, 3, 6); g.fillRect(x, y0 + m.h - 1, 3, 6); } // Rollen
          g.strokeStyle = rgba('#2a2d33', 0.9); // Querrillen
          g.lineWidth = 2;
          for (let x = x0 + 18; x < x0 + m.w; x += 24) { g.beginPath(); g.moveTo(x, y0 + 4); g.lineTo(x, y0 + m.h - 4); g.stroke(); }
          const dir = m.dir === 'west' ? -1 : 1;
          g.strokeStyle = rgba(L.ob.slabEdge, 0.3);
          g.lineWidth = 6;
          g.lineCap = 'round';
          for (let x = x0 + 90; x < x0 + m.w - 60; x += 180) {
            g.beginPath();
            g.moveTo(x - dir * 22, m.y - m.h * 0.22); g.lineTo(x + dir * 10, m.y); g.lineTo(x - dir * 22, m.y + m.h * 0.22);
            g.stroke();
          }
          break;
        }
        case 'mount': { // Geschütz-Sockel (B9): runde Grundplatte mit Bolzenkranz (das Geschütz selbst kommt mit T3, N5)
          g.fillStyle = rgba(L.ob.shadow, 0.5);
          g.beginPath(); g.arc(m.x + 3, m.y + 4, m.r + 6, 0, TAU); g.fill();
          g.fillStyle = L.ob.slabSide;
          g.beginPath(); g.arc(m.x, m.y, m.r, 0, TAU); g.fill();
          g.strokeStyle = rgba(L.ob.slabEdge, 0.6);
          g.lineWidth = 3;
          g.beginPath(); g.arc(m.x, m.y, m.r - 5, 0, TAU); g.stroke();
          g.fillStyle = rgba(L.ob.brass || L.ob.slabEdge, 0.8);
          for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.beginPath(); g.arc(m.x + Math.cos(a) * (m.r - 12), m.y + Math.sin(a) * (m.r - 12), 2.4, 0, TAU); g.fill(); }
          g.fillStyle = rgba(L.ob.outline, 0.7);
          g.beginPath(); g.arc(m.x, m.y, m.r * 0.32, 0, TAU); g.fill();
          break;
        }
        default: break; // spot, rest, whirl, echo: unsichtbare Kennungen; fragment/bridge: paintFragments (B10)
      }
    }
    for (const d of sc.decoData) {
      switch (d.kind) {
        case 'portal': { // Portalring (B5): Silberring mit Runenpunkten; Schein live
          g.lineWidth = 10;
          g.strokeStyle = rgba(L.ob.shadow, 0.6);
          g.beginPath();
          g.arc(d.x, d.y, d.r, 0, TAU);
          g.stroke();
          g.lineWidth = 3;
          g.strokeStyle = rgba(P.core, 0.55);
          g.stroke();
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * TAU;
            g.fillStyle = rgba(P.core, 0.6);
            g.beginPath();
            g.arc(d.x + Math.cos(a) * (d.r - 10), d.y + Math.sin(a) * (d.r - 10), 2.5, 0, TAU);
            g.fill();
          }
          break;
        }
        case 'fall': { // Wasserfall (B2) an der Wand: Fels nass, Becken darunter ist Wasser (Gelände); Bänder live
          const grd = g.createLinearGradient(0, d.y - d.h / 2, 0, d.y + d.h / 2);
          grd.addColorStop(0, rgba(L.water.deep, 0.9));
          grd.addColorStop(1, rgba(L.water.mid, 0.5));
          g.fillStyle = grd;
          g.fillRect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h);
          break;
        }
        case 'ruin': { // Ruinenrest (B2): Mauerstumpf, flach (Deko, begehbar)
          const rr = rng(hashStr(d.id || 'ruin' + d.x));
          g.strokeStyle = rgba(L.ob.slabEdge, 0.5);
          g.lineWidth = 10;
          g.beginPath();
          g.moveTo(d.x - d.r, d.y + (rr() - 0.5) * 20);
          g.lineTo(d.x + (rr() - 0.5) * 30, d.y - d.r * 0.6);
          g.lineTo(d.x + d.r * 0.8, d.y + (rr() - 0.5) * 30);
          g.stroke();
          g.strokeStyle = rgba(L.ob.outline, 0.5);
          g.lineWidth = 2;
          g.stroke();
          break;
        }
        case 'runestone': { // Runenstein (B3): flacher Stein mit Leitform, fahl
          g.fillStyle = rgba(L.ob.rockSide, 0.9);
          g.beginPath();
          g.ellipse(d.x, d.y, d.r, d.r * 0.8, 0.3, 0, TAU);
          g.fill();
          g.strokeStyle = rgba(P.core, 0.5);
          g.lineWidth = 2;
          RUNES[sc.zoneId] && RUNES[sc.zoneId](g, d.x, d.y, d.r * 0.55);
          break;
        }
        case 'scorch': { // Brandfleck (B4) unter Spulen: dunkel, feiner Cyan-Saum
          const gr = g.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
          gr.addColorStop(0, rgba(L.ob.shadow, 0.6));
          gr.addColorStop(0.8, rgba(L.ob.shadow, 0.2));
          gr.addColorStop(1, rgba(L.ob.shadow, 0));
          g.fillStyle = gr;
          g.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
          break;
        }
        case 'moon': { // Mondfleck (B5): blasser Silberschein am Boden
          G.drawKit.groundGlow(g, d.x, d.y, d.r, P.vein, L.moonAlpha !== undefined ? L.moonAlpha : 0.14); // 4a: B5 0,05 (Daten)
          break;
        }
        default: break;
      }
    }
  }

  // Gebackener Boden (statische Ebene): Boden, Stimmung, Esse, Markierungen/Deko, Rand-Deko, Runen.
  // EIN geteiltes Bild für die gerade gezeichnete Szene; neu nur beim Raumwechsel – nie bei Geländeänderungen.
  const bake = { c: null, owner: null };
  // Ein Setzstück zeichnen (Zufall fest je seed) – auch für den Farbregel-Test (G.roomPainter.drawProp)
  function drawProp(g, zone, kind, x, y, rot, s, seed) {
    const V = zone.look.vibe;
    if (!V || !V.props) return; // Setzstücke gibt es nur in Bereichen mit vibe (wie _runeSprite)
    g.save();
    g.lineJoin = 'round';
    g.translate(x, y);
    g.rotate(rot);
    g.scale(s * PROP_SCALE, s * PROP_SCALE);
    propShape(g, kind, V.props, rng(seed), zone.palette);
    g.restore();
  }
  // Setzstücke ins gebackene Bild: flach, ohne Schattenwurf (T2 Teil 4a – Schatten und Höhe gehören den Hindernissen)
  function paintProps(g, sc) {
    for (const p of sc.props) drawProp(g, sc.zone, p.kind, p.x, p.y, p.rot, p.s, hashStr(sc.zoneId + ':' + (p.id || p.kind) + ':' + p.x + ',' + p.y));
  }

  // Zahnrad (B9, deco 'gear'): Zahnkranz, Speichen, Nabe; Boden-Zahnrad (floor) dunkler und vertieft, Wand-Zahnrad heller
  function gearSprite(d, L) {
    const r = d.r, S = Math.ceil(r * 2 + 12), c = canvas(S, S), g = c.getContext('2d'), cx = S / 2, cy = S / 2, O = L.ob;
    const n = Math.max(14, Math.round(r / 7));
    g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, q = i % 2 ? r * 0.88 : r; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    g.closePath();
    g.fillStyle = d.floor ? tone(O.slabSide, 0.85) : O.slabSide;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = rgba(O.outline, 0.85);
    g.stroke();
    g.lineWidth = 2.5;
    g.strokeStyle = rgba(d.floor ? O.slabSide : O.slabTop, 0.8);
    g.beginPath(); g.arc(cx, cy, r * 0.72, 0, TAU); g.stroke();
    g.lineWidth = r * 0.1; // Speichen
    g.strokeStyle = d.floor ? tone(O.slabSide, 0.7) : tone(O.slabTop, 0.8);
    g.beginPath();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.moveTo(cx + Math.cos(a) * r * 0.22, cy + Math.sin(a) * r * 0.22); g.lineTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7); }
    g.stroke();
    g.fillStyle = O.brass ? rgba(O.brass, d.floor ? 0.55 : 0.85) : O.slabTop; // Nabe Messing
    g.beginPath(); g.arc(cx, cy, r * 0.2, 0, TAU); g.fill();
    g.fillStyle = O.outline;
    g.beginPath(); g.arc(cx, cy, r * 0.07, 0, TAU); g.fill();
    return c;
  }

  // ---------- Bröckelnde Kanten (T4 A4, art-director): Randstück = Polygon an der Wand; alles beim Raumaufbau vorbereitet ----------
  // pts (Welt, flach), ins (3 px nach innen), Risse (3 Hauptlinien von der Wand + 2 Abzweige) als Punktlisten mit kumulierten Längen.
  const CR_W = '#eef3ff', CR_DARK = '#020205', CR_COBALT = '#4d6bff', CR_CRACK = '#a9c0ff', CR_LIP = '#4d5a9a';
  const CR_DASH = [10, 6], CR_NODASH = [];
  function crumblePiece(m, W, H) {
    const n = m.pts.length / 2, pts = new Float32Array(m.pts.length), ins = new Float32Array(m.pts.length);
    let cx = 0, cy = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const x = m.x + m.pts[2 * i], y = m.y + m.pts[2 * i + 1];
      pts[2 * i] = x; pts[2 * i + 1] = y; cx += x / n; cy += y / n;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    for (let i = 0; i < n; i++) { // Innenlinie: 3 px zur Mitte des Stücks
      const dx = cx - pts[2 * i], dy = cy - pts[2 * i + 1], d = Math.sqrt(dx * dx + dy * dy) || 1;
      ins[2 * i] = pts[2 * i] + (dx / d) * 3; ins[2 * i + 1] = pts[2 * i + 1] + (dy / d) * 3;
    }
    const side = m.side || (cy < H * 0.25 ? 'n' : cy > H * 0.75 ? 's' : cx < W / 2 ? 'w' : 'o');
    const nx = side === 'w' ? 1 : side === 'o' ? -1 : 0, ny = side === 'n' ? 1 : side === 's' ? -1 : 0; // nach innen
    // Risse: Startpunkte an der Wand (Raumkante), laufen in 5 Schritten nach innen bis ≈ 85 % der Tiefe
    const rr = rng(hashStr(m.id + ':riss'));
    const along = nx ? [y0, y1] : [x0, x1];
    const wall = side === 'n' ? 0 : side === 's' ? H : side === 'w' ? 0 : W;
    const depth = nx ? (side === 'w' ? x1 : W - x0) : (side === 'n' ? y1 : H - y0);
    const lines = [], starts = [0, 0.15, 0.3, 0.4, 0.5]; // Startzeit je Linie (Anteil der Warnzeit)
    const mk = (ax, ay, len, steps, wob) => {
      const q = [ax, ay];
      let x = ax, y = ay;
      for (let s = 0; s < steps; s++) {
        const j = (rr() - 0.5) * wob;
        x += nx * (len / steps) + (nx ? 0 : j); y += ny * (len / steps) + (ny ? 0 : j);
        q.push(x, y);
      }
      return q;
    };
    for (let j = 0; j < 3; j++) {
      const a = along[0] + (along[1] - along[0]) * (0.25 + 0.25 * j + (rr() - 0.5) * 0.08);
      lines.push(nx ? mk(wall, a, depth * 0.85, 5, 34) : mk(a, wall, depth * 0.85, 5, 34));
    }
    for (let j = 0; j < 2; j++) { // Abzweige an Linie 1 und 2 (Mitte), schräg
      const L = lines[j + 1], k = 4;
      const bx = L[k], by = L[k + 1], t = (j ? 1 : -1) * (30 + rr() * 20);
      const q = [bx, by];
      for (let s = 1; s <= 3; s++) q.push(bx + (nx ? s * depth * 0.1 : s * t / 3), by + (ny ? s * depth * 0.1 : s * t / 3));
      lines.push(q);
    }
    const cracks = lines.map((q, j) => {
      const P = new Float32Array(q), cum = new Float32Array(q.length / 2);
      for (let i = 1; i < cum.length; i++) cum[i] = cum[i - 1] + Math.hypot(P[2 * i] - P[2 * i - 2], P[2 * i + 1] - P[2 * i - 1]);
      return { P, cum, start: starts[j] };
    });
    // Bruchkante: nur die Innenseite (Punkte, die weiter als 30 px von der Wand liegen) – Saum + Kobalt-Funken an den Zacken
    const edgeIdx = [];
    for (let i = 0; i < n; i++) {
      const x = pts[2 * i], y = pts[2 * i + 1];
      const dw = side === 'n' ? y : side === 's' ? H - y : side === 'w' ? x : W - x;
      if (dw > 30) edgeIdx.push(i);
    }
    const sparks = new Float32Array(8);
    for (let s = 0; s < 4 && edgeIdx.length; s++) { const i = edgeIdx[Math.floor(((s + 0.5) / 4) * edgeIdx.length)]; sparks[2 * s] = pts[2 * i]; sparks[2 * s + 1] = pts[2 * i + 1]; }
    // Rissnarben auf dem Restboden: je Hauptlinie ab dem nächsten Bruchkanten-Punkt 2 kurze Stücke nach innen
    const scars = new Float32Array(18);
    for (let j = 0; j < 3; j++) {
      const L = lines[j], ex = L[L.length - 2], ey = L[L.length - 1];
      let bi = -1, bd = Infinity;
      for (const i of edgeIdx) { const d = (pts[2 * i] - ex) ** 2 + (pts[2 * i + 1] - ey) ** 2; if (d < bd) { bd = d; bi = i; } }
      const sx = bi >= 0 ? pts[2 * bi] : ex, sy = bi >= 0 ? pts[2 * bi + 1] : ey;
      const j1 = (j - 1) * 14 + (rr() - 0.5) * 10, j2 = (j - 1) * 26 + (rr() - 0.5) * 12; // auseinander (keine Raute)
      scars.set([sx, sy, sx + nx * 18 + (nx ? 0 : j1), sy + ny * 18 + (ny ? 0 : j1), sx + nx * 36 + (nx ? 0 : j2), sy + ny * 36 + (ny ? 0 : j2)], 6 * j);
    }
    return { id: m.id, side, nx, ny, cx, cy, x0, y0, x1, y1, pts, ins, cracks, edge: Int16Array.from(edgeIdx), sparks, scars, img: null };
  }
  function crumblePath(ctx, P, dx, dy) {
    ctx.beginPath();
    ctx.moveTo(P[0] + dx, P[1] + dy);
    for (let i = 2; i < P.length; i += 2) ctx.lineTo(P[i] + dx, P[i + 1] + dy);
    ctx.closePath();
  }
  function crackPath(ctx, C, k, dx, dy) { // Teilstück der Risslinie (k = Anteil der Länge)
    const P = C.P, cum = C.cum, lim = cum[cum.length - 1] * k;
    ctx.moveTo(P[0] + dx, P[1] + dy);
    for (let i = 1; i < cum.length; i++) {
      if (cum[i] <= lim) { ctx.lineTo(P[2 * i] + dx, P[2 * i + 1] + dy); continue; }
      const f = (lim - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      ctx.lineTo(P[2 * i - 2] + (P[2 * i] - P[2 * i - 2]) * f + dx, P[2 * i - 1] + (P[2 * i + 1] - P[2 * i - 1]) * f + dy);
      return;
    }
  }
  function bakeCrumble(c, src) { // Bodenbild des Stücks (Ausschnitt aus dem gebackenen Boden, nur innerhalb des Raums)
    const x0 = Math.max(0, Math.floor(c.x0)), y0 = Math.max(0, Math.floor(c.y0));
    const x1 = Math.min(src.width, Math.ceil(c.x1)), y1 = Math.min(src.height, Math.ceil(c.y1));
    if (x1 <= x0 || y1 <= y0) { c.img = null; return; }
    const cv = c.img && c.img.width === x1 - x0 && c.img.height === y1 - y0 ? c.img : canvas(x1 - x0, y1 - y0);
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    crumblePath(g, c.pts, -x0, -y0);
    g.save();
    g.clip();
    g.drawImage(src, x0, y0, cv.width, cv.height, 0, 0, cv.width, cv.height);
    g.restore();
    c.img = cv; c.ix = x0; c.iy = y0;
  }
  // Warnung (Zustand 1): Abdunkeln, wachsende Risse, Zittern, Kontur (dunkel + weiß gestrichelt, wandernd), Kobalt-Innenlinie,
  // letzte 0,5 s: Kontur durchgehend weiß, Strich zur Raummitte. Hebt sich vom dunklen Boden, den Rissfarben und den Gegner-Warnungen ab.
  function drawCrumbleWarn(ctx, c, t, dur, time, W, H) {
    const k = Math.min(1, t / dur), last = dur - t < 0.5;
    let ox = 0, oy = 0;
    if (!calm && k >= 0.5) { const a = last ? 1.8 : 0.8; ox = Math.sin(time * 53 + c.cx) * a; oy = Math.cos(time * 47 + c.cy) * a; }
    if ((ox || oy) && c.img) { ctx.globalAlpha = 0.5; ctx.drawImage(c.img, c.ix + ox, c.iy + oy); ctx.globalAlpha = 1; } // Zittern (halb, kein doppelter Streifen)
    crumblePath(ctx, c.pts, ox, oy);
    ctx.fillStyle = CR_DARK;
    ctx.globalAlpha = last ? 0.7 : 0.55 * k;
    ctx.fill();
    if (!calm) { ctx.fillStyle = CR_COBALT; ctx.globalAlpha = 0.1 + 0.04 * Math.sin(time * 9.42); ctx.fill(); } // Kobalt-Puls 1,5 Hz (art-director)
    ctx.globalAlpha = 1;
    ctx.save();
    crumblePath(ctx, c.pts, ox, oy);
    ctx.clip(); // Risse bleiben im Stück
    ctx.beginPath(); // Risse: dunkle Fuge, dann heller Kern
    for (let j = 0; j < c.cracks.length; j++) {
      const C = c.cracks[j], q = Math.max(0, Math.min(1, (k - C.start) / 0.55));
      if (q > 0) crackPath(ctx, C, 1 - (1 - q) * (1 - q), ox, oy);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = CR_DARK;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = k >= 0.6 ? CR_W : CR_CRACK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    crumblePath(ctx, c.ins, ox, oy);
    ctx.strokeStyle = CR_COBALT;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 2;
    ctx.stroke();
    crumblePath(ctx, c.pts, ox, oy);
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = CR_DARK;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.globalAlpha = last ? 1 : 0.7 + 0.3 * k;
    ctx.strokeStyle = CR_W;
    ctx.lineWidth = 2.5;
    if (!last) { ctx.setLineDash(CR_DASH); ctx.lineDashOffset = calm ? 0 : -time * 40; }
    ctx.stroke();
    ctx.setLineDash(CR_NODASH);
    ctx.lineDashOffset = 0;
    if (last && !calm) { // Strich zur Raummitte: wohin man ausweicht
      const sx = c.cx + c.nx * (c.x1 - c.x0) * 0.25 * Math.abs(c.nx), sy = c.cy + c.ny * (c.y1 - c.y0) * 0.25 * Math.abs(c.ny);
      const ex = sx + c.nx * 110, ey = sy + c.ny * 110, px = -c.ny * 10, py = c.nx * 10; // Pfeil zur Raummitte
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = CR_W;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.moveTo(ex - c.nx * 10 + px, ey - c.ny * 10 + py);
      ctx.lineTo(ex, ey);
      ctx.lineTo(ex - c.nx * 10 - px, ey - c.ny * 10 - py);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // Bruchkante (nach dem Fall): dunkler Saum + Kante in Lippenfarbe, Rissnarben, vier ruhige Kobalt-Funken
  function drawCrumbleEdge(ctx, c, time) {
    const P = c.pts, E = c.edge, n = P.length / 2;
    ctx.beginPath();
    for (let j = 0; j < E.length; j++) {
      const i = E[j], prev = j > 0 ? E[j - 1] : -9;
      if (prev === i - 1 || (j > 0 && prev === n - 1 && i === 0)) ctx.lineTo(P[2 * i], P[2 * i + 1]);
      else ctx.moveTo(P[2 * i], P[2 * i + 1]);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = CR_DARK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = CR_LIP;
    ctx.lineWidth = 2;
    ctx.stroke();
    const S = c.scars;
    ctx.beginPath();
    for (let j = 0; j < 18; j += 6) { ctx.moveTo(S[j], S[j + 1]); ctx.lineTo(S[j + 2], S[j + 3]); ctx.lineTo(S[j + 4], S[j + 5]); }
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = CR_CRACK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = CR_COBALT;
    for (let s = 0; s < 8; s += 2) {
      if (!c.sparks[s] && !c.sparks[s + 1]) continue;
      ctx.globalAlpha = calm ? 0.75 : 0.75 + 0.15 * Math.sin(time * 2.2 + s);
      ctx.fillRect(c.sparks[s] - 2, c.sparks[s + 1] - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  }
  // Fall (Zustand 2, 0,45 s): Bodenbild kippt zur Mitte (≤ 6°), schrumpft auf 0,92, dunkelt ab und blendet aus (ease-in);
  // „Weniger Effekte“: nur Überblendung 0,15 s
  function drawCrumbleFall(ctx, c, t, time) {
    drawCrumbleEdge(ctx, c, time);
    if (!c.img) return;
    if (calm) {
      const a = 1 - t / 0.15;
      if (a <= 0) return;
      ctx.globalAlpha = a;
      ctx.drawImage(c.img, c.ix, c.iy);
      ctx.globalAlpha = 1;
      return;
    }
    const f = Math.min(1, t / 0.45), a = 1 - f * f;
    if (a <= 0) return;
    const px = c.nx ? (c.nx > 0 ? c.x0 : c.x1) : c.cx, py = c.ny ? (c.ny > 0 ? c.y0 : c.y1) : c.cy; // Drehpunkt an der Wand
    const ang = 6 * (Math.PI / 180) * f * (c.nx + c.ny >= 0 ? 1 : -1), s = 1 - 0.08 * f;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.scale(s, s);
    ctx.translate(-px, -py);
    ctx.globalAlpha = a;
    ctx.drawImage(c.img, c.ix, c.iy);
    crumblePath(ctx, c.pts, 0, 0);
    ctx.fillStyle = CR_DARK;
    ctx.globalAlpha = a * f;
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function bakeGround(sc) {
    const W = sc.w, H = sc.h;
    if (!bake.c || bake.c.width !== W || bake.c.height !== H) bake.c = canvas(W, H);
    const g = bake.c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    paintFloor(g, sc);
    if (sc.rift) paintFragments(g, sc); // B10: Mosaik der Bereiche + Bruchlinien (Fragmente)
    paintMarks(g, sc);
    paintBakedChasms(g, sc);
    if (sc.props.length) paintProps(g, sc); // vor der Stimmungsebene: Setzstücke werden mit dem Boden abgedunkelt (Nebel, Ecken)
    g.drawImage(sc.mood, 0, 0, W, H);
    for (let i = 0; i < sc.forges.length; i++) {
      const f = sc.forges[i];
      g.drawImage(f.s.c, f.x - f.s.r, f.y - f.s.r);
    }
    const D = sc.decoSprites;
    for (let i = 0; i < sc.deco.length; i++) {
      const d = sc.deco[i];
      const set = D[d.kind];
      if (!set || !set.length) continue;
      const s = set[d.v % set.length];
      g.drawImage(s, d.x - s.width / 2, d.y - s.height / 2);
    }
    for (let i = 0; i < sc.runes.length; i++) g.drawImage(sc.runeSprite, sc.runes[i].x - 66, sc.runes[i].y - 66);
    for (let i = 0; i < sc.crumble.length; i++) bakeCrumble(sc.crumble[i], bake.c); // Bodenbild je Randstück (für den Fall, T4 A4) – nur beim Raumaufbau, solange alle heil sind
    bake.owner = sc;
    stats.bakes++;
  }


  // ---------- B10 Bruch-Arena (T2 Teil 4b, Vorgrath Phase 3/4): Geometrie aus room.rift (nur Daten → Formen) ----------
  // Fragmente: Mitte frag-0 (Kreis r center.r) + 6 Keile (r inner…outer, Mittelwinkel angle, Lücken gap = Bänder parallel zur
  // Trennlinie) + Stege (Breite bridge, radial). Gräben (kind 'chasm', alle über G.obstacles):
  //   rand-*   fester Randring ab r rim bis zur Raumkante (baked: ins gebackene Bild, Teil des Raums schon in Phase 1/2)
  //   bruch-ring-i  Ring zwischen Mitte und Keilen, von Steg i bis Steg i+1 (dreht nur mit der gemeinsamen Drift)
  //   bruch-keil-i  „Hülle“ um Keil i (Innenstreifen strip, beide Halbbänder + overlap über die Trennlinie, Außenstreifen bis
  //                 reach), Schlitz am Steg; driftet starr mit dem Keil (Drehung um die Mitte + radial entlang des Mittelwinkels).
  //                 Überlappungen schließen jede Lücke im Drift-Bereich; nur die Keilkante ist sichtbar (vis) und trägt den Saum.
  // Rückgabe in Raum-Daten-Form (relativ zur Raummitte): { fragments, bridges, rim, pieces }; anchor = Keil-Index (0 = nur Drehung).
  function riftLayout(R, W, H) {
    const D = Math.PI / 180, hg = R.gap / 2, hb = R.bridge / 2;
    const P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
    const arc = (out, r, a0, a1, step) => { const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (step || 4 * D))); for (let i = 0; i <= n; i++) out.push(P(r, a0 + (a1 - a0) * i / n)); };
    // Punkt auf der Parallelen zum Strahl ang im Abstand off (positiv = Richtung wachsender Winkel) mit Abstand r zur Mitte
    const par = (ang, off, r) => { const t = Math.sqrt(Math.max(0, r * r - off * off)); return [t * Math.cos(ang) - off * Math.sin(ang), t * Math.sin(ang) + off * Math.cos(ang)]; };
    const angOf = (q) => Math.atan2(q[1], q[0]);
    const norm = (a, ref) => { while (a - ref > Math.PI) a -= 2 * Math.PI; while (a - ref < -Math.PI) a += 2 * Math.PI; return a; };
    const line = (out, ang, off, r0, r1) => { const n = Math.max(1, Math.ceil(Math.abs(r1 - r0) / 60)); for (let i = 0; i <= n; i++) out.push(par(ang, off, r0 + (r1 - r0) * i / n)); };
    const arcBetween = (out, r, q0, q1, ref) => arc(out, r, norm(angOf(q0), ref), norm(angOf(q1), ref));
    // absolute Punkte → { x, y, points relativ }; v (optional) = Sichtbarkeit der Kante ab Punkt j. Doppelte Punkte: die Kante
    // gehört zum späteren Punkt (Übergang zwischen zwei Teilstücken)
    const shape = (abs, extra, v) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const q of abs) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const cx = Math.round((x0 + x1) / 2), cy = Math.round((y0 + y1) / 2);
      const pts = [], vis = [];
      for (let i = 0; i < abs.length; i++) {
        const q = abs[i], a = [Math.round((q[0] - cx) * 10) / 10, Math.round((q[1] - cy) * 10) / 10], l = pts[pts.length - 1];
        if (l && l[0] === a[0] && l[1] === a[1]) { vis[vis.length - 1] = v ? v[i] : 1; continue; }
        pts.push(a); vis.push(v ? v[i] : 1);
      }
      const f = pts[0], l = pts[pts.length - 1];
      if (pts.length > 1 && f[0] === l[0] && f[1] === l[1]) { pts.pop(); vis.pop(); }
      const o = Object.assign({ shape: 'poly', x: cx, y: cy, points: pts, smooth: 0 }, extra);
      if (v) o.vis = vis;
      return o;
    };
    const fragments = [], bridges = [], pieces = [], rim = [];
    fragments.push({ id: R.center.id, kind: 'fragment', shape: 'circle', x: 0, y: 0, r: R.center.r, floors: R.center.floors });
    const F = R.fragments, n = F.length;
    for (let i = 0; i < n; i++) {
      const f = F[i], phi = f.angle * D, bp = phi + Math.PI / n, bm = phi - Math.PI / n;
      // Keil: Kanten = Parallelen zu den Trennlinien im Abstand hg (Richtung Keil)
      const k = [];
      const eM = (r) => par(bm, hg, r), eP = (r) => par(bp, -hg, r);
      arcBetween(k, R.inner, eM(R.inner), eP(R.inner), phi);
      line(k, bp, -hg, R.inner, R.outer);
      arcBetween(k, R.outer, eP(R.outer), eM(R.outer), phi);
      line(k, bm, hg, R.outer, R.inner);
      fragments.push(shape(k, { id: f.id, kind: 'fragment', floor: f.floor, seam: f.seam, angle: f.angle }));
      bridges.push(shape([par(phi, -hb, R.center.r - 8), par(phi, -hb, R.inner + 8), par(phi, hb, R.inner + 8), par(phi, hb, R.center.r - 8)],
        { id: f.bridge, kind: 'bridge', angle: f.angle }));
      // Hülle um den Keil (Schlitzpolygon): außen = Innenstreifen + Bänder über die Trennlinie + Außenstreifen, innen = Keilumriss
      const r0 = R.inner - R.strip, h = [], vis = [];
      const push = (list, v) => { for (let j = 0; j < list.length; j++) { h.push(list[j]); vis.push(v); } };
      const seg = [];
      const sP = (r) => par(phi, hb, r), sM = (r) => par(phi, -hb, r);
      const oP = (r) => par(bp, R.overlap, r), oM = (r) => par(bm, -R.overlap, r);
      arcBetween(seg, r0, sP(r0), oP(r0), phi); line(seg, bp, R.overlap, r0, R.reach); arcBetween(seg, R.reach, oP(R.reach), oM(R.reach), phi);
      line(seg, bm, -R.overlap, R.reach, r0); arcBetween(seg, r0, oM(r0), sM(r0), phi);
      push(seg, 0);
      const inn = [];
      line(inn, phi, -hb, r0, R.inner); arcBetween(inn, R.inner, sM(R.inner), eM(R.inner), phi); line(inn, bm, hg, R.inner, R.outer);
      arcBetween(inn, R.outer, eM(R.outer), eP(R.outer), phi); line(inn, bp, -hg, R.outer, R.inner); arcBetween(inn, R.inner, eP(R.inner), sP(R.inner), phi);
      line(inn, phi, hb, R.inner, r0);
      push(inn, 1);
      pieces.push(shape(h, { id: 'bruch-keil-' + (i + 1), kind: 'chasm', anchor: i + 1, seam: R.seams[f.seam] }, vis));
      // Ring zwischen Steg i und Steg i+1 (Innenkante = Rand der Mitte und Stegkanten sichtbar)
      const g2 = F[(i + 1) % n], phi2 = g2.angle * D;
      const rg = [];
      const rv = [];
      const a = []; arcBetween(a, R.center.r, par(phi, hb, R.center.r), par(phi2, -hb, R.center.r), bp);
      for (const q of a) { rg.push(q); rv.push(1); }
      const b = []; line(b, phi2, -hb, R.center.r, R.inner);
      for (const q of b) { rg.push(q); rv.push(1); } // Stegkante (sichtbar)
      const c = []; arcBetween(c, R.inner, par(phi2, -hb, R.inner), par(phi, hb, R.inner), bp);
      for (const q of c) { rg.push(q); rv.push(0); }
      const d2 = []; line(d2, phi, hb, R.inner, R.center.r);
      for (const q of d2) { rg.push(q); rv.push(1); }
      pieces.push(shape(rg, { id: 'bruch-ring-' + (i + 1), kind: 'chasm', anchor: 0 }, rv));
    }
    // fester Randring: vier Viertel (Bogen r rim → Raumkante + 30)
    const E = Math.max(W, H) / 2 + 30;
    const names = ['rand-so', 'rand-sw', 'rand-nw', 'rand-no'];
    for (let qd = 0; qd < 4; qd++) {
      const a0 = qd * Math.PI / 2, a1 = a0 + Math.PI / 2;
      const pts = [];
      arc(pts, R.rim, a0, a1, 3 * D);
      const sx = Math.round(Math.cos(a1)), sy = Math.round(Math.sin(a1)), tx = Math.round(Math.cos(a0)), ty = Math.round(Math.sin(a0));
      pts.push([sx * E, sy * E], [(sx + tx) * E, (sy + ty) * E], [tx * E, ty * E]);
      rim.push(shape(pts, { id: names[qd], kind: 'chasm', baked: true, edge: true }, pts.map((q, j) => (j < pts.length - 4 ? 1 : 0))));
    }
    return { fragments, bridges, rim, pieces };
  }

  // B10: Fragmente als gedämpftes Mosaik der anderen Bereiche (deren Boden-Maler, in der Fragmentform) + dunkle Bruchlinien.
  // Nur beim Backen (Raumwechsel). Böden: Daten rift.fragments[].floor / center.floors (Bereichs-Kennungen aus towerRooms).
  function paintFragments(g, sc) {
    const Rf = sc.rift, L = sc.zone.look, mute = L.mosaic || { color: '#0b0818', alpha: 0.45, line: '#06040f', glow: '#e6d8ff' };
    const floorIn = (zid, path, x0, y0, w, h, seed) => {
      const Z = G.towerRooms && G.towerRooms[zid];
      if (!Z) return;
      const fake = { zone: Z, w, h, plates: floorPlates(w, h, Z.look.floor, rng(seed)) };
      g.save();
      path();
      g.clip();
      g.translate(x0, y0);
      paintFloor(g, fake);
      g.restore();
    };
    for (const m of Rf.fragments) {
      if (m.shape === 'circle') { // Mitte: drei Drittel (Böden B7/B8/B9)
        const fl = m.floors || [];
        for (let i = 0; i < fl.length; i++) {
          const a0 = -Math.PI / 2 + (i * TAU) / fl.length, a1 = a0 + TAU / fl.length;
          floorIn(fl[i], () => { g.beginPath(); g.moveTo(m.x, m.y); g.arc(m.x, m.y, m.r, a0, a1); g.closePath(); }, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2, hashStr(m.id + i));
        }
      } else {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const q of m.pts2) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        floorIn(m.floor, () => polyPath(g, m.pts2, m.x, m.y), m.x + x0, m.y + y0, x1 - x0, y1 - y0, hashStr(m.id));
      }
      // dämpfen (Mosaik bleibt erkennbar, Chaos-Boden dominiert)
      g.save();
      if (m.shape === 'circle') { g.beginPath(); g.arc(m.x, m.y, m.r, 0, TAU); } else polyPath(g, m.pts2, m.x, m.y);
      if (mute.desat) { // Sättigung senken (Grau im Modus saturation), nur beim Backen
        g.globalCompositeOperation = 'saturation';
        g.fillStyle = rgba('#808080', mute.desat);
        g.fill();
        g.globalCompositeOperation = 'source-over';
      }
      g.fillStyle = rgba(mute.color, mute.alpha);
      g.fill();
      g.restore();
    }
    // Bruchlinien: dunkle, leicht gezackte Linie um jedes Fragment und jeden Steg (zeigen die spätere Teilung)
    const rr = rng(hashStr(sc.room.id + ':bruch'));
    for (const m of [...Rf.fragments, ...Rf.bridges]) {
      const pts = m.shape === 'circle' ? circlePts(m.r, 64) : m.pts2;
      for (let pass = 0; pass < 2; pass++) {
        g.beginPath();
        for (let i = 0; i <= pts.length; i++) {
          const q = pts[i % pts.length], j = pass ? 0 : (rr() - 0.5) * 5;
          const x = m.x + q[0] + j, y = m.y + q[1] + j;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.lineWidth = pass ? 1.2 : 5;
        g.strokeStyle = pass ? rgba(mute.glow, 0.14) : rgba(mute.line, 0.85);
        g.stroke();
      }
    }
  }

  class RoomScene {
    constructor(zone, room, zoneId) {
      this.zone = zone;
      this.room = room;
      this.zoneId = zoneId;
      if (cache.zoneId !== zoneId) cacheReset(zoneId); // Bereichswechsel: Bilder des alten Bereichs freigeben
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
      const toWorld = (o) => {
        const base = { id: o.id || null, kind: o.kind, block: (kinds[o.kind] || kinds.pillar).block, shape: o.shape, x: o.x + ox, y: o.y + oy };
        if (o.lit !== undefined) base.lit = o.lit;                   // B5-Laterne: Zustand an/aus (T2 Teil 4b)
        if (o.swallowedBy) base.swallowedBy = o.swallowedBy;        // B3-Sockel: verschwindet mit diesem Riss (T4)
        for (const key of ['baked', 'edge', 'vis', 'seam', 'anchor', 'floor', 'floors', 'angle']) if (o[key] !== undefined) base[key] = o[key]; // B10
        if (o.shape === 'rect') { base.w = o.w; base.h = o.h; }
        else if (o.shape === 'poly') {
          const sm = G.terrain.smooth(o.points, o.smooth || 0);
          base.pts2 = sm;
          base.pts = sm.flatMap((p) => p);
        } else base.r = o.r;
        return base;
      };
      // B10 (room.rift): fester Randring kommt zu den Hindernissen, Fragmente/Stege zu den Markierungen, Bruchstücke
      // (Phase 3/4) bleiben vorbereitet (riftDefs, vorgewärmt) – T4 setzt sie mit G.obstacles.add + pose/commit (Drift)
      const RL = room.rift ? riftLayout(room.rift, room.w, room.h) : null;
      this.obstacles = room.obstacles.concat(RL ? RL.rim : []).map(toWorld);
      // Markierungen (ohne Kollision): Kennungen für T4; `becomes` = Gelände-Art, in die T4 sie verwandeln kann
      // Bröckelnde Kanten (T4 A4): room.crumble → Markierungen mit becomes 'chasm' (Abgrund vorgewärmt, kein Neubacken beim Bruch)
      const CR = (room.crumble || []).map((c) => ({ id: c.id, kind: 'crumble', shape: 'poly', x: c.x, y: c.y, points: c.points, smooth: 1, becomes: 'chasm', side: c.side }));
      this.marks = (room.marks || []).concat(RL ? RL.fragments.concat(RL.bridges) : [], CR).map((m) => {
        const w = toWorld(m);
        w.block = 'none';
        w.becomes = m.becomes ? [].concat(m.becomes) : null; // Liste: erste Art = Standard (B2-Gezeiten: Wasser oder Fels)
        w.angle = m.angle ? (m.angle * Math.PI) / 180 : 0; // Leitbahn; B10-Fragment/Steg: Mittelwinkel (Bogenmaß)
        w.len = m.len || 0;
        if (m.side) w.side = m.side;
        if (m.dir) w.dir = m.dir;    // Fließband: Laufrichtung (T4 D1)
        if (m.rest) w.rest = m.rest; // Kolben: Ruhelage ('split' = Fuge in der Mitte)
        return w;
      });
      this._markDefs = new Map();
      for (const m of this.marks) {
        if (!m.becomes) continue;
        for (const kind of m.becomes) {
          const d = { id: m.id, kind, block: kinds[kind].block, shape: m.shape, x: m.x, y: m.y };
          if ((kind === 'rock' || kind === 'ice') && m.shape === 'circle') { // Fels/Eis aus einer Kreisfläche: facettiertes Polygon (r × 0,75, z. B. 120 → 90; Eiswuchs T4 B1)
            const rr = rng(hashStr(m.id + ':' + kind)), pts2 = [];
            for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, q = m.r * 0.75 * (0.9 + rr() * 0.1); pts2.push([Math.cos(a) * q, Math.sin(a) * q]); }
            d.shape = 'poly'; d.pts2 = pts2; d.pts = pts2.flatMap((q) => q);
          } else if (m.shape === 'poly') { d.pts = m.pts; d.pts2 = m.pts2; } else if (m.shape === 'rect') { d.w = m.w; d.h = m.h; } else d.r = m.r;
          this._markDefs.set(kind === m.becomes[0] ? m.id : m.id + ':' + kind, Object.freeze(d));
        }
      }
      this.crumble = this.marks.filter((m) => m.kind === 'crumble').map((m) => crumblePiece(m, this.w, this.h)); // Zerfall (T4 A4)
      this.rift = RL ? {
        fragments: this.marks.filter((m) => m.kind === 'fragment'),
        bridges: this.marks.filter((m) => m.kind === 'bridge'),
        defs: RL.pieces.map((o) => Object.freeze(toWorld(o))),
        drift: room.rift.drift,
        cx: ox, cy: oy,
      } : null;
      this.decoData = (room.deco || []).map((d) => ({ id: d.id || null, kind: d.kind, x: d.x + ox, y: d.y + oy, r: d.r, w: d.w, h: d.h, floor: !!d.floor }));
      this.runes = room.runes.map(([x, y]) => ({ x: x + ox, y: y + oy }));
      this.shafts = room.shafts.map(([x, y, a], i) => ({ x: x + ox, y: y + oy, a, phase: i * 1.7 }));
      this.rim = room.rim || 0; // runder Arenarand (Bossarena)
      // Lebendiger Raum (look.vibe): Setzstücke, Lichtinseln, Bewegung; ohne vibe leer (Maler wie bisher)
      const Vb = zone.look.vibe || null;
      this.vibe = Vb;
      this.props = Vb ? (room.props || []).map((p) => ({ id: p.id || null, kind: p.kind, x: p.x + ox, y: p.y + oy, rot: ((p.rot || 0) * Math.PI) / 180, s: p.s || 1 })) : [];
      this.lights = Vb ? (room.lights || []).map((l, i) => ({ id: l.id || null, x: l.x + ox, y: l.y + oy, r: l.r, alpha: l.alpha, phase: i * 2.1 + 0.4 })) : [];
      this._flowTex = Vb ? flowTexture(zone.look, rng(hashStr(zoneId + ':flow'))) : null;
      this._flowPat = null;
      this._flowCtx = null;
      this._braz = new Int16Array(MAXK); // Plätze der Kohlebecken (Ereignis Funkenregen), gefüllt in _sync
      this._nBraz = 0;
      this._over = new Int16Array(MAXK); // T4 A1: Randberge (iceberg mit edge) liegen über der Felskante (wachsen aus der Wand), gefüllt in _sync
      this._isOver = new Uint8Array(MAXK);
      this._nOver = 0;
      const seed = hashStr(zoneId + ':' + room.id);
      const rnd = rng(seed);
      const L = zone.look;
      this.plates = floorPlates(this.w, this.h, L.floor, rng(seed ^ 0x9e3779b9));
      this.runeSprite = this._runeSprite();
      this.mood = moodLayer(this, L, rnd);
      this.edge = edgeStrips(this, L, rnd);
      this.decoSprites = decoSprites(L, rnd);
      this.deco = scatterDeco(this, L, rnd);
      // B9: Zahnräder (deco 'gear') drehen live (in der Wand halb verdeckt von der Felskante, floor = Boden-Zahnrad, vertieft)
      this.gears = this.decoData.filter((d) => d.kind === 'gear').map((d, i) => ({ x: d.x, y: d.y, r: d.r, dir: i % 2 ? -1 : 1, s: gearSprite(d, L) }));
      this.forges = this.decoData.filter((d) => d.kind === 'forge').map((d) => ({ x: d.x, y: d.y, s: forgeSprite(d, L, zone.palette) }));
      this.falls = this.decoData.filter((d) => d.kind === 'fall');
      this.portals = this.decoData.filter((d) => d.kind === 'portal');
      this.conduits = this.marks.filter((m) => m.kind === 'conduit');
      this.fallSprite = this.falls.length ? fallStreaks(L) : null;
      this.caustic = L.causticPool ? causticPool(L, rnd) : null;
      // Bilder je Platz in G.obstacles (Plätze wie this.obstacles, dazu Laufzeit-Einträge); Ausgangszustand und Markierungen vorwärmen
      this.sprites = new Array(MAXK).fill(null);
      this._spriteDef = new Array(MAXK).fill(null);
      this._trench = new Uint8Array(MAXK);  // Grabenart je Platz (TR_*)
      this._extra = new Uint8Array(MAXK);   // Live-Zusatz je Platz (EX_*)
      this._unlit = new Uint8Array(MAXK);   // B5-Laterne gelöscht (1 = dunkel, Glas bleibt; Daten lit, Laufzeit setLit)
      this._phase = new Float32Array(MAXK);
      for (let k = 0; k < MAXK; k++) this._phase[k] = k * 1.7;
      for (const o of this.obstacles) spriteOf(o, zone, zoneId);
      for (const d of this._markDefs.values()) spriteOf(d, zone, zoneId);
      if (this.rift) for (const d of this.rift.defs) spriteOf(d, zone, zoneId); // Bruchstücke vorwärmen (kein Ruckeln beim Bruch)
      if (G.groundZoneData && G.GroundZones) { // Deckungsblöcke der Gegner (0.6 T3: Schlacke, Steinsäule) vorwärmen
        for (const id of Object.keys(G.groundZoneData.cover.blocks)) spriteOf(G.GroundZones.coverDef(id), zone, zoneId);
      }
      this._version = -1;
      this.theme = {
        background: zone.palette.background,
        ground: { base: zone.palette.floor, variant: zone.palette.slab, border: zone.palette.wall },
        decorations: null,
        weather: zone.particles,
        tint: room.mood && room.mood.tint ? room.mood.tint : zone.tint, // Farbstimmung je Raum (Daten), sonst des Bereichs
        vignette: room.mood && room.mood.vignette !== undefined ? room.mood.vignette : zone.vignette,
      };
    }

    // Beim Laden des Raums (applyTowerArena): Boden vorab backen, damit das erste Spielbild nicht wartet
    prepare() {
      if (bake.owner !== this) bakeGround(this);
    }

    // B10: Bruchstücke (Phase 3/4) in G.obstacles einsetzen → Anzahl (T4 löst den Bruch aus; hier nur der Zustand)
    riftOpen(O) {
      O = O || G.obstacles; // optional: anderes Hindernis-Objekt (Test)
      if (!this.rift) return 0;
      let n = 0;
      for (const d of this.rift.defs) if (O.indexOf(d.id) < 0 && O.add(d) >= 0) n++;
      return n;
    }
    // B10-Drift: gemeinsame Drehung rot (Grad, ±drift.angle) und radiale Verschiebung je Keil d[1..6] (px, drift.radial) →
    // alle Bruchstücke per pose, danach EIN commit (Raster einmal neu). Bilder werden nur gedreht (kein Neubacken).
    riftPose(rot, d, O) {
      O = O || G.obstacles;
      const R = this.rift;
      if (!R) return false;
      const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
      for (const def of R.defs) {
        const k = O.indexOf(def.id);
        if (k < 0) continue;
        let x = def.x - R.cx, y = def.y - R.cy;
        const f = def.anchor ? R.fragments[def.anchor] : null; // fragments[0] = Mitte, 1..6 = Keile
        const dr = f && d ? d[def.anchor] || 0 : 0;
        if (dr) { x += Math.cos(f.angle) * dr; y += Math.sin(f.angle) * dr; }
        O.pose(k, R.cx + x * c - y * sn, R.cy + x * sn + y * c, a);
      }
      return O.commit();
    }

    // Laterne löschen/entzünden (T2 Teil 4b, Andockpunkt für Umbrakhal in T4): nichts wird entfernt, nur Licht und Glühen gehen
    // aus (Glas und Käfig bleiben sichtbar). Ereignis, nicht je Bild. → false, wenn die Kennung keine Laterne im aktuellen Raum ist
    setLit(id, on) {
      const O = G.obstacles;
      if (O.room && O.version !== this._version) this._sync(O);
      const k = O.indexOf(id);
      if (k < 0 || this._extra[k] !== EX_LANTERN) return false;
      this._unlit[k] = on ? 0 : 1;
      return true;
    }
    isLit(id) {
      const O = G.obstacles;
      if (O.room && O.version !== this._version) this._sync(O);
      const k = O.indexOf(id);
      return k >= 0 && this._extra[k] === EX_LANTERN && !this._unlit[k];
    }

    // Fertige Gelände-Definition einer Markierung (für G.obstacles.add, T4); null = unbekannt oder ohne `becomes`
    // kind (optional): eine der Arten aus becomes (z. B. 'rock' für eine Gezeitenfläche, die zu Fels wird); ohne = erste Art
    // Zerfall (T4 A4): ein Randstück zeichnen – st 1 Warnung (t von dur), 2 Fall (t), 3 Bruchkante. Nur im Raum (Wandstreifen frei)
    crumbleDraw(ctx, i, st, t, dur, time) {
      const c = this.crumble[i];
      if (!c) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, this.w, this.h);
      ctx.clip();
      if (st === 1) drawCrumbleWarn(ctx, c, t, dur, time, this.w, this.h);
      else if (st === 2) drawCrumbleFall(ctx, c, t, time);
      else if (st === 3) drawCrumbleEdge(ctx, c, time);
      ctx.restore();
    }

    markDef(id, kind) {
      const d = this._markDefs.get(id);
      if (!kind || (d && d.kind === kind)) return d || null;
      return this._markDefs.get(id + ':' + kind) || null;
    }

    // Bodenrune als eingelassene Platte (einmal gemalt)
    _runeSprite() {
      const L = this.zone.look;
      const rune = RUNES[this.zoneId];
      const c = canvas(132, 132);
      const g = c.getContext('2d');
      // T2 Teil 4a: mit vibe.wear abgetreten (Deckkraft × wear.alpha, Anteil wear.erase ausgekratzt) und mit Gebrauchsspur
      const Wr = L.vibe && L.vibe.wear;
      const fa = Wr ? Wr.alpha : 1;
      g.fillStyle = rgba('#000000', 0.25 * fa);
      g.beginPath();
      g.arc(66, 66, 56, 0, TAU);
      g.fill();
      g.strokeStyle = rgba(L.rune, L.runeAlpha * fa);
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
      if (Wr) {
        const rr = rng(hashStr(this.zoneId + ':wear'));
        g.save(); // Abrieb: Kratzer quer durch die Rune radieren (Anteil wear.erase)
        g.globalCompositeOperation = 'destination-out';
        g.lineCap = 'round';
        const n = Math.round(Wr.erase * 14);
        for (let k = 0; k < n; k++) {
          const a = rr() * Math.PI, y = 20 + rr() * 92, x = 20 + rr() * 92, l = 30 + rr() * 40;
          g.lineWidth = 6 + rr() * 8;
          g.beginPath(); g.moveTo(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2); g.lineTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2); g.stroke();
        }
        g.restore();
        wearMark(g, Wr, rr);
      }
      return c;
    }

    // Abgleich mit G.obstacles nach Laufzeit-Änderungen (Ereignis, nicht je Bild): Bild je Platz aus dem Cache, Art merken
    _sync(O) {
      this._version = O.version;
      const kinds = G.terrainKinds;
      for (let k = 0; k < MAXK; k++) {
        const d = k < O.count && O.alive[k] ? O.def[k] : null;
        if (!d) {
          this.sprites[k] = null;
          this._spriteDef[k] = null;
          continue;
        }
        if (this._spriteDef[k] === d) continue;
        this.sprites[k] = spriteOf(d, this.zone, this.zoneId);
        this._spriteDef[k] = d;
        const kind = d.kind;
        this._trench[k] = kind === 'lava' ? TR_LAVA : kind === 'water' ? TR_WATER : kind === 'chasm' ? TR_CHASM :
          (kinds[kind] && kinds[kind].block === 'trench' ? TR_LAVA : TR_NONE);
        this._extra[k] = kind === 'brazier' ? EX_BRAZIER : kind === 'coil' ? EX_COIL : kind === 'lantern' ? EX_LANTERN :
          kind === 'console' || kind === 'cog' ? EX_MACHINE : EX_NONE;
        this._unlit[k] = d.lit === false ? 1 : 0;
      }
      this._nBraz = 0;
      this._nOver = 0;
      this._isOver.fill(0);
      for (let k = 0; k < MAXK; k++) if (this.sprites[k] && this._spriteDef[k].edge && this._spriteDef[k].kind === 'iceberg') { this._over[this._nOver++] = k; this._isOver[k] = 1; }
      // Funkenquellen der Ereignisse: Kohlebecken (B1), Spulen (B4), Konsolen/Zahnradblöcke (B9: Funken und Dampf)
      for (let k = 0; k < MAXK; k++) if (this.sprites[k] && (this._extra[k] === EX_BRAZIER || this._extra[k] === EX_COIL || this._extra[k] === EX_MACHINE)) this._braz[this._nBraz++] = k;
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
      if (O.room && O.version !== this._version) this._sync(O);
      if (bake.owner !== this) bakeGround(this); // nur beim Raumwechsel
      const x0 = Math.max(0, camX);
      const y0 = Math.max(0, camY);
      const x1 = Math.min(W, camX + viewW);
      const y1 = Math.min(H, camY + viewH);
      if (x1 > x0 && y1 > y0) {
        const bw = x1 - x0, bh = y1 - y0;
        ctx.drawImage(bake.c, x0, y0, bw, bh, x0, y0, bw, bh);
        for (let i = 0; i < this.forges.length; i++) { // Glut der Esse (Bossarena B1)
          const f = this.forges[i];
          if (!this._visible(f.x, f.y, f.s.r, camX, camY, viewW, viewH)) continue;
          const fp = 0.5 + 0.5 * Math.sin(t * TAU * z.glow.hz);
          kit.groundGlow(ctx, f.x, f.y, f.s.r * 1.1, P.vein, 0.22 * (0.85 + 0.15 * fp));
          kit.groundGlow(ctx, f.x, f.y, 70, P.core, 0.3 + 0.08 * fp);
        }
        if (this.caustic) this._caustics(ctx, t, camX, camY, viewW, viewH);
        if (this.gears.length) this._gears(ctx, t, camX, camY, viewW, viewH);
        if (this.conduits.length) this._conduits(ctx, t, camX, camY, viewW, viewH, P);
        if (this.rim) this._rim(ctx, t, P);
      }

      const n = O.room ? O.count : 0;
      // 1) Licht der Kohlebecken/Spulen am Boden (unter Gräben und Hindernissen; Sichtprüfung mit dem Lichtradius)
      const bl = L.brazierLight;
      const Vb = this.vibe;
      if (bl) this._sourceLight(ctx, t, n, bl, P, 1, camX, camY, viewW, viewH);
      if (Vb && !Vb.islandsLit) this._islands(ctx, t, 1, camX, camY, viewW, viewH); // Lichtinseln (Blickfang, nicht in der Mitte)
      // 2) Gräben, 3) Feste (aktuelle Lage aus G.obstacles)
      const glow = z.glow;
      const gp = 0.5 + 0.5 * Math.sin(t * TAU * glow.hz);
      const core = glow.coreAlpha[0] + (glow.coreAlpha[1] - glow.coreAlpha[0]) * gp;
      for (let pass = 0; pass < 2; pass++) {
        for (let k = 0; k < n; k++) {
          if (!O.alive[k]) continue;
          const tr = this._trench[k];
          if ((pass === 0) !== (tr !== TR_NONE)) continue;
          const s = this.sprites[k];
          const ox = O.cx[k], oy = O.cy[k];
          const r = Math.max(O.a[k], O.b[k]);
          if (!this._visible(ox, oy, r + 120, camX, camY, viewW, viewH)) continue;
          if (O.def[k].kind === 'corner') {
            this._corner(ctx, ox, oy, O.a[k], L);
            continue;
          }
          if (!s || this._isOver[k]) continue; // Randberge erst nach der Felskante
          const ph = this._phase[k];
          if (tr === TR_LAVA) {
            const V = L.lava;
            const lp = 0.5 + 0.5 * Math.sin(t * TAU * V.glowHz + ph);
            ctx.globalAlpha = V.glowAlpha[0] + (V.glowAlpha[1] - V.glowAlpha[0]) * lp;
            ctx.drawImage(s.glow, ox - s.gx, oy - s.gy, s.glow.width * MOOD, s.glow.height * MOOD);
            ctx.globalAlpha = 1;
            ctx.drawImage(s.base, ox - s.ox, oy - s.oy);
            if (s.path) this._lavaFlow(ctx, s, ox, oy, t);
            const hp = 0.5 + 0.5 * Math.sin(t * TAU * V.hz + ph);
            const flick = 0.04 * Math.sin(t * TAU * 0.7 + ph * 2) + 0.04 * Math.sin(t * TAU * 1.1 + ph);
            ctx.globalAlpha = Math.max(0, Math.min(1, V.hotAlpha[0] + (V.hotAlpha[1] - V.hotAlpha[0]) * hp + flick));
            ctx.drawImage(s.hot, ox - s.ox, oy - s.oy, s.base.width, s.base.height); // Glutbild in halber Auflösung
            ctx.globalAlpha = 1;
            if (s.inner && !calm) this._bubbles(ctx, s, k, ox, oy, t, V);
          } else if (tr === TR_WATER) {
            const V = L.water || DEF_WATER;
            ctx.globalAlpha = V.glowAlpha;
            ctx.drawImage(s.glow, ox - s.gx, oy - s.gy, s.glow.width * MOOD, s.glow.height * MOOD);
            ctx.globalAlpha = 1;
            ctx.drawImage(s.base, ox - s.ox, oy - s.oy);
            const cp = 0.5 + 0.5 * Math.sin(t * TAU * V.hz + ph);
            // mit vibe treibt das Kaustik-Netz langsam (gegenläufig je Lage; Rand ist im Bild 30 px frei, Versatz ≤ 6 px)
            const dd = Vb && Vb.drift ? Vb.drift * (calm ? 0.5 : 1) : 0;
            const dx = dd * Math.sin(t * 0.35 + ph), dy = dd * 0.7 * Math.cos(t * 0.27 + ph);
            ctx.globalAlpha = V.causticAlpha * cp;
            ctx.drawImage(s.hot, ox - s.ox + dx, oy - s.oy + dy);
            ctx.globalAlpha = V.causticAlpha * (1 - cp);
            ctx.drawImage(s.alt, ox - s.ox - dx, oy - s.oy - dy);
            ctx.globalAlpha = 1;
            if (s.inner && !calm && Vb && Vb.ripple) this._bubbles(ctx, s, k, ox, oy, t, null, Vb.ripple);
          } else if (tr === TR_CHASM) {
            const an = O.ang[k], f = s.sc || 1;
            if (an) { // B10-Drift: Bild mitdrehen (kein Neubacken)
              ctx.save();
              ctx.translate(ox, oy);
              ctx.rotate(an);
              ctx.drawImage(s.base, -s.ox, -s.oy, s.base.width * f, s.base.height * f);
              ctx.restore();
            } else ctx.drawImage(s.base, ox - s.ox, oy - s.oy, s.base.width * f, s.base.height * f);
          } else {
            const an = O.ang[k];
            if (an) { // gedreht gesetzter Block (Eiswand des Gletscherklotzs, 0.6 T3 Teil 2): Bild mitdrehen, kein Neubacken
              ctx.save();
              ctx.translate(ox, oy);
              ctx.rotate(an);
              ctx.drawImage(s.base, -s.ox, -s.oy);
              ctx.restore();
            } else ctx.drawImage(s.base, ox - s.ox, oy - s.oy);
            const ex = this._extra[k];
            if (ex === EX_BRAZIER && s.hot) { // Glut zwischen den Kohlen flackert (≤ 2,3 Hz, ruhiger ohne Blitze/mit „Effekte reduzieren“)
              const f = glowFlicker(t, ph, Vb);
              ctx.globalAlpha = glowAlpha(t, ph, Vb);
              ctx.drawImage(s.hot, ox - s.ox, oy - s.oy);
              ctx.globalAlpha = 1;
              kit.groundGlow(ctx, ox, oy, O.a[k] * 0.75, P.core, 0.22 + 0.1 * f);
            } else if (ex === EX_BRAZIER) kit.groundGlow(ctx, ox, oy, O.a[k], P.core, core); // Glutkern (≤ 0,58, rosa)
            else if (ex === EX_COIL) this._coil(ctx, k, ox, oy, O.a[k], t, P, L);
          }
        }
      }
      if (Vb) { // Licht fällt auch auf die Hindernisse (schwach, unter Gegnern und Warnungen); kleine Ereignisse
        if (bl) this._sourceLight(ctx, t, n, bl, P, Vb.overLight, camX, camY, viewW, viewH, NEAR);
        if (!Vb.islandsLit) this._islands(ctx, t, Vb.overLight, camX, camY, viewW, viewH, NEAR);
        if (!calm) {
          this._events(ctx, t, camX, camY, viewW, viewH);
          if (Vb.motes) this._motes(ctx, t, camX, camY, viewW, viewH);
        }
      }
      for (let i = 0; i < this.falls.length; i++) this._fall(ctx, this.falls[i], t, camX, camY, viewW, viewH, L);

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
      for (let i = 0; i < this._nOver; i++) { // T4 A1: Randberge wachsen aus der Wand (über der Felskante, unter Gegnern)
        const k = this._over[i];
        const s = this.sprites[k];
        if (!s || !O.alive[k] || !this._visible(O.cx[k], O.cy[k], Math.max(O.a[k], O.b[k]) + 120, camX, camY, viewW, viewH)) continue;
        ctx.drawImage(s.base, O.cx[k] - s.ox, O.cy[k] - s.oy);
      }
    }

    // Nach der Abdunklung (B5; über world.renderLit): Laternen- und Portallicht additiv, Mondsilber-Kontur fester Hindernisse
    renderLit(ctx, camX, camY, viewW, viewH, t) {
      const L = this.zone.look;
      const P = this.zone.palette;
      const O = G.obstacles;
      const kit = G.drawKit;
      const n = O.room ? O.count : 0;
      const ll = L.lanternLight;
      const Vb = this.vibe;
      if (Vb && Vb.fog) this._fog(ctx, t, camX, camY, viewW, viewH); // Nebel treibt: nach der Abdunklung, unter Gegnern und Warnungen
      if (Vb && Vb.islandsLit) { // Lichtinseln im Dunkeln (B5): additiv nach der Abdunklung, sonst gingen sie unter
        const pu = Vb.pulse;
        for (let i = 0; i < this.lights.length; i++) {
          const l = this.lights[i];
          const w = Math.sin(t * TAU * pu.hz * 0.7 + l.phase);
          if (this._visible(l.x, l.y, l.r, camX, camY, viewW, viewH)) kit.light(ctx, l.x, l.y, l.r * (1 + pu.r * w), Vb.lightColor, l.alpha * (1 + pu.alpha * w));
        }
      }
      for (let k = 0; k < n; k++) {
        if (!O.alive[k]) continue;
        const ox = O.cx[k], oy = O.cy[k];
        if (ll && this._extra[k] === EX_LANTERN && !this._unlit[k] && this._visible(ox, oy, ll.r, camX, camY, viewW, viewH)) {
          const ph = this._phase[k];
          // mit vibe flackert die Laterne (± vibe.flicker.amp, ≤ 2,3 Hz; ruhiger ohne Blitze/mit „Effekte reduzieren“), sonst leises Pulsen
          const f = Vb ? 1 - Vb.flicker.amp + 2 * Vb.flicker.amp * glowFlicker(t, ph, Vb) : 1 + 0.06 * Math.sin(t * TAU * ll.hz + ph);
          kit.light(ctx, ox, oy, ll.r, ll.color, ll.alpha * f);
          const s = this.sprites[k];
          if (s && s.hot) {
            ctx.globalAlpha = Math.min(1, 0.75 * f);
            ctx.drawImage(s.hot, ox - s.ox, oy - s.oy);
            ctx.globalAlpha = 1;
          } else kit.groundGlow(ctx, ox - 1.5, oy - 2.5, 9, ll.core, 0.75);
        }
        const s = this.sprites[k];
        if (s && s.lit && this._visible(ox, oy, Math.max(O.a[k], O.b[k]) + 30, camX, camY, viewW, viewH)) ctx.drawImage(s.lit, ox - s.ox, oy - s.oy);
      }
      for (let i = 0; i < this.portals.length; i++) {
        const d = this.portals[i];
        if (!this._visible(d.x, d.y, d.r * 1.6, camX, camY, viewW, viewH)) continue;
        const p = 0.5 + 0.5 * Math.sin(t * TAU * 0.4 + i * 2);
        kit.light(ctx, d.x, d.y, d.r * 1.5, P.core, 0.10 + 0.04 * p);
      }
    }

    // Licht der Kohlebecken/Spulen am Boden (share = Anteil: 1 = Bodenschein, vibe.overLight = über den Hindernissen).
    // Mit vibe pulsiert der Schein leicht (± Radius, ± Deckkraft, je Becken versetzt).
    // near (< 1): nur der Nahbereich (Licht auf Hindernissen; kleine Fläche = billig ohne Grafikkarte)
    _sourceLight(ctx, t, n, bl, P, share, vx, vy, vw, vh, near) {
      const O = G.obstacles, kit = G.drawKit, Vb = this.vibe;
      const pu = Vb ? Vb.pulse : null;
      const hz = pu ? (calm ? pu.hz * 0.5 : pu.hz) : 0;
      for (let k = 0; k < n; k++) {
        const ex = this._extra[k];
        if (!O.alive[k] || (ex !== EX_BRAZIER && ex !== EX_COIL && ex !== EX_MACHINE)) continue;
        let r = bl.r * (near || 1), a = bl.alpha * share;
        if (pu) {
          const w = Math.sin(t * TAU * hz + this._phase[k] * 1.3);
          r *= 1 + pu.r * w;
          a *= 1 + pu.alpha * w;
        }
        if (!this._visible(O.cx[k], O.cy[k], r, vx, vy, vw, vh)) continue;
        kit.groundGlow(ctx, O.cx[k], O.cy[k], r, bl.color || P.core, a);
      }
    }

    // Lichtinseln aus den Raum-Daten (room.lights), pulsieren langsam
    _islands(ctx, t, share, vx, vy, vw, vh, near) {
      const Vb = this.vibe, kit = G.drawKit, pu = Vb.pulse;
      for (let i = 0; i < this.lights.length; i++) {
        const l = this.lights[i];
        const w = Math.sin(t * TAU * pu.hz * 0.7 + l.phase);
        const r = l.r * (near || 1) * (1 + pu.r * w);
        if (!this._visible(l.x, l.y, r, vx, vy, vw, vh)) continue;
        kit.groundGlow(ctx, l.x, l.y, r, Vb.lightColor, l.alpha * share * (1 + pu.alpha * w));
      }
    }

    // Lava fließt: Streifenmuster unter der Kruste (Ausschnitt = Path2D der Form), langsam entlang der längsten Ausdehnung.
    // Muster einmal je Zeichenfläche (ctx) erzeugt; keine Allokation je Bild.
    _lavaFlow(ctx, s, x, y, t) {
      const F = this.vibe.flow;
      if (this._flowCtx !== ctx) { this._flowPat = ctx.createPattern(this._flowTex, 'repeat'); this._flowCtx = ctx; }
      const off = (t * F.speed * (calm ? 0.5 : 1)) % 256;
      const R = s.flowR;
      ctx.save();
      ctx.translate(x, y);
      ctx.clip(s.path);
      ctx.rotate(s.flowA);
      ctx.translate(off, 0);
      ctx.globalAlpha = F.alpha;
      ctx.fillStyle = this._flowPat;
      ctx.fillRect(-R - off, -R, R * 2, R * 2);
      ctx.restore();
    }

    // Blubbern: je Lavastück zwei Blasenplätze, Zeitpunkt und Stelle aus einem Hash des Zeitfensters (kein Zustand).
    // Mit ripple (vibe.ripple, Wasser B2) statt Krustenblase ein Tropfen-Ring, der sich ausbreitet (zwei Ringe, keine Füllung).
    _bubbles(ctx, s, k, x, y, t, V, ripple) {
      const B = ripple || this.vibe.bubble, inn = s.inner, n = inn.length >> 1;
      if (!n) return;
      ctx.lineWidth = ripple ? 1.2 : 1.5;
      ctx.strokeStyle = ripple ? ripple.color : V.core;
      for (let j = 0; j < 2; j++) {
        const per = B.every * (1 + 0.37 * j);
        const tt = t + this._phase[k] * 1.3 + j * 0.77;
        const cyc = Math.floor(tt / per);
        const loc = tt - cyc * per;
        if (loc > B.dur) continue;
        const h = hash2(cyc, k * 2 + j);
        const i = h % n;
        const u = loc / B.dur;
        const r = (B.r[0] + (B.r[1] - B.r[0]) * u01(hash2(h, 3))) * (0.45 + 0.55 * u);
        const bx = x + inn[i * 2], by = y + inn[i * 2 + 1];
        stats.fx++;
        if (ripple) {
          ctx.globalAlpha = B.alpha * (1 - u);
          ctx.beginPath();
          ctx.ellipse(bx, by, r, r * 0.7, 0, 0, TAU);
          ctx.stroke();
          if (u > 0.25) {
            ctx.globalAlpha = B.alpha * 0.6 * (1 - u);
            ctx.beginPath();
            ctx.ellipse(bx, by, r * 0.55, r * 0.38, 0, 0, TAU);
            ctx.stroke();
          }
          continue;
        }
        ctx.globalAlpha = B.alpha * (1 - u * u); // Krustenblase wächst, platzt (Ring), verschwindet
        ctx.fillStyle = V.crustColor;
        ctx.beginPath();
        ctx.arc(bx, by, r * (u < 0.7 ? 0.8 : 0.8 * (1 - (u - 0.7) / 0.3)), 0, TAU);
        ctx.fill();
        ctx.globalAlpha = B.alpha * (1 - u);
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Kleines Ereignis etwa alle events.every s, Art aus events.kinds (Standard B1: Staub oder Funkenregen):
    //   'sparks' Funkenregen aus einem Kohlebecken/einer Spule (ohne Quelle: Staub); trail: false = nur Punkte (B4, nicht wie ein Angriff)
    //   'dust'   Staub rieselt am Rand (Farbe events.dustColor, sonst vibe.props.ash)
    //   'drip'   Tropfen fallen unter einem Lichtstrahl und ziehen Ringe (B2)
    // Alles aus Zeit + Hash (gleiches t = gleiches Bild), Teilchen nur gezeichnet (≤ events.sparks / .dust / .drips).
    _events(ctx, t, vx, vy, vw, vh) {
      const E = this.vibe.events, P = this.zone.palette, O = G.obstacles;
      const per = E.every;
      const cyc = Math.floor(t / per);
      const h = hash2(cyc, 7);
      const loc = t - (cyc * per + u01(h) * (per - 2.5));
      if (loc < 0 || loc > 2.2) return;
      const kinds = E.kinds || EV_KINDS;
      const kind = kinds[h % kinds.length];
      if (kind === 'sparks' && this._nBraz) { // Funkenregen
        const k = this._braz[(h >>> 3) % this._nBraz];
        if (!O.alive[k]) return;
        const sx = O.cx[k], sy = O.cy[k] - 6;
        if (!this._visible(sx, sy, 220, vx, vy, vw, vh)) return;
        const trail = E.trail !== false, sz = E.size || 3;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < E.sparks; i++) {
          const hi = hash2(cyc * 31 + i, 101);
          const tau = loc - u01(hash2(hi, 2)) * 0.5;
          if (tau < 0 || tau > 1.4) continue;
          const a = -Math.PI / 2 + (u01(hi) - 0.5) * 2.2, sp = 70 + u01(hash2(hi, 1)) * 90;
          stats.fx++;
          const px = sx + Math.cos(a) * sp * tau, py = sy + Math.sin(a) * sp * tau + 75 * tau * tau;
          ctx.globalAlpha = 0.6 * (1 - tau / 1.4);
          ctx.strokeStyle = i % 3 ? P.core : P.vein;
          if (trail) {
            const svx = Math.cos(a) * sp, svy = Math.sin(a) * sp + 150 * tau; // Spur = Weg der letzten 0,05 s
            ctx.beginPath();
            ctx.moveTo(px - svx * 0.05, py - svy * 0.05);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
          ctx.fillStyle = ctx.strokeStyle;
          ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
        }
      } else if (kind === 'steam' && this._nBraz) { // Dampfstoß aus einer Maschine: weiche Wolken steigen und weiten sich (2 s)
        const k = this._braz[(h >>> 3) % this._nBraz];
        if (!O.alive[k]) return;
        const sx = O.cx[k] + (u01(hash2(cyc, 5)) - 0.5) * O.a[k], sy = O.cy[k] - O.b[k] * 0.5;
        if (!this._visible(sx, sy, 160, vx, vy, vw, vh)) return;
        ctx.fillStyle = E.steamColor;
        for (let i = 0; i < E.steam; i++) {
          const tau = loc - i * 0.18;
          if (tau < 0 || tau > 2) continue;
          stats.fx++;
          const hi = hash2(cyc * 17 + i, 23);
          const px = sx + (u01(hi) - 0.5) * 30 + tau * 14 * (u01(hash2(hi, 1)) - 0.5), py = sy - 50 * tau;
          ctx.globalAlpha = 0.16 * (1 - tau / 2);
          ctx.beginPath();
          ctx.arc(px, py, 8 + 16 * tau, 0, TAU);
          ctx.fill();
        }
      } else if (kind === 'glimmer') { // Risse glimmen (B10): ein Bruchrand leuchtet einmal sanft auf und ab (< 1 Hz)
        const list = this.rift ? this.rift.fragments : this._chasmList();
        if (!list.length) return;
        const m = list[(h >>> 3) % list.length];
        if (!this._visible(m.x, m.y, (m.r || 600) + 40, vx, vy, vw, vh)) return;
        stats.fx++;
        ctx.globalAlpha = 0.28 * Math.sin((Math.PI * loc) / 2.2);
        ctx.strokeStyle = h & 1 ? E.glimmer : E.glimmer2 || E.glimmer;
        ctx.lineWidth = 2;
        if (m.shape === 'circle') { ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); } else polyPath(ctx, m.pts2, m.x, m.y);
        ctx.stroke();
      } else if (kind === 'drip' && this.shafts.length) { // Tropfen unter einem Lichtstrahl: Fall (0,3 s), dann Ring
        const sh = this.shafts[(h >>> 3) % this.shafts.length];
        const bx = sh.x + (u01(hash2(cyc, 9)) - 0.5) * 280, by = sh.y + (u01(hash2(cyc, 10)) - 0.5) * 200;
        if (!this._visible(bx, by, 160, vx, vy, vw, vh)) return;
        ctx.strokeStyle = ctx.fillStyle = E.dripColor;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < E.drips; i++) {
          const ti = loc - i * 0.35;
          if (ti < 0 || ti > 1.5) continue;
          const px = bx + (u01(hash2(cyc * 13 + i, 3)) - 0.5) * 90, py = by + (u01(hash2(cyc * 13 + i, 4)) - 0.5) * 70;
          stats.fx++;
          if (ti < 0.3) {
            ctx.globalAlpha = 0.5;
            ctx.fillRect(px - 1, py - 60 * (1 - ti / 0.3) - 2, 2, 4);
            continue;
          }
          const u = (ti - 0.3) / 1.2, r = 3 + 20 * u;
          ctx.globalAlpha = 0.4 * (1 - u);
          ctx.beginPath();
          ctx.ellipse(px, py, r, r * 0.65, 0, 0, TAU);
          ctx.stroke();
        }
      } else { // Staub rieselt: Wandseite und Stelle aus dem Hash, 80–240 px vor der Wand
        const side = (h >>> 3) & 3, u = u01(hash2(cyc, 9)), d = 80 + u01(hash2(cyc, 10)) * 160;
        const x = side < 2 ? 200 + u * (this.w - 400) : side === 2 ? d : this.w - d;
        const y = side >= 2 ? 200 + u * (this.h - 400) : side === 0 ? d : this.h - d;
        if (!this._visible(x, y, 120, vx, vy, vw, vh)) return;
        const A = E.dustColor || this.vibe.props.ash, q = loc / 2.2;
        G.drawKit.groundGlow(ctx, x, y + 10, 26 + 40 * q, A, 0.3 * Math.sin(Math.PI * q));
        ctx.fillStyle = A;
        for (let i = 0; i < E.dust; i++) {
          const hi = hash2(cyc * 17 + i, 55);
          const tau = loc - u01(hi) * 0.8;
          if (tau < 0 || tau > 1.4) continue;
          stats.fx++;
          ctx.globalAlpha = 0.55 * Math.sin((Math.PI * tau) / 1.4);
          ctx.fillRect(x + (u01(hash2(hi, 1)) - 0.5) * 70, y - 40 + tau * 34 + (u01(hash2(hi, 2)) - 0.5) * 30, 1.6, 1.6);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Glühwürmchen/Sporen (vibe.motes, B3): je Lichtinsel n Punkte auf ruhigen Bahnen, Leuchten ≤ motes.hz (zustandslos aus der Zeit)
    _motes(ctx, t, vx, vy, vw, vh) {
      const M = this.vibe.motes, kit = G.drawKit;
      for (let i = 0; i < this.lights.length; i++) {
        const l = this.lights[i];
        if (!this._visible(l.x, l.y, l.r, vx, vy, vw, vh)) continue;
        for (let j = 0; j < M.n; j++) {
          const a = j * 2.39 + i * 1.3;
          const x = l.x + Math.sin(t * M.speed * (0.6 + 0.13 * j) + a) * l.r * 0.75 + Math.sin(t * M.speed * 0.37 + a * 2) * l.r * 0.2;
          const y = l.y + Math.cos(t * M.speed * (0.5 + 0.11 * j) + a * 1.3) * l.r * 0.55;
          const b = 0.5 + 0.5 * Math.sin(t * TAU * M.hz * (0.7 + 0.06 * j) + a * 3);
          stats.fx++;
          kit.groundGlow(ctx, x, y, M.r, M.color, M.alpha * b);
          ctx.globalAlpha = Math.min(1, M.alpha * b * 1.4);
          ctx.fillStyle = M.core;
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Nebelbänke (vibe.fog, B5): weiche Flecken ziehen langsam quer durch den Raum (nach der Abdunklung, unter Gegnern/Warnungen);
    // „Effekte reduzieren“ = halbe Geschwindigkeit
    _fog(ctx, t, vx, vy, vw, vh) {
      const F = this.vibe.fog, kit = G.drawKit, span = this.w + F.r * 2;
      const sp = F.speed * (calm ? 0.5 : 1);
      for (let i = 0; i < F.n; i++) {
        const y = (this.h * (i + 0.5)) / F.n + Math.sin(t * 0.05 + i * 1.7) * 60;
        const x = ((i * 977 + t * sp * (0.7 + 0.15 * (i % 3))) % span) - F.r;
        if (!this._visible(x, y, F.r, vx, vy, vw, vh)) continue;
        kit.groundGlow(ctx, x, y, F.r, F.color, F.alpha * (0.7 + 0.3 * Math.sin(t * 0.1 + i)));
      }
    }

    // B2: Kaustik unter den Lichtstrahlen (vorgerenderte Scheibe, zwei Lagen überblendet, langsam treibend)
    _caustics(ctx, t, vx, vy, vw, vh) {
      const c = this.caustic;
      const A = this.zone.look.causticPool;
      for (let i = 0; i < this.shafts.length; i++) {
        const sh = this.shafts[i];
        const r = c.width / 2;
        if (!this._visible(sh.x, sh.y, r + 20, vx, vy, vw, vh)) continue;
        const p = 0.5 + 0.5 * Math.sin(t * TAU * A.hz + sh.phase);
        const dx = Math.sin(t * 0.21 + sh.phase) * 14, dy = Math.cos(t * 0.17 + sh.phase) * 10;
        ctx.globalAlpha = A.alpha * p;
        ctx.drawImage(c, sh.x - r + dx, sh.y - r + dy);
        ctx.globalAlpha = A.alpha * (1 - p);
        ctx.drawImage(c, sh.x + r - dy, sh.y - r + dx, -c.width, c.height);
        ctx.globalAlpha = 1;
      }
    }

    // B4: Leitbahnen pulsieren ruhig; bei „Blitze“ an läuft gelegentlich ein Funke ≤ 0,15 s die Bahn entlang
    _conduits(ctx, t, vx, vy, vw, vh, P) {
      const kit = G.drawKit;
      const B = this.zone.look.bolt;
      for (let i = 0; i < this.conduits.length; i++) {
        const m = this.conduits[i];
        if (!this._visible(m.x, m.y, m.len / 2 + 20, vx, vy, vw, vh)) continue;
        if (!flashes || !B) continue;
        const per = B.every + i * 0.7;
        const ft = (t + i * 1.3) % per;
        if (ft > FLASH) continue;
        const u = ft / FLASH;
        const c = Math.cos(m.angle), s = Math.sin(m.angle);
        const px = m.x + c * (u - 0.5) * m.len, py = m.y + s * (u - 0.5) * m.len;
        kit.groundGlow(ctx, px, py, 26, B.spark, B.alpha);
      }
    }

    // B4: Spule – Leuchtkern pulsiert ≤ 1,2 Hz; Aufblitzen ≤ 0,15 s mit Funkenbogen zur Nachbarspule (nur mit „Blitze“ an)
    _coil(ctx, k, x, y, r, t, P, L) {
      const kit = G.drawKit;
      const ph = this._phase[k];
      const pulse = 0.5 + 0.5 * Math.sin(t * TAU * this.zone.glow.hz + ph);
      kit.groundGlow(ctx, x - 3, y - 4, r * 0.55, P.core, 0.35 + 0.15 * pulse);
      const B = L.bolt;
      if (!flashes || !B) return;
      const per = B.every + (k % 5) * 0.9;
      const ft = (t + ph) % per;
      if (ft > FLASH) return;
      const a = B.alpha * (1 - ft / FLASH);
      kit.groundGlow(ctx, x - 3, y - 4, r * 1.6, B.flash, a);
      // Bogen zur nächsten lebenden Spule (Zickzack aus festen Anteilen, keine Allokation)
      const O = G.obstacles;
      let best = -1, bd = 1e12;
      for (let j = 0; j < O.count; j++) {
        if (j === k || !O.alive[j] || this._extra[j] !== EX_COIL) continue;
        const d = (O.cx[j] - x) ** 2 + (O.cy[j] - y) ** 2;
        if (d < bd) { bd = d; best = j; }
      }
      if (best < 0 || bd > 700 * 700) return;
      const tx = O.cx[best], ty = O.cy[best];
      const nx = -(ty - y), ny = tx - x;
      const nl = Math.sqrt(nx * nx + ny * ny) || 1;
      ctx.strokeStyle = rgba(B.spark, Math.min(0.5, a * 2));
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i < 8; i++) {
        const u = i / 8;
        const j = (((i * 7 + k * 3 + Math.floor(t / per)) % 5) - 2) * 9;
        ctx.lineTo(x + (tx - x) * u + (nx / nl) * j, y + (ty - y) * u + (ny / nl) * j);
      }
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // B2: Wasserfall-Bänder (vorgerenderte Streifen, nach unten laufend; Quellausschnitt wandert)
    _fall(ctx, d, t, vx, vy, vw, vh, L) {
      if (!this._visible(d.x, d.y, Math.max(d.w, d.h), vx, vy, vw, vh)) return;
      const s = this.fallSprite;
      const sh = s.height / 2;
      const off = (t * L.fall.speed) % sh;
      ctx.globalAlpha = L.fall.alpha;
      ctx.drawImage(s, 0, sh - off, s.width, Math.min(d.h, sh), d.x - d.w / 2, d.y - d.h / 2, d.w, Math.min(d.h, sh));
      ctx.globalAlpha = 1;
      G.drawKit.groundGlow(ctx, d.x, d.y + d.h / 2, d.w * 0.7, L.water.caustic, 0.12); // Gischt unten
    }

    // B9: Zahnräder drehen (Umdrehungen je s aus vibe.gears.hz, im Wechsel gegenläufig); „Effekte reduzieren“ = stehen
    _gears(ctx, t, vx, vy, vw, vh) {
      const hz = this.vibe && this.vibe.gears ? this.vibe.gears.hz : 0.05;
      for (let i = 0; i < this.gears.length; i++) {
        const q = this.gears[i];
        if (!this._visible(q.x, q.y, q.r + 20, vx, vy, vw, vh)) continue;
        const a = calm ? 0 : t * TAU * hz * q.dir;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(a);
        ctx.drawImage(q.s, -q.s.width / 2, -q.s.height / 2);
        ctx.restore();
      }
    }

    // Abgründe des Ausgangszustands (Ereignis „Glimmen“ ohne Bruch-Arena; einmal je Szene gesammelt)
    _chasmList() {
      if (!this._chasms) this._chasms = this.obstacles.filter((o) => o.kind === 'chasm' && !o.baked);
      return this._chasms;
    }

    // Runder Arenarand der Bossarena: dunkler Unterstrich, Akzentband, helle Innenlinie (Phase 2 später heller, ≤ 0,7)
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

    // Speicher der Szene (Byte): gebackenes Bild (falls diese Szene es hält), eigene Bilder, Cache des Bereichs. Nur Messung/Test.
    memoryBytes() {
      let b = 0;
      const px = (c) => (c ? c.width * c.height * 4 : 0);
      if (bake.owner === this) b += px(bake.c);
      b += px(this.mood) + px(this.runeSprite) + px(this.fallSprite) + px(this.caustic) + px(this._flowTex);
      for (const e of this.edge) b += px(e.c);
      for (const k of Object.keys(this.decoSprites)) for (const c of this.decoSprites[k]) b += px(c);
      for (const f of this.forges) b += px(f.s.c);
      return { scene: b, cache: cache.bytes, total: b + cache.bytes };
    }
  }

  // B2: Wasserfall-Streifen (doppelt hoch für nahtloses Laufen)
  function fallStreaks(L) {
    const w = 64, h = 512;
    const c = canvas(w, h);
    const g = c.getContext('2d');
    const rnd = rng(77);
    for (let k = 0; k < 40; k++) {
      const x = rnd() * w, y = rnd() * (h / 2), len = 30 + rnd() * 90;
      for (const yy of [y, y + h / 2]) {
        const gr = g.createLinearGradient(0, yy, 0, yy + len);
        gr.addColorStop(0, rgba(L.water.caustic, 0));
        gr.addColorStop(0.5, rgba(L.water.caustic, 0.55));
        gr.addColorStop(1, rgba(L.water.caustic, 0));
        g.fillStyle = gr;
        g.fillRect(x, yy, 1.5 + rnd() * 2, len);
      }
    }
    return c;
  }
  // B2: Kaustik-Scheibe (weich ausgeblendet)
  function causticPool(L, rnd) {
    const A = L.causticPool;
    const d = A.r * 2;
    const c = canvas(d, d);
    const g = c.getContext('2d');
    g.strokeStyle = rgba(L.water.caustic, 0.8);
    g.lineJoin = 'round';
    for (let k = 0; k < 90; k++) {
      const a = rnd() * TAU, r = Math.sqrt(rnd()) * A.r * 0.95;
      g.lineWidth = 0.8 + rnd() * 1.4;
      polyPath(g, blobPoints(rnd, 8 + rnd() * 14, 6, 0.4), A.r + Math.cos(a) * r, A.r + Math.sin(a) * r);
      g.stroke();
    }
    g.globalCompositeOperation = 'destination-in';
    const gr = g.createRadialGradient(A.r, A.r, 0, A.r, A.r, A.r);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(0.6, 'rgba(0,0,0,0.6)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, d, d);
    return c;
  }

  G.RoomScene = RoomScene;
  // Beim Verlassen des Turms: gebackenes Bild und Cache freigeben (Ereignis)
  function release() {
    bake.owner = null;
    if (bake.c) { bake.c.width = 1; bake.c.height = 1; }
    cacheReset('');
  }
  function setFlashes(on) {
    flashes = !!on;
  }
  function setCalm(on) {
    calm = !!on;
  }
  G.roomPainter = Object.freeze({ RUNES, PROP_R, PROP_SCALE, drawProp, glowAlpha, setFlashes, setCalm, release, stats,
    crumbleLook: Object.freeze({ line: CR_W, dark: CR_DARK, cobalt: CR_COBALT, crack: CR_CRACK, lip: CR_LIP, dash: CR_DASH }), // Zerfall-Farben (Test)
    get flashes() { return flashes; }, get calm() { return calm; } });
})();
