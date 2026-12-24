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

    // Vorwarnungen (Abschnitt 13)
    warn: {
      fillMin: 0.18, fillMax: 0.42, // Deckkraft der Füllung über den Fortschritt
      edgeWidth: 2.5,
      edgeDarkAlpha: 0.55,
      innerInset: 3.5, innerWidth: 2, innerMin: 0.45, innerMax: 0.95,
      pulseHz: 3,                   // Pulsieren des Innenrands
      denseFrom: [24, 32],          // ab so vielen Warnungen gleichzeitig: Stufe 1 ohne Fortschrittsring, Stufe 2 zusätzlich ohne orangen Rand (Leistung)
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
      // Symbol-IDs stehen nur in G.drawKit.SYMBOLS (fast, shield, frenzy, explode, split, heal)
    },

    // Figuren (Abschnitt 12) – Größe der Spielerfigur: G.config.player.radius (16 px), nicht hier
    figure: {
      outline: 'rgba(8, 10, 18, 0.85)',
      outlineWidth: 2,
      breath: { amp: 0.025, hz: 0.35 }, // „Atmen“ im Stand: ±2,5 % Größe, ca. 3 s je Atemzug
    },
    shadow: { color: 'rgba(0, 0, 0, 0.25)', offset: 0.6, w: 1.05, h: 0.45 }, // = Gegnerschatten

    // Geistfüchsin (Abschnitt 12.1, Figur freigegeben Runde 3 mit Kragen A, docs/klassen/neunschweif.md).
    // Formen in Skizzen-Einheiten (Blick nach oben = −y); unit = Skizzen-Einheiten je Figurradius → 16 px.
    fox: {
      unit: 18,
      colors: {
        robe: '#f5f2ee', head: '#eef0f6', ear: '#f7f7fb', earInner: '#ee8fa6', hairLine: '#c9cfdc', gold: '#e2b84a',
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
      glow: { base: 3, perTail: 0.12, alpha: 0.18, awakenAlpha: 0.27 }, // Erwachen +15 % (art-director C2: Figur im Gewühl) // Bodenschein: Radius × (base + perTail · n)
    },

    // Spielgefühl (Abschnitt 16, eingebaut 0.5 C Teil 3). Budget je Effektqualität: Schlüssel wie effectData.quality (low/medium/high).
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
