// Titelbildschirm (DOM-Teil): Hauptknopf, Menü, Patchnotes-Karte, Plätze, Figur-Angaben, Tooltips, Mitwirkende.
// Liest Spielstände nur als Vorschau (G.SaveSlots.preview) und schreibt selbst nichts; geladen wird erst mit play().
// Gezeichneter Teil: js/ui/titleScene.js, Verwaltung: js/ui/slotManager.js.
// Ein „Beenden“-Knopf der Desktop-Version gehört später ans Ende von #title-nav.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Angaben mit „·“: Teile bleiben zusammen, den Trenner am Zeilenumbruch entfernt _breakCaption()
  const parts = (text) => text.split(' · ').map((x) => `<span>${esc(x)}</span>`).join('<i> · </i>');

  // Angaben eines Platzes als Text (Platz-Liste, Verwaltung, Rückfragen) → { name, sub }
  G.slotLabel = function slotLabel(p) {
    if (p.status === 'newer') return { name: G.t('title.slotNewer'), sub: G.t('title.slotNewerSub') };
    if (p.status === 'unreadable') return { name: G.t('title.slotUnreadable'), sub: G.t('title.slotUnreadableSub') };
    if (p.vacant) return { name: G.t('title.newGame'), sub: G.t('title.slotFree') };
    const s = p.summary;
    return {
      name: s.name || G.questData.defaultName,
      sub: s.classId ? G.t('title.slotSub', { class: G.classes[s.classId].name, level: s.level }) : G.t('save.previewNoClass'),
    };
  };

  class TitleScreen {
    // onPlay(slot): Platz laden und spielen
    constructor({ slots, settings, patchNotes, patchNotesMenu, saveMenu, saveManager, onPlay }) {
      const $ = (id) => document.getElementById(id);
      this.slots = slots;
      this.patchNotes = patchNotes;
      this.patchNotesMenu = patchNotesMenu;
      this.saveMenu = saveMenu;
      this.onPlay = onPlay;
      this.isOpen = false;
      this.selected = slots.selected();
      this.root = $('title');
      this.stage = $('title-stage');
      this.playButton = $('title-play');
      this.slotList = $('title-slots');
      this.caption = $('title-caption');
      this.tooltip = $('title-tooltip');
      this.credits = $('title-credits');
      this.scene = new G.TitleScene({
        canvas: $('title-canvas'),
        stage: this.stage,
        data: G.titleData,
        quality: () => settings.qualityPreset(),
        mode: () => settings.get('quality'),
      });
      settings.onChange(() => {
        this.scene.dirty = true; // Zahl der Schwebeteilchen hängt an der Effektqualität
        if (this.isOpen) this.scene.draw();
      });
      this.manager = new G.SlotManager({ slots, saveManager, onChanged: () => this.refresh() });

      this.playButton.addEventListener('click', () => this.play(this.selected));
      this.slotList.addEventListener('click', (e) => {
        const b = e.target.closest('[data-slot]');
        if (b) this.select(Number(b.dataset.slot));
      });
      $('title-manage').addEventListener('click', () => this.manager.open());
      const notes = () => this.patchNotesMenu.open(true);
      $('title-patchnotes').addEventListener('click', notes);
      $('title-news-all').addEventListener('click', notes);
      $('title-settings').addEventListener('click', () => this.saveMenu.openSettingsOnly());
      $('title-credits-open').addEventListener('click', () => this._openCredits());
      $('title-quit').addEventListener('click', () => { if (G.desktop) G.desktop.confirmQuit(); }); // nur Desktop-Version sichtbar
      $('title-credits-close').addEventListener('click', () => this._closeCredits());
      for (const b of this.root.querySelectorAll('[data-icon]')) b.prepend(G.icons.element(b.dataset.icon, 26, '#ff7ad9'));
      this._buildNews();
      this._buildOrbitKeys();

      // Tooltips: Maus/Finger über dem Canvas-Orbit
      this.stage.addEventListener('pointermove', (e) => this._showSlot(this.scene.slotAt(e.clientX, e.clientY)));
      this.stage.addEventListener('pointerdown', (e) => this._showSlot(this.scene.slotAt(e.clientX, e.clientY)));
      this.stage.addEventListener('pointerleave', () => this._showSlot(null));
      window.addEventListener('resize', () => {
        if (!this.isOpen) return;
        this._breakCaption();
        this._placeOrbitKeys();
      });
      // Schmale Bildschirme scrollen: Das Bild scrollt mit, nur der Tooltip (feste Lage) verschwindet
      this.root.addEventListener('scroll', () => this._showSlot(null), { passive: true });
      // Anderer Tab hat etwas geändert
      window.addEventListener('storage', () => { if (this.isOpen) this.refresh(); });
    }

    open() {
      this.isOpen = true;
      this.root.classList.remove('hidden');
      document.body.classList.add('title-open');
      this.scene.start();
      this.refresh();
      this.playButton.focus();
    }

    close() {
      this.isOpen = false;
      this._showSlot(null);
      this.manager.close();
      this.credits.classList.add('hidden');
      this.root.classList.add('hidden');
      document.body.classList.remove('title-open');
      this.scene.stop();
    }

    // Gesperrte Plätze (neuere Version/unlesbar) lassen sich nicht starten
    canPlay(p) {
      return p.vacant || p.status === 'ok';
    }

    play(slot) {
      if (!this.isOpen || !this.canPlay(this.slots.preview(slot))) return false;
      this.close();
      this.onPlay(slot);
      return true;
    }

    select(slot) {
      this.selected = slot;
      this.refresh();
    }

    // Nach Auswahl und Verwaltung neu einlesen (nie pro Frame)
    refresh() {
      const list = this.slots.list();
      const p = list[this.selected - 1];
      const hadFocus = this.slotList.contains(document.activeElement);
      this.slotList.innerHTML = list.map((s) => {
        const label = G.slotLabel(s);
        const on = s.slot === this.selected;
        return `<button type="button" class="title-slot${on ? ' selected' : ''}${s.vacant ? ' vacant' : ''}" data-slot="${s.slot}" aria-pressed="${on}">` +
          `<span class="title-slot-no">${s.slot}</span><span><strong>${esc(label.name)}</strong><small>${esc(label.sub)}</small></span>` +
          `<span class="title-slot-cls${s.summary && s.summary.classId ? '' : ' plus'}" aria-hidden="true">${s.summary && s.summary.classId ? '' : '+'}</span></button>`;
      }).join('');
      for (const b of this.slotList.querySelectorAll('.title-slot-cls:not(.plus)')) { // Klassensymbol rechts am Platz
        const cls = list[Number(b.parentElement.dataset.slot) - 1].summary.classId;
        b.appendChild(G.icons.element('basic-' + cls, 40, G.classes[cls].colors.accent, 'cls-' + cls));
      }
      if (hadFocus) this.slotList.querySelector('.selected').focus();
      const label = G.slotLabel(p);
      this.playButton.disabled = !this.canPlay(p);
      this.playButton.textContent = p.vacant || !this.canPlay(p) ? label.name : G.t('title.play', { name: label.name });
      document.getElementById('title-badge').classList.toggle('hidden', !this.patchNotes.shouldShow());
      this._renderHero(p);
    }

    // Figur des gewählten Platzes: eigene Inventar-Instanz aus der Vorschau, nicht am Speichersystem angemeldet
    _renderHero(p) {
      this._showSlot(null);
      const s = p.summary;
      const classDef = s && s.classId ? G.classes[s.classId] : null;
      this.inventory = null;
      if (!classDef) {
        this.scene.setModel(null);
        const label = G.slotLabel(p);
        const sub = this.canPlay(p) ? G.t('title.freeHint') : label.sub;
        this.caption.innerHTML = `<div><h2>${esc(label.name)}</h2><p>${esc(sub)}</p></div>`; // div: Text zwischen den Rauten
      } else {
        const inv = new G.Inventory({ data: G.itemData });
        inv.classIdProvider = () => s.classId;
        if (p.save.data.inventory) inv.deserialize(p.save.data.inventory);
        this.inventory = inv;
        this.scene.setModel({ classDef, look: G.equipmentLook.build(s.classId, (slot) => inv.appearanceItem(slot), { bare: true }), inventory: inv, worldId: s.world, name: s.name || G.questData.defaultName, bosses: s.bosses });
        const minutes = Math.floor(s.playTime / 60);
        const line2 = G.t('title.heroWorld', {
          world: s.world ? G.worldData.byId[s.world].name : '–', wave: s.wave,
          time: G.t('title.playTime', { hours: Math.floor(minutes / 60), minutes: minutes % 60 }),
        });
        this.caption.innerHTML = `<div><h2>${esc(s.name || G.questData.defaultName)}</h2>` +
          `<p><strong>${parts(G.t('title.slotSub', { class: classDef.name, level: s.level }) + (s.prestige > 0 ? ' · ' + G.t('save.previewPrestige', { level: s.prestige }) : ''))}</strong></p><p>${parts(line2)}</p></div>`;
      }
      this._breakCaption();
      this.scene.layout();
      this.scene.draw();
      this._placeOrbitKeys();
      for (const b of this.orbitKeys) {
        const item = this.inventory && this.inventory.equippedItem(b.dataset.slot);
        b.disabled = !this.inventory;
        b.setAttribute('aria-label', `${G.itemData.slots[b.dataset.slot].name}: ${item ? this.inventory.displayName(item) : G.t('title.slotUnused')}`);
      }
    }

    // Kein „·“ am Anfang oder Ende einer Zeile: Wo die Angaben umbrechen, ersetzt ein fester Umbruch den Trenner
    _breakCaption() {
      const seps = [...this.caption.querySelectorAll('i')];
      for (const i of seps) i.textContent = ' · ';
      for (const i of seps) {
        if (i.nextElementSibling.offsetTop > i.previousElementSibling.offsetTop + 4) i.innerHTML = '<br>';
      }
    }

    // ---------- Ausrüstungs-Orbit: Fokus (Tastatur/Controller) und Tooltip ----------

    // Der Orbit ist gezeichnet; für den Fokus liegen unsichtbare Knöpfe an festen Stellen darüber
    _buildOrbitKeys() {
      this.orbitKeys = G.itemData.slotOrder.map((slot) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'orbit-key';
        b.dataset.slot = slot;
        b.addEventListener('focus', () => this._showSlot(slot));
        b.addEventListener('blur', () => this._showSlot(null));
        this.stage.appendChild(b);
        return b;
      });
    }

    _placeOrbitKeys() {
      this.orbitKeys.forEach((b, i) => {
        const a = this.scene.anchor(i);
        b.style.left = `${Math.round(a.x - 20)}px`;
        b.style.top = `${Math.round(a.y - 20)}px`;
      });
    }

    _showSlot(slot) {
      if (slot && !this.inventory) slot = null;
      if (slot === this.scene.highlight) return;
      this.scene.setHighlight(slot);
      this.tooltip.classList.toggle('hidden', !slot);
      if (!slot) return;
      const inv = this.inventory;
      const item = inv.equippedItem(slot);
      this.tooltip.className = `inv-tooltip r-box-${item ? item.rarity : 'normal'}`;
      this.tooltip.innerHTML = item
        ? G.itemInfoHtml(item, inv, inv.classIdProvider())
        : `<div class="tt-name">${esc(G.itemData.slots[slot].name)}</div><div class="tt-sub">${G.t('title.slotUnused')}</div>`;
      const p = this.scene.spot(slot);
      const w = this.tooltip.offsetWidth;
      const h = this.tooltip.offsetHeight;
      const right = p.x + p.r + 16;
      const x = right + w < window.innerWidth - 8 ? right : p.x - p.r - 16 - w;
      const y = Math.min(Math.max(8, p.y - h / 2), window.innerHeight - h - 8);
      this.tooltip.style.transform = `translate(${Math.round(Math.max(8, x))}px, ${Math.round(Math.max(8, y))}px)`;
    }

    // ---------- Patchnotes-Karte, Mitwirkende ----------

    _buildNews() {
      const data = this.patchNotes.data;
      const v = data.versions.find((x) => x.version === G.VERSION);
      document.getElementById('title-news-head').textContent = G.t('patchnotes.newIn', { version: G.VERSION });
      const items = v ? v.short || [] : []; // Kurzzeilen, nie abgeschnitten; alles Weitere steht in den Patchnotes
      document.getElementById('title-news-list').innerHTML = items.map((t) => `<li>${esc(t)}</li>`).join('');
      document.getElementById('title-version').textContent = G.t('patchnotes.version', { version: G.VERSION });
    }

    _openCredits() {
      const c = G.titleData.credits;
      document.getElementById('title-credits-list').innerHTML =
        `<dt>${G.t('title.creditsIdea')}</dt><dd>${esc(c.idea)}</dd><dt>${G.t('title.creditsSound')}</dt><dd>${esc(G.t('settings.musicCredit'))}</dd><dt>${G.t('title.creditsSoftware')}</dt>` +
        c.licenses.filter((l) => !l.platform || l.platform === G.platform).map((l) => `<dd>${esc(l.name)} – <a href="${esc(l.url)}" target="_blank" rel="noopener">${G.t('title.creditsLicense', { license: esc(l.license) })}</a></dd>`).join('');
      this.credits.classList.remove('hidden');
      document.getElementById('title-credits-close').focus();
    }

    _closeCredits() {
      this.credits.classList.add('hidden');
      document.getElementById('title-credits-open').focus();
    }

    // ---------- Fokus-Navigation (js/ui/focusNav.js) ----------

    focusRoot() {
      if (G.confirmDialog.isOpen()) return document.getElementById('confirm');
      if (!this.credits.classList.contains('hidden')) return this.credits;
      if (this.manager.isOpen) return this.manager.root;
      if (this.saveMenu.isOpen) return this.saveMenu.root;
      if (this.patchNotesMenu.isOpen) return this.patchNotesMenu.root;
      return this.root;
    }

    back() {
      if (G.confirmDialog.isOpen()) G.confirmDialog.cancel();
      else if (!this.credits.classList.contains('hidden')) this._closeCredits();
      else if (this.manager.isOpen) this.manager.back();
      else if (this.saveMenu.isOpen) this.saveMenu.back();
      else if (this.patchNotesMenu.isOpen) this.patchNotesMenu.close();
      else this.playButton.focus();
    }

    // ---------- Umzug (#umzug) ----------

    // Prüfung wie beim Import. Platz 1 frei → direkt dorthin, sonst Auswahl des Zielplatzes (belegter nur nach Rückfrage).
    async receiveTransfer(payload) {
      let text;
      let info;
      try {
        text = await G.saveTransfer.decode(payload);
        info = this.slots.inspect(text);
      } catch (err) {
        G.toast(G.t('transfer.failed', { error: err.message }), 'error', 9000);
        return false;
      }
      const slot = this.slots.preview(1).vacant ? 1 : await this.manager.chooseTarget(info);
      if (!slot) {
        G.toast(G.t('transfer.kept'), 'info', 5000);
        return false;
      }
      try {
        this.slots.importTo(slot, text, { overwrite: true });
      } catch (err) {
        G.toast(G.t('transfer.failed', { error: err.message }), 'error', 9000);
        return false;
      }
      this.select(slot);
      G.toast(G.t('transfer.done'), 'success', 6000);
      return true;
    }
  }

  G.TitleScreen = TitleScreen;
})();
