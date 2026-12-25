# Menü-Optik – Vorgabe für das Turm-Menü (0.6) und alle Menüs (0.7, Visual-Overhaul Teil 2)

Auftrag und Entscheidungen des Nutzers vom 22.12.2026. Gesammelt vom Beratungs-Chat, wird mit jeder neuen Skizze ergänzt.

## Reihenfolge (Nutzer: „Ja, so machen“)
1. **0.6:** Das Turm-Menü (nach allen Bossen, vor T5) wird das erste Menü im neuen Stil = Probe. Aufbau: `docs/patch-0.6-plan.md`,
   Abschnitt „Nutzerwunsch Turm-Menü“. Rahmen, Knöpfe und Symbole gleich so bauen, dass 0.7 sie weiterverwendet.
2. **0.7:** gemeinsamer Rahmen/Knöpfe/Menüleiste → Talente → Inventar/Shop/Crafting → übrige Menüs → Titel und Kampfanzeige.
3. Je Menü zuerst ein Entwurf als Bild und das OK des Nutzers, dann der Bau. In 0.6 bleiben alle anderen Menüs unverändert.

## Vorlagen (nur Vorlage, KI-Bilder nie ins Spiel oder Repository)
| Bild | Zeigt | Gilt für |
|---|---|---|
| `Ausgaben/menue-optik/vorlage-alle-menues-2-chatgpt.webp` | 17 Menüs im Querformat | **Hauptvorlage Stil und Aufteilung** |
| `Ausgaben/menue-optik/vorlage-pause-menueleiste-chatgpt.webp` | Pause und Menüleiste | **Hauptvorlage Pause und Menüleiste** |
| `Ausgaben/menue-optik/vorlage-titel-final-chatgpt.webp` | Titel mit Magier im neuen Klassendesign | **Hauptvorlage Titel** |
| `Ausgaben/menue-optik/vorlage-titel-2-neue-figur-chatgpt.webp` | Titel, Figur mit Krone | nur zum Vergleich, ersetzt |
| `Ausgaben/menue-optik/vorlage-titel-1-heutige-figur-chatgpt.webp` | Titel mit heutiger Figur | nur zum Vergleich, ersetzt |
| `Ausgaben/menue-optik/vorlage-talente-chatgpt.webp` | Talente (Leiste dort veraltet) | **Hauptvorlage Talente** |
| `Ausgaben/menue-optik/vorlage-begleiter-menue-chatgpt.webp` | Begleiter-Karten | Begleiter-Menü |
| `Ausgaben/menue-optik/vorlage-shop-haendler-chatgpt.webp` | Pilz-Händler, 5 Gesichter | **Hauptvorlage Händler** |
| `Ausgaben/menue-optik/vorlage-inventar-chatgpt.webp` | Inventar, dreispaltig | **Hauptvorlage Inventar** |
| `Ausgaben/menue-optik/vorlage-shop-chatgpt.webp` | Shop mit Händler und 8 Truhen | **Hauptvorlage Glüglü-Shop** |
| `Ausgaben/menue-optik/vorlage-crafting-rezepte-chatgpt.webp` | Crafting, Reiter Rezepte | **Hauptvorlage Crafting** |
| `Ausgaben/menue-optik/vorlage-crafting-verbessern-chatgpt.webp` | Crafting, Reiter Verbessern | **Hauptvorlage Verbessern** |
| `Ausgaben/menue-optik/vorlage-kampfanzeige-chatgpt.webp` | Anzeige im Kampf | **Hauptvorlage Kampfanzeige** |
| `Ausgaben/menue-optik/vorlage-kampfanzeige-boss-chatgpt.webp` | Anzeige im Bosskampf | nur Bossleiste und Fähigkeits-Zustände, NICHT die Aufteilung |
| `Ausgaben/menue-optik/vorlage-weltkarte-chatgpt.webp` | Weltkarte mit 7 Inseln und Turm | **Hauptvorlage Weltkarte** |
| `Ausgaben/menue-optik/vorlage-quests-chatgpt.webp` | Quests & Erfolge, Reiter Quests | **Hauptvorlage Quests & Erfolge** |
| `Ausgaben/menue-optik/vorlage-faehigkeiten-chatgpt.webp` | Fähigkeiten | **Hauptvorlage Fähigkeiten** |
| `Ausgaben/menue-optik/vorlage-meisterschaft-chatgpt.webp` | Meisterschaft | **Hauptvorlage Meisterschaft** |
| `Ausgaben/menue-optik/vorlage-prestige-chatgpt.webp` | Prestige | **Hauptvorlage Prestige** |
| `Ausgaben/menue-optik/vorlage-klassenwahl-chatgpt.webp` | Klassenwahl | **Hauptvorlage Klassenwahl** |
| `Ausgaben/menue-optik/vorlage-verbesserung-waehlen-chatgpt.webp` | Wähle eine Verbesserung | **Hauptvorlage Stufenaufstieg** |
| `Ausgaben/menue-optik/vorlage-niederlage-chatgpt.webp` | Du bist gefallen! | **Hauptvorlage Niederlage** |
| `Ausgaben/menue-optik/vorlage-truhe-oeffnen-chatgpt.webp` | Truhe in 4 Stufen | **Hauptvorlage Truhe öffnen** |
| `Ausgaben/menue-optik/vorlage-gegenstand-erhalten-chatgpt.webp` | Gegenstand aus der Truhe | **Hauptvorlage Gegenstand erhalten** |
| `Ausgaben/menue-optik/vorlage-alle-menues-chatgpt.webp` | 18 Menüs, Fassung 1 | nur zum Vergleich, durch Fassung 2 ersetzt |
| `Ausgaben/turm-t4/entwurf-turm-menue-chatgpt.webp` | Turm-Menü | Turm-Menü (0.6) |
| `Ausgaben/0.7-figuren/konzept-begleiter-draufsicht-chatgpt.webp` | Begleiter von oben | Regeln in `docs/figuren-optik-0.7.md` |

## Stil (übernehmen)
- Nachtblaue Flächen, violett leuchtender Rahmen mit abgeschrägten Ecken, Kristalle/Ranken nur in den Ecken.
- Überschrift mit Symbol und Zierlinie, Knöpfe mit Spitzen links und rechts, einheitliche gezeichnete Symbole statt Emojis (`G.icons`).
- Querformat, zwei- oder dreispaltig. Menüleiste links zum direkten Wechseln: in der Pause breit mit Namen, sonst schmal nur mit Symbolen.

## Regeln
- **Nur Optik und Navigation.** Texte, Werte, Knöpfe und Funktionen kommen aus dem Spiel. Was die Bilder dazu erfinden, wird nicht gebaut.
- **Violett nicht als einziges Zeichen:** Violett ist auch Episch und der Fokus. Ausgewählt, gesperrt, gewählt und nicht bezahlbar müssen
  auch ohne Farbe erkennbar sein (heller Rahmen, Schloss, Haken, Text).
