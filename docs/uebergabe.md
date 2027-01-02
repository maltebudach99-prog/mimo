# Übergabe – Stand 02.01.2027, nach Nachtschicht 2 (**0.10 Dungeon in Arbeit** auf `patch/0.10`, **D3 fertig, D4 fertig** (Varkalon, Mortheos); G.VERSION 0.9, **Format 25**; 0.9 veröffentlicht `v0.9`; Browser unverändert 0.5.1)

## 0.10 Etappe D3 – Stand nach Nachtschicht 1 (02.01.2027)
Nachtauftrag: `Ausgaben/nachtauftrag-2027-01-02.md`, Bericht: `Ausgaben/nachtbericht-2027-01-02.md` (Einzelheiten, Messwerte, „Selbst entschieden“).
**D3a fertig (hochgeladen):**
- Die 7 roten Dungeon-Tests: Ursache war ein offenes Stufenaufstieg-Fenster (Pause `upgrade`). Seit dem Aufholen töten die Kampftests mehr Gegner, der Testspieler steigt auf. Der Test wählt den Aufstieg jetzt wie ein Spieler (`settle()`). Commit 046bc90 „Zwischenstand D3 Teil 1“.
- Neue Tests in `tests/dungeon.test.html`: feste Stärke (in jeder Welt gleich, Lichtschildner-Faktor), Aufholen (weit schneller, nah normal, Deckel; Gegenprobe mit max=1 schlägt an), Wächtertür (zu/auf, Schild, Karte, Kampfräume erreichbar, abschaltbar). code-pruefer: 2 Befunde behoben (Schild-Schrift, Tür bei vorhandenem Siegel offen). redakteur: Texte in Ordnung. Commit 1e0fd7a.
- Tests: dungeon 47/47, obstacles 52/52, enemies 109/109, allies 16/16, tower 88/88, worlds 43/43.
- Magier 85 mit ausweichendem Bot: 0 Tode (ohne Ausweichen 7/31) → Werte bleiben 2000/40 (balance-analyst). Bot: `Ausgaben/0.10-dungeon/d3/raumbot.gen.js`, 11. Parameter `1` = ausweichen, Parameter nie leer lassen (z. B. `… 21,42,99 2000 40 storm 1`).
- Keine Patchnotes zum Dungeon (kommen erst bei der Freischaltung in D8).
**D3b (Umgebung) – Vorarbeit aus Schicht 1 (inzwischen fertig, siehe unten):**
- Fertig: heller Schein unter dem Helden (`js/data/dungeon.js` `look.heroGlow`, `js/world/dungeonScene.js` `renderHero`, Aufruf in `js/main.js` `render` nach `world.renderLit`), Commit 8b07c86, Bild `Ausgaben/0.10-dungeon/d3/n2-held-schein.png`. Außerdem `G.obstacles.reserve(n)` (mehr Plätze, Standard bleibt 96, Test „Kapazität“ in obstacles 53/53), Commit e21bfbd; wirkt nur mit Dungeon-Wänden (`this.limit` in setRoom, Turm/Welten bleiben 96 auch nach dem Dungeon), Commit 14570ac – noch nirgends aufgerufen, gedacht für die Steine. Hinweis code-pruefer: `js/world/roomPainter.js` `MAXK = 96` (nur Turm, unkritisch); PMAX 4096 wächst nicht mit.
- Vorbereitet: `Ausgaben/0.10-dungeon/d3/n2-daten-vorschlag.md` (daten-designer: Paletten je Bereich, Hindernisse und Schmuck, Platzregeln, größter Gegnerradius 24 px → Mindestlücke 96 px, Schlüsselaufbau). Noch nicht am Spielbild geprüft.
- **Wichtig für die Steine:** `G.obstacles` fasst `MAX = 96` für die ganze Karte (ein `setRoom`). Für den Dungeon braucht es entweder das Laden je Raum samt Nachbarn oder eine höhere Grenze nur im Dungeon (Turm bleibt 96). Außerdem kennt das Wegeraster (`G.DungeonWalls`) nur Wände. Steine müssen in Wegeraster, Gegnerplätze (`DungeonRoster.populate` spots), Beute, Sprünge und Erscheinen eingehen. Kein zweites Hindernis-System. Befund Schicht 1: `js/systems/obstacles.js` Z. 42 `const MAX = 96` (Typed Arrays im Konstruktor, `setRoom` kappt bei MAX, `add` gibt −1). **Erledigt:** `reserve(n)` – der Dungeon ruft es beim Betreten vor `setRoom` auf (etwa 25 Räume × 8–12 Steine ≈ 300). Polygonpunkte bleiben auf PMAX 4096 begrenzt: Steine als Kreis/Rechteck oder mit wenigen Punkten.
Testordner `Desktop\MIMO-Dungeon-Test` unverändert (Platz 1 noch Krieger St. 100, für D3 auf Krieger 85 umstellen, vorher sichern).
**Nachtschicht 2 – D3b Umgebung FERTIG (N2):** `js/data/dungeonLook.js` (Farben je Bereich, Steine, Schmuck), `js/systems/dungeonProps.js` (Anordnung aus dem Startwert an `map.props/propBlock/flat`), `js/world/dungeonPainter.js` (Boden, Wände, Tore, Steine, Bewegung) – Aufruf in DungeonScene.
Wegeraster führt um Steine (`DungeonWalls.prop`); wer ihm folgt, bekommt KEINE zusätzliche Umleitung (`steer`), beides zusammen ließ Gegner zittern (65 von 1278 Läufen hingen, jetzt 0). Prüfskripte und Bilder: `Ausgaben/0.10-dungeon/d3/` (steine-1000.node.js, raum.shot.js, extra.shot.js, dungeon-mess.ps1, art-director-n2.md).
**N3 FERTIG – sieben Gegner im Dungeon-Aussehen:** `js/entities/dungeonEnemies.js` (Zeichner aus figuren.js, vorgezeichnete Bilder je Haltung), Haken `enemyVisuals.setSkin/skinOf` (main.js applyWorldTheme). Werte, IDs und Trefferflächen unverändert, Turm und Welten wie vorher.
**N4 FERTIG – besondere Räume:** `js/data/dungeonSpecial.js` (Werte), `js/systems/dungeonSpecial.js` (Plan + Regeln), Wirkungen in main.js (`dungeonSpecialStart` … `dungeonLoot`), Zeichnung in dungeonPainter.js.
Verbrauchtes in `lauf.verbraucht` (h/s/r<Raum>, g) – Format bleibt 25. Reihenfolge: markieren, gutschreiben, EIN save('dungeon'). Truhen erst nach 3 geräumten Kampfräumen (sonst Farm durch Aufgeben). Rissige Wand: `DungeonWalls.strike` aus combat.js (hitArea/hitArc/hitLine/Geschoss), 3 Treffer.
Fallen = G.GroundZones; `G.dungeonSpecial.safe` garantiert einen Weg, den nie eine Falle trifft (1000 Startwerte geprüft).
**N5 FERTIG – D4 mit zwei Wächtern:** `bossKit.area(sys)` = Kampffläche (Turm/Welten: Weltmitte wie bisher; Dungeon: `enemySystem.bossArea`), eigener Commit 4c6a7e0.
Varkalon und Mortheos: Daten `js/data/dungeonBosses.js` (wird in bosses.js/enemies.js eingemischt), Skripte `js/systems/bossVarkalon.js`, `bossMortheos.js`, Zeichnung `js/entities/dungeonBosses.js`. Anteil-Schaden und Mindestdauer je Phase (22 s): `hits` → `bk.dg`.
Arenakampf in main.js (`dungeonArenaTick/End`, `dungeonBossDefeated`): Tür schließt 130 px hinter dem Eingang nach 1,2 s, Sieg = Siegel + Speicherpunkt + Sonnenstein (Rückweg zum Eingang). Welche Arena kämpft: `G.dungeonData.arenaBoss.on` (Thalvyr, Zwillinge noch false = Siegel beim Betreten).
Messung (Bot, weicht fast perfekt aus; `Ausgaben/0.10-dungeon/d3/bossbot.gen.js`): Krieger 85 Varkalon ≈ 71–75 s, Mortheos ≈ 100 s; Waldläufer 136 wird von der Mindestdauer gehalten; Magier 85 braucht 200–300 s (schwache Messfigur, balance-analyst prüfen).
Abweichungen vom Steckbrief Varkalon: dreht 0,75 statt 1,2 rad/s, Schild −65 % statt −75 % und unten beim Rammen/Springen/Erholen (sonst trafen Fernkämpfer nur den Schild). Noch nicht gebaut: Stufe-5-Angriffe, Randpfeile, verwüstete Arena am Ende.
**Nächste Schritte:** Spieltest durch den Nutzer (Platz 1 Krieger 85), danach D5 Thalvyr und Spiegelzwillinge (zweiter Boss-Körper im Kit nötig).
## 0.10 Etappe D2 Teil 2 (D2eâ€“D2h) (01.01.2027, patch/0.10) â€“ Format 25, Dungeon fÃ¼r Spieler gesperrt (G.dungeonRelease)
- Commits: D2e 1a9a2fc, D2f b564770, D2g 1c79a83, D2h 774396e. Nach D2h-Commit lokal noch: kleine Karte 4 px je Kachel (`js/data/dungeon.js` mini.tilePx), Fenster â€žDungeonâ€œ 680 px breit (`css/style.css`) â€“ beim nÃ¤chsten Upload mitnehmen.
- D2e `G.DungeonRoster` (js/systems/dungeon.js): RÃ¤ume mit Gegnergruppen (`js/data/dungeonRooms.js`), schlafen/aufwachen (Raum betreten oder Weg â‰¤ 40), Einschlafen > 70, hÃ¶chstens 80 wach, nichts geht verloren; AuffÃ¤chern im Gang (enemyAI laneOf, dungeonMap.flowDir); Platztausch mit SichtprÃ¼fung.
- D2f Bildkacheln (dungeonScene), `G.DungeonFog`, kleine Karte und groÃŸe Karte (`js/ui/dungeonMap.js`, M/Tippen, Maus/Rad/Pinch/Controller), Einblendung. Siegeltor warmweiÃŸ, ArenatÃ¼r hellblau.
- D2g `G.DungeonRun`, Fenster â€žDungeonâ€œ (`js/ui/dungeonMenu.js`, MenÃ¼leiste + MenÃ¼-Ãœbersicht nur bei G.dungeonVisible()), Zugang nach Aeryx (progression.bossKills, Ã¼bersteht Prestige), drei Wiederbelebungen an der letzten Siegel-Arena, vierter Tod/Aufgeben/Sieg â†’ Hauptspiel. Turm, Weltwechsel, Prestige im Dungeon gesperrt.
  **VORLÃ„UFIG:** Arenen und Aurelith leer, Betreten gibt das Siegel bzw. den Sieg (Texte sagen es). publish.ps1 lehnt jedes Desktop-Release ab, solange `G.dungeonRelease.zitadelle` false ist (geprÃ¼ft mit -DryRun).
- D2h Format 25: Migration 24 â†’ 25 (Slices `dungeon`, `runen`; offen aus Aeryx), â€žSicherung von vor 0.10â€œ (pre010Key, slots/slotManager/datenschutz), `G.RuneStore` (`js/systems/runes.js`, nur Vorrat, repariert statt verwirft).
  Offener Lauf: weiter im Fenster â€žDungeonâ€œ am letzten gerÃ¤umten Raum; mitten im Kampf geschlossen (lauf.kampf) kostet beim Laden eine Wiederbelebung (kein Doppelabzug nach Tod). PrÃ¼fstand `tests/fixtures/save-v0.9.js` (v0.9-Code aus save-v0.8.js, nie Ã¤ndern). speicher-waechter: Entwurf und Ergebnis in Ordnung.
- Tests: **GESAMT: 1234/1234 bestanden** (alle Seiten, nach D2h). dungeon 44/44 (ganze LÃ¤ufe 5 Startwerte, vier Siegel, Tor, vier Tode, Sperren, Neustart mitten im Lauf).
- Leistung (`Ausgaben/0.10-dungeon/d2/messung.md`): enemies/worlds 3Ã— gegen v0.9 gleich. Electron 80 wach: p95 1,3 ms, hÃ¶chstens 23,4 ms (ohne Last); unter Last (20 min, Testseiten parallel) einmal 35,6 ms. p99 beim Laufen 19 ms (vermutlich Bildkachel-Bau).
- Kennzahlen (1000 Startwerte): RÃ¤ume mit echter Wahl (â‰¥ 3 sichtbare Wege) Median 5 (2â€“9); Sackgassen je Karte 9 (7â€“12), davon ohne Arenen/Geheim/Aurelith/Eingang 2 (0â€“4).
  Laufdauer ohne Bosse: Laufweg alle RÃ¤ume â‰ˆ 5,3 min (4,4â€“6,0), nur Arenen â†’ Aurelith â‰ˆ 4,6 min; Kampf mit Krieger St. 100 (LegendÃ¤r +5) 1â€“2 min â†’ etwa 6â€“7 min je Lauf.
- Spieltest: `Desktop\MIMO-Dungeon-Test` (Startdatei â€žMIMO-Dungeon-Test starten.cmdâ€œ, eigenes Profil `profil`; Platz 1 Krieger, 2 Magier, 3 Paladin, je St. 100, 7 legendÃ¤re Teile +5, alle Bosse besiegt, Dungeon offen; aus Testdaten). Einmal geprÃ¼ft: Lauf startet, 113 Gegner, Aufgeben zurÃ¼ck.
- Wackler: worlds â€žSpielgefÃ¼hl auf Hoch â€“ Aeryxâ€œ (Grenze 12 ms) nur unter Last (diesmal nicht aufgetreten). v0.9-Vergleich: enemies einmal 108/109 in der Vergleichsfassung.
- Offen/VorschlÃ¤ge: art-director â€“ Held im Pulk schwer zu finden (heller Schein unter dem Helden), Wandkante krÃ¤ftiger, Eingang-Ring neutraler, Legende 13 px; Rand-Rot ist die vorhandene Schadensanzeige.
  Bei Startwert 11 blieben 11 Gegner in einem Raum Ã¼brig (stehender Krieger erreicht sie nicht â€“ vermutlich feste Kanone/FernkÃ¤mpfer hinter SÃ¤ule; prÃ¼fen). Tod im Dungeon zÃ¤hlt nicht in stats.deaths, Meisterschafts-Lauf lÃ¤uft weiter (Entscheidung offen).
  Gegner in unbetretenen RÃ¤umen sind auf schwarzem Grund sichtbar (Gestaltungsfrage). setSolid informiert obstacles.version noch nicht (D3/D4). D7: Item-Laden muss `rune` Ã¼bernehmen.
- NÃ¤chste Schritte: Spieltest durch den Nutzer; D3 erst auf Anweisung.

## 0.10 Start + Etappe D2 Teil 1 (D2aâ€“D2d) (01.01.2027, patch/0.10) â€“ ohne FormatÃ¤nderung, kein Zugang fÃ¼r Spieler
- Start: `## 0.10 (in Arbeit) â€“ Versunkene Sonnenzitadelle` in CHANGELOG/patchnotes, `$devBranch = 'patch/0.10'`, `$devBase = 'patch/0.9'`, CLAUDE.md/Roadmap,
  BeschlÃ¼sse in patch-0.10-dungeon-plan.md (Abschnitte 2/3/4/7/9) und patch-0.10-bosse.md Abschnitt 8. Commits: 40701ff Start, 0e84dd6 D2a, 93c8658 D2b, 423f079 D2c, f2db915 D2d.
- D2a `js/data/dungeon.js` + `js/systems/dungeonMap.js` (Erzeuger aus entwurf/â€¦/gen.js, mulberry32, nie Math.random). D2b `G.DungeonWalls` an `G.obstacles.setRoom(â€¦, walls)`
  (Kollision Spieler/Gegner/Geschosse/Begleiter; ohne Dungeon walls = null). `js/world/dungeonScene.js` Zeichnen. `G.game.dungeonEnter(seed)/dungeonLeave()` nur fÃ¼r Tests, kein MenÃ¼.
  D2c Wegeraster (BFS ab Spielerfeld, Reichweite flow.radius 70). D2d Sicht/Landung: `sees`, `landSpot`, `placeFrom`; Treffer, SprÃ¼nge, Blink, Diener, BeschwÃ¶rungen,
  Partnerwahl, Felder, Sog, Statusverbreitung, Beute/Magnet â€“ alles nur mit `G.obstacles.walls`.
- Tests: Pflichtseiten dungeon/tower/worlds/obstacles/abilities/allies/classes/enemies zuletzt GESAMT: 416/417 (einmal Ymrak-Wackler, danach 2Ã— enemies 109/109);
  davor 416/417 nur Aeryx-Leistung 12,15 ms bei Last. dungeon 25/25 (alle 7 Klassen jede FÃ¤higkeit an der Wand, 17 Angriffsarten).
- Leistung enemies/worlds 3Ã— abwechselnd gegen v0.9: gleich (`Ausgaben/0.10-dungeon/d2/messung.md`). MIMO + OBS liefen (nicht beendet).
  Bilder `Ausgaben/0.10-dungeon/d2/karte-startwert-7.png`, `gegner-um-die-ecke.png` (Skript d2.shot.js fÃ¼r shot.ps1).
- Offen/fÃ¼r spÃ¤ter: D2eâ€“D2h (eigener Auftrag; D2e Schlafen/Aufwachen, D2g Turm/Weltwechsel im Dungeon sperren). Gegner-Platztausch kartenweit erst mit D2e prÃ¼fen.
  `setSolid` (Siegeltor Ã¶ffnen) informiert obstacles.version/Karten-Raster noch nicht (D3/D4). Wackler: worlds Aeryx â€žSpielgefÃ¼hl auf Hochâ€œ (Grenze 12 ms) unter Last,
  enemies â€žFrostriese Ymrak â€¦ kein Fenster nach dem Prall am Eisblockâ€œ einmal. Im Gang laufen Gegner hintereinander (Bild 2) â€“ Gruppenverhalten ggf. D2e.

## Release 0.9 verÃ¶ffentlicht (01.01.2027, patch/0.9) â€“ Paladin freigeschaltet, Version 0.9, Format 24
- Schritt 1: Leistung enemies/worlds 3Ã— abwechselnd gegen v0.8 gleich (ein Wackler in enemies, 8 Wiederholungen grÃ¼n). FÃ¼chsin E20 ohne Fluss 15 Startwerte: vor P5b 12/15, jetzt 14/15 â†’ Streuung.
- Schritt 2: classes.js (2 Zeilen), G.VERSION 0.9, package.json 0.9.0, Datum 01.01.2027 + drei short-Zeilen (Titelkarte). SpielprÃ¼fung, Controller, Umstieg 0.8 â†’ 0.9, Bilder: `Ausgaben/0.9-release/pruefung-schritt1.md`.
- Alle Tests: GESAMT: 1186/1186 bestanden. Offen zur Entscheidung: quests.js:63 â€žallen 6 Klassenâ€œ, â€žUltimative Himmelsurteilâ€œ, Sicherungssatz fÃ¼r 0.7-Springer.
- Nach â€žJaâ€œ (01.01.2027): quests.js:63 â€žMit 6 Klassen â€¦â€œ, â€žUltimative FÃ¤higkeit Himmelsurteilâ€œ (Fund 3 bleibt), Tests quests/patchnotes/i18n/release 77/77.
  Upload patch/0.9 Commit ff18efc; DryRun + LocalBuild ok; **Vorabversion v0.9 angelegt** (vier AnhÃ¤nge, latest weiter v0.8, main 1a6318f).
- Testordner `%USERPROFILE%\Desktop\MIMO-Vorabtest-0.9` (zwei .cmd, profil-a-zip, profil-b-update mit vorabtest.json; 0.8 = Downloads\MIMO-windows (4)).
- Nutzer-Test ok: (a) neues ZIP startet, (b) Update 0.8 â†’ 0.9, Krieger bleibt. Auf â€žOK, freigebenâ€œ: `-Promote` â†’ v0.9 ist das neueste Release (4 AnhÃ¤nge, MIMO-windows.zip),
  Download-Seite leitet auf v0.9/MIMO-windows.zip, main unverÃ¤ndert 1a6318f. Bauordner `%TEMP%\mimo-publish\upload-v0.9` gelÃ¶scht; Desktop\MIMO-Vorabtest-0.9 bleibt.
- Roadmap, Bauplan 0.9 und CLAUDE.md auf â€žverÃ¶ffentlichtâ€œ gesetzt. Hotfixes fÃ¼r 0.9 Ã¼ber `patch/0.9.Z` (Ablauf CLAUDE.md â€žDesktop-Hotfixâ€œ, `-FetchMain â€¦ -Tag v0.9`), 0.8.Z gibt es nicht mehr.
- NÃ¤chste Schritte: 0.10 Dungeon erst auf Anweisung (zuerst `## 0.10 (in Arbeit)` in CHANGELOG/patchnotes, dann `$devBranch = 'patch/0.10'`, `$devBase = 'patch/0.9'`;
  erste zweistellige Nebennummer: publish.ps1, Versionsanzeige und Update-Vergleich prÃ¼fen). Politur-Ideen art-director (Pause-Knopf in der Klassenwahl, Untertitel, Listenfiguren) fÃ¼r spÃ¤ter.

## 0.9 Etappe P5b Bestienform + FÃ¼chsin (01.01.2027, patch/0.9) â€“ ohne FormatÃ¤nderung (Format 24), Paladin weiter gesperrt
- Fehler behoben: Bestienform-basicOverride bekam `manaCost: 0`, `animTime: 0.24` (vorher NaN â†’ nie ein Klauenhieb, auch 0.8). player.attackAnimTime fÃ¼r attackProgress.
- GeistfÃ¼chsin `manaTempoExp: 0.5` (Erwachen erbt es). Tests abilities (alle Grund-/Ersatz-Angriffe gÃ¼ltig) + classes (Erwachen, Bestienform-Ablauf; Gegenprobe alter Stand scheitert).
- Messung `Ausgaben/0.9-p5b/messung.md` (Bot `Ausgaben/0.9-p5b/bot/`, â€žformâ€œ = Baum mit Bestienform, Platz 4): FÃ¼chsin im Feld, BestienzÃ¤hmer mit Form E10 38 â†’ 30 s. Nichts nachgeregelt.
  Bild `Ausgaben/0.9-p5b/bogen-bestienform.png` (art-director: in Ordnung; Politur-Ideen: spitze Krallenstriche, stÃ¤rkere Prankenbewegung, Pranke wechseln).
- Offen: Leistung enemies/worlds gegen v0.8 ruhig messen (MIMO + OBS liefen, MIMO nicht beendet; v0.8-Kopie scratchpad â€¦\395981142016\scratchpad\v08).
  Lebensraub der Form im Spiel prÃ¼fen (Reserve-Vorschlag 12 % â†’ 8 % bei Rang 5). Nebenbefund hud.js:410 Abklinganzeige nutzt Klassen-Abklingzeit.

## 0.9 Etappe P5 Mana-Kosten des Grundangriffs (01.01.2027, patch/0.9) â€“ ohne FormatÃ¤nderung (Format 24), Paladin weiter gesperrt
- Magier/Nekromant: Kosten des Grundangriffs Ã· âˆšAngriffstempo (nur Tempo > 1). Daten `attack.manaTempoExp: 0.5` (classes.js), Rechnung nur player.js Grundangriff.
  Keine Anzeige der Grundangriff-Kosten im Spiel (geprÃ¼ft). Patchnotes Balance (redakteur, keine WidersprÃ¼che). 4 neue Tests in classes.
- Messung `Ausgaben/0.9-p5/messung.md` (Bot `Ausgaben/0.9-p5/bot/`, Vorher-Kopie im Scratchpad vorher-p5): mit Fluss Magier E10 60 â†’ 23 s, Nekromant 46 â†’ 31 s
  (Krieger 24, WaldlÃ¤ufer 28) â€“ im Bereich, kein Nachregeln. Wald frisch: Rauschen. Kein unendliches Mana (Grenztempo steigt, Nekromant mit Fluss + Unendlichkeit 6,6).
- Offen fÃ¼r den Nutzer: GeistfÃ¼chsin gleiches Mana-Muster (am Boss scheitern 39â€“58 % der Grundangriffe, Mana 11â€“23 %) â€“ nur gemessen.
  Nebenbefund code-pruefer: Bestienform-basicOverride (abilities.js:821) ohne manaCost â†’ `mana >= NaN` â†’ Klauenhieb vermutlich nie (schon 0.8), im Spiel ungeprÃ¼ft.
- NÃ¤chste Schritte: wie bisher Spieltest/Abnahme â†’ Freischaltung â†’ Vorabtest â†’ Release (nur auf â€žPatch hochladenâ€œ + â€žJaâ€œ).

## 0.9 Etappe P4b (01.01.2027, patch/0.9) â€“ ohne FormatÃ¤nderung (Format 24), Paladin weiter gesperrt
- PortrÃ¤ts neu im Stil der Titelfigur (Entwurf entwurf/0.9-p4b/, BÃ¶gen Ausgaben/0.9-p4b/bogen-portraets.png + bogen-kampf.png, Urteil art-director.md: â€žgleiche Figurâ€œ).
  Achtung Ausschnitt: rechter Streifen schneidet OBEN LINKS, linker Streifen UNTEN RECHTS.
- Zorn: kostenlos war schon seit P2 (getManaCostMultiplier); neu nur Beschreibung, Patchnotes, Test. Letzte Zuflucht: Test mit echtem Pyrkarun-Todesangriff, Verhalten unverÃ¤ndert.
- Rahmenfarbe: classes.js portraitFrame (Paladin #8fc8ff / Finsternis #e3e8f0), ultimatePortrait.load. Freigabe-Kopie scratchpad/frei auf P4b-Stand gebracht.
- NÃ¤chste Schritte: Nachtauftrag N2 (Release-Vorbereitung ohne Release) â€¦ laut Nachtbericht.

## Nachtauftrag Schicht 2 (01.01.2027 ab 03:00, patch/0.9) â€“ nur PlÃ¤ne, EntwÃ¼rfe und Messungen, kein Spielcode geÃ¤ndert
- **Balance-Befund (wartet auf den Nutzer):** Magier und Nekromant verhungern am Mana, weil der Grundangriff Mana kostet und die Regeneration nicht mit der AusrÃ¼stung wÃ¤chst (auch in v0.8).
  Vorschlag: Kosten des Grundangriffs Ã· âˆšAngriffstempo. Zahlen in Ausgaben/0.9-n3/auswertung-2.md, Bot 2 in Ausgaben/0.9-n3/bot2/ (kurze ParallellÃ¤ufe, 300 KÃ¤mpfe in 90 s).
- Alle Testseiten (fÃ¼nf Gruppen): 1179/1180, der eine Fehler war ein Wackler in obstacles (Aeryx, Wolkensturz): Ein Gegner der laufenden Welle tÃ¶tete die Testfigur mitten im Sprung. Test behoben, 14/14 Wiederholungen grÃ¼n. Kein Spielfehler.
- Umstieg: Prestige und Turm-Fortschritt 0.8 â†’ 0.9 gleich; Paladin-Stand bleibt in 0.8 gesperrt und byte-gleich (Ausgaben/0.9-release/umstieg.md).
- Turm-Ruckler mit Grafikkarte 134â€“192 ms, ein Bild beim Szenenwechsel; Vorschlag Blende in 0.10. Dungeon-Versuch mit Grafikkarte: 99 % der Bilder unter 20 ms.
- N5: alle Gegner, Varkalon, Aurelith neu mit Bewegung (entwurf/0.10-dungeon/look/figuren.js, bewegung.html, BÃ¶gen Ausgaben/0.10-dungeon/look/r5-*.png).
- N6: KlingentÃ¤nzerin neu nach Vorlage 09 (tanz.js, BÃ¶gen r4-*.png); Plan 0.11 jetzt mit FÃ¤higkeiten, Waffen, drei TalentbÃ¤umen, gefÃ¤hrlichen Kombinationen. Kein Mana.
- Plan 0.10: Runenstein-Rechnung fÃ¼r zwei StÃ¤nde, D2 in acht Teilschritten. Plan 0.12: Aussehen je Waffe, 52 statt 48 Formen.
- NÃ¤chste Schritte: Fragen in den PlÃ¤nen beantworten lassen; 0.9 Spieltest und Abnahme â†’ Freischaltung â†’ Vorabtest â†’ Release.

## Nachtauftrag N3â€“N7 (01.01.2027, patch/0.9) â€“ nur Tests und PlÃ¤ne, kein Spielcode geÃ¤ndert
- N3 Bot-LÃ¤ufe (Ausgaben/0.9-n3/, Bot bot/bot.js, LÃ¤ufe bot/runs/, Auswertung auswertung.md + out/summe-*.txt): 0 Fehler, 0 auÃŸerhalb, 0 Boss hÃ¤ngt.
  Dauerlauf 60 min Spielzeit mit Musik + Paladin: Heap gleich 73 MB, keine Fehler. Kein Spielfehler â†’ keine Fix-Commits.
- Turm-Ruckler (turm/turm.md): erstes Bild ~117 ms = erstes drawImage des gebackenen Bodens (roomPainter.js), Speichern < 1 ms. Nicht behoben (nur verschoben), VorschlÃ¤ge in turm.md.
- N4 Dungeon: Versuch entwurf/0.10-dungeon/versuch/ (gen.js, versuch.js, pruefung.node.js, messung.shot.js), Plan docs/patch-0.10-dungeon-plan.md, Bosse docs/patch-0.10-bosse.md.
- N5 Look-Entwurf entwurf/0.10-dungeon/look/, BÃ¶gen Ausgaben/0.10-dungeon/look/ (Runde 4 eingebaut, ungeprÃ¼ft; Lesbarkeitstest lesbar.html). N6 Figur entwurf/0.11-klingentaenzerin/ (Runde 3, Mantel offen; Urteile Ausgaben/0.11-klingentaenzerin/entwurf/art-director.md). N7 Plan docs/patch-0.12-â€¦.
- NÃ¤chste Schritte: Fragen in den PlÃ¤nen beantworten lassen; 0.9 Abnahme â†’ Freischaltung â†’ Vorabtest â†’ Release.

## 0.9 Release-Vorbereitung N2 (01.01.2027, patch/0.9) â€“ kein Release, Paladin gesperrt
- Tests items, vorschau.node.js, classes gelten jetzt gesperrt UND frei: beim Release nur noch zwei Zeilen in classes.js (Ausgaben/0.9-release/freischaltung.md).
- Freigabe-Kopie scratchpad/frei09: alle Seiten grÃ¼n auÃŸer den (jetzt umgebauten) Sperr-PrÃ¼fungen. Umstieg 0.8 â†’ 0.9 aller sechs Klassen ok, Paket ok gegen
  den 0.8-Updater, Aeryx gleich schnell wie v0.8 (Ausgaben/0.9-release/*.md). Plan Abschnitt 12 = Plan â†” gebaut.
- Testfehler gefunden: balance â€žGetter lesen den abgeflachten Wertâ€œ war datumsabhÃ¤ngig (neue Items schlieÃŸen je nach Tag Quests ab â†’ XP â†’ Stufe);
  Vergleich jetzt auf gleicher Stufe. Patchnotes aufgerÃ¤umt (redakteur), Eisreich-Zahl nachgerechnet (27 %).

## 0.9 Etappe P4 Abschluss (31.12.2026, patch/0.9) â€“ ohne FormatÃ¤nderung (Format 24), Paladin weiter gesperrt
- Testfehler Zufall 1307049277 (tower, Skorvash): Testfehler, kein Spielfehler â€“ mehrere FlÃ¤chentreffer auf den betÃ¤ubten Boss in einem Bild unter die 5-%-Grenze des Tests,
  Ebene endet, gepooltes Objekt neu vergeben. Schon in v0.8. Fix im Test: Grenze in e.absorb (auch innerhalb eines Bilds) + PrÃ¼fung â€žBoss noch im Kampfâ€œ je Bild.
- Titelfigur (paladinLook.drawFront), Klassenwahl-Vorschau kleiner, PortrÃ¤ts (3 JPG, Entwurf entwurf/0.9-p4/), portraitUltimate hell/dunkel, ultimatePortrait.pending.
- KlÃ¤nge wrathEnd/vowCast/graceBeam/skyVerdict/darkPath (effects.js, music.js), noFaithMark, Abzeichen lifeBack, Schlagspur-Kante 0,5. Plan Abschnitt 10 abgearbeitet (Stand im Plan).
- Messung `Ausgaben/0.9-p4/messung.md` (Bot `Ausgaben/0.9-p4/messung/`; runs/ enthÃ¤lt den Krieger-Stand eingebettet â€“ lokal, lÃ¶schen). Keine Werte geÃ¤ndert.
- Teststand `Ausgaben/teststand-0.9-p4-paladin72.mbsave` (Paladin St. 72, 11 Paladin-Waffen, legendÃ¤re AusrÃ¼stung, Schutz-Baum; aus Testdaten).
- Bilder `Ausgaben/0.9-p4/bogen-*.png` (+ Einzelbilder, pfad/). Freigabe-Kopie im Scratchpad (frei/) â€“ alle Seiten grÃ¼n auÃŸer dem gewollten Sperr-Test items.
- Neue Tests: classes (PortrÃ¤t hell/dunkel, Paladin-Rundlauf), music (Paladin-KlÃ¤nge), talents (kein violettes Abzeichen).
- Offen fÃ¼r den Nutzer: Spieltest; Fragen Zorn = FÃ¤higkeiten gratis?, Letzte Zuflucht gegen Todesangriffe?, Rahmen der PortrÃ¤t-Einblendung Gold fÃ¼r alle Klassen.
- NÃ¤chste Schritte: Abnahme P4 â†’ Freigabe-Schalter + Tests anpassen â†’ Update-Test 0.8 â†’ 0.9 â†’ Release `-DesktopRelease -Tag v0.9` (nur auf â€žPatch hochladenâ€œ + â€žJaâ€œ).

## 0.9 Etappe P3b Balance (31.12.2026, patch/0.9) â€“ ohne FormatÃ¤nderung (Format 24)
- Abflachung: `G.balance.itemCurve` (js/data/balance.js, soft/scale: Schaden 120/60, Tempo 60/40, Krit-Schaden 150/75), Formel nur in
  `G.itemMath.diminish`, angewandt nur in `inventory._effective` (von totals() und effectiveDelta genutzt). Magische Klassen: Schaden + Magieschaden
  ein gemeinsamer Topf. t.raw = Rohsumme (Anzeige â€ž(Summe X)â€œ im Inventar, Hinweis `inv.totDamped`), Tooltip-Vergleich = wirksamer Unterschied
  inkl. Waffenboni/Klassenregel (`inv.ttDamped` nur wenn die Kurve greift). Leben/RÃ¼stung/Krit-Chance unverÃ¤ndert (RÃ¼stung flacht schon ab, Krit-Chance max 95 %).
- Verbessern: statBonusPerLevel 0.06 (+10 = +60 %), jede Stufe â‰¥ +0,1, Deckel max Ã— 2 bleibt (Platz fÃ¼r 0.12 Erwachen). Nur baseStats gespeichert â†’ keine Migration.
  cleanupCandidates merkt verbesserte Teile nie vor (speicher-waechter: Vergleich kann kippen).
- Gegner: waves.js `scaling.late` {from 24, hp 0.0003, damage 0.00012, reward 0.0001} Ã— (eâˆ’24)Â², nur Hauptwelten ohne growth und nicht in der
  Turm-Kurve (scalingFor ohne worldDef). MIMO growth 0.105/0.045 (statt 0.12/0.04). Turm Stufe II hp 9,5 (statt 13), III hp 130 / damage 9,8 (statt 169 / 10,9).
- Messung `Ausgaben/0.9-p3b/messung.md` (Bot `bot/`, Klassen `klassen/`; `bot/runs/` enthÃ¤lt die privaten StÃ¤nde eingebettet â€“ lokal, wurden nicht gelÃ¶scht,
  weil LÃ¶schen mit Platzhalter abgelehnt wurde; ebenso alter Ordner `bot/out/vorher`). Alte Werte als Spielkopie im Scratchpad (vorher-code), v0.8 in scratchpad/v08.
- Tests: balance (+4 neue: Kurve, +1â€¦+10, Anzeige = Rechnung + Laden + Magier-Topf, Turm ohne spÃ¤tes Wachstum), crafting/tower angepasst. Alle Seiten 1171/1172,
  nur worlds Aeryx (Rechner; v0.8 auf diesem Rechner ebenso 2 von 3 LÃ¤ufen Ã¼ber 12 ms).
- TeststÃ¤nde `Ausgaben/teststand-0.9-p3b-{mittel,stark}.mbsave` (Krieger St. 40 episch / St. 120 MIMO-Seltenheit-WÃ¼rfe +10, alle Welten; aus Testdaten).
- Patchnotes Balance (redakteur) in CHANGELOG.md/patchnotes.js; Fahrplan 0.12 Waffen-Erwachen eingetragen; P4-Notizen im Paladin-Plan 8.1b.
- Offen/VorschlÃ¤ge: Magier/Nekromant im Bot âˆ’31 % (Bot verbraucht Mana sofort â€“ Bot verbessern, dann neu messen); lÃ¤ngere Wellen fÃ¼r ÃœberausgerÃ¼stete
  nur Ã¼ber mehr Gegner je Welle; Welt-Boss-Dauer phasengebunden (~20â€“25 s).
- NÃ¤chster Schritt: Spieltest des Nutzers, danach P4 (nicht vorher beginnen).

## 0.9 Etappe P3 Talente und dunkler Weg (31.12.2026, patch/0.9)
- Drei BÃ¤ume Schutz/Gnade/Sonnenfinsternis (`aegis`/`mercy`/`eclipse`, IDs pa_/pm_/pe_, js/data/talents.js), Himmelsurteil als 4. Wahl auf E6 (automatisch `<baum>_ultimate`). Paladin bleibt gesperrt (`G.classRelease.paladin = false`).
- Dunkler Weg aus den Punkten in Sonnenfinsternis (`classes.js paladin.darkPath`, `talents._darkStageOf` im Aggregat, nie gespeichert): 0â€“5 hell, 6â€“17 Zwielicht (+15 % Schaden, 3 % Lebenspreis, âˆ’15 % Heilung), 18 Finsternis (+30 %, 6 %, âˆ’30 %) fÃ¼r Richtspruch/Sonnenkreis/Strahl der Gnade. Hinweis bei Stufenwechsel (main.js darkSeen, vorbelegt nach Laden/Klassenwahl). ZurÃ¼cksetzen â†’ sofort hell.
- Lebenspreis (abilities._commit): vor dem Wirken vom aktuellen Leben (hÃ¶chstens 90 %, tÃ¶tet nie), kein Treffer (kein hurt/Glaube/Aufblitzen), ohne Ziel zurÃ¼ck, kein Lebensraub (`noLeech`), gilt auch im Zorn. HUD: Herz + Prozent unter dem Feld (`hud.lifeCost`), FÃ¤higkeitsmenÃ¼ `skills.statLife`.
- Neue Bausteine: Treffer von vorn (`frontGuard`, `G.inFront` gemeinsam mit enemy.guardFactor, Herkunft Ã¼ber nextHit.from), Ãœberheilung als Schild (`overhealShield`, nur FÃ¤higkeit/Kugel), Schaden aus Heilung (`healDamage`, noProc, 1Ã—/s), springender Schild/Strahl (`jumps`/`jumpRange`, combat + _beamJumps), wandernde Weihe (`follow`), Erstattung (`refundLife` 1Ã— je Wirken), `faithSave` (Letzte Zuflucht), Bedingungen inZone/paidLife/wrath, `heal(amount, kind)` mit darkHealing als eigenem Faktor.
- Zorn: lÃ¤uft Ã¼ber den Wellenbeginn weiter, pausiert zwischen den Wellen (`faith.paused`), wÃ¤chst nicht, wird nicht gespeichert. Ewiger Glaube 35.
- _basicFor nutzt `_weaponShaped` (Lanze 125/50).
- Look (paladinLook FX-Tabelle): dunkle SÃ¤ule ohne KÃ¤stchen, Sonnenkreis (Strahlenkranz, Schwarze Sonne nach innen), GelÃ¶bnis achteckige Kuppel rÃ—3,5 mit 4 Kreuzen, Strahl aus der Waffe, Himmelsurteil-Sonne (schwarz in Finsternis), Schwarzer Zorn, Lichtwelle/Schildwurf je Stufe. art-director: im Kern bestanden, 3 Nachbesserungen umgesetzt. Bilder `Ausgaben/0.9-p3/` (blatt-*, spiel-*, menue-schmal-*), Bogen-Seite `entwurf/0.9-p3/`.
- Tests: neue Paladin-FÃ¤lle in talentblocks (17, je Zeile Plan 8.1). Alle Seiten 1167/1168, einzige Abweichung worlds Aeryx 12,3â€“13,2 ms (Rechner, wie vor P2b).
- Messung `Ausgaben/0.9-p3/messung.md`: kein AusreiÃŸer, keine WerteÃ¤nderung. TeststÃ¤nde `Ausgaben/teststand-0.9-p3-{schutz,gnade,zwielicht,sonnenfinsternis}.mbsave` (Stufe 72, 31 Punkte, 3 epische Waffen, Format 24; nicht ins Testprofil geladen).
- Offen: Verschlungenes Licht erstattet auch im Schwarzen Zorn (direkt aufs Leben, gewollt?); Ketten-Schleifen _castChain/_beamJumps kÃ¶nnten zusammen; Symbol Verschlungenes Licht mit violettem Herz; Zorn kommt in 12-s-Wellen spÃ¤t (P4 messen); GedrÃ¤nge-Bild vom Welt-Banner verdeckt.
- **NÃ¤chster Schritt: Spieltest des Nutzers; P3b Balance erst nach Freigabe** (Reihenfolge P3 â†’ P3b â†’ P4 â†’ Release, roadmap + Plan).


## 0.9 Etappe P2b Grundangriff (31.12.2026, patch/0.9)
- AuslÃ¶ser Spieltest: Reichweite nicht einschÃ¤tzbar, Hieb sah aus wie Armzucken (Treffer bis 95 px/120Â°, Waffe nur bis â‰ˆ 37 px, Lanze stieÃŸ 0,2 Ã— Radius).
- `js/entities/paladinLook.js`: neuer Grundangriff (swingState/hitTrail/impactFx/swingArm/thrustArm). Hammer und Flegel schwingen Ã¼ber den ganzen Bogen, die Seite wechselt je Hieb (`player.swingSide`), der OberkÃ¶rper dreht mit, Umhang/Schild/FlÃ¼gel folgen. Die Flegelkugel fliegt bis an den Rand. Die Lanze zieht zurÃ¼ck und stÃ¶ÃŸt bis ans Ende der Reichweite (Schaft im StoÃŸ dicker). Die Lichtspur zeigt genau die echte TrefferflÃ¤che (`opts.attack` = `player.getBasicAttack()`, wÃ¤chst mit Talenten) und klingt nach dem Hieb aus (bei hohem Tempo frÃ¼her). Zeiten: `artStyle.paladin.swing` (Ausholen 0,14, fertig 0,44 von 0,24 s). Bewegung aus den Daten (`items.js` bases.*.swing).
- Lanze: eigene TrefferflÃ¤che `bases.winglance.attackShape` 125 px / 50Â° (`player._weaponShaped`, Reichweite in %, Bogen in Â°), Item-Text â€žTrifft schmaler, aber weiter.â€œ (`item.shape.winglance`). Gilt fÃ¼r alle Lanzen inkl. Turm.
- Klang je Waffe (`bases.*.sound`, music.js like + `rate`; audio.js `rate` neu, nur Paladin). Treffer-Funken des Paladins alle Elemente â†’ holySpark (`classElementLooks.paladin`). Lichtwelle neu (dicke Sichel, Nachbilder, Strahlen). Zorn zusÃ¤tzlich als Strahlenkranz Ã¼ber den Gegnern (`drawWrathMarker`). Sonnenhammer: Strahlen auf der Scheibe, eine AuÃŸenkontur.
- Messung (Bot `Ausgaben/0.9-p2b/bot/`): Schaden/s Welle 13 + Boss Hammer 206 / Flegel 202 / Lanze 210, Bosszeit 18,6 / 17,0 / 18,5 s â†’ kein AusreiÃŸer, keine WerteÃ¤nderung. Lanze erleidet â‰ˆ 20 % weniger (Abstand, gewollt; Hebel 125 â†’ 115).
- Leistung 95 %: Stand ohne Angriff Paladin 1,3 ms / Magier 2,3 ms; Dauerangriff + Zorn + 80 Gegner Hammer 1,6 / Flegel 1,5 / Lanze 1,4 ms (`Ausgaben/0.9-p2b/leistung-angriff.shot.js`).
- Bilder `Ausgaben/0.9-p2b/` (bogen-*, vergleich-krieger, spiel-*), Bogen-Seite `entwurf/0.9-p2b/`. art-director: nach Lanzen-Pflichtpunkt abnahmefÃ¤hig; Tempo nur aus Standbildern beurteilt â†’ im Spieltest ansehen.
- Neuer Test (items): FlÃ¤che je Waffe aus den Daten, gezeichnete Reichweite/Bogen/Richtung = echte (auch mit Talentzuwachs), Lanzenspitze erreicht die Reichweite, Treffer genau bis zum Rand, keine stehende Spur, Klang je Waffe, Krieger unverÃ¤ndert.
- Patchnotes bewusst noch ohne Paladin (P4: dort auch â€žFlÃ¼gellanze trifft schmaler, aber weiterâ€œ erwÃ¤hnen).
- Offen: Schaden kommt beim AuslÃ¶sen, der Schwung ist nach â‰ˆ 106 ms fertig (gefÃ¼hlt gleichzeitig? Spieltest). Transmog: Bewegung folgt dem Aussehen, FlÃ¤che der echten Waffe. abilities.js `_basicFor` (inherit) kennt keine Waffenform (fÃ¼r P3 merken). GelÃ¶bnis/Sonnenkreis/Himmelsurteil-Optik in P3.
- Tests: 1147/1148 (alle Seiten). Einzige Abweichung worlds â€žLeistung: SpielgefÃ¼hl auf Hoch â€“ Aeryxâ€œ 12,6â€“12,8 ms > Grenze; der Stand vor P2b (5ce1b47) misst auf diesem Rechner gerade genauso (12,63 ms) â†’ Rechner, nicht P2b. Upload Commit 7ecfa8f.
- Violette Funken bei Sonnenkreis/Himmelsurteil (Berater-Vermerk in docs/patch-0.6-plan.md): Erscheinen-Partikel der im Bildskript direkt davor gesetzten Gegner, keine Paladin-Funken.
- **NÃ¤chster Schritt: Spieltest des Nutzers (Testprofil, Teststand `Ausgaben/teststand-0.9-p2-paladin.mbsave` hat alle 3 Waffen); P3 erst nach Freigabe.**

## 0.9 Etappe P2 Paladin spielbar (28.â€“31.12.2026, patch/0.9)
- Figur in `js/entities/paladinLook.js` (drawTop/drawFront/drawFaithRing/drawWrathAura/drawConsecration). Sonnenhammer 31.12. nach art-director: groÃŸe Scheibe (disc 0,4), 8 breite Strahlen (0,7, hw Ï€/8Â·0,86), ein Strahl in Stielrichtung. BÃ¶gen `Ausgaben/0.9-p2/figur-sonnenhammer/` (alt: `figur/`).
- Klasse `paladin` (`js/data/classes.js`), Glaube = mana mit eigenen Regeln (`js/systems/faith.js`), Heiliger Zorn per Aktion `classPower` (Leertaste / B / Touch-Knopf, frei belegbar, `added: '0.9'`), Lichtwelle jeder 3. Hieb (Zorn: 2.). 6 FÃ¤higkeiten + Himmelsurteil (Ultimative, `talentOnly`, BÃ¤ume erst P3). Waffen Sonnenhammer/Lichtflegel/FlÃ¼gellanze, MIMO Morgenwacht, 10 Turmwaffen, Meistertitel.
- Glaube-Werte nach Bot-Messung angehoben (Zorn kam kaum vor): carry 50â†’80, Hieb 3â†’5, FÃ¤higkeit 2â†’3, Obergrenze 8â†’12/s.
- Effekte: holyLight/holySpark, LichtsÃ¤ule `holyPillar` (oben ausgeblendet), SchildstoÃŸ ohne Violett, Zorn-Schein unter der Figur (`classVisuals` GROUND_DRAWERS paladin), Touch-Knopf mit Glaube-Symbol.
- Format 24 (Migration 23â†’24 leer), Sicherung `pre09` je Platz, Fixture `tests/fixtures/save-v0.8.js`. Gegenprobe: echte 0.8 sperrt einen Format-24-Stand und lÃ¤sst ihn byte-gleich (`Ausgaben/0.9-p2/sperre08.shot.js`).
- Vorschau-Schalter: `G.classRelease = { paladin: false }`; nur ungepackt mit eigenem `--profil=â€¦` (nicht der echte Ordner, `OWN_PROFILE` in desktop/main.js) sichtbar. `publish.ps1 -DesktopRelease` bricht ab, solange ein `false` drin steht (auch bei unlesbarer Zeile). Test `tests/vorschau.node.js` 20/20.
- Messung: Leistung 95 % 1,2 ms Paladin / 1,6 ms Magier (0.8: 1,6 ms), Grenze 12 ms. Bot `Ausgaben/0.9-p2/bot/` (Welle 3/13, Stufe 30): Schaden âˆ’6â€¦+5 % zum Krieger, kein AusreiÃŸer; Zorn war der AusreiÃŸer (siehe oben).
- Teststand `Ausgaben/teststand-0.9-p2-paladin.mbsave` (Stufe 30, alle normalen FÃ¤higkeiten, 3 Waffen, Format 24). Bilder `Ausgaben/0.9-p2/*.png`.
- Patchnotes: nur Eintrag â€žSicherung von vor 0.9â€œ (Verbesserungen); der Paladin selbst erst in P4.
- Tests: 1147/1147 (alle Seiten inkl. musik, vorschau, updater).
- Offen fÃ¼r den Spieltest / P3â€“P4: GelÃ¶bnis-Ring und Sonnenkreis eigene Optik (art-director: â€žleicht nachbessernâ€œ), Lichtwelle im Spiel prÃ¼fen, FÃ¤higkeiten im Zorn kostenlos (so gewollt?), Zorn endet beim Wellenwechsel, Epic/LegendÃ¤r-Schimmer (`drawShimmer`) auch am Paladin, Ranglisten-LÃ¤ufe des Paladins gehen bei RÃ¼ckkehr zu 0.8 verloren, Bannerfarbe, Taste â€žHeiliger Zorn (Paladin)â€œ steht schon in der Belegung.
- Spieltest 31.12.: FÃ¤higkeiten gefallen, Grundangriff nicht â†’ P2b (oben).


## 0.9 Etappe P1 Bauplan + Figur-Entwurf (28.12.2026, patch/0.9)
- Vorbereitung: `## 0.9 (in Arbeit) â€“ Paladin` in CHANGELOG/patchnotes, `$devBranch` patch/0.9 (Basis patch/0.8), CLAUDE.md, roadmap (0.9 Paladin, 0.10 Dungeon â€žVersunkene Sonnenzitadelleâ€œ mit Runensteinen + Hinweis zweistellige Nebennummer, 0.11 KlingentÃ¤nzerin + Demo), beschluss-turm-dungeons. G.VERSION bleibt 0.8.
- `docs/klassen/paladin.md` auf Stand 28.12. (WeiÃŸ/Silber/Himmelblau, Gold nur LegendÃ¤r, BÃ¤ume Schutz/Gnade/Sonnenfinsternis, dunkler Weg).
- Bauplan `docs/patch-0.9-paladin-plan.md`: alle Stellen (Vorlage foxspirit), FÃ¤higkeitstabelle, Glaube/Zorn, Steuerung (neue Aktion `classPower`: Leertaste / Controller B / Touch-Knopf), 6 Bausteine gegen Bestand, Ãœberschneidungen, Speichern (Empfehlung Format 24 + `pre09`), Kombinationen, Etappen P2â€“P4, offene Fragen 1â€“6.
- Agentenberichte (nur lokal): Datenvorschlag `Ausgaben/0.9-p1/daten-vorschlag.md`; Ã¼brige Berichte sind im Plan zusammengefÃ¼hrt.
- Figur-Entwurf `entwurf/0.9-paladin/` (paladin.js, blatt.js, index.html ?blatt=aâ€¦g), Bilder `Ausgaben/0.9-p1/p1-a.png` â€¦ `p1-g.png` (Skript `paladin-blaetter.js`, `shot.ps1 -Port 9561`). art-director: hohe Punkte umgesetzt, Rest als Liste im Plan Abschnitt 10.
- Tests: patchnotes + release 48/48 (nach der Vorbereitung). Kein Spielcode geÃ¤ndert.
- **NÃ¤chster Schritt: Nutzer nimmt Plan und BÃ¶gen ab und beantwortet die offenen Fragen; P2 erst nach Freigabe.**

## Release 0.8 â€žWaffen-Updateâ€œ (28.12.2026, patch/0.8)
- G.VERSION 0.8, desktop/package.json 0.8.0, Datum 28.12.2026, G.MIN_DESKTOP bleibt 0.6.1 (Desktop-HÃ¼lle seit 24.12. unverÃ¤ndert). Kurzzeilen Titel: â€žSechs Boni auf jeder Waffeâ€œ, â€žDrei HÃ¤mmer, Verbessern mit Chanceâ€œ, â€žTurm-Bosse lÃ¤nger und gefÃ¤hrlicherâ€œ.
- Tests 1108/1108 (29 Seiten). Commit 5497504 auf `patch/0.8`, Vorabversion â†’ Update-Test 0.7.1 â†’ 0.8 (Berater) und Spieltest ZIP (Nutzer) ok â†’ **freigegeben 28.12.2026** (`-Promote`). SHA-256 `MIMO-windows.zip`: 1aca4f720422f22918f69bd36722a9f1c2c3357b4a9b73fe909127eae2477b94. Neuestes Release v0.8, Direkt-Download der Download-Seite liefert 0.8, `main` unverÃ¤ndert (1a6318f).
- Desktop-Hotfixes ab jetzt Ã¼ber `patch/0.8.Z` (Basis-Tag `v0.8`, CLAUDE.md). `$devBranch` bleibt bis zum Start von 0.9 `patch/0.8`.
- **FÃ¼r spÃ¤ter vorgemerkt:** Quillons Kammer (Turm-Laden) bei 390 px links und rechts abgeschnitten (seit 0.6; Schmalmodus in `towerMenu._fit` greift nur bei `.tm-colR`). Desktop nicht betroffen (Fenster mindestens 960 px, desktop/main.js). Vorschlag art-director: Schmalmodus wie Turm-Ãœbersicht â€“ einspaltig, oben Titel/Siegel/Reiter/ZurÃ¼ck, Angebote zweispaltig, Titel-Karten darunter.

## 0.8 Etappe W5 Turm-Bosse + Abschluss (28.12.2026, patch/0.8)
- Turm-Bosse: `towerHits.tower` in `js/data/bosses.js` (base force 0 / hold 5 / gPause 0,5, je Boss `main` pro Phase und `hp { 1: â€¦ }` nur Stufe I), bossKit nutzt `bk.gd` (= Welt- oder Turmdaten), `_forceMain` prÃ¼ft im Turm `script.allow`. Neue Kombis (je Boss eine, Gewicht 2 in der letzten Phase), Pausen P2/P3 kÃ¼rzer, `isv.nova`/`isv.kreisnova` Warnzeit lÃ¤nger. Doku: technik.md â€žPhasenschutzâ€œ.
- Messung: A1 `Ausgaben/0.8-w5/a1-messung.md` (Stand W4), Endstand `Ausgaben/0.8-w5/bot/a5-auswertung.md` (Spiel-Kopie `bot/g-a5`), Zwischenrunden `out-a4r1`, `out-a4r2`. Krieger E50: Bot-SchwÃ¤che (Todeskegel ausweichbar), Gegenprobe `bot/diag/run-d5.ps1`.
- Weiter: Rucksack-Fehler (`pickups._collect` â†’ true/false, Test in items), Fundmeldung `waveHud.showFind` (statt Banner fÃ¼r HÃ¤mmer/Steine), Verbessern schmal (`.fg-dock`), Turm-Ãœbersicht schmal (`.tm-narrow`, `towerMenu._fit`), `crafting.lacks`, Patchnotes neu (redakteur).
- Bilder `Ausgaben/0.8-w5/breit|schmal`; Teststand Platz 1 `Ausgaben/teststand-0.8-w5-magier-turm-waffen.mbsave`.
- **NÃ¤chster Schritt: Spieltest des Nutzers; Release 0.8 erst auf â€žPatch hochladenâ€œ + â€žJaâ€œ.**

## 0.8 Etappe W4 Verbessern mit Chance (28.12.2026, patch/0.8)
- Daten: Material `forgeStone` (keep: true, Stufe Episch), `upgrade.weapon` (Stein, Chancen +1â€¦+10), Tabelle `forgeStones` in `js/data/crafting.js`; Quests `d_upgrade3` (nur Erfolge, +2 Steine) und `w_upgrade10` â€žMeisterhÃ¤ndeâ€œ.
- Logik: `crafting.upgrade(item, rnd)` â†’ `{ success, undo }`, `notifyUpgraded` (nur Erfolge), `notePending/clearPending/grantPending` (HÃ¤mmer + Steine erst bei Wellen-/Ebenenende, `grantWaveFinds` in main.js), `tower.refundSeals`, Ereignis `saveManager 'replacing'`, BodenstÃ¼cke `type='taken'` vor dem Gutschreiben.
- MenÃ¼: Chance groÃŸ, Hinweis unter 100 %, Stein-Knopf mit Anzahl (Ziehen legt nur ein), Ergebniszeile mit Symbol (Platz reserviert), Animation `_strike` ok/fail (Klang `forgeFail`), schmal Scroll zum Detail (`_narrowScroll`), Doppelklick/Tastenwiederholung gesperrt. Waffenboni: â€žVorherâ€œ nach Art sortiert, schmal neue Boni zuerst. Reiter breit in einer Zeile.
- Rechnung `Ausgaben/0.8-w4/schmiedestein-rechnung.md`; Bilder `Ausgaben/0.8-w4/breit|schmal`; Teststand Platz 1 `Ausgaben/teststand-0.8-w4-schmiedesteine-waffen.mbsave`.
- Offen (Fragen an den Nutzer): vorbestehender Fehler `pickups.js` (voller Rucksack wird nur einmal je Tick geprÃ¼ft â€“ zwei Funde im selben Tick bei einem freien Platz kÃ¶nnen ein LegendÃ¤r/MIMO-Item verlieren); Quest-Steine zÃ¤hlen als `materialsFound`; â€žEs fehlt:â€œ fest im Code (`crafting.js`); Reserve Boss 12 %/Mini 6 %.
- W4 abgenommen (643/643).

## 0.8 Etappe W3 Die drei HÃ¤mmer (28.12.2026, patch/0.8)
- Daten: Materialien `hammerReroll/hammerFine/hammerGold` (keep: true) und Tabelle `hammers` (Welt/Turm/Ebene 100/Truhen) in `js/data/crafting.js`. Logik: `G.weaponBonus.rerollAll/rerollOne/worseWeaponPowerChance` (gleicher WÃ¼rfel wie Funde), `crafting.useHammer` (gibt `undo` zurÃ¼ck), `rollHammerDrops/grantFloor100/grantChest`, `inventory.setBonuses`.
- MenÃ¼: Schmiede-Reiter â€žWaffenboniâ€œ (`craftingMenu` Tab `bonuses`, auch Ã¼ber Inventar-Knopf), Ziehen/Klick/Tastatur/Controller, RÃ¼ckfrage mit WK-Chance, NEU/Pfeile, Animation `.hb-fx` (Ã¼berspringbar, ruhig bei â€žBewegung reduzierenâ€œ). Speichern: `save('hammer')`, bei false `undo()`.
- Format bleibt 23 (fehlende HÃ¤mmer = 0, speicher-waechter geprÃ¼ft). HÃ¤mmer Ã¼berstehen Prestige, verfallen am Boden nicht.
- Kleine Punkte aus W2 erledigt: Gift-Ausbreiten rechnet Zielbonus je Ziel, Boss-Symbol, Farben (Humanoide jetzt Stahlgrau `#b9c4d6`, Schatten heller), AufrÃ¤umen ohne Rot, Fundbanner zweizeilig.
- Rechnung: `Ausgaben/0.8-w3/haemmer-rechnung.md`; Bilder `Ausgaben/0.8-w3/breit|schmal`.
- Offen: Welt-Bosse per Weltwechsel wiederholbar (â‰ˆ 42 Wandel/h) â€“ Frage an den Nutzer; Vergleich â€žgleiche Bonusart auf gleicher HÃ¶heâ€œ (art-director, Vorschlag); Kann-Punkte speicher-waechter (Speichern vor `pickups.clear` bei ZurÃ¼cksetzen/Import; Quest-Sofortspeichern mit BodenstÃ¼ck).
- **NÃ¤chster Schritt: W4 (Verbessern mit Chance) erst nach Freigabe des Nutzers.**

## 0.8 Etappe W2 Waffenboni + Waffenkraft + Migration (26.12.2026, patch/0.8)
- Daten `js/data/weaponBonuses.js` (Typen, Maxima, BÃ¤nder, MIMO-Startboni, Migration WK â‰¥ 15 legendÃ¤r, AufrÃ¤umen-Schutz WK 40), Logik `js/systems/weaponBonus.js` (WÃ¼rfel, deterministisch per hash32(id|baseId) â†’ mulberry32; Vertrag nie Ã¤ndern, Festwerte-Test in items).
- Schaden: Waffenkraft eigener Faktor in `player.getDamageMultiplier`; Gruppe + Boss addiert je Ziel in `combat.targetBonus` (dealDamage; Folgeschaden ohne Zielbonus; DoT einmal beim Setzen). Mini-Bosse zÃ¤hlen nicht als Boss (nur Kategorie `boss`).
- Speichern: `bonuses` am Item, Migration 22 â†’ 23 (CURRENT_VERSION 23), Sicherung `â€¦save[.2|.3].pre08` (Format 20â€“22) wie pre06, Export in der Platzverwaltung. 0.7.1 lehnt einen 0.8-Stand ab (geprÃ¼ft im v0.7.1-Ordner, 7/7).
- Anzeige: Waffenboni im Inventar-Tooltip mit Vergleich, Fundbanner mit Waffenkraft, Schmiede-Hinweis. Weltkarte: Punkt hinter dem Bossnamen entfernt. Schattenling â†’ Schatten und DÃ¤monen (`ownGroup`).
- Messung E + Neurechnung: `Ausgaben/0.8-w2/messung.md`, `neurechnung.md`. Bilder: `Ausgaben/0.8-w2/breit|schmal`.
- Offen/vorgemerkt: Turm-Waffen-Chance (W4 messen), Turm-Ãœbersicht 390 px (W5), VorschlÃ¤ge art-director (eigenes Boss-Symbol, Farben Waffenkraft/Humanoide/Schatten, AufrÃ¤umen schmal), Status-Ausbreiten-Talent trÃ¤gt Zielbonus des Ausgangsziels mit (code-pruefer, Entscheidung offen).
- **NÃ¤chster Schritt: W3 (HÃ¤mmer und MenÃ¼) erst nach Freigabe des Nutzers.**

## 0.8 Start + Etappe W1 Monstergruppen (26.12.2026, patch/0.8)
- Start: Commit 8b80a91 (Ãœberschrift 0.8 in CHANGELOG/patchnotes, `$devBranch` patch/0.8 von patch/0.7.1, CLAUDE.md).
- W1: `group` je Gegner (enemies.js `GROUP_MEMBERS`, 119 Typen, 9 Objekte ohne), `js/data/enemyGroups.js`, `js/ui/groupInfo.js` (badge/common), Symbole `grp-*` (symbolIcons.js), Weltkarte â€žHÃ¤ufige Gruppenâ€œ + Boss-Gruppe, Turm-Ãœbersicht â€žHÃ¤ufig:â€œ, `e.group` beim Spawn (Beschworene erben Ã¼ber `_ownerGroup`, Teilungen + Affix-Teilung), `Enemy.group = null` im Konstruktor. Keine Symbole im Kampf, keine Boni, keine FormatÃ¤nderung (speicher-waechter bestÃ¤tigt, CURRENT_VERSION 22).
- RÃ¼ckfragen: normaler Hauptknopf grÃ¼n (`#confirm button.primary`), Gold nur `danger`.
- Turm-Wackler (C): Ursache 1 = Zufall der Testseite nicht wiederholbar (offene Spiel-Fenster ziehen beim Warten Zufallszahlen je nach Rechnertempo) â†’ `reseed()` je Test, je Start und nach `startTowerRun`, Titel-Fenster mit eigenem Zufall. Ursache 2 (Zerfall) = Spieler starb auf Ebene 99 durch einen Treffer Ã¼ber dem HÃ¶chstleben (Seed 31415926, Turm im Zustand â€žresultâ€œ) â†’ `crumbleSim` setzt `passiveInvuln` (Bruch-Verlust wirkt weiter). Ferrumgor in 10 Seeds nicht mehr aufgetreten; ein kÃ¼nftiger Fehler ist jetzt mit dem Seed wiederholbar (`run-tests.ps1 -Only tower -Query 'seed=â€¦'`).
- Plan/Roadmap: BeschlÃ¼sse 8â€“17, ZÃ¤hlung (Abschnitt 2) und Schmiedestein-Bedarf (Abschnitt 6) eingetragen. Widerspruchsliste dem Nutzer gemeldet (offen: Startboni der MIMO-Unikate, LegendÃ¤r-Migration WK â‰¥ 15, Wandelhammer Ebene 100, Zahlen Abschnitt 4 veraltet, Bossszenarien Abschnitt 3, `entwurf/` mit alten Namen).
- Tests: enemies, worlds, tower, i18n, title, patchnotes, polish, controls, save, release, slots 466/466. Bilder `Ausgaben/0.8-w1/breit` und `schmal`.
- Bekannt, nicht geÃ¤ndert: Turm-Ãœbersicht auf 390 px breiter als der Bildschirm (`_fit` min 0,3, schon vor 0.8).
- W1 abgenommen (26.12.2026).

## Release 0.7 â€“ erledigt 26.12.2026
- Patchnotes: 0.6.1-Abschnitt eingefÃ¼gt, 0.6.1-EintrÃ¤ge aus 0.7 entfernt, Hinweis fÃ¼r 0.6-Nutzer oben bei 0.7 (Test â€žNeu seit deiner letzten Versionâ€œ 0.6/0.6.1/0.7).
- Commit 6774608 auf patch/0.7 â†’ Vorabversion â†’ Test des Nutzers (ZIP + Update 0.6.1 â†’ 0.7, Spielstand erhalten, Musik lÃ¤uft) â†’ `-Promote`.
- GeprÃ¼ft: `releases/latest` = v0.7 (keine Vorabversion, 4 AnhÃ¤nge), Download-Seite lÃ¤dt `MIMO-windows.zip` von v0.7 (SHA a8fcabdfâ€¦), main unverÃ¤ndert 1a6318f.
- Probebau-Ordner `%TEMP%\mimo-publish\upload-v0.7` gelÃ¶scht.

## 0.7.1 â€“ Stand 26.12.2026 (Arbeitsbranch patch/0.7.1, Commits b5641e7 Start, d1fec84 T-P1)
- T-P1 gebaut: `difficulties[].push` (js/data/tower.js), `planFloor` (tower.js: ALL_IN_ONE, nextPushAt ab 11, `refill`), waves.js `_refillSpot`/`refillMiss`. Tests tower 86/86. FormatprÃ¼fung speicher-waechter: keine FormatÃ¤nderung.
- Messung: Bot tb18/tb18b, runt71(b).ps1, agg71(b).js, Tabelle `Ausgaben/messung/bot-0.6/tab71.md` (Spiele 71vor, 71n9/12/18). **Angehalten fÃ¼r Entscheid Nutzer:** Stufe-I-Wert (12 gebaut, Empfehlung 18), Teilungen unter 40, Stufe III.
- worlds-Leistungstest Aeryx+79 reiÃŸt zurzeit 12 ms (13 ms) â€“ auch mit unverÃ¤ndertem 0.7-Stand, also Rechnerzustand, nicht T-P1.
- T-P2 Hinweise speicher-waechter: Zustand â€žgeschafftâ€œ nur in main.js (tower.run ist dann null), towerPlace-Abfragen (main.js 705, 967, 1002, 1326, 1731, 1845, 1880, 1927), Epische am Boden absichern, Knopf ruft showTowerResult/leaveTower direkt.

## 0.7.1 â€“ Etappe 2 (Commit 79e61c3, 26.12.2026)
- Entscheid Nutzer: Stufe I bleibt 12. Grenze 40 gilt im Turm fÃ¼r alle lebenden Gegner (auch Teilungen/BeschwÃ¶rungen; Bosse, Minibosse, `prop` ausgenommen): `enemySystem.capFree` (nur im Turm gesetzt, waves `_startFloor`/`leaveFloors`). Stufe III: keine Werte Ã¤ndern.
- T-P2 Ebene 100: `towerPlace 'done'`, `towerDone`, `leaveTowerDone`/`secureTowerDone` (main.js), `pickups.keepAll`, Knopf `#tower-leave` (schmal rechts unten). T-P3: warme `body.title-open`-Regeln entfernt, `.title-overlay button.danger` (nur Spielstand-Verwaltung/Mitwirkende bleiben warm).
- Messung: `tab71c.md` (Stufe II mit/ohne Grenze, Stufe III Profile E/H/H+V/M). Bilder `Ausgaben/0.7.1-titelfenster/` (vorher, nachher, ebene100).
- Tests: alle betroffenen Seiten grÃ¼n, auÃŸer enemies-Leistungstest 12,7â€“13,5 ms (gleich mit unverÃ¤ndertem 0.7 â†’ Rechnerzustand). obstacles Aeryx und tower Zerfall je einmal wackelig, beim Wiederholen grÃ¼n.
- Offene Funde (gemeldet, nicht behoben): ~~Stufe-III-Bosse hÃ¤ngen~~ **berichtigt (Nutzer 26.12.2026):** kein Fehler â€“ alle 25 AbbrÃ¼che liegen genau an der 600-s-Grenze des Bots, geschaffte BosskÃ¤mpfe dauern auf Stufe III bis 582 s; Bot-Grenze fÃ¼r Stufe III jetzt 1200 s (tb18/18b/18c.js); 6 ZeitabbrÃ¼che Stufe I/II mit stehenden Randgegnern (wohl Bot); `canSpawnMore` zÃ¤hlt Hindernisse mit.
- VorschlÃ¤ge Art Director (offen): Ergebnisfenster Turm im 0.7-Look (grÃ¼ner Hauptknopf, Tinte-Kasten, Zierschrift), Gefahr-Knopf der RÃ¼ckfrage krÃ¤ftiger.

## 0.7.1 â€“ Etappe 3 / Abschluss T-P3 (26.12.2026)
- Entscheide Nutzer: Stufe III unverÃ¤ndert, Neumessung nach dem Waffen-Update in 0.8 vorgemerkt (roadmap.md). HÃ¤ngende Bosse = Bot-Grenze 600 s (kein Fehler), Bot-Grenze Stufe III jetzt 1200 s.
- Ergebnisfenster Turm (Sieg + Niederlage, gleiche `_renderResult`): Titel `.tower-deco` (Zierschrift), `btn-go` mit Spitzen, Versuche-Kasten auf Tinte, Beute ab Episch (`towerDone.loot` Ã¼ber Ereignis `itemFound`, `_lootHtml`, hÃ¶chstens 10 + â€žâ€¦ und N weitereâ€œ), schmal kompakt.
- RÃ¼ckfrage: `#confirm button.danger` krÃ¤ftiges Gold mit Schein; Satz mit `confirm.finalMark` (â€žnicht rÃ¼ckgÃ¤ngigâ€œ) als `span.confirm-final` in Gold (confirmDialog.js `setText`, nur Textknoten).
- `tests/run-tests.ps1`: eigener Ordner je Lauf (`lauf-<PID>-<Ticks>`, AufrÃ¤umen in finally), freie DevTools-Ports; zwei gleichzeitige LÃ¤ufe geprÃ¼ft.
- Tests ohne Bots: alle 1071/1071; enemies-Leistungstest 0.7 und 0.7.1 je 3/3 bestanden. Bilder `Ausgaben/0.7.1-titelfenster/ebene100/` und `nachher2/`.
- Offen (Art Director, Kann/Sollte, nicht umgesetzt): Ergebnisfenster schmal reicht bis an die Oberkante (verdeckt HUD); Spielstand-Verwaltung hat noch rote LÃ¶schknÃ¶pfe (bewusst warm gelassen, Nutzer fragen).

## Release 0.7.1 â€“ erledigt 26.12.2026
- Vorabversion angelegt; Nutzer hat neue Installation und Update 0.7 â†’ 0.7.1 (eigenes Testprofil) bestanden (Spielstand ohne Abweichung, Musik lÃ¤uft, 0 Fehler); `-Promote` erledigt.
- PrÃ¼fsumme MIMO-windows.zip 876e5d5a588745ac383126504f2506b5974829b560c8018936f3ad2ef36efa21, Tag v0.7.1 â†’ eb0f999, main unverÃ¤ndert 1a6318f. Probebau-Ordner upload-v0.7.1 gelÃ¶scht.
- Spieltest bestanden, Nutzer sagte â€žPatch hochladenâ€œ + â€žJaâ€œ. Tests 1071/1071 (ohne Bots), speicher-waechter: Format gleich wie 0.7.
- G.VERSION 0.7.1, desktop/package.json 0.7.1, Datum 26.12.2026, Titel-Kasten mit drei Kurzzeilen (`short`). G.MIN_DESKTOP bleibt 0.6.1.
- Bekannt (wie 0.7, nicht geÃ¤ndert): liegende **epische** Teile auf Ebene 100 gehen beim harten FensterschlieÃŸen verloren; LegendÃ¤r/MIMO werden mitgespeichert.

## NÃ¤chste Schritte
- 0.8: W5 erst nach Freigabe (siehe oben). Die vorgemerkten Punkte aus 0.7.1 (Turm-Wackler, grÃ¼ner Knopf) sind in W1 erledigt.
- Turm Stufe III nach dem Waffen-Update neu messen (siehe Roadmap 0.8).

## 0.7 Abschluss A â€“ Nachtschicht 26.12.2026 (patch/0.7, Bericht `Ausgaben/nachtbericht-2026-12-26.md`)
- Commits:
  - 17feb0d: Titelkreise glatt, `_clearBanner` weg, `TitleScene.SPIN` weiches Anhalten.
  - 45d857f: Quests im Kampf An/Klein/Aus (`settings.questHud`, `input.uiHit`, `G.hudQuestToggleAt`), Bossleiste mittig, hud.js ohne Allokationen pro Bild, Patchnotes 109 â†’ 44.
  - 010908b: Liste Plan â†” gebaut (`docs/patch-0.7-plan.md`, Abschnitt A) und die PlÃ¤ne `docs/patch-0.8-waffen-plan.md`, `docs/patch-0.8-monstergruppen-entwurf.md`, `docs/patch-0.7.1-turm-plan.md` (nur Text, nichts entschieden).
- GeprÃ¼ft:
  - Tests: â€žGESAMT 1064/1064 bestandenâ€œ.
  - Bildzeit alt 0.6.1 gegen neu 0.7: gleich, Median etwa 1,6â€“2,0 ms.
  - SpielstÃ¤nde 0.0/0.1/0.2/0.6.1: laden, spielen, speichern, neu laden, gleich.
  - Paket 0.7 gegen `checkPackageZip` aus 0.6.1: ok, ZIP 13,5 von 20 MB.
- Werkzeuge (lokal):
  - `Ausgaben/0.7-abschluss/spielstaende/gen.js`
  - Scratchpad `paketpruefung.js` (Logik im Bericht)
  - `Ausgaben/0.7-abschluss/messung/gen2.js` + `prozess.ps1` (Dauerlauf mit Musik, BlÃ¶cke mit Neuladen = Titel)
  - Bots `Ausgaben/messung/bot-0.6/mb7.js`/`tb17.js` (aus `mk-pruef.js`, mit FehlerprÃ¼fungen C|â€¦), `runk7.ps1` (LaufsÃ¤tze N7, NEU), `runt10.ps1` (Turm-Stufe Iâ€“III)
  - N4 Dauerlauf 67 min mit Musik (Edge headless, Welten/Boss/Shop/Turm/Titel): kein Leck (Heap gleich, Prozess privat 562â€“879 MB ohne Trend), 0 Fehler, Musik lÃ¤uft.
    Einzelbild etwa 110 ms beim Turmstart (Spielstand lesen und schreiben, Musikwechsel), nur gemeldet.
  - N4 Bots (`out7/n4-*`, `out7t/07n-s*`): 84 WeltenlÃ¤ufe, 60 Neuling-Wellen, 18 TurmlÃ¤ufe (Stufe Iâ€“III) â€“ 0 Fehler, 0 auÃŸerhalb, keine HÃ¤nger, jeder Boss getroffen.
    Turm Stufe I: alle Klassen bis Ebene 99. Stufe III: TotenbeschwÃ¶rer stirbt auf Ebene 1, Magier und GeistfÃ¼chsin auf Ebene 2 (Balance, nur gemeldet).
- Schicht 2 (03:20 Uhr): alles nachgeprÃ¼ft, Tests erneut â€žGESAMT: 1064/1064 bestandenâ€œ, kein Spielcode geÃ¤ndert. Turm-Bogen neu mit echten Turm-Gegnern
  (`gen-turm2.js`, `bogen-turm2.png`). PlÃ¤ne 0.8 ergÃ¤nzt: gemessene Gruppenanteile, kosmische Wesen in den Welten hÃ¶chstens 4 % (Zusatz zu Frage 1).
- **Funde A1â€“A4 (Beschluss Nutzer 26.12.2026, gebaut):**
  - A1: Die weiÃŸe Fuchsform ist die Spielerfigur im Erwachen und bleibt unverÃ¤ndert.
  - A2: Fundring der GeistfÃ¼chsin in der Grundform. Werte in `artStyle.fox.findRing`, gezeichnet von `classVisuals.drawMarker` Ã¼ber den Gegnern und vor der Figur. Bodenschein 0,26.
  - A3: Hinweise an der Figur Ã¼ber `player.textY(gap)`; `player.labelLift` setzt main.js in update (41 mit, 29 ohne Titel).
  - A4: `theme.warnEdge` nur im Eisreich, Ã¼ber `drawKit.setWarnEdge` aus `applyWorldTheme`.
  - Test: polish â€ž0.7 Abschluss A2â€“A4â€œ. Bilder: `Ausgaben/0.7-abschluss/a-funde/vergleich-*.png`.
  - Controller-Tastenbilder: nach 0.7 verschoben.
  - Waffenplan: Unikat-Boni liegen im Stand (Widerspruch geklÃ¤rt), Beschluss 7: nur Waffen kÃ¶nnen beim Verbessern fehlschlagen.
- Vor â€žPatch hochladenâ€œ fehlt: Probebau `-LocalBuild` (SchlÃ¼ssel), Update-Test aus 0.6.1 durch den Nutzer, alle Tests, Version und Datum beim Release.
- Offen: Fragen zum Waffen-Update und zum Turm-Paket (Bericht â€žWartet auf dichâ€œ).

## 0.7 M4 gebaut â€“ Titelbildschirm, Kampfanzeige, Einstellungen (25.12.2026, patch/0.7)
- Commits: A Titel 391104a Â· B Kampfanzeige 05642fd Â· C Einstellungen 253a8e6 Â· Korrekturen nach PrÃ¼fung + Patchnotes 819b10c (+ Patchnotes-Wortlaut/Doku danach).
- Titel: Szene `NIGHT` (titleData, forest = default), Feuer nur volcano/ice (`scene.fire` â†’ `titleScene.lit`), Front-Ebenen lake/shards (titleBackdrop),
  Banner in Klassenfarbe (bannerColors, 3. Wert = Akzent), Kreise `_clearBanner` (rÃ¼ckt vom Banner weg, am BÃ¼hnenrand begrenzt), Runenschein frei tÃ¼rkis
  (runeColors.free), Klassen-Abzeichen auf den Spielstand-KnÃ¶pfen, CSS-Regel `(min-width:900px) and (max-height:800px)` fÃ¼r 1280Ã—720, Schrift â€žMIMO Ziffernâ€œ
  (@font-face nur fÃ¼r Ziffern, gleich hohe Zahlen in Ãœberschriften).
- Kampfanzeige: `js/ui/hud.js` neu (LÃ¶ser `G.hudFit` â†’ `G.hudLayout`, `.ok`; Bildmitte frei; gestapelt auf schmalen Schirmen; Balken 18 Einheiten, FÃ¼llung â‰¥ 14 px;
  Tastenreiter â‰¥ 12 px), `waveHud.js` Boss-/Wellenblock aus `G.hudLayout.wave` (keine Allokationen pro Bild mehr), Kontur um Schadenszahlen.
  Alte SchlÃ¼ssel hud.hp/hud.mana/hud.levelPrestige/wave.bossPhase/wave.bossEnraged und waveHud.place entfernt. Alte Dateien als Sicherung nur im Scratchpad.
- Einstellungen `hudScale` ('80'â€¦'130') / `hudMargin` ('0'â€¦'64'), Stufen `effectData.hudLook`, ohne Migration (speicher-waechter OK, CURRENT_VERSION 22).
  KnÃ¶pfe oben rechts: CSS-Variablen `--hud-dm`, `--hud-btn-scale`, `--hud-btn-scale-touch` (â‰¥ 1); Rand â‰¤ 8vmin in CSS und hudFit.
- Bilder: `Ausgaben/0.7-menue-m4-gebaut/` (64 StÃ¼ck), Generator `Ausgaben/0.7-werkzeug/menue/m4-gebaut.js <fhd|hd|hoch|quer> <titel|kampf> [kampf-normal,â€¦]`
  im Bildordner, dann `shot.ps1` mit vollen Pfaden.
- Bildzeit (leistung.txt): vorher Median 1,6/1,3 ms, 95 % 2,2/1,7 ms; nachher 1,6/1,6 ms, 95 % 2,2/2,2 ms â€“ Grenze 12 ms eingehalten.
- Offen/Hinweise: Handy quer bei 100 % wird die Anzeige wegen freier Bildmitte etwas kleiner; Kreise beim Krieger knapp am Banner (â‰ˆ 12 px) und teils Ã¼ber
  Mond/Podest; Platztext â€žGeistfÃ¼chsin Â· Stufe 2â€œ bricht bei 1280Ã—720 um; Layer-Art `trees` in titleBackdrop zurzeit ungenutzt; hudKit exportiert einige
  ungenutzte Felder; weitere kleine Allokationen in hud.js (Puls-Farben, Talent-Stapel-Label, measureText je Bild) â€“ nur Hinweise des code-pruefers.
- NÃ¤chster Schritt: Abschluss von 0.7 (erst auf Anweisung des Nutzers).

## 0.7 M4 Titel + Kampfanzeige â€“ Teil 1â€“3 (25.12.2026, patch/0.7)
- Nutzer: Musik abgenommen (â€žmegaâ€œ, bleibt so), Welt-Bosse abgenommen (â€žBosse passen soâ€œ, Werte 7a24fc3 endgÃ¼ltig) â€“ im Plan (Entscheidungen 8, 14) und in der Roadmap.
- Teil 1 (Commit 2089169): Begrenzer am Ausgang `AudioSystem._limiter()` (master â†’ DynamicsCompressor â†’ Gain trim âˆ’1,09 dB â†’ Ausgang), Werte
  `G.musicData.limiter` (threshold âˆ’2,5, knee 2, ratio 20, attack 1 ms, release 250 ms). Messung `Ausgaben/0.7-werkzeug/audio/messung-begrenzer-2026-12-25.txt`:
  normale Pegel Â±0,00 dB; Boss 3 + viele Effekte bei 100/100 vorher +5,34 dBFS (1,2 % Ã¼ber 0) â†’ âˆ’0,82 dBFS (0 %). Test music â€žBegrenzerâ€œ.
- Teil 2 (Commit 995ce2f): Restliste (Quest-Symbole 36 px, â€žTalentpunkte freiâ€œ auf Schild, gezeichnete SchlÃ¶sser/Turm-Buffs `sup-potion`/`sup-buff`/`bd-*`,
  Turm-MenÃ¼-Symbole, feste Kopfzeile im breiten TalentmenÃ¼, Rudelruf `M.wolfHowl`). Offene Hinweise art-director: harte Kante unter der Kopfzeile,
  FuÃŸzeile im Talentfenster, schmal â€žWÃ¤hle ein Talent â€¦â€œ, â€ž7 sâ€œ Ã¼ber dem Trank-Symbol, Material-Symbole im HÃ¤ndler klein.
- Teil 3 (nur Bilder, nichts eingebaut): Entwurf `entwurf/0.7-m4/m4.js` (M4.title(), M4.nightFor(welt), M4.hud(true/false), M4.opts {scale, margin},
  M4.settings(scale, margin)), Generator `Ausgaben/0.7-werkzeug/menue/m4-bilder.js <fhd|hd|hoch|quer> <titel|kampf|einst> [nur]` im Ordner
  `Ausgaben/0.7-menue-m4/` ausfÃ¼hren, dann `shot.ps1 -Script <format>-<teil>.shot.js -Out .` (59 Bilder).
  - Titel: violette Seitenfelder, Kristall-Logo, grÃ¼ner Knopf, Klassensymbol je Spielstand, Kreise Goldring + Seltenheit innen, leere PlÃ¤tze mit Umriss,
    TrophÃ¤en auf Sockeln. Nachtszene `NIGHT` (Sterne, Mond, Berge, Turm, See mit Mondspiegelung Ã¼ber `_shade`-HÃ¼lle, Eckkristalle, kein Lagerfeuer).
  - Kampf: Leiste oben links (unter 1500 px zweizeilig, unter 1000 px schmal), Welt + Welle-Schild, Bossblock â‰ˆ 80 px (Name, Balken mit Rauten an `G.enemyAI.phases`,
    Schild â€žPhase n Â· Welle nâ€œ), ZustÃ¤nde als Schilder Ã¼ber der AusrÃ¼stung, Klassenabzeichen im Feld und am Namen, Leben/Mana mit Zahlen, FÃ¤higkeiten mit Tasten-Reiter,
    Abklingzahl + Ring, zu wenig Mana = durchgestrichener Tropfen + rote Kosten, Quests unter den 4 KnÃ¶pfen. Turm-VorrÃ¤te/Talent-HUD = Original verschoben.
  - 3c: GrÃ¶ÃŸe 80â€“130 % (Standard 100), Rand 0â€“64 px (Standard 12). speicher-waechter: **keine Migration** (Strings wie crosshairSize, CURRENT_VERSION 22).
  - art-director: Muss umgesetzt (Bossblock â‰¤ 90 px, Handy-Balken vor den KnÃ¶pfen, Felder 80 % deckend, Schrift â‰¥ 12 px, kein Entwicklertext).
    Offen fÃ¼r den Bau: Tastenbuchstaben unter den 4 KnÃ¶pfen (M1, < 12 px), Schadenszahlen auf Eis (gelb auf weiÃŸ), Banner/Runen rot bei Krieger und
    GeistfÃ¼chsin (Klassenfarben aus F3/F7 â€“ Nutzer fragen), freier Platz: Podest ohne Licht, Kreis kann das Banner Ã¼berdecken, DÃ¤mmerung hinter dem Handy-MenÃ¼ hell.
- NÃ¤chste Schritte: Nutzer nimmt die Bilder ab (offene Fragen im Bericht), danach Bau M4 in titleScreen/titleScene/titleData/hud.js/waveHud.js
  (Texte Ã¼ber G.t, Zeichnung gebacken, kein DOM im Game Loop), dann Abschluss 0.7.

## 0.7 U1 Musik und KlÃ¤nge (25.12.2026, patch/0.7)
- Format: Ogg Opus (72 kbit/s Musik, 64 kbit/s KlÃ¤nge) als base64 in `js/music/<id>.js` (13 StÃ¼cke + `sfx.js` mit 13 KlÃ¤ngen), geladen per <script>
  (file://, Updater 0.6.1 nimmt nur .js unter js/). Werkzeug `werkzeuge/musik/packen.js` (Electron aus desktop/node_modules, WebCodecs, kein ffmpeg/Python).
  Nahtproben (wie im Spiel, Naht bei Sekunde 10): `Ausgaben/0.7-musik/opus-proben/Naht <id> (Opus).wav`. WAV-Originale bleiben lokal.
- Paket (tests/musik.node.js): 12,82 MB gepackt (Grenze 20, Ziel 16), 19,13 MB entpackt, 200 Dateien, grÃ¶ÃŸte mimo.js 1,34 MB.
- Speicher/Ladezeit (Electron 45, decodeRate 32 kHz): Laden + Dekodieren 180â€“260 ms je StÃ¼ck, 17â€“28 MB je StÃ¼ck dekodiert; im Spiel meist 1 StÃ¼ck
  (Titel 17,7 MB, Welt â‰¤ 28 MB), Boss-Welle zusÃ¤tzlich 3 Ã— 20 MB (eine Welle/Ebene vorher geladen, nacheinander), Shop + vorheriges StÃ¼ck.
- Logik im AudioSystem (setMusic/setMusicLevel/preloadMusic/musicInfo, Aufnahmen vor erzeugtem Klang, duck, Turm-DrÃ¶hnen weicht), Daten js/data/music.js,
  Steuerung musicTick in main.js. Regler musicVolume (Standard 0,6, ohne Migration â€“ speicher-waechter OK, CURRENT_VERSION 22). Hinweis OpenAI Sound unter
  Einstellungen â†’ Ton und bei â€žMitwirkendeâ€œ. Desktop: Ton startet sofort; Browser auch per keyup. Einzelheiten docs/technik.md Abschnitt 9 â€žMusik â€¦â€œ.
- Team: code-pruefer ohne Muss (Sollte umgesetzt: Wiederholung nach Ladefehler, abgesicherte Zweige, nacheinander laden, Regler 0 = nichts laden),
  daten-designer: moonRise in duck, defeat/levelUp +1 dB; redakteur: Patchnotes. Test tests/music.test.html (12), tests/musik.node.js (7).
- Offen: HÃ¶rprobe aller StÃ¼cke und KlÃ¤nge durch den Nutzer (LautstÃ¤rken sind nur gemessen); boss3 auf Stufe 3 hat rechnerisch +1,2 dBFS vor den Reglern
  (bei Musik 100 % und Gesamt 100 % Verzerrung mÃ¶glich â€“ beim HÃ¶ren prÃ¼fen, sonst stageDb [0, 1, 2] oder tracks.boss3.db âˆ’1); Epische Beute (erzeugt)
  evtl. zu leise neben den Aufnahmen; Turm-VorrÃ¤te/Shop ohne eigene KlÃ¤nge; atob lÃ¤uft beim Laden synchron (wenige ms).
- NÃ¤chste Schritte: Nutzer hÃ¶rt (Liste im Bericht), danach M4 (Titel + Kampfanzeige).


## 0.7 Symbole S1â€“S3 (25.12.2026, patch/0.7)
- S1 (Commit d161d97): Spieldatei `js/data/symbolIcons.js` (Format von icons.js; hÃ¤ngt sich in G.iconData ein, Rahmen cls-/ult-/tree-/kap-<id>,
  `G.symbolData.badgeColors`): ab-<FÃ¤higkeit>, basic-<Klasse>, tree-<Baum>, kap-<Baum> (18 Kapsteine = Ultimativ-Talent je Baum), bd-<Wirkung> (31),
  up-, q-<Metrik>, comp-. `js/data/talentIcons.js` (daten-designer): 288 Talente â†’ [Grundbild, Abzeichen|null]. art-director: Runde 2 Zustimmung
  (`Ausgaben/0.7-symbole-entwurf/pruefung-art-director.md`, BÃ¶gen *-v2.png; Entwurfsseite lÃ¤dt jetzt die Spieldatei).
- S2 (Commit e01d139): `G.icons` kann Ids '<grundbild>+<abzeichen>' (Abzeichen unten rechts, einmal gezeichnet, Cache LIMIT 600, has() gemerkt),
  Helfer `G.icons.ability(id)`, `.basic(klasse)`, `.talent(talentId)`. Eingebaut: HUD-Leiste (draw, Emoji nur als RÃ¼ckfall), Touch-KnÃ¶pfe,
  FÃ¤higkeiten-/TalentmenÃ¼ (Talente 40 px, Detail 56, Reiter/Baumkopf/Richtungen mit tree-Symbol, Seiten-Schloss menuIcons), Verbesserungswahl (up-),
  Begleiter (`abilityLines` liefert [id, text], Emojis aus de.js companions.* entfernt), Journal (Quest-Karten q-<metric>, Statistik-Kacheln,
  Rangliste Platz 1â€“3 farbige Zahl statt Medaille). Test talents â€žSymbole (0.7)â€œ. Bilder `Ausgaben/0.7-symbole-gebaut/breit|schmal`.
- S3: Weltkarte Turm-Schild `menuArt.isle.towerSpot` 88 â†’ 83; Wege enden am Inselrand (`worldMenu._fitWays`, Pixel-viewBox, nach dem Einblenden
  und bei resize); kleine graue Schrift Weltkarte/Prestige â‰¥ 13 px, Meisterschaft 14 px, Farbe #cbc4ec; Truhe â€žNoch eine (2.500 GlÃ¼glÃ¼)â€œ. Bilder `â€¦/reste`.
- Kein Speicherformat, keine Werte/Ids geÃ¤ndert (speicher-waechter OK). code-pruefer: Cache-Punkte umgesetzt.
- Offen/Ideen: Turm-VorrÃ¤te im HUD (âœ¨-Buff-Symbole) und Turm-MenÃ¼ haben noch Emojis; Abzeichen minionFox/glueglue derzeit ungenutzt.
- NÃ¤chste Schritte: Musik (0.7), danach M4 (Titel + Kampfanzeige). Nutzer nimmt Symbole im Spiel ab.

## 0.7 M2 nachgebessert + M3 gebaut + Symbol-EntwÃ¼rfe (25.12.2026, patch/0.7)
- WB9: Beschluss Nutzer â€“ Phasenschutz NICHT weiter kÃ¼rzen, Werte aus 7a24fc3 bleiben bis zum Spieltest (patch-0.7-plan.md).
- Teil 1 (Commit 87f1084): Shop 1600Ã—900 alle 8 Kisten ohne Scrollen (`@media (max-height:860px) and (min-width:900px)`), schmal feste Kopfzeile
  (Fenster = einziger Scrollbereich, Kopf-HÃ¼llen display: contents, Titel/X sticky â€“ SpezifitÃ¤t beachten, Kommentar in style.css), Material-Formen
  (Gewitterstein kantig, Blitzherz Funkenkranz, Sternenstaub Bogen), Materialien am Boden (`pickups.js` matIcon) und bei Quillon (`towerMenu._supplyArt`).
  Test controls â€žSchmal gescrollt (0.7 M2 nachgebessert)â€œ.
- Teil 2 (Commit 7a2c9b9): neue Datendatei `js/data/menuArt.js` (Inseln, Abzeichen, Marke, Prestige-Kristall, zerbrochener Kristall, upgradeColors,
  classColors); Weltkarte `worldMenu` (_select/_mapHtml/_listHtml, alle 7 .world-card bleiben im DOM, sichtbar .sel; Zeile â€žZuwachs je Welleâ€œ aus
  difficulty.growth); Journal/Meisterschaft/Prestige/Begleiter/Verbesserungswahl/Niederlage/â€žGegenstand erhaltenâ€œ ohne Emojis (G.menuIcons.html);
  Klassenwahl: Liste .cls-list AUSSERHALB von #class-cards (Tests klicken den ersten Knopf dort), KnÃ¶pfe `class-choose-<id>`, Zeilen mit
  `data-nav-right` â†’ neu in focusNav: fester Weg `data-nav-<richtung>`, nur wenn das Ziel ganz in der Richtung liegt (schmal gilt die normale Suche).
  Wildnis-Baum #3fb59b (nur MenÃ¼farbe). `prestige.doIt` ohne ðŸ”± (Symbol kommt aus menuIcons). Testseiten worlds/crafting/shop laden menuIcons + menuArt.
  Kein Speicherformat (speicher-waechter OK, CURRENT_VERSION 22). code-pruefer ohne Muss, Sollte umgesetzt. art-director: abgenommen.
- Teil 3 (nur Entwurf, nicht hochgeladen): `entwurf/0.7-symbole/` (symbole.js im Format von icons.js, gezeichnet mit G.icons; blatt.js ?bogen=â€¦),
  BÃ¶gen `Ausgaben/0.7-symbole-entwurf/symbole-<klasse|baeume|quests>.png`, Vorschlag Einzel-Talente `vorschlag-talente.md` (288 Talente; empfohlen
  Weg A Baukasten: Baum-/FÃ¤higkeitssymbol + ~25 Eckabzeichen, 1â€“1,5 Sitzungen). Werkzeug: `shot.ps1` mit `open entwurf/0.7-symbole/index.html?bogen=mage`.
- Offen/unsicher: Rangliste und Statistik im Journal haben noch Emojis; Titel â€žDu erhÃ¤ltst:â€œ unverÃ¤ndert; Weltkarten-Pfad lÃ¤uft sichtbar
  bis in die gewÃ¤hlte Insel; Kann-Punkte art-director (kleine Schrift 11â€“12 px in Weltkarte/Prestige/Meisterschaft, LegendÃ¤r-Chip in Quests).
- NÃ¤chste Schritte: Nutzer spielt Bosse (WB9) und nimmt Symbol-EntwÃ¼rfe ab; danach Symbole einbauen (FÃ¤higkeitenleiste, Talentbaum, Quests,
  Verbesserungen, Begleiter) und M4 (Titel + Kampfanzeige).


## 0.7 WB9 Phasenschutz kÃ¼rzer (25.12.2026, patch/0.7)
- Anlass: Befund Berater zu WB8 (Boss 60â€“84 % der Kampfzeit geschÃ¼tzt). Ziel Nutzer: Schutz â‰¤ 1/3 (passend) bzw. â‰¤ 1/2 (sehr stark), kurze Schutzzeit geht vor.
- Werte `towerHits.world`: force 0 (Wald/Vulkan/Eis), 0,5 (Schatten/Kristall), 1 (Aeryx/MIMO, boss-designer); hold 5; neu gPause 0,5 (Pause vor dem erzwungenen
  Hauptangriff, in `bossKit.update` Fall walk); Leben 1,1 / 1,15 / 1,6 / 5 / 10 / 6 / 1,3; Aeryx share 0,32 (statt 0,4, sonst starben schwache Figuren 3Ã— so oft) und
  `aer.blitzkreuz` in moves (EinschlÃ¤ge tragen owner/move: `worldHazards.strikeLine` â†’ `_impact` â†’ `enemySystem.hitArea(â€¦, move)` â†’ `classicHit(â€¦, move)`).
  `_forceMain` setzt cdAt bzw. rÃ¼ckt cyc weiter. Schmal `boss.guardedShort`. Test enemies â€žWelt-Bosse Schutz kurz (0.7 WB9)â€œ.
- Ergebnis: Schutzanteil passende Figur 10â€“51 % (Eis 44, Sturm 47, MIMO 51 Ã¼ber dem Ziel), sehr starke 63â€“69 % (Ziel nicht erreichbar mit hold 5:
  sie steht an jeder Grenze sofort; Leben mÃ¼sste Ã—15â€“60). Schwache Figuren sterben gleich oft wie mit WB8. `Ausgaben/messung/bot-0.6/wb9-auswertung.md`.
- Offen: Spieltest; ob fÃ¼r sehr starke Figuren ein kÃ¼rzerer Schutz (hold 2â€“3 s oder kein Schutz in der letzten Phase) gewÃ¼nscht ist â€“ Nutzer fragen.

## 0.7 WB8 Welt-Bosse schÃ¤rfer (25.12.2026, patch/0.7)
- Werte je Boss in `js/data/bosses.js` `towerHits.world` (hp, share, gap/repeat, force, hold, moves = Mindestanteil-Ids, main = [Hauptangriff, Ersatz] je Phase).
  Nur Hauptwelt (`def.world` und `bossKit.tFloor <= 0`); Turm unverÃ¤ndert. Kein Speicherformat.
- Logik `js/systems/bossKit.js`: `_guardTick` (e.hpGuard = 1 LP Ã¼ber der nÃ¤chsten Grenze, letzte Phase 1; bk.guarded/gHold), `_forceMain` (nach force s
  Schutz), `_shown` (in `_finish`, nicht bei abort), `_floorFor`-Zweig Welt, `classicHit` (Aeryx-Sturzflug Ã¼ber `enemySystem.damageTarget`).
  Schutz greift in `Enemy.absorb` â†’ alle Quellen. Anzeige: waveHud (Raute, Streifen, `boss.guarded`, Zahl weicht aus), enemyVisuals (Siegelring),
  combat.js keine Schadenszahl bei Schutz. Test enemies â€žWelt-Bosse schÃ¤rfer (0.7 WB8)â€œ; drei alte Boss-Tests rechnen den Mindestanteil ein.
- Messung: Bot `Ausgaben/messung/bot-0.6/mb6.js` + `runk6.ps1` + `agg6.js`, Ergebnis `wb8-auswertung.md` (Spielkopien g-pw0 alt, g-pw1 neu).
  Hintergrundmessung NICHT mit Start-Process starten (Pfad mit Leerzeichen wird nicht gequotet) â€“ `run_in_background` + Logdatei.
- Offen: Wald zu kurz (passend 24 s, sehr stark 16 s), Blitzkreuz (Aeryx) ohne Mindestanteil (WelteinschlÃ¤ge), FlÃ¤chenaktionen Ã¼ber hitArea ohne
  Mindestanteil, Wald/Vulkan Welle 20/30 mit mehr Toden (kleine Stichprobe). Bilder `Ausgaben/0.7-bosse/schutz/` (art-director: bestanden nach Ã„nderungen).
- NÃ¤chster Schritt: Spieltest des Nutzers; M3 nach Freigabe.

## 0.7 M2 gebaut (25.12.2026, patch/0.7)
- Talente, FÃ¤higkeiten, Inventar, Crafting, Shop im M2-Look: CSS-Abschnitt â€žMenÃ¼s M2 0.7â€œ am Ende von style.css; Crafting mit Liste + festem Detailfeld
  (`recipeId` nur Anzeige), Glimmhut `js/ui/glimmhut.js` (Gesicht erst nach `_burst`, ruhig bei `roomPainter.calm`), 20 Symbole `mat-<id>` in icons.js,
  MIMO tÃ¼rkis-weiÃŸ (`--r-mimo`, Rahmen `mimo`, items.js-Farbe), Talentfenster mit innerem Scrollbereich `.skill-scroll` (X rÃ¼ckt nicht ein).
- Kein Speicherformat (CURRENT_VERSION 22, speicher-waechter). Alle Tests grÃ¼n. Bilder `Ausgaben/0.7-menue-m2-gebaut/` (Werkzeug `m2-gebaut-bilder.js`).
- Commit Teil 1: 3fede03. Leistung 300 GegenstÃ¤nde: Ã–ffnen alt 25â€“27 ms / neu 23â€“24 ms, Neu zeichnen 18â€“19 / 17â€“18 ms.
- M3: nur EntwÃ¼rfe (`entwurf/0.7-m3/m3.js`, Werkzeug `Ausgaben/0.7-werkzeug/menue/m3-bilder.js <stand> <prÃ¤fix> [breit|schmal] [heute|entwurf]`,
  Bilder `Ausgaben/0.7-menue-m3/`, Art-Director nachgebessert), **wartet auf Freigabe**; Liste + offene Fragen in `menue-optik-0.7.md` â€žM3-EntwÃ¼rfeâ€œ.
- NÃ¤chster Schritt: Nutzer gibt M3 frei (oder Ã„nderungen) â†’ M3 bauen; Boss-Leben/-Schaden erst nach dem Spieltest.
- Offen: Symbole fÃ¼r Talente/BÃ¤ume/FÃ¤higkeiten (Emojis), Materialien am Boden/Turm-MenÃ¼, Baumfarben (Feuer orange, Arkan tÃ¼rkis) â†’ Nutzer fragen.


## 0.7 Nachbesserung Welten/Bosse + M1 MenÃ¼-Fundament (25.12.2026, patch/0.7)
- Teil 1 (Commit cf171cf): Schattenreich heller (Bodenschleier `tintGround`, Gegnerschein `enemyLight`, Morvath heller mit Randlinie), Wald mit weichen
  Kronenschatten (`canopy`), Beinamen im Lebensbalken groÃŸ. Bilder `Ausgaben/0.7-welten/nachbesserung2/`.
- Teil 2 M1: `js/data/menuIcons.js` (Symbole, Leiste, Knopfâ†’Symbol), `js/ui/menuIcons.js`, `js/ui/menuRail.js` (Leiste, sync nur per MutationObserver),
  Verdrahtung in `js/main.js` Block â€žMenÃ¼-Fundament (0.7 M1)â€œ (railState/railOpen/railLocked), `focusNav.extra` (Leiste per Steuerkreuz, nie Ersatzziel),
  Pause/Einstellungen neu in `index.html` (#menu), Gruppen in `saveMenu._showGroup`, CSS-Abschnitt â€žMenÃ¼-Fundament 0.7 M1â€œ am Ende von style.css.
  Kein Speicherformat. Titelbildschirm bleibt warm. Bilder `Ausgaben/0.7-menue-m1/` (neu-*, alt-*, schmal-*), Werkzeug `Ausgaben/0.7-werkzeug/menue/m1-bilder.js`.
- Teil 3 M2: nur EntwÃ¼rfe (`entwurf/0.7-m2/`, Bilder `Ausgaben/0.7-menue-m2/`), **wartet auf Freigabe des Nutzers**, nichts eingebaut.
  Nach Art-Director nachgebessert (Liste und Offenes in `docs/menue-optik-0.7.md` â€žM2-EntwÃ¼rfeâ€œ, Commit bff5495). Bilder neu: `m2-inventar-vergleich`,
  `m2-crafting-fehlt`. Bau erst nach Freigabe; offene Entscheidungen dort am Ende.
- FÃ¼r M2 vorgemerkt: siehe `docs/patch-0.7-plan.md` unter M1 â€žGebautâ€œ.

## 0.7 WB7 MIMO-WÃ¤chter â€žHÃ¼ter der Letzten Pforteâ€œ (25.12.2026 Nachtschicht 2, patch/0.7)
- `mimoGuardian` ist bossKit-Welt-Boss mit Skript `js/systems/bossPforte.js` (Portalpaare, Arten gatefan/gaterun/gatemove/gatebeam/gatestream, Haken `renderOver`).
  ManÃ¶ver `pf.*`, Kette pf.k0, vier Phasen 70/40/15, keine Arena-Hindernisse. Form `gateRing` mit dreistufigem bloom. Weltoptik MIMO ist WO2 (unverÃ¤ndert).
- Test-Ursache gefunden: â€žkein Kit / keine SÃ¤ulenâ€œ in enemies war ein zufÃ¤llig roter HainhÃ¼ter-Test, dessen Boss stehen blieb â†’ `G.bossKit.clear()` in makeWorld, alle Boss-Tests warten mit `runUntil`, bis der erwartete Zufallszug kam (8 LÃ¤ufe grÃ¼n).
- Bilder Ausgaben/0.7-bosse/mimo-waechter/wb7-*.png (15), Ausgaben/0.7-welten/mimo-wb7/. Werkzeug bosse/pforte-bilder.js. Messung Laufsatz M8 (wb7alt = alt, wb7neu = neu).
- Als NÃ¤chstes: Spieltest der sieben Bosse durch den Nutzer (Liste im Nachtbericht), dann MenÃ¼s M1.

## 0.7 WB6 KristallwÃ¤chter â€žder PrismenhÃ¼terâ€œ + Look KristallhÃ¶hlen (25.12.2026 Nachtschicht, patch/0.7)
- `crystalWarden` ist bossKit-Welt-Boss mit Skript `js/systems/bossPrisma.js` (Arten mirror/prismgrid/regrow, onRam-Splitterring, Resonanz Ã¼ber salvoSpots, Prismensprung leapTarget).
  ManÃ¶ver `kr.*`, Ketten kr.k0/k1, 6 PfeilerplÃ¤tze (`arena.crystalPillar`, kristall-5/6 starten leer). Form `prism` mit zweistufigem bloom. Rage-Tests nutzen jetzt mimoGuardian.
- KristallhÃ¶hlen-Look: worldLooks `cave` / `caveRim` / Deko `cave` (crystalCluster matt, stone, puddle), worlds.js crystal (Funkeln 18).
- Bilder Ausgaben/0.7-bosse/kristallwaechter/wb6-*.png, Ausgaben/0.7-welten/kristall/ alt/neu. Werkzeug bosse/prisma-bilder.js. Messung Laufsatz C8 (wb5neu = alt, wb6neu = neu).

## 0.7 WB5 KnochenkÃ¶nig Morvath â€žder Gruftherrâ€œ + Look Schattenreich (25.12.2026 Nachtschicht, patch/0.7)
- `boneKing` ist bossKit-Welt-Boss mit Skript `js/systems/bossMorvath.js` (Seelenernte: Gegner `soulSpark`, `bossKit.minionDied`; Portalschritt leapTarget; Lanze Ã¼ber wants).
  ManÃ¶ver `mo.*`, Kette mo.k0, 4 RuinensÃ¤ulen (`arena.ruinPillar`), topple `bolt: false`. Form `boneKing` mit zweistufigem bloom (P2 ohne Thron, P3 zerfetzt).
- Schattenreich-Look: worldLooks `crypt` / `cryptRim` / Deko `crypt` (grave, skull, deadTree, wisp), worlds.js shadow (Lichtpunkte 18, Vignette 0,65).
- Bilder Ausgaben/0.7-bosse/morvath/neu-*.png (neuer Boden) und wb5-*.png (alter Boden), Ausgaben/0.7-welten/schatten/ alt/neu. Werkzeug bosse/morvath-bilder.js.
- Messung Laufsatz S8 (wb4neu = alt, wb5neu = neu). Als NÃ¤chstes WB6 KristallwÃ¤chter + KristallhÃ¶hlen.

## 0.7 WB4 DÃ¤monendrache â€žder SchlackenfÃ¼rstâ€œ (25.12.2026 Nachtschicht, patch/0.7)
- `demonDragon` ist bossKit-Welt-Boss (`defs.demonDragon`, ManÃ¶ver `dd.*`, Ketten dd.k0â€“k2, dd.atem, dd.kraterlandung), 3 Phasen (60/25), r 52, Form `slag`.
  Signatur Glutplatten: ground Layout `grid` (Zelle 150, r 63, hÃ¶chstens 9 Ã¼ber maxActive). Fenster: Sturmlauf (ram tag 'saeule') prallt an BasaltsÃ¤ule â†’ 1 s betÃ¤ubt + 3 Splitterkreise.
  Schachbrettglut = `mapPatterns.slagChecker` (classic + hold). Vulkan-Look ist WO1 (unverÃ¤ndert). Neu: lash `aimOff`.
- Bilder Ausgaben/0.7-bosse/schlackenfuerst/wb4-*.png (15). Werkzeug 0.7-werkzeug/bosse/schlacken-bilder.js. Messung: Bot-Laufsatz V8 (Vulkan), Kopien g-wb3neu (alt) / g-wb4neu.

## 0.7 WB3 Frostriese Ymrak â€žder Eisbrecherâ€œ + Look Eisreich (25.12.2026 Nachtschicht, patch/0.7)
- `frostGiant` ist bossKit-Welt-Boss (`defs.frostGiant`, ManÃ¶ver `ym.*`, Ketten ym.k0â€“k2), 3 Phasen (60/25), r 56, Form `giant` (`visual.bloom` + `bloomAt: 2` = Berserker).
  Fenster: Gletscherlauf (charge ram tag 'eis') prallt an Eisblock â†’ betÃ¤ubt, Fensterbogen auch bei BetÃ¤ubung. Neue Bausteine: Deckungsblock mit `tag` (placeCover),
  salvo `ahead`, Eisblock-Zeichnung (bossArena._root / arena.iceBlock). Gletscherbruch = `mapPatterns.glacierBreak` (classic + hold). Eislook: snowfield/iceRim/frost.
- Ymrak ist auch Turm-Boss (Ebene ~60, tower.js): dort ohne Arena; Fenster nur Ã¼ber die erzeugten BlÃ¶cke â€“ im Turm nicht angespielt (code-pruefer Kann).
- Bilder Ausgaben/0.7-bosse/ymrak/neu-*.png (14), Ausgaben/0.7-welten/eis/ (alt/neu leer, rand, g80, boss, niedrig, neu-eingefroren-*). Werkzeug 0.7-werkzeug/bosse/ymrak-bilder.js.
- Messung wb3alt/wb3neu-I8-auswertung.txt (C, D): alt und neu keine Tode, neu tiefstes Leben hÃ¶her, KÃ¤mpfe lÃ¤nger.

## 0.7 WB2 Waldgeist â€žder HainhÃ¼terâ€œ + Look Verzauberter Wald (25.12.2026 Nachtschicht, patch/0.7)
- `forestSpirit` ist bossKit-Welt-Boss (`defs.forestSpirit`, ManÃ¶ver `wg.*`, Kette wg.k1), 2 Phasen (50 %), Form `grove` (enemyVisuals.drawGrove, `visual.bloom` ab P2).
  Neu im bossKit: Warnstil S_BUD (Knospe), salvo `mid`/`look`, lash `aim: salvo`, `ph.introFx`. Hecke = DeckungsblÃ¶cke rootWall, gezeichnet von `bossArena._root`
  (vorher in der Hauptwelt unsichtbar). FrÃ¼hlingssturm = `mapPatterns.springStorm` (field, thorns). Waldlook: worldLooks meadow/groveRim/grove, worlds.js forest.
- Werte: Empfehlung boss-designer (siehe welt-bosse-ideen W1 â€žGebautâ€œ). Tests enemies â€žWaldgeist â€žder HainhÃ¼terâ€œ (0.7 WB2)â€œ, tower slam-Fall.
- Bilder: Ausgaben/0.7-bosse/hainhueter/neu-*.png (12), Ausgaben/0.7-welten/wald/ (alt/neu leer, rand, g80, boss, niedrig). Werkzeug 0.7-werkzeug/bosse/hain-bilder.js.
- Messung: Profile C/D besiegen den Waldgeist alt wie neu in 4â€“10 s ohne Tode; neues AnfÃ¤ngerprofil W (mb5.js) â€“ Ergebnis im Nachtbericht.
- Nicht gebaut (VorschlÃ¤ge): art-director Kann â€“ Boss-Rinde heller, mehr Wald in der Mitte (Kronenschatten, Farn), Kronen am Rand heller; boss-designer â€“ Ã„ste ungleich lang,
  Rinde platzt in P2. FrÃ¼hlingssturm-FlÃ¤che bleibt in der gemeinsamen Feld-Warnform (art-director wollte sie schwÃ¤cher; WarnflÃ¤che = WirkflÃ¤che).

## 0.7 WB1 SturmfÃ¼rst Aeryx + Feinschliff Sturmgipfel (25.12.2026 nachts, patch/0.7)
- Aeryx ist bossKit-Welt-Boss (`behavior: scripted`, `defs.aeryx` in js/data/bosses.js, ManÃ¶ver `aer.*`, Ketten aer.k1â€“k3). Die zehn alten Muster laufen als
  ManÃ¶ver-Art `classic` Ã¼ber `G.enemyAI.act/step` (Daten `enemies.aeryx.classic`, alle Vorwarnungen 1,0 s) in alter Reihenfolge (`ph.cycle`). Neu: Wolkensturz (leap),
  6 RunensÃ¤ulen (Arena-Look `runePillar`), SÃ¤ulenbruch (Art `topple`, Schutt `bossArena.rubble`), P4 Windstille (opener, hold + window 4 s Ã—1,3, Fensterbogen in enemyVisuals.draw).
  BeschlÃ¼sse des Nutzers 24.12. siehe Plan-Zeile WB1. Selbst entschieden: SÃ¤ulenbruch-Abstand near 60â€“400 px (bei 300 fiel aus der Mitte keine SÃ¤ule).
- Behoben beim Bau: klassische Vorwarnungen wurden fÃ¼r `scripted` nicht gezeichnet (drawTelegraph) â€“ Test in enemies â€žSturmfÃ¼rst Aeryx (0.7 WB1)â€œ.
- Sturmgipfel: RunensÃ¤ulen-Deko gold, Wolkenschatten (`weather` under:true â†’ renderUnder) unter Figuren/Warnungen.
- Bot-Messung alt/neu: Ausgaben/messung/bot-0.6/wb1alt-auswertung.txt / wb1neu-auswertung.txt (Profil D Fuchs 0/16 â†’ 9/7 Siege, Magier 2/14 â†’ 7/9, Nekro 0/16 â†’ 10/6; C alle 16/0).
- Bilder: Ausgaben/0.7-bosse/aeryx/neu-*.png (14), Ausgaben/0.7-welten/sturmgipfel-wb1/ (alt/neu leer, g80, boss). Werkzeug Ausgaben/0.7-werkzeug/bosse/aeryx-bilder.js.
- VorschlÃ¤ge (nicht gebaut): art-director â€“ Folge-Schatten gestrichelt (bossKit-Stil der Turm-Bosse) und blau-weiÃŸe Federn (seit 0.4) widersprechen Stilblatt 11.1/11.2;
  boss-designer â€“ P3 etwas dÃ¼nn (z. B. zwei Wolkensturz-Schatten). NÃ¤chster Schritt: WB2 HainhÃ¼ter (Nachtauftrag).

## 0.7 WB0 Bausteine der Welt-Bosse (24.12.2026 spÃ¤tabends, patch/0.7)
- `js/systems/bossArena.js` (G.bossArena): GelÃ¤nde nur im Bosskampf der Hauptwelt aus `defs.<boss>.arena` (um den Spieler beim Auftritt), Ã¼ber
  G.obstacles (Kollision, Geschoss-Deckung, GelÃ¤nde-Befehle), abgerÃ¤umt in bossKit detach/clear. Aussehen `worldLooks.arena.boulder`.
  bossKit: `phasesFor` â†’ `bk.phases` (2. Begegnung: je Phase eine FÃ¤higkeit der nÃ¤chsten Phase frÃ¼her, `e.encounter` aus waves.startWave).
  Lebensbalken: `WaveHud.bossLabel` (Beiname vorn, `wave.bossEpithet`). Doku technik.md Abschnitt 3 â€žWelt-Bosse (0.7 WB0)â€œ.
- Test obstacles â€žWelt-Boss-Bausteine (0.7 WB0)â€œ (51/51). speicher-waechter: kein Speicherbezug, Laden mitten im Kampf rÃ¤umt ab.
  Noch kein Boss nutzt die Bausteine â†’ keine Patchnote (kommt mit WB1 Aeryx).

## 0.7 Nachbesserung Weltenstil (24.12.2026 spÃ¤tabends, patch/0.7) â€“ Weltenstil WO1/WO2 vom Nutzer freigegeben
- Vulkan: Basalt wÃ¤rmer (base #2e251e), glimmende Risse `worldLooks.basaltCracks` (1â€“2 je Glutpunkt + 11 freie je Kachel, Kern #8a4a22 â†’ #4a1e12, beim Backen).
  MIMO: Glasplatten heller (#1c1840) mit Lichtkante, Goldfassung 0,8, Runen #4a4380 Alpha 0,55. HUD-Textkontur einheitlich 0,9 (`hud.js` OUTLINE, waveHud),
  Talenthinweis: Kontur pulsiert nicht mehr. MÃ¼nzen mit dunkler Kontur. Warnkreise Dichte-Stufe 2 (ab 32 Warnungen, jede QualitÃ¤t): FÃ¼llung +0,12, Innenrand
  #ffb070 (`artStyle.warn.dense2Fill/dense2Inner`, `drawKit.innerStroke/warnInner(ctx, t, dense)`). Befund: Die â€žblassen Warnkreise auf Niedrigâ€œ kamen von der
  Dichte-Stufe, nicht von Niedrig; Sternenstaub auf Niedrig war schon 16 (40 Ã— 0,4) â†’ nicht geÃ¤ndert.
- art-director: abnahmefÃ¤hig, Sollte â€žRisse dichterâ€œ umgesetzt (8 â†’ 11). code-pruefer: kein Muss (save/restore in basaltCracks umgesetzt). Tests worlds,
  polish, enemies, tower, game, title 315/315, patchnotes 11. worlds-Leistung Aeryx+79 spÃ¤ter 13,1â€“13,5 ms rot â€“ alter Stand f0dfc4e ebenso (13,2) â†’ Rechnerlast.
  Leistung alt/neu 95 %: Vulkan 1,4â€“1,6 / 1,5â€“1,6 ms, MIMO 2,0â€“2,6 / 2,2â€“2,6 ms (auch Niedrig). Bilder `Ausgaben/0.7-welten/nachbesserung/`.
- boss-designer hat WB1 Aeryx vor dem Bau geprÃ¼ft (Empfehlungen: Wolkensturz P1 als leap 0,5+1,1 s Ã—1,2, SÃ¤ulenbruch P2, 6 SÃ¤ulen r 34 Ring 320, Ketten K1â€“K3,
  P4 Pause Ã—0,7 Tempo 1,2, Rufe) â€“ offene Werte dem Nutzer vorlegen, bevor WB1 gebaut wird.

## 0.7 WO2 MIMO-Dimension â€“ nur Optik (24.12.2026 nachts, patch/0.7, wartet mit WO1 auf Freigabe des Weltenstils)
- `js/world/worldLooks.js`: `ground.voidTiles` (Voronoi-Platten #12102a â‰ˆ 8 %, 8 % Glasplatten mit Nebel + 1-px-Sternen und Goldfassung 0,6, Goldfugen an 3 Punkten,
  2 Runenkreise R 120â€“150 Alpha 0,4 ohne Vierstern, 9-fach gezeichnet = nahtlos), `rims.voidRim` (Goldlippe als HÃ¶henkante, Seitenwand, All mit Nebel in 2 Oktaven,
  StrÃ¶me Cyan/Magenta, Inseln mit Kristallen `VOID_HUES` â‰¤ 310Â°, Goldring unter den Kristallen, TrÃ¼mmer, Portal je Ecke), `decor.void` (Stern-Einlage,
  rainbowCrystal 190â€“245Â° matt, Planet). Gemeinsame Pixel-Helfer `paintStrip`/`paintCorner` (Vulkan bitgenau gleich, PrÃ¼fsumme). Daten in `worlds.js` (mimo).
- `weather.js`: `cosmic` = Sternenstaub (1â€“1,5 px, Alpha 0,4, â‰¤ 6 px/s, eigene Farben), Regenbogen-Zweig + `p.hue` entfernt; MIMO 40 statt 65 Teilchen.
  `world.js`: DECOR star/rainbowCrystal/planet, `crystalHue`, `'rainbow'`-Kante entfernt; `_build`-Cache â€žzuletzt benutztâ€œ (Treffer nach vorn).
- art-director Entwurf: kein Muss; Sollte Sternenstaub, Glasplatten, Runenkreise, RÃ¤nder krÃ¤ftiger umgesetzt; Spielbild: abnahmefÃ¤hig, Sollte Mitte blÃ¤ulicher +
  Feldkristalle Cyan-Blau umgesetzt (Kann offen: Sternenstaub auf Niedrig 20). code-pruefer: kein Muss; Sollte (technik.md-Hinweis) umgesetzt.
  Test worlds â€žMIMO-Dimension (0.7 WO2)â€œ: Boden 5â€“9,5 %, Rot/Orange (0â€“40Â°) nie, auÃŸerhalb 50â€“320Â° hÃ¶chstens 1 je 10 000 Randpixel (KantenglÃ¤ttung Goldring Ã¼ber
  Magenta-Strom). Leistung (`leistung-welt.ps1 -Welt mimo`, alt/neu im Wechsel): 95 % alt 1,4â€“1,8 / neu 1,5â€“1,8 ms.
  Tests: worlds 43, polish 47, patchnotes 11, release 35, title 27, game 15, obstacles 50, tower 84 â€“ grÃ¼n. obstacles/tower erwarteten nach dem Turm
  Kamera-Spielraum 0; das Hauptspiel der Testseiten steht in MIMO (jetzt mit Rand 176) â†’ Erwartung = `rim.margin` der aktuellen Welt. Merduun-Auswurf
  102 > 100 px einmal rot (Echtzeit-Wackler, mit gleichem Zufall 703740762 wiederholt grÃ¼n).
- Bilder `Ausgaben/0.7-welten/mimo/` (`mimo-teile.png`, `mimo-spielbild.png`, `alt-|neu-<â€¦>.png`).

## 0.7 WO1 Vulkanische HÃ¶lle â€“ nur Optik (24.12.2026 nachts, patch/0.7, wartet mit WO2 auf Freigabe des Weltenstils)
- Neue Datei `js/world/worldLooks.js` (`G.worldLooks`: `ground.basalt`, `rims.lavaRim`, `decor.basalt`), Farben/MaÃŸe in `worlds.js` (volcano: `ground.paint 'basalt'`, `rim`,
  `decorations.look`). `world.js`: `_build` backt Boden, Rand (4 Streifen 1024 Ã— 192 + 4 Ecken) und Deko (3 Varianten je Art) beim Weltwechsel, Cache 2 Themen;
  `_renderRim` nur sichtbare StÃ¼cke; mit Rand keine 8-px-Kontur. Rand liegt auÃŸerhalb des Felds: `main.js applyBounds` â†’ Kamera-Rand `theme.rim.margin` (176), WeltgrÃ¶ÃŸe gleich.
  Ecken fÃ¼hren die Streifen-Rauschkoordinaten Ã¼ber die BogenlÃ¤nge weiter (nahtlos), um die Diagonale gemischt. Entfernt: `DECOR.lava/rock`, `G.worldDecorations`.
- art-director Entwurf: Muss Krater (jetzt Mulde mit Steinwall, Glutriss) + Eck-Lava (Schollen) umgesetzt, Sollte (PfÃ¼tze, Hitze-Gold #685832, HÃ¶henkante, Fugen, 5 Hitzepunkte).
  Spielbild: abnahmefÃ¤hig, Sollte Lava-Adern (#765628) + PfÃ¼tze dunkler umgesetzt; auÃŸerhalb WO (VorschlÃ¤ge im Bericht): HUD-Text Ã¼ber Lava, Warnringe auf Niedrig fast weiÃŸ,
  Normal/Episch-Beute klein. code-pruefer: kein Muss; Deko-BildgrÃ¶ÃŸe (abgeschnitten) + toter Code behoben. Tests: worlds 43 (neu: Vulkan-Test, Deko nie abgeschnitten),
  polish 47, patchnotes 11, obstacles 50, tower 84, game 15, title 27 grÃ¼n. Leistung (`klassen/leistung-welt.ps1 -Welt volcano -Ort mitte|ecke -Qualitaet high|low`,
  alt/neu im Wechsel): 95 % alt 1,5â€“1,6 / neu 1,3â€“1,6 ms. Boden Mittel 14,2 %, max 34,3 %.
- Bilder `Ausgaben/0.7-welten/vulkan/` (`vulkan-teile.png`, `vulkan-spielbild.png`, `alt-|neu-<leer|ecke|rand|g80|boss|beute|niedrig>.png`). Werkzeuge `Ausgaben/0.7-werkzeug/welten/`
  (`teile.js`, `szene.js`, `kontakt.js`); Vorher-Kopie Scratchpad `vorher-wo` (flÃ¼chtig).

## 0.7 G2 Teil 3 Eingefrorene Gegner (24.12.2026 abends, patch/0.7, wartet auf Abnahme des Nutzers) â€“ G2 damit komplett
- Eisblock statt hellem Kreis (`js/entities/drawKit.js` `frozenSprite`/`frozenShell`, Farben `G.artStyle.frozen`, Aufruf `enemyVisuals.drawStatuses`, Bedingung unverÃ¤ndert
  `frozenTime > 0 && stunTime > 0`). 6 Ecken unter r 16, sonst 8; Ecken so weit auÃŸen, dass auch die Kantenmitten bei r + pad liegen (pad/spike unter r 12 grÃ¶ÃŸer).
  Verlauf hell oben links, dunkle Unterkontur `#1e4678` 85 % 4 px unter heller Kante, drei Facetten mit dunkler Gegenlinie, Glanzbogen. Sterne bleiben. VorgewÃ¤rmt fÃ¼r alle
  Radien inkl. Teile von â€žteilt sichâ€œ (deren Form backt enemyVisuals wie bisher erst beim ersten Auftreten â€“ Idee, nicht umgesetzt).
- art-director: Muss (kleine zu rund â†’ 6 Ecken/grÃ¶ÃŸeres pad; Unterkontur 85 %) und Sollte (Facetten krÃ¤ftiger mit Gegenlinie, Lichtseite 60 %, Glanz als Bogen) umgesetzt.
  code-pruefer: kein Muss; Sollte (Teil-Radien vorwÃ¤rmen, Test auch Bosse) umgesetzt. Test polish â€žEingefroren 0.7 G2â€œ (Kante in allen 36 Richtungen auf Schnee/Eis/Schatten,
  anders als verlangsamt, kein Block ohne BetÃ¤ubung, vorgebacken). Leistung (`leistung-g2.ps1 -Welt ice -Eis 0.5`, V/N im Wechsel): 95 % vorher 1,4/1,4/1,5 ms, nachher 1,4/1,5/1,5 ms.
- Bilder `Ausgaben/0.7-gegner-neu/eingefroren/` (`eingefroren-blatt.png`, `_lupe-oben-x2.png`, `_lupe-unten-1zu1.png`, `eis-<welt>.png`, `alt-eis-<welt>.png`); Vorher-Kopie
  fÃ¼r Teil 3: Scratchpad `vorher-g2t3` (flÃ¼chtig). Achtung: PowerShell `Set-Content -Encoding UTF8` schreibt eine BOM â€“ Spieldateien nur mit Edit/Node Ã¤ndern.

## 0.7 G2 Teil 2 Entfesselte (24.12.2026 abends, patch/0.7, wartet auf Abnahme des Nutzers)
- Je Eigenschaft ein vorgebackener Zusatz, auf allen Gegnern gleich (`js/entities/drawKit.js` Abschnitt â€žZusÃ¤tze der Entfesseltenâ€œ: `markSprite`/`MARK_PAINT`,
  `variantHas` (nur Index â‰¥ `affixInnate`), `variantMarksUnder/Over/Top`, `variantSeam`; Farben/MaÃŸe `G.artStyle.variant.marks`). Einbau `enemyVisuals.draw` + `drawSplit`
  (zwei Rechteck-Ausschnitte, HÃ¤lften je 2 px versetzt). Schnell = Windstreifen hinten (bis 1,45 r + 14 px), Schild = Platte je Viertel Schild (ersetzt die alte HÃ¼lle,
  andere Schilde behalten sie), rasend = Risse, heiÃŸ sobald `e.frenzied`, explodiert = Kern 0,6 Hz, teilt sich = Spalt, heilt = drei Pluszeichen. Eingebaute (Wirrseher) ohne Zusatz.
- art-director: Muss (Streifen auf Eis, Plus auf Wald) und Sollte (Spalt, Kern auf Glut, Rasend-Schein 30 %, Schildplatten r < 12 ohne Licht) umgesetzt; â€žhelle Augenâ€œ bewusst
  durch heiÃŸe Risse ersetzt (in `figuren-optik-0.7.md` vermerkt). code-pruefer: kein Muss/Sollte. Tests: polish 46 (neu: Entfesselte), enemies 99, tower 84, release 35, title 27,
  patchnotes 11, worlds 42 â€“ grÃ¼n. Leistung (`leistung-g2.ps1 -Welt forest -Affix 0.35`, V/N im Wechsel): 95 % vorher 1,4/1,6/1,7 ms, nachher 1,6/1,7/1,9 ms.
- Bilder `Ausgaben/0.7-gegner-neu/entfesselte/` (`entfesselte-blatt.png`, `entfesselte-gedraenge.png`, `affix-<welt>.png`, `alt-affix-<welt>.png`, `_lupe-*.png`).
  Werkzeug: `G.drawKit` ist eingefroren â†’ â€žaltâ€œ kommt aus der Vorher-Kopie (`blatt-affix.js` zwei LÃ¤ufe, `-Game vorher-g2`), `lupe.js` schneidet Ausschnitte.

## 0.7 G2 Teil 1 Mini-Bosse (24.12.2026 abends, patch/0.7, wartet auf Abnahme des Nutzers)
- Riesentroll, SpinnenkÃ¶nigin, Ork-Kriegsherr neu gezeichnet (`js/entities/enemyForms.js` Abschnitt â€žMini-Bosse der Hauptweltenâ€œ, Helfer `rock`/`lumps`, Farben
  `G.artStyle.enemyForms.giantTroll/spiderQueen/orcWarlord`, `visual.form` in `enemies.js`; alle drei in `RIMMED`). `enemyVisuals.prewarm` backt Mini-Bosse mit Form vor
  (Turm-Mini-Bosse/Bosse weiter live). Werte/Radius/Angriffe/Aura unverÃ¤ndert. Im Turm geliehene Hauptwelten-Mini-Bosse (`tower.js` borrowed.miniboss) sehen ebenfalls neu aus.
- MaÃŸe: Masse im Radius, Keule/Ã„xte â‰¤ 1,7 r, Banner 1,5 r, Spinnenbeine â‰¤ 1,45 r. Test polish â€žMini-Bosse 0.7 G2â€œ (â‰¤ 1,75 r + 3 px, > 2,2 Ã— normaler Gegner, vorgebacken).
- art-director: kein Muss, Sollte 1â€“3 umgesetzt (Troll-Moos olivgelb, Steinkanten heller; Banner `#8a2c3c`, Rand `#c9bba6`; Spinne `#35254a`, Rand `#a898b8`). code-pruefer: kein Muss/Sollte
  (Kommentar enemyVisuals.js korrigiert). Tests: polish 45, enemies 99, release 35, title 27, tower 84, worlds 42, patchnotes 11 â€“ alle grÃ¼n.
- Leistung (`Ausgaben/0.7-werkzeug/g2/leistung-g2.ps1 -Welt forest -Zusatz giantTroll,spiderQueen,orcWarlord -Anteil 0.15`, V/N im Wechsel): 95 % vorher 1,8/1,7/1,5 ms, nachher 1,5/1,4/1,6 ms.
- Bilder `Ausgaben/0.7-gegner-neu/mini-bosse/` (`mini-bosse-blatt.png`, `-richtungen.png`, `mini-<welt>.png`, `alt-mini-<welt>.png`). Skripte `Ausgaben/0.7-werkzeug/g2/`
  (`blatt-mini.js`, `szene.js <stand> mini|affix|frozen <prÃ¤fix>` â€“ setzt nach dem Spawnen `spawnAge`, weil die Schleife nach einem Bildschirmfoto kaum weiterlÃ¤uft; `leistung-g2.ps1 -Zusatz â€¦ -Affix â€¦ -Eis â€¦`).
  Vorher-Kopie fÃ¼r Messungen: Scratchpad `vorher-g2` (flÃ¼chtig).


## Release 0.6.1 â€“ verÃ¶ffentlicht 24.12.2026 (GitHub Release `v0.6.1`, Commit 23eeae6 auf patch/0.6.1; in 0.7: 2cd3d33)
- Freigabe nach Test des Nutzers (A: neues ZIP mit Import Ebene 40; B: Umstieg 0.6 â†’ 0.6.1 im selben Testprofil, Spielstand blieb). `-Promote` ok:
  neuestes Release v0.6.1, `releases/latest/download/MIMO-windows.zip` (Download-Seite) â†’ v0.6.1, PrÃ¼fsumme fcb77747â€¦, 144.348.631 Byte. main unverÃ¤ndert
  (1a6318f). Erste Vorabversion (46ff014) samt Tag mit Zustimmung gelÃ¶scht und auf 23eeae6 neu angelegt. AufgerÃ¤umt: `%TEMP%\mimo-publish`, Testordner
  `MIMO-Test-0.6.1`; `MIMO-Updatetest-0.6.1` noch da (altes Testfenster des Nutzers lief noch) â€“ lÃ¶schen, sobald es geschlossen ist (Zustimmung liegt vor).
- NÃ¤chster Hotfix (nur bei Bedarf): `-FetchMain <Ordner> -Tag v0.6.1`. Nach Freigabe von 0.7 keine 0.6.Z mehr.
- Ablauf â€žPatch hochladenâ€œ: alle Testseiten im Hotfix (986/987, shop-Chancentest zufÃ¤llig rot, Nutzer: blockiert nicht), Version 0.6.1 + Datum,
  Kurztexte (Titelkarte), patch/0.6.1 Commit 46ff014, erste Vorabversion v0.6.1 (46ff014) â€“ Updatetest des Nutzers: 0.6 lÃ¤dt 0.6.1 nicht.
- Ursache (Befund Berater, `docs/patch-0.6-plan.md` Ende): GitHub schickt die API-Antwort gzip, `content-length` = gepackte GrÃ¶ÃŸe, Electron liefert
  entpackt â†’ `_netFetch` â€žunvollstÃ¤ndigâ€œ, `check()` still. Betrifft `tags/â€¦` und `latest`, also alle 0.6-Spieler (Programmteil, kommt nicht per Paket).
- Fix (`docs/technik.md` Abschnitt 10 â€žNetzâ€œ, â€žSuche fehlgeschlagenâ€œ): `Accept-Encoding: identity`, GrÃ¶ÃŸenvergleich nur ohne Content-Encoding,
  Obergrenzen/Signatur/SHA unverÃ¤ndert; `checkfail` â†’ Zeile + Knopf â€žErneut prÃ¼fenâ€œ (`#update-recheck`), kein Fenster; â€žAuch der neue Versuch â€¦â€œ nach
  erneutem Fehler; `G.MIN_DESKTOP` 0.6.1. Tests updater 180/180 (+21). Patchnote (Fehlerbehebungen, redakteur), Kurztext 3 â€žUpdates werden jetzt
  zuverlÃ¤ssig gefundenâ€œ. code-pruefer: kein Muss, Sollte (â€žsucht â€¦â€œ bleibt nach â€žAusâ€œ stehen) behoben; speicher-waechter: Format 22/1 unverÃ¤ndert.
- Echt geprÃ¼ft: `Ausgaben/a-probe/0.6.1-netz/netz-echt.js` (Electron gegen GitHub: neu 10/10 ohne Kompression, alt 0/4 mit gzip) und `e2e-github.js`
  (Probebau als 0.6.0, Testbau ohne updateTest, Spielstand `Ausgaben/spieltest-nutzer-0.6-ebene40.mbsave` importiert â†’ Update von GitHub â†’ Neustart â†’
  0.6.1 aus Profil, alle 20 Teile gleich; Suche 404 â†’ Zeile + Knopf, kein Fenster; %APPDATA%\MIMO unberÃ¼hrt) â€“ 11/11. Bild `scratchpad`, nicht abgelegt.
- FÃ¼r 0.7 vorgemerkt (Fahrplan): Chancen-Test in `tests/shop.test.html` mit festem Seed (Abweichung bleibt 0,5 Prozentpunkte).

## Hotfix 0.6.1 Nacharbeit FuÃŸvolk Bereich 1 (24.12.2026 nachmittags, patch/0.6.1 Commit 0fff9bc und patch/0.7, wartet auf Spieltest)
- Im ersten Turm-Bereich (Ebenen 1â€“9) kommt FuÃŸvolk erst im letzten Schub: `js/data/tower.js` `fodder.zones.glut.fromPush: 2`, `js/systems/tower.js` planFloor
  verteilt ab `fromPush` (Gesamtzahl gleich, Ã˜ 41 Gegner auf Ebenen 1â€“9). Test tower â€žFuÃŸvolk (0.6.1): Bereich 1 erst im letzten Schubâ€œ. Patchnote Balance angepasst.
  Keine FormatÃ¤nderung, Bosse/Todesangriffe und Ã¼brige Bereiche unverÃ¤ndert. Variante B (Geschosse durch FuÃŸvolk) nur als Idee in der Roadmap.
- Messung 1 (Bot tb15, Seeds 11â€“22, `out-061b`): â€žab dem zweiten Schubâ€œ reichte nicht (Mittel der Klassen ohne / vorher / nachher 16,6 / 9,6 / 10,6).
- Messung 2 (Bot **tb16** = FuÃŸvolk zuletzt angreifen, Seeds 11â€“34, `out-061c`, `runt9.ps1 -Bot tb16.js -Out out-061c`, `node sum-061b.js out-061c`):
  ohne / A â€“ FÃ¼chsin 20,3 / 18,0, Magier 16,5 / 15,6, Nekromant 13,6 / 11,9, Mittel 16,81 / 15,18 (âˆ’1,6 â‰¤ 3 â†’ Regel des Nutzers: A behalten, kein halbes FuÃŸvolk).
  Tod je Ebene in Bereich 1: 2,8 % / 4,4 %. balance-analyst: 95-%-Intervall der Differenz â‰ˆ âˆ’4,3 â€¦ +1,0; ein Teil der Besserung kommt vom neuen Bot. Spieltest: Ebenen 7â€“9.

## 0.7 G1-Nachtrag Minotaurus (24.12.2026 vormittags, patch/0.7 Commit 58dc108, wartet auf Abnahme des Nutzers)
- Entscheidung des Nutzers: Minotaurus bekommt den neuen Look (Vorlage 3 Bestien). Form `minotaur` in `js/entities/enemyForms.js` (in `RIMMED` = matter Rand),
  Farben `G.artStyle.enemyForms.minotaur`, `visual.form: 'minotaur'` in `enemies.js`. Werte, Angriffe (Ansturm), Radius 20 unverÃ¤ndert (Test polish prÃ¼ft es).
- Aussehen: zottiger dunkler RÃ¼cken, helle HÃ¶rner Ã¼ber den Schultern, hellere Muskelarme, Doppelaxt vorn bis 2,34 r (passt in die BackflÃ¤che 2,6 r), warmer Stahl
  (gegen das KÃ¼hlgrau des Todesritters), Rand `#a08e7a` fÃ¼r das Schattenreich. Kein heller Kragen, keine Klauen (gehÃ¶ren BestienzÃ¤hmer/Bestienform).
- Bilder `Ausgaben/0.7-gegner-neu/minotaurus/` (`minotaurus-vergleich.png`, `-eis.png`, `-schatten.png`). art-director: kein Muss, Sollte 1â€“3 umgesetzt;
  code-pruefer: kein Muss/Sollte. Damit sind alle 25 normalen Gegner der vier Hauptwelten neu.

## 0.7 G1 Normale Gegner â€“ Verzauberter Wald, Vulkan, Eisreich, Schattenreich (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/enemyForms.js` (neu): je Gegner Ebenen `body` (vorgebacken), `under`/`over`/`motion` (live, ohne Allokation); Auswahl Ã¼ber `visual.form` in `enemies.js`
  (`enemyVisuals.drawShape`, `prewarm`). Beine, FlÃ¼gel, SchwÃ¤nze: `moving(hz, form)` backt 12 Stufen mit; `rimmed` = feiner matter Rand fÃ¼r dunkle Gegner, ebenfalls gebacken (live war messbar langsamer). Farben `G.artStyle.enemyForms`. `visual.shape` bleibt fÃ¼r Diener, Bosse und Detailstufe.
- Neu: Schleim, Kleiner Schleim, Goblin, GoblinbogenschÃ¼tze, Pestratte, Giftspinne, Schattenwolf, Blutfledermaus, Harpyie, Ork-SchlÃ¤ger, Zombie, Todesritter.
  Vulkan: Feuerwichtel, FeuerdÃ¤mon, HÃ¶llenhund, Dunkler Magier, Skelettkrieger.
  Eisreich: SkelettschÃ¼tze, Frosthexe, Eisgolem.
  Schattenreich: Nekromant, Vampir, Schattenassassine, Leerenpriester.
  Minotaurus: inzwischen nachgezogen (Abschnitt â€žG1-Nachtrag Minotaurusâ€œ oben). Schattendiener und GezÃ¤hmte behalten die alte Gestalt (spÃ¤tere Etappe). Sturmgipfel-Gegner haben schon eigene Formen.
- Bilder `Ausgaben/0.7-gegner-neu/wald/` und `welten/`. Test `polish` â€žNormale Gegner 0.7 G1â€œ. Der Todesritter im Turm (`deathKnightTower`) nutzt dieselbe Form; bei Gegner-Etappen auch `tower` testen (Werte-Schnappschuss samt `visual`). Offen: Minotaurus (Entscheidung), Schattendiener in neuer Gestalt, danach G2.

## 0.7 F8 Begleiter â€“ neu gezeichnet (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/companionLook.js` (neu, `G.companionLook.draw(ctx, id, r, t)`), Farben `G.artStyle.companions`; `visual.look` in `js/data/companions.js`. Eine Zeichnung fÃ¼r Spiel
  (`allyAI.render`) und Begleiter-MenÃ¼. Fuchs goldgelb, Drache grÃ¼n, Katze mit violetter Kontur. Werte, IDs, TrefferflÃ¤che (Radius 11) unverÃ¤ndert.
- Begleiter stehen auf `drawKit.allyRing`; ihre FeuerbÃ¤lle sind gold-weiÃŸ (`allyFireball`, `combat.allyElement`). Bilder `Ausgaben/0.7-figuren/begleiter/`. Test `polish` â€žBegleiter 0.7 F8â€œ.

## 0.7 F7 GeistfÃ¼chsin â€“ angeglichen (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- Draufsicht weiter in `classVisuals.js` (Schweife unverÃ¤ndert): spitzer Karminkragen, runder Haarkopf mit langem Haar. MIMO tÃ¼rkis-weiÃŸ statt Rosa/Regenbogen
  (`G.artStyle.foxspirit`: glow, mimo, Farben der Titelfigur; `G.artStyle.fox` bleibt fÃ¼r die Draufsicht).
- **Titelfigur von vorn** `js/entities/foxLook.js` (neu), SchweiffÃ¤cher Ã¼ber `classVisuals.foxTailFan` (gleiche Zeichnung wie im Spiel). Damit stehen alle sechs Klassen von vorn.
- **Eisring** verlangsamter Gegner (`enemyVisuals.drawSlowRing`) durchgehend mit sechs Zacken; gestrichelt ist nur noch `drawKit.allyRing`. Bilder `Ausgaben/0.7-figuren/geistfuechsin/`.

## 0.7 F6 BestienzÃ¤hmer â€“ komplett im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/beastmasterLook.js` (neu, `drawTop`/`drawFront`), Farben/MaÃŸe `G.artStyle.beastmaster`. Peitsche und Speer reichen nur im Hieb bis zur echten Reichweite.
- **Bestienform** hat eine eigene Gestalt: `beastForm.params.transformForm = 'wildBeast'` â†’ `opts.form` â†’ `drawBeast` (nur Aussehen, Werte und `transformScale` gleich).
- Effekte: `fx: 'thorn'` (Dornenpeitsche), `fx: 'soundWave'` (Kriegshorn); Fass!, Wildheit, Bund der Wildnis blattgrÃ¼n. Bestie und Rudel auf `drawKit.allyRing`.
- **Minotaurus nicht geÃ¤ndert** â€“ Vergleichsbild `Ausgaben/0.7-figuren/bestienzaehmer/beastmaster-minotaurus.png`, der Nutzer entscheidet.
- Der alte KÃ¶rper-Cache in `equipmentLook.js` (`cached`, `drawStatic`, alte KÃ¶rper-/Kopf-/Waffenzeichnungen) wird von keiner Klasse mehr benutzt; AufrÃ¤umen als eigener Schritt offen.

## 0.7 F5 Nekromant â€“ komplett im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/necromancerLook.js` (neu), Farben/MaÃŸe `G.artStyle.necromancer`: Knochenkrone auf Kapuze, KragenflÃ¼gel, Rauchmantel, violetter AuÃŸenrand mit hellem
  Saum (zwei DurchgÃ¤nge, `rimmed`), Sichel/Knochenstab/SchÃ¤del, Seelenflamme. SchÃ¤del als Schmuck nur auf der Titelfigur (oben wie Diener).
- Effekte: `projectile.renderShadowForm` (Schattenklinge = Sichel, Seelenspeer = Spitze), `fx: 'scythe'` (Schattensense), `fx: 'forceWave'` (Herrscherhand), Fluchfeld mit Rauten.
- **VerbÃ¼ndeten-Ring** `G.drawKit.allyRing` (gestrichelt, `G.artStyle.allyRing`), jetzt unter allen Schattendienern, Rittern, Koloss, Klon (`summons.renderGround`).
- Bilder `Ausgaben/0.7-figuren/nekromant/`. Test `polish` â€žNekromant 0.7 F5â€œ. Offen (Kann): Schattenritter deutlicher als Ritter zeichnen (mit den Gegnerformen in G1).

## 0.7 F4 WaldlÃ¤ufer â€“ komplett im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/rangerLook.js` (neu, `drawTop`/`drawFront`), Farben/MaÃŸe `G.artStyle.ranger`. Gemeinsame Helfer der Klassenfiguren: `G.drawKit.fig`
  (Rang, Kantenfarbe, Kontur, Arm, Stein, Gesicht) â€“ fÃ¼r F5/F6 benutzen, nicht neu schreiben. Der Krieger hat noch eigene Kopien davon.
- `equipmentLook`: `classLook(def)` wÃ¤hlt die Zeichnung je Klasse, `topOpts` (time, walk, swingOffset, interval, elCol), `hasOwnLook`. MIMO-Leuchten in
  Klassenfarbe Ã¼ber `G.artStyle.<klasse>.glow`, Ring-Auren an den HÃ¤nden Ã¼ber `.hands`. `player.refreshLook`: Klassen mit eigener Zeichnung haben auch ohne
  AusrÃ¼stung einen Look (Umhang schwingt).
- Effekte: Pfeile mit dunkler Kontur (`ARROW_KINDS` edge/trail), Gift dunkler gelbgrÃ¼n, Explosion und FeuerbÃ¶gen gold-weiÃŸ (`goldFire`), Pfeilhagel ohne Zufall je Bild.
- Bilder `Ausgaben/0.7-figuren/waldlaeufer/ranger-*.png`. Leistung Median 1,2â€“1,3 â†’ 1,2 ms, 95 % 1,7 gleich. Test `polish` â€žWaldlÃ¤ufer 0.7 F4â€œ.

## 0.7 F3 Krieger â€“ Figur im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/warriorLook.js` (neu, `G.warriorLook.drawTop`), Farben `G.artStyle.warrior`, Abzweig in `equipmentLook.draw` (auch Detail = Titel/Inventar,
  Ã¼ber neue innere Funktion `drawTopView`), `classVisuals.drawWarrior` â†’ warriorLook. Script-Tag in index.html + 12 Testseiten. Test `polish` â€žKrieger 0.7 F3â€œ.
- Bilder `Ausgaben/0.7-figuren/krieger/` (Entwurf `krieger-*.png`, Spiel `krieger-spiel-blatt.png`, `krieger-szene-80.png`, `krieger-titel.png`,
  `krieger-inventar.png`; Skript `Ausgaben/0.7-werkzeug/szene-krieger.ps1`). Leistung: Median 1,10 â†’ 1,20 ms, 95 % 1,6 gleich.
- **FÃ¤higkeiten (zweiter Commit):** Schwerthieb `heavySlash`, Doppelschlag `crossSlash` (X), Schildwall Plattenring, Berserkerwut dÃ¼nn weiÃŸ
  (`params.fx`/`params.ring`, `abilities._renderWarriorSlash/_renderShieldRing`, Bild `krieger-faehig-blatt.png`).
- Kriegsbanner Stahl/WeiÃŸ statt Gold, Stoff Umhang-Blau statt Rot (Farbe `#c9d6e6`).
- Titel-Vorderansicht `G.warriorLook.drawFront` (Entwurf `entwurf/0.7-krieger/front.js`, Bild `krieger-front.png`, im Spiel `krieger-titel.png`).
- **F3 ist komplett**, wartet auf Abnahme.

## Hotfix 0.6.1 gebaut â€“ 24.12.2026 nachts (patch/0.6.1 Commit 6ff3469, Ã¼bernommen nach patch/0.7)
- **Hotfix-Ordner** `C:\Users\malte\Desktop\MIMO-Hotfix-0.6.1` (weiterarbeiten dort oder neu holen mit `publish.ps1 -FetchMain <Ordner> -Branch patch/0.6.1`).
  â€ž(in Arbeit)â€œ, G.VERSION/desktop/package.json noch 0.6 â€“ erst bei â€žPatch hochladenâ€œ (Ablauf CLAUDE.md â€žDesktop-Hotfixâ€œ Schritt 4â€“5).
- **Inhalt:** Todesangriff je Turm-Boss (`G.bossData.towerHits.kills`, nur als Einzelzug, Sperren `bossKit._lethalOk`, einmal je Angriff `lethalUsed`,
  Zeichen `bossKit.renderTop/_renderDeath`, Farben `G.artStyle.warn.death`, Klang `deathKnell`); Mindestanteil `towerHits.floor` Ã¼ber
  `player.takeDamage(â€¦, floor)` (nicht fÃ¼r BodenflÃ¤chen, Geschosse, Skip-Liste, Wiederholungen); Ergebnisfenster nennt den Angriff (`deathCause`,
  `G.bossData.moveNames`); FuÃŸvolk `G.towerData.fodder` â†’ `planFloor` â†’ `waves._spawnFodder` (keine Belohnung, kein Kill-Effekt, kein Lebensraub);
  Rast-Knopf `#tower-rest-next` (`syncRestButton`), M in der Rast â†’ Rast-Fenster; Effektname/goldener Kasten goldener Turm-Unikate.
- **PrÃ¼fung:** Hotfix 986/986 (alle Seiten), nach Nacharbeit 280/280; Bot-Messung `Ausgaben/messung/bot-0.6/out-061` (runt8.ps1, tb15.js); Bericht
  `Ausgaben/nachtbericht-2026-12-24.md`; Spieltest-Anleitung `Ausgaben/spieltest-0.6.1-anleitung.md`.
- **Offen:** Bilder der Todeszeichen im Kampf (`Ausgaben/0.7-werkzeug/szene-061.ps1`), art-director dazu; Entscheidung FuÃŸvolk-StÃ¤rke (Bericht â€žWartet auf dichâ€œ).
- **NÃ¤chster Schritt:** F3 Krieger (Nachtauftrag Â§2). Testhilfen, die eine Ebene leeren, mÃ¼ssen auch `waves.fodderQ`/`fodderPushes` leeren.


## 0.7 F2b Nachbesserung eingebaut â€“ 23.12.2026 spÃ¤tnachts (Commit auf patch/0.7)
- **F2 abgenommen** (Nutzer 23.12.2026). Nachbesserung: Schadenszahlen zusammengefasst (`damageNumbers.spawnHit`, 0,35 s, Krit getrennt), hÃ¶chstens 14
  gleichzeitig (+6 Krit), nahe der Figur 150 px auf 22 % (Werte `config.combat.damageNumber*`); MIMO-Beute mit vorgebackenem tÃ¼rkisem Leuchten
  (`dropLook.mimoGlow`, `itemVisuals.prewarm`), hellem Namen; SÃ¤ulen Episch/LegendÃ¤r mit dunklen SeitennÃ¤hten; Namen stapeln (`pickups._nameY`);
  EinschlÃ¤ge `drawKit.impact` (`flame` fÃ¼r Magier-Feuer inkl. FeuerflÃ¤chen-Ticks/Feuer-Talente, `spark` fÃ¼r Zaubergeschoss).
- **BeschlÃ¼sse:** â€žGold nur LegendÃ¤râ€œ gilt fÃ¼r GegenstÃ¤nde, nicht fÃ¼r Zauber (Magier-Feuer bleibt gold-weiÃŸ). Regler â€žDeckkraft eigener Effekteâ€œ wird nicht gebaut.
- **PrÃ¼fung:** Tests 513/514 (nur `worlds` 12,43 ms, bekannt), polish/patchnotes nach letzter WertÃ¤nderung 48/48; Leistung vorher/nachher gleich (Median 1,2â€“1,3 ms);
  code-pruefer ohne Muss; art-director: Zahlenbrei in der Mitte â†’ Werte verschÃ¤rft und neu gerendert. Bilder `Ausgaben/0.7-effekte/f2b/`.
  Kann (offen): Zahl eines im Pool wiederverwendeten Gegners kÃ¶nnte binnen 0,35 s mit der alten verschmelzen (nur Optik); MIMO-Namen evtl. vorbacken.
- **NÃ¤chster Schritt:** Desktop-Hotfix **0.6.1** (Auftrag des Nutzers folgt; Ablauf CLAUDE.md â€žDesktop-Hotfixâ€œ, Probe-Branch `patch/0.6.1` existiert).
  Schon bekannt: in 0.6 liegen eigene Zauber Ã¼ber den Gegnerwarnungen â€“ Warnzeichen des Todesangriffs und rote Boss-Zonen mÃ¼ssen dort Ã¼ber Zaubern,
  Schadenszahlen und Partikeln sichtbar sein. **F3 Krieger erst**, wenn 0.6.1 gebaut ist und auf den Test des Nutzers wartet.

Zu Beginn jeder Sitzung nur diese Datei lesen. AusfÃ¼hrliches: `docs/technik.md` (technische Konventionen je System),
`docs/roadmap.md` (Fahrplan), `docs/patch-0.5.1-plan.md` (Plan 0.5.1, erledigt), `docs/ideen-0.5.md`, `docs/klassen/` (EntwÃ¼rfe 6â€“8),
`docs/art-direction.md`.

## 0.7 F2 Magier-Effekte und Drops eingebaut â€“ 23.12.2026 spÃ¤tnachts (Commit auf patch/0.7)
- Nutzer: F1 abgenommen. F2 mit Magier-Kleinigkeiten (Aufleuchten, Arm-Flecken, Kugelkontur, Hut-/Helmrand, Eisglitzern), Feuer gold-weiÃŸ,
  Warnungen Ã¼ber eigenen Effekten, Beute neu. **Neuer Beschluss:** MIMO-GegenstÃ¤nde tÃ¼rkis-weiÃŸ (F2 nur Bodenbeute, Rest in M2) â€“ art-direction 11.4,
  Plan Entscheidung 3. Regler â€žDeckkraft eigener Effekteâ€œ NICHT bauen (Nutzer entscheidet nach den Bildern). Einzelheiten Plan â€žF2 eingebautâ€œ, technik.md 9.
- Bilder `Ausgaben/0.7-effekte/f2/` (Werkzeug `Ausgaben/0.7-werkzeug/szene-f2.ps1 -Modus zauber|kampf|drops [-Game vorher-ordner]`).
- Team: art-director â€žvorlegen jaâ€œ (M1 Vorschau-Ring heller â†’ umgesetzt; M2 Namen dicht liegender Beute Ã¼berlappen â€“ schon vorher, offen);
  code-pruefer Muss (Druckwelle hing an der Spielerklasse, traf Gegner-Explosionen) â†’ behoben Ã¼ber `spawnEffect(â€¦, own)`, Kann 2/3/5/6/7 umgesetzt;
  offen Kann 8 (SÃ¤ulen vorbacken beim Start), 9 (`renderEffects` nur noch fÃ¼r Testseiten). redakteur: 5 EintrÃ¤ge â€žVerbesserungenâ€œ.
- Leistung im Wechsel: leistung.ps1 Median 1,60 ms vorher und nachher; worlds vorher 13,23/13,58/12,88, nachher 13,32/13,63/bestanden.
  worlds â€žohne Effekteâ€œ schon 11,5â€“12,6 ms â†’ Grundzeichnung der Messszene ist die Ursache-Spur (vor dem 0.7-Release klÃ¤ren).
- Offene Kann-Punkte art-director: Schadenszahlen im Pulk, Feuerball-Ringe dÃ¼nner/mehr Flammenform, SÃ¤ulen Episch/LegendÃ¤r auf Eis blass,
  Zaubergeschoss-Einschlag Ã¤hnelt MIMO-Doppelring; Frage an den Nutzer: gilt â€žGold nur LegendÃ¤râ€œ auch fÃ¼r Effekte (Magier-Feuer ist gold)?
- **NÃ¤chster Schritt:** OK des Nutzers zu F2 abwarten, dann F3 Krieger (Vorlage `Ausgaben/waffen-idee/seltenheiten/` fÃ¼r das Schwert).

## 0.7 F1 Magier Runde 2 eingebaut â€“ 23.12.2026 spÃ¤tnachts (Commit auf patch/0.7)
- Nutzer: Empfehlungen des art-directors umsetzen (FlÃ¼gel, ein dÃ¼nner Ring, Helm-Goldring weg), MIMO tÃ¼rkis/weiÃŸ statt Gold, Bewegungsregeln
  aus figuren-optik-0.7.md fÃ¼r alle Klassen, Magier-Angriff. Einzelheiten Plan â€žF1 Runde 2â€œ, technik.md 7.
- Tests: 14 Seiten 478/479 â€“ nur worlds-Leistung (Grenze 12 ms) knapp gerissen, im Wechsel vorher 13,08/12,95/13,45 gegen nachher
  13,27/bestanden/12,55 ms â†’ Rechnerlast, nicht F1. polish neu 34/34 (Test â€žRunde 2â€œ: Gold nur LegendÃ¤r, Kugel hell, Funken tÃ¼rkis, Stab â‰¤ 2,3 r); tester siehe Bericht. Patchnotes
  (redakteur) ergÃ¤nzt. code-pruefer: kein Muss, Angriffszeitpunkt bestÃ¤tigt. art-director: vorlegen; Sollte offen beim Nutzer: Kapuze
  Episch / Helm LegendÃ¤r in der Draufsicht dunkel (hellerer Rand?).
- Fahrplan: 0.8 = Waffen-Update (HÃ¤mmer), Paladin + Dungeon â†’ 0.9, KlingentÃ¤nzerin + Demo â†’ 0.10 (Vorschlag, wartet auf Nutzer).
- âœ” Abgenommen (Nutzer 23.12.2026).

## 0.7 F1 Magier eingebaut â€“ 23.12.2026 spÃ¤tnachts (Commit auf patch/0.7)
- Nutzer: Entwurf 2 abgenommen, Einbau mit WÃ¼nschen (LegendÃ¤r-Goldsaum ganz, MIMO-Rand um die ganze Titelfigur, keine Striche neben den
  HÃ¤nden, Umhang weniger dreieckig). Messweise entschieden: vorher/nachher im Wechsel, Unterschied zÃ¤hlt, Grenze 12 ms bleibt.
- Neu `js/entities/mageLook.js` (Draufsicht + Titelfigur, vorgebacken in 3 LRU-Speichern), Farben `G.artStyle.mage`; `equipmentLook.draw`
  â†’ `drawMage`, `classVisuals.drawMage` â†’ mageLook, Spieler-Magier immer `{ bare: true }`, Inventar `preview: true`; alte Magier-Zeichnung
  und tote Zweige entfernt; MIMO beim Magier TÃ¼rkis (`mimoTint`). Einzelheiten `docs/technik.md` Abschnitt 7, Plan F1.
- Tests: 14 Seiten 478/478 (polish mit neuer PrÃ¼fung â€žMagier 0.7 F1â€œ, zwei alte PrÃ¼fungen ans neue Verhalten angepasst). Patchnotes
  (Neu, 2 Punkte) wortgleich. code-pruefer: Muss (Deckkraft) + Sollte (Allokationen, Vorschau-Speicher) behoben. art-director: vorlegen.
- Leistung: echtes Spiel Median +0,07 ms, worlds +0,14 ms â€“ innerhalb der Streuung (Werte im Plan).
- **Offen beim Nutzer:** MIMO-FlÃ¼gel, gestrichelter MIMO-Bodenring, Goldring LegendÃ¤r-Helm beim Magier (art-director: abschwÃ¤chen /
  abschwÃ¤chen / entfernen), MIMO-Hutband/Stabfassung gold oder tÃ¼rkis. Danach F2 bzw. die nÃ¤chste Klasse laut Plan.

## 0.7 F1 Magier Runde 2 â€“ 23.12.2026 nachts (Commit auf patch/0.7)
- Nutzer: Plan und E0 angenommen; Magier â€žauf dem richtigen Wegâ€œ, zweite Entwurfsrunde, **noch nicht einbauen**. Entscheidung 9 (Pilz-HÃ¤ndler
  Glimmhut) und 11 (Abzeichen mit den MenÃ¼s, Glimmhut = Maskottchen fÃ¼r Tipps/Patchnotes/leere MenÃ¼s, nie im Kampf) im Plan.
- Runde 2 in `entwurf/0.7-magier/magier2.js` (Runde 1 bleibt in `magier.js`): weicher Kegel mit Knick, FÃ¤cher-Umhang mit 6 ungleichen Zacken
  (â‰¤ 2,03 r), schmalere Krempe/Ringe, MIMO mit Runen, Kristallkontur, krÃ¤ftigerem Rand (weiÃŸlicher Kern); Titelfigur mit Kragen, Falten,
  Zackensaum, Unter-/Obergewand, Fassung, Krempenschatten, VerlÃ¤ufen. Bilder: 5 BlÃ¤tter + `magier-runden.png` (Vorlage Â· E1 Â· E2, nur
  Ausgaben/) + `magier-szene-80.png` (`Ausgaben/0.7-werkzeug/szene-80.ps1`). art-director: Muss (Szene, MIMO auf Eis) umgesetzt.
- **Leistung worlds:** schwankt um die Grenze 12 ms, v0.6 aus dem Hotfix-Ordner genauso (gleiche Spieldateien) â†’ Rechner, nicht 0.7.
  Werte im Plan (E0). Vor dem F1-Einbau entscheidet der Nutzer, wie gemessen wird.
- **NÃ¤chster Schritt:** Nutzer nimmt Runde 2 ab oder nennt Ã„nderungen; Entscheidung zur Leistungsgrenze; dann F1-Einbau.

## 0.7 Plan-Korrektur, E0, F1-Entwurf â€“ 23.12.2026 spÃ¤tabends (Commit auf patch/0.7)
- Nutzer: Etappe 0 angenommen, `patch/0.6.1` bleibt, Titel â€žNeuer Lookâ€œ bleibt. Steckbriefe â†’ `docs/welt-bosse-ideen.md` (gehen vor);
  Plan-Welten als WO1/WO2 (nur Optik Vulkan, MIMO) + WB0â€“WB7 (Aeryx, Waldgeist, Frostriese, Drache am Boden, KnochenkÃ¶nig, KristallwÃ¤chter,
  MIMO-WÃ¤chter nur Portal-Regel); boss-designer-Abgleich eingearbeitet (Leben bleibt zunÃ¤chst, NeufÃ¤rbung, Plattenzahl vor dem Bau â€¦).
  Entscheidungen 1â€“7 und 12 in `docs/art-direction.md`; offen 8â€“11, 13 (Nutzer will in der Etappe gefragt werden).
- **E0:** Skill `.claude/skills/mimo-design/SKILL.md` (lokal); `Ausgaben/0.7-werkzeug/` (`leistung.ps1` â†’ `leistung.txt`, `magier-entwurf.js`,
  `LIESMICH.md`); `shot.ps1` Befehl `open`. Vorher-Wert: Median 1,6 ms / 95 % 2,4 ms (Core Ultra 5 225F, MIMO-Welt, 80 Gegner + 36 Warnkreise).
- **F1 nur Entwurf:** `entwurf/0.7-magier/` (`magier.js`, `blatt.js`), Bilder `Ausgaben/0.7-figuren/magier-entwurf/magier-*.png` (5 BlÃ¤tter).
  art-director: gut, nah an der Vorlage; Muss umgesetzt (ohne = Petrol statt Gold, LegendÃ¤r goldene Zacken, Umhang-Innenkante gegen Waldboden;
  GrÃ¶ÃŸe nachgerechnet: Stabspitze 2,29 Ã— r). code-pruefer: kein Muss, Sollte umgesetzt; Hinweise fÃ¼r den Einbau: Leuchtrand vorbacken,
  Cache wie `equipmentLook.cached`, Zustand nur in update, Zeichnung in classVisuals/equipmentLook (kein `G.mageDraft` Ã¼bernehmen).
- Tests: patchnotes, release, save, slots, title grÃ¼n; **worlds 41/42** â€“ LeistungsprÃ¼fung Aeryx + 79 Gegner 13,2/13,9 ms (> 12), auch allein
  wiederholt. Spielcode seit 0.6 unverÃ¤ndert (DryRun: nur docs) â†’ vermutlich Rechnerlast; beim nÃ¤chsten Mal ohne andere Sitzungen wiederholen.
- `docs/patch-0.6-plan.md` (Befund Berater) und `docs/welten-optik-0.7.md` (Vorlagen Weltobjekte) wurden von einer anderen Sitzung ergÃ¤nzt, mit hochgeladen.
- **NÃ¤chster Schritt:** Nutzer nimmt den Magier-Entwurf ab (oder nennt Ã„nderungen); erst dann F1 ins Spiel einbauen (+ Leistung â€žnachherâ€œ).

## 0.7 Etappe 0 â€“ 23.12.2026 abends (Commit â€ž0.7 Etappe 0: â€¦â€œ auf patch/0.7)
- 0.7 angelegt: `## 0.7 (in Arbeit) â€“ Neuer Look` (CHANGELOG + patchnotes, Titel vorlÃ¤ufig), `$devBranch = 'patch/0.7'`, `$devBase = 'patch/0.6'`.
  `patch/0.7` online von `patch/0.6` (02b38a2) abgezweigt, main unverÃ¤ndert (1a6318f), kein Tag, kein Release.
- **Desktop-Hotfix-Weg** in `publish.ps1` (Doku: CLAUDE.md â€žAblauf Desktop-Hotfixâ€œ, technik.md 10 â€žDesktop-Hotfixâ€œ): `-FetchMain` lÃ¤dt
  Desktop-Tags und Patch-Branches; `-DesktopRelease`/`-Promote` mit `-Source <Hotfix-Ordner>` bauen nur von dort; neue Branches je Linie
  (Hotfix â† neuestes freigegebenes vX.Y[.Z]); `Get-HotfixProblems` (keine hÃ¶here Version, Format = Basis, Abstammung, Promote: Ordner = Tag);
  kein Release unter einem hÃ¶heren freigegebenen (nach 0.7-Freigabe keine 0.6.Z mehr). Formatregel R1â€“R3 (speicher-waechter).
- **Probe-Branch `patch/0.6.1`** online (e4c76ef, von v0.6, nur â€ž## 0.6.1 (in Arbeit) â€“ Fehlerbehebungenâ€œ in CHANGELOG/patchnotes, kein Fix).
  Hotfix-Ordner der Probe: `C:\Users\malte\AppData\Local\Temp\claude\s\675701292556\scratchpad\hotfix-0.6` (Scratchpad, kann verschwinden â†’
  neu holen mit `publish.ps1 -FetchMain <Ordner> -Branch patch/0.6.1`). Dort Tests 260/260, `-DesktopRelease -Tag v0.6.1 -Source â€¦ -DryRun`
  (nur â€žin Arbeitâ€œ-Punkte offen), Probebau `-DryRun -LocalBuild` vollstÃ¤ndig ok (MIMO.exe = electron.exe, Format 22/1, 165 Spieldateien);
  signierte Probedateien gelÃ¶scht. Ablehnungen geprÃ¼ft: Hotfix aus Projekt/ohne -Source, Format 23, `## 0.7` in der Quelle, Arbeitsbranch-Commits,
  -Source beim Arbeitsbranch, Browser-Branch als Desktop-Release, Laufwerks-Wurzel, Ordner im Projekt.
- code-pruefer: kein Muss; alle 4 Sollte umgesetzt. Offen (Kann): Junctions/Symlinks werden in `Resolve-OutsideFolder` nicht aufgelÃ¶st.
- Plan `docs/patch-0.7-plan.md` (E0, F1â€“F8, G1â€“G2, W0â€“W7, M1â€“M4, U1, A; 13 offene Entscheidungen), Roadmap: 0.7 ohne Steam,
  â€žSpÃ¤ter, noch offenâ€œ (Prestige P3/V2/P6), eigener Abschnitt â€žSteam â€“ frÃ¼hestens 2027â€œ.
- **NÃ¤chster Schritt:** Nutzer entscheidet die offenen Punkte im Plan (vor allem 1â€“6 vor F1), dann E0 (Skill mimo-design, Mess-/Bildvorlage),
  dann F1 Magier (erst Entwurf als Bild). Ob `patch/0.6.1` als Probe-Branch bleiben soll, fragt der Bericht.

## 0.6 verÃ¶ffentlicht â€“ 23.12.2026
- Nutzer-Test der Vorabversion bestanden, `-Promote` ausgefÃ¼hrt: v0.6 ist das neueste Release (kein Vorab, kein Entwurf). Der Download-Knopf auf mimofantasy.de/download.html (`releases/latest/download/MIMO-windows.zip`) leitet auf `v0.6/MIMO-windows.zip` weiter, SHA-256 46269ee5â€¦f7567 stimmt.
- main unverÃ¤ndert (1a6318f), Browser bleibt 0.5.1 (`web-v0.5.1`). Roadmap-Status aktualisiert.
- **NÃ¤chster Schritt (erst auf Anweisung):** 0.7 beginnen: zuerst `## 0.7 (in Arbeit)` in CHANGELOG.md und patchnotes.js, dann `$devBranch = 'patch/0.7'` in publish.ps1. Offene Punkte nach 0.6: Texte ohne G.t (craftingMenu.js:135, prestigeMenu.js:72, crafting.js:109/148), Endspiel/Prestige Teil 2, Balance nach weiteren Spieltests.

## 0.6 Vorabversion â€“ 23.12.2026 (Commit 0412d93)
- Vorabversion v0.6: https://github.com/maltebudach99-prog/mimo/releases/tag/v0.6 (4 AnhÃ¤nge, prerelease). main unverÃ¤ndert (1a6318f), Browser unverÃ¤ndert.
- **NÃ¤chster Schritt:** Nutzer lÃ¤dt ZIP, entpackt (Smart App Control an), spielt kurz. Erst nach seinem OK: `publish.ps1 -DesktopRelease -Tag v0.6 -Promote`, danach Roadmap-Status 0.6 aktualisieren und `## 0.7 (in Arbeit)` + `$devBranch` anlegen.

## 0.6 Release-Vorbereitung â€“ 23.12.2026 (Commit â€ž0.6: Release-Vorbereitung â€“ Patchnotes berichtigtâ€œ)
- Spieltest des Nutzers bestanden. Bosse und Balancing bleiben fÃ¼r 0.6 unverÃ¤ndert, weiter Funktionsstopp.
- Alle 26 Testseiten + updater.node.js: 986/986 grÃ¼n (tester). Alte StÃ¤nde 0.0â€“0.5.1 â†’ Format 22 verlustfrei (speicher-waechter, release/save/slots).
- Patchnotes (redakteur + Hauptagent): Bereichsnamen an das Spiel angepasst (Frosthalle, Sporenkeller, Sonnenempore), veralteter Eintrag
  â€žfÃ¼r die kommenden Bosse vorbereitetâ€œ und nicht sichtbare Namen â€žWasserkuppelâ€œ/â€žLichttempelâ€œ ersetzt, Frosthalle â€žEisbergeâ€œ. Wortgleich, patchnotes 11/11.
- code-pruefer: nichts blockierend; offen (nach Release): fest verdrahtete Texte craftingMenu.js:135, prestigeMenu.js:72, crafting.js:109/148 â†’ G.t.
- ~~Herkunft der KlassenportrÃ¤ts~~ erledigt (Nutzer 23.12.2026): Alle PortrÃ¤ts in `assets/portraets/` sind per Code gezeichnet, Quelle `Ausgaben/klassen-portraets-neu.html` (GeistfÃ¼chsin: `entwurf/portraet-geistfuechsin.js`). Keine KI-Bilder.
- Release 0.6 vorbereitet: G.VERSION 0.6, desktop/package.json 0.6.0, CHANGELOG/patchnotes Datum 23.12.2026, Kurztexte fÃ¼r die Titelkarte. Alle Tests 986/986. Wartet auf â€žJaâ€œ.
- **NÃ¤chster Schritt:** auf â€žPatch hochladenâ€œ warten â†’ Ablauf Desktop-Release (CLAUDE.md): Version 0.6/0.6.0 + Datum, Tests, Zusammenfassung, â€žJaâ€œ.

## 0.6 Funktionsstopp-Fixes â€“ 23.12.2026 (Commit â€ž0.6: HÃ¤nger fester Gegner behoben, Sofort-Tod-Anzeige, Crafting-Speicherwarnungâ€œ)
- **Funktionsstopp** (Nutzer 23.12.): nur noch Fehler beheben. Stufe III, Bosse, Trank und Kurve bleiben bis nach dem Spieltest unverÃ¤ndert.
- Feste Gegner (fixed/turret) ohne Schusslinie von erreichbarem Boden â†’ sofort umsetzen (`Obstacles.hittableFrom`, `reach.hitGap` 48, `enemySystem._guard`, ZÃ¤hler `relocUnhit`), auch bei > 3 Gegnern.
- Tests: obstacles â€žAlle RÃ¤ume: Jeder Platz fÃ¼r feste Gegner â€¦ treffbarâ€œ (40 RÃ¤ume, 0 Taschen), enemies T3c erweitert.
- Ebene 64 nachgestellt (alle 6 Klassen), Bot tb14 (Sichtsuche fÃ¼r jedes Ziel): 0 ZeitÃ¼berschreitungen in 12 LÃ¤ufen. Befund: `Ausgaben/messung/bot-0.6/t8-ergebnis.md`.
- Kein â€žEbene geschafftâ€œ nach Tod/Aufgabe (`waves.idle(lost)` â†’ `idleLost`); Crafting-MenÃ¼ warnt bei misslungenem Speichern (`crafting.unsaved`).
- **NÃ¤chster Schritt:** Spieltest des Nutzers abwarten. Nichts Neues bauen, kein Release ohne â€žPatch hochladenâ€œ.

## 0.6 Punkt 4 â€“ 23.12.2026 (Commit â€ž0.6: Gesamttest nach 2aâ€“2c, ehrliche Liste neuâ€œ)
- Alle 26 Testseiten + updater.node.js grÃ¼n: 985/985 (826 + 159).
- Ehrliche Liste neu: `docs/patch-0.6-plan.md` Abschnitt â€žStand 0.6 â€“ ehrliche Listeâ€œ.
- **NÃ¤chster Schritt:** Spieltest des Nutzers (Etappe F): Turm 1â€“100, Stufen II/III, Aufwerten, Prestige-Fenster; danach ggf. Stufe III Schaden und Sicherheitsnetz feste Gegner (VorschlÃ¤ge). Kein Release ohne â€žPatch hochladenâ€œ.

## 0.6 Teil 2c â€“ 23.12.2026 (Commit â€ž0.6 Teil 2c: Prestige â€“ Vorschau vorher â†’ nachher (P4), halbe TrophÃ¤en bleiben (P1)â€œ)
- P1: `G.prestigeData.trophyKeep` 0,5 â†’ performPrestige setzt trophies = prestige.keptTrophies(n) (abgerundet). Nur fÃ¼r kÃ¼nftige Prestiges, keine FormatÃ¤nderung.
- P4: `prestige.preview(ctx)` (Stufe, Punkte, TrophÃ¤en, GlÃ¼glÃ¼, neue Titel) + `progression.damageMultAt/hpMultAt`, `inventory.prestigeLoss`, `crafting.prestigeLoss`; main.js gibt PrestigeMenu `previewSource`.
  Tabelle â€žVorher â†’ nachherâ€œ im Prestige-Fenster, Abfrage beginnt mit prestige.confirmLoss. Bilder `Ausgaben/turm-t8/prestige-*.png`.
- Roadmap: P3 und V2/P6 als â€žEndspiel/Prestige Teil 2â€œ unter 0.7 (frÃ¼hestens, nach dem Spieltest).
- Tests: crafting (Einheit + MenÃ¼ + Abfrage), tower (Prestige-Spieltest 11 â†’ 5 TrophÃ¤en), release, talents grÃ¼n.

## 0.6 Teil 2b â€“ 23.12.2026 (Commit â€ž0.6 Teil 2b: Endspiel V1 â€“ Turm-AusrÃ¼stung mit GlÃ¼glÃ¼ und Turmsiegeln aufwertenâ€œ)
- Bestehendes Crafting (kein zweites System): `crafting.upgradeCost` gibt fÃ¼r item.tower { glueglue, seals, materials: {} } nach `G.craftingData.upgrade.tower` (10.000Â·1,4^(nâˆ’1) GlÃ¼glÃ¼, 50Â·1,4^(nâˆ’1) Siegel â†’ je Teil â‰ˆ 698.000 / 3.490).
  Siegel Ã¼ber `crafting.seals { have, pay }` (main.js) â†’ `tower.spendSeals`. MenÃ¼: Siegelzeile + Hinweis crafting.towerNote. Keine FormatÃ¤nderung (speicher-waechter ok), Prestige: epische Turm-Teile gehen wie bisher, legendÃ¤re bleiben mit Stufe.
- Tests: crafting (Einheit + MenÃ¼), tower (Kauf bei Quillon â†’ Aufwerten â†’ Laden). Bild `Ausgaben/turm-t8/aufwerten-turmteil.png`. balance-analyst: Siegel-Grundwert 50 behalten.
- Vorschlag (alt, nicht geÃ¤ndert): craftingMenu onChanged verwirft das Ergebnis von saveManager.save â€“ keine Warnung bei vollem Speicher.

## 0.6 Teil 2a â€“ 23.12.2026 (Commit â€ž0.6 Teil 2a: Turm-Schwierigkeitsstufen II und IIIâ€œ)
- Freischaltung: tower.clearFloor(100) setzt unlockedTiers = run.tier + 1 (â‰¤ 3) und newTier (Laufzeit) â†’ Toast tower.tierUnlocked in main.js. Keine FormatÃ¤nderung (tier/unlockedTiers/best je Stufe gab es schon, speicher-waechter ok).
  Prestige behÃ¤lt die Stufe. â€žZurÃ¼cksetzenâ€œ setzt sie wie unlocked/firstClears/Siegel zurÃ¼ck (Platzteil).
- Auswahl: Turm-MenÃ¼ oben links Reiter I/II/III (`_tierTabs`, data-tabs â†’ LB/RB, gesperrt mit Schloss + Hinweis, im Lauf fest). tierSel â†’ startTowerRun(start, tier), tower.tier = zuletzt gewÃ¤hlte.
  Bestebene, Bereiche, Start-Ebene und Boss-Siegel je Stufe. Ergebnis â€žBeste Ebene als X in Stufe IIâ€œ. Daten: difficulties mit get name()/short, ohne selectable.
- Erstsieg einmal je Bereich Ã¼ber alle Stufen (firstClears, war schon so, jetzt getestet). Tests: tower 82/82 (Einheit + Spiel), save/release/slots/i18n/patchnotes grÃ¼n. Bilder `Ausgaben/turm-t8/stufen-*.png`.
- Messung: `Ausgaben/messung/bot-0.6/t2a-ergebnis.md` (tb13, runt6.ps1, out-t2a). II: 6/12 ganz, Rest 46â€“98. III: 0â€“98. Keine Werte geÃ¤ndert (balance-analyst: erst Spieltest, dann ggf. III Schaden 10,9 â†’ â‰ˆ 8).
- Wackler: tower â€žZerfall (Spiel) Ebene 99: 2 gebrochen nach 22 sâ€œ einmal unter Last (5 Bot-Browser parallel), ohne Last grÃ¼n.

## 0.6 Punkt 1 â€“ 23.12.2026 (Commit â€ž0.6: T7-Messung mit Bot tb12 wiederholt, Ergebnis berichtigtâ€œ)
- Bot tb12 (`Ausgaben/messung/bot-0.6/mk-tb12.js` â†’ tb12.js aus tb11; `runt5.ps1 -Copy -Jobs klasse:profil:vorrÃ¤te:lÃ¤ufe:seed`, Daten `out-t7b/`). Ebene 100 steht dort als â€žtotâ€œ = in Wahrheit geschafft (Ergebnisfenster).
- Ergebnis (`t7-ergebnis.md`, Plan Abschnitt T7): Pyrkarun keine Wand (56/57, aber knapp), Merduun bremst Magier/GeistfÃ¼chsin, Isvaldra 45/45 (kein HÃ¤ngen in Phase 3 â€“ alter Bot), C endet meist auf normalen Ebenen. Kurve, Trank, Bosse unverÃ¤ndert (balance-analyst geprÃ¼ft).
- Offen als Vorschlag: Sicherheitsnetz fÃ¼r feste Gegner hinter Deckung greift erst bei â‰¤ 3 Gegnern (`reach.endgameAt`), 7/36 Bot-LÃ¤ufe von Magier/Nekromant hÃ¤ngen auf 54/64/84â€“87.

## 0.6 Punkt 3 â€“ 23.12.2026 (Commit â€ž0.6: Turm-Ergebnis nach Start auf spÃ¤terer Ebene, â€žAuf Messers Schneideâ€œ im echten Kampfâ€œ)
- Ergebnis: towerEnd gibt start mit, _renderResult zeigt â€žBis Ebene {floor+1} gekommenâ€œ + â€žIn diesem Lauf geschafft: n Ebenen (Start auf Ebene s)â€œ (tower.resultFell/resultCleared). Bild `Ausgaben/turm-t8/ergebnis-start31.png`.
- towerEdge: Fenster towerEdgeT (1 s) am Anfang von update() bei < 5 % Leben, PrÃ¼fung in onKilled (Lebensraub des letzten Treffers zÃ¤hlt nicht mehr dagegen), Reset in towerEnd. Echter Kampftest gegen Pyrkarun in tower.test.html (80/80).
- Bekannt: Hinter dem Ergebnisfenster steht nach Sofort-Tod kurz der Banner â€žEbene geschafftâ€œ (Kosmetik, nicht geÃ¤ndert).

## 0.6 Gesamttest â€“ 23.12.2026 (Commit â€ž0.6: Updater-Test rechnet relativ zum Speicherformat, ehrliche Listeâ€œ)
- Alle 26 Testseiten grÃ¼n (974), updater.node.js 159/159 nach Korrektur (Formatzahlen relativ zu SF statt fest 21/22).
- Ehrliche Liste (nicht gebaut: Stufen II/III, Endspiel V1, Prestige-Plan V2/P1/P3/P4/P6; nicht geprÃ¼ft; Wackler): `docs/patch-0.6-plan.md` letzter Abschnitt.
- **NÃ¤chster Schritt:** Entscheidung des Nutzers, was davon noch in 0.6 kommt; Spieltest (Etappe F).

## 0.6 Etappe T7 â€“ 23.12.2026 (Commit â€ž0.6 Etappe T7: Turm-Messung aller Klassen, Herausforderungen und Turm-Ranglisteâ€œ)
- Messung: Bot tb2 (`Ausgaben/messung/bot-0.6/tb2.js`, `runt2.ps1 -Copy -Jobs klasse:profil:vorrÃ¤te:lÃ¤ufe:seed`), Ergebnis `t7-ergebnis.md` und `docs/patch-0.6-plan.md` letzter Abschnitt.
  Kurve bleibt, Siegel bleiben. Bosse unverÃ¤ndert, VorschlÃ¤ge: Pyrkarun mit Profil C als Mensch testen; Isvaldra P3 (FernkÃ¤mpfer bleiben bei â‰ˆ 23 % stecken, Eiswuchs blockt vermutlich SchÃ¼sse) prÃ¼fen.
- Gebaut: Herausforderungen c_tower10/50/100, c_towerBoss25, c_towerClasses (stats.extraMetrics in main.js), geheimer Erfolg s_towerEdge (Boss-Tod mit < 5 % Leben, im onKilled vor der Ebenen-Heilung),
  Titel towerHunter/towerAllround/edgeWalker; Turm-Rangliste im Tagebuch (`_renderTowerBoard`), run.start/best.start (optional, `_readStart`, keine Migration).
- PrÃ¼fer: balance-analyst (Kurve Ã—250 behalten, VorrÃ¤te nach Spieltest prÃ¼fen), speicher-waechter (keine Migration), code-pruefer (towerEdge-Reihenfolge â€“ behoben).
- Tests: tower (Start-Ebene im Bestwert, Herausforderung + Rangliste im Spiel), quests (towerEdge), game, title, i18n, save, release, slots grÃ¼n. Bilder `Ausgaben/turm-t7/`.
- Nicht im Spiel geprÃ¼ft: towerEdge-AuslÃ¶sung (nur Code + Quest-Test).
- **NÃ¤chster Schritt:** alle 26 Testseiten + ehrliche Liste (Plan vs. gebaut).

## 0.6 Etappe T6 Teil 2 â€“ 23.12.2026 (Commit â€ž0.6 Etappe T6 Teil 2: Heiltrank, Kampf-Buffs, Materialien, Abzeichen und Namensrahmenâ€œ)
- Daten `G.towerData.shop`: potion (25, 15 % maxHp, 20 s, Vorrat 3, 3 je Lauf), buffs wrath/stoneskin/haste/focus (90/90/60/120, je 1 Vorrat, je Lauf 1), materials (150 + 25Â·(bâˆ’1), je Bereich mit Erstsieg einmal am Tag),
  badges seal/spire (500), frames violet/pale (800). Namen als Getter (G.t fest). Kommt zu den 25.000 Siegeln AusrÃ¼stung dazu.
- Logik: `TowerSystem` shopOffers (Arten potion/buff/material/badge/frame), usePotion/useBuffs (run.consumables), wearCosmetic, dayKey; Laden begrenzt stock_* auf das Kauf-Maximum.
  **Format 22** (Migration 21â†’22: cosmetics.badge/frame). Neu `js/systems/towerConsumables.js` (Abklingzeit, laufende Buffs, Anfrage â†’ update), Buffs Ã¼ber `abilities.externalBuffs` â†’ player.buffs.
- Tasten: Aktionen `towerPotion` (X / Controller X) und `towerBuff` (V / linker Stick), Kontext game, belegbar; nur in einer Turm-Ebene und nicht pausiert. HUD `G.renderTowerSupplies` rechts neben der FÃ¤higkeitsleiste.
  Name Ã¼ber der Figur: Turm-Abzeichen + Rahmenfarbe (`renderPlayerName(â€¦, frame)`, gecacht in main.js towerLook/playerLabel).
- HÃ¤ndler-UI: Reiter AusrÃ¼stung/VorrÃ¤te/Kosmetik (`data-tabs`, LB/RB), Kauf Ã¼ber dieselbe Vorschau, gekaufte Kosmetik = Kachel â€žAnlegenâ€œ/â€žAngelegtâ€œ (actions.wear speichert).
- Bekannt/bewusst: Buffs ruhen in der Rast; Laden aus der Rast verliert einen laufenden Buff (gilt als benutzt, Restzeit nicht gespeichert â€“ kleiner Verlust, keine FormatÃ¤nderung).
- PrÃ¼fer: balance-analyst (â‰ˆ 14 % des Lauf-Ertrags fÃ¼r volle VorrÃ¤te â†’ hilfreich, nicht Pflicht; keine Ã„nderung, ggf. Klarer Geist 120 â†’ 100 nach Spieltests),
  speicher-waechter (kein Muss; stock-Obergrenze umgesetzt), code-pruefer (LB/RB-Reiter + Buff im Todesbild umgesetzt), art-director (Einblendung kurz, Tasten unter den PlÃ¤tzen, grÃ¶ÃŸere Zahlen, Rahmen-Rechteck weg, Titel unter dem Rahmen).
- Tests: tower (+2, 79), controls (KeyX/KeyV jetzt belegt), slots (â€žHÃ¶heres Formatâ€œ relativ zu CURRENT_VERSION), save, release, i18n, polish, abilities, crafting, patchnotes grÃ¼n. Bilder `Ausgaben/turm-t6b/`.
- **NÃ¤chster Schritt:** T7 (6 Klassen messen, Kurve 1â€“100, Siegel je Lauf, Quests/Erfolge/Rangliste laut Plan; Bosse nur messen), dann alle 26 Seiten + ehrliche Liste.

## 0.6 Etappe T6 Teil 1b â€“ 23.12.2026 (Commit â€ž0.6 Etappe T6 Teil 1b: HÃ¤ndler-Vorschau, Quillon, Prestige-Regelâ€œ)
- Nutzer: T5 Teil 2, Turm-MenÃ¼, HÃ¤ndler Teil 1 angenommen. Prestige: gekaufte EPISCHE Turm-Teile wieder kaufbar, LegendÃ¤res/Titel einmalig â†’ `TowerSystem.onPrestige` (aus shopOffers, nicht per Muster), Aufruf in performPrestige.
- Kacheln zeigen den echten Platz (`_offerType` aus typeNames). Kauf lÃ¤uft Ã¼ber die Vorschau (`_previewHtml`): Item-Stufe, Hauptwert-Spanne, Zahl + Spannen der Zusatzwerte
  (`itemGen.towerGearPreview`, gleiche Faktoren wie generate), Vergleich â€žjetzt â€¦â€œ und angelegtes Teil; â€žKaufen fÃ¼r â—ˆ â€¦â€œ fokussiert, Esc/B = Abbrechen. Darunter `inert` (focusNav Ã¼berspringt [inert]).
  RÃ¼ckfrage-Dialog und `shop.confirmFrom` entfallen.
- Quillon als gezeichnete Figur `js/ui/quillonPortrait.js` (Bauanleitung art-director, einmal gebacken). Bilder `Ausgaben/turm-t6/` (t6-1 â€¦ t6-5).
- Tests: tower (Prestige-Weg mit Neuladen, Vorschau, inert), controls, polish, crafting, talents, slots, game, items, save, release, i18n, patchnotes grÃ¼n.
- **NÃ¤chster Schritt:** T6 Teil 2 (Trank, Buffs, Abzeichen, Rahmen, Materialien), dann T7, dann Gesamttest + ehrliche Liste.

## 0.6 Etappe T6 Teil 1 â€“ 23.12.2026 Nachmittag (Commit â€ž0.6 Etappe T6 Teil 1: Quillons Kammer (Turm-HÃ¤ndler)â€œ)
- Daten `G.towerData.shop`: je Bereich mit Erstsieg einmal Waffe der Klasse + RÃ¼stungsteil, Episch 150 + 20Â·(bâˆ’1), LegendÃ¤r 560 + 100Â·(bâˆ’1) (Staffel nach balance-analyst, Summe 25.000);
  Titel towershop_guest/keeper/legend 300/500/800 (quests.js titles, de.js title.towershop.*). Ab 500 Siegeln RÃ¼ckfrage.
- Logik `TowerSystem.shopOffers/shopOffer/shopError/buy` (Ware zuerst Ã¼ber grant, dann Abzug; `purchases.counts`, `cosmetics.titles`, keine neuen Felder, keine Migration â€“ speicher-waechter).
  main.js `actions.shopBuy` (generateTowerGear, inventory.add mit protected, sofort speichern, Warnung bei Speicherfehler), `syncTowerTitles` Ã¼bernimmt Kauf-Titel.
- UI: Ansicht `shop` in towerMenu.js (`_renderShop`, `_frameHtml`), Knopf oben rechts in der Ãœbersicht und in der Rast; ZurÃ¼ck behÃ¤lt die Bereichsauswahl. Bilder `Ausgaben/turm-t6/`.
- Tests tower (+2), i18n, quests, game, items, save, release, slots, controls, polish, patchnotes, title, shop grÃ¼n.
- Hinweise: Prestige entfernt gekaufte EPISCHE Teile wie epische Beute (Kauf bleibt verbraucht) â€“ ggf. entscheiden. code-pruefer: HÃ¤ndler bei Teil 2 evtl. in js/systems/towerShop.js auslagern.
- **NÃ¤chster Schritt:** T6 Teil 2 â€“ Heiltrank + Kampf-Buffs (controls.js-Aktionen, HUD-Ring, nur im Turm, run.consumables), Abzeichen/Namensrahmen, Materialien mit Tagesgrenze (purchases.day).

## 0.6 Etappe T5 Turm-MenÃ¼ â€“ 23.12.2026 Nachmittag (Commit â€ž0.6 Etappe T5: Neues Turm-MenÃ¼ mit wÃ¤hlbarer Start-Ebeneâ€œ)
- Ãœbersicht in `js/ui/towerMenu.js` nach dem abgenommenen Entwurf (`entwurf/0.6-turm-menue/entwurf-turm-menue.js`): Fenster 1920 Ã— 1080 in Entwurfs-Pixeln, per `--k` skaliert (`_fit`, nur Ã–ffnen/GrÃ¶ÃŸenÃ¤nderung).
  Formen als SVG (`_shape` cut/point, Klassen .f/.g/.s, Farben nur in css/style.css â€žTurm-Ãœbersicht im neuen MenÃ¼-Stilâ€œ), Bossbilder einmal je Boss gebacken (`_bossImg`). Rast/Ergebnis/gesperrter Turm: alte Ansichten.
- ZusÃ¤tze zum Entwurf: Beute-Spalten im Bossfeld (`_tmLoot`: Chancen aus `lootTable('boss')`, Siegel, Erstsieg-Unikat/Titel/Siegel; bei gesperrtem Bereich Unikat verdeckt), grÃ¼ner Startknopf.
- Start-Ebene: `TowerSystem.maxStart/canStartAt` (Bereichsanfang, Boss davor mit dieser Klasse + Stufe besiegt, aus `best`, kein Speicherfeld), `startRun({start})` â†’ `run.floor = start âˆ’ 1`; `main.startTowerRun(start)`.
- 19 unbenutzte tower.*-Texte und die alten Ãœbersichts-CSS-Regeln entfernt. Tests: tower (+2), i18n, controls, polish, patchnotes grÃ¼n.
- Vergleichsbilder `Ausgaben/turm-menue-vergleich/` (vergleich-1-offen, vergleich-2-gesperrt; Skript bilder.js).
- PrÃ¼fer: code-pruefer (Fokus bei Rast-Lauf behoben), art-director (Beute grÃ¶ÃŸer + dunkler Verlauf, MIMO-Zeile aufgehellt, Titel bei gesperrtem Bereich â€ž???â€œ), speicher-waechter (keine Migration). Offen (Vorschlag): Ergebnis nach Sofort-Tod ab 31 zeigt â€žEbene 30â€œ.
- Beobachtet: Ferrumgor-Test einmal rot (â€žnicht auf der Schiene (1)â€œ, Zufall 580996731), mit gleichem Zufall wiederholt grÃ¼n â†’ Zeit-Wackler, beobachten.
- **NÃ¤chster Schritt:** T6 HÃ¤ndler (Gesamtangebot â‰ˆ 25.000 Siegel, Einzelpreise gesenkt, Kosmetik dazu; Bestleistungs-Siegel bleiben).

## 0.6 Etappe T5 Teil 2 â€“ 23.12.2026 Mittag (Commit â€ž0.6 Etappe T5 Teil 2: Bereichs-AusrÃ¼stung und Unikate der Turm-Bosseâ€œ)
- Daten: `G.towerData.gear` (je Bereich Waffe je Klasse = Grundgegenstand, RÃ¼stungsteil, Unikat; share 0,5 der epischen/legendÃ¤ren Boss-Teile, davon 50 % Waffe).
  Namen `item.tower.<Bereich>.<Klasse|armor>` (de.js), beim Laden neu gebildet (`G.itemMath.towerName`). Item-Feld `tower` (optional, nur wenn der Grundgegenstand zum Bereich gehÃ¶rt).
- Unikate in items.js `uniques` mit `rarity` (fehlt = mimo), `tower`, `exclusive` (nie Zufall/Crafting): 9 LegendÃ¤r + Chaoskrone (MIMO). Erstsieg (main.js) gibt `gear.zones[id].unique`.
- Passiven: Varianten mit `effect` (Logik des Originals, eigene Werte); `inventory.totals().passiveDefs`, `player.passiveDef(id)` â€“ gleicher Effekt zweimal: hÃ¶here Seltenheit gilt. Neuer Effekt `chaosRift` (combat._itemProcs, `player.chaosCooldown`).
- Werte nach balance-analyst: Uhrwerk 0,88, Steinhaut 13 s, Chaosriss 4 s. speicher-waechter: Format 21 bleibt (v21 nie verÃ¶ffentlicht â€“ vor dem Release bestÃ¤tigen).
- Bilder `Ausgaben/turm-t5b/` (Tooltips Chaoskrone, Basaltschwinge, Bereichswaffe, RÃ¼stungsteil). Offen (VorschlÃ¤ge, nicht gebaut): Mindestschaden fÃ¼r Chaosriss, Hinweis im Tooltip, wenn ein Effekt von einem selteneren Teil Ã¼berdeckt wird.
- **NÃ¤chster Schritt:** Turm-MenÃ¼ nach `Ausgaben/turm-menue-entwurf/` (Entwurf verbindlich, + Start-Ebene, T5-Belohnungen, grÃ¼ner Start), Vergleichsbild nach Ausgaben/.

## 0.6 Taschen-Korrektur â€“ 23.12.2026 Mittag (Commit â€ž0.6: Keine abgeschlossenen Bodentaschen mehr (Pyrkarun, Isvaldra)â€œ)
- Ursache der Wackeltests: DeckungsblÃ¶cke ohne `reach` (Schlacke, SteinsÃ¤ule, Felsbrocken) und EiswÃ¤nde prÃ¼ften keine Tasche; Boss-GelÃ¤nde (`bossKit._apply` add/convert) auch nicht.
  Jetzt: `enemySystem.sealsPocket` fÃ¼r jeden Deckungsblock und jede Eiswand; `clearPocket` zerbricht nach Boss-GelÃ¤nde nahe DeckungsblÃ¶cke (ZÃ¤hler `pocketBreaks`), sonst nimmt der Boss das GelÃ¤nde zurÃ¼ck (`bossKit.stats.pockets`, onCancel).
  Boss-Werte/ManÃ¶ver unverÃ¤ndert. Test â€žNie feststecken: Pyrkarun/Isvaldraâ€œ (Becher aus 3 SteinsÃ¤ulen, ohne Korrektur rot). Zerfall (crumble noWarn) prÃ¼ft weiter nicht (nur RandstÃ¼cke).
- TeststÃ¤nde Profil C: `erzeugen-profil-c.ps1` erlaubt jetzt -Ebene bis 99; Exporte ebene49/69/79/89/99 in Ausgaben/. **Platz 1 steht auf Rast nach Ebene 19.**
- **NÃ¤chster Schritt:** T5 Teil 2 (Bereichs-AusrÃ¼stung je Klasse, Unikate, legendÃ¤re Unikate beim Erstsieg), dann Turm-MenÃ¼ (Entwurf verbindlich), dann T6 HÃ¤ndler (25.000 Siegel).

## 0.6 Etappe T5 Teil 2a â€“ 23.12.2026 frÃ¼h (Commit â€ž0.6 Etappe T5 Teil 2a: Titel fÃ¼r die Turm-Bosseâ€œ)
- Zehn Titel `tower_<Bereichs-ID>` (`quests.js`, Texte `title.tower.*`), abgeleitet aus `tower.firstClears` (`syncTowerTitles` in main.js, auch beim Laden). Kein neues Speicherfeld.
- **Fehler behoben (bossKit.js, ManÃ¶ver `charge`, alle Bosse mit Ansturm):** Lief der Boss fast parallel an einem Block entlang, endete der Ansturm nicht (bis 30 s auf der Stelle).
  Jetzt zÃ¤hlen 0,25 s fast ohne Fortschritt als Prall (`st.stall`). Test in der Schleife Nyxara/Aurivar/Tickwerk/Ysgrul, ohne Korrektur rot.
- **Offen, Entscheidung des Nutzers (Nachtbericht â€žWartet auf dichâ€œ):** Bereichs-AusrÃ¼stung und Boss-Unikate (Klassenbindung der Waffen, Spezialeffekte), Turm-MenÃ¼, Siegelpreise fÃ¼r T6.

## 0.6 Etappe T5 Teil 1 â€“ 23.12.2026 frÃ¼h (Commit â€ž0.6 Etappe T5 Teil 1: Turmsiegel und eigene Boss-Beuteâ€œ)
- Werte in `G.towerData.loot` (Beutetabellen, Siegel-Quellen, Erstsieg), Logik in `tower.js` (`floorSeals`, `killSeals`, `firstClear`, `lootTable`). Speicherformat bleibt 21.
- Epische Teile vom Boden kommen nach dem Boss in den Beutel (`pickups.clear(true, true)`), auch auf Ebene 100. Bereichs-IDs (`glut` â€¦ `risse`) nie ohne Migration umbenennen (`firstClears`).
- Gerechnet: Voll-Lauf â‰ˆ 3350 Siegel, erster voller Aufstieg â‰ˆ 9350. **Vor T6 klÃ¤ren:** Gesamtangebot 25.000 (6f) passt nicht zu den Preisen in 6g (bis â‰ˆ 54.500 + Kosmetik).
- Leistung der neuen Arenen: Median 0,5â€“0,9 ms, ohne Vorher-Vergleich (alter Stand brach ab). **Merken:** Volltest = alle 26 Seiten, auch balance, classes, controls, mastery, quests, shop, title, umzug.
- Erstsieg gibt vorerst ein allgemeines LegendÃ¤r/MIMO-Teil. **NÃ¤chster Schritt:** T5 Teil 2 (Bereichs-AusrÃ¼stung, Unikate, Titel). Turm-MenÃ¼: Entwurf in `Ausgaben/turm-menue-entwurf/`, Bau erst nach OK.

## 0.6 Etappe T4 Teil E1 â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil E1: Vorgrath, der ChaosfÃ¼rstâ€œ) â€“ T4 komplett
- **Vorgrath** (Ebene 100, rissplattform, vier Phasen): Skript `js/systems/bossVorgrath.js`, Werte `vor.*` + `defs.vorgrath` (sides, side, clone, bubble, rift), Diener `vorClone`.
  Baukasten: `mans` je Phasenzahl (byPhase bis 4), Warnung `w.inward` (Kollaps: nur der nÃ¤chste Ring voll, Flucht nach innen). Platztausch nutzt Umbrakhals Handler.
- Bot 18/18, Median 131 s, Boss-Schaden 15/18, unachtsam 5/6 tot (`out-vtn`, `out-vtu`; tb11rr). **Merken:** Turmsieg = Lauf endet (Bot zeigt â€žtotâ€œ, Boss 0 %).
- Offen fÃ¼r alle T4-Teile ab B2: Leistungsmessung, Spieltest des Nutzers (Liste im Nachtbericht). Randzerfall Vorgrath: Entscheidung offen. Unikate/Titel â†’ T5.
- **NÃ¤chster Schritt:** Turm-MenÃ¼ im neuen Stil (Entwurf als Bild + OK des Nutzers vor dem Bau, docs/menue-optik-0.7.md), dann T5.

## 0.6 Etappe T4 Teil D2 â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil D2: Eliten und Mini-Bosse Zahnradsaal, Saal der Risseâ€œ)
- Eliten `kesselHeizer` (B9), `schollenWaechter` (B10); Mini-Bosse `tickwerk` (85, zahnradring), `ysgrul` (95, mittelRiss) â€“ Daten + Zeichnung. Nur Ebene 100 ist noch geliehen.
- **Merken:** In tests/tower.test.html ist `G` die Testseite. Hindernisse des Spiels immer Ã¼ber den 5. Parameter `c.O` (ownBossFight/miniFight) lesen.
- **NÃ¤chster Schritt:** T4 E Vorgrath (Steckbrief B10, Arena rissplattform mit `riftOpen`/`riftPose`).

## 0.6 Etappe T4 Teil D1 â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil D1: Ferrumgor, der Maschinenkolossâ€œ)
- **Ferrumgor** (Ebene 90, maschinenhalle): Skript `js/systems/bossFerrumgor.js`, Werte `fer.*` + `defs.ferrumgor` (rail, rows, lanes, belt, arm), Teilziel `ferrumArm`.
  Kolben = GelÃ¤nde-Befehle add/remove auf `kolben-*` mit eigenen Warnstreifen (`noWarn`); `roomPainter.marks` reicht jetzt `dir`/`rest` weiter.
- Bot 16/18, Median 90 s, Boss-Schaden 8/18, unachtsam 5/6 tot (`out-fcn`, `out-fcu`).
- **Merken:** Szenen-Markierungen enthalten nur die Felder aus `toWorld` + marks-Map (row fehlt â†’ aus der Kennung lesen).
- Offen: Leistungsmessung, Spieltest. **NÃ¤chster Schritt:** D2 Kesselheizer + Tickwerk, dann T4 E Vorgrath (EntwÃ¼rfe am Ende von turm-bosse-ideen.md).

## 0.6 Etappe T4 Teil C3 â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil C3: Eliten und Mini-Bosse NachtgewÃ¶lbe, Sonnenemporeâ€œ)
- Eliten `sargSchlepper` (B5), `glockenTraeger` (B8); Mini-Bosse `nyxara` (Ebene 45, thronvorsaal), `aurivar` (Ebene 75, rundtempel) â€“ nur Daten + Zeichnung,
  kein Skript. Zonen-Looks `gravedust`, `marble`. Ebene 85/95 weiter geliehen (T4 D/E).
- Bot: Eliten-Anteil B5 4â€“31 %, B8 16â€“39 % (Magier 87 %, eine Ebene). **NÃ¤chster Schritt:** T4 D Ferrumgor + Elite/Mini-Boss Zahnradsaal.

## 0.6 Etappe T4 Teil C2 â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil C2: Solvarael, der gefallene Erzengelâ€œ)
- **Solvarael** (Ebene 80, rundhalle): Skript `js/systems/bossSolvarael.js`, Werte `sol.*` + `defs.solvarael` (cone, cocoon, judge), Teilziel `lightStele`.
  Neu gemeinsam: `player.mercy` (Schadensfaktor, setzt das Skript je Takt, `end` setzt 1), Muster `islands` mit `flash`/`reverse` (Umkehr), Zonen-Look `lightbeam`.
- Bot tb11/tb11u (Teilziele zuerst, Umkehr): 17/18, Median 102,5 s, Boss-Schaden 11/18, unachtsam 5/6 tot (`out-sdn`, `out-sdu`).
- Offen: Leistungsmessung Rundhalle, Spieltest. **NÃ¤chster Schritt:** C3 Eliten/Mini-Bosse B5/B8 (Entwurf am Ende von turm-bosse-ideen.md), dann T4 D.

## 0.6 Etappe T4 Teil C1 â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil C1: Umbrakhal, der Nachthetzerâ€œ)
- **Umbrakhal** (Ebene 50, thronsaal): Skript `js/systems/bossUmbrakhal.js`, Werte `umb.*` + `defs.umbrakhal` (echo, light, dark), Diener `umbraEcho`.
  Neu gemeinsam: Muster-Layout `checker` + `single` (worldHazards, mapPatterns.newMoon), Skript-Haken `patternSafe` (Inseln ergÃ¤nzen),
  `enemySystem.bossDark` â†’ `groundLight.darkNow()` (Abdunklung hÃ¶chstens 0,75).
- Bot C 18/18, Median 83 s, Boss-Schaden 12/18, unachtsam 3/6 tot (`out-uan`, `out-uau`).
- **Merken:** Steckbriefe B5, B8â€“B10 rechnen Fluchtwege mit 190 px/s, der Test mit 95 px/s â†’ Warnzeiten beim Bauen neu rechnen; Muster auch aus den Raumecken prÃ¼fen.
- Tests: `tower.test.html?teil=2/4` verteilt die Seite auf Prozesse (alles bis â€žBoss-Bausteineâ€œ bleibt in Teil 1).
- Offen: Leistungsmessung Thronsaal, Spieltest. **NÃ¤chster Schritt:** C2 Solvarael, C3 Eliten/Mini-Bosse B5/B8 (Entwurf am Ende von turm-bosse-ideen.md).

## 0.6 Etappe T4 Teil B2b â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil B2b: Morbarg, der SchimmelfÃ¼rstâ€œ)
- **Morbarg** (Ebene 70, seuchenbecken): Skript `js/systems/bossMorbarg.js`, Werte `mor.*` + `defs.morbarg.garden` in bosses.js, Diener `moldSprout`
  (Baustein N10 Ableger: Reife-Uhr = `lifetime`, platzt Ã¼ber `burst` zur Giftwolke, hÃ¶chstens 3). Kit neu: ground `layout 'marks'`.
- **Merken:** Reife nie Ã¼ber `lifetime âˆ’ burst.warn` vorstellen, sonst vergeht der Ableger ohne Wolke. Zonen von Dienern, die VerbÃ¼ndete (und der Bot)
  meiden sollen, brauchen `danger: true` in der Zonen-Vorlage (bossKit.dangerAt) â€“ gilt auch fÃ¼r die Scheinbilder in T4 C.
- Werte: role 1,15, damage 2,0, ohne Sporenpilz und Netzkriecher. Bot C 17/18, Median 95,5 s, unachtsam 5/6 tot (`out-mzn`, `out-mzu`).
- Offen: Leistungsmessung Seuchenbecken, Spieltest (Plumps im Nahkampf).
- **NÃ¤chster Schritt:** T4 C (Umbrakhal, Solvarael, Eliten/Mini-Bosse NachtgewÃ¶lbe und Sonnenempore).

## 0.6 Etappe T4 Teil B2a â€“ 23.12.2026 nachts (Commit â€ž0.6 Etappe T4 Teil B2a: Eliten und Mini-Bosse Flutsaal, Frosthalle, Sporenkellerâ€œ)
Nachtauftrag `Ausgaben/nachtauftrag-2026-12-23.md`, Bericht `Ausgaben/nachtbericht-2026-12-23.md` (Bitte bestÃ¤tigen / Spieltest-Liste dort).
- Leistungsmessung B1 (01:10): nicht deutlich langsamer (Mediane im Nachtbericht). B2 = B2a (dieser Commit) + B2b (Morbarg, offen).
- **Eliten** (E1â€“E5): Muschelbrecher B2 (Blasenfeld, Seitensturm heavy), SplitterjÃ¤ger B6 (Speerreihe, Splitterwurf, Schneewall heavy mit
  `reach` â€“ sperrt nie ein), MahlsteintrÃ¤ger B7 (Mahlstaub r100, Staubspur, Steinrolle heavy: `coverAfter` legt nach dem Ansturm einen
  Mahlstein als Deckung, neu in enemyAI.updateCharge). Diener Tiefenqualle (deepJelly, Schwarm). Kein Muschelschluss (Nutzer).
- **Mini-Bosse** (zone.mini in tower.js): Kelvorn Ebene 15 (mittelsaeule; KÃ¶der, Schnapper â€“ an der SÃ¤ule 2 KÃ¶derblitze seitlich via
  `ram.zones.edge`, Tinte, Kette TrÃ¼bung; P2 Quallen â‰¤ 3, SogstoÃŸ `push`), Kaldrum Ebene 55 (saeulenhalle; StoÃŸ an der SÃ¤ule â†’ 3 Zapfen
  ringsum statt BetÃ¤ubung = `ram.stun 0` + `ram.zones`), Gresmol Ebene 65 (faessergewoelbe; `js/systems/bossGresmol.js`: Sprung/WÃ¤lzen
  zerbrechen FÃ¤sser â†’ Lache, `barrelMax 3`). Ebene 45 bleibt geliehen (B5 folgt mit T4 C).
- Tests: tower (Kelvorn/Kaldrum/Gresmol im Spiel, Mini-Plan 5/15/25/35/55/65, Eliten E1â€“E5), enemies (T3-Zahl 45). Vollauf 948/948.
- Bot (`Ausgaben/messung/bot-0.6/diag-b2a.ps1`, Vergleich `diag-b2a-vor.ps1` auf g-t4b1): Eliten-Anteil gepoolt Flut 15 %, Frost 36 %,
  Sporen 21 % (â‰¤ 45 %). Tode Frost 5/6 und Sporen 6/6 **auch vor B2 gleich** (Eishexe/Leerenpriester/Netzspinner, Profil-C-Stand), nie durch Eliten.
- Agenten: speicher-waechter Format 21 bleibt; code-pruefer ok; balance-analyst (KÃ¶derblitz 0,8, Fass-Lache 6 s Ã¼bernommen);
  art-director (Kontrastfarben, Kelvorn/Gresmol P2 deutlicher Ã¼bernommen); boss-designer (Kelvorn-SÃ¤ulenzug + TrÃ¼bung Ã¼bernommen;
  offen: Galle als Wurf â€žfan 3â€œ, Doppelsturm-Pause 0,6 â†’ 1,0 nur bei Bot-Befund, MahlsteintrÃ¤ger-Kittel dunkler).
- Bilder: `Ausgaben/turm-t4/eliten-b2-b6-b7.png`, `kelvorn-/kaldrum-/gresmol-phasen.png` (Skript bild-b2.js).
- **NÃ¤chster Schritt:** T4 B2b Morbarg (Steckbrief B7 in turm-bosse-ideen.md, N10 Ableger, Arena seuchenbecken), dann T4 C.

## 0.6 Etappe T4 Teil B1 â€“ 23.12.2026 (Commit â€ž0.6 Etappe T4 Teil B1: Merduun und Isvaldraâ€œ)
Merduun (Ebene 20) + Isvaldra (Ebene 60) gebaut, Optik beider vom Nutzer angenommen. Isvaldra-Umbau (Befund plan, letzter Abschnitt):
- Fenster: Blizzard 5 s Ã—1,5; P3 Doppellanze 2 s Ã—1,3 (Ã¶ffnet auch mitten in der Kette Winterzorn, wie alle Fenster in `_finish`).
- Zapfenkranz statt Zapfenfront: `isv.zapfen` at 'ring' (1 Kreis r 60 auf dem Spieler + 4 auf Ring r 200), `BossKit.ringSpots`/`ringEscapes`
  (â‰¥ 2 Auswege â‰¥ 90Â°, Budget 95 Ã— (windup âˆ’ 0,25); sonst drehen, dann nur Mitte, sonst nichts). Zapfen-Deckung `keep 2`, `reach true`:
  `placeCover` lehnt ab, wenn Spieler/Begleiter < 300 px frei erreichen oder eine abgeschlossene Tasche entsteht. Test â€žIsvaldra Zapfenkranzâ€œ
  (`zapfenCheck`, auch Zapfen â†’ Lanze, Folge-Zapfen, Eiswuchs P3). LanzenfÃ¤cher P2 NICHT gebaut (Nutzer).
- Bot tb10/tb10u (`mk-tb10.ps1`, sucht freie Schusslinie), LÃ¤ufe `out-t4b1-isv-n18/-nu6` (neu) und `-a18/-au6` (alter Stand, `alt-isv.js`
  auf Kopie g-t4b1alt), Auswertung `sum-b2.js`. Neu: 18/18, Median 91 s (max 151 s, vorher AusreiÃŸer 291 s), Boss-Schaden 5/18 (Ziel 9 nicht
  erreicht â†’ nur berichtet), unachtsam 5/6 tot (Lanze 2, Zapfen 2, Blizzard 1). Alt mit tb10: Median 89 s, 6/18, unachtsam 3/6 tot.
- Merduun-Gischt P2/P3 = zusammenhÃ¤ngender Schaumkamm (`crestPath` in bossVisuals.js), Werte unverÃ¤ndert. Rest der Optik â†’ 0.7.
- boss-designer-VorschlÃ¤ge (nicht gebaut): rollender Kranz (stagger 0,25), Ring 180 in P3, Doppelkranz P3, Hinweis â€žZapfen schÃ¼tzen vor der Lanzeâ€œ.
- **Offen:** Leistungsmessung (`Ausgaben/turm-t4/mess/lauf-b1.ps1`, erst wenn der Nutzer den Rechner freigibt), dann Spieltest
  (Platz 1 = Rast nach Ebene 19; Ebene 59 als `teststand-0.6-profil-c-ebene59.mbsave`), danach T4 B2 (Eliten/Mini-Bosse, docs/turm-bosse-ideen.md).

## 0.6 Etappe T4 Teil A4 â€“ 22.12.2026 (Commit â€ž0.6 Etappe T4 Teil A4: BrÃ¶ckelnde Kanten im Saal der Risseâ€œ)
Spieltest A3 abgenommen (Skorvash, Ylvara, Vrenn). A4: brÃ¶ckelnde Kanten auf Ebenen 91â€“99 (Ebene 100 = Vorgrath, T4 E, gleiches Datenformat).
- Zeitplan `js/data/tower.js` (risse.crumble), StÃ¼cke `towerRooms.js` (je 8 in bruchstueckringe/zweiPlattformen/mittelRiss; mittelRiss
  w1/o1 auf y âˆ“400 versetzt, sonst Engstelle 106 px in der Ecke; SetzstÃ¼cke riss-west/splitter-ost verschoben). Technik: technik.md 3 â€žBausteine T4 A4â€œ.
- Bot (out-t4a4ohne / out-t4a4mit / out-t4a4unacht, tb7.js/tb7u.js): 91 immer 1 StÃ¼ck; 99 â‰¥ 4 bei 5/6 Klassen (WaldlÃ¤ufer 13 s â†’ 2).
  AuswÃ¼rfe: normaler Bot 0 (hÃ¤lt 160 px Randabstand), unachtsamer Bot 2 in 5 LÃ¤ufen; nie Todesursache. Tode Profil C wie ohne Zerfall (Gegner).
- boss-designer: â€žfair, eher dekorativâ€œ â€“ VorschlÃ¤ge (nicht umgesetzt, Entscheidung Nutzer): erstes StÃ¼ck bevorzugt nahe am Spieler,
  start 4â€“5 s auf 91â€“94; fÃ¼r T4 E: Vorgrath zerschlÃ¤gt StÃ¼cke selbst, Risiko-Beute auf der Kante.
- Teststand: Platz 1 = Profil C, Rast nach Ebene 90 (`erzeugen-profil-c.ps1 -Platz 1 -Ersetzen -Ebene 90`; 96 geht auch). Bilder:
  `Ausgaben/turm-t4/zerfall-bildfolge.png`, `zerfall-ebene-91-und-99.png` (Skript bild-a4.js).
- Bekannt: obstacles-Test â€žFernkÃ¤mpfer verstecken sich nichtâ€œ wackelt selten (Zufall), im zweiten Lauf grÃ¼n.
- **NÃ¤chster Schritt:** Spieltest (Platz 1 â†’ Weiter = Ebene 91), dann T4 B = Merduun, Isvaldra, Morbarg.

## 0.6 Etappe T4 Teil A3 â€“ 22.12.2026 (Commit â€ž0.6 Etappe T4 Teil A3: Eliten und Mini-Bosse B1/B3/B4, Todesritter im Turmâ€œ)
Entscheidungen des Nutzers: Todesritter in B1/B3 durch die neuen Eliten ersetzt, PolwÃ¤chter statt Gewitterwolke in B4, Todesritter nur im Turm
nachgezogen (B8/B9), Vrenn mit Gliedern. Technik: `docs/technik.md` Abschnitt 3 â€žBausteine T4 A3â€œ.
- **Turm-Eliten** (ohne Eigennamen, E1â€“E5): BrandhÃ¼ter B1 (360/22/100; Kohlenwurf 2Ã— r60, Kettenschwung r110, Korbabwurf = Schlacke-Deckung),
  Steinhirte B3 (400/20/95; Wurzelwand Ã—3 nie einsperrend, Keimsaat 3 Wurzelsamen platzen nach 4 s, Stampfen), PolwÃ¤chter B4 (340/24/125;
  Polsog/PolstoÃŸ im Wechsel, Brustpol zeigt den nÃ¤chsten, Magnetkette zu einem beliebigen Gegner). `ELITE { lock 2.5, tired 1.5, taken 1.25 }`,
  hÃ¶chstens 1 je Typ und 2 im Raum (`rules.elite`).
- **Mini-Bosse** (Phasen 100/50, kurzer Auftritt, Namensbalken, keine TrophÃ¤e, keine Signatur): Skorvash, der RuÃŸlÃ¤ufer (Ebene 5 SÃ¤ulenhalle,
  1400/30/125, â‰¤ 2 SÃ¤ulen brÃ¶ckeln, Glutsprung-Rastertest), Ylvara, die Dornenmutter (Ebene 25 GerÃ¶llhalde, 1600/28/80, Keimlinge â‰¤ 4 verwelken mit
  ihr, Dornenfelder wachsen â€“ EndgrÃ¶ÃŸe jetzt als gestrichelter AuÃŸenring in der Warnung), Vrenn, der Zitteraal (Ebene 35 Spulenquadrat, 1300/32/150,
  7 Glieder, Aalsturm als S-Kurve ohne BetÃ¤ubung, Phase 2 Kopftausch).
- **Todesritter im Turm** `deathKnightTower` (Ausholen 1,2 s, Nahkampf 2,0 s Ã— 0,6, erschÃ¶pft nach dem Ansturm); Hauptspiel unverÃ¤ndert (Test).
- **Bot** (tb6, Profil C, `Ausgaben/messung/bot-0.6/out-t4a3-1-40`, `out-t4a3-b8`, `out-t4a3dk`): Ebenen 1â€“40 Eliten 0â€“6 %, kein Tod durch A3;
  > 35 % nur alte Normalgegner (chainMage, flameWisp, siren â€“ eigenes Thema). B8 Todesritter-Anteil alt â†’ neu 56â€“64 â†’ 19â€“21 % (LÃ¤ufe mit mehreren
  Ebenen), Tode durch ihn 5/6 â†’ 2/6. Mini-Ebenen 11â€“28 s. balance-analyst: Werte so lassen.
- **PrÃ¼fungen:** code-pruefer umgesetzt (Korb ohne Platz â†’ nicht erschÃ¶pft, Kopftausch erst mit Strecke, Ylvara-Skript gestrichen, Name Ã¼ber G.t);
  speicher-waechter Format 21 bleibt; art-director 7 Muss umgesetzt und nachgeprÃ¼ft (ErschÃ¶pft-Plakette seitlich, Steinhirte/PolwÃ¤chter-Kontrast,
  Plus warmweiÃŸ/Minus blauweiÃŸ, Skorvash breiter, Mini-Ring 2,5 px, Fenster-Ring kÃ¼hlweiÃŸ, Vrenn-Schwanzkopf, Aalsturm-Knick ohne DoppelfÃ¼llung);
  boss-designer: keine Fairness-Fehler, Dornen-EndgrÃ¶ÃŸe umgesetzt.
- **Soll fÃ¼r den Spieltest (nicht umgesetzt):** Ylvara am wenigsten eigen (eigene Raum-Idee wÃ¤re eine Signatur â†’ Minis sollen keine haben, Nutzer
  entscheidet), `Z_THORN.active` 12 â†’ 9 / `maxActive` 6 â†’ 5, `Z_POLLEN.dps` 0,05 â†’ 0,12, Vrenn P2 `pause` 1,2 â†’ 1,0 + Salve-Kette, Skorvash
  `Z_SOOT.active` 3 â†’ 2,2 falls zu viel RuÃŸ; Minis zu kurz â†’ `hp` erhÃ¶hen (nicht die Kurve). art-director Soll: BrandhÃ¼ter-Kontrast/Korb grÃ¶ÃŸer,
  Mini-Ring doppelt, Skorvash-P2-Risse 3 px, Keimling heller, Beute-Namen unter Gegnern.
- **Bilder:** `Ausgaben/turm-t4/eliten-b1-b3-b4.png`, `skorvash-phasen.png`, `ylvara-phasen.png`, `vrenn-phasen.png` (Skript `bild-a3.js`, `-Out Ausgaben`).
  Der violette Kreis am Ziel ist die Ultimative â€žSchwarzes Lochâ€œ des Magier-Teststands.
- **Tests:** enemies 99, tower 49, obstacles 46, polish 32, game 15, i18n 8, patchnotes 11 grÃ¼n. worlds 41/42: nur die Zeitmessung
  â€žSpielgefÃ¼hl auf Hoch â€“ Aeryx (Phase 3) + 79 Gegnerâ€œ (Grenze 12 ms, nicht angehoben) rot, Rechner-bedingt. Messung 22.12.2026 (League/Riot/Opera zu,
  Discord offen), Median â€žmit Effekten / ohneâ€œ: A3 13,17 / 11,82 ms (CPU vorher 17 %), 13,42 / 11,80 (18 %), 12,35 / 11,02 (31 %); direkt danach
  Stand vor A3 (Commit b45fb3d, A2-Nachtrag, eigene Tests) 12,30 / 11,58 ms (16 %) â†’ gleich langsam, A3 ist nicht langsamer. Vorher (Rechner frei) 42/42.
  **GeklÃ¤rt** (Nachmessung, Rechner frei, im Wechsel je 5 LÃ¤ufe, nur worlds, Messwert stets ausgegeben): b45fb3d mit Effekten 10,37 / 11,10 / 11,08 /
  11,03 / 10,48 ms (ohne 10,38 / 9,30 / 10,68 / 9,13 / 9,10; CPU vorher 18/12/9/8/19 %), 84d1883 (A3) 10,63 / 10,28 / 10,37 / 10,85 / 9,97 ms
  (ohne 9,75 / 9,12 / 9,05 / 9,67 / 8,83; CPU 12/11/17/7/15 %). Median mit Effekten 11,03 vs. 10,37 ms, ohne 9,30 vs. 9,12 ms â†’ A3 nicht langsamer
  (â‰ˆ 6 % schneller, im Rauschen), alle unter 12 ms. Die roten LÃ¤ufe vorher kamen von der Rechnerlast.
- **Teststand:** Platz 1 = Rast nach Ebene 4 (weiter â†’ Skorvash), Exporte `Ausgaben/teststand-0.6-profil-c-ebene{4,24,34}.mbsave`;
  Platz 2/3 unverÃ¤ndert.
- **NÃ¤chster Schritt:** Spieltest (Platz 1 Ebene 4 â†’ Skorvash; fÃ¼r Ylvara/Vrenn `erzeugen-profil-c.ps1 -Platz 1 -Ersetzen -Ebene 24|34`), dann
  Zerfall 91â€“99 bzw. T4 B.

## 0.6 Etappe T4 Teil A2 â€“ Nachtrag, 22.12.2026 (Commit â€ž0.6 Etappe T4 Teil A2: Voltharr-Aussehen und -Gefahr, Soll-Punkte, Testzufall, Spieltest-Wegâ€œ)
- **Leistung Phase 3** (40 Gegner, Zonen â‰¤ 24, ManÃ¶ver/Muster erzwungen, CPU 4â€“9 %): 0.5.1 Median 0,5â€“0,6 ms; Torgrund 0,5â€“0,7 ms; Voltharr
  0,6â€“0,7 ms; AusreiÃŸer gleich hÃ¤ufig wie im Hauptspiel (Headless-Artefakt). Skripte/Ergebnis `Ausgaben/turm-t4/mess/` (`ergebnis-a2.txt`).
- **Voltharr-Aussehen neu** (`bossVisuals.js`): BlitzhÃ¶rner als groÃŸe ÏŸ bis Â±1,5 VR, Hammer = Kopf (Kappen) + Stiel + Knauf (`hammerHead`),
  Helm mit Visierbogen, Augen, Nasenschutz; P2 zweiter Hammer schwebend oben rechts mit Schatten + Ring. Bild `voltharr-phasen.png` (1:1 + 1,5Ã—).
- **Voltharr gefÃ¤hrlicher:** `tower.js` Schaden 1,8, `adds: 0.15` (neues Feld: Gegner-Budget auf Boss-Ebene), `bossSkip: ['chainMage']`; alle vol.*
  Erholung 0,6 s (Ãœberladung 3,0), Spulensprung mit Fenster 1,8 s Ã—1,5, Ãœberladung Fenster 3,6 s Ã—1,5, Gewichte Ãœberladung P2 2/P3 3, Ketten +1.
  Bot (`out-t4vol`): Median 88 s, 18/18, Fenster-Anteil Median â‰ˆ 19 %. â€žBoss Hauptgefahrâ€œ kann der Bot nicht zeigen (weicht jeder Warnung perfekt aus) â€“
  Spieltest-Frage. NÃ¤chste Stellschrauben falls zu harmlos: adds 0,15 â†’ 0,10/0, Ãœberladung P3 3 â†’ 4, Schaden 1,8 â†’ 2,0 (Warnzeiten nie kÃ¼rzen).
- **Soll-Punkte:** Zahlen 1/2 im Muster `alternate` (`_altNumbers`), `pattern.notAfter`/`gap` (kein Doppelbeben direkt nach Bergsturz, 3 s),
  Torgrund Schulterplatten eigene Farbe + Rand, erlÃ¶schender Kristall Ã—1,3 mit weiÃŸem Rand.
- **tower-Test mit Zufallswert:** `tests/tower.test.html` setzt `Math.random` auf einen Seed (`?seed=` zum Nachstellen), Fehlermeldungen enden mit
  â€ž[Zufall N]â€œ. 20/20 grÃ¼n (`Ausgaben/turm-t4/tower-20x.txt`); der alte Fehler war nicht mehr nachzustellen (Kandidaten: Zeitmessung 12 ms unter Last,
  seltene Pyrkarun-Erreichbarkeit).
- **Spieltest-Weg:** `Ausgaben/teststand-0.6-alles/erzeugen-profil-c.ps1 -Platz 1 -Ersetzen -Ebene 29|39` (Platz 2/3 verweigert, Sicherung
  `sicherung-platz1-*.mbsave`), PrÃ¼fung `pruefen-ebene.js`. **Platz 1 steht jetzt auf Rast nach Ebene 29** (Magier 90, Versuche 3; im TurmmenÃ¼ â€žWeiterâ€œ â†’ Ebene 30).
- **NÃ¤chster Schritt:** Spieltest Torgrund (Platz 1), danach Platz 1 mit `-Ebene 39` fÃ¼r Voltharr; dann **T4 Teil A3**.

## 0.6 Etappe T4 Teil A2 â€“ 22.12.2026 (Commit â€ž0.6 Etappe T4 Teil A2: Torgrund und Voltharrâ€œ)
- **Torgrund, der Erdtitan** (Ebene 30, Plateau, `bossTorgrund.js`): Panzer Ã—0,3, Kern-Fenster nach Beben 4,0 / Felsrolle 4,5 / P3 5,0 s
  (7 Kristalle erlÃ¶schen je 0,6 s), Beben = Ringwelle mit 3 grÃ¼nen Korridoren + Nachbeben (versetzt, bis 420 px), SÃ¤ulenwurf (innere SÃ¤ulen),
  Erdspalt â†’ Abgrund (Sockel verschluckt), Doppelbeben (Muster `alternate` bands, Vorlauf 3,0 s), SchutzflÃ¤chen `keep` (Rollbahnen, MittelbrÃ¼cke).
- **Voltharr, der Donnergott** (Ebene 40, Gitterpodest, `bossVoltharr.js`): Takt 0,6 s (ManÃ¶ver nur auf dem Schlag, alle Warnzeiten Vielfache),
  Spulensprung, Hammer-Bumerang, Stromwand (Leitbahn/Dreieck), Donnerklatsch, Warnreihe, Ãœberladung (P3, zerstÃ¶rt â‰¤ 2 Spulen, Fenster Ã—1,25),
  Kettenschwung, Gewitterrad (Muster `alternate` wedges, 3,6 s, P3 Nachschlag 1,2 s), im Sprung Schaden Ã—0,5.
- Neue Bausteine in technik.md Abschnitt 3 (â€žBausteine T4 A2â€œ). Werte (balance-analyst): Torgrund **Leben Ã—2,4 / Schaden Ã—1,15**,
  Voltharr **Ã—3,0 / Ã—1,3** (`tower.js`). Bot `tb5.js` (Korridore, alternate, Fenster-/Flug-Anteil): Torgrund Median 82 s, 17/18, Fenster â‰ˆ 60 %
  des Schadens; Voltharr 87 s, 18/18, Fenster 0â€“10 %. Magier-Bot an Torgrund knapp (6/12/29 %). Ausgaben `out-t4tor*`, `out-t4vol*`, Kopien `g-t4tor/-t4vol/-t4d`.
- Look nach art-director: Voltharr dunkle AuÃŸenkontur, KÃ¶rper #5566b8, HÃ¶rner/Adern #9ff0ff (kein Gold), KettenkÃ¶pfe orangener Gefahrenrand, Takt-Ring
  2,5 px + Puls. Bilder `Ausgaben/turm-t4/torgrund-*.png`, `voltharr-*.png` (Skripte `bild-torgrund.js`, `bild-voltharr.js`).
- Offen: Leistungsmessung Phase 3 (Nutzer fragen), ein einmaliger tower-Testfehler (1 von 9 LÃ¤ufen, nicht nachstellbar), Soll-Punkte art-director
  (Torgrund Schulterplatten, aktueller Kristall grÃ¶ÃŸer) und boss-designer (Rad-Nummer 1/2, kein Doppelbeben direkt nach Bergsturz).
- Spieltest-Weg (nur Vorschlag): `erzeugen-profil-c.ps1` um `-Ebene 29|39` erweitern (Turmlauf mit Rast vor dem Boss im Spielstand) â€“ braucht
  einen freien Platz (Platz 1 und 3 nicht Ã¼berschreiben).
- **NÃ¤chster Schritt:** Spieltest Torgrund/Voltharr durch den Nutzer, danach **T4 Teil A3** (Eliten, Mini-Bosse, Todesritter).

## 0.6 Etappe T4 Teil A1 â€“ 22.12.2026 (Commit â€ž0.6 Etappe T4 Teil A1: Boss-Bausteine, Pyrkarun, Eisberge am Randâ€œ)
- **Boss-Bausteine** (technik.md Abschnitt 3 â€žEigene Turm-Bosseâ€œ): Daten `js/data/bosses.js` (rules, maneuvers, chains, defs), Logik
  `js/systems/bossKit.js` (B1 Phasenauftritt, B2 Kombo-Ketten, B3 GelÃ¤nde-Befehle mit Auswurf â€“ bereit fÃ¼r den B10-Zerfall, B4 Flug/Sprung mit
  Landeschatten, B5 Rammen/BetÃ¤ubung; Warnungen â‰¤ 40, Befehle â‰¤ 12, hÃ¶chstens ein Befehl je 0,25 s), Skript je Boss (`js/systems/bossPyrkarun.js`),
  Zeichnung `js/entities/bossVisuals.js`. Gegner `behavior: 'scripted'` + `boss: '<id>'`; eigene Bosse laufen wie geliehene (keine TrophÃ¤e, Kategorie Turm).
  Kartenmuster `islands` (`lavaFlood` in `mapPatterns.js`, sichere Inseln vom Boss). Ruftexte als Getter mit `G.t` (i18n-Test prÃ¼ft die SchlÃ¼ssel).
- **Pyrkarun** (Ebene 10, Arena schmiede): 3 Phasen, 8 ManÃ¶ver, Ketten K1â€“K3, Schmelzzyklus Amboss â†’ Lava â†’ Basalt â†’ TrÃ¼mmer â†’ Neubau,
  Lavaflut 5,0 s mit 9 grÃ¼nen Inseln, PfÃ¼tzen erstarren beim Flutbeginn (`onPattern`), keine Muster wÃ¤hrend eines GelÃ¤nde-Befehls (`_cmdWarning`).
  Boss-interne Werte nach balance-analyst (FÃ¤cher 0,8, Ansturm/Landesprung 2,0, Fegen 1,4, Zonen 0,9/s, Schmelze alle 8/7/6 s, Lava 6 s).
  **Offen (Nutzer):** Rolle/Schaden auf Ebene 10 (Vorschlag 6,0 / 1,6, Messkopie `g-t4bhp`), Hinweistext â€žLock den Drachen in den Block!â€œ (boss-designer Muss 3).
- **Eisberge B6:** je Raum 2â€“3 Randberge (`edge: true`, aus der Wand, nach den Randstreifen gezeichnet), Kern aller Berge dunkler. SetzstÃ¼cke
  wehe-nw (EisflÃ¤che, Thronvorhof) und ketten-no (Thronvorhof) vom Rand weg; obstacles-Meldung nennt jetzt Raum und Lage.
- Tests: enemies-Seite kennt `scripted`/`islands`; tower-Test â€žBoss-Bausteine (Daten)â€œ und â€žPyrkarun (Spiel)â€œ (Erreichbarkeit mit der
  `reachHas`-Toleranz des Spiels â€“ ein seltener 2-Zellen-Fall bei (424,âˆ’344) lieÃŸ sich in 750 s Probe nicht nachstellen).
- Bilder `Ausgaben/turm-t4/`, Messungen `Ausgaben/turm-t4/mess/`, Bot `Ausgaben/messung/bot-0.6/` (tb4.js, runt4.ps1, out-t4a/-t4agel/-t4ahp/-t4b/-t4bhp).
- **NÃ¤chster Schritt:** Spieltest Pyrkarun durch den Nutzer (Entscheidungen oben), danach **T4 Teil A2** (Torgrund, Voltharr).

## 0.6 Etappe T4 Teil A1 â€“ Nachtrag, 22.12.2026 (Commit â€ž0.6 Etappe T4 Teil A1: Pyrkarun-Werte, Block-Hinweis, Teststand Profil Câ€œ)
- Entscheidungen Nutzer: Pyrkarun Ebene 10 **Leben Ã—6,0, Schaden Ã—1,3** (`tower.js`). Bot `out-t4c` (C Ã—3, E Ã—2, 6 Klassen): alle geschafft, 0 Tode,
  C 33â€“99 s (Median 60,5), geringstes Leben 21â€“94 % (Median 84,5; Magier am knappsten 21/40 %), E 5â€“12 s; Bossanteil C 56 % (FÃ¤cher 33 %, Ãœberflug 8 %,
  Lavaflut 6 %, Landesprung 6 %). balance-analyst: passt; optional Ãœberflug seltener, falls der Magier zu knapp ist.
- **Block-Hinweis:** Ruf `boss.pyrkarun.hint` (â€žLock den Drachen in den Block!â€œ) einmal je Kampf beim ersten Basaltblock (nicht im Phasenauftritt);
  Ansturm-Vorliebe `lean` (arc 30Â°, keep 0,6, beyond 260) Ã¼ber Skript-Haken `aimCharge` â€“ Spieler bleibt im inneren Streifen, Warnung zeigt die echte Richtung.
  Tests im tower-Test â€žPyrkarun (Spiel)â€œ (Hinweis genau 1Ã—, Geometrie).
- Eliten/Mini-Bosse B1/B3/B4 fÃ¼r A2 freigegeben: Eliten **ohne Eigennamen** (BrandhÃ¼ter, Steinhirte, PolwÃ¤chter), Mini-Bosse Skorvash, Ylvara, Vrenn
  (Namenssuche Vrenn: frei). `docs/turm-bosse-ideen.md`.
- **Teststand Profil C in Platz 1** des Testprofils â€žMIMO 0.6 Testâ€œ (Magier Stufe 90, legendÃ¤r +5, Talente 30/30, TrophÃ¤en 11, kein Prestige, Turm offen, 3 Versuche).
  Der alte Fuchsgeist-Stand (Stufe 2) aus Platz 1 liegt als `Ausgaben/teststand-0.6-alles/sicherung-platz1-fuchsgeist-stufe2.mbsave`. Skript:
  `Ausgaben/teststand-0.6-alles/erzeugen-profil-c.ps1 -Platz <n>` (nur leere PlÃ¤tze, Platz 3 verweigert; Export
  `Ausgaben/teststand-0.6-profil-c-magier.mbsave`). Platz 2 (BestienzÃ¤hmer) und Platz 3 (â€žalles freiâ€œ) unverÃ¤ndert.
- Patchnotes: Satz mit den Werten gestrichen (Pyrkarun ist neu; Werte Ã¤ndern sich in T7).
- Tests enemies, tower, i18n, patchnotes = 156/156.

## 0.6 Etappe T3 Nachbesserung â€“ 22.12.2026 (Commit â€ž0.6 Etappe T3: Zielkreuz einstellbar, Eisberge in B6, Plan B10 gefÃ¤hrlicherâ€œ)
- **Zielkreuz:** `js/ui/crosshair.js` (SVG-Cursor als data-URL, Mitte als Hotspot, zweifarbig mit dunklem Rand, Cache) â€“ Daten in `effects.js`
  (`crosshair`, Farben WeiÃŸ/Gelb/Cyan/GrÃ¼n/Magenta, GrÃ¶ÃŸen 40/56 px statt 32/48 auf Rat des art-director), Einstellungen `crosshairColor`/`crosshairSize`
  (Slice settings, Fehlwert â†’ Standard, `set()` prÃ¼ft), gesetzt in `applySettings` (nur bei Ereignissen). Test in `controls.test.html`.
- **Eisberge B6:** neue `kind: 'iceberg'` im `roomPainter.js` (`vibeIceberg`: FuÃŸ, Wasserlinie, facettierter KÃ¶rper, Schneekappe, Glanzkante),
  Farben `ob.berg*` in `towerRooms.js`. EisflÃ¤che 3 Berge, SÃ¤ulenhalle 4 (zwei Paare mit 220-px-Sichtgasse), Thronvorhof 4 (Nord-Tor Â±200 mit 250-px-LÃ¼cke,
  SÃ¼d-FlÃ¼gel Â±640). Bossarena (Isvaldra) unverÃ¤ndert. Sichtprobe (`Ausgaben/turm-t3/t3h/probe-eisberge.js`, Logs -5/-6/-7): lÃ¤ngste Verdeckung â‰¤ 6,0 s,
  blockiert 0 s. Wegen der 6-s-Grenze sind die Berge nur Halbmesser â‰ˆ 70â€“125 (kaum grÃ¶ÃŸer als die alten BlÃ¶cke).
  Der Vergleichslauf mit der alten Kopie `g-t3c` hing, weil dort `tests/fixtures/save-v0.5.1.js` fehlt â†’ Vergleich mit den T2-Werten (probe-t4a).
- **Plan B10 (nicht gebaut):** Randzerfall Vorgrath in `docs/turm-bosse-ideen.md`, Ebenen 91â€“99 in `docs/turm.md` 6e (direkt nach T4 A; Vorgrath in T4 E).
  Wartet auf die Entscheidung des Nutzers.
- Tests: controls, title, tower, obstacles, polish, game, i18n, patchnotes, save = 237/237.
- **NÃ¤chster Schritt:** Entscheidung zum B10-Plan, dann **T4 Teil A = Pyrkarun, Torgrund, Voltharr**.

## 0.6 Etappe T3 Teil 3 â€“ Nachtrag, 22.12.2026 (Commit â€ž0.6 Etappe T3 Teil 3: Leistung B8â€“B10, Schimmerblase Nahkampfâ€œ)
- Leistung (CPU 11 %, Discord-Prozesse im Hintergrund, kein Bot/Test parallel; `Ausgaben/turm-t3/mess-t3g*.{js,ps1,txt}`): 40 eigene Gegner + 24 Zonen:
  B8 Median 0,8 / getrimmt 0,79 ms, B9 0,7 / 0,79, B10 0,7 / 0,74; 0.5.1 Hauptspiel 0,6â€“0,7 / 0,64â€“0,77. Formen-Bilder 0Ã— im ersten Bild und im Kampf.
- Nutzer: Namen alle wie eingebaut (auch Scherbenkern/Scherbchen â€“ â€žSplitter-â€œ ist mit Splitterfeuer/-frost/-ladung schon belegt);
  zwei Drehstrahlen, Wirrseher ohne Varianten-Belohnung, SÃ¤geblatt statt Deko-ZahnrÃ¤der bleiben so.
- Schimmerblase jetzt Nahkampf-Schwarm (chase/melee 1,0 s, Schildblase bleibt). Bot B8 71â€“80 (out-b8vor/out-b8nach): E Ã˜ 21,1 â†’ 19,7 s je Ebene,
  Anteil 4â€“45 % â†’ < Anzeigeschwelle; C stirbt weiter auf 71/72 (Ãœberleben 18â€“66 â†’ 28â€“72 s), Anteil 28â€“76 % â†’ 0â€“18 %. Hauptschaden bei C:
  geliehene Elite Todesritter (deathKnight) 58â€“78 % + Geschoss â€“ Thema fÃ¼r T4 (eigene Eliten). balance-analyst: keine Nachjustierung.
- Tests: enemies 99, tower 36, patchnotes 11 grÃ¼n.

## 0.6 Etappe T3 Teil 3 â€“ 20.12.2026 (Commit â€ž0.6 Etappe T3 Teil 3: eigene Gegner Licht, Maschinen, Chaos; hÃ¤ngende Gegnerâ€œ)
- **HÃ¤ngende Gegner (Ursache):** feste Sporenpilze entstanden am Raumrand (Spawnring an der Weltgrenze geklemmt) oder hinter
  Hindernissen, bewegen sich nie â†’ Fernkampf-Bot (hÃ¤lt 280 px) bekam sie nie in Sicht â†’ Zeitlimit 600 s. Freie Spawns waren nie
  unerreichbar (Diagnose Ã¼ber alle 39 TurmrÃ¤ume, `Ausgaben/turm-t3/t3g/diag-erreichbar.js`).
  **Wege-Sicherung** fÃ¼r alle Ebenen (`groundZones.reach`, technik.md Abschnitt 3 â€žT3 Teil 3â€œ): ohne Weg > 8 s bzw. im Endspiel
  (â‰¤ 3 Rest) verdeckt > 8 s â†’ Versetzen an erreichbare freie Stelle; feste Gegner/GeschÃ¼tze nur â‰¥ 140 px vom Rand und erreichbar.
- 13 Gegner B8 sonne / B9 zahnrad / B10 risse (Werte und Mechanik: technik.md + `entwurf-b8-b10.md`), Bausteine N5 GeschÃ¼tz
  (`def.turret`), N6 Drehstrahl/Bumerang (Zonen-`motion`), Minen (Zonen-`trigger`), Aktionen `element`/`swap`, `def.innate`,
  Teilung mit Deckel. Boss-Ebenen 80/90/100 ohne Signatur-Gegner (`bossSkip`). Speicherformat bleibt 21 (speicher-waechter).
- Doku: Zerrovax â†’ **Vorgrath** (turm.md, Kommentare, tests/obstacles); turm.md 6d/6e: T4 in 5 Teilen (A = B1+B3+B4, B = B2+B6+B7,
  C = B5+B8, D = B9, E = B10), N8â€“N12 eingetragen.
- Bot (`bot-0.6/tb3c.js`, `runt3c.ps1`; Kopien g-t3c neu, g-t3cgel = geliehene B8â€“B10, g-t3cv):
  E 71â€“100: alle 6 Klassen 29/29 Ebenen, 0Ã— Zeitlimit, Ã˜ 18,6â€“29,0 s je Ebene (geliehen 16,6â€“23,7), max 46 s; Tod nur am
  geliehenen Endboss Ebene 100. C stirbt auf 71/72 â€“ mit geliehenen Gegnern genauso (Kurve). B1â€“B10 mit Magier E: 99/99, 0Ã— Zeitlimit,
  max 40 s, 0 Versetzungen nÃ¶tig.
- Bilder `Ausgaben/turm-t3/b8|b9|b10-kontaktbogen.png`, `b8-drehender-strahl.png`, `b9-geschuetze-und-minen.png`,
  `b10-teilung-im-gewimmel.png` (`t3g-gen.js` â†’ `t3g.run.js`). art-director: kein Muss; Soll umgesetzt (Minen heller/grÃ¶ÃŸer, SÃ¤ge
  oranger Kern + Schattenring, Scherben r 13/9).
- Tests: 352/352 (enemies 99, tower 36, obstacles 46, worlds 42, polish 32, game 15, i18n 8, patchnotes 11, save 28, release 35).
- Offene Punkte erledigt (siehe Nachtrag 22.12.).
- **NÃ¤chster Schritt:** Spieltest 71â€“100 durch den Nutzer, dann **T4 Teil A = Pyrkarun, Torgrund, Voltharr**.

## 0.6 Etappe T3 Teil 2 â€“ Nachbesserung, 19.12.2026 (Commit â€ž0.6 Etappe T3 Teil 2: Leistung, Giftfarben, Eiskristall, Namenâ€œ)
- Leistung (CPU vorher 10â€“16 %, kein Bot/Test parallel; `Ausgaben/turm-t3/mess-t3f*.{js,ps1,txt}`): B5â€“B7 mit 40 eigenen Gegnern +
  24 Bodenzonen: Median 0,6â€“0,7 ms, getrimmt 0,66â€“0,75 (B5 einmal 1,74), Formen-Bilder 0Ã— im ersten Bild und im Kampf; 0.5.1
  Hauptspiel 0,5â€“0,6 / 0,54â€“0,65. Die AusreiÃŸer (~250 ms) sind das periodische Abarbeiten der Grafikbefehle im Headless-Edge
  (nur render, update 0 ms): in B5 etwa alle 19 Bilder statt 24 (B1â€“B4) â†’ B5 schickt ~30 % mehr Zeichenbefehle (Tarnung doppelt
  gezeichnet, Sichtkreis). Kandidat fÃ¼r spÃ¤tere Sparrunde. worlds ohne Last 42/42.
- B7: eigenes Geschoss `P.venom` (dunkel, fahler Rand, Treffer-Funken dunkel), Konturen Natter/Klumpen/Gift-Zonen entsÃ¤ttigt;
  Projektilfelder `rim`/`core` (optional, `enemySystem.spawnHostile`, `drawProjectile`). Test â€žB7-Geschosse â€¦ keine helle Limetteâ€œ.
- B6: Eiskristall neue Form `icicle` (Splitterstern, r 12) + ZÃ¼ndschnur-Uhr; Kristallmutter r 24 + `extra: 'anchor'` (Sockel).
- Namen bestÃ¤tigt: SchleiertrÃ¤ger, FlÃ¼sterschatten, Eiswolf, Schneehexe, Gletscherklotz, Netzkriecher (â€žvorlÃ¤ufigâ€œ entfernt).
- Bilder `Ausgaben/turm-t3/b6|b7-vorher-nachher.png`, KontaktbÃ¶gen neu.
- Tests: enemies 86, worlds 42, polish 32, game 15, i18n 8, patchnotes 11 â€“ alle grÃ¼n.
- **NÃ¤chster Schritt:** Spieltest Ebenen 1â€“70 durch den Nutzer, dann **T3 Teil 3 = B8â€“B10**.

## 0.6 Etappe T3 Teil 2 â€“ 19.12.2026 (Commit â€ž0.6 Etappe T3 Teil 2: eigene Gegner Schatten, Eis, Gift; neue Gegnernamenâ€œ)
- Gebaut (Details `docs/technik.md` Abschnitt 3 â€žEigene Turm-Gegner B5â€“B7â€œ): 12 Gegner B5 nacht / B6 frost / B7 sporen + Diener
  Schattenling + Prop Eiskristall; Bausteine N3 Tarnung, N4 Frontschild, N7 Portale, Eiswand mit ErreichbarkeitsprÃ¼fung, Sicht-EinschrÃ¤nkung
  (â‰¥ 210 px), KÃ¤lte + Slow-Deckel 50 %, N1 wachsend/wandernd/maxActive/Todeswolke, `bossSkip` (Boss-Ebenen ohne Signatur-Gegner),
  Form `dangler`. 9 Umbenennungen (nur Anzeigenamen). Speicherformat bleibt 21.
- Tests: 384/385 (enemies 85, tower 36, obstacles 46, worlds 41/42, polish 32, game 15, i18n 8, patchnotes 11,
  save 28, release 35, slots 26, quests 21). worlds-Leistungstests hÃ¤ngen an der Rechnerlast (alte Kopie fÃ¤llt gleich durch).
- Bot (`Ausgaben/messung/bot-0.6/tb3b.js`, `runt3b.ps1 -Var/-From/-To`, Spielkopie g-t3b; geliehen zum Vergleich out-t3-geliehen-41-70):
  E kommt mit allen 6 Klassen bis 70 (B5 10,3 s / B6 17,7 s / B7 15,0 s je Ebene; geliehen 10,3 / 11,4 / 14,4). C stirbt wie mit
  geliehenen Gegnern bei 42â€“49 (Kurve, nicht Gegner). Ein frÃ¼herer Lauf mit Ã¤lterer Kopie (out-t3b-lauf1) hatte 3 Ebenen mit
  Zeitlimit 600 s (B6/B7) â€“ im aktuellen Stand nicht mehr; der Bot schreibt jetzt `REST` (Ã¼brige Gegner) bei Zeitlimit.
- Bilder `Ausgaben/turm-t3/b5|b6|b7-kontaktbogen.png`, `b5-tarnung-im-dunkeln.png`, `b6-eiswand.png`, `b7-wachsende-lache.png` (t3f-gen.js).
- Offen (Leistung und Namen erledigt, siehe Nachbesserung): art-director-Vorschlag B6-Boden dunkler; B6 im Spieltest beobachten (Eiswand/Kristallmutter
  verlÃ¤ngern Ebenen, hÃ¤ngen bleiben?).
- **NÃ¤chster Schritt:** Spieltest Ebenen 1â€“70 durch den Nutzer, Namensentscheidung, dann **T3 Teil 3 = B8â€“B10**.

## 0.6 Etappe T3 Teil 1 â€“ Nachbesserung, 19.12.2026 (Commit â€ž0.6 Etappe T3 Teil 1: Leistung, Warn-Obergrenzen, Feuergegner lesbarerâ€œ)
- Leistung (Punkt 6, Discord/League/Epic geschlossen): B1â€“B4 mit 40 eigenen Gegnern + 24 Bodenzonen dauerhaft: Median 0,5â€“0,6 ms,
  getrimmt 0,48â€“0,64 ms (0.5.1: 0,5â€“0,6 / 0,54â€“0,62), Formen-Bilder 0Ã— im ersten Bild und im Kampf. Skripte/Ergebnis
  `Ausgaben/turm-t3/mess-t3e*.{js,ps1,txt}`; neuer LesezÃ¤hler `G.enemyVisuals.stats.builds`.
- Warn-Obergrenzen als ein Baustein (`groundZoneData.warnCaps`, `enemyAI.capped()`; Bosse/Mini-Bosse nie gesperrt), Test â€žWarn-Obergrenzen je Artâ€œ.
- B1 lesbarer (dunkle FÃ¼llung + helle Kontur `rim` + Glutkern `core`), neue Formen magmaGolem (Lavagolem) und warden (ErdwÃ¤chter),
  Flammengeist als Flamme, B4 heller. Bilder `Ausgaben/turm-t3/b1|b4-vorher-nachher.png`, KontaktbÃ¶gen neu; art-director: Muss erfÃ¼llt.
- Tests 324/324. Mischebenen 8â€“9 unverÃ¤ndert; Namen entscheidet der Nutzer nach dem Spieltest.
- **NÃ¤chster Schritt:** Spieltest Ebenen 1â€“40, Namensentscheidung, dann **T3 Teil 2 = B5â€“B7**.

## 0.6 Etappe T3 Teil 1 â€“ 19.12.2026 (Commit â€ž0.6 Etappe T3 Teil 1: eigene Gegner Feuer, Wasser, Erde, Blitz; ErsatzschlÃ¼sselâ€œ)
- Gebaut (Details `docs/technik.md` Abschnitt 3 â€žEigene Turm-Gegnerâ€œ und 10 â€žErsatzschlÃ¼sselâ€œ): 17 eigene Gegner B1â€“B4 (`tower: 'B1'â€¦`,
  `role`), `zones[].roster`/`mix` in tower.js + `tower.rosterAt`; N1 Bodenzonen (`js/data/groundZones.js`, `js/systems/groundZones.js`,
  Pool â‰¤ 24), N2 Fessel (`player.root`, â‰¤ 1,2 s + Schutzzeit), Aktionen zone/leap/cover/shell/bubble/link, Sog-Kegel `maxActive` 2,
  DeckungsblÃ¶cke â‰¤ 6, Tempo-Aura, Lavaspur; `_keepOffTrench` (Gegner nie Ã¼ber GrÃ¤ben), BestienzÃ¤hmer-Leine 650 px, ZahnblÃ¶cke und
  Kontrollraum-Pulte kleiner. Punkt 0: ErsatzschlÃ¼ssel (2. Eintrag PUBLIC_KEYS; privat `%USERPROFILE%\MIMO-Schluessel\mimo-update-ersatz-privat.pem`
  â†’ Nutzer verschiebt auf USB), Update-Meldung verschwindet, Testbau ohne â€žVerknÃ¼pfungenâ€œ, Statuszeile/Chips, Datenschutz-Satz.
- Eliten/Mini-Bosse/Bosse B1â€“B4 weiter geliehen (6b legt nichts fest); VorschlÃ¤ge des boss-designers fÃ¼r T4 im Bericht.
- Tests: 370/370 (enemies 72 inkl. T3-Tests, tower, obstacles, worlds, polish, game, patchnotes, save, release, allies, abilities),
  updater 159/159. Speicherformat bleibt 21 (speicher-waechter).
- Messung: Turm-Bot `Ausgaben/messung/bot-0.6/tb3.js` + `runt3.ps1` (Spielkopie g-t3, Ausgabe out-t3, vorher out-t3-v1), Bilder
  `Ausgaben/turm-t3/` (Skript t3e-gen.js), Verdeckung `Ausgaben/turm-t2/probe-t3e-verdeckung2.txt`.
- Offen: art-director â€žsollteâ€œ (Lavagolem/ErdwÃ¤chter
  Silhouette, B4-KÃ¶rper heller, Warnung Ã¼ber Lava dunkler Saum prÃ¼fen); Kontrollraum-Verdeckung WaldlÃ¤ufer 5,2 s; Namen (redakteur-VorschlÃ¤ge).
- **NÃ¤chster Schritt:** Spieltest Ebenen 1â€“40 durch den Nutzer, dann **T3 Teil 2 = B5â€“B7**.

## 0.6 Etappe A Teil 2b â€“ 19.12.2026 (Commit â€ž0.6 Etappe A Teil 2b: Release-Weg fÃ¼r Spieldaten-Updates, SchlÃ¼ssel, Datenschutzâ€œ)
- Gebaut (Details `docs/technik.md` Abschnitt 10 â€žStand 2bâ€œ): echter Ed25519-SchlÃ¼ssel (`main.js` PUBLIC_KEYS; privat nur
  `%USERPROFILE%\MIMO-Schluessel\mimo-update-privat.pem`, Nutzer sichert auf USB), `desktop/spieldaten-paket.js` (neu), PrÃ¼fer
  `node desktop/updater.js --pruefen`, `publish.ps1 -DesktopRelease` mit Spieldaten-Paket, vier AnhÃ¤ngen, SicherheitsprÃ¼fungen und
  Probebau `-DryRun -LocalBuild`; `-Promote` prÃ¼ft vier AnhÃ¤nge + beide ZIPs. Testbau (`resources/app/testbau.json`, nur lokal),
  Vorab-Testweg (`<userData>\vorabtest.json`), `G.MIN_DESKTOP` in config.js, `--zoom`, `allowScripts` in desktop/package.json.
  Datenschutz Punkt 7 + Speicherung, download.html â€žNeue Versionâ€œ, Patchnote â€žSicherungsdateienâ€œ zusammengelegt. CLAUDE.md Schritt 4/5.
- Tests: tester 314/314 (updater 154, save, release, slots, title, patchnotes, controls). DryRun-/Abbruchproben und gepackter
  Ende-zu-Ende-Test (Testbau + Release-Bau, Profile im Scratchpad) alle wie erwartet â€“ Skripte/Ergebnis in `Ausgaben/a-probe/2b/`.
  2a-Testdateien und Test-SchlÃ¼ssel gesichert in `Ausgaben/a-probe/2a/` (LIESMICH). Speicherformat bleibt 21.
- Panne im Test (gemeldet): ein Testlauf hat die VerknÃ¼pfungen â€žMIMOâ€œ (Desktop/StartmenÃ¼) Ã¼berschrieben; entfernt, Testbau legt jetzt nie
  VerknÃ¼pfungen an. Der Nutzer legt sie bei Bedarf aus seiner MIMO-Version neu an (Einstellungen).
- Offen/VorschlÃ¤ge: art-director â€žsollteâ€œ (Statuszeile kontrastreicher, rechte Kante der Chips 16 px), ErsatzschlÃ¼ssel (zweites Paar nur auf USB),
  npm audit jetzt 13 Meldungen (12 mittel, 1 hoch; nur Bauwerkzeuge).
- **NÃ¤chster Schritt:** SAC-Test des Testbaus durch den Nutzer (`Ausgaben/a-probe/2b/LIESMICH.txt`), danach **T3**.

## 0.6 Etappe A Teil 2a â€“ 19.12.2026 (Commit â€ž0.6 Etappe A Teil 2a: Auto-Update der Spieldateien im Spielâ€œ)
- T2 vom Nutzer abgenommen (Spieltest B6â€“B10 â€žalles gutâ€œ), SAC-Test der Probe erledigt.
- Gebaut (Details `docs/technik.md` Abschnitt 10 â€žStand 2aâ€œ): `desktop/updater.js` (neu), `main.js` (GAME_DIR einmal gewÃ¤hlt,
  LÃ¼cke A, TEST-SchlÃ¼ssel `PUBLIC_KEYS` mit Marker `MIMO-TESTSCHLUESSEL`), `preload.js`, `vertrieb.json` (+ package.json â€žfilesâ€œ),
  Spiel: `platform.js`, `updateNotice.js`, `settings.js` (Stufen), `effects.js` (updateMode/updateAsked), `slots.maxFormats()`,
  Einstellungszeile â€žUpdatesâ€œ + â€žVorige Version startenâ€œ, Texte de.js, Patchnotes 0.6 (Neu + Verbesserungen).
- Tests: `tests/updater.node.js` (Node, Ã¼ber `run-tests.ps1 -Only updater`, 115 PrÃ¼fungen); Ende-zu-Ende mit Electron ungepackt,
  `--profil` im Scratchpad, lokaler Server, echte Spielpakete, Test-SchlÃ¼ssel nur im Scratchpad (Skript `e2e.js` dort, nicht im Projekt).
  Speicherformat bleibt 21. Datenschutz-Entwurf Punkt 7 vom redakteur liegt im Bericht (nicht live).
- (erledigt in 2b) NÃ¤chster Schritt war: Etappe A Teil 2b â€“ `publish.ps1` (Paket `MIMO-spieldaten.zip` + signierte `.sha256.txt` im 6-Zeilen-Format,
  Rundlauf mit demselben Leser, `-Promote` mit vier AnhÃ¤ngen, Ablehnung des Test-Markers), echter SchlÃ¼ssel (offline, Sicherung USB),
  `datenschutz.html` Punkt 7 Ã¼bernehmen, Ende-zu-Ende mit gepacktem ZIP und SAC.

## 0.6 Etappe T2 Teil 4b â€“ Messung B9/B10 â€“ 19.12.2026 (Commit â€ž0.6 Etappe T2 Teil 4b: Messung B9/B10, turm.md angeglichenâ€œ)
- Messung (`Ausgaben/turm-t2/mess-t4b-lauf.ps1` â†’ `mess-t4b.txt`, CPU 8 %, Discord/League/Epic zu): alle B9/B10-RÃ¤ume Median 0,5â€“0,6 ms,
  getrimmt (5 %) 0,52â€“0,60 ms = 0.5.1 Hauptspiel (0,5â€“0,6 / 0,55â€“0,63). Mittel/lÃ¤ngstes Bild nur Headless-Stalls (B9/B10 9,5â€“13,0 / 236â€“303 ms,
  0.5.1 8,2â€“8,8 / 174â€“206 ms). B9 A+B+C+q2: Median 0,6, 0Ã— Neubacken. B10 Bruch (12 StÃ¼cke, 1,7 ms) + Drift jedes Bild
  (riftPose Ã˜ 0,09 ms): Median 0,6, getrimmt 0,63, 0Ã— Neubacken, 0 neue Bilder. Vorbacken 12â€“19 + 14â€“29 ms, erstes Bild 0Ã— neu gebacken.
  Speicher 21,0â€“29,8 MB + Cache 0,2â€“13,2 MB (Rissplattform nach Bruch 13,2). E93: Testfigur stirbt nach ~170 Bildern (Gegner 0 am Ende).
- Bot (`probe-t4b-lauf.ps1` â†’ `probe-t4b.txt`, 6 Klassen Ã— 8 RÃ¤ume): 0Ã— im Hindernis/Graben/Abgrund, blockiert â‰¤ 1 s;
  lÃ¤ngste Verdeckung â‰¤ 6 s auÃŸer Krieger zahnradring 6,2 s (kontrollraum 5,5â€“5,9 s). Kills im Mittel B6 11,5 â†’ B7 8,9 â†’ B8 5,5 â†’ B9 3,3 â†’ B10 2,8.
  DurchlÃ¤sse in bruchstueckringe bis 4 (Krieger), Bestienmeister-Begleiter >650 px bis 5 (wie in 4a).
- Tests tower, obstacles, worlds 124/124. B3-Engstelle 196 px = Regel (Plateau â‰¥ 180 px), B9-Regel und â€žOffen fÃ¼r T4â€œ in turm.md 6e;
  alte Boss-Liste (Teil C) an 6e angeglichen.
- **NÃ¤chster Schritt:** Spieltest B6â€“B10 (Profil â€žMIMO 0.6 Testâ€œ), dann Etappe A Teil 2.

## 0.6 Etappe T2 Teil 4b â€“ 18.12.2026 (Commit â€ž0.6 Etappe T2 Teil 4b: RÃ¤ume Maschinen und Chaos, Boss-Andockpunkte, Steckbriefeâ€œ)
- **B9 zahnrad / B10 risse** (Ebenen 81â€“100) per Daten: je 3 RÃ¤ume + Bossarena (maschinenhalle, rissplattform). Neu: terrain console/cog,
  ZahnrÃ¤der (deco gear, drehen, stehen bei â€žEffekte reduzierenâ€œ), Dampf/Funken (EX_MACHINE), Glimmen der Risse, Klang hiss.
  B10: `rift` â†’ Maler erzeugt Fragmente/Stege/Randring/BruchstÃ¼cke; `riftOpen()`, `riftPose(rot, d)` (Obstacles `pose`+`commit`), 0Ã— Neubacken.
- Andockpunkte T4: B1 basaltinsel-1..8; B2 ruine-1..4 (Â±480 statt Â±560), Gezeiten becomes [water, rock]; B3 Risse x Â±570, Sockel
  swallowedBy, SÃ¤ulen 5â€“8 x Â±860; B5 Laternen lit + setLit/isLit; B9 Schiene/Kolben/BÃ¤nder/Sockel/Arme. **Regel B9:** bei A+B+C
  hÃ¶chstens 1 Querkolben (sonst Tasche, Test-Gegenprobe).
- 0b Lava-Warnung verstÃ¤rkt (overTrench 0,55/8/0,9 + helle Mittellinie); 0c getrimmter Mittelwert (57/60) in tower UND obstacles;
  0d B8 Tuch #3c4860 (art-director: ok). Steckbriefe in docs/turm-bosse-ideen.md (Runde 2), turm.md 6d/6e.
- Tests 140/140 (tower, obstacles, polish, game, patchnotes), neue Zustandstests B9/B10/B3/B2/B5/B1. Format 21 unverÃ¤ndert.
- Bilder: `Ausgaben/turm-t2/t4b-b9/b10-kontaktbogen.png`, `-ausschnitte-1zu1.png`, `t4b-b9-kolben-zustaende.png`, `t4b-b10-bruch-drift.png`,
  `t4b-b2-b3-b5-zustaende.png`, `t4b-lava-warnung-vorher-nachher.png`, Bildfolgen `t4b/neu-b9/b10-bildfolge.png`. Werkzeuge t4b-gen.js, t4b-compose-gen.js, t4b-zustaende.run.js.
  boss-designer-Hinweise fÃ¼r T4: B2 Fels an gezeit-1/5 lÃ¤sst nur ~52 px zum Ruinenpfeiler; B10 LÃ¼cke Mitteâ€“Keil 140 (Stege 260);
  B9 BÃ¤nder wÃ¤hrend Kolbenwarnung anhalten, Arme relativ zur Boss-x; Glimmen folgt der Drift noch nicht (code-pruefer).

## 0.6 Etappe T2 Teil 4a â€“ 18.12.2026 (Commit â€ž0.6 Etappe T2 Teil 4a: RÃ¤ume Eis, Gift, Licht; Regel fÃ¼r SetzstÃ¼ckeâ€œ)
- **SetzstÃ¼ck-Regel neu** (technik.md Abschnitt 3): FlÃ¤chen â‰¥ 0,04 Y unter Hindernis-Oberseite, nur `glint`/`flame` heller (â‰¤ 15 % FlÃ¤che,
  Y â‰¤ 200, nie Warnfarbe); nie Schatten/HÃ¶he/krÃ¤ftige Kontur (Test fÃ¤ngt shadowBlur ab, zeichnet jede Art Ã¼ber `roomPainter.drawProp`,
  2 Seeds). `PROP_SCALE` 1,5 â†’ 2,1, Props an den Rand verschoben. Embleme per `vibe.wear` blass/ausradiert + Gebrauchsspur (IDs bleiben).
  B4 Spulen/Hindernisse heller (Kupfer bleibt), B5 Mondfleck 0,05, B3 Spitzhacken-Griff. B2-`props.lit` NICHT erhÃ¶ht (Regel-Grenze).
- **B6 frost / B7 sporen / B8 sonne** (Ebenen 51â€“80) nur per Daten: je 3 RÃ¤ume + Bossarena (IDs/Andockpunkte fÃ¼r T4 in towerRooms.js).
  Neue Hindernisse `ice`/`barrel`/`pipe`/`altar` (terrain.js), 11 neue Prop-Arten, Wetter `feather`, Klang crack/bubble/bell (B8 Chor = drone).
  Rohrhalle/Treppenhof: Riegel als 240-px-StÃ¼cke mit 200-px-LÃ¼cken; FÃ¤sser paarweise; EisblÃ¶cke Ã—0,75.
- Bot (`probe-t4a.js`/`probe-t4a-nach.js`): 0Ã— im Hindernis/Graben, blockiert â‰¤ 1 s; lÃ¤ngste Verdeckung â‰¤ 6 s auÃŸer eisflaeche
  (Bestienmeister 8,4 s, Einzellauf; Ã¼brige Klassen 3,1â€“6,0). Kills B6 ~17 / B7 ~10 / B8 â‰¤ 7 je Raum â€“ Abfall setzt B1â†’B5 fort.
- Messung (`mess-t4a-lauf.ps1` â†’ `mess-t4a.txt`, Discord/Riot geschlossen, CPU 5 %): Median 0,5â€“0,6 ms in allen B6â€“B8-RÃ¤umen (= 0.5.1);
  Vorbacken 12â€“17 ms + 12â€“22 ms, erstes Bild danach 0Ã— neu gebacken; Speicher 21,0â€“25,5 MB + Cache 0,1â€“3,4 MB.
- Tests (tower, obstacles, polish, game, patchnotes): 132/133; tower-Leistungstest â€žâ‰¤ 12 msâ€œ wackelt (12,38 / 12,52 / grÃ¼n) â€“
  Mittel Ã¼ber 60 Bilder, ein Headless-Aussetzer â‰ˆ +4 ms. Vorschlag an Nutzer: Median statt Mittel (nicht umgesetzt). Format 21.
- Bilder: `Ausgaben/turm-t2/t4a-b6â€¦b8-kontaktbogen.png`, `-ausschnitte-1zu1.png`, `-bildfolge.png`, `t4a-regel-b1â€¦b5-vorher-nachher(-2).png`,
  `-ausschnitte-1zu1.png`; Werkzeuge `t4a-gen.js`, `t4a-compose-gen.js`, `mess-t4a-teile.js`.
- **NÃ¤chster Schritt:** Spieltest B6â€“B8 (Profil â€žMIMO 0.6 Testâ€œ), dann **T2 Teil 4b = B9, B10** mit denselben Mitteln (nur Daten).

## 0.6 Etappe T2 Teil 3c â€“ 18.12.2026 (Commit â€ž0.6 Etappe T2 Teil 3c: lebendige RÃ¤ume fÃ¼r Wasser, Erde, Blitz, Schattenâ€œ)
- **Vibe aus 3b nur per Daten auf B2â€“B5** (`look.vibe` + `ambience` in towerRooms.js, ein Maler/ein Audiosystem). Neue Daten-SchlÃ¼ssel:
  `growth` (Algen/Moos an Hindernissen), `curb` (Steinrand der Becken, innerhalb der Kollision), `drift`/`ripple` (Kaustik treibt,
  Tropfen-Ringe), `motes` (GlÃ¼hwÃ¼rmchen in Lichtinseln), `fog` (Nebel in `renderLit`, unter Warnungen/Gegnern), `islandsLit` (B5:
  Lichtinseln nach der Abdunklung), `events.kinds` (drip/sparks/dust), `copper`. Neue GelÃ¤nde-Bilder: Spule (Kupfer/Patina/Isolator),
  Laterne mit GlaskÃ¤fig + `hot`-GlÃ¼hbild. 14 neue Prop-Arten (B2 net/shells/barrel/algae, B3 rootTangle/mushrooms/pickaxe/cart,
  B4 wireCoil/burntCoil/scorch, B5 candles/cobweb/brokenLantern), 7â€“9 je Raum, 2â€“3 Lichtinseln. Klang: `wash` (Rauschen/Wind),
  `AMB_CALLS` drip/creak/thunder (+hammer), `far`. Details technik.md Abschnitt 3.
- Kann-Punkte umgesetzt: B1 Mitte `vary` 0,09; B2 heller Steinrand; B3 Wurzelwand oliv statt senf; B5 Boden heller, Laterne 0,28.
  Wurzelwall-WÃ¤nde zweigeteilt (LÃ¼cke 224 px) â†’ lÃ¤ngste Verdeckung 8â€“12 s â†’ 3â€“6 s.
- Bot (`probe-t3.js` â†’ `probe-t3c.txt`, 6 Klassen Ã— 20 RÃ¤ume): niemand blockiert/im Graben; einzig Krieger 8 Bilder â€žim Hindernisâ€œ
  = Sprung (leap) Ã¼ber eine Spule, landet frei (gewollt). Kills gesamt 2722 â†’ 2799.
- Messung (`mess-t3c-lauf.ps1` â†’ `mess-t3c.txt`): Median 0,5â€“0,7 ms in allen RÃ¤umen; 0Ã—neu gebacken; Speicher 21,0â€“23,2 MB + Cache
  0,1â€“15 MB. Mittel/lÃ¤ngstes Bild von Headless-Stalls bestimmt; 0.5.1 im selben Lauf 8,2â€“15,7 ms / 174â€“402 ms, 0.6 Hauptspiel 10,5â€“14,3 / 286â€“380.
- Tests 130/131 (tower, obstacles, polish, game, patchnotes): rot nur der Leistungstest tower â€žâ‰¤ 12 msâ€œ (13,4â€“14,4 ms) â€“ Bilder 0,4â€“0,5 ms,
  Mittel nur durch 3 Headless-Aussetzer Ã  ~260 ms (`Ausgaben/turm-t2/diag-turmtest.js`), Rechner voll (League, Discord, Epic, 41 % CPU).
  Vorher im selben Stand 131/131. Vor â€žPatch hochladenâ€œ bei freiem Rechner wiederholen. Format 21.
- Bilder: `Ausgaben/turm-t2/t3c-b2â€¦b5-vorher-nachher(-2).png`, `-ausschnitte-1zu1.png`, `t3c/nachher-b2â€¦b5-bildfolge.png`.
- Kann-Punkte art-director offen: mehr/hellere Props in B2/B4 (Testregel â€ž0,04 unter dunkelster Hindernis-Oberseiteâ€œ begrenzt), Spitzhacken-Griff B3.
- **NÃ¤chster Schritt:** Spieltest B1â€“B5 (Profil â€žMIMO 0.6 Testâ€œ), dann **T2 Teil 4 = B6â€“B10** mit denselben Mitteln (nur Daten).

## 0.6 Etappe T2 Teil 3b â€“ 18.12.2026 (Commit â€ž0.6 Etappe T2 Teil 3b: Vibe-Probe B1 â€“ Hindernisse, SetzstÃ¼cke, Bewegung, Licht, Klangkulisseâ€œ)
- **Nur B1 (glut)** hat `look.vibe`; ohne vibe malt `roomPainter.js` unverÃ¤ndert (B2â€“B5 geprÃ¼ft im Test). Details: technik.md Abschnitt 3
  â€žLebendiger Raumâ€œ und â€žKlangkulisseâ€œ.
- Hindernisse als GegenstÃ¤nde (Becken mit Glutbild `hot`, SÃ¤ulen mit Bruchkante, Felsen mit 4â€“5 Facetten), Schatten in eine Lichtrichtung.
  SetzstÃ¼cke aus Daten (`props`, 11 je Raum, `PROP_SCALE` 1,5, vor der Stimmungsebene gebacken), Lichtinseln (`lights`, alpha â‰¤ 0,22),
  dunkle Ecken, `mood` je Raum. Bewegung zustandslos aus der Zeit: Lavafluss, Blasen, Glutflackern, Lichtpuls, Funkenregen/Staub alle ~9 s;
  Asche/Funken weichen dem Spieler aus (`avoid`). â€žEffekte reduzierenâ€œ = EffektqualitÃ¤t Niedrig oder prefers-reduced-motion (`setCalm`).
- Klangkulisse (Web Audio, Gruppe `ambient`, Regler â€žUmgebungâ€œ = `ambientVolume` 0,3, kein Formatwechsel): Grollen, Knistern, ferne
  HammerschlÃ¤ge, Klang beim Betreten; leiser in der Pause.
- `prepare()` backt beim Raumwechsel vor (13â€“17 ms, erstes Bild danach backt nicht mehr); Lava-Glut in halber AuflÃ¶sung â†’
  GelÃ¤nde-Cache Schmiede allein 4,6 MB, im Lauf B1 8,7 MB (vorher 12,3 MB).
- Messung in Einzelteilen (`Ausgaben/turm-t2/mess-t3b-teile.js` â†’ `mess-t3b-teile/*.js`, je Aufruf `shot.ps1 -TimeoutSec 180 -Log`,
  Ergebnis `mess-t3b-ergebnis.txt`, ganzer Lauf ~3,5 min). Hauptspiel 0.6 = 0.5.1 (Mittel 7,6â€“8,0 gegen 7,6â€“8,5 ms, lÃ¤ngstes Bild
  162â€“210 gegen 172â€“202 ms im selben Lauf). Lange Bilder sind Headless-Stalls (gleich oft in 0.5.1, nicht vom NachfÃ¼llen).
  Ring Mittel 13,2â€“13,9, Schmiede 12,8â€“15,1, unverÃ¤nderte Flut-RÃ¤ume 12,4â€“13,0, Wurzel ~9,5 (Launcher Epic/Riot liefen).
- Tests 279/279 (tower, obstacles, polish, game, patchnotes, save, release, controls, title, slots). Format 21.
- Bilder: `Ausgaben/turm-t2/t3b-b1-vorher-nachher.png`, `t3b-b1-ausschnitte-{ring,schmiede}-1zu1.png`, `t3b/nachher-bildfolge.png`.
- VorschlÃ¤ge boss-designer fÃ¼r T4 (Pyrkarun): Schlacke â†’ Lava, Becken/Kohle â†’ Glutfelder, Eimer als Konter, Barren schmelzen,
  Ketten als AnkÃ¼ndigung, Amboss zerschlagbar (bewusst noch keine `reactsTo`-Marke angelegt).
- **NÃ¤chster Schritt:** Nutzer beurteilt B1 im Spiel (Profil â€žMIMO 0.6 Testâ€œ), danach Ausrollen auf B2â€“B5.
- **Teststand â€žalles freiâ€œ (18.12., kein Code geÃ¤ndert):** Profil â€žMIMO 0.6 Testâ€œ **Platz 3** (Magier St. 100, Prestige 10, MIMO +10,
  100 Mio. GlÃ¼glÃ¼, alle 7 Welten offen Ã¼ber Sturmgipfel-Bestwelle 30, Turm offen, 3 Versuche, Turm-Bestwert Ebene 100 fÃ¼r alle 6 Klassen â€“
  der Bestwert liegt im GerÃ¤testand und gilt damit fÃ¼r alle PlÃ¤tze des Profils; Meisterschaft aller 6 Klassen). Das Spiel kennt keine Wahl der Start-Ebene: Jeder Lauf
  beginnt auf Ebene 1 (Nutzer: â€žnur Bestwerteâ€œ). Klasse ist je Platz fest. Skripte/Sicherung: `Ausgaben/teststand-0.6-alles/`
  (`erzeugen.ps1 -Platz N` schreibt nur in leere PlÃ¤tze, `pruefen.js`), Export `Ausgaben/teststand-0.6-alles-magier.mbsave`.

## 0.6 Etappe T2 Teil 3 â€“ 18.12.2026 (Commit â€ž0.6 Etappe T2 Teil 3: RÃ¤ume Wasser, Erde, Blitz, Schatten; GelÃ¤nde-Ebene; Maler verfeinertâ€œ)
- **Weg B bleibt** (Nutzer 18.12.): Weg A samt `setFloorStyle`, `assets/turm/` (boden.webp, HERKUNFT.md) entfernt â€“ kein KI-Inhalt im Spiel;
  Referenz nur lokal in `Ausgaben/turm-t2/referenz/`. Roadmap-Punkt â€žKI-Inhalte angebenâ€œ gilt nur, falls spÃ¤ter KI-Inhalt ins Spiel kommt.
- **Maler** (`roomPainter.js`, ein Maler, nur Daten je Bereich, `look.floor` in towerRooms.js): rekursiv geteilte Platten, ruhige Mitte â†’
  kleine BruchstÃ¼cke am Rand, Tonvariation, Fasen, feine Risse, Brocken, Lichtverlauf; Lava-Schein sehr dezent (Â§15: Y 44,9 %).
- **Zwei Ebenen:** Boden/Deko einmal gebacken (`stats.bakes`), GelÃ¤nde je Frame aus LRU-Cache je Bereich (â‰¤ 64 Bilder/40 MB, SchlÃ¼ssel =
  Form ohne Position). `scene.markDef(id)` liefert vorgewÃ¤rmte Defs fÃ¼r T4 (`becomes`). `renderLit` nach der Abdunklung (B5).
- **RÃ¤ume B2â€“B5** (flut/wurzel/donner/nacht, je 3 + Bossarena mit IDs fÃ¼r T4: Gezeiten-FlÃ¤chen, SÃ¤ulen/Wurzelsockel, 6 Spulen, Laternen).
  Neue GelÃ¤nde-Arten: Wasser/Abgrund (Graben), Spule/Laterne/Wurzel/Thron (fest). Neue Einstellung `flashes` (â€žBlitze â€¦â€œ, kein Formatwechsel).
- Tests: 369/369 (tower, obstacles, worlds, enemies, allies, abilities, game, polish, patchnotes, save, release, slots). Format 21.
  Erreichbarkeitstest prÃ¼ft jetzt auch Radius 12 (Loch zwischen drei Felsen der GerÃ¶llhalde war darÃ¼ber aufgefallen, behoben).
- Messung (Launcher liefen): Median 0,4â€“0,6 ms je Bild in allen RÃ¤umen wie 0.5.1; Mittel 9â€“14 ms durch Headless-Stalls (~1 je 22 Bilder,
  gleich oft wie 0.5.1, Mittel 8,7). GelÃ¤ndewechsel 10Ã—/s: 0Ã— neu gebacken, lÃ¤ngstes Bild 340 ms (Stall, nicht GelÃ¤nde). Speicher je Raum
  20,8â€“22,9 MB + Cache 0,1â€“12,3 MB. Leistungstests (12 ms) schwanken bei laufenden Launchern um die Grenze.
- Bilder: `Ausgaben/turm-t2/t3-b1-vorher-nachher.png`, `t3-b2â€¦b5-kontaktbogen.png`, `t3-b*-ausschnitte-1zu1.png`; Skripte `t3-gen.js`,
  `mess-t3.js`, `probe-t3.js` (Ergebnis `probe-t3.txt`), `stuck-bot-t3.js`.
- Offen fÃ¼r T4: Plateau-Risse bei x Â±420 liegen nur 40â€“46 px neben SÃ¤ulen/Sockeln â€“ wenn sie zu AbgrÃ¼nden werden, anpassen.
- **NÃ¤chster Schritt:** Spieltest des Nutzers B1â€“B5 (Profil â€žMIMO 0.6 Testâ€œ), dann T2 Teil 4 = B6â€“B10.

## 0.6 Etappe T2 Teil 2 â€“ 18.12.2026 (Commit â€ž0.6 Etappe T2 Teil 2: GelÃ¤nde-Arten, neuer Raum-Look B1 (Stilprobe)â€œ)
- **GelÃ¤nde-Arten** (`js/data/terrain.js`): fest (blockt Laufen + Geschosse), Graben/Lava (blockt nur Laufen), Deko. `obstacles.js`
  mit Polygonen (Chaikin-GlÃ¤ttung nur in `G.terrain.smooth`), `add/remove/move` zur Laufzeit (PlÃ¤tze wiederverwendet, `onChange` in
  main.js schiebt Spieler/Gegner/Diener/Beute heraus), `decaySide` (Umgehungsseite nach 1 s ohne Kontakt vergessen), `overTrench`.
  Warnkreise/-streifen/-kegel Ã¼ber Lava: dunkle Unterlage + Kontur (`artStyle.warn.overTrench`).
- **Raum-Look B1** (`roomPainter.js` neu): zwei Wege umschaltbar Ã¼ber `G.roomPainter.setFloorStyle('texture'|'painted')` â€“ Weg A Textur
  `assets/turm/b1/boden.webp` (Herkunft `assets/turm/HERKUNFT.md`, KI-Referenz des Nutzers), Weg B Voronoi per Code. Boden + Stimmung +
  Deko + Runen + Beckenlicht werden in EIN geteiltes Bild gebacken (Leistung; neu bei Raum-/Stil-/GelÃ¤nde-Wechsel, `release()` beim Verlassen).
- B1-Daten neu (daten-designer), Engstellen nach balance-analyst angepasst. Format 21 (speicher-waechter bestÃ¤tigt).
- Leistung 0b: 0.5.1 und 0.6 im Hauptspiel gleich schnell (Unterschied < Streuung); Anstieg seit 9,3 ms = Rechner (Hintergrundprogramme).
- Bilder: `Ausgaben/turm-t2/t2b-*.png`, alte StÃ¤nde in `Ausgaben/turm-t2/vorher-teil1/`; Skripte `bilder-wege.js`, `probe-klassen.js`.
- art-director empfiehlt Weg B (Sollte: Fugen in der Mitte ~30â€“40 % schwÃ¤cher, ZellgrÃ¶ÃŸen variieren, Hindernisse ~10 % heller);
  offen: Lava-Helligkeit gegen Â§15 messen. code-pruefer: keine Muss-Funde.
- **NÃ¤chster Schritt:** Nutzer wÃ¤hlt Weg A oder B â†’ der andere Weg samt `setFloorStyle` wird entfernt (bei A: Werkzeug/Prompt in
  HERKUNFT.md nachtragen). Dann T2 Teil 3 = B2â€“B5.

## 0.6 Etappe T2 Teil 1 â€“ 17.12.2026 (Commit â€ž0.6 Etappe T2 Teil 1: Hindernis-System, Raum-GrundgerÃ¼st, Bereich Feuerâ€œ)
- **Etappe-A-Entscheidungen** (Nutzer 17.12.: â€žJa, so Ã¼bernehmenâ€œ) in `docs/technik.md` 10 eingetragen. A Teil 2 wird nach T2 gebaut;
  SAC-Spielertest des Nutzers weiter offen.
- **Hindernis-System** `js/systems/obstacles.js` (Kreis/Rechteck, Raster 128 px, keine Allokation im Loop), Daten `js/data/towerRooms.js`
  (B1 â€žglutâ€œ: Kohlebecken-Ring, Plattenflure, SÃ¤ulenhalle, Bossarena Schmiede), Zeichnen `js/world/roomPainter.js` + drawKit
  (`wall`, `wallShadow`, `lightShaft`). Raum = Weltgrenze (`world.setSize`, Kamera mit Rand); `tower.roomOf(n)` wÃ¤hlt Variante.
  Ohne Raumdaten (B2â€“B10, Hauptspiel) bleibt alles wie bisher (Test: 0 Abfragen in 600 Ticks).
- Gegner: Umlenken an Hindernissen (Seite pro Hindernis, Rechteck Ã¼ber kÃ¼rzeren Eckweg), Fortschrittsmessung zum Ziel; eingeklemmt 1,2 s
  bzw. Umweg ohne Fortschritt 4 s â†’ kurzer Durchlass (1 s). FernkÃ¤mpfer ohne Sicht rÃ¼cken nach, schieÃŸen nur mit Sicht.
- Nicht gespeichert (Format 21, speicher-waechter bestÃ¤tigt). Tests: neue Seite `obstacles` (22), `tower` erweitert.
- Lokal: Bilder/Proben `Ausgaben/turm-t2/` (Kontaktbogen, Klassen-Probe `probe-klassen.txt`).
- **Offene Soll-Punkte art-director** (nicht umgesetzt): SÃ¤ulen-Oberkante heller (~#6a5470), Kohlebecken-Kern grÃ¶ÃŸer/heller,
  Boden-Runen Î± 0,35â€“0,4, Lichtstrahl-Rand weicher, Bossarena-Sockel mit Glutspalt/Funken, Plattenflur-Schattenkante.
- **NÃ¤chster Schritt:** Spieltest des Nutzers in B1 (nur â€žMIMO 0.6 Testâ€œ mit `--profil`), dann T2 Teil 2 (B2â€“B10-RÃ¤ume);
  danach Etappe A Teil 2.

## 0.6 Etappe A Teil 1 â€“ 17.12.2026 (Commit â€ž0.6 Etappe A Teil 1: Machbarkeitsprobe Auto-Update (Konzept)â€œ)
- **T1 abgenommen** (Spieltest Teil 2: â€ždas passt soâ€œ).
- **Probe Auto-Update der Spieldateien: machbar.** Konzept + Ergebnistabelle in `docs/technik.md` 10, â€žAuto-Update der Spieldateien
  (Konzept â€¦)â€œ. Kurz: localStorage/Sicherungen sind ordnerunabhÃ¤ngig (Ursprung `file://`, mit Kopie des Test-Profils belegt); in
  `desktop/main.js` hÃ¤ngt alles an `GAME_DIR` (fremde Datei auÃŸerhalb â†’ blockiert, im Ordner â†’ BrÃ¼cke verweigert); gepackte `MIMO.exe`
  lÃ¤dt mit SAC an aus `<userData>\Spiel\â€¦`; Updater-Probe (lokaler Server) besteht alle FehlerfÃ¤lle inkl. Strom weg und RÃ¼ckfall.
- **Kein Spielcode geÃ¤ndert**, nichts im Release-Weg, `publish.ps1` unverÃ¤ndert. Probe-Code nur Scratchpad + lokal `Ausgaben/a-probe/`
  (SAC-Anleitung `LIESMICH.txt`, `sac-main.js`, `updater-probe.js`, TextentwÃ¼rfe redakteur `texte-entwurf.md`).
- **Befund nebenbei:** CodeIntegrity sperrt gelegentlich den ersten Start von `electron.exe` (Ereignis 3077, 08./09./17.12. je 1Ã—),
  der zweite Start lÃ¤uft â€“ unabhÃ¤ngig vom Auto-Update; vor 0.6-Release beobachten.
- FÃ¼r Teil 2 verbindlich: Liste code-pruefer (7 Punkte) + NachprÃ¼fung speicher-waechter (`maxFormat` melden, â€žbereitâ€œ nach `title.open()`,
  LÃ¼cke A `writeBackup` ohne FormatprÃ¼fung) â€“ beides im Konzept.
- `%LOCALAPPDATA%\MIMO-SAC-Probe` stammt aus meinem lokalen SAC-Lauf (kann gelÃ¶scht werden).
- **NÃ¤chster Schritt:** SAC-Spielertest des Nutzers (`Ausgaben/a-probe/LIESMICH.txt`) + Entscheidungen 1â€“7 im Konzept, dann T2
  (Bau Etappe A Teil 2 zwischen T2 und T3).

## 0.6 Etappe T1 Teil 2 â€“ 15.12.2026 (Commit â€ž0.6 Etappe T1 Teil 2: Turm spielbar (Kurve, Ebenen, Ãœbersicht, Rast)â€œ)
- **Lauf-ID entschieden:** Variante 1, streng (turm.md 6a/6i, Kopf von `js/systems/tower.js`). GLOBAL_FORMAT 1, Speicherformat 21.
- **Nacharbeiten Teil 1:** Speicher voll + Abbrechen â†’ nichts geschrieben, Titel (`window.location.reload()`); Desktop schreibt die
  Vorsicherungsdatei aus dem Rohtext ('file' nur bei exakt gleichem Inhalt); `saveManager.saveBoth()` (GerÃ¤t zuerst, dann Platz) fÃ¼r
  Start/Rast/Rast verlassen, RÃ¼ckrollen bei Fehlschlag (`lastError`, `failedRunId`, `saved`); RÃ¼ckfrage bei Rast-Lauf in anderem Platz;
  monotone Uhr (`clock`) hinter lastSeen; `isGameUrl` Laufwerksbuchstabe ohne GroÃŸ-/Kleinschreibung.
- **Zwei Tabs:** `_saveGlobal` ruft vor jedem Schreiben `mergeGlobal(gespeichert)` der Systeme auf (Turm: Versuche Minimum, offene
  fremde Lauf-ID bleibt, selbst beendete IDs `_ended` nie wieder). Grenze: zwei gleichzeitig *aktive* LÃ¤ufe in zwei Tabs â†’ der zuletzt
  schreibende gewinnt.
- **Kurve** `js/data/tower.js` (`curve`, `difficulties` 2/3 nicht wÃ¤hlbar, `zones` mit geliehenen Gegnern â€žbis T3/T4â€œ, `rules.floor`).
  **Ebenen** Ã¼ber `waves` (`mode 'floor'`, `enterFloors/nextFloor/idle/leaveFloors`, `composeFrom`, `scalingFor(wave, worldDef)`,
  Ãœberzeit `enemySystem.overtime`), geliehene Bosse `{ borrowed: true }` (keine TrophÃ¤e/Erstsieg/Freischaltung, Kategorie 'tower',
  Meisterschaft ruht). Ablauf/Sperren in `main.js` Block â€žTurm: Ablaufâ€œ (`towerPlace`, `towerLock`, `canOpenAs`). Ãœbersicht/Rast/
  Ergebnis `js/ui/towerMenu.js`, Zugang HUD ðŸ—¼ (nur Ãœbersicht) + Weltkarte, Aufgeben im PausenmenÃ¼.
- **Tests:** tower 35; Sammellauf der betroffenen Seiten grÃ¼n auÃŸer worlds-Leistungstest â€žSpielgefÃ¼hl auf Hochâ€œ (13â€“14 ms > 12 ms,
  Rechnerlast wie 09.12.; Hauptspiel-Zeichenpfad unverÃ¤ndert) â†’ vor â€žPatch hochladenâ€œ bei ruhigem Rechner wiederholen.
- **Bilder:** `Ausgaben/turm-t1/1â€¦7*.png` (Skript `bilder.js` Ã¼ber `Ausgaben/messung/shot.ps1`). **Teststand:**
  `Ausgaben/teststand-0.6-turm.mbsave` (Magier Stufe 100, Aeryx besiegt, Turm offen, 3 Versuche).
- **Bot-Probe:** `Ausgaben/messung/bot-0.6/tb1.js` + `runt.ps1` â†’ `out-turm/`. Magier direkt nach Aeryx (Profil C): tot auf Ebene 20
  (Boss), Ebenen 13â€“32 s aktiv. Voll-MIMO-Teststand: alle 100 Ebenen. Auswertung balance-analyst im Bericht.
- Weiter gilt: `patch/0.6` bis zum Release nur Ã¼ber â€žMIMO 0.6 Testâ€œ.
- **NÃ¤chster Schritt:** Spieltest des Nutzers (Teststand oben), dann A-Probe.
- **Spieltest T1 Teil 2 abgenommen** (Nutzer, 17.12.2026: â€ždas passt soâ€œ) â€“ EbenenlÃ¤nge und Rast-Rand bleiben, wie sie sind.

## 0.6 Etappe T1 Teil 1 â€“ 13.12.2026 (Commit â€ž0.6 Etappe T1 Teil 1: Schutz der SpielstÃ¤nde, Speicher-GrundgerÃ¼st Turmâ€œ)
- **Etappe S abgenommen** (Spieltest â€žalles gut soâ€œ), Krieger unverÃ¤ndert, T7-Eingang in `docs/balance-befund-0.6.md` â€žAbnahme Etappe Sâ€œ.
  Mess-Bot gesichert: `Ausgaben/messung/bot-0.6/` (+ `LIESMICH.txt`). WaldlÃ¤ufer-Patchnote berichtigt (â€žetwa 50â€“110 %â€œ, â€žzu den stÃ¤rkstenâ€œ).
- **Schutz zwei Linien:** `slots.ensurePre06Backup(slot)` legt vor dem ersten Schreiben je Platz den Rohtext (Format â‰¤ 19) unter
  `pre06Key` ab (`magierballerung.save[.N].pre06`, nie Ã¼berschrieben; pre04 unberÃ¼hrt). Aufrufe: `playSlot` (Speicher voll â†’ hold +
  Datei-Angebot des betroffenen Platzes) und `slots._withPre06` vor jedem Verwaltungs-Schreiben (Fehlschlag â†’ RÃ¼cknahme).
  Desktop: `Sicherungen/platz-N.vor-0.6.mbsave` Ã¼ber IPC `mimo:backup-once` (nur wenn fehlt). Spielstand-Verwaltung: Zeile
  â€žSicherung von vor 0.6â€œ mit Exportieren. HÃ¶heres Format nie still ersetzt (`saveManager._backupIsNewer`, `slots._backup`,
  `G.SaveFormat.versionOf`). Meldung neueres Format mit Update-Hinweis. `datenschutz.html` Abschnitt 5 ergÃ¤nzt.
- **Slice `tower`** (`js/systems/tower.js`, Werte `js/data/tower.js` nur `rules`), Format **21** (Migration 20 â†’ 21: `{ v: 1, unlocked }`).
  Platzteil + GerÃ¤testand (`attempts`, `lastSeen`, `best`, `runId`, `runSeq`); ZusammenfÃ¼hren: Versuche = Minimum (beide aufgeladen),
  lastSeen/Bestwerte = Maximum, `applyGlobal(null)` mit Platzkopie. Lauf lebt nach dem Laden nur in der Rast mit offener GerÃ¤te-ID und
  nicht Ã¤lterem `seq`. Nichts sichtbar, noch kein Aufrufer fÃ¼r Start/Rast (T1 Teil 2).
- **Tests:** neu `tests/tower.test.html` (19), Fixture `tests/fixtures/save-v0.5.1.js` (Format 19, aus `save-v0.4.js` mit der geholten
  0.5.1 erzeugt â€“ nie Ã¤ndern). `save`, `release`, `slots`, `title` ergÃ¤nzt. Gegenprobe 0.5.1: lehnt Format 21 ab (Platz gesperrt,
  nichts geschrieben), importiert die Vorsicherung in einen freien Platz (Format 19, spielbar).
- **Desktop-Probe** (Kopie von `%APPDATA%\MIMO` im Scratchpad): Vorsicherung = Rohtext, `platz-1.vor-0.6.mbsave` Format 19,
  echter Ordner vorher/nachher gleich (163 Dateien, Hash, Zeiten). Fund: `desktop/main.js isGameUrl` vergleicht `file:///c:` â‰ 
  `file:///C:` â†’ Start mit kleinem Laufwerksbuchstaben sperrt die BrÃ¼cke (Sicherungsdateien still aus). Nur gemeldet.
- **Offen â€“ Entscheidung des Nutzers:** Lauf-ID bei GerÃ¤t ohne Turm-GerÃ¤testand (neues GerÃ¤t / 0.5.1 schreibt den GerÃ¤testand ohne
  `tower`) â†’ zurzeit streng nach turm.md (Rast-Lauf tot). Wahl siehe Bericht.
- Weiter gilt: `patch/0.6` bis zum Release nur Ã¼ber â€žMIMO 0.6 Testâ€œ.
- **NÃ¤chster Schritt:** T1 Teil 2 (Kurve, Ebenen mit geliehenen Gegnern, Ãœbersicht, Rast) nach Entscheidung zur Lauf-ID.
## 0.6 Etappe S Teil 2b â€“ 13.12.2026 (Commit â€ž0.6 Etappe S Teil 2b: Mess-Bot mit Schlussstein, Klassen-Balanceâ€œ)
- **Test-VerknÃ¼pfung â€žMIMO 0.6 Testâ€œ** (Desktop): `desktop\verknuepfung-erstellen.ps1 -Test` â†’ ungepackte Version, ohne Konsole,
  `--profil=C:\Users\malte\AppData\Local\MIMO-Test`. GeprÃ¼ft: `%APPDATA%\MIMO` vorher/nachher identisch (163 Dateien, SHA-256, neueste
  Ã„nderung 09.12.2026 23:34). Alte â€žMIMO.lnkâ€œ (Desktop + StartmenÃ¼) zeigt auf einen gelÃ¶schten WinRAR-Temp-Ordner (nicht auf patch/0.6).
  **Bis T1: patch/0.6 nie mit echtem Profil** â€“ kein `npm start`, kein `desktop\dist\win-unpacked\MIMO.exe` (dort wirkt `--profil` nicht),
  keine Test-Exporte/`MIMO-Test\Sicherungen` (Format 20) in die 0.5.1. `docs/technik.md` Abschnitt 10/11.
- **Mess-Bot `mb5.js`** (gesichert in `Ausgaben/messung/bot-0.6/` mit `LIESMICH.txt`; `runk.ps1` Warteschlange, `agg5.ps1`, `aggq.ps1`):
  Ebene 6 wÃ¤hlbar (Schlussstein oder Ultimative), Schaden nach Quelle + Treffer je Salve, **zÃ¤hlt jetzt Dauerschaden** (S1/S2 nie â€“ Fund
  code-pruefer). Klassenvergleich mit der stÃ¤rksten Ebene-6-Wahl. Ein Job dauert Sekunden.
- **WaldlÃ¤ufer geÃ¤ndert** (Ursache: Grundangriff 80â€“95 % des Boss-Schadens, beide Pfeile treffen den Boss, Krit 86 % Ã— 4,26 durch
  Klasse + AusrÃ¼stung): Pfeilschuss Rang 3 â€žMehr Reichweite (+120)â€œ statt â€žZwei Pfeileâ€œ, Krit-Faktor 2,2 â†’ 1,6, Grundschaden 10 â†’ 9,
  Merkmal â€žHohe Krit-Chance (35 %)â€œ. Vorher Sturm 30/Aeryx/WÃ¤chter +51â€¦+110 %, nachher +15,4 % (Grenze, Rauschen) / +3 % / +10 %.
  Patchnotes Balance (CHANGELOG + patchnotes.js). Tests `abilities`/`game` lesen Werte aus den Daten.
- **Nicht geÃ¤ndert:** Krieger (mit Duellant Sturm 30 âˆ’7 %, Aeryx âˆ’3 % â†’ Entscheidung 3 greift nicht; neu: WÃ¤chter +19 %, MIMO +48/+55 %;
  gemessene Variante Duellant Ã—1,3 + Klingenwelle 1,3 erfÃ¼llt die Regel â€“ Nutzer entscheidet), Magier, Nekromant (WÃ¤chter/MIMO âˆ’29â€¦âˆ’39 %),
  BestienzÃ¤hmer (Aeryx +23 %), GeistfÃ¼chsin (WÃ¤chter âˆ’32 %, nach Spieltest). Alles in `docs/balance-befund-0.6.md` â€žErgebnis S Teil 2bâ€œ.
- Entscheidungen 13.12. eingetragen (Variante 1, M2-Nachzahlung, Randfall hinnehmen, Stufe III Siegel Ã—3 / ilvl +90).
- **NÃ¤chster Schritt:** Spieltest des Nutzers Ã¼ber â€žMIMO 0.6 Testâ€œ (WaldlÃ¤ufer + Krieger je 10 min Sturmgipfel; M2-PrÃ¤mie mit
  `Ausgaben/teststand-0.6-mimo-welle19-praemie.mbsave` inkl. Prestige-Probe), Entscheidung Krieger-Variante, danach **T1**.

## 0.6 Etappe S Teil 2 â€“ 10.12.2026 (Commit â€ž0.6 Etappe S Teil 2: MIMO-Beute (Klassen-Balance offen)â€œ)
- **M1:** MIMO-Gegenstandsstufe = 18 + 4Â·Welle (`worlds.js` `rewards.itemLevelPerWave`, `waves.js` `scalingFor`); andere Welten unverÃ¤ndert.
- **M2:** einmalige Wellen-PrÃ¤mie (`rewards.wavePrize`: ab Welle 20 alle 10, MIMO-Teil + Welle Ã— 1.500 GlÃ¼glÃ¼, direkt ins Inventar, Banner),
  `WorldSystem.claimWavePrizes` aus `onWaveComplete`; Speicherfeld `worlds.prizeWaves`, **Format 20** (Migration 19 â†’ 20). Bleibt bei
  Prestige (`worlds.reset({ keepPrizes: true })`) und â€žZurÃ¼cksetzenâ€œ (`saveManager._resetSystems(opts)`); Import/neuer Platz eigene Werte.
  Bestand: offene PrÃ¤mien â‰¤ abgeschlossener Welle werden beim nÃ¤chsten MIMO-Wellenabschluss nachgezahlt. Weltkarte zeigt Zeile â€žWellen-PrÃ¤mieâ€œ.
  Bekannter Randfall (speicher-waechter, nur dokumentiert): â€žZurÃ¼cksetzenâ€œ eines gesperrten/kaputten Platzes gibt die PrÃ¤mien erneut.
- **Klassenwerte NICHT geÃ¤ndert:** Keine WaldlÃ¤ufer-Variante (damage 9/8/7/6, SturmkÃ¶cher every 7, Kombinationen) bringt Sturm 30/Aeryx/WÃ¤chter
  ins Band; Krieger 36/38 lÃ¤sst Aeryx bei âˆ’18 %. **MesslÃ¼cke:** Der Bot nimmt nie einen Schlussstein (Talentstufe 6) â†’ SturmkÃ¶cher im Bot
  wirkungslos, gilt fÃ¼r alle Klassen. Tabellen in `docs/balance-befund-0.6.md` â€žErgebnis S Teil 2â€œ, Nekromant-Diener-Anteil ebenda (Boss 4â€“14 %).
  Bot/Varianten: Scratchpad `â€¦\s\093950327276\scratchpad\s2` (g-<variante>, runv.ps1, mb3.js; flÃ¼chtig), Bot-Grundlage weiter `â€¦\s\241149062654\â€¦\s1-klassen\mb2.js`.
- `docs/turm.md`: Kurve ohne Obergrenze, **Schwierigkeitsstufen II + III** (6b, Startwerte), keine TrophÃ¤en + Erstsieg einmalig (6f), Slice `tower`
  mit `tier`/`unlockedTiers`/`best` je Klasse und Stufe/`firstClears`, **Turm-Migration jetzt 20 â†’ 21** (6i), â€žSchutz zwei Linienâ€œ gilt ab Format 20,
  Prestige-Plan P4 + P1 + P3 + V2/P6 (6l).
- Patchnotes 0.6: M1 (Balance), M2 (Neu). Tests: 286/286 (balance, classes, talents, worlds, items, release, save, patchnotes, slots, quests, mastery, polish).
- Teststand: `Ausgaben/teststand-0.6-mimo-welle19-praemie.mbsave` (Magier, MIMO Welle 19, PrÃ¤mien leer).
- **NÃ¤chster Schritt:** Nutzer entscheidet WaldlÃ¤ufer/Krieger (Optionen im Bericht S2), dann ggf. Werte + Patchnotes; Spieltest des Nutzers;
  danach **T1** (inkl. â€žSchutz zwei Linienâ€œ fÃ¼r Format â‰¥ 20 vor dem Release).

## 0.6 Etappe S Teil 1 â€“ erledigt 10.12.2026 (Commit â€ž0.6 Etappe S Teil 1: Balance-Messung und turm.md-Entscheidungenâ€œ)
- **docs/turm.md freigegeben:** Teil C alle 14 Empfehlungen, **Frage 5 = echte Figur** (Stufe, Talente, normale AusrÃ¼stung; kein zweiter
  Satz, keine Lauf-Stufe; Turm-Loot ins normale Inventar) + **Lauf-ID im GerÃ¤testand** (T1, mit Test). 6a/6b angepasst, Rest unverÃ¤ndert
  (Stellen mit â€žTurm-AusrÃ¼stungssatzâ€œ/â€žilvl 30 + nâ€œ in 6f/6g/6l in T3/T6/T7 angleichen).
- **docs/balance-befund-0.6.md** (kein Spielwert geÃ¤ndert): Kurzfassung + 11 Entscheidungsfragen vorn, dann zwei Teilberichte. Kern:
  WaldlÃ¤ufer +35â€¦+148 % Ã¼ber dem Median (einziger echter AusreiÃŸer), Krieger knapp darunter (Sturm 30/Aeryx âˆ’20/âˆ’18 %), Nekromant/
  FÃ¼chsin in MIMO darunter; WÃ¤chter 0/12 fÃ¼r vier Klassen = BosshÃ¤rte gegen den Bot. Stufen-Frage: AusrÃ¼stung dominiert, Stufen-Bonus
  nicht Ã¤ndern, keine Stufen-Kopplung, Kurve 6b behalten (Formel ohne Obergrenze), Turm-Bosse ohne TrophÃ¤en. MIMO-Beute M1/M2,
  Prestige P4/P1/P3 + V2/P6.
- Bot: Kopien von `mb.js` (0.5 E, liegt im alten Scratchpad `â€¦\s\772258908928\scratchpad`) als `mb2/mb3/mb4.js` im Scratchpad dieser
  Sitzung (`â€¦\s\241149062654\scratchpad\s1-klassen`, `s1-stufen`; flÃ¼chtig). Profile C/D/E siehe Befund.
- **NÃ¤chster Schritt:** Nutzer entscheidet die 11 Fragen in `docs/balance-befund-0.6.md` â†’ **S Teil 2** (Werte umsetzen + Nachmessung,
  Patchnotes Balance, Tests `-Only balance,classes`), danach T1.

## 0.6 Etappe 0 â€“ erledigt 10.12.2026 (Commit â€ž0.6 Etappe 0: Bestandsaufnahme und Umsetzungsplan Turmâ€œ)
- **Neuer Umfang 0.6** (Plan `docs/patch-0.6-plan.md`, freigegeben 10.12.2026): nur **â€žDer Turm der 100 PrÃ¼fungenâ€œ + Spiel-Balance**
  (inkl. Endspiel/Prestige) + Auto-Update der Spieldateien (Etappe A). Etappen 0, S, T1â€“T7, A, F. Idee wortgetreu `docs/turm-idee-nutzer.md`.
- Ãœberschrift `## 0.6 (in Arbeit) â€“ Der Turm der 100 PrÃ¼fungen` in CHANGELOG.md + `title` in patchnotes.js (Test patchnotes 11/11).
- Roadmap neu geordnet (0.6 Turm + Balance + Auto-Update, 0.7 Visual-Overhaul 1+2 + Steam-Integration + Shopseite + UI-GrÃ¶ÃŸe + Kleinkram,
  0.8 Paladin + erster Dungeon, 0.9 KlingentÃ¤nzerin + Demo, Feinschliff/Beta â†’ 1.0), Klassen-Tabelle, Zeitplan in beschluss-turm-dungeons.md.
  Steamworks-Konto: Nutzer in der Woche ab 14.12.2026.
- **FormatprÃ¼fung zwei Linien** (Wegwerf-Probe im Scratchpad, Fixture 0.2 â†’ Format 19 â†’ auf 20 gesetzt, nichts committet; speicher-waechter
  bestÃ¤tigt): Import `.mbsave` Format 20 in 0.5.1 â†’ abgelehnt (â€žneuere Spielversion (Format 20, unterstÃ¼tzt bis 19)â€œ), nichts geÃ¤ndert.
  Start mit Format 20 im Platz â†’ Status `newer`, Platz gesperrt, kein Autosave/SchlieÃŸen-Speichern, Sicherung + neuerer GerÃ¤testand
  unberÃ¼hrt, kein `saved` â†’ Desktop schreibt keine Sicherungsdatei. **Einzige LÃ¼cke:** zweimal bewusst â€žNeu beginnenâ€œ/Import im gesperrten
  Platz ersetzt die Format-20-Sicherung (localStorage) bzw. `Sicherungen/platz-N.mbsave`. Kein Hotfix nÃ¶tig; Schutz in T1 (docs/turm.md 6i).
- **npm (desktop/):** 12 Audit-Meldungen (11 mittel, 1 hoch: `tar` 7.5.24 Ã¼ber app-builder-lib/node-gyp; minimatch, rimraf, temp,
  electron-winstaller) â€“ alle nur in der Bauwerkzeug-Kette von electron-builder 26.18.0, nicht im ZIP. `npm audit fix` Ã¤ndert nichts
  (0 Ã„nderungen mÃ¶glich), nur `--force` mit RÃ¼ckstufung auf electron-builder 25 â†’ **nicht gemacht**, bei jedem Release `npm audit` prÃ¼fen,
  auf ein electron-builder-Update mit tar â‰¥ 8.0.2 warten. Installationsskript-Warnung: `allowScripts {"electron-winstaller": false}` in
  desktop/package.json beseitigt sie; Probe-Build: MIMO.exe = electron.exe = `$electronExeSha256` (31AD458Eâ€¦), aber das Feld landet in
  `resources/app/package.json` im ZIP â†’ zurÃ¼ckgenommen (package.json + Lockfile wieder wie vorher), Vorschlag: mit dem 0.6-Build einbauen.
  Achtung: `npm install-scripts deny â€¦ --dry-run` schreibt trotzdem (npm 11.21.3)! `desktop/dist` enthÃ¤lt jetzt den Probe-Build
  (wird von `-DesktopRelease` ohnehin gelÃ¶scht und neu gebaut).
- **docs/turm.md** (neu): Teil A Bestandsaufnahme je System (wiederverwenden/erweitern/neu), Teil B Umsetzungsplan 6aâ€“6l (Hardcore +
  Rast, Kurve, Steckbriefe, 40 Gegner, 10 Bosse, Loot/Siegel, Shop, Ãœbersicht, Slice `tower` + Migration 19 â†’ 20, Zeichenhilfen, Risiken,
  Endspiel V1â€“V3), Teil C 14 Entscheidungsfragen mit Empfehlung. Wichtiger Fund: **kein Hindernis-/Kollisionssystem** vorhanden (T2).
- **NÃ¤chster Schritt:** Nutzer beantwortet Teil C von docs/turm.md (Freigabe). Danach Etappe S (Spiel-Balance Hauptspiel) bzw. T1
  (GrundgerÃ¼st + Slice tower + Migration 19 â†’ 20 + Schutz zwei Linien). Etappe A: Probe nach T1, Bau zwischen T2 und T3 (Vorschlag).

## 0.6 â€“ begonnen (09.12.2026)
- `$devBranch = 'patch/0.6'` (publish.ps1), `## 0.6 (in Arbeit) â€“ Turm` in CHANGELOG.md + leerer Eintrag in patchnotes.js (Titel â€žTurmâ€œ
  vorlÃ¤ufig nach Roadmap, frei Ã¤nderbar). `G.VERSION` und `desktop/package.json` bleiben 0.5.1 bis zum Release 0.6.
- Ab jetzt nur noch Desktop-Releases (`-DesktopRelease -Tag v0.6` â†’ Vorabversion â†’ Nutzer testet â†’ `-Promote`). Browser nur Hotfixes
  Ã¼ber `patch/0.5.Z` + `-FetchMain` (CLAUDE.md). `main` = `web-v0.5.1` (1a6318f).
- (erledigt 10.12.2026: Plan 0.6 neu gefasst, siehe oben)
- Offen/Kann: npm 11 warnt â€žinstall-scripts not yet covered by allowScriptsâ€œ (electron-winstaller, nicht gebraucht) und 12 npm-audit-
  Meldungen in desktop/ (Build-Werkzeuge, nicht im ZIP-Spielcode) â€“ bei 0.6 einmal ansehen. Warnungsbild fÃ¼r download.html: beim
  Nutzer kam keine Windows-Warnung (SAC an), `<figure id="warning-picture" hidden>` bleibt versteckt, Text bleibt.

## 0.5.1 Etappe D â€“ âœ” verÃ¶ffentlicht 09.12.2026
- Desktop: Release `v0.5.1` (Tag auf e9915b2), Vorabversion vom Nutzer aus dem Netz getestet (SAC an, keine Warnung, Spielstand,
  VerknÃ¼pfungen, RÃ¼ckfrage Beenden) â†’ `-Promote`. Direkt-Link `releases/latest/download/MIMO-windows.zip` liefert 200 (137,2 MB),
  ZIP-SHA-256 f514424974ae431f8ae55e646e7c3d32bbce052a2203a871659972748ca8d271.
- Browser: `-Release -Branch patch/0.5.1 -Tag web-v0.5.1` â†’ main 1a6318f. Live geprÃ¼ft (Edge headless, frisches Profil, per DevTools-
  Protokoll): G.VERSION 0.5.1, Hinweis-Fenster mit neuem Satz, Knopf `#title-desktop`, download.html/Datenschutz/Impressum 200,
  echter 0.2-Spielstand lÃ¤dt (BestienzÃ¤hmer 30, Welle 18). web-v-Tags stÃ¶ren den Update-Hinweis nicht (`releases/latest` kennt nur
  echte Releases, Vorabversionen/EntwÃ¼rfe werden ignoriert, desktop/main.js:196).
- Tests alle Seiten 630/630, speicher-waechter OK (Format 19), redakteur OK, code-pruefer OK (publish.ps1-Aufrufe). Etappe C abgenommen.
- `G.VERSION` 0.5.1, Datum 09.12.2026 in patchnotes.js/CHANGELOG.md, Roadmap â€žRelease lÃ¤uftâ€œ. â€žJaâ€œ des Nutzers am 09.12.2026.
- Satz auf Wunsch des Nutzers geÃ¤ndert (patchnotes, CHANGELOG, `desktopHint.text`, download.html): â€žDie Browser-Version bleibt dauerhaft
  spielbar, bekommt aber nur noch Fehlerbehebungen. Neue Inhalte gibt es ab 0.6 nur in der kostenlosen Desktop-Version fÃ¼r Windows.â€œ
- 1. Release-Lauf brach ab (nichts verÃ¶ffentlicht): Electron 45 hat kein `postinstall` mehr, nach `npm ci` fehlte `electron/dist/electron.exe`.
  Korrektur (Nutzer-â€žJaâ€œ): `publish.ps1` holt sie per `node node_modules/electron/install.js` nach; Konstante `$electronExeSha256`
  (31AD458Eâ€¦1B035F32, Electron 45.6.1) â€“ weicht electron.exe ab â†’ Abbruch â€žNeue Electron-Version â€¦â€œ. Doku technik.md 10. code-pruefer OK.
- Ablauf: Commit â€ž0.5.1: Desktop-Version zum Downloadâ€œ â†’ `-DesktopRelease -Tag v0.5.1` (Vorabversion) â†’ Nutzer testet ZIP aus dem Netz
  (SAC an) â†’ `-Promote` â†’ ggf. Warnungsbild in download.html â†’ Browser `-Release -Branch patch/0.5.1 -Tag web-v0.5.1` â†’ patch/0.6.

## 0.5.1 Etappe C â€“ vom Nutzer abgenommen (09.12.2026, Commit â€ž0.5.1 Etappe C: Download-Hinweis, Download-Seite, Datenschutzâ€œ)
- **Browser-Hinweis** `js/ui/desktopHint.js` (`G.DesktopHint`, nur `G.platform === 'web'`): beim Ã–ffnen des Titels einmal `confirmDialog`
  (â€žDesktop-Version fÃ¼r Windowsâ€œ, Goldknopf â€žDesktop-Versionâ€œ / â€žSpÃ¤terâ€œ; Handy/Tablet = nur grober Zeiger: â€žNur fÃ¼r Windows-PC â€¦â€œ,
  â€žWeiterspielenâ€œ / â€žMehr erfahrenâ€œ), nicht wÃ¤hrend eines Umzugs, in iframes (Testseiten) nur Ã¼ber `offer()`. Danach dauerhaft Titel-Knopf
  `#title-desktop` (`data-platform="web"`, Symbol `menuDesktop`, Handy-Rasterzeile `m5` â€“ teilt sie mit `#title-quit` der Desktop-Version)
  â†’ `G.downloadPage` = `download.html` (config.js) im neuen Tab. â€žGesehenâ€œ = Feld `desktopHint` im Slice `patchnotes` (fehlt â†’ nicht gesehen,
  true bleibt true, auch Ã¼ber `applyGlobal`; Format 19, speicher-waechter OK). Texte `desktopHint.*` (de.js).
- **`download.html`** (neu): Warum Desktop, groÃŸer Knopf **Direkt-Download** `â€¦/releases/latest/download/MIMO-windows.zip`, Schritte (Alle
  extrahieren, C:\Spiele\MIMO, MIMO.exe, VerknÃ¼pfungen), Windows-Warnung â€žWeitere Informationen â†’ Trotzdem ausfÃ¼hrenâ€œ + **verstecktes Bild**
  `<figure id="warning-picture" hidden>` â†’ in Etappe D `assets/download-windows-warnung.png` ablegen und `hidden` entfernen; Spielstand
  mitnehmen, neue Version, Entfernen, Systemanforderungen, nur von mimofantasy.de/GitHub, PrÃ¼fsumme. Ohne Fremd-Einbindungen.
- **`publish.ps1`:** fester Anhang-Name `$desktopAsset = 'MIMO-windows.zip'` (+ `.sha256.txt`). Lokal bleibt `desktop/dist/MIMO-<SemVer>-windows.zip`;
  vor dem Upload Kopie nach `%TEMP%\mimo-publish\upload-<Tag>\` (Hash-Vergleich); `-Promote` prÃ¼ft die festen Namen. Direkt-Link liefert 404,
  bis das erste Release freigegeben ist (deshalb Reihenfolge Desktop â†’ `-Promote` â†’ Browser). Doku: technik.md 10, CLAUDE.md (Desktop-Zeile).
- **Datenschutz** neuer Punkt 7 â€žDesktop-Versionâ€œ (Download Ã¼ber GitHub; Update-Abfrage api.github.com, nur IP/Zeit, Kennung â€žMIMO-Desktopâ€œ,
  **keine Programmversion** â€“ im Code geprÃ¼ft, Plan hatte â€žProgrammversionâ€œ â€“, abschaltbar, lit. f; lokal %APPDATA%\MIMO; sonst keine
  Verbindungen), Nummern 8â€“12 verschoben, Satz in Punkt 2 auf â€žGerÃ¤tâ€œ erweitert, Stand 9. Dezember 2026. **Impressum:** Abschnitt â€žDesktop-Versionâ€œ.
- Patchnotes 0.5.1: 2 Ã— Neu (Download-Seite, Hinweis im Browser), 1 Ã— Verbesserungen (Datenschutz/Impressum), `short` neu.
- Test â€žDesktop-Hinweisâ€œ in `title.test` (Symbolzahl Titel jetzt 5). Tests 171/171 (title, game, save, release, controls, i18n, patchnotes, slots).
  Bilder `Ausgaben/0.5.1-c-*.png` (Fenster, Knopf, Handy-Hinweis, Handy-Titel, download.html Desktop/schmal je oben + Mitte), selbst geprÃ¼ft.
- Team: code-pruefer kein Muss (Kann: alte Vorabversion mit versioniertem Namen wÃ¼rde bei -Promote â€žUnerwartete AnhÃ¤ngeâ€œ melden â€“ gibt es
  nicht); speicher-waechter OK; art-director kein Muss (umgesetzt: kÃ¼rzere Knopf-/Hinweistexte); redakteur 2 Muss im Datenschutz umgesetzt.
- **Kann/offen:** graue Kleinzeile unter dem Download-Knopf etwas heller; `deserialize(null)` im Patchnotes-Slice robuster (war schon so).
- **NÃ¤chster Schritt:** Abnahme durch den Nutzer (index.html lokal Ã¶ffnen â†’ Fenster, Knopf, download.html), dann Etappe D (Prompt im Plan).

## 0.5.1 Etappe B â€“ vom Nutzer abgenommen (09.12.2026; Commits â€žâ€¦ Teil 1 â€¦â€œ 369e240 und â€ž0.5.1 Etappe B Teil 2: ZIP mit unverÃ¤nderter Electron-Datei, Update-Hinweisâ€œ)
- **Befund Teil 1:** Smart App Control (beim Nutzer an) blockiert den unsignierten NSIS-Installer und jede verÃ¤nderte `MIMO.exe`
  (CodeIntegrity 3077, kein â€žTrotzdem ausfÃ¼hrenâ€œ). **Entscheidung Nutzer 09.12.2026:** kostenlos, keine Signatur, SAC nicht ausschalten.
- **Probe Teil 2 bestanden:** electron-builder `win.target zip`, `signAndEditExecutable: false`, **`asar: false`** (mit asar schreibt
  electron-builder die asar-PrÃ¼fsumme in die Exe!) â†’ `MIMO.exe` SHA-256 = `electron.exe` 45.6.1 (`31AD458Eâ€¦1B035F32`); entpackt
  auÃŸerhalb des Projekts startet sie mit SAC an. Diese drei Schalter + appId/productName stehen als NIE Ã„NDERN in technik.md 10 und
  werden von `publish.ps1 -DesktopRelease` geprÃ¼ft (dort auch Hash-Vergleich vor dem VerÃ¶ffentlichen).
- **Gebaut:** NSIS + electron-updater entfernt. ZIP `desktop/dist/MIMO-0.5.1-windows.zip` (137,2 MB, entpackt 313,1 MB; Spiel unter
  `resources/game`, Hauptprozess `resources/app`). Erster Start: Frage â€žVerknÃ¼pfungen anlegen?â€œ (`shell.writeShortcutLink`, Desktop +
  StartmenÃ¼, `icon.ico`, Antwort in `userData/einrichtung.json`, Knopf in den Einstellungen). Versionshinweis: Hauptprozess fragt einmal pro
  Start GitHub `releases/latest` von mimo (eigene Session, 10 s, nur wenn Einstellung `autoUpdate` an), bei neuerer Version
  `js/ui/updateNotice.js` (confirmDialog, nur Titel/PausenmenÃ¼) mit Knopf â€žZum Downloadâ€œ â†’ fest `https://mimofantasy.de/download.html`
  (Seite kommt in Etappe C!). `confirmDialog` neue Option `primary` (Gold, art-director). RÃ¼ckfrage Beenden, `fenster.json`, Mitwirkende
  Electron/Chromium (nur Desktop), Einstellung (Format 19) wie in Teil 1. `publish.ps1 -DesktopRelease`: ZIP + `.sha256.txt`, `-Promote`
  prÃ¼ft genau diese zwei AnhÃ¤nge und den GitHub-Digest. Doku: technik.md 10, CLAUDE.md (Desktop-Release), Roadmap (0.5.1 ZIP, 0.6
  Auto-Update der Spieldateien, 0.7 Signatur neu bewerten). Patchnotes 0.5.1 angepasst (redakteur).
- **Test auf dem Rechner des Nutzers (SAC an):** entpackt + gestartet, Spielstand der alten Test-Version da (gleicher `%APPDATA%\MIMO`);
  VerknÃ¼pfungen angelegt, Start darÃ¼ber; `.mbsave`-Import in freien Platz 2 (danach wieder geleert); Ordner gelÃ¶scht â†’ neu entpackt â†’
  Spielstand da; Versionshinweis Ã¼ber lokale Testantwort (v0.5.2), Einstellung aus â†’ keine Anfrage. Test-Umleitung danach entfernt
  (ZIP neu gebaut, geprÃ¼ft). Bilder `Ausgaben/0.5.1-b2-*.png`. Tests 170/170. Team: code-pruefer/speicher-waechter/art-director kein Muss.
- AufgerÃ¤umt: Test-Ordner gelÃ¶scht, alte Test-VerknÃ¼pfung `MIMO.lnk` (dev-Electron) zurÃ¼ckgelegt, StartmenÃ¼-Eintrag und
  `einrichtung.json` entfernt (Nutzer erlebt den ersten Start selbst). Sicherung des Desktop-Spielstands weiter in
  `Ausgaben/0.5.1-b-sicherung-appdata-MIMO/` (nicht gebraucht).
- **Offen/Hinweise:** Etappe D: Download aus dem Netz (Internet-Markierung) mit SAC selbst testen (Pflicht). `download.html` (Etappe C)
  muss es geben, bevor ein Hinweis Spieler erreicht. Kann-VorschlÃ¤ge: dunkle Titelleiste (0.6), Fokusring violett laut Stilblatt,
  goldene Haarlinie am Dialog, Hinweis im Text â€žnach dem Verschieben VerknÃ¼pfung neu anlegenâ€œ. Jede neue Electron-Version einmal mit SAC prÃ¼fen.
- **NÃ¤chster Schritt:** Abnahme durch den Nutzer (ZIP selbst entpacken und testen), dann Etappe C (Browser: Hinweis, Download-Seite, Rechtliches).

## 0.5.1 Etappe A â€“ vom Nutzer abgenommen (09.12.2026, Commit â€ž0.5.1 Etappe A: publish.ps1 Release-Modell Browser/Desktopâ€œ)
- Konzept aâ€“e vom Nutzer freigegeben und gebaut. **`publish.ps1`:** `$devBranch = 'patch/0.5.1'`, `$browserLine = '0.5'`. Schalter-Ausschluss ganz
  oben; `-Release` nur mit `-Branch patch/0.5.Z` + Tag `web-v0.5.Z` (prÃ¼ft online G.VERSION/CHANGELOG/package.json; Arbeitsbranch nur, wenn
  Desktop-Release `v<Version>` freigegeben ist und auf demselben Commit steht); `-TagOnly` nur `web-v0.5.Z`; Versionsschutz der Quelle fÃ¼r
  jeden Upload (ganzer Ordner â†” CHANGELOG-Ãœberschrift, `patch/0.5.*` nur aus 0.5.x-Quelle); `-DesktopRelease -Tag vX.Y` (alle PrÃ¼fungen
  auch bei `-DryRun`, Bau `npm ci` + `npx --no-install electron-builder`, `gh release create --prerelease --target <SHA>`, Wiederaufnahme
  per `--clobber`) und `-Promote` (prÃ¼ft AnhÃ¤nge, `latest.yml`, Ziel-SHA); **neu `-FetchMain <Ordner> [-Tag web-vâ€¦|v0.0â€¦v0.5]`** (Live-Stand
  in leeren Ordner auÃŸerhalb des Projekts, nur lesen â†’ `-Source` fÃ¼r Browser-Hotfixes). `-MovePage` mit eigener Variable `$moveRepo`.
  Hotfix-Branch: `-Delete` nur noch mit `-Files` (vorher ging dabei der ganze Ordner mit).
- **CLAUDE.md** Release-Regeln durch Entwurf e ersetzt (zwei Linien, Ablauf je Fall, Ausnahme 0.5.1, Rollback je Fall). **technik.md**
  Abschnitt 10 = Anleitung (Schalter-Tabelle), Abschnitt 11 Node-Satz korrigiert (Node 26 ist installiert).
- DryRun-Proben alle wie erwartet (Tabelle im Chat 09.12.2026). Download-Weg von `-FetchMain` separat getestet (v0.5 = 208 Dateien).
- Team: code-pruefer 7/7 Muss OK, F1 (Arbeitsbranch nach main) abgesichert statt gesperrt (= Ausnahme 0.5.1), F3â€“F5 umgesetzt â†’ Commit
  freigegeben; redakteur 3 Klarstellungen (Rollback-Ziel, -Delete-Satz); tester patchnotes 11/11, release 30/30.
- Offen/Hinweise: `-DesktopRelease` scheitert bis Etappe B an Version/Datum und fehlendem electron-builder (gewollt). BestÃ¤tigung, dass
  reine Tags den Updater nicht stÃ¶ren, erst beim ersten echten Release (Etappe D). Vorschlag redakteur: â€žpatch/0.6 heute 1 Doku-Commit
  vor mainâ€œ in technik.md datieren/streichen.
- **NÃ¤chster Schritt:** Etappe B (Installer, electron-builder in `desktop/package.json`, artifactName ohne Leerzeichen, Updater, Einstellung).

## 0.5.1 Etappe 0 â€“ FERTIG (09.12.2026, Details aâ€“e freigegeben und in Etappe A gebaut)
- 0.5 lÃ¤uft live gut: Spieltest aller 6 Klassen vom Nutzer erledigt (â€žpasst allesâ€œ). Fixture `save-v0.3-nutzer.js` **entfÃ¤llt**
  (ersetzt durch die echten Mitspieler-StÃ¤nde `save-v0.3.js` und `save-v0.4.js`). Beide offenen Punkte aus 0.5 sind damit geschlossen.
- `CLAUDE.md`: live 0.5 (Tag `v0.5`, 09.12.2026), Arbeitsbranch `patch/0.6`, Rollback-Ziel `v0.5`. Release-Regeln sonst unverÃ¤ndert.
- `CHANGELOG.md` + `patchnotes.js`: â€ž## 0.5.1 (in Arbeit) â€“ Desktop-Versionâ€œ (leer; Titel ist Arbeitstitel â€“ der Test verlangt einen Titel).
- **Konzept Release-Modell** in `docs/technik.md` Abschnitt 10 (â€žRelease-Modell ab 0.5.1â€œ): Tabelle, Entscheidungen 1â€“4, Tags
  (Desktop `vX.Y`, Browser `web-v0.5.Z`), a) `patch/0.5.1` als `$devBranch` mit Ordner-Upload + CHANGELOG-SchutzprÃ¼fung, b) `-Release`
  nur aus `patch/0.5.x`, c) `-DesktopRelease` (Vorabversion â†’ `-Promote`), d) 0.6 erst nach Release 0.5.1, e) Entwurf CLAUDE.md-Regeln
  (**nicht** Ã¼bernommen).
- Online: `patch/0.6` existiert (1 Doku-Commit vor `main`, bleibt stehen, wird beim ersten 0.6-Upload inhaltlich angeglichen).
  Etappe 0 liegt auf **`patch/0.5.1`** (neu von `main`, hochgeladen mit `-Files`, ohne Skript-Umbau).
- Team: redakteur ok (Titel ergÃ¤nzt, Test verlangt einen), tester patchnotes 11/11, code-pruefer 7 Muss-Punkte â†’ ins Konzept als Pflicht
  fÃ¼r Etappe A Ã¼bernommen. **Wichtig bis zum Umbau: kein `publish.ps1 -Release`** (ohne `-Branch` wÃ¼rde es `patch/0.6` nach `main` mergen).
- **NÃ¤chster Schritt:** Freigabe der Details aâ€“e durch den Nutzer â†’ Etappe A (`publish.ps1` umbauen, Regeln in CLAUDE.md Ã¼bernehmen).

## Release 0.5 â€“ VERÃ–FFENTLICHT (09.12.2026)
- `patch/0.5` â†’ `main` gemergt (Commit f9703b8), Tag `v0.5`. Davor Upload â€žRelease 0.5: Version und Datumâ€œ (3581190): `G.VERSION` 0.5,
  Datum 09.12.2026 in patchnotes.js + CHANGELOG.md. Rollback-Ziel jetzt `v0.5` (davor `v0.4`).
- Tests vor Release: 629/629 grÃ¼n (worlds-Leistungstest im Volllauf einmal 12,03 > 12 ms, einzeln wiederholt grÃ¼n â€“ Messrauschen unter Last).
- Neuer Arbeitsbranch: **`patch/0.6`** (patch/X.Y.Z gilt in publish.ps1 als Hotfix-Branch â€“ 0.5.1 bei Bedarf als Hotfix mit -Files; `$devBranch` in publish.ps1; wird beim ersten Upload aus main angelegt). Roadmap 0.5 auf âœ” gesetzt.
- ~~Noch offen aus 0.5: Spieltest aller 6 Klassen, Fixture `save-v0.3-nutzer.js`~~ â†’ erledigt bzw. entfallen (siehe 0.5.1 Etappe 0).

## Agenten-Team eingerichtet (04.12.2026)
Sieben Agenten in `.claude/agents/` (tester, code-pruefer, speicher-waechter, balance-analyst, redakteur, art-director mit
Web-Recherche zu RPG/Roguelike/Branche, daten-designer). Ablauf: `docs/technik.md` Abschnitt 11. Werden erst nach Neustart der Sitzung geladen.

## SPERRE fÃ¼r 0.4 aufgehoben (04.12.2026)
Zitat des Nutzers: â€žLass uns 0.4 ohne den weit gespielten Spielstand hochladen, 0.4 macht viel mehr SpaÃŸ fÃ¼r alle â€“ lass das bei
0.5 mitmachen.â€œ â†’ **FÃ¼r 0.5:** Test mit dem weit gespielten echten Spielstand (Fixture `save-v0.3-nutzer.js`, auch in `docs/roadmap.md`).
Ersatz-Absicherung: `release.test` lÃ¤dt den kÃ¼nstlichen Stand (Format 13, MIMO-Dimension Welle 17, MIMO-AusrÃ¼stung, 6 Endbosse) und
prÃ¼ft Welt, Welle, TrophÃ¤en, AusrÃ¼stung und jedes Item (LegendÃ¤r/MIMO).

## Stand
- Live: **0.5 â€žMondschweifâ€œ** seit 09.12.2026 (Tag `v0.5`, Merge f9703b8). Davor **0.4 â€žSturmgipfelâ€œ** unter **https://mimofantasy.de/** (Repository `maltebudach99-prog/mimo`, Tag `v0.4`, Merge b58fc3e,
  verÃ¶ffentlicht 04.12.2026; im Browser geprÃ¼ft: Version 0.4, Titelbildschirm lÃ¤dt). Davor 0.3.3 (Tag `v0.3.3`) = Rollback-Ziel.
  HTTPS erzwungen, `www` leitet um. Impressum, DatenschutzerklÃ¤rung und Kontaktformular (Formdall) sind live.
- Altes Repository `magierballerung` = Umzugsseite (Spielstand-Ãœbergabe per Adress-Fragment, keine Custom Domain!).
  Bleibt einige Monate, danach **nur mit Zustimmung des Nutzers archivieren** (nicht lÃ¶schen).
- Arbeitsbranch: **`patch/0.5.1`** in `mimo` (`$devBranch` in `publish.ps1`); nach Release 0.5.1 â†’ `patch/0.6`. `patch/0.5` ist erledigt.
- Speicherformat `CURRENT_VERSION` 19 (live: 19; 18 = Entfesselte-Statistik, 19 = MIMO-Bestandsschutz); Fixtures `tests/fixtures/save-v0.0.js`, `-v0.1.js`, `-v0.2.js`,
  `-v0.3-kuenstlich.js`, `-v0.3.js` (echt, Mitspieler 0.3.3), `-v0.4.js` (echt, Mitspieler 0.4) (nie Ã¤ndern)
- Tests: 24 Seiten (neu: controls); nach D Teil 1 grÃ¼n: enemies, balance, worlds, i18n, polish, allies, classes, talentblocks, game,
  patchnotes; nach Etappe B Teil 2 grÃ¼n: controls, title, i18n, game, polish, items, crafting, shop, quests, abilities, talents, release, save, patchnotes; davor (talents, talenttrees, talentblocks, abilities, classes, allies,
  release, save, slots, title, umzug, i18n, game, mastery, polish, patchnotes). Alle Seiten erst vor â€žPatch hochladenâ€œ
- `Ausgaben/` = lokale Arbeitsnotizen des Nutzers, `entwurf/` = unfertige Seiten: beide nie hochladen (in
  `publish.ps1` ausgeschlossen), `Ausgaben/` nie lÃ¶schen

## Beschluss Mobil (03.12.2026)
**Voller Fokus auf Mobil kommt erst mit der App nach 1.0.** Bis dahin kein Handy-Feinschliff und keine Handy-Testpunkte fÃ¼r 0.4.
Touch muss aber weiter funktionieren (nichts verschlechtern). Aus B Teil 2 entfiel damit Punkt 4 (Handy quer: Meldungen Ã¼ber â€žWelle
geschafft!â€œ); nicht gebaut.

## Etappe E Teil 2 â€“ FERTIG (09.12.2026, Commit â€ž0.5 Etappe E Teil 2: MIMO ab Sturmgipfel Welle 30, Glutkernâ€œ)
- Entscheidungen Nutzer 08.12.2026 umgesetzt: **MIMO erst nach Sturmgipfel Welle 30** (`worlds.js` mimo `unlock { world: 'storm', bestWave: 30,
  hint: 'wave' }`, Weltkarte â€žSchaffe Welle 30 in â€žSturmgipfelâ€œ (bisher N von 30).â€œ = `worlds.unlockWaveHint`). **Speicherformat 19**: Migration 18 â†’ 19
  setzt `keepUnlocked.mimo` fÃ¼r alle, die MIMO hatten (Sturmgipfel â‰¥ 10, MIMO gesehen/Fortschritt/gerade dort); verfÃ¤llt wie seit 0.4 beim Prestige.
  MIMO-WÃ¤chter unverÃ¤ndert. **Glutkern** Explosion 150 â†’ 75 (talents.js + Katalog 0.2). c1â€“c4, a4: nur beobachten. Kleinkram 5.1â€“5.4 â†’ Roadmap 0.6,
  ebenso â€žEndspiel Ã¼berarbeitenâ€œ (GlÃ¼glÃ¼-Ziel, Prestige). Patchnotes/CHANGELOG (Balance, 2 EintrÃ¤ge) wortgleich.
- Tests: release neu â€žAlle Fixtures 0.0â€“0.4: MIMO-Zugang â€¦â€œ (0.3 kÃ¼nstlich + 0.4 behalten MIMO, Rest gesperrt) und â€žNeuer Spieler: MIMO erst ab
  Sturmgipfel Welle 30 â€¦â€œ; worlds â€žSturmgipfel vor MIMOâ€œ auf Welle 30 umgestellt. GrÃ¼n: release, save, worlds, classes, talents, patchnotes, i18n, slots (184/184).
- Team: speicher-waechter sicher; code-pruefer keine Muss-Funde (Kann: `worlds.stormNotice` erwÃ¤hnt Welle 30 nicht â€“ nicht geÃ¤ndert); redakteur ok;
  balance-analyst: Glutkern Einzel +21 % (Gruppe im Rauschen); Zeit bis MIMO â‰ˆ +10â€“15 min (WaldlÃ¤ufer â‰ˆ 56â€“58 min). Magier/Nekromant/GeistfÃ¼chsin
  kommen mit Stufe 28â€“37 laut Bot nicht bis Welle 30 â†’ Wand liegt jetzt zwischen Welle 10 und 30 (Farmen nÃ¶tig) â€“ **Spieltest Magier/Nekromant bis
  Sturmgipfel Welle 20â€“30 empfohlen**.
- Vorher erledigt: Commit Teil 1 (dc5ff5e), README.md auf patch/0.5 gelÃ¶scht (e6a5e39) â†’ verschwindet mit Release 0.5 aus main.
- **NÃ¤chster Schritt:** â€žPatch hochladenâ€œ erst auf ausdrÃ¼ckliche Anweisung (CLAUDE.md-Ablauf: alle Tests bei ruhigem Rechner, `G.VERSION` 0.5 + Datum,
  Zusammenfassung, â€žJaâ€œ, dann `publish.ps1 -Release -Tag v0.5`; vorher `-Release -Tag v0.5 -DryRun` zeigen). Offen vor Release: Spieltest aller 6 Klassen
  (Plan E Punkt 6); Fixture `save-v0.3-nutzer.js` (eigener weit gespielter Stand) fehlt weiter â€“ Ersatz `save-v0.4.js`.

## Etappe E Teil 1 â€“ erledigt (08.12.2026, Commit dc5ff5e; Fixture freigegeben, Entscheidungen in Teil 2 umgesetzt)
- **Fixture** `tests/fixtures/save-v0.4.js` (echter 0.4-Stand Mitspieler, WaldlÃ¤ufer 28, Format 17; nur Zeitstempel â†’ 2026-12-04T12:00:00Z inkl.
  `mastery.maxTime`, PrÃ¼fsumme neu) + Test in `release.test` (â€ž0.4 (echt, WaldlÃ¤ufer Stufe 28)â€œ: Migration 17 â†’ 18, 6 LegendÃ¤r + MIMO â€žPrisma des Ewigenâ€œ,
  â€žFlinke Schleichschuhe des Windesâ€œ, `unleashedKilled` 0, alle Welten/Endbosse, Mindestwerte). speicher-waechter: sicher. **Noch nicht committet â€“ Nutzer
  muss die Felder freigeben.** Nach OK: Commit `publish.ps1 -Message "0.5 Etappe E Teil 1: Fixture 0.4, Balance-Befund, publish.ps1, Fahrplan"`.
- **Balance-Befund** `docs/balance-befund-0.5.md` (Tabelle a1â€“a5, b, c1â€“c4, d + Punkt 5 Kleinkram + Punkt 6 Datenschutz). Nichts geÃ¤ndert. Offen zur
  Entscheidung: a1/a2 MIMO-Freischaltung Sturmgipfel Welle 30 (+ Migration 18 â†’ 19 `keepUnlocked.mimo`), a3 WÃ¤chter 4800 â†’ 6000 (optional),
  b Glutkern-Explosion 150 â†’ 75, Kleinkram 5.1â€“5.4 (alle klein, Vorschlag fÃ¼r 0.5). c1â€“c4: beobachten.
- **publish.ps1:** `-Delete` (nur Patch-Branches, lokal fehlend, CNAME/index.html/manifest geschÃ¼tzt), Hotfix `-Branch patch/X.Y.Z -Files â€¦ [-Source]`,
  `-Release -Branch patch/X.Y.Z`, Tag-Format + Tag passt zur Branch-Version, Branch erst beim Hochladen angelegt, saubere Pfade. **LÃ¼cke behoben:** `-Release -DryRun`
  hat vorher wirklich gemergt. code-pruefer: 1 Muss (Variable `$files`/`-Files` kollidierte mit Umzugsseite) behoben, Kann-Punkte umgesetzt. Alle Proben nur mit -DryRun.
  Vorbereitet, **nur nach BestÃ¤tigung**: `publish.ps1 -Delete README.md -Message "README.md entfernt"` (lÃ¶scht auf patch/0.5, kommt mit Release 0.5 nach main).
- **Roadmap:** Leitlinie 1 (Browser bleibt auf 0.5, neu nur Desktop), 0.5.1 Download/Installer/Updates, 0.6 UI-GrÃ¶ÃŸe + Rand; Kontakt-Mail steht noch in 0.6. redakteur ok.
  technik.md Abschnitt 10 ergÃ¤nzt. Datenschutz: keine Ã„nderung nÃ¶tig.
- Tests grÃ¼n: release, save, items, patchnotes, slots (115/115).
- Hinweis: `CLAUDE.md` liegt auf patch/0.5 und main (Ã¶ffentlich unter mimofantasy.de/CLAUDE.md) â€“ nur gemeldet.
- **NÃ¤chster Schritt:** OK zur Fixture â†’ Commit; Entscheidungen je Punkt â†’ Etappe E Teil 2.

## Etappe D â€“ vom Nutzer abgenommen (08.12.2026, Desktop-Version gestartet und gespielt: â€žlÃ¤uft perfektâ€œ) (Commit â€ž0.5 Etappe D: Desktop-Version (Electron, interner Test)â€œ)
- Bericht: `docs/desktop-test-0.5.md` (Messwerte, Import-Tabelle, 0.5.1-/0.7-Punkte). Start: `cd desktop` â†’ `npm install` (einmal) â†’ `npm start`.
- `desktop/` (Electron 45.6.1, main/preload/package.json + lock), BrÃ¼cke `js/core/platform.js`, KnÃ¶pfe â€žSpiel beendenâ€œ (Titel, Symbol
  `menuQuit`) und PausenmenÃ¼-Zeile â€žVollbild an/aus | Spiel beendenâ€œ nur Desktop (`data-platform`), F11. Sicherungsdatei `.mbsave` Ã¼ber `saved`.
  `publish.ps1`: `node_modules`/`dist`/`out` in jeder Tiefe ausgeschlossen. Test `title`: zÃ¤hlt nur sichtbare MenÃ¼knÃ¶pfe (+ PrÃ¼fung Beenden versteckt).
- Import aller Fixtures + 13 `Ausgaben/*.mbsave` in Electron: alle â†’ Format 18, LegendÃ¤r/MIMO erhalten. Leistung gleich (Desktop 1,6â€“1,7 ms,
  Edge 1,8 ms Median, 60 fps, RTX 5060). Controller **nicht getestet** (keiner angeschlossen). 2560Ã—1080 nicht prÃ¼fbar (Bildschirm 1920).
- Team: code-pruefer (2 Muss behoben: toter Skript-Platzhalter, Lock-Datei war da; Kann umgesetzt: Netzfilter ohne chrome-extension,
  devtools nur ungepackt, `file:` nur Spielordner), speicher-waechter sicher (Hinweis umgesetzt: Drosselung erst nach Erfolg; Datenschutz-Abschnitt
  â†’ 0.5.1), art-director bestanden (Symbol nachgebessert; RÃ¼ckfrage vor Beenden, UI-Skalierung, sicherer Rand â†’ offen), redakteur ok (keine Patchnotes).
- Tests grÃ¼n: game, save, release, title, controls, slots, i18n, polish, patchnotes.
- Bilder `Ausgaben/0.5-d-*.png`; Messung `Ausgaben/messung/desktop-vergleich.ps1` + `desktop-mess.js`/`-vergleich.html`.
- Nachtrag (Commit â€ž0.5 Etappe D: App-Symbol und Desktop-VerknÃ¼pfungâ€œ): `desktop/icon.ico` aus `assets/icon-512.png`
  (`desktop/icon-erstellen.ps1`), Fenster-/Taskleisten-Symbol, `desktop/verknuepfung-erstellen.ps1` â†’ Desktop-VerknÃ¼pfung â€žMIMOâ€œ (ohne Konsole,
  per Doppelklick geprÃ¼ft). Skripte UTF-8 mit BOM (PowerShell 5.1). art-director: 16/24/32 px matschig â†’ Kleinfassung vom Nutzer freigegeben und eingebaut
  (16/24/32/48 px gezeichnet, ab 64 px Spielsymbol; Commit â€ž0.5 Etappe D: Kleinfassung des App-Symbolsâ€œ, Bild `Ausgaben/0.5-d-icon-final.png`). code-pruefer: ok (fremde/leere MIMO.lnk wird nie Ã¼berschrieben).
- **NÃ¤chster Schritt:** Nutzer startet per Desktop-VerknÃ¼pfung â€žMIMOâ€œ (oder `npm start`) und spielt eine Welle (Abnahme), mÃ¶glichst mit DualSense.
  Danach Etappe E (nÃ¤chster Prompt vom Nutzer).

## Etappe C â€“ vom Nutzer abgenommen (08.12.2026, Spieltest â€žFÃ¼chsin fÃ¼hlt sich gut an, alles gut soâ€œ)
Nachtrag 4c: Eisring-Bild neu (16:9 + 1:1-Ausschnitte), art-director **bestanden** (optional: Unterkontur .45 â†’ .55, FÃ¼llung 10 % kaum sichtbar) â€“ nichts geÃ¤ndert.

## Etappe C Teil 4c â€“ abgenommen (08.12.2026, Commit â€ž0.5 Etappe C Teil 4c: Erwachen-Abklingzeit, Brandstapel, Eisringâ€œ)
- Entscheidungen Nutzer 08.12.2026 umgesetzt: Erwachen 60 â†’ 66 s (abilities.js), Mondfinsternis `cooldownRate` 0,5 â†’ 0,25, Brandstapel-Explosion 110 â†’ 70
  (talents.js, Tooltip, Katalog). Glutkern des Magiers (+76 %) bleibt bewusst fÃ¼r Etappe E.
- Eisring â€žverlangsamtâ€œ (alle Klassen, `enemyVisuals.js` `drawSlowRing`): nach art-director dunkle Unterkontur rgba(30,70,120,.45) 2,5 px + helle
  gestrichelte Linie rgba(205,236,255,.85) 1,25 px + FÃ¼llung 10 %. Erste Fassung (nur dÃ¼nner/heller) war laut art-director im Eisreich unsichtbar.
  Bild: `Ausgaben/0.5-c4c-eisring.png` (Wald + Eisreich, vorher/nachher, 1:1; Skript Scratchpad 792866327423 `eis.js`).
- Nachmessung (`fox-mess.txt`, Abschnitt 4c): Erwachen ohne Talente Untergrenze 55,1 s, Tempo-Talente 53,8â€“60 s, Mondfinsternis 48,2 s;
  Brandstapel Einzelziel noch +10â€“15 % (vorher +32â€“41 %), Gruppe nicht mehr stÃ¤rkster; Varianten alle im Â±15-%-Band. TÃ¤uschung bleibt im Schaden niedriger.
- Tests grÃ¼n: classes, abilities, talents, game, release, talentblocks, patchnotes, polish, i18n. Patchnotes (Balance + Verbesserungen) wortgleich.
- **NÃ¤chster Schritt:** Spieltest Nutzer Wald â†’ Sturmgipfel â†’ MIMO.

## Etappe C Teil 4b â€“ FERTIG, Entscheidungen umgesetzt in 4c (08.12.2026, Commit â€ž0.5 Etappe C Teil 4b: Talente, Meisterschaft, Balance GeistfÃ¼chsinâ€œ)
- Gebaut nach freigegebenem Katalog: 3 BÃ¤ume `foxfire`/`trickery`/`awakening` (45 Talente, IDs `ff_*`/`tr_*`/`aw_*`, Liste im Katalog) + Varianten
  `ff_willoStorm` Irrlichtsturm, `tr_thousandMirages` Tausend Trugbilder, `aw_moonEclipse` Mondfinsternis (`ultimate: true, variantOf: 'foxAwaken'`).
  Texte Ã¼ber feste `G.t`-SchlÃ¼ssel `talent.<id ohne _>.name/.text` (i18n-Test verlangt feste SchlÃ¼ssel ohne Unterstrich).
- Grundwerte eingebaut: Geistkugel 70 / +80 % je Schweif / 16 s / max. 4 (Test), Erwachen 60 s, danach 1 Schweif (NachglÃ¼hen +2). Titel Schweifkaiser/-in.
- Neue Bausteine (Doku technik.md 4 + 6, Tests talentblocks): `tailEnergy`, `tailStart`, AuslÃ¶ser `tailGained`, Bedrohung `threat` (+ `attack: null`,
  `expireOnDeath`, `visual.mirror`, Bedingung `allyDef`, conjure `offset`), Nova `fx: 'brushRing'`, Himmel `sky: 'eclipse'`. Talent-FÃ¤higkeiten
  `willoRing` (Nova + Pinselstrich-Ring) und `foxMirage` (summon â†’ Gestalt `foxMirage`, Explosion im Talent `tr_mirage`).
- Team: speicher-waechter sicher (Format 18, keine Migration); code-pruefer keine Muss-Funde (kann: Blocktext â€žAbgewehrt!â€œ wie â€žPariert!â€œ fest im Code);
  art-director bestanden (Trugbild-BÃ¶gen nachgebessert); redakteur Patchnotes eingetragen.
- Tests: 16 Seiten grÃ¼n (classes, abilities, talents, talenttrees, talentblocks, allies, game, controls, title, save, release, patchnotes, i18n, slots, mastery, polish).
- Bilder: `Ausgaben/0.5-c4-kontaktbogen.png`, `Ausgaben/0.5-c4-talentbaum.png`; Bildskript Scratchpad 792866327423 `c4b.js` (Ã¼ber `Ausgaben/messung/shot.ps1`).
- Messung (balance-analyst, `Ausgaben/messung/fox-mess.txt` + `fox-lauf.ps1`): Schaden im Band (âˆ’6 %/+3 % ohne Ult-Vergleich). **Offen zur Entscheidung:**
  1. Erwachen-Boden nur 49 s (Erwachen beschleunigt die eigene Abklingzeit, abilities.js ~761), mit Mondfinsternis 39â€“44 s. VorschlÃ¤ge A (66 s +
     Mondfinsternis `cooldownRate` 0,25), B (70 s), C (Code: eigene Abklingzeit nicht beschleunigen).
  2. Brandstapel-Explosion 110 â†’ 70 (+32â€“41 % Einzelziel). Nebenbefund Magier-Glutkern +76 % (nur gemeldet).
  3. Offen (art-director): Eisring â€žverlangsamtâ€œ bei allen Gegnern in der Mondfinsternis krÃ¤ftig â€“ gemeinsame Anzeige aller Klassen, nicht geÃ¤ndert.
- Entscheidungen 1â€“3 umgesetzt in Teil 4c (siehe oben).

## Etappe C Teil 4a â€“ abgenommen, Katalog freigegeben (Nutzer, 08.12.2026; Commit â€ž0.5 Etappe C Teil 4a: Talentkatalog GeistfÃ¼chsin + Testfixâ€œ)
- **Nichts eingebaut** (Bau erst in 4b nach Freigabe). Katalog: `docs/talentkatalog-0.5-geistfuechsin.md` â€“ BÃ¤ume `foxfire` Fuchsfeuer,
  `trickery` TÃ¤uschung, `awakening` Erwachen; 45 Talente + 3 Ultimativ-Varianten des Erwachens (Irrlichtsturm, Tausend Trugbilder,
  Mondfinsternis, je 3 Alternativnamen). Talent-FÃ¤higkeiten Irrlichterkreis (vorhandene Bausteine) und Trugbild.
- **KÃ¶der-Baustein gibt es noch nicht** (Teil 2 hat nur Verwirrung/Aufladen/Verbrauch/Verwandlung gebaut). Vorschlag: Trugbild =
  `conjured`-VerbÃ¼ndeter + neues Datenfeld `threat` fÃ¼r `enemySystem.targetFor` + Explosion Ã¼ber `allyExpired`/`explode at:'ally'`.
  Weitere neue Bausteine: `tailEnergy`, `tailStart`, AuslÃ¶ser `tailGained` (zusammen 4, alle klein).
- Balance (balance-analyst, Handrechnung): Schaden bei 9 Schweifen im Â±15-%-Band; **Erwachen braucht Abklingzeit â‰ˆ 60 s**
  (`tailsAfter` 1 allein â†’ 46 s); Geistkugel +80 % je Schweif statt +55 % (sonst lohnt Sparen klar mehr). Tabellen im Katalog. Offen zur Entscheidung.
- speicher-waechter: keine Quest/Herausforderung/Belohnung hÃ¤ngt an der Klassenzahl â†’ niemand fÃ¤llt zurÃ¼ck; Meisterschaft und
  Talente fÃ¼r foxspirit ohne Migration (bleibt Format 18). Titel-Auswahl (MondfÃ¼rst/-in â€¦) und Abzeichen-Varianten im Katalog.
- **Testfix release** (â€žSchweife fehlenâ€œ): Ursache gefunden â€“ die FÃ¼chsin (Stufe 20, ohne AusrÃ¼stung) starb in der Probe (3 s in
  MIMO-Dimension Welle 17 aus der Vorlage) zufÃ¤llig in â‰ˆ 1 von 8 LÃ¤ufen; Schweife waren korrekt (count 1, nur `dead`). Kein Spielfehler.
  Fix: wÃ¤hrend der Probe `passiveInvuln` 4 s + eigene PrÃ¼fung â€žbesiegtâ€œ; release danach 10/10 grÃ¼n. Fixtures unverÃ¤ndert.
- Tests: release allein 10/10 grÃ¼n; voller Sammellauf (tester) 3Ã— 619/619 grÃ¼n (Lauf 2+3 gleichzeitig, also unter mehr Last). Zwei weitere
  LÃ¤ufe nacheinander am Abend: release grÃ¼n, aber worlds-Leistungstests rot (12â€“15 ms) â€“ auch allein 3Ã— rot, Spielcode seit 3b unverÃ¤ndert;
  Ursache Rechnerlast (Spiele-Client mit > 1 Kern CPU, Tests zeichnen ohne GPU). Grenzen nicht gelockert. â†’ Vor â€žPatch hochladenâ€œ bei ruhigem Rechner wiederholen.
- **NÃ¤chster Schritt:** Freigabe des Katalogs (Grundwerte, Ultimativ-Namen, Titel/Abzeichen), dann Etappe C Teil 4b (Bau).

## Etappe C Teil 3b â€“ abgenommen (Nutzer, 08.12.2026; Commit â€ž0.5 Etappe C Teil 3b: schnelleres Gegner-Zeichnenâ€œ)
- Entscheidung des Nutzers: Option 1 (Gegner-Zeichnen schneller), Grenze 12 ms und Messszenario unverÃ¤ndert, Test nicht aufgeweicht.
- Messung vorher (Median 5 LÃ¤ufe, 80 Gegner + Aeryx Phase 3, 1280 Ã— 720, Hoch): ohne neue Effekte 11,84 ms, mit 12,58 ms. Teuerste
  Stellen: 1. Formen normaler Gegner 6,8 ms (Details 5,2), 2. Weltgefahren/Aeryx-Muster 1,85 ms, 3. Warnungen 1,47 ms.
- Umbau: Formen-Bilder (`enemyVisuals.js`: Ebenen `L_*`, `drawShape`, Cache max. 160, `prewarm`/`clearSprites`; Doku `docs/technik.md`
  Abschnitt 9 â€žFormen-Bilderâ€œ). Nachher (zwei Messreihen): ohne 9,28â€“9,32 ms, mit 10,14â€“10,43 ms (Ziele â‰¤ 10 / â‰¤ 11 erreicht); `worlds.test` 9,65 / 10,50 ms.
  Bosse, Warnungen, Entfesselt-Ring/Symbole, Lebensbalken bleiben live. Gewitterwolke: Atmen in 16 Phasen (â‰¤ 0,02 r) â€“ im Spiel ansehen.
- Treffer-Stopp-Takt: Mindestabstand 1 s fÃ¼r alle AuslÃ¶ser (`feel.hitStop.gap`), Krit-Stopp nur gegen Elite/Entfesselte/Mini-Bosse/
  Bosse (`G.HitStop.tough`, `critOn`); Test â€žTreffer-Stopp-Taktâ€œ in `polish`.
- Bild `Ausgaben/0.5-c3b-vorher-nachher.png` (art-director: bestanden). Messwerkzeuge `Ausgaben/messung/bench.ps1` + `*-bench.html`,
  `vergleich.html` (alter Stand `alt/enemyVisuals-alt.js`). Patchnotes: Treffer-Stopp-Eintrag angepasst, â€žFlÃ¼ssigeres Bildâ€œ neu.
- Tests: 13 Seiten 358/359 im Sammellauf; einziger Fehler release â€žSchweife fehlenâ€œ (Echtzeit-Schleife) â€“ allein 3Ã— grÃ¼n (27/27), vermutlich Last. Ãœbungspuppe lÃ¶st keinen Krit-Stopp mehr aus (kein Gegnertyp).
- Abgenommen vom Nutzer am 08.12.2026.

## Etappe C Teil 3 â€“ abgenommen bis auf den Leistungstest (Nutzer, 08.12.2026; erledigt mit Teil 3b) (Commit â€ž0.5 Etappe C Teil 3: SpielgefÃ¼hlâ€œ)
- Punkt 0: angefangene Geistenergie bleibt beim Verbrauchen erhalten (`spiritTails.spend`, Test in `abilities`); Erwachen-Fuchsgestalt
  neu (Ã—1,6, breiter KÃ¶rper, Fuchskopf, 205Â°-FÃ¤cher, Schweife 56 % deckend) â€“ **vom Nutzer freigegeben** (`Ausgaben/0.5-c3-erwachen-vorher-nachher.png`).
  Balance Geistkugel/Erwachen bewusst nicht angefasst (Teil 4).
- SpielgefÃ¼hl alle Klassen: Treffer-Stopp (`js/core/hitStop.js`, Einstellung `hitStop`, kein neues Speicherformat â€“ speicher-waechter: sicher),
  Aufblitzen mit Ring (Budget je Bild), Gegner-Tod mit AuflÃ¶sen + Funken (Pool `enemySystem.dying`), Licht am Boden
  (`js/systems/groundLight.js`: Abdunklung Schatten/Kristall/MIMO ab Mittel, Zauberlichter), Gegnerschatten Ã¼ber `drawKit.shadow`.
  Nur FÃ¼chsin: Pinselstriche (Schweifpeitsche/FuchsgebrÃ¼ll, `stats.brush`), Zauberlichter auch auÃŸerhalb dunkler Welten (`spellLights`),
  Bodenspuren (`js/systems/groundMarks.js`: Pfoten in der Fuchsgestalt, Brandfleck bei Fuchsfeuer-Explosionen). Doku: `docs/technik.md` 9.
- Team: art-director bestanden nach Nachbesserung (Pinselstrich krÃ¤ftiger mit Unterkontur, Lichtkreis 150â€“300 px sichtbar), code-pruefer
  1 Muss-Fund behoben (Dauer-FÃ¤higkeit lÃ¶ste Treffer-Stopp aus), redakteur Patchnotes eingetragen.
- Bilder: `Ausgaben/0.5-c3-licht.png`, `-treffer-pinsel.png`, `-tod.png`, `-spuren.png`, `-erwachen-vorher-nachher.png`.
  Bildskripte: Scratchpad-Sitzung 021920931780 (`run-c3.js`, `compose.ps1`) Ã¼ber `Ausgaben/messung/shot.ps1`.
- **Leistung (gelÃ¶st in Teil 3b):** Messung 80 Gegner + Aeryx Phase 3, 1280Ã—720, Hoch (`worlds.test`, neuer Test
  â€žLeistung: SpielgefÃ¼hl auf Hochâ€œ): ohne neue Effekte schon 11,5â€“12,1 ms, mit 12,5â€“13,3 ms (+â‰ˆ1 ms nach Budgetsenkung: Lichter 1/5/8,
  Funken 4/6/10, Ringe 0/4/6, Abdunklung 0,6 â†’ 0,2 ms). Test ist deshalb rot. Ein Aufweichen des Testkriteriums wurde nicht gemacht.
  Optionen: Gegner-Zeichnen (Grundlast) optimieren, Budgets weiter senken, Messszenario/Grenze anpassen â€“ nur nach Zustimmung.
- Entscheidung Leistung: Option 1 (siehe Teil 3b).

## Etappe C Teil 2 â€“ abgenommen (Nutzer, 08.12.2026; Commit â€ž0.5 Etappe C Teil 2: Mondbann, Geistkugel und Erwachenâ€œ)
- Teil 1 vom Nutzer abgenommen (â€žFÃ¼chsin so abgenommenâ€œ). BeschlÃ¼sse 0aâ€“0d umgesetzt: Namen bleiben, Geistglut `healMax` 0,010,
  Schaden bei 9 Schweifen unverÃ¤ndert (Teil 4), MIMO-Ring ohne Orange â†’ Roadmap 0.6.
- Neue Bausteine (Doku `docs/technik.md` Abschnitt 4 â€žseit 0.5 C Teil 2â€œ): Verwirrung `effects.confuse` (Mondbann), Aufladen
  `chargeTime` (Geistkugel), Schweife verbrauchen `tailMin/tailMax/tailMult/tailsAfter`, Verwandlung = EIN Baustein mit Bestienform
  (`transformForm`, `basicOverride.inherit`, `abilitySet`, `cooldownRate`; Bestienform per Test festgeschrieben), Grund-Ultimative
  `innate` (Erwachen ab Stufe 18 auf G ohne Talent, talents.js erzeugt dafÃ¼r keine `_ultimate`-Talente â†’ Varianten in Teil 4).
- Kein neues Speicherformat (bleibt 18; alles flÃ¼chtig, code-pruefer bestÃ¤tigt â†’ speicher-waechter nicht nÃ¶tig).
- Tests: 12 Seiten des Plans + patchnotes, i18n grÃ¼n (neu in `abilities`: Verwirrung, Aufladen, Erwachen, Bestienform unverÃ¤ndert;
  `talents` zÃ¤hlt innate-Ultimative nicht mit).
- Bilder: `Ausgaben/0.5-c2-kontaktbogen.png`, `0.5-c2-geistkugel.png`, `0.5-c2-figur-1zu1.png`, `0.5-c2-nachbesserung.png`
  (art-director: bestanden; nachgebessert: Verwirrungs-Sicheln grÃ¶ÃŸer mit dunkler Unterlage, Erwachen-Bodenschein +15 %).
  Bildskript: Scratchpad `c2shots.js` Ã¼ber `Ausgaben/messung/shot.ps1`.
- **Offen fÃ¼r Teil 4 (balance-analyst, nur VorschlÃ¤ge, Nutzer entscheidet):** Geistkugel zu schwach gegen ein Ziel (0/2/4 Schweife
  55/94/132; Vorschlag Grund 70, je Schweif +55 %, Abklingzeit 16 s) â†’ Sparen ist heute klar stÃ¤rker als Ausgeben; Erwachen-Zyklus
  â‰ˆ 30 s statt 70â€“75 s (Vorschlag Abklingzeit 20 â†’ 45 s oder `tailsAfter` 3 â†’ 1); `spend()` setzt angefangene Energie auf 0
  (â‰ˆ 6 s versteckter Verlust bei der Geistkugel â€“ Frage an den Nutzer); Mondbann so lassen.
- **NÃ¤chster Schritt:** Abnahme durch den Nutzer, dann Etappe C Teil 3 (SpielgefÃ¼hl).

## Etappe C Teil 1 â€“ abgenommen (04.12.2026, Commit â€ž0.5 Etappe C Teil 1: GeistfÃ¼chsin spielbarâ€œ)
- BeschlÃ¼sse Punkt 0: Belohnung bleibt, `eliteShare` 0,5 bleibt, **Tempo-Kappe nach den Eigenschaften** (`affixData.speedCapFactor` 1 Ã—
  langsamste Klasse; normale Gegner weiter 0,9; Test in `enemies`). 0d: â€žEntfesselter Sâ€¦â€œ im B2-Kontaktbogen ist nur der Rand der
  VORHER-Kachel â€“ kein Fehler.
- GeistfÃ¼chsin `foxspirit` spielbar: Daten classes/abilities/effects/items (Waffen erbeutbar, MIMO-Unikat `moonBell` â€žGlÃ¶ckchen des
  Mondschweifsâ€œ = **Vorschlag**), Meisterschaftstitel â€žMondfÃ¼rst/MondfÃ¼rstinâ€œ (**Vorschlag**), Figur live in classVisuals/equipmentLook,
  Schweife `js/systems/spiritTails.js` (Energieleiste im HUD), PortrÃ¤t per Code (`entwurf/portraet-geistfuechsin.js` â†’ `assets/portraets/foxspirit.jpg`).
  Neue Bausteine: `docs/technik.md` Abschnitte 4, 5, 9. Kein neues Speicherformat (bleibt 18; speicher-waechter: sicher).
- Balance (balance-analyst): `abilityHitEnergy` 1 (statt 3) â†’ 1 â†’ 9 Schweife in Welle 18 â‰ˆ 46â€“47 s, Welle 24 25â€“49 s; frÃ¼he Wellen
  (bis 12) enden bei 4â€“5 Schweifen. DPS bei 9 Schweifen â‰ˆ 78 (Magier 61,5) â†’ beobachten, Hebel `extraShot.damage` 0,5 â†’ 0,4.
  Geistglut-Heilung ok, mit Abklingzeit-VerkÃ¼rzung prÃ¼fen (`healMax` 0,012 â†’ 0,010 mÃ¶glich).
- art-director: Figur/Schweife/Halsband/Sichtbarkeit ab 7 Schweifen bestanden; nachgebessert: FuchsfÃ¤hrte als Pfotenspur, FuchsgebrÃ¼ll
  heller/dicker, PortrÃ¤t (Fuchsohren, Schweife sichtbar, kein Rot, leuchtende Augen). Bunte Funken in den Bildern = zufÃ¤llige
  legendÃ¤re Test-Items. Offen (niedrig): MIMO-Seltenheitsring hat Orange-Segmente.
- code-pruefer: keine Muss-Funde; erledigt: Spur-Objekt je Wirken neu. Offen â€žkannâ€œ: `ha()`-Farbstrings je Bild in Zonen/Auren cachen.
  `spend()`/`active()` von SpiritTails sind fÃ¼r Teil 2 (Geistkugel/Erwachen) vorgesehen.
- Tests: 21 Seiten 520/520 grÃ¼n (neu: Tempo-Kappe in `enemies`, FÃ¼chsin-Stand Export/Import in `release`).
- Bilder: `Ausgaben/0.5-c1-kontaktbogen.png`, `0.5-c1-figur-1-5-9.png`.
- **NÃ¤chster Schritt:** Abnahme durch den Nutzer (Namen-VorschlÃ¤ge bestÃ¤tigen), dann Etappe C Teil 2 (Talente, Geistkugel/Erwachen
  Ã¼ber `tails.spend`).

## Etappe B Teil 2 â€“ FERTIG, wartet auf Abnahme (04.12.2026, Commit â€ž0.5 Etappe B Teil 2: â€¦â€œ)
- Neue Eigenschaften explodiert/teilt sich/heilt (Details `docs/technik.md` Abschnitt 3 â€žTeil 2â€œ), gesperrte Paare heal+shield,
  explode+split, Bosswellen ohne Entfesselte, Belohnung `reward { xp 1.5, glueglue 1.5, dropChance 1.25 }` (**Vorschlag, wartet
  auf OK**), halbe Elite-ZÃ¤hlung (`eliteShare` 0,5), Statistik `unleashedKilled` â†’ **Speicherformat 18** (Migration 17 â†’ 18,
  speicher-waechter: sicher). Kein Name mehr Ã¼ber Entfesselten. Sturmgipfel-Muster + Stromwand-Vorwarnung in Warnform,
  Regenbogenkristall 50â€“320Â°. i18n-Fehler aus Teil 1 (`affix.prefix` dynamisch) behoben.
- Tests: 13 Seiten 308/308 grÃ¼n (enemies, worlds, balance, quests, game, polish, items, release, save, slots, patchnotes, mastery, i18n).
- Bild: `Ausgaben/0.5-b2-kontaktbogen.png`, `0.5-b2-eigenschaften-1zu1.png` (art-director: bestanden; Heilpuls verstÃ¤rkt, Kristall ab 50Â°).
- balance-analyst: LegendÃ¤r-Ziel gehalten (< +2 %), XP/GlÃ¼glÃ¼ Wald +2,5 %, Sturmgipfel +6 %, MIMO +10 %; Elite-Quests Wald Ã—2,1,
  Sturmgipfel Ã—1,8 (optional `eliteShare` 0,65). **Offen zur Entscheidung:** â€žschnellâ€œ (Ã—1,35) und â€žrasendâ€œ umgehen die Tempo-Kappe
  aus 0.3.2 (schnelle Gegner bis â‰ˆ 317 bzw. 413 px/s) â†’ Vorschlag: Kappe nach den Eigenschaften oder `fast` 1,2. Optional bei
  MIMO-Spieltest: Explosion Radius 70 â†’ 60 / Schaden 1 â†’ 0,8 (gleichzeitige Explosionen stapeln).
- Hinweis code-pruefer: Talent-Todeseffekte laufen auch bei Teilen (wie bei Schleim-Teilen) â€“ bewusst so gelassen.
- **NÃ¤chster Schritt:** Abnahme (Wald, Sturmgipfel, MIMO), Entscheidungen Belohnung/Tempo-Kappe/eliteShare, danach Etappe C.

## Etappe B Teil 1 (Entfesselte Gegner + neue Warnkreise) â€“ abgenommen Ã¼ber B Teil 2 (04.12.2026, Commit â€ž0.5 Etappe B Teil 1: â€¦â€œ)
- Entfesselte: Daten `js/data/affixes.js`, Logik `js/systems/affixes.js` (Details `docs/technik.md` Abschnitt 3); schnell, Schild,
  rasend; Chance 4 % (eff. Welle 8) â†’ 15 % (40), MIMO Ã—1,75, zweite Eigenschaft ab eff. Welle 30 (12 %). AusschlÃ¼sse Boss/Mini-Boss/
  Elite/Mini-Boss-Welle/Blitzstab/BeschwÃ¶rung/Teilung. ZÃ¤hlen als Elite nur Ã¼ber `enemyKilled.affixed` (Quests, `elitesKilled`).
  Keine Belohnung (Teil 2). Format bleibt 17 (speicher-waechter bestÃ¤tigt).
- Zeichenhilfen eingebaut: `js/data/artStyle.js` (danger/warn/variant), `js/entities/drawKit.js` (rgba-Cache ohne SchlÃ¼ssel-String,
  gemeinsames `circle`, warnCircle/Rect/Cone, Ring/Plaketten als Sprites, `prewarm`). Alle Gegner-Warnungen + BodenflÃ¤chen neu;
  Dichte-Stufe ab 24/32 Warnungen (Leistung, Stilblatt 13 ergÃ¤nzt). **Offen:** Weltmuster-/Wandwarnungen (`worldHazards`
  `_renderPatternGround`) noch alte Form; Gegnerschatten â†’ drawKit (Etappe C).
- Bilder: `Ausgaben/0.5-b1-kontaktbogen.png`, `0.5-b1-dichte-miniboss.png`, `0.5-b1-vulkan-warnkreise-nachher.png`. art-director:
  bestanden, Vulkan-Befund gelÃ¶st; umgesetzt: Name heller `#ffb090` + dunkle Kontur, zweistufige Dichte.
- Leistung (Software-Rastern): 80 Entfesselte 8,2â€“8,6 ms; Sturmgipfel 80 Gegner 10,4â€“10,7 ms (vorher alte Warnform â‰ˆ 11 ms auf
  diesem Rechner). Tests 454/454 (17 Seiten).
- balance-analyst: Elite-Quests (`d_elite3`, `w_elite20`, `c_elite100`) werden â‰ˆ 3â€“8Ã— schneller erreicht (Wald 13â€“16: d_elite3 von
  â‰ˆ 6 auf â‰ˆ 2 Wellen, c_elite100 von â‰ˆ 200 auf â‰ˆ 45). Zielzahlen unverÃ¤ndert; Vorschlag offen (Entfesselter = 0,5 Elite-Kill).
  Sturmgipfel/MIMO liegen wegen waveOffset 60/72 ab Welle 1 am Deckel (15 % bzw. 26 %); Begleiter in Bosswellen sind entfesselbar.
- **NÃ¤chster Schritt:** Abnahme durch den Nutzer, Entscheidungen zu den drei Balance-Punkten, danach Etappe B Teil 2.

## Etappe A2 (Item-Symbole) â€“ abgenommen (04.12.2026, Commit â€ž0.5 Etappe A2: eigene Item-Symboleâ€œ)
Kontaktbogen freigegeben (`Ausgaben/0.5-a2-symbole.png`), Nachbesserung ZweihÃ¤nder/Kapuze/Siegelring: `Ausgaben/0.5-a2-nachbesserung.png`.
Alle Items zeigen gezeichnete Symbole (Details `docs/technik.md` Abschnitt 7): Inventar/AusrÃ¼stung ohne eigenen Rahmen (CSS-Rahmen
bleibt), gezeichnete Seltenheitsrahmen in HUD-Leiste, Beute am Boden (ersetzt den Farbkreis), Shop-Ergebnis, Crafting-Verbessern.
Emoji-Felder `icon` aus `items.js` entfernt (`slots[].symbol` neu). Sandalen â†’ â€žSchleichschuheâ€œ (`G.t`, `formerNames`, Ersatz beim
Laden, keine Migration; `release.test` erwartet den ersetzten Namen, Fixtures unverÃ¤ndert), Figur: Schuhe schiefergrau mit hellen
WickelbÃ¤ndern. Fuchs-Waffen `spiritFan`/`bellStaff`/`foxMask` (`droppable: false`), Klassen-ID `foxspirit` fest. Material-Symbole â†’ 0.6
(Roadmap). GeprÃ¼ft: code-pruefer (Cache im Game Loop jetzt ohne Strings, blob-Adressen), speicher-waechter (kein Risiko), Tests items,
shop, crafting, release, save, patchnotes, title, polish, worlds = 214/214; im Spiel per Bild geprÃ¼ft (Kampf, Inventar, Shop).
Vom Nutzer abgenommen.

## NÃ¤chster Schritt: Plan 0.5 abarbeiten (`docs/patch-0.5-plan.md`, freigegeben 04.12.2026)
**Stand 04.12.2026: Etappe A ABGESCHLOSSEN.** Stilblatt 11â€“19, neue Warnkreise, Elite-Varianten, Zeichenhilfen-Plan,
SpielgefÃ¼hl-Liste freigegeben und committet (â€ž0.5 Etappe A: Art-Direction-Stilblattâ€œ). **Figur der GeistfÃ¼chsin freigegeben
(Runde 3, Kragen A karmesin)** und committet (â€ž0.5 Etappe A: Figur GeistfÃ¼chsin freigegebenâ€œ): Doku in `docs/art-direction.md`
11.2 (Fuchsfeuer `#5fe3f0`), 11.3 (neue Regel: kleine Karmesin-Akzente an Spielerfiguren erlaubt, FlÃ¤chen/Ringe/Effekte/Geschosse
der Spielerseite nie rot/orange), 12, 12.1, Tabelle Abschnitt 3 und `docs/klassen/neunschweif.md`. Vorlage war die Skizze
`entwurf/art-direction-skizzen.html`; Bogen `Ausgaben/0.5-a-stilprobe-figur3.png`, Seite `entwurf/stilprobe-figur3.html`,
Zeichnung `entwurf/stilprobe/foxVisuals.js` (Skizzen-Einheiten: rotate Ï€/2, scale r/18). Akzent-Regel 11.3 erweitert
(Karmesin oder Bernstein als kleiner Akzent: Krieger-Helmbusch, Kragen GeistfÃ¼chsin, Augen/Fell BestienzÃ¤hmer; committet
â€ž0.5 Etappe A: Akzent-Regel ergÃ¤nztâ€œ). **NÃ¤chster Schritt: Etappe A2 (Item-Designs, Regeln in `docs/art-direction.md`
Abschnitt 19), danach Etappe B.**
**Offen fÃ¼r Etappe C (GeistfÃ¼chsin):** Erwachen wirkt in 1:1 noch etwas wie ein weiÃŸer Tropfen mit kleinem Kopf â€“ beim Einbau mit
Animation prÃ¼fen (Rumpf schlanker/Kopf grÃ¶ÃŸer). TrefferflÃ¤che bleibt Radius 16, Schweife und Erwachen sind nur Optik. Kragen A fest
in `artStyle.fox` verdrahten (`collars`/`def.collar` entfernen). Vom code-pruefer: `awakenScale` aus `draw()` in `drawFoxSpirit`
verlegen, `look` als 6. Parameter durch `classVisuals.draw` reichen (Wrapper `draw()` entfÃ¤llt), Haken fÃ¼r `drawGround` in der
Bodenebene, `dt` begrenzen (Feder), Ãœberblendung Grundform/Erwachen ggf. verbessern.
SpielgefÃ¼hl-Liste (freigegeben): Etappe B = neue Warnkreise (alle Gegner), Variantenring; Etappe C fÃ¼r alle = Treffer-Aufblitzen,
Treffer-Stopp (Einstellung), Tod in Funken, Licht am Boden in dunklen Welten (Abdunklung ab Mittel); Etappe C nur GeistfÃ¼chsin =
Pinselstrich, Zauberlichter, Bodenspuren, Nachschwingen, Atmen (andere Klassen 0.6); 0.6 = Wackeln in Stufen, Magier-Feuer gold-weiÃŸ.
- Stilblatt: `docs/art-direction.md` Abschnitte 11â€“19 (Farbrollen mit Hex, Figuren, Effekt-/Warnregeln, Elite-Varianten,
  Weltstimmung + Helligkeitskurve, SpielgefÃ¼hl mit Budget, UI, Magier-Feuer 0.6, Item-Symbol-Regeln fÃ¼r A2).
- Zeichenhilfen/Stildaten als Entwurf: `entwurf/stilprobe/artStyle.js`, `drawKit.js`, `foxVisuals.js`, Testseite
  `entwurf/stilprobe-geistfuechsin.html` (nie hochladen; Einbau-Plan `docs/technik.md` Abschnitt 9 â€žZeichenhilfenâ€œ).
  Vom code-pruefer geprÃ¼ft, Befunde behoben (globalAlpha, lineCap/Join, NÃ¤hte); offen fÃ¼r den Einbau: hexAlpha-Cache ohne
  SchlÃ¼ssel-String, `circle()` dreifach zusammenlegen.
- Bilder: `Ausgaben/0.5-a-stilprobe.png` (Kontaktbogen), `0.5-a-stilprobe-ausschnitt-1zu1.png`, `0.5-a-vulkan-warnkreise-heute.png`.
- Befunde: Vulkan-Warnkreise im echten Spiel schwer lesbar (bestÃ¤tigt); LegendÃ¤r `#ffb020` nah an Gefahr (Farbe bleibt, Trennung
  Ã¼ber Form; Explosionsrand `#ffc83c` in Etappe B â†’ Warnorange); Regenbogenkristall der MIMO-Welt wird zeitweise rot (B/0.6).
- Messung Stilprobe (80 Gegner, 800Ã—460, gerastert): Vulkan 5,5â€“5,8 ms mit/ohne neue Effekte; Schatten +0,9â€“1,2 ms (Abdunklung).
  Im echten Spiel in Etappe C nachmessen (1280Ã—720 ca. +2 ms erwartet).
- Bildskript mit wÃ¤hlbarer Seite: Kopie von `Ausgaben/messung/shot.ps1` mit Parameter `-Seite` (nicht `$Page` â€“ kollidiert
  mit der internen Variable `$page`), `-W`, `-H`.
**Stand 04.12.2026 Etappe 0:** Start erledigt (Abschnitt â€ž0.5 (in Arbeit) â€“ Mondschweifâ€œ in CHANGELOG/Patchnotes, leer; Test
`patchnotes` erlaubt leere Versionen mit `date: null`). Klasse 6 heiÃŸt **GeistfÃ¼chsin â€žMondschweifâ€œ** (Entwurf `docs/klassen/neunschweif.md`).
**Test `title` repariert (04.12.2026, nur Test):** Das NEU-Abzeichen hÃ¤ngt am Handy 4 px Ã¼ber den Knopf (Absicht) und brach die
Messung bei 320 px; der Folgefehler â€žTastatur: Pfeileâ€œ kam vom nicht zurÃ¼ckgesetzten Fenster. Jetzt: Abzeichen unter 640 px nur
beim Messen ausgeblendet (Toleranz bleibt 2 px), Abzeichen im Test immer sichtbar, `finally` setzt Fenster und `lastSeen` zurÃ¼ck.
`mapPatterns.js` unterscheidet sich zu `main` nur in einem Kommentar (Turm 0.6) â€“ gleicht sich beim Upload an.
**Offen aus Etappe 0:** weit gespielter echter Spielstand fehlt noch in `Ausgaben/` (Punkt 3 des Plans, blockiert nichts, spÃ¤testens vor
â€žPatch hochladenâ€œ). Danach Etappe A laut Plan.

### Ã„lterer Hinweis (04.12.2026)
**Umfang 0.5 (Beschluss 04.12.2026):** Neunschweif, Art-Direction, Elite-Varianten (`docs/ideen-0.5.md`), Desktop-Version (interner
Test), Test mit dem weit gespielten Spielstand. **Turm â†’ 0.6 verschoben.**
Zuerst: Test mit dem weit gespielten echten Spielstand (Fixture `save-v0.3-nutzer.js`). Beim ersten Eintrag in CHANGELOG/Patchnotes
einen Abschnitt â€ž## 0.5 (in Arbeit)â€œ bzw. `{ version: '0.5', date: null }` anlegen. Nach dem Release beobachten: MIMO-Endgame
(Krieger am WÃ¤chter), Duo, Blutmond 0,15. Offen: `README.md` liegt nur online in `main`, nicht lokal (`docs/feedback-0.4.md` ist mit
dem Release auch aus `main` verschwunden).

### 0.4 verÃ¶ffentlicht (04.12.2026) â€“ Stand davor: bereit fÃ¼r â€žPatch hochladenâ€œ
**Stand 04.12.2026 (E Teil 2 fertig):** Vom Nutzer freigegeben und gebaut: MIMO-Endgame `mimo.difficulty { hp: 2.2, damage: 1.3,
growth: { hp: 0.12, damage: 0.04 } }` (neues Feld `growth` in `waves.scalingFor`, je Welle zusammengesetzt, nur MIMO), MIMO-WÃ¤chter
4800 Leben, Blutmond `bleedLeech` 0,3 â†’ 0,15; Patchnotes/CHANGELOG (Balance, verglichen mit Live 0.3.3: MIMO Leben Ã—1,3/Versatz 60).
Test `balance.test` â€žMIMO-Dimension als Endgameâ€œ. GeprÃ¼ft: Stand in MIMO Welle 17 (kÃ¼nstlich, Format 13) hÃ¤ngt nicht â€“ Niederlage,
Nochmal, Wechsel Sturmgipfel/Wald und zurÃ¼ck gehen (Bild `Ausgaben/0.4-e2-mimo-welle17.png`); keine Quest/Herausforderung/Geheimnis/Titel
verlangt eine MIMO-Welle (Wellenziele zÃ¤hlen die hÃ¶chste Welle aller Welten). Nachmessung Profil C (legendÃ¤r +5, Stufe 90, Bot weicht nur
Warnkreisen aus): Sturmgipfel 10 alle; MIMO 1â€“9 alle; WÃ¤chter (10) nur WaldlÃ¤ufer (Krieger fÃ¤llt nach 11 s, Magier 20 s mit 39 % Boss-
Leben Ã¼brig, Nekromant 27 s, BestienzÃ¤hmer 16 s â€“ in der Messung davor Ã¼berlebte er); Welle 15 schaffen Magier/Krieger/WaldlÃ¤ufer;
Welle 19 nur WaldlÃ¤ufer; Welle 20 keiner. `docs/feedback-0.4.md` online gelÃ¶scht.
**Offen / beobachten:** echter weit gespielter Spielstand â†’ Test in 0.5; Duo (`ofBasic 2`) beobachten; Krieger am MIMO-WÃ¤chter
(Nahkampf) beobachten; Vorschlag Sprite-Cache fÃ¼r Gegnerformen; README online; evtl. Hinweis auf der Weltkarte, dass MIMO je Welle
steil schwerer wird (nicht gebaut). Ablauf â€žPatch hochladenâ€œ siehe CLAUDE.md (alle Tests, dann `G.VERSION` 0.4 + Datum).

### Davor: MIMO-Werte-Vorschlag und Messung
**Stand 04.12.2026 (E Teil 2):** SPERRE aufgehoben (7fcbc3f). Freigegeben und gebaut: ElementarkÃ¶cher `ofBasic 3` (f204fff), Blutmond
heilt nicht an unverwundbaren Zielen (c6e3725; Urinstinkt-Heilung 19,4 %/s kommt fast nur aus Blutmond = 30 % des Blutungsschadens,
kein MehrfachzÃ¤hlen; Wert-Vorschlag `bleedLeech` 0,3 â†’ 0,15 wartet auf OK), Bodenring unter Schattendienern (032c562, Daten
`servants.ring`), Leistungstests als Median (629a241), Duo bleibt (beobachten). Talent-Fehler (1689bac): kein Spielstand-Fehler â€“
wÃ¤hrend einer Welle ging HinzufÃ¼gen, aber nicht UmwÃ¤hlen/Entfernen/ZurÃ¼cksetzen/Seite; jetzt klarer Hinweis, Grund am Talent,
Warnung vor Wahl im Kampf, Haken â€žGewÃ¤hltâ€œ, Markierung gestrichelt cyan (Tests: talents, controls). TeststÃ¤nde nicht geÃ¤ndert.
MIMO: sechs Sturmgipfel-Gegner aufgenommen (0818e67). Patchnotes geprÃ¼ft (83ac07c). `docs/feedback-0.4.md` lokal gelÃ¶scht (online noch da).
**MIMO-Messung** (Bot im echten Spiel, Skripte im Scratchpad, Bilder keine): TeststÃ¤nde `teststand-alles-*` sind weit Ã¼ber echten
Spielern (Schaden Ã—100: Prestige 10, 100 TrophÃ¤en statt 10, MIMO +10). Profile: A = Teststand, B = MIMO +10 ohne Prestige, 11 TrophÃ¤en
(Ã—41), C = legendÃ¤r +5, Stufe 90 (Ã—7â€“15). Heute rÃ¤umen alle drei MIMO 1â€“20 in 3â€“18 s ab, MIMO-WÃ¤chter fÃ¤llt in 1â€“8 s (wie Aeryx).
Leben/Schaden steigen linear, MIMO-Versatz 72 â†’ innerhalb MIMO nur +24 % Leben von Welle 1 bis 20. **Vorschlag (wartet auf OK):**
`mimo.difficulty` hp 1,36 â†’ 2,2, damage 1 â†’ 1,3; neues Feld `difficulty.growth { hp: 0.12, damage: 0.04 }` je Welle zusammengesetzt
(kleine ErgÃ¤nzung in `waves.scalingFor`, nur Welten mit dem Feld); `mimoGuardian` Leben 3200 â†’ 4800. Gemessen: C schafft 1â€“9, WÃ¤chter
10 schaffen 2 von 5 (26â€“34 s), B fÃ¤hrt bei ~40, A bei ~50 an die Wand.
**Etappe D ist komplett abgenommen** (04.12.2026, vom Nutzer gespielt). Zu Aeryx: â€žDer Boss ist sehr gut so.â€œ Aeryx-Werte NICHT Ã¤ndern.
**E Teil 1 bearbeitet** (04.12.2026; Commits 59ed4c4, 77077c6, c7a7cef; Bilder `Ausgaben/0.4-e1-*.png`). Behoben:
`_statusArea` ohne Allokation; Warnkreise/BÃ¶en/Stromwand-Vorwarnung ohne neue Farb-Strings/Arrays je Bild; **Obergrenze 36
Warnkreise** galt nicht fÃ¼r gleichzeitig ausholende Gegner (Welle 59: bis 79 Kreise, davon 65 Blitzlinien) â†’ `busy()` zÃ¤hlt
Ausholende mit, jetzt max. 36 (Test in `worlds.test`). GeprÃ¼ft, ohne Fehler: SchlÃ¼sselsteine (kein SelbstauslÃ¶sen, `noProc` korrekt;
Messwerte mit/ohne: KÃ¶cher dicht 2,97 / Gruppe 2,83 / Einzel 1,91 Ã—; Blutsturm 2,70 / 1,17 / 1,51 Ã—; Glutkern 1,69 / 0,99 / 1,49 Ã—;
Duo 1,42 / 1,41 / 1,37 Ã— â€“ Blutsturm und Glutkern = Messartefakt unsterblicher dichter Puppen). Bund der Wildnis 5,8 %/s netto Heilung,
Kriegsbanner Gruppe +31 % (Baum Schutz). Leistung 80 Sturmgipfel-Gegner: ~9â€“10,5 ms, fast nur Rastern von Linien (Gegner 7,6 ms);
JS 0,8 ms. **Warten auf OK des Nutzers:** KÃ¶cher `damage 80` â†’ `ofBasic 3`; optional Duo `ofBasic 2` â†’ `1,5`; Vorschlag
Sprite-Cache fÃ¼r Gegnerformen; Vorschlag Markierung fÃ¼r Schattendiener in dichten Gruppen (unter Gegnern kaum sichtbar).
Nebenbefund (nur gemeldet): BestienzÃ¤hmer-SchlÃ¼sselstein â€žUrinstinktâ€œ heilt 19,4 %/s.
**D Teil 2 gebaut** (03.12.2026; Commits 98eb417, 7a2d734, 6abca93; `docs/technik.md` Abschnitt 3 â€žKartenweite Musterâ€œ und â€žEndboss SturmfÃ¼rst Aeryxâ€œ):
1. Kartenweite Muster: Daten `js/data/mapPatterns.js` (`skyRift` Ruhepunkte, `thunderNet` Gitter, `stormRings` Ringe, `stormHeart` Sturmwand,
   `greatGale` Orkan + TrÃ¼mmer), Logik in `worldHazards.mapPattern()` (ein Muster gleichzeitig, Pool, `stop`/`clearOwner`), Gegneraktion
   `{ type: 'mapPattern', pattern }`. Fairness rechnerisch in `enemies.test` (kÃ¼rzester Fluchtweg in echten Mustern â‰¤ langsamste Klasse Ã—
   (windup âˆ’ 0,25 s); gemessen: skyRift 130/218, thunderNet 44/200, stormRings 80/200 px, Wand 70/190 px/s).
2. Endboss `aeryx` im Sturmgipfel (3000 Leben, 29 Schaden, Phasen 60 %/25 %, Phase 3 Sturmwand), TrophÃ¤e `trophy-aeryx`, 7. Bosstalentpunkt
   (`max` 31), Welttext/Weltkarte/Patchnotes. StÃ¤rke Welle 10: KristallwÃ¤chter 2,4 Mio., Aeryx 6,3 Mio. (Ã—2,6), MIMO-WÃ¤chter 9,5 Mio. (Ã—1,5).
3. MIMO-Zusatzwurf `rewards.bossBonus { mimoWeapon: 0.05, firstWin: 0.15 }`, `itemGen.bossBonusChance()` fÃ¼r Wurf und Weltkarte, nur
   Weltboss selbst (nicht `summoned`). Erstsieg mit frischem Stand im echten Spiel geprÃ¼ft (GlÃ¼glÃ¼, legendÃ¤r, Talentpunkt, MIMO-Waffe Sturm).
4. Leistung Aeryx Phase 3 + Muster + 60 Gegner: Zeichnen 9,7 ms, Logik 0,02 ms (Grenze 12 ms, nichts erhÃ¶ht).
Bilder: `Ausgaben/0.4-d2-*.png`. Tests: enemies 49, balance 11, worlds 39, release 26 (mit neuer Fixture), alle Pflichtseiten grÃ¼n.
**Echter Stand eines Mitspielers (0.3.3, Format 13, Nekromant 9):** lokal importiert, Migration erhÃ¤lt alles. Fixture
`tests/fixtures/save-v0.3.js` (nur Zeitstempel anonymisiert) + Test in `release.test` mit OK des Nutzers (04.12.2026)
committet.
**FÃ¼r Etappe E notiert:** Aeryx-Werte nach Spieltest (Leben, Abklingzeiten, Muster-Schaden 0,6â€“1,5 Ã—), Sturmwand startet bei 900 px (zunÃ¤chst
auÃŸerhalb des Bildes). Mini-Boss-Test war selten zufÃ¤llig rot (Sturmangriff ab 160 px) â€“ Test setzt den Spieler jetzt alle 3 s auf Abstand.

### Davor: Etappe D Teil 1
**D Teil 1 ist abgenommen** (03.12.2026, vom Nutzer gespielt: â€žSpieltest war gut, passt allesâ€œ; 3 Commits, `docs/technik.md` Abschnitt 3 â€žPhasenâ€œ und â€žAktionen der Mini-Bosseâ€œ):
1. Phasen-System `phases: [{ threshold, patterns|abilities, â€¦ }]`, `enrage` bleibt Sonderfall (intern eine Phase ohne Pause, alte Bosse
   unverÃ¤ndert). Boss-Balken zeigt alle Schwellen, Wechsel = Zustand `phase` (Standard 0,8 s), hÃ¶chstens 1 s unverwundbar.
2. Aktionen `tornado`, `vortex`, `rods` (Wirbel/Sog/StromwÃ¤nde in `worldHazards.js`, Sog gedeckelt auf 60 % Lauftempo). Blitzstab
   `lightningRod` = Hindernis (`prop`, `static`): zÃ¤hlt nicht als Gegner, keine Belohnung, keine Kill-RÃ¼ckmeldung.
3. Mini-Bosse `cycloneWarden` (1150 Leben, ab eff. Welle 25) und `stormSmith` (1200, ab eff. Welle 35), je 3 Phasen (60 %/30 %),
   `intro: true` â†’ groÃŸe Einblendung â€žMini-Boss Â· Sturmgipfelâ€œ. Ersetzen `giantTroll`/`orcWarlord` im Sturmgipfel.
Tests: enemies 45 (Phasen, Vorwarnung, Ausweg rechnerisch, LÃ¼cke, AufrÃ¤umen), balance 10 (Mini-Bosse zwischen Kristall und MIMO),
worlds 36 (Leistungstest beide Mini-Bosse Phase 3 + 60 Gegner: Zeichnen ca. 10 ms ohne Grafikkarte). Bilder: `Ausgaben/0.4-d1-*.png`.
**FÃ¼r Etappe E notiert:** Werte der Mini-Bosse nach dem Spieltest (Abklingzeiten, Wirbel 55 px/s, Sog 0,4/0,5, Stab-Leben 45 Ã— Boss-Skalierung).
Der Leistungstest â€ž80 Sturmgipfel-Gegnerâ€œ lag heute bei 11,6â€“12,2 ms (Grenze 12, frÃ¼her 9,0) â€“ Rechnerlast; bei Bedarf beobachten.

**C ist abgenommen** (03.12.2026, vom Nutzer gespielt). Teil 2: â€žMan kann immer gut ausweichen, fÃ¼hlt sich gut an.â€œ Teil 1: â€žDer Sturmgipfel
fÃ¼hlt sich gut anâ€œ. BÃ¶en und Blitze auÃŸerhalb der Mini-Boss-Wellen bleiben, wie sie sind. Bilder: `Ausgaben/0.4-c1-*.png`, `0.4-c2-*.png`.
**C Teil 2** (4 Commits, `docs/technik.md` Abschnitt 3 â€žBlitze der Gegnerâ€œ): Wetter ruht auch in Mini-Boss-Wellen;
Aktionen `groundStrike`, `strikeLine`, Kette bei `explode`, `push`; sechs eigene Gegner (`sparkImp`, `windSpirit`, `stormHarpy`,
`thunderShaman`, `stormGolem`, `thunderCloud`), alle geliehenen normalen Gegner sind raus. `stormHarpy` = Werte der Harpyie, eigene Optik;
die Harpyie der anderen Welten ist unverÃ¤ndert. Die Gewitterwolke ist **Elite**, weil die Welt sonst keine hÃ¤tte (Elite-Quests, Materialien).
Bilder: `Ausgaben/0.4-c2-*.png`. Leistungstest (80 Gegner, BÃ¶e, Blitze) in `tests/worlds.test.html`; Zeichnen ohne Grafikkarte gemessen:
9,0 ms je Bild statt 5,7 ms mit den geliehenen Gegnern, Logik unter 0,1 ms.

**TeststÃ¤nde in `Ausgaben/` (nie hochladen, im privaten Fenster importieren):**
- `teststand-alles-<klasse>.mbsave` (magier, krieger, waldlaeufer, nekromant, bestienzaehmer): Stufe 100, volle MIMO-AusrÃ¼stung +10, alle
  Welten offen; alle starten im Sturmgipfel, Welle 3. **Auch Hilfe fÃ¼r die MIMO-Messung in Etappe E.** Den echten weit gespielten
  Spielstand ersetzen sie nicht (Test dafÃ¼r in 0.5).
- `teststand-sturmgipfel-welle3.mbsave` (Nekromant Stufe 78, MIMO offen), `â€¦-welle9.mbsave` (MIMO gesperrt, Welle 10 = Boss schaltet frei).

**Sturmgipfel ist seit D Teil 2 komplett eigen** (Gegner, Mini-Bosse, Endboss Aeryx). `js/save/slots.js` (`bosses`): geteilter Boss zÃ¤hlt
nur fÃ¼r die erste Welt â€“ bleibt so (schadet nicht). `companions.js` Kristallwesen bleibt an `crystalWarden` gebunden.

**FÃ¼r Etappe E notiert:** Werte der Gefahren (Schaden 16 Ã— Wellenfaktor, 35 % Gegnerleben je Blitz, HÃ¤ufigkeit) nach dem Spieltest prÃ¼fen.
Ebenso Werte der sechs neuen Gegner und die Obergrenze von 36 Warnkreisen (`ENEMY_STRIKE_CAP`), falls es in hohen Wellen unÃ¼bersichtlich wird.

## Etappe B (Teil 1 und 2) ist abgenommen
**Am 03.12.2026 vom Nutzer mit PS5-Controller getestet und abgenommen** (beide Teile). B Teil 2 (3 Commits, `docs/technik.md` Abschnitt 9 â€žSteuerungâ€œ): alle MenÃ¼s per Controller (`focusNav`, MenÃ¼-Ãœbersicht,
Bildschirmtastatur), Texte und Symbole je GerÃ¤t (`controlTexts`), freie Belegung (`bindingsView`, Speicherformat bleibt 16). Bilder: `Ausgaben/0.4-b2-*.png`. Offen: â€žDatei wÃ¤hlenâ€œ (Import) braucht per Controller je nach Browser doch Maus oder Tastatur.
Nachgebessert (1280Ã—800): KaufknÃ¶pfe im Shop auch mit der Maus ganz sichtbar, Inventar-SchlieÃŸen fest oben rechts, Steuerkreuz-Symbole im
Kampf-HUD grÃ¶ÃŸer.
**B Teil 1 ist abgenommen** (03.12.2026, vom Nutzer mit PS5-Controller getestet: DualSense, Kabel, Opera; `docs/technik.md` Abschnitt 9 â€žSteuerungâ€œ): Aktionen statt fester Tasten, Speicherformat 16 (vollstÃ¤ndig fÃ¼r Teil 1 und 2:
`bindings`, `aimAssist`, `deadzone`, `vibration`), Controller im Kampf. Die Gamepad API ist unter `file://` in Edge verfÃ¼gbar (geprÃ¼ft ohne echten
Controller); Firefox und Chrome waren nicht installiert. Xbox-Controller, Steam Deck und Bluetooth sind noch nicht getestet. Ohne Standard-Zuordnung kommt ein Hinweis statt falscher KnÃ¶pfe.

**Etappe A ist komplett** (Teil 2 abgenommen; Bausteine, Kriegsbanner, Jagdmond, PortrÃ¤t-Einblendung: `docs/technik.md` Abschnitt 4).
Abklingzeiten 70â€“75 s und neue Werte sind Ã¼bernommen und nachgemessen: alle fÃ¼nf Klassen im Schnitt innerhalb von Â±15 %
(`Ausgaben/0.4-a2-messung-ultimative.md`, Abschnitt â€žNachmessungâ€œ). Messskript: `Ausgaben/messung/` (`mess.txt` mit `__CAND__`/`__ONLY__`
ersetzen, starten Ã¼ber `shot.ps1 -Script â€¦ -Out â€¦`). Drop-Raten und allgemeine Schwierigkeit NICHT Ã¤ndern (Beschluss).
Handy-Korrekturen sind eingebaut (auch â€žWelle geschafft!â€œ und â€žTalentpunkte freiâ€œ). Bilder: `Ausgaben/0.4-a2-*.png`, `0.4-a3-*.png`.

**FÃ¼r Etappe E notiert (bis dahin nichts Ã¤ndern):**
- SchlÃ¼sselsteine mit auffÃ¤llig hohem Schaden in der Simulation. **Zuerst prÃ¼fen, ob es ein Fehler ist** (z. B. AuslÃ¶ser zu oft, Explosion lÃ¶st sich
  selbst aus, oder nur ein Artefakt der Simulation mit dicht stehenden Dauergegnern), erst danach Ã¼ber Werte reden. Dauergegner/Gruppe gegen den Aufbau
  ohne SchlÃ¼sselstein: ElementarkÃ¶cher `rw_elementQuiver` (5466/4037 statt 1877/1458), Blutsturm `wb_bloodStorm` (3133/1583 statt 1748/1167),
  Glutkern `mf_emberCore` (4031/1658 statt 2227/1566), TÃ¶dliches Gespann `bh_duo` (2872/2410 statt 1820/1723).
- Bund der Wildnis: Selbstheilung im Spieltest beobachten (Simulation: heilt netto ca. 5,9 % Leben pro Sekunde, SchlÃ¼sselsteine ca. 2,0 %).
- Kriegsbanner im Baum â€žSchutzâ€œ gegen Gruppen +25 % (Schnitt der Klasse ist in Ordnung).

**A Teil 1 ist abgenommen** (`docs/technik.md` Abschnitt 4 â€žUltimativeâ€œ): Platz 5/G + Touch-Knopf, 4. Wahl auf Ebene 6 fÃ¼r Magier, Nekromant und
BestienzÃ¤hmer (234 Talente), Seelenklinge = Seelenraub, Ewiger Monarch, Schwerkraftbrunnen, Migration 14 â†’ 15 mit Hinweis.
Bilder: `Ausgaben/0.4-a1-*.png`, VerbÃ¼ndete bei Treffern: `Ausgaben/0.4-0c4-*.png`. Der Stand `Ausgaben/spielstand-0.3.3-magier-stufe10.mbsave`
wurde lokal geladen: alles gleich.
In `release.test` den Test â€žKrieger und WaldlÃ¤ufer: Umstellung Ã¤ndert nichtsâ€œ behalten (die Migration betrifft sie nicht).
**Etappe 0 ist komplett abgenommen.** Form und Proportionen der Titelfigur bleiben.
Teil 2: Weltszenen als Daten (`js/data/titleData.js` â†’ `js/ui/titleBackdrop.js`), Banner, TrophÃ¤en (`trophy-<Boss-ID>` in
`js/data/icons.js`), Handy- und Steam-Deck-Anordnung, Datenschutz Abschnitt 5 wÃ¶rtlich eingebaut (Test SchlÃ¼ssel â†” Text in `title`).
Korrekturen davor (eigener Commit): MIMO-Brustplatte, Symbole, Schwarzes Loch/Schattenkugel durchsichtig und unter den Gegnern.
Details: `docs/technik.md` Abschnitt 7. Bilder: `Ausgaben/0.4-0c2-*.png`, `0.4-0c3-*.png`.
Start: Titelbildschirm â†’ `title.play(slot)` â†’ `playSlot()` â†’ `loop.start()`. Dateien: `js/ui/titleScreen.js` (DOM), `titleScene.js` und
`titleBackdrop.js` (Canvas), `slotManager.js` (Verwaltung), `focusNav.js` (Pfeile/Enter/Esc; `move()`, `activate()`, `back()` fÃ¼r
Etappe B), `js/save/slots.js`. Testseiten mit Spiel-iframe starten Ã¼ber `G.game.title.play(1)` (erst bei `readyState` complete klicken)
und schÃ¼tzen eigene StÃ¤nde mit `tests/save-keys.js`.
Offen:
1. Testpunkt Handy-Leistung 1 entfÃ¤llt (Beschluss Mobil oben).
2. Nekromant (erledigt): GrÃ¶ÃŸe von VerbÃ¼ndeten steckt nur noch in `s.radius`; Schattenwesen liegen unter Gegnern und Vorwarnungen
   (`summons.renderGround`, Rand `servants.rim`). Nach dem nÃ¤chsten Spieltest fragen, ob Diener in dichten Gruppen gut genug zu sehen sind.
3. Datenschutz: Abschnitt 5 mit den zwei Ã„nderungen des Nutzers eingebaut, keine offenen Abweichungen. â€žStandâ€œ ist der
   2. Dezember 2026 â€“ beim Release von 0.4 prÃ¼fen.
4. Etappe C: Sturmgipfel-Szene nur als Daten ergÃ¤nzen (`clouds`, `flash`, `drift` mit `stretch`), Symbol `trophy-<Boss-ID>`.
5. Mitwirkende: LAYU + ALTCHA (`vendor/altcha/LICENSE.txt`), **keine Tester-Zeile** (kommt spÃ¤ter).
6. Echter Spielstand des Nutzers (weit gespielt): **auf 0.5 verschoben**; sobald er da ist, anonymisierte Fixture `save-v0.3-nutzer.js` (`save-v0.3.js` ist seit
   04.12.2026 der Stand des Mitspielers; Plan 0.1 Punkt 1; Felder vor dem Commit zeigen).
7. Teile aus der MIMO-Welt mit Seltenheit Normal bis LegendÃ¤r bleiben dunkelviolett (Herkunftsfarbe, bewusst nicht geÃ¤ndert).
Prompts je Etappe: `Ausgaben/prompts-0.4.md` (nur den passenden Abschnitt lesen). Grundlagen:
- `docs/feedback-0.4.md` â€“ am 04.12.2026 gelÃ¶scht (alles umgesetzt: Ultimative als 4. Wahl auf Ebene 6, Seelenklinge,
  Sturmgipfel-Versatz vor MIMO, Magierfarbe). Liegt online noch im Branch, weil `publish.ps1` nichts lÃ¶scht.
- `docs/welten/sturmgipfel.md` â€“ neue Welt; kommt VOR die MIMO-Dimension: Sturmgipfel bekommt `waveOffset` 60,
  MIMO rÃ¼ckt auf 72 (`difficulty.hp`, `scoreFactor`, `unlock`, `tierOffset`, Belohnungen mit verschieben;
  SpielstÃ¤nde, die schon in MIMO sind, bedenken)
- `docs/roadmap.md` Abschnitt 0.4 â€“ Controller (Xbox/PlayStation/Steam Deck, MenÃ¼s komplett per Controller)
- `docs/beschluss-turm-dungeons.md` â€“ Turm 0.6 (am 04.12.2026 aus 0.5 verschoben), Dungeons ab 0.7: Systeme so bauen, dass sie wiederverwendbar sind
- `docs/ideen-0.5.md` â€“ Ideen fÃ¼r 0.5 (Elite-Varianten), nicht in 0.4
- Restliche Texte auf `G.t()`: in kurzen eigenen Sitzungen pro Datei (Datendateien: talents, abilities, items,
  quests, enemies, worlds, companions, summons, classes, upgrades, prestige, crafting, chests) â€“ **nicht in Etappe E**

## Offene Punkte aus 0.3.3
- âœ” Vom Nutzer getestet, alles in Ordnung (02.12.2026): Umzug mit eigenem Spielstand, Testnachricht Ã¼ber das
  Kontaktformular, Handy-Leistung bei vielen Gegnern
- Handy-Leistung in 0.4 prÃ¼fen: entfÃ¤llt (Beschluss Mobil oben). Stellschraube fÃ¼r spÃ¤ter: `js/data/waves.js:42`, `maxAliveCap`
- Nach dem nÃ¤chsten Spieltest nachjustieren: `js/data/balance.js:16` (Gegner), Noten der Meisterschaft
  `js/data/mastery.js:23`; Nekromant/BestienzÃ¤hmer prÃ¼fen (VerbÃ¼ndete fallen seit 0.3)
- âœ” ALTCHA-Lizenztext (MIT, samt Svelte) liegt in `vendor/altcha/LICENSE.txt`; fÃ¼r Steam/App mit ausliefern
- `README.md` liegt nur online in `mimo` (aus dem Anlegen des Repos) â€“ harmlos, bei Gelegenheit lÃ¶schen
  (`publish.ps1` lÃ¶scht nichts, siehe unten)

## Bekannte Baustellen
- ZustÃ¤nde (Gift/Verlangsamung) wirken nicht auf VerbÃ¼ndete: `js/systems/summons.js:67` (`damageAlly` ignoriert
  Effekte, bewusst einfach)
- `js/systems/talentEffects.js:807` `_statusArea` legt pro Aufruf ein Optionsobjekt an (Kleinigkeit)
- `publish.ps1:173` lÃ¶scht online nichts (â€žnur onlineâ€œ) â€“ LÃ¶schen per gh-API-Commit (Beispiel 6113db2)
- Nicht Ã¼ber `G.t()`: `<title>`/Meta in `index.html:6` (Linkvorschau), Rechtsseiten `impressum.html`,
  `datenschutz.html`, `kontakt.html` und `umzug/index.html` (bewusst deutsch, bei Englisch 0.9 Ã¼bersetzen)
- Feuer-Talente/Feuerball in Orange â€“ laut Art-Direction fÃ¼r Gegner reserviert â†’ beim Visual-Overhaul (0.6)
- Altes Repo `magierballerung`: unbenutzte Branches `dev`, `patch/0.1`â€“`patch/0.4` (verschwinden mit dem Archivieren)
- KÃ¼nftige Hotfixes, wenn schon 0.4-Spielcode auf `patch/0.4` liegt: eigenen Branch von `main` â€“ dafÃ¼r `publish.ps1`
  erweitern (Release von wÃ¤hlbarem Branch; Muster `patch/X.Y.Z` ist bereits erlaubt)

## Entscheidungen (mit Grund)
- 8 statt 10 Klassen bis 1.0 â€“ lieber jede Klasse vollstÃ¤ndig und hochwertig
- RÃ¤nge alle 7 Stufen â€“ mit 6 war der Magier auf Stufe 30 doppelt so schnell wie in 0.1
- Talentpunkte aus Endbossen und die Meisterschaft Ã¼berstehen Prestige â€“ Prestige soll nicht alles wegnehmen
- Lebensraub nur bei eigenen Treffern; Talent-Folgeschaden ist `noProc` (keine Endlosketten)
- VerbÃ¼ndete mit Leben: Bosse zielen immer auf den Spieler, Begleiter unangreifbar, Leben als Anteil am Spielerleben
- Meisterschaft: Marken je Klasse, beim Stufenaufstieg nur Voraussetzung (nicht verbraucht)
- Weltwechsel: Welle 1 einer neuen Welt â‰ˆ Welle 13 der vorherigen (Leben +6 % je Welt, Schaden 1)
- Umzug 0.3.3: neues Repo mit Custom Domain, altes Repo ohne Domain als Umzugsseite; SpeicherschlÃ¼ssel/`gameId`
  bleiben `magierballerung`
- Release nur auf â€žPatch hochladenâ€œ + â€žJaâ€œ; `publish.ps1` lÃ¤dt nur auf `patch/X.Y`

## Wo liegt was
- `js/main.js` â€“ verbindet alle Systeme, Speicher-Slices, EventBus, Umzug (`receiveTransfer`), Rechts-Links
- `js/core/i18n.js` + `js/data/lang/de.js` â€“ Texte; `js/core/events.js` â€“ Ereignis-Bus
- `js/data/talents.js` / `js/systems/talents.js` / `js/systems/talentEffects.js` â€“ Talente
- `js/systems/skillTree.js`, `js/data/abilities.js`, `js/systems/abilities.js` â€“ FÃ¤higkeiten
- `js/systems/combat.js`, `js/entities/player.js` â€“ Treffer, ZustÃ¤nde / Spielerwerte (Getter)
- `js/entities/enemy.js`, `js/systems/enemyAI.js`, `js/systems/enemySystem.js` â€“ Gegner, Zielwahl, Treffer
- `js/systems/summons.js` / `js/systems/allyAI.js` / `js/data/summons.js` â€“ VerbÃ¼ndete
- `js/data/mastery.js` / `js/systems/mastery.js` â€“ Klassen-Meisterschaft
- `js/data/worlds.js`, `js/data/waves.js`, `js/systems/waves.js`, `js/data/balance.js` â€“ Welten, Wellen, Balance
- `js/save/saveManager.js`, `js/save/slots.js`, `js/save/migrations.js`, `js/save/transfer.js` â€“ Speichern, PlÃ¤tze, Umzug
- `js/data/config.js` â€“ Version, SpeicherschlÃ¼ssel, `G.legal` (Impressum/Datenschutz/Kontakt)
- `umzug/` â€“ Umzugsseite der alten Adresse (`publish.ps1 -MovePage`); `impressum.html`, `datenschutz.html`,
  `kontakt.html`, `vendor/altcha/` â€“ Rechtsseiten und Kontaktformular
- `js/data/patchnotes.js` + `CHANGELOG.md` â€“ Patchnotes (wortgleich)
- `publish.ps1` â€“ Hochladen auf den Patch-Branch, Release, Tags, Umzugsseite (gh CLI)

## Tests
- Immer Ã¼ber `tests/run-tests.ps1` â€“ gibt nur â€žname: x/y bestandenâ€œ bzw. die fehlgeschlagenen PrÃ¼fungen aus
- WÃ¤hrend der Arbeit nur betroffene Seiten: `powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1 -Only talents,abilities`
- Alle Seiten nur vor â€žPatch hochladenâ€œ (einige Minuten); Seiten mit Spiel-iframe laufen in Echtzeit
- Seiten: abilities, allies, balance, classes, controls, crafting, enemies, game, i18n, items, mastery, patchnotes, polish,
  quests, release, save, shop, slots, talentblocks, talents, talenttrees, title, umzug, worlds
