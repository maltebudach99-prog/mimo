# Turm der 100 Prüfungen – Idee des Nutzers (10.12.2026)

Wortgetreu übernommen. **Verbindlich ist, was in `docs/patch-0.6-plan.md` (Abschnitt „Turm-Idee: Abgleich mit MIMO“) und später in
`docs/turm.md` beschlossen wird** – dort steht, wo die Idee an Projektregeln oder frühere Beschlüsse angepasst wird (z. B. kein Server,
Desktop statt Browser/Handy, Namen der Bereiche, Hardcore-Regel).

---

MIMO – Implementierung des Turms der 100 Prüfungen
Du bist mein leitender Game-Developer, Game-Designer und UI/UX-Designer für mein bestehendes Browser-Fantasy-Survival-Spiel MIMO (mimofantasy.de).
Wir wollen ein großes neues Spielsystem entwickeln:
DER TURM DER 100 PRÜFUNGEN
WICHTIG: Du sollst nicht einfach irgendeinen Dungeon programmieren. Ich möchte ein hochwertiges Fantasy-Feature mit einer eigenen visuellen Identität, abwechslungsreichen Räumen, Monstern, Bossen, Loot und einem eigenen Shop.

## 1. Zuerst das bestehende Projekt analysieren
Bevor du Code schreibst:
* Analysiere die gesamte bestehende Projektstruktur.
* Untersuche die vorhandene Spiel-Engine.
* Prüfe das Kampfsystem, Monster, Fähigkeiten, Loot, Inventar und Ausrüstung.
* Prüfe das vorhandene Level- und Speichersystem.
* Prüfe die bestehenden UI-Komponenten und das Design.
* Finde heraus, wie neue Maps und Gegner aktuell implementiert werden.
* Nutze bestehende Systeme und Komponenten, wenn möglich.

Erstelle zuerst einen konkreten Umsetzungsplan.
Überschreibe keine bestehenden Spielfunktionen.
Baue keine zweite unabhängige Kampf- oder Inventar-Engine.
Der Turm muss sich sauber in MIMO integrieren.

## 2. Grundkonzept
Der Turm besitzt insgesamt 100 Ebenen.
Aufbau:
* 10 verschiedene Elementarbereiche.
* Jeder Bereich besitzt genau 10 Ebenen.
* Auf Ebene 10, 20, 30 usw. wartet jeweils ein Boss.
* Die Ebenen 1–9 jedes Bereichs sind normale Monster-Räume.
* Nach jedem Boss beginnt ein komplett neuer Bereich mit einem neuen visuellen Thema.

Die Schwierigkeit steigt kontinuierlich von Ebene 1 bis Ebene 100.
Jeder Bereich muss eine eigene Atmosphäre, eigene Gegner, eigene Bossmechaniken und eigene Belohnungen haben.

## 3. Die 10 Bereiche
Bereich 1 – FEUERREICH (Ebene 1–10)
* Lava, Vulkane, glühende Steine.
* Feuergoblins, Lavahunde, Flammenmagier, Lavagolems.
* Boss auf Ebene 10: Der uralte Flammendrache.

Bereich 2 – WASSERREICH (Ebene 11–20)
* Unterwasser-Ruinen, Wasserfälle, Kristallhöhlen.
* Wassersirenen, Tiefseemonster, Wassergeister.
* Boss: Der Leviathan.

Bereich 3 – ERDREICH (Ebene 21–30)
* Steintempel, Wurzeln, Höhlen und uralte Ruinen.
* Steingolems, Wurzelwesen, Erdwächter.
* Boss: Der Erdtitan.

Bereich 4 – BLITZREICH (Ebene 31–40)
* Sturmtempel, Gewitter, schwebende Inseln.
* Blitzwesen, Donnerbestien, Sturmgeister.
* Boss: Der Donnergott.

Bereich 5 – SCHATTENREICH (Ebene 41–50)
* Dunkle Festungen, Nebel, Schattenportale.
* Schattenassassinen, Nachtwesen, dunkle Magier.
* Boss: Der Fürst der Finsternis.

Bereich 6 – EISREICH (Ebene 51–60)
* Eisfestungen, Gletscher und Schneestürme.
* Frostwölfe, Eishexen, Frostgolems.
* Boss: Die Frostkönigin.

Bereich 7 – GIFTREICH (Ebene 61–70)
* Giftige Sümpfe, Pilzwälder und giftige Höhlen.
* Giftschlangen, Riesenspinnen, mutierte Kreaturen.
* Boss: Der Seuchenkönig.