- Rot und Orange bleiben Gegnern und Gefahr vorbehalten.
- Zierschrift nur für Überschriften, Fließtext schlicht und ab 12 px. Schriftlizenz für Steam prüfen.
- Verzierungen vorgebacken/ohne Leistungskosten. Controller, Tastatur, Touch, schmale Bildschirme und `G.t` funktionieren wie heute.
- Vorhandene Menüs umbauen, keine zweiten daneben. Kein Speicherbezug.
- Vor dem Bau `docs/art-direction.md` 11.5 und 17 anpassen (beschreiben heute den Gold-Stil).

## Je Menü
- **Menüleiste links:** nur vorhandene Menüs. Neues Spiel/Laden/Beenden gehört auf Titel und Pause.
- **Pause:** Säulen mit violetten Flammen (Fassung 2); alle heutigen Knöpfe bleiben (auch Export, Import, Sicherung).
- **Titel:** Die vorhandene Szene mit der eigenen Figur bleibt. Neuer Stil nur für Logo, Knöpfe und Rahmen.
- **Klassenwahl:** 6 Klassen mit echten Namen (Waldläufer, nicht Jäger).
- **Inventar:** ein Menü (Charakter, Ausrüstung und Inventar nicht trennen). 7 Plätze: Waffe, Helm, Rüstung, Schuhe, Amulett, Ring 1, Ring 2.
  Keine umschaltbaren Ausrüstungssets, keine Tränke, Schilde oder Handschuhe. Filter, Vergleich, Sperren, Aussehen, Aufräumen bleiben.
- **Talente:** drei Spalten in der Farbe des Baums, gewählte Talente mit Haken. Das Detailfeld mit Beschreibung und Knopf bleibt.
- **Meisterschaft:** je Klasse mit Marken-Laden, nicht „Kampf/Überleben/Sammeln“.
- **Prestige:** Kristall in der Mitte, permanente Boni rechts, echte Boni und beide Sicherheitsabfragen.
- **Begleiter:** Karten mit Bild oben, Werte mit Symbolen, Schild „Aktiv“, Glüglü-Stand und X oben rechts. Gleich breite Karten, Drache mit
  grüner Karte, gesperrte Begleiter mit Schloss und Bedingung. Statt Seitenansicht die neue Draufsicht-Figur groß (eine Zeichnung für beides).
- **Crafting:** dreispaltig, Reiter Rezepte, Verbessern, Materialien.
- **Glüglü-Shop:** 8 Truhen mit offenen Chancen, Glücksbonus, links der Händler. Kein Rückkauf, keine Tränke, Eier oder Prestige-Kerne.
- **Quests:** Reiter Quests (täglich/wöchentlich), Herausforderungen, Erfolge, Profil & Titel, Statistik, Rangliste.
- **Bosse:** kein eigenes Menü, die Turm-Bosse stehen im Turm-Menü.
- **Kampfanzeige:** schlicht, halbdurchsichtig, ohne Kristalle und große Rahmen, Bildmitte frei. Notizen unten.

## Pilz-Händler im Glüglü-Shop (Nutzer: „Ja, als Händler“)
- Nur im Shop-Menü, per Code gezeichnet, reine Optik ohne neue Funktion. Name: **Glimmhut** (Entscheidung Nutzer 23.12.2026).
- Violetter Hut mit Flecken, blau leuchtendes Gesicht, Theke mit Banner. Klar anders als Pilzgegner und Morbarg: rund, freundlich, nie giftgrün.
- Fünf Gesichter: ruhig · freut sich (Normal) · staunt (Episch) · jubelt (Legendär) · flippt aus mit Sternaugen (MIMO).
- In Teilen zeichnen (Hut, Gesicht, Augen, Mund, Arme), nur diese Teile wechseln oder bewegen sich.
- Reaktion erst, wenn die Kiste offen ist (verrät die Seltenheit nicht vorher). Bei reduzierten Effekten ruhig.
- Anpassen: kleine Truhe statt Trank auf der Theke, Glüglü-Münzen wie im Spiel, bei MIMO Regenbogenschimmer statt nur Violett.
- Verdeckt nie Chancen, Preise oder Knöpfe; auf schmalen Bildschirmen klein oder ausgeblendet.

## Inventar – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** drei Spalten (Ausrüstung um die Figur · Raster mit Filtern · Details mit Vergleich), Werte unter der Figur, weißer Rahmen für
  das gewählte Item, „NEU“, grüner Pfeil, Schloss, große Knöpfe mit „Ausrüsten“ hervorgehoben.
- **Anpassen:**
  - Blaue Rahmen gibt es nicht. Rahmen immer nach Seltenheit: Normal grau, Episch violett, Legendär gold, MIMO Regenbogen (fehlt im Bild).
  - Figur = echte Spielfigur in Draufsicht mit angelegter Ausrüstung, nicht von vorn. Item-Symbole aus `G.icons`.
  - Schließen-Knopf (X) und Menüleiste links fehlen; auch mit Leiste müssen Raster und Details genug Platz haben.
  - Werte aus `statOrder` (auch Magieschaden, Angriffstempo, Mana); in den Details nur Werte zeigen, die eines der Items hat (keine Null-Zeilen).
  - Schlechtere Werte mit Pfeil nach unten. „Verkaufen“ mit Betrag; bei gesperrten oder angelegten Items sichtbar gesperrt.
  - Heute vorhanden und zu behalten: Set-Anzeige (z. B. 3/4), Anzahl bei Doppelten, zwei Knöpfe bei Ringen (Ring 1/Ring 2), Ablegen, Vorschau.
  - Raster bis 300 Items ohne Leistungsverlust; Rahmenleuchten sparsam.

## Glüglü-Shop – Notizen zur Hauptvorlage (22.12.2026)
- **Geprüft:** Namen, Preise und alle Chancen der 8 Truhen stimmen mit `js/data/chests.js` überein (im Spiel immer aus den Daten lesen).
- **Übernehmen:** Händler links in eigener Nische, 2 × 4 Truhen ohne Scrollen, Glücksbonus oben, grüne Preisknöpfe, „Nicht genug Glüglü“ mit
  Zeichen, Text und grauem Knopf.
