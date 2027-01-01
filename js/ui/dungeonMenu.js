// Dungeon-Fenster (0.10 D2g): Menüeintrag „Dungeon“ (Menüleiste, Menü-Übersicht). Zeigt Zugang, Laufstand und die Knöpfe
// Lauf beginnen / fortsetzen / aufgeben. Nur sichtbar, wenn der Dungeon freigegeben ist (G.dungeonVisible: G.dungeonRelease oder
// Vorschau). Wer was darf, entscheidet js/main.js (actions); das Fenster zeigt nur an. DOM nur beim Öffnen und bei Klicks.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  class DungeonMenu {
    // actions: { blocked() → Text|null, run() → lauf|null, inside() → bool, start(), resume(), giveUp() }
    constructor({ loop, input, canOpen, actions }) {
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.actions = actions;
      this.isOpen = false;
      this.root = document.createElement('div');
      this.root.id = 'dungeon';
      this.root.className = 'overlay hidden';
      this.root.setAttribute('role', 'dialog');
      this.root.setAttribute('aria-modal', 'true');
      this.root.setAttribute('aria-labelledby', 'dungeon-title');
      document.body.appendChild(this.root);
      this.root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-dungeon]');
        if (!b || b.disabled) return;
        const what = b.dataset.dungeon;
        if (what === 'close') return this.close();
        if (what === 'giveUp') {
          G.confirmDialog({ title: G.t('dungeon.giveUpTitle'), text: G.t('dungeon.giveUpText'), confirmLabel: G.t('dungeon.giveUp') })
            .then((ok) => { if (ok) { this.close(); this.actions.giveUp(); } });
          return;
        }
        this.close();
        if (what === 'start') this.actions.start();
        else if (what === 'resume') this.actions.resume();
      });
      window.addEventListener('keydown', (e) => {
        if (!this.isOpen || G.confirmDialog.isOpen() || !G.controls.matches(e, 'back')) return;
        this.close();
        e.stopImmediatePropagation();
        e.preventDefault();
      }, true);
    }

    toggle() { if (this.isOpen) this.close(); else this.open(); }

    open() {
      if (this.isOpen || !G.dungeonVisible() || !this.canOpen()) return false;
      this.isOpen = true;
      this.render();
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'dungeon');
      const first = this.root.querySelector('button.btn-go:not(:disabled)');
      if (first) first.focus();
      return true;
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'dungeon');
    }

    render() {
      const A = this.actions, run = A.run(), inside = A.inside(), why = A.blocked();
      const lives = G.dungeonData.run.lives, seals = G.dungeonData.run.seals;
      let status;
      if (why) status = `<p class="dg-locked">${esc(why)}</p>`;
      else if (run) status = `<p class="dg-run">${esc(G.t('dungeon.runOpen'))} ${esc(G.t('dungeon.status', { seals: run.siegel.length, max: seals, lives: run.wiederbelebungen }))}</p>`;
      else status = `<p class="dg-run">${esc(G.t('dungeon.noRun'))}</p>`;
      let buttons = '';
      if (inside) buttons += `<button type="button" class="danger" data-dungeon="giveUp">${esc(G.t('dungeon.giveUp'))}</button>`;
      else if (run) {
        buttons += `<button type="button" class="btn-go" data-dungeon="resume"${why ? ' disabled' : ''}>${esc(G.t('dungeon.resume'))}</button>`;
        buttons += `<button type="button" class="danger" data-dungeon="giveUp">${esc(G.t('dungeon.giveUp'))}</button>`;
      } else buttons += `<button type="button" class="btn-go" data-dungeon="start"${why ? ' disabled' : ''}>${esc(G.t('dungeon.start'))}</button>`;
      buttons += `<button type="button" data-dungeon="close">${esc(G.t('common.close'))}</button>`;
      this.root.innerHTML = `<div class="panel dg-panel"><header class="dmap-head"><h1 id="dungeon-title">${esc(G.t('dungeon.title'))}</h1>` +
        `<button type="button" class="inv-close" data-dungeon="close" title="${esc(G.t('common.close'))}">✕</button></header>` +
        `<p>${esc(G.t('dungeon.about', { lives, seals }))}</p>` +
        `<p class="dg-preview">${esc(G.t('dungeon.preview'))}</p>${status}<div class="dg-buttons">${buttons}</div></div>`;
    }
  }

  G.DungeonMenu = DungeonMenu;
})();
