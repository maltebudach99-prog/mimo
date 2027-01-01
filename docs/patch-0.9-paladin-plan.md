# Patch 0.9 „Paladin“ – Bauplan

**✔ Veröffentlicht am 01.01.2027** als Desktop-Release `v0.9` (Commit ff18efc auf `patch/0.9`, Speicherformat 24, `G.MIN_DESKTOP` 0.6.1). Vorher: Leistung gleich v0.8, alle Tests 1186/1186, Umstieg 0.8 → 0.9 ok, Vorabtest (ZIP und Update 0.8 → 0.9) durch den Nutzer ok. Hotfixes über `patch/0.9.Z`.

Verlauf bis zum Release – Stand 31.12.2026, Etappe **P3** (Talente und dunkler Weg) gebaut; Reihenfolge P3 → P3b Balance → P4 → Release. Bis 28.12.2026 Etappe P1 (Bauplan und Figur-Entwurf). Arbeitsbranch `patch/0.9`.
Klasse: `docs/klassen/paladin.md`. Talente: bestätigt (28.12.2026), Liste in Abschnitt 6. Alle Zahlen sind **Startwerte** und werden in P4 gemessen.
Grundlage: Berichte von daten-designer, balance-analyst, speicher-waechter, code-pruefer, redakteur und art-director (P1).

## 1. Etappen

| Etappe | Inhalt | Abnahme |
|---|---|---|
| **P1** | Bauplan, Figur-Entwurf (`entwurf/0.9-paladin/`, nur lokal), Klassenbeschreibung | Nutzer nimmt Plan und Kontaktbögen ab |
| **P2** spielbar | Klasse, Glaube + Heiliger Zorn, Grundangriff Lichthieb, 7 Fähigkeiten + Himmelsurteil, 3 Waffen, Turm-Waffen, MIMO-Unikat, Figur im Spiel, Steuerung (Tastatur/Controller/Touch), Speicherformat 24 | Tests grün (unten), Paladin von Stufe 1 bis Welle 15 spielbar, kein Fehler in der Konsole, Leistung ≤ 12 ms (95 %) |
| **P2b** Grundangriff (31.12.2026) | Eigene Bewegung je Waffe (Hammer/Flegel schwingen über den ganzen Bogen mit Seitenwechsel, Lanze stößt bis ans Ende), Lichtspur = echte Trefferfläche, Lanze eigene Fläche 125 px / 50°, Klang je Waffe, Treffer-Funken nur Weiß/Himmelblau, Lichtwelle und Zorn im Gedränge deutlicher | Bilder `Ausgaben/0.9-p2b/` (lokal), Test „gezeichnete = echte Reichweite“ (items), Messung je Waffe ±10 % |
| **P3** Talente | drei Bäume, 6 neue Bausteine, dunkler Weg (Aussehen + Lebenspreis), Talent-Symbole | talentblocks/talents grün, jede gefährliche Kombination (Abschnitt 8) hat einen Test |
| **P3b** Balance (neu 31.12.2026) | Grund: ein echter 0.8-Spielstand macht über seine sieben Items ≈ 468× so viel Schaden (Zahlen lokal in `Ausgaben/spielstaende-0.8/notizen.md`), das Spiel ist zu leicht. Inhalt: sehr hohe Item-Werte über einer Grenze mit abnehmendem Ertrag; +10 keine Verdoppelung mehr; Gegner der normalen Welten zäher; MIMO-Dimension und Turm so angepasst, dass niemand festhängt. Genaue Werte erst nach Messung und Freigabe durch den Nutzer; die Spielstände bleiben lokal, nie hochladen | Messung vorher/nachher, Freigabe der Werte durch den Nutzer |
| **P4** Abschluss | Titelfigur, Porträt + Ultimativ-Porträt (hell/dunkel), Klänge, Balance-Messung, Patchnotes, Feinschliff | Messpunkte (Abschnitt 8.2) im Zielbereich, alle 29+ Testseiten grün |

**Sichtbarkeit:** Bis P4 abgenommen ist, bleibt der Paladin in der Klassenwahl gesperrt (`classOrder` bekommt ihn erst in P2 mit Schalter
`G.config.paladinPreview` – nur im Entwurf/Test an). Spieler sehen nichts Halbfertiges; Releases gibt es erst nach P4.

## 2. Alle Stellen, die eine neue Klasse braucht (Vorlage Geistfüchsin `foxspirit`)

