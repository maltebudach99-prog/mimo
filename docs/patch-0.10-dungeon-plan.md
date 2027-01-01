# Patch 0.10 – Dungeon „Versunkene Sonnenzitadelle“ und Runensteine: Plan (D1)

Stand 01.01.2027 (Nachtschicht, Etappe D1). **Vom Nutzer abgenommen am 01.01.2027** („Passt alles so“, alle Fragen aus Abschnitt 9 nach Empfehlung entschieden, Einzelheiten am Ende von `docs/patch-0.6-plan.md`). 0.10 begonnen am 01.01.2027 (`patch/0.10`).
Grundlage ist der Bauplan des Beraters (`Ausgaben/0.9-dungeon/bauplan-0.10.md`, Stand 31.12.2026, mit den Beschlüssen „B“ des Nutzers) und `Ausgaben/0.9-dungeon/notizen.md`.
Die Bilder b01–b19 sind nur Vorlagen und kommen nie ins Spiel oder ins Repository.
Dazu gehören:
- `docs/patch-0.10-bosse.md`: Steckbriefe der fünf Bosse (boss-designer)
- `Ausgaben/0.10-dungeon/wandcheck.md`: Codestellen, die Wände nicht beachten
- `Ausgaben/0.10-dungeon/nummer-0.10.md`: Prüfung der Nummer 0.10
- `entwurf/0.10-dungeon/versuch/`: Versuch mit Karte, Wegen und Leistung

**Vorgabe:** Der Bauplan ersetzt „10 Räume hintereinander“ aus `docs/beschluss-turm-dungeons.md`. Dort steht der Hinweis darauf.
**Beschluss 01.01.2027:** Die Vorschläge der Nachtschicht gelten jetzt als Beschluss; die Antworten stehen in Abschnitt 9.

## 1. Ablauf eines Laufs (B, kurz)
- **Zugang:** offen, sobald Aeryx einmal besiegt ist, auch nach Prestige.
- **Größe:** 21–25 Räume, etwa 20–30 Minuten. Es gibt kein Zeitlimit und keine begrenzten Versuche.
- **Wächter:** vier Wächter in beliebiger Reihenfolge, jeder mit Siegel und Speicherpunkt. Die vier Siegel öffnen das Siegeltor zu Aurelith.
- **Tod:** Es gibt drei Wiederbelebungen, man macht beim letzten besiegten Boss weiter. Der vierte Tod beendet den Lauf.
- **Karte:** eine durchgehende Labyrinth-Karte ohne Blende. Die Karte deckt sich beim Laufen auf.

## 2. Kartenaufbau (Versuch D1, Beschluss 01.01.2027)
`entwurf/0.10-dungeon/versuch/gen.js`, ein Startwert ergibt immer dieselbe Karte.
- **Raster:** Makroraster 9 × 9 Zellen à 26 Kacheln, Kachel 64 px. Die Karte ist 234 × 234 Kacheln groß (14 976 px).
- **Mitte:** Eingang in (4,4). Nördlich davon liegt das Siegeltor zu Aurelith (4,3), südlich der Vorhof (4,5).
  So liegt der Eingang nah am Tor, und man kommt nach jedem Wächter wieder daran vorbei (Bauplan V).
- **Flügel:** vier Flügel in den Vierteln, jeweils als Baum mit höchstens einer Schleife:
  - Tor (Nordwesten) und Glocke (Nordosten) gehen vom Eingang ab.
  - Kristall (Südwesten) und Spiegel (Südosten) gehen vom Vorhof ab.
  - Die Wächter-Arena ist das tiefste Ende des Flügels und hat nur eine Tür.
- **Räume je Lauf:** Kampf 10–12 (der Vorhof zählt mit), 5 Boss, 2 Heiligtümer, 2–3 Geheimkammern, 2–3 besondere Räume.
  Der Händler ist immer dabei, dazu Falle und/oder Schatz. Den Eingang mitgezählt sind es 22–25 Räume.
