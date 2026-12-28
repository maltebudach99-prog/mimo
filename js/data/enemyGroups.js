// Monstergruppen (0.8 W1, Beschluss 26.12.2026). Reine Daten, jeder Gegnertyp (außer Objekten mit prop) hat in js/data/enemies.js
// genau eine Gruppe (Feld group). Namen: js/data/lang/de.js ('group.<id>'), Symbole: icon (Zeichner folgt in W1).
//   order       feste Reihenfolge (gilt auch bei Gleichstand, z. B. „häufige Gruppen“ auf der Weltkarte)
//   color       Farbe von Symbol und Text
//   towerOnly   Gruppe kommt vor allem im Turm vor (Hinweis 'group.cosmicHint')
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const order = ['undead', 'shadow', 'beast', 'humanoid', 'elemental', 'cosmic'];

  const groups = {
    undead: { nameKey: 'group.undead', icon: 'grp-undead', color: '#d8d4bd', towerOnly: false },
    shadow: { nameKey: 'group.shadow', icon: 'grp-shadow', color: '#b4b6ee', towerOnly: false },
    beast: { nameKey: 'group.beast', icon: 'grp-beast', color: '#d9b38c', towerOnly: false },
    humanoid: { nameKey: 'group.humanoid', icon: 'grp-humanoid', color: '#b9c4d6', towerOnly: false },
    elemental: { nameKey: 'group.elemental', icon: 'grp-elemental', color: '#6fb0ff', towerOnly: false },
    cosmic: { nameKey: 'group.cosmic', icon: 'grp-cosmic', color: '#f0b4d8', towerOnly: true, hintKey: 'group.cosmicHint' },
  };

  for (const id of order) Object.freeze(groups[id]);
  G.enemyGroupData = Object.freeze({ order: Object.freeze(order), groups: Object.freeze(groups) });
})();
