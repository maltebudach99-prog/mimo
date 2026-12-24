# Figuren-Optik der 6 Klassen – Vorgabe für Patch 0.7 (Visual-Overhaul Teil 1)

Auftrag des Nutzers (22.12.2026): vor dem Steam-Release umsetzen. Bau in 0.7, nicht in 0.6.
Vorlage: `Ausgaben/0.7-figuren/konzept-klassen-chatgpt.webp` (KI-Konzeptbild, nur Vorlage, nie ins Spiel oder Repository) und die
Klassenporträts in `assets/portraets/`. Verbindlich bleibt `docs/art-direction.md` (Abschnitte 11–19).

## Ziele
- Eigene Silhouette je Klasse statt einfacher Kugelkörper, vollständig per Canvas gezeichnet.
- Kräftige dunkle Kontur, geometrische Formen, dezente Leuchteffekte.

| Klasse | Erkennungsmerkmal von oben |
|---|---|
| Magier | breite runde Hutkrempe mit geknickter Spitze, petrol/türkis |
| Krieger | breite Schulterplatten, Helmkamm, Schwert |
| Waldläufer | spitze grüne Kapuze, Köcher, Bogen |
| Nekromant | Knochenkrone, schmaler dunkler Mantel, zwei Schädel |
| Bestienzähmer | Hörner, breiter Fellkragen mit Zähnen |
| Geistfüchsin | Fuchsohren, Schweife, roter Kragen (Figur ist seit 0.5 freigegeben, nur angleichen) |

## Anpassungen gegenüber dem Konzeptbild
- **Echte Draufsicht:** Das Bild zeigt Gesichter schräg von vorn. Im Spiel sieht man Kopf, Schultern, Umhang und Waffe von oben, und die
  Figur dreht sich zur Zielrichtung. Gesichter nur auf Titelbildschirm und Porträts.
- **Keine orangen Effekte:** Schwungbogen des Kriegers und Pranke des Bestienzähmers nicht orange/bernstein (Gefahrenfarbe).
- **Kreise um die Figuren** sind Schmuck des Bildes, kein dauerhafter Ring im Spiel.

## Wichtigster Punkt: Ausrüstung
Heute überdeckt volle Ausrüstung (Krone, Schulterplatten, Umhang) die Klasse, die Figuren sehen dann fast gleich aus
(`Ausgaben/0.4-0c1-uebersicht.png`). Das Erkennungsmerkmal muss auch mit legendärer und MIMO-Ausrüstung sichtbar bleiben: Ausrüstung
verändert Material, Farbe und Verzierung und ersetzt nicht die Klassenform. Bestehendes System (`equipmentLook.js`,
`classVisuals.js`, Transmog) erweitern, kein zweites bauen.

## Ablauf
1. Skill `mimo-design` anlegen (`.claude/skills/mimo-design/SKILL.md`, nur lokal): kurz, verweist auf art-direction.md, diese Datei,
   Vorlagen und Prüfschritte; Regeln nicht doppelt aufschreiben.
2. Zuerst nur der **Magier**: ohne, mit legendärer und mit MIMO-Ausrüstung. Nutzer nimmt ab.
3. Danach die übrigen Klassen einzeln oder zu zweit, die Geistfüchsin zuletzt. Paladin (0.8) und Klingentänzerin (0.9) gleich so.
4. Prüfung je Klasse im Spielbild 1:1 (Radius 16 px): 8 Blickrichtungen, Laufen/Angriff, heller und dunkler Boden, 80 Gegner,
   Silhouettentest (alle 6 einfarbig nebeneinander unterscheidbar), Titelbildschirm.
5. Trefferfläche und Werte unverändert, Leistung gleichauf mit vorher, Zeichnung weiter aus dem Cache.

## Vorlage Magier (Nutzer/ChatGPT, 22.12.2026)
Bild: `Ausgaben/0.7-figuren/konzept-magier-stufen-chatgpt.webp` (ohne Ausrüstung, legendär, MIMO). Nur Vorlage wie oben.
- **Übernehmen:** Hut mit breiter Krempe und Kristall bleibt in jeder Stufe, Ausrüstung ändert Stoff, Rand, Schultern und Stabkopf.
- **Anpassen:** Das Bild ist weiter schräg von vorn. Im Spiel: Krempe fast als Kreis, Hutspitze kurz und nach hinten geknickt (zeigt
  zugleich die Blickrichtung), Schultern/Umhang darunter, Stab zur Zielrichtung.
- **MIMO-Fassung:** reines Violett ist die Farbe des Nekromanten und liegt nahe an Episch. Petrol als Klassenfarbe am Hut behalten,
  MIMO über Runen, Kristalle und Schimmer zeigen.
- **Spielgröße:** Figurradius 16 px, kleiner als die kleine Reihe im Bild. Nur Krempe, Kristall, Rand und Stabkopf tragen; feine Runen
  und Stickereien nur auf Titelbildschirm/Porträt.
