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
    cloth: '#9a9cc4', slate: '#5f6f82', // Robe kühl (≠ Lederwams), Schleichschuhe schiefergrau (≠ Stiefel)
    snow: '#f5f2ee', crimson: '#b3142c', rose: '#ee8fa6', // Geistfüchsin (Stilblatt 11.3: Karmesin nur als kleiner Akzent)
    mint: '#7fe9e0', pearl: '#effffc', teal: '#1fb5b0', // MIMO türkis-weiß (0.7 M2, Beschluss 23.12.2026)
    lilac: '#dcb6ff', goldDeep: '#b9832a', grip: '#5a3a26', // Hämmer (0.8 W3): Wechselpfeile, Goldener Hammer (Schräge), dunkler Griff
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

  // Halb geöffneter Fächer um den Drehpunkt (px, py): Blatt zwischen Innen- und Außenradius, Winkel in Grad
  const pt = (px, py, r, deg) => `${(px + Math.cos((deg * Math.PI) / 180) * r).toFixed(1)} ${(py + Math.sin((deg * Math.PI) / 180) * r).toFixed(1)}`;
  function fanLeaf(px, py, r, inner, a0, a1) {
    return `M${pt(px, py, inner, a0)}L${pt(px, py, r, a0)}A${r} ${r} 0 0 1 ${pt(px, py, r, a1)}L${pt(px, py, inner, a1)}A${inner} ${inner} 0 0 0 ${pt(px, py, inner, a0)}Z`;
  }
  function fanRibs(px, py, r, a0, a1, n) {
    let d = '';
    for (let i = 0; i <= n; i++) d += `M${px} ${py}L${pt(px, py, r, a0 + ((a1 - a0) * i) / n)}`;
    return d;
  }
  function fanFolds(px, py, r, inner, a0, a1, n) {
    let d = '';
    for (let i = 0; i < n; i += 2) d += fanLeaf(px, py, r, inner, a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n);
    return d;
  }

  // Hämmer (0.8 W3): aufrecht gezeichnet (Kopf oben), dann um 38° nach rechts gedreht und so eingepasst, dass die Form das Raster
  // 4 … 60 füllt (Kopf oben rechts wie in der Vorlage). Ebenen: [Punkte, Farbe, Strich?, offen?]; Bögen als Punktfolgen.
  function hammerIcon(layers) {
    const A = (38 * Math.PI) / 180, c = Math.cos(A), si = Math.sin(A);
    const rot = (q) => [q[0] * c - q[1] * si, q[0] * si + q[1] * c];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const l of layers) for (const q of l[0]) { const r = rot(q); x0 = Math.min(x0, r[0]); x1 = Math.max(x1, r[0]); y0 = Math.min(y0, r[1]); y1 = Math.max(y1, r[1]); }
    const k = 56 / Math.max(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    return layers.map((l) => {
      let d = '';
      l[0].forEach((q, i) => { const r = rot(q); d += `${i ? 'L' : 'M'}${(32 + (r[0] - mx) * k).toFixed(1)} ${(32 + (r[1] - my) * k).toFixed(1)}`; });
      if (!l[3]) d += 'Z';
      const out = [d, l[1]];
      if (l[2]) out.push(l[2] * k);
      return out;
    });
  }
  const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const D = (cx, cy, w, h) => [[cx, cy - h], [cx + w, cy], [cx, cy + h], [cx - w, cy]];
  function arcPts(cx, cy, r, a0, a1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return out;
  }
  // Wechselpfeile: zwei Bögen und zwei Spitzen (Dreiecke) – auch klein lesbar
  function swapLayers(cx, cy, r, w) {
    const a = arcPts(cx, cy, r, 200, 320, 6), b = arcPts(cx, cy, r, 20, 140, 6);
    const tip = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; return [[p[0] + ux * w * 1.4, p[1] + uy * w * 1.4], [p[0] - uy * w * 1.3, p[1] + ux * w * 1.3], [p[0] + uy * w * 1.3, p[1] - ux * w * 1.3]]; };
    return [[a, 'lilac!', w, true], [b, 'lilac!', w, true], [tip(a[a.length - 1], a[a.length - 2]), 'lilac!'], [tip(b[b.length - 1], b[b.length - 2]), 'lilac!']];
  }

  // Sockel der Boss-Trophäen
  const plinth = [['M14 50L50 50L54 61L10 61Z', 'stone'], ['M17 44L47 44L47 51L17 51Z', 'gold']];

  const icons = {
    // Waffen: Krieger
    sword: [['M50 7L57 7L57 14L28 43L21 36Z', 'steel'], ['M57 8L57 14L28 43L25 40Z', 'shade!'], ['M22 42L11 53', 'wood', 6], ['M15 31L33 49', 'gold', 6], [disc(9, 55, 4.5), 'accent']],
    // Zweihänder: breite, lange Klinge mit Hohlkehle, breite Parierstange mit Endkugeln, langer umwickelter Griff (≠ sword)
    greatsword: [['M17.6 33.6L44.6 6.6L61 3L57.4 19.4L30.4 46.4Z', 'steel'], ['M24 40L30.4 46.4L57.4 19.4L61 3Z', 'shade!'], ['M27 37L53 11', 'line!', 1.4], ['M25 34L47 12', 'light!', 2.2], ['M23 41L10 54', 'wood', 6], ['M17.2 43.2L20.8 46.8M13.7 46.7L17.3 50.3', 'line!', 1.6], ['M12 28L36 52', 'gold', 7], [disc(11, 27, 3.6), 'gold'], [disc(37, 53, 3.6), 'gold'], [disc(8, 56, 4.6), 'accent']],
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
    // Geistfüchsin (rund, fließend, Weiß mit Fuchsfeuer-Akzent; kein Diagonal-Stab mit Kugel wie beim Magier)
    spiritFan: [[fanLeaf(15, 52, 46, 13, -96, -4), 'snow'], [fanFolds(15, 52, 46, 13, -96, -4, 7), 'shade!'], [fanRibs(15, 52, 45, -96, -4, 7), 'gold!', 1.4], ['M15 52L8 59', 'dark', 6], ['M11 55.5L13.5 58', 'crimson', 5], [disc(15, 52, 3.4), 'gold'], [disc(46, 21, 4.2), 'accent'], ['M22 16C30 12 40 13 48 18', 'light!', 2]],
    bellStaff: [['M9 60L38 26', 'tan', 5.5], ['M35 29L32 37M37 30L38 38', 'crimson', 1.8], [disc(46, 16, 9.5), 'gold', 4], [disc(46, 16, 3.6), 'accent'], ['M53 23L55 29', 'gold', 2], ['M55 28C49 28 47 33 47 37L45 41L63 41L61 37C61 33 59 28 55 28Z', 'gold'], [disc(54, 43, 2.6), 'accent!'], ['M50 34C50 31 52 30 54 30', 'light!', 1.6]],
    foxMask: [['M10 3L25 17L39 17L54 3L56 26C56 40 46 52 32 61C18 52 8 40 8 26Z', 'snow'], ['M14 10L22 18L14 22ZM50 10L42 18L50 22Z', 'rose'], ['M16 31L28 34L26 38L17 35ZM48 31L36 34L38 38L47 35Z', 'ink!'], ['M19 33.6L26 35.4M45 33.6L38 35.4', 'accent!', 1.6], ['M13 42L21 44M14 47L21 48M51 42L43 44M50 47L43 48', 'crimson!', 2.2], ['M32 20L35.5 25L32 30L28.5 25Z', 'gold'], [disc(32, 56, 2.6), 'ink!'], ['M13 27C13 19 16 14 20 13', 'light!', 2.2]],
    // Paladin (Sonnenhammer mit Sonnenscheibe, Lichtflegel mit 3 Kettenringen, Flügellanze)
    sunhammer: [['M11 55L36 30', 'wood', 6], ['M30 8L56 34L46 44L20 18Z', 'steel'], ['M22 20L32 10M44 42L54 32', 'gold', 4], [star(38, 26, 12, 0.55, 8), 'gold'], [disc(38, 26, 4.5), 'accent'], [disc(10, 56, 4.5), 'gold']],
    lightflail: [['M9 57L23 43', 'leather', 7], ['M20 40L27 47', 'gold', 4], [disc(27, 38, 3.4), 'steel', 2.5], [disc(31, 33, 3.4), 'steel', 2.5], [disc(35, 28, 3.4), 'steel', 2.5], [star(45, 18, 16, 0.72, 6), 'steel'], [disc(45, 18, 10), 'gold'], [disc(45, 18, 4), 'accent'], ['M39 15Q41 11 45 11', 'light!', 2]],
    winglance: [['M8 58L45 21', 'wood', 4.5], ['M40 24C30 22 26 14 27 7C31 14 37 18 44 19Z', 'snow'], ['M40 24C42 34 50 38 57 37C50 33 46 27 45 20Z', 'snow'], ['M61 3L52 25L39 12Z', 'steel'], ['M61 3L52 25L47 18Z', 'shade!'], ['M39 21L44 26', 'gold', 5], [disc(42, 23, 3), 'accent'], [disc(9, 57, 3.6), 'gold']],
    // Helme
    helm: [['M20 32L44 32L44 58L20 58Z', 'dark'], ['M10 38C8 16 20 8 32 8C44 8 56 16 54 38L54 52L39 60L39 38L25 38L25 60L10 52Z', 'steel'], ['M15 30L49 30', 'dark', 4], ['M32 4L37 11L36 38L28 38L27 11Z', 'gold'], [disc(32, 17, 3.4), 'accent']],
    // Kapuze von vorn: dunkle Gesichtsöffnung, Stoff fällt seitlich weich auf die Schultern
    hood: [['M32 3C46 6 54 20 54 34C54 42 57 50 61 58C52 61 44 58 32 60C20 58 12 61 3 58C7 50 10 42 10 34C10 20 18 6 32 3Z', 'leaf'], ['M32 15C42 17 46 28 44 40C42 47 37 50 32 50C27 50 22 47 20 40C18 28 22 17 32 15Z', 'dark'], ['M22 27C25 20 39 20 42 27C38 24 26 24 22 27Z', 'ink!'], ['M20 40C18 28 22 17 32 15C42 17 46 28 44 40', 'gold', 2.2], ['M14 40C13 48 10 54 7 57M50 40C51 48 54 54 57 57M25 52C27 56 30 58 32 58M39 52C37 56 34 58 32 58', 'shade!', 1.8], ['M15 32C15 20 20 11 28 8', 'light!', 2], [disc(32, 53, 4), 'accent']],
    circlet: [['M9 44L5 18L20 30L32 8L44 30L59 18L55 44Z', 'gold'], ['M8 43L56 43L54 55L10 55Z', 'gold'], [disc(32, 49, 4.5), 'accent'], [disc(18, 49, 2.6), 'paper'], [disc(46, 49, 2.6), 'paper'], [disc(32, 8, 3.4), 'accent'], [disc(5, 18, 2.8), 'accent'], [disc(59, 18, 2.8), 'accent']],
    // Rüstungen
    plate: [['M15 7L25 11Q32 19 39 11L49 7L60 18L51 30L50 51Q32 64 14 51L13 30L4 18Z', 'steel'], ['M32 17L32 57', 'shade!', 2.5], ['M15 42Q32 52 49 42', 'gold', 3], ['M16 28Q24 36 31 29M48 28Q40 36 33 29', 'shade!', 2.5], [disc(32, 24, 4.5), 'accent']],
    robe: [['M20 5L32 14L44 5L61 28L51 35L46 28L53 60L11 60L18 28L13 35L3 28Z', 'cloth'], ['M13.5 55.5L50.5 55.5M6 25L16 32M58 25L48 32', 'gold', 3], ['M25 10L32 20L39 10', 'gold', 3], ['M32 20L32 59', 'gold', 2.5], ['M18 38L46 38', 'gold', 5], [disc(32, 38, 4.5), 'accent']],
    leather: [['M17 7L25 7L32 18L39 7L47 7L56 23L49 28L51 57L13 57L15 28L8 23Z', 'leather'], ['M32 18L32 44', 'shade!', 2], ['M27 24L37 29M37 24L27 29M27 33L37 38M37 33L27 38', 'paper', 1.8], ['M14 47L50 47', 'wood', 6], ['M27 43L37 43L37 51L27 51Z', 'accent']],
    // Schuhe
    boots: [['M19 6L42 6L42 34C45 42 59 42 61 53L61 57L17 57Z', 'leather'], ['M17 54L61 54L61 60L17 60Z', 'dark'], ['M16 6L45 6L45 16L16 16Z', 'tan'], ['M25 27L36 27M25 35L37 35', 'gold', 3], [disc(30, 11, 3.2), 'accent']],
    // Schleichschuhe (interne ID sandals): weicher, niedriger Lederschuh mit Wickelband, Seitenansicht – flacher als boots
    sandals: [['M13 13C20 8 30 9 33 16L34 26L13 30Z', 'tan'], ['M12 28C12 21 19 19 26 22L34 25C41 28 48 31 55 36C61 40 63 45 62 49L62 51L9 51C8 42 9 34 12 28Z', 'slate'], ['M8 50L63 50L63 54C44 57 22 57 8 54Z', 'dark'], ['M12 18L34 15M12 23L34 21', 'tan', 3.5], ['M26 32C36 33 46 37 54 43', 'line!', 1.4], ['M29 26L36 31M35 25L39 32', 'paper', 1.8], [disc(23, 25, 3.4), 'accent'], ['M15 33C15 27 19 24 24 25', 'light!', 2]],
    // Amulette
    amulet: [['M11 5C11 26 22 34 32 36C42 34 53 26 53 5', 'gold', 3.5], ['M32 30L47 44L32 62L17 44Z', 'gold'], ['M32 36L42 45L32 56L22 45Z', 'accent'], ['M27 44L32 39', 'light!', 2]],
    talisman: [['M18 3C20 14 28 17 32 18C36 17 44 14 46 3', 'leather', 3.5], [disc(32, 39, 21), 'gold'], [disc(32, 39, 14.5), 'accent'], [disc(32, 39, 7.5), 'paper'], [disc(32, 39, 3.6), 'ink!'], ['M16 35C18 28 23 24 28 22', 'light!', 2]],
    // Ringe
    ring: [[disc(32, 41, 16.5), 'gold', 7], ['M21 5L43 5L51 15L32 32L13 15Z', 'accent'], ['M13 15L51 15M25 15L32 31L39 15L32 6Z', 'light!', 1.4]],
    // Siegelring: flacher, breiter Siegelkopf (von oben) mit Wappen, Band als flache Ellipse – liest sich nicht als „8“
    signet: [['M10 45C10 35 54 35 54 45C54 56 10 56 10 45Z', 'gold', 6], ['M12 30L20 38L44 38L52 30L52 34L44 42L20 42L12 34Z', 'gold'], ['M12 30L20 38L44 38L52 30L52 34L44 42L20 42L12 34Z', 'shade!'], ['M12 21L20 11L44 11L52 21L52 30L44 38L20 38L12 30Z', 'gold'], ['M18 22L23 16L41 16L46 22L46 28L41 33L23 33L18 28Z', 'dark'], ['M32 17.5L39 20.5L38 27L32 31L26 27L25 20.5Z', 'accent'], ['M32 19L32 30', 'light!', 1.2], ['M15 21L21 13.5', 'light!', 1.8]],
    // Trophäen der Endbosse (Titelbildschirm): „trophy-“ + Boss-ID aus worlds.js
    'trophy-forestSpirit': [...plinth, ['M22 18C14 16 10 10 10 3M14 12L6 11M42 18C50 16 54 10 54 3M50 12L58 11', 'wood', 4], ['M32 8C46 12 50 24 44 35L32 46L20 35C14 24 18 12 32 8Z', 'leaf'], ['M32 13L32 40', 'shade!', 2], [disc(25.5, 26, 3.2), 'paper'], [disc(38.5, 26, 3.2), 'paper']],
    'trophy-demonDragon': [...plinth, ['M20 17C12 14 8 8 9 1C14 7 20 8 26 11ZM44 17C52 14 56 8 55 1C50 7 44 8 38 11Z', 'bone'], ['M32 9C42 9 49 16 47 25L40 45L24 45L17 25C15 16 22 9 32 9Z', 'ember'], ['M21 22L29 26L22 28ZM43 22L35 26L42 28Z', 'gold'], [disc(28.5, 39, 1.6), 'ink!'], [disc(35.5, 39, 1.6), 'ink!']],
    'trophy-frostGiant': [...plinth, ['M15 22L20 6L27 14L32 2L37 14L44 6L49 22Z', 'ice'], ['M16 20L48 20L46 38L38 46L26 46L18 38Z', 'steel'], ['M21 26L29 28M43 26L35 28', 'ink!', 3], ['M22 36L26 46L32 40L38 46L42 36Z', 'paper']],
    'trophy-boneKing': [...plinth, ['M32 13C44 13 49 20 49 28C49 34 46 37 42 38L41 46L23 46L22 38C18 37 15 34 15 28C15 20 20 13 32 13Z', 'bone'], [disc(25, 28, 4.6), 'ink!'], [disc(39, 28, 4.6), 'ink!'], ['M32 32L34.5 37L29.5 37Z', 'ink!'], ['M28 41L28 46M32 41L32 46M36 41L36 46', 'line!', 1.6], ['M17 17L15 3L24 9L32 1L40 9L49 3L47 17Z', 'gold']],
    'trophy-crystalWarden': [...plinth, ['M20 45L12 26L18 15L26 24L28 45Z', 'petrol'], ['M44 45L52 28L47 18L38 26L36 45Z', 'ice'], ['M24 45L22 18L32 2L42 18L40 45Z', 'amethyst'], ['M32 6L32 43M22.5 18L32 23L41.5 18', 'light!', 1.6]],
    'trophy-aeryx': [...plinth, ['M21 19L11 5L25 13ZM28 13L27 1L35 12ZM36 13L45 3L42 16Z', 'ice'], ['M18 24C18 14 26 9 34 10C44 11 48 18 48 26L44 34L40 46L24 46L20 34Z', 'steel'], ['M45 21L59 27L46 34Z', 'gold'], [disc(37, 22, 3.6), 'paper'], [disc(37.6, 22, 1.7), 'ink!'], ['M28 25L23 34L30 34L25 44', 'gold', 2.6]],
    'trophy-mimoGuardian': [...plinth, [disc(32, 24, 17), 'cosmos'], [star(32, 24, 15, 0.4, 5), 'gold'], [disc(32, 25, 3.4), 'paper'], ['M9 33C16 43 48 35 56 16', 'gold', 3]],
    // Crafting-Materialien (0.7 M2): Rohstoff = einfache Form, seltenes Gegenstück = veredelte Form; Seltenheit nur als kleines accent-Detail
    'mat-iron': [['M9 44L15 26L30 15L47 20L56 36L50 50L28 55Z', 'iron'], ['M15 26L30 15L34 30L22 39Z', 'steel'], ['M36 32L47 20L56 36L44 43Z', 'slate'], ['M21 23L28 19', 'light!', 2.5], [disc(46, 48, 3.5), 'accent']],
    'mat-bone': [['M17 47L47 17', 'bone', 8], [disc(13, 43, 5.5), 'bone'], [disc(21, 52, 5.5), 'bone'], [disc(43, 12, 5.5), 'bone'], [disc(52, 21, 5.5), 'bone'], ['M22 42L40 24', 'light!', 2], [disc(47, 49, 3.5), 'accent']],
    'mat-arcane': [[disc(22, 40, 12), 'amethyst'], [disc(38, 38, 14), 'amethyst'], [disc(31, 28, 10), 'amethyst'], ['M12 50L52 50L50 54L14 54Z', 'shadow'], ['M24 24C27 21 31 21 33 22', 'light!', 2.5], [star(48, 14, 8, 0.38, 4), 'accent'], [star(14, 20, 5, 0.38, 4), 'paper']],
    'mat-bossSoul': [['M34 4C46 18 52 30 50 42C48 54 40 59 32 59C23 59 15 53 15 42C15 34 20 28 24 22C26 28 30 30 31 29C30 20 31 12 34 4Z', 'ice'], ['M33 24C40 32 43 38 41 45C39 51 35 53 32 53C27 53 24 49 24 44C24 39 28 36 33 24Z', 'paper'], ['M23 38C23 33 26 30 28 28', 'light!', 2.5], [disc(46, 48, 3.5), 'accent']],
    'mat-wood': [['M6 22L42 22L42 46L6 46Z', 'wood'], [disc(44, 34, 13), 'tan'], [disc(44, 34, 7), 'leather'], [disc(44, 34, 2.4), 'wood'], ['M11 28L36 28M11 35L36 35M11 41L36 41', 'line!', 1.8], ['M11 25L36 25', 'light!', 2], [disc(14, 40, 3.2), 'accent']],
    'mat-firefly': [['M25 20L25 12L39 12L39 20Z', 'wood'], ['M24 20L40 20L50 44C53 53 48 59 41 59L23 59C16 59 11 53 14 44Z', 'ice'], [disc(26, 42, 3.6), 'gold'], [disc(38, 36, 3), 'gold'], [disc(34, 49, 3.6), 'gold'], [disc(24, 52, 2.4), 'paper'], ['M22 28L19 42', 'light!', 2.5], [star(48, 16, 6, 0.4, 4), 'accent']],
    'mat-obsidian': [['M32 4L51 24L44 57L22 59L12 29Z', 'dark'], ['M32 4L51 24L32 35Z', 'shadow'], ['M12 29L32 35L22 59Z', 'ink'], ['M20 26L31 10', 'light!', 2.5], [disc(46, 50, 3.5), 'accent']],
    'mat-demonHorn': [['M20 58C10 42 16 20 46 6C39 21 40 34 48 46C40 41 34 45 36 58Z', 'ember'], ['M16 50L38 50L36 58L20 58Z', 'dark'], ['M44 8C40 18 40 24 41 30', 'dark', 3], ['M21 44C19 34 23 26 30 20', 'light!', 2.5], [disc(46, 52, 3.5), 'accent']],
    'mat-frost': [['M32 3L43 30L32 61L21 30Z', 'ice'], ['M12 20L22 34L19 54L9 40Z', 'ice'], ['M52 20L55 40L45 54L42 34Z', 'ice'], ['M32 3L32 61M21 30L43 30', 'line!', 1.4], ['M28 14L25 26', 'light!', 2.5], [disc(50, 56, 3.5), 'accent']],
    'mat-eternalIce': [['M8 24L24 11L56 11L40 24Z', 'snow'], ['M8 24L40 24L40 57L8 57Z', 'ice'], ['M40 24L56 11L56 43L40 57Z', 'steel'], ['M15 32L15 49', 'light!', 3], [star(25, 41, 7, 0.38, 4), 'paper'], [star(47, 33, 5.5, 0.38, 4), 'accent']],
    'mat-shadowEssence': [['M32 4C40 18 50 28 50 40C50 51 42 59 32 59C22 59 14 51 14 40C14 28 24 18 32 4Z', 'shadow'], ['M32 22C40 24 42 34 36 38C31 41 26 37 29 33C31 30 35 32 33 35', 'amethyst', 3], ['M22 38C22 32 25 28 28 25', 'light!', 2.5], [disc(46, 52, 3.5), 'accent']],
    'mat-soulShard': [['M38 3L53 30L37 60L22 36L28 20Z', 'cloth'], ['M38 3L53 30L40 34L33 18Z', 'paper'], ['M30 30L34 40L30 50', 'ink!', 2], ['M30 18L26 30', 'light!', 2.5], [disc(46, 52, 3.5), 'accent']],
    'mat-crystalShard': [['M20 58L14 34L22 16L31 34L29 58Z', 'petrol'], ['M30 58L28 28L40 4L50 30L45 58Z', 'petrol'], ['M44 58L47 40L56 34L56 58Z', 'petrol'], ['M40 4L36 22M22 16L21 28', 'light!', 2.5], ['M28 28L40 4L50 30Z', 'ice'], [disc(52, 52, 3.5), 'accent']],
    'mat-prismHeart': [['M32 59C10 43 6 29 8 21C10 10 23 8 32 19C41 8 54 10 56 21C58 29 54 43 32 59Z', 'amethyst'], ['M32 19L22 34L32 59M32 19L42 34L32 59M8 21L22 34M56 21L42 34', 'line!', 1.4], ['M13 20C14 15 19 14 23 16', 'light!', 3], [star(48, 12, 7, 0.38, 4), 'accent'], [star(14, 48, 4.5, 0.38, 4), 'paper']],
    'mat-thunderStone': [['M6 46L12 22L30 9L50 13L59 34L50 53L22 57Z', 'stone'], ['M12 22L30 9L33 26L18 34Z', 'slate'], ['M50 13L59 34L44 36L40 22Z', 'iron'], ['M37 14L22 35L32 35L26 53L43 28L33 28Z', 'gold'], ['M15 24L26 16', 'light!', 2.5], [disc(52, 51, 3.5), 'accent']], // kantig mit Facetten: klein klar anders als der runde Blitzherz
    'mat-lightningHeart': [[star(32, 32, 30, 0.66, 8), 'gold'], [disc(32, 32, 21), 'petrol'], [disc(32, 32, 14), 'ice'], ['M35 16L23 34L31 34L28 48L41 29L33 29Z', 'gold'], ['M18 24C21 18 25 15 30 14', 'light!', 3], [star(53, 10, 6, 0.38, 4), 'accent']], // Funkenkranz (8 Zacken) um den Kern
    'mat-stardust': [['M5 50C10 26 30 10 58 9L58 21C36 22 20 34 15 54Z', 'cosmos'], [star(22, 32, 8, 0.38, 4), 'paper'], [star(40, 18, 7, 0.38, 4), 'paper'], [star(12, 47, 5, 0.38, 4), 'paper'], [star(50, 40, 6, 0.38, 4), 'paper'], [disc(34, 46, 2.4), 'paper'], [disc(44, 54, 2), 'amethyst'], ['M10 40C14 28 24 18 38 13', 'light!', 2], [disc(54, 54, 3), 'accent']], // Sternenband: Bogen + lose Sterne (≠ Arkanstaub-Häufchen)
    'mat-cosmosFragment': [['M32 3L53 22L45 59L19 59L10 24Z', 'cosmos'], ['M32 3L53 22L32 33Z', 'amethyst'], ['M10 24L32 33L19 59Z', 'shadow'], [star(36, 40, 7, 0.38, 4), 'paper'], [star(22, 24, 4.5, 0.38, 4), 'paper'], ['M26 14L16 24', 'light!', 2.5], [disc(48, 52, 3.5), 'accent']],
    'mat-mimoCore': [[gear(32, 32, 28, 6), 'mint'], [disc(32, 32, 17), 'pearl'], [star(32, 32, 12, 0.4, 4), 'teal'], [disc(32, 32, 3.4), 'pearl'], ['M16 18C19 14 23 11 28 10', 'light!', 3], [disc(52, 52, 3.5), 'accent']],
    'mat-rainbowFeather': [['M13 58C9 32 28 9 55 5C56 31 42 53 17 59Z', 'pearl'], ['M23 46C28 32 38 20 50 12', 'gold', 3], ['M19 52C26 38 38 25 52 18', 'leaf', 3], ['M31 49C37 40 44 32 53 26', 'mint', 3], ['M12 59L50 9', 'teal', 2.4], ['M20 40C23 31 29 23 36 17', 'light!', 2.5], [disc(10, 55, 3.2), 'accent']],
    // Hämmer (0.8 W3, Vorlage haemmer-chatgpt.webp – nur Vorlage, nie im Spiel): Wandelhammer dunkler Steinkopf mit Violett-Kristall
    // und Wechselpfeilen; Feinhammer schmal mit Spitze, Türkis-Kristall, Griff dunkel petrol, ohne Leuchten; Goldener Hammer kräftig
    // golden (nicht cremeweiß) mit Schloss, ohne Goldrand/Legendär-Leuchten (tier epic). Zeichen groß genug für kleine Größen.
    'mat-hammerReroll': hammerIcon([
      [[[6, 9], [12, 3], [52, 3], [58, 9], [58, 26], [52, 32], [12, 32], [6, 26]], 'slate'],
      [[[12, 3], [52, 3], [58, 9], [6, 9]], 'iron'],
      [D(20, 17.5, 8, 11), 'amethyst'], [[[20, 6.5], [28, 17.5], [20, 17.5]], 'lilac'],
    ].concat(swapLayers(42, 17.5, 8, 3.6), [
      [R(25, 32, 39, 37), 'steel'], [R(28, 37, 36, 54), 'shadow'],
      [[[28, 41], [36, 38], [36, 41.5], [28, 44.5]], 'amethyst'], [[[28, 48], [36, 45], [36, 48.5], [28, 51.5]], 'amethyst'],
      [R(25, 54, 39, 60), 'steel'],
    ])),
    'mat-hammerFine': hammerIcon([
      [R(3, 9, 13, 27), 'steel'], [R(13, 13, 22, 23), 'steel'],
      [R(22, 7, 38, 29), 'steel'], [[[38, 10], [63, 18], [38, 26]], 'steel'], [[[38, 10], [63, 18], [38, 18]], 'pearl'],
      [D(30, 18, 6, 9), 'teal'], [[[30, 9], [36, 18], [30, 18]], 'mint'],
      [R(26.5, 29, 33.5, 33), 'steel'], [R(27.5, 33, 32.5, 56), 'petrol'],
      [[[27.5, 38], [32.5, 35.5], [32.5, 38.5], [27.5, 41]], 'teal'], [[[27.5, 45], [32.5, 42.5], [32.5, 45.5], [27.5, 48]], 'teal'],
      [R(26, 56, 34, 61), 'steel'],
    ]),
    // Schmiedestein (0.8 W4): kantiger Wetzstein-Quader schräg liegend (Oberseite Sandstein, Seiten stumpfer Stein ≠ graues
    // Eisenerz-Brocken, ≠ Hämmer), eisblaue Schmiederune auf der Oberseite, heller Schliff an der hinteren Kante
    'mat-forgeStone': [
      ['M6 38L20 46L20 57L6 49Z', 'iron'],
      ['M20 46L58 23L58 34L20 57Z', 'stone'],
      ['M6 38L44 15L58 23L20 46Z', 'sand'],
      ['M25 33L32 27L39 31L32 37Z', 'ice!', 2.6],
      ['M9 37L43 17', 'light!', 2.4],
    ],
    'mat-hammerGold': hammerIcon([
      [[[6, 6], [12, 2], [52, 2], [58, 6], [58, 28], [52, 32], [12, 32], [6, 28]], 'gold'],
      [R(6, 6, 14, 28), 'goldDeep'], [R(50, 6, 58, 28), 'goldDeep'],
      [arcPts(32, 15, 7.5, 180, 360, 8), 'grip!', 4.5, true], [R(22, 15, 42, 28), 'grip'], [[[31, 18.5], [33, 18.5], [33.8, 24.5], [30.2, 24.5]], 'gold'],
      [R(25, 31, 39, 36), 'gold'], [R(28, 36, 36, 54), 'grip'],
      [[[28, 40], [36, 37], [36, 40.5], [28, 43.5]], 'wood'], [[[28, 47], [36, 44], [36, 47.5], [28, 50.5]], 'wood'],
      [R(25, 54, 39, 60), 'gold'],
    ]),
    // Menü (Titelbildschirm)
    menuSaves: [['M7 29C7 14 14 9 21 9L43 9C50 9 57 14 57 29Z', 'wood'], ['M7 28L57 28L57 55L7 55Z', 'wood'], ['M17 10L17 54M47 10L47 54M7 29L57 29', 'gold', 4], ['M25 23L39 23L39 38L32 42L25 38Z', 'gold'], [disc(32, 31, 3), 'ink!']],
    menuNotes: [['M15 8L50 8L50 48L15 48Z', 'paper'], ['M10 5L54 5L54 13L10 13Z', 'tan'], ['M10 47L54 47L54 57L10 57Z', 'tan'], ['M22 21L43 21M22 29L43 29M22 37L36 37', 'line!', 3], [disc(44, 46, 6.5), 'accent']],
    menuSettings: [[gear(32, 32, 28, 8), 'steel'], [disc(32, 32, 12), 'gold'], [disc(32, 32, 6), 'ink!']],
    menuCredits: [[star(32, 33, 29, 0.46, 5), 'gold'], [disc(32, 34, 6), 'accent'], ['M32 10L27 25L14 26', 'light!', 2]],
    // Beenden (nur Desktop-Version): helle Tür halb offen im goldenen Rahmen (wie Truhe/Stern/Zahnrad mit Gold-Akzent)
    menuQuit: [['M12 6L52 6L52 58L12 58Z', 'gold'], ['M18 12L46 12L46 58L18 58Z', 'ink!'], ['M18 12L38 17L38 58L18 58Z', 'paper'], ['M24 23L32 25M24 35L32 37M24 47L32 49', 'line!', 2], [disc(33, 38, 3.2), 'gold']],
    // Desktop-Version (nur Browser, 0.5.1): Bildschirm mit goldenem Pfeil nach unten (Herunterladen) auf dunkler Fläche
    menuDesktop: [['M5 9L59 9L59 45L5 45Z', 'steel'], ['M10 14L54 14L54 40L10 40Z', 'ink!'], ['M26 45L38 45L41 53L23 53Z', 'steel'], ['M15 53L49 53L49 58L15 58Z', 'gold'], ['M32 17L32 33M24 26L32 34L40 26', 'gold', 4.5]],
  };

  // Seltenheitsrahmen (Stilblatt Abschnitt 19; Farben = js/data/items.js rarities). Raster 64 × 64.
  // width: Rahmenstärke, inner: Größe des Symbols im Rahmen, glow: Deckkraft des Scheins, corners: Eckrauten (Radius),
  // sparks: [x, y, Radius] vierzackige Funken (erst ab 32 Gerätepixeln), rainbow: Farbverlauf des Rahmens.
  // Legendär ist vom Warnorange über die Form getrennt: Doppellinie, Eckrauten, Glanzpunkte, Schein goldgelb statt orange.
  const tile = 'rgba(13, 17, 24, 0.72)';
  const frames = {
    normal: { color: '#c9d1d9', alpha: 0.55, width: 1.5, radius: 9, inner: 50, tile },
    epic: { color: '#b072ff', accent: '#b072ff', width: 1.9, radius: 9, inner: 50, tile, glow: 0.34 },
    legendary: { color: '#ffb020', accent: '#ffe066', glowColor: '#ffe27a', width: 2.8, radius: 9, inner: 50, tile: 'rgba(26, 20, 8, 0.88)', glow: 0.3, innerLine: 0.5, corners: 3.4, cornerColor: '#ffe08a', sparks: [[50, 12, 4.6], [13, 50, 3.4]], sparkColor: '#fff6d8' },
    // MIMO türkis-weiß statt rosa (Beschluss 23.12.2026, seit 0.7 M2 auch in Inventar, Kisten und Menüs)
    mimo: { color: '#7ff5e4', accent: '#9ff0ff', glowColor: '#bffbf2', width: 2.6, radius: 9, inner: 50, tile: 'rgba(4, 22, 26, 0.85)', glow: 0.4, rainbow: ['#7ff5e4', '#ffffff', '#5fe3d6', '#dffffb', '#7ff5e4'], corners: 3, cornerColor: '#ffffff', sparks: [[52, 10, 5], [10, 30, 3.4], [33, 55, 3], [55, 44, 3.6]], sparkColor: '#ffffff' },
    // MIMO-Beute am Boden (0.7 F2): dieselben Farben wie „mimo“ (eigener Eintrag, damit der Boden unabhängig bleibt)
    mimoDrop: { color: '#7ff5e4', accent: '#9ff0ff', glowColor: '#bffbf2', width: 2.6, radius: 9, inner: 50, tile: 'rgba(4, 22, 26, 0.85)', glow: 0.4, rainbow: ['#7ff5e4', '#ffffff', '#5fe3d6', '#dffffb', '#7ff5e4'], corners: 3, cornerColor: '#ffffff', sparks: [[52, 10, 5], [10, 30, 3.4], [33, 55, 3], [55, 44, 3.6]], sparkColor: '#ffffff' },
    slot: { flat: 'rgba(139, 148, 158, 0.38)', inner: 48 }, // leerer Ausrüstungsplatz: nur Silhouette
  };

  G.iconData = Object.freeze({ palette: Object.freeze(palette), icons: Object.freeze(icons), frames: Object.freeze(frames), defaultAccent: '#7fe3ff' });
})();
