# Patch 0.4 – Plan (Titelbildschirm, Ultimative, Controller, Sturmgipfel)

Stand 02.12.2026 · Branch `patch/0.4` · freigegeben am 02.12.2026. Reihenfolge der Etappen = 0 → A → B → C → D → E.
Beschlüsse: `docs/feedback-0.4.md` (umgesetzt, am 04.12.2026 gelöscht), `docs/welten/sturmgipfel.md` (entschieden, hier nur umgesetzt). Elite-Varianten: 0.5.
Speicherformat heute `CURRENT_VERSION` 13. Jede Etappe endet mit Tests (`tests/run-tests.ps1 -Only …`),
CHANGELOG/Patchnotes-Eintrag (wortgleich), Commit und Update von `docs/uebergabe.md`. Neue Texte nur über `G.t()`.

**⛔ SPERRE:** 0.4 wird nicht veröffentlicht, bevor der echte Spielstand des Nutzers mit der neuen Version getestet wurde. Bei
„Patch hochladen“ daran erinnern und anhalten. Die künstliche Testvorlage ersetzt diesen Test nicht.

**Stand:** 0a (Speicher) und 0b (Anzeige + Verwaltung, Sicherung von vor 0.4 wiederherstellbar) fertig am 02.12.2026. 0c nach OK des
Nutzers; Banner und Trophäen kommen mit den Weltszenen in 0c.

**Beschluss 03.12.2026:** Voller Fokus auf Mobil erst mit der App nach 1.0. Für 0.4 entfallen Handy-Feinschliff und alle Testpunkte
„Handy-Leistung“ (1, 2a, 2b) sowie „Handy“ in den Nutzertests. Touch muss weiter funktionieren.

| Etappe | Inhalt | Speicher | Aufwand |
|---|---|---|---|
| 0 | Titelbildschirm, 3 Spielstand-Plätze | 13 → 14 + globaler Schlüssel | groß (2–3 Sitzungen) |
| A | Ultimative im Talentbaum, Seelenklinge | 14 → 15 | groß (2 Sitzungen) |
| B | Controller, freie Tastenbelegung | 15 → 16 | groß (2–3 Sitzungen) |
| C | Sturmgipfel: Welt, Besonderheiten, 6 Gegner | 16 → 17 | groß (2 Sitzungen) |
| D | Zyklonwächter, Blitzschmied, Aeryx | nein | groß (2 Sitzungen) |
| E | Balance, Bugs, Patchnotes | nein | mittel |

---

## 0 – Titelbildschirm mit 3 Spielstand-Plätzen
**Ziel:** Beim Start erscheint der Titelbildschirm (Aufbau, Szenen und Bedienung laut Entwurf „Version 5“,
`Ausgaben/prompts-0.4.md` 1b). Eine Lösung für Web, Desktop und App. Nichts wird geladen oder geschrieben, bis „Spielen“.

### 0.1 Schutz des heutigen Spielstands (zuerst bauen, vor jeder Anzeige)
0. **Künstliche Testvorlage (erledigt):** `tests/fixtures/save-v0.3-kuenstlich.js`, mit dem echten 0.3.3-Code erzeugt, bevor sich
   der Speicher geändert hat: ein voller Stand (Stufe 78) und ein fast leerer (Stufe 1). Der echte Stand folgt (Punkt 1, SPERRE).
1. **Echte Fixture (folgt):** echten 0.3.3-Stand als `tests/fixtures/save-v0.3.js` ablegen, bevor sich das Format ändert.
   Quelle ist der Export des Nutzers in `Ausgaben/` (**nie hochladen**, nie woandershin im Projekt kopieren). Daraus eine
   anonymisierte Fixture: Spielername (Stand und `summary`), Namen in der Rangliste (falls vorhanden; heute stehen dort nur
   Klasse, Werte, Titel-ID) und alle weiteren Freitexte (z. B. Namen der Talentseiten) ersetzen, Prüfsumme neu berechnen.
   Entwurf in `entwurf/` erzeugen, **Liste der ersetzten Felder dem Nutzer zeigen**, erst nach seinem OK nach
   `tests/fixtures/` verschieben und committen.
2. **Schlüssel:** Platz 1 = `magierballerung.save` + `.backup` (unverändert). Platz 2/3 = `magierballerung.save.2` / `.3`
   mit je eigenem `.backup`. Dazu `magierballerung.slots` (gewählter Platz, Merker „einmalige Sicherung angelegt“) und
   `magierballerung.global`.