| Datei | Was | Etappe |
|---|---|---|
| `js/data/classes.js` | Klassendef. `paladin` (Werte Abschnitt 4, `resource`-Block für Glaube, `colors`, `portrait`), `G.classOrder` | P2 |
| `js/data/abilities.js` | 7 Fähigkeiten + Ultimative, `basicUpgrades.paladin`, `byClass` | P2 |
| `js/data/talents.js` | 3 Bäume, `byClass` | P3 |
| `js/data/talentIcons.js`, `js/data/symbolIcons.js` | `basic-paladin`, Fähigkeits- und Ultimativ-Symbole, Talent-Symbole | P2/P3 |
| `js/data/items.js` | Grundtypen `sunhammer`, `lightflail`, `winglance` (`classId: 'paladin'`), Unikat `dawnWatch`; `stats.*.classes` (Mana-Werte nicht für den Paladin) | P2 |
| `js/data/weaponBonuses.js` | `uniqueStart.dawnWatch` (feste Startboni) – **keine** neuen Bonusarten im gemeinsamen Pool | P2 |
| `js/data/tower.js` | je Gebiet `weapon.paladin` + `item.tower.<zone>.paladin` in **allen zehn** Gebieten (sonst verliert die Waffe beim Laden ihr Turm-Merkmal) | P2 |
| `js/data/mastery.js` | Titel `paladin` m/w | P2 |
| `js/data/menuArt.js`, `js/data/titleData.js` | Klassenfarbe, Bannerfarbe, Runenfarbe | P2 (Titelfigur P4) |
| `js/data/effects.js`, `js/data/music.js`, `js/music/sfx.js` | Angriffsklang `attack_paladin`, Elementstil Licht | P2 (Klänge final P4) |
| `js/data/artStyle.js` | Farbrolle Paladin | P2 |
| `js/data/lang/de.js` | alle Texte (Liste Abschnitt 9) | P2/P3 |
| `js/entities/classVisuals.js` | `DRAWERS/GROUND_DRAWERS/MARKER_DRAWERS.paladin` | P2 |
| `js/entities/equipmentLook.js` + neu `js/entities/paladinLook.js` | Zeichnung aus dem Entwurf (Stufen, Waffen, dunkler Weg), `CLASS_WEAPON` | P2 (dunkler Weg P3) |
| `js/data/controls.js`, `js/core/controls.js`, `js/ui/bindingsView.js`, `js/ui/padKeyboard.js` | neue Aktion `classPower` (Abschnitt 5) | P2 |
| `js/ui/touchControls.js` | Zorn-Knopf | P2 |
| `js/ui/hud.js` | Glaube-Anzeige über den vorhandenen Ressourcenbalken (Name, Farbe, Symbol aus der Klasse) | P2 |
| `js/ui/classSelect.js`, `ultimatePortrait.js`, `ultimateNotice.js`, `titleScene.js` | laufen über `classOrder`/Klassendaten; Porträts `assets/portraets/paladin*.jpg` | P2/P4 |
| `js/save/migrations.js`, `js/save/slots.js`, `js/data/config.js`, `js/main.js`, `js/ui/slotManager.js` | Format 24, Sicherung `pre09` (Abschnitt 7) | P2 |
| `js/data/quests.js:63` | „Sechs Wege hinauf“ (`target: 6`) – offene Frage 4 | P2 |
| `index.html` | `paladinLook.js` nach `foxLook.js` | P2 |
| Tests | `abilities`, `polish`, `talentblocks`, `release`, `talents`, `items` (Füchsin-Fälle als Muster), dazu `save`, `slots`, `tower`, `patchnotes` | P2–P4 |

## 3. Fähigkeiten (Startwerte)

Einheiten wie `abilities.js`: Schaden = Wert auf Rang 1, Größe in Spielpixeln, Zeit in Sekunden. Glaubekosten nach balance-analyst
(knapper Zufluss als Verbrauch, Zorn nur durch Sparen); Werte und Größen nach daten-designer.

| Fähigkeit (ID) | ab Stufe | Abklingzeit | Schaden | Glaube | Größe | Dauer / Wirkung |
|---|---|---|---|---|---|---|
| Lichthieb (Grundangriff) | 1 | 0,7 | 30 | 0 | Reichweite 95, Bogen 120° | jeder 3. **treffende** Hieb: Lichtwelle 50 % Schaden, Länge 220, Breite 60 |
| Schildstoß (`shieldBash`) | 2 | 7 | 55 | 0 | Vorstoß 160, Breite 60, Rückstoß 400 | 0,18 s, Betäubung 0,6 s |
| Weihe (`consecration`) | 3 | 14 | 12 × 10 | 0 | Radius 120, ortsfest | 6 s, heilt 1 % Leben je 0,5 s darin (≤ 12 %) |
| Richtspruch (`judgment`) | 5 | 8 | 110 | 10 | Radius 80, Reichweite 500 | Einschlag nach 0,6 s am Zielpunkt |
| Gelöbnis (`vow`) | 7 | 16 | – | 25 | selbst | Schild 20 % max. Leben, 5 s |
| Sonnenkreis (`sunCircle`) | 10 | 12 | 45 | 10 | Radius 170 | Verlangsamung ×0,6 für 2 s, Blenden 1,5 s |
| Strahl der Gnade (`graceBeam`) | 13 | 12 | 8 × 15 | 15 | Länge 450, Breite 24 | ≈ 1 s, heilt 0,8 % je treffendem Tick (≤ 6,4 %) |
| Himmelsurteil (`skyVerdict`, Ultimative) | E6 | 70 | 6 × 40 je Gegner | 0 | alle Gegner im Bild, Säule Radius 45 | 8 s, Lichtflügel, Porträt-Einblendung |

**Himmelsurteil** ist – wie die Ultimativen der anderen Klassen (außer der Füchsin) – die **4. Wahl auf E6 in jedem Baum**, keine Grund-Ultimative ab Stufe 18. Die Bäume kommen erst in P3; in P2 wird Himmelsurteil nur über Tests und den Test-Spielstand geprüft (Beschluss 28.12.2026).

Ränge 3/5 (Vorschlag daten-designer): Schildstoß +20 Breite / Betäubung 1 s · Weihe +25 Radius / +4 Ticks · Richtspruch +25 Radius / Betäubung 0,8 s ·
Gelöbnis +8 % Schild / heilt 10 % beim Wirken · Sonnenkreis Verlangsamung ×0,45 / +40 Radius · Strahl +12 Breite / +4 Ticks · Himmelsurteil +2 Säulenwellen / heilt 20 %.
Dunkler Weg: Richtspruch, Sonnenkreis, Strahl kosten statt Glaube 3 % (Zwielicht) bzw. 6 % (Sonnenfinsternis) des **aktuellen** Lebens.

