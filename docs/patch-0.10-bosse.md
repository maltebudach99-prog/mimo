# Patch 0.10 – Dungeon „Versunkene Sonnenzitadelle“: Boss-Steckbriefe

Stand 01.01.2027, boss-designer (Nachtauftrag N4). **Alles sind Vorschläge**, nichts ist gebaut oder geändert. Werte sind grobe Startwerte für den balance-analyst.
Grundlagen: `Ausgaben/0.9-dungeon/bauplan-0.10.md`, `notizen.md`, Bilder b01–b09 (nur Vorlagen), `js/systems/bossKit.js`, `js/data/bosses.js`, `docs/welt-bosse-ideen.md`, `docs/turm-bosse-ideen.md`.

---

## 0. Gemeinsame Regeln für alle fünf Bosse

### 0.1 Fairness
- Jede Vorwarnung ist mindestens 1,0 s lang, bei Geländeänderungen mindestens 1,2 s.
- Fluchtregel mit der langsamsten Klasse (190 px/s, 0,25 s Reaktion): `Weg ≤ 190 · (Warnzeit − 0,25)`. Das sind bei 1,2 s 180 px, bei 1,4 s 218, bei 1,6 s 256, bei 1,8 s 294, bei 2,0 s 332, bei 2,5 s 427.
- Verlangsamt ein Boss selbst, muss die Folgewarnung mit 95 px/s gerechnet werden.
- Keine vertauschte Steuerung, keine Betäubung des Spielers, keine eingeschränkte Sicht auf Figur, Boss oder Warnungen.
- Warnform wie seit 0.5: dunkle Kontur, heller Innenrand, Rot. Im Spiel rund statt oval.

### 0.2 Schaden (Anteil am Höchstleben, Stufe 1, an der Rüstung vorbei)
| Klasse | Anteil | Beispiele |
|---|---|---|
| leicht | 18 % | Fächer, einzelne Splitter |
| mittel | 28 % | Kreise, Streifen, Kegel |
| schwer | 40 % | Rammstoß, Sprung, kartenweites Muster |
| Bodenfläche | 6 % je 0,5 s | Scherben, Nachhall |

- Höchstens ein Anteil-Treffer je 1,0 s, derselbe Angriff höchstens einmal je 3 s (wie heute bei den Turm-Bossen).
- Stufe 2–4: je +4 Prozentpunkte, Obergrenze 65 %. Ab Stufe 5 wachsen nur Leben und normaler Schaden.

### 0.3 Gegen „zu schnell tot und zu unbedrohlich“
1. **Phasenschutz** wie in 0.8: Die nächste Schwelle fällt erst, wenn der Hauptangriff der Phase einmal ganz gezeigt wurde.
2. **Neu, Mindestdauer je Phase (12 s):** Der Schutz hält zusätzlich so lange. Grund: Zwischen Einsteiger und sehr starkem Spieler liegt rund der Faktor 26. Ein einzelner Hauptangriff reicht da nicht.
3. **Kombos ab Phase 1**, nicht erst ab Phase 2.
4. **Kurze Pausen:** 1,2 s, dann 0,9 s, dann 0,7 s je Phase.
5. **Zieldauer:** Wächter 90–150 s, Aurelith 3–5 Minuten.

### 0.4 Schon besiegte Wächter (k = 0 bis 3)
- Leben × (1 + 0,12 · k), Schaden × (1 + 0,06 · k), Pause × (1 − 0,06 · k).
- Ab k = 2 kommt in jeder Phase eine Fähigkeit der nächsten Phase früher dazu. Den Baustein gibt es schon (`phasesFor` mit `e.encounter`, `bossKit.js:108`).
- Sichtbar machen: Jeder besiegte Wächter lässt auf den übrigen ein warmweißes Siegelzeichen leuchten. Ruftext: „Die Siegel wachen auf.“

### 0.5 Arena im Labyrinth
- Runde Arena, ein Eingang unten, 240 px breit. Gänge davor mindestens 220 px.
- Das Tor schließt erst, wenn die Figur 120 px in der Arena ist (Warnung 1,2 s). Niemand wird eingeklemmt, Begleiter und Verbündete kommen mit.
- Verfolger aus den Gängen bleiben draußen und gehen zurück.
- Der Boss verlässt die Arena nie. Sprünge, Stürme, Beute und Bodenzonen werden auf den Kreis begrenzt.
- Auftritt 2 s ohne Angriff. Der Boss steht mindestens 350 px vom Eingang.
- Tod oder Verlassen des Spiels: Arena zurück in den Ausgangszustand, Boss volles Leben.
- Randpfeile am Bildschirm zeigen auf sichere Stellen außerhalb des Bildes (wichtig auf 768 px Höhe).

### 0.6 Technische Funde, die vor D4 gelöst sein müssen
| Muss | Fund |
|---|---|
| Arena-Mitte und -Radius statt Weltmitte | `js/systems/bossKit.js:521` (`kept`) und `:2044-2046` (`overfly`) rechnen mit `sys.world.width / 2`. `:437-438` begrenzt nur auf den Weltrand. Die Boss-Skripte ebenso prüfen. |
| Dungeon-Zweig für Anteil-Schaden, Leben und Phasenschutz | `bossKit.js:175-193` und `:296-302` kennen nur Turm (`tFloor > 0`) und Hauptwelt (`def.world`). |
| Geländebefehle auf der Dungeon-Karte | `bossKit.js:1121` bricht ohne `obstacles.room` ab. |
| Zwei Boss-Körper | Das Kit führt genau einen Boss (`this.boss`). Betrifft die Spiegelzwillinge. |
| Frontschild gegen alle Quellen prüfen | `js/systems/combat.js:192` rechnet mit der Spielerposition. Verbündete, Begleiter und Dauerschaden vorher prüfen. |

