# Waffen-Update 0.8: Monstergruppen – Entwurf (nur Vorschlag, nichts entschieden)

> **Überholt (26.12.2026).** Dieser Entwurf nutzt noch alte Namen (z. B. „Wildvolk“) und alte Zählungen. Gültig sind die Beschlüsse,
> Gruppen und Zählungen in `docs/patch-0.8-waffen-plan.md` (Abschnitte 0 und 2) und die Daten in `js/data/enemies.js` (GROUP_MEMBERS).

Stand 26.12.2026. Grundlage: `Ausgaben/waffen-idee/idee-nutzer-original.md` (Bonus „Schaden gegen <Gruppe>“), `befund-berater.md` (Punkt 5: 7 von 14 Boni sind Gruppenboni), Daten aus `js/data/enemies.js`, `worlds.js`, `tower.js`, Namen aus `js/data/lang/de.js`. Es wurde kein Spielcode geändert.

## 1. Gruppen

### Variante A – die sieben Wunschgruppen (Lücken in diese Gruppen gesteckt)
| Kürzel | Gruppe | Enthält (Vorschlag) |
|---|---|---|
| SCH | Schattenmonster | Schattenwolf, Dunkler Magier, Schattenassassine, alles aus Turm B5 (Nachtgewölbe) außer Sargschlepper |
| UNT | Untote | Skelette, Zombie, Nekromant, Vampir, Todesritter, Knochenkönig, Sargschlepper |
| BES | Bestien | Tiere, Insekten, Meereswesen, Schleime, Pilze, Pflanzen (Lücke „Schleime und Pflanzen“), Goblins, Orks, Trolle, Minotaurus (Lücke „Wildvolk“) |
| ELE | Elementarwesen | Feuer, Wasser, Erde, Blitz, Wind, Eis, dazu Maschinen (B9, Lücke; Metall als Erd-/Feuerkraft), Frosthexe/Schneehexe/Kettenmagier/Donnerschamane (Lücke „Magier/Hexen“, nach Element) |
| KRI | Kristallwesen | Kristallwächter, Kristallmutter, Splitterjäger, Scherbenkern, Schollenwächter |
| KOS | kosmische Wesen | Lichtwesen (B8, Lücke), Chaos/Riss (B10), Leerenpriester, MIMO-Wächter |
| DÄM | Dämonen | Feuerwichtel, Feuerdämon, Höllenhund, Dämonendrache, Skorvash, Pyrkarun |

### Variante B – empfohlen, 6 Gruppen (zusammengelegt)
| Kürzel | Gruppe | Inhalt gegenüber A |
|---|---|---|
| UN | Untote | wie UNT |
| SD | Schatten und Dämonen („Finsterwesen“) | SCH + DÄM zusammen (Dämonen kommen sonst nur in Vulkan, MIMO und B1 vor) |
| BE | Bestien | BES ohne das Wildvolk (also Tiere, Insekten, Meer, Schleime, Pilze, Pflanzen) |
| WV | Wildvolk | Goblins, Orks, Trolle, Minotaurus, Mahlsteinträger (eigene Gruppe, entspricht „Lücke Goblins/Orks/Trolle“) |
| EL | Elementar- und Kristallwesen | ELE + KRI zusammen (Kristallhöhlen haben sonst fast keine Kristallwesen, siehe 3) |
| KO | kosmische Wesen | wie KOS (Licht, Chaos, Leere, Tore) |

Möglichkeit C (nicht ausgearbeitet): WV in BE auflösen, dann nur 5 Gruppen. WV kommt in keinem Turmbereich vor (außer Mahlsteinträger), BE wäre aber überladen.

## 2. Zählung

Gezählt wird je Welt: die Gegnerliste der Welt, ihre Mini-Bosse und der Welt-Boss. Je Turmbereich: die vier Gegner der Liste, die Elite, der Mini-Boss, der Bereichs-Boss (7 Einträge). Beschworene erben die Gruppe des Beschwörers und werden nicht mitgezählt, Objekte haben keine Gruppe. Die geliehenen Reste im Turm (`borrowed` in `tower.js`, „bis T3/T4“) sind nicht gezählt.

