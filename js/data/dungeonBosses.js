// Wächter des Dungeons „Versunkene Sonnenzitadelle“ (0.10 D4) – nur Daten. Steckbriefe docs/patch-0.10-bosse.md.
// Wird in js/data/bosses.js (Manöver, Ketten, Ablauf) und js/data/enemies.js (Gegner) eingemischt, bevor dort alles eingefroren wird.
// Skript js/systems/bossVarkalon.js, Zeichnung js/entities/dungeonBosses.js. Welche Arena schon kämpft: G.dungeonData.arenaBoss.
// hits: Anteil am Höchstleben je Treffer (an der Rüstung vorbei, Regel 0.2: leicht 18 %, mittel 28 %, schwer 40 %), höchstens einer je gap s,
//       derselbe Angriff einmal je repeat s; Phasenschutz: main = Hauptangriff je Phase, min = Mindestdauer je Phase in s (Regel 0.3)
(() => {
  'use strict';
  const G = (window.G = window.G || {});
  G.dungeonBossData = {
    enemies: {
      varkalon: {
        get name() { return G.t('enemy.varkalon'); }, category: 'boss',
        hp: 3200, damage: 29, speed: 95, radius: 66, behavior: 'scripted', boss: 'varkalon',
        frontShield: { arc: 120, factor: 0.35, turn: 0.75 }, // das Tor vor der Brust: von vorn −65 %, nur solange er es hochhält (js/systems/bossVarkalon.js
        // guards: nicht beim Rammen, Springen, Fallgitter und in der Erholung danach), bricht in Phase 3. 0,75 rad/s statt 1,2 (Steckbrief): so können ihn auch Fernkämpfer umlaufen
        phases: [{ threshold: 0.65 }, { threshold: 0.3 }],
        spawn: null, group: 'elemental',
        rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
        bossReward: { trophy: false, coinShower: 18 },
        visual: { shape: 'varkalon', boss: true, body: '#6f7690', accent: '#8f96ae', eyes: '#fff1dc', particle: '#c0c6d8' },
      },
      mortheos: {
        get name() { return G.t('enemy.mortheos'); }, category: 'boss',
        hp: 4200, damage: 29, speed: 105, radius: 48, behavior: 'scripted', boss: 'mortheos', // mehr Grundleben als Varkalon: kein Frontschild
        phases: [{ threshold: 0.65 }, { threshold: 0.3 }],
        spawn: null, group: 'undead',
        rewards: { xp: 1000, glueglue: [700, 900], glueglueChance: 1, healChance: 1, manaChance: 1 },
        bossReward: { trophy: false, coinShower: 18 },
        visual: { shape: 'mortheos', boss: true, body: '#34503a', accent: '#4f8a78', eyes: '#fff1dc', particle: '#9ab8a8' },
      },
    },
    maneuvers: {
      // ---- Mortheos (Skript js/systems/bossMortheos.js) ----
      // toll: Ring mit 4 Lücken (je 150 px breit, dazu Keil half Grad) läuft von der Glocke nach außen; echo = prallt an der Mauer ab
      'mth.schlag': { kind: 'toll', phase: 1, windup: 1.6, speed: 230, band: 70, lanes: { count: 4, width: 150, half: 13 }, damage: 1.0, recover: 0.5,
        byPhase: { 2: { echo: true }, 3: { echo: false, second: { delay: 1.6, rotate: 45 } } } },
      'mth.nachhall': { kind: 'toll', phase: 2, windup: 1.6, speed: 170, inward: true, band: 70, lanes: { count: 4, width: 150, half: 13 }, damage: 1.0, recover: 0.5 },
      'mth.schwung': { kind: 'swing', phase: 1, windup: 1.4, half: 55, r: 380, damage: 1.1, recover: 0.7 },
      // hurl: Glocke auf den Spieler, liegt lie s als Hindernis, läutet beim Aufschlag (Ring nach toll s); solange Schaden × taken
      'mth.wurf': { kind: 'hurl', phase: 1, windup: 1.4, r: 120, lie: 5, toll: 1.6, taken: 1.3, damage: 1.5, recover: 0.5 },
      'mth.einholen': { kind: 'reel', phase: 1, windup: 1.2, width: 100, damage: 1.0, recover: 0.5 },
      'mth.sprung': { kind: 'leap', phase: 2, windup: 1.5, follow: 0, freeze: 1.5, r: 180, target: 'bell', damage: 1.5, push: 90, recover: 0.6 },
      'mth.schalen': { kind: 'shells', phase: 3, windup: 1.4, windup2: 1.2, half: 45, r: 400, damage: 1.1, recover: 0.6 },
      // Sprung auf den Spieler (Phase 3): hinterlässt Risse im Boden (cracks, höchstens 3)
      'mth.schalensprung': { kind: 'leap', phase: 3, windup: 1.7, follow: 0.4, freeze: 1.3, r: 170, damage: 1.4, push: 90, recover: 0.6,
        cracks: { shape: 'circle', radius: 110, warn: 1.0, active: 6, fade: 0.8, dps: 0.35, hitEvery: 0.5, look: 'plague', perOwner: 3, maxActive: 3 } },
      'mth.gelaeut': { kind: 'peal', phase: 2, windup: 2.8, damage: 1.5, recover: 1.0, get call() { return G.t('boss.mortheos.peal'); } },
      // ---- Varkalon ----
      // ram: Sturm bis zur Wand, Streifen width; trifft er ein Gitter (Kennung gitter-), steckt er stun s fest (Schaden × taken, Schild unten)
      'var.ramme': { kind: 'ram', phase: 1, windup: 1.4, width: 150, speed: 900, damage: 1.6, recover: 0.9, push: 120, stun: 3, taken: 1.3 },
      'var.ramme2': { kind: 'ram', phase: 3, windup: 1.2, width: 150, speed: 980, damage: 1.6, recover: 0.8, push: 120, stun: 3, taken: 1.3 },
      'var.torschlag': { kind: 'slam', phase: 1, windup: 1.2, half: 60, r: 230, damage: 1.1, push: 90, recover: 0.7 },
      'var.brocken': { kind: 'salvo', phase: 1, windup: 1.4, count: 4, r: 80, minGap: 190, spread: 330, stagger: 0.12, damage: 1.0, recover: 0.5, cover: { block: 'boulder', life: 10, keep: 2, reach: true } },
      // plant: Flügel einpflanzen: Querwand len × hw·2 vor ihm (windup), danach schiebt sie sich slide px vor (Warnung warn2), steht life s
      'var.schildwall': { kind: 'plant', phase: 2, windup: 1.6, len: 420, hw: 45, ahead: 150, slide: 250, warn2: 1.5, slideTime: 0.7, life: 8, damage: 1.0, recover: 0.6 },
      'var.torsturz': { kind: 'leap', phase: 2, windup: 1.8, follow: 0.4, freeze: 1.4, r: 160, damage: 1.6, push: 90, recover: 0.8 },
      // wings: zwei Bruchstücke fliegen length px hin (out s) und zurück (back s); eins genau auf das Ziel, eins um spread Grad daneben (Seite zufällig)
      'var.fluegelwurf': { kind: 'wings', phase: 3, windup: 1.4, width: 60, spread: 34, length: 760, out: 0.75, back: 0.75, damage: 1.1, recover: 0.6 },
      // grates: Gitterstreifen width breit im Wechsel über die ganze Arena, danach die Zwischenstreifen
      'var.fallgitter': { kind: 'grates', phase: 2, windup: 1.8, width: 200, damage: 1.5, recover: 1.0, get call() { return G.t('boss.varkalon.grates'); } },
    },
    chains: {
      'mth.k1': { phase: 1, steps: [{ m: 'mth.wurf', gapAfter: 0.6 }, { m: 'mth.einholen', gapAfter: 0 }] },
      'mth.k2': { phase: 1, steps: [{ m: 'mth.schwung', gapAfter: 0.8 }, { m: 'mth.schlag', gapAfter: 0 }] },
      'mth.k3': { phase: 2, steps: [{ m: 'mth.wurf', gapAfter: 0.6 }, { m: 'mth.sprung', gapAfter: 0.8 }, { m: 'mth.schlag', gapAfter: 0 }] },
      'var.k1': { phase: 1, steps: [{ m: 'var.brocken', gapAfter: 0.6 }, { m: 'var.ramme', gapAfter: 0 }] },
      'var.k2': { phase: 2, steps: [{ m: 'var.schildwall', gapAfter: 0.8 }, { m: 'var.torsturz', gapAfter: 0 }] },
      'var.doppelramme': { phase: 3, steps: [{ m: 'var.ramme2', gapAfter: 0.4 }, { m: 'var.ramme2', gapAfter: 0 }] },
      'var.k3': { phase: 3, steps: [{ m: 'var.fluegelwurf', gapAfter: 0.6 }, { m: 'var.ramme2', gapAfter: 0.4 }, { m: 'var.ramme2', gapAfter: 0 }] },
    },
    defs: {
      mortheos: {
        enemy: 'mortheos', script: 'mortheos', spawn: [0, 0], range: [150, 300],
        phases: [
          { at: 1, call: null, pause: 1.2, taken: 1,
            moves: [['mth.schlag', 3], ['mth.schwung', 3], ['mth.wurf', 2]], chains: [['mth.k1', 2], ['mth.k2', 2]] },
          { at: 0.65, get call() { return G.t('boss.mortheos.call2'); }, pause: 0.9, taken: 1, pattern: { id: 'mth.gelaeut', first: 7, every: 32, notAfter: 'mth.k3', gap: 3 },
            moves: [['mth.schlag', 2], ['mth.schwung', 2], ['mth.wurf', 1], ['mth.sprung', 3]], chains: [['mth.k1', 1], ['mth.k2', 1], ['mth.k3', 3]] },
          { at: 0.3, get call() { return G.t('boss.mortheos.call3'); }, pause: 0.7, taken: 1, speed: 1.3, pattern: { id: 'mth.gelaeut', first: 14, every: 36, gap: 3 },
            moves: [['mth.schalen', 4], ['mth.schalensprung', 3], ['mth.schlag', 3], ['mth.schwung', 2]], chains: [['mth.k2', 2]] },
        ],
      },
      varkalon: {
        enemy: 'varkalon', script: 'varkalon', spawn: [0, 0], range: [110, 240], turn: 0.75,
        phases: [
          { at: 1, call: null, pause: 1.2, taken: 1,
            moves: [['var.ramme', 3], ['var.torschlag', 3], ['var.brocken', 2]], chains: [['var.k1', 2]] },
          { at: 0.65, get call() { return G.t('boss.varkalon.call2'); }, pause: 0.9, taken: 1, pattern: { id: 'var.fallgitter', first: 9, every: 40, notAfter: 'var.k2', gap: 3 },
            moves: [['var.ramme', 2], ['var.torschlag', 2], ['var.brocken', 1], ['var.schildwall', 3], ['var.torsturz', 2]], chains: [['var.k1', 1], ['var.k2', 2]] },
          { at: 0.3, get call() { return G.t('boss.varkalon.call3'); }, pause: 0.7, taken: 1, speed: 1.35, pattern: { id: 'var.fallgitter', first: 12, every: 40, notAfter: 'var.k3', gap: 3 },
            moves: [['var.fluegelwurf', 3], ['var.torsturz', 2], ['var.torschlag', 2], ['var.brocken', 1]], chains: [['var.doppelramme', 3], ['var.k3', 2]] },
        ],
      },
    },
    hits: {
      mortheos: { gap: 1.0, repeat: 3.0, force: 0.5, hold: 24, gPause: 0.4, min: 22,
        share: { 'mth.schlag': 0.28, 'mth.nachhall': 0.28, 'mth.schwung': 0.28, 'mth.wurf': 0.4, 'mth.einholen': 0.28, 'mth.sprung': 0.4, 'mth.schalen': 0.28, 'mth.schalensprung': 0.4, 'mth.gelaeut': 0.4 },
        main: [['mth.schlag', 'mth.k2'], ['mth.gelaeut', 'mth.k3'], ['mth.schalen', 'mth.schlag']] },
      varkalon: { gap: 1.0, repeat: 3.0, force: 0.5, hold: 24, gPause: 0.4, min: 22,
        share: { 'var.ramme': 0.4, 'var.ramme2': 0.4, 'var.torschlag': 0.28, 'var.brocken': 0.28, 'var.schildwall': 0.28, 'var.torsturz': 0.4, 'var.fluegelwurf': 0.28, 'var.fallgitter': 0.4 },
        main: [['var.ramme', 'var.k1'], ['var.schildwall', 'var.k2'], ['var.fluegelwurf', 'var.k3']] },
    },
    moveNames: {
      'mth.schlag': () => G.t('boss.move.mth.schlag'), 'mth.nachhall': () => G.t('boss.move.mth.nachhall'), 'mth.schwung': () => G.t('boss.move.mth.schwung'),
      'mth.wurf': () => G.t('boss.move.mth.wurf'), 'mth.einholen': () => G.t('boss.move.mth.einholen'), 'mth.sprung': () => G.t('boss.move.mth.sprung'),
      'mth.schalen': () => G.t('boss.move.mth.schalen'), 'mth.schalensprung': () => G.t('boss.move.mth.schalensprung'), 'mth.gelaeut': () => G.t('boss.move.mth.gelaeut'),
      'var.ramme': () => G.t('boss.move.var.ramme'), 'var.ramme2': () => G.t('boss.move.var.ramme2'), 'var.torschlag': () => G.t('boss.move.var.torschlag'),
      'var.brocken': () => G.t('boss.move.var.brocken'), 'var.schildwall': () => G.t('boss.move.var.schildwall'), 'var.torsturz': () => G.t('boss.move.var.torsturz'),
      'var.fluegelwurf': () => G.t('boss.move.var.fluegelwurf'), 'var.fallgitter': () => G.t('boss.move.var.fallgitter'),
    },
  };
})();
