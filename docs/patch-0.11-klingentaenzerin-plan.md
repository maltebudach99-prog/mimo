# Patch 0.11 „Klingentänzerin“ (+ Demo) – Bauplan (Entwurf)

Stand 01.01.2027 (Nachtschicht N6). **Nur Vorschlag, nicht vom Nutzer abgenommen.**
Start ist erst nach 0.10 (Dungeon).
Grundlagen:
- `docs/klassen/klingentaenzerin.md` (Klassenentwurf, dort steht noch „Patch 0.8“; der Fahrplan gilt: 0.11)
- `Ausgaben/0.11-klingentaenzerin/notizen.md` (Bildnotizen 01–14, Beschluss zum Kampfsound)
- Erfahrungen aus dem Paladin (`docs/patch-0.9-paladin-plan.md`, Abschnitt 12 „Plan ↔ gebaut“)

KI-Bilder sind nur Vorlage. Alles wird im Spielstil nachgezeichnet. Bilder und Spielstände kommen nie ins Spiel oder ins Repository.

## 1. Etappen (Vorbild 0.9)
| Etappe | Inhalt | Abnahme |
|---|---|---|
| **K1** | Bauplan, Figur-Entwurf (`entwurf/0.11-klingentaenzerin/`), Talentkatalog, Klassentext | Nutzer nimmt Plan und Kontaktbögen ab |
| **K2** spielbar | Klasse `bladedancer` mit Kombo (0–5), Grundangriff Schnittfolge, 6 Fähigkeiten + Flutschnitt, 3 Waffen mit **eigener Trefferfläche je Waffe von Anfang an**, Turm-Waffen in allen zehn Gebieten, MIMO-Unikat, Figur im Spiel, Steuerung, Speicherformat | Tests grün, Stufe 1 bis Welle 15 spielbar, keine Konsolenfehler, ≤ 12 ms |
| **K2b** | Bewegung je Waffe, Wasserspur = echte Trefferfläche (Lehre aus P2b), Klang je Waffe (`kampfsound-v2-kurz.wav` nachgebaut, B) | Bilder + Test „gezeichnete = echte Reichweite“ |
| **K3** | drei Talentbäume (Tanz, Klinge, Fluss), neue Bausteine, Talent-Symbole | talentblocks/talents grün, jede gefährliche Kombination hat einen Test |
| **K4** | Titelfigur, Porträt, Ultimativ-Porträt, Balance-Messung (Bot mit allen 8 Klassen), Patchnotes | Messpunkte im Zielbereich, alle Testseiten grün |
| **Demo** | Umfang vom Nutzer festlegen (Fahrplan: „0.11 Klingentänzerin + Demo“) | – |

**Sichtbarkeit:** `G.classRelease.bladedancer = false` bis K4 abgenommen ist, genau wie beim Paladin.
Die Tests gelten von Anfang an für beide Zustände, gesperrt und frei (Lehre aus N2 der 0.9). Beim Release kippt man dann nur den Schalter.

