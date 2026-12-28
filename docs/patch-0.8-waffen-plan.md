# Plan 0.8 – Waffen-Update (nur Text, noch kein Code)

Stand: 26.12.2026. **Alle zehn Fragen aus Abschnitt 10 sind entschieden** (Beschlüsse 8–17 in Abschnitt 0, Antworten 18–26 nach W1). Etappen W1, W2 und W3 sind abgenommen, W4 gebaut (28.12.2026, nicht veröffentlicht); W5 erst nach Freigabe. Entschieden ist, was in Abschnitt 0 steht; die Vorschläge mit Zahlen in den übrigen Abschnitten gelten, soweit sie den Beschlüssen nicht widersprechen. Zahlen, die noch vom balance-analyst neu gerechnet werden, sind als solche vermerkt.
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
5. ~~Verbessern bis +10 kann fehlschlagen. Dann ist nur der benutzte Gegenstand weg.~~ **Ersetzt durch Beschluss 13 (26.12.2026):** Verbessern bis +10 kann fehlschlagen (nur bei Waffen, siehe 7), ein Fehlschlag kostet aber alles wie ein Erfolg. Unverändert gilt: Waffe, Stufe und Boni bleiben (bestätigt: „Ja, Stufe bleibt“).
6. Alle Monster werden einer Gruppe zugeordnet (Gruppen und Namen: Beschluss 8, ersetzt die ursprünglich gewünschten sieben Gruppen).
7. **Nur Waffen können beim Verbessern bis +10 fehlschlagen** (Frage 7, Beschluss 26.12.2026). Rüstung und Schmuck gelingen weiter immer, mit den Kosten wie heute und ohne Schmiedestein.

Beschlüsse vom 26.12.2026 (Antworten zu Abschnitt 10, ausführlich am Ende von `Ausgaben/waffen-idee/befund-berater.md`):

8. **Sechs Gruppen:** Untote, Schatten und Dämonen, Bestien, Humanoide (bisher „Wildvolk“), Elementar (Kristallwesen zählen dazu, nur der Name ist kürzer), Kosmische Wesen (im Spiel klar als Turm-Gruppe zeigen). Wortlaut des Bonus: „Stark gegen Humanoide“, bei den anderen genauso. Zu den Humanoiden kommen Frosthexe, Schneehexe, Dunkler Magier, Donnerschamane, Kettenmagier und Portalmagier. Untote bleiben Untote. Die Zählung je Welt und Turmbereich ist in W1 aus den Daten neu gerechnet (Abschnitt 2).
9. **Rüstungsdurchdringung fällt weg.**
10. **Waffenkraft höchstens 70 % bei allen Waffen**, gleich für jede Seltenheit (ersetzt das WK-Maximum je Seltenheit).
11. **Gruppen- und Bossbonus werden addiert.**
12. **Bosse erst messen**, vorher nichts ändern. Werden sie zu leicht, fragt das Team den Nutzer.
13. **Verbessern, Fehlschlag:** Chancen B (+1 bis +3 100 %, +4 95, +5 90, +6 80, +7 70, +8 60, +9 50, +10 40 %). **Kein Pechschutz**, der Pechzähler im Spielstand entfällt. Ein Fehlschlag kostet genauso viel wie ein Erfolg: Schmiedestein, Glüglü und Material sind weg. Stufe und Boni der Waffe bleiben. Die Preise werden in W4 mit der Messung geprüft, auch bei Turm-Waffen (Turmsiegel).
14. **MIMO-Waffen:** Hämmer wirken auch darauf, mit Rückfrage und dem Satz „Der MIMO-Bonus bleibt erhalten.“ Geändert werden nur die sechs neuen Boni, nie der MIMO-Bonus und nie die normalen Werte. Alle Turm-Unikate sind Rüstung oder Schmuck, die Hämmer betreffen sie nicht.
15. **Neuer Gegenstand „Schmiedestein“** für das Verbessern von Waffen.
16. **Keine Mitleidsregel bei den Hämmern**, reines Glück.
17. **Zählung und Schmiedestein-Bedarf** sind neu gerechnet (Gruppen: W1, Abschnitt 2; Bedarf ohne Pechschutz: balance-analyst, Abschnitt 6).

Antworten des Nutzers auf die offenen Punkte nach W1 (26.12.2026, mit der Freigabe von W2):

18. **MIMO-Waffen** bekommen feste, passende Startboni (neuer Fund und Migration, Daten `weaponBonuses.js` uniqueStart). Danach gelten die Boni aus dem Spielstand.
19. **Turm-Waffen und Fehlschlag-Chance:** noch offen. In W4 die Kosten messen und dem Nutzer vorlegen, vorher nichts festlegen.
20. **Migration:** Alte legendäre Waffen bekommen mindestens 15 % Waffenkraft, nur einmalig für vorhandene Waffen, nicht für neue Funde.
21. **Ebene 100** gibt weiter 1 sicheren Wandelhammer. Das ist eine Belohnung und widerspricht Beschluss 16 nicht.
22. Veraltete Zahlen in Abschnitt 3 und 4 werden mit den heutigen Regeln neu gerechnet (balance-analyst, W2).
23. Beide Ergänzungen des Redakteurs gelten: Verbrauch und Ergebnis werden gemeinsam gespeichert; keine garantierten Funde nach einer Pechsträhne.
24. Der alte Entwurf `docs/patch-0.8-monstergruppen-entwurf.md` ist oben als überholt gekennzeichnet.
25. **Schattenling** gehört zu „Schatten und Dämonen“, einzige Ausnahme von der Erben-Regel (auch im Test und in den Patchnotes). Alle anderen Zuordnungen bleiben.
26. Turm-Übersicht bei 390 px (breiter als der Bildschirm): für W5 vorgemerkt.

