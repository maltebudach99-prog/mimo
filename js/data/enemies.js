// Gegnertypen (reine Daten). Logik: js/systems/enemyAI.js, js/systems/enemySystem.js
// Aussehen: js/entities/enemyVisuals.js
//
// Felder:
//   category   normal | fast | strong | ranged | magic | elite | miniboss | boss
//   hp, damage, speed (Pixel/s), radius        Grundwerte (Welle 1), steigen pro Welle (js/data/waves.js)
//   behavior   chase | zigzag | kite | boss    Bewegungsart; scripted (0.6 T4) = eigener Turm-Boss, gesteuert von js/systems/bossKit.js
//              mit den Daten in js/data/bosses.js (Feld boss = Schlüssel in G.bossData.defs)
//   movement   { preferredRange, minRange, maxRange }  für kite/boss
//   attack     Hauptangriff, abilities: Sonderfähigkeiten (beide gleiche Aktionsformate, s. u.)
//   patterns   nur Bosse: Angriffsmuster, werden der Reihe nach ausgeführt
//   spawn      { minWave, threat, weight }; null = erscheint nur durch Beschwörung/Teilung
//   rewards    { xp, glueglue: [min, max], glueglueChance, healChance, manaChance }
//   group      Monstergruppe (0.8 W1): undead | shadow | beast | humanoid | elemental | cosmic; Objekte (prop) ohne. Daten: js/data/enemyGroups.js
//
// Aktionen (type): melee, shoot, explode, charge, blink, summon, nova, slam, spiral, barrage, groundStrike, strikeLine,
//                  tornado, vortex, rods, mapPattern (seit 0.4, brauchen js/systems/worldHazards.js)
//   tornado       wandernde Wirbel: count (Fächer vor dem Gegner), tornado { radius, pullRadius, pull, speed, turn, life, form, hitEvery, damage }
//   vortex        Sog zum Gegner (duration s, pullRadius, pull = Anteil Lauftempo), danach Druckwelle radius mit push (Pixel)
//   mapPattern    kartenweites Muster um das Ziel: pattern = id aus js/data/mapPatterns.js (nur eines gleichzeitig)
//   rods          count Blitzstäbe (minion, prop) im Ring (ring) um das Ziel, Stromwände wall { delay, life, width, hitEvery, damage }
//   phases        Bosse/Mini-Bosse: [{ threshold, patterns?, abilities?, cooldownMultiplier?, speedMultiplier?, pause? }] (enemyAI)
//   intro         Mini-Boss mit großer Namenseinblendung wie ein Endboss
//   groundStrike  Blitze auf das Ziel: strike { radius, windup (Warnkreis), count, spread, gap }
//   strikeLine    Blitzlinie durch das Ziel: strike { radius, windup, count (ungerade) }, lines: 2 = Kreuz
//   explode       chain { count, range, heavy, strike }: Entladung springt auf die nächsten Gegner über
//   melee         push: Stoß des Spielers in Pixeln, wenn der Treffer ankommt
//   Turm 0.6 T3 (js/systems/enemyAI.js, js/systems/groundZones.js, js/data/groundZones.js):
//   zone          Bodenzone: layout point | row (count, gap, rowAt 'target') | web (count Linien) | beam (Strahl, bounce { angle, length }),
//                 spread, range, sight (nur mit Sicht), zone = Vorlage (ZONE_* unten, Format siehe groundZones.js)
//   leap          Sprung: range, minRange, air (Flugzeit s), radius (Landeschaden), damageMult, burrow (Eingraben statt Flug)
//   cover         Deckungsblock: block (Schlüssel in groundZones.js), at 'behind'|'front', offset, life, range
//   shell         Panzer: duration, range, below (Anteil Leben, ab dem sie greift); shellFactor = Schaden × Faktor in der Schale
//   bubble        Schutzblasen auf Verbündete: range, count, share (Schadensanteil), duration
//   link          Verbindung zweier Gegner mit Stromwand: range, wall { delay, life, width, hitEvery, damage }
//   blink         mode 'side' = seitlich ausweichen (distance, maxDist)
//   vortex        zusätzlich cone (Grad): Sog nur im Kegel vor dem Gegner; Obergrenze gleichzeitiger Kegel: G.groundZoneData.warnCaps
//   charge        zusätzlich pushSide (seitlicher Stoß), endBlast { radius, delay, damageMult } (Schlag am Ende)
//   trail         { every s, zone } Gegner hinterlässt Bodenzonen (perOwner begrenzt)
//   aura          { radius, speed } Verbündete im Umkreis laufen schneller (Faktor)
//   role          Rollen-Band (docs/turm.md 6d): swarm | melee | ranged | tank | support | summoner
//   tower         Bereich der eigenen Turm-Gegner: B1 Feuer | B2 Wasser | B3 Erde | B4 Blitz | B5 Schatten | B6 Eis | B7 Gift | B8 Licht | B9 Maschinen | B10 Chaos
//   Turm 0.6 T3 Teil 2: portal { range, minion, count, maxMinions, carry, portalZone } (N7), wall { range, minRange, block, life },
//                 zone layout 'self' (am Gegner), Felder stealth/frontShield/sight/fixed/burst/onDeath.zone (siehe Abschnitt B5–B7)
//   Turm 0.6 T3 Teil 3: turret (N5), zone motion/trigger (N6, Minen), element, swap, blink 'toward', barrage laser/lock, bubble look,
//                 onDeath.split.cap/family, innate (siehe Abschnitt B8–B10)
//   Alle haben windup (Vorwarnzeit, in der der Angriff sichtbar angekündigt wird) und cooldown.
//   effect: { poison: { dps, duration } } oder { slow: { factor, duration } }
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Geschoss-Vorlagen
  const P = {
    arrow: { kind: 'arrow', speed: 330, radius: 4, color: '#d8c39a' },
    bone: { kind: 'bone', speed: 340, radius: 5, color: '#efe8d2' },
    poison: { kind: 'orb', speed: 260, radius: 7, color: '#7ddc3a' },
    venom: { kind: 'orb', speed: 260, radius: 7, color: '#4a6a22', rim: '#c8d0b0', core: '#e0e4cc' }, // B7: Gift-Grün dunkel (≤ 40 %), fahler Rand für Kontrast; helle Limette bleibt Heil-Signal
    feather: { kind: 'feather', speed: 360, radius: 4, color: '#e0c08a' },
    fireball: { kind: 'orb', speed: 260, radius: 11, color: '#ff7a1a' },
    fireSmall: { kind: 'orb', speed: 220, radius: 7, color: '#ff9a3a' },
    shadow: { kind: 'orb', speed: 300, radius: 7, color: '#9b59ff' },
    necro: { kind: 'orb', speed: 280, radius: 7, color: '#6dff9a' },
    ice: { kind: 'shard', speed: 380, radius: 5, color: '#9fe0ff' },
    crystal: { kind: 'shard', speed: 300, radius: 6, color: '#c79bff' },
    voidOrb: { kind: 'orb', speed: 240, radius: 8, color: '#c06bff' },
    stormFeather: { kind: 'feather', speed: 360, radius: 4, color: '#bfe4ff' },
    spark: { kind: 'orb', speed: 230, radius: 7, color: '#ffe98a' },
    emberOrb: { kind: 'orb', speed: 210, radius: 8, color: '#d070b0' },
    waterOrb: { kind: 'orb', speed: 230, radius: 7, color: '#5ad0c0' },
    // T3 Teil 3 (art-director): B8 Perlgeschoss (dunkler Rand, Kern nie reinweiß), B9 Plasma (gefüllt), B10 Rissgeschoss
    pearl: { kind: 'orb', speed: 250, radius: 6, color: '#e6e0cc', rim: '#1c1830', core: '#f2e8c8' },
    plasma: { kind: 'orb', speed: 300, radius: 6, color: '#8fe8ff', rim: '#1a4a60', core: '#e8fcff' },
    riftShard: { kind: 'shard', speed: 280, radius: 6, color: '#b02a9c', rim: '#e6d8ff', core: '#e6d8ff' },
  };

  // Bodenzonen-Vorlagen der Turm-Gegner (Format: js/data/groundZones.js)
  const ZONE_EMBER = { shape: 'circle', radius: 26, warn: 1.0, active: 0.25, fade: 0.35, hit: 0.9, look: 'ember' };
  const ZONE_LAVA = { shape: 'circle', radius: 24, warn: 1.0, active: 4.0, fade: 1.0, dps: 0.35, hitEvery: 0.5, look: 'lava', perOwner: 6 };
  const ZONE_WEB = { shape: 'line', radius: 10, length: 220, warn: 1.0, active: 3.0, fade: 0.6, dps: 0.15, hitEvery: 0.5, effect: { slow: { factor: 0.55, duration: 0.8 } }, look: 'web' };
  const ZONE_ROOT = { shape: 'circle', radius: 42, warn: 0.8, active: 0.2, fade: 0.4, hit: 0.5, effect: { root: { duration: 1.0 } }, look: 'root' };
  const ZONE_ROCK = { shape: 'circle', radius: 30, warn: 1.0, active: 0.2, fade: 0.5, hit: 1.0, look: 'rock' };
  const ZONE_BEAM = { shape: 'line', radius: 14, length: 360, warn: 1.0, active: 0.25, fade: 0.3, hit: 1.0, look: 'beam' };
  // T3 Teil 2 (B5–B7): Portal-Ausgang (nur Ankündigung), Frostfeld, Kristall-Platzen, wachsende Lache, Netz, Sporenwolke, Seuche
  const ZONE_PORTAL = { shape: 'circle', radius: 30, warn: 1.0, active: 0.3, fade: 0.3, look: 'portal', cap: 'portal' };
  const ZONE_FROST = { shape: 'circle', radius: 60, warn: 1.2, active: 3.0, fade: 0.6, dps: 0.2, hitEvery: 0.5, effect: { slow: { factor: 0.75, duration: 0.6 } }, look: 'frost', cap: 'frost', perOwner: 1, maxActive: 4 };
  const ZONE_SHARD = { shape: 'circle', radius: 64, warn: 1.2, active: 0.2, fade: 0.4, hit: 1.0, look: 'shard', cap: 'burst' };
  const ZONE_POOL = { shape: 'circle', radius: 22, warn: 1.0, active: 6.0, fade: 1.0, dps: 0.3, hitEvery: 0.5, effect: { poison: { dps: 2, duration: 2 } }, look: 'poison', cap: 'pool', grow: { to: 64, time: 4 }, perOwner: 1, maxActive: 6 };
  const ZONE_WEB2 = { shape: 'circle', radius: 56, warn: 1.2, active: 3.5, fade: 0.6, dps: 0.1, hitEvery: 0.5, effect: { slow: { factor: 0.6, duration: 0.8 } }, look: 'web2', cap: 'web', perOwner: 1, maxActive: 4 };
  const ZONE_SPORE = { shape: 'circle', radius: 44, warn: 1.0, active: 5.0, fade: 1.0, dps: 0.35, hitEvery: 0.5, effect: { poison: { dps: 2, duration: 2 } }, look: 'spore', cap: 'spore', drift: { speed: 45, turn: 0.6 }, perOwner: 1, maxActive: 4 };
  const ZONE_PLAGUE_AURA = { shape: 'circle', radius: 58, warn: 1.2, active: 1.2, fade: 0.5, dps: 0.3, hitEvery: 0.5, look: 'plague', perOwner: 1, maxActive: 4 };
  const ZONE_PLAGUE = { shape: 'circle', radius: 72, warn: 1.2, active: 3.0, fade: 1.0, dps: 0.4, hitEvery: 0.5, effect: { poison: { dps: 3, duration: 2 } }, look: 'plague' };

  // T3 Teil 3 (B8–B10). Drehstrahl: Spitze 260 px × 14°/s = 64 px/s < 95 px/s (Slow-Deckel, balance-analyst); Säge: Bahn 320 px,
  // Klinge r 22, hin und zurück in 2,5 s; Mine: 1 s scharf, Auslöser 30 px, 0,5 s Zündung, Explosion r 48, nie näher als 60 px am Spieler
  const ZONE_SPEAR = { shape: 'line', radius: 12, length: 320, warn: 1.0, active: 0.25, fade: 0.3, hit: 1.0, look: 'spear', cap: 'spear' };
  const ZONE_SPIN = { shape: 'line', radius: 12, length: 260, warn: 1.2, active: 4.0, fade: 0.4, dps: 0.6, hitEvery: 0.4, look: 'spin', cap: 'sweep', motion: { kind: 'spin', speed: 14 }, ownerBound: true, perOwner: 1, maxActive: 2 };
  const ZONE_SAW = { shape: 'line', radius: 22, length: 320, warn: 1.0, active: 2.5, fade: 0.2, dps: 1.2, hitEvery: 0.5, look: 'saw', cap: 'saw', motion: { kind: 'boomerang' }, ownerBound: true, perOwner: 1 };
  const ZONE_MINE = { shape: 'circle', radius: 48, warn: 1.0, active: 8.0, fade: 0.35, hit: 1.1, look: 'mine', cap: 'mine', trigger: { radius: 30, delay: 0.5, body: 12 }, perOwner: 2, maxActive: 8, minGap: 60 };
  const ZONE_GLOW = { shape: 'circle', radius: 40, warn: 1.0, active: 0.25, fade: 0.35, hit: 0.9, look: 'ember' }; // Wechselbalg Glut
  const ZONE_SWAP = { shape: 'circle', radius: 30, warn: 1.0, active: 0.3, fade: 0.3, look: 'swap', cap: 'portal' };
  const ZONE_SHOCK = { shape: 'circle', radius: 34, warn: 1.0, active: 0.2, fade: 0.4, hit: 1.0, look: 'rift', cap: 'row' };
  // T4 A3 Turm-Eliten (balance-analyst): Glutkohlen (Brandhüter), Wurzelwand (Steinhirte, Zone setzt Deckungsblock mit Wege-Prüfung),
  // Samen-Fessel (Wurzelsamen platzt), Stampfen r 90 / Kettenschwung r 110 / Polstoß r 120 um sich selbst (Warnung 1,5 s; der Spieler steht
  // mindestens am Körper: r − 40 + 12 ≤ 95 × 1,25). Werte nach der Tabelle in docs/turm-bosse-ideen.md (T4 A1)
  const ZONE_COALS = { shape: 'circle', radius: 60, warn: 1.5, active: 3.0, fade: 0.6, dps: 0.45, hitEvery: 0.5, look: 'coals', perOwner: 2, maxActive: 4 };
  const ZONE_ROOTWALL = { shape: 'circle', radius: 30, warn: 1.5, active: 0.2, fade: 0.3, look: 'root', cap: 'wall', block: 'rootWall', blockLife: 8, perOwner: 3 };
  const ZONE_SEED = { shape: 'circle', radius: 40, warn: 1.0, active: 0.2, fade: 0.4, hit: 0.4, effect: { root: { duration: 1.0 } }, look: 'root', cap: 'burst' };
  const ZONE_STOMP = { shape: 'circle', radius: 90, warn: 1.5, active: 0.2, fade: 0.4, hit: 1.2, look: 'rock', perOwner: 2 };
  const ZONE_SWING = { shape: 'circle', radius: 110, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.9, look: 'ember', perOwner: 2 };
  const ZONE_POLE = { shape: 'circle', radius: 120, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, push: 200, look: 'beam', perOwner: 2 };
  // E1–E3 (Turm-Eliten, enemyAI eliteAfter): lock = Sperre s nach jedem Manöver, tired = s erschöpft nach dem schweren Manöver (heavy),
  // taken = Schadensfaktor solange erschöpft; Nahkampf ≤ 1 Treffer je 2 s und ≤ 0,6 × Eliteschaden (Test E3)
  const ELITE = { lock: 2.5, tired: 1.5, taken: 1.25 };
  // T4 B2 Turm-Eliten B2/B6/B7: Blasenfeld (Muschelbrecher, langsam), Speerreihe/Splitterwurf (Splitterjäger, nichts bleibt liegen),
  // Mahlstaub/Staubspur (Mahlsteinträger; Giftlache nur kurz beim Einschlag, Nutzer 23.12.2026). Warnung immer 1,5 s.
  const ZONE_BUBBLES = { shape: 'circle', radius: 55, warn: 1.5, active: 3.0, fade: 0.6, dps: 0.3, hitEvery: 0.5, effect: { slow: { factor: 0.7, duration: 0.6 } },
    look: 'foam', perOwner: 2, maxActive: 4 };
  const ZONE_SPEARROW = { shape: 'circle', radius: 40, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.9, look: 'frost', cap: 'row' };
  const ZONE_SHARDS = { shape: 'circle', radius: 60, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'shard', perOwner: 2, maxActive: 4 };
  const ZONE_MILLDUST = { shape: 'circle', radius: 100, warn: 1.5, active: 0.4, fade: 0.5, hit: 0.7, effect: { poison: { dps: 2, duration: 2 } }, look: 'poison', perOwner: 2 };
  // Giftwolke eines reifen Ablegers (Morbarg, T4 B2b): r 150, 8 s, eigene Warnung 2,0 s (166 px mit 95 px/s), höchstens 3 gleichzeitig (Signatur Pilzgarten)
  const ZONE_MOLDCLOUD = { shape: 'circle', radius: 150, warn: 2.0, active: 8, fade: 1.0, dps: 0.35, hitEvery: 0.5, look: 'mold', maxActive: 3, cap: 'burst', danger: true }; // danger: Verbündete meiden sie (bossKit.dangerAt)
  // T4 C3 (B5 Sargschlepper, B8 Glockenträger)
  const ZONE_GRAVEDUST = { shape: 'circle', radius: 90, warn: 1.5, active: 0.4, fade: 0.5, hit: 0.7, look: 'gravedust', perOwner: 2 };
  const ZONE_BONEROW = { shape: 'circle', radius: 40, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.7, look: 'gravedust', cap: 'row' };
  const ZONE_BELL = { shape: 'circle', radius: 90, warn: 1.5, active: 0.3, fade: 0.5, hit: 0.6, look: 'marble', perOwner: 2 };
  const ZONE_BELLSHARD = { shape: 'circle', radius: 55, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.5, look: 'marble', perOwner: 2, maxActive: 4 };
  // T4 D2 (B9 Kesselheizer, B10 Schollenwächter)
  const ZONE_PRESSURE = { shape: 'circle', radius: 90, warn: 1.5, active: 0.3, fade: 0.5, hit: 0.6, look: 'rivet', perOwner: 2 };
  const ZONE_RIVETROW = { shape: 'circle', radius: 40, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.6, look: 'rivet', cap: 'row' };
  const ZONE_SLABHIT = { shape: 'circle', radius: 90, warn: 1.5, active: 0.3, fade: 0.5, hit: 0.6, look: 'shardrift', perOwner: 2 };
  const ZONE_CRACKROW = { shape: 'circle', radius: 40, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.6, look: 'shardrift', cap: 'row' };
  const ZONE_DUSTPOOL = { shape: 'circle', radius: 50, warn: 1.5, active: 0.6, fade: 0.5, hit: 0.6, effect: { poison: { dps: 2, duration: 2 } }, look: 'poison', cap: 'row' };
  const POISON_LIGHT = { poison: { dps: 2, duration: 3 } };
  const POISON = { poison: { dps: 3, duration: 3 } };
  const SLOW = { slow: { factor: 0.55, duration: 1.6 } };
  const ICE_SLOW = { slow: { factor: 0.8, duration: 1.0 } }; // Eis-Geschoss (B6, zählt in den Slow-Deckel)
  const COLD = { cold: { stacks: 1 } };                       // Kälte-Stapel (Eiswolf)

  // Patch 0.3.2: Standardgegner +35 % Tempo (gedeckelt auf 90 % der langsamsten Klasse, schnelle Typen unverÃ¤ndert),
  // Nahkampf-Reichweite der Standardgegner +50 % (Ausholzeiten unverÃ¤ndert)
  const enemies = {
    // ================= NORMAL =================
    slime: {
      name: 'Schleim', category: 'normal',
      hp: 22, damage: 6, speed: 115, radius: 14, behavior: 'chase',
      attack: { type: 'melee', range: 9, windup: 0.35, cooldown: 1.1 },
      onDeath: { split: { minion: 'smallSlime', count: 2 } },
      spawn: { minWave: 1, threat: 1, weight: 10 },
      rewards: { xp: 4, glueglue: [1, 2], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { form: 'slime', shape: 'blob', body: '#5fcf5f', accent: '#2f8f3a', eyes: '#123012' },
    },
    smallSlime: {
      name: 'Kleiner Schleim', category: 'normal',
      hp: 8, damage: 3, speed: 115, radius: 9, behavior: 'chase',
      attack: { type: 'melee', range: 4, windup: 0.3, cooldown: 1.0 },
      spawn: null,
      rewards: { xp: 1, glueglue: [1, 1], glueglueChance: 0.3, healChance: 0, manaChance: 0 },
      visual: { form: 'smallSlime', shape: 'blob', body: '#9be89b', accent: '#4fae4f', eyes: '#123012' },
    },
    goblin: {
      name: 'Goblin', category: 'normal',
      hp: 28, damage: 8, speed: 162, radius: 13, behavior: 'chase',
      attack: { type: 'melee', range: 15, windup: 0.3, cooldown: 1.0 },
      spawn: { minWave: 1, threat: 1.5, weight: 9 },
      rewards: { xp: 6, glueglue: [1, 3], glueglueChance: 0.7, healChance: 0.04, manaChance: 0.04 },
      visual: { form: 'goblin', shape: 'humanoid', body: '#6b4f2a', skin: '#7bb661', eyes: '#ffdd33', weapon: 'dagger', headgear: 'ears' },
    },
    skeletonWarrior: {
      name: 'Skelettkrieger', category: 'normal',
      hp: 40, damage: 10, speed: 135, radius: 14, behavior: 'chase',
      attack: { type: 'melee', range: 21, windup: 0.4, cooldown: 1.2 },
      spawn: { minWave: 2, threat: 2, weight: 8 },
      rewards: { xp: 8, glueglue: [1, 3], glueglueChance: 0.7, healChance: 0.04, manaChance: 0.04 },
      visual: { form: 'skeletonWarrior', shape: 'humanoid', body: '#cfc8b0', skin: '#efe8d2', eyes: '#ff4040', weapon: 'sword', headgear: 'helmet' },
    },
    zombie: {
      name: 'Zombie', category: 'normal',
      hp: 60, damage: 12, speed: 95, radius: 15, behavior: 'chase',
      attack: { type: 'melee', range: 15, windup: 0.5, cooldown: 1.4, effect: POISON_LIGHT },
      spawn: { minWave: 3, threat: 2, weight: 6 },
      rewards: { xp: 9, glueglue: [1, 4], glueglueChance: 0.7, healChance: 0.05, manaChance: 0.04 },
      visual: { form: 'zombie', shape: 'humanoid', body: '#4f5d43', skin: '#7f9b6c', eyes: '#e8ff7a', weapon: 'claws', headgear: 'none' },
    },

    // ================= SCHNELL =================
    giantRat: {
      name: 'Pestratte', category: 'fast',
      hp: 14, damage: 5, speed: 215, radius: 10, behavior: 'chase',
      attack: { type: 'melee', range: 6, windup: 0.2, cooldown: 0.8, effect: POISON_LIGHT },
      spawn: { minWave: 2, threat: 1, weight: 7 },
      rewards: { xp: 4, glueglue: [1, 2], glueglueChance: 0.5, healChance: 0.02, manaChance: 0.02 },
      visual: { form: 'giantRat', shape: 'quadruped', body: '#7a6a5a', accent: '#c9a3a3', eyes: '#ff3030', tail: true },
    },
    shadowWolf: {
      name: 'Schattenwolf', category: 'fast',
      hp: 34, damage: 9, speed: 190, radius: 14, behavior: 'chase',
      attack: { type: 'melee', range: 10, windup: 0.25, cooldown: 0.9 },
      abilities: [{ type: 'charge', windup: 0.6, cooldown: 4, speed: 520, duration: 0.45, minRange: 120, maxRange: 360 }],
      spawn: { minWave: 3, threat: 2.5, weight: 6 },
      rewards: { xp: 9, glueglue: [2, 4], glueglueChance: 0.7, healChance: 0.04, manaChance: 0.04 },
      visual: { form: 'shadowWolf', shape: 'quadruped', body: '#3b3550', accent: '#6a5f8f', eyes: '#c58bff', tail: true, ears: true },
    },
    bloodBat: {
      name: 'Blutfledermaus', category: 'fast',
      hp: 16, damage: 6, speed: 235, radius: 11, behavior: 'zigzag',
      attack: { type: 'melee', range: 6, windup: 0.2, cooldown: 0.9, lifesteal: 1 },
      spawn: { minWave: 4, threat: 1.2, weight: 6 },
      rewards: { xp: 5, glueglue: [1, 2], glueglueChance: 0.5, healChance: 0.03, manaChance: 0.03 },
      visual: { form: 'bloodBat', shape: 'winged', body: '#5a1520', accent: '#a3283a', eyes: '#ffcc00' },
    },
    fireImp: {
      name: 'Feuerwichtel', category: 'fast',
      hp: 18, damage: 22, speed: 205, radius: 11, behavior: 'chase',
      attack: { type: 'explode', triggerRange: 45, windup: 0.75, radius: 70 },
      spawn: { minWave: 6, threat: 2, weight: 5 },
      rewards: { xp: 7, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { form: 'fireImp', shape: 'demon', body: '#ff6a2b', accent: '#ffd23f', eyes: '#fff3a0', small: true },
    },
    hellhound: {
      name: 'Höllenhund', category: 'fast',
      hp: 75, damage: 14, speed: 210, radius: 16, behavior: 'chase',
      attack: { type: 'melee', range: 10, windup: 0.25, cooldown: 0.9 },
      abilities: [{ type: 'charge', windup: 0.5, cooldown: 3.5, speed: 560, duration: 0.5, minRange: 120, maxRange: 380 }],
      spawn: { minWave: 14, threat: 4, weight: 4 },
      rewards: { xp: 16, glueglue: [3, 6], glueglueChance: 0.8, healChance: 0.06, manaChance: 0.05 },
      visual: { form: 'hellhound', shape: 'quadruped', body: '#3a140e', accent: '#ff7a1a', eyes: '#ffe14a', tail: true, ears: true, flames: true },
    },

    // ================= STARK =================
    orcBrute: {
      name: 'Ork-Schläger', category: 'strong',
      hp: 130, damage: 20, speed: 128, radius: 19, behavior: 'chase',
      attack: { type: 'melee', range: 24, windup: 0.6, cooldown: 1.6, aoe: 45 },
      spawn: { minWave: 7, threat: 4, weight: 5 },
      rewards: { xp: 18, glueglue: [3, 6], glueglueChance: 0.8, healChance: 0.08, manaChance: 0.06 },
      visual: { form: 'orcBrute', shape: 'humanoid', body: '#5a3d22', skin: '#5d8a3a', eyes: '#ff4a2a', weapon: 'axe', headgear: 'tusks' },
    },
    iceGolem: {
      name: 'Eisgolem', category: 'strong',
      hp: 240, damage: 24, speed: 88, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 27, windup: 0.8, cooldown: 2.0, aoe: 70, effect: SLOW },
      spawn: { minWave: 10, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [4, 8], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { form: 'iceGolem', shape: 'golem', body: '#9fd8ff', accent: '#e8f8ff', eyes: '#2a6fff' },
    },
    minotaur: {
      name: 'Minotaurus', category: 'strong',
      hp: 180, damage: 22, speed: 149, radius: 20, behavior: 'chase',
      attack: { type: 'melee', range: 21, windup: 0.5, cooldown: 1.4 },
      abilities: [{ type: 'charge', windup: 0.8, cooldown: 5, speed: 620, duration: 0.6, minRange: 140, maxRange: 420, damageMult: 1.3 }],
      spawn: { minWave: 16, threat: 6, weight: 3 },
      rewards: { xp: 28, glueglue: [4, 8], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { form: 'minotaur', shape: 'humanoid', body: '#5c3a22', skin: '#7a4a2a', eyes: '#ff2a2a', weapon: 'axe', headgear: 'horns' },
    },

    // ================= FERNKAMPF =================
    goblinArcher: {
      name: 'Goblinbogenschütze', category: 'ranged',
      hp: 22, damage: 7, speed: 149, radius: 13, behavior: 'kite',
      movement: { preferredRange: 260, minRange: 180, maxRange: 340 },
      attack: { type: 'shoot', range: 420, windup: 0.35, cooldown: 1.6, projectile: P.arrow },
      spawn: { minWave: 2, threat: 2, weight: 6 },
      rewards: { xp: 7, glueglue: [1, 3], glueglueChance: 0.7, healChance: 0.04, manaChance: 0.04 },
      visual: { form: 'goblinArcher', shape: 'humanoid', body: '#3f5a2a', skin: '#7bb661', eyes: '#ffdd33', weapon: 'bow', headgear: 'ears' },
    },
    skeletonArcher: {
      name: 'Skelettschütze', category: 'ranged',
      hp: 30, damage: 9, speed: 128, radius: 14, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 200, maxRange: 380 },
      attack: { type: 'shoot', range: 450, windup: 0.45, cooldown: 1.8, projectile: P.bone },
      spawn: { minWave: 5, threat: 2.5, weight: 5 },
      rewards: { xp: 9, glueglue: [1, 3], glueglueChance: 0.7, healChance: 0.04, manaChance: 0.04 },
      visual: { form: 'skeletonArcher', shape: 'humanoid', body: '#b8b09a', skin: '#efe8d2', eyes: '#40c0ff', weapon: 'bow', headgear: 'helmet' },
    },
    poisonSpider: {
      name: 'Giftspinne', category: 'ranged',
      hp: 32, damage: 6, speed: 171, radius: 14, behavior: 'kite',
      movement: { preferredRange: 210, minRange: 140, maxRange: 280 },
      attack: { type: 'shoot', range: 360, windup: 0.4, cooldown: 2.0, projectile: P.poison, effect: POISON },
      spawn: { minWave: 4, threat: 2.5, weight: 5 },
      rewards: { xp: 9, glueglue: [1, 3], glueglueChance: 0.7, healChance: 0.04, manaChance: 0.04 },
      visual: { form: 'poisonSpider', shape: 'spider', body: '#2e2a2a', accent: '#7ddc3a', eyes: '#ff3030' },
    },
    harpy: {
      name: 'Harpyie', category: 'ranged',
      hp: 36, damage: 7, speed: 175, radius: 14, behavior: 'kite',
      movement: { preferredRange: 280, minRange: 200, maxRange: 360 },
      attack: { type: 'shoot', range: 440, windup: 0.4, cooldown: 2.2, count: 3, spread: 24, projectile: P.feather },
      spawn: { minWave: 9, threat: 3, weight: 4 },
      rewards: { xp: 11, glueglue: [2, 4], glueglueChance: 0.7, healChance: 0.05, manaChance: 0.05 },
      visual: { form: 'harpy', shape: 'winged', body: '#8a6440', accent: '#e0c08a', eyes: '#ffe14a', skin: '#e6c29a' },
    },

    // ================= MAGISCH =================
    fireDemon: {
      name: 'Feuerdämon', category: 'magic',
      hp: 80, damage: 16, speed: 135, radius: 18, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 220, maxRange: 380 },
      attack: { type: 'shoot', range: 480, windup: 0.6, cooldown: 2.4, projectile: P.fireball },
      abilities: [{ type: 'nova', windup: 0.9, cooldown: 7, count: 10, projectile: P.fireSmall, damageMult: 0.6, range: 420 }],
      spawn: { minWave: 8, threat: 5, weight: 3 },
      rewards: { xp: 20, glueglue: [3, 6], glueglueChance: 0.85, healChance: 0.06, manaChance: 0.08 },
      visual: { form: 'fireDemon', shape: 'demon', body: '#c22f1c', accent: '#ff9a3a', eyes: '#ffe14a' },
    },
    darkMage: {
      name: 'Dunkler Magier', category: 'magic',
      hp: 60, damage: 12, speed: 142, radius: 14, behavior: 'kite',
      movement: { preferredRange: 320, minRange: 230, maxRange: 400 },
      attack: { type: 'shoot', range: 500, windup: 0.5, cooldown: 2.0, count: 3, spread: 18, projectile: P.shadow },
      abilities: [{ type: 'blink', mode: 'away', windup: 0.35, cooldown: 6, maxDist: 160, distance: 240 }],
      spawn: { minWave: 7, threat: 4, weight: 4 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.8, healChance: 0.05, manaChance: 0.08 },
      visual: { form: 'darkMage', shape: 'humanoid', body: '#2b1f3d', skin: '#d8c8e8', eyes: '#c58bff', weapon: 'staff', headgear: 'hood', accent: '#9b59ff' },
    },
    necromancer: {
      name: 'Nekromant', category: 'magic',
      hp: 85, damage: 10, speed: 122, radius: 15, behavior: 'kite',
      movement: { preferredRange: 340, minRange: 250, maxRange: 420 },
      attack: { type: 'shoot', range: 480, windup: 0.5, cooldown: 2.6, projectile: P.necro },
      abilities: [{ type: 'summon', windup: 1.0, cooldown: 7, minion: 'skeletonWarrior', count: 2, maxMinions: 4 }],
      spawn: { minWave: 11, threat: 6, weight: 3 },
      rewards: { xp: 24, glueglue: [3, 7], glueglueChance: 0.85, healChance: 0.06, manaChance: 0.08 },
      visual: { form: 'necromancer', shape: 'humanoid', body: '#1d2a24', skin: '#cfd8cf', eyes: '#6dff9a', weapon: 'staff', headgear: 'hood', accent: '#6dff9a' },
    },
    frostWitch: {
      name: 'Frosthexe', category: 'magic',
      hp: 55, damage: 10, speed: 149, radius: 14, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 210, maxRange: 380 },
      attack: { type: 'shoot', range: 460, windup: 0.45, cooldown: 1.8, projectile: P.ice, effect: SLOW },
      spawn: { minWave: 9, threat: 4, weight: 4 },
      rewards: { xp: 14, glueglue: [2, 5], glueglueChance: 0.8, healChance: 0.05, manaChance: 0.08 },
      visual: { form: 'frostWitch', shape: 'humanoid', body: '#3a5a8a', skin: '#dfefff', eyes: '#6fc3ff', weapon: 'staff', headgear: 'witch', accent: '#9fe0ff' },
    },
    vampire: {
      name: 'Vampir', category: 'magic',
      hp: 95, damage: 14, speed: 171, radius: 15, behavior: 'chase',
      attack: { type: 'melee', range: 18, windup: 0.35, cooldown: 1.0, lifesteal: 1.5 },
      abilities: [{ type: 'blink', mode: 'toward', windup: 0.5, cooldown: 5, minDist: 220, distance: 70 }],
      spawn: { minWave: 12, threat: 5, weight: 3 },
      rewards: { xp: 20, glueglue: [3, 6], glueglueChance: 0.85, healChance: 0.06, manaChance: 0.06 },
      visual: { form: 'vampire', shape: 'humanoid', body: '#1a0a10', skin: '#e8dcdc', eyes: '#ff1a3a', weapon: 'claws', headgear: 'cape', accent: '#c0162b' },
    },

    // ================= ELITE =================
    deathKnight: {
      name: 'Todesritter', category: 'elite',
      hp: 420, damage: 26, speed: 162, radius: 20, behavior: 'chase',
      attack: { type: 'melee', range: 27, windup: 0.5, cooldown: 1.3, aoe: 50 },
      abilities: [
        { type: 'charge', windup: 0.7, cooldown: 4.5, speed: 600, duration: 0.5, minRange: 140, maxRange: 420 },
        { type: 'nova', windup: 1.0, cooldown: 8, count: 12, projectile: P.shadow, damageMult: 0.6, range: 400 },
      ],
      spawn: { minWave: 13, threat: 14, weight: 2 },
      rewards: { xp: 70, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { form: 'deathKnight', shape: 'humanoid', body: '#2f3540', skin: '#4a5260', eyes: '#5fd0ff', weapon: 'sword', headgear: 'helmet', aura: '#5fd0ff' },
    },
    shadowAssassin: {
      name: 'Schattenassassine', category: 'elite',
      hp: 260, damage: 30, speed: 200, radius: 15, behavior: 'chase',
      attack: { type: 'melee', range: 15, windup: 0.35, cooldown: 0.9 },
      abilities: [{ type: 'blink', mode: 'behind', windup: 0.45, cooldown: 4, minDist: 180, distance: 60 }],
      spawn: { minWave: 15, threat: 12, weight: 2 },
      rewards: { xp: 60, glueglue: [10, 18], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { form: 'shadowAssassin', shape: 'humanoid', body: '#141018', skin: '#2a2030', eyes: '#ff3b6b', weapon: 'dagger', headgear: 'hood', aura: '#ff3b6b' },
    },
    voidPriest: {
      name: 'Leerenpriester', category: 'elite',
      hp: 320, damage: 16, speed: 135, radius: 17, behavior: 'kite',
      movement: { preferredRange: 320, minRange: 240, maxRange: 400 },
      attack: { type: 'shoot', range: 480, windup: 0.5, cooldown: 2.2, count: 5, spread: 40, projectile: P.voidOrb },
      abilities: [
        { type: 'nova', windup: 0.8, cooldown: 4.5, count: 14, projectile: P.voidOrb, damageMult: 0.6, range: 450 },
        { type: 'summon', windup: 0.9, cooldown: 8, minion: 'bloodBat', count: 3, maxMinions: 6 },
      ],
      spawn: { minWave: 18, threat: 13, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.4 },
      visual: { form: 'voidPriest', shape: 'humanoid', body: '#1a1030', skin: '#bfaee0', eyes: '#c06bff', weapon: 'staff', headgear: 'hood', accent: '#c06bff', aura: '#c06bff' },
    },

    // ================= STURMGIPFEL (0.4) – Warnungen orange (visual.warn), Blitze gelbweiß, Wind hellblau =================
    sparkImp: {
      get name() { return G.t('enemy.sparkImp'); }, category: 'fast',
      hp: 26, damage: 24, speed: 210, radius: 12, behavior: 'chase',
      attack: {
        type: 'explode', triggerRange: 45, windup: 0.75, radius: 72,
        // Die Entladung springt auf bis zu 2 Nachbarn über (trifft sie und alle, die daneben stehen)
        chain: { count: 2, range: 190, heavy: { strong: 0.5, elite: 0.5, miniboss: 0.1, boss: 0.05 }, strike: { radius: 46, windup: 0.75, damage: 0.6, enemyShare: 0.2 } },
      },
      spawn: { minWave: 15, threat: 2, weight: 6 },
      rewards: { xp: 9, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'sparkImp', body: '#4b3d8f', accent: '#ffe98a', eyes: '#ffffff', warn: '#ff823c' },
    },
    windSpirit: {
      get name() { return G.t('enemy.windSpirit'); }, category: 'fast',
      hp: 40, damage: 9, speed: 205, radius: 14, behavior: 'zigzag',
      attack: { type: 'melee', range: 10, windup: 0.3, cooldown: 1.3, push: 110 },
      spawn: { minWave: 15, threat: 2.5, weight: 6 },
      rewards: { xp: 10, glueglue: [2, 4], glueglueChance: 0.7, healChance: 0.04, manaChance: 0.04 },
      visual: { shape: 'windSpirit', body: '#8fd6ff', accent: '#e6f7ff', eyes: '#17324f', warn: '#ff823c' },
    },
    stormHarpy: { // die Harpyie (gleiche Werte) im Sturmgefieder
      get name() { return G.t('enemy.stormHarpy'); }, category: 'ranged',
      hp: 36, damage: 7, speed: 175, radius: 14, behavior: 'kite',
      movement: { preferredRange: 280, minRange: 200, maxRange: 360 },
      attack: { type: 'shoot', range: 440, windup: 0.4, cooldown: 2.2, count: 3, spread: 24, projectile: P.stormFeather },
      spawn: { minWave: 16, threat: 3, weight: 4 },
      rewards: { xp: 11, glueglue: [2, 4], glueglueChance: 0.7, healChance: 0.05, manaChance: 0.05 },
      visual: { shape: 'stormHarpy', body: '#55698c', accent: '#93a9cc', eyes: '#ffe14a', skin: '#e6c29a', warn: '#ff823c' },
    },
    thunderShaman: {
      get name() { return G.t('enemy.thunderShaman'); }, category: 'magic',
      hp: 75, damage: 14, speed: 142, radius: 15, behavior: 'kite',
      movement: { preferredRange: 330, minRange: 240, maxRange: 410 },
      attack: { type: 'groundStrike', range: 500, windup: 0.5, cooldown: 3.2, strike: { radius: 60, windup: 1, count: 1, spread: 200, gap: 50 } },
      abilities: [{ type: 'groundStrike', range: 460, windup: 0.8, cooldown: 11, strike: { radius: 60, windup: 1.1, count: 3, spread: 260, gap: 50 } }],
      spawn: { minWave: 17, threat: 5, weight: 3 },
      rewards: { xp: 20, glueglue: [3, 6], glueglueChance: 0.85, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'shaman', body: '#3f4f86', skin: '#c9a184', eyes: '#fff0a8', weapon: 'stormStaff', headgear: 'feathers', accent: '#ffe98a', warn: '#ff823c' },
    },
    stormGolem: {
      get name() { return G.t('enemy.stormGolem'); }, category: 'strong',
      hp: 290, damage: 25, speed: 88, radius: 25, behavior: 'chase',
      attack: { type: 'melee', range: 27, windup: 0.85, cooldown: 2.1, aoe: 80 },
      abilities: [{ type: 'nova', windup: 0.9, cooldown: 7, count: 14, projectile: P.spark, damageMult: 0.5, range: 340 }], // Funkenring
      spawn: { minWave: 18, threat: 7, weight: 3 },
      rewards: { xp: 34, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'stormGolem', body: '#6f6aa0', accent: '#ffe98a', eyes: '#fff6cf', warn: '#ff823c' },
    },
    thunderCloud: {
      get name() { return G.t('enemy.thunderCloud'); }, category: 'elite',
      hp: 330, damage: 20, speed: 130, radius: 22, behavior: 'kite',
      movement: { preferredRange: 290, minRange: 210, maxRange: 370 },
      attack: { type: 'strikeLine', range: 480, windup: 0.6, cooldown: 3.6, strike: { radius: 36, windup: 0.8, count: 7 } },
      abilities: [{ type: 'strikeLine', range: 440, windup: 0.8, cooldown: 10, lines: 2, strike: { radius: 36, windup: 0.9, count: 7 } }],
      spawn: { minWave: 20, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'thunderCloud', body: '#3d4a6e', accent: '#7486ad', eyes: '#fff0a8', warn: '#ff823c' },
    },
    // Hindernis (prop): steckt fest (behavior static), zählt nicht als Gegner der Welle, bringt nichts, vergeht nach lifetime s.
    // Leben mit der Skalierung des Bosses, der ihn setzt (Aktion rods); Stromwände zwischen zwei Stäben: js/systems/worldHazards.js
    lightningRod: {
      get name() { return G.t('enemy.lightningRod'); }, category: 'normal', prop: true,
      hp: 45, damage: 1, speed: 1, radius: 13, behavior: 'static', lifetime: 9.5,
      attack: null,
      spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'lightningRod', body: '#4a4470', accent: '#ffe98a', eyes: '#fff6cf' },
    },

    // ================= TURM 0.6 T3: B1–B4 (eigene Gegner) =================
    // visual zusätzlich: rim = helle Kontur (statt dunkler Umriss, Lesbarkeit auf dunklem Boden), core = Glutkern (gelbweiß, kein
    // Warn-Orange), crack = Glutrisse (Lavagolem), plate = Schildplatte (Erdwächter). Formen magmaGolem/warden: js/entities/enemyVisuals.js
    // ----- B1 Feuer -----
    fireSpider: {
      get name() { return G.t('enemy.fireSpider'); }, category: 'normal', tower: 'B1', role: 'summoner',
      hp: 95, damage: 15, speed: 150, radius: 17, behavior: 'chase',
      attack: { type: 'melee', range: 12, windup: 0.35, cooldown: 1.1 },
      abilities: [
        { type: 'leap', windup: 1.0, cooldown: 6, range: 380, minRange: 150, air: 0.45, radius: 50, damageMult: 1.1 },
        { type: 'zone', layout: 'web', count: 3, range: 360, windup: 0.5, cooldown: 8, sight: true, zone: ZONE_WEB },
        { type: 'summon', windup: 0.6, cooldown: 6, minion: 'spiderling', count: 2, maxMinions: 6 },
      ],
      spawn: { minWave: 1, threat: 4, weight: 3 },
      rewards: { xp: 20, glueglue: [2, 4], glueglueChance: 0.8, healChance: 0.05, manaChance: 0.05 },
      visual: { shape: 'spider', body: '#22161f', accent: '#a03a80', eyes: '#e0a0c8', rim: '#c88ab8', core: '#fff4c8', warn: '#ff823c' },
    },
    spiderling: {
      get name() { return G.t('enemy.spiderling'); }, category: 'fast', tower: 'B1', role: 'swarm',
      hp: 22, damage: 7, speed: 205, radius: 8, behavior: 'chase',
      attack: { type: 'melee', range: 6, windup: 0.25, cooldown: 0.9 },
      spawn: null,
      rewards: { xp: 2, glueglue: [1, 1], glueglueChance: 0.3, healChance: 0, manaChance: 0 },
      visual: { shape: 'spider', body: '#6a4468', accent: '#c060a8', eyes: '#e0a0c8', rim: '#e0a0d0', core: '#fff4c8', small: true },
    },
    flameWisp: {
      get name() { return G.t('enemy.flameWisp'); }, category: 'ranged', tower: 'B1', role: 'ranged',
      hp: 50, damage: 9, speed: 165, radius: 14, behavior: 'kite',
      movement: { preferredRange: 290, minRange: 200, maxRange: 380 },
      attack: { type: 'shoot', range: 420, windup: 0.45, cooldown: 2.6, projectile: P.emberOrb },
      abilities: [
        { type: 'blink', mode: 'side', windup: 0.3, cooldown: 5, distance: 120, maxDist: 360 },
        { type: 'zone', layout: 'row', rowAt: 'target', count: 3, gap: 48, range: 420, windup: 0.5, cooldown: 9, sight: true, zone: ZONE_EMBER },
      ],
      spawn: { minWave: 1, threat: 2.5, weight: 4 },
      rewards: { xp: 12, glueglue: [2, 4], glueglueChance: 0.7, healChance: 0.05, manaChance: 0.05 },
      visual: { shape: 'wisp', body: '#a0388a', accent: '#f08ad0', eyes: '#3a0a2a', rim: '#f4c0e4', core: '#fff4c8', warn: '#ff823c' },
    },
    magmaSnail: {
      get name() { return G.t('enemy.magmaSnail'); }, category: 'strong', tower: 'B1', role: 'tank',
      hp: 260, damage: 22, speed: 88, radius: 22, behavior: 'chase',
      shellFactor: 0.3,
      trail: { every: 0.7, zone: ZONE_LAVA },
      attack: { type: 'melee', range: 16, windup: 0.6, cooldown: 1.6 },
      abilities: [{ type: 'shell', windup: 0.3, cooldown: 9, duration: 2.5, range: 260, below: 0.85 }],
      spawn: { minWave: 1, threat: 5, weight: 3 },
      rewards: { xp: 25, glueglue: [4, 8], glueglueChance: 0.9, healChance: 0.08, manaChance: 0.06 },
      visual: { shape: 'snail', body: '#2e2230', accent: '#c04898', eyes: '#e0a0c8', shell: '#1f141c', lava: '#b4661e', rim: '#c88ab8', core: '#fff4c8', warn: '#ff823c' },
    },
    lavaGolem: {
      get name() { return G.t('enemy.lavaGolem'); }, category: 'strong', tower: 'B1', role: 'tank',
      hp: 340, damage: 24, speed: 88, radius: 26, behavior: 'chase',
      attack: { type: 'melee', range: 24, windup: 0.7, cooldown: 1.8, aoe: 46 },
      abilities: [
        { type: 'charge', windup: 1.0, cooldown: 7, speed: 430, duration: 0.55, minRange: 140, maxRange: 380, damageMult: 1.2 },
        { type: 'cover', windup: 0.4, cooldown: 6, block: 'slag', at: 'behind', offset: 36, life: 9, range: 700 },
      ],
      spawn: { minWave: 1, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'magmaGolem', body: '#261a24', accent: '#8a2a5e', eyes: '#ffd8f0', rim: '#c88ab8', crack: '#ffb0d8', core: '#fff4c8', warn: '#ff823c' },
    },
    // ----- B2 Wasser -----
    surfSpirit: {
      get name() { return G.t('enemy.surfSpirit'); }, category: 'fast', tower: 'B2', role: 'swarm',
      hp: 30, damage: 8, speed: 195, radius: 11, behavior: 'zigzag',
      attack: { type: 'melee', range: 8, windup: 0.3, cooldown: 1.0, push: 60 },
      spawn: { minWave: 1, threat: 1.2, weight: 8 },
      rewards: { xp: 6, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'wave', body: '#2f6f8f', accent: '#8fd8e8', eyes: '#ffffff', warn: '#ff823c' },
    },
    siren: {
      get name() { return G.t('enemy.siren'); }, category: 'magic', tower: 'B2', role: 'ranged',
      hp: 60, damage: 9, speed: 150, radius: 14, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 210, maxRange: 400 },
      attack: { type: 'shoot', range: 440, windup: 0.45, cooldown: 2.8, projectile: P.waterOrb },
      abilities: [{ type: 'vortex', windup: 1.0, cooldown: 9, duration: 1.4, pullRadius: 340, pull: 0.3, cone: 35, radius: 0 }],
      spawn: { minWave: 1, threat: 3, weight: 4 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'humanoid', body: '#2a4a7a', skin: '#5ad0c0', eyes: '#e0fff8', weapon: 'staff', headgear: 'hood', accent: '#5ad0c0', warn: '#ff823c' },
    },
    deepStrangler: {
      get name() { return G.t('enemy.deepStrangler'); }, category: 'strong', tower: 'B2', role: 'tank',
      hp: 330, damage: 25, speed: 90, radius: 25, behavior: 'chase',
      attack: { type: 'melee', range: 24, windup: 0.7, cooldown: 1.9, aoe: 44 },
      abilities: [{ type: 'charge', windup: 1.1, cooldown: 7, speed: 380, duration: 0.8, minRange: 120, maxRange: 420, pushSide: 90 }],
      spawn: { minWave: 1, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'roller', body: '#1f3f5a', accent: '#4a8aa8', eyes: '#c8f0ff', warn: '#ff823c' },
    },
    jellyShield: {
      get name() { return G.t('enemy.jellyShield'); }, category: 'ranged', tower: 'B2', role: 'support',
      hp: 75, damage: 7, speed: 140, radius: 15, behavior: 'kite',
      movement: { preferredRange: 230, minRange: 160, maxRange: 320 },
      attack: { type: 'shoot', range: 380, windup: 0.4, cooldown: 2.6, projectile: P.waterOrb },
      abilities: [{ type: 'bubble', windup: 0.6, cooldown: 7, range: 260, count: 3, share: 0.25, duration: 5 }],
      spawn: { minWave: 1, threat: 3, weight: 3 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'jelly', body: '#8a70d0', accent: '#c8b8f0', eyes: '#ffffff', warn: '#ff823c' },
    },
    // ----- B3 Erde -----
    rootGrabber: {
      get name() { return G.t('enemy.rootGrabber'); }, category: 'normal', tower: 'B3', role: 'melee',
      hp: 120, damage: 14, speed: 135, radius: 17, behavior: 'chase',
      attack: { type: 'melee', range: 14, windup: 0.45, cooldown: 1.3 },
      abilities: [{ type: 'zone', layout: 'point', count: 1, range: 360, windup: 0.4, cooldown: 8, zone: ZONE_ROOT }],
      spawn: { minWave: 1, threat: 3.5, weight: 4 },
      rewards: { xp: 18, glueglue: [2, 4], glueglueChance: 0.8, healChance: 0.05, manaChance: 0.05 },
      visual: { shape: 'rootling', body: '#3a4a2a', accent: '#6a8a3a', eyes: '#e8f0a0', warn: '#ff823c' },
    },
    stoneSlinger: {
      get name() { return G.t('enemy.stoneSlinger'); }, category: 'ranged', tower: 'B3', role: 'ranged',
      hp: 60, damage: 12, speed: 140, radius: 14, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 200, maxRange: 400 },
      attack: { type: 'zone', layout: 'row', rowAt: 'target', count: 3, gap: 64, range: 460, windup: 0.5, cooldown: 3.2, sight: true, zone: ZONE_ROCK },
      spawn: { minWave: 1, threat: 2.5, weight: 4 },
      rewards: { xp: 12, glueglue: [2, 4], glueglueChance: 0.7, healChance: 0.05, manaChance: 0.05 },
      visual: { shape: 'humanoid', body: '#5a5a50', skin: '#8a8a78', eyes: '#e8f0a0', weapon: 'club', headgear: 'helmet', accent: '#d9d2b8', warn: '#ff823c' },
    },
    earthWarden: {
      get name() { return G.t('enemy.earthWarden'); }, category: 'normal', tower: 'B3', role: 'melee',
      hp: 175, damage: 16, speed: 135, radius: 21, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 1.6, aoe: 40 },
      abilities: [{ type: 'cover', windup: 0.6, cooldown: 7, block: 'stone', at: 'front', offset: 46, life: 10, range: 520 }],
      spawn: { minWave: 1, threat: 4.5, weight: 3 },
      rewards: { xp: 22, glueglue: [3, 6], glueglueChance: 0.85, healChance: 0.07, manaChance: 0.06 },
      visual: { shape: 'warden', body: '#56564c', accent: '#6a8a3a', eyes: '#e8f0a0', plate: '#6e6a5a', rim: '#a8a890', warn: '#ff823c' },
    },
    burrowWorm: {
      get name() { return G.t('enemy.burrowWorm'); }, category: 'fast', tower: 'B3', role: 'swarm',
      hp: 38, damage: 10, speed: 175, radius: 11, behavior: 'chase',
      attack: { type: 'melee', range: 8, windup: 0.3, cooldown: 1.0 },
      abilities: [{ type: 'leap', windup: 1.1, cooldown: 6, range: 520, minRange: 160, air: 0, radius: 46, damageMult: 1.0, burrow: true }],
      spawn: { minWave: 1, threat: 1.5, weight: 6 },
      rewards: { xp: 8, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'worm', body: '#5f6a4a', accent: '#a89870', eyes: '#e8f0a0', warn: '#ff823c' },
    },
    // ----- T4 A3: Turm-Eliten B1/B3/B4 (ohne Eigennamen, def.elite = E1–E3) -----
    brandHueter: {
      get name() { return G.t('enemy.brandHueter'); }, category: 'elite', tower: 'B1', role: 'tank', elite: ELITE,
      hp: 360, damage: 22, speed: 100, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'point', count: 2, spread: 150, range: 420, windup: 0.3, cooldown: 7, sight: true, zone: ZONE_COALS }, // Kohlenwurf
        { type: 'zone', layout: 'self', count: 1, range: 160, windup: 0.3, cooldown: 8, zone: ZONE_SWING },                        // Kettenschwung
        { type: 'cover', windup: 0.6, cooldown: 14, block: 'slag', at: 'front', offset: 50, life: 9, range: 520, heavy: true },  // Korbabwurf
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'brandHueter', body: '#241a22', dark: '#0a060c', shoulder: '#3a2a3a', rim: '#c88ab8', basket: '#2e2230', strut: '#a03a80',
        coal: '#fff4c8', glow: '#c060a8', eyes: '#e0a0c8', accent: '#c060a8', extra: 'basket', warn: '#ff823c' },
    },
    steinHirte: {
      get name() { return G.t('enemy.steinHirte'); }, category: 'elite', tower: 'B3', role: 'summoner', elite: ELITE,
      hp: 400, damage: 20, speed: 95, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 22, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'wall', count: 3, gap: 64, at: 180, range: 480, minRange: 200, windup: 0.3, cooldown: 10, zone: ZONE_ROOTWALL }, // Wallpflanzer
        { type: 'summon', at: 'target', ring: 90, windup: 1.0, cooldown: 12, minion: 'thornSeed', count: 3, maxMinions: 3 },                      // Keimsaat
        { type: 'zone', layout: 'self', count: 1, range: 140, windup: 0.3, cooldown: 9, zone: ZONE_STOMP, heavy: true },                        // Stampfen
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'steinHirte', body: '#2a2418', dark: '#12140e', antler: '#d4c694', antlerEdge: '#f4ecc8', bud: '#a8c860', eyes: '#e8f0a0',
        rim: '#c0b48a', accent: '#a8c860', warn: '#ff823c' },
    },
    // Wurzelsamen (Hindernis der Keimsaat): steckt fest, platzt nach lifetime s zur Fessel (burst, Warnung 1 s), zerstörbar
    thornSeed: {
      get name() { return G.t('enemy.thornSeed'); }, category: 'normal', prop: true,
      hp: 20, damage: 20, speed: 1, radius: 10, behavior: 'static', lifetime: 4,
      burst: ZONE_SEED,
      attack: null,
      spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'seed', body: '#5a4a30', accent: '#8ab84a', eyes: '#e8f0a0', rim: '#c0b48a', core: '#e8f0a0' },
    },
    // Ableger (Morbarg, T4 B2b, Baustein N10): steckt fest, Reife-Uhr lifetime s (sichtbar), platzt zur Giftwolke; zerstörbar (60 Leben);
    // reift in einer Giftlache schneller (bossMorbarg.js), stirbt mit Morbarg
    moldSprout: {
      get name() { return G.t('enemy.moldSprout'); }, category: 'normal', prop: true,
      hp: 60, damage: 24, speed: 1, radius: 30, behavior: 'static', lifetime: 6,
      burst: ZONE_MOLDCLOUD,
      attack: null,
      spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'moldSprout', body: '#4a5a24', cap: '#6a7a2a', dots: '#d8d890', dark: '#1a200c', rim: '#c8d8b8', clock: '#e8e8b0', ripe: '#f4f4c0' },
    },
    // Scheinbild (Umbrakhal, T4 C1, Baustein N10): 1 Treffer löst es auf, vergeht im Licht; Bewegung und Kegel: bossUmbrakhal.js
    umbraEcho: {
      get name() { return G.t('enemy.umbraEcho'); }, category: 'normal', prop: true, echo: true,
      hp: 1, damage: 24, speed: 1, radius: 30, behavior: 'static', lifetime: 14,
      attack: null, spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'umbraEcho', body: '#2c2a52', rim: '#8fa0c8', eyes: '#9aa4d8', dark: '#0c0a1a' },
    },
    // Lichtstele (Solvarael, T4 C2): Teilziel im Kokon, steht fest, greift nicht selbst an (Stelenstrahl: bossSolvarael.js)
    lightStele: {
      get name() { return G.t('enemy.lightStele'); }, category: 'normal', prop: true,
      hp: 180, damage: 24, speed: 1, radius: 30, behavior: 'static', lifetime: 46, // etwas länger als cocoon.limit
      attack: null, spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'lightStele', body: '#4a6490', accent: '#cfe0f5', core: '#f0f6ff', eyes: '#f0f6ff', rim: '#f0f6ff', dark: '#1c2a40' },
    },
    // Abgetrennter Arm (Ferrumgor, T4 D1): Teilziel, liegt still, wird vom Boss geworfen (bossFerrumgor.js)
    ferrumArm: {
      get name() { return G.t('enemy.ferrumArm'); }, category: 'normal', prop: true,
      hp: 420, damage: 24, speed: 1, radius: 38, behavior: 'static', lifetime: 3600, // vergeht praktisch nie von selbst (Pflichtfeld für Hindernisse)
      attack: null, spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'ferrumArm', body: '#4a525c', body2: '#333a42', accent: '#b8a050', core: '#d4f0e0', eyes: '#d4f0e0', rim: '#c4cad2', dark: '#121418' },
    },
    // Chaosklon (Vorgrath, T4 E1): 1 Treffer löst ihn auf; Bewegung und Echo: bossVorgrath.js
    vorClone: {
      get name() { return G.t('enemy.vorClone'); }, category: 'normal', prop: true, echo: true,
      hp: 1, damage: 24, speed: 1, radius: 34, behavior: 'static', lifetime: 18,
      attack: null, spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'vorClone', body: '#5a5f9a', cold: '#8094d8', coldEdge: '#c8d4ff', hot: '#a8608c', hotEdge: '#f0c0da', seam: '#14101e', horn: '#b8b4d8', eyes: '#ffffff', dark: '#0b0b12', rim: '#c8d4ff' },
    },
    // Keimling (Diener von Ylvara, Samenmörser): hüpft heran, verwelkt nach lifetime s, höchstens 4 je Ylvara
    thornSprout: {
      get name() { return G.t('enemy.thornSprout'); }, category: 'fast', tower: 'B3', role: 'swarm',
      hp: 28, damage: 8, speed: 160, radius: 9, behavior: 'chase', lifetime: 12,
      attack: { type: 'melee', range: 6, windup: 0.3, cooldown: 1.4 },
      spawn: null,
      rewards: { xp: 2, glueglue: [1, 1], glueglueChance: 0.3, healChance: 0, manaChance: 0 },
      visual: { shape: 'sprout', body: '#5a4a30', accent: '#8ab84a', eyes: '#e8f0a0', rim: '#c0b48a', small: true },
    },
    polWaechter: (() => {
      const LOOK = { shape: 'polWaechter', body: '#1c2440', dark: '#0a0c18', edge: '#a8b8e0', helm: '#0e1228', rim: '#8fa0c8', eyes: '#fff0a8',
        accent: '#ffe85a', warn: '#ff823c' };
      return {
        get name() { return G.t('enemy.polWaechter'); }, category: 'elite', tower: 'B4', role: 'melee', elite: ELITE,
        hp: 340, damage: 24, speed: 125, radius: 24, behavior: 'chase',
        attack: { type: 'melee', range: 20, windup: 0.5, cooldown: 2.0, damageMult: 0.6 },
        // Pol-Wechsel: Plus (Polsog – Kegel zieht, Entladung r 90) und Minus (Polstoß – Ring stößt weg, schwer) im Wechsel;
        // der Pol auf der Brust zeigt den nächsten (visual.cycle). Magnetkette: Stromlinie zu einem beliebigen Gegner (partner 'any')
        abilities: [
          { type: 'element', windup: 0.3, cooldown: 9, list: [
            { type: 'vortex', windup: 1.5, duration: 1.0, pullRadius: 300, pull: 0.25, cone: 35, radius: 90, damageMult: 1.0 },
            { type: 'zone', layout: 'self', count: 1, range: 160, windup: 0.3, zone: ZONE_POLE, heavy: true },
          ] },
          { type: 'link', partner: 'any', windup: 0.4, cooldown: 8, range: 300, wall: { delay: 1.0, life: 2.5, width: 10, hitEvery: 0.5, damage: 0.4 } },
        ],
        spawn: { minWave: 1, threat: 12, weight: 2 },
        rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
        visual: Object.assign({}, LOOK, { pole: 'plus', cycle: [Object.assign({}, LOOK, { pole: 'plus' }), Object.assign({}, LOOK, { pole: 'minus' })] }),
      };
    })(),
    // ----- T4 B2: Turm-Eliten B2/B6/B7 (ohne Eigennamen, E1–E5; Arbeitstitel nie im Spiel) -----
    // Muschelbrecher (B2): Krebs mit großer Schere – Scherenzwick (E3), Blasenfeld, Seitensturm (schwer → erschöpft)
    muschelBrecher: {
      get name() { return G.t('enemy.muschelBrecher'); }, category: 'elite', tower: 'B2', role: 'tank', elite: ELITE,
      hp: 380, damage: 22, speed: 105, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'point', count: 2, spread: 140, range: 420, windup: 0.3, cooldown: 7, sight: true, zone: ZONE_BUBBLES }, // Blasenfeld
        { type: 'charge', windup: 1.3, cooldown: 9, speed: 520, duration: 0.45, minRange: 120, maxRange: 360, damageMult: 1.0, heavy: true }, // Seitensturm
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'muschelBrecher', body: '#e6dcc8', shell: '#b8ab92', dark: '#2a2420', rim: '#fff6e4', claw: '#e0607a', clawEdge: '#ffc0cc',
        eyes: '#1c1a30', accent: '#d98aa6', warn: '#ff823c' },
    },
    // Splitterjäger (B6): Jäger mit Fellkapuze und Speer – Speerstich (E3), Speerreihe, Splitterwurf, Schneewall (schwer, nie einsperrend)
    splitterJaeger: {
      get name() { return G.t('enemy.splitterJaeger'); }, category: 'elite', tower: 'B6', role: 'ranged', elite: ELITE,
      hp: 340, damage: 24, speed: 115, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 26, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'row', rowAt: 'target', count: 3, gap: 64, range: 460, windup: 0.3, cooldown: 8, sight: true, zone: ZONE_SPEARROW }, // Speerreihe
        { type: 'zone', layout: 'point', count: 2, spread: 150, range: 420, windup: 0.3, cooldown: 7, sight: true, zone: ZONE_SHARDS },             // Splitterwurf
        { type: 'cover', windup: 0.6, cooldown: 14, block: 'snowWall', at: 'front', offset: 56, life: 9, range: 520, heavy: true, reach: true },  // Schneewall
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'splitterJaeger', body: '#4a9a82', fur: '#b8a99a', furEdge: '#e8dccc', dark: '#0e1c18', rim: '#cfe6f5', spear: '#cfe6f5',
        shaft: '#6a5a48', eyes: '#eaf6ff', accent: '#9fd4f8', warn: '#ff823c' },
    },
    // Mahlsteinträger (B7): Mühlstein auf dem Rücken – Steinhieb (E3), Mahlstaub (Giftring um sich), Staubspur (3 kurze Lachen),
    // Steinrolle (schwer; der Stein bleibt danach als Deckung liegen, nur mit Wege-Prüfung)
    mahlsteinTraeger: {
      get name() { return G.t('enemy.mahlsteinTraeger'); }, category: 'elite', tower: 'B7', role: 'tank', elite: ELITE,
      hp: 420, damage: 22, speed: 90, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'self', count: 1, range: 150, windup: 0.3, cooldown: 8, zone: ZONE_MILLDUST },                                     // Mahlstaub
        { type: 'zone', layout: 'row', rowAt: 'target', count: 3, gap: 70, range: 460, windup: 0.3, cooldown: 9, sight: true, zone: ZONE_DUSTPOOL }, // Staubspur
        { type: 'charge', windup: 1.4, cooldown: 11, speed: 480, duration: 0.5, minRange: 140, maxRange: 380, damageMult: 1.0, heavy: true,
          coverAfter: { block: 'millstone', life: 8 } },                                                                                         // Steinrolle
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'mahlsteinTraeger', body: '#b8c43c', bodyDark: '#7a842a', stone: '#c4c4b8', stoneEdge: '#f0f0e4', dark: '#1a1c10', rim: '#e8ecc0',
        eyes: '#f4f4c0', accent: '#c8d8b8', warn: '#ff823c', extra: 'millstone' },
    },
    // Sargschlepper (B5, T4 C3): gebeugt unter einem Sargdeckel – Nahkampf (E3), Grabstaub um sich, Knochenreihe, Sargstoß (schwer)
    sargSchlepper: {
      get name() { return G.t('enemy.sargSchlepper'); }, category: 'elite', tower: 'B5', role: 'tank', elite: ELITE,
      hp: 390, damage: 22, speed: 90, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'self', count: 1, range: 150, windup: 0.3, cooldown: 8, zone: ZONE_GRAVEDUST },                                    // Grabstaub
        { type: 'zone', layout: 'row', rowAt: 'target', count: 3, gap: 80, range: 460, windup: 0.3, cooldown: 9, sight: true, zone: ZONE_BONEROW }, // Knochenreihe
        { type: 'charge', windup: 1.4, cooldown: 11, speed: 480, duration: 0.5, minRange: 140, maxRange: 380, damageMult: 1.0, heavy: true },      // Sargstoß
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'sargSchlepper', body: '#b8a8d0', bodyDark: '#7f6f9a', lid: '#6a4a7a', lidEdge: '#c8a8dc', dark: '#120e1e', rim: '#f0e8ff', eyes: '#f0e8ff', accent: '#c8a8dc', warn: '#ff823c' },
    },
    // Glockenträger (B8, T4 C3): große Glocke auf dem Rücken – Nahkampf (E3), Glockenschlag um sich, Scherbenwurf, Glockenramme (schwer)
    glockenTraeger: {
      get name() { return G.t('enemy.glockenTraeger'); }, category: 'elite', tower: 'B8', role: 'tank', elite: ELITE,
      hp: 360, damage: 16, speed: 90, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'self', count: 1, range: 150, windup: 0.3, cooldown: 8, zone: ZONE_BELL },                                         // Glockenschlag
        { type: 'zone', layout: 'point', count: 2, spread: 150, range: 420, windup: 0.3, cooldown: 9, sight: true, zone: ZONE_BELLSHARD },         // Scherbenwurf
        { type: 'charge', windup: 1.4, cooldown: 11, speed: 480, duration: 0.5, minRange: 140, maxRange: 380, damageMult: 1.0, heavy: true },      // Glockenramme
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'glockenTraeger', body: '#4a2a55', bodyDark: '#341c3e', bell: '#d8d0c0', bellEdge: '#fff8e8', dark: '#12142a', rim: '#e8d8f0', eyes: '#f0e8ff', accent: '#d8d0c0', warn: '#ff823c' },
    },
    // Kesselheizer (B9, T4 D2): Kessel auf dem Rücken – Nahkampf (E3), Überdruck um sich, Nietenreihe, Kesselramme (schwer)
    kesselHeizer: {
      get name() { return G.t('enemy.kesselHeizer'); }, category: 'elite', tower: 'B9', role: 'tank', elite: ELITE,
      hp: 320, damage: 11, speed: 90, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'self', count: 1, range: 150, windup: 0.3, cooldown: 8, zone: ZONE_PRESSURE },
        { type: 'zone', layout: 'row', rowAt: 'target', count: 3, gap: 80, range: 460, windup: 0.3, cooldown: 9, sight: true, zone: ZONE_RIVETROW },
        { type: 'charge', windup: 1.4, cooldown: 11, speed: 480, duration: 0.5, minRange: 140, maxRange: 380, damageMult: 1.0, heavy: true },
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'kesselHeizer', body: '#b8c0c8', bodyDark: '#7c858e', kettle: '#d8d070', kettleDark: '#8a8238', dark: '#050607', rim: '#f0f4f8', eyes: '#fff4c8', accent: '#d8d070', warn: '#ff823c' },
    },
    // Schollenwächter (B10, T4 D2): sechseckige Bodenplatte als Rückenschild – Nahkampf (E3), Schollenschlag, Bruchspur, Schollenramme (schwer)
    schollenWaechter: {
      get name() { return G.t('enemy.schollenWaechter'); }, category: 'elite', tower: 'B10', role: 'tank', elite: ELITE,
      hp: 320, damage: 11, speed: 90, radius: 24, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 2.0, damageMult: 0.6 },
      abilities: [
        { type: 'zone', layout: 'self', count: 1, range: 150, windup: 0.3, cooldown: 8, zone: ZONE_SLABHIT },
        { type: 'zone', layout: 'row', rowAt: 'target', count: 3, gap: 80, range: 460, windup: 0.3, cooldown: 9, sight: true, zone: ZONE_CRACKROW },
        { type: 'charge', windup: 1.4, cooldown: 11, speed: 480, duration: 0.5, minRange: 140, maxRange: 380, damageMult: 1.0, heavy: true },
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 65, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { shape: 'schollenWaechter', body: '#a9c0ff', bodyDark: '#6a80c8', slab: '#5a6496', slabEdge: '#f0f4ff', dark: '#0b0b12', rim: '#f0f4ff', eyes: '#ffffff', accent: '#d63a8c', warn: '#ff823c' },
    },
    // Tiefenqualle (Diener von Kelvorn, Quallenschwarm): treibt heran, vergeht nach lifetime s, höchstens 3 je Kelvorn
    deepJelly: {
      get name() { return G.t('enemy.deepJelly'); }, category: 'fast', tower: 'B2', role: 'swarm',
      hp: 26, damage: 8, speed: 160, radius: 10, behavior: 'chase', lifetime: 12,
      attack: { type: 'melee', range: 6, windup: 0.3, cooldown: 1.4 },
      spawn: null,
      rewards: { xp: 2, glueglue: [1, 1], glueglueChance: 0.3, healChance: 0, manaChance: 0 },
      visual: { shape: 'deepJelly', body: '#5a90b8', bell: '#c0eef6', dark: '#1c1a40', rim: '#d8d4f8', glow: '#fff3c4', small: true },
    },
    // Todesritter im Turm (B8/B9, T4 A3): eigene, fairere Fassung – Hauptwelten behalten deathKnight unverändert (Test); towerOf = gleiches
    // Monster, gleiches Aussehen (Test „unterscheidbar“ nimmt die Turm-Fassung aus)
    deathKnightTower: {
      get name() { return G.t('enemy.deathKnightTower'); }, category: 'elite', tower: 'B8', towerOf: 'deathKnight', role: 'melee', elite: { lock: 2.5, tired: 1.5, taken: 1.25 },
      hp: 400, damage: 24, speed: 140, radius: 20, behavior: 'chase',
      attack: { type: 'melee', range: 27, windup: 0.6, cooldown: 2.0, aoe: 40, damageMult: 0.6 },
      abilities: [
        { type: 'charge', windup: 1.2, cooldown: 8, speed: 560, duration: 0.5, minRange: 140, maxRange: 420, damageMult: 1.0, heavy: true },
        { type: 'nova', windup: 1.2, cooldown: 12, count: 10, projectile: P.shadow, damageMult: 0.5, range: 400 },
      ],
      spawn: { minWave: 1, threat: 12, weight: 2 },
      rewards: { xp: 70, glueglue: [12, 20], glueglueChance: 1, healChance: 0.3, manaChance: 0.3 },
      visual: { form: 'deathKnight', shape: 'humanoid', body: '#2f3540', skin: '#4a5260', eyes: '#5fd0ff', weapon: 'sword', headgear: 'helmet', aura: '#5fd0ff' },
    },
    // ----- B4 Blitz -----
    sparkChain: {
      get name() { return G.t('enemy.sparkChain'); }, category: 'fast', tower: 'B4', role: 'swarm',
      hp: 25, damage: 8, speed: 200, radius: 10, behavior: 'chase',
      attack: { type: 'melee', range: 6, windup: 0.25, cooldown: 0.9 },
      abilities: [{ type: 'link', windup: 0.3, cooldown: 5, range: 260, wall: { delay: 1.0, life: 3.0, width: 10, hitEvery: 0.5, damage: 0.6 } }],
      spawn: { minWave: 1, threat: 1.2, weight: 8 },
      rewards: { xp: 6, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'sparkImp', body: '#7070c0', accent: '#ffe85a', eyes: '#ffffff', warn: '#ff823c' },
    },
    thunderBull: {
      get name() { return G.t('enemy.thunderBull'); }, category: 'normal', tower: 'B4', role: 'melee',
      hp: 175, damage: 21, speed: 155, radius: 22, behavior: 'chase',
      attack: { type: 'melee', range: 18, windup: 0.5, cooldown: 1.4 },
      abilities: [{ type: 'charge', windup: 1.2, cooldown: 7, speed: 520, duration: 0.55, minRange: 160, maxRange: 420, damageMult: 1.2, endBlast: { radius: 80, delay: 1.0, damageMult: 0.8 } }],
      spawn: { minWave: 1, threat: 4.5, weight: 3 },
      rewards: { xp: 22, glueglue: [3, 6], glueglueChance: 0.85, healChance: 0.07, manaChance: 0.06 },
      visual: { shape: 'quadruped', body: '#3a4a6a', accent: '#ffe85a', eyes: '#fff8c0', ears: true, tail: true, warn: '#ff823c' },
    },
    chainMage: {
      get name() { return G.t('enemy.chainMage'); }, category: 'magic', tower: 'B4', role: 'ranged',
      hp: 55, damage: 12, speed: 150, radius: 14, behavior: 'kite',
      movement: { preferredRange: 320, minRange: 220, maxRange: 420 },
      attack: { type: 'shoot', range: 440, windup: 0.45, cooldown: 2.3, projectile: P.spark },
      abilities: [{ type: 'zone', layout: 'beam', range: 440, windup: 0.6, cooldown: 7, sight: true, zone: ZONE_BEAM, bounce: { angle: 60, length: 200 } }],
      spawn: { minWave: 1, threat: 3, weight: 4 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'shaman', body: '#5a78b8', skin: '#c8d8ff', eyes: '#fff8c0', weapon: 'stormStaff', headgear: 'hood', accent: '#8fd0ff', warn: '#ff823c' },
    },
    cloudRider: {
      get name() { return G.t('enemy.cloudRider'); }, category: 'ranged', tower: 'B4', role: 'support',
      hp: 75, damage: 7, speed: 160, radius: 15, behavior: 'kite',
      movement: { preferredRange: 260, minRange: 180, maxRange: 340 },
      attack: { type: 'shoot', range: 380, windup: 0.4, cooldown: 2.6, projectile: P.stormFeather },
      aura: { radius: 200, speed: 1.25 },
      spawn: { minWave: 1, threat: 3, weight: 3 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'stormHarpy', body: '#5a6a8a', accent: '#c8d8f0', eyes: '#fff8c0', skin: '#c8d8f0', warn: '#ff823c' },
    },

    // ================= TURM 0.6 T3 Teil 2: B5–B7 (eigene Gegner) =================
    // Neue Felder: stealth { range } (N3 Tarnung), frontShield { arc, factor, turn } (N4), sight (Faktor Sichtkreis), fixed (steht,
    // kein Rückstoß), burst (Zone beim Ablauf der Lebenszeit, N1), onDeath.zone (Tod = Wolke); Aktionen portal (N7), wall (Eiswand).
    // visual.halo = helle Kontur rim + Kern core als Ring (vorhandene Formen), visual.extra = Zusatzteil (tail, ring, arc, diamond,
    // spikes, bubbles, vents, lumps) – js/entities/enemyVisuals.js; outer = Außenrand (Flüsterschatten). Farben: art-director (B5 Mondsilber, B6 dunkles Eisblau, B7 Gift-Grün ≤ 40 %).
    // ----- B5 Schatten -----
    mistStalker: {
      get name() { return G.t('enemy.mistStalker'); }, category: 'normal', tower: 'B5', role: 'melee',
      hp: 110, damage: 20, speed: 155, radius: 16, behavior: 'chase',
      stealth: { range: 160 },
      attack: { type: 'melee', range: 14, windup: 0.4, cooldown: 1.2 },
      spawn: { minWave: 1, threat: 3.5, weight: 4 },
      rewards: { xp: 18, glueglue: [2, 4], glueglueChance: 0.8, healChance: 0.05, manaChance: 0.05 },
      visual: { shape: 'quadruped', body: '#1b2038', accent: '#5a6a9a', eyes: '#e8f0ff', rim: '#8fa0c8', core: '#dfe6ff', halo: true, extra: 'tail', tail: true, warn: '#ff823c' },
    },
    portalMage: {
      get name() { return G.t('enemy.portalMage'); }, category: 'magic', tower: 'B5', role: 'summoner',
      hp: 100, damage: 11, speed: 140, radius: 15, behavior: 'kite',
      movement: { preferredRange: 320, minRange: 220, maxRange: 420 },
      attack: { type: 'shoot', range: 440, windup: 0.45, cooldown: 2.6, projectile: P.shadow },
      abilities: [{ type: 'portal', windup: 0.6, cooldown: 6, range: 700, minion: 'voidling', count: 2, maxMinions: 6, carry: 1, portalZone: ZONE_PORTAL }],
      spawn: { minWave: 1, threat: 4, weight: 3 },
      rewards: { xp: 20, glueglue: [2, 5], glueglueChance: 0.8, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'shaman', body: '#1a1d3a', skin: '#8fa0c8', eyes: '#c9d1ff', weapon: 'staff', headgear: 'hood', accent: '#9a6cff', rim: '#c9d1ff', core: '#ffffff', halo: true, extra: 'ring', warn: '#ff823c' },
    },
    voidling: {
      get name() { return G.t('enemy.voidling'); }, category: 'fast', tower: 'B5', role: 'swarm',
      hp: 28, damage: 8, speed: 195, radius: 9, behavior: 'chase',
      attack: { type: 'melee', range: 6, windup: 0.25, cooldown: 0.9 },
      spawn: null,
      rewards: { xp: 2, glueglue: [1, 1], glueglueChance: 0.3, healChance: 0, manaChance: 0 },
      visual: { shape: 'sparkImp', body: '#232a48', accent: '#7a6cff', eyes: '#e8f0ff', rim: '#c9d1ff', core: '#dfe6ff', halo: true },
    },
    veilWarden: {
      get name() { return G.t('enemy.veilWarden'); }, category: 'strong', tower: 'B5', role: 'tank',
      hp: 330, damage: 24, speed: 90, radius: 24, behavior: 'chase',
      frontShield: { arc: 120, factor: 0.25, turn: 1.6 }, // vorn −75 %, dreht 1,6 rad/s nach (umlaufen!)
      attack: { type: 'melee', range: 22, windup: 0.7, cooldown: 1.8, aoe: 40, push: 70 },
      spawn: { minWave: 1, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'warden', body: '#232a44', accent: '#b8c4e8', eyes: '#e8f0ff', plate: '#2e3654', rim: '#8fa0c8', core: '#c9d1ff', extra: 'arc', warn: '#ff823c' },
    },
    nightWhisper: {
      get name() { return G.t('enemy.nightWhisper'); }, category: 'ranged', tower: 'B5', role: 'support',
      hp: 75, damage: 8, speed: 150, radius: 14, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 220, maxRange: 400 },
      sight: 0.7, // Sichtkreis −30 % solange er lebt (eine Quelle wirkt, nie unter groundZoneData.sight.min)
      attack: { type: 'shoot', range: 420, windup: 0.45, cooldown: 2.8, projectile: P.voidOrb },
      spawn: { minWave: 1, threat: 3, weight: 2 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'jelly', body: '#1c1830', accent: '#6a5aa8', eyes: '#ffffff', rim: '#b6a8e8', core: '#ece4ff', outer: '#b06cc8', halo: true, extra: 'eyes', warn: '#ff823c' },
    },
    // ----- B6 Eis (nur Verlangsamung, nie Betäubung; Slow-Deckel groundZoneData.slow) -----
    frostWolf: {
      get name() { return G.t('enemy.frostWolf'); }, category: 'fast', tower: 'B6', role: 'swarm',
      hp: 35, damage: 9, speed: 200, radius: 12, behavior: 'chase',
      attack: { type: 'melee', range: 8, windup: 0.3, cooldown: 1.0, effect: COLD },
      spawn: { minWave: 1, threat: 1.3, weight: 8 },
      rewards: { xp: 6, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'quadruped', body: '#14243a', accent: '#7fb4d8', eyes: '#bff2ff', rim: '#cfe6f5', core: '#ffffff', halo: true, ears: true, extra: 'spikes', warn: '#ff823c' },
    },
    iceWitch: {
      get name() { return G.t('enemy.iceWitch'); }, category: 'magic', tower: 'B6', role: 'ranged',
      hp: 60, damage: 10, speed: 150, radius: 14, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 210, maxRange: 400 },
      attack: { type: 'shoot', range: 440, windup: 0.45, cooldown: 2.6, projectile: P.ice, effect: ICE_SLOW },
      abilities: [{ type: 'zone', layout: 'point', count: 1, range: 440, windup: 0.5, cooldown: 8, sight: true, zone: ZONE_FROST }],
      spawn: { minWave: 1, threat: 3, weight: 4 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'shaman', body: '#1a2a48', skin: '#cfe6f5', eyes: '#ffffff', weapon: 'staff', headgear: 'hood', accent: '#5aa0d0', rim: '#eaf6ff', core: '#bff2ff', halo: true, extra: 'diamond', warn: '#ff823c' },
    },
    frostGolem: {
      get name() { return G.t('enemy.frostGolem'); }, category: 'strong', tower: 'B6', role: 'tank',
      hp: 360, damage: 25, speed: 88, radius: 26, behavior: 'chase',
      attack: { type: 'melee', range: 24, windup: 0.7, cooldown: 1.9, aoe: 44 },
      abilities: [{ type: 'wall', windup: 0.8, cooldown: 9, range: 560, minRange: 240, block: 'iceWall', life: 4 }],
      spawn: { minWave: 1, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'golem', body: '#1f3350', accent: '#8fc4e8', eyes: '#bff2ff', rim: '#cfe6f5', core: '#eaf6ff', halo: true, extra: 'spikes', spikes: 'shoulder', warn: '#ff823c' },
    },
    crystalMother: {
      get name() { return G.t('enemy.crystalMother'); }, category: 'normal', tower: 'B6', role: 'summoner',
      hp: 110, damage: 12, speed: 1, radius: 24, behavior: 'chase', fixed: true,
      attack: { type: 'shoot', range: 460, windup: 0.5, cooldown: 3.0, projectile: P.ice, effect: ICE_SLOW },
      abilities: [{ type: 'summon', windup: 0.6, cooldown: 6, minion: 'iceShard', count: 2, maxMinions: 4 }],
      spawn: { minWave: 1, threat: 4, weight: 2 },
      rewards: { xp: 20, glueglue: [2, 5], glueglueChance: 0.8, healChance: 0.06, manaChance: 0.06 },
      visual: { shape: 'crystal', body: '#1a3050', accent: '#7fd8f0', eyes: '#ffffff', rim: '#eaf6ff', core: '#ffffff', halo: true, extra: 'anchor', warn: '#ff823c' },
    },
    // Kristall: Hindernis (prop), zerstörbar; nicht zerstört platzt er nach lifetime s (Warnung burst.warn s vorher, weiß aufhellend)
    iceShard: {
      get name() { return G.t('enemy.iceShard'); }, category: 'normal', prop: true,
      hp: 30, damage: 12, speed: 1, radius: 12, behavior: 'static', lifetime: 5,
      burst: ZONE_SHARD,
      attack: null,
      spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'icicle', body: '#2a4a70', accent: '#bff2ff', eyes: '#bff6ff', rim: '#eaf6ff', core: '#ffffff' }, // klein, Eiszapfen + Zündschnur-Uhr (≠ Mutter)
    },
    // Seelenfunke (0.7 WB5, Morvath „Seelenernte“): fällt, wenn ein Diener des Knochenkönigs stirbt, schwebt zum König (bossMorvath.js
    // bewegt ihn), 1 Leben – ein Treffer zerstört ihn. Erreicht er den König, steigt dessen Seelenstand. Hindernis (prop): keine Belohnung.
    soulSpark: {
      get name() { return G.t('enemy.soulSpark'); }, category: 'normal', prop: true,
      hp: 1, damage: 1, speed: 1, radius: 14, behavior: 'static', lifetime: 12, // greift nie an (attack null); Sicherheitsfrist 12 s
      attack: null,
      spawn: null,
      rewards: { xp: 1, glueglue: [0, 0], glueglueChance: 0, healChance: 0, manaChance: 0 },
      visual: { shape: 'soulSpark', body: '#8fb69a', accent: '#8fb69a', eyes: '#e4f2e9', rim: '#c8dccd', core: '#e4f2e9', outline: '#0b1410' },
    },
    // ----- B7 Gift (Flächen über Zeit; Gift-Grün dunkel, helle Limette bleibt Heil-Signal) -----
    swampViper: {
      get name() { return G.t('enemy.swampViper'); }, category: 'fast', tower: 'B7', role: 'swarm',
      hp: 40, damage: 9, speed: 180, radius: 11, behavior: 'chase',
      attack: { type: 'melee', range: 8, windup: 0.3, cooldown: 1.0, effect: POISON_LIGHT },
      abilities: [{ type: 'zone', layout: 'self', count: 1, range: 420, windup: 0.3, cooldown: 7, zone: ZONE_POOL }],
      spawn: { minWave: 1, threat: 1.5, weight: 7 },
      rewards: { xp: 8, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'worm', body: '#1e2e14', accent: '#3d5a1e', eyes: '#f0f0a0', rim: '#b0b890', core: '#d8d890', halo: true, warn: '#ff823c' },
    },
    webSpinner: {
      get name() { return G.t('enemy.webSpinner'); }, category: 'ranged', tower: 'B7', role: 'ranged',
      hp: 65, damage: 11, speed: 150, radius: 15, behavior: 'kite',
      movement: { preferredRange: 280, minRange: 190, maxRange: 380 },
      attack: { type: 'shoot', range: 420, windup: 0.45, cooldown: 2.6, projectile: P.venom, effect: POISON_LIGHT },
      abilities: [{ type: 'zone', layout: 'point', count: 1, range: 420, windup: 0.5, cooldown: 8, sight: true, zone: ZONE_WEB2 }],
      spawn: { minWave: 1, threat: 3, weight: 4 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'dangler', body: '#1c261a', accent: '#5a7a3a', eyes: '#e8f0a0', rim: '#c8d8b8', core: '#eef2d0', warn: '#ff823c' },
    },
    sporeShroom: {
      get name() { return G.t('enemy.sporeShroom'); }, category: 'ranged', tower: 'B7', role: 'support',
      hp: 70, damage: 9, speed: 1, radius: 18, behavior: 'chase', fixed: true,
      attack: { type: 'melee', range: 10, windup: 0.4, cooldown: 1.4 },
      abilities: [{ type: 'zone', layout: 'self', count: 1, range: 650, windup: 0.6, cooldown: 7, zone: ZONE_SPORE }],
      spawn: { minWave: 1, threat: 3, weight: 2 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'blob', body: '#2a3322', accent: '#6a7a3a', eyes: '#f0f0a0', rim: '#d8d890', core: '#f4f4c0', halo: true, extra: 'vents', warn: '#ff823c' },
    },
    plagueBlob: {
      get name() { return G.t('enemy.plagueBlob'); }, category: 'strong', tower: 'B7', role: 'tank',
      hp: 320, damage: 24, speed: 90, radius: 27, behavior: 'chase',
      trail: { every: 1.8, zone: ZONE_PLAGUE_AURA },
      onDeath: { zone: ZONE_PLAGUE },
      attack: { type: 'melee', range: 22, windup: 0.7, cooldown: 1.8, aoe: 40 },
      spawn: { minWave: 1, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'blob', body: '#1e2a14', accent: '#3d5a1e', eyes: '#f0f0a0', rim: '#a8b088', core: '#c8d8b8', halo: true, extra: 'lumps', warn: '#ff823c' },
    },

    // ================= TURM 0.6 T3 Teil 3: B8–B10 (eigene Gegner) =================
    // Neue Felder: turret { turn, arc } (N5 Geschütz, mit behavior 'static'), Zonen-Vorlagen mit motion (N6 Drehstrahl/Bumerang),
    // trigger (Mine), Aktionen element (Wechselbalg: list = Elemente, visual.cycle = Aussehen je Element), swap (Platztausch N7),
    // blink mode 'toward' (EIN Schritt, keep = Restabstand), barrage laser/lock (Laserpunkt, Ziel rastet lock s vorher ein),
    // bubble look 'aegis', onDeath.split.cap + family (Teilung gedeckelt), innate (eingebaute Eigenschaft aus affixes.js).
    // Farben (art-director): B8 dunkle Körper mit dunkler Kontur auf hellem Marmor, Gold nur dünn, Kern nie reinweiß, kein Silberblau;
    // B9 Stahl/Messing, Plasma #8fe8ff gefüllt; B10 einfarbig Indigo/Magenta mit Risslinie #e6d8ff, nie längs geteilt, kein Gold/Orange.
    // ----- B8 Licht (Schilde, Strahlen) -----
    lightWarden: {
      get name() { return G.t('enemy.lightWarden'); }, category: 'strong', tower: 'B8', role: 'tank',
      hp: 330, damage: 24, speed: 90, radius: 24, behavior: 'chase',
      frontShield: { arc: 120, factor: 0.25, turn: 1.4 }, // vorn −75 %, dreht 1,4 rad/s nach
      attack: { type: 'melee', range: 22, windup: 0.7, cooldown: 1.8, aoe: 40 },
      abilities: [{ type: 'charge', windup: 1.0, cooldown: 6, speed: 360, duration: 0.35, minRange: 60, maxRange: 220, push: 110 }], // Schildstoß
      spawn: { minWave: 1, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'warden', body: '#3a3552', accent: '#d8c27a', eyes: '#e8dcc0', plate: '#4a4468', rim: '#1c1830', core: '#f2e8c8', halo: true, extra: 'arc', arc: '#e6e0cc', warn: '#ff823c' },
    },
    skyLancer: {
      get name() { return G.t('enemy.skyLancer'); }, category: 'normal', tower: 'B8', role: 'melee',
      hp: 130, damage: 18, speed: 150, radius: 15, behavior: 'chase',
      attack: { type: 'melee', range: 14, windup: 0.4, cooldown: 1.2 },
      abilities: [
        { type: 'blink', mode: 'toward', windup: 0.5, cooldown: 6, distance: 180, minDist: 320, keep: 130 }, // EIN Schritt (Solvarael: 3er-Reihe)
        { type: 'zone', layout: 'beam', range: 380, windup: 0.6, cooldown: 7, sight: true, zone: ZONE_SPEAR },
      ],
      spawn: { minWave: 1, threat: 3.5, weight: 4 },
      rewards: { xp: 18, glueglue: [2, 4], glueglueChance: 0.8, healChance: 0.05, manaChance: 0.05 },
      visual: { shape: 'humanoid', body: '#4a4666', skin: '#8a7a9e', eyes: '#fff1d0', weapon: 'spear', headgear: 'helmet', accent: '#d8c27a', rim: '#1c1830', core: '#f2e8c8', halo: true, warn: '#ff823c' },
    },
    fallenAngel: {
      get name() { return G.t('enemy.fallenAngel'); }, category: 'ranged', tower: 'B8', role: 'ranged',
      hp: 60, damage: 11, speed: 145, radius: 13, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 210, maxRange: 400 },
      attack: { type: 'shoot', range: 420, windup: 0.45, cooldown: 2.6, projectile: P.pearl },
      abilities: [{ type: 'zone', layout: 'spin', hold: true, spinOffset: 35, range: 360, windup: 0.6, cooldown: 10, sight: true, zone: ZONE_SPIN }],
      spawn: { minWave: 1, threat: 3, weight: 3 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'winged', body: '#2e2a44', accent: '#8a7a9e', eyes: '#f0d8a0', rim: '#1c1830', core: '#f2e8c8', halo: true, extra: 'nimbus', ringColor: '#d8c27a', warn: '#ff823c' },
    },
    seraphOrb: {
      get name() { return G.t('enemy.seraphOrb'); }, category: 'fast', tower: 'B8', role: 'swarm',
      hp: 40, damage: 7, speed: 180, radius: 12, behavior: 'chase', // Nahkampf-Schwarm wie alle Schwärme (Nutzer 22.12.2026; vorher Fernkampf mit Lichtperlen)
      attack: { type: 'melee', range: 8, windup: 0.3, cooldown: 1.0 },
      abilities: [{ type: 'bubble', windup: 0.6, cooldown: 7, range: 240, count: 1, share: 0.25, duration: 4, look: 'aegis' }],
      spawn: { minWave: 1, threat: 1.5, weight: 6 },
      rewards: { xp: 8, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'seraph', body: '#5a5478', accent: '#e6e0cc', eyes: '#4a3a6a', rim: '#1c1830', core: '#efe6d0', warn: '#ff823c' },
    },
    // ----- B9 Maschinen (Geschütze) -----
    battleBot: {
      get name() { return G.t('enemy.battleBot'); }, category: 'ranged', tower: 'B9', role: 'ranged',
      hp: 70, damage: 12, speed: 145, radius: 14, behavior: 'kite',
      movement: { preferredRange: 290, minRange: 200, maxRange: 380 },
      attack: { type: 'barrage', range: 440, windup: 1.0, cooldown: 3.2, shots: 3, interval: 0.18, spread: 4, projectile: P.plasma, laser: true, lock: 0.25 },
      spawn: { minWave: 1, threat: 3, weight: 4 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'robot', body: '#3e444c', accent: '#8a7a3e', eyes: '#c8f04a', rim: '#9aa4ae', core: '#8fe8ff', warn: '#ff823c' },
    },
    gunTurret: {
      get name() { return G.t('enemy.gunTurret'); }, category: 'normal', tower: 'B9', role: 'ranged',
      hp: 75, damage: 10, speed: 1, radius: 20, behavior: 'static', fixed: true,
      turret: { turn: 1.6, arc: 10 }, // N5: Lauf dreht 1,6 rad/s, schießt nur mit Sichtlinie
      attack: { type: 'barrage', range: 560, windup: 1.0, cooldown: 2.6, shots: 2, interval: 0.35, spread: 0, projectile: P.plasma, lock: 0.25 },
      spawn: { minWave: 1, threat: 3, weight: 2 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.06 },
      visual: { shape: 'turret', body: '#2a2e34', accent: '#8a7a3e', eyes: '#c8f04a', rim: '#8a929c', core: '#8fe8ff', warn: '#ff823c' },
    },
    sawWarden: {
      get name() { return G.t('enemy.sawWarden'); }, category: 'strong', tower: 'B9', role: 'tank',
      hp: 340, damage: 25, speed: 88, radius: 25, behavior: 'chase',
      attack: { type: 'melee', range: 24, windup: 0.7, cooldown: 1.8, aoe: 44 },
      abilities: [
        { type: 'zone', layout: 'beam', range: 420, minRange: 80, windup: 0.6, cooldown: 8, sight: true, zone: ZONE_SAW }, // Sägewurf (N6 Bumerang)
        { type: 'charge', windup: 1.1, cooldown: 7, speed: 400, duration: 0.6, minRange: 140, maxRange: 400, damageMult: 1.2 },
      ],
      spawn: { minWave: 1, threat: 6, weight: 3 },
      rewards: { xp: 30, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'golem', body: '#4a4e56', accent: '#8a7a3e', eyes: '#c8f04a', rim: '#a8b0b8', halo: true, extra: 'saw', ringColor: '#b8c0c8', warn: '#ff823c' },
    },
    mineDrone: {
      get name() { return G.t('enemy.mineDrone'); }, category: 'fast', tower: 'B9', role: 'swarm',
      hp: 30, damage: 9, speed: 195, radius: 10, behavior: 'chase',
      attack: { type: 'melee', range: 6, windup: 0.25, cooldown: 0.9 },
      abilities: [{ type: 'zone', layout: 'self', count: 1, range: 520, windup: 0.3, cooldown: 5, zone: ZONE_MINE }],
      spawn: { minWave: 1, threat: 1.3, weight: 7 },
      rewards: { xp: 6, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'sparkImp', body: '#343a44', accent: '#8a7a3e', eyes: '#c8f04a', rim: '#9aa4ae', core: '#8a7a3e', halo: true, warn: '#ff823c' },
    },
    // ----- B10 Chaos (Mischung, Regelbruch; einfarbig, nie längs geteilt) -----
    changeling: {
      get name() { return G.t('enemy.changeling'); }, category: 'normal', tower: 'B10', role: 'melee',
      hp: 140, damage: 16, speed: 145, radius: 16, behavior: 'chase',
      attack: { type: 'melee', range: 14, windup: 0.45, cooldown: 1.3 },
      // Element je Angriff: Glut → Frost → Gift → Blitz; die Farbe des ganzen Körpers zeigt das nächste Element (≥ Abklingzeit vorher)
      abilities: [{ type: 'element', windup: 1.0, cooldown: 5, list: [
        { type: 'zone', layout: 'point', count: 1, range: 400, windup: 1.0, sight: true, zone: ZONE_GLOW },
        { type: 'zone', layout: 'point', count: 1, range: 400, windup: 1.0, sight: true, zone: ZONE_FROST },
        { type: 'zone', layout: 'point', count: 1, range: 400, windup: 1.0, sight: true, zone: ZONE_POOL },
        { type: 'zone', layout: 'beam', range: 400, windup: 1.0, sight: true, zone: ZONE_BEAM },
      ] }],
      spawn: { minWave: 1, threat: 4, weight: 3 },
      rewards: { xp: 20, glueglue: [2, 5], glueglueChance: 0.8, healChance: 0.06, manaChance: 0.06 },
      visual: { shape: 'quadruped', body: '#4a1830', accent: '#d070b0', eyes: '#e6d8ff', rim: '#e6d8ff', ears: true, tail: true, halo: true, core: '#e6d8ff', warn: '#ff823c',
        cycle: [ // Aussehen je Element (Glut Beerenrot – kein Orange, Frost, Gift, Blitz); Formen-Bild je Eintrag
          { shape: 'quadruped', body: '#4a1830', accent: '#d070b0', eyes: '#e6d8ff', rim: '#e6d8ff', core: '#e6d8ff', ears: true, tail: true, halo: true },
          { shape: 'quadruped', body: '#1a3a58', accent: '#7fd8f0', eyes: '#e6d8ff', rim: '#e6d8ff', core: '#e6d8ff', ears: true, tail: true, halo: true },
          { shape: 'quadruped', body: '#1c3018', accent: '#a8b088', eyes: '#e6d8ff', rim: '#e6d8ff', core: '#e6d8ff', ears: true, tail: true, halo: true },
          { shape: 'quadruped', body: '#241c4a', accent: '#c9d1ff', eyes: '#e6d8ff', rim: '#e6d8ff', core: '#e6d8ff', ears: true, tail: true, halo: true },
        ] },
    },
    riftWalker: {
      get name() { return G.t('enemy.riftWalker'); }, category: 'magic', tower: 'B10', role: 'support',
      hp: 72, damage: 10, speed: 145, radius: 13, behavior: 'kite',
      movement: { preferredRange: 300, minRange: 210, maxRange: 400 },
      attack: { type: 'shoot', range: 420, windup: 0.45, cooldown: 2.6, projectile: P.riftShard },
      abilities: [{ type: 'swap', windup: 1.0, cooldown: 9, range: 900, minDist: 520, portalZone: ZONE_SWAP }], // Platztausch (N7)
      spawn: { minWave: 1, threat: 3, weight: 3 },
      rewards: { xp: 15, glueglue: [2, 5], glueglueChance: 0.75, healChance: 0.06, manaChance: 0.08 },
      visual: { shape: 'wisp', body: '#1c1240', accent: '#b02a9c', eyes: '#e6d8ff', rim: '#e6d8ff', core: '#3a2a8a', warn: '#ff823c' },
    },
    dimShard: {
      get name() { return G.t('enemy.dimShard'); }, category: 'fast', tower: 'B10', role: 'swarm', family: 'shard',
      hp: 34, damage: 8, speed: 200, radius: 13, behavior: 'chase',
      attack: { type: 'melee', range: 8, windup: 0.3, cooldown: 1.0 },
      onDeath: { split: { minion: 'shardling', count: 2, cap: 14 } }, // Familie gesamt ≤ 14 (balance-analyst), Teile teilen sich nicht
      spawn: { minWave: 1, threat: 1.4, weight: 7 },
      rewards: { xp: 6, glueglue: [1, 3], glueglueChance: 0.6, healChance: 0.03, manaChance: 0.03 },
      visual: { shape: 'shard', body: '#1a1038', accent: '#3a2a8a', eyes: '#e6d8ff', rim: '#e6d8ff', core: '#b02a9c', warn: '#ff823c' },
    },
    shardling: {
      get name() { return G.t('enemy.shardling'); }, category: 'fast', tower: 'B10', role: 'swarm', family: 'shard',
      hp: 20, damage: 7, speed: 205, radius: 9, behavior: 'chase',
      attack: { type: 'melee', range: 6, windup: 0.25, cooldown: 0.9 },
      spawn: null,
      rewards: { xp: 1, glueglue: [0, 1], glueglueChance: 0.2, healChance: 0, manaChance: 0 },
      visual: { shape: 'shard', body: '#2a1a50', accent: '#3a2a8a', eyes: '#e6d8ff', rim: '#e6d8ff', core: '#b02a9c', small: true },
    },
    corrupted: {
      get name() { return G.t('enemy.corrupted'); }, category: 'strong', tower: 'B10', role: 'tank',
      hp: 380, damage: 27, speed: 95, radius: 26, behavior: 'chase',
      innate: ['corrupt'], // eingebaut „verderbt“ (rasend unter 30 %, +15 % Tempo), ohne Entfesselt-Vorsilbe
      attack: { type: 'melee', range: 24, windup: 0.7, cooldown: 1.9, aoe: 44 },
      abilities: [{ type: 'zone', layout: 'row', rowAt: 'self', count: 3, gap: 56, range: 300, windup: 0.7, cooldown: 7, zone: ZONE_SHOCK }], // Frontwelle (kein Beben)
      spawn: { minWave: 1, threat: 6.5, weight: 3 },
      rewards: { xp: 32, glueglue: [5, 9], glueglueChance: 0.9, healChance: 0.1, manaChance: 0.08 },
      visual: { shape: 'golem', body: '#241638', accent: '#3a2a8a', eyes: '#e6d8ff', rim: '#6a4aa8', core: '#b02a9c', halo: true, extra: 'cracks', warn: '#ff823c' },
    },

    // ================= MINI-BOSSE (Welle 5, 15, 25, …) =================
    giantTroll: {
      name: 'Riesentroll', category: 'miniboss',
      hp: 900, damage: 30, speed: 95, radius: 32, behavior: 'chase', regen: 6,
      attack: { type: 'melee', range: 22, windup: 0.7, cooldown: 1.6, aoe: 70 },
      abilities: [{ type: 'slam', windup: 0.4, cooldown: 5, count: 1, radius: 90, delay: 0.9, spread: 0, range: 420, damageMult: 1.2 }],
      spawn: { minWave: 5 },
      rewards: { xp: 150, glueglue: [40, 60], glueglueChance: 1, healChance: 1, manaChance: 1 },
      visual: { form: 'giantTroll', shape: 'humanoid', body: '#4f6b4f', skin: '#6b8f71', eyes: '#ffb020', weapon: 'club', headgear: 'tusks' }, // form: Aussehen seit 0.7 G2
    },
    spiderQueen: {
      name: 'Spinnenkönigin', category: 'miniboss',
      hp: 800, damage: 14, speed: 130, radius: 30, behavior: 'kite',
      movement: { preferredRange: 280, minRange: 200, maxRange: 360 },
      attack: { type: 'shoot', range: 460, windup: 0.5, cooldown: 2.5, count: 5, spread: 40, projectile: P.poison, effect: POISON },
      abilities: [
        { type: 'summon', windup: 0.8, cooldown: 8, minion: 'poisonSpider', count: 2, maxMinions: 4 },
        { type: 'nova', windup: 0.9, cooldown: 9, count: 12, projectile: P.poison, effect: POISON_LIGHT, damageMult: 0.6, range: 420 },
      ],
      spawn: { minWave: 15 },
      rewards: { xp: 180, glueglue: [45, 70], glueglueChance: 1, healChance: 1, manaChance: 1 },
      visual: { form: 'spiderQueen', shape: 'spider', body: '#3a1f3a', accent: '#b6ff3a', eyes: '#ff3030', crown: true }, // form: Aussehen seit 0.7 G2
    },
    orcWarlord: {
      name: 'Ork-Kriegsherr', category: 'miniboss',
      hp: 1100, damage: 28, speed: 115, radius: 28, behavior: 'chase',
      attack: { type: 'melee', range: 20, windup: 0.6, cooldown: 1.5, aoe: 60 },
      abilities: [
        { type: 'charge', windup: 0.8, cooldown: 5, speed: 650, duration: 0.6, minRange: 150, maxRange: 450, damageMult: 1.2 },
        { type: 'summon', windup: 0.8, cooldown: 9, minion: 'goblin', count: 4, maxMinions: 6 },
      ],
      spawn: { minWave: 25 },
      rewards: { xp: 220, glueglue: [55, 80], glueglueChance: 1, healChance: 1, manaChance: 1 },
      visual: { form: 'orcWarlord', shape: 'humanoid', body: '#3a2a1a', skin: '#4d7a2a', eyes: '#ff2a2a', weapon: 'axe', headgear: 'horns', aura: '#ff7a1a' }, // form: Aussehen seit 0.7 G2
    },

    // ----- Mini-Bosse des Sturmgipfels (0.4): drei Phasen, große Einblendung, Aktionen tornado/vortex/rods -----
    cycloneWarden: (() => {
      const FIST = { type: 'melee', range: 22, windup: 0.6, cooldown: 1.6, aoe: 60, push: 90 };
      const RUSH = { type: 'charge', windup: 0.8, cooldown: 6, speed: 600, duration: 0.6, minRange: 160, maxRange: 480, damageMult: 1.2 }; // stürmt im Wirbel heran
      const TORNADO = { radius: 36, pullRadius: 230, pull: 0.4, speed: 55, turn: 1.3, life: 6, form: 0.8, hitEvery: 0.6, damage: 0.45 };
      const VORTEX = { type: 'vortex', windup: 0.7, cooldown: 11, duration: 1.8, pullRadius: 420, pull: 0.5, radius: 140, push: 200, damageMult: 1.3 };
      return {
        get name() { return G.t('enemy.cycloneWarden'); }, category: 'miniboss', intro: true,
        hp: 1150, damage: 27, speed: 100, radius: 34, behavior: 'chase',
        attack: FIST,
        abilities: [RUSH, { type: 'tornado', windup: 0.7, cooldown: 7, range: 700, count: 1, tornado: TORNADO }],
        phases: [
          // Phase 2: saugt alles zu sich und stößt es mit einer Druckwelle weg
          { threshold: 0.6, abilities: [VORTEX, RUSH, { type: 'tornado', windup: 0.7, cooldown: 8, range: 700, count: 1, tornado: TORNADO }] },
          // Phase 3: zwei Wirbel auf einmal, schneller
          { threshold: 0.3, speedMultiplier: 1.1, cooldownMultiplier: 0.85,
            abilities: [VORTEX, { type: 'tornado', windup: 0.7, cooldown: 8, range: 700, count: 2, tornado: TORNADO }, RUSH] },
        ],
        spawn: { minWave: 25 },
        rewards: { xp: 230, glueglue: [55, 85], glueglueChance: 1, healChance: 1, manaChance: 1 },
        visual: { shape: 'cycloneWarden', body: '#6f7f95', accent: '#bfe9ff', eyes: '#d8f3ff', warn: '#ff823c' },
      };
    })(),
    stormSmith: (() => {
      const HAMMER = { type: 'melee', range: 24, windup: 0.65, cooldown: 1.7, aoe: 70 };
      const SPARKS = { type: 'groundStrike', range: 520, windup: 0.6, cooldown: 7, strike: { radius: 55, windup: 1, count: 4, spread: 220, gap: 50 } }; // Funkenregen
      const WALL = { delay: 1.3, life: 7, width: 10, hitEvery: 0.5, damage: 0.5 };
      const rods = (count, ring, cooldown) => ({ type: 'rods', windup: 0.8, cooldown, range: 600, count, ring, minion: 'lightningRod', wall: WALL });
      return {
        get name() { return G.t('enemy.stormSmith'); }, category: 'miniboss', intro: true,
        hp: 1200, damage: 29, speed: 105, radius: 30, behavior: 'chase',
        attack: HAMMER,
        abilities: [rods(4, 230, 13), SPARKS],
        phases: [
          // Phase 2: mehr Stäbe, Blitzlinie
          { threshold: 0.6, abilities: [rods(5, 240, 12), { type: 'strikeLine', range: 480, windup: 0.7, cooldown: 8, strike: { radius: 36, windup: 0.9, count: 7 } }, SPARKS] },
          // Phase 3: Kreuz aus Blitzlinien, schneller
          { threshold: 0.3, speedMultiplier: 1.1, cooldownMultiplier: 0.85,
            abilities: [rods(6, 250, 11), { type: 'strikeLine', range: 480, windup: 0.8, cooldown: 9, lines: 2, strike: { radius: 36, windup: 1, count: 7 } }, SPARKS] },
        ],
        spawn: { minWave: 35 },
        rewards: { xp: 240, glueglue: [60, 90], glueglueChance: 1, healChance: 1, manaChance: 1 },
        visual: { shape: 'stormSmith', body: '#3d2f5c', accent: '#ffe98a', eyes: '#fff6cf', skin: '#d9a37c', beard: '#e8dcc0', warn: '#ff823c' },
      };
    })(),

    // ================= ENDBOSSE (alle 10 Wellen, Reihenfolge in js/data/waves.js) =================
    // Knochenkönig Morvath „der Gruftherr“: Endboss des Schattenreichs. Seit 0.7 WB5 Welt-Boss im bossKit (behavior 'scripted',
    // js/data/bosses.js defs.boneKing, Skript js/systems/bossMorvath.js: Seelenernte, Portalschritt). Phasen 100/60/25 % (Thron, Wanderung,
    // Schattenkönig). Die klassischen Muster (bis 0.6 behavior 'boss') stehen hier (classic), alle Vorwarnungen ≥ 1,0 s (bis 0.6: 0,3–0,9 s).
    // Auch Turm-Boss (tower.js); Arena gilt dort nicht (bossArena nur in der Hauptwelt).
    boneKing: {
      name: 'Knochenkönig Morvath', get epithet() { return G.t('boss.boneKing.epithet'); }, category: 'boss',
      hp: 1500, damage: 20, speed: 85, radius: 40, behavior: 'scripted', boss: 'boneKing',
      phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
      classic: {
        crypt: { type: 'summon', windup: 1.0, minion: 'skeletonWarrior', count: 3, maxMinions: 6 },                  // Gruftruf (1,0 s)
        nova: { type: 'nova', windup: 1.2, count: 16, projectile: P.bone, damageMult: 0.7 },                         // Knochennova (0,9 s)
        fan: { type: 'shoot', windup: 1.2, count: 5, spread: 50, projectile: P.bone, range: 9999 },                  // Knochenfächer (0,6 s)
        slam: { type: 'slam', windup: 1.0, count: 3, radius: 80, delay: 1.2, spread: 140, damageMult: 1.2 },         // Knochenstampfer (0,3 + 1,0 s)
        spiral: { type: 'spiral', windup: 1.0, duration: 3, interval: 0.1, arms: 3, turnSpeed: 2.2, projectile: P.bone, damageMult: 0.5 }, // alte Raserei-Spirale
      },
      spawn: null,
      rewards: { xp: 400, glueglue: [220, 280], glueglueChance: 1, healChance: 1, manaChance: 1 },
      bossReward: { trophy: true, coinShower: 12 },
      // Draufsicht (Steckbrief W4 + Korrekturen): dunkler Umhang, Knochen hell, Krone als dünne Goldlinie, 3 fahle Seelenglut-Orbs
      // (Seelenstand), Phase 1 Rippenfächer-Thronlehne hinter ihm, Phase 3 zerfetzter Umhangsaum + schwebende Kronenhälfte.
      visual: { shape: 'boneKing', body: '#4a5272', dark: '#2f3650', bone: '#d8d2bc', boneDark: '#8a8470', crown: '#d8c27a', throneBone: '#8f8a78',
        soul: '#8fb69a', soulHalf: '#6f9480', soulEmpty: '#2a3a33', soulCore: '#cfe8d8', eyes: '#a8d0b4', outline: '#161a28', rim: '#a8a4d4', particle: '#8fb69a',
        throne: true, torn: false, bloomAt: 1 },
    },
    // Kristallwächter „der Prismenhüter“: Endboss der Kristallhöhlen. Seit 0.7 WB6 Welt-Boss im bossKit (behavior 'scripted',
    // js/data/bosses.js defs.crystalWarden + js/systems/bossPrisma.js: Spiegelstrahl an Kristallpfeilern, drei Phasen 100/60/25 %).
    // classic = alte Aktionen der Gegner-KI, Vorwarnung ≥ 1,0 s (bis 0.6: 0,3–0,9 s). Auch Turm-Boss (tower.js); Pfeiler nur in der Hauptwelt.
    crystalWarden: {
      name: 'Kristallwächter', get epithet() { return G.t('boss.crystalWarden.epithet'); }, category: 'boss',
      hp: 2000, damage: 24, speed: 100, radius: 50, behavior: 'scripted', boss: 'crystalWarden',
      phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
      classic: {
        spiral: { type: 'spiral', windup: 1.0, duration: 3, interval: 0.09, arms: 4, turnSpeed: 1.8, projectile: P.crystal, damageMult: 0.5 }, // Splitterspirale (0,7 s)
        nova: { type: 'nova', windup: 1.2, count: 20, projectile: P.ice, effect: SLOW, damageMult: 0.6 },                                   // Eisnova (0,8 s)
      },
      spawn: null,
      rewards: { xp: 650, glueglue: [350, 450], glueglueChance: 1, healChance: 1, manaChance: 1 },
      bossReward: { trophy: true, coinShower: 16 },
      // Draufsicht (Steckbrief W5 + art-director 0.7 WB6): dunkles Achteck, Rosé-Facetten, kleiner heller Kern, 6 flache Spiegelschilde (rosé-grau,
      // dunkler Rahmen), kein Cyan/Violett. Phase 2 Risse und nur 4 Schilde (bloomAt 2 → cracked), Phase 3 Achteck in zwei Hälften (split).
      visual: { shape: 'prism', body: '#424e66', dark: '#2e3748', facet: '#d98aa8', core: '#e9eef5', rim: '#aab8cc', outline: '#10141c',
        shield: '#c2b0b8', shieldShine: '#efe4ea', shieldFrame: '#1e2430', shieldDead: '#8a7a84', eyes: '#e9eef5', particle: '#d98aa8',
        aura: '#d98aa8', shields: 6, cracked: false, split: false, bloomAt: 1 },
    },
    // Dämonendrache „der Schlackenfürst“: Endboss der Vulkanischen Hölle. Seit 0.7 WB4 Welt-Boss im bossKit (behavior 'scripted',
    // js/data/bosses.js defs.demonDragon: drei Phasen 100/60/25 %, bleibt am Boden, Glutplatten im Raster, Basaltsäulen-Arena, Schachbrettglut).
    // classic = alte Aktionen der Gegner-KI, Vorwarnung ≥ 1,0 s (bis 0.6: 0,3–0,9 s). Auch Turm-Boss (tower.js); Arena nur in der Hauptwelt.
    demonDragon: {
      name: 'Dämonendrache', get epithet() { return G.t('boss.demonDragon.epithet'); }, category: 'boss',
      hp: 2600, damage: 28, speed: 110, radius: 52, behavior: 'scripted', boss: 'demonDragon',
      phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
      classic: {
        fan: { type: 'shoot', windup: 1.0, count: 9, spread: 70, projectile: P.fireball, damageMult: 0.7, range: 9999 }, // Feuerfächer (0,8 s)
        volley: { type: 'barrage', windup: 1.0, shots: 5, interval: 0.3, spread: 6, projectile: P.fireball },            // Feuersalve (0,5 s)
        imps: { type: 'summon', windup: 1.0, minion: 'fireImp', count: 3, maxMinions: 6 },
        nova: { type: 'nova', windup: 1.2, count: 24, projectile: P.fireSmall, damageMult: 0.6 },
        checker: { type: 'mapPattern', windup: 1.0, pattern: 'slagChecker' }, // Schachbrettglut um den Spieler (Phase 3)
      },
      spawn: null,
      rewards: { xp: 900, glueglue: [500, 650], glueglueChance: 1, healChance: 1, manaChance: 1 },
      bossReward: { trophy: true, coinShower: 20 },
      // Draufsicht (Steckbrief + Korrektur W2): Kohlebraun statt Rot, Knochen hell, Glutadern nur dünn mattgelb, Kern im Rückenspalt
      visual: { shape: 'slag', body: '#6e5442', dark: '#46342a', wing: '#5a4638', bone: '#d8cdb0', vein: '#c9a23a', core: '#b89a3a',
        eyes: '#e8d27a', outline: '#0e0806', aura: '#7a5a44', molten: false, bloomAt: 2 },
    },
  };

  // Morvath (0.7 WB5): ab Phase 2 ohne Thronlehne (bloom), ab Phase 3 zerfetzt mit schwebender Kronenhälfte (bloom.bloom, bloomAt 2)
  enemies.boneKing.visual.bloom = Object.assign({}, enemies.boneKing.visual, { throne: false, bloomAt: 2 });
  enemies.boneKing.visual.bloom.bloom = Object.assign({}, enemies.boneKing.visual.bloom, { torn: true });
  enemies.crystalWarden.visual.bloom = Object.assign({}, enemies.crystalWarden.visual, { cracked: true, shields: 4, bloomAt: 2 });
  enemies.crystalWarden.visual.bloom.bloom = Object.assign({}, enemies.crystalWarden.visual.bloom, { split: true });
  enemies.demonDragon.visual.bloom = Object.assign({}, enemies.demonDragon.visual, { molten: true, core: '#e8c860' }); // Phase 3 „Schmelzkern“

  // ================= WELT-BOSSE (siehe js/data/worlds.js) =================
  // Waldgeist „der Hainhüter“ (0.7 WB2, Steckbrief W1): Lehr-Boss des Verzauberten Waldes, seit 0.7 im bossKit (behavior 'scripted',
  // js/data/bosses.js defs.forestSpirit: zwei Phasen 100/50 %, Saat, Wurzelstoß, Dornenhecke, Findlinge, Muster „Frühlingssturm“).
  // classic = klassische Aktionen der Gegner-KI (wie bis 0.6, Vorwarnung ≥ 1,0 s). Leben, Schaden, Belohnung, Trophäe wie bis 0.6; Radius 38 → 44.
  enemies.forestSpirit = {
    name: 'Uralter Waldgeist', category: 'boss',
    get epithet() { return G.t('boss.forestSpirit.epithet'); },
    hp: 1300, damage: 18, speed: 90, radius: 44, behavior: 'scripted', boss: 'forestSpirit',
    phases: [{ threshold: 0.5 }],
    classic: {
      spiders: { type: 'summon', windup: 1.0, minion: 'poisonSpider', count: 2, maxMinions: 4 },
      pollen: { type: 'nova', windup: 1.2, count: 14, projectile: P.poison, effect: POISON_LIGHT, damageMult: 0.6 },
      feathers: { type: 'shoot', windup: 1.2, count: 5, spread: 50, projectile: { kind: 'feather', speed: 360, radius: 5, color: '#7bd36a' }, range: 9999 },
      stomp: { type: 'slam', windup: 1.2, count: 3, radius: 80, delay: 1.0, spread: 150, damageMult: 1.1, effect: SLOW },
      branches: { type: 'spiral', windup: 1.0, duration: 3, interval: 0.1, arms: 3, turnSpeed: 2, projectile: { kind: 'orb', speed: 250, radius: 7, color: '#a6f36b' }, damageMult: 0.5 },
      spring: { type: 'mapPattern', windup: 1.0, pattern: 'springStorm' },
    },
    spawn: null,
    rewards: { xp: 380, glueglue: [200, 260], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: true, coinShower: 12 },
    visual: (() => {
      const v = { shape: 'grove', bark: '#4a3a28', root: '#3a2c1e', ring: '#6a5438', rim: '#d8cfa0', outline: '#140f09', moss: '#5f8f3a', mossHi: '#7fae4f', eyes: '#e8dc8a', accent: '#5f8f3a', blossom: null };
      v.bloom = Object.assign({}, v, { blossom: '#e8c8d0' }); // Phase 2 „Blütezeit“ (enemyVisuals.draw wählt bloom ab bk.phase 1)
      return v;
    })(),
  };
  // Frostriese Ymrak „der Eisbrecher“: Endboss des Eisreichs. Seit 0.7 WB3 Welt-Boss im bossKit (behavior 'scripted', js/data/bosses.js
  // defs.frostGiant: drei Phasen 100/60/25 %, Eisblock-Arena, Gletscherlauf gegen Eisblöcke = Fenster). Die klassischen Muster (bis 0.6
  // behavior 'boss') stehen hier (classic) und laufen über die Gegner-KI; alle Vorwarnungen ≥ 1,0 s (bis 0.6: 0,3–0,9 s).
  // Auch Turm-Boss (tower.js); Arena und Muster gelten dort nicht (bossArena nur in der Hauptwelt).
  enemies.frostGiant = {
    name: 'Frostriese Ymrak', get epithet() { return G.t('boss.frostGiant.epithet'); }, category: 'boss',
    hp: 2300, damage: 26, speed: 85, radius: 56, behavior: 'scripted', boss: 'frostGiant',
    phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
    classic: {
      breath: { type: 'nova', windup: 1.0, count: 18, projectile: P.ice, effect: SLOW, damageMult: 0.6 }, // Frostatem = alte Eisnova (0,8 s)
      volley: { type: 'barrage', windup: 1.0, shots: 6, interval: 0.22, spread: 12, projectile: P.ice }, // Eissalve (0,5 s)
      golem: { type: 'summon', windup: 1.0, minion: 'iceGolem', count: 1, maxMinions: 2 },
      glacier: { type: 'mapPattern', windup: 1.0, pattern: 'glacierBreak' }, // Gletscherbruch um den Spieler (Phase 3)
    },
    spawn: null,
    rewards: { xp: 700, glueglue: [380, 480], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: true, coinShower: 16 },
    // Draufsicht (WB3, art-director): Schiefergrau, Pelzumhang, Eisharnisch dunkler als der Schnee, ungleiche Fäuste (rechte im Eisklumpen),
    // Kopf mit Bart; ab Phase 3 (berserk) ohne Schulterstücke. Kontur #0b1a2c.
    visual: { shape: 'giant', body: '#5a6b80', dark: '#3e4c5e', fur: '#5b4636', furDark: '#3e2f24', armor: '#4f86d6', armorHi: '#cfe6ff',
      clump: '#8fb4d8', clumpTop: '#dcebf8', clumpEdge: '#1e3048', beard: '#c8d4e0', eyes: '#7fe8ff', outline: '#0b1a2c', aura: '#9fe0ff', berserk: false, bloomAt: 2 },
  };
  enemies.frostGiant.visual.bloom = Object.assign({}, enemies.frostGiant.visual, { berserk: true }); // Phase 3 „Berserker“: Schulterstücke weg
  // Sturmfürst Aeryx (0.4): Endboss des Sturmgipfels. Seit 0.7 WB1 Welt-Boss im bossKit (behavior 'scripted', js/data/bosses.js defs.aeryx:
  // vier Phasen 100/60/25/10 %, Runensäulen-Arena, Wolkensturz, Säulenbruch, Kombo-Ketten, Phase 4 „Windstille“). Die zehn klassischen Muster
  // (bis 0.6 behavior 'boss') stehen weiter hier (classic) und laufen über die Gegner-KI wie vorher (bossKit-Manöver kind 'classic'), in
  // derselben Reihenfolge; alle Vorwarnungen ≥ 1,0 s (Beschluss 7 der Welt-Bosse, bis 0.6: 0,5–0,9 s).
  // Stärker als der Kristallwächter, schwächer als der MIMO-Wächter (prüft tests/balance.test.html). phases hier nur für die Phasenmarken.
  enemies.aeryx = (() => {
    const DIVE = { type: 'charge', windup: 1.0, speed: 700, duration: 0.7, damageMult: 1.3 }; // Sturzflug mit Vorwarnlinie (bis 0.6: 0,9 s)
    const FEATHERS = { type: 'nova', windup: 1.0, count: 20, projectile: P.stormFeather, damageMult: 0.6 }; // Federhagel im Kreis (0,8 s)
    const VOLLEY = { type: 'barrage', windup: 1.0, shots: 6, interval: 0.22, spread: 10, projectile: P.stormFeather }; // Federsalve (0,5 s)
    const LINE = { type: 'strikeLine', range: 9999, windup: 1.0, strike: { radius: 36, windup: 1.0, count: 9 } }; // Blitzlinie (0,7 s, Einschlag 0,9 s)
    const CROSS = { type: 'strikeLine', range: 9999, windup: 1.0, lines: 2, strike: { radius: 36, windup: 1, count: 9 } }; // Blitzkreuz (0,8 s)
    const pattern = (id) => ({ type: 'mapPattern', windup: 1.0, pattern: id }); // kartenweite Muster (0,8 s)
    return {
      get name() { return G.t('enemy.aeryx'); }, category: 'boss',
      hp: 3000, damage: 29, speed: 105, radius: 46, behavior: 'scripted', boss: 'aeryx',
      phases: [{ threshold: 0.6 }, { threshold: 0.25 }, { threshold: 0.1 }],
      classic: {
        dive: DIVE, feathers: FEATHERS, volley: VOLLEY, line: LINE, cross: CROSS,
        gale: pattern('greatGale'), net: pattern('thunderNet'), rings: pattern('stormRings'), rift: pattern('skyRift'), heart: pattern('stormHeart'),
      },
      spawn: null,
      rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
      bossReward: { trophy: true, coinShower: 22 },
      visual: { shape: 'aeryx', body: '#5d6675', dark: '#3c4350', accent: '#fff2a8', crest: '#9fd8ff', beak: '#e8c46a', eyes: '#fff6cf', aura: '#9fd8ff' },
    };
  })();
  // Pyrkarun, der Aschedrache (0.6 T4 A1): eigener Turm-Boss Ebene 10 (Bereich Glut, Arena schmiede). behavior 'scripted' = gesteuert
  // von js/systems/bossKit.js mit den Daten in js/data/bosses.js (Manöver, Kombos, Phasen, Schmelzzyklus); phases hier nur für die
  // Phasenmarken im Lebensbalken. Werte (balance-analyst): Leben/Schaden sind die Basis, der Turm skaliert sie (tower.js bossRole 1,0).
  // Keine Trophäe (Turm-Boss wie die geliehenen, Kategorie 'tower'); Belohnung/Unikat folgen in T5/T6.
  enemies.pyrkarun = {
    get name() { return G.t('enemy.pyrkarun'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 100, radius: 70, behavior: 'scripted', boss: 'pyrkarun',
    phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'pyrkarun', boss: true, body: '#2c1f2d', rim: '#f0b8da', dark: '#0a060c', sail: '#5a3a52', vein: '#a03070',
      core: '#f4e4ff', coreGlow: '#b070ff', bone: '#e0a0c8', flame: ['#e0a0c8', '#d070b0', '#8a2a5e'], particle: '#d070b0' },
  };
  // Torgrund, der Erdtitan (0.6 T4 A2): eigener Turm-Boss Ebene 30 (Bereich Wurzel, Arena plateau) – Panzer/Kern (bosses.js defs.torgrund).
  // Torgrund und Voltharr: Leben/Schaden wie Pyrkarun als Basis (der Turm skaliert, tower.js boss.role/damage); keine Trophäe.
  enemies.torgrund = {
    get name() { return G.t('enemy.torgrund'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 80, radius: 72, behavior: 'scripted', boss: 'torgrund',
    phases: [{ threshold: 0.6 }, { threshold: 0.3 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'torgrund', shoulder: '#454838', boss: true, body: '#34362c', rim: '#7d8266', dark: '#12140e', joint: '#0c0e09', moss: '#4f6b3a',
      crystal: '#2fbf86', crystalEdge: '#8fe6c0', crystalDark: '#1c3a30', crystalDarkEdge: '#2f6b52', core: '#e8fff3', breakEdge: '#a8ab8c', particle: '#8fe6c0' },
  };
  // Voltharr, der Donnergott (0.6 T4 A2): eigener Turm-Boss Ebene 40 (Bereich Donner, Arena gitterpodest) – Takt + Spulennetz (defs.voltharr).
  enemies.voltharr = {
    get name() { return G.t('enemy.voltharr'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 120, radius: 56, behavior: 'scripted', boss: 'voltharr',
    phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'voltharr', boss: true, body: '#5566b8', rim: '#bfe8ff', dark: '#0a0c18', cape: '#3a4f9a', helm: '#1b2244', horn: '#9ff0ff', vein: '#9ff0ff',
      spark: '#e8f6ff', particle: '#bfe8ff' },
  };
  // Merduun, die Gezeitengorgone (0.6 T4 B1): eigener Turm-Boss Ebene 20 (Bereich Flut, Arena wasserkuppel) – Gezeiten + Blick (defs.merduun,
  // Skript js/systems/bossMerduun.js). Leib als Glieder hinter dem Kopf (defs.merduun.links). Farben: Ausgaben/turm-t4/b1/optik-vorgabe.md.
  enemies.merduun = {
    get name() { return G.t('enemy.merduun'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 120, radius: 64, behavior: 'scripted', boss: 'merduun',
    phases: [{ threshold: 0.65 }, { threshold: 0.3 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'merduun', boss: true, body: '#48a09a', belly: '#7fd0c4', rim: '#b8f0e4', dark: '#0b161c', fin: '#4fb8ac', hair: '#4fa8a0',
      hairTip: '#9fe8d0', eyes: '#5fe8c8', eyeGlow: '#eaf6ff', foam: '#e6f8f4', face: '#cfe3dc', arm: '#9fc4bc', scale: '#8fdccf', stone: '#9aa8b8', particle: '#9fe8d0' },
  };
  // Isvaldra, die Reifwitwe (0.6 T4 B1): eigener Turm-Boss Ebene 60 (Bereich Frost, Arena frostthron) – Kälte + Wärmekreise (defs.isvaldra,
  // Skript js/systems/bossIsvaldra.js); Phase 3 fest am Thron.
  enemies.isvaldra = {
    get name() { return G.t('enemy.isvaldra'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 110, radius: 56, behavior: 'scripted', boss: 'isvaldra',
    phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'isvaldra', boss: true, body: '#22344c', robe: '#1a2a40', rim: '#9cc4e0', dark: '#0e1a2c', crown: '#cfe6f5', crownCore: '#eaf6ff',
      fan: '#4f7fae', fan2: '#6c9fcc', prism: '#8fc4ec', crack: '#9fd4f8', lance: '#cfe6f5', crystal: '#bfe0ff', face: '#dfe8f2', throne: '#1b2c44', throneEdge: '#6a90b4', particle: '#cfe6f5' },
  };
  // Morbarg, der Schimmelfürst (0.6 T4 B2b): eigener Turm-Boss Ebene 70 (Bereich Sporen, Arena seuchenbecken) – Pilzgarten (defs.morbarg.garden,
  // Skript js/systems/bossMorbarg.js). Farben: Steckbrief B7 (Hut #3d5a1e, Tupfen #d8d890, Kontur #c8d8b8; Wolken stumpf, nie Limette).
  enemies.morbarg = {
    get name() { return G.t('enemy.morbarg'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 100, radius: 64, behavior: 'scripted', boss: 'morbarg',
    phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'morbarg', boss: true, body: '#3d5a1e', cap: '#3d5a1e', capDark: '#2a3e14', dots: '#d8d890', eyes: '#e8e8b0', rim: '#c8d8b8', dark: '#121a08',
      stem: '#b8b48a', claw: '#5a5030', finger: '#a8a070', gill: '#e8e0a8', gillGlow: '#fff6c8', crack: '#1a2a0c', sprout: '#7a8a3a', particle: '#c8d8b8' },
  };
  // Umbrakhal, der Nachthetzer (0.6 T4 C1): eigener Turm-Boss Ebene 50 (Bereich Nacht, Arena thronsaal) – Echo-Jagd, Skript bossUmbrakhal.js.
  // Farben: Steckbrief B5 (Körper #1a1630, Stacheln/Kontur mondblau #8fa0c8, Augen #c9d1ff – nie rot).
  enemies.umbrakhal = {
    get name() { return G.t('enemy.umbrakhal'); }, category: 'boss',
    hp: 3200, damage: 28, speed: 125, radius: 56, behavior: 'scripted', boss: 'umbrakhal',
    phases: [{ threshold: 0.65 }, { threshold: 0.3 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'umbrakhal', boss: true, body: '#262048', plate: '#3a3468', spike: '#8fa0c8', spikeCore: '#dfe6ff', eyes: '#c9d1ff', eyeCore: '#ffffff', rim: '#a9b8e0', dark: '#0a0816',
      claw: '#c0cae8', smoke: '#5a639c', smokeCore: '#8089c4', particle: '#8fa0c8' },
  };
  // Solvarael, der gefallene Erzengel (0.6 T4 C2): eigener Turm-Boss Ebene 80 (Bereich Sonne, Arena rundhalle), Skript bossSolvarael.js.
  // Farben: Steckbrief B8 (Körper #9ec5f0, Federn #cfe0f5, Kern #f0f6ff, dunkle Kontur #1c2a40 gegen den hellen Marmor; Gold nur dünne Linien).
  enemies.solvarael = {
    get name() { return G.t('enemy.solvarael'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 105, radius: 60, behavior: 'scripted', boss: 'solvarael',
    phases: [{ threshold: 0.65 }, { threshold: 0.3 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'solvarael', boss: true, body: '#9ec5f0', feather: '#b4cdf0', feather2: '#8fb0de', cocoon: '#7a9cc8', ash: '#a4a2b0', ash2: '#86849a', core: '#f0f6ff', eyes: '#f0f6ff', gold: '#d8c070', rim: '#f0f6ff', dark: '#1c2a40', blade: '#e8f0fa', particle: '#cfe0f5' },
  };
  // Ferrumgor, der Maschinenkoloss (0.6 T4 D1): eigener Turm-Boss Ebene 90 (Bereich Zahnrad, Arena maschinenhalle), Skript bossFerrumgor.js.
  // Farben: Steckbrief B9 (Stahl, Messing, Kern Grünweiß #d4f0e0 – nie Cyan); Stahl eine Stufe heller als der Hallenboden.
  enemies.ferrumgor = {
    get name() { return G.t('enemy.ferrumgor'); }, category: 'boss',
    hp: 3200, damage: 29, speed: 105, radius: 80, behavior: 'scripted', boss: 'ferrumgor',
    phases: [{ threshold: 0.6 }, { threshold: 0.25 }],
    spawn: null,
    rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 18 },
    visual: { shape: 'ferrumgor', boss: true, body: '#4a525c', body2: '#333a42', accent: '#b8a050', core: '#d4f0e0', coreDark: '#3a5a4c', eyes: '#d4f0e0', rim: '#c4cad2', dark: '#121418', steam: '#cfe0d8', particle: '#b8a050' },
  };
  // Vorgrath, der Chaosfürst (0.6 T4 E1): letzter Turm-Boss Ebene 100 (Bereich Risse, Arena rissplattform), vier Phasen, Skript bossVorgrath.js.
  // Farben: Steckbrief B10 (Kaltseite Kobalt, Glutseite Magenta-Rose, Naht fast schwarz; kein Gold/Orange/Rot).
  enemies.vorgrath = {
    get name() { return G.t('enemy.vorgrath'); }, category: 'boss',
    hp: 3400, damage: 30, speed: 120, radius: 72, behavior: 'scripted', boss: 'vorgrath',
    phases: [{ threshold: 0.75 }, { threshold: 0.5 }, { threshold: 0.25 }],
    spawn: null,
    rewards: { xp: 1500, glueglue: [1000, 1300], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: false, coinShower: 26 },
    visual: { shape: 'vorgrath', boss: true, body: '#4d6bff', coldDim: '#3448a0', hotDim: '#8c2a62', cold: '#4d6bff', coldEdge: '#a9c0ff', hot: '#d63a8c', hotDark: '#7a1e58', hotEdge: '#ff9ccc', seam: '#14101e', horn: '#8a86c0', eyes: '#ffffff', dark: '#0b0b12', rim: '#c8d4ff', particle: '#a9c0ff' },
  };
  // Mini-Bosse des Turms (0.6 T4 A3): Ebenen 5/15/25/35 je Bereich (tower.js zone.mini, fester Raum), gesteuert von bossKit.js mit den
  // Daten in bosses.js (Phasen 100/50, kürzerer Auftritt). Eigenname + Lebensbalken (intro), keine Trophäe, keine Boss-Signatur.
  const MINI_REWARD = { xp: 200, glueglue: [50, 80], glueglueChance: 1, healChance: 1, manaChance: 1 };
  enemies.skorvash = {
    get name() { return G.t('enemy.skorvash'); }, category: 'miniboss', intro: true, tower: 'B1',
    hp: 1400, damage: 30, speed: 125, radius: 34, behavior: 'scripted', boss: 'skorvash',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'skorvash', boss: true, body: '#241824', scale: '#3a2a3a', rim: '#c88ab8', dark: '#0a060c', eyes: '#f0c8e8', tip: '#c060a8', tipCore: '#fff4c8',
      skin2: '#4a3040', crack: '#a03a80', glow: '#f4e4ff', particle: '#c060a8' },
  };
  enemies.ylvara = {
    get name() { return G.t('enemy.ylvara'); }, category: 'miniboss', intro: true, tower: 'B3',
    hp: 1600, damage: 28, speed: 80, radius: 38, behavior: 'scripted', boss: 'ylvara',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'ylvara', boss: true, body: '#3a5a2a', vein: '#6a8a3a', dark: '#12200e', bud: '#7a3a6a', tip: '#c880b0', thorn: '#d8d0a0', eyes: '#e8f0a0',
      bloom: '#c880b0', bloomCore: '#fff0b0', rim: '#a8c860', particle: '#a8c860' },
  };
  enemies.vrenn = {
    get name() { return G.t('enemy.vrenn'); }, category: 'miniboss', intro: true, tower: 'B4',
    hp: 1300, damage: 32, speed: 150, radius: 30, behavior: 'scripted', boss: 'vrenn',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'vrenn', boss: true, body: '#3a4a5a', belly: '#6a7a8a', stripe: '#ffe85a', stripeCore: '#fff6cf', eyes: '#fff0a8', spark: '#bfe8ff',
      dark: '#0a0c18', rim: '#bfe8ff', particle: '#bfe8ff' },
  };
  // T4 B2: Mini-Bosse B2/B6/B7 (Ebenen 15/25/35 der Bereiche, fester Raum laut tower.js zone.mini)
  enemies.kelvorn = { // Tiefenangler: Indigo-Leib, leuchtender Köder an der Angel (P2 Köder heller, Flossen gespreizt)
    get name() { return G.t('enemy.kelvorn'); }, category: 'miniboss', intro: true, tower: 'B2',
    hp: 1400, damage: 30, speed: 120, radius: 34, behavior: 'scripted', boss: 'kelvorn',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'kelvorn', boss: true, body: '#2c2a6e', belly: '#4a4890', dark: '#0c0a24', rim: '#a8a4e8', fin: '#3c3a88', teeth: '#efe8d8',
      lure: '#fff3c4', lureGlow: '#fff8dc', eyes: '#fff3c4', particle: '#d8d4f8' },
  };
  enemies.kaldrum = { // Eiszahn: kleines Mammut von oben, Fell Graublau, große Stoßzähne (P2 Reif auf dem Fell, Zähne länger)
    get name() { return G.t('enemy.kaldrum'); }, category: 'miniboss', intro: true, tower: 'B6',
    hp: 1600, damage: 30, speed: 110, radius: 38, behavior: 'scripted', boss: 'kaldrum',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'kaldrum', boss: true, body: '#a8b8cc', fur: '#c4d2e2', dark: '#1a2232', rim: '#cfe6f5', tusk: '#efe6cf', tuskEdge: '#fffaf0',
      frost: '#eaf6ff', eyes: '#eaf6ff', particle: '#cfe6f5' },
  };
  enemies.nyxara = { // Grabmotte (B5, T4 C3): breite Dreiecksflügel mit Augenflecken, Federfühler (P2 Flügel zerfranst, Flecken leuchten)
    get name() { return G.t('enemy.nyxara'); }, category: 'miniboss', intro: true, tower: 'B5',
    hp: 1450, damage: 30, speed: 125, radius: 36, behavior: 'scripted', boss: 'nyxara',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'nyxara', boss: true, body: '#7a55b8', wing: '#b89ae0', wing2: '#9474c4', spot: '#f0e8ff', spotDark: '#2a1a48', dark: '#120c22', rim: '#e8e0ff', eyes: '#f0e8ff', particle: '#b89ae0' },
  };
  enemies.aurivar = { // Tempellöwe (B8, T4 C3): Zackenmähne, vier Pranken, Schweifquaste (P2 Mähne gesträubt, violette Glut)
    get name() { return G.t('enemy.aurivar'); }, category: 'miniboss', intro: true, tower: 'B8',
    hp: 1600, damage: 30, speed: 120, radius: 38, behavior: 'scripted', boss: 'aurivar',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'aurivar', boss: true, body: '#2f3358', body2: '#454a7a', mane: '#e8e4d8', mane2: '#b9b2c4', accent: '#8a5fb0', dark: '#101226', rim: '#dfe2ff', eyes: '#f0e8ff', claw: '#fff8e8', particle: '#e8e4d8' },
  };
  enemies.tickwerk = { // Unruhkäfer (B9, T4 D2): ovaler Messingpanzer, Aufziehschlüssel am Heck, sechs Beine (P2 Panzer offen, Unruh schwingt)
    get name() { return G.t('enemy.tickwerk'); }, category: 'miniboss', intro: true, tower: 'B9',
    hp: 1650, damage: 27, speed: 125, radius: 34, behavior: 'scripted', boss: 'tickwerk',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'tickwerk', boss: true, body: '#c8b870', body2: '#9a8a48', dark: '#141208', rim: '#fff4c8', core: '#d4f0e0', steel: '#8a929c', eyes: '#d4f0e0', particle: '#c8b870' },
  };
  enemies.ysgrul = { // Rissrochen (B10, T4 D2): breite Rautenflügel, langer Stachelschwanz (P2 Flügel mit leuchtenden Rissen, Stachelkranz)
    get name() { return G.t('enemy.ysgrul'); }, category: 'miniboss', intro: true, tower: 'B10',
    hp: 1650, damage: 27, speed: 130, radius: 36, behavior: 'scripted', boss: 'ysgrul',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'ysgrul', boss: true, body: '#e88ab8', body2: '#b85a8c', dark: '#1a0c16', rim: '#ffe4f2', core: '#a9c0ff', eyes: '#ffffff', particle: '#e88ab8' },
  };
  enemies.gresmol = { // Fäulnisbalg: Riesenkröte von oben, Olivgelb mit Warzen, heller Bauch an den Seiten (P2 aufgebläht, Blasen)
    get name() { return G.t('enemy.gresmol'); }, category: 'miniboss', intro: true, tower: 'B7',
    hp: 1500, damage: 28, speed: 95, radius: 36, behavior: 'scripted', boss: 'gresmol',
    phases: [{ threshold: 0.5 }],
    spawn: null,
    rewards: MINI_REWARD,
    bossReward: { trophy: false, coinShower: 8 },
    visual: { shape: 'gresmol', boss: true, body: '#b4bf4a', belly: '#d9d38a', dark: '#1e220c', rim: '#e4e8b0', wart: '#6a7428', eyes: '#8a5fb0',
      eyeCore: '#f0e8ff', bubble: '#c8d8b8', particle: '#c8d8b8' },
  };
  // MIMO-Wächter „Hüter der Letzten Pforte“: Endboss der MIMO-Dimension. Seit 0.7 WB7 Welt-Boss im bossKit (behavior 'scripted',
  // js/data/bosses.js defs.mimoGuardian + js/systems/bossPforte.js: Torring-Portale, vier Phasen 100/70/40/15 %). classic = alte Aktionen der
  // Gegner-KI, Vorwarnung ≥ 1,0 s (bis 0.6: 0,3–0,8 s). Die Feuerwichtel-Beschwörung der alten Wut-Phase entfällt (Steckbrief W7: keine Diener).
  enemies.mimoGuardian = {
    name: 'MIMO-Wächter', get epithet() { return G.t('boss.mimoGuardian.epithet'); }, category: 'boss',
    hp: 4800, damage: 30, speed: 110, radius: 52, behavior: 'scripted', boss: 'mimoGuardian', // 0.4 Etappe E: 3200 → 4800 (klar härter als Aeryx)
    phases: [{ threshold: 0.7 }, { threshold: 0.4 }, { threshold: 0.15 }],
    classic: {
      spiral: { type: 'spiral', windup: 1.0, duration: 3.2, interval: 0.08, arms: 5, turnSpeed: 1.9, damageMult: 0.5,     // Torring-Spirale (0,6 s)
        projectile: { kind: 'orb', speed: 260, radius: 7, color: '#ff3c28', rim: '#2a0806', core: '#fff1e0' } },
      nova: { type: 'nova', windup: 1.2, count: 24, damageMult: 0.6,                                                       // Splitternova (0,8 s)
        projectile: { kind: 'shard', speed: 300, radius: 6, color: '#ff823c', rim: '#2a0806', core: '#fff1e0' } },
      volley: { type: 'barrage', windup: 1.0, shots: 7, interval: 0.2, spread: 10, damageMult: 0.7,                        // Salve (0,5 s, ×1,0)
        projectile: { kind: 'orb', speed: 340, radius: 8, color: '#ff5a28', rim: '#2a0806', core: '#fff1e0' } },
    },
    spawn: null,
    rewards: { xp: 1100, glueglue: [900, 1200], glueglueChance: 1, healChance: 1, manaChance: 1 },
    bossReward: { trophy: true, coinShower: 24 },
    // Draufsicht (Steckbrief W7 + art-director 0.7 WB7): hohler Torring aus 8 Segmenten um einen schwebenden Prismakern, zwei Armringe; Obsidian als
    // Schattenseite, Silberrand, Gold nur dünne Linie, kein Violett. Phase 2 Risse und auseinandergerückt (cracked), Phase 3 nur 6 Segmente, zwei treiben
    // lose (broken), Phase 4 Kern fest silberweiß, ohne Armringe (last). coreHues = Wanderfarben des Kerns (nie Cyan 170–200°, nie Violett).
    visual: { shape: 'gateRing', body: '#3b4568', dark: '#1b1f33', segment: '#4a557c', rim: '#c9ced9', gold: '#d8c27a', outline: '#05040c', crack: '#e8ecf6',
      eyes: '#ffffff', coreHues: ['#b4c4f0', '#f4f7ff', '#b0e0c0', '#e8dca8', '#b0e0c0', '#f4f7ff'], coreTime: 12, aura: '#8fa4d8', particle: '#c9ced9',
      cracked: false, broken: false, last: false, bloomAt: 1 },
  };
  const GV = enemies.mimoGuardian.visual;
  GV.bloom = Object.assign({}, GV, { cracked: true, bloomAt: 2 });
  GV.bloom.bloom = Object.assign({}, GV.bloom, { broken: true, bloomAt: 3 });
  GV.bloom.bloom.bloom = Object.assign({}, GV.bloom.bloom, { last: true, coreHues: ['#f4f7ff'], aura: '#dfe6f5' });

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  // Monstergruppen (0.8 W1, Beschluss 26.12.2026): genau eine Gruppe je Gegnertyp, Objekte (prop) ohne.
  // Ids und Namen: js/data/enemyGroups.js. Beschworene/Teilungen stehen hier bei der Gruppe ihres Beschwörers bzw. Ursprungs.
  // Einzige Ausnahme (Antwort 8 vom 26.12.2026): der Schattenling (voidling, vom Portalmagier gerufen) gehört zu „Schatten und Dämonen“
  // und erbt die Gruppe seines Beschwörers nicht (OWN_GROUP → def.ownGroup).
  const GROUP_MEMBERS = {
    undead: ['zombie', 'skeletonWarrior', 'skeletonArcher', 'necromancer', 'vampire', 'deathKnight', 'deathKnightTower', 'sargSchlepper', 'boneKing'],
    shadow: ['shadowWolf', 'fireImp', 'fireDemon', 'hellhound', 'shadowAssassin', 'mistStalker', 'veilWarden', 'nightWhisper',
      'nyxara', 'umbrakhal', 'skorvash', 'demonDragon', 'pyrkarun', 'voidling'],
    beast: ['slime', 'smallSlime', 'giantRat', 'bloodBat', 'poisonSpider', 'harpy', 'stormHarpy', 'fireSpider', 'spiderling',
      'deepStrangler', 'jellyShield', 'deepJelly', 'rootGrabber', 'burrowWorm', 'thornSprout', 'muschelBrecher', 'frostWolf',
      'swampViper', 'webSpinner', 'sporeShroom', 'plagueBlob', 'spiderQueen', 'vrenn', 'kelvorn', 'merduun', 'ylvara', 'kaldrum',
      'gresmol', 'morbarg', 'aurivar'],
    humanoid: ['goblin', 'goblinArcher', 'orcBrute', 'minotaur', 'mahlsteinTraeger', 'giantTroll', 'orcWarlord',
      'frostWitch', 'iceWitch', 'darkMage', 'thunderShaman', 'chainMage', 'portalMage'],
    elemental: ['iceGolem', 'sparkImp', 'windSpirit', 'stormGolem', 'thunderCloud', 'flameWisp', 'magmaSnail', 'lavaGolem',
      'surfSpirit', 'siren', 'stoneSlinger', 'earthWarden', 'brandHueter', 'steinHirte', 'polWaechter', 'sparkChain', 'thunderBull', 'cloudRider',
      'frostGolem', 'crystalMother', 'splitterJaeger', 'kesselHeizer', 'schollenWaechter', 'battleBot', 'gunTurret', 'sawWarden',
      'mineDrone', 'dimShard', 'shardling', 'cycloneWarden', 'stormSmith', 'forestSpirit', 'frostGiant', 'crystalWarden', 'aeryx',
      'torgrund', 'voltharr', 'isvaldra', 'tickwerk', 'ferrumgor'],
    cosmic: ['voidPriest', 'lightWarden', 'skyLancer', 'fallenAngel', 'seraphOrb', 'glockenTraeger', 'changeling', 'riftWalker',
      'corrupted', 'ysgrul', 'vorgrath', 'solvarael', 'mimoGuardian'],
  };
  const OWN_GROUP = ['voidling'];
  for (const gid of Object.keys(GROUP_MEMBERS)) {
    for (const id of GROUP_MEMBERS[gid]) if (enemies[id]) enemies[id].group = gid;
  }
  for (const id of OWN_GROUP) if (enemies[id]) enemies[id].ownGroup = true;

  if (G.dungeonBossData) Object.assign(enemies, G.dungeonBossData.enemies); // Wächter des Dungeons (0.10 D4)

  for (const id of Object.keys(enemies)) {
    const def = enemies[id];
    def.id = id;
    if (!def.abilities) def.abilities = [];
  }

  G.enemies = deepFreeze(enemies);

  G.enemyCategories = Object.freeze({
    normal: 'Normal',
    fast: 'Schnell',
    strong: 'Stark',
    ranged: 'Fernkampf',
    magic: 'Magisch',
    elite: 'Elite',
    miniboss: 'Mini-Boss',
    boss: 'Endboss',
  });
})();
