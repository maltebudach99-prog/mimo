// Pausenmenü: Speichern, Export, Import, Sicherung, Zurücksetzen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function formatTime(date) {
    if (!date || isNaN(date.getTime())) return G.t('save.never');
    return date.toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'medium' });
  }

  // Vorschau eines Spielstands für Rückfragen („Spielstand von …: Magier, Stufe 34, Welle 18 (…) · gespeichert am …“).
  // info: { summary, savedAt } wie von saveManager.inspectImport (auch für den Umzug, js/main.js)
  G.savePreviewText = function savePreviewText(info) {
    const s = info && info.summary;
    if (!s || !s.classId) return G.t('save.previewNoClass');
    const parts = [G.t('save.previewMain', { name: s.name || '–', class: G.classes[s.classId].name, level: s.level, wave: s.wave, world: s.world ? G.worldData.byId[s.world].name : '–' })];
    if (s.prestige > 0) parts.push(G.t('save.previewPrestige', { level: s.prestige }));
    const date = info.savedAt ? new Date(info.savedAt) : null;
    if (date && !isNaN(date.getTime())) parts.push(G.t('save.previewDate', { date: formatTime(date) }));
    return parts.join(' · ');
  };

  class SaveMenu {
    // mastery (optional): Klassen-Meisterschaft – „Lauf beenden“ und Häkchen „Auch Meisterschaft löschen“
    // tower (optional, 0.6): { lock(kind) → Sperrtext oder null ('import' | 'reset'), inFloor() → true in einer Turm-Ebene,
    // onGiveUp() → Aufgeben (Rückfrage hier), quitNote() → Zusatzsatz „zählt als Niederlage“ für Beenden/Zum Titel }
    constructor({ saveManager, loop, input, playStats, settings, canOpenSettings, onSettingsChanged, mastery, onEndRun, onToTitle, tower }) {
      this.tower = tower || null;
      this.mastery = mastery || null;
      this.onEndRun = onEndRun || null;
      this.onToTitle = onToTitle || null;
      this.settingsOnly = false; // auf dem Titelbildschirm: nur die Einstellungen, 
      this.save = saveManager;
      this.loop = loop;
      this.input = input;
      this.playStats = playStats;
      this.settings = settings || null;
      this.canOpenSettings = canOpenSettings || (() => true);
      this.onSettingsChanged = onSettingsChanged || null;
      this.updates = null; // G.UpdateNotice (Desktop, seit 0.6), von js/main.js gesetzt

      this.root = document.getElementById('menu');
      this.info = document.getElementById('menu-info');
      this.exportText = document.getElementById('export-text');
      this.importText = document.getElementById('import-text');
      this.importFile = document.getElementById('import-file');
      this.importError = document.getElementById('import-error');
      this.restoreButton = document.getElementById('btn-restore');
      this.endRunButton = document.getElementById('btn-end-run');
      this.giveUpButton = document.getElementById('btn-tower-give-up');
      this.isOpen = false;

      this.root.addEventListener('click', (e) => {
        const button = e.target.closest('[data-action]');
        if (button) this.handleAction(button.dataset.action);
      });
      document.getElementById('menu-button').addEventListener('click', () => this.toggle());
      this.importFile.addEventListener('change', () => this._importFromFile());
      // „Datei wählen“ ist ein <label>: per Tastatur genauso auslösen
      const fileLabel = this.importFile.closest('label');
      if (fileLabel) fileLabel.addEventListener('keydown', (e) => { if (G.controls.matches(e, 'confirm')) fileLabel.click(); });
      window.addEventListener('keydown', (e) => this._onKeyDown(e));
      if (G.menuIcons) G.menuIcons.decorate(this.root); // Symbole der Knöpfe (0.7 M1, data-micon), einmal beim Start
      this.settingsGroup = 'sound'; // gewählte Gruppe der Einstellungen (0.7 M1, nur Anzeige, nicht gespeichert)
      if (this.settings) this._bindSettings();
    }

    // ---------- Einstellungen ----------

    _bindSettings() {
      const view = this.root.querySelector('.menu-view[data-view="settings"]');
      if (!view) return;
      this.settingsView = view;
      this.bindings = document.getElementById('bindings-list')
        ? new G.BindingsView({ settings: this.settings, onChanged: () => { if (this.onSettingsChanged) this.onSettingsChanged(); } })
        : null; // fehlt in älteren Einbettungen (Testseiten)
      view.addEventListener('input', (e) => {
        const key = e.target.dataset && e.target.dataset.setting;
        if (!key) return;
        if (e.target.type === 'range') this.settings.set(key, Number(e.target.value) / 100);
        else if (e.target.type === 'checkbox') this.settings.set(key, e.target.checked);
        this._settingsChanged();
      });
      // Schalter zeigen „An“/„Aus“ als Text (CSS liest data-on/data-off), damit der Zustand nicht nur an der Farbe hängt
      for (const box of view.querySelectorAll('input[type="checkbox"][data-setting]')) {
        box.dataset.on = G.t('settings.on');
        box.dataset.off = G.t('settings.off');
      }
      view.addEventListener('click', (e) => {
        const groupTab = e.target.closest('[data-group-tab]');
        if (groupTab) {
          this._showGroup(groupTab.dataset.groupTab);
          return;
        }
        const chip = e.target.closest('[data-value]');
        // Updates (Desktop, seit 0.6): drei Stufen aus zwei Schlüsseln (autoUpdate + updateMode)
        if (chip && chip.closest('[data-update-level]')) {
          this.settings.setUpdateLevel(chip.dataset.value);
          this._settingsChanged();
          return;
        }
        const group = chip ? chip.closest('[data-setting]') : null;
        if (!group) return;
        this.settings.set(group.dataset.setting, chip.dataset.value);
        this._settingsChanged();
      });
    }

    // Gruppe der Einstellungen zeigen (Ton, Grafik & Effekte, Spiel & Zielkreuz, Controller, Updates); ausgeblendete Gruppen (Updates im
    // Browser) fallen auf die erste zurück
    _showGroup(name) {
      const v = this.settingsView;
      if (!v) return;
      const tab = v.querySelector(`[data-group-tab="${name}"]`);
      if (!tab || tab.classList.contains('hidden')) name = 'sound';
      this.settingsGroup = name;
      for (const t of v.querySelectorAll('[data-group-tab]')) {
        const on = t.dataset.groupTab === name;
        t.classList.toggle('active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      for (const g of v.querySelectorAll('.settings-list[data-group]')) g.classList.toggle('hidden', g.dataset.group !== name);
    }

    _settingsChanged() {
      this._refreshSettings();
      if (this.onSettingsChanged) this.onSettingsChanged();
    }

    _refreshSettings() {
      const v = this.settingsView;
      if (!v) return;
      for (const el of v.querySelectorAll('input[data-setting]')) {
        const val = this.settings.get(el.dataset.setting);
        if (el.type === 'range') {
          el.value = Math.round(val * 100);
          const out = v.querySelector(`output[data-for="${el.dataset.setting}"]`);
          if (out) out.textContent = `${Math.round(val * 100)} %`;
        } else el.checked = !!val;
      }
      for (const group of v.querySelectorAll('.chips[data-setting]')) {
        const val = this.settings.get(group.dataset.setting);
        for (const chip of group.querySelectorAll('[data-value]')) chip.classList.toggle('active', chip.dataset.value === val);
      }
      this.refreshUpdates();
    }

    // Update-Stufe, Zustandszeile und „Vorige Version starten“ (nur Desktop; auch bei Zustandsmeldungen des Hauptprozesses)
    refreshUpdates() {
      const v = this.settingsView;
      if (!v || G.platform !== 'desktop') return;
      const level = this.settings.updateLevel();
      for (const chip of v.querySelectorAll('[data-update-level] [data-value]')) chip.classList.toggle('active', chip.dataset.value === level);
      const status = v.querySelector('#update-status');
      if (status && this.updates) status.textContent = this.updates.statusText();
      const prev = v.querySelector('#update-previous');
      if (prev) prev.classList.toggle('hidden', !(this.updates && this.updates.previous()));
      const recheck = v.querySelector('#update-recheck'); // seit 0.6.1: nur nach fehlgeschlagener Abfrage
      if (recheck) recheck.classList.toggle('hidden', !(this.updates && this.updates.canRecheck()));
    }

    // Taste O: Einstellungen direkt öffnen/schließen
    toggleSettings() {
      if (this.isOpen && this.currentView === 'settings') this.close();
      else if (this.isOpen) this.showView('settings');
      else if (this.canOpenSettings()) {
        this.open();
        this.showView('settings');
      }
    }

    open() {
      this.isOpen = true;
      this.loop.setPaused(true, 'menu');
      this.input.clear();
      this.showView('main');
      this.root.classList.remove('hidden');
    }

    openSettingsOnly() {
      this.settingsOnly = true;
      this.root.classList.add('settings-only');
      this.open();
      this.showView('settings');
    }

    close() {
      if (this.bindings) this.bindings.stop();
      this.isOpen = false;
      this.settingsOnly = false;
      this.root.classList.remove('settings-only');
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'menu');
    }

    // Eine Ebene zurück: Unteransicht → Hauptansicht → schließen
    back() {
      if (this.currentView === 'bindings') this.showView('settings');
      else if (this.currentView === 'main' || this.settingsOnly) this.close();
      else this.showView('main');
    }

    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }

    showView(name) {
      for (const view of this.root.querySelectorAll('.menu-view')) {
        view.classList.toggle('hidden', view.dataset.view !== name);
      }
      this.currentView = name;
      if (name === 'main') this._refreshInfo();
      if (name === 'export') this.exportText.value = this.save.exportString();
      if (name === 'settings') {
        this._showGroup(this.settingsGroup);
        this._refreshSettings();
      }
      if (this.bindings) this.bindings.stop();
      if (name === 'bindings') this.bindings.open();
      this.root.classList.toggle('wide', name === 'bindings');
      for (const v of ['main', 'settings', 'export', 'import', 'bindings']) this.root.classList.toggle('view-' + v, name === v); // Layout je Ansicht (0.7 M1)
      if (name === 'import') {
        this.importText.value = '';
        this.importError.textContent = '';
      }
      const first = this.root.querySelector(`.menu-view[data-view="${name}"] button`);
      if (first) first.focus();
    }

    _refreshInfo() {
      this.info.textContent =
        G.t('save.info', { time: this.playStats.formatPlayTime(), saved: formatTime(this.save.lastSavedAt) }) +
        (G.VERSION ? G.t('save.infoVersion', { version: G.VERSION }) : '');
      this.restoreButton.classList.toggle('hidden', !this.save.hasBackup());
      const inFloor = !!(this.tower && this.tower.inFloor());
      this.endRunButton.classList.toggle('hidden', inFloor || !(this.mastery && this.mastery.run));
      this.giveUpButton.classList.toggle('hidden', !inFloor);
    }

    _onKeyDown(e) {
      if (G.controls.matches(e, 'menuSettings') && this.settings && !e.repeat) {
        if (e.target && (e.target.tagName === 'INPUT' && e.target.type === 'text' || e.target.tagName === 'TEXTAREA')) return;
        if (G.confirmDialog.isOpen()) return;
        e.preventDefault();
        this.toggleSettings();
        return;
      }
      if (!G.controls.matches(e, 'back')) return;
      e.preventDefault();
      if (G.confirmDialog.isOpen()) G.confirmDialog.cancel();
      else if (this.isOpen) this.back();
      else this.open();
    }

    async handleAction(action) {
      switch (action) {
        case 'resume':
          this.close();
          break;
        case 'save':
          if (this.save.save('manual')) G.toast(G.t('save.saved'), 'success');
          this._refreshInfo();
          break;
        case 'show-settings':
          this.showView('settings');
          break;
        case 'show-bindings':
          this.showView('bindings');
          break;
        case 'show-export':
          this.showView('export');
          break;
        case 'show-import':
          if (this._locked('import')) break;
          this.showView('import');
          break;
        case 'back':
          this.back();
          break;
        case 'copy-export':
          await this._copyExport();
          break;
        case 'download-export':
          this.save.downloadExport();
          G.toast(G.t('save.downloading'), 'success');
          break;
        case 'do-import':
          if (this._locked('import')) break;
          await this._import(this.importText.value);
          break;
        case 'restore-backup':
          if (this._locked('import')) break;
          await this._restoreBackup();
          break;
        case 'reset':
          if (this._locked('reset')) break;
          await this._reset();
          break;
        case 'to-title':
          if (this.onToTitle) await this.onToTitle();
          break;
        case 'end-run':
          await this._endRun();
          break;
        case 'tower-give-up':
          if (this.tower && this.tower.inFloor()) {
            const ok = await G.confirmDialog({ title: G.t('tower.giveUpTitle'), text: G.t('tower.giveUpText'), confirmLabel: G.t('tower.giveUpOk') });
            if (ok && this.tower.inFloor()) {
              this.close();
              this.tower.onGiveUp();
            }
          }
          break;
        case 'fullscreen': // Knöpfe nur in der Desktop-Version sichtbar (data-platform)
          if (G.desktop) G.desktop.toggleFullscreen();
          break;
        case 'quit':
          if (G.desktop) await G.desktop.confirmQuit(() => this.save.save('close'), this.tower ? this.tower.quitNote() : '');
          break;
        case 'create-shortcuts': // Einstellungen, nur Desktop-Version
          if (G.desktop) G.desktop.createShortcuts();
          break;
        case 'previous-version': // Einstellungen, nur Desktop-Version mit aktivem Paket (Entscheidung 5)
          if (G.desktop && this.updates) await this.updates.startPrevious();
          break;
        case 'recheck-updates': // Einstellungen, nur Desktop-Version nach fehlgeschlagener Abfrage (seit 0.6.1)
          if (G.desktop && this.updates) this.updates.recheck();
          break;
      }
    }

    // Turm: gesperrt? Dann Hinweis und true
    _locked(kind) {
      const why = this.tower ? this.tower.lock(kind) : null;
      if (why) G.toast(why, 'info', 3500);
      return !!why;
    }

    async _copyExport() {
      const text = this.exportText.value;
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        // Fallback für Browser ohne Clipboard-API (z. B. bei file://)
        this.exportText.select();
        if (!document.execCommand('copy')) {
          G.toast(G.t('save.copyFailed'), 'error', 4000);
          return;
        }
      }
      G.toast(G.t('save.copied'), 'success');
    }

    async _importFromFile() {
      const file = this.importFile.files[0];
      this.importFile.value = ''; // gleiche Datei später erneut wählbar
      if (!file) return;
      try {
        const text = await file.text();
        this.importText.value = text;
        await this._import(text);
      } catch (err) {
        this.importError.textContent = G.t('save.fileUnreadable');
      }
    }

    _previewText(info) {
      return G.savePreviewText(info);
    }

    async _import(text) {
      this.importError.textContent = '';
      let info;
      try {
        // Erst prüfen (Format, Prüfsumme, Migration), dann fragen – so sieht man Fehler, bevor man etwas bestätigt.
        info = this.save.inspectImport(text);
      } catch (err) {
        this.importError.textContent = err.message;
        return;
      }
      const ok = await G.confirmDialog({
        title: G.t('save.importTitle'),
        text: `${this._previewText(info)}. ${G.t('save.importText')}`,
        confirmLabel: G.t('import.button'),
      });
      if (!ok) return;
      try {
        this.save.importInspected(info);
        G.toast(G.t('save.imported'), 'success');
        this.close();
      } catch (err) {
        this.importError.textContent = err.message;
      }
    }

    async _restoreBackup() {
      const ok = await G.confirmDialog({
        title: G.t('save.restoreTitle'),
        text: G.t('save.restoreText'),
        confirmLabel: G.t('save.restoreConfirm'),
      });
      if (!ok) return;
      try {
        this.save.restoreBackup();
        G.toast(G.t('save.restored'), 'success');
        this.close();
      } catch (err) {
        G.toast(err.message, 'error', 4000);
      }
    }

    // Lauf jetzt werten (Klassen-Meisterschaft)
    async _endRun() {
      if (!this.mastery || !this.mastery.run) return;
      const ok = await G.confirmDialog({
        title: G.t('save.endRunTitle'),
        text: G.t('save.endRunText', { min: G.masteryData.minWaves }),
        confirmLabel: G.t('pause.endRun'),
        danger: false,
      });
      if (!ok) return;
      if (this.onEndRun) this.onEndRun();
      this.close();
    }

    async _reset() {
      const ok = await G.confirmDialog({
        title: G.t('save.resetTitle'),
        text: G.t('save.resetText'),
        confirmLabel: G.t('save.resetConfirm'),
        checkbox: this.mastery ? G.t('save.resetMastery') : null,
      });
      if (!ok) return;
      const wipeMastery = this.mastery && G.confirmDialog.checked;
      try {
        this.save.resetAll();
      } catch (err) {
        G.toast(err.message, 'error', 6000); // Sicherung nicht möglich → nichts zurückgesetzt
        return;
      }
      // Meisterschaft übersteht das Zurücksetzen – außer mit Häkchen
      if (wipeMastery) {
        this.mastery.wipe();
        this.save.save('reset');
      }
      G.toast(G.t('save.wasReset'), 'info');
      this.close();
    }
  }

  G.SaveMenu = SaveMenu;
})();