- **Gänge:** 4 Kacheln = 256 px breit (Vorgabe ≥ 220 px), mit Knick an der Zellgrenze.
  Ränder von 4 Kacheln in jeder Zelle verhindern, dass ein Gang einen fremden Raum streift.
- **Sperren:** eine Kachel dick, direkt vor dem Zielraum.
  - Arenatür: offen, schließt beim Betreten (D4).
  - Siegeltor: fest, bis vier Siegel leuchten.
  - Rissige Wand: fest, bis man sie zerschlägt (D3).
- **Abkürzung nach jedem Wächter:** Weil die Arena das tiefste Ende ist, gibt es keinen kurzen Gang zur Mitte.
  Beschluss: ein „Sonnenstein“ in der besiegten Arena, der zum Eingang zurückbringt (Frage 3).

### Ergebnis der Prüfung mit vielen Startwerten
1000 Startwerte (`entwurf/0.10-dungeon/versuch/pruefung.node.js`), **0 Fehler** (jeder Raum erreichbar, Siegeltor nur von der Mitte,
jede Arena das tiefste Ende ihres Flügels, Geheimräume nur über die rissige Wand, keine Überlappung):

| Messgröße | Verteilung |
|---|---|
| Räume gesamt | 22 (91×), 23 (280×), 24 (374×), 25 (255×) |
| Kampfräume | 10 (357×), 11 (366×), 12 (277×) |
| Geheimräume | 2 (557×), 3 (443×) |
| Besondere Räume | 2 (570×), 3 (430×) |
| Erzeugen | Median 0,13 ms, 95 % 0,25 ms, höchstens 1,97 ms |

Das Erzeugen kostet also nichts, was man beim Betreten spürt.

## 3. Technischer Kern (Beschluss 01.01.2027, aus Versuch und Wand-Check)
1. **Eigenes Begehbarkeitsraster** `G.dungeonGrid` (Uint8Array, 64-px-Kacheln) neben `G.obstacles`, nicht `G.obstacles` vergrößern.
   Heute gibt es dort höchstens 96 Hindernisse, und jede Änderung baut alles neu.
   Kollision Kreis gegen Kacheln achsenweise (wie im Versuch). Säulen und Glocken in Räumen bleiben `G.obstacles`, je Raum gesetzt.
2. **Gemeinsames Wegeraster:** Breitensuche vom Spielerfeld, nur bei einem Feldwechsel, Reichweite 70 Kacheln.
   Gegner nehmen das Nachbarfeld mit dem kleinsten Abstand.
   Der Durchlass durch Wände (`obsGhost`) ist im Dungeon aus (Wand-Check Punkt 1).
3. **Schlafende Räume:** Ein Gegner wacht auf, wenn sein Raum betreten wird oder sein Weg zum Spieler höchstens 40 Kacheln lang ist.
   Gegner außerhalb des Wegerasters schlafen wieder ein. Sie gehen zurück an ihren Platz, sobald sie nicht im Bild sind.
4. **Sicht in den zentralen Helfern** statt an 45 Aufrufern:
   - `combat.hitArea/hitArc/hitLine/nearestTarget`
   - `enemySystem.hitArea`
   - `groundZones._strike` (Linien kürzen)
   - `bossKit.inWarn` (im Dungeon immer mit `w.sight`)
5. **Teleporte und Sprünge** landen über `reachNearest` mit Sichtprüfung statt über `freeSpot`.
6. **Beute:** Sie entsteht auf einem erreichbaren Feld. Der Magnet zieht nur bei freier Sicht.
7. **Boden in Bild-Kacheln:** 256 px (im Versuch mit 512 px gab es Ausreißer bis 148 ms), nur sichtbare zeichnen, eine fehlende Kachel je Bild im Voraus bauen und sofort rastern, höchstens 192 im Speicher, die zuletzt benutzten bleiben (Abschnitt 8).
   Nicht betretene Räume werden schwarz übermalt.
