# Plan 0.7 – Neuer Look (Visual-Overhaul, nur Desktop-Version)

Stand: 23.12.2026, Etappe 0 angenommen, Plan korrigiert (Welt-Bosse nach den beschlossenen Steckbriefen, Entscheidungen 1–7 und 12).
**Gebaut: E0 fertig, F1 Magier eingebaut** (Entwurf 2 abgenommen; offene Fragen siehe F1). Arbeitsbranch `patch/0.7` (abgezweigt von `patch/0.6`), daneben
Desktop-Hotfixes `patch/0.6.Z` (Ablauf `CLAUDE.md` und `docs/technik.md` Abschnitt 10 „Desktop-Hotfix“). Veröffentlicht wird nur auf
„Patch hochladen“ + „Ja“.

Beiträge: art-director (Etappen, Abnahme-Kriterien, offene Punkte, Branchenblick), boss-designer (Hauptwelt-Bosse),
speicher-waechter (Formatregel). Verbindlich ist `docs/art-direction.md` (unten „AD n“ = Abschnitt n). Vorlagen:
`docs/figuren-optik-0.7.md`, `docs/welten-optik-0.7.md`, `docs/menue-optik-0.7.md`, **Welt-Bosse: `docs/welt-bosse-ideen.md`
(beschlossene Steckbriefe, gehen bei Widerspruch vor)**.

## Was in 0.7 gehört
1. **Figuren:** die 6 Klassen mit eigener Silhouette (Magier zuerst), Titelfiguren, Begleiter.
2. **Gegner und Effekte:** normale Gegner, Mini-Bosse, Entfesselte, Kampfeffekte der Klassen, Item-Drops und Lichtsäulen.
3. **Welten samt Bossen:** die 7 Hauptwelten nach den Steckbriefen, jede zusammen mit ihrem Boss (Boss-Regeln `docs/turm.md` 6e, Bausteine aus T4).
4. **Menüs:** gemeinsamer Rahmen, Knöpfe, Menüleiste, danach alle Menüs, Titelbildschirm und Kampfanzeige.
5. **Musik:** Musiksystem (heute gibt es keines), Melodie, Boss-Musik je Phase, Dröhnen der Turm-Kulisse.
6. **Kleinkram aus der Roadmap**, jeweils in der passenden Etappe: MIMO-Ring ohne Orange, Material-Symbole, Markierung der
   Schattendiener, eingefrorene Gegner im Eisreich, Eisring gegen Verbündeten-Ring, Weltkarten-Hinweis „MIMO je Welle steiler“.

**Nicht in 0.7:** Steam (Integration, Shopseite, Titel, Code-Signatur, KI-Angabe – frühestens 2027, der Nutzer sagt Bescheid).
Prestige-Ausbau P3, V2 und P6: „später, noch offen“ (Roadmap).

## Regeln für jede Etappe
- **Klein und einzeln spielbar:** Nach jeder Etappe ist das Spiel vollständig spielbar. Was noch nicht dran ist, bleibt im alten Look.
- **Erst Entwurf, dann Bau:** Bei Figuren, Welten und Menüs zuerst ein Entwurf als Bild und das OK des Nutzers.
- **Bilder zum Abnehmen** (nach `Ausgaben/0.7-…/`, nie hochladen): Vorher/Nachher, 1:1-Ausschnitte im Spielbild, Kontaktbogen 16:9
  ≥ 960×540. Ich öffne jedes Bild selbst, bevor ich berichte. Figuren: 8 Blickrichtungen, Laufen/Angriff, heller und dunkler Boden,
  80 Gegner, Silhouettentest (alle 6 einfarbig nebeneinander).
- **Nur per Code gezeichnet:** KI-Bilder sind nur Vorlage und kommen nie ins Spiel oder Repository (sie liegen nur in `Ausgaben/`).
- **Trefferflächen und Balance bleiben gleich:** Radien, Werte, IDs, Leben, Schaden und Belohnungen unverändert. Tests
  `balance`, `classes`, `enemies` und `game` grün. **Ausnahme Welt-Bosse:** Größen, Phasen und Vorwarnungen (≥ 1,0 s) kommen aus den
  Steckbriefen (`docs/welt-bosse-ideen.md`); dort bleiben nur Belohnungen und IDs fest, die Schwierigkeit wird vorher und nachher gemessen
  und jede Abweichung gezeigt (siehe Welten).
- **Leistung vorher und nachher messen:** vor dem ersten Strich und nach der Etappe, gleiche Szene, gleicher Rechnerzustand
  (CPU vorher notieren). Szene: Hauptspiel mit 80 Gegnern und 36 Warnungen (Grenze 12 ms, `tests/worlds`) und je nach Etappe die
  betroffene Welt oder das Menü. Gezeichnetes kommt weiter aus dem Cache (Zähler für „neu gebacken“ = 0 im Kampf).
- **Speicher:** Optik braucht kein neues Format. Wenn doch (z. B. UI-Größe), dann Migration, und vorher wird ein echter 0.6-Spielstand
  als `tests/fixtures/save-v0.6.js` abgelegt (Formatregel R3, `docs/technik.md` Abschnitt 10).
- **Prüfer je Etappe:** art-director (Abnahme nach AD), code-pruefer, tester (betroffene Seiten), redakteur (Patchnotes),
  boss-designer bei Bossen, speicher-waechter nur bei Speicherbezug.
- **Patchnotes** unter `## 0.7 (in Arbeit) – Neuer Look`. Fixes aus Hotfixes 0.6.Z kommen dort unter „Fehlerbehebungen“ dazu.

## Etappen
Reihenfolge: Figuren vor Gegnern, weil die Verwechslungstests (Goblinschütze ↔ Waldläufer, Minotaurus ↔ Bestienzähmer) die fertigen
Figuren brauchen. Menüs kommen nach den Figuren, weil Inventar, Klassenwahl und Titel sie zeigen. Musik ist unabhängig und kann
vorgezogen werden, wenn der Nutzer will.

### E0 – Grundlage (kein sichtbarer Inhalt)
- Skill `mimo-design` (`.claude/skills/mimo-design/SKILL.md`, nur lokal, verweist auf AD und die Vorlagen, Prüfschritte).
- Messvorlage Leistung (eine Szene, ein Befehl, Ergebnis als Textdatei) und Bildvorlage (Kontaktbogen, 1:1, Silhouettenblatt).
- Entscheidungen 1–7 und 12 (Nutzer 23.12.2026, unten) in `docs/art-direction.md` eingearbeitet.
- **Erledigt 23.12.2026:** Skill angelegt; Werkzeuge in `Ausgaben/0.7-werkzeug/` (`leistung.ps1` = 80 Gegner + 36 Warnkreise, schreibt
  `leistung.txt` mit CPU; `magier-entwurf.js` = Kontaktbögen der Entwurfsseite; `LIESMICH.md`); `shot.ps1` kann Entwurfsseiten öffnen.
  Erster Messwert (vorher F1, Intel Core Ultra 5 225F, MIMO-Welt, Edge ohne Fenster): render Median 1,6 ms, 95 % 2,4 ms.
