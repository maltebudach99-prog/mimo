// Stilblatt als Daten (docs/art-direction.md Abschnitte 11, 13, 14). Nur Daten, keine Logik.
// Eingebaut in 0.5 Etappe B: Farbrollen der Gefahr, Vorwarnungen, Entfesselte Gegner.
// Weitere Teile aus entwurf/stilprobe/artStyle.js (Figur, Geistfüchsin, Spielgefühl) folgen erst mit ihren Etappen.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function deepFreeze(obj) {
    Object.freeze(obj);
    for (const key of Object.keys(obj)) {
      const v = obj[key];
      if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
    }
    return obj;
  }

  G.artStyle = deepFreeze({
    // Farbrollen (Abschnitt 11). Rot/Orange (Farbton 0–30°) gehört nur den Gegnern.
    danger: {
      attack: '#ff3c28',      // Angriffsfläche, Gegnergeschosse
      warn: '#ff823c',        // Vorwarnung: Rand
      warnFill: '#ff5a28',    // Vorwarnung: Füllung
      inner: '#fff1e0',       // heller Innenrand jeder Vorwarnung
      edgeDark: '#2a0806',    // dunkle Kontur außen, für helle Böden (Eis, Sturmgipfel)
      variant: '#ff3c28',     // Entfesselt: äußerer Ring
      variantGold: '#ffd23f', // Entfesselt: innerer Ring, Symbolrand
      variantHeal: '#c8f04a', // Entfesselt „heilt“: Heilpuls und Plus – Limette, klar getrennt vom Grün „Sicherer Bereich“ #5ee08a
    },

    // Saat-Knospe des Hainhüters (0.7 WB2): matt grün (keine helle Limette = Heilung), dunkler Rand, helle Adern; r = Endgröße
    bud: { r: 18, fill: '#4f7a3a', dark: '#16200f', vein: '#c8d8a0' },
    iceBlock: { fill: '#8fb4d8', edge: '#1e3048', top: '#dcebf8', crack: '#4d6f93' }, // Eisblock des Frostriesen (WB3, bossArena._root; Arena-Look iceBlock)
    rootWall: { fill: '#5a4326', edge: '#120c07', top: '#e2d3a0' }, // Wurzelwand der Dornenhecke (WB2, bossArena._root)

    // Vorwarnungen (Abschnitt 13)
    warn: {
      fillMin: 0.18, fillMax: 0.42, // Deckkraft der Füllung über den Fortschritt
      edgeWidth: 2.5,
      edgeDarkAlpha: 0.55,
      innerInset: 3.5, innerWidth: 2, innerMin: 0.45, innerMax: 0.95,
      pulseHz: 3,                   // Pulsieren des Innenrands
      denseFrom: [24, 32],          // ab so vielen Warnungen gleichzeitig: Stufe 1 ohne Fortschrittsring, Stufe 2 zusätzlich ohne orangen Rand (Leistung)
      // Stufe 2 trägt die Farbe über Füllung und Innenrand (0.7: sonst wirkt der Kreis fast weiß): Füllung + dense2Fill, Innenrand warm statt danger.inner
      dense2Fill: 0.12, dense2Inner: '#ffb070',
      // Warnkreis über Lava/Graben (Turm, T2 Teil 2; 4b verstärkt – Orange auf Orange in B1): dunkle Unterlage + breite dunkle Kontur
      // mit heller Mittellinie (halo, Farbe danger.inner) → hell-dunkel-orange trennt die Warnung auch auf heller Glut
      overTrench: { under: '#1a0504', underAlpha: 0.55, contour: 8, contourAlpha: 0.9, halo: 1.5, haloAlpha: 0.5 },
      // 0.6.1: Warnungen der Turm-Bosse ein zweites Mal ganz oben (über Zaubern, Schadenszahlen, Partikeln) – nur als Kontur, damit sie
      // auch unter eigenen Effekten sichtbar bleiben (top). Todesangriff (death): Warn-Streifen schwarz-weiß (auch ohne Farbe erkennbar),
      // Fortschritt als helle Fläche von innen, Schädel in der Mitte, drei fallende Glockentöne (effects.js deathKnell)
      top: { color: '#ff5a28', width: 2, alpha: 0.85, inner: '#fff1e0', innerAlpha: 0.55 },
      death: { dark: '#0b0a0d', light: '#ffffff', width: 7, dash: [16, 12], speed: 40, veil: 'rgba(10, 6, 12, 0.22)', fill: '#ffffff', fillAlpha: 0.35, progWidth: 2, // art-director 0.6.1: Fortschritt sichtbarer, Schleier heller
        skull: 15, skullMax: 26, skullScale: 0.06, skullUnder: 0.45, skullHz: 1.5, ringStep: 120 },
    },

    // Entfesselte Gegner (Abschnitt 14)
    variant: {
      ring: [8, 4.5],   // Abstand äußerer/innerer Ring vom Gegnerrand (px)
      glowHz: 0.6,      // langsames Atmen des roten Scheins
      maxSymbols: 2,
      symbolSize: 7,    // Plakette = symbolSize + 1,5 Radius → mind. 17 px Durchmesser
      // Zusätze je Eigenschaft (0.7 G2, Vorlagen 7–9): auf allen Gegnern gleich, je Radius einmal vorgezeichnet (drawKit.variantMarks…).
      // Außerhalb des Körpers nur dünn und halb durchsichtig (Warnkreise liegen darunter); kein 3-Hz-Takt (gehört der Warnung).
      marks: {
        // Windstreifen hinter dem Körper: beginnen behind px hinter der gezeichneten Form (Schwanz, Umhang), mindestens ring px vor dem Körperrand
        // (hinter dem Doppelring); Länge len + lenR·r (außen × side), Breite max(width, widthR·r), Abstand max(gapMin, gapR·r) – Lücken lassen Warnkreise durch
        fast: { streak: '#fff1e0', under: '#10121e', underAlpha: 0.62, alpha: 0.92, jitterHz: 1.4, behind: 3, ring: 11, len: 12, lenR: 0.75, side: 0.72, width: 3, widthR: 0.16, gapMin: 9, gapR: 0.6 },
        shield: { plate: '#d9d2bf', hi: '#fff8ea', lo: '#8f8774', edge: '#0c0a10', gap: 2.5, depth: 4.5, span: 0.38, small: 12 }, // vier Platten, je Viertel Schild eine; unter small px Radius ohne Lichtkante
        frenzy: { crack: '#ffd65a', hot: '#fff1a8', glow: '#ff7a2a', glowAlpha: 0.3, edge: '#0c0a10' },                    // Risse; heller mit Schein, sobald er rast
        explode: { core: '#fff8dc', glow: '#ffae3c', glowAlpha: 0.55, edge: '#2a1208', hz: 0.6 },                           // ruhig atmender Kern
        split: { seam: '#fff1e0', edge: '#10121e', width: 2, offset: [2, 2] },                                   // gerader Spalt, Hälften leicht versetzt (px)
        heal: { plus: '#c8f04a', edge: '#0e1a10', count: 3, period: 1.8, size: 5.5, width: 2.6 },                     // aufsteigende Pluszeichen (Limette wie der Heilpuls)
      },
      // Symbol-IDs stehen nur in G.drawKit.SYMBOLS (fast, shield, frenzy, explode, split, heal)
    },

    // Figuren (Abschnitt 12) – Größe der Spielerfigur: G.config.player.radius (16 px), nicht hier
    figure: {
      outline: 'rgba(8, 10, 18, 0.85)',
      outlineWidth: 2,
      breath: { amp: 0.025, hz: 0.35 }, // „Atmen“ im Stand: ±2,5 % Größe, ca. 3 s je Atemzug
    },
    shadow: { color: 'rgba(0, 0, 0, 0.25)', offset: 0.6, w: 1.05, h: 0.45 }, // = Gegnerschatten

    // Markierung aller Verbündeten (11.2): gestrichelter Ring; fill = Anteil je Strich, turn = Drehung (rad/s)
    allyRing: { color: '#7ad7ff', edge: '#06121c', width: 2.4, fill: 0.6, turn: 0.5 },
    // Eingefrorene Gegner (0.7 G2, Befund 0.5 Nr. 5.2): eckiger Eisblock mit Facetten über dem Gegner (drawKit.frozenShell, je Radius vorgezeichnet).
    // Dunkle Unterkontur → auch auf Schnee und Eis lesbar; gefüllt und eckig = anders als der Eisring (verlangsamt, dünn mit Zacken)
    // und der gestrichelte Verbündeten-Ring. pad/spike in px über dem Radius (unter small px Radius größer, sonst wirkt der Block rund),
    // sides = Ecken (unter fewUpTo px Radius sidesSmall: kleine Blöcke sonst rund, große mit wenigen Ecken zu weit ausladend).
    frozen: { shine: '#eef9ff', shineAlpha: 0.6, fill: '#9fd2f5', fillAlpha: 0.45, under: '#1e4678', underAlpha: 0.85, underWidth: 4, edge: '#eef9ff', edgeWidth: 1.7,
      facet: '#ffffff', facetAlpha: 1, facetUnder: 0.4, pad: 2.5, spike: 2.5, small: 12, padSmall: 3.5, spikeSmall: 3.5, sides: 8, sidesSmall: 6, fewUpTo: 16 },

    // Geistfüchsin: Leuchten der MIMO-Teile (equipmentLook.mimoTint, Schlüssel = Klassen-ID); mimo = Kante der MIMO-Gegenstände (türkis-weiß)
    // colors: Titelfigur von vorn (js/entities/foxLook.js); Karmin nur am Kragen, Gewand weiß (11.3)
    foxspirit: {
      glow: '#c9f6fb', mimo: '#5ff2e0', mimoHi: '#e8fffb',
      colors: {
        outline: '#0b0c10', hair: '#f4f6fb', hairShade: '#d3dae6', hairLine: '#b4bccd', earInner: '#ee8fa6', skin: '#eec3a4', eye: '#16121c',
        robe: '#f5f2ee', robeMimo: '#e3f7f6', hem: '#9fc4d6', sash: '#3b4a66', shoe: '#3b4a66', lacquer: '#3a2a3e', collar: '#b3142c',
        fire: '#5fe3f0', fireHi: '#dffbff', epic: '#9b6bff', epicHi: '#d9c8ff', gold: '#e2b84a', goldHi: '#ffe9a0', mimo: '#5ff2e0', mimoHi: '#e8fffb',
      },
    },

    // Geistfüchsin (Abschnitt 12.1, Figur freigegeben Runde 3 mit Kragen A, docs/klassen/neunschweif.md).
    // Formen in Skizzen-Einheiten (Blick nach oben = −y); unit = Skizzen-Einheiten je Figurradius → 16 px.
    fox: {
      unit: 18,
      colors: {
        robe: '#f5f2ee', head: '#eef0f6', ear: '#f7f7fb', earInner: '#ee8fa6', hairLine: '#b4bccd', hairShade: '#d9deea', gold: '#e2b84a',
        tail: '#f2f4f8', tailDim: '#d3dae6', tip: '#9fe9f5', tipFlame: '#5fe6ff', fire: '#5fe3f0', fireCore: '#dffbff',
        eye: '#4fe3ff', awakenFur: '#f4f6fb',
        collar: '#b3142c', collarRim: '#e2b84a', // Kragen A karmesin mit Goldrand (kleiner Akzent erlaubt, Stilblatt 11.3)
        outline: '#0b0c10', // dunkle Kontur trägt das Weiß auf Eis
      },
      line: { body: 2.6, detail: 1.7, tail: 1.9, gold: 1.5, hair: 1 }, // Strichbreiten in Skizzen-Einheiten
      // Schweife: Fächer (18 + n · 17)°, Länge wächst mit der Anzahl; Spitze ≈ 2,2 × Radius (Stilblatt: ≤ 2,3)
      tailSpreadBase: 18, tailSpreadPer: 17,
      tailLenBase: 29, tailLenPer: 0.625,
      tailStagger: 0.16,     // ab 5 Schweifen jeder zweite 16 % kürzer → Spitzen in zwei Reihen, zählbar
      tailAlpha: 0.78,       // weiße Schweife leicht durchsichtig, Gegner dahinter bleiben sichtbar
      tailAlphaFrom7: 0.56,  // ab 7 noch durchsichtiger, damit Gegner dahinter nicht verschwinden
      tailOutline: 'rgba(20, 34, 58, 0.85)',
      runClose: 0.15,        // Fächer schließt sich beim Laufen um 15 %
      swing: { stiffness: 38, damping: 7, perSpeed: 0.0022, max: 0.55, maxDt: 0.05 }, // Nachschwingen (Feder), dt begrenzt
      awakenScale: 1.6,      // Entscheid des Nutzers (C Teil 3): Fuchsgestalt klar größer (× 1,5–1,7); nur Optik, Trefferkreis bleibt 16
      awakenForm: 'foxAwaken', // buffs.transformForm, bei der die Figur zur Fuchsgestalt wird (Ultimative „Erwachen“)
      awakenBlend: 0.3,      // Sekunden für die Überblendung Grundform ↔ Erwachen
      awaken: { shift: 1, tailRoot: 14, tailScale: 1.1 }, // Fuchsgestalt: Versatz nach hinten, Schweifansatz an der Hüfte, Schweiflänge
      flame: { hz: 7, amp: 0.14, spread: 205 }, // lodernde Schweife im Erwachen: Länge flackert ± amp; Fächer 205° fest
      spendTip: '#ffffff',   // Schweife, die eine aufladende Fähigkeit gleich verbraucht: Spitze weiß mit Schein
      glow: { base: 3, perTail: 0.12, alpha: 0.26, awakenAlpha: 0.19 }, // Bodenschein: Radius × (base + perTail · n); Grundform 0,26 (0.7 Abschluss A2, vorher 0,18), Erwachen bleibt 0,45
      // Fundring der Grundform im Gewühl (0.7 Abschluss A2): türkis mit dunkler Unterlage, Radius × r; blendet beim Erwachen aus, ab 9 Schweifen trägt der Zeichenkreis
      findRing: { r: 1.8, width: 3, alpha: 1, under: 6, underAlpha: 0.62, moving: 0.15 }, // art-director A2: kräftiger, damit er auch auf Eis trägt
    },

    // Magier (0.7 F1, Entwurf 2 abgenommen 23.12.2026; docs/figuren-optik-0.7.md). Zeichnung: js/entities/mageLook.js.
    // Gold nur ab Legendär (heller Saum, nie orange), MIMO in Klassenfarbe Türkis, Puls ≤ 1 Hz.
    mage: {
      colors: {
        outline: '#03191d', robe: '#127477', robeShade: '#0b5053',
        brim: '#13797d', cone: '#1a959a', coneShade: '#0f6266',
        gold: '#e0b04a', goldBright: '#f6d66e', goldDark: '#8f6a1e', epic: '#b072ff',
        crystal: '#7ff5e4', crystalCore: '#e8fffd', glow: '#7ff5e4',
        mimoMetal: '#c8fff6', // MIMO-Metall (Stirnreif, Stabfassung, Ringe): Türkis-Weiß – Gold gehört nur Legendär
        cloth: '#5f7d8a', plate: '#8b9aaa', plateMimo: '#26525e',
        skin: '#eab68c', skinShade: '#c48d66', hair: '#5a3d2a', hairShade: '#33231a',
        wood: '#7a4e2a', woodDark: '#4a2d16', boot: '#4d3a30', bootShade: '#2a1d18', belt: '#6e4a2c', beltShade: '#3e2814',
        capeEdge: '#1fa8a0', hatTrim: '#2a9c9c',
        fan: '#0f666a', fanLight: '#16858a', fanDark: '#083b3e', fanMimo: '#0a3844', fold: 'rgba(0, 20, 24, 0.35)',
        coat: '#13797d', coatLight: '#1c9599', coatDark: '#0a4d50', inner: '#0b3c44', innerLight: '#115560',
        collar: '#1a8f93', hatLight: '#22a5a9', hatDark: '#0c5d61', rune: '#bffff6', runeUnder: 'rgba(0, 20, 24, 0.7)',
        capeMimoLight: '#0f5462', capeMimoDark: '#061f27', mimoDeep: '#123c48', bootMimo: '#20505c', bootMimoShade: '#0d2a33',
        sandal: '#6f7f92', sandalShade: '#4a5868', sandalWrap: '#d9a066', silver: '#c9d1d9', beltGem: '#8fb8b0',
        hairLight: '#664530', eye: '#16121c', prongWood: '#5a3a1e', tome: '#6a2a1e', tomeTrim: '#c9a227', page: '#f2ead8',
      },
      pulseHz: 0.8,         // MIMO-Puls (≤ 1 Hz)
      worldTint: 0.55,      // Anteil der Weltfarbe an Umhang/Hut (Herkunftswelt bleibt erkennbar)
      rimFrom: 2,           // Leuchtrand um die ganze Figur ab so vielen MIMO-Teilen
      maxCrystals: 4,       // schwebende MIMO-Kristalle: einer je MIMO-Teil, höchstens 4
      frontUnit: 0.33,      // Titelfigur: Skizzen-Einheit u = Radius × frontUnit, Füße 1,4 Radien unter der Mitte
    },

    // Spielgefühl (Abschnitt 16, eingebaut 0.5 C Teil 3). Budget je Effektqualität: Schlüssel wie effectData.quality (low/medium/high).
    // Krieger (0.7 F3, Entwurf entwurf/0.7-krieger): Großschwert beidhändig, kein Schild, Rot nur am Helmbusch, Stufe über Kantenfarbe
    // (Episch Violett, Legendär Gold, MIMO Türkis-Weiß). Waffe nie weiter als bladeMax × Radius vom Mittelpunkt.
    warrior: {
      colors: {
        outline: '#15181f', steel: '#8d97a6', steelHi: '#c3cbd6', steelLo: '#5d6675', plain: '#7a8391', plainHi: '#a9b1bd',
        cape: '#24365e', capeLo: '#18254a', plume: '#c8332b', plumeHi: '#ef6a5a', skin: '#d9a47c', grip: '#3a2a22',
        blade: '#dfe6ee', bladeEpic: '#c2b4e8', bladeLo: '#9aa6b4', trail: '#d6e6ff', trailCore: '#ffffff', trailEdge: '#1d2c52',
        epic: '#9b6bff', gold: '#e7b43a', mimo: '#5ff2e0', mimoHi: '#e8fffb',
      },
      glow: '#d6e4f5',            // MIMO-Leuchten der Figur in Klassenfarbe (Stahl/Weiß) statt Regenbogen (Nachtrag 0.7 F3)
      hands: [0.85, 0.4, 0.5, 0.45], // beide Hände am Griff (× Radius): dort leuchten die Ringe
      hand: [0.62, 0.42],         // Griff (× Radius, vorn rechts)
      bladeMax: 2.2,              // Spitze 2,2 × Radius (Grenze 2,3 inkl. Linienbreite/Knauf)
      sword: 0.86,                // einhändiges Schwert: Anteil der Zweihänder-Länge
      rest: -0.25,                // Ruhewinkel des Schwerts (rad, relativ zur Blickrichtung)
      behind: 0.4,                // Ausholen beginnt so weit hinter dem Schlagbogen (rad)
      trailWidth: 3.2,            // Spur des Grundangriffs (px); dunkler Saum + heller Kern
      mimoHz: 0.8,                // Funkenpunkt am Helm (≤ 1 Hz)
      // Fähigkeiten (0.7 F3): Schwerthieb breit + schwer, Doppelschlag zwei gekreuzte Bögen, Schildwall Plattenring, Berserkerwut dünn weiß
      fx: { edge: '#1d2c52', steel: '#c9d6e6', core: '#f4f8ff', fill: 'rgba(201, 214, 230, 0.22)', plate: '#dfe7f1', plateLo: '#7d8aa0',
        heavyWidth: 9, crossWidth: 4.5, crossIn: 0.45, crossBulge: 0.08, shieldPlates: 8, shieldGap: 13, shieldHz: 0.13, bannerCloth: '#2c3e6e', thin: '#f2f5f8', thinWidth: 1.6 },
    },
    // Waldläufer (0.7 F4): Kapuze, Blattumhang, Köcher, Bogen quer vorn. Zeichnung js/entities/rangerLook.js.
    ranger: {
      colors: {
        outline: '#0e1a10', hood: '#3f9147', hoodHi: '#86cf78', hoodLo: '#2b6a35', hem: '#a7d98c',
        leaf: '#2f7a39', leafLo: '#235c2c', vein: '#7dbb6c', tunic: '#2f5a33', sleeve: '#4a7a45', inner: '#142416',
        skin: '#e2b08a', hair: '#5a3a26', eye: '#16121c', boot: '#5a4030',
        wood: '#8b5a2b', woodHi: '#b98552', metal: '#8d97a6', string: '#efe8d4',
        quiver: '#6a4426', feather: '#f2efe6', arrow: '#d8c39a', arrowHead: '#d5dee8',
        epic: '#9b6bff', epicHi: '#d9c8ff', gold: '#e7b43a', goldHi: '#ffe9a0', mimo: '#5ff2e0', mimoHi: '#e8fffb',
      },
      glow: '#a7f08c',                                    // MIMO-Leuchten der Figur in Klassenfarbe
      hands: [1.42, -0.05, 0.8, 0.1],                     // Bogenhand, Zughand (× Radius): dort leuchten die Ringe
      span: { bow: 1.15, longbow: 1.65, crossbow: 1.15 },   // halbe Bogenhöhe (× Radius)
      arrowTip: 2.2,                                      // Pfeilspitze (× Radius, Grenze 2,3)
      nockFrom: 0.5,                                      // ab diesem Anteil der Schussbewegung liegt der nächste Pfeil auf
    },
    // Paladin „Sonnenwächter“ (0.9): Flügel-Schultern, Turmschild links, Waffe rechts (Sonnenhammer, Lichtflegel, Flügellanze).
    // Zeichnung js/entities/paladinLook.js. Gold nur Legendär, MIMO türkis-weiß; dunkler Weg (paths) = Schwarzstahl mit silberweißem Rand.
    paladin: {
      colors: {
        outline: '#141822', armor: '#e8ecf3', armorHi: '#ffffff', armorLo: '#aeb8c8', steel: '#d3dae5', blue: '#2f80d8', blueHi: '#7dbcff', blueLo: '#1d5aa3',
        cape: '#d3dbea', capeLo: '#b0bcd4', fold: '#b3bdcd', feather: '#f4f6fa', featherLo: '#cdd5e1', vein: '#9aa7ba',
        light: '#fff6dc', sun: '#fff1c9', metal: '#eef1f5', metalLo: '#a9b3c2', grip: '#2f80d8', rim: null,
        epic: '#b072ff', epicHi: '#d9c8ff', gold: '#e7b43a', goldHi: '#ffe9a0', mimo: '#5ff2e0', mimoHi: '#e8fffb',
      },
      paths: { // Stufen des dunklen Wegs (Punkte im Baum Sonnenfinsternis, ab P3): überschreiben nur die genannten Farben
        twilight: { armor: '#b9c0cc', armorHi: '#e1e6ee', armorLo: '#7d8797', steel: '#c3cad5', blue: '#40618f', blueHi: '#7d97bd', blueLo: '#2a4266',
          cape: '#8e96a6', capeLo: '#6b7383', fold: '#5f6777', feather: '#d8dde5', featherLo: '#a4adbb', grip: '#40618f', rim: '#dfe5ee', half: true, torn: 1 },
        eclipse: { armor: '#2c3039', armorHi: '#4c5361', armorLo: '#1e2128', steel: '#8b93a1', blue: '#2b3445', blueHi: '#4b5770', blueLo: '#1a2030',
          cape: '#1f2229', capeLo: '#2c3039', fold: '#3a3f4a', feather: '#c4cad4', featherLo: '#8a93a2', vein: '#5c6576', metal: '#3a3f4a', metalLo: '#7f8898',
          sun: '#0b0c10', light: '#f2f5fa', grip: '#2b3445', rim: '#e3e8f0', eclipse: true, torn: 2 },
      },
      glow: '#7dbcff',              // MIMO-Leuchten der Figur in Klassenfarbe
      hand: [0.2, 1.25],            // Waffenhand (× Radius, seitlich rechts)
      shieldHand: [0.8, -1.1],      // Schildhand (× Radius, hinter dem Schild)
      reach: 2.3,                   // Waffe höchstens 2,3 × Radius (in Ruhe)
      // Grundangriff (0.9 P2b), Anteile der Animationszeit: wind = Ausholen, strike = Schwung/Stoß fertig, hold = Lanze bleibt vorn,
      // fade = Lichtspur aus. torso = Oberkörper dreht mit (Anteil des Schwungwinkels), arm/handle = Armlänge und Stiel (× Radius) im Schwung.
      // over = Ausholen/Nachschwingen über den Trefferbogen hinaus (rad). Schaden kommt beim Auslösen; der Schwung ist nach strike × 0,24 s fertig.
      swing: { wind: 0.14, strike: 0.44, hold: 0.52, fade: 0.8, torso: 0.4, arm: 1.55, handle: 1.6, over: 0.35, lunge: 0.55, trailIn: 1.0 },
      faithRing: { r: 2.0, width: 2.6, under: 4.6, track: 2, trackAlpha: 0.25, pulse: 0.8 }, // Glaube: schmaler Ring unter der Figur
    },
    // Nekromant (0.7 F5): Knochenkrone, spitzer Kragen, Rauchmantel, Sichel rechts, Seelenflamme links. Zeichnung
    // js/entities/necromancerLook.js. rim = violetter Außenrand um die ganze Figur (sonst dunkel auf dunklem Boden).
    necromancer: {
      colors: {
        outline: '#07040d', rim: '#a88bff', rimHi: '#f0e8ff', hood: '#33234f', robe: '#231738', robeLo: '#170f28', robeHi: '#4b3577', fold: '#5b3fa0',
        hair: '#2a1d42', hairHi: '#6a4fae', bone: '#ece2cb', boneLo: '#bfae8e', skin: '#d9cede', eye: '#16121c',
        flame: '#a06bff', flameHi: '#efe2ff', steel: '#8d8aa6', steelHi: '#e2deee', grip: '#3b3347', soul: '#6fd3ff', collarEdge: '#6a4fae',
        boot: '#2c2338', epic: '#c79bff', epicHi: '#f0e2ff', gold: '#e7b43a', goldHi: '#ffe9a0', mimo: '#5ff2e0', mimoHi: '#e8fffb',
      },
      glow: '#b79cff',              // MIMO-Leuchten der Figur in Klassenfarbe
      hands: [0.72, 0.8, 0.98, -0.72], // Sichelhand, Flammenhand (× Radius)
      weaponLen: 1.2,               // Waffe ab der Hand (× Radius); in jeder Schwungstellung ≤ 2,3 × Radius vom Mittelpunkt
      rest: -0.12,                  // Ruhewinkel der Waffe (rad)
      swing: [0.5, -0.7],         // Angriff: Winkel von … bis
      scytheWidth: 38,              // Schattensense: Breite des Schwungs (px)
      flicker: 1.6,                 // Seelenflamme und Mantelspitzen (Hz)
    },
    // Bestienzähmer (0.7 F6): heller Fellumhang, dunkle Mähne, große Hörner, bemalte Arme, Klauenhandschuh links, Peitsche rechts.
    // Zeichnung js/entities/beastmasterLook.js. Blattgrün am Verschluss; Haut und Fell nie orange (Gefahrenfarbe).
    beastmaster: {
      colors: {
        outline: '#1c120b', fur: '#dccba6', furLo: '#b39d76', furHi: '#f3e8cd', mane: '#4a3022', maneHi: '#7a5238',
        skin: '#c69a7c', paint: '#f3ead6', leather: '#5a3d2a', leatherHi: '#8a6347', horn: '#efe4cb', hornLo: '#bba888',
        claw: '#f4ecda', leaf: '#6fae52', leafHi: '#a9d67f', eye: '#16121c', boot: '#4a3022', lash: '#7d553a', steel: '#c3cbd6',
        beast: '#5b3c2b', beastLo: '#3e281c', trail: '#ead9b4', trailCore: '#fffaf0', trailEdge: '#2a1a0e',
        epic: '#9b6bff', epicHi: '#d9c8ff', gold: '#e7b43a', goldHi: '#ffe9a0', mimo: '#5ff2e0', mimoHi: '#e8fffb',
      },
      glow: '#ffe9c4',              // MIMO-Leuchten der Figur in Klassenfarbe (Sand)
      hands: [1.0, 0.98, 1.08, -0.98], // Peitschenhand, Klauenhand (× Radius)
      beastForm: 'wildBeast',       // buffs.transformForm der Bestienform: eigene Gestalt statt vergrößerter Figur
      beastClaws: 3,                // Krallenspuren je Hieb
    },
    // Begleiter in der Draufsicht (0.7 F8), Zeichnung js/entities/companionLook.js. Rot und Orange gehören den Gegnern:
    // Fuchs goldgelb, Drache grün. Schattenkatze: Kontur violett, damit sie auf dunklem Boden sichtbar bleibt.
    companions: {
      fox: { outline: '#2a1a0a', body: '#e9b93f', bodyHi: '#f8dc86', head: '#f0c552', cheek: '#fff6df', earCol: '#8a5f22', tailCol: '#f4d06a', tailHi: '#fff6df', eye: '#1c120b', nose: '#1c120b', ear: 1, snout: 0.3, tail: 1.85, tailW: 0.78, tailStyle: 'flame', paw: '#8a5f22' },
      wolf: { outline: '#10284a', body: '#5a92dc', bodyHi: '#cfe8ff', head: '#7ab4f2', cheek: '#e8f6ff', earCol: '#4f7fd0', tailCol: '#8fd3ff', tailHi: '#e8f8ff', eye: '#ffffff', nose: '#17335c', ear: 0.8, snout: 0.36, tail: 1.6, tailW: 0.5, tailStyle: 'shaggy', ruff: true, paw: '#cfe8ff' },
      cat: { outline: '#a56bff', body: '#1d1430', bodyHi: '#4a3378', head: '#241a3a', cheek: null, earCol: '#4a3378', tailCol: '#7d46d6', tailHi: '#c79bff', eye: '#f3e6ff', nose: null, ear: 0.75, snout: 0, round: true, tail: 2.0, tailW: 0.26, tailStyle: 'thin', paw: '#4a3378', rim: '#9b59ff' },
      dragon: { outline: '#122414', body: '#3f8a45', head: '#5dab52', plate: '#f0dc9a', wing: '#d9c27a', eye: '#fff6c8' },
      crystal: { outline: '#0f3350', body: '#7cd6ff', bodyLo: '#3f9fd8', bodyHi: '#bfeaff', eye: '#f2fcff' },
    },
    // Normale Gegner im neuen Look (0.7 G1), Zeichnung js/entities/enemyForms.js (visual.form in js/data/enemies.js). Dunkle Körper,
    // leuchtende Augen (AD 11.1); Grün matter als die Limette der Heil-Entfesselten (#c8f04a).
    enemyForms: {
      outline: '#0c0a10', line: 2.4, claw: '#d8d4e0',
      slime: { body: '#1f4f2c', rim: '#63c455', inner: '#2f7a3a', bone: '#86b878', eye: '#d9e88a', hi: '#a8e69a' },
      smallSlime: { body: '#2c7a38', rim: '#7fd670', eye: '#e2f0a0', hi: '#d2f7c4' },
      goblin: { skin: '#8a9a45', ear: '#b7a256', hood: '#6e3730', hoodLo: '#4e2622', pad: '#8b8f99', cloth: '#3e2f26', eye: '#e8f07a', blade: '#cfd6dc', wood: '#6b4a30' },
      goblinArcher: { skin: '#8a9a45', ear: '#b7a256', hood: '#6f6250', hoodLo: '#574c3e', pad: null, string: '#e8e0cc', fletch: '#9a9080', cloth: '#3e372d', eye: '#e8f07a', blade: '#cfd6dc', wood: '#7a5230' },
      giantRat: { body: '#5c4c42', lo: '#3f332d', hi: '#7d6a5a', ear: '#b0706c', tail: '#b0706c', boil: '#a3b848', eye: '#e0ea6a', tooth: '#e8dcc0' },
      poisonSpider: { body: '#2f2740', lo: '#1e1829', leg: '#3d3354', tip: '#6d9a3c', mark: '#6d9a3c', eye: '#d6ee6a', fang: '#e8dcc0' },
      shadowWolf: { body: '#34344a', lo: '#23232f', hi: '#54546e', eye: '#f0f0ff', rim: '#7d86a0' },
      bloodBat: { body: '#3a1326', lo: '#260c1a', wing: '#8c1f3a', bone: '#4a1228', ear: '#8c1f3a', eye: '#ffd35a', fang: '#f0e4d0' },
      harpy: { body: '#5a3626', lo: '#3c2318', wing: '#7a4a32', bone: '#4a2c1e', face: '#d8c4a0', claw: '#c9a24a', eye: '#ffd35a' },
      orcBrute: { skin: '#5f7d33', skinLo: '#435a24', mane: '#3a2820', pad: '#5a5c66', trim: '#b9ae98', cloth: '#3e2f26', steel: '#a9adb8', wood: '#5f3f28', tusk: '#efe4c8', eye: '#ff8a4a' },
      // Minotaurus: dunkles Fell ohne hellen Kragen (der gehört dem Bestienzähmer), helle Hörner und Stahl der Doppelaxt tragen den Umriss
      minotaur: { fur: '#3b261a', furLo: '#281910', mane: '#2c1c13', arm: '#7d5638', armLo: '#5a3b26', band: '#4b4d57',
        horn: '#ddd0b4', hornLo: '#a6957a', muzzle: '#5e4030', nostril: '#1a100a', ring: '#9ea3ae', steel: '#b5b2ae', steelHi: '#e6e3de', steelLo: '#76726c', wood: '#5f3f28', eye: '#ffb347', rim: '#a08e7a' }, // Stahl warm (Todesritter kühlgrau)
      zombie: { skin: '#8d9b78', skinLo: '#67734f', cloth: '#4a3148', clothLo: '#332133', wound: '#7a3a35', eye: '#d9ea7a' },
      deathKnight: { steel: '#62657a', steelLo: '#3b3d4d', trim: '#a4a8ba', cape: '#2a2036', capeLo: '#1b1424', horn: '#a4a8ba', blade: '#8a8ea2', rune: '#7fd8ff', eye: '#9fe6ff', rim: '#7b8096' },
      fireImp: { body: '#4a2620', lo: '#2f1712', claw: '#e8862e', flame: '#e8762a', flameHi: '#ffc04a', horn: '#b08a74', eye: '#ffd84a' },
      fireDemon: { body: '#4a2620', lo: '#301712', hi: '#6b3a30', wing: '#5a2622', bone: '#33120f', glow: '#e8862e', horn: '#b9977f', eye: '#ffd84a', rim: '#8a7f7a' },
      hellhound: { body: '#26222a', lo: '#17141a', hi: '#3a343f', glow: '#e07a28', eye: '#ffc04a', rim: '#8a8584' },
      darkMage: { robe: '#211b30', robeLo: '#15111f', hood: '#2d2540', trim: '#7d6a4a', wood: '#5a4636', orb: '#8a63b8', orbHi: '#cdb2e6', eye: '#cdb2e6', page: '#a797bd', rim: '#877c98' },
      skeletonWarrior: { bone: '#cfc2a0', boneLo: '#8f8468', steel: '#6d707c', steelLo: '#474a55', trim: '#9a9eac', blade: '#aeb3bf', wood: '#5f3f28', eye: '#d9ea7a' },
      skeletonArcher: { bone: '#cfc2a0', boneLo: '#8f8468', hood: '#3d3c46', hoodLo: '#2a2931', wood: '#8a6a44', string: '#e8e0cc', fletch: '#8a9a62', blade: '#b9bec8', eye: '#d9ea7a' },
      frostWitch: { robe: '#2c3860', robeLo: '#1d2542', hat: '#2f3b69', hatLo: '#1d2546', trim: '#6f96d0', ice: '#8fd0f5', iceHi: '#e2f6ff', hair: '#b9bccb', wood: '#4a4152', eye: '#bfeaff', rim: '#7f98b8' },
      iceGolem: { body: '#4a5684', lo: '#333c60', ice: '#5297c8', iceHi: '#a3d2ee', iceLo: '#34719f', eye: '#e2f6ff' },
      necromancer: { robe: '#343b2e', robeLo: '#23281f', hood: '#434b3a', trim: '#5d6650', bone: '#cfc2a0', wood: '#6a4a30', orb: '#66874a', eye: '#c6de8a', rim: '#7a836c' },
      vampire: { cape: '#241c30', capeLo: '#18121f', lining: '#a82c46', skin: '#c9c2cc', hair: '#1c1724', eye: '#e8d35a' },
      shadowAssassin: { body: '#1c1a24', lo: '#121018', hi: '#322e40', scarf: '#8c2a48', scarfLo: '#5f1a30', steel: '#8d90a0', blade: '#d5d8e2', eye: '#ff5a80', rim: '#9a6b78' },
      voidPriest: { robe: '#1f1a2c', robeLo: '#14101e', hood: '#2a2340', trim: '#8f83a8', bone: '#a59b88', eye: '#d6c6ea', rim: '#857a98' },
      // Mini-Bosse der Hauptwelten (0.7 G2, Vorlage 6): heller matter Rand (rim) für dunkle Böden; Grün matter als #c8f04a, Banner dunkles Weinrot (kein Warnrot)
      giantTroll: { stone: '#7c7e86', stoneLo: '#585a62', stoneHi: '#bfc1c8', moss: '#6f8a2c', mossLo: '#4a5f1f', mossHi: '#98ad45', skin: '#6c8c45', skinLo: '#4f6a32',
        tusk: '#efe4c8', wood: '#7a5230', woodLo: '#563821', band: '#b89868', eye: '#e4ea6a', rim: '#a3a39a' },
      spiderQueen: { body: '#35254a', hi: '#4d3a66', leg: '#38284a', spike: '#d9ccb0', tip: '#86b23e', mark: '#86b23e', egg: '#e4d9c0', eggLo: '#b3a68a', crown: '#d9ccb0',
        fang: '#e8dcc0', eye: '#dcee6a', rim: '#a898b8' },
      orcWarlord: { skin: '#5f7d33', skinLo: '#435a24', hair: '#2a1c14', armor: '#3b2b20', strap: '#7a5a3c', pad: '#6a6d76', padLo: '#4b4e57', spike: '#d6cdb6', skull: '#e4dac0', socket: '#1a1410',
        cloth: '#6a2833', banner: '#8a2c3c', bannerLo: '#5e1c28', emblem: '#d6cdb6', wood: '#5f3f28', trim: '#b9ae98', steel: '#b0b4bd', steelHi: '#e4e7ec', tusk: '#efe4c8',
        eye: '#ffd84a', rim: '#c9bba6' },
    },
    feel: {
      hitFlash: 0.1,         // s weißes Aufblitzen (= e.flash aus enemy.takeDamage), Figur +8 %, kurzer Ring
      flashRings: { low: 0, medium: 4, high: 6 }, // Ringe beim Aufblitzen je Bild (Fläche immer; Leistung bei 80 Gegnern)
      // Treffer-Stopp: nur schwere Treffer (Krit ≥ critShare × Gegnerleben gegen zähe Ziele = critOn oder Entfesselte,
      // Boss-Phase, Ultimative), nie Dauerschaden. Friert nur die Spielwelt ein; Obergrenze cap je Stopp, Mindestabstand gap
      // (Beginn zu Beginn, gilt für alle Auslöser → höchstens ein Stopp je Sekunde; C Teil 3b). Einstellung „hitStop“.
      hitStop: { heavy: 0.05, boss: 0.08, cap: 0.1, gap: 1, critShare: 0.25, critOn: ['elite', 'miniboss', 'boss'] },
      dissolve: 0.22,        // s Auflösen der Gegnerform beim Tod (schrumpft, wird durchsichtig)
      dyingMax: 48,          // höchstens so viele Gegner gleichzeitig im Auflösen (Pool), danach nur Funken
      deathSparks: { low: 4, medium: 6, high: 10 }, // Funken je Gegner-Tod (Partikel dissolve); Stilblatt 4/8/14, gesenkt nach Messung C Teil 3
      groundMarks: { low: 0, medium: 24, high: 48 }, // gepoolte Bodenspuren (Obergrenze)
      markLife: 2.6,         // s bis eine Spur verblasst
      lights: { low: 1, medium: 5, high: 8 }, // Lichtquellen am Boden je Bild (Spieler zählt mit); Stilblatt 1/6/12, gesenkt nach Messung C Teil 3
      darkness: { shadow: 0.5, crystal: 0.5, mimo: 0.35, tower_nacht: 0.45 }, // Abdunklung des Bodens je Welt-ID (Spieler = Lichtquelle; Turm-Räume: tower_<Bereich>)
      darkFrom: { low: false, medium: true, high: true },   // Abdunklung erst ab Effektqualität Mittel
      darkColor: '#05030c',
      lightRadius: 300,      // Lichtkreis um den Spieler: hell bis 150 px, weich dunkler bis 300 px (art-director C Teil 3)
      lightGround: 0.5,      // Zauberlichter nur auf Böden unter 50 % Helligkeit (Abschnitt 15)
      spellLight: { radius: 70, alpha: 0.32 }, // Zauberlicht je Geschoss/Fläche (additiv)
      brush: { width: 16, life: 0.26 },        // Pinselstrich (Geistfüchsin): Breite, Dauer
      paw: { step: 34, spread: 8, size: 1.3 }, // Pfotenspur der Fuchsgestalt: Abstand, seitlicher Versatz, Größe × awakenScale
    },
  });
})();