### Welten
| Welt (Einträge) | A: SCH | UNT | BES | ELE | KRI | KOS | DÄM | B: UN | SD | BE | WV | EL | KO |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Verzauberter Wald (15) | 1 | 2 | 11 | 1 | 0 | 0 | 0 | 2 | 1 | 6 | 5 | 1 | 0 |
| Vulkanische Hölle (13) | 1 | 2 | 6 | 0 | 0 | 0 | 4 | 2 | 5 | 1 | 5 | 0 | 0 |
| Eisreich (12) | 1 | 4 | 4 | 3 | 0 | 0 | 0 | 4 | 1 | 1 | 3 | 3 | 0 |
| Schattenreich (13) | 3 | 6 | 3 | 0 | 0 | 1 | 0 | 6 | 3 | 2 | 1 | 0 | 1 |
| Kristallhöhlen (13) | 1 | 1 | 7 | 2 | 1 | 1 | 0 | 1 | 1 | 5 | 2 | 3 | 1 |
| Sturmgipfel (9) | 0 | 0 | 1 | 8 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 8 | 0 |
| MIMO-Dimension (23) | 1 | 3 | 7 | 7 | 0 | 2 | 3 | 3 | 4 | 3 | 4 | 7 | 2 |

### Turmbereiche (je 7 Einträge)
| Bereich | A: SCH | UNT | BES | ELE | KRI | KOS | DÄM | B: UN | SD | BE | WV | EL | KO |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B1 Halle der Glut | 0 | 0 | 1 | 4 | 0 | 0 | 2 | 0 | 2 | 1 | 0 | 4 | 0 |
| B2 Flutsaal | 0 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 5 | 0 | 2 | 0 |
| B3 Wurzelgewölbe | 0 | 0 | 3 | 4 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 4 | 0 |
| B4 Donnersaal | 0 | 0 | 1 | 6 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 6 | 0 |
| B5 Nachtgewölbe | 6 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 6 | 0 | 0 | 0 | 0 |
| B6 Frosthalle | 0 | 0 | 2 | 3 | 2 | 0 | 0 | 0 | 0 | 2 | 0 | 5 | 0 |
| B7 Sporenkeller | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 1 | 0 | 0 |
| B8 Sonnenempore | 0 | 0 | 1 | 0 | 0 | 6 | 0 | 0 | 0 | 1 | 0 | 0 | 6 |
| B9 Zahnradsaal | 0 | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | 0 |
| B10 Saal der Risse | 0 | 0 | 0 | 0 | 2 | 5 | 0 | 0 | 0 | 0 | 0 | 2 | 5 |
| Summe Turm (70) | 6 | 1 | 20 | 26 | 4 | 11 | 2 | 1 | 8 | 19 | 1 | 30 | 11 |

### Wie viele Gegner trifft eine Gruppe wirklich? (Nachtrag 26.12.2026, Schicht 2)
Die Tabellen oben zählen Gegner**arten**. Hier stehen die Anteile der wirklich erscheinenden Gegner in Prozent: je 300 Durchgänge mit der
echten Zusammenstellung (`WaveSystem.compose`/`composeFrom`, Gewichte und Kosten aus den Daten), Welten Welle 1–30, Turm alle 100 Ebenen.
Nicht enthalten: Beschworene, Abspaltungen und das Fußvolk im Turm (0.6.1). Durch Rundung ergibt die Summe nicht immer genau 100.