- **F1-Entwurf (nur Bild, nicht im Spiel):** `entwurf/0.7-magier/` (`magier.js` Zeichnung, `blatt.js` Kontaktbögen), Bilder in
  `Ausgaben/0.7-figuren/magier-entwurf/` (8 Richtungen, ×3 dunkel/hell, alt↔neu mit Silhouette und Bewegung, Titelfigur alt↔neu).
  Runde 1 vom Nutzer gesehen („auf dem richtigen Weg“), **Runde 2** (`magier2.js`: weicher Kegel, Fächer-Umhang, schmalere Krempe, MIMO mit
  Runen; Titelfigur mit Kragen, Stoffebenen, Fassung, Licht/Schatten) + Blatt `magier-runden.png` (Vorlage · Entwurf 1 · Entwurf 2) und
  `magier-szene-80.png`. **Runde 2 abgenommen** (Nutzer 23.12.2026).
- **Leistungsprüfung `worlds` (23.12.2026):** schwankt auf diesem Rechner um die Grenze, mit v0.6 genauso (gleiche Spieldateien; tester: je 1× bestanden, 1× durchgefallen; 3 weitere Läufe je: 0.7 14,35/13,55/12,57 ms,
  v0.6 ≈ 13,7/13,9/13,0 ms; Grenze < 12 ms, Median mit Effekten). Ursache Rechner/Messumgebung, nicht 0.7. Vor dem F1-Einbau: Entscheidung,
  wie gemessen wird (vorher/nachher auf demselben Rechner statt fester Grenze, oder Grenze beibehalten und Ursache am Rechner suchen).
  **Entschieden (Nutzer 23.12.2026):** vorher und nachher im Wechsel auf demselben Rechner (`leistung.ps1` und `worlds`, je ≥ 3 Läufe),
  bewertet wird der Unterschied; die Grenze 12 ms im Test bleibt. Wird es messbar langsamer: anhalten und melden.
- **F1 eingebaut (23.12.2026):** `js/entities/mageLook.js` (Draufsicht + Titelfigur, vorgebacken), Farben in `G.artStyle.mage`,
  angebunden über `equipmentLook.draw` (Spiel, Inventar, Titel) und `classVisuals.draw` (Klassenwahl); alte Magier-Zeichnung entfernt.
  Je Teil eigene Seltenheit/Herkunftswelt (Hut = Helm-Platz, Umhang + Gewand = Rüstung, Stab = Waffe, Stiefel = Schuhe), Legendär mit
  durchgehendem hellem Goldsaum, MIMO-Leuchtrand um die ganze Figur ab 2 MIMO-Teilen, ein schwebender Kristall je MIMO-Teil (höchstens 4).
  Titelfigur: Striche neben den Händen entfernt, Umhang runder mit 7 Zacken und mehr Falten. Trefferfläche, Werte, Speicherformat unverändert.
  Bilder `Ausgaben/0.7-figuren/magier-f1/` (Werkzeuge `f1-blaetter.js`, `szene-f1.ps1`). Leistung im Wechsel (je 3 Läufe):
  echtes Spiel render Median vorher 1,20/1,30/1,20 ms, nachher 1,20/1,30/1,40 ms (95 %: 1,50/1,70/1,90 gegen 1,50/1,80/1,90);
  `worlds` Zeichnen vorher 10,68/10,85/10,88 ms, nachher 11,07/10,95/10,82 ms (alle 42/42) → Unterschied +0,07 bzw. +0,14 ms,
  innerhalb der Streuung, nicht messbar langsamer. **Offen (Nutzer):** gemeinsame Effekte beim Magier – MIMO-Flügel, gestrichelter
  MIMO-Bodenring, Goldring des Legendär-Helms (art-director: abschwächen / abschwächen / entfernen); MIMO-Hutband und Stabfassung
  gold (abgenommen) oder türkis/weiß (art-director).
- **F1 Runde 2 (23.12.2026, Entscheidungen Nutzer):** nur beim Magier – MIMO-Flügel ×0,72 und blasser, MIMO-Bodenring dünn/blass/durchgehend
  und nie zusammen mit der Set-Aura (Set-Aura dünn ohne Füllung), Goldring am Helm und MIMO-Rüstungsring weg (Leuchtrand zeigt MIMO),
  MIMO-Funken (Welt + Seltenheit) türkis, 0,4/s je Quelle, am Rand statt auf der Figur, Amulett-/Ringleuchten klein. MIMO-Hutband türkis,
  Stirnreif/Stabfassung/Ketten/Ringe Türkis-Weiß `mimoMetal` – Gold nur Legendär (Draufsicht + Titel). MIMO-Kugel hell in beiden Ansichten.
  Angriff: Stab im selben Bild gerade nach vorn (Schaden unverändert sofort), weißes Aufleuchten, Rückschwung = Ausholen (≤ 2,3 r).
  Heller Schulterpunkt = wanderndes Eis-Glitzern (Absicht). Leistung im Wechsel: Median vorher 1,60/1,50/1,50, nachher 1,60/1,60/1,50 ms
  (95 %: 2,1/2,1/2,0 gegen 2,0/2,1/2,0); `worlds` (zeichnet die Figur nicht) im Wechsel bei 22 % CPU: vorher 13,08/12,95/13,45 ms,
  nachher 13,27/bestanden/12,55 ms – beide Stände reißen die 12 ms gleich → Rechner, nicht F1. Bilder `Ausgaben/0.7-figuren/magier-f1b/` (neu `f1-angriff.png`, Werkzeug `ausschnitt.ps1`).
  **Abgenommen (Nutzer 23.12.2026).**
- **F2 eingebaut (23.12.2026) – ✔ abgenommen (Nutzer 23.12.2026), danach Nachbesserung F2b:** Magier-Kleinigkeiten zuerst – Aufleuchten beim Angriff kleiner/blasser und bei hohem
  Angriffstempo schwächer (`player.attackInterval` → `opts.interval`, Stärke 0,25 … 1), violetter Rüstungsring (Episch) und Goldpunkte
  (Legendär) beim Magier entfernt (das waren die „Flecken auf den Armen“; Amulett/Ringe waren schon klein), MIMO-Kugel mit dunkler Kontur,
  heller Rand an Kapuze/Hut/Helm, Eisglitzern weich. Effekte: Element-Optik je Klasse (`classElementLooks`, `drawKit.elementLook`) – Spiel-
  Element bleibt `fire`; Feuerball/Explosion/Brennen/Meteor/Feuerregen/Feuer-Talente gold-weiß mit Türkis-Funken und dunklem Rand,
  Druckwelle in Zauberfarbe, Feuerflächen blass mit Flammenzungen, eigene Einschlag-Vorschau als dünner Ring (anders als Gegnerwarnungen),
  Eisnova als Splitterkranz, Kettenblitz/Strahl/Zaubergeschoss mit dunkler Kontur. **Zeichenreihenfolge (alle Klassen):** eigene Zauber,
  Geschosse, Explosionen unter den Gegnerwarnungen (`combat.renderShots`/`renderNumbers`). Beute: Normal ohne Säule, vorgebackene
  Verlaufssäulen, Legendär Strahlenkranz, MIMO türkis-weiß (Beschluss unten, Punkt 3) mit Doppelring und vier Kristallsplittern, Farben in
  `G.itemData.dropLook` und Rahmen `mimoDrop`. Begleiter-Drache bleibt orange (F8). Werte, Dropchancen, Speicherformat unverändert.
  Bilder `Ausgaben/0.7-effekte/f2/` (Werkzeug `szene-f2.ps1`): `nachher-/vorher-zauber-blatt.png`, `nachher-/vorher-kampf-80.png`,
  `drops-blatt-1zu1.png`. Leistung im Wechsel: `leistung.ps1` Median vorher 1,60/1,60/1,60, nachher 1,60/1,60/1,60 ms (95 %: 2,2/2,1/2,1
  gegen 2,1/2,0/2,2); `worlds` vorher 13,23/13,58/12,88 ms, nachher 13,32/13,63/bestanden → kein Unterschied. **Ursache worlds:** schon
  „ohne Effekte“ 11,5–12,6 ms – die Grundzeichnung der Messszene liegt auf diesem Rechner nahe der Grenze; vor dem 0.7-Release klären
  (Messung mit Profil der Grundzeichnung, offen). Regler „Deckkraft eigener Effekte“ **nicht gebaut** (Beschluss 13, endgültig).