## 2. Alle Stellen (Vorlage: Tabelle 0.9 Abschnitt 2, Paladin → Klingentänzerin)
| Datei | Was |
|---|---|
| `js/data/classes.js` | `bladedancer`: Werte, `resource`-Block **Kombo** (wie `faith`: Name, Farbe, Symbol aus der Klasse), `colors`, `portrait`, `portraitFrame`, `G.classOrder`, `G.classRelease` |
| `js/data/abilities.js` | 6 Fähigkeiten + Ultimative, `basicUpgrades.bladedancer`, `byClass` |
| `js/data/talents.js`, `talentIcons.js`, `symbolIcons.js` | 3 Bäume, Symbole (Tanzschritt nur als Nachbild-Bogen oder Wasser-Fußspur, Bild 14) |
| `js/data/items.js`, `weaponBonuses.js` | Grundtypen `waveblade` (Wellenklinge), `twinblades` (Zwillingsklingen), `floodglaive` (Flutgleve), MIMO-Unikat, `uniqueStart`. Keine neuen Bonusarten im gemeinsamen Pool |
| `js/data/tower.js` | `weapon.bladedancer` und `item.tower.<zone>.bladedancer` in **allen zehn** Gebieten |
| `js/data/mastery.js` | Titel m/w |
| `js/data/menuArt.js`, `titleData.js`, `artStyle.js` | Klassenfarbe Indigo, Farbrolle |
| `js/data/effects.js`, `music.js`, `js/music/sfx.js` | `attack_bladedancer` wie `attack_warrior` (rapid, Tiefpass 5500), Zwillingsklingen und Flutgleve über `like` + `rate` |
| `js/data/lang/de.js` | alle Texte (redakteur) |
| `js/entities/classVisuals.js`, `equipmentLook.js`, neu `js/entities/bladedancerLook.js` | Zeichnung aus dem Entwurf (4 Stufen, 3 Waffen, Zopf, Mantel) |
| `js/ui/hud.js` | Kombo als 5 Tropfen am Platz des Ressourcenbalkens (kein Mana) und als feste Reihe unter der Figur |
| `js/save/*`, `config.js`, `main.js`, `slotManager.js` | Formatänderung, Sicherung vor 0.11 (wie `pre09`) |
| `js/data/quests.js:63` | „Sechs Wege hinauf“: Ziel prüfen (heute 6; mit dem Paladin sind es 7 Klassen, mit der Klingentänzerin 8) |
| `index.html` | `bladedancerLook.js` nach `paladinLook.js` |
| Tests | abilities, polish, talentblocks, release, talents, items, save, slots, tower, patchnotes, vorschau (gesperrt und frei) |

## 3. Kernmechanik Kombo (Vorschlag mit Startwerten)
- **Kein Mana.** Krieger, Waldläufer und Bestienzähmer haben `maxMana: 0` und zahlen nur mit Abklingzeiten. Die Klingentänzerin bekommt dasselbe, ihr Preis ist die Kombo.
  (Eine frühere Fassung dieses Plans nannte hier „Mana wie beim Krieger“, das war falsch.)
- **Aufbau:** 0–5 Punkte. Jeder Hieb, der trifft, gibt **einen** Punkt, egal wie viele Gegner er trifft. Fähigkeiten, die treffen, geben einmal je Wirken einen Punkt. Ausnahmen: Finisher geben keinen, der Tanzschritt nur beim Durchgleiten, Spiegelwasser zwei beim geblockten Treffer.
- **Obergrenze:** höchstens 3 Punkte je Sekunde aus allen Quellen zusammen, auch Talenten (Lehre aus dem Glauben, `capPerSec`).
- **Verfall:** 2,0 s ohne Treffer, dann alle Punkte weg. Zwischen den Wellen pausiert der Verfall (wie der Heilige Zorn).
- **Finisher** verbrauchen beim Wirken alle Punkte auf einmal: Schaden × (1 + 0,25 · Punkte), also × 2,25 bei fünf. Ohne Punkte sind sie erlaubt, aber schwach.
- **Zählt nicht:** Folgeschaden (`noProc`), Blutungsticks, Treffer von Verbündeten, Treffer an Objekten.
- **Speichern:** Laufzustand, nie gespeichert. Nach Laden und Turm-Rast 0 Punkte.

**Bausteine, die es schon gibt (nichts doppelt bauen):** Die Füchsin sammelt Schweife, und die Geistkugel verbraucht sie (`tailMin`, `tailMax`, `tailMult` in abilities.js).
Talente kennen `stacks` mit `max` und `decay`, die Bedingung `stackMin` und die Skalierung `by: 'stack'`. Empfehlung: Die Kombo ist ein fester Stapel `combo` der Klasse, und der Verbrauch der Geistkugel wird so verallgemeinert, dass er Schweife **oder** Kombo nimmt. Der code-pruefer entscheidet in K2 über den genauen Weg.

## 4. Fähigkeiten (Startwerte, Einheiten wie `abilities.js`)
Grundwerte (nach balance-analyst): Leben 150, Rüstung 8, Tempo 225, Krit 10 % / ×1,5, `maxMana` 0. Zum Vergleich: Krieger 200/12/190, Bestienzähmer 150/8/240, Paladin 180/11/200.