- **Anpassen:**
  - MIMO unterscheidet sich im Bild nicht von Legendär (Schrift gelb) und Episch (Balken violett) → Schrift und Balken im Regenbogenverlauf.
  - Trank auf der Theke durch kleine Truhe ersetzen. Händler schaut ruhig, erst nach dem Öffnen reagiert er.
  - „Stufe · geöffnet“ auch bei nicht bezahlbaren Truhen zeigen. Vorhandene Hinweise (z. B. „Inventar voll“) brauchen ebenfalls Platz.
  - Die Öffnungs-Animation und die Ergebnis-Ansicht (Ausrüsten, Behalten, Verkaufen, Noch eine) bleiben und bekommen den neuen Rahmen.

## Crafting – Notizen zur Hauptvorlage (Reiter „Rezepte“, 22.12.2026)
- **Übernehmen:** Liste links, gewähltes Rezept rechts mit großem Bild, Kosten als Zeilen, fehlendes Material mit Schraffur + Zeichen + roter
  Zahl, grauer Knopf „Herstellen“, wenn etwas fehlt; unentdecktes Rezept mit Fragezeichen und Schloss. Kosten im Bild stimmen.
- **Anpassen:**
  - Zeilen in der Liste etwa halb so hoch, damit viele Rezepte sichtbar sind; scrollbar.
  - Die zwei Abschnitte „Items herstellen“ und „Materialien kombinieren“ (Knopf „Kombinieren“) und „x von y Rezepten entdeckt“ bleiben.
  - In der Liste zeigen, welche Rezepte gerade herstellbar sind (Haken). Der Knopf leuchtet, sobald alles da ist, sonst steht der Grund dabei.
  - Glüglü-Zeile: nur der Preis (der Stand steht oben), im Bild steht fälschlich 50 / 50.
  - Gewählt = weißer Rahmen wie im Inventar, damit er sich von Episch (violett) abhebt. Rezept-Text und Ergebnis („Normales Item: Helm“) zeigen.
- Reiter „Verbessern“ und „Materialien“: gleicher Aufbau und Rahmen; Inhalte wie heute (10 Stufen, Tabelle Wert/Jetzt/+n, Kosten; Vorrat mit Fundort).

## Kampfanzeige – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** eine schmale Leiste oben links (Prestige, Stufe, XP, Glüglü), Welt/Welle/Gegner oben Mitte, Quests rechts, Leben und Mana mit
  Zahlen unten links, Fähigkeiten unten Mitte mit Taste oben und Mana unten, Ultimative größer mit Goldrand. Bildmitte bleibt frei.
- Nur die Anzeige gilt. Das Spielfeld im Bild (Laternen, Zäune, Pilze, Runenstein) ist KEINE Vorlage für Welten.
- **Anpassen:**
  - Echter Weltname statt „Welt 5“, „Stufe 96“ statt „Lv. 96“, echte Quest-Namen; im Turm Bereich und Ebene.
  - Zustände der Fähigkeiten deutlicher: Abklingzeit als Zahl + ablaufende Abdunklung, zu wenig Mana mit eigenem Zeichen statt nur blasser.
  - Fehlt im Bild, muss bleiben: Tasten an den Menüknöpfen, freie Talentpunkte, „Inventar voll“, Vergiftet/Verlangsamt, Klassen-Leisten
    (z. B. Geistenergie), Bossleiste mit Name und Phase, Tastenbilder bei Controller, Touch-Knöpfe.
  - Leben auch bei wenig Leben sofort erkennbar. Rot nur für Leben. Lesbar auf hellem Boden (Eisreich) prüfen.
  - Zeichnung im Canvas wie heute, vorgebacken; Texte nur bei Änderung neu erzeugen (keine Kosten im Game Loop).
  - Fähigkeitenleiste behält alle heutigen Zustände (`js/ui/hud.js`): Aufladungen, eingeschaltete Fähigkeit, Schweif-Kosten der Geistfüchsin.
    Ultimative nur, wenn gewählt. Auf schmalen Bildschirmen nicht über dem Lebensbalken.
  - **Entscheidung Nutzer (22.12.2026): „Ja, nur 4 Knöpfe“** oben rechts: Inventar, Fähigkeiten, Talente, Menü (heute 10). Bau in 0.7 zusammen
    mit der Menüleiste links, nicht vorher, sonst sind die übrigen Menüs per Maus/Touch nicht erreichbar.
    Alle Tasten (N, P, H, M, C, J, B, I, K, Esc) bleiben. „Menü“ führt zur Pause mit Menüleiste, dort sind alle Menüs erreichbar.
    Fähigkeiten und Talente sind heute ein Menü mit Reitern → zwei Knöpfe öffnen denselben Dialog auf dem passenden Reiter.
    Achtung: `menuOverview.js` (Controller-Übersicht) liest die Knöpfe aus `.hud-buttons` → die übrigen dort als `overview-only` behalten.
    Neues (z. B. ungelesene Patchnotes, Prestige bereit) als kleiner Punkt am Menü-Knopf zeigen.

## Crafting „Verbessern“ – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** 8 schmale Zeilen mit Seltenheitsrahmen, „E“ für angelegt und Stufe rechts (Zeilenhöhe auch für „Rezepte“ nehmen),
  Stufenkette aus 10 Rauten mit Haken, Tabelle Wert/Jetzt/+4, Symbole auf den Reitern, großer grüner Knopf.
- **Anpassen:** Werte, Namen und Kosten aus dem Spiel (Zahlen im Bild sind Beispiele, ein Helm hat andere Werte) · gewähltes Item behält
  seinen Seltenheitsrahmen am Bild, der weiße Rahmen liegt um die Zeile · fehlt etwas: grauer Knopf mit Grund · Stufe 10: Kette voll,
  Text „Höchststufe erreicht“, kein Knopf.
- **Knopffarben überall gleich (Vorschlag Berater):** Grün = Hauptaktion, jetzt möglich · Grau = geht gerade nicht, mit Grund · Violett =
  ausgewählt/Reiter · übrige Knöpfe dunkel. Im Inventar wird „Ausrüsten“ damit grün statt violett.

## Weltkarte – Notizen zur Hauptvorlage (22.12.2026)
- Karte mit 7 Welten in fester Reihenfolge: Verzauberter Wald → Vulkanische Hölle → Eisreich → Schattenreich → Kristallhöhlen → Sturmgipfel →
  MIMO-Dimension, dazu der Turm der 100 Prüfungen. Rechts die Einzelheiten der gewählten Welt (alle heutigen Angaben aus `worldMenu.js`).
- Zustände: Hier bist du, offen, Boss besiegt, gesperrt mit Bedingung. Rückfrage beim Wechsel während einer Welle bleibt.

## Kampfanzeige im Bosskampf – Notizen (22.12.2026)
- **Aufteilung gilt aus `vorlage-kampfanzeige-chatgpt.webp`** (Fähigkeiten unten Mitte, Quests rechts, 4 Knöpfe). Dieses Bild ordnet alles anders an
  und zeigt 8 Menüknöpfe → nicht übernehmen (Entscheidung „nur 4 Knöpfe“).