- **F2b Nachbesserung (23.12.2026, wartet auf OK):** Schadenszahlen im Gedränge – Treffer auf denselben Gegner werden 0,35 s lang zu einer
  Zahl zusammengefasst (`damageNumbers.spawnHit`, Krit getrennt mit „!“), höchstens 14 gleichzeitige Schadenszahlen (+6 für Krits,
  Hinweise wie Glüglü/Stufe nie begrenzt), nahe der Figur (150 px) auf 22 % ausgeblendet, damit Warnungen in der Mitte sichtbar bleiben;
  Werte in `G.config.combat.damageNumber*`. MIMO-Beute: vorgebackenes türkises Leuchten mit hellem Kern unter dem Gegenstand, kräftigere
  Säule, heller Name mit türkisem Schein. Säulen Episch/Legendär mit dunklen Seitennähten (auf Eis kräftiger). Namen dicht liegender
  Beute weichen nach oben aus (`pickups._nameY`). Einschläge: `drawKit.impact` – Magier-Feuer mit einem dünnen Ring und Flammenzungen
  (auch Feuerflächen-Ticks und Feuer-Talente), Zaubergeschoss als Funkenstern statt Doppelring. Schaden, Reichweiten, Dauer, Dropchancen,
  Speicherformat unverändert. Bilder `Ausgaben/0.7-effekte/f2b/`: `vorher-/nachher-kampf-80.png`, `drops-blatt-1zu1.png`,
  `mimo-schattenreich-2x.png`, `vorher-/nachher-zauber-blatt.png`. Leistung im Wechsel: Median vorher 1,30/1,20/1,20, nachher
  1,20/1,20/1,30 ms (95 %: 1,6/1,5/1,6 gegen 1,6/1,5/1,6); Tests 513/514 (nur `worlds` 12,43 ms, ohne Effekte 11,40 – bekannt).
  Danach: **Hotfix 0.6.1 zuerst**, F3 erst, wenn 0.6.1 gebaut ist und auf
  den Test des Nutzers wartet.

### Figuren (F1–F8)
| Etappe | Umfang | Abnahme (Bilder) | Risiko |
|---|---|---|---|
| **F1 Magier** | Spielfigur + Titelfigur, ohne / mit legendärer / mit MIMO-Ausrüstung, Mischungen (MIMO-Hut + normaler Umhang). Probe für „Klassenform bleibt, Ausrüstung ändert das Material“ | Matrix 3 Stufen × 8 Richtungen 1:1, Laufen/Angriff, heller/dunkler Boden | hoch (Krempe verdeckt viel, MIMO-Leuchten ohne geschlossenen Ring) |
| **F2 Magier-Effekte, Drops** | Feuer gold-weiß mit Türkis-Funken (AD 18), Schattenkugel, Eisnova als Splitterkranz; Drops und Lichtsäulen (Normal ohne Säule); **MIMO-Beute türkis-weiß** (nur Boden, Rest in M2) | Kontaktbogen volles Feld | mittel – ✔ abgenommen, Nachbesserung F2b wartet auf OK |
| **F3 Krieger** | Figur, Titelfigur, drei klar verschiedene Schläge, Schildwall als Ring, Banner/Horn | wie F1 | mittel (Rot nur am Helmbusch) – Figur, Fähigkeiten, Titelfigur im Spiel – ✔ abgenommen (24.12.2026) |
| **F4 Waldläufer** | Figur, Titelfigur, Effekte | wie F1 + Vergleich Goblinschütze | mittel (Bogen in Spielgröße, Grüntöne) – Figur, Titelfigur, Effekte im Spiel – ✔ abgenommen (24.12.2026) |
| **F5 Nekromant** | Figur, Titelfigur, Effekte, **Markierung Schattendiener** | wie F1 auf dunklem Boden | hoch (dunkel auf dunkel, Violett dreifach belegt) – Figur, Titelfigur, Effekte, Dienerring im Spiel – ✔ abgenommen (24.12.2026) |
| **F6 Bestienzähmer** | Figur, Titelfigur, Effekte, Bestienform; **großer heller Fellkragen, Klauen statt Axt** (Beschluss 23.12.2026) | wie F1 + **Vergleich mit dem Minotaurus – erst danach entscheidet der Nutzer**, ob der Minotaurus geändert wird | hoch (Haut/Fell nahe Orange) – Figur, Titelfigur, Effekte, Bestienform im Spiel – ✔ abgenommen (24.12.2026); Minotaurus nach Vergleich neu (G1-Nachtrag) |
| **F7 Geistfüchsin** | nur angleichen (Kopf, Kragen, Konturen; Schweife unverändert, AD 12.1), **Eisring ↔ Verbündeten-Ring** | wie F1 | niedrig – angeglichen, Titelfigur von vorn, Eisring mit Zacken im Spiel – ✔ abgenommen (24.12.2026) |
| **F8 Begleiter** | 5 Begleiter in Draufsicht, eine Zeichnung für Spiel und Menü | Gruppenbild 1:1 | niedrig bis mittel – im Spiel – ✔ abgenommen (24.12.2026) |

Abnahme-Kriterien F1–F8: AD 3, 8, 11.2, 11.3, 12 (Radius 16 px, Waffe/Schweif ≤ 2,3 × Radius, Kontur 2–2,4 px, Zeichenreihenfolge), 13
(eigene Effekte ≤ 55 %), F2 zusätzlich AD 11.4, 16, 18, 19.

### Gegner (G1–G2)
- **G1 normale Gegner** (Wald, Vulkan, Eisreich, Schattenreich im Spiel, 24.12.2026 nachts; Minotaurus nachgezogen – ✔ abgenommen samt Minotaurus 24.12.2026) nach den Vorlagen 1–5 (`figuren-optik-0.7.md` „Vorlagen normale Gegner“), vorgebacken, Verwechslungstest mit den
  Spielfiguren (klein, nebeneinander, ohne Farbe). Bilder: Gruppenbögen, Silhouettenblatt. Risiko hoch (die meisten Zeichnungen) →
  bei Bedarf in G1a/G1b je Welt teilen.
