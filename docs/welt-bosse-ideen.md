# Welt-Bosse 0.7 – beschlossene Steckbriefe (Ideen-Runde 1 vom 19.12.2026)

> Übernommen am 23.12.2026 aus `Ausgaben/welt-bosse-ideen-2026-12-19.md` (nur Text; die Bild-Vorlagen bleiben in `Ausgaben/0.7-bosse/`
> und kommen nie ins Repository). **Verbindlich für die Welt-Bosse in 0.7** – bei Widerspruch zu `docs/patch-0.7-plan.md` gilt diese Datei.
> - **W-Nummern:** Hier ist W1–W7 die Weltreihenfolge (W1 Waldgeist … W7 MIMO-Wächter). Im Plan haben die Welt-Etappen eigene Nummern –
>   deshalb immer den Bossnamen dazuschreiben.
> - **Zerrovax** heißt seit 0.6 Etappe T3 **Vorgrath** (Turm-Boss Ebene 100); die Abgrenzungen unten gelten für Vorgrath.
> - Größen (r), Phasen und Vorwarnungen (≥ 1,0 s) kommen aus diesen Steckbriefen; Belohnungen und IDs bleiben.

Quelle: boss-designer (nur Vorschläge), geprüft vom Berater. Nutzer: „Ja, alle übernehmen“ (alle 8 Empfehlungen + Berater-Korrekturen).
Gebaut wird in 0.7 **nach T4**, zusammen mit Visual-Overhaul Teil 2 (Welten), mit den Turm-Bausteinen (G.maneuvers / G.maneuverChains /
G.bossDefs, Muster nur in `js/data/mapPatterns.js`). Kein Speicherbezug: Boss-IDs, Trophäen, Erstsiege, Talentpunkte bleiben.

## Beschlüsse des Nutzers (19.12.2026)
1. Beinamen vorn im Lebensbalken, alter Name bleibt in den Daten.
2. Spätere Begegnungen (Welle 20, 30 …): ab der 2. Begegnung kommt eine Fähigkeit der nächsten Phase früher dazu.
3. Dämonendrache bleibt am Boden (Flug gehört Pyrkarun und Aeryx).
4. Aeryx bekommt Phase 4 „Windstille“ (10 %, Schadensfenster ×1,3, 4 s), sonst unverändert.
5. MIMO-Wächter ohne Echo der Lern-Regeln (zu nah an Zerrovax), nur die Portal-Regel.
6. Neufärbung Waldgeist, Dämonendrache, Knochenkönig, Kristallwächter, MIMO-Wächter (Farbregeln verbindlich).
7. Alle Vorwarnungen der Welt-Bosse auf ≥ 1,0 s (heute 0,3–0,9 s); balance-analyst prüft das Tempo.
8. Waldgeist bleibt Lehr-Boss mit 2 Phasen; 3. Phase nur, wenn ein Spieltest zeigt, dass er zu leicht ist.

## Berater-Korrekturen (übernommen)
- MIMO-Wächter-Kern: Farbtonbereich 50–250° (nicht bis 320, sonst Violett), ohne 170–200° (Cyan), ohne Rot/Orange.
- Dämonendrache-Plattenraster: eine Zahl festlegen (Raster und „max. heiße Platten“ einheitlich; Leistungsgrenze Bodenzonen ≤ 24).
- Glutadern des Drachen `#c9a23a` nur als dünne Linien (sonst Verwechslung mit Legendär-Gold).
- Weltreihenfolge: forest, volcano, ice, shadow, crystal, storm, mimo → Aeryx = W6, MIMO-Wächter = W7 (letzter Boss).
- Bau-Reihenfolge: Aeryx → Waldgeist → Frostriese → Drache → Knochenkönig → Kristall → MIMO-Wächter (große neue Bausteine zuletzt).
- Waldgeist hat 8 Fähigkeiten (nicht 7).

## Funde im Bestand
- Muster-Windups unter 1,0 s (`slam` 0,3, `barrage` 0,5, `shoot` 0,6, `charge` 0,8–0,9, `nova` 0,8–0,9) → Regel 6 verletzt.
- Farbverstöße: Kristallwächter `#7c4dff`/`#c79bff` (Violett), Knochenkönig Augen `#40c0ff` (Cyan), MIMO-Wächter `#2a1050` (Violett),
  Waldgeist Augen `#d4ff6a` (helle Limette), Dämonendrache Akzent `#ff7a1a` (Orange).