3. **Einmalige Sicherung:** Vor dem ersten Schreiben durch 0.4 wird der Rohtext von Platz 1 nach
   `magierballerung.save.pre04` kopiert und danach nie überschrieben. Grund: `.backup` hat nur einen Platz und wird beim
   nächsten Import oder Zurücksetzen ersetzt. Scheitert die Kopie (Speicher voll), kommt ein Hinweis mit Export-Angebot.
4. **Kein Platz aktiv = kein Speichern:** `saveManager.save()` läuft heute auch bei `pagehide`/`visibilitychange` und würde
   auf dem Titelbildschirm einen leeren Stand schreiben. Neu: ohne aktiven Platz gibt `save()` `false` zurück; Autosave
   startet erst nach „Spielen“.
5. **Plätze dürfen sich nicht vermischen:** `reset()` von Meisterschaft, Rangliste, Einstellungen und Patchnotes behält
   absichtlich Werte. Beim Wechsel im laufenden Spiel würde die Meisterschaft von Platz 1 in Platz 2 landen. Lösung:
   „Zum Titelbildschirm“ (Pausenmenü) speichert und **lädt die Seite neu** (Entscheidung 1).
6. **Neuere oder unlesbare Stände nie überschreiben:** Heute startet das Spiel bei „neuere Version“ neu, und der Autosave
   ersetzt danach den Stand. Künftig sperrt sich der Platz („Neuere Spielversion nötig“ bzw. „Nicht lesbar – Export,
   Sicherung laden“); geschrieben wird erst nach bewusster Wahl.

### 0.2 Was gehört wohin
- **Pro Platz:** alle Slices, auch Meisterschaft, Name/Titel, Quests und `leaderboard.currentRunId`.
- **Global:** `settings`, Einträge der Rangliste (`runs`, `nextId`), `patchnotes.lastSeen`.
- Die Slices bleiben registriert und stehen weiter im Spielstand (Export vollständig, Format unverändert). Beim normalen
  Laden gewinnt der globale Stand. Beim ersten 0.4-Start wird er aus Platz 1 gefüllt.
- **Import:** Einstellungen und `lastSeen` bleiben wie auf dem Gerät. Ranglisten-Einträge werden zusammengeführt
  (Schlüssel `classId` + `date`, neue Nummern, `currentRunId` umgesetzt). Ohne das würde ein Import die Rangliste der
  anderen Plätze ersetzen.
- `_trim()` der Rangliste darf laufende Einträge der anderen Plätze nicht entfernen (Platz-Nummer am laufenden Eintrag).
- **Migration 13 → 14:** rein (kein Zugriff auf `localStorage`), markiert nur den laufenden Ranglisten-Eintrag mit Platz.
  Das Anlegen von `magierballerung.global` macht der Start-Code.

### 0.3 Schreibgeschützte Charaktervorschau
`js/save/slots.js` → `preview(platz)`, einmal beim Öffnen und nach Import/Kopieren/Löschen (nie pro Frame):
1. Rohtext nur mit `storage.getItem` lesen und `JSON.parse`.
2. `SaveFormat.validateSave` + `migrateSave`: arbeitet schon heute auf einer **Kopie**; das Ergebnis bleibt im Speicher
   des Browsers und wird **nicht** zurückgeschrieben. Migriert wird erst beim Spielen (mit Sicherung wie bisher).
3. Daraus Klasse, Stufe, Welt, Welle, Spielzeit, Name, besiegte Weltbosse (`bossKills`) – Erweiterung von `summarize`.
4. Aussehen: eigene `G.Inventory`-Instanz ohne Rückrufe, nicht beim saveManager angemeldet; `classIdProvider` zuerst
   setzen (Transmog braucht die Klasse), dann `deserialize` und
   `equipmentLook.build(classId, (s) => inv.appearanceItem(s))` + `draw()` wie in `inventoryMenu.js`. Ohne Ausrüstung
   `classVisuals.js`.
5. Bestie/Diener nur als Zeichnung aus `G.summonData` (kein SummonSystem; Diener werden nicht gespeichert).
6. Fehler ergeben eine Karte „Nicht lesbar“ statt eines Abbruchs.

Testbar: Der Speicher im Test wirft bei jedem `setItem`/`removeItem`; die Rohtexte aller Plätze bleiben Byte für Byte gleich.

