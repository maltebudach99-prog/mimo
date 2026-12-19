// Kurze Hinweise am Bildschirmrand. DOM wird nur bei Ereignissen geändert, nie im Game Loop.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const MAX_TOASTS = 4;

  G.toast = function toast(message, type = 'info', durationMs = 2500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    while (container.children.length >= MAX_TOASTS) container.firstElementChild.remove();

    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => G.toast.dismiss(el), durationMs);
    return el;
  };

  // Hinweis vorzeitig ausblenden (z. B. „Update wird geladen …“, sobald „Update bereit“/„fehlgeschlagen“ erscheint)
  G.toast.dismiss = function dismiss(el) {
    if (!el || !el.isConnected || el.classList.contains('toast-hide')) return;
    el.classList.add('toast-hide');
    setTimeout(() => el.remove(), 300);
  };
})();