---

## 1. Varkalon, der Torwächter

**Namenssuche:** kein Boss dieses Namens gefunden. Ähnlich: Varkas (Suikoden), Varkolyn (Soul Knight Prequel). Kein Markencheck.
**Bereich:** Tor-Flügel (Sandstein).
**Fantasie:** Er ist selbst das Tor. Am linken Arm trägt er einen Torflügel, am rechten einen Rammbock, und an ihm kommt nur vorbei, wer um ihn herumgeht.

### Aussehen
- **Umriss (b02):** breite Schultern mit zwei Steinblöcken, rechts der Rammbock nach vorn, links quer der Torflügel an einer sichtbaren Faust. Flügel dicker und breiter als im Bild.
- **Größe:** Trefferradius 66, gezeichnete Breite etwa 170 px (Spieler r 16, Pyrkarun r 70, Ferrumgor r 80).
- **Farben:** Stein `#a8906a`, Schatten `#6e5a42`, Kanten `#d2bd94`, Eisenbänder `#55504c`, Kontur `#1c1610`, Augen `#fff1dc`. Der Sandstein bleibt matt, damit er weder golden noch orange wirkt. **Vorschlag nach dem Look-Entwurf (01.01.2027):** Schiefergrau wie b02, Stein `#6f7690`, Blöcke `#8f96ae`, Kante `#c0c6d8`, weil Sandstein auf dem Torboden untergeht.
- **Animation:** Ruhe: schweres Atmen der Schultern. Ausholen: Rammbock fährt 30 px zurück, Staub an den Füßen. Treffer: Stauchung, Steinsplitter.
- **Phasen:** P2 Risse im Torflügel. P3 Flügel zerbrochen, Trümmer am Arm, er läuft vorgebeugt. Wechsel: Er rammt den Flügel in den Boden, alle vier Gitter rasseln, Ruf „Keiner geht durch!“.

### Signatur: das Tor vor der Brust
- Von vorn nur 25 % Schaden (Bogen 120 Grad). Er dreht langsam nach (1,2 rad/s), man muss ihn umlaufen.
- Drei Gitter in der Wand (links, oben, rechts). Lockt man den Rammstoß in ein Gitter, steckt er 3 s fest, Rücken offen, Schaden × 1,3.

### Fähigkeiten
| Fähigkeit | Was passiert | Warnung | Schaden | Konter / Weg | Phase | Baustein |
|---|---|---|---|---|---|---|
| Rammstoß | Sturm bis zur Wand, Streifen geht vom Rammbock aus | Streifen 150 breit, 1,4 s | schwer | seitlich, 91 px; vor ein Gitter locken | 1 | `charge` mit `ram`; neu: seitlicher Versatz |
| Torschlag | Schlag mit dem Flügel nach vorn | Kegel ±60 Grad, r 230, 1,2 s | mittel | hinter ihn, höchstens 170 px | 1 | Kegel wie `sweep`, nach vorn |
| Mauerbrocken | 4 Einschläge um die Figur, 2 bleiben 10 s als Block | Kreise r 80, 1,4 s | mittel | 96 px | 1 | `salvo` mit `cover` |
| Schildwall | Er pflanzt den Flügel ein: Querwand 8 s, schiebt danach 250 px vor | Streifen 420 × 90, 1,6 s | mittel | um das Ende laufen, 225 px | 2 | neu: schiebbare Wand (`terrain add` + Bewegung) |
| Torsturz | Sprung, Landung mit Druckstoß | Schatten r 160, 0,4 s folgen + 1,4 s | schwer | 176 px | 2 | `leap` |
| Flügelwurf | Die Bruchstücke fliegen als zwei Bumerangs | 2 Linien 60 breit, 1,4 s | mittel | zwischen die Linien, 46 px | 3 | Bumerang wie Voltharr |
| Doppelramme | Zwei Stürme, der zweite zielt neu | je 1,2 s | schwer | seitlich, 91 px | 3 | Kette aus `charge` |

**Stufe 5, Torschluss:** Zwei Torhälften fahren von links und rechts aufeinander zu, offen bleibt ein Spalt von 260 px. Warnung 2,5 s, Spalt höchstens 400 px entfernt.

### Phasen (100 / 65 / 30 %)
- **P1:** Schild, Rammstoß, Torschlag, Mauerbrocken. Hauptangriff Rammstoß.
- **P2 neu:** Schildwall, Torsturz, Muster Fallgitter. Hauptangriff Schildwall.
- **P3 neu:** Schild bricht. Kein Frontschutz mehr, Lauftempo × 1,35, Flügelwurf, Doppelramme. Hauptangriff Flügelwurf.

### Raum
- Radius 560, Bodenzeichen Gittertor, Prellblöcke am Rand (b08, ohne Siegelplätze).
- Er erschafft Brocken und Wände, der Rammstoß zerschmettert beide.
- Ende: verbogene Gitter, Trümmer, der halbe Torflügel liegt in der Mitte.

### Kombos und kartenweites Muster
- K1: Mauerbrocken → Rammstoß durch die Brocken (Pause 0,6 s).
- K2: Schildwall → Torsturz hinter die Wand (0,8 s).
- K3 (P3): Flügelwurf → Doppelramme (0,6 s).
- **Muster Fallgitter** (ab P2, alle 40 s): Gitterstreifen 200 breit mit 200 Abstand fallen über die ganze Arena, danach die Zwischenstreifen. Je 1,8 s Warnung, Weg höchstens 116 px.