### 0.4 Anzeige und Verwaltung
- Szene in eigenem Canvas; eigene Zeichenschleife nur, solange der Titel sichtbar ist. Spiel-Loop startet erst mit
  „Spielen“. Szenen als Daten (`js/data/titleScenes.js`, je Welt-ID; Sturmgipfel folgt in C). Himmel und Silhouetten
  liegen im Offscreen-Cache, live laufen nur Funken, Feuer und Orbit; Anzahl nach Effektqualität.
- Im Entwurf kreisen 6 Plätze, das Spiel hat **7** (zwei Ringe) – Entscheidung 2.
- „Mitwirkende“ braucht echten Inhalt – Entscheidung 3. Desktop-„Beenden“: nur Platz im Aufbau, nichts Sichtbares.
- Verwalten: umbenennen (= Spielername im Stand), kopieren, Export/Import, löschen. Löschen zeigt die Zahl der
  Legendären/MIMO-Items und verlangt eine zweite Bestätigung; der Stand bleibt als `.backup` des Platzes
  wiederherstellbar. Ein belegter Platz wird nie still überschrieben.
- **Umzug (`#umzug`):** Platz 1 leer → direkt dorthin. Sonst Auswahl des Zielplatzes (freier Platz vorgewählt); belegter
  Platz nur nach Rückfrage und mit Sicherung. Das Fragment wird weiter sofort aus der Adresse entfernt.
- **Datenschutz:** `datenschutz.html` Abschnitt 5 nennt die Speicherschlüssel und muss **zusammen mit Etappe 0 live gehen**
  (neue Schlüssel, Löschen einzelner Plätze, was danach gespeichert bleibt). Wortlaut erst nach Freigabe des Nutzers
  einbauen. Freigegeben am 02.12.2026, samt (standardmäßig nicht angehaktem) Häkchen „Sicherungskopie auch löschen“ beim Löschen eines Platzes (bei
  Platz 1 auch `magierballerung.save.pre04`). Ein Test vergleicht die Schlüssel im Code mit denen in Abschnitt 5.
- Patchnotes öffnen sich nicht mehr von selbst, stattdessen „NEU“-Abzeichen (Entscheidung 4).
- Die Fokus-Navigation (`js/ui/focusNav.js`: Pfeile, Enter, Zurück) entsteht hier und ist dieselbe, die B für alle Menüs nutzt.

**Dateien:** neu `js/save/slots.js`, `js/ui/titleScreen.js`, `js/ui/titleScene.js`, `js/ui/focusNav.js`,
`js/data/titleScenes.js`, `tests/title.test.html`, `tests/slots.test.html`, `tests/fixtures/save-v0.3.js`; geändert
`saveManager.js`, `migrations.js`, `main.js` (Startablauf), `config.js` (zusätzliche Schlüssel), `leaderboard.js`,
`saveMenu.js`, `index.html`, `css/style.css`, `de.js`.
**Speicher:** ja (13 → 14, neue Schlüssel; alte Schlüssel und `gameId` unverändert).
**Tests:** Stände 0.0/0.1/0.2/0.3 landen vollständig in Platz 1; Vorschau schreibt nichts; `pagehide` auf dem Titel ändert
nichts; Platz 2 neu → keine Meisterschaft von Platz 1; Kopieren/Löschen/Import je Platz; Umzug mit leerem und belegtem
Platz 1; Speicher voll; neuere Version bleibt unberührt. Sechs Testseiten laden `index.html` im iframe (balance, classes,
mastery, patchnotes, release, umzug): Sie starten künftig über `G.game.title.play(1)` und sichern **alle** neuen Schlüssel.
**Aufwand:** groß. 0a Speicher + Tests, 0b Anzeige + Verwaltung, 0c Szenen + Handy/Steam Deck.
**Risiken:** Datenverlust (0.1, eigene Teil-Etappe vor jeder Optik); Speichergrenze ca. 5 MB (Größe eines großen Stands mit
300 Items messen); zwei Tabs auf demselben Platz überschreiben sich (wie heute; Hinweis über das `storage`-Ereignis).
**Testpunkt Handy-Leistung 1 (Nutzer):** Titelbildschirm 2 min offen lassen (flüssig, Gerät nicht heiß), danach Welle 20+
mit vielen Gegnern. Vergleich: heutiger Stand ist in Ordnung.

## A – Ultimative im Talentbaum + Seelenklinge
**Ziel:** Genau eine Ultimative pro Klasse, 4. Wahl auf Ebene 6 jedes Baums (Schlüsselstein **oder** Ultimative).

