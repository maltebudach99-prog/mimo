// Gegnergruppen des Dungeons „Versunkene Sonnenzitadelle“ (0.10, Etappe D2e) – nur Daten, keine Logik.
// Plan: docs/patch-0.10-dungeon-plan.md Abschnitt 6. Raumarten wie in js/data/dungeon.js.
// Vorläufig: Es sind vorhandene Gegner. Namen (Steinwache, Sonnenschütze, Finsterwolf, Splitterfalter, Torwache,
// Finsternispriester, Strahlstatue) und Aussehen kommen erst in D3, auch die Gruppen werden dann noch angepasst.
(() => {
  'use strict';
  const G = (window.G = window.G || {});

  G.dungeonRooms = {
    // Je Gruppe 7–12 Gegner (ohne Tiefenaufschlag); enemies: [ID aus js/data/enemies.js, Anzahl].
    // Die erste Art der Gruppe wird mit der Raumtiefe verstärkt. Höchstens ein Geschütz (gunTurret) je Raum.
    groups: {
      vorhof: [
        { id: 'v1', enemies: [['skeletonWarrior', 5], ['skeletonArcher', 2]] },
        { id: 'v2', enemies: [['skeletonWarrior', 4], ['shadowWolf', 3]] },
        { id: 'v3', enemies: [['skeletonWarrior', 4], ['skeletonArcher', 3], ['lightWarden', 1]] },
        { id: 'v4', enemies: [['bloodBat', 6], ['skeletonArcher', 2]] },
      ],
      kampf: [
        { id: 'k1', enemies: [['skeletonWarrior', 8], ['lightWarden', 1]] },                           // Nahkampf-Pulk
        { id: 'k2', enemies: [['skeletonArcher', 5], ['skeletonWarrior', 3], ['lightWarden', 1]] },    // Schützen mit Wache
        { id: 'k3', enemies: [['shadowWolf', 7], ['skeletonArcher', 2]] },                             // Wolfsrudel
        { id: 'k4', enemies: [['bloodBat', 10], ['darkMage', 1]] },                                    // Falterschwarm
        { id: 'k5', enemies: [['skeletonWarrior', 4], ['darkMage', 2], ['lightWarden', 2]] },          // Priester mit Leibwache
        { id: 'k6', enemies: [['skeletonArcher', 4], ['skeletonWarrior', 4], ['gunTurret', 1]] },      // Statue mit Schützen
        { id: 'k7', enemies: [['shadowWolf', 4], ['bloodBat', 6]] },                                   // schnelle Jagd
        { id: 'k8', enemies: [['skeletonWarrior', 5], ['darkMage', 1], ['gunTurret', 1], ['shadowWolf', 2]] }, // gemischte Wache
      ],
    },
    // Aufschlag je Raumtiefe (depth 1 = erster Raum des Flügels): je Tiefenstufe ab 2 so viele zusätzliche Gegner
    // der ersten Art der Gruppe, höchstens maxExtra
    fill: { perDepth: 1, maxExtra: 3 },
    // Ohne Gegner in D2 (D3/D4 bringen Inhalt bzw. Bosse)
    empty: ['eingang', 'boss', 'aurelith', 'heil', 'geheim', 'haendler', 'falle', 'schatz'],
  };
})();
