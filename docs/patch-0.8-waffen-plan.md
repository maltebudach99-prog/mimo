# Plan 0.8 – Waffen-Update (nur Text, noch kein Code)

Stand: 26.12.2026, Nachtschicht N5. **Entschieden ist nur, was in Abschnitt 0 steht** (zuletzt Beschluss 7 am 26.12.2026). Der Plan sammelt die Beschlüsse des Nutzers und legt Vorschläge mit Zahlen vor. Am Ende stehen höchstens zehn Fragen.
Grundlagen:
- `Ausgaben/waffen-idee/idee-nutzer-original.md` (Originaltext; die „Wandelsteine“ dort heißen jetzt Hämmer)
- `Ausgaben/waffen-idee/befund-berater.md` (Abgleich, Hammer-Namen, Menü-Vorlage `waffenmenue-final-chatgpt.webp`)
- Monstergruppen: `docs/patch-0.8-monstergruppen-entwurf.md` (vollständige Tabelle aller 128 Einträge, daten-designer)
- Rechnungen: balance-analyst (Rechenskript nur lokal), Bosse: boss-designer. Beide Berichte liegen lokal unter `Ausgaben/0.8-plan/`.

## 0. Beschlüsse des Nutzers (gelten, werden hier nicht neu verhandelt)
1. 0.8 kommt direkt nach 0.7, vor dem Paladin (23.12.2026). Bestehende Waffen, Schmiede und Inventar werden erweitert, es entsteht kein zweites System.
2. Hämmer statt Steine: **Wandelhammer** (violett, alle sechs Boni neu), **Feinhammer** (türkis, ein gewählter Bonus neu), **Goldener Hammer** (gold, Schloss, schützt einen Bonus beim nächsten Wandeln).
3. **Waffenkraft (WK) bis 70 %** (25.12.2026), hohe Werte sehr selten.
4. **Boni ändern: Den Hammer auf die Waffe ziehen klappt immer.** Die neuen Boni gelten sofort, auch wenn sie schlechter sind. Es gibt keine Auswahl alt/neu und kein Rückgängig (ersetzt Abschnitt 5 des Originaltexts und die zwei Knöpfe der Menü-Vorlage).
5. **Verbessern bis +10 kann fehlschlagen** (nur bei Waffen, siehe 7). Dann ist nur der benutzte Gegenstand weg. Waffe, Stufe und Boni bleiben (bestätigt: „Ja, Stufe bleibt“).
6. Alle Monster werden einer Gruppe zugeordnet. Gewünscht sind Schattenmonster, Untote, Bestien, Elementarwesen, Kristallwesen, kosmische Wesen und Dämonen.
7. **Nur Waffen können beim Verbessern bis +10 fehlschlagen** (Frage 7, Beschluss 26.12.2026). Rüstung und Schmuck gelingen weiter immer, mit den Kosten wie heute und ohne Schmiedestein.

## 1. Heute im Spiel (geprüft)
- Klassenwaffen: 3 je Klasse, Krieger und Magier je 4 (`js/data/items.js`, `bases`). Sie unterscheiden sich in Hauptwert und Aussehen.
- **Waffen haben keinen Grundschaden.** Schaden entsteht in `js/entities/player.js` `getDamageMultiplier` (Zeilen 125–141) als Produkt aus Boni, Upgrades, Gear (`1 + (damage + magicDamage)/100`), Begleiter, Prestige, Meisterschaft, Talente, `G.balance.playerDamage`, Schweife und Buffs. Alle Fähigkeiten, Verbündeten und Treffer rufen diesen Getter.
- Gegenstandswerte `damage` haben Basis 4 und höchstens 60 (`items.js:20`). Die Seltenheit wirkt mit Episch ×1,4, Legendär ×1,9 und MIMO ×2,8.
- Verbessern (`js/data/crafting.js` `upgrade`, `js/systems/crafting.js` 89–119): **gelingt heute immer**, +10 % auf alle Werte je Stufe (`statBonusPerLevel`), höchstens +10.
  - Glüglü = Basis × 1,7^(n−1), Basis Normal 20, Episch 60, Legendär 150, MIMO 400. +1…+10 kosten zusammen etwa 5,7 k / 17,2 k / 43 k / 115 k.
  - Material in Schritten (Zielstufe n): +1–3 Eisen 2n · +4–6 Eisen 3n + Knochen n · +7–9 Eisen 4n + Knochen 2n + Arkan n−6 · +10 Eisen 50 + Arkan 5 + Bossseele 1. Insgesamt 203 Eisen, 63 Knochen, 11 Arkan, 1 Bossseele.
  - Turm-Ausrüstung (`item.tower`): Glüglü 10.000 × 1,4^(n−1) und Turmsiegel 50 × 1,4^(n−1), zusammen ≈ 0,7 Mio Glüglü und ≈ 3.500 Siegel je Teil.