Antworten vor W3 (27.12.2026):
27. **Turm-Bosse:** In W3 wird nichts geändert. Der Nutzer testet Ebene 50/100 nach W3, die Entscheidung fällt in W5. MIMO-Waffen starten mit WK 45 und Bossbonus 10, der gemessene Fall ist also kein Ausnahmefall.
28. **Spitzenwerte nach etwa 7 h** bleiben so, Beschluss 10 gilt. „Elementar“ bleibt, Mini-Bosse zählen nicht als Bosse, Stab des Kosmos bleibt.
29. **Sicherung von vor 0.8:** Ablage im Spielstand mit Export reicht.
30. **Hämmer (W3):** immer erfolgreich, neue Boni gelten sofort, keine Wahl alt/neu, kein Rückgängig, kein Pechschutz. Gleicher Würfel wie neue Funde, die 15-%-Untergrenze gilt beim Neuwürfeln nicht. Gesperrte Waffen erst entsperren; Rüstung und Schmuck: kein Hammer. Bei Tod oder Abbruch kein Hammer für den unbesiegten Boss.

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
- **Beschlossen (Beschluss 8): sechs Gruppen** (frühere „Variante B“, mit den neuen Namen):
  - Untote
  - Schatten und Dämonen (Finsterwesen)
  - Bestien
  - Humanoide (Goblin, Ork, Troll, Minotaurus, Mahlsteinträger sowie Frosthexe, Schneehexe, Dunkler Magier, Donnerschamane, Kettenmagier, Portalmagier)
  - Elementar (Kristallwesen und Maschinen gehören dazu)
  - Kosmische Wesen (Licht, Chaos, Leere, Tore), im Spiel klar als Turm-Gruppe gezeigt
- Variante A (sieben Wunschgruppen mit eigener Gruppe für Dämonen und Kristallwesen) ist verworfen.
- Bekannte Schwäche (aus den alten Zahlen, nach der Neuzählung prüfen): Untote und Humanoide waren im Turm kaum vertreten, und kosmische Wesen sind in den Welten höchstens 4 % der Gegner, der Bonus lohnt sich dort fast nur im Turm. Die Humanoiden werden durch die sechs Magier- und Hexenarten mehr. Gemessene Anteile und Auswege: Entwurf, Abschnitt 2.
- **Zählung je Welt und Turmbereich (W1, aus den Daten gezählt, Arten: Untote / Schatten und Dämonen / Bestien / Humanoide / Elementar / Kosmisch):**
  - Stand W2 (Schattenling zu Schatten und Dämonen, Antwort 25); die Welt- und Turmzahlen ändern sich dadurch nicht, weil der Schattenling nur beschworen auftritt.
  - Wald 2/1/6/5/1/0 · Vulkan 2/4/1/6/0/0 · Eis 4/1/1/4/2/0 · Schatten 6/2/2/2/0/1 · Kristall 1/0/5/4/2/1 · Sturm 0/0/1/1/7/0 · MIMO 3/4/3/6/5/2
  - Turm: B1 0/2/1/0/4/0 · B2 0/0/5/0/2/0 · B3 0/0/3/0/4/0 · B4 0/0/1/1/5/0 · B5 1/5/0/1/0/0 · B6 0/0/2/1/4/0 · B7 0/0/6/1/0/0 · B8 0/0/1/0/0/6 · B9 0/0/0/0/7/0 · B10 0/0/0/0/2/5 · Summe 1/7/19/4/28/11
  - Gesamt: 119 Gegnertypen mit Gruppe (Untote 9, Schatten und Dämonen 14, Bestien 30, Humanoide 13, Elementar 40, Kosmisch 13), 9 Objekte ohne Gruppe.
  - Bewertung: Kosmisch ist in keiner Welt mit mindestens 2 Arten vertreten (gewollt, Turm-Gruppe). Untote machen im Turm nur 1 % aus. Elementar dominiert den Turm (45 %) und den Sturmgipfel (71 %).

- Regeln (Vorschlag):
  - Jeder Gegner hat genau eine Gruppe.
  - Beschworene erben die Gruppe des Beschwörers. Einzige Ausnahme: der Schattenling (immer Schatten und Dämonen, Antwort 25).
  - Objekte (Blitzstab, Wurzelsamen, Ableger, Scheinbild, Lichtstele, Maschinenarm, Chaosklon, Eiskristall, Seelenfunke) haben keine Gruppe. Köder zählen nie.
- Gruppe als Datenfeld je Gegner in `js/data/enemies.js` (`group: 'undead'` …). Gruppennamen und Symbole stehen in einem eigenen Datenobjekt, die Namen in `lang/de.js`.
- Wie der Spieler die Gruppe erkennt (art-director prüft): ein kleines Gruppensymbol im Tooltip des Gegners und im Bestiarium/Weltkarten-Steckbrief. Die Weltkarte zeigt „häufige Gruppen“ als zwei bis drei Symbole.
  Der Waffenbonus zeigt dasselbe Symbol. Farbregeln 0.7: Gold nur Legendär, MIMO türkis-weiß, die Gruppe nie nur über Farbe, immer mit Form.
