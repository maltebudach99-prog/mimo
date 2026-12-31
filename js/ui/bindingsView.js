// Einstellungen → „Steuerung belegen“: je Aktion zwei Tasten und ein Controller-Knopf. Feld auswählen, Taste drücken.
// Regeln (Widersprüche, Tausch) stehen in G.controls.planBinding, gespeichert wird die Einstellung „bindings“ (gilt fürs Gerät).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TIMEOUT = 8000; // ms ohne Eingabe → abbrechen

  const NAMES = {
    moveUp: () => G.t('action.moveUp'),
    moveDown: () => G.t('action.moveDown'),
    moveLeft: () => G.t('action.moveLeft'),
    moveRight: () => G.t('action.moveRight'),
    attack: () => G.t('action.attack'),
    ability1: () => G.t('action.ability', { n: 1 }),
    ability2: () => G.t('action.ability', { n: 2 }),
    ability3: () => G.t('action.ability', { n: 3 }),
    ability4: () => G.t('action.ability', { n: 4 }),
    ultimate: () => G.t('talents.kindUltimate'),
    towerPotion: () => G.t('action.towerPotion'),
    towerBuff: () => G.t('action.towerBuff'),
    classPower: () => G.t('action.classPower'),
    pause: () => G.t('pause.title'),
    menuOverview: () => G.t('overview.title'),
    menuSkills: () => G.t('hudButton.skills'),
    menuInventory: () => G.t('hudButton.inventory'),
    menuShop: () => G.t('hudButton.shop'),
    menuJournal: () => G.t('hudButton.journal'),
    menuWorlds: () => G.t('hudButton.worlds'),
    menuCompanions: () => G.t('hudButton.companions'),
    menuCrafting: () => G.t('hudButton.crafting'),
    menuPrestige: () => G.t('hudButton.prestige'),
    menuPatchnotes: () => G.t('hudButton.patchnotes'),
    menuSettings: () => G.t('pause.settings'),
    tabNext: () => G.t('action.tabNext'),
    tabPrev: () => G.t('action.tabPrev'),
    itemAction: () => G.t('action.itemAction'),
  };

  class BindingsView {
    constructor({ settings, onChanged }) {
      this.settings = settings;
      this.onChanged = onChanged;
      this.list = document.getElementById('bindings-list');
      this.hint = document.getElementById('bindings-hint');
      this.cell = null; // Feld, das gerade auf eine Eingabe wartet
      this.list.addEventListener('click', (e) => {
        const cell = e.target.closest('[data-device]');
        if (cell) this._listen(cell);
      });
      document.getElementById('bindings-reset').addEventListener('click', () => this._reset());
      window.addEventListener('pointerdown', () => this.stop(), true);
      G.controls.onChange(() => this._update());
    }

    open() {
      const C = G.controls;
      const cell = (device, id, index) => `<button type="button" class="bind" data-device="${device}" data-bind="${id}" data-index="${index}"></button>`;
      let html = `<span></span><strong class="bind-keys">${G.t('bindings.keys')}</strong><strong>${G.t('bindings.pad')}</strong>`;
      for (const id of Object.keys(C.data.actions)) {
        const def = C.data.actions[id];
        if (def.fixed) continue;
        html += `<span>${NAMES[id]()}</span>` +
          (def.padOnly ? '<span class="muted bind-keys">–</span>' : cell('keys', id, 0) + cell('keys', id, 1)) +
          (def.keyFixed ? `<span class="muted">${G.t('bindings.leftStick')}</span>` : cell('pad', id, 0));
      }
      this.list.innerHTML = html;
      this._update();
    }

    _update() {
      const C = G.controls;
      for (const b of this.list.querySelectorAll('[data-device]')) {
        const input = C.active[b.dataset.device][b.dataset.bind][Number(b.dataset.index)];
        b.classList.toggle('listening', b === this.cell);
        b.textContent = b === this.cell ? '…' : !input ? '–' : b.dataset.device === 'pad' ? G.controlText.padName(input) : G.controlText.keyName(input);
        b.setAttribute('aria-label', `${NAMES[b.dataset.bind]()}: ${b.textContent}`);
      }
      this.hint.textContent = !this.cell ? G.t('bindings.hint') : this.cell.dataset.device === 'pad' ? G.t('bindings.pressPad') : G.t('bindings.pressKey');
    }

    _listen(cell) {
      this.stop();
      this.cell = cell;
      this.timer = setTimeout(() => this.stop(), TIMEOUT);
      G.controls.capture = (device, input) => this._captured(device, input);
      this._update();
    }

    stop() {
      if (!this.cell) return;
      clearTimeout(this.timer);
      this.cell = null;
      G.controls.capture = null;
      this._update();
    }

    async _captured(device, input) {
      const C = G.controls;
      const cell = this.cell;
      this.stop();
      const { bind, index } = cell.dataset;
      const clear = device === 'keys' && C.keys('clearBinding').includes(input);
      if (!clear && (device !== cell.dataset.device || C.keys('back').includes(input))) return; // andere Eingabe = abbrechen
      const plan = C.planBinding(cell.dataset.device, bind, Number(index), clear ? null : input);
      if (plan.blocked) {
        G.toast(G.t('bindings.blocked'), 'error', 4000);
        return;
      }
      if (plan.moved.length) {
        const name = device === 'pad' ? G.controlText.padName(input) : G.controlText.keyName(input);
        const other = plan.moved.map((m) => NAMES[m.action]()).join(', ');
        const gets = plan.moved.find((m) => m.input);
        const ok = await G.confirmDialog({
          title: G.t('bindings.swapTitle'),
          text: gets
            ? G.t('bindings.swapText', { key: name, other, old: device === 'pad' ? G.controlText.padName(gets.input) : G.controlText.keyName(gets.input), gets: NAMES[gets.action]() })
            : G.t('bindings.takeText', { key: name, other }),
          confirmLabel: gets ? G.t('bindings.swapOk') : G.t('bindings.takeOk'),
          danger: false,
        });
        cell.focus();
        if (!ok) return;
      }
      this._save(Object.assign({}, this.settings.get('bindings'), { [cell.dataset.device]: plan.lists }));
    }

    async _reset() {
      this.stop();
      const ok = await G.confirmDialog({ title: G.t('bindings.reset'), text: G.t('bindings.resetText'), confirmLabel: G.t('bindings.resetOk'), danger: false });
      document.getElementById('bindings-reset').focus();
      if (ok) this._save({});
    }

    _save(bindings) {
      this.settings.set('bindings', bindings); // wirkt sofort (applySettings → controls.setBindings)
      this.onChanged();
      this._update();
    }
  }

  G.BindingsView = BindingsView;
})();