8. **Kleine Karte:** ein Bild mit 1 Pixel je Kachel. Es ändert sich nur beim Feldwechsel des Spielers (ein `drawImage` je Bild).
9. **Dateien** (wie im Bauplan):
   - `js/systems/dungeon.js`: Lauf
   - `js/systems/dungeonMap.js`: Karte, Raster, Wege
   - `js/data/dungeon.js`: Werte
   - `js/data/dungeonRooms.js`: Räume
   - `js/ui/dungeonMap.js`: Karte und kleine Karte
   `main.js` wird nur verdrahtet. Der Turm bleibt unverändert.
10. **Arena-Ursprung** statt `world.width/2` in bossKit und den Boss-Skripten (Steckbriefe 0.6). Das kommt vor D4.

## 4. Speichern (Format 25, Beschluss 01.01.2027 – speicher-waechter prüft vor D2 und D7)
- **Format:** `CURRENT_VERSION` 24 → 25, neuer Schritt `24: function (save) {…}`. Alte Schritte bleiben unverändert.
- **Sicherung:** `pre010Key` je Platz, so wie `ensurePre09Backup`. Angelegt wird sie vor dem ersten Schreiben in 0.10, danach nie überschrieben.
- **Neuer Slice** `dungeon`:
  ```
  { stufe: 1, hoechste: 0, bestwerte: {}, lauf: null }
  lauf = { seed, stufe, besucht: [Raum-IDs], geraeumt: [...], siegel: [...], wiederbelebungen: 3, verbraucht: {...}, letzterBoss: id|null }
  ```
- **Neuer Slice** `runen`: `{ vorrat: [{ id, art, seltenheit, stufe, xp }] }`.
- **Am Item:** optional `rune: { id, art, seltenheit, stufe, xp } | null`. Fehlt das Feld, ist kein Stein eingesetzt.
  Die Migration muss deshalb keine Items anfassen. Sie legt nur die zwei Slices mit Standardwerten an.
- **Schutz:** Ein Item mit Stein wird nie ohne Rückfrage verkauft oder zerlegt. Die Rückfrage nennt Stein und Stufe.
  Geprüft wird das an allen Stellen: Verkaufen, Zerlegen, „Aufräumen“, Ablegen, Kopieren, Import und Transmog.
  Die Regel „Legendär und MIMO nie automatisch“ gilt auch für die Steine selbst.
- **Spiel schließen (V):** Der Lauf geht beim letzten geräumten Raum weiter. Mitten im Kampf geschlossen kostet das eine Wiederbelebung.
- **Tests:**
  - Migration 24 → 25 mit echtem 0.9-Stand
  - 0.0, 0.1 und 0.2 laden weiter (release.test)
  - Stein überlebt Ablegen, Export und Import, Wechsel des Platzes und Prestige
  - offener Lauf übersteht Neustart

## 5. Runensteine – Rechnung (B: Arten, Höchstwerte, Sockel; V: Verbessern)
- **Wert:** Er steigt gleichmäßig je Stufe und ist für alle Seltenheiten gleich groß.
  - Kraft und Vitalität: +0,4 % je Stufe, also Episch 10 = 4 %, Legendär 15 = 6 %, MIMO 20 = 8 %.
  - Schutz und Fokus: 0,2 % je Stufe, also 2 / 3 / 4 %.
  - Höher als ihre Höchststufe kann eine Seltenheit nicht steigen.
- **Grenzen:** 7 Sockel (ein Sockel je MIMO-Teil), höchstens zwei gleiche Steine.
  - Bestmögliche Belegung: 2 × Kraft (+16 % Schaden), 2 × Vitalität (+16 % Leben), 2 × Schutz (8 % weniger erlittener Schaden), 1 × Fokus (4 % kürzere Abklingzeit).
  - Oder 2 × Fokus (8 %) und nur 1 × Schutz.
