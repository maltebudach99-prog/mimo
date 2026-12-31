// Titelbildschirm (reine Daten): Weltszenen, Banner- und Runenfarben, Mitwirkende.
// Zeichnen: js/ui/titleBackdrop.js (Hintergrund), js/ui/titleScene.js (Lagerfeuer, Podest, Banner, Trophäen, Figur)
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Szene je Welt-ID aus worlds.js; default = freier Platz und Welten ohne eigenen Eintrag. Neue Welt: nur hier einen Eintrag ergänzen.
  //   sky        Farbverlauf vom oberen Rand (0) bis zum Horizont (1), unten immer warm
  //   glow       Farbe des Abendlichts am Horizont
  //   horizon    Lage des Horizonts (Anteil der Bildhöhe, breite Bildschirme)
  //   layers     Bausteine von hinten nach vorne (LAYERS in titleBackdrop.js): hills, stars, glow, trees, peaks, volcano, lava,
  //              aurora, moon, planet, towers, stalactites, crystals, clouds. pulse: true = schwillt langsam an und ab
  //   ground     Bodenfarbe hinten/vorne
  //   drift      Schwebeteilchen: count, colors, size, vx/vy (Pixel je Sekunde), area (von/bis, Anteil der Bildhöhe), alpha,
  //              twinkle (Glimmen), halo (Lichthof), sway (Schaukeln), stretch (Streifenlänge: Wind, Sternschnuppen)
  //   mist       Nebelschwaden: count, color, alpha, speed
  //   flash      ferne Blitze: color, every (Sekunden von/bis), x (von/bis, Anteil der Breite), top (Anteil bis zum Horizont)
  //   candles    Kerzen am Podest: color, core, spots [[x, y, Höhe]] in Figurgrößen ab Podestmitte
  //   front      Bausteine vor dem Boden (FRONT in titleBackdrop.js): lake (See mit Mondspiegelung), shards (Kristalle in den unteren Ecken)
  //   fire       true = Lagerfeuer links vom Podest mit warmem Feuerschein auf Figur, Podest und Banner (nur Vulkan und Eisreich)
  //   embers/emberCount  Funken (mit Feuer aus dem Feuer, sonst vom Podest; dazu kommen Funken in Klassenfarbe)
  const FIRE = ['#ffb15a', '#ff7f3a', '#ffd98a'];
  // Nachtlandschaft (0.7): Mond, Turm am See, Kristalle in den Ecken – freier Platz und Startwald
  const NIGHT = {
    sky: [[0, '#07081f'], [0.4, '#141443'], [0.78, '#2c2a6a'], [1, '#463c8a']],
    glow: '#8f7cff', horizon: 0.42,
    layers: [
      { kind: 'stars', count: 150, color: '#eceaff', size: 1.1 },
      { kind: 'moon', x: 0.66, y: 0.2, r: 0.17, color: '#efeaff', shade: 'rgba(150, 140, 215, 0.38)' },
      { kind: 'peaks', color: '#25235c', height: [0.28, 0.62], width: 0.8, seed: 3 },
      { kind: 'towers', color: '#15123a', window: '#c98bff', items: [[0.765, 1.25, 0.15, 1], [0.735, 0.62, 0.1, 0], [0.795, 0.7, 0.09, 0]] },
      { kind: 'peaks', color: '#1a1846', height: [0.1, 0.3], width: 0.5, seed: 8 },
    ],
    ground: ['#120f33', '#07061a'],
    front: [
      { kind: 'lake', x: 0.56, w: 0.78, depth: 0.2, color: '#22296a', deep: '#100d30', moonX: 0.66, towerX: 0.765, towerW: 0.15 },
      { kind: 'shards', glow: ['rgba(168, 116, 255, 0.4)', 'rgba(111, 227, 240, 0.35)'], colors: [['#eadcff', '#5a2fc0'], ['#d8fbff', '#2a7f9c']],
        items: [[0.255, 0.97, 1.5, -0.25, 0], [0.272, 0.985, 1.0, 0.18, 1], [0.24, 0.99, 0.8, -0.5, 1], [0.73, 0.975, 1.4, 0.22, 0], [0.75, 0.99, 0.9, -0.15, 1], [0.712, 0.995, 0.7, 0.45, 0]] },
    ],
    drift: [{ count: 34, colors: ['#b98bff', '#7fe9ff', '#e4d4ff'], size: [1, 2], vx: [-6, 6], vy: [-8, -2], area: [0.35, 0.98], alpha: 0.9, twinkle: 1.8, halo: 4, sway: 8 }],
    embers: ['#c9a8ff', '#7fe9ff', '#ffffff'], emberCount: 26,
  };
  const scenes = {
    default: NIGHT,
    forest: NIGHT, // Startwald: Nachtlandschaft (Beschluss 25.12.2026)
    volcano: { // Glut, Lavaleuchten am Horizont, Ascheflocken
      sky: [[0, '#150b10'], [0.4, '#3f151b'], [0.75, '#8c2c1d'], [1, '#e3662b']],
      glow: '#ff7a2c', horizon: 0.3,
      layers: [
        { kind: 'clouds', color: 'rgba(30, 14, 18, 0.55)', count: 7, y: [0.02, 0.3], size: 0.24, seed: 1 },
        { kind: 'glow', x: 0.33, y: 0.8, r: 0.75, color: '#ff6a24', alpha: 0.8, pulse: true },
        { kind: 'peaks', color: '#4a1a1c', height: [0.2, 0.42], width: 0.8, seed: 2 },
        { kind: 'volcano', x: 0.33, height: 0.78, color: '#2c1217' },
        { kind: 'volcano', x: 0.76, height: 0.5, color: '#35151a' },
        { kind: 'lava', x: 0.33, height: 0.78, color: '#ff6a24', cracks: [0.3, 0.46, 0.62, 0.84], pulse: true },
        { kind: 'glow', x: 0.5, y: -0.06, r: 0.5, wide: 0.6, flat: 0.28, color: '#ff8a3a', alpha: 0.6, pulse: true },
        { kind: 'hills', colors: ['#2a1114'] },
      ],
      ground: ['#26120f', '#100809'],
      drift: [{ count: 34, colors: ['#b9a69c', '#7d6a66', '#d98a5a'], size: [1, 2.6], vx: [-14, -3], vy: [12, 30], area: [0, 1], alpha: 0.55, sway: 12 }],
      flash: { color: '#ffb47a', every: [9, 17], x: [0.22, 0.46], top: 0.05 }, // Blitze in der Aschewolke
      fire: true, embers: ['#ff7f3a', '#ff5a24', '#ffc46a'], emberCount: 66,
    },
    ice: { // Polarlicht, verschneite Felsen, warmes Lagerfeuer als Kontrast
      sky: [[0, '#101728'], [0.42, '#2c3554'], [0.78, '#80607a'], [1, '#dc9a7c']],
      glow: '#ffb48a', horizon: 0.3,
      layers: [
        { kind: 'stars', count: 70, color: '#eaf2ff' },
        { kind: 'aurora', colors: ['#5ff0b4', '#57cfe8', '#b58cf0'], alpha: 0.42, pulse: true },
        { kind: 'peaks', color: '#5d5878', snow: '#c9c3d6', height: [0.35, 0.78], width: 0.85, seed: 1 },
        { kind: 'peaks', color: '#3d3c58', snow: '#a9a8c4', height: [0.18, 0.42], width: 0.6, seed: 4 },
        { kind: 'hills', colors: ['#54546e'] },
      ],
      ground: ['#3a394f', '#14131c'],
      drift: [{ count: 46, colors: ['#ffffff', '#dfe9ff'], size: [0.9, 2.2], vx: [-12, 4], vy: [14, 34], area: [0, 1], alpha: 0.75, sway: 14 }],
      fire: true, embers: FIRE, emberCount: 52,
    },
    shadow: { // Mond, Turm-Silhouetten, Nebel, violette Kerzenflammen
      sky: [[0, '#100b1a'], [0.45, '#2c1a40'], [0.82, '#653552'], [1, '#ad5c58']],
      glow: '#e88a6a', horizon: 0.3,
      layers: [
        { kind: 'stars', count: 50, color: '#e9dcff' },
        { kind: 'moon', x: 0.37, y: 0.42, r: 0.2, color: '#f3e2cf', shade: 'rgba(170, 140, 150, 0.45)' },
        { kind: 'hills', colors: ['#46263f'] },
        { kind: 'towers', color: '#2e1a34', window: '#c98bff', items: [[0.27, 0.62, 0.13, 1], [0.33, 0.42, 0.18, 0], [0.44, 0.6, 0.1, 1], [0.6, 0.5, 0.14, 1], [0.77, 0.4, 0.2, 0], [0.82, 0.78, 0.12, 1], [0.93, 0.5, 0.15, 1], [0.1, 0.5, 0.15, 0]] },
        { kind: 'hills', colors: ['#25152a'] },
      ],
      ground: ['#1e1324', '#0d090f'],
      mist: { count: 7, color: '#b29ac8', alpha: 0.34, speed: 9 },
      candles: { color: '#a65cff', core: '#f0d8ff', spots: [[2.35, 0.95, 0.4], [2.58, 1.06, 0.26], [-2.0, 0.02, 0.34], [-1.8, -0.1, 0.22]] },
      embers: ['#c98bff', '#e9dcff', '#a65cff'], emberCount: 36,
    },
    crystal: { // leuchtende Kristalle in Türkis/Violett
      sky: [[0, '#120f1c'], [0.45, '#262244'], [0.82, '#5a3a66'], [1, '#a9645f']],
      glow: '#ff9d7a', horizon: 0.3,
      layers: [
        { kind: 'stalactites', color: '#1a1526', height: [0.1, 0.62] },
        { kind: 'glow', x: 0.31, y: 0.2, r: 0.75, color: '#3fe0d0', alpha: 0.5, pulse: true },
        { kind: 'glow', x: 0.71, y: 0.25, r: 0.85, color: '#a86bff', alpha: 0.55, pulse: true },
        { kind: 'hills', colors: ['#3c2a4c'] },
        { kind: 'crystals', colors: [['#6ff0e0', '#1f8f96'], ['#c39bff', '#6a3fc0'], ['#58d4e6', '#256f9c']], items: [[0.24, 0.5, -0.08], [0.31, 0.78, 0.04], [0.38, 0.4, 0.14], [0.62, 0.46, -0.12], [0.7, 0.86, -0.03], [0.78, 0.58, 0.1], [0.9, 0.5, -0.06], [0.1, 0.5, 0.08]] },
        { kind: 'hills', colors: ['#241a30'] },
      ],
      ground: ['#1f1728', '#0e0b12'],
      drift: [{ count: 30, colors: ['#8ff5ea', '#cfa8ff', '#ffe0b0'], size: [0.9, 1.9], vx: [-4, 4], vy: [-10, -3], area: [0.05, 0.9], alpha: 0.9, twinkle: 1.8, halo: 3.5 }],
      embers: ['#8ff5ea', '#cfa8ff', '#ffffff'], emberCount: 36,
    },
    storm: { // Felsgipfel über dem Wolkenmeer, Sturmwolken, ferne Blitze, Windstreifen
      sky: [[0, '#0f1422'], [0.4, '#252f49'], [0.76, '#5a5470'], [1, '#c98a63']],
      glow: '#ffbf7a', horizon: 0.3,
      layers: [
        { kind: 'clouds', color: 'rgba(16, 21, 36, 0.6)', count: 8, y: [0.02, 0.3], size: 0.28, seed: 2 },
        { kind: 'glow', x: 0.34, y: 0.75, r: 0.8, color: '#cbb6ff', alpha: 0.3, pulse: true },
        { kind: 'glow', x: 0.7, y: 0.8, r: 0.7, color: '#fff0a8', alpha: 0.22, pulse: true },
        { kind: 'peaks', color: '#3d4560', height: [0.4, 0.85], width: 0.75, seed: 6 },
        { kind: 'clouds', color: 'rgba(98, 108, 140, 0.5)', count: 9, y: [0.78, 0.92], size: 0.2, seed: 5 },
        { kind: 'peaks', color: '#272d42', height: [0.18, 0.5], width: 0.6, seed: 3 },
        { kind: 'clouds', color: 'rgba(146, 150, 178, 0.45)', count: 10, y: [0.93, 1], size: 0.18, seed: 9 },
      ],
      ground: ['#232839', '#0d0f16'],
      drift: [{ count: 16, colors: ['#dfe9f7', '#b9cde6'], size: [0.8, 1.5], vx: [230, 380], vy: [-12, 12], area: [0.08, 0.95], alpha: 0.4, twinkle: 1.4, stretch: 70 }],
      flash: { color: '#fff3c0', every: [6, 12], x: [0.24, 0.78], top: 0.04 },
      embers: ['#dfe9f7', '#cbb6ff', '#fff0a8'], emberCount: 36,
    },
    mimo: { // kosmisch, Sterne, Gold
      sky: [[0, '#0d0820'], [0.42, '#2a1648'], [0.78, '#6d3564'], [1, '#e0a04c']],
      glow: '#ffcf6a', horizon: 0.3,
      layers: [
        { kind: 'glow', x: 0.36, y: 0.75, r: 0.9, color: '#ff7ad9', alpha: 0.3, pulse: true },
        { kind: 'glow', x: 0.66, y: 0.7, r: 0.8, color: '#6f8bff', alpha: 0.34, pulse: true },
        { kind: 'stars', count: 190, color: '#fff3d0', size: 1.3 },
        { kind: 'planet', x: 0.36, y: 0.46, r: 0.21, colors: ['#ffe9a8', '#e0a03c', '#6b3560'], ring: 'rgba(255, 214, 120, 0.75)' },
        { kind: 'planet', x: 0.74, y: 0.36, r: 0.075, colors: ['#ffc6ec', '#a04cc0', '#3a1a58'] },
        { kind: 'hills', colors: ['#5f3350', '#33203c'] },
      ],
      ground: ['#231729', '#0e0a12'],
      drift: [
        { count: 34, colors: ['#ffd86a', '#fff0b8'], size: [0.8, 1.9], vx: [-3, 3], vy: [-9, -2], area: [0.02, 0.95], alpha: 0.95, twinkle: 1.6, halo: 3.5 },
        { count: 3, colors: ['#fff3c8'], size: [1.2, 1.8], vx: [-230, -150], vy: [50, 80], area: [0, 0.3], alpha: 0.75, twinkle: 0.9, stretch: 60 },
      ],
      embers: ['#ffd86a', '#ffb15a', '#ff8ad6'], emberCount: 52,
    },
  };

  // Runenfarbe des Podests, wo die Akzentfarbe der Klasse auf dem Stein zu dunkel wäre
  // freier Platz: violetter Runenschein. Krieger: Stahl (Klassenfarbe), Rot nur im Banner als kleiner Akzent
  const runeColors = { ranger: '#a7d98c', beastmaster: '#ffb36b', warrior: '#d2dce8', paladin: '#8fc8ff', free: '#5fe3d6' };

  // Banner [Tuch, Besatz und Buchstabe, kleiner Akzent (optional)], sonst body/trim der Klasse
  // Krieger: Stahlblau mit rotem Akzent; Geistfüchsin: Türkis wie ihr Leuchten, Buchstabe eisweiß, karmesin nur als Akzent (Kragen)
  const bannerColors = { warrior: ['#4b5a6c', '#e6ebf0', '#c0392b'], necromancer: ['#4d2790', '#d3c0ff'], ranger: ['#2f7540', '#dff2c8'], foxspirit: ['#1f7c8a', '#e8fbff', '#b0183a'], paladin: ['#4a7fb8', '#f2f7ff', '#fff6dc'] };

  // Keine echten Namen. Lizenzen mitgelieferter Software: Datei mit dem vollständigen Text.
  // platform: nur dort anzeigen (Electron/Chromium stecken nur in der Desktop-Version; ihre Lizenzdateien LICENSE.electron.txt und
  // LICENSES.chromium.html liegen zusätzlich im Programmordner). https-Links öffnen in der Desktop-Version im Standardbrowser.
  const credits = {
    idea: 'LAYU',
    licenses: [
      { name: 'ALTCHA', license: 'MIT', url: 'vendor/altcha/LICENSE.txt', platform: 'web' },
      { name: 'Electron', license: 'MIT', url: 'https://github.com/electron/electron/blob/main/LICENSE', platform: 'desktop' },
      { name: 'Chromium', license: 'BSD', url: 'https://chromium.googlesource.com/chromium/src/+/main/LICENSE', platform: 'desktop' },
    ],
  };

  // Trophäen: Symbol „trophy-<Boss-ID>“ in icons.js (jeder Endboss aus worlds.js braucht eines)
  G.titleData = Object.freeze({ scenes, runeColors, bannerColors, credits });
})();