- **Übernehmen:** Bossname mit Zierlinien, breiter Lebensbalken mit Rauten an den Phasengrenzen, Schild „Phase 2“; Abklingzeit als Zahl +
  Kreis; zu wenig Mana = durchgestrichener Tropfen + rote Kosten; Zustände als Schild mit Symbol und Sekunden.
- **Anpassen:**
  - Vergiftet/Verlangsamt gelten dem Spieler → unten links über Leben (im Bild über dem Boss, sieht aus wie Zustände des Bosses).
  - Rauten an die echten Phasengrenzen (Merduun 65 % und 30 %); im Bild passt „Phase 2“ nicht zu 77 %.
  - Bossblock flacher (Name + Balken + Phase in höchstens etwa 90 px), damit Warnflächen oben sichtbar bleiben. Leben in Prozent reicht.
  - Mini-Bosse: gleiche Leiste, kleiner. Phasen-Schild nur bei Bossen mit Phasen, „wütend“ bleibt.
- **Freigabe der M4-Entwürfe (Nutzer 25.12.2026):** Aufteilung wie `Ausgaben/0.7-menue-m4/*-kampf-*`. Beim Bau: nichts überdeckt sich bei keiner
  Kombination aus Größe, Rand und Bildschirm (sonst automatisch kleiner), Leben/Mana 14–16 px hoch, Bossbalken nie über dem Feld oben links,
  die 4 Knöpfe folgen Größe und Rand (Touch nie kleiner als heute), Tastenbuchstaben ≥ 12 px, Schadenszahlen mit dunkler Kontur,
  Name/Abzeichen und Begleiter bleiben beide erkennbar. Einstellungen „Größe der Anzeige“ 80–130 % und „Abstand zum Bildschirmrand“ 0–64 px.
- **Übernehmen:** jede Welt als schwebende Insel mit eigener Silhouette, leuchtender Weg, Schilder mit Haken/Schloss, Marke „Hier bist du“, weißer
  Umriss um die gewählte Welt, Turm abseits des Weges, Einzelheiten rechts mit grünem „Betreten“, darunter der Hinweis zur nächsten Welt.
- **Anpassen:**
  - Inseln per Code zeichnen, je Welt einmal vorgebacken: Silhouette + 2–3 Erkennungszeichen, weniger Einzelheiten als im Bild. Farben aus
    `world.theme` und `docs/welten-optik-0.7.md`. Orange nur im Vulkan.
  - Gesperrte Welten deutlich dunkler/entsättigt, Weg dorthin gestrichelt. „×2,6 XP & Glüglü“ statt „+2,6“ (Fehler im Bild).
  - Rechts fehlen und bleiben: Monster, Besonderheit (Sturmgipfel), Wellen-Prämie, MIMO-Waffe. Rechte Spalte notfalls scrollbar.
  - Turm anklickbar → öffnet das Turm-Menü. Auf dieser Karte ist er immer sichtbar, gesperrt mit Bedingung.
  - Welten mit Steuerkreuz/Pfeiltasten in Wegreihenfolge wählbar; auf schmalen Bildschirmen Liste statt Karte.

## Quests & Erfolge – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** 6 Reiter mit Symbol, zwei Spalten (3 tägliche, 2 wöchentliche) mit Uhr, Karten mit Symbol, Balken und Belohnung rechts,
  „Abgeschlossen“ mit Haken und Lorbeer, Hinweis unten. Texte, Ziele und Belohnungen im Bild stimmen mit `js/data/quests.js` überein.
- **Anpassen:** abgeschlossene Karte: Schild verdeckt den Balken → Balken weglassen oder Schild rechts daneben; leicht grün statt nur grau, damit
  sie nach Erfolg und nicht nach „gesperrt“ aussieht · Balken füllen sich genau nach Wert (640 / 1.000 ist im Bild zu voll) · Quest-Symbole
  je Art (Monster, Elite, Boss, Welle, Kiste …) in `G.icons`, nicht je Quest.
- Übrige Reiter im gleichen Kartenstil: Herausforderungen und Erfolge als Raster (unentdeckte Erfolge verraten nichts), Titel wählbar.
- **Ausnahme Knopffarben (Vorschlag Berater):** Aktionen, die etwas unwiderruflich zurücksetzen oder löschen (Prestige durchführen, Spielstand
  zurücksetzen), sind nie grün, sondern dunkel mit goldenem Rand und Warnzeichen. Sicherheitsabfragen bleiben.

## Fähigkeiten – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** Plätze oben quer mit Taste (Ultimative abgesetzt mit Goldrand), Liste links mit Rangpunkten und Taste, Einzelheiten rechts mit
  Mana, Abklingzeit, nächstem Rang und Platzwahl 1–4. Texte und Werte zu Feuerball stimmen.
- **Anpassen:**
  - Freigeschaltet heißt mindestens Rang 1: Kettenblitz, Eisnova und Arkaner Strahl zeigen im Bild fälschlich 0 Punkte. Normalangriff hat auch Ränge.
  - Bilder der Fähigkeiten: gezeichnete Symbole über `G.icons`, dieselben wie in der Kampfanzeige. Arkaner Strahl und Normalangriff
    unterscheidbar machen (im Bild fast gleich).
  - Gesperrte Ultimative: Hinweis, wie man sie bekommt (Talentbaum). Freier Goldrand erst, wenn gewählt.
  - Platz leeren (heute ×) bleibt, ebenso Schaden und weitere Werte. Klassen mit Richtungen (z. B. Nekromant) brauchen Zwischenüberschriften,
    dazu Abschnitt „durch Talente freigeschaltet“ → Liste scrollbar.

## Prestige – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** Kristall mit Prestige-Stufe, Punkte, Balken, „Wird zurückgesetzt“ / „Bleibt erhalten“ nebeneinander, 9 Boni als 3 × 3 Karten,
  goldener Warnknopf. Namen, Werte und Preise der Boni stimmen mit `js/data/prestige.js` überein.
- **Anpassen:** Ewige Kraft und Ewige Zähigkeit haben 10 Ränge (Bild zeigt 9 Punkte) · bezahlbare Boni grüner Knopf, sonst grau mit Zeichen
  · beide Listen vollständig aus den Daten (im Bild gekürzt; fehlt u. a. Boss-Trophäen, Materialien, Talentverteilung), notfalls scrollbar ·
  Prestige-Titel (Stufe 1, 3, 5, 10) fehlen und bleiben · noch nicht bereit: Balken nicht voll, Knopf grau „Ab Stufe 100 möglich“ ·
  beide Sicherheitsabfragen bleiben · „Bewegungsgeschwindigkeit“ statt „Tempo“, wenn es passt.