### 3.1 Glaube
| Quelle | Wert |
|---|---|
| Lichthieb, der trifft (einmal je Hieb, nicht je Ziel) | +5 (Startwert P1: +3) |
| Fähigkeit, die trifft (einmal je Wirken; Flächen/Strahl höchstens 1× je Sekunde) | +3 (Startwert P1: +2) |
| eingesteckter Treffer (höchstens alle 0,5 s, nur wenn Schaden ankam) | +4 |
| Obergrenze aller Quellen (auch Talente, Heilkugeln) | 12 je Sekunde (Startwert P1: 8) |
| Start / Wellenbeginn | 20 / höchstens 80 mitnehmen (Startwert P1: 50) |
| zählt **nicht** | vom Schild ganz geschluckte Treffer (`onHurt` läuft sonst bei 0 Schaden mit), Lebenspreis, geteilter Schaden, Gift-Ticks, Folgeschaden (`noProc`), Treffer an Objekten/Fußvolk/Verbündeten |

Werte seit der P2-Messung (Zorn kam mit den Startwerten kaum vor), Quelle: classes.js paladin.faith. Erwartung (Schätzung mit den Startwerten): ≈ 5,8 Glaube/s im normalen Kampf → Zorn alle 35–45 s, beim Sparen ≈ 25 s. Glaube wird **nicht** gespeichert (nach Laden und Turm-Rast Startwert).

### 3.2 Heiliger Zorn (per Taste, ab 100 Glaube)
8 s: Schaden ×1,3, Angriffstempo ×1,2, erlittener Schaden ×0,85, Lichtwelle bei **jedem 2.** Hieb. Während des Zorns kein Glaubezufluss, die Anzeige läuft auf 0.
Vergleich: Krieger-Berserkerwut (Fähigkeit, 6 s, Schaden ×1,3+, Tempo ×1,4, 20 s Abklingzeit, ≈ 30–40 % Laufzeit, Lebensraub ab Rang 3) –
Zorn ≈ 19 % Laufzeit, ohne Lebensraub, also bewusst schwächer im Schaden: Der Paladin ist der Beschützer. „Lange Schatten“ wirkt im Zorn als „jeder Hieb“.
Der Krieger hat **keine** Ressource (`maxMana: 0`); Glaube ist neu – technisch als umbenanntes Mana (Abschnitt 6.1), kein zweites System.

## 4. Grundwerte und Waffen

| | Leben | Rüstung | Tempo | Grundangriff | effektives Leben |
|---|---|---|---|---|---|
| Krieger | 200 | 12 | 190 | 34 / 0,65 s | 309 |
| Bestienzähmer | 150 | 8 | 240 | 26 / 0,6 s | 205 + Wolf |
| **Paladin** | **180** | **11** | **200** | **30 / 0,7 s** | 270 + Schild/Heilung |
Krit 8 % / ×1,5, `maxMana` 100 als Glaube, `manaRegen` 0.

Waffen-Grundtypen: Hauptwert und Bewegung (`items.js` bases.*.swing, sound). Bewusste Ausnahme seit P2b (Nutzer 31.12.2026): die Flügellanze hat eine eigene
Trefferfläche (`attackShape`, Startwert 125 px / 50° statt 95 px / 120°; Schaden und Tempo gleich; gilt auch für die Turmlanzen). Talente rechnen darauf weiter
(Reichweite in %, Bogen in °, `player._weaponShaped`). Zeiten der Bewegung: `artStyle.paladin.swing` (Ausholen 0,14, Schwung fertig 0,44 der 0,24 s).
| ID | Name | Hauptwert | Trefferfläche | Angriffsbild (P2b) |
|---|---|---|---|---|
| `sunhammer` | Sonnenhammer | Schaden | 95 px / 120° | Oberkörper dreht mit, Schwung über den ganzen Bogen, vorn Einschlag mit Lichtsplittern |
| `lightflail` | Lichtflegel | Angriffstempo | 95 px / 120° | Kette gestreckt, Kugel bis an den Rand, schwingt nach |
| `winglance` | Flügellanze | Krit-Chance | 125 px / 50° | Rückzug, langer Stoß bis ans Ende der Reichweite |

Messung P2b (Bot, Stufe 30, je 3 Seeds, nur Waffe / episch): Schaden/s über Welle 13 und Boss Hammer 206, Flegel 202, Lanze 210 (Spanne 4 %);
Bosszeit 18,6 / 17,0 / 18,5 s; erlitten/s 8,2 / 7,9 / 6,5 (Lanze weniger durch Abstand – gewollt, Hebel falls nötig: Reichweite 125 → 115). Krieger 211/199, Bestienzähmer 177/256.

Turm-Waffen (Grundtyp wechselt der Reihe nach): Glut **Lavahammer** · Flut **Gezeitenflegel** · Wurzel **Dornenlanze** · Donner **Gewitterhammer** ·
Nacht **Sternenflegel** · Frost **Firnlanze** · Sporen **Läuterungshammer** · Sonne **Seraphenflegel** · Zahnrad **Dampflanze** · Risse **Risshammer**.

MIMO-Unikat **Morgenwacht** (`dawnWatch`, Sonnenhammer), Werte `{ damage 1.3, hp 1, armor 1, critDamage 1 }`, Passiv `cosmicShield` (vorhanden),
Spruch „Solange er leuchtet, bleibt die Nacht vor der Tür.“ · `uniqueStart.dawnWatch`: weaponPower 45, vsUndead 20, bossDamage 10, critChance 6, attackSpeed 6, critDamage 15.
Meistertitel: **Lichtmarschall / Lichtmarschallin**. Farben der Effekte: Himmelblau `#8fc8ff`, Weiß `#f2f7ff`, Silber `#cfd9e6`, warmweißes Licht `#fff6dc`.

## 5. Steuerung (ohne bestehende Tasten zu stören)

Belegt im Spiel: Bewegen WASD/Pfeile, Fähigkeiten 1–4/Q E R F, Ultimative 5/G, Turm X/V; Controller RT, LT, LB, RB, A, Y, X, LS, Steuerkreuz (Menüs), Menu/View.
Frei im Spiel: **Leertaste** (nur in Menüs als Bestätigen) und Controller **B** (nur in Menüs als Zurück), RS.

