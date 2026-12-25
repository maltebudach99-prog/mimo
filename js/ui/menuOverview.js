// Menü-Übersicht (Ansicht-Taste am Controller): alle Menüs mit Symbol und Namen. Liest die Menüknöpfe oben rechts aus –
// ein neues Menü mit Knopf in .hud-buttons erscheint hier von selbst.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class MenuOverview {
    constructor({ loop, input, canOpen }) {
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.isOpen = false;
      this.root = document.createElement('div');
      this.root.id = 'menu-overview';
      this.root.className = 'overlay hidden';
      this.root.setAttribute('role', 'dialog');
      this.root.setAttribute('aria-modal', 'true');
      document.body.appendChild(this.root);
      this.root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-button]');
        if (!b) return;
        this.close();
        document.getElementById(b.dataset.button).click();
      });
      window.addEventListener('keydown', (e) => {
        if (!this.isOpen || !G.controls.matches(e, 'back')) return;
        this.close();
        e.stopImmediatePropagation();
        e.preventDefault();
      }, true);
    }

    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }

    open() {
      if (this.isOpen || !this.canOpen()) return;
      this.isOpen = true;
      this.render();
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'overview');
    }

    render() {
      const panel = document.createElement('div');
      panel.className = 'panel';
      const title = document.createElement('h1');
      title.textContent = G.t('overview.title');
      const grid = document.createElement('div');
      grid.className = 'overview-grid';
      for (const b of [...document.querySelectorAll('.hud-buttons .hud-button')].reverse()) {
        const entry = document.createElement('button');
        entry.type = 'button';
        entry.dataset.button = b.id;
        const icon = document.createElement('span');
        icon.className = 'overview-icon';
        const name = G.menuIconData && G.menuIconData.buttons[b.id]; // gemeinsamer Symbolsatz (0.7 M1), sonst das Schriftzeichen
        if (name && G.menuIcons) icon.appendChild(G.menuIcons.svg(name));
        else icon.textContent = b.dataset.glyph || b.firstChild.textContent;
        entry.append(icon, b.getAttribute('aria-label'));
        grid.appendChild(entry);
      }
      panel.append(title, grid);
      this.root.replaceChildren(panel);
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'overview');
    }
  }

  G.MenuOverview = MenuOverview;
})();