- **Eigener Faktor:** Die Steine wirken als eigener Faktor auf das Endergebnis, nach dem Abflachen aus 0.9 P3b. Zu den Prozenten addiert, wären sie bei starker Ausrüstung kaum zu spüren (Bauplan 12).
  Beispiel Kraft: Schaden × (1 + Summe Kraft). Mit zwei MIMO-Steinen auf Stufe 20 ist das × 1,16.
  Beispiel Fokus: Abklingzeit × (1 − Summe Fokus) als eigener Faktor in `player.getCooldownMultiplier()` (player.js:207). Heute begrenzt nur der Talentanteil auf 0,3, eine Gesamt-Untergrenze gibt es nicht. Vorschlag: Gesamt-Untergrenze 0,3 mit Fokus prüfen (balance-analyst).
- **Verbessern (V):** Einen Stein opfern gibt Erfahrung, das klappt immer, auch im eingesetzten Zustand.
  - Bedarf von Stufe n auf n + 1: 10 · n Erfahrung. Bis Stufe 10 sind das 450, bis 15 sind es 1 050, bis 20 sind es 1 900.
  - Geopferter Stein: Episch 10, Legendär 25, MIMO 60, dazu 50 % der Erfahrung, die schon in ihm steckt.
  - Beispiel: Ein MIMO-Stein auf Stufe 20 braucht etwa 1 900 / 15 ≈ 125 geopferte, meist epische Steine.
    Bei etwa 6 Steinen je Lauf sind das rund 20 Läufe für einen vollen Stein (Endspiel, gewollt).
    Der balance-analyst prüft das in D7 mit echten Dropraten.
- **Was das wirklich bringt** (gerechnet mit den Werten zweier Teststände, ausgelesen im Spiel; Stufe-1-Gegner, keine Messung):

  | | Einsteiger (Krieger St. 40, alles Episch) | Sehr stark (Krieger St. 120, sieben MIMO-Teile +10) |
  |---|---|---|
  | Sockel | 0, erst das erste MIMO-Teil bringt einen | 7 |
  | Beste Belegung | ein epischer Kraft-Stein Stufe 10 (nach dem ersten MIMO-Teil) | 2 Kraft, 2 Vitalität, 2 Schutz, 1 Fokus, alle MIMO Stufe 20 |
  | Schaden | × 1,04 | × 1,16 |
  | dieselben Prozente nur zur Ausrüstung **addiert** | × 1,025 (Summe 63 % → 67 %) | × 1,012 (352 % → 357 %, die Abflachung schluckt den Rest) |
  | Leben | unverändert | 3.904 → 4.529 |
  | Haltbarkeit (Leben ÷ erlittener Anteil) | × 1,00 | 1,16 ÷ 0,92 = × 1,26 |
  | Abklingzeit | unverändert | 0,80 → 0,77 (mit 2 × Fokus 0,74) |
  | Gesamtstärke (Schaden × Haltbarkeit) | × 1,04 | × 1,46 |

  Daraus folgt: Als eigener Faktor lohnen sich die Steine auch spät (× 1,16 statt × 1,012), und für Einsteiger bleiben sie ein Ziel, kein Muss. Der Abstand zwischen beiden wächst
  aber um weitere 40 %. Das Wachstum der Dungeon-Stufen (D8) muss diese × 1,46 zusätzlich zum heutigen Abstand auffangen.
  Auch außerhalb des Dungeons wirken die Steine; die Turm-Stufe III wird für voll gesockelte Spieler also leichter. Das ist in D7 nachzumessen.
- **Drops (B):** nur von Dungeon-Bossen, jeder gibt mindestens einen. Aurelith hat die beste Chance.
  Seltenheit nach Stufe wie im Bauplan, Abschnitt 8. Ab Stufe 15 steigen die Chancen nicht mehr.
- **Herausnehmen oder Ersetzen** zerstört den Stein, mit Rückfrage. Steine bleiben beim Ablegen des Teils darin.

## 6. Normale Gegner (B) und Look
- **Neue Namen, gleiches Verhalten:**
  - Steinwache (Skelettkrieger)
  - Sonnenschütze (Skelettschütze)
  - Finsterwolf (Schattenwolf, mit hellem Rand)
  - Splitterfalter (Blutfledermaus)
  - Torwache (Lichtschildner, Kupfer matt und nicht orange)
  - Finsternispriester (Dunkler Magier)
  - Strahlstatue (Bolzenturm)
  Gemeinsames Zeichen sind die warmweißen Augen.
