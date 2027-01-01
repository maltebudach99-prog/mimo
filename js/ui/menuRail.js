// Menüleiste links (0.7 M1, freigegebener Entwurf Ausgaben/0.7-menue-entwurf/m1-1, m1-2, m1-4). Einträge: js/data/menuIcons.js (rail).
// In der Pause breit mit Symbol, Name, Taste und Punkt für Neues; in den übrigen Menüs schmal nur mit Symbolen (Name und Taste als
// Schild beim Darüberfahren oder Fokus). Ein Element, einmal gebaut; sync() nur bei Ereignissen (Menü auf/zu, Reiter, Gerät) – nie im Game Loop.
// Wer welches Menü öffnet, entscheidet js/main.js (state, open, locked, isNew); die Leiste zeigt nur an und meldet Klicks.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Namen der Einträge (feste Schlüssel, damit tests/i18n sie prüfen kann)
  const LABEL = {
    pause: () => G.t('pause.title'), inventory: () => G.t('rail.inventory'), abilities: () => G.t('rail.abilities'),
    talents: () => G.t('rail.talents'), mastery: () => G.t('rail.mastery'), companions: () => G.t('rail.companions'),
    crafting: () => G.t('rail.crafting'), shop: () => G.t('rail.shop'), worlds: () => G.t('rail.worlds'), tower: () => G.t('rail.tower'), dungeon: () => G.t('rail.dungeon'),
    journal: () => G.t('rail.journal'), prestige: () => G.t('rail.prestige'), patchnotes: () => G.t('rail.patchnotes'),
  };

  class MenuRail {
    // state() → null (Leiste aus) oder { id, wide }; open(entry); locked(entry) → bool; isNew(name) → bool
    constructor({ entries, state, open, locked, isNew }) {
      this.entries = entries;
      this.state = state;
      this.openEntry = open;
      this.locked = locked;
      this.isNew = isNew;
      this.current = null;
      this.items = new Map();
      this.root = document.createElement('nav');
      this.root.id = 'menu-rail';
      this.root.className = 'menu-rail hidden';
      this.root.setAttribute('aria-label', G.t('rail.label'));
      const logo = document.createElement('div');
      logo.className = 'rail-logo';
      logo.setAttribute('translate', 'no');
      logo.textContent = 'MIMO';
      const list = document.createElement('div');
      list.className = 'rail-list';
      for (const e of entries) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rail-item';
        b.dataset.rail = e.id;
        const name = document.createElement('span');
        name.className = 'rail-name';
        name.textContent = LABEL[e.id]();
        const dot = document.createElement('span');
        dot.className = 'rail-dot hidden';
        const key = document.createElement('span');
        key.className = 'rail-key';
        key.setAttribute('translate', 'no');
        const lock = G.menuIcons.svg('lock');
        lock.classList.add('rail-lock');
        b.append(G.menuIcons.svg(e.icon), name, dot, key, lock);
        list.appendChild(b);
        this.items.set(e.id, { entry: e, el: b, name, dot, key });
      }
      this.root.append(logo, list);
      document.body.appendChild(this.root);
      this.root.addEventListener('click', (ev) => {
        const b = ev.target.closest('.rail-item');
        if (b) this.openEntry(this.items.get(b.dataset.rail).entry);
      });
      this._queued = false;
      if (G.controls && G.controls.onChange) G.controls.onChange(() => this.sync());
    }

    // Menüs beobachten (Klasse der Fenster, Ansichten der Pause, Reiter): nur Ereignisse, gebündelt in einem Mikrotask
    watch(targets) {
      const observer = new MutationObserver(() => this.queue());
      for (const t of targets) if (t.el) observer.observe(t.el, t.opts);
    }

    queue() {
      if (this._queued) return;
      this._queued = true;
      queueMicrotask(() => {
        this._queued = false;
        this.sync();
      });
    }

    // true, wenn die Leiste ein Element enthält (Fokus-Navigation zählt sie zum offenen Menü)
    contains(el) {
      return !this.root.classList.contains('hidden') && this.root.contains(el);
    }

    elementsIfShown() {
      return this.root.classList.contains('hidden') ? [] : [...this.root.querySelectorAll('.rail-item')];
    }

    sync() {
      const st = this.state();
      const on = !!st;
      this.root.classList.toggle('hidden', !on);
      document.body.classList.toggle('rail-on', on);
      document.body.classList.toggle('rail-wide', on && !!st.wide);
      this.root.classList.toggle('wide', on && !!st.wide);
      this.current = on ? st.id : null;
      if (!on) return;
      const shown = this._shown;
      for (const { entry, el, dot, key } of this.items.values()) {
        const active = entry.id === st.id;
        const locked = !active && this.locked(entry);
        el.classList.toggle('active', active);
        if (active) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
        el.classList.toggle('locked', locked);
        dot.classList.toggle('hidden', !(entry.isNew && this.isNew(entry.isNew)));
        const label = entry.key ? G.controlText.label(entry.key) : '';
        const text = label.length > 6 ? '' : label; // lange Namen („Menü-Taste“) passen nicht ins Feld
        if (key.textContent !== text) key.textContent = text;
        const title = LABEL[entry.id]() + (label ? ` (${label})` : '') + (locked ? ` – ${G.t('rail.locked')}` : '');
        if (el.title !== title) el.title = title;
        if (el.getAttribute('aria-label') !== title) el.setAttribute('aria-label', title);
        if (active && entry.id !== shown && this.root.offsetHeight < 80) el.scrollIntoView({ inline: 'nearest', block: 'nearest' }); // schmal: Leiste unten
      }
      this._shown = st.id;
    }
  }

  G.MenuRail = MenuRail;
})();
