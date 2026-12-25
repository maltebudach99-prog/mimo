# Art-Direction – MIMO

Vorlage für den Visual-Overhaul (Fahrplan: Art-Direction ab 0.5, Umsetzung 0.6/0.7) und für alle neuen Inhalte ab dann.

Stand: 04.12.2026 · **Stilblatt (Patch 0.5 Etappe A): Abschnitte 11–19 sind verbindlich; Figur Geistfüchsin freigegeben (12.1).**
Stilprobe: `entwurf/stilprobe-geistfuechsin.html` und `entwurf/stilprobe-figur3.html` (nie hochladen), Kontaktbögen
`Ausgaben/0.5-a-stilprobe.png` und `Ausgaben/0.5-a-stilprobe-figur3.png`.
„Neunschweif“ ist der Arbeitstitel – die Klasse heißt **Geistfüchsin „Mondschweif“** (ID `foxspirit`).

> **Grundregel:** Das Spielfeld bleibt ruhig und lesbar. Gefühl kommt über Bewegung, Treffer und Licht. Die Anime-Wucht kommt über Porträts und seltene Highlight-Momente.

---

## 1. Perspektive
- **Draufsicht bleibt** (wie heute in `classVisuals.js` / `equipmentLook.js`). Figuren drehen sich zur Zielrichtung.
- Kein Wechsel auf Schrägansicht – Zielen, sichtbare Ausrüstung und Treffer sind auf Draufsicht gebaut.
- **Ausnahme Titelbildschirm** (Beschluss 02.12.2026): Dort dürfen die Figur und ihre Verbündeten schräg zum Betrachter stehen und ein Gesicht haben (Detailstufe in `equipmentLook.js` / `enemyVisuals.js`). Im Spiel bleibt die Draufsicht. **Seit 23.12.2026 (Beschluss Nutzer): neue Titelfiguren für alle Klassen** nach `docs/figuren-optik-0.7.md` „Titelfiguren“ – sie ersetzen die am 02.12.2026 freigegebene Form. **Hintergrund des Titels** je Welt des Spielstands (zuletzt gespielte Welt), ohne Spielstand die Nachtlandschaft als Standard.
- Weiter **per Code gezeichnet** (Canvas, Offscreen-Cache), damit das System der sichtbaren Ausrüstung erhalten bleibt.

## 2. Stilformel
**Anime-Figuren mit normalen Proportionen** (klare Konturen, 2–3 Schattierungsstufen)
**+ stilisierte, kräftige Fantasy-Welten**
**+ leuchtende Effekte mit Pinselstrich-Charakter**
**+ bedrohliche, aber lesbare Monster**

Optische Vorbilder (nur als Prinzip, keine Namen, Figuren oder Designs übernehmen):

| Vorbild | Prinzip |
|---|---|
| Demon Slayer | Angriffseffekte als geschwungene Pinselstriche (Wasser, Feuer, Blitz) |
| Solo Leveling | dunkle Szenen, leuchtende Augen, violett-blaues Leuchten, Schatten mit Gewicht |
| Naruto / One Piece | starke Silhouetten, eine Farbidentität pro Figur, dynamische Posen |
| WoW | kräftige, handgemalt wirkende Welten, wuchtige Rüstungen, stilisiert |
| LoL | Lesbarkeit: klare Vorwarnungen, Freund/Feind-Farben, Effekte verdecken nie Wichtiges |

## 3. Figuren in Draufsicht
- **Von oben sichtbare Merkmale betonen:** Haare, Ohren, Hüte, Schulterpanzer, Umhänge, Schweife, Waffen. Gesichter nur in Porträts.
- **Eigene Silhouette pro Klasse** – jede Klasse muss allein am Umriss erkennbar sein.
- **Eigene Formsprache:** Krieger eckig/massiv, Magier spitz, Nekromant zackig/zerfetzt, Neunschweif rund/fließend, Bestienzähmer wild/fellig.
- **Eigene Farbidentität:** keine zwei Klassen mit derselben Hauptfarbe. MIMO-Ausrüstung verändert Kanten und Leuchten, aber nie die Klassenfarbe.
- **Nachschwingende Bewegung:** Umhang, Haare, Schweife schwingen beim Laufen/Drehen nach; Figuren „atmen“ im Stand.
- **Schatten unter jeder Figur** + leichte Umrisslinie.
- **Designblatt pro Klasse:** Draufsicht im Spiel, Porträt, Farbpalette, Waffe, Posen (Angriff, Fähigkeit, Ultimative).

### Farbidentitäten (bisher)
| Klasse | Hauptfarben |
|---|---|
| Magier | Petrol, Gold, Türkis |
| Krieger | Stahlgrau, Weiß, Rot |
| Waldläufer | Waldgrün, Hellgrün, Braun |
| Nekromant | Fast-Schwarz, tiefes Violett, Violett-Blau-Leuchten |
| Bestienzähmer | erdige, dunkle Töne, Bernstein-/Rotglühen |
| Geistfüchsin (Neunschweif) | Weiß/Silber, Karmesinrot (nur Kragen), Gold (Stirnmarke, Kragenrand, Zeichenkreis), Rosa (Ohr-Innenseite), Fuchsfeuer-Türkis |

## 4. Monster
- **Richtig bedrohlich:** scharfe, zackige Silhouetten, leuchtende Augen, Größe und Gewicht.
- **Trotzdem fair:** jede Gegneraktion hat eine sichtbare Vorwarnung (`windup` ≥ 0,2 s, besteht bereits).
- **Rot/Orange ist für gegnerische Angriffe und Warnungen reserviert.** Eigene Effekte nie in diesen Farben.
- **Bosse** bekommen einen Auftrittsmoment (Name + Porträt blenden kurz ein) und eine eigene Bühne.
- Verbündete (Bestie, Diener, Begleiter) tragen immer eine Verbündeten-Markierung, Gegner nie.