| Klasse | Ultimative | heute |
|---|---|---|
| Magier | Schwarzes Loch | Fähigkeit Stufe 18 → wird Ultimative |
| Nekromant | Schattenmonarch | Fähigkeit Stufe 18 → wird Ultimative |
| Bestienzähmer | Bund der Wildnis (`wildBond`) | vorhanden, im Text schon „Ultimative Fähigkeit“ |
| Krieger | Kriegsbanner (neu) | Hinrichtung bleibt normale Fähigkeit |
| Waldläufer | Jagdmond (neu) | Frostpfeil bleibt normale Fähigkeit |

- **Daten:** `ultimates[classId]` in `abilities.js` (aus `byClass` herausgelöst, IDs und `byId` bleiben). Je Baum ein Talent
  `<baum>_ultimate` mit `grants`, beim Laden aus einer Vorlage erzeugt – neue Klassen bekommen es automatisch.
  225 → 240 Talente. `choice`-Regeln in `talents.js` gelten schon für beliebig viele Wahlen.
- **Ultimativ-Platz:** `skillTree.ultimate()` ergibt sich aus `grants` (nichts zu speichern), `equip()` lehnt Ultimative auf
  Platz 1–4 ab. Taste **5 / G**, Touch-Knopf, Controller in B. Rang wie bisher ab Stufe 18 gerechnet.
- **Bausteine (wiederverwendbar, mit Test in `talentblocks`):** Banner-Zone (Aura für Spieler und Gegner, Verlängerung je
  Kill, End-Schockwelle), Markierung mit Stapeln + Schlag auf alle Markierten am Ende, zeitweise `count`/`pierce` für jeden Schuss.
- **Porträt-Einblendung** ca. 0,5 s, gezeichnet aus den vorhandenen Figuren, gepoolt, in den Einstellungen abschaltbar;
  das Spiel läuft weiter.
- **Seelenklinge** (ID bleibt): Normalangriff-Kill → 2 % Leben + 3 Mana. Schattenmonarch aktiv: Normalangriff-Kill →
  Schattendiener 8 s (`on: 'kill', if: { source: 'basic', buff: 'shadowMonarch' }, do: raiseFrom`; `maxHard` gilt).
- **Zwei Talente laufen sonst ins Leere:** „Ewiger Monarch“ (`nr_eternal`) ist selbst Schlüsselstein und verstärkt nur den
  Schattenmonarchen – beides zusammen geht nicht mehr (Entscheidung 5). „Schwerkraftbrunnen“ (`ma_gravity`, Ebene 4)
  verstärkt nur das Schwarze Loch (Entscheidung 6).

### Was passiert mit Spielständen, die ihre Ultimative heute nutzen?
Betroffen sind Magier, Nekromant und Bestienzähmer ab Stufe 18. Ebene 6 braucht 18 Punkte in **einem** Baum: ohne Endboss
Stufe 54, mit 3 verschiedenen Endbossen Stufe 45, mit allen 6 Stufe 36.

| Stand | Ergebnis nach dem Update |
|---|---|
| unter Stufe 18 | ändert nichts, sie kommt nur später |
| ab 18, aber weniger als 18 Talentpunkte | Ultimative weg bis 18 Punkte; Hinweis nennt, wie viele noch fehlen |
| 18+ Punkte, Ebene 6 nicht erreicht | zwischen den Wellen umverteilen (kostenlos, wie bisher), dann wieder da |
| Schlüsselstein gewählt | bleibt gewählt; Ultimative per Klick zwischen den Wellen tauschbar |
| nach Prestige | Ultimative wie Schlüsselsteine neu erspielen; Endboss-Punkte bleiben |

- Alle verteilten Punkte bleiben unangetastet (Ausnahme Seelenklinge), weil Umverteilen immer kostenlos ist.
- **Migration 14 → 15:** Ultimative aus `skills.slots` nehmen. Wurde ein Platz frei, nicht ausgerüstete Fähigkeiten aus
  `autoSlotted` streichen, damit `sync()` den Platz mit einer vorhandenen füllt (sonst bliebe er leer). `legacyRanks`
  bleiben. Der Hinweis-Merker liegt im Slice `skills` und wird erst nach Bestätigung gelöscht.
- **Seelenklinge-Punkt:** Achtung, nur diesen Punkt zu entfernen macht Ebene 5/6 ungültig; `talents.validate()` würde dann
  die **ganze Seite** leeren. Die Migration nimmt deshalb auf jeder Seite Ebene 4, 5 und 6 des Baums „Schattenkrieger“
  zurück (höchstens 7 Punkte, sofort frei); die übrige Verteilung bleibt. Talent-IDs stehen fest in der Migration.
