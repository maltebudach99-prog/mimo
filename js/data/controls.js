// Steuerung (reine Daten): alle Aktionen mit Standardbelegung. Logik: js/core/controls.js, Controller: js/core/gamepad.js
//
//   context  'game' (im Kampf), 'menu' (offenes Menü), 'choice' (Verbesserung beim Stufenaufstieg), 'global' (überall).
//            Dieselbe Taste darf in verschiedenen Bereichen vorkommen, nur nicht zweimal im selben (global gilt überall mit).
//   keys     Tastatur, KeyboardEvent.code (unabhängig vom Tastaturlayout)
//   pad      Controller, Namen aus padButtons
//   fixed    nicht umbelegbar (Zurück, Debug, Menü-Navigation)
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
    moveUp: { context: 'game', keys: ['KeyW', 'ArrowUp'], pad: [] }, // Controller: linker Stick
    moveDown: { context: 'game', keys: ['KeyS', 'ArrowDown'], pad: [] },
    moveLeft: { context: 'game', keys: ['KeyA', 'ArrowLeft'], pad: [] },
    moveRight: { context: 'game', keys: ['KeyD', 'ArrowRight'], pad: [] },
    attack: { context: 'game', keys: [], pad: ['RT'] }, // gehalten = Dauerangriff
    ability1: { context: 'game', keys: ['Digit1', 'KeyQ'], pad: ['LT'] },
    ability2: { context: 'game', keys: ['Digit2', 'KeyE'], pad: ['LB'] },
    ability3: { context: 'game', keys: ['Digit3', 'KeyR'], pad: ['RB'] },
    ability4: { context: 'game', keys: ['Digit4', 'KeyF'], pad: ['A'] },
    ultimate: { context: 'game', keys: ['Digit5', 'KeyG'], pad: ['Y'] },
    // Pause: am Controller die Menü-Taste; auf der Tastatur übernimmt das die Zurück-Taste (Esc)
    pause: { context: 'global', keys: [], pad: ['Menu'] },
    // Menüs öffnen/schließen
    menuSkills: { context: 'global', keys: ['KeyK'], pad: [] },
    menuInventory: { context: 'global', keys: ['KeyI'], pad: [] },
    menuShop: { context: 'global', keys: ['KeyB'], pad: [] },
    menuJournal: { context: 'global', keys: ['KeyJ'], pad: [] },
    menuWorlds: { context: 'global', keys: ['KeyM'], pad: [] },
    menuCompanions: { context: 'global', keys: ['KeyC'], pad: [] },
    menuCrafting: { context: 'global', keys: ['KeyH'], pad: [] },
    menuPrestige: { context: 'global', keys: ['KeyP'], pad: [] },
    menuPatchnotes: { context: 'global', keys: ['KeyN'], pad: [] },
    menuSettings: { context: 'global', keys: ['KeyO'], pad: [] },
    // In Menüs
    tabNext: { context: 'menu', keys: ['KeyT'], pad: ['RB'] },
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
  };

  for (const id of Object.keys(actions)) {
    const a = actions[id];
    Object.freeze(a.keys);
    Object.freeze(a.pad);
    Object.freeze(a);
  }

  G.controlData = Object.freeze({
    padButtons: Object.freeze(padButtons),
    actions: Object.freeze(actions),
    // Aktion → Fähigkeitenplatz (Reihenfolge = Platznummer, letzter = Ultimative)
    abilityActions: Object.freeze(['ability1', 'ability2', 'ability3', 'ability4', 'ultimate']),
    scrollKeys: Object.freeze(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']), // Seite soll dabei nicht scrollen
    // Controller: Zielhilfe (Grad) und Zielentfernung (Stick-Auslenkung = Entfernung, Reichweite begrenzt jede Fähigkeit selbst)
    pad: Object.freeze({
      assistAngle: 8, assistStrength: 0.7, assistRange: 700, aimMin: 60, aimMax: 650, aimIdle: 250,
      deadzoneMin: 0.05, deadzoneMax: 0.5, triggerPress: 0.35,
    }),
  });
})();