- Frostriese `#cfe6ff` ≈ Isvaldra `#cfe6f5` → Frostriese wird Schiefergrau.
- Namen ohne Treffer bei der Suche: Morvath, Schlackenfürst, Gruftherr, Ymrak/Eisbrecher, Prismenhüter. Ersetzt keine Markenprüfung vor Steam.

Fluchtregel: s ≤ 190·(windup − 0,25) px → 1,2 s 180 · 1,5 s 237 · 2,0 s 332 · 2,5 s 427. Phasenauftritt wie turm.md 6e.

---

## W1 Waldgeist „der Hainhüter“ (`forestSpirit`, Lehr-Boss, 2 Phasen: 100/50)
- Silhouette: knorriger Stammkern, Kranz aus 6 kreisenden Ästen, Wurzelfüße, r ≈ 44. Rinde `#4a3a28`, Moos `#5f8f3a`, Blüte (Phase 2) `#e8c8d0`, Augen `#e8dc8a`.
- Signatur „Saat“: Knospen (r 18) platzen nach 2,0 s als Dornenring r 90; Warnring wächst sichtbar mit.
- Lern-Regel: Warnfläche verlassen. Nur Kreise und Linien, keine Kombinationen.
- Fähigkeiten: Saatwurf (Kreis r 90, 2,0 s) · Pollennova (14 Kugeln mit Lücken, 1,2 s) · Federfächer (5, Keil 1,2 s) · Wurzelstoß (Band 60, 1,4 s) ·
  Stampfer (3 Slams r 80, 1,2 s, Verlangsamung) · Spinnenruf (2 Giftspinnen) · P2: Astfächer (3 Arme, `spiral`) · P2: Dornenhecke (zerstörbarer Streifen, 1,6 s).
- Phase 2 „Blütezeit“: rosa Blüte, Knospen doppelt. Ruf „Der Hain erwacht!“, Blütenregen.
- Raum: Randbäume, 4 Findlinge als Deckung, Dornenhecken in P2; am Ende verdorren die Hecken.
- Kombo: Saatwurf → Wurzelstoß durch die Knospen (gapAfter 0,6 s).
- Muster „Frühlingssturm“ (P2): 3 Lichtungen r 140 sicher, Rest Dornen nach 2,5 s; jeder Punkt ≤ 400 px zu einer Lichtung.
- Abgrenzung: kein Turm-Pendant; Morbarg (Pilze/Gift) am nächsten, Waldgeist ohne Dauerzonen und ohne Gift als Hauptmechanik.
- **Gebaut 0.7 WB2 (25.12.2026, Nachtschicht)**: 2 Phasen (50 %), r 44, Form `grove` (Stamm, 6 Äste, Wurzelfüße; P2 rosa Blüte) · Saat 2,0 s (P1 1 Knospe, P2 2) · Wurzelstoß 1,4 s (520 × 60) · alte Fähigkeiten als `classic` (Pollen, Federn, Stampfer, Spinnen, P2 Astfächer, Frühling) · Dornenhecke P2: 3 Wurzelwände quer bei 55 % der Strecke, 1,6 s, 10 s, nie einsperrend · Kombo Saat → Wurzel durch die Knospe · Frühlingssturm ab 18 s alle 40 s (3 Lichtungen r 140, 2,5 s) · 4 Findlinge r 38 auf Ring 240 · Pausen 1,4/1,0 s, P1 früh Astfächer. Werte nach Empfehlung boss-designer.

## W2 Dämonendrache „der Schlackenfürst“ (`demonDragon`, 3 Phasen: 100/60/25)
- Bodengebundener Lindwurm, Hörnerkopf, Schulterstachel, angelegte Flügel, Keulenschwanz, r ≈ 52. Körper `#4a2a26`, Knochen `#d8cdb0`, Glutadern `#c9a23a` (nur dünne Linien).
- Signatur „Glutplatten“: Basaltplatten-Raster; markierte Platten leuchten 1,5 s, dann 3 s heiß (Zahl festlegen, s. Korrekturen).
- Lern-Regel: Der Boden kann zur Gefahr werden, Positionswechsel gehört zum Kampf.
- Fähigkeiten: Plattenglut (3 Platten, 1,5 s) · Feuerfächer (9, Keil 1,3 s) · Schwanzfegen (Halbkreis hinter dem Boss r 200, 1,3 s) ·
  Sturmlauf (Linie 700×90, 1,2 s; Aufprall am Rand → 3 Steinlandekreise 1,2 s) · Impzündung (3 Imps, Explosion nach 3 s, Ring r 70) ·
  P2: Lavawelle (Randstreifen 300 px, 2,0 s Warnung, 4 s) · P2: Flammenatem (rotierender Kegel, 1,5 s) · P3: Kraterlandung (Schatten r 120, 1,5 s, heizt 4 Platten).