Bereich 8 – LICHTHIMMEL (Ebene 71–80)
* Himmelsruinen, goldene Tempel und Lichtarchitektur.
* Lichtwächter, himmlische Krieger und gefallene Engel.
* Boss: Der gefallene Erzengel.

Bereich 9 – MASCHINENREICH (Ebene 81–90)
* Mechanische Hallen, Zahnräder und uralte Maschinen.
* Kampfroboter, mechanische Wächter und Konstrukte.
* Boss: Der Maschinenkoloss.

Bereich 10 – CHAOSREICH (Ebene 91–100)
* Dimensionsrisse, kosmische Energie und zerstörte Welten.
* Chaosdämonen, Dimensionswesen und Verderbte.
* Boss auf Ebene 100: Der ultimative Chaosfürst.

## 4. Raumdesign und visuelle Gestaltung
Das visuelle Design ist besonders wichtig!
Der Turm soll sich wie ein hochwertiges Fantasy-RPG anfühlen.
Jeder Bereich bekommt:
* Eigenen Hintergrund.
* Eigene Boden- und Wandgestaltung.
* Eigene Farbpalette.
* Eigene Lichteffekte.
* Eigene Partikel und Umgebungsanimationen.
* Eigene Monsterdesigns.
* Eigene Bossarena.

Innerhalb eines Bereichs sollen die zehn Ebenen dieselbe visuelle Grundgestaltung verwenden.
Die Räume dürfen aber unterschiedliche Hindernisse, Dekorationen und Monsterpositionen besitzen.
Beispiel:
Feuerbereich:
* Dunkle Steinwände.
* Glühende Lavaseen.
* Risse im Boden.
* Funken und Aschepartikel.
* Rote und orangefarbene Lichtquellen.

Wasserbereich:
* Blaue Kristalle.
* Wasserfälle.
* Unterwasser-Effekte.
* Schwebende Blasen.
* Türkise Lichtquellen.

WICHTIG:
Nutze vorhandene Grafikressourcen und den bestehenden Renderstil von MIMO.
Erstelle keine unpassenden Platzhaltergrafiken, wenn passende Assets existieren.
Wenn neue Grafiken benötigt werden, dokumentiere genau, welche Assets fehlen und welche Bildgrößen und Stilvorgaben benötigt werden.

## 5. Monster und Boss-Kämpfe
Jeder Bereich benötigt mehrere unterschiedliche normale Gegner.
Anforderungen:
* Mindestens 4 verschiedene normale Monster pro Bereich.
* Unterschiedliche Lebenspunkte und Angriffswerte.
* Unterschiedliche Bewegungs- und Angriffsmuster.
* Angepasste Monsterfarben und Animationen.
* Höhere Monsterstärke in höheren Ebenen.

Bossanforderungen:
* Jeder der 10 Bosse erhält einen eigenen Namen.
* Eigene Bossgrafik.
* Eigene Bossarena.
* Eigene Fähigkeiten.
* Eigene Angriffsanimationen.
* Mehr Lebenspunkte und Schaden.
* Sichtbare Boss-Lebensleiste.
* Besondere Belohnung nach dem Sieg.

Die Bosse sollen sich unterschiedlich spielen und nicht nur stärkere normale Monster sein.

## 6. Loot und Belohnungen
Integriere das bestehende MIMO-Lootsystem.
Seltenheiten:
* Normal
* Episch
* Legendär
* MIMO

Jeder Bereich bekommt eigene thematisch passende Ausrüstung.
Beispiele:
* Feuer: Flammenklinge, Lavapanzer.
* Wasser: Leviathan-Amulett, Tiefseegewand.
* Erde: Titanenhammer, Steinhaut-Rüstung.
* Blitz: Donnerbogen, Sturmring.
* Schatten: Nachtklinge, Schattenmantel.
* Eis: Frostzepter, Gletscherpanzer.
* Gift: Seuchendolch, Giftrobe.
* Licht: Sonnenklinge, Himmelsrüstung.
* Maschinen: Plasmawaffe, Mechanikerrüstung.
* Chaos: Dimensionsklinge, Chaoskrone.

Die Belohnungen müssen sinnvoll in die vorhandene Item-Balance passen.
Bossbelohnungen sollen besonders attraktiv sein.

## 7. Eigene Turmwährung
Der Turm bekommt eine eigene Währung.
Vorschlag für den Namen: TURMSIEGEL.
Spieler erhalten Turmsiegel durch:
* Besiegen normaler Monster.
* Abschließen einer Ebene.
* Besiegen eines Bosses.
* Besondere Herausforderungen.

