// Hinweis auf eine neue Version (Desktop-Version, seit 0.5.1) und Update der Spieldateien (seit 0.6 Etappe A).
// Abgefragt, geladen und geprüft wird nur im Hauptprozess (desktop/updater.js); das Spiel erfährt nur den Zustand
// (G.desktop.onUpdateState) und zeigt Fragen und Meldungen nur in ruhigen Momenten (Titelbildschirm oder Pausenmenü), nie im Kampf.
// Stufen (Einstellung „Updates“): Aus / Nur Hinweis (Knopf zur Download-Seite) / Updates laden (Paket laden, Neustart durch den Spieler).
// „Nur Hinweis“ + ladbares Paket → einmalige Frage „Künftig Updates automatisch laden?“ (settings.updateAsked).
// Nach einem Update einmal die Patchnotes (Menü 📰); nach einem Rückfall oder bei zu neuem Speicherformat eine Meldung.
// Im Browser ohne Wirkung.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const PRIORITY = { installed: 4, failed: 3, question: 2, notice: 1 };

  class UpdateNotice {
    // canAsk: () => true, wenn gerade gefragt werden darf; settings: SettingsSystem; persist: () => Einstellungen speichern;
    // patchNotesMenu: Menü 📰; beforeRestart: () => speichern; restartNote: () => Zusatzsatz (Turm: zählt als Niederlage)
    constructor({ canAsk, settings, persist, patchNotesMenu, beforeRestart, restartNote }) {
      this.canAsk = canAsk;
      this.settings = settings || null;
      this.persist = persist || (() => {});
      this.patchNotesMenu = patchNotesMenu || null;
      this.beforeRestart = beforeRestart || (() => {});
      this.restartNote = restartNote || (() => '');
      this.pending = null;     // { kind: 'notice'|'question'|'installed'|'failed', version, error }
      this.shown = new Set();  // je Seitenaufruf höchstens einmal je Art und Version
      this.state = null;       // letzter Zustand vom Hauptprozess
      this.info = null;        // Start-Info (laufende Fassung, vorige Version)
      this.loadingToast = null;
      this.loadingEl = null; // Hinweis-Element „wird geladen“ (G.toast), verschwindet bei Ergebnis
      this.rechecked = false; // „Erneut prüfen“ gedrückt (seit 0.6.1)
      this.statusListeners = [];
    }

    onStatus(fn) { this.statusListeners.push(fn); }
    _status() { for (const fn of this.statusListeners) fn(); }

    // Beim Start nach title.open(): Meldung des Hauptprozesses zeigen (einmal), dann ggf. den vorhandenen Zustand übernehmen
    async startup(info) {
      this.info = info || null;
      if (!info) return;
      const m = info.message;
      if (m && m.kind === 'aktualisiert') {
        if (this.patchNotesMenu) this.patchNotesMenu.open(true);
      } else if (m && (m.kind === 'rueckfall' || m.kind === 'beschaedigt')) {
        // Kein Einzelknopf im Dialog: „Zur Download-Seite“ (volles ZIP) oder „Verstanden“
        const ok = await G.confirmDialog({
          title: G.t('desktop.pkgRollbackTitle'),
          text: m.kind === 'rueckfall' ? G.t('desktop.pkgRollbackText', { version: m.version, old: m.old }) : G.t('desktop.pkgDamagedText', { version: m.version, old: m.old }),
          confirmLabel: G.t('desktop.updateOpen'), cancelLabel: G.t('desktop.pkgRollbackOk'), danger: false,
        });
        if (ok && G.desktop) G.desktop.openDownload();
      } else if (m && m.kind === 'format') {
        const ok = await G.confirmDialog({
          title: G.t('desktop.pkgFormatTitle'),
          text: G.t('desktop.pkgFormatText', { version: m.version, old: m.old }),
          confirmLabel: G.t('desktop.updateOpen'), cancelLabel: G.t('desktop.pkgRollbackOk'), danger: false,
        });
        if (ok && G.desktop) G.desktop.openDownload();
      }
      if (info.state) this.onState(info.state);
      this._status();
    }

    // Zustand vom Hauptprozess (bei Ereignissen, nie im Game Loop)
    onState(st) {
      if (!st || !st.phase) return;
      this.state = st;
      switch (st.phase) {
        case 'notice': this._queue('notice', st); break;
        case 'offer':
          if (this.settings && this.settings.get('updateAsked')) this._queue('notice', st);
          else this._queue('question', st);
          break;
        case 'loading':
          if (this.loadingToast !== st.version) {
            this.loadingToast = st.version;
            this.loadingEl = G.toast(G.t('desktop.pkgLoadingToast', { version: st.version }), 'info', 3500);
          }
          break;
        case 'installed': this._hideLoading(); this._queue('installed', st); break;
        case 'failed': this._hideLoading(); this._queue('failed', st); break;
        default: break;
      }
      this._status();
      this.offer();
    }

    // „Update … wird geladen“ verschwindet, sobald „Update bereit“ oder „fehlgeschlagen“ kommt (SAC-Test 20.12.2026)
    _hideLoading() {
      if (this.loadingEl && G.toast.dismiss) G.toast.dismiss(this.loadingEl);
      this.loadingEl = null;
    }

    // Alt (0.5.1): nur eine neuere Version bekannt → Hinweis mit Download-Seite
    available(version) {
      if (version) this._queue('notice', { version });
      this.offer();
    }

    _queue(kind, st) {
      const key = `${kind}:${st.version}:${st.error || ''}`;
      if (this.shown.has(key)) return;
      if (this.pending && PRIORITY[this.pending.kind] > PRIORITY[kind] && this.pending.version === st.version) return;
      this.pending = { kind, version: st.version, error: st.error || null, key };
    }

    // Aufgerufen bei Ereignissen (Zustand gemeldet, ein Menü geht auf, eine andere Frage ist beantwortet) – nie im Game Loop
    async offer() {
      const p = this.pending;
      if (!G.desktop || !p || G.confirmDialog.isOpen() || !this.canAsk()) return;
      this.pending = null;
      this.shown.add(p.key);
      let ok;
      if (p.kind === 'notice') {
        ok = await G.confirmDialog({
          title: G.t('desktop.updateTitle'), text: G.t('desktop.updateText', { version: p.version }),
          confirmLabel: G.t('desktop.updateOpen'), cancelLabel: G.t('desktop.updateLater'), danger: false, primary: true,
        });
        if (ok) G.desktop.openDownload();
      } else if (p.kind === 'question') {
        ok = await G.confirmDialog({
          title: G.t('desktop.pkgAutoTitle'), text: G.t('desktop.pkgAutoText', { version: p.version }),
          confirmLabel: G.t('desktop.pkgAutoYes'), cancelLabel: G.t('desktop.pkgAutoNo'), danger: false, primary: true,
        });
        if (ok && this.settings) { this.settings.setUpdateLevel('download'); this.persist(); }
        else if (ok === false && this.settings) { this.settings.set('updateAsked', true); this.persist(); }
      } else if (p.kind === 'installed') {
        const note = this.restartNote();
        const text = G.t('desktop.pkgReadyText', { version: p.version });
        ok = await G.confirmDialog({
          title: G.t('desktop.pkgReadyTitle'), text: note ? `${text} ${note}` : text,
          confirmLabel: G.t('desktop.pkgRestart'), cancelLabel: G.t('desktop.pkgRestartLater'), danger: !!note, primary: !note,
        });
        if (ok) this.restart();
      } else if (p.kind === 'failed') {
        ok = await G.confirmDialog({
          title: G.t('desktop.pkgFailTitle'), text: p.error === 'check' ? G.t('desktop.pkgFailCheck') : G.t('desktop.pkgFailDownload'),
          confirmLabel: G.t('desktop.pkgFailRetry'), cancelLabel: G.t('desktop.pkgFailOk'), danger: false, primary: true,
        });
        if (ok) G.desktop.retryUpdate();
      }
      if (ok === null) { this.shown.delete(p.key); if (!this.pending) this.pending = p; } // verdrängt → nächster ruhiger Moment
      else if (this.pending) this.offer();
    }

    // Neustart nur durch den Spieler: erst speichern, dann startet der Hauptprozess neu (nur mit fertigem Paket/gewählter Fassung)
    restart() {
      try { this.beforeRestart(); } catch (err) { /* Speichern meldet selbst */ }
      G.desktop.restartForUpdate();
    }

    // Einstellungen: „Vorige Version starten“ (Entscheidung 5); nur wenn der Hauptprozess eine passende Fassung kennt
    previous() { return this.info && this.info.previous ? this.info.previous : null; }
    async startPrevious() {
      const prev = this.previous();
      if (!G.desktop || !prev) return;
      if (!prev.allowed) {
        const dl = await G.confirmDialog({ title: G.t('desktop.pkgPrevTitle'), text: G.t('desktop.pkgPrevBlocked', { old: prev.version }), confirmLabel: G.t('desktop.updateOpen'), cancelLabel: G.t('desktop.pkgFailOk'), danger: false });
        if (dl) G.desktop.openDownload();
        return;
      }
      const ok = await G.confirmDialog({
        title: G.t('desktop.pkgPrevTitle'), text: G.t('desktop.pkgPrevText', { old: prev.version }),
        confirmLabel: G.t('desktop.pkgPrevOk'), cancelLabel: G.t('common.cancel'), danger: true,
      });
      if (!ok) return;
      if (G.desktop.startPrevious()) this.restart();
      else G.toast(G.t('desktop.pkgPrevFailed'), 'error', 5000);
    }

    // Zeile unter der Einstellung: Erklärung der Stufe + Zustand des Updates (nur bei Ereignissen)
    statusText() {
      const level = this.settings ? this.settings.updateLevel() : 'notice';
      const hint = { off: G.t('settings.updateHint.off'), notice: G.t('settings.updateHint.notice'), download: G.t('settings.updateHint.download') };
      const parts = [hint[level]];
      const st = this.state;
      if (st && level !== 'off') {
        if (st.phase === 'loading') parts.push(G.t('desktop.pkgLoading', { version: st.version, percent: st.percent || 0 }));
        else if (st.phase === 'checking') parts.push(G.t('desktop.pkgChecking'));
        else if (st.phase === 'installed') parts.push(G.t('desktop.pkgReadyHint', { version: st.version }));
        else if (st.phase === 'failed') parts.push(G.t('desktop.pkgFailShort'));
        else if (st.phase === 'checkfail') parts.push(this.rechecked ? G.t('desktop.checkFailAgain') : G.t('desktop.checkFailShort')); // seit 0.6.1: Abfrage fehlgeschlagen
        else if (st.phase === 'searching') parts.push(G.t('desktop.checkSearching'));
      }
      return parts.join(' ');
    }

    // Knopf „Erneut prüfen“ (seit 0.6.1): nur nach fehlgeschlagener Abfrage und nur, wenn der Hauptprozess ihn kennt
    canRecheck() {
      const level = this.settings ? this.settings.updateLevel() : 'notice';
      return level !== 'off' && !!(this.state && this.state.phase === 'checkfail' && G.desktop && G.desktop.canRecheckUpdates && G.desktop.canRecheckUpdates());
    }
    // Antwortet GitHub schnell, ist „sucht …“ kaum zu sehen – darum sagt die Zeile danach „Auch der neue Versuch …“
    recheck() { if (this.canRecheck()) { this.rechecked = true; G.desktop.recheckUpdates(); } }
  }

  G.UpdateNotice = UpdateNotice;
})();
