# Fahrplan – MIMO (früher Magierballerung)

Ziel: Bis **Version 1.0** ein fertiges, kleines, hochwertiges Spiel auf **Steam** veröffentlichen, danach ggf. als **App** (Android/iOS).

Stand: 01.01.2027 (0.7, 0.7.1, 0.8 und 0.9 veröffentlicht; Fahrplan vom 10.12.2026: 0.6 Turm + Balance, 0.7 Visual-Overhaul, 0.8 Paladin + Dungeon, 0.9 Klingentänzerin + Demo; am 23.12.2026 geändert: 0.8 Waffen-Update, Paladin + Dungeon → 0.9, Klingentänzerin + Demo → 0.10 (Vorschlag); am 28.12.2026: 0.9 Paladin, 0.10 Dungeon „Versunkene Sonnenzitadelle“, 0.11 Klingentänzerin + Demo; Steam am 23.12.2026 aus 0.7 genommen, frühestens 2027) · Live: Browser 0.5.1 (Tag `web-v0.5.1`) unter https://mimofantasy.de/, Desktop 0.9 „Paladin“ (GitHub Release `v0.9`, 01.01.2027, Commit ff18efc, Speicherformat 24, Repository `mimo`; davor `v0.8`, 28.12.2026, Commit 5497504) · Hotfixes für 0.9 über `patch/0.9.Z` (0.8.Z gibt es nicht mehr) · **in Arbeit: 0.10 Dungeon „Versunkene Sonnenzitadelle“** (seit 01.01.2027, Arbeitsbranch `patch/0.10` von `patch/0.9`; Pläne 0.11–0.12 als Vorschlag)

> Dieser Fahrplan ist eine Richtschnur, kein Vertrag. Inhalte dürfen zwischen Patches verschoben werden. Qualität geht vor Menge: lieber eine Klasse später als eine halbe.

---

## Leitlinien bis 1.0

1. **Browserversion bleibt dauerhaft kostenlos online – auf Stand 0.5** (Beschluss 08.12.2026). Sie ist Dauer-Demo und Werbung; danach
   ändert sie sich nur noch für Download-Hinweis, Download-Knopf und Fehlerbehebungen. Adresse nie ändern (Spielstände im localStorage).
   **Neue Inhalte ab 0.6 gibt es nur in der Desktop-Version** (Electron). Die Desktop-Version ist bis zum Steam-Launch kostenlos,
   zuerst nur für Windows und ohne Code-Signatur (Download über GitHub Releases von `mimo`, Hinweis zur SmartScreen-Warnung).
   Spielstand wechselt über Export/Import (`.mbsave`). Die Steam-Integration (frühestens 2027) baut auf derselben Desktop-Version auf.
2. **Jeder Patch ist spielbar und stabil.** Release-Regeln aus `CLAUDE.md` gelten (Entwicklungs-Branch, Veröffentlichung nur auf „Patch hochladen“).
3. **Alte Spielstände funktionieren immer** – jede Formatänderung mit Migration.
4. **Insgesamt 8 Klassen** bis 1.0 (Beschluss vom 30.11.2026, statt bisher 10) – jede richtig gut, alle mit gleichem Aufbau (Fähigkeiten, 3 Talentbäume, Klassen-Meisterschaft) und hochwertigen Visuals.
5. **Eigene Namen, eigene Optik.** Inspiration von anderen Spielen/Animes ja, übernommene Namen/Figuren nein – wichtig für den kommerziellen Verkauf.
6. **Ab der Art-Direction (0.5)** werden neue Inhalte direkt im neuen Stil gebaut, damit nichts doppelt gezeichnet werden muss.

---

## Klassen

| # | Klasse | Rolle | Patch | Status |
|---|---|---|---|---|
| 1 | Magier | Fernkampf/Zauber | 0.0 | fertig |
| 2 | Krieger | Nahkampf | 0.0 | fertig |
| 3 | Waldläufer | Fernkampf | 0.0 | fertig |
| 4 | Nekromant | Zauber/Beschwörer | 0.1 | fertig |
| 5 | Bestienzähmer | Nahkampf + Bestie | 0.1 | fertig |
| 6 | **Geistfüchsin „Mondschweif“** (Arbeitstitel Neunschweif) | Zauber/Täuscherin | 0.5 | **fertig, wartet auf Release** (Etappe C vom Nutzer abgenommen 08.12.2026: Fähigkeiten, 3 Talentbäume, Meisterschaft) · freigegeben 04.12.2026, Plan `docs/patch-0.5-plan.md`, Entwurf `docs/klassen/neunschweif.md`, Stilprobe der Art-Direction |
| 7 | **Paladin „Sonnenwächter“** | heiliger Nahkampf/Beschützer, Ressource „Glaube“, dunkler Weg „Sonnenfinsternis“ | 0.9 | **✔ veröffentlicht 01.01.2027** (Desktop `v0.9`; `docs/klassen/paladin.md`, `docs/patch-0.9-paladin-plan.md`) |
| 8 | **Klingentänzerin „Wellenklinge“** | schneller Nahkampf, Kombopunkte + Finisher, Holzschnitt-Wasserwellen | 0.11 | Entwurf (`docs/klassen/klingentaenzerin.md`) |

Verteilung: 4 Fernkampf/Zauber, 4 Nahkampf. Gestrichen: Blutmagier, Alchemist, Chronomant (zu viele Zauberer). Alle 3 neuen Klassen entstehen **nach bzw. mit der Art-Direction** – direkt im neuen Stil, nie doppelt zeichnen.

Beim Auswählen neuer Klassen darauf achten, dass sich jede deutlich anders spielt (Fernkampf/Nahkampf, Beschwörer, Unterstützer, Verwandler, Fallen …) und keine Rolle doppelt belegt ist.

---

## Patches

### 0.1 – Neue Klassen & Balance ✔ veröffentlicht am 30.11.2026 (Tag `v0.1`)
- Patchnotes im Spiel
- Nekromant (Schattenbeschwörer) und Bestienzähmer (wilde Klassenbestie)
- Gemeinsame Verbündeten-Logik (`allyAI.js`, `summons.js`)
- Balance: Spieler wird nicht mehr zu schnell zu stark

### 0.2 – Talente ✔ veröffentlicht am 01.12.2026 (Tag `v0.2`)
- ✔ Fähigkeiten steigen automatisch mit der Stufe, Punkte fließen in Talente (Etappe A)
- ✔ Talentsystem: Punkte aus Stufe + Welt-Endbossen (max. 30), 2 Seiten pro Klasse, Speichern/Migration, Menü für Desktop/Handy (Etappe A)
- ✔ Talent-Bausteine (Etappe B): Auslöser, Bedingungen, ~25 Wirkungen, Stapel, Ladeanzeigen, Auren, Fallen, Markierungen/Flüche, eingefroren, Aufladungen, Talent-Fähigkeiten, Verwandlung, Unsichtbarkeit; Schaden über Zeit skaliert mit dem Spielerschaden, Boss-Vorwarnungen nicht mehr abbrechbar
- ✔ Talentbäume Magier, Krieger, Waldläufer: je 3 Bäume, 6 Ebenen, Schlüsselsteine – 135 Talente (Etappe C)
- ✔ Talentbäume Nekromant und Bestienzähmer – 90 Talente, Gegenvorschläge statt „Verbündete mit Leben“ (Etappe D) → alle 5 Klassen, 225 Talente
- ✔ Balance-Durchgang (Etappe F): Ränge alle 7 statt 6 Stufen (wie 0.1 erst mit Stufe 46 voll), Gegnerleben pro Welle +14 % statt +13 %; Messung gegen 0.1 in `docs/patch-0.2-plan.md` (4.1). Feinjustierung nach Spieltests über `js/data/balance.js`
- Details: `docs/talentkatalog-0.2.md`, `docs/patch-0.2-plan.md`
- Verschoben nach 0.3 (Beschluss 30.11.2026): Klassen-Meisterschaft, Verbündete mit Leben, 3. Talentseite

