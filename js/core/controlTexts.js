// Namen und Symbole der Steuerung passend zum zuletzt benutzten Gerät (Tastatur, Xbox, PlayStation, Touch) und zur Belegung.
// Nie Tastennamen in Texte schreiben, sondern:
//   Canvas/Meldungen  G.controlText.hint('menuSkills') → „[K]“, „[✚▲]“ oder am Handy das Symbol des Knopfes
//                     G.controlText.tag('menuSkills')  → „ [K]“ oder leer (am Handy)
//   DOM               <… data-control-text="name"> (TEXTS unten), wird beim Geräte- oder Belegungswechsel nur dann neu gesetzt
// Alles wird zwischengespeichert; im Game Loop entsteht kein neuer Text.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const C = G.controls;
  const D = G.controlData;

  const KEY_TEXTS = {
    space: () => G.t('key.space'),
    enter: () => G.t('key.enter'),
    shift: () => G.t('key.shift'),
    ctrl: () => G.t('key.ctrl'),
    alt: () => G.t('key.alt'),
  };
  const PAD_TEXTS = {
    view: () => G.t('padButton.view'),
    menu: () => G.t('padButton.menu'),
  };

  const letters = new Map(); // code → Beschriftung laut Tastaturlayout (angefragt oder beim Tippen gelernt)
  let cache = {};

  function cached(key, make) {
    if (cache[key] === undefined) cache[key] = make();
    return cache[key];
  }

  function keyName(code) {
    if (D.keySymbols[code]) return D.keySymbols[code];
    if (D.keyTexts[code]) return KEY_TEXTS[D.keyTexts[code]]();
    if (letters.has(code)) return letters.get(code);
    if (/^de/i.test(navigator.language || '') && D.qwertz[code]) return D.qwertz[code];
    return code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
  }

  function padName(button) {
    const name = D.padNames[C.padType][button];
    return PAD_TEXTS[name] ? PAD_TEXTS[name]() : name;
  }

  const names = (device, action) => (device === 'pad' ? C.pad(action).map(padName) : C.keys(action).map(keyName));
  const device = () => C.device;

  // Erste Taste einer Aktion auf diesem Gerät ('' = keine)
  function label(action, dev = device()) {
    if (dev === 'touch') return '';
    return cached(`l:${dev}:${action}`, () => names(dev, action)[0] || (dev === 'keys' && action === 'pause' ? names(dev, 'back')[0] : '') || '');
  }

  // Symbol des Menüknopfs oben rechts (Touch, oder wenn keine Taste belegt ist). Seit 0.7 M1 zeigt der Knopf ein gezeichnetes Symbol;
  // für Texte bleibt das Schriftzeichen in data-glyph (gesetzt von js/main.js beim Einsetzen der Symbole).
  function icon(action) {
    const b = document.querySelector(`[data-menu-action="${action}"]`);
    return b ? b.dataset.glyph || b.firstChild.textContent : '';
  }

  function hint(action) {
    return cached(`h:${action}`, () => {
      const l = label(action) || (device() === 'pad' ? label('menuOverview') : '');
      return l ? `[${l}]` : icon(action);
    });
  }

  function tag(action) {
    return cached(`t:${action}`, () => (label(action) ? ` [${label(action)}]` : ''));
  }

  // Fähigkeitenplatz unter der Leiste (Touch: leer, dort liegen eigene Knöpfe) bzw. in Menüs (Touch: Platznummer)
  function slotLabel(i) {
    return cached(`s:${i}`, () => (device() === 'touch' ? '' : names(device(), D.abilityActions[i]).join(' / ') || '–'));
  }

  function menuSlotLabel(i) {
    if (device() !== 'touch') return slotLabel(i);
    return D.abilityActions[i] === 'ultimate' ? '★' : String(i + 1);
  }

  // „Taste 5 oder G“, „Taste Y“, „goldener Knopf“
  function ultimateHow() {
    if (device() === 'touch') return G.t('control.goldButton');
    const list = names(device(), 'ultimate');
    return list.length ? G.t('control.key', { key: list.join(G.t('control.or')) }) : G.t('control.unbound');
  }

  // „Leertaste“, „Taste B“, „Zorn-Knopf“ – wie ultimateHow, für die Klassenkraft (Heiliger Zorn)
  function classPowerHow() {
    if (device() === 'touch') return G.t('control.wrathButton');
    const list = names(device(), 'classPower');
    return list.length ? G.t('control.key', { key: list.join(G.t('control.or')) }) : G.t('control.unbound');
  }

  function byDevice(texts) {
    return texts[device()]();
  }

  const all = (list) => list.map((a) => label(a) || '–').join(' ');
  const MOVE = ['moveUp', 'moveLeft', 'moveDown', 'moveRight'];
  const ABILITIES = D.abilityActions.slice(0, -1);

  // „W A S D / ↑ ← ↓ →“
  function moveKeys() {
    const second = MOVE.map((a) => names('keys', a)[1]).filter(Boolean);
    return all(MOVE) + (second.length ? ` / ${second.join(' ')}` : '');
  }

  function attackKeys() {
    return G.t('control.leftMouse') + (label('attack') ? ` / ${label('attack')}` : '');
  }

  // „Inventar: I · Shop: B · …“, nur belegte
  function menuList() {
    const list = [...document.querySelectorAll('[data-menu-action]')].reverse()
      .filter((b) => label(b.dataset.menuAction) && b.dataset.menuAction !== 'pause')
      .map((b) => `${b.getAttribute('aria-label')}: ${label(b.dataset.menuAction)}`);
    if (label('menuSettings')) list.push(`${G.t('pause.settings')}: ${label('menuSettings')}`);
    return list.join(' · ');
  }

  const TEXTS = {
    slotKey: (el) => menuSlotLabel(Number(el.dataset.slotIndex)),
    ultimateHow: () => ultimateHow(),
    ultimateSlot: () => G.t('skills.ultimateSlot', { key: ultimateHow() }),
    pauseControls: () => byDevice({
      keys: () => G.t('control.pauseKeys', { move: moveKeys(), attack: attackKeys(), abilities: ABILITIES.map((a, i) => slotLabel(i)).join(', '), ultimate: slotLabel(ABILITIES.length), menus: menuList(), back: label('back'), debug: label('debug') }),
      pad: () => G.t('control.pausePad', { attack: label('attack') || '–', abilities: all(ABILITIES), ultimate: label('ultimate') || '–', menus: menuList(), overview: label('menuOverview') || '–', pause: label('pause') || '–' }),
      touch: () => G.t('control.pauseTouch'),
    }),
    classControls: () => byDevice({
      keys: () => G.t('control.classKeys', { move: moveKeys(), attack: attackKeys() }),
      pad: () => G.t('control.classPad', { attack: label('attack') || '–' }),
      touch: () => G.t('control.classTouch'),
    }),
    skillsFooter: () => byDevice({
      keys: () => G.t('control.skillsKeys', { abilities: ABILITIES.map((a, i) => slotLabel(i)).join(', '), ultimate: slotLabel(ABILITIES.length), tab: label('tabNext') || '–', close: [label('menuSkills'), label('back')].filter(Boolean).join(' / ') }),
      pad: () => G.t('control.skillsPad', { abilities: all(ABILITIES), ultimate: label('ultimate') || '–' }),
      touch: () => G.t('control.skillsTouch'),
    }),
    invUnequip: () => byDevice({
      keys: () => G.t('inv.unequipHint'),
      pad: () => G.t('control.unequipPad', { key: label('itemAction') || '–' }),
      touch: () => G.t('control.unequipTouch'),
    }),
    invDetail: () => byDevice({
      keys: () => G.t('inv.detailHint'),
      pad: () => G.t('control.detailPad', { select: label('confirm'), key: label('itemAction') || '–' }),
      touch: () => G.t('control.detailTouch'),
    }),
    shopSkip: () => byDevice({
      keys: () => G.t('shop.skipHint'),
      pad: () => G.t('control.skipPad', { key: label('confirm') }),
      touch: () => G.t('control.skipTouch'),
    }),
    talentPad: () => (device() === 'pad' ? G.t('control.talentPad', { add: label('confirm'), remove: label('itemAction') || '–' }) : ''),
    padLegend: () => (device() === 'pad' ? G.t('control.padLegend', { select: label('confirm'), back: label('back'), prev: label('tabPrev') || '–', next: label('tabNext') || '–' }) : ''),
  };

  function set(el) {
    const text = TEXTS[el.dataset.controlText](el);
    if (el.textContent !== text) el.textContent = text;
  }

  // Alle Texte neu setzen (Start, Geräte- oder Belegungswechsel, Sprachwechsel) – ändert nur Text, baut nichts um
  function refresh() {
    cache = {};
    for (const el of document.querySelectorAll('[data-control-text]')) set(el);
    for (const b of document.querySelectorAll('[data-menu-action]')) {
      const l = label(b.dataset.menuAction);
      b.querySelector('.hud-key').textContent = l.length > 3 ? '' : l; // lange Namen („Menü-Taste“) passen nicht auf den Knopf
      b.title = b.getAttribute('aria-label') + (l ? ` (${l})` : '');
    }
    for (const b of document.querySelectorAll('[data-close-action]')) {
      const keys = [label(b.dataset.closeAction), label('back')].filter(Boolean).join(' / ');
      b.title = G.t('common.close') + (keys ? ` (${keys})` : '');
    }
  }

  // Für Menüs, die ihr HTML selbst bauen: Attribut samt aktuellem Text
  function html(name) {
    return `<span data-control-text="${name}">${TEXTS[name]()}</span>`;
  }

  function element(tagName, className, name, slotIndex) {
    const el = document.createElement(tagName);
    if (className) el.className = className;
    el.dataset.controlText = name;
    if (slotIndex !== undefined) el.dataset.slotIndex = slotIndex;
    set(el);
    return el;
  }

  // Beschriftung der Buchstabentasten: vom Browser (Chromium) oder beim Tippen gelernt; sonst QWERTZ bei deutscher Sprache
  function watchLayout() {
    if (navigator.keyboard && navigator.keyboard.getLayoutMap) {
      navigator.keyboard.getLayoutMap().then((map) => {
        map.forEach((value, code) => letters.set(code, value.toUpperCase()));
        refresh();
      }).catch(() => {}); // in manchen Einbettungen gesperrt
    }
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (!e.key || e.key.trim().length !== 1 || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || /^(Digit|Numpad)/.test(code)) return;
      const value = e.key.toUpperCase();
      if (!code || keyName(code) === value || D.keyTexts[code]) return;
      letters.set(code, value);
      refresh();
    }, true);
  }

  C.onChange(refresh);
  G.controlText = { label, hint, tag, slotLabel, ultimateHow, classPowerHow, html, element, refresh, watchLayout, keyName, padName };
})();
