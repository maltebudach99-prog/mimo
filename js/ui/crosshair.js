// Zielkreuz (seit 0.6): eigener Mauszeiger über dem Spielfeld als CSS-Cursor (SVG als data-URL, Hotspot Mitte).
// Kein Zeichnen im Canvas (keine Eingabeverzögerung, Game Loop unberührt). Gesetzt nur bei Ereignissen (Start, Einstellung geändert);
// Menüs und Overlays behalten ihren eigenen Zeiger. Immer zweifarbig: helle Farbe + dunkler Rand – auf jedem Boden lesbar.
// Daten (Farben, Größen, Form): G.effectData.crosshair (js/data/effects.js).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const cache = {}; // fertige cursor-Werte je Farbe/Größe (nur bei Bedarf gebaut)

  // SVG im Raster 32×32: vier Arme mit Lücke um die Mitte + Mittelpunkt; erst der dunkle Rand (breiter), dann die Farbe darüber
  function svg(color, edge, px, S) {
    const c = 16, a = S.gap, b = S.arm;
    const arms = `M${c} ${c - b}V${c - a}M${c} ${c + a}V${c + b}M${c - b} ${c}H${c - a}M${c + a} ${c}H${c + b}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 32 32">`
      + `<path d="${arms}" stroke="${edge}" stroke-width="${S.line + 2 * S.edge}" stroke-linecap="round" fill="none"/>`
      + `<circle cx="${c}" cy="${c}" r="${S.dot + S.edge}" fill="${edge}"/>`
      + `<path d="${arms}" stroke="${color}" stroke-width="${S.line}" stroke-linecap="round" fill="none"/>`
      + `<circle cx="${c}" cy="${c}" r="${S.dot}" fill="${color}"/>`
      + '</svg>';
  }

  // CSS-Wert für cursor; unbekannte Schlüssel fallen auf den Standard zurück
  function cursorFor(colorKey, sizeKey) {
    const D = G.effectData.crosshair;
    const ck = D.colors[colorKey] ? colorKey : D.defaultColor;
    const sk = D.sizes[sizeKey] ? sizeKey : D.defaultSize;
    const key = ck + '|' + sk;
    if (!cache[key]) {
      const px = D.sizes[sk];
      const half = Math.round(px / 2);
      cache[key] = `url("data:image/svg+xml,${encodeURIComponent(svg(D.colors[ck], D.edge, px, D.shape))}") ${half} ${half}, crosshair`;
    }
    return cache[key];
  }

  G.crosshair = {
    cursorFor,
    // Ereignis: auf das Spielfeld (Canvas) anwenden; schreibt nur bei echtem Wechsel
    apply(el, colorKey, sizeKey) {
      if (!el) return;
      const v = cursorFor(colorKey, sizeKey);
      if (el.style.cursor !== v) el.style.cursor = v;
    },
  };
})();