### 0.3 – Klassen-Meisterschaft & Grundlagen für Steam (keine neue Klasse) – ✔ veröffentlicht 01.12.2026 (Tag `v0.3`)
- ✔ **Klassen-Meisterschaft** mit Noten D–S, Meisterschafts-Stufen, Marken, Saisons (4 Wochen), Abzeichen, Klassentiteln und Marken-Laden (Boni bis +5 %, 3. Talentseite)
- ✔ **Verbündete mit Leben:** Gegner greifen Diener/Bestien an (Bosse weiter den Spieler); die 9 ursprünglichen Bestien-/Diener-Talente aus dem Katalog sind zurück
- ✔ **Mehrsprachigkeit (Grundlage):** Anzeige, Menüs und Meldungen über `G.t()` / `js/data/lang/de.js`, Deutsch bleibt Standard; Datendateien folgen bereichsweise
- ✔ Speicherstand-Export/-Import als `.mbsave` (Prüfsumme, Vorschau, Sicherung) – taugt als Steam-Speicherdatei
- ✔ Balance nach Spieltest: Wellen-Versatz je Welt (kein Absturz beim Weltwechsel), gefährlichere Standardgegner; Nachjustieren nach dem nächsten Spieltest über `js/data/balance.js`
- Details: `docs/patch-0.3-plan.md`

### 0.3.1 – Balance-Hotfix – ✔ veröffentlicht 01.12.2026 (Tag `v0.3.1`)
- ✔ Legendäre Items seltener (Ziel ca. 1 pro 10 Wellen; Gegner-Gewichte ×0,35, Welt-Bonus Legendär ×1), Kistenpreise Holz-/Legendäre Truhe angehoben
- ✔ Gegner zäher (`balance.js` Leben ×1,2, Schaden ×1,15), Heilkugel 15 % statt 20 %
- Grundlage: Spieltest-Feedback 0.3 (Abschnitt 1c, umgesetzt; Datei `docs/feedback-0.4.md` am 04.12.2026 gelöscht)

### 0.3.2 – Hotfix „Mehr Druck“ – ✔ veröffentlicht 01.12.2026 (Tag `v0.3.2`)
- ✔ Standardgegner +35 % Tempo und +0,5 % pro Welle (Deckel 90 % der langsamsten Klasse), Nahkampf-Reichweite +50 %
- ✔ Mehr Gegner gleichzeitig (28 + 1,5/Welle, max. 80), schnelleres Erscheinen, Umzingelung ab Welle 4
- ✔ Heilung am Wellenende 10 % statt 25 %; Gegnerschaden unverändert

### 0.3.3 – Umzug nach mimofantasy.de & Name „MIMO“ (keine Spieländerungen) – ✔ veröffentlicht 02.12.2026 (Tag `v0.3.3`, Repository `mimo`)
- ✔ Neues Repository `mimo` mit Custom Domain https://mimofantasy.de/; alte Adresse ist Umzugsseite (Spielstand-Übergabe per Adress-Fragment oder Datei)
- ✔ Sichtbarer Name „MIMO“ (Titel, Linkvorschau, Manifest, Vorschaubild), Speicherschlüssel unverändert
- ✔ Impressum, Datenschutzerklärung, Kontaktformular (Formdall, ALTCHA selbst ausgeliefert)
- Altes Repository `magierballerung` einige Monate als Umzugsseite behalten, danach nur mit Zustimmung archivieren

### 0.4 – Controller & neue Welt (keine neue Klasse) – ✔ veröffentlicht 04.12.2026 (Tag `v0.4`, Repository `mimo`)
- Plan: `docs/patch-0.4-plan.md` (Etappen 0, A–E; freigegeben 02.12.2026; alle Etappen fertig). Sperre am 04.12.2026 aufgehoben, Test mit dem echten Spielstand nach 0.5 verschoben. Zusätzlich: MIMO-Dimension als Endgame (Wachstum je Welle)
- **Titelbildschirm** mit 3 Spielstand-Plätzen und Charaktervorschau (Etappe 0)
- **Ultimative** als 4. Wahl auf Ebene 6 der Talentbäume, neu: Kriegsbanner und Jagdmond (Etappe A)
- Neue Welt **Sturmgipfel** kommt VOR die MIMO-Dimension (Entwurf: `docs/welten/sturmgipfel.md`)
- **Controller-Steuerung**, Menüs komplett per Controller bedienbar, Tasten frei belegbar (geprüfte Geräte: siehe Patchnotes; Steam Deck/Xbox nicht zugesagt)
- Neue Welt mit eigenen Gegnern und Bossen

### 0.5 – Geistfüchsin „Mondschweif“ (Stilprobe) & Desktop-Version – ✔ veröffentlicht 09.12.2026 (Tag `v0.5`, Repository `mimo`)
- Plan: `docs/patch-0.5-plan.md` (freigegeben 04.12.2026)
- **Geistfüchsin „Mondschweif“** (Arbeitstitel Neunschweif, Klasse 6) als Stilprobe der Art-Direction – erste Klasse im neuen Stil
- **Desktop-Version** (Electron, interner Test) – ✔ Etappe D, vom Nutzer abgenommen 08.12.2026 (`docs/desktop-test-0.5.md`); Verteilung an Spieler erst in 0.5.1
- **Art-Direction festlegen:** Stil, Farbpalette, Figuren-Proportionen, UI-Stil – als Vorlage für alles Weitere (Grundlage steht bereits: `docs/art-direction.md` – Draufsicht, Anime-Proportionen, bedrohliche Monster, Stimmungskurve der Welten)
- **Elite-Varianten** normaler Gegner (Zusatzeigenschaften) – Beschluss 02.12.2026, Ideen: `docs/ideen-0.5.md`
- **Test mit dem weit gespielten echten Spielstand des Nutzers** (aus 0.4 verschoben, Beschluss 04.12.2026): `.mbsave` nach `Ausgaben/`, anonymisierte Fixture `tests/fixtures/save-v0.3-nutzer.js` + Test in `release.test`
  – Ersatz bis dahin: echter 0.4-Stand eines Mitspielers (Waldläufer 28, alle 7 Endbosse) als `tests/fixtures/save-v0.4.js` (Etappe E Teil 1)
- Turm → 0.6 verschoben (Beschluss 04.12.2026)
- **Letzte Browser-Version mit neuen Inhalten:** 0.5 (Beschluss 08.12.2026, Leitlinie 1); danach nur noch Download-Hinweis und Fehlerbehebungen (0.5.1)

### 0.5.1 – Download der Desktop-Version – ✔ veröffentlicht 09.12.2026 (Desktop: GitHub Release `v0.5.1`, Browser: Tag `web-v0.5.1`, Repository `mimo`)
- **Download-Knopf + gut sichtbarer Hinweis** im Browser (Titelbildschirm, nur `data-platform="web"`, Texte über `G.t()`): Browser bleibt
  auf Stand 0.5 spielbar, neue Inhalte nur in der Desktop-Version; Spielstand mitnehmen über „Spielstand exportieren → in der
  Desktop-Version importieren“; Download nur von GitHub/mimofantasy.de; SmartScreen „unbekannter Herausgeber“ → „Weitere Informationen →
  Trotzdem ausführen“ (keine Code-Signatur, Beschluss 08.12.2026)
- **ZIP statt Installer (Smart App Control, keine Signatur)** – Beschluss 09.12.2026: Smart App Control blockiert unsignierte Installer
  und veränderte Programmdateien; ausgeliefert wird ein ZIP mit unveränderter `electron.exe` (als `MIMO.exe`), Verknüpfungen legt das Spiel
  beim ersten Start auf Wunsch an. **Hinweis auf neue Versionen** statt Auto-Update (GitHub `/releases/latest`, Knopf zur Download-Seite,
  abschaltbar). `publish.ps1 -DesktopRelease` baut ZIP + SHA-256 (Browser = eingefroren auf `main`/Tag v0.5, Desktop = neue Versionen)
- Rückfrage vor „Spiel beenden“ (Desktop)
- Rechtliches: Datenschutz-Abschnitt Desktop (Update-Prüfung, Sicherungsdateien), Impressum um Download; Lizenzen (Electron/Chromium,
  ALTCHA) mitliefern. Details: `docs/desktop-test-0.5.md`

### 0.6 – Der Turm der 100 Prüfungen & Spiel-Balance (nur Desktop-Version) – ✔ veröffentlicht 23.12.2026 (Desktop: GitHub Release `v0.6`, Commit 0412d93; Browser unverändert 0.5.1)
Neufassung 10.12.2026 (Plan `docs/patch-0.6-plan.md`, Umsetzungsplan `docs/turm.md`, Idee des Nutzers `docs/turm-idee-nutzer.md`):
**nur Turm + Spiel-Balance, dafür soll der Turm richtig gut werden.** Alles andere wanderte nach 0.7 (Tabelle „Was aus 0.6 herausfällt“).
- **Turm „Der Turm der 100 Prüfungen“** – Beschluss `docs/beschluss-turm-dungeons.md`, Entscheidungen 10.12.2026: Hardcore (jeder Lauf ab
  Ebene 1, Tod = raus, 3 Versuche mit Aufladung, Schließen/Neuladen = Tod, zurückgestellte Uhr abfangen), Zugang ab Sturmgipfel, eigene
  Figur mit eigener Ausrüstung, 10 Bereiche à 10 Ebenen als Innenräume mit eigenen Namen, je Bereich 4 eigene normale Gegner (40) +
  10 eigene Bosse (Phasen-System), Bereichs-Loot + Turmsiegel (getrennt von Glüglü), Turmshop (Heiltränke, 3–4 Kampf-Buffs nur im Turm,
  Turm-Ausrüstung, seltene Materialien, Kosmetik nur Titel/Abzeichen/Rahmen), Turm-Übersicht, Rangliste lokal je Klasse (online erst mit
  Steam). Neue Gegner direkt im neuen Stil (Stilprobe für den Visual-Overhaul). Etappen 0, S, T1–T7, A, F (Plan).