- **G2 Mini-Bosse und Entfesselte** (ein Zusatz je Eigenschaft, Ring und Symbol bleiben) und **eingefrorene Gegner im Eisreich**
  (alle drei Teile im Spiel, 24.12.2026 abends, je ein Commit auf patch/0.7 – ✔ abgenommen 24.12.2026, Nachbesserung Windstreifen „schnell“ länger/kräftiger: Mini-Bosse nach Vorlage 6, Entfesselte nach Vorlagen 7–9,
  eingefroren = eckiger Eisblock mit dunkler Unterkontur und Facetten statt hellem Kreis; Bilder `Ausgaben/0.7-gegner-neu/mini-bosse|entfesselte|eingefroren/`).
- Abnahme: AD 4, 11.1, 12 („Lesbarkeit bei 80 Gegnern“), 13, 14.

### Welten samt Bossen (WO = Welt-Optik, WB = Welt-Boss)
Grundlage: Steckbriefe der Welten (`docs/welten-optik-0.7.md`) und der Bosse (`docs/welt-bosse-ideen.md`, beschlossen 19.12.2026 –
**bei Widerspruch gilt der Steckbrief**). Die W-Nummern der Steckbriefe (W1 Waldgeist … W7 MIMO-Wächter) sind nicht die Etappen-Nummern
hier → **immer den Bossnamen dazuschreiben.** Je Welt eine eigene Etappe, jede einzeln spielbar.

**Reihenfolge (Beschluss Nutzer 23.12.2026):**
1. **WO1 Vulkanische Hölle – nur Optik** (Stilprobe; Boss Dämonendrache bleibt vorerst wie heute) – gebaut 24.12.2026 (`js/world/worldLooks.js`,
   Bilder `Ausgaben/0.7-welten/vulkan/`); **Weltenstil freigegeben 24.12.2026** mit Nachbesserung (Basalt wärmer, mehr glimmende Risse)
2. **WO2 MIMO-Dimension – nur Optik** (Stilprobe; Boss MIMO-Wächter bleibt vorerst wie heute) – gebaut 24.12.2026 (`js/world/worldLooks.js`,
   Bilder `Ausgaben/0.7-welten/mimo/`); **Weltenstil freigegeben 24.12.2026** mit Nachbesserung (Glasplatten und Runenkreise deutlicher);
   dazu Kontur für HUD-Text über Lava und Münzen, kräftigere Warnkreise und 20 Sternenstaub-Teilchen auf „Niedrig“ (Beutegröße bleibt)
3. **Freigabe des Nutzers** für den Weltenstil (erteilt 24.12.2026), dann die Bosse in dieser Reihenfolge, jeweils mit der Optik ihrer Welt, falls die noch fehlt:

| Etappe | Boss (Steckbrief) | Welt-Optik in derselben Etappe | Kern laut Steckbrief | Aufwand |
|---|---|---|---|---|
| **WB0** | – | – | **gebaut 24.12.2026** (`js/systems/bossArena.js`, `bossKit` `phasesFor`/`bk.phases`, `WaveHud.bossLabel`; Test `obstacles`). Bausteine für alle: Boss-Arena der Hauptwelt (Hindernisse/Gelände nur im Bosskampf; heute hat die Hauptwelt kein Gelände, `main.js` ~98), `bossKit` in der Hauptwelt, Beiname vorn im Lebensbalken (alter Name bleibt in den Daten), Regel „ab der 2. Begegnung kommt eine Fähigkeit der nächsten Phase früher“ | mittel |
| **WB1** | **Aeryx** (W6) | Sturmgipfel (nur Feinschliff) | behutsam: Bestand bleibt; Phasenauftritt bei 60 %/25 %, Wolkensturz, Säulenbruch, Kombo-Ketten, **Phase 4 „Windstille“** bei 10 % (Fenster ×1,3, 4 s, danach alles verkürzt); Wolkensturz-Schaden ≤ DIVE · **gebaut 25.12.2026** (Beschlüsse Nutzer 24.12.: Windstille = stormHeart + 4 s ×1,3, danach Pause ×0,7/Tempo ×1,2, P3 ×0,85/×1,1; 6 Säulen r 34 Ring 320, Säulenbruch ab P2 r 90 1,5 s ×1,0 höchstens 3; Wolkensturz ab P1 alle ≥ 14 s, 0,5 + 1,1 s, r 110, ×1,2, in der Luft 50 % Schaden; alle alten Vorwarnungen 1,0 s) | klein |
| **WB2** | **Waldgeist „der Hainhüter“** (W1) – gebaut 25.12.2026 (Nachtschicht, Werte boss-designer) | Verzauberter Wald | Lehr-Boss, **2 Phasen** (100/50; 3. Phase nur, wenn ein Spieltest zeigt, dass er zu leicht ist), r ≈ 44, Signatur „Saat“ (Knospen → Dornenring), 8 Fähigkeiten, Findlinge, Dornenhecken, Muster „Frühlingssturm“ | klein–mittel |
| **WB3** | **Frostriese Ymrak „der Eisbrecher“** (W3) – gebaut 25.12.2026 (Nachtschicht, Werte boss-designer) | Eisreich (+ eingefrorene Gegner abheben) | 3 Phasen, r ≈ 58, Schiefergrau, Signatur „Feststecken“ (Lauf gegen Eisblock → 3 s Fenster +50 %), Muster „Gletscherbruch“ | mittel |
| **WB4** | **Dämonendrache „der Schlackenfürst“** (W2) – gebaut 25.12.2026 (Nachtschicht; Raster 150, höchstens 9 heiße Platten) | (Vulkan schon in WO1) | **bleibt am Boden** (kein Überflug, Flügel angelegt), 3 Phasen, r ≈ 52, Signatur „Glutplatten“ (Plattenraster; **vor dem Bau legt der boss-designer Raster und höchstens heiße Platten als eine Zahl fest**, Bodenzonen ≤ 24), Randlava, Muster „Schachbrettglut“; Abgrenzung: Pyrkarun fliegt mit Lavabecken, der Schlackenfürst bleibt am Boden mit kurz heißen Platten | mittel–groß |
| **WB5** | **Knochenkönig Morvath „der Gruftherr“** (W4) – gebaut 25.12.2026 (Nachtschicht, mit Schattenreich-Look) | Schattenreich | 3 Phasen (Thron/Wanderung/Schattenkönig), r ≈ 40, Signatur „Seelenernte“ (Funken der Diener), Teleport nur 3 feste Randorte, Muster „Totenglocke“ | mittel |
| **WB6** | **Kristallwächter „der Prismenhüter“** (W5) – gebaut 25.12.2026 (Nachtschicht, mit Kristallhöhlen-Look) | Kristallhöhlen | 3 Phasen, r ≈ 52, silber-rosé, Signatur „Spiegelstrahl“ (Reflexion an Pfeilern, ein Strahl = ein Treffer), Muster „Prismenraster“ | groß |
| **WB7** | **MIMO-Wächter „Hüter der Letzten Pforte“** (W7) – gebaut 25.12.2026 (Nachtschicht, Werte boss-designer) | (MIMO schon in WO2) | 4 Phasen (100/70/40/15), r ≈ 52, **nur die Portal-Regel** (Torring-Portale ohne Wirkung für den Spieler, kein Teleport, kein Echo der Lern-Regeln), Kern 50–250° ohne 170–200°, Phase 4 ≤ ≈ 90 s | groß |
| **WB8** | **Welt-Bosse schärfer** nach dem Spieltest des Nutzers („sterben zu schnell, zu ungefährlich“), **freigegeben 25.12.2026** (Vorschlag in `docs/patch-0.6-plan.md` „Spieltest Welt-Bosse durch den Nutzer“) | – | (1) Phasenschutz für alle 7: Leben fällt erst unter die nächste Phasengrenze (letzte Phase: stirbt erst), wenn der Hauptangriff der Phase einmal ganz gezeigt wurde, feste Höchstdauer je Phase, klar sichtbar, gilt auch für Dauerschaden, Begleiter, Verbündete; (2) mehr Leben für die ersten sechs je Boss nach Messung (Wald am wenigsten, MIMO-Wächter möglichst gleich); (3) große angekündigte Angriffe nehmen mindestens einen Anteil des Höchstlebens (Baustein `towerHits`/`_floorFor` erweitert, kein zweites System; Wald 15 % steigend bis MIMO-Wächter 45 %; nur Hauptangriff und große Phasenangriffe; kein Todesangriff in den Welten; Mehrfachtreffer stapeln nicht); (4) Geschossschaden, Vorwarnzeiten, Turm-Bosse/Turm-Werte und Belohnungen unverändert. Ziel Welle 10: passende Figur 30–60 s, sehr starke ≥ ≈ 20 s. Kein Speicherformat. **✔ Gebaut 25.12.2026:** Werte `towerHits.world` in `js/data/bosses.js` (hp/share/force/hold/moves/main je Boss), Logik `bossKit` (`_guardTick`, `_forceMain`, `_shown`, `_floorFor`, `classicHit`), Schutz in `Enemy.absorb` (alle Quellen), Anzeige waveHud/enemyVisuals (art-director). Neu gegenüber dem Vorschlag: `force` = Schutz hält so viele s, dann wird der Hauptangriff erzwungen (Leben allein verlängert ab Eis kaum, Messung). Ergebnis und Offenes: `Ausgaben/messung/bot-0.6/wb8-auswertung.md`, `docs/uebergabe.md`. | mittel |
| **WB9** | **Phasenschutz kürzer** (Befund Berater zu WB8: Boss 60–84 % der Kampfzeit unverwundbar), Auftrag 25.12.2026 | – | **✔ Gebaut 25.12.2026:** Hauptangriff sofort (force 0–1 s nach boss-designer), Höchstdauer hold 5 s, gPause 0,5 s (kurze Pause vor dem erzwungenen Hauptangriff), erzwungene Züge setzen Abklingzeit/rücken die Reihe weiter, Blitzkreuz (Aeryx) mit Mindestanteil, schmal „Geschützt – ausweichen!“. Leben: Wald 1,1, Vulkan 1,15, Eis 1,6, Schatten 5, Kristall 10, Sturmgipfel 6 (Mindestanteil 32 %), MIMO 1,3. Ergebnis passende Figur: Schutz 10–51 % (Ziel ≤ 1/3 bei Wald, Vulkan, Schatten, Kristall), sehr starke Figur 63–69 % (Ziel ≤ 1/2 nicht erreichbar: sie erreicht jede Grenze sofort). Messung `Ausgaben/messung/bot-0.6/wb9-auswertung.md`. **Beschluss Nutzer 25.12.2026:** Phasenschutz nicht weiter kürzen – die Werte aus 7a24fc3 bleiben, bis der Nutzer die Bosse gespielt hat. | mittel |

