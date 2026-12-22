// Eigene Turm-Bosse (0.6 T4) – nur Werte, keine Logik. Logik: js/systems/bossKit.js (gemeinsame Bausteine B1–B5) und je Boss ein
// Skript (js/systems/bossPyrkarun.js …). Zeichnung: js/entities/bossVisuals.js. Steckbriefe: docs/turm-bosse-ideen.md.
//
// rules     gemeinsame Bausteine (gelten für alle 10 Bosse)
//   intro   B1 Phasenauftritt: still (s, Boss steht und ist unverwundbar, Warnungen gelöscht), camera (s Kamera zum Boss),
//           shake (Wackeln danach), call (s Ruftext), rest (s Ruhe danach, verwundbar, keine Angriffe), flash (s Phasenmarke blitzt)
//   combo   B2 Kombo-Ketten: minGap = kleinster Abstand Wirkungsende → nächste Warnung (s)
//   terrain B3 Gelände-Befehle: minWarn (s), every (s, höchstens ein Befehl je Takt – Teil-Neubacken), grid/body = Raster und
//           Körperradius der Erreichbarkeit beim Auswurf (Flood-Fill), warnGrow = Warnform mindestens so viel größer als die Wirkform
//   air     B4 Flug/Sprung: taken = Faktor auf erlittenen Schaden in der Luft (nie unverwundbar)
//   ally    Verbündete im Bosskampf: hitMult = Faktor auf Schaden an Verbündeten, avoid = so weit (px) meiden sie Warnflächen
//   fair    Fluchtweg-Prüfung (tests): speed = langsamste Klasse mit Slow-Deckel (px/s), react = Reaktionszeit (s)
//   caps    Obergrenzen gleichzeitig (Leistung, Lesbarkeit): warns (eigene Warnungen des Bosses), zones = Bodenzonen gesamt
//
// maneuvers  Manöver als Daten (id = Schlüssel). Gemeinsam: kind, windup (Vorwarnung s, ≥ 1), damage (× Bossschaden), recover (s
//            Erholung/Fenster danach). phase = ab welcher Phase (1–3); byPhase { n: { … } } überschreibt Felder ab Phase n.
//   fan      Glutfächer: lines Linien (width breit, length lang) über spread Grad, je ein Geschoss (projectile) nach windup; glow = s Maul-Glimmen
//   charge   Ansturm: Streifen width bis zum ersten Hindernis/Wand; speed px/s; trail = Bodenzone der Spur (groundZones-Vorlage);
//            wall = Erholung an Wand/Fels, ram { tag (Kennungs-Anfang), stun s, taken } = Prall am Block → B5 Betäubung + offenes Fenster
//            lean { arc (°), keep (Anteil der halben Breite), beyond (px) } = leichte Vorliebe für einen Block (Skript aimCharge): liegt ein
//            Block höchstens arc° neben der Linie zum Spieler und höchstens beyond px hinter ihm, knickt der Ansturm zu ihm ab – nur so weit,
//            dass der Spieler im inneren keep-Anteil des Streifens bleibt (zielt weiter auf ihn; Warnung zeigt die echte Richtung)
//   sweep    Schwanzfegen: Sektor hinter dem Boss, half (halber Winkel, Grad), r
//   erupt    Lavaausbruch: count Kreise r (Bodenzone zone, hit + Brandzone), minGap (px zwischen Kreisen), spread (px um das Ziel),
//            awayFromMelt (px Abstand zu laufenden Schmelzwarnungen, Kombo K2)
//   overfly  Überflug-Feuerteppich: Streifen width quer durch die Arena über das Ziel; takeoff (s zum Startrand, Schatten folgt),
//            flight (s Überflug), segments (Teppich in Stücken, nacheinander), stagger (s), zone (Vorlage je Stück), double { gap } (2. Streifen)
//   leap     Landesprung: Schatten r folgt follow s dem Ziel, friert freeze s ein, Landung (damage), push (px Druckring), breaks (Kennungs-Anfang
//            zerstörter Blöcke im Radius)
//   melt     Signatur Pyrkarun (Skript): Warnkreis r um eine Amboss-Stelle, danach Gelände-Befehl (Schmelzzyklus, siehe defs.pyrkarun.melt)
//   pattern  kartenweites Muster (js/data/mapPatterns.js), safeMarks = Kennungs-Anfang der Andockpunkte, center = sichere Mitte (r), calm = s ohne Angriff nach der Flut
// chains     B2 Kombo-Ketten: steps [{ m, gapAfter }] (gapAfter ≥ rules.combo.minGap), phase = ab welcher Phase
// defs       je Boss: enemy (Gegner-Id), script, spawn [x, y] relativ zur Arena-Mitte, phases [{ at (Lebensanteil), call (Ruftext als Getter mit G.t, damit der i18n-Test die Schlüssel prüfen kann),
//            moves [[id, Gewicht]], chains [[id, Gewicht]], pause (s zwischen Manövern), taken (Faktor auf erlittenen Schaden),
//            pattern { id, first, every } }], range [min, max] Wunschabstand beim Laufen
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const rules = {
    intro: { still: 1.5, camera: 0.9, shake: 0.3, call: 2.0, rest: 1.0, flash: 1.2 },
    combo: { minGap: 0.4 },
    terrain: { minWarn: 1.2, every: 0.25, grid: 32, body: 12, warnGrow: 1.05 },
    air: { taken: 0.2 },
    ally: { hitMult: 0.5, avoid: 40 },
    fair: { speed: 95, react: 0.25 },
    caps: { warns: 36, zones: 24 },
  };

  // Bodenzonen-Vorlagen (Format js/data/groundZones.js); perOwner hoch, weil der Boss in Phase 3 bis zu 12 Zonen legt
  const Z_TRAIL = { shape: 'line', radius: 30, warn: 1.0, active: 4.0, fade: 0.8, dps: 0.9, hitEvery: 0.5, look: 'ember', perOwner: 14 };
  const Z_ERUPT = { shape: 'circle', radius: 100, warn: 1.6, active: 3.0, fade: 0.8, hit: 1.0, dps: 0.9, hitEvery: 0.5, look: 'ember', perOwner: 14 };
  const Z_CARPET = { shape: 'line', radius: 110, warn: 2.0, active: 3.0, fade: 0.8, hit: 1.6, dps: 0.9, hitEvery: 0.5, look: 'ember', perOwner: 14 };

  const maneuvers = {
    // Phase 1
    'pyr.faecher': { kind: 'fan', phase: 1, windup: 1.2, glow: 0.6, lines: 5, spread: 56, width: 30, length: 900, damage: 0.8, recover: 1.6,
      projectile: { kind: 'orb', speed: 380, radius: 12, color: '#ff823c', rim: '#2a0806', core: '#fff1e0' } },
    'pyr.ansturm': { kind: 'charge', phase: 1, windup: 1.4, width: 150, speed: 900, damage: 2.0, recover: 0.6, wall: 1.5,
      trail: Z_TRAIL, ram: { tag: 'basalt-', stun: 3.5, taken: 1.3 }, lean: { arc: 30, keep: 0.6, beyond: 260 } },
    'pyr.schmelze': { kind: 'melt', phase: 1, windup: 2.0, r: 140, recover: 0.8 },
    'pyr.fegen': { kind: 'sweep', phase: 1, windup: 1.7, half: 100, r: 200, damage: 1.4, recover: 1.5 },
    'pyr.ausbruch': { kind: 'erupt', phase: 1, windup: 1.6, count: 3, zone: Z_ERUPT, minGap: 240, spread: 420, awayFromMelt: 260, recover: 1.0,
      byPhase: { 3: { count: 6 } } },
    // Phase 2
    'pyr.ueberflug': { kind: 'overfly', phase: 2, windup: 2.0, takeoff: 0.9, flight: 1.2, width: 220, segments: 4, stagger: 0.3, zone: Z_CARPET,
      recover: 2.0, byPhase: { 3: { double: { gap: 300 } } } },
    'pyr.landesprung': { kind: 'leap', phase: 2, windup: 2.6, follow: 0.6, freeze: 2.0, r: 140, damage: 2.0, push: 120, breaks: 'basalt-', recover: 2.5 },
    // Phase 3: Lavaflut (Muster)
    'pyr.lavaflut': { kind: 'pattern', phase: 3, pattern: 'lavaFlood', safeMarks: 'basaltinsel-', center: 300, calm: 1.0, recover: 0.5, get call() { return G.t('boss.pyrkarun.flood'); } },
  };

  const chains = {
    'pyr.glutstoss': { phase: 1, steps: [{ m: 'pyr.faecher', gapAfter: 0.5 }, { m: 'pyr.ansturm', gapAfter: 0 }] },            // K1
    'pyr.schmelzdruck': { phase: 1, steps: [{ m: 'pyr.schmelze', gapAfter: 0.4 }, { m: 'pyr.ausbruch', gapAfter: 0.6 }, { m: 'pyr.fegen', gapAfter: 0 }] }, // K2
    'pyr.himmelsritt': { phase: 2, steps: [{ m: 'pyr.ueberflug', gapAfter: 0.6 }, { m: 'pyr.landesprung', gapAfter: 0.4 }, { m: 'pyr.ansturm', gapAfter: 0 }] }, // K3
    'pyr.aschesturm': { phase: 3, steps: [{ m: 'pyr.ueberflug', gapAfter: 0.4 }, { m: 'pyr.schmelze', gapAfter: 0.4 }, { m: 'pyr.schmelze', gapAfter: 0 }] }, // K4
  };

  const defs = {
    pyrkarun: {
      enemy: 'pyrkarun', script: 'pyrkarun', spawn: [0, -620], range: [240, 420],
      phases: [
        { at: 1, call: null, pause: 1.1, taken: 1,
          moves: [['pyr.faecher', 3], ['pyr.ansturm', 3], ['pyr.fegen', 2], ['pyr.ausbruch', 2]],
          chains: [['pyr.glutstoss', 2], ['pyr.schmelzdruck', 1]] },
        { at: 0.6, get call() { return G.t('boss.pyrkarun.call2'); }, pause: 1.0, taken: 1,
          moves: [['pyr.faecher', 2], ['pyr.ansturm', 2], ['pyr.fegen', 1], ['pyr.ausbruch', 2], ['pyr.ueberflug', 2], ['pyr.landesprung', 2]],
          chains: [['pyr.glutstoss', 1], ['pyr.schmelzdruck', 1], ['pyr.himmelsritt', 2]] },
        { at: 0.25, get call() { return G.t('boss.pyrkarun.call3'); }, pause: 0.9, taken: 1.15, pattern: { id: 'pyr.lavaflut', first: 10, every: 55 },
          moves: [['pyr.faecher', 2], ['pyr.ansturm', 2], ['pyr.fegen', 1], ['pyr.ausbruch', 2], ['pyr.ueberflug', 1], ['pyr.landesprung', 2]],
          chains: [['pyr.himmelsritt', 2], ['pyr.aschesturm', 2], ['pyr.schmelzdruck', 1]] },
      ],
      // Signatur Schmelzzyklus: Amboss → Lava → Basaltblock → Schutt → Amboss. sites = Kennungen der Stellen (anvil = Hindernis im Raum,
      // lava/rock = Markierungen mit becomes). every/max je Phase (s, gleichzeitige Pfützen), lava = s bis zum Erstarren (cool s davor
      // dunkelt der Rand), rubble = s Schutt, rebuild = Warnring r/warn vor dem neuen Amboss (mit Auswurf)
      melt: {
        maneuver: 'pyr.schmelze',
        sites: [
          { id: 'so', anvil: 'amboss-so', lava: 'schmelze-so', rock: 'basalt-so' },
          { id: 'sw', anvil: 'amboss-sw', lava: 'schmelze-sw', rock: 'basalt-sw' },
          { id: 'nw', anvil: 'amboss-nw', lava: 'schmelze-nw', rock: 'basalt-nw' },
          { id: 'no', anvil: 'amboss-no', lava: 'schmelze-no', rock: 'basalt-no' },
        ],
        every: [8, 7, 6], max: [2, 3, 3], lava: 6, cool: 1.5, rubble: 20, rebuild: { r: 80, warn: 1.4 },
        // Hinweis (Nutzer 22.12.2026): einmal je Kampf, sobald der erste Basaltblock steht (Banner, nicht während eines Phasenauftritts)
        get hint() { return G.t('boss.pyrkarun.hint'); },
      },
    },
  };

  function deepFreeze(o) {
    Object.freeze(o);
    for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object' && !Object.isFrozen(o[k])) deepFreeze(o[k]);
    return o;
  }
  for (const id of Object.keys(maneuvers)) maneuvers[id].id = id;
  for (const id of Object.keys(chains)) chains[id].id = id;
  for (const id of Object.keys(defs)) defs[id].id = id;
  G.bossData = deepFreeze({ rules, maneuvers, chains, defs });
})();
