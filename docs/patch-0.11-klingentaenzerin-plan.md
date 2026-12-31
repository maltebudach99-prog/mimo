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
| **K2** spielbar | Klasse `bladedancer` mit Kombo (0–5), Grundangriff Schnittfolge, 7 Fähigkeiten + Flutschnitt, 3 Waffen mit **eigener Trefferfläche je Waffe von Anfang an**, Turm-Waffen in allen zehn Gebieten, MIMO-Unikat, Figur im Spiel, Steuerung, Speicherformat | Tests grün, Stufe 1 bis Welle 15 spielbar, keine Konsolenfehler, ≤ 12 ms |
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
| `js/data/abilities.js` | 7 Fähigkeiten + Ultimative, `basicUpgrades.bladedancer`, `byClass` |
| `js/data/talents.js`, `talentIcons.js`, `symbolIcons.js` | 3 Bäume, Symbole (Tanzschritt nur als Nachbild-Bogen oder Wasser-Fußspur, Bild 14) |
| `js/data/items.js`, `weaponBonuses.js` | Grundtypen `waveblade` (Wellenklinge), `twinblades` (Zwillingsklingen), `floodglaive` (Flutgleve), MIMO-Unikat, `uniqueStart`. Keine neuen Bonusarten im gemeinsamen Pool |
| `js/data/tower.js` | `weapon.bladedancer` und `item.tower.<zone>.bladedancer` in **allen zehn** Gebieten |
| `js/data/mastery.js` | Titel m/w |
| `js/data/menuArt.js`, `titleData.js`, `artStyle.js` | Klassenfarbe Indigo, Farbrolle |
| `js/data/effects.js`, `music.js`, `js/music/sfx.js` | `attack_bladedancer` wie `attack_warrior` (rapid, Tiefpass 5500), Zwillingsklingen und Flutgleve über `like` + `rate` |
| `js/data/lang/de.js` | alle Texte (redakteur) |
| `js/entities/classVisuals.js`, `equipmentLook.js`, neu `js/entities/bladedancerLook.js` | Zeichnung aus dem Entwurf (4 Stufen, 3 Waffen, Zopf, Mantel) |
| `js/ui/hud.js` | Kombo als 5 Tropfen über dem vorhandenen Ressourcenbalken bzw. hinter der Figur (Notizen) |
| `js/save/*`, `config.js`, `main.js`, `slotManager.js` | Formatänderung, Sicherung vor 0.11 (wie `pre09`) |
| `js/data/quests.js:63` | „Sechs Wege hinauf“: Ziel prüfen (heute 6; mit dem Paladin sind es 7 Klassen, mit der Klingentänzerin 8) |
| `index.html` | `bladedancerLook.js` nach `paladinLook.js` |
| Tests | abilities, polish, talentblocks, release, talents, items, save, slots, tower, patchnotes, vorschau (gesperrt und frei) |

## 3. Kernmechanik Kombo (Vorschlag mit Startwerten)
- **Aufbau:** 0–5 Punkte. Ein Treffer gibt höchstens **einen Punkt je Hieb**, nicht je Gegner (Notizen: brauchbarer Punkt aus dem Begleittext).
  Nach 2,0 s ohne Treffer verfallen alle Punkte.
- **Tanzschritt:** Gleitet sie durch Gegner, bekommt sie +1 Punkt, höchstens einmal je Schritt.
- **Finisher** (Wellenbrecher, Tausend Schnitte) verbrauchen alle Punkte, und zwar nur einmal.
  Startwert für die Wirkung: × (1 + 0,25 · Punkte), bei 5 Punkten also × 2,25.
- **Bosse lassen sich nicht ziehen** (Wirbelstrom).
- **Ressource:** Kombo ersetzt Mana nicht. Die Fähigkeiten kosten Mana wie bei Krieger und Waldläufer. Die Werte legt der balance-analyst in K1 fest.
- **Speichern:** Kombo ist Laufzustand und wird nicht gespeichert, genau wie Glaube beim Paladin.

