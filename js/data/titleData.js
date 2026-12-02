// Titelbildschirm (reine Daten): Hintergrundszene und Mitwirkende. Zeichnen: js/ui/titleScene.js
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // scenes.default gilt für jede Welt ohne eigenen Eintrag (Etappe 0c ergänzt Szenen je Welt-ID)
  const scenes = {
    default: {
      sky: [[0, '#171020'], [0.11, '#3a1c33'], [0.21, '#7a3436'], [0.29, '#c8683a'], [0.31, '#2a1a1c'], [1, '#100b0e']],
      glow: 'rgba(255, 170, 90, 0.42)',   // Abendlicht am Horizont
      horizon: 0.3,                       // Anteil der Bildhöhe
      hills: ['#5a2a35', '#35202a'],      // von hinten nach vorne
      stars: 60,
      embers: ['#ffb15a', '#ff7f3a', '#ffd98a'],
      emberCount: 46,
    },
  };

  // Runenfarbe des Podests, wo die Akzentfarbe der Klasse auf dem Stein zu dunkel wäre
  const runeColors = { ranger: '#a7d98c', beastmaster: '#ffb36b', warrior: '#ff7a6a' };

  // Keine echten Namen. Lizenzen mitgelieferter Software: Datei mit dem vollständigen Text
  const credits = {
    idea: 'LAYU',
    licenses: [{ name: 'ALTCHA', license: 'MIT', url: 'vendor/altcha/LICENSE.txt' }],
  };

  G.titleData = Object.freeze({ scenes, runeColors, credits });
})();