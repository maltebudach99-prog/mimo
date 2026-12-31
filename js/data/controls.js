// Steuerung (reine Daten): alle Aktionen mit Standardbelegung. Logik: js/core/controls.js, Controller: js/core/gamepad.js
//
//   context  'game' (im Kampf), 'menu' (offenes Menü), 'choice' (Verbesserung beim Stufenaufstieg), 'global' (überall).
//            Dieselbe Taste darf in verschiedenen Bereichen vorkommen, nur nicht zweimal im selben (global gilt überall mit).
//   keys     Tastatur, KeyboardEvent.code (unabhängig vom Tastaturlayout)
//   pad      Controller, Namen aus padButtons
//   padContext  abweichender Bereich am Controller (Schnellmenüs: Steuerkreuz öffnet nur im Kampf, im Menü wählt es aus)
//   padOnly  nur am Controller belegbar; keyFixed: am Controller fest der linke Stick, nur Tastatur belegbar
//   required darf nicht leer werden (sonst käme man am Controller nicht mehr in die Pause)
//   fixed    nicht umbelegbar (Zurück, Debug, Menü-Navigation)
//   added    später hinzugekommen (Version): fehlt sie in einer alten Belegung, verliert sie nur ihre schon vergebenen Eingaben
// Die Maus bleibt fest: linke Maustaste = Angriff, Mauszeiger = Zielen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Nummern der Standard-Zuordnung der Gamepad API (mapping === 'standard')
  const padButtons = {
    A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, View: 8, Menu: 9, LS: 10, RS: 11, Up: 12, Down: 13, Left: 14, Right: 15,
  };

  const actions = {
    // Kampf
    moveUp: { context: 'game', keys: ['KeyW', 'ArrowUp'], pad: [], keyFixed: true }, // Controller: linker Stick
    moveDown: { context: 'game', keys: ['KeyS', 'ArrowDown'], pad: [], keyFixed: true },
    moveLeft: { context: 'game', keys: ['KeyA', 'ArrowLeft'], pad: [], keyFixed: true },
    moveRight: { context: 'game', keys: ['KeyD', 'ArrowRight'], pad: [], keyFixed: true },
    attack: { context: 'game', keys: [], pad: ['RT'] }, // gehalten = Dauerangriff
    ability1: { context: 'game', keys: ['Digit1', 'KeyQ'], pad: ['LT'] },
    ability2: { context: 'game', keys: ['Digit2', 'KeyE'], pad: ['LB'] },
    ability3: { context: 'game', keys: ['Digit3', 'KeyR'], pad: ['RB'] },
    ability4: { context: 'game', keys: ['Digit4', 'KeyF'], pad: ['A'] },
    ultimate: { context: 'game', keys: ['Digit5', 'KeyG'], pad: ['Y'] },
    towerPotion: { context: 'game', keys: ['KeyX'], pad: ['X'] }, // Turm: Heiltrank (Quillons Kammer, nur in einer Turm-Ebene)
    towerBuff: { context: 'game', keys: ['KeyV'], pad: ['LS'] },  // Turm: alle vorrätigen Kampf-Buffs
    classPower: { context: 'game', keys: ['Space'], pad: ['B'], added: '0.9' }, // Klassenkraft (0.9: Heiliger Zorn des Paladins), B im Menü bleibt Zurück
    // Pause: am Controller die Menü-Taste; auf der Tastatur übernimmt das die Zurück-Taste (Esc)
    pause: { context: 'global', keys: [], pad: ['Menu'], padOnly: true, required: true },
    menuOverview: { context: 'global', keys: [], pad: ['View'], padOnly: true }, // alle Menüs auf einen Blick
    // Menüs öffnen/schließen
    menuSkills: { context: 'global', padContext: 'game', keys: ['KeyK'], pad: ['Up'] },
    menuInventory: { context: 'global', padContext: 'game', keys: ['KeyI'], pad: ['Right'] },
    menuShop: { context: 'global', padContext: 'game', keys: ['KeyB'], pad: ['Down'] },
    menuJournal: { context: 'global', padContext: 'game', keys: ['KeyJ'], pad: ['Left'] },
    menuWorlds: { context: 'global', padContext: 'game', keys: ['KeyM'], pad: [] },
    menuCompanions: { context: 'global', padContext: 'game', keys: ['KeyC'], pad: [] },
    menuCrafting: { context: 'global', padContext: 'game', keys: ['KeyH'], pad: [] },
    menuPrestige: { context: 'global', padContext: 'game', keys: ['KeyP'], pad: [] },
    menuPatchnotes: { context: 'global', padContext: 'game', keys: ['KeyN'], pad: [] },
    menuSettings: { context: 'global', padContext: 'game', keys: ['KeyO'], pad: [] },
    // In Menüs
    tabNext: { context: 'menu', keys: ['KeyT'], pad: ['RB'] },
    tabPrev: { context: 'menu', keys: [], pad: ['LB'], padOnly: true },
    itemAction: { context: 'menu', keys: [], pad: ['X'], padOnly: true }, // Item an-/ablegen, Talentpunkt entfernen
    back: { context: 'menu', keys: ['Escape'], pad: ['B'], fixed: true },
    confirm: { context: 'menu', keys: ['Enter', 'Space'], pad: ['A'], fixed: true },
    submitText: { context: 'menu', keys: ['Enter', 'NumpadEnter'], pad: [], fixed: true }, // in Textfeldern (Leertaste schreibt)
    navUp: { context: 'menu', keys: ['ArrowUp'], pad: ['Up'], fixed: true },
    navDown: { context: 'menu', keys: ['ArrowDown'], pad: ['Down'], fixed: true },
    navLeft: { context: 'menu', keys: ['ArrowLeft'], pad: ['Left'], fixed: true },
    navRight: { context: 'menu', keys: ['ArrowRight'], pad: ['Right'], fixed: true },
    // Stufenaufstieg
    choice1: { context: 'choice', keys: ['Digit1'], pad: [], fixed: true },
    choice2: { context: 'choice', keys: ['Digit2'], pad: [], fixed: true },
    choice3: { context: 'choice', keys: ['Digit3'], pad: [], fixed: true },
    debug: { context: 'global', keys: ['F3'], pad: [], fixed: true },
    clearBinding: { context: 'binding', keys: ['Delete', 'Backspace'], pad: [], fixed: true }, // beim Belegen: Feld leeren
  };

  // Beschriftungen (nur Anzeige, js/core/controlTexts.js). Kleingeschriebene Namen sind Textbausteine (G.t)
  // Hinter den Dreiecken links/rechts steht unsichtbar U+FE0E: Dreieck als Schriftzeichen statt als buntes Emoji
  const padNames = {
    xbox: { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', LT: 'LT', RT: 'RT', View: 'view', Menu: 'menu', LS: 'LS', RS: 'RS', Up: '✚▲', Down: '✚▼', Left: '✚◀︎', Right: '✚▶︎' },
    playstation: { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', View: 'Create', Menu: 'Options', LS: 'L3', RS: 'R3', Up: '✚▲', Down: '✚▼', Left: '✚◀︎', Right: '✚▶︎' },
  };
  const keySymbols = { Escape: 'Esc', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
  const keyTexts = { Space: 'space', Enter: 'enter', ShiftLeft: 'shift', ShiftRight: 'shift', ControlLeft: 'ctrl', ControlRight: 'ctrl', AltLeft: 'alt', AltRight: 'alt' };
  const qwertz = { KeyY: 'Z', KeyZ: 'Y', Minus: 'ß', Slash: '-', Semicolon: 'Ö', Quote: 'Ä', BracketLeft: 'Ü', Comma: ',', Period: '.' };

  for (const id of Object.keys(actions)) {
    const a = actions[id];
    Object.freeze(a.keys);
    Object.freeze(a.pad);
    Object.freeze(a);
  }

  G.controlData = Object.freeze({
    padButtons: Object.freeze(padButtons),
    actions: Object.freeze(actions),
    reservedKeys: Object.freeze(['F5', 'F11', 'F12', 'Tab', 'MetaLeft', 'MetaRight', 'ContextMenu']), // gehören dem Browser
    padNames: Object.freeze(padNames),
    keySymbols: Object.freeze(keySymbols),
    keyTexts: Object.freeze(keyTexts),
    qwertz: Object.freeze(qwertz),
    // Aktion → Fähigkeitenplatz (Reihenfolge = Platznummer, letzter = Ultimative)
    abilityActions: Object.freeze(['ability1', 'ability2', 'ability3', 'ability4', 'ultimate']),
    scrollKeys: Object.freeze(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']), // Seite soll dabei nicht scrollen
    // Controller: Zielhilfe (Grad) und Zielentfernung (Stick-Auslenkung = Entfernung, Reichweite begrenzt jede Fähigkeit selbst)
    pad: Object.freeze({
      assistAngle: 8, assistStrength: 0.7, assistRange: 700, aimMin: 60, aimMax: 650, aimIdle: 250,
      deadzoneMin: 0.05, deadzoneMax: 0.5, triggerPress: 0.35,
      navStick: 0.5, navDelay: 380, navRepeat: 110, scrollSpeed: 1100, // Menüs: Stick-Schwelle, Wiederholung (ms), Scrollen (px/s)
      guard: 500, // so lange (ms) löst A bei plötzlich erscheinenden Fenstern (Stufenaufstieg, Niederlage) nichts aus
    }),
  });
})();