- **Symbole (art-director, je mit dunkler Kontur `#0b0a1c`, die Form trägt die Bedeutung):**
  - Untote: Schädel, knochenbeige `#d8d4bd`.
  - Schatten und Dämonen: Kopf mit zwei Hörnern, blaugrau `#8c8fc8` (kein Violett, kein Rot).
  - Bestien: Pfote, sand `#d9b38c`.
  - Humanoide: bisher Hauerpaar (für „Wildvolk“), moosgrün `#a7d98c`. Form offen, da die Gruppe jetzt auch Magier und Hexen umfasst. Form prüft art-director in W1.
  - Elementar: Sechseck mit Innenlinie, eisblau `#6fb0ff` (keine Raute, die gleicht dem MIMO-Splitter).
  - Kosmisch: Ring mit Mittelpunkt, perlrosa `#f0b4d8` (kein Stern, nicht weiß oder türkis).

  Regeln:
  - Rot und Orange (0–30°) bleiben den Gegnern vorbehalten.
  - Der Name steht immer als Text in Textfarbe daneben.
  - Die Weltkarte zeigt die 2–3 häufigsten Gruppen mit Zahl. Im Turm erscheinen Untote und Humanoide nicht als „häufig“ (nach der Neuzählung in W1 prüfen, ob das weiter gilt). Bei Gleichstand gilt eine feste Reihenfolge.
  - Die Bonus-Zeile hat das Symbol links und keinen Farbton.
  - Im Kampf erscheinen keine Symbole über Gegnern.
- Zweifelsfälle (z. B. Blutfledermaus, Schattenwolf, Eiswolf, Merduun, Ymrak, Leerenpriester, Maschinen B9, Lichtwesen B8) stehen im Entwurf, Abschnitt 3.

## 3. Schaden
- **Waffenkraft als eigener Faktor:** in `getDamageMultiplier` direkt nach dem Gear-Block `m *= 1 + weaponPower/100`. `equipment.totals()` liefert `weaponPower` nur aus der getragenen Waffe. Der Topf `damage` bleibt unverändert, damit nichts doppelt zählt.
- **Gruppen- und Bossbonus** hängen vom Ziel ab und gehören an die Trefferstelle (`combat.js`, Einzeltreffer und Fläche), einmal als `(1 + Gruppe + Boss)`, also addiert wie im Originaltext.
- **Krit, Krit-Schaden, Angriffstempo, Lebensraub** laufen über die vorhandenen Werte (keine zweite Rechnung).
- **Muss:** Das Verbessern (`itemMath.upgradedStats`, +10 % je Stufe) darf die Waffenboni nicht mitskalieren, sonst würde WK 70 % bei +10 zu 140 % (10 × 10 %). Die Boni bleiben fest, die Stufe stärkt nur die alten Werte.
- **Rechnung 2,38×** (Höchstfall): (1 + 0,70) × (1 + 0,25 + 0,15) = 1,70 × 1,40 = 2,38. Realistisch starke Waffe (WK 45, Gruppe 20, Boss 10): 1,45 × 1,30 = 1,885×. Beide Zahlen gelten nur bei passender Gruppe und Boss; ohne passenden Bonus zählt allein die Waffenkraft.
- **Messung (Bot, 6 Klassen, 72 Kämpfe je Boss und Fall; Turm 24 Läufe je Ebene und Fall)** statt der alten Schätzung:
  - **Welt-Bosse haben einen Boden durch den Phasenschutz** (höchstens `hold` 5 s je Phase, vom Schaden unabhängig). Starke Spieler (MIMO +10, Stufe 150) liegen schon in 0.7.1 darauf. Schutzanteil 66–73 % der Kampfzeit. Kein Kampf wird kürzer als etwa 9 s (Wald), 14 s (Vulkan, Eis, Schatten, Kristall), 22 s (Sturmgipfel), 24 s (MIMO).
  - **Beispiele, realistisch starke Waffe (WK 45, Gruppe 20, Boss 10, Kampfzeit im Median):**

| Figur | Wald | MIMO |
|---|---|---|
| stark (MIMO +10, Stufe 150) | 9,3 s → 9,3 s (0 %) | 25,3 s → 24,5 s (−3 %) |
| typisch nach Aeryx (legendär +5, Stufe 90) | 9,6 s → 9,4 s (−2 %) | 64,6 s → 41,8 s (−35 %) |
| passend je Welt | 19,0 s → 14,6 s (−23 %) | 27,8 s → 26,8 s (−4 %) |
| schwächer je Welt | 23,1 s → 15,9 s (−31 %) | 37,9 s → 31,4 s (−17 %) |

  - Höchstfall 2,38×: stark Wald 9,3 s, MIMO 24,4 s (−4 %); typisch MIMO 37,2 s (−42 %); schwächer Wald −33 %, MIMO −21 %. Der Schutzanteil steigt dabei auf bis zu 73 % (stark) bzw. 30–55 % (typisch/schwächer).
  - **Über alle sieben Welt-Bosse** (WK 45, Gruppe 20, Boss 10): stark 0 bis −4 %, typisch −2 bis −35 %, passend −4 bis −28 %, schwächer −17 bis −31 %. Schon WK 20 ohne passenden Bonus verkürzt typische/passende/schwächere Figuren um 0 bis −17 %.
  - **Schwächere Figuren profitieren am meisten:** Niederlagen gegen Welt-Bosse (schwächere Figur, 504 Kämpfe je Fall) 48 in 0.7.1, 25 mit WK 20, 18 mit WK 45 + Gruppe + Boss, 16 im Höchstfall. Stark und passend: praktisch keine Niederlagen in allen Fällen.
  - **Turm-Bosse (Stufe I, typische Figur)** haben keinen Phasenschutz-Boden. Ihre Treffer sind Mindestanteile am Spielerleben (`towerHits.floor` 0,25–0,8), der Todesangriff kommt alle 10 s. Mehr Schaden verkürzt die Zeit unter Todesangriffen deutlich:

| Ebene | 0.7.1 | WK 20 ohne Treffer | WK 45 + Gruppe 20 + Boss 10 | Höchstfall 2,38× |
|---|---|---|---|---|
| 50: Kampfzeit | 75 s | 56 s (−25 %) | 36 s (−52 %) | 28 s (−63 %) |
| 50: tiefstes Leben (Median) | 62 % | 90 % | 96 % | 94 % |
| 100: Kampfzeit | 101 s | 84 s (−17 %) | 59 s (−42 %) | 45 s (−55 %) |
| 100: tiefstes Leben (Median) | 55 % | 80 % | 82 % | 84 % |

    Die Siegquote ändert sich nicht (Ebene 50: 21 von 24 → 19 bis 23 von 24; Ebene 100: 23 von 24 → 20 bis 23 von 24). Todesangriffe und Mechanik entscheiden, nicht der Schaden. Der Krieger gewinnt Ebene 50 in allen Fällen nur in 0 bis 3 von 4 Läufen (Nahkampf).
  - Lücke: Turm nur Stufe I und typische Figur (Stufe 90) gemessen; Stufe II/III, starke Figur und die Ebenen dazwischen fehlen.
- **Bewertung:** Welt-Bosse bleiben fordernd (Boden), für schwächere Figuren spürbar leichter. Die Turm-Bosse werden mit einer starken Waffe dagegen etwa doppelt so schnell besiegt. Beschluss 12: Nutzer fragen (Optionen siehe `messung.md`). Weicher Deckel oder Gruppe + Boss ≤ +35 % träfen nur den Höchstfall (2,38× → etwa 2,09×, Turm Ebene 50: −63 % → etwa −58 %), nicht den Normalfall (1,885×).
  *(Neu gerechnet in W2, 26.12.2026, mit dem echten Code und der Bot-Messung; Einzelheiten `Ausgaben/0.8-w2/messung.md`, nur lokal.)*
- **Zwei Sichtweisen im Team. Entschieden (Beschluss 12): erst messen, nichts vorher ändern; werden die Bosse zu leicht, fragt das Team den Nutzer.** Die Vorschläge unten gelten nur als Optionen für diesen Fall:
  - balance-analyst: Boss-Leben und Phasenschutz unverändert lassen. −15 bis −20 % ist die gewollte Belohnung. Erst nachmessen, im Notfall Bossbonus 12 % oder Gruppe+Boss ≤ +35 %.
  - boss-designer: Dass der Schutzanteil auf 75 % steigt, fühlt sich an, als mache der Schaden nichts. Vorschlag: Schutz an ein Siegel-Leben je Phase (3–4 % des Höchstlebens) koppeln, Hauptangriff nie überspringen. Dazu ein weicher Deckel für den Gesamtfaktor (über 1,8 zählt halb, 2,38 → 2,09). Im Turm den Todesangriff zusätzlich beim ersten Unterschreiten von 60 % Leben garantiert ankündigen.
  - Gemeinsam: keine reinen Lebenszuschläge (sie bestrafen Schwache), Mindestanteil-Treffer unverändert, zuerst im Bot messen (WK 20/45/70, Welt-Bosse und Turm Ebene 50/100).

## 4. Würfelwerte und Bonusarten
- **Bonuspool** (Original, angepasst an die Beschlüsse): Waffenkraft ≤ 70 % (bei allen Waffen, Beschluss 10), Gruppenbonus ≤ 25 % (sechs Gruppen), Schaden gegen Bosse ≤ 15 %, Krit-Chance ≤ 10 %, Krit-Schaden ≤ 25 %, Angriffstempo ≤ 10 %, Lebensraub ≤ 5 %.
  **Rüstungsdurchdringung entfällt** (Beschluss 9). Normale Gegner haben keine Rüstung, und bei Bossen würde der Bonus die Panzer-Fenster aushebeln.
- **Ziehchancen:** Gruppenboni bekommen Gewicht 0,5, alle anderen Gewicht 1. Gezogen werden sechs Boni ohne Doppelte. Damit trägt etwa jede zweite Waffe Waffenkraft (genau: 62,2 %). Bossbonus 62,1 %, mindestens ein Gruppenbonus 98,8 %.
- **Werte-Bänder WK** (gleichverteilt im Band):

| Band | 1–10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–60 | 61–65 | 66–70 |
|---|---|---|---|---|---|---|---|---|
| Anteil | 34 % | 25 % | 18 % | 12 % | 7 % | 3,3 % | 0,6 % | 0,1 % |

  Mittel 20 %, Median 17 %. Über 40 %: 11,0 % der Würfe, über 50 %: 4,0 %, über 60 %: 0,7 %, über 65 %: 0,1 %. Die anderen Boni bekommen dieselbe Bandform auf ihr eigenes Maximum.
- **Auf einer ganzen Waffe** (jede Seltenheit): WK ≥ 41 bei 6,85 % (1 von 15), ≥ 51 bei 2,49 % (1 von 40), ≥ 61 bei 0,435 % (1 von 230), ≥ 66 bei 0,063 % (1 von 1.585). Bossbonus ≥ 10 allein bei 5,1 %. WK ≥ 41 und Bossbonus ≥ 10 zusammen: 0,33 % (1 von 302).
- **Spielzeit.** Annahmen (offen): 25 Kills/min = 1.500 Kills/h; 0,1 Funde je Kill = 150 Funde/h; davon eigene Waffe 20 % (Krieger und Magier 25 %, die anderen 20 %, Mittel 21,7 %) = etwa 32,5 Waffen der eigenen Klasse je Stunde. Jede Seltenheit würfelt sechs Boni (Beschluss 10); MIMO-Waffen mit festen Startboni (WK 45) zählen nicht mit.
  Erwartete Spielzeit bis zur ersten Waffe der eigenen Klasse mit:

| Bedingung | Mittel | Median | 90 % nach | Chance nach 10 h |
|---|---|---|---|---|
| WK ≥ 41 | 27 Minuten | 19 Minuten | 1 h | über 99 % |
| WK ≥ 51 | 1,2 h | 0,9 h | 2,8 h | über 99 % |
| WK ≥ 61 | 7,1 h | 4,9 h | 16 h | 76 % |
| WK ≥ 66 | 49 h | 34 h | 113 h | 19 % |
| WK ≥ 41 und Boss ≥ 10 | 9,3 h | 6,4 h | 21 h | 66 % |

  Das sind Kopien jeder Seltenheit, also oft Normal oder Episch mit kleinen Grundwerten. Nur Legendäre gerechnet (alter Anteil 1,2 von 33 Waffen je Stunde, 3,6 %; nicht neu gemessen, in den Drop-Tabellen liegt der Anteil je Kill zwischen 0,7 % und 18 %): WK ≥ 41 nach etwa 12 h, ≥ 51 nach 33 h, ≥ 61 nach 190 h, ≥ 66 nach über 1.000 h.