- Rüstung: Normale Gegner haben keine. Nur Bosse haben Panzer-Fenster (`bossKit.js`, z. B. Torgrund −70 %).

## 2. Monstergruppen (Kernstück)
Die vollständige Tabelle mit Name, Welt bzw. Turmbereich, Gruppe und Begründung steht in `docs/patch-0.8-monstergruppen-entwurf.md`: 66 normale Gegner, 15 Eliten, 15 Mini-Bosse, 17 Bosse, 6 Beschworene, 9 Objekte.
- **Variante A (die sieben Wunschgruppen):** Lücken eingesteckt (Goblins, Orks, Trolle, Schleime und Pflanzen zu den Bestien, Maschinen zu Elementar, Lichtwesen zu kosmisch, Magier und Hexen nach Element).
  Schwächen:
  - Dämonen gibt es fast nur im Vulkan.
  - In den Kristallhöhlen ist nur der Boss ein Kristallwesen.
  - Untote sind im Turm kaum vertreten (1 von 70).
  - Elementar ist mit 26 von 70 Turmeinträgen und 8 von 9 im Sturmgipfel übermächtig.
- **Variante B (Empfehlung daten-designer, 6 Gruppen):**
  - Untote
  - Schatten und Dämonen (Finsterwesen)
  - Bestien
  - Wildvolk (Goblin, Ork, Troll, Minotaurus, Mahlsteinträger)
  - Elementar- und Kristallwesen
  - kosmische Wesen (Licht, Chaos, Leere, Tore)

  Schwach bleiben Untote und Wildvolk im Turm (je 1 von 70 Arten) und **kosmische Wesen in den Welten**: Nach echten Gegnerzahlen sind sie dort höchstens 4 % der Gegner,
  der Bonus lohnt sich fast nur im Turm (B8, B10). Das Ziel „in mindestens zwei Welten nützlich“ erfüllen in B nur die anderen fünf Gruppen. Gemessene Anteile und Auswege: Entwurf, Abschnitt 2.
  Bei den Bossen ist Elementar+Kristall am häufigsten (8 von 17), Wildvolk hat keinen Boss. Variante B senkt die Zahl der Gruppenboni von 7 auf 6.
- Zählung Variante B je Welt (Untote / Finster / Bestien / Wildvolk / Elementar+Kristall / kosmisch):

| Welt | UN | SD | BE | WV | EL | KO |
|---|---|---|---|---|---|---|
| Wald | 2 | 1 | 6 | 5 | 1 | 0 |
| Vulkan | 2 | 5 | 1 | 5 | 0 | 0 |
| Eis | 4 | 1 | 1 | 3 | 3 | 0 |
| Schatten | 6 | 3 | 2 | 1 | 0 | 1 |
| Kristall | 1 | 1 | 5 | 2 | 3 | 1 |
| Sturm | 0 | 0 | 1 | 0 | 8 | 0 |
| MIMO | 3 | 4 | 3 | 4 | 7 | 2 |
| Turm (70) | 1 | 8 | 19 | 1 | 30 | 11 |

