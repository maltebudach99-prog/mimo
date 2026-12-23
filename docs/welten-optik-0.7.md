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

## Bild-Vorlagen (Nutzer/ChatGPT, ab 22.12.2026) – nur Vorlage, KI-Bilder nie ins Spiel oder Repository
### Vulkanische Hölle: `Ausgaben/0.7-welten/vorlage-vulkan-chatgpt.webp`
- **Übernehmen:** Boden aus großen dunklen Basaltplatten mit wenigen gelblich glimmenden Fugen, ruhige Kampfmitte, Rand aus schwarzem Fels,
  Lavaflüssen, kleinem Krater und Rauch. Warnkreis und Figur sind sofort zu sehen.
- **Anpassen:**
  - Lava am Rand ist zu hell und zu orange → gedämpfter, dunkelrot bis gelblich (Stilblatt 11.1); Flammen an den Felsspitzen weglassen,
    sie sehen wie Gegner/Geschosse aus.
  - Felsen strenger von oben (im Bild leicht schräg). Figur nur Größenvergleich, im Spiel die Draufsicht aus `figuren-optik-0.7.md` und kleiner.
  - Das Spielfeld ist größer als der Bildschirm: der prächtige Rand ist nur am Feldrand zu sehen. Im Feld braucht es ruhige, flache Abwechslung
    (Plattengrößen, erstarrte Lava, Aschefelder, einzelne Fugen-Gruppen), damit es unterwegs nicht leer wirkt.

### MIMO-Dimension: `Ausgaben/0.7-welten/vorlage-mimo-dimension-chatgpt.webp`
- **Übernehmen:** fast schwarzvioletter Plattenboden, Glasplatten mit Sternen, feine Goldlinien, blasse Runenkreise als flache Abwechslung;
  am Rand Abbruch ins All mit Portal, Steininseln, Kristallen, goldenen Ringkörpern und Energieströmen. Mitte ruhig, Warnung klar.
- **Anpassen:**
  - Runenkreise im Boden dürfen nicht wie eine Warnung oder der Zeichenkreis der Geistfüchsin wirken → blass, ohne Füllung, ohne Pulsieren, kleiner Kontrast.
  - Goldlinien kühler/blasser als legendäre Beute, damit Drops auffallen. Sterne in den Glasplatten nicht wie aufhebbare Dinge zeichnen.
  - Violett dominiert → klar vom Schattenreich trennen: hier Cyan, Magenta, Gold und Sterne, dort Nebel und Ruinen. Regenbogen (50–320°) sparsam
    am Rand, damit die Welt zum Namen MIMO passt.
  - Bögen, Säulen und Portal strenger von oben.

### Verzauberter Wald: `Ausgaben/0.7-welten/vorlage-wald-chatgpt.webp`
- **Übernehmen:** sattes, ruhiges Dunkelgrün mit Moosflecken, Pfaden, Trittsteinen und Lichtflecken; am Rand Baumkronen, Wurzeln, Moosfelsen,
  Bach, Teich mit Seerosen, türkise Leuchtpilze, weiße/violette/hellblaue Blumen, Augen im Dickicht.
- **Anpassen:**
  - Bäume und Wasserfall sind von schräg vorn gezeichnet → Baumkronen als runde Dächer von oben, Wasserfall als flache Stufe im Bach.
  - Gelbe Lichtflecken und Glühwürmchen matter, sonst wirken sie wie Glüglü-Münzen oder Beute am Boden.
  - Leuchtendes Baumloch gelblich statt orange. Augen im Dickicht blinzeln selten und bleiben außerhalb des Felds (keine Gegner-Verwechslung).
  - Grüne Gegner (Schleim, Goblin) müssen sich vom Boden abheben → dunkle Kontur prüfen. Helligkeitskurve (Wald ≈ 28 %) einhalten.
- **Fassung 2 (ruhiger): `Ausgaben/0.7-welten/vorlage-wald-2-ruhig-chatgpt.webp`** → Maßstab für die Kampffläche (Ruhe, Helligkeit) und den Bach
  ohne Wasserfall. Pfade, Trittsteine und Moosflecken aus Fassung 1 kommen matt und verstreut dazu, sonst wirkt das große Feld leer.
  Empfehlung Berater: beide Fassungen zusammen verwenden.

### Eisreich: `Ausgaben/0.7-welten/vorlage-eisreich-chatgpt.webp`
- **Übernehmen:** helles Blaugrau statt Reinweiß, Schneewehen, kleine Eisplatten, gefrorene Seen mit Rissen; Rand mit Burgresten, Banner,
  verschneiten Tannen, Eiskristallen, Polarlicht.
- **Anpassen:** Warnungen auf hellem Boden mit dunkler Kontur (im Bild am schwächsten von allen Welten) · Tannen, Bögen, Treppe von oben ·
  Polarlicht als Schimmer über dem Boden/Rand statt Himmel · Eisgegner und eingefrorene Gegner vom Boden abheben · Seen sind nur Boden, bremsen nicht.

