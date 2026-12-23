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
4. Erledigt (20.12.2026): volle Steckbriefe B2, B5–B10 → „Ideen-Runde 3“ unten. Offen: Freigabe Nutzer + 5 Entscheidungsfragen.

## Ideen-Runde 3 – volle Steckbriefe B2, B5–B10 (boss-designer, 20.12.2026)

Vom Berater eingetragen (gekürzt, Inhalt vollständig). **Status: Entwurf zur Freigabe durch den Nutzer** (zusammen mit B1/B3/B4).
Fluchtregel s ≤ 190·(windup − 0,25) px; unter Kälte (B6) 133 px/s, unter Versteinerung (B2) 76 px/s.
Fairness-Angaben: Fluchtstrecke / erlaubt (px).

### Steckbrief B2 Merduun, die Gezeitengorgone (Gezeiten + Versteinernder Blick)
Arena `wasserkuppel` (Bögen `wasser-1..4`, Ruinenpfeiler, `insel-*`, `gezeit-1..5` becomes water/rock, `strudel-1..4`).
**Aussehen (r 64):** Schlangenleib aus 12 Kreisen (~560 px), Oberkörper + Kopf, 9 Schlangenhaar-Strähnen. Leib `#1f5560`, Schuppen/Haar
`#4fa8a0`, Augen `#9fe8d0` (Mint, keine Limette), Kontur `#0b161c`. Lider reißen 0,6 s vor dem Blick auf. P2 Haar steht auf, Gischtkamm
(„Merduun ruft die Gezeiten!“); P3 Doppelköpfe, Doppelring-Augen („Die Flut kennt keine Gnade!“).
**Signatur Gezeiten (ab P2):** alle 14 s Flut ↔ Ebbe, 1,8 s Vorwarnung. Flut: Bögen + `gezeit-*` sind Wasser, Boss schwimmt/taucht (200 px/s).
Ebbe: Wasser in 1,5 s weg, Strudel bleiben als Sog-Löcher; Boss gestrandet 2,5 s (−60 % Tempo, +20 % Schaden = Fenster), dann gleitet/springt
er. Wer im zurückkehrenden Wasser steht, wird schadlos ausgeworfen. **Blick-Fels:** trifft der Blick `gezeit-2/3/4`, wird sie 14 s Fels
(Deckung), nie unter dem Spieler, höchstens 2 gleichzeitig, Gänge ≥ 240.
**Manöver:** Haarstich (3 Kreise r 90, 1,4 s; P3 zweite Reihe) · Wasserwalze (Streifen 180, 1,8 s, 420 px/s, schiebt 120 px; Pfeiler/Fels
teilen sie) · Versteinernder Blick (Kegel 50°/r 600, 2,0 s; nach 3 s im Kegel −60 % Tempo, kein Schaden, kein Erstarren) · Strudelsog
(Ring r 240, 1,6 s, Zug 60 px/s < 76) · Tauchangriff (Flut, Spur 2,0 s, Fenster 2,0 s) · Strandsprung (Ebbe, Schatten r 170, 2,0 s) ·
Zwillingsblick (P3) · Gischtnebel (Kann, ≤ 0,35, pausiert um jeden Blick).
**Kombos:** Sogfalle (Sog → Haarstich), Steinblick (Blick → ≥ 2 s → Walze), Tiefenjagd, Strandritt, P3 Zwillingsblick → Walze beidseitig.
**Muster Springflut** (ab P2, alle 50 s, „Hinter die Steine!“): Wasserwand 260 breit, 500 px/s über die Halle; sicher nur im Windschatten
hinter festen Hindernissen (in der Warnung hell eingezeichnet). P3 zwei Wellen von gegenüber.
**Phasen:** 100 % Stich, Walze, Blick, 1 Strudel · 65 % Gezeiten, Tauchen, Strandsprung, 4 Strudel, Springflut · 30 % Zwillingsblick,
Zyklus 10/10 s, ab 3. Ebbe kein Wasser mehr (Landkampf +15 %, Fenster 3,5 s).
**Fairness:** Stich 106/218, Walze 106/295 (versteinert 119), Blick 269/332, Tauchen 156/295, Strandsprung 186/332, Springflut ~410/522.
**Unikat:** „Gezeitenschuppe“, Titel „Flutbezwinger“. **Aufwand M–L.** Neu: N8 Sichtlinie/Windschatten, N9 Debuff-Pegel.

