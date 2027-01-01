// Werte des Dungeons „Versunkene Sonnenzitadelle“ (0.10, Etappe D2a) – nur Daten, keine Logik (Logik: js/systems/dungeonMap.js).
// Plan: docs/patch-0.10-dungeon-plan.md Abschnitt 2.
(() => {
  'use strict';
  const G = (window.G = window.G || {});

  G.dungeonData = {
    // tile px je Kachel; cell Kacheln je Makrozelle; n Zellen je Seite (Karte n·cell Kacheln); corridor Gangbreite in Kacheln (256 px ≥ 220 px);
    // margin Rand in jeder Zelle; attempts Versuche je Startwert; startOffset Kacheln südlich der Eingangsmitte = Startpunkt
    map: { tile: 64, cell: 26, n: 9, corridor: 4, margin: 4, attempts: 40, minRooms: 21, maxRooms: 25, startOffset: 3 },
    // Kachelarten im Raster: Wand, Boden, Arenatür (offen, schließt in D4), Siegeltor (fest bis vier Siegel), rissige Wand (fest bis zerschlagen, D3)
    tiles: { wall: 0, floor: 1, arenaDoor: 2, sealGate: 3, crack: 4 },
    // Makrozellen der Mitte; in Spalte noSecretX zwischen noSecretY[0] und [1] liegt nie eine Geheimkammer
    center: { entrance: [4, 4], aurelith: [4, 3], forecourt: [4, 5], noSecretX: 4, noSecretY: [2, 6] },
    // x/y: erlaubte Makrozellen des Flügels (von–bis, einschließlich)
    wings: [
      { id: 'tor', start: [3, 4], from: 'entrance', x: [0, 3], y: [0, 4], boss: 'varkalon' },
      { id: 'glocke', start: [5, 4], from: 'entrance', x: [5, 8], y: [0, 4], boss: 'mortheos' },
      { id: 'kristall', start: [3, 5], from: 'forecourt', x: [0, 3], y: [5, 8], boss: 'thalvyr' },
      { id: 'spiegel', start: [5, 5], from: 'forecourt', x: [5, 8], y: [5, 8], boss: 'zwillinge' },
    ],
    // fight zählt den Vorhof mit; special = Händler (immer) + Falle/Schatz
    counts: { fight: [10, 12], secret: [2, 3], special: [2, 3], shrine: 2, fightPerWing: [2, 3], loopChance: 0.75 },
    specials: { always: 'haendler', optional: ['falle', 'schatz'] }, // Reihenfolge von optional bestimmt die Zufallsfolge
    // Seitenlänge von–bis in Kacheln je Raumart
    sizes: { eingang: [18, 18], vorhof: [14, 18], kampf: [12, 18], boss: [20, 20], aurelith: [22, 22], heil: [10, 11], geheim: [8, 10], haendler: [10, 12], falle: [14, 16], schatz: [9, 10] },
    round: { boss: true, aurelith: true }, // runde Räume
    centered: { eingang: true }, // Räume mittig in ihrer Zelle
    // Wegeraster (D2c): Reichweite der Breitensuche vom Feld des Spielers in Kacheln (70 Kacheln = 4480 px Weg)
    flow: { radius: 70 },
    // Einfacher Look für D2 (Sandstein, versunken); D2f ersetzt den Boden durch Bildkacheln, D3 bringt den Look je Flügel
    look: {
      background: '#0b0907', // außerhalb der Karte
      wall: '#17130f',       // Wandkachel
      wallEdge: '#5e4d34',   // Kante einer Wand zum Boden
      floor: '#3a3124',      // Boden (Schachbrett mit floorAlt)
      floorAlt: '#3f3528',
      gates: { 2: '#b8892f', 3: '#e3bb4c', 4: '#6b5943' }, // Arenatür, Siegeltor, rissige Wand (Kachelart → Farbe)
      tint: null,
      vignette: 0.35,
    },
  };
})();
