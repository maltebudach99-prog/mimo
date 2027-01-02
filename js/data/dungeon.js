// Werte des Dungeons „Versunkene Sonnenzitadelle“ (0.10, Etappe D2a) – nur Daten, keine Logik (Logik: js/systems/dungeonMap.js).
// Plan: docs/patch-0.10-dungeon-plan.md Abschnitt 2.
(() => {
  'use strict';
  const G = (window.G = window.G || {});

  G.dungeonData = {
    // tile px je Kachel; cell Kacheln je Makrozelle; n Zellen je Seite (Karte n·cell Kacheln); corridor Gangbreite in Kacheln (256 px ≥ 220 px);
    // margin Rand in jeder Zelle; attempts Versuche je Startwert; startOffset Kacheln südlich der Eingangsmitte = Startpunkt
    map: { tile: 64, cell: 26, n: 9, corridor: 4, margin: 4, attempts: 40, minRooms: 21, maxRooms: 25, startOffset: 3 },
    // Kachelarten im Raster: Wand, Boden, Arenatür (offen, schließt in D4), Siegeltor (fest bis vier Siegel), rissige Wand (fest bis zerschlagen, D3),
    // verschlossene Arenatür (D3a: fest, bis alle Kampfräume des Flügels geräumt sind – nur zur Laufzeit, die Karte erzeugt sie nie)
    tiles: { wall: 0, floor: 1, arenaDoor: 2, sealGate: 3, crack: 4, arenaLocked: 5 },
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
    // Schlafende Räume (D2e): aufwachen bei Weg ≤ wakeSteps Kacheln oder im Raum des Spielers; einschlafen außerhalb des Wegerasters
    // (flow.radius); höchstens maxAwake wach; Prüfung alle check s; Plätze mindestens edge Kacheln vom Raumrand
    sleep: { wakeSteps: 40, maxAwake: 80, check: 0.2, edge: 2, wakeGap: 160 }, // wakeGap: nie näher am Spieler aufwachen (px)
    // Stärke der Raum-Gegner (D3a): fest, in jeder Welt gleich. Tempo, Belohnung und Gegenstandsstufe wie Welle wave der Welt world
    // (waves.scalingFor), Leben und Schaden als feste Faktoren je Dungeon-Stufe (levels[Stufe − 1]; D8 hängt weitere Stufen an).
    // Maßstab Stufe 1: Krieger St. 85 nach Aeryx braucht 20–30 s je Kampfraum und verliert spürbar Leben (Messung Ausgaben/0.10-dungeon/d3).
    strength: { world: 'storm', wave: 20, levels: [{ hp: 2000, damage: 40 }],
      // Lebensfaktor einzelner Arten nur im Dungeon: der Lichtschildner (330 Leben + Frontschild) bestimmte sonst allein die Raumdauer
      enemyHp: { lightWarden: 0.25 } },
    // Aufholen (D3a): verfolgende Gegner laufen weit weg schneller – ab near px schneller, ab far px bis × max; in Kampfnähe normal.
    // max 1 = aus. Nur im Dungeon, nie schneller als cap × Tempo der schnellsten Klasse.
    catchUp: { near: 480, far: 1100, max: 1.7, cap: 1.15 },
    // Wächtertür (D3a): Arenatür öffnet erst, wenn alle Kampfräume des Flügels geräumt sind (Vorhof, Geheim- und besondere Räume zählen nicht)
    // text: Schild über der Tür (px Schrift, Abstand über der Türmitte), Farben in look.lock
    // Wächter (D4): welche Arena schon einen Kampf verlangt (false = vorläufig Siegel beim Betreten, bis der Boss fertig ist).
    // inside px hinter der Tür beginnt der Kampf, close s Ankündigung, gap Abstand des Bosses zum Spieler beim Auftritt, margin = Kampffläche
    // bis zur Mauer; hp/damage: Faktoren je Dungeon-Stufe auf die Grundwerte des Wächters; je schon geholtem Siegel + sealHp / sealDamage
    arenaBoss: { on: { varkalon: true, mortheos: true, thalvyr: false, zwillinge: false }, inside: 130, close: 1.2, gap: 350, margin: 50,
      levels: [{ hp: 800, damage: 40 }], sealHp: 0.12, sealDamage: 0.06 },
    arenaLock: { on: true, rooms: ['kampf'], font: 18, lift: 54 },
    // Gegner im Gang (D2e): Seitenversatz je Gegner bis lane × halbe freie Gangbreite neben der Wegmitte (fächert auf statt Gänsemarsch)
    lane: 1,
    // Aufdecken (D2f): Umkreis in Kacheln um den Spieler (mit freier Sicht), betretene Räume ganz
    reveal: { radius: 6 },
    // Boden in Bildkacheln (D2f, Plan Abschnitt 3 Punkt 7): chunk px je Bild, höchstens cacheMax im Speicher (zuletzt benutzte bleiben),
    // je Bild prefetch fehlende Nachbarbilder im Voraus; intro s Einblendung beim Betreten (Kartenaufbau dahinter)
    render: { chunk: 256, cacheMax: 192, prefetch: 1, intro: 0.9 },
    // Kleine Karte (HUD oben rechts, px bei Größe 1) und große Karte (M); Farben je Kachelart, nur Aufgedecktes
    mini: { size: 196, tilePx: 4, top: 60, right: 12, narrowW: 720, narrowRight: 64, border: '#5e4d34', back: 'rgba(8,6,4,0.78)' },
    bigMap: { minZoom: 1, maxZoom: 8, padSpeed: 900, wheel: 1.15 },
    mapColors: { floor: '#8a7a5c', corridor: '#6b5d45', wall: '#2b241b', 2: '#8fc8f0', 3: '#f4ead2', 4: '#7a6850', 5: '#4a7fa8', open: '#9a6a52', player: '#ffffff', outline: '#0b0907', start: '#e8d8a8' },
    // Lauf (D2g, Plan Abschnitt 1): Wiederbelebungen (der nächste Tod danach beendet den Lauf), Siegel für das Siegeltor
    run: { lives: 3, seals: 4 },
    // Einfacher Look für D2 (Sandstein, versunken); D2f ersetzt den Boden durch Bildkacheln, D3 bringt den Look je Flügel
    look: {
      background: '#0b0907', // außerhalb der Karte
      wall: '#120f0c',       // Wandkachel
      wallEdge: '#6e5b3d',   // Kante einer Wand zum Boden (art-director D2f: etwas klarer)
      floor: '#3a3124',      // Boden (Schachbrett mit floorAlt)
      floorAlt: '#3f3528',
      // Arenatür hellblau, Siegeltor warmweiß (Gold nur für Legendär, D2f), rissige Wand (Kachelart → Farbe)
      gates: { 2: '#8fc8f0', 3: '#f4ead2', 4: '#6b5943', 5: '#2e4f6b' },
      gateGlow: { 2: 'rgba(143,200,240,0.35)', 3: 'rgba(244,234,210,0.35)', 5: 'rgba(143,200,240,0.18)' },
      // verschlossene Arenatür (D3a): Gitterstäbe und Schild mit der Zahl der offenen Räume
      lock: { bars: '#a9d3f2', plate: 'rgba(8,10,14,0.82)', border: '#5f8fb5', text: '#e6f2fb' },
      // heller Schein unter dem Helden (D3b Lesbarkeit): warmweißer Verlauf, r in px, alpha in der Mitte (0 = aus)
      heroGlow: { r: 78, rgb: '255,244,222', alpha: 0.2 },
      grout: 'rgba(0,0,0,0.22)',   // Fugen im Boden
      shade: 0.07,                 // Helligkeitsschwankung je Bodenplatte (0…1)
      fog: '#000000',              // nicht betretene Räume
      fogSecret: '#0b0c13',        // Geheimkammer, noch nicht gefunden (wie das Mauerinnere)
      secretEdge: 130,             // px um die Geheimkammer, die ebenfalls verborgen sind
      fogEdge: 56,                 // px, in denen ihr Rand weich ausläuft
      tint: null,
      vignette: 0.35,
      weather: [{ kind: 'cosmic', count: 26, colors: ['#b9b3a2', '#8f97a6'] }], // schwebender Staub (D3b), Menge nach Effektqualität
    },
  };

  // Freigabe für Spieler (wie G.classRelease): false = gesperrt – kein Menüeintrag, kein Zugang. Nur die Vorschau (ungepackte
  // Desktop-Version mit eigenem Testprofil → G.preview.all, Tests → G.preview.dungeon) öffnet ihn. publish.ps1 -DesktopRelease bricht
  // ab, solange hier ein false steht. Freigabe erst mit D8 (Bosse, Stufen, Patchnotes).
  G.dungeonRelease = Object.freeze({ zitadelle: false });
  // Sichtbar (Menüeintrag, Knopf)? Freigegeben oder Vorschau. Die Aeryx-Bedingung prüft js/main.js (dungeonBlocked) je Spielstand.
  G.dungeonVisible = function () {
    const P = G.preview || {};
    return G.dungeonRelease.zitadelle === true || P.all === true || P.dungeon === true;
  };
})();