### Steckbrief B5 Umbrakhal, der Nachthetzer (Echo-Jagd, Laternen in P3)
Arena `thronsaal` (Thron, `laterne-1..6` lit, Säulen, `echo-platz-1..3`).
**Aussehen:** dreiköpfiger Hund (Kapsel 2× r 44), Stachelkamm, Stachelschwanz. Körper `#1a1630`, Kontur/Stacheln `#8fa0c8`, 6 Augen
`#c9d1ff` (nie rot). Köpfe: links Kegel, Mitte Biss, rechts Mondkreuz. Scheinbild: 60 % Größe, 1 Kopf, matte Augen, weicher Rand,
kein Lebensbalken. P2 „Umbrakhal spaltet seinen Schatten!“, P3 „Das Licht erlischt!“.
**Signatur Echo-Jagd:** P2 drei Scheinbilder (14 s, 1 Treffer löst auf); Echotausch (Platzwechsel, 1,2 s Warnung an beiden Orten);
**Licht entlarvt** (Scheinbild im Laternen- oder Mondlicht löst sich auf, echter Hund zeigt Kontur + Balken); Scheinbilder greifen mit an
(×0,6, ein Schein-Kegel gleichzeitig). P3: Boss löscht Laternen (Fenster 3 s), Dunkelheit +0,06 je Laterne (max 0,75), Spieler zündet
durch 1 s Berührung; ab 4 gelöschten keine Scheinbilder mehr – **Dunkelheit und Scheinbilder nie gleichzeitig.**
**Manöver:** Schattenkegel (60°/r 520, 1,4 s) · Hetzjagd (3 Sprünge, Schatten r 150 je 1,5 s, Fenster 1,8 s) · Mondkreuz (2 Balken 110×900,
1,6 s, Arme bleiben 3 s als Lichtfeld) · Schwanzhieb (120° hinten, 1,2 s) · Spaltung · Echotausch · Laternenlöschen · Schattenorbs (4, 140 px/s).
**Kombos:** Fang (Kegel → Kreuz), Hetze, Spiegelspiel (Spaltung → Tausch → Kegel-Fächer, Lücke ≥ 70°), Finsternis (Löschen → Orbs → Kreuz).
**Muster Neumond** (ab P1, alle 50 s, „Halte dich im Licht!“): Schachbrett 12 Felder 600×600, Hälfte schlägt nach 3,0 s zu; P3 brennende
Laternen sichere Inseln r 150; nie > 316 px bis zum Licht.
**Phasen:** 100 % drei Köpfe, Schwanz, Neumond · 65 % Scheinbilder, Tausch, Licht entlarvt · 30 % Laternen, Dunkelheit, Orbs.
**Fairness:** Kegel 189/218, Hetzjagd 166/237, Kreuz 100/237, Schwanz 155/180, Löschen 136/237, Neumond 316/522; Warnungen immer oben.
**Gebaut (T4 C1, 23.12.2026):** Warnzeiten für 95 px/s (Kegel r 480/2,1 s, Sprünge r 110/1,85 s, Neumond 4,2 s, Raster versetzt); Schein-Kegel nach dem echten;
P3 ohne Scheinbilder; Laterne anzünden = Fenster 2 s ×1,3.
**Unikat:** „Nachtfang“ (Amulett), Titel „Nachtbezwinger“. **Aufwand M–L.** Neu: N10 Mini-Entität (Scheinbild).

### Steckbrief B6 Isvaldra, die Reifwitwe (Kältepegel + Wärmekreise, Eiswuchs in P3)
Arena `frostthron` (Thron, `eisblock-1..6`, `waerme-platz-1..4` r 110, `eiswachstum-1..6`).
**Aussehen (r 56):** schlanke Gestalt, gefrorene Schleppe (220 px), Zapfenkrone, Eislanze, Brustkristall. **Kleid `#22344c`** (nicht
`#3a5470` = Bodenfarbe!), Kontur/Reif `#9cc4e0`, Krone `#cfe6f5`, Kern `#eaf6ff`. Wärmekreise Elfenbein `#f0e4c0` (nie Limette/Gold).
P2 volle Schleppe („Die Kälte kriecht heran!“), P3 mit dem Thron verschmolzen („Der Thron erwacht!“).
**Signatur Kälte (ab P2):** Kältepegel K steigt 2,5 %/s, Tempo −30 %·K (nie mehr, nie Betäubung), im Wärmekreis −15 %/s. Getrennt von den
Frostwolf-Stapeln. Alle Fluchtwerte mit 133 px/s gerechnet.
**Manöver:** Zapfenkranz (Umbau 23.12.2026 statt Zapfenfront: 1 Kreis r 60 auf dem Spieler + 4 Kreise r 60 auf Ring r 200, zufällig
gedreht, 1,4 s; immer ≥ 2 Auswege ≥ 90° auseinander, auch an Wand/Thron/Eisblöcken, mit 95 px/s nach 0,25 s erreichbar – sonst Ring
drehen, notfalls nur der Mittelkreis; höchstens 2 Zapfen bleiben 8 s als Mini-Deckung, nie einsperrend für Spieler und Begleiter; aus
jedem Ausweg ist die folgende Lanze noch ausweichbar. Abgelehnt: 1 + 6 Kreise auf 150 px; Lanzenfächer in P2 vorerst nicht) · Eislanze (Linie bis zum ersten Hindernis, 1,4 s; Block zerplatzt in
6 Splitterlinien, Spalt ≥ 75 px) · Frostnova (r 200, 2,0 s, K +20 %) · Schleppenschlag (160° hinten, Eisspur) · Thronteleport (1,6 s) ·
Wärmekreis-Frost (P2, 8 s, max 2, nie benachbart) · Eiswuchs (P3, neuer Block 14 s, max 4) · Doppellanze (P3).
**Kombos:** Zapfen → Lanze, Eisfalle (Eiswuchs → Lanze → Splitter), Frost → Nova auf den gefrorenen Kreis, P3 Doppellanze → Splitter → Nova.
**Muster Blizzard** (ab P2, alle 55 s / P3 40 s, „Zu den Wärmekreisen!“): 6 s, außerhalb der Kreise K ×4, bei vollem K leichter Tick, nie
Sofort-Tod, keine Sichtänderung.
**Phasen:** 100 % ohne Kälte · 60 % Kälte, Wärmekreise, Frost, Blizzard · 25 % fest am Thron, Eiswuchs, Doppellanze, Thron-Aura.
**Schadensfenster:** nach dem Blizzard 5 s ×1,5; P3 zusätzlich 2 s ×1,3 nach der Doppellanze.
**Fairness (133 px/s; Zapfenkranz mit 95 px/s):** Zapfen 76/109, Lanze 36/153, Nova 216/233 (engstes), Schleppe 146/153, Eiswuchs 136/206, Wärmekreis ≤ 700 px.
**Unikat:** „Reifkrone“, Titel „Winterbrecher“. **Aufwand M.** Neu: N9 (Kälte), N8 (Lanze stoppt), Block → Splitter.