### Fairness, Leistung, Belohnung, Aufwand
- **Fairness:** längster Weg 225 px bei 1,6 s (erlaubt 256). Wand und Brocken brauchen Flood-Fill, nie eine Tasche.
- **Leistung:** klein, höchstens 8 Warnungen und 6 Blöcke.
- **Belohnung:** Titel „Torbrecher“, Unikat-Idee „Riegel der Zitadelle“ (Schild-Thema).
- **Aufwand:** mittel. Neu: Versatz beim Sturm, schiebbare Wand.

**Abgleich:** Torgrund hat ringsum Panzer mit Zeitfenstern, Varkalon nur vorn und dauerhaft, das Fenster entsteht durch Position. Ymrak steckt in Eisblöcken fest, die er selbst wirft; Varkalon nur in festen Wandgittern. Der Lichtschildner hat den Frontschild klein, Varkalon macht ihn groß und lässt ihn zerbrechen.

---

## 2. Mortheos, der Glockenhüter

**Namenssuche:** kein Boss dieses Namens gefunden. **Im eigenen Spiel** klingt er wie Morvath (Knochenkönig), dessen Muster zudem „Totenglocke“ heißt, siehe Frage 1.
**Bereich:** Glocken-Flügel (Grünspan und Moos).
**Fantasie:** Ein gebeugter Hüter, der seine gesprungene Glocke an der Kette hinter sich herschleift. Jeder Schlag läutet die Halle.

### Aussehen
- **Umriss (b03):** Kapuze, breiter Umhang ab den Schultern, unten ausgefranst (nicht wie Haare oder Flammen). Kette zur runden Glocke mit Riss.
- **Größe:** Körper r 48, Glocke r 44 (als eigener Körper), zusammen etwa 200 px lang.
- **Farben:** Glocke `#4f8a78`, Glockenmitte `#9ab8a8`, Umhang `#34503a`, Moos `#5f7a44`, Rüstung `#7d9488`, Kontur `#101c16`. Gedeckt halten, damit nichts wie Verbündeten-Cyan wirkt.
- **Animation:** Ruhe: Glocke pendelt. Ausholen: Kette strafft sich, Glocke hebt sich (Schatten wächst). Treffer: Glocke zittert als Doppelkontur.
- **Phasen:** P2 Riss wird breiter. P3 die Glocke zerspringt in zwei Schalen, eine an jeder Hand. Wechsel: ein langer Schlag, Moos rieselt, Ruf „Hört ihr es läuten?“.

### Signatur: Hüter und Glocke sind zwei Orte
- Alle Klangringe gehen **von der Glocke** aus, nicht vom Boss. Man muss die Glocke im Auge behalten.
- Wirft er sie weg, ist er bis zum Zurückholen wehrlos: Schaden × 1,3.

### Fähigkeiten
| Fähigkeit | Was passiert | Warnung | Schaden | Konter / Weg | Phase | Baustein |
|---|---|---|---|---|---|---|
| Glockenschlag | Ring mit 4 Lücken (je mind. 140 px) läuft von der Glocke nach außen, 170 px/s | Ringband 70, 1,6 s | mittel | in eine Lücke, bei 400 px Abstand etwa 260 px in 3,9 s | 1 | `quake` mit frei wählbarer Quelle |
| Kettenschwung | Glocke schwingt einen Viertelkreis | Kegel ±55 Grad, r 300, 1,4 s | mittel | nach außen oder hinter ihn, höchstens 180 px | 1 | Kegelwarnung |
| Glockenwurf | Glocke fliegt auf die Figur, bleibt 5 s als Block, läutet beim Aufschlag einmal | Kreis r 120, 1,4 s | schwer | 136 px, dann den Hüter angreifen | 1 | neu: Wurfkörper an der Kette |
| Einholen | Kette reißt die Glocke zurück | Streifen 100 breit, 1,2 s | mittel | 66 px | 1 | `lash` |
| Glockensprung | Er springt zur liegenden Glocke, Stampfring | Kreis r 180, 1,5 s | schwer | 196 px | 2 | `leap` mit festem Ziel |
| Nachhall | Ringe prallen einmal an der Wand ab und laufen zurück | zweiter Ring als eigenes Band, 1,6 s | mittel | Lücken um 45 Grad versetzt | 2 | `quake` `second`, neu: nach innen |
| Schalenschlag | Er schlägt die zwei Schalen zusammen: Keil nach vorn, direkt danach Keile nach beiden Seiten | 2 × Kegel, 1,4 s + 1,2 s | mittel | erst zur Seite, dann vor ihn | 3 | Kegelwarnung |

**Stufe 5, Totengeläut der Zwillingsglocke:** Eine zweite, kleine Glocke läutet vom Rand. Ihr Ring startet 1,8 s nach dem ersten, sodass nie beide gleichzeitig an einer Stelle ankommen (Test).

### Phasen (100 / 65 / 30 %)
- **P1:** Glockenschlag, Kettenschwung, Glockenwurf, Einholen. Hauptangriff Glockenschlag.
- **P2 neu:** Glockensprung, Nachhall, Muster Großes Geläut. Hauptangriff Muster.
- **P3 neu:** Glocke zerspringt, Schalenschlag, Ringe doppelt und gegenläufig versetzt, Lauftempo × 1,3. Hauptangriff Schalenschlag.