- **Spiel-Balance Hauptspiel** (Etappe S): Befunde aus `docs/balance-befund-0.5.md`, Spielstände der Mitspieler, Krieger/Duo, Glutkern-Folgen
- **Endspiel überarbeiten** (Beschluss 08.12.2026, Befund `docs/balance-befund-0.5.md` Punkt d): Ziel für Glüglü im Endspiel, Prestige
  attraktiver machen (niemand nutzt es, auch nicht mit Stufe 117/154) – Turm-Händler + Turmsiegel als neues Endspiel-Ziel
- **Auto-Update der Spieldateien** (Beschluss 09.12.2026, bleibt in 0.6 laut Entscheidung 6 vom 10.12.2026, Etappe A): die Desktop-Version
  tauscht selbst nur `resources/game` (Daten, keine Programmdatei – bleibt mit Smart App Control vereinbar), mit Prüfsumme, Sicherung vorher
  und Rückfrage; ersetzt den Hinweis „Neue Version verfügbar“ für Updates ohne neue Electron-Version
- Wartung: `npm audit` / Installationsskripte in `desktop/` (Etappe 0)
- **Bei dir (kein Code):** Steamworks-Konto anlegen (Woche ab 14.12.2026); Kontakt-Mail vor der Shopseite (0.7)

### 0.7 – Neuer Look (Visual-Overhaul, nur Desktop-Version) – ✔ veröffentlicht 26.12.2026 (Desktop: GitHub Release `v0.7`, Commit 6774608; Browser unverändert 0.5.1)
Plan: `docs/patch-0.7-plan.md` (kleine Etappen, je einzeln spielbar und mit Bildern zum Abnehmen; Trefferflächen und Balance bleiben gleich,
Leistung vorher/nachher). Arbeitsbranch `patch/0.7`; Desktop-Hotfixes 0.6.Z laufen daneben (`CLAUDE.md`, `docs/technik.md` Abschnitt 10).
- **Etappe 0** (23.12.2026): 0.7 angelegt, Weg für Desktop-Hotfixes (`publish.ps1`, Formatregel), Plan geschrieben
- **F1 Magier** (23.12.2026): eingebaut (Spiel, Titel, Klassenwahl, Inventar), Runde 2 mit ruhigeren MIMO-Effekten, Gold nur Legendär,
  Angriffsbewegung – ✔ abgenommen (23.12.2026)
- **F2 Magier-Effekte und Drops** (23.12.2026): eingebaut – Magier-Feuer gold-weiß, Eisnova-Splitterkranz, dunkle Konturen, eigene
  Zauber aller Klassen unter den Gegnerwarnungen, Beute neu (Normal ohne Säule, Legendär Strahlenkranz, MIMO türkis-weiß mit Doppelring
  und Splittern) – ✔ abgenommen (23.12.2026). **MIMO türkis-weiß** (Beschluss 23.12.2026): in F2 nur die Beute am Boden, Symbole/Inventar/Kisten/
  Texte in M2. Regler „Deckkraft eigener Effekte“ wird nicht gebaut (Beschluss 23.12.2026). Offen: Leistungstest `worlds` reißt 12 ms
  auch ohne F2 – Ursache vor dem 0.7-Release klären
- **F2b Nachbesserung** (23.12.2026): Schadenszahlen im Gedränge zusammengefasst und begrenzt, MIMO-Beute in dunklen Welten kräftiger,
  Säulen auf Eis kräftiger, Namen dicht liegender Beute nicht übereinander, Magier-Feuer mit Flammenzungen statt Ringen, Zaubergeschoss-
  Einschlag als Funkenstern – wartet auf Abnahme
- **Desktop-Hotfix 0.6.1 veröffentlicht** (24.12.2026, GitHub Release `v0.6.1`, Commit 23eeae6 auf patch/0.6.1, alles auch in patch/0.7): Todesangriff je Turm-Boss mit eigenem Warnzeichen,
  Mindestanteil angekündigter Boss-Treffer, Fußvolk im Turm, Rast-Knopf „Weiter“, Effektname goldener Turm-Unikate.
  Nacharbeit Fußvolk (24.12.2026, patch/0.6.1 und patch/0.7): im ersten Bereich kommt Fußvolk erst im letzten Schub (Bot: Mittel 1,6 Ebenen unter „ohne Fußvolk“)
  „Patch hochladen“ 24.12.2026: Version 0.6.1 gesetzt, erste Vorabversion v0.6.1 angelegt – Updatetest des Nutzers fehlgeschlagen (0.6 lädt 0.6.1 nicht:
  GitHub schickt gzip, `_netFetch` verglich gepackte mit entpackter Größe). **Updater-Fix** (patch/0.6.1 und patch/0.7): Abfrage ohne Kompression,
  Größenvergleich nur unkomprimiert, Zeile + Knopf „Erneut prüfen“ in den Einstellungen, `G.MIN_DESKTOP` 0.6.1 (0.6-Spieler laden 0.6.1 einmal von der
  Download-Seite). Echt geprüft: Electron gegen GitHub neu 10/10, alt 0/4; gepackter Testbau als 0.6.0 → Update von GitHub, Neustart, Spielstand gleich.
  Vorabversion v0.6.1 ersetzt (Zustimmung des Nutzers), Test A (neues ZIP) und B (Umstieg von 0.6, Spielstand bleibt) vom Nutzer bestanden,
  freigegeben 24.12.2026 ✔ – Download auf mimofantasy.de liefert v0.6.1. Weitere 0.6.Z nur bei Bedarf (Basis dann `v0.6.1`).
- **F3 Krieger:** Figur, Fähigkeiten-Effekte und Titelfigur im Spiel (24.12.2026 nachts, patch/0.7) – ✔ abgenommen (24.12.2026)
- **F4 Waldläufer:** Figur, Titelfigur und Effekte im Spiel (24.12.2026 nachts, patch/0.7) – ✔ abgenommen (24.12.2026)
- **F5 Nekromant:** Figur, Titelfigur, Effekte und Markierung der Schattendiener im Spiel (24.12.2026 nachts, patch/0.7) – ✔ abgenommen (24.12.2026)
- **F6 Bestienzähmer:** Figur, Titelfigur, Effekte und Bestienform im Spiel (24.12.2026 nachts, patch/0.7) – ✔ abgenommen (24.12.2026)
- **F7 Geistfüchsin:** an den neuen Look angeglichen, Titelfigur von vorn, Eisring vom Verbündeten-Ring getrennt (24.12.2026 nachts, patch/0.7) – ✔ abgenommen (24.12.2026)
- **F8 Begleiter:** alle fünf neu in der Draufsicht, eine Zeichnung für Spiel und Menü (24.12.2026 nachts, patch/0.7) – ✔ abgenommen (24.12.2026)
- **G1 Normale Gegner:** Verzauberter Wald, Vulkan, Eisreich, Schattenreich neu gezeichnet (24 Gegner; 24.12.2026 nachts, patch/0.7). Minotaurus nachgezogen (Entscheidung des Nutzers 24.12.2026: neuer Look nach Vorlage 3, Doppelaxt, dunkles Fell; 25 Gegner) – ✔ abgenommen samt Minotaurus (24.12.2026)
- **G2 Teil 1 Mini-Bosse:** Riesentroll, Spinnenkönigin und Ork-Kriegsherr neu gezeichnet (Vorlage 6; 24.12.2026 abends, patch/0.7) – ✔ abgenommen (24.12.2026). Turm-Mini-Bosse und Bosse unverändert; im Turm geliehene Hauptwelten-Mini-Bosse haben den neuen Look
- **G2 Teil 2 Entfesselte:** je Eigenschaft ein Zusatz auf allen Gegnern gleich (Windstreifen, vier Schildplatten je Viertel Schild, Risse – heiß beim Rasen, glühender Kern, gerader Spalt mit versetzten Hälften, aufsteigende Pluszeichen; Vorlagen 7–9), Doppelring und Symbol bleiben, vorgebacken (24.12.2026 abends, patch/0.7) – ✔ abgenommen (24.12.2026); Nachbesserung: Windstreifen bei „schnell“ länger und kräftiger
- **G2 Teil 3 Eingefrorene Gegner:** eckiger Eisblock (6 Ecken bei kleinen, 8 bei großen Gegnern) mit dunkler Unterkontur, heller Kante und drei Facetten statt hellem Kreis – auf Schnee und Eis lesbar, anders als der Eisring (verlangsamt) und der Verbündeten-Ring; Befund 0.5 Nr. 5.2 erledigt (24.12.2026 abends, patch/0.7) – ✔ abgenommen (24.12.2026)
- **Figuren** (Visual-Overhaul Teil 1, aus 0.6 verschoben 10.12.2026): eigene Silhouetten der 6 Klassen nach Vorlage des Nutzers
  (22.12.2026), Magier zuerst, Titelfiguren, Begleiter: `docs/figuren-optik-0.7.md`