- Regeln (Vorschlag):
  - Jeder Gegner hat genau eine Gruppe.
  - Beschworene erben die Gruppe des Beschwörers.
  - Objekte (Blitzstab, Wurzelsamen, Ableger, Scheinbild, Lichtstele, Maschinenarm, Chaosklon, Eiskristall, Seelenfunke) haben keine Gruppe. Köder zählen nie.
- Gruppe als Datenfeld je Gegner in `js/data/enemies.js` (`group: 'undead'` …). Gruppennamen und Symbole stehen in einem eigenen Datenobjekt, die Namen in `lang/de.js`.
- Wie der Spieler die Gruppe erkennt (art-director prüft): ein kleines Gruppensymbol im Tooltip des Gegners und im Bestiarium/Weltkarten-Steckbrief. Die Weltkarte zeigt „häufige Gruppen“ als zwei bis drei Symbole.
  Der Waffenbonus zeigt dasselbe Symbol. Farbregeln 0.7: Gold nur Legendär, MIMO türkis-weiß, die Gruppe nie nur über Farbe, immer mit Form.
- **Symbole (art-director, je mit dunkler Kontur `#0b0a1c`, die Form trägt die Bedeutung):**
  - Untote: Schädel, knochenbeige `#d8d4bd`.
  - Schatten+Dämonen: Kopf mit zwei Hörnern, blaugrau `#8c8fc8` (kein Violett, kein Rot).
  - Bestien: Pfote, sand `#d9b38c`.
  - Wildvolk: Hauerpaar, moosgrün `#a7d98c`.
  - Elementar+Kristall: Sechseck mit Innenlinie, eisblau `#6fb0ff` (keine Raute, die gleicht dem MIMO-Splitter).
  - Kosmisch: Ring mit Mittelpunkt, perlrosa `#f0b4d8` (kein Stern, nicht weiß oder türkis).

  Regeln:
  - Rot und Orange (0–30°) bleiben den Gegnern vorbehalten.
  - Der Name steht immer als Text in Textfarbe daneben.
  - Die Weltkarte zeigt die 2–3 häufigsten Gruppen mit Zahl. Im Turm erscheinen Untote und Wildvolk nicht als „häufig“. Bei Gleichstand gilt eine feste Reihenfolge.
  - Die Bonus-Zeile hat das Symbol links und keinen Farbton.
  - Im Kampf erscheinen keine Symbole über Gegnern.
- Zweifelsfälle (z. B. Blutfledermaus, Schattenwolf, Eiswolf, Merduun, Ymrak, Leerenpriester, Maschinen B9, Lichtwesen B8) stehen im Entwurf, Abschnitt 3.

## 3. Schaden
- **Waffenkraft als eigener Faktor:** in `getDamageMultiplier` direkt nach dem Gear-Block `m *= 1 + weaponPower/100`. `equipment.totals()` liefert `weaponPower` nur aus der getragenen Waffe. Der Topf `damage` bleibt unverändert, damit nichts doppelt zählt.
- **Gruppen- und Bossbonus** hängen vom Ziel ab und gehören an die Trefferstelle (`combat.js`, Einzeltreffer und Fläche), einmal als `(1 + Gruppe + Boss)`, also addiert wie im Originaltext.
- **Krit, Krit-Schaden, Angriffstempo, Lebensraub** laufen über die vorhandenen Werte (keine zweite Rechnung).
- **Muss:** Das Verbessern (`itemMath.upgradedStats`, +10 % je Stufe) darf die Waffenboni nicht mitskalieren, sonst würde WK 70 % bei +10 zu 140 % (10 × 10 %). Die Boni bleiben fest, die Stufe stärkt nur die alten Werte.
- **Rechnung 2,38×** (balance-analyst, Grundlage Bot-Messung WB9, starker Spieler):
  - Bei Welt-Bossen steckt 63–69 % der Kampfzeit im Phasenschutz (höchstens `hold` 5 s je Phase), der vom Schaden unabhängig ist. Nur die übrige Zeit schrumpft.
  - Beispiele: MIMO 25,6 s → 21,1 s (−18 %), Wald 9,5 s → 7,6 s (−20 %). Realistisch starke Waffe (WK 45, Gruppe 20, Boss 10 = 1,89×): −14 bis −16 %. Kein Kampf fällt unter 7 s.
  - Schwächere Spieler (WK 20, kein passender Bonus) merken fast nichts. Die Gefahr besteht also nur nach oben.
  - Turm-Bosse: Ihre Treffer sind Mindestanteile am Spielerleben (`towerHits.floor` 0,25–0,8), der Todesangriff kommt alle 10 s. Mehr Schaden verkürzt nur die Zeit unter Todesangriffen. Es gibt keine Messung mit WK → Lücke.