### Raum
- Radius 560, vier gestürzte Steine auf den Diagonalen bei r 380 (b08), fest.
- Die geworfene Glocke ist ein Hindernis. Der Glockensprung schlägt Risse in den Boden (nur Bild).
- Ende: Glocke in Scherben, Risse vom Zentrum aus, die vier Steine stehen.

### Kombos und kartenweites Muster
- K1: Glockenwurf → Einholen (0,6 s).
- K2: Kettenschwung → Glockenschlag (0,8 s).
- K3 (P2+): Glockenwurf → Glockensprung → Glockenschlag (0,6 s / 0,8 s).
- **Muster Großes Geläut** (ab P2, alle 45 s): Die Glocke hängt in der Mitte, die ganze Arena wird getroffen **außer im Schallschatten** hinter den vier Steinen. Warnung 2,8 s mit hell gezeichneten Schatten. Längster Weg etwa 390 px (erlaubt 484).

### Fairness, Leistung, Belohnung, Aufwand
- **Fairness:** Ringlücken mindestens 140 px. Nie Muster und Ring gleichzeitig.
- **Leistung:** höchstens 4 Ringe, 4 Schatten.
- **Belohnung:** Titel „Glockenstummer“, Unikat-Idee „Klöppel des Hüters“.
- **Aufwand:** mittel. Neu: Wurfkörper an Kette, wählbare Ringquelle, Ring nach innen. Die Sichtschatten gibt es schon (Merduun, `w.sight`).

**Abgleich:** Am nächsten liegen Torgrunds Beben (Ring mit 3 Korridoren vom Boss) und Morvaths Totenglocke (3 Ringe von der Mitte). Abgrenzung: Die Quelle ist ein beweglicher Körper, die Ringe prallen ab, und beim großen Muster ist Deckung die Antwort statt einer Lücke. Voltharrs Bumerang kommt von selbst zurück, die Glocke bleibt liegen.

---

## 3. Thalvyr, der Kristallverschlinger

**Namenssuche:** kein Treffer. Ähnlich: Thalaam (Moonlighter 2), Thuvayn (Wildermyth).
**Bereich:** Kristall-Flügel (Eisblau).
**Fantasie:** Ein sechsbeiniges Urtier, das Kristalle frisst und sie als Panzer auf dem Rücken trägt. Wer ihm die Platten abschlägt, muss verhindern, dass es sie wieder verschlingt.

### Aussehen (b04 unverändert)
- **Umriss:** länglicher Rumpf, sechs Beine, sechs Kristallplatten in zwei Reihen, breites Zahnmaul vorn.
- **Größe:** Trefferradius 70, gezeichnet etwa 150 × 210 px.
- **Farben:** Rumpf `#3a5670`, Platten `#bfe0f4`, Glanzkante `#eef8ff`, Beine `#6c88a0`, Maul `#d5dde6`, Kontur `#0e1a28`.
- **Animation:** Ruhe: Beine tasten, Platten glitzern nacheinander. Ausholen: Er duckt sich, das Maul klafft. Treffer: die getroffene Platte blitzt und bekommt sichtbar Risse.
- **Phasen:** Je abgeschlagener Platte dunkler Rücken. P3 roher Rücken mit hellem Riss. Wechsel: Er brüllt, Kristalle brechen aus der Wand, Ruf „Er hat Hunger!“.

### Signatur: Sechs Platten, und er frisst sie zurück
- Jede Platte ist ein Teilziel (je etwa 7 % Bossleben). Solange sie sitzt, schützt sie ihre Seite (Schaden × 0,5 aus dieser Richtung).
- Eine abgeschlagene Platte bleibt als Kristall liegen. Er kriecht hin und frisst sie, die Platte wächst nach (höchstens 3-mal je Kampf).
- Zerschlägt man den Kristall vorher, beißt er ins Leere und liegt 3 s benommen (× 1,3).

### Fähigkeiten
| Fähigkeit | Was passiert | Warnung | Schaden | Konter / Weg | Phase | Baustein |
|---|---|---|---|---|---|---|
| Kristallmaul | Biss nach vorn | Kegel ±35 Grad, r 250, 1,2 s | schwer | zur Seite, höchstens 160 px | 1 | Kegelwarnung |
| Splitterregen | 5 Einschläge rund um ihn und auf die Figur | Kreise r 75, 1,4 s | mittel | 91 px | 1 | `salvo` |
| Fressgang | Er walzt zum nächsten Kristall | Streifen 180 breit, 1,6 s | mittel | 106 px, Kristall zerschlagen | 1 | `charge`; neu: Ziel ist ein Objekt |
| Schwanzschlag | Halbkreis hinter ihm | Sektor r 220, 1,2 s | mittel | nach vorn-seitlich, höchstens 180 px | 1 | `sweep` |
| Grabsprung | Er taucht ab und bricht unter der Figur hervor, lässt 3 Kristalle wachsen | Schatten r 140, 0,5 s folgen + 1,3 s | schwer | 156 px | 2 | `leap` mit `burrow` |
| Kristalladern | 3 Linien vom Boss, hinterlassen 6 s Scherben | Linien 70 breit, 1,5 s | mittel | 51 px | 2 | `ground` `web` |
| Panzerstoß | Alle noch sitzenden Platten schießen eine Linie ab. Mehr abgeschlagen heißt weniger Linien. | bis 6 Linien 60 breit, 1,6 s | mittel | zwischen die Linien, etwa 50 px | 3 | `fan` mit Zahl aus Teilzielen |

**Stufe 5, Kristallkäfig:** Ein Kranz aus Kristallen wächst um die Figur, eine Öffnung von 220 px bleibt immer. 1,8 s danach folgt das Kristallmaul auf die Mitte. Der Kranz zerbricht mit dem Biss.