- Ausrüstung wird einzeln je Platz angelegt: Mischungen (z. B. MIMO-Hut + normaler Umhang) müssen ebenfalls gut aussehen.

**Fassung 2, echte Draufsicht (22.12.2026):** `Ausgaben/0.7-figuren/konzept-magier-draufsicht-chatgpt.webp`
- Übernehmen: Blickwinkel, geknickte Spitze nach hinten, Kristall und Stab nach vorn (Blickrichtung sofort lesbar), petroler Hut,
  MIMO als leuchtender Rand mit Runen und Kristallen.
- Anpassen: Die Krempe verdeckt fast alles, die Figur wirkt wie ein Schild oder Knopf. Krempe kleiner (ca. 70–75 % der Figurbreite), darunter
  Schultern, Ärmel/Hände und ein nach hinten auslaufender, schwingender Umhang sichtbar; Stab seitlich in der Hand statt mittig.
- MIMO-Leuchten schwächer: kein geschlossener heller Ring (Verwechslung mit Schild-/Verbündeten-Ringen), eher einzelne Kristalle + Schimmer.

**Fassung 3 = HAUPTVORLAGE Magier (22.12.2026, Empfehlung Berater):** `Ausgaben/0.7-figuren/konzept-magier-final-chatgpt.webp`
- Hut (Spitze nach hinten, Kristall vorn), Zackenumhang nach hinten, Schultern, zwei Hände, Stab schräg nach vorn. Maßstab für alle Klassen.
- Beim Zeichnen: ohne Ausrüstung Stoffschultern statt Metallplatten; Umhang schmaler und beim Laufen nachschwingend (im Stand kürzer);
  Trefferfläche bleibt Radius 16 px, der Umhang zählt nicht dazu; bei MIMO höchstens 4 Kristalle, Runen nur in groß.
- Größenregel aus art-direction.md Abschnitt 12 einhalten.

## Hauptvorlage Krieger (22.12.2026, Empfehlung Berater)
Bild: `Ausgaben/0.7-figuren/konzept-krieger-final-chatgpt.webp`
- Runder Helm mit rotem Kamm, sehr breite Schultern, Schwert rechts, Schild links, kurzer gerader Umhang. In allen Stufen erkennbar.
- Beim Zeichnen: noch leicht schräg (Visier und Brust sichtbar) → im Spiel Helm als Kreis, Brust weitgehend verdeckt, Schild von oben
  schmal als Bogen/Kante vor der linken Hand. Ohne Ausrüstung kleinere, schlichtere Schulterplatten.
- Schildform und Umhang so wählen, dass der Paladin (0.8) klar anders aussehen kann (z. B. großer Turmschild, langer Umhang).
- Für alle Klassen gleich: Waffe in der rechten Hand (beim Magier-Bild liegt der Stab links → beim Zeichnen angleichen).
- **Umgesetzt F3 (24.12.2026 nachts, Entwurf `entwurf/0.7-krieger/`, im Spiel `js/entities/warriorLook.js`):** laut Nachtauftrag Zweihänder
  **ohne Schild** (Paladin 0.8 bekommt den großen Schild und langen Umhang), kurzer Umhang, breite Schulterplatte rechts, runder Helm, Rot nur am
  Helmbusch. Waffenformen Schwert/Zweihänder/Axt (Doppelkopf)/Streitkolben, Spitze ≤ 2,2 r. Stufen als Kantenfarbe je Teil (Episch Violett,
  Legendär Gold, MIMO Türkis-Weiß). Hieb: Klinge läuft den Bogen `attack.arcDegrees` mit, Spur in Reichweite `attack.range` mit dunklem Rand
  (auf Eis lesbar). Titel: Vorderansicht `warriorLook.drawFront` (Waffe aufgestützt, Kamm als roter Bogen), Inventar Draufsicht. Bilder `Ausgaben/0.7-figuren/krieger/`.
  Fähigkeiten: Grundangriff = Spur an der Klinge, Schwerthieb = breiter Bogen mit Fläche + innerem Bogen, Doppelschlag = zwei Kurven innen→außen,
  die sich kreuzen (X), Schildwall = Ring aus 8 kreisenden Schildplatten, Berserkerwut dünn weiß. Kriegsbanner Stahl/Weiß, Stoff Umhang-Blau. F3 damit vollständig (Abnahme durch den Nutzer offen).