## 4. Fähigkeiten (aus dem Klassenentwurf, Startwerte folgen in K1 vom daten-designer + balance-analyst)
| Fähigkeit | Wirkung | Bausteine |
|---|---|---|
| Grundangriff Schnittfolge | sehr schnelle Schnitte, kurze Wasserspur = Trefferfläche | `hitArc` je Waffe |
| Ziehschnitt | Vorstoß, schneidet alles auf der Linie | Dash mit `hitLine` (Strecke wird an Hindernissen gekürzt, wie Schildstoß) |
| Wirbelstrom | Drehung, Wirbel zieht leicht heran (nicht Bosse) | vorhandener Sog, begrenzt |
| Tanzschritt | Ausweichschritt, unverwundbar, +1 Punkt beim Durchgleiten, zwei Nachbilder (Bild 12) | Dash + Unverwundbarkeit |
| Wellenbrecher (Finisher) | Bogenwelle nach vorn mit **geschlossener Wellenfront** (Bild 13), Rückstoß | Kegel + Rückstoß |
| Tausend Schnitte (Finisher) | Schnittgewitter um ein Ziel | Mehrfachtreffer am Ziel |
| Spiegelwasser | Konterhaltung: Wer jetzt trifft, wird mit einer Welle zurückgeschlagen. Hellerer Rand, klar anders als der Wirbelstrom | neuer Baustein „Konter“ |
| Ultimativ Flutschnitt | springt zwischen bis zu 8 Gegnern, dann ein Wellen-Pinselstrich über das Feld, Porträt-Einblendung | Zeitlupe **nur in der Anzeige**, die Spiel-Logik bleibt im festen Zeitschritt |

## 5. Waffen (B: drei Grundtypen; Bilder 6–9)
| Waffe | Form (Draufsicht) | Trefferfläche (Startwert) | Gefühl |
|---|---|---|---|
| Wellenklinge | lang, leicht gebogen, schlank, Wellen-Handschutz | Bogen etwa 120 px / 100° | ausgewogen |
| Zwillingsklingen | zwei kurze, breite Klingen, etwa halb so lang wie die Wellenklinge | kurz, etwa 90 px / 140°, schneller | schnell, Kombo baut schneller auf |
| Flutgleve | Stangenwaffe mit breiter Klinge **nach vorn**, eine Welle nur am Klingenrücken (keine Sense, die gehört dem Nekromanten) | weit, etwa 150 px / 60° | langsam, weit |

- Die Hände umfassen die Griffe (Bild 9).
- Stufen Normal, Episch, Legendär und MIMO: Das Wellenmuster bleibt in allen Stufen, kleine Rauten gibt es nur bei MIMO, Legendär bekommt mehr Gold an Klinge und Armwickel.

## 6. Talentbäume (Vorschlag, Katalog in K1)
- **Tanz:** Tempo, Tanzschritt (Ladungen, Nachbild trifft), Ausweichen gibt einen Punkt
- **Klinge:** kritische Treffer, Kombo-Aufbau (zweiter Punkt bei Krit, Verfall erst nach 3 s), Ziehschnitt
- **Fluss:** Finisher (mehr je Punkt, Welle hinterlässt Wasserfläche), Spiegelwasser, Flutschnitt

Talentnamen werden mit allen vorhandenen abgeglichen. „Klingensturm“ ist frei, das Krieger-Talent heißt „Klingenwirbel“.
Der balance-analyst prüft gefährliche Kombinationen, zum Beispiel Kombo-Rückgabe beim Tanzschritt mit mehreren Ladungen, wodurch Finisher pausenlos möglich würden. Jede bekommt einen Test (Lehre aus P3).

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
2. **Kombo-Startwerte** (1 Punkt je Hieb, Verfall 2 s, Finisher × (1 + 0,25 · Punkte))? *Empfehlung: so starten, in K4 messen.*
3. **Fähigkeiten kosten Mana**, Kombo ist eine Zusatzanzeige (keine zweite Ressource neben Mana)? *Empfehlung: ja, einfacher und klar anders als der Glaube.*
4. **Kombo-Anzeige:** Tropfen an der Figur oder am Ressourcenbalken? Im Figur-Entwurf K1 verschwanden Tropfen hinter der Figur unter dem Zopf; art-director empfiehlt eine feste, nicht mitdrehende Reihe 30 px unter der Figur (Bogen b). *Empfehlung: beides, die Figur zeigt sie im Kampf, der Balken für Controller/Touch.*
5. **Demo:** Was gehört hinein (Klassen, Welten, Stufengrenze)? *Empfehlung: eigener kurzer Plan nach K2, der Nutzer entscheidet.*
6. **Quest „Sechs Wege hinauf“:** Ziel erhöhen oder lassen? *Empfehlung: lassen, ein neuer Titel für alle acht Klassen. Bestehende Fortschritte bleiben so unberührt.*