### Steckbrief B7 Morbarg, der Schimmelfürst (Pilzgarten)
Arena `seuchenbecken` (Becken, Brücken, `pfuetze-1..4`, `fass-1..4`, `pilz-platz-1..6`).
**Aussehen (r 64):** runder, getupfter Pilzhut von oben, 4 Klauenfüße, 2 Arme mit Pilzfingern. Hut `#3d5a1e`, Tupfen `#d8d890`, Augen
`#e8e8b0`, Kontur `#c8d8b8`; Wolken stumpf `#6a7a2a` (nie Limette, kein Rot/Lila). Tupfen glimmen als Zusatz-Ansage. P2 Hut reißt
(„Morbarg treibt aus!“), P3 Hut platzt, Lamellen offen („Der Schimmel bricht auf!“).
**Signatur Pilzgarten:** Ableger (r 30, 60 Leben) mit sichtbarer Reife-Uhr (6 s) werden zur Giftwolke (r 150, 8 s, 2,0 s Warnring – seit 23.12.2026, vorher 1,2 s);
max 4 Ableger (P2/3: 6), max 3 Wolken; in einer Giftlache reifen sie in 3 s. Der Spieler plant Reihenfolge und Weg.
**Manöver:** Sporenwurf (wird Ableger) · Pilzaussaat (4–6) · Sporenstern (9 Linien, 1,6 s) · Sprungplumps (r 170, 2,0 s, Ableger-Ring,
Fenster 2 s) · Erntezeit (P2, alle reifen) · Giftlache (P2, Pfütze → Lache 12 s) · Aura-Atem (P3, r 260).
**Kombos:** Aussaat, Sprungsaat (Plumps → Stern), Ernte (Erntezeit → Plumps), P3 Aura → Stern.
**Muster Sporenwelle** (P3, alle 55 s): 5 Wolken r 200 driften auf Bahnen (≥ 400 px Abstand) mit 70 px/s, berührte Ableger reifen sofort.
**Phasen:** 100 % Garten (4) · 60 % 6 Ableger, Erntezeit, Lachen · 25 % Aura, Sporenwelle, Lamellen-Fenster 3 s ×1,5, Sporennebel (Kann, ≤ 0,3).
**Fairness:** Wurf 106/218, Plumps 186/332, Erntezeit 166/256, Aura 276/332, Wolkenreife 166/180.
**Unikat:** „Schimmelhut“, Titel „Sporenbezwinger“. **Aufwand M.** Neu: N10 (Ableger), N1 wachsend/wandernd.

### Steckbrief B8 Solvarael, der gefallene Erzengel (Gnadenkegel, Stelen in P2)
Arena `rundhalle` (Altäre, 4 Säulen, `lichtkegel-bahn` r 250, `stele-platz-1..4`).
**Aussehen (r 60):** Kranz aus 3 Flügelpaaren, runder Körper, Schwert, Licht von innen. Körper `#9ec5f0`, Federn `#cfe0f5`, Kern `#f0f6ff`,
Gold nur 1-px-Linien `#d8c070`, Kontur `#1c2a40`. P2 Kokon (`#7a9cc8`), P3 ein Paar abgefallen, Federn aschegrau `#4a4a5a`.
**Signatur Gnadenkegel:** Lichtkegel r 220 (Silberblau) wandert mit 75 px/s auf Kreisbahn; darin ×0,5 Schaden vom Boss, Himmelssturz
trifft dort nicht. Boss schwebt gegenüber (Abwägen Sicherheit ↔ Angriff).
**Manöver:** Lichtbalken (2,0 s stehen, dann 18°/s rotieren; P3 zwei) · Schwerterhagel (8 Kreise, Schwerter 6 s Deckung) · Federsturm
(12 Linien, 2 Salven) · Himmelssturz (Ring um den Kegel, 2,4 s, zerbricht Säulen) · Gnadenkranz (Kegelrand) · Urteilsstrahl (P2) ·
Stelenstrahl (P2) · Lichtschritt (P3, 3 Teleport-Stöße).
**Stelen (P2):** im Kokon unverwundbar bis 4 Stelen zerstört (Trümmer = Deckung), dann 8 s Fenster ×1,3 („Der Kokon zerbricht!“).
**Muster Urteil** (ab P2, alle 55 s, „Die Gnade ist vorbei!“): 5 sichere Kegel, Rest nach 3,4 s getroffen; **P3 Umkehr:** 2 s später
werden die Kegel getroffen.
**Phasen:** 100 % Kegel, Balken, Hagel, Federn, Sturz, Kranz · 65 % Kokon/Stelen, Urteil · 30 % Doppelbalken, Lichtschritt, Umkehr, Kegel r 180.
**Fairness:** Balken ≤ 188 px/s bei r ≤ 600, Hagel 76/218, Sturz 216/408, Kranz 86/256, Urteil max 450/598.
Hinweis: Himmelskrieger (B8-Gegner) hat schon Schritt-Teleport – Lichtschritt unterscheidet sich durch die 3er-Reihe.
**Gebaut (T4 C2, 23.12.2026):** Warnzeiten für 95 px/s (Balken 12°/s, Urteil 5,4 s, Umkehr 2,7 s, Kreise auf den Achsen bei r 700); Gnade gilt für jeden Schaden;
Trümmer statt Schwertern; Himmelssturz zerbricht höchstens 2 Säulen.
**Unikat:** „Seraphfeder“, Titel „Himmelsstürmer“. **Aufwand L.** N4, N6, Teilziele, Muster-Maske Umkehr.