### Phasen (100 / 65 / 30 %)
- **P1:** Platten, Maul, Splitterregen, Fressgang, Schwanzschlag. Hauptangriff Fressgang.
- **P2 neu:** Grabsprung, Kristalladern, Arenakristalle werden ebenfalls Futter. Hauptangriff Grabsprung.
- **P3 neu:** Panzerstoß, Muster Geodensturm, Tempo × 1,4, Doppelbiss. Hauptangriff Muster.

### Raum
- Radius 580, vier große Kristallgruppen am Rand (b08) als Deckung.
- Er frisst sie in P2 und P3 nacheinander auf und lässt durch den Grabsprung neue wachsen (höchstens 6 gleichzeitig).
- Ende: kahle Stümpfe, Scherbenfeld, die sechs Platten verstreut.

### Kombos und kartenweites Muster
- K1: Splitterregen → Kristallmaul (0,6 s).
- K2: Grabsprung → Schwanzschlag (0,8 s).
- K3 (P3): Kristalladern → Panzerstoß versetzt (1,0 s).
- **Muster Geodensturm** (P3, alle 40 s): Kristallfelder brechen in einem Sechseck-Raster auf, erst jedes zweite, dann die anderen. Je 2,0 s Warnung, Feld r 110, nächste sichere Stelle höchstens 180 px.

### Fairness, Leistung, Belohnung, Aufwand
- **Fairness:** Der Panzerstoß beginnt erst ab r 90, damit am Körper keine geschlossene Wand aus Linien entsteht. Höchstens 3-mal Nachwachsen, sonst hängt der Kampf bei schwachen Figuren.
- **Leistung:** mittel. Geodensturm höchstens 18 Kreise, Scherben gepoolt.
- **Belohnung:** Titel „Panzerknacker“, Unikat-Idee „Thalvyrs Schlundsplitter“.
- **Aufwand:** groß. Neu: richtungsgebundene Teilziele, Objekte als Bossziel.

**Abgleich:** Ferrumgor hat abwerfbare Arme als Teilziele (Baustein teilen), aber ohne Richtung und ohne Nachwachsen. Der Prismenhüter spiegelt Strahlen an Pfeilern; Thalvyr frisst Kristalle und nutzt keine Spiegel. Eisblau liegt nahe an Isvaldra, unterscheidet sich aber klar durch den breiten Tierumriss.

---

## 4. Die Spiegelzwillinge

**Namenssuche:** kein Boss dieses Namens gefunden (bekannte Zwillingsbosse heißen anders, etwa The Twins in Terraria). Eigennamen als Vorschlag für die Lebensbalken: **Selin** (Silber) und **Noct** (Nachtblau). Diese zwei Namen sind nicht geprüft.
**Bereich:** Spiegel-Flügel (Silber und Nachtblau).
**Fantasie:** Eine Fechterin und ihr Spiegelbild, verbunden durch einen Lichtfaden. Was die eine tut, geschieht auf der anderen Seite noch einmal.

### Aussehen
- **Umriss (b05):** je ein Kapuzenwesen mit einer Sichelklinge, spiegelverkehrt. Kapuzen weich (nicht wie Schilde), Umhang breit und unten ausgefranst.
- **Größe:** je r 36, gezeichnet etwa 100 × 150 px (zusammen so groß wie Varkalon).
- **Farben:** Silber `#cfd4dc`, Nachtblau `#2c3358`, Klingen `#eef0f6`, Faden `#fff0d8`, Kontur `#0d1020`. Der dunkle Zwilling braucht einen hellen Rand.
- **Animation:** Ruhe: gegengleiches Wiegen. Ausholen: Klinge blitzt. Treffer: Spiegelriss über den Körper.
- **Phasen:** P2 die Achse in der Arena dreht sich. Letzter Zwilling: heller Rand, zweite Klinge, halb Silber, halb Nachtblau. Ruf „Jetzt bin ich wir beide.“

### Signatur: die Spiegelachse
- Die Arena ist durch eine Lichtlinie geteilt (b08). Jeder Zwilling bleibt in seiner Hälfte.
- **Jede Warnung erscheint gespiegelt auch auf der anderen Seite.** Man liest also immer zwei Bilder.
- Die Achse selbst ist nur Boden und tut nichts. Der Faden zwischen den beiden trifft, sobald er hell und dick wird.
- Jeder hat eigenes Leben. Stirbt einer, erbt der andere dessen Angriffe.

### Fähigkeiten
| Fähigkeit | Was passiert | Warnung | Schaden | Konter / Weg | Phase | Baustein |
|---|---|---|---|---|---|---|
| Kreuzhieb | Beide schlagen über Kreuz | 2 Streifen 90 × 420 als X, 1,4 s | schwer | aus dem Schnittpunkt, höchstens 90 px | 1 | 2 × Rechteckwarnung |
| Spiegelsturz | Einer springt, der andere spiegelbildlich | 2 Schatten r 110, 1,4 s | mittel | 126 px | 1 | `leap`, neu: zweiter Körper |
| Sichelwurf | Klingen fliegen im Bogen hin und zurück | 2 Bogenbahnen 60 breit, 1,5 s | mittel | zwischen die Bahnen | 1 | Bumerang; neu: gebogene Bahn |
| Fadenschnitt | Der Faden spannt sich, beide laufen parallel 300 px | Band zwischen beiden, 1,8 s | mittel | außen um einen Zwilling, höchstens 240 px; Band höchstens 480 lang | 1 | neu: bewegte Linie |
| Platztausch | Beide tauschen die Seiten, die Laufwege schneiden | 2 Streifen 90 breit, 1,3 s | mittel | 61 px | 2 | `charge` × 2 |
| Spiegelklingen | Fächer von beiden Seiten, Linien verschränkt | 2 × 5 Linien, 1,6 s | leicht | in die Lücken (mind. 90 px) | 2 | `fan` |
| Scherbentanz (nur letzter) | 3 Teleporte hintereinander, je ein Rundschlag | je Kreis r 140, 1,2 s | mittel | 156 px | Letzter | `leap` mit kurzer Folge |

