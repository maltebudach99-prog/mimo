// Turm der 100 Prüfungen (0.6) – nur Werte, keine Logik (Logik: js/systems/tower.js).
// Weitere Blöcke folgen in T5 / T6.
//
// rules  Grundregeln des Turms (keine Texte)
//   floors / floorsPerZone / tiers   Ebenen gesamt, Ebenen je Bereich (letzte = Boss), Schwierigkeitsstufen I–III
//   attempts   Versuche: max und Aufladung (1 je Stunde, Verbrauch beim Start)
//   rest       Rast nach jedem Boss (Ebene 10, 20 … 90)
//   unlock     Turm öffnet nach dem ersten Sieg über den Boss (progression.bossKills)
//   floor      Sollzeit je Ebene in Sekunden (normal / Boss); pushes/pushesBoss Anteile der Gegner je Schub,
//              nextPushAt nächster Schub bei höchstens so vielen Lebenden, markAt Markierung der letzten Gegner,
//              overtime Überzeit (nach afterFactor·Sollzeit alle everySec Sekunden +step), transitionSec, maxAlive
//   run        Obergrenze je Verbrauchsgut im Lauf (Prüfung beim Laden)
// curve        Formel-Parameter der Ebenen-Kurve (docs/turm.md 6b): H(n)=base·e^(growth·(n−1)), D(n) ebenso, Boss, Budget, Elite
// difficulties Schwierigkeitsstufen I–III (Aufschläge auf Leben/Schaden, Siegel-Faktor, Gegenstandsstufe); Stufe k+1 wird mit dem ersten Sieg über
//              Ebene 100 in Stufe k freigeschaltet (TowerSystem.unlockedTiers, übersteht Prestige), gewählt im Turm-Menü
// zones        10 Bereiche (Namen als Getter über Schlüssel tower.zone.<id>.name); borrowed = geliehene Arena/Gegner/Bosse bis T3/T4
//              roster (seit T3 Teil 1, B1–B4): eigene Gegner [{ id, from }], from = erste Ebene im Bereich (1–10), die ihn zieht
//              mix { floors, id, weight }: in diesen Ebenen im Bereich Gewichtsfaktor auf diesen Gegner (Mischebenen)
//              bossSkip (seit T3 Teil 2): diese Gegner fehlen auf der Boss-Ebene des Bereichs (Signatur des Bosses frei, boss-designer)
//              seit T3 Teil 3 haben alle 10 Bereiche eigene Gegner (borrowed nur noch Arena-Ersatz, Eliten, Mini-Boss, Boss)
//              boss (seit T4): eigener Boss { id (Gegner), role (Rollenfaktor Leben), damage (Faktor Schaden), adds (optional: Begleiter-Budget statt budget.bossFactor) } – ersetzt borrowed.boss
//              elites (seit T4 A3): eigene Eliten [ids] – ersetzt borrowed.elites; mini (seit T4 A3): eigener Mini-Boss { id, room (Raum-Id aus
//              towerRooms, fester Raum der Mini-Boss-Ebene) } – ersetzt borrowed.miniboss
// rules.elite  E4 (T4 A3): höchstens perType lebende Eliten je Typ und max insgesamt – weitere warten in der Schlange (waves)
// loot (T5 Teil 1, docs/turm.md 6f): boss/miniboss = eigene Beutetabelle je Bereichsspanne (count Teile, rarityWeights in Prozent, wird im Turm-Menü
//              angezeigt und nicht durch Welt-/Begleiter-Boni verändert); seals = Quellen der Turmsiegel; firstClear = Seltenheit des Erstsieg-Teils
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const rules = {
    floors: 100,
    floorsPerZone: 10,
    tiers: 3,
    attempts: { max: 3, rechargeMs: 3600000 },
    rest: { everyFloors: 10 },
    elite: { perType: 1, max: 2 },
    unlock: { bossId: 'aeryx' },
    floor: {
      targetSec: 45, bossTargetSec: 100,
      pushes: [0.45, 0.35, 0.2], pushesBoss: [0.6, 0.4],
      nextPushAt: 6, markAt: 3,
      overtime: { afterFactor: 2, everySec: 15, step: 0.1 },
      transitionSec: 5, maxAlive: 40,
      // capFree (0.7.1): maxAlive gilt im Turm für alle lebenden Gegner, auch Teilungen und Beschwörungen (voll = keine).
      // Ausgenommen: Bosse, Mini-Bosse, Hindernisse (def.prop) und diese Boss-Mechanik-Teile (Arme Ferrumgor, Lichtstelen Solvarael).
      // Beide sind heute schon prop (boss-designer 26.12.2026) – die Liste sichert künftige Mechanik-Teile ohne prop ab.
      capFree: ['ferrumArm', 'lightStele'],
    },
    run: { maxConsumableStack: 99 },
  };

  // Kurve (docs/turm.md 6b): nur Formel-Parameter, ohne Obergrenze bei n = 100.
  const curve = {
    anchor: { world: 'storm', wave: 13 },
    hp: { base: 17.3, growth: 0.02698 },
    damage: { base: 9.2, growth: 0.01227 },
    boss: { hpBase: 2000, hpPerZone: 194, damageDivisor: 1.25 },
    miniboss: { hpFactor: 0.6, damageDivisor: 1.25 },
    budget: { base: 50, linear: 0.7, quadratic: 0.002, bossFactor: 0.3, miniBossFactor: 0.6 },
    elite: { start: 0.05, end: 0.20 },
    itemLevel: { base: 30, perFloor: 1 },
  };

  // Fußvolk (0.6.1, Nutzer 23.12.2026; Zahlen balance-analyst): zusätzliche Nahkämpfer neben dem Budget, damit Ebenen voller wirken.
  // Ziel je Ebene n = base + perFloor·(n − 1) Gegner insgesamt; Fußvolk füllt nur die Differenz zu den gezogenen Gegnern auf.
  // Boss-Ebenen nie, Mini-Boss-Ebenen × miniFactor. Fußvolk: keine Belohnung (EP, Glüglü, Siegel, Beute, Materialien, Quests),
  // keine Kill-Effekte (Talente, Unikate, Seelen, Geistenergie) und kein Lebensraub aus Treffern; nie entfesselt. plain = ohne Fähigkeiten
  // (nur Nahangriff). Erscheint nie näher als minDist px am Spieler; je Spawn-Takt höchstens group (erster Schub: firstGroup).
  // zones: Bereich → { id (vorhandener Nahkämpfer), hp (Leben-Faktor) }; hpScale/damage gelten für alle Bereiche (Messung 24.12.2026:
  // mit vollem Schaden verloren schwache Figuren schon in Bereich 1 – Fußvolk soll fallen wie Gras, nicht töten)
  // fromPush (je Bereich, Standard 0): Fußvolk erst ab diesem Schub (0 = erster); die Menge verteilt sich auf die übrigen Schübe, die
  // Gesamtzahl der Ebene bleibt gleich (höchstens bis zum letzten Schub). Bereich 1: erst im letzten Schub (Nutzer 24.12.2026; Bot: schwache
  // Figuren fielen sonst früh, weil Fußvolk die Geschosse vor den Fernkämpfern abfängt – „ab dem zweiten Schub“ reichte nicht).
  // firstGroup gilt nur für Fußvolk im ersten Schub, greift also in Bereichen mit fromPush ≥ 1 nicht (dort kommt es mit group je Takt).
  const fodder = {
    base: 38, perFloor: 0.6, miniFactor: 0.6, minDist: 420, group: 3, firstGroup: 8, plain: true, hpScale: 0.6, damage: 0.5,
    zones: {
      glut: { id: 'spiderling', hp: 1.0, fromPush: 2 }, flut: { id: 'surfSpirit', hp: 0.8 }, wurzel: { id: 'burrowWorm', hp: 0.7 },
      donner: { id: 'sparkChain', hp: 1.0 }, nacht: { id: 'mistStalker', hp: 0.3 }, frost: { id: 'frostWolf', hp: 0.8 },
      sporen: { id: 'swampViper', hp: 0.7 }, sonne: { id: 'seraphOrb', hp: 0.7 }, zahnrad: { id: 'mineDrone', hp: 0.9 },
      risse: { id: 'shardling', hp: 1.0 }, // Splitterling: teilt sich nicht (Dimensionssplitter als Fußvolk hätte Bereich 10 verdoppelt)
    },
  };

  // Schwierigkeitsstufen (turm.md 6b): fester Aufschlag auf H(n)/D(n) und Boss-Leben; Stufe II nach Ebene 100 in I, III nach Ebene 100 in II.
  // push (0.7.1 T-P1, Beschluss Nutzer 26.12.2026) – Schübe je Stufe:
  //   lateFrom/nextPushAt  Stufe I: ab dieser Ebene kommt der nächste Schub schon bei so vielen Lebenden (davor rules.floor.nextPushAt)
  //   all                  Stufe II/III: ein einziger Schub mit allen Gegnern (und allem Fußvolk), höchstens rules.floor.maxAlive gleichzeitig
  //   refill               Nachrücken bei all: every s Takt, group Gegner je Takt, nie näher als minDist an der Figur
  //                        (nach maxMiss Takten ohne Platz doch an der weitesten Stelle – die Ebene endet immer)
  const fullRefill = { every: 0.1, group: 4, minDist: 420, maxMiss: 30 };
  const difficulties = [
    { id: 1, get name() { return G.t('tower.tierName1'); }, short: 'I', hp: 1, damage: 1, seals: 1, ilvl: 0, push: { lateFrom: 11, nextPushAt: 12 } },
    { id: 2, get name() { return G.t('tower.tierName2'); }, short: 'II', hp: 9.5, damage: 3.3, seals: 1.5, ilvl: 30, push: { all: true, refill: fullRefill } },
    { id: 3, get name() { return G.t('tower.tierName3'); }, short: 'III', hp: 130, damage: 9.8, seals: 3, ilvl: 90, push: { all: true, refill: fullRefill } },
  ];

  // Bereiche (Namen: Schlüssel tower.zone.<id>.name). borrowed = geliehene Arena/Gegner, bis eigene Räume und Gegner
  // in T3/T4 entstehen.
  const zones = [
    { id: 'glut', get name() { return G.t('tower.zone.glut.name'); }, rune: '♨', color: '#7d6a5a', // Halle der Glut – geliehen bis T3/T4
      roster: [{ id: 'fireSpider', from: 1 }, { id: 'flameWisp', from: 2 }, { id: 'magmaSnail', from: 4 }, { id: 'lavaGolem', from: 6 }],
      mix: { floors: [8, 9], id: 'lavaGolem', weight: 3 },
      elites: ['brandHueter'], mini: { id: 'skorvash', room: 'saeulenhalle' }, // eigene Elite + Mini-Boss seit T4 A3 (Säulen zum Rammen)
      boss: { id: 'pyrkarun', role: 6.0, damage: 1.3 }, // Nutzer 22.12.2026 (Bot-Messung T4 A1) // eigener Boss seit T4 A1 (Pyrkarun, der Aschedrache; Ziel-Leben Ebene 10 = 44.108)
      borrowed: { until: 'T3/T4', arena: 'volcano', // Gegner eigen seit T3 Teil 1
        elites: ['deathKnight'], miniboss: 'orcWarlord', boss: 'demonDragon', bossRole: 0.85, bossDamage: 0.9 } },
    { id: 'flut', get name() { return G.t('tower.zone.flut.name'); }, rune: '≈', color: '#4fa8a0', // Flutsaal – geliehen bis T3/T4
      roster: [{ id: 'surfSpirit', from: 1 }, { id: 'siren', from: 2 }, { id: 'jellyShield', from: 4 }, { id: 'deepStrangler', from: 6 }],
      mix: { floors: [8, 9], id: 'siren', weight: 3 },
      elites: ['muschelBrecher'], mini: { id: 'kelvorn', room: 'mittelsaeule' }, // eigene Elite + Mini-Boss seit T4 B2 (Säule in der Mitte: Schnapper endet dort)
      boss: { id: 'merduun', role: 4.0, damage: 1.6 }, // eigener Boss seit T4 B1 (Merduun, die Gezeitengorgone); Bot C: Median 72 s, 18/18
      borrowed: { until: 'T3/T4', arena: 'crystal', // Gegner eigen seit T3 Teil 1
        elites: [], miniboss: 'spiderQueen', boss: 'crystalWarden', bossRole: 0.9, bossDamage: 0.95 } },
    { id: 'wurzel', get name() { return G.t('tower.zone.wurzel.name'); }, rune: '⌘', color: '#4f6b3a', // Wurzelgewölbe – geliehen bis T3/T4
      roster: [{ id: 'burrowWorm', from: 1 }, { id: 'rootGrabber', from: 2 }, { id: 'stoneSlinger', from: 4 }, { id: 'earthWarden', from: 6 }],
      mix: { floors: [8, 9], id: 'rootGrabber', weight: 3 },
      elites: ['steinHirte'], mini: { id: 'ylvara', room: 'geroellhalde' }, // eigene Elite + Mini-Boss seit T4 A3
      boss: { id: 'torgrund', role: 2.4, damage: 1.15 }, // eigener Boss seit T4 A2 (Torgrund, der Erdtitan); Panzer ×0,3 → niedrige Rolle; Bot C: Median 82 s, 17/18
      borrowed: { until: 'T3/T4', arena: 'forest', // Gegner eigen seit T3 Teil 1
        elites: ['deathKnight'], miniboss: 'giantTroll', boss: 'forestSpirit', bossRole: 0.95, bossDamage: 1.0 } },
    { id: 'donner', get name() { return G.t('tower.zone.donner.name'); }, rune: 'ϟ', color: '#3e4a8c', // Donnersaal – geliehen bis T3/T4
      roster: [{ id: 'sparkChain', from: 1 }, { id: 'chainMage', from: 2 }, { id: 'thunderBull', from: 4 }, { id: 'cloudRider', from: 6 }],
      mix: { floors: [8, 9], id: 'thunderBull', weight: 3 },
      bossSkip: ['chainMage'], // Kettenblitz-Zonen bleiben Voltharrs Stromwand (Boss Hauptgefahr, T4 A2)
      elites: ['polWaechter'], mini: { id: 'vrenn', room: 'spulenquadrat' }, // eigene Elite (statt Gewitterwolke) + Mini-Boss seit T4 A3 (Spulen stoppen den Aal-Sturm)
      boss: { id: 'voltharr', role: 3.0, damage: 1.8, adds: 0.15 }, // eigener Boss seit T4 A2 (Voltharr, der Donnergott); Boss Hauptgefahr: Schaden 1,8, halbe Begleiter, ohne chainMage
      borrowed: { until: 'T3/T4', arena: 'storm', // Gegner eigen seit T3 Teil 1
        elites: ['thunderCloud'], miniboss: 'cycloneWarden', boss: 'aeryx', bossRole: 1.0, bossDamage: 1.0 } },
    { id: 'nacht', get name() { return G.t('tower.zone.nacht.name'); }, rune: '☾', color: '#8fa0c8', // Nachtgewölbe – geliehen bis T3/T4
      roster: [{ id: 'mistStalker', from: 1 }, { id: 'portalMage', from: 2 }, { id: 'nightWhisper', from: 4 }, { id: 'veilWarden', from: 6 }],
      mix: { floors: [8, 9], id: 'veilWarden', weight: 3 },
      bossSkip: ['nightWhisper'], // Sicht-Einschränkung nicht stapeln: Umbrakhal (T4) hat die Dunkelheit
      elites: ['sargSchlepper'], mini: { id: 'nyxara', room: 'thronvorsaal' }, // eigene Elite + Mini-Boss seit T4 C3 (Sturzflug an der Säule → Grabstaub)
      boss: { id: 'umbrakhal', role: 1.6, damage: 2.0, adds: 0.1 }, // eigener Boss seit T4 C1 (Umbrakhal, der Nachthetzer – Echo-Jagd)
      borrowed: { until: 'T3/T4', arena: 'shadow', // Gegner eigen seit T3 Teil 2
        elites: ['shadowAssassin', 'voidPriest'], miniboss: 'orcWarlord', boss: 'boneKing', bossRole: 1.0, bossDamage: 1.05 } },
    { id: 'frost', get name() { return G.t('tower.zone.frost.name'); }, rune: '❄', color: '#cfe6f5', // Frosthalle – geliehen bis T3/T4
      roster: [{ id: 'frostWolf', from: 1 }, { id: 'iceWitch', from: 2 }, { id: 'crystalMother', from: 4 }, { id: 'frostGolem', from: 6 }],
      mix: { floors: [8, 9], id: 'frostWolf', weight: 2 },
      bossSkip: ['frostGolem', 'crystalMother', 'iceWitch'], // Eis als Gefängnis bleibt Isvaldras Signatur; Fernschützen (Kristallmutter, Eishexe) nicht neben dem Boss (T4 B1: Boss Hauptgefahr)
      elites: ['splitterJaeger'], mini: { id: 'kaldrum', room: 'saeulenhalle' }, // eigene Elite + Mini-Boss seit T4 B2 (Stoßzahnsturm an der Säule → Zapfen)
      boss: { id: 'isvaldra', role: 1.6, damage: 2.0, adds: 0.1 }, // eigener Boss seit T4 B1 (Isvaldra, die Reifwitwe); Bot C: Median 95,5 s, 18/18 (Ausreißer bis 291 s)
      borrowed: { until: 'T3/T4', arena: 'ice', // Gegner eigen seit T3 Teil 2
        elites: [], miniboss: 'giantTroll', boss: 'frostGiant', bossRole: 1.05, bossDamage: 1.1 } },
    { id: 'sporen', get name() { return G.t('tower.zone.sporen.name'); }, rune: '✿', color: '#3d5a1e', // Sporenkeller – geliehen bis T3/T4
      roster: [{ id: 'swampViper', from: 1 }, { id: 'webSpinner', from: 2 }, { id: 'sporeShroom', from: 4 }, { id: 'plagueBlob', from: 6 }],
      mix: { floors: [8, 9], id: 'plagueBlob', weight: 3 },
      bossSkip: ['sporeShroom', 'webSpinner'], // reifende Pilze bleiben Morbargs Signatur; Netzkriecher (Fernschütze, Netz entwertet Fluchtwege) nicht neben dem Boss (T4 B2b)
      elites: ['mahlsteinTraeger'], mini: { id: 'gresmol', room: 'faessergewoelbe' }, // eigene Elite + Mini-Boss seit T4 B2 (Fässer → höchstens 3 Lachen)
      boss: { id: 'morbarg', role: 1.15, damage: 2.0, adds: 0.1 }, // eigener Boss seit T4 B2b (Morbarg, der Schimmelfürst – Pilzgarten); Bot C 23.12.2026: mit role 1.6 16/18, Median 144 s (zu lang) → 1.15
      borrowed: { until: 'T3/T4', arena: 'forest', // Gegner eigen seit T3 Teil 2
        elites: ['voidPriest'], miniboss: 'spiderQueen', boss: 'boneKing', bossRole: 1.05, bossDamage: 1.15 } },
    { id: 'sonne', get name() { return G.t('tower.zone.sonne.name'); }, rune: '☀', color: '#a89f86', // Sonnenempore – geliehen bis T3/T4
      roster: [{ id: 'seraphOrb', from: 1 }, { id: 'skyLancer', from: 2 }, { id: 'fallenAngel', from: 4 }, { id: 'lightWarden', from: 6 }],
      mix: { floors: [8, 9], id: 'lightWarden', weight: 3 },
      bossSkip: ['fallenAngel', 'skyLancer'], // Drehstrahl bleibt Solvaraels Lichtbalken (boss-designer); Speerspringer (Fernangriffe) nicht neben dem Boss (T4 C2)
      elites: ['glockenTraeger'], mini: { id: 'aurivar', room: 'rundtempel' }, // eigene Elite + Mini-Boss seit T4 C3 (Ansturm am Altar → Marmorsplitter)
      boss: { id: 'solvarael', role: 0.6, damage: 2.0, adds: 0.1 }, // eigener Boss seit T4 C2 (Solvarael, der gefallene Erzengel – Gnadenkegel, Kokon)
      borrowed: { until: 'T3/T4', arena: 'crystal', // Gegner eigen seit T3 Teil 3
        elites: ['deathKnightTower'], miniboss: 'stormSmith', boss: 'crystalWarden', bossRole: 1.1, bossDamage: 1.15 } },
    { id: 'zahnrad', get name() { return G.t('tower.zone.zahnrad.name'); }, rune: '⚙', color: '#8a7a3e', // Zahnradsaal – geliehen bis T3/T4
      roster: [{ id: 'mineDrone', from: 1 }, { id: 'battleBot', from: 2 }, { id: 'gunTurret', from: 4 }, { id: 'sawWarden', from: 6 }],
      mix: { floors: [8, 9], id: 'sawWarden', weight: 3 },
      bossSkip: ['gunTurret', 'battleBot'], // Geschütze gehören Ferrumgor (boss-designer); Salvenbot (Fernschütze) nicht neben dem Boss (T4 D1)
      elites: ['kesselHeizer'], mini: { id: 'tickwerk', room: 'zahnradring' }, // eigene Elite + Mini-Boss seit T4 D2 (Aufziehsturm am Zahnradblock → Splitter)
      boss: { id: 'ferrumgor', role: 0.6, damage: 1.5, adds: 0.1 }, // eigener Boss seit T4 D1 (Ferrumgor, der Maschinenkoloss – Raumumbau)
      borrowed: { until: 'T3/T4', arena: 'storm', // Gegner eigen seit T3 Teil 3
        elites: ['thunderCloud', 'deathKnightTower'], miniboss: 'stormSmith', boss: 'demonDragon', bossRole: 1.1, bossDamage: 1.2 } },
    { id: 'risse', get name() { return G.t('tower.zone.risse.name'); }, rune: '✧', color: '#e6d8ff', // Saal der Risse – geliehen bis T3/T4
      roster: [{ id: 'dimShard', from: 1 }, { id: 'changeling', from: 2 }, { id: 'riftWalker', from: 4 }, { id: 'corrupted', from: 6 }],
      mix: { floors: [8, 9], id: 'corrupted', weight: 3 },
      bossSkip: ['changeling', 'riftWalker', 'corrupted'], // Element-Wechsel und Platztausch bleiben Vorgrath (boss-designer); Wirrseher zu stark neben dem Boss (T4 E1), dafür nur Scherbenkerne
      boss: { id: 'vorgrath', role: 0.55, damage: 1.3, adds: 0.1 }, // eigener Boss seit T4 E1 (Vorgrath, der Chaosfürst – vier Phasen); Bot C 23.12.2026: 18/18, Median 131 s
      elites: ['schollenWaechter'], mini: { id: 'ysgrul', room: 'mittelRiss' }, // eigene Elite + Mini-Boss seit T4 D2 (Gleitstoß am Felssplitter → Rissfunken)
      // Bröckelnde Kanten (T4 A4, turm.md 6e): Randstücke des Raums (towerRooms room.crumble) brechen nach Zeitplan weg und werden Abgrund.
      // steps[Ebene im Bereich 1–9] (Ebene 100 = Vorgrath, eigener Zerfall in T4 E – gleiches Format): n Stücke, warn s Warnung (nie < 2,4),
      // together gleichzeitig (≥ apart px auseinander), loss Lebensanteil beim Auswurf (nie tödlich, ein Wert), start s nach Ebenenbeginn,
      // every s zwischen zwei Brüchen. Zeiten nach Bot-Messung T4 A4 (Ebenen dauern im Median nur 11–22 s, Profil E): 91 → 1, 99 → ≥ 4 von 6.
      crumble: {
        apart: 400,
        steps: [null,
          { n: 1, warn: 3.0, together: 1, loss: 0.04, start: 7, every: 0 },
          { n: 2, warn: 2.9, together: 1, loss: 0.044, start: 7, every: 8 },
          { n: 2, warn: 2.85, together: 1, loss: 0.048, start: 7, every: 7 },
          { n: 3, warn: 2.75, together: 1, loss: 0.051, start: 6, every: 7 },
          { n: 3, warn: 2.7, together: 1, loss: 0.055, start: 6, every: 7 },
          { n: 4, warn: 2.65, together: 1, loss: 0.059, start: 6, every: 5.5 },
          { n: 4, warn: 2.55, together: 2, loss: 0.063, start: 6, every: 6 },
          { n: 5, warn: 2.5, together: 2, loss: 0.066, start: 6, every: 6 },
          { n: 6, warn: 2.4, together: 2, loss: 0.07, start: 5, every: 6 },
        ],
      },
      borrowed: { until: 'T3/T4', arena: 'mimo', // Gegner eigen seit T3 Teil 3
        elites: ['shadowAssassin', 'voidPriest'], miniboss: 'cycloneWarden', boss: 'mimoGuardian', bossRole: 1.15, bossDamage: 1.3 } },
  ];

  // Beute und Turmsiegel (T5 Teil 1). zones = [erster, letzter Bereich]
  const loot = {
    boss: [
      { zones: [1, 3], count: 3, rarityWeights: { normal: 0, epic: 82, legendary: 18, mimo: 0 } },
      { zones: [4, 6], count: 3, rarityWeights: { normal: 0, epic: 74, legendary: 24, mimo: 2 } },
      { zones: [7, 9], count: 3, rarityWeights: { normal: 0, epic: 68, legendary: 29, mimo: 3 } },
      { zones: [10, 10], count: 3, rarityWeights: { normal: 0, epic: 60, legendary: 35, mimo: 5 } },
    ],
    miniboss: [
      { zones: [1, 3], count: 2, rarityWeights: { normal: 16, epic: 74, legendary: 10, mimo: 0 } },
      { zones: [4, 10], count: 2, rarityWeights: { normal: 15, epic: 74, legendary: 10, mimo: 1 } },
    ],
    firstClear: { rarity: 'legendary', last: 'mimo' }, // einmal je Bereich und Spielstand; letzter Bereich = last
    // Siegel: Ebene base + perFloor·n; Gegner/Elite/Mini-Boss je Stück; Boss base + perZone·b; Erst-Abschluss perZone·b; neue Bestleistung je Ebene
    seals: { floor: { base: 4, perFloor: 0.16 }, kill: { normal: 0.1, elite: 1, miniboss: 10 }, boss: { base: 50, perZone: 20 }, firstClear: { perZone: 100 }, best: 5 },
  };

  // Bereichs-Ausrüstung (T5 Teil 2, docs/turm.md 6f; Nutzer 23.12.2026: jede Klasse bekommt ihre eigene Waffe). Je Bereich:
  //   weapon   Klasse → Grundgegenstand (items.js bases, Waffe der Klasse); Name aus Text item.tower.<Bereich>.<Klasse>
  //   armor    ein Rüstungsteil (beliebiger Platz außer Waffe) für alle Klassen; Name aus Text item.tower.<Bereich>.armor
  //   names    Anzeigenamen je Klasse + armor (Getter mit festen Text-Schlüsseln, i18n-Test)
  //   unique   Bereichs-Unikat (items.js uniques, Legendär; Bereich 10 MIMO „Chaoskrone“) = Erstsieg-Teil
  // Werte wie normale Teile derselben Seltenheit (Hauptwert des Grundgegenstands, ilvl der Ebene) – keine neuen Obergrenzen.
  // share = Anteil der Boss-Teile (Episch/Legendär), die Bereichs-Ausrüstung werden; weapon = davon Waffe (sonst Rüstungsteil).
  // Bereichs-IDs = zones[].id (gespeichert im Item-Feld tower, nie ohne Migration umbenennen).
  const gear = {
    share: 0.5, weapon: 0.5,
    zones: {
      glut: { weapon: { warrior: 'sword', ranger: 'bow', mage: 'staff', necromancer: 'shadowBlade', beastmaster: 'whip', foxspirit: 'spiritFan', paladin: 'sunhammer' }, armor: 'plate', unique: 'basaltWing',
        names: { get warrior() { return G.t('item.tower.glut.warrior'); }, get ranger() { return G.t('item.tower.glut.ranger'); }, get mage() { return G.t('item.tower.glut.mage'); }, get necromancer() { return G.t('item.tower.glut.necromancer'); }, get beastmaster() { return G.t('item.tower.glut.beastmaster'); }, get foxspirit() { return G.t('item.tower.glut.foxspirit'); }, get paladin() { return G.t('item.tower.glut.paladin'); }, get armor() { return G.t('item.tower.glut.armor'); } } },
      flut: { weapon: { warrior: 'axe', ranger: 'longbow', mage: 'wand', necromancer: 'skull', beastmaster: 'spear', foxspirit: 'bellStaff', paladin: 'lightflail' }, armor: 'robe', unique: 'tideScale',
        names: { get warrior() { return G.t('item.tower.flut.warrior'); }, get ranger() { return G.t('item.tower.flut.ranger'); }, get mage() { return G.t('item.tower.flut.mage'); }, get necromancer() { return G.t('item.tower.flut.necromancer'); }, get beastmaster() { return G.t('item.tower.flut.beastmaster'); }, get foxspirit() { return G.t('item.tower.flut.foxspirit'); }, get paladin() { return G.t('item.tower.flut.paladin'); }, get armor() { return G.t('item.tower.flut.armor'); } } },
      wurzel: { weapon: { warrior: 'mace', ranger: 'crossbow', mage: 'tome', necromancer: 'boneStaff', beastmaster: 'horn', foxspirit: 'foxMask', paladin: 'winglance' }, armor: 'plate', unique: 'stoneHeart',
        names: { get warrior() { return G.t('item.tower.wurzel.warrior'); }, get ranger() { return G.t('item.tower.wurzel.ranger'); }, get mage() { return G.t('item.tower.wurzel.mage'); }, get necromancer() { return G.t('item.tower.wurzel.necromancer'); }, get beastmaster() { return G.t('item.tower.wurzel.beastmaster'); }, get foxspirit() { return G.t('item.tower.wurzel.foxspirit'); }, get paladin() { return G.t('item.tower.wurzel.paladin'); }, get armor() { return G.t('item.tower.wurzel.armor'); } } },
      donner: { weapon: { warrior: 'greatsword', ranger: 'bow', mage: 'orb', necromancer: 'shadowBlade', beastmaster: 'whip', foxspirit: 'spiritFan', paladin: 'sunhammer' }, armor: 'ring', unique: 'thunderHammer',
        names: { get warrior() { return G.t('item.tower.donner.warrior'); }, get ranger() { return G.t('item.tower.donner.ranger'); }, get mage() { return G.t('item.tower.donner.mage'); }, get necromancer() { return G.t('item.tower.donner.necromancer'); }, get beastmaster() { return G.t('item.tower.donner.beastmaster'); }, get foxspirit() { return G.t('item.tower.donner.foxspirit'); }, get paladin() { return G.t('item.tower.donner.paladin'); }, get armor() { return G.t('item.tower.donner.armor'); } } },
      nacht: { weapon: { warrior: 'sword', ranger: 'longbow', mage: 'staff', necromancer: 'skull', beastmaster: 'spear', foxspirit: 'bellStaff', paladin: 'lightflail' }, armor: 'leather', unique: 'nightFang',
        names: { get warrior() { return G.t('item.tower.nacht.warrior'); }, get ranger() { return G.t('item.tower.nacht.ranger'); }, get mage() { return G.t('item.tower.nacht.mage'); }, get necromancer() { return G.t('item.tower.nacht.necromancer'); }, get beastmaster() { return G.t('item.tower.nacht.beastmaster'); }, get foxspirit() { return G.t('item.tower.nacht.foxspirit'); }, get paladin() { return G.t('item.tower.nacht.paladin'); }, get armor() { return G.t('item.tower.nacht.armor'); } } },
      frost: { weapon: { warrior: 'axe', ranger: 'crossbow', mage: 'wand', necromancer: 'boneStaff', beastmaster: 'horn', foxspirit: 'foxMask', paladin: 'winglance' }, armor: 'plate', unique: 'rimeCrown',
        names: { get warrior() { return G.t('item.tower.frost.warrior'); }, get ranger() { return G.t('item.tower.frost.ranger'); }, get mage() { return G.t('item.tower.frost.mage'); }, get necromancer() { return G.t('item.tower.frost.necromancer'); }, get beastmaster() { return G.t('item.tower.frost.beastmaster'); }, get foxspirit() { return G.t('item.tower.frost.foxspirit'); }, get paladin() { return G.t('item.tower.frost.paladin'); }, get armor() { return G.t('item.tower.frost.armor'); } } },
      sporen: { weapon: { warrior: 'mace', ranger: 'bow', mage: 'tome', necromancer: 'shadowBlade', beastmaster: 'whip', foxspirit: 'spiritFan', paladin: 'sunhammer' }, armor: 'robe', unique: 'moldCap',
        names: { get warrior() { return G.t('item.tower.sporen.warrior'); }, get ranger() { return G.t('item.tower.sporen.ranger'); }, get mage() { return G.t('item.tower.sporen.mage'); }, get necromancer() { return G.t('item.tower.sporen.necromancer'); }, get beastmaster() { return G.t('item.tower.sporen.beastmaster'); }, get foxspirit() { return G.t('item.tower.sporen.foxspirit'); }, get paladin() { return G.t('item.tower.sporen.paladin'); }, get armor() { return G.t('item.tower.sporen.armor'); } } },
      sonne: { weapon: { warrior: 'greatsword', ranger: 'longbow', mage: 'orb', necromancer: 'skull', beastmaster: 'spear', foxspirit: 'bellStaff', paladin: 'lightflail' }, armor: 'plate', unique: 'seraphFeather',
        names: { get warrior() { return G.t('item.tower.sonne.warrior'); }, get ranger() { return G.t('item.tower.sonne.ranger'); }, get mage() { return G.t('item.tower.sonne.mage'); }, get necromancer() { return G.t('item.tower.sonne.necromancer'); }, get beastmaster() { return G.t('item.tower.sonne.beastmaster'); }, get foxspirit() { return G.t('item.tower.sonne.foxspirit'); }, get paladin() { return G.t('item.tower.sonne.paladin'); }, get armor() { return G.t('item.tower.sonne.armor'); } } },
      zahnrad: { weapon: { warrior: 'mace', ranger: 'crossbow', mage: 'staff', necromancer: 'boneStaff', beastmaster: 'horn', foxspirit: 'foxMask', paladin: 'winglance' }, armor: 'leather', unique: 'gearHeart',
        names: { get warrior() { return G.t('item.tower.zahnrad.warrior'); }, get ranger() { return G.t('item.tower.zahnrad.ranger'); }, get mage() { return G.t('item.tower.zahnrad.mage'); }, get necromancer() { return G.t('item.tower.zahnrad.necromancer'); }, get beastmaster() { return G.t('item.tower.zahnrad.beastmaster'); }, get foxspirit() { return G.t('item.tower.zahnrad.foxspirit'); }, get paladin() { return G.t('item.tower.zahnrad.paladin'); }, get armor() { return G.t('item.tower.zahnrad.armor'); } } },
      risse: { weapon: { warrior: 'sword', ranger: 'bow', mage: 'tome', necromancer: 'shadowBlade', beastmaster: 'spear', foxspirit: 'spiritFan', paladin: 'sunhammer' }, armor: 'boots', unique: 'chaosCrown',
        names: { get warrior() { return G.t('item.tower.risse.warrior'); }, get ranger() { return G.t('item.tower.risse.ranger'); }, get mage() { return G.t('item.tower.risse.mage'); }, get necromancer() { return G.t('item.tower.risse.necromancer'); }, get beastmaster() { return G.t('item.tower.risse.beastmaster'); }, get foxspirit() { return G.t('item.tower.risse.foxspirit'); }, get paladin() { return G.t('item.tower.risse.paladin'); }, get armor() { return G.t('item.tower.risse.armor'); } } },
    },
  };

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const desc = Object.getOwnPropertyDescriptor(obj, key);
      if (!('value' in desc)) continue; // Getter (Namen über G.t) nicht beim Laden aufrufen
      const v = desc.value;
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  // Quillons Kammer (T6 Teil 1): Händler für Turmsiegel. Je Bereich, dessen Boss auf diesem Platz besiegt ist (firstClears), einmal:
  // Waffe deiner Klasse und Rüstungsteil, je Episch und Legendär (Bereichs-Ausrüstung aus gear, Stufe = Boss-Ebene des Bereichs).
  // Preis je Bereich b (1–10) = base + perZone · (b − 1), steigt mit der Gegenstandsstufe (Vorschlag balance-analyst):
  // Episch 150 … 330, Legendär 560 … 1.460 → Gesamtangebot 2 · (2.400 + 10.100) = 25.000 Siegel (turm.md 6f), Titel dazu (1.600).
  const shop = {
    gear: { epic: { base: 150, perZone: 20 }, legendary: { base: 560, perZone: 100 } },
    parts: ['weapon', 'armor'],
    titles: [
      { id: 'towershop_guest', price: 300 },
      { id: 'towershop_keeper', price: 500 },
      { id: 'towershop_legend', price: 800 },
    ],
    // T6 Teil 2 (turm.md 6g), zusätzlich zu den 25.000 Siegeln: Vorräte nur im Turm (in einer Ebene, nicht in der Rast).
    // Vorrat liegt in purchases.counts["stock_<id>"] (höchstens stock), verbraucht wird im Lauf (run.consumables, höchstens perRun).
    potion: { id: 'potion', get name() { return G.t('tower.potionName'); }, art: 'sup-potion', price: 25, heal: 0.15, cooldown: 20, stock: 3, perRun: 3 },
    // art: gezeichnetes Symbol (js/data/symbolIcons.js, 0.7 M4; Farbe = Abzeichenfarbe), icon nur noch Rückfall ohne Symbole.
    // Kampf-Buffs: Taste „Turm-Buff“ wirft alle vorrätigen auf einmal (je Art 1 je Lauf), Werte wie Fähigkeits-Stärkungen (player.buffs)
    buffs: [
      { id: 'wrath', get name() { return G.t('tower.buffWrath'); }, icon: '🔥', art: 'bd-damage', price: 90, duration: 60, stats: { damageMult: 1.2 } },
      { id: 'stoneskin', get name() { return G.t('tower.buffStoneskin'); }, icon: '🛡️', art: 'bd-armor', price: 90, duration: 60, stats: { damageTakenMult: 0.85 } },
      { id: 'haste', get name() { return G.t('tower.buffHaste'); }, icon: '💨', art: 'bd-move', price: 60, duration: 90, stats: { moveSpeedMult: 1.15 } },
      { id: 'focus', get name() { return G.t('tower.buffFocus'); }, icon: '✴️', art: 'bd-cooldown', price: 120, duration: 60, stats: { cooldownRate: 0.2 } },
    ],
    buffStock: 1,
    // Seltene Materialien: je Bereich mit Erstsieg einmal am Tag (purchases.day + counts["mat_<Bereich>"]), vorhandene Handwerks-Materialien
    materials: {
      price: { base: 150, perZone: 25 },
      zones: {
        glut: { id: 'demonHorn', n: 3 }, flut: { id: 'arcane', n: 3 }, wurzel: { id: 'firefly', n: 3 }, donner: { id: 'lightningHeart', n: 3 },
        nacht: { id: 'soulShard', n: 3 }, frost: { id: 'eternalIce', n: 3 }, sporen: { id: 'arcane', n: 4 }, sonne: { id: 'prismHeart', n: 3 },
        zahnrad: { id: 'stardust', n: 2 }, risse: { id: 'bossSoul', n: 1 },
      },
    },
    // Kosmetik: Abzeichen (Zeichen vor dem Namen) und Namensrahmen (Linie um den Namen, keine rote/orange Fläche); je eins anlegbar
    badges: [
      { id: 'seal', get name() { return G.t('tower.badgeSeal'); }, icon: '◈', price: 500 },
      { id: 'spire', get name() { return G.t('tower.badgeSpire'); }, icon: '♜', price: 500 },
    ],
    frames: [
      { id: 'violet', get name() { return G.t('tower.frameViolet'); }, color: '#a874ff', price: 800 },
      { id: 'pale', get name() { return G.t('tower.framePale'); }, color: '#f0d9a0', price: 800 },
    ],
  };

  G.towerData = deepFreeze({ rules, curve, fodder, difficulties, zones, loot, gear, shop });
})();