- **Zwei Sichtweisen im Team (der Nutzer entscheidet):**
  - balance-analyst: Boss-Leben und Phasenschutz unverändert lassen. −15 bis −20 % ist die gewollte Belohnung. Erst nachmessen, im Notfall Bossbonus 12 % oder Gruppe+Boss ≤ +35 %.
  - boss-designer: Dass der Schutzanteil auf 75 % steigt, fühlt sich an, als mache der Schaden nichts. Vorschlag: Schutz an ein Siegel-Leben je Phase (3–4 % des Höchstlebens) koppeln, Hauptangriff nie überspringen. Dazu ein weicher Deckel für den Gesamtfaktor (über 1,8 zählt halb, 2,38 → 2,09). Im Turm den Todesangriff zusätzlich beim ersten Unterschreiten von 60 % Leben garantiert ankündigen.
  - Gemeinsam: keine reinen Lebenszuschläge (sie bestrafen Schwache), Mindestanteil-Treffer unverändert, zuerst im Bot messen (WK 20/45/70, Welt-Bosse und Turm Ebene 50/100).

## 4. Würfelwerte und Bonusarten
- **Bonuspool** (Original, angepasst an die Beschlüsse): Waffenkraft ≤ 70 %, Gruppenbonus ≤ 25 % (6 oder 7 Gruppen), Schaden gegen Bosse ≤ 15 %, Krit-Chance ≤ 10 %, Krit-Schaden ≤ 25 %, Angriffstempo ≤ 10 %, Lebensraub ≤ 5 %.
  **Rüstungsdurchdringung: weglassen** (Empfehlung balance-analyst und Berater). Normale Gegner haben keine Rüstung, und bei Bossen würde der Bonus die Panzer-Fenster aushebeln. Der Platz geht besser an Bossschaden oder Lebensraub.
- **Ziehchancen:** Gruppenboni bekommen Gewicht 0,5, alle anderen Gewicht 1. Gezogen werden sechs Boni ohne Doppelte. Damit trägt etwa jede zweite Waffe (58,9 %) Waffenkraft.
- **Werte-Bänder WK** (gleichverteilt im Band):

| Band | 1–10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–60 | 61–65 | 66–70 |
|---|---|---|---|---|---|---|---|---|
| Anteil | 34 % | 25 % | 18 % | 12 % | 7 % | 3,3 % | 0,6 % | 0,1 % |

  Mittel 20 %, Median 19 %. Über 50 %: 4,0 % der Würfe, über 60 %: 0,7 %, über 65 %: 0,1 %. Die anderen Boni bekommen dieselbe Bandform auf ihr eigenes Maximum.
- Auf einer ganzen Waffe: WK ≥ 41 bei 6,5 %, ≥ 51 bei 2,4 %, ≥ 61 bei 0,42 %, ≥ 66 bei 0,06 %. WK ≥ 41 und Bossbonus ≥ 10 zusammen: 0,26 %.
- **Spielzeit** (Annahme 25 Kills/min, Drop ≈ 0,1): etwa 33 Waffen der eigenen Klasse je Stunde, davon etwa 1,2 legendäre.
  Eine legendäre Waffe mit WK ≥ 41 fällt nach etwa 13 h, ≥ 51 nach etwa 35 h, ≥ 61 nach etwa 200 h. Die Spitze ist also nur mit Hämmern erreichbar, und das ist gewollt.
- Vorschlag: Die Seltenheit setzt das WK-Maximum (Normal 25, Episch 50, Legendär und MIMO 70), damit Legendär begehrt bleibt.

