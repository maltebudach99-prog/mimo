// Fokus-Navigation für Menüs: Pfeiltasten wählen das nächste Element in der Richtung, Enter löst aus, Esc geht zurück.
// Etappe B (Controller) ruft dieselben Funktionen auf: move('left'|'right'|'up'|'down'), activate(), back().
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const NAV = ['navLeft', 'navRight', 'navUp', 'navDown'];
  const DIRS = ['left', 'right', 'up', 'down'];
  const VEC = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const SELECTOR = 'button:not(:disabled), a[href], input:not(:disabled), textarea, select, summary, [tabindex="0"]';

  class FocusNav {
    // isActive(): Navigation gilt gerade; root(): oberstes offenes Menü; onBack(): Zurück-Taste
    constructor({ isActive, root, onBack }) {
      this.isActive = isActive;
      this.root = root;
      this.onBack = onBack;
      window.addEventListener('keydown', (e) => this._onKeyDown(e), true);
    }

    _onKeyDown(e) {
      if (!this.isActive()) return;
      e.stopImmediatePropagation(); // Spieltasten und Menükürzel ruhen
      const el = e.target;
      const text = el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'range', 'file'].includes(el.type)));
      const range = el && el.tagName === 'INPUT' && el.type === 'range';
      const dir = G.controls.indexOf(e, NAV);
      if (G.controls.matches(e, 'back')) {
        e.preventDefault();
        this.back();
      } else if (dir >= 0 && !text && !(range && dir < 2)) { // links/rechts verstellt einen Regler
        e.preventDefault();
        this.move(DIRS[dir]);
      }
    }

    items() {
      const root = this.root();
      return root ? [...root.querySelectorAll(SELECTOR)].filter((el) => el.getClientRects().length > 0) : [];
    }

    // Nächstes Element in der Richtung (Abstand längs + Versatz quer)
    move(dir) {
      const items = this.items();
      const from = document.activeElement;
      if (!items.length) return;
      if (!items.includes(from)) {
        items[0].focus();
        return;
      }
      const [vx, vy] = VEC[dir];
      const a = from.getBoundingClientRect();
      let best = null;
      let bestScore = Infinity;
      for (const el of items) {
        if (el === from) continue;
        const b = el.getBoundingClientRect();
        const dx = (b.left + b.right - a.left - a.right) / 2;
        const dy = (b.top + b.bottom - a.top - a.bottom) / 2;
        const along = dx * vx + dy * vy;
        if (along <= 2) continue;
        // Querabstand zählt nur, soweit sich die Elemente nicht überlappen
        const across = vx
          ? Math.max(0, Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom))
          : Math.max(0, Math.max(a.left, b.left) - Math.min(a.right, b.right));
        const score = along + across * 3 + Math.abs(vx ? dy : dx) * 0.2;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      if (best) best.focus();
    }

    activate() {
      const el = document.activeElement;
      if (this.items().includes(el)) el.click();
    }

    back() {
      this.onBack();
    }
  }

  G.FocusNav = FocusNav;
})();