- **Gegner und Effekte**: normale Gegner, Mini-Bosse, Entfesselte, Kampfeffekte, Item-Drops (Vorlagen in `docs/figuren-optik-0.7.md`)
- **Welten samt Bossen** (Visual-Overhaul Teil 2): Steckbriefe der 7 Welten in `docs/welten-optik-0.7.md` (Vorlage des Nutzers,
  an Stilblatt angepasst, 13.12.2026). **Bosse der Hauptwelten überarbeiten** (Wunsch Nutzer 17.12.2026, „Alle Bosse“; beschlossene
  Steckbriefe `docs/welt-bosse-ideen.md`, Reihenfolge Aeryx → Waldgeist → Frostriese → Drache → Knochenkönig → Kristallwächter → MIMO-Wächter,
  vorher Vulkan und MIMO-Dimension als Optik-Stilprobe): nach den
  Boss-Regeln in `docs/turm.md` 6e, mit den Bausteinen aus T4 (Signatur-Mechanik, ≥ 6 Fähigkeiten, neue Dinge je Phase, Raum spielt mit,
  Kombos, Bewegung), je Welt zusammen mit ihrer Optik. Aeryx ist Vorbild und wird nur behutsam ergänzt. Kein Speicherbezug (Trophäen,
  Erstsiege, Talentpunkte bleiben).
  - **WO1 Vulkanische Hölle – nur Optik** (24.12.2026 abends, patch/0.7): Basaltboden (Mittel 14 %) mit wenigen glimmenden Fugen, Lavastrom,
    schwarzes Gestein und Krater am Rand außerhalb des Spielfelds (Kamera zeigt 176 px darüber hinaus, Weltgröße gleich), Deko flach und matt,
    alles beim Weltwechsel vorgezeichnet; Wellen, Gegner und Dämonendrache unverändert – Weltenstil freigegeben 24.12.2026 (Nachbesserung: Basalt wärmer, mehr glimmende Risse)
  - **WO2 MIMO-Dimension – nur Optik** (24.12.2026 nachts, patch/0.7): ruhige, fast schwarzviolette Plattenmitte (Mittel 7 %) mit Glasplatten,
    kühlen Goldlinien und blassen Runenkreisen; am Rand außerhalb des Felds All mit Nebel, Energieströmen (Cyan, Magenta), schwebenden Inseln
    mit Kristallen und Portalen an den Ecken; Sternenstaub statt Regenbogen (kein Rot/Orange mehr); MIMO-Wächter unverändert – Weltenstil freigegeben 24.12.2026 (Nachbesserung: Glasplatten und Runenkreise deutlicher)
  - **WB0 Bausteine der Welt-Bosse** (24.12.2026, patch/0.7): Boss-Gelände der Hauptwelt nur im Bosskampf (`js/systems/bossArena.js`, über das
    Hindernis-System: Kollision und Deckung gegen Geschosse, abgeräumt bei Sieg, Tod, Weltwechsel und Laden), `bossKit` in der Hauptwelt, Beiname vorn
    im Lebensbalken, ab der 2. Begegnung je Phase eine Fähigkeit der nächsten Phase früher; noch kein Boss nutzt sie (ab WB1 Aeryx), kein Speicherbezug
  - **WB1 Sturmfürst Aeryx** (25.12.2026, patch/0.7): vier Phasen (60/25/10 %), Wolkensturz, Runensäulen-Arena mit Säulenbruch, Kombo-Ketten,
    Phase 4 „Windstille“ (Schadensfenster), alte Muster in alter Reihenfolge mit Vorwarnung ≥ 1,0 s; Sturmgipfel-Feinschliff (Runen gold, Wolkenschatten unter Figuren)
  - **WB2 Waldgeist „der Hainhüter“** (25.12.2026, patch/0.7): Lehr-Boss in zwei Phasen, Saat (Dornenknospen), Wurzelstoß, Dornenhecke, Kombo,
    Frühlingssturm mit Lichtungen, 4 Findlinge; Verzauberter Wald neu (Moosboden, Bach-Rand, Teich in den Ecken)
  - **WB3 Frostriese Ymrak „der Eisbrecher“** (25.12.2026, patch/0.7): drei Phasen, Eisblöcke als Rammziel (Fenster), Splitterreihe, Doppelstampf,
    Brocken, Eisrisse, Berserker-Phase mit Brüllwelle und Gletscherbruch; Eisreich neu (Schneeboden, Eisklippe mit Tannen und Burgresten, zugefrorene Seen)
  - **WB4 Dämonendrache „der Schlackenfürst“** (25.12.2026, patch/0.7): drei Phasen am Boden, Glutplatten im Raster (höchstens 9), Basaltsäulen als Rammziel,
    Schwanzfegen, Schlackewelle, Lavaströme, doppelter Flammenatem, Kraterlandung, Schachbrettglut
  - **WB5 Knochenkönig Morvath „der Gruftherr“** (25.12.2026, patch/0.7): Thron/Wanderung/Schattenkönig, Seelenernte (Funken der Diener → Seelenlanze),
    Portalschritt, Grabaufbruch, Säulensturz, Totenglocke; Schattenreich neu (Gruftplatten, Schattenwald-Rand, Nebelsenke, Portal in den Ecken)
  - **WB6 Kristallwächter „der Prismenhüter“** (25.12.2026, patch/0.7): Spiegelstrahl mit Reflexion an Kristallpfeilern (ein Strahl = ein Treffer),
    Kristallwuchs, Resonanz, Zerschlag, Prismensprung, Prismenfokus, Prismenraster; Kristallhöhlen neu (Höhlenfels, Adern, Pfützen, Kristallfächer am Rand)
  - **WB7 MIMO-Wächter „Hüter der Letzten Pforte“** (25.12.2026, patch/0.7): vier Phasen, Portalpaare (Geschosse, Keile, Lauf und Strahlen kommen am Partner
    heraus, für den Spieler ohne Wirkung), Portalfächer, Sternenlauf, Portalverschiebung, Sternenregen, Prismastrahl, Pfortenstrom – damit sind alle sieben Welt-Bosse gebaut