Die Währung wird unabhängig vom normalen MIMO-Gold gespeichert.
Sie darf nicht verloren gehen, wenn der Spieler den Turm verlässt.

## 8. Eigener Turmshop
Entwickle einen eigenen Shop innerhalb des Turms.
Design:
* Magischer Händler.
* Eigene Shop-Oberfläche.
* Dunkles Fantasy-Design.
* Lila/blaue Akzente und Glow-Effekte.
* Klare Item-Kacheln.

Kaufbare Gegenstände:
* Heiltränke.
* Temporäre Kampf-Buffs.
* Turm-exklusive Ausrüstung.
* Seltene Materialien.
* Besondere kosmetische Gegenstände.

Jedes Item zeigt:
* Icon.
* Name.
* Beschreibung.
* Seltenheit.
* Preis in Turmsiegeln.

Käufe müssen die Währung korrekt abziehen und Items in das bestehende Inventar übertragen.
Verhindere negative Währungsbestände und doppelte Käufe durch Mehrfachklicks.

## 9. Turm-Startmenü und UI
Erstelle eine eigene Turm-Übersicht.
Folgende Informationen müssen sichtbar sein:
* Titel: DER TURM DER 100 PRÜFUNGEN
* Aktuelle Ebene.
* Höchste erreichte Ebene.
* Aktueller Bereich.
* Boss der aktuellen Zone.
* Turmsiegel-Guthaben.
* Fortschrittsanzeige von 100 Ebenen.
* Button: TURM BETRETEN.
* Button: TURMSHOP.
* Button: ZURÜCK ZUM SPIEL.

Die 100 Ebenen sollen visuell als Fortschrittsübersicht dargestellt werden.
Besiegte Bosse und erreichte Ebenen sollen markiert werden.
Der nächste Boss muss besonders hervorgehoben werden.

## 10. Schwierigkeit und Fortschritt
Die Schwierigkeit muss nachvollziehbar steigen.
* Monster werden stärker.
* Monster erhalten mehr Leben.
* Schaden steigt.
* Gegnerkombinationen werden anspruchsvoller.
* Bossmechaniken werden komplexer.
* Höhere Ebenen bieten bessere Belohnungen.

Keine unfairen Sprünge zwischen den Ebenen.
Die Werte müssen zentral konfigurierbar sein.

## 11. Speichern
Speichere:
* Aktuelle Turmebene.
* Höchste erreichte Ebene.
* Besiegte Bosse.
* Turmsiegel.
* Gekaufte Shop-Items.
* Turmfortschritt.

Nutze das vorhandene MIMO-Speichersystem.
Verhindere, dass Spieler durch Neuladen oder Manipulation versehentlich ihren Fortschritt verlieren.
Falls MIMO bereits serverseitige Speicherung nutzt, muss der Turmfortschritt serverseitig integriert werden. localStorage darf nicht als alleinige vertrauenswürdige Quelle für Währung, Käufe oder Fortschritt verwendet werden.

## 12. Technische Anforderungen
* Bestehende Architektur verwenden.
* Saubere und modulare Implementierung.
* Keine unnötigen Abhängigkeiten.
* Gute Performance.
* Desktop und Smartphone unterstützen.
* Touch-Steuerung beachten.
* Keine Fehler in der Browserkonsole.
* Keine bestehenden Spielfunktionen beschädigen.
* Deutsche Texte und Kommentare.

## 13. Arbeitsweise
Arbeite in diesen Phasen:
- Phase 1: Bestandsaufnahme und Umsetzungsplan.
- Phase 2: Turm-UI und visuelles Design.
- Phase 3: Die zehn Elementarbereiche und Raumgestaltung.
- Phase 4: Monster und Bosse.
- Phase 5: Loot und Turmsiegel.
- Phase 6: Turmshop.
- Phase 7: Speicherung und Fortschritt.
- Phase 8: Tests und Balancing.

Arbeite schrittweise und teste nach jeder Phase.
Erstelle keine riesige unübersichtliche Datei.
Dokumentiere alle neu erstellten Dateien und Änderungen.

WICHTIGSTE REGEL:
Das bestehende MIMO-Spiel muss weiterhin funktionieren. Der Turm ist eine Erweiterung des vorhandenen Spiels und kein eigenständiges neues Spiel.
Beginne jetzt ausschließlich mit der Analyse des Projekts und einem konkreten Umsetzungsplan. Warte danach auf meine Freigabe, bevor du größere Änderungen vornimmst.
