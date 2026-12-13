# Welten-Optik – Steckbriefe für den Visual-Overhaul (0.7)

Beratungs-Chat, 13.12.2026. Grundlage: Welten-Vorlage des Nutzers (englisch, 13.12.2026), vom Berater an MIMO angepasst
(„pass alles so an, dass es zu uns passt“ – freigegeben vom Nutzer). **Kein Bau in 0.6.** Gehört zu **0.7 Visual-Overhaul Teil 2
(Welten)**, `docs/roadmap.md`. Verbindlich bleiben `docs/art-direction.md` (Stilblatt, v. a. Abschnitte 11, 13, 15) und die heutige
Sturmgipfel-Optik als Maßstab.

## Was angepasst wurde (gegenüber der Vorlage)

| Vorlage | Anpassung | Grund |
|---|---|---|
| Englische Namen („Ice Kingdom“, „Storm Peaks“ …) | Spielnamen bleiben deutsch: Verzauberter Wald, Vulkanische Hölle, Eisreich, Schattenreich, Kristallhöhlen, Sturmgipfel, MIMO-Dimension | Projektregel: Texte auf Deutsch; Namen über `G.t` |
| „multiplayer game“ | gestrichen – MIMO ist Einzelspieler | sonst falsche Richtung |
| Vulkan „orange, red“ | dunkler, kühler Basalt (graubraun), Lava gelblich/dunkelrot glimmend, kein Orange als Fläche | Rot/Orange (0–30°) gehört Gegnern und Warnungen (Stilblatt 11.1, 13, 15); 0.5 verschwanden dort die Warnkreise |
| „collision data … preserve“ | Es gibt **kein** Kollisionssystem (Fund 0.6 Etappe 0). Alle Bäume, Burgen, Ruinen sind Deko ohne Wirkung | Deko darf nichts blockieren und nichts verdecken |
| Berge, Gipfel, schwebende Inseln | nur als Rand-, Klippen- und Hintergrundelemente | Spiel ist Draufsicht (Stilblatt 1) |
| Schwebende Felsen bei Schatten **und** Sturmgipfel | gehören dem Sturmgipfel; Schattenreich bekommt Ruinen, Nebelsenken, schwebende Splitter/Runen | jede Welt eigene Erkennungsmerkmale |
| MIMO „rainbow, cyan, magenta“ als Gesamtbild | dunkle, ruhige Kampffläche (Tiefviolett/Schwarz, Sternennebel), Farbenpracht nur am Rand, in Energieströmen und Strukturen; Regenbogen ohne 0–35° | Lesbarkeit von Geschossen, Elite-Ringen, Warnungen; Stilblatt 13/15 |
| „visually spectacular“ überall | Pracht am Rand und im Hintergrund, Kampfmitte ruhig | Stilblatt 8: Spieler, Gegner, Warnungen sind immer am besten erkennbar |
| Sturmgipfel neu gestalten | Feinschliff statt Neubau | heutige Optik ist der Maßstab (Stilblatt 15) |

## Feste Regeln für alle Welten
1. IDs `forest`, `volcano`, `ice`, `shadow`, `crystal`, `storm`, `mimo`, Freischaltungen, Wellen, Spielfeldgröße, Spawn-Logik
   bleiben unverändert. Nur Zeichnen (Boden, Rand, Deko, Licht, Partikel, Tönung) ändert sich; Werte in `js/data/worlds.js`, Logik getrennt.
2. **Lesbarkeit vor Pracht:** Deko nie heller oder röter als eine Warnung, pulsiert höchstens halb so stark, nie mit hellem Innenrand
   (Stilblatt 13). Große Deko (Bäume, Burgen, Säulen) steht am Rand oder ist flach/halbdurchsichtig; nichts verdeckt Gegner oder Warnungen.
3. **Helligkeitskurve** bleibt (Stilblatt 15): Wald 28 → Vulkan ≈ 14 → Eis ≈ 81 (Atempause) → Schatten 10 → Kristall 16 →
   Sturmgipfel 24 (Atempause) → MIMO 7 %. Kein Boden über 85 %, keiner mit Gefahrfarbe als Grundton.
4. **Gemalter Boden statt Schachbrett** wie beim Sturmgipfel; Höhenkanten/Klippen am Rand; Wetter nur mit Vorwarnung.
5. **Leistung:** Böden und große Deko als vorgezeichnete Bilder (Cache wie die Formen-Bilder aus 0.5 C 3b), nicht jedes Bild neu.
   Leistungstest `worlds` ≤ 12 ms bleibt; Partikel im Effekt-Budget je Effektqualität.
6. Jede Welt mit Kontaktbogen (16:9, ≥ 960×540, 1:1-Ausschnitte; volles Spielfeld mit Warnungen, Elite-Varianten, Geschossen),
   art-director prüft vorher/nachher.
7. Einheitlicher Stil: stilisiert, kräftig, handgemalt wirkend (Stilblatt 2); jede Welt hat 2–3 eigene Erkennungsmerkmale.

## Steckbriefe