## 5. Die drei Hämmer
- **Wirkung:**
  - Wandelhammer: alle sechs Boni neu (Arten und Werte).
  - Feinhammer: ein gewählter Platz neu (Art und Wert, die anderen fünf bleiben).
  - Goldener Hammer: schützt einen gewählten Platz beim nächsten Wandelhammer. Er wird mit diesem zusammen verbraucht, höchstens einer gleichzeitig.
- **Ablauf (Beschluss 4):**
  - Hammer auf die Waffe ziehen. Vorher ein Hinweis „Die alten Boni gehen verloren“ mit der Wahrscheinlichkeit, dass die WK schlechter wird.
  - Bei Bestätigung werden Wurf, Verbrauch und neue Boni in **einem** Speichervorgang festgehalten, und erst danach läuft die Animation. Ein offener Vergleich wird nicht mehr gespeichert.
  - Danach zeigt das Menü nur die Änderung (alt blass, neu mit „NEU“, Pfeile nur bei gleicher Bonusart).
- **Wie oft eine gute Waffe schlechter wird** (Wandelhammer, WK als Maß): bei WK 30 in 85 % der Würfe, bei 41 in 93 %, bei 51 in 98 %, bei 61 in 99,6 %.
  Hämmer bis zum Ziel (Mittel / 90 %): WK ≥ 41 15,5 / 34 · ≥ 51 42 / 96 · ≥ 61 237 / 546 · WK ≥ 41 + Boss ≥ 10 390 / ≈ 900.
  Folge: Der Wandelhammer ist ein Los. Feinschliff gelingt nur mit Feinhammer und Goldenem Hammer, deshalb braucht es den klaren Hinweis vorher.
- **Fundorte (Vorschlag boss-designer, Zahlen noch vom balance-analyst zu prüfen):**

| Quelle | Wandelhammer | Feinhammer | Goldener Hammer |
|---|---|---|---|
| Welt-Boss (je Sieg) | 35 % | 8 % | 1,5 % |
| Mini-Boss | 12 % | 2 % | 0,3 % |
| Turm-Boss (Stufe III ×1,5) | 25 % | 6 % | 1 % |
| Turm Ebene 100 | 1 sicher | 20 % | 5 % |
| Entfesselte Bosse | ×2 | ×2 | ×2 |
| Truhen | hohe Kisten 3 % | MIMO-Kiste 1 % | nie |

  Ergänzungen:
  - Mitleidsregel: der Goldene Hammer spätestens nach 40 Welt-Boss-Siegen ohne Fund, der Feinhammer nach 15.
  - Bei Tod oder Abbruch gibt es keinen Hammer.
  - Hämmer sind Materialien im Inventar (kein eigener Speicher), sie werden nie automatisch verkauft.
- MIMO- und Turm-Unikate: Hämmer wirken darauf, aber mit eigener Warnung, oder Unikate bleiben ausgenommen (Frage 6).

## 6. Verbessern bis +10 (bestehende Schmiede erweitern)
- **Heute:** Glüglü und Material, Erfolg immer (siehe 1).
- **Gilt nur für Waffen** (Beschluss 7). Rüstung und Schmuck verbessern wie heute: Erfolg immer, Glüglü und Material wie bisher, kein Schmiedestein, kein Pechzähler.
- **Neu (Waffen):** Den Verbesserungs-Gegenstand auf die Waffe ziehen. Die Chance steht vorher sichtbar da.
  - Erfolg: Stufe +1, Kosten werden abgezogen.
  - Fehlschlag: Nur der gezogene Gegenstand ist weg. Glüglü und Material bleiben, Stufe und Boni bleiben (Beschluss 5). Die Stufe sinkt nie.
