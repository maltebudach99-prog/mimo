// Waffenboni (0.8 W2, Plan docs/patch-0.8-waffen-plan.md Abschnitte 3, 4 und 8) – reine Daten.
// Logik: js/systems/weaponBonus.js (Würfel, Prüfung beim Laden, Summen), Schaden: player.getDamageMultiplier (Waffenkraft) und
// combat.dealDamage (Gruppe + Boss je Ziel). Jede Waffe trägt genau `count` verschiedene Boni { type, value }.
// Verbessern (+1 … +10) verstärkt die Boni nie (nur die normalen Werte). Typ-IDs nie umbenennen (gespeichert in item.bonuses).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Bonusarten. max: Obergrenze (Prozent), weight: Ziehgewicht, step: kleinster Schritt (1 = ganze Zahl, 0.1 = eine Nachkommastelle),
  // score: Stärke je Punkt für Vergleich/Sortierung/Aufräumen (wie items.js stats.weight), nameKey: Anzeigename (lang/de.js).
  // group: Gruppenbonus („Stark gegen …“, Monstergruppe aus js/data/enemyGroups.js, Symbol = Gruppensymbol), sonst allgemeiner Bonus
  // mit icon (vorhandenes Symbol aus js/data/symbolIcons.js, accent: eigene Farbe statt der Standardfarbe des Symbols).
  // Rüstungsdurchdringung gibt es nicht (Beschluss 9).
  const types = {
    weaponPower: { max: 70, weight: 1, step: 1, score: 3, nameKey: 'bonus.weaponPower', icon: 'bonus-weaponPower' },
    bossDamage: { max: 15, weight: 1, step: 1, score: 1.2, nameKey: 'bonus.bossDamage', icon: 'bonus-boss', accent: '#d6d2ea' }, // Totenkopf mit Krone (eigenes Boss-Zeichen, W3), neutral statt Gold
    critChance: { max: 10, weight: 1, step: 0.1, score: 4, nameKey: 'bonus.critChance', icon: 'up-crit' },
    critDamage: { max: 25, weight: 1, step: 1, score: 1, nameKey: 'bonus.critDamage', icon: 'up-critDamage' },
    attackSpeed: { max: 10, weight: 1, step: 0.1, score: 3.5, nameKey: 'bonus.attackSpeed', icon: 'up-attackSpeed' },
    lifesteal: { max: 5, weight: 1, step: 0.1, score: 4, nameKey: 'bonus.lifesteal', icon: 'up-lifesteal' },
    vsUndead: { group: 'undead', max: 25, weight: 0.5, step: 1, score: 0.8, nameKey: 'bonus.vsGroup' },
    vsShadow: { group: 'shadow', max: 25, weight: 0.5, step: 1, score: 0.8, nameKey: 'bonus.vsGroup' },
    vsBeast: { group: 'beast', max: 25, weight: 0.5, step: 1, score: 0.8, nameKey: 'bonus.vsGroup' },
    vsHumanoid: { group: 'humanoid', max: 25, weight: 0.5, step: 1, score: 0.8, nameKey: 'bonus.vsGroup' },
    vsElemental: { group: 'elemental', max: 25, weight: 0.5, step: 1, score: 0.8, nameKey: 'bonus.vsGroup' },
    vsCosmic: { group: 'cosmic', max: 25, weight: 0.5, step: 1, score: 0.8, nameKey: 'bonus.vsGroup' },
  };
  // Anzeige- und Ziehreihenfolge (fest, damit derselbe Hash immer dieselben Boni ergibt – nie umsortieren)
  const order = ['weaponPower', 'bossDamage', 'critChance', 'critDamage', 'attackSpeed', 'lifesteal',
    'vsUndead', 'vsShadow', 'vsBeast', 'vsHumanoid', 'vsElemental', 'vsCosmic'];

  // Werte-Bänder auf der Waffenkraft-Skala 1 … 70 (Plan Abschnitt 4): share in Prozent, im Band gleichverteilt (ganze Punkte).
  // Andere Boni: dieselbe Bandform auf ihr eigenes Maximum (Wert = Punkt × max / 70, gerundet auf step, mindestens step).
  const scale = 70;
  const bands = [
    { lo: 1, hi: 10, share: 34 },
    { lo: 11, hi: 20, share: 25 },
    { lo: 21, hi: 30, share: 18 },
    { lo: 31, hi: 40, share: 12 },
    { lo: 41, hi: 50, share: 7 },
    { lo: 51, hi: 60, share: 3.3 },
    { lo: 61, hi: 65, share: 0.6 },
    { lo: 66, hi: 70, share: 0.1 },
  ];

  // Feste Startboni der MIMO-Waffen (Beschluss 14, Antwort 1 vom 26.12.2026): gelten bei neuem Fund, in der Migration und wenn
  // `bonuses` fehlt oder kaputt ist. Danach gelten die Boni aus dem Spielstand (mit Hämmern gewandelt, W3). Der MIMO-Bonus
  // (passiver Effekt) steht in items.js und wird nie verändert. Schlüssel = uniqueId der Waffe.
  const uniqueStart = {
    cosmicStaff: [['weaponPower', 45], ['vsCosmic', 20], ['bossDamage', 10], ['critChance', 6], ['attackSpeed', 6], ['critDamage', 15]],
    bigBangHammer: [['weaponPower', 45], ['critDamage', 20], ['critChance', 7], ['bossDamage', 10], ['vsElemental', 18], ['lifesteal', 3]],
    rainbowString: [['weaponPower', 45], ['attackSpeed', 8], ['critChance', 6], ['vsBeast', 18], ['bossDamage', 10], ['critDamage', 15]],
    silentLegion: [['weaponPower', 45], ['vsUndead', 20], ['vsShadow', 18], ['bossDamage', 10], ['critChance', 5], ['lifesteal', 3]],
    primalHorn: [['weaponPower', 45], ['vsBeast', 20], ['attackSpeed', 7], ['critChance', 6], ['critDamage', 15], ['bossDamage', 10]],
    moonBell: [['weaponPower', 45], ['vsShadow', 18], ['attackSpeed', 7], ['critChance', 6], ['bossDamage', 10], ['lifesteal', 3]],
    dawnWatch: [['weaponPower', 45], ['vsUndead', 20], ['bossDamage', 10], ['critChance', 6], ['attackSpeed', 6], ['critDamage', 15]],
  };

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  for (const id of Object.keys(types)) types[id].id = id;

  G.weaponBonusData = deepFreeze({
    count: 6,
    types, order, scale, bands, uniqueStart,
    // Migration 22 → 23 (Antwort 3 vom 26.12.2026): vorhandene legendäre Waffen bekommen einmalig mindestens so viel Waffenkraft.
    // Gilt nicht für neue Funde.
    migration: { legendaryMinWeaponPower: 15 },
    // „Aufräumen“ markiert Waffen ab dieser Waffenkraft nie automatisch (W2 Punkt D)
    cleanupKeepWeaponPower: 40,
    // Schaden gegen Bosse gilt für diese Gegnerkategorien (Welt- und Turm-Bosse; Mini-Bosse nicht)
    bossCategories: ['boss'],
  });
})();
