// Menü-Symbole als SVG (0.7 M1, Daten: js/data/menuIcons.js). Einfarbig in currentColor, Größe über CSS oder size.
//   G.menuIcons.svg(name, size?)  → neues <svg>-Element (Kopie einer einmal gebauten Vorlage)
//   G.menuIcons.html(name)        → dasselbe als Text für Vorlagen (0.7 M3)
//   G.menuIcons.decorate(root)    → setzt in [data-micon="name"] ein Symbol vorn ein (einmal je Element, nur bei Aufbau/Ereignissen)
// Nie im Game Loop aufrufen: Symbole entstehen nur, wenn ein Menü gebaut wird.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const NS = 'http://www.w3.org/2000/svg';
  const templates = new Map();

  function template(name) {
    let t = templates.get(name);
    if (!t) {
      t = document.createElementNS(NS, 'svg');
      t.setAttribute('viewBox', '0 0 24 24');
      t.setAttribute('fill', 'none');
      t.setAttribute('stroke', 'currentColor');
      t.setAttribute('stroke-width', '1.9');
      t.setAttribute('stroke-linejoin', 'round');
      t.setAttribute('stroke-linecap', 'round');
      t.setAttribute('aria-hidden', 'true');
      t.setAttribute('focusable', 'false');
      t.classList.add('micon');
      t.innerHTML = G.menuIconData.icons[name] || '';
      templates.set(name, t);
    }
    return t;
  }

  function svg(name, size) {
    const el = template(name).cloneNode(true);
    if (size) {
      el.setAttribute('width', size);
      el.setAttribute('height', size);
    }
    return el;
  }

  function decorate(root) {
    for (const el of root.querySelectorAll('[data-micon]')) {
      if (el.firstElementChild && el.firstElementChild.classList.contains('micon')) continue;
      el.prepend(svg(el.dataset.micon));
    }
  }

  // Symbol als Text für HTML-Vorlagen (innerHTML), aus der einmal gebauten Vorlage
  const html = (name) => template(name).outerHTML;

  G.menuIcons = Object.freeze({ svg, html, decorate, has: (name) => Object.prototype.hasOwnProperty.call(G.menuIconData.icons, name) });
})();
