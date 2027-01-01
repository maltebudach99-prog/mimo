// Fähigkeiten und Normalangriff-Verbesserungen pro Klasse (reine Daten).
// Logik: js/systems/skillTree.js (Ränge/Werte), js/systems/abilities.js (Ausführung)
//
// Jede Fähigkeit:
//   type          projectile | chain | nova | zone | beam | melee | leap | dash | buff | summon | command | toggle
//                 dash:    toAim (Teleport zur Maus), nextAttackCrit, nextAttackCritBonus, resetAttack
//                 toggle:  Dauer-Aura um den Spieler (radius, interval, damage, effects, manaPerSecond), an/aus
//                 buff:    Verwandlung (ein Baustein für Bestienform und Erwachen): basicOverride (Normalangriff ersetzen;
//                          inherit: true = auf dem eigenen Grundangriff aufbauen, damageMult), transformScale (Figur größer)
//                          oder transformForm (eigene Zeichnung der Klasse), abilitySet { id: feste Werte }, cooldownRate
//   chargeTime    Aufladen (alle Typen): erst nach chargeTime s gewirkt, dabei Tempo × chargeMoveMult; erneut drücken bricht ab
//   tailMin/tailMax/tailMult/tailsAfter  Schweife der Geistfüchsin verbrauchen (Pflicht, höchstens, je Schweif, danach übrig)
//   effects.confuse  Verwirrung: { duration, eliteFactor, hit, every, seekRange, bossSlow } (js/entities/enemy.js)
//   charges      (über Talente) mehrere Aufladungen; pullIn: Nova zieht an statt zu stoßen
//                 summon:  mode 'raise' (Seelen erwecken: radius, maxMinions, duration, power) oder
//                          'conjure' (feste Gestalt aus js/data/summons.js: conjure, count, range, duration, power)
//                 command: Klassenbestie springt aufs Ziel (damage, radius, range)
//                 field:   ortsfestes Feld (z. B. Banner): Schockwelle beim Aufstellen (damage, effects), solange es steht
//                          fieldDamageMult/fieldAttackSpeedMult/fieldTakenMult für den Spieler im Kreis, fieldSlow
//                          (Tempofaktor) für Gegner im Kreis, extendPerKill/extendMax (s), finalDamage am Ende
//                 buff:    auch critChance; Schüsse: shotCount/shotSpread/shotPierce/shotStyle (jedes eigene Geschoss teilt
//                          sich), shotDamage = Schadensfaktor je geteiltem Geschoss; markOnHit { id, duration, max, color, shape } = Stapel je Treffer, dazu strikeDamage =
//                          Schlag auf alle Markierten am Ende (je Stapel)
//                 castSound (buff/field/verdict/beam): Klang beim Wirken (effects.js sounds)
//                 sky (buff): 'moon' = Mond und nachtblauer Ton, unter Gegnern und Vorwarnungen
//   knockback     (nova/zone/…) Stärke des Rückstoßes, sonst Standard
//   branch        Richtung im Fähigkeitenbaum (nur Klassen mit branches, siehe unten)
//   unlockLevel   ab dieser Stufe verfügbar (Rang 1); danach alle RANK_EVERY_LEVELS Stufen ein Rang mehr
//   cooldown, manaCost (nur Klassen mit Mana)
//   params        Werte auf Rang 1 (Felder je nach type, s. js/systems/abilities.js)
//   perRank       pro weiterem Rang: damage/cooldown relativ (0.15 = +15 %), alles andere additiv
//   milestones    zusätzliche Verbesserungen ab Rang 3 und 5 (Zahlen additiv, Objekte ersetzen)
// Talente (js/data/talents.js) verändern diese Werte zusätzlich über abilityMods.
// Effekte: burn/poison/bleed { dps, duration }, slow { factor, duration }, stun { duration }
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const MAX_RANK = 5;

  const mage = [
    {
      id: 'fireball', name: 'Feuerball', icon: '🔥', color: '#f2c14e', unlockLevel: 2,
      description: 'Ein explodierender Feuerball, der Gegner in Brand setzt.',
      type: 'projectile', cooldown: 4, manaCost: 20,
      params: { damage: 55, speed: 520, range: 750, radius: 12, kind: 'fireball', splashRadius: 70, effects: { burn: { dps: 8, duration: 3 } } },
      perRank: { damage: 0.15, splashRadius: 6 },
      milestones: {
        3: { text: 'Brennen stärker (14/s)', changes: { effects: { burn: { dps: 14, duration: 3 } } } },
        5: { text: '3 Feuerbälle im Fächer', changes: { count: 2, spread: 24 } },
      },
    },
    {
      id: 'chainLightning', name: 'Kettenblitz', icon: '⚡', color: '#9fd8ff', unlockLevel: 3,
      description: 'Ein Blitz springt vom Ziel nahe dem Zielpunkt auf weitere Gegner über.',
      type: 'chain', cooldown: 6, manaCost: 25,
      params: { damage: 42, range: 520, jumps: 3, jumpRange: 210 },
      perRank: { damage: 0.12, jumpRange: 10 },
      milestones: {
        3: { text: '+2 Sprünge', changes: { jumps: 2 } },
        5: { text: 'Betäubt 0,5 s', changes: { effects: { stun: { duration: 0.5 } } } },
      },
    },
    {
      id: 'iceNova', name: 'Eisnova', icon: '❄️', color: '#6fc3ff', unlockLevel: 5,
      description: 'Eiswelle um dich herum, verlangsamt alle Getroffenen.',
      type: 'nova', cooldown: 9, manaCost: 30,
      params: { damage: 38, radius: 150, effects: { slow: { factor: 0.5, duration: 2.5 } } },
      perRank: { damage: 0.12, radius: 10, cooldown: -0.04 },
      milestones: {
        3: { text: 'Stärkere Verlangsamung (−65 %)', changes: { effects: { slow: { factor: 0.35, duration: 3 } } } },
        5: { text: 'Friert 1 s ein', changes: { effects: { slow: { factor: 0.35, duration: 3 }, stun: { duration: 1 } } } },
      },
    },
    {
      id: 'meteor', name: 'Meteor', icon: '☄️', color: '#ffd56a', unlockLevel: 7,
      description: 'Ein Meteor schlägt nach kurzer Verzögerung am Zielpunkt ein.',
      type: 'zone', cooldown: 12, manaCost: 40,
      params: { target: 'mouse', range: 650, delay: 0.9, ticks: 1, interval: 0.1, damage: 140, radius: 100, visual: 'meteor', effects: { burn: { dps: 12, duration: 3 } } },
      perRank: { damage: 0.15, radius: 6, cooldown: -0.04 },
      milestones: {
        3: { text: 'Zweiter Einschlag', changes: { count: 1, spread: 90 } },
        5: { text: 'Brennen stärker (24/s)', changes: { effects: { burn: { dps: 24, duration: 4 } } } },
      },
    },
    {
      id: 'arcaneBeam', name: 'Arkaner Strahl', icon: '✨', color: '#2fd6c4', unlockLevel: 9,
      description: 'Ein Strahl in Zielrichtung, der alles in seiner Bahn trifft. Du kannst währenddessen zielen.',
      type: 'beam', cooldown: 8, manaCost: 35,
      params: { damage: 16, ticks: 8, interval: 0.12, length: 600, width: 26, core: '#ffd27a' },
      perRank: { damage: 0.12, length: 30 },
      milestones: {
        3: { text: 'Breiterer Strahl', changes: { width: 14 } },
        5: { text: 'Hält länger (+4 Treffer)', changes: { ticks: 4 } },
      },
    },
    {
      id: 'shadowOrb', name: 'Schattenkugel', icon: '🔮', color: '#2a9d9a', unlockLevel: 12,
      description: 'Eine langsame Kugel, die durch alle Gegner fliegt und sie verlangsamt.',
      type: 'projectile', cooldown: 10, manaCost: 35,
      params: { damage: 60, speed: 210, range: 850, radius: 22, kind: 'shadowOrb', pierce: -1, effects: { slow: { factor: 0.6, duration: 1.5 } } },
      perRank: { damage: 0.15, radius: 2 },
      milestones: {
        3: { text: 'Größere Kugel', changes: { radius: 10 } },
        5: { text: 'Zweite Kugel', changes: { count: 1, spread: 30 } },
      },
    },
    {
      id: 'fireRain', name: 'Feuerregen', icon: '🌋', color: '#ffe58a', unlockLevel: 15,
      description: 'Feuerbrocken regnen verteilt auf das Gebiet um den Zielpunkt.',
      type: 'zone', cooldown: 14, manaCost: 45,
      params: { target: 'mouse', range: 650, count: 7, spread: 120, delay: 0.4, delaySpread: 1.2, ticks: 1, interval: 0.1, damage: 55, radius: 50, visual: 'fire', effects: { burn: { dps: 10, duration: 3 } } },
      perRank: { damage: 0.12, count: 1 },
      milestones: {
        3: { text: 'Größere Einschläge', changes: { radius: 15 } },
        5: { text: 'Brennen stärker (20/s)', changes: { effects: { burn: { dps: 20, duration: 3 } } } },
      },
    },
  ];

  const warrior = [
    {
      id: 'heavySlash', name: 'Schwerthieb', icon: '🗡️', color: '#dfe5ea', unlockLevel: 2,
      description: 'Ein mächtiger Hieb mit großer Reichweite in Zielrichtung.',
      type: 'melee', cooldown: 4,
      params: { damage: 70, range: 135, arc: 110, hits: 1, strikeInterval: 0.15, fx: 'heavy' },
      perRank: { damage: 0.15, range: 6 },
      milestones: {
        3: { text: 'Breiterer Bogen (+40°)', changes: { arc: 40 } },
        5: { text: 'Verlangsamt Getroffene', changes: { effects: { slow: { factor: 0.5, duration: 2 } } } },
      },
    },
    {
      id: 'doubleStrike', name: 'Doppelschlag', icon: '⚔️', color: '#c9d1d9', unlockLevel: 3,
      description: 'Zwei schnelle Schläge hintereinander.',
      type: 'melee', cooldown: 5,
      params: { damage: 45, range: 110, arc: 150, hits: 2, strikeInterval: 0.18, fx: 'cross' },
      perRank: { damage: 0.12 },
      milestones: {
        3: { text: 'Dritter Schlag', changes: { hits: 1 } },
        5: { text: 'Blutung (10/s)', changes: { effects: { bleed: { dps: 10, duration: 3 } } } },
      },
    },
    {
      id: 'whirlwind', name: 'Wirbelwind', icon: '🌪️', color: '#b8c4d0', unlockLevel: 5,
      description: 'Du wirbelst umher und triffst alles um dich herum – Bewegung möglich.',
      type: 'zone', cooldown: 10,
      params: { target: 'self', follow: true, delay: 0, ticks: 10, interval: 0.2, damage: 18, radius: 95, visual: 'whirl' },
      perRank: { damage: 0.12, radius: 5 },
      milestones: {
        3: { text: 'Längere Drehung (+5 Treffer)', changes: { ticks: 5 } },
        5: { text: 'Blutung (8/s)', changes: { effects: { bleed: { dps: 8, duration: 3 } } } },
      },
    },
    {
      id: 'leapStrike', name: 'Sprungschlag', icon: '⤴️', color: '#ffb36b', unlockLevel: 7,
      description: 'Springe zum Zielpunkt und betäube Gegner beim Aufprall. Unverwundbar im Sprung.',
      type: 'leap', cooldown: 9,
      params: { range: 380, duration: 0.45, damage: 80, radius: 110, effects: { stun: { duration: 0.6 } } },
      perRank: { damage: 0.15, range: 20, cooldown: -0.04 },
      milestones: {
        3: { text: 'Größerer Aufprall', changes: { radius: 30 } },
        5: { text: 'Betäubt 1,2 s', changes: { effects: { stun: { duration: 1.2 } } } },
      },
    },
    {
      id: 'shieldWall', name: 'Schildwall', icon: '🛡️', color: '#6fa8ff', unlockLevel: 9,
      description: 'Du erleidest deutlich weniger Schaden, bewegst dich aber etwas langsamer.',
      type: 'buff', cooldown: 16,
      params: { duration: 5, damageTakenMult: 0.5, moveSpeedMult: 0.85, ring: 'shield' },
      perRank: { duration: 0.5 },
      milestones: {
        3: { text: '−65 % Schaden statt −50 %', changes: { damageTakenMult: -0.15 } },
        5: { text: 'Heilt 20 % beim Aktivieren', changes: { healOnCast: 0.2 } },
      },
    },
    {
      id: 'berserk', name: 'Berserkerwut', icon: '😡', color: '#e8edf2', unlockLevel: 12, // 0.7 F3: weiß statt Rot (Rot = Gegner)
      description: 'Mehr Schaden und Angriffsgeschwindigkeit, aber du erleidest etwas mehr Schaden.',
      type: 'buff', cooldown: 20,
      params: { duration: 6, damageMult: 1.3, attackSpeedMult: 1.4, damageTakenMult: 1.1, ring: 'thin' },
      perRank: { duration: 0.5, damageMult: 0.05 },
      milestones: {
        3: { text: '8 % Lebensraub', changes: { lifesteal: 0.08 } },
        5: { text: 'Kein Schadensnachteil mehr', changes: { damageTakenMult: -0.1 } },
      },
    },
    {
      id: 'earthquake', name: 'Erdbeben', icon: '⛰️', color: '#c8a26a', unlockLevel: 15,
      description: 'Mehrere Erdstöße um dich herum betäuben Gegner.',
      type: 'zone', cooldown: 16,
      params: { target: 'self', delay: 0.3, ticks: 3, interval: 0.5, damage: 50, radius: 180, visual: 'quake', effects: { stun: { duration: 0.7 } } },
      perRank: { damage: 0.12, radius: 10 },
      milestones: {
        3: { text: '+2 Erdstöße', changes: { ticks: 2 } },
        5: { text: 'Betäubt 1,2 s', changes: { effects: { stun: { duration: 1.2 } } } },
      },
    },
    {
      id: 'execute', name: 'Hinrichtung', icon: '☠️', color: '#e5534b', unlockLevel: 18,
      description: 'Gewaltiger Schlag, dreifacher Schaden gegen Gegner unter 30 % Leben.',
      type: 'melee', cooldown: 12,
      params: { damage: 120, range: 125, arc: 80, hits: 1, strikeInterval: 0.15, executeThreshold: 0.3, executeMultiplier: 3 },
      perRank: { damage: 0.15 },
      milestones: {
        3: { text: 'Wirkt schon unter 40 % Leben', changes: { executeThreshold: 0.1 } },
        5: { text: 'Abklingzeit endet, wenn ein Gegner stirbt', changes: { resetOnKill: true } },
      },
    },
  ];

  const ranger = [
    {
      id: 'multiShot', name: 'Mehrfachschuss', icon: '🏹', color: '#a7d98c', unlockLevel: 2,
      description: 'Ein Fächer aus Pfeilen in Zielrichtung.',
      type: 'projectile', cooldown: 4,
      params: { damage: 14, speed: 900, range: 800, radius: 4, kind: 'arrow', count: 5, spread: 40 },
      perRank: { damage: 0.12 },
      milestones: {
        3: { text: '+2 Pfeile', changes: { count: 2, spread: 12 } },
        5: { text: 'Pfeile durchbohren 1 Gegner', changes: { pierce: 1 } },
      },
    },
    {
      id: 'explosiveArrow', name: 'Explosionspfeil', icon: '💥', color: '#ff7a3a', unlockLevel: 3,
      description: 'Ein Pfeil, der beim Aufprall explodiert.',
      type: 'projectile', cooldown: 6,
      params: { damage: 45, speed: 800, range: 800, radius: 5, kind: 'explosiveArrow', splashRadius: 80, effects: { burn: { dps: 6, duration: 2 } } },
      perRank: { damage: 0.15, splashRadius: 6 },
      milestones: {
        3: { text: 'Größere Explosion', changes: { splashRadius: 25 } },
        5: { text: '3 Explosionspfeile', changes: { count: 2, spread: 16 } },
      },
    },
    {
      id: 'poisonArrow', name: 'Giftpfeil', icon: '☣️', color: '#7ddc3a', unlockLevel: 5,
      description: 'Vergiftet Gegner und durchbohrt bis zu 2 von ihnen.',
      type: 'projectile', cooldown: 5,
      params: { damage: 20, speed: 850, range: 850, radius: 5, kind: 'poisonArrow', pierce: 2, effects: { poison: { dps: 12, duration: 5 } } },
      perRank: { damage: 0.1 },
      milestones: {
        3: { text: 'Stärkeres Gift (20/s)', changes: { effects: { poison: { dps: 20, duration: 5 } } } },
        5: { text: 'Giftwolke beim Treffer', changes: { splashRadius: 60 } },
      },
    },
    {
      id: 'arrowRain', name: 'Pfeilhagel', icon: '🌧️', color: '#d8c39a', unlockLevel: 7,
      description: 'Ein Pfeilregen geht auf das Gebiet um den Zielpunkt nieder.',
      type: 'zone', cooldown: 12,
      params: { target: 'mouse', range: 700, delay: 0.3, ticks: 10, interval: 0.2, damage: 16, radius: 110, visual: 'arrows' },
      perRank: { damage: 0.12, radius: 6 },
      milestones: {
        3: { text: 'Hält länger (+5 Salven)', changes: { ticks: 5 } },
        5: { text: 'Verlangsamt Getroffene', changes: { effects: { slow: { factor: 0.6, duration: 2 } } } },
      },
    },
    {
      id: 'piercingArrow', name: 'Durchschlagender Pfeil', icon: '➹', color: '#ffffff', unlockLevel: 9,
      description: 'Ein sehr schneller Pfeil, der durch alle Gegner fliegt.',
      type: 'projectile', cooldown: 7,
      params: { damage: 70, speed: 1300, range: 1100, radius: 7, kind: 'piercingArrow', pierce: -1 },
      perRank: { damage: 0.15 },
      milestones: {
        3: { text: 'Breiterer Schuss', changes: { radius: 6 } },
        5: { text: 'Blutung (14/s)', changes: { effects: { bleed: { dps: 14, duration: 3 } } } },
      },
    },
    {
      id: 'shadowRoll', name: 'Schattenrolle', icon: '🌑', color: '#8a7aa8', unlockLevel: 12,
      description: 'Rolle in Laufrichtung, unverwundbar. Der nächste Angriff ist ein kritischer Treffer.',
      type: 'dash', cooldown: 6,
      params: { distance: 220, duration: 0.22, invulnerable: true, nextAttackCrit: true },
      perRank: { cooldown: -0.06, distance: 15 },
      milestones: {
        3: { text: 'Nächster Angriff sofort bereit', changes: { resetAttack: true } },
        5: { text: 'Abklingzeit −1,5 s', changes: { cooldown: -1.5 } },
      },
    },
    {
      id: 'preciseShot', name: 'Präzisionsschuss', icon: '🎯', color: '#ffd23f', unlockLevel: 15,
      description: 'Ein garantierter kritischer Treffer mit enormer Reichweite.',
      type: 'projectile', cooldown: 10,
      params: { damage: 150, speed: 1600, range: 1300, radius: 5, kind: 'preciseArrow', guaranteedCrit: true },
      perRank: { damage: 0.18 },
      milestones: {
        3: { text: 'Durchbohrt 2 Gegner', changes: { pierce: 2 } },
        5: { text: 'Krit-Schaden +100 %', changes: { extraCritMult: 1 } },
      },
    },
    {
      id: 'frostArrow', name: 'Frostpfeil', icon: '❆', color: '#9fe0ff', unlockLevel: 18,
      description: 'Ein eisiger Pfeil, der Gegner im Umkreis stark verlangsamt.',
      type: 'projectile', cooldown: 6,
      params: { damage: 40, speed: 900, range: 850, radius: 5, kind: 'frostArrow', splashRadius: 60, effects: { slow: { factor: 0.45, duration: 2.5 } } },
      perRank: { damage: 0.12, splashRadius: 5 },
      milestones: {
        3: { text: '3 Frostpfeile', changes: { count: 2, spread: 20 } },
        5: { text: 'Friert 1 s ein', changes: { effects: { slow: { factor: 0.45, duration: 2.5 }, stun: { duration: 1 } } } },
      },
    },
  ];

  // Nekromant: drei Richtungen – Armee (Diener), Schattenkrieger (eigener Kampf), Herrscher (Auren, Flüche)
  const necromancer = [
    {
      id: 'shadowCall', name: 'Schattenruf', icon: '💀', color: '#8f6bff', unlockLevel: 2, branch: 'army',
      description: 'Erweckt Schattenseelen in deiner Nähe als Schattendiener, die eine Weile für dich kämpfen.',
      type: 'summon', cooldown: 10, manaCost: 30,
      params: { mode: 'raise', radius: 260, maxMinions: 3, duration: 20, power: 1 },
      perRank: { maxMinions: 1, duration: 2 },
      milestones: {
        3: { text: 'Diener +25 % Stärke', changes: { power: 0.25 } },
        5: { text: 'Größerer Ruf (+120 Reichweite)', changes: { radius: 120 } },
      },
    },
    {
      id: 'shadowStep', name: 'Schattenschritt', icon: '🌫️', color: '#5b2a9e', unlockLevel: 3, branch: 'warrior',
      description: 'Ein kurzer Sprung durch die Schatten, unverwundbar. Hinterlässt eine Spur aus Schattenrauch.',
      type: 'dash', cooldown: 6, manaCost: 15,
      params: { distance: 210, duration: 0.2, invulnerable: true },
      perRank: { cooldown: -0.05, distance: 12 },
      milestones: {
        3: { text: 'Nächster Angriff kritisch', changes: { nextAttackCrit: true } },
        5: { text: 'Abklingzeit −1,5 s', changes: { cooldown: -1.5 } },
      },
    },
    {
      id: 'shadowScythe', name: 'Schattensense', icon: '🌙', color: '#8f6bff', unlockLevel: 5, branch: 'warrior',
      description: 'Ein weiter Schwung mit einer Sense aus Schatten, der alle Gegner vor dir trifft.',
      type: 'melee', cooldown: 5, manaCost: 20,
      params: { damage: 60, range: 120, arc: 160, hits: 1, strikeInterval: 0.15, fx: 'scythe' }, // fx: nur Aussehen
      perRank: { damage: 0.15, range: 6 },
      milestones: {
        3: { text: 'Blutung (10/s)', changes: { effects: { bleed: { dps: 10, duration: 3 } } } },
        5: { text: 'Zweiter Schwung', changes: { hits: 1 } },
      },
    },
    {
      id: 'rulersHand', name: 'Herrscherhand', icon: '✋', color: '#b98bff', unlockLevel: 7, branch: 'ruler',
      description: 'Ein unsichtbarer Kraftstoß, der alle Gegner um dich herum wegschleudert.',
      type: 'nova', cooldown: 9, manaCost: 30,
      params: { fx: 'forceWave', damage: 40, radius: 170, knockback: 650 },
      perRank: { damage: 0.12, radius: 8 },
      milestones: {
        3: { text: 'Betäubt 0,6 s', changes: { effects: { stun: { duration: 0.6 } } } },
        5: { text: 'Stärkerer Stoß', changes: { knockback: 300 } },
      },
    },
    {
      id: 'soulSpear', name: 'Seelenspeer', icon: '💠', color: '#6fd3ff', unlockLevel: 9, branch: 'warrior',
      description: 'Ein Speer aus gebündelten Seelen, der durch alle Gegner fliegt.',
      type: 'projectile', cooldown: 6, manaCost: 25,
      params: { damage: 65, speed: 900, range: 800, radius: 7, kind: 'soulSpear', pierce: -1 },
      perRank: { damage: 0.15 },
      milestones: {
        3: { text: 'Verlangsamt Getroffene', changes: { effects: { slow: { factor: 0.6, duration: 1.5 } } } },
        5: { text: 'Zwei Speere', changes: { count: 1, spread: 14 } },
      },
    },
    {
      id: 'shadowLegion', name: 'Schattenlegion', icon: '♞', color: '#8f6bff', unlockLevel: 12, branch: 'army',
      description: 'Ruft Schattenritter am Zielpunkt herbei – auch ohne Seelen.',
      type: 'summon', cooldown: 18, manaCost: 45,
      params: { mode: 'conjure', conjure: 'shadowKnight', count: 2, range: 500, duration: 15, power: 1 },
      perRank: { power: 0.1, duration: 1 },
      milestones: {
        3: { text: '+1 Schattenritter', changes: { count: 1 } },
        5: { text: 'Ritter +30 % Stärke', changes: { power: 0.3 } },
      },
    },
    {
      id: 'curseField', name: 'Fluchfeld', icon: '🕸️', color: '#6a3fc4', unlockLevel: 15, branch: 'ruler',
      description: 'Ein Fluch am Zielpunkt: Gegner darin werden langsamer und erleiden laufend Schaden.',
      type: 'zone', cooldown: 14, manaCost: 40,
      // mark 'curse': Gegner gelten als verflucht (Raute über dem Kopf) – Grundlage für Herrscher-Talente
      params: { target: 'mouse', range: 600, delay: 0.2, ticks: 8, interval: 0.5, damage: 14, radius: 140, visual: 'curse', effects: { slow: { factor: 0.6, duration: 1.5 }, mark: { id: 'curse', duration: 3, taken: 1, dealt: 1, color: '#8f6bff' } } },
      perRank: { damage: 0.12, radius: 6 },
      milestones: {
        3: { text: 'Stärkerer Fluch (−55 % Tempo)', changes: { effects: { slow: { factor: 0.45, duration: 1.5 } } } },
        5: { text: 'Hält länger (+4 Treffer)', changes: { ticks: 4 } },
      },
    },
  ];

  // Bestienzähmer: befehligt und stärkt seinen Wolf (Klassenbestie), ruft das Rudel
  const beastmaster = [
    {
      id: 'sicEm', name: 'Fass!', icon: '🐺', color: '#a9d67f', unlockLevel: 2,
      description: 'Dein Wolf springt auf den Gegner nahe dem Zielpunkt und reißt alles in der Nähe um.',
      type: 'command', cooldown: 6,
      params: { damage: 50, radius: 60, range: 500 },
      perRank: { damage: 0.15, cooldown: -0.04 },
      milestones: {
        3: { text: 'Größerer Aufprall', changes: { radius: 30 } },
        5: { text: 'Betäubt 0,8 s', changes: { effects: { stun: { duration: 0.8 } } } },
      },
    },
    {
      id: 'thornWhip', name: 'Dornenpeitsche', icon: '🌿', color: '#7bd36a', unlockLevel: 3,
      description: 'Ein weiter Peitschenhieb mit Dornen, der Gegner bluten lässt.',
      type: 'melee', cooldown: 4,
      params: { fx: 'thorn', damage: 55, range: 170, arc: 50, hits: 1, strikeInterval: 0.15, effects: { bleed: { dps: 6, duration: 3 } } },
      perRank: { damage: 0.15, range: 8 },
      milestones: {
        3: { text: 'Stärkere Blutung (12/s)', changes: { effects: { bleed: { dps: 12, duration: 3 } } } },
        5: { text: 'Zweiter Hieb', changes: { hits: 1 } },
      },
    },
    {
      id: 'spearThrow', name: 'Speerwurf', icon: '📌', color: '#c9a26a', unlockLevel: 5,
      description: 'Ein kräftiger Speerwurf, der mehrere Gegner durchbohrt.',
      type: 'projectile', cooldown: 5,
      params: { damage: 60, speed: 850, range: 750, radius: 6, kind: 'spear', pierce: 2 },
      perRank: { damage: 0.15 },
      milestones: {
        3: { text: 'Durchbohrt alle Gegner', changes: { pierce: -3 } },
        5: { text: 'Zwei Speere', changes: { count: 1, spread: 12 } },
      },
    },
    {
      id: 'ferocity', name: 'Wildheit', icon: '😤', color: '#a9d67f', unlockLevel: 7,
      description: 'Du und dein Wolf werdet wild: mehr Schaden, schnellere Angriffe.',
      type: 'buff', cooldown: 16,
      params: { duration: 6, damageMult: 1.1, attackSpeedMult: 1.2, beastDamageMult: 1.4, beastSpeedMult: 1.25 },
      perRank: { duration: 0.5, beastDamageMult: 0.05 },
      milestones: {
        3: { text: '5 % Lebensraub', changes: { lifesteal: 0.05 } },
        5: { text: 'Dein Wolf wächst', changes: { beastScale: 1.35 } },
      },
    },
    {
      id: 'packCall', name: 'Rudelruf', icon: '🐾', color: '#c9ced8', unlockLevel: 9,
      description: 'Ein Heulen ruft Wölfe aus der Wildnis, die eine Weile mit dir jagen.',
      type: 'summon', cooldown: 18,
      params: { mode: 'conjure', conjure: 'packWolf', count: 2, range: 400, duration: 12, power: 1, ringColor: '#c9ced8' },
      perRank: { power: 0.1, duration: 1 },
      milestones: {
        3: { text: '+1 Wolf', changes: { count: 1 } },
        5: { text: 'Wölfe +30 % Stärke', changes: { power: 0.3 } },
      },
    },
    {
      id: 'warHorn', name: 'Kriegshorn', icon: '📯', color: '#d9b38c', unlockLevel: 12,
      description: 'Ein gewaltiger Hornstoß, der Gegner um dich herum zurückwirft und betäubt.',
      type: 'nova', cooldown: 12,
      params: { fx: 'soundWave', damage: 45, radius: 190, knockback: 450, effects: { stun: { duration: 0.5 } } },
      perRank: { damage: 0.12, radius: 8 },
      milestones: {
        3: { text: 'Betäubt 1 s', changes: { effects: { stun: { duration: 1 } } } },
        5: { text: 'Größerer Ruf', changes: { radius: 40 } },
      },
    },
    {
      id: 'snareNet', name: 'Fangnetz', icon: '🪤', color: '#b8a070', unlockLevel: 15,
      description: 'Ein Netz am Zielpunkt hält Gegner fest und verlangsamt sie stark.',
      type: 'zone', cooldown: 14,
      params: { target: 'mouse', range: 600, delay: 0.2, ticks: 6, interval: 0.5, damage: 10, radius: 130, visual: 'net', effects: { slow: { factor: 0.35, duration: 1.5 } } },
      perRank: { damage: 0.12, radius: 6 },
      milestones: {
        3: { text: 'Hält länger (+4 Treffer)', changes: { ticks: 4 } },
        5: { text: 'Betäubt beim Fangen (0,5 s)', changes: { effects: { slow: { factor: 0.35, duration: 1.5 }, stun: { duration: 0.5 } } } },
      },
    },
  ];

  // Geistfüchsin „Mondschweif“ (0.5, Entwurf docs/klassen/neunschweif.md). Teil 1: vier Fähigkeiten aus vorhandenen Bausteinen;
  // Teil 2: Mondbann (Verwirrung), Geistkugel (Aufladen, verbraucht Schweife), Erwachen (Ultimative unten in ultimates).
  // Effekte eisblau/weiß, Element 'spirit' (Geistbrand = Brennen in Türkis).
  // perTail: Werte je Schweif (js/systems/spiritTails.js, angewandt beim Wirken): add = additiv je Schweif (ganzzahlige Felder
  // wie hits werden abgerundet), mult = Anteil je Schweif (0.04 = +4 %)
  const foxspirit = [
    {
      id: 'foxTrail', icon: '🦊', color: '#5fe3f0', unlockLevel: 2,
      get name() { return G.t('ability.foxTrail.name'); },
      get description() { return G.t('ability.foxTrail.text'); },
      type: 'buff', cooldown: 8, manaCost: 15,
      // Sprint + Spur: alle trailEvery s eine Bodenfläche (Radius trailRadius) für trailDuration s, trifft alle trailTick s
      params: {
        duration: 1.2, moveSpeedMult: 1.6,
        trailEvery: 0.1, trailRadius: 30, trailDuration: 3, trailTick: 0.5, damage: 7, effects: { burn: { dps: 6, duration: 2 } },
      },
      perRank: { damage: 0.15, cooldown: -0.04 },
      perTail: { add: { trailDuration: 0.2 } },
      milestones: {
        3: { get text() { return G.t('ability.foxTrail.rank3'); }, changes: { trailRadius: 10 } },
        5: { get text() { return G.t('ability.foxTrail.rank5'); }, changes: { duration: 0.6 } },
      },
    },
    {
      id: 'tailWhip', icon: '🌀', color: '#9fe9f5', unlockLevel: 3,
      get name() { return G.t('ability.tailWhip.name'); },
      get description() { return G.t('ability.tailWhip.text'); },
      type: 'melee', cooldown: 6, manaCost: 18,
      params: { damage: 40, range: 120, arc: 180, hits: 1, strikeInterval: 0.14, knockback: 260, brush: 'sweep' }, // brush: Pinselstrich statt Hieb (0.5 C Teil 3)
      perRank: { damage: 0.15, range: 5 },
      perTail: { add: { hits: 1 / 3 } }, // Schläge = 1 + Schweife ÷ 3 (1–4)
      milestones: {
        3: { get text() { return G.t('ability.tailWhip.rank3'); }, changes: { effects: { slow: { factor: 0.6, duration: 1.5 } } } },
        5: { get text() { return G.t('ability.tailWhip.rank5'); }, changes: { range: 30 } },
      },
    },
    {
      id: 'foxRoar', icon: '📣', color: '#5fe3f0', unlockLevel: 5,
      get name() { return G.t('ability.foxRoar.name'); },
      get description() { return G.t('ability.foxRoar.text'); },
      type: 'melee', cooldown: 12, manaCost: 25,
      // fx 'wave' = Schockwelle statt Hieb; shieldBreak 2 = Schilde der Entfesselten brechen doppelt so schnell;
      // stun.bossSlow = Bosse/Mini-Bosse werden statt betäubt verlangsamt
      params: {
        damage: 45, range: 230, arc: 70, hits: 1, strikeInterval: 0.1, knockback: 200, fx: 'wave', brush: 'roar', shieldBreak: 2,
        effects: { stun: { duration: 1, bossSlow: { factor: 0.5, duration: 2 } } },
      },
      perRank: { damage: 0.12, range: 6 },
      perTail: { mult: { range: 0.04 } },
      milestones: {
        3: { get text() { return G.t('ability.foxRoar.rank3'); }, changes: { arc: 25 } },
        5: { get text() { return G.t('ability.foxRoar.rank5'); }, changes: { effects: { stun: { duration: 1.5, bossSlow: { factor: 0.5, duration: 2.5 } } } } },
      },
    },
    {
      id: 'spiritEmber', icon: '✴️', color: '#5fe3f0', unlockLevel: 7,
      get name() { return G.t('ability.spiritEmber.name'); },
      get description() { return G.t('ability.spiritEmber.text'); },
      type: 'buff', cooldown: 15, manaCost: 30,
      // Aura über die Dauer: alle pulseInterval s Schaden im Radius pulseRadius; heilt je brennendem Gegner darin
      // healPerBurning × max. Leben, höchstens healMax je Puls
      params: {
        duration: 6, aura: '#5fe3f0',
        pulseRadius: 110, pulseInterval: 0.5, damage: 9, effects: { burn: { dps: 8, duration: 2 } },
        healPerBurning: 0.003, healMax: 0.010, // Deckel 1,0 % je Puls (C Teil 2, vorher 1,2 %: mit Abklingzeit-Verkürzung fast Dauerheilung)
      },
      perRank: { damage: 0.12, pulseRadius: 5 },
      perTail: { mult: { pulseRadius: 0.05 } },
      milestones: {
        3: { get text() { return G.t('ability.spiritEmber.rank3'); }, changes: { pulseRadius: 20 } },
        5: { get text() { return G.t('ability.spiritEmber.rank5'); }, changes: { duration: 2 } },
      },
    },
    {
      id: 'moonBan', icon: '🌙', color: '#c9d4ff', unlockLevel: 10,
      get name() { return G.t('ability.moonBan.name'); },
      get description() { return G.t('ability.moonBan.text'); },
      type: 'zone', cooldown: 18, manaCost: 30,
      // Mondlichtkreis am Zielpunkt: je Treffer Verwirrung (Baustein confuse, js/entities/enemy.js + enemyAI.updateConfused).
      // confuse: duration s; Elite/Entfesselte/Mini-Bosse × eliteFactor; Bosse nur verlangsamt (bossSlow);
      // verwirrte Gegner schlagen alle every s den nächsten Gegner für hit × Spielerschaden (seekRange: Suchweite)
      params: {
        target: 'mouse', range: 560, delay: 0.25, ticks: 8, interval: 0.5, damage: 6, radius: 120, visual: 'moon',
        effects: { confuse: { duration: 2.5, eliteFactor: 0.5, hit: 10, every: 1, seekRange: 320, bossSlow: { factor: 0.6, duration: 1 } } },
      },
      perRank: { damage: 0.12, radius: 5 },
      perTail: { add: { 'effects.confuse.duration': 0.1 } }, // Dauer +0,1 s je Schweif
      milestones: {
        3: { get text() { return G.t('ability.moonBan.rank3'); }, changes: { radius: 20 } },
        5: { get text() { return G.t('ability.moonBan.rank5'); }, changes: { ticks: 2 } },
      },
    },
    {
      id: 'spiritOrb', icon: '💠', color: '#9fe9f5', unlockLevel: 13,
      get name() { return G.t('ability.spiritOrb.name'); },
      get description() { return G.t('ability.spiritOrb.text'); },
      type: 'projectile', cooldown: 16, manaCost: 35, // 0.5 C Teil 4b (Nutzer 08.12.2026): 20 → 16 s, Schaden 55 → 70, je Schweif +35 % → +80 %
      // Baustein Aufladen (chargeTime/chargeMoveMult, js/systems/abilities.js): erst nach chargeTime s gewirkt, dabei langsamer,
      // erneut drücken bricht ab. Verbraucht beim Auslösen bis zu tailMax Schweife (tailMin = Pflicht), je Schweif tailMult
      params: {
        damage: 70, chargeTime: 1.2, chargeMoveMult: 0.5,
        tailMin: 0, tailMax: 4, tailMult: { damage: 0.8, splashRadius: 0.08 }, // tailMax 4 fest: kein Talent erhöht den Verbrauch (Test in talents)
        kind: 'spiritOrb', speed: 300, radius: 14, range: 720, splashRadius: 110,
        effects: { burn: { dps: 10, duration: 2 } },
      },
      perRank: { damage: 0.15 },
      milestones: {
        3: { get text() { return G.t('ability.spiritOrb.rank3'); }, changes: { splashRadius: 25 } },
        5: { get text() { return G.t('ability.spiritOrb.rank5'); }, changes: { chargeTime: -0.3 } },
      },
    },
  ];

  // Paladin (0.9 P2): Glaube = Mana ohne Mana-Regeln (js/systems/faith.js), manaCost = Glaube. Farben nur Weiß, Himmelblau,
  // Warmweiß (element 'holy'). Neue Werte: dash damage/width (Treffer entlang des Vorstoßes), zone healPct (heilt den Spieler
  // je Tick, solange er im Kreis steht), buff shieldPct (Schild aus max. Leben), beam healPct/healTicks (je treffendem Tick).
  // Blenden = Markierung 'blind' mit dealt 0,5 (Getroffene verursachen halben Schaden).
  const paladin = [
    {
      id: 'shieldBash', icon: '🛡️', color: '#cfd9e6', unlockLevel: 2,
      get name() { return G.t('ability.shieldBash.name'); },
      get description() { return G.t('ability.shieldBash.text'); },
      type: 'dash', cooldown: 7,
      params: { distance: 160, duration: 0.18, damage: 55, width: 60, knockback: 400, element: 'holy', effects: { stun: { duration: 0.6 } } },
      perRank: { damage: 0.15, cooldown: -0.04 },
      milestones: {
        3: { get text() { return G.t('ability.shieldBash.rank3'); }, changes: { width: 20 } },
        5: { get text() { return G.t('ability.shieldBash.rank5'); }, changes: { effects: { stun: { duration: 1 } } } },
      },
    },
    {
      id: 'consecration', icon: '✴️', color: '#fff6dc', unlockLevel: 3,
      get name() { return G.t('ability.consecration.name'); },
      get description() { return G.t('ability.consecration.text'); },
      type: 'zone', cooldown: 14,
      params: { target: 'self', delay: 0, ticks: 12, interval: 0.5, damage: 10, radius: 120, healPct: 0.01, visual: 'consecration', element: 'holy' },
      perRank: { damage: 0.12, radius: 4 },
      milestones: {
        3: { get text() { return G.t('ability.consecration.rank3'); }, changes: { radius: 25 } },
        5: { get text() { return G.t('ability.consecration.rank5'); }, changes: { ticks: 4 } },
      },
    },
    {
      id: 'judgment', icon: '🔨', color: '#f2f7ff', unlockLevel: 5,
      get name() { return G.t('ability.judgment.name'); },
      get description() { return G.t('ability.judgment.text'); },
      type: 'zone', cooldown: 8, manaCost: 10,
      params: { target: 'mouse', range: 500, delay: 0.6, ticks: 1, interval: 0.1, damage: 110, radius: 80, visual: 'judgment', element: 'holy' },
      perRank: { damage: 0.15 },
      milestones: {
        3: { get text() { return G.t('ability.judgment.rank3'); }, changes: { radius: 25 } },
        5: { get text() { return G.t('ability.judgment.rank5'); }, changes: { effects: { stun: { duration: 0.8 } } } },
      },
    },
    {
      id: 'vow', icon: '🙏', color: '#8fc8ff', unlockLevel: 7,
      get name() { return G.t('ability.vow.name'); },
      get description() { return G.t('ability.vow.text'); },
      type: 'buff', cooldown: 16, manaCost: 25,
      params: { duration: 5, shieldPct: 0.2, ring: 'vow', castSound: 'vowCast' }, // ring 'vow': eigene Schutzkuppel (paladinLook.drawVow, 0.9 P3)
      perRank: { duration: 0.25, cooldown: -0.03 },
      milestones: {
        3: { get text() { return G.t('ability.vow.rank3'); }, changes: { shieldPct: 0.08 } },
        5: { get text() { return G.t('ability.vow.rank5'); }, changes: { healOnCast: 0.1 } },
      },
    },
    {
      id: 'sunCircle', icon: '☀️', color: '#fff6dc', unlockLevel: 10,
      get name() { return G.t('ability.sunCircle.name'); },
      get description() { return G.t('ability.sunCircle.text'); },
      type: 'nova', cooldown: 12, manaCost: 10,
      params: { radius: 170, damage: 45, element: 'holy', fx: 'sunCircle', effects: { slow: { factor: 0.6, duration: 2 }, mark: { id: 'blind', duration: 1.5, dealt: 0.5, color: '#bfe4ff' } } },
      perRank: { damage: 0.15, radius: 5 },
      milestones: {
        3: { get text() { return G.t('ability.sunCircle.rank3'); }, changes: { effects: { slow: { factor: 0.45, duration: 2 }, mark: { id: 'blind', duration: 1.5, dealt: 0.5, color: '#bfe4ff' } } } },
        5: { get text() { return G.t('ability.sunCircle.rank5'); }, changes: { radius: 40 } },
      },
    },
    {
      id: 'graceBeam', icon: '🌟', color: '#bfe4ff', unlockLevel: 13,
      get name() { return G.t('ability.graceBeam.name'); },
      get description() { return G.t('ability.graceBeam.text'); },
      type: 'beam', cooldown: 12, manaCost: 15,
      params: { length: 450, width: 24, ticks: 15, interval: 0.07, damage: 8, healPct: 0.008, healTicks: 8, element: 'holy', castSound: 'graceBeam' },
      perRank: { damage: 0.15 },
      milestones: {
        3: { get text() { return G.t('ability.graceBeam.rank3'); }, changes: { width: 12 } },
        5: { get text() { return G.t('ability.graceBeam.rank5'); }, changes: { ticks: 4 } },
      },
    },
  ];

  // Normalangriff: verändert die Werte aus js/data/classes.js (attack)
  const basicUpgrades = {
    mage: {
      name: 'Zaubergeschoss', icon: '🔹', color: '#7ff5e4',
      perRank: { damage: 0.07, cooldown: -0.02 },
      milestones: {
        2: { text: 'Größere Explosion', changes: { projectile: { splashRadius: 15 } } },
        3: { text: 'Setzt in Brand (6/s)', changes: { effects: { burn: { dps: 6, duration: 2 } } } },
        5: { text: 'Zwei Geschosse', changes: { count: 1, spread: 12 } },
      },
    },
    warrior: {
      name: 'Schwertschlag', icon: '🔸', color: '#dfe5ea',
      perRank: { damage: 0.07, cooldown: -0.02 },
      milestones: {
        2: { text: 'Mehr Reichweite', changes: { range: 15 } },
        3: { text: 'Breiterer Bogen (+30°)', changes: { arcDegrees: 30 } },
        5: { text: 'Blutung (8/s)', changes: { effects: { bleed: { dps: 8, duration: 3 } } } },
      },
    },
    ranger: {
      name: 'Pfeilschuss', icon: '🔺', color: '#a7d98c',
      perRank: { damage: 0.07, cooldown: -0.02 },
      milestones: {
        2: { text: '+5 % Krit-Chance', changes: { critBonus: 0.05 } },
        // 0.6 S Teil 2b: statt „Zwei Pfeile“ – am großen Boss trafen beide Pfeile (Grundangriff = 80–95 % des Boss-Schadens)
        3: { text: 'Mehr Reichweite (+120)', changes: { projectile: { range: 120 } } },
        5: { text: 'Pfeile durchbohren 1 Gegner', changes: { projectile: { pierce: 1 } } },
      },
    },
    necromancer: {
      name: 'Schattenklinge', icon: '🔪', color: '#8f6bff',
      perRank: { damage: 0.07, cooldown: -0.02 },
      milestones: {
        2: { text: 'Mehr Reichweite (+120)', changes: { projectile: { range: 120 } } },
        3: { text: 'Durchbohrt 1 Gegner', changes: { projectile: { pierce: 1 } } },
        5: { text: 'Zwei Klingen', changes: { count: 1, spread: 10 } },
      },
    },
    beastmaster: {
      name: 'Peitschenhieb', icon: '〰️', color: '#d9b38c',
      perRank: { damage: 0.07, cooldown: -0.02 },
      milestones: {
        2: { text: 'Mehr Reichweite (+20)', changes: { range: 20 } },
        3: { text: 'Breiterer Hieb (+25°)', changes: { arcDegrees: 25 } },
        5: { text: 'Blutung (8/s)', changes: { effects: { bleed: { dps: 8, duration: 3 } } } },
      },
    },
    paladin: {
      icon: '🔸', color: '#fff6dc',
      get name() { return G.t('ability.lightStrike.name'); },
      perRank: { damage: 0.07, cooldown: -0.02 },
      milestones: {
        2: { get text() { return G.t('ability.lightStrike.rank2'); }, changes: { range: 15 } },
        3: { get text() { return G.t('ability.lightStrike.rank3'); }, changes: { arcDegrees: 25 } },
        5: { get text() { return G.t('ability.lightStrike.rank5'); }, changes: { effects: { slow: { factor: 0.7, duration: 1 } } } },
      },
    },
    foxspirit: {
      icon: '🔹', color: '#5fe3f0',
      get name() { return G.t('ability.spiritSpark.name'); },
      perRank: { damage: 0.07, cooldown: -0.02 },
      milestones: {
        2: { get text() { return G.t('ability.spiritSpark.rank2'); }, changes: { projectile: { range: 100 } } },
        3: { get text() { return G.t('ability.spiritSpark.rank3'); }, changes: { projectile: { pierce: 1 } } },
        5: { get text() { return G.t('ability.spiritSpark.rank5'); }, changes: { count: 1, spread: 10 } },
      },
    },
  };

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  // Richtungen im Fähigkeitenbaum (optional je Klasse; ohne Eintrag: eine gemeinsame Liste)
  const branches = {
    necromancer: [
      { id: 'army', name: 'Armee', icon: '💀', description: 'Mehr und stärkere Schattendiener.' },
      { id: 'warrior', name: 'Schattenkrieger', icon: '🗡️', description: 'Eigener Kampf mit Schattenklingen und schnellen Schritten.' },
      { id: 'ruler', name: 'Herrscher', icon: '👑', description: 'Auren, Flüche und Kontrolle über das Schlachtfeld.' },
    ],
  };

  // Fähigkeiten, die nur ein Talent freischaltet (talents.js: grants). Rang steigt wie bei allen anderen
  // ab unlockLevel automatisch. Erscheinen im Menü unter „Durch Talente“.
  const talentAbilities = {
    mage: [
      {
        id: 'phaseJump', name: 'Phasensprung', icon: '💫', color: '#2fd6c4', unlockLevel: 1,
        description: 'Teleportiert dich zum Zielpunkt (höchstens 220 weit). Unverwundbar während des Sprungs.',
        type: 'dash', cooldown: 8, manaCost: 15,
        params: { distance: 220, duration: 0.08, invulnerable: true, toAim: true },
        perRank: { cooldown: -0.04, distance: 10 },
        milestones: {
          3: { text: 'Nächster Angriff kritisch', changes: { nextAttackCrit: true } },
          5: { text: 'Abklingzeit −1,5 s', changes: { cooldown: -1.5 } },
        },
      },
      {
        id: 'winterStorm', name: 'Wintersturm', icon: '🌨️', color: '#9fe0ff', unlockLevel: 1,
        description: 'Ein Frostwirbel umgibt dich, schadet und verlangsamt Gegner in der Nähe. Ein-/ausschalten, kostet Mana pro Sekunde.',
        type: 'toggle', cooldown: 1, manaCost: 0,
        params: { radius: 120, interval: 0.5, damage: 10, manaPerSecond: 3, effects: { slow: { factor: 0.6, duration: 1 } } },
        perRank: { damage: 0.12, radius: 5 },
        milestones: {
          3: { text: 'Größerer Wirbel (+20 Radius)', changes: { radius: 20 } },
          5: { text: 'Stärkere Verlangsamung (−55 %)', changes: { effects: { slow: { factor: 0.45, duration: 1 } } } },
        },
      },
    ],
    necromancer: [
      {
        id: 'sacrifice', name: 'Opfergabe', icon: '🩸', color: '#8f6bff', unlockLevel: 1,
        description: 'Alle deine Diener explodieren in dunkler Energie. Jeder Diener schadet Gegnern in seiner Nähe und heilt dich.',
        type: 'sacrifice', cooldown: 15, manaCost: 20,
        params: { radius: 90, damage: 60, healPerMinion: 0.03 },
        perRank: { damage: 0.15, radius: 5 },
        milestones: {
          3: { text: 'Heilt 4 % je Diener', changes: { healPerMinion: 0.01 } },
          5: { text: 'Größere Explosionen (+30)', changes: { radius: 30 } },
        },
      },
    ],
    // Geistfüchsin (0.5 C Teil 4b): Irrlichterkreis (Nova mit Pinselstrich-Ring fx 'brushRing') und Trugbild (beschworener
    // Köder foxMirage mit Bedrohung `threat`, js/data/summons.js; die Explosion steckt im Talent: allyExpired + allyDef)
    foxspirit: [
      {
        id: 'willoRing', icon: '🔆', color: '#5fe6ff', unlockLevel: 1,
        get name() { return G.t('ability.willoRing.name'); },
        get description() { return G.t('ability.willoRing.text'); },
        type: 'nova', cooldown: 14, manaCost: 25,
        params: { radius: 240, damage: 36, fx: 'brushRing', effects: { burn: { dps: 10, duration: 3 } } },
        perRank: { damage: 0.15, radius: 6 },
        milestones: {
          3: { get text() { return G.t('ability.willoRing.rank3'); }, changes: { radius: 30 } },
          5: { get text() { return G.t('ability.willoRing.rank5'); }, changes: { cooldown: -2 } },
        },
      },
      {
        id: 'foxMirage', icon: '🪞', color: '#9fe9f5', unlockLevel: 1,
        get name() { return G.t('ability.foxMirage.name'); },
        get description() { return G.t('ability.foxMirage.text'); },
        type: 'summon', cooldown: 16, manaCost: 30,
        params: { conjure: 'foxMirage', count: 1, duration: 6, range: 420, power: 1, ringColor: '#9fe9f5' },
        perRank: { duration: 0.25 },
        milestones: {
          3: { get text() { return G.t('ability.foxMirage.rank3'); }, changes: { duration: 1 } },
          5: { get text() { return G.t('ability.foxMirage.rank5'); }, changes: { cooldown: -2 } },
        },
      },
    ],
    beastmaster: [
      {
        id: 'beastForm', name: 'Bestienform', icon: '🐺', color: '#e6d3ab', unlockLevel: 1,
        description: 'Du verwandelst dich 8 s selbst in eine wilde Bestie: Klauenhiebe statt Peitsche, schneller, mit Lebensraub. Dein Wolf kämpft weiter.',
        type: 'buff', cooldown: 25,
        params: {
          duration: 8, moveSpeedMult: 1.3, lifesteal: 0.08, damageMult: 1.1, transformScale: 1.3, aura: '#e6d3ab', transformForm: 'wildBeast',
          // manaCost/animTime fehlten bis 0.9 P5b (Kosten NaN → Klauenhieb löste nie aus)
          basicOverride: { type: 'melee', damage: 34, cooldown: 0.45, manaCost: 0, animTime: 0.24, range: 75, arcDegrees: 130, damageType: 'physical', effects: { bleed: { dps: 6, duration: 2 } } },
        },
        perRank: { duration: 0.5 },
        milestones: {
          3: { text: '+4 % Lebensraub', changes: { lifesteal: 0.04 } },
          5: { text: 'Hält 2 s länger', changes: { duration: 2 } },
        },
      },
    ],
  };

  // Ultimative Fähigkeit je Klasse (höchstens eine): eigener Platz ULTIMATE_SLOT statt Platz 1–4. Freigeschaltet über
  // die 4. Wahl auf Ebene 6 jedes Talentbaums – talents.js erzeugt sie daraus. Klassen ohne Eintrag: keine 4. Wahl, kein Knopf.
  // talentEffects (optional): Auslöser wie bei Talenten (talents.js: effects), gelten, solange die Ultimative gewählt ist.
  const ultimates = {
    warrior: {
      id: 'warBanner', icon: '🚩', color: '#c9d6e6', unlockLevel: 18, // 0.7 F3: Stahl statt Gold
      get name() { return G.t('ability.warBanner.name'); },
      get description() { return G.t('ability.warBanner.text'); },
      type: 'field', cooldown: 70,
      params: {
        duration: 10, radius: 230, damage: 60, effects: { stun: { duration: 1 } },
        fieldDamageMult: 1.3, fieldAttackSpeedMult: 1.25, fieldTakenMult: 0.7, fieldSlow: 0.7,
        extendPerKill: 0.5, extendMax: 5, finalDamage: 120, visual: 'banner', castSound: 'warHorn',
      },
      perRank: { damage: 0.12, finalDamage: 15 },
      milestones: {
        3: { get text() { return G.t('ability.warBanner.rank3'); }, changes: { radius: 40 } },
        5: { get text() { return G.t('ability.warBanner.rank5'); }, changes: { healOnCast: 0.2 } },
      },
    },
    ranger: {
      id: 'huntMoon', icon: '🌙', color: '#c9dcff', unlockLevel: 18,
      get name() { return G.t('ability.huntMoon.name'); },
      get description() { return G.t('ability.huntMoon.text'); },
      type: 'buff', cooldown: 75,
      params: {
        duration: 8, critChance: 0.25, shotCount: 3, shotSpread: 14, shotPierce: 2, shotDamage: 0.6, shotStyle: 'moonArrow',
        markOnHit: { id: 'moonMark', duration: 20, max: 10, color: '#dfe9ff', shape: 'moon' },
        strikeDamage: 14, sky: 'moon', castSound: 'moonRise',
      },
      perRank: { strikeDamage: 2 },
      milestones: {
        3: { get text() { return G.t('ability.huntMoon.rank3'); }, changes: { strikeDamage: 5 } },
        5: { get text() { return G.t('ability.huntMoon.rank5'); }, changes: { duration: 2 } },
      },
    },
    mage: {
      id: 'blackHole', name: 'Schwarzes Loch', icon: '🌀', color: '#2a9d9a', unlockLevel: 18,
      description: 'Ultimative Fähigkeit: Zieht Gegner am Zielpunkt zusammen und fügt laufend Schaden zu.',
      type: 'zone', cooldown: 70, manaCost: 60,
      params: { target: 'mouse', range: 600, delay: 0.2, ticks: 12, interval: 0.25, damage: 21, radius: 180, pull: 260, visual: 'void', core: '#e0b04a' },
      perRank: { damage: 0.15, radius: 8 },
      milestones: {
        3: { text: 'Hält länger (+4 Treffer)', changes: { ticks: 4 } },
        5: { text: 'Explodiert am Ende (350 Schaden)', changes: { finalDamage: 350 } },
      },
    },
    necromancer: {
      id: 'shadowMonarch', name: 'Schattenmonarch', icon: '👑', color: '#8f6bff', unlockLevel: 18,
      description: 'Ultimative Fähigkeit: Eine dunkle Aura umgibt dich, deine Diener werden stärker und schneller. Gegner, die du dabei mit dem Normalangriff tötest, werden für 8 s zu Schattendienern.',
      type: 'buff', cooldown: 70, manaCost: 60,
      params: { duration: 11, minionDamageMult: 1.8, minionSpeedMult: 1.3, damageMult: 1.25, aura: '#8f6bff' },
      perRank: { duration: 0.5, minionDamageMult: 0.05 },
      milestones: {
        3: { text: '5 % Lebensraub', changes: { lifesteal: 0.05 } },
        5: { text: 'Bosse und Mini-Bosse hinterlassen Seelen (Diener für 8 s)', changes: { bossSouls: true } },
      },
      talentEffects: [{ on: 'kill', if: { source: 'basic', buff: 'shadowMonarch' }, do: { type: 'raiseFrom', duration: 8 } }],
    },
    beastmaster: {
      id: 'wildBond', name: 'Bund der Wildnis', icon: '🌕', color: '#a9d67f', unlockLevel: 18,
      description: 'Ultimative Fähigkeit: Du und dein Wolf werdet eins mit der Wildnis – er wächst, ihr werdet stärker und heilt euch durch Treffer.',
      type: 'buff', cooldown: 70,
      params: { duration: 10, damageMult: 1.25, lifesteal: 0.06, beastDamageMult: 2.2, beastSpeedMult: 1.3, beastScale: 1.5, aura: '#a9d67f' },
      perRank: { duration: 0.5, beastDamageMult: 0.05 },
      milestones: {
        3: { text: '−20 % erlittener Schaden', changes: { damageTakenMult: 0.8 } },
        5: { text: 'Wirkt 4 s länger', changes: { duration: 4 } },
      },
    },
    // Geistfüchsin: Grund-Ultimative (innate = ohne Talent ab unlockLevel, Beschluss 04.12.2026). Nur bei tailMin Schweifen,
    // verbraucht sie alle, danach tailsAfter. Verwandlung (gemeinsamer Baustein mit „Bestienform“): transformForm = eigene
    // Zeichnung (classVisuals), basicOverride.inherit = Grundangriff mit Rang-Werten als Salve, abilitySet = feste Werte je
    // Fähigkeit, cooldownRate = Abklingzeiten laufen schneller (1 = doppelt so schnell = −50 %)
    foxspirit: {
      id: 'foxAwaken', icon: '✨', color: '#5fe6ff', unlockLevel: 18, innate: true,
      get name() { return G.t('ability.foxAwaken.name'); },
      get description() { return G.t('ability.foxAwaken.text'); },
      type: 'buff', cooldown: 66, // 0.5 C Teil 4b (Nutzer 08.12.2026): 20 → 60 s, tailsAfter 3 → 1 (Talent „Nachglühen“: +2); 4c: 60 → 66 s
      params: {
        duration: 8, moveSpeedMult: 1.25, cooldownRate: 1, transformForm: 'foxAwaken', castSound: 'moonRise',
        tailMin: 9, tailMax: 9, tailsAfter: 1,
        basicOverride: { inherit: true, count: 3, spread: 18, damageMult: 0.6, projectile: { kind: 'foxfireSmall', radius: 6, homing: 6 } },
        abilitySet: { tailWhip: { hits: 4 } },
      },
      perRank: { duration: 0.25 },
      milestones: {
        3: { get text() { return G.t('ability.foxAwaken.rank3'); }, changes: { damageMult: 1.1 } },
        5: { get text() { return G.t('ability.foxAwaken.rank5'); }, changes: { duration: 2 } },
      },
    },
  };

  // Paladin: Himmelsurteil – 4. Wahl auf Ebene 6 jedes Talentbaums (talentOnly; die Bäume kommen in 0.9 P3).
  // Typ 'verdict': waves Säulenwellen im Abstand interval auf jeden Gegner im Bild (damage je Säule, Säule radius nur Optik).
  ultimates.paladin = {
    id: 'skyVerdict', icon: '🪽', color: '#f2f7ff', unlockLevel: 18,
    get name() { return G.t('ability.skyVerdict.name'); },
      get description() { return G.t('ability.skyVerdict.text'); },
    type: 'verdict', cooldown: 70,
    params: { waves: 6, interval: 8 / 6, damage: 40, radius: 45, element: 'holy', castSound: 'skyVerdict' },
    perRank: { damage: 0.12 },
    milestones: {
        3: { get text() { return G.t('ability.skyVerdict.rank3'); }, changes: { waves: 2 } },
        5: { get text() { return G.t('ability.skyVerdict.rank5'); }, changes: { healOnCast: 0.2 } },
      },
  };

  const byClass = { mage, warrior, ranger, necromancer, beastmaster, foxspirit, paladin };
  const byId = {};
  for (const classId of Object.keys(byClass)) {
    for (const a of byClass[classId]) {
      a.classId = classId;
      a.maxRank = MAX_RANK;
      byId[a.id] = a;
    }
  }
  for (const classId of Object.keys(talentAbilities)) {
    for (const a of talentAbilities[classId]) {
      a.classId = classId;
      a.maxRank = MAX_RANK;
      a.talentOnly = true;
      byId[a.id] = a;
    }
  }
  for (const classId of Object.keys(ultimates)) {
    const a = ultimates[classId];
    a.classId = classId;
    a.maxRank = MAX_RANK;
    a.talentOnly = !a.innate; // innate: Grund-Ultimative der Klasse, ohne Talent ab unlockLevel (Geistfüchsin)
    a.ultimate = true;
    byId[a.id] = a;
  }

  const SLOT_COUNT = 4;
  G.abilityData = deepFreeze({
    MAX_RANK,
    SLOT_COUNT,
    ULTIMATE_SLOT: SLOT_COUNT, // Platznummer der Ultimativen (nach den frei belegbaren), für Tastatur, Touch und Controller gleich
    ultimates,
    BASIC_MAX_RANK: MAX_RANK,
    // Ab Patch 0.2 steigen Ränge automatisch: Rang 1 bei Freischaltung, dann alle 7 Stufen +1
    // (Balance 0.2: 6 → 7, damit wie in 0.1 erst mit Stufe 46 alles voll ausgebaut ist)
    RANK_EVERY_LEVELS: 7,
    BASIC_UNLOCK_LEVEL: 5, // Normalangriff verbessert sich wie eine Fähigkeit mit Freischaltung auf Stufe 5
    byClass,
    byId,
    talentAbilities,
    basicUpgrades,
    branches,
  });
})();