## Meisterschaft – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** aktueller Lauf oben mit großer Note, 6 Klassen als Karten mit Symbol/Stufe/Abzeichen/Balken, rechts Meilenstein und Noten,
  darunter Marken-Laden. Angebote und Preise stimmen mit `js/data/mastery.js` überein. Marke als eigene Münze (nicht mit Glüglü verwechselbar).
- **Anpassen:**
  - Grüne Knöpfe sind im Bild leer → Preis in den Knopf (wie im Shop), die Preis-Spalte entfällt.
  - Noch nicht gespielte Klassen: Stufe 0, kein Abzeichen, Karte gedämpft (Bild zeigt Stufe 1 mit Bronze).
  - Abzeichen ohne römische Zahlen, 5 Formen: Bronze (Stufe 1), Silber (3), Gold (5), Kristall (8), MIMO-Kosmos (10).
  - Meilenstein zeigt beides: Note erreicht (0/1) und Läufe (2/4). XP-Zahlen aus dem Spiel.
  - Marken-Laden gilt für die gespielte Klasse: bei Auswahl einer anderen Klasse nur ansehen. Boni-Stand („zusammen höchstens +5 %“) und die
    Erklärung, wie ein Lauf gewertet wird, bleiben. Krieger-Symbol nicht rot.
  - Kein Lauf aktiv / Lauf zu kurz: eigener Text statt Note.

## Pause und Menüleiste – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** Säulen mit violetten Flammen und Stufen, „Weiterspielen“ groß und grün, Spielstand-Feld rechts mit abgesetztem
  „Zurücksetzen“ (Warnknopf), Menüleiste mit Symbol, Name, Taste und Punkt für Neues. Einträge und Tasten stimmen mit dem Spiel überein.
- **Menüleiste in den übrigen Menüs schmal (Entscheidung Nutzer 22.12.2026: „Ja, schmal“):** Die Vorlagen von Inventar, Shop, Crafting usw. nutzen die ganze Breite, die Leiste
  braucht rund ein Viertel. Darum breit nur in der Pause, sonst nur Symbole (etwa 64 px) mit Namen beim Darüberfahren/Fokus.
  Aktives Menü hervorgehoben, Controller wechselt mit den Schultertasten bzw. über die Übersicht. Eine Leiste, einmal gebaut.
- **Anpassen:**
  - Fehlt und bleibt: Vollbild an/aus, „Sicherung wiederherstellen“ (wenn vorhanden), „Turm-Lauf aufgeben“ (nur im Turm), Steuerungshinweis,
    Esc als Taste für Pause. „Lauf beenden“ nur, wenn ein Lauf läuft. Browser ohne „Spiel beenden“.
  - Meisterschaft und Prestige haben beide den Lorbeerkranz → eigenes Symbol für Prestige (Kristall).
  - Belegte Tasten aus der Einstellung lesen (frei belegbar), am Controller passende Tastenbilder. Menüs, die im Turm-Lauf gesperrt sind, grau
    mit Schloss.
- **Einstellungen:** gleicher Rahmen, in Gruppen statt einer langen Liste (Ton, Grafik & Effekte, Spiel & Zielkreuz, Controller, Updates),
  alle heutigen Punkte bleiben. Umbau kann ohne eigene Skizze erfolgen, Entwurf vor dem Bau zeigen.

## Titelbildschirm – Notizen zur Hauptvorlage (22.12.2026)
- **Übernehmen:** Logo mit Kristallen, Seitenfelder links/rechts, großer grüner Spielen-Knopf, Nachtlandschaft mit Mond, See und Turm,
  Figur auf leuchtendem Runenpodest, 7 Ausrüstungskreise, Trophäen darunter, Klassensymbole bei den Spielständen.
- **Anpassen:**
  - Figur, Name, Klasse und Ausrüstung gehören immer zum gewählten Spielstand (Bilder mischen Nekromant 78 und Magier 90).
  - Hintergrund wechselt weiter je nach Welt des Spielstands, die Nachtlandschaft ist der Standard (z. B. freier Platz).
  - Kreise: Rahmen nach Seltenheit, Symbole aus `G.icons`. Trophäen aus echten Bosssiegen. „Neu in dieser Version“ aus `patchnotes.js`.
  - Fehlt und bleibt: Versionsnummer, Impressum/Datenschutz/Kontakt, Welt/Welle/Spielzeit unter dem Namen, „Alle Patchnotes“.
  - Landschaft vorgebacken; Rechts/links nicht über der Figur auf schmalen Bildschirmen.
- **Entscheidung Nutzer (22.12.2026): Titelfigur „auf jeden Fall in dem neuen Charakterdesign“** der sechs Klassen → Regeln in
  `docs/figuren-optik-0.7.md`, Abschnitt „Titelfiguren“. Ersetzt die am 02.12.2026 freigegebene Titelfigur (art-direction.md anpassen).
- Kreise zeigen genau die 7 Plätze (im Bild fehlen die Schuhe, Hut und Krone sind doppelt).
- **Freigabe der M4-Entwürfe (Nutzer 25.12.2026):** Nachtlandschaft (Mond, See, Turm, Eckkristalle) für freien Platz und Startwald; übrige Welten
  mit eigener Szene. Lagerfeuer nur Vulkan und Eisreich, ohne Feuer kein warmes Licht auf Figur und Podest. Banner/Runen in Klassenfarbe (Rot nur
  kleiner Akzent). Kreise: Rand nur in Seltenheitsfarbe, leer grau ohne Leuchten, Abstand zum Banner. Freier Platz mit schwachem Runenschein.
  1280×720 ohne Scrollen. Zahlen in Überschriften gleich hoch (keine Mediävalziffern „o.6“).

## Symbole Fähigkeiten und Materialien (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage
Ordner `Ausgaben/0.7-symbole/`: `vorlage-magier`, `-krieger`, `-waldlaeufer`, `-nekromant`, `-bestienzaehmer`, `-geistfuechsin`, `-materialien`
(jeweils `-chatgpt.webp`). Per Code über `G.icons` zeichnen, Regeln in art-direction.md 19; ein Symbol für Kampfanzeige, Menü und Talentbaum.
- **Übernehmen:** ein großes Motiv je Symbol, dicke Kontur, Farbwelt je Klasse, Goldrand für die Ultimative, Rahmen der Materialien nach Seltenheit.
- **Rahmen der Fähigkeiten:** nicht violett (bedeutet episch), sondern gedämpft in Klassenfarbe. Symbole müssen auch ausgegraut (Abklingzeit) lesbar sein.
- **Zu ähnlich, beim Zeichnen trennen:**
  - Magier: Schattenkugel ↔ Schwarzes Loch → Kugel als dunkle glatte Kugel mit Schweif; beide petrol statt violett (`abilities.js`).
  - Nekromant: Schattenruf ↔ Herrscherhand → Herrscherhand als große Hand von oben, die zugreift. Schattenschritt: Stiefelspuren oder Rauchfigur.
  - Bestienzähmer: Rudelruf ↔ Bund der Wildnis → Rudelruf als drei Wölfe ohne Mond.
  - Materialien: Kristallsplitter ↔ Ewiges Eis ↔ Seelensplitter (gleiche Form) → Kristallsplitter rosa/mehrere Bruchstücke, Ewiges Eis als Block,
    Seelensplitter mit Gesicht/Flamme; Arkanstaub ↔ Sternenstaub → Sternenstaub im Fläschchen oder als Sternenband;
    Prismenherz ↔ Blitzherz → Blitzherz blau-gelb mit Blitz im Kern. Obsidian schwarz statt violett.
