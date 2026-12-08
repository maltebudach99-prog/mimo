# Desktop-Version – interner Test (0.5 Etappe D, 08.12.2026)

**Ergebnis:** Das Spiel läuft als Electron-Programm ohne jede Änderung an der Spiellogik. Gleiche Leistung wie im Browser, Speichern und
Import aus dem Browser funktionieren mit allen geprüften Ständen. Nichts veröffentlicht, kein Installer, kein GitHub-Release.

## Starten (für den Nutzer)
Einmalig im Ordner `desktop/` die Pakete holen (lädt Electron, ca. 360 MB, nur lokal):
```
cd desktop
npm install
```
Danach jedes Mal:
```
cd desktop
npm start
```
**Ohne Terminal:** einmal `powershell -ExecutionPolicy Bypass -File desktop\verknuepfung-erstellen.ps1` → Verknüpfung „MIMO“ auf dem
Desktop (Ziel `desktop\node_modules\electron\dist\electron.exe`, Argument = Ordner `desktop`, Symbol `desktop\icon.ico`, kein
Konsolenfenster; mehrfach ausführbar, überschreibt nur die eigene `MIMO.lnk`). **Das ist nur für den lokalen Test.** Für Spieler legt ab
0.5.1 der Installer (electron-builder, nsis) Desktop- und Startmenü-Verknüpfung mit demselben `icon.ico` an.
App-Symbol: `desktop\icon.ico` (16–256 px) entsteht mit `desktop\icon-erstellen.ps1` aus `assets/icon-512.png` (Bordmittel, kein Download);
gesetzt als Fenster-/Taskleisten-Symbol in `desktop/main.js`. art-director: ab 48 px gut, 32 px bedingt, 24 grenzwertig, 16 px nicht
lesbar → Vorschlag vereinfachte Kleinfassung für 16/24/32/48 (goldene Scheibe mit Loch + orangener Punkt auf dunkler runder Fläche
`#0d1118`, Gold `#ffd23f`, Punkt `#ff823c`): `Ausgaben/0.5-d-icon-kleinfassung-vorschlag.png` – **freigegeben und eingebaut
(08.12.2026):** `icon-erstellen.ps1` zeichnet 16/24/32/48 px direkt aufs Pixelraster, ab 64 px bleibt das Spielsymbol (`Ausgaben/0.5-d-icon-final.png`).

Der Spielstand der Desktop-Version liegt getrennt vom Browser (eigener localStorage). Übernehmen: im Browser „Spielstand exportieren →
Als Datei herunterladen“, in der Desktop-Version „Spielstand importieren → Datei wählen“.
Sicherungsdateien: `%APPDATA%\MIMO\Sicherungen\platz-1.mbsave` (bzw. 2, 3) und `platz-1.vorher.mbsave`.
Tasten: F11 = Vollbild; im Pausenmenü „Vollbild an/aus“ und „Spiel beenden“, im Titel „Spiel beenden“.

## Aufbau
- `desktop/package.json` (Electron **45.6.1**, aktuelle stabile Version am 08.12.2026, `package-lock.json` liegt dabei), `desktop/main.js`,
  `desktop/preload.js`, `desktop/.gitignore`. Das Spiel lädt unverändert `../index.html` per `file://`.
- **Sicherheit:** `contextIsolation` an, `nodeIntegration` aus, `sandbox` an, `webSecurity` an; IPC nur vom Hauptframe des Spiels
  (`fromGame`); Navigation weg vom Spiel, neue Fenster und `<webview>` gesperrt; **Netzwerk komplett blockiert** (nur `file:` aus dem
  Spielordner, `data:`, `blob:`); Berechtigungen nur Zwischenablage (Export kopieren) und Vollbild; keine Menüleiste (keine Browser-Kürzel);
  nur eine Instanz (zwei Fenster würden sich den localStorage teilen). Impressum/Datenschutz/Kontakt öffnen im Standardbrowser auf
  mimofantasy.de. Prüfschalter (`--profil`, `--groesse`, `--vollbild`, `--pruefung`, `--ausgabe`, `--bild`, `--beenden`) und
  Entwicklerwerkzeuge (Strg+Umschalt+I) nur ungepackt.