| Fähigkeit (Kennung) | ab Stufe | Abkl. | Schaden | Form | Rang 3 / Rang 5 | Baustein |
|---|---|---|---|---|---|---|
| Schnittfolge (Grundangriff) | 1 | 0,42 | 22 | 120 px / 100° (je Waffe anders) | wie alle: +15 px / +25° / Blutung 6/s | `hitArc`, `attackShape` |
| Ziehschnitt (`drawCut`) | 2 | 6 | 55 | Vorstoß 180, Breite 60, 0,16 s | +20 Breite / tötet er, Abklingzeit −50 % | `dash` mit `damage`/`width` wie Schildstoß |
| Wirbelstrom (`eddy`) | 5 | 11 | 12 × 10 | Radius 110, folgt ihr, 2 s, zieht 60 px/s (nicht Bosse) | +20 Radius / +3 Ticks | `zone` mit `follow`, `pullIn` |
| Tanzschritt (`danceStep`) | 3 | 5 | – | 150 px in 0,2 s, unverwundbar, **+1 Punkt beim Durchgleiten** (1× je Schritt) | 2. Ladung / nächster Hieb kritisch | `dash` mit `invulnerable`, `charges`, neu: Durchgleit-Prüfung |
| Wellenbrecher (`breakwater`, Finisher) | 7 | 7 | 60 | Welle nach vorn, Breite 160, Länge 320, Rückstoß 350 | +40 Breite / Verlangsamung 40 % 2 s | `projectile` mit `pierce −1` |
| Spiegelwasser (`mirrorWater`) | 10 | 14 | 90 | Haltung 1,2 s: **erster** Treffer wird ganz geschluckt, Gegenwelle Radius 150, +2 Punkte | +0,3 s / Gegenwelle betäubt 0,8 s | `buff` + Auslöser `damaged` → `block` + `nova` |
| Tausend Schnitte (`thousandCuts`, Finisher) | 13 | 10 | 12 × 8 | ein Ziel in 220 px, 0,8 s, 25 % Streuschaden in 70 px | +2 Schnitte / tötet es, 3 Punkte zurück | Mehrfachtreffer, neu: an ein Ziel gebunden |
| Flutschnitt (`floodCut`, Ultimative) | E6 | 70 | 8 × 40, dann 80 | springt zwischen bis zu 8 Gegnern (ein Boss allein bekommt höchstens 5 Sprünge), dann Pinselstrich über das Bild | +2 Sprünge / heilt 15 % | Muster Himmelsurteil (`verdict`) |

Die Zeitlupe beim Flutschnitt ist **nur Anzeige**. Die Logik bleibt im festen Zeitschritt, und sie ist dabei unverwundbar (sonst stirbt man in der eigenen Vorführung).

Der Tanzschritt bekommt **keine** Abklingzeit je Rang und eine feste Untergrenze von 2,0 s. Die Untergrenze gilt auch mit Fokus-Trank. So ist sie höchstens 10 % der Zeit unverwundbar.
Er kommt früh (Stufe 3), weil eine Klasse, die vom Ausweichen lebt, ihr Ausweichen am ersten Mini-Boss schon haben muss.

**Warum 150 Leben:** Am Riesentroll (Wald Welle 5, Stufe 3) stirbt ein frischer Krieger nach 8 Schlägen, der Paladin nach 7, der Bestienzähmer nach 6 (ohne Wolf gerechnet).
Mit dem ersten Entwurf (125 Leben, Rüstung 7) wären es 5 gewesen, mit 150/8 sind es 6.

**Überschlag Einzelziel, Stufe-1-Werte, ohne Krit und Talente (gerechnet, nicht gemessen; es gibt nur vier Fähigkeitenplätze, deshalb zählen die besten vier):**
| | Grundangriff/s | vier Fähigkeiten/s | zusammen |
|---|---|---|---|
| Krieger | 52 | etwa 64 | etwa 116 |
| Paladin (ohne Zorn und Lichtwelle) | 43 | etwa 40 | etwa 83 |
| **Klingentänzerin** mit Tanzschritt (Finisher mit 5 Punkten) | 52 | etwa 52 | etwa 104 |

