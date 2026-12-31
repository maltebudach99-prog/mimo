// Arenen/Welten (reine Daten). Logik: js/systems/worlds.js, Darstellung: js/world/world.js, js/systems/weather.js
//
//   unlock        null = von Anfang an; { world, bestWave } = Welle bestWave der vorherigen Welt geschafft (meist ihr Boss);
//                 hint: 'wave' = Hinweis „Schaffe Welle X“ mit Fortschritt statt „Besiege den Boss“
//   difficulty    zusätzliche Faktoren auf Leben/Schaden der Gegner (seit 0.3 klein: Leben +6 % je Welt, Schaden 1)
//   waveOffset    Gegner rechnen so, als wäre die Welle um diesen Wert höher (Leben, Schaden, Bosse) – kein
//                 Absturz beim Weltwechsel: Welle 1 einer neuen Welt ≈ Welle 13 der vorherigen (Patch 0.3)
//   scoreFactor   Weltfaktor der Klassen-Meisterschaft (Wellenpunkte der Note)
//   tierOffset    Gegner werden so freigeschaltet, als wäre die Welle um diesen Wert höher
//   enemies       Monsterauswahl (vorhandene Gegner), boss = Endboss alle 10 Wellen, minibosses
//   rewards       multiplier (XP/Glüglü), itemLevelBonus, rarityBoost (bessere Drops), firstBoss (Erstsieg),
//                 bossBonus { mimoWeapon, firstWin } optional: Zusatzwurf MIMO-Waffe beim Sieg über den Weltboss (seit 0.4)
//   hazards       (optional) Gefahren der Umgebung, Felder siehe js/systems/worldHazards.js
//   theme         Hintergrund, Boden (ground.paint = gemalter Boden aus world.js), Dekoration, Wetter/Partikel, Farbschleier
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const worlds = [
    {
      id: 'forest', name: 'Verzauberter Wald', icon: '🌳',
      description: 'Ein uralter Wald voller Glühwürmchen. Hier beginnt jedes Abenteuer.',
      unlock: null,
      difficulty: { hp: 1, damage: 1 }, waveOffset: 0, scoreFactor: 1, tierOffset: 0,
      enemies: ['slime', 'goblin', 'goblinArcher', 'giantRat', 'bloodBat', 'poisonSpider', 'shadowWolf', 'zombie', 'harpy', 'orcBrute', 'minotaur', 'deathKnight'],
      boss: 'forestSpirit', minibosses: ['giantTroll', 'spiderQueen'],
      rewards: { multiplier: 1, itemLevelBonus: 0, rarityBoost: 0, firstBoss: { glueglue: 500, item: 'epic' } },
      // 0.7 WB2 (docs/welten-optik-0.7.md Steckbrief 1): gemalter ruhiger Waldboden statt Schachbrett (Moos, Pfade, matte Lichtflecken,
      // Trittsteine), am Rand Böschung, Bach, Dickicht mit Baumkronen von oben, Wurzeln, Leuchtpilzen, Teichen in den Ecken und seltenen Augen.
      // Deko im Feld klein und flach. Zeichnung: js/world/worldLooks.js (meadow, groveRim, grove)
      theme: {
        background: '#07140a',
        ground: { paint: 'meadow', base: '#2b5427', variant: '#336030', border: '#16301a', moss: '#3d6a2b', light: '#5a7438', path: '#4a5233',
          stone: '#5e6a52', stoneDark: '#18201a', stones: 6,
          canopy: '#14281a', canopyShade: 0.6 }, // 0.7 Nachbesserung: weiche Kronenschatten (worldLooks meadow), damit die Mitte nach Wald aussieht
        rim: { kind: 'groveRim', margin: 176, depth: 192, bankW: 16, stream1: 42, stream2: 88, pond: 30, lip: '#6a8a48', bank: '#2a3a1e', bankDark: '#0f180b',
          floor: '#1a2a16', water: '#15353a', waterLight: '#2c6660', mossR: 46, mossG: 84, mossB: 40, leaf: '#2c5528', leafDark: '#1a361a', leafLight: '#46743a',
          leafEdge: '#0a130a', root: '#4a3a28', mushroom: '#348c86', glow: '#58c4b6', eyes: '#d8d08a', stone: '#4e5848' },
        decorations: { kinds: ['flower', 'bush', 'mushroom', 'mossRock'], density: 0.09, look: 'grove',
          colors: { flowerA: '#e4e0ec', flowerB: '#8682d0', flowerC: '#98c4e0', flowerCore: '#d8cc80', leaf: '#2e5a2a', leafDark: '#1d3b1c', leafLight: '#46743a',
            leafEdge: '#0a130a', mushroom: '#348c86', glow: '#58c4b6', stone: '#52604a', moss: '#4a7a36' } },
        weather: [{ kind: 'leaf', count: 22 }, { kind: 'firefly', count: 20 }],
        tint: 'rgba(30, 80, 30, 0.10)', vignette: 0.35,
      },
    },
    {
      id: 'volcano', name: 'Vulkanische Hölle', icon: '🌋',
      description: 'Lava, Asche und Dämonen. Die Hitze ist kaum auszuhalten.',
      unlock: { world: 'forest', bestWave: 10 },
      difficulty: { hp: 1.06, damage: 1 }, waveOffset: 12, scoreFactor: 1.35, tierOffset: 4,
      enemies: ['goblin', 'fireImp', 'skeletonWarrior', 'bloodBat', 'fireDemon', 'hellhound', 'orcBrute', 'minotaur', 'darkMage', 'deathKnight'],
      boss: 'demonDragon', minibosses: ['giantTroll', 'orcWarlord'],
      rewards: { multiplier: 1.3, itemLevelBonus: 3, rarityBoost: 0.15, firstBoss: { glueglue: 1500, item: 'legendary' } },
      // 0.7 WO1 (docs/welten-optik-0.7.md Steckbrief 2): kühler Basalt statt Rot-Orange, Glut nur gedämpft in einzelnen Fugen,
      // Lava nur am Rand außerhalb des Spielfelds (rim, Helligkeit ≤ 47 %), Deko klein und matt. Zeichnung: js/world/worldLooks.js
      theme: {
        background: '#0c0908',
        ground: { paint: 'basalt', base: '#2e251e', variant: '#302a25', border: '#4a413a', seam: '#1c1613', ash: '#3b332c', crust: '#221917', crustLine: '#3e1a14',
          glow: '#685832', glowHalo: '#4a1e12', hotSpots: 5, hotRadius: 85, cracks: 11, crack: '#8a4a22', crackEnd: '#4a1e12' }, // hotSpots = Glutpunkte je 1024-px-Kachel, um die die Fugen glimmen; cracks = freie glimmende Risse (dazu 1–2 je Glutpunkt)
        // margin = so weit zeigt die Kamera über die Spielfeldkante; depth = gemalte Breite; cliffW/lava1/lava2 in px ab der Kante, crater = halbe Höhe der Mulde
        rim: { kind: 'lavaRim', margin: 176, depth: 192, cliffW: 18, lava1: 46, lava2: 104, crater: 26, craterPit: '#14110f', craterGlow: '#5a2016',
          lip: '#4a413a', cliff: '#1b1714', cliffDark: '#0b0908', floor: '#1a1615', rock: '#1e1a18', rockTop: '#2d2724', rockEdge: '#090707',
          lava: '#3a120e', lavaMid: '#5a2016', lavaHot: '#765628', crust: '#241916', smoke: '#4e4642' },
        decorations: { kinds: ['lava', 'rock', 'skull'], density: 0.08, look: 'basalt',
          colors: { crust: '#231a17', crustTop: '#2e2420', lava: '#341210', lavaMid: '#4a1c14', lavaHot: '#6a4a26', rock: '#25201d', rockTop: '#332c28', rockEdge: '#0a0807', bone: '#7d7466', boneDark: '#5e574c', ash: '#39342f' } },
        weather: [{ kind: 'ember', count: 14, colors: ['#a08440', '#8a3a1e'] }, { kind: 'ash', count: 34 }],
        tint: 'rgba(40, 28, 22, 0.08)', vignette: 0.5,
      },
    },
    {
      id: 'ice', name: 'Eisreich', icon: '❄️',
      description: 'Ewiger Schneesturm. Golems und Hexen lauern im Weiß.',
      unlock: { world: 'volcano', bestWave: 10 },
      difficulty: { hp: 1.12, damage: 1 }, waveOffset: 24, scoreFactor: 1.75, tierOffset: 8,
      enemies: ['goblinArcher', 'skeletonWarrior', 'skeletonArcher', 'zombie', 'shadowWolf', 'harpy', 'frostWitch', 'iceGolem', 'minotaur', 'deathKnight'],
      boss: 'frostGiant', minibosses: ['giantTroll'],
      rewards: { multiplier: 1.6, itemLevelBonus: 6, rarityBoost: 0.3, firstBoss: { glueglue: 3000, item: 'legendary' } },
      theme: {
        background: '#0a1420',
        ground: { paint: 'snowfield', base: '#b4c6d8', variant: '#a8bccf', border: '#5f86b0', drift: '#c4d3e2', plate: '#abbed1', crack: '#7f9ab5', cracks: 6 },
        rim: { kind: 'iceRim', margin: 176, depth: 192, bankW: 14, cliff1: 40, cliff2: 84, lake: 34, lip: '#2a4058', bank: '#9fb4c8', cliff: '#3f5f80',
          cliffLight: '#5f86b0', floor: '#6f859c', aurora: '#5fe0c0', fir: '#2f4a4a', firDark: '#1f3434', edge: '#0d1a24', snow: '#e6eef6',
          crystal: '#7fd0e0', crystalDark: '#2a5a72', ruin: '#6c7480', ruinDark: '#3a404a', lakeIce: '#7f9fbe', lakeLight: '#b8cfe3' },
        decorations: { kinds: ['iceCrystal', 'snowPile', 'frozenRock'], density: 0.07, look: 'frost',
          colors: { crystal: '#4fb0c8', crystalDark: '#2a5a72', crystalTip: '#cdeef6', snow: '#b8c9da', snowLight: '#c4d3e2', under: '#6f88a3', rock: '#8a9cb0' } },
        weather: [{ kind: 'snow', count: 80 }],
        tint: 'rgba(140, 190, 255, 0.10)', vignette: 0.4,
        // Warnkreise auf hellem Eis (0.7 Abschluss A4): dunkle Kontur deckender und breiter, Rand dunkleres Orange (drawKit.setWarnEdge); andere Welten unverändert
        warnEdge: { dark: '#2a0806', darkAlpha: 0.95, darkExtra: 2, rim: '#e8541e' },
      },
    },
    {
      id: 'shadow', name: 'Schattenreich', icon: '🌑',
      description: 'Ein Reich ohne Licht. Untote und Schatten herrschen hier.',
      unlock: { world: 'ice', bestWave: 10 },
      difficulty: { hp: 1.18, damage: 1 }, waveOffset: 36, scoreFactor: 2.3, tierOffset: 12,
      enemies: ['zombie', 'skeletonWarrior', 'skeletonArcher', 'bloodBat', 'shadowWolf', 'necromancer', 'vampire', 'darkMage', 'shadowAssassin', 'voidPriest'],
      boss: 'boneKing', minibosses: ['spiderQueen', 'orcWarlord'],
      rewards: { multiplier: 2, itemLevelBonus: 9, rarityBoost: 0.45, firstBoss: { glueglue: 5000, item: 'legendary' } },
      theme: {
        background: '#030207',
        // 0.7 WB5 (art-director): Gruftplatten fast schwarz-violett, Rand mit Schattenwald, Nebelsenke, Grabsteinen, Portal nur in den Ecken
        ground: { paint: 'crypt', base: '#17121f', variant: '#1d1728', joint: '#0c0912', border: '#3a2a5c', rune: '#3d3560', runeAlpha: 0.4, runes: 3 },
        rim: { kind: 'cryptRim', margin: 176, depth: 192, bankW: 16, lip: '#3a2a5c', slope: '#120d1c', floor: '#0d0a14', fog: '#3a2f5c', fogAlpha: 0.35,
          tree: '#0f0b18', treeEdge: '#241c36', grave: '#2f2a42', edge: '#05040a', portal: 38, portalCore: '#1a0f33', portalRing: '#7a4cd0' },
        decorations: { kinds: ['grave', 'skull', 'deadTree', 'wisp'], density: 0.07, look: 'crypt',
          colors: { grave: '#2f2a42', skull: '#8f8a78', tree: '#0f0b18', treeEdge: '#241c36', wisp: '#7d7fc4', edge: '#05040a' } },
        weather: [{ kind: 'fog', count: 9 }, { kind: 'mote', count: 18 }], // 0.7 WB5: weniger Lichtpunkte (wirkten wie Irrlichter)
        tint: 'rgba(25, 0, 45, 0.30)', vignette: 0.65, // 0.7 WB5: Ränder etwas heller (art-director)
        tintGround: true, // 0.7 Nachbesserung: Schleier nur über dem Boden – Gegner, Morvath und Warnkreise werden nicht mehr abgedunkelt
        enemyLight: { color: '#9a94d8', alpha: 0.3, size: 1.6 }, // fahler Schein unter Gegnern (enemyVisuals.setGroundLight), schwächer als Warnkreise
      },
    },
    {
      id: 'crystal', name: 'Kristallhöhlen', icon: '💎',
      description: 'Leuchtende Kristalle in endloser Tiefe – und ihr eifersüchtiger Wächter.',
      unlock: { world: 'shadow', bestWave: 10 },
      difficulty: { hp: 1.24, damage: 1 }, waveOffset: 48, scoreFactor: 3, tierOffset: 16,
      enemies: ['slime', 'giantRat', 'poisonSpider', 'harpy', 'frostWitch', 'darkMage', 'iceGolem', 'minotaur', 'voidPriest', 'deathKnight'],
      boss: 'crystalWarden', minibosses: ['spiderQueen', 'giantTroll'],
      rewards: { multiplier: 2.6, itemLevelBonus: 12, rarityBoost: 0.6, firstBoss: { glueglue: 8000, item: 'legendary' } },
      theme: {
        background: '#040b14',
        // 0.7 WB6 (art-director): matter blaugrauer Höhlenfels mit gedämpften türkisen Adern und Pfützen, Kristalle (Cyan, Violett-Magenta)
        // nur am Rand als Lichtquellen, Tropfsteine von oben; Deko im Feld matt (keine Edelsteine – sähen wie Beute aus)
        ground: { paint: 'cave', base: '#1a2432', variant: '#1f2b3b', joint: '#0f1620', border: '#2f4a5e', vein: '#2a7a80', veinGlow: '#1f5a66', veins: 5,
          puddle: '#223a52', puddleRim: '#3f6a86', shine: '#8fb6cc', puddles: 3 },
        rim: { kind: 'caveRim', margin: 176, depth: 192, bankW: 16, lip: '#2c4458', slope: '#0f1722', floor: '#0a1119', fog: '#121c2a', fogAlpha: 0.4,
          edge: '#04070c', drip: '#0e1520', dripTip: '#2a3a50', cyan: '#2a9fbe', cyanTip: '#8fe6f5', cyanDark: '#12404f', cyanGlow: 'rgba(70, 200, 230, 0.28)',
          mag: '#a03cc0', magTip: '#e08ce0', magDark: '#3e1450', magGlow: 'rgba(190, 70, 200, 0.25)' },
        decorations: { kinds: ['crystalCluster', 'stone', 'puddle'], density: 0.07, look: 'cave',
          colors: { cyanMatte: '#3f6f82', cyanMatteTip: '#6aa0b2', magMatte: '#7a4a8a', magMatteTip: '#a47cb4', edge: '#0a1118', stone: '#2c3a4c',
            stoneTop: '#43566c', puddle: '#223a52', puddleRim: '#3f6a86', shine: '#8fb6cc' } },
        weather: [{ kind: 'sparkle', count: 18 }], // 0.7 WB6: weniger Funkeln (art-director)
        tint: 'rgba(60, 130, 180, 0.09)', vignette: 0.55,
      },
    },
    {
      id: 'storm', icon: '🌩️',
      get name() { return G.t('world.storm.name'); },
      get description() { return G.t('world.storm.text'); },
      unlock: { world: 'crystal', bestWave: 10 },
      difficulty: { hp: 1.3, damage: 1 }, waveOffset: 60, scoreFactor: 4, tierOffset: 20,
      enemies: ['sparkImp', 'windSpirit', 'stormHarpy', 'thunderShaman', 'stormGolem', 'thunderCloud'],
      // 0.4 Etappe D: eigene Mini-Bosse und Endboss Sturmfürst Aeryx
      boss: 'aeryx', minibosses: ['cycloneWarden', 'stormSmith'],
      // bossBonus: Zusatzwurf auf eine MIMO-Waffe bei jedem Sieg über den Weltboss (Erstsieg: firstWin), s. itemGen.bossBonusChance()
      rewards: { multiplier: 3, itemLevelBonus: 14, rarityBoost: 0.8, firstBoss: { glueglue: 11000, item: 'legendary' }, bossBonus: { mimoWeapon: 0.05, firstWin: 0.15 } },
      hazards: {
        fromWave: 3, fullWave: 15, // selten am Anfang, am häufigsten ab fullWave; in Boss- und Mini-Boss-Wellen aus
        heavy: { strong: 0.5, elite: 0.5, miniboss: 0.25, boss: 0.1 },
        gust: { windup: 1.2, duration: 1.5, interval: [20, 11], playerShare: 0.4, enemySpeed: 90 },
        strikes: { windup: 1, interval: [10, 5], count: [2, 5], radius: 70, spread: 430, gap: 50, damage: 16, enemyShare: 0.35 },
      },
      theme: {
        background: '#0b101c',
        ground: { paint: 'skyIslands', base: '#343f55', variant: '#3a465e', border: '#f4e9b0', edge: '#56637e', cliff: '#232c40', cliffDark: '#171d2d', sea: '#28345a' },
        decorations: { kinds: ['runePillar', 'stormRock', 'runePillar', 'cloudWisp'], density: 0.07 },
        weather: [{ kind: 'stormCloud', count: 7 }, { kind: 'wind', count: 16 }],
        tint: 'rgba(40, 55, 100, 0.12)', vignette: 0.55,
      },
    },
    {
      id: 'mimo', name: 'MIMO-Dimension', icon: '✦',
      description: 'Jenseits von Raum und Zeit. Alle Gegner, alle Gefahren – und die besten Schätze.',
      // 0.5 Etappe E: erst nach Sturmgipfel Welle 30 (vorher nur Boss, Welle 10). Bestand: Migration 18 → 19 (keepUnlocked)
      unlock: { world: 'storm', bestWave: 30, hint: 'wave' },
      // 0.4 Etappe E: Endgame – deutlich schwerer (hp 1,36 → 2,2, damage 1 → 1,3) und steil ansteigend:
      // growth = Zuwachs je Welle dieser Welt, zusammengesetzt (Welle 10: Leben ×2,8, Schaden ×1,4; Welle 20: ×8,6 / ×2,1)
      // 0.9 P3b (abflachende Ausrüstung): growth 0.12/0.04 → 0.105/0.045 – hohe Wellen weniger zäh (Welle 30 Leben ×0,68,
      // Welle 77 ×0,36), dafür gefährlicher (Schaden Welle 30 ×1,15, Welle 77 ×1,44)
      difficulty: { hp: 2.2, damage: 1.3, growth: { hp: 0.105, damage: 0.045 } }, waveOffset: 72, scoreFactor: 5.2, tierOffset: 24,
      // 0.4 Etappe E: dazu die sechs Gegner vom Sturmgipfel („Alle Gegner“)
      enemies: ['goblin', 'fireImp', 'hellhound', 'harpy', 'fireDemon', 'iceGolem', 'frostWitch', 'necromancer', 'vampire', 'minotaur', 'deathKnight', 'shadowAssassin', 'voidPriest',
        'sparkImp', 'windSpirit', 'stormHarpy', 'thunderShaman', 'stormGolem', 'thunderCloud'],
      boss: 'mimoGuardian', minibosses: ['giantTroll', 'spiderQueen', 'orcWarlord'],
      // 0.6 Etappe S: itemLevelPerWave = Gegenstandsstufe 18 + 4·Welle (Welle 20 → 98, Welle 50 → 218; fehlt das Feld, gilt 1);
      // wavePrize = einmalige Wellen-Prämie ab Bosswelle 20 alle 10 Wellen (Welle × gluegluePerWave Glüglü + Gegenstand der Seltenheit item)
      rewards: { multiplier: 4, itemLevelBonus: 18, itemLevelPerWave: 4, rarityBoost: 1, firstBoss: { glueglue: 15000, item: 'mimo' },
        wavePrize: { from: 20, every: 10, gluegluePerWave: 1500, item: 'mimo' } },
      // 0.7 WO2 (docs/welten-optik-0.7.md Steckbrief 7): ruhige, fast schwarzviolette Kampffläche (≈ 7 %) mit Glasplatten, kühlen Goldlinien und
      // blassen Runenkreisen; Farbenpracht (Cyan, Magenta, Kristalle 50–320°) nur am Rand außerhalb des Spielfelds. Zeichnung: js/world/worldLooks.js
      theme: {
        background: '#030208',
        // glassShare = Anteil Glasplatten, goldSpots/goldRadius = Fugen-Gruppen mit Goldlinie, runes = Runenkreise je 1024-px-Kachel
        ground: { paint: 'voidTiles', base: '#12102a', variant: '#1b1430', border: '#77705a', seam: '#0a0716', glass: '#1c1840', glassFrame: 0.8, nebulaA: '#24124a', nebulaB: '#0f2a40',
          star: '#b8b4e0', gold: '#77705a', rune: '#4a4380', runeAlpha: 0.55, glassShare: 0.08, goldSpots: 3, goldRadius: 130, runes: 2 },
        // margin = so weit zeigt die Kamera über die Spielfeldkante; depth = gemalte Breite; cliffW/stream1/stream2/portalAt in px ab der Kante
        rim: { kind: 'voidRim', margin: 176, depth: 192, cliffW: 14, stream1: 58, stream2: 120, portalAt: 140, portalR: 32,
          lip: '#77705a', cliff: '#221a3a', cliffDark: '#08060f', space: '#04030b', nebulaA: '#2a0f40', nebulaB: '#0c2a3c', star: '#d8d4ff',
          streamA: '#2a8eac', streamB: '#a03a98', stone: '#3a3354', stoneTop: '#4a4268', stoneEdge: '#07050d', gold: '#77705a',
          portal: '#0c0718', portalA: '#7a44b0', portalB: '#4462b8' },
        decorations: { kinds: ['star', 'rainbowCrystal', 'planet'], density: 0.07, look: 'void',
          colors: { glass: '#120e2a', glassTop: '#1c1640', gold: '#77705a', socket: '#1a1530', socketEdge: '#07050d', planetA: '#2c3a6a', planetB: '#4a2a5e', planetC: '#1f4a50' } },
        weather: [{ kind: 'cosmic', count: 40 }], // Sternenstaub (Farben in weather.js)
        tint: 'rgba(40, 70, 170, 0.05)', vignette: 0.55,
      },
    },
  ];

  const byId = {};
  for (const w of worlds) byId[w.id] = w;

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  G.worldData = deepFreeze({ worlds, byId, defaultWorld: 'forest' });
})();