- **Umsetzung:** als Aussehens-Varianten derselben Gegner-IDs (`enemyVisuals`, eigener Schlüssel je Dungeon). Im Turm und in den Welten sehen sie unverändert aus.
- **Farbwelten der Flügel (b19):**
  - Tor: Sandstein
  - Glocke: Grünspan und Moos
  - Kristall: Eisblau, heller und kälter
  - Spiegel: Silber und Nachtblau, dunkler mit glatten Platten
  - Mitte: Graublau mit warmweißem Licht
- **Farbregeln:** Gold nur für Legendär, Violett nur für Episch, Rot und Orange nur für Gefahr.
- Die Entwürfe liegen in `entwurf/0.10-dungeon/look/` (N5): Räume `look.js`, Gegner und Bosse mit Bewegung `figuren.js`, zum Ansehen `bewegung.html` (Doppelklick).
- **Farbe Varkalon:** Der Entwurf ist schiefergrau wie Bild b02. Der Steckbrief nennt Sandstein; darauf wäre er auf dem Sandsteinboden schlecht zu sehen und der Steinwache zu ähnlich (Frage 7).

## 7. Etappen D2–D8 (Beschluss 01.01.2027, Reihenfolge wie Bauplan; D2 in zwei Aufträgen: D2a–D2d, dann D2e–D2h)
| Etappe | Inhalt | Prüfung / Test | danach |
|---|---|---|---|
| D2 | Gerüst: Karte aus gen.js ins Spiel (`dungeonMap.js`), Kachel-Kollision, Wegeraster, Schlafen/Aufwachen, Durchlass aus, Sicht in den 7 Helfern, Karte + kleine Karte, Lauf/Tod/3 Wiederbelebungen, Format 25 + Migration, einfacher Look, vorhandene Gegner | Test: 1000 Startwerte (wie pruefung.node.js), Gegner erreicht den Spieler aus jedem Raum, nichts landet hinter einer Wand (Sprünge, Beute, Diener), Migration; Leistung ≤ 12 ms mit 80 Gegnern; speicher-waechter | **Spieltest: Macht das Erkunden Spaß?** |
| D3 | vier Flügel im Look, Mitte, 7 Gegner neu, Fallen (mit sicherem Weg), Heiligtum, Geheimkammer (Riss), Händler | art-director, Silhouettentest, Leistung | kurzer Spieltest |
| D4 | Arena-Ursprung + Dungeon-Zweig in bossKit, Arenatür, Varkalon, Mortheos, Siegel, Speicherpunkt | boss-designer, Kampfdauer mit Krieger 85 und Waldläufer 136 | **Spieltest Bosse** |
| D5 | Thalvyr (Teilziele mit Richtung), Spiegelzwillinge (zweiter Körper) | wie D4 | **Spieltest Bosse** |
| D6 | Aurelith: Auftritt, vier Phasen, Siegelplätze, Ende | wie D4, Leistung (größtes Risiko) | **Spieltest Finale** |
| D7 | Runensteine, Sockelmenü, Dungeon-Menü, Rückfragen | speicher-waechter (Stein am Item), Tests Verkaufen/Zerlegen/Import | Spieltest Steine |
| D8 | Stufen, Sonderregeln ab 15, Rangliste, Titel, Musik, Balance aller 7 Klassen, Patchnotes; Update 0.9 → 0.10 wirklich ausprobieren (erste zweistellige Nummer) | alle Tests, Vorabtest | **ganzer Lauf, dann Release** |

