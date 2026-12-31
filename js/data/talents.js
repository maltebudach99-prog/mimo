// Talente (reine Daten). Logik: js/systems/talents.js (Punkte, Seiten, Regeln, Werte),
// js/systems/talentEffects.js (Auslöser → Wirkung im Kampf). Konzept: docs/patch-0.2-plan.md
//
// Punkte: 1 pro `points.perLevels` Stufen (höchstens `maxFromLevel`) + 1 pro besiegtem Welt-Endboss
// (`bossIds`, zählt über progression.bossKills und übersteht Prestige), insgesamt höchstens `max`.
//
// Jede Klasse hat bis zu 3 Bäume mit 6 Ebenen (`tiers`):
//   split     zwei Talente, zusammen höchstens `points` Punkte, frei verteilbar (Wert pro Punkt)
//   choice    genau eines von drei Talenten (1 Punkt)
//   keystone  Schlüsselstein: genau eines von drei, verändert eine Spielregel (1 Punkt); als 4. Wahl die Ultimative der
//             Klasse (ultimate: true, unten aus abilityData.ultimates erzeugt)
// `requires` = Punkte, die in den Ebenen darunter im selben Baum liegen müssen.
//
// Ein Talent kann enthalten (bei split-Talenten unter `perPoint`, Werte × Punkte):
//   stats        Spielerwerte (Getter des Players / Kampf), siehe STAT_KEYS in tests/talents.test.html:
//                damage, attackSpeed, critChance, critDamage, armor, hp, moveSpeed, cooldown, cooldownRate,
//                manaCost, manaRegen, mana, manaShield, lifesteal, hpRegen, healingReceived, damageTaken,
//                slowImmune, poisonImmune, poisonSlow, abilityDamage, explosionDamage, trapDamage, <element>Damage (fireDamage …),
//                dotDamage, burn|poison|bleed + Damage/Duration/Stacks, slowDuration, slowStrength,
//                stunDuration, pickupHeal, pickupRadius, minionDamage/Speed/Duration, beastDamage/Speed/
//                AttackSpeed/CritDamage/Scale, extraBeast, companionDamage, soulDuration, soulHeal,
//                noServants, markDuration, bleedLeech,
//                Leben der Verbündeten (0.3): minionHp, beastHp (Anteil), beastArmor (Anteil), beastRespawn
//                (Sekunden, negativ = schneller), beastShare (Anteil deines Schadens, den die Bestie abfängt),
//                beastThorns (Anteil Rückschaden), beastSoulBond (1 = Schaden/Heilung geteilt, Bestie fällt nicht)
//   allyDamageMods [{ if, mult }] – Schaden der Verbündeten (if.allyKind, Zielbedingungen)
//   abilityMods  [{ target, add?, mult? }] – target: Fähigkeits-id, '@basic', '@melee', '@projectile',
//                '@type:<typ>', '@element:<element>', '@all'. add wie Meilensteine (auch onImpact, trail,
//                charges, pullIn, homing …), mult als Anteil (0.04 = +4 %; 'projectile.range' für Verschachteltes).
//   damageMods   [{ if, mult }] / critMods [{ if, add }] – bedingter Schaden bzw. Krit-Chance
//   effects      [{ on, if?, every?, cooldown?, capPerSecond?, oncePerWave?, threshold?, perTarget?, do }]
//                Auslöser, Bedingungen und Wirkungen: siehe Kopf von js/systems/talentEffects.js
//   stacks       { id?, on, if?, max, decay?, perStack: { damage, …Werte }, resetOn?, onMax?, consumeOnMax? }
//   meters       [{ id?, label?, color?, max, gain: { on, amount?, ofDamage?, if? }, onFull, consume?, timeout?, onTimeout }]
//   auras        [{ radius, interval, damage?, effects?, if?, color? }] – Dauer-Fläche um den Spieler
//   conditional  [{ if, stats, scale?: { by: missingHp|manaFill|enemiesWith|enemiesNear|stack, per, max, … } }]
//   grants       Fähigkeits-id aus abilities.js talentAbilities, die das Talent freischaltet
// Texte: `{v}` wird durch den aktuellen Wert ersetzt (valuePerPoint × Punkte).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const tiers = [
    { kind: 'split', points: 5, requires: 0 },
    { kind: 'choice', requires: 5 },
    { kind: 'split', points: 5, requires: 6 },
    { kind: 'choice', requires: 11 },
    { kind: 'split', points: 5, requires: 12 },
    { kind: 'keystone', requires: 17 },
  ];

  // Kurzschreibweise für Punkte-Talente (E1/E3/E5): Wert pro Punkt in perPoint, {v} im Text
  const P = (id, name, icon, text, valuePerPoint, perPoint) => ({ id, name, icon, text, valuePerPoint, perPoint });
  const stat = (key, value) => ({ stats: { [key]: value } });

  const warrior = [
    {
      id: 'weapons', name: 'Waffen', icon: '⚔️', color: '#dfe5ea',
      description: 'Präzise Schläge, schnelle Klinge und Hinrichtungen.',
      tiers: [
        [
          { id: 'wa_swordArt', name: 'Schwertkunst', icon: '🗡️', text: '+{v} % Schaden', valuePerPoint: 2, perPoint: { stats: { damage: 0.02 } } },
          { id: 'wa_quickBlade', name: 'Schnelle Klinge', icon: '⏩', text: '+{v} % Angriffsgeschwindigkeit', valuePerPoint: 2, perPoint: { stats: { attackSpeed: 0.02 } } },
        ],
        [
          {
            id: 'wa_deepWounds', name: 'Tiefe Wunden', icon: '🩸',
            text: 'Kritische Treffer verursachen Blutung (10/s für 3 s, wächst mit deinem Schaden).',
            effects: [{ on: 'crit', do: { type: 'status', effects: { bleed: { dps: 10, duration: 3 } } } }],
          },
          {
            id: 'wa_parry', name: 'Parade', icon: '🛡️',
            text: 'Alle 6 s wird ein Treffer abgewehrt und mit einem Gegenschlag beantwortet (60 Schaden im Umkreis).',
            effects: [{ on: 'damaged', cooldown: 6, do: [{ type: 'block', text: 'Pariert!' }, { type: 'nova', radius: 130, damage: 60, knockback: 320, color: '#dfe5ea' }] }],
          },
          {
            id: 'wa_momentum', name: 'Schwungmasse', icon: '🌀',
            text: 'Jeder Treffer in Folge gibt +5 % Schaden (bis +25 %). Nach 2 s ohne Treffer ist der Schwung weg.',
            stacks: { on: 'hit', max: 5, decay: 2, perStack: { damage: 0.05 } },
          },
        ],
        [
          { id: 'wa_precision', name: 'Präzision', icon: '🎯', text: '+{v} % Krit-Chance', valuePerPoint: 2, perPoint: { stats: { critChance: 0.02 } } },
          { id: 'wa_longBlade', name: 'Lange Klinge', icon: '📏', text: '+{v} % Schlagreichweite', valuePerPoint: 4, perPoint: { abilityMods: [{ target: '@melee', mult: { range: 0.04 } }] } },
        ],
        [
          { id: 'wa_headsman', name: 'Henker', icon: '☠️', text: 'Hinrichtung wirkt 10 % früher (bei 10 % mehr Restleben).', abilityMods: [{ target: 'execute', add: { executeThreshold: 0.1 } }] },
          { id: 'wa_bladeStorm', name: 'Klingenwirbel', icon: '🌪️', text: 'Wirbelwind zieht Gegner leicht zu dir heran.', abilityMods: [{ target: 'whirlwind', add: { pull: 120 } }] },
          { id: 'wa_chainStrike', name: 'Kettenhieb', icon: '⚔️', text: 'Doppelschlag schlägt einmal mehr zu.', abilityMods: [{ target: 'doubleStrike', add: { hits: 1 } }] },
        ],
        [
          { id: 'wa_warcraft', name: 'Kriegskunst', icon: '💢', text: '+{v} % Krit-Schaden', valuePerPoint: 4, perPoint: { stats: { critDamage: 0.04 } } },
          { id: 'wa_weaponMaster', name: 'Waffenmeister', icon: '🏅', text: '+{v} % Fähigkeitsschaden', valuePerPoint: 3, perPoint: { stats: { abilityDamage: 0.03 } } },
        ],
        [
          {
            id: 'wa_bladeWave', name: 'Klingenwelle', icon: '🌊',
            text: 'Jeder 3. Normalangriff schleudert eine Klingenwelle 400 px weit, die alle Gegner auf ihrem Weg trifft (150 % Angriffsschaden).',
            effects: [{ on: 'basicAttack', every: 3, do: { type: 'projectile', ofBasic: 1.5, spec: { kind: 'bladeWave', speed: 700, radius: 16, range: 400, pierce: -1 } } }],
          },
          {
            id: 'wa_conquest', name: 'Siegeszug', icon: '🏆',
            text: 'Jeder besiegte Gegner verkürzt alle Abklingzeiten um 1 s (höchstens 3 s pro Sekunde).',
            effects: [{ on: 'kill', capPerSecond: 3, do: { type: 'reduceCooldowns', seconds: 1 } }],
          },
          {
            id: 'wa_duelist', name: 'Duellant', icon: '🤺',
            text: '+40 % Schaden gegen Elite-Gegner, Mini-Bosse und Bosse, aber −15 % gegen alle anderen.',
            damageMods: [
              { if: { categories: ['elite', 'miniboss', 'boss'] }, mult: 1.4 },
              { if: { categories: ['normal', 'fast', 'strong', 'ranged', 'magic'] }, mult: 0.85 },
            ],
          },
        ],
      ],
    },
    {
      id: 'protection', name: 'Schutz', icon: '🛡️', color: '#6fa8ff',
      description: 'Rüstung, Leben und Gegenwehr – wer dich trifft, bereut es.',
      tiers: [
        [
          P('wp_ironSkin', 'Eisenhaut', '🪨', '+{v} Rüstung', 1.5, stat('armor', 1.5)),
          P('wp_endurance', 'Ausdauer', '❤️', '+{v} % Leben', 3, stat('hp', 0.03)),
        ],
        [
          {
            id: 'wp_thorns', name: 'Dornenpanzer', icon: '🌵',
            text: 'Wirft 15 % des erlittenen Nahkampfschadens auf den Angreifer zurück.',
            effects: [{ on: 'hurt', do: { type: 'damage', ofHit: 0.15 } }],
          },
          {
            id: 'wp_secondWind', name: 'Zweiter Atem', icon: '💨',
            text: '1× pro Welle: Fällst du unter 30 % Leben, heilst du sofort 25 %.',
            effects: [{ on: 'hpBelow', threshold: 0.3, oncePerWave: true, do: [{ type: 'heal', fraction: 0.25 }, { type: 'text', text: 'Zweiter Atem!' }] }],
          },
          {
            id: 'wp_bulwark', name: 'Bollwerk', icon: '🏰',
            text: 'Stehst du 1 s still, erleidest du 15 % weniger Schaden.',
            conditional: [{ if: { standing: 1 }, stats: { damageTaken: -0.15 } }],
          },
        ],
        [
          P('wp_retort', 'Gegenwehr', '⚡', '+{v} % Schaden für 3 s nach einem erlittenen Treffer', 3, { conditional: [{ if: { hurtWithin: 3 }, stats: { damage: 0.03 } }] }),
          P('wp_fortress', 'Festung', '🏯', '+{v} % erhaltene Heilung', 4, stat('healingReceived', 0.04)),
        ],
        [
          { id: 'wp_steadfast', name: 'Unerschütterlich', icon: '🗿', text: 'Du bist immun gegen Verlangsamung.', stats: { slowImmune: 1 } },
          {
            id: 'wp_shieldBash', name: 'Schildschlag', icon: '💥',
            text: 'Schildwall stößt Gegner um dich zurück und betäubt sie 1 s.',
            effects: [{ on: 'cast', if: { ability: 'shieldWall' }, do: { type: 'nova', radius: 150, damage: 20, knockback: 500, effects: { stun: { duration: 1 } }, color: '#6fa8ff' } }],
          },
          { id: 'wp_ironWill', name: 'Eiserner Wille', icon: '⏳', text: 'Schildwall hält 2 s länger.', abilityMods: [{ target: 'shieldWall', add: { duration: 2 } }] },
        ],
        [
          P('wp_regen', 'Regeneration', '💚', '+{v} % max. Leben pro Sekunde', 0.2, stat('hpRegen', 0.002)),
          P('wp_steelSkin', 'Stahlhaut', '⛓️', '−{v} % erlittener Schaden', 1, stat('damageTaken', -0.01)),
        ],
        [
          {
            id: 'wp_retribution', name: 'Vergeltung', icon: '🌀',
            text: '20 % des erlittenen Schadens laden einen Schild auf. 3 s nach dem letzten Treffer entlädt sich die gesammelte Kraft als Schockwelle (300 % davon als Schaden).',
            effects: [{ on: 'hurt', do: { type: 'shield', ofHit: 0.2, stack: true, maxFraction: 0.4, duration: 3 } }],
            meters: [{ id: 'retribution', hidden: true, max: 1e9, gain: { on: 'hurt', ofDamage: 0.2 }, timeout: 3, onTimeout: { type: 'nova', radius: 180, fromValue: 3, knockback: 300, color: '#6fa8ff' } }],
          },
          {
            id: 'wp_unbroken', name: 'Unbeugsam', icon: '🦾',
            text: '1× pro Welle: Tödlicher Schaden lässt dich 4 s mit mindestens 1 Leben weiterkämpfen. Kills in dieser Zeit heilen 10 %.',
            effects: [
              { on: 'lethal', oncePerWave: true, do: [{ type: 'undying', duration: 4, text: 'Unbeugsam!' }, { type: 'buff', id: 'unbroken', stats: {}, duration: 4 }] },
              { on: 'kill', if: { buff: 'unbroken' }, do: { type: 'heal', fraction: 0.1 } },
            ],
          },
          {
            id: 'wp_armorStrike', name: 'Rüstungsschlag', icon: '🔨',
            text: '+0,5 % Schaden pro Rüstungspunkt (höchstens +60 %), aber −10 % Angriffsgeschwindigkeit.',
            stats: { attackSpeed: -0.1 },
            conditional: [{ stats: { damage: 0.005 }, scale: { by: 'armor', per: 1, max: 120 } }],
          },
        ],
      ],
    },
    {
      id: 'berserker', name: 'Berserker', icon: '😡', color: '#ff4a3a',
      description: 'Rasende Angriffe, Blutungen und Lebensraub – je wilder, desto stärker.',
      tiers: [
        [
          P('wb_rage', 'Wut', '💢', '+{v} % Schaden', 2, stat('damage', 0.02)),
          P('wb_frenzy', 'Raserei', '⏩', '+{v} % Angriffsgeschwindigkeit', 2, stat('attackSpeed', 0.02)),
        ],
        [
          { id: 'wb_bloodRush', name: 'Blutrausch', icon: '🩸', text: 'Jeder besiegte Gegner heilt dich um 3 % Leben.', effects: [{ on: 'kill', do: { type: 'heal', fraction: 0.03 } }] },
          { id: 'wb_wildCharge', name: 'Wilder Ansturm', icon: '⤴️', text: 'Sprungschlag: −2 s Abklingzeit.', abilityMods: [{ target: 'leapStrike', add: { cooldown: -2 } }] },
          { id: 'wb_reckless', name: 'Rücksichtslos', icon: '🔥', text: '+15 % Schaden, aber +10 % erlittener Schaden.', stats: { damage: 0.15, damageTaken: 0.1 } },
        ],
        [
          P('wb_lifesteal', 'Lebensraub', '🧛', '+{v} % Lebensraub', 1, stat('lifesteal', 0.01)),
          P('wb_huntRush', 'Jagdrausch', '🏃', '+{v} % Bewegung für 3 s nach einem Kill', 3, { conditional: [{ if: { killWithin: 3 }, stats: { moveSpeed: 0.03 } }] }),
        ],
        [
          {
            id: 'wb_deathWish', name: 'Todesmut', icon: '💀',
            text: '+4 % Schaden je 10 % fehlendem Leben.',
            conditional: [{ stats: { damage: 0.04 }, scale: { by: 'missingHp', per: 0.1, max: 10 } }],
          },
          {
            id: 'wb_unstoppable', name: 'Unaufhaltsam', icon: '🐂',
            text: 'Berserkerwut hält 2 s länger und macht dich währenddessen immun gegen Verlangsamung und Gift.',
            abilityMods: [{ target: 'berserk', add: { duration: 2 } }],
            conditional: [{ if: { buff: 'berserk' }, stats: { slowImmune: 1, poisonImmune: 1 } }],
          },
          {
            id: 'wb_warCry', name: 'Kriegsschrei', icon: '📢',
            text: 'Berserkerwut betäubt Gegner im Umkreis 0,8 s.',
            effects: [{ on: 'cast', if: { ability: 'berserk' }, do: { type: 'nova', radius: 170, effects: { stun: { duration: 0.8 } }, color: '#ff4a3a' } }],
          },
        ],
        [
          P('wb_carnage', 'Gemetzel', '🪓', '+{v} % Krit-Schaden', 4, stat('critDamage', 0.04)),
          P('wb_impetus', 'Ungestüm', '👟', '+{v} % Bewegung', 2, stat('moveSpeed', 0.02)),
        ],
        [
          {
            id: 'wb_bloodStorm', name: 'Blutsturm', icon: '🌪️',
            text: 'Blutungen stapeln sich bis 5×. Bei 5 Stapeln platzt das Ziel (Radius 90, 120 Schaden).',
            stats: { bleedStacks: 5 },
            effects: [{ on: 'statusApplied', if: { targetStacks: { status: 'bleed', min: 5 } }, do: [{ type: 'explode', radius: 90, damage: 120, color: '#c8141e' }, { type: 'clearStatus', status: 'bleed' }] }],
          },
          {
            id: 'wb_endlessRage', name: 'Endlose Wut', icon: '♾️',
            text: 'Jeder Kill während der Berserkerwut verlängert sie um 0,5 s (höchstens +9 s).',
            effects: [{ on: 'kill', if: { buff: 'berserk' }, do: { type: 'extendBuff', ability: 'berserk', seconds: 0.5, max: 9 } }],
          },
          {
            id: 'wb_frenziedBlades', name: 'Rasende Klingen', icon: '⚔️',
            text: '+5 % Angriffsgeschwindigkeit pro Treffer (bis +50 %). Nach 2 s ohne Treffer ist der Bonus weg.',
            stacks: { id: 'frenzy', label: 'Rasende Klingen', color: '#ff4a3a', on: 'hit', max: 10, decay: 2, perStack: { attackSpeed: 0.05 } },
          },
        ],
      ],
    },
  ];

  const mage = [
    {
      id: 'fire', name: 'Feuer', icon: '🔥', color: '#ff7a1a',
      description: 'Brennen, Explosionen und Meteore – alles brennt.',
      tiers: [
        [
          P('mf_glut', 'Glut', '🔥', '+{v} % Feuerschaden', 2, stat('fireDamage', 0.02)),
          P('mf_tinder', 'Zunder', '🪵', '+{v} % Brenndauer', 5, stat('burnDuration', 0.05)),
        ],
        [
          {
            id: 'mf_wildfire', name: 'Flächenbrand', icon: '💥',
            text: 'Brennende Gegner explodieren beim Tod (Radius 70, 30 Schaden) und setzen Umstehende in Brand.',
            effects: [{ on: 'enemyDeath', if: { targetStatus: 'burn' }, do: { type: 'explode', radius: 70, damage: 30, element: 'fire', effects: { burn: { dps: 6, duration: 2 } }, color: '#f2c14e' } }],
          },
          {
            id: 'mf_heatShield', name: 'Hitzeschild', icon: '🛡️',
            text: '−8 % erlittener Schaden, solange ein brennender Gegner in 200 px ist.',
            conditional: [{ if: { enemiesNear: { radius: 200, status: 'burn', min: 1 } }, stats: { damageTaken: -0.08 } }],
          },
          {
            id: 'mf_flameTrail', name: 'Flammenspur', icon: '🛤️',
            text: 'Feuerbälle hinterlassen eine Spur aus brennendem Boden (2 s).',
            abilityMods: [{ target: 'fireball', add: { trail: { every: 70, zone: { radius: 35, duration: 2, interval: 0.5, damage: 6, element: 'fire', effects: { burn: { dps: 6, duration: 2 } }, visual: 'fire', color: '#f2c14e' } } } }],
          },
        ],
        [
          P('mf_scorch', 'Sengende Hitze', '☀️', '+{v} % Krit-Chance gegen Brennende', 3, { critMods: [{ if: { targetStatus: 'burn' }, add: 0.03 }] }),
          P('mf_conflag', 'Feuersbrunst', '💢', '+{v} % Explosionsradius deiner Feuerzauber', 4, { abilityMods: [{ target: '@element:fire', mult: { splashRadius: 0.04, radius: 0.04 } }] }),
        ],
        [
          {
            id: 'mf_phoenix', name: 'Phönixfeder', icon: '🪶',
            text: '1× pro Welle: Ein tödlicher Treffer belebt dich mit 30 % Leben wieder und löst eine Feuernova aus.',
            effects: [{ on: 'lethal', oncePerWave: true, do: [{ type: 'revive', hp: 0.3, invuln: 1, text: 'Phönixfeder!' }, { type: 'nova', radius: 160, damage: 80, element: 'fire', effects: { burn: { dps: 10, duration: 3 } }, color: '#ffe58a' }] }],
          },
          {
            id: 'mf_blazingFury', name: 'Lodernde Wut', icon: '😤',
            text: '+1 % Schaden je brennendem Gegner in der Nähe (höchstens +15 %).',
            conditional: [{ stats: { damage: 0.01 }, scale: { by: 'enemiesWith', status: 'burn', radius: 700, per: 1, max: 15 } }],
          },
          {
            id: 'mf_starfall', name: 'Sternenfall', icon: '☄️',
            text: 'Meteor: −2 s Abklingzeit, der Einschlag hinterlässt 3 s Lava.',
            abilityMods: [{ target: 'meteor', add: { cooldown: -2 } }],
            effects: [{ on: 'cast', if: { ability: 'meteor' }, do: { type: 'zone', at: 'aim', delay: 0.9, radius: 80, duration: 3, interval: 0.5, damage: 10, element: 'fire', effects: { burn: { dps: 8, duration: 2 } }, visual: 'fire', color: '#ffd56a' } }],
          },
        ],
        [
          P('mf_inferno', 'Inferno', '🌋', '+{v} % Brennschaden', 3, stat('burnDamage', 0.03)),
          P('mf_ashes', 'Asche zu Asche', '⚱️', '+{v} % Schaden gegen Gegner unter 50 % Leben', 2, { damageMods: [{ if: { targetHpBelow: 0.5 }, mult: 1.02 }] }),
        ],
        [
          {
            id: 'mf_splinter', name: 'Splitterfeuer', icon: '✴️',
            text: 'Feuerbälle teilen sich beim Aufprall in 3 Splitter (je 35 % Schaden, setzen in Brand).',
            abilityMods: [{ target: 'fireball', add: { onImpact: { type: 'projectiles', count: 3, damage: 0.35, element: 'fire', spec: { kind: 'fireball', speed: 480, radius: 7, range: 200, effects: { burn: { dps: 5, duration: 2 } } } } } }],
          },
          {
            id: 'mf_emberCore', name: 'Glutkern', icon: '🔴',
            text: 'Brennen stapelt sich bis 5×. Bei 5 Stapeln explodiert das Ziel (Radius 90, 75 Schaden).',
            stats: { burnStacks: 5 },
            effects: [{ on: 'statusApplied', if: { targetStacks: { status: 'burn', min: 5 } }, do: [{ type: 'explode', radius: 90, damage: 75, element: 'fire', color: '#ffe58a' }, { type: 'clearStatus', status: 'burn' }] }],
          },
          {
            id: 'mf_sunHeart', name: 'Sonnenherz', icon: '🌞',
            text: 'Alle 10 s: Dein nächster Zauber kostet kein Mana und macht doppelten Schaden.',
            effects: [{ on: 'interval', every: 10, do: { type: 'empower', damageMult: 2, free: true, text: 'Sonnenherz bereit' } }],
          },
        ],
      ],
    },
    {
      id: 'frost', name: 'Frost', icon: '❄️', color: '#6fc3ff',
      description: 'Verlangsamen, Einfrieren, Zersplittern – und dabei kühl bleiben.',
      tiers: [
        [
          P('mi_chill', 'Klirrende Kälte', '🥶', '+{v} % Verlangsamungsdauer', 4, stat('slowDuration', 0.04)),
          P('mi_iceSkin', 'Eishaut', '🧊', '+{v} Rüstung', 1, stat('armor', 1)),
        ],
        [
          { id: 'mi_shatter', name: 'Splitterfrost', icon: '💎', text: 'Eingefrorene Gegner erleiden +20 % Schaden.', damageMods: [{ if: { targetStatus: 'frozen' }, mult: 1.2 }] },
          {
            id: 'mi_frostArmor', name: 'Frostpanzer', icon: '🛡️',
            text: 'Gegner, die dich im Nahkampf treffen, werden 2 s um 40 % verlangsamt.',
            effects: [{ on: 'hurt', do: { type: 'status', element: 'ice', effects: { slow: { factor: 0.6, duration: 2 } } } }],
          },
          {
            id: 'mi_iceTomb', name: 'Eisgrab', icon: '⚰️',
            text: 'Fällst du unter 25 % Leben, frierst du dich 2 s unverwundbar ein (60 s Abklingzeit).',
            effects: [{ on: 'hpBelow', threshold: 0.25, cooldown: 60, do: { type: 'invulnerable', duration: 2, root: true, text: 'Eisgrab!' } }],
          },
        ],
        [
          P('mi_permafrost', 'Permafrost', '🌨️', '+{v} % Schaden gegen Verlangsamte', 3, { damageMods: [{ if: { targetStatus: 'slow' }, mult: 1.03 }] }),
          P('mi_clarity', 'Klarheit', '💧', '+{v} % max. Mana', 3, stat('mana', 0.03)),
        ],
        [
          {
            id: 'mi_glacier', name: 'Gletscherpfad', icon: '🏔️',
            text: 'Eisnova hinterlässt 3 s eine Eisfläche, die Gegner verlangsamt.',
            effects: [{ on: 'cast', if: { ability: 'iceNova' }, do: { type: 'zone', at: 'player', radius: 150, duration: 3, interval: 0.5, damage: 4, element: 'ice', effects: { slow: { factor: 0.5, duration: 1 } }, visual: 'ice', color: '#9fe0ff' } }],
          },
          { id: 'mi_frostbite', name: 'Frostbiss', icon: '🦷', text: 'Normalangriffe verlangsamen 1 s um 20 %.', abilityMods: [{ target: '@basic', add: { effects: { slow: { factor: 0.8, duration: 1 } } } }] },
          {
            id: 'mi_iceShards', name: 'Eissplitter', icon: '❄️',
            text: 'Eingefrorene Gegner zersplittern beim Tod und treffen Umstehende (Radius 90, 60 Schaden).',
            effects: [{ on: 'enemyDeath', if: { targetStatus: 'frozen' }, do: { type: 'explode', radius: 90, damage: 60, element: 'ice', color: '#9fe0ff' } }],
          },
        ],
        [
          P('mi_winterCore', 'Winterkern', '⏳', '−{v} % Abklingzeiten', 2, stat('cooldown', 0.02)),
          P('mi_frostBlood', 'Frostblut', '❤️', '+{v} % Leben', 3, stat('hp', 0.03)),
        ],
        [
          {
            id: 'mi_frostEcho', name: 'Frostecho', icon: '🔔',
            text: 'Jeder 4. Treffer löst am Ziel eine kleine Eisnova aus (Radius 90, 25 Schaden, verlangsamt; höchstens 3 pro Sekunde).',
            effects: [{ on: 'hit', every: 4, capPerSecond: 3, do: { type: 'nova', at: 'target', radius: 90, damage: 25, element: 'ice', effects: { slow: { factor: 0.6, duration: 1.5 } }, color: '#9fe0ff' } }],
          },
          {
            id: 'mi_zeroPoint', name: 'Nullpunkt', icon: '🌡️',
            text: 'Wird ein Gegner innerhalb von 4 s 3-mal verlangsamt, friert er 1,5 s ein.',
            effects: [{ on: 'statusApplied', perTarget: { status: 'slow', count: 3, window: 4 }, do: { type: 'status', effects: { stun: { duration: 1.5, freeze: true } } } }],
          },
          {
            id: 'mi_winterStorm', name: 'Wintersturm', icon: '🌨️',
            text: 'Neue Fähigkeit: ein Frostwirbel um dich (Radius 120), der schadet und verlangsamt. Ein- und ausschaltbar, kostet 3 Mana pro Sekunde.',
            grants: 'winterStorm',
          },
        ],
      ],
    },
    {
      id: 'arcane', name: 'Arkan', icon: '✨', color: '#2fd6c4',
      description: 'Mana, Krits und Zeit – reine Zauberkunst.',
      tiers: [
        [
          P('ma_power', 'Arkane Macht', '🔮', '+{v} % Magieschaden', 2, stat('damage', 0.02)),
          P('ma_flow', 'Manafluss', '💧', '+{v} % Manaregeneration', 4, stat('manaRegen', 0.04)),
        ],
        [
          { id: 'ma_echo', name: 'Arkanes Echo', icon: '🔁', text: '15 % Chance: Eine Schadensfähigkeit wird kostenlos mit 50 % Schaden wiederholt.', effects: [{ on: 'cast', if: { chance: 0.15 }, do: { type: 'recast', damageMult: 0.5 } }] },
          { id: 'ma_manaShield', name: 'Manaschild', icon: '🔷', text: '20 % des erlittenen Schadens werden von deinem Mana abgezogen.', stats: { manaShield: 0.2 } },
          { id: 'ma_timeRift', name: 'Zeitriss', icon: '⌛', text: 'Jeder kritische Treffer verkürzt alle Abklingzeiten um 0,3 s (höchstens 1,2 s pro Sekunde).', effects: [{ on: 'crit', capPerSecond: 4, do: { type: 'reduceCooldowns', seconds: 0.3 } }] },
        ],
        [
          P('ma_focus', 'Fokus', '🎯', '+{v} % Krit-Chance', 2, stat('critChance', 0.02)),
          P('ma_reach', 'Weite', '📡', '+{v} % Reichweite und Geschossgeschwindigkeit', 4, { abilityMods: [{ target: '@all', mult: { range: 0.04, speed: 0.04, length: 0.04 } }, { target: '@basic', mult: { 'projectile.range': 0.04, 'projectile.speed': 0.04 } }] }),
        ],
        [
          { id: 'ma_phase', name: 'Phasensprung', icon: '💫', text: 'Neue Fähigkeit: Teleport zum Zielpunkt (220 weit, 8 s Abklingzeit).', grants: 'phaseJump' },
          { id: 'ma_gravity', name: 'Schwerkraftbrunnen', icon: '🌀', text: 'Flächenzauber: +15 % Radius. Schwarzes Loch: +30 % Radius und Zugkraft.', abilityMods: [{ target: '@type:zone', mult: { radius: 0.15 } }, { target: '@type:nova', mult: { radius: 0.15 } }, { target: 'blackHole', mult: { radius: 1.3 / 1.15 - 1, pull: 0.3 } }] },
          { id: 'ma_overload', name: 'Überladung', icon: '⚡', text: '+20 % Schaden, solange dein Mana über 80 % liegt.', conditional: [{ if: { manaAbove: 0.8 }, stats: { damage: 0.2 } }] },
        ],
        [
          P('ma_precision', 'Arkane Präzision', '💠', '+{v} % Krit-Schaden', 5, stat('critDamage', 0.05)),
          P('ma_calm', 'Ruhe', '🧘', '−{v} % Manakosten', 2, stat('manaCost', 0.02)),
        ],
        [
          {
            id: 'ma_cascade', name: 'Arkane Kaskade', icon: '🌠',
            text: 'Jede 5. Fähigkeit feuert 5 zielsuchende Arkangeschosse (je 40 Schaden).',
            effects: [{ on: 'cast', every: 5, do: { type: 'projectile', count: 5, spread: 70, damage: 40, element: 'arcane', spec: { kind: 'magicBolt', speed: 520, radius: 6, range: 900, homing: 5 } } }],
          },
          {
            id: 'ma_manaBurn', name: 'Manabrand', icon: '🔥',
            text: 'Zauber kosten doppelt so viel Mana, dafür bis zu +60 % Schaden – je voller dein Mana, desto mehr.',
            stats: { manaCost: -1 },
            conditional: [{ stats: { damage: 0.6 }, scale: { by: 'manaFill', per: 1, max: 1 } }],
          },
          {
            id: 'ma_timeWarp', name: 'Zeitkrümmung', icon: '🕰️',
            text: 'Alle 20 s: Alle Gegner werden 2 s um 50 % verlangsamt (Bosse 25 %), und deine Abklingzeiten laufen 2 s lang 1,5-mal so schnell.',
            effects: [{ on: 'interval', every: 20, do: [{ type: 'statusAll', effects: { slow: { factor: 0.5, duration: 2 } } }, { type: 'buff', id: 'timeWarp', stats: { cooldownRate: 0.5 }, duration: 2 }, { type: 'text', text: 'Zeitkrümmung!' }] }],
          },
        ],
      ],
    },
  ];

  const ranger = [
    {
      id: 'marksman', name: 'Treffsicherheit', icon: '🎯', color: '#ffd23f',
      description: 'Krits, Durchschlag und Meisterschüsse aus sicherer Entfernung.',
      tiers: [
        [
          P('rm_eagle', 'Adlerauge', '🦅', '+{v} % Krit-Chance', 2, stat('critChance', 0.02)),
          P('rm_draw', 'Zugkraft', '🏹', '+{v} % Schaden', 2, stat('damage', 0.02)),
        ],
        [
          { id: 'rm_weakSpot', name: 'Schwachstelle', icon: '🎯', text: 'Kritische Treffer markieren das Ziel 3 s: Es erleidet +10 % Schaden.', effects: [{ on: 'crit', do: { type: 'mark', id: 'weakSpot', duration: 3, taken: 1.1, color: '#ffd23f' } }] },
          { id: 'rm_steadyHand', name: 'Ruhige Hand', icon: '✋', text: 'Stehst du 1 s still, hast du +15 % Krit-Chance.', conditional: [{ if: { standing: 1 }, stats: { critChance: 0.15 } }] },
          {
            id: 'rm_ricochet', name: 'Querschläger', icon: '↪️',
            text: 'Tötet ein Pfeil einen Gegner, springt ein Pfeil zum nächsten Gegner weiter (60 % Schaden).',
            effects: [{ on: 'kill', if: { source: ['basic', 'ability'] }, do: { type: 'projectile', from: 'target', aim: 'nearest', range: 450, ofHit: 0.6, spec: { kind: 'arrow', speed: 900, radius: 4, range: 480 } } }],
          },
        ],
        [
          P('rm_deadly', 'Tödlich', '💀', '+{v} % Krit-Schaden', 5, stat('critDamage', 0.05)),
          P('rm_longShot', 'Weitschuss', '📏', '+{v} % Reichweite', 4, { abilityMods: [{ target: '@all', mult: { range: 0.04 } }, { target: '@basic', mult: { 'projectile.range': 0.04 } }] }),
        ],
        [
          { id: 'rm_sniper', name: 'Scharfschütze', icon: '🔭', text: 'Präzisionsschuss: −3 s Abklingzeit.', abilityMods: [{ target: 'preciseShot', add: { cooldown: -3 } }] },
          { id: 'rm_pierce', name: 'Durchschlag', icon: '➹', text: 'Alle Pfeile durchbohren einen Gegner mehr.', abilityMods: [{ target: '@projectile', add: { pierce: 1 } }, { target: '@basic', add: { projectile: { pierce: 1 } } }] },
          {
            id: 'rm_bounty', name: 'Kopfgeld', icon: '💰',
            text: 'Stirbt ein Elite-Gegner, Mini-Boss oder Boss, hast du 10 s +20 % Krit-Chance.',
            effects: [{ on: 'enemyDeath', if: { categories: ['elite', 'miniboss', 'boss'] }, do: { type: 'buff', id: 'bounty', stats: { critChance: 0.2 }, duration: 10 } }],
          },
        ],
        [
          P('rm_concentration', 'Konzentration', '🧠', '+{v} % Angriffsgeschwindigkeit', 2, stat('attackSpeed', 0.02)),
          P('rm_coldBlood', 'Kaltblütig', '🧊', '+{v} % Krit-Chance', 2, stat('critChance', 0.02)),
        ],
        [
          {
            id: 'rm_deadlyStreak', name: 'Tödliche Serie', icon: '🔥',
            text: 'Jeder kritische Treffer gibt +6 % Krit-Schaden (bis zu 8-mal). Ein Treffer ohne Krit beendet die Serie.',
            stacks: { id: 'streak', label: 'Serie', color: '#ffd23f', on: 'crit', max: 8, perStack: { critDamage: 0.06 }, resetOn: 'nonCrit' },
          },
          {
            id: 'rm_stormQuiver', name: 'Sturmköcher', icon: '🌬️',
            text: 'Jeder 5. Normalangriff feuert zusätzlich einen Fächer aus 5 Pfeilen (je 60 % Schaden).',
            effects: [{ on: 'basicAttack', every: 5, do: { type: 'projectile', count: 5, spread: 40, ofBasic: 0.6, spec: { kind: 'arrow', speed: 900, radius: 4, range: 800 } } }],
          },
          {
            id: 'rm_masterShot', name: 'Meisterschuss', icon: '🌟',
            text: 'Jeder 10. Normalangriff feuert zusätzlich einen Meisterschuss: garantiert kritisch, +200 % Krit-Schaden, durchbohrt alle Gegner.',
            effects: [{ on: 'basicAttack', every: 10, do: { type: 'projectile', ofBasic: 1, spec: { kind: 'preciseArrow', speed: 1500, radius: 6, range: 1300, pierce: -1, guaranteedCrit: true, extraCritMult: 2 } } }],
          },
        ],
      ],
    },
    {
      id: 'trapper', name: 'Fallensteller', icon: '🪤', color: '#7ddc3a',
      description: 'Gift, Fallen und Explosionen – das Schlachtfeld gehört dir.',
      tiers: [
        [
          P('rt_poisoner', 'Giftmischer', '🧪', '+{v} % Giftschaden', 4, stat('poisonDamage', 0.04)),
          P('rt_charge', 'Sprengsatz', '🧨', '+{v} % Explosionsradius', 4, { abilityMods: [{ target: '@all', mult: { splashRadius: 0.04 } }] }),
        ],
        [
          {
            id: 'rt_beartrap', name: 'Fangeisen', icon: '🪤',
            text: 'Schattenrolle hinterlässt am Startpunkt eine Falle, die Gegner 1,5 s festhält (höchstens 3 Fallen).',
            effects: [{ on: 'cast', if: { ability: 'shadowRoll' }, do: { type: 'trap', kind: 'beartrap', at: 'player', radius: 45, damage: 15, effects: { slow: { factor: 0.05, duration: 1.5 } }, arm: 0.3, life: 15, max: 3, color: '#c9a26a' } }],
          },
          {
            id: 'rt_poisonCloud', name: 'Giftnebel', icon: '☁️',
            text: 'Giftpfeile hinterlassen beim Aufprall eine Giftwolke (3 s).',
            abilityMods: [{ target: 'poisonArrow', add: { onImpact: { type: 'zone', at: 'point', radius: 70, duration: 3, interval: 0.5, damage: 4, element: 'poison', effects: { poison: { dps: 8, duration: 2 } }, visual: 'poison', color: '#7ddc3a' } } }],
          },
          {
            id: 'rt_shrapnel', name: 'Splitterladung', icon: '💥',
            text: 'Explosionspfeile streuen beim Aufprall 4 Splitter (je 35 % Schaden).',
            abilityMods: [{ target: 'explosiveArrow', add: { onImpact: { type: 'projectiles', count: 4, damage: 0.35, spec: { kind: 'arrow', speed: 700, radius: 4, range: 180 } } } }],
          },
        ],
        [
          P('rt_paralytic', 'Lähmgift', '🐌', 'Gift verlangsamt zusätzlich um {v} %', 3, stat('poisonSlow', 0.03)),
          P('rt_blaster', 'Sprengmeister', '💣', '+{v} % Explosionsschaden', 3, stat('explosionDamage', 0.03)),
        ],
        [
          {
            id: 'rt_minefield', name: 'Minenfeld', icon: '💣',
            text: 'Alle 4 s legst du eine Mine an deiner Position (höchstens 5). Sie explodiert bei Berührung (Radius 55, 60 Schaden).',
            effects: [{ on: 'interval', every: 4, do: { type: 'trap', kind: 'mine', at: 'player', radius: 55, damage: 60, arm: 0.8, life: 30, max: 5, color: '#ff7a3a' } }],
          },
          { id: 'rt_caustic', name: 'Ätzend', icon: '🧫', text: 'Vergiftete Gegner erleiden +10 % Schaden.', damageMods: [{ if: { targetStatus: 'poison' }, mult: 1.1 }] },
          {
            id: 'rt_net', name: 'Netzwurf', icon: '🕸️',
            text: 'Schattenrolle wirft ein Netz hinter dich, das Gegner 1 s festhält.',
            effects: [{ on: 'cast', if: { ability: 'shadowRoll' }, do: { type: 'zone', at: 'behind', radius: 90, duration: 1, interval: 0.5, damage: 2, effects: { slow: { factor: 0.05, duration: 1 } }, visual: 'net', color: '#b8a070' } }],
          },
        ],
        [
          P('rt_plague', 'Seuche', '☣️', '+{v} % Giftdauer', 5, stat('poisonDuration', 0.05)),
          P('rt_supply', 'Vorrat', '🎒', '−{v} % Abklingzeiten', 2, stat('cooldown', 0.02)),
        ],
        [
          {
            id: 'rt_chainReaction', name: 'Kettenreaktion', icon: '🎆',
            text: 'Gegner, die durch Explosionen sterben, explodieren selbst (Radius 80, 50 Schaden).',
            effects: [{ on: 'enemyDeath', if: { killedBySplash: true }, do: { type: 'explode', radius: 80, damage: 50, color: '#ff7a3a' } }],
          },
          {
            id: 'rt_plagueBringer', name: 'Pestbringer', icon: '🦠',
            text: 'Stirbt ein vergifteter Gegner, springt das Gift auf 2 Gegner in der Nähe über.',
            effects: [{ on: 'enemyDeath', if: { targetStatus: 'poison' }, do: { type: 'spreadStatus', status: 'poison', count: 2, radius: 200, duration: 4 } }],
          },
          {
            id: 'rt_trapMaster', name: 'Fallenmeister', icon: '🏆',
            text: 'Deine Fähigkeiten legen zusätzlich eine Falle am Zielort (höchstens 6), und alle Fallen machen 50 % mehr Schaden.',
            stats: { trapDamage: 0.5 },
            effects: [{ on: 'cast', do: { type: 'trap', kind: 'masterTrap', at: 'aim', radius: 50, damage: 40, effects: { slow: { factor: 0.3, duration: 1.5 } }, arm: 0.3, life: 15, max: 6, color: '#c9a26a' } }],
          },
        ],
      ],
    },
    {
      id: 'wild', name: 'Wildnis', icon: '🌿', color: '#3fb59b',
      description: 'Beweglichkeit, Elemente und die Kraft der Natur.',
      tiers: [
        [
          P('rw_light', 'Leichtfuß', '🍃', '+{v} % Bewegung', 2, stat('moveSpeed', 0.02)),
          P('rw_leather', 'Zähes Leder', '🦌', '+{v} % Leben', 3, stat('hp', 0.03)),
        ],
        [
          { id: 'rw_windrunner', name: 'Windläufer', icon: '💨', text: 'Nach der Schattenrolle hast du 2 s +30 % Bewegung.', effects: [{ on: 'cast', if: { ability: 'shadowRoll' }, do: { type: 'buff', id: 'windrunner', stats: { moveSpeed: 0.3 }, duration: 2 } }] },
          { id: 'rw_herbalism', name: 'Kräuterkunde', icon: '🌱', text: 'Heilkugeln heilen 50 % mehr.', stats: { pickupHeal: 0.5 } },
          { id: 'rw_vines', name: 'Dornenranken', icon: '🌵', text: 'Pfeilhagel hält getroffene Gegner 1 s fest.', abilityMods: [{ target: 'arrowRain', add: { effects: { slow: { factor: 0.05, duration: 1 } } } }] },
        ],
        [
          P('rw_hunter', 'Jäger', '🐺', '+{v} % Schaden gegen Verlangsamte', 3, { damageMods: [{ if: { targetStatus: 'slow' }, mult: 1.03 }] }),
          P('rw_tracker', 'Fährtenleser', '👣', '+{v} % Aufsammelradius', 5, stat('pickupRadius', 0.05)),
        ],
        [
          {
            id: 'rw_gale', name: 'Sturmwind', icon: '🌪️',
            text: 'Schattenrolle schleudert Gegner um dich herum weg.',
            effects: [{ on: 'cast', if: { ability: 'shadowRoll' }, do: { type: 'nova', radius: 140, damage: 10, knockback: 550, color: '#a7d98c' } }],
          },
          {
            id: 'rw_icicle', name: 'Eiszapfen', icon: '🧊',
            text: 'Frostpfeile frieren Getroffene immer 1 s ein, und eingefrorene Gegner erleiden +15 % Schaden.',
            abilityMods: [{ target: 'frostArrow', add: { effects: { stun: { duration: 1, freeze: true } } } }],
            damageMods: [{ if: { targetStatus: 'frozen' }, mult: 1.15 }],
          },
          { id: 'rw_wildHeart', name: 'Wildes Herz', icon: '💚', text: 'Begleiter verursachen 25 % mehr Schaden.', stats: { companionDamage: 0.25 } },
        ],
        [
          P('rw_elemental', 'Elementarpfeile', '🌈', '+{v} % Schaden gegen Gegner mit Brennen, Gift oder Verlangsamung', 3, { damageMods: [{ if: { targetStatus: ['burn', 'poison', 'slow'] }, mult: 1.03 }] }),
          P('rw_forestSpirit', 'Waldgeist', '🌳', '−{v} % Abklingzeiten', 2, stat('cooldown', 0.02)),
        ],
        [
          {
            id: 'rw_whirlwind', name: 'Wirbelsturm', icon: '🌀',
            text: 'Laufen lädt Windenergie. Ist sie voll, wird dein nächster Normalangriff zusätzlich ein Tornado-Pfeil (300 % Schaden, durchbohrt alle Gegner).',
            meters: [{ id: 'gale', label: 'Wind', color: '#a7d98c', max: 15, gain: { on: 'move', amount: 1 }, onFull: { type: 'buff', id: 'tornadoReady', stats: {}, duration: 60 } }],
            effects: [{ on: 'basicAttack', if: { buff: 'tornadoReady' }, do: [{ type: 'projectile', ofBasic: 3, spec: { kind: 'piercingArrow', speed: 700, radius: 16, range: 900, pierce: -1 } }, { type: 'removeBuff', id: 'tornadoReady' }] }],
          },
          {
            id: 'rw_elementQuiver', name: 'Elementarköcher', icon: '🏹',
            text: 'Normalangriffe setzen abwechselnd Brennen, Frost und Gift. Jeder 3. Treffer löst eine Elementarexplosion aus (Radius 90, 300 % Angriffsschaden).',
            effects: [
              { on: 'hit', if: { source: 'basic' }, every: 3, offset: 2, do: { type: 'status', effects: { burn: { dps: 8, duration: 3 } } } },
              { on: 'hit', if: { source: 'basic' }, every: 3, offset: 1, do: { type: 'status', element: 'ice', effects: { slow: { factor: 0.6, duration: 2 } } } },
              { on: 'hit', if: { source: 'basic' }, every: 3, do: [{ type: 'status', effects: { poison: { dps: 8, duration: 3 } } }, { type: 'explode', at: 'target', radius: 90, ofBasic: 3, color: '#c9ff8a' }] },
            ],
          },
          {
            id: 'rw_restless', name: 'Ruhelos', icon: '🏃',
            text: '+2 % Angriffsgeschwindigkeit pro Sekunde in Bewegung (bis +30 %). Stehenbleiben setzt den Bonus zurück.',
            stacks: { id: 'restless', label: 'Ruhelos', color: '#a7d98c', on: 'moving', max: 15, perStack: { attackSpeed: 0.02 }, resetOn: 'standing' },
          },
        ],
      ],
    },
  ];

  const CURSED = ['curse', 'weakness']; // Markierungen, die als „verflucht“ gelten (Fluchfeld, Schwächefluch)

  const necromancer = [
    {
      id: 'army', name: 'Armee', icon: '💀', color: '#8f6bff',
      description: 'Mehr, stärkere und länger lebende Schattendiener.',
      tiers: [
        [
          P('na_bond', 'Dunkle Bindung', '🔗', '+{v} % Dienerschaden', 3, stat('minionDamage', 0.03)),
          P('na_bones', 'Zähe Knochen', '🦴', '+{v} % Dienerleben', 4, stat('minionHp', 0.04)),
        ],
        [
          {
            id: 'na_harvest', name: 'Seelenernte', icon: '👻',
            text: 'Seelen bleiben 2 s länger liegen, und Schattenruf erreicht Seelen in 40 % größerem Umkreis.',
            stats: { soulDuration: 2 }, abilityMods: [{ target: 'shadowCall', mult: { radius: 0.4 } }],
          },
          {
            id: 'na_boneBurst', name: 'Knochenbersten', icon: '💥',
            text: 'Diener explodieren, wenn ihre Zeit abläuft (Radius 80, 40 Schaden).',
            effects: [{ on: 'allyExpired', do: { type: 'explode', at: 'ally', radius: 80, damage: 40, element: 'shadow', color: '#8f6bff' } }],
          },
          { id: 'na_loyalty', name: 'Treue über den Tod', icon: '⏳', text: 'Schattenruf: Diener halten 30 % länger.', abilityMods: [{ target: 'shadowCall', mult: { duration: 0.3 } }] },
        ],
        [
          P('na_legion', 'Legion', '♾️', '+{v} Diener-Maximum (abgerundet: +1 ab 3 Punkten, +2 bei 5)', 0.4, { abilityMods: [{ target: 'shadowCall', add: { maxMinions: 0.4 } }] }),
          P('na_haste', 'Schattenhast', '💨', '+{v} % Dienertempo', 3, stat('minionSpeed', 0.03)),
        ],
        [
          {
            id: 'na_captain', name: 'Schattenhauptmann', icon: '🎖️',
            text: 'Dein erster erweckter Diener wird ein Hauptmann: doppelte Größe und dreifaches Leben.',
            effects: [{ on: 'servantRaised', do: { type: 'allyBuff', tag: 'captain', hpMult: 3, scale: 2 } }],
          },
          {
            id: 'na_soulBond', name: 'Seelenband', icon: '💞',
            text: '10 % des Schadens deiner Diener heilen dich.',
            effects: [{ on: 'allyHit', if: { allyKind: ['servant', 'conjured'] }, do: { type: 'heal', ofHit: 0.1 } }],
          },
          { id: 'na_offering', name: 'Opfergabe', icon: '🩸', text: 'Neue Fähigkeit: Alle deine Diener explodieren, jeder heilt dich um 3 %.', grants: 'sacrifice' },
        ],
        [
          P('na_power', 'Dunkle Macht', '🌑', '+{v} % Dienerschaden', 3, stat('minionDamage', 0.03)),
          P('na_voice', 'Rufende Stimme', '📣', '−{v} % Abklingzeit von Schattenruf', 2, { abilityMods: [{ target: 'shadowCall', mult: { cooldown: -0.02 } }] }),
        ],
        [
          {
            id: 'na_endless', name: 'Endlose Armee', icon: '♾️',
            text: 'Deine Schattendiener verschwinden nicht mehr mit der Zeit, aber das Diener-Maximum sinkt um 1.',
            abilityMods: [{ target: 'shadowCall', set: { duration: 1e9 }, add: { maxMinions: -1 } }],
          },
          {
            id: 'na_flood', name: 'Schattenflut', icon: '🌊',
            text: 'Schattenruf erweckt alle Seelen im Umkreis von 600 – die Diener halten dafür nur 8 s.',
            abilityMods: [{ target: 'shadowCall', set: { radius: 600, duration: 8 } }],
          },
          {
            id: 'na_forge', name: 'Seelenschmiede', icon: '⚒️',
            text: 'Jeder 10. erweckte Diener ruft zusätzlich einen Schattenkoloss mit Rundumschlag herbei (20 s).',
            effects: [{ on: 'servantRaised', every: 10, do: { type: 'conjure', def: 'shadowColossus', count: 1, duration: 20, at: 'ally' } }],
          },
        ],
      ],
    },
    {
      id: 'shadowWarrior', name: 'Schattenkrieger', icon: '🗡️', color: '#5b2a9e',
      description: 'Eigener Kampf mit Schattenklingen, Unsichtbarkeit und schnellen Schritten.',
      tiers: [
        [
          P('nw_edge', 'Schattenschliff', '🔪', '+{v} % Schaden', 2, stat('damage', 0.02)),
          P('nw_swift', 'Schattenschnelle', '⏩', '+{v} % Angriffsgeschwindigkeit', 2, stat('attackSpeed', 0.02)),
        ],
        [
          { id: 'nw_veil', name: 'Nachtschleier', icon: '🌫️', text: 'Nach dem Schattenschritt bist du 1,5 s unsichtbar – normale Gegner verlieren dich.', effects: [{ on: 'cast', if: { ability: 'shadowStep' }, do: { type: 'invisible', duration: 1.5 } }] },
          { id: 'nw_drain', name: 'Lebensentzug', icon: '🧛', text: '+4 % Lebensraub.', stats: { lifesteal: 0.04 } },
          {
            id: 'nw_trail', name: 'Schattenspur', icon: '🛤️',
            text: 'Schattenschritt hinterlässt eine Spur aus Schattenrauch, die Gegner verletzt und verlangsamt.',
            effects: [{ on: 'cast', if: { ability: 'shadowStep' }, do: { type: 'trail', count: 4, zone: { radius: 40, duration: 2, interval: 0.5, damage: 10, element: 'shadow', effects: { slow: { factor: 0.6, duration: 1 } }, visual: 'curse', color: '#5b2a9e' } } }],
          },
        ],
        [
          P('nw_deadly', 'Tödlicher Schatten', '💀', '+{v} % Krit-Chance', 2, stat('critChance', 0.02)),
          P('nw_nimble', 'Flinke Schatten', '👟', '+{v} % Bewegung', 3, stat('moveSpeed', 0.03)),
        ],
        [
          { id: 'nw_double', name: 'Doppelschritt', icon: '⏭️', text: 'Schattenschritt hat 2 Aufladungen.', abilityMods: [{ target: 'shadowStep', add: { charges: 2 } }] },
          {
            id: 'nw_ambush', name: 'Hinterhalt', icon: '🗡️',
            text: 'Nach dem Schattenschritt ist dein nächster Normalangriff garantiert kritisch und richtet +100 % Krit-Schaden an.',
            abilityMods: [{ target: 'shadowStep', add: { nextAttackCrit: true, nextAttackCritBonus: 1 } }],
          },
          {
            id: 'nw_soulBlade', name: 'Seelenklinge', icon: '⚔️',
            text: 'Seelenraub: Tötest du einen Gegner mit dem Normalangriff, erhältst du 2 % Leben und 3 Mana.',
            effects: [{ on: 'kill', if: { source: 'basic' }, do: [{ type: 'heal', fraction: 0.02 }, { type: 'mana', amount: 3 }] }],
          },
        ],
        [
          P('nw_nightBlade', 'Nachtklinge', '🌙', '+{v} % Krit-Schaden', 4, stat('critDamage', 0.04)),
          P('nw_armor', 'Schattenrüstung', '🛡️', '+{v} Rüstung', 1, stat('armor', 1)),
        ],
        [
          {
            id: 'nw_dance', name: 'Schattentanz', icon: '💃',
            text: 'Kritische Treffer verkürzen die Abklingzeit des Schattenschritts um 1 s (höchstens 2 s pro Sekunde), und jeder Schattenschritt lässt 2 s einen kämpfenden Schattenklon zurück.',
            effects: [
              { on: 'crit', capPerSecond: 2, do: { type: 'reduceCooldowns', ability: 'shadowStep', seconds: 1 } },
              { on: 'cast', if: { ability: 'shadowStep' }, do: { type: 'conjure', def: 'shadowClone', count: 1, duration: 2, at: 'player' } },
            ],
          },
          {
            id: 'nw_nightBlades', name: 'Klingen der Nacht', icon: '🌙',
            text: 'Jeder 4. Normalangriff wirft zusätzlich 3 Schattenklingen im Fächer (je 80 % Angriffsschaden).',
            effects: [{ on: 'basicAttack', every: 4, do: { type: 'projectile', count: 3, spread: 30, ofBasic: 0.8, element: 'shadow', spec: { kind: 'shadowBlade', speed: 700, radius: 6, range: 500, pierce: 1 } } }],
          },
          {
            id: 'nw_lone', name: 'Einsamer Schatten', icon: '🌑',
            text: 'Du erweckst keine Diener mehr. Dafür +4 % Schaden pro freiem Dienerplatz von Schattenruf, und Seelen heilen dich beim Darüberlaufen um 2 %.',
            stats: { noServants: 1, soulHeal: 0.02 },
            conditional: [{ stats: { damage: 0.04 }, scale: { by: 'freeServantSlots', per: 1, max: 12 } }],
          },
        ],
      ],
    },
    {
      id: 'ruler', name: 'Herrscher', icon: '👑', color: '#b98bff',
      description: 'Flüche, Auren und Kontrolle über Leben und Tod.',
      tiers: [
        [
          P('nr_lore', 'Dunkle Gelehrsamkeit', '📜', '+{v} % max. Mana', 3, stat('mana', 0.03)),
          P('nr_curseLore', 'Fluchkunde', '🕸️', '+{v} % Fluchdauer', 4, stat('markDuration', 0.04)),
        ],
        [
          {
            id: 'nr_weakness', name: 'Schwächefluch', icon: '🥀',
            text: 'Herrscherhand verflucht getroffene Gegner 4 s: Sie verursachen 15 % weniger Schaden.',
            abilityMods: [{ target: 'rulersHand', add: { effects: { mark: { id: 'weakness', duration: 4, taken: 1, dealt: 0.85, color: '#b98bff' } } } }],
          },
          { id: 'nr_soulMana', name: 'Seelenmana', icon: '💧', text: 'Jeder erweckte Diener gibt dir 5 Mana.', effects: [{ on: 'servantRaised', do: { type: 'mana', amount: 5 } }] },
          { id: 'nr_choke', name: 'Würgegriff', icon: '✊', text: 'Herrscherhand zieht Gegner zu dir heran, statt sie wegzustoßen.', abilityMods: [{ target: 'rulersHand', add: { pullIn: true } }] },
        ],
        [
          P('nr_wellspring', 'Manaquelle', '⛲', '+{v} % Manaregeneration', 4, stat('manaRegen', 0.04)),
          P('nr_deepCurse', 'Tiefe Flüche', '🔮', '+{v} % Schaden gegen verfluchte Gegner', 3, { damageMods: [{ if: { targetStatus: CURSED }, mult: 1.03 }] }),
        ],
        [
          {
            id: 'nr_dread', name: 'Grauen', icon: '😱',
            text: 'Eine Aura des Grauens (Radius 200) verlangsamt Gegner um 15 %.',
            auras: [{ radius: 200, interval: 0.5, effects: { slow: { factor: 0.85, duration: 0.8 } }, color: '#8f6bff' }],
          },
          {
            id: 'nr_damnation', name: 'Verdammnis', icon: '⚰️',
            text: 'Verfluchte Gegner hinterlassen beim Tod eine zusätzliche Seele.',
            effects: [{ on: 'enemyDeath', if: { targetStatus: CURSED }, do: { type: 'souls', count: 1 } }],
          },
          {
            id: 'nr_subjugate', name: 'Unterwerfung', icon: '⛓️',
            text: 'Diener aus Elite-Seelen sind doppelt so stark und halten doppelt so lange.',
            effects: [{ on: 'servantRaised', if: { allyCategory: 'elite' }, do: { type: 'allyBuff', power: 2, lifeMult: 2, scale: 1.2 } }],
          },
        ],
        [
          P('nr_dominion', 'Herrschaft', '⏳', '−{v} % Abklingzeiten', 2, stat('cooldown', 0.02)),
          P('nr_darkPower', 'Dunkle Kraft', '✨', '+{v} % Magieschaden', 2, stat('damage', 0.02)),
        ],
        [
          {
            id: 'nr_eternal', name: 'Ewiger Monarch', icon: '👑',
            text: 'Stirbt ein verfluchter Gegner durch dich, verkürzen sich alle Abklingzeiten um 0,5 s (höchstens 1,5 s pro Sekunde).',
            effects: [{ on: 'kill', if: { targetStatus: CURSED }, capPerSecond: 3, do: { type: 'reduceCooldowns', seconds: 0.5 } }],
          },
          {
            id: 'nr_crown', name: 'Seelenkrone', icon: '💠',
            text: 'Kills sammeln Seelen, die um dich kreisen (höchstens 10): je Seele −2 % erlittener Schaden. Wirst du getroffen, explodiert eine davon (Radius 90, 40 Schaden).',
            stacks: { id: 'crown', label: 'Seelenkrone', color: '#8f6bff', orbit: '#8f6bff', on: ['kill', 'allyKill'], max: 10, perStack: { damageTaken: -0.02 }, consumeOn: 'hurt', onConsume: { type: 'nova', radius: 90, damage: 40, element: 'shadow', color: '#8f6bff' } },
          },
          {
            id: 'nr_deathMarch', name: 'Totenmarsch', icon: '🚶',
            text: 'Gegner, die in deiner Nähe sterben (Umkreis 220), erheben sich mit 25 % Chance als Schattendiener (15 s).',
            effects: [{ on: 'enemyDeath', if: { nearPlayer: 220, chance: 0.25 }, do: { type: 'raiseFrom', duration: 15 } }],
          },
        ],
      ],
    },
  ];

  const beastmaster = [
    {
      id: 'pack', name: 'Rudel', icon: '🐺', color: '#ffb36b',
      description: 'Eine stärkere Bestie, mehr Wölfe und ein Rudel, das zusammenhält.',
      tiers: [
        [
          P('bp_bond', 'Starke Bande', '🤝', '+{v} % Bestienschaden', 3, stat('beastDamage', 0.03)),
          P('bp_fur', 'Dickes Fell', '🐻', '+{v} % Bestienleben', 4, stat('beastHp', 0.04)),
        ],
        [
          { id: 'bp_leader', name: 'Rudelführer', icon: '🐾', text: 'Rudelruf ruft einen Wolf mehr.', abilityMods: [{ target: 'packCall', add: { count: 1 } }] },
          { id: 'bp_loyal', name: 'Treuer Gefährte', icon: '🛡️', text: 'Deine Bestie fängt 20 % des Schadens ab, den du erleidest.', stats: { beastShare: 0.2 } },
          {
            id: 'bp_instinct', name: 'Schutzinstinkt', icon: '⚡',
            text: 'Fällst du unter 40 % Leben, eilt deine Bestie zu dir und betäubt Gegner um dich 1 s (20 s Abklingzeit).',
            effects: [{ on: 'hpBelow', threshold: 0.4, cooldown: 20, do: [{ type: 'beastRecall' }, { type: 'nova', radius: 150, effects: { stun: { duration: 1 } }, color: '#ffb36b' }] }],
          },
        ],
        [
          P('bp_alpha', 'Alphablut', '🩸', '+{v} % Angriffsgeschwindigkeit der Bestie', 3, stat('beastAttackSpeed', 0.03)),
          P('bp_prey', 'Gemeinsame Beute', '🎯', '+{v} % eigener Schaden gegen das Ziel deiner Bestie', 2, { damageMods: [{ if: { beastFocus: true }, mult: 1.02 }] }),
        ],
        [
          {
            id: 'bp_warBeast', name: 'Kriegsbestie', icon: '⚔️',
            text: 'Deine Bestie trägt Rüstungsteile: +30 % Rüstung.',
            stats: { beastArmor: 0.3 },
          },
          { id: 'bp_return', name: 'Wiederkehr', icon: '🔁', text: 'Fällt deine Bestie, kehrt sie nach 3 statt 10 s zurück.', stats: { beastRespawn: -7 } },
          { id: 'bp_twin', name: 'Zwillingsbestie', icon: '🐺', text: 'Eine zweite, kleinere Bestie kämpft an deiner Seite. Dafür verursachen beide 30 % weniger Schaden.', stats: { extraBeast: 1, beastDamage: -0.3 } },
        ],
        [
          P('bp_bite', 'Brutale Bisse', '🦷', '+{v} % Krit-Schaden der Bestie', 4, stat('beastCritDamage', 0.04)),
          P('bp_primal', 'Urkraft', '💪', '+{v} % Bestienleben', 3, stat('beastHp', 0.03)),
        ],
        [
          {
            id: 'bp_ancient', name: 'Uralte Bestie', icon: '🦣',
            text: 'Jeder Kill in der Welle (von dir oder deinen Verbündeten) lässt deine Bestie wachsen: +5 % Größe und Schaden pro Kill, bis +50 %. Zum Wellenende schrumpft sie wieder.',
            stacks: { id: 'ancient', label: 'Uralte Bestie', color: '#ffb36b', on: ['kill', 'allyKill'], max: 10, perStack: { beastDamage: 0.05, beastScale: 0.05 }, resetOn: 'waveEnd' },
          },
          {
            id: 'bp_soulBond', name: 'Seelenbund', icon: '💞',
            text: 'Du und deine Bestie teilt Schaden und Heilung je zur Hälfte. Sie fällt nicht, solange du lebst.',
            stats: { beastSoulBond: 1 },
          },
          {
            id: 'bp_packStorm', name: 'Rudelsturm', icon: '🌪️',
            text: 'Alle 15 s stürmen 5 Rudelwölfe für 6 s mit dir in den Kampf.',
            effects: [{ on: 'interval', every: 15, do: { type: 'conjure', def: 'packWolf', count: 5, duration: 6, at: 'player' } }],
          },
        ],
      ],
    },
    {
      id: 'hunt', name: 'Jagd', icon: '🏹', color: '#c9a26a',
      description: 'Peitsche, Speer und Beute – gemeinsam mit der Bestie jagen.',
      tiers: [
        [
          P('bh_blood', 'Jägerblut', '🩸', '+{v} % Schaden', 2, stat('damage', 0.02)),
          P('bh_whip', 'Lange Peitsche', '〰️', '+{v} % Reichweite deiner Peitsche', 4, { abilityMods: [{ target: '@melee', mult: { range: 0.04 } }] }),
        ],
        [
          {
            id: 'bh_mark', name: 'Beute markieren', icon: '🎯',
            text: 'Normalangriffe markieren das Ziel 4 s: Deine Bestie verursacht daran 25 % mehr Schaden.',
            effects: [{ on: 'hit', if: { source: 'basic' }, do: { type: 'mark', id: 'prey', duration: 4, taken: 1, color: '#ffb36b' } }],
            allyDamageMods: [{ if: { allyKind: 'beast', targetStatus: 'prey' }, mult: 1.25 }],
          },
          { id: 'bh_crack', name: 'Peitschenknall', icon: '💥', text: 'Jeder 3. Treffer deines Normalangriffs betäubt 0,3 s.', effects: [{ on: 'hit', if: { source: 'basic' }, every: 3, do: { type: 'status', effects: { stun: { duration: 0.3 } } } }] },
          { id: 'bh_spear', name: 'Durchbohrender Speer', icon: '📌', text: 'Speerwurf: −1,5 s Abklingzeit und Blutung (12/s für 3 s).', abilityMods: [{ target: 'spearThrow', add: { cooldown: -1.5, effects: { bleed: { dps: 12, duration: 3 } } } }] },
        ],
        [
          P('bh_instinct', 'Jagdinstinkt', '👁️', '+{v} % Krit-Chance', 2, stat('critChance', 0.02)),
          P('bh_hand', 'Flinke Hand', '✋', '+{v} % Angriffsgeschwindigkeit', 2, stat('attackSpeed', 0.02)),
        ],
        [
          {
            id: 'bh_pincer', name: 'Zangenangriff', icon: '🦀',
            text: 'Triffst du einen Gegner, springt deine Bestie sofort auf dasselbe Ziel (60 % Angriffsschaden, 4 s Abklingzeit).',
            effects: [{ on: 'hit', cooldown: 4, do: { type: 'beastCommand', ofBasic: 0.6, radius: 50 } }],
          },
          {
            id: 'bh_bloodTrail', name: 'Blutspur', icon: '🩸',
            text: 'Blutende Gegner erleiden 15 % mehr Schaden – von dir und deinen Verbündeten.',
            damageMods: [{ if: { targetStatus: 'bleed' }, mult: 1.15 }],
            allyDamageMods: [{ if: { targetStatus: 'bleed' }, mult: 1.15 }],
          },
          { id: 'bh_fever', name: 'Jagdfieber', icon: '🔥', text: 'Jeder Kill gibt 3 s +10 % Bewegung (stapelt bis 3-mal).', effects: [{ on: 'kill', do: { type: 'buff', id: 'huntFever', stats: { moveSpeed: 0.1 }, duration: 3, maxStacks: 3 } }] },
        ],
        [
          P('bh_fang', 'Reißzahn', '🦷', '+{v} % Krit-Schaden', 4, stat('critDamage', 0.04)),
          P('bh_stalk', 'Pirschgang', '👣', '+{v} % Bewegung', 2, stat('moveSpeed', 0.02)),
        ],
        [
          {
            id: 'bh_duo', name: 'Tödliches Gespann', icon: '🤝',
            text: 'Jeder 4. Treffer von dir oder deinen Verbündeten löst einen gemeinsamen Angriff aus (200 % Angriffsschaden am Ziel).',
            meters: [{ id: 'duo', label: 'Gespann', color: '#c9a26a', max: 4, gain: { on: ['hit', 'allyHit'], amount: 1 }, onFull: { type: 'explode', at: 'target', radius: 25, ofBasic: 2, color: '#ffb36b' } }],
          },
          { id: 'bh_apex', name: 'Spitzenjäger', icon: '🦅', text: '+40 % Schaden gegen Gegner mit über 80 % Leben.', damageMods: [{ if: { targetHpAbove: 0.8 }, mult: 1.4 }] },
          {
            id: 'bh_horn', name: 'Jagdhorn', icon: '📯',
            text: 'Kills (auch die deiner Verbündeten) laden das Jagdhorn. Bei 20 Ladungen geraten deine Bestie und alle Wölfe 6 s in Wut: +50 % Schaden, +30 % Tempo.',
            meters: [{ id: 'horn', label: 'Jagdhorn', color: '#d9b38c', max: 20, gain: { on: ['kill', 'allyKill'], amount: 1 }, onFull: [{ type: 'buff', id: 'huntHorn', stats: { beastDamage: 0.5, beastSpeed: 0.3, minionDamage: 0.5, minionSpeed: 0.3 }, duration: 6 }, { type: 'text', text: 'Jagdhorn!' }] }],
          },
        ],
      ],
    },
    {
      id: 'primal', name: 'Urinstinkt', icon: '🌿', color: '#7bd36a',
      description: 'Wildheit, Blut und die Verwandlung in eine Bestie.',
      tiers: [
        [
          P('bu_untamed', 'Ungezähmt', '🐗', '+{v} % Schaden', 2, stat('damage', 0.02)),
          P('bu_tough', 'Zäh', '❤️', '+{v} % Leben', 3, stat('hp', 0.03)),
        ],
        [
          {
            id: 'bu_roar', name: 'Urschrei', icon: '🦁',
            text: 'Beim Befehl „Fass!“ stößt du einen Schrei aus, der Gegner um dich zurückschleudert.',
            effects: [{ on: 'cast', if: { ability: 'sicEm' }, do: { type: 'nova', radius: 150, damage: 15, knockback: 500, color: '#7bd36a' } }],
          },
          { id: 'bu_lifeBond', name: 'Lebensband', icon: '💚', text: 'Kills deiner Bestie heilen dich um 2 %.', effects: [{ on: 'allyKill', if: { allyKind: 'beast' }, do: { type: 'heal', fraction: 0.02 } }] },
          { id: 'bu_senses', name: 'Raubtiersinne', icon: '👃', text: '+10 % Bewegung, solange Gegner in 200 px sind.', conditional: [{ if: { enemiesNear: { radius: 200, min: 1 } }, stats: { moveSpeed: 0.1 } }] },
        ],
        [
          P('bu_bloodlust', 'Blutgier', '🧛', '+{v} % Lebensraub', 1, stat('lifesteal', 0.01)),
          P('bu_rend', 'Reißende Wunden', '🩸', '+{v} % Blutungsschaden', 3, stat('bleedDamage', 0.03)),
        ],
        [
          { id: 'bu_wildBlood', name: 'Wildes Blut', icon: '😤', text: 'Unter 50 % Leben greifen du und deine Bestie 15 % schneller an.', conditional: [{ if: { hpBelow: 0.5 }, stats: { attackSpeed: 0.15, beastAttackSpeed: 0.15 } }] },
          { id: 'bu_thornFur', name: 'Dornenfell', icon: '🌵', text: 'Deine Bestie wirft 20 % des erlittenen Schadens auf den Angreifer zurück.', stats: { beastThorns: 0.2 } },
          { id: 'bu_instinct', name: 'Instinkt', icon: '⚡', text: '„Fass!“: −20 % Abklingzeit.', abilityMods: [{ target: 'sicEm', mult: { cooldown: -0.2 } }] },
        ],
        [
          P('bu_nature', 'Naturgewalt', '🌪️', '+{v} % Fähigkeitsschaden', 3, stat('abilityDamage', 0.03)),
          P('bu_recovery', 'Erholung', '💚', '+{v} % max. Leben pro Sekunde', 0.2, stat('hpRegen', 0.002)),
        ],
        [
          { id: 'bu_beastForm', name: 'Bestienform', icon: '🐺', text: 'Neue Fähigkeit: Du verwandelst dich 8 s in eine wilde Bestie – Klauenhiebe, +30 % Tempo, Lebensraub. Dein Wolf kämpft weiter.', grants: 'beastForm' },
          {
            id: 'bu_callWild', name: 'Ruf der Wildnis', icon: '🌲',
            text: 'Besiegte Gegner (keine Bosse) schließen sich dir mit 5 % Chance für 10 s als Verbündete an.',
            effects: [{ on: 'enemyDeath', if: { notCategories: ['boss', 'miniboss'], chance: 0.05 }, do: { type: 'raiseFrom', duration: 10, look: 'wild' } }],
          },
          { id: 'bu_bloodMoon', name: 'Blutmond', icon: '🌕', text: 'Blutungen von dir und deinen Verbündeten stapeln sich bis 3-mal und heilen dich um 15 % ihres Schadens.', stats: { bleedStacks: 3, bleedLeech: 0.15 } },
        ],
      ],
    },
  ];

  // ---------- Geistfüchsin „Mondschweif“ (0.5 C Teil 4b, Katalog docs/talentkatalog-0.5-geistfuechsin.md) ----------
  // Texte über G.t mit festen Schlüsseln (prüfbar in tests/i18n): talent.<id ohne Unterstrich>.name / .text
  // (ff_sparkStrike → talent.ffSparkStrike), talentTree.<baum>.name / .text in lang/de.js.
  // FT = Talent mit Auswahl (E2/E4/E6), FP = Punkte-Talent (E1/E3/E5, {v} im Text = Wert × Punkte).
  // Farben: nur Türkis/Eis (#5fe6ff, #5fe3f0, #9fe9f5) und Mondlicht (#c9d4ff), Element 'spirit' = Geistfeuer.
  const FT = (id, nm, tx, icon, rest) => ({
    id, icon,
    get name() { return nm(); },
    get text() { return tx(); },
    ...rest,
  });
  const FP = (id, nm, tx, icon, valuePerPoint, perPoint) => ({
    id, icon,
    get name() { return nm(); },
    get text() { return tx(); },
    valuePerPoint, perPoint,
  });
  const FOX_SPARK = { kind: 'foxfireSmall', speed: 520, radius: 5, range: 720, homing: 7, element: 'spirit' }; // wie classes.js foxspirit.tails.extraShot
  const FOX_CONFUSE = { duration: 2, eliteFactor: 0.5, hit: 10, every: 1, seekRange: 320, bossSlow: { factor: 0.6, duration: 1 } }; // wie Mondbann (abilities.js), Dauer 2 s

  const foxspirit = [
    {
      id: 'foxfire', icon: '🔷', color: '#5fe6ff',
      get name() { return G.t('talentTree.foxfire.name'); },
      get description() { return G.t('talentTree.foxfire.text'); },
      tiers: [
        [
          FP('ff_sparkStrike', () => G.t('talent.ffSparkStrike.name'), () => G.t('talent.ffSparkStrike.text'), '✨', 2, stat('spiritDamage', 0.02)),
          FP('ff_burnGlow', () => G.t('talent.ffBurnGlow.name'), () => G.t('talent.ffBurnGlow.text'), '🔷', 5, stat('burnDamage', 0.05)),
        ],
        [
          FT('ff_sparkRain', () => G.t('talent.ffSparkRain.name'), () => G.t('talent.ffSparkRain.text'), '🌠', { effects: [{ on: 'basicAttack', if: { chance: 0.15 }, do: { type: 'projectile', ofBasic: 0.5, spec: FOX_SPARK } }] }),
          FT('ff_emberMantle', () => G.t('talent.ffEmberMantle.name'), () => G.t('talent.ffEmberMantle.text'), '🛡️', { conditional: [{ if: { enemiesNear: { radius: 200, status: 'burn', min: 1 } }, stats: { damageTaken: -0.08 } }] }),
          FT('ff_burningPrey', () => G.t('talent.ffBurningPrey.name'), () => G.t('talent.ffBurningPrey.text'), '💧', { effects: [{ on: 'kill', if: { targetStatus: 'burn' }, do: { type: 'mana', amount: 5 } }] }),
        ],
        [
          FP('ff_flicker', () => G.t('talent.ffFlicker.name'), () => G.t('talent.ffFlicker.text'), '🕯️', 3, { critMods: [{ if: { targetStatus: 'burn' }, add: 0.03 }] }),
          FP('ff_wideGlow', () => G.t('talent.ffWideGlow.name'), () => G.t('talent.ffWideGlow.text'), '⭕', 4, { abilityMods: [{ target: 'spiritEmber', mult: { pulseRadius: 0.04 } }] }),
        ],
        [
          FT('ff_willoRing', () => G.t('talent.ffWilloRing.name'), () => G.t('talent.ffWilloRing.text'), '🔆', { grants: 'willoRing' }),
          FT('ff_swiftFur', () => G.t('talent.ffSwiftFur.name'), () => G.t('talent.ffSwiftFur.text'), '🧣', { effects: [{ on: 'cast', if: { ability: 'foxTrail' }, do: { type: 'shield', fraction: 0.06, duration: 5 } }] }),
          FT('ff_glimmerTrail', () => G.t('talent.ffGlimmerTrail.name'), () => G.t('talent.ffGlimmerTrail.text'), '〰️', { abilityMods: [{ target: 'foxTrail', add: { trailDuration: 1, trailRadius: 10 } }] }),
        ],
        [
          FP('ff_smolder', () => G.t('talent.ffSmolder.name'), () => G.t('talent.ffSmolder.text'), '🌫️', 3, stat('burnDamage', 0.03)),
          FP('ff_blaze', () => G.t('talent.ffBlaze.name'), () => G.t('talent.ffBlaze.text'), '⏱️', 3, { abilityMods: [{ target: 'foxTrail', mult: { cooldown: -0.03 } }] }),
        ],
        [
          FT('ff_willoSwarm', () => G.t('talent.ffWilloSwarm.name'), () => G.t('talent.ffWilloSwarm.text'), '🌟', { effects: [{ on: 'basicAttack', every: 5, do: { type: 'projectile', count: 3, spread: 40, ofBasic: 0.6, spec: FOX_SPARK } }] }),
          FT('ff_burnStack', () => G.t('talent.ffBurnStack.name'), () => G.t('talent.ffBurnStack.text'), '🔹', {
            stats: { burnStacks: 4 },
            effects: [{ on: 'statusApplied', if: { targetStacks: { status: 'burn', min: 4 } }, do: [{ type: 'explode', radius: 90, damage: 70, element: 'spirit', color: '#5fe6ff' }, { type: 'clearStatus', status: 'burn' }] }],
          }),
          FT('ff_longGlow', () => G.t('talent.ffLongGlow.name'), () => G.t('talent.ffLongGlow.text'), '🕯️', { abilityMods: [{ target: 'spiritEmber', add: { duration: 6 }, mult: { pulseRadius: 0.2, cooldown: 0.3 } }] }), // healMax bleibt unverändert
          FT('ff_willoStorm', () => G.t('talent.ffWilloStorm.name'), () => G.t('talent.ffWilloStorm.text'), '🌀', {
            ultimate: true, variantOf: 'foxAwaken',
            abilityMods: [{ target: 'foxAwaken', add: { duration: 2, basicOverride: { count: 2 } } }],
            effects: [{ on: 'interval', every: 1.2, if: { buff: 'foxAwaken' }, do: { type: 'nova', radius: 160, damage: 30, element: 'spirit', effects: { burn: { dps: 10, duration: 2 } }, fx: 'brushRing', color: '#5fe6ff' } }],
          }),
        ],
      ],
    },
    {
      id: 'trickery', icon: '🌙', color: '#c9d4ff',
      get name() { return G.t('talentTree.trickery.name'); },
      get description() { return G.t('talentTree.trickery.text'); },
      tiers: [
        [
          FP('tr_moonWeb', () => G.t('talent.trMoonWeb.name'), () => G.t('talent.trMoonWeb.text'), '🕸️', 4, stat('confuseDuration', 0.04)),
          FP('tr_nimblePaws', () => G.t('talent.trNimblePaws.name'), () => G.t('talent.trNimblePaws.text'), '🐾', 2, stat('moveSpeed', 0.02)),
        ],
        [
          FT('tr_confusedHate', () => G.t('talent.trConfusedHate.name'), () => G.t('talent.trConfusedHate.text'), '🎯', { damageMods: [{ if: { targetStatus: 'confuse' }, mult: 1.15 }] }),
          FT('tr_mistFur', () => G.t('talent.trMistFur.name'), () => G.t('talent.trMistFur.text'), '🌫️', { effects: [{ on: 'damaged', if: { chance: 0.1 }, do: { type: 'block', text: 'Abgewehrt!' } }] }),
          FT('tr_moonHarvest', () => G.t('talent.trMoonHarvest.name'), () => G.t('talent.trMoonHarvest.text'), '💧', { effects: [{ on: 'kill', if: { targetStatus: 'confuse' }, do: { type: 'mana', amount: 3 } }] }),
        ],
        [
          FP('tr_deepConfusion', () => G.t('talent.trDeepConfusion.name'), () => G.t('talent.trDeepConfusion.text'), '🌀', 5, { abilityMods: [{ target: 'moonBan', mult: { 'effects.confuse.hit': 0.05 } }] }),
          FP('tr_longNight', () => G.t('talent.trLongNight.name'), () => G.t('talent.trLongNight.text'), '🌃', 2, { abilityMods: [{ target: 'moonBan', mult: { cooldown: -0.02 } }] }),
        ],
        [
          FT('tr_mirage', () => G.t('talent.trMirage.name'), () => G.t('talent.trMirage.text'), '🪞', {
            grants: 'foxMirage',
            effects: [{ on: 'allyExpired', if: { allyDef: 'foxMirage' }, do: { type: 'explode', at: 'ally', radius: 140, damage: 90, element: 'spirit', color: '#9fe9f5' } }],
          }),
          FT('tr_afterimage', () => G.t('talent.trAfterimage.name'), () => G.t('talent.trAfterimage.text'), '👻', { effects: [{ on: 'cast', if: { ability: 'foxTrail' }, do: { type: 'invulnerable', duration: 0.6 } }] }),
          FT('tr_moonPath', () => G.t('talent.trMoonPath.name'), () => G.t('talent.trMoonPath.text'), '🛤️', { abilityMods: [{ target: 'foxTrail', add: { cooldown: -2 } }] }),
        ],
        [
          FP('tr_denseFog', () => G.t('talent.trDenseFog.name'), () => G.t('talent.trDenseFog.text'), '☁️', 4, { abilityMods: [{ target: 'moonBan', mult: { radius: 0.04 } }] }),
          FP('tr_masterDeception', () => G.t('talent.trMasterDeception.name'), () => G.t('talent.trMasterDeception.text'), '🎭', 3, stat('abilityDamage', 0.03)),
        ],
        [
          FT('tr_contagiousMadness', () => G.t('talent.trContagiousMadness.name'), () => G.t('talent.trContagiousMadness.text'), '😵', { effects: [{ on: 'enemyDeath', if: { targetStatus: 'confuse' }, do: { type: 'explode', at: 'target', radius: 120, damage: 0, effects: { confuse: FOX_CONFUSE }, color: '#c9d4ff' } }] }),
          FT('tr_mirroredLight', () => G.t('talent.trMirroredLight.name'), () => G.t('talent.trMirroredLight.text'), '🌗', { effects: [{ on: 'cast', if: { ability: 'moonBan' }, do: { type: 'recast', damageMult: 0.6 } }] }),
          FT('tr_mistForm', () => G.t('talent.trMistForm.name'), () => G.t('talent.trMistForm.text'), '👤', { effects: [{ on: 'cast', if: { ability: 'foxTrail' }, do: { type: 'invisible', duration: 2 } }] }),
          FT('tr_thousandMirages', () => G.t('talent.trThousandMirages.name'), () => G.t('talent.trThousandMirages.text'), '🪞', {
            ultimate: true, variantOf: 'foxAwaken',
            abilityMods: [{ target: 'foxAwaken', add: { duration: 2 } }],
            effects: [
              { on: 'interval', every: 1.5, if: { buff: 'foxAwaken' }, do: { type: 'conjure', def: 'foxMirageSmall', count: 1, duration: 3, at: 'player', offset: 110 } },
              { on: 'allyExpired', if: { allyDef: 'foxMirageSmall' }, do: { type: 'explode', at: 'ally', radius: 100, damage: 60, element: 'spirit', color: '#9fe9f5' } },
            ],
          }),
        ],
      ],
    },
    {
      id: 'awakening', icon: '🦊', color: '#9fe9f5',
      get name() { return G.t('talentTree.awakening.name'); },
      get description() { return G.t('talentTree.awakening.text'); },
      tiers: [
        [
          FP('aw_spiritHunger', () => G.t('talent.awSpiritHunger.name'), () => G.t('talent.awSpiritHunger.text'), '🌙', 4, { stats: { tailEnergy: 0.04 } }),
          FP('aw_patientCharge', () => G.t('talent.awPatientCharge.name'), () => G.t('talent.awPatientCharge.text'), '⌛', 4, { abilityMods: [{ target: 'spiritOrb', mult: { chargeTime: -0.04 } }] }),
        ],
        [
          FT('aw_tailStrike', () => G.t('talent.awTailStrike.name'), () => G.t('talent.awTailStrike.text'), '🌀', { abilityMods: [{ target: 'tailWhip', add: { hits: 1 } }] }),
          FT('aw_roarShield', () => G.t('talent.awRoarShield.name'), () => G.t('talent.awRoarShield.text'), '🛡️', { effects: [{ on: 'cast', if: { ability: 'foxRoar' }, do: { type: 'shield', fraction: 0.1, duration: 5 } }] }),
          FT('aw_tailHead', () => G.t('talent.awTailHead.name'), () => G.t('talent.awTailHead.text'), '🏁', { stats: { tailStart: 1 } }),
        ],
        [
          FP('aw_moonOrb', () => G.t('talent.awMoonOrb.name'), () => G.t('talent.awMoonOrb.text'), '🌕', 8, { abilityMods: [{ target: 'spiritOrb', mult: { damage: 0.08, splashRadius: 0.03 } }] }),
          FP('aw_tailSwirl', () => G.t('talent.awTailSwirl.name'), () => G.t('talent.awTailSwirl.text'), '💫', 4, { abilityMods: [{ target: 'tailWhip', mult: { range: 0.04 } }, { target: 'foxRoar', mult: { range: 0.04 } }] }),
        ],
        [
          FT('aw_heavyOrb', () => G.t('talent.awHeavyOrb.name'), () => G.t('talent.awHeavyOrb.text'), '💠', {
            abilityMods: [{ target: 'spiritOrb', add: { onImpact: { type: 'zone', at: 'point', radius: 110, duration: 3, interval: 0.5, damage: 8, element: 'spirit', effects: { burn: { dps: 10, duration: 2 } }, visual: 'ice', color: '#5fe6ff' } } }],
          }),
          FT('aw_tailMantle', () => G.t('talent.awTailMantle.name'), () => G.t('talent.awTailMantle.text'), '🧥', { effects: [{ on: 'cast', if: { ability: 'foxAwaken' }, do: { type: 'shield', fraction: 0.25, duration: 8 } }] }),
          FT('aw_afterglow', () => G.t('talent.awAfterglow.name'), () => G.t('talent.awAfterglow.text'), '✨', { abilityMods: [{ target: 'foxAwaken', add: { tailsAfter: 2 } }] }),
        ],
        [
          FP('aw_longTransform', () => G.t('talent.awLongTransform.name'), () => G.t('talent.awLongTransform.text'), '⏳', 0.25, { abilityMods: [{ target: 'foxAwaken', add: { duration: 0.25 } }] }),
          FP('aw_awakenedPower', () => G.t('talent.awAwakenedPower.name'), () => G.t('talent.awAwakenedPower.text'), '⚡', 3, { conditional: [{ if: { buff: 'foxAwaken' }, stats: { damage: 0.03 } }] }),
        ],
        [
          FT('aw_stormTails', () => G.t('talent.awStormTails.name'), () => G.t('talent.awStormTails.text'), '🌩️', { effects: [{ on: 'tailGained', do: { type: 'nova', radius: 140, damage: 40, element: 'spirit', fx: 'brushRing', color: '#5fe6ff' } }] }),
          FT('aw_boundMoon', () => G.t('talent.awBoundMoon.name'), () => G.t('talent.awBoundMoon.text'), '🌑', { abilityMods: [{ target: 'spiritOrb', add: { tailMax: -4 }, mult: { damage: 1.6, cooldown: 0.5 } }] }),
          FT('aw_earlyMoonrise', () => G.t('talent.awEarlyMoonrise.name'), () => G.t('talent.awEarlyMoonrise.text'), '🌅', { abilityMods: [{ target: 'foxAwaken', add: { tailMin: -2, tailMax: -2, duration: -3 } }] }),
          FT('aw_moonEclipse', () => G.t('talent.awMoonEclipse.name'), () => G.t('talent.awMoonEclipse.text'), '🌘', {
            ultimate: true, variantOf: 'foxAwaken',
            abilityMods: [{ target: 'foxAwaken', add: { duration: 2, cooldownRate: 0.25, sky: 'eclipse' } }], // 4c: 0.5 → 0.25
            effects: [{ on: 'interval', every: 1, if: { buff: 'foxAwaken' }, do: { type: 'statusAll', effects: { slow: { factor: 0.65, duration: 1.2 } } } }],
          }),
        ],
      ],
    },
  ];

  // ---------- Paladin (0.9 P3, Bauplan docs/patch-0.9-paladin-plan.md Abschnitt 6.2) ----------
  // Texte über G.t wie bei der Füchsin: talent.<id ohne Unterstrich>.name / .text, talentTree.<baum>.name / .text.
  // Farben: nur Weiß, Silber und Himmelblau (kein Violett, Rot oder Gold), Element 'holy'.
  const paladin = [
    {
      id: 'aegis', icon: '🛡️', color: '#cfd9e6',
      get name() { return G.t('talentTree.aegis.name'); },
      get description() { return G.t('talentTree.aegis.text'); },
      tiers: [
        [
          FP('pa_sanctSteel', () => G.t('talent.paSanctSteel.name'), () => G.t('talent.paSanctSteel.text'), '🪨', 1.5, stat('armor', 1.5)),
          FP('pa_steadfast', () => G.t('talent.paSteadfast.name'), () => G.t('talent.paSteadfast.text'), '❤️', 3, stat('hp', 0.03)),
        ],
        [
          FT('pa_shieldStance', () => G.t('talent.paShieldStance.name'), () => G.t('talent.paShieldStance.text'), '🛡️', { stats: { frontGuard: 0.12 } }),
          FT('pa_martyr', () => G.t('talent.paMartyr.name'), () => G.t('talent.paMartyr.text'), '✝️', { stats: { faithHurt: 1 } }),
          FT('pa_blindingVow', () => G.t('talent.paBlindingVow.name'), () => G.t('talent.paBlindingVow.text'), '😵', { effects: [{ on: 'hurt', if: { buff: 'vow' }, do: { type: 'mark', id: 'blind', duration: 2, dealt: 0.5, color: '#bfe4ff' } }] }),
        ],
        [
          FP('pa_strongVow', () => G.t('talent.paStrongVow.name'), () => G.t('talent.paStrongVow.text'), '🙏', 4, { abilityMods: [{ target: 'vow', mult: { shieldPct: 0.04 } }] }),
          FP('pa_wideField', () => G.t('talent.paWideField.name'), () => G.t('talent.paWideField.text'), '⭕', 4, { abilityMods: [{ target: 'consecration', mult: { radius: 0.04 } }] }),
        ],
        [
          FT('pa_followUp', () => G.t('talent.paFollowUp.name'), () => G.t('talent.paFollowUp.text'), '⏭️', { abilityMods: [{ target: 'shieldBash', add: { charges: 2 } }] }),
          FT('pa_holyGround', () => G.t('talent.paHolyGround.name'), () => G.t('talent.paHolyGround.text'), '✴️', { conditional: [{ if: { inZone: 'consecration' }, stats: { damageTaken: -0.15 } }] }),
          FT('pa_armorBreak', () => G.t('talent.paArmorBreak.name'), () => G.t('talent.paArmorBreak.text'), '🔨', { abilityMods: [{ target: 'shieldBash', add: { effects: { mark: { id: 'pl_break', duration: 4, taken: 1.15, color: '#cfd9e6' } } } }] }),
        ],
        [
          FP('pa_hardened', () => G.t('talent.paHardened.name'), () => G.t('talent.paHardened.text'), '🪖', 1, stat('damageTaken', -0.01)),
          FP('pa_practiced', () => G.t('talent.paPracticed.name'), () => G.t('talent.paPracticed.text'), '⏱️', 3, { abilityMods: [{ target: 'shieldBash', mult: { cooldown: -0.03 } }] }),
        ],
        [
          FT('pa_shieldThrow', () => G.t('talent.paShieldThrow.name'), () => G.t('talent.paShieldThrow.text'), '🥏', { effects: [{ on: 'basicAttack', every: 5, do: { type: 'projectile', ofBasic: 0.8, spec: { kind: 'holyShield', speed: 640, radius: 13, range: 420, pierce: 0, jumps: 2, jumpRange: 240, element: 'holy' } } }] }),
          FT('pa_livingFortress', () => G.t('talent.paLivingFortress.name'), () => G.t('talent.paLivingFortress.text'), '🏰', { conditional: [{ scale: { by: 'enemiesNear', radius: 200, per: 1, max: 10 }, stats: { damageTaken: -0.02 } }] }),
          FT('pa_lastRefuge', () => G.t('talent.paLastRefuge.name'), () => G.t('talent.paLastRefuge.text'), '🕯️', { effects: [{ on: 'lethal', oncePerWave: true, if: { manaAbove: 0.5, wrath: false }, do: { type: 'faithSave', max: 0.6, invuln: 1, get text() { return G.t('talent.paLastRefuge.saved'); } } }] }),
        ],
      ],
    },
    {
      id: 'mercy', icon: '🕊️', color: '#fff6dc',
      get name() { return G.t('talentTree.mercy.name'); },
      get description() { return G.t('talentTree.mercy.text'); },
      tiers: [
        [
          FP('pm_blessed', () => G.t('talent.pmBlessed.name'), () => G.t('talent.pmBlessed.text'), '✨', 4, stat('healingReceived', 0.04)),
          FP('pm_zeal', () => G.t('talent.pmZeal.name'), () => G.t('talent.pmZeal.text'), '☀️', 3, stat('faithGain', 0.03)),
        ],
        [
          FT('pm_giftOfLight', () => G.t('talent.pmGiftOfLight.name'), () => G.t('talent.pmGiftOfLight.text'), '💗', { stats: { faithOrb: 10 } }),
          FT('pm_abundance', () => G.t('talent.pmAbundance.name'), () => G.t('talent.pmAbundance.text'), '🫧', { stats: { overhealShield: 0.15 } }),
          FT('pm_lightSpring', () => G.t('talent.pmLightSpring.name'), () => G.t('talent.pmLightSpring.text'), '🌟', { effects: [{ on: 'hit', if: { ability: 'graceBeam' }, do: { type: 'faith', amount: 2 } }] }),
        ],
        [
          FP('pm_healingConsecration', () => G.t('talent.pmHealingConsecration.name'), () => G.t('talent.pmHealingConsecration.text'), '💞', 4, { abilityMods: [{ target: 'consecration', mult: { healPct: 0.04 } }] }),
          FP('pm_brightBeam', () => G.t('talent.pmBrightBeam.name'), () => G.t('talent.pmBrightBeam.text'), '🔆', 4, { abilityMods: [{ target: 'graceBeam', mult: { damage: 0.04 } }] }),
        ],
        [
          FT('pm_brokenLight', () => G.t('talent.pmBrokenLight.name'), () => G.t('talent.pmBrokenLight.text'), '💎', { abilityMods: [{ target: 'graceBeam', add: { jumps: 2, jumpRange: 200 } }] }),
          FT('pm_purification', () => G.t('talent.pmPurification.name'), () => G.t('talent.pmPurification.text'), '💧', { abilityMods: [{ target: 'consecration', set: { cleanse: true } }] }),
          FT('pm_mercy', () => G.t('talent.pmMercy.name'), () => G.t('talent.pmMercy.text'), '🤲', { conditional: [{ if: { hpBelow: 0.35 }, stats: { abilityHealing: 1 } }] }),
        ],
        [
          FP('pm_innerPeace', () => G.t('talent.pmInnerPeace.name'), () => G.t('talent.pmInnerPeace.text'), '🧘', 0.2, stat('hpRegen', 0.002)),
          FP('pm_prayer', () => G.t('talent.pmPrayer.name'), () => G.t('talent.pmPrayer.text'), '⌛', 2, stat('cooldown', 0.02)),
        ],
        [
          FT('pm_wanderingConsecration', () => G.t('talent.pmWanderingConsecration.name'), () => G.t('talent.pmWanderingConsecration.text'), '🚶', { abilityMods: [{ target: 'consecration', set: { follow: true }, mult: { healPct: -0.3 } }] }),
          FT('pm_healingVerdict', () => G.t('talent.pmHealingVerdict.name'), () => G.t('talent.pmHealingVerdict.text'), '⚖️', { stats: { healDamage: 0.5 } }),
          FT('pm_eternalFaith', () => G.t('talent.pmEternalFaith.name'), () => G.t('talent.pmEternalFaith.text'), '♾️', { stats: { wrathKeep: 35 } }),
        ],
      ],
    },
    {
      id: 'eclipse', icon: '🌑', color: '#9aa7ba',
      get name() { return G.t('talentTree.eclipse.name'); },
      get description() { return G.t('talentTree.eclipse.text'); },
      tiers: [
        [
          FP('pe_blackLight', () => G.t('talent.peBlackLight.name'), () => G.t('talent.peBlackLight.text'), '🌘', 2, stat('damage', 0.02)),
          FP('pe_coldGaze', () => G.t('talent.peColdGaze.name'), () => G.t('talent.peColdGaze.text'), '👁️', 2, stat('critChance', 0.02)),
        ],
        [
          FT('pe_darkMark', () => G.t('talent.peDarkMark.name'), () => G.t('talent.peDarkMark.text'), '🌒', { abilityMods: [{ target: '@basic', add: { effects: { mark: { id: 'pl_dark', duration: 5, taken: 1.1, color: '#cfd9e6' } } } }] }),
          FT('pe_willingSacrifice', () => G.t('talent.peWillingSacrifice.name'), () => G.t('talent.peWillingSacrifice.text'), '🩸', { effects: [{ on: 'cast', if: { paidLife: true }, do: { type: 'buff', id: 'pl_sacrifice', duration: 3, stats: { damage: 0.12 } } }] }),
          FT('pe_longShadows', () => G.t('talent.peLongShadows.name'), () => G.t('talent.peLongShadows.text'), '🌊', { stats: { waveEvery: -1 } }),
        ],
        [
          FP('pe_darkPower', () => G.t('talent.peDarkPower.name'), () => G.t('talent.peDarkPower.text'), '💥', 3, stat('abilityDamage', 0.03)),
          FP('pe_sharpEdge', () => G.t('talent.peSharpEdge.name'), () => G.t('talent.peSharpEdge.text'), '🗡️', 4, stat('critDamage', 0.04)),
        ],
        [
          FT('pe_blackSun', () => G.t('talent.peBlackSun.name'), () => G.t('talent.peBlackSun.text'), '🌑', { abilityMods: [{ target: 'sunCircle', set: { pullIn: true, knockback: 260 } }] }),
          FT('pe_lostConsecration', () => G.t('talent.peLostConsecration.name'), () => G.t('talent.peLostConsecration.text'), '⚫', { abilityMods: [{ target: 'consecration', mult: { damage: 1, healPct: -1 } }] }),
          FT('pe_executioner', () => G.t('talent.peExecutioner.name'), () => G.t('talent.peExecutioner.text'), '⚔️', { effects: [{ on: 'kill', if: { ability: 'judgment' }, cooldown: 3, do: { type: 'reduceCooldowns', ability: 'judgment', seconds: 99 } }] }),
        ],
        [
          FP('pe_lightSacrifice', () => G.t('talent.peLightSacrifice.name'), () => G.t('talent.peLightSacrifice.text'), '🪶', 5, { abilityMods: [{ target: 'judgment', mult: { hpCost: -0.05 } }, { target: 'sunCircle', mult: { hpCost: -0.05 } }, { target: 'graceBeam', mult: { hpCost: -0.05 } }] }),
          FP('pe_blindHaste', () => G.t('talent.peBlindHaste.name'), () => G.t('talent.peBlindHaste.text'), '⏩', 2, stat('attackSpeed', 0.02)),
        ],
        [
          FT('pe_doubleVerdict', () => G.t('talent.peDoubleVerdict.name'), () => G.t('talent.peDoubleVerdict.text'), '🔨', { effects: [{ on: 'cast', if: { ability: 'judgment' }, do: { type: 'recast', damageMult: 0.6, delay: 0.5, free: true } }] }),
          FT('pe_devouredLight', () => G.t('talent.peDevouredLight.name'), () => G.t('talent.peDevouredLight.text'), '🌀', { effects: [{ on: 'kill', if: { ability: ['judgment', 'sunCircle', 'graceBeam'] }, do: { type: 'refundLife', window: 2 } }] }),
          FT('pe_blackWrath', () => G.t('talent.peBlackWrath.name'), () => G.t('talent.peBlackWrath.text'), '🖤', {
            stats: { blackWrath: 1 },
            effects: [{ on: 'hit', if: { wrath: true, source: ['basic', 'ability'] }, capPerSecond: 6, do: { type: 'explode', at: 'target', radius: 70, ofHit: 0.3, element: 'holy', fx: 'darkBurst', color: '#e3e8f0' } }],
          }),
        ],
      ],
    },
  ];

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  const byClass = { mage, warrior, ranger, necromancer, beastmaster, foxspirit, paladin };

  // Ultimative als weitere Wahl auf der Schlüsselstein-Ebene jedes Baums (id „<baum>_ultimate“, steht in Spielständen).
  // Nur für Klassen mit Eintrag in abilityData.ultimates – neue Klassen bekommen sie damit automatisch.
  // Ausnahme innate (Grund-Ultimative ohne Talent, Geistfüchsin): ihre Ultimativ-Talente sind Varianten (eigene Talente, Teil 4).
  const ultimates = (G.abilityData && G.abilityData.ultimates) || {};
  for (const classId of Object.keys(byClass)) {
    const u = ultimates[classId];
    if (!u || u.innate) continue;
    for (const tree of byClass[classId]) {
      tree.tiers.forEach((list, i) => {
        if (tiers[i].kind === 'keystone') {
          list.push({ id: `${tree.id}_ultimate`, get name() { return u.name; }, icon: u.icon, get text() { return u.description; }, grants: u.id, ultimate: true, effects: u.talentEffects || null });
        }
      });
    }
  }

  // Nachschlagetabelle: Talent-id → { talent, tree, tierIndex, classId }
  const byId = {};
  for (const classId of Object.keys(byClass)) {
    for (const tree of byClass[classId]) {
      tree.tiers.forEach((list, tierIndex) => {
        for (const t of list) byId[t.id] = { talent: t, tree, tierIndex, classId };
      });
    }
  }

  G.talentData = deepFreeze({
    frontArc: 120,    // Talentwert frontGuard („Schildhaltung“): Bogen vor der Figur in Grad, aus dem Treffer schwächer ankommen
    overhealTime: 5,  // Talentwert overhealShield („Überfluss“): so lange hält der Schild aus Überheilung (s)
    healDamageEvery: 1, healDamageRadius: 160, // Talentwert healDamage („Heilendes Urteil“): gesammelt, höchstens 1× je Sekunde im Umkreis
    points: { perLevels: 3, maxFromLevel: 24, max: 31, bossIds: ['forestSpirit', 'demonDragon', 'frostGiant', 'boneKing', 'crystalWarden', 'mimoGuardian', 'aeryx'] }, // 0.4: Aeryx = 7. Boss → 31
    tiers,
    pages: 3, // Talentseiten pro Klasse; die 3. Seite gibt es im Marken-Laden der Klassen-Meisterschaft (talents.pageLock)
    byClass,
    byId,
  });
})();