### Steckbrief B9 Ferrumgor, der Maschinenkoloss (Raumumbau, Arme in P2)
Arena `zahnrad` (Schiene `schiene-n`, Kolben A/B/C + Querkolben, Bänder, 4 Geschütze, `arm-l/r`).
**Aussehen (r 80):** genieteter Kasten-Rumpf, Keil-Visier, rechteckiger Kern mit Kühlrippen, linker Riesenarm (Stachelfaust), rechter
Kolbenarm. Stahl `#2c3036`, Messing `#8a7a3e`, Kern `#d4f0e0` (nie Cyan), Kontur `#a0a6ae`. P2 Arme lösen sich („Ferrumgor wirft seine
Arme ab!“), P3 Kern überhitzt („Der Kern läuft heiß!“).
**Signatur Raumumbau:** Zustände L0 Saal · L1 Schiebetür (C) · L2 Serpentine (A+B+C) · L3 Kammern (+ höchstens **1** Querkolben, Pflicht).
Umbau 1,8 s Warnung, Bänder ≤ 45 px/s während Warnungen, Auswurf statt Einklemmen; Wände sind Deckung und Waffe.
**Manöver:** Armsalve · Kolbenschlag · Fließbandschub (P2 Richtungswechsel) · Geschützsalve (P1 2, P2 4) · Armwurf (P2, Arm bleibt als
Hindernis) · Serpentine · Stampfer (P3, von der Schiene, Fenster 3 s) · Dampfstoß (P3, Kern 3 s offen ×1,5).
**Muster Fließband-Raster** (ab P2, alle 55 s): Umbau zur Serpentine → Rasterfeuer 3 Salven durch die Gänge (Wände blocken) → Bänder 6 s.
**Phasen:** 100 % Salve, Kolben, Band, 2 Geschütze · 60 % Arme als Teilziele (je ~10 %), Armwurf, 4 Geschütze, Muster · 25 % frei auf dem
Boden (110 px/s), Kern, Dampfstoß, Umbau-Warnung 1,4 s.
**Fairness:** Kolben 76/295, Salve 61/218, Geschütz 36/180, Stampfer 256/408; Flood-Fill in jedem Zustand, Gänge ≥ 240.
**Gebaut (T4 D1, 23.12.2026):** Arme als Teilziele (je 8 % Bossleben), werden geworfen; Raster wechselt die Richtung (Nord, Seite, Süd); Bänder 45 px/s ohne Schaden.
**Unikat:** „Getriebeherz“, Titel „Zahnradbrecher“. **Aufwand L.** N5, N8, Kolben-Zustandsplan als Daten, Teilziele.

### Steckbrief B10 Vorgrath (früher Zerrovax), der Chaosfürst (Zugewandte Seite, zerbrochene Arena P3/P4)
Arena Kreis 2400 (ab P3 `frag-0`, `frag-1..6`, Stege 260, driftende Lücken ≤ 40 px/s, Spieler wird mitgenommen).
**Aussehen (r 72):** längs geteilt: links Kaltseite Kobalt `#4d6bff`/`#a9c0ff` mit Kristallflügel, rechts Glutseite Magenta-Rose
`#d63a8c`/`#5a1240` mit Rauchflügel, Naht `#14101e`, Blitzring r 90 in der Farbe der aktiven Seite. Kein Gold/Orange/Rot.
**Signatur Zugewandte Seite:** dreht sich mit 40°/s zum Spieler, wechselt höchstens alle 10 s die aktive Seite (Ring flackert 1 s vorher).
Kaltseite = Linien (Stromwand B4, Eislanze B6, Wasserwalze B2), Glutseite = Flächen (Glutfächer B1, Lavaausbruch B1, Steinsalve B3);
Manöver per `id` geliehen. **P3 tauschen die Seiten ihre Fähigkeiten** (Farbe bleibt), **P4 beide zugleich.**
**Manöver zusätzlich:** Riss-Linie (Abgrund 6 s, heilt) · Zeitriss (P2, Blase: Geschosse −50 %, auch eigene) · Platztausch mit Klon (P2) ·
Splitterhagel (P3, Bumerang) · Fragmentwurf (P3, bleibt 10 s als Deckung) · Verschmelzungsstoß (P4, ≥ 70° Lücke). Klone (P2): 2, ein
Treffer, wiederholen das letzte Remix-Manöver ×0,6 (N10).
**Muster Rissregen** (P4, alle 50 s, „Zur Mitte!“): Kollaps in 3 Ringen von außen nach innen (3,2 s / +1,8 / +1,8), Kern r < 300 sicher,
vom Rand 784 px in 4,1 s erreichbar.
**Phasen:** 100 % zwei Remix je Seite, Riss-Linie · 75 % Klone, Tausch, Zeitriss, dritte Remix · 50 % Arena zerbricht, Seitentausch,
Splitter, Fragmentwurf · 25 % Verschmelzung, Rissregen.
**Fairness:** alle Remix-Werte wie im Original, Riss-Linie 56/256, Fragmentwurf 186/332, Rissregen 316/560; Flood-Fill auch in Drift-Extremen.
**Gebaut (T4 E1, 23.12.2026):** Warnzeiten für 95 px/s (Rissregen 6,0/9,4/12,8 s); Bruchstücke ohne Drift; Riss-Linie als Schadensfläche (6 s); Splitterhagel als Fächer ohne
Rückweg; vor dem Verschmelzungsstoß Sprung zur Mitte; Randzerfall nicht gebaut.
**Unikat:** MIMO-Unikat „Chaoskrone“, Titel „Chaosbezwinger“. **Aufwand L.**

**Ergänzung 22.12.2026 – Randzerfall (Vorschlag boss-designer, Fluchtwege balance-analyst; Entscheidung Nutzer offen):**
- Kern bleibt immer: Mitte r 420, 6 Stege, Anker je Keil r 560…900. Nur 12 Randstücke (je halber Keil, 30°) r 900 → Kante bröckeln
  dauerhaft weg (bleiben Abgrund). In P2 (geschlossene Platte bis r 1170) liegt die Bruchnaht bei r 970 → überall Tiefe 200 px.
- Takt: P1 keiner · P2 alle 20 s, max 4 · P3 alle 16 s, max 8 · P4 alle 14 s, ab dem 2. zwei gleichzeitig (≥ 90° auseinander), max 10
  (≥ 66 % Fläche bleiben). Warnung **2,8 / 2,8 / 2,7 s** (balance-analyst: nötig verlangsamt (200 + 16) / 95 + 0,25 = 2,52 s; die
  ersten Werte 2,5/2,3/2,2 s reichten nur unverlangsamt). Erste Warnung 6 s nach Phasenauftritt; erstes Stück ≥ 600 px vom Spieler,
  3,0 s. Nie beide Hälften eines Keils vor P4, nie benachbart nacheinander, nie gezielt unter dem Spieler.