- **Menüs** (Visual-Overhaul Teil 2): Menüs, HUD, Titelbildschirm nach `docs/menue-optik-0.7.md`, Turm-Menü aus 0.6 als Vorbild
  - **M1-Entwürfe freigegeben** (Nutzer 25.12.2026, `Ausgaben/0.7-menue-entwurf/m1-1` bis `m1-4`): Säulen in der Pause schlicht, kurze Erklärungen
    unter den Einstellungen, Eckrauten je Seltenheit (1 Episch, 2 Legendär, 3 MIMO). UI-Größe und Randabstand noch offen (nicht in M1).
  - ✔ **M1 gebaut** (25.12.2026, patch/0.7): violetter Rahmen mit Eckrauten, Knöpfe mit Spitzen, Symbolsatz `js/data/menuIcons.js`, Menüleiste links
    (`js/ui/menuRail.js`), vier Knöpfe oben rechts (neu: Talente), Pause mit Säulen, Einstellungen in Gruppen mit Erklärungen, Rauten 1/2/3.
    Art-Director abgenommen nach Korrekturen; Bilder `Ausgaben/0.7-menue-m1/`. MIMO-Farbe türkis-weiß folgt mit M2.
  - ✔ **M2 gebaut** (25.12.2026, patch/0.7): Talente, Fähigkeiten, Inventar, Crafting (Liste + festes Detailfeld), Shop mit Glimmhut; 20 gezeichnete
    Material-Symbole; MIMO türkis-weiß; Schließen-X überall gleich; schmale Fenster nie hinter der Leiste. Bilder `Ausgaben/0.7-menue-m2-gebaut/`.
  - ✔ **M2 nachgebessert** (25.12.2026, Commit 87f1084): Shop 1600×900 ohne Scrollen, feste Kopfzeile schmal, Material-Formen, Material-Symbole am Boden und bei Quillon.
  - ✔ **M3 gebaut** (25.12.2026, Commit 7a2c9b9): Weltkarte mit Inseln (schmal Liste, Zeile „Zuwachs je Welle“), Quests & Erfolge, Meisterschaft, Prestige,
    Klassenwahl (Liste + große Klasse, Klassen-Menüfarben), Begleiter, Verbesserungswahl, Niederlage, „Gegenstand erhalten“. Bilder `Ausgaben/0.7-menue-m3-gebaut/`.
  - **Symbol-Entwürfe** (25.12.2026, nichts eingebaut): Fähigkeiten aller sechs Klassen, Talentbäume, Verbesserungen, Quest-Arten, Begleiter-Werte
    (`entwurf/0.7-symbole/`, Bögen `Ausgaben/0.7-symbole-entwurf/`, Vorschlag Einzel-Talente `vorschlag-talente.md`) – freigegeben 25.12.2026.
  - ✔ **Symbole eingebaut** (25.12.2026, S1 d161d97, S2 e01d139, S3): Fähigkeitenleiste, Touch, Fähigkeiten-/Talentmenü (Weg A: Grundbild + Abzeichen,
    18 Kapsteine), Verbesserungen, Begleiter, Quests, Statistik, Rangliste; Weltkarte (Turm-Schild, Wege am Inselrand), Schrift ≥ 13 px, Truhe „Glüglü“.
    Bilder `Ausgaben/0.7-symbole-gebaut/`. Als Nächstes: Musik, danach M4.
  - ✔ **WB8 Welt-Bosse schärfer** (25.12.2026, patch/0.7, nach dem Spieltest): Phasenschutz bis zum Hauptangriff (sichtbar: Siegel + „Geschützt“),
    mehr Leben für die ersten sechs (×1,1 Wald … ×1,6), Mindestanteil großer Angriffe 15–45 %; Turm unverändert. Messung `Ausgaben/messung/bot-0.6/wb8-auswertung.md`.
  - ✔ **WB9 Phasenschutz kürzer** (25.12.2026, patch/0.7): Hauptangriff sofort, Höchstdauer 5 s, Dauer über mehr Leben (Schatten ×5, Kristall ×10, Sturmgipfel ×6),
    Blitzkreuz mit Mindestanteil. Schutzanteil passende Figur 10–51 %, sehr starke 63–69 % (Zielkonflikt, siehe `docs/uebergabe.md`). Spieltest offen.
- ✔ **Musik U1** (25.12.2026, patch/0.7): Musik im bestehenden AudioSystem – Titel/Klassenwahl, sieben Welten, Turm (ersetzt das
  Dröhnen), Shop (danach weiter an der Stelle), Boss-Musik in drei Stufen je Phase (nur überblendet), Regler „Musik“; aufgenommene Klänge (sechs Angriffe,
  Beute Normal/Legendär/MIMO, Truhe, Boss besiegt, Niederlage, Stufenaufstieg). Ogg Opus als .js unter js/music (passt zum Updater 0.6.1, Paket 12,8 MB).
  Herkunft: Musik und Soundeffekte wurden mithilfe von OpenAI Sound für MIMO erstellt und nachbearbeitet. ✔ **Abgenommen** (Nutzer 25.12.2026: „Ich finde
  die Musik mega“) – Stücke und Lautstärken bleiben. Welt-Bosse ebenfalls abgenommen („Bosse passen so“, Werte aus 7a24fc3 endgültig).
- **M4 Titelbildschirm und Kampfanzeige** (25.12.2026, patch/0.7): ✔ Teil 1 Begrenzer am Audio-Ausgang gegen Verzerren bei 100 % (2089169) · ✔ Teil 2 Restliste
  (995ce2f: Quest-Symbole größer, „Talentpunkte frei“ auf Schild, gezeichnete Schlösser/Turm-Buffs/Turm-Menü, feste Kopfzeile im Talentmenü, Rudelruf als Wolf) ·
  ✔ Teil 3 Entwürfe abgenommen · ✔ **gebaut** (25.12.2026): A Titelbildschirm (391104a), B Kampfanzeige mit Bossleiste (05642fd), C Einstellungen Größe/Rand
  (253a8e6), Korrekturen nach art-director (819b10c). Bilder `Ausgaben/0.7-menue-m4-gebaut/`. Bildzeit unverändert (Median 1,6 ms, 95 % 2,2 ms). Als Nächstes: Abschluss von 0.7.
- **Abschluss A** (26.12.2026, Nachtschicht, ✔ erledigt): ✔ Titelkreise glatt ohne Ausweichen am Banner (17feb0d) · ✔ Quests im Kampf An/Klein/Aus
  (Wunsch Spieltest, 45d857f) · ✔ Bossleiste mittig, hud.js ohne Allokationen pro Bild · ✔ Patchnotes 109 → 44 · ✔ Liste Plan ↔ gebaut (`docs/patch-0.7-plan.md`, Abschnitt A) ·
  ✔ Kontaktbögen 7 Welten × 6 Klassen + Turm · ✔ Bildzeit alt/neu gleich · ✔ Spielstände 0.0/0.1/0.2/0.6.1 · ✔ Paket gegen Updater 0.6.1 · ✔ alle Tests 1064/1064 ·
  ✔ Bot-Läufe (6 Klassen × 7 Welten, Neuling, Turm I–III: 0 Fehler) · ✔ Dauerlauf 67 min mit Musik (kein Leck) · ✔ Funde (Beschluss 26.12.): Erwachen bleibt, Fundring Geistfüchsin, Hinweise über Name/Titel, Eis-Warnkreise kräftiger · Controller-Tastenbilder → nach 0.7 verschoben · ✔ Probebau mit Schlüssel, Vorabversion und Update-Test 0.6.1 → 0.7 durch den Nutzer (bestanden 26.12.2026). Pläne als Text: `docs/patch-0.8-waffen-plan.md`,
  `docs/patch-0.7.1-turm-plan.md` (nichts entschieden).
- **MIMO-Seltenheitsring an Spielerfiguren ohne Orange** (Beschluss 04.12.2026, Fund aus 0.5 Etappe C Teil 1): der Regenbogen-Ring
  der MIMO-Ausrüstung zeigt Orange-Segmente – nach Stilblatt 11.3 sind Ringe der Spielerseite nie rot/orange (Farbton 0–35° aussparen
  wie beim Regenbogenkristall der MIMO-Welt)
- **Material-Symbole** (Beschluss 04.12.2026, aus Etappe A2 von 0.5): die 20 Crafting-Materialien (`js/data/crafting.js`) und die Rezeptkarten
  bekommen gezeichnete Symbole im selben System wie die Items (`js/data/icons.js` / `G.icons`, Rahmen über `tier`) statt Emojis – Fundstellen:
  Boden (`pickups.js` `_renderMaterial`), Crafting-Lager/Kosten/Rezepte (`craftingMenu.js`), Banner „Neues Rezept“ (`main.js`) – ✔ erledigt in M2 (25.12.2026),
  Boden und Turm-Vorräte mit der M2-Nachbesserung
- Kleinkram aus 0.5 (Beschluss 08.12.2026; Details `docs/balance-befund-0.5.md` Punkt 5; aus 0.6 verschoben 10.12.2026): Markierung für
  Schattendiener, ~~eingefrorene Gegner im Eisreich abheben~~ (✔ G2 Teil 3, Eisblock), Eisring vs. Verbündeten-Ring (Stilblatt 11.2 angleichen), ~~Weltkarten-Hinweis
  „MIMO je Welle steiler“~~ (✔ M3: Zeile „Zuwachs je Welle“)
- **UI-Größe einstellbar + Abstand zum Bildschirmrand** (Vorschlag aus 0.5 Etappe D, eingeordnet 08.12.2026, aus 0.6 verschoben 10.12.2026):
  Skalierung ab 1080p, sicherer Rand für Fernseher/Ultrawide/Steam Deck; als Einstellung speichern (Speichersystem mit Migration) –
  ob es in 0.7 bleibt, entscheidet der Nutzer (Plan, offene Entscheidung 10)
