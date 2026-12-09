// Hinweis auf die Desktop-Version (seit 0.5.1, nur im Browser, Entscheidung 4 im Plan 0.5.1): Beim ersten Start einmal als
// Fenster (G.confirmDialog), danach dauerhaft der kleine Knopf „Desktop-Version“ im Titel (#title-desktop, data-platform="web").
// „Gesehen“ steht im Patchnotes-Slice (patchNotes.desktopHint, übersteht „Zurücksetzen“, Format unverändert).
// Auf Handy/Tablet (nur grober Zeiger) keine Download-Aufforderung, sondern der Hinweis „nur für Windows-PC“.
// In der Desktop-Version ohne Wirkung. Nur bei Ereignissen (Titel geöffnet, Klick) – nie im Game Loop.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Nur Touch, keine Maus: Handy/Tablet. Ein Windows-Laptop mit Touchscreen hat zusätzlich einen feinen Zeiger.
  function isHandheld() {
    if (!window.matchMedia) return false;
    return window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches;
  }

  class DesktopHint {
    // patchNotes: hält „gesehen“; onSeen: speichert es (Titel → Gerätestand)
    constructor({ patchNotes, onSeen }) {
      this.patchNotes = patchNotes;
      this.onSeen = onSeen;
      this.button = document.getElementById('title-desktop');
      if (this.button) this.button.addEventListener('click', () => this.openPage());
    }

    get active() {
      return G.platform === 'web';
    }

    handheld() {
      return isHandheld();
    }

    openPage() {
      if (!this.active) return;
      window.open(G.downloadPage, '_blank', 'noopener');
    }

    // Beim Öffnen des Titels. Testseiten laden das Spiel im iframe derselben Herkunft – dort kein automatisches Fenster
    // (es läge über allen Titel-Tests); geprüft wird es dort über offer().
    autoOffer() {
      if (window.frameElement) return;
      this.offer();
    }

    // true/false = beantwortet (gesehen), null = nicht gefragt oder von einer anderen Abfrage verdrängt → beim nächsten Titel erneut
    async offer() {
      if (!this.active || this.patchNotes.desktopHint || G.confirmDialog.isOpen()) return null;
      const handheld = this.handheld();
      const ok = await G.confirmDialog({
        title: G.t('desktopHint.title'),
        text: G.t('desktopHint.text') + '\n\n' + (handheld ? G.t('desktopHint.handheld') : G.t('desktopHint.pc')),
        confirmLabel: handheld ? G.t('desktopHint.more') : G.t('desktopHint.open'),
        cancelLabel: handheld ? G.t('desktopHint.stay') : G.t('desktopHint.later'),
        danger: false,
        primary: !handheld,
      });
      if (ok === null) return null;
      this.patchNotes.desktopHint = true;
      this.onSeen();
      if (ok) this.openPage();
      return ok;
    }
  }

  G.DesktopHint = DesktopHint;
})();
