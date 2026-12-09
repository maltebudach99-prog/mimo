// Sicherheitsabfrage als eigener Dialog. Liefert true/false, null = von einer anderen Abfrage verdrängt.
// Optional ein Häkchen (checkbox: Beschriftung, Standard aus); sein Zustand danach in G.confirmDialog.checked.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  let pendingResolve = null;

  function close(result) {
    document.getElementById('confirm').classList.add('hidden');
    const resolve = pendingResolve;
    pendingResolve = null;
    if (resolve) resolve(result);
  }

  // primary: Bestätigen als goldener Hauptknopf (seit 0.5.1, Hinweise der Desktop-Version); der Fokus bleibt auf Abbrechen
  G.confirmDialog = function confirmDialog({ title, text, confirmLabel, cancelLabel = null, danger = true, checkbox = null, primary = false }) {
    if (pendingResolve) close(null);
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-text').textContent = text;
    const row = document.getElementById('confirm-check-row'); // fehlt in älteren Einbettungen (Testseiten)
    if (row) {
      row.classList.toggle('hidden', !checkbox);
      document.getElementById('confirm-check').checked = false;
      document.getElementById('confirm-check-label').textContent = checkbox || '';
    }
    G.confirmDialog.checked = false;
    const okButton = document.getElementById('confirm-ok');
    okButton.textContent = confirmLabel;
    okButton.classList.toggle('danger', danger);
    okButton.classList.toggle('primary', !danger && primary);
    document.getElementById('confirm-cancel').textContent = cancelLabel || G.t('common.cancel');
    document.getElementById('confirm').classList.remove('hidden');
    document.getElementById('confirm-cancel').focus({ preventScroll: true }); // Sicherer Standard: Abbrechen
    document.getElementById('confirm-text').scrollTop = 0; // lange Texte von oben lesen
    return new Promise((resolve) => {
      pendingResolve = resolve;
    });
  };

  G.confirmDialog.checked = false;
  G.confirmDialog.isOpen = () => pendingResolve !== null;
  G.confirmDialog.cancel = () => close(false);

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('confirm-ok').addEventListener('click', () => {
      const check = document.getElementById('confirm-check');
      G.confirmDialog.checked = !!(check && check.checked);
      close(true);
    });
    document.getElementById('confirm-cancel').addEventListener('click', () => close(false));
  });
})();