- Berserkerwut wärmer (heute Rot im Datenwert), sonst wirkt sie wie ein Schutzzauber. Grün des Waldläufers etwas matter (nicht die Limette der Heil-Variante).

## Kleine Fenster – Notizen zu den Hauptvorlagen (23.12.2026)
- **Klassenwahl:** Karten links, gewählte Klasse groß mit Merkmalen, 7 Werten und einem Knopf übernehmen (heute: sechs lange Karten nebeneinander).
  Schließen-Kreuz nur, wenn es einen Weg zurück gibt (freier Platz → Titel), sonst weglassen. Figuren nach `figuren-optik-0.7.md` (Titelfiguren),
  volle Beschreibung statt Kurzsatz, Platz für zwei weitere Klassen (Ziel 8) einplanen, Balkenlängen wie heute aus allen Klassen berechnet.
- **Wähle eine Verbesserung:** drei Karten mit großem Symbol, Stand und Taste übernehmen. **Kein** Schließen-Kreuz (Auswahl ist Pflicht), kein voller
  Menürahmen, der Kampf bleibt dahinter abgedunkelt sichtbar. Symbole je Verbesserung mit eigener Farbe. Bei Controller passende Tastenbilder.
- **Du bist gefallen!:** Fenster mit zerbrochenem Kristall, Kampf dahinter grau. Text und Knopf wie heute; Turm-Niederlage mit eigenem Text bleibt.
- **Truhe öffnen:** Lichtsteigerung Grau → Violett → Gold → Regenbogen übernehmen, aber **nacheinander an einer Truhe** (so ist die Animation heute aufgebaut);
  die Truhe behält das Aussehen der gekauften Sorte. Zeiten und Überspringen unverändert.
- **Gegenstand erhalten:** Karte mit Seltenheitsrahmen vor der offenen Truhe übernehmen. Fehlt und bleibt: Name, Gegenstandsstufe, Vergleich mit dem
  angelegten Teil, Verkaufswert und Preis in den Knöpfen, Glücksbonus. Verkaufen von Legendär/MIMO nur mit Rückfrage; „Ausrüsten“ grau mit Grund, wenn
  es nicht geht. Zauberstab wie die sichtbare Ausrüstung.

## Steam-Titelbild – Entwürfe (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage, nie auf Steam hochladen
Ordner `Ausgaben/0.7-steam/`: `entwurf-boss`, `entwurf-turm`, `entwurf-horde` (jeweils `-chatgpt.webp`).
- **Entscheidung Nutzer (23.12.2026, „ja so“):** Boss = Titelbild (ein Blickfang, Logo in der Mitte, auch klein lesbar) · Turm = großes Hintergrundbild der Bibliothek/Shopseite
  · Horde = Ideen für Trailer/Werbebild (als Titelbild zu voll).
- Beim echten Bild: nur Figuren, die es im Spiel gibt. Geistfüchsin mit mehreren zählbaren Schweifen und weißem Kleid, Schleime grün, Drache nach
  Vorlage W2 bzw. Pyrkarun (B1). Kleinste Steam-Größe früh prüfen: Logo muss dort noch lesbar sein.
- Das echte Titelbild entsteht aus den fertigen Spielfiguren. KI-Bild nur nach neuem Beschluss des Nutzers und mit Angabe im Steam-Fragebogen.

## Turm-Menü als Stil-Vorbild (Nutzer, 23.12.2026: „find ich sehr gut“)
Der Entwurf `Ausgaben/turm-menue-entwurf/entwurf-1-offen.png` (im Spiel gezeichnet, kein KI-Bild) ist abgenommen. Die Menüs in 0.7 übernehmen Rahmen, Kristallecken,
Überschrift mit Zierlinien, abgeschrägte Zeilen und Kacheln, damit alles aus einem Guss wirkt.

## Abzeichen und Namensrahmen (Nutzer/ChatGPT, 23.12.2026) – nur Vorlage, KI-Bilder nie ins Spiel oder Repository
Bilder in `Ausgaben/menue-optik/`: `vorlage-abzeichen-chatgpt.webp` (**Hauptvorlage Formen**), `vorlage-namensschilder-chatgpt.webp` (Anordnung am Namen).
Genau die vorhandenen: Meisterschaft `bronze`, `silver`, `gold`, `crystal`, `cosmos` (`js/data/mastery.js`), Turm `seal`, `spire` und Rahmen `violet`,
`pale` (`js/data/tower.js`). IDs, Preise und Stufen bleiben, nur die Zeichen (heute Emojis bzw. ◈ ♜) werden gezeichnete Symbole über `G.icons`.
- **Übernehmen:** eigene Umrissform je Abzeichen (Rundschild, Flügelschild, Stern mit Lorbeer, Kristall in Fassung, Ringplanet, Raute, Turm),
  dunkle Kontur, dunkle Fläche hinter dem Namen (auf Schnee gut lesbar), dünne Rahmen.
- **Anpassen:**
  - Im Namensschild sind Kristall und Siegel beide Rauten und nur an der Farbe zu trennen → Formen aus dem Abzeichen-Bild nehmen
    (Kristall hoch in offener Silberfassung, Siegel als Raute mit Turm).
  - Kleine Fassung vereinfachen: Bronze ohne Nieten, Gold nur Stern mit zwei kurzen Zweigen, Kosmos ohne Außenring und Sterne, Siegel nur mit
    Turm-Umriss. Test in echter Größe am Namen, dunkler und heller Boden, auch ohne Farbe.
  - Kosmos: Ring geht ins Lachsrosa → Goldgelb bis Magenta, ohne Rot/Orange. Bronze braun lassen, nicht rötlich.
  - Schilder im Bild sind für das Kampffeld zu groß → Größe der heutigen Namensanzeige behalten, nichts verdecken. Namen in der schlichten Schrift.
  - Violetter Rahmen bedeutet hier Kosmetik, nicht Seltenheit: nur dünne Linie um den Namen.
  - Vorgebacken zeichnen, Name nur bei Änderung neu bauen (wie heute in `main.js`).