| | Heiliger Zorn (neue Aktion `classPower`) | Himmelsurteil |
|---|---|---|
| Tastatur | **Leertaste** (frei belegbar) | wie jede Ultimative: 5 / G |
| Controller | **B** (frei belegbar) | Y |
| Touch | eigener runder Knopf über den Fähigkeiten, nur sichtbar/hell ab 100 Glaube, ruhiges Leuchten ≤ 1 Hz | vorhandener Ultimativ-Knopf |

`classPower` ist bewusst klassenneutral benannt: Die Klingentänzerin (0.11) kann dieselbe Aktion nutzen. Bei Klassen ohne Klassenkraft tut die Taste nichts.
Text in Belegungsansicht und Hinweis „Heiliger Zorn bereit – Leertaste“ über `controlTexts` (zeigt die echte Belegung).

## 6. Neue Bausteine (bestehende Systeme erweitern, keine Doppelungen – code-pruefer)

| Baustein | Bestand | Plan |
|---|---|---|
| Glaube (Ressource) | Mana: Kostenprüfung `abilities.js:297/402`, HUD-Balken `hud.js:395`, Kosten am Feld `hud.js:582` | `classDef.resource { name, icon, color, start, gainHit, gainHurt, capPerSec }`; Mana-Fallen abschalten: Mana aus Ausrüstung/Trophäen/Talenten (`player.js:290`), Verbesserung „Arkaner Fluss“ (`upgrades.js:23`), Mana-Auffüllung (`combat.js:344`, `pickups.js:286`), Mana-Rabatte (`player.js:197`), Vollauffüllen bei Start/Wiederbelebung (`player.js:305/474/525` → `start`) |
| Lichtwelle jeder 3. Treffer | Auslöser `every` (`talentEffects.js:743`) | Klassen-Effekte über `classDef.effects` in `_sync` statt Sonderlogik; gezählt werden treffende Hiebe |
| **Lebenspreis statt Glaube** | kein Selbstschaden vorhanden (`takeSharedDamage` kann töten → ungeeignet) | Fähigkeitswert `hpCost`, in `_commit` neben `p.mana -= manaCost` (`abilities.js:336`): `p.hp -= p.hp * hpCost` ohne `takeDamage` → nie tödlich, kein hurt, kein Glaube; HUD-Kosten anzeigen; Heilungsmalus als **eigener Faktor** (nicht additiv zu `healingReceived`) |
| **Treffer von vorn** | Gegner-Frontschild `guardFactor` (`enemy.js:217`) | Winkelrechnung als gemeinsamer Helfer; in `player.takeDamage` (`:329`); Quellposition über `nextHit` (`player.js:314`) auch für Geschosse/Bodenflächen mitgeben |
| **Überheilung als Schild** | Spielerschild `addShield` (`player.js:279`), Absorption, Ring, Aktion `shield` | in `heal()` den Überschuss als Schild; Obergrenze `max(shield, min(cap, shield + über))`; nur Fähigkeits- und Kugelheilung zählt, keine Regeneration/Lebensraub |
| **Schaden aus Heilung** | `allies.onPlayerHealed` (`player.js:451`) | Haken in `heal()`, nur echte Heilung, gebündelt ≤ 1× je Sekunde als `combat.hitArea` mit `noProc` |
| **springender Schild** | `_castChain` (sofort), Geschosse mit `pierce/homing/hitList` | Geschossfelder `jumps/jumpRange`, beim Treffer (`combat.js:566`) mit `nearestTarget(…, hitList)` neu ausrichten – kein neues Geschosssystem |
| **wandernde Fläche** | `stats.follow` (`abilities.js:967`, Wirbel) | Weihe per Talent `abilityMods set: { follow: true }`; `_zoneStats` (`talentEffects.js:841`) muss `follow` durchreichen; „heilt darin“ ist ein neuer Zonenwert |
| 1× je Welle tödlichen Treffer überleben | `on: 'lethal', oncePerWave` (`talentEffects.js:574`), getestet | nur Daten für „Letzte Zuflucht“ (bisher „Letztes Gelöbnis“) |

### 6.1 Überschneidungen
- **Krieger:** Berserkerwut (Zorn ohne Lebensraub, kürzere Laufzeit), Schildwall/Bollwerk/Vergeltung (Schild aus erlittenem Schaden) – Paladin-Schilde kommen aus Glaube/Überheilung, nie aus erlittenem Schaden. Dornen, Parade, Schockwelle, Heilung je Kill, Schaden bei wenig Leben: nicht verwendet.
- **Nekromant:** kein Lebensraub im dunklen Baum; Lebenspreis ist Kosten, kein Entzug.
- **Gegner Todesritter:** dunkelgrau mit eisblauen Augen/Aura, deutlich größer (Bogen e) – dunkler Paladin ohne Eisblau, mit silberweißem Rand und hellen Flügeln.

### 6.2 Talente (bestätigt; Namen seit 28.12.2026 mit den fünf Umbenennungen, Wirkung unverändert)
- **Schutz** – E1 Geweihter Stahl / Standhaft · E2 Schildhaltung · Märtyrer · Blendender Schwur · E3 Starkes Gelöbnis / Weites Feld · E4 Nachstoß · Heiliger Boden · Panzerbruch · E5 Gehärtet / Geübter Stoß · E6 Schildwurf · Lebende Festung · Letzte Zuflucht
- **Gnade** – E1 Gesegnet / Eifer · E2 Gabe des Lichts · Überfluss · Lichtquelle · E3 Heilsame Weihe / Heller Strahl · E4 Gebrochenes Licht · Reinigung · Barmherzigkeit · E5 Innere Ruhe / Gebet · E6 Wandelnde Weihe · Heilendes Urteil · Ewiger Glaube
- **Sonnenfinsternis** – E1 Schwarzes Licht / Kalter Blick · E2 Dunkles Zeichen · Opferbereit · Lange Schatten · E3 Finstere Macht / Scharfe Kante · E4 Schwarze Sonne · Verlorene Weihe · Vollstrecker · E5 Leichtes Opfer / Blinde Hast · E6 Doppeltes Urteil · Verschlungenes Licht · Schwarzer Zorn
- Himmelsurteil als 4. Wahl auf E6 in jedem Baum. Wirkungen und Zahlen wie in der bestätigten Liste (lokal `Ausgaben/0.9-paladin/talente-vorschlag.md`).