### Schattenreich: `Ausgaben/0.7-welten/vorlage-schattenreich-chatgpt.webp`
- **Übernehmen:** fast schwarzer Boden mit zerbrochenen Platten, Nebel am Rand, tote Bäume, Ruinen, Grabsteine mit Runen, violettes Portal,
  Lichtschein um die Figur. Klar anders als die MIMO-Dimension (kein Gold, keine Sterne).
- **Anpassen:** Runenkreise noch blasser oder zerbrochen, damit sie keiner für einen Angriff hält (Leerenpriester!) · christliche Kreuze durch schlichte
  Grabsteine ersetzen · dunkle Gegner und Nekromant brauchen hellen Rand · Nebel nie über Warnungen.

### Kristallhöhlen: `Ausgaben/0.7-welten/vorlage-kristallhoehlen-chatgpt.webp`
- **Übernehmen:** blaugrauer Höhlenboden mit türkisen Adern, Pfützen mit Spiegelung, Kristalle in Cyan und Rosa als einzige Lichtquellen.
- **Anpassen:** kleine Kristalle in Pfützen und im Feld weglassen oder matt (sehen wie Beute/Materialien aus) · Tropfsteine und Wasserfälle von oben ·
  Rosa Richtung Violett-Magenta, nie rötlich · Leuchten der Adern gedämpft.

**Stand 23.12.2026:** Vorlagen für 6 Welten vollständig; Sturmgipfel bleibt Maßstab und wird nur verfeinert.

## Vorlagen Weltobjekte (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage, KI-Bilder nie ins Spiel oder Repository
Bilder: `Ausgaben/0.7-welten/objekte-<wald|vulkan|eisreich|schattenreich|kristallhoehlen|sturmgipfel|mimo-dimension>-chatgpt.webp`.
Links die Objekte groß und klein, rechts eine Szene. Alle 21 Deko-Objekte aus `js/data/worlds.js` sind dabei (`kinds`, IDs unverändert).
**Achtung Beschriftung:** Bei Wald, Vulkan, Kristallhöhlen und MIMO stehen die Objekte in **Zeilen**, die Spalten sind Varianten. Die Schilder
unten passen dort nicht zu den Spalten (Wald: oben Baum, Mitte Busch, unten Blumen).

- **Für alle:** ruhige Kampfmitte, dunkle Kontur, 2–3 Varianten je Objekt und Lesbarkeit in klein übernehmen. Objekte sind von schräg vorn
  gezeichnet → im Spiel strenger von oben. Deko hat keine Wirkung und blockiert nicht: Im Feld klein, flach und matt, große Formen nur am Rand.
  Nichts darf wie Beute, Gegner oder Warnung aussehen.
- **Wald:** Blattbüschel-Kronen, drei Grüntöne, Blumen weiß/violett/blau. Am stärksten von oben. Stamm weglassen; Baum und Busch klar in der Größe
  trennen; helles Gelbgrün dämpfen; Wasserfall als flache Stufe.
- **Vulkan:** Basaltinseln in der Lava, spitze Felsen, drei Schädelformen. Lava zu rot-orange → dunkelrot bis gelblich, matt, ohne hellen Rand;
  Lavapfütze im Feld am wichtigsten (sieht sonst wie eine Gefahrenfläche aus) → fast erstarrt zeichnen. Schädel matter als Knochengegner.
- **Eisreich:** Schnee auf dunklem Fels, Schneehaufen, Kristalle. Kristalle weniger leuchtend; gefrorener Fels nicht wie die Eisblöcke des
  Frostriesen (dort wirken sie als Hindernis). Boden etwas kühler halten, damit Schnee und Warnungen sich abheben.
- **Schattenreich:** knorrige Bäume, Schädel, Bögen, Nebel. Irrlicht zu auffällig (sieht aus wie Seelenflamme des Nekromanten, Fuchsfeuer oder Beute)
  → klein, fahl, ohne hellen Kern. Kreuz durch schlichten Grabstein ersetzen. Bäume von oben als flacher Astkranz.
- **Kristallhöhlen:** drei klar verschiedene Formen, Adern im Boden, Höhlenrand. Edelsteine sehen genau wie aufhebbare Beute aus → halb im Stein
  steckend und matt. Kleine Kristalle in den Pfützen weglassen. Tropfsteine nur als Schatten am Rand.
- **Sturmgipfel (erste Vorlage):** Runensäule, Sturmfels, Wolkenfetzen, ruhiger blaugrauer Boden. Runen sind violett → **Gold wie heute** (Steckbrief 6).
  Schwebende Inseln, Wolkenmeer und Klippen fehlen im Bild und **bleiben**. Wolken halbdurchsichtig, nie über Gegnern oder Warnungen. Nur Feinschliff.
- **MIMO-Dimension:** Stern, Kristallinsel, Planet mit Ring, Portale am Rand. Stern mit Goldrand sieht wie legendäre Beute aus → flach und blass im
  Boden. Goldringe kühler. „Regenbogenkristall“ ist im Bild einfarbig → Farbverlauf 50–320°. Mehr Cyan/Magenta gegen die Verwechslung mit dem
  Schattenreich. Runenkreise noch blasser.

**Stand 23.12.2026:** Weltobjekte für alle 7 Welten vollständig, keine neue ChatGPT-Runde nötig.