| Welt | A: SCH | UNT | BES | ELE | KRI | KOS | DÄM | B: UN | SD | BE | WV | EL | KO |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Verzauberter Wald | 8 | 11 | 81 | 0 | 0 | 0 | 0 | 11 | 8 | 48 | 33 | 0 | 0 |
| Vulkanische Hölle | 8 | 20 | 50 | 0 | 0 | 0 | 22 | 20 | 30 | 14 | 35 | 0 | 0 |
| Eisreich | 13 | 45 | 28 | 14 | 0 | 0 | 0 | 45 | 13 | 8 | 19 | 14 | 0 |
| Schattenreich | 24 | 56 | 17 | 0 | 0 | 3 | 0 | 56 | 24 | 16 | 0 | 0 | 3 |
| Kristallhöhlen | 8 | 3 | 71 | 14 | 1 | 3 | 0 | 3 | 8 | 65 | 6 | 15 | 3 |
| Sturmgipfel | 0 | 0 | 16 | 84 | 0 | 0 | 0 | 0 | 0 | 16 | 0 | 84 | 0 |
| MIMO-Dimension | 2 | 10 | 31 | 37 | 0 | 3 | 17 | 10 | 19 | 11 | 20 | 37 | 3 |
| B1 | 0 | 0 | 34 | 64 | 0 | 0 | 2 | 0 | 2 | 34 | 0 | 64 | 0 |
| B2 | 0 | 0 | 20 | 80 | 0 | 0 | 0 | 0 | 0 | 20 | 0 | 80 | 0 |
| B3 | 0 | 0 | 75 | 25 | 0 | 0 | 0 | 0 | 0 | 75 | 0 | 25 | 0 |
| B4 | 0 | 0 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 100 | 0 |
| B5 | 90 | 10 | 0 | 0 | 0 | 0 | 0 | 10 | 90 | 0 | 0 | 0 | 0 |
| B6 | 0 | 0 | 61 | 23 | 16 | 0 | 0 | 0 | 0 | 61 | 0 | 39 | 0 |
| B7 | 0 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 88 | 12 | 0 | 0 |
| B8 | 0 | 0 | 0 | 0 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 100 |
| B9 | 0 | 0 | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 100 | 0 |
| B10 | 0 | 0 | 0 | 0 | 69 | 31 | 0 | 0 | 0 | 0 | 0 | 69 | 31 |
| **Turm gesamt** | 6 | 1 | 28 | 39 | 11 | 15 | 0 | 1 | 6 | 27 | 1 | 49 | 15 |

Was das bedeutet:
- **Kosmische Wesen** machen in keiner Welt mehr als 4 % der Gegner aus. Der Bonus lohnt sich fast nur im Turm (B8 und B10). Das Ziel „in mindestens zwei Welten nützlich“ ist damit **auch in Variante B nicht erfüllt**.
- **Kristallwesen** (Variante A) sind selbst in den Kristallhöhlen nur rund 1 % oder weniger. Zusammenlegen mit Elementar (B) ist richtig.
- **Wildvolk** ist in Wald und Vulkan stark, im Turm aber fast nur in B7 zu finden. **Untote** sind im Turm nur in B5 vertreten.
- **Bosse** (Variante B): Welt-Bosse sind 4 × Elementar+Kristall (Wald, Eis, Kristall, Sturm), je 1 × Finster (Vulkan), Untote (Schatten), kosmisch (MIMO). Turm-Bosse sind 4 × Elementar+Kristall, je 2 × Finster, Bestien und kosmisch.
  Kein Welt-Boss ist Bestie oder Wildvolk, und Wildvolk hat auch keinen Turm-Boss. Gegen Bosse ist Elementar+Kristall klar der stärkste Gruppenbonus.
- Mögliche Auswege (nur Vorschlag): (a) „kosmisch“ als seltene Turm-Gruppe so lassen und im Spiel klar so nennen, (b) mehr Gegner der MIMO-Dimension als kosmisch zählen (sie kommen aber auch in anderen Welten vor),
  (c) kosmisch auflösen: Chaos und Leere zu Finster, Lichtwesen zu Elementar. Dann bleiben fünf Gruppen, jede in mindestens zwei Welten nützlich. Elementar würde dadurch noch größer.