## 7. Speichern (speicher-waechter)

**Empfehlung: Format 24 mit Migration 23 → 24 und Sicherung `pre09`** (wie 0.8).
Begründung – ohne Formatänderung würde 0.8 einen Paladin-Stand **ausdünnen und überschreiben**:
- unbekannte Klasse → `player`-Slice wird zurückgesetzt (`player.js:826`, `saveManager.js:406`), Klassenwahl erscheint;
- Paladin-Waffen samt Legendär/MIMO werden still übersprungen (`inventory.js:421/425`), Talente, Fähigkeitsbaum, Meisterschaft, Turm-Bestwerte, Rangliste verworfen;
- Autosave schreibt den ausgedünnten Stand, nur eine `.backup` bleibt; der Desktop-Updater würde bei gleichem Format sogar auf 0.8 zurückwechseln.
Mit Format 24 greift die vorhandene Sperre „Spielstand aus neuerer Version“ (`saveManager.js:57/363`): 0.8 sperrt den Platz und rührt ihn nicht an.

Umsetzung P2: `CURRENT_VERSION` 24, Schritt `23: (save) => save` (alte Schritte unverändert), `pre09Key` je Platz (`config.js:84`), `ensurePre09Backup` und Vorschau/Export
in `slots.js`, `playSlot` samt „Speicher voll“ (`main.js:1888`), `slotManager.js` + `slots.pre09*`-Texte. `GLOBAL_FORMAT` bleibt 1.
Fallen: keine neuen Waffenbonus-Arten in den gemeinsamen Pool (sonst würfelt der alte Schritt 22 → 23 anders); IDs vor dem Release endgültig.
Tests: `release` (Format fest auf 23: Zeilen 650–652), `slots` (516–525), `tower` (2805) anpassen; **neue** Fixture `tests/fixtures/save-v0.8.js` (Format 23 mit Waffenboni, Legendär, MIMO, Turm-Lauf; alte Fixtures nie ändern);
neu prüfen: 23 → 24 verlustfrei, `pre09` einmalig (auch bei vollem Speicher), Paladin-Stand mit Zielformat 23 gesperrt und byte-gleich, Speichern/Laden/Export/Import.
Patchnote: „Ein Spielstand aus 0.9 lässt sich in 0.8 nicht mehr öffnen.“

## 8. Unerwünschte Kombinationen (balance-analyst)

Nur **ein** Schlüsselstein je Build (E6 verlangt 17 Punkte im Baum, höchstens 31 Punkte): Letzte Zuflucht, Ewiger Glaube, Doppeltes Urteil, Verschlungenes Licht schließen sich gegenseitig aus.

| Kombination | Gefahr | Gegenmaßnahme |
|---|---|---|
| Vollstrecker + Verschlungenes Licht (höchstes Risiko) | Richtspruch alle 3 s, Kill erstattet den Preis | Erstattung 1× je Wirken, genau der gezahlte Betrag, nicht über `heal()`; sonst Vollstrecker 4 s oder 50 % |
| Lebensraub (Blutdurst 7,5 % + Waffenbonus 5 %) + Lebenspreis | Preis wird bedeutungslos | bezahlte Fähigkeiten geben keinen Lebensraub |
| Ewiger Glaube + Märtyrer + Eifer | Zorn bis 40–55 % Laufzeit | behalten 50 → 35 |
| Letzte Zuflucht + „Letzter Widerstand“ (`player.js:358`) | zwei Rettungen | Leben direkt setzen, danach 1 s Schutz; 1× je Welle gilt im ganzen Turm-Bosskampf |
| Doppeltes Urteil | ×1,6 auf eine Fähigkeit | zweiter Einschlag ohne Preis, Glaube, Auslöser |
| Sonnenfinsternis (−30 % Heilung) + 13 Gnade (Zwielicht) | Gesegnet hebt den Nachteil auf | Heilungsmalus als eigener Faktor; Heilendes Urteil nur mit Zwielicht möglich – `noProc` Pflicht |
| Barmherzigkeit + Lebenspreis | Preis hält unter 35 %, Heilung ×2 | messen, sonst ×1,5 |
| Überfluss + Innere Ruhe/Lebensraub | Dauerschild | nur Fähigkeits-/Kugelheilung zählt |
| Abklingzeit-Stapel (Fokus, Prestige, Sternenfokus, Gebet ≈ ×0,40) | Gelöbnis 6,4 s bei 5 s Dauer | Glaubekosten bremsen; messen. Die 0.8-Waffenboni haben keinen Abklingzeit- oder Heilbonus |
| Schutz-Stapel (Lebende Festung, Heiliger Boden, Gehärtet, Rüstung, Schildhaltung, Zorn) | ≈ −70 % Schaden | messen, ggf. Obergrenze |
| Opferbereit | fast dauerhaft +12 % | nur auffrischen, nie stapeln |

### 8.1 Tests je Kombination (P3)
Je Zeile oben ein Fall in `talentblocks`/`talents` (z. B. „Erstattung höchstens einmal je Wirken“, „Lebenspreis tötet nie, auch bei 1 Leben“, „Schild-Treffer gibt keinen Glauben“, „Heilendes Urteil löst sich nicht selbst aus“).