- Phase 2 „Lavaströme“, Phase 3 „Schmelzkern“ (Brustkern glüht, Risse). Ruf „Die Hölle öffnet sich!“.
- Raum: 4 Basaltsäulen als Deckung, Sturmlauf zerschmettert eine; Randlava wandert herein. Ende: gerissene Platten, keine Säulen.
- Kombo: Plattenglut → Sturmlauf über die heißen Platten (gapAfter 0,8 s).
- Muster „Schachbrettglut“: Gruppen A/B, A blinkt 2,5 s → 3 s heiß, dann B; sichere Platte ≤ 260 px.
- Abgrenzung zu Pyrkarun (B1): Pyrkarun fliegt, Ambosse → dauerhafte Lavabecken, Basalt/Magenta. Schlackenfürst am Boden, kurz heiße Platten, Imps, rotbraun/knochenweiß.
- **Gebaut 0.7 WB4 (25.12.2026, Nachtschicht)**: 3 Phasen (60/25), r 52, Form `slag` (flacher Lindwurm, Keulenschwanz, Flügel angelegt; P3 Kern hell + Risse) · Plattenglut = Bodenraster (Zelle 150, Platte r 63, 1,5 s Warnung, 3 s heiß, **höchstens 9 heiße Platten**; P1 3, P2 5, P3 7 + Spielerplatte) · Feuerfächer, Salve, Imps, Nova als `classic` (alte Drachen-Angriffe) · Schwanzfegen r 200 Halbkreis 1,3 s · Sturmlauf 1,2 s (Breite 90) → Prall an Basaltsäule = 1 s betäubt + 3 Splitterkreise r 60 (Säule bleibt stehen) · P2 Schlackewelle (3 Bahnen, Tempo 150), Lavaströme (3 Linien 520 × 70, 1,6 s, 5 s), Flammenatem (3 Strahlen 1,5 s, dann 40° versetzt 1,2 s) · P3 Kraterlandung (r 120 → 4 Platten), Schachbrettglut (8 × 6 Felder à 200, 2,5 s, ein Schlag, ab 18 s alle 35 s, Boss wartet) · Kombos Platten → Lauf, Welle → Platten, Atem → Platten · 4 Basaltsäulen r 36 auf Ring 240. Werte boss-designer, Abweichungen im Nachtbericht.

## W3 Frostriese Ymrak „der Eisbrecher“ (`frostGiant`, 3 Phasen: 100/60/25)
- Schwerer Klotz, Eisschultern, Pelzumhang, zwei große Fäuste, r ≈ 58. Körper `#5a6b80`, Pelz `#5b4636`, Eisharnisch `#6fa8ff`.
- Signatur „Feststecken“: Schläge reißen Eisblöcke hoch; läuft er gegen einen Block, steckt er 3 s fest und nimmt +50 % Schaden (P3: 2 s).
- Lern-Regel: Verwundbarkeitsfenster erkennen und mit dem Gelände herbeiführen.
- Fähigkeiten: Splitterreihe (Linie 400, 1,3 s, 4 Blöcke) · Gletscherlauf (Breite 110, 1,6 s, Block-Kollision → Fenster) · Doppelstampf (2× r 130, 1,5 s) ·
  Frostatem (Kegel 60°, r 280, 1,6 s, Verlangsamung) · P2: Brocken-Wurf (Landekreis r 80, 1,5 s, bleibt als Block) · P2: Eisrisse (Stern aus 3 Linien, 1,6 s) ·
  P3: Brüllnova (Ring mit 2 Lücken, 1,2 s) · P3: Golemruf (1 Eisgolem).