### Bewertung
- Variante A: Dämonen treffen nur Vulkan, MIMO (dieselben Gegner) und 2 Einträge in B1 – praktisch eine Welt. Kristallwesen: in den Kristallhöhlen nur der Boss, sonst B6 und B10 (je 2). Untote sind im Turm fast nicht vorhanden (1 Eintrag, B5). Elementarwesen sind mit 26 von 70 Turm-Einträgen und im Sturmgipfel (8 von 9) übermächtig. B7 ist komplett Bestien.
- Variante B: Jede Gruppe kommt mit mehreren Arten in mindestens zwei Welten oder Bereichen vor; nach echten Gegnerzahlen ist „kosmisch“ in den Welten aber zu selten (siehe oben) (SD: 5 Welten + B1 + B5; EL: 6 Welten + 6 Bereiche; KO: Schatten, Kristall, MIMO, B8, B10; BE: alle Welten + 8 Bereiche; UN: alle Welten außer Sturmgipfel). Schwach bleiben WV (6 Welten, Turm nur 1) und UN (Turm nur 1). Ein Spieler mit Bonus „Untote“ ist im Turm also kaum im Vorteil – gewollt oder nicht, bitte entscheiden.
- Empfehlung: Variante B. Das senkt die Gruppenboni im Bonuspool von 7 auf 6 und hilft gegen das Problem aus befund-berater.md Punkt 5 (zu viele Gruppenboni, Waffen ohne passende Kombination).

## 3. Zweifelsfälle (offen für den Nutzer)
1. Kristallwesen: Die Kristallhöhlen haben nur den Kristallwächter als echtes Kristallwesen, die zehn Gegner der Welt sind Allerweltsmonster. Entweder KRI mit EL zusammenlegen (B) oder den Eisgolem zu KRI machen (A: dann 2 von 13).
2. Maschinen (Turm B9, 7 Einträge) zu Elementarwesen („Erde/Metall“) ist eine Notlösung. Alternative: „keine Gruppe“ (dann wirken dort nur Waffenkraft und Bossbonus).
3. Lichtwesen (B8) bei „kosmisch“: Nur wenn „kosmisch“ als „Himmel, Leere, Chaos, Tore“ verstanden wird. Alternative eigene Gruppe „Lichtwesen“ (nur B8, zu klein).
4. Menschen/Magier/Hexen: nicht als eigene Gruppe, sondern nach Element oder Schatten verteilt (Dunkler Magier → Schatten, Frosthexe → Eis, Kettenmagier, Donnerschamane, Portalmagier je nach Bereich). Alternative: Wildvolk in „Wildvolk und Menschen“ umbenennen und diese hier einsortieren (WV wüchse um 6 Einträge).
5. Grenzfälle Tier oder Geist: Blutfledermaus (Bestie, auch Untote denkbar), Schattenwolf (Schatten, auch Bestie), Eiswolf (Bestie, auch Elementar), Sirene und Merduun (Meer: Elementar oder Bestie), Aurivar (Bestie, B8), Nyxara (Schatten, auch Bestie oder Untote), Reifwitwe Isvaldra (Elementar, auch Bestie), Uralter Waldgeist (Elementar, auch Bestie), Donnerbulle (Elementar, auch Bestie), Frostriese Ymrak (Elementar, auch Wildvolk), Leerenpriester (kosmisch, auch Schatten).
6. Dämonen: Skorvash und Pyrkarun (B1) sind nur nach Stimmung Dämonen. Ohne sie hat B1 keinen Dämon.
7. Beschworene: Vorschlag „erben die Gruppe des Beschwörers“, sonst wären Ableger/Schwärme gegen Gruppenbonus immun. Objekte (Blitzstab, Hindernisse, Scheinbilder, Stelen, Arme) ohne Gruppe, sie bringen nichts und zählen nicht als Gegner der Welle. Der Chaosklon und das Scheinbild sind Köder, nie als Gruppe zählen.
8. Der Todesritter im Turm (`deathKnightTower`) und weitere Reste unter `borrowed` in `tower.js` zeigen noch alte Welt-Gegner (Todesritter, Schattenassassine, Leerenpriester, Blitzschmied …). **Geprüft (Schicht 2):** Alle zehn Bereiche haben eigene Gegner, Eliten, Mini-Bosse und Bosse, `planFloor` nimmt die geliehenen nur als Ersatz. Sie erscheinen also nicht mehr und gelten sonst nach ihrer Welt-Gruppe.
9. Damit alle Gruppen in Welten nutzbar sind: Sturmgipfel bietet in Variante B fast nur Elementar (8 von 9). Wer dort einen anderen Gruppenbonus wählt, hat keinen Vorteil. Gewollt?
10. Untote kommen im Turm fast nicht vor (nur Sargschlepper). Falls Untote dort wichtig sein sollen, müssten Gegner gezählt werden, das ist Spielcode-/Balance-Sache und hier nicht vorgeschlagen.

