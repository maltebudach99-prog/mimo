// Menü-Symbole und Menüleiste (0.7 M1, reine Daten; freigegebener Entwurf entwurf/0.7-m1, Ausgaben/0.7-menue-entwurf/m1-3).
// Ein Symbolsatz für Menüleiste, Menü-Übersicht, Knöpfe oben rechts und Menüknöpfe. Zeichnen: js/ui/menuIcons.js (G.menuIcons).
// Symbole: SVG-Inhalt im 24er-Raster, einfarbig in currentColor (Linien 1,9 px; fill="currentColor" = gefüllte Teile).
// Leiste: Reihenfolge = Reihenfolge auf dem Bildschirm. Felder:
//   id     Eintrag (Name: js/ui/menuRail.js LABEL)   icon  Symbol   key   Steuerungs-Aktion für die Taste (js/data/controls.js), null = keine
//   menu   Menü in js/main.js (railMenus)                     tab   Reiter im Menü (Fähigkeiten-Menü)
//   lock   Art für die Turm-Sperre (towerLock in js/main.js), null = nie gesperrt
//   isNew  Name der Abfrage „etwas Neues“ (heller Punkt), z. B. ungelesene Patchnotes
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const icons = {
    pause: '<path d="M7 4h4v16H7zM14 4h4v16h-4z" fill="currentColor" stroke="none"/>',
    play: '<path d="M6 3.5L20 12 6 20.5z" fill="currentColor" stroke="none"/>',
    bag: '<path d="M6 21V10a6 6 0 0112 0v11zM9.5 4.3V3h5v1.3M6 13H3.5v6H6M18 13h2.5v6H18M8.5 21v-6h7v6M8.5 17.5h7"/>',
    star: '<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="currentColor" stroke="none"/>',
    tree: '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10.6 7.8L6.4 15.2M13.4 7.8l4.2 7.4M8 18h8"/>',
    laurel: '<path d="M8 3C3 7 3 16 9 21M16 3c5 4 5 13-1 18M5 9l3 1M4.6 13l3.4 0M6 17l3-1M19 9l-3 1M19.4 13l-3.4 0M18 17l-3-1"/>',
    paw: '<ellipse cx="12" cy="16" rx="5" ry="4.2" fill="currentColor" stroke="none"/><circle cx="5.5" cy="11" r="2.2" fill="currentColor" stroke="none"/><circle cx="9.5" cy="6.5" r="2.3" fill="currentColor" stroke="none"/><circle cx="14.5" cy="6.5" r="2.3" fill="currentColor" stroke="none"/><circle cx="18.5" cy="11" r="2.2" fill="currentColor" stroke="none"/>',
    anvil: '<path d="M3 7h5v0h13c-1 4-4 5-7 5v3l3 4H7l3-4v-3C6 12 3 10 3 7z"/>',
    coins: '<ellipse cx="9" cy="7" rx="6" ry="2.6"/><path d="M3 7v5c0 1.5 2.7 2.6 6 2.6M15 7v3"/><ellipse cx="15" cy="13" rx="6" ry="2.6"/><path d="M9 13v5c0 1.5 2.7 2.6 6 2.6s6-1.1 6-2.6v-5"/>',
    map: '<path d="M12 21s7-6.6 7-12a7 7 0 10-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="9" r="2.6"/>',
    tower: '<path d="M6 21V9H4V3h3v2h3V3h4v2h3V3h3v6h-2v12zM10 21v-5h4v5"/>',
    dungeon: '<path d="M3 21V11a9 9 0 0118 0v10zM7 21v-9a5 5 0 0110 0v9M12 7v3M8.5 9l1.5 2M15.5 9L14 11"/>', // Torbogen mit Fallgitter (0.10)
    cup: '<path d="M7 3h10v6a5 5 0 01-10 0zM7 5H3c0 4 2 6 4.5 6M17 5h4c0 4-2 6-4.5 6M12 14v4M8 21h8M9.5 18h5"/>',
    crystal: '<path d="M12 2l5 6-5 14L7 8zM7 8h10M4 12l3 8M20 12l-3 8"/>',
    news: '<path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"/>',
    save: '<path d="M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-6h8v6"/>',
    gear: '<path d="M18.69 9.93L21.8 10.01L21.8 13.99L18.69 14.07L18.19 15.27L20.33 17.53L17.53 20.33L15.27 18.19L14.07 18.69L13.99 21.8L10.01 21.8L9.93 18.69L8.73 18.19L6.47 20.33L3.67 17.53L5.81 15.27L5.31 14.07L2.2 13.99L2.2 10.01L5.31 9.93L5.81 8.73L3.67 6.47L6.47 3.67L8.73 5.81L9.93 5.31L10.01 2.2L13.99 2.2L14.07 5.31L15.27 5.81L17.53 3.67L20.33 6.47L18.19 8.73Z"/><circle cx="12" cy="12" r="3.2"/>',
    flag: '<path d="M6 21V4c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>',
    home: '<path d="M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/>',
    power: '<path d="M12 3v9M7 6.5a8 8 0 1010 0"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    up: '<path d="M12 15V4M8 8l4-4 4 4M4 14v6h16v-6"/>',
    down: '<path d="M12 4v11M8 11l4 4 4-4M4 14v6h16v-6"/>',
    warn: '<path d="M12 3L22 20H2zM12 9v5M12 16.5v1.5"/>',
    lock: '<path d="M6 11h12v9H6z" fill="currentColor"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>',
    check: '<path d="M4 13l5 5L20 6"/>',
    x: '<path d="M5 5l14 14M19 5L5 19"/>',
    back: '<path d="M15 4l-8 8 8 8"/>',
    sound: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9c1.5 1.8 1.5 4.2 0 6M18.5 6.5c3 3.3 3 7.7 0 11"/>',
    brush: '<path d="M14 4l6 6-8 8H6v-6zM11 7l6 6"/>',
    cross: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    pad: '<path d="M7 8h10c4 0 5 9 3 10s-4-3-5-3H9c-1 0-3 4-5 3S3 8 7 8zM7 12h3M8.5 10.5v3"/><circle cx="16" cy="12" r="1" fill="currentColor"/>',
    keys: '<path d="M3 7h18v10H3zM6 10h1M9 10h1M12 10h1M15 10h1M18 10h0M7 14h10"/>',
  };

  // Menüleiste links (Pause breit mit Namen, sonst schmal). Nur vorhandene Menüs; Neues Spiel/Laden/Beenden stehen auf Titel und Pause.
  const rail = [
    { id: 'pause', icon: 'pause', key: 'pause', menu: 'pause', lock: null },
    { id: 'inventory', icon: 'bag', key: 'menuInventory', menu: 'inventory', lock: 'inventory' },
    { id: 'abilities', icon: 'star', key: 'menuSkills', menu: 'skills', tab: 'abilities', lock: 'skills' },
    { id: 'talents', icon: 'tree', key: null, menu: 'skills', tab: 'talents', lock: 'skills', isNew: 'talentPoints' },
    { id: 'mastery', icon: 'laurel', key: null, menu: 'skills', tab: 'mastery', lock: 'skills' },
    { id: 'companions', icon: 'paw', key: 'menuCompanions', menu: 'companions', lock: 'companions' },
    { id: 'crafting', icon: 'anvil', key: 'menuCrafting', menu: 'crafting', lock: 'crafting' },
    { id: 'shop', icon: 'coins', key: 'menuShop', menu: 'shop', lock: 'shop' },
    { id: 'worlds', icon: 'map', key: 'menuWorlds', menu: 'worlds', lock: 'world' },
    { id: 'tower', icon: 'tower', key: null, menu: 'tower', lock: null },
    { id: 'dungeon', icon: 'dungeon', key: null, menu: 'dungeon', lock: null }, // 0.10: nur wenn G.dungeonVisible() (js/main.js)
    { id: 'journal', icon: 'cup', key: 'menuJournal', menu: 'journal', lock: null },
    { id: 'prestige', icon: 'crystal', key: 'menuPrestige', menu: 'prestige', lock: 'prestige' },
    { id: 'patchnotes', icon: 'news', key: 'menuPatchnotes', menu: 'patchnotes', lock: null, isNew: 'patchnotes' },
  ];

  // Symbol je Knopf oben rechts bzw. in der Menü-Übersicht (Knopf-ID → Symbol)
  const buttons = {
    'patchnotes-button': 'news', 'prestige-button': 'crystal', 'crafting-button': 'anvil', 'tower-button': 'tower', 'dungeon-button': 'dungeon', 'worlds-button': 'map',
    'companions-button': 'paw', 'journal-button': 'cup', 'shop-button': 'coins', 'inventory-button': 'bag', 'skills-button': 'star',
    'talents-button': 'tree', 'menu-button': 'pause',
  };

  G.menuIconData = Object.freeze({ icons: Object.freeze(icons), rail: Object.freeze(rail.map(Object.freeze)), buttons: Object.freeze(buttons) });
})();
