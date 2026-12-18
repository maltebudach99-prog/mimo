# Turm-Bosse – Ideen-Runde 1 (boss-designer, 17.12.2026)

Nur Ideen zur Auswahl, noch keine Steckbriefe. Grundlage: Boss-Regeln (`docs/patch-0.6-plan.md`, Wunsch nach Spieltest B1), `docs/turm.md` 6c/6e.
Gelände: **Graben** = Lava/Wasser/Abgrund (nicht begehbar, Geschosse fliegen drüber), **fest** = Säule/Fels. Orange nur als Lava/Gefahr.
**Hinweis:** Beinamen und Farben sind teils durch Ideen-Runde 2 (unten, 18.12.2026) ersetzt, z. B. B9-Kern `#d4f0e0` statt `#8fe8ff`, B3-Kristalle `#2fbf86`, B8-Kern `#f0f6ff`, B10-Palette Kobalt/Magenta-Rose. Bei Widerspruch gilt Runde 2.

## Anmerkungen des Beraters
- Gute Runde: jede Signatur nutzt den Raum, Fairness ist je Boss mitgedacht, Bausteine sind wiederverwendbar (0.7/0.8).
- **Sicht-Einschränkung nicht stapeln:** Gischtnebel (B2), Dunkelheit (B5) und Sporennebel (B7) – je Boss höchstens eine, Warnungen immer oberste Ebene.
- **B8 Solvarael ist weiß `#fffaf0`** – der helle Innenrand der Warnungen ist `#fff1e0`. Boss-Weiß darf nicht wie eine Warnung aussehen → silberblau betonen.
- **B1 Lavaflut:** Steigt Lava unter den Spieler, muss er vorher gewarnt werden und Zeit haben (Graben darf nie unter jemandem entstehen, ohne Warnung).
- **B6 Kälte −30 %:** alle anderen Fluchtwege des Bosses mit diesem Tempo rechnen.
- Reihenfolge-Vorschlag des boss-designer (B1 → Räume → B3 → B4) passt zum Plan: T4 beginnt ohnehin erst nach T2/T3.