- **Welcher Gegenstand (Vorschlag):** ein neuer „Schmiedestein“ (Material). Die heutigen Glüglü- und Materialkosten bleiben als Preis bei Erfolg, die Schritte ab +4, +7 und +10 bleiben unverändert. Fundorte: Bosse, Eliten, Turm, eine Schmiede-Quest. Raten noch offen (Annahme ≈ 3 je Stunde).
- **Chancen (balance-analyst):**
  - A: +1–3 100 %, +4 90, +5 80, +6 70, +7 60, +8 50, +9 40, +10 30 %.
  - B (Empfehlung): +4 95, +5 90, +6 80, +7 70, +8 60, +9 50, +10 40 %.
  - Pechschutz: Nach 3 Fehlschlägen in Folge auf einer Stufe gelingt der nächste Versuch sicher. Der Zähler steht am Gegenstand.
  - Bedarf bis +10, im Mittel / 90 %: A ohne Schutz 16,3 / 22 · A mit Schutz 15,0 / 18 · B mit Schutz 13,5 / 16 Schmiedesteine, also etwa 4,5–5 h.
- **Nur Waffen oder alle Ausrüstung?** ~~Empfehlung: alle Ausrüstung~~ → **entschieden: nur Waffen** (Beschluss 7). In der Schmiede eine Regel mit Weiche nach Gegenstandsart: Waffe → Chance + Schmiedestein, sonst wie heute. Die Chance wird nur bei Waffen angezeigt.
- **Turm-Waffen:** Siegelpreis und Glüglü bleiben. Die Chance gilt gleich, oder Turmwaffen bleiben sicher (Frage 8). Turm-Rüstung und -Schmuck gelingen immer (Beschluss 7).
- Vorhandene Stufen bleiben bei der Migration unverändert.

## 7. Bedienung, Menü, Animation
- Maus und Finger ziehen den Hammer oder Schmiedestein auf die Waffe. Controller und Tastatur wählen erst den Gegenstand, dann die Waffe, und bestätigen mit einer eigenen Taste.
  Versehentliches Auslösen ist ausgeschlossen: Loslassen außerhalb der Waffe bricht ab, und erst die Bestätigung im Hinweis führt aus.
- Menü nach `waffenmenue-final-chatgpt.webp`: Waffe links, sechs Plätze rechts, Hämmer mit Anzahl unten, violette Rahmen, Goldrand für Legendär, „Grundschaden“ entfällt. Die zwei Knöpfe alt/neu fallen weg (Beschluss 4).
  Kleine Bildschirme: Hämmer unter die Boni, Texte nicht kleiner als im übrigen Menü.
- Animation: Erfolg = kurzer Hammerschlag mit Funken und hellem Klang. Fehlschlag = dumpfer Schlag, der Schmiedestein zerbröselt grau. Je unter 1 s, überspringbar, keine Wiederholung.
- **Muss (art-director):**
  - Die Plätze haben keinen Seltenheitsrahmen. Die Seltenheit steht nur am Waffenrahmen und als Text, damit Violett nicht nach „Episch“ aussieht.
  - Der Goldene Hammer ist hell messingfarben (`#f0d9a0`) mit Schloss, ohne Goldrand und ohne Legendär-Leuchten. Der Name steht immer dabei.
  - Der Warnhinweis nutzt den Stil `.danger` (nie Rot) und nennt die Zahl als Text. Beim Feinhammer wird der gewählte Platz mit Rahmen und Pfeil markiert.
  - Erfolgsfunken sind weiß, höchstens etwa 8 aus dem Pool, ohne Lichtsäule und ohne kreisende Splitter, damit sie nicht wie MIMO aussehen.
  - Ein Fehlschlag zeigt immer den Text „Fehlgeschlagen“ und ein Symbol, nie nur Farbe oder Ton.
  - „NEU“ steht als Text.
  - Für Controller und Tastatur gibt es den weißen 3-px-Fokus, die Bestätigungstaste steht im Hinweis.
- Sollte: Bei „Bewegung reduzieren“ nur ein kurzes Aufblitzen ohne Wackeln. Kein Blitzen über der ganzen Fläche. Touch-Ziele mindestens 44 px.
- Die Hämmer sind per Code gezeichnet (Vorlage `haemmer-chatgpt.webp`, nie ins Spiel oder Repository). Kurzer Schmiedehammer, nicht mit dem Ring „Donnerhammer“ verwechselbar.

