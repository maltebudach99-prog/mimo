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