Der Überschlag taugt nur zur groben Einordnung: In der Messung P2b (Stufe 30) lagen Krieger und Paladin fast gleichauf (199–211). Zielwert für K4 ist deshalb **etwa 200 auf Stufe 30**, gemessen mit demselben Bot.
**Reichen die Punkte?** Im Grundfall ja: 17 Finisher in 70 s brauchen 85 Punkte, der Grundangriff liefert bis zu 166. Mit voller Abklingzeitverkürzung (×0,448) sind es etwa 190 Punkte, das liegt knapp unter der Obergrenze von 3 je Sekunde. Spät im Spiel werden die Punkte also zum Engpass, und das ist gewollt.

## 5. Waffen (B: drei Grundtypen; Bilder 6–9)
| Kennung | Name | Hauptwert | Trefferfläche | Schaden / Takt | Fläche | 5 Punkte nach |
|---|---|---|---|---|---|---|
| `waveblade` | Wellenklinge (f) | Schaden | 120 px / 100° | 22 / 0,42 (52/s) | 12 600 px² | 2,1 s |
| `twinblades` | Zwillingsklingen (f, Mehrzahl) | Angriffstempo | 90 px / 140° | 18 / 0,34 (53/s) | 9 900 px² | 1,7 s |
| `floodglaive` | Flutgleve (f) | Krit-Chance | 150 px / 60° | 30 / 0,58 (52/s) | 11 800 px² | 2,9 s |

- Schaden je Sekunde ist gleich, der Unterschied liegt in Reichweite, Bogen und Kombo-Tempo. Nach der Messung beim Paladin (P2b, Spanne 4 %) sollte das so bleiben.
- **Neu gegenüber dem Paladin:** `attackShape` kennt bisher nur Reichweite und Bogen. Eigener Schaden und Takt je Grundtyp ist eine kleine Erweiterung. Wird sie zu heikel, bekommen alle drei 22 / 0,42.
- Die Hände umfassen die Griffe (Bild 9). Flutgleve: breite Klinge **nach vorn**, eine Welle nur am Klingenrücken (keine Sense, die gehört dem Nekromanten).
- Stufen: Das Wellenmuster bleibt in allen Stufen, kleine Rauten gibt es nur bei MIMO, Legendär bekommt mehr Gold an Klinge und Armwickel.
- „Zwillingsklingen“ ist das erste Waffenwort in der Mehrzahl. Die Namensbildung (`gender`) muss „Scharfe Zwillingsklingen“ können (Test in items).

**Turmwaffen** (Grundtyp wechselt der Reihe nach wie beim Paladin):
Glut **Glutwellenklinge** · Flut **Gezeitenzwillinge** · Wurzel **Dornengleve** · Donner **Wetterklinge** · Nacht **Mondzwillinge** · Frost **Firngleve** · Sporen **Nebelklinge** · Sonne **Seraphenzwillinge** · Zahnrad **Dampfgleve** · Risse **Rissklinge**.

**MIMO-Unikat „Monsun“** (`monsoonEdge`, Wellenklinge): Werte `{ damage 1.3, attackSpeed 1, critChance 1, critDamage 1 }`, Passiv `prism` (vorhanden), Spruch „Erst kommt der Wind. Dann kommt sie.“
`uniqueStart` nach dem Vorbild `dawnWatch`: weaponPower 45, critDamage 20, bossDamage 10, critChance 6, attackSpeed 6, moveSpeed 5 (Kennungen in K2 gegen `weaponBonuses.js` prüfen).
**Meistertitel:** Flutmeister / Flutmeisterin.

## 6. Talentbäume (Vorschlag im Einzelnen)
Aufbau wie alle Klassen: E1/E3/E5 je zwei Talente mit zusammen 5 Punkten (Wert je Punkt), E2/E4/E6 eine von drei Wahlen, auf E6 als vierte Wahl der Flutschnitt. Kennungen `bt_`, `bk_`, `bf_`.
Die Namen sind gegen Texte, Talente, Fähigkeiten, Items, Turm und Gegner geprüft (Suche am 01.01.2027). Belegt waren „Leichtfuß“, „Doppelschritt“, „Springflut“ und „Ruhige Hand“, sie kommen hier nicht vor.

