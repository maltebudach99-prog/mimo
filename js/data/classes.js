// Spielbare Klassen (reine Daten). Logik: js/entities/player.js, js/systems/combat.js
// Aussehen: js/entities/classVisuals.js
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // colors.cosmic (optional): Farben der MIMO-Ausrüstung, sonst aus body/outline abgeleitet (js/entities/equipmentLook.js).
  // light/dark = Verlauf der Rüstung, cloth = Stoff und Schuhe, cape = Umhang, plate = Schulterplatten und Helm
  G.classes = Object.freeze({
    mage: Object.freeze({
      id: 'mage',
      portrait: 'assets/portraets/mage.jpg',
      name: 'Magier',
      description: 'Mächtige Zauber aus der Ferne. Explodierende Geschosse treffen Gruppen – aber wenig Verteidigung und das Mana ist begrenzt.',
      traits: Object.freeze(['Magieschaden', 'Explosion trifft Gruppen', 'Jeder Zauber kostet Mana']),
      stats: Object.freeze({
        maxHp: 80,
        armor: 2,
        speed: 220,
        maxMana: 100,
        manaRegen: 14,       // pro Sekunde
        critChance: 0.05,
        critMultiplier: 1.5,
      }),
      attack: Object.freeze({
        type: 'projectile',
        damageType: 'magic',
        damage: 30,
        cooldown: 0.5,       // Sekunden zwischen Angriffen
        manaCost: 15,
        animTime: 0.25,
        projectile: Object.freeze({ kind: 'magicBolt', speed: 560, radius: 9, range: 700, splashRadius: 55 }),
      }),
      colors: Object.freeze({ body: '#127477', trim: '#e0b04a', accent: '#7ff5e4', outline: '#03191d' }),
    }),

    warrior: Object.freeze({
      id: 'warrior',
      portrait: 'assets/portraets/warrior.jpg',
      name: 'Krieger',
      description: 'Hält viel aus. Weite Schwerthiebe in Zielrichtung treffen alle Gegner im Bogen vor ihm.',
      traits: Object.freeze(['Nahkampf', 'Trifft mehrere Gegner gleichzeitig', 'Hohe Rüstung']),
      stats: Object.freeze({
        maxHp: 200,
        armor: 12,
        speed: 190,
        maxMana: 0,
        manaRegen: 0,
        critChance: 0.1,
        critMultiplier: 1.5,
      }),
      attack: Object.freeze({
        type: 'melee',
        damageType: 'physical',
        damage: 34,
        cooldown: 0.65,
        manaCost: 0,
        animTime: 0.22,
        range: 100,          // Reichweite ab Körpermitte
        arcDegrees: 130,     // Breite des Schlagbogens
      }),
      colors: Object.freeze({ body: '#7d8894', trim: '#dfe5ea', accent: '#b8322a', outline: '#2c3238', cosmic: Object.freeze({ cape: '#7a1f1a' }) }),
    }),

    ranger: Object.freeze({
      id: 'ranger',
      portrait: 'assets/portraets/ranger.jpg',
      name: 'Waldläufer',
      description: 'Schnell und präzise. Schießt Pfeile in rascher Folge mit hoher Chance auf kritische Treffer.',
      traits: Object.freeze(['Fernkampf', 'Sehr hohe Angriffsgeschwindigkeit', 'Hohe Krit-Chance (35 %)']),
      stats: Object.freeze({
        maxHp: 110,
        armor: 5,
        speed: 280,
        maxMana: 0,
        manaRegen: 0,
        critChance: 0.35,
        critMultiplier: 1.6, // 0.6 S Teil 2b: 2.2 → 1.6 (stapelte sich mit Krit-Schaden der Ausrüstung zu ×4,3)
      }),
      attack: Object.freeze({
        type: 'projectile',
        damageType: 'physical',
        damage: 9, // 0.6 S Teil 2b: 10 → 9 (Messung docs/balance-befund-0.6.md „Ergebnis S Teil 2b“)
        cooldown: 0.2,
        manaCost: 0,
        animTime: 0.15,
        projectile: Object.freeze({ kind: 'arrow', speed: 950, radius: 4, range: 850, splashRadius: 0 }),
      }),
      colors: Object.freeze({ body: '#3c8a47', trim: '#a7d98c', accent: '#8b5a2b', outline: '#173a1d' }),
    }),

    necromancer: Object.freeze({
      id: 'necromancer',
      portrait: 'assets/portraets/necromancer.jpg',
      name: 'Nekromant',
      description: 'Ein düsterer Schattenbeschwörer. Besiegte Gegner hinterlassen Seelen, die er als Schattendiener für sich kämpfen lässt.',
      traits: Object.freeze(['Erweckt Seelen als Schattendiener', 'Magieschaden, schnelle Schattenklingen', 'Wenig Rüstung, nutzt Mana']),
      stats: Object.freeze({
        maxHp: 100,
        armor: 4,
        speed: 230,
        maxMana: 110,
        manaRegen: 12,
        critChance: 0.08,
        critMultiplier: 1.6,
      }),
      attack: Object.freeze({
        type: 'projectile',
        damageType: 'magic',
        damage: 18,
        cooldown: 0.4,
        manaCost: 6,
        animTime: 0.2,
        projectile: Object.freeze({ kind: 'shadowBlade', speed: 700, radius: 6, range: 450, splashRadius: 0 }),
      }),
      // Schattenernte: besiegte Gegner hinterlassen Seelen (js/systems/summons.js)
      summons: Object.freeze({ souls: true }),
      colors: Object.freeze({ body: '#14101f', trim: '#5b2a9e', accent: '#8f6bff', outline: '#05030a', glow: '#6fd3ff', cosmic: Object.freeze({ light: '#5a2a9a', dark: '#140726', cloth: '#1a0a33', cape: '#140726', plate: '#2a1050' }) }),
    }),

    beastmaster: Object.freeze({
      id: 'beastmaster',
      portrait: 'assets/portraets/beastmaster.jpg',
      name: 'Bestienzähmer',
      description: 'Kämpft Seite an Seite mit seinem treuen Gefährten, einem Wolf, den er befehligt und stärkt. Seine Peitsche trifft auf Abstand.',
      traits: Object.freeze(['Treuer Wolf kämpft immer mit', 'Peitsche mit langer Reichweite', 'Robust, ohne Mana']),
      stats: Object.freeze({
        maxHp: 150,
        armor: 8,
        speed: 240,
        maxMana: 0,
        manaRegen: 0,
        critChance: 0.12,
        critMultiplier: 1.6,
      }),
      attack: Object.freeze({
        type: 'melee',
        damageType: 'physical',
        damage: 26,
        cooldown: 0.6,
        manaCost: 0,
        animTime: 0.24,
        range: 125,          // lange Peitsche
        arcDegrees: 60,      // schmaler Hieb
      }),
      // Klassenbestie: immer an seiner Seite (js/systems/summons.js, Werte in js/data/summons.js)
      summons: Object.freeze({ beast: 'beastWolf' }),
      colors: Object.freeze({ body: '#6b4a2e', trim: '#d9b38c', accent: '#4f7a3a', outline: '#2a1a0e', glow: '#ffb36b' }),
    }),

    // Klasse 6 (0.5): interne ID foxspirit – nie ändern. Entwurf: docs/klassen/neunschweif.md, Figur: artStyle.fox
    foxspirit: Object.freeze({
      id: 'foxspirit',
      portrait: 'assets/portraets/foxspirit.jpg',
      spellLights: true, // Zauberlichter am Boden auch außerhalb dunkler Welten (0.5 C Teil 3; andere Klassen 0.6, js/systems/groundLight.js)
      // Texte aus js/data/lang/de.js (Schlüssel class.foxspirit.*); Getter, damit ein späterer Sprachwechsel greift
      get name() { return G.t('class.foxspirit.name'); },
      get description() { return G.t('class.foxspirit.text'); },
      get traits() { return [G.t('class.foxspirit.trait1'), G.t('class.foxspirit.trait2'), G.t('class.foxspirit.trait3')]; },
      stats: Object.freeze({
        maxHp: 95,
        armor: 3,
        speed: 235,
        maxMana: 100,
        manaRegen: 13,
        critChance: 0.07,
        critMultiplier: 1.6,
      }),
      attack: Object.freeze({
        type: 'projectile',
        damageType: 'magic',
        damage: 21,
        cooldown: 0.42,
        manaCost: 6,
        animTime: 0.22,
        projectile: Object.freeze({ kind: 'foxfire', speed: 640, radius: 7, range: 640, splashRadius: 0, element: 'spirit' }),
      }),
      // Kernmechanik „Schweife“ (js/systems/spiritTails.js): jede Welle beginnt mit start, eigene Treffer/Kills laden Geistenergie,
      // je energyPerTail wächst ein Schweif bis max. Jeder Schweif: +damagePerTail Schaden. extraShot: je Schweif chancePerTail
      // auf ein zusätzliches zielsuchendes Fuchsfeuer beim Grundangriff (damage = Anteil am Grundangriff).
      // Richtwert: 1 → 9 in 45–60 s einer normalen Welle (Messung balance-analyst).
      tails: Object.freeze({
        start: 1,
        max: 9,
        energyPerTail: 100,
        hitEnergy: 3,
        abilityHitEnergy: 1, // Treffer von Fähigkeiten (Flächen/Mehrfachtreffer); Messung C1: mit 3 nur 9–33 s bis 9 Schweife
        killEnergy: 8,
        damagePerTail: 0.02,
        extraShot: Object.freeze({ chancePerTail: 0.06, damage: 0.5, spec: Object.freeze({ kind: 'foxfireSmall', speed: 520, radius: 5, range: 720, homing: 7, element: 'spirit' }) }),
      }),
      colors: Object.freeze({
        body: '#eef0f6', trim: '#e2b84a', accent: '#5fe3f0', outline: '#0b0c10', glow: '#5fe3f0',
        cosmic: Object.freeze({ light: '#3fb8c8', dark: '#0d2a3a', cloth: '#123848', cape: '#0d2a3a', plate: '#1d5466' }),
      }),
    }),
  });

  // portrait: Bild für die Einblendung der Ultimativen (640×800, relativ; optional) · Reihenfolge in der Klassenauswahl
  G.classOrder = Object.freeze(['mage', 'warrior', 'ranger', 'necromancer', 'beastmaster', 'foxspirit']);
})();
