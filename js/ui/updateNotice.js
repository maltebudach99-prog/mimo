// Update-Hinweis der Desktop-Version (seit 0.5.1). Geprüft und geladen wird nur im Hauptprozess (desktop/main.js, electron-updater);
// das Spiel erfährt nur die fertig geladene Version (G.desktop.onUpdateReady). Gefragt wird nur in ruhigen Momenten
// (Titelbildschirm oder Pausenmenü), nie mitten im Kampf. „Jetzt neu starten“ speichert (Sicherungsdatei sofort) und installiert;
// „Beim Beenden installieren“ (auch Esc) lässt das Update beim nächsten Beenden einspielen. Im Browser ohne Wirkung.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class UpdateNotice {
    // canAsk: () => true, wenn gerade gefragt werden darf; beforeInstall: speichert vor der Installation
    constructor({ canAsk, beforeInstall }) {
      this.canAsk = canAsk;
      this.beforeInstall = beforeInstall;
      this.version = null;
      this.asked = false;
    }

    ready(version) {
      if (!version || version === this.version) return;
      this.version = version;
      this.asked = false;
      this.offer();
    }

    // Aufgerufen bei Ereignissen (Update fertig, ein Menü geht auf) – nie im Game Loop
    async offer() {
      if (!G.desktop || !this.version || this.asked || G.confirmDialog.isOpen() || !this.canAsk()) return;
      this.asked = true;
      const ok = await G.confirmDialog({
        title: G.t('desktop.updateTitle'),
        text: G.t('desktop.updateText', { version: this.version }),
        confirmLabel: G.t('desktop.updateNow'),
        cancelLabel: G.t('desktop.updateLater'),
        danger: false,
      });
      if (ok) G.desktop.installUpdate(this.beforeInstall);
      else if (ok === false) G.toast(G.t('desktop.updateOnQuit'), 'info', 5000);
      else this.asked = false; // von einer anderen Abfrage verdrängt → beim nächsten ruhigen Moment erneut
    }
  }

  G.UpdateNotice = UpdateNotice;
})();
