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
//   Torgrund (B3):
//   salvo    Salve: count Einschlagkreise r (Warnung windup), minGap (px zwischen Kreisen), spread (px um das Ziel); at: 'script' = Stellen
//            bestimmt das Skript (Voltharr, stagger s zwischen den Einschlägen); cover { block, life } = Einschlag lässt Deckungsfels (life s) stehen
//   quake    Beben: Ringband (band breit) läuft mit speed px/s vom Boss nach außen; lanes { count, width, half } = sichere Korridore
//            (Streifen width px ∪ Keil ±half°), second { delay, rotate, reach }
//            = zweite Welle nach delay s, um rotate° gedreht, reach px weit; window = offenes Fenster danach
//   stomp    Stampfer/Donnerklatsch: Kreis r um den Boss (Warnung windup, dann damage)
//   throw    Säulenwurf: Wurfkreis r auf dem Ziel, pillars = Kennungen der Säulen im Raum, die zerbrechen
//   rift     Erdspalt: sides [[a, b], …] = Riss-Markierungen je Seite (becomes chasm); Streifen-Warnung width breit, zweiter Riss stagger s später
//   roll     (an charge) roll: true = Felsrolle (rollt weiter, Pralle an Wand = wall s Erholung)
//   armor    (defs) Panzer: taken = Faktor auf erlittenen Schaden, solange kein Fenster offen ist
//   window   Manöverfeld { dur, mult }: offenes Fenster nach dem Manöver – Panzer aus (armor) bzw. Schaden × mult (Standard 1), dur s
//   keep     (defs) Rechtecke [x, y, w, h] relativ zur Raummitte, in denen keine Deckungsfelsen (salvo cover) liegen bleiben
//   Voltharr (B4):
//   boomerang Hammer-Bumerang: Linie length lang, width breit (Warnung windup); Hammer fliegt out s hin, back s zurück, trifft je Weg
//            einmal; count Hämmer über spread Grad (Skript bossVoltharr.js)
//   zones    Bodenzonen-Layout: zone (Vorlage), layout 'conduit' | 'triangle' (feste Muster, Skript legt die Linien)
//   swing    Kettenschwung: rotierender Ring r um den Boss, band breit, heads Köpfe (Radius headR), turn °/s, dur s
//   leap     (Voltharr) target: 'coil' = springt zur nächsten Spule statt zum Ziel
//   beat     (defs) Takt { period s }: Warnzeiten sind Vielfache; airTaken = Schaden-Faktor in der Luft; coils = Kennungs-Anfang der
//            Spulen; burnMax = so viele Spulen zerstört die Überladung (breaks) höchstens je Kampf (Brandfleck bleibt)
//   Mini-Bosse (T4 A3, Phasen 100/50, Präfixe sko./yl./vr.):
//   ground   Bodenflächen als Manöver: zone (Vorlage), layout 'point' (count am Ziel, weitere minGap…spread) | 'web' (count Linien durch
//            das Ziel) | 'self' (am Boss); wartet die Warnung ab
//   lash     Peitsche: count Streifen length × width über spread Grad vom Boss zum Ziel, Treffer nach windup
//   salvo    zusätzlich at 'row' (Reihe count Kreise im Abstand minGap auf der Linie Boss → Ziel) und minion { id, max } (Diener am Einschlag)
//   leap     zusätzlich burrow: true (unter der Erde statt in der Luft – nur Zeichnung)
//   eel      Aal-Sturm (Skript bossVrenn.js): S-Kurve aus segs Abschnitten (segLen, abwechselnd ±bend Grad), Streifen width, speed,
//            trail = Spur; stoppt an Hindernissen (Spule) ohne Betäubung; swap: true = vorher tauscht der Kopf ans Schwanzende (Kopftausch)
//            Treffer: Kopf trifft einmal je Sturm im Streifen width (wie die Warnung)
// chains     B2 Kombo-Ketten: steps [{ m, gapAfter }] (gapAfter ≥ rules.combo.minGap), phase = ab welcher Phase
// defs       je Boss: enemy (Gegner-Id), script, spawn [x, y] relativ zur Arena-Mitte, phases [{ at (Lebensanteil), call (Ruftext als Getter mit G.t, damit der i18n-Test die Schlüssel prüfen kann),
//            moves [[id, Gewicht]], chains [[id, Gewicht]], pause (s zwischen Manövern), taken (Faktor auf erlittenen Schaden),
//            pattern { id, first, every, notAfter?: Ketten-Id, gap?: s } }], range [min, max] Wunschabstand beim Laufen
//            intro (optional, Mini-Bosse T4 A3): eigener, kürzerer Phasenauftritt statt rules.intro; crumbleMax (Skorvash): so viele Säulen
//            zerfallen höchstens je Kampf; links/linkGap (Vrenn): Glieder hinter dem Kopf (nur Zeichnung, Treffer am Kopf)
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

  // Mini-Bosse (T4 A3): Spur/Netz Skorvash, Fessel/Dornen/Pollen Ylvara, Funkensee/Spur Vrenn (perOwner hoch: ein Mini-Boss legt viele)
  const Z_SOOT = { shape: 'line', radius: 26, warn: 1.0, active: 3.0, fade: 0.8, dps: 0.5, hitEvery: 0.5, look: 'soot', perOwner: 14 };
  const Z_NET = { shape: 'line', radius: 16, length: 420, warn: 1.5, active: 0.3, fade: 0.6, hit: 0.5, look: 'soot', perOwner: 14 };
  const Z_GRIP = { shape: 'circle', radius: 70, warn: 1.5, active: 0.3, fade: 0.5, hit: 0.3, effect: { root: { duration: 1.0 } }, look: 'root', perOwner: 14 };
  const Z_THORN = { shape: 'circle', radius: 30, warn: 1.5, active: 12, fade: 1.0, dps: 0.4, hitEvery: 0.5, effect: { slow: { factor: 0.75, duration: 0.6 } },
    grow: { to: 70, time: 2.0 }, look: 'thorns', perOwner: 14, maxActive: 6 };
  const Z_POLLEN = { shape: 'circle', radius: 75, warn: 1.2, active: 6, fade: 1.0, dps: 0.05, hitEvery: 0.5, effect: { slow: { factor: 0.7, duration: 0.6 } },
    drift: { speed: 40, turn: 0.5 }, look: 'pollen', perOwner: 14, maxActive: 2 };
  const Z_SPARK = { shape: 'circle', radius: 70, warn: 1.5, active: 3.5, fade: 0.8, hit: 0.5, dps: 0.6, hitEvery: 0.5, look: 'sparkPool', perOwner: 14, maxActive: 3 };
  const Z_EELTRAIL = { shape: 'line', radius: 24, warn: 1.0, active: 2.5, fade: 0.6, dps: 0.5, hitEvery: 0.5, look: 'sparkPool', perOwner: 14 };

  const Z_WALL = { shape: 'line', radius: 30, warn: 1.8, active: 1.2, fade: 0.3, hit: 1.0, dps: 0.5, hitEvery: 0.6, look: 'beam', perOwner: 14 }; // Stromwand Voltharr (Warnung 3 Takte)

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

    // ---- Torgrund (B3), Präfix 'tor.' ----
    'tor.salve': { kind: 'salvo', phase: 1, windup: 1.4, count: 3, r: 90, minGap: 200, spread: 360, damage: 1.0, recover: 1.2, cover: { block: 'boulder', life: 12 } },
    'tor.beben': { kind: 'quake', phase: 1, windup: 1.6, band: 70, speed: 150, lanes: { count: 3, width: 200, half: 22.5 },
      second: { delay: 1.8, rotate: 60, reach: 420 }, damage: 1.0, recover: 0.4, window: { dur: 4.0 }, byPhase: { 3: { window: { dur: 5.0 } } } },
    'tor.stampfer': { kind: 'stomp', phase: 1, windup: 1.5, r: 190, damage: 1.0, recover: 1.0 },
    'tor.saeulenwurf': { kind: 'throw', phase: 2, windup: 1.6, r: 110, damage: 1.6, recover: 1.5, pillars: ['saeule-1', 'saeule-2', 'saeule-3', 'saeule-4'] },
    'tor.felsrolle': { kind: 'charge', phase: 2, windup: 1.8, width: 200, speed: 520, damage: 1.6, recover: 0.3, wall: 0.3, roll: true,
      window: { dur: 4.5 }, byPhase: { 3: { window: { dur: 5.0 } } } },
    'tor.steinregen': { kind: 'salvo', phase: 2, windup: 1.6, count: 6, r: 100, minGap: 240, spread: 600, damage: 0.6, recover: 1.0 },
    'tor.erdspalt': { kind: 'rift', phase: 3, windup: 2.2, stagger: 1.0, width: 160, recover: 1.5, sides: [['spalt-1a', 'spalt-1b'], ['spalt-2a', 'spalt-2b']] },
    'tor.doppelbeben': { kind: 'pattern', phase: 2, pattern: 'doubleQuake', calm: 0.6, recover: 0.5, window: { dur: 4.0 }, byPhase: { 3: { window: { dur: 5.0 } } },
      get call() { return G.t('boss.torgrund.quake'); } },

    // ---- Voltharr (B4), Präfix 'vol.'; alle Warnzeiten sind Vielfache des Takts 0,6 s ----
    'vol.bumerang': { kind: 'boomerang', phase: 1, windup: 1.2, length: 900, width: 70, out: 0.6, back: 0.6, count: 1, spread: 0, damage: 1.0, recover: 0.6,
      byPhase: { 2: { count: 2, spread: 30 } } },
    'vol.spulensprung': { kind: 'leap', phase: 1, windup: 1.8, follow: 0, freeze: 1.8, r: 120, damage: 1.0, push: 80, target: 'coil', recover: 0.6, window: { dur: 1.8, mult: 1.5 } },
    'vol.stromwand': { kind: 'zones', phase: 1, windup: 1.8, zone: Z_WALL, layout: 'conduit', recover: 0.6, byPhase: { 2: { layout: 'triangle' } } },
    'vol.donnerklatsch': { kind: 'stomp', phase: 1, windup: 1.8, r: 200, damage: 1.0, recover: 0.6 },
    'vol.warnreihe': { kind: 'salvo', phase: 2, windup: 1.8, count: 4, r: 130, stagger: 0.6, at: 'script', damage: 0.6, recover: 0.6 },
    'vol.ueberladung': { kind: 'stomp', phase: 2, windup: 4.2, r: 420, damage: 1.6, recover: 3.0, window: { dur: 3.6, mult: 1.5 }, byPhase: { 3: { breaks: 'spule-' } } },
    'vol.kettenschwung': { kind: 'swing', phase: 3, windup: 1.8, r: 380, band: 120, heads: 3, headR: 60, turn: 60, dur: 4.0, damage: 1.6, recover: 0.6 },
    'vol.gewitterrad': { kind: 'pattern', phase: 2, pattern: 'thunderWheel', calm: 0.6, recover: 0.6, byPhase: { 3: { pattern: 'thunderWheelFast' } },
      get call() { return G.t('boss.voltharr.wheel'); } },

    // ---- Mini-Boss Skorvash, der Rußläufer (B1), Präfix 'sko.' – Werte balance-analyst T4 A3 ----
    'sko.russsturm': { kind: 'charge', phase: 1, windup: 1.2, width: 80, speed: 760, damage: 1.5, recover: 0.8, wall: 1.0, trail: Z_SOOT, ram: { tag: 'saeule-', stun: 2.0, taken: 1.3 } },
    'sko.schwanz': { kind: 'sweep', phase: 1, windup: 1.5, half: 80, r: 100, damage: 1.0, recover: 1.0 },
    'sko.funkenregen': { kind: 'salvo', phase: 1, windup: 1.5, at: 'row', count: 5, r: 50, minGap: 110, stagger: 0.15, damage: 0.6, recover: 1.2 },
    'sko.haeutung': { kind: 'fan', phase: 2, windup: 1.4, glow: 0.6, lines: 8, spread: 315, width: 30, length: 700, damage: 0.6, recover: 1.4,
      projectile: { kind: 'orb', speed: 340, radius: 10, color: '#d070b0', rim: '#2a0806', core: '#fff1e0' } },
    'sko.glutsprung': { kind: 'leap', phase: 2, windup: 1.8, follow: 0.5, freeze: 1.3, r: 80, damage: 1.5, push: 60, recover: 1.6, window: { dur: 1.5, mult: 1.3 } },
    'sko.glutnetz': { kind: 'ground', phase: 2, windup: 1.5, layout: 'web', count: 3, zone: Z_NET, recover: 1.2 },

    // ---- Mini-Boss Ylvara, die Dornenmutter (B3), Präfix 'yl.' ----
    'yl.moerser': { kind: 'salvo', phase: 1, windup: 1.5, count: 3, r: 60, minGap: 160, spread: 320, damage: 0.6, recover: 1.2, minion: { id: 'thornSprout', max: 4 } },
    'yl.wurzelgriff': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 1, minGap: 0, spread: 0, zone: Z_GRIP, recover: 1.2 },
    'yl.ranke': { kind: 'lash', phase: 1, windup: 1.4, count: 1, spread: 0, length: 380, width: 70, damage: 1.2, recover: 1.2, byPhase: { 2: { count: 2, spread: 40 } } },
    'yl.wurzelsprung': { kind: 'leap', phase: 2, windup: 1.8, follow: 0.5, freeze: 1.3, r: 80, damage: 1.4, push: 60, recover: 1.8, burrow: true, window: { dur: 1.5, mult: 1.3 } },
    'yl.bewuchs': { kind: 'ground', phase: 2, windup: 1.5, layout: 'point', count: 3, minGap: 180, spread: 420, zone: Z_THORN, recover: 1.0 },
    'yl.pollen': { kind: 'ground', phase: 2, windup: 1.2, layout: 'self', count: 1, zone: Z_POLLEN, recover: 1.0 },

    // ---- Mini-Boss Vrenn, der Zitteraal (B4), Präfix 'vr.' ----
    'vr.sturm': { kind: 'eel', phase: 1, windup: 1.2, segs: 3, segLen: 260, bend: 40, width: 70, speed: 900, damage: 1.4, recover: 1.0, trail: Z_EELTRAIL },
    'vr.sturm2': { kind: 'eel', phase: 2, swap: true, windup: 1.2, segs: 3, segLen: 260, bend: 40, width: 70, speed: 900, damage: 1.2, recover: 1.6, trail: Z_EELTRAIL, window: { dur: 1.5, mult: 1.3 } },
    'vr.schweif': { kind: 'stomp', phase: 1, windup: 1.5, r: 110, damage: 1.0, recover: 1.0 },
    'vr.funkenseen': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 3, minGap: 160, spread: 380, zone: Z_SPARK, recover: 1.0 },
    'vr.salve': { kind: 'fan', phase: 2, windup: 1.4, glow: 0.6, lines: 10, spread: 324, width: 26, length: 700, damage: 0.5, recover: 1.4,
      projectile: { kind: 'orb', speed: 320, radius: 9, color: '#ffe85a', rim: '#1a2440', core: '#fff6cf' } },
  };

  const chains = {
    'pyr.glutstoss': { phase: 1, steps: [{ m: 'pyr.faecher', gapAfter: 0.5 }, { m: 'pyr.ansturm', gapAfter: 0 }] },            // K1
    'pyr.schmelzdruck': { phase: 1, steps: [{ m: 'pyr.schmelze', gapAfter: 0.4 }, { m: 'pyr.ausbruch', gapAfter: 0.6 }, { m: 'pyr.fegen', gapAfter: 0 }] }, // K2
    'pyr.himmelsritt': { phase: 2, steps: [{ m: 'pyr.ueberflug', gapAfter: 0.6 }, { m: 'pyr.landesprung', gapAfter: 0.4 }, { m: 'pyr.ansturm', gapAfter: 0 }] }, // K3
    'pyr.aschesturm': { phase: 3, steps: [{ m: 'pyr.ueberflug', gapAfter: 0.4 }, { m: 'pyr.schmelze', gapAfter: 0.4 }, { m: 'pyr.schmelze', gapAfter: 0 }] }, // K4

    'tor.steinhagel': { phase: 1, steps: [{ m: 'tor.salve', gapAfter: 0.6 }, { m: 'tor.stampfer', gapAfter: 0 }] },                                  // Torgrund K1
    'tor.bergsturz': { phase: 2, steps: [{ m: 'tor.saeulenwurf', gapAfter: 0.6 }, { m: 'tor.felsrolle', gapAfter: 0.6 }, { m: 'tor.beben', gapAfter: 0 }] }, // K2
    'tor.erdbruch': { phase: 3, steps: [{ m: 'tor.erdspalt', gapAfter: 1.0 }, { m: 'tor.erdspalt', gapAfter: 0.4 }, { m: 'tor.doppelbeben', gapAfter: 0 }] }, // K3

    'vol.donnerwurf': { phase: 1, steps: [{ m: 'vol.bumerang', gapAfter: 0.6 }, { m: 'vol.spulensprung', gapAfter: 0 }] },                           // Voltharr K1
    'vol.blitzfolge': { phase: 2, steps: [{ m: 'vol.warnreihe', gapAfter: 1.2 }, { m: 'vol.spulensprung', gapAfter: 0.6 }, { m: 'vol.donnerklatsch', gapAfter: 0 }] }, // K2
    'vol.kettensturm': { phase: 3, steps: [{ m: 'vol.kettenschwung', gapAfter: 1.2 }, { m: 'vol.ueberladung', gapAfter: 0 }] },                      // K3
  };

  // Mini-Bosse (T4 A3)
  Object.assign(chains, {
    'sko.russkette': { phase: 1, steps: [{ m: 'sko.funkenregen', gapAfter: 0.6 }, { m: 'sko.russsturm', gapAfter: 0 }] },
    'sko.glutfalle': { phase: 2, steps: [{ m: 'sko.glutnetz', gapAfter: 0.4 }, { m: 'sko.glutsprung', gapAfter: 0 }] },
    'yl.saat': { phase: 1, steps: [{ m: 'yl.moerser', gapAfter: 0.6 }, { m: 'yl.ranke', gapAfter: 0 }] },
    'yl.dickicht': { phase: 2, steps: [{ m: 'yl.bewuchs', gapAfter: 0.6 }, { m: 'yl.wurzelsprung', gapAfter: 0 }] },
    'vr.funkenjagd': { phase: 1, steps: [{ m: 'vr.funkenseen', gapAfter: 0.6 }, { m: 'vr.sturm', gapAfter: 0 }] },
    'vr.kopftausch': { phase: 2, steps: [{ m: 'vr.sturm', gapAfter: 0.5 }, { m: 'vr.sturm2', gapAfter: 0 }] }, // 2. Sturm vom Schwanzende (Kopftausch)
  });

  const MINI_INTRO = { still: 0.8, camera: 0.4, shake: 0.2, call: 1.2, rest: 0.8, flash: 0.8 }; // Phasenauftritt Mini-Boss (≈ 3,4 s statt 5,9 s)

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
    torgrund: {
      enemy: 'torgrund', script: 'torgrund', spawn: [0, -150], range: [220, 400], armor: { taken: 0.3 },
      // Freihalten (Steckbrief): Rollbahnen waagrecht |y| ≤ 176 (mit Mittelbrücke) und senkrecht |x| ≤ 256 – dort bleiben keine Felsen liegen
      keep: [[-1100, -176, 2200, 352], [-256, -900, 512, 1800]],
      phases: [
        { at: 1, call: null, pause: 1.2, taken: 1,
          moves: [['tor.salve', 3], ['tor.beben', 3], ['tor.stampfer', 2]],
          chains: [['tor.steinhagel', 2]] },
        { at: 0.6, get call() { return G.t('boss.torgrund.call2'); }, pause: 1.1, taken: 1, pattern: { id: 'tor.doppelbeben', first: 8, every: 30, notAfter: 'tor.bergsturz', gap: 3.0 },
          moves: [['tor.salve', 1], ['tor.beben', 2], ['tor.stampfer', 1], ['tor.saeulenwurf', 2], ['tor.felsrolle', 2], ['tor.steinregen', 2]],
          chains: [['tor.steinhagel', 1], ['tor.bergsturz', 2]] },
        { at: 0.3, get call() { return G.t('boss.torgrund.call3'); }, pause: 1.0, taken: 1, pattern: { id: 'tor.doppelbeben', first: 6, every: 26, notAfter: 'tor.bergsturz', gap: 3.0 },
          moves: [['tor.beben', 2], ['tor.stampfer', 1], ['tor.saeulenwurf', 1], ['tor.felsrolle', 2], ['tor.steinregen', 2], ['tor.erdspalt', 3]],
          chains: [['tor.bergsturz', 1], ['tor.erdbruch', 2]] },
      ],
    },
    voltharr: {
      enemy: 'voltharr', script: 'voltharr', spawn: [0, -350], range: [240, 420], beat: { period: 0.6 }, airTaken: 0.5, coils: 'spule-', burnMax: 2,
      phases: [
        { at: 1, call: null, pause: 1.2, taken: 1,
          moves: [['vol.bumerang', 3], ['vol.spulensprung', 2], ['vol.stromwand', 2], ['vol.donnerklatsch', 2]],
          chains: [['vol.donnerwurf', 3]] },
        { at: 0.6, get call() { return G.t('boss.voltharr.call2'); }, pause: 1.2, taken: 1, pattern: { id: 'vol.gewitterrad', first: 8, every: 30 },
          moves: [['vol.bumerang', 2], ['vol.spulensprung', 2], ['vol.stromwand', 2], ['vol.donnerklatsch', 1], ['vol.warnreihe', 2], ['vol.ueberladung', 2]],
          chains: [['vol.donnerwurf', 1], ['vol.blitzfolge', 3]] },
        { at: 0.25, get call() { return G.t('boss.voltharr.call3'); }, pause: 1.2, taken: 1, pattern: { id: 'vol.gewitterrad', first: 6, every: 26 },
          moves: [['vol.bumerang', 2], ['vol.spulensprung', 1], ['vol.stromwand', 2], ['vol.donnerklatsch', 1], ['vol.warnreihe', 2], ['vol.ueberladung', 3], ['vol.kettenschwung', 2]],
          chains: [['vol.blitzfolge', 1], ['vol.kettensturm', 3]] },
      ],
    },
    skorvash: {
      enemy: 'skorvash', script: 'skorvash', spawn: [0, -260], range: [200, 380], intro: MINI_INTRO, crumbleMax: 2,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['sko.russsturm', 3], ['sko.schwanz', 2], ['sko.funkenregen', 2]],
          chains: [['sko.russkette', 1]] },
        { at: 0.5, get call() { return G.t('boss.skorvash.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['sko.russsturm', 2], ['sko.schwanz', 1], ['sko.funkenregen', 1], ['sko.haeutung', 2], ['sko.glutsprung', 2], ['sko.glutnetz', 2]],
          chains: [['sko.russkette', 1], ['sko.glutfalle', 2]] },
      ],
    },
    ylvara: {
      enemy: 'ylvara', spawn: [0, -300], range: [220, 420], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['yl.moerser', 3], ['yl.wurzelgriff', 2], ['yl.ranke', 2]],
          chains: [['yl.saat', 1]] },
        { at: 0.5, get call() { return G.t('boss.ylvara.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['yl.moerser', 2], ['yl.wurzelgriff', 1], ['yl.ranke', 2], ['yl.wurzelsprung', 2], ['yl.bewuchs', 2], ['yl.pollen', 1]],
          chains: [['yl.saat', 1], ['yl.dickicht', 2]] },
      ],
    },
    vrenn: {
      enemy: 'vrenn', script: 'vrenn', spawn: [0, 0], range: [200, 400], intro: MINI_INTRO, links: 7, linkGap: 20,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['vr.sturm', 3], ['vr.schweif', 2], ['vr.funkenseen', 2]],
          chains: [['vr.funkenjagd', 1]] },
        { at: 0.5, get call() { return G.t('boss.vrenn.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['vr.sturm', 2], ['vr.schweif', 1], ['vr.funkenseen', 2], ['vr.salve', 2]],
          chains: [['vr.kopftausch', 3], ['vr.funkenjagd', 1]] },
      ],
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