## 4. Vollständige Tabelle

Kategorie: normal (in-game auch fast/strong/ranged/magic/normal), Elite, Mini-Boss, Boss, beschworen, Objekt (`prop: true`). A = Variante A (Kürzel SCH UNT BES ELE KRI KOS DÄM), B = Variante B (UN SD BE WV EL KO). Welt: Wald, Vulkan, Eis, Schatten (Schattenreich), Kristall, Sturm, MIMO.

### Welt-Gegner (Grundspiel)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| slime | Schleim | normal | Wald, Kristall | BES | BE | Schleim: Naturwesen |
| smallSlime | Kleiner Schleim | beschworen | Teilung von Schleim | BES | BE | erbt vom Schleim |
| goblin | Goblin | normal | Wald, Vulkan, MIMO | BES | WV | Goblinoid |
| goblinArcher | Goblinbogenschütze | normal | Wald, Eis | BES | WV | Goblinoid |
| giantRat | Pestratte | normal | Wald, Kristall | BES | BE | Tier |
| bloodBat | Blutfledermaus | normal | Wald, Vulkan, Schatten | BES | BE | Tier (Zweifel: Untote) |
| poisonSpider | Giftspinne | normal | Wald, Kristall | BES | BE | Tier |
| harpy | Harpyie | normal | Wald, Eis, Kristall, MIMO | BES | BE | Fabeltier |
| shadowWolf | Schattenwolf | normal | Wald, Eis, Schatten | SCH | SD | Name und Aussehen Schatten |
| zombie | Zombie | normal | Wald, Eis, Schatten | UNT | UN | Untot |
| skeletonWarrior | Skelettkrieger | normal | Vulkan, Eis, Schatten | UNT | UN | Untot |
| skeletonArcher | Skelettschütze | normal | Eis, Schatten | UNT | UN | Untot |
| necromancer | Nekromant | normal | Schatten, MIMO | UNT | UN | Untotenmeister |
| vampire | Vampir | normal | Schatten, MIMO | UNT | UN | Untot |
| deathKnight | Todesritter | Elite | Wald, Vulkan, Eis, Kristall, MIMO | UNT | UN | Untot |
| fireImp | Feuerwichtel | normal | Vulkan, MIMO | DÄM | SD | Kleindämon |
| fireDemon | Feuerdämon | normal | Vulkan, MIMO | DÄM | SD | Dämon |
| hellhound | Höllenhund | normal | Vulkan, MIMO | DÄM | SD | Höllenwesen |
| orcBrute | Ork-Schläger | normal | Wald, Vulkan | BES | WV | Ork |
| iceGolem | Eisgolem | normal | Eis, Kristall, MIMO | ELE | EL | Eis |
| minotaur | Minotaurus | normal | Wald, Vulkan, Eis, Kristall, MIMO | BES | WV | Wildes Mischwesen (Zweifel: Dämon) |
| frostWitch | Frosthexe | normal | Eis, Kristall, MIMO | ELE | EL | Eis-Magierin |
| darkMage | Dunkler Magier | normal | Vulkan, Schatten, Kristall | SCH | SD | dunkle Magie |
| shadowAssassin | Schattenassassine | Elite (category elite) | Schatten, MIMO | SCH | SD | Schatten |
| voidPriest | Leerenpriester | Elite | Schatten, Kristall, MIMO | KOS | KO | Leere (Zweifel: Schatten) |

