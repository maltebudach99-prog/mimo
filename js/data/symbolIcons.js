// Gezeichnete Symbole für Fähigkeiten, Talentbäume, Talente (Abzeichen + Kapsteine), Verbesserungen, Quest-Arten und Begleiter-Werte (0.7).
// Reine Daten im Format von js/data/icons.js (Raster 64 × 64, Ebene [Pfad, Farbe, Strichbreite?], 'accent' = Farbe des Aufrufers,
// Namen mit "!" ohne Umriss). Gezeichnet und zwischengespeichert wird nur von js/ui/icons.js (G.icons) – ein Zeichensystem.
// Lädt nach js/data/icons.js, js/data/talents.js und js/data/menuArt.js und hängt sich in G.iconData ein (Rahmen je Klasse und Baum).
// Ids: basic-<Klasse>, ab-<Fähigkeit>, tree-<Baum>, kap-<Baum> (oberstes Talent = Ultimative des Baums), bd-<Wirkung> (Talent-Abzeichen),
//      up-<Verbesserung>, q-<Messgröße der Quests>, comp-<Begleiter-Wert>.
// Regel (Freigabe 25.12.2026): bei 32 px ohne Text erkennbar, höchstens drei Hauptformen, keine zwei Silhouetten einer Klasse gleich.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const f1 = (n) => +n.toFixed(1);

  // ---------- Bausteine ----------
  // tf: lokale Koordinaten (um 0,0) → Raster: verschieben, skalieren, drehen (Grad)
  const tf = (x0, y0, s = 1, deg = 0) => {
    const a = (deg * Math.PI) / 180, c = Math.cos(a), si = Math.sin(a);
    return (x, y) => [f1(x0 + (x * c - y * si) * s), f1(y0 + (x * si + y * c) * s)];
  };
  const ID = (x, y) => [x, y];
  // Pfad in lokalen Koordinaten (nur M L Q C Z, absolut) durch tf schicken
  function P(d, t = ID) {
    let out = '';
    d.replace(/([MLQCZ])([^MLQCZ]*)/g, (_, k, nums) => {
      const v = nums.trim() ? nums.trim().split(/[\s,]+/).map(Number) : [];
      out += k;
      for (let i = 0; i < v.length; i += 2) { const [x, y] = t(v[i], v[i + 1]); out += (i ? ' ' : '') + x + ' ' + y; }
      return '';
    });
    return out;
  }
  const disc = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
  const ell = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
  function star(x, y, r, inner, points, rot = 0) {
    let d = '';
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2 + (rot * Math.PI) / 180;
      const q = i % 2 ? r * inner : r;
      d += `${i ? 'L' : 'M'}${f1(x + Math.cos(a) * q)} ${f1(y + Math.sin(a) * q)}`;
    }
    return d + 'Z';
  }
  // Bogen als Linie (Winkel in Grad)
  function arc(x, y, r, a0, a1) {
    const p = (a) => `${f1(x + Math.cos((a * Math.PI) / 180) * r)} ${f1(y + Math.sin((a * Math.PI) / 180) * r)}`;
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 20));
    let d = 'M' + p(a0);
    for (let i = 1; i <= n; i++) d += 'L' + p(a0 + ((a1 - a0) * i) / n);
    return d;
  }
  // Hieb/Sichel als Fläche zwischen zwei Bögen (Mitte dicker)
  function crescent(x, y, r, w, a0, a1) {
    const pts = [];
    const n = 12;
    for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; const k = Math.sin((i / n) * Math.PI); pts.push([x + Math.cos(a) * (r + w * k), y + Math.sin(a) * (r + w * k)]); }
    for (let i = n; i >= 0; i--) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    return pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join('') + 'Z';
  }
  function spiral(x, y, r0, r1, turns, rot = 0) {
    let d = '';
    const n = Math.ceil(turns * 18);
    for (let i = 0; i <= n; i++) {
      const k = i / n, a = (rot * Math.PI) / 180 + k * turns * Math.PI * 2, r = r0 + (r1 - r0) * k;
      d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r);
    }
    return d;
  }
  function rell(x, y, rx, ry, deg) {
    const a = (deg * Math.PI) / 180, c = Math.cos(a), si = Math.sin(a);
    let d = '';
    for (let i = 0; i <= 36; i++) { const k = (i / 36) * Math.PI * 2, u = Math.cos(k) * rx, v = Math.sin(k) * ry; d += (i ? 'L' : 'M') + f1(x + u * c - v * si) + ' ' + f1(y + u * si + v * c); }
    return d + 'Z';
  }
  function tsc(t) { const a = t(0, 0), b = t(1, 0); return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function tdeg(t) { const a = t(0, 0), b = t(1, 0); return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; }
  const C = 32;
  const T = tf;
  const cat = (...l) => [].concat(...l);
  const ring = (n, r, fn) => cat(...Array.from({ length: n }, (_, i) => { const d = (i * 360) / n; return fn(C + Math.sin((d * Math.PI) / 180) * r, C - Math.cos((d * Math.PI) / 180) * r, d); }));

  // Motive (lokal um 0,0, etwa 40 hoch bei s = 1)
  const M = {
    flame: (t, c = 'flame', core = 'paper') => [[P('M0 -20C6 -10 14 -6 12 4C11 13 5 18 0 18C-5 18 -12 13 -12 4C-12 -4 -6 -6 -4 -14C-2 -8 0 -9 0 -20Z', t), c], [P('M0 -4C4 2 6 6 5 10C4 14 2 15 0 15C-3 15 -6 13 -6 9C-6 5 -2 3 0 -4Z', t), core]],
    foxFlame: (t, c = 'accent', core = 'pearl') => [[P('M-6 -20C-2 -12 2 -12 4 -16C6 -10 14 -6 12 4C11 13 5 18 0 18C-5 18 -12 13 -12 4C-12 -6 -8 -10 -6 -20Z', t), c], [disc(...t(0, 8), 5 * tsc(t)), core]], // Fuchsflamme mit zwei Spitzen (≠ Tropfen)
    tail: (t, c = 'snow', tip = 'accent') => [[P('M-10 18C-16 4 -10 -12 6 -18C14 -21 19 -14 15 -8C10 -12 2 -9 -2 -2C-6 5 -6 12 -4 18Z', t), c], [P('M6 -18C14 -21 19 -14 15 -8C12 -11 8 -12 4 -11Z', t), tip]],
    bolt: (t, c = 'accent') => [[P('M6 -22L-10 2L-1 2L-6 22L12 -4L3 -4L10 -22Z', t), c], [P('M6 -18L-4 0', t), 'pearl!', 1.6]],
    shard: (t, c = 'accent', hi = 'light!') => [[P('M0 -20L7 0L0 20L-7 0Z', t), c], [P('M0 -16L4 -1', t), hi, 2]],
    arrow: (t, head = 'steel', shaft = 'wood', fl = 'accent') => [[P('M0 18L0 -12', t), shaft, 3.6], [P('M0 -24L7 -10L0 -13L-7 -10Z', t), head], [P('M0 11L-7 20L-7 13L0 6Z', t), fl], [P('M0 11L7 20L7 13L0 6Z', t), fl]],
    sword: (t, blade = 'steel', hilt = 'gold') => [[P('M0 -22L4 -16L4 8L-4 8L-4 -16Z', t), blade], [P('M-11 8L11 8L11 12L-11 12Z', t), hilt], [P('M-2 12L2 12L2 19L-2 19Z', t), 'leather'], [P('M0 -18L0 5', t), 'light!', 1.6]],
    shield: (t, c = 'accent', rim = 'steel') => [[P('M0 -20L16 -14L14 4C12 12 6 17 0 20C-6 17 -12 12 -14 4L-16 -14Z', t), rim], [P('M0 -15L11 -11L10 3C8 9 4 13 0 15C-4 13 -8 9 -10 3L-11 -11Z', t), c]],
    skull: (t, c = 'bone') => [[P('M0 -16C10 -16 15 -9 15 -1C15 5 11 8 9 9L9 15L-9 15L-9 9C-11 8 -15 5 -15 -1C-15 -9 -10 -16 0 -16Z', t), c], [P('M-10 -2C-10 -6 -3 -6 -3 -2C-3 2 -10 2 -10 -2Z', t), 'dark!'], [P('M3 -2C3 -6 10 -6 10 -2C10 2 3 2 3 -2Z', t), 'dark!'], [P('M0 3L2 7L-2 7Z', t), 'dark!'], [P('M-4 15L-4 11M0 15L0 11M4 15L4 11', t), 'dark!', 1.4]],
    moon: (t, c = 'accent') => [[P('M4 -18C-8 -18 -16 -8 -16 2C-16 12 -6 20 6 18C-4 14 -8 6 -8 -2C-8 -10 -4 -16 4 -18Z', t), c]],
    wolf: (t, c = 'wolf', eye = 'dark!') => [[P('M-14 -18L-7 -6L7 -6L14 -18L16 2C16 10 8 17 0 20C-8 17 -16 10 -16 2Z', t), c], [P('M-6 6L6 6L3 14L0 16L-3 14Z', t), 'bone'], [P('M-3 14L3 14L0 17Z', t), 'dark!'], [P('M-10 -2L-4 2M10 -2L4 2', t), eye, 2.6]],
    // Wolf im Sprung (Seitenansicht, nach rechts oben)
    wolfLeap: (t, c = 'wolf') => [[P('M-24 10C-18 2 -8 -4 4 -6L10 -14L14 -12L16 -6L24 -4L22 2L14 4C10 8 2 12 -6 12L-12 20L-17 18L-12 10C-16 12 -20 14 -24 10Z', t), c], [P('M-24 10C-28 6 -28 2 -30 -2', t), c, 3.4], [disc(...t(14, -6), 1.6 * tsc(t)), 'dark!']],
    // heulender Wolfskopf im Profil, Schnauze nach oben
    // Heulender Wolf im Profil (0.7 M4, vorher Kopf von vorn – wirkte wie eine Katze): sitzend, Kopf nach oben rechts, lange Schnauze offen,
    // Ohr nach hinten, Schwanz am Boden
    wolfHowl: (t, c = 'wolf') => [
      [P('M-28 20C-26 10 -20 8 -16 10C-18 0 -14 -8 -8 -12L-6 -18L-9 -29L0 -21L5 -25L15 -33L19 -30L18 -26L11 -22L16 -19L6 -14L9 -11L6 -9L9 -5L6 -3C9 4 9 12 6 18L8 24L1 24L0 19L-4 20L-6 24L-17 24C-21 24 -26 24 -28 20Z', t), c],
      [P('M-7 -25L-3 -21', t), 'line!', 1.6],
      [disc(...t(3, -19), 1.6 * tsc(t)), 'dark!'],
    ],
    fox: (t, c = 'snow') => [[P('M-15 -18L-6 -7L6 -7L15 -18L15 0C15 8 7 16 0 19C-7 16 -15 8 -15 0Z', t), c], [P('M-12 -14L-7 -8L-11 -5Z', t), 'accent'], [P('M12 -14L7 -8L11 -5Z', t), 'accent'], [P('M-3 15L3 15L0 19Z', t), 'dark!'], [P('M-9 1L-4 3M9 1L4 3', t), 'dark!', 2.2]],
    // Fuchskopf im Profil mit offenem Maul (nach rechts)
    foxRoar: (t, c = 'snow') => [[P('M-18 -22L-10 -10L-4 -20L0 -8L20 -8L14 -2L22 6L4 8C0 14 -6 18 -12 18C-18 14 -20 2 -18 -22Z', t), c], [P('M-15 -17L-11 -11L-14 -9Z', t), 'accent'], [P('M14 -2L22 6L6 6Z', t), 'dark!'], [P('M16 -2L17 1M19 2L19 5', t), 'pearl!', 1.4], [disc(...t(2, -4), 1.8 * tsc(t)), 'dark!']], // zwei Ohren, Maul mit Zähnen
    paw: (t, c = 'accent') => [[P('M0 -2C8 -2 12 6 10 11C8 15 4 13 0 13C-4 13 -8 15 -10 11C-12 6 -8 -2 0 -2Z', t), c], [disc(...t(-12, -6), 4.5 * tsc(t)), c], [disc(...t(-5, -14), 4.5 * tsc(t)), c], [disc(...t(5, -14), 4.5 * tsc(t)), c], [disc(...t(12, -6), 4.5 * tsc(t)), c]],
    hand: (t, c = 'accent') => [[P('M-10 18L-12 0L-12 -10L-8 -10L-7 -2L-6 -18L-2 -18L-1 -3L0 -20L4 -20L4 -3L7 -17L11 -17L9 -1L13 -8L16 -6L10 12L6 18Z', t), c]],
    fist: (t, c = 'tan') => [[P('M-13 -6C-14 -12 -8 -15 -4 -13C-1 -16 4 -16 6 -13C9 -15 14 -12 14 -8L15 6C15 14 10 18 2 18C-6 18 -12 14 -13 6Z', t), c], [P('M-4 -12L-4 -4M3 -13L3 -4M9 -11L9 -4', t), 'line!', 1.6], [P('M-13 0C-8 -2 -4 0 -2 4', t), 'line!', 1.6]],
    horn: (t, c = 'horn') => [[P('M-22 14C-14 0 2 -12 14 -16L22 -2C8 -2 -6 8 -14 22Z', t), c], [P('M14 -16L22 -2L27 -6L19 -20Z', t), 'gold'], [P('M-22 14L-14 22L-18 24L-25 17Z', t), 'gold']],
    spear: (t, head = 'accent') => [[P('M0 24L0 -8', t), 'wood', 3.6], [P('M0 -26L7 -12L0 -6L-7 -12Z', t), head], [P('M-4 -6L4 -6', t), 'gold', 2.6]],
    scythe: (t, blade = 'accent') => [[P('M-12 22L10 -20', t), 'wood', 3.4], [P('M10 -20C-2 -26 -20 -20 -26 -2C-18 -12 -6 -16 8 -14Z', t), blade]],
    // Banner: gerade Stange mit Stahlspitze, Tuch mit Schwalbenschwanz
    banner: (t, c = 'accent') => [[P('M-12 24L-12 -18', t), 'wood', 3.6], [P('M-12 -26L-9 -18L-15 -18Z', t), 'steel'], [P('M-12 -16L16 -16L16 10L8 4L2 10L-12 10Z', t), c]],
    heart: (t, c = 'accent') => [[P('M0 16C-6 11 -16 4 -16 -5C-16 -11 -11 -15 -6 -15C-3 -15 -1 -13 0 -10C1 -13 3 -15 6 -15C11 -15 16 -11 16 -5C16 4 6 11 0 16Z', t), c], [P('M-10 -8C-10 -10 -8 -12 -6 -12', t), 'light!', 2]],
    drop: (t, c = 'accent') => [[P('M0 -18C4 -10 12 -2 12 6C12 13 6 18 0 18C-6 18 -12 13 -12 6C-12 -2 -4 -10 0 -18Z', t), c], [P('M-6 4C-6 0 -4 -3 -2 -6', t), 'light!', 2]],
    coin: (t, c = 'gold') => [[disc(...t(0, 0), 14 * tsc(t)), c], [disc(...t(0, 0), 9 * tsc(t)), 'tan', 1.8], [P('M-2 -5L3 -5L3 5', t), 'dark!', 2.2]],
    hourglass: (t, c = 'accent') => [[P('M-11 -18L11 -18L11 -14L3 -2L3 2L11 14L11 18L-11 18L-11 14L-3 2L-3 -2L-11 -14Z', t), 'wood'], [P('M-7 -14L7 -14L0 -3Z', t), c], [P('M0 4L7 14L-7 14Z', t), c]],
    boot: (t, c = 'leather') => [[P('M-8 -18L4 -18L4 4L16 8C18 9 18 14 16 16L-10 16L-10 -4Z', t), c], [P('M-10 12L16 12', t), 'dark!', 2]],
    crosshair: (t, c = 'accent') => [[disc(...t(0, 0), 13 * tsc(t)), c, 3.2], [P('M0 -21L0 -8M0 8L0 21M-21 0L-8 0M8 0L21 0', t), c, 3.2], [disc(...t(0, 0), 2.8 * tsc(t)), c]],
    chest: (t, c = 'wood') => [[P('M-16 -4L16 -4L16 14L-16 14Z', t), c], [P('M-16 -4C-16 -14 16 -14 16 -4Z', t), c], [P('M-16 -4L16 -4M-6 -12L-6 14M6 -12L6 14', t), 'gold', 2.4], [P('M-3 -2L3 -2L3 4L-3 4Z', t), 'gold']],
    clock: (t, c = 'accent') => [[disc(...t(0, 0), 16 * tsc(t)), 'paper'], [disc(...t(0, 0), 16 * tsc(t)), c, 2.8], [P('M0 0L0 -10M0 0L7 4', t), 'dark!', 2.6]],
    crown: (t, c = 'gold') => [[P('M-16 10L-18 -10L-8 -2L0 -16L8 -2L18 -10L16 10Z', t), c], [P('M-16 10L16 10L16 15L-16 15Z', t), c], [disc(...t(0, 3), 2.6 * tsc(t)), 'accent']],
    tower: (t, c = 'stone') => [[P('M-9 20L-7 -10L7 -10L9 20Z', t), c], [P('M-11 -10L-11 -18L-7 -18L-7 -14L-2 -14L-2 -18L2 -18L2 -14L7 -14L7 -18L11 -18L11 -10Z', t), c], [P('M-2 6L2 6L2 14L-2 14Z', t), 'dark!'], [P('M-2 -4L2 -4L2 1L-2 1Z', t), 'accent']],
    hammer: (t, c = 'iron') => [[P('M2 -6L18 14', t), 'wood', 3.8], [P('M-14 -18L4 -18L8 -10L-10 0L-18 -8Z', t), c]],
    claw: (t, c = 'accent') => [[P('M-14 -16C-8 -6 -6 4 -10 16L-6 14C-2 2 -4 -8 -10 -18Z', t), c], [P('M-2 -18C4 -6 4 4 0 18L4 16C8 2 6 -8 2 -20Z', t), c], [P('M10 -16C16 -6 16 4 12 14L16 12C20 2 18 -8 14 -18Z', t), c]],
    wave: (t, c = 'accent') => [[P('M-20 4C-14 -8 -6 -8 0 2C6 12 14 12 20 0', t), c, 3.6], [P('M-20 14C-14 2 -6 2 0 12C6 22 14 22 20 10', t), c, 2.4]],
    bag: (t, c = 'leather') => [[P('M-6 -12L6 -12L8 -6C16 -2 18 8 16 14C14 18 -14 18 -16 14C-18 8 -16 -2 -8 -6Z', t), c], [P('M-8 -6L8 -6', t), 'gold', 2.6], [P('M-6 -12L-10 -18M6 -12L10 -18', t), 'leather', 2.4]],
    net: (t, c = 'net') => [[P('M-16 -14C-6 -18 6 -18 16 -14C18 -2 14 12 0 18C-14 12 -18 -2 -16 -14Z', t), c, 2.8], [P('M-16 -6L16 -6M-14 4L14 4M-8 -16L-6 15M0 -17L0 18M8 -16L6 15', t), c, 2], [disc(...t(-16, -14), 3.4 * tsc(t)), 'iron'], [disc(...t(16, -14), 3.4 * tsc(t)), 'iron']],
    up: (t, c = 'accent') => [[P('M0 -18L14 -2L6 -2L6 16L-6 16L-6 -2L-14 -2Z', t), c]],
    burst: (t, c = 'accent', n = 8) => [[star(...t(0, 0), 18 * tsc(t), 0.45, n), c]],
    swirl: (t, c = 'accent') => [[spiral(...t(0, 0), 2 * tsc(t), 17 * tsc(t), 1.6), c, 3.4]],
    crystal: (t, c = 'accent') => [[P('M0 -20L11 -8L7 16L-7 16L-11 -8Z', t), c], [P('M0 -20L3 -8L0 16M-11 -8L3 -8L11 -8', t), 'light!', 1.4]],
    leaf: (t, c = 'leaf') => [[P('M0 -18C10 -10 12 4 0 18C-12 4 -10 -10 0 -18Z', t), c], [P('M0 -12L0 14', t), 'dark!', 1.4]],
    wisp: (t, c = 'accent') => [[P('M0 -20C4 -12 12 -6 11 4C10 12 5 16 0 16C-5 16 -11 12 -11 4C-11 -2 -6 -4 -5 -10C-2 -6 -1 -10 0 -20Z', t), c], [disc(...t(-3, 6), 2 * tsc(t)), 'dark!'], [disc(...t(3, 6), 2 * tsc(t)), 'dark!']],
    rock: (t, c = 'stone') => [[P('M-12 -6L-4 -14L8 -12L14 -2L10 10L-4 14L-14 6Z', t), c], [P('M-4 -14L0 -2L14 -2M0 -2L-4 14', t), 'line!', 1.4]],
    plus: (t, c = 'accent') => [[P('M-4 -14L4 -14L4 -4L14 -4L14 4L4 4L4 14L-4 14L-4 4L-14 4L-14 -4L-4 -4Z', t), c]],
    blade: (t, c = 'accent') => [[P('M-4 18L-6 4C-6 -6 0 -16 10 -22C4 -12 4 -2 6 6L4 18Z', t), c], [P('M-10 18L8 18', t), 'gold', 3]],
    // Topfhelm eines Ritters mit Sehschlitz und Helmbusch
    helm: (t, c = 'iron', plume = 'accent') => [[P('M2 -18C8 -30 20 -28 22 -16C16 -22 10 -20 6 -16Z', t), plume], [P('M-12 16L-12 -6C-12 -16 -6 -20 0 -20C6 -20 12 -16 12 -6L12 16L6 20L-6 20Z', t), c], [P('M-10 -4L10 -4', t), 'dark!', 3.2], [P('M0 0L0 14M-6 6L-6 10M6 6L6 10', t), 'line!', 1.8]], // Ritterhelm von vorn: Kuppel, Sehschlitz, Busch
    speed: (t, c = 'light!') => [[P('M-20 -8L-8 -8M-22 0L-10 0M-20 8L-8 8', t), c, 2.6]],
    sound: (t, c = 'accent') => [[arc(...t(0, 0), 10 * tsc(t), -45 + tdeg(t), 45 + tdeg(t)), c, 2.8], [arc(...t(0, 0), 17 * tsc(t), -45 + tdeg(t), 45 + tdeg(t)), c, 2.8]],
    laurel: (t, c = 'leaf') => [[P('M-6 20C-18 12 -20 -4 -12 -18M6 20C18 12 20 -4 12 -18', t), c, 3.6], [P('M-16 8L-22 4M-18 -2L-24 -6M16 8L22 4M18 -2L24 -6', t), c, 3]],
    flag: (t, c = 'accent') => [[P('M-10 22L-10 -20', t), 'wood', 3.6], [P('M-10 -20L16 -14L-10 -4Z', t), c]],
    plate: (t, c = 'accent') => [[P('M-16 -16L-6 -18C-4 -14 4 -14 6 -18L16 -16L14 8C10 16 4 19 0 20C-4 19 -10 16 -14 8Z', t), 'iron'], [P('M-10 -10L10 -10L9 6C6 11 3 13 0 14C-3 13 -6 11 -9 6Z', t), c], [P('M0 -10L0 14', t), 'line!', 1.6]],
    trap: (t, c = 'iron') => [[P('M-20 4C-20 -10 -10 -16 0 -16C10 -16 20 -10 20 4Z', t), c, 3.4], [P('M-16 4L-12 -4L-8 4L-4 -4L0 4L4 -4L8 4L12 -4L16 4', t), c, 2.4], [P('M-22 6L22 6', t), 'wood', 3.6]],
    eye: (t, c = 'accent') => [[P('M-24 0C-12 -16 12 -16 24 0C12 16 -12 16 -24 0Z', t), 'paper'], [disc(...t(0, 0), 10 * tsc(t)), c], [disc(...t(0, 0), 4 * tsc(t)), 'dark!']],
    hole: (t, c = 'accent') => [[rell(...t(0, 0), 23 * tsc(t), 10 * tsc(t), -25), c, 5 * tsc(t)], [rell(...t(0, 0), 23 * tsc(t), 10 * tsc(t), -25), 'pearl!', 1.6], [disc(...t(0, 0), 7 * tsc(t)), 'dark']], // Ring mit freiem Loch (Akkretionsscheibe)
  };

  // ---------- Fähigkeiten (Namen/Wirkung: js/data/abilities.js; 'accent' = Farbe der Fähigkeit) ----------
  const icons = {
    // Magier: Kugel, Blitz, Stern, Fels, Strahl, Wirbelkugel, Regen, Portale, Sturm, Loch – jede Silhouette anders
    'basic-mage': cat(M.speed(T(24, 40, 0.9, -45)), M.shard(T(36, 28, 1.1, 45))),
    'ab-fireball': cat(M.flame(T(24, 40, 1.05, 225)), [[disc(40, 24, 11), 'flame'], [disc(42, 22, 5.5), 'paper']]), // runder Kern vorn, kurzer Schweif
    'ab-chainLightning': cat(M.bolt(T(26, 30, 1.1, 20)), M.bolt(T(46, 44, 0.55, -30))), // gezackter Blitz, der auf ein zweites Ziel überspringt
    'ab-iceNova': cat([[disc(C, C, 15), 'accent', 3]], ring(8, 18, (x, y, d) => M.shard(T(x, y, 0.42, d), 'ice')), [[star(C, C, 7, 0.4, 6), 'pearl']]),
    'ab-meteor': cat([[P('M4 6L40 30L30 42Z'), 'flame'], [P('M10 12L36 33'), 'paper!', 3]], M.rock(T(40, 40, 1.15, 10))), // großer Fels, langer Schweif von oben links
    'ab-arcaneBeam': [[P('M8 56L56 8'), 'accent', 9], [P('M8 56L56 8'), 'pearl!', 3], [P('M14 22C22 10 46 22 50 42C42 54 18 42 14 22Z'), 'accent', 2.4]],
    'ab-shadowOrb': cat(M.speed(T(22, 42, 1, -30), 'accent'), [[disc(38, 28, 16), 'void'], [spiral(38, 28, 2, 12, 1.4), 'accent', 3.2]]),
    'ab-fireRain': cat(M.flame(T(16, 22, 0.5, 20)), M.flame(T(32, 32, 0.5, 20)), M.flame(T(48, 42, 0.5, 20))), // drei Tropfen in einer Reihe
    'ab-phaseJump': [[ell(16, 50, 11, 4.5), 'accent', 3], [ell(48, 16, 11, 4.5), 'accent'], [P('M16 46C14 26 30 14 44 18'), 'pearl!', 3], [P('M44 18L36 14M44 18L38 25'), 'pearl!', 3]], // zwei Portale + Sprungbogen
    'ab-winterStorm': cat(ring(3, 18, (x, y, d) => M.shard(T(x, y, 0.58, d), 'pearl')), ...[0, 120, 240].map((d) => [[arc(C, C, 20, d + 45, d + 75), 'accent', 3]])), // Ring aus drei Eiskristallen und Windstrichen
    'ab-blackHole': cat(M.hole(T(C, C, 1)), M.shard(T(10, 12, 0.25, 30), 'amethyst'), M.shard(T(54, 50, 0.25, -30), 'amethyst')),
    // Krieger: Schräghieb, Breithieb, X, Kreis, Sprung, Schild, Faust, Erde, Schwert durch Schädel, Banner
    'basic-warrior': cat([[P('M10 16L18 22M6 28L15 30M18 6L23 14'), 'pearl!', 2.6]], M.sword(T(36, 34, 1.15, 40))), // Schwert mit Schlagstrichen
    'ab-heavySlash': cat([[crescent(24, C, 22, 10, -75, 75), 'accent']], M.sword(T(24, 34, 1.05, -35))), // breiter Bogen = große Reichweite
    'ab-doubleStrike': cat(M.sword(T(C, C, 1.05, -40)), M.sword(T(C, C, 1.05, 40))),
    'ab-whirlwind': cat([[arc(C, C, 23, 0, 320), 'accent', 4], [P('M52 22L55 12L45 16Z'), 'accent']], M.sword(T(C, C, 0.8, 60))),
    'ab-leapStrike': cat([[P('M8 50C10 18 30 8 44 18'), 'accent', 3.4], [P('M44 18L40 10M44 18L36 20'), 'accent', 3.4]], M.burst(T(46, 48, 0.8), 'gold')),
    'ab-shieldWall': cat(M.shield(T(C, C, 1.3)), [[P('M24 26L32 22L40 26'), 'light!', 2]]),
    'ab-berserk': cat(M.burst(T(C, C, 1.55), 'accent', 10), M.fist(T(C, 34, 0.95))),
    'ab-earthquake': [[P('M4 38L28 34L30 54L4 56Z'), 'stone'], [P('M36 32L60 36L60 56L38 54Z'), 'stone'], [P('M33 8L28 20L35 28L30 40L33 56'), 'accent', 3.4]], // Riss im Boden zwischen zwei Schollen
    'ab-execute': cat(M.skull(T(C, 36, 1.3)), M.sword(T(C, 32, 1.3, 215)), [[disc(52, 50, 3), 'accent'], [disc(12, 52, 2.4), 'accent']]), // Schwert von oben quer durch einen großen Schädel
    'ab-warBanner': cat(M.banner(T(32, 32, 1.1)), M.sword(T(36, 31, 0.32, -40), 'steel', 'gold'), M.sword(T(36, 31, 0.32, 40), 'steel', 'gold')),
    // Waldläufer: Pfeil, Fächer, Pfeil+Stern, Pfeil+Tropfen, Regen auf Ziel, Pfeil durch Wand, Rolle, Fadenkreuz, Eispfeil, Mond
    'basic-ranger': M.arrow(T(C, C, 1.15, 45)),
    'ab-multiShot': cat(M.arrow(T(20, 38, 0.85, 15)), M.arrow(T(44, 38, 0.85, 75)), M.arrow(T(30, 30, 1, 45))),
    'ab-explosiveArrow': cat(M.arrow(T(24, 40, 0.85, 45)), M.burst(T(44, 20, 0.9), 'gold'), [[disc(44, 20, 4.5), 'accent']]),
    'ab-poisonArrow': cat(M.arrow(T(28, 36, 1.05, 45)), M.drop(T(48, 46, 0.45)), M.drop(T(14, 22, 0.35))),
    'ab-arrowRain': cat([[ell(C, 54, 20, 6), 'accent', 3]], M.arrow(T(14, 24, 0.5, 160)), M.arrow(T(C, 28, 0.6, 180)), M.arrow(T(50, 24, 0.5, 200))), // drei Pfeile fallen auf den Zielkreis
    'ab-piercingArrow': cat([[disc(24, C, 10), 'iron'], [disc(44, C, 10), 'iron']], M.arrow(T(30, C, 1.3, 90), 'pearl', 'wood', 'accent')), // ein Pfeil durchbohrt zwei Gegner
    'ab-shadowRoll': cat(M.speed(T(14, 36, 0.7), 'light!'), [[P('M50 38L58 44'), 'leaf', 5], [P('M28 46L22 54'), 'leaf', 5], [disc(38, 36, 15), 'leaf'], [disc(46, 20, 7), 'leaf'], [P('M30 42C34 48 44 48 48 42'), 'dark!', 2.4]]), // zusammengerollte Figur (Kopf, Knie) mit Staubstrichen
    'ab-preciseShot': cat(M.crosshair(T(C, C, 1.35)), M.arrow(T(C, C, 0.55, 45))),
    'ab-frostArrow': cat([[P('M12 52L38 26'), 'wood', 3.6]], M.shard(T(44, 20, 0.65, 45), 'accent'), [[star(18, 18, 8, 0.32, 6), 'pearl']]),
    'ab-huntMoon': cat(M.moon(T(26, 26, 1)), M.arrow(T(44, 40, 0.65, 45))),
    // Nekromant: Klinge, Schädel+Seelen, Schritt, Sense, Hand, Speer, Ritterhelm, Fluchboden, Krone, Explosion
    'basic-necromancer': M.blade(T(C, 34, 1.15, 30)),
    'ab-shadowCall': cat(M.wisp(T(16, 18, 0.45), 'accent'), M.wisp(T(48, 16, 0.4), 'accent'), M.skull(T(C, 40, 1))),
    'ab-shadowStep': cat([[P('M6 52C14 44 20 52 30 44'), 'accent', 6], [disc(12, 50, 5), 'accent']], [[disc(44, 16, 5), 'accent'], [P('M42 22L38 36L28 44M38 36L46 44L44 54M42 24L52 28L56 22M42 24L34 28'), 'accent', 4.4]]),
    'ab-shadowScythe': cat([[crescent(C, 36, 18, 7, 190, 340), 'accent']], M.scythe(T(C, 34, 1.1), 'amethyst')),
    'ab-rulersHand': cat(M.hand(T(C, 36, 1.05)), [[P('M10 14L4 8M54 14L60 8M8 34L1 34M56 34L63 34'), 'accent', 3]]), // Hand ohne Kreis, Kraftstöße nach außen
    'ab-soulSpear': cat(M.speed(T(14, 42, 0.8, -45), 'accent'), M.spear(T(C, C, 1.25, 45), 'accent')),
    'ab-shadowLegion': cat(M.helm(T(C, 28, 0.95), 'iron'), M.helm(T(14, 44, 0.55), 'shadow'), M.helm(T(50, 44, 0.55), 'shadow')), // drei Ritterhelme
    'ab-curseField': cat([[ell(C, 46, 26, 10), 'accent'], [ell(C, 46, 18, 6), 'void']], M.skull(T(C, 30, 0.75))), // Fluch als Bodenfläche
    'ab-shadowMonarch': cat([[disc(C, 36, 24), 'accent', 2.6]], M.skull(T(C, 40, 0.85)), M.crown(T(C, 16, 0.62))),
    'ab-sacrifice': cat(M.burst(T(C, C, 1.6), 'accent', 12), M.skull(T(C, 30, 0.75)), M.heart(T(48, 50, 0.42), 'rose')),
    // Bestienzähmer: Peitsche, Sprung, Dornen, Speer, Kopf+Pfeil, Heulen, Horn, Netz, Pfote, Klauen
    'basic-beastmaster': [[P('M10 50C20 30 18 18 40 12C52 10 56 22 48 30'), 'leather', 3.8], [P('M10 50L14 58L6 56Z'), 'wood'], [P('M48 30L52 36'), 'accent', 2.6]],
    'ab-sicEm': cat(M.wolfLeap(T(34, 34, 1.05)), M.claw(T(52, 16, 0.32))),
    'ab-thornWhip': [[P('M10 52C22 30 18 18 40 12C52 10 56 22 48 30'), 'accent', 4.6], [P('M17 36L10 32M24 20L19 14M37 13L37 6M51 18L58 15'), 'thorn', 3.2], [disc(48, 46, 3.6), 'crimson']],
    'ab-spearThrow': cat(M.speed(T(14, 44, 0.8, -45), 'light!'), M.spear(T(C, C, 1.3, 45), 'steel')),
    'ab-ferocity': cat(M.wolf(T(26, 36, 1), 'wolf', 'gold!'), M.up(T(50, 20, 0.5))),
    'ab-packCall': cat(M.wolfHowl(T(11, 41, 0.42), 'slate'), M.wolfHowl(T(19, 33, 0.52), 'slate'), M.wolfHowl(T(38, 40, 0.9), 'steel'), M.sound(T(55, 12, 0.7, -45), 'ice')), // Rudel: zwei kleinere Wölfe hinten (Köpfe sichtbar); Wellen hellblau (Kupfer zu nah am Gefahr-Orange)
    'ab-warHorn': cat(M.horn(T(28, 36, 0.9)), M.sound(T(50, 18, 0.8, -40))),
    'ab-snareNet': M.net(T(C, C, 1.3), 'accent'),
    'ab-wildBond': cat([[disc(C, C, 23), 'accent', 2.6]], M.paw(T(C, 34, 0.95), 'fur'), M.leaf(T(50, 14, 0.4), 'accent')),
    'ab-beastForm': cat(M.claw(T(C, C, 1.3)), [[P('M10 55L54 55'), 'fur', 3]]),
    // Geistfüchsin: Fuchsflamme, Schweif+Spur, Schweiffächer, Profil brüllend, Flammenring, Mond, Kugel mit Schweifen, Irrlichtring, zwei Köpfe, neun Schweife
    'basic-foxspirit': cat(M.speed(T(22, 42, 0.7, -45), 'accent'), M.foxFlame(T(36, 28, 1))),
    'ab-foxTrail': cat(M.flame(T(14, 50, 0.5, 70), 'accent', 'pearl'), M.flame(T(26, 46, 0.55, 70), 'accent', 'pearl'), M.tail(T(40, 28, 1))),
    'ab-tailWhip': cat([[P('M6 18L18 22M3 32L16 32M6 46L18 42'), 'accent', 3]], M.tail(T(38, 32, 1.35, 35))), // ein breiter Schweif im Schwung
    'ab-foxRoar': cat(M.foxRoar(T(24, 32, 0.95)), M.sound(T(42, 34, 1))),
    'ab-spiritEmber': cat(ring(6, 18, (x, y) => M.flame(T(x, y, 0.32), 'accent', 'pearl')), [[disc(C, C, 6), 'pearl']]),
    'ab-moonBan': cat(M.moon(T(28, C, 1.45)), [[disc(36, C, 10), 'pearl'], [star(52, 14, 4.5, 0.4, 4), 'pearl']]), // Mondsichel umschließt eine Kugel
    'ab-spiritOrb': cat([[disc(C, C, 13), 'accent'], [disc(C, C, 5.5), 'pearl']], ...[45, 135, 225, 315].map((d) => { const r = (d * Math.PI) / 180, cx = Math.cos(r), sy = Math.sin(r); return [[P(`M${f1(C + cx * 29)} ${f1(C + sy * 29)}L${f1(C + cx * 20)} ${f1(C + sy * 20)}`), 'snow', 3.2], [P(`M${f1(C + cx * 17)} ${f1(C + sy * 17)}L${f1(C + cx * 22 - sy * 4)} ${f1(C + sy * 22 + cx * 4)}L${f1(C + cx * 22 + sy * 4)} ${f1(C + sy * 22 - cx * 4)}Z`), 'snow']]; })), // Kugel, vier Pfeile bündeln nach innen
    'ab-willoRing': ring(4, 19, (x, y) => M.wisp(T(x, y, 0.5))), // vier getrennte Irrlichter
    'ab-foxMirage': cat(M.fox(T(42, 30, 0.75), 'moon!'), M.fox(T(24, 36, 0.85))),
    'ab-foxAwaken': cat(...[-60, -45, -30, -15, 0, 15, 30, 45, 60].map((d) => M.tail(T(C + Math.sin((d * 1.4 * Math.PI) / 180) * 15, 50 - Math.cos((d * 1.4 * Math.PI) / 180) * 15, 0.5, d * 1.4))), M.fox(T(C, 48, 0.5))),
    // Paladin (0.9 P2, vorläufig bis P4): Sonnenhammer, Schild im Stoß, Weihe-Kreis, Hammer vom Himmel, Schild mit Licht, Sonnenring, Strahl, Lichtsäulen
    'basic-paladin': cat(M.speed(T(20, 44, 0.6, -45), 'accent'), M.hammer(T(36, 30, 1.1))),
    'ab-shieldBash': cat(M.speed(T(16, C, 0.7), 'accent'), M.shield(T(38, C, 1.15))),
    'ab-consecration': cat([[disc(C, C, 22), 'accent', 3]], M.burst(T(C, C, 0.75), 'pearl', 8)),
    'ab-judgment': cat(M.hammer(T(C, 28, 1.05)), [[P('M16 56L48 56'), 'accent', 3.2]]),
    'ab-vow': cat(M.shield(T(C, C, 1.3)), M.burst(T(C, 30, 0.45), 'pearl', 8)),
    'ab-sunCircle': cat([[disc(C, C, 25), 'accent', 2.4]], M.burst(T(C, C, 1.05), 'accent', 12)),
    'ab-graceBeam': cat([[P('M6 32L58 32'), 'accent', 7]], [[P('M6 32L58 32'), 'pearl', 2.4]], M.burst(T(10, C, 0.5), 'pearl', 8)),
    'ab-skyVerdict': cat([[P('M16 8L16 54M32 4L32 58M48 8L48 54'), 'accent', 5]], [[P('M16 8L16 54M32 4L32 58M48 8L48 54'), 'pearl', 1.8]]),

    // ---------- Talentbäume (js/data/talents.js; 'accent' = Baumfarbe) ----------
    'tree-fire': M.flame(T(C, 34, 1.3), 'accent'),
    'tree-frost': [[star(C, C, 24, 0.22, 6), 'accent'], [star(C, C, 10, 0.5, 6), 'pearl']],
    'tree-arcane': cat([[disc(C, C, 22), 'accent', 2.8]], [[star(C, C, 16, 0.35, 4), 'accent'], [star(C, C, 9, 0.35, 4, 45), 'pearl']]),
    'tree-weapons': cat(M.sword(T(C, C, 1, -40)), M.sword(T(C, C, 1, 40))),
    'tree-protection': M.shield(T(C, C, 1.35)),
    'tree-berserker': cat(M.burst(T(C, C, 1.45), 'accent', 10), M.claw(T(C, C, 0.8), 'steel')),
    'tree-marksman': M.crosshair(T(C, C, 1.45)),
    'tree-trapper': M.trap(T(C, 36, 1.2)),
    'tree-wild': cat(M.leaf(T(22, 30, 1, -30)), M.paw(T(42, 40, 0.65), 'accent')),
    'tree-army': cat(M.skull(T(18, 36, 0.6)), M.skull(T(46, 36, 0.6)), M.skull(T(C, 30, 0.85), 'accent')),
    'tree-shadowWarrior': M.scythe(T(C, C, 1.3)),
    'tree-ruler': cat(M.crown(T(C, C, 1.3), 'accent'), [[disc(C, 34, 2.6), 'pearl']]),
    'tree-pack': cat(M.paw(T(20, 40, 0.55), 'fur'), M.paw(T(44, 40, 0.55), 'fur'), M.paw(T(C, 24, 0.7), 'accent')),
    'tree-hunt': M.spear(T(C, C, 1.3, 45), 'accent'),
    'tree-primal': cat(M.wolf(T(C, 36, 0.9)), M.claw(T(C, 30, 0.7), 'accent')),
    'tree-foxfire': M.foxFlame(T(C, 34, 1.3)),
    'tree-trickery': cat(M.fox(T(42, 32, 0.75), 'moon!'), M.fox(T(26, 34, 0.8), 'accent')),
    'tree-awakening': M.eye(T(C, C, 1.05)),
    // Paladin (0.9 P3): Schutz = Turmschild mit Lichtpunkt, Gnade = Herz unter einer kleinen Sonne, Sonnenfinsternis = schwarze Sonne mit hellem Kranz
    'tree-aegis': cat(M.shield(T(C, C, 1.3)), M.burst(T(C, 30, 0.42), 'pearl', 8)),
    'tree-mercy': cat(M.heart(T(C, 38, 1.05)), M.burst(T(C, 16, 0.5), 'accent', 8)),
    'tree-eclipse': cat(M.burst(T(C, C, 1.45), 'accent', 12), [[disc(C, C, 15), 'darkSun'], [disc(C, C, 15), 'pearl', 2]]),

    // ---------- Verbesserungen (js/data/upgrades.js; Farbe js/data/menuArt.js upgradeColors) ----------
    'up-damage': M.sword(T(C, C, 1.3)),
    'up-attackSpeed': [[P('M10 14L28 32L10 50L18 50L36 32L18 14Z'), 'accent'], [P('M28 14L46 32L28 50L36 50L54 32L36 14Z'), 'accent']],
    'up-maxHp': M.heart(T(C, 34, 1.4)),
    'up-crit': M.crosshair(T(C, C, 1.35)),
    'up-moveSpeed': cat(M.speed(T(22, 36, 0.8), 'accent'), M.boot(T(38, 32, 1))),
    'up-critDamage': cat(M.burst(T(C, C, 1.5), 'accent', 8), [[star(C, C, 8, 0.45, 8), 'pearl']]),
    'up-armor': M.plate(T(C, C, 1.3)),
    'up-cooldown': M.hourglass(T(C, C, 1.3)),
    'up-manaRegen': cat(M.drop(T(C, 34, 1.35)), [[P('M26 38L32 32L38 38'), 'pearl!', 2.4]]),
    'up-lifesteal': cat(M.heart(T(C, 36, 1.3)), [[P('M22 22L26 32L30 22ZM34 22L38 32L42 22Z'), 'bone']]), // Herz mit Zähnen (≠ Blutungstropfen)

    // ---------- Quest-Arten (Messgröße „metric“ in js/data/quests.js) – jede Art eine eigene Grundform ----------
    'q-kills': M.skull(T(C, 30, 1.3)),
    'q-wavesCompleted': cat(M.wave(T(C, 26, 1.15)), [[P('M22 48L30 56L44 42'), 'ok', 4]]),
    'q-chestsOpened': cat(M.chest(T(C, 38, 1.25)), M.burst(T(C, 14, 0.4), 'gold')),
    'q-abilitiesUsed': [[star(C, C, 23, 0.42, 4), 'accent'], [star(C, C, 9, 0.42, 4, 45), 'pearl']],
    'q-glueglueEarned': cat(M.coin(T(26, 36, 1.05)), M.coin(T(42, 24, 0.75))),
    'q-itemsFound': cat(M.bag(T(C, 36, 1.25)), [[star(48, 16, 6, 0.4, 4), 'accent']]),
    'q-bossKills': cat(M.skull(T(C, 40, 1.05)), M.crown(T(C, 14, 0.62))), // Krone nur bei Bossen
    'q-playTime': M.clock(T(C, C, 1.35)),
    'q-itemsUpgraded': cat(M.sword(T(24, 34, 1, -20)), M.up(T(46, 26, 0.62))),
    'q-materialsFound': cat(M.rock(T(26, 40, 0.95)), M.crystal(T(42, 26, 0.78))),
    'q-levelUps': cat([[P('M10 46L32 24L54 46'), 'accent', 6], [P('M10 30L32 8L54 30'), 'accent', 6]]), // Doppelwinkel = Aufstieg
    'q-itemsCrafted': cat(M.hammer(T(C, C, 1.25)), M.burst(T(16, 46, 0.4), 'gold')),
    'q-waveReached': cat(M.flag(T(30, 30, 1.2)), [[P('M8 56C16 48 24 48 32 54C40 60 48 60 56 52'), 'accent', 3.2]]), // Fahne = Ziel erreicht
    'q-levelReached': cat(M.laurel(T(C, 34, 1.05)), [[star(C, 30, 10, 0.45, 5), 'accent']]),
    'q-maxUpgrade': cat(M.burst(T(C, C, 1.45), 'gold', 6), M.plus(T(C, C, 0.6), 'pearl')),
    'q-towerFloor': cat(M.tower(T(28, 34, 1.25)), [[P('M44 26L52 18M44 18L52 18L52 26'), 'accent', 3]]),
    'q-towerBosses': cat(M.tower(T(C, 38, 1.05)), M.crown(T(C, 12, 0.55))),
    'q-towerClasses': cat(M.tower(T(C, 30, 0.9)), [[disc(12, 50, 6), 'accent'], [disc(C, 54, 6), 'accent'], [disc(52, 50, 6), 'accent']]),
    'q-prestige': [[P('M32 6L48 26L32 58L16 26Z'), 'accent'], [P('M32 6L36 26L32 58M16 26L48 26'), 'light!', 1.6]],
    'q-prestigeWave': cat([[P('M24 4L36 18L24 38L12 18Z'), 'accent']], M.wave(T(38, 48, 0.75))),
    'q-prestigeLevel': cat([[P('M24 4L36 18L24 38L12 18Z'), 'accent']], [[P('M30 58L44 44L58 58'), 'accent', 5], [P('M30 46L44 32L58 46'), 'accent', 5]]),

    // ---------- Begleiter-Werte (Zeilen in js/ui/companionMenu.js, Texte companions.* in de.js) ----------
    'comp-melee': M.claw(T(C, C, 1.25)),
    'comp-ranged': cat(M.speed(T(20, 38, 0.8, -30), 'accent'), [[disc(40, 28, 12), 'accent'], [disc(40, 28, 5), 'pearl']]),
    'comp-explosion': M.burst(T(C, C, 1.5), 'accent', 9),
    'comp-burn': M.flame(T(C, 34, 1.3)),
    'comp-slow': cat([[star(C, C, 23, 0.22, 6), 'ice']], M.hourglass(T(C, C, 0.45))),
    'comp-bleed': cat([[P('M12 18L40 46'), 'steel', 5]], M.drop(T(42, 30, 1), 'crimson')), // Wunde + großer Tropfen (≠ Nahkampf)
    'comp-collectCoin': cat([[P('M14 18L14 34C14 46 24 52 32 52C40 52 50 46 50 34L50 18L40 18L40 34C40 40 36 42 32 42C28 42 24 40 24 34L24 18Z'), 'accent']], M.coin(T(C, 12, 0.45))),
    'comp-collectItem': cat(M.bag(T(C, 38, 1.05)), [[P('M24 14L32 6L40 14'), 'accent', 3]]),
    'comp-collectHeal': cat([[disc(C, C, 19), 'accent']], M.plus(T(C, C, 0.8), 'pearl')),
    'comp-collectMana': cat([[disc(C, C, 19), 'accent']], M.drop(T(C, 34, 0.6), 'pearl')),
    'comp-itemFind': cat([[disc(26, 26, 14), 'accent', 3.6], [P('M36 36L52 52'), 'wood', 5.4]], [[star(26, 26, 6, 0.4, 4), 'pearl']]),
    'comp-passiveDamage': M.sword(T(C, C, 1.25)),
    'comp-passiveSpeed': cat(M.speed(T(22, 36, 0.8), 'accent'), M.boot(T(38, 32, 0.95))),
    'comp-passiveCrit': M.crosshair(T(C, C, 1.3)),
    'comp-passiveArmor': M.shield(T(C, C, 1.3)),
    'comp-passiveGlueglue': cat(M.coin(T(C, 34, 1.2)), M.up(T(50, 14, 0.42))),
    'comp-passiveRegen': cat(M.heart(T(C, 34, 1.25)), M.plus(T(46, 18, 0.45), 'pearl')),
    // Monstergruppen (0.8 W1, Vorgabe art-director): Farbe vom Aufrufer (accent = Gruppenfarbe aus js/data/enemyGroups.js),
    // Innenlinien ≥ 3,6 breit (bei 18 px noch sichtbar), Name steht immer als Text daneben
    'grp-undead': M.skull(T(C, 31, 1.3), 'accent'),
    // Waffenboni (0.8 W3, art-director W2): Waffenkraft = Schwert ohne goldenen Griff (Gold nur Legendär); Schaden gegen Bosse = eigenes
    // Boss-Zeichen Totenkopf mit Krone wie bei „Bosse besiegen“ (q-bossKills), Krone in der Akzentfarbe (neutral), nicht die Helm-/Prestige-Krone allein
    'bonus-weaponPower': M.sword(T(C, C, 1.3), 'steel', 'slate'),
    'bonus-boss': cat(M.skull(T(C, 41, 0.9)), M.crown(T(C, 15, 0.85), 'accent')),
    'grp-shadow': ((t) => [ // Kopf mit zwei Hörnern (≠ Schädel)
      [P('M-11 -4C-11 -12 -6 -16 0 -16C6 -16 11 -12 11 -4C11 4 8 10 4 14L0 18L-4 14C-8 10 -11 4 -11 -4Z', t), 'accent'],
      [P('M-8 -11C-15 -12 -19 -18 -18 -25C-13 -20 -9 -18 -4 -16Z', t), 'accent'],
      [P('M8 -11C15 -12 19 -18 18 -25C13 -20 9 -18 4 -16Z', t), 'accent'],
      [P('M-8 -4L-2 0M8 -4L2 0', t), 'dark!', 3.6],
    ])(T(C, 35, 1.3)),
    'grp-beast': ((t) => [ // Pfote mit großen Zehen
      [P('M0 0C10 0 15 8 12 14C10 18 5 16 0 16C-5 16 -10 18 -12 14C-15 8 -10 0 0 0Z', t), 'accent'],
      [disc(...t(-13, -7), 5.2 * tsc(t)), 'accent'], [disc(...t(-5, -16), 5.2 * tsc(t)), 'accent'],
      [disc(...t(5, -16), 5.2 * tsc(t)), 'accent'], [disc(...t(13, -7), 5.2 * tsc(t)), 'accent'],
    ])(T(C, 34, 1.3)),
    'grp-humanoid': ((t) => [ // Kopf und Schultern (Goblins, Orks, Trolle, Menschen, Magier)
      [disc(...t(0, -9), 8 * tsc(t)), 'accent'],
      [P('M-17 20C-17 8 -9 4 0 4C9 4 17 8 17 20Z', t), 'accent'],
    ])(T(C, 30, 1.3)),
    'grp-elemental': ((t) => [ // Sechseck mit Würfel-Kante (keine Raute: die gleicht dem MIMO-Splitter)
      [P('M0 -19L16.5 -9.5L16.5 9.5L0 19L-16.5 9.5L-16.5 -9.5Z', t), 'accent'],
      [P('M-16.5 -9.5L0 0L16.5 -9.5M0 0L0 19', t), 'dark!', 3.6],
    ])(T(C, C, 1.3)),
    'grp-cosmic': [[disc(C, C, 15 * 1.3), 'accent', 6], [disc(C, C, 5 * 1.3), 'accent']], // Ring mit Mittelpunkt (kein Stern)
  };

  // ---------- Kapsteine: oberstes Talent je Baum (die Ultimative des Baums), je Baum eigens ----------
  const kap = {
    fire: cat(M.hole(T(C, 34, 0.9)), ring(5, 24, (x, y) => M.flame(T(x, y, 0.26), 'flame'))),
    frost: cat(M.hole(T(C, C, 0.9)), ring(6, 25, (x, y, d) => M.shard(T(x, y, 0.3, d), 'ice'))),
    arcane: cat(M.hole(T(C, C, 0.85)), ring(4, 25, (x, y) => [[star(x, y, 6, 0.35, 4), 'pearl']])),
    weapons: cat(M.banner(T(30, 32, 1.05)), M.sword(T(34, 30, 0.32, -40)), M.sword(T(34, 30, 0.32, 40))),
    protection: cat(M.banner(T(30, 32, 1.05)), M.shield(T(34, 28, 0.32, 0), 'accent', 'steel')),
    berserker: cat(M.banner(T(30, 32, 1.05)), M.claw(T(34, 28, 0.32), 'steel')),
    marksman: cat(M.moon(T(26, 26, 0.95)), M.crosshair(T(44, 42, 0.6))),
    trapper: cat(M.moon(T(26, 26, 0.95)), M.trap(T(42, 48, 0.55))),
    wild: cat(M.moon(T(26, 26, 0.95)), M.leaf(T(44, 42, 0.6, 30), 'accent')),
    army: cat(M.crown(T(C, 14, 0.6)), M.skull(T(C, 38, 0.8)), M.skull(T(12, 48, 0.4)), M.skull(T(52, 48, 0.4))),
    shadowWarrior: cat(M.crown(T(C, 14, 0.6)), M.scythe(T(C, 40, 0.8))),
    ruler: cat(M.crown(T(C, 14, 0.6)), M.hand(T(C, 42, 0.75))),
    pack: cat([[disc(C, 36, 22), 'accent', 2.6]], M.paw(T(C, 38, 0.75), 'fur'), M.paw(T(12, 14, 0.3), 'fur'), M.paw(T(52, 14, 0.3), 'fur')),
    hunt: cat([[disc(C, 36, 22), 'accent', 2.6]], M.paw(T(C, 38, 0.75), 'fur'), M.spear(T(48, 18, 0.45, 45), 'steel')),
    primal: cat([[disc(C, 36, 22), 'accent', 2.6]], M.paw(T(C, 38, 0.75), 'fur'), M.claw(T(50, 16, 0.32))),
    foxfire: cat(...[-50, -25, 0, 25, 50].map((d) => M.tail(T(C + Math.sin((d * Math.PI) / 180) * 14, 46 - Math.cos((d * Math.PI) / 180) * 14, 0.45, d))), ring(3, 22, (x, y) => M.wisp(T(x, y - 4, 0.25)))),
    trickery: cat(...[-50, -25, 0, 25, 50].map((d) => M.tail(T(C + Math.sin((d * Math.PI) / 180) * 14, 46 - Math.cos((d * Math.PI) / 180) * 14, 0.45, d))), M.fox(T(18, 18, 0.35), 'moon!'), M.fox(T(46, 18, 0.35), 'moon!')),
    aegis: cat([[disc(C, 36, 22), 'accent', 2.6]], M.shield(T(C, 38, 0.72)), M.burst(T(C, 12, 0.36), 'pearl', 8)),
    mercy: cat([[disc(C, 36, 22), 'accent', 2.6]], M.heart(T(C, 40, 0.7)), M.burst(T(C, 12, 0.36), 'accent', 8)),
    eclipse: cat(M.burst(T(C, C, 1.5), 'accent', 12), [[disc(C, C, 17), 'darkSun'], [disc(C, C, 17), 'pearl', 2.2]], [[P('M16 6L16 20M32 2L32 16M48 6L48 20'), 'pearl', 3]]), // schwarze Sonne + Lichtsäulen (Himmelsurteil)
    awakening: cat(...[-50, -25, 0, 25, 50].map((d) => M.tail(T(C + Math.sin((d * Math.PI) / 180) * 14, 48 - Math.cos((d * Math.PI) / 180) * 14, 0.45, d))), [[disc(C, 16, 10), 'pearl'], [disc(36, 14, 9), 'void']]), // Mondfinsternis
  };
  for (const [id, layers] of Object.entries(kap)) icons['kap-' + id] = layers;

  // ---------- Talent-Abzeichen (Weg A): klein in der Ecke, Farbe = Wirkung (badgeColors) ----------
  const badges = {
    damage: [M.sword(T(C, C, 1.35)), '#f4efe0'],
    speed: [[[P('M8 12L28 32L8 52L18 52L38 32L18 12Z'), 'accent'], [P('M28 12L48 32L28 52L38 52L58 32L38 12Z'), 'accent']], '#d4f27a'],
    crit: [M.crosshair(T(C, C, 1.4)), '#d9c2ff'],
    critDamage: [M.burst(T(C, C, 1.6), 'accent', 8), '#ff9ad8'],
    hp: [M.heart(T(C, 34, 1.5)), '#9ff0c0'],
    lifeBack: [cat(M.heart(T(C, 38, 1.2)), [[P('M14 22C18 10 34 6 44 14'), 'pearl', 3.5], [P('M50 8L48 21L37 15Z'), 'pearl']]), '#9ff0c0'], // Leben zurück (0.9 P4: Verschlungenes Licht)
    armor: [M.shield(T(C, C, 1.4), 'accent', 'steel'), '#aab4c4'],
    cooldown: [M.hourglass(T(C, C, 1.4)), '#8a9bff'],
    mana: [M.drop(T(C, 34, 1.45)), '#3f8cff'],
    lifesteal: [cat(M.heart(T(C, 36, 1.35)), [[P('M22 22L26 32L30 22ZM34 22L38 32L42 22Z'), 'bone']]), '#9a6bff'],
    burn: [M.flame(T(C, 34, 1.4)), '#f2b33b'],
    frost: [[[star(C, C, 26, 0.22, 6), 'accent']], '#9fe0ff'],
    poison: [cat(M.drop(T(C, 36, 1.3)), [[disc(46, 14, 5), 'accent']]), '#7ddc3a'],
    bleed: [cat([[P('M10 12L44 46'), 'steel', 6]], M.drop(T(42, 32, 1.05))), '#e0566a'],
    stun: [[[star(16, 26, 9, 0.4, 5), 'accent'], [star(34, 16, 9, 0.4, 5), 'accent'], [star(50, 30, 9, 0.4, 5), 'accent'], [arc(C, 40, 20, 200, 340), 'accent', 3.4]], '#ffe37a'],
    knockback: [[[P('M8 32L40 32'), 'accent', 6], [P('M40 16L58 32L40 48Z'), 'accent'], [arc(10, 32, 10, 120, 240), 'accent', 3.4]], '#cfc8ff'],
    area: [[[disc(C, C, 24), 'accent'], [disc(C, C, 10), 'pearl']], '#7fe3ff'],
    aura: [[[disc(C, C, 25), 'accent', 4], [disc(C, C, 14), 'accent', 4]], '#b98bff'],
    pierce: [cat([[P('M32 6L32 58'), 'iron', 6]], M.arrow(T(C, C, 1.2, 90), 'pearl', 'wood', 'accent')), '#ffffff'],
    shield: [[[crescent(C, 40, 20, 12, 180, 360), 'accent'], [disc(C, 44, 6), 'pearl']], '#6fa8ff'],
    lowHp: [[[P('M32 54C24 48 10 38 10 24C10 14 18 8 26 8C29 8 31 10 32 12Z'), 'accent'], [P('M32 54C40 48 54 38 54 24C54 14 46 8 38 8C35 8 33 10 32 12Z'), 'accent', 3]], '#ee8fa6'],
    stacks: [[[P('M12 18L52 18M12 32L52 32M12 46L52 46'), 'accent', 8]], '#ffd25a'],
    range: [[[P('M10 32L46 32'), 'accent', 5], [P('M42 18L58 32L42 46Z'), 'accent'], [P('M10 18L10 46'), 'accent', 5]], '#7fe9e0'],
    glueglue: [M.coin(T(C, C, 1.6)), '#ffd25a'],
    explosion: [M.burst(T(C, C, 1.6), 'accent', 9), '#ffd25a'],
    trap: [M.trap(T(C, 36, 1.3)), '#b8a070'],
    confuse: [[[spiral(C, C, 3, 24, 1.8), 'accent', 5]], '#c9d4ff'],
    move: [M.boot(T(34, 32, 1.4)), '#7fe9e0'],
    elite: [M.crown(T(C, C, 1.5), 'accent'), '#e8b23e'],
    minionSkull: [M.skull(T(C, C, 1.5)), '#8f6bff'],
    minionPaw: [M.paw(T(C, 36, 1.3)), '#b8946a'],
    minionFox: [M.fox(T(C, 34, 1.3), 'accent'), '#5fe3f0'],
    faith: [M.burst(T(C, C, 1.5), 'accent', 12), '#8fc8ff'], // Glaube (Paladin, 0.9)
  };
  const badgeColors = {};
  for (const [id, [layers, color]] of Object.entries(badges)) { icons['bd-' + id] = layers; badgeColors[id] = color; }

  // ---------- Turm-Vorräte (0.7 M4, statt 🧪/✨): Heiltrank und Knopf „Kampf-Buffs“; die einzelnen Buffs nutzen bd-<Wirkung> (Daten tower.js art) ----------
  icons['sup-potion'] = [
    [P('M27 8L37 8L37 22C45 25 50 32 50 40C50 50 42 57 32 57C22 57 14 50 14 40C14 32 19 25 27 22Z'), 'glass'],
    [P('M16 40C22 36 28 44 34 40C40 36 46 40 48 40C48 50 41 55 32 55C23 55 16 50 16 40Z'), 'accent'],
    [P('M25 4L39 4L39 10L25 10Z'), 'wood'],
    [P('M21 34C22 30 24 28 27 27'), 'light!', 2.4],
    [disc(38, 46, 2.4), 'pearl!'],
  ];
  icons['sup-buff'] = [[star(C, C, 26, 0.3, 4), 'accent'], [star(48, 14, 8, 0.35, 4), 'accent'], [star(15, 50, 6, 0.35, 4), 'accent'], [disc(C, C, 5), 'pearl!']];

  const palette = { glass: 'rgba(214, 232, 255, 0.42)', flame: '#f2b33b', void: '#241a46', wolf: '#9aa3ad', fur: '#b8946a', thorn: '#4f8a3c', net: '#b8a070', horn: '#d9b38c', moon: 'rgba(201, 212, 255, 0.45)', ok: '#4fd18a', darkSun: '#0b0c10' }; // darkSun: schwarze Sonne (Paladin, kein Violett)

  // Rahmen: je Klasse (Menüfarbe), Ultimative mit Doppellinie und Eckrauten; je Baum (Baumfarbe), Kapstein wie Ultimative
  const tile = 'rgba(13, 11, 30, 0.9)';
  const frames = { plain: { color: '#5a5480', accent: '#cfc8ff', width: 1.6, radius: 10, inner: 56, tile } };
  const ult = (col, glow) => ({ color: col, accent: col, width: 2.8, radius: 10, inner: 56, tile, innerLine: 0.5, corners: 3.4, cornerColor: '#ffffff', glow: 0.3, glowColor: glow });
  const classColors = (G.menuArt && G.menuArt.classColors) || {};
  for (const [id, col] of Object.entries(classColors)) {
    frames['cls-' + id] = { color: col, accent: col, width: 2, radius: 10, inner: 56, tile };
    frames['ult-' + id] = ult(col, id === 'foxspirit' ? '#5fe3f0' : col); // Weiß als Schein wirkt grau → Fuchsfeuer-Türkis
  }
  const byClass = (G.talentData && G.talentData.byClass) || {};
  for (const trees of Object.values(byClass)) for (const t of trees) {
    frames['tree-' + t.id] = { color: t.color, accent: t.color, width: 2, radius: 10, inner: 56, tile };
    frames['kap-' + t.id] = ult(t.color, t.color);
  }

  const base = G.iconData;
  if (!base) return; // ohne js/data/icons.js nichts einzuhängen (Testseiten ohne Symbole)
  G.iconData = Object.freeze({
    palette: Object.freeze({ ...base.palette, ...palette }),
    icons: Object.freeze({ ...base.icons, ...icons }),
    frames: Object.freeze({ ...base.frames, ...frames }),
    defaultAccent: base.defaultAccent,
  });
  G.symbolData = Object.freeze({ badgeColors: Object.freeze(badgeColors) });
})();