**Stufe 5, Nachbild:** Jeder dritte Kreuzhieb wiederholt sich 1,5 s später an der um 90 Grad gedrehten Stelle, mit eigener voller Warnung.

### Phasen (gemeinsames Leben 100 / 65 %, dazu „letzter Zwilling“)
- **P1:** Kreuzhieb, Spiegelsturz, Sichelwurf, Fadenschnitt. Hauptangriff Fadenschnitt.
- **P2 (65 %) neu:** Platztausch, Spiegelklingen, die Achse dreht sich um 90 Grad, Muster Spiegelbruch. Hauptangriff Muster.
- **Letzter Zwilling neu:** Phasenauftritt, Leben des Überlebenden mindestens auf 35 % seines Höchstwerts aufgefüllt, Tempo × 1,35, beide Klingen, Scherbentanz. Hauptangriff Scherbentanz.
- Das Auffüllen verhindert, dass Flächenschaden beide gleichzeitig erledigt und die Schlussphase ausfällt.

### Raum
- Radius 560, Bodenzeichen Sonne, Lichtachse.
- In P2 wachsen zwei Spiegelstelen auf der Achse (Deckung gegen Fächer). Platztausch zerschlägt sie.
- Ende: Achse erloschen, Bodenspiegel zersprungen, zwei Klingen gekreuzt in der Mitte.

### Kombos und kartenweites Muster
- K1: Spiegelsturz → Kreuzhieb (0,6 s).
- K2: Sichelwurf → Platztausch (0,8 s).
- K3: Fadenschnitt → Spiegelklingen (1,0 s).
- **Muster Spiegelbruch** (ab P2, alle 45 s): Zwei gegenüberliegende Viertel der Arena brechen, dann die anderen zwei. Je 2,5 s Warnung, längster Weg etwa 412 px (erlaubt 427).

### Fairness, Leistung, Belohnung, Aufwand
- **Fairness:** Nie mehr als zwei Angriffe gleichzeitig, und die zwei sind immer Spiegelbilder. Die zwei Körper dürfen keine eigenen Zeitpläne haben.
- **Leistung:** höchstens 14 Warnungen.
- **Belohnung:** Titel „Spiegelbrecher“, Unikat-Idee „Zwillingssichel“.
- **Aufwand:** groß. Neu: zweiter Boss-Körper im Kit. Empfehlung: Ein Skript führt beide, der zweite Körper ist ein fester Begleitkörper mit eigenem Balken, kein zweites Kit. Das nützt später auch Turm und Hauptwelten.

**Abgleich:** Umbrakhals Scheinbilder sterben mit einem Treffer, Vorgraths Klone wiederholen nur und sein Tausch ist ein Ortswechsel ohne Schaden. Die Zwillinge sind zwei vollwertige Körper mit Spiegelregel und Weg-Treffer beim Tausch. Die Portale des MIMO-Wächters lenken um, sie verdoppeln nicht.

---

## 5. Aurelith, die erloschene Sonne

**Namenssuche:** kein Boss mit exakt diesem Namen gefunden. Ähnlich: Aurelionite (Risk of Rain 2). Kein Markencheck.
**Bereich:** Mitte (Graublau mit warmweißem Licht).
**Fantasie:** Eine Sonne, die ausgegangen ist und es nicht wahrhaben will: eine schwarze Scheibe in einem steinernen Kranz mit Schwingen und zwei losen Händen.

### Aussehen (b06, b07)
- **Umriss:** schwarze Scheibe mit dünnem Lichtring, Kranz aus 12 Steinsegmenten, je vier Schwingenklingen, zwei Hände davor.
- **Größe:** Trefferradius 84 (Kern), gezeichnet etwa 300 × 260 px. Der größte Boss im Spiel.
- **Farben:** Stein `#7c8398`, Schatten `#3c4258`, Kante `#aab2c6`, Scheibe `#07070c`, Licht `#fff0d8`, Kontur `#12141f`.
- **Animation:** Ruhe: Kranz dreht sehr langsam, Hände schweben gegengleich. Ausholen: Lichtring wird dicker. Treffer: ein Segment ruckt.
- **Phasen:** P1 Kranz leuchtet auf. P2 Hände lösen sich weit. P3 Stein fast schwarz, nur Ring und Kanten hell. P4 Kranz zerbrochen, Segmente schweben getrennt, Licht fällt nach außen.
- **Auftritt:** Boden bricht auf, erst die Hände, dann der Kranz, Ring zündet zuletzt (2,5 s).
- **Ende:** Segmente fallen, der Ring verlischt, dann läuft warmweißes Licht an der Arenakante entlang.

### Signatur: die vier Siegel
- Vier Siegelplätze **schräg versetzt** (45, 135, 225, 315 Grad, r 460), unten bleibt der Eingang.
- Je Phase leuchtet ein Siegel auf, in P4 alle vier. 1,2 s darauf stehen zündet es (einmal je Phase):
  - **Tor:** Steinschild auf dem Platz, 6 s Deckung.
  - **Glocke:** bricht Aureliths laufenden Zusatzangriff ab.
  - **Kristall:** 8 s Schaden × 1,25.
  - **Spiegel:** Lichtstrahl trifft Aurelith, Kranz offen 4 s (× 1,3).