## 8. Speichern und Migration (speicher-waechter prüft)
- Neue Felder je Waffe: `bonuses: [{ type, value }]` × 6 (WK ist einer davon), Pechzähler je Waffe (Rüstung und Schmuck brauchen keinen, Beschluss 7).
- Hämmer und Schmiedesteine als Materialien im vorhandenen Materialspeicher.
- `CURRENT_VERSION` 22 → 23 mit neuem Migrationsschritt, alte Schritte bleiben.
  Alte Waffen bekommen ihre sechs Boni einmalig und deterministisch aus der Gegenstands-ID, damit Laden und Neustart immer dasselbe Ergebnis liefern.
  - Episch: normale Verteilung.
  - Legendär: WK mindestens 15.
  - MIMO- und Turm-Unikate: feste, passende Boni.
  - Alle alten Werte (Schaden, Krit, Hauptwert, Extras, Stufe) bleiben, niemand verliert etwas.
- Folge: Ein Spielstand aus 0.8 lässt sich mit 0.7 nicht mehr öffnen (Desktop-Updater: kein Zurück auf eine ältere Nummer). Hotfixes 0.7.Z dürfen das Format nicht ändern.
- **Muss (speicher-waechter):**
  1. `bonuses` und den Pechzähler in `inventory.js` `_serializeItem` (371–380) und `deserialize` (420–440) ergänzen. Beim Laden Art, Wert, Länge und Obergrenze gegen die Datentabelle prüfen.
     Die Boni nie als `stats` führen, sonst kappt sie `def.max` (417). Fehlt `bonuses` oder ist es kaputt, greift dieselbe deterministische Vergabe wie in der Migration.
     **Unikate (geklärt 26.12.2026, Widerspruch zu Frage 6):** Die Daten liefern nur die *Startboni* eines Unikats (Migration, neuer Fund, fehlendes
     oder kaputtes `bonuses`). Sobald ein Unikat im Stand gültige `bonuses` hat, kommen sie beim Laden **aus dem Stand** und werden nur gegen die
     Datentabelle geprüft (Art, Wert, Obergrenze) – genau wie bei jeder anderen Waffe. Sonst wären mit Hämmern gewandelte Boni nach dem Neuladen weg.
     Werden Unikate von den Hämmern ausgenommen (Frage 6 „ausgenommen“), dürfen ihre Boni zusätzlich bei jedem Laden aus den Daten kommen; das
     Speichern im Stand schadet auch dann nicht. Test: Unikat mit gewandeltem Bonus speichern → neu laden → Bonus gleich.
  2. Der Würfel nutzt einen eigenen Hash aus `id + baseId`, nie `Math.random`, unabhängig von der Reihenfolge der Gegenstände. Ein Test lädt denselben Stand zweimal und vergleicht.
  3. **Hämmer und Schmiedesteine dürfen bei Prestige nicht verloren gehen.** Heute löscht `crafting.js` 180–194 alle Materialien der Stufe Normal und Episch. Die Hämmer brauchen deshalb die Stufe Legendär/MIMO oder eine Ausnahme in `_lostOnPrestige`.
  4. Neue Material-IDs müssen vor dem ersten Speichern in `G.craftingData.materials` stehen, denn unbekannte IDs verwirft `crafting.js:212` still.
  5. Sofort speichern über `saveManager`, nicht erst beim nächsten Autosave. Das gilt für Hämmer und für Schmiedesteine.
  6. Der Pechzähler ist eine Ganzzahl 0..3, wird beim Laden begrenzt und beim Stufenaufstieg auf 0 gesetzt. `upgrade` sinkt nie, `locked` bleibt.
- Sollte:
  - Beim ersten Start von 0.8 vor der Migration eine Sicherung des 22er-Stands unter einem **neuen** Schlüssel anlegen (z. B. `magierballerung.save.v22`). `.save` und `.backup` bleiben unverändert.
  - Prüfen, dass 0.7 einen Export aus 0.8 sauber ablehnt.
  - Material-Obergrenze beim Laden (z. B. 9999). `release` prüft: sechs gültige Boni je Waffe, Legendär WK ≥ 15, Stufe unverändert.