- Warnbild: Bruchnaht r 900/970 ab P1 sichtbar; Stück als Ringsektor (dunkle Kontur, heller Innenrand, Rot-Magenta-Schleier), Knacken,
  Krümel, 0,6 s Absinken; danach Abgrund mit kaltem Lichtrand. Riss-Linie (heilt) bleibt Kobalt.
- Auswurf (nie tödlich): auf nächsten sicheren Punkt (≥ 70 px von der Kante), Schaden min(6 % – Hardcore 8 % – max. LP, LP − 1),
  0,6 s unverwundbar, kein Treffer-Effekt (Dornen/Rache); zwei Auswürfe in 2 s = einmal Schaden. Begleiter mit; Gegner fallen (XP zählt),
  Drops an den Kernrand.
- Drift: Stücke hängen am Keil; Zerfall pausiert 4 s vor bis 3 s nach jeder Rissregen-Warnung; Fragmentwurf/Riss-Linie meiden Stücke in Warnung.
- Test: „alle 12 Stücke weg“ per Flood-Fill (r 12) in den Drift-Extremen; Stege 260, Anker ≥ 346 px breit → Gänge ≥ 180 bleiben.
- Offene Fragen: Auswurf nie tödlich? · erst Stufe 1 (max 10/12), Stufe 2 nach Spieltest? · Pause bei Rissregen/Phasenauftritt? ·
  Gegner fallen mit, Drops gerettet? · HUD-Ring mit 12 Segmenten (Kann)?

### Übersicht aller 10 Bosse
| # | Boss | Signatur | Phasen | Aufwand |
|---|---|---|---|---|
| B1 | Pyrkarun, Aschedrache | Schmelzzyklus: Amboss → Lava → Basaltblock → Schutt; Block im Ansturm betäubt den Boss | 100/60/25 | M–L |
| B2 | Merduun, Gezeitengorgone | Flut/Ebbe alle 14 s formen Raum und Boss; Blick versteinert Boden zu Deckung | 100/65/30 | M–L |
| B3 | Torgrund, Erdtitan | Panzer −70 %, Kern 4 s offen nach jedem Beben, Säulen geworfen, Risse | 100/60/30 | M |
| B4 | Voltharr, Donnergott | Taktschlag 0,6 s mit Spulennetz, Warnzeiten als Vielfache | 100/60/25 | S–M |
| B5 | Umbrakhal, Nachthetzer | Echo-Jagd: echter Hund unter Scheinbildern, Licht entlarvt; P3 Laternen | 100/65/30 | M–L |
| B6 | Isvaldra, Reifwitwe | Kältepegel + Wärmekreise; Lanze zerlegt Deckung, Eis wächst | 100/60/25 | M |
| B7 | Morbarg, Schimmelfürst | Pilzgarten: Ableger reifen sichtbar zur Giftwolke | 100/60/25 | M |
| B8 | Solvarael, Erzengel | wandernder Gnadenkegel schützt; P2 Stelen; P3 Urteil kehrt sich um | 100/65/30 | L |
| B9 | Ferrumgor, Maschinenkoloss | Raumumbau per Kolben/Bändern/Geschützen; Arme als Teilziele | 100/60/25 | L |
| B10 | Zerrovax, Chaosfürst | zugewandte Seite leiht Manöver 1–9; Arena zerbricht | 100/75/50/25 | L |

### Neue Bausteine (zusätzlich zu 1–8 und N1–N7)
N8 Sichtlinie/Windschatten (B2, B6, B9, B10) · N9 Debuff-Pegel (B2 Versteinerung max −60 %, B6 Kälte max −30 %) · N10 Mini-Entität mit
Zeitzünder (B5 Scheinbild, B7 Ableger, B10 Klon) · N11 Gelände-Zeitplan (B2, B6, B7, B9, B10) · N12 Muster-Masken in `mapPatterns.js`
(Schachbrett, Ringe, Umkehr, Windschatten, Raster) · Teilziele (B8 Stelen, B9 Arme).

### Vorschlag T4 in 5 Teilen (nach Bausteinen)
A = B1 + B3 + B4 · B = B2 + B6 + B7 (N9, N11, N8, N10-Ableger) · C = B5 + B8 (N10-Scheinbild, Dunkelheit, Teilziele, Rotation) ·
D = B9 (Raumumbau) · E = B10 (nutzt alles). Jeder Teil mit Leistungstest.

### Offene Entscheidungsfragen (Empfehlung boss-designer)
1. Namenstreffer: „Merduun“ ≈ Mor'duun (WoW), „Zerrovax“ ≈ Terrovax (Infinity Blade). Empf.: Zerrovax → „Vorgrath“, Merduun mit Reserve
   „Thalmerun“ bis zur Markenprüfung.
2. Kälte −30 % / Versteinerung −60 % im Hardcore-Turm ok? Empf.: ja (keine Betäubung, Fluchtwege damit gerechnet).
3. B5 Scheinbilder greifen mit an (×0,6)? Empf.: ja.
4. B8 Gnadenkegel ×0,5 + Umkehr in P3? Empf.: ja.
5. B6 in P3 fest am Thron (Abweichung von Regel 5)? Empf.: erlauben, der Raum bewegt sich.

### Offene Punkte für art-director / balance-analyst
B6-Kleid `#22344c` · B8-Silberblau gegen Marmor `#6a6e8c` (Graustufenbogen) · B3 Smaragd gegen Limette · Boss-Leben/-Schaden aller
Manöver, Diener ×0,5 · B2 `gezeit-1/5` nur 52 px neben Ruinenpfeilern · B9 Geschützsockel nach innen · B10 Spalt Mitte–Keil 140 px messen.

