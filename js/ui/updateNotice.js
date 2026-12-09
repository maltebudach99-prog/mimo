// Hinweis auf eine neue Version (Desktop-Version, seit 0.5.1). Abgefragt wird nur im Hauptprozess (desktop/main.js, GitHub
// releases/latest von mimo); das Spiel erfährt nur die neuere Versionsnummer (G.desktop.onUpdateAvailable). Gefragt wird nur in
// ruhigen Momenten (Titelbildschirm oder Pausenmenü), nie mitten im Kampf, und höchstens einmal pro Version und Programmstart.
// „Zur Download-Seite“ öffnet die feste Download-Seite im Standardbrowser – das Spiel lädt und installiert selbst nichts.
// Im Browser ohne Wirkung.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class UpdateNotice {
    // canAsk: () => true, wenn gerade gefragt werden darf
    constructor({ canAsk }) {
      this.canAsk = canAsk;
      this.version = null;
      this.asked = false;
    }

    available(version) {
      if (!version || version === this.version) return;
      this.version = version;
      this.asked = false;
      this.offer();
    }

    // Aufgerufen bei Ereignissen (neue Version gemeldet, ein Menü geht auf, eine andere Frage ist beantwortet) – nie im Game Loop
    async offer() {
      if (!G.desktop || !this.version || this.asked || G.confirmDialog.isOpen() || !this.canAsk()) return;
      this.asked = true;
      const ok = await G.confirmDialog({
        title: G.t('desktop.updateTitle'),
        text: G.t('desktop.updateText', { version: this.version }),
        confirmLabel: G.t('desktop.updateOpen'),
        cancelLabel: G.t('desktop.updateLater'),
        danger: false,
        primary: true,
      });
      if (ok) G.desktop.openDownload();
      else if (ok === null) this.asked = false; // von einer anderen Abfrage verdrängt → beim nächsten ruhigen Moment erneut
    }
  }

  G.UpdateNotice = UpdateNotice;
})();