### Welt-Gegner (Sturmgipfel)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| sparkImp | Funkenwicht | normal | Sturm, MIMO | ELE | EL | Blitz |
| windSpirit | Windgeist | normal | Sturm, MIMO | ELE | EL | Wind |
| stormHarpy | Sturmharpyie | normal | Sturm, MIMO | BES | BE | Harpyie im Sturmgefieder |
| thunderShaman | Donnerschamane | normal | Sturm, MIMO | ELE | EL | Blitzmagier |
| stormGolem | Blitzgolem | normal | Sturm, MIMO | ELE | EL | Blitz |
| thunderCloud | Gewitterwolke | Elite | Sturm, MIMO | ELE | EL | Wetter |
| lightningRod | Blitzstab | Objekt | Sturm | – | – | Hindernis, keine Gruppe |

### Mini-Bosse der Welten
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| giantTroll | Riesentroll | Mini-Boss | Wald, Vulkan, Eis, Kristall, MIMO | BES | WV | Troll |
| spiderQueen | Spinnenkönigin | Mini-Boss | Wald, Schatten, Kristall, MIMO | BES | BE | Spinne |
| orcWarlord | Ork-Kriegsherr | Mini-Boss | Vulkan, Schatten, MIMO | BES | WV | Ork |
| cycloneWarden | Zyklonwächter | Mini-Boss | Sturm | ELE | EL | Wind |
| stormSmith | Blitzschmied | Mini-Boss | Sturm | ELE | EL | Blitz |

### Welt-Bosse
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| forestSpirit | Uralter Waldgeist | Boss | Wald | ELE | EL | Naturgeist (Zweifel: Bestie) |
| demonDragon | Dämonendrache | Boss | Vulkan | DÄM | SD | Name |
| frostGiant | Frostriese Ymrak | Boss | Eis | ELE | EL | Eis (Zweifel: Wildvolk) |
| boneKing | Knochenkönig Morvath | Boss | Schatten | UNT | UN | Untotenkönig |
| crystalWarden | Kristallwächter | Boss | Kristall | KRI | EL | Kristall |
| aeryx | Sturmfürst Aeryx | Boss | Sturm | ELE | EL | Sturm |
| mimoGuardian | MIMO-Wächter | Boss | MIMO | KOS | KO | Tor/Dimension |

### Turm B1 Halle der Glut (Feuer)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| fireSpider | Feuerspinne | normal | B1 | BES | BE | Spinne |
| spiderling | Glutspinnling | beschworen | B1 (von Feuerspinne) | BES | BE | erbt |
| flameWisp | Flammenwicht | normal | B1 | ELE | EL | Feuergeist |
| magmaSnail | Magmaschnecke | normal | B1 | ELE | EL | Magma |
| lavaGolem | Lavagolem | normal | B1 | ELE | EL | Lava |
| brandHueter | Brandhüter | Elite | B1 | ELE | EL | Feuerwächter |
| skorvash | Skorvash, der Rußläufer | Mini-Boss | B1 | DÄM | SD | Höllenwesen (Zweifel) |
| pyrkarun | Pyrkarun, der Aschedrache | Boss | B1 | DÄM | SD | Feuerdrache (Zweifel: ELE) |

### Turm B2 Flutsaal (Wasser)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| surfSpirit | Gischtbrecher | normal | B2 | ELE | EL | Wassergeist |
| siren | Sirene | normal | B2 | ELE | EL | Wassermagierin (Zweifel: Bestie) |
| deepStrangler | Tiefseeschlinger | normal | B2 | BES | BE | Meerestier |
| jellyShield | Nesselqualle | normal | B2 | BES | BE | Qualle |
| deepJelly | Tiefenqualle | beschworen | B2 (von Kelvorn) | BES | BE | erbt |
| muschelBrecher | Muschelbrecher | Elite | B2 | BES | BE | Meerestier |
| kelvorn | Kelvorn, der Tiefenangler | Mini-Boss | B2 | BES | BE | Fisch |
| merduun | Merduun, die Gezeitengorgone | Boss | B2 | BES | BE | Meeresungeheuer (Zweifel: ELE) |

