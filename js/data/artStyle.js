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
      awakenScale: 1.3,      // Stilblatt: Verwandlung höchstens × 1,3
      awakenForm: 'foxAwaken', // buffs.transformForm, bei der die Figur zur Fuchsgestalt wird (Ultimative „Erwachen“)
      awakenBlend: 0.3,      // Sekunden für die Überblendung Grundform ↔ Erwachen
      flame: { hz: 7, amp: 0.14 }, // lodernde Schweife im Erwachen: Länge flackert ± amp, versetzt je Schweif
      spendTip: '#ffffff',   // Schweife, die eine aufladende Fähigkeit gleich verbraucht: Spitze weiß mit Schein
      glow: { base: 3, perTail: 0.12, alpha: 0.18, awakenAlpha: 0.27 }, // Erwachen +15 % (art-director C2: Figur im Gewühl) // Bodenschein: Radius × (base + perTail · n)
    },
  });
})();