- **Brücke ins Spiel** (`js/core/platform.js`): preload stellt `window.mimoDesktop` (platform, quit, toggleFullscreen, writeBackup) bereit.
  Im Spiel `G.platform` = `'desktop'`/`'web'`, `G.desktop` (im Browser `null`), `G.applyPlatform()` zeigt Elemente mit
  `data-platform="desktop"` bzw. später `"web"` (Download-Hinweis 0.5.1). Texte `desktop.quit`, `desktop.fullscreen` über `G.t()`.
- **Sicherungsdatei:** beim Ereignis `saved` → `saveManager.exportString()` (vorhandener `.mbsave`-Export, kein zweites Format);
  Autosaves höchstens alle 60 s, bewusstes Speichern/Schließen/Ausblenden/Klassenwahl/Import sofort; schreibt erst `.tmp`, dann
  umbenennen; `.vorher`-Kopie höchstens stündlich. Gesperrte Plätze (neuerer Stand) erzeugen keine Datei (geprüft).
- **publish.ps1:** `node_modules`, `dist`, `out` werden jetzt in **jeder Tiefe** übersprungen (vorher nur oben). `desktop/` (Quelltext,
  ca. 20 KB) geht auf den Patch-Branch.

### Stört `desktop/` beim Release auf main/GitHub Pages?
Nein. GitHub Pages liefert den Ordner als statische Dateien aus (`https://mimofantasy.de/desktop/main.js` wäre abrufbar), das Spiel
lädt ihn nie, und es stehen keine Geheimnisse darin. `.nojekyll` ist vorhanden, Jekyll baut nichts. Die einzigen Kosten: ca. 20 KB
mehr im Repository. `node_modules/` (360 MB) wird von `publish.ps1` nie hochgeladen (GitHub würde Dateien > 100 MB ohnehin ablehnen).
Wer es sauberer will: `desktop/` in 0.5.1 zusätzlich beim Release nach `main` ausnehmen. Nicht nötig.

## Prüfpunkte
| Punkt | Ergebnis |
|---|---|
| Fenster 1280×800 (Steam Deck) | ✔ alles sichtbar, kein Scrollbalken. Pausenmenü bekam durch die 2 neuen Knöpfe einen Scrollbalken → Vollbild + Beenden in **einer Zeile** (halbe Breite), jetzt ohne |
| 1920×1080 (Vollbild) | ✔ Vollbild per F11 und per Pausenmenü (1280×800 → 1920×1080 → zurück, gemessen) |
| Ultrawide | ✔ 21:9 als Fenster 1904×810: Spielfeld füllt die volle Breite, HUD an den Ecken. 2560×1080 nicht prüfbar: Windows begrenzt das Fenster auf die Bildschirmbreite (2 × 1920×1080) |
| Beenden-Knopf | ✔ Titel („Spiel beenden“, Symbol Tür) und Pausenmenü (speichert vorher); im Browser unsichtbar (Test `title`) |
| Kein Fernzugriff | ✔ `fetch('https://…')` blockiert; Datei außerhalb des Spielordners blockiert; `require`/`process` im Spiel `undefined` |
| Controller (DualSense) | **nicht getestet** – kein Controller angeschlossen (`navigator.getGamepads()` leer). Gamepad-API in Electron = Chromium wie Edge/Opera, in 0.4 mit DualSense in Opera abgenommen |
| Touch | nicht nötig (laut Auftrag) |

Bilder (art-director: **bestanden**): `Ausgaben/0.5-d-kontaktbogen.png` und Einzelbilder 1:1 `Ausgaben/0.5-d-{titel,pause,kampf}-{1280x800,1920x1080,21zu9}.png`.
Symbol nach art-director nachgebessert (Rahmen + Klinke gold, helle Tür).

### Speichern und Import aus dem Browser (Testprofil, echter Desktop-Spielstand nie berührt)
Import im Spiel über `saveManager.inspectImport`/`importInspected` (derselbe Weg wie „Datei wählen“), danach Export → erneut prüfen.
Alle **18** Stände: Format 10/11/12/13/17 → **18**, Schlüssel `magierballerung.save`, `gameId` `magierballerung`, Zahl der
Legendär-/MIMO-Items erhalten, Export→Import identisch, Sicherungsdatei geschrieben. Die zuletzt geschriebene Datei ließ sich in einem
frischen Profil wieder importieren (Nekromant 78, Sturmgipfel Welle 9, Format 18).