- Offene Punkte aus 0.6: Texte ohne `G.t` (`craftingMenu.js:135`, `prestigeMenu.js:72`, `crafting.js:109/148`), Balance nach weiteren Spieltests
- **Chancen-Test im Shop mit festem Seed** (Beschluss Nutzer 24.12.2026, vorgemerkt, noch nicht gebaut): `tests/shop.test.html` „Angezeigte Chancen =
  tatsächliche Chancen (100.000 Würfe)“ würfelt mit echtem Zufall und wurde beim Release-Lauf von 0.6.1 einmal zufällig rot (Legendär 44,67 % statt
  45,25 %). In 0.7 mit festem Seed würfeln; die erlaubte Abweichung bleibt 0,5 Prozentpunkte. Im Hotfix 0.6.1 bleibt der Test unverändert.

### Später, noch offen
- **Endspiel/Prestige Teil 2** (Beschluss Nutzer 23.12.2026: nicht in 0.6; am 23.12.2026 auch aus 0.7 genommen, Zeitpunkt offen; Plan `docs/turm.md` 6l):
  **P3** tieferer Perk-Pool (heute nach ≈ 3 Prestiges ausgeschöpft) · **V2 mit P6** Turm gibt Prestige-Punkte (+1 je 20 beste Ebenen, max. +5, +1 für Boss 10)
  und eigene Turm-Knoten (+1 Versuch, Aufladung −10 %, +5 % Siegel, je 3–5 Ränge). Speicher: neue Prestige-Felder → Migration. In 0.6 gebaut: V1 (Aufwerten mit
  Glüglü + Siegeln), P1 (halbe Trophäen bleiben), P4 (Prestige-Fenster vorher → nachher), Stufen II/III.
- **Idee: eigene Geschosse fliegen durch Fußvolk** (Variante B aus der 0.6.1-Nacharbeit, 24.12.2026, nur Idee, nicht gebaut): Fußvolk fängt heute Spielergeschosse
  ab und schirmt Fernkämpfer (Irrlichter, Sirenen) ab (`combat.js` `_findProjectileHit`). Würde alle Klassen und Bereiche im Turm betreffen (Aufprall-Talente,
  Mehrfachtreffer prüfen, neu messen). Nur angehen, wenn der Spieltest zeigt, dass Fußvolk in späteren Bereichen stört.

### Steam – frühestens 2027 (Beschluss Nutzer 23.12.2026: komplett aus 0.7 genommen; der Nutzer sagt, wann es losgeht)
- **Steam-Integration**: Steam-Erfolge (an das bestehende Erfolgssystem angebunden), Steam Cloud für Speicherstände, Turm-Rangliste online
- **Steam-Shopseite online** (Titelbild, Screenshots, Trailer, Beschreibung) → **Wunschlisten sammeln**; zeigt Turm und einen
  Dungeon-Teaser (`docs/beschluss-turm-dungeons.md`)
- Internationalen Titel/Untertitel festlegen
- **KI-Inhalte auf der Steam-Seite angeben** (17.12.2026, angepasst 18.12.2026): Nur nötig, falls später KI-Inhalte ins Spiel kommen. Heute gibt es keine
  (alles wird per Code gezeichnet). Steam verlangt die Angabe sonst im Fragebogen „KI-generierte Inhalte“.
- **Code-Signatur neu bewerten** (Beschluss 09.12.2026: bis dahin keine, alles kostenlos; kostenlose Möglichkeit z. B. SignPath nur für
  Open Source → Lizenzfrage); Steam liefert selbst aus, Smart App Control betrifft dann vor allem die Download-Seite
- **Kontakt-Mail reparieren** (Fund 04.12.2026, Nutzer erledigt es selbst in IONOS/Formdall, kein Spielcode): `info@mimofantasy.de` ist bei
  IONOS nur eine Weiterleitung ans GMX-Postfach; GMX lehnt weitergeleitete Mails wegen DMARC ab (Mail und Kontaktformular eines Mitspielers
  kamen nicht an). Lösung: info@ als echtes IONOS-Postfach (in GMX/App abrufen), Formdall-Empfänger und Zustellprotokoll prüfen, Test von
  fremder Adresse (z. B. Gmail), danach Mitspieler um erneutes Senden bitten. Spätestens vor der Steam-Shopseite erledigen (Support-Adresse).

### 0.7.1 – Turm-Feinschliff – ✔ veröffentlicht 26.12.2026 (Desktop: GitHub Release `v0.7.1`, Commit eb0f999; ohne Formatänderung; Browser unverändert 0.5.1)
Inhalt: Ebene 100 mit Beute und „Turm verlassen“, Stufe II/III ohne Schübe, Stufe I ab Ebene 11 schneller, höchstens 40 Gegner im Turm, nachtblaue Titel-Fenster, neues Turm-Ergebnisfenster, goldener Gefahr-Knopf.
- ✔ **Turm-Paket** nach `docs/patch-0.7.1-turm-plan.md` (Kurzfassung im Abschnitt „Turm-Paket“ unten).
- ✔ **Titel-Menüs im neuen Look:** Einstellungen, Patchnotes und Rückfragen, die vom Titelbildschirm aus aufgehen, haben noch den alten braunen Stil
  (`body.title-open` in `css/style.css`) – an den nachtblauen Menü-Look von 0.7 angleichen.

### Turm-Paket direkt nach 0.7 → in 0.7.1 – ✔ erledigt in 0.7.1 (Beschluss Nutzer 24.12.2026, nicht in 0.7 bauen)
- Turm Stufe II und III ohne Schübe: alle Gegner sofort (höchstens 40 gleichzeitig, der Rest rückt nach); Stufe I behält Schübe, der nächste kommt früher.
- Beute nach dem letzten Turm-Boss (Ebene 100): im Raum bleiben und in Ruhe aufsammeln, Knopf „Turm verlassen“; Sieg und Bestwert sofort speichern.
- Einzelheiten am Ende von `docs/patch-0.6-plan.md` (Spielbericht Mitspieler, Notiz Beute nach dem letzten Turm-Boss).

### 0.8 – Waffen-Update (Beschluss Nutzer 23.12.2026: direkt nach 0.7, vor dem Paladin; nichts davon in 0.7)
Unterlagen: `Ausgaben/waffen-idee/` (Originaltext `idee-nutzer-original.md` – dort heißen die Hämmer noch „Wandelsteine“, es gelten die
Hammer-Namen –, Abgleich `befund-berater.md`, Skizze nur als Vorlage). Bestehende Waffen, Schmiede und Inventar erweitern, kein zweites System.
- **Sechs Waffenboni** je Waffe und **Waffenkraft** als eigener Schadensfaktor (heute haben Waffen keinen Grundschaden)
- **Neuwürfeln** mit drei Hämmern: **Wandelhammer** (violett, alle sechs Boni neu), **Feinhammer** (türkis, einen gewählten Bonus neu),
  **Goldener Hammer** (gold, Schloss-Zeichen, schützt einen Bonus beim nächsten Wandeln); kurzer Schmiedehammer, nicht mit dem Ring
  „Donnerhammer“ verwechselbar
- **Beschlüsse Nutzer 25.12.2026:** Waffenkraft bis 70 % (hohe Werte sehr selten). Hammer auf die Waffe ziehen klappt immer, die neuen Boni gelten sofort
  (kein Vergleich alt/neu, kein Rückgängig). Verbessern bis +10 kann fehlschlagen (Kosten bei Fehlschlag: siehe Beschlüsse 26.12.2026).
- **Beschlüsse Nutzer 26.12.2026 (alle zehn Fragen des Plans entschieden):**
  - Sechs Gruppen: Untote, Schatten und Dämonen, Bestien, Humanoide, Elementar, Kosmische Wesen (Turm-Gruppe, klar gezeigt); Frosthexe, Schneehexe, Dunkler Magier, Donnerschamane, Kettenmagier und Portalmagier gehören zu den Humanoiden.
  - Rüstungsdurchdringung fällt weg. Waffenkraft höchstens 70 % bei allen Waffen, gleich für jede Seltenheit. Gruppen- und Bossbonus werden addiert.
  - Bosse erst messen, nichts vorher ändern; werden sie zu leicht, wird der Nutzer gefragt.
  - Hämmer wirken auch auf MIMO-Waffen (mit Rückfrage „Der MIMO-Bonus bleibt erhalten.“), nie auf den MIMO-Bonus und die normalen Werte. Keine Mitleidsregel, reines Glück.
  - Nur Waffen können beim Verbessern fehlschlagen. Neuer Gegenstand „Schmiedestein“. Chancen: +1 bis +3 100 %, +4 95, +5 90, +6 80, +7 70, +8 60, +9 50, +10 40 %, kein Pechschutz. Ein Fehlschlag kostet alles wie ein Erfolg (Schmiedestein, Glüglü, Material); Stufe und Boni bleiben. Preise in W4 mit der Messung prüfen, auch bei Turm-Waffen.
  - Rüstung und Schmuck gelingen weiter immer, Kosten wie heute, ohne Schmiedestein.