## Hauptvorlage Waldläufer (22.12.2026, Empfehlung Berater)
Bild: `Ausgaben/0.7-figuren/konzept-waldlaeufer-final-chatgpt.webp`
- Tropfenförmige Kapuze mit Spitze nach hinten, Bogen quer vorn, Köcher, Blattumhang. Schmal, klar anders als Krieger und Magier.
- Beim Zeichnen: im Köcher Federn statt Pfeilspitzen; Pfeil gerade und genau in Zielrichtung; Blattumhang mittig nach hinten statt nur
  seitlich; Bogen in Spielgröße dicker, sonst verschwindet er. MIMO-Kristalle sind hier grünlich: gut, jede Klasse behält ihre Farbe.

## Hauptvorlage Nekromant (22.12.2026, Empfehlung Berater)
Bild: `Ausgaben/0.7-figuren/konzept-nekromant-final-chatgpt.webp`
- Knochenkrone, spitzer Kragen, fließender Rauchmantel, Sichel rechts, Seelenflamme links, violetter Außenrand (löst die schlechte Sicht
  auf dunklem Boden).
- Beim Zeichnen: Kopfmitte wirkt wie ein Loch → Haarsträhnen oder Kapuzenfalten mit leichtem Glanz; Kronenzacken ringsum; Hände blass
  statt hautfarben; Mantelstreifen gerade nach hinten und beim Laufen schwingend; Schädel klein und von oben, höchstens Deko – dürfen nicht
  wie Diener oder Gegner aussehen (Treffer-/Dienerzahl!). Legendär und MIMO in Spielgröße stärker trennen (MIMO: weißviolette Kristalle).

## Bestienzähmer – Fassung 1, noch NICHT Hauptvorlage (22.12.2026)
Bild: `Ausgaben/0.7-figuren/konzept-bestienzaehmer-1-chatgpt.webp`
- Übernehmen: Hörner (Ringe bei Legendär), Mähne, Zahnkette, Krallenhandschuh, Peitsche.
- Ändern: wirkt wie ein Tier/Gegner statt wie ein Mensch (Verwechslung mit seinen Begleitern und Minotauren); Pfotensohlen von oben
  falsch und lenken ab; zu viele Teile in ähnlichem Braun. → menschliche Schultern und Arme sichtbar, Fell als ein ruhiger Umhang ohne
  Pfoten, klarer Hell-Dunkel-Unterschied zwischen Mähne, Fell und Haut.

## Hauptvorlage Bestienzähmer (Fassung 2, 22.12.2026, Empfehlung Berater)
Bild: `Ausgaben/0.7-figuren/konzept-bestienzaehmer-final-chatgpt.webp` (ersetzt Fassung 1)
- Mensch mit bemalten Armen, heller Fellumhang, dunkle Mähne, große Hörner, Zahnkette, Peitsche rechts, Krallenhandschuh links.
- Beim Zeichnen: MIMO ist schwächer als Legendär → mehr Leuchten an Hörnern und Fellrand (goldweiß, nicht orange); Peitschenende bewegt
  sich mit; Haut nicht zu orange (Gefahrenfarbe); klar von Minotaurus und Begleitern unterscheidbar (Test nebeneinander).

## Geistfüchsin – Fassung 1 (22.12.2026), Kopf noch falsch
Bild: `Ausgaben/0.7-figuren/konzept-geistfuechsin-1-chatgpt.webp`. Verbindlich bleibt art-direction.md 12.1 (freigegebene Figur).
- Übernehmen: Fächer aus 5 einzeln zählbaren Schweifen mit türkisen Spitzen, Karminkragen mit Goldrand, Fuchsfeuer, Ohrringe, Mondzeichen.
- Ändern: Haarsträhnen vorn lesen sich als Schnurrbart, Kinn sichtbar → runder weißer Haarkopf von oben, kein Gesicht.
- Beim Zeichnen: 1–9 Schweife nach den Regeln in 12.1; Kristalle nie an den Schweifspitzen (stören das Zählen).

## Hauptvorlage Geistfüchsin (Fassung 2, 22.12.2026, Empfehlung Berater)
Bild: `Ausgaben/0.7-figuren/konzept-geistfuechsin-final-chatgpt.webp` (ersetzt Fassung 1; art-direction.md 12.1 bleibt verbindlich)
- Runder weißer Haarkopf, lange Seitensträhnen, 5 zählbare Schweife, Karminkragen, Fuchsfeuer.
- Beim Zeichnen: Streifen Haut unter dem Pony weglassen (Draufsicht); MIMO-Kristalle neben der Figur, Fuchsfeuer deutlich davon trennen.

## Vergleich aller sechs (22.12.2026)
Bild: `Ausgaben/0.7-figuren/vergleich-alle-klassen.png` (aus den Hauptvorlagen, unten etwa Spielgröße, letzte Zeile ohne Farbe)
- Alle sechs sind klein und ohne Farbe an der Form unterscheidbar → Set vollständig, Reihenfolge beim Bau: Magier zuerst.
- Schwächen in Spielgröße: Nekromant am dunkelsten (heller Rand Pflicht); Legendär ↔ MIMO beim Bestienzähmer und Geistfüchsin kaum zu
  unterscheiden → MIMO braucht ein gemeinsames, auch klein sichtbares Merkmal (z. B. sanft pulsierender Rand in Klassenfarbe, ≤ 1 Hz).