**Tanz** (`bt_`, Bewegung und Ausweichen)
| Ebene | Talente |
|---|---|
| E1 | **Wasserläuferin** +1,5 % Lauftempo · **Nachtanz** −3 % Abklingzeit Tanzschritt |
| E2 | **Ausfallschritt:** Der erste Hieb nach dem Tanzschritt macht +60 % Schaden · **Gegenströmung:** Der Tanzschritt verlangsamt Durchglittene um 40 % für 2 s · **Unberührt:** 4 s ohne Treffer: +10 % Schaden |
| E3 | **Wirbelfuß** +4 % Radius Wirbelstrom · **Meeresstille** −1 % erlittener Schaden |
| E4 | **Spiegelbild:** Nachbild am Startpunkt, das nach 0,5 s einmal zuschlägt (70 % Hiebschaden, `noProc`) · **Kielwasser:** Der Tanzschritt hinterlässt 3 s eine Wasserspur (10 je 0,5 s) · **Flutwechsel:** Durchgleiten gibt 2 statt 1 Punkt |
| E5 | **Strömung** +2 % Angriffstempo · **Dünung** +3 % Leben |
| E6 | **Tanzrausch:** Bei 5 Punkten +20 % Lauf- und Angriffstempo, solange sie gehalten werden · **Stilles Wasser:** Einmal je Welle lässt ein tödlicher Treffer sie mit 1 Leben und 2 s unverwundbar davongleiten · **Ebbe und Flut:** Tanzschritt +1 Ladung, aber Abklingzeit +30 % |

**Klinge** (`bk_`, Krit und Aufbau)
| Ebene | Talente |
|---|---|
| E1 | **Wellenschliff** +2 % Schaden · **Scharfer Blick** +1 % Krit-Chance |
| E2 | **Blutgischt:** Kritische Hiebe bluten (8/s, 3 s) · **Klingenfluss:** Ein kritischer Hieb gibt einen zweiten Punkt (höchstens 1× je Sekunde) · **Langer Atem:** Kombo verfällt erst nach 3 s |
| E3 | **Vollmondschnitt** +4 % Schaden Ziehschnitt · **Tiefer Schnitt** +5 % Krit-Schaden |
| E4 | **Fünfter Schlag:** Jeder 5. Hieb trifft im vollen Kreis · **Offene Deckung:** Ziehschnitt markiert, Ziel erleidet 4 s +12 % Schaden · **Nachsetzen:** Ziehschnitt hat 2 Ladungen |
| E5 | **Schnelle Wellen** +2 % Angriffstempo · **Feiner Stahl** +1 % Krit-Chance |
| E6 | **Perfekte Folge:** Je Kombopunkt +5 % Krit-Schaden (Krit-Chance stößt spät an den Deckel) · **Ohne Ende:** Tausend Schnitte verbraucht nur 3 Punkte und wirkt wie 4 · **Zwei Mal Wasser:** Jeder 4. Hieb schlägt ein zweites Mal mit 50 % (`noProc`) |

**Fluss** (`bf_`, Finisher und Wasser)
| Ebene | Talente |
|---|---|
| E1 | **Gezeitenkraft** +3 % Finisher-Schaden · **Tiefenstrom** +3 % Schaden Wirbelstrom |
| E2 | **Brandung:** Wellenbrecher stößt 40 % weiter und betäubt an Wänden 0,8 s · **Flutmal:** Finisher markieren, Ziel erleidet 4 s +12 % Schaden · **Sogwirkung:** Wirbelstrom zieht doppelt so stark |
| E3 | **Wellenkamm** +4 % Breite Wellenbrecher · **Klares Wasser** −3 % Abklingzeit Spiegelwasser |
| E4 | **Wasserfläche:** Wellenbrecher hinterlässt 4 s eine Fläche (12 je 0,5 s, Verlangsamung 30 %) · **Rückströmung:** Ein Finisher mit 5 Punkten gibt 1 Punkt zurück · **Glatter Spiegel:** Spiegelwasser wirkt für 2 Treffer |
| E5 | **Gischt** +3 % Flächenschaden der Finisher · **Quelle** +2 % erhaltene Heilung |
| E6 | **Sturzflut:** Wellenbrecher läuft einmal zurück (60 % Schaden) · **Nachhall:** Finisher mit 5 Punkten verkürzen alle anderen Abklingzeiten um 1 s (höchstens 1× je 5 s) · **Schaumkrone:** Heilt 1 % Leben je verbrauchtem Punkt (höchstens 5 % je 5 s) |