- Dieselben Symbole überall verwenden: am Namen, in der Meisterschaft und bei Quillon. Passt in Etappe M1 (Symbole), Anzeige am Namen in M4.

## Beschluss MIMO-Farbe (Nutzer, 23.12.2026)
Seltenheit MIMO in allen Menüs türkis-weiß statt rosa: Rahmen, Namen, Filter, Kisten, Effektkästen der MIMO-Teile. Legendäre Effektkästen gold.

## Freigabe M1 Menü-Rahmen (Nutzer, 25.12.2026)
- Entwürfe `Ausgaben/0.7-menue-entwurf/m1-1` bis `m1-4` freigegeben („Ja, gefällt mir“). Dazu wie empfohlen: Säulen in der Pause schlicht, kurze Erklärungen unter den Einstellungen, Eckrauten je Seltenheit (1 Episch, 2 Legendär, 3 MIMO).
- `m1-4` zeigt nur die Aufteilung. Das Inventar selbst bekommt in M2 einen eigenen Entwurf mit eigener Freigabe.
- Noch offen: UI-Größe einstellbar und Abstand zum Bildschirmrand (Plan, Punkt 10).

## Freigabe M2 (Nutzer, 25.12.2026)
- M2 ist freigegeben: Entwürfe in `Ausgaben/0.7-menue-m2/`. Kartennamen der Fähigkeiten schlicht fett, Zierschrift nur für Überschriften.
- Beim Bau nachbessern (Befund Berater, Ende `docs/patch-0.6-plan.md`): Schließen-X in allen fünf Menüs gleich oben rechts, auch schmal;
  Talente schmal mit −/+ nie hinter der Leiste, Reiter platzsparend; Crafting nur eine Auswahl und ein festes Detailfeld; MIMO-Truhe türkis-weiß;
  eigene Material-Symbole; MIMO-Rezepte zeigen den Gegenstand; „Verbessern“ mit echt verbessertem Teil aufnehmen.

## M2-Entwürfe (25.12.2026, freigegeben)
- Optik-Schicht über den echten Menüs mit echten Inhalten: `entwurf/0.7-m2/m2.js`, Bilder `Ausgaben/0.7-menue-m2/` (`heute-*` = Stand nach M1,
  `m2-*` = Entwurf, `m2schmal-*` = 412×860), Werkzeug `Ausgaben/0.7-werkzeug/menue/m2-bilder.js`. Nichts davon ist eingebaut.