### 8.1b Notizen für P4 (aus P3b, 31.12.2026)
- Symbol „Verschlungenes Licht“ ohne Violett (Violett gehört Nekromant/Episch).
- Zu wenig Glaube: das Glaubenszeichen durchstreichen statt des Mana-Tropfens.
- Talentmenü wirklich mit Controller und Touch ausprobieren.
- Erledigt: „Verschlungenes Licht im Schwarzen Zorn“ – beide sind nicht zusammen wählbar.
- Balance-Grundlage seit P3b: abflachende Ausrüstungssummen, +10 = +60 %, spätes Gegnerwachstum (Messung `Ausgaben/0.9-p3b/messung.md`, lokal).

### 8.2 Messpunkte P4
Glaube/s nach Quelle und Zeit bis 100 (Welle 3, 13, Welt-Boss, Turm-Boss) · Zorn-Abstand/Laufzeit (Grund, Ewiger Glaube + Märtyrer, dunkel) · DPS und erlittener Schaden gegen Krieger und Bestienzähmer ·
Lebenspreis gezahlt/erstattet/geheilt je Sekunde · Richtspruch je Minute mit Vollstrecker ± Verschlungenes Licht · Schildlaufzeit bei maximaler Abklingzeitverkürzung ·
Letzte Zuflucht: Auslösungen und Überleben, auch gegen Todesangriffe · Heilendes Urteil: Schadensanteil, Selbstauslösungen = 0.

## 9. Texte (redakteur, Vorschlag)
- Klasse: „Ein standhafter Sonnenwächter mit Schild und heiligem Licht. Er hält viel aus, heilt sich selbst und bestraft seine Gegner.“ · Eigenschaften: „Treffer laden Glauben auf (bis 100)“ · „Nahkampf mit Lichtschaden, Heilung und Schutzschild“ · „Viel Leben und Rüstung, nutzt Glauben“.
- Fähigkeiten je ein Satz (z. B. Richtspruch: „Ein Lichthammer schlägt am Zielpunkt vom Himmel ein.“), Glaube, Heiliger Zorn, drei Stufen-Hinweise beim Wechsel des Wegs.
- Schlüssel: `class.paladin.*`, `ability.<id>.name/text/rank3/rank5`, `paladin.faith/wrath/wrathHint/noFaith/lifeCost`, `paladin.stage.guardian/twilight/eclipse`,
  `item.base.sunhammer/lightflail/winglance`, `item.tower.<zone>.paladin` (10), `item.unique.dawnWatch.name/flavor`, `mastery.titlePaladinM/F`, `controls.classPower`, Talentbäume/-talente.
- Patchnote-Vorschlag (erst in P4 eintragen): „Neue Klasse Paladin: Der Sonnenwächter kämpft mit Schild und heiligem Licht, sammelt Glauben für Heilung und den Heiligen Zorn – und kann über den Talentbaum Sonnenfinsternis den dunklen Weg gehen.“

## 10. Figur (Entwurf P1, nur lokal)
`entwurf/0.9-paladin/` (`paladin.js` Zeichnung, `blatt.js` Kontaktbögen a–g), Bilder `Ausgaben/0.9-p1/p1-a.png` … `p1-g.png`.
Draufsicht: Schild als Sichel links vorn, Flügel-Schultern, Helm mit blauem Kamm, Umhang kurz (läuft länger), Waffe rechts mit Hand am Griff, ≤ 2,3 × Radius, Trefferkreis 16.
Glaube = schmaler Ring (Radius 1,6 × r, ohne Sonnenzeichen). Getroffen: zurückgeworfen, Schild hoch, weißer Aufprall. Besiegt: gekippt, Schild und Waffe daneben.
art-director (P1): Richtung stimmt; umgesetzt sind die vier hohen Punkte (Hammerstiel sichtbar, Sonnenkopf mit 4 langen/4 kurzen Strahlen; Arm unter Hand und Waffe;
Lanze lang/schlank mit konstanter Länge, Stoß ≤ 0,2 r; Glaube-Ring mit blauer Unterlage, leere Bahn schwach, Breite pulsiert bei 100) sowie Getroffen
(stärkerer Rückstoß, Schild hoch, Aufprallstern mit blauem Rand, kein weißer Ring mehr), helleres Lanzenmetall bei Schwarzstahl, Episch nur an den Kanten violett, Besiegt abgedunkelt.
Noch offen für den Einbau in P2: Federkerben ≥ 3 px und Flügelspitzen bis (−1,0 r; ±1,35 r), Umhangsaum in zwei Wellen; Innenlinien 1,3–1,6 px statt 2+;
MIMO-Figurenrand in Klassenfarbe `#7dbcff` (≤ 1 Hz); Flegelkette als 3 Ringe, Zacken als stumpfe Trapeze, Kugel im Schwung über dem Schild;
linker Arm zum Schild; Sonnenfinsternis mit äußerer silberweißer Kontur 1,2 px; blasse Schlagspuren auf Eis kräftiger (blaue Kante ≥ 0,5 Deckkraft).

**Stand P4 (31.12.2026) zu den offenen Punkten oben:** erledigt (P2/P3, im Code geprüft): Federkerben/Flügelspitzen, Umhangsaum in zwei Wellen, Innenlinien 1,3–1,6 px,
Flegelkette als Ringe, Zacken als stumpfe Trapeze, linker Arm zum Schild (Hand hinter dem Schild), Rand der Sonnenfinsternis (C.rim). In P4 umgesetzt: blaue Kante der
Schlagspur 0,3 → 0,5 Deckkraft (auf Eis sichtbar). Bewusst nicht umgesetzt: MIMO-Figurenrand in Klassenfarbe #7dbcff – MIMO bleibt bei allen Klassen in der einheitlichen
MIMO-Farbe (Türkis), damit die Seltenheit erkennbar bleibt; Kugel „im Schwung über dem Schild“ – der Flegel schwingt in P2b über den ganzen Bogen, die Lage wechselt.