### 1. Verzauberter Wald (`forest`) – frei von Anfang an
Einladend, lebendig, hell. **Merkmale:** riesige stilisierte Bäume am Rand (Kronen als Schattenwurf ins Feld), leuchtende Pilze,
Blumen und Büsche, moosige Felsen, kleine Teiche und Bäche (flach, nur Boden). Augen im Dickicht (Stilblatt 5).
**Farben:** sattes Grün, Türkis, warme Lichtflecken. **Partikel:** Blätter, Pollen, Glühwürmchen.

### 2. Vulkanische Hölle (`volcano`) – Wald Welle 10
Heiß und bedrohlich, aber über **Dunkelheit und Glut**, nicht über Orange. **Merkmale:** dunkler graubrauner Basalt, glimmende Risse
(gelblich/dunkelrot, gedämpft), Lavaflüsse am Rand, Vulkankegel als Randsilhouette, Rauchschwaden.
**Farben:** Basaltgrau-braun, Schwarz, gedämpftes Glutgelb; **kein Orange als Fläche**. **Partikel:** Asche, wenige Glutfunken.
Prüfpunkt: Warnkreise und Feuerwichtel-Explosionen müssen auf jedem Bodenstück klar lesbar sein.

### 3. Eisreich (`ice`) – Vulkan Welle 10
Magisch, gefroren, erhaben – die helle Atempause. **Merkmale:** große Eisformationen und Eisburg-Teile am Rand, verschneiter Boden,
zugefrorene Seen (glatte, leicht spiegelnde Flächen), verschneite Bäume, blau leuchtende Kristalle.
**Farben:** Weiß, Eisblau, Türkis. **Partikel:** Schnee, Polarlicht am Himmel/Rand.
Prüfpunkt: Warnungen brauchen die dunkle Kontur; eingefrorene Gegner abheben (Kleinkram 0.7).

### 4. Schattenreich (`shadow`) – Eisreich Welle 10
Geheimnisvoll und übernatürlich; der Spieler ist die Lichtquelle. **Merkmale:** Schattenwald als Randsilhouette, verfluchte Ruinen,
violette Portale (am Rand, nicht im Kampffeld), schwebende Runen/Splitter, Nebelsenken, leuchtende Symbole am Boden (schwach).
**Farben:** Schwarz, Dunkelviolett, Violett-Blau. **Partikel:** Schattenrauch. Abdunklung 0,5 bleibt.

### 5. Kristallhöhlen (`crystal`) – Schattenreich Welle 10
Prächtig und funkelnd – Kristalle sind die einzigen Lichtquellen. **Merkmale:** mächtige Kristallformationen an den Höhlenwänden,
bunte Edelsteine, unterirdische Seen mit Spiegelung, Mineraladern im Boden.
**Farben:** Cyan, Türkis, Rosa, Violett; **Kristalle nie rot/orange**. **Partikel:** funkelnde Splitter. Licht über `drawKit.light`.

### 6. Sturmgipfel (`storm`) – Kristallhöhlen Welle 10
Mächtig und episch – **Maßstab aller Welten, nur Feinschliff.** **Merkmale (bestehen):** schwebende Felsinseln über dem Wolkenmeer,
Klippen, Runensäulen (Gold), Wolkenschatten, Wind, Blitze mit Vorwarnung, Bergpfade.
**Farben:** Dunkelblau, Grau, Elektroblau, Gold der Runen. Nichts entfernen, was heute wirkt.

### 7. MIMO-Dimension (`mimo`) – Sturmgipfel Welle 30
Das Ende des Spiels: fremdartig, außergewöhnlich, die eindrucksvollste Welt – **aber mit ruhiger Kampfmitte.**
**Merkmale:** schwebende Inseln und kosmische Portale am Rand, seltsame geometrische Strukturen, leuchtende Plattformen
(flach im Boden), farbige Energieströme über den Rand, Sterne und Nebel im Hintergrund, Gold-Akzente.
**Farben:** tiefes Violett/Schwarz als Fläche; Cyan, Magenta, Gold und Regenbogen (nur 50–320°, ohne 0–35°) als Akzente.
**Partikel:** Sternenstaub. Prüfpunkt: Geschosse, Elite-Ringe und Warnungen auf vollem Feld klar lesbar; MIMO-Seltenheitsring ohne
Orange (Roadmap 0.7) passend dazu.

## Vorgehen in 0.7 (Vorschlag)
1. Stilprobe: Vulkan (größter Regelverstoß heute) + MIMO (Höhepunkt) als Kontaktbogen, Freigabe durch den Nutzer.
2. Dann Wald, Eis, Schatten, Kristall; Sturmgipfel zuletzt als Feinschliff.
3. Je Welt: art-director (Kontaktbogen, Regeln 2–3), tester (`-Only worlds,polish`), Leistungstest ≤ 12 ms.
4. Der Turm (0.6) bekommt eigene Innenräume – diese Steckbriefe gelten nur für die 7 Welten, Überschneidungen (z. B. Glut, Frost)
   bewusst unterschiedlich halten (Turm = Innenraum/Architektur, Welten = Landschaft).