- **Folgerung:** Wer WK 61 % oder mehr haben will, braucht nicht zwingend Hämmer. Mit Normal und Episch fällt so eine Waffe nach etwa 7 Stunden, mit WK ≥ 51 schon nach gut einer Stunde. Die Hämmer bleiben für die Kombination (hohe WK **und** passende Gruppe **und** Boss), die eine zufällige Waffe fast nie liefert (WK ≥ 41 und Boss ≥ 10 nach 9 h, mit zusätzlich passender Gruppe noch länger). Das ist eine Entscheidung für den Nutzer, nicht für uns: Soll die Spitzen-WK so früh fallen? Falls nicht, wäre der einzige Hebel ein niedrigeres WK-Maximum für Normal/Episch (widerspricht Beschluss 10).
- Das WK-Maximum ist für alle Seltenheiten gleich (70 %, Beschluss 10). Die Bänder gelten deshalb für jede Seltenheit.
  *(Neu gerechnet in W2, 26.12.2026, mit dem echten Code und der Bot-Messung; Einzelheiten `Ausgaben/0.8-w2/messung.md`, nur lokal.)*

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
| ~~Entfesselte Bosse~~ | entfällt | entfällt | entfällt |
| Truhen | Mystische und MIMO-Truhe 2 % | MIMO-Truhe 0,5 % | nie |

  **Gebaut in W3 (28.12.2026), geändert gegenüber dem Vorschlag (balance-analyst, `Ausgaben/0.8-w3/haemmer-rechnung.md`, nur lokal):**
  - Truhen: alt „ab Legendär 3 % Wandel, MIMO 1 % Fein“ → neu „Mystisch/MIMO 2 % Wandel, MIMO 0,5 % Fein“. Grund: Mit Glüglü ließen sich sonst bis zu 19 Wandelhämmer je Stunde kaufen.
  - „Entfesselt ×2“ gestrichen: Bosse werden nie entfesselt (affixes.js schließt sie aus), die Zeile hätte nie gewirkt.
  - Übrige Werte unverändert. Normales Spiel: etwa ein Wandelhammer alle 11 min, ein Feinhammer alle 52 min, ein Goldener alle 5 h.
  - **Offen (Frage an den Nutzer):** Welt-Bosse lassen sich per Weltwechsel beliebig wiederholen (etwa 42 Wandel/h). Vorschlag des Analysten: Welt-/Mini-Boss-Hämmer erst beim Abschluss der Welle würfeln. In W3 nicht geändert.

  Ergänzungen:
  - Keine Mitleidsregel (Beschluss 16): Alle Hämmer sind reines Glück, es gibt keine garantierten Funde nach einer Pechsträhne. Die Ebene-100-Zeile der Tabelle („1 sicher“) bleibt.
  - Bei Tod oder Abbruch gibt es keinen Hammer.
  - Hämmer sind Materialien im Inventar (kein eigener Speicher), sie werden nie automatisch verkauft.
- **MIMO-Waffen (Beschluss 14):** Hämmer wirken auch darauf. Vor dem Wandeln kommt eine Rückfrage mit dem Satz „Der MIMO-Bonus bleibt erhalten.“ Geändert werden nur die sechs neuen Boni, nie der MIMO-Bonus (passiver Effekt) und nie die normalen Werte. Turm-Unikate sind Rüstung oder Schmuck, die Hämmer betreffen sie nicht.

## 6. Verbessern bis +10 (bestehende Schmiede erweitern)
- **Heute:** Glüglü und Material, Erfolg immer (siehe 1).
- **Gilt nur für Waffen** (Beschluss 7). Rüstung und Schmuck verbessern wie heute: Erfolg immer, Glüglü und Material wie bisher, kein Schmiedestein.
- **Neu (Waffen):** Den Verbesserungs-Gegenstand auf die Waffe ziehen. Die Chance steht vorher sichtbar da.
  - Erfolg: Stufe +1, Kosten werden abgezogen.
  - Fehlschlag (Beschluss 13): kostet genauso viel wie ein Erfolg. Schmiedestein, Glüglü und Material sind weg. Stufe und Boni der Waffe bleiben, die Stufe sinkt nie.
- **Gegenstand (Beschluss 15):** der neue „Schmiedestein“ (Material). Die heutigen Glüglü- und Materialkosten bleiben als Preis je Versuch, die Schritte ab +4, +7 und +10 bleiben unverändert (Preise in W4 mit der Messung prüfen). Fundorte: Bosse, Eliten, Turm, eine Schmiede-Quest. Raten noch offen (Annahme ≈ 3 je Stunde).
- **Chancen (Beschluss 13, Tabelle B):** +1 bis +3 100 %, +4 95, +5 90, +6 80, +7 70, +8 60, +9 50, +10 40 %. **Kein Pechschutz:** Jeder Versuch hat nur die angezeigte Chance.
  - Folge laut Berater: +9 kostet im Schnitt etwa doppelt, +10 etwa 2,5-mal so viel wie heute.
  - **Bedarf an Schmiedesteinen (balance-analyst, Chancen B, kein Pechschutz):** bis +10 Mittel 14,0 / Median 14 / 90 % 18 / 99 % 23 (heute 10). Erwartete Versuche: +4 1,05 · +5 1,11 · +6 1,25 · +7 1,43 · +8 1,67 · +9 2,00 · +10 2,50.
  - **Kosten bis +10 (heute → erwartet, 90 %):** Glüglü Normal 5.732 → 11.540 (18.160), Episch 17.193 → 34.615 (54.472), Legendär 42.986 → 86.544 (136.186), MIMO 114.628 → 230.783 (363.161), Turm-Waffe 698.136 → 1.277.932 (1.895.608), Turmsiegel 3.490 → 6.389 (9.477). Material: Eisen 203 → 354 (509), Knochen 63 → 100 (145), Arkan 11 → 23 (37), Bossseele 1 → 2,5 (5).
  - **Spielzeit** bei 3 Steinen je Stunde: 4,7 h Mittel, 6,0 h (90 %), 7,7 h (99 %); heute 3,3 h.
  - **Hinweise:** Die Bossseele ist der Engpass (×5 bei 90 %). Ein Fehlschlag auf +10 kostet bei MIMO etwa 47.000 Glüglü, bei Turm-Waffen etwa 258.000 Glüglü und 1.290 Siegel. Preisprüfung in W4.