| Stand | Format | Inhalt | Legendär / MIMO |
|---|---|---|---|
| Fixture save-v0.0 | 10 | Magier 12, W7 | 1 / 1 |
| Fixture save-v0.1 | 11 | Nekromant 20, W14 | 1 / 1 |
| Fixture save-v0.2 | 12 | Bestienzähmer 30, W18 | 1 / 1 |
| Fixture save-v0.3-kuenstlich | 13 | Nekromant 78, W17 | 23 / 8 |
| Fixture save-v0.3 (echt) | 13 | Nekromant 9, W15 | 0 / 0 |
| Ausgaben: 3 echte Spielberichte 0.4 | 17 | Waldläufer 54, Magier 154, Magier 117 | 4/6, 60/13, 31/7 |
| Ausgaben: 3 echte Stände 0.3.3/0.4 | 13/17 | Nekromant 9, Magier 10, Waldläufer 28 | 0/0, 1/0, 6/1 |
| Ausgaben: 7 Teststände | 17 | Stufe 78/100, Sturmgipfel | bis 23 / 9 |

Eine Fixture `save-v0.4` gibt es nicht – echte 0.4-Stände liegen nur in `Ausgaben/` (oben enthalten).

### Leistung (Aeryx Phase 3 + 80 Sturmgipfel-Gegner, Effektqualität Hoch, 1280×800, echtes Spiel)
Gleiches Skript in beiden (`Ausgaben/messung/desktop-vergleich.ps1`, `desktop-mess.js`), Zeit für `render()` je Bild, jedes 60. Bild
mit Abgleich wie im Leistungstest; 3 Läufe à 15 s, beide auf der Grafikkarte (ANGLE D3D11, RTX 5060). Rechner nicht ganz ruhig
(Spiele-Client offen, CPU-Last 21–42 %) – gilt für beide gleich.

| | Median | 95 % | fps |
|---|---|---|---|
| Desktop (Electron 45 / Chromium) | **1,6–1,7 ms** | 2,3–2,4 ms | 60,0 |
| Browser (Edge 158, Fenster) | 1,8 ms | 2,4–2,5 ms | 59,3–59,7 |

→ Gleichwertig (Desktop eher minimal schneller, im Rahmen der Schwankung). Einzelne Ausreißer bis ≈ 19 ms in beiden (Aufbau der
Formen-Bilder beim ersten Auftreten). Zum Vergleich: der Leistungstest in `worlds.test` misst ohne Grafikkarte ≈ 10 ms.

## Für den Download-Schritt 0.5.1 (nur geprüft, nichts gebaut)
- **electron-builder** (aktuell 26.18.0) mit Ziel `nsis` (Windows-Installer, Auswahl Installationsordner, Startmenü-Eintrag).
  Spieldateien müssen ins Paket: `extraResources` bzw. `files` mit `../index.html`, `css`, `js`, `assets`, `vendor` → `GAME_DIR` in
  `desktop/main.js` dann auf `process.resourcesPath` umstellen (gepackt), ungepackt bleibt `..`.
- **Größe:** Laufzeit entpackt 358 MB, Spiel 3 MB; als ZIP gemessen 151 MB. Installer (LZMA) erfahrungsgemäß ≈ 90–110 MB, installiert
  ≈ 360 MB. Sparen: `electronLanguages: ['de', 'en-US']` (Sprachdateien 49 MB von 358 MB) → Installer ≈ 80–95 MB.
- **electron-updater** (aktuell 6.8.11) über **GitHub Releases von `mimo`** (`publish: { provider: 'github' }`, Datei `latest.yml` +
  Installer als Release-Anhang). Läuft auch ohne Signatur (Signaturprüfung nur mit `publisherName`). **Wichtig:** Das Update prüft im
  Hauptprozess gegen github.com – die Netzsperre gilt nur für die Spielseite; das bleibt so (Spiel ohne Netz, Updater mit Netz).
  Ablauf in `publish.ps1` später: Release mit Tag `vX.Y-desktop` o. ä. nur auf „Patch hochladen“ + „Ja“.