- Die Waffen nehmen viel Platz ein: Größenregel aus art-direction.md Abschnitt 12 einhalten.

## Vorlage Begleiter (Nutzer/ChatGPT, 22.12.2026)
Bild: `Ausgaben/0.7-figuren/konzept-begleiter-draufsicht-chatgpt.webp` (Fuchs, Drache, Geisterwolf, Kristallwesen, Schattenkatze). Nur Vorlage.
- **Übernehmen:** echte Draufsicht, fünf klar verschiedene Umrisse, Schweif/Flügel/Splitter als Bewegung.
- **Drache:** grün statt heute rot (`#c0392b`) – besser, weil Rot den Gegnern gehört. Seine Feuerbälle nicht wie Gegnergeschosse aussehen lassen.
- **Fuchs:** Orange liegt im Gefahrenbereich (Farbton 0–30°) → Richtung Goldgelb schieben, heller Schweif. Klar von der Geistfüchsin trennen.
- **Schattenkatze:** auf dunklem Boden (Schattenreich, Turm B5) kaum sichtbar → durchgehende violette Außenkontur, Augen und Schweif leuchten.
- **Geisterwolf:** durchscheinend lassen, nicht mit der Bestie des Bestienzähmers oder Eisgegnern verwechselbar.
- **Spielgröße:** Radius 11 px, viel kleiner als die kleine Reihe im Bild → nur Umriss, Augen, Schweif/Flügel tragen, Schuppen und Fell weglassen.
- Gestrichelter Verbündeten-Ring bleibt. Werte, Trefferfläche und IDs unverändert. Eine Zeichnung für Spiel und Begleiter-Menü.

## Titelfiguren aller Klassen (Entscheidung Nutzer 22.12.2026)
„Auf jeden Fall in dem neuen Charakterdesign.“ Vorlage Magier: `Ausgaben/menue-optik/vorlage-titel-final-chatgpt.webp`; Merkmale der übrigen Klassen
aus den Hauptvorlagen oben (`vergleich-alle-klassen.png`).
- **Dieselbe Figur in zwei Ansichten:** im Spiel von oben, auf dem Titel stehend von vorn mit Gesicht, Händen und Umhang. Gleiche Merkmale, Farben
  und Ausrüstung, damit man sie sofort wiedererkennt. Magier: petroler Hut mit geknickter Spitze, Zackenumhang, Kristallstab.
- Übrige Klassen: Krieger Helm mit rotem Kamm, breite Schultern, Schwert und Schild · Waldläufer grüne Kapuze, Blattumhang, Bogen, Köcher ·
  Nekromant Knochenkrone, Rauchmantel, Sichel, Seelenflamme, zwei Schädel · Bestienzähmer Hörner, Fellumhang, Zahnkette, Peitsche ·
  Geistfüchsin weiße Haare, Fuchsohren, Schweife, Karminkragen, Fuchsfeuer (art-direction.md 12.1 bleibt verbindlich).
- **Klassenmerkmal bleibt immer**, auch mit Helm/Krone: Ausrüstung verändert Material, Rand, Verzierung und Waffe, ersetzt nicht Hut, Kapuze usw.
- Anpassen am Magier-Bild: Kristalle türkis wie in der Klassenvorlage (Violett gehört dem Nekromanten), Stab in der rechten Hand.
- Per Code in Teilen gezeichnet (Körper, Umhang, Kopf, Waffe), ruhige Bewegung (Atmen, Umhang, Leuchten), vorgebacken. Vorhandene Detailstufe
  in `equipmentLook.js`/`titleScene.js` erweitern, kein zweites Ausrüstungssystem.
- Reihenfolge: je Klasse Spielfigur und Titelfigur zusammen bauen, Magier zuerst, Nutzer nimmt ab. Auch für Klassenwahl und Inventar prüfen.

### Vorlage Titelfiguren der übrigen fünf Klassen (Nutzer/ChatGPT, 22.12.2026)
Bild: `Ausgaben/0.7-figuren/konzept-titelfiguren-5-klassen-chatgpt.webp` (Krieger, Waldläufer, Nekromant, Bestienzähmer, Geistfüchsin). Nur Vorlage.
- **Übernehmen:** Stil, Größe und Haltung wie der Magier auf dem Titel, gleiche Augen und Konturen, klare Umrisse, Klassenfarben.
- **Anpassen:**
  - Krieger und andere: viel Goldrand → ohne Ausrüstung schlicht, Gold erst bei Legendär (sonst keine Steigerung sichtbar).
  - Nekromant: Seelenflamme in die freie Hand statt an die Klinge; kurze Sichel wie in der Klassenvorlage statt langer Sense; Schädel schweben
    klein neben ihm statt auf der Brust; Mantel nach unten in Rauch auslaufen lassen.
  - Geistfüchsin: Schweife einzeln zählbar, Anzahl nach den Regeln in art-direction.md 12.1 (Bild zeigt mehr als die verlangten 5).
  - Bestienzähmer: Bemalung der Arme fehlt. Waldläufer: Pfeil und Bogensehne sauber zeichnen.
  - Geistfüchsin, Kleid: im Bild ganz rot; laut art-direction.md ist Karmesin nur für den Kragen erlaubt (Rot gehört den Gegnern) → Kleid weiß,
    Kragen karmesin mit Goldrand.