- **Welt-Abnahme (WO und Welt-Teil der WB):** AD 5, 13, 15 (Helligkeitskurve, kein Boden über 85 %, Lava Y ≤ 47 %, Warnkreis über Lava), 16;
  Tests `worlds`, `polish`; Leistung ≤ 12 ms. Turm-Innenräume und Welten bewusst verschieden (Turm = Architektur, Welt = Landschaft).
- **Boss-Abnahme:** Steckbrief vollständig (Silhouette, Farben, Signatur, Fähigkeiten, Phasen, Raum, Kombo, Muster, Abgrenzung zum Turm-Boss),
  Regeln `docs/turm.md` 6e, AD 4, 7, 13. **Alle Vorwarnungen ≥ 1,0 s** (heute 0,3–0,9 s), Fluchtregel s ≤ 190·(windup − 0,25) px.
  Vor dem Bau: Graustufen-Kontaktbogen aller 7 Welt-Bosse (Schlackenfürst und Pyrkarun als Paar), Farbfallen prüfen (Violett bei
  Kristallwächter/MIMO-Wächter, helle Limette bei den Seelenlichtern des Knochenkönigs). **Neufärbung laut Steckbrief (Beschluss 6):** Waldgeist
  Augen `#e8dc8a` statt Limette, Drache ohne Orange (Kohlebraun), Knochenkönig Augen nicht Cyan, Kristallwächter und MIMO-Wächter ohne Violett,
  Frostriese Schiefergrau (nicht nahe Isvaldra); Gold (Glutadern, Krone, MIMO-Wächter) nur als dünne Linie. Look-Feinschliff und Hinweise zu den
  Bildvorlagen aus dem Steckbrief gelten beim Entwurf (Warnkreise rund, Warnfläche = Wirkfläche, strenger von oben, Drache Flügel eng).
  KI-Bild-Vorlagen in `Ausgaben/0.7-bosse/` nur als Vorlage.
- **Was fest bleibt:** Boss-IDs, Belohnungen, Trophäen, Erstsiege, Talentpunkte (kein Speicherbezug). Die IDs hängen an Trophäen, Talentpunkten,
  Begleitern, Crafting und Wellen – nie umbenennen. **Größe (r), Phasen, Fähigkeiten und Vorwarnungen kommen aus dem Steckbrief.** Das Leben bleibt zunächst
  wie heute; die Zahlen im Steckbrief (Waldgeist 1300, MIMO-Wächter 4800) sind Balance-Hinweise, die der balance-analyst prüft (die alte
  Regel „Radius 36–46 unverändert“ gilt für diese Bosse nicht). Die Hauptwelt-Bosse kämpfen nicht mehr im Turm: Alle 10 Bereiche haben
  eigene Bosse und Mini-Bosse (`tower.planFloor` nimmt `zone.boss`/`zone.mini`); `zones[].borrowed` in `js/data/tower.js` ist nur noch ein
  ungenutzter Ersatz (geprüft 23.12.2026). Ein Umbau wirkt also nur in der Hauptwelt.