- Phase 2 „Eisriss“, Phase 3 „Berserker“ (Schulterpanzer bricht, schneller, Fenster kürzer). Ruf „Das Eis gehört mir!“.
- Raum: zugefrorener See, 3 Eisblöcke am Start, er erschafft und zerstört Blöcke. Ende: Trümmerfeld.
- Kombo: Splitterreihe → Doppelstampf (gapAfter 0,6 s).
- Muster „Gletscherbruch“ (P3): 3 Frostwellen (Band 120) quer, Lücken 300 px, Warnung 2,5 s.
- Abgrenzung zu Isvaldra (B6): Isvaldra elegant, Fernkampf, Kälte als Ressource, hell. Ymrak Nahkampf mit Fenstern, Eis als Hindernis, dunkel.
- **Gebaut 0.7 WB3 (25.12.2026, Nachtschicht)**: 3 Phasen (60/25), r 56 (Turm), Form `giant` (P3 ohne Schulterpanzer) · Splitterreihe 1,3 s (4 × r 44 ab 110 px vor dem Boss, Blöcke 12 s, nie auf dem Spieler) · Gletscherlauf 1,6 s (Breite 116) → Prall an Eisblock = 3 s betäubt × 1,5 (P3 2 s) · Doppelstampf r 130 → r 200 · Frostatem = alte Eisnova (kein Kegel-Baustein) · Eissalve · P2 Brocken (r 80, Block 14 s), Eisrisse (3 Linien, 240°) · P3 Brüllwelle (3 Korridore wie tor.beben), Golemruf, Gletscherbruch (7 Bänder à 180, 2,5 s + 1,8 s, ab 18 s alle 35 s, Boss wartet) · Kombos Splitter → Doppelstampf, Splitter → Lauf · 3 Eisblöcke r 40 auf Ring 260. Werte boss-designer.

## W4 Knochenkönig Morvath „der Gruftherr“ (`boneKing`, 3 Phasen: 100/60/25)
- Thronender König, Rippenbögen, Zackenkrone, 3 schwebende Seelenglut-Orbs (zeigen Funkenstand), r ≈ 40. Körper `#2c3346`, Knochen `#d8d2bc`,
  Krone `#d8c27a` (nur dünne Linie), Seelenglut `#8fb69a`.
- Signatur „Seelenernte“: getötete Diener lassen Funken (r 14) fallen, die mit 120 px/s zum König schweben; ein Treffer zerstört sie; je 6 eingesogene Funken → Seelenlanze.
- Lern-Regel: Diener und Nebenziele priorisieren.
- Fähigkeiten: Gruftruf (3 Skelette) · Knochennova (16 mit Lücken, 1,2 s) · Knochenfächer (5, 1,2 s) · Gruftgriff (4 Hände r 60 nacheinander, 1,5 s) ·
  Knochenstampfer (3 Slams, 1,2 s) · P2: Portalschritt (3 feste Randorte, Erscheinungskreis r 90, 1,2 s) · P2: Seelenlanze (Linien 1,6 s) ·
  P3: Grabaufbruch (Ruinen zerbrechen, Skelette steigen auf, 1,5 s).
- Phase 1 „Thron“, Phase 2 „Wanderung“, Phase 3 „Schattenkönig“. Ruf „Erhebt euch!“.
- Raum: Ruinensäulen und Gräber; P3 stürzen Säulen ein. Ende: Schutt, offene Gräber.
- Kombo: Gruftgriff → Knochennova (gapAfter 0,7 s).
- Muster „Totenglocke“: 3 Ringwellen von der Mitte, Ring 90 dick, Lücke 280, Warnung 2,5 s.
- Abgrenzung zu Umbrakhal (B5): Umbrakhal dreiköpfiger Hetzer mit Dunkelheit/Laternen/Scheinbildern. Morvath ruhiger Thronherr mit Dienern/Funken, ohne Dunkelheit; Teleport nur 3 feste Orte mit Vorwarnkreis.
- **Gebaut 0.7 WB5 (25.12.2026, Nachtschicht)**: 3 Phasen (60/25), r 40, Form `boneKing` (P1 Rippenfächer-Thronlehne, P3 zerfetzter Saum + schwebende Kronenhälfte, 3 Seelenorbs) · Tempo P1 0,5 / P2 0,8 / P3 1,1 · alte Angriffe als classic mit 1,0–1,2 s (Gruftruf, Nova, Fächer, Stampfer, P2 Spirale) · Gruftgriff 4 × r 60 (1,5 s, gestaffelt 0,3 s), Kombo → Nova (0,7 s) · Seelenernte: Diener stirbt → Funke (Gegner `soulSpark`, 1 Leben, 120 px/s, höchstens 8), 6 Seelen → Seelenlanze (3 Linien, 1,6 s, ab P2; P1 höchstens 4) · P2 Portalschritt an 3 feste Randorte (Ring 380, 1,2 s, r 90) · P3 Grabaufbruch (3 × r 70 mit Skelett), Säulensturz (höchstens 2), Totenglocke (Ringwelle 2,5 s, 3 Lücken, Tempo 150, zweiter Ring 25° versetzt, ab 18 s alle 35 s) · 4 Ruinensäulen r 34 auf Ring 250. Werte boss-designer.

