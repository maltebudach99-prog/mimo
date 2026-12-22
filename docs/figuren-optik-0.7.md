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
