// Bildschirmtastatur für Textfelder (Name) beim Spielen mit dem Controller. A schreibt, X löscht, B schließt.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const ROWS = ['1234567890', 'QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNMß-\'.'];
  let field = null; // bearbeitetes Textfeld
  let lower = false;

  const root = document.createElement('div');
  root.id = 'pad-keyboard';
  root.className = 'overlay hidden';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  document.body.appendChild(root);

  const letter = (c) => (lower ? c.toLowerCase() : c);
  const esc = (c) => (c === '"' ? '&quot;' : c === '&' ? '&amp;' : c);

  function render() {
    const rows = ROWS.map((row, i) => `<div class="pad-keys">${[...row].map((c, j) => `<button type="button" data-key="${i}-${j}"${c === 'A' ? ' data-focus' : ''}>${esc(letter(c))}</button>`).join('')}</div>`);
    root.innerHTML = `<div class="panel"><p class="pad-text" translate="no"></p>${rows.join('')}<div class="pad-keys">` +
      `<button type="button" data-key="shift">${G.t('padKeyboard.shift')}</button><button type="button" data-key="space">${G.t('padKeyboard.space')}</button>` +
      `<button type="button" data-key="delete">${G.t('padKeyboard.delete')}</button><button type="button" class="primary" data-key="done">${G.t('padKeyboard.done')}</button></div></div>`;
    show();
  }

  function show() {
    root.querySelector('.pad-text').textContent = `${field.value}▏`;
  }

  function write(text) {
    if (field.maxLength > 0 && text.length > field.maxLength) return;
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    show();
  }

  function close() {
    const f = field;
    field = null;
    root.classList.add('hidden');
    if (f && f.isConnected) f.focus();
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-key]');
    if (!b || !field) return;
    const k = b.dataset.key;
    if (k === 'done') close();
    else if (k === 'delete') write(field.value.slice(0, -1));
    else if (k === 'space') write(field.value + ' ');
    else if (k === 'shift') {
      lower = !lower;
      render();
    } else {
      const [i, j] = k.split('-');
      write(field.value + letter([...ROWS[i]][j]));
    }
  });
  root.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (field) write(field.value.slice(0, -1));
  });
  // Esc schließt auch hier (falls jemand zwischendurch zur Tastatur greift)
  window.addEventListener('keydown', (e) => {
    if (!field || !G.controls.matches(e, 'back')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    close();
  }, true);

  G.padKeyboard = {
    root,
    isOpen: () => field !== null,
    open(input) {
      field = input;
      lower = false;
      render();
      root.classList.remove('hidden');
    },
    close,
  };
})();
