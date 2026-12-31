// Zeichnungen und Farben der Menüs M3 (0.7, reine Daten; freigegebene Entwürfe Ausgaben/0.7-menue-m3/, docs/menue-optik-0.7.md „Freigabe M3“).
// SVG-Inhalte als Text, eingesetzt von den Menüs (worldMenu, journalMenu, skillTreeMenu Meisterschaft, prestigeMenu, classSelect,
// companionMenu, upgradeChoice, Niederlage, Shop-Ergebnis). Keine Texte hier – Texte stehen in js/data/lang/de.js.
// Farbregeln: art-direction.md 11 (kein Rot/Orange auf der Spielerseite, Violett nie einziges Zeichen, MIMO türkis-weiß).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // ---------- Weltkarte: Schwebeinsel je Welt (Oberseite, Seitenwand, Kante + 2–3 Erkennungszeichen) ----------
  // Farben nach dem gebauten Weltenstil (docs/welten-optik-0.7.md), nicht aus ground.border (MIMO wirkte sonst graubraun, Sturmgipfel blassgelb).
  const isle = {
    side: 'M8 46C14 34 38 28 66 29C94 28 118 34 124 46C118 56 100 60 92 70C84 82 74 92 66 94C58 92 48 82 40 70C32 60 14 56 8 46Z',
    top: 'M8 46C14 34 38 28 66 29C94 28 118 34 124 46C110 52 22 52 8 46Z',
    worlds: {
      forest: { top: '#336030', side: '#16301a', rim: '#4a7a3a',
        sign: '<path d="M40 40l9-20 9 20z M62 38l11-24 11 24z M86 40l8-17 8 17z" fill="#1f5a2a"/><path d="M49 40v6M73 38v8M94 40v6" stroke="#4a3a28" stroke-width="3"/><circle cx="58" cy="44" r="3" fill="#58c4b6"/>' },
      volcano: { top: '#3b332c', side: '#1c1613', rim: '#4a413a',
        sign: '<path d="M38 44L62 14L70 14L94 44Z" fill="#3a2420"/><path d="M60 16C64 24 62 30 66 44M70 16C68 26 72 32 70 44" stroke="#ff8a3a" stroke-width="3" fill="none"/><path d="M58 10c3-6 10-6 14 0" stroke="#6a5a5a" stroke-width="3" fill="none"/>' },
      ice: { top: '#c4d3e2', side: '#5f86b0', rim: '#e6f0fa',
        sign: '<path d="M40 44l8-26 8 26zM58 44l9-32 9 32zM78 44l7-22 7 22z" fill="#cfefff" stroke="#7fb8e0" stroke-width="1.5"/>' },
      shadow: { top: '#2a2140', side: '#1a1428', rim: '#4a3a70', glow: '#8f8ab0', // heller als der Weltboden: auf dem Menügrund sonst unsichtbar
        sign: '<path d="M44 44v-12a6 6 0 0112 0v12zM74 44v-16a7 7 0 0114 0v16z" fill="#4a4660"/><circle cx="66" cy="16" r="8" fill="#d8d4f0"/><circle cx="70" cy="14" r="7" fill="#1a1530"/>' },
      crystal: { top: '#22344a', side: '#16222f', rim: '#3a6a80', glow: '#7fd8ff',
        sign: '<path d="M44 44l6-22 6 22zM58 44l9-30 9 30zM80 44l5-18 5 18z" fill="#7fd8ff" stroke="#e6f8ff" stroke-width="1.5"/><path d="M67 14l-4 30" stroke="#fff" stroke-width="1" opacity="0.7"/>' },
      storm: { top: '#3a465e', side: '#232c40', rim: '#56637e',
        sign: '<path d="M44 26c0-8 10-12 16-7 3-7 16-7 18 2 8-1 12 8 6 12H48c-4 0-6-3-4-7z" fill="#5a6488"/><path d="M66 32l-6 10h6l-4 10 10-14h-6l4-6z" fill="#ffe37a"/><path d="M36 44v-9h5v9zM92 44v-11h5v11z" fill="#c9a85a"/>' },
      mimo: { top: '#1c1840', side: '#181438', rim: '#c9a85a', glow: '#7ff5e4', // Seite heller als der Menügrund, dazu türkiser Leuchtrand (art-director)
        sign: '<circle cx="66" cy="28" r="15" fill="none" stroke="#7ff5e4" stroke-width="3"/><path d="M66 16l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#effffc"/><path d="M40 42l4-10 4 10zM86 42l4-8 4 8z" fill="#8ab4ff"/>' },
    },
    fallback: { top: '#2b3050', side: '#121424', rim: '#3b3466', sign: '' },
    tower: '<path d="M30 112L34 30H56L60 112Z" fill="#2a2450"/><path d="M28 30h34l-4-10H32z" fill="#3b3466"/><path d="M45 4l8 16H37z" fill="#a874ff"/>' +
      '<path d="M40 46h10v10H40zM40 70h10v10H40z" fill="#d9c2ff" opacity="0.8"/><path d="M14 112h62" stroke="#57508a" stroke-width="4"/>',
    // Kartenplätze in Wegreihenfolge (Prozent der Kartenfläche), Turm abseits
    spots: [[12, 78], [30, 58], [16, 32], [40, 20], [62, 36], [78, 58], [66, 84]],
    towerSpot: [83, 22],
  };

  // ---------- Quests & Erfolge: Symbol je Reiter (G.menuIcons) ----------
  const journalTabs = { quests: 'news', challenges: 'flag', secrets: 'cup', profile: 'star', stats: 'up', leaderboard: 'laurel' };

  // ---------- Abzeichen der Meisterschaft (Formen nach Ausgaben/menue-optik/vorlage-abzeichen, 48er-Raster) ----------
  // Rundschild Bronze, Flügelschild Silber, Stern mit Lorbeer Gold, Kristall in Fassung, Ringplanet Kosmos (türkis-weiß wie MIMO).
  const badges = {
    bronze: '<path d="M24 4l17 7v12c0 11-8 18-17 21C15 41 7 34 7 23V11z" fill="#8a5a32" stroke="#2a1a0e" stroke-width="2.5"/><path d="M24 10l11 5v8c0 7-5 12-11 14-6-2-11-7-11-14v-8z" fill="#b07a48"/>',
    silver: '<path d="M4 16c6 0 10 2 12 6M44 16c-6 0-10 2-12 6" stroke="#cfd6e4" stroke-width="3" fill="none"/><path d="M24 6l13 6v10c0 9-6 15-13 18-7-3-13-9-13-18V12z" fill="#9aa4b8" stroke="#2a3040" stroke-width="2.5"/><path d="M24 12l8 4v6c0 6-4 10-8 12-4-2-8-6-8-12v-6z" fill="#dfe6f2"/>',
    gold: '<path d="M8 36c4 4 10 6 16 6s12-2 16-6" stroke="#6aa04a" stroke-width="3" fill="none"/><path d="M24 4l5.5 11.5 12.5 1.8-9 8.8 2.2 12.5L24 32.7 12.8 38.6 15 26.1l-9-8.8 12.5-1.8z" fill="#f0c850" stroke="#5a4210" stroke-width="2.5" stroke-linejoin="round"/>',
    crystal: '<path d="M14 40h20l-3-8H17z" fill="#9aa4b8" stroke="#2a3040" stroke-width="2"/><path d="M24 4l9 12-9 18-9-18z" fill="#8fe0ff" stroke="#1d4a66" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 4v30M15 16h18" stroke="#e6f8ff" stroke-width="1.2"/>',
    // Ring hinten (oben) hinter dem Planeten, vorn (unten) davor – auch grau als Ringplanet lesbar; Planet mit heller Kontur (art-director)
    cosmos: '<path d="M4 32.5A21 7 -18 0 1 44 19.5" fill="none" stroke="#7ff5e4" stroke-width="3" opacity="0.6"/><circle cx="24" cy="24" r="12" fill="#2a1f55" stroke="#effffc" stroke-width="1.5"/>' +
      '<circle cx="20" cy="20" r="3" fill="#d9c2ff"/><path d="M4 32.5A21 7 -18 0 0 44 19.5" fill="none" stroke="#0b0a1c" stroke-width="6"/><path d="M4 32.5A21 7 -18 0 0 44 19.5" fill="none" stroke="#7ff5e4" stroke-width="3"/>' +
      '<path d="M4 32.5A21 7 -18 0 0 44 19.5" fill="none" stroke="#effffc" stroke-width="1"/>',
  };
  // Marke der Meisterschaft (Preis im Laden)
  const mark = '<path d="M10 1l8 5v8l-8 5-8-5V6z" fill="#3b3466" stroke="#d9c2ff" stroke-width="1.6"/><path d="M10 5l4 5-4 5-4-5z" fill="#d9c2ff"/>';

  // ---------- Prestige-Kristall (150er-Raster) und zerbrochener Kristall der Niederlage (120er-Raster) ----------
  const prestigeCrystal = '<defs><linearGradient id="mPrCr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efe4ff"/><stop offset=".45" stop-color="#a874ff"/><stop offset="1" stop-color="#3a1f88"/></linearGradient></defs>' +
    '<ellipse cx="75" cy="132" rx="44" ry="9" fill="#a874ff" opacity=".25"/><path d="M75 8L112 52L75 138L38 52Z" fill="url(#mPrCr)" stroke="#0b0a1c" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M75 8L88 52L75 138M75 8L62 52L75 138M38 52H112" stroke="#f6f0ff" stroke-width="1.6" opacity=".7" fill="none"/><path d="M50 40l10-14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
  const brokenCrystal = '<path d="M60 8L92 46L66 60L74 112L60 116L28 46Z" fill="#5a3fa0" stroke="#0b0a1c" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M60 8L46 50L66 60" fill="#8a64e0" stroke="#0b0a1c" stroke-width="3" stroke-linejoin="round"/><path d="M96 70l14 6-12 8zM20 84l-8 10 14 2z" fill="#5a3fa0" stroke="#0b0a1c" stroke-width="2.5"/>' +
    '<path d="M46 50l-8 26M66 60l-4 30" stroke="#0b0a1c" stroke-width="3"/><ellipse cx="60" cy="116" rx="34" ry="4" fill="#a874ff" opacity=".2"/>';

  // ---------- Farbe je Verbesserung (Karte „Wähle eine Verbesserung“; kein Rot/Orange, Gefahr) ----------
  const upgradeColors = { damage: '#f4efe0', attackSpeed: '#d4f27a', maxHp: '#9ff0c0', crit: '#d9c2ff', moveSpeed: '#7fe9e0', critDamage: '#ff9ad8',
    armor: '#aab4c4', cooldown: '#8a9bff', manaRegen: '#3f8cff', lifesteal: '#9a6bff' }; // Paare getrennt (art-director 25.12.2026)

  // ---------- Menü-Hauptfarbe je Klasse (Klassenwahl, Meisterschaft): passend zur Figur, keine zwei gleich (art-direction 11.3) ----------
  // Nur Menüs – Zauber- und Figurenfarben bleiben in js/data/classes.js.
  const classColors = { mage: '#22a7a3', warrior: '#8d9bab', ranger: '#5faa5a', necromancer: '#8f6bff', beastmaster: '#b8946a', foxspirit: '#f1eee8', paladin: '#8fc8ff' }; // Werte art-director 25.12.2026

  G.menuArt = Object.freeze({ isle, journalTabs, badges, mark, prestigeCrystal, brokenCrystal, upgradeColors, classColors });
})();