- **Stand:** Plan ist entschieden (`docs/patch-0.8-waffen-plan.md`, Gruppentabelle `docs/patch-0.8-monstergruppen-entwurf.md`). Etappe W1 (Monstergruppen) ist abgenommen, Etappe W2 (sechs Waffenboni, Waffenkraft, Migration 22 → 23, Sicherung von vor 0.8) ist abgenommen, Etappe W3 (drei Hämmer, Schmiede-Reiter „Waffenboni“, Fundorte) ist abgenommen, Etappe W4 (Verbessern mit Chance, Schmiedestein, Hämmer und Steine erst bei Wellenende, Format bleibt 23) ist abgenommen, Etappe W5 (Turm-Bosse mit Phasenschutz, Kombis und Lebensfaktor nur Stufe I, Rucksack-Fehler, kleine Fundmeldung, Verbessern und Turm-Übersicht schmal, Patchnotes neu) ist abgenommen. **✅ Veröffentlicht 28.12.2026** als Desktop-Release `v0.8` (Commit 5497504 auf `patch/0.8`, Format 23, `G.MIN_DESKTOP` 0.6.1, Update von 0.7.1 vom Berater geprüft). Hotfixes ab jetzt über `patch/0.8.Z`. Offen für später: Quillons Kammer bei 390 px (Desktop nicht betroffen).
- Etappen: W1 Monstergruppen · W2 Waffenboni, Waffenkraft, Migration, Messung der Bosse · W3 Hämmer und Menü · W4 Verbessern mit Chance · W5 Boss-Ausgleich (nur falls nötig, nach Entscheidung des Nutzers) und Abschluss; C: eigenes Verhalten je Waffentyp (später)
- **Turm Stufe III neu bewerten (Beschluss Nutzer 26.12.2026, in 0.7.1 unverändert):** nach dem Waffen-Update alle Klassen auf Stufe III neu messen
  (Bot-Grenze 1200 s je Ebene), dann über Werte, schwache Klassen (Nekromant, Geistfüchsin, Magier) und die Dauer der Bosskämpfe entscheiden.
  Befund 0.7.1: nur mit MIMO-Ausrüstung schaffbar (MIMO-Effekte 18–40 % des Schadens), Bosskämpfe bis 582 s.
- **Rückfragen-Farben (Beschluss Nutzer 26.12.2026, nicht in 0.7.1):** In normalen Rückfragen (z. B. „Verknüpfungen anlegen?“) den goldgelben Knopf grün machen, damit Gold nur für Unwiderrufliches steht.
- **Turm-Tests stabil machen (Auftrag Nutzer 26.12.2026):** „Ferrumgor“ (Ebene 90) und „Zerfall“ (Ebene 99) schlagen ab und zu zufällig fehl – beim Start von 0.8 Ursache suchen und stabil machen, ohne die Tests abzuschwächen.

### 0.9 – Paladin (Beschluss Nutzer 28.12.2026: nur der Paladin, der Dungeon wandert nach 0.10) – ✔ veröffentlicht 01.01.2027 (Desktop: GitHub Release `v0.9`, Commit ff18efc, Speicherformat 24, Migration 23 → 24 ohne Inhaltsänderung; Browser unverändert 0.5.1)
- **Paladin „Sonnenwächter“** (Klasse 7, neuer Stil, `docs/klassen/paladin.md`, Bauplan `docs/patch-0.9-paladin-plan.md`): Glaube, Heiliger Zorn, drei Waffen, Talentbäume Schutz, Gnade, Sonnenfinsternis (dunkler Weg)
- Etappen: P1 Bauplan + Figur-Entwurf · P2 spielbar (Glaube, Fähigkeiten, Waffen) · P2b Grundangriff · P3 Talente + dunkler Weg · **P3b Balance** · P4 Titelfigur, Porträts, Abschluss · Release (Reihenfolge P3 → P3b → P4 → Release, Beschluss 31.12.2026)
- **P3b Balance** (neu 31.12.2026): Grund – ein echter 0.8-Spielstand macht über seine sieben Items etwa 468-mal so viel Schaden wie ohne (Zahlen lokal in
  `Ausgaben/spielstaende-0.8/notizen.md`), das Spiel ist damit zu leicht. Inhalt: sehr hohe Item-Werte wirken über einer Grenze abgeschwächt (abnehmender Ertrag);
  +10 ist keine Verdoppelung mehr; Gegner der normalen Welten werden zäher; MIMO-Dimension und Turm werden so angepasst, dass niemand festhängt.
  Gebaut 31.12.2026 (gemessen, wartet auf den Spieltest): Schwellen Schaden 120 %, Tempo 60 %, Krit-Schaden 150 %; +10 = +60 %; spätes Wachstum ab dem Eisreich;
  MIMO je Welle +10,5 % Leben / +4,5 % Schaden; Turm II/III leichter. Ohne Formatänderung. Die Spielstände in `Ausgaben/spielstaende-0.8/` bleiben lokal und werden nie hochgeladen.
- **P4 Abschluss** gebaut 31.12.2026 (wartet auf den Spieltest, Paladin weiter gesperrt): Titelfigur, Porträt + Ultimativ-Porträt hell/dunkel, eigene Klänge,
  Feinschliff, Messung (kein Wert geändert), Patchnotes „Neu“. Danach: Abnahme → Freigabe-Schalter → Update-Test 0.8 → 0.9 → Release.
- **P4b** gebaut 01.01.2027 (Paladin weiter gesperrt): Porträts neu im Stil der Titelfigur (art-director: „gleiche Figur“), Fähigkeiten im Heiligen Zorn
  ohne Glaubenskosten (Beschreibung + Test), Test Letzte Zuflucht gegen echten Turm-Todesangriff, Rahmenfarbe der Einblendung aus den Klassendaten
  (Paladin hellblau, Finsternis silberweiß, sonst Gold). Danach: Spieltest-Auswertung → Freischaltung → Update-Test 0.8 → 0.9 → Release 0.9.
- **Release-Vorbereitung** 01.01.2027 (ohne Release): Plan ↔ gebaut, Freischaltung in einer Kopie geprüft (Tests gelten jetzt in beiden Zuständen),
  Umstieg 0.8 → 0.9 im Browser-Test ok, Spieldaten-Paket ok gegen den 0.8-Updater, Leistung gleich v0.8, Patchnotes aufgeräumt.
  Damals offen (am 01.01.2027 erledigt): Abnahme/Spieltest des Nutzers, Schalter umlegen, echter Vorabtest des Updates (Electron), „Patch hochladen“.
- **Lange Testläufe** 01.01.2027 (Bot, alle 7 Klassen, alle Welten, Turm I–III, Neulinge; Dauerlauf 60 min Spielzeit mit Musik und Paladin):
  keine Abstürze, keine Konsolenfehler, keine Gegner außerhalb, kein Boss unverwundbar, Speicher gleichbleibend. Kein Spielfehler gefunden.
  Vorschläge (nicht umgesetzt): Riesentroll im Wald W5 für Nahkampf-Neulinge (gleich wie 0.8), Ruckler beim Turm-Eintritt kommt vom ersten
  Zeichnen des gebackenen Bodens, nicht vom Speichern (`Ausgaben/0.9-n3/`).

- **Etappe P5 (01.01.2027, erledigt):** Mana-Kosten des Grundangriffs bei Magier und Nekromant sinken mit dem Angriffstempo (÷ √Tempo, Beschluss des Nutzers für 0.9). Messung `Ausgaben/0.9-p5/messung.md`: mit „Arkaner Fluss“ im Bereich der anderen Klassen.
- **Etappe P5b (01.01.2027, erledigt):** Geistfüchsin bekommt dieselbe Mana-Regel; Fehler behoben: Bestienform griff nie mit Klauenhieben an (auch in 0.8). Messung `Ausgaben/0.9-p5b/messung.md`. Leistungsmessung enemies/worlds gegen v0.8 am 01.01.2027 nachgeholt: gleich schnell.
- **Release (01.01.2027):** Paladin freigeschaltet, `G.VERSION` 0.9, alle Tests 1186/1186, Umstieg 0.8 → 0.9 und Update-Test durch den Nutzer ok (`Ausgaben/0.9-release/`). Hotfixes ab jetzt über `patch/0.9.Z`.

