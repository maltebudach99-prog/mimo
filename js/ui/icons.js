// Gezeichnete Symbole mit Cache (Daten: js/data/icons.js). Heute: Titelbildschirm. Gedacht auch für Inventar und Shop (0.6):
//   Canvas:  G.icons.draw(ctx, item.baseId, x, y, größe, farbe)  – x/y = Mitte, farbe z. B. Seltenheitsfarbe
//   DOM:     element.appendChild(G.icons.element(item.baseId, größe, farbe))
// Jedes Symbol wird je Farbe und Auflösungsstufe nur einmal gezeichnet.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const STEPS = [32, 48, 64, 96, 128, 192, 256]; // Auflösungsstufen: Größenänderungen erzeugen nicht ständig neue Bilder
  const LIMIT = 120;
  const cache = new Map();
  const paths = new Map();
  const stats = { renders: 0 };

  const has = (id) => Object.prototype.hasOwnProperty.call(G.iconData.icons, id);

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

  function render(ctx, id, accent) {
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

  // Fertiges Bild (nicht verändern, wird geteilt); px = gewünschte Kantenlänge in Gerätepixeln
  function canvas(id, px, accent) {
    if (!has(id)) return null;
    const color = accent || G.iconData.defaultAccent;
    const size = STEPS.find((s) => s >= px) || STEPS[STEPS.length - 1];
    const key = `${id}|${color}|${size}`;
    let cv = cache.get(key);
    if (cv) {
      cache.delete(key); // zuletzt benutzt: ans Ende
      cache.set(key, cv);
      return cv;
    }
    cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d');
    ctx.scale(size / 70, size / 70);
    ctx.translate(3, 3); // Rand für den Umriss
    render(ctx, id, color);
    cache.set(key, cv);
    if (cache.size > LIMIT) cache.delete(cache.keys().next().value);
    stats.renders++;
    return cv;
  }

  // ratio: Gerätepixel je Canvas-Einheit (Standard: Pixelverhältnis des Bildschirms)
  function draw(ctx, id, x, y, size, accent, ratio) {
    const cv = canvas(id, size * (ratio || window.devicePixelRatio || 1), accent);
    if (cv) ctx.drawImage(cv, x - size / 2, y - size / 2, size, size);
    return !!cv;
  }

  // Eigenes Canvas-Element für DOM-Oberflächen (rein schmückend, der Text daneben trägt die Bedeutung)
  function element(id, size, accent) {
    const src = canvas(id, size * Math.max(2, window.devicePixelRatio || 1), accent);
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

  G.icons = Object.freeze({ has, canvas, draw, element, stats, clearCache: () => cache.clear() });
})();