### 7.1 Auftrag D2 im Einzelnen (Teilschritte, je ein Commit mit Test)
Reihenfolge so, dass das Spiel nach jedem Schritt läuft. Der Turm und die Welten dürfen sich dabei nicht ändern: Nach jedem Schritt tower, worlds und obstacles laufen lassen.
| Schritt | Auftrag | Test |
|---|---|---|
| D2a | `js/data/dungeon.js` (Werte) und `js/systems/dungeonMap.js`: Erzeuger aus `versuch/gen.js` übernehmen, eigener Zufall aus dem Startwert, nie `Math.random` | neue Seite `dungeon.test.html`: 1.000 Startwerte mit denselben Prüfungen wie `pruefung.node.js`, gleicher Startwert = gleiche Karte |
| D2b | Begehbarkeitsraster `G.dungeonGrid`, Kollision von Spieler, Gegnern, Geschossen und Begleitern. Abfragen nur, wenn ein Dungeon aktiv ist | 10.000 Zufallsschritte je Radius 10, 16, 40: nie in einer Wand; außerhalb des Dungeons kein einziger Aufruf |
| D2c | Wegeraster und Laufregel, `obsGhost` im Dungeon aus | je Startwert 1–20 aus jedem Raum: Gegner kommt an, Hängen höchstens 0,5 s |
| D2d | Sicht in den zentralen Helfern (Abschnitt 3 Punkt 4), Landung von Sprüngen und Teleports (Punkt 5), Beute und Magnet (Punkt 6) | je Angriffsart ein Gegner hinter der Wand bleibt unverletzt; alle sieben Klassen: jede Fähigkeit einmal an der Wand |
| D2e | Schlafen und Aufwachen je Raum, höchstens 80 wach | schlafende Gegner kosten keine Rechenzeit in der KI; Aufwachen beim Betreten; kein Gegner geht verloren |
| D2f | Boden in Bildkacheln (Punkt 7), große und kleine Karte, Aufdecken | Leistung ≤ 12 ms (95 %), höchster Wert ≤ 25 ms im echten Fenster, Speicher gleichbleibend über 20 Minuten |
| D2g | Lauf: Start, Tod, drei Wiederbelebungen, Ende, Menüeintrag. Gesperrt hinter einem Schalter wie `G.classRelease` | Ablauf ganz durchspielen mit übersprungenen Kämpfen; ohne Aeryx kein Zugang |
| D2h | Format 25 mit Migration und Sicherung (Abschnitt 4) | Migration mit echtem 0.9-Stand, Altstände 0.0 bis 0.8, 0.10-Stand bleibt in 0.9 gesperrt und byte-gleich (so am 01.01.2027 mit 0.8/0.9 geprüft) |

D2a bis D2f ändern kein Speicherformat. So bleibt bis D2h jeder Zwischenstand gefahrlos.

## 8. Versuch D1 – Messung
Messseite `entwurf/0.10-dungeon/versuch/` (`messung.shot.js`, Edge ohne Fenster, 1280×720, fester Zeitschritt 1/60 s).
Rohwerte: `Ausgaben/0.10-dungeon/versuch/messung.txt` (lokal).

**Erreichbarkeit (Gegner läuft über das Wegeraster zum Spieler am Eingang):** Startwerte 1–5, je 14–17 Kampf-/besondere Räume:
**alle erreicht**, längster Weg 38–51 s, festgehangen höchstens 0,1 s.

**Last (3 Startwerte 1/7/42, 80 Gegner alle wach, Spieler läuft mit 380 px/s alle Ziele ab, je ~6800 Bilder):**

| | Median | 95 % | 99 % | höchstens | Bilder > 12 ms |
|---|---|---|---|---|---|
| Logik (update) | 0 ms | 0 ms | 0,1 ms | 7–15 ms | 0–2 |
| Zeichnen (render) | 0 ms | 0,2 ms | 0,3 ms | ~54 ms | 47–50 |

