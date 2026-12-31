// Musik und aufgenommene Klänge (0.7 U1, reine Daten). Logik: js/systems/audio.js (Musik-Teil), Steuerung: js/main.js (musicTick).
// Die Stücke liegen als js/music/<file>.js (Ogg Opus als base64, erzeugt von werkzeuge/musik/packen.js) und werden erst bei
// Bedarf per <script> geladen (läuft auch per file://, nur .js unter js/ → passt zum Updater 0.6.1). Messwerte (rms, peak,
// loopStart, loopDur) stehen in der jeweiligen Datei, nicht hier.
// Herkunft: Musik und Soundeffekte wurden mithilfe von OpenAI Sound für MIMO erstellt und nachbearbeitet (Klang-Plan 0.7).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Stücke: file = js/music/<file>.js; db = Feinabgleich nach dem Angleichen auf level.target (Hörurteil, ± dB)
  const tracks = {
    title: { file: 'title', db: 0 },     // Ruf der Magie (Titel, Klassenwahl)
    forest: { file: 'forest', db: 0 },
    volcano: { file: 'volcano', db: 0 },
    ice: { file: 'ice', db: 0 },
    shadow: { file: 'shadow', db: 0 },
    crystal: { file: 'crystal', db: 0 },
    storm: { file: 'storm', db: 0 },
    mimo: { file: 'mimo', db: 0 },
    tower: { file: 'tower', db: 0 },     // Turm der 100 Prüfungen (ersetzt das Dröhnen der Turm-Kulisse)
    shop: { file: 'shop', db: 0 },       // Glimmhuts Shop
    boss1: { file: 'boss1', db: 0 },     // Bosskampf V2, drei gleich lange Stufen (laufen gleichzeitig)
    boss2: { file: 'boss2', db: 0 },
    boss3: { file: 'boss3', db: 0 },
  };

  // Welt-Id (js/data/worlds.js) → Stück
  const worlds = { forest: 'forest', volcano: 'volcano', ice: 'ice', shadow: 'shadow', crystal: 'crystal', storm: 'storm', mimo: 'mimo' };

  // Boss-Musik (Welt- und Turm-Bosse, nur category 'boss'): alle Stufen starten gleichzeitig, je Phase wird nur übergeblendet.
  // stageDb: jede Stufe etwas lauter. map[Anzahl Phasen] = Stufe je Phase (0-basiert); mehr Phasen → letzte Zeile, letzte Stufe.
  const boss = {
    stems: ['boss1', 'boss2', 'boss3'],
    stageDb: [0, 1.25, 2.5],
    map: { 1: [0], 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 1, 2] }, // vier Phasen (Aeryx, MIMO-Wächter): 1 → Stufe 1, 2 und 3 → Stufe 2, 4 → Stufe 3
    stageFade: 1.2, // s Überblendung beim Phasenwechsel
  };

  const level = {
    target: -18,      // dB (Mittel der Stücke): jedes Stück wird darauf angeglichen
    sfxTarget: -24,   // dB: Bezug für aufgenommene Klänge (samples[id].db wirkt relativ dazu)
    fade: 1.5,        // s Überblendung zwischen Stücken
    fadeIn: 1.0,      // s Einblenden aus der Stille
    pause: 0.35,      // Musik in der Pause (Pausenmenü, Inventar …) – Titel, Klassenwahl und Shop bleiben voll
    seam: 0.02,       // s: so lang wird vor der Naht in den Vorlauf übergeblendet (wie werkzeuge/musik/packen-renderer.js)
    decodeRate: 32000, // Hz beim Dekodieren (spart Speicher: 115 s Stereo ≈ 29 MB statt 44 MB bei 48 kHz)
  };
  // Begrenzer am Ausgang (0.7 M4 Teil 1): greift erst kurz unter 0 dBFS ein (Boss-Stufe 3 + viele Effekte bei Reglern 100 %).
  // threshold/knee in dBFS, attack/release in s. Der Kompressor des Browsers hebt alles unter der Schwelle von sich aus an
  // (Ausgleichsverstärkung, Chromium) – trimDb nimmt das zurück, damit normale Lautstärken unverändert bleiben (gemessen, Test music).
  const limiter = { threshold: -2.5, knee: 2, ratio: 20, attack: 0.001, release: 0.25, trimDb: -1.09 };
  // Turm-Kulisse, solange Musik läuft: das Dröhnen (drone) weicht der Musik, Rauschbett und Einzelklänge (Tropfen, Hammer, Glocke) leiser
  const ambience = { drone: 0, wash: 0.5, calls: 0.6 };

  // Klänge, die über der Musik liegen müssen: Musik kurz absenken. [Tiefe (Faktor), Dauer s]
  const duck = {
    bossAppear: [0.45, 1.4],
    deathKnell: [0.3, 1.6],
    warHorn: [0.6, 1.0],
    windGust: [0.7, 1.1],
    moonRise: [0.7, 1.0],
    skyVerdict: [0.7, 1.0],
    victory: [0.2, 4.5],
    defeat: [0.0, 5.5],
    levelUp: [0.75, 1.4],
    drop_legendary: [0.75, 1.2],
    drop_mimo: [0.55, 2.0],
  };

  // Aufgenommene Klänge (js/music/sfx.js) für Klang-Ids aus effectData.sounds. Fehlt die Datei, spielt der erzeugte Klang (falls es einen gibt).
  // db: Lautstärke relativ zu level.sfxTarget; pitch/vary: zufällige Tonhöhe/Lautstärke ± (Anteil);
  // rapid: [s, Faktor, Tiefpass Hz] – kommt derselbe Klang schneller als s, leiser und (Rauschklänge) ohne scharfe Höhen.
  const samples = {
    attack_mage: { db: -5, pitch: 0.05, vary: 0.05, rapid: [0.2, 0.7, 0] },
    attack_warrior: { db: -5, pitch: 0.05, vary: 0.05, rapid: [0.2, 0.7, 0] },
    attack_ranger: { db: -5, pitch: 0.05, vary: 0.05, rapid: [0.2, 0.7, 0] },
    attack_foxspirit: { db: -5, pitch: 0.05, vary: 0.05, rapid: [0.2, 0.7, 0] },
    attack_necromancer: { db: -6, pitch: 0.05, vary: 0.05, rapid: [0.25, 0.65, 5500] },
    attack_beastmaster: { db: -6, pitch: 0.05, vary: 0.05, rapid: [0.25, 0.65, 5500] },
    // Paladin (0.9 P2b): vorhandene Aufnahmen je Waffe (like), rate = Grundtonhöhe (1 = unverändert)
    attack_paladin: { db: -5, pitch: 0.05, vary: 0.05, rapid: [0.2, 0.7, 0], like: 'attack_warrior', rate: 0.8 }, // Sonnenhammer: tiefer, wuchtig
    attack_paladin_flail: { db: -6, pitch: 0.06, vary: 0.05, rapid: [0.25, 0.65, 5500], like: 'attack_beastmaster', rate: 0.9 }, // Lichtflegel: Zischen wie die Peitsche
    attack_paladin_lance: { db: -6, pitch: 0.05, vary: 0.05, rapid: [0.2, 0.7, 0], like: 'attack_warrior', rate: 1.25 }, // Flügellanze: hell, kurz
    wrath: { db: 0, pitch: 0, vary: 0, like: 'levelUp' },        // vorläufig: Heiliger Zorn beginnt
    wrathEnd: { db: -6, pitch: 0, vary: 0, like: 'levelUp', rate: 0.7 }, // Heiliger Zorn endet: derselbe Klang tiefer und leiser (0.9 P4)
    drop_normal: { db: -9, pitch: 0.06, vary: 0.05 },
    drop_legendary: { db: 3, pitch: 0, vary: 0 },
    drop_mimo: { db: 5, pitch: 0, vary: 0 },
    chestOpen: { db: 0, pitch: 0.02, vary: 0 },
    levelUp: { db: 3, pitch: 0, vary: 0 },
    victory: { db: 5, pitch: 0, vary: 0 },
    defeat: { db: 5, pitch: 0, vary: 0 },
  };

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const k of Object.keys(obj)) if (obj[k] && typeof obj[k] === 'object' && !Object.isFrozen(obj[k])) deepFreeze(obj[k]);
    return obj;
  }

  // sfxFile: alle kurzen Klänge in einer Datei (js/music/sfx.js), beim ersten Ton geladen
  G.musicData = deepFreeze({ tracks, worlds, boss, level, limiter, ambience, duck, samples, dir: 'js/music/', sfxFile: 'sfx' });
})();