- **Nur Waffen** (Beschluss 7): In der Schmiede eine Regel mit Weiche nach Gegenstandsart: Waffe → Chance + Schmiedestein, sonst wie heute. Die Chance wird nur bei Waffen angezeigt.
- **Turm-Waffen:** Siegelpreis und Glüglü gelten wie bei jeder Waffe je Versuch, auch bei Fehlschlag (Beschluss 13). Preise werden in W4 mit der Messung geprüft, auch bei Turm-Waffen (Turmsiegel). Turm-Rüstung und -Schmuck gelingen immer (Beschluss 7).
- Vorhandene Stufen bleiben bei der Migration unverändert.
- **Gebaut (W4, 28.12.2026):** `crafting.upgrade` erweitert (kein zweites System): Waffen kosten je Versuch 1 Schmiedestein zusätzlich, Chancen aus `G.craftingData.upgrade.weapon.chances`; Rückgabe `{ success, undo }`. Rüstung und Schmuck wie bisher. Quests, Statistik und Titel zählen nur Erfolge (`notifyUpgraded`).
  - Schmiedestein-Fundorte (`G.craftingData.forgeStones`): Welt-Boss 10 %, Mini-Boss 5 %, Elite 0,3 % (höchstens 1 je Welle), je geschaffte Welle/Ebene 0,5 %, sichere Steine im Wald in Welle 2, 4 und 7, Turm ×1 / ×1,25 / ×1,5 je Stufe, Ebene 100 1 sicherer Stein. Quests: „Verbessere 3-mal erfolgreich ein Item“ +2 Steine, Woche „Meisterhände“ (10 Erfolge) +4 Steine.
  - **Hämmer und Steine erst bei Wellenende (Entscheidung vor W4):** Bosse, Mini-Bosse und Eliten werden nur vorgemerkt; gewürfelt, gutgeschrieben, gezeigt und gespeichert wird beim Abschluss der Welle bzw. Ebene. Weltwechsel, Tod, Neuladen, Import, Zurücksetzen oder Abbruch löschen die Vormerkung; Beschworene zählen nie. Ebene 100 gibt den sicheren Wandelhammer und Stein genau einmal. Damit ist die Boss-Wiederholung per Weltwechsel (W3: ≈ 42 Wandel/h) geschlossen.
  - Rechnung balance-analyst (`Ausgaben/0.8-w4/schmiedestein-rechnung.md`): Steine je Stunde gemütlich 1,8 · normal 2,9 · stark 6,3 · Turm I/II/III 3,7/4,0/4,2, erste Stunde ≈ 4,7. Bis +10 bei normalem Spiel 4,8 h im Mittel (90 %: 6,9 h). Turm-Waffen-Preise unverändert (Empfehlung: nichts senken; Fehlschlag +10 = 206.610 Glüglü + 1.033 Siegel ≈ 0,3 Läufe Stufe I). Bossseele kein Engpass mehr (Mittel 2,5 bei ≈ 20 Funden/h). Reserve, falls gemütlich zu langsam: Boss 12 %, Mini-Boss 6 %.
  - Speichern: Verbrauch und Ergebnis in einem Speichern vor der Animation; schlägt es fehl, nimmt `undo` alles zurück (Stein, Glüglü, Material, Siegel, Stufe) mit Meldung. Format bleibt 23.

## 7. Bedienung, Menü, Animation
- Maus und Finger ziehen den Hammer oder Schmiedestein auf die Waffe. Controller und Tastatur wählen erst den Gegenstand, dann die Waffe, und bestätigen mit einer eigenen Taste.
  Versehentliches Auslösen ist ausgeschlossen: Loslassen außerhalb der Waffe bricht ab, und erst die Bestätigung im Hinweis führt aus.
- Menü nach `waffenmenue-final-chatgpt.webp`: Waffe links, sechs Plätze rechts, Hämmer mit Anzahl unten, violette Rahmen, Goldrand für Legendär, „Grundschaden“ entfällt. Die zwei Knöpfe alt/neu fallen weg (Beschluss 4).
  Kleine Bildschirme: Hämmer unter die Boni, Texte nicht kleiner als im übrigen Menü.