- Wegeraster (Breitensuche, Radius 70 Kacheln im Spiel): 0,015–0,017 ms je Neubau, ~700 Neubauten je Lauf – vernachlässigbar.
- Bildkacheln 256 px: ~1270 gebaut, ~1080 wieder freigegeben, höchstens 192 gleichzeitig; Speicher 10 MB, wach höchstens 50–59 Gegner.
- **Die 12-ms-Grenze (95 %) hält deutlich.** Die ~50 Ausreißer (≈ 0,7 % der Bilder) entstehen, wenn eine frisch gebaute Bildkachel
  zum ersten Mal gezeichnet wird (der Browser rastert sie erst dann). Mit kleineren Kacheln, Vorbauen einer Kachel je Bild und
  sofortigem Rastern beim Bau sank der Höchstwert von 120–148 ms auf ~54 ms. Die Messung ohne Fenster hat keine Grafikkarte;
  in D2 im echten Electron-Fenster nachmessen, dort ist das Rastern meist viel billiger.
- Vorschlag für D2: Kacheln eines Raums beim Betreten im Voraus bauen (wie der Turm den Boden backt) und den Bau über mehrere
  Bilder verteilen; Ziel höchstens 25 ms im echten Fenster.
- **Nachgemessen mit Grafikkarte** (1920×1080, 1.500 echte Bilder, 80 Gegner wach): Bildabstand 95 % 18,4 ms, 99 % 19,8 ms (Bildschirmtakt 17,6 ms), nur 2 Bilder über 25 ms, eines davon der Kartenaufbau am Anfang (461 ms, in D2 hinter eine Einblendung legen). Eigene Arbeit je Bild 95 % 1,0 ms.
- Bilder zum Ansehen: `Ausgaben/0.10-dungeon/versuch/versuch-spiel.png` und `versuch-karte.png` (graue Kästen = Versuch, kein Look).

## 9. Fragen an den Nutzer – entschieden (Beschluss 01.01.2027: alle nach Empfehlung)
1. **Kartenaufbau:** Eingang mit Siegeltor in der Mitte, vier Flügel in den Vierteln, Arena immer am tiefsten Ende des Flügels. *Beschluss (nach Empfehlung): ja (Versuch passt, alle Prüfungen grün).*
2. **Raumzahl:** Zählt der Eingang zu den 21–25 Räumen? *Beschluss (nach Empfehlung): ja. Der Vorhof zählt als Kampfraum, so ergeben sich 22–25.*
3. **Rückweg nach einem Wächter:** ein Sonnenstein in der besiegten Arena bringt zurück zum Eingang, statt eines echten Abkürzungsgangs. *Beschluss (nach Empfehlung): Sonnenstein, weil ein Gang aus dem tiefsten Raum zur Mitte die Flügel zerschneiden würde.*
4. **Gegner wachen auf**, wenn ihr Weg zum Spieler höchstens 40 Kacheln (2 560 px) lang ist, und schlafen außerhalb von 70 Kacheln wieder ein (zurück an den Platz). *Beschluss (nach Empfehlung): ja.*
5. **Runenstein-Verbessern:** Bedarf 10 · n, Opfer Episch 10 / Legendär 25 / MIMO 60 + 50 % der Erfahrung darin. *Beschluss (nach Empfehlung): so starten, in D7 mit echten Drops nachmessen.*
6. **Fokus und Untergrenze:** Fokus wirkt als eigener Faktor, dazu eine Gesamt-Untergrenze der Abklingzeit von 0,3 (heute gibt es nur die Talent-Grenze). *Beschluss (nach Empfehlung): ja, Wert nach Messung in D7.*
7. **Boss-Fragen** aus `docs/patch-0.10-bosse.md` Abschnitt 8: Todesangriff nur bei Aurelith P4, Mindestdauer 12 s je Phase, zwei Lebensbalken bei den Zwillingen, Namensnähe Mortheos/Morvath. Dazu: Varkalon schiefergrau statt Sandstein. *Beschluss (nach Empfehlung): alle vier wie dort vorgeschlagen, Varkalon schiefergrau.*
8. **Aussehen der normalen Gegner** als Varianten derselben IDs (Verhalten und Werte bleiben, Speicher und Rangliste unberührt). *Beschluss (nach Empfehlung): ja.*