### P4 Abschluss (31.12.2026)
- Titelfigur neu (paladinLook.drawFront, Vorlage 02): Helm mit hohem Kamm, offenes Gesicht mit Brauen und Lächeln, Flügel, Schal, blaue Bahn, Umhang mit Borte, Sonnenschild,
  Waffe mit Stiel; Ränder nach Seltenheit (Gold nur Legendär). Klassenwahl-Vorschau kleiner (classSelect, wie Geistfüchsin).
- Porträts per Code (entwurf/0.9-p4/portraet-paladin.js): assets/portraets/paladin.jpg (Grundbild/Ersatz), paladin-ultimativ.jpg, paladin-ultimativ-dunkel.jpg;
  classes.js portraitUltimate {light, dark}, ultimatePortrait.load(classId, path) – dunkel in der Stufe Finsternis. Wichtiges in x 115–525 (Streifen 1:2).
- Klänge (vorhandenes System): wrathEnd (Aufnahme wie Zornbeginn, tiefer/leiser), vowCast, graceBeam (Strahl hatte keinen Klang), skyVerdict (+ Musik absenken), darkPath.
- Glaubenszeichen durchgestrichen bei zu wenig Glaube (hud noFaithMark); Verschlungenes Licht: Abzeichen lifeBack statt violettem Lebensraub.
- Messung 8.2: Ausgaben/0.9-p4/messung.md – kein klarer Ausreißer, keine Werte geändert; Vorschläge und offene Fragen dort (Zorn macht Fähigkeiten praktisch kostenlos?).
- Freigabe geprüft in einer Kopie mit Schalter an (Klassenwahl, Neues Spiel, Klassenwechsel, Prestige, Speichern/Laden, Turm, Titel – ohne Fehler). Fehlt bis zum Release:
  Abnahme durch den Nutzer, G.classRelease.paladin = true + classOrder, tests/items.test.html:640 und tests/vorschau.node.js an die Freigabe anpassen, Update-Test 0.8 → 0.9.

### P4b (01.01.2027)
- Porträts neu per Code (entwurf/0.9-p4b/portraet-paladin.js), Kopf wie die Titelfigur; hell/dunkel mit erhobenem Arm, Faust am Stiel, Schild mit Hand.
  Sichtbarer Ausschnitt: rechter Streifen schneidet oben links (bis x ≈ 230), linker Streifen unten rechts (ab x ≈ 410–460). art-director Runde 2: „gleiche Figur“.
- Zorn: Fähigkeiten kosten keinen Glauben – war seit P2 so (player.getManaCostMultiplier() = 0, einzige Stelle; abilities.js + hud.js nutzen sie).
  Neu: Satz in der Klassenbeschreibung, Patchnotes, Test (letzte Zehntelsekunde, danach normaler Preis, Finsternis zahlt weiter Leben).
- Letzte Zuflucht: Test mit echtem Todesangriff von Pyrkarun (Ebene 10): erster überlebt mit 60 %, zweiter auf derselben Ebene tötet, nächste Ebene bereit,
  Glaube 40 und Zorn retten nicht. Verhalten wie beschrieben, nichts geändert.
- Rahmenfarbe: classes.js portraitFrame {light, dark}, ultimatePortrait.load setzt sie (ohne Daten Gold aus dem CSS).

### P5 Mana-Kosten des Grundangriffs (01.01.2027, Beschluss Nutzer) – ohne Formatänderung (Format 24)
- Magier und Nekromant: Kosten des Grundangriffs ÷ √Angriffstempo (nur Tempo über 1). Daten `attack.manaTempoExp: 0.5` (classes.js),
  Rechnung nur in player.js beim Grundangriff; Talente/Unendlichkeit wirken danach wie bisher. Paladin, andere Klassen, Fähigkeiten, Regeneration unverändert.
- Tests classes (4 neue: Tempo 1/4/0,5/9, Talente + Unendlichkeit, zu wenig Mana + Hinweis, andere Klassen). Messung `Ausgaben/0.9-p5/messung.md`:
  Mit „Arkaner Fluss“ Magier E10 60 → 23 s, Nekromant 46 → 31 s (Krieger 24, Waldläufer 28); Wald frisch unverändert.
- Offen (Nutzer): Geistfüchsin hat dasselbe Mana-Muster (58 % der Grundangriffe am Boss scheitern), nur gemessen. Nebenbefund Bestienform: basicOverride ohne manaCost → Klauenhieb wohl nie ausgelöst (schon in 0.8, ungeprüft im Spiel).

### P5b Bestienform und Füchsin (01.01.2027) – ohne Formatänderung (Format 24)
- Fehler Bestienform behoben: basicOverride mit `manaCost: 0`, `animTime: 0.24`; player.attackAnimTime (attackProgress nutzt die Dauer des ausgeführten Angriffs).
  Nur beastForm und foxAwaken haben Ersatz-Angriffe, foxAwaken erbt alles vom Grundangriff (code-pruefer).
- Geistfüchsin `manaTempoExp: 0.5` (auch im Erwachen). Tests: abilities (alle Grund-/Ersatz-Angriffe gültige Zahlen), classes (Füchsin in P5-Test, Erwachen, Bestienform-Ablauf).
- Messung `Ausgaben/0.9-p5b/messung.md`: Füchsin im Feld (mit Fluss leicht vorn, Rauschen), Bestienzähmer mit Form E10 38 → 30 s, nicht zu stark. Bild `Ausgaben/0.9-p5b/bogen-bestienform.png`.
- Offen: Leistungsmessung enemies/worlds gegen v0.8 bei ruhigem Rechner (MIMO lief). Nebenbefund hud.js:410 Abklinganzeige nutzt Klassen-Abklingzeit (kosmetisch).