### Turm B3 Wurzelgewölbe (Erde)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| rootGrabber | Dornenwürger | normal | B3 | BES | BE | Pflanze |
| stoneSlinger | Felswerfer | normal | B3 | ELE | EL | Erde |
| earthWarden | Felswächter | normal | B3 | ELE | EL | Erde |
| burrowWorm | Tunnelwurm | normal | B3 | BES | BE | Wurm |
| thornSprout | Keimling | beschworen | B3 (von Ylvara) | BES | BE | erbt |
| thornSeed | Wurzelsamen | Objekt | B3 | – | – | Hindernis |
| steinHirte | Steinhirte | Elite | B3 | ELE | EL | Erde |
| ylvara | Ylvara, die Dornenmutter | Mini-Boss | B3 | BES | BE | Pflanze |
| torgrund | Torgrund, der Erdtitan | Boss | B3 | ELE | EL | Erde |

### Turm B4 Donnersaal (Blitz)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| sparkChain | Blitzläufer | normal | B4 | ELE | EL | Blitz |
| thunderBull | Donnerbulle | normal | B4 | ELE | EL | Blitz (Zweifel: Bestie) |
| chainMage | Kettenmagier | normal | B4 | ELE | EL | Blitzmagier |
| cloudRider | Wolkenreiter | normal | B4 | ELE | EL | Wetter |
| polWaechter | Polwächter | Elite | B4 | ELE | EL | Magnet/Blitz |
| vrenn | Vrenn, der Zitteraal | Mini-Boss | B4 | BES | BE | Fisch |
| voltharr | Voltharr, der Donnergott | Boss | B4 | ELE | EL | Blitz |

### Turm B5 Nachtgewölbe (Schatten)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| mistStalker | Nebelschleicher | normal | B5 | SCH | SD | Schatten |
| portalMage | Portalmagier | normal | B5 | SCH | SD | Schattenmagier |
| voidling | Schattenling | beschworen | B5 (von Portalmagier) | SCH | SD | erbt |
| veilWarden | Schleierträger | normal | B5 | SCH | SD | Schatten |
| nightWhisper | Flüsterschatten | normal | B5 | SCH | SD | Schatten |
| sargSchlepper | Sargschlepper | Elite | B5 | UNT | UN | Sarg |
| nyxara | Nyxara, die Grabmotte | Mini-Boss | B5 | SCH | SD | Nachtmotte (Zweifel) |
| umbrakhal | Umbrakhal, der Nachthetzer | Boss | B5 | SCH | SD | Schatten |
| umbraEcho | Scheinbild | Objekt | B5 | – | – | Köder |

### Turm B6 Frosthalle (Eis)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| frostWolf | Eiswolf | normal | B6 | BES | BE | Wolf (Zweifel: ELE) |
| iceWitch | Schneehexe | normal | B6 | ELE | EL | Eis |
| frostGolem | Gletscherklotz | normal | B6 | ELE | EL | Eis |
| crystalMother | Kristallmutter | normal | B6 | KRI | EL | Kristall |
| iceShard | Eiskristall | Objekt | B6 | – | – | Hindernis |
| splitterJaeger | Splitterjäger | Elite | B6 | KRI | EL | Splitter |
| kaldrum | Kaldrum, der Eiszahn | Mini-Boss | B6 | BES | BE | Mammut |
| isvaldra | Isvaldra, die Reifwitwe | Boss | B6 | ELE | EL | Eis (Zweifel: Bestie) |

