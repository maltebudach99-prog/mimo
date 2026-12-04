// Stilblatt als Daten (docs/art-direction.md Abschnitte 11, 13, 14). Nur Daten, keine Logik.
// Eingebaut in 0.5 Etappe B: Farbrollen der Gefahr, Vorwarnungen, Entfesselte Gegner.
// Weitere Teile aus entwurf/stilprobe/artStyle.js (Figur, Geistfüchsin, Spielgefühl) folgen erst mit ihren Etappen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  G.artStyle = deepFreeze({
    // Farbrollen (Abschnitt 11). Rot/Orange (Farbton 0–30°) gehört nur den Gegnern.
    danger: {
      attack: '#ff3c28',      // Angriffsfläche, Gegnergeschosse
      warn: '#ff823c',        // Vorwarnung: Rand
      warnFill: '#ff5a28',    // Vorwarnung: Füllung
      inner: '#fff1e0',       // heller Innenrand jeder Vorwarnung
      edgeDark: '#2a0806',    // dunkle Kontur außen, für helle Böden (Eis, Sturmgipfel)
      variant: '#ff3c28',     // Entfesselt: äußerer Ring
      variantGold: '#ffd23f', // Entfesselt: innerer Ring, Symbolrand
      variantHeal: '#c8f04a', // Entfesselt „heilt“: Heilpuls und Plus – Limette, klar getrennt vom Grün „Sicherer Bereich“ #5ee08a
    },

    // Vorwarnungen (Abschnitt 13)
    warn: {
      fillMin: 0.18, fillMax: 0.42, // Deckkraft der Füllung über den Fortschritt
      edgeWidth: 2.5,
      edgeDarkAlpha: 0.55,
      innerInset: 3.5, innerWidth: 2, innerMin: 0.45, innerMax: 0.95,
      pulseHz: 3,                   // Pulsieren des Innenrands
      denseFrom: [24, 32],          // ab so vielen Warnungen gleichzeitig: Stufe 1 ohne Fortschrittsring, Stufe 2 zusätzlich ohne orangen Rand (Leistung)
    },

    // Entfesselte Gegner (Abschnitt 14)
    variant: {
      ring: [8, 4.5],   // Abstand äußerer/innerer Ring vom Gegnerrand (px)
      glowHz: 0.6,      // langsames Atmen des roten Scheins
      maxSymbols: 2,
      symbolSize: 7,    // Plakette = symbolSize + 1,5 Radius → mind. 17 px Durchmesser
      // Symbol-IDs stehen nur in G.drawKit.SYMBOLS (fast, shield, frenzy, explode, split, heal)
    },
  });
})();
