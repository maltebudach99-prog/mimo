// Fokus-Navigation für Menüs: wählt das nächste Element in der Richtung, löst aus, geht zurück.
//   Tastatur   nur auf dem Titelbildschirm (isActive): Pfeiltasten, Enter, Esc – in den Spielmenüs bleibt sie wie gewohnt
//   Controller überall: move('left'|'right'|'up'|'down'), activate(), back(), tab(±1), context(), scroll(px)
// Damit beim Controller immer etwas sichtbar ausgewählt ist, holt ensure() den Fokus zurück, sobald ein Menü aufgeht oder
// sich neu aufbaut (watch). Auszeichnung im HTML: [data-focus] = beim Öffnen gewählt, [data-tabs] = Reiterleiste (aktiv: .active),
// tabindex="-1" = nur per Controller anwählbar (z. B. Inventar-Raster, kein Tabulator-Stopp).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const NAV = ['navLeft', 'navRight', 'navUp', 'navDown'];
  const DIRS = ['left', 'right', 'up', 'down'];
  const VEC = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const SELECTOR = 'button:not(:disabled), a[href], input:not(:disabled), textarea, select, summary, [tabindex]';
  const SCROLL_STEP = 140;

  const visible = (el) => el.getClientRects().length > 0 && !el.closest('[inert]'); // inert = unter einem Fenster (z. B. Kauf-Vorschau)
  const isText = (el) => el.tagName === 'INPUT' && !['checkbox', 'range', 'file'].includes(el.type);
  const center = (r) => [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
  // Kennung eines Elements, um es nach einem Neuaufbau wiederzufinden
  const signature = (el) => el.id || (Object.keys(el.dataset).length ? el.tagName + JSON.stringify(el.dataset) : '');

  class FocusNav {
    // isActive(): Tastatur-Navigation gilt gerade; root(): oberstes offenes Menü; onBack(): Zurück; onText(feld): Textfeld per Controller bearbeiten
    // extra (0.7 M1, optional): { items() → weitere Elemente neben dem Menü (Menüleiste), contains(el) } – zählen zum offenen Menü
    constructor({ isActive, root, onBack, onText, extra }) {
      this.isActive = isActive;
      this.root = root;
      this.extra = extra || null;
      this.onBack = onBack;
      this.onText = onText || (() => {});
      this.last = new WeakMap(); // Menü → zuletzt gewähltes Element { key, rect }
      this.scroller = null;
      window.addEventListener('keydown', (e) => this._onKeyDown(e), true);
      document.addEventListener('focusin', () => { if (G.controls.device === 'pad') this._remember(); });
      G.controls.onChange(() => this.ensure());
    }

    // Menüs beobachten: Öffnen und Neuaufbau (nur Ereignisse, nie im Game Loop). onShow(element): Menü wurde sichtbar
    watch(overlays, onShow) {
      const observer = new MutationObserver((records) => {
        for (const r of records) {
          const el = r.target;
          if (r.type !== 'attributes' || !el.classList.contains('overlay')) continue;
          if (!el.classList.contains('hidden') && /\bhidden\b/.test(r.oldValue || '')) {
            this.last.delete(el);
            if (onShow) onShow(el);
          }
        }
        this.ensure();
      });
      for (const el of overlays) observer.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'disabled'], attributeOldValue: true });
    }

    _onKeyDown(e) {
      if (!this.isActive()) return;
      e.stopImmediatePropagation(); // Spieltasten und Menükürzel ruhen
      const el = e.target;
      const text = el && (el.tagName === 'TEXTAREA' || isText(el));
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

    // Elemente des offenen Menüs; mit Menüleiste (extra) dahinter deren Einträge – Menüelemente zuerst (Fokus beim Öffnen bleibt im Menü)
    items() {
      const root = this.root();
      if (!root) return [];
      const own = [...root.querySelectorAll(SELECTOR)].filter(visible);
      return this.extra ? own.concat(this.extra.items().filter(visible)) : own;
    }

    // gehört el zum offenen Menü (oder zur Menüleiste daneben)?
    _inside(root, el) {
      return !!el && el !== root && (root.contains(el) || (!!this.extra && this.extra.contains(el)));
    }

    _remember() {
      const root = this.root();
      const el = document.activeElement;
      if (root && el && el !== root && root.contains(el)) this.last.set(root, { key: signature(el), rect: el.getBoundingClientRect() }); // Leiste nicht merken
    }

    // Controller: Ist nichts (mehr) ausgewählt, dasselbe Element nach einem Neuaufbau, sonst das nächstgelegene, sonst das erste wählen
    ensure() {
      const root = this.root();
      const fresh = root !== this._root; // anderes Menü offen: Fokus von der Menüleiste ins neue Menü holen
      this._root = root;
      if (G.controls.device !== 'pad' || !root) return;
      const now = document.activeElement;
      if (this._inside(root, now) && !(fresh && !root.contains(now)) && !now.disabled && now.matches(SELECTOR) && visible(now)) return;
      const items = this.items().filter((el) => root.contains(el)); // neu wählen nur im Menü selbst, nie auf der Leiste (z. B. Kiste öffnet sich)
      if (!items.length) {
        if (now && now !== document.body) now.blur(); // z. B. Kiste öffnet sich: nichts dahinter auslösen
        return;
      }
      const last = this.last.get(root);
      let target = null;
      if (last) {
        const same = last.key ? items.filter((el) => signature(el) === last.key) : [];
        const [x, y] = center(last.rect);
        let best = Infinity;
        for (const el of same.length ? same : items) {
          const [ex, ey] = center(el.getBoundingClientRect());
          const d = (ex - x) ** 2 + (ey - y) ** 2;
          if (d < best) {
            best = d;
            target = el;
          }
        }
      } else {
        target = items.find((el) => el.hasAttribute('data-focus')) || items.find((el) => el.matches('[data-tabs] .active')) ||
          items.find((el) => !el.classList.contains('inv-close')) || items[0];
      }
      target.focus();
    }

    // Nächstes Element in der Richtung (Abstand längs + Versatz quer)
    move(dir) {
      const items = this.items();
      const from = document.activeElement;
      const [vx, vy] = VEC[dir];
      if (!items.length) return;
      if (!items.includes(from)) {
        if (G.controls.device === 'pad') this.ensure();
        else items[0].focus();
        return;
      }
      if (vx && from.type === 'range') { // Regler per Controller verstellen (die Tastatur kann das selbst)
        if (vx > 0) from.stepUp();
        else from.stepDown();
        from.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      const a = from.getBoundingClientRect();
      // fester Weg (0.7 M3): data-nav-right="id" usw. springt direkt dorthin, wenn das Ziel anwählbar ist und ganz in dieser Richtung liegt
      // (z. B. Klassenzeile → „… wählen“; schmal liegt der Knopf darunter, dann gilt die normale Suche)
      const jump = from.dataset && from.dataset['nav' + dir[0].toUpperCase() + dir.slice(1)];
      const fixed = jump && document.getElementById(jump);
      if (fixed && items.includes(fixed)) {
        const f = fixed.getBoundingClientRect();
        if ((vx > 0 && f.left >= a.right) || (vx < 0 && f.right <= a.left) || (vy > 0 && f.top >= a.bottom) || (vy < 0 && f.bottom <= a.top)) { fixed.focus(); return; }
      }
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
      else if (vy) this.scroll(vy * SCROLL_STEP); // nichts mehr anwählbar: Rest des Textes zeigen
    }

    activate() {
      const el = document.activeElement;
      const items = this.items();
      if (!items.includes(el)) {
        const root = this.root();
        if (root && !items.length) root.click(); // z. B. Kisten-Animation überspringen
        else this.ensure();
        return;
      }
      this._remember();
      if (el.tagName === 'SELECT') {
        el.selectedIndex = (el.selectedIndex + 1) % el.options.length;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (isText(el)) this.onText(el);
      else el.click();
    }

    back() {
      this.onBack();
    }

    // Vorheriger/nächster Reiter des offenen Menüs
    tab(step) {
      const root = this.root();
      const bar = root && [...root.querySelectorAll('[data-tabs]')].find(visible);
      if (!bar) return;
      const list = [...bar.querySelectorAll('button:not(:disabled)')].filter(visible);
      const i = list.findIndex((b) => b.classList.contains('active'));
      if (list.length < 2) return;
      list[(i + step + list.length) % list.length].click();
      const active = root.querySelector('[data-tabs] .active'); // Leiste kann neu aufgebaut sein
      if (active) active.focus();
    }

    // Zweite Aktion eines Elements (wie Rechtsklick): Item an-/ablegen, Talentpunkt entfernen
    context() {
      const el = document.activeElement;
      if (!this.items().includes(el)) return;
      this._remember();
      el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    }

    scroll(px) {
      const root = this.root();
      if (!root) return;
      const from = document.activeElement;
      const s = this.scroller;
      if (!s || s.root !== root || s.from !== from || !s.el.isConnected || s.el.scrollHeight <= s.el.clientHeight) this.scroller = this._findScroller(root, from);
      if (this.scroller) this.scroller.el.scrollTop += px;
    }

    _findScroller(root, from) {
      const can = (el) => el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY);
      let el = root.contains(from) ? from : root;
      while (el && el !== root.parentElement) {
        if (can(el)) return { root, from, el };
        el = el.parentElement;
      }
      el = [...root.querySelectorAll('div, section, aside, p')].find(can);
      return el ? { root, from, el } : null;
    }
  }

  G.FocusNav = FocusNav;
})();