- **Hinweis beim ersten Start** (einmalig, passend zum Stand): was sich ändert, welche Punkte frei sind, Knopf „Talente
  öffnen“. Zusätzlich in den Patchnotes unter „Balance“.

**Dateien:** `abilities.js` (Daten/System), `talents.js` (Daten), `skillTree.js`, `talentEffects.js`, `player.js`, `hud.js`,
`touchControls.js`, `skillTreeMenu.js`, `main.js`, `effects.js`, `migrations.js`, neu `js/ui/ultimatePortrait.js`.
**Speicher:** ja (14 → 15).
**Tests:** `talents` (240, 4. Wahl, Tausch), `talenttrees`, `talentblocks`, `abilities`, `classes`, `release`: Fälle der
Tabelle als Stände, Seelenklinge-Rückgabe auf allen drei Seiten, kein Fall „ganze Seite leer“.
**Balance:** Schaden/Überleben über 120 s gegen die Schlüsselsteine messen, Ziel ±15 %. Schattenmonarch, Schwarzes Loch und
Bund der Wildnis haben heute 20–30 s Abklingzeit, die neuen 70–75 s – angleichen (Entscheidung 7).
**Aufwand:** groß. **Risiken:** Verlust wird als Strafe empfunden (Hinweis, kein leerer Platz); 4 Karten auf schmalen
Bildschirmen (`.talent-items` bricht schon um, prüfen).

## B – Controller + freie Tastenbelegung
**Ziel:** Spiel und alle Menüs komplett per Controller; Tastatur und Controller frei belegbar. Maus/Touch unverändert.
- **Aktionen statt Tasten:** `js/data/controls.js` (Aktionen + Standardbelegung), `js/core/controls.js` (Belegung, Konflikte,
  Symbole). Heute stehen Tasten fest in `input.js`, `main.js` und 11 Menü-Dateien; alle fragen künftig
  `G.controls.matches(e, 'menuSkills')`. Esc bleibt immer Zurück, F3 Debug.
- **Gamepad:** `js/core/gamepad.js`, abgefragt in `GameLoop._frame` (neuer Haken `onFrame`), weil `update()` in Menüs
  pausiert. Linker Stick → `input.virtualAxis`, rechter Stick → Zielpunkt. Totzone einstellbar, Verbindungsabbruch → Pause.
  Vibration optional, abschaltbar.
- **Vorschlag Belegung** (Daumen bleibt am Zielstick): RT Angriff, LT/LB/RB/A Fähigkeit 1–4, Y Ultimative, B zurück,
  X Interagieren/Item-Aktion, Menü-Taste Pause, Ansicht-Taste Menü-Übersicht, Steuerkreuz Schnellmenüs.
- **Zielhilfe:** leichter Winkelzug (höchstens 8°) nur bei Controller, abschaltbar. „Zur Maus“-Fähigkeiten (Schwarzes Loch,
  Meteor, Phasensprung) zielen mit Stick-Auslenkung = Entfernung.
- **Menüs:** `focusNav.js` aus Etappe 0 auf alle Overlays (inkl. Inventar-Raster, Regler, Tooltips bei Fokus, Schultertasten
  = Reiter, Rückfragen, Klassenauswahl, Niederlage, Stufenaufstieg). Namen per Bildschirmtastatur (auch Steam Deck).
- **Symbole je Gerät** (Xbox/PlayStation/Tastatur) über `G.t()`, wechseln mit der letzten Eingabe. Feste Tastennamen in
  `index.html` (`hud-key`) und im Text `pause.controls` kommen dann aus der Belegung.
- **Dateien:** neu `data/controls.js`, `core/controls.js`, `core/gamepad.js`, `tests/controls.test.html`; geändert `input.js`,
  `gameLoop.js`, `player.js` (Zielen), `hud.js`, alle Menüs, `settings.js`, `saveMenu.js`, `index.html`, CSS, `de.js`.
- **Speicher:** ja (15 → 16): `settings.bindings` (Objekt; `settings.js` kann bisher nur einfache Werte), `aimAssist`,
  `deadzone`, `vibration`. Unbekannte Belegung → Standard. Liegt global (gilt für alle Plätze).
- **Tests:** simuliertes Gamepad (Achsen, Totzone, Trennen); jedes Overlay öffnen → Fokus sichtbar, alles erreichbar, B
  schließt; doppelte Belegung → Tausch-Frage; Umbelegen überlebt Neuladen. **Nutzer:** echter Xbox-/PlayStation-Controller, 1280×800.