„Offene Deckung“ und „Flutmal“ benutzen bewusst **dieselbe Markierung** (`bd_open`), damit sich 12 % + 12 % nicht stapeln. 

### 6.1 Gefährliche Kombinationen (jede bekommt einen Test)
| Kombination | Schlimmster Fall (gerechnet) | Bremse im Vorschlag |
|---|---|---|
| Tanzschritt + alle Abklingzeit-Quellen | ×0,448 (Fokus 0,659 · Prestige 0,85 · Sternenfokus 0,8), mit Nachtanz und Trank **ohne Bremse** 1,6 s Abstand = 12,6 % unverwundbar | Untergrenze 2,0 s, Ziel höchstens 15 % samt Flutschnitt |
| Spiegelwasser + Klares Wasser + Glatter Spiegel | alle 5,3 s zwei geblockte Treffer, 28 % der Zeit in Haltung | **Todesangriffe der Bosse nicht blockbar.** Das gibt es heute noch nicht, siehe Kasten |
| Rückströmung + Nachhall | Finisher-Anteil etwa 48 % des Schadens | Nachhall höchstens 1× je 5 s; Ziel höchstens 45 %, in K3 messen |
| Fünfter Schlag + Zwei Mal Wasser + Zwillingsklingen | Kettenauslöser | Zweitschläge sind `noProc`: kein Punkt, kein Krit-Auslöser, zählen nicht als Hieb |
| Tanzrausch + Angriffstempo aus Ausrüstung und Verbesserungen | ×5,0 Tempo, 12 Hiebe/s (Zwillinge 15) | Kombo bleibt bei 3/s; der Grundangriff selbst muss in K4 gemessen werden |
| Stilles Wasser + Todesschutz aus Items | mehrere Rettungen in einer Ebene | wie Letzte Zuflucht einmal je Ebene, Reihenfolge der Rettungen im Test festhalten |
| Flutschnitt am einzelnen Boss | 5 × 40 + 80 = 280 (Himmelsurteil 240) | höchstens 5 Sprünge auf denselben Gegner |
| Zwillingsklingen + Kombo | schon ohne Ausrüstung am Deckel (2,94/s), ab Tempo ×1,74 sind alle Waffen gleich schnell | bewusst so; der Unterschied bleibt Reichweite und Bogen |

> **Befund im heutigen Spiel (nichts geändert):** In `player.takeDamage` laufen Ausweichen, der Kosmische Schild und das Krieger-Talent „Parade“ **vor** der Prüfung auf Todesangriffe. Alle drei können also schon jetzt einen Todesangriff eines Turm-Bosses abwehren. Für Spiegelwasser müsste die Prüfung den Todesangriff kennen (`floor ≥ 1` durchreichen). Ob die drei vorhandenen so bleiben sollen, ist Frage 9.

### 6.2 Neue Bausteine
1. Kombo als Klassen-Stapel mit Obergrenze je Sekunde und Verfallspause zwischen den Wellen.
2. Verbrauch „Schweife oder Kombo“ (Verallgemeinerung der Geistkugel), Auslöser-Bedingung „verbrauchte Punkte ≥ n“.
3. Durchgleit-Prüfung beim Tanzschritt (Strecke gegen Gegner, 1× je Schritt).
4. Spiegelwasser: Haltung mit Auslöser `damaged`. Block und Gegenstoß gibt es (Krieger „Parade“), neu sind nur Zeitfenster und Punkte.
5. Sprungfolge des Flutschnitts mit Zielgrenze je Gegner; Zeitlupe als reine Anzeige.
6. Wellen-Geschoss, das zurückläuft (Sturzflut). Vorher prüfen, ob der Bumerang eines Turm-Bosses wiederverwendbar ist.