## 11. Entscheidungen des Nutzers (28.12.2026, P2-Auftrag)
Alle sechs Fragen nach Empfehlung entschieden: 1. Zorn per Taste – Leertaste / Controller B / eigener Touch-Knopf, frei belegbar. 2. Format 24 mit Migration und Sicherung `pre09`.
3. Waffen nur eigene Optik + Hauptwert. 4. „Sechs Wege hinauf“ bleibt bei 6 Klassen, „Sieben Wege“ später. 5. Umbenennungen Blinde Hast, Nachstoß, Panzerbruch, Schildhaltung, Letzte Zuflucht (Wirkung gleich).
6. Gegenmaßnahmen aus Abschnitt 8 als Startwerte. Vorschau-Schalter: Paladin bis zur Abnahme von P4 für Spieler gesperrt, nur ungepackt (Test-Verknüpfung) wählbar.

### 11.1 Ursprüngliche Fragen (P1)
1. Zorn per Taste (Leertaste / B / Touch-Knopf) – Empfehlung: ja, per Taste (Kernentscheidung „sparen oder ausgeben“ bleibt beim Spieler).
2. Speicherformat 24 mit `pre09` – Empfehlung: ja.
3. Waffen nur Optik oder eigene Reichweite/Tempo? – Empfehlung: nur Optik + Hauptwert wie bei allen Klassen (kein neues System).
4. „Sechs Wege hinauf“: bleibt bei 6 Klassen (erledigte Fortschritte bleiben sicher) – Empfehlung: bleibt, später eigene Herausforderung „Sieben Wege“.
5. Talentnamen-Umbenennungen des Redakteurs (Rastlos → Blinde Hast, Doppelstoß → Nachstoß, Rüstungsbrecher → Panzerbruch, Schildwacht → Schildhaltung, Letztes Gelöbnis → Letzte Zuflucht; optional Opferbereit → Hingabe, Verschlungenes Licht → Verschlungenes Leben) – Empfehlung: die fünf ersten übernehmen.
6. Zahlen der balance-analyse übernehmen (Ewiger Glaube 35, Erstattung 1× je Wirken, kein Lebensraub aus bezahlten Fähigkeiten) – Empfehlung: ja, als Startwerte.

## 12. Plan ↔ gebaut (Release-Vorbereitung, 01.01.2027)
Ehrliche Prüfung je Planpunkt im Code (Beleg Datei:Zeile im Nachtbericht). **Fertig:** Klassendefinition und Werte; sechs Fähigkeiten + Ränge, Lichthieb,
Himmelsurteil; dunkler Weg mit Lebenspreis; Ausnahmen beim Glauben; Mana-Fallen abgeschaltet; Heiliger Zorn (Werte, Welle, Fähigkeiten ohne Glauben);
drei Waffen inkl. Lanzen-Trefferfläche, Unikat Morgenwacht, Turm-Waffen in allen 10 Gebieten, Meistertitel; Farben, Effekte, Klänge; Figur, Titelfigur,
Porträts hell/dunkel mit Rahmen; Steuerung classPower (Tastatur, Controller, Belegungsansicht, Touch-Knopf); HUD (Glaube, Lebenspreis, Glaubenszeichen);
sechs Bausteine mit Tests; drei Bäume à 15 Talente + Symbole (kein Violett); Tests aller Kombinationen aus Abschnitt 8; Format 24 mit Schritt 23 → 24,
Sicherung vor 0.9, Speichertests; Quest „Sechs Wege hinauf“ bleibt 6; Texte; Patchnotes. Vorschau anders gelöst (G.preview + classSelectOrder statt
G.config.paladinPreview), Lichtwelle über faith.js statt classDef.effects.
**Teilweise:**
- Abschnitt 3.1 nennt noch die Startwerte (Mitnehmen 50, Hieb +3, Fähigkeit +2, 8/s); im Code seit der P2-Messung 80 / +5 / +3 / 12/s
  (classes.js). Die Testnamen in tests/abilities.test.html sagen noch „50“ und „8 je Sekunde“, prüfen aber gegen die Daten.
- Abschnitt 8 „Abklingzeit-Stapel“ und „Schutz-Stapel (≈ −70 % Schaden)“: gemessen (Ausgaben/0.9-p4/messung.md), keine Obergrenze, kein eigener Test.
- Abschnitt 7: „Paladin-Stand (Format 24) bleibt in 0.8 gesperrt und byte-gleich“ ist am 01.01.2027 mit echtem v0.8 von Hand geprüft und stimmt (kein Dauertest, v0.8 liegt nicht im Projekt).
Nachtrag 01.01.2027: Die Paladin-Turmwaffen **sind** getestet (tests/items.test.html, alle zehn Bereiche × sieben Klassen), die frühere Angabe „kein Turm-Test“ war falsch.
**Ohne Beleg:** 8.1b „Talentmenü mit Controller und Touch ausprobieren“; Leistung ≤ 12 ms für den Paladin (nur allgemeine Messungen).
**Fehlt (vermutlich unnötig):** js/ui/padKeyboard.js ohne classPower (B schließt dort nur die Bildschirmtastatur).
**Bewusst offen bis zum Release:** G.classRelease.paladin = true + classOrder, G.VERSION 0.9, desktop/package.json 0.9.0, Datum der Patchnotes,
Anpassung tests/items.test.html (Sperr-Test) und tests/vorschau.node.js (Liste: Ausgaben/0.9-release/freischaltung.md, lokal).