## Vorlagen normale Gegner und Mini-Bosse (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage
Ordner `Ausgaben/0.7-gegner/`: `vorlage-1-wald`, `-2-untote`, `-3-bestien`, `-4-feuer-eis`, `-5-dunkle-magie-elite`, `-6-mini-bosse` (jeweils `-chatgpt.webp`).
- **Übernehmen:** Umrisse, dunkle Körper, leuchtende Augen, dicke Kontur; alle auch klein erkennbar. Größe, Trefferfläche, Werte, IDs unverändert.
- **Für alle:** im Spiel strenger von oben (Gesicht kaum sichtbar, Augen als Leuchtpunkte vorn). Vereinfacht zeichnen und als Formen-Bild vorbacken,
  viele Gegner gleichzeitig (Leistung). Angriff und Vorwarnung bleiben, wie sie sind.
- **Verwechslung mit Spielfiguren verhindern** (Test nebeneinander, klein und ohne Farbe):
  - Goblinbogenschütze ↔ Waldläufer (grüne Kapuze, Bogen): Kapuze braungrau, Ohren groß.
  - Frosthexe ↔ Magier (Spitzhut, Stab): Hut zerfranst und fast schwarzblau, Eiszapfen am Rand.
  - Minotaurus ↔ Bestienzähmer (Hörner, Fell): deutlich größer, Doppelaxt vorn. Dunkler Magier/Leerenpriester ↔ Klasse Nekromant.
  - Skelettkrieger, Skelettschütze und Gegner „Nekromant“ ↔ Diener des Spielers: Verbündeten-Markierung bleibt Pflicht.
- **Gruppe 5 zu violett** (Violett gehört Nekromant und epischer Beute): Körper fast schwarz, Leuchten je Gegner eigen – Assassine Rosa-Rot, Todesritter
  Eisblau, wie heute in `enemies.js`; Violett nur gedämpft beim Dunklen Magier.
- **Grün:** Augen und Gift matter als die Limette der Heil-Variante (`#c8f04a`). Schleim und Goblin auf Waldboden prüfen (heller Rand).
- **Höllenhund und Feuerwesen:** Glut nie mit hellem Innenrand oder schnellem Pulsieren (gehört der Warnung).
- Mini-Bosse: Spinnenkönigin klar anders als Giftspinne (Eier, Krone, Größe); Ork-Kriegsherr-Banner von oben als flaches Tuch hinter ihm.

## Ideenrunde Effekte und Bewegung (Nutzer/ChatGPT, 23.12.2026) – Einordnung Berater, Vorschlag
1. **Kampfeffekte je Klasse:** übernehmen, zuerst. Nie rot/orange (art-direction.md 11.3, 13); Magier-Feuer wird gold-weiß mit Türkis-Funken (Abschnitt 18).
2. **Item-Drops:** Licht je Seltenheit gibt es schon (`pickups.js`, `itemVisuals.js`) → verfeinern, nicht neu bauen. MIMO-Fund als besonderer Moment.
3. **Animationen:** übernehmen, aber beim Bau per Code (Einzelbild-Reihen von ChatGPT taugen nicht); Schwung von Hut, Umhang, Schweifen nur Optik, Trefferfläche bleibt.
4. **Eliten:** zehn Turm-Eliten sind in 0.6 gebaut, Vorlagen für Todesritter, Schattenassassine und Leerenpriester liegen vor. Offen nur die Elite-VARIANTEN
   normaler Gegner: Hörner/Panzer/Runen zusätzlich zu Ring und Symbol, die bleiben.
5. **Weltobjekte:** übernehmen, je Welt wenige Stücke; Deko immer dunkler als Hindernisse.
6. **Abzeichen:** später in 0.7, zu den Turm-Abzeichen und Namensrahmen aus 0.6 passend.
7. **Weltportale:** auf dem Spielfeld nicht nötig (Weltwechsel läuft über die Weltkarte). Höchstens kurzer Reise-Moment.
8. **Maskottchen:** Pilz-Händler ja, für Spieltipps, Patchnotes und leere Menüs; nicht im Kampf.