## 5. Stimmungskurve der Welten
Die Reise wird von Welt zu Welt dunkler:

| Welt | Stimmung | Partikel / Licht |
|---|---|---|
| Verzauberter Wald | hell, sattes Grün, warmes Licht – zwischen den Bäumen leuchten Augen | Blätter, Pollen, Sonnenflecken |
| Vulkanische Hölle | dramatisches Rot-Orange, Glut, Rauch | Glut, Asche, flackerndes Licht |
| Eisreich | klares Blau/Weiß, Kälte | Schnee, Polarlicht |
| Schattenreich | fast schwarz, violett-blaues Leuchten | Schattenrauch, Spieler als Lichtquelle |
| Kristallhöhlen | Dunkelheit, bunte Leuchtkristalle als einzige Lichtquellen | funkelnde Splitter |
| Sturmgipfel | schwebende Felsinseln über einem Wolkenmeer, kühles Blau-Grau, Gold der Runensäulen | Wolkenschatten, Wind, Blitze mit Vorwarnung |
| MIMO-Dimension | kosmisch: schwarzer Raum, Gold, schillernde Sterne | Sternenstaub |

Reihenfolge im Spiel: Wald → Vulkan → Eis → Schatten → Kristall → **Sturmgipfel** → MIMO. Helligkeitskurve und Maßstab siehe Abschnitt 15.

## 6. Gefühl im Kampf
- **Treffer-Stopp:** bei schweren Treffern friert das Bild für Bruchteile einer Sekunde ein.
- **Licht:** Zauber und Leuchteffekte erhellen den Boden; in dunklen Welten ist der Spieler Lichtquelle.
- **Bodenspuren:** Brandflecken, Frost, Krallenspuren, die verblassen (gepoolt, mit Limit).
- **Weltstimmung:** Partikel und leichte Farbtönung pro Welt (Wettersystem besteht bereits).
- Alles läuft über die vorhandenen Systeme (`G.ParticleSystem`, Effektqualität, `camera.shake`).

## 7. Anime-Momente außerhalb des Spielfelds
- **Charakterporträts im Anime-Stil** in Klassenauswahl, HUD, Meisterschaft, Patchnotes.
- **Einblendmoment bei ultimativen Fähigkeiten** (ca. 0,5 s Porträt), z. B. Neunschwanz-Erwachen, Schattenmonarch. Nur für Ultimative, in den Einstellungen abschaltbar.
- **Boss-Auftritt** mit Name und Porträt.

## 8. Damit es nicht zu wild wird
- Spieler ist immer am besten erkennbar (oberste Ebene, eigener Umriss).
- Effekte haben ein Budget je Effektqualität.
- Bildschirmwackeln und Blitze dezent und in den Einstellungen regelbar.
- Einblendmomente nur für Ultimative und Bosse.
- Neue Effekte immer gegen ein volles Spielfeld (viele Gegner + Verbündete) testen.

## 9. Vorgehen beim Overhaul
1. Moodboard und Stilregeln final (0.5)
2. **Stilprobe:** Neunschweif + ein Gegner + ein Weltausschnitt im neuen Stil, direkt im Spiel getestet
3. Erst wenn die Probe überzeugt: alle Figuren, Gegner, Welten umstellen (0.6/0.7)
4. Neue Klassen ab dann nur noch im neuen Stil; Klassen bis 0.4 bewusst schlicht halten

