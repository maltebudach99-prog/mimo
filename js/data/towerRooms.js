/* =============================================================================
 * towerRooms.js – Raum-Daten des Turms je Bereich (nur Werte, keine Logik)
 *
 * G.towerRooms[bereichId] = {
 *   palette   Grundfarben: floor/slab/wall (Thema), vein/core (Glut: Adern, Kern), coal/coal2 (Kohle), background
 *   wall      thickness = Tiefe der Felskante (Kamera sieht thickness + 24 über den Rand)
 *   light     Lichtstrahl von oben: color, alpha = [min, max], hz = Pulsen, flicker = Flackern
 *   glow      Leuchten der Glut (Kohlebecken, Esse): coreAlpha = [min, max], hz
 *   particles Partikel-Vorlagen { kind, count, colors }
 *   tint      Farbstich über der Szene (rgba-Text), vignette = Stärke des Randdunkels (0–1)
 *   ambience  Klangkulisse (optional): drone (Grollen), crackle (Knistern), hammer (ferne Schläge), enter (Klang beim Betreten)
 *   particles kann je Eintrag avoid (px) haben: Teilchen weichen dem Spieler aus
 *   look      Raum-Look (ein Maler für alle Bereiche, js/world/roomPainter.js; Boden per Code gemalt, keine Bilddateien):
 *             floor  Platten: split 'free' (Steinplatten) | 'axis' (Fliesen/Gitter), big/small = Plattengröße Mitte/Rand (px),
 *                    band = Randband (px) und curve = Verlauf Mitte → Rand, chips = Anteil Ecksplitter am Rand, round = Eckenrundung,
 *                    colors (4), vary = Helligkeitsschwankung je Platte, joint/jointWidth [Mitte, Rand], calm = Fugen in der Mitte
 *                    abschwächen (0–1), light/shadow + bevel [Mitte, Rand] = Kantenlicht oben/-schatten unten, mottle = Flecken,
 *                    cracks = Anteil Platten mit feinem Riss, accent = Fugen-Akzent { kind 'vein'|'moss'|'wet'|'line'|'silver', … },
 *                    optional grate (Gitterstege) und rivet (Niete)
 *             lava / water / chasm  Gräben (Farben, Puls, Schein); ob (Hindernisse: Oberseite ≥ 15 Y-Punkte über dem Boden);
 *             brazierLight (Licht der Becken/Spulen), lanternLight + litOutline (B5, nach der Abdunklung), bolt (B4 Aufblitzen),
 *             fall/causticPool/grill (B2), edge (Felskante), deco (Rand-Deko: band, fade, density, cornerPile), mood, rune/runeAlpha,
 *             vibe (optional, „lebendiger Raum“: Lichtrichtung, Schattenwurf, Gegenstands-Hindernisse, Setzstücke, Lichtinseln,
 *             Lava-Fluss, Glut-Flackern, kleine Ereignisse – ohne vibe malt der Maler wie bisher; seit T2 Teil 3c in B1–B5, dazu
 *             growth, curb, drift, ripple, copper, motes, fog, islandsLit, events.kinds; seit 4a wear (Bodenrune abgetreten +
 *             Gebrauchsspur), veins (Frost-/Marmoradern), stain (Lache unter Fass/Rohr), gold (dünne Goldlinie), props.glint –
 *             siehe docs/technik.md Abschnitt 3); moonAlpha (B5 Mondflecken)
 *   ambience  seit 3c auch wash (Rauschbett/Wind), drip, creak, thunder (Aufbau wie hammer), far (Fern-Tiefpass); seit 4a crack,
 *             bubble, bell (gleicher Aufbau); seit 4b hiss (Kolbenzischen B9)
 *   (4b) Bossarena kann rift haben (B10: geschlossene Platte, Keile/Stege/Randring werden im Maler erzeugt, Drift-Daten) –
 *             Laufzeit RoomScene.riftOpen()/riftPose(); siehe docs/technik.md Abschnitt 3
 *   rooms     3 normale Raumvarianten (die Ebene wählt eine davon)
 *   bossArena Raum für Boss-Ebenen (gleiches Format wie ein Raum)
 *
 * Raum: { id, purpose ('cover' | 'choke' | 'circle'), w, h,
 *         start: [x, y]                     Spielerstart und Notfallpunkt (optional, Standard [0, 0])
 *         shafts: [[x, y, winkelGrad], …]   Lichtstrahlen (2–4)
 *         runes:  [[x, y], …]               Bodenrunen (3–4, nie auf Lava)
 *         obstacles: [ … ]                  Hindernisse und Gräben
 *         marks: [ … ]                      Markierungen ohne Kollision mit Kennung (optional, für T4-Bosse; ≤ 24). becomes = Art
 *                                           oder Liste von Arten (erste = Standard, markDef(id, kind) für weitere); 4b: rail, piston
 *                                           (rest, row), belt (dir, speed), mount. Hindernis-Felder 4b: lit (Laterne), swallowedBy
 *                                           (verschwindet mit dem Riss), edge (Randstück an der Wand)
 *         crumble: [{ id, side, x, y, points }]  bröckelnde Kanten (nur B10-Räume, 8 Stücke): Randstücke, die im Kampf nacheinander
 *                                           wegbrechen und zu Abgrund werden; side 'n'|'s'|'w'|'o' = Wand; Polygon relativ zu (x, y)
 *                                           wie bei obstacles, Außenseite 40 px hinter der Raumkante, Tiefe ≤ 180 px, Länge 200–360 px
 *         deco: [ … ]                       flache Deko ohne Kollision (optional)
 *         rim: r                            runder Arenarand um die Mitte (optional, Bossarena)
 *         props: [{ id, kind, x, y, rot, s }]  Setzstücke (nur mit look.vibe; Deko ohne Kollision, ≤ 12, von Hand gesetzt; rot in Grad,
 *                                           s = Größe): anvil, chains, tongs, hammer, slag, blade, ashTrail, tippedBrazier, coalPile,
 *                                           ingots, bucket; B2 net, shells, barrel, algae; B3 rootTangle, mushrooms, pickaxe, cart;
 *                                           B4 wireCoil, burntCoil, scorch; B5 candles, cobweb, brokenLantern; B6 iceShards, frozenWeapon,
 *                                           snowDrift; B7 fungus, tippedBarrel, bones, pipeBits; B8 feathers, candleStand, prayerRug,
 *                                           mosaicShards; B9 gearPile, oilStain, cable, scrap; B10 shards, voidCrack, relic. Nie in der ruhigen Mitte (Ellipse 0,2·w × 0,2·h), nie in Durchgängen.
 *                                           Regel 4a: flach (kein Schatten, keine Kontur), Flächen in vibe.props (dunkler als Hindernis-
 *                                           Oberseiten), kleine Glanzpunkte in vibe.props.glint (≤ 15 % der Fläche, Y ≤ 200, nie 0–30°)
 *         lights: [{ id, x, y, r, alpha }]  Lichtinseln (nur mit look.vibe, ≤ 4, alpha ≤ 0,22; Farbe look.vibe.lightColor)
 *         mood: { tint, vignette } }        Farbstimmung je Raum (optional, ersetzt tint/vignette des Bereichs)
 *   Alle x/y sind relativ zur Raummitte (0,0 = Mitte; der Raum reicht von −w/2 … +w/2).
 *   Hindernis (id je Raum eindeutig, sprechend – Kennung für spätere Boss-Veränderungen des Raums):
 *     { id, kind, shape: 'circle', x, y, r }                    Kreis (x/y = Mitte)
 *     { id, kind, shape: 'rect', x, y, w, h }                   Rechteck, achsenparallel (x/y = Mitte)
 *     { id, kind, shape: 'poly', x, y, points: [[lx, ly], …], smooth: n }
 *                                    freie Form; Punkte relativ zu (x, y), n-mal geglättet (G.terrain.smooth)
 *   kind (Eigenschaften je Art in js/data/terrain.js):
 *     fest (blockiert auch Geschosse = Deckung): brazier (Kohlebecken), pillar (Basaltsäule), slab (Wandstück),
 *       anvil (Amboss), rock (Fels, Polygon, smooth 1), corner (gerundeter Eckblock der Bossarena)
 *     fest auch: coil (B4 Spule, Kreis), lantern (B5 Laterne, Kreis), root (B3 Wurzelwall, Polygon), throne (B5/B6 Thron, Rechteck),
 *       ice (B6 Eisblock, Polygon, Farben ob.rock*), barrel (B7 Fass, Kreis, ob.pillar*), pipe (B7 Rohr, Rechteck, ob.slab*),
 *       altar (B8 Altar, Rechteck, ob.slab*)
 *     Graben (blockiert nur das Laufen, Geschosse fliegen darüber): lava (Lavagraben, Polygon, smooth 2), water (Wasser), chasm (Abgrund)
 *   marks (Kennung, keine Kollision; gleiche Formen wie Hindernisse): kind 'tide' (Gezeitenfläche, becomes 'water'), 'island' /
 *     'platform' (erhöhte Fläche), 'rift' (Spalte, Rechteck, becomes 'chasm'), 'conduit' (Leitbahn: x, y, len, angle in Grad),
 *     'spot' / 'rest' / 'whirl' / 'echo' (unsichtbare Stellen für Boss-Logik). Mit becomes: scene.markDef(id) → G.obstacles.add.
 *   deco (mit id): forge (Esse), portal (Portalring r), fall (Wasserfall w/h an der Wand), ruin (Mauerstumpf r), runestone (r),
 *     scorch (Brandfleck r), moon (Mondfleck r). Rand-Deko (Geröll, Brocken, Flechten) erzeugt der Maler selbst.
 *
 * Regeln: Kreis r 160 um start frei (auch von Gräben); Durchgänge ≥ 180 px (Bossarena ≥ 240), auch zwischen Graben und
 * Fels/Wand/Außenkante; jede freie Fläche vom Start aus erreichbar; Lava ≥ 60 und ≤ 300 px breit, ≤ 4 Stücke und
 * ≤ 12 % der Fläche, keine tiefen U-Buchten; Wasser ≤ 6 Stücke und ≤ 30 % der Fläche (B2); Hindernisse ≥ 120 px von der
 * Außenkante (außer corner); höchstens 24 Hindernisse, 16 Markierungen und 8 Deko je Raum; Kennungen je Raum eindeutig
 * (über obstacles, marks und deco hinweg).
 * Gleiches Format für spätere Bereiche (B9, B10): einfach neuen Schlüssel ergänzen.
 * ========================================================================== */
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  const glut = {
    // Grundfarben (Thema, Glut, Hintergrund). Glut bleibt Magenta mit rosa Kern – Orange gibt es nur in der Lava (Gefahr).
    palette: {
      floor: '#2e2330', slab: '#2a2030', wall: '#1f1820', vein: '#8a2a5e', core: '#e0a0c8',
      coal: '#160e16', coal2: '#221622', background: '#0b070b',
    },
    wall: { thickness: 56 }, // Felskante: so weit sieht die Kamera über den Rand (+ 24)
    light: { color: '#b8a8d0', alpha: [0.10, 0.16], hz: 1.2, flicker: 0.15 },
    glow: { coreAlpha: [0.50, 0.58], hz: 1.2 },
    particles: [
      { kind: 'ash', count: 26, colors: ['#4a3a48', '#5e5060'], avoid: 60 }, // avoid: weicht dem Spieler aus (px, T2 Teil 3b)
      { kind: 'spark', count: 30, colors: ['#e8b4d4', '#b04a8a'], avoid: 60 },
    ],
    tint: 'rgba(138, 42, 94, 0.08)',
    vignette: 0.62,
    // Raum-Look (art-director 17./18.12.2026, Farbton/Helligkeit nachgerechnet; T2 Teil 3: Platten frei geteilt, Hindernisse ~12 % heller)
    look: {
      floor: {
        split: 'free', big: 270, small: 75, band: 520, curve: 1.3, skew: 1.1, chips: 0.35, round: 0.28,
        colors: ['#2a2030', '#30252f', '#382c36', '#433641'], vary: 0.09, // T2 Teil 3c: etwas mehr Tonvariation (vorher 0,06)
        joint: '#120d13', jointWidth: [2, 4.5], calm: 0.6, light: '#5a4a58', shadow: '#0e090e', bevel: [0.35, 0.95],
        mottle: 0.12, cracks: 0.18,
        accent: { kind: 'vein', color: '#8a2a5e', core: '#e0a0c8', width: 3, alpha: 0.35, coreAlpha: 0.22, share: 0.07, edge: true },
      },
      // Lava (Graben): einzige orange Fläche; hellster Punkt Y 44,9 % (Kern 0,92 über mid, nachgemessen 18.12.2026 nach Stilblatt 15:
      // 17,6 Punkte unter dem Warnrand) – hotAlpha nie über 0,92 (bei 1,0 wären es 47,1 %). Schein Magenta, sehr dezent (Wunsch Nutzer)
      lava: {
        core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8,
        hotAlpha: [0.80, 0.92], hz: 0.5, // Kern-Puls 0,5 Hz (+ Flimmern 0,7/1,1 Hz je ±4 %)
        glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60,
      },
      // Hindernisse: Oberseite ≥ 15 Y-Punkte über der hellsten Platte (23,2 %), Kantenring, dunkle Kontur, Schatten (Stilblatt 13)
      ob: {
        pillarTop: '#796777', pillarSide: '#534553', pillarEdge: '#9b8998', brazierRim: '#796777',
        rockTop: '#746979', rockSide: '#4e4453', rockEdge: '#96889d',
        slabTop: '#6c5d6e', slabSide: '#403546', slabEdge: '#88798a',
        anvil: '#777080', anvilEdge: '#9b94a8', outline: '#0e090e', shadow: '#08040a',
      },
      brazierLight: { r: 260, alpha: 0.10 }, // Lichtinsel je Kohlebecken (rosa), live unter Gräben und Hindernissen
      // Rand: Felsmasse außen (jag = Zacken, inset = so weit darf sie ins Feld), Deko nur im Randband
      edge: { mass: '#1c151d', massEdge: '#3e3340', boulder: '#3e3340', boulderEdge: '#54445a', jag: 40, inset: 6 },
      deco: {
        rubble: '#2c222c', boulder: '#3e3340', boulderEdge: '#5c4c60', ash: '#4a3a48', lichen: '#484a38',
        band: 200, fade: 420, density: 9, cornerPile: 5,
      },
      mood: { fog: '#4a3a48', vignette: '#0b070b', shaft: '#b8a8d0', cool: '#3a2a6a', center: '#b8a8d0', centerAlpha: 0.06 },
      rune: '#b0629a', runeAlpha: 0.4, // Bodenrunen (Leitform)
      // Lebendiger Raum (T2 Teil 3b, Vibe-Probe B1; ohne vibe malt der Maler wie bisher). Licht von oben links, Schatten nach
      // unten rechts; Glut bleibt Magenta/Rosa (Orange nur in der Lava); nichts pulsiert schneller als 2,3 Hz (Warnung 3 Hz).
      vibe: {
        light: [-0.55, -0.83],                 // Richtung, aus der das Licht kommt (x rechts, y unten)
        shadow: { len: 11, alpha: 0.5 },       // Schattenwurf der Hindernisse in Gegenrichtung (px, Deckkraft)
        metal: { lit: '#7a7482', mid: '#655e6a', dark: '#2c2830', soot: '#0d080d' }, // Kohlebecken (Stahl, Ruß)
        crack: '#9a94a0',                      // Bruchkante der Säulen
        props: { metal: '#4e4856', lit: '#58525f', dark: '#1e1820', wood: '#3a2a2c', slag: '#2a1f26', ash: '#4a3a48', glint: '#d49ac0' }, // glint: kleine Glanzpunkte (≤ 15 %)
        wear: { alpha: 0.4, erase: 0.4, mark: 'stain', color: '#1a1218', edge: '#3a2a30' }, // 4a: Bodenrune abgetreten + Rußfleck
        corners: 0.32,                         // zusätzliche Abdunklung der Ecken (Stimmungsebene)
        lightColor: '#c0609a',                 // Lichtinseln (room.lights)
        pulse: { hz: 0.5, r: 0.06, alpha: 0.15 }, // Lichtschein um Quellen: ± Radius, ± Deckkraft
        overLight: 0.3,                        // Anteil des Lichtscheins, der auch auf Hindernisse fällt
        flicker: { hz: [1.3, 2.3], amp: 0.22 }, // Glut in den Becken (Deckkraft 0,38–0,6)
        flow: { speed: 9, alpha: 0.45 },       // Lava fließt (px/s), Deckkraft der Fließstreifen
        bubble: { every: 1.8, dur: 0.9, r: [8, 15], alpha: 0.6 }, // Blubbern je Lavastück (alle ~every s)
        events: { every: 9, sparks: 16, dust: 12 }, // kleines Ereignis etwa alle every s: Funkenregen aus einem Becken / Staub rieselt
      },
    },
    // Klangkulisse (Web Audio, js/systems/audio.js setAmbience): tiefes Grollen, Knistern, ferne Hammerschläge, Klang beim Betreten
    ambience: {
      drone: { f: [41, 61.5], v: 0.5, lowpass: 170, lfo: 0.07, depth: 0.35 },
      crackle: { rate: 3, f: [2400, 5200], d: [0.015, 0.045], v: 0.09 },
      hammer: { every: [7, 13], hits: [2, 4], gap: 0.6, f: 330, v: 0.2, far: 900 },
      enter: { f: [70, 150], d: 1.1, v: 0.4 },
    },

    rooms: [
      // 1) Ring aus 8 Kohlebecken (Radius 420), Felsen als Deckung, eine Lavarinne bildet die Ostflanke.
      {
        id: 'kohlebeckenRing', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, -200, 60], [600, 300, 55], [0, -600, 65]],
        runes: [[0, 0], [-600, 200], [600, -250], [0, 600]],
        obstacles: [
          { id: 'becken-1', kind: 'brazier', shape: 'circle', x: 420, y: 0, r: 38 },
          { id: 'becken-2', kind: 'brazier', shape: 'circle', x: 297, y: 297, r: 38 },
          { id: 'becken-3', kind: 'brazier', shape: 'circle', x: 0, y: 420, r: 38 },
          { id: 'becken-4', kind: 'brazier', shape: 'circle', x: -297, y: 297, r: 38 },
          { id: 'becken-5', kind: 'brazier', shape: 'circle', x: -420, y: 0, r: 38 },
          { id: 'becken-6', kind: 'brazier', shape: 'circle', x: -297, y: -297, r: 38 },
          { id: 'becken-7', kind: 'brazier', shape: 'circle', x: 0, y: -420, r: 38 },
          { id: 'becken-8', kind: 'brazier', shape: 'circle', x: 297, y: -297, r: 38 },
          { id: 'becken-9', kind: 'brazier', shape: 'circle', x: -800, y: -400, r: 38 },
          { id: 'becken-10', kind: 'brazier', shape: 'circle', x: 760, y: 430, r: 38 },
          { id: 'fels-1', kind: 'rock', shape: 'poly', x: 540, y: -540, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-2', kind: 'rock', shape: 'poly', x: -650, y: 430, smooth: 1,
            points: [[-58, -10], [-40, -44], [-6, -60], [34, -50], [58, -18], [56, 22], [30, 52], [-14, 56], [-48, 34]] },
          { id: 'fels-3', kind: 'rock', shape: 'poly', x: -340, y: -565, smooth: 1,
            points: [[20, -48], [46, -20], [44, 24], [14, 50], [-26, 44], [-48, 16], [-42, -28], [-14, -50]] },
          { id: 'fels-4', kind: 'rock', shape: 'poly', x: 300, y: 560, smooth: 1,
            points: [[-38, -8], [-22, -34], [14, -38], [40, -12], [34, 24], [2, 38], [-30, 28]] },
          { id: 'lava-ost', kind: 'lava', shape: 'poly', x: 910, y: -150, smooth: 2,
            points: [[-65, -330], [45, -340], [85, -200], [90, -40], [75, 110], [50, 250], [-40, 330],
              [-95, 230], [-110, 60], [-105, -100], [-95, -240]] },
        ],
        // Setzstücke (nur Deko, keine Kollision): Spuren eines Kampfes am Kohlebecken-Ring
        props: [
          // Westen: ein Becken kippte um, die Asche zieht sich über den Boden, Klingen und Kohle liegen verstreut
          { id: 'setz-becken-gekippt', kind: 'tippedBrazier', x: -960, y: 60, rot: 200, s: 1.1 },
          { id: 'setz-aschespur', kind: 'ashTrail', x: -840, y: 150, rot: 15, s: 1 },
          { id: 'setz-kohle-west', kind: 'coalPile', x: -1020, y: -110, rot: 0, s: 1 },
          { id: 'setz-klinge-west', kind: 'blade', x: -790, y: -20, rot: 70, s: 1 },
          { id: 'setz-schlacke-west', kind: 'slag', x: -1030, y: 230, rot: 30, s: 1 },
          // Südosten: hier wurde zuletzt gekämpft – zwei zerbrochene Klingen, Schlacke und ein Kohlehaufen
          { id: 'setz-schlacke-ost', kind: 'slag', x: 1040, y: 560, rot: 100, s: 1 },
          { id: 'setz-klinge-ost-1', kind: 'blade', x: 930, y: 690, rot: 110, s: 1 },
          { id: 'setz-klinge-ost-2', kind: 'blade', x: 1090, y: 690, rot: 250, s: 0.9 },
          { id: 'setz-kohle-ost', kind: 'coalPile', x: 1085, y: 440, rot: 0, s: 1.1 },
          // Süden: verlorene Kohle und Schlacke am Rand
          { id: 'setz-kohle-sued', kind: 'coalPile', x: -120, y: 690, rot: 0, s: 1 },
          { id: 'setz-schlacke-sued', kind: 'slag', x: 20, y: 690, rot: 200, s: 0.9 },
        ],
        // Lichtinseln als Blickfang (bei den Gruppen und an der Lava)
        lights: [
          { id: 'licht-west', x: -900, y: -190, r: 150, alpha: 0.18 },
          { id: 'licht-suedost', x: 1010, y: 600, r: 160, alpha: 0.18 },
          { id: 'licht-lava', x: 860, y: -120, r: 200, alpha: 0.14 },
        ],
        // Farbstimmung: etwas wärmer-magenta
        mood: { tint: 'rgba(150, 60, 140, 0.07)', vignette: 0.6 },
      },
      // 2) Zwei Plattenwände (Höhe 70) bilden drei Streifen (Mitte 450 px hoch), je 2 Durchgänge (260 px);
      //    in den Außenstreifen teilt je eine Lavarinne den Streifen in zwei Gassen (je ≈ 200 px).
      {
        id: 'plattenflure', purpose: 'choke', w: 2600, h: 1600, start: [0, 0],
        shafts: [[-700, 0, 60], [700, -100, 55], [900, 650, 65]],
        runes: [[0, 0], [-900, -545], [900, 545], [-900, 0]],
        obstacles: [
          // obere Wand (y = −260): Durchgänge bei x −620…−360 und 360…620
          { id: 'wand-n1', kind: 'slab', shape: 'rect', x: -850, y: -260, w: 460, h: 70 },
          { id: 'wand-n2', kind: 'slab', shape: 'rect', x: 0, y: -260, w: 720, h: 70 },
          { id: 'wand-n3', kind: 'slab', shape: 'rect', x: 850, y: -260, w: 460, h: 70 },
          // untere Wand (y = +260): Durchgänge bei x −300…−40 und 620…880
          { id: 'wand-s1', kind: 'slab', shape: 'rect', x: -690, y: 260, w: 780, h: 70 },
          { id: 'wand-s2', kind: 'slab', shape: 'rect', x: 290, y: 260, w: 660, h: 70 },
          { id: 'wand-s3', kind: 'slab', shape: 'rect', x: 980, y: 260, w: 200, h: 70 },
          // Lavarinnen (Mitte y = ±545), Felsen an den Enden der Außenstreifen
          { id: 'lava-nord', kind: 'lava', shape: 'poly', x: 0, y: -555, smooth: 2,
            points: [[-340, -42], [-200, -48], [0, -55], [200, -48], [340, -42], [352, 0],
              [340, 42], [200, 48], [0, 58], [-200, 48], [-340, 42], [-352, 0]] },
          { id: 'lava-sued', kind: 'lava', shape: 'poly', x: -250, y: 555, smooth: 2,
            points: [[-340, -42], [-200, -48], [0, -55], [200, -48], [340, -42], [352, 0],
              [340, 42], [200, 48], [0, 58], [-200, 48], [-340, 42], [-352, 0]] },
          { id: 'fels-1', kind: 'rock', shape: 'poly', x: -650, y: -545, smooth: 1,
            points: [[10, -58], [44, -40], [60, -6], [50, 34], [18, 58], [-22, 56], [-52, 30], [-56, -14], [-34, -48]] },
          { id: 'fels-2', kind: 'rock', shape: 'poly', x: 650, y: -545, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-3', kind: 'rock', shape: 'poly', x: 650, y: 545, smooth: 1,
            points: [[-58, -10], [-40, -44], [-6, -60], [34, -50], [58, -18], [56, 22], [30, 52], [-14, 56], [-48, 34]] },
          { id: 'fels-4', kind: 'rock', shape: 'poly', x: -900, y: 545, smooth: 1,
            points: [[20, -48], [46, -20], [44, 24], [14, 50], [-26, 44], [-48, 16], [-42, -28], [-14, -50]] },
        ],
      },
      // 3) Sechs Säulen im Sechseck (Radius 460) zum Umlaufen, dazu zwei Lavabecken außen (auch um sie lässt sich laufen).
      {
        id: 'saeulenhalle', purpose: 'circle', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-300, -250, 60], [350, 200, 55], [-200, 620, 65]],
        runes: [[0, 0], [-900, 600], [900, -500]],
        obstacles: [
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: 460, y: 0, r: 42 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: 230, y: 398, r: 42 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: -230, y: 398, r: 42 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: -460, y: 0, r: 42 },
          { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -230, y: -398, r: 42 },
          { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: 230, y: -398, r: 42 },
          { id: 'lava-west', kind: 'lava', shape: 'poly', x: -830, y: -320, smooth: 2,
            points: [[-140, -30], [-110, -80], [-50, -105], [30, -100], [100, -70], [140, -20],
              [120, 40], [60, 85], [-30, 100], [-100, 70]] },
          { id: 'lava-ost', kind: 'lava', shape: 'poly', x: 830, y: 300, smooth: 2,
            points: [[-130, -60], [-70, -100], [20, -110], [100, -80], [135, -20], [110, 50],
              [40, 100], [-50, 100], [-110, 60], [-140, 0]] },
          { id: 'fels-1', kind: 'rock', shape: 'poly', x: 700, y: -420, smooth: 1,
            points: [[10, -58], [44, -40], [60, -6], [50, 34], [18, 58], [-22, 56], [-52, 30], [-56, -14], [-34, -48]] },
          { id: 'fels-2', kind: 'rock', shape: 'poly', x: -700, y: 420, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-3', kind: 'rock', shape: 'poly', x: 0, y: 580, smooth: 1,
            points: [[-38, -8], [-22, -34], [14, -38], [40, -12], [34, 24], [2, 38], [-30, 28]] },
          { id: 'fels-4', kind: 'rock', shape: 'poly', x: 0, y: -580, smooth: 1,
            points: [[8, -38], [34, -22], [38, 14], [12, 40], [-24, 34], [-38, 2], [-28, -30]] },
        ],
      },
    ],

    // Runde Schmiede: 4 Eckblöcke (r 420) machen die Halle rund, Esse in der Mitte (Deko, begehbar), Lavarinne
    // (Mittellinie Radius 600, Breite ≈ 70) aus 4 Bögen mit 4 Lücken auf den Achsen (≈ 310 px), 4 Ambosse auf den Diagonalen.
    bossArena: {
      id: 'schmiede', purpose: 'circle', w: 2000, h: 2000, start: [0, 0], rim: 940,
      shafts: [[-400, -300, 60], [500, 200, 55], [600, -500, 60]],
      runes: [[0, -700], [0, 700], [-700, 0], [700, 0]],
      obstacles: [
        { id: 'ecke-so', kind: 'corner', shape: 'circle', x: 1000, y: 1000, r: 420 },
        { id: 'ecke-sw', kind: 'corner', shape: 'circle', x: -1000, y: 1000, r: 420 },
        { id: 'ecke-nw', kind: 'corner', shape: 'circle', x: -1000, y: -1000, r: 420 },
        { id: 'ecke-no', kind: 'corner', shape: 'circle', x: 1000, y: -1000, r: 420 },
        { id: 'amboss-so', kind: 'anvil', shape: 'rect', x: 184, y: 184, w: 90, h: 60 },
        { id: 'amboss-sw', kind: 'anvil', shape: 'rect', x: -184, y: 184, w: 90, h: 60 },
        { id: 'amboss-nw', kind: 'anvil', shape: 'rect', x: -184, y: -184, w: 90, h: 60 },
        { id: 'amboss-no', kind: 'anvil', shape: 'rect', x: 184, y: -184, w: 90, h: 60 },
        { id: 'lava-so', kind: 'lava', shape: 'poly', x: 424, y: 424, smooth: 2,
          points: [[156, -269], [183, -238], [120, -97], [25, 25], [-97, 120], [-238, 183], [-269, 156],
            [-259, 116], [-133, 60], [-25, -25], [60, -133], [116, -259]] },
        { id: 'lava-sw', kind: 'lava', shape: 'poly', x: -424, y: 424, smooth: 2,
          points: [[269, 156], [238, 183], [97, 120], [-25, 25], [-120, -97], [-183, -238], [-156, -269],
            [-116, -259], [-60, -133], [25, -25], [133, 60], [259, 116]] },
        { id: 'lava-nw', kind: 'lava', shape: 'poly', x: -424, y: -424, smooth: 2,
          points: [[-156, 269], [-183, 238], [-120, 97], [-25, -25], [97, -120], [238, -183], [269, -156],
            [259, -116], [133, -60], [25, 25], [-60, 133], [-116, 259]] },
        { id: 'lava-no', kind: 'lava', shape: 'poly', x: 424, y: -424, smooth: 2,
          points: [[-269, -156], [-238, -183], [-97, -120], [25, -25], [120, 97], [183, 238], [156, 269],
            [116, 259], [60, 133], [-25, 25], [-133, -60], [-259, -116]] },
      ],
      // T2 Teil 4b: Andockpunkte für das Muster „Lavaflut“ (Pyrkarun Phase 3): 8 Basaltinseln r 130 auf Radius 780 alle 45°
      // (noch unsichtbar, kind 'spot'); sicher sind die Inseln + Mitte r 300. Test: Inseln berühren weder Lava noch Eckblöcke.
      marks: [
        { id: 'basaltinsel-1', kind: 'spot', shape: 'circle', x: 780, y: 0, r: 130 },
        { id: 'basaltinsel-2', kind: 'spot', shape: 'circle', x: 552, y: 552, r: 130 },
        { id: 'basaltinsel-3', kind: 'spot', shape: 'circle', x: 0, y: 780, r: 130 },
        { id: 'basaltinsel-4', kind: 'spot', shape: 'circle', x: -552, y: 552, r: 130 },
        { id: 'basaltinsel-5', kind: 'spot', shape: 'circle', x: -780, y: 0, r: 130 },
        { id: 'basaltinsel-6', kind: 'spot', shape: 'circle', x: -552, y: -552, r: 130 },
        { id: 'basaltinsel-7', kind: 'spot', shape: 'circle', x: 0, y: -780, r: 130 },
        { id: 'basaltinsel-8', kind: 'spot', shape: 'circle', x: 552, y: -552, r: 130 },
        // T4 A1: Schmelzzyklus Pyrkarun je Amboss-Stelle – Lava-Pfütze r 130 und Basaltblock (Fels r 80 → Polygon ≈ r 60, roomPainter
        // markDef). Bilder werden beim Raumbau vorgewärmt; die Achsenlücken des Lavakanals (Radius 600) berühren sie nie.
        { id: 'schmelze-so', kind: 'spot', shape: 'circle', x: 184, y: 184, r: 130, becomes: 'lava' },
        { id: 'schmelze-sw', kind: 'spot', shape: 'circle', x: -184, y: 184, r: 130, becomes: 'lava' },
        { id: 'schmelze-nw', kind: 'spot', shape: 'circle', x: -184, y: -184, r: 130, becomes: 'lava' },
        { id: 'schmelze-no', kind: 'spot', shape: 'circle', x: 184, y: -184, r: 130, becomes: 'lava' },
        { id: 'basalt-so', kind: 'spot', shape: 'circle', x: 184, y: 184, r: 80, becomes: 'rock' },
        { id: 'basalt-sw', kind: 'spot', shape: 'circle', x: -184, y: 184, r: 80, becomes: 'rock' },
        { id: 'basalt-nw', kind: 'spot', shape: 'circle', x: -184, y: -184, r: 80, becomes: 'rock' },
        { id: 'basalt-no', kind: 'spot', shape: 'circle', x: 184, y: -184, r: 80, becomes: 'rock' },
      ],
      // Esse in der Mitte (flach, keine Kollision)
      deco: [{ kind: 'forge', x: 0, y: 0, r: 150 }],
      // Setzstücke (nur Deko, keine Kollision): der Arbeitsplatz des Schmieds
      props: [
        // Norden: Amboss mit Zange und Hammer, daneben Ketten, Barren und ein Löscheimer
        { id: 'setz-amboss', kind: 'anvil', x: -120, y: -830, rot: -8, s: 1 },
        { id: 'setz-zange', kind: 'tongs', x: -60, y: -858, rot: 35, s: 1 },
        { id: 'setz-hammer', kind: 'hammer', x: -190, y: -800, rot: 120, s: 1 },
        { id: 'setz-kette-1', kind: 'chains', x: -245, y: -812, rot: 20, s: 1 },
        { id: 'setz-barren-nord', kind: 'ingots', x: 40, y: -840, rot: 10, s: 1 },
        { id: 'setz-eimer-nord', kind: 'bucket', x: 110, y: -805, rot: 0, s: 1 },
        // Südwestecke: Lager mit Schlacke, Kohle, Barren und Löscheimer
        { id: 'setz-schlacke', kind: 'slag', x: -600, y: 600, rot: 40, s: 1 },
        { id: 'setz-kohle', kind: 'coalPile', x: -520, y: 670, rot: 0, s: 1 },
        { id: 'setz-eimer-sw', kind: 'bucket', x: -690, y: 520, rot: 0, s: 1.1 },
        { id: 'setz-barren-sw', kind: 'ingots', x: -560, y: 540, rot: 300, s: 1 },
        { id: 'setz-kette-2', kind: 'chains', x: -720, y: 430, rot: 80, s: 1.1 },
      ],
      // Lichtinseln als Blickfang (an den Gruppen und an der Lava)
      lights: [
        { id: 'licht-nord', x: -60, y: -800, r: 170, alpha: 0.2 },
        { id: 'licht-suedwest', x: -600, y: 600, r: 190, alpha: 0.18 },
        { id: 'licht-lava', x: 560, y: -250, r: 150, alpha: 0.14 },
      ],
      // Farbstimmung: dunkler und schwerer
      mood: { tint: 'rgba(100, 40, 130, 0.08)', vignette: 0.68 },
    },
  };

  // ===================== B2 Flutsaal (Wasser) – kalt-grün, Wasser ist eigener Graben (≤ 197°, nie violett wie Kristall) =====================
  const flut = {
    palette: {
      floor: '#1d3a40', slab: '#234349', wall: '#102428', vein: '#4fa8a0', core: '#9fe8d0',
      coal: '#0b1a1e', coal2: '#102428', background: '#040d10',
    },
    wall: { thickness: 56 },
    light: { color: '#9fe8d0', alpha: [0.08, 0.13], hz: 0.5, flicker: 0.08 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.5 },
    particles: [
      { kind: 'mote', count: 24, colors: ['#4fa8a0', '#9fe8d0'] }, // Blasen
    ],
    tint: 'rgba(79, 168, 160, 0.05)',
    vignette: 0.6,
    look: {
      floor: {
        split: 'axis', big: 300, small: 95, band: 520, curve: 1.3, chips: 0.2, round: 0.08,
        colors: ['#1a3338', '#1d3a40', '#234349', '#2a4f52'], vary: 0.05,
        joint: '#0b1a1e', jointWidth: [2, 4.5], calm: 0.6, light: '#3e6a70', shadow: '#050e11', bevel: [0.35, 0.9],
        mottle: 0.1, cracks: 0.12,
        accent: { kind: 'wet', color: '#4fa8a0', width: 2, alpha: 0.22, share: 0.14, edge: true }, // nasse Fugen
      },
      water: {
        deep: '#05202a', mid: '#0b3646', rim: '#2a8496', lip: '#477a80', caustic: '#4fa8a0', // 3c: hellere Wasserkante
        causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50,
      },
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      fall: { speed: 140, alpha: 0.5 },            // Wasserfall-Bänder (Schaum läuft, kein Pulsen)
      causticPool: { r: 200, alpha: 0.10, hz: 0.25 }, // Kaustik unter den Lichtstrahlen
      grill: '#3e6a70',                             // Gitterrost der Bossarena
      ob: {
        pillarTop: '#5e7f86', pillarSide: '#3a555c', pillarEdge: '#6f9399', brazierRim: '#5e7f86',
        rockTop: '#5a7a7c', rockSide: '#385458', rockEdge: '#6b9094',
        slabTop: '#58797f', slabSide: '#36505a', slabEdge: '#668b92',
        anvil: '#58797f', anvilEdge: '#668b92', outline: '#020a0c', shadow: '#01070a',
      },
      edge: { mass: '#0a181b', massEdge: '#1c3a40', boulder: '#24454c', boulderEdge: '#3a6a72', jag: 40, inset: 6 },
      deco: {
        rubble: '#1a3338', boulder: '#24454c', boulderEdge: '#3a6a72', ash: '#0b3646', lichen: '#2f5a4e',
        band: 200, fade: 420, density: 8, cornerPile: 4,
      },
      mood: { fog: '#1f5a68', vignette: '#040d10', shaft: '#9fe8d0', cool: null, center: '#4fa8a0', centerAlpha: 0.05 },
      rune: '#9fe8d0', runeAlpha: 0.35,
      // Lebendiger Raum (T2 Teil 3c, art-director 18.12.2026): Becken mit Steinrand und Schatten aufs Wasser, Algensaum an den Säulen,
      // Kaustik treibt, Tropfen ziehen Ringe (unter Lichtstrahlen und auf dem Wasser); kühles Türkislicht, nie warm
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 11, alpha: 0.45 },
        metal: { lit: '#6f9399', mid: '#58797f', dark: '#1a3338', soot: '#050e11' }, // Pflichtwerte (B2 hat keine Kohlebecken)
        crack: '#74999f',
        props: { metal: '#4a6468', lit: '#4e6c70', dark: '#11262b', wood: '#4a4030', slag: '#1a2e30', ash: '#3a5458', accent: '#2f5a48', shell: '#4c6a6e', glint: '#9fd8cc' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'ring', color: '#0b1c20', edge: '#3a6a70' }, // 4a: Bodenrune abgetreten + Pfützenrand
        corners: 0.28,
        lightColor: '#4fb8b0',
        pulse: { hz: 0.35, r: 0.05, alpha: 0.12 },
        overLight: 0.3,
        flicker: { hz: [0.6, 1.0], amp: 0.1 },
        growth: { color: '#2f5a48', alpha: 0.6, side: 0 },          // Algensaum rundum an der Wasserlinie der Säulen
        curb: { w: 10, color: '#56787c', lit: '#8ab0b4' },          // Steinrand der Becken (innen an der Kante = Kollision)
        drift: 5,                                                   // Kaustik treibt (px)
        ripple: { every: 1.6, dur: 1.0, r: [10, 24], alpha: 0.35, color: '#9fe8d0' }, // Tropfen-Ringe auf dem Wasser
        events: { every: 7, kinds: ['drip', 'drip', 'dust'], drips: 4, dripColor: '#9fe8d0', dust: 10 },
      },
    },
    // Klangkulisse: fernes Rauschen und Tropfen (Gruppe „Umgebung“)
    ambience: {
      wash: { f: 520, q: 0.6, v: 0.16, lfo: 0.06, depth: 0.4 },
      drip: { every: [1.2, 3.5], hits: [1, 2], gap: 0.35, f: 1100, f1: 1700, d: 0.12, v: 0.1, wave: 'sine', noise: 0, partial: 0, near: true },
      enter: { f: [180, 120], d: 1.2, v: 0.25 },
    },
    rooms: [
      // 1) Vier Wasserbecken (500×220) in den Ecken, dazwischen zwei Inselplatten (Durchgang 200 px) und vier Säulen als Deckung.
      {
        id: 'beckenInseln', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, 0, 60], [500, 100, 55], [0, -300, 65]],
        runes: [[0, 0], [-600, 0], [600, 0], [0, 250]],
        obstacles: [
          { id: 'becken-nw', kind: 'water', shape: 'poly', x: -640, y: -400, smooth: 2,
            points: [[-250, -55], [-170, -110], [170, -110], [250, -55], [250, 55], [170, 110], [-170, 110], [-250, 55]] },
          { id: 'becken-no', kind: 'water', shape: 'poly', x: 640, y: -400, smooth: 2,
            points: [[-250, -55], [-170, -110], [170, -110], [250, -55], [250, 55], [170, 110], [-170, 110], [-250, 55]] },
          { id: 'becken-sw', kind: 'water', shape: 'poly', x: -640, y: 400, smooth: 2,
            points: [[-250, -55], [-170, -110], [170, -110], [250, -55], [250, 55], [170, 110], [-170, 110], [-250, 55]] },
          { id: 'becken-so', kind: 'water', shape: 'poly', x: 640, y: 400, smooth: 2,
            points: [[-250, -55], [-170, -110], [170, -110], [250, -55], [250, 55], [170, 110], [-170, 110], [-250, 55]] },
          { id: 'platte-w', kind: 'slab', shape: 'rect', x: -900, y: 0, w: 140, h: 180 },
          { id: 'platte-o', kind: 'slab', shape: 'rect', x: 900, y: 0, w: 140, h: 180 },
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: 330, y: -90, r: 44 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: -330, y: 90, r: 44 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: 0, y: -480, r: 44 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: 0, y: 480, r: 44 },
        ],
        // Setzstücke (nur Deko): Strandgut in den Ecken, an den Säulen und neben den Inselplatten (nie an den Becken-Engstellen)
        props: [
          // Norden: Netz und Algen zwischen Säule und Becken
          { id: 'setz-netz-nord', kind: 'net', x: 250, y: -680, rot: 20, s: 1 },
          { id: 'setz-algen-nord', kind: 'algae', x: -290, y: -680, rot: 90, s: 1 },
          // Süden: zwei Muschelhaufen
          { id: 'setz-muscheln-sued-1', kind: 'shells', x: -250, y: 700, rot: 130, s: 1 },
          { id: 'setz-muscheln-sued-2', kind: 'shells', x: 300, y: 700, rot: 60, s: 1 },
          // Ecken: zerbrochenes Fass, angeschwemmtes Netz, Algen, Muscheln
          { id: 'setz-fass-nw', kind: 'barrel', x: -1070, y: -675, rot: 40, s: 1 },
          { id: 'setz-netz-ne', kind: 'net', x: 1070, y: -680, rot: 200, s: 1 },
          { id: 'setz-algen-sw', kind: 'algae', x: -1070, y: 680, rot: 300, s: 1 },
          { id: 'setz-muscheln-se', kind: 'shells', x: 1050, y: 690, rot: 15, s: 1 },
          // Westen: Muscheln neben der Inselplatte
          { id: 'setz-muscheln-west', kind: 'shells', x: -740, y: 40, rot: 250, s: 1 },
        ],
        // Lichtinseln über den Beckenrändern und der Nordsäule
        lights: [
          { id: 'licht-becken-nw', x: -640, y: -400, r: 200, alpha: 0.16 },
          { id: 'licht-becken-so', x: 640, y: 400, r: 200, alpha: 0.16 },
          { id: 'licht-saeule-nord', x: 0, y: -480, r: 160, alpha: 0.14 },
        ],
        // Farbstimmung: kühles Türkis
        mood: { tint: 'rgba(79, 168, 160, 0.06)', vignette: 0.58 },
      },
      // 2) Drei Wasserfälle an der Nordwand mit je einem Becken darunter; zwei lange Wasserrinnen (Breite 70) bilden
      //    versetzte Gassen (Mittelgang 390 px, Öffnungen 640 px, Engstelle Rinne–Becken 185 px).
      {
        id: 'wasserfallGasse', purpose: 'choke', w: 2400, h: 1700, start: [0, 0],
        shafts: [[-700, 300, 60], [700, -350, 55], [0, 0, 65]],
        runes: [[0, 0], [-450, -540], [450, -540], [0, 560]],
        obstacles: [
          { id: 'becken-1', kind: 'water', shape: 'poly', x: -700, y: -540, smooth: 2,
            points: [[-200, -30], [-140, -90], [140, -90], [200, -30], [200, 30], [140, 90], [-140, 90], [-200, 30]] },
          { id: 'becken-2', kind: 'water', shape: 'poly', x: 0, y: -540, smooth: 2,
            points: [[-200, -30], [-140, -90], [140, -90], [200, -30], [200, 30], [140, 90], [-140, 90], [-200, 30]] },
          { id: 'becken-3', kind: 'water', shape: 'poly', x: 700, y: -540, smooth: 2,
            points: [[-200, -30], [-140, -90], [140, -90], [200, -30], [200, 30], [140, 90], [-140, 90], [-200, 30]] },
          { id: 'rinne-nord', kind: 'water', shape: 'poly', x: -220, y: -230, smooth: 2,
            points: [[-780, -12], [-740, -35], [740, -35], [780, -12], [780, 12], [740, 35], [-740, 35], [-780, 12]] },
          { id: 'rinne-sued', kind: 'water', shape: 'poly', x: 200, y: 230, smooth: 2,
            points: [[-800, -12], [-760, -35], [760, -35], [800, -12], [800, 12], [760, 35], [-760, 35], [-800, 12]] },
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: -500, y: 560, r: 44 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: 500, y: 560, r: 44 },
        ],
        deco: [
          { id: 'fall-1', kind: 'fall', x: -700, y: -780, w: 120, h: 200 },
          { id: 'fall-2', kind: 'fall', x: 0, y: -780, w: 120, h: 200 },
          { id: 'fall-3', kind: 'fall', x: 700, y: -780, w: 120, h: 200 },
        ],
        // Setzstücke (nur Deko): Strandgut im ruhigen Süden und an den Seitenwänden, nie in den Gassen
        props: [
          // Süden: Fass und Netz zwischen den Säulen
          { id: 'setz-fass-sued', kind: 'barrel', x: -250, y: 640, rot: 25, s: 1 },
          { id: 'setz-netz-sued', kind: 'net', x: 250, y: 700, rot: 340, s: 1 },
          { id: 'setz-muscheln-sw', kind: 'shells', x: -880, y: 700, rot: 90, s: 1 },
          { id: 'setz-muscheln-so', kind: 'shells', x: 880, y: 690, rot: 200, s: 1 },
          // Seiten: Algen und ein zerbrochenes Fass
          { id: 'setz-algen-ost', kind: 'algae', x: 1060, y: 540, rot: 60, s: 1 },
          { id: 'setz-fass-west', kind: 'barrel', x: -1050, y: 500, rot: 140, s: 1 },
          { id: 'setz-muscheln-nw', kind: 'shells', x: -1090, y: -748, rot: 310, s: 0.9 },
          { id: 'setz-netz-west', kind: 'net', x: -1060, y: 10, rot: 100, s: 1 },
          { id: 'setz-fass-ost', kind: 'barrel', x: 1060, y: -10, rot: 280, s: 1 },
        ],
        // Lichtinseln unter den Wasserfällen und im Süden
        lights: [
          { id: 'licht-fall-west', x: -700, y: -540, r: 200, alpha: 0.16 },
          { id: 'licht-fall-ost', x: 700, y: -540, r: 200, alpha: 0.16 },
          { id: 'licht-sued', x: 0, y: 600, r: 170, alpha: 0.12 },
        ],
        // Farbstimmung: kühles Blaugrün
        mood: { tint: 'rgba(60, 150, 170, 0.07)', vignette: 0.62 },
      },
      // 3) Große Mittelsäule (r 90) zum Umlaufen, zwei kleine Becken außen, zwei Säulen; Start im Westen.
      {
        id: 'mittelsaeule', purpose: 'circle', w: 2400, h: 1600, start: [-560, 0],
        shafts: [[-300, -300, 60], [500, 200, 55], [-700, 500, 65]],
        runes: [[-560, 0], [0, -300], [0, 300], [800, 0]],
        obstacles: [
          { id: 'saeule-mitte', kind: 'pillar', shape: 'circle', x: 0, y: 0, r: 90 },
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: 700, y: 300, r: 44 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: -700, y: -300, r: 44 },
          { id: 'becken-nord', kind: 'water', shape: 'poly', x: 500, y: -450, smooth: 2,
            points: [[-180, -40], [-120, -80], [120, -80], [180, -40], [180, 40], [120, 80], [-120, 80], [-180, 40]] },
          { id: 'becken-sued', kind: 'water', shape: 'poly', x: -500, y: 450, smooth: 2,
            points: [[-180, -40], [-120, -80], [120, -80], [180, -40], [180, 40], [120, 80], [-120, 80], [-180, 40]] },
        ],
        // Setzstücke (nur Deko): Strandgut am Rand, die Mitte um die große Säule bleibt ruhig
        props: [
          { id: 'setz-netz-nw', kind: 'net', x: -1040, y: -560, rot: 10, s: 1 },
          { id: 'setz-algen-west', kind: 'algae', x: -1050, y: 300, rot: 70, s: 1 },
          { id: 'setz-muscheln-nord', kind: 'shells', x: -250, y: -700, rot: 160, s: 1 },
          { id: 'setz-fass-ne', kind: 'barrel', x: 900, y: -675, rot: 35, s: 1 },
          { id: 'setz-muscheln-ost', kind: 'shells', x: 1060, y: -150, rot: 220, s: 1 },
          { id: 'setz-netz-se', kind: 'net', x: 1000, y: 600, rot: 300, s: 1 },
          { id: 'setz-muscheln-sued', kind: 'shells', x: 250, y: 700, rot: 80, s: 1 },
          { id: 'setz-fass-sw', kind: 'barrel', x: -900, y: 675, rot: 120, s: 1 },
          { id: 'setz-algen-ost', kind: 'algae', x: 860, y: -160, rot: 190, s: 1 },
        ],
        // Lichtinseln an den Becken und an der Südostsäule
        lights: [
          { id: 'licht-becken-nord', x: 500, y: -450, r: 200, alpha: 0.16 },
          { id: 'licht-becken-sued', x: -500, y: 450, r: 200, alpha: 0.16 },
          { id: 'licht-saeule-ost', x: 700, y: 300, r: 160, alpha: 0.14 },
        ],
        // Farbstimmung: ruhiges Meergrün
        mood: { tint: 'rgba(70, 160, 150, 0.05)', vignette: 0.6 },
      },
    ],

    // Wasserkuppel: 4 Eckblöcke, Wasserring (Mittellinie Radius 880, Breite 70) aus 4 Bögen mit Lücken auf den Achsen (≈ 336 px),
    // Markierungen für T4: Gitter-Mitte, 5 Inseln (R 560), 5 Gezeitenflächen (R 650), 4 Strudel (R 380, r 105).
    // Wasserkuppel (T2 Teil 3, neu angeordnet): 4 Eckblöcke + Arenarand wie B1. Mitte Gitterrost (Plattform), 5 Inseln (immer begehbar),
    // 5 Gezeitenflächen dazwischen (becomes 'water': T4-Flut), Wasserring aus 4 Bögen auf den Achsen (Mittellinie r 720, Breite 70,
    // je ±18°; 245 px zur Wand, ≥ 397 px zu den Eckblöcken) mit je einem Strudel darin; Ruinen auf den Diagonalen.
    bossArena: {
      id: 'wasserkuppel', purpose: 'circle', w: 2000, h: 2000, start: [0, 0], rim: 940,
      shafts: [[-400, -300, 60], [500, 200, 55], [0, 600, 60]],
      runes: [[0, -300], [-200, 250], [200, 250]],
      obstacles: [
        { id: 'ecke-so', kind: 'corner', shape: 'circle', x: 1000, y: 1000, r: 420 },
        { id: 'ecke-sw', kind: 'corner', shape: 'circle', x: -1000, y: 1000, r: 420 },
        { id: 'ecke-nw', kind: 'corner', shape: 'circle', x: -1000, y: -1000, r: 420 },
        { id: 'ecke-no', kind: 'corner', shape: 'circle', x: 1000, y: -1000, r: 420 },
        { id: 'wasser-1', kind: 'water', shape: 'poly', x: 0, y: 0, smooth: 2,
          points: [[718, -233], [739, -157], [751, -79], [755, 0], [751, 79], [739, 157], [718, 233], [651, 212], [670, 142], [681, 72], [685, 0], [681, -72], [670, -142], [651, -212]] },
        { id: 'wasser-2', kind: 'water', shape: 'poly', x: 0, y: 0, smooth: 2,
          points: [[233, 718], [157, 739], [79, 751], [0, 755], [-79, 751], [-157, 739], [-233, 718], [-212, 651], [-142, 670], [-72, 681], [0, 685], [72, 681], [142, 670], [212, 651]] },
        { id: 'wasser-3', kind: 'water', shape: 'poly', x: 0, y: 0, smooth: 2,
          points: [[-718, 233], [-739, 157], [-751, 79], [-755, 0], [-751, -79], [-739, -157], [-718, -233], [-651, -212], [-670, -142], [-681, -72], [-685, 0], [-681, 72], [-670, 142], [-651, 212]] },
        { id: 'wasser-4', kind: 'water', shape: 'poly', x: 0, y: 0, smooth: 2,
          points: [[-233, -718], [-157, -739], [-79, -751], [0, -755], [79, -751], [157, -739], [233, -718], [212, -651], [142, -670], [72, -681], [0, -685], [-72, -681], [-142, -670], [-212, -651]] },
        // T2 Teil 4b: 4 feste Ruinenpfeiler (Deckung gegen den versteinernden Blick, Merduun) statt der Deko-Ruinen; auf den
        // Diagonalen bei (±480, ±480) statt (±560, ±560), damit ≥ 240 px zu den Eckblöcken bleiben (265 px); nicht auf Gezeitenflächen
        { id: 'ruine-1', kind: 'pillar', shape: 'circle', x: 480, y: 480, r: 50 },
        { id: 'ruine-2', kind: 'pillar', shape: 'circle', x: -480, y: 480, r: 50 },
        { id: 'ruine-3', kind: 'pillar', shape: 'circle', x: -480, y: -480, r: 50 },
        { id: 'ruine-4', kind: 'pillar', shape: 'circle', x: 480, y: -480, r: 50 },
      ],
      marks: [
        { id: 'gitter-mitte', kind: 'platform', shape: 'circle', x: 0, y: 0, r: 220 },
        { id: 'insel-1', kind: 'island', shape: 'circle', x: 0, y: 460, r: 180 },
        { id: 'insel-2', kind: 'island', shape: 'circle', x: -437, y: 142, r: 180 },
        { id: 'insel-3', kind: 'island', shape: 'circle', x: -270, y: -372, r: 180 },
        { id: 'insel-4', kind: 'island', shape: 'circle', x: 270, y: -372, r: 180 },
        { id: 'insel-5', kind: 'island', shape: 'circle', x: 437, y: 142, r: 180 },
        { id: 'gezeit-1', kind: 'tide', shape: 'circle', x: -300, y: 413, r: 120, becomes: ['water', 'rock'] },
        { id: 'gezeit-2', kind: 'tide', shape: 'circle', x: -485, y: -158, r: 120, becomes: ['water', 'rock'] },
        { id: 'gezeit-3', kind: 'tide', shape: 'circle', x: 0, y: -510, r: 120, becomes: ['water', 'rock'] },
        { id: 'gezeit-4', kind: 'tide', shape: 'circle', x: 485, y: -158, r: 120, becomes: ['water', 'rock'] },
        { id: 'gezeit-5', kind: 'tide', shape: 'circle', x: 300, y: 413, r: 120, becomes: ['water', 'rock'] },
        { id: 'strudel-1', kind: 'whirl', shape: 'circle', x: 720, y: 0, r: 60 },
        { id: 'strudel-2', kind: 'whirl', shape: 'circle', x: 0, y: 720, r: 60 },
        { id: 'strudel-3', kind: 'whirl', shape: 'circle', x: -720, y: 0, r: 60 },
        { id: 'strudel-4', kind: 'whirl', shape: 'circle', x: 0, y: -720, r: 60 },
      ],
      // Setzstücke (nur Deko): Strandgut außerhalb des Wasserrings; die Ränder an den Achsen bleiben frei (Engstellen zur Wand)
      props: [
        // Westen und Osten: Netz und Muscheln neben den Ringenden
        { id: 'setz-netz-west', kind: 'net', x: -810, y: -250, rot: 15, s: 0.9 },
        { id: 'setz-algen-ost', kind: 'algae', x: 810, y: -250, rot: 120, s: 0.9 },
        { id: 'setz-muscheln-ost', kind: 'shells', x: 800, y: 260, rot: 200, s: 1 },
        // (4b: Fass im Nordosten und Algen im Nordwesten entfernt – standen neben den Ruinenpfeilern im Durchgang)
        // Süden: ein Muschelhaufen auf der Südinsel (4b: die beiden seitlichen lagen zwischen Ruinenpfeiler und Wasserring)
        { id: 'setz-muscheln-sued', kind: 'shells', x: 0, y: 560, rot: 90, s: 1 },
      ],
      // Lichtinseln auf den Inseln (links und rechts) und im Süden
      lights: [
        { id: 'licht-insel-west', x: -437, y: 142, r: 200, alpha: 0.18 },
        { id: 'licht-insel-ost', x: 437, y: 142, r: 200, alpha: 0.18 },
        { id: 'licht-sued', x: 0, y: 460, r: 170, alpha: 0.16 },
      ],
      // Farbstimmung: tiefes Blau
      mood: { tint: 'rgba(40, 110, 160, 0.08)', vignette: 0.66 },
    },
  };

  // ===================== B3 Wurzelgewölbe (Erde) – OLIVGRAU, nie braun (Braun 20–35° = Gefahrbereich) =====================
  const wurzel = {
    palette: {
      floor: '#34362c', slab: '#3b3d31', wall: '#22241c', vein: '#4f6b3a', core: '#d4d6b4',
      coal: '#14160f', coal2: '#22241c', background: '#080906',
    },
    wall: { thickness: 56 },
    light: { color: '#d4d6b4', alpha: [0.07, 0.12], hz: 0.8, flicker: 0.1 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.8 },
    particles: [
      { kind: 'mote', count: 26, colors: ['#5a5c46', '#7a7c64'] }, // Staub
    ],
    tint: 'rgba(79, 107, 58, 0.05)',
    vignette: 0.62,
    look: {
      floor: {
        split: 'free', big: 360, small: 85, band: 520, curve: 1.3, skew: 1.1, chips: 0.35, round: 0.2,
        colors: ['#2e3028', '#34362c', '#3b3d31', '#444636'], vary: 0.05,
        joint: '#14160f', jointWidth: [2, 4.5], calm: 0.6, light: '#5a5c46', shadow: '#0c0e08', bevel: [0.35, 0.95],
        mottle: 0.12, cracks: 0.2,
        accent: { kind: 'moss', color: '#4f6b3a', light: '#5f7d44', alpha: 0.6, share: 0.24, edge: true }, // Moosfugen (≤ 0,7)
      },
      chasm: { deep: '#040503', rim: '#14160f', lip: '#5a5c46' },
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      water: { deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 },
      ob: {
        pillarTop: '#727664', pillarSide: '#4a4d3e', pillarEdge: '#889070', brazierRim: '#727664',
        rockTop: '#70725e', rockSide: '#484a3a', rockEdge: '#868a70',
        slabTop: '#6c705a', slabSide: '#3c3e30', slabEdge: '#7e8268',
        rootTop: '#64764a', rootSide: '#3c4a2c', rootEdge: '#7e9462', // Wurzel kühles Oliv 88° (3c; vorher Senf #7a7240), ≥ 15 Y-Punkte über dem Boden
        anvil: '#6c705a', anvilEdge: '#7e8268', outline: '#0c0e08', shadow: '#060704',
      },
      edge: { mass: '#181a12', massEdge: '#34382a', boulder: '#3a3e30', boulderEdge: '#565a46', jag: 46, inset: 6 },
      deco: {
        rubble: '#2e3028', boulder: '#3a3e30', boulderEdge: '#565a46', ash: '#444636', lichen: '#4f6b3a',
        band: 220, fade: 440, density: 10, cornerPile: 6,
      },
      mood: { fog: '#444636', vignette: '#080906', shaft: '#d4d6b4', cool: null, center: '#d4d6b4', centerAlpha: 0.04 },
      rune: '#d4d6b4', runeAlpha: 0.38,
      // Lebendiger Raum (T2 Teil 3c): Moos auf der Lichtseite von Säulen und Felsen, Staub rieselt, Glühwürmchen in den Lichtinseln
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 12, alpha: 0.55 },
        metal: { lit: '#889070', mid: '#6c705a', dark: '#22241c', soot: '#0c0e08' }, // Pflichtwerte (keine Kohlebecken)
        crack: '#8a9274',
        props: { metal: '#4c5252', lit: '#5c625e', dark: '#171a12', wood: '#4a4228', slag: '#2a2c20', ash: '#3e4030', root: '#4a5a36', cap: '#5a5470', glint: '#a89a5c' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'scratch', color: '#1c1e14' }, // 4a: Bodenrune abgetreten + Kratzer
        corners: 0.34,
        lightColor: '#a8c070',
        pulse: { hz: 0.3, r: 0.04, alpha: 0.1 },
        overLight: 0.3,
        flicker: { hz: [0.6, 1.0], amp: 0.1 },
        growth: { color: '#4f6b3a', alpha: 0.7, side: 1 },          // Moos auf der Lichtseite
        motes: { n: 6, r: 7, color: '#a8d080', core: '#d4e8b0', alpha: 0.45, hz: 0.6, speed: 0.35 }, // Glühwürmchen je Lichtinsel
        events: { every: 6, kinds: ['dust'], dust: 16, dustColor: '#7a7c64' },
      },
    },
    // Klangkulisse: tiefes Erdgrollen, Erde rieselt (Knistern tief), Wurzeln knarzen
    ambience: {
      drone: { f: [38, 57], v: 0.3, lowpass: 140, lfo: 0.05, depth: 0.3 },
      crackle: { rate: 1.2, f: [600, 1800], d: [0.04, 0.12], v: 0.07 },
      creak: { every: [6, 12], hits: [1, 2], gap: 0.9, f: 95, f1: 70, d: 0.9, v: 0.12, wave: 'sawtooth', noise: 0.3, partial: 0 },
      enter: { f: [60, 110], d: 1.2, v: 0.3 },
    },
    rooms: [
      // 1) Säulenfeld: 10 Säulen in drei versetzten Reihen (Deckung gegen Fernkampf), Abstände ≥ 390 px, Engstelle Säule–Wand 196 px.
      {
        id: 'saeulenfeld', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-400, -200, 60], [500, 300, 55], [0, -500, 65]],
        runes: [[0, 0], [-720, -210], [720, 210], [0, -600]],
        obstacles: [
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: -720, y: -420, r: 44 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: -240, y: -420, r: 44 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: 240, y: -420, r: 44 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: 720, y: -420, r: 44 },
          { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -480, y: 0, r: 44 },
          { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: 480, y: 0, r: 44 },
          { id: 'saeule-7', kind: 'pillar', shape: 'circle', x: -480, y: 420, r: 44 },
          { id: 'saeule-8', kind: 'pillar', shape: 'circle', x: 0, y: 420, r: 44 },
          { id: 'saeule-9', kind: 'pillar', shape: 'circle', x: 480, y: 420, r: 44 },
          { id: 'saeule-10', kind: 'pillar', shape: 'circle', x: 960, y: 420, r: 44 },
        ],
        // Setzstücke (nur Deko): Wurzelgeflecht, Pilze und Bergbaureste an den Rändern, Mitte ruhig
        props: [
          { id: 'setz-wurzel-nw', kind: 'rootTangle', x: -1020, y: -620, rot: 20, s: 1 },
          { id: 'setz-pilze-ne', kind: 'mushrooms', x: 1050, y: -650, rot: 0, s: 1 },
          { id: 'setz-spitzhacke-nord', kind: 'pickaxe', x: 80, y: -690, rot: 75, s: 1 },
          { id: 'setz-lore-sw', kind: 'cart', x: -1020, y: 640, rot: 200, s: 1 },
          { id: 'setz-pilze-sued', kind: 'mushrooms', x: -240, y: 680, rot: 40, s: 1 },
          { id: 'setz-wurzel-se', kind: 'rootTangle', x: 700, y: 650, rot: 150, s: 1 },
          { id: 'setz-pilze-ost', kind: 'mushrooms', x: 1090, y: -150, rot: 300, s: 1 },
          { id: 'setz-spitzhacke-west', kind: 'pickaxe', x: -1090, y: 0, rot: 330, s: 1 },
        ],
        // Lichtinseln an den Rändern (hier kreisen die Glühwürmchen)
        lights: [
          { id: 'licht-west', x: -900, y: -80, r: 200, alpha: 0.16 },
          { id: 'licht-ost', x: 950, y: -250, r: 200, alpha: 0.14 },
          { id: 'licht-sued', x: -200, y: 640, r: 180, alpha: 0.14 },
        ],
        // Farbstimmung: mooriges Olivgrün
        mood: { tint: 'rgba(90, 120, 60, 0.06)', vignette: 0.6 },
      },
      // 2) Drei gewundene Wurzelwälle (≈ 80 px dick): zwei von Norden, einer von Süden, ergibt eine S-Bahn;
      //    Durchgänge an den Enden 220–230 px, sonst ≥ 490 px. T2 Teil 3c: jeder Wall in zwei Teilen mit Lücke 224 px in der Mitte
      //    (balance-analyst: Mitte sichtbar 56 → 65 % der Fläche, mittlere Schusslinie +11 %; alles erreichbar).
      {
        id: 'wurzelwall', purpose: 'choke', w: 2400, h: 1700, start: [0, 0],
        shafts: [[-300, -300, 60], [600, 200, 55], [-900, 500, 65]],
        runes: [[0, 0], [-900, 300], [650, 500], [600, -450]],
        obstacles: [
          { id: 'wurzelwall-1a', kind: 'root', shape: 'poly', x: -560, y: -240, smooth: 1,
            points: [[-40, -380], [0, -180], [-18, -130], [-5, -112], [35, -112], [58, -130], [80, -180], [40, -380]] },
          { id: 'wurzelwall-1b', kind: 'root', shape: 'poly', x: -560, y: -240, smooth: 1,
            points: [[-18, 112], [-36, 135], [-10, 220], [-40, 380], [40, 380], [70, 220], [44, 135], [26, 112]] },
          { id: 'wurzelwall-2a', kind: 'root', shape: 'poly', x: 330, y: 250, smooth: 1,
            points: [[-40, -380], [-10, -220], [-36, -135], [-18, -112], [40, -112], [46, -135], [70, -220], [40, -380]] },
          { id: 'wurzelwall-2b', kind: 'root', shape: 'poly', x: 330, y: 250, smooth: 1,
            points: [[-20, 112], [-16, 135], [0, 180], [-40, 380], [40, 380], [80, 180], [64, 135], [48, 112]] },
          { id: 'wurzelwall-3a', kind: 'root', shape: 'poly', x: 900, y: -240, smooth: 1,
            points: [[40, -380], [0, -180], [18, -130], [5, -112], [-35, -112], [-58, -130], [-80, -180], [-40, -380]] },
          { id: 'wurzelwall-3b', kind: 'root', shape: 'poly', x: 900, y: -240, smooth: 1,
            points: [[18, 112], [36, 135], [10, 220], [40, 380], [-40, 380], [-70, 220], [-44, 135], [-26, 112]] },
        ],
        // Setzstücke (nur Deko): Wurzeln, Pilze und Bergbaureste an den Wänden, nie in den Lücken der Wälle
        props: [
          { id: 'setz-wurzel-nw', kind: 'rootTangle', x: -1020, y: -700, rot: 340, s: 1 },
          { id: 'setz-lore-west', kind: 'cart', x: -1050, y: 200, rot: 100, s: 1 },
          { id: 'setz-pilze-sw', kind: 'mushrooms', x: -880, y: 690, rot: 20, s: 1 },
          { id: 'setz-pilze-nord', kind: 'mushrooms', x: -120, y: -650, rot: 60, s: 1 },
          { id: 'setz-spitzhacke-nord', kind: 'pickaxe', x: 620, y: -650, rot: 250, s: 1 },
          { id: 'setz-wurzel-se', kind: 'rootTangle', x: 700, y: 620, rot: 120, s: 1 },
          { id: 'setz-spitzhacke-ost', kind: 'pickaxe', x: 1085, y: -300, rot: 30, s: 1 },
          { id: 'setz-lore-sued', kind: 'cart', x: -250, y: 540, rot: 15, s: 1 },
          { id: 'setz-pilze-ost', kind: 'mushrooms', x: 1080, y: 450, rot: 200, s: 1 },
        ],
        // Lichtinseln an den Rändern (Glühwürmchen)
        lights: [
          { id: 'licht-nordwest', x: -900, y: -500, r: 200, alpha: 0.16 },
          { id: 'licht-ost', x: 1000, y: -100, r: 200, alpha: 0.14 },
          { id: 'licht-sued', x: -300, y: 640, r: 190, alpha: 0.14 },
        ],
        // Farbstimmung: kühleres Moosgrün
        mood: { tint: 'rgba(70, 100, 60, 0.07)', vignette: 0.66 },
      },
      // 3) Geröllhalde: 17 Felsen (r 35–80) in fünf lockeren Haufen plus drei einzelne; Laufwege ≥ 215 px.
      {
        id: 'geroellhalde', purpose: 'circle', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-450, 300, 60], [550, -100, 55], [-100, -500, 65]],
        runes: [[0, 0], [-500, -100], [500, 150], [0, -560]],
        obstacles: [
          { id: 'fels-1', kind: 'rock', shape: 'poly', x: -720, y: -400, smooth: 1,
            points: [[-67, -28], [-28, -64], [34, -62], [70, -20], [62, 36], [22, 67], [-39, 59], [-70, 20]] },
          { id: 'fels-2', kind: 'rock', shape: 'poly', x: -640, y: -340, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-3', kind: 'rock', shape: 'poly', x: -705, y: -318, smooth: 1,
            points: [[-34, -14], [-14, -32], [17, -31], [35, -10], [31, 18], [11, 34], [-20, 29], [-35, 10]] },
          { id: 'fels-4', kind: 'rock', shape: 'poly', x: 500, y: -450, smooth: 1,
            points: [[-77, -32], [-32, -74], [38, -70], [80, -22], [70, 42], [26, 77], [-45, 67], [-80, 22]] },
          { id: 'fels-5', kind: 'rock', shape: 'poly', x: 610, y: -380, smooth: 1,
            points: [[-53, -22], [-22, -51], [26, -48], [55, -15], [48, 29], [18, 53], [-31, 46], [-55, 15]] },
          { id: 'fels-6', kind: 'rock', shape: 'poly', x: 560, y: -410, smooth: 1,
            points: [[-38, -16], [-16, -37], [19, -35], [40, -11], [35, 21], [13, 38], [-22, 34], [-40, 11]] },
          { id: 'fels-7', kind: 'rock', shape: 'poly', x: -100, y: 480, smooth: 1,
            points: [[-72, -30], [-30, -69], [36, -66], [75, -21], [66, 39], [24, 72], [-42, 63], [-75, 21]] },
          { id: 'fels-8', kind: 'rock', shape: 'poly', x: 20, y: 500, smooth: 1,
            points: [[-48, -20], [-20, -46], [24, -44], [50, -14], [44, 26], [16, 48], [-28, 42], [-50, 14]] },
          { id: 'fels-9', kind: 'rock', shape: 'poly', x: -40, y: 540, smooth: 1,
            points: [[-38, -16], [-16, -37], [19, -35], [40, -11], [35, 21], [13, 38], [-22, 34], [-40, 11]] },
          { id: 'fels-10', kind: 'rock', shape: 'poly', x: 900, y: 150, smooth: 1,
            points: [[-62, -26], [-26, -60], [31, -57], [65, -18], [57, 34], [21, 62], [-36, 55], [-65, 18]] },
          { id: 'fels-11', kind: 'rock', shape: 'poly', x: 860, y: 230, smooth: 1,
            points: [[-38, -16], [-16, -37], [19, -35], [40, -11], [35, 21], [13, 38], [-22, 34], [-40, 11]] },
          { id: 'fels-12', kind: 'rock', shape: 'poly', x: -880, y: 260, smooth: 1,
            points: [[-58, -24], [-24, -55], [29, -53], [60, -17], [53, 31], [19, 58], [-34, 50], [-60, 17]] },
          { id: 'fels-13', kind: 'rock', shape: 'poly', x: -805, y: 310, smooth: 1,
            points: [[-38, -16], [-16, -37], [19, -35], [40, -11], [35, 21], [13, 38], [-22, 34], [-40, 11]] },
          { id: 'fels-14', kind: 'rock', shape: 'poly', x: 230, y: -120, smooth: 1,
            points: [[-58, -24], [-24, -55], [29, -53], [60, -17], [53, 31], [19, 58], [-34, 50], [-60, 17]] },
          { id: 'fels-15', kind: 'rock', shape: 'poly', x: -250, y: 180, smooth: 1,
            points: [[-43, -18], [-18, -41], [22, -40], [45, -13], [40, 23], [14, 43], [-25, 38], [-45, 13]] },
          { id: 'fels-16', kind: 'rock', shape: 'poly', x: -300, y: -480, smooth: 1,
            points: [[-58, -24], [-24, -55], [29, -53], [60, -17], [53, 31], [19, 58], [-34, 50], [-60, 17]] },
          { id: 'fels-17', kind: 'rock', shape: 'poly', x: -215, y: -440, smooth: 1,
            points: [[-38, -16], [-16, -37], [19, -35], [40, -11], [35, 21], [13, 38], [-22, 34], [-40, 11]] },
        ],
        // Setzstücke (nur Deko): weit weg von den Geröllhaufen, an den Ecken und Seitenwänden
        props: [
          { id: 'setz-wurzel-se', kind: 'rootTangle', x: 1000, y: 600, rot: 110, s: 1 },
          { id: 'setz-pilze-ne', kind: 'mushrooms', x: 1050, y: -620, rot: 0, s: 1 },
          { id: 'setz-lore-nw', kind: 'cart', x: -1050, y: -640, rot: 220, s: 1 },
          { id: 'setz-spitzhacke-sw', kind: 'pickaxe', x: -1000, y: 640, rot: 160, s: 1 },
          { id: 'setz-pilze-nord', kind: 'mushrooms', x: 100, y: -705, rot: 45, s: 1 },
          { id: 'setz-wurzel-west', kind: 'rootTangle', x: -1060, y: -130, rot: 290, s: 1 },
          { id: 'setz-spitzhacke-ost', kind: 'pickaxe', x: 1080, y: -260, rot: 20, s: 1 },
          { id: 'setz-pilze-sued', kind: 'mushrooms', x: 520, y: 680, rot: 270, s: 1 },
          { id: 'setz-lore-sued', kind: 'cart', x: -560, y: 665, rot: 80, s: 1 },
        ],
        // Lichtinseln am Rand (Glühwürmchen)
        lights: [
          { id: 'licht-west', x: -950, y: -250, r: 200, alpha: 0.16 },
          { id: 'licht-nordost', x: 950, y: -450, r: 200, alpha: 0.14 },
          { id: 'licht-sued', x: 0, y: 640, r: 190, alpha: 0.14 },
        ],
        // Farbstimmung: staubiges Graugrün
        mood: { tint: 'rgba(110, 120, 80, 0.05)', vignette: 0.62 },
      },
    ],

    // Plateau (rechteckig, keine Ecken/Rand): 4 Wurzelsockel (±560, ±560), 8 Säulen, Rollbahnen frei (waagrecht |y| ≤ 176,
    // senkrecht |x| ≤ 256), zwei Ruhestellen, drei Runensteine.
    // T2 Teil 4b (Torgrund, beschlossen 18.12.): Risse bei x = ±570, Breite 80 (±530…±610), von der Außenkante bis |y| = 170
    // (Mittelbrücke 340 px) → drei Plateaus. Die Sockel liegen im Rissbereich: swallowedBy nennt den Riss, mit dem T4 sie
    // entfernt (verschluckt). Außensäulen saeule-5..8 auf x = ±860 (206 px zum Riss, 196 px zur Außenkante).
    bossArena: {
      id: 'plateau', purpose: 'circle', w: 2200, h: 1800, start: [0, 0],
      shafts: [[-500, -400, 60], [500, 300, 55], [0, 0, 65]],
      runes: [[0, 0], [-640, 0], [640, 0], [0, 640]],
      obstacles: [
        { id: 'wurzel-sockel-1', kind: 'root', swallowedBy: 'spalt-1a', shape: 'poly', x: -560, y: -560, smooth: 1,
          points: [[-70, -10], [-48, -50], [-8, -70], [36, -60], [68, -20], [60, 30], [28, 64], [-20, 66], [-60, 40]] },
        { id: 'wurzel-sockel-2', kind: 'root', swallowedBy: 'spalt-2a', shape: 'poly', x: 560, y: -560, smooth: 1,
          points: [[-70, -10], [-48, -50], [-8, -70], [36, -60], [68, -20], [60, 30], [28, 64], [-20, 66], [-60, 40]] },
        { id: 'wurzel-sockel-3', kind: 'root', swallowedBy: 'spalt-1b', shape: 'poly', x: -560, y: 560, smooth: 1,
          points: [[-70, -10], [-48, -50], [-8, -70], [36, -60], [68, -20], [60, 30], [28, 64], [-20, 66], [-60, 40]] },
        { id: 'wurzel-sockel-4', kind: 'root', swallowedBy: 'spalt-2b', shape: 'poly', x: 560, y: 560, smooth: 1,
          points: [[-70, -10], [-48, -50], [-8, -70], [36, -60], [68, -20], [60, 30], [28, 64], [-20, 66], [-60, 40]] },
        { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: -300, y: -280, r: 44 },
        { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: 300, y: -280, r: 44 },
        { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: -300, y: 280, r: 44 },
        { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: 300, y: 280, r: 44 },
        { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -860, y: -220, r: 44 },
        { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: 860, y: -220, r: 44 },
        { id: 'saeule-7', kind: 'pillar', shape: 'circle', x: -860, y: 220, r: 44 },
        { id: 'saeule-8', kind: 'pillar', shape: 'circle', x: 860, y: 220, r: 44 },
      ],
      marks: [
        { id: 'spalt-1a', kind: 'rift', shape: 'rect', x: -570, y: -535, w: 80, h: 730, becomes: 'chasm' },
        { id: 'spalt-1b', kind: 'rift', shape: 'rect', x: -570, y: 535, w: 80, h: 730, becomes: 'chasm' },
        { id: 'spalt-2a', kind: 'rift', shape: 'rect', x: 570, y: -535, w: 80, h: 730, becomes: 'chasm' },
        { id: 'spalt-2b', kind: 'rift', shape: 'rect', x: 570, y: 535, w: 80, h: 730, becomes: 'chasm' },
        { id: 'ruhe-w', kind: 'rest', shape: 'circle', x: -900, y: 0, r: 140 },
        { id: 'ruhe-o', kind: 'rest', shape: 'circle', x: 900, y: 0, r: 140 },
      ],
      deco: [
        { id: 'runenstein-1', kind: 'runestone', x: -560, y: 120, r: 26 },
        { id: 'runenstein-2', kind: 'runestone', x: 560, y: -120, r: 26 },
        { id: 'runenstein-3', kind: 'runestone', x: 0, y: 420, r: 26 },
      ],
      // Setzstücke (nur Deko): Bergbaureste und Wurzeln am Rand; die Lücken zwischen Sockeln, Säulen und Wand bleiben frei
      props: [
        { id: 'setz-pilze-nw', kind: 'mushrooms', x: -960, y: -410, rot: 0, s: 1 },
        { id: 'setz-wurzel-west', kind: 'rootTangle', x: -570, y: -70, rot: 160, s: 1 },
        { id: 'setz-pilze-nord', kind: 'mushrooms', x: 0, y: -720, rot: 90, s: 1 },
        { id: 'setz-wurzel-sued', kind: 'rootTangle', x: 0, y: 745, rot: 0, s: 1 },
        { id: 'setz-spitzhacke-so', kind: 'pickaxe', x: 960, y: 425, rot: 340, s: 1 },
        { id: 'setz-lore-sw', kind: 'cart', x: -965, y: 520, rot: 200, s: 1 },
        { id: 'setz-spitzhacke-no', kind: 'pickaxe', x: 960, y: -425, rot: 25, s: 1 },
      ],
      // Lichtinseln an den Ruhestellen und im Süden
      lights: [
        { id: 'licht-ruhe-west', x: -900, y: 0, r: 200, alpha: 0.2 },
        { id: 'licht-ruhe-ost', x: 900, y: 0, r: 200, alpha: 0.2 },
        { id: 'licht-sued', x: 0, y: 740, r: 180, alpha: 0.14 },
      ],
      // Farbstimmung: sattes Moosgrün
      mood: { tint: 'rgba(80, 110, 70, 0.07)', vignette: 0.68 },
    },
  };

  // ===================== B4 Donnersaal (Blitz) – Metallgitter, Leitbahnen, Spulen; Aufblitzen ≤ 0,15 s (Einstellung „Blitze“) =====================
  const donner = {
    palette: {
      floor: '#171a2e', slab: '#1d213a', wall: '#0f1120', vein: '#3e4a8c', core: '#d8e6ff',
      coal: '#080a14', coal2: '#0f1120', background: '#04050a',
    },
    wall: { thickness: 56 },
    light: { color: '#c4dcff', alpha: [0.07, 0.11], hz: 0.8, flicker: 0.1 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.8 },
    particles: [
      { kind: 'spark', count: 22, colors: ['#c4dcff', '#5a6cc8'] },
    ],
    tint: 'rgba(62, 74, 140, 0.06)',
    vignette: 0.64,
    look: {
      floor: {
        split: 'axis', big: 280, small: 90, band: 520, curve: 1.3, chips: 0.15, round: 0.06,
        colors: ['#14172a', '#171a2e', '#1d213a', '#262b48'], vary: 0.05,
        joint: '#080a14', jointWidth: [2, 4.5], calm: 0.6, light: '#4a5490', shadow: '#04050c', bevel: [0.35, 0.9],
        mottle: 0.08, cracks: 0.08,
        grate: { share: 0.45, step: 14, color: '#3e4a8c', alpha: 0.3 }, rivet: '#4a5490',
        accent: { kind: 'line', color: '#3e4a8c', core: '#5a6cc8', width: 3, alpha: 0.5, coreAlpha: 0.3, share: 0.06 },
      },
      // Aufblitzen: ≤ 0,15 s, lokal ≤ 0,22, ≥ 2,5 s Abstand; Funke #c4dcff (Abstand zum Verbündetenring #7ad7ff)
      bolt: { every: 2.8, alpha: 0.22, flash: '#fff6b0', spark: '#c4dcff' },
      brazierLight: { r: 200, alpha: 0.08, color: '#5a6cc8' }, // Licht der Spulen am Boden
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      water: { deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 },
      ob: {
        pillarTop: '#7e8aac', pillarSide: '#434b66', pillarEdge: '#a4b0d4', brazierRim: '#7e8aac', coilRing: '#9aa8e8', // 4a: Spulen heller (sofort als Hindernis lesbar)
        rockTop: '#727c98', rockSide: '#40485f', rockEdge: '#7a85a6',
        slabTop: '#6c7694', slabSide: '#3c435c', slabEdge: '#76809f',
        anvil: '#626b88', anvilEdge: '#76809f', outline: '#020308', shadow: '#010206',
      },
      edge: { mass: '#090a16', massEdge: '#1d2140', boulder: '#232846', boulderEdge: '#3a4270', jag: 30, inset: 6 },
      deco: {
        rubble: '#14172a', boulder: '#232846', boulderEdge: '#3a4270', ash: '#262b48', lichen: null,
        band: 200, fade: 420, density: 7, cornerPile: 4,
      },
      mood: { fog: '#1d213a', vignette: '#04050a', shaft: '#c4dcff', cool: null, center: '#5a6cc8', centerAlpha: 0.05 },
      rune: '#5a6cc8', runeAlpha: 0.4,
      // Lebendiger Raum (T2 Teil 3c): Spulen als Gegenstände (Sockel, Patina-Wicklung – kein Orange-Kupfer, 0–30° gehört Gegnern),
      // Funken an den Spulen nur als Punkte (≤ 4 px, ohne Spur – sollen nicht wie Boss-Angriffe wirken); Aufblitzen bleibt bolt (≤ 0,15 s)
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 10, alpha: 0.55 },
        metal: { lit: '#7e89ac', mid: '#6c7694', dark: '#0f1120', soot: '#04050c' }, // Pflichtwerte (keine Kohlebecken)
        crack: '#8490b4',
        copper: '#4e8074', copperLit: '#86c0b0',                     // Spulen-Wicklung (Patina; 4a heller)
        props: { metal: '#50587a', lit: '#5c6890', dark: '#0c0e1a', wood: '#3a3a44', slag: '#0a0b14', ash: '#2c3252', accent: '#4a7a6e', glint: '#9ad8c8' }, // 4a heller
        wear: { alpha: 0.4, erase: 0.4, mark: 'cable', color: '#0c0e1a', edge: '#3a4270' }, // 4a: Blitz-Sechseck abgetreten + Kabel mit Brandfleck
        corners: 0.34,
        lightColor: '#7a8cf0',
        pulse: { hz: 0.9, r: 0.08, alpha: 0.18 },
        overLight: 0.3,
        flicker: { hz: [0.8, 1.2], amp: 0.1 },
        events: { every: 5, kinds: ['sparks', 'sparks', 'dust'], sparks: 10, trail: false, size: 3, dust: 8 },
      },
    },
    // Klangkulisse: Summen der Spulen, Knistern, fernes Donnern
    ambience: {
      drone: { f: [50, 100], v: 0.22, lowpass: 400, lfo: 0.3, depth: 0.25 },
      crackle: { rate: 1.5, f: [3000, 6000], d: [0.01, 0.03], v: 0.05 },
      thunder: { every: [14, 26], hits: [1, 1], gap: 1, f: 90, f1: 40, d: 2.6, v: 0.2, wave: 'noise' }, // leise (code-pruefer)
      far: 300,
      enter: { f: [100, 60], d: 1.0, v: 0.3 },
    },
    rooms: [
      // 1) Vier Spulen im Quadrat (±420, ±300) und vier kleine Wandstücke; Leitbahnen als Kreuz und zwei Querbahnen.
      {
        id: 'spulenquadrat', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, -200, 60], [500, 200, 55], [0, -500, 65]],
        runes: [[-700, 300], [700, -300], [-800, -400], [800, 400]],
        obstacles: [
          { id: 'spule-1', kind: 'coil', shape: 'circle', x: -420, y: -300, r: 40 },
          { id: 'spule-2', kind: 'coil', shape: 'circle', x: 420, y: -300, r: 40 },
          { id: 'spule-3', kind: 'coil', shape: 'circle', x: -420, y: 300, r: 40 },
          { id: 'spule-4', kind: 'coil', shape: 'circle', x: 420, y: 300, r: 40 },
          { id: 'wand-1', kind: 'slab', shape: 'rect', x: -760, y: -120, w: 40, h: 220 },
          { id: 'wand-2', kind: 'slab', shape: 'rect', x: 760, y: 120, w: 40, h: 220 },
          { id: 'wand-3', kind: 'slab', shape: 'rect', x: 0, y: -560, w: 260, h: 40 },
          { id: 'wand-4', kind: 'slab', shape: 'rect', x: 0, y: 560, w: 260, h: 40 },
        ],
        marks: [
          { id: 'leitbahn-1', kind: 'conduit', x: 0, y: 0, len: 1400, angle: 0 },
          { id: 'leitbahn-2', kind: 'conduit', x: 0, y: 0, len: 1000, angle: 90 },
          { id: 'leitbahn-3', kind: 'conduit', x: 0, y: -430, len: 800, angle: 0 },
          { id: 'leitbahn-4', kind: 'conduit', x: 0, y: 430, len: 800, angle: 0 },
        ],
        // Setzstücke (nur Deko): Drahtreste, durchgebrannte Spulen und Brandspuren in den Ecken, neben den Spulen; Leitbahnen frei
        props: [
          { id: 'setz-brand-nw', kind: 'scorch', x: -530, y: -490, rot: 20, s: 1 },
          { id: 'setz-brand-no', kind: 'scorch', x: 570, y: -450, rot: 150, s: 1 },
          { id: 'setz-spule-so', kind: 'burntCoil', x: 560, y: 460, rot: 60, s: 1 },
          { id: 'setz-draht-nw', kind: 'wireCoil', x: -1000, y: -600, rot: 200, s: 1 },
          { id: 'setz-draht-se', kind: 'wireCoil', x: 1000, y: 600, rot: 310, s: 1 },
          { id: 'setz-spule-ne', kind: 'burntCoil', x: 1050, y: -560, rot: 10, s: 1 },
          { id: 'setz-brand-sw', kind: 'scorch', x: -1050, y: 560, rot: 95, s: 1 },
          { id: 'setz-spule-nord', kind: 'burntCoil', x: 650, y: -690, rot: 250, s: 1 },
          { id: 'setz-draht-sued', kind: 'wireCoil', x: -650, y: 675, rot: 40, s: 1 },
        ],
        // Lichtinseln nahe den Spulen
        lights: [
          { id: 'licht-spule-nw', x: -420, y: -300, r: 180, alpha: 0.16 },
          { id: 'licht-spule-so', x: 420, y: 300, r: 180, alpha: 0.16 },
          { id: 'licht-spule-no', x: 420, y: -300, r: 160, alpha: 0.14 },
        ],
        // Farbstimmung: kühles Blauviolett
        mood: { tint: 'rgba(70, 90, 170, 0.07)', vignette: 0.62 },
      },
      // 2) Zwei Abgründe (200 breit) quer durch den Raum bei x = ±480, je mit zwei Brücken-Lücken (220 px);
      //    an den Enden bleiben 180 px zur Wand (Engstelle), dazu zwei Wandstücke an der Nord- und Südkante.
      {
        id: 'gitterbruecken', purpose: 'choke', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-700, 0, 60], [700, 300, 55], [0, -400, 65]],
        runes: [[-200, 300], [200, -300], [-900, 0], [900, 0]],
        obstacles: [
          // Abgrund West (x −480): Lücken y −340…−120 und 200…420
          { id: 'abgrund-w1', kind: 'chasm', shape: 'poly', x: -480, y: -480, smooth: 2,
            points: [[-100, -110], [-70, -140], [70, -140], [100, -110], [100, 110], [70, 140], [-70, 140], [-100, 110]] },
          { id: 'abgrund-w2', kind: 'chasm', shape: 'poly', x: -480, y: 40, smooth: 2,
            points: [[-100, -130], [-70, -160], [70, -160], [100, -130], [100, 130], [70, 160], [-70, 160], [-100, 130]] },
          { id: 'abgrund-w3', kind: 'chasm', shape: 'poly', x: -480, y: 520, smooth: 2,
            points: [[-100, -70], [-70, -100], [70, -100], [100, -70], [100, 70], [70, 100], [-70, 100], [-100, 70]] },
          // Abgrund Ost (x +480): Lücken y −400…−180 und 200…420
          { id: 'abgrund-o1', kind: 'chasm', shape: 'poly', x: 480, y: -510, smooth: 2,
            points: [[-100, -80], [-70, -110], [70, -110], [100, -80], [100, 80], [70, 110], [-70, 110], [-100, 80]] },
          { id: 'abgrund-o2', kind: 'chasm', shape: 'poly', x: 480, y: 10, smooth: 2,
            points: [[-100, -160], [-70, -190], [70, -190], [100, -160], [100, 160], [70, 190], [-70, 190], [-100, 160]] },
          { id: 'abgrund-o3', kind: 'chasm', shape: 'poly', x: 480, y: 520, smooth: 2,
            points: [[-100, -70], [-70, -100], [70, -100], [100, -70], [100, 70], [70, 100], [-70, 100], [-100, 70]] },
          { id: 'wand-1', kind: 'slab', shape: 'rect', x: 0, y: -560, w: 240, h: 40 },
          { id: 'wand-2', kind: 'slab', shape: 'rect', x: 0, y: 560, w: 240, h: 40 },
        ],
        marks: [
          { id: 'leitbahn-1', kind: 'conduit', x: 0, y: 0, len: 1000, angle: 90 },
          { id: 'leitbahn-2', kind: 'conduit', x: -480, y: -230, len: 600, angle: 0 },
          { id: 'leitbahn-3', kind: 'conduit', x: -480, y: 310, len: 600, angle: 0 },
          { id: 'leitbahn-4', kind: 'conduit', x: 480, y: -290, len: 600, angle: 0 },
          { id: 'leitbahn-5', kind: 'conduit', x: 480, y: 310, len: 600, angle: 0 },
        ],
        // Setzstücke (nur Deko): auf den Seitenflächen außerhalb der Abgründe, Brücken und Leitbahnen frei
        props: [
          { id: 'setz-draht-nw', kind: 'wireCoil', x: -950, y: -500, rot: 15, s: 1 },
          { id: 'setz-spule-sw', kind: 'burntCoil', x: -950, y: 520, rot: 120, s: 1 },
          { id: 'setz-brand-west', kind: 'scorch', x: -1040, y: 150, rot: 70, s: 1 },
          { id: 'setz-draht-ne', kind: 'wireCoil', x: 950, y: -520, rot: 230, s: 1 },
          { id: 'setz-brand-se', kind: 'scorch', x: 950, y: 500, rot: 300, s: 1 },
          { id: 'setz-spule-ost', kind: 'burntCoil', x: 1040, y: 30, rot: 180, s: 1 },
          { id: 'setz-spule-nord', kind: 'burntCoil', x: 700, y: -700, rot: 40, s: 1 },
          { id: 'setz-draht-so', kind: 'wireCoil', x: 800, y: 675, rot: 100, s: 1 },
        ],
        // Lichtinseln auf den Seitenflächen
        lights: [
          { id: 'licht-west', x: -900, y: -450, r: 200, alpha: 0.14 },
          { id: 'licht-ost', x: 900, y: 450, r: 200, alpha: 0.14 },
          { id: 'licht-nordost', x: 900, y: -500, r: 170, alpha: 0.12 },
        ],
        // Farbstimmung: dunkles Indigo
        mood: { tint: 'rgba(60, 70, 150, 0.06)', vignette: 0.66 },
      },
      // 3) Große Mittelspule (r 70) mit Ring aus sechs Wandstücken (Lücken ≥ 200 px) zum Umlaufen; Start im Westen.
      {
        id: 'mittelspule', purpose: 'circle', w: 2400, h: 1600, start: [-800, 0],
        shafts: [[-300, -300, 60], [400, 200, 55], [0, 500, 65]],
        runes: [[-800, 300], [800, -300], [0, -250], [0, 250]],
        obstacles: [
          { id: 'spule-mitte', kind: 'coil', shape: 'circle', x: 0, y: 0, r: 70 },
          { id: 'wand-1', kind: 'slab', shape: 'rect', x: 400, y: 0, w: 40, h: 200 },
          { id: 'wand-2', kind: 'slab', shape: 'rect', x: -400, y: 0, w: 40, h: 200 },
          { id: 'wand-3', kind: 'slab', shape: 'rect', x: 200, y: 346, w: 200, h: 40 },
          { id: 'wand-4', kind: 'slab', shape: 'rect', x: -200, y: 346, w: 200, h: 40 },
          { id: 'wand-5', kind: 'slab', shape: 'rect', x: -200, y: -346, w: 200, h: 40 },
          { id: 'wand-6', kind: 'slab', shape: 'rect', x: 200, y: -346, w: 200, h: 40 },
        ],
        marks: [
          { id: 'leitbahn-1', kind: 'conduit', x: -700, y: 0, len: 500, angle: 0 },
          { id: 'leitbahn-2', kind: 'conduit', x: 700, y: 0, len: 500, angle: 0 },
          { id: 'leitbahn-3', kind: 'conduit', x: 0, y: -560, len: 1000, angle: 0 },
          { id: 'leitbahn-4', kind: 'conduit', x: 0, y: 560, len: 1000, angle: 0 },
        ],
        // Setzstücke (nur Deko): in den Ecken und an den Seiten, der Ring um die Mittelspule bleibt frei
        props: [
          { id: 'setz-draht-nw', kind: 'wireCoil', x: -1000, y: -450, rot: 20, s: 1 },
          { id: 'setz-spule-no', kind: 'burntCoil', x: 1000, y: -450, rot: 140, s: 1 },
          { id: 'setz-brand-sw', kind: 'scorch', x: -1000, y: 450, rot: 60, s: 1 },
          { id: 'setz-draht-so', kind: 'wireCoil', x: 1000, y: 450, rot: 250, s: 1 },
          { id: 'setz-spule-west', kind: 'burntCoil', x: -700, y: -300, rot: 300, s: 1 },
          { id: 'setz-brand-ost', kind: 'scorch', x: 700, y: 300, rot: 110, s: 1 },
          { id: 'setz-spule-nord', kind: 'burntCoil', x: 0, y: -705, rot: 35, s: 1 },
          { id: 'setz-draht-sued', kind: 'wireCoil', x: 0, y: 675, rot: 190, s: 1 },
        ],
        // Lichtinseln nahe den Wandstücken um die Mittelspule
        lights: [
          { id: 'licht-nordwest', x: -380, y: -250, r: 180, alpha: 0.14 },
          { id: 'licht-suedost', x: 380, y: 250, r: 180, alpha: 0.14 },
          { id: 'licht-ost', x: 700, y: -300, r: 170, alpha: 0.12 },
        ],
        // Farbstimmung: helleres Blauviolett
        mood: { tint: 'rgba(80, 100, 190, 0.07)', vignette: 0.62 },
      },
    ],

    // Gitterpodest: 4 Eckblöcke, sechs Spulen im Sechseck (Radius 560, Mitte r 520 frei), Leitbahnen auf den Sechseckkanten
    // und drei Durchmesser (kreuzen sich in der Mitte), Brandflecken unter den Spulen.
    bossArena: {
      id: 'gitterpodest', purpose: 'circle', w: 2000, h: 2000, start: [0, 0], rim: 940,
      shafts: [[-400, -300, 60], [500, 200, 55], [600, -500, 60]],
      runes: [[0, -750], [0, 750], [-750, 0], [750, 0]],
      obstacles: [
        { id: 'ecke-so', kind: 'corner', shape: 'circle', x: 1000, y: 1000, r: 420 },
        { id: 'ecke-sw', kind: 'corner', shape: 'circle', x: -1000, y: 1000, r: 420 },
        { id: 'ecke-nw', kind: 'corner', shape: 'circle', x: -1000, y: -1000, r: 420 },
        { id: 'ecke-no', kind: 'corner', shape: 'circle', x: 1000, y: -1000, r: 420 },
        { id: 'spule-1', kind: 'coil', shape: 'circle', x: 0, y: 560, r: 40 },
        { id: 'spule-2', kind: 'coil', shape: 'circle', x: -485, y: 280, r: 40 },
        { id: 'spule-3', kind: 'coil', shape: 'circle', x: -485, y: -280, r: 40 },
        { id: 'spule-4', kind: 'coil', shape: 'circle', x: 0, y: -560, r: 40 },
        { id: 'spule-5', kind: 'coil', shape: 'circle', x: 485, y: -280, r: 40 },
        { id: 'spule-6', kind: 'coil', shape: 'circle', x: 485, y: 280, r: 40 },
      ],
      marks: [
        { id: 'leitbahn-1', kind: 'conduit', x: -243, y: 420, len: 480, angle: 30 },
        { id: 'leitbahn-2', kind: 'conduit', x: -485, y: 0, len: 480, angle: 90 },
        { id: 'leitbahn-3', kind: 'conduit', x: -243, y: -420, len: 480, angle: 150 },
        { id: 'leitbahn-4', kind: 'conduit', x: 243, y: -420, len: 480, angle: 30 },
        { id: 'leitbahn-5', kind: 'conduit', x: 485, y: 0, len: 480, angle: 90 },
        { id: 'leitbahn-6', kind: 'conduit', x: 243, y: 420, len: 480, angle: 150 },
        { id: 'leitbahn-d1', kind: 'conduit', x: 0, y: 0, len: 1000, angle: 90 },
        { id: 'leitbahn-d2', kind: 'conduit', x: 0, y: 0, len: 1000, angle: 30 },
        { id: 'leitbahn-d3', kind: 'conduit', x: 0, y: 0, len: 1000, angle: 150 },
      ],
      deco: [
        { id: 'blitzfleck-1', kind: 'scorch', x: 0, y: 560, r: 70 },
        { id: 'blitzfleck-2', kind: 'scorch', x: -485, y: 280, r: 70 },
        { id: 'blitzfleck-3', kind: 'scorch', x: -485, y: -280, r: 70 },
        { id: 'blitzfleck-4', kind: 'scorch', x: 0, y: -560, r: 70 },
        { id: 'blitzfleck-5', kind: 'scorch', x: 485, y: -280, r: 70 },
        { id: 'blitzfleck-6', kind: 'scorch', x: 485, y: 280, r: 70 },
      ],
      // Setzstücke (nur Deko): zwischen den Spulen und am Arenarand, Leitbahnen und Brandflecken bleiben frei
      props: [
        { id: 'setz-draht-no', kind: 'wireCoil', x: 560, y: -600, rot: 25, s: 1 },
        { id: 'setz-spule-nw', kind: 'burntCoil', x: -560, y: -560, rot: 0, s: 1 },
        { id: 'setz-brand-so', kind: 'scorch', x: 560, y: 560, rot: 0, s: 1 },
        { id: 'setz-draht-sw', kind: 'wireCoil', x: -560, y: 560, rot: 140, s: 1 },
        { id: 'setz-brand-nord', kind: 'scorch', x: 250, y: -740, rot: 10, s: 1 },
        { id: 'setz-brand-sued', kind: 'scorch', x: -250, y: 740, rot: 190, s: 1 },
        { id: 'setz-spule-west', kind: 'burntCoil', x: -790, y: 260, rot: 80, s: 1 },
      ],
      // Lichtinseln nahe den Spulen
      lights: [
        { id: 'licht-nordwest', x: -560, y: -560, r: 200, alpha: 0.14 },
        { id: 'licht-suedost', x: 560, y: 560, r: 200, alpha: 0.14 },
      ],
      // Farbstimmung: Blauviolett mit Blitzglanz
      mood: { tint: 'rgba(90, 80, 180, 0.08)', vignette: 0.68 },
    },
  };

  // ===================== B5 Nachtgewölbe (Schatten) – blau-schiefer 222–232° (nie violett), Spieler = Lichtquelle (0,45) =====================
  const nacht = {
    palette: {
      floor: '#10131f', slab: '#151926', wall: '#0a0c14', vein: '#8fa0c8', core: '#c9d1ff',
      coal: '#06070d', coal2: '#0a0c14', background: '#020306',
    },
    wall: { thickness: 56 },
    light: { color: '#a8b8e8', alpha: [0.08, 0.13], hz: 0.4, flicker: 0.05 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.5 },
    particles: [
      { kind: 'fog', count: 5, colors: ['rgba(40, 52, 90, 0.12)', 'rgba(20, 26, 50, 0.14)'] },
      { kind: 'mote', count: 12, colors: ['#8fa0c8', '#c9d1ff'] },
    ],
    tint: 'rgba(20, 24, 50, 0.10)',
    vignette: 0.7,
    look: {
      floor: {
        split: 'axis', big: 300, small: 95, band: 520, curve: 1.3, chips: 0.2, round: 0.06,
        colors: ['#10131f', '#141824', '#191e2c', '#20263a'], vary: 0.05, // 3c: minimal heller
        joint: '#06070d', jointWidth: [2, 4.5], calm: 0.5, light: '#3a4466', shadow: '#020308', bevel: [0.35, 0.9],
        mottle: 0.08, cracks: 0.1,
        accent: { kind: 'silver', color: '#8fa0c8', width: 1.6, alpha: 0.42, share: 1 }, // Silberfugen (Mitte 0,25, Rand 0,42)
      },
      // nach der Abdunklung: Mondsilber-Kontur fester Hindernisse (lesbar im Dunkeln) und Laternenlicht
      litOutline: { color: '#8fa0c8', alpha: 0.5, width: 1.5 },
      lanternLight: { r: 200, color: '#a8b8e8', alpha: 0.28, hz: 1.0, core: '#e8ecff' }, // 3c: 0,28 (vorher 0,22)
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      water: { deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 },
      ob: {
        pillarTop: '#566283', pillarSide: '#333c58', pillarEdge: '#7080aa', brazierRim: '#566283',
        rockTop: '#505b7a', rockSide: '#323a54', rockEdge: '#6a78a0',
        slabTop: '#4a5574', slabSide: '#2e3650', slabEdge: '#66749a',
        anvil: '#4a5574', anvilEdge: '#66749a', outline: '#020308', shadow: '#010104',
      },
      edge: { mass: '#05060d', massEdge: '#1a2034', boulder: '#1c2338', boulderEdge: '#313c5a', jag: 34, inset: 6 },
      deco: {
        rubble: '#0d1019', boulder: '#1c2338', boulderEdge: '#313c5a', ash: '#151926', lichen: null,
        band: 200, fade: 420, density: 7, cornerPile: 4,
      },
      mood: { fog: '#1a2034', vignette: '#020306', shaft: '#a8b8e8', cool: null, center: '#8fa0c8', centerAlpha: 0.04 },
      rune: '#8fa0c8', runeAlpha: 0.4,
      moonAlpha: 0.05, // 4a: Mondflecken leiser (vorher 0,14)
      // Lebendiger Raum (T2 Teil 3c): Laternen als Gegenstände (Steinsockel, Eisenkäfig, Glas) flackern ±15 %, Nebel treibt nach der
      // Abdunklung (unter Gegnern und Warnungen, ≤ 0,12), Lichtinseln additiv im Dunkeln (unter dem Laternenlicht)
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 8, alpha: 0.55 },
        metal: { lit: '#8fa0c8', mid: '#566283', dark: '#0a0c14', soot: '#010104' }, // Laternen-Käfig (dark), Glanzkante (lit)
        crack: '#7686ae',
        props: { metal: '#3c4560', lit: '#404862', dark: '#0a0c14', wood: '#2c2a34', slag: '#1a1c2a', ash: '#2e3450', wax: '#47485d', glint: '#b4c0e8', flame: '#d8c878' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'stain', color: '#2c2a3a', edge: '#47485d' }, // 4a: Bodenrune abgetreten + Wachsflecken
        corners: 0.2,
        lightColor: '#8fa0e0',
        pulse: { hz: 0.5, r: 0.06, alpha: 0.15 },
        overLight: 0.3,
        flicker: { hz: [1.1, 1.9], amp: 0.15 },
        islandsLit: true,
        fog: { n: 6, r: 360, alpha: 0.1, speed: 14, color: '#2a3454' },
        events: { every: 9, kinds: ['dust'], dust: 8 },
      },
    },
    // Klangkulisse: leiser Wind (Rauschen mit wanderndem Filter)
    ambience: {
      wash: { f: 380, q: 1.2, v: 0.14, lfo: 0.09, depth: 0.6, sweep: 220 },
      enter: { f: [140, 90], d: 1.4, v: 0.22 },
    },
    rooms: [
      // 1) Zwei Portalringe (Deko), Säulen in zwei versetzten Reihen (y ±380, Abstände ≥ 310 px) und zwei Laternen.
      {
        id: 'portalhalle', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, -100, 60], [500, 200, 55], [0, -500, 65]],
        runes: [[0, 0], [-700, -120], [700, 150], [0, -600]],
        obstacles: [
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: -600, y: -380, r: 44 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: -200, y: -380, r: 44 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: 200, y: -380, r: 44 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: 600, y: -380, r: 44 },
          { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -400, y: 380, r: 44 },
          { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: 0, y: 380, r: 44 },
          { id: 'saeule-7', kind: 'pillar', shape: 'circle', x: 400, y: 380, r: 44 },
          { id: 'saeule-8', kind: 'pillar', shape: 'circle', x: 800, y: 380, r: 44 },
          { id: 'laterne-1', kind: 'lantern', shape: 'circle', x: -300, y: 0, r: 24 },
          { id: 'laterne-2', kind: 'lantern', shape: 'circle', x: 300, y: 0, r: 24 },
        ],
        deco: [
          { id: 'portal-1', kind: 'portal', x: -900, y: 300, r: 90 },
          { id: 'portal-2', kind: 'portal', x: 900, y: -300, r: 90 },
        ],
        // Setzstücke (nur Deko): Spinnweben in den Ecken, Kerzenreste und zerbrochene Laternen an den Rändern
        props: [
          { id: 'setz-netz-nw', kind: 'cobweb', x: -1075, y: -675, rot: 0, s: 1 },
          { id: 'setz-netz-ne', kind: 'cobweb', x: 1075, y: -675, rot: 90, s: 1 },
          { id: 'setz-netz-se', kind: 'cobweb', x: 1075, y: 675, rot: 180, s: 1 },
          { id: 'setz-netz-sw', kind: 'cobweb', x: -1075, y: 675, rot: 270, s: 1 },
          { id: 'setz-kerzen-nw', kind: 'candles', x: -760, y: -560, rot: 30, s: 1 },
          { id: 'setz-kerzen-so', kind: 'candles', x: 720, y: 575, rot: 200, s: 1 },
          { id: 'setz-laterne-west', kind: 'brokenLantern', x: -1020, y: -130, rot: 40, s: 1 },
          { id: 'setz-laterne-ost', kind: 'brokenLantern', x: 1000, y: 150, rot: 220, s: 1 },
          { id: 'setz-ketten-sued', kind: 'chains', x: 0, y: 690, rot: 90, s: 1 },
        ],
        // Lichtinseln an den Portalen (unter dem Laternenlicht)
        lights: [
          { id: 'licht-portal-1', x: -900, y: 300, r: 200, alpha: 0.12 },
          { id: 'licht-portal-2', x: 900, y: -300, r: 200, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -650, r: 200, alpha: 0.1 },
        ],
        // Farbstimmung: Nachtblau mit Violettstich
        mood: { tint: 'rgba(60, 50, 130, 0.10)', vignette: 0.68 },
      },
      // 2) Langer Gang (400 px breit) zwischen zwei Wandreihen (y ±220) mit je zwei Nischen-Öffnungen (240 px);
      //    in den Nischen dahinter vier Laternen. Engstelle: Wandende–Außenkante 180 px.
      {
        id: 'wandelgang', purpose: 'choke', w: 2400, h: 1700, start: [0, 0],
        shafts: [[-600, 0, 60], [500, -400, 55], [300, 500, 65]],
        runes: [[0, 0], [-800, 0], [800, 0], [0, -600]],
        obstacles: [
          // Nordreihe: Öffnungen x −640…−400 und 160…400
          { id: 'wand-n1', kind: 'slab', shape: 'rect', x: -830, y: -220, w: 380, h: 40 },
          { id: 'wand-n2', kind: 'slab', shape: 'rect', x: -120, y: -220, w: 560, h: 40 },
          { id: 'wand-n3', kind: 'slab', shape: 'rect', x: 710, y: -220, w: 620, h: 40 },
          // Südreihe: Öffnungen x −300…−60 und 520…760
          { id: 'wand-s1', kind: 'slab', shape: 'rect', x: -660, y: 220, w: 720, h: 40 },
          { id: 'wand-s2', kind: 'slab', shape: 'rect', x: 230, y: 220, w: 580, h: 40 },
          { id: 'wand-s3', kind: 'slab', shape: 'rect', x: 890, y: 220, w: 260, h: 40 },
          { id: 'laterne-1', kind: 'lantern', shape: 'circle', x: -520, y: -440, r: 24 },
          { id: 'laterne-2', kind: 'lantern', shape: 'circle', x: 280, y: -440, r: 24 },
          { id: 'laterne-3', kind: 'lantern', shape: 'circle', x: -180, y: 440, r: 24 },
          { id: 'laterne-4', kind: 'lantern', shape: 'circle', x: 640, y: 440, r: 24 },
        ],
        // Setzstücke (nur Deko): Spinnweben in den Ecken, Kerzenreste und zerbrochene Laternen außen; der Gang bleibt frei
        props: [
          { id: 'setz-netz-nw', kind: 'cobweb', x: -1075, y: -725, rot: 0, s: 1 },
          { id: 'setz-netz-ne', kind: 'cobweb', x: 1075, y: -725, rot: 90, s: 1 },
          { id: 'setz-netz-se', kind: 'cobweb', x: 1075, y: 725, rot: 180, s: 1 },
          { id: 'setz-netz-sw', kind: 'cobweb', x: -1075, y: 725, rot: 270, s: 1 },
          { id: 'setz-kerzen-nw', kind: 'candles', x: -720, y: -560, rot: 20, s: 1 },
          { id: 'setz-kerzen-no', kind: 'candles', x: 860, y: -480, rot: 160, s: 1 },
          { id: 'setz-laterne-sw', kind: 'brokenLantern', x: -900, y: 520, rot: 70, s: 1 },
          { id: 'setz-laterne-so', kind: 'brokenLantern', x: 1000, y: 540, rot: 250, s: 1 },
          { id: 'setz-ketten-nord', kind: 'chains', x: 0, y: -740, rot: 0, s: 1 },
        ],
        // Lichtinseln bei den Laternen (unter dem Laternenlicht)
        lights: [
          { id: 'licht-laterne-nw', x: -520, y: -440, r: 190, alpha: 0.12 },
          { id: 'licht-laterne-no', x: 280, y: -440, r: 190, alpha: 0.12 },
          { id: 'licht-laterne-so', x: 640, y: 440, r: 190, alpha: 0.12 },
        ],
        // Farbstimmung: tiefes Schiefer
        mood: { tint: 'rgba(24, 30, 64, 0.10)', vignette: 0.72 },
      },
      // 3) Säulenkreis (8 Säulen, Radius 450, Lücken 256 px) um die Mitte, vier Laternen in den Ecken.
      {
        id: 'thronvorsaal', purpose: 'circle', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-300, -300, 60], [400, 200, 55], [0, 500, 65]],
        runes: [[0, 0], [-800, 0], [800, 0], [0, 600]],
        obstacles: [
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: 450, y: 0, r: 44 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: 318, y: 318, r: 44 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: 0, y: 450, r: 44 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: -318, y: 318, r: 44 },
          { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -450, y: 0, r: 44 },
          { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: -318, y: -318, r: 44 },
          { id: 'saeule-7', kind: 'pillar', shape: 'circle', x: 0, y: -450, r: 44 },
          { id: 'saeule-8', kind: 'pillar', shape: 'circle', x: 318, y: -318, r: 44 },
          { id: 'laterne-1', kind: 'lantern', shape: 'circle', x: -760, y: -380, r: 24 },
          { id: 'laterne-2', kind: 'lantern', shape: 'circle', x: 760, y: -380, r: 24 },
          { id: 'laterne-3', kind: 'lantern', shape: 'circle', x: -760, y: 380, r: 24 },
          { id: 'laterne-4', kind: 'lantern', shape: 'circle', x: 760, y: 380, r: 24 },
        ],
        // Setzstücke (nur Deko): Spinnweben in den Ecken, Kerzenreste und zerbrochene Laternen außerhalb des Säulenkreises
        props: [
          { id: 'setz-netz-nw', kind: 'cobweb', x: -1075, y: -675, rot: 0, s: 1 },
          { id: 'setz-netz-ne', kind: 'cobweb', x: 1075, y: -675, rot: 90, s: 1 },
          { id: 'setz-netz-se', kind: 'cobweb', x: 1075, y: 675, rot: 180, s: 1 },
          { id: 'setz-netz-sw', kind: 'cobweb', x: -1075, y: 675, rot: 270, s: 1 },
          { id: 'setz-kerzen-nw', kind: 'candles', x: -900, y: -560, rot: 10, s: 1 },
          { id: 'setz-kerzen-so', kind: 'candles', x: 880, y: 560, rot: 190, s: 1 },
          { id: 'setz-laterne-west', kind: 'brokenLantern', x: -1020, y: 0, rot: 30, s: 1 },
          { id: 'setz-laterne-ost', kind: 'brokenLantern', x: 1020, y: 60, rot: 210, s: 1 },
          { id: 'setz-kerzen-sued', kind: 'candles', x: -520, y: 700, rot: 0, s: 1 },
        ],
        // Lichtinseln bei den Eck-Laternen (unter dem Laternenlicht)
        lights: [
          { id: 'licht-laterne-nw', x: -760, y: -380, r: 190, alpha: 0.12 },
          { id: 'licht-laterne-so', x: 760, y: 380, r: 190, alpha: 0.12 },
          { id: 'licht-laterne-no', x: 760, y: -380, r: 190, alpha: 0.1 },
        ],
        // Farbstimmung: dunkles Schiefer
        mood: { tint: 'rgba(30, 34, 74, 0.10)', vignette: 0.70 },
      },
    ],

    // Thronsaal (rechteckig, keine Ecken/Rand): Thron im Norden, 6 Laternen, 8 Säulen an den Seiten (Abstand zu den Portalen
    // ≥ 240 px), Mitte (r 400) frei mit drei Echo-Plätzen, Mondflecken im Mittelgang.
    bossArena: {
      id: 'thronsaal', purpose: 'circle', w: 2400, h: 1800, start: [0, 0],
      shafts: [[-500, -300, 60], [600, 300, 55], [0, -420, 65]],
      runes: [[-300, 0], [300, 0], [0, 420], [0, -400]],
      obstacles: [
        { id: 'thron', kind: 'throne', shape: 'rect', x: 0, y: -600, w: 240, h: 120 },
        { id: 'laterne-1', kind: 'lantern', shape: 'circle', x: -620, y: 0, r: 24, lit: true },
        { id: 'laterne-2', kind: 'lantern', shape: 'circle', x: 620, y: 0, r: 24, lit: true },
        { id: 'laterne-3', kind: 'lantern', shape: 'circle', x: -520, y: -430, r: 24, lit: true },
        { id: 'laterne-4', kind: 'lantern', shape: 'circle', x: 520, y: -430, r: 24, lit: true },
        { id: 'laterne-5', kind: 'lantern', shape: 'circle', x: -520, y: 430, r: 24, lit: true },
        { id: 'laterne-6', kind: 'lantern', shape: 'circle', x: 520, y: 430, r: 24, lit: true },
        { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: -900, y: -380, r: 50 },
        { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: 900, y: -380, r: 50 },
        { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: -900, y: 380, r: 50 },
        { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: 900, y: 380, r: 50 },
      ],
      marks: [
        { id: 'echo-platz-1', kind: 'echo', shape: 'circle', x: 0, y: -150, r: 60 },
        { id: 'echo-platz-2', kind: 'echo', shape: 'circle', x: -170, y: 100, r: 60 },
        { id: 'echo-platz-3', kind: 'echo', shape: 'circle', x: 170, y: 100, r: 60 },
      ],
      deco: [
        { id: 'portal-a', kind: 'portal', x: -880, y: 0, r: 90 },
        { id: 'portal-b', kind: 'portal', x: 880, y: 0, r: 90 },
        { id: 'mondfleck-1', kind: 'moon', x: -300, y: -300, r: 120 },
        { id: 'mondfleck-2', kind: 'moon', x: 300, y: -300, r: 120 },
        { id: 'mondfleck-3', kind: 'moon', x: -300, y: 300, r: 120 },
        { id: 'mondfleck-4', kind: 'moon', x: 300, y: 300, r: 120 },
      ],
      // Setzstücke (nur Deko): Kerzenreste am Thron, zerbrochene Laternen an den Portalen, Spinnweben in den Ecken
      props: [
        { id: 'setz-kerzen-thron-w', kind: 'candles', x: -260, y: -650, rot: 0, s: 1 },
        { id: 'setz-kerzen-thron-o', kind: 'candles', x: 260, y: -650, rot: 0, s: 1 },
        { id: 'setz-kerzen-sw', kind: 'candles', x: -520, y: 570, rot: 0, s: 1 },
        { id: 'setz-laterne-west', kind: 'brokenLantern', x: -740, y: -190, rot: 30, s: 1 },
        { id: 'setz-laterne-ost', kind: 'brokenLantern', x: 740, y: 190, rot: 210, s: 1 },
        { id: 'setz-netz-nw', kind: 'cobweb', x: -1040, y: -760, rot: 0, s: 1 },
        { id: 'setz-netz-ne', kind: 'cobweb', x: 1040, y: -760, rot: 90, s: 1 },
        { id: 'setz-netz-sw', kind: 'cobweb', x: -1040, y: 760, rot: 270, s: 1 },
        { id: 'setz-netz-se', kind: 'cobweb', x: 1040, y: 760, rot: 180, s: 1 },
      ],
      // Lichtinseln an den Portalen und am Thron (unter dem Laternenlicht)
      lights: [
        { id: 'licht-portal-a', x: -880, y: 0, r: 200, alpha: 0.12 },
        { id: 'licht-portal-b', x: 880, y: 0, r: 200, alpha: 0.12 },
        { id: 'licht-thron', x: 0, y: -700, r: 240, alpha: 0.1 },
      ],
      // Farbstimmung: Nachtviolett
      mood: { tint: 'rgba(50, 40, 100, 0.12)', vignette: 0.74 },
    },
  };

  // ===================== B6 Frosthalle (Eis) – dunkles Eisglas drinnen (25–37 %), nie hell wie das Eisreich (81 %, draußen) =====================
  const frost = {
    palette: {
      floor: '#3a5470', slab: '#3e5a76', wall: '#1e3048', vein: '#cfe6f5', core: '#eaf6ff',
      coal: '#0e1a2c', coal2: '#1c2c44', background: '#060c16',
    },
    wall: { thickness: 56 },
    light: { color: '#bfe0ff', alpha: [0.06, 0.10], hz: 0.5, flicker: 0.05 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.5 },
    particles: [
      { kind: 'snow', count: 30, colors: ['#b8d0e8', '#9ab4cc'] }, // Schneetreiben (gedämpft, nie reinweiß)
      { kind: 'sparkle', count: 10, colors: ['#cfe6f5'] },          // Reif glitzert
    ],
    tint: 'rgba(40, 70, 130, 0.07)',
    vignette: 0.64,
    // Raum-Look (art-director 18.12.2026, T2 Teil 4a): Eisglas-Platten mit Frostadern, Eisblöcke facettiert (ob.rock*), Eissäulen
    look: {
      floor: {
        split: 'free', big: 320, small: 85, band: 520, curve: 1.3, skew: 1.1, chips: 0.3, round: 0.12,
        colors: ['#2e445c', '#364e68', '#3a5470', '#466480'], vary: 0.06,
        joint: '#16243a', jointWidth: [2, 4.5], calm: 0.6, light: '#8cb8dc', shadow: '#08101e', bevel: [0.35, 0.9],
        mottle: 0.08, cracks: 0.25,
        accent: { kind: 'vein', color: '#9cc4e0', core: '#cfe6f5', width: 2, alpha: 0.35, coreAlpha: 0.25, share: 0.05, edge: true }, // Frostadern
      },
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      water: { deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 },
      // Oberseiten ≥ 15 Y-Punkte über der hellsten Platte (Y 94): Säule 168, Eisblock 153, Thron/Wand 145 (am Rand lesbar als Deckung)
      ob: {
        pillarTop: '#8cb0cc', pillarSide: '#46647f', pillarEdge: '#b4d4ec', brazierRim: '#8cb0cc',
        rockTop: '#7ca0c0', rockSide: '#3e5a74', rockEdge: '#a4c8e4',
        slabTop: '#7498b8', slabSide: '#3a566f', slabEdge: '#98bcd8',
        anvil: '#7498b8', anvilEdge: '#98bcd8', outline: '#040a14', shadow: '#02060e',
        // Eisberge (T3 Nachbesserung 22.12.): heller als Eisblöcke (Oberseite Y ≈ 186), Fuß dunkler als der Boden, Kern bläulich-weiß abgedunkelt (T4 A1: hellster Ton ≈ #d6e6f2, nie reinweiß, Abstand zu hellen Warnflächen)
        bergTop: '#94b8d8', bergSide: '#42638a', bergEdge: '#c4e0f4', bergFoot: '#1b3550', bergGlint: '#c4dcee', bergSnow: '#d6e6f2', bergWater: '#9fd4ff',
      },
      edge: { mass: '#0a1220', massEdge: '#22364e', boulder: '#2a405a', boulderEdge: '#44607e', jag: 36, inset: 6 },
      deco: {
        rubble: '#2e445c', boulder: '#2a405a', boulderEdge: '#44607e', ash: '#3a5470', lichen: null,
        band: 200, fade: 420, density: 8, cornerPile: 5,
      },
      mood: { fog: '#2a405a', vignette: '#060c16', shaft: '#bfe0ff', cool: null, center: '#9cc4e0', centerAlpha: 0.04 },
      rune: '#9cc4e0', runeAlpha: 0.35,
      // Lebendiger Raum: Frostadern in Eisblöcken und Säulen, Schnee rieselt von der Decke (Ereignis), Kristall-Licht kühl; nie warm
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 10, alpha: 0.5 },
        metal: { lit: '#b4d4ec', mid: '#7498b8', dark: '#1a2840', soot: '#02060e' }, // Pflichtwerte (keine Kohlebecken)
        crack: '#b4d4ec',
        props: { metal: '#5a7088', lit: '#6a82a0', dark: '#1a2840', wood: '#3a3a48', slag: '#101a2c', ash: '#243650', ice: '#668aa6', snow: '#6e88a0', glint: '#a8d0ec' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'frost', color: '#1a2a40', edge: '#cfe6f5' }, // Bodenrune abgetreten + Reif-Abrieb
        veins: { color: '#cfe6f5', alpha: 0.45, width: 1, n: 4 },  // Frostadern (Eisblock, Säule)
        corners: 0.34,
        lightColor: '#a8ccf0',
        pulse: { hz: 0.3, r: 0.05, alpha: 0.12 },
        overLight: 0.3,
        flicker: { hz: [0.5, 0.9], amp: 0.08 },
        events: { every: 8, kinds: ['dust'], dust: 14, dustColor: '#b8d0e8' }, // Schnee rieselt von der Decke
      },
    },
    // Klangkulisse: Wind (Rauschen mit wanderndem Filter), seltenes Eisknacken (leise, kurz)
    ambience: {
      wash: { f: 700, q: 0.8, v: 0.14, lfo: 0.08, depth: 0.5, sweep: 260 },
      crack: { every: [12, 26], hits: [1, 2], gap: 0.22, f: 3200, f1: 1800, d: 0.07, v: 0.05, wave: 'noise', near: true },
      enter: { f: [160, 110], d: 1.3, v: 0.22 },
    },
    rooms: [
      // 1) Eisfläche (cover): drei große Eisberge (Halbmesser ≈ 90–115, alle ≥ 420 px von der Wand; T3-Sichtprobe: Verdeckung ≤ 5,1 s), ein kleiner Eisblock, zwei Säulen, große freie Fläche.
      //    Engster Durchgang: Säule ↔ Berg ≈ 315 px, Berge untereinander weiter. Start [0,0]: nächster Berg ≈ 500 px entfernt.
      //    T4 A1: dazu drei große Randberge aus der Wand (randberg-nw, -so, -no; je ≈ 490–620 px lang, höchstens ≈ 275 px tief im Feld, edge).
      //    Engster Abstand Randberg ↔ anderes Hindernis ≈ 270 px (randberg-so ↔ eisberg-2); Seitenmitten (x 0 / y 0) frei.
      {
        id: 'eisflaeche', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, -100, 60], [500, 200, 55], [0, -500, 65]],
        runes: [[-700, 60], [700, -60], [0, -250], [0, 260]],
        obstacles: [
          { id: 'eisberg-1', kind: 'iceberg', shape: 'poly', x: -640, y: -250, smooth: 0,
            points: [[109, -4], [101, 70], [52, 82], [-9, 97], [-47, 90], [-108, 50], [-99, 4], [-86, -60], [-66, -104], [10, -101], [49, -95], [102, -48]] },
          { id: 'eisberg-2', kind: 'iceberg', shape: 'poly', x: 640, y: 250, smooth: 0,
            points: [[111, -4], [78, 55], [57, 90], [-11, 125], [-48, 92], [-101, 47], [-114, 4], [-85, -61], [-63, -101], [10, -100], [51, -96], [94, -43]] },
          { id: 'eisberg-3', kind: 'iceberg', shape: 'poly', x: 420, y: -290, smooth: 0,
            points: [[103, -4], [68, 48], [45, 73], [-9, 88], [-40, 73], [-91, 41], [-82, 3], [-70, -50], [-48, -78], [9, -84], [47, -87], [81, -37]] },
          { id: 'eisblock-3', kind: 'ice', shape: 'poly', x: -300, y: 330, smooth: 0,
            points: [[-60, -37], [0, -67], [56, -30], [64, 34], [-4, 64], [-56, 30]] },
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: 0, y: -430, r: 46 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: 200, y: 430, r: 46 },
          // Randberge (T4 A1): wachsen aus der Wand. Außenpunkte liegen ≈ 70 px hinter dem Feldrand (Bildrand 80 px) und sind in Stufen von höchstens ≈ 100 px gesetzt, damit keine gerade Kante im Feld entsteht; feldseitig 9–10 Knicke.
          { id: 'randberg-nw', kind: 'iceberg', shape: 'poly', x: -980, y: -690, smooth: 0, edge: true,
            points: [[-285, -120], [-250, -178], [-130, -172], [-20, -180], [60, -150], [70, -80], [90, -30], [100, 40], [85, 100], [50, 140], [-20, 120], [-90, 150], [-150, 115], [-210, 135], [-250, 100], [-290, 60]] },
          { id: 'randberg-so', kind: 'iceberg', shape: 'poly', x: 1000, y: 700, smooth: 0, edge: true,
            points: [[270, 150], [200, 172], [60, 165], [-80, 172], [-200, 170], [-230, 110], [-235, 40], [-210, -20], [-225, -80], [-170, -125], [-100, -150], [-40, -125], [30, -165], [100, -140], [170, -160], [240, -125], [272, -60], [268, 20], [275, 90]] },
          { id: 'randberg-no', kind: 'iceberg', shape: 'poly', x: 1000, y: -600, smooth: 0, edge: true,
            points: [[270, -265], [190, -272], [100, -268], [20, -272], [-20, -262], [-45, -200], [-70, -140], [-55, -80], [-75, -20], [-45, 40], [-10, 100], [30, 150], [85, 190], [140, 220], [190, 260], [270, 270], [272, 180], [268, 90], [274, 0], [270, -90], [272, -180]] },
        ],
        // Setzstücke in den Randzonen (|y| ≥ 640 oder |x| ≥ 1000), nie in der Mitte; unter den Randbergen verschoben (wehe-so, splitter-ost, wehe-nw)
        props: [
          { id: 'setz-wehe-nw', kind: 'snowDrift', x: -1000, y: -60, rot: 20, s: 1 },
          { id: 'setz-wehe-so', kind: 'snowDrift', x: 1070, y: 420, rot: 200, s: 1 },
          { id: 'setz-splitter-ost', kind: 'iceShards', x: 1060, y: -200, rot: 40, s: 1 },
          { id: 'setz-splitter-west', kind: 'iceShards', x: -1050, y: 320, rot: 130, s: 1 },
          { id: 'setz-waffe-sw', kind: 'frozenWeapon', x: -700, y: 690, rot: 70, s: 1 },
          { id: 'setz-waffe-no', kind: 'frozenWeapon', x: 700, y: -690, rot: 250, s: 1 },
          { id: 'setz-ketten-nord', kind: 'chains', x: 0, y: -690, rot: 0, s: 1 },
          { id: 'setz-ketten-west', kind: 'chains', x: -1000, y: 0, rot: 90, s: 1 },
          { id: 'setz-klinge-ost', kind: 'blade', x: 1000, y: 40, rot: 300, s: 1 },
        ],
        lights: [
          { id: 'licht-eis-nw', x: -620, y: -280, r: 200, alpha: 0.14 },
          { id: 'licht-eis-so', x: 620, y: 280, r: 200, alpha: 0.14 },
          { id: 'licht-nord', x: 0, y: -640, r: 180, alpha: 0.12 },
        ],
        mood: { tint: 'rgba(40, 70, 130, 0.08)', vignette: 0.66 },
      },
      // 2) Säulenhalle (cover): zwei Säulenreihen (y ±380, Abstand 400) und je Seite zwei Eisberge (±420 und ±820, y 0) zwischen den Reihen
      //    (Halbbreite ≈ 85, Halbhöhe ≈ 96, ≥ 296 px von der Wand), dazwischen eine Sichtgasse von 220 px.
      //    Engster Durchgang: Eisberg ↔ Eisberg ≈ 220 px (Säulenreihen unverändert, Säule ↔ Säule 308 px).
      //    T4 A1: dazu zwei große Randberge aus den Ecken NO und SW (randberg-no, -sw; je ≈ 630 px lang, höchstens ≈ 255 px tief im Feld, edge).
      //    Engster Abstand Randberg ↔ Säule ≈ 340 px (Rand-Rand, Säulenradius 46 abgezogen); Seitenmitten frei.
      {
        id: 'saeulenhalle', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-600, 0, 60], [500, -300, 55], [300, 400, 65]],
        runes: [[-300, 0], [300, 0], [0, -200], [0, 200]],
        obstacles: [
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: -600, y: -380, r: 46 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: -200, y: -380, r: 46 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: 200, y: -380, r: 46 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: 600, y: -380, r: 46 },
          { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -600, y: 380, r: 46 },
          { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: -200, y: 380, r: 46 },
          { id: 'saeule-7', kind: 'pillar', shape: 'circle', x: 200, y: 380, r: 46 },
          { id: 'saeule-8', kind: 'pillar', shape: 'circle', x: 600, y: 380, r: 46 },
          { id: 'eisberg-1a', kind: 'iceberg', shape: 'poly', x: -420, y: 0, smooth: 0,
            points: [[84, -4], [63, 75], [38, 103], [-5, 88], [-29, 87], [-66, 48], [-90, 4], [-67, -81], [-30, -81], [6, -91], [28, -85], [62, -45]] },
          { id: 'eisberg-1b', kind: 'iceberg', shape: 'poly', x: -820, y: 0, smooth: 0,
            points: [[-84, -4], [-63, 75], [-38, 103], [5, 88], [29, 87], [66, 48], [90, 4], [67, -81], [30, -81], [-6, -91], [-28, -85], [-62, -45]] },
          { id: 'eisberg-2a', kind: 'iceberg', shape: 'poly', x: 420, y: 0, smooth: 0,
            points: [[87, -2], [67, 81], [29, 81], [-6, 91], [-31, 90], [-77, 56], [-80, 2], [-54, -67], [-36, -99], [5, -83], [27, -79], [72, -52]] },
          { id: 'eisberg-2b', kind: 'iceberg', shape: 'poly', x: 820, y: 0, smooth: 0,
            points: [[-87, -2], [-67, 81], [-29, 81], [6, 91], [31, 90], [77, 56], [80, 2], [54, -67], [36, -99], [-5, -83], [-27, -79], [-72, -52]] },
          // Randberge (T4 A1): zwei große Eisberge aus den Ecken NO und SW. Außenpunkte ≈ 70 px hinter dem Feldrand (Bildrand 80 px), in Stufen von höchstens ≈ 100 px; feldseitig 10 Knicke.
          { id: 'randberg-no', kind: 'iceberg', shape: 'poly', x: 1000, y: -600, smooth: 0, edge: true,
            points: [[272, -268], [190, -274], [100, -266], [10, -272], [-100, -268], [-190, -274], [-250, -200], [-230, -145], [-190, -105], [-140, -70], [-95, -35], [-50, 0], [-10, 25], [45, 55], [100, 80], [160, 110], [235, 112], [272, 100], [268, 20], [274, -70], [270, -170]] },
          { id: 'randberg-sw', kind: 'iceberg', shape: 'poly', x: -1000, y: 700, smooth: 0, edge: true,
            points: [[-272, 172], [-190, 174], [-100, 168], [0, 172], [100, 168], [190, 174], [240, 170], [250, 100], [230, 40], [190, 5], [150, -30], [105, -65], [60, -100], [10, -130], [-45, -150], [-100, -190], [-160, -200], [-240, -195], [-272, -110], [-266, -30], [-274, 50], [-268, 130]] },
        ],
        props: [
          { id: 'setz-wehe-nw', kind: 'snowDrift', x: -1000, y: -640, rot: 10, s: 1 },
          { id: 'setz-wehe-so', kind: 'snowDrift', x: 1000, y: 640, rot: 190, s: 1 },
          { id: 'setz-splitter-west', kind: 'iceShards', x: -1050, y: 330, rot: 60, s: 1 },
          { id: 'setz-splitter-ost', kind: 'iceShards', x: 1050, y: -330, rot: 240, s: 1 },
          { id: 'setz-waffe-sued', kind: 'frozenWeapon', x: -300, y: 690, rot: 100, s: 1 },
          { id: 'setz-waffe-nord', kind: 'frozenWeapon', x: 300, y: -690, rot: 280, s: 1 },
          { id: 'setz-ketten-sued', kind: 'chains', x: 0, y: 690, rot: 90, s: 1 },
          { id: 'setz-klinge-ost', kind: 'blade', x: 1000, y: 560, rot: 330, s: 1 },
          { id: 'setz-splitter-mitte-west', kind: 'iceShards', x: -1000, y: -560, rot: 150, s: 1 },
        ],
        lights: [
          { id: 'licht-saeule-nw', x: -600, y: -380, r: 180, alpha: 0.14 },
          { id: 'licht-saeule-so', x: 600, y: 380, r: 180, alpha: 0.14 },
          { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(40, 70, 130, 0.08)', vignette: 0.68 },
      },
      // 3) Thronvorhof (choke): vier Eisberge (y ±355, ≥ 355 px von der Wand): Nord-Tor aus zwei
      //    Bergen (±200, Halbbreite ≈ 70) mit 250 px Lücke, Süd-Flügel an den Seiten (±640, Halbbreite ≈ 120), dazu zwei Säulen.
      //    Engster Durchgang: Säule ↔ Süd-Berg ≈ 244 px, Lücke im Nord-Tor 250 px (T3-Sichtprobe: Verdeckung ≤ 4,1 s).
      //    T4 A1: dazu drei große Randberge in den Ecken NW, NO, SW (randberg-nw, -no, -sw; je ≈ 500–620 px lang, höchstens ≈ 330 px tief, edge).
      //    Engster Abstand Randberg ↔ anderes Hindernis ≈ 280 px (randberg-sw ↔ eisberg-s1); Seitenmitten und Südost-Ecke frei.
      {
        id: 'thronvorhof', purpose: 'choke', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-600, 0, 60], [600, 100, 55], [0, -500, 65]],
        runes: [[0, -200], [0, 200], [-300, 0], [300, 0]],
        obstacles: [
          { id: 'eisberg-n1a', kind: 'iceberg', shape: 'poly', x: -200, y: -355, smooth: 0,
            points: [[75, -2], [43, 62], [23, 77], [-5, 90], [-22, 77], [-53, 44], [-74, 2], [-44, -65], [-26, -85], [5, -82], [22, -77], [54, -45]] },
          { id: 'eisberg-n2a', kind: 'iceberg', shape: 'poly', x: 200, y: -355, smooth: 0,
            points: [[-75, -1], [-41, 73], [-21, 86], [4, 89], [22, 90], [58, 57], [56, 1], [39, -69], [22, -87], [-5, -90], [-22, -90], [-48, -48]] },
          { id: 'eisberg-s1', kind: 'iceberg', shape: 'poly', x: -640, y: 355, smooth: 0,
            points: [[119, 0], [80, 61], [44, 76], [-9, 70], [-36, 63], [-86, 36], [-130, 0], [-83, -63], [-38, -65], [8, -67], [38, -67], [88, -37]] },
          { id: 'eisberg-s2', kind: 'iceberg', shape: 'poly', x: 640, y: 355, smooth: 0,
            points: [[124, 1], [80, 63], [36, 64], [-9, 65], [-42, 72], [-116, 47], [-111, -1], [-69, -54], [-41, -73], [10, -68], [39, -66], [107, -44]] },
          { id: 'saeule-w', kind: 'pillar', shape: 'circle', x: -700, y: 0, r: 46 },
          { id: 'saeule-o', kind: 'pillar', shape: 'circle', x: 700, y: 0, r: 46 },
          // Randberge (T4 A1): aus den Ecken NW, NO und SW. Außenpunkte ≈ 70 px hinter dem Feldrand (Bildrand 80 px), in Stufen von höchstens ≈ 100 px; feldseitig 9–10 Knicke.
          { id: 'randberg-nw', kind: 'iceberg', shape: 'poly', x: -1000, y: -700, smooth: 0, edge: true,
            points: [[-272, -100], [-245, -168], [-140, -172], [-30, -170], [30, -165], [70, -130], [95, -70], [105, -15], [90, 40], [125, 100], [90, 155], [25, 145], [-30, 125], [-90, 160], [-150, 125], [-200, 145], [-245, 105], [-272, 40], [-268, -40]] },
          { id: 'randberg-no', kind: 'iceberg', shape: 'poly', x: 1000, y: -600, smooth: 0, edge: true,
            points: [[270, -265], [190, -272], [100, -268], [20, -272], [-20, -262], [-45, -200], [-70, -140], [-55, -80], [-75, -20], [-45, 40], [-10, 100], [30, 150], [85, 190], [140, 220], [190, 260], [270, 255], [268, 170], [274, 80], [270, 0], [272, -90], [268, -180]] },
          { id: 'randberg-sw', kind: 'iceberg', shape: 'poly', x: -1000, y: 700, smooth: 0, edge: true,
            points: [[-270, 170], [-190, 174], [-100, 168], [-20, 172], [60, 168], [85, 110], [105, 50], [90, -10], [110, -60], [75, -110], [10, -140], [-50, -125], [-110, -155], [-170, -140], [-235, -170], [-272, -100], [-266, -20], [-274, 60], [-270, 130]] },
        ],
        props: [
          { id: 'setz-wehe-nw', kind: 'snowDrift', x: -720, y: -670, rot: 30, s: 1 },
          { id: 'setz-wehe-so', kind: 'snowDrift', x: 1000, y: 640, rot: 210, s: 1 },
          { id: 'setz-splitter-west', kind: 'iceShards', x: -1050, y: 100, rot: 20, s: 1 },
          { id: 'setz-splitter-ost', kind: 'iceShards', x: 1050, y: -120, rot: 200, s: 1 },
          { id: 'setz-waffe-sw', kind: 'frozenWeapon', x: -300, y: 690, rot: 80, s: 1 },
          { id: 'setz-waffe-no', kind: 'frozenWeapon', x: 400, y: -690, rot: 260, s: 1 },
          { id: 'setz-ketten-no', kind: 'chains', x: 700, y: -680, rot: 0, s: 1 },
          { id: 'setz-ketten-sued', kind: 'chains', x: 0, y: 690, rot: 90, s: 1 },
        ],
        lights: [
          { id: 'licht-riegel-nw', x: -700, y: -350, r: 190, alpha: 0.13 },
          { id: 'licht-riegel-so', x: 460, y: 350, r: 190, alpha: 0.13 },
          { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(40, 70, 130, 0.09)', vignette: 0.7 },
      },
    ],
    // Bossarena Frostthron (Isvaldra): Thron im Norden auf der Plattform, sechs Eisblöcke bei r ≈ 660–780 als Deckung.
    // Engster Durchgang ≈ 249 px (Eisblock-3 ↔ Eisblock-5, Block-Halbmesser 100); Thron ↔ Nordwand 270 px.
    bossArena: {
      id: 'frostthron', purpose: 'circle', w: 2400, h: 1800, start: [0, 0],
      shafts: [[-600, -200, 60], [600, -200, 55], [0, 400, 65]],
      runes: [[0, -250], [0, 250], [-250, 0], [250, 0]],
      obstacles: [
        { id: 'eisthron', kind: 'throne', shape: 'rect', x: 0, y: -570, w: 240, h: 120 },
        { id: 'eisblock-1', kind: 'ice', shape: 'poly', x: -660, y: -300, smooth: 0,
            points: [[-60, -80], [25, -90], [80, -45], [88, 35], [35, 85], [-55, 78], [-90, 10]] },
        { id: 'eisblock-2', kind: 'ice', shape: 'poly', x: 660, y: -300, smooth: 0,
            points: [[-85, -30], [-40, -85], [30, -80], [85, -30], [75, 50], [10, 88], [-60, 60]] },
        { id: 'eisblock-3', kind: 'ice', shape: 'poly', x: -760, y: 140, smooth: 0,
            points: [[-80, -50], [0, -90], [75, -40], [85, 45], [-5, 85], [-75, 40]] },
        { id: 'eisblock-4', kind: 'ice', shape: 'poly', x: 760, y: 140, smooth: 0,
            points: [[-45, -85], [35, -90], [85, -35], [88, 30], [40, 85], [-35, 80], [-85, 35], [-90, -30]] },
        { id: 'eisblock-5', kind: 'ice', shape: 'poly', x: -520, y: 520, smooth: 0,
            points: [[-85, -30], [-40, -85], [30, -80], [85, -30], [75, 50], [10, 88], [-60, 60]] },
        { id: 'eisblock-6', kind: 'ice', shape: 'poly', x: 520, y: 520, smooth: 0,
            points: [[-60, -80], [25, -90], [80, -45], [88, 35], [35, 85], [-55, 78], [-90, 10]] },
      ],
      marks: [
        { id: 'thron-plattform', kind: 'platform', shape: 'rect', x: 0, y: -570, w: 600, h: 320 },
        // Wärmeplätze: je ≤ 700 px zum nächsten (Abstand 680)
        { id: 'waerme-platz-1', kind: 'rest', shape: 'circle', x: -340, y: -340, r: 110 },
        { id: 'waerme-platz-2', kind: 'rest', shape: 'circle', x: 340, y: -340, r: 110 },
        { id: 'waerme-platz-3', kind: 'rest', shape: 'circle', x: -340, y: 340, r: 110 },
        { id: 'waerme-platz-4', kind: 'rest', shape: 'circle', x: 340, y: 340, r: 110 },
        // Eiswachstum: ~140–185 px neben je einem Block, ≥ 300 px von jedem Wärmeplatz; T4 B1: becomes 'ice' (Isvaldra P3, facettierter Block
        // r × 0,75 ≈ 70 px, vorgebacken) – r 60 → 95
        { id: 'eiswachstum-1', kind: 'spot', shape: 'circle', x: -800, y: -420, r: 95, becomes: 'ice' },
        { id: 'eiswachstum-2', kind: 'spot', shape: 'circle', x: 800, y: -420, r: 95, becomes: 'ice' },
        { id: 'eiswachstum-3', kind: 'spot', shape: 'circle', x: -840, y: 270, r: 95, becomes: 'ice' },
        { id: 'eiswachstum-4', kind: 'spot', shape: 'circle', x: 840, y: 270, r: 95, becomes: 'ice' },
        { id: 'eiswachstum-5', kind: 'spot', shape: 'circle', x: -660, y: 560, r: 95, becomes: 'ice' },
        { id: 'eiswachstum-6', kind: 'spot', shape: 'circle', x: 660, y: 560, r: 95, becomes: 'ice' },
      ],
      props: [
        { id: 'setz-wehe-nw', kind: 'snowDrift', x: -1000, y: -720, rot: 20, s: 1 },
        { id: 'setz-wehe-so', kind: 'snowDrift', x: 1000, y: 720, rot: 200, s: 1 },
        { id: 'setz-splitter-west', kind: 'iceShards', x: -1050, y: -20, rot: 50, s: 1 },
        { id: 'setz-splitter-ost', kind: 'iceShards', x: 1050, y: -20, rot: 230, s: 1 },
        { id: 'setz-waffe-sw', kind: 'frozenWeapon', x: -1000, y: 640, rot: 70, s: 1 },
        { id: 'setz-waffe-so', kind: 'frozenWeapon', x: 1000, y: 640, rot: 250, s: 1 },
        { id: 'setz-klinge-sued', kind: 'blade', x: 0, y: 780, rot: 90, s: 1 },
        { id: 'setz-ketten-nw', kind: 'chains', x: -420, y: -790, rot: 0, s: 1 },
        { id: 'setz-ketten-no', kind: 'chains', x: 420, y: -790, rot: 180, s: 1 },
      ],
      lights: [
        { id: 'licht-thron', x: 0, y: -570, r: 220, alpha: 0.16 },
        { id: 'licht-waerme-sw', x: -340, y: 340, r: 170, alpha: 0.12 },
        { id: 'licht-waerme-so', x: 340, y: 340, r: 170, alpha: 0.12 },
      ],
      mood: { tint: 'rgba(40, 70, 130, 0.09)', vignette: 0.7 },
    },
  };

  // ===================== B7 Sporenkeller (Gift) – Gift-Grün dunkel (≤ 40 %), helle Limette gehört dem Heil-Signal =====================
  const sporen = {
    palette: {
      floor: '#252e1f', slab: '#2c3626', wall: '#161c14', vein: '#3d5a1e', core: '#c8d8b8',
      coal: '#0c1009', coal2: '#161c14', background: '#070a06',
    },
    wall: { thickness: 56 },
    light: { color: '#d8d890', alpha: [0.05, 0.09], hz: 0.4, flicker: 0.06 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.4 },
    particles: [
      { kind: 'mote', count: 20, colors: ['#c8d8b8', '#a8b890'] }, // Sporen treiben (blass, kaum gesättigt – nie Limette)
    ],
    tint: 'rgba(40, 60, 20, 0.08)',
    vignette: 0.68,
    // Raum-Look (art-director 18.12.2026, T2 Teil 4a): Moderboden mit nassen Fugen, Giftbecken (Graben „water“ mit eigenen Farben),
    // Fässer (ob.pillar*), Rohre (ob.slab*) – grau-grün, nie Rost (Orange = Gefahr)
    look: {
      floor: {
        split: 'free', big: 300, small: 80, band: 520, curve: 1.3, skew: 1.1, chips: 0.35, round: 0.2,
        colors: ['#1e271a', '#252e1f', '#2c3624', '#343f2a'], vary: 0.06,
        joint: '#0e140c', jointWidth: [2, 4.5], calm: 0.6, light: '#4a5a38', shadow: '#080c06', bevel: [0.35, 0.95],
        mottle: 0.14, cracks: 0.15,
        accent: { kind: 'wet', color: '#3d5a1e', width: 2, alpha: 0.5, share: 0.14, edge: true }, // nasse Schleimfugen
      },
      // Giftbecken: alle Grüntöne Y ≤ 103 (kein Farbton 70–110° mit Sättigung > 0,5 über Y 115 = Heil-Limette)
      water: {
        deep: '#0c1a0e', mid: '#1c3a1a', rim: '#3d5a1e', lip: '#4a5a38', caustic: '#547030',
        causticAlpha: 0.30, hz: 0.3, glow: '#5a7a2a', glowAlpha: 0.12, glowR: 40,
      },
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      ob: {
        pillarTop: '#6a7260', pillarSide: '#3e4636', pillarEdge: '#8a947c', brazierRim: '#6a7260',
        rockTop: '#646c5a', rockSide: '#3a4232', rockEdge: '#838d76',
        slabTop: '#5e6856', slabSide: '#343c2e', slabEdge: '#7c866f',
        anvil: '#5e6856', anvilEdge: '#7c866f', outline: '#060a04', shadow: '#030502',
      },
      edge: { mass: '#0c1009', massEdge: '#232c1c', boulder: '#2c3624', boulderEdge: '#46523a', jag: 40, inset: 6 },
      deco: {
        rubble: '#1e271a', boulder: '#2c3624', boulderEdge: '#46523a', ash: '#343f2a', lichen: '#3d5a1e',
        band: 200, fade: 420, density: 9, cornerPile: 5,
      },
      mood: { fog: '#343f2a', vignette: '#070a06', shaft: '#d8d890', cool: null, center: '#a8b890', centerAlpha: 0.04 },
      rune: '#a8b890', runeAlpha: 0.35,
      // Lebendiger Raum: Pfützen blubbern (Ringe auf den Becken), Schleim auf der Schattenseite, Lachen unter Fässern/Rohren,
      // Pilzlicht gelblich-weiß mit Sporen in den Lichtinseln, Tropfen
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 11, alpha: 0.55 },
        metal: { lit: '#8c9484', mid: '#5e6856', dark: '#12180f', soot: '#030502' }, // Fassreifen, Rohrflansche
        crack: '#838d76',
        props: { metal: '#4a5444', lit: '#525c4c', dark: '#12180f', wood: '#3a3426', slag: '#0e130c', ash: '#2a3224', bone: '#58584a', cap: '#5a5a3a', goo: '#2e4a1e', glint: '#c8c878' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'stain', color: '#2a3a22', edge: '#3d5a1e' }, // Bodenrune abgetreten + Schleimspur
        stain: '#2e4a1e',                                           // Lache unter Fässern, Tropfspuren an Rohren
        growth: { color: '#3d5a1e', alpha: 0.6, side: -1 },         // Schleim auf der Schattenseite
        corners: 0.34,
        lightColor: '#c8c878',
        pulse: { hz: 0.4, r: 0.05, alpha: 0.12 },
        overLight: 0.3,
        flicker: { hz: [0.5, 0.9], amp: 0.1 },
        ripple: { every: 1.4, dur: 1.0, r: [8, 18], alpha: 0.35, color: '#587436' }, // Pfützen blubbern
        motes: { n: 5, r: 6, color: '#c8c878', core: '#d8d890', alpha: 0.4, hz: 0.5, speed: 0.3 }, // Sporen im Pilzlicht
        events: { every: 7, kinds: ['drip', 'dust'], drips: 3, dripColor: '#8a9a70', dust: 10, dustColor: '#6a7258' },
      },
    },
    // Klangkulisse: dumpfes Grollen, Blubbern aus den Becken, Tropfen (Gruppe „Umgebung“, leise)
    ambience: {
      drone: { f: [55, 82.5], v: 0.2, lowpass: 260, lfo: 0.05, depth: 0.3 },
      bubble: { every: [1.5, 4], hits: [1, 3], gap: 0.18, f: 180, f1: 420, d: 0.09, v: 0.07, wave: 'sine', noise: 0, partial: 0, near: true },
      drip: { every: [2, 5], hits: [1, 2], gap: 0.4, f: 1100, f1: 1600, d: 0.1, v: 0.06, wave: 'sine', noise: 0, partial: 0, near: true },
      enter: { f: [90, 60], d: 1.2, v: 0.25 },
    },
    rooms: [
      // 1) Fässergewölbe (cover): vier berührende Fass-Gruppen (je 3, Abstand 64 = Rand an Rand) und zwei Einzelfässer.
      //    Engster Durchgang: Fass ↔ Außenkante ≈ 348 px, alle Gruppen > 500 px voneinander.
      {
        id: 'faessergewoelbe', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, -100, 60], [500, 100, 55], [0, 450, 65]],
        runes: [[-300, 0], [300, 0], [0, -200], [0, 200]],
        obstacles: [
          { id: 'fass-1', kind: 'barrel', shape: 'circle', x: -630, y: -320, r: 32 },
          { id: 'fass-2', kind: 'barrel', shape: 'circle', x: -566, y: -320, r: 32 },
          { id: 'fass-3', kind: 'barrel', shape: 'circle', x: 570, y: -320, r: 32 },
          { id: 'fass-4', kind: 'barrel', shape: 'circle', x: 634, y: -320, r: 32 },
          { id: 'fass-5', kind: 'barrel', shape: 'circle', x: -630, y: 280, r: 32 },
          { id: 'fass-6', kind: 'barrel', shape: 'circle', x: -566, y: 280, r: 32 },
          { id: 'fass-7', kind: 'barrel', shape: 'circle', x: 570, y: 280, r: 32 },
          { id: 'fass-8', kind: 'barrel', shape: 'circle', x: 634, y: 280, r: 32 },
          { id: 'fass-9', kind: 'barrel', shape: 'circle', x: 0, y: -420, r: 32 },
          { id: 'fass-10', kind: 'barrel', shape: 'circle', x: 0, y: 420, r: 32 },
        ],
        props: [
          { id: 'setz-fass-nw', kind: 'tippedBarrel', x: -1000, y: -640, rot: 30, s: 1 },
          { id: 'setz-fass-so', kind: 'tippedBarrel', x: 1000, y: 640, rot: 210, s: 1 },
          { id: 'setz-pilz-west', kind: 'fungus', x: -1050, y: 0, rot: 0, s: 1 },
          { id: 'setz-pilz-ost', kind: 'fungus', x: 1050, y: 100, rot: 90, s: 1 },
          { id: 'setz-knochen-sw', kind: 'bones', x: -1000, y: 640, rot: 70, s: 1 },
          { id: 'setz-knochen-no', kind: 'bones', x: 1000, y: -640, rot: 250, s: 1 },
          { id: 'setz-rohr-sued', kind: 'pipeBits', x: -350, y: 690, rot: 20, s: 1 },
          { id: 'setz-rohr-nord', kind: 'pipeBits', x: 350, y: -690, rot: 200, s: 1 },
          { id: 'setz-pilze-nord', kind: 'mushrooms', x: 0, y: -700, rot: 0, s: 1 },
          { id: 'setz-pilze-sued', kind: 'mushrooms', x: 0, y: 705, rot: 180, s: 1 },
        ],
        lights: [
          { id: 'licht-gruppe-nw', x: -600, y: -300, r: 190, alpha: 0.12 },
          { id: 'licht-gruppe-so', x: 600, y: 300, r: 190, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(40, 60, 20, 0.10)', vignette: 0.68 },
      },
      // 2) Pilzgarten (circle): zwei kleine Giftbecken (Lücken zu Fässern ≥ 262 px), vier Fässer, vier Pfützen (T4 füllt sie),
      //    sechs Pilz-Plätze. Engster Durchgang ≈ 262 px (Fass-3 ↔ Becken-1, Becken-Eckwerte ohne Glättung gerechnet).
      {
        id: 'pilzgarten', purpose: 'circle', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-600, 0, 60], [600, -100, 55], [0, 450, 65]],
        runes: [[-250, 0], [250, 0], [0, -250], [0, 250]],
        obstacles: [
          { id: 'becken-1', kind: 'water', shape: 'poly', x: -620, y: -300, smooth: 2,
            points: [[-150, -70], [-120, -100], [120, -100], [150, -70], [150, 70], [120, 100], [-120, 100], [-150, 70]] },
          { id: 'becken-2', kind: 'water', shape: 'poly', x: 620, y: 300, smooth: 2,
            points: [[-150, -70], [-120, -100], [120, -100], [150, -70], [150, 70], [120, 100], [-120, 100], [-150, 70]] },
          { id: 'fass-1', kind: 'barrel', shape: 'circle', x: 0, y: -430, r: 32 },
          { id: 'fass-2', kind: 'barrel', shape: 'circle', x: 0, y: 430, r: 32 },
          { id: 'fass-3', kind: 'barrel', shape: 'circle', x: -860, y: 80, r: 32 },
          { id: 'fass-4', kind: 'barrel', shape: 'circle', x: 860, y: -80, r: 32 },
        ],
        marks: [
          { id: 'pfuetze-1', kind: 'tide', shape: 'circle', x: -420, y: 330, r: 80, becomes: 'water' },
          { id: 'pfuetze-2', kind: 'tide', shape: 'circle', x: 420, y: -330, r: 80, becomes: 'water' },
          { id: 'pfuetze-3', kind: 'tide', shape: 'circle', x: -880, y: 400, r: 80, becomes: 'water' },
          { id: 'pfuetze-4', kind: 'tide', shape: 'circle', x: 880, y: -400, r: 80, becomes: 'water' },
          { id: 'pilz-platz-1', kind: 'spot', shape: 'circle', x: -520, y: 60, r: 50 },
          { id: 'pilz-platz-2', kind: 'spot', shape: 'circle', x: 520, y: -60, r: 50 },
          { id: 'pilz-platz-3', kind: 'spot', shape: 'circle', x: -250, y: -330, r: 50 },
          { id: 'pilz-platz-4', kind: 'spot', shape: 'circle', x: 250, y: 330, r: 50 },
          { id: 'pilz-platz-5', kind: 'spot', shape: 'circle', x: -700, y: 300, r: 50 },
          { id: 'pilz-platz-6', kind: 'spot', shape: 'circle', x: 700, y: -300, r: 50 },
        ],
        props: [
          { id: 'setz-pilz-nw', kind: 'fungus', x: -1050, y: -380, rot: 10, s: 1 },
          { id: 'setz-pilz-so', kind: 'fungus', x: 1050, y: 380, rot: 190, s: 1 },
          { id: 'setz-fass-nw', kind: 'tippedBarrel', x: -1000, y: -690, rot: 40, s: 1 },
          { id: 'setz-knochen-so', kind: 'bones', x: 1000, y: 690, rot: 220, s: 1 },
          { id: 'setz-knochen-sw', kind: 'bones', x: -1000, y: 690, rot: 80, s: 1 },
          { id: 'setz-rohr-sued', kind: 'pipeBits', x: -400, y: 695, rot: 20, s: 1 },
          { id: 'setz-pilze-no', kind: 'mushrooms', x: 400, y: -690, rot: 160, s: 1 },
          { id: 'setz-pilz-nord', kind: 'fungus', x: 0, y: -710, rot: 0, s: 1 },
          { id: 'setz-pilze-sued', kind: 'mushrooms', x: 0, y: 710, rot: 180, s: 1 },
        ],
        lights: [
          { id: 'licht-pilz-west', x: -520, y: 60, r: 200, alpha: 0.12 },
          { id: 'licht-pilz-ost', x: 520, y: -60, r: 200, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(40, 60, 20, 0.10)', vignette: 0.7 },
      },
      // 3) Rohrhalle (choke): zwei Rohr-Riegel (y ±330) aus Stücken à 240 px mit Lücken von 200 px, versetzt; zwei Giftbecken in der Mittelzone.
      //    Engster Durchgang: Lücken 200 px; Becken ↔ Rohr ≈ 226 px.
      {
        id: 'rohrhalle', purpose: 'choke', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-600, 0, 60], [600, 0, 55], [0, -450, 65]],
        runes: [[0, -200], [0, 200], [-300, 0], [300, 0]],
        obstacles: [
          // 4a nach Bot-Probe (Verdeckung 7–10 s): Riegel in Stücke à 240 px mit Lücken 200 px, Reihen versetzt
          { id: 'rohr-1', kind: 'pipe', shape: 'rect', x: -760, y: -330, w: 240, h: 48 },
          { id: 'rohr-2', kind: 'pipe', shape: 'rect', x: -320, y: -330, w: 240, h: 48 },
          { id: 'rohr-3', kind: 'pipe', shape: 'rect', x: 120, y: -330, w: 240, h: 48 },
          { id: 'rohr-4', kind: 'pipe', shape: 'rect', x: 560, y: -330, w: 240, h: 48 },
          { id: 'rohr-5', kind: 'pipe', shape: 'rect', x: -560, y: 330, w: 240, h: 48 },
          { id: 'rohr-6', kind: 'pipe', shape: 'rect', x: -120, y: 330, w: 240, h: 48 },
          { id: 'rohr-7', kind: 'pipe', shape: 'rect', x: 320, y: 330, w: 240, h: 48 },
          { id: 'rohr-8', kind: 'pipe', shape: 'rect', x: 760, y: 330, w: 240, h: 48 },
          { id: 'becken-west', kind: 'water', shape: 'poly', x: -650, y: 0, smooth: 2,
            points: [[-110, -55], [-85, -80], [85, -80], [110, -55], [110, 55], [85, 80], [-85, 80], [-110, 55]] },
          { id: 'becken-ost', kind: 'water', shape: 'poly', x: 650, y: 0, smooth: 2,
            points: [[-110, -55], [-85, -80], [85, -80], [110, -55], [110, 55], [85, 80], [-85, 80], [-110, 55]] },
        ],
        props: [
          { id: 'setz-rohr-nw', kind: 'pipeBits', x: -900, y: -690, rot: 20, s: 1 },
          { id: 'setz-fass-no', kind: 'tippedBarrel', x: 900, y: -690, rot: 200, s: 1 },
          { id: 'setz-knochen-nord', kind: 'bones', x: -400, y: -695, rot: 120, s: 1 },
          { id: 'setz-pilz-nord', kind: 'fungus', x: 300, y: -700, rot: 0, s: 1 },
          { id: 'setz-pilze-ost', kind: 'mushrooms', x: 1050, y: -300, rot: 60, s: 1 },
          { id: 'setz-rohr-west', kind: 'pipeBits', x: -1000, y: 380, rot: 250, s: 1 },
          { id: 'setz-fass-sued', kind: 'tippedBarrel', x: -300, y: 695, rot: 30, s: 1 },
          { id: 'setz-knochen-so', kind: 'bones', x: 900, y: 690, rot: 280, s: 1 },
          { id: 'setz-pilz-so', kind: 'fungus', x: 1050, y: 300, rot: 180, s: 1 },
          { id: 'setz-pilz-nw', kind: 'fungus', x: -1050, y: -300, rot: 90, s: 1 },
        ],
        lights: [
          { id: 'licht-becken-west', x: -650, y: 0, r: 200, alpha: 0.12 },
          { id: 'licht-becken-ost', x: 650, y: 0, r: 200, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -700, r: 190, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(40, 60, 20, 0.10)', vignette: 0.72 },
      },
    ],
    // Bossarena Seuchenbecken (Morbarg): zwei Seitenbecken bei x ±720 (je 3 Stücke, 300-px-Übergänge = Brücken),
    // vier Pfützen N/S, vier Fässer als zwei berührende Paare, Mitte r ≥ 400 frei.
    // Engster Durchgang: Becken-Stück ↔ Becken-Stück 300 px; Becken ↔ Wand 320–380 px; Pfütze ↔ Wand 250 px (nur Markierung).
    // Wasser ≈ 5 % der Fläche.
    bossArena: {
      id: 'seuchenbecken', purpose: 'circle', w: 2400, h: 1800, start: [0, 0],
      shafts: [[-600, -300, 60], [600, 300, 55], [0, 500, 65]],
      runes: [[0, -250], [0, 250], [-350, 0], [350, 0]],
      obstacles: [
        { id: 'becken-west-1', kind: 'water', shape: 'poly', x: -720, y: -480, smooth: 2,
            points: [[-100, -75], [-75, -100], [75, -100], [100, -75], [100, 75], [75, 100], [-75, 100], [-100, 75]] },
        { id: 'becken-west-2', kind: 'water', shape: 'poly', x: -720, y: 0, smooth: 2,
            points: [[-100, -55], [-75, -80], [75, -80], [100, -55], [100, 55], [75, 80], [-75, 80], [-100, 55]] },
        { id: 'becken-west-3', kind: 'water', shape: 'poly', x: -720, y: 480, smooth: 2,
            points: [[-100, -75], [-75, -100], [75, -100], [100, -75], [100, 75], [75, 100], [-75, 100], [-100, 75]] },
        { id: 'becken-ost-1', kind: 'water', shape: 'poly', x: 720, y: -480, smooth: 2,
            points: [[-100, -75], [-75, -100], [75, -100], [100, -75], [100, 75], [75, 100], [-75, 100], [-100, 75]] },
        { id: 'becken-ost-2', kind: 'water', shape: 'poly', x: 720, y: 0, smooth: 2,
            points: [[-100, -55], [-75, -80], [75, -80], [100, -55], [100, 55], [75, 80], [-75, 80], [-100, 55]] },
        { id: 'becken-ost-3', kind: 'water', shape: 'poly', x: 720, y: 480, smooth: 2,
            points: [[-100, -75], [-75, -100], [75, -100], [100, -75], [100, 75], [75, 100], [-75, 100], [-100, 75]] },
        { id: 'fass-1', kind: 'barrel', shape: 'circle', x: -32, y: -440, r: 32 },
        { id: 'fass-2', kind: 'barrel', shape: 'circle', x: 32, y: -440, r: 32 },
        { id: 'fass-3', kind: 'barrel', shape: 'circle', x: -32, y: 440, r: 32 },
        { id: 'fass-4', kind: 'barrel', shape: 'circle', x: 32, y: 440, r: 32 },
      ],
      marks: [
        { id: 'bruecke-west-1', kind: 'platform', shape: 'rect', x: -720, y: -230, w: 300, h: 300 },
        { id: 'bruecke-west-2', kind: 'platform', shape: 'rect', x: -720, y: 230, w: 300, h: 300 },
        { id: 'bruecke-ost-1', kind: 'platform', shape: 'rect', x: 720, y: -230, w: 300, h: 300 },
        { id: 'bruecke-ost-2', kind: 'platform', shape: 'rect', x: 720, y: 230, w: 300, h: 300 },
        { id: 'pfuetze-1', kind: 'tide', shape: 'circle', x: -330, y: -600, r: 50, becomes: 'water' },
        { id: 'pfuetze-2', kind: 'tide', shape: 'circle', x: 330, y: -600, r: 50, becomes: 'water' },
        { id: 'pfuetze-3', kind: 'tide', shape: 'circle', x: -330, y: 600, r: 50, becomes: 'water' },
        { id: 'pfuetze-4', kind: 'tide', shape: 'circle', x: 330, y: 600, r: 50, becomes: 'water' },
        // Pilz-Plätze: vier im Ring (r ≈ 530), zwei an den Brückenköpfen
        { id: 'pilz-platz-1', kind: 'spot', shape: 'circle', x: -200, y: -520, r: 50 },
        { id: 'pilz-platz-2', kind: 'spot', shape: 'circle', x: 200, y: -520, r: 50 },
        { id: 'pilz-platz-3', kind: 'spot', shape: 'circle', x: -200, y: 520, r: 50 },
        { id: 'pilz-platz-4', kind: 'spot', shape: 'circle', x: 200, y: 520, r: 50 },
        { id: 'pilz-platz-5', kind: 'spot', shape: 'circle', x: -500, y: -230, r: 50 },
        { id: 'pilz-platz-6', kind: 'spot', shape: 'circle', x: 500, y: 230, r: 50 },
        { id: 'wolken-bahn', kind: 'spot', shape: 'circle', x: 0, y: 0, r: 300 },
      ],
      props: [
        { id: 'setz-pilz-west', kind: 'fungus', x: -1060, y: -300, rot: 10, s: 1 },
        { id: 'setz-pilz-ost', kind: 'fungus', x: 1060, y: 300, rot: 190, s: 1 },
        { id: 'setz-fass-west', kind: 'tippedBarrel', x: -1030, y: 300, rot: 40, s: 1 },
        { id: 'setz-fass-ost', kind: 'tippedBarrel', x: 1030, y: -300, rot: 220, s: 1 },
        { id: 'setz-knochen-nw', kind: 'bones', x: -1050, y: -700, rot: 70, s: 1 },
        { id: 'setz-knochen-so', kind: 'bones', x: 1050, y: 700, rot: 250, s: 1 },
        { id: 'setz-rohr-sw', kind: 'pipeBits', x: -700, y: 720, rot: 20, s: 1 },
        { id: 'setz-rohr-no', kind: 'pipeBits', x: 700, y: -720, rot: 200, s: 1 },
        { id: 'setz-pilze-nord', kind: 'mushrooms', x: -300, y: -780, rot: 0, s: 1 },
        { id: 'setz-pilze-sued', kind: 'mushrooms', x: 300, y: 780, rot: 180, s: 1 },
      ],
      lights: [
        { id: 'licht-becken-west', x: -720, y: 0, r: 200, alpha: 0.12 },
        { id: 'licht-becken-ost', x: 720, y: 0, r: 200, alpha: 0.12 },
        { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
      ],
      mood: { tint: 'rgba(40, 60, 20, 0.10)', vignette: 0.72 },
    },
  };

  // ===================== B8 Sonnenempore (Licht) – Marmor silberblau, Gold nur als dünne Linien, Weiß nie warm (Warnrand #fff1e0) =====================
  const sonne = {
    palette: {
      floor: '#6a6e8c', slab: '#5e6282', wall: '#4a4e6a', vein: '#d8c27a', core: '#9ec5f0',
      coal: '#1e2036', coal2: '#2c2f4a', background: '#0c0e1a',
    },
    wall: { thickness: 56 },
    light: { color: '#dce8ff', alpha: [0.07, 0.10], hz: 0.3, flicker: 0.03 }, // Strahlen von oben (B ≥ R + 25)
    glow: { coreAlpha: [0.40, 0.50], hz: 0.3 },
    particles: [
      { kind: 'mote', count: 16, colors: ['#d8c27a', '#c8b070'] }, // Goldstaub (winzig)
      { kind: 'feather', count: 8, colors: ['#dce8ff'] },          // Federn sinken
    ],
    tint: 'rgba(150, 170, 230, 0.05)',
    vignette: 0.58,
    // Raum-Look (art-director 18.12.2026, T2 Teil 4a): Marmormosaik (hellste Platte Y 116 – Warnfüllung #ff5a28 ist Y 134),
    // Goldlinien 1 px mit Deckkraft ≤ 0,55, Altäre (ob.slab*) mit Marmoradern, Säulen Marmor
    look: {
      floor: {
        split: 'axis', big: 300, small: 95, band: 520, curve: 1.3, chips: 0.2, round: 0.06,
        colors: ['#565a78', '#5e6280', '#666a88', '#6e728e'], vary: 0.05,
        joint: '#40445e', jointWidth: [2, 4], calm: 0.6, light: '#b4bce0', shadow: '#202238', bevel: [0.35, 0.9],
        mottle: 0.1, cracks: 0.06,
        accent: { kind: 'line', color: '#d8c27a', core: '#9ec5f0', width: 1, alpha: 0.55, coreAlpha: 0.25, share: 0.05 }, // Goldintarsie dünn
      },
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      water: { deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 },
      ob: {
        pillarTop: '#a8aecb', pillarSide: '#5e6484', pillarEdge: '#d0d6ee', brazierRim: '#a8aecb',
        rockTop: '#969cb8', rockSide: '#555b7a', rockEdge: '#bcc4e0',
        slabTop: '#9aa0bc', slabSide: '#585e7c', slabEdge: '#c0c8e4',
        anvil: '#9aa0bc', anvilEdge: '#c0c8e4', outline: '#101226', shadow: '#080a18',
      },
      edge: { mass: '#1e2036', massEdge: '#40445e', boulder: '#4a4e6a', boulderEdge: '#6a6e8c', jag: 28, inset: 6 },
      deco: {
        rubble: '#565a78', boulder: '#4a4e6a', boulderEdge: '#6a6e8c', ash: '#5e6280', lichen: null,
        band: 200, fade: 420, density: 6, cornerPile: 3,
      },
      mood: { fog: '#4a4e6a', vignette: '#0c0e1a', shaft: '#dce8ff', cool: null, center: '#9ec5f0', centerAlpha: 0.05 },
      rune: '#9ec5f0', runeAlpha: 0.35,
      // Lebendiger Raum: Lichtstrahlen von oben, Goldstaub in den Lichtinseln, Federn sinken (Teilchen), Marmoradern
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 9, alpha: 0.45 },
        metal: { lit: '#d0d6ee', mid: '#9aa0bc', dark: '#2a2c46', soot: '#080a18' }, // Pflichtwerte (keine Kohlebecken)
        crack: '#c0c8e4',
        props: { metal: '#787c98', lit: '#8a8ea8', dark: '#2a2c46', wood: '#4a4060', slag: '#1e2036', ash: '#40445e', cloth: '#3c4860', feather: '#7e84a6', tile: '#74789a', wax: '#8a8ea0', glint: '#b4c8f0' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'scratch', color: '#3a3e5a' }, // Bodenrune abgetreten + Kratzer im Marmor
        veins: { color: '#c8cce0', alpha: 0.35, width: 1, n: 4 },  // Marmoradern (Säulen, Altäre)
        gold: { color: '#d8c27a', alpha: 0.55, width: 1.2 },       // Goldlinie am Altar (dünn, nie Fläche)
        corners: 0.26,
        lightColor: '#b8d4ff',
        pulse: { hz: 0.3, r: 0.04, alpha: 0.1 },
        overLight: 0.3,
        flicker: { hz: [0.4, 0.7], amp: 0.05 },
        motes: { n: 5, r: 6, color: '#d8c27a', core: '#e8dca0', alpha: 0.4, hz: 0.5, speed: 0.3 }, // Goldstaub in den Lichtinseln
        events: { every: 9, kinds: ['dust'], dust: 10, dustColor: '#b4bce0' },
      },
    },
    // Klangkulisse: ferner Chor-Hall (zwei weiche Töne, Quinte, gedämpft), seltene ferne Glocke
    ambience: {
      drone: { f: [196, 294], v: 0.08, lowpass: 900, lfo: 0.1, depth: 0.4 },
      bell: { every: [30, 50], hits: [1, 1], gap: 1, f: 523, f1: 521, d: 4, v: 0.06, wave: 'sine', noise: 0, partial: 2.76 },
      far: 2000,
      enter: { f: [300, 200], d: 1.6, v: 0.18 },
    },
    rooms: [
      // 1) Säulengang (cover): zwei Marmor-Säulenreihen (y ±300, Abstand 440). Engster Durchgang: 352 px (zwischen Säulen).
      {
        id: 'saeulengang', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-500, 0, 60], [500, 0, 55], [0, -450, 65]],
        runes: [[0, 0], [-300, 0], [300, 0], [0, -450]],
        obstacles: [
          { id: 'saeule-1', kind: 'pillar', shape: 'circle', x: -660, y: -300, r: 44 },
          { id: 'saeule-2', kind: 'pillar', shape: 'circle', x: -220, y: -300, r: 44 },
          { id: 'saeule-3', kind: 'pillar', shape: 'circle', x: 220, y: -300, r: 44 },
          { id: 'saeule-4', kind: 'pillar', shape: 'circle', x: 660, y: -300, r: 44 },
          { id: 'saeule-5', kind: 'pillar', shape: 'circle', x: -660, y: 300, r: 44 },
          { id: 'saeule-6', kind: 'pillar', shape: 'circle', x: -220, y: 300, r: 44 },
          { id: 'saeule-7', kind: 'pillar', shape: 'circle', x: 220, y: 300, r: 44 },
          { id: 'saeule-8', kind: 'pillar', shape: 'circle', x: 660, y: 300, r: 44 },
        ],
        props: [
          { id: 'setz-teppich-nw', kind: 'prayerRug', x: -1000, y: -650, rot: 15, s: 1 },
          { id: 'setz-teppich-so', kind: 'prayerRug', x: 1000, y: 650, rot: 195, s: 1 },
          { id: 'setz-federn-ost', kind: 'feathers', x: 1050, y: -300, rot: 40, s: 1 },
          { id: 'setz-federn-west', kind: 'feathers', x: -1050, y: 300, rot: 130, s: 1 },
          { id: 'setz-staender-sw', kind: 'candleStand', x: -400, y: 690, rot: 70, s: 1 },
          { id: 'setz-staender-no', kind: 'candleStand', x: 400, y: -690, rot: 250, s: 1 },
          { id: 'setz-mosaik-west', kind: 'mosaicShards', x: -1000, y: 0, rot: 20, s: 1 },
          { id: 'setz-mosaik-ost', kind: 'mosaicShards', x: 1000, y: 0, rot: 200, s: 1 },
          { id: 'setz-kerzen-nord', kind: 'candles', x: 0, y: -700, rot: 0, s: 1 },
          { id: 'setz-federn-sued', kind: 'feathers', x: 0, y: 700, rot: 90, s: 1 },
        ],
        lights: [
          { id: 'licht-saeule-nw', x: -440, y: -300, r: 190, alpha: 0.12 },
          { id: 'licht-saeule-so', x: 440, y: 300, r: 190, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(150, 170, 230, 0.06)', vignette: 0.6 },
      },
      // 2) Rundtempel (circle): vier Altäre um die Mitte (r ≈ 520), sechs Säulen außen. h 1800.
      //    Engster Durchgang: Säule-O/W ↔ Altar ≈ 291 px, Säule ↔ Säule 300 px, Altar ↔ Nord-/Südkante 335 px.
      {
        id: 'rundtempel', purpose: 'circle', w: 2400, h: 1800, start: [0, 0],
        shafts: [[-500, -200, 60], [500, 200, 55], [0, -600, 65]],
        runes: [[0, -250], [0, 250], [-300, 0], [300, 0]],
        obstacles: [
          { id: 'altar-n', kind: 'altar', shape: 'rect', x: 0, y: -520, w: 160, h: 90 },
          { id: 'altar-o', kind: 'altar', shape: 'rect', x: 520, y: 0, w: 90, h: 160 },
          { id: 'altar-s', kind: 'altar', shape: 'rect', x: 0, y: 520, w: 160, h: 90 },
          { id: 'altar-w', kind: 'altar', shape: 'rect', x: -520, y: 0, w: 90, h: 160 },
          { id: 'saeule-nw', kind: 'pillar', shape: 'circle', x: -820, y: -380, r: 44 },
          { id: 'saeule-no', kind: 'pillar', shape: 'circle', x: 820, y: -380, r: 44 },
          { id: 'saeule-sw', kind: 'pillar', shape: 'circle', x: -820, y: 380, r: 44 },
          { id: 'saeule-so', kind: 'pillar', shape: 'circle', x: 820, y: 380, r: 44 },
          { id: 'saeule-w', kind: 'pillar', shape: 'circle', x: -900, y: 0, r: 44 },
          { id: 'saeule-o', kind: 'pillar', shape: 'circle', x: 900, y: 0, r: 44 },
        ],
        props: [
          { id: 'setz-teppich-nord', kind: 'prayerRug', x: -300, y: -740, rot: 10, s: 1 },
          { id: 'setz-teppich-sued', kind: 'prayerRug', x: 300, y: 740, rot: 190, s: 1 },
          { id: 'setz-federn-nw', kind: 'feathers', x: -1050, y: -500, rot: 40, s: 1 },
          { id: 'setz-federn-so', kind: 'feathers', x: 1050, y: 500, rot: 220, s: 1 },
          { id: 'setz-staender-nw', kind: 'candleStand', x: -1020, y: -730, rot: 60, s: 1 },
          { id: 'setz-staender-so', kind: 'candleStand', x: 1020, y: 730, rot: 240, s: 1 },
          { id: 'setz-mosaik-nw', kind: 'mosaicShards', x: -640, y: -760, rot: 20, s: 1 },
          { id: 'setz-mosaik-so', kind: 'mosaicShards', x: 640, y: 760, rot: 200, s: 1 },
          { id: 'setz-kerzen-nord', kind: 'candles', x: 0, y: -790, rot: 0, s: 1 },
          { id: 'setz-kerzen-sued', kind: 'candles', x: 0, y: 790, rot: 180, s: 1 },
        ],
        lights: [
          { id: 'licht-altar-n', x: 0, y: -520, r: 160, alpha: 0.14 },
          { id: 'licht-altar-s', x: 0, y: 520, r: 160, alpha: 0.14 },
          { id: 'licht-altar-o', x: 520, y: 0, r: 160, alpha: 0.14 },
        ],
        mood: { tint: 'rgba(150, 170, 230, 0.06)', vignette: 0.62 },
      },
      // 3) Treppenhof (choke): zwei versetzte Stufen-Riegel (y ±330, Stücke à 240 px, Lücken 200 px), zwei Altäre dazwischen.
      //    Engster Durchgang: Lücken 200 px; Altar ↔ Riegel ≈ 265 px.
      {
        id: 'treppenhof', purpose: 'choke', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-600, 0, 60], [600, 0, 55], [0, -500, 65]],
        runes: [[0, -200], [0, 200], [-300, 0], [300, 0]],
        obstacles: [
          // 4a nach Bot-Probe (Verdeckung 7–10 s): Riegel in Stücke à 240 px mit Lücken 200 px, Reihen versetzt
          { id: 'stufe-n1', kind: 'slab', shape: 'rect', x: -760, y: -330, w: 240, h: 40 },
          { id: 'stufe-n2', kind: 'slab', shape: 'rect', x: -320, y: -330, w: 240, h: 40 },
          { id: 'stufe-n3', kind: 'slab', shape: 'rect', x: 120, y: -330, w: 240, h: 40 },
          { id: 'stufe-n4', kind: 'slab', shape: 'rect', x: 560, y: -330, w: 240, h: 40 },
          { id: 'stufe-s1', kind: 'slab', shape: 'rect', x: -560, y: 330, w: 240, h: 40 },
          { id: 'stufe-s2', kind: 'slab', shape: 'rect', x: -120, y: 330, w: 240, h: 40 },
          { id: 'stufe-s3', kind: 'slab', shape: 'rect', x: 320, y: 330, w: 240, h: 40 },
          { id: 'stufe-s4', kind: 'slab', shape: 'rect', x: 760, y: 330, w: 240, h: 40 },
          { id: 'altar-w', kind: 'altar', shape: 'rect', x: -600, y: 0, w: 160, h: 90 },
          { id: 'altar-o', kind: 'altar', shape: 'rect', x: 600, y: 0, w: 160, h: 90 },
        ],
        props: [
          { id: 'setz-federn-nw', kind: 'feathers', x: -1000, y: -650, rot: 30, s: 1 },
          { id: 'setz-mosaik-nord', kind: 'mosaicShards', x: -640, y: -700, rot: 20, s: 1 },
          { id: 'setz-teppich-nord', kind: 'prayerRug', x: 300, y: -685, rot: 10, s: 1 },
          { id: 'setz-staender-sw', kind: 'candleStand', x: -1000, y: 500, rot: 70, s: 1 },
          { id: 'setz-staender-no', kind: 'candleStand', x: 1000, y: -500, rot: 250, s: 1 },
          { id: 'setz-teppich-sued', kind: 'prayerRug', x: -300, y: 685, rot: 190, s: 1 },
          { id: 'setz-mosaik-so', kind: 'mosaicShards', x: 700, y: 700, rot: 200, s: 1 },
          { id: 'setz-federn-ost', kind: 'feathers', x: 1050, y: 300, rot: 120, s: 1 },
          { id: 'setz-kerzen-west', kind: 'candles', x: -1000, y: 0, rot: 0, s: 1 },
          { id: 'setz-kerzen-ost', kind: 'candles', x: 1000, y: 0, rot: 180, s: 1 },
        ],
        lights: [
          { id: 'licht-altar-w', x: -600, y: 0, r: 190, alpha: 0.12 },
          { id: 'licht-altar-o', x: 600, y: 0, r: 190, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(150, 170, 230, 0.06)', vignette: 0.66 },
      },
    ],
    // Bossarena Rundhalle (Solvarael): rim 880, vier Eckblöcke (kind 'corner', Innenkante bei r ≈ 876), vier Altäre bei r 500,
    // vier Säulen auf den Diagonalen bei r 600 (Rand ≥ 244 px, Altar ↔ Säule ≈ 314 px). Mitte r ≥ 400 frei (Altar-Innenkante 455).
    // Setzstücke: acht Stück bei r 760 auf den Winkeln 22,5° + k·45° (nie in r < 360, innerhalb rim − 20 − R).
    bossArena: {
      id: 'rundhalle', purpose: 'circle', w: 2200, h: 2200, start: [0, 0], rim: 880,
      shafts: [[-500, -200, 60], [500, 200, 55], [0, -500, 65]],
      runes: [[0, -300], [0, 300], [-300, 0], [300, 0]],
      obstacles: [
        { id: 'ecke-so', kind: 'corner', shape: 'circle', x: 1100, y: 1100, r: 680 },
        { id: 'ecke-sw', kind: 'corner', shape: 'circle', x: -1100, y: 1100, r: 680 },
        { id: 'ecke-nw', kind: 'corner', shape: 'circle', x: -1100, y: -1100, r: 680 },
        { id: 'ecke-no', kind: 'corner', shape: 'circle', x: 1100, y: -1100, r: 680 },
        { id: 'altar-nord', kind: 'altar', shape: 'rect', x: 0, y: -500, w: 150, h: 90 },
        { id: 'altar-ost', kind: 'altar', shape: 'rect', x: 500, y: 0, w: 90, h: 150 },
        { id: 'altar-sued', kind: 'altar', shape: 'rect', x: 0, y: 500, w: 150, h: 90 },
        { id: 'altar-west', kind: 'altar', shape: 'rect', x: -500, y: 0, w: 90, h: 150 },
        { id: 'saeule-nordost', kind: 'pillar', shape: 'circle', x: 424, y: -424, r: 36 },
        { id: 'saeule-suedost', kind: 'pillar', shape: 'circle', x: 424, y: 424, r: 36 },
        { id: 'saeule-suedwest', kind: 'pillar', shape: 'circle', x: -424, y: 424, r: 36 },
        { id: 'saeule-nordwest', kind: 'pillar', shape: 'circle', x: -424, y: -424, r: 36 },
      ],
      marks: [
        { id: 'lichtkegel-bahn', kind: 'spot', shape: 'circle', x: 0, y: 0, r: 250 },
        { id: 'stele-platz-1', kind: 'spot', shape: 'circle', x: 0, y: -410, r: 40 },
        { id: 'stele-platz-2', kind: 'spot', shape: 'circle', x: 410, y: 0, r: 40 },
        { id: 'stele-platz-3', kind: 'spot', shape: 'circle', x: 0, y: 410, r: 40 },
        { id: 'stele-platz-4', kind: 'spot', shape: 'circle', x: -410, y: 0, r: 40 },
      ],
      props: [
        { id: 'setz-federn-nw', kind: 'feathers', x: -291, y: -702, rot: 20, s: 1 },
        { id: 'setz-teppich-no', kind: 'prayerRug', x: 291, y: -702, rot: 10, s: 1 },
        { id: 'setz-staender-on', kind: 'candleStand', x: 702, y: -291, rot: 60, s: 1 },
        { id: 'setz-mosaik-os', kind: 'mosaicShards', x: 702, y: 291, rot: 120, s: 1 },
        { id: 'setz-federn-so', kind: 'feathers', x: 291, y: 702, rot: 200, s: 1 },
        { id: 'setz-kerzen-sw', kind: 'candles', x: -291, y: 702, rot: 0, s: 1 },
        { id: 'setz-staender-ws', kind: 'candleStand', x: -702, y: 291, rot: 240, s: 1 },
        { id: 'setz-teppich-wn', kind: 'prayerRug', x: -702, y: -291, rot: 80, s: 1 },
      ],
      lights: [
        { id: 'licht-altar-nord', x: 0, y: -500, r: 170, alpha: 0.12 },
        { id: 'licht-altar-sued', x: 0, y: 500, r: 170, alpha: 0.12 },
        { id: 'licht-altar-ost', x: 500, y: 0, r: 170, alpha: 0.12 },
      ],
      mood: { tint: 'rgba(150, 170, 230, 0.06)', vignette: 0.66 },
    },
  };

  // ===================== B9 Zahnradsaal (Maschinen) – Stahl/Messing, Kern Grünweiß (nie Cyan: Verbündetenring #7ad7ff), kein Kupfer-Orange =====================
  const zahnrad = {
    palette: {
      floor: '#2c3036', slab: '#33383f', wall: '#1c1f24', vein: '#8a7a3e', core: '#d4f0e0',
      coal: '#101215', coal2: '#1c1f24', background: '#08090b',
    },
    wall: { thickness: 56 },
    light: { color: '#dce4e0', alpha: [0.06, 0.09], hz: 0.5, flicker: 0.06 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.5 },
    particles: [
      { kind: 'spark', count: 14, colors: ['#e8d8a0', '#8a7a3e'], avoid: 60 },    // Funken (Messing, warm-gelb ≥ 50°)
      { kind: 'fog', count: 4, colors: ['rgba(150, 160, 160, 0.10)', 'rgba(110, 118, 120, 0.12)'] }, // Dampfschwaden
    ],
    tint: 'rgba(60, 70, 70, 0.06)',
    vignette: 0.64,
    // Raum-Look (T2 Teil 4b): Rasterplatten mit Gitter und Nieten, Messing nur als dünne Linien/Nieten, Konsolen mit gelben
    // Lampen (≥ 50°, nie Limette), Zahnradblöcke; Zahnräder in der Wand drehen (deco 'gear'), Dampf und Funken als Ereignisse
    look: {
      hazard: { color: '#d8b840', alpha: 0.58 }, // Kolben-Warnstreifen (art-director 18.12.: kräftiger; Deko-Regel < 0,6)
      floor: {
        split: 'axis', big: 300, small: 90, band: 520, curve: 1.3, chips: 0.15, round: 0.05,
        colors: ['#272b30', '#2c3036', '#32373e', '#393e46'], vary: 0.05,
        joint: '#111316', jointWidth: [2, 4.5], calm: 0.6, light: '#5c636c', shadow: '#08090b', bevel: [0.35, 0.9],
        mottle: 0.1, cracks: 0.06,
        grate: { share: 0.4, step: 16, color: '#4a5058', alpha: 0.35 }, rivet: '#8a7a3e',
        accent: { kind: 'line', color: '#8a7a3e', core: '#b8a860', width: 2, alpha: 0.45, coreAlpha: 0.2, share: 0.05 }, // Messingleiste
      },
      chasm: { deep: '#040506', rim: '#121418', lip: '#4a5058' },
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      water: { deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 },
      ob: {
        pillarTop: '#7a8088', pillarSide: '#41464e', pillarEdge: '#a0a6ae', brazierRim: '#7a8088',
        rockTop: '#70767e', rockSide: '#3e434a', rockEdge: '#959ba3',
        slabTop: '#6e747c', slabSide: '#3a3f46', slabEdge: '#9aa0a8',
        anvil: '#6e747c', anvilEdge: '#9aa0a8', outline: '#050607', shadow: '#030304',
        brass: '#8a7a3e', brassLit: '#b8a860', lamp: '#d8d070', screen: '#3e5a50',
      },
      edge: { mass: '#0e1013', massEdge: '#262a30', boulder: '#2c3036', boulderEdge: '#4a5058', jag: 22, inset: 6 },
      deco: {
        rubble: '#272b30', boulder: '#2c3036', boulderEdge: '#4a5058', ash: '#32373e', lichen: null,
        band: 200, fade: 420, density: 7, cornerPile: 4,
      },
      mood: { fog: '#33383f', vignette: '#08090b', shaft: '#dce4e0', cool: null, center: '#d4f0e0', centerAlpha: 0.04 },
      rune: '#b8a860', runeAlpha: 0.35,
      brazierLight: { r: 180, alpha: 0.06, color: '#d8d070' }, // Lampenschein der Konsolen am Boden
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 10, alpha: 0.5 },
        metal: { lit: '#a0a6ae', mid: '#6e747c', dark: '#16181c', soot: '#050607' },
        crack: '#959ba3',
        props: { metal: '#4c5158', lit: '#565c64', dark: '#121417', wood: '#3a3a38', slag: '#16181c', ash: '#2c3036', brass: '#5e5636', cable: '#1e2226', oil: '#121416', glint: '#c8c4a0' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'scratch', color: '#1c1f24' },
        corners: 0.32,
        lightColor: '#e0e4c8',
        pulse: { hz: 0.6, r: 0.05, alpha: 0.12 },
        overLight: 0.3,
        flicker: { hz: [0.6, 1.0], amp: 0.08 },
        gears: { hz: 0.05 },                      // Zahnräder in der Wand: Umdrehungen je s (steht bei „Effekte reduzieren“)
        events: { every: 6, kinds: ['steam', 'sparks', 'steam', 'dust'], sparks: 9, trail: false, size: 3, steam: 7, steamColor: '#b4bcbc', dust: 8, dustColor: '#4a5058' },
      },
    },
    // Klangkulisse: Maschinen-Brummen (zwei tiefe Töne, Tiefpass), fernes Kolbenzischen, seltenes Klirren
    ambience: {
      drone: { f: [48, 96], v: 0.18, lowpass: 320, lfo: 0.4, depth: 0.2 },
      hiss: { every: [6, 12], hits: [1, 2], gap: 0.5, f: 3200, f1: 1800, d: 0.6, v: 0.05, wave: 'noise' },
      hammer: { every: [10, 20], hits: [2, 3], gap: 0.45, f: 320, f1: 300, d: 0.25, v: 0.07, noise: 0.4, partial: 2.4 }, // Klirren
      far: 900,
      enter: { f: [110, 70], d: 1.1, v: 0.25 },
    },
    rooms: [
      // 1) Fließbandhalle (cover): zwei stille Fließbänder (Deko), zwei Konsolen und zwei Säulen auf der Mittellinie,
      //    vier Zahnradblöcke in den Ecken. Engster Durchgang: Säule ↔ Konsole 256 px, Zahnradblock ↔ Wand 180 px.
      {
        id: 'fliessbandhalle', purpose: 'cover', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-600, -300, 60], [600, 300, 55], [0, 0, 65]],
        runes: [[0, -560], [0, 560], [-520, 0], [520, 0]],
        obstacles: [
          { id: 'konsole-w', kind: 'console', shape: 'rect', x: -750, y: 0, w: 200, h: 110 },
          { id: 'konsole-o', kind: 'console', shape: 'rect', x: 750, y: 0, w: 200, h: 110 },
          { id: 'saeule-w', kind: 'pillar', shape: 'circle', x: -300, y: 0, r: 44 },
          { id: 'saeule-o', kind: 'pillar', shape: 'circle', x: 300, y: 0, r: 44 },
          { id: 'zahnblock-nw', kind: 'cog', shape: 'circle', x: -950, y: -540, r: 70 },
          { id: 'zahnblock-no', kind: 'cog', shape: 'circle', x: 950, y: -540, r: 70 },
          { id: 'zahnblock-sw', kind: 'cog', shape: 'circle', x: -950, y: 540, r: 70 },
          { id: 'zahnblock-so', kind: 'cog', shape: 'circle', x: 950, y: 540, r: 70 },
        ],
        marks: [
          { id: 'band-nord', kind: 'belt', shape: 'rect', x: 0, y: -330, w: 1500, h: 150, dir: 'east' },
          { id: 'band-sued', kind: 'belt', shape: 'rect', x: 0, y: 330, w: 1500, h: 150, dir: 'west' },
        ],
        deco: [
          { id: 'zahnrad-wand-w', kind: 'gear', x: -1200, y: -250, r: 120 },
          { id: 'zahnrad-wand-o', kind: 'gear', x: 1200, y: 250, r: 120 },
        ],
        props: [
          { id: 'setz-oel-nw', kind: 'oilStain', x: -620, y: -620, rot: 20, s: 1 },
          { id: 'setz-kabel-nord', kind: 'cable', x: 360, y: -660, rot: 10, s: 1 },
          { id: 'setz-zahnraeder-ne', kind: 'gearPile', x: 620, y: -640, rot: 40, s: 1 },
          { id: 'setz-schrott-sw', kind: 'scrap', x: -620, y: 640, rot: 200, s: 1 },
          { id: 'setz-kabel-sued', kind: 'cable', x: -340, y: 660, rot: 190, s: 1 },
          { id: 'setz-oel-so', kind: 'oilStain', x: 620, y: 620, rot: 120, s: 1 },
          { id: 'setz-rohre-west', kind: 'pipeBits', x: -1050, y: 120, rot: 80, s: 1 },
          { id: 'setz-schrott-ost', kind: 'scrap', x: 1050, y: -120, rot: 260, s: 1 },
        ],
        lights: [
          { id: 'licht-konsole-w', x: -750, y: 0, r: 190, alpha: 0.12 },
          { id: 'licht-konsole-o', x: 750, y: 0, r: 190, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -620, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(60, 70, 70, 0.06)', vignette: 0.62 },
      },
      // 2) Zahnradring (circle): sechs Zahnradblöcke auf Radius 480 (Abstand 320 px), vier Konsolen in den Ecken. h 1800.
      {
        id: 'zahnradring', purpose: 'circle', w: 2400, h: 1800, start: [0, 0],
        shafts: [[-500, -200, 60], [500, 200, 55], [0, -600, 65]],
        runes: [[-760, 0], [760, 0], [0, 700]],
        obstacles: [
          { id: 'zahnblock-1', kind: 'cog', shape: 'circle', x: 480, y: 0, r: 64 },
          { id: 'zahnblock-2', kind: 'cog', shape: 'circle', x: 240, y: 416, r: 64 },
          { id: 'zahnblock-3', kind: 'cog', shape: 'circle', x: -240, y: 416, r: 64 },
          { id: 'zahnblock-4', kind: 'cog', shape: 'circle', x: -480, y: 0, r: 64 },
          { id: 'zahnblock-5', kind: 'cog', shape: 'circle', x: -240, y: -416, r: 64 },
          { id: 'zahnblock-6', kind: 'cog', shape: 'circle', x: 240, y: -416, r: 64 },
          { id: 'konsole-nw', kind: 'console', shape: 'rect', x: -900, y: -560, w: 180, h: 110 },
          { id: 'konsole-no', kind: 'console', shape: 'rect', x: 900, y: -560, w: 180, h: 110 },
          { id: 'konsole-sw', kind: 'console', shape: 'rect', x: -900, y: 560, w: 180, h: 110 },
          { id: 'konsole-so', kind: 'console', shape: 'rect', x: 900, y: 560, w: 180, h: 110 },
        ],
        deco: [
          { id: 'zahnrad-boden', kind: 'gear', x: 0, y: 0, r: 170, floor: true },
          { id: 'zahnrad-wand-nord', kind: 'gear', x: -500, y: -900, r: 110 },
          { id: 'zahnrad-wand-sued', kind: 'gear', x: 500, y: 900, r: 110 },
        ],
        props: [
          { id: 'setz-zahnraeder-nw', kind: 'gearPile', x: -1020, y: -260, rot: 20, s: 1 },
          { id: 'setz-oel-no', kind: 'oilStain', x: 1000, y: -260, rot: 80, s: 1 },
          { id: 'setz-kabel-sw', kind: 'cable', x: -1000, y: 260, rot: 100, s: 1 },
          { id: 'setz-schrott-so', kind: 'scrap', x: 1020, y: 260, rot: 300, s: 1 },
          { id: 'setz-rohre-nord', kind: 'pipeBits', x: 0, y: -740, rot: 0, s: 1 },
          { id: 'setz-oel-sued', kind: 'oilStain', x: -260, y: 760, rot: 200, s: 1 },
          { id: 'setz-kabel-nordost', kind: 'cable', x: 520, y: -730, rot: 170, s: 1 },
          { id: 'setz-zahnraeder-sued', kind: 'gearPile', x: 240, y: 760, rot: 140, s: 1 },
        ],
        lights: [
          { id: 'licht-konsole-nw', x: -900, y: -560, r: 180, alpha: 0.12 },
          { id: 'licht-konsole-so', x: 900, y: 560, r: 180, alpha: 0.12 },
          { id: 'licht-konsole-no', x: 900, y: -560, r: 180, alpha: 0.1 }, // Mitte bleibt ruhig (Regel Lichtinseln)
        ],
        mood: { tint: 'rgba(60, 70, 70, 0.06)', vignette: 0.64 },
      },
      // 3) Kontrollraum (choke): zwei versetzte Reihen aus Pulten (y ±330, Stücke 240 px, Lücken 200 px) wie der Treppenhof,
      //    zwei Zahnradblöcke dazwischen. Engster Durchgang: Lücken 200 px; Zahnradblock ↔ Reihe ≈ 247 px (Blöcke r 48 seit T3: weniger Verdeckung).
      {
        id: 'kontrollraum', purpose: 'choke', w: 2400, h: 1600, start: [0, 0],
        shafts: [[-600, 0, 60], [600, 0, 55], [0, -500, 65]],
        runes: [[0, -200], [0, 200], [-300, 0], [300, 0]],
        obstacles: [
          { id: 'pult-n1', kind: 'console', shape: 'rect', x: -760, y: -330, w: 200, h: 70 },
          { id: 'pult-n2', kind: 'console', shape: 'rect', x: -320, y: -330, w: 200, h: 70 },
          { id: 'pult-n3', kind: 'console', shape: 'rect', x: 120, y: -330, w: 200, h: 70 },
          { id: 'pult-n4', kind: 'console', shape: 'rect', x: 560, y: -330, w: 200, h: 70 },
          { id: 'pult-s1', kind: 'console', shape: 'rect', x: -560, y: 330, w: 200, h: 70 },
          { id: 'pult-s2', kind: 'console', shape: 'rect', x: -120, y: 330, w: 200, h: 70 },
          { id: 'pult-s3', kind: 'console', shape: 'rect', x: 320, y: 330, w: 200, h: 70 },
          { id: 'pult-s4', kind: 'console', shape: 'rect', x: 760, y: 330, w: 200, h: 70 },
          { id: 'zahnblock-w', kind: 'cog', shape: 'circle', x: -600, y: 0, r: 48 },
          { id: 'zahnblock-o', kind: 'cog', shape: 'circle', x: 600, y: 0, r: 48 },
        ],
        deco: [
          { id: 'zahnrad-wand-nw', kind: 'gear', x: -1200, y: -600, r: 120 },
          { id: 'zahnrad-wand-so', kind: 'gear', x: 1200, y: 600, r: 120 },
        ],
        props: [
          { id: 'setz-kabel-nw', kind: 'cable', x: -1000, y: -650, rot: 30, s: 1 },
          { id: 'setz-schrott-nord', kind: 'scrap', x: -640, y: -680, rot: 20, s: 1 },
          { id: 'setz-oel-nord', kind: 'oilStain', x: 300, y: -665, rot: 10, s: 1 },
          { id: 'setz-zahnraeder-sw', kind: 'gearPile', x: -1000, y: 500, rot: 70, s: 1 },
          { id: 'setz-rohre-no', kind: 'pipeBits', x: 1000, y: -500, rot: 250, s: 1 },
          { id: 'setz-oel-sued', kind: 'oilStain', x: -300, y: 665, rot: 190, s: 1 },
          { id: 'setz-schrott-so', kind: 'scrap', x: 700, y: 680, rot: 200, s: 1 },
          { id: 'setz-kabel-ost', kind: 'cable', x: 1050, y: 300, rot: 120, s: 1 },
        ],
        lights: [
          { id: 'licht-pult-nord', x: -320, y: -330, r: 190, alpha: 0.12 },
          { id: 'licht-pult-sued', x: 320, y: 330, r: 190, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -700, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(60, 70, 70, 0.06)', vignette: 0.66 },
      },
    ],
    // Bossarena Maschinenhalle (Ferrumgor, Skizze 18.12.): Rechteck 2400×2000, Start (0, 760), Eckblöcke r 360.
    // Ruhezustand = freier Saal (nur Eckblöcke). Kolben (kind 'piston', becomes 'slab'): Form = AUSGEFAHRENE Lage (Dicke 60),
    // rest = wohin er einfährt ('west'/'east' = Wandnische, 'floor' = Bodenschlitz, 'split' = zweigeteilt in den Boden);
    // gezeichnet wird nur der Schlitz mit Gelb-Schwarz-Enden. Ausfahren 0,8 s, Warnstreifen 120 (T4).
    // Reihen A (y −380, Lücke Mitte 500), B (y 40, Lücken an beiden Enden 500), C (y 460, Lücke Mitte 500), Gänge 360 px.
    // Querkolben q1..q4 (60×340) sperren je einen Gang zwischen zwei Reihen (q1/q3 West, q2/q4 Ost). Regel für T4: sind A+B+C
    // ausgefahren, höchstens EIN Querkolben (sonst entsteht eine abgeschlossene Tasche); bei eingefahrenen Reihen beliebig viele.
    // Fließbänder (kind 'belt', still, Richtung dir, speed px/s), Schiene (kind 'rail'), Geschütz-Sockel (kind 'mount', N5 in T3),
    // Arm-Marken arm-l/r (spot, becomes 'slab' 160×60 = abgetrennter Arm als festes Hindernis).
    bossArena: {
      id: 'maschinenhalle', purpose: 'circle', w: 2400, h: 2000, start: [0, 760],
      shafts: [[-600, -300, 60], [600, 300, 55], [0, -560, 65]],
      runes: [[-560, 250], [560, 250], [0, 700]],
      obstacles: [
        { id: 'ecke-nw', kind: 'corner', shape: 'circle', x: -1200, y: -1000, r: 360 },
        { id: 'ecke-no', kind: 'corner', shape: 'circle', x: 1200, y: -1000, r: 360 },
        { id: 'ecke-sw', kind: 'corner', shape: 'circle', x: -1200, y: 1000, r: 360 },
        { id: 'ecke-so', kind: 'corner', shape: 'circle', x: 1200, y: 1000, r: 360 },
      ],
      marks: [
        { id: 'schiene-n', kind: 'rail', shape: 'rect', x: 0, y: -780, w: 1600, h: 40 },
        { id: 'kolben-a1', kind: 'piston', shape: 'rect', x: -725, y: -380, w: 950, h: 60, rest: 'west', row: 'a', becomes: 'slab' },
        { id: 'kolben-a2', kind: 'piston', shape: 'rect', x: 725, y: -380, w: 950, h: 60, rest: 'east', row: 'a', becomes: 'slab' },
        { id: 'kolben-b', kind: 'piston', shape: 'rect', x: 0, y: 40, w: 1400, h: 60, rest: 'split', row: 'b', becomes: 'slab' },
        { id: 'kolben-c1', kind: 'piston', shape: 'rect', x: -725, y: 460, w: 950, h: 60, rest: 'west', row: 'c', becomes: 'slab' },
        { id: 'kolben-c2', kind: 'piston', shape: 'rect', x: 725, y: 460, w: 950, h: 60, rest: 'east', row: 'c', becomes: 'slab' },
        { id: 'kolben-q1', kind: 'piston', shape: 'rect', x: -475, y: -170, w: 60, h: 340, rest: 'floor', row: 'q', becomes: 'slab' },
        { id: 'kolben-q2', kind: 'piston', shape: 'rect', x: 475, y: -170, w: 60, h: 340, rest: 'floor', row: 'q', becomes: 'slab' },
        { id: 'kolben-q3', kind: 'piston', shape: 'rect', x: -475, y: 250, w: 60, h: 340, rest: 'floor', row: 'q', becomes: 'slab' },
        { id: 'kolben-q4', kind: 'piston', shape: 'rect', x: 475, y: 250, w: 60, h: 340, rest: 'floor', row: 'q', becomes: 'slab' },
        { id: 'band-1', kind: 'belt', shape: 'rect', x: 0, y: -170, w: 1200, h: 200, dir: 'east', speed: 90 },
        { id: 'band-2', kind: 'belt', shape: 'rect', x: 0, y: 250, w: 1200, h: 200, dir: 'west', speed: 90 },
        { id: 'geschuetz-nw', kind: 'mount', shape: 'circle', x: -900, y: -760, r: 46 },
        { id: 'geschuetz-no', kind: 'mount', shape: 'circle', x: 900, y: -760, r: 46 },
        { id: 'geschuetz-sw', kind: 'mount', shape: 'circle', x: -900, y: 760, r: 46 },
        { id: 'geschuetz-so', kind: 'mount', shape: 'circle', x: 900, y: 760, r: 46 },
        { id: 'arm-l', kind: 'spot', shape: 'rect', x: -260, y: -780, w: 160, h: 60, becomes: 'slab' },
        { id: 'arm-r', kind: 'spot', shape: 'rect', x: 260, y: -780, w: 160, h: 60, becomes: 'slab' },
      ],
      deco: [
        { id: 'zahnrad-wand-w', kind: 'gear', x: -1200, y: -170, r: 130 },
        { id: 'zahnrad-wand-o', kind: 'gear', x: 1200, y: 250, r: 130 },
        { id: 'zahnrad-boden', kind: 'gear', x: 0, y: -580, r: 130, floor: true },
      ],
      props: [
        { id: 'setz-oel-sw', kind: 'oilStain', x: -620, y: 700, rot: 30, s: 1 },
        { id: 'setz-kabel-so', kind: 'cable', x: 560, y: 680, rot: 200, s: 1 },
        { id: 'setz-schrott-nw', kind: 'scrap', x: -560, y: -620, rot: 20, s: 1 },
        { id: 'setz-zahnraeder-no', kind: 'gearPile', x: 560, y: -620, rot: 300, s: 1 },
        { id: 'setz-rohre-sued', kind: 'pipeBits', x: -300, y: 860, rot: 0, s: 0.9 },
        { id: 'setz-oel-sued', kind: 'oilStain', x: 300, y: 860, rot: 140, s: 0.9 },
      ],
      lights: [
        { id: 'licht-schiene', x: 0, y: -760, r: 240, alpha: 0.1 },
        { id: 'licht-geschuetz-sw', x: -900, y: 760, r: 170, alpha: 0.1 },
        { id: 'licht-geschuetz-so', x: 900, y: 760, r: 170, alpha: 0.1 },
      ],
      mood: { tint: 'rgba(60, 70, 70, 0.06)', vignette: 0.66 },
    },
  };

  // ===================== B10 Saal der Risse (Chaos) – Kobalt #4d6bff / Magenta-Rose #d63a8c, Naht #14101e; KEIN Violett, Gold nur Linien =====================
  const risse = {
    palette: {
      floor: '#15161f', slab: '#1b1c27', wall: '#0b0b12', vein: '#d63a8c', core: '#c8d4ff',
      coal: '#08080d', coal2: '#0f1018', background: '#040408',
    },
    wall: { thickness: 56 },
    light: { color: '#c8d4ff', alpha: [0.05, 0.08], hz: 0.5, flicker: 0.05 },
    glow: { coreAlpha: [0.40, 0.50], hz: 0.5 },
    particles: [
      { kind: 'sparkle', count: 12, colors: ['#a9c0ff', '#e88ab8'] }, // driftende Splitter (Kobalt / Rose, gedämpft)
      { kind: 'mote', count: 14, colors: ['#4d6bff', '#d63a8c'] },
    ],
    tint: 'rgba(40, 40, 80, 0.06)',
    vignette: 0.7,
    // Raum-Look (T2 Teil 4b): dunkle Basalt-Glasplatten mit Kobalt-Fugen (dünn), Abgründe mit kaltem Lichtrand, Risse glimmen
    // ≤ 1 Hz (Ereignis 'glimmer'); Bruchstücke anderer Bereiche (Mosaik) nur in der Bossarena
    look: {
      // Mosaik der Fragmente (art-director 18.12.: Sättigung −20 %, Olive Richtung Schiefergrün)
      mosaic: { color: '#0b0818', alpha: 0.45, line: '#06040f', glow: '#e6d8ff', desat: 0.2 },
      floor: {
        split: 'free', big: 320, small: 85, band: 520, curve: 1.3, skew: 1.1, chips: 0.35, round: 0.18,
        colors: ['#121320', '#161723', '#1b1c29', '#21222f'], vary: 0.06,
        joint: '#07070c', jointWidth: [2, 4.5], calm: 0.6, light: '#3a3e5a', shadow: '#030306', bevel: [0.35, 0.9],
        mottle: 0.1, cracks: 0.2,
        accent: { kind: 'line', color: '#4d6bff', core: '#a9c0ff', width: 1.5, alpha: 0.35, coreAlpha: 0.2, share: 0.06 },
      },
      chasm: { deep: '#020205', rim: '#0c0d18', lip: '#4d5a9a' },
      mosaic: { color: '#0b0b14', alpha: 0.5, line: '#040408', glow: '#c8d4ff' }, // B10-Bossarena: Mosaik dämpfen, Bruchlinien
      lava: { core: '#b4661e', mid: '#8a4416', rim: '#4e1c10', crustColor: '#1a1012', crustEdge: '#3a2a30', crust: 8, hotAlpha: [0.80, 0.92], hz: 0.5, glow: '#8a2a5e', glowAlpha: [0.08, 0.12], glowHz: 0.8, glowR: 60 },
      water: { deep: '#05202a', mid: '#0b3646', rim: '#1e6e7c', lip: '#3e6a70', caustic: '#4fa8a0', causticAlpha: 0.35, hz: 0.35, glow: '#3fa8a8', glowAlpha: 0.18, glowR: 50 },
      ob: {
        pillarTop: '#5a5e78', pillarSide: '#2e3044', pillarEdge: '#8088b0', brazierRim: '#5a5e78',
        rockTop: '#545872', rockSide: '#2a2c40', rockEdge: '#7880a8',
        slabTop: '#555970', slabSide: '#2a2c3e', slabEdge: '#7a82a8',
        anvil: '#555970', anvilEdge: '#7a82a8', outline: '#020205', shadow: '#010103',
      },
      edge: { mass: '#07070c', massEdge: '#1b1c29', boulder: '#1b1c29', boulderEdge: '#3a3e5a', jag: 34, inset: 6 },
      deco: {
        rubble: '#121320', boulder: '#1b1c29', boulderEdge: '#3a3e5a', ash: '#21222f', lichen: null,
        band: 200, fade: 420, density: 7, cornerPile: 4,
      },
      mood: { fog: '#1b1c29', vignette: '#040408', shaft: '#c8d4ff', cool: null, center: '#4d6bff', centerAlpha: 0.04 },
      rune: '#a9c0ff', runeAlpha: 0.35,
      vibe: {
        light: [-0.55, -0.83],
        shadow: { len: 10, alpha: 0.55 },
        metal: { lit: '#8088b0', mid: '#555970', dark: '#0c0d18', soot: '#020205' },
        crack: '#a9c0ff',                                    // Risse in den Felsen (kalt)
        props: { metal: '#3a3e56', lit: '#43475f', dark: '#0a0a12', wood: '#2c2a36', slag: '#0c0d16', ash: '#21222f', cobalt: '#2e3a78', rose: '#6a2048', glint: '#b4c0f0' },
        wear: { alpha: 0.4, erase: 0.4, mark: 'scratch', color: '#0b0b12' },
        corners: 0.36,
        lightColor: '#8ea0ff',
        pulse: { hz: 0.5, r: 0.05, alpha: 0.14 },
        overLight: 0.3,
        flicker: { hz: [0.4, 0.8], amp: 0.06 },
        motes: { n: 4, r: 6, color: '#a9c0ff', core: '#c8d4ff', alpha: 0.35, hz: 0.5, speed: 0.4 },
        events: { every: 7, kinds: ['glimmer', 'glimmer', 'dust'], glimmer: '#c8d4ff', glimmer2: '#e88ab8', dust: 8, dustColor: '#3a3e5a' },
      },
    },
    // Klangkulisse: tiefes Dröhnen (zwei sehr tiefe Töne, langsames Schweben), fernes Knistern, seltenes Reißen
    ambience: {
      drone: { f: [36, 54], v: 0.2, lowpass: 200, lfo: 0.07, depth: 0.45 },
      crackle: { rate: 0.6, f: [1800, 4200], d: [0.02, 0.05], v: 0.035 },
      crack: { every: [16, 30], hits: [1, 2], gap: 0.3, f: 140, f1: 60, d: 0.9, v: 0.08, wave: 'noise' },
      far: 600,
      enter: { f: [70, 40], d: 1.6, v: 0.25 },
    },
    rooms: [
      // 1) Bruchstückringe (circle): Abgrund-Ring aus vier Bögen (Mittellinie r 560, Breite 110, je ±30° um die Achsen),
      //    Lücken auf den Diagonalen (≈ 290 px), vier Felssplitter außen. h 1800.
      {
        id: 'bruchstueckringe', purpose: 'circle', w: 2400, h: 1800, start: [0, 0],
        shafts: [[-500, -200, 60], [500, 200, 55], [0, -650, 65]],
        runes: [[0, 0], [-850, 0], [850, 0]],
        obstacles: [
          { id: 'riss-ost', kind: 'chasm', shape: 'poly', x: 560, y: 0, smooth: 1,
            points: [[-35, -280], [20, -270], [85, -140], [110, 0], [85, 140], [20, 270], [-35, 280], [-60, 140], [-50, 0], [-60, -140]] },
          { id: 'riss-west', kind: 'chasm', shape: 'poly', x: -560, y: 0, smooth: 1,
            points: [[35, 280], [-20, 270], [-85, 140], [-110, 0], [-85, -140], [-20, -270], [35, -280], [60, -140], [50, 0], [60, 140]] },
          { id: 'riss-sued', kind: 'chasm', shape: 'poly', x: 0, y: 560, smooth: 1,
            points: [[280, -35], [270, 20], [140, 85], [0, 110], [-140, 85], [-270, 20], [-280, -35], [-140, -60], [0, -50], [140, -60]] },
          { id: 'riss-nord', kind: 'chasm', shape: 'poly', x: 0, y: -560, smooth: 1,
            points: [[-280, 35], [-270, -20], [-140, -85], [0, -110], [140, -85], [270, -20], [280, 35], [140, 60], [0, 50], [-140, 60]] },
          { id: 'splitter-nw', kind: 'rock', shape: 'poly', x: -900, y: -560, smooth: 1,
            points: [[-60, -30], [-10, -70], [50, -40], [62, 20], [10, 60], [-50, 40]] },
          { id: 'splitter-no', kind: 'rock', shape: 'poly', x: 900, y: -560, smooth: 1,
            points: [[-55, -40], [20, -66], [64, -10], [40, 50], [-20, 60], [-62, 10]] },
          { id: 'splitter-sw', kind: 'rock', shape: 'poly', x: -900, y: 560, smooth: 1,
            points: [[-62, -10], [-20, -60], [40, -50], [64, 10], [20, 66], [-55, 40]] },
          { id: 'splitter-so', kind: 'rock', shape: 'poly', x: 900, y: 560, smooth: 1,
            points: [[-50, -40], [10, -60], [62, -20], [50, 30], [-10, 70], [-60, 30]] },
        ],
        crumble: [
          { id: 'kante-n1', side: 'n', x: 730, y: -900,
            points: [[-130, -40], [130, -40], [130, 85], [50, 100], [0, 125], [-45, 115], [-85, 168], [-130, 105]] },
          { id: 'kante-n2', side: 'n', x: -730, y: -900,
            points: [[130, -40], [-130, -40], [-130, 85], [-50, 100], [0, 125], [45, 115], [85, 168], [130, 105]] },
          { id: 'kante-s1', side: 's', x: 730, y: 900,
            points: [[-130, 40], [130, 40], [130, -85], [50, -100], [0, -125], [-45, -115], [-85, -168], [-130, -105]] },
          { id: 'kante-s2', side: 's', x: -730, y: 900,
            points: [[130, 40], [-130, 40], [-130, -85], [-50, -100], [0, -125], [45, -115], [85, -168], [130, -105]] },
          { id: 'kante-w1', side: 'w', x: -1200, y: -165,
            points: [[-40, -100], [-40, 100], [90, 100], [125, 60], [85, 20], [150, -10], [100, -45], [95, -75], [70, -100]] },
          { id: 'kante-w2', side: 'w', x: -1200, y: 165,
            points: [[-40, 100], [-40, -100], [90, -100], [125, -60], [85, -20], [150, 10], [100, 45], [95, 75], [70, 100]] },
          { id: 'kante-o1', side: 'o', x: 1200, y: -165,
            points: [[40, -100], [40, 100], [-90, 100], [-125, 60], [-85, 20], [-150, -10], [-100, -45], [-95, -75], [-70, -100]] },
          { id: 'kante-o2', side: 'o', x: 1200, y: 165,
            points: [[40, 100], [40, -100], [-90, -100], [-125, -60], [-85, -20], [-150, 10], [-100, 45], [-95, 75], [-70, 100]] },
        ],
        props: [
          { id: 'setz-splitter-nw', kind: 'shards', x: -1020, y: -250, rot: 20, s: 1 },
          { id: 'setz-riss-no', kind: 'voidCrack', x: 1020, y: -250, rot: 160, s: 1 },
          { id: 'setz-relikt-sw', kind: 'relic', x: -1020, y: 250, rot: 300, s: 1 },
          { id: 'setz-splitter-so', kind: 'shards', x: 1020, y: 250, rot: 200, s: 1 },
          { id: 'setz-relikt-nord', kind: 'relic', x: 520, y: -760, rot: 40, s: 1 },
          { id: 'setz-riss-sued', kind: 'voidCrack', x: -520, y: 760, rot: 10, s: 1 },
          { id: 'setz-splitter-nord', kind: 'shards', x: -520, y: -760, rot: 90, s: 1 },
          { id: 'setz-relikt-sued', kind: 'relic', x: 520, y: 760, rot: 250, s: 1 },
        ],
        lights: [
          { id: 'licht-west', x: -850, y: 0, r: 190, alpha: 0.12 },
          { id: 'licht-ost', x: 850, y: 0, r: 190, alpha: 0.12 },
          { id: 'licht-nord', x: 0, y: -760, r: 190, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(40, 40, 90, 0.07)', vignette: 0.7 },
      },
      // 2) Zwei Plattformen mit Riss-Steg (choke): gezackter Abgrund von der Nord- und der Südkante bis |y| ≈ 140 (Randstücke, edge)
      //    → Steg in der Mitte ≈ 280 px; je Plattform zwei Felssplitter. Start auf der Westplattform.
      {
        id: 'zweiPlattformen', purpose: 'choke', w: 2400, h: 1600, start: [-600, 0],
        shafts: [[-600, 0, 60], [600, 0, 55], [0, 0, 65]],
        runes: [[-600, -420], [600, 420], [-600, 420], [600, -420]],
        obstacles: [
          { id: 'abgrund-nord', kind: 'chasm', shape: 'poly', x: 0, y: -480, smooth: 1, edge: true,
            points: [[-150, -360], [150, -360], [120, -200], [140, -60], [100, 80], [120, 160], [60, 200], [-50, 190], [-110, 150], [-90, 40], [-130, -90], [-110, -210]] },
          { id: 'abgrund-sued', kind: 'chasm', shape: 'poly', x: 0, y: 480, smooth: 1, edge: true,
            points: [[150, 360], [-150, 360], [-120, 200], [-140, 60], [-100, -80], [-120, -160], [-60, -200], [50, -190], [110, -150], [90, -40], [130, 90], [110, 210]] },
          { id: 'splitter-w1', kind: 'rock', shape: 'poly', x: -800, y: -360, smooth: 1,
            points: [[-60, -30], [-10, -70], [50, -40], [62, 20], [10, 60], [-50, 40]] },
          { id: 'splitter-w2', kind: 'rock', shape: 'poly', x: -400, y: 360, smooth: 1,
            points: [[-55, -40], [20, -66], [64, -10], [40, 50], [-20, 60], [-62, 10]] },
          { id: 'splitter-o1', kind: 'rock', shape: 'poly', x: 800, y: 360, smooth: 1,
            points: [[-62, -10], [-20, -60], [40, -50], [64, 10], [20, 66], [-55, 40]] },
          { id: 'splitter-o2', kind: 'rock', shape: 'poly', x: 400, y: -360, smooth: 1,
            points: [[-50, -40], [10, -60], [62, -20], [50, 30], [-10, 70], [-60, 30]] },
        ],
        crumble: [
          { id: 'kante-n1', side: 'n', x: 710, y: -800,
            points: [[-130, -40], [130, -40], [130, 80], [95, 115], [50, 100], [0, 140], [-45, 120], [-85, 150], [-130, 100]] },
          { id: 'kante-n2', side: 'n', x: -760, y: -800,
            points: [[-130, -40], [130, -40], [130, 80], [95, 115], [50, 100], [0, 140], [-45, 120], [-85, 150], [-130, 100]] },
          { id: 'kante-s1', side: 's', x: 760, y: 800,
            points: [[130, 40], [-130, 40], [-130, -80], [-95, -115], [-50, -100], [0, -140], [45, -120], [85, -150], [130, -100]] },
          { id: 'kante-s2', side: 's', x: -710, y: 800,
            points: [[130, 40], [-130, 40], [-130, -80], [-95, -115], [-50, -100], [0, -140], [45, -120], [85, -150], [130, -100]] },
          { id: 'kante-w1', side: 'w', x: -1200, y: -130,
            points: [[-40, -100], [-40, 100], [75, 100], [110, 70], [80, 35], [150, 5], [105, -35], [135, -70], [90, -100]] },
          { id: 'kante-w2', side: 'w', x: -1200, y: 380,
            points: [[-40, -120], [-40, 120], [80, 120], [115, 85], [85, 40], [150, 0], [110, -45], [135, -85], [85, -120]] },
          { id: 'kante-o1', side: 'o', x: 1200, y: 130,
            points: [[40, 100], [40, -100], [-75, -100], [-110, -70], [-80, -35], [-150, -5], [-105, 35], [-135, 70], [-90, 100]] },
          { id: 'kante-o2', side: 'o', x: 1200, y: -380,
            points: [[40, 120], [40, -120], [-80, -120], [-115, -85], [-85, -40], [-150, 0], [-110, 45], [-135, 85], [-85, 120]] },
        ],
        props: [
          { id: 'setz-splitter-nw', kind: 'shards', x: -1050, y: -680, rot: 30, s: 1 },
          { id: 'setz-relikt-sw', kind: 'relic', x: -1050, y: 640, rot: 200, s: 1 },
          { id: 'setz-riss-west', kind: 'voidCrack', x: -1060, y: 60, rot: 90, s: 1 },
          { id: 'setz-relikt-no', kind: 'relic', x: 1050, y: -640, rot: 20, s: 1 },
          { id: 'setz-splitter-so', kind: 'shards', x: 1050, y: 680, rot: 210, s: 1 },
          { id: 'setz-riss-ost', kind: 'voidCrack', x: 1060, y: -60, rot: 270, s: 1 },
          { id: 'setz-splitter-nord', kind: 'shards', x: -560, y: -700, rot: 120, s: 0.9 },
          { id: 'setz-splitter-sued', kind: 'shards', x: 560, y: 700, rot: 300, s: 0.9 },
        ],
        lights: [
          { id: 'licht-west', x: -700, y: 0, r: 200, alpha: 0.1 },
          { id: 'licht-ost', x: 700, y: 0, r: 200, alpha: 0.1 },
        ],
        mood: { tint: 'rgba(40, 40, 90, 0.07)', vignette: 0.7 },
      },
      // 3) Mittel-Riss (cover): gezackter waagrechter Abgrund in der Mitte (1100 × ≈ 150), Enden 650 px von der Wand,
      //    vier Felssplitter und zwei Säulen als Deckung. Start im Süden.
      {
        id: 'mittelRiss', purpose: 'cover', w: 2400, h: 1600, start: [0, 450],
        shafts: [[-600, -300, 60], [600, 300, 55], [0, 450, 65]],
        runes: [[-900, -400], [900, 400], [0, -500]],
        obstacles: [
          { id: 'riss-mitte', kind: 'chasm', shape: 'poly', x: 0, y: 0, smooth: 1,
            points: [[-550, -10], [-420, -70], [-260, -40], [-120, -90], [40, -50], [200, -80], [360, -30], [550, -20], [430, 50], [280, 70], [120, 40], [-40, 85], [-200, 50], [-360, 80], [-480, 40]] },
          { id: 'splitter-nw', kind: 'rock', shape: 'poly', x: -620, y: -420, smooth: 1,
            points: [[-60, -30], [-10, -70], [50, -40], [62, 20], [10, 60], [-50, 40]] },
          { id: 'splitter-no', kind: 'rock', shape: 'poly', x: 620, y: -420, smooth: 1,
            points: [[-55, -40], [20, -66], [64, -10], [40, 50], [-20, 60], [-62, 10]] },
          { id: 'splitter-sw', kind: 'rock', shape: 'poly', x: -620, y: 420, smooth: 1,
            points: [[-62, -10], [-20, -60], [40, -50], [64, 10], [20, 66], [-55, 40]] },
          { id: 'splitter-so', kind: 'rock', shape: 'poly', x: 620, y: 420, smooth: 1,
            points: [[-50, -40], [10, -60], [62, -20], [50, 30], [-10, 70], [-60, 30]] },
          { id: 'saeule-w', kind: 'pillar', shape: 'circle', x: -900, y: 0, r: 44 },
          { id: 'saeule-o', kind: 'pillar', shape: 'circle', x: 900, y: 0, r: 44 },
        ],
        crumble: [
          { id: 'kante-n1', side: 'n', x: 870, y: -800,
            points: [[-120, -40], [120, -40], [120, 65], [85, 95], [40, 120], [-10, 100], [-55, 150], [-95, 115], [-120, 95]] },
          { id: 'kante-n2', side: 'n', x: -860, y: -800,
            points: [[120, -40], [-120, -40], [-120, 65], [-85, 95], [-40, 120], [10, 100], [55, 150], [95, 115], [120, 95]] },
          { id: 'kante-s1', side: 's', x: 870, y: 800,
            points: [[-120, 40], [120, 40], [120, -65], [85, -95], [40, -120], [-10, -100], [-55, -150], [-95, -115], [-120, -95]] },
          { id: 'kante-s2', side: 's', x: -860, y: 800,
            points: [[120, 40], [-120, 40], [-120, -65], [-85, -95], [-40, -120], [10, -100], [55, -150], [95, -115], [120, -95]] },
          { id: 'kante-w1', side: 'w', x: -1200, y: -400,
            points: [[-40, -120], [-40, 120], [70, 120], [110, 90], [80, 50], [150, 10], [100, -35], [135, -75], [60, -120]] },
          { id: 'kante-w2', side: 'w', x: -1200, y: 420,
            points: [[-40, -120], [-40, 120], [90, 120], [125, 85], [95, 45], [160, 5], [115, -40], [145, -80], [100, -120]] },
          { id: 'kante-o1', side: 'o', x: 1200, y: 400,
            points: [[40, 120], [40, -120], [-70, -120], [-110, -90], [-80, -50], [-150, -10], [-100, 35], [-135, 75], [-60, 120]] },
          { id: 'kante-o2', side: 'o', x: 1200, y: -420,
            points: [[40, 120], [40, -120], [-90, -120], [-125, -85], [-95, -45], [-160, -5], [-115, 40], [-145, 80], [-100, 120]] },
        ],
        props: [
          { id: 'setz-splitter-nw', kind: 'shards', x: -1050, y: -650, rot: 20, s: 1 },
          { id: 'setz-relikt-nord', kind: 'relic', x: -200, y: -680, rot: 30, s: 1 },
          { id: 'setz-riss-no', kind: 'voidCrack', x: 1000, y: -660, rot: 150, s: 1 },
          { id: 'setz-relikt-sw', kind: 'relic', x: -1000, y: 660, rot: 200, s: 1 },
          { id: 'setz-splitter-so', kind: 'shards', x: 1050, y: 650, rot: 220, s: 1 },
          { id: 'setz-riss-west', kind: 'voidCrack', x: -1060, y: -235, rot: 80, s: 1 },
          { id: 'setz-splitter-ost', kind: 'shards', x: 1060, y: 235, rot: 260, s: 1 },
          { id: 'setz-relikt-sued', kind: 'relic', x: 520, y: 690, rot: 100, s: 0.9 },
        ],
        lights: [
          { id: 'licht-riss', x: 0, y: -520, r: 200, alpha: 0.1 },
          { id: 'licht-west', x: -900, y: 0, r: 180, alpha: 0.12 },
          { id: 'licht-ost', x: 900, y: 0, r: 180, alpha: 0.12 },
        ],
        mood: { tint: 'rgba(40, 40, 90, 0.07)', vignette: 0.7 },
      },
    ],
    // Bossarena Rissplattform (Vorgrath, Skizze 18.12.): Kreis 2400; Phase 1/2 geschlossene Platte – Mosaik der Bereiche B1–B9
    // in den späteren Fragmenten, dunkle Bruchlinien (Deko). rift (Geometrie im Maler, riftLayout): Mitte frag-0 r 420 (Böden
    // B7/B8/B9 als Drittel), 6 Keile frag-1..6 à 60° (r 560…1100, Böden B1–B6, Süd = Startkeil), Lücken 240 px, Stege steg-1..6
    // (Breite 260). Fester Randring ab r 1170 (Abgrund, schon in Phase 1/2). Phase 3/4: Bruchstücke bruch-ring-1..6 + bruch-keil-1..6
    // (Graben, vorgewärmt) – T4 setzt sie (scene.riftOpen) und lässt sie driften (scene.riftPose: gemeinsame Drehung ±6°, radial
    // 0…60 px je Keil, 6 s je Weg = ≤ 40 px/s am Rand; Lücken 240–300 px, Stege bleiben verbunden). Säume Kobalt/Magenta-Rose.
    bossArena: {
      id: 'rissplattform', purpose: 'circle', w: 2400, h: 2400, start: [0, 780],
      shafts: [[-500, -300, 60], [500, 300, 55], [0, -700, 65]],
      runes: [[0, 0]],
      obstacles: [],
      marks: [
        { id: 'boss-start', kind: 'spot', shape: 'circle', x: 0, y: 0, r: 80 },
      ],
      rift: {
        center: { id: 'frag-0', r: 420, floors: ['sporen', 'sonne', 'zahnrad'] },
        inner: 560, outer: 1100, gap: 240, bridge: 260, strip: 60, overlap: 60, reach: 1240, rim: 1170,
        fragments: [
          { id: 'frag-1', bridge: 'steg-1', angle: 90, floor: 'glut', seam: 'cobalt' },
          { id: 'frag-2', bridge: 'steg-2', angle: 150, floor: 'flut', seam: 'rose' },
          { id: 'frag-3', bridge: 'steg-3', angle: 210, floor: 'wurzel', seam: 'cobalt' },
          { id: 'frag-4', bridge: 'steg-4', angle: 270, floor: 'donner', seam: 'rose' },
          { id: 'frag-5', bridge: 'steg-5', angle: 330, floor: 'nacht', seam: 'cobalt' },
          { id: 'frag-6', bridge: 'steg-6', angle: 30, floor: 'frost', seam: 'rose' },
        ],
        seams: { cobalt: '#4d6bff', rose: '#d63a8c' },
        drift: { angle: 6, radial: [0, 60], period: 6, maxSpeed: 40 },
      },
      props: [
        { id: 'setz-relikt-1', kind: 'relic', x: -330, y: 880, rot: 20, s: 1 },
        { id: 'setz-splitter-2', kind: 'shards', x: -800, y: 470, rot: 140, s: 1 },
        { id: 'setz-riss-3', kind: 'voidCrack', x: -760, y: -440, rot: 210, s: 1 },
        { id: 'setz-relikt-4', kind: 'relic', x: 330, y: -880, rot: 270, s: 1 },
        { id: 'setz-splitter-5', kind: 'shards', x: 800, y: -470, rot: 330, s: 1 },
        { id: 'setz-riss-6', kind: 'voidCrack', x: 760, y: 440, rot: 30, s: 1 },
      ],
      lights: [
        { id: 'licht-west', x: -820, y: 0, r: 200, alpha: 0.1 }, // Mitte bleibt ruhig (Regel Lichtinseln)
        { id: 'licht-start', x: 0, y: 820, r: 200, alpha: 0.1 },
        { id: 'licht-nord', x: 0, y: -820, r: 200, alpha: 0.1 },
      ],
      mood: { tint: 'rgba(40, 40, 90, 0.07)', vignette: 0.72 },
    },
  };

  // Nur Bereiche mit Räumen eintragen (ohne Räume: geliehene Welt wie bisher)
  G.towerRooms = deepFreeze({ glut, flut, wurzel, donner, nacht, frost, sporen, sonne, zahnrad, risse });
})();
