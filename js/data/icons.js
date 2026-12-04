// Gezeichnete Symbole (reine Daten): je Grundgegenstand aus items.js eines, dazu die Menü-Symbole.
// Zeichnen und Cache: js/ui/icons.js (G.icons). Neue Grundgegenstände in items.js brauchen hier einen Eintrag
// (tests/title.test.html prüft das).
// Raster 64 × 64. Ebene: [Pfad, Farbe, Strichbreite?]. Ohne Strichbreite wird gefüllt, mit Strichbreite gezogen.
// Farben: Namen aus palette; 'accent' = Farbe des Aufrufers (z. B. Seltenheit). Namen mit "!" ohne Umriss und Schattierung.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const palette = {
    ink: '#150d14', steel: '#b9c6d2', gold: '#e8b23e', wood: '#8a5a30', leather: '#a8713c', tan: '#d9a066',
    petrol: '#127477', sand: '#b3a892', leaf: '#5d9a4c', ember: '#d24a30', ice: '#9fdcf5', amethyst: '#8f63dc', cosmos: '#43257a', stone: '#7d6d70', bone: '#efe4c8', paper: '#f4e6c6', shadow: '#5b35a8', iron: '#6f7d8c',
    dark: '#2a1c26', light: 'rgba(255, 250, 235, 0.75)', shade: 'rgba(24, 10, 30, 0.35)', line: 'rgba(60, 35, 30, 0.75)',
  };

  const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  function gear(x, y, r, teeth) {
    let d = '';
    for (let i = 0; i < teeth * 4; i++) {
      const a = ((i - 0.5) / (teeth * 4)) * Math.PI * 2;
      const q = i % 4 < 2 ? r : r * 0.74;
      d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
    }
    return d + 'Z';
  }
  function star(x, y, r, inner, points) {
    let d = '';
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const q = i % 2 ? r * inner : r;
      d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
    }
    return d + 'Z';
  }

  // Sockel der Boss-Trophäen
  const plinth = [['M14 50L50 50L54 61L10 61Z', 'stone'], ['M17 44L47 44L47 51L17 51Z', 'gold']];

  const icons = {
    // Waffen: Krieger
    sword: [['M50 7L57 7L57 14L28 43L21 36Z', 'steel'], ['M57 8L57 14L28 43L25 40Z', 'shade!'], ['M22 42L11 53', 'wood', 6], ['M15 31L33 49', 'gold', 6], [disc(9, 55, 4.5), 'accent']],
    greatsword: [['M46 4L60 4L60 18L32 47L17 32Z', 'steel'], ['M60 5L60 18L32 47L25 40Z', 'shade!'], ['M48 14L28 34', 'light!', 2], ['M22 42L10 54', 'wood', 6], ['M10 28L36 54', 'gold', 7], [disc(8, 56, 5), 'accent']],
    axe: [['M13 57L45 13', 'wood', 6], ['M32 18C40 4 56 6 61 26C53 23 49 28 47 36L31 25Z', 'steel'], ['M44 8C54 10 59 16 60 25', 'light!', 2], ['M32 30L38 22', 'gold', 8], [disc(44, 22, 3.5), 'accent']],
    mace: [['M11 55L36 30', 'wood', 6], [star(42, 22, 20, 0.62, 8), 'gold'], [disc(42, 22, 12), 'iron'], [disc(42, 22, 4.5), 'accent'], ['M13 45L21 53', 'gold', 4]],
    // Waldläufer
    bow: [['M11 14L51 54', 'paper', 1.6], ['M11 14C42 6 58 22 51 54', 'wood', 6], ['M41 18L47 24', 'accent', 7], ['M16 49L50 15', 'tan', 3], ['M58 7L55 20L45 10Z', 'steel'], ['M8 57L11 45L20 54Z', 'paper']],
    longbow: [['M20 4L20 60', 'paper', 1.6], ['M20 4C50 16 50 48 20 60', 'wood', 6], ['M42.5 25L42.5 39', 'accent', 8], ['M8 32L50 32', 'tan', 3], ['M62 32L49 25L49 39Z', 'steel'], ['M4 25L14 32L4 39Z', 'paper']],
    crossbow: [['M32 16L32 58', 'wood', 9], ['M7 28L32 40L57 28', 'paper', 1.8], ['M7 28C16 10 48 10 57 28', 'iron', 6], ['M32 10L32 40', 'tan', 3], ['M32 2L38 13L26 13Z', 'steel'], [disc(32, 46, 3.5), 'accent']],
    // Magier
    staff: [['M12 59L40 22', 'wood', 6], ['M34 25C27 12 35 5 43 4M42 31C56 32 61 24 60 15', 'gold', 4], [disc(47, 16, 9.5), 'accent'], [disc(44, 13, 2.6), 'light!']],
    wand: [['M10 55L38 27', 'wood', 6], ['M34 31L41 24', 'gold', 8], [star(48, 17, 15, 0.38, 4), 'accent'], [disc(46, 15, 2.2), 'light!'], [star(20, 20, 6, 0.35, 4), 'paper']],
    orb: [['M19 47L45 47L53 60L11 60Z', 'gold'], [disc(32, 28, 22), 'accent'], ['M18 32C24 46 44 42 46 28', 'light!', 2.5], ['M19 23C21 16 25 13 30 12', 'light!', 4], [disc(37, 26, 2), 'light!']],
    tome: [['M11 12Q11 7 16 7L52 7L52 57L16 57Q11 57 11 52Z', 'petrol'], ['M15 48L52 48L52 54L15 54Z', 'paper'], ['M19 8L19 47', 'gold', 3], [disc(36, 27, 10), 'gold'], [star(36, 27, 8.5, 0.4, 4), 'accent']],
    // Nekromant
    shadowBlade: [['M18 43C18 20 36 6 60 5C48 16 48 34 29 51Z', 'shadow'], ['M22 42C24 24 38 12 54 8', 'accent', 2], ['M22 47L11 58', 'dark', 6], ['M13 38L32 55', 'iron', 5]],
    boneStaff: [['M11 59L37 29', 'bone', 6], ['M18 47L26 53', 'bone', 6], ['M45 4C56 4 61 11 61 18C61 23 58 26 54 27L53 34L38 34L37 27C33 25 30 22 30 17C30 10 36 4 45 4Z', 'bone'], [disc(40, 18, 3.8), 'ink!'], [disc(51, 18, 3.8), 'ink!'], [disc(40, 18, 1.7), 'accent!'], [disc(51, 18, 1.7), 'accent!'], ['M43 28L43 33M48 28L48 33', 'line!', 1.4]],
    skull: [['M32 5C49 5 58 16 58 28C58 36 54 41 48 43L47 57L17 57L16 43C10 41 6 36 6 28C6 16 15 5 32 5Z', 'bone'], [disc(21, 29, 7.5), 'ink!'], [disc(43, 29, 7.5), 'ink!'], [disc(21, 29, 3.2), 'accent!'], [disc(43, 29, 3.2), 'accent!'], ['M32 35L36 43L28 43Z', 'ink!'], ['M24 47L24 57M32 47L32 57M40 47L40 57', 'line!', 2], ['M16 17C20 11 26 9 31 9', 'light!', 2.5]],
    // Bestienzähmer
    whip: [['M22 43C42 34 10 17 29 10C50 3 62 22 51 34C43 43 29 35 36 26C40 21 46 24 44 29', 'tan', 4], ['M8 58L23 42', 'leather', 8], ['M19 41L25 47', 'gold', 4], [disc(8, 58, 4), 'accent']],
    spear: [['M7 59L42 22', 'wood', 5], ['M60 4L54 28L43 21L36 10Z', 'steel'], ['M60 4L54 28L43 21Z', 'shade!'], ['M36 22L43 29', 'gold', 5], ['M36 28L38 44L31 38L24 42L32 29Z', 'accent']],
    horn: [['M6 15C8 42 30 60 60 48L54 29C38 34 24 28 16 10Z', 'bone'], ['M11 17C16 34 34 44 52 40', 'light!', 2], ['M24 25L14 37', 'gold', 4], ['M42 33L44 51', 'gold', 4], ['M54 29C60 30 64 46 60 48C55 49 49 31 54 29Z', 'dark'], [disc(30, 39, 3.5), 'accent']],
    // Helme
    helm: [['M20 32L44 32L44 58L20 58Z', 'dark'], ['M10 38C8 16 20 8 32 8C44 8 56 16 54 38L54 52L39 60L39 38L25 38L25 60L10 52Z', 'steel'], ['M15 30L49 30', 'dark', 4], ['M32 4L37 11L36 38L28 38L27 11Z', 'gold'], [disc(32, 17, 3.4), 'accent']],
    hood: [['M33 3C50 9 57 28 55 59L9 59C7 28 16 9 33 3Z', 'sand'], ['M32 18C44 22 47 38 42 52L22 52C17 38 20 22 32 18Z', 'dark'], ['M22 52C17 38 20 22 32 18C44 22 47 38 42 52', 'gold', 2.5], ['M15 52C13 34 17 20 27 12', 'light!', 2], ['M20 54L44 54', 'gold', 3], [disc(32, 54, 5), 'accent']],
    circlet: [['M9 44L5 18L20 30L32 8L44 30L59 18L55 44Z', 'gold'], ['M8 43L56 43L54 55L10 55Z', 'gold'], [disc(32, 49, 4.5), 'accent'], [disc(18, 49, 2.6), 'paper'], [disc(46, 49, 2.6), 'paper'], [disc(32, 8, 3.4), 'accent'], [disc(5, 18, 2.8), 'accent'], [disc(59, 18, 2.8), 'accent']],
    // Rüstungen
    plate: [['M15 7L25 11Q32 19 39 11L49 7L60 18L51 30L50 51Q32 64 14 51L13 30L4 18Z', 'steel'], ['M32 17L32 57', 'shade!', 2.5], ['M15 42Q32 52 49 42', 'gold', 3], ['M16 28Q24 36 31 29M48 28Q40 36 33 29', 'shade!', 2.5], [disc(32, 24, 4.5), 'accent']],
    robe: [['M20 5L32 14L44 5L61 28L51 35L46 28L53 60L11 60L18 28L13 35L3 28Z', 'sand'], ['M13.5 55.5L50.5 55.5M6 25L16 32M58 25L48 32', 'gold', 3], ['M25 10L32 20L39 10', 'gold', 3], ['M32 20L32 59', 'gold', 2.5], ['M18 38L46 38', 'gold', 5], [disc(32, 38, 4.5), 'accent']],
    leather: [['M17 7L25 7L32 18L39 7L47 7L56 23L49 28L51 57L13 57L15 28L8 23Z', 'leather'], ['M32 18L32 44', 'shade!', 2], ['M27 24L37 29M37 24L27 29M27 33L37 38M37 33L27 38', 'paper', 1.8], ['M14 47L50 47', 'wood', 6], ['M27 43L37 43L37 51L27 51Z', 'accent']],
    // Schuhe
    boots: [['M19 6L42 6L42 34C45 42 59 42 61 53L61 57L17 57Z', 'leather'], ['M17 54L61 54L61 60L17 60Z', 'dark'], ['M16 6L45 6L45 16L16 16Z', 'tan'], ['M25 27L36 27M25 35L37 35', 'gold', 3], [disc(30, 11, 3.2), 'accent']],
    sandals: [['M24 3C42 0 51 14 48 32C46 46 47 61 33 61C19 61 22 46 18 32C14 18 14 5 24 3Z', 'wood'], ['M26 9C39 7 45 17 42 32C41 44 42 55 33 55C25 55 27 44 24 32C20 20 19 10 26 9Z', 'tan'], ['M16 27L30 15L49 25', 'leather', 6], ['M20 45C28 38 39 38 46 44', 'leather', 6], [disc(30, 15, 4), 'accent']],
    // Amulette
    amulet: [['M11 5C11 26 22 34 32 36C42 34 53 26 53 5', 'gold', 3.5], ['M32 30L47 44L32 62L17 44Z', 'gold'], ['M32 36L42 45L32 56L22 45Z', 'accent'], ['M27 44L32 39', 'light!', 2]],
    talisman: [['M18 3C20 14 28 17 32 18C36 17 44 14 46 3', 'leather', 3.5], [disc(32, 39, 21), 'gold'], [disc(32, 39, 14.5), 'accent'], [disc(32, 39, 7.5), 'paper'], [disc(32, 39, 3.6), 'ink!'], ['M16 35C18 28 23 24 28 22', 'light!', 2]],
    // Ringe
    ring: [[disc(32, 41, 16.5), 'gold', 7], ['M21 5L43 5L51 15L32 32L13 15Z', 'accent'], ['M13 15L51 15M25 15L32 31L39 15L32 6Z', 'light!', 1.4]],
    signet: [[disc(32, 42, 15.5), 'gold', 8], ['M15 6L49 6L49 22L32 35L15 22Z', 'gold'], ['M21 11L43 11L43 20L32 28L21 20Z', 'dark'], [star(32, 18, 8, 0.4, 4), 'accent']],
    // Trophäen der Endbosse (Titelbildschirm): „trophy-“ + Boss-ID aus worlds.js
    'trophy-forestSpirit': [...plinth, ['M22 18C14 16 10 10 10 3M14 12L6 11M42 18C50 16 54 10 54 3M50 12L58 11', 'wood', 4], ['M32 8C46 12 50 24 44 35L32 46L20 35C14 24 18 12 32 8Z', 'leaf'], ['M32 13L32 40', 'shade!', 2], [disc(25.5, 26, 3.2), 'paper'], [disc(38.5, 26, 3.2), 'paper']],
    'trophy-demonDragon': [...plinth, ['M20 17C12 14 8 8 9 1C14 7 20 8 26 11ZM44 17C52 14 56 8 55 1C50 7 44 8 38 11Z', 'bone'], ['M32 9C42 9 49 16 47 25L40 45L24 45L17 25C15 16 22 9 32 9Z', 'ember'], ['M21 22L29 26L22 28ZM43 22L35 26L42 28Z', 'gold'], [disc(28.5, 39, 1.6), 'ink!'], [disc(35.5, 39, 1.6), 'ink!']],
    'trophy-frostGiant': [...plinth, ['M15 22L20 6L27 14L32 2L37 14L44 6L49 22Z', 'ice'], ['M16 20L48 20L46 38L38 46L26 46L18 38Z', 'steel'], ['M21 26L29 28M43 26L35 28', 'ink!', 3], ['M22 36L26 46L32 40L38 46L42 36Z', 'paper']],
    'trophy-boneKing': [...plinth, ['M32 13C44 13 49 20 49 28C49 34 46 37 42 38L41 46L23 46L22 38C18 37 15 34 15 28C15 20 20 13 32 13Z', 'bone'], [disc(25, 28, 4.6), 'ink!'], [disc(39, 28, 4.6), 'ink!'], ['M32 32L34.5 37L29.5 37Z', 'ink!'], ['M28 41L28 46M32 41L32 46M36 41L36 46', 'line!', 1.6], ['M17 17L15 3L24 9L32 1L40 9L49 3L47 17Z', 'gold']],
    'trophy-crystalWarden': [...plinth, ['M20 45L12 26L18 15L26 24L28 45Z', 'petrol'], ['M44 45L52 28L47 18L38 26L36 45Z', 'ice'], ['M24 45L22 18L32 2L42 18L40 45Z', 'amethyst'], ['M32 6L32 43M22.5 18L32 23L41.5 18', 'light!', 1.6]],
    'trophy-aeryx': [...plinth, ['M21 19L11 5L25 13ZM28 13L27 1L35 12ZM36 13L45 3L42 16Z', 'ice'], ['M18 24C18 14 26 9 34 10C44 11 48 18 48 26L44 34L40 46L24 46L20 34Z', 'steel'], ['M45 21L59 27L46 34Z', 'gold'], [disc(37, 22, 3.6), 'paper'], [disc(37.6, 22, 1.7), 'ink!'], ['M28 25L23 34L30 34L25 44', 'gold', 2.6]],
    'trophy-mimoGuardian': [...plinth, [disc(32, 24, 17), 'cosmos'], [star(32, 24, 15, 0.4, 5), 'gold'], [disc(32, 25, 3.4), 'paper'], ['M9 33C16 43 48 35 56 16', 'gold', 3]],
    // Menü (Titelbildschirm)
    menuSaves: [['M7 29C7 14 14 9 21 9L43 9C50 9 57 14 57 29Z', 'wood'], ['M7 28L57 28L57 55L7 55Z', 'wood'], ['M17 10L17 54M47 10L47 54M7 29L57 29', 'gold', 4], ['M25 23L39 23L39 38L32 42L25 38Z', 'gold'], [disc(32, 31, 3), 'ink!']],
    menuNotes: [['M15 8L50 8L50 48L15 48Z', 'paper'], ['M10 5L54 5L54 13L10 13Z', 'tan'], ['M10 47L54 47L54 57L10 57Z', 'tan'], ['M22 21L43 21M22 29L43 29M22 37L36 37', 'line!', 3], [disc(44, 46, 6.5), 'accent']],
    menuSettings: [[gear(32, 32, 28, 8), 'steel'], [disc(32, 32, 12), 'gold'], [disc(32, 32, 6), 'ink!']],
    menuCredits: [[star(32, 33, 29, 0.46, 5), 'gold'], [disc(32, 34, 6), 'accent'], ['M32 10L27 25L14 26', 'light!', 2]],
  };

  G.iconData = Object.freeze({ palette: Object.freeze(palette), icons: Object.freeze(icons), defaultAccent: '#7fe3ff' });
})();