- Animation: Erfolg = kurzer Hammerschlag mit Funken und hellem Klang. Fehlschlag = dumpfer Schlag, der Schmiedestein zerbröselt grau. Je unter 1 s, überspringbar, keine Wiederholung.
- **Muss (art-director):**
  - Die Plätze haben keinen Seltenheitsrahmen. Die Seltenheit steht nur am Waffenrahmen und als Text, damit Violett nicht nach „Episch“ aussieht.
  - Der Goldene Hammer hat einen klar goldenen Kopf (nicht cremeweiß, ersetzt `#f0d9a0`, Antwort vor W3) mit Schloss, ohne Goldrand und ohne Legendär-Leuchten. Der Name steht immer dabei.
  - Der Warnhinweis nutzt den Stil `.danger` (nie Rot) und nennt die Zahl als Text. Beim Feinhammer wird der gewählte Platz mit Rahmen und Pfeil markiert.
  - Erfolgsfunken sind weiß, höchstens etwa 8 aus dem Pool, ohne Lichtsäule und ohne kreisende Splitter, damit sie nicht wie MIMO aussehen.
  - Ein Fehlschlag zeigt immer den Text „Fehlgeschlagen“ und ein Symbol, nie nur Farbe oder Ton.
  - „NEU“ steht als Text.
  - Für Controller und Tastatur gibt es den weißen 3-px-Fokus, die Bestätigungstaste steht im Hinweis.
- Sollte: Bei „Bewegung reduzieren“ nur ein kurzes Aufblitzen ohne Wackeln. Kein Blitzen über der ganzen Fläche. Touch-Ziele mindestens 44 px.
- Die Hämmer sind per Code gezeichnet (Vorlage `haemmer-chatgpt.webp`, nie ins Spiel oder Repository). Kurzer Schmiedehammer, nicht mit dem Ring „Donnerhammer“ verwechselbar.

## 8. Speichern und Migration (speicher-waechter prüft)
- Neues Feld je Waffe: `bonuses: [{ type, value }]` × 6 (WK ist einer davon). Es gibt keinen Pechzähler (Beschluss 13).
- Hämmer und Schmiedesteine als Materialien im vorhandenen Materialspeicher.
- `CURRENT_VERSION` 22 → 23 mit neuem Migrationsschritt, alte Schritte bleiben.
  Alte Waffen bekommen ihre sechs Boni einmalig und deterministisch aus der Gegenstands-ID, damit Laden und Neustart immer dasselbe Ergebnis liefern.
  - Episch: normale Verteilung.
  - Legendär: WK mindestens 15, nur einmalig für vorhandene Waffen (Antwort 20).
  - MIMO-Waffen: feste, passende Startboni (Antwort 18; der MIMO-Bonus bleibt unberührt).
  - Alle alten Werte (Schaden, Krit, Hauptwert, Extras, Stufe) bleiben, niemand verliert etwas.
- Folge: Ein Spielstand aus 0.8 lässt sich mit 0.7 nicht mehr öffnen (Desktop-Updater: kein Zurück auf eine ältere Nummer). Hotfixes 0.7.Z dürfen das Format nicht ändern.
- **Muss (speicher-waechter):**
  1. `bonuses` in `inventory.js` `_serializeItem` (371–380) und `deserialize` (420–440) ergänzen. Beim Laden Art, Wert, Länge und Obergrenze gegen die Datentabelle prüfen.
     Die Boni nie als `stats` führen, sonst kappt sie `def.max` (417). Fehlt `bonuses` oder ist es kaputt, greift dieselbe deterministische Vergabe wie in der Migration.
     **MIMO-Waffen (Beschluss 14):** Die Daten liefern nur die *Startboni* (Migration, neuer Fund, fehlendes oder kaputtes `bonuses`). Sobald eine MIMO-Waffe im Stand gültige `bonuses` hat, kommen sie beim Laden **aus dem Stand** und werden nur gegen die Datentabelle geprüft (Art, Wert, Obergrenze) – genau wie bei jeder anderen Waffe. Sonst wären mit Hämmern gewandelte Boni nach dem Neuladen weg.
     Der MIMO-Bonus (passiver Effekt) wird nie vom Stand überschrieben. Turm-Unikate sind Rüstung oder Schmuck und tragen keine Waffenboni.
     Test: MIMO-Waffe mit gewandeltem Bonus speichern → neu laden → Bonus gleich, MIMO-Bonus unverändert.
  2. Der Würfel nutzt einen eigenen Hash aus `id + baseId`, nie `Math.random`, unabhängig von der Reihenfolge der Gegenstände. Ein Test lädt denselben Stand zweimal und vergleicht.
  3. **Hämmer und Schmiedesteine dürfen bei Prestige nicht verloren gehen.** Heute löscht `crafting.js` 180–194 alle Materialien der Stufe Normal und Episch. Die Hämmer brauchen deshalb die Stufe Legendär/MIMO oder eine Ausnahme in `_lostOnPrestige`.
  4. Neue Material-IDs müssen vor dem ersten Speichern in `G.craftingData.materials` stehen, denn unbekannte IDs verwirft `crafting.js:212` still.
  5. Sofort speichern über `saveManager`, nicht erst beim nächsten Autosave. Das gilt für Hämmer und für Schmiedesteine.
  6. ~~Pechzähler (Ganzzahl 0..3)~~ **Entfällt (Beschluss 13, kein Pechschutz).** Bleibt als Muss: `upgrade` sinkt nie (auch nicht bei Fehlschlag), `locked` bleibt.
- Sollte:
  - Beim ersten Start von 0.8 vor der Migration eine Sicherung des 22er-Stands unter einem **neuen** Schlüssel anlegen. **Gebaut (W2):** `magierballerung.save[.2|.3].pre08` je Platz (Format 20–22), wie die Sicherung von vor 0.6, mit Export in der Platzverwaltung. `.save` und `.backup` bleiben unverändert.
  - Prüfen, dass 0.7 einen Export aus 0.8 sauber ablehnt. **Geprüft (W2) mit dem echten Code von v0.7.1:** Platz wird nicht gestartet, Speichersystem meldet „neuere Version“, nichts geschrieben, Import abgelehnt.
  - Material-Obergrenze beim Laden (z. B. 9999). `release` prüft: sechs gültige Boni je Waffe, Legendär WK ≥ 15 (siehe oben), Stufe unverändert.