## 7. Figur (B: Hauptvorlage Bild 01-final; Entwurf `entwurf/0.11-klingentaenzerin/`)
- **Farben:** Uniform dunkles Indigo, Mantel indigoblau mit weißen Wellen (nicht weiß, wegen des Paladins), weißer Gürtel.
  Haar blauschwarz mit hellen Strähnen, **langer Zopf mittig gerade nach hinten** mit weißem Band (Hauptmerkmal).
- **Mantel:** im Stand schmal (höchstens etwa Schulterbreite × 1,5), Saum wellig und in der Mitte geteilt, eine große Welle je Seite. Voll geöffnet nur beim Drehen und Zuschlagen.
- **Abgrenzung:**
  - Kein Violett (Nekromant/Episch), kein Rot/Orange (Gefahr).
  - Das Blau ist kräftiger und dunkler als das Türkis der Geistfüchsin.
  - Weiß mit blauer Borte ist Paladin. Deshalb ist der Mantel der Klingentänzerin blau mit weißem Muster.
- **Titelfigur:** Kopf etwas größer, Körper kürzer, Augen rein oval ohne Wimpern (Bild 2).

## 8. Speichern (speicher-waechter in K1)
- **Format:** Formatänderung nur, wenn K2 neue gespeicherte Daten braucht (neue Item-Grundtypen und Talente).
  Beim Paladin war es Format 24 (0.9). Nach 0.10 (Format 25) wäre es Format 26, mit Sicherung vor 0.11.
- **Gesperrt:** Solange die Klasse gesperrt ist, fallen ihre Waffen nicht zufällig (itemGenerator.js:41, wie beim Paladin). Ein gesperrter Stand in einer älteren Version muss lesbar bleiben (Test).
- **Paladin-Lücke:** Beim Paladin fehlte ein Test „Stand der neuen Klasse in der Vorversion“ (Plan 0.9 Abschnitt 12). Für die Klingentänzerin gleich in K2 einplanen.

## 9. Offene Fragen (Empfehlung zuerst)
1. **Kennung** `bladedancer`, Namen der Waffen-Grundtypen wie in Abschnitt 5? *Empfehlung: ja.*
2. **Kombo-Startwerte** (1 Punkt je Hieb, höchstens 3 je Sekunde, Verfall 2 s, Finisher × (1 + 0,25 · Punkte))? *Empfehlung: so starten, in K4 messen.*
3. **Kein Mana**, nur Abklingzeiten und Kombo (wie Krieger, Waldläufer, Bestienzähmer ohne Mana)? *Empfehlung: ja.*
4. **Kombo-Anzeige:** Tropfen an der Figur oder am Ressourcenbalken? Im Figur-Entwurf K1 verschwanden Tropfen hinter der Figur unter dem Zopf; art-director empfiehlt eine feste, nicht mitdrehende Reihe 30 px unter der Figur (Bogen b). *Empfehlung: beides, die Figur zeigt sie im Kampf, der Balken für Controller/Touch.*
5. **Demo:** Was gehört hinein (Klassen, Welten, Stufengrenze)? *Empfehlung: eigener kurzer Plan nach K2, der Nutzer entscheidet.*
6. **Quest „Sechs Wege hinauf“:** Ziel erhöhen oder lassen? *Empfehlung: lassen, ein neuer Titel für alle acht Klassen. Bestehende Fortschritte bleiben so unberührt.*
7. **Eigener Schaden und Takt je Waffe** (Abschnitt 5) oder wie beim Paladin nur eine eigene Trefferfläche? *Empfehlung: eigener Takt, weil sonst alle drei Waffen gleich schnell Kombo aufbauen.*
8. **Talente und Namen** in Abschnitt 6 in Ordnung? *Empfehlung: Liste beim Lesen streichen oder umbenennen, Zahlen erst nach K3.*
9. **Todesangriffe abwehren:** Kosmischer Schild, Ausweichen und „Parade“ können das heute. So lassen und nur Spiegelwasser ausnehmen? *Empfehlung: ja. Die drei sind Zufall oder selten, Spiegelwasser wäre gezielt einsetzbar.*
