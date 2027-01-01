# Übergabe – Stand 01.01.2027 (**0.10 Dungeon in Arbeit** auf `patch/0.10` (von `patch/0.9`), D2a–D2d fertig; G.VERSION 0.9, Format 24; 0.9 veröffentlicht `v0.9`; Browser unverändert 0.5.1)

## 0.10 Start + Etappe D2 Teil 1 (D2a–D2d) (01.01.2027, patch/0.10) – ohne Formatänderung, kein Zugang für Spieler
- Start: `## 0.10 (in Arbeit) – Versunkene Sonnenzitadelle` in CHANGELOG/patchnotes, `$devBranch = 'patch/0.10'`, `$devBase = 'patch/0.9'`, CLAUDE.md/Roadmap,
  Beschlüsse in patch-0.10-dungeon-plan.md (Abschnitte 2/3/4/7/9) und patch-0.10-bosse.md Abschnitt 8. Commits: 40701ff Start, 0e84dd6 D2a, 93c8658 D2b, 423f079 D2c, f2db915 D2d.
- D2a `js/data/dungeon.js` + `js/systems/dungeonMap.js` (Erzeuger aus entwurf/…/gen.js, mulberry32, nie Math.random). D2b `G.DungeonWalls` an `G.obstacles.setRoom(…, walls)`
  (Kollision Spieler/Gegner/Geschosse/Begleiter; ohne Dungeon walls = null). `js/world/dungeonScene.js` Zeichnen. `G.game.dungeonEnter(seed)/dungeonLeave()` nur für Tests, kein Menü.
  D2c Wegeraster (BFS ab Spielerfeld, Reichweite flow.radius 70). D2d Sicht/Landung: `sees`, `landSpot`, `placeFrom`; Treffer, Sprünge, Blink, Diener, Beschwörungen,
  Partnerwahl, Felder, Sog, Statusverbreitung, Beute/Magnet – alles nur mit `G.obstacles.walls`.
- Tests: Pflichtseiten dungeon/tower/worlds/obstacles/abilities/allies/classes/enemies zuletzt GESAMT: 416/417 (einmal Ymrak-Wackler, danach 2× enemies 109/109);
  davor 416/417 nur Aeryx-Leistung 12,15 ms bei Last. dungeon 25/25 (alle 7 Klassen jede Fähigkeit an der Wand, 17 Angriffsarten).
- Leistung enemies/worlds 3× abwechselnd gegen v0.9: gleich (`Ausgaben/0.10-dungeon/d2/messung.md`). MIMO + OBS liefen (nicht beendet).
  Bilder `Ausgaben/0.10-dungeon/d2/karte-startwert-7.png`, `gegner-um-die-ecke.png` (Skript d2.shot.js für shot.ps1).
- Offen/für später: D2e–D2h (eigener Auftrag; D2e Schlafen/Aufwachen, D2g Turm/Weltwechsel im Dungeon sperren). Gegner-Platztausch kartenweit erst mit D2e prüfen.
  `setSolid` (Siegeltor öffnen) informiert obstacles.version/Karten-Raster noch nicht (D3/D4). Wackler: worlds Aeryx „Spielgefühl auf Hoch“ (Grenze 12 ms) unter Last,
  enemies „Frostriese Ymrak … kein Fenster nach dem Prall am Eisblock“ einmal. Im Gang laufen Gegner hintereinander (Bild 2) – Gruppenverhalten ggf. D2e.

## Release 0.9 veröffentlicht (01.01.2027, patch/0.9) – Paladin freigeschaltet, Version 0.9, Format 24
- Schritt 1: Leistung enemies/worlds 3× abwechselnd gegen v0.8 gleich (ein Wackler in enemies, 8 Wiederholungen grün). Füchsin E20 ohne Fluss 15 Startwerte: vor P5b 12/15, jetzt 14/15 → Streuung.
- Schritt 2: classes.js (2 Zeilen), G.VERSION 0.9, package.json 0.9.0, Datum 01.01.2027 + drei short-Zeilen (Titelkarte). Spielprüfung, Controller, Umstieg 0.8 → 0.9, Bilder: `Ausgaben/0.9-release/pruefung-schritt1.md`.
- Alle Tests: GESAMT: 1186/1186 bestanden. Offen zur Entscheidung: quests.js:63 „allen 6 Klassen“, „Ultimative Himmelsurteil“, Sicherungssatz für 0.7-Springer.
- Nach „Ja“ (01.01.2027): quests.js:63 „Mit 6 Klassen …“, „Ultimative Fähigkeit Himmelsurteil“ (Fund 3 bleibt), Tests quests/patchnotes/i18n/release 77/77.
  Upload patch/0.9 Commit ff18efc; DryRun + LocalBuild ok; **Vorabversion v0.9 angelegt** (vier Anhänge, latest weiter v0.8, main 1a6318f).
- Testordner `%USERPROFILE%\Desktop\MIMO-Vorabtest-0.9` (zwei .cmd, profil-a-zip, profil-b-update mit vorabtest.json; 0.8 = Downloads\MIMO-windows (4)).
- Nutzer-Test ok: (a) neues ZIP startet, (b) Update 0.8 → 0.9, Krieger bleibt. Auf „OK, freigeben“: `-Promote` → v0.9 ist das neueste Release (4 Anhänge, MIMO-windows.zip),
  Download-Seite leitet auf v0.9/MIMO-windows.zip, main unverändert 1a6318f. Bauordner `%TEMP%\mimo-publish\upload-v0.9` gelöscht; Desktop\MIMO-Vorabtest-0.9 bleibt.
- Roadmap, Bauplan 0.9 und CLAUDE.md auf „veröffentlicht“ gesetzt. Hotfixes für 0.9 über `patch/0.9.Z` (Ablauf CLAUDE.md „Desktop-Hotfix“, `-FetchMain … -Tag v0.9`), 0.8.Z gibt es nicht mehr.
- Nächste Schritte: 0.10 Dungeon erst auf Anweisung (zuerst `## 0.10 (in Arbeit)` in CHANGELOG/patchnotes, dann `$devBranch = 'patch/0.10'`, `$devBase = 'patch/0.9'`;
  erste zweistellige Nebennummer: publish.ps1, Versionsanzeige und Update-Vergleich prüfen). Politur-Ideen art-director (Pause-Knopf in der Klassenwahl, Untertitel, Listenfiguren) für später.

## 0.9 Etappe P5b Bestienform + Füchsin (01.01.2027, patch/0.9) – ohne Formatänderung (Format 24), Paladin weiter gesperrt
- Fehler behoben: Bestienform-basicOverride bekam `manaCost: 0`, `animTime: 0.24` (vorher NaN → nie ein Klauenhieb, auch 0.8). player.attackAnimTime für attackProgress.
- Geistfüchsin `manaTempoExp: 0.5` (Erwachen erbt es). Tests abilities (alle Grund-/Ersatz-Angriffe gültig) + classes (Erwachen, Bestienform-Ablauf; Gegenprobe alter Stand scheitert).
- Messung `Ausgaben/0.9-p5b/messung.md` (Bot `Ausgaben/0.9-p5b/bot/`, „form“ = Baum mit Bestienform, Platz 4): Füchsin im Feld, Bestienzähmer mit Form E10 38 → 30 s. Nichts nachgeregelt.
  Bild `Ausgaben/0.9-p5b/bogen-bestienform.png` (art-director: in Ordnung; Politur-Ideen: spitze Krallenstriche, stärkere Prankenbewegung, Pranke wechseln).
- Offen: Leistung enemies/worlds gegen v0.8 ruhig messen (MIMO + OBS liefen, MIMO nicht beendet; v0.8-Kopie scratchpad …\395981142016\scratchpad\v08).
  Lebensraub der Form im Spiel prüfen (Reserve-Vorschlag 12 % → 8 % bei Rang 5). Nebenbefund hud.js:410 Abklinganzeige nutzt Klassen-Abklingzeit.

## 0.9 Etappe P5 Mana-Kosten des Grundangriffs (01.01.2027, patch/0.9) – ohne Formatänderung (Format 24), Paladin weiter gesperrt
- Magier/Nekromant: Kosten des Grundangriffs ÷ √Angriffstempo (nur Tempo > 1). Daten `attack.manaTempoExp: 0.5` (classes.js), Rechnung nur player.js Grundangriff.
  Keine Anzeige der Grundangriff-Kosten im Spiel (geprüft). Patchnotes Balance (redakteur, keine Widersprüche). 4 neue Tests in classes.
- Messung `Ausgaben/0.9-p5/messung.md` (Bot `Ausgaben/0.9-p5/bot/`, Vorher-Kopie im Scratchpad vorher-p5): mit Fluss Magier E10 60 → 23 s, Nekromant 46 → 31 s
  (Krieger 24, Waldläufer 28) – im Bereich, kein Nachregeln. Wald frisch: Rauschen. Kein unendliches Mana (Grenztempo steigt, Nekromant mit Fluss + Unendlichkeit 6,6).
- Offen für den Nutzer: Geistfüchsin gleiches Mana-Muster (am Boss scheitern 39–58 % der Grundangriffe, Mana 11–23 %) – nur gemessen.
  Nebenbefund code-pruefer: Bestienform-basicOverride (abilities.js:821) ohne manaCost → `mana >= NaN` → Klauenhieb vermutlich nie (schon 0.8), im Spiel ungeprüft.
- Nächste Schritte: wie bisher Spieltest/Abnahme → Freischaltung → Vorabtest → Release (nur auf „Patch hochladen“ + „Ja“).

## 0.9 Etappe P4b (01.01.2027, patch/0.9) – ohne Formatänderung (Format 24), Paladin weiter gesperrt
- Porträts neu im Stil der Titelfigur (Entwurf entwurf/0.9-p4b/, Bögen Ausgaben/0.9-p4b/bogen-portraets.png + bogen-kampf.png, Urteil art-director.md: „gleiche Figur“).
  Achtung Ausschnitt: rechter Streifen schneidet OBEN LINKS, linker Streifen UNTEN RECHTS.
- Zorn: kostenlos war schon seit P2 (getManaCostMultiplier); neu nur Beschreibung, Patchnotes, Test. Letzte Zuflucht: Test mit echtem Pyrkarun-Todesangriff, Verhalten unverändert.
- Rahmenfarbe: classes.js portraitFrame (Paladin #8fc8ff / Finsternis #e3e8f0), ultimatePortrait.load. Freigabe-Kopie scratchpad/frei auf P4b-Stand gebracht.
- Nächste Schritte: Nachtauftrag N2 (Release-Vorbereitung ohne Release) … laut Nachtbericht.

## Nachtauftrag Schicht 2 (01.01.2027 ab 03:00, patch/0.9) – nur Pläne, Entwürfe und Messungen, kein Spielcode geändert
- **Balance-Befund (wartet auf den Nutzer):** Magier und Nekromant verhungern am Mana, weil der Grundangriff Mana kostet und die Regeneration nicht mit der Ausrüstung wächst (auch in v0.8).
  Vorschlag: Kosten des Grundangriffs ÷ √Angriffstempo. Zahlen in Ausgaben/0.9-n3/auswertung-2.md, Bot 2 in Ausgaben/0.9-n3/bot2/ (kurze Parallelläufe, 300 Kämpfe in 90 s).
- Alle Testseiten (fünf Gruppen): 1179/1180, der eine Fehler war ein Wackler in obstacles (Aeryx, Wolkensturz): Ein Gegner der laufenden Welle tötete die Testfigur mitten im Sprung. Test behoben, 14/14 Wiederholungen grün. Kein Spielfehler.
- Umstieg: Prestige und Turm-Fortschritt 0.8 → 0.9 gleich; Paladin-Stand bleibt in 0.8 gesperrt und byte-gleich (Ausgaben/0.9-release/umstieg.md).
- Turm-Ruckler mit Grafikkarte 134–192 ms, ein Bild beim Szenenwechsel; Vorschlag Blende in 0.10. Dungeon-Versuch mit Grafikkarte: 99 % der Bilder unter 20 ms.
- N5: alle Gegner, Varkalon, Aurelith neu mit Bewegung (entwurf/0.10-dungeon/look/figuren.js, bewegung.html, Bögen Ausgaben/0.10-dungeon/look/r5-*.png).
- N6: Klingentänzerin neu nach Vorlage 09 (tanz.js, Bögen r4-*.png); Plan 0.11 jetzt mit Fähigkeiten, Waffen, drei Talentbäumen, gefährlichen Kombinationen. Kein Mana.
- Plan 0.10: Runenstein-Rechnung für zwei Stände, D2 in acht Teilschritten. Plan 0.12: Aussehen je Waffe, 52 statt 48 Formen.
- Nächste Schritte: Fragen in den Plänen beantworten lassen; 0.9 Spieltest und Abnahme → Freischaltung → Vorabtest → Release.

## Nachtauftrag N3–N7 (01.01.2027, patch/0.9) – nur Tests und Pläne, kein Spielcode geändert
- N3 Bot-Läufe (Ausgaben/0.9-n3/, Bot bot/bot.js, Läufe bot/runs/, Auswertung auswertung.md + out/summe-*.txt): 0 Fehler, 0 außerhalb, 0 Boss hängt.
  Dauerlauf 60 min Spielzeit mit Musik + Paladin: Heap gleich 73 MB, keine Fehler. Kein Spielfehler → keine Fix-Commits.
- Turm-Ruckler (turm/turm.md): erstes Bild ~117 ms = erstes drawImage des gebackenen Bodens (roomPainter.js), Speichern < 1 ms. Nicht behoben (nur verschoben), Vorschläge in turm.md.
- N4 Dungeon: Versuch entwurf/0.10-dungeon/versuch/ (gen.js, versuch.js, pruefung.node.js, messung.shot.js), Plan docs/patch-0.10-dungeon-plan.md, Bosse docs/patch-0.10-bosse.md.
- N5 Look-Entwurf entwurf/0.10-dungeon/look/, Bögen Ausgaben/0.10-dungeon/look/ (Runde 4 eingebaut, ungeprüft; Lesbarkeitstest lesbar.html). N6 Figur entwurf/0.11-klingentaenzerin/ (Runde 3, Mantel offen; Urteile Ausgaben/0.11-klingentaenzerin/entwurf/art-director.md). N7 Plan docs/patch-0.12-….
- Nächste Schritte: Fragen in den Plänen beantworten lassen; 0.9 Abnahme → Freischaltung → Vorabtest → Release.

## 0.9 Release-Vorbereitung N2 (01.01.2027, patch/0.9) – kein Release, Paladin gesperrt
- Tests items, vorschau.node.js, classes gelten jetzt gesperrt UND frei: beim Release nur noch zwei Zeilen in classes.js (Ausgaben/0.9-release/freischaltung.md).
- Freigabe-Kopie scratchpad/frei09: alle Seiten grün außer den (jetzt umgebauten) Sperr-Prüfungen. Umstieg 0.8 → 0.9 aller sechs Klassen ok, Paket ok gegen
  den 0.8-Updater, Aeryx gleich schnell wie v0.8 (Ausgaben/0.9-release/*.md). Plan Abschnitt 12 = Plan ↔ gebaut.
- Testfehler gefunden: balance „Getter lesen den abgeflachten Wert“ war datumsabhängig (neue Items schließen je nach Tag Quests ab → XP → Stufe);
  Vergleich jetzt auf gleicher Stufe. Patchnotes aufgeräumt (redakteur), Eisreich-Zahl nachgerechnet (27 %).

## 0.9 Etappe P4 Abschluss (31.12.2026, patch/0.9) – ohne Formatänderung (Format 24), Paladin weiter gesperrt
- Testfehler Zufall 1307049277 (tower, Skorvash): Testfehler, kein Spielfehler – mehrere Flächentreffer auf den betäubten Boss in einem Bild unter die 5-%-Grenze des Tests,
  Ebene endet, gepooltes Objekt neu vergeben. Schon in v0.8. Fix im Test: Grenze in e.absorb (auch innerhalb eines Bilds) + Prüfung „Boss noch im Kampf“ je Bild.
- Titelfigur (paladinLook.drawFront), Klassenwahl-Vorschau kleiner, Porträts (3 JPG, Entwurf entwurf/0.9-p4/), portraitUltimate hell/dunkel, ultimatePortrait.pending.
- Klänge wrathEnd/vowCast/graceBeam/skyVerdict/darkPath (effects.js, music.js), noFaithMark, Abzeichen lifeBack, Schlagspur-Kante 0,5. Plan Abschnitt 10 abgearbeitet (Stand im Plan).
- Messung `Ausgaben/0.9-p4/messung.md` (Bot `Ausgaben/0.9-p4/messung/`; runs/ enthält den Krieger-Stand eingebettet – lokal, löschen). Keine Werte geändert.
- Teststand `Ausgaben/teststand-0.9-p4-paladin72.mbsave` (Paladin St. 72, 11 Paladin-Waffen, legendäre Ausrüstung, Schutz-Baum; aus Testdaten).
- Bilder `Ausgaben/0.9-p4/bogen-*.png` (+ Einzelbilder, pfad/). Freigabe-Kopie im Scratchpad (frei/) – alle Seiten grün außer dem gewollten Sperr-Test items.
- Neue Tests: classes (Porträt hell/dunkel, Paladin-Rundlauf), music (Paladin-Klänge), talents (kein violettes Abzeichen).
- Offen für den Nutzer: Spieltest; Fragen Zorn = Fähigkeiten gratis?, Letzte Zuflucht gegen Todesangriffe?, Rahmen der Porträt-Einblendung Gold für alle Klassen.
- Nächste Schritte: Abnahme P4 → Freigabe-Schalter + Tests anpassen → Update-Test 0.8 → 0.9 → Release `-DesktopRelease -Tag v0.9` (nur auf „Patch hochladen“ + „Ja“).

## 0.9 Etappe P3b Balance (31.12.2026, patch/0.9) – ohne Formatänderung (Format 24)
- Abflachung: `G.balance.itemCurve` (js/data/balance.js, soft/scale: Schaden 120/60, Tempo 60/40, Krit-Schaden 150/75), Formel nur in
  `G.itemMath.diminish`, angewandt nur in `inventory._effective` (von totals() und effectiveDelta genutzt). Magische Klassen: Schaden + Magieschaden
  ein gemeinsamer Topf. t.raw = Rohsumme (Anzeige „(Summe X)“ im Inventar, Hinweis `inv.totDamped`), Tooltip-Vergleich = wirksamer Unterschied
  inkl. Waffenboni/Klassenregel (`inv.ttDamped` nur wenn die Kurve greift). Leben/Rüstung/Krit-Chance unverändert (Rüstung flacht schon ab, Krit-Chance max 95 %).
- Verbessern: statBonusPerLevel 0.06 (+10 = +60 %), jede Stufe ≥ +0,1, Deckel max × 2 bleibt (Platz für 0.12 Erwachen). Nur baseStats gespeichert → keine Migration.
  cleanupCandidates merkt verbesserte Teile nie vor (speicher-waechter: Vergleich kann kippen).
- Gegner: waves.js `scaling.late` {from 24, hp 0.0003, damage 0.00012, reward 0.0001} × (e−24)², nur Hauptwelten ohne growth und nicht in der
  Turm-Kurve (scalingFor ohne worldDef). MIMO growth 0.105/0.045 (statt 0.12/0.04). Turm Stufe II hp 9,5 (statt 13), III hp 130 / damage 9,8 (statt 169 / 10,9).
- Messung `Ausgaben/0.9-p3b/messung.md` (Bot `bot/`, Klassen `klassen/`; `bot/runs/` enthält die privaten Stände eingebettet – lokal, wurden nicht gelöscht,
  weil Löschen mit Platzhalter abgelehnt wurde; ebenso alter Ordner `bot/out/vorher`). Alte Werte als Spielkopie im Scratchpad (vorher-code), v0.8 in scratchpad/v08.
- Tests: balance (+4 neue: Kurve, +1…+10, Anzeige = Rechnung + Laden + Magier-Topf, Turm ohne spätes Wachstum), crafting/tower angepasst. Alle Seiten 1171/1172,
  nur worlds Aeryx (Rechner; v0.8 auf diesem Rechner ebenso 2 von 3 Läufen über 12 ms).
- Teststände `Ausgaben/teststand-0.9-p3b-{mittel,stark}.mbsave` (Krieger St. 40 episch / St. 120 MIMO-Seltenheit-Würfe +10, alle Welten; aus Testdaten).
- Patchnotes Balance (redakteur) in CHANGELOG.md/patchnotes.js; Fahrplan 0.12 Waffen-Erwachen eingetragen; P4-Notizen im Paladin-Plan 8.1b.
- Offen/Vorschläge: Magier/Nekromant im Bot −31 % (Bot verbraucht Mana sofort – Bot verbessern, dann neu messen); längere Wellen für Überausgerüstete
  nur über mehr Gegner je Welle; Welt-Boss-Dauer phasengebunden (~20–25 s).
- Nächster Schritt: Spieltest des Nutzers, danach P4 (nicht vorher beginnen).

## 0.9 Etappe P3 Talente und dunkler Weg (31.12.2026, patch/0.9)
- Drei Bäume Schutz/Gnade/Sonnenfinsternis (`aegis`/`mercy`/`eclipse`, IDs pa_/pm_/pe_, js/data/talents.js), Himmelsurteil als 4. Wahl auf E6 (automatisch `<baum>_ultimate`). Paladin bleibt gesperrt (`G.classRelease.paladin = false`).
- Dunkler Weg aus den Punkten in Sonnenfinsternis (`classes.js paladin.darkPath`, `talents._darkStageOf` im Aggregat, nie gespeichert): 0–5 hell, 6–17 Zwielicht (+15 % Schaden, 3 % Lebenspreis, −15 % Heilung), 18 Finsternis (+30 %, 6 %, −30 %) für Richtspruch/Sonnenkreis/Strahl der Gnade. Hinweis bei Stufenwechsel (main.js darkSeen, vorbelegt nach Laden/Klassenwahl). Zurücksetzen → sofort hell.
- Lebenspreis (abilities._commit): vor dem Wirken vom aktuellen Leben (höchstens 90 %, tötet nie), kein Treffer (kein hurt/Glaube/Aufblitzen), ohne Ziel zurück, kein Lebensraub (`noLeech`), gilt auch im Zorn. HUD: Herz + Prozent unter dem Feld (`hud.lifeCost`), Fähigkeitsmenü `skills.statLife`.
- Neue Bausteine: Treffer von vorn (`frontGuard`, `G.inFront` gemeinsam mit enemy.guardFactor, Herkunft über nextHit.from), Überheilung als Schild (`overhealShield`, nur Fähigkeit/Kugel), Schaden aus Heilung (`healDamage`, noProc, 1×/s), springender Schild/Strahl (`jumps`/`jumpRange`, combat + _beamJumps), wandernde Weihe (`follow`), Erstattung (`refundLife` 1× je Wirken), `faithSave` (Letzte Zuflucht), Bedingungen inZone/paidLife/wrath, `heal(amount, kind)` mit darkHealing als eigenem Faktor.
- Zorn: läuft über den Wellenbeginn weiter, pausiert zwischen den Wellen (`faith.paused`), wächst nicht, wird nicht gespeichert. Ewiger Glaube 35.
- _basicFor nutzt `_weaponShaped` (Lanze 125/50).
- Look (paladinLook FX-Tabelle): dunkle Säule ohne Kästchen, Sonnenkreis (Strahlenkranz, Schwarze Sonne nach innen), Gelöbnis achteckige Kuppel r×3,5 mit 4 Kreuzen, Strahl aus der Waffe, Himmelsurteil-Sonne (schwarz in Finsternis), Schwarzer Zorn, Lichtwelle/Schildwurf je Stufe. art-director: im Kern bestanden, 3 Nachbesserungen umgesetzt. Bilder `Ausgaben/0.9-p3/` (blatt-*, spiel-*, menue-schmal-*), Bogen-Seite `entwurf/0.9-p3/`.
- Tests: neue Paladin-Fälle in talentblocks (17, je Zeile Plan 8.1). Alle Seiten 1167/1168, einzige Abweichung worlds Aeryx 12,3–13,2 ms (Rechner, wie vor P2b).
- Messung `Ausgaben/0.9-p3/messung.md`: kein Ausreißer, keine Werteänderung. Teststände `Ausgaben/teststand-0.9-p3-{schutz,gnade,zwielicht,sonnenfinsternis}.mbsave` (Stufe 72, 31 Punkte, 3 epische Waffen, Format 24; nicht ins Testprofil geladen).
- Offen: Verschlungenes Licht erstattet auch im Schwarzen Zorn (direkt aufs Leben, gewollt?); Ketten-Schleifen _castChain/_beamJumps könnten zusammen; Symbol Verschlungenes Licht mit violettem Herz; Zorn kommt in 12-s-Wellen spät (P4 messen); Gedränge-Bild vom Welt-Banner verdeckt.
- **Nächster Schritt: Spieltest des Nutzers; P3b Balance erst nach Freigabe** (Reihenfolge P3 → P3b → P4 → Release, roadmap + Plan).


## 0.9 Etappe P2b Grundangriff (31.12.2026, patch/0.9)
- Auslöser Spieltest: Reichweite nicht einschätzbar, Hieb sah aus wie Armzucken (Treffer bis 95 px/120°, Waffe nur bis ≈ 37 px, Lanze stieß 0,2 × Radius).
- `js/entities/paladinLook.js`: neuer Grundangriff (swingState/hitTrail/impactFx/swingArm/thrustArm). Hammer und Flegel schwingen über den ganzen Bogen, die Seite wechselt je Hieb (`player.swingSide`), der Oberkörper dreht mit, Umhang/Schild/Flügel folgen. Die Flegelkugel fliegt bis an den Rand. Die Lanze zieht zurück und stößt bis ans Ende der Reichweite (Schaft im Stoß dicker). Die Lichtspur zeigt genau die echte Trefferfläche (`opts.attack` = `player.getBasicAttack()`, wächst mit Talenten) und klingt nach dem Hieb aus (bei hohem Tempo früher). Zeiten: `artStyle.paladin.swing` (Ausholen 0,14, fertig 0,44 von 0,24 s). Bewegung aus den Daten (`items.js` bases.*.swing).
- Lanze: eigene Trefferfläche `bases.winglance.attackShape` 125 px / 50° (`player._weaponShaped`, Reichweite in %, Bogen in °), Item-Text „Trifft schmaler, aber weiter.“ (`item.shape.winglance`). Gilt für alle Lanzen inkl. Turm.
- Klang je Waffe (`bases.*.sound`, music.js like + `rate`; audio.js `rate` neu, nur Paladin). Treffer-Funken des Paladins alle Elemente → holySpark (`classElementLooks.paladin`). Lichtwelle neu (dicke Sichel, Nachbilder, Strahlen). Zorn zusätzlich als Strahlenkranz über den Gegnern (`drawWrathMarker`). Sonnenhammer: Strahlen auf der Scheibe, eine Außenkontur.
- Messung (Bot `Ausgaben/0.9-p2b/bot/`): Schaden/s Welle 13 + Boss Hammer 206 / Flegel 202 / Lanze 210, Bosszeit 18,6 / 17,0 / 18,5 s → kein Ausreißer, keine Werteänderung. Lanze erleidet ≈ 20 % weniger (Abstand, gewollt; Hebel 125 → 115).
- Leistung 95 %: Stand ohne Angriff Paladin 1,3 ms / Magier 2,3 ms; Dauerangriff + Zorn + 80 Gegner Hammer 1,6 / Flegel 1,5 / Lanze 1,4 ms (`Ausgaben/0.9-p2b/leistung-angriff.shot.js`).
- Bilder `Ausgaben/0.9-p2b/` (bogen-*, vergleich-krieger, spiel-*), Bogen-Seite `entwurf/0.9-p2b/`. art-director: nach Lanzen-Pflichtpunkt abnahmefähig; Tempo nur aus Standbildern beurteilt → im Spieltest ansehen.
- Neuer Test (items): Fläche je Waffe aus den Daten, gezeichnete Reichweite/Bogen/Richtung = echte (auch mit Talentzuwachs), Lanzenspitze erreicht die Reichweite, Treffer genau bis zum Rand, keine stehende Spur, Klang je Waffe, Krieger unverändert.
- Patchnotes bewusst noch ohne Paladin (P4: dort auch „Flügellanze trifft schmaler, aber weiter“ erwähnen).
- Offen: Schaden kommt beim Auslösen, der Schwung ist nach ≈ 106 ms fertig (gefühlt gleichzeitig? Spieltest). Transmog: Bewegung folgt dem Aussehen, Fläche der echten Waffe. abilities.js `_basicFor` (inherit) kennt keine Waffenform (für P3 merken). Gelöbnis/Sonnenkreis/Himmelsurteil-Optik in P3.
- Tests: 1147/1148 (alle Seiten). Einzige Abweichung worlds „Leistung: Spielgefühl auf Hoch – Aeryx“ 12,6–12,8 ms > Grenze; der Stand vor P2b (5ce1b47) misst auf diesem Rechner gerade genauso (12,63 ms) → Rechner, nicht P2b. Upload Commit 7ecfa8f.
- Violette Funken bei Sonnenkreis/Himmelsurteil (Berater-Vermerk in docs/patch-0.6-plan.md): Erscheinen-Partikel der im Bildskript direkt davor gesetzten Gegner, keine Paladin-Funken.
- **Nächster Schritt: Spieltest des Nutzers (Testprofil, Teststand `Ausgaben/teststand-0.9-p2-paladin.mbsave` hat alle 3 Waffen); P3 erst nach Freigabe.**

## 0.9 Etappe P2 Paladin spielbar (28.–31.12.2026, patch/0.9)
- Figur in `js/entities/paladinLook.js` (drawTop/drawFront/drawFaithRing/drawWrathAura/drawConsecration). Sonnenhammer 31.12. nach art-director: große Scheibe (disc 0,4), 8 breite Strahlen (0,7, hw π/8·0,86), ein Strahl in Stielrichtung. Bögen `Ausgaben/0.9-p2/figur-sonnenhammer/` (alt: `figur/`).
- Klasse `paladin` (`js/data/classes.js`), Glaube = mana mit eigenen Regeln (`js/systems/faith.js`), Heiliger Zorn per Aktion `classPower` (Leertaste / B / Touch-Knopf, frei belegbar, `added: '0.9'`), Lichtwelle jeder 3. Hieb (Zorn: 2.). 6 Fähigkeiten + Himmelsurteil (Ultimative, `talentOnly`, Bäume erst P3). Waffen Sonnenhammer/Lichtflegel/Flügellanze, MIMO Morgenwacht, 10 Turmwaffen, Meistertitel.
- Glaube-Werte nach Bot-Messung angehoben (Zorn kam kaum vor): carry 50→80, Hieb 3→5, Fähigkeit 2→3, Obergrenze 8→12/s.
- Effekte: holyLight/holySpark, Lichtsäule `holyPillar` (oben ausgeblendet), Schildstoß ohne Violett, Zorn-Schein unter der Figur (`classVisuals` GROUND_DRAWERS paladin), Touch-Knopf mit Glaube-Symbol.
- Format 24 (Migration 23→24 leer), Sicherung `pre09` je Platz, Fixture `tests/fixtures/save-v0.8.js`. Gegenprobe: echte 0.8 sperrt einen Format-24-Stand und lässt ihn byte-gleich (`Ausgaben/0.9-p2/sperre08.shot.js`).
- Vorschau-Schalter: `G.classRelease = { paladin: false }`; nur ungepackt mit eigenem `--profil=…` (nicht der echte Ordner, `OWN_PROFILE` in desktop/main.js) sichtbar. `publish.ps1 -DesktopRelease` bricht ab, solange ein `false` drin steht (auch bei unlesbarer Zeile). Test `tests/vorschau.node.js` 20/20.
- Messung: Leistung 95 % 1,2 ms Paladin / 1,6 ms Magier (0.8: 1,6 ms), Grenze 12 ms. Bot `Ausgaben/0.9-p2/bot/` (Welle 3/13, Stufe 30): Schaden −6…+5 % zum Krieger, kein Ausreißer; Zorn war der Ausreißer (siehe oben).
- Teststand `Ausgaben/teststand-0.9-p2-paladin.mbsave` (Stufe 30, alle normalen Fähigkeiten, 3 Waffen, Format 24). Bilder `Ausgaben/0.9-p2/*.png`.
- Patchnotes: nur Eintrag „Sicherung von vor 0.9“ (Verbesserungen); der Paladin selbst erst in P4.
- Tests: 1147/1147 (alle Seiten inkl. musik, vorschau, updater).
- Offen für den Spieltest / P3–P4: Gelöbnis-Ring und Sonnenkreis eigene Optik (art-director: „leicht nachbessern“), Lichtwelle im Spiel prüfen, Fähigkeiten im Zorn kostenlos (so gewollt?), Zorn endet beim Wellenwechsel, Epic/Legendär-Schimmer (`drawShimmer`) auch am Paladin, Ranglisten-Läufe des Paladins gehen bei Rückkehr zu 0.8 verloren, Bannerfarbe, Taste „Heiliger Zorn (Paladin)“ steht schon in der Belegung.
- Spieltest 31.12.: Fähigkeiten gefallen, Grundangriff nicht → P2b (oben).


## 0.9 Etappe P1 Bauplan + Figur-Entwurf (28.12.2026, patch/0.9)
- Vorbereitung: `## 0.9 (in Arbeit) – Paladin` in CHANGELOG/patchnotes, `$devBranch` patch/0.9 (Basis patch/0.8), CLAUDE.md, roadmap (0.9 Paladin, 0.10 Dungeon „Versunkene Sonnenzitadelle“ mit Runensteinen + Hinweis zweistellige Nebennummer, 0.11 Klingentänzerin + Demo), beschluss-turm-dungeons. G.VERSION bleibt 0.8.
- `docs/klassen/paladin.md` auf Stand 28.12. (Weiß/Silber/Himmelblau, Gold nur Legendär, Bäume Schutz/Gnade/Sonnenfinsternis, dunkler Weg).
- Bauplan `docs/patch-0.9-paladin-plan.md`: alle Stellen (Vorlage foxspirit), Fähigkeitstabelle, Glaube/Zorn, Steuerung (neue Aktion `classPower`: Leertaste / Controller B / Touch-Knopf), 6 Bausteine gegen Bestand, Überschneidungen, Speichern (Empfehlung Format 24 + `pre09`), Kombinationen, Etappen P2–P4, offene Fragen 1–6.
- Agentenberichte (nur lokal): Datenvorschlag `Ausgaben/0.9-p1/daten-vorschlag.md`; übrige Berichte sind im Plan zusammengeführt.
- Figur-Entwurf `entwurf/0.9-paladin/` (paladin.js, blatt.js, index.html ?blatt=a…g), Bilder `Ausgaben/0.9-p1/p1-a.png` … `p1-g.png` (Skript `paladin-blaetter.js`, `shot.ps1 -Port 9561`). art-director: hohe Punkte umgesetzt, Rest als Liste im Plan Abschnitt 10.
- Tests: patchnotes + release 48/48 (nach der Vorbereitung). Kein Spielcode geändert.
- **Nächster Schritt: Nutzer nimmt Plan und Bögen ab und beantwortet die offenen Fragen; P2 erst nach Freigabe.**

## Release 0.8 „Waffen-Update“ (28.12.2026, patch/0.8)
- G.VERSION 0.8, desktop/package.json 0.8.0, Datum 28.12.2026, G.MIN_DESKTOP bleibt 0.6.1 (Desktop-Hülle seit 24.12. unverändert). Kurzzeilen Titel: „Sechs Boni auf jeder Waffe“, „Drei Hämmer, Verbessern mit Chance“, „Turm-Bosse länger und gefährlicher“.
- Tests 1108/1108 (29 Seiten). Commit 5497504 auf `patch/0.8`, Vorabversion → Update-Test 0.7.1 → 0.8 (Berater) und Spieltest ZIP (Nutzer) ok → **freigegeben 28.12.2026** (`-Promote`). SHA-256 `MIMO-windows.zip`: 1aca4f720422f22918f69bd36722a9f1c2c3357b4a9b73fe909127eae2477b94. Neuestes Release v0.8, Direkt-Download der Download-Seite liefert 0.8, `main` unverändert (1a6318f).
- Desktop-Hotfixes ab jetzt über `patch/0.8.Z` (Basis-Tag `v0.8`, CLAUDE.md). `$devBranch` bleibt bis zum Start von 0.9 `patch/0.8`.
- **Für später vorgemerkt:** Quillons Kammer (Turm-Laden) bei 390 px links und rechts abgeschnitten (seit 0.6; Schmalmodus in `towerMenu._fit` greift nur bei `.tm-colR`). Desktop nicht betroffen (Fenster mindestens 960 px, desktop/main.js). Vorschlag art-director: Schmalmodus wie Turm-Übersicht – einspaltig, oben Titel/Siegel/Reiter/Zurück, Angebote zweispaltig, Titel-Karten darunter.

## 0.8 Etappe W5 Turm-Bosse + Abschluss (28.12.2026, patch/0.8)
- Turm-Bosse: `towerHits.tower` in `js/data/bosses.js` (base force 0 / hold 5 / gPause 0,5, je Boss `main` pro Phase und `hp { 1: … }` nur Stufe I), bossKit nutzt `bk.gd` (= Welt- oder Turmdaten), `_forceMain` prüft im Turm `script.allow`. Neue Kombis (je Boss eine, Gewicht 2 in der letzten Phase), Pausen P2/P3 kürzer, `isv.nova`/`isv.kreisnova` Warnzeit länger. Doku: technik.md „Phasenschutz“.
- Messung: A1 `Ausgaben/0.8-w5/a1-messung.md` (Stand W4), Endstand `Ausgaben/0.8-w5/bot/a5-auswertung.md` (Spiel-Kopie `bot/g-a5`), Zwischenrunden `out-a4r1`, `out-a4r2`. Krieger E50: Bot-Schwäche (Todeskegel ausweichbar), Gegenprobe `bot/diag/run-d5.ps1`.
- Weiter: Rucksack-Fehler (`pickups._collect` → true/false, Test in items), Fundmeldung `waveHud.showFind` (statt Banner für Hämmer/Steine), Verbessern schmal (`.fg-dock`), Turm-Übersicht schmal (`.tm-narrow`, `towerMenu._fit`), `crafting.lacks`, Patchnotes neu (redakteur).
- Bilder `Ausgaben/0.8-w5/breit|schmal`; Teststand Platz 1 `Ausgaben/teststand-0.8-w5-magier-turm-waffen.mbsave`.
- **Nächster Schritt: Spieltest des Nutzers; Release 0.8 erst auf „Patch hochladen“ + „Ja“.**

## 0.8 Etappe W4 Verbessern mit Chance (28.12.2026, patch/0.8)
- Daten: Material `forgeStone` (keep: true, Stufe Episch), `upgrade.weapon` (Stein, Chancen +1…+10), Tabelle `forgeStones` in `js/data/crafting.js`; Quests `d_upgrade3` (nur Erfolge, +2 Steine) und `w_upgrade10` „Meisterhände“.
- Logik: `crafting.upgrade(item, rnd)` → `{ success, undo }`, `notifyUpgraded` (nur Erfolge), `notePending/clearPending/grantPending` (Hämmer + Steine erst bei Wellen-/Ebenenende, `grantWaveFinds` in main.js), `tower.refundSeals`, Ereignis `saveManager 'replacing'`, Bodenstücke `type='taken'` vor dem Gutschreiben.
- Menü: Chance groß, Hinweis unter 100 %, Stein-Knopf mit Anzahl (Ziehen legt nur ein), Ergebniszeile mit Symbol (Platz reserviert), Animation `_strike` ok/fail (Klang `forgeFail`), schmal Scroll zum Detail (`_narrowScroll`), Doppelklick/Tastenwiederholung gesperrt. Waffenboni: „Vorher“ nach Art sortiert, schmal neue Boni zuerst. Reiter breit in einer Zeile.
- Rechnung `Ausgaben/0.8-w4/schmiedestein-rechnung.md`; Bilder `Ausgaben/0.8-w4/breit|schmal`; Teststand Platz 1 `Ausgaben/teststand-0.8-w4-schmiedesteine-waffen.mbsave`.
- Offen (Fragen an den Nutzer): vorbestehender Fehler `pickups.js` (voller Rucksack wird nur einmal je Tick geprüft – zwei Funde im selben Tick bei einem freien Platz können ein Legendär/MIMO-Item verlieren); Quest-Steine zählen als `materialsFound`; „Es fehlt:“ fest im Code (`crafting.js`); Reserve Boss 12 %/Mini 6 %.
- W4 abgenommen (643/643).

## 0.8 Etappe W3 Die drei Hämmer (28.12.2026, patch/0.8)
- Daten: Materialien `hammerReroll/hammerFine/hammerGold` (keep: true) und Tabelle `hammers` (Welt/Turm/Ebene 100/Truhen) in `js/data/crafting.js`. Logik: `G.weaponBonus.rerollAll/rerollOne/worseWeaponPowerChance` (gleicher Würfel wie Funde), `crafting.useHammer` (gibt `undo` zurück), `rollHammerDrops/grantFloor100/grantChest`, `inventory.setBonuses`.
- Menü: Schmiede-Reiter „Waffenboni“ (`craftingMenu` Tab `bonuses`, auch über Inventar-Knopf), Ziehen/Klick/Tastatur/Controller, Rückfrage mit WK-Chance, NEU/Pfeile, Animation `.hb-fx` (überspringbar, ruhig bei „Bewegung reduzieren“). Speichern: `save('hammer')`, bei false `undo()`.
- Format bleibt 23 (fehlende Hämmer = 0, speicher-waechter geprüft). Hämmer überstehen Prestige, verfallen am Boden nicht.
- Kleine Punkte aus W2 erledigt: Gift-Ausbreiten rechnet Zielbonus je Ziel, Boss-Symbol, Farben (Humanoide jetzt Stahlgrau `#b9c4d6`, Schatten heller), Aufräumen ohne Rot, Fundbanner zweizeilig.
- Rechnung: `Ausgaben/0.8-w3/haemmer-rechnung.md`; Bilder `Ausgaben/0.8-w3/breit|schmal`.
- Offen: Welt-Bosse per Weltwechsel wiederholbar (≈ 42 Wandel/h) – Frage an den Nutzer; Vergleich „gleiche Bonusart auf gleicher Höhe“ (art-director, Vorschlag); Kann-Punkte speicher-waechter (Speichern vor `pickups.clear` bei Zurücksetzen/Import; Quest-Sofortspeichern mit Bodenstück).
- **Nächster Schritt: W4 (Verbessern mit Chance) erst nach Freigabe des Nutzers.**

## 0.8 Etappe W2 Waffenboni + Waffenkraft + Migration (26.12.2026, patch/0.8)
- Daten `js/data/weaponBonuses.js` (Typen, Maxima, Bänder, MIMO-Startboni, Migration WK ≥ 15 legendär, Aufräumen-Schutz WK 40), Logik `js/systems/weaponBonus.js` (Würfel, deterministisch per hash32(id|baseId) → mulberry32; Vertrag nie ändern, Festwerte-Test in items).
- Schaden: Waffenkraft eigener Faktor in `player.getDamageMultiplier`; Gruppe + Boss addiert je Ziel in `combat.targetBonus` (dealDamage; Folgeschaden ohne Zielbonus; DoT einmal beim Setzen). Mini-Bosse zählen nicht als Boss (nur Kategorie `boss`).
- Speichern: `bonuses` am Item, Migration 22 → 23 (CURRENT_VERSION 23), Sicherung `…save[.2|.3].pre08` (Format 20–22) wie pre06, Export in der Platzverwaltung. 0.7.1 lehnt einen 0.8-Stand ab (geprüft im v0.7.1-Ordner, 7/7).
- Anzeige: Waffenboni im Inventar-Tooltip mit Vergleich, Fundbanner mit Waffenkraft, Schmiede-Hinweis. Weltkarte: Punkt hinter dem Bossnamen entfernt. Schattenling → Schatten und Dämonen (`ownGroup`).
- Messung E + Neurechnung: `Ausgaben/0.8-w2/messung.md`, `neurechnung.md`. Bilder: `Ausgaben/0.8-w2/breit|schmal`.
- Offen/vorgemerkt: Turm-Waffen-Chance (W4 messen), Turm-Übersicht 390 px (W5), Vorschläge art-director (eigenes Boss-Symbol, Farben Waffenkraft/Humanoide/Schatten, Aufräumen schmal), Status-Ausbreiten-Talent trägt Zielbonus des Ausgangsziels mit (code-pruefer, Entscheidung offen).
- **Nächster Schritt: W3 (Hämmer und Menü) erst nach Freigabe des Nutzers.**

## 0.8 Start + Etappe W1 Monstergruppen (26.12.2026, patch/0.8)
- Start: Commit 8b80a91 (Überschrift 0.8 in CHANGELOG/patchnotes, `$devBranch` patch/0.8 von patch/0.7.1, CLAUDE.md).
- W1: `group` je Gegner (enemies.js `GROUP_MEMBERS`, 119 Typen, 9 Objekte ohne), `js/data/enemyGroups.js`, `js/ui/groupInfo.js` (badge/common), Symbole `grp-*` (symbolIcons.js), Weltkarte „Häufige Gruppen“ + Boss-Gruppe, Turm-Übersicht „Häufig:“, `e.group` beim Spawn (Beschworene erben über `_ownerGroup`, Teilungen + Affix-Teilung), `Enemy.group = null` im Konstruktor. Keine Symbole im Kampf, keine Boni, keine Formatänderung (speicher-waechter bestätigt, CURRENT_VERSION 22).
- Rückfragen: normaler Hauptknopf grün (`#confirm button.primary`), Gold nur `danger`.
- Turm-Wackler (C): Ursache 1 = Zufall der Testseite nicht wiederholbar (offene Spiel-Fenster ziehen beim Warten Zufallszahlen je nach Rechnertempo) → `reseed()` je Test, je Start und nach `startTowerRun`, Titel-Fenster mit eigenem Zufall. Ursache 2 (Zerfall) = Spieler starb auf Ebene 99 durch einen Treffer über dem Höchstleben (Seed 31415926, Turm im Zustand „result“) → `crumbleSim` setzt `passiveInvuln` (Bruch-Verlust wirkt weiter). Ferrumgor in 10 Seeds nicht mehr aufgetreten; ein künftiger Fehler ist jetzt mit dem Seed wiederholbar (`run-tests.ps1 -Only tower -Query 'seed=…'`).
- Plan/Roadmap: Beschlüsse 8–17, Zählung (Abschnitt 2) und Schmiedestein-Bedarf (Abschnitt 6) eingetragen. Widerspruchsliste dem Nutzer gemeldet (offen: Startboni der MIMO-Unikate, Legendär-Migration WK ≥ 15, Wandelhammer Ebene 100, Zahlen Abschnitt 4 veraltet, Bossszenarien Abschnitt 3, `entwurf/` mit alten Namen).
- Tests: enemies, worlds, tower, i18n, title, patchnotes, polish, controls, save, release, slots 466/466. Bilder `Ausgaben/0.8-w1/breit` und `schmal`.
- Bekannt, nicht geändert: Turm-Übersicht auf 390 px breiter als der Bildschirm (`_fit` min 0,3, schon vor 0.8).
- W1 abgenommen (26.12.2026).

## Release 0.7 – erledigt 26.12.2026
- Patchnotes: 0.6.1-Abschnitt eingefügt, 0.6.1-Einträge aus 0.7 entfernt, Hinweis für 0.6-Nutzer oben bei 0.7 (Test „Neu seit deiner letzten Version“ 0.6/0.6.1/0.7).
- Commit 6774608 auf patch/0.7 → Vorabversion → Test des Nutzers (ZIP + Update 0.6.1 → 0.7, Spielstand erhalten, Musik läuft) → `-Promote`.
- Geprüft: `releases/latest` = v0.7 (keine Vorabversion, 4 Anhänge), Download-Seite lädt `MIMO-windows.zip` von v0.7 (SHA a8fcabdf…), main unverändert 1a6318f.
- Probebau-Ordner `%TEMP%\mimo-publish\upload-v0.7` gelöscht.

## 0.7.1 – Stand 26.12.2026 (Arbeitsbranch patch/0.7.1, Commits b5641e7 Start, d1fec84 T-P1)
- T-P1 gebaut: `difficulties[].push` (js/data/tower.js), `planFloor` (tower.js: ALL_IN_ONE, nextPushAt ab 11, `refill`), waves.js `_refillSpot`/`refillMiss`. Tests tower 86/86. Formatprüfung speicher-waechter: keine Formatänderung.
- Messung: Bot tb18/tb18b, runt71(b).ps1, agg71(b).js, Tabelle `Ausgaben/messung/bot-0.6/tab71.md` (Spiele 71vor, 71n9/12/18). **Angehalten für Entscheid Nutzer:** Stufe-I-Wert (12 gebaut, Empfehlung 18), Teilungen unter 40, Stufe III.
- worlds-Leistungstest Aeryx+79 reißt zurzeit 12 ms (13 ms) – auch mit unverändertem 0.7-Stand, also Rechnerzustand, nicht T-P1.
- T-P2 Hinweise speicher-waechter: Zustand „geschafft“ nur in main.js (tower.run ist dann null), towerPlace-Abfragen (main.js 705, 967, 1002, 1326, 1731, 1845, 1880, 1927), Epische am Boden absichern, Knopf ruft showTowerResult/leaveTower direkt.

## 0.7.1 – Etappe 2 (Commit 79e61c3, 26.12.2026)
- Entscheid Nutzer: Stufe I bleibt 12. Grenze 40 gilt im Turm für alle lebenden Gegner (auch Teilungen/Beschwörungen; Bosse, Minibosse, `prop` ausgenommen): `enemySystem.capFree` (nur im Turm gesetzt, waves `_startFloor`/`leaveFloors`). Stufe III: keine Werte ändern.
- T-P2 Ebene 100: `towerPlace 'done'`, `towerDone`, `leaveTowerDone`/`secureTowerDone` (main.js), `pickups.keepAll`, Knopf `#tower-leave` (schmal rechts unten). T-P3: warme `body.title-open`-Regeln entfernt, `.title-overlay button.danger` (nur Spielstand-Verwaltung/Mitwirkende bleiben warm).
- Messung: `tab71c.md` (Stufe II mit/ohne Grenze, Stufe III Profile E/H/H+V/M). Bilder `Ausgaben/0.7.1-titelfenster/` (vorher, nachher, ebene100).
- Tests: alle betroffenen Seiten grün, außer enemies-Leistungstest 12,7–13,5 ms (gleich mit unverändertem 0.7 → Rechnerzustand). obstacles Aeryx und tower Zerfall je einmal wackelig, beim Wiederholen grün.
- Offene Funde (gemeldet, nicht behoben): ~~Stufe-III-Bosse hängen~~ **berichtigt (Nutzer 26.12.2026):** kein Fehler – alle 25 Abbrüche liegen genau an der 600-s-Grenze des Bots, geschaffte Bosskämpfe dauern auf Stufe III bis 582 s; Bot-Grenze für Stufe III jetzt 1200 s (tb18/18b/18c.js); 6 Zeitabbrüche Stufe I/II mit stehenden Randgegnern (wohl Bot); `canSpawnMore` zählt Hindernisse mit.
- Vorschläge Art Director (offen): Ergebnisfenster Turm im 0.7-Look (grüner Hauptknopf, Tinte-Kasten, Zierschrift), Gefahr-Knopf der Rückfrage kräftiger.

## 0.7.1 – Etappe 3 / Abschluss T-P3 (26.12.2026)
- Entscheide Nutzer: Stufe III unverändert, Neumessung nach dem Waffen-Update in 0.8 vorgemerkt (roadmap.md). Hängende Bosse = Bot-Grenze 600 s (kein Fehler), Bot-Grenze Stufe III jetzt 1200 s.
- Ergebnisfenster Turm (Sieg + Niederlage, gleiche `_renderResult`): Titel `.tower-deco` (Zierschrift), `btn-go` mit Spitzen, Versuche-Kasten auf Tinte, Beute ab Episch (`towerDone.loot` über Ereignis `itemFound`, `_lootHtml`, höchstens 10 + „… und N weitere“), schmal kompakt.
- Rückfrage: `#confirm button.danger` kräftiges Gold mit Schein; Satz mit `confirm.finalMark` („nicht rückgängig“) als `span.confirm-final` in Gold (confirmDialog.js `setText`, nur Textknoten).
- `tests/run-tests.ps1`: eigener Ordner je Lauf (`lauf-<PID>-<Ticks>`, Aufräumen in finally), freie DevTools-Ports; zwei gleichzeitige Läufe geprüft.
- Tests ohne Bots: alle 1071/1071; enemies-Leistungstest 0.7 und 0.7.1 je 3/3 bestanden. Bilder `Ausgaben/0.7.1-titelfenster/ebene100/` und `nachher2/`.
- Offen (Art Director, Kann/Sollte, nicht umgesetzt): Ergebnisfenster schmal reicht bis an die Oberkante (verdeckt HUD); Spielstand-Verwaltung hat noch rote Löschknöpfe (bewusst warm gelassen, Nutzer fragen).

## Release 0.7.1 – erledigt 26.12.2026
- Vorabversion angelegt; Nutzer hat neue Installation und Update 0.7 → 0.7.1 (eigenes Testprofil) bestanden (Spielstand ohne Abweichung, Musik läuft, 0 Fehler); `-Promote` erledigt.
- Prüfsumme MIMO-windows.zip 876e5d5a588745ac383126504f2506b5974829b560c8018936f3ad2ef36efa21, Tag v0.7.1 → eb0f999, main unverändert 1a6318f. Probebau-Ordner upload-v0.7.1 gelöscht.
- Spieltest bestanden, Nutzer sagte „Patch hochladen“ + „Ja“. Tests 1071/1071 (ohne Bots), speicher-waechter: Format gleich wie 0.7.
- G.VERSION 0.7.1, desktop/package.json 0.7.1, Datum 26.12.2026, Titel-Kasten mit drei Kurzzeilen (`short`). G.MIN_DESKTOP bleibt 0.6.1.
- Bekannt (wie 0.7, nicht geändert): liegende **epische** Teile auf Ebene 100 gehen beim harten Fensterschließen verloren; Legendär/MIMO werden mitgespeichert.

## Nächste Schritte
- 0.8: W5 erst nach Freigabe (siehe oben). Die vorgemerkten Punkte aus 0.7.1 (Turm-Wackler, grüner Knopf) sind in W1 erledigt.
- Turm Stufe III nach dem Waffen-Update neu messen (siehe Roadmap 0.8).

## 0.7 Abschluss A – Nachtschicht 26.12.2026 (patch/0.7, Bericht `Ausgaben/nachtbericht-2026-12-26.md`)
- Commits:
  - 17feb0d: Titelkreise glatt, `_clearBanner` weg, `TitleScene.SPIN` weiches Anhalten.
  - 45d857f: Quests im Kampf An/Klein/Aus (`settings.questHud`, `input.uiHit`, `G.hudQuestToggleAt`), Bossleiste mittig, hud.js ohne Allokationen pro Bild, Patchnotes 109 → 44.
  - 010908b: Liste Plan ↔ gebaut (`docs/patch-0.7-plan.md`, Abschnitt A) und die Pläne `docs/patch-0.8-waffen-plan.md`, `docs/patch-0.8-monstergruppen-entwurf.md`, `docs/patch-0.7.1-turm-plan.md` (nur Text, nichts entschieden).
- Geprüft:
  - Tests: „GESAMT 1064/1064 bestanden“.
  - Bildzeit alt 0.6.1 gegen neu 0.7: gleich, Median etwa 1,6–2,0 ms.
  - Spielstände 0.0/0.1/0.2/0.6.1: laden, spielen, speichern, neu laden, gleich.
  - Paket 0.7 gegen `checkPackageZip` aus 0.6.1: ok, ZIP 13,5 von 20 MB.
- Werkzeuge (lokal):
  - `Ausgaben/0.7-abschluss/spielstaende/gen.js`
  - Scratchpad `paketpruefung.js` (Logik im Bericht)
  - `Ausgaben/0.7-abschluss/messung/gen2.js` + `prozess.ps1` (Dauerlauf mit Musik, Blöcke mit Neuladen = Titel)
  - Bots `Ausgaben/messung/bot-0.6/mb7.js`/`tb17.js` (aus `mk-pruef.js`, mit Fehlerprüfungen C|…), `runk7.ps1` (Laufsätze N7, NEU), `runt10.ps1` (Turm-Stufe I–III)
  - N4 Dauerlauf 67 min mit Musik (Edge headless, Welten/Boss/Shop/Turm/Titel): kein Leck (Heap gleich, Prozess privat 562–879 MB ohne Trend), 0 Fehler, Musik läuft.
    Einzelbild etwa 110 ms beim Turmstart (Spielstand lesen und schreiben, Musikwechsel), nur gemeldet.
  - N4 Bots (`out7/n4-*`, `out7t/07n-s*`): 84 Weltenläufe, 60 Neuling-Wellen, 18 Turmläufe (Stufe I–III) – 0 Fehler, 0 außerhalb, keine Hänger, jeder Boss getroffen.
    Turm Stufe I: alle Klassen bis Ebene 99. Stufe III: Totenbeschwörer stirbt auf Ebene 1, Magier und Geistfüchsin auf Ebene 2 (Balance, nur gemeldet).
- Schicht 2 (03:20 Uhr): alles nachgeprüft, Tests erneut „GESAMT: 1064/1064 bestanden“, kein Spielcode geändert. Turm-Bogen neu mit echten Turm-Gegnern
  (`gen-turm2.js`, `bogen-turm2.png`). Pläne 0.8 ergänzt: gemessene Gruppenanteile, kosmische Wesen in den Welten höchstens 4 % (Zusatz zu Frage 1).
- **Funde A1–A4 (Beschluss Nutzer 26.12.2026, gebaut):**
  - A1: Die weiße Fuchsform ist die Spielerfigur im Erwachen und bleibt unverändert.
  - A2: Fundring der Geistfüchsin in der Grundform. Werte in `artStyle.fox.findRing`, gezeichnet von `classVisuals.drawMarker` über den Gegnern und vor der Figur. Bodenschein 0,26.
  - A3: Hinweise an der Figur über `player.textY(gap)`; `player.labelLift` setzt main.js in update (41 mit, 29 ohne Titel).
  - A4: `theme.warnEdge` nur im Eisreich, über `drawKit.setWarnEdge` aus `applyWorldTheme`.
  - Test: polish „0.7 Abschluss A2–A4“. Bilder: `Ausgaben/0.7-abschluss/a-funde/vergleich-*.png`.
  - Controller-Tastenbilder: nach 0.7 verschoben.
  - Waffenplan: Unikat-Boni liegen im Stand (Widerspruch geklärt), Beschluss 7: nur Waffen können beim Verbessern fehlschlagen.
- Vor „Patch hochladen“ fehlt: Probebau `-LocalBuild` (Schlüssel), Update-Test aus 0.6.1 durch den Nutzer, alle Tests, Version und Datum beim Release.
- Offen: Fragen zum Waffen-Update und zum Turm-Paket (Bericht „Wartet auf dich“).

## 0.7 M4 gebaut – Titelbildschirm, Kampfanzeige, Einstellungen (25.12.2026, patch/0.7)
- Commits: A Titel 391104a · B Kampfanzeige 05642fd · C Einstellungen 253a8e6 · Korrekturen nach Prüfung + Patchnotes 819b10c (+ Patchnotes-Wortlaut/Doku danach).
- Titel: Szene `NIGHT` (titleData, forest = default), Feuer nur volcano/ice (`scene.fire` → `titleScene.lit`), Front-Ebenen lake/shards (titleBackdrop),
  Banner in Klassenfarbe (bannerColors, 3. Wert = Akzent), Kreise `_clearBanner` (rückt vom Banner weg, am Bühnenrand begrenzt), Runenschein frei türkis
  (runeColors.free), Klassen-Abzeichen auf den Spielstand-Knöpfen, CSS-Regel `(min-width:900px) and (max-height:800px)` für 1280×720, Schrift „MIMO Ziffern“
  (@font-face nur für Ziffern, gleich hohe Zahlen in Überschriften).
- Kampfanzeige: `js/ui/hud.js` neu (Löser `G.hudFit` → `G.hudLayout`, `.ok`; Bildmitte frei; gestapelt auf schmalen Schirmen; Balken 18 Einheiten, Füllung ≥ 14 px;
  Tastenreiter ≥ 12 px), `waveHud.js` Boss-/Wellenblock aus `G.hudLayout.wave` (keine Allokationen pro Bild mehr), Kontur um Schadenszahlen.
  Alte Schlüssel hud.hp/hud.mana/hud.levelPrestige/wave.bossPhase/wave.bossEnraged und waveHud.place entfernt. Alte Dateien als Sicherung nur im Scratchpad.
- Einstellungen `hudScale` ('80'…'130') / `hudMargin` ('0'…'64'), Stufen `effectData.hudLook`, ohne Migration (speicher-waechter OK, CURRENT_VERSION 22).
  Knöpfe oben rechts: CSS-Variablen `--hud-dm`, `--hud-btn-scale`, `--hud-btn-scale-touch` (≥ 1); Rand ≤ 8vmin in CSS und hudFit.
- Bilder: `Ausgaben/0.7-menue-m4-gebaut/` (64 Stück), Generator `Ausgaben/0.7-werkzeug/menue/m4-gebaut.js <fhd|hd|hoch|quer> <titel|kampf> [kampf-normal,…]`
  im Bildordner, dann `shot.ps1` mit vollen Pfaden.
- Bildzeit (leistung.txt): vorher Median 1,6/1,3 ms, 95 % 2,2/1,7 ms; nachher 1,6/1,6 ms, 95 % 2,2/2,2 ms – Grenze 12 ms eingehalten.
- Offen/Hinweise: Handy quer bei 100 % wird die Anzeige wegen freier Bildmitte etwas kleiner; Kreise beim Krieger knapp am Banner (≈ 12 px) und teils über
  Mond/Podest; Platztext „Geistfüchsin · Stufe 2“ bricht bei 1280×720 um; Layer-Art `trees` in titleBackdrop zurzeit ungenutzt; hudKit exportiert einige
  ungenutzte Felder; weitere kleine Allokationen in hud.js (Puls-Farben, Talent-Stapel-Label, measureText je Bild) – nur Hinweise des code-pruefers.
- Nächster Schritt: Abschluss von 0.7 (erst auf Anweisung des Nutzers).

## 0.7 M4 Titel + Kampfanzeige – Teil 1–3 (25.12.2026, patch/0.7)
- Nutzer: Musik abgenommen („mega“, bleibt so), Welt-Bosse abgenommen („Bosse passen so“, Werte 7a24fc3 endgültig) – im Plan (Entscheidungen 8, 14) und in der Roadmap.
- Teil 1 (Commit 2089169): Begrenzer am Ausgang `AudioSystem._limiter()` (master → DynamicsCompressor → Gain trim −1,09 dB → Ausgang), Werte
  `G.musicData.limiter` (threshold −2,5, knee 2, ratio 20, attack 1 ms, release 250 ms). Messung `Ausgaben/0.7-werkzeug/audio/messung-begrenzer-2026-12-25.txt`:
  normale Pegel ±0,00 dB; Boss 3 + viele Effekte bei 100/100 vorher +5,34 dBFS (1,2 % über 0) → −0,82 dBFS (0 %). Test music „Begrenzer“.
- Teil 2 (Commit 995ce2f): Restliste (Quest-Symbole 36 px, „Talentpunkte frei“ auf Schild, gezeichnete Schlösser/Turm-Buffs `sup-potion`/`sup-buff`/`bd-*`,
  Turm-Menü-Symbole, feste Kopfzeile im breiten Talentmenü, Rudelruf `M.wolfHowl`). Offene Hinweise art-director: harte Kante unter der Kopfzeile,
  Fußzeile im Talentfenster, schmal „Wähle ein Talent …“, „7 s“ über dem Trank-Symbol, Material-Symbole im Händler klein.
- Teil 3 (nur Bilder, nichts eingebaut): Entwurf `entwurf/0.7-m4/m4.js` (M4.title(), M4.nightFor(welt), M4.hud(true/false), M4.opts {scale, margin},
  M4.settings(scale, margin)), Generator `Ausgaben/0.7-werkzeug/menue/m4-bilder.js <fhd|hd|hoch|quer> <titel|kampf|einst> [nur]` im Ordner
  `Ausgaben/0.7-menue-m4/` ausführen, dann `shot.ps1 -Script <format>-<teil>.shot.js -Out .` (59 Bilder).
  - Titel: violette Seitenfelder, Kristall-Logo, grüner Knopf, Klassensymbol je Spielstand, Kreise Goldring + Seltenheit innen, leere Plätze mit Umriss,
    Trophäen auf Sockeln. Nachtszene `NIGHT` (Sterne, Mond, Berge, Turm, See mit Mondspiegelung über `_shade`-Hülle, Eckkristalle, kein Lagerfeuer).
  - Kampf: Leiste oben links (unter 1500 px zweizeilig, unter 1000 px schmal), Welt + Welle-Schild, Bossblock ≈ 80 px (Name, Balken mit Rauten an `G.enemyAI.phases`,
    Schild „Phase n · Welle n“), Zustände als Schilder über der Ausrüstung, Klassenabzeichen im Feld und am Namen, Leben/Mana mit Zahlen, Fähigkeiten mit Tasten-Reiter,
    Abklingzahl + Ring, zu wenig Mana = durchgestrichener Tropfen + rote Kosten, Quests unter den 4 Knöpfen. Turm-Vorräte/Talent-HUD = Original verschoben.
  - 3c: Größe 80–130 % (Standard 100), Rand 0–64 px (Standard 12). speicher-waechter: **keine Migration** (Strings wie crosshairSize, CURRENT_VERSION 22).
  - art-director: Muss umgesetzt (Bossblock ≤ 90 px, Handy-Balken vor den Knöpfen, Felder 80 % deckend, Schrift ≥ 12 px, kein Entwicklertext).
    Offen für den Bau: Tastenbuchstaben unter den 4 Knöpfen (M1, < 12 px), Schadenszahlen auf Eis (gelb auf weiß), Banner/Runen rot bei Krieger und
    Geistfüchsin (Klassenfarben aus F3/F7 – Nutzer fragen), freier Platz: Podest ohne Licht, Kreis kann das Banner überdecken, Dämmerung hinter dem Handy-Menü hell.
- Nächste Schritte: Nutzer nimmt die Bilder ab (offene Fragen im Bericht), danach Bau M4 in titleScreen/titleScene/titleData/hud.js/waveHud.js
  (Texte über G.t, Zeichnung gebacken, kein DOM im Game Loop), dann Abschluss 0.7.

## 0.7 U1 Musik und Klänge (25.12.2026, patch/0.7)
- Format: Ogg Opus (72 kbit/s Musik, 64 kbit/s Klänge) als base64 in `js/music/<id>.js` (13 Stücke + `sfx.js` mit 13 Klängen), geladen per <script>
  (file://, Updater 0.6.1 nimmt nur .js unter js/). Werkzeug `werkzeuge/musik/packen.js` (Electron aus desktop/node_modules, WebCodecs, kein ffmpeg/Python).
  Nahtproben (wie im Spiel, Naht bei Sekunde 10): `Ausgaben/0.7-musik/opus-proben/Naht <id> (Opus).wav`. WAV-Originale bleiben lokal.
- Paket (tests/musik.node.js): 12,82 MB gepackt (Grenze 20, Ziel 16), 19,13 MB entpackt, 200 Dateien, größte mimo.js 1,34 MB.
- Speicher/Ladezeit (Electron 45, decodeRate 32 kHz): Laden + Dekodieren 180–260 ms je Stück, 17–28 MB je Stück dekodiert; im Spiel meist 1 Stück
  (Titel 17,7 MB, Welt ≤ 28 MB), Boss-Welle zusätzlich 3 × 20 MB (eine Welle/Ebene vorher geladen, nacheinander), Shop + vorheriges Stück.
- Logik im AudioSystem (setMusic/setMusicLevel/preloadMusic/musicInfo, Aufnahmen vor erzeugtem Klang, duck, Turm-Dröhnen weicht), Daten js/data/music.js,
  Steuerung musicTick in main.js. Regler musicVolume (Standard 0,6, ohne Migration – speicher-waechter OK, CURRENT_VERSION 22). Hinweis OpenAI Sound unter
  Einstellungen → Ton und bei „Mitwirkende“. Desktop: Ton startet sofort; Browser auch per keyup. Einzelheiten docs/technik.md Abschnitt 9 „Musik …“.
- Team: code-pruefer ohne Muss (Sollte umgesetzt: Wiederholung nach Ladefehler, abgesicherte Zweige, nacheinander laden, Regler 0 = nichts laden),
  daten-designer: moonRise in duck, defeat/levelUp +1 dB; redakteur: Patchnotes. Test tests/music.test.html (12), tests/musik.node.js (7).
- Offen: Hörprobe aller Stücke und Klänge durch den Nutzer (Lautstärken sind nur gemessen); boss3 auf Stufe 3 hat rechnerisch +1,2 dBFS vor den Reglern
  (bei Musik 100 % und Gesamt 100 % Verzerrung möglich – beim Hören prüfen, sonst stageDb [0, 1, 2] oder tracks.boss3.db −1); Epische Beute (erzeugt)
  evtl. zu leise neben den Aufnahmen; Turm-Vorräte/Shop ohne eigene Klänge; atob läuft beim Laden synchron (wenige ms).
- Nächste Schritte: Nutzer hört (Liste im Bericht), danach M4 (Titel + Kampfanzeige).


## 0.7 Symbole S1–S3 (25.12.2026, patch/0.7)
- S1 (Commit d161d97): Spieldatei `js/data/symbolIcons.js` (Format von icons.js; hängt sich in G.iconData ein, Rahmen cls-/ult-/tree-/kap-<id>,
  `G.symbolData.badgeColors`): ab-<Fähigkeit>, basic-<Klasse>, tree-<Baum>, kap-<Baum> (18 Kapsteine = Ultimativ-Talent je Baum), bd-<Wirkung> (31),
  up-, q-<Metrik>, comp-. `js/data/talentIcons.js` (daten-designer): 288 Talente → [Grundbild, Abzeichen|null]. art-director: Runde 2 Zustimmung
  (`Ausgaben/0.7-symbole-entwurf/pruefung-art-director.md`, Bögen *-v2.png; Entwurfsseite lädt jetzt die Spieldatei).
- S2 (Commit e01d139): `G.icons` kann Ids '<grundbild>+<abzeichen>' (Abzeichen unten rechts, einmal gezeichnet, Cache LIMIT 600, has() gemerkt),
  Helfer `G.icons.ability(id)`, `.basic(klasse)`, `.talent(talentId)`. Eingebaut: HUD-Leiste (draw, Emoji nur als Rückfall), Touch-Knöpfe,
  Fähigkeiten-/Talentmenü (Talente 40 px, Detail 56, Reiter/Baumkopf/Richtungen mit tree-Symbol, Seiten-Schloss menuIcons), Verbesserungswahl (up-),
  Begleiter (`abilityLines` liefert [id, text], Emojis aus de.js companions.* entfernt), Journal (Quest-Karten q-<metric>, Statistik-Kacheln,
  Rangliste Platz 1–3 farbige Zahl statt Medaille). Test talents „Symbole (0.7)“. Bilder `Ausgaben/0.7-symbole-gebaut/breit|schmal`.
- S3: Weltkarte Turm-Schild `menuArt.isle.towerSpot` 88 → 83; Wege enden am Inselrand (`worldMenu._fitWays`, Pixel-viewBox, nach dem Einblenden
  und bei resize); kleine graue Schrift Weltkarte/Prestige ≥ 13 px, Meisterschaft 14 px, Farbe #cbc4ec; Truhe „Noch eine (2.500 Glüglü)“. Bilder `…/reste`.
- Kein Speicherformat, keine Werte/Ids geändert (speicher-waechter OK). code-pruefer: Cache-Punkte umgesetzt.
- Offen/Ideen: Turm-Vorräte im HUD (✨-Buff-Symbole) und Turm-Menü haben noch Emojis; Abzeichen minionFox/glueglue derzeit ungenutzt.
- Nächste Schritte: Musik (0.7), danach M4 (Titel + Kampfanzeige). Nutzer nimmt Symbole im Spiel ab.

## 0.7 M2 nachgebessert + M3 gebaut + Symbol-Entwürfe (25.12.2026, patch/0.7)
- WB9: Beschluss Nutzer – Phasenschutz NICHT weiter kürzen, Werte aus 7a24fc3 bleiben bis zum Spieltest (patch-0.7-plan.md).
- Teil 1 (Commit 87f1084): Shop 1600×900 alle 8 Kisten ohne Scrollen (`@media (max-height:860px) and (min-width:900px)`), schmal feste Kopfzeile
  (Fenster = einziger Scrollbereich, Kopf-Hüllen display: contents, Titel/X sticky – Spezifität beachten, Kommentar in style.css), Material-Formen
  (Gewitterstein kantig, Blitzherz Funkenkranz, Sternenstaub Bogen), Materialien am Boden (`pickups.js` matIcon) und bei Quillon (`towerMenu._supplyArt`).
  Test controls „Schmal gescrollt (0.7 M2 nachgebessert)“.
- Teil 2 (Commit 7a2c9b9): neue Datendatei `js/data/menuArt.js` (Inseln, Abzeichen, Marke, Prestige-Kristall, zerbrochener Kristall, upgradeColors,
  classColors); Weltkarte `worldMenu` (_select/_mapHtml/_listHtml, alle 7 .world-card bleiben im DOM, sichtbar .sel; Zeile „Zuwachs je Welle“ aus
  difficulty.growth); Journal/Meisterschaft/Prestige/Begleiter/Verbesserungswahl/Niederlage/„Gegenstand erhalten“ ohne Emojis (G.menuIcons.html);
  Klassenwahl: Liste .cls-list AUSSERHALB von #class-cards (Tests klicken den ersten Knopf dort), Knöpfe `class-choose-<id>`, Zeilen mit
  `data-nav-right` → neu in focusNav: fester Weg `data-nav-<richtung>`, nur wenn das Ziel ganz in der Richtung liegt (schmal gilt die normale Suche).
  Wildnis-Baum #3fb59b (nur Menüfarbe). `prestige.doIt` ohne 🔱 (Symbol kommt aus menuIcons). Testseiten worlds/crafting/shop laden menuIcons + menuArt.
  Kein Speicherformat (speicher-waechter OK, CURRENT_VERSION 22). code-pruefer ohne Muss, Sollte umgesetzt. art-director: abgenommen.
- Teil 3 (nur Entwurf, nicht hochgeladen): `entwurf/0.7-symbole/` (symbole.js im Format von icons.js, gezeichnet mit G.icons; blatt.js ?bogen=…),
  Bögen `Ausgaben/0.7-symbole-entwurf/symbole-<klasse|baeume|quests>.png`, Vorschlag Einzel-Talente `vorschlag-talente.md` (288 Talente; empfohlen
  Weg A Baukasten: Baum-/Fähigkeitssymbol + ~25 Eckabzeichen, 1–1,5 Sitzungen). Werkzeug: `shot.ps1` mit `open entwurf/0.7-symbole/index.html?bogen=mage`.
- Offen/unsicher: Rangliste und Statistik im Journal haben noch Emojis; Titel „Du erhältst:“ unverändert; Weltkarten-Pfad läuft sichtbar
  bis in die gewählte Insel; Kann-Punkte art-director (kleine Schrift 11–12 px in Weltkarte/Prestige/Meisterschaft, Legendär-Chip in Quests).
- Nächste Schritte: Nutzer spielt Bosse (WB9) und nimmt Symbol-Entwürfe ab; danach Symbole einbauen (Fähigkeitenleiste, Talentbaum, Quests,
  Verbesserungen, Begleiter) und M4 (Titel + Kampfanzeige).


## 0.7 WB9 Phasenschutz kürzer (25.12.2026, patch/0.7)
- Anlass: Befund Berater zu WB8 (Boss 60–84 % der Kampfzeit geschützt). Ziel Nutzer: Schutz ≤ 1/3 (passend) bzw. ≤ 1/2 (sehr stark), kurze Schutzzeit geht vor.
- Werte `towerHits.world`: force 0 (Wald/Vulkan/Eis), 0,5 (Schatten/Kristall), 1 (Aeryx/MIMO, boss-designer); hold 5; neu gPause 0,5 (Pause vor dem erzwungenen
  Hauptangriff, in `bossKit.update` Fall walk); Leben 1,1 / 1,15 / 1,6 / 5 / 10 / 6 / 1,3; Aeryx share 0,32 (statt 0,4, sonst starben schwache Figuren 3× so oft) und
  `aer.blitzkreuz` in moves (Einschläge tragen owner/move: `worldHazards.strikeLine` → `_impact` → `enemySystem.hitArea(…, move)` → `classicHit(…, move)`).
  `_forceMain` setzt cdAt bzw. rückt cyc weiter. Schmal `boss.guardedShort`. Test enemies „Welt-Bosse Schutz kurz (0.7 WB9)“.
- Ergebnis: Schutzanteil passende Figur 10–51 % (Eis 44, Sturm 47, MIMO 51 über dem Ziel), sehr starke 63–69 % (Ziel nicht erreichbar mit hold 5:
  sie steht an jeder Grenze sofort; Leben müsste ×15–60). Schwache Figuren sterben gleich oft wie mit WB8. `Ausgaben/messung/bot-0.6/wb9-auswertung.md`.
- Offen: Spieltest; ob für sehr starke Figuren ein kürzerer Schutz (hold 2–3 s oder kein Schutz in der letzten Phase) gewünscht ist – Nutzer fragen.

## 0.7 WB8 Welt-Bosse schärfer (25.12.2026, patch/0.7)
- Werte je Boss in `js/data/bosses.js` `towerHits.world` (hp, share, gap/repeat, force, hold, moves = Mindestanteil-Ids, main = [Hauptangriff, Ersatz] je Phase).
  Nur Hauptwelt (`def.world` und `bossKit.tFloor <= 0`); Turm unverändert. Kein Speicherformat.
- Logik `js/systems/bossKit.js`: `_guardTick` (e.hpGuard = 1 LP über der nächsten Grenze, letzte Phase 1; bk.guarded/gHold), `_forceMain` (nach force s
  Schutz), `_shown` (in `_finish`, nicht bei abort), `_floorFor`-Zweig Welt, `classicHit` (Aeryx-Sturzflug über `enemySystem.damageTarget`).
  Schutz greift in `Enemy.absorb` → alle Quellen. Anzeige: waveHud (Raute, Streifen, `boss.guarded`, Zahl weicht aus), enemyVisuals (Siegelring),
  combat.js keine Schadenszahl bei Schutz. Test enemies „Welt-Bosse schärfer (0.7 WB8)“; drei alte Boss-Tests rechnen den Mindestanteil ein.
- Messung: Bot `Ausgaben/messung/bot-0.6/mb6.js` + `runk6.ps1` + `agg6.js`, Ergebnis `wb8-auswertung.md` (Spielkopien g-pw0 alt, g-pw1 neu).
  Hintergrundmessung NICHT mit Start-Process starten (Pfad mit Leerzeichen wird nicht gequotet) – `run_in_background` + Logdatei.
- Offen: Wald zu kurz (passend 24 s, sehr stark 16 s), Blitzkreuz (Aeryx) ohne Mindestanteil (Welteinschläge), Flächenaktionen über hitArea ohne
  Mindestanteil, Wald/Vulkan Welle 20/30 mit mehr Toden (kleine Stichprobe). Bilder `Ausgaben/0.7-bosse/schutz/` (art-director: bestanden nach Änderungen).
- Nächster Schritt: Spieltest des Nutzers; M3 nach Freigabe.

## 0.7 M2 gebaut (25.12.2026, patch/0.7)
- Talente, Fähigkeiten, Inventar, Crafting, Shop im M2-Look: CSS-Abschnitt „Menüs M2 0.7“ am Ende von style.css; Crafting mit Liste + festem Detailfeld
  (`recipeId` nur Anzeige), Glimmhut `js/ui/glimmhut.js` (Gesicht erst nach `_burst`, ruhig bei `roomPainter.calm`), 20 Symbole `mat-<id>` in icons.js,
  MIMO türkis-weiß (`--r-mimo`, Rahmen `mimo`, items.js-Farbe), Talentfenster mit innerem Scrollbereich `.skill-scroll` (X rückt nicht ein).
- Kein Speicherformat (CURRENT_VERSION 22, speicher-waechter). Alle Tests grün. Bilder `Ausgaben/0.7-menue-m2-gebaut/` (Werkzeug `m2-gebaut-bilder.js`).
- Commit Teil 1: 3fede03. Leistung 300 Gegenstände: Öffnen alt 25–27 ms / neu 23–24 ms, Neu zeichnen 18–19 / 17–18 ms.
- M3: nur Entwürfe (`entwurf/0.7-m3/m3.js`, Werkzeug `Ausgaben/0.7-werkzeug/menue/m3-bilder.js <stand> <präfix> [breit|schmal] [heute|entwurf]`,
  Bilder `Ausgaben/0.7-menue-m3/`, Art-Director nachgebessert), **wartet auf Freigabe**; Liste + offene Fragen in `menue-optik-0.7.md` „M3-Entwürfe“.
- Nächster Schritt: Nutzer gibt M3 frei (oder Änderungen) → M3 bauen; Boss-Leben/-Schaden erst nach dem Spieltest.
- Offen: Symbole für Talente/Bäume/Fähigkeiten (Emojis), Materialien am Boden/Turm-Menü, Baumfarben (Feuer orange, Arkan türkis) → Nutzer fragen.


## 0.7 Nachbesserung Welten/Bosse + M1 Menü-Fundament (25.12.2026, patch/0.7)
- Teil 1 (Commit cf171cf): Schattenreich heller (Bodenschleier `tintGround`, Gegnerschein `enemyLight`, Morvath heller mit Randlinie), Wald mit weichen
  Kronenschatten (`canopy`), Beinamen im Lebensbalken groß. Bilder `Ausgaben/0.7-welten/nachbesserung2/`.
- Teil 2 M1: `js/data/menuIcons.js` (Symbole, Leiste, Knopf→Symbol), `js/ui/menuIcons.js`, `js/ui/menuRail.js` (Leiste, sync nur per MutationObserver),
  Verdrahtung in `js/main.js` Block „Menü-Fundament (0.7 M1)“ (railState/railOpen/railLocked), `focusNav.extra` (Leiste per Steuerkreuz, nie Ersatzziel),
  Pause/Einstellungen neu in `index.html` (#menu), Gruppen in `saveMenu._showGroup`, CSS-Abschnitt „Menü-Fundament 0.7 M1“ am Ende von style.css.
  Kein Speicherformat. Titelbildschirm bleibt warm. Bilder `Ausgaben/0.7-menue-m1/` (neu-*, alt-*, schmal-*), Werkzeug `Ausgaben/0.7-werkzeug/menue/m1-bilder.js`.
- Teil 3 M2: nur Entwürfe (`entwurf/0.7-m2/`, Bilder `Ausgaben/0.7-menue-m2/`), **wartet auf Freigabe des Nutzers**, nichts eingebaut.
  Nach Art-Director nachgebessert (Liste und Offenes in `docs/menue-optik-0.7.md` „M2-Entwürfe“, Commit bff5495). Bilder neu: `m2-inventar-vergleich`,
  `m2-crafting-fehlt`. Bau erst nach Freigabe; offene Entscheidungen dort am Ende.
- Für M2 vorgemerkt: siehe `docs/patch-0.7-plan.md` unter M1 „Gebaut“.

## 0.7 WB7 MIMO-Wächter „Hüter der Letzten Pforte“ (25.12.2026 Nachtschicht 2, patch/0.7)
- `mimoGuardian` ist bossKit-Welt-Boss mit Skript `js/systems/bossPforte.js` (Portalpaare, Arten gatefan/gaterun/gatemove/gatebeam/gatestream, Haken `renderOver`).
  Manöver `pf.*`, Kette pf.k0, vier Phasen 70/40/15, keine Arena-Hindernisse. Form `gateRing` mit dreistufigem bloom. Weltoptik MIMO ist WO2 (unverändert).
- Test-Ursache gefunden: „kein Kit / keine Säulen“ in enemies war ein zufällig roter Hainhüter-Test, dessen Boss stehen blieb → `G.bossKit.clear()` in makeWorld, alle Boss-Tests warten mit `runUntil`, bis der erwartete Zufallszug kam (8 Läufe grün).
- Bilder Ausgaben/0.7-bosse/mimo-waechter/wb7-*.png (15), Ausgaben/0.7-welten/mimo-wb7/. Werkzeug bosse/pforte-bilder.js. Messung Laufsatz M8 (wb7alt = alt, wb7neu = neu).
- Als Nächstes: Spieltest der sieben Bosse durch den Nutzer (Liste im Nachtbericht), dann Menüs M1.

## 0.7 WB6 Kristallwächter „der Prismenhüter“ + Look Kristallhöhlen (25.12.2026 Nachtschicht, patch/0.7)
- `crystalWarden` ist bossKit-Welt-Boss mit Skript `js/systems/bossPrisma.js` (Arten mirror/prismgrid/regrow, onRam-Splitterring, Resonanz über salvoSpots, Prismensprung leapTarget).
  Manöver `kr.*`, Ketten kr.k0/k1, 6 Pfeilerplätze (`arena.crystalPillar`, kristall-5/6 starten leer). Form `prism` mit zweistufigem bloom. Rage-Tests nutzen jetzt mimoGuardian.
- Kristallhöhlen-Look: worldLooks `cave` / `caveRim` / Deko `cave` (crystalCluster matt, stone, puddle), worlds.js crystal (Funkeln 18).
- Bilder Ausgaben/0.7-bosse/kristallwaechter/wb6-*.png, Ausgaben/0.7-welten/kristall/ alt/neu. Werkzeug bosse/prisma-bilder.js. Messung Laufsatz C8 (wb5neu = alt, wb6neu = neu).

## 0.7 WB5 Knochenkönig Morvath „der Gruftherr“ + Look Schattenreich (25.12.2026 Nachtschicht, patch/0.7)
- `boneKing` ist bossKit-Welt-Boss mit Skript `js/systems/bossMorvath.js` (Seelenernte: Gegner `soulSpark`, `bossKit.minionDied`; Portalschritt leapTarget; Lanze über wants).
  Manöver `mo.*`, Kette mo.k0, 4 Ruinensäulen (`arena.ruinPillar`), topple `bolt: false`. Form `boneKing` mit zweistufigem bloom (P2 ohne Thron, P3 zerfetzt).
- Schattenreich-Look: worldLooks `crypt` / `cryptRim` / Deko `crypt` (grave, skull, deadTree, wisp), worlds.js shadow (Lichtpunkte 18, Vignette 0,65).
- Bilder Ausgaben/0.7-bosse/morvath/neu-*.png (neuer Boden) und wb5-*.png (alter Boden), Ausgaben/0.7-welten/schatten/ alt/neu. Werkzeug bosse/morvath-bilder.js.
- Messung Laufsatz S8 (wb4neu = alt, wb5neu = neu). Als Nächstes WB6 Kristallwächter + Kristallhöhlen.

## 0.7 WB4 Dämonendrache „der Schlackenfürst“ (25.12.2026 Nachtschicht, patch/0.7)
- `demonDragon` ist bossKit-Welt-Boss (`defs.demonDragon`, Manöver `dd.*`, Ketten dd.k0–k2, dd.atem, dd.kraterlandung), 3 Phasen (60/25), r 52, Form `slag`.
  Signatur Glutplatten: ground Layout `grid` (Zelle 150, r 63, höchstens 9 über maxActive). Fenster: Sturmlauf (ram tag 'saeule') prallt an Basaltsäule → 1 s betäubt + 3 Splitterkreise.
  Schachbrettglut = `mapPatterns.slagChecker` (classic + hold). Vulkan-Look ist WO1 (unverändert). Neu: lash `aimOff`.
- Bilder Ausgaben/0.7-bosse/schlackenfuerst/wb4-*.png (15). Werkzeug 0.7-werkzeug/bosse/schlacken-bilder.js. Messung: Bot-Laufsatz V8 (Vulkan), Kopien g-wb3neu (alt) / g-wb4neu.

## 0.7 WB3 Frostriese Ymrak „der Eisbrecher“ + Look Eisreich (25.12.2026 Nachtschicht, patch/0.7)
- `frostGiant` ist bossKit-Welt-Boss (`defs.frostGiant`, Manöver `ym.*`, Ketten ym.k0–k2), 3 Phasen (60/25), r 56, Form `giant` (`visual.bloom` + `bloomAt: 2` = Berserker).
  Fenster: Gletscherlauf (charge ram tag 'eis') prallt an Eisblock → betäubt, Fensterbogen auch bei Betäubung. Neue Bausteine: Deckungsblock mit `tag` (placeCover),
  salvo `ahead`, Eisblock-Zeichnung (bossArena._root / arena.iceBlock). Gletscherbruch = `mapPatterns.glacierBreak` (classic + hold). Eislook: snowfield/iceRim/frost.
- Ymrak ist auch Turm-Boss (Ebene ~60, tower.js): dort ohne Arena; Fenster nur über die erzeugten Blöcke – im Turm nicht angespielt (code-pruefer Kann).
- Bilder Ausgaben/0.7-bosse/ymrak/neu-*.png (14), Ausgaben/0.7-welten/eis/ (alt/neu leer, rand, g80, boss, niedrig, neu-eingefroren-*). Werkzeug 0.7-werkzeug/bosse/ymrak-bilder.js.
- Messung wb3alt/wb3neu-I8-auswertung.txt (C, D): alt und neu keine Tode, neu tiefstes Leben höher, Kämpfe länger.

## 0.7 WB2 Waldgeist „der Hainhüter“ + Look Verzauberter Wald (25.12.2026 Nachtschicht, patch/0.7)
- `forestSpirit` ist bossKit-Welt-Boss (`defs.forestSpirit`, Manöver `wg.*`, Kette wg.k1), 2 Phasen (50 %), Form `grove` (enemyVisuals.drawGrove, `visual.bloom` ab P2).
  Neu im bossKit: Warnstil S_BUD (Knospe), salvo `mid`/`look`, lash `aim: salvo`, `ph.introFx`. Hecke = Deckungsblöcke rootWall, gezeichnet von `bossArena._root`
  (vorher in der Hauptwelt unsichtbar). Frühlingssturm = `mapPatterns.springStorm` (field, thorns). Waldlook: worldLooks meadow/groveRim/grove, worlds.js forest.
- Werte: Empfehlung boss-designer (siehe welt-bosse-ideen W1 „Gebaut“). Tests enemies „Waldgeist „der Hainhüter“ (0.7 WB2)“, tower slam-Fall.
- Bilder: Ausgaben/0.7-bosse/hainhueter/neu-*.png (12), Ausgaben/0.7-welten/wald/ (alt/neu leer, rand, g80, boss, niedrig). Werkzeug 0.7-werkzeug/bosse/hain-bilder.js.
- Messung: Profile C/D besiegen den Waldgeist alt wie neu in 4–10 s ohne Tode; neues Anfängerprofil W (mb5.js) – Ergebnis im Nachtbericht.
- Nicht gebaut (Vorschläge): art-director Kann – Boss-Rinde heller, mehr Wald in der Mitte (Kronenschatten, Farn), Kronen am Rand heller; boss-designer – Äste ungleich lang,
  Rinde platzt in P2. Frühlingssturm-Fläche bleibt in der gemeinsamen Feld-Warnform (art-director wollte sie schwächer; Warnfläche = Wirkfläche).

## 0.7 WB1 Sturmfürst Aeryx + Feinschliff Sturmgipfel (25.12.2026 nachts, patch/0.7)
- Aeryx ist bossKit-Welt-Boss (`behavior: scripted`, `defs.aeryx` in js/data/bosses.js, Manöver `aer.*`, Ketten aer.k1–k3). Die zehn alten Muster laufen als
  Manöver-Art `classic` über `G.enemyAI.act/step` (Daten `enemies.aeryx.classic`, alle Vorwarnungen 1,0 s) in alter Reihenfolge (`ph.cycle`). Neu: Wolkensturz (leap),
  6 Runensäulen (Arena-Look `runePillar`), Säulenbruch (Art `topple`, Schutt `bossArena.rubble`), P4 Windstille (opener, hold + window 4 s ×1,3, Fensterbogen in enemyVisuals.draw).
  Beschlüsse des Nutzers 24.12. siehe Plan-Zeile WB1. Selbst entschieden: Säulenbruch-Abstand near 60–400 px (bei 300 fiel aus der Mitte keine Säule).
- Behoben beim Bau: klassische Vorwarnungen wurden für `scripted` nicht gezeichnet (drawTelegraph) – Test in enemies „Sturmfürst Aeryx (0.7 WB1)“.
- Sturmgipfel: Runensäulen-Deko gold, Wolkenschatten (`weather` under:true → renderUnder) unter Figuren/Warnungen.
- Bot-Messung alt/neu: Ausgaben/messung/bot-0.6/wb1alt-auswertung.txt / wb1neu-auswertung.txt (Profil D Fuchs 0/16 → 9/7 Siege, Magier 2/14 → 7/9, Nekro 0/16 → 10/6; C alle 16/0).
- Bilder: Ausgaben/0.7-bosse/aeryx/neu-*.png (14), Ausgaben/0.7-welten/sturmgipfel-wb1/ (alt/neu leer, g80, boss). Werkzeug Ausgaben/0.7-werkzeug/bosse/aeryx-bilder.js.
- Vorschläge (nicht gebaut): art-director – Folge-Schatten gestrichelt (bossKit-Stil der Turm-Bosse) und blau-weiße Federn (seit 0.4) widersprechen Stilblatt 11.1/11.2;
  boss-designer – P3 etwas dünn (z. B. zwei Wolkensturz-Schatten). Nächster Schritt: WB2 Hainhüter (Nachtauftrag).

## 0.7 WB0 Bausteine der Welt-Bosse (24.12.2026 spätabends, patch/0.7)
- `js/systems/bossArena.js` (G.bossArena): Gelände nur im Bosskampf der Hauptwelt aus `defs.<boss>.arena` (um den Spieler beim Auftritt), über
  G.obstacles (Kollision, Geschoss-Deckung, Gelände-Befehle), abgeräumt in bossKit detach/clear. Aussehen `worldLooks.arena.boulder`.
  bossKit: `phasesFor` → `bk.phases` (2. Begegnung: je Phase eine Fähigkeit der nächsten Phase früher, `e.encounter` aus waves.startWave).
  Lebensbalken: `WaveHud.bossLabel` (Beiname vorn, `wave.bossEpithet`). Doku technik.md Abschnitt 3 „Welt-Bosse (0.7 WB0)“.
- Test obstacles „Welt-Boss-Bausteine (0.7 WB0)“ (51/51). speicher-waechter: kein Speicherbezug, Laden mitten im Kampf räumt ab.
  Noch kein Boss nutzt die Bausteine → keine Patchnote (kommt mit WB1 Aeryx).

## 0.7 Nachbesserung Weltenstil (24.12.2026 spätabends, patch/0.7) – Weltenstil WO1/WO2 vom Nutzer freigegeben
- Vulkan: Basalt wärmer (base #2e251e), glimmende Risse `worldLooks.basaltCracks` (1–2 je Glutpunkt + 11 freie je Kachel, Kern #8a4a22 → #4a1e12, beim Backen).
  MIMO: Glasplatten heller (#1c1840) mit Lichtkante, Goldfassung 0,8, Runen #4a4380 Alpha 0,55. HUD-Textkontur einheitlich 0,9 (`hud.js` OUTLINE, waveHud),
  Talenthinweis: Kontur pulsiert nicht mehr. Münzen mit dunkler Kontur. Warnkreise Dichte-Stufe 2 (ab 32 Warnungen, jede Qualität): Füllung +0,12, Innenrand
  #ffb070 (`artStyle.warn.dense2Fill/dense2Inner`, `drawKit.innerStroke/warnInner(ctx, t, dense)`). Befund: Die „blassen Warnkreise auf Niedrig“ kamen von der
  Dichte-Stufe, nicht von Niedrig; Sternenstaub auf Niedrig war schon 16 (40 × 0,4) → nicht geändert.
- art-director: abnahmefähig, Sollte „Risse dichter“ umgesetzt (8 → 11). code-pruefer: kein Muss (save/restore in basaltCracks umgesetzt). Tests worlds,
  polish, enemies, tower, game, title 315/315, patchnotes 11. worlds-Leistung Aeryx+79 später 13,1–13,5 ms rot – alter Stand f0dfc4e ebenso (13,2) → Rechnerlast.
  Leistung alt/neu 95 %: Vulkan 1,4–1,6 / 1,5–1,6 ms, MIMO 2,0–2,6 / 2,2–2,6 ms (auch Niedrig). Bilder `Ausgaben/0.7-welten/nachbesserung/`.
- boss-designer hat WB1 Aeryx vor dem Bau geprüft (Empfehlungen: Wolkensturz P1 als leap 0,5+1,1 s ×1,2, Säulenbruch P2, 6 Säulen r 34 Ring 320, Ketten K1–K3,
  P4 Pause ×0,7 Tempo 1,2, Rufe) – offene Werte dem Nutzer vorlegen, bevor WB1 gebaut wird.

## 0.7 WO2 MIMO-Dimension – nur Optik (24.12.2026 nachts, patch/0.7, wartet mit WO1 auf Freigabe des Weltenstils)
- `js/world/worldLooks.js`: `ground.voidTiles` (Voronoi-Platten #12102a ≈ 8 %, 8 % Glasplatten mit Nebel + 1-px-Sternen und Goldfassung 0,6, Goldfugen an 3 Punkten,
  2 Runenkreise R 120–150 Alpha 0,4 ohne Vierstern, 9-fach gezeichnet = nahtlos), `rims.voidRim` (Goldlippe als Höhenkante, Seitenwand, All mit Nebel in 2 Oktaven,
  Ströme Cyan/Magenta, Inseln mit Kristallen `VOID_HUES` ≤ 310°, Goldring unter den Kristallen, Trümmer, Portal je Ecke), `decor.void` (Stern-Einlage,
  rainbowCrystal 190–245° matt, Planet). Gemeinsame Pixel-Helfer `paintStrip`/`paintCorner` (Vulkan bitgenau gleich, Prüfsumme). Daten in `worlds.js` (mimo).
- `weather.js`: `cosmic` = Sternenstaub (1–1,5 px, Alpha 0,4, ≤ 6 px/s, eigene Farben), Regenbogen-Zweig + `p.hue` entfernt; MIMO 40 statt 65 Teilchen.
  `world.js`: DECOR star/rainbowCrystal/planet, `crystalHue`, `'rainbow'`-Kante entfernt; `_build`-Cache „zuletzt benutzt“ (Treffer nach vorn).
- art-director Entwurf: kein Muss; Sollte Sternenstaub, Glasplatten, Runenkreise, Ränder kräftiger umgesetzt; Spielbild: abnahmefähig, Sollte Mitte bläulicher +
  Feldkristalle Cyan-Blau umgesetzt (Kann offen: Sternenstaub auf Niedrig 20). code-pruefer: kein Muss; Sollte (technik.md-Hinweis) umgesetzt.
  Test worlds „MIMO-Dimension (0.7 WO2)“: Boden 5–9,5 %, Rot/Orange (0–40°) nie, außerhalb 50–320° höchstens 1 je 10 000 Randpixel (Kantenglättung Goldring über
  Magenta-Strom). Leistung (`leistung-welt.ps1 -Welt mimo`, alt/neu im Wechsel): 95 % alt 1,4–1,8 / neu 1,5–1,8 ms.
  Tests: worlds 43, polish 47, patchnotes 11, release 35, title 27, game 15, obstacles 50, tower 84 – grün. obstacles/tower erwarteten nach dem Turm
  Kamera-Spielraum 0; das Hauptspiel der Testseiten steht in MIMO (jetzt mit Rand 176) → Erwartung = `rim.margin` der aktuellen Welt. Merduun-Auswurf
  102 > 100 px einmal rot (Echtzeit-Wackler, mit gleichem Zufall 703740762 wiederholt grün).
- Bilder `Ausgaben/0.7-welten/mimo/` (`mimo-teile.png`, `mimo-spielbild.png`, `alt-|neu-<…>.png`).

## 0.7 WO1 Vulkanische Hölle – nur Optik (24.12.2026 nachts, patch/0.7, wartet mit WO2 auf Freigabe des Weltenstils)
- Neue Datei `js/world/worldLooks.js` (`G.worldLooks`: `ground.basalt`, `rims.lavaRim`, `decor.basalt`), Farben/Maße in `worlds.js` (volcano: `ground.paint 'basalt'`, `rim`,
  `decorations.look`). `world.js`: `_build` backt Boden, Rand (4 Streifen 1024 × 192 + 4 Ecken) und Deko (3 Varianten je Art) beim Weltwechsel, Cache 2 Themen;
  `_renderRim` nur sichtbare Stücke; mit Rand keine 8-px-Kontur. Rand liegt außerhalb des Felds: `main.js applyBounds` → Kamera-Rand `theme.rim.margin` (176), Weltgröße gleich.
  Ecken führen die Streifen-Rauschkoordinaten über die Bogenlänge weiter (nahtlos), um die Diagonale gemischt. Entfernt: `DECOR.lava/rock`, `G.worldDecorations`.
- art-director Entwurf: Muss Krater (jetzt Mulde mit Steinwall, Glutriss) + Eck-Lava (Schollen) umgesetzt, Sollte (Pfütze, Hitze-Gold #685832, Höhenkante, Fugen, 5 Hitzepunkte).
  Spielbild: abnahmefähig, Sollte Lava-Adern (#765628) + Pfütze dunkler umgesetzt; außerhalb WO (Vorschläge im Bericht): HUD-Text über Lava, Warnringe auf Niedrig fast weiß,
  Normal/Episch-Beute klein. code-pruefer: kein Muss; Deko-Bildgröße (abgeschnitten) + toter Code behoben. Tests: worlds 43 (neu: Vulkan-Test, Deko nie abgeschnitten),
  polish 47, patchnotes 11, obstacles 50, tower 84, game 15, title 27 grün. Leistung (`klassen/leistung-welt.ps1 -Welt volcano -Ort mitte|ecke -Qualitaet high|low`,
  alt/neu im Wechsel): 95 % alt 1,5–1,6 / neu 1,3–1,6 ms. Boden Mittel 14,2 %, max 34,3 %.
- Bilder `Ausgaben/0.7-welten/vulkan/` (`vulkan-teile.png`, `vulkan-spielbild.png`, `alt-|neu-<leer|ecke|rand|g80|boss|beute|niedrig>.png`). Werkzeuge `Ausgaben/0.7-werkzeug/welten/`
  (`teile.js`, `szene.js`, `kontakt.js`); Vorher-Kopie Scratchpad `vorher-wo` (flüchtig).

## 0.7 G2 Teil 3 Eingefrorene Gegner (24.12.2026 abends, patch/0.7, wartet auf Abnahme des Nutzers) – G2 damit komplett
- Eisblock statt hellem Kreis (`js/entities/drawKit.js` `frozenSprite`/`frozenShell`, Farben `G.artStyle.frozen`, Aufruf `enemyVisuals.drawStatuses`, Bedingung unverändert
  `frozenTime > 0 && stunTime > 0`). 6 Ecken unter r 16, sonst 8; Ecken so weit außen, dass auch die Kantenmitten bei r + pad liegen (pad/spike unter r 12 größer).
  Verlauf hell oben links, dunkle Unterkontur `#1e4678` 85 % 4 px unter heller Kante, drei Facetten mit dunkler Gegenlinie, Glanzbogen. Sterne bleiben. Vorgewärmt für alle
  Radien inkl. Teile von „teilt sich“ (deren Form backt enemyVisuals wie bisher erst beim ersten Auftreten – Idee, nicht umgesetzt).
- art-director: Muss (kleine zu rund → 6 Ecken/größeres pad; Unterkontur 85 %) und Sollte (Facetten kräftiger mit Gegenlinie, Lichtseite 60 %, Glanz als Bogen) umgesetzt.
  code-pruefer: kein Muss; Sollte (Teil-Radien vorwärmen, Test auch Bosse) umgesetzt. Test polish „Eingefroren 0.7 G2“ (Kante in allen 36 Richtungen auf Schnee/Eis/Schatten,
  anders als verlangsamt, kein Block ohne Betäubung, vorgebacken). Leistung (`leistung-g2.ps1 -Welt ice -Eis 0.5`, V/N im Wechsel): 95 % vorher 1,4/1,4/1,5 ms, nachher 1,4/1,5/1,5 ms.
- Bilder `Ausgaben/0.7-gegner-neu/eingefroren/` (`eingefroren-blatt.png`, `_lupe-oben-x2.png`, `_lupe-unten-1zu1.png`, `eis-<welt>.png`, `alt-eis-<welt>.png`); Vorher-Kopie
  für Teil 3: Scratchpad `vorher-g2t3` (flüchtig). Achtung: PowerShell `Set-Content -Encoding UTF8` schreibt eine BOM – Spieldateien nur mit Edit/Node ändern.

## 0.7 G2 Teil 2 Entfesselte (24.12.2026 abends, patch/0.7, wartet auf Abnahme des Nutzers)
- Je Eigenschaft ein vorgebackener Zusatz, auf allen Gegnern gleich (`js/entities/drawKit.js` Abschnitt „Zusätze der Entfesselten“: `markSprite`/`MARK_PAINT`,
  `variantHas` (nur Index ≥ `affixInnate`), `variantMarksUnder/Over/Top`, `variantSeam`; Farben/Maße `G.artStyle.variant.marks`). Einbau `enemyVisuals.draw` + `drawSplit`
  (zwei Rechteck-Ausschnitte, Hälften je 2 px versetzt). Schnell = Windstreifen hinten (bis 1,45 r + 14 px), Schild = Platte je Viertel Schild (ersetzt die alte Hülle,
  andere Schilde behalten sie), rasend = Risse, heiß sobald `e.frenzied`, explodiert = Kern 0,6 Hz, teilt sich = Spalt, heilt = drei Pluszeichen. Eingebaute (Wirrseher) ohne Zusatz.
- art-director: Muss (Streifen auf Eis, Plus auf Wald) und Sollte (Spalt, Kern auf Glut, Rasend-Schein 30 %, Schildplatten r < 12 ohne Licht) umgesetzt; „helle Augen“ bewusst
  durch heiße Risse ersetzt (in `figuren-optik-0.7.md` vermerkt). code-pruefer: kein Muss/Sollte. Tests: polish 46 (neu: Entfesselte), enemies 99, tower 84, release 35, title 27,
  patchnotes 11, worlds 42 – grün. Leistung (`leistung-g2.ps1 -Welt forest -Affix 0.35`, V/N im Wechsel): 95 % vorher 1,4/1,6/1,7 ms, nachher 1,6/1,7/1,9 ms.
- Bilder `Ausgaben/0.7-gegner-neu/entfesselte/` (`entfesselte-blatt.png`, `entfesselte-gedraenge.png`, `affix-<welt>.png`, `alt-affix-<welt>.png`, `_lupe-*.png`).
  Werkzeug: `G.drawKit` ist eingefroren → „alt“ kommt aus der Vorher-Kopie (`blatt-affix.js` zwei Läufe, `-Game vorher-g2`), `lupe.js` schneidet Ausschnitte.

## 0.7 G2 Teil 1 Mini-Bosse (24.12.2026 abends, patch/0.7, wartet auf Abnahme des Nutzers)
- Riesentroll, Spinnenkönigin, Ork-Kriegsherr neu gezeichnet (`js/entities/enemyForms.js` Abschnitt „Mini-Bosse der Hauptwelten“, Helfer `rock`/`lumps`, Farben
  `G.artStyle.enemyForms.giantTroll/spiderQueen/orcWarlord`, `visual.form` in `enemies.js`; alle drei in `RIMMED`). `enemyVisuals.prewarm` backt Mini-Bosse mit Form vor
  (Turm-Mini-Bosse/Bosse weiter live). Werte/Radius/Angriffe/Aura unverändert. Im Turm geliehene Hauptwelten-Mini-Bosse (`tower.js` borrowed.miniboss) sehen ebenfalls neu aus.
- Maße: Masse im Radius, Keule/Äxte ≤ 1,7 r, Banner 1,5 r, Spinnenbeine ≤ 1,45 r. Test polish „Mini-Bosse 0.7 G2“ (≤ 1,75 r + 3 px, > 2,2 × normaler Gegner, vorgebacken).
- art-director: kein Muss, Sollte 1–3 umgesetzt (Troll-Moos olivgelb, Steinkanten heller; Banner `#8a2c3c`, Rand `#c9bba6`; Spinne `#35254a`, Rand `#a898b8`). code-pruefer: kein Muss/Sollte
  (Kommentar enemyVisuals.js korrigiert). Tests: polish 45, enemies 99, release 35, title 27, tower 84, worlds 42, patchnotes 11 – alle grün.
- Leistung (`Ausgaben/0.7-werkzeug/g2/leistung-g2.ps1 -Welt forest -Zusatz giantTroll,spiderQueen,orcWarlord -Anteil 0.15`, V/N im Wechsel): 95 % vorher 1,8/1,7/1,5 ms, nachher 1,5/1,4/1,6 ms.
- Bilder `Ausgaben/0.7-gegner-neu/mini-bosse/` (`mini-bosse-blatt.png`, `-richtungen.png`, `mini-<welt>.png`, `alt-mini-<welt>.png`). Skripte `Ausgaben/0.7-werkzeug/g2/`
  (`blatt-mini.js`, `szene.js <stand> mini|affix|frozen <präfix>` – setzt nach dem Spawnen `spawnAge`, weil die Schleife nach einem Bildschirmfoto kaum weiterläuft; `leistung-g2.ps1 -Zusatz … -Affix … -Eis …`).
  Vorher-Kopie für Messungen: Scratchpad `vorher-g2` (flüchtig).


## Release 0.6.1 – veröffentlicht 24.12.2026 (GitHub Release `v0.6.1`, Commit 23eeae6 auf patch/0.6.1; in 0.7: 2cd3d33)
- Freigabe nach Test des Nutzers (A: neues ZIP mit Import Ebene 40; B: Umstieg 0.6 → 0.6.1 im selben Testprofil, Spielstand blieb). `-Promote` ok:
  neuestes Release v0.6.1, `releases/latest/download/MIMO-windows.zip` (Download-Seite) → v0.6.1, Prüfsumme fcb77747…, 144.348.631 Byte. main unverändert
  (1a6318f). Erste Vorabversion (46ff014) samt Tag mit Zustimmung gelöscht und auf 23eeae6 neu angelegt. Aufgeräumt: `%TEMP%\mimo-publish`, Testordner
  `MIMO-Test-0.6.1`; `MIMO-Updatetest-0.6.1` noch da (altes Testfenster des Nutzers lief noch) – löschen, sobald es geschlossen ist (Zustimmung liegt vor).
- Nächster Hotfix (nur bei Bedarf): `-FetchMain <Ordner> -Tag v0.6.1`. Nach Freigabe von 0.7 keine 0.6.Z mehr.
- Ablauf „Patch hochladen“: alle Testseiten im Hotfix (986/987, shop-Chancentest zufällig rot, Nutzer: blockiert nicht), Version 0.6.1 + Datum,
  Kurztexte (Titelkarte), patch/0.6.1 Commit 46ff014, erste Vorabversion v0.6.1 (46ff014) – Updatetest des Nutzers: 0.6 lädt 0.6.1 nicht.
- Ursache (Befund Berater, `docs/patch-0.6-plan.md` Ende): GitHub schickt die API-Antwort gzip, `content-length` = gepackte Größe, Electron liefert
  entpackt → `_netFetch` „unvollständig“, `check()` still. Betrifft `tags/…` und `latest`, also alle 0.6-Spieler (Programmteil, kommt nicht per Paket).
- Fix (`docs/technik.md` Abschnitt 10 „Netz“, „Suche fehlgeschlagen“): `Accept-Encoding: identity`, Größenvergleich nur ohne Content-Encoding,
  Obergrenzen/Signatur/SHA unverändert; `checkfail` → Zeile + Knopf „Erneut prüfen“ (`#update-recheck`), kein Fenster; „Auch der neue Versuch …“ nach
  erneutem Fehler; `G.MIN_DESKTOP` 0.6.1. Tests updater 180/180 (+21). Patchnote (Fehlerbehebungen, redakteur), Kurztext 3 „Updates werden jetzt
  zuverlässig gefunden“. code-pruefer: kein Muss, Sollte („sucht …“ bleibt nach „Aus“ stehen) behoben; speicher-waechter: Format 22/1 unverändert.
- Echt geprüft: `Ausgaben/a-probe/0.6.1-netz/netz-echt.js` (Electron gegen GitHub: neu 10/10 ohne Kompression, alt 0/4 mit gzip) und `e2e-github.js`
  (Probebau als 0.6.0, Testbau ohne updateTest, Spielstand `Ausgaben/spieltest-nutzer-0.6-ebene40.mbsave` importiert → Update von GitHub → Neustart →
  0.6.1 aus Profil, alle 20 Teile gleich; Suche 404 → Zeile + Knopf, kein Fenster; %APPDATA%\MIMO unberührt) – 11/11. Bild `scratchpad`, nicht abgelegt.
- Für 0.7 vorgemerkt (Fahrplan): Chancen-Test in `tests/shop.test.html` mit festem Seed (Abweichung bleibt 0,5 Prozentpunkte).

## Hotfix 0.6.1 Nacharbeit Fußvolk Bereich 1 (24.12.2026 nachmittags, patch/0.6.1 Commit 0fff9bc und patch/0.7, wartet auf Spieltest)
- Im ersten Turm-Bereich (Ebenen 1–9) kommt Fußvolk erst im letzten Schub: `js/data/tower.js` `fodder.zones.glut.fromPush: 2`, `js/systems/tower.js` planFloor
  verteilt ab `fromPush` (Gesamtzahl gleich, Ø 41 Gegner auf Ebenen 1–9). Test tower „Fußvolk (0.6.1): Bereich 1 erst im letzten Schub“. Patchnote Balance angepasst.
  Keine Formatänderung, Bosse/Todesangriffe und übrige Bereiche unverändert. Variante B (Geschosse durch Fußvolk) nur als Idee in der Roadmap.
- Messung 1 (Bot tb15, Seeds 11–22, `out-061b`): „ab dem zweiten Schub“ reichte nicht (Mittel der Klassen ohne / vorher / nachher 16,6 / 9,6 / 10,6).
- Messung 2 (Bot **tb16** = Fußvolk zuletzt angreifen, Seeds 11–34, `out-061c`, `runt9.ps1 -Bot tb16.js -Out out-061c`, `node sum-061b.js out-061c`):
  ohne / A – Füchsin 20,3 / 18,0, Magier 16,5 / 15,6, Nekromant 13,6 / 11,9, Mittel 16,81 / 15,18 (−1,6 ≤ 3 → Regel des Nutzers: A behalten, kein halbes Fußvolk).
  Tod je Ebene in Bereich 1: 2,8 % / 4,4 %. balance-analyst: 95-%-Intervall der Differenz ≈ −4,3 … +1,0; ein Teil der Besserung kommt vom neuen Bot. Spieltest: Ebenen 7–9.

## 0.7 G1-Nachtrag Minotaurus (24.12.2026 vormittags, patch/0.7 Commit 58dc108, wartet auf Abnahme des Nutzers)
- Entscheidung des Nutzers: Minotaurus bekommt den neuen Look (Vorlage 3 Bestien). Form `minotaur` in `js/entities/enemyForms.js` (in `RIMMED` = matter Rand),
  Farben `G.artStyle.enemyForms.minotaur`, `visual.form: 'minotaur'` in `enemies.js`. Werte, Angriffe (Ansturm), Radius 20 unverändert (Test polish prüft es).
- Aussehen: zottiger dunkler Rücken, helle Hörner über den Schultern, hellere Muskelarme, Doppelaxt vorn bis 2,34 r (passt in die Backfläche 2,6 r), warmer Stahl
  (gegen das Kühlgrau des Todesritters), Rand `#a08e7a` für das Schattenreich. Kein heller Kragen, keine Klauen (gehören Bestienzähmer/Bestienform).
- Bilder `Ausgaben/0.7-gegner-neu/minotaurus/` (`minotaurus-vergleich.png`, `-eis.png`, `-schatten.png`). art-director: kein Muss, Sollte 1–3 umgesetzt;
  code-pruefer: kein Muss/Sollte. Damit sind alle 25 normalen Gegner der vier Hauptwelten neu.

## 0.7 G1 Normale Gegner – Verzauberter Wald, Vulkan, Eisreich, Schattenreich (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/enemyForms.js` (neu): je Gegner Ebenen `body` (vorgebacken), `under`/`over`/`motion` (live, ohne Allokation); Auswahl über `visual.form` in `enemies.js`
  (`enemyVisuals.drawShape`, `prewarm`). Beine, Flügel, Schwänze: `moving(hz, form)` backt 12 Stufen mit; `rimmed` = feiner matter Rand für dunkle Gegner, ebenfalls gebacken (live war messbar langsamer). Farben `G.artStyle.enemyForms`. `visual.shape` bleibt für Diener, Bosse und Detailstufe.
- Neu: Schleim, Kleiner Schleim, Goblin, Goblinbogenschütze, Pestratte, Giftspinne, Schattenwolf, Blutfledermaus, Harpyie, Ork-Schläger, Zombie, Todesritter.
  Vulkan: Feuerwichtel, Feuerdämon, Höllenhund, Dunkler Magier, Skelettkrieger.
  Eisreich: Skelettschütze, Frosthexe, Eisgolem.
  Schattenreich: Nekromant, Vampir, Schattenassassine, Leerenpriester.
  Minotaurus: inzwischen nachgezogen (Abschnitt „G1-Nachtrag Minotaurus“ oben). Schattendiener und Gezähmte behalten die alte Gestalt (spätere Etappe). Sturmgipfel-Gegner haben schon eigene Formen.
- Bilder `Ausgaben/0.7-gegner-neu/wald/` und `welten/`. Test `polish` „Normale Gegner 0.7 G1“. Der Todesritter im Turm (`deathKnightTower`) nutzt dieselbe Form; bei Gegner-Etappen auch `tower` testen (Werte-Schnappschuss samt `visual`). Offen: Minotaurus (Entscheidung), Schattendiener in neuer Gestalt, danach G2.

## 0.7 F8 Begleiter – neu gezeichnet (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/companionLook.js` (neu, `G.companionLook.draw(ctx, id, r, t)`), Farben `G.artStyle.companions`; `visual.look` in `js/data/companions.js`. Eine Zeichnung für Spiel
  (`allyAI.render`) und Begleiter-Menü. Fuchs goldgelb, Drache grün, Katze mit violetter Kontur. Werte, IDs, Trefferfläche (Radius 11) unverändert.
- Begleiter stehen auf `drawKit.allyRing`; ihre Feuerbälle sind gold-weiß (`allyFireball`, `combat.allyElement`). Bilder `Ausgaben/0.7-figuren/begleiter/`. Test `polish` „Begleiter 0.7 F8“.

## 0.7 F7 Geistfüchsin – angeglichen (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- Draufsicht weiter in `classVisuals.js` (Schweife unverändert): spitzer Karminkragen, runder Haarkopf mit langem Haar. MIMO türkis-weiß statt Rosa/Regenbogen
  (`G.artStyle.foxspirit`: glow, mimo, Farben der Titelfigur; `G.artStyle.fox` bleibt für die Draufsicht).
- **Titelfigur von vorn** `js/entities/foxLook.js` (neu), Schweiffächer über `classVisuals.foxTailFan` (gleiche Zeichnung wie im Spiel). Damit stehen alle sechs Klassen von vorn.
- **Eisring** verlangsamter Gegner (`enemyVisuals.drawSlowRing`) durchgehend mit sechs Zacken; gestrichelt ist nur noch `drawKit.allyRing`. Bilder `Ausgaben/0.7-figuren/geistfuechsin/`.

## 0.7 F6 Bestienzähmer – komplett im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/beastmasterLook.js` (neu, `drawTop`/`drawFront`), Farben/Maße `G.artStyle.beastmaster`. Peitsche und Speer reichen nur im Hieb bis zur echten Reichweite.
- **Bestienform** hat eine eigene Gestalt: `beastForm.params.transformForm = 'wildBeast'` → `opts.form` → `drawBeast` (nur Aussehen, Werte und `transformScale` gleich).
- Effekte: `fx: 'thorn'` (Dornenpeitsche), `fx: 'soundWave'` (Kriegshorn); Fass!, Wildheit, Bund der Wildnis blattgrün. Bestie und Rudel auf `drawKit.allyRing`.
- **Minotaurus nicht geändert** – Vergleichsbild `Ausgaben/0.7-figuren/bestienzaehmer/beastmaster-minotaurus.png`, der Nutzer entscheidet.
- Der alte Körper-Cache in `equipmentLook.js` (`cached`, `drawStatic`, alte Körper-/Kopf-/Waffenzeichnungen) wird von keiner Klasse mehr benutzt; Aufräumen als eigener Schritt offen.

## 0.7 F5 Nekromant – komplett im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/necromancerLook.js` (neu), Farben/Maße `G.artStyle.necromancer`: Knochenkrone auf Kapuze, Kragenflügel, Rauchmantel, violetter Außenrand mit hellem
  Saum (zwei Durchgänge, `rimmed`), Sichel/Knochenstab/Schädel, Seelenflamme. Schädel als Schmuck nur auf der Titelfigur (oben wie Diener).
- Effekte: `projectile.renderShadowForm` (Schattenklinge = Sichel, Seelenspeer = Spitze), `fx: 'scythe'` (Schattensense), `fx: 'forceWave'` (Herrscherhand), Fluchfeld mit Rauten.
- **Verbündeten-Ring** `G.drawKit.allyRing` (gestrichelt, `G.artStyle.allyRing`), jetzt unter allen Schattendienern, Rittern, Koloss, Klon (`summons.renderGround`).
- Bilder `Ausgaben/0.7-figuren/nekromant/`. Test `polish` „Nekromant 0.7 F5“. Offen (Kann): Schattenritter deutlicher als Ritter zeichnen (mit den Gegnerformen in G1).

## 0.7 F4 Waldläufer – komplett im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/rangerLook.js` (neu, `drawTop`/`drawFront`), Farben/Maße `G.artStyle.ranger`. Gemeinsame Helfer der Klassenfiguren: `G.drawKit.fig`
  (Rang, Kantenfarbe, Kontur, Arm, Stein, Gesicht) – für F5/F6 benutzen, nicht neu schreiben. Der Krieger hat noch eigene Kopien davon.
- `equipmentLook`: `classLook(def)` wählt die Zeichnung je Klasse, `topOpts` (time, walk, swingOffset, interval, elCol), `hasOwnLook`. MIMO-Leuchten in
  Klassenfarbe über `G.artStyle.<klasse>.glow`, Ring-Auren an den Händen über `.hands`. `player.refreshLook`: Klassen mit eigener Zeichnung haben auch ohne
  Ausrüstung einen Look (Umhang schwingt).
- Effekte: Pfeile mit dunkler Kontur (`ARROW_KINDS` edge/trail), Gift dunkler gelbgrün, Explosion und Feuerbögen gold-weiß (`goldFire`), Pfeilhagel ohne Zufall je Bild.
- Bilder `Ausgaben/0.7-figuren/waldlaeufer/ranger-*.png`. Leistung Median 1,2–1,3 → 1,2 ms, 95 % 1,7 gleich. Test `polish` „Waldläufer 0.7 F4“.

## 0.7 F3 Krieger – Figur im Spiel (24.12.2026 nachts, patch/0.7, wartet auf Abnahme des Nutzers)
- `js/entities/warriorLook.js` (neu, `G.warriorLook.drawTop`), Farben `G.artStyle.warrior`, Abzweig in `equipmentLook.draw` (auch Detail = Titel/Inventar,
  über neue innere Funktion `drawTopView`), `classVisuals.drawWarrior` → warriorLook. Script-Tag in index.html + 12 Testseiten. Test `polish` „Krieger 0.7 F3“.
- Bilder `Ausgaben/0.7-figuren/krieger/` (Entwurf `krieger-*.png`, Spiel `krieger-spiel-blatt.png`, `krieger-szene-80.png`, `krieger-titel.png`,
  `krieger-inventar.png`; Skript `Ausgaben/0.7-werkzeug/szene-krieger.ps1`). Leistung: Median 1,10 → 1,20 ms, 95 % 1,6 gleich.
- **Fähigkeiten (zweiter Commit):** Schwerthieb `heavySlash`, Doppelschlag `crossSlash` (X), Schildwall Plattenring, Berserkerwut dünn weiß
  (`params.fx`/`params.ring`, `abilities._renderWarriorSlash/_renderShieldRing`, Bild `krieger-faehig-blatt.png`).
- Kriegsbanner Stahl/Weiß statt Gold, Stoff Umhang-Blau statt Rot (Farbe `#c9d6e6`).
- Titel-Vorderansicht `G.warriorLook.drawFront` (Entwurf `entwurf/0.7-krieger/front.js`, Bild `krieger-front.png`, im Spiel `krieger-titel.png`).
- **F3 ist komplett**, wartet auf Abnahme.

## Hotfix 0.6.1 gebaut – 24.12.2026 nachts (patch/0.6.1 Commit 6ff3469, übernommen nach patch/0.7)
- **Hotfix-Ordner** `C:\Users\malte\Desktop\MIMO-Hotfix-0.6.1` (weiterarbeiten dort oder neu holen mit `publish.ps1 -FetchMain <Ordner> -Branch patch/0.6.1`).
  „(in Arbeit)“, G.VERSION/desktop/package.json noch 0.6 – erst bei „Patch hochladen“ (Ablauf CLAUDE.md „Desktop-Hotfix“ Schritt 4–5).
- **Inhalt:** Todesangriff je Turm-Boss (`G.bossData.towerHits.kills`, nur als Einzelzug, Sperren `bossKit._lethalOk`, einmal je Angriff `lethalUsed`,
  Zeichen `bossKit.renderTop/_renderDeath`, Farben `G.artStyle.warn.death`, Klang `deathKnell`); Mindestanteil `towerHits.floor` über
  `player.takeDamage(…, floor)` (nicht für Bodenflächen, Geschosse, Skip-Liste, Wiederholungen); Ergebnisfenster nennt den Angriff (`deathCause`,
  `G.bossData.moveNames`); Fußvolk `G.towerData.fodder` → `planFloor` → `waves._spawnFodder` (keine Belohnung, kein Kill-Effekt, kein Lebensraub);
  Rast-Knopf `#tower-rest-next` (`syncRestButton`), M in der Rast → Rast-Fenster; Effektname/goldener Kasten goldener Turm-Unikate.
- **Prüfung:** Hotfix 986/986 (alle Seiten), nach Nacharbeit 280/280; Bot-Messung `Ausgaben/messung/bot-0.6/out-061` (runt8.ps1, tb15.js); Bericht
  `Ausgaben/nachtbericht-2026-12-24.md`; Spieltest-Anleitung `Ausgaben/spieltest-0.6.1-anleitung.md`.
- **Offen:** Bilder der Todeszeichen im Kampf (`Ausgaben/0.7-werkzeug/szene-061.ps1`), art-director dazu; Entscheidung Fußvolk-Stärke (Bericht „Wartet auf dich“).
- **Nächster Schritt:** F3 Krieger (Nachtauftrag §2). Testhilfen, die eine Ebene leeren, müssen auch `waves.fodderQ`/`fodderPushes` leeren.


## 0.7 F2b Nachbesserung eingebaut – 23.12.2026 spätnachts (Commit auf patch/0.7)
- **F2 abgenommen** (Nutzer 23.12.2026). Nachbesserung: Schadenszahlen zusammengefasst (`damageNumbers.spawnHit`, 0,35 s, Krit getrennt), höchstens 14
  gleichzeitig (+6 Krit), nahe der Figur 150 px auf 22 % (Werte `config.combat.damageNumber*`); MIMO-Beute mit vorgebackenem türkisem Leuchten
  (`dropLook.mimoGlow`, `itemVisuals.prewarm`), hellem Namen; Säulen Episch/Legendär mit dunklen Seitennähten; Namen stapeln (`pickups._nameY`);
  Einschläge `drawKit.impact` (`flame` für Magier-Feuer inkl. Feuerflächen-Ticks/Feuer-Talente, `spark` für Zaubergeschoss).
- **Beschlüsse:** „Gold nur Legendär“ gilt für Gegenstände, nicht für Zauber (Magier-Feuer bleibt gold-weiß). Regler „Deckkraft eigener Effekte“ wird nicht gebaut.
- **Prüfung:** Tests 513/514 (nur `worlds` 12,43 ms, bekannt), polish/patchnotes nach letzter Wertänderung 48/48; Leistung vorher/nachher gleich (Median 1,2–1,3 ms);
  code-pruefer ohne Muss; art-director: Zahlenbrei in der Mitte → Werte verschärft und neu gerendert. Bilder `Ausgaben/0.7-effekte/f2b/`.
  Kann (offen): Zahl eines im Pool wiederverwendeten Gegners könnte binnen 0,35 s mit der alten verschmelzen (nur Optik); MIMO-Namen evtl. vorbacken.
- **Nächster Schritt:** Desktop-Hotfix **0.6.1** (Auftrag des Nutzers folgt; Ablauf CLAUDE.md „Desktop-Hotfix“, Probe-Branch `patch/0.6.1` existiert).
  Schon bekannt: in 0.6 liegen eigene Zauber über den Gegnerwarnungen – Warnzeichen des Todesangriffs und rote Boss-Zonen müssen dort über Zaubern,
  Schadenszahlen und Partikeln sichtbar sein. **F3 Krieger erst**, wenn 0.6.1 gebaut ist und auf den Test des Nutzers wartet.

Zu Beginn jeder Sitzung nur diese Datei lesen. Ausführliches: `docs/technik.md` (technische Konventionen je System),
`docs/roadmap.md` (Fahrplan), `docs/patch-0.5.1-plan.md` (Plan 0.5.1, erledigt), `docs/ideen-0.5.md`, `docs/klassen/` (Entwürfe 6–8),
`docs/art-direction.md`.

## 0.7 F2 Magier-Effekte und Drops eingebaut – 23.12.2026 spätnachts (Commit auf patch/0.7)
- Nutzer: F1 abgenommen. F2 mit Magier-Kleinigkeiten (Aufleuchten, Arm-Flecken, Kugelkontur, Hut-/Helmrand, Eisglitzern), Feuer gold-weiß,
  Warnungen über eigenen Effekten, Beute neu. **Neuer Beschluss:** MIMO-Gegenstände türkis-weiß (F2 nur Bodenbeute, Rest in M2) – art-direction 11.4,
  Plan Entscheidung 3. Regler „Deckkraft eigener Effekte“ NICHT bauen (Nutzer entscheidet nach den Bildern). Einzelheiten Plan „F2 eingebaut“, technik.md 9.
- Bilder `Ausgaben/0.7-effekte/f2/` (Werkzeug `Ausgaben/0.7-werkzeug/szene-f2.ps1 -Modus zauber|kampf|drops [-Game vorher-ordner]`).
- Team: art-director „vorlegen ja“ (M1 Vorschau-Ring heller → umgesetzt; M2 Namen dicht liegender Beute überlappen – schon vorher, offen);
  code-pruefer Muss (Druckwelle hing an der Spielerklasse, traf Gegner-Explosionen) → behoben über `spawnEffect(…, own)`, Kann 2/3/5/6/7 umgesetzt;
  offen Kann 8 (Säulen vorbacken beim Start), 9 (`renderEffects` nur noch für Testseiten). redakteur: 5 Einträge „Verbesserungen“.
- Leistung im Wechsel: leistung.ps1 Median 1,60 ms vorher und nachher; worlds vorher 13,23/13,58/12,88, nachher 13,32/13,63/bestanden.
  worlds „ohne Effekte“ schon 11,5–12,6 ms → Grundzeichnung der Messszene ist die Ursache-Spur (vor dem 0.7-Release klären).
- Offene Kann-Punkte art-director: Schadenszahlen im Pulk, Feuerball-Ringe dünner/mehr Flammenform, Säulen Episch/Legendär auf Eis blass,
  Zaubergeschoss-Einschlag ähnelt MIMO-Doppelring; Frage an den Nutzer: gilt „Gold nur Legendär“ auch für Effekte (Magier-Feuer ist gold)?
- **Nächster Schritt:** OK des Nutzers zu F2 abwarten, dann F3 Krieger (Vorlage `Ausgaben/waffen-idee/seltenheiten/` für das Schwert).

## 0.7 F1 Magier Runde 2 eingebaut – 23.12.2026 spätnachts (Commit auf patch/0.7)
- Nutzer: Empfehlungen des art-directors umsetzen (Flügel, ein dünner Ring, Helm-Goldring weg), MIMO türkis/weiß statt Gold, Bewegungsregeln
  aus figuren-optik-0.7.md für alle Klassen, Magier-Angriff. Einzelheiten Plan „F1 Runde 2“, technik.md 7.
- Tests: 14 Seiten 478/479 – nur worlds-Leistung (Grenze 12 ms) knapp gerissen, im Wechsel vorher 13,08/12,95/13,45 gegen nachher
  13,27/bestanden/12,55 ms → Rechnerlast, nicht F1. polish neu 34/34 (Test „Runde 2“: Gold nur Legendär, Kugel hell, Funken türkis, Stab ≤ 2,3 r); tester siehe Bericht. Patchnotes
  (redakteur) ergänzt. code-pruefer: kein Muss, Angriffszeitpunkt bestätigt. art-director: vorlegen; Sollte offen beim Nutzer: Kapuze
  Episch / Helm Legendär in der Draufsicht dunkel (hellerer Rand?).
- Fahrplan: 0.8 = Waffen-Update (Hämmer), Paladin + Dungeon → 0.9, Klingentänzerin + Demo → 0.10 (Vorschlag, wartet auf Nutzer).
- ✔ Abgenommen (Nutzer 23.12.2026).

## 0.7 F1 Magier eingebaut – 23.12.2026 spätnachts (Commit auf patch/0.7)
- Nutzer: Entwurf 2 abgenommen, Einbau mit Wünschen (Legendär-Goldsaum ganz, MIMO-Rand um die ganze Titelfigur, keine Striche neben den
  Händen, Umhang weniger dreieckig). Messweise entschieden: vorher/nachher im Wechsel, Unterschied zählt, Grenze 12 ms bleibt.
- Neu `js/entities/mageLook.js` (Draufsicht + Titelfigur, vorgebacken in 3 LRU-Speichern), Farben `G.artStyle.mage`; `equipmentLook.draw`
  → `drawMage`, `classVisuals.drawMage` → mageLook, Spieler-Magier immer `{ bare: true }`, Inventar `preview: true`; alte Magier-Zeichnung
  und tote Zweige entfernt; MIMO beim Magier Türkis (`mimoTint`). Einzelheiten `docs/technik.md` Abschnitt 7, Plan F1.
- Tests: 14 Seiten 478/478 (polish mit neuer Prüfung „Magier 0.7 F1“, zwei alte Prüfungen ans neue Verhalten angepasst). Patchnotes
  (Neu, 2 Punkte) wortgleich. code-pruefer: Muss (Deckkraft) + Sollte (Allokationen, Vorschau-Speicher) behoben. art-director: vorlegen.
- Leistung: echtes Spiel Median +0,07 ms, worlds +0,14 ms – innerhalb der Streuung (Werte im Plan).
- **Offen beim Nutzer:** MIMO-Flügel, gestrichelter MIMO-Bodenring, Goldring Legendär-Helm beim Magier (art-director: abschwächen /
  abschwächen / entfernen), MIMO-Hutband/Stabfassung gold oder türkis. Danach F2 bzw. die nächste Klasse laut Plan.

## 0.7 F1 Magier Runde 2 – 23.12.2026 nachts (Commit auf patch/0.7)
- Nutzer: Plan und E0 angenommen; Magier „auf dem richtigen Weg“, zweite Entwurfsrunde, **noch nicht einbauen**. Entscheidung 9 (Pilz-Händler
  Glimmhut) und 11 (Abzeichen mit den Menüs, Glimmhut = Maskottchen für Tipps/Patchnotes/leere Menüs, nie im Kampf) im Plan.
- Runde 2 in `entwurf/0.7-magier/magier2.js` (Runde 1 bleibt in `magier.js`): weicher Kegel mit Knick, Fächer-Umhang mit 6 ungleichen Zacken
  (≤ 2,03 r), schmalere Krempe/Ringe, MIMO mit Runen, Kristallkontur, kräftigerem Rand (weißlicher Kern); Titelfigur mit Kragen, Falten,
  Zackensaum, Unter-/Obergewand, Fassung, Krempenschatten, Verläufen. Bilder: 5 Blätter + `magier-runden.png` (Vorlage · E1 · E2, nur
  Ausgaben/) + `magier-szene-80.png` (`Ausgaben/0.7-werkzeug/szene-80.ps1`). art-director: Muss (Szene, MIMO auf Eis) umgesetzt.
- **Leistung worlds:** schwankt um die Grenze 12 ms, v0.6 aus dem Hotfix-Ordner genauso (gleiche Spieldateien) → Rechner, nicht 0.7.
  Werte im Plan (E0). Vor dem F1-Einbau entscheidet der Nutzer, wie gemessen wird.
- **Nächster Schritt:** Nutzer nimmt Runde 2 ab oder nennt Änderungen; Entscheidung zur Leistungsgrenze; dann F1-Einbau.

## 0.7 Plan-Korrektur, E0, F1-Entwurf – 23.12.2026 spätabends (Commit auf patch/0.7)
- Nutzer: Etappe 0 angenommen, `patch/0.6.1` bleibt, Titel „Neuer Look“ bleibt. Steckbriefe → `docs/welt-bosse-ideen.md` (gehen vor);
  Plan-Welten als WO1/WO2 (nur Optik Vulkan, MIMO) + WB0–WB7 (Aeryx, Waldgeist, Frostriese, Drache am Boden, Knochenkönig, Kristallwächter,
  MIMO-Wächter nur Portal-Regel); boss-designer-Abgleich eingearbeitet (Leben bleibt zunächst, Neufärbung, Plattenzahl vor dem Bau …).
  Entscheidungen 1–7 und 12 in `docs/art-direction.md`; offen 8–11, 13 (Nutzer will in der Etappe gefragt werden).
- **E0:** Skill `.claude/skills/mimo-design/SKILL.md` (lokal); `Ausgaben/0.7-werkzeug/` (`leistung.ps1` → `leistung.txt`, `magier-entwurf.js`,
  `LIESMICH.md`); `shot.ps1` Befehl `open`. Vorher-Wert: Median 1,6 ms / 95 % 2,4 ms (Core Ultra 5 225F, MIMO-Welt, 80 Gegner + 36 Warnkreise).
- **F1 nur Entwurf:** `entwurf/0.7-magier/` (`magier.js`, `blatt.js`), Bilder `Ausgaben/0.7-figuren/magier-entwurf/magier-*.png` (5 Blätter).
  art-director: gut, nah an der Vorlage; Muss umgesetzt (ohne = Petrol statt Gold, Legendär goldene Zacken, Umhang-Innenkante gegen Waldboden;
  Größe nachgerechnet: Stabspitze 2,29 × r). code-pruefer: kein Muss, Sollte umgesetzt; Hinweise für den Einbau: Leuchtrand vorbacken,
  Cache wie `equipmentLook.cached`, Zustand nur in update, Zeichnung in classVisuals/equipmentLook (kein `G.mageDraft` übernehmen).
- Tests: patchnotes, release, save, slots, title grün; **worlds 41/42** – Leistungsprüfung Aeryx + 79 Gegner 13,2/13,9 ms (> 12), auch allein
  wiederholt. Spielcode seit 0.6 unverändert (DryRun: nur docs) → vermutlich Rechnerlast; beim nächsten Mal ohne andere Sitzungen wiederholen.
- `docs/patch-0.6-plan.md` (Befund Berater) und `docs/welten-optik-0.7.md` (Vorlagen Weltobjekte) wurden von einer anderen Sitzung ergänzt, mit hochgeladen.
- **Nächster Schritt:** Nutzer nimmt den Magier-Entwurf ab (oder nennt Änderungen); erst dann F1 ins Spiel einbauen (+ Leistung „nachher“).

## 0.7 Etappe 0 – 23.12.2026 abends (Commit „0.7 Etappe 0: …“ auf patch/0.7)
- 0.7 angelegt: `## 0.7 (in Arbeit) – Neuer Look` (CHANGELOG + patchnotes, Titel vorläufig), `$devBranch = 'patch/0.7'`, `$devBase = 'patch/0.6'`.
  `patch/0.7` online von `patch/0.6` (02b38a2) abgezweigt, main unverändert (1a6318f), kein Tag, kein Release.
- **Desktop-Hotfix-Weg** in `publish.ps1` (Doku: CLAUDE.md „Ablauf Desktop-Hotfix“, technik.md 10 „Desktop-Hotfix“): `-FetchMain` lädt
  Desktop-Tags und Patch-Branches; `-DesktopRelease`/`-Promote` mit `-Source <Hotfix-Ordner>` bauen nur von dort; neue Branches je Linie
  (Hotfix ← neuestes freigegebenes vX.Y[.Z]); `Get-HotfixProblems` (keine höhere Version, Format = Basis, Abstammung, Promote: Ordner = Tag);
  kein Release unter einem höheren freigegebenen (nach 0.7-Freigabe keine 0.6.Z mehr). Formatregel R1–R3 (speicher-waechter).
- **Probe-Branch `patch/0.6.1`** online (e4c76ef, von v0.6, nur „## 0.6.1 (in Arbeit) – Fehlerbehebungen“ in CHANGELOG/patchnotes, kein Fix).
  Hotfix-Ordner der Probe: `C:\Users\malte\AppData\Local\Temp\claude\s\675701292556\scratchpad\hotfix-0.6` (Scratchpad, kann verschwinden →
  neu holen mit `publish.ps1 -FetchMain <Ordner> -Branch patch/0.6.1`). Dort Tests 260/260, `-DesktopRelease -Tag v0.6.1 -Source … -DryRun`
  (nur „in Arbeit“-Punkte offen), Probebau `-DryRun -LocalBuild` vollständig ok (MIMO.exe = electron.exe, Format 22/1, 165 Spieldateien);
  signierte Probedateien gelöscht. Ablehnungen geprüft: Hotfix aus Projekt/ohne -Source, Format 23, `## 0.7` in der Quelle, Arbeitsbranch-Commits,
  -Source beim Arbeitsbranch, Browser-Branch als Desktop-Release, Laufwerks-Wurzel, Ordner im Projekt.
- code-pruefer: kein Muss; alle 4 Sollte umgesetzt. Offen (Kann): Junctions/Symlinks werden in `Resolve-OutsideFolder` nicht aufgelöst.
- Plan `docs/patch-0.7-plan.md` (E0, F1–F8, G1–G2, W0–W7, M1–M4, U1, A; 13 offene Entscheidungen), Roadmap: 0.7 ohne Steam,
  „Später, noch offen“ (Prestige P3/V2/P6), eigener Abschnitt „Steam – frühestens 2027“.
- **Nächster Schritt:** Nutzer entscheidet die offenen Punkte im Plan (vor allem 1–6 vor F1), dann E0 (Skill mimo-design, Mess-/Bildvorlage),
  dann F1 Magier (erst Entwurf als Bild). Ob `patch/0.6.1` als Probe-Branch bleiben soll, fragt der Bericht.

## 0.6 veröffentlicht – 23.12.2026
- Nutzer-Test der Vorabversion bestanden, `-Promote` ausgeführt: v0.6 ist das neueste Release (kein Vorab, kein Entwurf). Der Download-Knopf auf mimofantasy.de/download.html (`releases/latest/download/MIMO-windows.zip`) leitet auf `v0.6/MIMO-windows.zip` weiter, SHA-256 46269ee5…f7567 stimmt.
- main unverändert (1a6318f), Browser bleibt 0.5.1 (`web-v0.5.1`). Roadmap-Status aktualisiert.
- **Nächster Schritt (erst auf Anweisung):** 0.7 beginnen: zuerst `## 0.7 (in Arbeit)` in CHANGELOG.md und patchnotes.js, dann `$devBranch = 'patch/0.7'` in publish.ps1. Offene Punkte nach 0.6: Texte ohne G.t (craftingMenu.js:135, prestigeMenu.js:72, crafting.js:109/148), Endspiel/Prestige Teil 2, Balance nach weiteren Spieltests.

## 0.6 Vorabversion – 23.12.2026 (Commit 0412d93)
- Vorabversion v0.6: https://github.com/maltebudach99-prog/mimo/releases/tag/v0.6 (4 Anhänge, prerelease). main unverändert (1a6318f), Browser unverändert.
- **Nächster Schritt:** Nutzer lädt ZIP, entpackt (Smart App Control an), spielt kurz. Erst nach seinem OK: `publish.ps1 -DesktopRelease -Tag v0.6 -Promote`, danach Roadmap-Status 0.6 aktualisieren und `## 0.7 (in Arbeit)` + `$devBranch` anlegen.

## 0.6 Release-Vorbereitung – 23.12.2026 (Commit „0.6: Release-Vorbereitung – Patchnotes berichtigt“)
- Spieltest des Nutzers bestanden. Bosse und Balancing bleiben für 0.6 unverändert, weiter Funktionsstopp.
- Alle 26 Testseiten + updater.node.js: 986/986 grün (tester). Alte Stände 0.0–0.5.1 → Format 22 verlustfrei (speicher-waechter, release/save/slots).
- Patchnotes (redakteur + Hauptagent): Bereichsnamen an das Spiel angepasst (Frosthalle, Sporenkeller, Sonnenempore), veralteter Eintrag
  „für die kommenden Bosse vorbereitet“ und nicht sichtbare Namen „Wasserkuppel“/„Lichttempel“ ersetzt, Frosthalle „Eisberge“. Wortgleich, patchnotes 11/11.
- code-pruefer: nichts blockierend; offen (nach Release): fest verdrahtete Texte craftingMenu.js:135, prestigeMenu.js:72, crafting.js:109/148 → G.t.
- ~~Herkunft der Klassenporträts~~ erledigt (Nutzer 23.12.2026): Alle Porträts in `assets/portraets/` sind per Code gezeichnet, Quelle `Ausgaben/klassen-portraets-neu.html` (Geistfüchsin: `entwurf/portraet-geistfuechsin.js`). Keine KI-Bilder.
- Release 0.6 vorbereitet: G.VERSION 0.6, desktop/package.json 0.6.0, CHANGELOG/patchnotes Datum 23.12.2026, Kurztexte für die Titelkarte. Alle Tests 986/986. Wartet auf „Ja“.
- **Nächster Schritt:** auf „Patch hochladen“ warten → Ablauf Desktop-Release (CLAUDE.md): Version 0.6/0.6.0 + Datum, Tests, Zusammenfassung, „Ja“.

## 0.6 Funktionsstopp-Fixes – 23.12.2026 (Commit „0.6: Hänger fester Gegner behoben, Sofort-Tod-Anzeige, Crafting-Speicherwarnung“)
- **Funktionsstopp** (Nutzer 23.12.): nur noch Fehler beheben. Stufe III, Bosse, Trank und Kurve bleiben bis nach dem Spieltest unverändert.
- Feste Gegner (fixed/turret) ohne Schusslinie von erreichbarem Boden → sofort umsetzen (`Obstacles.hittableFrom`, `reach.hitGap` 48, `enemySystem._guard`, Zähler `relocUnhit`), auch bei > 3 Gegnern.
- Tests: obstacles „Alle Räume: Jeder Platz für feste Gegner … treffbar“ (40 Räume, 0 Taschen), enemies T3c erweitert.
- Ebene 64 nachgestellt (alle 6 Klassen), Bot tb14 (Sichtsuche für jedes Ziel): 0 Zeitüberschreitungen in 12 Läufen. Befund: `Ausgaben/messung/bot-0.6/t8-ergebnis.md`.
- Kein „Ebene geschafft“ nach Tod/Aufgabe (`waves.idle(lost)` → `idleLost`); Crafting-Menü warnt bei misslungenem Speichern (`crafting.unsaved`).
- **Nächster Schritt:** Spieltest des Nutzers abwarten. Nichts Neues bauen, kein Release ohne „Patch hochladen“.

## 0.6 Punkt 4 – 23.12.2026 (Commit „0.6: Gesamttest nach 2a–2c, ehrliche Liste neu“)
- Alle 26 Testseiten + updater.node.js grün: 985/985 (826 + 159).
- Ehrliche Liste neu: `docs/patch-0.6-plan.md` Abschnitt „Stand 0.6 – ehrliche Liste“.
- **Nächster Schritt:** Spieltest des Nutzers (Etappe F): Turm 1–100, Stufen II/III, Aufwerten, Prestige-Fenster; danach ggf. Stufe III Schaden und Sicherheitsnetz feste Gegner (Vorschläge). Kein Release ohne „Patch hochladen“.

## 0.6 Teil 2c – 23.12.2026 (Commit „0.6 Teil 2c: Prestige – Vorschau vorher → nachher (P4), halbe Trophäen bleiben (P1)“)
- P1: `G.prestigeData.trophyKeep` 0,5 → performPrestige setzt trophies = prestige.keptTrophies(n) (abgerundet). Nur für künftige Prestiges, keine Formatänderung.
- P4: `prestige.preview(ctx)` (Stufe, Punkte, Trophäen, Glüglü, neue Titel) + `progression.damageMultAt/hpMultAt`, `inventory.prestigeLoss`, `crafting.prestigeLoss`; main.js gibt PrestigeMenu `previewSource`.
  Tabelle „Vorher → nachher“ im Prestige-Fenster, Abfrage beginnt mit prestige.confirmLoss. Bilder `Ausgaben/turm-t8/prestige-*.png`.
- Roadmap: P3 und V2/P6 als „Endspiel/Prestige Teil 2“ unter 0.7 (frühestens, nach dem Spieltest).
- Tests: crafting (Einheit + Menü + Abfrage), tower (Prestige-Spieltest 11 → 5 Trophäen), release, talents grün.

## 0.6 Teil 2b – 23.12.2026 (Commit „0.6 Teil 2b: Endspiel V1 – Turm-Ausrüstung mit Glüglü und Turmsiegeln aufwerten“)
- Bestehendes Crafting (kein zweites System): `crafting.upgradeCost` gibt für item.tower { glueglue, seals, materials: {} } nach `G.craftingData.upgrade.tower` (10.000·1,4^(n−1) Glüglü, 50·1,4^(n−1) Siegel → je Teil ≈ 698.000 / 3.490).
  Siegel über `crafting.seals { have, pay }` (main.js) → `tower.spendSeals`. Menü: Siegelzeile + Hinweis crafting.towerNote. Keine Formatänderung (speicher-waechter ok), Prestige: epische Turm-Teile gehen wie bisher, legendäre bleiben mit Stufe.
- Tests: crafting (Einheit + Menü), tower (Kauf bei Quillon → Aufwerten → Laden). Bild `Ausgaben/turm-t8/aufwerten-turmteil.png`. balance-analyst: Siegel-Grundwert 50 behalten.
- Vorschlag (alt, nicht geändert): craftingMenu onChanged verwirft das Ergebnis von saveManager.save – keine Warnung bei vollem Speicher.

## 0.6 Teil 2a – 23.12.2026 (Commit „0.6 Teil 2a: Turm-Schwierigkeitsstufen II und III“)
- Freischaltung: tower.clearFloor(100) setzt unlockedTiers = run.tier + 1 (≤ 3) und newTier (Laufzeit) → Toast tower.tierUnlocked in main.js. Keine Formatänderung (tier/unlockedTiers/best je Stufe gab es schon, speicher-waechter ok).
  Prestige behält die Stufe. „Zurücksetzen“ setzt sie wie unlocked/firstClears/Siegel zurück (Platzteil).
- Auswahl: Turm-Menü oben links Reiter I/II/III (`_tierTabs`, data-tabs → LB/RB, gesperrt mit Schloss + Hinweis, im Lauf fest). tierSel → startTowerRun(start, tier), tower.tier = zuletzt gewählte.
  Bestebene, Bereiche, Start-Ebene und Boss-Siegel je Stufe. Ergebnis „Beste Ebene als X in Stufe II“. Daten: difficulties mit get name()/short, ohne selectable.
- Erstsieg einmal je Bereich über alle Stufen (firstClears, war schon so, jetzt getestet). Tests: tower 82/82 (Einheit + Spiel), save/release/slots/i18n/patchnotes grün. Bilder `Ausgaben/turm-t8/stufen-*.png`.
- Messung: `Ausgaben/messung/bot-0.6/t2a-ergebnis.md` (tb13, runt6.ps1, out-t2a). II: 6/12 ganz, Rest 46–98. III: 0–98. Keine Werte geändert (balance-analyst: erst Spieltest, dann ggf. III Schaden 10,9 → ≈ 8).
- Wackler: tower „Zerfall (Spiel) Ebene 99: 2 gebrochen nach 22 s“ einmal unter Last (5 Bot-Browser parallel), ohne Last grün.

## 0.6 Punkt 1 – 23.12.2026 (Commit „0.6: T7-Messung mit Bot tb12 wiederholt, Ergebnis berichtigt“)
- Bot tb12 (`Ausgaben/messung/bot-0.6/mk-tb12.js` → tb12.js aus tb11; `runt5.ps1 -Copy -Jobs klasse:profil:vorräte:läufe:seed`, Daten `out-t7b/`). Ebene 100 steht dort als „tot“ = in Wahrheit geschafft (Ergebnisfenster).
- Ergebnis (`t7-ergebnis.md`, Plan Abschnitt T7): Pyrkarun keine Wand (56/57, aber knapp), Merduun bremst Magier/Geistfüchsin, Isvaldra 45/45 (kein Hängen in Phase 3 – alter Bot), C endet meist auf normalen Ebenen. Kurve, Trank, Bosse unverändert (balance-analyst geprüft).
- Offen als Vorschlag: Sicherheitsnetz für feste Gegner hinter Deckung greift erst bei ≤ 3 Gegnern (`reach.endgameAt`), 7/36 Bot-Läufe von Magier/Nekromant hängen auf 54/64/84–87.

## 0.6 Punkt 3 – 23.12.2026 (Commit „0.6: Turm-Ergebnis nach Start auf späterer Ebene, „Auf Messers Schneide“ im echten Kampf“)
- Ergebnis: towerEnd gibt start mit, _renderResult zeigt „Bis Ebene {floor+1} gekommen“ + „In diesem Lauf geschafft: n Ebenen (Start auf Ebene s)“ (tower.resultFell/resultCleared). Bild `Ausgaben/turm-t8/ergebnis-start31.png`.
- towerEdge: Fenster towerEdgeT (1 s) am Anfang von update() bei < 5 % Leben, Prüfung in onKilled (Lebensraub des letzten Treffers zählt nicht mehr dagegen), Reset in towerEnd. Echter Kampftest gegen Pyrkarun in tower.test.html (80/80).
- Bekannt: Hinter dem Ergebnisfenster steht nach Sofort-Tod kurz der Banner „Ebene geschafft“ (Kosmetik, nicht geändert).

## 0.6 Gesamttest – 23.12.2026 (Commit „0.6: Updater-Test rechnet relativ zum Speicherformat, ehrliche Liste“)
- Alle 26 Testseiten grün (974), updater.node.js 159/159 nach Korrektur (Formatzahlen relativ zu SF statt fest 21/22).
- Ehrliche Liste (nicht gebaut: Stufen II/III, Endspiel V1, Prestige-Plan V2/P1/P3/P4/P6; nicht geprüft; Wackler): `docs/patch-0.6-plan.md` letzter Abschnitt.
- **Nächster Schritt:** Entscheidung des Nutzers, was davon noch in 0.6 kommt; Spieltest (Etappe F).

## 0.6 Etappe T7 – 23.12.2026 (Commit „0.6 Etappe T7: Turm-Messung aller Klassen, Herausforderungen und Turm-Rangliste“)
- Messung: Bot tb2 (`Ausgaben/messung/bot-0.6/tb2.js`, `runt2.ps1 -Copy -Jobs klasse:profil:vorräte:läufe:seed`), Ergebnis `t7-ergebnis.md` und `docs/patch-0.6-plan.md` letzter Abschnitt.
  Kurve bleibt, Siegel bleiben. Bosse unverändert, Vorschläge: Pyrkarun mit Profil C als Mensch testen; Isvaldra P3 (Fernkämpfer bleiben bei ≈ 23 % stecken, Eiswuchs blockt vermutlich Schüsse) prüfen.
- Gebaut: Herausforderungen c_tower10/50/100, c_towerBoss25, c_towerClasses (stats.extraMetrics in main.js), geheimer Erfolg s_towerEdge (Boss-Tod mit < 5 % Leben, im onKilled vor der Ebenen-Heilung),
  Titel towerHunter/towerAllround/edgeWalker; Turm-Rangliste im Tagebuch (`_renderTowerBoard`), run.start/best.start (optional, `_readStart`, keine Migration).
- Prüfer: balance-analyst (Kurve ×250 behalten, Vorräte nach Spieltest prüfen), speicher-waechter (keine Migration), code-pruefer (towerEdge-Reihenfolge – behoben).
- Tests: tower (Start-Ebene im Bestwert, Herausforderung + Rangliste im Spiel), quests (towerEdge), game, title, i18n, save, release, slots grün. Bilder `Ausgaben/turm-t7/`.
- Nicht im Spiel geprüft: towerEdge-Auslösung (nur Code + Quest-Test).
- **Nächster Schritt:** alle 26 Testseiten + ehrliche Liste (Plan vs. gebaut).

## 0.6 Etappe T6 Teil 2 – 23.12.2026 (Commit „0.6 Etappe T6 Teil 2: Heiltrank, Kampf-Buffs, Materialien, Abzeichen und Namensrahmen“)
- Daten `G.towerData.shop`: potion (25, 15 % maxHp, 20 s, Vorrat 3, 3 je Lauf), buffs wrath/stoneskin/haste/focus (90/90/60/120, je 1 Vorrat, je Lauf 1), materials (150 + 25·(b−1), je Bereich mit Erstsieg einmal am Tag),
  badges seal/spire (500), frames violet/pale (800). Namen als Getter (G.t fest). Kommt zu den 25.000 Siegeln Ausrüstung dazu.
- Logik: `TowerSystem` shopOffers (Arten potion/buff/material/badge/frame), usePotion/useBuffs (run.consumables), wearCosmetic, dayKey; Laden begrenzt stock_* auf das Kauf-Maximum.
  **Format 22** (Migration 21→22: cosmetics.badge/frame). Neu `js/systems/towerConsumables.js` (Abklingzeit, laufende Buffs, Anfrage → update), Buffs über `abilities.externalBuffs` → player.buffs.
- Tasten: Aktionen `towerPotion` (X / Controller X) und `towerBuff` (V / linker Stick), Kontext game, belegbar; nur in einer Turm-Ebene und nicht pausiert. HUD `G.renderTowerSupplies` rechts neben der Fähigkeitsleiste.
  Name über der Figur: Turm-Abzeichen + Rahmenfarbe (`renderPlayerName(…, frame)`, gecacht in main.js towerLook/playerLabel).
- Händler-UI: Reiter Ausrüstung/Vorräte/Kosmetik (`data-tabs`, LB/RB), Kauf über dieselbe Vorschau, gekaufte Kosmetik = Kachel „Anlegen“/„Angelegt“ (actions.wear speichert).
- Bekannt/bewusst: Buffs ruhen in der Rast; Laden aus der Rast verliert einen laufenden Buff (gilt als benutzt, Restzeit nicht gespeichert – kleiner Verlust, keine Formatänderung).
- Prüfer: balance-analyst (≈ 14 % des Lauf-Ertrags für volle Vorräte → hilfreich, nicht Pflicht; keine Änderung, ggf. Klarer Geist 120 → 100 nach Spieltests),
  speicher-waechter (kein Muss; stock-Obergrenze umgesetzt), code-pruefer (LB/RB-Reiter + Buff im Todesbild umgesetzt), art-director (Einblendung kurz, Tasten unter den Plätzen, größere Zahlen, Rahmen-Rechteck weg, Titel unter dem Rahmen).
- Tests: tower (+2, 79), controls (KeyX/KeyV jetzt belegt), slots („Höheres Format“ relativ zu CURRENT_VERSION), save, release, i18n, polish, abilities, crafting, patchnotes grün. Bilder `Ausgaben/turm-t6b/`.
- **Nächster Schritt:** T7 (6 Klassen messen, Kurve 1–100, Siegel je Lauf, Quests/Erfolge/Rangliste laut Plan; Bosse nur messen), dann alle 26 Seiten + ehrliche Liste.

## 0.6 Etappe T6 Teil 1b – 23.12.2026 (Commit „0.6 Etappe T6 Teil 1b: Händler-Vorschau, Quillon, Prestige-Regel“)
- Nutzer: T5 Teil 2, Turm-Menü, Händler Teil 1 angenommen. Prestige: gekaufte EPISCHE Turm-Teile wieder kaufbar, Legendäres/Titel einmalig → `TowerSystem.onPrestige` (aus shopOffers, nicht per Muster), Aufruf in performPrestige.
- Kacheln zeigen den echten Platz (`_offerType` aus typeNames). Kauf läuft über die Vorschau (`_previewHtml`): Item-Stufe, Hauptwert-Spanne, Zahl + Spannen der Zusatzwerte
  (`itemGen.towerGearPreview`, gleiche Faktoren wie generate), Vergleich „jetzt …“ und angelegtes Teil; „Kaufen für ◈ …“ fokussiert, Esc/B = Abbrechen. Darunter `inert` (focusNav überspringt [inert]).
  Rückfrage-Dialog und `shop.confirmFrom` entfallen.
- Quillon als gezeichnete Figur `js/ui/quillonPortrait.js` (Bauanleitung art-director, einmal gebacken). Bilder `Ausgaben/turm-t6/` (t6-1 … t6-5).
- Tests: tower (Prestige-Weg mit Neuladen, Vorschau, inert), controls, polish, crafting, talents, slots, game, items, save, release, i18n, patchnotes grün.
- **Nächster Schritt:** T6 Teil 2 (Trank, Buffs, Abzeichen, Rahmen, Materialien), dann T7, dann Gesamttest + ehrliche Liste.

## 0.6 Etappe T6 Teil 1 – 23.12.2026 Nachmittag (Commit „0.6 Etappe T6 Teil 1: Quillons Kammer (Turm-Händler)“)
- Daten `G.towerData.shop`: je Bereich mit Erstsieg einmal Waffe der Klasse + Rüstungsteil, Episch 150 + 20·(b−1), Legendär 560 + 100·(b−1) (Staffel nach balance-analyst, Summe 25.000);
  Titel towershop_guest/keeper/legend 300/500/800 (quests.js titles, de.js title.towershop.*). Ab 500 Siegeln Rückfrage.
- Logik `TowerSystem.shopOffers/shopOffer/shopError/buy` (Ware zuerst über grant, dann Abzug; `purchases.counts`, `cosmetics.titles`, keine neuen Felder, keine Migration – speicher-waechter).
  main.js `actions.shopBuy` (generateTowerGear, inventory.add mit protected, sofort speichern, Warnung bei Speicherfehler), `syncTowerTitles` übernimmt Kauf-Titel.
- UI: Ansicht `shop` in towerMenu.js (`_renderShop`, `_frameHtml`), Knopf oben rechts in der Übersicht und in der Rast; Zurück behält die Bereichsauswahl. Bilder `Ausgaben/turm-t6/`.
- Tests tower (+2), i18n, quests, game, items, save, release, slots, controls, polish, patchnotes, title, shop grün.
- Hinweise: Prestige entfernt gekaufte EPISCHE Teile wie epische Beute (Kauf bleibt verbraucht) – ggf. entscheiden. code-pruefer: Händler bei Teil 2 evtl. in js/systems/towerShop.js auslagern.
- **Nächster Schritt:** T6 Teil 2 – Heiltrank + Kampf-Buffs (controls.js-Aktionen, HUD-Ring, nur im Turm, run.consumables), Abzeichen/Namensrahmen, Materialien mit Tagesgrenze (purchases.day).

## 0.6 Etappe T5 Turm-Menü – 23.12.2026 Nachmittag (Commit „0.6 Etappe T5: Neues Turm-Menü mit wählbarer Start-Ebene“)
- Übersicht in `js/ui/towerMenu.js` nach dem abgenommenen Entwurf (`entwurf/0.6-turm-menue/entwurf-turm-menue.js`): Fenster 1920 × 1080 in Entwurfs-Pixeln, per `--k` skaliert (`_fit`, nur Öffnen/Größenänderung).
  Formen als SVG (`_shape` cut/point, Klassen .f/.g/.s, Farben nur in css/style.css „Turm-Übersicht im neuen Menü-Stil“), Bossbilder einmal je Boss gebacken (`_bossImg`). Rast/Ergebnis/gesperrter Turm: alte Ansichten.
- Zusätze zum Entwurf: Beute-Spalten im Bossfeld (`_tmLoot`: Chancen aus `lootTable('boss')`, Siegel, Erstsieg-Unikat/Titel/Siegel; bei gesperrtem Bereich Unikat verdeckt), grüner Startknopf.
- Start-Ebene: `TowerSystem.maxStart/canStartAt` (Bereichsanfang, Boss davor mit dieser Klasse + Stufe besiegt, aus `best`, kein Speicherfeld), `startRun({start})` → `run.floor = start − 1`; `main.startTowerRun(start)`.
- 19 unbenutzte tower.*-Texte und die alten Übersichts-CSS-Regeln entfernt. Tests: tower (+2), i18n, controls, polish, patchnotes grün.
- Vergleichsbilder `Ausgaben/turm-menue-vergleich/` (vergleich-1-offen, vergleich-2-gesperrt; Skript bilder.js).
- Prüfer: code-pruefer (Fokus bei Rast-Lauf behoben), art-director (Beute größer + dunkler Verlauf, MIMO-Zeile aufgehellt, Titel bei gesperrtem Bereich „???“), speicher-waechter (keine Migration). Offen (Vorschlag): Ergebnis nach Sofort-Tod ab 31 zeigt „Ebene 30“.
- Beobachtet: Ferrumgor-Test einmal rot („nicht auf der Schiene (1)“, Zufall 580996731), mit gleichem Zufall wiederholt grün → Zeit-Wackler, beobachten.
- **Nächster Schritt:** T6 Händler (Gesamtangebot ≈ 25.000 Siegel, Einzelpreise gesenkt, Kosmetik dazu; Bestleistungs-Siegel bleiben).

## 0.6 Etappe T5 Teil 2 – 23.12.2026 Mittag (Commit „0.6 Etappe T5 Teil 2: Bereichs-Ausrüstung und Unikate der Turm-Bosse“)
- Daten: `G.towerData.gear` (je Bereich Waffe je Klasse = Grundgegenstand, Rüstungsteil, Unikat; share 0,5 der epischen/legendären Boss-Teile, davon 50 % Waffe).
  Namen `item.tower.<Bereich>.<Klasse|armor>` (de.js), beim Laden neu gebildet (`G.itemMath.towerName`). Item-Feld `tower` (optional, nur wenn der Grundgegenstand zum Bereich gehört).
- Unikate in items.js `uniques` mit `rarity` (fehlt = mimo), `tower`, `exclusive` (nie Zufall/Crafting): 9 Legendär + Chaoskrone (MIMO). Erstsieg (main.js) gibt `gear.zones[id].unique`.
- Passiven: Varianten mit `effect` (Logik des Originals, eigene Werte); `inventory.totals().passiveDefs`, `player.passiveDef(id)` – gleicher Effekt zweimal: höhere Seltenheit gilt. Neuer Effekt `chaosRift` (combat._itemProcs, `player.chaosCooldown`).
- Werte nach balance-analyst: Uhrwerk 0,88, Steinhaut 13 s, Chaosriss 4 s. speicher-waechter: Format 21 bleibt (v21 nie veröffentlicht – vor dem Release bestätigen).
- Bilder `Ausgaben/turm-t5b/` (Tooltips Chaoskrone, Basaltschwinge, Bereichswaffe, Rüstungsteil). Offen (Vorschläge, nicht gebaut): Mindestschaden für Chaosriss, Hinweis im Tooltip, wenn ein Effekt von einem selteneren Teil überdeckt wird.
- **Nächster Schritt:** Turm-Menü nach `Ausgaben/turm-menue-entwurf/` (Entwurf verbindlich, + Start-Ebene, T5-Belohnungen, grüner Start), Vergleichsbild nach Ausgaben/.

## 0.6 Taschen-Korrektur – 23.12.2026 Mittag (Commit „0.6: Keine abgeschlossenen Bodentaschen mehr (Pyrkarun, Isvaldra)“)
- Ursache der Wackeltests: Deckungsblöcke ohne `reach` (Schlacke, Steinsäule, Felsbrocken) und Eiswände prüften keine Tasche; Boss-Gelände (`bossKit._apply` add/convert) auch nicht.
  Jetzt: `enemySystem.sealsPocket` für jeden Deckungsblock und jede Eiswand; `clearPocket` zerbricht nach Boss-Gelände nahe Deckungsblöcke (Zähler `pocketBreaks`), sonst nimmt der Boss das Gelände zurück (`bossKit.stats.pockets`, onCancel).
  Boss-Werte/Manöver unverändert. Test „Nie feststecken: Pyrkarun/Isvaldra“ (Becher aus 3 Steinsäulen, ohne Korrektur rot). Zerfall (crumble noWarn) prüft weiter nicht (nur Randstücke).
- Teststände Profil C: `erzeugen-profil-c.ps1` erlaubt jetzt -Ebene bis 99; Exporte ebene49/69/79/89/99 in Ausgaben/. **Platz 1 steht auf Rast nach Ebene 19.**
- **Nächster Schritt:** T5 Teil 2 (Bereichs-Ausrüstung je Klasse, Unikate, legendäre Unikate beim Erstsieg), dann Turm-Menü (Entwurf verbindlich), dann T6 Händler (25.000 Siegel).

## 0.6 Etappe T5 Teil 2a – 23.12.2026 früh (Commit „0.6 Etappe T5 Teil 2a: Titel für die Turm-Bosse“)
- Zehn Titel `tower_<Bereichs-ID>` (`quests.js`, Texte `title.tower.*`), abgeleitet aus `tower.firstClears` (`syncTowerTitles` in main.js, auch beim Laden). Kein neues Speicherfeld.
- **Fehler behoben (bossKit.js, Manöver `charge`, alle Bosse mit Ansturm):** Lief der Boss fast parallel an einem Block entlang, endete der Ansturm nicht (bis 30 s auf der Stelle).
  Jetzt zählen 0,25 s fast ohne Fortschritt als Prall (`st.stall`). Test in der Schleife Nyxara/Aurivar/Tickwerk/Ysgrul, ohne Korrektur rot.
- **Offen, Entscheidung des Nutzers (Nachtbericht „Wartet auf dich“):** Bereichs-Ausrüstung und Boss-Unikate (Klassenbindung der Waffen, Spezialeffekte), Turm-Menü, Siegelpreise für T6.

## 0.6 Etappe T5 Teil 1 – 23.12.2026 früh (Commit „0.6 Etappe T5 Teil 1: Turmsiegel und eigene Boss-Beute“)
- Werte in `G.towerData.loot` (Beutetabellen, Siegel-Quellen, Erstsieg), Logik in `tower.js` (`floorSeals`, `killSeals`, `firstClear`, `lootTable`). Speicherformat bleibt 21.
- Epische Teile vom Boden kommen nach dem Boss in den Beutel (`pickups.clear(true, true)`), auch auf Ebene 100. Bereichs-IDs (`glut` … `risse`) nie ohne Migration umbenennen (`firstClears`).
- Gerechnet: Voll-Lauf ≈ 3350 Siegel, erster voller Aufstieg ≈ 9350. **Vor T6 klären:** Gesamtangebot 25.000 (6f) passt nicht zu den Preisen in 6g (bis ≈ 54.500 + Kosmetik).
- Leistung der neuen Arenen: Median 0,5–0,9 ms, ohne Vorher-Vergleich (alter Stand brach ab). **Merken:** Volltest = alle 26 Seiten, auch balance, classes, controls, mastery, quests, shop, title, umzug.
- Erstsieg gibt vorerst ein allgemeines Legendär/MIMO-Teil. **Nächster Schritt:** T5 Teil 2 (Bereichs-Ausrüstung, Unikate, Titel). Turm-Menü: Entwurf in `Ausgaben/turm-menue-entwurf/`, Bau erst nach OK.

## 0.6 Etappe T4 Teil E1 – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil E1: Vorgrath, der Chaosfürst“) – T4 komplett
- **Vorgrath** (Ebene 100, rissplattform, vier Phasen): Skript `js/systems/bossVorgrath.js`, Werte `vor.*` + `defs.vorgrath` (sides, side, clone, bubble, rift), Diener `vorClone`.
  Baukasten: `mans` je Phasenzahl (byPhase bis 4), Warnung `w.inward` (Kollaps: nur der nächste Ring voll, Flucht nach innen). Platztausch nutzt Umbrakhals Handler.
- Bot 18/18, Median 131 s, Boss-Schaden 15/18, unachtsam 5/6 tot (`out-vtn`, `out-vtu`; tb11rr). **Merken:** Turmsieg = Lauf endet (Bot zeigt „tot“, Boss 0 %).
- Offen für alle T4-Teile ab B2: Leistungsmessung, Spieltest des Nutzers (Liste im Nachtbericht). Randzerfall Vorgrath: Entscheidung offen. Unikate/Titel → T5.
- **Nächster Schritt:** Turm-Menü im neuen Stil (Entwurf als Bild + OK des Nutzers vor dem Bau, docs/menue-optik-0.7.md), dann T5.

## 0.6 Etappe T4 Teil D2 – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil D2: Eliten und Mini-Bosse Zahnradsaal, Saal der Risse“)
- Eliten `kesselHeizer` (B9), `schollenWaechter` (B10); Mini-Bosse `tickwerk` (85, zahnradring), `ysgrul` (95, mittelRiss) – Daten + Zeichnung. Nur Ebene 100 ist noch geliehen.
- **Merken:** In tests/tower.test.html ist `G` die Testseite. Hindernisse des Spiels immer über den 5. Parameter `c.O` (ownBossFight/miniFight) lesen.
- **Nächster Schritt:** T4 E Vorgrath (Steckbrief B10, Arena rissplattform mit `riftOpen`/`riftPose`).

## 0.6 Etappe T4 Teil D1 – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil D1: Ferrumgor, der Maschinenkoloss“)
- **Ferrumgor** (Ebene 90, maschinenhalle): Skript `js/systems/bossFerrumgor.js`, Werte `fer.*` + `defs.ferrumgor` (rail, rows, lanes, belt, arm), Teilziel `ferrumArm`.
  Kolben = Gelände-Befehle add/remove auf `kolben-*` mit eigenen Warnstreifen (`noWarn`); `roomPainter.marks` reicht jetzt `dir`/`rest` weiter.
- Bot 16/18, Median 90 s, Boss-Schaden 8/18, unachtsam 5/6 tot (`out-fcn`, `out-fcu`).
- **Merken:** Szenen-Markierungen enthalten nur die Felder aus `toWorld` + marks-Map (row fehlt → aus der Kennung lesen).
- Offen: Leistungsmessung, Spieltest. **Nächster Schritt:** D2 Kesselheizer + Tickwerk, dann T4 E Vorgrath (Entwürfe am Ende von turm-bosse-ideen.md).

## 0.6 Etappe T4 Teil C3 – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil C3: Eliten und Mini-Bosse Nachtgewölbe, Sonnenempore“)
- Eliten `sargSchlepper` (B5), `glockenTraeger` (B8); Mini-Bosse `nyxara` (Ebene 45, thronvorsaal), `aurivar` (Ebene 75, rundtempel) – nur Daten + Zeichnung,
  kein Skript. Zonen-Looks `gravedust`, `marble`. Ebene 85/95 weiter geliehen (T4 D/E).
- Bot: Eliten-Anteil B5 4–31 %, B8 16–39 % (Magier 87 %, eine Ebene). **Nächster Schritt:** T4 D Ferrumgor + Elite/Mini-Boss Zahnradsaal.

## 0.6 Etappe T4 Teil C2 – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil C2: Solvarael, der gefallene Erzengel“)
- **Solvarael** (Ebene 80, rundhalle): Skript `js/systems/bossSolvarael.js`, Werte `sol.*` + `defs.solvarael` (cone, cocoon, judge), Teilziel `lightStele`.
  Neu gemeinsam: `player.mercy` (Schadensfaktor, setzt das Skript je Takt, `end` setzt 1), Muster `islands` mit `flash`/`reverse` (Umkehr), Zonen-Look `lightbeam`.
- Bot tb11/tb11u (Teilziele zuerst, Umkehr): 17/18, Median 102,5 s, Boss-Schaden 11/18, unachtsam 5/6 tot (`out-sdn`, `out-sdu`).
- Offen: Leistungsmessung Rundhalle, Spieltest. **Nächster Schritt:** C3 Eliten/Mini-Bosse B5/B8 (Entwurf am Ende von turm-bosse-ideen.md), dann T4 D.

## 0.6 Etappe T4 Teil C1 – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil C1: Umbrakhal, der Nachthetzer“)
- **Umbrakhal** (Ebene 50, thronsaal): Skript `js/systems/bossUmbrakhal.js`, Werte `umb.*` + `defs.umbrakhal` (echo, light, dark), Diener `umbraEcho`.
  Neu gemeinsam: Muster-Layout `checker` + `single` (worldHazards, mapPatterns.newMoon), Skript-Haken `patternSafe` (Inseln ergänzen),
  `enemySystem.bossDark` → `groundLight.darkNow()` (Abdunklung höchstens 0,75).
- Bot C 18/18, Median 83 s, Boss-Schaden 12/18, unachtsam 3/6 tot (`out-uan`, `out-uau`).
- **Merken:** Steckbriefe B5, B8–B10 rechnen Fluchtwege mit 190 px/s, der Test mit 95 px/s → Warnzeiten beim Bauen neu rechnen; Muster auch aus den Raumecken prüfen.
- Tests: `tower.test.html?teil=2/4` verteilt die Seite auf Prozesse (alles bis „Boss-Bausteine“ bleibt in Teil 1).
- Offen: Leistungsmessung Thronsaal, Spieltest. **Nächster Schritt:** C2 Solvarael, C3 Eliten/Mini-Bosse B5/B8 (Entwurf am Ende von turm-bosse-ideen.md).

## 0.6 Etappe T4 Teil B2b – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil B2b: Morbarg, der Schimmelfürst“)
- **Morbarg** (Ebene 70, seuchenbecken): Skript `js/systems/bossMorbarg.js`, Werte `mor.*` + `defs.morbarg.garden` in bosses.js, Diener `moldSprout`
  (Baustein N10 Ableger: Reife-Uhr = `lifetime`, platzt über `burst` zur Giftwolke, höchstens 3). Kit neu: ground `layout 'marks'`.
- **Merken:** Reife nie über `lifetime − burst.warn` vorstellen, sonst vergeht der Ableger ohne Wolke. Zonen von Dienern, die Verbündete (und der Bot)
  meiden sollen, brauchen `danger: true` in der Zonen-Vorlage (bossKit.dangerAt) – gilt auch für die Scheinbilder in T4 C.
- Werte: role 1,15, damage 2,0, ohne Sporenpilz und Netzkriecher. Bot C 17/18, Median 95,5 s, unachtsam 5/6 tot (`out-mzn`, `out-mzu`).
- Offen: Leistungsmessung Seuchenbecken, Spieltest (Plumps im Nahkampf).
- **Nächster Schritt:** T4 C (Umbrakhal, Solvarael, Eliten/Mini-Bosse Nachtgewölbe und Sonnenempore).

## 0.6 Etappe T4 Teil B2a – 23.12.2026 nachts (Commit „0.6 Etappe T4 Teil B2a: Eliten und Mini-Bosse Flutsaal, Frosthalle, Sporenkeller“)
Nachtauftrag `Ausgaben/nachtauftrag-2026-12-23.md`, Bericht `Ausgaben/nachtbericht-2026-12-23.md` (Bitte bestätigen / Spieltest-Liste dort).
- Leistungsmessung B1 (01:10): nicht deutlich langsamer (Mediane im Nachtbericht). B2 = B2a (dieser Commit) + B2b (Morbarg, offen).
- **Eliten** (E1–E5): Muschelbrecher B2 (Blasenfeld, Seitensturm heavy), Splitterjäger B6 (Speerreihe, Splitterwurf, Schneewall heavy mit
  `reach` – sperrt nie ein), Mahlsteinträger B7 (Mahlstaub r100, Staubspur, Steinrolle heavy: `coverAfter` legt nach dem Ansturm einen
  Mahlstein als Deckung, neu in enemyAI.updateCharge). Diener Tiefenqualle (deepJelly, Schwarm). Kein Muschelschluss (Nutzer).
- **Mini-Bosse** (zone.mini in tower.js): Kelvorn Ebene 15 (mittelsaeule; Köder, Schnapper – an der Säule 2 Köderblitze seitlich via
  `ram.zones.edge`, Tinte, Kette Trübung; P2 Quallen ≤ 3, Sogstoß `push`), Kaldrum Ebene 55 (saeulenhalle; Stoß an der Säule → 3 Zapfen
  ringsum statt Betäubung = `ram.stun 0` + `ram.zones`), Gresmol Ebene 65 (faessergewoelbe; `js/systems/bossGresmol.js`: Sprung/Wälzen
  zerbrechen Fässer → Lache, `barrelMax 3`). Ebene 45 bleibt geliehen (B5 folgt mit T4 C).
- Tests: tower (Kelvorn/Kaldrum/Gresmol im Spiel, Mini-Plan 5/15/25/35/55/65, Eliten E1–E5), enemies (T3-Zahl 45). Vollauf 948/948.
- Bot (`Ausgaben/messung/bot-0.6/diag-b2a.ps1`, Vergleich `diag-b2a-vor.ps1` auf g-t4b1): Eliten-Anteil gepoolt Flut 15 %, Frost 36 %,
  Sporen 21 % (≤ 45 %). Tode Frost 5/6 und Sporen 6/6 **auch vor B2 gleich** (Eishexe/Leerenpriester/Netzspinner, Profil-C-Stand), nie durch Eliten.
- Agenten: speicher-waechter Format 21 bleibt; code-pruefer ok; balance-analyst (Köderblitz 0,8, Fass-Lache 6 s übernommen);
  art-director (Kontrastfarben, Kelvorn/Gresmol P2 deutlicher übernommen); boss-designer (Kelvorn-Säulenzug + Trübung übernommen;
  offen: Galle als Wurf „fan 3“, Doppelsturm-Pause 0,6 → 1,0 nur bei Bot-Befund, Mahlsteinträger-Kittel dunkler).
- Bilder: `Ausgaben/turm-t4/eliten-b2-b6-b7.png`, `kelvorn-/kaldrum-/gresmol-phasen.png` (Skript bild-b2.js).
- **Nächster Schritt:** T4 B2b Morbarg (Steckbrief B7 in turm-bosse-ideen.md, N10 Ableger, Arena seuchenbecken), dann T4 C.

## 0.6 Etappe T4 Teil B1 – 23.12.2026 (Commit „0.6 Etappe T4 Teil B1: Merduun und Isvaldra“)
Merduun (Ebene 20) + Isvaldra (Ebene 60) gebaut, Optik beider vom Nutzer angenommen. Isvaldra-Umbau (Befund plan, letzter Abschnitt):
- Fenster: Blizzard 5 s ×1,5; P3 Doppellanze 2 s ×1,3 (öffnet auch mitten in der Kette Winterzorn, wie alle Fenster in `_finish`).
- Zapfenkranz statt Zapfenfront: `isv.zapfen` at 'ring' (1 Kreis r 60 auf dem Spieler + 4 auf Ring r 200), `BossKit.ringSpots`/`ringEscapes`
  (≥ 2 Auswege ≥ 90°, Budget 95 × (windup − 0,25); sonst drehen, dann nur Mitte, sonst nichts). Zapfen-Deckung `keep 2`, `reach true`:
  `placeCover` lehnt ab, wenn Spieler/Begleiter < 300 px frei erreichen oder eine abgeschlossene Tasche entsteht. Test „Isvaldra Zapfenkranz“
  (`zapfenCheck`, auch Zapfen → Lanze, Folge-Zapfen, Eiswuchs P3). Lanzenfächer P2 NICHT gebaut (Nutzer).
- Bot tb10/tb10u (`mk-tb10.ps1`, sucht freie Schusslinie), Läufe `out-t4b1-isv-n18/-nu6` (neu) und `-a18/-au6` (alter Stand, `alt-isv.js`
  auf Kopie g-t4b1alt), Auswertung `sum-b2.js`. Neu: 18/18, Median 91 s (max 151 s, vorher Ausreißer 291 s), Boss-Schaden 5/18 (Ziel 9 nicht
  erreicht → nur berichtet), unachtsam 5/6 tot (Lanze 2, Zapfen 2, Blizzard 1). Alt mit tb10: Median 89 s, 6/18, unachtsam 3/6 tot.
- Merduun-Gischt P2/P3 = zusammenhängender Schaumkamm (`crestPath` in bossVisuals.js), Werte unverändert. Rest der Optik → 0.7.
- boss-designer-Vorschläge (nicht gebaut): rollender Kranz (stagger 0,25), Ring 180 in P3, Doppelkranz P3, Hinweis „Zapfen schützen vor der Lanze“.
- **Offen:** Leistungsmessung (`Ausgaben/turm-t4/mess/lauf-b1.ps1`, erst wenn der Nutzer den Rechner freigibt), dann Spieltest
  (Platz 1 = Rast nach Ebene 19; Ebene 59 als `teststand-0.6-profil-c-ebene59.mbsave`), danach T4 B2 (Eliten/Mini-Bosse, docs/turm-bosse-ideen.md).

## 0.6 Etappe T4 Teil A4 – 22.12.2026 (Commit „0.6 Etappe T4 Teil A4: Bröckelnde Kanten im Saal der Risse“)
Spieltest A3 abgenommen (Skorvash, Ylvara, Vrenn). A4: bröckelnde Kanten auf Ebenen 91–99 (Ebene 100 = Vorgrath, T4 E, gleiches Datenformat).
- Zeitplan `js/data/tower.js` (risse.crumble), Stücke `towerRooms.js` (je 8 in bruchstueckringe/zweiPlattformen/mittelRiss; mittelRiss
  w1/o1 auf y ∓400 versetzt, sonst Engstelle 106 px in der Ecke; Setzstücke riss-west/splitter-ost verschoben). Technik: technik.md 3 „Bausteine T4 A4“.
- Bot (out-t4a4ohne / out-t4a4mit / out-t4a4unacht, tb7.js/tb7u.js): 91 immer 1 Stück; 99 ≥ 4 bei 5/6 Klassen (Waldläufer 13 s → 2).
  Auswürfe: normaler Bot 0 (hält 160 px Randabstand), unachtsamer Bot 2 in 5 Läufen; nie Todesursache. Tode Profil C wie ohne Zerfall (Gegner).
- boss-designer: „fair, eher dekorativ“ – Vorschläge (nicht umgesetzt, Entscheidung Nutzer): erstes Stück bevorzugt nahe am Spieler,
  start 4–5 s auf 91–94; für T4 E: Vorgrath zerschlägt Stücke selbst, Risiko-Beute auf der Kante.
- Teststand: Platz 1 = Profil C, Rast nach Ebene 90 (`erzeugen-profil-c.ps1 -Platz 1 -Ersetzen -Ebene 90`; 96 geht auch). Bilder:
  `Ausgaben/turm-t4/zerfall-bildfolge.png`, `zerfall-ebene-91-und-99.png` (Skript bild-a4.js).
- Bekannt: obstacles-Test „Fernkämpfer verstecken sich nicht“ wackelt selten (Zufall), im zweiten Lauf grün.
- **Nächster Schritt:** Spieltest (Platz 1 → Weiter = Ebene 91), dann T4 B = Merduun, Isvaldra, Morbarg.

## 0.6 Etappe T4 Teil A3 – 22.12.2026 (Commit „0.6 Etappe T4 Teil A3: Eliten und Mini-Bosse B1/B3/B4, Todesritter im Turm“)
Entscheidungen des Nutzers: Todesritter in B1/B3 durch die neuen Eliten ersetzt, Polwächter statt Gewitterwolke in B4, Todesritter nur im Turm
nachgezogen (B8/B9), Vrenn mit Gliedern. Technik: `docs/technik.md` Abschnitt 3 „Bausteine T4 A3“.
- **Turm-Eliten** (ohne Eigennamen, E1–E5): Brandhüter B1 (360/22/100; Kohlenwurf 2× r60, Kettenschwung r110, Korbabwurf = Schlacke-Deckung),
  Steinhirte B3 (400/20/95; Wurzelwand ×3 nie einsperrend, Keimsaat 3 Wurzelsamen platzen nach 4 s, Stampfen), Polwächter B4 (340/24/125;
  Polsog/Polstoß im Wechsel, Brustpol zeigt den nächsten, Magnetkette zu einem beliebigen Gegner). `ELITE { lock 2.5, tired 1.5, taken 1.25 }`,
  höchstens 1 je Typ und 2 im Raum (`rules.elite`).
- **Mini-Bosse** (Phasen 100/50, kurzer Auftritt, Namensbalken, keine Trophäe, keine Signatur): Skorvash, der Rußläufer (Ebene 5 Säulenhalle,
  1400/30/125, ≤ 2 Säulen bröckeln, Glutsprung-Rastertest), Ylvara, die Dornenmutter (Ebene 25 Geröllhalde, 1600/28/80, Keimlinge ≤ 4 verwelken mit
  ihr, Dornenfelder wachsen – Endgröße jetzt als gestrichelter Außenring in der Warnung), Vrenn, der Zitteraal (Ebene 35 Spulenquadrat, 1300/32/150,
  7 Glieder, Aalsturm als S-Kurve ohne Betäubung, Phase 2 Kopftausch).
- **Todesritter im Turm** `deathKnightTower` (Ausholen 1,2 s, Nahkampf 2,0 s × 0,6, erschöpft nach dem Ansturm); Hauptspiel unverändert (Test).
- **Bot** (tb6, Profil C, `Ausgaben/messung/bot-0.6/out-t4a3-1-40`, `out-t4a3-b8`, `out-t4a3dk`): Ebenen 1–40 Eliten 0–6 %, kein Tod durch A3;
  > 35 % nur alte Normalgegner (chainMage, flameWisp, siren – eigenes Thema). B8 Todesritter-Anteil alt → neu 56–64 → 19–21 % (Läufe mit mehreren
  Ebenen), Tode durch ihn 5/6 → 2/6. Mini-Ebenen 11–28 s. balance-analyst: Werte so lassen.
- **Prüfungen:** code-pruefer umgesetzt (Korb ohne Platz → nicht erschöpft, Kopftausch erst mit Strecke, Ylvara-Skript gestrichen, Name über G.t);
  speicher-waechter Format 21 bleibt; art-director 7 Muss umgesetzt und nachgeprüft (Erschöpft-Plakette seitlich, Steinhirte/Polwächter-Kontrast,
  Plus warmweiß/Minus blauweiß, Skorvash breiter, Mini-Ring 2,5 px, Fenster-Ring kühlweiß, Vrenn-Schwanzkopf, Aalsturm-Knick ohne Doppelfüllung);
  boss-designer: keine Fairness-Fehler, Dornen-Endgröße umgesetzt.
- **Soll für den Spieltest (nicht umgesetzt):** Ylvara am wenigsten eigen (eigene Raum-Idee wäre eine Signatur → Minis sollen keine haben, Nutzer
  entscheidet), `Z_THORN.active` 12 → 9 / `maxActive` 6 → 5, `Z_POLLEN.dps` 0,05 → 0,12, Vrenn P2 `pause` 1,2 → 1,0 + Salve-Kette, Skorvash
  `Z_SOOT.active` 3 → 2,2 falls zu viel Ruß; Minis zu kurz → `hp` erhöhen (nicht die Kurve). art-director Soll: Brandhüter-Kontrast/Korb größer,
  Mini-Ring doppelt, Skorvash-P2-Risse 3 px, Keimling heller, Beute-Namen unter Gegnern.
- **Bilder:** `Ausgaben/turm-t4/eliten-b1-b3-b4.png`, `skorvash-phasen.png`, `ylvara-phasen.png`, `vrenn-phasen.png` (Skript `bild-a3.js`, `-Out Ausgaben`).
  Der violette Kreis am Ziel ist die Ultimative „Schwarzes Loch“ des Magier-Teststands.
- **Tests:** enemies 99, tower 49, obstacles 46, polish 32, game 15, i18n 8, patchnotes 11 grün. worlds 41/42: nur die Zeitmessung
  „Spielgefühl auf Hoch – Aeryx (Phase 3) + 79 Gegner“ (Grenze 12 ms, nicht angehoben) rot, Rechner-bedingt. Messung 22.12.2026 (League/Riot/Opera zu,
  Discord offen), Median „mit Effekten / ohne“: A3 13,17 / 11,82 ms (CPU vorher 17 %), 13,42 / 11,80 (18 %), 12,35 / 11,02 (31 %); direkt danach
  Stand vor A3 (Commit b45fb3d, A2-Nachtrag, eigene Tests) 12,30 / 11,58 ms (16 %) → gleich langsam, A3 ist nicht langsamer. Vorher (Rechner frei) 42/42.
  **Geklärt** (Nachmessung, Rechner frei, im Wechsel je 5 Läufe, nur worlds, Messwert stets ausgegeben): b45fb3d mit Effekten 10,37 / 11,10 / 11,08 /
  11,03 / 10,48 ms (ohne 10,38 / 9,30 / 10,68 / 9,13 / 9,10; CPU vorher 18/12/9/8/19 %), 84d1883 (A3) 10,63 / 10,28 / 10,37 / 10,85 / 9,97 ms
  (ohne 9,75 / 9,12 / 9,05 / 9,67 / 8,83; CPU 12/11/17/7/15 %). Median mit Effekten 11,03 vs. 10,37 ms, ohne 9,30 vs. 9,12 ms → A3 nicht langsamer
  (≈ 6 % schneller, im Rauschen), alle unter 12 ms. Die roten Läufe vorher kamen von der Rechnerlast.
- **Teststand:** Platz 1 = Rast nach Ebene 4 (weiter → Skorvash), Exporte `Ausgaben/teststand-0.6-profil-c-ebene{4,24,34}.mbsave`;
  Platz 2/3 unverändert.
- **Nächster Schritt:** Spieltest (Platz 1 Ebene 4 → Skorvash; für Ylvara/Vrenn `erzeugen-profil-c.ps1 -Platz 1 -Ersetzen -Ebene 24|34`), dann
  Zerfall 91–99 bzw. T4 B.

## 0.6 Etappe T4 Teil A2 – Nachtrag, 22.12.2026 (Commit „0.6 Etappe T4 Teil A2: Voltharr-Aussehen und -Gefahr, Soll-Punkte, Testzufall, Spieltest-Weg“)
- **Leistung Phase 3** (40 Gegner, Zonen ≤ 24, Manöver/Muster erzwungen, CPU 4–9 %): 0.5.1 Median 0,5–0,6 ms; Torgrund 0,5–0,7 ms; Voltharr
  0,6–0,7 ms; Ausreißer gleich häufig wie im Hauptspiel (Headless-Artefakt). Skripte/Ergebnis `Ausgaben/turm-t4/mess/` (`ergebnis-a2.txt`).
- **Voltharr-Aussehen neu** (`bossVisuals.js`): Blitzhörner als große ϟ bis ±1,5 VR, Hammer = Kopf (Kappen) + Stiel + Knauf (`hammerHead`),
  Helm mit Visierbogen, Augen, Nasenschutz; P2 zweiter Hammer schwebend oben rechts mit Schatten + Ring. Bild `voltharr-phasen.png` (1:1 + 1,5×).
- **Voltharr gefährlicher:** `tower.js` Schaden 1,8, `adds: 0.15` (neues Feld: Gegner-Budget auf Boss-Ebene), `bossSkip: ['chainMage']`; alle vol.*
  Erholung 0,6 s (Überladung 3,0), Spulensprung mit Fenster 1,8 s ×1,5, Überladung Fenster 3,6 s ×1,5, Gewichte Überladung P2 2/P3 3, Ketten +1.
  Bot (`out-t4vol`): Median 88 s, 18/18, Fenster-Anteil Median ≈ 19 %. „Boss Hauptgefahr“ kann der Bot nicht zeigen (weicht jeder Warnung perfekt aus) –
  Spieltest-Frage. Nächste Stellschrauben falls zu harmlos: adds 0,15 → 0,10/0, Überladung P3 3 → 4, Schaden 1,8 → 2,0 (Warnzeiten nie kürzen).
- **Soll-Punkte:** Zahlen 1/2 im Muster `alternate` (`_altNumbers`), `pattern.notAfter`/`gap` (kein Doppelbeben direkt nach Bergsturz, 3 s),
  Torgrund Schulterplatten eigene Farbe + Rand, erlöschender Kristall ×1,3 mit weißem Rand.
- **tower-Test mit Zufallswert:** `tests/tower.test.html` setzt `Math.random` auf einen Seed (`?seed=` zum Nachstellen), Fehlermeldungen enden mit
  „[Zufall N]“. 20/20 grün (`Ausgaben/turm-t4/tower-20x.txt`); der alte Fehler war nicht mehr nachzustellen (Kandidaten: Zeitmessung 12 ms unter Last,
  seltene Pyrkarun-Erreichbarkeit).
- **Spieltest-Weg:** `Ausgaben/teststand-0.6-alles/erzeugen-profil-c.ps1 -Platz 1 -Ersetzen -Ebene 29|39` (Platz 2/3 verweigert, Sicherung
  `sicherung-platz1-*.mbsave`), Prüfung `pruefen-ebene.js`. **Platz 1 steht jetzt auf Rast nach Ebene 29** (Magier 90, Versuche 3; im Turmmenü „Weiter“ → Ebene 30).
- **Nächster Schritt:** Spieltest Torgrund (Platz 1), danach Platz 1 mit `-Ebene 39` für Voltharr; dann **T4 Teil A3**.

## 0.6 Etappe T4 Teil A2 – 22.12.2026 (Commit „0.6 Etappe T4 Teil A2: Torgrund und Voltharr“)
- **Torgrund, der Erdtitan** (Ebene 30, Plateau, `bossTorgrund.js`): Panzer ×0,3, Kern-Fenster nach Beben 4,0 / Felsrolle 4,5 / P3 5,0 s
  (7 Kristalle erlöschen je 0,6 s), Beben = Ringwelle mit 3 grünen Korridoren + Nachbeben (versetzt, bis 420 px), Säulenwurf (innere Säulen),
  Erdspalt → Abgrund (Sockel verschluckt), Doppelbeben (Muster `alternate` bands, Vorlauf 3,0 s), Schutzflächen `keep` (Rollbahnen, Mittelbrücke).
- **Voltharr, der Donnergott** (Ebene 40, Gitterpodest, `bossVoltharr.js`): Takt 0,6 s (Manöver nur auf dem Schlag, alle Warnzeiten Vielfache),
  Spulensprung, Hammer-Bumerang, Stromwand (Leitbahn/Dreieck), Donnerklatsch, Warnreihe, Überladung (P3, zerstört ≤ 2 Spulen, Fenster ×1,25),
  Kettenschwung, Gewitterrad (Muster `alternate` wedges, 3,6 s, P3 Nachschlag 1,2 s), im Sprung Schaden ×0,5.
- Neue Bausteine in technik.md Abschnitt 3 („Bausteine T4 A2“). Werte (balance-analyst): Torgrund **Leben ×2,4 / Schaden ×1,15**,
  Voltharr **×3,0 / ×1,3** (`tower.js`). Bot `tb5.js` (Korridore, alternate, Fenster-/Flug-Anteil): Torgrund Median 82 s, 17/18, Fenster ≈ 60 %
  des Schadens; Voltharr 87 s, 18/18, Fenster 0–10 %. Magier-Bot an Torgrund knapp (6/12/29 %). Ausgaben `out-t4tor*`, `out-t4vol*`, Kopien `g-t4tor/-t4vol/-t4d`.
- Look nach art-director: Voltharr dunkle Außenkontur, Körper #5566b8, Hörner/Adern #9ff0ff (kein Gold), Kettenköpfe orangener Gefahrenrand, Takt-Ring
  2,5 px + Puls. Bilder `Ausgaben/turm-t4/torgrund-*.png`, `voltharr-*.png` (Skripte `bild-torgrund.js`, `bild-voltharr.js`).
- Offen: Leistungsmessung Phase 3 (Nutzer fragen), ein einmaliger tower-Testfehler (1 von 9 Läufen, nicht nachstellbar), Soll-Punkte art-director
  (Torgrund Schulterplatten, aktueller Kristall größer) und boss-designer (Rad-Nummer 1/2, kein Doppelbeben direkt nach Bergsturz).
- Spieltest-Weg (nur Vorschlag): `erzeugen-profil-c.ps1` um `-Ebene 29|39` erweitern (Turmlauf mit Rast vor dem Boss im Spielstand) – braucht
  einen freien Platz (Platz 1 und 3 nicht überschreiben).
- **Nächster Schritt:** Spieltest Torgrund/Voltharr durch den Nutzer, danach **T4 Teil A3** (Eliten, Mini-Bosse, Todesritter).

## 0.6 Etappe T4 Teil A1 – 22.12.2026 (Commit „0.6 Etappe T4 Teil A1: Boss-Bausteine, Pyrkarun, Eisberge am Rand“)
- **Boss-Bausteine** (technik.md Abschnitt 3 „Eigene Turm-Bosse“): Daten `js/data/bosses.js` (rules, maneuvers, chains, defs), Logik
  `js/systems/bossKit.js` (B1 Phasenauftritt, B2 Kombo-Ketten, B3 Gelände-Befehle mit Auswurf – bereit für den B10-Zerfall, B4 Flug/Sprung mit
  Landeschatten, B5 Rammen/Betäubung; Warnungen ≤ 40, Befehle ≤ 12, höchstens ein Befehl je 0,25 s), Skript je Boss (`js/systems/bossPyrkarun.js`),
  Zeichnung `js/entities/bossVisuals.js`. Gegner `behavior: 'scripted'` + `boss: '<id>'`; eigene Bosse laufen wie geliehene (keine Trophäe, Kategorie Turm).
  Kartenmuster `islands` (`lavaFlood` in `mapPatterns.js`, sichere Inseln vom Boss). Ruftexte als Getter mit `G.t` (i18n-Test prüft die Schlüssel).
- **Pyrkarun** (Ebene 10, Arena schmiede): 3 Phasen, 8 Manöver, Ketten K1–K3, Schmelzzyklus Amboss → Lava → Basalt → Trümmer → Neubau,
  Lavaflut 5,0 s mit 9 grünen Inseln, Pfützen erstarren beim Flutbeginn (`onPattern`), keine Muster während eines Gelände-Befehls (`_cmdWarning`).
  Boss-interne Werte nach balance-analyst (Fächer 0,8, Ansturm/Landesprung 2,0, Fegen 1,4, Zonen 0,9/s, Schmelze alle 8/7/6 s, Lava 6 s).
  **Offen (Nutzer):** Rolle/Schaden auf Ebene 10 (Vorschlag 6,0 / 1,6, Messkopie `g-t4bhp`), Hinweistext „Lock den Drachen in den Block!“ (boss-designer Muss 3).
- **Eisberge B6:** je Raum 2–3 Randberge (`edge: true`, aus der Wand, nach den Randstreifen gezeichnet), Kern aller Berge dunkler. Setzstücke
  wehe-nw (Eisfläche, Thronvorhof) und ketten-no (Thronvorhof) vom Rand weg; obstacles-Meldung nennt jetzt Raum und Lage.
- Tests: enemies-Seite kennt `scripted`/`islands`; tower-Test „Boss-Bausteine (Daten)“ und „Pyrkarun (Spiel)“ (Erreichbarkeit mit der
  `reachHas`-Toleranz des Spiels – ein seltener 2-Zellen-Fall bei (424,−344) ließ sich in 750 s Probe nicht nachstellen).
- Bilder `Ausgaben/turm-t4/`, Messungen `Ausgaben/turm-t4/mess/`, Bot `Ausgaben/messung/bot-0.6/` (tb4.js, runt4.ps1, out-t4a/-t4agel/-t4ahp/-t4b/-t4bhp).
- **Nächster Schritt:** Spieltest Pyrkarun durch den Nutzer (Entscheidungen oben), danach **T4 Teil A2** (Torgrund, Voltharr).

## 0.6 Etappe T4 Teil A1 – Nachtrag, 22.12.2026 (Commit „0.6 Etappe T4 Teil A1: Pyrkarun-Werte, Block-Hinweis, Teststand Profil C“)
- Entscheidungen Nutzer: Pyrkarun Ebene 10 **Leben ×6,0, Schaden ×1,3** (`tower.js`). Bot `out-t4c` (C ×3, E ×2, 6 Klassen): alle geschafft, 0 Tode,
  C 33–99 s (Median 60,5), geringstes Leben 21–94 % (Median 84,5; Magier am knappsten 21/40 %), E 5–12 s; Bossanteil C 56 % (Fächer 33 %, Überflug 8 %,
  Lavaflut 6 %, Landesprung 6 %). balance-analyst: passt; optional Überflug seltener, falls der Magier zu knapp ist.
- **Block-Hinweis:** Ruf `boss.pyrkarun.hint` („Lock den Drachen in den Block!“) einmal je Kampf beim ersten Basaltblock (nicht im Phasenauftritt);
  Ansturm-Vorliebe `lean` (arc 30°, keep 0,6, beyond 260) über Skript-Haken `aimCharge` – Spieler bleibt im inneren Streifen, Warnung zeigt die echte Richtung.
  Tests im tower-Test „Pyrkarun (Spiel)“ (Hinweis genau 1×, Geometrie).
- Eliten/Mini-Bosse B1/B3/B4 für A2 freigegeben: Eliten **ohne Eigennamen** (Brandhüter, Steinhirte, Polwächter), Mini-Bosse Skorvash, Ylvara, Vrenn
  (Namenssuche Vrenn: frei). `docs/turm-bosse-ideen.md`.
- **Teststand Profil C in Platz 1** des Testprofils „MIMO 0.6 Test“ (Magier Stufe 90, legendär +5, Talente 30/30, Trophäen 11, kein Prestige, Turm offen, 3 Versuche).
  Der alte Fuchsgeist-Stand (Stufe 2) aus Platz 1 liegt als `Ausgaben/teststand-0.6-alles/sicherung-platz1-fuchsgeist-stufe2.mbsave`. Skript:
  `Ausgaben/teststand-0.6-alles/erzeugen-profil-c.ps1 -Platz <n>` (nur leere Plätze, Platz 3 verweigert; Export
  `Ausgaben/teststand-0.6-profil-c-magier.mbsave`). Platz 2 (Bestienzähmer) und Platz 3 („alles frei“) unverändert.
- Patchnotes: Satz mit den Werten gestrichen (Pyrkarun ist neu; Werte ändern sich in T7).
- Tests enemies, tower, i18n, patchnotes = 156/156.

## 0.6 Etappe T3 Nachbesserung – 22.12.2026 (Commit „0.6 Etappe T3: Zielkreuz einstellbar, Eisberge in B6, Plan B10 gefährlicher“)
- **Zielkreuz:** `js/ui/crosshair.js` (SVG-Cursor als data-URL, Mitte als Hotspot, zweifarbig mit dunklem Rand, Cache) – Daten in `effects.js`
  (`crosshair`, Farben Weiß/Gelb/Cyan/Grün/Magenta, Größen 40/56 px statt 32/48 auf Rat des art-director), Einstellungen `crosshairColor`/`crosshairSize`
  (Slice settings, Fehlwert → Standard, `set()` prüft), gesetzt in `applySettings` (nur bei Ereignissen). Test in `controls.test.html`.
- **Eisberge B6:** neue `kind: 'iceberg'` im `roomPainter.js` (`vibeIceberg`: Fuß, Wasserlinie, facettierter Körper, Schneekappe, Glanzkante),
  Farben `ob.berg*` in `towerRooms.js`. Eisfläche 3 Berge, Säulenhalle 4 (zwei Paare mit 220-px-Sichtgasse), Thronvorhof 4 (Nord-Tor ±200 mit 250-px-Lücke,
  Süd-Flügel ±640). Bossarena (Isvaldra) unverändert. Sichtprobe (`Ausgaben/turm-t3/t3h/probe-eisberge.js`, Logs -5/-6/-7): längste Verdeckung ≤ 6,0 s,
  blockiert 0 s. Wegen der 6-s-Grenze sind die Berge nur Halbmesser ≈ 70–125 (kaum größer als die alten Blöcke).
  Der Vergleichslauf mit der alten Kopie `g-t3c` hing, weil dort `tests/fixtures/save-v0.5.1.js` fehlt → Vergleich mit den T2-Werten (probe-t4a).
- **Plan B10 (nicht gebaut):** Randzerfall Vorgrath in `docs/turm-bosse-ideen.md`, Ebenen 91–99 in `docs/turm.md` 6e (direkt nach T4 A; Vorgrath in T4 E).
  Wartet auf die Entscheidung des Nutzers.
- Tests: controls, title, tower, obstacles, polish, game, i18n, patchnotes, save = 237/237.
- **Nächster Schritt:** Entscheidung zum B10-Plan, dann **T4 Teil A = Pyrkarun, Torgrund, Voltharr**.

## 0.6 Etappe T3 Teil 3 – Nachtrag, 22.12.2026 (Commit „0.6 Etappe T3 Teil 3: Leistung B8–B10, Schimmerblase Nahkampf“)
- Leistung (CPU 11 %, Discord-Prozesse im Hintergrund, kein Bot/Test parallel; `Ausgaben/turm-t3/mess-t3g*.{js,ps1,txt}`): 40 eigene Gegner + 24 Zonen:
  B8 Median 0,8 / getrimmt 0,79 ms, B9 0,7 / 0,79, B10 0,7 / 0,74; 0.5.1 Hauptspiel 0,6–0,7 / 0,64–0,77. Formen-Bilder 0× im ersten Bild und im Kampf.
- Nutzer: Namen alle wie eingebaut (auch Scherbenkern/Scherbchen – „Splitter-“ ist mit Splitterfeuer/-frost/-ladung schon belegt);
  zwei Drehstrahlen, Wirrseher ohne Varianten-Belohnung, Sägeblatt statt Deko-Zahnräder bleiben so.
- Schimmerblase jetzt Nahkampf-Schwarm (chase/melee 1,0 s, Schildblase bleibt). Bot B8 71–80 (out-b8vor/out-b8nach): E Ø 21,1 → 19,7 s je Ebene,
  Anteil 4–45 % → < Anzeigeschwelle; C stirbt weiter auf 71/72 (Überleben 18–66 → 28–72 s), Anteil 28–76 % → 0–18 %. Hauptschaden bei C:
  geliehene Elite Todesritter (deathKnight) 58–78 % + Geschoss – Thema für T4 (eigene Eliten). balance-analyst: keine Nachjustierung.
- Tests: enemies 99, tower 36, patchnotes 11 grün.

## 0.6 Etappe T3 Teil 3 – 20.12.2026 (Commit „0.6 Etappe T3 Teil 3: eigene Gegner Licht, Maschinen, Chaos; hängende Gegner“)
- **Hängende Gegner (Ursache):** feste Sporenpilze entstanden am Raumrand (Spawnring an der Weltgrenze geklemmt) oder hinter
  Hindernissen, bewegen sich nie → Fernkampf-Bot (hält 280 px) bekam sie nie in Sicht → Zeitlimit 600 s. Freie Spawns waren nie
  unerreichbar (Diagnose über alle 39 Turmräume, `Ausgaben/turm-t3/t3g/diag-erreichbar.js`).
  **Wege-Sicherung** für alle Ebenen (`groundZones.reach`, technik.md Abschnitt 3 „T3 Teil 3“): ohne Weg > 8 s bzw. im Endspiel
  (≤ 3 Rest) verdeckt > 8 s → Versetzen an erreichbare freie Stelle; feste Gegner/Geschütze nur ≥ 140 px vom Rand und erreichbar.
- 13 Gegner B8 sonne / B9 zahnrad / B10 risse (Werte und Mechanik: technik.md + `entwurf-b8-b10.md`), Bausteine N5 Geschütz
  (`def.turret`), N6 Drehstrahl/Bumerang (Zonen-`motion`), Minen (Zonen-`trigger`), Aktionen `element`/`swap`, `def.innate`,
  Teilung mit Deckel. Boss-Ebenen 80/90/100 ohne Signatur-Gegner (`bossSkip`). Speicherformat bleibt 21 (speicher-waechter).
- Doku: Zerrovax → **Vorgrath** (turm.md, Kommentare, tests/obstacles); turm.md 6d/6e: T4 in 5 Teilen (A = B1+B3+B4, B = B2+B6+B7,
  C = B5+B8, D = B9, E = B10), N8–N12 eingetragen.
- Bot (`bot-0.6/tb3c.js`, `runt3c.ps1`; Kopien g-t3c neu, g-t3cgel = geliehene B8–B10, g-t3cv):
  E 71–100: alle 6 Klassen 29/29 Ebenen, 0× Zeitlimit, Ø 18,6–29,0 s je Ebene (geliehen 16,6–23,7), max 46 s; Tod nur am
  geliehenen Endboss Ebene 100. C stirbt auf 71/72 – mit geliehenen Gegnern genauso (Kurve). B1–B10 mit Magier E: 99/99, 0× Zeitlimit,
  max 40 s, 0 Versetzungen nötig.
- Bilder `Ausgaben/turm-t3/b8|b9|b10-kontaktbogen.png`, `b8-drehender-strahl.png`, `b9-geschuetze-und-minen.png`,
  `b10-teilung-im-gewimmel.png` (`t3g-gen.js` → `t3g.run.js`). art-director: kein Muss; Soll umgesetzt (Minen heller/größer, Säge
  oranger Kern + Schattenring, Scherben r 13/9).
- Tests: 352/352 (enemies 99, tower 36, obstacles 46, worlds 42, polish 32, game 15, i18n 8, patchnotes 11, save 28, release 35).
- Offene Punkte erledigt (siehe Nachtrag 22.12.).
- **Nächster Schritt:** Spieltest 71–100 durch den Nutzer, dann **T4 Teil A = Pyrkarun, Torgrund, Voltharr**.

## 0.6 Etappe T3 Teil 2 – Nachbesserung, 19.12.2026 (Commit „0.6 Etappe T3 Teil 2: Leistung, Giftfarben, Eiskristall, Namen“)
- Leistung (CPU vorher 10–16 %, kein Bot/Test parallel; `Ausgaben/turm-t3/mess-t3f*.{js,ps1,txt}`): B5–B7 mit 40 eigenen Gegnern +
  24 Bodenzonen: Median 0,6–0,7 ms, getrimmt 0,66–0,75 (B5 einmal 1,74), Formen-Bilder 0× im ersten Bild und im Kampf; 0.5.1
  Hauptspiel 0,5–0,6 / 0,54–0,65. Die Ausreißer (~250 ms) sind das periodische Abarbeiten der Grafikbefehle im Headless-Edge
  (nur render, update 0 ms): in B5 etwa alle 19 Bilder statt 24 (B1–B4) → B5 schickt ~30 % mehr Zeichenbefehle (Tarnung doppelt
  gezeichnet, Sichtkreis). Kandidat für spätere Sparrunde. worlds ohne Last 42/42.
- B7: eigenes Geschoss `P.venom` (dunkel, fahler Rand, Treffer-Funken dunkel), Konturen Natter/Klumpen/Gift-Zonen entsättigt;
  Projektilfelder `rim`/`core` (optional, `enemySystem.spawnHostile`, `drawProjectile`). Test „B7-Geschosse … keine helle Limette“.
- B6: Eiskristall neue Form `icicle` (Splitterstern, r 12) + Zündschnur-Uhr; Kristallmutter r 24 + `extra: 'anchor'` (Sockel).
- Namen bestätigt: Schleierträger, Flüsterschatten, Eiswolf, Schneehexe, Gletscherklotz, Netzkriecher („vorläufig“ entfernt).
- Bilder `Ausgaben/turm-t3/b6|b7-vorher-nachher.png`, Kontaktbögen neu.
- Tests: enemies 86, worlds 42, polish 32, game 15, i18n 8, patchnotes 11 – alle grün.
- **Nächster Schritt:** Spieltest Ebenen 1–70 durch den Nutzer, dann **T3 Teil 3 = B8–B10**.

## 0.6 Etappe T3 Teil 2 – 19.12.2026 (Commit „0.6 Etappe T3 Teil 2: eigene Gegner Schatten, Eis, Gift; neue Gegnernamen“)
- Gebaut (Details `docs/technik.md` Abschnitt 3 „Eigene Turm-Gegner B5–B7“): 12 Gegner B5 nacht / B6 frost / B7 sporen + Diener
  Schattenling + Prop Eiskristall; Bausteine N3 Tarnung, N4 Frontschild, N7 Portale, Eiswand mit Erreichbarkeitsprüfung, Sicht-Einschränkung
  (≥ 210 px), Kälte + Slow-Deckel 50 %, N1 wachsend/wandernd/maxActive/Todeswolke, `bossSkip` (Boss-Ebenen ohne Signatur-Gegner),
  Form `dangler`. 9 Umbenennungen (nur Anzeigenamen). Speicherformat bleibt 21.
- Tests: 384/385 (enemies 85, tower 36, obstacles 46, worlds 41/42, polish 32, game 15, i18n 8, patchnotes 11,
  save 28, release 35, slots 26, quests 21). worlds-Leistungstests hängen an der Rechnerlast (alte Kopie fällt gleich durch).
- Bot (`Ausgaben/messung/bot-0.6/tb3b.js`, `runt3b.ps1 -Var/-From/-To`, Spielkopie g-t3b; geliehen zum Vergleich out-t3-geliehen-41-70):
  E kommt mit allen 6 Klassen bis 70 (B5 10,3 s / B6 17,7 s / B7 15,0 s je Ebene; geliehen 10,3 / 11,4 / 14,4). C stirbt wie mit
  geliehenen Gegnern bei 42–49 (Kurve, nicht Gegner). Ein früherer Lauf mit älterer Kopie (out-t3b-lauf1) hatte 3 Ebenen mit
  Zeitlimit 600 s (B6/B7) – im aktuellen Stand nicht mehr; der Bot schreibt jetzt `REST` (übrige Gegner) bei Zeitlimit.
- Bilder `Ausgaben/turm-t3/b5|b6|b7-kontaktbogen.png`, `b5-tarnung-im-dunkeln.png`, `b6-eiswand.png`, `b7-wachsende-lache.png` (t3f-gen.js).
- Offen (Leistung und Namen erledigt, siehe Nachbesserung): art-director-Vorschlag B6-Boden dunkler; B6 im Spieltest beobachten (Eiswand/Kristallmutter
  verlängern Ebenen, hängen bleiben?).
- **Nächster Schritt:** Spieltest Ebenen 1–70 durch den Nutzer, Namensentscheidung, dann **T3 Teil 3 = B8–B10**.

## 0.6 Etappe T3 Teil 1 – Nachbesserung, 19.12.2026 (Commit „0.6 Etappe T3 Teil 1: Leistung, Warn-Obergrenzen, Feuergegner lesbarer“)
- Leistung (Punkt 6, Discord/League/Epic geschlossen): B1–B4 mit 40 eigenen Gegnern + 24 Bodenzonen dauerhaft: Median 0,5–0,6 ms,
  getrimmt 0,48–0,64 ms (0.5.1: 0,5–0,6 / 0,54–0,62), Formen-Bilder 0× im ersten Bild und im Kampf. Skripte/Ergebnis
  `Ausgaben/turm-t3/mess-t3e*.{js,ps1,txt}`; neuer Lesezähler `G.enemyVisuals.stats.builds`.
- Warn-Obergrenzen als ein Baustein (`groundZoneData.warnCaps`, `enemyAI.capped()`; Bosse/Mini-Bosse nie gesperrt), Test „Warn-Obergrenzen je Art“.
- B1 lesbarer (dunkle Füllung + helle Kontur `rim` + Glutkern `core`), neue Formen magmaGolem (Lavagolem) und warden (Erdwächter),
  Flammengeist als Flamme, B4 heller. Bilder `Ausgaben/turm-t3/b1|b4-vorher-nachher.png`, Kontaktbögen neu; art-director: Muss erfüllt.
- Tests 324/324. Mischebenen 8–9 unverändert; Namen entscheidet der Nutzer nach dem Spieltest.
- **Nächster Schritt:** Spieltest Ebenen 1–40, Namensentscheidung, dann **T3 Teil 2 = B5–B7**.

## 0.6 Etappe T3 Teil 1 – 19.12.2026 (Commit „0.6 Etappe T3 Teil 1: eigene Gegner Feuer, Wasser, Erde, Blitz; Ersatzschlüssel“)
- Gebaut (Details `docs/technik.md` Abschnitt 3 „Eigene Turm-Gegner“ und 10 „Ersatzschlüssel“): 17 eigene Gegner B1–B4 (`tower: 'B1'…`,
  `role`), `zones[].roster`/`mix` in tower.js + `tower.rosterAt`; N1 Bodenzonen (`js/data/groundZones.js`, `js/systems/groundZones.js`,
  Pool ≤ 24), N2 Fessel (`player.root`, ≤ 1,2 s + Schutzzeit), Aktionen zone/leap/cover/shell/bubble/link, Sog-Kegel `maxActive` 2,
  Deckungsblöcke ≤ 6, Tempo-Aura, Lavaspur; `_keepOffTrench` (Gegner nie über Gräben), Bestienzähmer-Leine 650 px, Zahnblöcke und
  Kontrollraum-Pulte kleiner. Punkt 0: Ersatzschlüssel (2. Eintrag PUBLIC_KEYS; privat `%USERPROFILE%\MIMO-Schluessel\mimo-update-ersatz-privat.pem`
  → Nutzer verschiebt auf USB), Update-Meldung verschwindet, Testbau ohne „Verknüpfungen“, Statuszeile/Chips, Datenschutz-Satz.
- Eliten/Mini-Bosse/Bosse B1–B4 weiter geliehen (6b legt nichts fest); Vorschläge des boss-designers für T4 im Bericht.
- Tests: 370/370 (enemies 72 inkl. T3-Tests, tower, obstacles, worlds, polish, game, patchnotes, save, release, allies, abilities),
  updater 159/159. Speicherformat bleibt 21 (speicher-waechter).
- Messung: Turm-Bot `Ausgaben/messung/bot-0.6/tb3.js` + `runt3.ps1` (Spielkopie g-t3, Ausgabe out-t3, vorher out-t3-v1), Bilder
  `Ausgaben/turm-t3/` (Skript t3e-gen.js), Verdeckung `Ausgaben/turm-t2/probe-t3e-verdeckung2.txt`.
- Offen: art-director „sollte“ (Lavagolem/Erdwächter
  Silhouette, B4-Körper heller, Warnung über Lava dunkler Saum prüfen); Kontrollraum-Verdeckung Waldläufer 5,2 s; Namen (redakteur-Vorschläge).
- **Nächster Schritt:** Spieltest Ebenen 1–40 durch den Nutzer, dann **T3 Teil 2 = B5–B7**.

## 0.6 Etappe A Teil 2b – 19.12.2026 (Commit „0.6 Etappe A Teil 2b: Release-Weg für Spieldaten-Updates, Schlüssel, Datenschutz“)
- Gebaut (Details `docs/technik.md` Abschnitt 10 „Stand 2b“): echter Ed25519-Schlüssel (`main.js` PUBLIC_KEYS; privat nur
  `%USERPROFILE%\MIMO-Schluessel\mimo-update-privat.pem`, Nutzer sichert auf USB), `desktop/spieldaten-paket.js` (neu), Prüfer
  `node desktop/updater.js --pruefen`, `publish.ps1 -DesktopRelease` mit Spieldaten-Paket, vier Anhängen, Sicherheitsprüfungen und
  Probebau `-DryRun -LocalBuild`; `-Promote` prüft vier Anhänge + beide ZIPs. Testbau (`resources/app/testbau.json`, nur lokal),
  Vorab-Testweg (`<userData>\vorabtest.json`), `G.MIN_DESKTOP` in config.js, `--zoom`, `allowScripts` in desktop/package.json.
  Datenschutz Punkt 7 + Speicherung, download.html „Neue Version“, Patchnote „Sicherungsdateien“ zusammengelegt. CLAUDE.md Schritt 4/5.
- Tests: tester 314/314 (updater 154, save, release, slots, title, patchnotes, controls). DryRun-/Abbruchproben und gepackter
  Ende-zu-Ende-Test (Testbau + Release-Bau, Profile im Scratchpad) alle wie erwartet – Skripte/Ergebnis in `Ausgaben/a-probe/2b/`.
  2a-Testdateien und Test-Schlüssel gesichert in `Ausgaben/a-probe/2a/` (LIESMICH). Speicherformat bleibt 21.
- Panne im Test (gemeldet): ein Testlauf hat die Verknüpfungen „MIMO“ (Desktop/Startmenü) überschrieben; entfernt, Testbau legt jetzt nie
  Verknüpfungen an. Der Nutzer legt sie bei Bedarf aus seiner MIMO-Version neu an (Einstellungen).
- Offen/Vorschläge: art-director „sollte“ (Statuszeile kontrastreicher, rechte Kante der Chips 16 px), Ersatzschlüssel (zweites Paar nur auf USB),
  npm audit jetzt 13 Meldungen (12 mittel, 1 hoch; nur Bauwerkzeuge).
- **Nächster Schritt:** SAC-Test des Testbaus durch den Nutzer (`Ausgaben/a-probe/2b/LIESMICH.txt`), danach **T3**.

## 0.6 Etappe A Teil 2a – 19.12.2026 (Commit „0.6 Etappe A Teil 2a: Auto-Update der Spieldateien im Spiel“)
- T2 vom Nutzer abgenommen (Spieltest B6–B10 „alles gut“), SAC-Test der Probe erledigt.
- Gebaut (Details `docs/technik.md` Abschnitt 10 „Stand 2a“): `desktop/updater.js` (neu), `main.js` (GAME_DIR einmal gewählt,
  Lücke A, TEST-Schlüssel `PUBLIC_KEYS` mit Marker `MIMO-TESTSCHLUESSEL`), `preload.js`, `vertrieb.json` (+ package.json „files“),
  Spiel: `platform.js`, `updateNotice.js`, `settings.js` (Stufen), `effects.js` (updateMode/updateAsked), `slots.maxFormats()`,
  Einstellungszeile „Updates“ + „Vorige Version starten“, Texte de.js, Patchnotes 0.6 (Neu + Verbesserungen).
- Tests: `tests/updater.node.js` (Node, über `run-tests.ps1 -Only updater`, 115 Prüfungen); Ende-zu-Ende mit Electron ungepackt,
  `--profil` im Scratchpad, lokaler Server, echte Spielpakete, Test-Schlüssel nur im Scratchpad (Skript `e2e.js` dort, nicht im Projekt).
  Speicherformat bleibt 21. Datenschutz-Entwurf Punkt 7 vom redakteur liegt im Bericht (nicht live).
- (erledigt in 2b) Nächster Schritt war: Etappe A Teil 2b – `publish.ps1` (Paket `MIMO-spieldaten.zip` + signierte `.sha256.txt` im 6-Zeilen-Format,
  Rundlauf mit demselben Leser, `-Promote` mit vier Anhängen, Ablehnung des Test-Markers), echter Schlüssel (offline, Sicherung USB),
  `datenschutz.html` Punkt 7 übernehmen, Ende-zu-Ende mit gepacktem ZIP und SAC.

## 0.6 Etappe T2 Teil 4b – Messung B9/B10 – 19.12.2026 (Commit „0.6 Etappe T2 Teil 4b: Messung B9/B10, turm.md angeglichen“)
- Messung (`Ausgaben/turm-t2/mess-t4b-lauf.ps1` → `mess-t4b.txt`, CPU 8 %, Discord/League/Epic zu): alle B9/B10-Räume Median 0,5–0,6 ms,
  getrimmt (5 %) 0,52–0,60 ms = 0.5.1 Hauptspiel (0,5–0,6 / 0,55–0,63). Mittel/längstes Bild nur Headless-Stalls (B9/B10 9,5–13,0 / 236–303 ms,
  0.5.1 8,2–8,8 / 174–206 ms). B9 A+B+C+q2: Median 0,6, 0× Neubacken. B10 Bruch (12 Stücke, 1,7 ms) + Drift jedes Bild
  (riftPose Ø 0,09 ms): Median 0,6, getrimmt 0,63, 0× Neubacken, 0 neue Bilder. Vorbacken 12–19 + 14–29 ms, erstes Bild 0× neu gebacken.
  Speicher 21,0–29,8 MB + Cache 0,2–13,2 MB (Rissplattform nach Bruch 13,2). E93: Testfigur stirbt nach ~170 Bildern (Gegner 0 am Ende).
- Bot (`probe-t4b-lauf.ps1` → `probe-t4b.txt`, 6 Klassen × 8 Räume): 0× im Hindernis/Graben/Abgrund, blockiert ≤ 1 s;
  längste Verdeckung ≤ 6 s außer Krieger zahnradring 6,2 s (kontrollraum 5,5–5,9 s). Kills im Mittel B6 11,5 → B7 8,9 → B8 5,5 → B9 3,3 → B10 2,8.
  Durchlässe in bruchstueckringe bis 4 (Krieger), Bestienmeister-Begleiter >650 px bis 5 (wie in 4a).
- Tests tower, obstacles, worlds 124/124. B3-Engstelle 196 px = Regel (Plateau ≥ 180 px), B9-Regel und „Offen für T4“ in turm.md 6e;
  alte Boss-Liste (Teil C) an 6e angeglichen.
- **Nächster Schritt:** Spieltest B6–B10 (Profil „MIMO 0.6 Test“), dann Etappe A Teil 2.

## 0.6 Etappe T2 Teil 4b – 18.12.2026 (Commit „0.6 Etappe T2 Teil 4b: Räume Maschinen und Chaos, Boss-Andockpunkte, Steckbriefe“)
- **B9 zahnrad / B10 risse** (Ebenen 81–100) per Daten: je 3 Räume + Bossarena (maschinenhalle, rissplattform). Neu: terrain console/cog,
  Zahnräder (deco gear, drehen, stehen bei „Effekte reduzieren“), Dampf/Funken (EX_MACHINE), Glimmen der Risse, Klang hiss.
  B10: `rift` → Maler erzeugt Fragmente/Stege/Randring/Bruchstücke; `riftOpen()`, `riftPose(rot, d)` (Obstacles `pose`+`commit`), 0× Neubacken.
- Andockpunkte T4: B1 basaltinsel-1..8; B2 ruine-1..4 (±480 statt ±560), Gezeiten becomes [water, rock]; B3 Risse x ±570, Sockel
  swallowedBy, Säulen 5–8 x ±860; B5 Laternen lit + setLit/isLit; B9 Schiene/Kolben/Bänder/Sockel/Arme. **Regel B9:** bei A+B+C
  höchstens 1 Querkolben (sonst Tasche, Test-Gegenprobe).
- 0b Lava-Warnung verstärkt (overTrench 0,55/8/0,9 + helle Mittellinie); 0c getrimmter Mittelwert (57/60) in tower UND obstacles;
  0d B8 Tuch #3c4860 (art-director: ok). Steckbriefe in docs/turm-bosse-ideen.md (Runde 2), turm.md 6d/6e.
- Tests 140/140 (tower, obstacles, polish, game, patchnotes), neue Zustandstests B9/B10/B3/B2/B5/B1. Format 21 unverändert.
- Bilder: `Ausgaben/turm-t2/t4b-b9/b10-kontaktbogen.png`, `-ausschnitte-1zu1.png`, `t4b-b9-kolben-zustaende.png`, `t4b-b10-bruch-drift.png`,
  `t4b-b2-b3-b5-zustaende.png`, `t4b-lava-warnung-vorher-nachher.png`, Bildfolgen `t4b/neu-b9/b10-bildfolge.png`. Werkzeuge t4b-gen.js, t4b-compose-gen.js, t4b-zustaende.run.js.
  boss-designer-Hinweise für T4: B2 Fels an gezeit-1/5 lässt nur ~52 px zum Ruinenpfeiler; B10 Lücke Mitte–Keil 140 (Stege 260);
  B9 Bänder während Kolbenwarnung anhalten, Arme relativ zur Boss-x; Glimmen folgt der Drift noch nicht (code-pruefer).

## 0.6 Etappe T2 Teil 4a – 18.12.2026 (Commit „0.6 Etappe T2 Teil 4a: Räume Eis, Gift, Licht; Regel für Setzstücke“)
- **Setzstück-Regel neu** (technik.md Abschnitt 3): Flächen ≥ 0,04 Y unter Hindernis-Oberseite, nur `glint`/`flame` heller (≤ 15 % Fläche,
  Y ≤ 200, nie Warnfarbe); nie Schatten/Höhe/kräftige Kontur (Test fängt shadowBlur ab, zeichnet jede Art über `roomPainter.drawProp`,
  2 Seeds). `PROP_SCALE` 1,5 → 2,1, Props an den Rand verschoben. Embleme per `vibe.wear` blass/ausradiert + Gebrauchsspur (IDs bleiben).
  B4 Spulen/Hindernisse heller (Kupfer bleibt), B5 Mondfleck 0,05, B3 Spitzhacken-Griff. B2-`props.lit` NICHT erhöht (Regel-Grenze).
- **B6 frost / B7 sporen / B8 sonne** (Ebenen 51–80) nur per Daten: je 3 Räume + Bossarena (IDs/Andockpunkte für T4 in towerRooms.js).
  Neue Hindernisse `ice`/`barrel`/`pipe`/`altar` (terrain.js), 11 neue Prop-Arten, Wetter `feather`, Klang crack/bubble/bell (B8 Chor = drone).
  Rohrhalle/Treppenhof: Riegel als 240-px-Stücke mit 200-px-Lücken; Fässer paarweise; Eisblöcke ×0,75.
- Bot (`probe-t4a.js`/`probe-t4a-nach.js`): 0× im Hindernis/Graben, blockiert ≤ 1 s; längste Verdeckung ≤ 6 s außer eisflaeche
  (Bestienmeister 8,4 s, Einzellauf; übrige Klassen 3,1–6,0). Kills B6 ~17 / B7 ~10 / B8 ≤ 7 je Raum – Abfall setzt B1→B5 fort.
- Messung (`mess-t4a-lauf.ps1` → `mess-t4a.txt`, Discord/Riot geschlossen, CPU 5 %): Median 0,5–0,6 ms in allen B6–B8-Räumen (= 0.5.1);
  Vorbacken 12–17 ms + 12–22 ms, erstes Bild danach 0× neu gebacken; Speicher 21,0–25,5 MB + Cache 0,1–3,4 MB.
- Tests (tower, obstacles, polish, game, patchnotes): 132/133; tower-Leistungstest „≤ 12 ms“ wackelt (12,38 / 12,52 / grün) –
  Mittel über 60 Bilder, ein Headless-Aussetzer ≈ +4 ms. Vorschlag an Nutzer: Median statt Mittel (nicht umgesetzt). Format 21.
- Bilder: `Ausgaben/turm-t2/t4a-b6…b8-kontaktbogen.png`, `-ausschnitte-1zu1.png`, `-bildfolge.png`, `t4a-regel-b1…b5-vorher-nachher(-2).png`,
  `-ausschnitte-1zu1.png`; Werkzeuge `t4a-gen.js`, `t4a-compose-gen.js`, `mess-t4a-teile.js`.
- **Nächster Schritt:** Spieltest B6–B8 (Profil „MIMO 0.6 Test“), dann **T2 Teil 4b = B9, B10** mit denselben Mitteln (nur Daten).

## 0.6 Etappe T2 Teil 3c – 18.12.2026 (Commit „0.6 Etappe T2 Teil 3c: lebendige Räume für Wasser, Erde, Blitz, Schatten“)
- **Vibe aus 3b nur per Daten auf B2–B5** (`look.vibe` + `ambience` in towerRooms.js, ein Maler/ein Audiosystem). Neue Daten-Schlüssel:
  `growth` (Algen/Moos an Hindernissen), `curb` (Steinrand der Becken, innerhalb der Kollision), `drift`/`ripple` (Kaustik treibt,
  Tropfen-Ringe), `motes` (Glühwürmchen in Lichtinseln), `fog` (Nebel in `renderLit`, unter Warnungen/Gegnern), `islandsLit` (B5:
  Lichtinseln nach der Abdunklung), `events.kinds` (drip/sparks/dust), `copper`. Neue Gelände-Bilder: Spule (Kupfer/Patina/Isolator),
  Laterne mit Glaskäfig + `hot`-Glühbild. 14 neue Prop-Arten (B2 net/shells/barrel/algae, B3 rootTangle/mushrooms/pickaxe/cart,
  B4 wireCoil/burntCoil/scorch, B5 candles/cobweb/brokenLantern), 7–9 je Raum, 2–3 Lichtinseln. Klang: `wash` (Rauschen/Wind),
  `AMB_CALLS` drip/creak/thunder (+hammer), `far`. Details technik.md Abschnitt 3.
- Kann-Punkte umgesetzt: B1 Mitte `vary` 0,09; B2 heller Steinrand; B3 Wurzelwand oliv statt senf; B5 Boden heller, Laterne 0,28.
  Wurzelwall-Wände zweigeteilt (Lücke 224 px) → längste Verdeckung 8–12 s → 3–6 s.
- Bot (`probe-t3.js` → `probe-t3c.txt`, 6 Klassen × 20 Räume): niemand blockiert/im Graben; einzig Krieger 8 Bilder „im Hindernis“
  = Sprung (leap) über eine Spule, landet frei (gewollt). Kills gesamt 2722 → 2799.
- Messung (`mess-t3c-lauf.ps1` → `mess-t3c.txt`): Median 0,5–0,7 ms in allen Räumen; 0×neu gebacken; Speicher 21,0–23,2 MB + Cache
  0,1–15 MB. Mittel/längstes Bild von Headless-Stalls bestimmt; 0.5.1 im selben Lauf 8,2–15,7 ms / 174–402 ms, 0.6 Hauptspiel 10,5–14,3 / 286–380.
- Tests 130/131 (tower, obstacles, polish, game, patchnotes): rot nur der Leistungstest tower „≤ 12 ms“ (13,4–14,4 ms) – Bilder 0,4–0,5 ms,
  Mittel nur durch 3 Headless-Aussetzer à ~260 ms (`Ausgaben/turm-t2/diag-turmtest.js`), Rechner voll (League, Discord, Epic, 41 % CPU).
  Vorher im selben Stand 131/131. Vor „Patch hochladen“ bei freiem Rechner wiederholen. Format 21.
- Bilder: `Ausgaben/turm-t2/t3c-b2…b5-vorher-nachher(-2).png`, `-ausschnitte-1zu1.png`, `t3c/nachher-b2…b5-bildfolge.png`.
- Kann-Punkte art-director offen: mehr/hellere Props in B2/B4 (Testregel „0,04 unter dunkelster Hindernis-Oberseite“ begrenzt), Spitzhacken-Griff B3.
- **Nächster Schritt:** Spieltest B1–B5 (Profil „MIMO 0.6 Test“), dann **T2 Teil 4 = B6–B10** mit denselben Mitteln (nur Daten).

## 0.6 Etappe T2 Teil 3b – 18.12.2026 (Commit „0.6 Etappe T2 Teil 3b: Vibe-Probe B1 – Hindernisse, Setzstücke, Bewegung, Licht, Klangkulisse“)
- **Nur B1 (glut)** hat `look.vibe`; ohne vibe malt `roomPainter.js` unverändert (B2–B5 geprüft im Test). Details: technik.md Abschnitt 3
  „Lebendiger Raum“ und „Klangkulisse“.
- Hindernisse als Gegenstände (Becken mit Glutbild `hot`, Säulen mit Bruchkante, Felsen mit 4–5 Facetten), Schatten in eine Lichtrichtung.
  Setzstücke aus Daten (`props`, 11 je Raum, `PROP_SCALE` 1,5, vor der Stimmungsebene gebacken), Lichtinseln (`lights`, alpha ≤ 0,22),
  dunkle Ecken, `mood` je Raum. Bewegung zustandslos aus der Zeit: Lavafluss, Blasen, Glutflackern, Lichtpuls, Funkenregen/Staub alle ~9 s;
  Asche/Funken weichen dem Spieler aus (`avoid`). „Effekte reduzieren“ = Effektqualität Niedrig oder prefers-reduced-motion (`setCalm`).
- Klangkulisse (Web Audio, Gruppe `ambient`, Regler „Umgebung“ = `ambientVolume` 0,3, kein Formatwechsel): Grollen, Knistern, ferne
  Hammerschläge, Klang beim Betreten; leiser in der Pause.
- `prepare()` backt beim Raumwechsel vor (13–17 ms, erstes Bild danach backt nicht mehr); Lava-Glut in halber Auflösung →
  Gelände-Cache Schmiede allein 4,6 MB, im Lauf B1 8,7 MB (vorher 12,3 MB).
- Messung in Einzelteilen (`Ausgaben/turm-t2/mess-t3b-teile.js` → `mess-t3b-teile/*.js`, je Aufruf `shot.ps1 -TimeoutSec 180 -Log`,
  Ergebnis `mess-t3b-ergebnis.txt`, ganzer Lauf ~3,5 min). Hauptspiel 0.6 = 0.5.1 (Mittel 7,6–8,0 gegen 7,6–8,5 ms, längstes Bild
  162–210 gegen 172–202 ms im selben Lauf). Lange Bilder sind Headless-Stalls (gleich oft in 0.5.1, nicht vom Nachfüllen).
  Ring Mittel 13,2–13,9, Schmiede 12,8–15,1, unveränderte Flut-Räume 12,4–13,0, Wurzel ~9,5 (Launcher Epic/Riot liefen).
- Tests 279/279 (tower, obstacles, polish, game, patchnotes, save, release, controls, title, slots). Format 21.
- Bilder: `Ausgaben/turm-t2/t3b-b1-vorher-nachher.png`, `t3b-b1-ausschnitte-{ring,schmiede}-1zu1.png`, `t3b/nachher-bildfolge.png`.
- Vorschläge boss-designer für T4 (Pyrkarun): Schlacke → Lava, Becken/Kohle → Glutfelder, Eimer als Konter, Barren schmelzen,
  Ketten als Ankündigung, Amboss zerschlagbar (bewusst noch keine `reactsTo`-Marke angelegt).
- **Nächster Schritt:** Nutzer beurteilt B1 im Spiel (Profil „MIMO 0.6 Test“), danach Ausrollen auf B2–B5.
- **Teststand „alles frei“ (18.12., kein Code geändert):** Profil „MIMO 0.6 Test“ **Platz 3** (Magier St. 100, Prestige 10, MIMO +10,
  100 Mio. Glüglü, alle 7 Welten offen über Sturmgipfel-Bestwelle 30, Turm offen, 3 Versuche, Turm-Bestwert Ebene 100 für alle 6 Klassen –
  der Bestwert liegt im Gerätestand und gilt damit für alle Plätze des Profils; Meisterschaft aller 6 Klassen). Das Spiel kennt keine Wahl der Start-Ebene: Jeder Lauf
  beginnt auf Ebene 1 (Nutzer: „nur Bestwerte“). Klasse ist je Platz fest. Skripte/Sicherung: `Ausgaben/teststand-0.6-alles/`
  (`erzeugen.ps1 -Platz N` schreibt nur in leere Plätze, `pruefen.js`), Export `Ausgaben/teststand-0.6-alles-magier.mbsave`.

## 0.6 Etappe T2 Teil 3 – 18.12.2026 (Commit „0.6 Etappe T2 Teil 3: Räume Wasser, Erde, Blitz, Schatten; Gelände-Ebene; Maler verfeinert“)
- **Weg B bleibt** (Nutzer 18.12.): Weg A samt `setFloorStyle`, `assets/turm/` (boden.webp, HERKUNFT.md) entfernt – kein KI-Inhalt im Spiel;
  Referenz nur lokal in `Ausgaben/turm-t2/referenz/`. Roadmap-Punkt „KI-Inhalte angeben“ gilt nur, falls später KI-Inhalt ins Spiel kommt.
- **Maler** (`roomPainter.js`, ein Maler, nur Daten je Bereich, `look.floor` in towerRooms.js): rekursiv geteilte Platten, ruhige Mitte →
  kleine Bruchstücke am Rand, Tonvariation, Fasen, feine Risse, Brocken, Lichtverlauf; Lava-Schein sehr dezent (§15: Y 44,9 %).
- **Zwei Ebenen:** Boden/Deko einmal gebacken (`stats.bakes`), Gelände je Frame aus LRU-Cache je Bereich (≤ 64 Bilder/40 MB, Schlüssel =
  Form ohne Position). `scene.markDef(id)` liefert vorgewärmte Defs für T4 (`becomes`). `renderLit` nach der Abdunklung (B5).
- **Räume B2–B5** (flut/wurzel/donner/nacht, je 3 + Bossarena mit IDs für T4: Gezeiten-Flächen, Säulen/Wurzelsockel, 6 Spulen, Laternen).
  Neue Gelände-Arten: Wasser/Abgrund (Graben), Spule/Laterne/Wurzel/Thron (fest). Neue Einstellung `flashes` („Blitze …“, kein Formatwechsel).
- Tests: 369/369 (tower, obstacles, worlds, enemies, allies, abilities, game, polish, patchnotes, save, release, slots). Format 21.
  Erreichbarkeitstest prüft jetzt auch Radius 12 (Loch zwischen drei Felsen der Geröllhalde war darüber aufgefallen, behoben).
- Messung (Launcher liefen): Median 0,4–0,6 ms je Bild in allen Räumen wie 0.5.1; Mittel 9–14 ms durch Headless-Stalls (~1 je 22 Bilder,
  gleich oft wie 0.5.1, Mittel 8,7). Geländewechsel 10×/s: 0× neu gebacken, längstes Bild 340 ms (Stall, nicht Gelände). Speicher je Raum
  20,8–22,9 MB + Cache 0,1–12,3 MB. Leistungstests (12 ms) schwanken bei laufenden Launchern um die Grenze.
- Bilder: `Ausgaben/turm-t2/t3-b1-vorher-nachher.png`, `t3-b2…b5-kontaktbogen.png`, `t3-b*-ausschnitte-1zu1.png`; Skripte `t3-gen.js`,
  `mess-t3.js`, `probe-t3.js` (Ergebnis `probe-t3.txt`), `stuck-bot-t3.js`.
- Offen für T4: Plateau-Risse bei x ±420 liegen nur 40–46 px neben Säulen/Sockeln – wenn sie zu Abgründen werden, anpassen.
- **Nächster Schritt:** Spieltest des Nutzers B1–B5 (Profil „MIMO 0.6 Test“), dann T2 Teil 4 = B6–B10.

## 0.6 Etappe T2 Teil 2 – 18.12.2026 (Commit „0.6 Etappe T2 Teil 2: Gelände-Arten, neuer Raum-Look B1 (Stilprobe)“)
- **Gelände-Arten** (`js/data/terrain.js`): fest (blockt Laufen + Geschosse), Graben/Lava (blockt nur Laufen), Deko. `obstacles.js`
  mit Polygonen (Chaikin-Glättung nur in `G.terrain.smooth`), `add/remove/move` zur Laufzeit (Plätze wiederverwendet, `onChange` in
  main.js schiebt Spieler/Gegner/Diener/Beute heraus), `decaySide` (Umgehungsseite nach 1 s ohne Kontakt vergessen), `overTrench`.
  Warnkreise/-streifen/-kegel über Lava: dunkle Unterlage + Kontur (`artStyle.warn.overTrench`).
- **Raum-Look B1** (`roomPainter.js` neu): zwei Wege umschaltbar über `G.roomPainter.setFloorStyle('texture'|'painted')` – Weg A Textur
  `assets/turm/b1/boden.webp` (Herkunft `assets/turm/HERKUNFT.md`, KI-Referenz des Nutzers), Weg B Voronoi per Code. Boden + Stimmung +
  Deko + Runen + Beckenlicht werden in EIN geteiltes Bild gebacken (Leistung; neu bei Raum-/Stil-/Gelände-Wechsel, `release()` beim Verlassen).
- B1-Daten neu (daten-designer), Engstellen nach balance-analyst angepasst. Format 21 (speicher-waechter bestätigt).
- Leistung 0b: 0.5.1 und 0.6 im Hauptspiel gleich schnell (Unterschied < Streuung); Anstieg seit 9,3 ms = Rechner (Hintergrundprogramme).
- Bilder: `Ausgaben/turm-t2/t2b-*.png`, alte Stände in `Ausgaben/turm-t2/vorher-teil1/`; Skripte `bilder-wege.js`, `probe-klassen.js`.
- art-director empfiehlt Weg B (Sollte: Fugen in der Mitte ~30–40 % schwächer, Zellgrößen variieren, Hindernisse ~10 % heller);
  offen: Lava-Helligkeit gegen §15 messen. code-pruefer: keine Muss-Funde.
- **Nächster Schritt:** Nutzer wählt Weg A oder B → der andere Weg samt `setFloorStyle` wird entfernt (bei A: Werkzeug/Prompt in
  HERKUNFT.md nachtragen). Dann T2 Teil 3 = B2–B5.

## 0.6 Etappe T2 Teil 1 – 17.12.2026 (Commit „0.6 Etappe T2 Teil 1: Hindernis-System, Raum-Grundgerüst, Bereich Feuer“)
- **Etappe-A-Entscheidungen** (Nutzer 17.12.: „Ja, so übernehmen“) in `docs/technik.md` 10 eingetragen. A Teil 2 wird nach T2 gebaut;
  SAC-Spielertest des Nutzers weiter offen.
- **Hindernis-System** `js/systems/obstacles.js` (Kreis/Rechteck, Raster 128 px, keine Allokation im Loop), Daten `js/data/towerRooms.js`
  (B1 „glut“: Kohlebecken-Ring, Plattenflure, Säulenhalle, Bossarena Schmiede), Zeichnen `js/world/roomPainter.js` + drawKit
  (`wall`, `wallShadow`, `lightShaft`). Raum = Weltgrenze (`world.setSize`, Kamera mit Rand); `tower.roomOf(n)` wählt Variante.
  Ohne Raumdaten (B2–B10, Hauptspiel) bleibt alles wie bisher (Test: 0 Abfragen in 600 Ticks).
- Gegner: Umlenken an Hindernissen (Seite pro Hindernis, Rechteck über kürzeren Eckweg), Fortschrittsmessung zum Ziel; eingeklemmt 1,2 s
  bzw. Umweg ohne Fortschritt 4 s → kurzer Durchlass (1 s). Fernkämpfer ohne Sicht rücken nach, schießen nur mit Sicht.
- Nicht gespeichert (Format 21, speicher-waechter bestätigt). Tests: neue Seite `obstacles` (22), `tower` erweitert.
- Lokal: Bilder/Proben `Ausgaben/turm-t2/` (Kontaktbogen, Klassen-Probe `probe-klassen.txt`).
- **Offene Soll-Punkte art-director** (nicht umgesetzt): Säulen-Oberkante heller (~#6a5470), Kohlebecken-Kern größer/heller,
  Boden-Runen α 0,35–0,4, Lichtstrahl-Rand weicher, Bossarena-Sockel mit Glutspalt/Funken, Plattenflur-Schattenkante.
- **Nächster Schritt:** Spieltest des Nutzers in B1 (nur „MIMO 0.6 Test“ mit `--profil`), dann T2 Teil 2 (B2–B10-Räume);
  danach Etappe A Teil 2.

## 0.6 Etappe A Teil 1 – 17.12.2026 (Commit „0.6 Etappe A Teil 1: Machbarkeitsprobe Auto-Update (Konzept)“)
- **T1 abgenommen** (Spieltest Teil 2: „das passt so“).
- **Probe Auto-Update der Spieldateien: machbar.** Konzept + Ergebnistabelle in `docs/technik.md` 10, „Auto-Update der Spieldateien
  (Konzept …)“. Kurz: localStorage/Sicherungen sind ordnerunabhängig (Ursprung `file://`, mit Kopie des Test-Profils belegt); in
  `desktop/main.js` hängt alles an `GAME_DIR` (fremde Datei außerhalb → blockiert, im Ordner → Brücke verweigert); gepackte `MIMO.exe`
  lädt mit SAC an aus `<userData>\Spiel\…`; Updater-Probe (lokaler Server) besteht alle Fehlerfälle inkl. Strom weg und Rückfall.
- **Kein Spielcode geändert**, nichts im Release-Weg, `publish.ps1` unverändert. Probe-Code nur Scratchpad + lokal `Ausgaben/a-probe/`
  (SAC-Anleitung `LIESMICH.txt`, `sac-main.js`, `updater-probe.js`, Textentwürfe redakteur `texte-entwurf.md`).
- **Befund nebenbei:** CodeIntegrity sperrt gelegentlich den ersten Start von `electron.exe` (Ereignis 3077, 08./09./17.12. je 1×),
  der zweite Start läuft – unabhängig vom Auto-Update; vor 0.6-Release beobachten.
- Für Teil 2 verbindlich: Liste code-pruefer (7 Punkte) + Nachprüfung speicher-waechter (`maxFormat` melden, „bereit“ nach `title.open()`,
  Lücke A `writeBackup` ohne Formatprüfung) – beides im Konzept.
- `%LOCALAPPDATA%\MIMO-SAC-Probe` stammt aus meinem lokalen SAC-Lauf (kann gelöscht werden).
- **Nächster Schritt:** SAC-Spielertest des Nutzers (`Ausgaben/a-probe/LIESMICH.txt`) + Entscheidungen 1–7 im Konzept, dann T2
  (Bau Etappe A Teil 2 zwischen T2 und T3).

## 0.6 Etappe T1 Teil 2 – 15.12.2026 (Commit „0.6 Etappe T1 Teil 2: Turm spielbar (Kurve, Ebenen, Übersicht, Rast)“)
- **Lauf-ID entschieden:** Variante 1, streng (turm.md 6a/6i, Kopf von `js/systems/tower.js`). GLOBAL_FORMAT 1, Speicherformat 21.
- **Nacharbeiten Teil 1:** Speicher voll + Abbrechen → nichts geschrieben, Titel (`window.location.reload()`); Desktop schreibt die
  Vorsicherungsdatei aus dem Rohtext ('file' nur bei exakt gleichem Inhalt); `saveManager.saveBoth()` (Gerät zuerst, dann Platz) für
  Start/Rast/Rast verlassen, Rückrollen bei Fehlschlag (`lastError`, `failedRunId`, `saved`); Rückfrage bei Rast-Lauf in anderem Platz;
  monotone Uhr (`clock`) hinter lastSeen; `isGameUrl` Laufwerksbuchstabe ohne Groß-/Kleinschreibung.
- **Zwei Tabs:** `_saveGlobal` ruft vor jedem Schreiben `mergeGlobal(gespeichert)` der Systeme auf (Turm: Versuche Minimum, offene
  fremde Lauf-ID bleibt, selbst beendete IDs `_ended` nie wieder). Grenze: zwei gleichzeitig *aktive* Läufe in zwei Tabs → der zuletzt
  schreibende gewinnt.
- **Kurve** `js/data/tower.js` (`curve`, `difficulties` 2/3 nicht wählbar, `zones` mit geliehenen Gegnern „bis T3/T4“, `rules.floor`).
  **Ebenen** über `waves` (`mode 'floor'`, `enterFloors/nextFloor/idle/leaveFloors`, `composeFrom`, `scalingFor(wave, worldDef)`,
  Überzeit `enemySystem.overtime`), geliehene Bosse `{ borrowed: true }` (keine Trophäe/Erstsieg/Freischaltung, Kategorie 'tower',
  Meisterschaft ruht). Ablauf/Sperren in `main.js` Block „Turm: Ablauf“ (`towerPlace`, `towerLock`, `canOpenAs`). Übersicht/Rast/
  Ergebnis `js/ui/towerMenu.js`, Zugang HUD 🗼 (nur Übersicht) + Weltkarte, Aufgeben im Pausenmenü.
- **Tests:** tower 35; Sammellauf der betroffenen Seiten grün außer worlds-Leistungstest „Spielgefühl auf Hoch“ (13–14 ms > 12 ms,
  Rechnerlast wie 09.12.; Hauptspiel-Zeichenpfad unverändert) → vor „Patch hochladen“ bei ruhigem Rechner wiederholen.
- **Bilder:** `Ausgaben/turm-t1/1…7*.png` (Skript `bilder.js` über `Ausgaben/messung/shot.ps1`). **Teststand:**
  `Ausgaben/teststand-0.6-turm.mbsave` (Magier Stufe 100, Aeryx besiegt, Turm offen, 3 Versuche).
- **Bot-Probe:** `Ausgaben/messung/bot-0.6/tb1.js` + `runt.ps1` → `out-turm/`. Magier direkt nach Aeryx (Profil C): tot auf Ebene 20
  (Boss), Ebenen 13–32 s aktiv. Voll-MIMO-Teststand: alle 100 Ebenen. Auswertung balance-analyst im Bericht.
- Weiter gilt: `patch/0.6` bis zum Release nur über „MIMO 0.6 Test“.
- **Nächster Schritt:** Spieltest des Nutzers (Teststand oben), dann A-Probe.
- **Spieltest T1 Teil 2 abgenommen** (Nutzer, 17.12.2026: „das passt so“) – Ebenenlänge und Rast-Rand bleiben, wie sie sind.

## 0.6 Etappe T1 Teil 1 – 13.12.2026 (Commit „0.6 Etappe T1 Teil 1: Schutz der Spielstände, Speicher-Grundgerüst Turm“)
- **Etappe S abgenommen** (Spieltest „alles gut so“), Krieger unverändert, T7-Eingang in `docs/balance-befund-0.6.md` „Abnahme Etappe S“.
  Mess-Bot gesichert: `Ausgaben/messung/bot-0.6/` (+ `LIESMICH.txt`). Waldläufer-Patchnote berichtigt („etwa 50–110 %“, „zu den stärksten“).
- **Schutz zwei Linien:** `slots.ensurePre06Backup(slot)` legt vor dem ersten Schreiben je Platz den Rohtext (Format ≤ 19) unter
  `pre06Key` ab (`magierballerung.save[.N].pre06`, nie überschrieben; pre04 unberührt). Aufrufe: `playSlot` (Speicher voll → hold +
  Datei-Angebot des betroffenen Platzes) und `slots._withPre06` vor jedem Verwaltungs-Schreiben (Fehlschlag → Rücknahme).
  Desktop: `Sicherungen/platz-N.vor-0.6.mbsave` über IPC `mimo:backup-once` (nur wenn fehlt). Spielstand-Verwaltung: Zeile
  „Sicherung von vor 0.6“ mit Exportieren. Höheres Format nie still ersetzt (`saveManager._backupIsNewer`, `slots._backup`,
  `G.SaveFormat.versionOf`). Meldung neueres Format mit Update-Hinweis. `datenschutz.html` Abschnitt 5 ergänzt.
- **Slice `tower`** (`js/systems/tower.js`, Werte `js/data/tower.js` nur `rules`), Format **21** (Migration 20 → 21: `{ v: 1, unlocked }`).
  Platzteil + Gerätestand (`attempts`, `lastSeen`, `best`, `runId`, `runSeq`); Zusammenführen: Versuche = Minimum (beide aufgeladen),
  lastSeen/Bestwerte = Maximum, `applyGlobal(null)` mit Platzkopie. Lauf lebt nach dem Laden nur in der Rast mit offener Geräte-ID und
  nicht älterem `seq`. Nichts sichtbar, noch kein Aufrufer für Start/Rast (T1 Teil 2).
- **Tests:** neu `tests/tower.test.html` (19), Fixture `tests/fixtures/save-v0.5.1.js` (Format 19, aus `save-v0.4.js` mit der geholten
  0.5.1 erzeugt – nie ändern). `save`, `release`, `slots`, `title` ergänzt. Gegenprobe 0.5.1: lehnt Format 21 ab (Platz gesperrt,
  nichts geschrieben), importiert die Vorsicherung in einen freien Platz (Format 19, spielbar).
- **Desktop-Probe** (Kopie von `%APPDATA%\MIMO` im Scratchpad): Vorsicherung = Rohtext, `platz-1.vor-0.6.mbsave` Format 19,
  echter Ordner vorher/nachher gleich (163 Dateien, Hash, Zeiten). Fund: `desktop/main.js isGameUrl` vergleicht `file:///c:` ≠
  `file:///C:` → Start mit kleinem Laufwerksbuchstaben sperrt die Brücke (Sicherungsdateien still aus). Nur gemeldet.
- **Offen – Entscheidung des Nutzers:** Lauf-ID bei Gerät ohne Turm-Gerätestand (neues Gerät / 0.5.1 schreibt den Gerätestand ohne
  `tower`) → zurzeit streng nach turm.md (Rast-Lauf tot). Wahl siehe Bericht.
- Weiter gilt: `patch/0.6` bis zum Release nur über „MIMO 0.6 Test“.
- **Nächster Schritt:** T1 Teil 2 (Kurve, Ebenen mit geliehenen Gegnern, Übersicht, Rast) nach Entscheidung zur Lauf-ID.
## 0.6 Etappe S Teil 2b – 13.12.2026 (Commit „0.6 Etappe S Teil 2b: Mess-Bot mit Schlussstein, Klassen-Balance“)
- **Test-Verknüpfung „MIMO 0.6 Test“** (Desktop): `desktop\verknuepfung-erstellen.ps1 -Test` → ungepackte Version, ohne Konsole,
  `--profil=C:\Users\malte\AppData\Local\MIMO-Test`. Geprüft: `%APPDATA%\MIMO` vorher/nachher identisch (163 Dateien, SHA-256, neueste
  Änderung 09.12.2026 23:34). Alte „MIMO.lnk“ (Desktop + Startmenü) zeigt auf einen gelöschten WinRAR-Temp-Ordner (nicht auf patch/0.6).
  **Bis T1: patch/0.6 nie mit echtem Profil** – kein `npm start`, kein `desktop\dist\win-unpacked\MIMO.exe` (dort wirkt `--profil` nicht),
  keine Test-Exporte/`MIMO-Test\Sicherungen` (Format 20) in die 0.5.1. `docs/technik.md` Abschnitt 10/11.
- **Mess-Bot `mb5.js`** (gesichert in `Ausgaben/messung/bot-0.6/` mit `LIESMICH.txt`; `runk.ps1` Warteschlange, `agg5.ps1`, `aggq.ps1`):
  Ebene 6 wählbar (Schlussstein oder Ultimative), Schaden nach Quelle + Treffer je Salve, **zählt jetzt Dauerschaden** (S1/S2 nie – Fund
  code-pruefer). Klassenvergleich mit der stärksten Ebene-6-Wahl. Ein Job dauert Sekunden.
- **Waldläufer geändert** (Ursache: Grundangriff 80–95 % des Boss-Schadens, beide Pfeile treffen den Boss, Krit 86 % × 4,26 durch
  Klasse + Ausrüstung): Pfeilschuss Rang 3 „Mehr Reichweite (+120)“ statt „Zwei Pfeile“, Krit-Faktor 2,2 → 1,6, Grundschaden 10 → 9,
  Merkmal „Hohe Krit-Chance (35 %)“. Vorher Sturm 30/Aeryx/Wächter +51…+110 %, nachher +15,4 % (Grenze, Rauschen) / +3 % / +10 %.
  Patchnotes Balance (CHANGELOG + patchnotes.js). Tests `abilities`/`game` lesen Werte aus den Daten.
- **Nicht geändert:** Krieger (mit Duellant Sturm 30 −7 %, Aeryx −3 % → Entscheidung 3 greift nicht; neu: Wächter +19 %, MIMO +48/+55 %;
  gemessene Variante Duellant ×1,3 + Klingenwelle 1,3 erfüllt die Regel – Nutzer entscheidet), Magier, Nekromant (Wächter/MIMO −29…−39 %),
  Bestienzähmer (Aeryx +23 %), Geistfüchsin (Wächter −32 %, nach Spieltest). Alles in `docs/balance-befund-0.6.md` „Ergebnis S Teil 2b“.
- Entscheidungen 13.12. eingetragen (Variante 1, M2-Nachzahlung, Randfall hinnehmen, Stufe III Siegel ×3 / ilvl +90).
- **Nächster Schritt:** Spieltest des Nutzers über „MIMO 0.6 Test“ (Waldläufer + Krieger je 10 min Sturmgipfel; M2-Prämie mit
  `Ausgaben/teststand-0.6-mimo-welle19-praemie.mbsave` inkl. Prestige-Probe), Entscheidung Krieger-Variante, danach **T1**.

## 0.6 Etappe S Teil 2 – 10.12.2026 (Commit „0.6 Etappe S Teil 2: MIMO-Beute (Klassen-Balance offen)“)
- **M1:** MIMO-Gegenstandsstufe = 18 + 4·Welle (`worlds.js` `rewards.itemLevelPerWave`, `waves.js` `scalingFor`); andere Welten unverändert.
- **M2:** einmalige Wellen-Prämie (`rewards.wavePrize`: ab Welle 20 alle 10, MIMO-Teil + Welle × 1.500 Glüglü, direkt ins Inventar, Banner),
  `WorldSystem.claimWavePrizes` aus `onWaveComplete`; Speicherfeld `worlds.prizeWaves`, **Format 20** (Migration 19 → 20). Bleibt bei
  Prestige (`worlds.reset({ keepPrizes: true })`) und „Zurücksetzen“ (`saveManager._resetSystems(opts)`); Import/neuer Platz eigene Werte.
  Bestand: offene Prämien ≤ abgeschlossener Welle werden beim nächsten MIMO-Wellenabschluss nachgezahlt. Weltkarte zeigt Zeile „Wellen-Prämie“.
  Bekannter Randfall (speicher-waechter, nur dokumentiert): „Zurücksetzen“ eines gesperrten/kaputten Platzes gibt die Prämien erneut.
- **Klassenwerte NICHT geändert:** Keine Waldläufer-Variante (damage 9/8/7/6, Sturmköcher every 7, Kombinationen) bringt Sturm 30/Aeryx/Wächter
  ins Band; Krieger 36/38 lässt Aeryx bei −18 %. **Messlücke:** Der Bot nimmt nie einen Schlussstein (Talentstufe 6) → Sturmköcher im Bot
  wirkungslos, gilt für alle Klassen. Tabellen in `docs/balance-befund-0.6.md` „Ergebnis S Teil 2“, Nekromant-Diener-Anteil ebenda (Boss 4–14 %).
  Bot/Varianten: Scratchpad `…\s\093950327276\scratchpad\s2` (g-<variante>, runv.ps1, mb3.js; flüchtig), Bot-Grundlage weiter `…\s\241149062654\…\s1-klassen\mb2.js`.
- `docs/turm.md`: Kurve ohne Obergrenze, **Schwierigkeitsstufen II + III** (6b, Startwerte), keine Trophäen + Erstsieg einmalig (6f), Slice `tower`
  mit `tier`/`unlockedTiers`/`best` je Klasse und Stufe/`firstClears`, **Turm-Migration jetzt 20 → 21** (6i), „Schutz zwei Linien“ gilt ab Format 20,
  Prestige-Plan P4 + P1 + P3 + V2/P6 (6l).
- Patchnotes 0.6: M1 (Balance), M2 (Neu). Tests: 286/286 (balance, classes, talents, worlds, items, release, save, patchnotes, slots, quests, mastery, polish).
- Teststand: `Ausgaben/teststand-0.6-mimo-welle19-praemie.mbsave` (Magier, MIMO Welle 19, Prämien leer).
- **Nächster Schritt:** Nutzer entscheidet Waldläufer/Krieger (Optionen im Bericht S2), dann ggf. Werte + Patchnotes; Spieltest des Nutzers;
  danach **T1** (inkl. „Schutz zwei Linien“ für Format ≥ 20 vor dem Release).

## 0.6 Etappe S Teil 1 – erledigt 10.12.2026 (Commit „0.6 Etappe S Teil 1: Balance-Messung und turm.md-Entscheidungen“)
- **docs/turm.md freigegeben:** Teil C alle 14 Empfehlungen, **Frage 5 = echte Figur** (Stufe, Talente, normale Ausrüstung; kein zweiter
  Satz, keine Lauf-Stufe; Turm-Loot ins normale Inventar) + **Lauf-ID im Gerätestand** (T1, mit Test). 6a/6b angepasst, Rest unverändert
  (Stellen mit „Turm-Ausrüstungssatz“/„ilvl 30 + n“ in 6f/6g/6l in T3/T6/T7 angleichen).
- **docs/balance-befund-0.6.md** (kein Spielwert geändert): Kurzfassung + 11 Entscheidungsfragen vorn, dann zwei Teilberichte. Kern:
  Waldläufer +35…+148 % über dem Median (einziger echter Ausreißer), Krieger knapp darunter (Sturm 30/Aeryx −20/−18 %), Nekromant/
  Füchsin in MIMO darunter; Wächter 0/12 für vier Klassen = Bosshärte gegen den Bot. Stufen-Frage: Ausrüstung dominiert, Stufen-Bonus
  nicht ändern, keine Stufen-Kopplung, Kurve 6b behalten (Formel ohne Obergrenze), Turm-Bosse ohne Trophäen. MIMO-Beute M1/M2,
  Prestige P4/P1/P3 + V2/P6.
- Bot: Kopien von `mb.js` (0.5 E, liegt im alten Scratchpad `…\s\772258908928\scratchpad`) als `mb2/mb3/mb4.js` im Scratchpad dieser
  Sitzung (`…\s\241149062654\scratchpad\s1-klassen`, `s1-stufen`; flüchtig). Profile C/D/E siehe Befund.
- **Nächster Schritt:** Nutzer entscheidet die 11 Fragen in `docs/balance-befund-0.6.md` → **S Teil 2** (Werte umsetzen + Nachmessung,
  Patchnotes Balance, Tests `-Only balance,classes`), danach T1.

## 0.6 Etappe 0 – erledigt 10.12.2026 (Commit „0.6 Etappe 0: Bestandsaufnahme und Umsetzungsplan Turm“)
- **Neuer Umfang 0.6** (Plan `docs/patch-0.6-plan.md`, freigegeben 10.12.2026): nur **„Der Turm der 100 Prüfungen“ + Spiel-Balance**
  (inkl. Endspiel/Prestige) + Auto-Update der Spieldateien (Etappe A). Etappen 0, S, T1–T7, A, F. Idee wortgetreu `docs/turm-idee-nutzer.md`.
- Überschrift `## 0.6 (in Arbeit) – Der Turm der 100 Prüfungen` in CHANGELOG.md + `title` in patchnotes.js (Test patchnotes 11/11).
- Roadmap neu geordnet (0.6 Turm + Balance + Auto-Update, 0.7 Visual-Overhaul 1+2 + Steam-Integration + Shopseite + UI-Größe + Kleinkram,
  0.8 Paladin + erster Dungeon, 0.9 Klingentänzerin + Demo, Feinschliff/Beta → 1.0), Klassen-Tabelle, Zeitplan in beschluss-turm-dungeons.md.
  Steamworks-Konto: Nutzer in der Woche ab 14.12.2026.
- **Formatprüfung zwei Linien** (Wegwerf-Probe im Scratchpad, Fixture 0.2 → Format 19 → auf 20 gesetzt, nichts committet; speicher-waechter
  bestätigt): Import `.mbsave` Format 20 in 0.5.1 → abgelehnt („neuere Spielversion (Format 20, unterstützt bis 19)“), nichts geändert.
  Start mit Format 20 im Platz → Status `newer`, Platz gesperrt, kein Autosave/Schließen-Speichern, Sicherung + neuerer Gerätestand
  unberührt, kein `saved` → Desktop schreibt keine Sicherungsdatei. **Einzige Lücke:** zweimal bewusst „Neu beginnen“/Import im gesperrten
  Platz ersetzt die Format-20-Sicherung (localStorage) bzw. `Sicherungen/platz-N.mbsave`. Kein Hotfix nötig; Schutz in T1 (docs/turm.md 6i).
- **npm (desktop/):** 12 Audit-Meldungen (11 mittel, 1 hoch: `tar` 7.5.24 über app-builder-lib/node-gyp; minimatch, rimraf, temp,
  electron-winstaller) – alle nur in der Bauwerkzeug-Kette von electron-builder 26.18.0, nicht im ZIP. `npm audit fix` ändert nichts
  (0 Änderungen möglich), nur `--force` mit Rückstufung auf electron-builder 25 → **nicht gemacht**, bei jedem Release `npm audit` prüfen,
  auf ein electron-builder-Update mit tar ≥ 8.0.2 warten. Installationsskript-Warnung: `allowScripts {"electron-winstaller": false}` in
  desktop/package.json beseitigt sie; Probe-Build: MIMO.exe = electron.exe = `$electronExeSha256` (31AD458E…), aber das Feld landet in
  `resources/app/package.json` im ZIP → zurückgenommen (package.json + Lockfile wieder wie vorher), Vorschlag: mit dem 0.6-Build einbauen.
  Achtung: `npm install-scripts deny … --dry-run` schreibt trotzdem (npm 11.21.3)! `desktop/dist` enthält jetzt den Probe-Build
  (wird von `-DesktopRelease` ohnehin gelöscht und neu gebaut).
- **docs/turm.md** (neu): Teil A Bestandsaufnahme je System (wiederverwenden/erweitern/neu), Teil B Umsetzungsplan 6a–6l (Hardcore +
  Rast, Kurve, Steckbriefe, 40 Gegner, 10 Bosse, Loot/Siegel, Shop, Übersicht, Slice `tower` + Migration 19 → 20, Zeichenhilfen, Risiken,
  Endspiel V1–V3), Teil C 14 Entscheidungsfragen mit Empfehlung. Wichtiger Fund: **kein Hindernis-/Kollisionssystem** vorhanden (T2).
- **Nächster Schritt:** Nutzer beantwortet Teil C von docs/turm.md (Freigabe). Danach Etappe S (Spiel-Balance Hauptspiel) bzw. T1
  (Grundgerüst + Slice tower + Migration 19 → 20 + Schutz zwei Linien). Etappe A: Probe nach T1, Bau zwischen T2 und T3 (Vorschlag).

## 0.6 – begonnen (09.12.2026)
- `$devBranch = 'patch/0.6'` (publish.ps1), `## 0.6 (in Arbeit) – Turm` in CHANGELOG.md + leerer Eintrag in patchnotes.js (Titel „Turm“
  vorläufig nach Roadmap, frei änderbar). `G.VERSION` und `desktop/package.json` bleiben 0.5.1 bis zum Release 0.6.
- Ab jetzt nur noch Desktop-Releases (`-DesktopRelease -Tag v0.6` → Vorabversion → Nutzer testet → `-Promote`). Browser nur Hotfixes
  über `patch/0.5.Z` + `-FetchMain` (CLAUDE.md). `main` = `web-v0.5.1` (1a6318f).
- (erledigt 10.12.2026: Plan 0.6 neu gefasst, siehe oben)
- Offen/Kann: npm 11 warnt „install-scripts not yet covered by allowScripts“ (electron-winstaller, nicht gebraucht) und 12 npm-audit-
  Meldungen in desktop/ (Build-Werkzeuge, nicht im ZIP-Spielcode) – bei 0.6 einmal ansehen. Warnungsbild für download.html: beim
  Nutzer kam keine Windows-Warnung (SAC an), `<figure id="warning-picture" hidden>` bleibt versteckt, Text bleibt.

## 0.5.1 Etappe D – ✔ veröffentlicht 09.12.2026
- Desktop: Release `v0.5.1` (Tag auf e9915b2), Vorabversion vom Nutzer aus dem Netz getestet (SAC an, keine Warnung, Spielstand,
  Verknüpfungen, Rückfrage Beenden) → `-Promote`. Direkt-Link `releases/latest/download/MIMO-windows.zip` liefert 200 (137,2 MB),
  ZIP-SHA-256 f514424974ae431f8ae55e646e7c3d32bbce052a2203a871659972748ca8d271.
- Browser: `-Release -Branch patch/0.5.1 -Tag web-v0.5.1` → main 1a6318f. Live geprüft (Edge headless, frisches Profil, per DevTools-
  Protokoll): G.VERSION 0.5.1, Hinweis-Fenster mit neuem Satz, Knopf `#title-desktop`, download.html/Datenschutz/Impressum 200,
  echter 0.2-Spielstand lädt (Bestienzähmer 30, Welle 18). web-v-Tags stören den Update-Hinweis nicht (`releases/latest` kennt nur
  echte Releases, Vorabversionen/Entwürfe werden ignoriert, desktop/main.js:196).
- Tests alle Seiten 630/630, speicher-waechter OK (Format 19), redakteur OK, code-pruefer OK (publish.ps1-Aufrufe). Etappe C abgenommen.
- `G.VERSION` 0.5.1, Datum 09.12.2026 in patchnotes.js/CHANGELOG.md, Roadmap „Release läuft“. „Ja“ des Nutzers am 09.12.2026.
- Satz auf Wunsch des Nutzers geändert (patchnotes, CHANGELOG, `desktopHint.text`, download.html): „Die Browser-Version bleibt dauerhaft
  spielbar, bekommt aber nur noch Fehlerbehebungen. Neue Inhalte gibt es ab 0.6 nur in der kostenlosen Desktop-Version für Windows.“
- 1. Release-Lauf brach ab (nichts veröffentlicht): Electron 45 hat kein `postinstall` mehr, nach `npm ci` fehlte `electron/dist/electron.exe`.
  Korrektur (Nutzer-„Ja“): `publish.ps1` holt sie per `node node_modules/electron/install.js` nach; Konstante `$electronExeSha256`
  (31AD458E…1B035F32, Electron 45.6.1) – weicht electron.exe ab → Abbruch „Neue Electron-Version …“. Doku technik.md 10. code-pruefer OK.
- Ablauf: Commit „0.5.1: Desktop-Version zum Download“ → `-DesktopRelease -Tag v0.5.1` (Vorabversion) → Nutzer testet ZIP aus dem Netz
  (SAC an) → `-Promote` → ggf. Warnungsbild in download.html → Browser `-Release -Branch patch/0.5.1 -Tag web-v0.5.1` → patch/0.6.

## 0.5.1 Etappe C – vom Nutzer abgenommen (09.12.2026, Commit „0.5.1 Etappe C: Download-Hinweis, Download-Seite, Datenschutz“)
- **Browser-Hinweis** `js/ui/desktopHint.js` (`G.DesktopHint`, nur `G.platform === 'web'`): beim Öffnen des Titels einmal `confirmDialog`
  („Desktop-Version für Windows“, Goldknopf „Desktop-Version“ / „Später“; Handy/Tablet = nur grober Zeiger: „Nur für Windows-PC …“,
  „Weiterspielen“ / „Mehr erfahren“), nicht während eines Umzugs, in iframes (Testseiten) nur über `offer()`. Danach dauerhaft Titel-Knopf
  `#title-desktop` (`data-platform="web"`, Symbol `menuDesktop`, Handy-Rasterzeile `m5` – teilt sie mit `#title-quit` der Desktop-Version)
  → `G.downloadPage` = `download.html` (config.js) im neuen Tab. „Gesehen“ = Feld `desktopHint` im Slice `patchnotes` (fehlt → nicht gesehen,
  true bleibt true, auch über `applyGlobal`; Format 19, speicher-waechter OK). Texte `desktopHint.*` (de.js).
- **`download.html`** (neu): Warum Desktop, großer Knopf **Direkt-Download** `…/releases/latest/download/MIMO-windows.zip`, Schritte (Alle
  extrahieren, C:\Spiele\MIMO, MIMO.exe, Verknüpfungen), Windows-Warnung „Weitere Informationen → Trotzdem ausführen“ + **verstecktes Bild**
  `<figure id="warning-picture" hidden>` → in Etappe D `assets/download-windows-warnung.png` ablegen und `hidden` entfernen; Spielstand
  mitnehmen, neue Version, Entfernen, Systemanforderungen, nur von mimofantasy.de/GitHub, Prüfsumme. Ohne Fremd-Einbindungen.
- **`publish.ps1`:** fester Anhang-Name `$desktopAsset = 'MIMO-windows.zip'` (+ `.sha256.txt`). Lokal bleibt `desktop/dist/MIMO-<SemVer>-windows.zip`;
  vor dem Upload Kopie nach `%TEMP%\mimo-publish\upload-<Tag>\` (Hash-Vergleich); `-Promote` prüft die festen Namen. Direkt-Link liefert 404,
  bis das erste Release freigegeben ist (deshalb Reihenfolge Desktop → `-Promote` → Browser). Doku: technik.md 10, CLAUDE.md (Desktop-Zeile).
- **Datenschutz** neuer Punkt 7 „Desktop-Version“ (Download über GitHub; Update-Abfrage api.github.com, nur IP/Zeit, Kennung „MIMO-Desktop“,
  **keine Programmversion** – im Code geprüft, Plan hatte „Programmversion“ –, abschaltbar, lit. f; lokal %APPDATA%\MIMO; sonst keine
  Verbindungen), Nummern 8–12 verschoben, Satz in Punkt 2 auf „Gerät“ erweitert, Stand 9. Dezember 2026. **Impressum:** Abschnitt „Desktop-Version“.
- Patchnotes 0.5.1: 2 × Neu (Download-Seite, Hinweis im Browser), 1 × Verbesserungen (Datenschutz/Impressum), `short` neu.
- Test „Desktop-Hinweis“ in `title.test` (Symbolzahl Titel jetzt 5). Tests 171/171 (title, game, save, release, controls, i18n, patchnotes, slots).
  Bilder `Ausgaben/0.5.1-c-*.png` (Fenster, Knopf, Handy-Hinweis, Handy-Titel, download.html Desktop/schmal je oben + Mitte), selbst geprüft.
- Team: code-pruefer kein Muss (Kann: alte Vorabversion mit versioniertem Namen würde bei -Promote „Unerwartete Anhänge“ melden – gibt es
  nicht); speicher-waechter OK; art-director kein Muss (umgesetzt: kürzere Knopf-/Hinweistexte); redakteur 2 Muss im Datenschutz umgesetzt.
- **Kann/offen:** graue Kleinzeile unter dem Download-Knopf etwas heller; `deserialize(null)` im Patchnotes-Slice robuster (war schon so).
- **Nächster Schritt:** Abnahme durch den Nutzer (index.html lokal öffnen → Fenster, Knopf, download.html), dann Etappe D (Prompt im Plan).

## 0.5.1 Etappe B – vom Nutzer abgenommen (09.12.2026; Commits „… Teil 1 …“ 369e240 und „0.5.1 Etappe B Teil 2: ZIP mit unveränderter Electron-Datei, Update-Hinweis“)
- **Befund Teil 1:** Smart App Control (beim Nutzer an) blockiert den unsignierten NSIS-Installer und jede veränderte `MIMO.exe`
  (CodeIntegrity 3077, kein „Trotzdem ausführen“). **Entscheidung Nutzer 09.12.2026:** kostenlos, keine Signatur, SAC nicht ausschalten.
- **Probe Teil 2 bestanden:** electron-builder `win.target zip`, `signAndEditExecutable: false`, **`asar: false`** (mit asar schreibt
  electron-builder die asar-Prüfsumme in die Exe!) → `MIMO.exe` SHA-256 = `electron.exe` 45.6.1 (`31AD458E…1B035F32`); entpackt
  außerhalb des Projekts startet sie mit SAC an. Diese drei Schalter + appId/productName stehen als NIE ÄNDERN in technik.md 10 und
  werden von `publish.ps1 -DesktopRelease` geprüft (dort auch Hash-Vergleich vor dem Veröffentlichen).
- **Gebaut:** NSIS + electron-updater entfernt. ZIP `desktop/dist/MIMO-0.5.1-windows.zip` (137,2 MB, entpackt 313,1 MB; Spiel unter
  `resources/game`, Hauptprozess `resources/app`). Erster Start: Frage „Verknüpfungen anlegen?“ (`shell.writeShortcutLink`, Desktop +
  Startmenü, `icon.ico`, Antwort in `userData/einrichtung.json`, Knopf in den Einstellungen). Versionshinweis: Hauptprozess fragt einmal pro
  Start GitHub `releases/latest` von mimo (eigene Session, 10 s, nur wenn Einstellung `autoUpdate` an), bei neuerer Version
  `js/ui/updateNotice.js` (confirmDialog, nur Titel/Pausenmenü) mit Knopf „Zum Download“ → fest `https://mimofantasy.de/download.html`
  (Seite kommt in Etappe C!). `confirmDialog` neue Option `primary` (Gold, art-director). Rückfrage Beenden, `fenster.json`, Mitwirkende
  Electron/Chromium (nur Desktop), Einstellung (Format 19) wie in Teil 1. `publish.ps1 -DesktopRelease`: ZIP + `.sha256.txt`, `-Promote`
  prüft genau diese zwei Anhänge und den GitHub-Digest. Doku: technik.md 10, CLAUDE.md (Desktop-Release), Roadmap (0.5.1 ZIP, 0.6
  Auto-Update der Spieldateien, 0.7 Signatur neu bewerten). Patchnotes 0.5.1 angepasst (redakteur).
- **Test auf dem Rechner des Nutzers (SAC an):** entpackt + gestartet, Spielstand der alten Test-Version da (gleicher `%APPDATA%\MIMO`);
  Verknüpfungen angelegt, Start darüber; `.mbsave`-Import in freien Platz 2 (danach wieder geleert); Ordner gelöscht → neu entpackt →
  Spielstand da; Versionshinweis über lokale Testantwort (v0.5.2), Einstellung aus → keine Anfrage. Test-Umleitung danach entfernt
  (ZIP neu gebaut, geprüft). Bilder `Ausgaben/0.5.1-b2-*.png`. Tests 170/170. Team: code-pruefer/speicher-waechter/art-director kein Muss.
- Aufgeräumt: Test-Ordner gelöscht, alte Test-Verknüpfung `MIMO.lnk` (dev-Electron) zurückgelegt, Startmenü-Eintrag und
  `einrichtung.json` entfernt (Nutzer erlebt den ersten Start selbst). Sicherung des Desktop-Spielstands weiter in
  `Ausgaben/0.5.1-b-sicherung-appdata-MIMO/` (nicht gebraucht).
- **Offen/Hinweise:** Etappe D: Download aus dem Netz (Internet-Markierung) mit SAC selbst testen (Pflicht). `download.html` (Etappe C)
  muss es geben, bevor ein Hinweis Spieler erreicht. Kann-Vorschläge: dunkle Titelleiste (0.6), Fokusring violett laut Stilblatt,
  goldene Haarlinie am Dialog, Hinweis im Text „nach dem Verschieben Verknüpfung neu anlegen“. Jede neue Electron-Version einmal mit SAC prüfen.
- **Nächster Schritt:** Abnahme durch den Nutzer (ZIP selbst entpacken und testen), dann Etappe C (Browser: Hinweis, Download-Seite, Rechtliches).

## 0.5.1 Etappe A – vom Nutzer abgenommen (09.12.2026, Commit „0.5.1 Etappe A: publish.ps1 Release-Modell Browser/Desktop“)
- Konzept a–e vom Nutzer freigegeben und gebaut. **`publish.ps1`:** `$devBranch = 'patch/0.5.1'`, `$browserLine = '0.5'`. Schalter-Ausschluss ganz
  oben; `-Release` nur mit `-Branch patch/0.5.Z` + Tag `web-v0.5.Z` (prüft online G.VERSION/CHANGELOG/package.json; Arbeitsbranch nur, wenn
  Desktop-Release `v<Version>` freigegeben ist und auf demselben Commit steht); `-TagOnly` nur `web-v0.5.Z`; Versionsschutz der Quelle für
  jeden Upload (ganzer Ordner ↔ CHANGELOG-Überschrift, `patch/0.5.*` nur aus 0.5.x-Quelle); `-DesktopRelease -Tag vX.Y` (alle Prüfungen
  auch bei `-DryRun`, Bau `npm ci` + `npx --no-install electron-builder`, `gh release create --prerelease --target <SHA>`, Wiederaufnahme
  per `--clobber`) und `-Promote` (prüft Anhänge, `latest.yml`, Ziel-SHA); **neu `-FetchMain <Ordner> [-Tag web-v…|v0.0…v0.5]`** (Live-Stand
  in leeren Ordner außerhalb des Projekts, nur lesen → `-Source` für Browser-Hotfixes). `-MovePage` mit eigener Variable `$moveRepo`.
  Hotfix-Branch: `-Delete` nur noch mit `-Files` (vorher ging dabei der ganze Ordner mit).
- **CLAUDE.md** Release-Regeln durch Entwurf e ersetzt (zwei Linien, Ablauf je Fall, Ausnahme 0.5.1, Rollback je Fall). **technik.md**
  Abschnitt 10 = Anleitung (Schalter-Tabelle), Abschnitt 11 Node-Satz korrigiert (Node 26 ist installiert).
- DryRun-Proben alle wie erwartet (Tabelle im Chat 09.12.2026). Download-Weg von `-FetchMain` separat getestet (v0.5 = 208 Dateien).
- Team: code-pruefer 7/7 Muss OK, F1 (Arbeitsbranch nach main) abgesichert statt gesperrt (= Ausnahme 0.5.1), F3–F5 umgesetzt → Commit
  freigegeben; redakteur 3 Klarstellungen (Rollback-Ziel, -Delete-Satz); tester patchnotes 11/11, release 30/30.
- Offen/Hinweise: `-DesktopRelease` scheitert bis Etappe B an Version/Datum und fehlendem electron-builder (gewollt). Bestätigung, dass
  reine Tags den Updater nicht stören, erst beim ersten echten Release (Etappe D). Vorschlag redakteur: „patch/0.6 heute 1 Doku-Commit
  vor main“ in technik.md datieren/streichen.
- **Nächster Schritt:** Etappe B (Installer, electron-builder in `desktop/package.json`, artifactName ohne Leerzeichen, Updater, Einstellung).

## 0.5.1 Etappe 0 – FERTIG (09.12.2026, Details a–e freigegeben und in Etappe A gebaut)
- 0.5 läuft live gut: Spieltest aller 6 Klassen vom Nutzer erledigt („passt alles“). Fixture `save-v0.3-nutzer.js` **entfällt**
  (ersetzt durch die echten Mitspieler-Stände `save-v0.3.js` und `save-v0.4.js`). Beide offenen Punkte aus 0.5 sind damit geschlossen.
- `CLAUDE.md`: live 0.5 (Tag `v0.5`, 09.12.2026), Arbeitsbranch `patch/0.6`, Rollback-Ziel `v0.5`. Release-Regeln sonst unverändert.
- `CHANGELOG.md` + `patchnotes.js`: „## 0.5.1 (in Arbeit) – Desktop-Version“ (leer; Titel ist Arbeitstitel – der Test verlangt einen Titel).
- **Konzept Release-Modell** in `docs/technik.md` Abschnitt 10 („Release-Modell ab 0.5.1“): Tabelle, Entscheidungen 1–4, Tags
  (Desktop `vX.Y`, Browser `web-v0.5.Z`), a) `patch/0.5.1` als `$devBranch` mit Ordner-Upload + CHANGELOG-Schutzprüfung, b) `-Release`
  nur aus `patch/0.5.x`, c) `-DesktopRelease` (Vorabversion → `-Promote`), d) 0.6 erst nach Release 0.5.1, e) Entwurf CLAUDE.md-Regeln
  (**nicht** übernommen).
- Online: `patch/0.6` existiert (1 Doku-Commit vor `main`, bleibt stehen, wird beim ersten 0.6-Upload inhaltlich angeglichen).
  Etappe 0 liegt auf **`patch/0.5.1`** (neu von `main`, hochgeladen mit `-Files`, ohne Skript-Umbau).
- Team: redakteur ok (Titel ergänzt, Test verlangt einen), tester patchnotes 11/11, code-pruefer 7 Muss-Punkte → ins Konzept als Pflicht
  für Etappe A übernommen. **Wichtig bis zum Umbau: kein `publish.ps1 -Release`** (ohne `-Branch` würde es `patch/0.6` nach `main` mergen).
- **Nächster Schritt:** Freigabe der Details a–e durch den Nutzer → Etappe A (`publish.ps1` umbauen, Regeln in CLAUDE.md übernehmen).

## Release 0.5 – VERÖFFENTLICHT (09.12.2026)
- `patch/0.5` → `main` gemergt (Commit f9703b8), Tag `v0.5`. Davor Upload „Release 0.5: Version und Datum“ (3581190): `G.VERSION` 0.5,
  Datum 09.12.2026 in patchnotes.js + CHANGELOG.md. Rollback-Ziel jetzt `v0.5` (davor `v0.4`).
- Tests vor Release: 629/629 grün (worlds-Leistungstest im Volllauf einmal 12,03 > 12 ms, einzeln wiederholt grün – Messrauschen unter Last).
- Neuer Arbeitsbranch: **`patch/0.6`** (patch/X.Y.Z gilt in publish.ps1 als Hotfix-Branch – 0.5.1 bei Bedarf als Hotfix mit -Files; `$devBranch` in publish.ps1; wird beim ersten Upload aus main angelegt). Roadmap 0.5 auf ✔ gesetzt.
- ~~Noch offen aus 0.5: Spieltest aller 6 Klassen, Fixture `save-v0.3-nutzer.js`~~ → erledigt bzw. entfallen (siehe 0.5.1 Etappe 0).

## Agenten-Team eingerichtet (04.12.2026)
Sieben Agenten in `.claude/agents/` (tester, code-pruefer, speicher-waechter, balance-analyst, redakteur, art-director mit
Web-Recherche zu RPG/Roguelike/Branche, daten-designer). Ablauf: `docs/technik.md` Abschnitt 11. Werden erst nach Neustart der Sitzung geladen.

## SPERRE für 0.4 aufgehoben (04.12.2026)
Zitat des Nutzers: „Lass uns 0.4 ohne den weit gespielten Spielstand hochladen, 0.4 macht viel mehr Spaß für alle – lass das bei
0.5 mitmachen.“ → **Für 0.5:** Test mit dem weit gespielten echten Spielstand (Fixture `save-v0.3-nutzer.js`, auch in `docs/roadmap.md`).
Ersatz-Absicherung: `release.test` lädt den künstlichen Stand (Format 13, MIMO-Dimension Welle 17, MIMO-Ausrüstung, 6 Endbosse) und
prüft Welt, Welle, Trophäen, Ausrüstung und jedes Item (Legendär/MIMO).

## Stand
- Live: **0.5 „Mondschweif“** seit 09.12.2026 (Tag `v0.5`, Merge f9703b8). Davor **0.4 „Sturmgipfel“** unter **https://mimofantasy.de/** (Repository `maltebudach99-prog/mimo`, Tag `v0.4`, Merge b58fc3e,
  veröffentlicht 04.12.2026; im Browser geprüft: Version 0.4, Titelbildschirm lädt). Davor 0.3.3 (Tag `v0.3.3`) = Rollback-Ziel.
  HTTPS erzwungen, `www` leitet um. Impressum, Datenschutzerklärung und Kontaktformular (Formdall) sind live.
- Altes Repository `magierballerung` = Umzugsseite (Spielstand-Übergabe per Adress-Fragment, keine Custom Domain!).
  Bleibt einige Monate, danach **nur mit Zustimmung des Nutzers archivieren** (nicht löschen).
- Arbeitsbranch: **`patch/0.5.1`** in `mimo` (`$devBranch` in `publish.ps1`); nach Release 0.5.1 → `patch/0.6`. `patch/0.5` ist erledigt.
- Speicherformat `CURRENT_VERSION` 19 (live: 19; 18 = Entfesselte-Statistik, 19 = MIMO-Bestandsschutz); Fixtures `tests/fixtures/save-v0.0.js`, `-v0.1.js`, `-v0.2.js`,
  `-v0.3-kuenstlich.js`, `-v0.3.js` (echt, Mitspieler 0.3.3), `-v0.4.js` (echt, Mitspieler 0.4) (nie ändern)
- Tests: 24 Seiten (neu: controls); nach D Teil 1 grün: enemies, balance, worlds, i18n, polish, allies, classes, talentblocks, game,
  patchnotes; nach Etappe B Teil 2 grün: controls, title, i18n, game, polish, items, crafting, shop, quests, abilities, talents, release, save, patchnotes; davor (talents, talenttrees, talentblocks, abilities, classes, allies,
  release, save, slots, title, umzug, i18n, game, mastery, polish, patchnotes). Alle Seiten erst vor „Patch hochladen“
- `Ausgaben/` = lokale Arbeitsnotizen des Nutzers, `entwurf/` = unfertige Seiten: beide nie hochladen (in
  `publish.ps1` ausgeschlossen), `Ausgaben/` nie löschen

## Beschluss Mobil (03.12.2026)
**Voller Fokus auf Mobil kommt erst mit der App nach 1.0.** Bis dahin kein Handy-Feinschliff und keine Handy-Testpunkte für 0.4.
Touch muss aber weiter funktionieren (nichts verschlechtern). Aus B Teil 2 entfiel damit Punkt 4 (Handy quer: Meldungen über „Welle
geschafft!“); nicht gebaut.

## Etappe E Teil 2 – FERTIG (09.12.2026, Commit „0.5 Etappe E Teil 2: MIMO ab Sturmgipfel Welle 30, Glutkern“)
- Entscheidungen Nutzer 08.12.2026 umgesetzt: **MIMO erst nach Sturmgipfel Welle 30** (`worlds.js` mimo `unlock { world: 'storm', bestWave: 30,
  hint: 'wave' }`, Weltkarte „Schaffe Welle 30 in „Sturmgipfel“ (bisher N von 30).“ = `worlds.unlockWaveHint`). **Speicherformat 19**: Migration 18 → 19
  setzt `keepUnlocked.mimo` für alle, die MIMO hatten (Sturmgipfel ≥ 10, MIMO gesehen/Fortschritt/gerade dort); verfällt wie seit 0.4 beim Prestige.
  MIMO-Wächter unverändert. **Glutkern** Explosion 150 → 75 (talents.js + Katalog 0.2). c1–c4, a4: nur beobachten. Kleinkram 5.1–5.4 → Roadmap 0.6,
  ebenso „Endspiel überarbeiten“ (Glüglü-Ziel, Prestige). Patchnotes/CHANGELOG (Balance, 2 Einträge) wortgleich.
- Tests: release neu „Alle Fixtures 0.0–0.4: MIMO-Zugang …“ (0.3 künstlich + 0.4 behalten MIMO, Rest gesperrt) und „Neuer Spieler: MIMO erst ab
  Sturmgipfel Welle 30 …“; worlds „Sturmgipfel vor MIMO“ auf Welle 30 umgestellt. Grün: release, save, worlds, classes, talents, patchnotes, i18n, slots (184/184).
- Team: speicher-waechter sicher; code-pruefer keine Muss-Funde (Kann: `worlds.stormNotice` erwähnt Welle 30 nicht – nicht geändert); redakteur ok;
  balance-analyst: Glutkern Einzel +21 % (Gruppe im Rauschen); Zeit bis MIMO ≈ +10–15 min (Waldläufer ≈ 56–58 min). Magier/Nekromant/Geistfüchsin
  kommen mit Stufe 28–37 laut Bot nicht bis Welle 30 → Wand liegt jetzt zwischen Welle 10 und 30 (Farmen nötig) – **Spieltest Magier/Nekromant bis
  Sturmgipfel Welle 20–30 empfohlen**.
- Vorher erledigt: Commit Teil 1 (dc5ff5e), README.md auf patch/0.5 gelöscht (e6a5e39) → verschwindet mit Release 0.5 aus main.
- **Nächster Schritt:** „Patch hochladen“ erst auf ausdrückliche Anweisung (CLAUDE.md-Ablauf: alle Tests bei ruhigem Rechner, `G.VERSION` 0.5 + Datum,
  Zusammenfassung, „Ja“, dann `publish.ps1 -Release -Tag v0.5`; vorher `-Release -Tag v0.5 -DryRun` zeigen). Offen vor Release: Spieltest aller 6 Klassen
  (Plan E Punkt 6); Fixture `save-v0.3-nutzer.js` (eigener weit gespielter Stand) fehlt weiter – Ersatz `save-v0.4.js`.

## Etappe E Teil 1 – erledigt (08.12.2026, Commit dc5ff5e; Fixture freigegeben, Entscheidungen in Teil 2 umgesetzt)
- **Fixture** `tests/fixtures/save-v0.4.js` (echter 0.4-Stand Mitspieler, Waldläufer 28, Format 17; nur Zeitstempel → 2026-12-04T12:00:00Z inkl.
  `mastery.maxTime`, Prüfsumme neu) + Test in `release.test` („0.4 (echt, Waldläufer Stufe 28)“: Migration 17 → 18, 6 Legendär + MIMO „Prisma des Ewigen“,
  „Flinke Schleichschuhe des Windes“, `unleashedKilled` 0, alle Welten/Endbosse, Mindestwerte). speicher-waechter: sicher. **Noch nicht committet – Nutzer
  muss die Felder freigeben.** Nach OK: Commit `publish.ps1 -Message "0.5 Etappe E Teil 1: Fixture 0.4, Balance-Befund, publish.ps1, Fahrplan"`.
- **Balance-Befund** `docs/balance-befund-0.5.md` (Tabelle a1–a5, b, c1–c4, d + Punkt 5 Kleinkram + Punkt 6 Datenschutz). Nichts geändert. Offen zur
  Entscheidung: a1/a2 MIMO-Freischaltung Sturmgipfel Welle 30 (+ Migration 18 → 19 `keepUnlocked.mimo`), a3 Wächter 4800 → 6000 (optional),
  b Glutkern-Explosion 150 → 75, Kleinkram 5.1–5.4 (alle klein, Vorschlag für 0.5). c1–c4: beobachten.
- **publish.ps1:** `-Delete` (nur Patch-Branches, lokal fehlend, CNAME/index.html/manifest geschützt), Hotfix `-Branch patch/X.Y.Z -Files … [-Source]`,
  `-Release -Branch patch/X.Y.Z`, Tag-Format + Tag passt zur Branch-Version, Branch erst beim Hochladen angelegt, saubere Pfade. **Lücke behoben:** `-Release -DryRun`
  hat vorher wirklich gemergt. code-pruefer: 1 Muss (Variable `$files`/`-Files` kollidierte mit Umzugsseite) behoben, Kann-Punkte umgesetzt. Alle Proben nur mit -DryRun.
  Vorbereitet, **nur nach Bestätigung**: `publish.ps1 -Delete README.md -Message "README.md entfernt"` (löscht auf patch/0.5, kommt mit Release 0.5 nach main).
- **Roadmap:** Leitlinie 1 (Browser bleibt auf 0.5, neu nur Desktop), 0.5.1 Download/Installer/Updates, 0.6 UI-Größe + Rand; Kontakt-Mail steht noch in 0.6. redakteur ok.
  technik.md Abschnitt 10 ergänzt. Datenschutz: keine Änderung nötig.
- Tests grün: release, save, items, patchnotes, slots (115/115).
- Hinweis: `CLAUDE.md` liegt auf patch/0.5 und main (öffentlich unter mimofantasy.de/CLAUDE.md) – nur gemeldet.
- **Nächster Schritt:** OK zur Fixture → Commit; Entscheidungen je Punkt → Etappe E Teil 2.

## Etappe D – vom Nutzer abgenommen (08.12.2026, Desktop-Version gestartet und gespielt: „läuft perfekt“) (Commit „0.5 Etappe D: Desktop-Version (Electron, interner Test)“)
- Bericht: `docs/desktop-test-0.5.md` (Messwerte, Import-Tabelle, 0.5.1-/0.7-Punkte). Start: `cd desktop` → `npm install` (einmal) → `npm start`.
- `desktop/` (Electron 45.6.1, main/preload/package.json + lock), Brücke `js/core/platform.js`, Knöpfe „Spiel beenden“ (Titel, Symbol
  `menuQuit`) und Pausenmenü-Zeile „Vollbild an/aus | Spiel beenden“ nur Desktop (`data-platform`), F11. Sicherungsdatei `.mbsave` über `saved`.
  `publish.ps1`: `node_modules`/`dist`/`out` in jeder Tiefe ausgeschlossen. Test `title`: zählt nur sichtbare Menüknöpfe (+ Prüfung Beenden versteckt).
- Import aller Fixtures + 13 `Ausgaben/*.mbsave` in Electron: alle → Format 18, Legendär/MIMO erhalten. Leistung gleich (Desktop 1,6–1,7 ms,
  Edge 1,8 ms Median, 60 fps, RTX 5060). Controller **nicht getestet** (keiner angeschlossen). 2560×1080 nicht prüfbar (Bildschirm 1920).
- Team: code-pruefer (2 Muss behoben: toter Skript-Platzhalter, Lock-Datei war da; Kann umgesetzt: Netzfilter ohne chrome-extension,
  devtools nur ungepackt, `file:` nur Spielordner), speicher-waechter sicher (Hinweis umgesetzt: Drosselung erst nach Erfolg; Datenschutz-Abschnitt
  → 0.5.1), art-director bestanden (Symbol nachgebessert; Rückfrage vor Beenden, UI-Skalierung, sicherer Rand → offen), redakteur ok (keine Patchnotes).
- Tests grün: game, save, release, title, controls, slots, i18n, polish, patchnotes.
- Bilder `Ausgaben/0.5-d-*.png`; Messung `Ausgaben/messung/desktop-vergleich.ps1` + `desktop-mess.js`/`-vergleich.html`.
- Nachtrag (Commit „0.5 Etappe D: App-Symbol und Desktop-Verknüpfung“): `desktop/icon.ico` aus `assets/icon-512.png`
  (`desktop/icon-erstellen.ps1`), Fenster-/Taskleisten-Symbol, `desktop/verknuepfung-erstellen.ps1` → Desktop-Verknüpfung „MIMO“ (ohne Konsole,
  per Doppelklick geprüft). Skripte UTF-8 mit BOM (PowerShell 5.1). art-director: 16/24/32 px matschig → Kleinfassung vom Nutzer freigegeben und eingebaut
  (16/24/32/48 px gezeichnet, ab 64 px Spielsymbol; Commit „0.5 Etappe D: Kleinfassung des App-Symbols“, Bild `Ausgaben/0.5-d-icon-final.png`). code-pruefer: ok (fremde/leere MIMO.lnk wird nie überschrieben).
- **Nächster Schritt:** Nutzer startet per Desktop-Verknüpfung „MIMO“ (oder `npm start`) und spielt eine Welle (Abnahme), möglichst mit DualSense.
  Danach Etappe E (nächster Prompt vom Nutzer).

## Etappe C – vom Nutzer abgenommen (08.12.2026, Spieltest „Füchsin fühlt sich gut an, alles gut so“)
Nachtrag 4c: Eisring-Bild neu (16:9 + 1:1-Ausschnitte), art-director **bestanden** (optional: Unterkontur .45 → .55, Füllung 10 % kaum sichtbar) – nichts geändert.

## Etappe C Teil 4c – abgenommen (08.12.2026, Commit „0.5 Etappe C Teil 4c: Erwachen-Abklingzeit, Brandstapel, Eisring“)
- Entscheidungen Nutzer 08.12.2026 umgesetzt: Erwachen 60 → 66 s (abilities.js), Mondfinsternis `cooldownRate` 0,5 → 0,25, Brandstapel-Explosion 110 → 70
  (talents.js, Tooltip, Katalog). Glutkern des Magiers (+76 %) bleibt bewusst für Etappe E.
- Eisring „verlangsamt“ (alle Klassen, `enemyVisuals.js` `drawSlowRing`): nach art-director dunkle Unterkontur rgba(30,70,120,.45) 2,5 px + helle
  gestrichelte Linie rgba(205,236,255,.85) 1,25 px + Füllung 10 %. Erste Fassung (nur dünner/heller) war laut art-director im Eisreich unsichtbar.
  Bild: `Ausgaben/0.5-c4c-eisring.png` (Wald + Eisreich, vorher/nachher, 1:1; Skript Scratchpad 792866327423 `eis.js`).
- Nachmessung (`fox-mess.txt`, Abschnitt 4c): Erwachen ohne Talente Untergrenze 55,1 s, Tempo-Talente 53,8–60 s, Mondfinsternis 48,2 s;
  Brandstapel Einzelziel noch +10–15 % (vorher +32–41 %), Gruppe nicht mehr stärkster; Varianten alle im ±15-%-Band. Täuschung bleibt im Schaden niedriger.
- Tests grün: classes, abilities, talents, game, release, talentblocks, patchnotes, polish, i18n. Patchnotes (Balance + Verbesserungen) wortgleich.
- **Nächster Schritt:** Spieltest Nutzer Wald → Sturmgipfel → MIMO.

## Etappe C Teil 4b – FERTIG, Entscheidungen umgesetzt in 4c (08.12.2026, Commit „0.5 Etappe C Teil 4b: Talente, Meisterschaft, Balance Geistfüchsin“)
- Gebaut nach freigegebenem Katalog: 3 Bäume `foxfire`/`trickery`/`awakening` (45 Talente, IDs `ff_*`/`tr_*`/`aw_*`, Liste im Katalog) + Varianten
  `ff_willoStorm` Irrlichtsturm, `tr_thousandMirages` Tausend Trugbilder, `aw_moonEclipse` Mondfinsternis (`ultimate: true, variantOf: 'foxAwaken'`).
  Texte über feste `G.t`-Schlüssel `talent.<id ohne _>.name/.text` (i18n-Test verlangt feste Schlüssel ohne Unterstrich).
- Grundwerte eingebaut: Geistkugel 70 / +80 % je Schweif / 16 s / max. 4 (Test), Erwachen 60 s, danach 1 Schweif (Nachglühen +2). Titel Schweifkaiser/-in.
- Neue Bausteine (Doku technik.md 4 + 6, Tests talentblocks): `tailEnergy`, `tailStart`, Auslöser `tailGained`, Bedrohung `threat` (+ `attack: null`,
  `expireOnDeath`, `visual.mirror`, Bedingung `allyDef`, conjure `offset`), Nova `fx: 'brushRing'`, Himmel `sky: 'eclipse'`. Talent-Fähigkeiten
  `willoRing` (Nova + Pinselstrich-Ring) und `foxMirage` (summon → Gestalt `foxMirage`, Explosion im Talent `tr_mirage`).
- Team: speicher-waechter sicher (Format 18, keine Migration); code-pruefer keine Muss-Funde (kann: Blocktext „Abgewehrt!“ wie „Pariert!“ fest im Code);
  art-director bestanden (Trugbild-Bögen nachgebessert); redakteur Patchnotes eingetragen.
- Tests: 16 Seiten grün (classes, abilities, talents, talenttrees, talentblocks, allies, game, controls, title, save, release, patchnotes, i18n, slots, mastery, polish).
- Bilder: `Ausgaben/0.5-c4-kontaktbogen.png`, `Ausgaben/0.5-c4-talentbaum.png`; Bildskript Scratchpad 792866327423 `c4b.js` (über `Ausgaben/messung/shot.ps1`).
- Messung (balance-analyst, `Ausgaben/messung/fox-mess.txt` + `fox-lauf.ps1`): Schaden im Band (−6 %/+3 % ohne Ult-Vergleich). **Offen zur Entscheidung:**
  1. Erwachen-Boden nur 49 s (Erwachen beschleunigt die eigene Abklingzeit, abilities.js ~761), mit Mondfinsternis 39–44 s. Vorschläge A (66 s +
     Mondfinsternis `cooldownRate` 0,25), B (70 s), C (Code: eigene Abklingzeit nicht beschleunigen).
  2. Brandstapel-Explosion 110 → 70 (+32–41 % Einzelziel). Nebenbefund Magier-Glutkern +76 % (nur gemeldet).
  3. Offen (art-director): Eisring „verlangsamt“ bei allen Gegnern in der Mondfinsternis kräftig – gemeinsame Anzeige aller Klassen, nicht geändert.
- Entscheidungen 1–3 umgesetzt in Teil 4c (siehe oben).

## Etappe C Teil 4a – abgenommen, Katalog freigegeben (Nutzer, 08.12.2026; Commit „0.5 Etappe C Teil 4a: Talentkatalog Geistfüchsin + Testfix“)
- **Nichts eingebaut** (Bau erst in 4b nach Freigabe). Katalog: `docs/talentkatalog-0.5-geistfuechsin.md` – Bäume `foxfire` Fuchsfeuer,
  `trickery` Täuschung, `awakening` Erwachen; 45 Talente + 3 Ultimativ-Varianten des Erwachens (Irrlichtsturm, Tausend Trugbilder,
  Mondfinsternis, je 3 Alternativnamen). Talent-Fähigkeiten Irrlichterkreis (vorhandene Bausteine) und Trugbild.
- **Köder-Baustein gibt es noch nicht** (Teil 2 hat nur Verwirrung/Aufladen/Verbrauch/Verwandlung gebaut). Vorschlag: Trugbild =
  `conjured`-Verbündeter + neues Datenfeld `threat` für `enemySystem.targetFor` + Explosion über `allyExpired`/`explode at:'ally'`.
  Weitere neue Bausteine: `tailEnergy`, `tailStart`, Auslöser `tailGained` (zusammen 4, alle klein).
- Balance (balance-analyst, Handrechnung): Schaden bei 9 Schweifen im ±15-%-Band; **Erwachen braucht Abklingzeit ≈ 60 s**
  (`tailsAfter` 1 allein → 46 s); Geistkugel +80 % je Schweif statt +55 % (sonst lohnt Sparen klar mehr). Tabellen im Katalog. Offen zur Entscheidung.
- speicher-waechter: keine Quest/Herausforderung/Belohnung hängt an der Klassenzahl → niemand fällt zurück; Meisterschaft und
  Talente für foxspirit ohne Migration (bleibt Format 18). Titel-Auswahl (Mondfürst/-in …) und Abzeichen-Varianten im Katalog.
- **Testfix release** („Schweife fehlen“): Ursache gefunden – die Füchsin (Stufe 20, ohne Ausrüstung) starb in der Probe (3 s in
  MIMO-Dimension Welle 17 aus der Vorlage) zufällig in ≈ 1 von 8 Läufen; Schweife waren korrekt (count 1, nur `dead`). Kein Spielfehler.
  Fix: während der Probe `passiveInvuln` 4 s + eigene Prüfung „besiegt“; release danach 10/10 grün. Fixtures unverändert.
- Tests: release allein 10/10 grün; voller Sammellauf (tester) 3× 619/619 grün (Lauf 2+3 gleichzeitig, also unter mehr Last). Zwei weitere
  Läufe nacheinander am Abend: release grün, aber worlds-Leistungstests rot (12–15 ms) – auch allein 3× rot, Spielcode seit 3b unverändert;
  Ursache Rechnerlast (Spiele-Client mit > 1 Kern CPU, Tests zeichnen ohne GPU). Grenzen nicht gelockert. → Vor „Patch hochladen“ bei ruhigem Rechner wiederholen.
- **Nächster Schritt:** Freigabe des Katalogs (Grundwerte, Ultimativ-Namen, Titel/Abzeichen), dann Etappe C Teil 4b (Bau).

## Etappe C Teil 3b – abgenommen (Nutzer, 08.12.2026; Commit „0.5 Etappe C Teil 3b: schnelleres Gegner-Zeichnen“)
- Entscheidung des Nutzers: Option 1 (Gegner-Zeichnen schneller), Grenze 12 ms und Messszenario unverändert, Test nicht aufgeweicht.
- Messung vorher (Median 5 Läufe, 80 Gegner + Aeryx Phase 3, 1280 × 720, Hoch): ohne neue Effekte 11,84 ms, mit 12,58 ms. Teuerste
  Stellen: 1. Formen normaler Gegner 6,8 ms (Details 5,2), 2. Weltgefahren/Aeryx-Muster 1,85 ms, 3. Warnungen 1,47 ms.
- Umbau: Formen-Bilder (`enemyVisuals.js`: Ebenen `L_*`, `drawShape`, Cache max. 160, `prewarm`/`clearSprites`; Doku `docs/technik.md`
  Abschnitt 9 „Formen-Bilder“). Nachher (zwei Messreihen): ohne 9,28–9,32 ms, mit 10,14–10,43 ms (Ziele ≤ 10 / ≤ 11 erreicht); `worlds.test` 9,65 / 10,50 ms.
  Bosse, Warnungen, Entfesselt-Ring/Symbole, Lebensbalken bleiben live. Gewitterwolke: Atmen in 16 Phasen (≤ 0,02 r) – im Spiel ansehen.
- Treffer-Stopp-Takt: Mindestabstand 1 s für alle Auslöser (`feel.hitStop.gap`), Krit-Stopp nur gegen Elite/Entfesselte/Mini-Bosse/
  Bosse (`G.HitStop.tough`, `critOn`); Test „Treffer-Stopp-Takt“ in `polish`.
- Bild `Ausgaben/0.5-c3b-vorher-nachher.png` (art-director: bestanden). Messwerkzeuge `Ausgaben/messung/bench.ps1` + `*-bench.html`,
  `vergleich.html` (alter Stand `alt/enemyVisuals-alt.js`). Patchnotes: Treffer-Stopp-Eintrag angepasst, „Flüssigeres Bild“ neu.
- Tests: 13 Seiten 358/359 im Sammellauf; einziger Fehler release „Schweife fehlen“ (Echtzeit-Schleife) – allein 3× grün (27/27), vermutlich Last. Übungspuppe löst keinen Krit-Stopp mehr aus (kein Gegnertyp).
- Abgenommen vom Nutzer am 08.12.2026.

## Etappe C Teil 3 – abgenommen bis auf den Leistungstest (Nutzer, 08.12.2026; erledigt mit Teil 3b) (Commit „0.5 Etappe C Teil 3: Spielgefühl“)
- Punkt 0: angefangene Geistenergie bleibt beim Verbrauchen erhalten (`spiritTails.spend`, Test in `abilities`); Erwachen-Fuchsgestalt
  neu (×1,6, breiter Körper, Fuchskopf, 205°-Fächer, Schweife 56 % deckend) – **vom Nutzer freigegeben** (`Ausgaben/0.5-c3-erwachen-vorher-nachher.png`).
  Balance Geistkugel/Erwachen bewusst nicht angefasst (Teil 4).
- Spielgefühl alle Klassen: Treffer-Stopp (`js/core/hitStop.js`, Einstellung `hitStop`, kein neues Speicherformat – speicher-waechter: sicher),
  Aufblitzen mit Ring (Budget je Bild), Gegner-Tod mit Auflösen + Funken (Pool `enemySystem.dying`), Licht am Boden
  (`js/systems/groundLight.js`: Abdunklung Schatten/Kristall/MIMO ab Mittel, Zauberlichter), Gegnerschatten über `drawKit.shadow`.
  Nur Füchsin: Pinselstriche (Schweifpeitsche/Fuchsgebrüll, `stats.brush`), Zauberlichter auch außerhalb dunkler Welten (`spellLights`),
  Bodenspuren (`js/systems/groundMarks.js`: Pfoten in der Fuchsgestalt, Brandfleck bei Fuchsfeuer-Explosionen). Doku: `docs/technik.md` 9.
- Team: art-director bestanden nach Nachbesserung (Pinselstrich kräftiger mit Unterkontur, Lichtkreis 150–300 px sichtbar), code-pruefer
  1 Muss-Fund behoben (Dauer-Fähigkeit löste Treffer-Stopp aus), redakteur Patchnotes eingetragen.
- Bilder: `Ausgaben/0.5-c3-licht.png`, `-treffer-pinsel.png`, `-tod.png`, `-spuren.png`, `-erwachen-vorher-nachher.png`.
  Bildskripte: Scratchpad-Sitzung 021920931780 (`run-c3.js`, `compose.ps1`) über `Ausgaben/messung/shot.ps1`.
- **Leistung (gelöst in Teil 3b):** Messung 80 Gegner + Aeryx Phase 3, 1280×720, Hoch (`worlds.test`, neuer Test
  „Leistung: Spielgefühl auf Hoch“): ohne neue Effekte schon 11,5–12,1 ms, mit 12,5–13,3 ms (+≈1 ms nach Budgetsenkung: Lichter 1/5/8,
  Funken 4/6/10, Ringe 0/4/6, Abdunklung 0,6 → 0,2 ms). Test ist deshalb rot. Ein Aufweichen des Testkriteriums wurde nicht gemacht.
  Optionen: Gegner-Zeichnen (Grundlast) optimieren, Budgets weiter senken, Messszenario/Grenze anpassen – nur nach Zustimmung.
- Entscheidung Leistung: Option 1 (siehe Teil 3b).

## Etappe C Teil 2 – abgenommen (Nutzer, 08.12.2026; Commit „0.5 Etappe C Teil 2: Mondbann, Geistkugel und Erwachen“)
- Teil 1 vom Nutzer abgenommen („Füchsin so abgenommen“). Beschlüsse 0a–0d umgesetzt: Namen bleiben, Geistglut `healMax` 0,010,
  Schaden bei 9 Schweifen unverändert (Teil 4), MIMO-Ring ohne Orange → Roadmap 0.6.
- Neue Bausteine (Doku `docs/technik.md` Abschnitt 4 „seit 0.5 C Teil 2“): Verwirrung `effects.confuse` (Mondbann), Aufladen
  `chargeTime` (Geistkugel), Schweife verbrauchen `tailMin/tailMax/tailMult/tailsAfter`, Verwandlung = EIN Baustein mit Bestienform
  (`transformForm`, `basicOverride.inherit`, `abilitySet`, `cooldownRate`; Bestienform per Test festgeschrieben), Grund-Ultimative
  `innate` (Erwachen ab Stufe 18 auf G ohne Talent, talents.js erzeugt dafür keine `_ultimate`-Talente → Varianten in Teil 4).
- Kein neues Speicherformat (bleibt 18; alles flüchtig, code-pruefer bestätigt → speicher-waechter nicht nötig).
- Tests: 12 Seiten des Plans + patchnotes, i18n grün (neu in `abilities`: Verwirrung, Aufladen, Erwachen, Bestienform unverändert;
  `talents` zählt innate-Ultimative nicht mit).
- Bilder: `Ausgaben/0.5-c2-kontaktbogen.png`, `0.5-c2-geistkugel.png`, `0.5-c2-figur-1zu1.png`, `0.5-c2-nachbesserung.png`
  (art-director: bestanden; nachgebessert: Verwirrungs-Sicheln größer mit dunkler Unterlage, Erwachen-Bodenschein +15 %).
  Bildskript: Scratchpad `c2shots.js` über `Ausgaben/messung/shot.ps1`.
- **Offen für Teil 4 (balance-analyst, nur Vorschläge, Nutzer entscheidet):** Geistkugel zu schwach gegen ein Ziel (0/2/4 Schweife
  55/94/132; Vorschlag Grund 70, je Schweif +55 %, Abklingzeit 16 s) → Sparen ist heute klar stärker als Ausgeben; Erwachen-Zyklus
  ≈ 30 s statt 70–75 s (Vorschlag Abklingzeit 20 → 45 s oder `tailsAfter` 3 → 1); `spend()` setzt angefangene Energie auf 0
  (≈ 6 s versteckter Verlust bei der Geistkugel – Frage an den Nutzer); Mondbann so lassen.
- **Nächster Schritt:** Abnahme durch den Nutzer, dann Etappe C Teil 3 (Spielgefühl).

## Etappe C Teil 1 – abgenommen (04.12.2026, Commit „0.5 Etappe C Teil 1: Geistfüchsin spielbar“)
- Beschlüsse Punkt 0: Belohnung bleibt, `eliteShare` 0,5 bleibt, **Tempo-Kappe nach den Eigenschaften** (`affixData.speedCapFactor` 1 ×
  langsamste Klasse; normale Gegner weiter 0,9; Test in `enemies`). 0d: „Entfesselter S…“ im B2-Kontaktbogen ist nur der Rand der
  VORHER-Kachel – kein Fehler.
- Geistfüchsin `foxspirit` spielbar: Daten classes/abilities/effects/items (Waffen erbeutbar, MIMO-Unikat `moonBell` „Glöckchen des
  Mondschweifs“ = **Vorschlag**), Meisterschaftstitel „Mondfürst/Mondfürstin“ (**Vorschlag**), Figur live in classVisuals/equipmentLook,
  Schweife `js/systems/spiritTails.js` (Energieleiste im HUD), Porträt per Code (`entwurf/portraet-geistfuechsin.js` → `assets/portraets/foxspirit.jpg`).
  Neue Bausteine: `docs/technik.md` Abschnitte 4, 5, 9. Kein neues Speicherformat (bleibt 18; speicher-waechter: sicher).
- Balance (balance-analyst): `abilityHitEnergy` 1 (statt 3) → 1 → 9 Schweife in Welle 18 ≈ 46–47 s, Welle 24 25–49 s; frühe Wellen
  (bis 12) enden bei 4–5 Schweifen. DPS bei 9 Schweifen ≈ 78 (Magier 61,5) → beobachten, Hebel `extraShot.damage` 0,5 → 0,4.
  Geistglut-Heilung ok, mit Abklingzeit-Verkürzung prüfen (`healMax` 0,012 → 0,010 möglich).
- art-director: Figur/Schweife/Halsband/Sichtbarkeit ab 7 Schweifen bestanden; nachgebessert: Fuchsfährte als Pfotenspur, Fuchsgebrüll
  heller/dicker, Porträt (Fuchsohren, Schweife sichtbar, kein Rot, leuchtende Augen). Bunte Funken in den Bildern = zufällige
  legendäre Test-Items. Offen (niedrig): MIMO-Seltenheitsring hat Orange-Segmente.
- code-pruefer: keine Muss-Funde; erledigt: Spur-Objekt je Wirken neu. Offen „kann“: `ha()`-Farbstrings je Bild in Zonen/Auren cachen.
  `spend()`/`active()` von SpiritTails sind für Teil 2 (Geistkugel/Erwachen) vorgesehen.
- Tests: 21 Seiten 520/520 grün (neu: Tempo-Kappe in `enemies`, Füchsin-Stand Export/Import in `release`).
- Bilder: `Ausgaben/0.5-c1-kontaktbogen.png`, `0.5-c1-figur-1-5-9.png`.
- **Nächster Schritt:** Abnahme durch den Nutzer (Namen-Vorschläge bestätigen), dann Etappe C Teil 2 (Talente, Geistkugel/Erwachen
  über `tails.spend`).

## Etappe B Teil 2 – FERTIG, wartet auf Abnahme (04.12.2026, Commit „0.5 Etappe B Teil 2: …“)
- Neue Eigenschaften explodiert/teilt sich/heilt (Details `docs/technik.md` Abschnitt 3 „Teil 2“), gesperrte Paare heal+shield,
  explode+split, Bosswellen ohne Entfesselte, Belohnung `reward { xp 1.5, glueglue 1.5, dropChance 1.25 }` (**Vorschlag, wartet
  auf OK**), halbe Elite-Zählung (`eliteShare` 0,5), Statistik `unleashedKilled` → **Speicherformat 18** (Migration 17 → 18,
  speicher-waechter: sicher). Kein Name mehr über Entfesselten. Sturmgipfel-Muster + Stromwand-Vorwarnung in Warnform,
  Regenbogenkristall 50–320°. i18n-Fehler aus Teil 1 (`affix.prefix` dynamisch) behoben.
- Tests: 13 Seiten 308/308 grün (enemies, worlds, balance, quests, game, polish, items, release, save, slots, patchnotes, mastery, i18n).
- Bild: `Ausgaben/0.5-b2-kontaktbogen.png`, `0.5-b2-eigenschaften-1zu1.png` (art-director: bestanden; Heilpuls verstärkt, Kristall ab 50°).
- balance-analyst: Legendär-Ziel gehalten (< +2 %), XP/Glüglü Wald +2,5 %, Sturmgipfel +6 %, MIMO +10 %; Elite-Quests Wald ×2,1,
  Sturmgipfel ×1,8 (optional `eliteShare` 0,65). **Offen zur Entscheidung:** „schnell“ (×1,35) und „rasend“ umgehen die Tempo-Kappe
  aus 0.3.2 (schnelle Gegner bis ≈ 317 bzw. 413 px/s) → Vorschlag: Kappe nach den Eigenschaften oder `fast` 1,2. Optional bei
  MIMO-Spieltest: Explosion Radius 70 → 60 / Schaden 1 → 0,8 (gleichzeitige Explosionen stapeln).
- Hinweis code-pruefer: Talent-Todeseffekte laufen auch bei Teilen (wie bei Schleim-Teilen) – bewusst so gelassen.
- **Nächster Schritt:** Abnahme (Wald, Sturmgipfel, MIMO), Entscheidungen Belohnung/Tempo-Kappe/eliteShare, danach Etappe C.

## Etappe B Teil 1 (Entfesselte Gegner + neue Warnkreise) – abgenommen über B Teil 2 (04.12.2026, Commit „0.5 Etappe B Teil 1: …“)
- Entfesselte: Daten `js/data/affixes.js`, Logik `js/systems/affixes.js` (Details `docs/technik.md` Abschnitt 3); schnell, Schild,
  rasend; Chance 4 % (eff. Welle 8) → 15 % (40), MIMO ×1,75, zweite Eigenschaft ab eff. Welle 30 (12 %). Ausschlüsse Boss/Mini-Boss/
  Elite/Mini-Boss-Welle/Blitzstab/Beschwörung/Teilung. Zählen als Elite nur über `enemyKilled.affixed` (Quests, `elitesKilled`).
  Keine Belohnung (Teil 2). Format bleibt 17 (speicher-waechter bestätigt).
- Zeichenhilfen eingebaut: `js/data/artStyle.js` (danger/warn/variant), `js/entities/drawKit.js` (rgba-Cache ohne Schlüssel-String,
  gemeinsames `circle`, warnCircle/Rect/Cone, Ring/Plaketten als Sprites, `prewarm`). Alle Gegner-Warnungen + Bodenflächen neu;
  Dichte-Stufe ab 24/32 Warnungen (Leistung, Stilblatt 13 ergänzt). **Offen:** Weltmuster-/Wandwarnungen (`worldHazards`
  `_renderPatternGround`) noch alte Form; Gegnerschatten → drawKit (Etappe C).
- Bilder: `Ausgaben/0.5-b1-kontaktbogen.png`, `0.5-b1-dichte-miniboss.png`, `0.5-b1-vulkan-warnkreise-nachher.png`. art-director:
  bestanden, Vulkan-Befund gelöst; umgesetzt: Name heller `#ffb090` + dunkle Kontur, zweistufige Dichte.
- Leistung (Software-Rastern): 80 Entfesselte 8,2–8,6 ms; Sturmgipfel 80 Gegner 10,4–10,7 ms (vorher alte Warnform ≈ 11 ms auf
  diesem Rechner). Tests 454/454 (17 Seiten).
- balance-analyst: Elite-Quests (`d_elite3`, `w_elite20`, `c_elite100`) werden ≈ 3–8× schneller erreicht (Wald 13–16: d_elite3 von
  ≈ 6 auf ≈ 2 Wellen, c_elite100 von ≈ 200 auf ≈ 45). Zielzahlen unverändert; Vorschlag offen (Entfesselter = 0,5 Elite-Kill).
  Sturmgipfel/MIMO liegen wegen waveOffset 60/72 ab Welle 1 am Deckel (15 % bzw. 26 %); Begleiter in Bosswellen sind entfesselbar.
- **Nächster Schritt:** Abnahme durch den Nutzer, Entscheidungen zu den drei Balance-Punkten, danach Etappe B Teil 2.

## Etappe A2 (Item-Symbole) – abgenommen (04.12.2026, Commit „0.5 Etappe A2: eigene Item-Symbole“)
Kontaktbogen freigegeben (`Ausgaben/0.5-a2-symbole.png`), Nachbesserung Zweihänder/Kapuze/Siegelring: `Ausgaben/0.5-a2-nachbesserung.png`.
Alle Items zeigen gezeichnete Symbole (Details `docs/technik.md` Abschnitt 7): Inventar/Ausrüstung ohne eigenen Rahmen (CSS-Rahmen
bleibt), gezeichnete Seltenheitsrahmen in HUD-Leiste, Beute am Boden (ersetzt den Farbkreis), Shop-Ergebnis, Crafting-Verbessern.
Emoji-Felder `icon` aus `items.js` entfernt (`slots[].symbol` neu). Sandalen → „Schleichschuhe“ (`G.t`, `formerNames`, Ersatz beim
Laden, keine Migration; `release.test` erwartet den ersetzten Namen, Fixtures unverändert), Figur: Schuhe schiefergrau mit hellen
Wickelbändern. Fuchs-Waffen `spiritFan`/`bellStaff`/`foxMask` (`droppable: false`), Klassen-ID `foxspirit` fest. Material-Symbole → 0.6
(Roadmap). Geprüft: code-pruefer (Cache im Game Loop jetzt ohne Strings, blob-Adressen), speicher-waechter (kein Risiko), Tests items,
shop, crafting, release, save, patchnotes, title, polish, worlds = 214/214; im Spiel per Bild geprüft (Kampf, Inventar, Shop).
Vom Nutzer abgenommen.

## Nächster Schritt: Plan 0.5 abarbeiten (`docs/patch-0.5-plan.md`, freigegeben 04.12.2026)
**Stand 04.12.2026: Etappe A ABGESCHLOSSEN.** Stilblatt 11–19, neue Warnkreise, Elite-Varianten, Zeichenhilfen-Plan,
Spielgefühl-Liste freigegeben und committet („0.5 Etappe A: Art-Direction-Stilblatt“). **Figur der Geistfüchsin freigegeben
(Runde 3, Kragen A karmesin)** und committet („0.5 Etappe A: Figur Geistfüchsin freigegeben“): Doku in `docs/art-direction.md`
11.2 (Fuchsfeuer `#5fe3f0`), 11.3 (neue Regel: kleine Karmesin-Akzente an Spielerfiguren erlaubt, Flächen/Ringe/Effekte/Geschosse
der Spielerseite nie rot/orange), 12, 12.1, Tabelle Abschnitt 3 und `docs/klassen/neunschweif.md`. Vorlage war die Skizze
`entwurf/art-direction-skizzen.html`; Bogen `Ausgaben/0.5-a-stilprobe-figur3.png`, Seite `entwurf/stilprobe-figur3.html`,
Zeichnung `entwurf/stilprobe/foxVisuals.js` (Skizzen-Einheiten: rotate π/2, scale r/18). Akzent-Regel 11.3 erweitert
(Karmesin oder Bernstein als kleiner Akzent: Krieger-Helmbusch, Kragen Geistfüchsin, Augen/Fell Bestienzähmer; committet
„0.5 Etappe A: Akzent-Regel ergänzt“). **Nächster Schritt: Etappe A2 (Item-Designs, Regeln in `docs/art-direction.md`
Abschnitt 19), danach Etappe B.**
**Offen für Etappe C (Geistfüchsin):** Erwachen wirkt in 1:1 noch etwas wie ein weißer Tropfen mit kleinem Kopf – beim Einbau mit
Animation prüfen (Rumpf schlanker/Kopf größer). Trefferfläche bleibt Radius 16, Schweife und Erwachen sind nur Optik. Kragen A fest
in `artStyle.fox` verdrahten (`collars`/`def.collar` entfernen). Vom code-pruefer: `awakenScale` aus `draw()` in `drawFoxSpirit`
verlegen, `look` als 6. Parameter durch `classVisuals.draw` reichen (Wrapper `draw()` entfällt), Haken für `drawGround` in der
Bodenebene, `dt` begrenzen (Feder), Überblendung Grundform/Erwachen ggf. verbessern.
Spielgefühl-Liste (freigegeben): Etappe B = neue Warnkreise (alle Gegner), Variantenring; Etappe C für alle = Treffer-Aufblitzen,
Treffer-Stopp (Einstellung), Tod in Funken, Licht am Boden in dunklen Welten (Abdunklung ab Mittel); Etappe C nur Geistfüchsin =
Pinselstrich, Zauberlichter, Bodenspuren, Nachschwingen, Atmen (andere Klassen 0.6); 0.6 = Wackeln in Stufen, Magier-Feuer gold-weiß.
- Stilblatt: `docs/art-direction.md` Abschnitte 11–19 (Farbrollen mit Hex, Figuren, Effekt-/Warnregeln, Elite-Varianten,
  Weltstimmung + Helligkeitskurve, Spielgefühl mit Budget, UI, Magier-Feuer 0.6, Item-Symbol-Regeln für A2).
- Zeichenhilfen/Stildaten als Entwurf: `entwurf/stilprobe/artStyle.js`, `drawKit.js`, `foxVisuals.js`, Testseite
  `entwurf/stilprobe-geistfuechsin.html` (nie hochladen; Einbau-Plan `docs/technik.md` Abschnitt 9 „Zeichenhilfen“).
  Vom code-pruefer geprüft, Befunde behoben (globalAlpha, lineCap/Join, Nähte); offen für den Einbau: hexAlpha-Cache ohne
  Schlüssel-String, `circle()` dreifach zusammenlegen.
- Bilder: `Ausgaben/0.5-a-stilprobe.png` (Kontaktbogen), `0.5-a-stilprobe-ausschnitt-1zu1.png`, `0.5-a-vulkan-warnkreise-heute.png`.
- Befunde: Vulkan-Warnkreise im echten Spiel schwer lesbar (bestätigt); Legendär `#ffb020` nah an Gefahr (Farbe bleibt, Trennung
  über Form; Explosionsrand `#ffc83c` in Etappe B → Warnorange); Regenbogenkristall der MIMO-Welt wird zeitweise rot (B/0.6).
- Messung Stilprobe (80 Gegner, 800×460, gerastert): Vulkan 5,5–5,8 ms mit/ohne neue Effekte; Schatten +0,9–1,2 ms (Abdunklung).
  Im echten Spiel in Etappe C nachmessen (1280×720 ca. +2 ms erwartet).
- Bildskript mit wählbarer Seite: Kopie von `Ausgaben/messung/shot.ps1` mit Parameter `-Seite` (nicht `$Page` – kollidiert
  mit der internen Variable `$page`), `-W`, `-H`.
**Stand 04.12.2026 Etappe 0:** Start erledigt (Abschnitt „0.5 (in Arbeit) – Mondschweif“ in CHANGELOG/Patchnotes, leer; Test
`patchnotes` erlaubt leere Versionen mit `date: null`). Klasse 6 heißt **Geistfüchsin „Mondschweif“** (Entwurf `docs/klassen/neunschweif.md`).
**Test `title` repariert (04.12.2026, nur Test):** Das NEU-Abzeichen hängt am Handy 4 px über den Knopf (Absicht) und brach die
Messung bei 320 px; der Folgefehler „Tastatur: Pfeile“ kam vom nicht zurückgesetzten Fenster. Jetzt: Abzeichen unter 640 px nur
beim Messen ausgeblendet (Toleranz bleibt 2 px), Abzeichen im Test immer sichtbar, `finally` setzt Fenster und `lastSeen` zurück.
`mapPatterns.js` unterscheidet sich zu `main` nur in einem Kommentar (Turm 0.6) – gleicht sich beim Upload an.
**Offen aus Etappe 0:** weit gespielter echter Spielstand fehlt noch in `Ausgaben/` (Punkt 3 des Plans, blockiert nichts, spätestens vor
„Patch hochladen“). Danach Etappe A laut Plan.

### Älterer Hinweis (04.12.2026)
**Umfang 0.5 (Beschluss 04.12.2026):** Neunschweif, Art-Direction, Elite-Varianten (`docs/ideen-0.5.md`), Desktop-Version (interner
Test), Test mit dem weit gespielten Spielstand. **Turm → 0.6 verschoben.**
Zuerst: Test mit dem weit gespielten echten Spielstand (Fixture `save-v0.3-nutzer.js`). Beim ersten Eintrag in CHANGELOG/Patchnotes
einen Abschnitt „## 0.5 (in Arbeit)“ bzw. `{ version: '0.5', date: null }` anlegen. Nach dem Release beobachten: MIMO-Endgame
(Krieger am Wächter), Duo, Blutmond 0,15. Offen: `README.md` liegt nur online in `main`, nicht lokal (`docs/feedback-0.4.md` ist mit
dem Release auch aus `main` verschwunden).

### 0.4 veröffentlicht (04.12.2026) – Stand davor: bereit für „Patch hochladen“
**Stand 04.12.2026 (E Teil 2 fertig):** Vom Nutzer freigegeben und gebaut: MIMO-Endgame `mimo.difficulty { hp: 2.2, damage: 1.3,
growth: { hp: 0.12, damage: 0.04 } }` (neues Feld `growth` in `waves.scalingFor`, je Welle zusammengesetzt, nur MIMO), MIMO-Wächter
4800 Leben, Blutmond `bleedLeech` 0,3 → 0,15; Patchnotes/CHANGELOG (Balance, verglichen mit Live 0.3.3: MIMO Leben ×1,3/Versatz 60).
Test `balance.test` „MIMO-Dimension als Endgame“. Geprüft: Stand in MIMO Welle 17 (künstlich, Format 13) hängt nicht – Niederlage,
Nochmal, Wechsel Sturmgipfel/Wald und zurück gehen (Bild `Ausgaben/0.4-e2-mimo-welle17.png`); keine Quest/Herausforderung/Geheimnis/Titel
verlangt eine MIMO-Welle (Wellenziele zählen die höchste Welle aller Welten). Nachmessung Profil C (legendär +5, Stufe 90, Bot weicht nur
Warnkreisen aus): Sturmgipfel 10 alle; MIMO 1–9 alle; Wächter (10) nur Waldläufer (Krieger fällt nach 11 s, Magier 20 s mit 39 % Boss-
Leben übrig, Nekromant 27 s, Bestienzähmer 16 s – in der Messung davor überlebte er); Welle 15 schaffen Magier/Krieger/Waldläufer;
Welle 19 nur Waldläufer; Welle 20 keiner. `docs/feedback-0.4.md` online gelöscht.
**Offen / beobachten:** echter weit gespielter Spielstand → Test in 0.5; Duo (`ofBasic 2`) beobachten; Krieger am MIMO-Wächter
(Nahkampf) beobachten; Vorschlag Sprite-Cache für Gegnerformen; README online; evtl. Hinweis auf der Weltkarte, dass MIMO je Welle
steil schwerer wird (nicht gebaut). Ablauf „Patch hochladen“ siehe CLAUDE.md (alle Tests, dann `G.VERSION` 0.4 + Datum).

### Davor: MIMO-Werte-Vorschlag und Messung
**Stand 04.12.2026 (E Teil 2):** SPERRE aufgehoben (7fcbc3f). Freigegeben und gebaut: Elementarköcher `ofBasic 3` (f204fff), Blutmond
heilt nicht an unverwundbaren Zielen (c6e3725; Urinstinkt-Heilung 19,4 %/s kommt fast nur aus Blutmond = 30 % des Blutungsschadens,
kein Mehrfachzählen; Wert-Vorschlag `bleedLeech` 0,3 → 0,15 wartet auf OK), Bodenring unter Schattendienern (032c562, Daten
`servants.ring`), Leistungstests als Median (629a241), Duo bleibt (beobachten). Talent-Fehler (1689bac): kein Spielstand-Fehler –
während einer Welle ging Hinzufügen, aber nicht Umwählen/Entfernen/Zurücksetzen/Seite; jetzt klarer Hinweis, Grund am Talent,
Warnung vor Wahl im Kampf, Haken „Gewählt“, Markierung gestrichelt cyan (Tests: talents, controls). Teststände nicht geändert.
MIMO: sechs Sturmgipfel-Gegner aufgenommen (0818e67). Patchnotes geprüft (83ac07c). `docs/feedback-0.4.md` lokal gelöscht (online noch da).
**MIMO-Messung** (Bot im echten Spiel, Skripte im Scratchpad, Bilder keine): Teststände `teststand-alles-*` sind weit über echten
Spielern (Schaden ×100: Prestige 10, 100 Trophäen statt 10, MIMO +10). Profile: A = Teststand, B = MIMO +10 ohne Prestige, 11 Trophäen
(×41), C = legendär +5, Stufe 90 (×7–15). Heute räumen alle drei MIMO 1–20 in 3–18 s ab, MIMO-Wächter fällt in 1–8 s (wie Aeryx).
Leben/Schaden steigen linear, MIMO-Versatz 72 → innerhalb MIMO nur +24 % Leben von Welle 1 bis 20. **Vorschlag (wartet auf OK):**
`mimo.difficulty` hp 1,36 → 2,2, damage 1 → 1,3; neues Feld `difficulty.growth { hp: 0.12, damage: 0.04 }` je Welle zusammengesetzt
(kleine Ergänzung in `waves.scalingFor`, nur Welten mit dem Feld); `mimoGuardian` Leben 3200 → 4800. Gemessen: C schafft 1–9, Wächter
10 schaffen 2 von 5 (26–34 s), B fährt bei ~40, A bei ~50 an die Wand.
**Etappe D ist komplett abgenommen** (04.12.2026, vom Nutzer gespielt). Zu Aeryx: „Der Boss ist sehr gut so.“ Aeryx-Werte NICHT ändern.
**E Teil 1 bearbeitet** (04.12.2026; Commits 59ed4c4, 77077c6, c7a7cef; Bilder `Ausgaben/0.4-e1-*.png`). Behoben:
`_statusArea` ohne Allokation; Warnkreise/Böen/Stromwand-Vorwarnung ohne neue Farb-Strings/Arrays je Bild; **Obergrenze 36
Warnkreise** galt nicht für gleichzeitig ausholende Gegner (Welle 59: bis 79 Kreise, davon 65 Blitzlinien) → `busy()` zählt
Ausholende mit, jetzt max. 36 (Test in `worlds.test`). Geprüft, ohne Fehler: Schlüsselsteine (kein Selbstauslösen, `noProc` korrekt;
Messwerte mit/ohne: Köcher dicht 2,97 / Gruppe 2,83 / Einzel 1,91 ×; Blutsturm 2,70 / 1,17 / 1,51 ×; Glutkern 1,69 / 0,99 / 1,49 ×;
Duo 1,42 / 1,41 / 1,37 × – Blutsturm und Glutkern = Messartefakt unsterblicher dichter Puppen). Bund der Wildnis 5,8 %/s netto Heilung,
Kriegsbanner Gruppe +31 % (Baum Schutz). Leistung 80 Sturmgipfel-Gegner: ~9–10,5 ms, fast nur Rastern von Linien (Gegner 7,6 ms);
JS 0,8 ms. **Warten auf OK des Nutzers:** Köcher `damage 80` → `ofBasic 3`; optional Duo `ofBasic 2` → `1,5`; Vorschlag
Sprite-Cache für Gegnerformen; Vorschlag Markierung für Schattendiener in dichten Gruppen (unter Gegnern kaum sichtbar).
Nebenbefund (nur gemeldet): Bestienzähmer-Schlüsselstein „Urinstinkt“ heilt 19,4 %/s.
**D Teil 2 gebaut** (03.12.2026; Commits 98eb417, 7a2d734, 6abca93; `docs/technik.md` Abschnitt 3 „Kartenweite Muster“ und „Endboss Sturmfürst Aeryx“):
1. Kartenweite Muster: Daten `js/data/mapPatterns.js` (`skyRift` Ruhepunkte, `thunderNet` Gitter, `stormRings` Ringe, `stormHeart` Sturmwand,
   `greatGale` Orkan + Trümmer), Logik in `worldHazards.mapPattern()` (ein Muster gleichzeitig, Pool, `stop`/`clearOwner`), Gegneraktion
   `{ type: 'mapPattern', pattern }`. Fairness rechnerisch in `enemies.test` (kürzester Fluchtweg in echten Mustern ≤ langsamste Klasse ×
   (windup − 0,25 s); gemessen: skyRift 130/218, thunderNet 44/200, stormRings 80/200 px, Wand 70/190 px/s).
2. Endboss `aeryx` im Sturmgipfel (3000 Leben, 29 Schaden, Phasen 60 %/25 %, Phase 3 Sturmwand), Trophäe `trophy-aeryx`, 7. Bosstalentpunkt
   (`max` 31), Welttext/Weltkarte/Patchnotes. Stärke Welle 10: Kristallwächter 2,4 Mio., Aeryx 6,3 Mio. (×2,6), MIMO-Wächter 9,5 Mio. (×1,5).
3. MIMO-Zusatzwurf `rewards.bossBonus { mimoWeapon: 0.05, firstWin: 0.15 }`, `itemGen.bossBonusChance()` für Wurf und Weltkarte, nur
   Weltboss selbst (nicht `summoned`). Erstsieg mit frischem Stand im echten Spiel geprüft (Glüglü, legendär, Talentpunkt, MIMO-Waffe Sturm).
4. Leistung Aeryx Phase 3 + Muster + 60 Gegner: Zeichnen 9,7 ms, Logik 0,02 ms (Grenze 12 ms, nichts erhöht).
Bilder: `Ausgaben/0.4-d2-*.png`. Tests: enemies 49, balance 11, worlds 39, release 26 (mit neuer Fixture), alle Pflichtseiten grün.
**Echter Stand eines Mitspielers (0.3.3, Format 13, Nekromant 9):** lokal importiert, Migration erhält alles. Fixture
`tests/fixtures/save-v0.3.js` (nur Zeitstempel anonymisiert) + Test in `release.test` mit OK des Nutzers (04.12.2026)
committet.
**Für Etappe E notiert:** Aeryx-Werte nach Spieltest (Leben, Abklingzeiten, Muster-Schaden 0,6–1,5 ×), Sturmwand startet bei 900 px (zunächst
außerhalb des Bildes). Mini-Boss-Test war selten zufällig rot (Sturmangriff ab 160 px) – Test setzt den Spieler jetzt alle 3 s auf Abstand.

### Davor: Etappe D Teil 1
**D Teil 1 ist abgenommen** (03.12.2026, vom Nutzer gespielt: „Spieltest war gut, passt alles“; 3 Commits, `docs/technik.md` Abschnitt 3 „Phasen“ und „Aktionen der Mini-Bosse“):
1. Phasen-System `phases: [{ threshold, patterns|abilities, … }]`, `enrage` bleibt Sonderfall (intern eine Phase ohne Pause, alte Bosse
   unverändert). Boss-Balken zeigt alle Schwellen, Wechsel = Zustand `phase` (Standard 0,8 s), höchstens 1 s unverwundbar.
2. Aktionen `tornado`, `vortex`, `rods` (Wirbel/Sog/Stromwände in `worldHazards.js`, Sog gedeckelt auf 60 % Lauftempo). Blitzstab
   `lightningRod` = Hindernis (`prop`, `static`): zählt nicht als Gegner, keine Belohnung, keine Kill-Rückmeldung.
3. Mini-Bosse `cycloneWarden` (1150 Leben, ab eff. Welle 25) und `stormSmith` (1200, ab eff. Welle 35), je 3 Phasen (60 %/30 %),
   `intro: true` → große Einblendung „Mini-Boss · Sturmgipfel“. Ersetzen `giantTroll`/`orcWarlord` im Sturmgipfel.
Tests: enemies 45 (Phasen, Vorwarnung, Ausweg rechnerisch, Lücke, Aufräumen), balance 10 (Mini-Bosse zwischen Kristall und MIMO),
worlds 36 (Leistungstest beide Mini-Bosse Phase 3 + 60 Gegner: Zeichnen ca. 10 ms ohne Grafikkarte). Bilder: `Ausgaben/0.4-d1-*.png`.
**Für Etappe E notiert:** Werte der Mini-Bosse nach dem Spieltest (Abklingzeiten, Wirbel 55 px/s, Sog 0,4/0,5, Stab-Leben 45 × Boss-Skalierung).
Der Leistungstest „80 Sturmgipfel-Gegner“ lag heute bei 11,6–12,2 ms (Grenze 12, früher 9,0) – Rechnerlast; bei Bedarf beobachten.

**C ist abgenommen** (03.12.2026, vom Nutzer gespielt). Teil 2: „Man kann immer gut ausweichen, fühlt sich gut an.“ Teil 1: „Der Sturmgipfel
fühlt sich gut an“. Böen und Blitze außerhalb der Mini-Boss-Wellen bleiben, wie sie sind. Bilder: `Ausgaben/0.4-c1-*.png`, `0.4-c2-*.png`.
**C Teil 2** (4 Commits, `docs/technik.md` Abschnitt 3 „Blitze der Gegner“): Wetter ruht auch in Mini-Boss-Wellen;
Aktionen `groundStrike`, `strikeLine`, Kette bei `explode`, `push`; sechs eigene Gegner (`sparkImp`, `windSpirit`, `stormHarpy`,
`thunderShaman`, `stormGolem`, `thunderCloud`), alle geliehenen normalen Gegner sind raus. `stormHarpy` = Werte der Harpyie, eigene Optik;
die Harpyie der anderen Welten ist unverändert. Die Gewitterwolke ist **Elite**, weil die Welt sonst keine hätte (Elite-Quests, Materialien).
Bilder: `Ausgaben/0.4-c2-*.png`. Leistungstest (80 Gegner, Böe, Blitze) in `tests/worlds.test.html`; Zeichnen ohne Grafikkarte gemessen:
9,0 ms je Bild statt 5,7 ms mit den geliehenen Gegnern, Logik unter 0,1 ms.

**Teststände in `Ausgaben/` (nie hochladen, im privaten Fenster importieren):**
- `teststand-alles-<klasse>.mbsave` (magier, krieger, waldlaeufer, nekromant, bestienzaehmer): Stufe 100, volle MIMO-Ausrüstung +10, alle
  Welten offen; alle starten im Sturmgipfel, Welle 3. **Auch Hilfe für die MIMO-Messung in Etappe E.** Den echten weit gespielten
  Spielstand ersetzen sie nicht (Test dafür in 0.5).
- `teststand-sturmgipfel-welle3.mbsave` (Nekromant Stufe 78, MIMO offen), `…-welle9.mbsave` (MIMO gesperrt, Welle 10 = Boss schaltet frei).

**Sturmgipfel ist seit D Teil 2 komplett eigen** (Gegner, Mini-Bosse, Endboss Aeryx). `js/save/slots.js` (`bosses`): geteilter Boss zählt
nur für die erste Welt – bleibt so (schadet nicht). `companions.js` Kristallwesen bleibt an `crystalWarden` gebunden.

**Für Etappe E notiert:** Werte der Gefahren (Schaden 16 × Wellenfaktor, 35 % Gegnerleben je Blitz, Häufigkeit) nach dem Spieltest prüfen.
Ebenso Werte der sechs neuen Gegner und die Obergrenze von 36 Warnkreisen (`ENEMY_STRIKE_CAP`), falls es in hohen Wellen unübersichtlich wird.

## Etappe B (Teil 1 und 2) ist abgenommen
**Am 03.12.2026 vom Nutzer mit PS5-Controller getestet und abgenommen** (beide Teile). B Teil 2 (3 Commits, `docs/technik.md` Abschnitt 9 „Steuerung“): alle Menüs per Controller (`focusNav`, Menü-Übersicht,
Bildschirmtastatur), Texte und Symbole je Gerät (`controlTexts`), freie Belegung (`bindingsView`, Speicherformat bleibt 16). Bilder: `Ausgaben/0.4-b2-*.png`. Offen: „Datei wählen“ (Import) braucht per Controller je nach Browser doch Maus oder Tastatur.
Nachgebessert (1280×800): Kaufknöpfe im Shop auch mit der Maus ganz sichtbar, Inventar-Schließen fest oben rechts, Steuerkreuz-Symbole im
Kampf-HUD größer.
**B Teil 1 ist abgenommen** (03.12.2026, vom Nutzer mit PS5-Controller getestet: DualSense, Kabel, Opera; `docs/technik.md` Abschnitt 9 „Steuerung“): Aktionen statt fester Tasten, Speicherformat 16 (vollständig für Teil 1 und 2:
`bindings`, `aimAssist`, `deadzone`, `vibration`), Controller im Kampf. Die Gamepad API ist unter `file://` in Edge verfügbar (geprüft ohne echten
Controller); Firefox und Chrome waren nicht installiert. Xbox-Controller, Steam Deck und Bluetooth sind noch nicht getestet. Ohne Standard-Zuordnung kommt ein Hinweis statt falscher Knöpfe.

**Etappe A ist komplett** (Teil 2 abgenommen; Bausteine, Kriegsbanner, Jagdmond, Porträt-Einblendung: `docs/technik.md` Abschnitt 4).
Abklingzeiten 70–75 s und neue Werte sind übernommen und nachgemessen: alle fünf Klassen im Schnitt innerhalb von ±15 %
(`Ausgaben/0.4-a2-messung-ultimative.md`, Abschnitt „Nachmessung“). Messskript: `Ausgaben/messung/` (`mess.txt` mit `__CAND__`/`__ONLY__`
ersetzen, starten über `shot.ps1 -Script … -Out …`). Drop-Raten und allgemeine Schwierigkeit NICHT ändern (Beschluss).
Handy-Korrekturen sind eingebaut (auch „Welle geschafft!“ und „Talentpunkte frei“). Bilder: `Ausgaben/0.4-a2-*.png`, `0.4-a3-*.png`.

**Für Etappe E notiert (bis dahin nichts ändern):**
- Schlüsselsteine mit auffällig hohem Schaden in der Simulation. **Zuerst prüfen, ob es ein Fehler ist** (z. B. Auslöser zu oft, Explosion löst sich
  selbst aus, oder nur ein Artefakt der Simulation mit dicht stehenden Dauergegnern), erst danach über Werte reden. Dauergegner/Gruppe gegen den Aufbau
  ohne Schlüsselstein: Elementarköcher `rw_elementQuiver` (5466/4037 statt 1877/1458), Blutsturm `wb_bloodStorm` (3133/1583 statt 1748/1167),
  Glutkern `mf_emberCore` (4031/1658 statt 2227/1566), Tödliches Gespann `bh_duo` (2872/2410 statt 1820/1723).
- Bund der Wildnis: Selbstheilung im Spieltest beobachten (Simulation: heilt netto ca. 5,9 % Leben pro Sekunde, Schlüsselsteine ca. 2,0 %).
- Kriegsbanner im Baum „Schutz“ gegen Gruppen +25 % (Schnitt der Klasse ist in Ordnung).

**A Teil 1 ist abgenommen** (`docs/technik.md` Abschnitt 4 „Ultimative“): Platz 5/G + Touch-Knopf, 4. Wahl auf Ebene 6 für Magier, Nekromant und
Bestienzähmer (234 Talente), Seelenklinge = Seelenraub, Ewiger Monarch, Schwerkraftbrunnen, Migration 14 → 15 mit Hinweis.
Bilder: `Ausgaben/0.4-a1-*.png`, Verbündete bei Treffern: `Ausgaben/0.4-0c4-*.png`. Der Stand `Ausgaben/spielstand-0.3.3-magier-stufe10.mbsave`
wurde lokal geladen: alles gleich.
In `release.test` den Test „Krieger und Waldläufer: Umstellung ändert nichts“ behalten (die Migration betrifft sie nicht).
**Etappe 0 ist komplett abgenommen.** Form und Proportionen der Titelfigur bleiben.
Teil 2: Weltszenen als Daten (`js/data/titleData.js` → `js/ui/titleBackdrop.js`), Banner, Trophäen (`trophy-<Boss-ID>` in
`js/data/icons.js`), Handy- und Steam-Deck-Anordnung, Datenschutz Abschnitt 5 wörtlich eingebaut (Test Schlüssel ↔ Text in `title`).
Korrekturen davor (eigener Commit): MIMO-Brustplatte, Symbole, Schwarzes Loch/Schattenkugel durchsichtig und unter den Gegnern.
Details: `docs/technik.md` Abschnitt 7. Bilder: `Ausgaben/0.4-0c2-*.png`, `0.4-0c3-*.png`.
Start: Titelbildschirm → `title.play(slot)` → `playSlot()` → `loop.start()`. Dateien: `js/ui/titleScreen.js` (DOM), `titleScene.js` und
`titleBackdrop.js` (Canvas), `slotManager.js` (Verwaltung), `focusNav.js` (Pfeile/Enter/Esc; `move()`, `activate()`, `back()` für
Etappe B), `js/save/slots.js`. Testseiten mit Spiel-iframe starten über `G.game.title.play(1)` (erst bei `readyState` complete klicken)
und schützen eigene Stände mit `tests/save-keys.js`.
Offen:
1. Testpunkt Handy-Leistung 1 entfällt (Beschluss Mobil oben).
2. Nekromant (erledigt): Größe von Verbündeten steckt nur noch in `s.radius`; Schattenwesen liegen unter Gegnern und Vorwarnungen
   (`summons.renderGround`, Rand `servants.rim`). Nach dem nächsten Spieltest fragen, ob Diener in dichten Gruppen gut genug zu sehen sind.
3. Datenschutz: Abschnitt 5 mit den zwei Änderungen des Nutzers eingebaut, keine offenen Abweichungen. „Stand“ ist der
   2. Dezember 2026 – beim Release von 0.4 prüfen.
4. Etappe C: Sturmgipfel-Szene nur als Daten ergänzen (`clouds`, `flash`, `drift` mit `stretch`), Symbol `trophy-<Boss-ID>`.
5. Mitwirkende: LAYU + ALTCHA (`vendor/altcha/LICENSE.txt`), **keine Tester-Zeile** (kommt später).
6. Echter Spielstand des Nutzers (weit gespielt): **auf 0.5 verschoben**; sobald er da ist, anonymisierte Fixture `save-v0.3-nutzer.js` (`save-v0.3.js` ist seit
   04.12.2026 der Stand des Mitspielers; Plan 0.1 Punkt 1; Felder vor dem Commit zeigen).
7. Teile aus der MIMO-Welt mit Seltenheit Normal bis Legendär bleiben dunkelviolett (Herkunftsfarbe, bewusst nicht geändert).
Prompts je Etappe: `Ausgaben/prompts-0.4.md` (nur den passenden Abschnitt lesen). Grundlagen:
- `docs/feedback-0.4.md` – am 04.12.2026 gelöscht (alles umgesetzt: Ultimative als 4. Wahl auf Ebene 6, Seelenklinge,
  Sturmgipfel-Versatz vor MIMO, Magierfarbe). Liegt online noch im Branch, weil `publish.ps1` nichts löscht.
- `docs/welten/sturmgipfel.md` – neue Welt; kommt VOR die MIMO-Dimension: Sturmgipfel bekommt `waveOffset` 60,
  MIMO rückt auf 72 (`difficulty.hp`, `scoreFactor`, `unlock`, `tierOffset`, Belohnungen mit verschieben;
  Spielstände, die schon in MIMO sind, bedenken)
- `docs/roadmap.md` Abschnitt 0.4 – Controller (Xbox/PlayStation/Steam Deck, Menüs komplett per Controller)
- `docs/beschluss-turm-dungeons.md` – Turm 0.6 (am 04.12.2026 aus 0.5 verschoben), Dungeons ab 0.7: Systeme so bauen, dass sie wiederverwendbar sind
- `docs/ideen-0.5.md` – Ideen für 0.5 (Elite-Varianten), nicht in 0.4
- Restliche Texte auf `G.t()`: in kurzen eigenen Sitzungen pro Datei (Datendateien: talents, abilities, items,
  quests, enemies, worlds, companions, summons, classes, upgrades, prestige, crafting, chests) – **nicht in Etappe E**

## Offene Punkte aus 0.3.3
- ✔ Vom Nutzer getestet, alles in Ordnung (02.12.2026): Umzug mit eigenem Spielstand, Testnachricht über das
  Kontaktformular, Handy-Leistung bei vielen Gegnern
- Handy-Leistung in 0.4 prüfen: entfällt (Beschluss Mobil oben). Stellschraube für später: `js/data/waves.js:42`, `maxAliveCap`
- Nach dem nächsten Spieltest nachjustieren: `js/data/balance.js:16` (Gegner), Noten der Meisterschaft
  `js/data/mastery.js:23`; Nekromant/Bestienzähmer prüfen (Verbündete fallen seit 0.3)
- ✔ ALTCHA-Lizenztext (MIT, samt Svelte) liegt in `vendor/altcha/LICENSE.txt`; für Steam/App mit ausliefern
- `README.md` liegt nur online in `mimo` (aus dem Anlegen des Repos) – harmlos, bei Gelegenheit löschen
  (`publish.ps1` löscht nichts, siehe unten)

## Bekannte Baustellen
- Zustände (Gift/Verlangsamung) wirken nicht auf Verbündete: `js/systems/summons.js:67` (`damageAlly` ignoriert
  Effekte, bewusst einfach)
- `js/systems/talentEffects.js:807` `_statusArea` legt pro Aufruf ein Optionsobjekt an (Kleinigkeit)
- `publish.ps1:173` löscht online nichts („nur online“) – Löschen per gh-API-Commit (Beispiel 6113db2)
- Nicht über `G.t()`: `<title>`/Meta in `index.html:6` (Linkvorschau), Rechtsseiten `impressum.html`,
  `datenschutz.html`, `kontakt.html` und `umzug/index.html` (bewusst deutsch, bei Englisch 0.9 übersetzen)
- Feuer-Talente/Feuerball in Orange – laut Art-Direction für Gegner reserviert → beim Visual-Overhaul (0.6)
- Altes Repo `magierballerung`: unbenutzte Branches `dev`, `patch/0.1`–`patch/0.4` (verschwinden mit dem Archivieren)
- Künftige Hotfixes, wenn schon 0.4-Spielcode auf `patch/0.4` liegt: eigenen Branch von `main` – dafür `publish.ps1`
  erweitern (Release von wählbarem Branch; Muster `patch/X.Y.Z` ist bereits erlaubt)

## Entscheidungen (mit Grund)
- 8 statt 10 Klassen bis 1.0 – lieber jede Klasse vollständig und hochwertig
- Ränge alle 7 Stufen – mit 6 war der Magier auf Stufe 30 doppelt so schnell wie in 0.1
- Talentpunkte aus Endbossen und die Meisterschaft überstehen Prestige – Prestige soll nicht alles wegnehmen
- Lebensraub nur bei eigenen Treffern; Talent-Folgeschaden ist `noProc` (keine Endlosketten)
- Verbündete mit Leben: Bosse zielen immer auf den Spieler, Begleiter unangreifbar, Leben als Anteil am Spielerleben
- Meisterschaft: Marken je Klasse, beim Stufenaufstieg nur Voraussetzung (nicht verbraucht)
- Weltwechsel: Welle 1 einer neuen Welt ≈ Welle 13 der vorherigen (Leben +6 % je Welt, Schaden 1)
- Umzug 0.3.3: neues Repo mit Custom Domain, altes Repo ohne Domain als Umzugsseite; Speicherschlüssel/`gameId`
  bleiben `magierballerung`
- Release nur auf „Patch hochladen“ + „Ja“; `publish.ps1` lädt nur auf `patch/X.Y`

## Wo liegt was
- `js/main.js` – verbindet alle Systeme, Speicher-Slices, EventBus, Umzug (`receiveTransfer`), Rechts-Links
- `js/core/i18n.js` + `js/data/lang/de.js` – Texte; `js/core/events.js` – Ereignis-Bus
- `js/data/talents.js` / `js/systems/talents.js` / `js/systems/talentEffects.js` – Talente
- `js/systems/skillTree.js`, `js/data/abilities.js`, `js/systems/abilities.js` – Fähigkeiten
- `js/systems/combat.js`, `js/entities/player.js` – Treffer, Zustände / Spielerwerte (Getter)
- `js/entities/enemy.js`, `js/systems/enemyAI.js`, `js/systems/enemySystem.js` – Gegner, Zielwahl, Treffer
- `js/systems/summons.js` / `js/systems/allyAI.js` / `js/data/summons.js` – Verbündete
- `js/data/mastery.js` / `js/systems/mastery.js` – Klassen-Meisterschaft
- `js/data/worlds.js`, `js/data/waves.js`, `js/systems/waves.js`, `js/data/balance.js` – Welten, Wellen, Balance
- `js/save/saveManager.js`, `js/save/slots.js`, `js/save/migrations.js`, `js/save/transfer.js` – Speichern, Plätze, Umzug
- `js/data/config.js` – Version, Speicherschlüssel, `G.legal` (Impressum/Datenschutz/Kontakt)
- `umzug/` – Umzugsseite der alten Adresse (`publish.ps1 -MovePage`); `impressum.html`, `datenschutz.html`,
  `kontakt.html`, `vendor/altcha/` – Rechtsseiten und Kontaktformular
- `js/data/patchnotes.js` + `CHANGELOG.md` – Patchnotes (wortgleich)
- `publish.ps1` – Hochladen auf den Patch-Branch, Release, Tags, Umzugsseite (gh CLI)

## Tests
- Immer über `tests/run-tests.ps1` – gibt nur „name: x/y bestanden“ bzw. die fehlgeschlagenen Prüfungen aus
- Während der Arbeit nur betroffene Seiten: `powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1 -Only talents,abilities`
- Alle Seiten nur vor „Patch hochladen“ (einige Minuten); Seiten mit Spiel-iframe laufen in Echtzeit
- Seiten: abilities, allies, balance, classes, controls, crafting, enemies, game, i18n, items, mastery, patchnotes, polish,
  quests, release, save, shop, slots, talentblocks, talents, talenttrees, title, umzug, worlds