## 10. Offene Punkte
- Porträts: **für 0.5 per Code als Stilprobe** (Geistfüchsin, Einblendung wie seit 0.4 über `ultimatePortrait`). Für Steam-Shopseite und Titelbild (0.6) bleibt ein Künstler die sicherste Wahl (Rechte) – **offen**. KI-Bilder müssen auf Steam offengelegt werden.
- Schriftart: ✔ entschieden 23.12.2026 – Zierschrift nur für Überschriften (Lizenz vor dem Einbau prüfen), Fließtext Systemschrift (Abschnitt 17).
- Musik/Klang-Stil passend zur Stimmungskurve
- Feuer-Orange des Magiers → Abschnitt 18 (Aufgabe 0.6).
- Seltenheit „Legendär“ (#ffb020) liegt nah an der Gefahrfarbe → Abschnitt 11.4 (Entscheidung: Farbe bleibt, Trennung über Form).

---

# Stilblatt (verbindlich ab 0.5)

Die heutige Spieloptik ist die **Untergrenze**, nicht das Ziel. Maßstab ist der Sturmgipfel (gemalter Boden, Höhenstufen,
Wolkenschatten, Wetter mit Vorwarnung, eigene Gegner mit Detail) – neue Inhalte müssen mindestens diesen Detailgrad erreichen.
Werte als Daten: Vorschlag `js/data/artStyle.js` (Entwurf `entwurf/stilprobe/artStyle.js`), Zeichenhilfen `js/entities/drawKit.js`
(Entwurf `entwurf/stilprobe/drawKit.js`, beschrieben in `docs/technik.md` Abschnitt 9 „Zeichenhilfen“).

## 11. Farbrollen (feste Werte)

### 11.1 Gegner / Gefahr – Farbton 0–30° gehört nur den Gegnern (Ausnahme: kleine Farbakzente an Spielerfiguren, siehe 11.3)
| Rolle | Wert | Herkunft / Verwendung |
|---|---|---|
| Angriff | `#ff3c28` | Angriffsflächen, Gegnergeschosse (heute `enemyVisuals.drawTelegraph`) |
| Warnung (Rand) | `#ff823c` | Rand jeder Vorwarnung (heute `visual.warn`) |
| Warnung (Füllung) | `#ff5a28` | Füllung, Deckkraft 0,18 → 0,42 über den Fortschritt |
| Warn-Innenrand | `#fff1e0` | heller Innenrand jeder Vorwarnung (neu, Abschnitt 13) |
| Warn-Kontur | `#2a0806` (55 %) | dunkle Außenkontur, damit Warnungen auch auf hellem Boden (Eis) stehen |
| Variante | `#ff3c28` außen + `#ffd23f` innen | Elite-Varianten (Abschnitt 14) |
| Variante heilt | `#c8f04a` (Limette) | Heilpuls und Plus der Entfesselten (seit 0.5 B Teil 2; 70° Abstand zu „Sicherer Bereich“ `#5ee08a`) |
| Körper | dunkel, gesättigt (z. B. `#2a2230`, `#3a140e`) | Gegnerkörper bleiben dunkel, Augen/Akzente leuchten. Ausnahme Feuerwesen (Feuerwichtel, Feuerdämon): gesättigt rot/orange erlaubt, aber nie mit hellem Innenrand oder 3-Hz-Puls (das bleibt der Warnung vorbehalten) |

### 11.2 Spieler / Verbündete – kühl oder hell
| Rolle | Wert | Verwendung |
|---|---|---|
| Verbündeten-Markierung | `#7ad7ff` | **gestrichelter** Ring am Boden unter Bestie, Dienern, Begleitern (Gegner nie). Erkennbar über die Form, weil Fuchsfeuer fast denselben Farbton hat: Fuchsfeuer ist nie ein gestrichelter Bodenring |
| Spieler-Umriss | dunkel (Klassen-`outline`), auf dunklem Boden zusätzlich hell `#ffffff` | Die dunkle Kontur gilt immer; der helle Außenschein nur auf Böden unter 50 % Helligkeit (auf Eis unsichtbar) |
| Fuchsfeuer | `#5fe3f0` (Kern `#dffbff`; Schweifspitzen `#9fe9f5`, beim Erwachen `#5fe6ff`) | Geistfüchsin: Hände, Schweifspitzen, Effekte, Bodenschein, Licht |
| Sicherer Bereich | `#5ee08a` | Ruhepunkte der Kartenmuster (heute `worldHazards.js`) |

### 11.3 Klassen-Hauptfarben (eine je Klasse, aus `js/data/classes.js`)
| Klasse | Hauptfarbe | Effektfarbe | Formsprache |
|---|---|---|---|
| Magier | Petrol `#127477` | Türkis `#7ff5e4`, Gold `#e0b04a` | spitz (Hut, Stab **in der rechten Hand**) |
| Krieger | Stahlgrau `#7d8894` | Weiß `#dfe5ea`, Akzent Rot `#b8322a` (nur Stoff, nie Effekt) | eckig, massiv |
| Waldläufer | Waldgrün `#3c8a47` | Hellgrün `#a7d98c`, Braun `#8b5a2b` | Kapuze, Bogen, schlank |
| Nekromant | tiefes Violett `#5b2a9e` (Körper `#14101f`) | Violett `#8f6bff`, Leuchten `#6fd3ff` | zackig, zerfetzt |
| Bestienzähmer | Erdbraun `#6b4a2e` | Sand `#d9b38c`, Glühen `#ffb36b` (nur Augen/Fell, nie Fläche) | wild, fellig; **großer heller Fellkragen, Klauen statt Axt** (23.12.2026; Abgrenzung zum Minotaurus erst nach dem Vergleichsbild entschieden) |
| **Geistfüchsin** | Weiß `#f5f2ee` / `#eef0f6` | Fuchsfeuer `#5fe3f0`; Akzent Karmesin `#b3142c` (nur Kragen, mit Goldrand `#e2b84a`); Gold außerdem Stirnmarke und Zeichenkreis; Rosa `#ee8fa6` Ohr-Innenseite | rund, fließend, große Spitzohren + Blütenblatt-Schweife |

**Rot/Orange an Spielerfiguren (Beschluss 04.12.2026, ersetzt „kein Rot an der Figur“):** Kleine Farbakzente in Karmesin oder
Bernstein an Spielerfiguren sind erlaubt (Krieger-Helmbusch, Kragen der Geistfüchsin, Augen/Fell des Bestienzähmers). Flächen,
Ringe, Effekte und Geschosse der Spielerseite sind **nie** rot/orange – Rot/Orange als Fläche bleibt Gegnern und Gefahren vorbehalten.

Hinweise: Fuchsfeuer (`#5fe3f0`, ca. 185°) und Magier-Türkis (`#7ff5e4`, ca. 171°) liegen nur 14° auseinander – getrennt über
die Silhouette (weiße Figur mit Schweifen ↔ petrolfarbene Robe) und die Form der Effekte. Zur Verbündeten-Markierung
(`#7ad7ff`, ca. 197°) hält Fuchsfeuer 12° Abstand, Trennung zusätzlich über die Form (gestrichelter Ring). Das
Nekromanten-Leuchten `#6fd3ff` ist nur in Augen/Klinge, nie als Fläche. Rote/bernsteinfarbene Klassenakzente (Krieger,
Bestienzähmer, Kragen der Geistfüchsin) bleiben kleine Stoff-/Fellflächen auf der Figur und werden **nie** zu Effekten.

### 11.4 Seltenheiten (aus `js/data/items.js`; MIMO wird türkis-weiß, Beschluss 23.12.2026 unten)
| Seltenheit | Wert | Farbton | Kollision mit Gefahr? |
|---|---|---|---|
| Normal | `#c9d1d9` | neutral | nein |
| Episch | `#b072ff` | ca. 270° | nein (aber Violett ist dreifach belegt: Episch, Nekromant, Schattenreich-Rand `#6a32a8`) |
| Legendär | `#ffb020` | ca. 40° | **ja, nah:** 18° neben Warnung `#ff823c`, fast gleich wie der heutige Explosionsrand `#ffc83c` und das Magier-Feuerleuchten (`effects.js` fire.glow `#ffb020` = identisch) |
| MIMO | `#ff7ad9` | ca. 318° | nein |

**Entscheidung:** Seltenheitsfarben werden nicht geändert (Regel des Projekts, Spieler kennen sie). Trennung über Form und
Ort: Beute liegt klein mit Symbol/Leuchten am Boden, Warnungen sind große flache Flächen mit hellem Innenrand. Dazu in
✔ Etappe B: Explosionsrand `#ffc83c` → Warnorange (über `drawKit.warnCircle`, erledigt). In 0.6 das Magier-Feuer (Abschnitt 18).

**Ausrüstung an der Spielfigur (Beschluss 23.12.2026, alle Klassen):** Die Klassenform bleibt, die Ausrüstung ändert nur das Material.
Legendär = edleres Material mit Goldlinien, **ohne** Puls. **MIMO = sanft pulsierender Rand in der Klassenfarbe, höchstens 1 Hz, nie rot
oder orange** (auch beim Bestienzähmer und der Geistfüchsin; Farbton 0–35° bleibt ausgespart). Der MIMO-Seltenheitsring der Ausrüstung
spart 0–35° ebenfalls aus (Roadmap 0.7).

**MIMO-Gegenstände türkis-weiß (Beschluss 23.12.2026, alle Klassen):** MIMO-Gegenstände sind überall türkis-weiß statt rosa –
Waffen und Teile an der Figur, Symbole, Beute am Boden, Inventar, Kisten und Texte. Der Leuchtrand um die Figur bleibt in der
**Klassenfarbe** (siehe oben). **Gold gehört nur zu Legendär, Violett nur zu Episch** – bei Gegenständen, nicht bei Zaubern (Magier-Feuer bleibt gold-weiß, Nutzer 23.12.2026). Umstellung in zwei Schritten, damit es nie halb
rosa, halb türkis ist: ✔ 0.7 F2 nur die Beute am Boden (Säule, Ringe, Splitter, Funken, Symbolrahmen am Boden: `G.itemData.dropLook`,
Rahmen `mimoDrop` in `js/data/icons.js`); alles andere (Symbole, Inventar, Kisten, Texte, `--r-mimo` in `css/style.css`,
`rarities.mimo.color`) zusammen mit den Menüs in **M2**. `rarities.mimo.color` ist dabei **kein** zentraler Schalter: das Spiel liest es
nur an zwei Stellen (Titelbild-Ausrüstung, Bodenbeute-Fallback); UI-Farben stehen in `css/style.css`, Rahmen in `js/data/icons.js`.
Nicht jedes Rosa ist MIMO: Farben der MIMO-Dimension, Gegner und Kampftexte einzeln prüfen, nie blind ersetzen.
**Abgrenzung** der türkis-weißen Beute zu Eis, Schilden und türkisen Magier-Zaubern über Form und Leuchten: senkrechte Lichtsäule,
Doppelring mit dunkler Unterlage, vier kreisende Kristallsplitter mit dunkler Kontur, Name darüber, liegt still am Boden.

### 11.5 UI (aus `css/style.css`, Abschnitt „Menü-Fundament 0.7 M1“, Variablen `--m-*`)
Seit 0.7 M1 (25.12.2026) gilt in allen Menüs der violette Stil. Der warme Titelbildschirm-Stil (`body.title-open`, `.title-overlay`) bleibt.
| Rolle | Wert |
|---|---|
| Fenster | `rgba(13, 11, 30, 0.97)`, Rand Violett `#a874ff` 2 px, Schein `rgba(168,116,255,0.13)`, abgeschrägte Ecken (`corner-shape: bevel`), vier Eckrauten |
| Hintergrund hinter Menüs | `rgba(6, 5, 16, 0.74)` |
| Feld / Knopf | `#13112b`, Rand `#57508a`; darüber Hover `#1f1a40` mit hellem Rand `#d9c2ff` |
| Tinte (Felder in Feldern) | `#0b0a1c`, Linie `#3b3466` |
| Text | `#f3efff`, Nebentext `#a9a2cc`, gesperrt `#8f8ab0` |
| Gewählt (Zeile, Reiter) | `#2a1f55` mit hellem Rand `#d9c2ff`; Chips `#4d21a8` mit Haken |
| Hauptaktion | Grün `#1f6b43`, Rand `#5ee08a` |
| Unwiderruflich (`.danger`) | Gold `#f0d9a0` auf `#1d1826` mit Warnzeichen – nie Rot, nie Grün |
| Fokus (Controller/Tastatur) | weißer Rahmen 3 px (vorher `#b48cff` 2 px) |
| Bis 0.6 (nur noch Titel/Turm-Altlasten) | Fläche `#0d1118`, Knopf `#2d333b`/`#444c56`, Gold `#ffd23f` |

## 12. Figuren in Draufsicht
- **Größe:** Spielerfigur Radius **16 px** (`config.js` player.radius). Waffe/Schweife reichen höchstens **2,3 × Radius vom
  Mittelpunkt** (Geistfüchsin: Schweifspitze ≈ 2,2 × Radius). Trefferfläche bleibt immer der Radius; Schweife, Waffen und
  Erwachen sind nur Optik. Erwachen/Verwandlung
  skaliert die ganze Figur höchstens × 1,3 (gilt zusätzlich, nur für die Dauer der Ultimativen; **Ausnahme:** Neunschwanz-Erwachen × 1,6, nur Optik, vom Nutzer freigegeben 08.12.2026). Kleinste Gegner Radius 10–11 px (`small`).
- **Umriss:** jede Figur dunkle Kontur 2–2,4 px (`rgba(8,10,18,0.85)` bzw. Klassen-`outline`), Anbauteile (Schweife, Umhang)
  weichere Kontur 1,3 px mit 55 % Deckkraft – sonst wird ein Fächer unruhig.
- **Schatten:** Ellipse unter jeder Figur, `rgba(0,0,0,0.25)`, versetzt um 0,6 × Radius, Breite 1,05 / Höhe 0,45 × Radius
  (= Gegnerschatten heute; Etappe B/C: `drawKit.shadow` für alle).
- **Aufbau von oben:** Körper (Kreis) → Schultern/Rüstung am Rand → Haar/Kapuze/Hut → Kopf → Waffe/Hände. Flächen in der
  Körpermitte nie als zwei gleichfarbige Flecken nebeneinander (wirkt sonst wie ein Gesicht).
- **Formsprache je Klasse:** Tabelle 11.3. Jede Klasse muss als schwarzer Umriss erkennbar sein.
- **Nachschwingen** (Schweife, Umhang, Haar): Feder mit Steifigkeit 38, Dämpfung 7, höchstens 0,55 rad; äußere Teile schwingen
  stärker. Zustand nur in `update(dt)` (`foxVisuals.updateLook`), Zeichnen liest nur.
- **Atmen im Stand:** ± 2,5 % Größe, ca. 3 s je Atemzug, beim Laufen ausgeblendet.
- **Lesbarkeit bei 80 Gegnern:** Spieler ist die hellste Figur und liegt oben; Gegner dunkel mit leuchtenden Augen; eigene
  Effekte durchsichtig unter den Gegnern. **Zeichenreihenfolge:** Boden → (dunkle Welt: Abdunklung + Lichter) → Bodenspuren →
  Spieler-Bodenebene (Schein, Zeichenkreis, Schatten) → eigene Effekte → Warnungen → Gegner (mit Variantenring/Symbol) →
  Spielerfigur → Partikel → HUD. Warnungen liegen also unter den Gegnern, damit große Flächen keine Gegner verdecken.
  In der Stilprobe geprüft (80 echte Gegner auf Vulkan und Schatten, Abschnitt 16).
- **Schweifzahl ablesen:** In Originalgröße unterscheidet man 1 / wenige / viele Schweife und den Zeichenkreis bei 9; die genaue
  Zahl zeigt die Fähigkeitsleiste (Etappe C, z. B. neun kleine Punkte neben der Energieleiste).

### 12.1 Geistfüchsin „Mondschweif“ (Stilprobe, kommt in Etappe C) – **Figur freigegeben (Runde 3, 04.12.2026, Kragen A)**
Vorlage ist die Skizze (`entwurf/art-direction-skizzen.html`, `fox()` / `foxTails()` / `awakened()`), übertragen in die
Draufsicht: um 90° gedreht (Skizzen-„oben“ = Laufrichtung) und auf Radius 16 skaliert (18 Skizzen-Einheiten = 1 Radius).
Kontaktbogen: `Ausgaben/0.5-a-stilprobe-figur3.png`. Runde 1 (Maske/Helm) und Runde 2 (eisblau, ohne Rot) wurden abgelehnt.
- **Aufbau von oben:** weißes rundes Gewand (`#f5f2ee`, Kontur 2,3 px `#0b0c10`) → Kragen als zwei Schulterstücke in Karmesin
  `#b3142c` mit Goldrand `#e2b84a` → zwei Fuchsfeuer vorn seitlich an den Händen (Kern `#dffbff`, Schein `#5fe3f0`) → große
  aufrechte Spitzohren nach vorn mit rosa Innenseite `#ee8fa6` → weißer Kopf `#eef0f6` mit Mittelscheitel `#c9cfdc` und
  goldener Stirnmarke.
- **Schweife:** weiße Blütenblätter `#f2f4f8` mit türkiser Sichel an der Spitze (`#9fe9f5`, voll deckend über allen Schweifen –
  das ist die Zähl-Information). Fächerwinkel (18 + 17 · n)°, Länge wie Skizze (Spitze ≈ 2,2 × Radius), ab 5 Schweifen jeder
  zweite 16 % kürzer (Spitzen in zwei Reihen). 78 % deckend, **ab 7** grauer (`#d3dae6`) und 56 % deckend mit leichtem Schein an
  den Spitzen – Gegner dahinter bleiben sichtbar. Kontur 1,7 px mit 85 % (Ausnahme zu Abschnitt 12: weiße Schweife brauchen sie
  auf Eis). Bei 9 goldener Zeichenkreis am Boden mit dunkler Unterlage (lesbar auf Eis). Beim Laufen schließt sich der Fächer um 15 %.
- **Erwachen:** Figur × 1,6 (Ausnahme, nur Optik; C Teil 3 freigegeben), große weiße Fuchsgestalt (breiter Rumpf, Kopf mit Wangen und Schnauze, große Ohren mit rosa Innenseite, türkise Augen,
  goldener Halsbogen), 9 Schweife mit Flammenspitzen `#5fe6ff`, Zeichenkreis voll sichtbar, stärkerer Bodenschein.
  Schweife als lodernder Fächer 205° an der Hüfte, höchstens 56 % deckend (Warnkreise bleiben sichtbar).
- **Trefferfläche** bleibt Radius 16; Schweife und Erwachen sind nur Optik.
- Maße als Daten (`artStyle.fox`), Zeichnung `drawFoxSpirit` mit derselben Signatur wie die Zeichner in `classVisuals.js`.

## 13. Effekt-Regeln
- **Eigene Effekte** (Spieler, Verbündete): durchsichtig (Füllung höchstens 55 %), **unter den Gegnern** gezeichnet, nie in
  Rot/Orange (0–30°). Licht additiv nur als Bodenschein.
- **Vorwarnungen IMMER** mit: Füllung `#ff5a28` (18 → 42 %), dunkler Außenkontur (`#2a0806`, 55 %, 4,5 px), Rand `#ff823c`
  (2,5 px), **hellem Innenrand** `#fff1e0` (2 px, 3,5 px nach innen) mit **Pulsieren** (3 Hz, 45 → 95 %) und einem hellen
  Fortschrittsring, der zum Rand wächst. Gilt für Kreise, Kegel und Streifen (`drawKit.warnCircle`, `warnRect`). So ist eine
  Warnung auf jedem Boden lesbar: hell innen auf dunklem Boden, dunkle Kontur auf hellem Boden.
- **Weltdeko** (Lava, Glut, Kristalle, Runen): nie heller oder röter als eine Warnung; Deko pulsiert höchstens halb so stark wie
  eine Warnung und nie mit hellem Innenrand. **Kristalle nie rot oder orange** – auch der Regenbogenkristall der MIMO-Welt
  spart 0–35° aus (✔ seit 0.5 B Teil 2: nur 50–320°, läuft hin und zurück; 40° wäre Legendär-Bernstein).
- „Nie heller/röter als eine Warnung“ heißt messbar: Deko-Farbton außerhalb 0–30° **oder** Helligkeit (Methode Abschnitt 15)
  mindestens 15 Prozentpunkte unter dem Warnrand `#ff823c` und Deckkraft höchstens 60 %.
- In dunklen Welten werden Warnungen, Gegner und Spieler **nach** der Abdunklung gezeichnet (nie im Dunkeln verstecken);
  abgedunkelt wird nur der Boden.
- **Überlappende Warnungen:** Liegen 3 oder mehr Flächen übereinander, wird die Füllung je Fläche auf 25 % gedeckelt, Rand und
  Innenrand bleiben. Höchstens 36 Warnkreise gleichzeitig (besteht seit 0.4, `ENEMY_STRIKE_CAP`, Grund: Lesbarkeit und Leistung).
- ✔ **Seit 0.7 F2 behoben:** Magier-Feuer (Abschnitt 18) ist gold-weiß mit Türkis-Funken (nur Optik über
  `G.effectData.classElementLooks`, Spiel-Element bleibt `fire`). Begleiter-Drache bleibt bis F8 orange. (Der Explosionsrand `#ffc83c`
  ist seit 0.5 Etappe B Warnorange.)
- ✔ **Zeichenreihenfolge seit 0.7 F2:** Alle eigenen Zauber, Geschosse und Explosionen (alle Klassen) liegen unter Gegnern und
  Gegnerwarnungen (`main.js`: `abilities.renderTop` + `combat.renderShots` vor `enemySystem.renderZones`); nur Partikel und Schadenszahlen
  (`combat.renderNumbers`) liegen oben. Eigene Einschlag-Vorschau: fast ohne Füllung, dünner Rand, Ring läuft von außen auf den Rand
  zu – Gegnerwarnungen füllen sich von innen.
- Lava = Gelände, gilt nicht als Deko, Y ≤ 47 %.
- Warnkreis über Lava/Graben: dunkle Unterlage `#2a0806` (35 %) und Außenkontur 6 px (75 %) – Werte in `js/data/artStyle.js` `warn.overTrench`.
- **Hindernisse sind heller als der Boden und haben immer eine Kontur.** Ein Hindernis (alles, wogegen man stößt) hat eine Oberseite
  mit mindestens 15 Y-Punkten Abstand zum hellsten häufigen Bodenton, einen helleren Kantenring (1,5–2 px innen) und eine dunkle
  Außenkontur (2 px, 90 %). Darunter liegt ein Schatten (+5/+7 px, 55 %). Deko ohne Kollision ist immer dunkler als jedes
  Hindernis. Gelände (Lava, Wasser, Abgrund) bekommt eine dunkle Kruste/Kante statt eines Rings. Warnungen bleiben die hellsten Elemente.
- Effekt-Budget je Effektqualität (Abschnitt 16), immer gegen volles Spielfeld messen.

**Befund Vulkan (geprüft im echten Spiel, Bild `Ausgaben/0.5-a-vulkan-warnkreise-heute.png`):** Bestätigt. Der Explosionskreis
des Feuerwichtels (Rand gold `#ffc83c`, Füllung `#ff5a14` mit anfangs nur 9 % Deckkraft) und der Ansturm-Streifen des
Höllenhunds gehen im rotbraunen Boden (`#3a1d14`, gleicher Farbton) mit Lavarissen und Tönung `rgba(255,70,0,0.09)` fast
unter; nur die Helligkeit unterscheidet. Mit hellem Innenrand + dunkler Kontur sind sie in der Stilprobe auf allen Böden
klar lesbar.

**Dichte-Stufe (eingebaut 0.5 Etappe B, aus Leistungsgründen):** ab 24 gleichzeitigen Warnungen entfällt der Fortschrittsring,
ab 32 zusätzlich der orange Rand (Füllung dann +6 % kräftiger). Dunkle Kontur, Füllung und heller pulsierender Innenrand bleiben
immer. Nachweis: `Ausgaben/0.5-b1-dichte-miniboss.png` (Vulkan und Eis mit 34 Warnungen). Einziger Ausnahmefall zur Regel
„Vorwarnungen immer mit …“ oben.

## 14. Elite-Varianten (für Etappe B)
- Kennzeichnung: **rot-goldener Doppelring** – außen `#ff3c28` (2,5 px, mit dunkler Kontur) 8 px vor dem Körperrand, innen
  `#ffd23f` (1,5 px) 4,5 px vor dem Körperrand, dazu ein schwacher roter Schein, der **langsam** atmet (ca. 0,6 Hz – nie im
  3-Hz-Takt der Warnungen). Die dunkle Kontur unter dem roten Ring hält ihn auch auf roten Gegnern sichtbar.
- **Symbol über dem Kopf** in einer dunklen Plakette mit Goldrand (mindestens **17 px** Durchmesser bei 1:1), Zeichen hell
  `#fff1e0`; **höchstens 2 Symbole**. Im Gewühl erkennt man „Variante“ am Ring, die Art am Symbol – das ist so gewollt.
- Gold-Abgrenzung: goldener Zeichenkreis (`#e2b84a`) nur am Boden unter dem Spieler, groß und dünn; Gold an Gegnern nur als
  innerer Variantenring direkt am Körper.
- Symbole (per Code, `drawKit.SYMBOLS`): **schnell** (zwei Pfeilspitzen), **Schild** (Wappenschild), **rasend** (Blitz-Zacke),
  **explodiert** (Bombe mit Zündschnur), **teilt sich** (zwei Kreise), **heilt** (Plus).
- Abgrenzung zur heutigen Kategorie **Elite** (gold, gestrichelt, dreht sich) und zum Mini-Boss (orange gestrichelt): Varianten
  haben durchgehende Ringe + Symbol. Keine Varianten bei Bossen/Mini-Bossen. Vorwarnungen von Varianten zählen zur Obergrenze
  von 36 Warnkreisen.

## 15. Weltstimmung und Helligkeitskurve
Abgeleitet aus der echten Spieloptik (`js/data/worlds.js`: Boden, Tönung, Abdunklung am Rand, Wetter, Deko).
**Helligkeit** = wahrgenommene Helligkeit der Bodengrundfarbe ohne Tönung: (0,299 R + 0,587 G + 0,114 B) / 255.

| Welt | Boden (Helligkeit) | Stimmung heute | Ziel 0.6 (über den Sturmgipfel hinaus) |
|---|---|---|---|
| Wald | `#2f5a2a` (ca. 28 %) | Kacheln, Bäume/Blumen, Blätter + Glühwürmchen | gemalter Waldboden mit Lichtflecken, Augen im Dickicht |
| Vulkan | `#3a1d14` (ca. 14 %) | Kacheln, Lavarisse, Glut/Asche, Rand orange | dunkler, kühlerer Basalt (graubraun), Lava gelblich statt rot, nie heller als Warnungen |
| Eis | `#bcd2e8` (ca. 81 %) | hellste Welt, Schnee | bleibt hell; Warnungen brauchen die dunkle Kontur (Abschnitt 13) |
| Schatten | `#1c1626` (ca. 10 %, Tönung 30 %, Rand 0,75) | fast schwarz, Nebel | Spieler als Lichtquelle (Abdunklung 50 %), Zauber hellen den Boden auf |
| Kristall | `#1d2a3d` (ca. 16 %) | Kristalle Cyan/Violett | Kristalle als einzige Lichtquellen (Licht über `drawKit.light`) |
| Sturmgipfel | gemalter Boden `#343f55` (ca. 24 %) | **Maßstab:** Felsinseln, Klippen, Meer, Runensäulen, Wolkenschatten, Wind, Blitze | Vorlage für alle Welten: gemalter Boden statt Schachbrett, Höhenkanten, Wetter mit Vorwarnung |
| MIMO | `#140b2a` (ca. 7 %) | Sterne, Planeten, Regenbogenrand | kosmisch dunkel, Gold + Sternenstaub, Regenbogen ohne 0–35° |

**Helligkeitskurve** (Boden, Methode oben): Wald 28 → Vulkan 14 → Eis 81 → Schatten 10 → Kristall 16 → Sturmgipfel 24 → MIMO 7 %
(im Spiel wirken Schatten und MIMO durch Tönung und Randabdunklung noch dunkler).
Die Reise wird dunkler, mit zwei bewussten Atempausen (Eis, Sturmgipfel). Ab Schattenreich ist der Spieler Lichtquelle
(Abdunklung je Welt: Schatten 0,5, Kristall 0,5, MIMO 0,35). In keiner Welt darf der Boden heller sein als 85 % oder die
Gefahrfarbe als Grundton haben (Vulkan 0.6 umstellen).

## 16. Spielgefühl
Alles über vorhandene Systeme (`G.ParticleSystem`, Effektqualität `effectData.quality`, `camera.shake`), Budget je Qualität,
gemessen gegen volles Spielfeld (Grenze 12 ms).

| Effekt | Regel / Wert | Budget Niedrig / Mittel / Hoch |
|---|---|---|
| Treffer-Aufblitzen | weiß 0,1 s, Figur +8 %, kurzer Ring (`drawKit.hitFlash`; `e.flash` besteht) | Fläche immer; Ring für 0 / 4 / 6 Gegner je Bild (Messung C Teil 3) |
| Treffer-Stopp | nur schwere Treffer: Krit ≥ 25 % Gegnerleben, Boss-Phase, Ultimative. 0,05 s (Boss 0,08), Obergrenze 0,1 s, danach 0,25 s Pause. Friert nur die Spielwelt ein, nicht Eingabe/HUD. **Einstellung „Treffer-Stopp“** (an/aus) | immer (abschaltbar) |
| Bildschirmwackeln | besteht (`camera.shake`, Einstellung `screenShake`), dezent | wie heute |
| Gegner-Tod | Aufblitzen → Auflösen 0,22 s (schrumpft, wird durchsichtig) → Funken in Körper- und Akzentfarbe (Vorlage `dissolve`) | 4 / 6 / 10 Funken (gesenkt nach Messung C Teil 3) |
| Pinselstrich | sichelförmig, spitz zulaufend, heller Kern, wächst schnell und verblasst (`drawKit.brushStroke`) | 1 je Angriff |
| Licht am Boden | Bodenschein unter dem Spieler; in dunklen Welten Abdunklung **des Bodens** mit Lichtkreis (hell bis 150 px, weich dunkler bis 300 px) + Zauberlichter (additiv, nur auf Böden unter 50 % Helligkeit) | 1 / 5 / 8 Lichter (gesenkt nach Messung C Teil 3), Abdunklung erst ab Mittel |
| Bodenspuren | Pfoten (Fuchsfeuer), Brand, Frost, verblassen in 2,6 s, gepoolt | 0 / 24 / 48 |
| Nachschwingen | Feder (Abschnitt 12) | immer |
| Atmen | ± 2,5 % im Stand | immer |

**Messung Stilprobe** (Edge ohne Grafikkarte, mit erzwungenem Rastern wie `tests/worlds.test.html`; Szene 800 × 460 px mit
80 echten Gegnern, Füchsin mit 9 Schweifen, 4 Warnungen, 5 Varianten): Vulkan 5,5–5,7 ms ohne / 5,6–5,8 ms mit allen neuen
Effekten; Schattenreich 6,0–6,2 ms ohne / 6,9–7,2 ms mit Abdunklung und Lichtern. Partikel 8 / 18 / 29–48. Die Abdunklung
kostet Füllfläche: auf 1280 × 720 hochgerechnet ca. +2 ms → in Etappe C im echten Spiel nachmessen (Leistungstest in
`worlds.test`), bei Bedarf Abdunklung nur auf Hoch.

## 17. UI-Stil
- **Flächen:** Menüfenster fast deckend nachtblau (Werte 11.5), das Spielfeld dahinter abgedunkelt; im HUD keine vollen Kästen über dem Spielfeld.
- **Rahmen (seit 0.7 M1):** violett mit abgeschrägten Ecken und vier Eckrauten, Verzierung nur in den Ecken, vorgebacken (SVG im CSS, keine
  Animation). Weil Violett auch Episch und der Fokus ist, ist es **nie das einzige Zeichen**: Fokus = weißer Rahmen, gewählt = heller Rand
  `#d9c2ff` (Chips zusätzlich Haken), gesperrt = Schloss und gedämpfter Text, Neues = heller Punkt, nicht bezahlbar = Text.
- **Knöpfe:** in Pause, Einstellungen und Rückfragen mit Spitzen links und rechts. Grün nur für die Hauptaktion und „An“ an Schaltern, Gold mit Warnzeichen für
  Unwiderrufliches, Rot und Orange nie in Menüs (gehören den Gegnern).
- **Menüleiste links:** in der Pause breit (Symbol, Name, Taste, Punkt), sonst schmal nur mit Symbolen, Name als Schild beim Darüberfahren;
  auf schmalen Bildschirmen unten. Oben rechts nur vier Knöpfe (Inventar, Fähigkeiten, Talente, Menü).
- **Symbole:** ein Satz gezeichneter Linien-Symbole (24er-Raster, eine Farbe, `js/data/menuIcons.js`) für Leiste, Übersicht, Knöpfe oben
  rechts und Menüknöpfe – keine Emojis in neuen Menüs.
- **Seltenheit an Feldern:** Rauten oben am Rand – 1 Episch, 2 Legendär, 3 MIMO; der Rahmen behält die Seltenheitsfarbe (MIMO wird in M2
  überall zugleich türkis-weiß, 11.4).
- **Schrift (Beschluss 23.12.2026):** eine Zierschrift **nur für Überschriften** – Lizenz vor dem Einbau prüfen (frei für kommerzielle
  Nutzung und Einbettung); Fließtext, Zahlen und HUD bleiben schlicht (Systemschrift).
- **Schriftgrößen** (Fließtext Systemschrift): 12 px Hinweise (Minimum, auch Steam Deck), 13 px Standard/HUD, 18 px
  Menüüberschrift, 22–24 px Welle/Titel, 40 px große Einblendung. Zahlen mit festen Ziffernbreiten.
- **Symbole** in Klassenfarbe (HUD) bzw. Seltenheit (Items, Abschnitt 19).
- **Porträt-Einblendung:** 0,5 s, **nur Ultimative und Bosse**, abschaltbar (Einstellung `ultimatePortrait` seit 0.4), seitlich
  über dunkler Fläche mit Goldlinie, nie über der Spielfeldmitte.

## 18. Feuer-Orange des Magiers (Aufgabe für 0.6)
Heute: `effects.js` fire `#ff7a1a`, Leuchten `#ffb020` (= Legendär), Feuerball `#ff7a1a`/Kern `#fff3a0`/Spur `rgba(255,90,20,0.4)`
(`projectile.js`) – liegt mitten in der Gefahrfarbe. **Vorschlag 0.6:** gold-weiße Flammen (Kern `#fffbe8`, Flamme `#ffe58a`,
Rand `#f2c14e`, Spur mit Türkis-Funken `#7ff5e4` als Magier-Identität), Rauch weiterhin grau. **In 0.5 nichts ändern.**
✔ **Umgesetzt in 0.7 F2** (Werte in `js/data/effects.js`: Element `mageFire`, `mageFx`, Partikel `mageEmber`): Feuerball, Explosion,
Meteor, Feuerregen, Feuer-Talente und Brennen auf Gegnern gold-weiß; dunkler Rand um Feuerball und Brocken.

## 19. Item-Symbole (Vorbereitung Etappe A2) – Regeln, noch keine Symbole
- **Eigene, per Code gezeichnete Symbole** statt System-Emojis (Emojis sehen je Gerät anders aus und passen nicht zum Stil).
  Zeichnung wie die sichtbare Ausrüstung (`itemVisuals.js`/`equipmentLook.js`), auf ein Offscreen-Canvas gecacht.
- **Grundform je Typ immer gleich** (Waffe, Helm, Brust, Hose, Stiefel, Ring, Amulett, Material, Kiste …) – erkennbar als Umriss.
- **Umriss** dunkel 1,5–2 px, **2–3 Schattierungsstufen** (Grundton, Schatten, Glanzkante oben links), Licht von oben links.
- **Seltenheit nur über Rahmen und Leuchten**, nie über die Grundform: Normal schlichter Rahmen, Episch Rahmen + leichter
  Schein, Legendär Rahmen + Schein + Glanzpunkte, MIMO Regenbogenrand (wie heute `--rainbow`) + Sternfunken.
- Materialfarben neutral (Stahl, Holz, Leder, Gold); Element-Akzente klein (Fuchsfeuer, Frost …), **kein Rot/Orange als Fläche**.
- Lesbar ab 24 px (Inventar Handy) bis 64 px (Detailansicht), ohne Text.