- Verbrauch, Wurf und Boni werden **zusammen** gespeichert, bevor die Animation läuft. Das gilt auch für den Verbesserungsversuch (Verbrauch und Ergebnis zusammen, damit niemand durch Neuladen einen Fehlschlag zurücknimmt). Wer das Spiel schließt, bekommt keinen Wurf zurück. Wer die Spielstanddatei kopiert, kann zurück, das ist für ein Einzelspielerspiel vertretbar.

## 9. Etappen (je ein spielbares Ergebnis)
1. **W1 Monstergruppen (gebaut 26.12.2026, in Arbeit, nicht veröffentlicht):** Gruppe je Gegner (Daten), sechs Symbole, Tooltip bzw. Steckbrief und „häufige Gruppen“ auf der Weltkarte, Neuzählung je Welt und Turmbereich. Noch ohne Boni, keine Formatänderung. Test: Jeder Gegner hat genau eine Gruppe, Beschworene erben sie, Objekte haben keine.
2. **W2 Waffenboni + Waffenkraft + Migration (gebaut 26.12.2026, nicht veröffentlicht):** sechs Plätze, Würfel, Schaden an der richtigen Stelle, Migration 23, Anzeige im Inventar. Bot-Messung WK 20/45/70.
3. **W3 Hämmer (gebaut 28.12.2026, nicht veröffentlicht):** Fundorte, Ziehen, Hinweis, sofortiges Speichern, Menü nach Vorlage, Controller. Format bleibt 23 (fehlende Hämmer = 0). Dazu die kleinen Punkte aus W2 (Gift-Talent, Symbole, Aufräumen, Fundbanner).
4. **W4 Verbessern mit Chance (gebaut 28.12.2026, nicht veröffentlicht):** Schmiedestein, Chancen B (ohne Pechschutz), Animation und Klang. Preise (Glüglü, Material, bei Turm-Waffen Turmsiegel) mit der Messung prüfen, auch bei Turm-Waffen.
5. **W5 Turm-Bosse und Abschluss (gebaut 28.12.2026, nicht veröffentlicht):** die zehn Bereichs-Bosse im Turm mit demselben Phasenschutz wie die Welt-Bosse (`towerHits.tower`: je Phase Hauptangriff + Ersatz, `force 0`, `hold 5`, `gPause 0,5`), Lebensfaktor nur Stufe I (1,1–1,45 je Boss), kürzere Pausen ab Phase 2, je Boss eine faire Zweier-Kombi in der letzten Phase (nie mit Todesangriff), Warnzeiten unverändert (Isvaldra-Nova länger). Messung A1/A4 in `Ausgaben/0.8-w5/` (`a1-messung.md`, `bot/a5-auswertung.md`). Dazu: Rucksack-Fehler (`pickups.js`), kleine Fundmeldung (`waveHud.showFind`), „Verbessern“ und Turm-Übersicht schmal, „Es fehlt:“ über `G.t`, Patchnotes aus Sicht von 0.7.1.
   Eigenes Angriffsverhalten je Waffentyp (Originaltext 1, 18 Waffen) ist nicht Teil dieses Plans. Vorschlag: eigene Etappe oder ein späterer Patch.

## 10. Fragen an den Nutzer – alle entschieden am 26.12.2026
1. ~~**Gruppen:** Variante A oder B?~~ **Entschieden 26.12.2026:** sechs Gruppen (Untote, Schatten und Dämonen, Bestien, Humanoide, Elementar, Kosmische Wesen), Kosmische Wesen bleiben als Turm-Gruppe und werden im Spiel klar so gezeigt; sechs Magier und Hexen zu den Humanoiden (Beschluss 8).
2. ~~**Rüstungsdurchdringung** weglassen?~~ **Entschieden 26.12.2026:** fällt weg (Beschluss 9).
3. ~~**WK-Maximum je Seltenheit** oder für alle 70?~~ **Entschieden 26.12.2026:** höchstens 70 % bei allen Waffen, gleich für jede Seltenheit (Beschluss 10).
4. ~~**Gruppen- und Bossbonus addieren** oder multiplizieren?~~ **Entschieden 26.12.2026:** addieren (Beschluss 11).
5. ~~**Bosse gegen 2,38×:** erst messen oder gleich eingreifen?~~ **Entschieden 26.12.2026:** erst messen, nichts vorher ändern; werden die Bosse zu leicht, wird der Nutzer gefragt (Beschluss 12).
6. ~~**MIMO- und Turm-Unikate:** Hämmer erlaubt oder ausgenommen?~~ **Entschieden 26.12.2026:** Hämmer wirken auch auf MIMO-Waffen, mit Rückfrage und dem Satz „Der MIMO-Bonus bleibt erhalten.“; nur die sechs neuen Boni ändern sich. Turm-Unikate sind Rüstung oder Schmuck und nicht betroffen (Beschluss 14).
7. ~~**Verbessern mit Chance** nur für Waffen oder für alle Ausrüstung?~~ **Entschieden 26.12.2026: nur Waffen.** Rüstung und Schmuck gelingen immer, Kosten wie heute, ohne Schmiedestein (Beschluss 7).
8. ~~**Chancen beim Verbessern:** Tabelle A oder B, mit Pechschutz?~~ **Entschieden 26.12.2026:** Tabelle B, **kein Pechschutz**; ein Fehlschlag kostet alles wie ein Erfolg, Stufe und Boni bleiben; Preise in W4 mit der Messung prüfen (Beschluss 13).
9. ~~**Verbesserungs-Gegenstand:** Schmiedestein oder vorhandene Materialien?~~ **Entschieden 26.12.2026:** neuer Gegenstand „Schmiedestein“ (Beschluss 15).
10. ~~**Mitleidsregel für Hämmer**?~~ **Entschieden 26.12.2026:** keine, reines Glück (Beschluss 16).