## Recherche (Quellen)
| Quelle | Datum | Kernaussage |
|---|---|---|
| [Designing for difficulty readability in ARPGs](https://www.gamedeveloper.com/game-platforms/designing-for-difficulty-readability-in-arpgs) | 19.04.2022 | Vorwarnung + Erwartung, gleiche Cues, Schwierigkeit über Verketten/Tempo statt Unlesbarkeit |
| [Modular maneuvers – Psychonauts 2 bosses (GDC 2023)](https://www.gamedeveloper.com/marketing/using-a-modular-system-of-maneuvers-to-design-i-psychonauts-2-i-s-boss-fights-in-a-hurry) | 21.03.2023 | Manöver = Vorwarnung/Angriff/Erholung als Daten, zu Ketten verbunden, von Bossen geteilt |
| [Hades II Has a Legibility Problem](https://nex-3.com/blog/hades-ii-has-a-legibility-problem/) | 04.10.2025 | Negativbeispiel: verdeckte Warnungen, uneinheitliche Wirkung, Kontaktschaden ohne Warnung |
| [Boss Battle Design and Structure](https://www.gamedeveloper.com/design/boss-battle-design-and-structure) | 15.09.2010 | Boss als Geschichte: Grundniveau → Eskalation → Wendepunkt → Höhepunkt; Schutz- und Verwundbarkeitsphasen |

**Prinzipien:** 1 Form der Warnung = Form der Wirkung (immer oberste Ebene). 2 Schwierigkeit durch Verketten, nicht Unlesbarkeit. 3 Manöver als
Daten. 4 Wendepunkt statt „mehr davon“. 5 Eine Aktion = eine Wirkung, kein Kontaktschaden ohne Warnung. 6 Schutz- und Verwundbarkeitsfenster.
7 Schaden passt zur Gefahr (Hardcore!). 8 Der Raum ist Gegner und Waffe, nie ohne Ausweg.

**Namen:** keine Kollision gefunden (Pyrkarun, Merduun, Torgrund, Voltharr, Umbrakhal, Isvaldra, Morbarg, Solvarael, Ferrumgor, Zerrovax).
Meiden: Pyyr, Voltar, Torgund, Mo'arg. Websuche ersetzt keine Markenprüfung (vor Steam).

## Übersicht – Signatur zur Wahl (Empfehlung fett)

**Entscheidung Nutzer 18.12.2026: Empfehlungen übernehmen** (Spalte „Empfehlung“ gilt für alle 10 Bosse). Vollständige Steckbriefe schreibt der
boss-designer vor T4, zuerst B1, B3, B4.
| # | Boss | Variante A | Variante B | Empfehlung | Wow-Moment |
|---|---|---|---|---|---|
| B1 | Pyrkarun, Aschedrache | Schmelzzyklus: Becken → Lava → nach 8 s Basaltblock | Brennstoff: frisst Glut, Sockel zerstören | **A** | fliegt hoch, Raum dunkel, 3 Schatten, Einschlag, Becken werden Lava |
| B2 | Merduun, Leviathan | Gezeiten: Flut = nur Inseln, Ebbe = Gräben trocken | Tentakelwald (zerstörbar, sperrt ein) | **A** | Wasser läuft ab, Ruinenstadt, er taucht darin auf |
| B3 | Torgrund, Erdtitan | Panzer −70 %, Kern offen nach Beben | Rollbrocken durch das Säulenfeld | **A + B (Phase 2/3)** | rollt durch die Säulen, bleibt mit offenem Kern liegen |
| B4 | Voltharr, Donnergott | Spulennetz: springt zwischen Spulen, Stromwände | Hammer bleibt als Hindernis stecken | **A** | Spulen blitzen reihum, Sprünge im Takt |
| B5 | Umbrakhal, Finsternis | Laternen löschen/entzünden | Scheinbilder, 1 echt | **B, A in Phase 3** | Licht erlischt, nur Augen glühen, eine Laterne flammt auf |
| B6 | Isvaldra, Frostkönigin | Kälte steigt, Wärmekreise als Ruhepunkte | Eiswachstum: Deckung wird Gefängnis | **A, B in Phase 3** | Lanze zerschlägt die Deckung, Splitter zerlegen den Rest |
| B7 | Morbarg, Seuchenkönig | Sporenträger bersten | Pilzgarten: Pilze reifen nach 6 s zur Giftwolke | **B** | Garten reift im Takt, Spieler rennt und zerstört |
| B8 | Solvarael, Erzengel | Stelen-Schild (4 Stelen zerstören) | Gnadenkegel: wandernder Lichtkegel schützt | **B, A in Phase 2** | mit dem Kegel laufen, dahinter fällt der Himmel ein |
| B9 | Ferrumgor, Maschinenkoloss | Arme abtrennen (steuern Raumhälften) | Raumumbau: Wände/Kolben → Labyrinth | **B, A in Phase 2** | Raum fährt in Sekunden zum Labyrinth hoch |
| B10 | Zerrovax, Chaosfürst | Remix: je Phase 2 geliehene Fähigkeiten | Zerbrochene Arena, Plattformen driften | **A, B in Phase 3/4** | Boden bricht, jedes Stück zeigt einen anderen Bereich |

## Neue Bausteine (für alle Bosse, 0.7 und 0.8)
1 Phasenauftritt (klein) · 2 Kombo-Ketten als Daten (klein–mittel) · 3 Gelände-Befehle entfernen/verschieben/erschaffen/umwandeln (mittel) ·
4 Flug/Sprung mit Landeschatten (mittel) · 5 bewegte Körper Wurf/Rolle (mittel) · 6 Teilziele (mittel) · 7 Bodenumwandlung (mittel–groß) ·
8 Täuschung und Sicht (groß).

**Start T4:** B1 Pyrkarun (3 Kernbausteine), B3 Torgrund (stärkster Wow-Moment), B4 Voltharr (Takt, kleiner Aufwand).
Aeryx (Hauptwelt 0.7): nur behutsam ergänzen, z. B. Phasenauftritt + Flug.

## Details je Boss (Fähigkeiten, Phasen, Aussehen)
Vollständiger Text der Ideen-Runde des boss-designer vom 17.12.2026 – siehe Chat-Bericht; Kurzfassung je Boss:
- **B1** Basaltgrau `#3a2a3a`, Glutadern `#8a2a5e`, Kern `#e0a0c8`, r ≈ 70. Fächer, Ansturm mit Glutspur, Überflug-Feuerteppich, Landesprung, Beckenschmelze,
  Schwanzfegen, Lavaausbruch, Muster „Lavaflut“. Phasen 100 / 60 (Flug, Sprung) / 25 (Lavaflut, Basaltinseln).
- **B2** `#1f5560`/`#4fa8a0`/`#9fe8d0`, r ≈ 64. Tentakel, Wasserwalze, Strömung, Abtauchen, Strudel, Wasserstrahl, Gischtnebel, Muster „Flutwelle“. 100 / 65 (Gezeiten) / 30 (Doppeltentakel, Tauchangriff).
- **B3** `#34362c`/`#4f6b3a`/`#d9d2b8`, r ≈ 72. Säule werfen, Steinwurf-Salve, Beben, Felsrolle, Erdspalt, Steinregen, Stampfer, Muster „Doppelbeben“. 100 / 60 (Säulen, Rolle) / 30 (Spalten → 3 Plateaus).
- **B4** `#3e4a8c`/`#fff6b0`/`#bfe8ff`, r ≈ 56. Hammer-Bumerang, Spulensprung, Pfeilernetz, Warnreihe im Takt, Donnerklatsch, Überladung, Kettenschwung, Muster „Gewitterraster“. 100 / 60 (2 Hämmer, Netz) / 25 (Ketten).
- **B5** `#1a1630`/`#8fa0c8`/Augen `#c9d1ff`, r ≈ 44. Teleport, Scheinbilder, Orbs, Mondstrahl-Kreuz, Kegelklinge, Laternen, Portalpaar, Muster „Neumond“. 100 / 65 (3 Echos) / 30 (Dunkelheit + Laternen).
- **B6** `#cfe6f5`/`#3a5470`/`#eaf6ff`, r ≈ 56. Eisregen, Frostwand, Eislanze, Frostnova, Schneetreiben, Thronteleport, Blockwachstum, Muster „Blizzard“. 100 / 60 (Kälte) / 25 (Thron, Blöcke).
- **B7** `#3d5a1e`/`#d8d890`/`#c8d8b8`, r ≈ 64. Sporenwurf, Rülpser-Kegel, Pilzaussaat, Sprungplumps, Giftregen, Träger, Aura, Muster „Sporenwelle“. 100 / 60 (Träger) / 25 (Aura, Welle).
- **B8** `#fffaf0`/`#9ec5f0`, r ≈ 60. Lichtbalken, Schwerterhagel, Federsturm, Himmelssturz, Urteilskreis, Stelen, Schrittteleport, Muster „Urteil“. 100 / 65 (Stelen) / 30 (Doppelbalken).
- **B9** `#2c3036`/`#8a7a3e`/`#8fe8ff`, r ≈ 80. Armsalve, Kolbenwand, Fließband, Geschütze, Armwurf, Kernüberhitzung, Stampfer, Muster „Fließband-Raster“. 100 / 60 (Arme) / 25 (Kern, schneller Umbau).
- **B10** `#e6d8ff`/`#b02a9c`/`#3a2a8a`, r ≈ 72. Remix ×2, Platztausch, Klone, Riss-Linie, Zeitriss (Geschosse langsamer), Splitterhagel, Fragmentwurf, Muster „Rissregen“. 100 / 75 / 50 / 25.

---

## Ideen-Runde 2 – Steckbriefe und Motive, 18.12.2026

Quelle: zwei Berichte des Agenten `boss-designer` (nur Vorschläge), geprüft vom Berater, Entscheidungen des Nutzers. Die lokale Arbeitsnotiz liegt in `Ausgaben/bosse-steckbriefe-2026-12-18.md` (wird nie hochgeladen).
**Stand der Umsetzung:** Die Arenen-Nachträge B1/B2/B3/B5 und die Arenen B9/B10 sind in T2 Teil 4b gebaut (Kennungen in `js/data/towerRooms.js`).

### Entscheidungen des Nutzers (18.12.2026)

**Motive aus Inspirationsbildern des Nutzers** (nur Motiv, nichts nachbauen, keine Figur eines bekannten Spiels, alles per Code in der Draufsicht):

| Boss | Motiv | Hinweis |
|---|---|---|
| B1 Pyrkarun | Flügeldrache (Asset-Paket „16 Fire Monsters“, itch.io) | Farbe bleibt Basalt/Magenta, nicht orange |
| B2 Merduun, die Gezeitengorgone | Wasser-Gorgone (Sagenmotiv) | nichts aus Final Fantasy (Parthenope) |
| B3 Torgrund | Fels-Golem aus Brocken mit Smaragd-Kristallen | |
| B4 Voltharr | nordischer Krieger (Stockbild Walküre) | Flügelhelm statt großer Flügel |
| B5 Umbrakhal, der Nachthetzer | dreiköpfiger Höllenhund (ArtStation-Konzept) | Augen kalt, nicht rot |
| B6 Isvaldra, die Reifwitwe | eigener Entwurf | Nutzerbild war Terraria-Eiskönigin, verworfen, Abstand halten |
| B7 Morbarg, der Schimmelfürst | böser Riesenpilz (Asset PinoGames) | moorgrün statt rot |
| B8 Solvarael | Seraph mit 6 Flügeln (allgemeines Motiv) | Bild zeigt eine Figur aus Graywalkers: Purgatory, nicht verwenden |
| B9 Ferrumgor | Maschinen-Golem (Hearthstone „Mechwarper“ nur als Richtung) | kein Spiralkern, eigene Kopfform |
| B10 Zerrovax | geteilter Engel-Ritter Eis/Feuer (sprite-ai.art) | Feuerhälfte Magenta-Rose |

**Antworten auf die Fragen des boss-designer – „alle annehmen“:**
1. B1: Die vorhandenen 4 Ambosse schmelzen (keine neuen Becken).
2. B3: Risse auf x ±570 (Breite 80, bis zur Außenkante, Mittelbrücke 340 px), die Sockel werden verschluckt, Außensäulen auf x ±860.
3. B10: Kobalt `#4d6bff` / Magenta-Rose `#d63a8c` / Naht `#14101e`; die zugewandte Seite bestimmt die Angriffe (Wechsel höchstens alle 10 s), Tausch in Phase 3 (Farben vorbehaltlich art-director).
4. B2: Der Blick verlangsamt höchstens um 60 % und lässt die Figur ergrauen, kein Erstarren; 4 Ruinenpfeiler `ruine-1..4` als Deckung.
5. B5: Beiname „der Nachthetzer“; Hetzjagd statt Teleport; Kapsel-Hitbox (2 Kreise r 44).
6. B6 „die Reifwitwe“, B7 „der Schimmelfürst“.
7. B6 mit dunklem stahlblauem Körper; B8-Kern `#f0f6ff` statt `#fffaf0`.
8. B3-Kristalle Smaragd `#2fbf86` (ersetzt `#9ad06a`); B9-Kern Grünweiß `#d4f0e0` (ersetzt `#8fe8ff`).
9. Feuer-Gegner Lavagolem, Flammengeist, Magmaschnecke und Feuerspinne für T3 vormerken (siehe `docs/turm.md` 6d).
10. B8: Das Bild wird nicht nachträglich angesehen (Beschreibung reicht, weniger Kopiergefahr).

**Berater-Korrekturen (VERBINDLICH, mit übernehmen):**
- **Keine doppelten Systeme:** Boss-Muster nur in das vorhandene `js/data/mapPatterns.js` (kein zweites Muster-Objekt, kein `G.mapPatterns2`). B10-Plattformen nur über das vorhandene Hindernis-System (driftende Graben-Polygone), kein eigener Begehbarkeits-Test.
- B1: Schutt wird nach ca. 20 s wieder ein Amboss (1,2 s Warnring r 80, Auswurf), damit der Konter auch in Phase 3 möglich bleibt.
- B4: Der Takt muss ohne Ton lesbar sein (Bodenring r 90 an den Füßen, Spulen pulsieren, Umhang knistert, Arenarand blitzt dezent) – per Test prüfen.
- Pflicht vor dem ersten Boss-Bau: Kontaktbogen aller 10 Bosse in Graustufen/Silhouette (art-director), kritisch B6 ↔ B8.
- art-director prüft: B5-Dunkelheit bis 0,75, Palette B10, Smaragd B3 gegen Heil-Limette, Kern B9.
- balance-analyst prüft: Bossschaden auf Diener ×0,5 (Nekromant)? Schaden und Leben aller Manöver.
- Beinamen vor Steam markenrechtlich prüfen; die Alternativen zu Merduun und Umbrakhal sind noch nicht einzeln gesucht.
- B9: Die roten Arm-Schlitze sind nur ein Zusatz zur roten Bodenwarnung.

**Nachträge an bereits gebauten Arenen (T2 Teil 4b, gebaut):** B2 Ruinenpfeiler `ruine-1..4` (pillar r 50, Diagonalen ca. (±560, ±560), mindestens 240 px zu Eckblöcken/Inseln, nicht auf Gezeitenflächen); B3 Risse, Sockel und Säulen wie Antwort 2; B5 Laternen mit Zustand `lit` (löschen ohne Entfernen, der Boss springt darüber). Dazu die Arenen B9/B10 (siehe „Arena-Anforderungen B9/B10“).

### Gemeinsame Regeln (alle Steckbriefe)
- Fluchtregel: Fluchtstrecke s ≤ 190·(windup − 0,25) px (190 = Krieger, langsamste Klasse, `classes.js`; Spielerradius 16 in s enthalten). 1,2 s → 180 px, 1,5 s → 237, 2,0 s → 332, 3,0 s → 522.
- Warnung = Wirkform, dunkle Kontur und heller Innenrand wie in 0.5.
- Phasenauftritt (Baustein 1): Boss 1,5 s still und unverwundbar, Warnflächen gelöscht, Spieler frei; Kamera 0,9 + 0,3 s Wackeln, Ruftext 2 s, Phasenmarke blitzt; danach 1,0 s Ruhe.
- Boss-Farben nie rot oder orange (nur Lava/Gefahr).
- Gelände-Befehle: Warnung ≥ 1,2 s, Warnform größer als Wirkform; entsteht Gelände trotzdem unter dem Spieler, wird dieser schadlos zum nächsten freien Punkt versetzt (Auswurf).
- Kombo-Takt: ≥ 0,4 s zwischen Wirkungsende und nächster Warnung; spätere Schritte verdecken die Fluchtzone des vorigen nicht.
- Schaden grob: leicht ×0,6 / mittel ×1,0 / schwer ×1,6 eines Aeryx-Standardtreffers (Zahlen macht der balance-analyst).
- Quellen: Modular maneuvers, Psychonauts 2 (GDC, 21.03.2023); Designing for difficulty readability in ARPGs (19.04.2022); Boss phases: readable, learnable, beatable (08.07.2025, molbv.github.io); Hades II Has a Legibility Problem (04.10.2025).

### Steckbrief B1 Pyrkarun, der Aschedrache (Variante A Schmelzzyklus)
Arena `schmiede` 2000×2000, rim 940, 4 Eckblöcke `ecke-*` (r 420), 4 Ambosse `amboss-so/sw/nw/no` bei (±184, ±184), 4 Lavabögen `lava-*` (Mittellinie r 600, Achsenlücken ca. 310 px). Spieler (0,0), Boss (0,−620).

**Aussehen (Radius 70):** Vierbeiniger Flügeldrache, Rumpf oval, Hals und Kopf mit zwei Hörnern, Schwanz S-förmig (8 Segmente, schwingt) mit flackernder Flammenspitze in Magenta/Kernrosa. Basalt `#3a2a3a`, Kontur und Fingerknochen `#e0a0c8` (2 px Kontur, weil der Boden `#2e2330` fast gleich ist), Hautsegel `#5a3a52`, Adern `#8a2a5e`, Kern `#e0a0c8`. Nicht orange. Ruhe: Atmen ±3 %, Adern 1,2 Hz. Treffer: Kern blitzt 80 ms. Maul-Glimmen 0,6 s vor dem Glutfächer (die Warnlinien liegen schon vorher; die Feuerbälle selbst dürfen orange sein).
- Phase 1: 6 Panzerplatten, Flügel angelegt (zwei Dreiecke mit Graten).
- Phase 2: 4 Platten fliegen weg, Flügel aufgespannt (260 px), 3 Fingerknochen je Flügel, Hautsegel mit Rissen; der Flugschatten folgt dieser Form. Ruf „Pyrkarun breitet die Flügel aus!“.
- Phase 3: Kern offen (r 26), Adern bis in die Hörner, Hautsegel zerfetzt, Knochen leuchten. Ruf „Die Glut bricht auf!“.

**Signatur Schmelzzyklus** (je Amboss-Stelle):

| Zustand | Gelände | Dauer | Wirkung |
|---|---|---|---|
| 0 Amboss | `anvil`, fest | bis Schmelze | Deckung |
| 1 Lava | Lava-Kreis r 130 (Graben) | 8 s | Laufsperre, Geschosse fliegen drüber |
| 2 Basaltblock | `rock` r 60, fest | bis zerstört | Deckung, Rammklotz |
| 3 Schutt | frei | ca. 20 s | danach wieder Amboss (Warnring r 80, 1,2 s, Auswurf) |

- Schmelze: Glutball, Warnung 1,6 s (Kreis r 150 + Glühen). Erstarren: 1,5 s vorher dunkelt der Rand, der Ring schrumpft; der Block r 60 liegt in der Pfütze.
- Takt: alle 12 / 9 / 7 s (Phase 1/2/3), höchstens 2 / 3 / 3 Pfützen gleichzeitig.
- Konter: Basaltblock in den Ansturm-Streifen → der Boss prallt ab, 3,5 s betäubt, Kern offen, +30 % Schaden; der Block zerbricht zu Schutt.

| Manöver | Vorwarnung | Wirkung | Erholung/Fenster | Phase |
|---|---|---|---|---|
| Glutfächer | 5 Linien (30×900, 56°) 1,2 s | 5 Feuerbälle 380 px/s, mittel; bleiben an Block/Amboss hängen | 1,6 s | 1 |
| Ansturm mit Glutspur | Streifen 150 bis Wand 1,4 s | 900 px/s, schwer; Glutspur 60 breit, 4 s, Tick leicht | Wand 1,5 s / Block 3,5 s betäubt | 1 |
| Beckenschmelze | Kreis r 150 1,6 s | Amboss/Block → Lava | 0,8 s | 1 |
| Schwanzfegen | Sektor 200° hinten, r 230, 1,2 s | mittel | 1,5 s | 1 |
| Lavaausbruch | 3 Kreise r 100 (Phase 3: 6) 1,5 s, Abstand ≥ 240 | Säulen 1,2 s + Brandzone 3 s | 1,0 s | 1 |
| Überflug-Feuerteppich | Schatten zum Startrand, Streifen 220 quer 2,0 s | Überflug 1,2 s, schwer, Brandzone 3 s; Phase 3 zwei Streifen, Lücke ≥ 300 | landet am Rand, 2,0 s | 2 |
| Landesprung | Schatten r 150 folgt 0,6 s, friert 1,3 s | Einschlag r 150 schwer, Druckring, zerstört Blöcke im Radius | 2,5 s am Boden (Fenster) | 2 |
| Lavaflut (Muster) | 3,0 s | Zone mit hohem Tick 3 s | – | 3 |

Kombos:
- K1 Glutstoß: Fächer → 0,5 s → Ansturm.
- K2 Schmelzdruck: Schmelze → 0,4 s → Ausbruch (Kreise ≥ 260 px von den Schmelzkreisen) → 0,6 s → Schwanzfegen.
- K3 Himmelsritt: Überflug → 0,6 s → Landesprung auf den Spieler → Ansturm zurück.
- K4 (Phase 3): Doppel-Überflug → zwei Schmelzbefehle.

**Muster Lavaflut** (ab Phase 3, erstmals 10 s nach dem Auftritt, dann alle 55 s, Warnung 3,0 s): Sicher sind 8 Basaltinseln `basaltinsel-1..8` (r 130, Radius 780, alle 45°) und die Mitte (r 300); der Rest bekommt 3 s hohen Tick (Tod nach ca. 2 s Aufenthalt, nie sofort). Rote Schraffur mit Kontur, der Rand glüht, die Inseln leuchten, Banner „Auf die Inseln!“. Der weiteste Punkt liegt ca. 230 px von der Sicherheit entfernt (erlaubt 522). Rastertest.

- Phasen: 100 % Fächer, Ansturm, Schmelze, Fegen, Ausbruch · 60 % Flug (Überflug, Landesprung), gleichzeitige Schmelzen · 25 % offener Kern (+15 % Schaden dauerhaft), Lavaflut, 6 Ausbruchskreise.
- Raum: Ambosse umwandeln (Lava → Basalt → Schutt → Amboss), der Landesprung zerstört Blöcke, Brandzonen und Glutspur entstehen; umgesetzt als remove/add; die Achsenlücken (310 px) bleiben immer frei.
- Bewegung: laufen, stürmen, fliegen, springen; im Flug −80 % Schaden (nicht unverwundbar).
- Fairness (Fluchtstrecke/erlaubt): Fächer 31/180, Ansturm 91/218, Teppich 126/332, Landesprung 166/200, Fegen 156/180, Ausbruch 116/237, Schmelze 166/256, Lavaflut ca. 250/522.
- Klassen: Fenster Block 3,5 s, Landesprung 2,5 s, Landung 2,0 s, Wand 1,5 s. Krieger: Fegen/Landesprung knapp, das Block-Fenster hilft. Nekromant: Diener sterben in Teppich/Glutspur (Risiko 1) → Diener meiden Warnflächen, dazu Bossschaden auf Diener ×0,5 (balance-analyst). Dauerschaden läuft auch im Flug.
- Leistung: Warnflächen < 36, Bodenzonen < 24, Gelände nur im Teilbereich neu backen, höchstens 1× je 0,25 s.
- Belohnung (Idee): Unikat „Basaltschwinge“, Titel „Aschebezwinger“.
- Aufwand mittel bis groß. Bausteine zuerst: 1 Phasenauftritt, 2 Kombo-Ketten als Daten, 3 Gelände-Befehle (remove/convert/add + Warnung + Auswurf), 4 Flug/Sprung mit Landeschatten; 5 nur als Rammen → Betäubung.
- Feuer-Gegner für T3 (vorgemerkt): Lavagolem (kriecht, hinterlässt Schlackeblöcke als Deckung, rammt); Flammengeist (schwebt, Seitensprung, Funkenreihen); Magmaschnecke (langsam, Lavaspur als Bodenzone, Schale = Deckung); Feuerspinne (Sprung mit Landeschatten, Glutnetz aus Linien). Basalt/Magenta, Orange nur Lava/Spur.

### Steckbrief B3 Torgrund, der Erdtitan (A Panzer/Kern + B Felsrolle ab Phase 2)
Arena `plateau` 2200×1800, ohne Rand. Sockel `wurzel-sockel-1..4` (±560, ±560), Säulen `saeule-1..8` (innen (±300, ±280), außen bisher (±800, ±220), r 44), Risse `spalt-1a/1b/2a/2b`, Ruhestellen `ruhe-w/o` (±900, 0, r 140). Rollbahnen waagrecht |y| ≤ 176, senkrecht |x| ≤ 256. Boss (0,−150).

**Aussehen (Radius 72):** ca. 9 getrennte Brocken mit dunklen Fugen: 2 Schultern, 2 riesige Fäuste (je r 40), 3 Rumpfbrocken, kleiner Kopf (r 26). Fels `#34362c`, Moos `#4f6b3a`. Die Rolle ist eine Kugel mit Muster.
- 7 Smaragd-Kristalle (2 Schultern, 3 Rücken, Brust, Kopf): `#2fbf86`, Kante `#8fe6c0`; im Panzer dunkel `#1c3a30`; im Kern-Fenster leuchten alle und erlöschen nacheinander (1 je 0,6 s, so ist die Restzeit ablesbar).
- Phase 2: 2 Kristalle und ein Schulterbrocken platzen ab, Säule in der Hand. Ruf „Der Berg erhebt sich!“.
- Phase 3: 3 weitere Kristalle, die Fugen reißen, Fäuste locker, Kern frei. Ruf „Der Boden gibt nach!“.
- Vorwarn-Optik Beben: Beide Fäuste heben sich, die Kristalle zucken (ersetzt die Ringwarnung nicht).

**Signatur:** Panzer −70 % Schaden; nach jedem Beben ist der Kern 4,0 s offen (×1,0). Gilt für alle Quellen (Diener, Dauerschaden) – ein Zustand statt eines Teilziels mit eigenem Leben.

| Manöver | Vorwarnung | Wirkung | Erholung/Fenster | Phase |
|---|---|---|---|---|
| Steinwurf-Salve | 3 Kreise r 90 1,4 s | mittel; Felsen bleiben 10 s als `rock` r 40 (max. 6) | 1,2 s | 1 |
| Beben | Ringband 70 mit 3 Korridoren à 200 px 1,6 s | 2 Ringe 150 px/s, mittel; 2. Ring 1,8 s später, Korridore 60° versetzt | Kern 4,0 s offen | 1 |
| Stampfer | Kreis r 190 1,2 s | mittel | 1,0 s | 1 |
| Säule werfen | Zielkreis r 110 + Pfeil 1,5 s | innere Säule entfernt, Einschlag schwer, Trümmer als Deko | 1,5 s | 2 |
| Felsrolle | Streifen 200 auf Rollbahn 1,8 s | 520 px/s, schwer, endet an der Wand hinter dem Spieler | Kern 4,5 s offen | 2 |
| Steinregen | 6 Kreise r 100 1,6 s, Abstand ≥ 240 | leicht | 1,0 s | 2 |
| Erdspalt | 2 Streifen 160 (Riss 80 + Rand) 2,2 s, zweiter 1,0 s später | Riss → Abgrund | 1,5 s | 3 |

Kombos:
- K1: Salve → 0,6 s → Stampfer.
- K2: Säule werfen → 0,6 s → Rolle durch die Lücke → Beben.
- K3: Erdspalt links → 1,0 s → rechts → Doppelbeben.

**Muster Doppelbeben:** 9 senkrechte Bänder à 244 px (A/B im Wechsel); A schlägt 2,5 s nach dem Start, B 1,8 s später, schwer, kein Sofort-Tod; Fluchtweg 260 px ≈ 1,4 s. Ab Phase 2, in Phase 3 zusammen mit dem Erdspalt.

**Risse (beschlossen):** Risse bei x = ±570, Breite 80 (±530 … ±610), von der Außenkante bis |y| = 170, also je Seite ein oberer und ein unterer Riss (Mitte (±570, ±535), Höhe 730), Mittelbrücke 340 px. Die Sockel liegen im Rissbereich und werden verschluckt (remove mit Absturz-Animation). `saeule-5..8` stehen auf x ±860. Abstände: Säule 1..4 → Riss 186 px, Säule 5 → Riss 206, Säule 5 → Außenkante 196. Drei Plateaus (Mitte 1060 breit, außen je 490 mit Ruhestellen). Rollbahnen bleiben frei. Erreichbarkeit in jedem Zustand testen.

- Phasen: 100 % Panzer, Salve, Beben, Stampfer · 60 % Säule werfen, Rolle, Steinregen, Doppelbeben · 30 % Erdspalt, Doppelbeben mit Plateaus, Kern danach 5,0 s offen.
- Raum: Säulen zerstören (Wurf), Sockel (Riss); Trümmer (max. 6, 12 s) und Abgründe erschaffen; nie verschieben; Auswurf ≤ 100 px.
- Fairness: Beben ≤ 528 px bis zum Korridor (2,8 s, erlaubt 4,85 s); Stampfer 116/180, Rolle 116/294, Erdspalt 96/370, Salve 106/218.
- Klassen: Fenster 4,0 s / 4,5 s; die Rolle endet hinter dem Spieler (Krieger-Laufweg); Diener sterben im Beben, das Fenster gilt aber für alle Quellen.
- Belohnung (Idee): Unikat „Steinherz“, Titel „Bergbrecher“.
- Aufwand mittel. Bausteine 1, 2, 3 (remove Sockel, Riss → Abgrund), 5 (Rolle, Wurf), dazu ein Minimal-Zustand „Verwundbarkeitsfenster“.

### Steckbrief B4 Voltharr, der Donnergott (Variante A Spulennetz)
Arena `gitterpodest` 2000×2000, rim 940, 4 Eckblöcke, 6 Spulen `spule-1..6` im Sechseck (Radius 560, r 40), Leitbahnen `leitbahn-1..6` + `leitbahn-d1/d2/d3`. Boss (0,−350).

**Aussehen (Radius 56):** Nordischer Plattenträger: breiter Torso, zwei ovale Schulterplatten (±40 px), Nasenschutz als Strich nach vorn, Helmzier aus zwei Zickzack-Blitzhörnern (34 px, `#fff6b0`, dünn), kleiner Flügelhelm (2 × 20 px, `#bfe8ff`), Umhang als Trapez `#2a3366` mit knisternden Funkenpunkten im Takt. Körper `#3e4a8c`, Kontur/Hammer `#bfe8ff`. Kein Gold, kein Orange, keine großen Flügel. Die Hörner funken ca. 0,3 s vor Hammerwurf/Klatsch (die Bodenwarnung ≥ 1,2 s bleibt die eigentliche Warnung).
- Phase 2: Ein zweiter Hammer schwebt, die Schulterplatte bricht, die Adern leuchten gelb. Ruf „Voltharr ruft den zweiten Hammer!“.
- Phase 3: Ketten an beiden Armen, die Hörner sprühen stärker, ein Ring um den Kopf (80 px). Ruf „Die Ketten sind gelöst!“.

**Signatur Taktschlag + Spulennetz:** Der Takt beträgt 0,6 s, alle Warnzeiten sind Vielfache (2 Takte 1,2 s, 3 Takte 1,8 s). Ohne Ton lesbar: Bodenring r 90 an den Füßen, Spulen pulsieren mit, Umhang knistert, Arenarand blitzt dezent; der Ton ist nur Zusatz. Spulen sind Sprungziele und Blitzquellen, die Leitbahnen zeigen den Strom.

| Manöver | Vorwarnung | Wirkung | Erholung/Fenster | Phase |
|---|---|---|---|---|
| Hammer-Bumerang | Linie 70×900 1,2 s | hin 0,6 s + zurück 0,6 s, mittel; Phase 2 zwei Hämmer in V (30°) | 1,2 s ohne Waffe | 1 |
| Spulensprung | Landeschatten r 120 auf Spule 1,8 s | Einschlag r 120 mittel, Spule lädt | 1,2 s | 1 |
| Stromwand | Leitbahn rot gestrichelt 1,8 s | Wand 60 breit, 1,2 s, mittel; Phase 2 Dreieck (Spulen 1/3/5), Innenraum sicher | 0,8 s | 1 |
| Donnerklatsch | Kreis r 200 1,2 s | mittel | 1,0 s | 1 |
| Warnreihe | 4 Spulen blinken im Takt, je Zone r 150 1,8 s | Blitze in gleicher Reihenfolge, leicht | 1,0 s | 2 |
| Überladung | Kreis r 460 2,4 s | Ringentladung schwer | 3,0 s erschöpft, +25 % Schaden | 2 |
| Kettenschwung | Ring 120 breit, r 380 1,8 s | 3 Hammerköpfe (r 60) kreisen 4 s, 60°/s, schwer; Kette harmlos | 1,0 s | 3 |

Kombos:
- K1: Bumerang → 0,6 s → Spulensprung.
- K2: Warnreihe → 1,2 s → Sprung zur letzten Spule → Klatsch.
- K3: Kettenschwung → 1,2 s → Überladung (Fenster).

**Muster Gewitterrad:** 12 Keile à 30°, die Mitte (r 220) ist sicher; die geraden Keile (Warnung 2,6 s, schwer) schlagen zuerst, 1,8 s später die ungeraden; maximal ca. 250 px Fluchtweg (erlaubt 427/342). Ab Phase 2, in Phase 3 schneller (2,2 / 1,5 s).

- Phasen: 100 % Bumerang, Sprung, Stromwand, Klatsch · 60 % zweiter Hammer, Dreieckswand, Warnreihe, Überladung, Gewitterrad · 25 % Kettenschwung, schnelleres Muster, zerstörte Spulen.
- Raum: Die Überladung zerstört in Phase 3 bis zu 2 Spulen (Brandfleck bleibt); die Mitte (r 520) bleibt frei, Gänge ≥ 240.
- Bewegung: Spulensprünge, laufen; im Flug −50 % Schaden.
- Fairness: Bumerang 51/180, Sprung 136/295, Wand 46/295, Klatsch 146/180, Überladung 360/408, Warnreihe 166/295; Kette: Ring in 0,63 s kreuzbar, Kopfabstand 2,0 s.
- Klassen: Fenster Überladung 3,0 s, Rückflug 1,2 s; der Krieger ist beim Klatsch knapp (146/180).
- Belohnung (Idee): Unikat „Donnerhammer“, Titel „Gewitterbrecher“.
- Aufwand klein bis mittel: Bausteine 1, 2, 4, Takt-Zähler, Muster als Maskenzone, Spule entfernen (3, nur remove).

### Skizzen B2, B5, B6–B10 (Motive)

**B2 Merduun, die Gezeitengorgone (Variante A Gezeiten)**
- Beiname „die Gezeitengorgone“ (Alternativen „die Flutgorgone“, „die Brandungsgorgone“ – noch nicht einzeln gesucht). Abstand halten zu „The Gorgon“ (Path of Exile) und „Gorgun“ (Enter the Gungeon); Medusa, Parthenope und Lamia meiden.
- Aussehen: Oberkörper mit Schlangenhaar (9 Strähnen, Segmentketten, winden sich im Takt), Schlangenleib als Kette aus 12 Kreisen (r 64 → 20). Leib `#1f5560`, Schuppen/Haar `#4fa8a0`, Kern/Augen `#9fe8d0`. Kein Lila.
- Gezeiten: Tentakel werden zu Schlangenhaaren/-leibern, die aus dem Wasser kommen; bei Flut schwimmt sie (Leib sichtbar), bei Ebbe gleitet sie über trockenen Grund.
- Versteinernder Blick: Kegel 50°, Länge 700, Warnung ≥ 1,6 s (rote Kontur, Füllung steingrau). Im Kegel sammelt sich Versteinerung, das Maximum ist nach 3,0 s erreicht: Verlangsamung bis 60 %, die Figur ergraut, der Effekt klingt in 2 s ab. Kein Erstarren, keine Steuerungsumkehr. Feste Hindernisse blockieren den Kegel.
- Raum: Eine getroffene Gezeitenfläche `gezeit-1..5` (r 120) wird zu Fels (`rock` r 90, 14 s) → die Marke braucht `becomes: ['water', 'rock']`; der Fels entsteht nie unter dem Spieler (≥ 120 px, sonst Auswurf); Gänge ≥ 240.
- Der Gischtnebel pausiert 3 s vor und während des Blicks.
- Arena `wasserkuppel`: Bisher waren nur 4 Eckblöcke fest (Ruinen = Deko, Inseln `insel-1..5` begehbar), das reicht nicht; **neu 4 Ruinenpfeiler `ruine-1..4`** (beschlossen, gebaut).

**B5 Umbrakhal, der Nachthetzer (B Scheinbilder, A Laternen in Phase 3)**
- Alternativen „der Dreischlund“, „der Pfortenwächter“ (nicht gesucht; „Höllenwächter“ und „Schattenwächter“ ohne Spieltreffer; Cerberus selbst ist Mythos und kommt in Hades II, DMC 3 u. a. vor).
- Aussehen: Kapsel aus 2 Kreisen (r 44, Abstand 60, ca. 148 px lang), drei Köpfe vorn, Stachelkamm, langer Stachelschwanz. Körper `#1a1630`, Kontur/Stacheln `#8fa0c8`, Augen/Fugen kalt `#c9d1ff` (6 Punkte in Dreierpaaren). Im Dunkeln als sechs Lichtpunkte und helle Stachelkontur sichtbar.
- Köpfe und Fähigkeiten: links Schattenkegel (60°, r 520, 1,4 s); Mitte Biss-Hetzjagd (Ansturm in 3 Sprüngen, je Landeschatten r 150, 1,5 s); rechts Geheul (Schallring mit Lücke, 1,6 s); Schwanzhieb (Sektor 120° hinten, r 300, 1,2 s); Scheinbilder (Phase 2, einköpfige Schattenhunde); Laternen löschen (Phase 3, der Spieler entzündet sie durch 1,0 s Berührung).
- Echt gegen Schein: Der echte Hund hat drei Köpfe/sechs Augen, Landeschatten und Lebensbalken; Scheinbilder haben einen Kopf, matte Augen `#8fa0c8`, kein Flimmern; ein Treffer löst sie ohne Strafe auf.
- Sichtbudget: Dunkelheit und Scheinbilder nie gleichzeitig; in Phase 2 gibt es Scheinbilder bei Licht; in Phase 3 verschwinden die Scheinbilder, sobald 4 von 6 Laternen aus sind; die Dunkelheit steigt um 0,06 je gelöschter Laterne, höchstens bis 0,75 (art-director prüft). Warnungen immer ganz oben.
- Arena `thronsaal` 2400×1800: Mitte r 400 frei, Laternen `laterne-1..6` (r 24) bei (±620, 0), (±520, ±430), Säulen `saeule-1..4` (±900, ±380), Thron (0,−600) 240×120, Echo-Plätze `echo-platz-1..3`. Ergänzung (gebaut): Laternen-Zustand `lit`, löschen ohne zu entfernen, der Boss springt über Laternen.

**B6 Isvaldra, die Reifwitwe (A Kälte/Wärmekreise, B Eiswachstum Phase 3)**
- Alternativen „die Winterherrin“, „die Eisregentin“ (keine Treffer); meiden „Eiskönigin“ (Disney), „Ice Queen“ (Terraria, NetHack).
- Aussehen (r 56): Sie steht; schlankes Schulterpaar mit Kopf, gefrorene Schleppe (220 px, 10 Segmente) mit Eisspur, Krone aus 7 herabhängenden Eiszapfen, Eislanze als Zepter (90 px, Kristallspitze), Brustkristall als Kern. Keine Flügel, kein schwebender Torso.
- Palette: Kleid `#3a5470` (dunkel, Abstand zu Solvarael), Reif/Schleppe `#9cc4e0`, Krone `#cfe6f5`, Kern `#eaf6ff`, dunkle Kontur. Kein Cyan.
- Phasen: 1 kurze Schleppe, 3 Zapfen · 2 (60 %) volle Schleppe und Krone, Reif überzieht die Figur · 3 (25 %) halb mit dem Eisthron verschmolzen (fest, Teil der Arena).
- Ideen: Schleppenschlag (Sektor hinten, Eisspur), Zapfenregen (Zapfen bleiben 8 s als kleine Deckung), Lanzenstoß (Linie 40, 1,3 s), Wärmekreis-Frost (Kreis schrumpft, Warnring). Phase 3: Die Eisspur wird zu Eisblöcken (Warnung, Fluchtweg).

**B7 Morbarg, der Schimmelfürst (Variante B Pilzgarten)**
- „Pilzkönig“ meiden (Mushroom King, Guild Wars 2); Alternative „der Moderhut“ (ungeprüft).
- Aussehen (r 64): Von oben ein runder, getupfter Hut, am Rand 4 Klauenfüße und 2 Arme, zwei Augen unter dem Hutrand. Hut `#3d5a1e` (Rand `#2a3f16`), 9 Tupfen `#d8d890` (r 7–12), Lamellen `#2c2a14`, Augen `#e8e8b0`. Kein Rot, kein Lila.
- Tupfen als Vorwarnung: Ein einzelner Tupfen bedeutet einen Sporenwurf, alle Tupfen einen großen Angriff (die Bodenwarnung bleibt).
- Phasen: 1 Hut ganz · 2 Hut reißt, Sporen quellen · 3 Hut platzt in Lappen, Lamellen offen (Fenster).
- Garten: Ableger (r 30) mit gleicher Hutform reifen nach 6 s zur Giftwolke (Warnring), der Spieler kann sie zerstören.
- Ideen: Sporenwurf, Tupfenglühen (Sporenring), Pilzaussaat (Kreise 1,4 s), Sprungplumps mit Landeschatten.
- Giftwolken stumpf `#6a7a2a` mit dunkler Kontur, nie Limette; der Sporennebel ist die eine Sichteinschränkung.

**B8 Solvarael, der gefallene Erzengel (B Gnadenkegel, A Stelen Phase 2)**
- Aussehen (r 60): symmetrischer Kranz aus 3 Flügelpaaren (alle 60°), Schwert (120 px) in Blickrichtung, Licht von innen. Körper `#9ec5f0`, Federn `#cfe0f5`, Kern `#f0f6ff`, Goldlinien `#d8c070` nur als Rand, Kontur `#1c2a40`. Kaltes Licht vom Boden, kein Feuer.
- Phasen: 1 alle Paare offen · 2 Flügel als Kokon geschlossen (Stelen), sie öffnen sich nach Zerstörung aller 4 Stelen (verwundbar) · pro Phase fällt ein Paar, die Federn werden aschegrau `#4a4a5a` (nicht orange).
- Gnadenkegel: wandernder Lichtkreis r 220, blasses Silberblau (nie weiß), schützt vor dem Himmelssturz.
- Ideen: rotierende Lichtbalken aus den Flügelpaaren, Schwerterhagel (8 Kreise r 60), Federsturm (Fächer), Urteilskreis.
- Nicht die Figur aus Graywalkers: Purgatory.

**B9 Ferrumgor, der Maschinenkoloss (B Raumumbau, A Arme Phase 2)**
- Aussehen (r 80): genieteter Kasten-Rumpf (120×100), flacher Keil-Visier-Kopf mit breitem Sehschlitz, Kern als rechteckiges Fenster mit 3 Kühlrippen (kein Spiralkern). Arme ungleich: links riesig (150 px, 3 Stacheln an der Faust), rechts kürzer mit Kolben (110 px). Stahl `#2c3036`, Nieten/Platten `#8a7a3e` (kein Gold), Kern `#d4f0e0`.
- Die Arm-Schlitze glühen vor der Armsalve rot (nur Zusatz zur Bodenwarnung).
- Phasen: 1 ganz · 2 Arme abtrennbar (der Stumpf sprüht Funken) · 3 Rumpf offen, Kern überhitzt (Puls 4 Hz = Fenster), Dampf.
- Ideen: Armsalve, Kolbenwand, Fließband-Schub, Kernüberhitzung (Ring), Armwurf. Passt zur Arena unten.
- Nicht die Hearthstone-Figur „Mechwarper“.

**B10 Zerrovax, der Chaosfürst (A Remix, B zerbrochene Arena Phase 3/4)**
- Aussehen (r 72): längs geteilt – links die Kaltseite (Kobalt `#4d6bff`, Kristallkanten `#a9c0ff`), rechts die Glutseite (Magenta-Rose `#d63a8c`, dunkel `#5a1240`), Chaosnaht `#14101e` (6 px). Flügel ca. 300 px (nur Optik): links eckige Kristallfedern, rechts gezackte Rauchfedern. Der Heiligenschein-Ring (r 90) aus Blitzbögen in Kobalt/Magenta zeigt die aktive Seite. Abgrenzung zu B8: dunkel, zweifarbig, asymmetrisch.
- Signatur „Zugewandte Seite“: Der Boss dreht sich mit 40°/s zum Spieler. Die Kaltseite leiht Linien- und Raumeffekte (B2, B4, B6: Stromwand, Eislanze, Frostwand), die Glutseite Flächen und Wucht (B1, B3, B9: Fächer, Lavaausbruch, Kolbenwand). Ein Wechsel wird 1,0 s vorher im Ring angekündigt, höchstens alle 10 s. Phase 3 (50 %): Die Hälften tauschen (Naht reißt, Flügel kippen). Phase 4 (25 %): Die Naht bricht, beide Seiten wirken gleichzeitig („Verschmelzung“), dazu das Muster Rissregen. Phasen 100 / 75 / 50 / 25.

### Arena-Anforderungen B9/B10 (Raumbau T2 Teil 4b, gebaut)

**B9 Ferrumgor (Raumumbau zum Labyrinth, Arme in Phase 2)**
- Rechteck 2400×2000, Start (0, 760), Eckblöcke `ecke-nw/no/sw/so` (r 360) bei (±1200, ±1000), Mindestdurchgang 240 px.
- Der Boss steht auf der Schiene `schiene-n` (x −800…800, y −780). Ruhezustand ist ein freier Saal: Kolbenschlitze mit Gelb-Schwarz-Enden, Zahnräder an den Seitenwänden, stillstehende graue Fließbänder, 4 Geschütze `geschuetz-nw/no/sw/so` (spot bei (±900, ±760)), Dampfventile als Deko am Rumpf.
- Kolben (`slab`, Dicke 60, Ausfahren 0,8 s, Warnstreifen 120 breit):

| ID | ausgefahren (Mitte, Breite) | Ruhe | Anmerkung |
|---|---|---|---|
| `kolben-a1` | (−725, −380), 950 | West-Nische | Reihe A, Lücke Mitte 500 |
| `kolben-a2` | (725, −380), 950 | Ost-Nische | |
| `kolben-b` | (0, 40), 1400 | zweigeteilt, beidseitig | Reihe B, Lücken an beiden Enden à 500 |
| `kolben-c1` | (−725, 460), 950 | West-Nische | Reihe C, Lücke Mitte 500 |
| `kolben-c2` | (725, 460), 950 | Ost-Nische | |
| `kolben-q1..q4` | Querkolben 60×340 in den Gängen | Bodenschlitz | Phase 3, bilden Kammern |

- Die Enden sitzen 40 px in der Außenwand, die Gänge zwischen den Reihen sind 360 px breit; Pfad: Start → C Mitte → B Ende → A Mitte → Boss.
- Fließbänder `band-1` (0, −170) 1200×200 nach Ost, `band-2` (0, 250) 1200×200 nach West, höchstens 90 px/s.
- Arme: Marken `arm-l`/`arm-r` (±260, −780); abgetrennt werden sie zu festen Hindernissen (160×60).
- Risiken: Kolben dynamisch zeichnen (≤ 12 Rechtecke), Endzustand einmal backen; Wegfindung von Gegnern/Dienern (blockiert > 3 s → springen zum Spieler); Flood-Fill (32 px) in jedem Zustand.

**B10 Zerrovax (Remix, zerbrochene Arena in Phase 3/4)**
- Kreis 2400, rim 1100. Phase 1/2: geschlossene Platte, gedämpftes Mosaik der Bereiche, dunkle Bruchlinien (Deko) zeigen die späteren Fragmente.
- Ab Phase 3: Mitte `frag-0` (Kreis r 420, Böden B7/B8/B9 als Drittel) und 6 Keile `frag-1..6` à 60° (r 560…1100, Böden B1–B6; der Süd-Keil ist der Startkeil). Lücken 240 px; Keilbreite innen 320, bei R 800 560 px.
- Stege `steg-1..6` (Breite 260, radial) verbinden jeden Keil dauerhaft mit der Mitte.
- **Umsetzung über das vorhandene Hindernis-System (verbindlich):** Lückenbänder und Randring sind driftende Graben-Polygone (`chasm`); Fragmente und Stege sind die freie Fläche dazwischen. Kein eigener Begehbarkeits-Test.
- Drift: ±6° und ±60 px radial in 6 s, Lücken 240–400 px, Stege bleiben verbunden, höchstens 40 px/s, der Spieler wird mitgenommen.
- Fragment-Säume (6 px) in Kobalt oder Magenta-Rose, die in Phase 3 tauschen (nur Linie, keine neue Textur); Glutseiten-Angriffe bevorzugen Magenta-Fragmente, Kaltseiten-Angriffe Kobalt-Fragmente.
- Boss-Start (0,0), Spieler (0,780).
- Risiken: 7 Plattform-Texturen (ca. 700×700) als drawImage sind unkritisch; Flood-Fill im Ausgangszustand und in den Drift-Extremen; keine Angriffsform nur auf einem Keil, der schmaler als 320 px ist.

### Datenformat „Manöver als Daten“ (Vorschlag)
```js
G.maneuvers = {
  'pyr.beckenschmelze': {
    id: 'pyr.beckenschmelze', boss: 'pyrkarun', phases: [1, 2, 3],
    windup: 1.6,                                  // s, >= 1.0
    telegraph: { shape: 'circle', r: 150, at: 'spot:amboss-*' },
    effect:    { shape: 'circle', r: 130, kind: 'terrain', damage: 0 },   // muss in telegraph passen
    safe:      { type: 'outside', maxDist: 166 },
    recover:   0.8,
    window:    { mult: 1.0, dur: 0 },
    terrain:   [{ cmd: 'convert', target: 'amboss-*', to: 'lava', shape: { r: 130 }, warn: 1.6, revertAfter: 8, eject: true }],
    vision:    0,
    lethal:    false,
  },
};
G.maneuverChains = {
  'pyr.glutstoss': { phase: 1, steps: [{ m: 'pyr.glutfaecher', gapAfter: 0.5 }, { m: 'pyr.ansturm', gapAfter: 0 }] },
};
// Kartenweite Muster NICHT als eigenes Objekt, sondern im vorhandenen js/data/mapPatterns.js (Form wie Aeryx).
G.bossDefs = { pyrkarun: { r: 70, phases: [100, 60, 25], maneuvers: ['pyr.*'], chains: [/* … */], pattern: 'pyr.lavaflut' } };
```
Der Remix von B10 leiht Manöver per `id`, ohne Kopie.

**Automatische Prüfungen (Vorschlag `tests/maneuvers.test.html`):**
1. windup ≥ 1,0 s; Zonen r ≥ 300 und Muster ≥ 2,0 s.
2. Warnform ⊇ Wirkform (Rastervergleich).
3. Fluchtstrecke je Rasterpunkt (40 px) ≤ kleinster `speed` aus `classes.js` × (windup − 0,25), Pfad mit Hindernissen.
4. Kette: gapAfter ≥ 0,4 s, die nächste Warnung verdeckt nicht die sichere Zone der vorigen.
5. Gelände-Befehle: warn ≥ 1,2 s, eject, Flood-Fill nach jedem Befehl (Durchgänge ≥ 180, Bossarena ≥ 240).
6. Kein `invertControls`, `vision` ≤ 1 je Boss und Zeitpunkt.
7. Zähler: Warnflächen ≤ 36, Bodenzonen ≤ 24, Geschosse ≤ 256, höchstens ein Muster gleichzeitig.
8. `lethal: true` nur bei Mustern mit windup ≥ 2,0 s.

Zusätzlich: B4-Takt ohne Ton sichtbar.

### Gesamtblick (Silhouetten)

| # | Boss | Silhouette von oben | Hauptfarbe | Radius |
|---|---|---|---|---|
| 1 | Pyrkarun | länglicher Drache mit Schwanz, ab Phase 2 Flügel | Basalt / Magenta | 70 |
| 2 | Merduun | Kopf + lange S-Kette, Haarkranz | Tiefsee-Türkis `#1f5560` | 64 |
| 3 | Torgrund | Brocken-Figur, riesige Fäuste | Olivgrau `#34362c` | 72 |
| 4 | Voltharr | kompakte Rüstung, Zickzack-Hörner, Umhang | Indigo `#3e4a8c` | 56 |
| 5 | Umbrakhal | Kapsel, 3 Köpfe, Stachelkamm | fast schwarz `#1a1630` | 2×44 |
| 6 | Isvaldra | schlank, lange Schleppe, Zapfenkranz | Stahlblau `#3a5470` | 56 |
| 7 | Morbarg | runder getupfter Hut | Moorgrün `#3d5a1e` | 64 |
| 8 | Solvarael | 6-Flügel-Kranz + Schwert | Silberblau `#9ec5f0` | 60 |
| 9 | Ferrumgor | Rechteck-Rumpf, ungleiche Arme | Stahl `#2c3036` | 80 |
| 10 | Zerrovax | 2 asymmetrische Flügel, geteilt, Ring | Kobalt / Magenta-Rose | 72 |

Kritisch: B6 ↔ B8 (hell/blau) → Graustufen-Kontaktbogen (Helligkeitsabstand ≥ 15 %); B2 ↔ B3 (Türkis/Smaragd) und B3 ↔ B7 (grünlich) werden über die Silhouette getrennt.

### Nächste Schritte
1. Erledigt: Übernahme dieser Notiz in `docs/turm-bosse-ideen.md` (Steckbriefe B1/B3/B4, Skizzen, Entscheidungen) und `docs/turm.md` 6e (Beinamen).
2. Erledigt (T2 Teil 4b): Arenen B9/B10 sowie Nachträge B2 (Ruinenpfeiler), B3 (Risse/Sockel/Säulen), B5 (Laternen `lit`).
3. art-director: Graustufen-Kontaktbogen aller 10 Bosse und Farbprüfungen; balance-analyst: Schaden/Leben, Diener ×0,5.
4. Vor T4: volle Steckbriefe B2, B5–B10.
