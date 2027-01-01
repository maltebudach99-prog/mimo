// Zentrale Spielkonfiguration (reine Daten, keine Logik).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Spielversion (siehe CHANGELOG.md). Wird bei jedem veröffentlichten Patch erhöht:
  // kleine Fixes 0.0 → 0.0.1, neue Inhalte → 0.1, große Updates → 1.0.
  G.VERSION = '0.9';
  // Desktop-Version (Hauptprozess, desktop/package.json), die diese Spieldateien mindestens braucht (seit 0.6 Etappe A Teil 2b).
  // publish.ps1 schreibt den Wert als minDesktop in das Update-Paket MIMO-spieldaten.zip: ältere Desktop-Versionen bekommen dann
  // nur den Hinweis mit Download-Seite statt des Pakets. Nur erhöhen, wenn sich main.js/preload.js/updater.js ändern muss.
  G.MIN_DESKTOP = '0.6.1'; // 0.6.1: Updater-Fix (Antwort ohne Kompression) und „Erneut prüfen“ – 0.6 bekommt den Hinweis zur Download-Seite

  // Impressum und Datenschutz (Adressen der Seiten, z. B. 'impressum.html'). null = Link wird nicht angezeigt.
  // Inhalte liefert der Betreiber selbst – keine Platzhalter veröffentlichen.
  G.legal = Object.freeze({ imprint: 'impressum.html', privacy: 'datenschutz.html', contact: 'kontakt.html' });

  // Download-Seite der Desktop-Version (seit 0.5.1): Ziel von Hinweis und Knopf im Browser (js/ui/desktopHint.js). Relativ, damit sie
  // auch lokal (file://) aufgeht; die Desktop-Version selbst öffnet fest https://mimofantasy.de/download.html (desktop/main.js).
  G.downloadPage = 'download.html';

  G.config = Object.freeze({
    gameId: 'magierballerung', // interne Spiel-ID (Spielstände!) – bleibt trotz Umbenennung zu MIMO unverändert
    gameTitle: 'MIMO',
    siteUrl: 'https://mimofantasy.de/',

    loop: Object.freeze({
      tickRate: 60,        // Logik-Updates pro Sekunde (fester Zeitschritt)
      maxFrameTime: 0.25,  // Längster Frame in Sekunden, der verarbeitet wird (verhindert "Todesspirale")
    }),

    render: Object.freeze({
      maxPixelRatio: 2,
      backgroundColor: '#0d1117',
    }),

    world: Object.freeze({
      width: 4096,
      height: 4096,
      tileSize: 64,
      colors: Object.freeze({
        base: '#3d6b35',
        variant: '#457a3c',
        border: '#1b2a17',
      }),
    }),

    camera: Object.freeze({
      followSharpness: 8, // Höher = Kamera folgt schneller
    }),

    // Klassenunabhängige Spielerwerte. Tempo, Leben usw. stehen in js/data/classes.js.
    player: Object.freeze({
      radius: 16,
      color: '#c9ccd1',   // Aussehen, solange noch keine Klasse gewählt ist
      outline: '#3a3f46',
      noManaHintInterval: 0.8, // Sekunden zwischen "Kein Mana!"-Hinweisen
      // Schadensreduktion durch Rüstung: rüstung / (rüstung + armorConstant)
      // → Magier (2) ≈ 8 %, Waldläufer (5) ≈ 19 %, Krieger (12) ≈ 35 %
      armorConstant: 22,
    }),

    combat: Object.freeze({
      maxProjectiles: 256,
      maxEffects: 64,
      maxDamageNumbers: 96,
      // 0.7: Treffer auf denselben Gegner innerhalb dieser Zeit (s) zu einer Zahl zusammenfassen (nur Anzeige)
      damageNumberMerge: 0.35,
      // höchstens so viele Schadenszahlen gleichzeitig; Krit-Zahlen dürfen bis critExtra darüber (Warnungen bleiben sichtbar)
      damageNumberCap: 14,
      damageNumberCritExtra: 6,
      // Schadenszahlen näher als so viele Pixel an der Spielfigur werden blasser (Deckkraft), Warnungen in der Mitte bleiben lesbar
      damageNumberNearFade: 150,
      damageNumberNearAlpha: 0.22,
    }),

    save: Object.freeze({
      storageKey: 'magierballerung.save',       // Speicherschlüssel nie ändern (Spielstände der Spieler)
      backupKey: 'magierballerung.save.backup',
      // Ab 0.4: Platz 1 = die beiden Schlüssel oben (unverändert). Alle Schlüssel stehen in datenschutz.html, Abschnitt 5.
      // pre06Key (ab 0.6): einmalige Sicherung des Platzes im Format 19 oder älter (0.5.1), bevor 0.6 ihn zum ersten Mal schreibt
      // pre08Key (ab 0.8): einmalige Sicherung des Platzes im Format 20 bis 22 (0.6 bis 0.7.1), bevor 0.8 ihn zum ersten Mal schreibt
      // pre09Key (ab 0.9): einmalige Sicherung des Platzes im Format 23 (0.8), bevor 0.9 ihn zum ersten Mal schreibt
      // pre010Key (ab 0.10): einmalige Sicherung des Platzes im Format 24 (0.9), bevor 0.10 ihn zum ersten Mal schreibt
      slotKeys: Object.freeze([
        Object.freeze({ storageKey: 'magierballerung.save', backupKey: 'magierballerung.save.backup', pre06Key: 'magierballerung.save.pre06', pre08Key: 'magierballerung.save.pre08', pre09Key: 'magierballerung.save.pre09', pre010Key: 'magierballerung.save.pre010' }),
        Object.freeze({ storageKey: 'magierballerung.save.2', backupKey: 'magierballerung.save.2.backup', pre06Key: 'magierballerung.save.2.pre06', pre08Key: 'magierballerung.save.2.pre08', pre09Key: 'magierballerung.save.2.pre09', pre010Key: 'magierballerung.save.2.pre010' }),
        Object.freeze({ storageKey: 'magierballerung.save.3', backupKey: 'magierballerung.save.3.backup', pre06Key: 'magierballerung.save.3.pre06', pre08Key: 'magierballerung.save.3.pre08', pre09Key: 'magierballerung.save.3.pre09', pre010Key: 'magierballerung.save.3.pre010' }),
      ]),
      preBackupKey: 'magierballerung.save.pre04', // einmalige Sicherung von Platz 1 vor dem ersten Schreiben durch 0.4
      slotsKey: 'magierballerung.slots',          // gewählter Platz, Merker für die einmalige Sicherung
      globalKey: 'magierballerung.global',        // Einstellungen, Rangliste, gesehene Patchnotes (für alle Plätze)
      autosaveIntervalMs: 30000,
      exportFilePrefix: 'mimo-spielstand',       // nur der Name der Download-Datei (0.3.3: vorher magierballerung-spielstand)
    }),
  });
})();