Quellen (Recherche boss-designer): gamedeveloper.com (Readability in ARPGs 2022; Psychonauts 2 modulare Manöver 2023; Boss Battle Design
2010), molbv.github.io Boss phases (2025), nex-3.com Hades II Legibility (2025), salt-and-steel Boss design, gamineai.com (Telegraph shape
language / Cast shadow vs telegraph, 2026); Namenssuche warcraft.wiki.gg (Mor'duun), infinityblade.fandom.com (Terrovax).

### Freigabe Nutzer (20.12.2026): „Ja, alles freigeben“
Alle 10 Steckbriefe (B1/B3/B4 aus Runde 2, B2/B5–B10 aus Runde 3) sind freigegeben und Grundlage für T4. Die 5 Empfehlungen gelten:
1. Zerrovax heißt ab jetzt **Vorgrath, der Chaosfürst**; Merduun bleibt (Reserve „Thalmerun“, Markenprüfung vor Steam).
2. Kälte −30 % (B6) und Versteinerung −60 % (B2) erlaubt – nie Betäubung, Fluchtwege damit gerechnet.
3. B5-Scheinbilder greifen mit an (×0,6).
4. B8 Gnadenkegel ×0,5 mit Umkehr in Phase 3.
5. B6 Isvaldra in Phase 3 fest am Thron (Ausnahme von Boss-Regel 5, der Raum bewegt sich).
T4 in 5 Teilen nach Bausteinen: A = B1+B3+B4, B = B2+B6+B7, C = B5+B8, D = B9, E = B10. Jeder Teil mit Leistungstest.

## T4 A1 – Vorschläge Eliten und Mini-Bosse B1/B3/B4 (boss-designer, 22.12.2026; Bau in T4 A2, **freigegeben 22.12.2026**, siehe unten)
**Befund Todesritter** (`enemies.js` deathKnight): Ansturm windup 0,7 s (< 1 s), Nahkampf 26 je 1,3 s mit aoe 50, Nova alle 8 s, keine Erholung → 58–78 % Schadensanteil in B8 (Profil C).
**Elite-Regeln (Vorschlag, Muss für neue Eliten):** E1 Elite-Takt 2,5 s Sperre nach jedem Schadensmanöver · E2 Erschöpfung 1,5 s offen (×1,25 Schaden) nach dem schwersten Manöver · E3 Nahkampf ≤ 1 Treffer je 2,0 s und ≤ 0,6 × Elite-Schaden, Hauptwirkung über Zonen/Gelände · E4 höchstens 1 Elite je Typ, 2 im Raum · E5 Sprints/Rammen windup ≥ 1,2 s, Direktschaden ≤ 28 (Rollen-Band 6d).
**Bot-Messung:** erlittener Schaden je Gegnertyp und Aktion; Ziel: kein Typ > 35 %, Eliten zusammen ≤ 45 %, kein Manöver > 40 % der Tode (Meldung ab 2 Klassen), Gegenprobe Raum mit/ohne Elite.
Alle Fluchtwege gegen 95 px/s (verlangsamt) gerechnet: 1,2 s → 90 px, 1,5 s → 119 px, 2,0 s → 166 px.

| Bereich | Elite | Mini-Boss (Phasen 100/50) |
|---|---|---|
| B1 Feuer | **Brandhüter** (Kohlenträger) (r 24, Träger mit Kohlenkorb): Kohlenwurf (2 Glutfelder r 60, 1,5 s), Kettenschwung (spin r 110, 1,5 s), Korbabwurf (Deckungsblock slag 9 s, danach 1,5 s Erschöpfung) | **Skorvash, der Rußläufer** (r 34, Salamander): Ruß-Sturm (Linie 80, 1,2 s, Glutspur; Rammen an Säule → 2 s betäubt, B5), Schwanzpeitsche r 100 1,5 s, Funkenregen (Reihe) · P2 Häutung (Nova 8), Glutsprung (Schatten r 80, friert 1,3 s – knapp, Rastertest), Glutnetz. Höchstens 2 Säulen zerfallen je Kampf. Keine Lava/Amboss (Pyrkarun) |
| B3 Erde | **Steinhirte** (Wallpflanzer) (r 24, Hirsch mit Wurzelgeweih): Wallpflanzer (3 Wurzelblöcke 8 s, 1,5 s, Auswurf), Keimsaat (3 Fessel-Samen, zerstörbar), Stampfen r 90 1,5 s | **Ylvara, die Dornenmutter** (r 38, Blattrosette mit Knospe; Signatur Wachstum): Samenmörser (3 Kapseln → Keimlinge, max. 4), Wurzelgriff, Rankenpeitsche · P2 Wurzelsprung (burrow, r 80), Bewuchs (3 Dornenfelder per convert, ≤ 6), Pollenwolke (Slow) |
| B4 Blitz | **Polwächter** (Magnetritter) (r 24, Hufeisen-Schultern; Pol-Wechsel Plus/Minus): Polsog (Kegel 35°, 1,5 s, Entladung r 90), Polstoß (r 120, Schub 200, 1,5 s), Magnetkette (link) – ersetzt die geliehene Gewitterwolke | **Vrenn, der Zitteraal** (r 30, 7 Glieder; P2 zweiter Kopf): Aal-Sturm (S-Kurve, 1,2 s, Spur), Schweifpeitsche (spin r 110), Funkenseen (3 × r 70) · P2 Kopftausch (zwei Stürme als Kombo, 0,5 s Abstand), Funken-Salve (Nova 10). Sturm an Spule endet ohne Betäubung. Fallback Starrkörper |

Offene Fragen an den Nutzer: Todesritter in B1/B3 durch die neuen Eliten ersetzen? Todesritter nachziehen (Ansturm ≥ 1,2 s, Nahkampf ≥ 2,0 s, Erschöpfung)? Zitteraal mit Gliedern oder Starrkörper?
Namenssuche (grob, 22.12.2026): keine Treffer für Skorvash, Kessarn, Oldrun, Ylvara, Brannoch. **Vrenn** (nachgeholt 22.12.2026): keine veröffentlichte Spielfigur; nur eine Forum-Rollenspielfigur („Vrenn the Spider“, MassiveCraft) und „Vren“ (Ratten-Schurke, Magic: The Gathering, andere Schreibweise) → Name bleibt.

**Freigabe Nutzer (22.12.2026):** Eliten und Mini-Bosse B1/B3/B4 für T4 A2 freigegeben, mit einer Änderung: **Eliten ohne Eigennamen**
(Brandhüter, Steinhirte, Polwächter), weil sie mehrfach je Ebene auftreten; die Beinamen in Klammern sind nur Arbeitstitel, kein Spieltext.
Mini-Boss-Namen bleiben (Skorvash, der Rußläufer · Ylvara, die Dornenmutter · Vrenn, der Zitteraal). Offene Fragen oben (Todesritter ersetzen/nachziehen,
Zitteraal mit Gliedern) beim Bau in A2 vorlegen.

## T4 B1 – Vorschläge Eliten und Mini-Bosse B2/B6/B7 (boss-designer, 22.12.2026; NUR Vorschlag, Bau in T4 B2 nach Freigabe)
Regeln E1–E5 wie oben; nur vorhandene Manöver-Arten (ground, salvo row/minion, charge, sweep, stomp, lash, leap, fan); keine Boss-Signatur
(Gezeiten/Blick-Fels, Kälte/Wärmekreise/Eiswuchs, Pilzgarten/Ableger). Fluchtwege gegen 95 px/s: 1,2 s → 90 px, 1,5 s → 119 px. Werte macht der balance-analyst.
- **B2 Elite „Muschelbrecher“ (Arbeitstitel):** r 24, Krebs mit großer Schere, Panzer Perlmutt `#e6dcc8`, Schere Korallrosa `#d98aa6`. Scherenzwick
  (schwach, E3) · Blasenfeld (ground point, 2× r 55, 1,5 s, langsam) · Seitensturm (charge, heavy, 70 px, 1,3 s → 1,5 s erschöpft) · optional
  Muschelschluss (vorn ×0,5 für 3 s, neuer Zustand).
- **B2 Mini-Boss Kelvorn, der Tiefenangler** (Raum `mittelsaeule`): r 34, Anglerfisch Indigo `#2c2a6e`, Köder warmweiß `#fff3c4`. P1 Köderblitz
  (ground r 70, 1,5 s), Schnapper (charge 80 px, 1,4 s, endet an der Säule ohne Betäubung), Tintenwolke (ground self r 120, nur langsam, keine Sicht);
  P2 Quallenschwarm (salvo row + minion max 3), Sogstoß (stomp + push), Doppel-Schnapper.
- **B6 Elite „Splitterjäger“:** r 24, Jäger mit Fellkapuze und Speer, Fell `#b8a99a`, Umhang Tannengrün `#2f6b5a`. Speerstich (E3) · Speerreihe
  (salvo row, 3 Linien, 1,5 s) · Splitterwurf (ground point 2× r 60, 1,5 s, nichts bleibt liegen) · Schneewall (heavy, cover 9 s mit reach → erschöpft).
- **B6 Mini-Boss Kaldrum, der Eiszahn** (Raum `saeulenhalle`): r 38, kleines Mammut, Fell Graublau `#6f7f9a`, Stoßzähne `#efe6cf`. P1 Stoßzahnsturm
  (charge 90 px, 1,4 s; endet er an einer Säule, fallen Zapfen als Zonen am Säulenfuß, keine Betäubung), Stampfen (stomp r 100, 1,5 s), Zapfenfall
  (ground 3× r 55); P2 Schneebrockensalve (salvo row 5), Doppelsturm (0,6 s Pause).
- **B7 Elite „Mahlsteinträger“:** r 24, Mühlstein auf dem Rücken `#9a9a8a`, Kittel Gelbgrün `#b8c43c` (gegen Giftzonen und Heil-Limette prüfen).
  Steinhieb (E3) · Mahlstaub (ground self, Giftring r 100 mit Lücke) · Staubspur (3 Lachen in einer Reihe) · Steinrolle (charge, heavy, 70 px, 1,4 s;
  Stein bleibt als Deckung, nur mit reach).
- **B7 Mini-Boss Gresmol, der Fäulnisbalg** (Raum `faessergewoelbe`): r 36, Riesenkröte Olivgelb `#8f9a3c`, Bauch `#d9d38a`, Augen `#8a5fb0`.
  P1 Platzsprung (leap r 80, 1,3 s – Rastertest wie Skorvash), Wälzen (charge 80 px), Gallespucken (fan 3, Lache am Einschlag); P2 Aufblähen
  (stomp r 120, 1,5 s – knapp über 119 px, ggf. kleiner), Gasblasen (drift, lifetime). Sprung/Wälzen zerbrechen Fässer (höchstens 3 Lachen je Kampf).
- **Namenssuche (Websuche, grob, keine Markenprüfung):** Kelvorn, Kaldrum, Gresmol ohne Treffer als Spielfigur (nächste: Kelvin/Battleborn,
  Kelvris/Pathfinder, Kelvren/Valdemar, Gremile/Kings of Hell). Reserve frei: Marvash, Thalwen, Quellmar.
- **Fragen an den Nutzer:** 1. Namen und Tiere so? 2. Muschelschluss (neuer Zustand) ja/nein? 3. Kaldrum an der Säule Zapfen (empfohlen) statt Betäubung?
  4. Giftlache des Mahlsteinträgers bis 8 s liegen lassen oder nur Einschlag? 5. Gresmol zerbricht Fässer (Raum-Interaktion) ja/nein?

## T4 C3 – Vorschläge Eliten und Mini-Bosse B5/B8 (boss-designer, 23.12.2026; Bau in T4 C3 nach Nachtauftrag Abschnitt 3, Bestätigung des Nutzers offen)
Regeln E1–E5 wie oben, nur vorhandene Manöver-Arten, keine Boss-Signatur. Fluchtweg: Bedarf / möglich gegen 95 px/s abzüglich 0,25 s.
- **B5 Elite „Sargschlepper“** (r 24, 90): gebeugt, langer Sargdeckel; Körper `#b8a8d0`, Deckel `#6a4a7a`, Kontur `#f0e8ff`. Grabstaub (self r 90, 1,5 s;
  106/119) · Knochenreihe (row 3× r 40, Abstand 80, 1,5 s) · Sargstoß (charge heavy, 1,4 s, 480 px/s, 0,5 s → erschöpft).
- **B5 Mini Nyxara, die Grabmotte** (r 36, `thronvorsaal`, `nyx.`): Körper `#7a55b8`, Flügel `#b89ae0`, Kontur `#e8e0ff`. P1 Sturzflug (charge 90 px, 1,4 s; an der
  Säule 3 Staubzonen r 55, Ring 95), Flügelhieb (sweep half 80, r 100, 1,5 s), Staubfall (3× r 55); P2 Schuppenfächer (7 Linien, 120°), Flattersprung
  (r 80, follow 0,5, freeze 1,3 – 96/99 knapp, Rastertest), Staubwolke (r 70, wandert, nur langsam). Kette P2 Staubfall → Flügelhieb.
- **B8 Elite „Glockenträger“** (r 24, 90): Glocke auf dem Rücken; Körper `#4a2a55`, Glocke `#d8d0c0`, Kontur `#12142a`. Glockenschlag (self r 90, 1,5 s, Stoß 150) ·
  Scherbenwurf (2× r 55, 1,5 s) · Glockenramme (wie Sargstoß).
- **B8 Mini Aurivar, der Tempellöwe** (r 38, `rundtempel`, `aur.`): Körper `#2f3358`, Mähne `#e8e4d8`, Akzent `#8a5fb0`, Kontur `#101226`. P1 Ansturm (90 px, 1,4 s; am Altar
  4 Splitter r 50, Ring 150), Schweifschlag (wie Flügelhieb), Krallenspur (Reihe 5× r 50, 1,5 s); P2 Prankensprung (wie Flattersprung), Doppelpranke
  (lash 2×, 40°, 380 × 70, 1,4 s), Mähnenbrüllen (stomp r 100, 1,5 s). Ketten: Krallenspur → Schweifschlag; P2 Ansturm → Ansturm.
- Minis: Phasen 100/50, MINI_INTRO, range [200, 400], pause 1,4 / 1,2, taken 1 / 1,1. Prüfen: ram.tag an rechteckigen Altären, Ring 150 frei.
- Namen (grobe Websuche, keine Markenprüfung): Nyxara – nur Fan-Figuren (Reserve Morvek); Aurivar – kein Treffer (Reserve Caldrion).

## T4 D/E – Vorschläge Eliten und Mini-Bosse B9/B10 (boss-designer, 23.12.2026; Bau mit T4 D2 bzw. E2, Bestätigung des Nutzers offen)
Elite-Basis (beide): r 24, speed 90, hp 390, damage 16, Nahkampf/Spawn/Belohnung wie `glockenTraeger`; Ramme 1,4 s, 480 px/s, 0,5 s, heavy, Abklingzeit 11; Zonen warn 1,5 s.
- **B9 Elite „Kesselheizer“:** Kessel auf dem Rücken, zwei Rohrstutzen; Körper `#b8c0c8`, Kontur `#f0f4f8`, dunkel `#050607`, Akzent `#d8d070`. Überdruck (self r 90, 0,6) ·
  Nietenreihe (row 3× r 40, Abstand 80, 0,6) · Kesselramme.
- **B9 Mini Tickwerk, der Unruhkäfer** (r 34, `zahnradring`, `tick.`): ovaler Panzer, Aufziehschlüssel, sechs Beine; Körper `#c8b870`, Kontur `#fff4c8`, dunkel `#141208`, Akzent `#d4f0e0`.
  P1 Aufziehsturm (charge 90 px, ×1,4; ram `zahnblock-`, 4 Zonen r 45, Ring 140), Scherenschnitt (sweep half 80, r 100), Nietenwurf (3× r 55); P2 Federsprung (r 80,
  0,5 + 1,35 s), Zeigerschlag (lash 2×, 40°, 380 × 70), Ticken (stomp r 95). Ketten: Nietenwurf → Scherenschnitt; P2 Aufziehsturm ×2.
- **B10 Elite „Schollenwächter“:** sechseckige Bodenplatte als Rückenschild; Körper `#a9c0ff`, Kontur `#f0f4ff`, dunkel `#0b0b12`, Akzent `#d63a8c` (einfarbig, nicht längs geteilt).
  Schollenschlag (self r 90) · Bruchspur (row 3× r 40) · Schollenramme (endet am Abgrund).
- **B10 Mini Ysgrul, der Rissrochen** (r 36, `mittelRiss`, `ysg.`): Rautenflügel, Stachelschwanz; Körper `#e88ab8`, Kontur `#ffe4f2`, dunkel `#1a0c16`, Akzent `#a9c0ff`. P1 Gleitstoß (wie
  Aufziehsturm, ram `splitter-`), Schwanzfeger, Rissfunken; P2 Gleitsprung, Stachelfächer (5 Linien, 100°), Flügelschlag (r 95). Ketten: Rissfunken → Schwanzfeger; P2 Gleitstoß ×2.
- Prüfen: Abgründe nie als ram-Ziel; Sprunglandung nie im Abgrund, auch neben bröckelnden Kanten. Beide: Phasen 100/50, spawn [0, -350], range [200, 400], pause 1,4/1,2.
- Namen (grobe Websuche): Tickwerk – kein Treffer (Reserve Rasselzahn); Ysgrul – kein Treffer (Reserve Vhaskel).