- **Ohne Code-Signatur (entschieden, kein Geld):** Windows SmartScreen zeigt beim ersten Start „Der Computer wurde durch Windows
  geschützt – Unbekannter Herausgeber“ → „Weitere Informationen → Trotzdem ausführen“. Browser (Edge/Chrome) warnen beim Download evtl.
  „wird selten heruntergeladen“. Die Warnung verschwindet nicht durch Zeit allein zuverlässig (Reputation hängt an Signatur/Downloads).
  Antivirenprogramme schlagen bei unsignierten NSIS-Installern gelegentlich falsch an. → Im Download-Hinweis erklären + nur von
  GitHub/mimofantasy.de laden (laut Beschluss). Optional später: SHA-256-Prüfsumme neben dem Download angeben.
- **Lizenzen mitliefern:** `LICENSE` (Electron, MIT) und `LICENSES.chromium.html` (Chromium und Bibliotheken, 5,6 MB) legt electron-builder
  automatisch ins Programmverzeichnis – nicht entfernen. ALTCHA (`vendor/altcha/LICENSE.txt`, MIT) nur, wenn `vendor/` mitgepackt wird
  (das Spiel selbst braucht es nicht, nur `kontakt.html`). Mitwirkende-Liste im Spiel ggf. um „Electron (MIT), Chromium“ ergänzen.
- **Impressum/Datenschutz (Zeilen, die nötig wären):**
  - Datenschutz neuer Abschnitt „Desktop-Version“: Download über GitHub Releases (GitHub Inc., Server ggf. USA – wie Abschnitt 3);
    **automatische Update-Prüfung** beim Start: das Programm fragt bei GitHub nach einer neuen Version, dabei werden IP-Adresse und
    Programmversion an GitHub übertragen (Rechtsgrundlage berechtigtes Interesse, Art. 6 Abs. 1 lit. f DSGVO; abschaltbar? – entscheiden).
  - Speicherung auf dem eigenen Rechner: Spielstand im Programmordner `%APPDATA%\MIMO` sowie Sicherungskopien `Sicherungen\platz-1..3.mbsave`
    und `platz-n.vorher.mbsave`; nichts wird übertragen; bleiben nach „Platz löschen“/„Zurücksetzen“ liegen, von Hand löschbar
    (Deinstallation entfernt `%APPDATA%\MIMO` nicht automatisch).
  - Impressum: keine Pflichtänderung; optional Satz „gilt auch für die Desktop-Version“.

## Offene Punkte
**0.5.1 (Download):** electron-builder + nsis, Pfad `GAME_DIR` gepackt, Updater + Update-Hinweis im Spiel, Download-Knopf und Hinweis
nur im Browser (`data-platform="web"`, Brücke ist da), Datenschutz-Abschnitt (oben), Lizenzen/Mitwirkende, Release-Regeln und
`publish.ps1` um Desktop-Builds erweitern, Leitlinie 1 in `docs/roadmap.md` anpassen, Fenstergröße merken, App-Symbol (`icon.ico`),
Rückfrage vor „Spiel beenden“ (art-director-Vorschlag, gegen Fehlklick über „Zurücksetzen“; Datenverlust gibt es nicht, es wird gespeichert).
**0.7 (Steam):** Steamworks-Anbindung (z. B. steamworks.js/greenworks: Erfolge aus den Herausforderungen, Steam-Cloud = `.mbsave`-Datei
im Benutzerordner, Overlay braucht ggf. `--in-process-gpu`/Offscreen-Prüfung), Steam Deck/Linux-Build (Proton oder nativ), Controller-
Test DualSense/Xbox/Deck in der Desktop-Version, UI-Skalierung ab 1080p (art-director: HUD 12–13 px klein) und „sicherer Rand“ für
Fernseher/Ultrawide, Ultrawide zeigt mehr Spielfeld (für ein Einzelspieler-Spiel unkritisch, ggf. Sichtbreite deckeln).
