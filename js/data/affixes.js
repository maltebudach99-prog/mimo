// „Entfesselte“ Gegner (intern affixes): normale Wellengegner mit 1–2 Eigenschaften (reine Daten).
// Logik: js/systems/affixes.js. Name im Spiel: G.t('affix.prefix.m|f|n') + Gegnername, z. B. „Entfesselter Goblin“.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  G.affixData = deepFreeze({
    // Häufigkeit nach effektiver Welle (echte Welle + waveOffset der Welt): linear von start bei fromWave bis max bei toWave, danach max
    chance: { fromWave: 8, start: 0.04, toWave: 40, max: 0.15 },
    // Zweite Eigenschaft: ab fromWave bekommt dieser Anteil der Entfesselten eine zweite (verschiedene) Eigenschaft
    second: { fromWave: 30, chance: 0.12 },
    maxAffixes: 2,
    // Faktor auf die Chance je Welt-ID (fehlend = 1); MIMO-Dimension ×1,75
    worldMult: { mimo: 1.75 },
    // Nie entfesselt
    exclude: {
      categories: ['boss', 'miniboss', 'elite'], // elite: hat schon eigenen Ring/Namen
      minibossWaves: true, // ganze Mini-Boss-Welle ausgeschlossen
      props: true, // def.prop (Blitzstab)
      summoned: true, // Beschwörungen und geteilte Gegner (Spawns mit options)
      ids: [], // einzelne Gegner-IDs (Platz für später)
    },
    // Turm (0.6): feste Ebenen-Regel, z. B. { everyFloor: 5, affixes: [...] } – jetzt bewusst null
    floorRule: null,
    // Eigenschaften: Reihenfolge = Reihenfolge der Symbole. symbol = ID aus G.drawKit.SYMBOLS
    list: {
      fast: { symbol: 'fast', weight: 1, speedMult: 1.35 },
      shield: { symbol: 'shield', weight: 1, shieldFrac: 0.6 }, // Schild = Anteil der max. Lebenspunkte, muss zuerst gebrochen werden
      frenzy: { symbol: 'frenzy', weight: 1, threshold: 0.3, speedMult: 1.3, damageMult: 1.4 }, // unter 30 % Leben schneller und stärker
      // Teil 2 ergänzt hier nur Daten: explode, split, heal
    },
    // Grammatisches Geschlecht der Gegnernamen für „Entfesselter/Entfesselte/Entfesseltes …“ (fehlend = m)
    // Aktuell gibt es keinen Gegner mit sächlichem Namen.
    gender: {
      f: [
        'giantRat', // Pestratte
        'bloodBat', // Blutfledermaus
        'poisonSpider', // Giftspinne
        'harpy', // Harpyie
        'frostWitch', // Frosthexe
        'stormHarpy', // Sturmharpyie
      ],
      n: [],
    },
  });
})();
