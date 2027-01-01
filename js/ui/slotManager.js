// „Spielstände verwalten“ auf dem Titelbildschirm: umbenennen, kopieren, Export/Import, Sicherungen, löschen.
// Nur Anzeige und Rückfragen – die Speicher-Logik steht in js/save/slots.js (dort wird nichts still überschrieben).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const button = (act, slot, text, cls) => `<button type="button" class="small-button${cls ? ' ' + cls : ''}" data-act="${act}" data-slot="${slot}">${text}</button>`;

  class SlotManager {
    constructor({ slots, saveManager, onChanged }) {
      this.slots = slots;
      this.saveManager = saveManager;
      this.onChanged = onChanged;
      this.isOpen = false;
      this.root = document.getElementById('slot-manager');
      this.content = document.getElementById('slot-manager-content');
      this._choose = null; // wartende Auswahl eines Zielplatzes
      this.root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (b) this._act(b.dataset.act, Number(b.dataset.slot));
      });
      this.root.addEventListener('submit', (e) => {
        e.preventDefault();
        this._submit();
      });
      this.root.addEventListener('change', (e) => {
        if (e.target.type === 'file') this._readFile(e.target);
      });
    }

    open() {
      this.isOpen = true;
      this.root.classList.remove('hidden');
      this._list();
    }

    close() {
      this._finishChoice(null);
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      document.getElementById('title-manage').focus();
    }

    back() {
      if (this.view === 'list' || this._closeAfterChoice) this.close();
      else {
        this._finishChoice(null);
        this._list();
      }
    }

    _show(view, html, focus) {
      this.view = view;
      this.content.innerHTML = html;
      const el = (focus && this.content.querySelector(focus)) || this.content.querySelector('input:not([type="file"]), textarea, button:not(:disabled)');
      if (el) el.focus();
    }

    // Vorschau als ein Satz (für Rückfragen): Name, Klasse, Stufe, Datum
    _text(p) {
      const label = G.slotLabel(p);
      return p.status === 'ok' && !p.vacant ? G.savePreviewText(p) : label.name;
    }

    // ---------- Ansichten ----------

    _list(focus) {
      const rows = this.slots.list().map((p) => {
        const n = p.slot;
        const label = G.slotLabel(p);
        const ok = p.status === 'ok' && !p.vacant;
        const raw = p.status !== 'empty';
        const pre = n === 1 ? this.slots.preBackupPreview() : null;
        const pre06 = this.slots.pre06Preview(n); // Sicherung von vor 0.6 (Rückweg zu 0.5.1)
        const pre08 = this.slots.pre08Preview(n); // Sicherung von vor 0.8 (Rückweg zu 0.7.1)
        const pre09 = this.slots.pre09Preview(n); // Sicherung von vor 0.9 (Rückweg zu 0.8)
        const pre010 = this.slots.pre010Preview(n); // Sicherung von vor 0.10 (Rückweg zu 0.9)
        const date = p.savedAt && !p.vacant ? new Date(p.savedAt) : null;
        let b = '';
        if (ok) b += button('rename', n, G.t('slots.rename')) + button('copy', n, G.t('slots.copy'));
        if (raw && !p.vacant) b += button('export', n, G.t('slots.export'));
        b += button('import', n, G.t('slots.import'));
        if (p.hasBackup) b += button('restore', n, G.t('pause.restore'));
        if ((raw && !p.vacant) || p.hasBackup || pre || pre06 || pre08 || pre09 || pre010) b += button('remove', n, G.t('slots.remove'), 'danger');
        return `<section class="slot-row"><header><span class="title-slot-no">${n}</span><div><strong>${esc(label.name)}</strong><small>${esc(label.sub)}` +
          `${date && !isNaN(date.getTime()) ? ' · ' + esc(G.t('save.previewDate', { date: this._date(date) })) : ''}` +
          `${p.protectedItems ? ' · ' + G.t('slots.protected', { count: p.protectedItems }) : ''}</small></div></header>` +
          `<div class="slot-actions">${b}</div>${pre010 ? this._pre06Row(pre010, n, '010') : ''}${pre09 ? this._pre06Row(pre09, n, '09') : ''}${pre08 ? this._pre06Row(pre08, n, '08') : ''}${pre06 ? this._pre06Row(pre06, n) : ''}${pre ? this._preRow(pre) : ''}</section>`;
      });
      this._show('list', `<h2>${G.t('title.manage')}</h2>${rows.join('')}<div class="row"><button type="button" data-act="close">${G.t('common.back')}</button></div>`, focus);
    }

    _preRow(pre) {
      return `<div class="slot-pre"><div><strong>${G.t('slots.preTitle')}</strong><small>${esc(pre.save ? this._text(pre) : G.t('title.slotUnreadable'))}</small></div>` +
        `<div class="slot-actions">${pre.save ? button('pre-restore', 1, G.t('save.restoreConfirm')) : ''}${button('pre-export', 1, G.t('slots.export'))}</div></div>`;
    }

    // Nur Exportieren: Die Datei lässt sich in 0.5.1 importieren (unverändert, nicht migriert)
    // Linien-Sicherung (line '06' = vor 0.6, '08' = vor 0.8, '09' = vor 0.9, '010' = vor 0.10): Vorschau und Export
    _pre06Row(pre, n, line) {
      const l = line || '06';
      // feste Schlüssel (i18n-Prüfung)
      const title = l === '010' ? G.t('slots.pre010Title') : l === '09' ? G.t('slots.pre09Title') : l === '08' ? G.t('slots.pre08Title') : G.t('slots.pre06Title');
      const hint = l === '010' ? G.t('slots.pre010Hint') : l === '09' ? G.t('slots.pre09Hint') : l === '08' ? G.t('slots.pre08Hint') : G.t('slots.pre06Hint');
      return `<div class="slot-pre"><div><strong>${title}</strong><small>${esc(pre.save ? this._text(pre) : G.t('title.slotUnreadable'))}` +
        ` · ${hint}</small></div><div class="slot-actions">${button('pre' + l + '-export', n, G.t('slots.export'))}</div></div>`;
    }

    _date(d) {
      return d.toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
    }

    _targets(exclude) {
      return this.slots.list().filter((p) => p.slot !== exclude).map((p) => {
        const label = G.slotLabel(p);
        return `<button type="button" class="title-slot${p.vacant ? ' vacant' : ''}" data-act="target" data-slot="${p.slot}"><span class="title-slot-no">${p.slot}</span>` +
          `<span><strong>${esc(label.name)}</strong><small>${esc(label.sub)}</small></span></button>`;
      }).join('');
    }

    // Zielplatz wählen lassen (freier Platz vorgewählt). Belegter Platz erst nach Rückfrage. Promise: Platznummer oder null
    _pickTarget(title, text, incoming, exclude) {
      this._show('target', `<h2>${title}</h2><p>${esc(text)}</p><div class="slot-targets">${this._targets(exclude)}</div>` +
        `<div class="row"><button type="button" data-act="back">${G.t('common.cancel')}</button></div>`, '.title-slot.vacant');
      return new Promise((resolve) => { this._choose = { resolve, incoming }; });
    }

    _finishChoice(slot) {
      const c = this._choose;
      this._choose = null;
      this._closeAfterChoice = false;
      if (c) c.resolve(slot);
    }

    async _target(slot) {
      const c = this._choose;
      if (!c) return;
      if (!(await this._confirmOverwrite(slot, c.incoming)) || c !== this._choose) return;
      this._finishChoice(slot);
    }

    async _confirmOverwrite(slot, incoming) {
      const p = this.slots.preview(slot);
      if (p.vacant) return true;
      return G.confirmDialog({
        title: G.t('slots.overwriteTitle', { slot }),
        text: G.t('slots.overwriteText', { incoming, here: this._text(p) }) + this._protectedText(p),
        confirmLabel: G.t('slots.overwriteOk'),
      });
    }

    _protectedText(p) {
      return p.protectedItems ? ' ' + G.t('slots.protectedWarn', { count: p.protectedItems }) : '';
    }

    // Umzug: Auswahl ohne die übrige Verwaltung
    async chooseTarget(info) {
      const wasOpen = this.isOpen;
      this.isOpen = true;
      this.root.classList.remove('hidden');
      const incoming = this._text(info);
      const picked = this._pickTarget(G.t('slots.transferTitle'), G.t('slots.transferText', { incoming }), incoming);
      this._closeAfterChoice = true;
      const slot = await picked;
      if (wasOpen) this._list();
      else if (this.isOpen) this.close();
      return slot;
    }

    // ---------- Aktionen ----------

    async _act(act, slot) {
      try {
        switch (act) {
          case 'close': this.close(); break;
          case 'back': this.back(); break;
          case 'target': await this._target(slot); break;
          case 'rename': this._renameView(slot); break;
          case 'copy': await this._copy(slot); break;
          case 'import': this._importView(slot); break;
          case 'export': this._export(slot); break;
          case 'restore': await this._restore(slot); break;
          case 'remove': await this._remove(slot); break;
          case 'pre-restore': await this._restorePre(); break;
          case 'pre06-export':
            this.saveManager.downloadText(this.slots.pre06Export(slot) || this.slots.pre06Text(slot));
            G.toast(G.t('save.downloading'), 'success');
            break;
          case 'pre010-export':
            this.saveManager.downloadText(this.slots.pre010Export(slot) || this.slots.pre010Text(slot));
            G.toast(G.t('save.downloading'), 'success');
            break;
          case 'pre09-export':
            this.saveManager.downloadText(this.slots.pre09Export(slot) || this.slots.pre09Text(slot));
            G.toast(G.t('save.downloading'), 'success');
            break;
          case 'pre08-export':
            this.saveManager.downloadText(this.slots.pre08Export(slot) || this.slots.pre08Text(slot));
            G.toast(G.t('save.downloading'), 'success');
            break;
          case 'pre-export':
            this.saveManager.downloadText(this.slots.preBackupText());
            G.toast(G.t('save.downloading'), 'success');
            break;
        }
      } catch (err) {
        if (err.name !== 'SaveError') throw err;
        G.toast(err.message, 'error', 6000);
        if (this.isOpen) this._list();
      }
    }

    _done(message, slot) {
      G.toast(message, 'success');
      this.onChanged();
      this._list(`[data-slot="${slot}"]`);
    }

    _renameView(slot) {
      this.editSlot = slot;
      const name = this.slots.preview(slot).summary.name;
      this._show('rename', `<h2>${G.t('slots.renameTitle', { slot })}</h2><form><label>${G.t('slots.renameLabel')}<input type="text" id="slot-name" maxlength="20" autocomplete="off" value="${esc(name)}"></label>` +
        `<div class="row"><button type="button" data-act="back">${G.t('common.cancel')}</button><button type="submit" class="primary">${G.t('slots.renameOk')}</button></div></form>`);
      this.content.querySelector('#slot-name').select();
    }

    _importView(slot) {
      this.editSlot = slot;
      this._show('import', `<h2>${G.t('slots.importTitle', { slot })}</h2><p>${G.t('import.hint')}</p><form>` +
        '<textarea id="slot-import" rows="4" spellcheck="false" placeholder="MBSAVE2:…"></textarea><p id="slot-import-error" class="error" role="alert"></p>' +
        `<div class="row"><button type="button" data-act="back">${G.t('common.cancel')}</button><label class="button" tabindex="0">${G.t('import.chooseFile')}<input type="file" accept=".mbsave,.txt,.json,text/plain,application/json" hidden></label>` +
        `<button type="submit" class="primary">${G.t('import.button')}</button></div></form>`);
      const label = this.content.querySelector('label.button');
      label.addEventListener('keydown', (e) => { if (G.controls.matches(e, 'confirm')) label.click(); });
    }

    async _readFile(input) {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      const text = await file.text().catch(() => null);
      if (this.view !== 'import') return;
      if (text === null) {
        this.content.querySelector('#slot-import-error').textContent = G.t('save.fileUnreadable');
        return;
      }
      this.content.querySelector('#slot-import').value = text;
      await this._submit();
    }

    async _submit() {
      const slot = this.editSlot;
      if (this.view === 'rename') {
        const name = this.content.querySelector('#slot-name').value;
        await this._guard(() => {
          this.slots.rename(slot, name);
          this._done(G.t('slots.renamed'), slot);
        });
        return;
      }
      if (this.view !== 'import') return;
      const error = this.content.querySelector('#slot-import-error');
      const text = this.content.querySelector('#slot-import').value;
      error.textContent = '';
      try {
        const info = this.slots.inspect(text);
        if (!(await this._confirmOverwrite(slot, this._text(info)))) return;
        this.slots.importTo(slot, text, { overwrite: true });
        this._done(G.t('save.imported'), slot);
      } catch (err) {
        if (err.name !== 'SaveError') throw err;
        error.textContent = err.message;
      }
    }

    async _guard(fn) {
      try {
        await fn();
      } catch (err) {
        if (err.name !== 'SaveError') throw err;
        G.toast(err.message, 'error', 6000);
      }
    }

    async _copy(from) {
      const incoming = this._text(this.slots.preview(from));
      const to = await this._pickTarget(G.t('slots.copyTitle', { slot: from }), incoming, incoming, from);
      if (!to) return;
      this.slots.copy(from, to, { overwrite: true });
      this._done(G.t('slots.copied', { slot: to }), to);
    }

    // Lesbarer Stand als .mbsave, sonst der unveränderte Rohtext (nichts geht verloren)
    _export(slot) {
      const ok = this.slots.preview(slot).status === 'ok';
      this.saveManager.downloadText(ok ? this.slots.exportString(slot, G.VERSION) : this.slots.rawText(slot));
      G.toast(G.t('save.downloading'), 'success');
    }

    async _restore(slot) {
      const ok = await G.confirmDialog({
        title: G.t('save.restoreTitle'),
        text: G.t('slots.restoreText', { backup: this._text(this.slots.backupPreview(slot)), here: this._text(this.slots.preview(slot)) }),
        confirmLabel: G.t('save.restoreConfirm'),
        danger: false,
      });
      if (!ok) return;
      this.slots.restoreBackup(slot);
      this._done(G.t('save.restored'), slot);
    }

    async _restorePre() {
      const here = this.slots.preview(1);
      const ok = await G.confirmDialog({
        title: G.t('slots.preRestoreTitle'),
        text: G.t('slots.preRestoreText', { backup: this._text(this.slots.preBackupPreview()) }) + ' ' +
          (here.vacant ? G.t('slots.preRestoreFree') : G.t('slots.preRestoreHere', { here: this._text(here) })),
        confirmLabel: G.t('save.restoreConfirm'),
        danger: false,
      });
      if (!ok) return;
      this.slots.restorePreBackup();
      this._done(G.t('save.restored'), 1);
    }

    async _remove(slot) {
      const p = this.slots.preview(slot);
      // Nur noch Sicherungen vorhanden → direkt diese löschen
      const onlyBackup = p.vacant;
      const first = await G.confirmDialog({
        title: onlyBackup ? G.t('slots.removeBackupTitle', { slot }) : G.t('slots.removeTitle', { slot }),
        text: onlyBackup ? (slot === 1 ? G.t('slots.removeBackupText1') : G.t('slots.removeBackupText')) : this._text(p) + '.' + this._protectedText(p) +
          (this.slots.pre06Text(slot) !== null ? ' ' + G.t('slots.removePre06') : '') +
          (this.slots.pre08Text(slot) !== null ? ' ' + G.t('slots.removePre08') : '') +
          (this.slots.pre09Text(slot) !== null ? ' ' + G.t('slots.removePre09') : '') +
          (this.slots.pre010Text(slot) !== null ? ' ' + G.t('slots.removePre010') : ''),
        confirmLabel: G.t('slots.remove'),
        checkbox: onlyBackup ? null : G.t('slots.withBackup'),
      });
      const withBackup = onlyBackup || G.confirmDialog.checked;
      if (!first) return;
      if (!onlyBackup && p.protectedItems > 0) {
        const second = await G.confirmDialog({
          title: G.t('slots.removeSureTitle'),
          text: G.t('slots.protectedWarn', { count: p.protectedItems }) + ' ' + (withBackup ? G.t('slots.removeFinal') : G.t('slots.removeKept')),
          confirmLabel: G.t('slots.removeSureOk'),
        });
        if (!second) return;
      }
      this.slots.remove(slot, { withBackup });
      this._done(G.t('slots.removed', { slot }), slot);
    }
  }

  G.SlotManager = SlotManager;
})();
