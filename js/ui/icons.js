// Gezeichnete Symbole mit Cache (Daten: js/data/icons.js): Titelbildschirm, Inventar, Shop, Crafting, HUD, Beute am Boden.
//   Canvas:  G.icons.draw(ctx, id, x, y, größe, farbe, ratio, rahmen)  – x/y = Mitte; G.icons.drawItem(ctx, item, x, y, größe, framed)
//   DOM:     element.appendChild(G.icons.element(id, größe, farbe, rahmen)); in HTML-Vorlagen G.icons.itemHtml(item, größe, framed)
//   rahmen:  Seltenheit ('normal' … 'mimo') oder 'slot' (Silhouette eines leeren Platzes), Klasse 'cls-…'/'ult-…', Baum 'tree-…'/'kap-…'
//   Talente: id '<grundbild>+<abzeichen>' (Weg A, js/data/talentIcons.js) = Grundbild mit Abzeichen unten rechts in der Farbe der Wirkung
//   Fähigkeiten/Talente: G.icons.ability(id), G.icons.talent(talentId) liefern die fertige Id (einmal gebaut, keine Strings im Game Loop)
// Jedes Symbol wird je Farbe und Auflösungsstufe nur einmal gezeichnet.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const STEPS = [32, 48, 64, 96, 128, 192, 256]; // Auflösungsstufen: Größenänderungen erzeugen nicht ständig neue Bilder
  const LIMIT = 600; // Bilder im Cache (Symbol × Farbe × Rahmen × Stufe); klein (32–96 px). 0.7: Talente, Abzeichen und Fähigkeiten teilen sich den Cache mit den Items
  const cache = new Map(); // id → Farbe → Rahmen → Größenstufe → Canvas
  let count = 0;
  let tick = 0;
  const paths = new Map();
  const stats = { renders: 0 };

  const own = (id) => Object.prototype.hasOwnProperty.call(G.iconData.icons, id);
  // Zusammengesetzt: '<grundbild>+<abzeichen>' (Abzeichen ohne 'bd-')
  // Ergebnis gemerkt: auch zusammengesetzte Ids erzeugen bei Cache-Treffern keine neuen Strings
  const known = new Map();
  const has = (id) => {
    let v = known.get(id);
    if (v === undefined) {
      const k = id.indexOf('+');
      v = k < 0 ? own(id) : own(id.slice(0, k)) && own('bd-' + id.slice(k + 1)) && !!(G.symbolData && G.symbolData.badgeColors[id.slice(k + 1)]);
      known.set(id, v);
    }
    return v;
  };

  function path(d) {
    let p = paths.get(d);
    if (!p) paths.set(d, (p = new Path2D(d)));
    return p;
  }

  function mix(hex, to, k) {
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${[16, 8, 0].map((s, i) => Math.round(((n >> s) & 255) * (1 - k) + to[i] * k)).join(',')})`;
  }

  // Drei Schattierungsstufen, Licht von links oben
  function tone(ctx, hex) {
    const g = ctx.createLinearGradient(8, 8, 56, 56);
    const light = mix(hex, [255, 244, 220], 0.38);
    const dark = mix(hex, [22, 8, 30], 0.36);
    for (const [at, c] of [[0, light], [0.34, light], [0.36, hex], [0.62, hex], [0.64, dark], [1, dark]]) g.addColorStop(at, c);
    return g;
  }

  // flat: nur die Silhouette in einer Farbe (leere Ausrüstungsplätze)
  function render(ctx, id, accent, flat) {
    const { palette, icons } = G.iconData;
    ctx.lineCap = ctx.lineJoin = 'round';
    const layers = icons[id];
    const paint = (layer, extra, color) => {
      const p = path(layer[0]);
      const w = layer[2] || 0;
      ctx.strokeStyle = ctx.fillStyle = color;
      if (w + extra > 0) {
        ctx.lineWidth = w + extra;
        ctx.stroke(p);
      }
      if (!w) ctx.fill(p);
    };
    if (flat) {
      for (const l of layers) if (!l[1].endsWith('!')) paint(l, 2.4, flat);
      return;
    }
    for (const l of layers) if (!l[1].endsWith('!')) paint(l, 5.5, palette.ink); // kräftiger Gesamtumriss
    for (const l of layers) {
      const plain = l[1].endsWith('!');
      const name = plain ? l[1].slice(0, -1) : l[1];
      const color = name === 'accent' ? accent : palette[name];
      if (plain) paint(l, 0, color);
      else {
        paint(l, 2.4, palette.ink);
        paint(l, 0, tone(ctx, color));
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Vierzackiger Funke (Glanzpunkt Legendär, Sternfunke MIMO)
  function spark(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const q = i % 2 ? r * 0.28 : r;
      ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Seltenheit nur über Rahmen und Leuchten (Stilblatt Abschnitt 19); Grundform bleibt gleich.
  // Raster 64 × 64 wie die Symbole; Werte aus G.iconData.frames. small: unter 32 Gerätepixeln keine Funken.
  function renderFramed(ctx, id, accent, f, size, small) {
    const k = size / 64;
    const { ink } = G.iconData.palette;
    if (f.flat) {
      ctx.save();
      ctx.scale(k, k);
      ctx.translate(32 - f.inner / 2, 32 - f.inner / 2);
      ctx.scale(f.inner / 70, f.inner / 70);
      ctx.translate(3, 3);
      render(ctx, id, accent, f.flat);
      ctx.restore();
      return;
    }
    const lw = Math.max(1, f.width * k);
    const inset = 2 * k + lw / 2;
    const box = size - 2 * inset;
    const radius = f.radius * k;
    // Fläche und Schein
    roundRect(ctx, inset, inset, box, box, radius);
    ctx.fillStyle = f.tile;
    ctx.fill();
    if (f.glow) {
      ctx.save();
      roundRect(ctx, inset, inset, box, box, radius);
      ctx.clip();
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size * 0.5);
      g.addColorStop(0, hexA(f.glowColor || f.color, f.glow));
      g.addColorStop(0.7, hexA(f.glowColor || f.color, f.glow * 0.35));
      g.addColorStop(1, hexA(f.glowColor || f.color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
    }
    // Symbol
    ctx.save();
    ctx.scale(k, k);
    ctx.translate(32 - f.inner / 2, 32 - f.inner / 2);
    ctx.scale(f.inner / 70, f.inner / 70);
    ctx.translate(3, 3);
    render(ctx, id, accent);
    ctx.restore();
    // Rahmen: dunkle Kontur, darüber die Farbe
    roundRect(ctx, inset, inset, box, box, radius);
    ctx.strokeStyle = hexA(ink, 0.9);
    ctx.lineWidth = lw + Math.max(1, k * 1.2);
    ctx.stroke();
    let stroke = hexA(f.color, f.alpha == null ? 1 : f.alpha);
    if (f.rainbow) {
      const c = size / 2;
      const g = ctx.createConicGradient ? ctx.createConicGradient(-Math.PI / 4, c, c) : ctx.createLinearGradient(0, 0, size, size);
      f.rainbow.forEach((col, i) => g.addColorStop(i / (f.rainbow.length - 1), col));
      stroke = g;
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
    if (f.innerLine) {
      const d = 3.2 * k;
      roundRect(ctx, inset + d, inset + d, box - 2 * d, box - 2 * d, Math.max(1, radius - d));
      ctx.strokeStyle = hexA(f.color, f.innerLine);
      ctx.lineWidth = Math.max(1, k * 0.9);
      ctx.stroke();
    }
    // Eckzier (Legendär/MIMO): kleine Rauten, Form statt Fläche – trennt Gold von Warnorange
    if (f.corners) {
      const r = f.corners * k;
      const o = inset + radius * 0.3;
      for (const [x, y] of [[o, o], [size - o, o], [o, size - o], [size - o, size - o]]) {
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r, y);
        ctx.closePath();
        ctx.fillStyle = f.cornerColor || f.color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = Math.max(1, k);
        ctx.stroke();
        ctx.fill();
      }
    }
    if (!small && f.sparks) for (const [x, y, r] of f.sparks) spark(ctx, x * k, y * k, r * k, f.sparkColor);
  }

  const hexCache = new Map();
  function hexA(hex, a) {
    let row = hexCache.get(hex);
    if (!row) hexCache.set(hex, (row = new Map()));
    let s = row.get(a);
    if (!s) {
      const n = parseInt(hex.slice(1), 16);
      row.set(a, (s = `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`));
    }
    return s;
  }

  // Fertiges Bild (nicht verändern, wird geteilt); px = gewünschte Kantenlänge in Gerätepixeln.
  // frame: Seltenheit ('normal', 'epic', 'legendary', 'mimo') oder 'slot' (Silhouette eines leeren Platzes); ohne = nur Symbol
  function canvas(id, px, accent, frame) {
    if (!has(id)) return null;
    const f = frame ? G.iconData.frames[frame] : null;
    if (frame && !f) return null;
    const color = accent || (f && f.accent) || G.iconData.defaultAccent;
    let size = STEPS[STEPS.length - 1];
    for (let i = 0; i < STEPS.length; i++) if (STEPS[i] >= px) { size = STEPS[i]; break; }
    const small = px < 32;
    // Verschachtelte Maps statt Schlüssel-String: im Game Loop (HUD, Bodenbeute) keine neuen Strings je Bild
    const sizeKey = size * 2 + (small ? 1 : 0);
    const bySize = branch(branch(branch(cache, id), color), frame || '');
    let cv = bySize.get(sizeKey);
    if (cv) {
      cv.used = ++tick; // zuletzt benutzt (Verdrängen nach Alter, ohne Umsortieren)
      return cv;
    }
    cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d');
    const plus = id.indexOf('+');
    const base = plus < 0 ? id : id.slice(0, plus);
    if (f) renderFramed(ctx, base, color, f, size, small);
    else {
      ctx.save();
      ctx.scale(size / 70, size / 70);
      ctx.translate(3, 3); // Rand für den Umriss
      render(ctx, base, color);
      ctx.restore();
    }
    if (plus >= 0) badge(ctx, id.slice(plus + 1), size);
    cv.used = ++tick;
    bySize.set(sizeKey, cv);
    if (++count > LIMIT) evictOldest();
    stats.renders++;
    return cv;
  }

  // Abzeichen unten rechts: dunkle Scheibe mit Rand in der Farbe der Wirkung, darin das Wirkungssymbol (halbe Kantenlänge)
  function badge(ctx, name, size) {
    const col = G.symbolData.badgeColors[name];
    const b = Math.round(size * 0.5);
    const x = size - b / 2 - 1;
    const y = size - b / 2 - 1;
    ctx.beginPath();
    ctx.arc(x, y, b / 2 - 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#0d0b1e';
    ctx.fill();
    ctx.lineWidth = Math.max(1, size / 32);
    ctx.strokeStyle = col;
    ctx.stroke();
    const inner = Math.round(b * 0.86);
    const src = canvas('bd-' + name, inner, col, null);
    if (src) ctx.drawImage(src, x - inner / 2, y - inner / 2, inner, inner);
  }

  // Fertige Ids für Fähigkeiten und Talente (einmal gebaut, danach nur nachgeschlagen)
  const abilityIds = new Map();
  function ability(id) {
    let s = abilityIds.get(id);
    if (s === undefined) {
      s = own('ab-' + id) ? 'ab-' + id : null;
      abilityIds.set(id, s);
    }
    return s;
  }
  const basic = (classId) => (own('basic-' + classId) ? 'basic-' + classId : null);
  const talentIds = new Map();
  function talent(talentId) {
    let s = talentIds.get(talentId);
    if (s === undefined) {
      const e = G.talentIcons && G.talentIcons[talentId];
      s = e ? (e[1] ? e[0] + '+' + e[1] : e[0]) : null;
      if (s && !has(s)) s = null;
      talentIds.set(talentId, s);
    }
    return s;
  }

  function branch(map, key) {
    let m = map.get(key);
    if (!m) map.set(key, (m = new Map()));
    return m;
  }

  // Selten (nur beim Überlauf): ältestes Bild suchen und entfernen
  function evictOldest() {
    let best = null;
    let bestMap = null;
    let bestKey = 0;
    for (const byColor of cache.values()) for (const byFrame of byColor.values()) for (const bySize of byFrame.values()) {
      for (const [k, cv] of bySize) if (!best || cv.used < best.used) { best = cv; bestMap = bySize; bestKey = k; }
    }
    if (bestMap) {
      bestMap.delete(bestKey);
      count--;
    }
  }

  // ratio: Gerätepixel je Canvas-Einheit (Standard: Pixelverhältnis des Bildschirms)
  function draw(ctx, id, x, y, size, accent, ratio, frame) {
    const cv = canvas(id, size * (ratio || window.devicePixelRatio || 1), accent, frame);
    if (cv) ctx.drawImage(cv, x - size / 2, y - size / 2, size, size);
    return !!cv;
  }

  // Eigenes Canvas-Element für DOM-Oberflächen (rein schmückend, der Text daneben trägt die Bedeutung)
  function element(id, size, accent, frame) {
    const src = canvas(id, size * Math.max(2, window.devicePixelRatio || 1), accent, frame);
    if (!src) return null;
    const cv = document.createElement('canvas');
    cv.width = src.width;
    cv.height = src.height;
    cv.getContext('2d').drawImage(src, 0, 0);
    cv.className = 'icon';
    cv.style.width = cv.style.height = `${size}px`;
    cv.setAttribute('aria-hidden', 'true');
    return cv;
  }

  // ---------- Items (Inventar, Shop, Crafting, HUD, Beute) ----------
  // Edelstein/Akzent je Seltenheit aus frames (Normal = Standard-Akzent); framed = gezeichneter Seltenheitsrahmen.
  // In Zellen mit CSS-Seltenheitsrahmen (Inventar, Ausrüstung) ohne framed, sonst doppelter Rahmen.
  const accentFor = (rarity) => (G.iconData.frames[rarity] && G.iconData.frames[rarity].accent) || null;

  function drawItem(ctx, item, x, y, size, framed, ratio) {
    return draw(ctx, item.baseId, x, y, size, accentFor(item.rarity), ratio, framed ? item.rarity : null);
  }

  // Bildadresse für HTML-Vorlagen (innerHTML), einmal je Symbol/Farbe/Größe erzeugt – nur bei Ereignissen, nie im Game Loop
  const urls = new Map();
  const revoke = (entry) => { if (entry && entry.u.startsWith('blob:')) URL.revokeObjectURL(entry.u); };
  function url(id, size, accent, frame) {
    const px = size * Math.max(2, window.devicePixelRatio || 1);
    const key = `${id}|${accent || ''}|${px}|${frame || ''}`;
    let entry = urls.get(key);
    if (!entry) {
      const cv = canvas(id, px, accent, frame);
      entry = { u: cv ? cv.toDataURL() : '' };
      urls.set(key, entry);
      // Danach kurze blob:-Adresse statt langem data:-Text (volles Inventar = 300 Bilder je Neuaufbau);
      // Abgleich über das Eintragsobjekt, damit ein verdrängter Eintrag keinen verwaisten Blob erzeugt
      if (cv && cv.toBlob && window.URL && URL.createObjectURL) {
        cv.toBlob((b) => { if (b && urls.get(key) === entry) entry.u = URL.createObjectURL(b); });
      }
      if (urls.size > 400) {
        const oldKey = urls.keys().next().value;
        revoke(urls.get(oldKey));
        urls.delete(oldKey);
      }
    }
    return entry.u;
  }

  // <img> für ein Symbol (rein schmückend: alt leer, der Text daneben trägt die Bedeutung)
  function html(id, size, accent, frame, cls) {
    const src = url(id, size, accent, frame);
    return src ? `<img class="icon${cls ? ' ' + cls : ''}" src="${src}" width="${size}" height="${size}" alt="" aria-hidden="true" draggable="false">` : '';
  }
  const itemHtml = (item, size, framed, cls) => html(item.baseId, size, accentFor(item.rarity), framed ? item.rarity : null, cls);
  // Leerer Ausrüstungsplatz: Silhouette des Typ-Symbols (items.js slots[].symbol)
  const slotHtml = (slot, size, cls) => html(G.itemData.slots[slot].symbol, size, null, 'slot', cls);

  G.icons = Object.freeze({
    has, canvas, draw, element, url, html, accentFor, drawItem, itemHtml, slotHtml, ability, basic, talent, stats,
    clearCache: () => {
      cache.clear();
      known.clear();
      count = 0;
      for (const e of urls.values()) revoke(e);
      urls.clear();
    },
  });
})();