## Vorlagen Kampfeffekte und Item-Drops (Nutzer/ChatGPT, 23.12.2026)
Ordner `Ausgaben/0.7-effekte/`: `vorlage-1-magier`, `-2-krieger`, `-3-waldlaeufer`, `-4-nekromant`, `-5-bestienzaehmer`, `-6-geistfuechsin`, `-7-item-drops` (je `-chatgpt.webp`).
Nur Vorlage, KI-Bilder kommen nie ins Spiel, Repository oder auf Steam. Mechanik, Reichweite, Werte und IDs bleiben unverändert; die Texte in `abilities.js`/`de.js` gelten.

**Für alle:**
- Übernehmen: dunkle Kontur, heller Kern, klare Klassenfarbe, Steigerung Start → Flug → Einschlag.
- Die Bilder zeigen Bodeneffekte schräg (Ovale, aufragende Säulen). Im Spiel strenge Draufsicht: runde Kreise, Strahlen sternförmig nach außen.
- Eigene Effekte höchstens 55 % Füllung und unter den Gegnern (art-direction.md 13). Gezeigte Größe ist nicht die Reichweite.

**Magier:** Feuer gold-weiß mit Türkis-Funken = Lösung für art-direction.md 18. Farbe bei Gelbgold halten, nicht Richtung Orange. Schattenkugel NICHT violett (Nekromant), sondern
dunkles Türkis (heute `#2a9d9a`). Eisnova als runder Splitterkranz um den Spieler.
**Krieger:** Weiß/Stahl passt. Schwertschlag, Schwerthieb und Doppelschlag sehen zu gleich aus: schmal / breit und schwer / zwei gekreuzte Bögen. Berserkerwut weiß ist richtig, dünner,
damit die Figur sichtbar bleibt. Schildwall als Schildring um die Figur, nicht als stehendes Schild. Kriegsbanner fehlt.
**Waldläufer:** Pfeile gut. Jagdmond ist falsch: im Spiel silberner Mond, 3 durchbohrende Pfeile, Mondmale, Mondfall, kein Wolf (Wölfe gehören dem Bestienzähmer).
Giftpfeil dunkleres Gelbgrün als der normale Pfeil. Steine der Explosion grau statt orangebraun. Schattenrolle grau-violett, nicht grün.
**Nekromant:** Schattenklinge, Sense, Seelenspeer (Kern Eisblau `#6fd3ff`) und Fluchfeld übernehmen. Herrscherhand ist ein Kraftstoß rundum, keine Knochenhand am Boden.
Schattenlegion = Schattenritter wie heutige Diener, keine Skelette (sonst Verwechslung mit Skelett-Gegnern). Violett ist auch Episch und Menüfarbe: dunkler Körper mit hellem Rand hält es getrennt.
**Bestienzähmer:** Peitsche, Speer, Dornenpeitsche und Netz übernehmen. Bei Fass! springt der echte Wolf, der grüne Geisterwolf höchstens als Schweif. Rudelruf ruft echte Wölfe.
Sand `#d9b38c` nicht Richtung Orange. Kriegshorn trifft rundum: ganzer Ring statt Bogen.
**Geistfüchsin:** am stimmigsten. Geistglut ist ein Glutkreis um die Spielerin, keine einzelne Flamme. Geistkugel und Mondbann übernehmen. Erwachen mit genau 9 zählbaren Schweifen in Draufsicht.
**Item-Drops:** Steigerung übernehmen. Lichtsäulen für Episch, Legendär und MIMO gibt es schon (`itemVisuals.js drawGroundItem`) → weicher Verlauf statt Rechteck, Splitter statt Textsterne.
Normal ohne Säule (sonst zu unruhig bei vielen Drops). Säule hinter Gegnern und Warnungen. MIMO-Splitter ohne Rot und Orange, damit sie nicht wie Gefahr wirken.

## Entfesselte Gegner (Entscheidung Nutzer 23.12.2026)
„Normale Gegner soll ChatGPT nichts erfinden, sondern unsere nehmen.“ → Grundlage sind immer `Ausgaben/0.7-gegner/vorlage-1` bis `-5`, keine neuen Gegner.
Stärkere Fassung = die vorhandenen **Entfesselten** (`js/data/affixes.js`): schnell, Schild, rasend, explodiert, teilt sich, heilt. Doppelring und Symbol bleiben (art-direction.md 14).
Beim Bauen: je Eigenschaft EIN Zusatz, der auf jeden Gegner passt, nicht je Gegner eine neue Zeichnung. Trefferfläche und Werte unverändert.