- **Aufwand:** groß. **Risiken:** vergessene feste Taste (Test sucht `e.code ===` in `js/`), Gamepad API unter `file://`
  je Browser verschieden (früh prüfen), Firefox-Zuordnung ohne `standard`.

## C – Welt Sturmgipfel
**Ziel:** Neue Welt `storm` zwischen `crystal` und `mimo`, laut `docs/welten/sturmgipfel.md`.

| Wert | Kristallhöhlen | **Sturmgipfel** | MIMO alt → neu |
|---|---|---|---|
| `waveOffset` | 48 | **60** | 60 → 72 |
| `difficulty.hp` | 1,24 | **1,30** | 1,30 → 1,36 |
| `scoreFactor` | 3 | **4** | 4 → 5,2 |
| `tierOffset` | 16 | **20** | 20 → 24 |
| Belohnung × / Item-Stufe / Seltenheit | 2,6 / 12 / 0,6 | **3,0 / 14 / 0,8** | 3,5 / 16 / 1 → 4,0 / 18 / 1 |
| Erstsieg | 8 000, legendär | **11 000, legendär + MIMO-Chance (D)** | 15 000, MIMO (bleibt) |

**Folge für Spieler in MIMO** (aus den Formeln gerechnet): Leben normaler Gegner +23 % (Welle 1), +21 % (10), +19 % (20);
Schaden +16 / +15 / +13 %; Endboss-Leben Welle 10 +20 %. Ausgleich: bessere Belohnungen. Welle und Bestwerte bleiben
(Entscheidung 8). Ein laufender Meisterschafts-Lauf behält seinen gespeicherten Weltfaktor.
- **Bestandsschutz / Migration 16 → 17:** neues Feld `worlds.keepUnlocked: ['mimo']`, wenn Kristallhöhlen-Bestwelle ≥ 10 ist
  (`progress.crystal` **und** `waves`, falls Kristall die aktuelle Welt ist), MIMO in `knownUnlocked` steht oder die aktuelle
  Welt ist. Ohne das würde `deserialize` Spieler aus MIMO in den Wald werfen. `isUnlocked` prüft das Feld mit. Beim Prestige
  verfällt es wie jeder Weltfortschritt. Der Sturmgipfel selbst ist für sie sofort frei.
- **Talentpunkt:** Aeryx kommt in `bossIds` (7 Bosse), Obergrenze bleibt 30.
- **Welt-Besonderheiten:** `js/systems/worldHazards.js`, Daten `hazards` an der Welt (auch für Turm/Dungeons nutzbar).
  Windböe: 1,2 s Streifen, dann 1,5 s Schub auf Spieler und Gegner – neu ist ein Schub am Spieler (gibt es nicht), begrenzt
  auf 40 % des Lauftempos. Blitzeinschlag: Warnkreis 1,0 s, trifft alle. Ab Welle 3 (Entscheidung 9), in Bosswellen aus.
- **Gegner (Daten in `enemies.js`):** Funkenwicht, Windgeist, Donnerschamane, Blitzgolem, Gewitterwolke neu, Harpyie
  wiederverwendet. Neue Aktionsarten in `enemyAI.js` + Warnung in `enemyVisuals.js`: `groundStrike` (Warnkreis),
  `strikeLine`, Kettenentladung bei `explode`, Stoß bei Treffer. `windup` ≥ 0,2 s. Treffer nur über `sys.hitArea()`.
- **Überall ergänzen, wo Welten aufgezählt sind:** `effects.js` (`worldLooks`), `crafting.js` (`byWorld`, 1–2 neue
  Materialien), `equipmentLook.js` (Blitzadern), `world.js`/`weather.js` (Deko, Wetter), Titelszene aus Etappe 0.
- **Geprüft:** `equipmentLook` leitet die Pracht (0–6) aus der Position der Welt ab. Sturmgipfel bekommt 5, MIMO steigt von
  5 auf 6; kein vorhandenes Item wird schlichter.
- **Speicher:** ja (16 → 17). **Tests:** `worlds` (Freischaltung, Bestandsschutz, Prestige), `balance` (Reihenfolge, Welle 1 ≥
  Welle 10 davor), `enemies` (Warnzeiten, Trefferflächen), `crafting`, `polish`, `release`; neue Gegner im Leistungstest.
