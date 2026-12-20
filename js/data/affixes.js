// „Entfesselte“ Gegner (intern affixes): normale Wellengegner mit 1–2 Eigenschaften (reine Daten).
// Logik: js/systems/affixes.js. Name: Text affix.prefix.m/f/n + Gegnername, z. B. „Entfesselter Goblin“.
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
    // Diese Paare nie zusammen (unfair bzw. Ausnutzen): Heiler mit Schild hält sich und andere zu lange, Teile würden explodieren
    forbiddenPairs: [['heal', 'shield'], ['explode', 'split']],
    // Faktor auf die Chance je Welt-ID (fehlend = 1); MIMO-Dimension ×1,75
    worldMult: { mimo: 1.75 },
    // Belohnung je Entfesseltem (Faktoren auf XP, Glüglü-Menge und Drop-Chance; Seltenheit unverändert)
    reward: { xp: 1.5, glueglue: 1.5, dropChance: 1.25 },
    // Elite-Quests und -Herausforderungen: ein Entfesselter zählt als halber Elite-Kill (Beschluss 0.5 Etappe B Teil 2)
    eliteShare: 0.5,
    // Tempo-Kappe NACH den Eigenschaften „schnell“/„rasend“ (Beschluss 0.5 Etappe C): höchstens dieser Anteil vom Tempo der
    // langsamsten Klasse – nie schneller als ein Spieler. Normale Gegner: waves.js scaling.speedCapFactor (0,9).
    // Wer ohne Eigenschaft schon schneller ist, wird nicht langsamer.
    speedCapFactor: 1,
    // Nie entfesselt
    exclude: {
      categories: ['boss', 'miniboss', 'elite'], // elite: hat schon eigenen Ring/Namen
      minibossWaves: true, // ganze Mini-Boss-Welle ausgeschlossen
      bossWaves: true, // ganze Bosswelle ausgeschlossen (Bossmuster und Warnkreis-Obergrenze bleiben fair)
      props: true, // def.prop (Blitzstab)
      summoned: true, // Beschwörungen und geteilte Gegner (Spawns mit options)
      ids: [], // einzelne Gegner-IDs (Platz für später)
    },
    // Turm (0.6): feste Ebenen-Regel, z. B. { everyFloor: 5, affixes: [...] } – jetzt bewusst null
    floorRule: null,
    // Eigenschaften: Reihenfolge = Reihenfolge der Symbole. symbol = ID aus G.drawKit.SYMBOLS
    // skipAttack: nicht für Gegner mit diesem Grundangriff; skipOnDeath: nicht für Gegner, die beim Tod schon etwas tun (Schleime)
    list: {
      fast: { symbol: 'fast', weight: 1, speedMult: 1.35 },
      shield: { symbol: 'shield', weight: 1, shieldFrac: 0.6 }, // Schild = Anteil der max. Lebenspunkte, muss zuerst gebrochen werden
      frenzy: { symbol: 'frenzy', weight: 1, threshold: 0.3, speedMult: 1.3, damageMult: 1.4 }, // unter 30 % Leben schneller und stärker
      // Beim Tod: Warnkreis (radius px), nach delay s Explosion mit damage × Gegnerschaden; trifft nur Spieler und Verbündete
      // (keine Kettenreaktion), zählt zur Obergrenze von 36 Warnkreisen (sonst entfällt sie)
      explode: { symbol: 'explode', weight: 1, blast: { radius: 70, delay: 1, damage: 1 }, skipAttack: ['explode'] },
      // Beim Tod: count kleinere Gegner (Leben hpFrac, Größe radiusFrac, Schaden damageFrac); nie entfesselt, nie erneut
      // geteilt, ohne Belohnung und ohne Quest-Zählung
      split: { symbol: 'split', weight: 1, parts: { count: 2, hpFrac: 0.35, radiusFrac: 0.7, damageFrac: 0.6 }, skipOnDeath: true },
      // Heilt alle every s Gegner im Umkreis radius um frac ihrer max. Lebenspunkte, höchstens maxTargets, nie sich selbst,
      // nie Bosse/Mini-Bosse; betäubte (später auch verwirrte) Heiler heilen nicht
      heal: { symbol: 'heal', weight: 1, heal: { radius: 150, every: 2.5, frac: 0.08, maxTargets: 6 } },
    },
    // Nur eingebaut (def.innate, nie zufällig; T3 Teil 3): „verderbt“ des Wirrsehers (Turm B10) – rasend unter 30 %, aber höchstens
    // +15 % Tempo (balance-analyst: Tank-Band bleibt ≤ 110 px/s). Gleiches Format wie list.
    innate: {
      corrupt: { symbol: 'frenzy', threshold: 0.3, speedMult: 1.15, damageMult: 1.3 },
    },
    // Grammatisches Geschlecht der Gegnernamen für „Entfesselter/Entfesselte/Entfesseltes …“ (fehlend = m)
    // Sächlich: nur das Spinnenjunge.
    gender: {
      f: [
        'fireSpider', // Feuerspinne
        'magmaSnail', // Magmaschnecke
        'siren', // Sirene
        'sparkChain', // Funkenkette
        'giantRat', // Pestratte
        'bloodBat', // Blutfledermaus
        'poisonSpider', // Giftspinne
        'harpy', // Harpyie
        'frostWitch', // Frosthexe
        'stormHarpy', // Sturmharpyie
        'seraphOrb', // Schimmerblase (T3 Teil 3)
      ],
      n: ['spiderling', 'shardling'], // Spinnenjunges, Scherbchen
    },
  });
})();