## W5 Kristallwächter „der Prismenhüter“ (`crystalWarden`, 3 Phasen: 100/60/25)
- Achteckiger Kristalltorso mit Facetten, 6 kreisende Splitterschilde, r ≈ 52. Körper `#3a4658`, Facetten `#d98aa8`, Kern `#e9eef5`.
- Signatur „Spiegelstrahl“: Linienwarnung zeigt die ganze Bahn samt Reflexionen; Spiegelkristalle drehen sich sichtbar vorher.
- Lern-Regel: Bahnen und Geometrie lesen, Hindernisse als Deckung nutzen.
- Fähigkeiten: Spiegelstrahl (1 Reflexion, 1,6 s, 40 breit) · Splitterspirale (4 Arme) · Facettenlauf (Charge, Aufprall am Kristall → Splitterring) ·
  Kristallwuchs (3 Säulen, 1,6 s) · P2: Resonanz (alle Kristalle Ring r 160, 1,8 s) · P2: Splitterschauer (5 Landekreise, 1,4 s) ·
  P2: Zerschlag (Pfeiler bricht → Splitterkegel 1,5 s) · P3: Prismenfokus (3 Strahlen, 2 Reflexionen, 2,0 s).
- Phase 2 „Bruch“, Phase 3 „Fokus“. Ruf „Das Licht bricht!“.
- Raum: Kristallformationen/Pfeiler als Spiegel und Deckung; er erschafft, dreht, zerbricht sie. Ende: Splitterfeld.
- Kombo: Spiegelstrahl → Resonanz (gapAfter 0,8 s) – hinter dem Kristall Deckung, dann sofort weg vom Kristall.
- Muster „Prismenraster“: Kristalle paarweise verbunden (2,5 s), Dreiecke dazwischen sicher.
- Abgrenzung zu Torgrund (B3, Erde/Smaragd) und Solvarael (B8, drehende Lichtbalken um den Boss): Prismenhüter reflektiert an Kristallen, silber-rosé.
- Balance: ein Strahl = ein Treffer, auch bei Reflexion.
- **Gebaut 0.7 WB6 (25.12.2026, Nachtschicht)**: 3 Phasen (60/25), r 50, Form `prism` (Achteck #424e66, Rosé-Facetten, 6 Spiegelschilde #c2b0b8; P2 Risse + 4 Schilde, P3 zwei Hälften + matte Schildreste). Arena 4 Kristallpfeiler (Ring 270) + 2 Wuchsplätze (Ring 330, leer). Spiegelstrahl 1,6 s Breite 40 (Pfeiler mit kleinstem Winkel zur Linie Boss→Spieler, nie der Deckungspfeiler ≤ 110 px), Resonanz r 150 (1,8 s), Splitterschauer 5×r 60 (1,4 s), Zerschlag Kreis r 100 statt Kegel (1,5 s), Facettenlauf → Splitterring r 110 (1,0 s), Prismensprung zu einem Pfeiler (P2, neu nach boss-designer: Bewegung; P3 Doppelsprung), Prismenfokus 3 Strahlen × 2 Reflexionen (2,0 s), Prismenraster P3 (2,5 s, Breite 36, first 18/every 35). Kombo Spiegelstrahl → Resonanz 0,8 s.

## W6 Aeryx (`aeryx`, behutsam, 3 → 4 Phasen)
- Bestand (10 Muster, 3 Phasen, 5 kartenweite Muster greatGale/thunderNet/stormRings/skyRift/stormHeart) bleibt unverändert.
- Ergänzen: Phasenauftritt bei 60 % und 25 % · „Wolkensturz“ (aufsteigen, Schatten r 110 folgt dem Spieler, Einschlag nach 1,6 s; Schaden ≤ DIVE) ·
  „Säulenbruch“ (Blitz fällt Runensäule, Splitterring r 90, 1,5 s; Säulen sonst Deckung gegen Federhagel) · Kombo-Ketten als Daten (z. B. Wolkensturz → stormRings) ·
  Phase 4 „Windstille“ bei 10 % (nach stormHeart 4 s Schadensfenster ×1,3, danach alles verkürzt).
- Abgrenzung zu Voltharr (B4): Voltharr Hammer, Spulen, Bodentakt. Aeryx Vogel, Flug, kartenweite Muster.
- **Gebaut 0.7 WB1 (25.12.2026)** nach den Beschlüssen des Nutzers vom 24.12.2026: Wolkensturz ab P1 (≥ 14 s, Schatten folgt 0,5 s, steht 1,1 s, ×1,2, Aeryx in der Luft 50 % Schaden) ·
  6 Runensäulen r 34 auf Ring 320 (nur im Bosskampf, Deckung) · Säulenbruch ab P2 (≥ 18 s, nächste Säule 60–400 px, r 90, 1,5 s, ×1,0, höchstens 3, Schutt bleibt) ·
  Ketten K1 Wolkensturz → stormRings (P2+), K2 Säulenbruch → Federhagel (P3+), K3 Sturzflug → Federsalve · P4 Windstille: stormHeart, dann 4 s ×1,3 (kühlweißer Bogen),
  danach Pause ×0,7 / Tempo ×1,2 (P3 ×0,85 / ×1,1) · alle zehn alten Muster in alter Reihenfolge, Vorwarnung 1,0 s. Daten `js/data/bosses.js` (aer.*), Bilder `Ausgaben/0.7-bosse/aeryx/`.

## W7 MIMO-Wächter „Hüter der Letzten Pforte“ (`mimoGuardian`, 4 Phasen: 100/70/40/15)
- Torring aus 8 Segmenten um schwebenden Prismakern, zwei Armringe, r ≈ 52. Obsidian `#1b1f33`, Silber `#c9ced9`, Gold `#d8c27a` nur dünne Linie,
  Kern wechselt langsam den Farbton 50–250° ohne 170–200° (Korrektur).
- Signatur „Torring-Portale“: Portalpaare als flache Ringe (Spieler läuft ohne Wirkung hindurch, kein Spielerteleport); Geschosse, Linien und Sturmlauf des Wächters treten am Partner aus; Warnung zeigt beide Seiten.
- Lern-Regel: Wirkung vorausdenken, auch wo sie wieder herauskommt.
- Fähigkeiten: Portalfächer (Keil + Austrittskeil 1,5 s) · Torring-Spirale (5 Arme durchs Portal) · Pfortenstampf (5 Landekreise, 1,3 s) ·
  P2: Sternenlauf (Charge Portal A → B, 1,6 s) · P2: Portalverschiebung (Zielkreise 1,5 s) · P3: Sternenregen (Landekreise durch Portale, 1,4 s) ·
  P3: Prismastrahl (2 rotierende Balken, kurz, 1,6 s) · P4: Muster „Pfortenstrom“.
- Phase 2: zweites Portalpaar. Phase 3: Sternenregen + Prismastrahl. Phase 4 „Letzte Pforte“: Portale kreisen langsam, Kern silberweiß. Ruf „Die Pforte öffnet sich!“.
- Raum: Kampfmitte ruhig, leuchtende Plattformen, Randportale; er zieht Portale um, zerstört nichts. Ende: Portale schließen sich.
- Kombo: Portalfächer → Sternenlauf (gapAfter 0,8 s).
- Muster „Pfortenstrom“: zwei Bänder (160 breit) von Portal A zu B, Warnung 2,5 s.
- Abgrenzung zu Zerrovax (B10, Remix der Turm-Bosse, Platztausch, Klone, Arenabruch, Kobalt/Magenta-Rose): Wächter nur Portal-Regel, obsidian/silber.
- Balance: HP 4800 bei 4 Phasen; Phase 4 ≤ ≈ 90 s.
- **Gebaut 0.7 WB7 (25.12.2026, Nachtschicht)**: 4 Phasen (70/40/15), r 52, Form `gateRing` (hohler Ring aus 8 Segmenten #3b4568/#4a557c, Frontsegment mit Kerbe und zwei Silberzacken fest nach vorn, Prismakern wandert hellblau–grün–sand über Weiß; P2 Risse, P3 lose Segmente, P4 Kern silberweiß ohne Armringe). Keine Arena-Hindernisse, nur Portale r 46 auf Ring 300 (Paar A ein Keil, Paar B zwei). Geschosse gehen einmal durch ein Portal, nie Austritt < 130 px am Spieler. Portalfächer 1,5 s (Keil 12° + Austrittskeil 20°, r 420), Pfortenstampf 5 × r 70 (1,3 s), Spirale/Nova/Salve als classic (1,0–1,2 s, Salve ×0,7 statt 1,0) · P2 Sternenlauf (1,6 s, Breite 110, 680 px/s), Portalverschiebung (1,5 s, 2 × r 80) · P3 Sternenregen (1 + Spiegelpaare r 64, 1,4 s), Prismastrahl aus einem Portalpaar zur Mitte (1,6 s, r 360, ±35°, Schwenk 1,2 s) · P4 Pfortenstrom (2 Bänder 160 breit, 900 px ab Mitte, 2,5 s; 45° gedreht noch einmal 2,0 s; ab 8 s alle 28 s), Portale kreisen 0,15 rad/s. Kombo Portalfächer → Sternenlauf 0,8 s. Zieht der Kampf > 520 px weiter, öffnen die Portale schadlos neu.

---

## Lernkurve
1 Warnform lesen · 2 Boden wird Gefahr · 3 Fenster mit Gelände herbeiführen · 4 Nebenziele priorisieren · 5 Bahnen/Deckung · 6 kartenweites Muster, Auge finden · 7 vorausdenken (Portale).
Phasen 2/3/3/3/3/4/4.

## Neue Manöver-Typen (zusätzlich zu den Turm-Bausteinen)
1. Plattenraster (W2), gepoolt. 2. Reflexions-Linie (W5), Warnform = Wirkform. 3. Portalpaar (W7), auch für Dungeons. 4. Boss-Block-Kollision mit Fenster (W3, W5).
5. Keil/rotierender Kegel (W2, W3) – erst prüfen, ob `strikeLine`/`shoot` reichen. 6. Seelenfunke als Teilziel-Variante (W4), kein eigenes System. 7. Randlava-Streifen (W2).
Wiederverwendet aus dem Turm: Gelände erschaffen/entfernen/verschieben, Flug/Sprung mit Landeschatten, Wurf, Phasenauftritt, Kombo-Ketten, kartenweite Muster.

## Hinweise für balance-analyst
- Waldgeist (Welle 10): Zeitbedarf auf niedriger Stufe, Knospenzahl, Dornenring-Schaden (HP 1300; längere Windups machen ihn leichter).
- Dämonendrache: Tick der Plattenglut gegen Leben der Spieler bei Welle 20.
- Frostriese: Fensterbonus +50 % und Verlangsamung.
- Knochenkönig: Diener ×0,5 Bossschaden, Funken.
- Kristallwächter: Reflexion = ein Treffer.
- Aeryx: Wolkensturz ≤ DIVE.
- MIMO-Wächter: HP 4800, Phase 4 ≤ 90 s.
- Alle: Bodenzonen ≤ 24, Warnkreise ≤ 36, Geschosse ≤ 256, ein kartenweites Muster gleichzeitig.

## Aufwand grob
W6 klein · W1 klein–mittel · W3 mittel · W4 mittel · W2 mittel–groß · W5 groß · W7 groß.

## Funde aus dem KI-Übersichtsbild (20.12.2026, Nutzer: „Ja, festhalten“)
Nur Inspiration für den Nutzer, nie ins Spiel/auf Steam.
- **Paar W2 Schlackenfürst ↔ B1 Pyrkarun:** im Bild beide Flügeldrachen, W2 zu rot. Bestätigt den Beschluss: W2 bodengebunden,
  **Flügel angelegt**, Kohle-Rotbraun `#4a2a26` statt Rot. In den Kontaktbogen als Paar aufnehmen.
- Farbfallen beim Bau besonders prüfen: Violett bei W5 Kristallwächter und W7 MIMO-Wächter (Kern/Portal), helle Limette bei W4-Seelenflammen
  (Ziel fahlgrün `#8fb69a`).
- Gute Motive laut Bild: W3 Eisbrecher (Pelz, Eisfäuste), W4 Thron, W7 Torring aus Segmenten, W1 und W6 klare Silhouetten.

## Nächste Schritte
- Nichts bauen vor T4. Beim 0.7-Prompt: diese Datei nach `docs/` übernehmen (z. B. `docs/welt-bosse-ideen.md`), Roadmap-Eintrag „Bosse der Hauptwelten“ darauf verweisen.
- Vor dem Bau: Graustufen-Kontaktbogen der 7 Welt-Bosse (wie beim Turm), Plattenzahl W2 festlegen, Markenprüfung der Namen vor Steam.

## Look-Feinschliff vom boss-designer (23.12.2026, Vorschläge – Beschlüsse, Farben und Signaturen unverändert)
Grundlage für die ChatGPT-Bildvorlagen; Nutzer nimmt die Bilder ab. Breite gegenüber der Spielfigur in Klammern.
- **W1 (2,7×):** 6 ungleich lange, geweihartige Äste mit Knospen, Lücken dazwischen, heller Rand (sonst wie Morbargs Mooskappe). P2: Rinde platzt, Blütenkranz.
- **W2 (3,3×):** breit und flach wie ein Krokodil, Schwanz im S mit großer Knochenkeule (gegen Pyrkarun). Kern glüht durch einen Spalt auf dem Rücken, mattgelb.
  P2/P3: Rückenplatten brechen auf. Große Knochenteile, damit er sich vom Basalt abhebt.
- **W3 (3,6×):** ungleiche Fäuste, eine in einem Eisklumpen; Kopf, Bart und Fell deutlich (gegen Ferrumgor). P3: Schulterstücke liegen als Trümmer, Umriss schmaler.
- **W4 (2,5×):** Thronlehne als Rippenfächer, bleibt in P2 leer zurück. P3: zerfetzter fester Umhang (keine Rauchflammen wie Umbrakhal), eine Kronenhälfte schwebt.
- **W5 (3,3×):** massiv und dunkel, Schilde als große flache Spiegel mit dunklem Rahmen. P3: Achteck klafft in zwei Hälften. Strahl prallt an stehenden
  Kristallpfeilern ab, nicht an den Schilden. Kein Cyan, keine Zackenfächer (Isvaldra).
- **W7 (3,3×):** hohl, breite Silberkanten, Boden durch den Ring sichtbar, ein größeres Torsegment zeigt die Blickrichtung, Armringe schräg wie ein Kreisel.
  P1 ein Portalpaar, P2 zwei. P3: Lichtfäden halten die getrennten Segmente.

## Bild-Vorlagen der Welt-Bosse (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage, KI-Bilder nie ins Spiel oder Repository
Ordner `Ausgaben/0.7-bosse/`: `vorlage-w1-waldgeist`, `-w2-daemonendrache`, `-w3-frostriese`, `-w4-knochenkoenig`, `-w5-kristallwaechter`,
`-w7-mimo-waechter` (jeweils `-chatgpt.webp`). Umrisse, Phasen und Grundfarben übernehmen. Farbwerte und Regeln oben gehen vor.
- **Alle:** Bilder leicht schräg → im Spiel strenger von oben; Warnkreise rund statt oval; Warnfläche = Wirkfläche.
- **W1:** Dornenring im Bild größer als sein Warnkreis → Warnung muss ihn ganz abdecken. Knospen matter grün (keine helle Limette). Äste kreisen.
- **W2:** Flügel in Phase 1 zu weit offen → wie in Phase 2/3 eng anlegen; weniger Rot, mehr Kohlebraun; Kern mattgelb.
- **W3:** Attacke: er steckt mit der Faust im Block fest und bleibt sichtbar (im Bild eingefroren und doppelt), Verwundbarkeit klar anzeigen.
  Eisfaust fehlt in Phase 3 → als Trümmer erklären oder behalten.
- **W4:** Krone im Bild ganz golden → Knochen mit dünner Goldlinie, Säume ebenso; Seelenlichter fahler; Thron von oben (Lehne als flacher Rippenfächer).
  Warnlinie überall gleich breit.
- **W5:** am besten von oben getroffen. Strahl beginnt beim Boss, dann Pfeiler zu Pfeiler. Phase 3: Reste der Schilde kreisen weiter.
- **W7:** Boden der MIMO-Dimension statt grauem Tempel; Portale flach auf dem Boden; genau 8 Segmente (Bild: 9); Strahl geht in das eine Portal hinein
  und kommt aus dem anderen heraus, nicht quer durch den Wächter.