- **Aufwand:** groß (C1 Welt + Migration + Besonderheiten, C2 Gegner). **Risiken:** Schub in Ecken/Rand, Lesbarkeit
  (Blitze gelbweiß, Warnung rot/orange), MIMO-Spieler überrascht (Hinweis).
- **Testpunkt Handy-Leistung 2a (Nutzer):** Sturmgipfel Welle 20+ mit 80 Gegnern, Böe und Blitzen.

## D – Bosse
**Ziel:** Zyklonwächter und Blitzschmied (Mini-Bosse), Sturmfürst Aeryx (Endboss, 3 Phasen).
- **Phasen:** Heute gibt es nur `enrage` (eine Schwelle). Neu `phases: [{ threshold, patterns, … }]`; `enrage` bleibt als
  Sonderfall gültig, alte Bosse unverändert. Boss-Balken zeigt alle Schwellen. Beim Phasenwechsel kurze Pause, Boss unverwundbar ≤ 1 s.
- **Aktionsarten:** Tornado (wandert, zieht an), Sog + Druckwelle, Blitzstäbe (zerstörbare Gegner ohne Belohnung) mit Stromwand,
  Sturzflug mit Linie, Federhagel (vorhandene `barrage`/`nova`). Kartenweit als **ein** Baustein `mapPattern` (Kreise, Linien,
  Gitter, Spiralen, Ruhepunkte, Schub): Himmelsriss, Großer Sturmruf, Donnernetz, Gewitterherz sind nur Daten.
- **Kartenweit** heißt: die Arena um den Spieler beim Auslösen (die Karte ist 4096×4096, der Bildschirm zeigt nur einen
  Teil). Der Kampfbereich ist ein Sturmring (Radius ca. 900). Vorwarnung 1,2 s, Ruhepunkte immer sichtbar und mit dem
  Tempo der langsamsten Klasse erreichbar – beides prüft ein Test rechnerisch.
- **Werte (Start):** Aeryx Leben 3000, Schaden 29 (Kristallwächter 2000/24, MIMO-Wächter 3200/30). Mini-Bosse Leben 1100–1200
  (vorhandene: 800–1100). Auftritt über `showBossIntro`.
- **MIMO-Waffen-Chance heute:** Endboss 3 Drops mit je 2,7–3,0 % MIMO; nur 1 von 8 möglichen Unikaten ist die Klassenwaffe
  → **ca. 1,0 % je Sieg** (Kristall 1,0 %, MIMO-Welt 1,1 %). Vorschlag: eigener Zusatzwurf **5 % je Sieg**, **15 % beim
  Erstsieg** zusätzlich zum garantierten legendären Item (Entscheidung 10). Mit den normalen Drops insgesamt ca. 6 %.
- **Transparenz:** `rewards.bossBonus = { mimoWeapon: 0.05, firstWin: 0.15 }` in `worlds.js`; `itemGen.bossBonusChance()` liefert
  die Zahl für Wurf **und** Weltenmenü („MIMO-Waffe (Zusatzwurf): 5 %“). Waffe über `generate({ rarity: 'mimo', type:
  'weapon', classId })`, geschützt, Herkunft Sturmgipfel. Nur gegen den Weltboss, nicht für beschworene Gegner.
- **Dateien:** `enemies.js`, `enemyAI.js`, `enemySystem.js`, `enemyVisuals.js`, `waveHud.js`, `worlds.js`, `itemGenerator.js`,
  `worldMenu.js`, `main.js`, `talents.js` (`bossIds`), `companions.js`/`crafting.js` nur falls Belohnung gewünscht.
- **Speicher:** nein (`bossKills`, `firstBossKills` sind nach ID offen).
- **Tests:** `enemies` (Phasen, Vorwarnung, Ausweg, Aufräumen bei Niederlage/Weltwechsel), `worlds` (Anzeige = Wurf, Erstsieg
  einmal), `balance` (Boss zwischen Kristall und MIMO). **Nutzer:** Kampf mit Nahkampf- und Fernkampfklasse, Controller, Handy.
- **Aufwand:** groß (D1 Phasen + Mini-Bosse, D2 Aeryx). **Risiken:** unfair auf kleinen Bildschirmen (Ruhepunkte im
  Sichtfeld), viele Effekte gleichzeitig (Pool/Limit), höchstens 8 Aktionen je Gegner (`MAX_ACTIONS` bei Phasenlisten prüfen).
- **Testpunkt Handy-Leistung 2b (Nutzer):** Aeryx Phase 2 und 3. Falls es ruckelt: zuerst Effekte über die Qualitätsstufe
  senken, dann `maxAliveCap` (`js/data/waves.js:42`) für schmale Bildschirme.