- **Schwierigkeit vorher/nachher messen und Abweichungen zeigen** (balance-analyst, Hinweise im Steckbrief): Bot-Median der Kampfzeit,
  Tode normal und „unachtsam“, geringstes Leben, Anteil Boss-Schaden je Fähigkeit – gleicher Bot, gleiche Teststände, je Klasse. Kein festes
  ±-Ziel; jede Abweichung wird mit Ursache berichtet, der Nutzer entscheidet. `tests/balance` (Aeryx > Kristallwächter, < MIMO-Wächter) bleibt.
- **Neue Bausteine** (Steckbrief „Neue Manöver-Typen“): Plattenraster (Dämonendrache), Reflexions-Linie (Kristallwächter), Portalpaar
  (MIMO-Wächter, auch für Dungeons), Boss-Block-Kollision mit Fenster (Frostriese, Kristallwächter), rotierender Kegel (erst prüfen, ob
  `strikeLine`/`shoot` reichen), Seelenfunke als Teilziel-Variante (Knochenkönig), Randlava-Streifen (Dämonendrache). Alles andere aus T4.
### Menüs (M1–M4)
Reihenfolge nach `menue-optik-0.7.md` („Ja, so machen“): gemeinsamer Rahmen → Talente → Inventar/Shop/Crafting → übrige Menüs → Titel und
Kampfanzeige. Je Menü zuerst ein Entwurf als Bild und das OK des Nutzers. Vorbild ist das Turm-Menü aus 0.6.
- **M1 Fundament:** Rahmen, Knöpfe, Symbole (`G.icons`), Knopffarben-Regel, Menüleiste links (breit in der Pause, sonst schmal), Pause,
  Einstellungen in Gruppen, die 4 Knöpfe oben rechts (kommen mit der Menüleiste, sonst sind Menüs per Maus/Touch nicht erreichbar).
  Controller, Touch und Tasten prüfen (`tests/controls`). Risiko hoch.
  **Entwürfe freigegeben** (Nutzer 25.12.2026: `Ausgaben/0.7-menue-entwurf/m1-1` bis `m1-4`, Abschnitt „Freigabe M1“ in `menue-optik-0.7.md`):
  Säulen in der Pause schlicht, kurze Erklärungen unter den Einstellungen, Eckrauten je Seltenheit (1 Episch, 2 Legendär, 3 MIMO).
  UI-Größe und Randabstand werden in M1 nicht gebaut (Punkt 10 bleibt offen), kein Speicherformat.
  **✔ Gebaut 25.12.2026** (Bilder `Ausgaben/0.7-menue-m1/`, Test „Menüleiste“ in `tests/controls`). Für M2 vorgemerkt (Art-Director): alte Schriften
  unter 12 px (`.eq-label`, `.q-chip`, `.st-sub`, `.mat-src` …), Rot/Orange in alten Menüs (`.b-down`, `.shop-error`, `.craft-err`, `.mat-src`), Emojis in
  Quest-Reitern und Fähigkeits-Plätzen, altes Gold `#ffd23f` an `--m-warm` angleichen, schmales Inventar (rechte Spalte abgeschnitten, schon vor M1).
- **M2 Talente, Inventar, Fähigkeiten, Crafting, Shop mit Pilz-Händler Glimmhut**, dazu die **Material-Symbole** (20 Materialien + Rezeptkarten).
  Raster bis 300 Items flüssig.
  **Entwürfe freigegeben** (Nutzer 25.12.2026, `Ausgaben/0.7-menue-m2/`, Abschnitt „Freigabe M2“ in `menue-optik-0.7.md`): Kartennamen der
  Fähigkeiten schlicht fett, Zierschrift nur für Überschriften. Nur Aussehen und Bedienung, keine Werte, Preise, Chancen, kein Speicherformat.
  **✔ Gebaut 25.12.2026** (Bilder `Ausgaben/0.7-menue-m2-gebaut/`, Werkzeug `Ausgaben/0.7-werkzeug/menue/m2-gebaut-bilder.js`; Tests: Schließen-X in
  `controls`, Rezeptwahl in `crafting`, Glimmhut in `shop`). Inventar mit 300 Items alt/neu gleich schnell (Öffnen ≈ 24 ms, Neu zeichnen ≈ 17 ms).
  Offen danach: gezeichnete Symbole für Talente, Bäume und Fähigkeiten (heute Emojis, eigene Etappe mit Vorlagen `Ausgaben/0.7-symbole/`);
  Materialien am Boden und im Turm-Menü noch Emojis; Baumfarben Feuer (Orange) und Arkan (Türkis wie MIMO), Waldläufer zwei ähnliche Grüntöne
  (Daten aus 0.2, Entscheidung Nutzer); Verwechslungsgefahr Arkanstaub/Sternenstaub und Blitzherz/Gewitterstein in klein (Art-Director).
- **M3 übrige Menüs:** Weltkarte (mit Hinweis „MIMO je Welle steiler“), Quests, Meisterschaft, Prestige, Klassenwahl, Begleiter,
  Verbesserungswahl, Niederlage, Truhe, „Gegenstand erhalten“.
  **Entwürfe freigegeben** (Nutzer 25.12.2026, `Ausgaben/0.7-menue-m3/`, `entwurf/0.7-m3/m3.js`, Abschnitt „Freigabe M3“ in `menue-optik-0.7.md`).
  Nur Aussehen und Bedienung, keine Werte, Belohnungen, Chancen, kein Speicherformat; alle Tasten und Sicherheitsabfragen bleiben.
  Entscheidungen dazu: Legendär-Gold #ffb020 bleibt (Trennung von Gefahr-Orange über die Form, AD 11.4); Baumfarben Feuer und Arkan bleiben,
  Waldläufer-Baum Wildnis bekommt eine deutlich andere Farbe als Fallensteller; Weltkarte schmal als Liste; keine Plätze „Weitere Klasse kommt später“.
  Beim Bau: Inseln MIMO-Dimension und Sturmgipfel an den Weltenstil, Kosmos-Abzeichen türkis-weiß, Klassenfarben der Menüs passend zur Figur
  (keine zwei gleich, Zauberfarben unverändert), schmal: Zahl im Prestige-Kristall, Pause-Knopf nicht über der Klassenwahl, „Gegenstand erhalten“
  alle Knöpfe erreichbar. Stufenleiste der Truhenbilder wird nicht gebaut. Dazu M2-Nachbesserung (Shop-Kaufknöpfe, feste Kopfzeile schmal,
  Material-Formen, Material-Symbole am Boden und im Turm-Menü).
  ✔ **Gebaut** (25.12.2026): M2-Nachbesserung Commit 87f1084, M3 Commit 7a2c9b9; Bilder `Ausgaben/0.7-menue-m3-gebaut/` (art-director: abgenommen).
  **Symbol-Entwürfe** (nur Entwurf): `entwurf/0.7-symbole/` → `Ausgaben/0.7-symbole-entwurf/` (6 Klassenbögen, Bäume + Verbesserungen,
  Quest-Arten + Begleiter-Werte; Vorschlag Einzel-Talente mit Aufwand `vorschlag-talente.md`, empfohlen Weg A Baukasten).
  **Symbole freigegeben** (Nutzer 25.12.2026, mit Nachbesserungen; Abschnitt „Freigabe Symbole“ in `menue-optik-0.7.md`): Talente Weg A + 18 Kapsteine in 0.7,
  Abzeichen in Wirkungsfarbe, Rahmen in Baumfarbe, Talentbaum-Symbole ≥ 40 px. Ablauf: S1 nachbessern (Bögen „-v2“, art-director stimmt zu) → S2 einbauen
  (Leiste, Fähigkeiten/Talente, Quests, Verbesserungswahl, Begleiter, Rangliste, Statistik) → S3 Reste (Turm-Schild, Pfad, Schrift ≥ 13 px, „Glüglü“). M4 erst nach der Musik.
  ✔ **Gebaut** (25.12.2026): S1 Commit d161d97 (art-director Zustimmung Runde 2), S2 Commit e01d139, S3 danach. Bilder `Ausgaben/0.7-symbole-gebaut/`.
