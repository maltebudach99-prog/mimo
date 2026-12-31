// Items: Seltenheiten, Werte, Grundgegenstände, MIMO-Unikate, Dropchancen (reine Daten).
// Logik: js/systems/itemGenerator.js, js/systems/inventory.js
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Seltenheiten (Reihenfolge = Rang). MIMO ist die stärkste Stufe.
  const rarities = {
    normal: { id: 'normal', name: 'Normal', rank: 0, color: '#c9d1d9', statMult: 1.0, extraStats: [0, 1], sellBase: 4 },
    epic: { id: 'epic', name: 'Episch', rank: 1, color: '#b072ff', statMult: 1.4, extraStats: [2, 2], sellBase: 15 },
    legendary: { id: 'legendary', name: 'Legendär', rank: 2, color: '#ffb020', statMult: 1.9, extraStats: [3, 3], sellBase: 60, protected: true },
    mimo: { id: 'mimo', name: 'MIMO', rank: 3, color: '#7ff5e4', statMult: 2.8, extraStats: [0, 0], sellBase: 300, protected: true },
  };
  const rarityOrder = ['normal', 'epic', 'legendary', 'mimo'];

  // Werte. percent: Anzeige mit "%", base: Wert bei Gegenstandsstufe 1 (Normal),
  // max: Obergrenze pro Item, weight: Stärke pro Punkt (für Vergleich/Sortierung),
  // classes: nur für diese Klassen auswürfeln.
  const stats = {
    damage: { name: 'Schaden', percent: true, base: 4, max: 60, weight: 3 },
    magicDamage: { name: 'Magieschaden', percent: true, base: 5, max: 75, weight: 3, classes: ['mage', 'necromancer', 'foxspirit'] },
    attackSpeed: { name: 'Angriffsgeschwindigkeit', percent: true, base: 3, max: 35, weight: 3.5 },
    moveSpeed: { name: 'Bewegungsgeschwindigkeit', percent: true, base: 3, max: 25, weight: 2 },
    hp: { name: 'Lebenspunkte', percent: false, base: 12, max: 600, weight: 0.5 },
    armor: { name: 'Rüstung', percent: false, base: 2, max: 60, weight: 2 },
    critChance: { name: 'Krit-Chance', percent: true, base: 2, max: 20, weight: 4 },
    critDamage: { name: 'Krit-Schaden', percent: true, base: 8, max: 120, weight: 1 },
    mana: { name: 'Mana', percent: false, base: 10, max: 300, weight: 0.4, classes: ['mage', 'necromancer', 'foxspirit'] },
  };
  const statOrder = ['damage', 'magicDamage', 'attackSpeed', 'moveSpeed', 'hp', 'armor', 'critChance', 'critDamage', 'mana'];

  // Ausrüstungsplätze (Ring passt in Ring 1 und Ring 2). symbol: gezeichnetes Symbol (js/data/icons.js) als Silhouette leerer Plätze
  const slots = {
    weapon: { name: 'Waffe', symbol: 'sword', accepts: 'weapon' },
    helmet: { name: 'Helm', symbol: 'helm', accepts: 'helmet' },
    armor: { name: 'Rüstung', symbol: 'plate', accepts: 'armor' },
    boots: { name: 'Schuhe', symbol: 'boots', accepts: 'boots' },
    amulet: { name: 'Amulett', symbol: 'amulet', accepts: 'amulet' },
    ring1: { name: 'Ring 1', symbol: 'ring', accepts: 'ring' },
    ring2: { name: 'Ring 2', symbol: 'ring', accepts: 'ring' },
  };
  const slotOrder = ['weapon', 'helmet', 'armor', 'boots', 'amulet', 'ring1', 'ring2'];
  const typeNames = { weapon: 'Waffe', helmet: 'Helm', armor: 'Rüstung', boots: 'Schuhe', amulet: 'Amulett', ring: 'Ring' };
  const typeOrder = ['weapon', 'helmet', 'armor', 'boots', 'amulet', 'ring'];

  // Grundgegenstände. gender: m/f/n/p (für die Adjektivendung im Namen), main: Hauptwert,
  // classId: Waffe nur für diese Klasse. droppable: false = nie zufällig erzeugt (noch nicht spielbare Klasse).
  // Symbol: gezeichnet in js/data/icons.js unter derselben ID (seit 0.5 keine Emojis mehr).
  // formerNames: frühere Anzeigenamen (beim Laden ersetzt)
  const bases = {
    // Waffen
    sword: { type: 'weapon', name: 'Schwert', gender: 'n', main: 'damage', classId: 'warrior' },
    axe: { type: 'weapon', name: 'Axt', gender: 'f', main: 'damage', classId: 'warrior' },
    greatsword: { type: 'weapon', name: 'Zweihänder', gender: 'm', main: 'critDamage', classId: 'warrior' },
    mace: { type: 'weapon', name: 'Streitkolben', gender: 'm', main: 'damage', classId: 'warrior' },
    bow: { type: 'weapon', name: 'Bogen', gender: 'm', main: 'damage', classId: 'ranger' },
    longbow: { type: 'weapon', name: 'Langbogen', gender: 'm', main: 'critChance', classId: 'ranger' },
    crossbow: { type: 'weapon', name: 'Armbrust', gender: 'f', main: 'attackSpeed', classId: 'ranger' },
    staff: { type: 'weapon', name: 'Stab', gender: 'm', main: 'magicDamage', classId: 'mage' },
    wand: { type: 'weapon', name: 'Zauberstab', gender: 'm', main: 'magicDamage', classId: 'mage' },
    orb: { type: 'weapon', name: 'Kristallkugel', gender: 'f', main: 'mana', classId: 'mage' },
    tome: { type: 'weapon', name: 'Zauberbuch', gender: 'n', main: 'magicDamage', classId: 'mage' },
    shadowBlade: { type: 'weapon', name: 'Schattenklinge', gender: 'f', main: 'magicDamage', classId: 'necromancer' },
    boneStaff: { type: 'weapon', name: 'Knochenstab', gender: 'm', main: 'magicDamage', classId: 'necromancer' },
    skull: { type: 'weapon', name: 'Schädel', gender: 'm', main: 'mana', classId: 'necromancer' },
    whip: { type: 'weapon', name: 'Peitsche', gender: 'f', main: 'damage', classId: 'beastmaster' },
    spear: { type: 'weapon', name: 'Speer', gender: 'm', main: 'critChance', classId: 'beastmaster' },
    horn: { type: 'weapon', name: 'Horn', gender: 'n', main: 'attackSpeed', classId: 'beastmaster' },
    // Geistfüchsin (Klasse foxspirit, spielbar seit 0.5 Etappe C; Zeichnung: equipmentLook.js drawFoxWeapon)
    spiritFan: { type: 'weapon', get name() { return G.t('item.base.spiritFan'); }, gender: 'm', main: 'damage', classId: 'foxspirit' },
    bellStaff: { type: 'weapon', get name() { return G.t('item.base.bellStaff'); }, gender: 'm', main: 'magicDamage', classId: 'foxspirit' },
    foxMask: { type: 'weapon', get name() { return G.t('item.base.foxMask'); }, gender: 'f', main: 'mana', classId: 'foxspirit' },
    // Paladin (0.9; Zeichnung: paladinLook.js)
    // swing: Angriffsbewegung (paladinLook.js), sound: Klang des Grundangriffs (effects.js/music.js). attackShape (0.9 P2b): eigene Trefferfläche
    // statt der Klassenwerte (range px, arcDegrees °); Talente und Boni rechnen darauf weiter (player.getBasicAttack). Gilt auch für Turmwaffen dieser Grundart.
    sunhammer: { type: 'weapon', get name() { return G.t('item.base.sunhammer'); }, gender: 'm', main: 'damage', classId: 'paladin', swing: 'hammer', sound: 'attack_paladin' },
    lightflail: { type: 'weapon', get name() { return G.t('item.base.lightflail'); }, gender: 'm', main: 'attackSpeed', classId: 'paladin', swing: 'flail', sound: 'attack_paladin_flail' },
    winglance: { type: 'weapon', get name() { return G.t('item.base.winglance'); }, gender: 'f', main: 'critChance', classId: 'paladin', swing: 'thrust', sound: 'attack_paladin_lance',
      attackShape: { range: 125, arcDegrees: 50, get note() { return G.t('item.shape.winglance'); } } },
    // Helme
    helm: { type: 'helmet', name: 'Helm', gender: 'm', main: 'hp' },
    hood: { type: 'helmet', name: 'Kapuze', gender: 'f', main: 'critChance' },
    circlet: { type: 'helmet', name: 'Stirnreif', gender: 'm', main: 'mana' },
    // Rüstungen
    plate: { type: 'armor', name: 'Brustpanzer', gender: 'm', main: 'armor' },
    robe: { type: 'armor', name: 'Robe', gender: 'f', main: 'hp' },
    leather: { type: 'armor', name: 'Lederwams', gender: 'n', main: 'moveSpeed' },
    // Schuhe
    boots: { type: 'boots', name: 'Stiefel', gender: 'p', main: 'moveSpeed' },
    sandals: { type: 'boots', get name() { return G.t('item.base.sandals'); }, formerNames: ['Sandalen'], gender: 'p', main: 'attackSpeed' },
    // Amulette
    amulet: { type: 'amulet', name: 'Amulett', gender: 'n', main: 'critDamage' },
    talisman: { type: 'amulet', name: 'Talisman', gender: 'm', main: 'damage' },
    // Ringe
    ring: { type: 'ring', name: 'Ring', gender: 'm', main: 'critChance' },
    signet: { type: 'ring', name: 'Siegelring', gender: 'm', main: 'attackSpeed' },
  };

  // Namensteile: Adjektiv nach Hauptwert, Zusatz nach Nebenwert (Episch/Legendär)
  const nameParts = {
    adjective: {
      damage: 'Wuchtig', magicDamage: 'Arkan', attackSpeed: 'Flink', moveSpeed: 'Wendig', hp: 'Robust',
      armor: 'Gehärtet', critChance: 'Präzis', critDamage: 'Grausam', mana: 'Mystisch',
    },
    endings: { m: 'er', f: 'e', n: 'es', p: 'e' },
    suffix: {
      damage: 'der Zerstörung', magicDamage: 'der Magie', attackSpeed: 'der Eile', moveSpeed: 'des Windes', hp: 'des Lebens',
      armor: 'der Festung', critChance: 'des Falken', critDamage: 'des Henkers', mana: 'der Weisheit',
    },
  };

  // Besondere passive Effekte der MIMO-Unikate (Logik in Player/Combat/Abilities)
  const passives = {
    starfall: { name: 'Sternenregen', text: '15 % Chance bei Treffern: Ein Stern schlägt ein und verursacht 100 % Schaden im Umkreis.', chance: 0.15, damage: 1.0, radius: 70 },
    bigBang: { name: 'Urknall', text: 'Kritische Treffer lösen mit 25 % Chance eine kosmische Explosion aus (60 % Schaden, großer Radius).', chance: 0.25, damage: 0.6, radius: 95 },
    prism: { name: 'Prisma', text: 'Jeder besiegte Gegner heilt 2 % Leben und gibt 5 Mana zurück.', heal: 0.02, mana: 5 },
    cosmicShield: { name: 'Kosmischer Schild', text: 'Alle 10 Sekunden wird ein Treffer vollständig abgewehrt.', cooldown: 10 },
    lastStand: { name: 'Letzter Widerstand', text: 'Ein tödlicher Treffer lässt dich mit 1 Leben überleben und macht dich 2 s unverwundbar (alle 90 s).', cooldown: 90, invuln: 2 },
    phase: { name: 'Nebelgang', text: '+15 % Bewegungsgeschwindigkeit und 12 % Chance, Angriffen komplett auszuweichen.', moveSpeed: 0.15, dodge: 0.12 },
    cooldownSurge: { name: 'Sternenfokus', text: 'Abklingzeiten aller Fähigkeiten −20 %.', cooldownMult: 0.8 },
    infinity: { name: 'Unendlichkeit', text: 'Manakosten −30 % und du regenerierst 1 % Leben pro Sekunde.', manaCostMult: 0.7, regen: 0.01 },
    // Turm-Unikate (T5 Teil 2): vorhandene Effekte mit eigenem Namen und eigenen Werten (effect = Effekt, dessen Logik gilt).
    // Trägt man zwei Teile mit demselben Effekt, gilt das Teil der höheren Seltenheit (inventory.totals).
    ashRebirth: { effect: 'lastStand', get name() { return G.t('item.passive.ashRebirth.name'); }, get text() { return G.t('item.passive.ashRebirth.text'); }, cooldown: 120, invuln: 1.5 },
    tideSpring: { effect: 'infinity', get name() { return G.t('item.passive.tideSpring.name'); }, get text() { return G.t('item.passive.tideSpring.text'); }, manaCostMult: 0.8, regen: 0.006 },
    stoneSkin: { effect: 'cosmicShield', get name() { return G.t('item.passive.stoneSkin.name'); }, get text() { return G.t('item.passive.stoneSkin.text'); }, cooldown: 13 },
    thunderStrike: { effect: 'starfall', get name() { return G.t('item.passive.thunderStrike.name'); }, get text() { return G.t('item.passive.thunderStrike.text'); }, chance: 0.12, damage: 0.8, radius: 65 },
    nightBite: { effect: 'bigBang', get name() { return G.t('item.passive.nightBite.name'); }, get text() { return G.t('item.passive.nightBite.text'); }, chance: 0.2, damage: 0.5, radius: 85 },
    clearFrost: { effect: 'cooldownSurge', get name() { return G.t('item.passive.clearFrost.name'); }, get text() { return G.t('item.passive.clearFrost.text'); }, cooldownMult: 0.85 },
    sporeHarvest: { effect: 'prism', get name() { return G.t('item.passive.sporeHarvest.name'); }, get text() { return G.t('item.passive.sporeHarvest.text'); }, heal: 0.015, mana: 4 },
    featherStep: { effect: 'phase', get name() { return G.t('item.passive.featherStep.name'); }, get text() { return G.t('item.passive.featherStep.text'); }, moveSpeed: 0.1, dodge: 0.08 },
    clockwork: { effect: 'cooldownSurge', get name() { return G.t('item.passive.clockwork.name'); }, get text() { return G.t('item.passive.clockwork.text'); }, cooldownMult: 0.88 },
    // Neuer Effekt (nur Chaoskrone): Treffer öffnen höchstens alle cooldown s einen Riss am Ziel – damage × Trefferschaden im Umkreis radius
    chaosRift: { get name() { return G.t('item.passive.chaosRift.name'); }, get text() { return G.t('item.passive.chaosRift.text'); }, cooldown: 4, damage: 2.0, radius: 110 },
  };

  // MIMO-Unikate: feste Namen, feste Werte (werden mit Gegenstandsstufe und MIMO-Faktor skaliert)
  const uniques = {
    cosmicStaff: { base: 'staff', name: 'Stab des Kosmos', stats: { magicDamage: 1.4, mana: 1, critChance: 1, attackSpeed: 1 }, passive: 'starfall', flavor: 'In seiner Spitze kreisen ferne Galaxien.' },
    bigBangHammer: { base: 'mace', name: 'Urknall-Hammer', stats: { damage: 1.4, hp: 1, critDamage: 1, armor: 1 }, passive: 'bigBang', flavor: 'Jeder Schlag hallt bis ans Ende der Zeit.' },
    rainbowString: { base: 'bow', name: 'Regenbogen-Sehne', stats: { damage: 1.3, attackSpeed: 1, critChance: 1, moveSpeed: 1 }, passive: 'starfall', flavor: 'Ihre Pfeile ziehen bunte Schweife hinter sich her.' },
    crownOfStars: { base: 'circlet', name: 'Krone der tausend Sterne', stats: { hp: 1, critChance: 1, damage: 1, armor: 1 }, passive: 'cooldownSurge', flavor: 'Wer sie trägt, hört das Flüstern der Sterne.' },
    galaxyPlate: { base: 'plate', name: 'Galaxienpanzer', stats: { armor: 1.4, hp: 1.2, damage: 1, critDamage: 1 }, passive: 'lastStand', flavor: 'Geschmiedet aus dem Herzen eines sterbenden Sterns.' },
    nebulaWalkers: { base: 'boots', name: 'Nebelschreiter', stats: { moveSpeed: 1.2, attackSpeed: 1, hp: 1, critChance: 1 }, passive: 'phase', flavor: 'Sie hinterlassen keine Spuren – nur Sternenstaub.' },
    eternalPrism: { base: 'amulet', name: 'Prisma des Ewigen', stats: { critDamage: 1.3, damage: 1, hp: 1, attackSpeed: 1 }, passive: 'prism', flavor: 'Bricht das Licht in alle Farben des Lebens.' },
    heartOfBigBang: { base: 'talisman', name: 'Herz des Urknalls', stats: { damage: 1.3, critChance: 1, critDamage: 1, moveSpeed: 1 }, passive: 'bigBang', flavor: 'Es schlägt im Takt des ersten Augenblicks.' },
    cosmicBand: { base: 'ring', name: 'Kosmischer Reif', stats: { critChance: 1.2, armor: 1, hp: 1, damage: 1 }, passive: 'cosmicShield', flavor: 'Ein Ring aus gefrorenem Sternenlicht.' },
    silentLegion: { base: 'skull', name: 'Schädel der stillen Legion', stats: { magicDamage: 1.4, mana: 1, critChance: 1, hp: 1 }, passive: 'infinity', flavor: 'Tausend Stimmen flüstern darin – und keine verrät dich.' },
    primalHorn: { base: 'horn', name: 'Horn der Urwildnis', stats: { damage: 1.3, attackSpeed: 1, critChance: 1, hp: 1 }, passive: 'bigBang', flavor: 'Wer es hört, vergisst, dass er je gezähmt war.' },
    // Geistfüchsin (0.5): nötig, sonst hätte der MIMO-Waffenwurf (Boss-Zusatzwurf, Crafting) für sie keine Waffe
    moonBell: { base: 'bellStaff', name: 'Glöckchen des Mondschweifs', stats: { magicDamage: 1.4, mana: 1, critChance: 1, attackSpeed: 1 }, passive: 'prism', flavor: 'Sein Klang ruft Fuchsfeuer aus dem Mondlicht.' },
    // Paladin (0.9)
    dawnWatch: { base: 'sunhammer', get name() { return G.t('item.unique.dawnWatch.name'); }, stats: { damage: 1.3, hp: 1, armor: 1, critDamage: 1 }, passive: 'cosmicShield', get flavor() { return G.t('item.unique.dawnWatch.flavor'); } },
    infinityRing: { base: 'signet', name: 'Ring der Unendlichkeit', stats: { attackSpeed: 1.2, critDamage: 1, damage: 1, hp: 1 }, passive: 'infinity', flavor: 'Er hat weder Anfang noch Ende.' },
    // Turm-Unikate (T5 Teil 2): rarity (fehlt = 'mimo'), tower = Bereich; exclusive = nur als Erstsieg-Teil des Bereichs (nie Zufallswurf,
    // nie Crafting). Legendäre Unikate skalieren mit dem Legendär-Faktor. IDs nie umbenennen (gespeichert als uniqueId).
    basaltWing: { base: 'plate', rarity: 'legendary', tower: 'glut', exclusive: true, get name() { return G.t('item.unique.basaltWing.name'); }, stats: { armor: 1.3, hp: 1.1, damage: 1, critDamage: 1 }, passive: 'ashRebirth', get flavor() { return G.t('item.unique.basaltWing.flavor'); } },
    tideScale: { base: 'robe', rarity: 'legendary', tower: 'flut', exclusive: true, get name() { return G.t('item.unique.tideScale.name'); }, stats: { hp: 1.3, armor: 1, attackSpeed: 1, moveSpeed: 1 }, passive: 'tideSpring', get flavor() { return G.t('item.unique.tideScale.flavor'); } },
    stoneHeart: { base: 'amulet', rarity: 'legendary', tower: 'wurzel', exclusive: true, get name() { return G.t('item.unique.stoneHeart.name'); }, stats: { critDamage: 1.2, armor: 1.1, hp: 1, damage: 1 }, passive: 'stoneSkin', get flavor() { return G.t('item.unique.stoneHeart.flavor'); } },
    thunderHammer: { base: 'signet', rarity: 'legendary', tower: 'donner', exclusive: true, get name() { return G.t('item.unique.thunderHammer.name'); }, stats: { attackSpeed: 1.2, damage: 1, critChance: 1, critDamage: 1 }, passive: 'thunderStrike', get flavor() { return G.t('item.unique.thunderHammer.flavor'); } },
    nightFang: { base: 'talisman', rarity: 'legendary', tower: 'nacht', exclusive: true, get name() { return G.t('item.unique.nightFang.name'); }, stats: { damage: 1.2, critChance: 1.1, critDamage: 1, moveSpeed: 1 }, passive: 'nightBite', get flavor() { return G.t('item.unique.nightFang.flavor'); } },
    rimeCrown: { base: 'circlet', rarity: 'legendary', tower: 'frost', exclusive: true, get name() { return G.t('item.unique.rimeCrown.name'); }, stats: { hp: 1.2, armor: 1, critChance: 1, attackSpeed: 1 }, passive: 'clearFrost', get flavor() { return G.t('item.unique.rimeCrown.flavor'); } },
    moldCap: { base: 'hood', rarity: 'legendary', tower: 'sporen', exclusive: true, get name() { return G.t('item.unique.moldCap.name'); }, stats: { critChance: 1.2, hp: 1, damage: 1, moveSpeed: 1 }, passive: 'sporeHarvest', get flavor() { return G.t('item.unique.moldCap.flavor'); } },
    seraphFeather: { base: 'sandals', rarity: 'legendary', tower: 'sonne', exclusive: true, get name() { return G.t('item.unique.seraphFeather.name'); }, stats: { attackSpeed: 1.2, moveSpeed: 1.1, hp: 1, critChance: 1 }, passive: 'featherStep', get flavor() { return G.t('item.unique.seraphFeather.flavor'); } },
    gearHeart: { base: 'ring', rarity: 'legendary', tower: 'zahnrad', exclusive: true, get name() { return G.t('item.unique.gearHeart.name'); }, stats: { critChance: 1.2, attackSpeed: 1, armor: 1, damage: 1 }, passive: 'clockwork', get flavor() { return G.t('item.unique.gearHeart.flavor'); } },
    chaosCrown: { base: 'circlet', rarity: 'mimo', tower: 'risse', exclusive: true, get name() { return G.t('item.unique.chaosCrown.name'); }, stats: { damage: 1.3, critChance: 1, critDamage: 1, hp: 1 }, passive: 'chaosRift', get flavor() { return G.t('item.unique.chaosCrown.flavor'); } },
  };

  // Dropchancen nach Gegnerkategorie (kann pro Gegner mit rewards.itemChance überschrieben werden).
  // rarityWeights: relative Gewichte. MIMO ist extrem selten.
  // Patch 0.3.1: Legendär ca. ×0,35 (Rest an Episch) – Ziel ca. 1 legendäres Item pro 10 Wellen.
  const drops = {
    byCategory: {
      normal: { chance: 0.05, count: 1, rarityWeights: { normal: 7800, epic: 2030, legendary: 70, mimo: 5 } },
      fast: { chance: 0.05, count: 1, rarityWeights: { normal: 7800, epic: 2030, legendary: 70, mimo: 5 } },
      ranged: { chance: 0.07, count: 1, rarityWeights: { normal: 7600, epic: 2205, legendary: 85, mimo: 10 } },
      strong: { chance: 0.12, count: 1, rarityWeights: { normal: 7000, epic: 2720, legendary: 120, mimo: 15 } },
      magic: { chance: 0.1, count: 1, rarityWeights: { normal: 7000, epic: 2720, legendary: 120, mimo: 15 } },
      elite: { chance: 0.6, count: 1, rarityWeights: { normal: 4000, epic: 5200, legendary: 400, mimo: 30 } },
      miniboss: { chance: 1, count: 2, rarityWeights: { normal: 1500, epic: 7400, legendary: 1000, mimo: 100 } },
      boss: { chance: 1, count: 3, rarityWeights: { normal: 0, epic: 8000, legendary: 1800, mimo: 200 } },
    },
    // Welt-/Begleiter-Bonus auf die Seltenheit: Gewicht × (1 + Bonus × Faktor). Patch 0.3.1: Legendär 1,5 → 1.
    rarityBoost: { epic: 1, legendary: 1, mimo: 2 },
    groundLifetime: 90, // Sekunden für Normal/Episch am Boden (Legendär/MIMO verschwinden nie)
  };

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  // Aussehen der Beute am Boden (0.7 F2, js/entities/itemVisuals.js). Normal ohne Lichtsäule.
  // MIMO am Boden türkis-weiß (Beschluss 23.12.2026; Symbole, Inventar, Kisten und Texte folgen in M2).
  // Abgrenzung zu Eis, Schilden und Magier-Zaubern über die Form: Säule + Doppelring + kreisende Splitter mit dunkler Kontur.
  // Legendär: Säule + Strahlenkranz. Gold nur Legendär, Violett nur Episch, nie Rot/Orange.
  const dropLook = {
    pillars: {
      // edge: dunkler Saum an den Seiten (auf hellem Boden wie dem Eisreich sichtbar), 0.7 nach F2
      epic: { w: 12, h: 90, color: '#b072ff', core: 0.22, alpha: 0.42, edge: 'rgba(40, 10, 80, 0.55)' },
      legendary: { w: 28, h: 150, color: '#ffb020', core: 0.32, alpha: 0.5, edge: 'rgba(70, 40, 0, 0.5)' },
      mimo: { w: 30, h: 170, color: '#7ff5e4', core: 0.5, alpha: 0.65, edge: 'rgba(3, 40, 44, 0.5)' },
    },
    // weicher Bodenschein unter MIMO-Beute: in dunklen Welten nicht blass und grau
    mimoGlow: { r: 42, color: '#7ff5e4', alpha: 0.55, core: '#ffffff', coreAlpha: 0.75 },
    pillarCore: '#ffffff', // heller Kern in der Säulenmitte
    mimoMaterial: '#5fe3d6', // Füllung der MIMO-Materialien am Boden
    legendary: { rays: '#ffd23f', rayEdge: 'rgba(40, 24, 0, 0.7)', name: '#ffb020' },
    mimo: {
      tones: ['#7ff5e4', '#bffbf2', '#ffffff', '#dffffb', '#9ff0ff', '#e8fffc'], // ruhiger Wechsel Türkis ↔ Weiß
      splinterEdge: 'rgba(3, 30, 34, 0.85)',
      ringEdge: 'rgba(3, 30, 34, 0.55)', // dunkle Unterlage der Ringe (heller Boden)
      name: '#e8fffc',
      nameGlow: 'rgba(127, 245, 228, 0.9)', // türkiser Schein hinter dem Namen
      frame: 'mimoDrop', // Rahmen des Symbols am Boden (G.iconData.frames)
    },
    nameEdge: 'rgba(0, 0, 0, 0.85)',
    nameGap: 15, // Abstand gestapelter Namen dicht liegender Beute
  };

  for (const id of Object.keys(bases)) bases[id].id = id;
  for (const id of Object.keys(uniques)) uniques[id].id = id;

  G.itemData = deepFreeze({
    rarities, rarityOrder, stats, statOrder, slots, slotOrder, typeNames, typeOrder,
    bases, nameParts, passives, uniques, drops, dropLook,
    capacity: 300,
    levelScaling: 0.045, // +4,5 % Werte pro Gegenstandsstufe (Patch 0.1: vorher 6 %)
    sellLevelScaling: 0.1,
  });
})();