### Nachtrag Kampfeffekte: Korrekturen und Talent-Fähigkeiten (23.12.2026)
Bilder `Ausgaben/0.7-effekte/vorlage-8-korrekturen-chatgpt.webp` und `vorlage-9-talent-faehigkeiten-chatgpt.webp`. **Bild 8 ersetzt die betroffenen Felder in Bild 1–6.**
- **Nur die Effekte gelten, nicht die Figuren:** Magier ist dort violett mit Kapuze (richtig: petrolfarbener Spitzhut), Krieger schwarz mit Hörnern (richtig: Stahl mit Helmbusch).
- Übernehmen: Schattenkugel Türkis, drei klar verschiedene Schläge, Herrscherhand als Druckwelle (ohne Pfeile), Schattenritter, Fass! mit grauem Wolf, Geistglut,
  Phasensprung, Wintersturm, Opfergabe, Irrlichterkreis, Trugbild.
- Kriegsbanner und Kriegshorn ähneln sich (goldener Sternring): Banner in Weiß/Stahl, Gold nur am Tuch; Horn als Schallwellen in Sand/Blattgrün.
- Jagdmond: Lichtkreis rund, Mondmal klein über dem Gegner; Lichtkegel von oben entfällt (Draufsicht).
- Bestienform: nicht als grauer Wolf (Verwechslung mit dem eigenen Wolf, der weiterkämpft), sondern braune Bestie mit seinen Hörnern und dem hellen Fellkragen, größer als der Wolf.
- Geistglut (stehende Flammen, bleibt 6 s) und Irrlichterkreis (kreisende Kometen, einmalig) bleiben so klar getrennt.

### Vorlagen Entfesselte (23.12.2026) – gut, übernehmen
Bilder `Ausgaben/0.7-gegner/vorlage-7-entfesselte-goblin`, `-8-entfesselte-vergleich`, `-9-entfesselte-uebersicht` (je `-chatgpt.webp`). Gegner sind unsere, Zusätze auf allen gleich.
- Übernehmen: Windstreifen, vier Schildplatten, Risse mit hellen Augen, glühender Kern, grüne Pluszeichen, Plaketten.
  **Gebaut (G2 Teil 2, 24.12.2026):** statt heller Augen werden die Risse heiß (hell mit warmem Schein), sobald er rast – die Augen sitzen je Gegner woanders,
  ein Zusatz soll auf alle passen. Schildplatten: eine je Viertel Schild. Zeichnung `drawKit.variantMarks…`, Farben `artStyle.variant.marks`.
- **Teilt sich** sieht aus wie ein Blitz und damit wie „Rasend“ → glatter, gerader Spalt, die beiden Hälften leicht versetzt. Symbol: zwei getrennte Kreise, kein Unendlich-Zeichen.
- **Ring:** um den Gegner herum, Gegner wird NICHT kleiner (im Bild teils in den Ring gequetscht, der Pestratte fehlt der Schwanz). Kein dunkler Teller dahinter, Boden bleibt sichtbar.
- Glühender Kern ruhig leuchten lassen, kein 3-Hz-Takt (gehört der Warnung). Schildplatten verschwinden, wenn der Schild gebrochen ist.
- Klein zählt der Ring zuerst, dann das Symbol. Auf Höllenhund und Feuerwichtel (Glut) und Eisgolem (Blau) Lesbarkeit prüfen. Zusätze je Eigenschaft einmal vorbacken (viele Gegner).
- Der Feuerwichtel bekommt nie „Explodiert“, Schleime nie „Teilt sich“ (Regeln in `affixes.js`).

### Bestienform (23.12.2026) – Vorlage gut, übernehmen
Bild `Ausgaben/0.7-effekte/vorlage-10-bestienform-chatgpt.webp`, ersetzt das Feld in `vorlage-9`.
- Übernehmen: Hörner, heller Fellkragen, Gürtel, sandfarbene Verwandlung, drei Krallenspuren, klar größer als der graue Wolf.
- **Verwechslung mit dem Gegner Minotaurus** (braun, Hörner, massig; `0.7-gegner/vorlage-3-bestien`/`-9`): großer heller Fellkragen als Erkennungszeichen von oben, Klauen statt Axt,
  Blattgrün aus der Klassenfarbe an Gürtel/Kragen, sandfarbener Bodenschein. Nebeneinander klein und ohne Farbe testen.
- Nur Optik: Trefferfläche bleibt Radius 16. Lichtsäule der Verwandlung in Draufsicht als runder Schein.

## Vorlagen Bewegungen (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage, KI-Bilder nie ins Spiel oder Repository
Bilder: `Ausgaben/0.7-figuren/bewegungen/bewegung-<magier|krieger|waldlaeufer|nekromant|bestienzaehmer|geistfuechsin>-chatgpt.webp`, je 6 Haltungen
(Stand, Laufen 1, Laufen 2, Ausholen, Angriff, Getroffen).
**Nur Haltung und Schwung übernehmen, NICHT Blickwinkel oder Aussehen:** Die Figuren sind schräg von der Seite gezeichnet (Beine, Gesicht, Körper sichtbar).
Im Spiel gilt die strenge Draufsicht aus den Hauptvorlagen und beim Magier der abgenommene Entwurf 2.
**Verbindlich für alle Klassen (Nutzer 23.12.2026).** Umgesetzt beim Magier in F1 Runde 2 (`mageLook.js` `drawStaffTop`, Blatt `f1-angriff.png`).

