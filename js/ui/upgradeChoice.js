// Auswahl einer von 3 Verbesserungen beim Stufenaufstieg. Spiel pausiert währenddessen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class UpgradeChoice {
    // canOpen(): false, solange etwas Wichtigeres offen ist (Klassenauswahl, Niederlage)
    constructor({ upgrades, player, loop, input, canOpen, onChosen }) {
      this.upgrades = upgrades;
      this.player = player;
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.onChosen = onChosen;
      this.root = document.getElementById('upgrade-choice');
      this.cards = document.getElementById('upgrade-cards');
      this.isOpen = false;

      // Erfassungsphase: Tasten abfangen, bevor das Pausenmenü (Esc) oder Fähigkeiten reagieren
      window.addEventListener('keydown', (e) => {
        if (!this.isOpen) return;
        const index = G.controls.indexOf(e, ['choice1', 'choice2', 'choice3']);
        if (index >= 0 && this.upgrades.offer && this.upgrades.offer[index]) this.choose(this.upgrades.offer[index]);
        e.stopImmediatePropagation();
        e.preventDefault();
      }, true);
    }

    openIfPending() {
      if (this.isOpen || this.upgrades.pending <= 0 || !this.canOpen()) return;
      const offer = this.upgrades.offer || this.upgrades.rollOffer(this.player);
      if (offer.length === 0) {
        this.upgrades.pending = 0; // alles ausgereizt
        return;
      }
      this._render(offer);
      this.isOpen = true;
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'upgrade');
    }

    _render(offer) {
      this.cards.textContent = '';
      offer.forEach((id, i) => {
        const u = this.upgrades.byId[id];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'upgrade-card';
        if (G.menuArt) btn.style.setProperty('--upc', G.menuArt.upgradeColors[id] || 'var(--m-light)'); // eigene Farbe je Verbesserung (0.7 M3)
        const icon = document.createElement('span');
        icon.className = 'upgrade-icon';
        // Gezeichnetes Symbol in der Farbe der Verbesserung (js/data/symbolIcons.js up-…); Emoji nur, falls keins da ist
        const art = G.icons && G.icons.element('up-' + id, 44, G.menuArt ? G.menuArt.upgradeColors[id] : null);
        if (art) icon.appendChild(art);
        else icon.textContent = u.icon;
        const name = document.createElement('strong');
        name.textContent = u.name;
        const text = document.createElement('span');
        text.textContent = u.text;
        const stack = document.createElement('small');
        stack.className = 'muted';
        stack.textContent = G.t('upgrade.stacks', { count: this.upgrades.stackCount(id), max: u.maxStacks });
        const key = document.createElement('span');
        key.className = 'keys-only';
        // Taste als Kappe: Text vor der Zahl aus demselben Text „ · Taste {key}“ (Platzhalter am Ende)
        const keyText = G.t('upgrade.key', { key: '\u0000' }).split('\u0000');
        const cap = document.createElement('kbd');
        cap.className = 'm-key';
        cap.textContent = String(i + 1);
        key.append(keyText[0], cap, keyText[1] || '');
        stack.appendChild(key);
        btn.append(icon, name, text, stack);
        btn.addEventListener('click', () => this.choose(id));
        this.cards.appendChild(btn);
      });
      const first = this.cards.querySelector('button');
      if (first) first.focus();
    }

    choose(id) {
      this.upgrades.choose(id);
      if (this.onChosen) this.onChosen(this.upgrades.byId[id]);
      this.close();
      this.openIfPending(); // weitere offene Auswahl (mehrere Stufen auf einmal)
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'upgrade');
    }
  }

  G.UpgradeChoice = UpgradeChoice;
})();