### 0.10 – Dungeon „Versunkene Sonnenzitadelle“ (Beschluss Nutzer 28.12.2026; vorher Teil von 0.9) – **in Arbeit seit 01.01.2027** (`patch/0.10`)
- **Dungeon-System + erster Dungeon „Versunkene Sonnenzitadelle“** mit Runensteinen – Beschluss: `docs/beschluss-turm-dungeons.md`, Boss-Designs: `docs/dungeons/`
- **Plan (Beschluss Nutzer 01.01.2027, „Passt alles so“):** `docs/patch-0.10-dungeon-plan.md` (Kartenaufbau aus dem Versuch D1, Format 25, Runenstein-Rechnung,
  Etappen D2–D8, 8 offene Fragen) und `docs/patch-0.10-bosse.md` (Steckbriefe). D2 in Teilschritten, Gegner und zwei Bosse als Look-Entwurf. Versuch D1: 1000 Startwerte ohne Fehler, 12-ms-Grenze hält.
  Alle Fragen nach Empfehlung entschieden; die Zahl 0.10 ist überall zahlenweise geprüft.
- **Etappe D2 Teil 1 (D2a–D2d, ab 01.01.2027):** Karten-Erzeuger, Begehbarkeitsraster und Kollision, Wegeraster, Sicht/Landung/Beute an Wänden – nur bei aktivem Dungeon, noch kein Zugang für Spieler. **Erledigt 01.01.2027** (Commits 0e84dd6, 93c8658, 423f079, f2db915; Leistung gleich v0.9). Als Nächstes D2e–D2h.
- **Etappe D2 Teil 2 (D2e–D2h):** schlafende Räume mit vorhandenen Gegnern (höchstens 80 wach, Auffächern im Gang), Bildkacheln, große und kleine Karte mit Aufdecken, Lauf mit Start/Tod/drei Wiederbelebungen/Ende, Menüeintrag „Dungeon“ (nach Aeryx; für Spieler gesperrt über `G.dungeonRelease`, publish.ps1 lehnt ein Release ab), Turm/Weltwechsel/Prestige im Dungeon gesperrt, **Speicherformat 25** (Migration 24 → 25, „Sicherung von vor 0.10“, Slices `dungeon` und `runen`). Arenen vorläufig leer (Betreten gibt das Siegel). **Erledigt 01.01.2027** (Commits 1a9a2fc, b564770, 1c79a83, 774396e; alle Tests 1234/1234). Erster Spieltest: `Desktop\MIMO-Dungeon-Test`. **D3 in Arbeit (02.01.2027):** D3a fertig – feste Gegnerstärke (Krieger St. 85 ≈ 21 s je Kampfraum statt 3 s), Gegner holen auf, Wächtertür vor jeder Arena (Commits 046bc90, 1e0fd7a; Magier-Messung mit ausweichendem Bot läuft); D3b Umgebung als Nächstes, danach D4 (erste zwei Wächter).
- **Etappe D3 (Stand 02.01.2027): gebaut, wartet auf den Spieltest.** Umgebung mit Texturen, Mauern und Steinen im Weg (824b5e9), sieben Gegner im Dungeon-Aussehen (c01eff1), Heiligtum, Händler, Schatz, Geheimkammern und Fallen (6fb5749).
- **Etappe D4 (Stand 02.01.2027): gebaut, wartet auf den Spieltest.** Arena-Ursprung im Boss-Kit (4c6a7e0), Varkalon und Mortheos mit Arenakampf, Siegel, Speicherpunkt und Sonnenstein (275e933). Offen: Stufe-5-Angriffe (D8), Randpfeile. Als Nächstes D5 (Thalvyr, Spiegelzwillinge) erst auf Anweisung.
- **Zweistellige Nebennummer:** erste Version mit 0.10 – der Desktop-Updater vergleicht zahlenweise (0.10 > 0.9). Vor der Freigabe `publish.ps1`
  (Tags, Branch `patch/0.10`, CHANGELOG-Prüfung), die Versionsanzeige und den Update-Vergleich mit zweistelliger Nebennummer prüfen.

### 0.11 – Klingentänzerin & Demo (Beschluss Nutzer 28.12.2026; vorher 0.10)
- **Klingentänzerin „Wellenklinge“** (Klasse 8, neuer Stil, `docs/klassen/klingentaenzerin.md`) – damit alle 8 Klassen spielbar
- Demo-Version für das **Steam Next Fest**
- **Plan (Beschluss Nutzer 01.01.2027, „Passt alles so“):** `docs/patch-0.11-klingentaenzerin-plan.md` mit 9 offenen Fragen (Fähigkeiten, Waffen, Talentbäume mit Startwerten; kein Mana).
- **Zweiter Dungeon**: hier oder im Feinschliff vor 1.0 (dann entscheiden, `docs/beschluss-turm-dungeons.md`)

### 0.12 – Waffen-Erwachen (Beschluss Nutzer 31.12.2026: „Ja, so einplanen“; nach der Klingentänzerin)
- **Waffen weiterentwickeln:** Ist eine Waffe auf +10, kann sie „erwachen“ und wird eine neue, größere und wildere Form – zweimal:
  Grundform → Erwacht → Vollendet, jede Form wieder +0 bis +10. +0 der neuen Form ist mindestens so stark wie +10 der alten.
- Erwachen gelingt immer, kostet seltenes Material (z. B. von Dungeon-Bossen). Seltenheit, Waffenboni, Name und Verkaufsschutz bleiben.
- Wenig zusätzliche reine Stärke, dafür je Form ein sichtbarer neuer Effekt am Grundangriff (Items machten das Spiel zu leicht, P3b).
  Platz dafür: P3b rechnet +10 = +60 % (statt Verdopplung) mit Obergrenze max × 2 je Wert und abflachenden Summen – zwei weitere
  Formen passen ohne Umbau hinein.
- Optik: größer und wilder; Trefferfläche nur ändern, wenn man es sieht; Seltenheitsfarben bleiben. Umfang 8 Klassen × 3 Waffen × 2 Formen
  = 48 neue Formen (nachgezählt 52, Krieger und Magier haben je vier Waffentypen); Turmwaffen und MIMO-Unikate zuerst mit gemeinsamen Zusatzteilen. Braucht eine Formatänderung mit Migration.
- Notizen: `Ausgaben/waffen-erwachen/notizen.md` (lokal). Plan (Vorschlag, 01.01.2027): `docs/patch-0.12-erwachen-plan.md` mit 4 offenen Fragen. Noch nichts gebaut.

### Feinschliff & Beta (nach 0.12, Versionsnummer offen)
- Englisch vollständig
- Großer Balance-Durchgang über alle 8 Klassen, inkl. Turm und Dungeons
- Beta-Test mit echten Spielern, Fehlerbehebung, Leistung auf schwächeren Geräten / Steam Deck

### 1.0 – Steam-Launch
- Veröffentlichung auf Steam – mit Turm und 2 Dungeons
- Browserversion bleibt als kostenlose Version/Demo online
- Launch-Trailer, Patchnotes, Ankündigung

### 1.x – Dungeon-Updates
- Je ein neuer Dungeon pro Welt als kostenlose Updates (`docs/beschluss-turm-dungeons.md`)

### 1.1+ – App
- Android und iOS (z. B. per Capacitor), Touch-Steuerung ist bereits vorhanden
- **Voller Fokus auf Mobil erst hier** (Beschluss 03.12.2026): bis dahin kein Handy-Feinschliff und keine Handy-Testpunkte, Touch muss aber weiter funktionieren
- Anpassungen für kleine Bildschirme, Akku und Leistung

---

## Vor dem Steam-Launch zu klären

- [ ] Internationaler Spieltitel / Untertitel
- [ ] Alleinstellungsmerkmal klar formulieren (z. B. MIMO-Beute, echte Klassen mit Talentbäumen, Beschwörer- und Bestien-Klassen)
- [ ] Preis und ob die Browserversion vollständig oder eingeschränkt bleibt
- [ ] Steamworks-Konto (100 $ pro Spiel), Steuer- und Bankdaten – Nutzer legt es in der Woche ab 14.12.2026 an
- [ ] Gewerbeanmeldung, Steuern, Impressum/Datenschutz für die Website (fachlich beraten lassen)
- [x] Musik und Klänge: seit 0.7 mit OpenAI Sound erstellt (Hinweis im Spiel). Vor dem Verkauf auf Steam die Rechte beim OpenAI-Support bestätigen lassen und KI-Inhalte im Fragebogen angeben (Klang-Plan, Abschnitt Herkunft).
- [ ] Alle Inhalte auf übernommene Namen/Figuren aus anderen Spielen prüfen

## App-Kosten (später)
- Google Play: einmalig 25 $
- Apple App Store: 99 $ pro Jahr