- **Alle:** Stoff, Haare und Schweife ziehen beim Laufen nach hinten und schwingen abwechselnd zu beiden Seiten. Per Code aus Teilen bewegt, keine Einzelbilder.
  Trefferfläche bleibt Radius 16, Stoff und Waffe zählen nicht dazu. Größenregel ≤ 2,3 × Radius gilt auch in Bewegung (Peitschenhieb und Schwertbogen
  sind Effekte, keine Figurenteile).
- **Angriff darf nicht träger werden:** Der Schaden kommt genau zum gleichen Zeitpunkt wie heute. Ausholen ist nur ein kurzer Rückschwung nach dem letzten Angriff bzw.
  ein sehr kurzer Ansatz ohne Verzögerung. Bei hohem Angriffstempo wird die Bewegung kürzer oder fällt weg, damit nichts zappelt.
- **Getroffen:** kurzes weißes Aufhellen und kleiner Ruck nur in der Zeichnung, die Position ändert sich nicht. Bei vielen Treffern hintereinander begrenzen (kein Flackern).
  Splitter weglassen oder weiß, sie wirken sonst wie eigene Effekte.
- **Magier:** Stab zurück, dann gerade nach vorn, Aufleuchten am Kristall.
- **Krieger:** Schwert von hinten im weiten Bogen, hell stahlblauer Hieb. Im Bild bleibt das Schwert beim Angriff fast stehen → es muss den Bogen mitlaufen. Kamm rot wie in der
  Hauptvorlage (Bild: grau).
- **Waldläufer:** Bogen quer vor der Figur, Sehne spannt sich, Pfeil genau in Zielrichtung. Beste Vorlage der Reihe.
- **Nekromant:** Sichelschwung, Schattenklinge nach vorn. Figur ist im Bild von vorn gezeichnet → von oben und in Zielrichtung drehen.
- **Bestienzähmer:** Peitsche holt in einer S-Kurve aus und schnellt gestreckt nach vorn, sehr gut. Spitze nicht violett, sondern hell knochenfarben.
- **Geistfüchsin:** Schweife legen sich beim Laufen enger zusammen. Im Bild sind meist nur 4 Schweife zu sehen → Anzahl folgt immer dem Spielwert (1–9) und
  bleibt zählbar. art-direction.md 12.1 bleibt verbindlich.

## Vorlage Seltenheitsstufen an Waffen (Nutzer/ChatGPT, 23.12.2026)
Bild `Ausgaben/waffen-idee/seltenheiten/seltenheit-langschwert-chatgpt.webp`, Notizen `Ausgaben/waffen-idee/waffen/notizen.md`. Schon beim Krieger (F3) als Vorlage für das vorhandene
Schwert nutzen: gleiche Form in allen Stufen, Gold nur bei Legendär, MIMO türkis-weiß. Neue Waffen und Waffenboni kommen erst mit 0.8.

## Beschluss MIMO-Farbe (Nutzer, 23.12.2026: „Ja, türkis-weiß“)
MIMO-**Gegenstände** sind überall türkis-weiß, bei allen Klassen: Waffe und Teile an der Figur, Symbole, Beute am Boden, Inventar, Texte (statt heutigem Rosa). Der Leuchtrand um die **Figur** bleibt in
Klassenfarbe. Ergänzt Plan Punkt 3 und art-direction.md. Gegen Eis, Schilde, Magier- und Fuchs-Effekte abgrenzen (Form und Leuchten, nicht nur Farbe).

## Vorlagen Waffen an der Figur und Angriffe (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage, KI-Bilder nie ins Spiel oder Repository
Bilder `Ausgaben/waffen-idee/an-der-figur/` (alle sechs Klassen) und `Ausgaben/waffen-idee/angriffe/` (alle sechs Klassen), Notizen und Abweichungen in
`Ausgaben/waffen-idee/waffen/notizen.md`. Von oben gezeichnet, deshalb gehen sie bei Waffenhaltung und Schwung den älteren Bewegungsbildern vor. Der abgenommene Magier (F1) bleibt. Für F3 Krieger: `figur-krieger-chatgpt.webp` (Haltung) und `angriff-krieger-chatgpt.webp` (Schwung), Großschwert aber
beidhändig ohne Schild wie heute im Spiel. In 0.7 nur für vorhandene Waffen und nur das Aussehen: Schaden, Reichweite und Zeitpunkt unverändert. Neue Waffen und eigene Angriffe je Waffe kommen mit 0.8.