- **M4 Titelbildschirm und Kampfanzeige:** Logo, Knöpfe, Titelfiguren aus F1–F7, HUD, Bossleiste mit Rauten an den Phasengrenzen.
  Stand 25.12.2026: Teil 1 Begrenzer ✔ (2089169), Teil 2 Restliste ✔ (995ce2f: Quest-Symbole 36 px, „Talentpunkte frei“ auf Schild,
  gezeichnete Schlösser/Turm-Buffs/Turm-Menü, feste Kopfzeile im breiten Talentmenü, Rudelruf als heulender Wolf), Teil 3 Entwürfe als
  Bilder (`entwurf/0.7-m4/m4.js`, Bilder `Ausgaben/0.7-menue-m4/`) – **wartet auf Abnahme**, danach Bau.
- Abnahme: AD 11.4, 11.5, 17 (Schrift ab 12 px), 19 (Symbole lesbar von 24 bis 64 px).

### Musik (U1)
- Musiksystem neu (Web Audio wie die Klangkulisse aus 0.6, eigener Lautstärkeregler „Musik“, Einstellung im Speichersystem), Melodie je
  Welt bzw. Titel, Boss-Musik je Phase, Dröhnen der Turm-Kulisse. Abnahme: Hörprobe durch den Nutzer, AD 10. Leistung messen (Audio-Thread).
  Kann zeitlich vorgezogen werden. Neue Einstellung → speicher-waechter.

### A – Abschluss
Gesamtmessung, alle Welten × alle Klassen × volles Feld als Kontaktbogen, alle Testseiten, ehrliche Liste (Plan ↔ gebaut), Patchnotes.

**Liste Plan ↔ gebaut (Stand 26.12.2026, Nachtschicht; geprüft an Code, Commits und Bildern):**

| Punkt | Status | Anmerkung |
|---|---|---|
| E0 Grundlage (Skill, Messvorlage, Bildvorlage) | fertig | |
| F1 Magier, F2 Effekte/Drops (+F2b) | fertig | abgenommen 23.12. |
| F3 Krieger, F4 Waldläufer, F5 Nekromant, F6 Bestienzähmer, F7 Geistfüchsin, F8 Begleiter | fertig | abgenommen 24.12.; Kontaktbogen 0.7-Abschluss (Beschluss 26.12.): weiße Fuchsform = Spielerfigur im Erwachen, bleibt unverändert; Fundring der Grundform im Gewühl, Hinweise an der Figur über Name/Titel, Warnkreise im Eisreich mit kräftigerer Kontur |
| G1 normale Gegner, G2 Mini-Bosse/Entfesselte/eingefroren | fertig | abgenommen 24.12. |
| WO1 Vulkan, WO2 MIMO-Dimension | fertig | Weltenstil freigegeben 24.12. |
| WB0–WB7 (Arena, Bausteine, 7 Welt-Bosse samt Welt-Optik) | fertig | |
| WB8/WB9 Welt-Bosse schärfer, Phasenschutz | fertig | Werte 7a24fc3 endgültig (Beschluss 14) |
| Schwierigkeit vorher/nachher je Boss gemessen | teilweise | Bot-Messung WB8/WB9 vorhanden (`Ausgaben/messung/bot-0.6/wb9-auswertung.md`); keine Messung je Klasse für jeden Boss |
| M1 Fundament, M2 Talente/Inventar/Shop/Crafting, M3 übrige Menüs | fertig | |
| Symbole S1–S3 | fertig | Turm-Vorräte-Buffs zum Teil noch Emoji-Rückfall |
| M4 Titel + Kampfanzeige | fertig | Nachträge 26.12.: Titelkreise glatt (17feb0d), Quests im Kampf An/Klein/Aus (45d857f), Bossleiste mittig |
| U1 Musik und Klänge | fertig | abgenommen (Beschluss 8), Begrenzer |
| Kleinkram: MIMO-Ring ohne Orange | fertig | MIMO in Klassenfarbe statt Regenbogen (`equipmentLook.js`) |
| Kleinkram: Material-Symbole | fertig | M2 |
| Kleinkram: Markierung Schattendiener, Eisring ↔ Verbündeten-Ring | fertig | F5, F7 |
| Kleinkram: eingefrorene Gegner | fertig | G2 Teil 3 |
| Kleinkram: Weltkarten-Hinweis „MIMO je Welle steiler“ | fertig | Zeile „Zuwachs je Welle“ (`worldMenu._growthRow`) |
| Beschluss 1 UI-Rahmen violett, Fokus nicht nur Farbe | fertig | |
| Beschluss 2 Zierschrift nur Überschriften (Lizenz) | teilweise | keine eigene Zierschrift eingebunden; Überschriften nutzen Systemschriften (Georgia/Palatino), Ziffern „MIMO Ziffern“ aus lokalen Schriften – keine Lizenzfrage |
| Beschluss 3 MIMO türkis-weiß, Gold nur Legendär | fertig | |
| Beschluss 4 neue Titelfiguren, 5 Stab rechts, 6 Bestienzähmer | fertig | |
| Beschluss 9 Glimmhut | fertig | Shop |
| Beschluss 11 Abzeichen mit Menüs; Glimmhut auch Maskottchen für Tipps, Patchnotes, leere Menüs | teilweise | Abzeichen fertig; Glimmhut erscheint nur im Shop (nicht bei Patchnotes/Tipps/leeren Menüs) |
| Beschluss 12/15 Titel-Hintergrund je Welt, Nacht im Wald, Feuer nur Vulkan/Eis | fertig | |
| Beschluss 13 kein Deckkraft-Regler | fertig (bewusst nicht gebaut) | |
| Beschluss 16 Größe/Randabstand der Anzeige | fertig | |
| Offen 10: Controller-Tastenbilder im HUD | verschoben | **nach 0.7 verschoben** (Beschluss des Nutzers 26.12.2026); bis dahin zeigt das HUD die Tastennamen als Text |
| Leistung ≤ 12 ms (`worlds`) | teilweise | Spiel selbst Median ≈ 1,2–1,6 ms; Testseite `worlds` schwankt über 12 ms (auch mit v0.6, Messung unten) |
| Patchnotes | fertig | 109 → 44 Einträge (26.12.) |

