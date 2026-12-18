# Turm-Bosse – Ideen-Runde 1 (boss-designer, 17.12.2026)

Nur Ideen zur Auswahl, noch keine Steckbriefe. Grundlage: Boss-Regeln (`docs/patch-0.6-plan.md`, Wunsch nach Spieltest B1), `docs/turm.md` 6c/6e.
Gelände: **Graben** = Lava/Wasser/Abgrund (nicht begehbar, Geschosse fliegen drüber), **fest** = Säule/Fels. Orange nur als Lava/Gefahr.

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