- So zahlt sich die ganze Reise aus, ohne die Wächter-Angriffe zu wiederholen. Die Siegel sind Vorteil, nie Pflicht, außer als Zuflucht beim Todesangriff.

### Fähigkeiten
| Fähigkeit | Was passiert | Warnung | Schaden | Konter / Weg | Phase | Baustein |
|---|---|---|---|---|---|---|
| Kranzwurf | Segmente fliegen ab und kehren zurück | 6 Linien 60 breit, 1,6 s | mittel | in die Lücken | 1 | `fan` + Rückweg |
| Sonnenring | Zwei Ringe nacheinander, abwechselnd innen und außen | Ringband 130, 1,5 s | mittel | höchstens 81 px aus dem Band | 1 | Ringwarnung |
| Aschesterne | 6 Einschläge um die Figur | Kreise r 75, 1,4 s | mittel | 91 px | 1 | `salvo` |
| Faustschlag | Eine Hand schlägt ein und steckt 2,5 s fest (Schaden an ihr zählt × 1,3) | Kreis r 140, 1,4 s | schwer | 156 px | 2 | neu: lose Glieder |
| Händeklatschen | Beide Hände schlagen von den Seiten zusammen | 2 Streifen 160 breit, 1,6 s | schwer | 96 px vor oder zurück | 2 | neu: lose Glieder |
| Wischer | Eine Hand fegt einen Halbkreis, räumt Steinschilde weg | Sektor r 360, 1,8 s | mittel | hinter die Scheibe oder hinaus, höchstens 280 px | 2 | Kegelwarnung |
| Schwarze Scheibe | Die Scheibe stürmt quer durch die Arena, dunkle Bodenspur 4 s | Streifen 200 breit, 1,6 s | schwer | 116 px | 3 | `charge` mit `trail` |
| Lichtfresser | Kreise am Boden werden schwarz und wachsen bis r 130 | Kreise, 2,0 s | mittel | 146 px | 3 | `salvo` |
| Strahlenuhr | Die acht Zacken des Bodenmusters zünden abwechselnd (gerade, dann ungerade), sie drehen sich nicht | 4 Keile 45 Grad, 1,8 s | schwer | in den Nachbarkeil, höchstens 276 px | 4 | Kegelwarnung |

**Todesangriff „Letztes Licht“** (nur P4, alle 40 s): Die ganze Arena wird getroffen, außer auf den vier Siegelplätzen (r 90). Warnung 3,5 s mit Totenkopf-Zeichen und Glockenklang. Längster Weg etwa 395 px (erlaubt 617). Startet nie neben anderen Warnungen oder wenn die Figur verlangsamt ist. Baustein `kill` vorhanden.

**Stufe 5, Sonnenmahl:** Aurelith zieht 3 s lang zur Mitte (60 px/s, immer langsamer als jede Figur), danach Stampfring r 260. Hinauslaufen reicht: bei 3,0 s Warnung bleiben netto rund 355 px.

### Phasen (100 / 75 / 50 / 25 %)
| Phase | Name | Neu | Hauptangriff |
|---|---|---|---|
| P1 | Der Kranz erwacht | Kranzwurf, Sonnenring, Aschesterne, erstes Siegel | Kranzwurf |
| P2 | Die Steinhände | Faustschlag, Klatschen, Wischer | Händeklatschen |
| P3 | Die Finsternis | Schwarze Scheibe, Lichtfresser, Muster Finsternis | Muster |
| P4 | Die letzte Sonne | Strahlenuhr, Todesangriff, alle vier Siegel, Scheibe frei beweglich | Strahlenuhr |

### Raum
- Radius 680, Bodenmuster Sonne mit acht Zacken (b09), vier Säulenstümpfe außerhalb des Rings (nur Schmuck).
- Fäuste hinterlassen Schutt (kurze Blöcke, höchstens 6), der Wischer und die Scheibe räumen ihn weg.
- In P3 wird nur der Boden dunkel. Figur, Gegner, Boss und Warnungen bleiben voll sichtbar.
- Ende: Licht in der Arena, Trümmer des Kranzes, die vier Siegel brennen ruhig.

### Kombos und kartenweites Muster
- K1: Aschesterne → Sonnenring (0,7 s).
- K2: Faustschlag → Faustschlag → Klatschen (0,5 s / 0,8 s).
- K3: Schwarze Scheibe → Kranzwurf vom neuen Ort (0,8 s).
- K4 (P4): Strahlenuhr → Sonnenring (1,0 s).
- **Muster Finsternis** (ab P3, alle 45 s): Sechs helle Kreise (r 110) sind sicher, der Rest wird nach 2,5 s getroffen. Danach verlöschen zwei, die übrigen vier gelten noch einmal (2,0 s). Längster Weg etwa 275 px im ersten und unter 330 px im zweiten Schlag (im Test nachrechnen).

### Fairness, Leistung, Belohnung, Aufwand
- **Fairness:** Höchstens eine Handfläche und ein Körperangriff gleichzeitig. Die Siegelplätze bleiben immer frei von Schutt.
- **Leistung:** größtes Risiko. Boss-Zeichnung vorbacken (Segmente und Schwingen als Bilder), Dunkelheit als eine Fläche, keine Verläufe je Bild.
- **Belohnung:** Titel „Bezwinger der Sonnenzitadelle“ (schon vorgesehen), beste Steinchance, Unikat-Idee „Splitter der erloschenen Sonne“.
- **Aufwand:** groß, der aufwendigste der fünf. Neu: lose Glieder, Siegelplätze.