- Talente: drei Spalten mit Rahmen in Baumfarbe, gewählte Talente mit „✓ Gewählt“, Auswahl weißer Rahmen, Ultimative gestrichelt in Warm, Hinweis „Welle läuft“ gold statt rot.
- Fähigkeiten: Plätze als Felder mit Tastenkappe, Karten mit abgeschrägten Ecken, Ränge als Rauten, erreichte Rang-Stufen mit Haken, Platz-Knöpfe mit Spitzen.
- Inventar: drei Spalten (Ausrüstung um die Figur · Raster · Einzelheiten mit großen Knöpfen), auf schmalen Bildschirmen einspaltig. MIMO türkis-weiß.
- Crafting: Reiter mit Symbolen, Rezeptkarten mit Seltenheitsrauten, Herstellen grün mit Spitzen, Fehlertexte gold statt rot.
- Shop: Glimmhut links (fünf Gesichter, per Code in Teilen gezeichnet, bei MIMO türkis-weißer Schimmer), auf schmalen Bildschirmen ausgeblendet; „Nicht genug Glüglü“ mit ✕.
- Nachbesserung nach Art-Director (25.12.2026, Urteil „mit Änderungen“): Fenster bleiben ganz im Bild (24 px Rand, Inhalt scrollt), Talent-Detail als feste
  Fußzeile mit −/+ rechts; MIMO-Effekte türkis-weiß statt rosa, legendäre gold; aktive Reiter/Plätze zusätzlich mit weißem Unterstrich bzw. Haken;
  Rang-Talente mit Haken, gesperrte lesbar (gestrichelt, #8f8ab0); Fähigkeiten-Ränder gedämpft, Normalangriff neutral, Kartennamen schlicht;
  Inventar-Raster 72 px, Schrift ≥ 12 px, „Ablegen“ dunkel (grün nur „Ausrüsten“), Bild mit Vergleich (`m2-inventar-vergleich`);
  Crafting-Rezepte als Liste links + Detail rechts (wie „Verbessern“), gezeichnete Item-Symbole statt Emojis, Zustand „fehlt“ schraffiert mit Warnzeichen
  und heller Zahl #ffd0d0 (kein Rot), grauer Knopf mit Grund, unbekannte Rezepte mit Schloss (`m2-crafting-fehlt`); Verbessern mit Rautenkette und
  Stufe +4 (`m2-crafting-verbessern`); Glimmhut größer, Hut heller als die Nische, MIMO-Chance immer sichtbar.
- Noch offen für den Bau: eigene Symbole für Materialien und Fähigkeiten (bis dahin ein Kristall bzw. die alten Symbole), MIMO-Unikat-Rezepte ohne
  Item-Typ zeigen den Kristall, Schließen-X im schmalen Shop neben dem Glücksbonus, Fähigkeiten-Zierschrift auf Kartennamen (Entscheidung Nutzer).

## Freigabe Symbole (Nutzer, 25.12.2026)
- M3 abgenommen. Symbol-Entwürfe (`Ausgaben/0.7-symbole-entwurf/`) freigegeben mit Nachbesserungen, eingebaut wird erst nach Zustimmung des art-directors zu den „-v2“-Bögen.
- Talente: Weg A (Grundbild = Symbol des Baums oder der veränderten Fähigkeit + Eckabzeichen der Wirkung), dazu die 18 Kapsteine (oberstes Talent je Baum) einzeln gezeichnet – beides in 0.7.
- Abzeichen in der Farbe der Wirkung, Rahmen in der Farbe des Baums; Symbole im Talentbaum mindestens 40 px.
- Nachbessern: alle offenen Punkte aus `pruefung-art-director.md`, dazu Phasensprung (Einrad), Kriegsbanner („b“), Hinrichtung (Koch mit Mütze),
  Kettenblitz (Teilen-Symbol → gezackter Blitz), Schattenlegion (Burg statt Ritter), Pfeilhagel (Vorhang), Durchschlagender Pfeil und Speerwurf (verknotet),
  Schattenrolle (Auge), Geistkugel (Spielzeug).
- Regel: bei 32 px ohne Text erkennbar, höchstens drei Hauptformen, innerhalb einer Klasse keine gleiche Silhouette.
- Einbau: Fähigkeitenleiste, Fähigkeiten- und Talentmenü, Quests, Verbesserungswahl, Begleiter, Rangliste und Statistik ohne Emojis; ein Zeichensystem (icons.js),
  einmal zeichnen und zwischenspeichern, nichts Neues im Game Loop; Abklingzeit und Tasten gut lesbar.
- Reste: Turm-Schild der Weltkarte nicht am Rand, Pfad endet am Inselrand, kleine graue Schrift (Weltkarte, Prestige, Meisterschaft) ≥ 13 px und heller,
  „Noch eine (2.500 Glüglü)“. Keine Werte, Talent-Ids oder Speicherformat. M4 erst nach der Musik.

## Freigabe M3 (Nutzer, 25.12.2026)
- M3 ist freigegeben: Entwürfe in `Ausgaben/0.7-menue-m3/`. Nur Aussehen und Bedienung; Werte, Belohnungen, Chancen, Speicherformat, Tasten
  und Sicherheitsabfragen bleiben.
- Entscheidungen zu den offenen Fragen: **Legendär-Gold #ffb020 bleibt** (auch wenn der Befund heller empfahl) – Trennung vom Gefahr-Orange über die
  Form (AD 11.4). **Baumfarben Feuer und Arkan bleiben.** Waldläufer: Baum **Wildnis** bekommt eine Farbe, die sich deutlich von Fallensteller
  unterscheidet. **Weltkarte schmal als Liste.** Plätze „Weitere Klasse kommt später“ **weglassen**, bis es die Klassen gibt.
- Beim Bau nachbessern (Befund Berater, `docs/patch-0.6-plan.md` „0.7 M2 gebaut, M3-Entwürfe“): Inseln MIMO-Dimension und Sturmgipfel an den
  gebauten Weltenstil; Kosmos-Abzeichen türkis-weiß; Klassenfarben der Menüs passend zur Figur, keine zwei Klassen mit derselben Hauptfarbe
  (Magier petrol statt Gold), Zauberfarben unverändert; schmal: Zahl bleibt im Prestige-Kristall, Pause-Knopf überdeckt die Klassenwahl nicht,
  „Gegenstand erhalten“ mit allen Knöpfen erreichbar. Stufenleiste der Truhenbilder wird nicht gebaut.

## M3-Entwürfe (25.12.2026, freigegeben)
- Optik-Schicht über den echten Menüs mit echten Inhalten: `entwurf/0.7-m3/m3.js`, Werkzeug `Ausgaben/0.7-werkzeug/menue/m3-bilder.js`,
  Bilder `Ausgaben/0.7-menue-m3/` (`heute-*` = Stand nach M2, `m3-*` = Entwurf 1600×900, `m3schmal-*` = 412×860, `-unten` gescrollt). Nichts eingebaut.
- **Weltkarte:** 7 Inseln in Wegreihenfolge (Silhouette + 2–3 Zeichen, Farben aus `world.theme`), Weg leuchtend bzw. gestrichelt zu gesperrten Welten,
  Schilder mit Haken/Flagge/Schloss, „Hier bist du“, weißer Rahmen um die gewählte Welt, Turm abseits; rechts die echte Weltkarte-Karte mit grünem
  „Betreten“ und Hinweis zur nächsten Welt. Schmal: Liste mit denselben Zuständen statt Karte.
- **Quests & Erfolge:** Reiter mit gezeichneten Symbolen (Vorschlag aus `menuIcons`: news, flag, cup, star, up, laurel), Belohnung rechts, Abgeschlossen grün mit Haken,
  unentdeckte Erfolge mit Schloss statt rotem ❓.
- **Meisterschaft:** großes Notenfeld beim aktuellen Lauf („noch keine Note“, wenn keine), 3 × 2 Klassenkarten, **Abzeichen als Zeichnung** in den 5 Formen
  (Rundschild Bronze, Flügelschild Silber, Stern mit Lorbeer Gold, Kristall in Fassung, Ringplanet Kosmos), Marken-Laden mit Preis im Knopf und eigener Marke.
- **Prestige:** Kristall mit Stufe, Verluste warm statt rot, „Wird zurückgesetzt“ (↺) und „Bleibt erhalten“ (✓) nebeneinander, Warnknopf dunkel mit Goldrand und ⚠.
- **Klassenwahl:** Liste links (6 Klassen + 2 freie Plätze für Ziel 8), gewählte Klasse groß rechts mit Figur, Merkmalen, 7 Werten, grüner Knopf; ohne X.
- **Begleiter:** gleich breite Karten, Bild oben, Schild „Aktiv“ mit Haken, grünes „Aktivieren“, „Wegschicken“ dunkel.
- **Verbesserungswahl:** ohne Rahmen und X, Kampf sichtbar, drei Karten mit Farbe je Verbesserung (kein Rot/Orange), Taste als Kappe.
- **Niederlage:** zerbrochener Kristall, Kampf grau, grüner Knopf. **Truhe:** Licht nacheinander Grau → Violett → Gold → Türkis-Weiß (`m3-truhe-1…4`).
  **Gegenstand erhalten:** Karte mit Seltenheitsrahmen, großes Symbol links, grün „Ausrüsten“ und „Noch eine“, Behalten/Verkaufen dunkel.
- **Fehlt (nicht erfunden):** gezeichnete Symbole für Quest-Arten, Verbesserungen, Begleiter-Fähigkeiten und Welt-Symbole (heute Emojis);
  Abzeichen am Namen (M4). Schmal „Gegenstand erhalten“: Truhe kleiner bzw. Bühne scrollbar, damit alle Knöpfe sichtbar sind (beim Bau lösen).
- **Abzeichen-Bogen** `m3-abzeichen.png`: die 5 Formen groß, dazu klein auf dunklem und hellem Boden (Form muss ohne Farbe lesbar sein).
  Offen: Ring des Kosmos-Planeten wirkt magenta – beim Bau Richtung Türkis-Weiß (MIMO) ziehen.
- **Truhe:** Die Stufenleiste in `m3-truhe-1…4` ist nur Bildhilfe für den Entwurf und wird **nicht** gebaut; im Spiel läuft das Licht wie heute nacheinander.
- **Kartennamen** schlicht fett (Begleiter, Verbesserung, Prestige-Boni), Zierschrift nur für Überschriften – wie in M2 beschlossen.
- **Offene Fragen an den Nutzer:** Legendär-Gold #ffb020 wirkt orange (behalten oder heller?); Baumfarben Feuer/Arkan (Arkan türkis wie MIMO);
  Weltkarte schmal als Liste statt Karte in Ordnung?