## Entscheidungen
**Beschlossen (Nutzer 23.12.2026):**
1. **UI-Rahmen violett** wie in der Menü-Vorlage. Auswahl (Fokus) und Episch zusätzlich durch Form oder weißen Rahmen unterscheiden –
   Violett ist nie das einzige Zeichen.
2. **Zierschrift nur für Überschriften** (Lizenz prüfen, bevor sie eingebaut wird); Fließtext bleibt Systemschrift.
3. **MIMO bei allen Klassen:** sanft pulsierender Rand in Klassenfarbe, höchstens 1 Hz, nie rot oder orange (Legendär ohne Puls).
   **MIMO-Gegenstände türkis-weiß statt rosa** (Beschluss 23.12.2026): überall – Waffen und Teile an der Figur, Symbole, Beute am Boden,
   Inventar, Kisten, Texte; der Leuchtrand um die Figur bleibt in Klassenfarbe. Gold nur Legendär, Violett nur Episch – **das gilt für
   Gegenstände, nicht für Zauber**: Magier-Feuer bleibt gold-weiß (Nutzer 23.12.2026). **F2:** nur Beute
   am Boden + Lichtsäulen (✔). **M2:** alles andere zusammen mit den Menüs (`--r-mimo`, Rahmen `mimo` in `icons.js`, Kisten, Texte,
   `rarities.mimo.color` – kein zentraler Schalter, AD 11.4). Nicht jedes Rosa ist MIMO (MIMO-Dimension, Gegner, Kampftexte einzeln prüfen).
   Abgrenzung zu Eis, Schilden und Magier-Zaubern über Form und Leuchten. Vorlage für die Seltenheitsstufen derselben Waffe:
   `Ausgaben/waffen-idee/seltenheiten/` – beim Krieger (F3) für das vorhandene Schwert nutzen; neue Waffen und Waffenboni erst 0.8.
4. **Neue Titelfiguren:** ja (ersetzt den Beschluss vom 02.12.2026).
5. **Magier-Stab in der rechten Hand.**
6. **Bestienzähmer:** großer heller Fellkragen, Klauen statt Axt. Vergleich mit dem Minotaurus zeigen, erst dann entscheiden (F6).
7. **Bosse:** durch die Steckbriefe geklärt (`docs/welt-bosse-ideen.md`); je Welt eine eigene Etappe.
12. **Titel-Hintergrund** je Welt des Spielstands, Nachtlandschaft als Standard (neuer Spielstand, kein Spielstand).
9. **Pilz-Händler heißt Glimmhut** (M2; Nutzer 23.12.2026).
13. **Regler „Deckkraft eigener Effekte“ wird nicht gebaut** (Nutzer 23.12.2026, nach den F2-Bildern).
11. **Abzeichen kommen mit den Menüs** (M3/M4); Vorlagen und Regeln in `docs/menue-optik-0.7.md`. **Glimmhut ist zugleich das Maskottchen**
    für Spieltipps, Patchnotes und leere Menüs – nie im Kampf (Nutzer 23.12.2026).
8. **Musik abgenommen** (Nutzer 25.12.2026: „Ich finde die Musik mega, kann von mir aus so bleiben, wenn alles passt.“): Stücke und
   Lautstärken bleiben. Dazu in M4 nur ein sanfter Begrenzer am Ausgang gegen Verzerren bei 100 % (Commit 2089169).
14. **Welt-Bosse abgenommen** (Nutzer 25.12.2026: „Bosse passen so“): die Werte aus Commit 7a24fc3 sind endgültig.
15. **M4-Entwürfe freigegeben** (Nutzer 25.12.2026, `Ausgaben/0.7-menue-m4/`):
   - Nachtlandschaft auch im Startwald, die übrigen sechs Welten behalten ihre Szene.
   - Banner und Runen bei Krieger und Geistfüchsin in Klassenfarbe, Rot nur als kleiner Akzent (Figuren unverändert).
   - Lagerfeuer nur in Vulkan und Eisreich, nie in der Nacht.
   - Tastenbuchstaben ≥ 12 px, dunkle Kontur um Schadenszahlen, Runenschein beim freien Platz, Kreise mit Abstand zum Banner.
   - Beim Bau beheben: nichts darf sich überdecken (sonst automatisch kleiner), Leben/Mana 14–16 px hoch, Bossbalken nie über dem Feld oben links,
     kein Feuerlicht ohne Feuer, Kreise nur in Seltenheitsfarbe (leer grau), Titel 1280×720 ohne Scrollen, die 4 Knöpfe folgen Größe/Rand
     (Touch nie kleiner als heute), Name/Abzeichen und Begleiter beide erkennbar, Zahlen in Überschriften in gleich hoher Form.
16. **Größe der Anzeige und Randabstand in 0.7** (Nutzer 25.12.2026): 80/90/100/115/130 %, 0/12/24/40/64 px, Standard 100 % / 12 px, ohne Formatänderung.
    **Gebaut** (25.12.2026, Commits 391104a, 05642fd, 253a8e6, 819b10c): Einstellungen unter Grafik & Effekte; Rand höchstens 8 % der kürzeren Bildschirmseite
    (sonst würde die Anzeige auf dem Handy quer unlesbar klein); Bildmitte (eigene Figur) bleibt frei; Löser-Test über 1.470 Lagen in `controls`.

**Offen – der Nutzer wird in der jeweiligen Etappe gefragt:**
10. ~~UI-Größe einstellbar + Abstand zum Bildschirmrand~~ → entschieden (16.): kommt in 0.7. Controller-Tastenbilder im HUD: **nach 0.7 verschoben** (Beschluss 26.12.2026). Vorschlag M4 (Bild
    `Ausgaben/0.7-menue-m4/hd-einst-vorschlag.png`): Größe 80/90/100/115/130 %, Standard 100 %; Rand 0/12/24/40/64 px, Standard 12 px; pro Gerät.
    **Keine Migration** (speicher-waechter 25.12.2026): fehlende Felder bekommen schon heute den Standard, `CURRENT_VERSION` bleibt 22 (eine
    Erhöhung würde 0.6.1 die Stände sperren). Beim Bau: Stufen als Strings wie `crosshairSize` (settings.js kappt Zahlen auf 0..1), unbekannte
    Werte ablehnen, nur bei Ereignissen anwenden; Tests controls, save, release, slots, music, patchnotes.

## Branchenblick (art-director, Web-Recherche 23.12.2026, Quellen vor dem Zitieren prüfen)
- Lesbarkeit kommt aus Helligkeitsunterschieden, nicht aus Menge – passt zu „Gegner dunkel, Spieler hell, Warnungen am hellsten“.
- Randlicht hält Gegner unabhängig vom Szenenlicht unterscheidbar (Half Past Yellow, Unity-Blog) – passt zum hellen Rand für dunkle Figuren.
- Lange stehende Effekte verdecken Position und Gefahr – passt zu „eigene Effekte ≤ 55 %, Effekte unter den Gegnern“.
- Arena und Boss gleichzeitig umbauen und Phasenwechsel ankündigen; sichere Zonen über den Standort (boss-designer) – passt zu den Turm-Bossen (T4) und WB0.