### Turm B7 Sporenkeller (Gift)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| swampViper | Sumpfnatter | normal | B7 | BES | BE | Schlange |
| webSpinner | Netzkriecher | normal | B7 | BES | BE | Spinne |
| sporeShroom | Sporenpilz | normal | B7 | BES | BE | Pilz (Pflanze) |
| plagueBlob | Seuchenklumpen | normal | B7 | BES | BE | Schleim |
| mahlsteinTraeger | Mahlsteinträger | Elite | B7 | BES | WV | humanoider Träger (Zweifel) |
| gresmol | Gresmol, der Fäulnisbalg | Mini-Boss | B7 | BES | BE | Kröte |
| morbarg | Morbarg, der Schimmelfürst | Boss | B7 | BES | BE | Pilz |
| moldSprout | Ableger | Objekt | B7 | – | – | Hindernis |

### Turm B8 Sonnenempore (Licht)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| lightWarden | Lichtschildner | normal | B8 | KOS | KO | Lichtwesen |
| skyLancer | Speerspringer | normal | B8 | KOS | KO | Lichtwesen |
| fallenAngel | Sturzengel | normal | B8 | KOS | KO | Engel |
| seraphOrb | Schimmerblase | normal | B8 | KOS | KO | Lichtwesen |
| glockenTraeger | Glockenträger | Elite | B8 | KOS | KO | Tempel |
| deathKnightTower | Todesritter (Turm) | Elite | B8 (nur Reste unter borrowed) | UNT | UN | wie Todesritter |
| aurivar | Aurivar, der Tempellöwe | Mini-Boss | B8 | BES | BE | Löwe (Zweifel: KOS) |
| solvarael | Solvarael, der gefallene Erzengel | Boss | B8 | KOS | KO | Erzengel |
| lightStele | Lichtstele | Objekt | B8 | – | – | Teilziel |

### Turm B9 Zahnradsaal (Maschinen)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| mineDrone | Minenleger | normal | B9 | ELE | EL | Maschine (Notlösung) |
| battleBot | Salvenbot | normal | B9 | ELE | EL | Maschine |
| gunTurret | Bolzenturm | normal | B9 | ELE | EL | Maschine |
| sawWarden | Sägeschreck | normal | B9 | ELE | EL | Maschine |
| kesselHeizer | Kesselheizer | Elite | B9 | ELE | EL | Maschine |
| tickwerk | Tickwerk, der Unruhkäfer | Mini-Boss | B9 | ELE | EL | Maschine |
| ferrumgor | Ferrumgor, der Maschinenkoloss | Boss | B9 | ELE | EL | Maschine |
| ferrumArm | Maschinenarm | Objekt | B9 | – | – | Teilziel |

### Turm B10 Saal der Risse (Chaos)
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| dimShard | Scherbenkern | normal | B10 | KRI | EL | Splitter |
| shardling | Scherbchen | beschworen | B10 (von Scherbenkern) | KRI | EL | erbt |
| changeling | Wechselbalg | normal | B10 | KOS | KO | Chaos |
| riftWalker | Risswandler | normal | B10 | KOS | KO | Riss |
| corrupted | Wirrseher | normal | B10 | KOS | KO | Chaos |
| schollenWaechter | Schollenwächter | Elite | B10 | KRI | EL | Felsscholle (Zweifel: ELE) |
| ysgrul | Ysgrul, der Rissrochen | Mini-Boss | B10 | KOS | KO | Riss |
| vorgrath | Vorgrath, der Chaosfürst | Boss | B10 | KOS | KO | Chaos |
| vorClone | Chaosklon | Objekt | B10 | – | – | Köder |

### Weitere Objekte
| Id | Name | Kategorie | Welt/Bereich | A | B | Begründung |
|---|---|---|---|---|---|---|
| soulSpark | Seelenfunke | Objekt | Schatten (Boss Morvath) | – | – | Hindernis, 1 Leben, keine Belohnung |

Anzahl Einträge: 128 (davon 9 Objekte, 6 Beschworene, 15 Elite [4 aus dem Grundspiel: Todesritter, Schattenassassine, Leerenpriester, Gewitterwolke], 15 Mini-Bosse, 17 Bosse, 66 normal).
Anmerkung: Bei den Welt-Zählungen oben ist „Elite“ nur eine Spawn-Kategorie (Schattenassassine, Leerenpriester, Gewitterwolke), sie zählen als Gegnerart der Welt.