- Verbrauch, Wurf und Boni werden **zusammen** gespeichert, bevor die Animation läuft. Wer das Spiel schließt, bekommt keinen Wurf zurück. Wer die Spielstanddatei kopiert, kann zurück, das ist für ein Einzelspielerspiel vertretbar.

## 9. Etappen (je ein spielbares Ergebnis)
1. **W1 Monstergruppen:** Gruppe je Gegner (Daten), Symbole, Tooltip und Weltkarte. Noch ohne Boni. Test: Jeder Gegner hat genau eine Gruppe.
2. **W2 Waffenboni + Waffenkraft + Migration:** sechs Plätze, Würfel, Schaden an der richtigen Stelle, Migration 23, Anzeige im Inventar. Bot-Messung WK 20/45/70.
3. **W3 Hämmer:** Fundorte, Ziehen, Hinweis, sofortiges Speichern, Menü nach Vorlage, Controller.
4. **W4 Verbessern mit Chance:** Schmiedestein, Chancen, Pechschutz, Animation und Klang.
5. **W5 Boss-Ausgleich** (nur falls die Messung aus W2 es verlangt, nach Entscheidung des Nutzers) und Abschluss (Bilder, Tests, Patchnotes).
   Eigenes Angriffsverhalten je Waffentyp (Originaltext 1, 18 Waffen) ist nicht Teil dieses Plans. Vorschlag: eigene Etappe oder ein späterer Patch.

## 10. Fragen an den Nutzer (jeweils mit Empfehlung)
1. **Gruppen:** Variante A (sieben Wunschgruppen) oder B (sechs, Schatten+Dämonen und Elementar+Kristall zusammen, dazu Wildvolk)? Empfehlung: **B**.
   Dazu gehört: „kosmisch“ trifft in den Welten fast nichts (höchstens 4 %). Als Turm-Gruppe behalten oder auflösen (dann fünf Gruppen)? Empfehlung: **behalten, aber im Spiel klar als Turm-Gruppe zeigen**.
2. **Rüstungsdurchdringung** weglassen? Empfehlung: **ja, weglassen**.
3. **WK-Maximum je Seltenheit** (Normal 25, Episch 50, Legendär und MIMO 70) oder für alle 70? Empfehlung: **je Seltenheit**.
4. **Gruppen- und Bossbonus addieren** (×1,40) statt multiplizieren (×1,44)? Empfehlung: **addieren**.
5. **Bosse gegen 2,38×:** erst messen und nur bei Bedarf eingreifen (balance-analyst) oder gleich ein Siegel-Leben je Phase einbauen (boss-designer)? Empfehlung: **erst messen** (W2), danach entscheiden.
6. **MIMO- und Turm-Unikate:** Hämmer erlaubt (mit Warnung) oder ausgenommen? Empfehlung: **erlaubt, mit eigener Warnung**. Dann gilt Abschnitt 8, Muss 1 in der geklärten Fassung: Die Boni der Unikate liegen im Stand, die Daten liefern nur die Startwerte.
7. ~~**Verbessern mit Chance** nur für Waffen oder für alle Ausrüstung?~~ **Entschieden 26.12.2026: nur Waffen.** Rüstung und Schmuck gelingen immer, Kosten wie heute, ohne Schmiedestein (Abschnitt 0, Beschluss 7).
8. **Chancen beim Verbessern:** Tabelle A (strenger) oder B (milder), jeweils mit Pechschutz nach 3 Fehlschlägen? Empfehlung: **B mit Pechschutz**.
9. **Verbesserungs-Gegenstand:** neuer „Schmiedestein“ (Kosten bei Erfolg wie heute) oder vorhandene Materialien (dann wären bei Fehlschlag die Materialien weg)? Empfehlung: **Schmiedestein**.
10. **Mitleidsregel für Hämmer** (Gold spätestens nach 40 Welt-Boss-Siegen, Fein nach 15)? Empfehlung: **ja**.
