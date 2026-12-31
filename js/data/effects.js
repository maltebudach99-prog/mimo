// Effekte, Elemente, Ausrüstungs-Aussehen, Klänge und Einstellungen (reine Daten).
// Logik: js/systems/particles.js, js/systems/audio.js, js/systems/settings.js, js/entities/equipmentLook.js
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Partikel-Vorlagen. shape: circle | square | shard | star | smoke | line
  const particles = {
    ember: { shape: 'square', life: [0.4, 0.9], speed: [20, 70], size: [1.5, 3.5], gravity: -60, drag: 1.5, colors: ['#ff7a1a', '#ffb020', '#ff4a1a'], glow: true },
    smoke: { shape: 'smoke', life: [0.6, 1.2], speed: [8, 25], size: [5, 9], grow: 14, gravity: -18, drag: 1, colors: ['rgba(60, 60, 60, 0.35)', 'rgba(40, 30, 30, 0.3)'] },
    shadowSmoke: { shape: 'smoke', life: [0.6, 1.1], speed: [8, 22], size: [4, 8], grow: 12, gravity: -15, drag: 1, colors: ['rgba(90, 40, 140, 0.35)', 'rgba(30, 10, 50, 0.4)'] },
    shard: { shape: 'shard', life: [0.35, 0.7], speed: [80, 190], size: [3, 6], gravity: 120, drag: 2.5, colors: ['#bfe9ff', '#ffffff', '#9fe0ff'] },
    frost: { shape: 'smoke', life: [0.7, 1.3], speed: [6, 20], size: [6, 10], grow: 10, gravity: -6, drag: 1, colors: ['rgba(190, 230, 255, 0.28)', 'rgba(220, 245, 255, 0.22)'] },
    spark: { shape: 'line', life: [0.18, 0.4], speed: [120, 260], size: [4, 8], gravity: 0, drag: 4, colors: ['#fff3c4', '#ffffff', '#ffd23f'], glow: true },
    arcaneSpark: { shape: 'line', life: [0.18, 0.4], speed: [120, 260], size: [4, 8], gravity: 0, drag: 4, colors: ['#7ff5e4', '#e0b04a', '#fff3c4'], glow: true },
    voidSmoke: { shape: 'smoke', life: [0.6, 1.1], speed: [8, 22], size: [4, 8], grow: 12, gravity: -15, drag: 1, colors: ['rgba(42, 157, 154, 0.2)', 'rgba(18, 116, 119, 0.18)', 'rgba(224, 176, 74, 0.2)'] },
    lightning: { shape: 'line', life: [0.12, 0.25], speed: [150, 300], size: [6, 10], gravity: 0, drag: 5, colors: ['#e8f6ff', '#9fd8ff'], glow: true },
    stormSpark: { shape: 'line', life: [0.14, 0.3], speed: [110, 240], size: [5, 9], gravity: 0, drag: 5, colors: ['#fff6cf', '#fff0a8', '#c9a6ff'], glow: true }, // Sturmgipfel
    dust: { shape: 'smoke', life: [0.35, 0.6], speed: [6, 18], size: [2.5, 4.5], grow: 6, gravity: -4, drag: 2, colors: ['rgba(200, 190, 160, 0.3)'] },
    debris: { shape: 'square', life: [0.4, 0.8], speed: [60, 170], size: [2, 4.5], gravity: 160, drag: 2, colors: null },
    star: { shape: 'star', life: [0.6, 1.3], speed: [10, 50], size: [2.5, 4.5], gravity: 30, drag: 1, colors: ['#ffffff', '#fff3a0'], glow: true },
    rainbow: { shape: 'star', life: [0.6, 1.2], speed: [15, 60], size: [2.5, 4], gravity: 10, drag: 1.2, colors: 'rainbow', glow: true },
    rune: { shape: 'circle', life: [0.6, 1.1], speed: [6, 18], size: [1.5, 2.5], gravity: -30, drag: 1, colors: ['#ffd23f', '#ffe58a'], glow: true },
    thorn: { shape: 'shard', life: [0.3, 0.55], speed: [90, 190], size: [3, 5], gravity: 0, drag: 3, colors: ['#3a2c1e', '#6a5438', '#c8b080'] }, // Dornen (WB2 Frühlingssturm)
    petal: { shape: 'square', life: [1.0, 1.8], speed: [20, 70], size: [2.5, 4], gravity: 18, drag: 1.2, colors: ['#e8c8d0', '#f4dfe4', '#d8a8b8'], glow: false }, // Blütenregen (WB2 Phase 2)
    leaf: { shape: 'square', life: [0.5, 0.9], speed: [20, 60], size: [2, 3.5], gravity: 40, drag: 1.5, colors: ['#7bd36a', '#a6f36b'], glow: false },
    aura: { shape: 'circle', life: [0.6, 1], speed: [6, 16], size: [1.5, 3], gravity: -40, drag: 1, colors: null, glow: true },
    spawn: { shape: 'circle', life: [0.3, 0.6], speed: [40, 110], size: [2, 3.5], gravity: 0, drag: 3, colors: ['#9b59ff', '#c58bff', '#3a1f60'], glow: true },
    soul: { shape: 'circle', life: [0.5, 1.0], speed: [10, 40], size: [1.5, 3], gravity: -50, drag: 1.5, colors: ['#8f6bff', '#6fd3ff', '#5b2a9e'], glow: true },
    // Geistfüchsin (0.5): türkis-weißes Fuchsfeuer, nie rot/orange (Stilblatt 11.3)
    foxfire: { shape: 'circle', life: [0.4, 0.8], speed: [8, 26], size: [1.2, 2.4], gravity: -45, drag: 1.4, colors: ['#5fe3f0', '#dffbff', '#9fe9f5'], glow: true },
    holyLight: { shape: 'circle', life: [0.5, 0.9], speed: [10, 40], size: [1.5, 3], gravity: -40, drag: 1.2, colors: ['#ffffff', '#bfe4ff', '#fff6dc'], glow: true }, // Paladin (0.9): nur Weiß, Himmelblau, Warmweiß
    holySpark: { shape: 'line', life: [0.18, 0.38], speed: [110, 240], size: [4, 7], gravity: 0, drag: 4, colors: ['#ffffff', '#8fc8ff', '#fff6dc'], glow: true },
    spiritSpark: { shape: 'line', life: [0.18, 0.38], speed: [110, 240], size: [4, 7], gravity: 0, drag: 4, colors: ['#dffbff', '#5fe3f0', '#ffffff'], glow: true },
    dissolve: { shape: 'line', life: [0.25, 0.55], speed: [60, 170], size: [3, 7], gravity: -40, drag: 3.5, colors: null, glow: true }, // Gegner-Tod: Funken in Körper-/Akzentfarbe (artStyle.feel.deathSparks)
    // Magier-Feuer (0.7 F2, art-direction.md 18): gold-weiße Glut mit Türkis-Funken, nie Orange
    mageEmber: { shape: 'square', life: [0.4, 0.9], speed: [20, 70], size: [1.5, 3.2], gravity: -60, drag: 1.5, colors: ['#ffe58a', '#fffbe8', '#f2c14e', '#7ff5e4'], glow: true },
    goldEmber: { shape: 'square', life: [0.4, 0.9], speed: [20, 70], size: [1.5, 3.2], gravity: -60, drag: 1.5, colors: ['#ffe58a', '#fffbe8', '#f2c14e', '#b9b4a8'], glow: true }, // wie mageEmber, mit grauen Steinchen statt Türkis (0.7 F4)
    mimoStar: { shape: 'star', life: [0.6, 1.2], speed: [15, 60], size: [2.5, 4], gravity: 10, drag: 1.2, colors: ['#7ff5e4', '#ffffff', '#bffbf2'], glow: true }, // liegende MIMO-Beute (0.7 F2, türkis-weiß)
    mimoSplinter: { shape: 'shard', life: [0.6, 1.1], speed: [40, 120], size: [3, 5], gravity: 0, drag: 1.6, colors: ['#7ff5e4', '#bffbf2', '#ffffff', '#5fe3d6'], glow: true }, // MIMO-Drop: türkis-weiß (0.7 F2)
    iceShard: { shape: 'shard', life: [0.35, 0.65], speed: [140, 260], size: [3, 6], gravity: 0, drag: 3, colors: ['#e8f6ff', '#bfe9ff', '#ffffff'] }, // Eisnova: Splitter nach außen
    confetti: { shape: 'square', life: [0.8, 1.4], speed: [80, 200], size: [2.5, 4], gravity: 220, drag: 1.5, colors: ['#ffd23f', '#5ee08a', '#ff7ad9', '#7fe3ff', '#ff7a1a'] },
  };

  // Elemente: Farbe für Angriffe/Zauber + Partikel für Spuren und Einschläge
  const elements = {
    physical: { color: '#d8c39a', glow: '#fff3c4', trail: null, impact: 'spark' },
    nature: { color: '#7bd36a', glow: '#a6f36b', trail: 'leaf', impact: 'leaf' },
    fire: { color: '#ff7a1a', glow: '#ffb020', trail: 'ember', impact: 'ember', smoke: 'smoke' },
    ice: { color: '#9fe0ff', glow: '#e8f6ff', trail: 'frost', impact: 'shard' },
    lightning: { color: '#9fd8ff', glow: '#e8f6ff', trail: 'spark', impact: 'lightning' },
    storm: { color: '#fff0a8', glow: '#c9a6ff', trail: 'stormSpark', impact: 'stormSpark' },
    shadow: { color: '#9b59ff', glow: '#c58bff', trail: 'shadowSmoke', impact: 'shadowSmoke' },
    crystal: { color: '#7fe3ff', glow: '#ffffff', trail: 'spark', impact: 'shard' },
    arcane: { color: '#2fd6c4', glow: '#ffd27a', trail: null, impact: 'arcaneSpark' }, // Magier: Türkis und Gold
    void: { color: '#127477', glow: '#e0b04a', trail: 'voidSmoke', impact: 'voidSmoke' }, // Magier: Schattenkugel, Schwarzes Loch
    force: { color: '#7fe3ff', glow: '#c58bff', trail: null, impact: 'spark' }, // magische Kraft der anderen Klassen
    holy: { color: '#bfe4ff', glow: '#fff6dc', trail: 'holyLight', impact: 'holySpark' }, // Paladin (0.9): heiliges Licht
    spirit: { color: '#5fe3f0', glow: '#dffbff', trail: 'foxfire', impact: 'spiritSpark', mark: 'spirit' }, // Geistfüchsin: Fuchsfeuer, Geistbrand (türkis)
    poison: { color: '#7ddc3a', glow: '#b6ff3a', trail: null, impact: 'leaf' },
    rainbow: { color: 'rainbow', glow: '#ff7ad9', trail: 'rainbow', impact: 'rainbow' },
    // nur Aussehen (classElementLooks): Spielwerte, Talente (@element:fire, fireDamage) rechnen weiter mit 'fire'
    mageFire: { color: '#f2c14e', glow: '#fffbe8', trail: 'mageEmber', impact: 'mageEmber', smoke: 'smoke' },
    goldFire: { color: '#ffd968', glow: '#fffbe8', trail: 'goldEmber', impact: 'goldEmber', smoke: 'smoke' }, // übrige Klassen (0.7 F4): gold-weiß ohne Türkis
  };

  // Aussehen eines Elements je Klasse der Spielfigur (0.7 F2). Ändert nur Farbe und Partikel, nie das Element selbst.
  // Magier: Feuer gold-weiß mit Türkis-Funken (art-direction.md 18). Andere Klassen folgen in ihrer Etappe.
  const classElementLooks = {
    mage: { fire: 'mageFire' },
    ranger: { fire: 'goldFire' }, // 0.7 F4: Explosionspfeil und Feuerbögen
    necromancer: { fire: 'goldFire' }, // 0.7 F5
    beastmaster: { fire: 'goldFire' }, // 0.7 F6
    // Paladin (0.9 P2b): Treffer- und Schwungfunken aller Waffen-Elemente nur Weiß, Himmelblau, Warmweiß (kein Violett, kein Orange)
    paladin: { physical: 'holy', fire: 'holy', ice: 'holy', lightning: 'holy', storm: 'holy', shadow: 'holy', crystal: 'holy', arcane: 'holy', void: 'holy', force: 'holy', nature: 'holy', poison: 'holy', spirit: 'holy', rainbow: 'holy' },
  };
  // Farben der Magier-Zauber, die nicht über ein Element laufen (Geschosse, Explosionen, Vorschau)
  const mageFx = {
    fireball: { glow: 'rgba(255, 229, 138, 0.32)', core: '#ffe58a', center: '#fffbe8', trail: 'rgba(242, 193, 78, 0.38)', edge: 'rgba(58, 38, 6, 0.75)', sparks: '#7ff5e4' },
    explosion: '#f2c14e',     // Rand der Feuer-Explosion (Feuerball, Splitter)
    meteor: '#ffe58a',        // fallender Brocken (Kern), Rand edge
    edge: 'rgba(40, 26, 4, 0.8)',
    boltEdge: 'rgba(3, 25, 29, 0.85)', // dunkle Kontur des Zaubergeschosses (Klassen-outline)
    shard: '#e8f6ff', shardEdge: 'rgba(10, 30, 50, 0.7)', // Eisnova-Splitterkranz
    center: '#fffbe8',                   // heller Kern (Brocken, Flammenzungen)
    flash: { min: 0.25, fast: 0.15, range: 0.35 }, // Aufleuchten des Stabs: Stärke 0,25 … 1 je Angriffsabstand (s), volle Stärke ab 0,5 s
    // Einschläge des Magiers (0.7 nach F2): Feuer mit Flammenzungen und nur einem dünnen Ring, Zaubergeschoss als Funkenstern
    // (ein Ring + kurze Strahlen, kein Doppelring – der gehört der MIMO-Beute)
    impact: { ring: 1.5, fill: 0.14, flames: 9, flameLen: 0.32, flameCore: '#fffbe8', rays: 8, rayLen: 0.45 },
    preview: '#fff4c8',                // Einschlag-Vorschau eigener Zauber: heller Goldring (art-director F2, M1)
    shockwave: 'spell',                  // Druckwelle der Explosionen in der Zauberfarbe statt Weiß
    beamEdge: 'rgba(3, 25, 29, 0.35)',   // dunkle Kontur des Arkanen Strahls
    beamGlint: '#ffffff',                // wandernde Lichtpunkte im Strahl
    chainEdge: 'rgba(4, 20, 40, 0.45)',  // dunkle Kontur des Kettenblitzes
    zoneEdge: 'rgba(40, 26, 4, 0.35)',   // dunkle Außenlinie der Feuerfläche
    burn: ['rgba(242, 193, 78, 0.9)', 'rgba(255, 251, 232, 0.9)', 'rgba(127, 245, 228, 0.9)'], // Brennen auf Gegnern (Magier)
    orbEdge: 'rgba(3, 25, 29, 0.8)',     // dunkle Kontur der MIMO-Kugel (Draufsicht)
    glitter: ['#e8f6ff', '#ffffff'],    // weiches Eisglitzern: Schimmer, Kern
    rimLight: '#ffffff', rimMix: 0.45, helmRim: '#dfe9ee', // heller Rand an Kapuze/Hut/Helm (Mischfarbe)
  };

  // Element jeder Fähigkeit (Farbe/Partikel bei Flug und Einschlag)
  const abilityElements = {
    fireball: 'fire', chainLightning: 'lightning', iceNova: 'ice', meteor: 'fire', arcaneBeam: 'arcane',
    shadowOrb: 'void', fireRain: 'fire', blackHole: 'void',
    heavySlash: 'physical', doubleStrike: 'physical', whirlwind: 'physical', leapStrike: 'physical',
    shieldWall: 'force', berserk: 'fire', earthquake: 'physical', execute: 'shadow',
    multiShot: 'physical', explosiveArrow: 'fire', poisonArrow: 'poison', arrowRain: 'physical',
    piercingArrow: 'force', shadowRoll: 'shadow', preciseShot: 'crystal', frostArrow: 'ice',
    shadowCall: 'shadow', shadowStep: 'shadow', shadowScythe: 'shadow', rulersHand: 'force',
    soulSpear: 'shadow', shadowLegion: 'shadow', curseField: 'shadow', shadowMonarch: 'shadow',
    sicEm: 'physical', thornWhip: 'nature', spearThrow: 'physical', ferocity: 'physical',
    packCall: 'nature', warHorn: 'physical', snareNet: 'nature', wildBond: 'nature',
    warBanner: 'physical', huntMoon: 'force',
    foxTrail: 'spirit', tailWhip: 'spirit', foxRoar: 'spirit', spiritEmber: 'spirit', moonBan: 'spirit', spiritOrb: 'spirit', foxAwaken: 'spirit', willoRing: 'spirit', foxMirage: 'spirit', // Geistfüchsin (0.5)
    shieldBash: 'holy', consecration: 'holy', judgment: 'holy', vow: 'holy', sunCircle: 'holy', graceBeam: 'holy', skyVerdict: 'holy', // Paladin (0.9)
    phaseJump: 'arcane', winterStorm: 'ice', sacrifice: 'shadow', beastForm: 'nature', // durch Talente freigeschaltet
  };

  // Aussehen der Ausrüstung je Welt (Herkunft des Items) – Farben und Element
  const worldLooks = {
    none: { metal: '#8a96a3', cloth: null, leather: '#7a5a3a', glow: '#c9d1d9', element: 'physical', fx: null },
    forest: { metal: '#6f8f4a', cloth: '#3c6b35', leather: '#5a4a2a', glow: '#a6f36b', element: 'nature', fx: 'leaf' },
    volcano: { metal: '#5a2a1a', cloth: '#8a2a14', leather: '#4a1a10', glow: '#ff7a1a', element: 'fire', fx: 'ember' },
    ice: { metal: '#a8c8e8', cloth: '#5a7fa8', leather: '#7a95b0', glow: '#9fe0ff', element: 'ice', fx: 'frost' },
    shadow: { metal: '#2a2236', cloth: '#3a1f50', leather: '#241a30', glow: '#b98bff', element: 'shadow', fx: 'shadowSmoke' },
    crystal: { metal: '#5ec8ff', cloth: '#2a4a7a', leather: '#2a3a5a', glow: '#7fe3ff', element: 'crystal', fx: 'spark' },
    storm: { metal: '#66748f', cloth: '#303b5c', leather: '#33394f', glow: '#fff0a8', element: 'storm', fx: 'stormSpark' },
    mimo: { metal: '#2a1050', cloth: '#1a0a33', leather: '#1a0a33', glow: '#ff7ad9', element: 'rainbow', fx: 'rainbow' },
  };

  // Seltenheit: Zierfarbe, Schimmer, Partikel
  const rarityLooks = {
    normal: { trim: null, shimmer: 0, particles: null },
    epic: { trim: '#b072ff', shimmer: 0.35, particles: null },
    legendary: { trim: '#ffd23f', shimmer: 0.6, particles: 'rune' },
    mimo: { trim: 'rainbow', shimmer: 1, particles: 'rainbow' },
  };

  // Klänge (per Web Audio erzeugt). type: Oszillator; f: Frequenz Start → Ende; d: Dauer; noise: Rauschanteil.
  // Seit 0.7 U1 ersetzt eine Aufnahme (G.musicData.samples, Datei js/music/sfx.js) den erzeugten Klang; fehlt sie, spielt der erzeugte.
  // type 'none' = nur als Aufnahme vorhanden (fehlt sie, bleibt es still).
  const sounds = {
    attack_mage: { group: 'sfx', type: 'sine', f: [880, 330], d: 0.16, v: 0.25, noise: 0.15, minGap: 0.05 },
    attack_warrior: { group: 'sfx', type: 'noise', f: [1800, 400], d: 0.14, v: 0.3, minGap: 0.05 },
    attack_ranger: { group: 'sfx', type: 'triangle', f: [520, 360], d: 0.1, v: 0.25, minGap: 0.05 },
    attack_foxspirit: { group: 'sfx', type: 'sine', f: [1180, 760], d: 0.12, v: 0.18, noise: 0.08, minGap: 0.05 }, // Geistfunke: helles Glöckchen
    attack_necromancer: { group: 'sfx', type: 'none', v: 0, minGap: 0.05 },  // nur Aufnahme (0.7 U1)
    attack_beastmaster: { group: 'sfx', type: 'none', v: 0, minGap: 0.05 },  // nur Aufnahme (0.7 U1)
    attack_paladin: { group: 'sfx', type: 'noise', f: [1500, 350], d: 0.15, v: 0.28, minGap: 0.05 }, // Sonnenhammer (0.9 P2b: Aufnahme wie Krieger, tiefer)
    attack_paladin_flail: { group: 'sfx', type: 'noise', f: [1700, 500], d: 0.16, v: 0.26, minGap: 0.05 }, // Lichtflegel (Aufnahme wie Peitsche)
    attack_paladin_lance: { group: 'sfx', type: 'noise', f: [2200, 700], d: 0.1, v: 0.24, minGap: 0.05 }, // Flügellanze (Aufnahme wie Krieger, heller, kurz)
    wrath: { group: 'sfx', type: 'triangle', f: [520, 1040], d: 0.4, v: 0.22, minGap: 0.5 },            // Heiliger Zorn (vorläufig, Aufnahme wie Stufenaufstieg)
    faithReady: { group: 'sfx', notes: [988, 1319], d: 0.08, type: 'sine', v: 0.14, minGap: 1 },          // Glaube voll
    // Paladin (0.9 P4): eigene Klänge statt des Zorn-Klangs für alles; Lautstärke wie Kriegsbanner/Jagdmond (v 0,22) bzw. leiser
    wrathEnd: { group: 'sfx', type: 'triangle', f: [900, 380], d: 0.35, v: 0.16, minGap: 0.5 },               // Heiliger Zorn endet (Aufnahme wie Beginn, tiefer)
    vowCast: { group: 'sfx', notes: [523, 784, 1047], d: 0.1, type: 'triangle', v: 0.18, minGap: 1 },          // Gelübde: Schutzkuppel
    graceBeam: { group: 'sfx', type: 'sine', f: [660, 1320], d: 0.3, v: 0.16, noise: 0.05, minGap: 0.5 },     // Gnadenstrahl
    skyVerdict: { group: 'sfx', notes: [392, 587, 784, 1175], d: 0.18, type: 'sine', v: 0.22, minGap: 1 },    // Himmelsurteil (Ultimative)
    darkPath: { group: 'sfx', notes: [294, 220, 147], d: 0.2, type: 'triangle', v: 0.18, minGap: 1 },         // Weg ins Dunkle: Stufe steigt
    tailGrow: { group: 'sfx', type: 'triangle', f: [700, 1400], d: 0.22, v: 0.2, minGap: 0.1 },                    // neuer Schweif
    hit: { group: 'sfx', type: 'noise', f: [2500, 900], d: 0.05, v: 0.18, minGap: 0.035 },
    crit: { group: 'sfx', type: 'square', f: [660, 220], d: 0.09, v: 0.18, noise: 0.3, minGap: 0.05 },
    enemyDeath: { group: 'sfx', type: 'sine', f: [300, 80], d: 0.18, v: 0.25, noise: 0.2, minGap: 0.04 },
    playerHurt: { group: 'sfx', type: 'sawtooth', f: [180, 70], d: 0.16, v: 0.25, minGap: 0.12 },
    explosion: { group: 'sfx', type: 'noise', f: [600, 60], d: 0.35, v: 0.35, minGap: 0.08 },
    coin: { group: 'sfx', notes: [1320, 1760], d: 0.06, type: 'square', v: 0.12, minGap: 0.05 },
    pickup: { group: 'sfx', notes: [880, 1175], d: 0.06, type: 'sine', v: 0.15, minGap: 0.05 },
    drop_normal: { group: 'sfx', type: 'none', v: 0, minGap: 0.12 },         // nur Aufnahme (0.7 U1): leiser heller Ping
    drop_epic: { group: 'sfx', notes: [660, 990], d: 0.09, type: 'triangle', v: 0.2, minGap: 0.1 },
    drop_legendary: { group: 'sfx', notes: [523, 659, 784, 1047], d: 0.1, type: 'triangle', v: 0.25, minGap: 0.2 },
    drop_mimo: { group: 'sfx', notes: [784, 988, 1175, 1568, 1976, 2349], d: 0.09, type: 'sine', v: 0.28, minGap: 0.3 },
    levelUp: { group: 'sfx', notes: [523, 659, 784, 1047, 1319], d: 0.1, type: 'triangle', v: 0.3, minGap: 0.3 },
    quest: { group: 'ui', notes: [784, 988, 1319], d: 0.12, type: 'triangle', v: 0.25, minGap: 0.3 },
    chestShake: { group: 'ui', type: 'noise', f: [900, 500], d: 0.05, v: 0.15, minGap: 0.08 },
    chestOpen: { group: 'ui', notes: [392, 523, 784], d: 0.11, type: 'sawtooth', v: 0.2, noise: 0.2, minGap: 0.3 },
    victory: { group: 'sfx', type: 'none', v: 0, minGap: 3 },                 // Boss besiegt, nur Aufnahme (0.7 U1)
    defeat: { group: 'sfx', type: 'none', v: 0, minGap: 3 },                  // Niederlage, nur Aufnahme (0.7 U1)
    bossAppear: { group: 'sfx', type: 'sawtooth', f: [90, 40], d: 0.9, v: 0.35, noise: 0.3, minGap: 1 },
    deathKnell: { group: 'sfx', type: 'triangle', notes: [392, 277, 196], d: 0.26, v: 0.55, noise: 0.15, minGap: 2 }, // Todesangriff eines Turm-Bosses (0.6.1): drei fallende Glockentöne, anders als jede andere Warnung
    warHorn: { group: 'sfx', notes: [147, 196, 196], d: 0.28, type: 'sawtooth', v: 0.22, minGap: 1 },      // Kriegsbanner
    moonRise: { group: 'sfx', notes: [440, 659, 880, 1319], d: 0.16, type: 'sine', v: 0.22, minGap: 1 },   // Jagdmond
    windGust: { group: 'sfx', type: 'noise', f: [300, 1400], d: 1.1, v: 0.22, minGap: 1 },   // Windböe zieht auf
    thunder: { group: 'sfx', type: 'noise', f: [2600, 70], d: 0.45, v: 0.28, minGap: 0.12 }, // Blitzeinschlag
    dash: { group: 'sfx', type: 'noise', f: [1200, 3000], d: 0.15, v: 0.2, minGap: 0.1 },
    menuOpen: { group: 'ui', type: 'sine', f: [520, 780], d: 0.08, v: 0.15, minGap: 0.08 },
    menuClick: { group: 'ui', type: 'triangle', f: [700, 600], d: 0.04, v: 0.12, minGap: 0.03 },
    error: { group: 'ui', type: 'square', f: [220, 160], d: 0.12, v: 0.15, minGap: 0.15 },
    forgeFail: { group: 'ui', notes: [196, 147], d: 0.12, type: 'sine', v: 0.3, noise: 0.5, minGap: 0.2 }, // Verbessern misslungen (0.8 W4): dumpfer Schlag
    hammerStrike: { group: 'ui', notes: [1568, 2093, 2637], d: 0.07, type: 'triangle', v: 0.22, noise: 0.25, minGap: 0.2 }, // Hammer (0.8 W3): heller Schmiedeklang
  };

  // Effektqualität: Partikel-Limit und -Dichte, Wetter-Anteil
  const quality = {
    low: { name: 'Niedrig', particleLimit: 150, density: 0.35, weather: 0.4 },
    medium: { name: 'Mittel', particleLimit: 450, density: 0.7, weather: 0.75 },
    high: { name: 'Hoch', particleLimit: 1000, density: 1, weather: 1 },
  };

  const settingsDefaults = {
    masterVolume: 0.7,
    sfxVolume: 0.8,
    uiVolume: 0.6,
    ambientVolume: 0.3,     // ab 0.6: Raumklang im Turm (Grollen, Knistern …), Standard leise (fehlt in älteren Ständen → Standard)
    musicVolume: 0.6,       // ab 0.7: Musik (Titel, Welten, Turm, Shop, Bosse); fehlt in älteren Ständen → Standard
    quality: 'high',
    damageNumbers: true,
    screenShake: true,
    ultimatePortrait: true, // ab 0.4; fehlt in älteren Ständen → Standard
    hitStop: true,          // ab 0.5: Spielwelt hält bei schweren Treffern kurz an (fehlt in älteren Ständen → Standard)
    flashes: true,          // ab 0.6: kurzes Aufblitzen im Raum (Turm B4: Spulen, Leitbahnen ≤ 0,15 s); aus = ruhiges Leuchten (fehlt → Standard)
    crosshairColor: 'white', // ab 0.6: Zielkreuz-Farbe (Schlüssel aus crosshair.colors; fehlt/unbekannt → Standard)
    crosshairSize: 'normal', // ab 0.6: Zielkreuz-Größe (Schlüssel aus crosshair.sizes)
    hudScale: '100',        // ab 0.7: Größe der Kampfanzeige in Prozent (Werte aus hudLook.scales; fehlt/unbekannt → Standard, ohne Migration)
    hudMargin: '12',        // ab 0.7: Randabstand der Kampfanzeige in Bildpunkten (Werte aus hudLook.margins)
    questHud: 'on',         // ab 0.7: Quests im Kampf 'on' | 'small' (nur Schild) | 'off' (Werte aus hudLook.quests; fehlt/unbekannt → 'on')
    bindings: Object.freeze({}), // eigene Tasten-/Controller-Belegung, geprüft von js/core/controls.js
    aimAssist: true,        // Controller: leichte Zielhilfe
    deadzone: 0.2,          // Controller: Totzone der Sticks
    vibration: true,        // Controller: Vibration
    autoUpdate: true,       // ab 0.5.1, nur Desktop-Version: beim Start nach Updates suchen (fehlt in älteren Ständen → Standard)
    // ab 0.6, nur Desktop-Version (ohne Migration: fehlt → Standard). Drei Stufen „Aus / Nur Hinweis / Updates laden“:
    // autoUpdate aus = Aus; sonst entscheidet updateMode. Ein altes autoUpdate: true gilt als „Nur Hinweis“, bis die einmalige Frage
    // „Künftig Updates automatisch laden?“ beantwortet ist (updateAsked).
    updateMode: 'notice',   // 'notice' | 'download' (Prüfung in settings.set)
    updateAsked: false,
  };
  // Zielkreuz (seit 0.6, js/ui/crosshair.js): helle Farbe + dunkler Rand, keine Warnfarben (Rot/Orange gehören den Gegnern).
  // Reihenfolge der Farben = Anzeige in den Einstellungen. shape im Raster 32×32: Lücke um die Mitte, Armende, Strich, Rand, Punkt.
  const crosshair = {
    colors: { white: '#ffffff', yellow: '#ffe14a', cyan: '#4fe6ff', green: '#6cff7a', magenta: '#ff6cf2' },
    edge: '#0a0d14',
    sizes: { normal: 40, large: 56 }, // Bildpunkte des Zeigers (Browser erlauben bis 128; art-director: 32 war zu zierlich)
    shape: { gap: 3, arm: 13, line: 2, edge: 1.2, dot: 1.6 }, // bei 40 px: Strich 2,5 px, Rand 1,5 px, Punkt ≈ 4 px
    defaultColor: 'white',
    defaultSize: 'normal',
  };

  // Kampfanzeige (seit 0.7, js/ui/hud.js + G.hudFit): erlaubte Stufen, Reihenfolge = Anzeige in den Einstellungen.
  // Reicht der Platz nicht, verkleinert G.hudFit die Anzeige selbst (nie Überdeckung); Touch-Knöpfe oben rechts nie kleiner als 100 %.
  const hudLook = { scales: ['80', '90', '100', '115', '130'], margins: ['0', '12', '24', '40', '64'], quests: ['on', 'small', 'off'] };

  // Erlaubte Werte für updateMode (Reihenfolge = Anzeige der Stufen nach „Aus“)
  const updateModes = Object.freeze(['notice', 'download']);

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  G.effectData = deepFreeze({ particles, elements, classElementLooks, mageFx, abilityElements, worldLooks, rarityLooks, sounds, quality, settingsDefaults, updateModes, crosshair, hudLook });
})();