## E – Balance, Bugs, Patchnotes
- Spieltest-Rückmeldungen: `balance.js`, Noten in `mastery.js` (neue `scoreFactor`), Nekromant/Bestienzähmer nach A neu messen,
  Ultimative gegen Schlüsselsteine, Sturmgipfel/MIMO-Übergang.
- **Spieltest-Frage:** Die Ultimative gibt es erst ab ca. Stufe 36–54 (18 Punkte in einem Baum). So umgesetzt wie beschlossen;
  Tester fragen, ob das zu spät kommt.
- Abschnitt 1c aus `feedback-0.4.md` (gelöscht) ist mit 0.3.1/0.3.2 umgesetzt; nur nachmessen (ca. 1 Legendäres pro 10 Wellen, auch mit
  Sturmgipfel).
- Patchnotes/CHANGELOG glätten, `technik.md` (Plätze, Aktionen, Phasen, Besonderheiten), Fixtures, alle Testseiten.
  Übrige `G.t()`-Texte der Datendateien laufen in eigenen Sitzungen, nicht hier.
- **Speicher:** nein. **Tests:** alle. **Aufwand:** mittel. **Risiken:** MIMO-Balance nur mit hohem Stand testbar (Teststand anlegen).

---

## Entscheidungen (beschlossen 02.12.2026: 1-12 alle wie empfohlen, fett = gilt)
1. **Rückkehr zum Titelbildschirm:** Seite neu laden oder im laufenden Spiel umschalten? → **Neu laden** – sicherste Trennung
   der Plätze; Nachteil: Browser-Vollbild endet dabei (Desktop-Version nicht betroffen).
2. **Orbit:** 6 oder alle 7 Ausrüstungsplätze? → **Alle 7**, sonst fehlt ein Ring.
3. **„Mitwirkende“:** → **Idee & Entwicklung: LAYU · ALTCHA-Lizenz (MIT)**. Keine echten Namen. Eine Tester-Zeile kommt nur
   dazu, wenn der Nutzer Spitznamen nennt (noch keine genannt, kein Platzhalter).
4. **Patchnotes nach Update:** automatisch öffnen oder nur „NEU“-Abzeichen + Karte auf dem Titel? → **Nur Abzeichen + Karte**;
   der Hinweis zu Ultimative/Seelenklinge erscheint trotzdem einmal.
5. **„Ewiger Monarch“** (Schlüsselstein, sonst wirkungslos): → **Neuer Effekt, Name bleibt:** „Stirbt ein verfluchter Gegner
   durch dich, verkürzen sich alle Abklingzeiten um 0,5 s (höchstens 1,5 s pro Sekunde).“ Passt zum Fluch-Baum, vorhandene
   Bausteine. Punkt bleibt gesetzt, tauschbar.
6. **„Schwerkraftbrunnen“** (Magier, Ebene 4): → **Erweitern:** „Flächenzauber +15 % Radius; Schwarzes Loch +30 % Radius und
   Zugkraft.“ Reine Verbesserung, keine Rückgabe nötig.
7. **Abklingzeiten der Ultimativen:** → **Alle auf 60–75 s, dafür deutlich stärker** (Schwarzes Loch, Schattenmonarch, Bund der
   Wildnis werden zum Höhepunkt statt Dauerfähigkeit). Endwerte aus der Messung in A.
8. **Laufende MIMO-Spielstände** (Gegner ca. +20 % Leben): Welle behalten oder zurücksetzen? → **Behalten**, mit Hinweis und
   besseren Belohnungen; Ausweichen in den Sturmgipfel ist möglich.
9. **Windböen/Blitzeinschläge:** immer oder ab höherer Welle? → **Ab Welle 3**, seltener Beginn, häufiger bis Welle 15.
10. **MIMO-Waffe bei Aeryx:** → **5 % Zusatzwurf je Sieg, 15 % beim Erstsieg** (heute ca. 1 % je Endboss). Nach Prestige zählt der
    Erstsieg erneut, wie bei allen Welten.
11. **Taste der Ultimativen:** → **5 und G** (frei; Leertaste würde angeklickte Knöpfe erneut auslösen).
12. **Seelenklinge-Rückgabe:** Ebene 5/6 desselben Baums kommt zwingend mit zurück (höchstens 7 Punkte). → **So umsetzen**,
    Hinweis erklärt es. (Kein neuer Beschluss, nur die Folge der Ebenen-Regel.)