**Abgleich:**
- **Solvarael** hat drehende Lichtbalken, einen wandernden Schutzkegel, Stelen und ein Urteil mit Kegeln. Aurelith hat deshalb keine drehenden Strahlen und keinen wandernden Schutz. Die Strahlenuhr steht fest, die sicheren Flächen sind Kreise und vom Spieler nutzbare Siegel.
- **Vorgrath** zerbricht die Arena, Aurelith lässt den Boden ganz.
- **Ferrumgor** wirft Arme ab, Aureliths Hände greifen nur vorübergehend an und kehren zurück.
- **Umbrakhal** macht Dunkelheit zum Sichtproblem mit Laternen, bei Aurelith ist sie nur die Bühne für ein Muster.

---

## 6. Bausteine

| Vorhanden in `bossKit` | Genutzt von |
|---|---|
| `charge` (mit `ram`, `trail`), `leap` (mit `burrow`, `target`) | Varkalon, Mortheos, Thalvyr, Zwillinge, Aurelith |
| `salvo` (mit `cover`), `fan`, `sweep`, `stomp`, `lash`, `ground` | alle |
| `quake` (Ring mit Lücken) | Mortheos |
| Sichtschatten `w.sight` | Mortheos |
| Kombo-Ketten, Phasenauftritt, Phasenschutz, `terrain`, Fenster, Todesangriff | alle |
| Teilziele (Ferrumgors Arme, im Skript prüfen) | Thalvyr, Aurelith |

| Neu (teilbar mit Turm und Welten) | Für |
|---|---|
| Arena-Objekt (Mitte, Radius) statt Weltmitte | alle |
| Dungeon-Werte für Anteil-Schaden, Stufen, Mindestdauer je Phase | alle |
| Frei wählbare Quelle und Richtung für Ringe | Mortheos |
| Körper an Kette bzw. loses Glied | Mortheos, Aurelith |
| Schiebbare Wand | Varkalon |
| Richtungsgebundene Teilziele, Objekt als Ziel | Thalvyr |
| Zweiter Boss-Körper | Zwillinge |
| Siegelplatz (Stehen zündet Wirkung) | Aurelith |

**Empfohlene Reihenfolge:** wie im Bauplan (D4 Varkalon und Mortheos, D5 Thalvyr und Zwillinge, D6 Aurelith). Die Arena-Umstellung und der Dungeon-Zweig gehören an den Anfang von D4. Boss-Daten am besten in eine eigene Datei, die `G.bossData` ergänzt. Vor jedem Spieltest mit beiden Messprofilen (Krieger 85, Waldläufer 136) die Kampfdauer messen.

---

## 7. Quellen und abgeleitete Grundsätze
| Quelle | Datum | Grundsatz daraus |
|---|---|---|
| [Kubodera: Designing for Difficulty – Readability in ARPGs](https://gamedeveloper.com/blogs/designing-for-difficulty-readability-in-arpgs) | 19.04.2022 | Ein Zeichen bedeutet immer dasselbe; Schaden passt zur gezeigten Gefahr; härter wird es durch Verkettung bekannter Muster |
| [Stout: Enemy Attacks and Telegraphing](https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing) | 02.09.2015 | Ausholen, Effekt und Klang zusammen ankündigen |
| [Stout: Boss Battle Design and Structure](https://www.gamedeveloper.com/design/boss-battle-design-and-structure) | 15.09.2010 | Aufbau, Steigerung, Wendepunkt, Schlussbild (Aureliths vier Phasen) |
| [Critpoints: Designing for Multiple Enemies](https://critpoints.net/2017/04/17/designing-for-multiple-enemies/) | 17.04.2017 | Zwei Gegner müssen verschiedenen Raum besetzen, Kombinationen ohne Ausweg verhindern |
| [TV Tropes: Dual Boss](https://tvtropes.org/pmwiki/pmwiki.php/Main/Dualboss) (Sammlung, nur Orientierung) | ohne Datum | Der Überlebende muss gefährlicher werden, sonst ist der Rest nur Aufräumen |

---

## 8. Fragen an den Nutzer – entschieden (Beschluss 01.01.2027: alle nach Empfehlung, Varkalon schiefergrau)

1. **Mortheos klingt wie Morvath, und beide haben Glocken.** Beschluss (nach Empfehlung): Name und Bilder behalten, die Mechanik ist klar getrennt. Morvaths Muster intern und im Ruftext (falls sichtbar) nicht mehr „Totenglocke“ nennen.
2. **Sollen Dungeon-Bosse Todesangriffe haben?** Beschluss (nach Empfehlung): nur Aurelith in Phase 4. So bleibt das Finale besonders, und bei drei Wiederbelebungen kostet nicht jeder Wächter schnell ein Leben.
3. **Darf jede Bossphase mindestens 12 s dauern, auch bei sehr starker Ausrüstung?** Beschluss (nach Empfehlung): ja. Sonst sieht ein starker Spieler die neuen Angriffe nie.
4. **Spiegelzwillinge: zwei Lebensbalken, und der Überlebende wird stärker (ohne Wiederbelebung)?** Beschluss (nach Empfehlung): ja, wie in Bild b05. Eine Pflicht, beide fast gleichzeitig zu besiegen, wäre für Klassen mit wenig Flächenschaden mühsam.
