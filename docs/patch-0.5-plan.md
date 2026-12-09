# Plan Patch 0.5 – „Neunschweif“ (freigegeben 04.12.2026, ✔ live seit 09.12.2026)

Stand: 04.12.2026 · Live: 0.4 (Tag `v0.4`) · Arbeitsbranch: `patch/0.5` · Speicherformat live: 17

Umfang laut Beschluss 04.12.2026 (`docs/roadmap.md` Abschnitt 0.5): Neunschweif als Stilprobe, Art-Direction,
Elite-Varianten, Desktop-Version (interner Test), Test mit dem weit gespielten Spielstand, Kleinkram.
**Nicht in 0.5:** Turm (→ 0.6), Visual-Overhaul der bestehenden Klassen/Gegner (→ 0.6), Handy-Feinschliff (Beschluss Mobil).

Grundsätze für alle Etappen:
- Jede Etappe endet mit Commit(s) auf `patch/0.5`, Eintrag in `CHANGELOG.md` + `js/data/patchnotes.js` (wortgleich,
  Abschnitt „0.5 (in Arbeit)“ beim ersten Eintrag anlegen) und kurzem Update von `docs/uebergabe.md`.
- Jede Etappe wird vom Nutzer gespielt und abgenommen, bevor die nächste beginnt (wie in 0.4).
- Drop-Raten und allgemeine Schwierigkeit bleiben (Beschluss 02.12.); Aeryx-Werte bleiben; MIMO-Endgame nur nach Beobachtung ändern.
- Prompts je Etappe nach `/clear`, Start mit „Lies docs/uebergabe.md …“, Ende mit der Fahrplan-Zeile.

---

## Etappe 0 – Start & weit gespielter Spielstand (klein)

**Ziel:** sauber in 0.5 starten und die aus 0.4 verschobene Absicherung nachholen.

1. Stand prüfen: `publish.ps1 -DryRun` (Patch-Branch) und `-DryRun -Branch main` (Live) – beide müssen 0.4 zeigen.
2. Abschnitt „## 0.5 (in Arbeit)“ in `CHANGELOG.md` und `{ version: '0.5', date: null }` in `patchnotes.js` anlegen.
3. **Weit gespielter Spielstand des Nutzers** (sobald vorhanden):
   - `.mbsave` nach `Ausgaben/`, lokal importieren (privates Fenster), Migration bis Format 17 prüfen: Welt, Welle,
     Stufe/Prestige, Trophäen, Talente aller Seiten, Meisterschaft, jedes Legendär-/MIMO-Item.
   - Anonymisierte Fixture `tests/fixtures/save-v0.3-nutzer.js` + Test in `release.test` (Werte nur als Mindestwerte).
   - **Felder vor dem Commit dem Nutzer zeigen** (nichts Persönliches).
   - Mit diesem Stand kurz in Sturmgipfel und MIMO spielen lassen (Bot oder Nutzer) – realer Vergleich zur Messung „Profil C“ aus 0.4.
4. Falls der Stand noch fehlt: Etappe 0 Punkt 3 **blockiert nichts**, wird nachgeholt, sobald die Datei da ist – spätestens vor „Patch hochladen“.

**Abnahme:** `release.test` grün mit neuer Fixture; Nutzer hat die Fixture-Felder gesehen.

### Prompt Etappe 0 (in VS Code nach `/clear` einfügen)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe 0“ und „Entscheidungen“), sonst nichts auf Vorrat.

Der Plan für 0.5 ist freigegeben (alle Entscheidungen getroffen). Klasse 6 heißt jetzt Geistfüchsin „Mondschweif“
(Entwurf docs/klassen/neunschweif.md, Dateiname bleibt).

Etappe 0:
1. Stand prüfen: publish.ps1 -DryRun und publish.ps1 -DryRun -Branch main – beide müssen 0.4 zeigen. Ergebnis kurz melden.
2. CHANGELOG.md: Abschnitt „## 0.5 (in Arbeit)“ anlegen; js/data/patchnotes.js: { version: '0.5', date: null } (wortgleich,
   noch ohne Einträge bzw. so, dass tests/patchnotes.test.html grün bleibt).
3. docs/roadmap.md Abschnitt 0.5 und Klassentabelle: Name „Geistfüchsin „Mondschweif““ eintragen (Arbeitstitel Neunschweif
   in Klammern), Verweis auf docs/patch-0.5-plan.md. docs/uebergabe.md: „Nächster Schritt“ auf den Plan 0.5 umstellen.
4. Weit gespielter Spielstand: Liegt eine neue .mbsave des Nutzers in Ausgaben/ (nicht teststand-*, nicht der Mitspieler-Stand
   vom 03.12.)? Wenn nein: nur melden, nichts weiter – Punkt wird nachgeholt. Wenn ja: lokal im privaten Fenster importieren,
   Migration bis Format 17 prüfen (Welt, Welle, Stufe/Prestige, Trophäen, alle Talentseiten, Meisterschaft, jedes Legendär-/
   MIMO-Item), anonymisierte Fixture tests/fixtures/save-v0.3-nutzer.js + Test in release.test (Werte nur als Mindestwerte).
   Die Felder der Fixture mir VOR dem Commit zeigen und auf OK warten.
5. Tests nur betroffen: run-tests.ps1 -Only patchnotes,release
6. Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe 0: Start, Plan und Klassenname"), docs/patch-0.5-plan.md und
   docs/klassen/neunschweif.md mit hochladen. Danach kurz auflisten, was geändert wurde und wie ich es testen kann.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## Etappe A – Art-Direction festlegen (Dokument + Stilprobe, kein Umbau)

**Ziel:** verbindliche Vorlage, nach der Neunschweif (und ab 0.6 alles andere) gebaut wird. Grundlage: `docs/art-direction.md`.

1. `docs/art-direction.md` zu einem **Stilblatt** ausbauen (nur ergänzen):
   - Farbpalette mit festen Werten: Hintergründe je Welt, Spielerseite (kühl), Gefahr (Rot/Orange), Seltenheiten
     (Normal/Episch/Legendär/MIMO), Klassenfarben – keine Überschneidung (Neunschweif eisblau/türkis ≠ Nekromant violett ≠ Magier).
   - Figuren-Proportionen in der Draufsicht (Kopf/Körper, Umriss, Mindestgröße in px, Lesbarkeit bei 80 Gegnern).
   - Regeln für Effekte: Spieler-Effekte durchsichtig/unter Gegnern, Gefahren immer mit Vorwarnung in Rot/Orange, Leuchtringe.
   - UI-Stil: Rahmen, Schriftgrößen, Symbole, Porträt-Einblendungen (Länge, abschaltbar).
   - **Entscheidung Feuer-Orange:** Feuer-Talente/Feuerball des Magiers sind orange, Orange ist für Gegnergefahr reserviert →
     festhalten, wie es in 0.6 umgestellt wird (in 0.5 nichts ändern).
2. **Stilprobe** als Testseite in `entwurf/` (wird nie hochgeladen): Neunschweif-Figur in der Draufsicht mit 1, 5 und 9 Schweifen,
   Erwachen, neben einem bestehenden Gegner und einer Vorwarnung – auf dunklem und hellem Weltboden.
   Nutzer sieht einen **verkleinerten Kontaktbogen** (ein Bild) und gibt frei.
3. **Spielgefühl (Wunsch des Nutzers 04.12.2026):** Das Visual-Update soll ein *noch besseres, schöneres* Spielgefühl geben – die
   heutige Optik ist die Untergrenze, nicht das Ziel (Sturmgipfel = bisher bestes Beispiel). In der Stilprobe zusätzlich zeigen:
   Treffer-Aufblitzen + kurzer Treffer-Stopp bei schweren Treffern, Gegner-Tod mit Auflösen statt Verschwinden, Pinselstrich-
   Effekte, Licht am Boden (Spieler als Lichtquelle), verblassende Bodenspuren, Nachschwingen von Schweifen/Umhang, „Atmen“ im
   Stand. Alles mit Budget je Effektqualität und gegen volles Spielfeld gemessen (12 ms). Was in der Probe überzeugt, kommt mit
   der Geistfüchsin in Etappe C ins Spiel (erst für sie, gemeinsame Teile wie Treffer-Stopp/Tod/Licht für alle), der Rest in 0.6.
4. Daraus gemeinsame Zeichenhilfen ableiten, die Neunschweif nutzt und 0.6 wiederverwendet (z. B. Umriss, Leuchtring,
   Bodenschein) – als Daten + kleine Zeichenfunktionen, kein zweites Zeichensystem.

**Abnahme:** Nutzer gibt Stilblatt und Kontaktbogen frei. **Keine Änderung an bestehenden Figuren.**

### Prompt Etappe A (in VS Code nach `/clear` einfügen, wenn Etappe 0 abgenommen ist)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe A“), sonst nichts auf Vorrat. Für diese Aufgabe zusätzlich:
docs/art-direction.md (ganz), docs/klassen/neunschweif.md (Abschnitte Optik, Im Spiel) und die Skizzenseite
entwurf/art-direction-skizzen.html (Referenz aus dem Beratungs-Chat, wird nie hochgeladen; nur ansehen, nicht ins Spiel übernehmen).

Etappe A – Art-Direction festlegen. KEINE Änderung an bestehenden Figuren, Gegnern oder Welten im Spiel.

1. docs/art-direction.md zum verbindlichen Stilblatt ausbauen (nur ergänzen, bestehende Abschnitte behalten):
   a) Farbrollen mit festen Hex-Werten: Gegner/Gefahr (Angriff, Warnung, Variante), Spieler/Verbündete, Klassen-Hauptfarben
      (6 Klassen, „Neunschweif“ heißt jetzt Geistfüchsin „Mondschweif“), UI (Fläche, Feld, Text, Gold-Rahmen). Seltenheitsfarben
      aus dem Code übernehmen und eintragen (nicht ändern), prüfen und melden, ob eine davon mit der Gefahrfarbe kollidiert.
   b) Figuren in Draufsicht: Mindestgröße, Umrisslinie, Schatten, Formsprache je Klasse, Lesbarkeit bei 80 Gegnern.
   c) Effekt-Regeln: eigene Effekte durchsichtig und unter Gegnern; Vorwarnungen IMMER mit hellem Innenrand + leichtem Pulsieren,
      damit sie auf jedem Boden lesbar sind; Weltdeko (Lava, Kristalle) nie heller/röter als eine Warnung, Kristalle nie rot/orange.
   d) Elite-Varianten-Kennzeichnung für Etappe B: rot-goldener Doppelring + Symbol über dem Kopf (max. 2), Symbole wie auf der
      Skizzenseite (schnell, Schild, rasend, explodiert, teilt sich, heilt).
   e) Weltstimmung: Sturmgipfel in die Tabelle aufnehmen; Helligkeitskurve der 7 Welten.
   f) UI-Stil: dunkle halbtransparente Flächen, goldene Haarlinien, Schriftgrößen, Porträt-Einblendung (0,5 s, abschaltbar,
      nur Ultimative/Bosse).
   g) Feuer-Orange des Magiers: als Aufgabe für 0.6 festhalten (Vorschlag gold-weiße Flammen), in 0.5 nichts ändern.
   h) Offene Punkte aktualisieren: Porträts für 0.5 per Code als Stilprobe; Künstler für Steam-Shopseite/Titelbild (0.6) bleibt offen.
   i) Item-Symbole (Vorbereitung Etappe A2): Stilregeln für eigene, per Code gezeichnete Symbole statt System-Emojis
      (Umriss, Schattierung, Seltenheit über Rahmen/Leuchten, Grundform je Typ gleich). Nur Regeln, noch keine Symbole bauen.
2. Stilprobe im echten Spielstil als Testseite entwurf/stilprobe-geistfuechsin.html (nie hochladen, eigene Zeichenfunktionen
   so schreiben, dass Etappe C sie wiederverwenden kann – keine zweite Zeichenwelt): Geistfüchsin in Draufsicht mit 1, 5, 9
   Schweifen und Erwachen, mit Nachschwingen beim Laufen; daneben ein bestehender Gegner mit Variantenring und eine Vorwarnung,
   auf Wald-, Vulkan-, Schatten- und MIMO-Boden. Ab 7 Schweifen wird die Figur sonst zum großen hellen Fächer → Schweife so
   kürzen/abdunkeln, dass Gegner dahinter sichtbar bleiben; Größe der Figur wie die anderen Klassen.
3. Gemeinsame Zeichenhilfen (Umriss, Schatten, Leuchtring/Bodenschein, Warnkreis mit hellem Innenrand) als kleine Funktionen +
   Daten vorschlagen und in docs/technik.md (passender Abschnitt) beschreiben. Ins Spiel erst in Etappe B/C einbauen.
4. Ein verkleinertes Bild (Kontaktbogen) der Stilprobe nach Ausgaben/0.5-a-stilprobe.png – mir zeigen und auf Freigabe warten.
5. Keine Patchnotes nötig (nichts Spielbares). Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe A: Art-Direction-Stilblatt"),
   entwurf/ bleibt ausgeschlossen. docs/uebergabe.md kurz aktualisieren. Danach auflisten, was geändert wurde und wie ich es prüfen kann.

WICHTIG zu den Skizzen und zum Ziel: entwurf/art-direction-skizzen.html ist nur eine grobe Richtung aus dem Beratungs-Chat,
keine Vorlage zum Nachbauen. Die heutige Spieloptik ist die UNTERGRENZE, nicht das Ziel: Das Visual-Update soll ein noch
besseres, schöneres Spielgefühl geben. Der Sturmgipfel ist bisher das beste Beispiel (Weltstimmung, Detailgrad) – daran
messen und darüber hinaus gehen. Weltstimmungen im Stilblatt aus der echten Spieloptik ableiten, nicht aus den Skizzen; aus
den Skizzen nur die Regeln übernehmen (Farbrollen, Lesbarkeit der Warnkreise, Varianten-Kennzeichnung, Schweif-Fächer).
Den Befund „Warnkreise im Vulkanboden schwer lesbar“ im echten Spiel prüfen (ein Bild) und melden.

Spielgefühl (docs/patch-0.5-plan.md Etappe A Punkt 3): In der Stilprobe zusätzlich zeigen und im Stilblatt festhalten:
Treffer-Aufblitzen + kurzer Treffer-Stopp bei schweren Treffern, Gegner-Tod mit Auflösen in Funken, Pinselstrich-Effekte,
Licht am Boden (Spieler als Lichtquelle in dunklen Welten), verblassende Bodenspuren, Nachschwingen von Schweifen/Umhang,
„Atmen“ im Stand. Über die vorhandenen Systeme (G.ParticleSystem, Effektqualität, camera.shake), mit Budget je
Effektqualität, Treffer-Stopp/Wackeln in den Einstellungen regelbar, gemessen gegen volles Spielfeld (Grenze 12 ms).
Für jeden Punkt angeben: kommt in Etappe C ins Spiel (für alle Klassen oder nur Geistfüchsin) oder erst in 0.6 – mir als
Liste zeigen und auf Freigabe warten.

Team (Agenten in .claude/agents, du bist die Projektleitung, kein Agent ruft publish.ps1 auf):
- art-director: ZUERST parallel zwei Aufträge – (1) Abgleich der heutigen Spieloptik mit docs/art-direction.md (Farbrollen,
  Lesbarkeit, Seltenheitsfarben vs. Gefahrfarbe, Warnkreise im Vulkanboden) und (2) kurzer Trendbericht: wie aktuelle Action-
  Roguelikes/Survivors-Spiele Lesbarkeit bei vielen Gegnern, Treffer-Rückmeldung und Elite-Kennzeichnung lösen (mit Quellen,
  nur Inspiration). Beide Ergebnisse fließen in Punkt 1 ein.
- Du selbst: Stilblatt schreiben, Stilprobe und Zeichenhilfen bauen (Design-Arbeit bleibt bei dir).
- code-pruefer: Zeichenhilfen und Stilprobe gegen die Projektregeln prüfen (Allokationen je Bild, wiederverwendbar für Etappe C).
- art-director: am Ende Kontaktbogen und Stilblatt gegenlesen, bevor du sie mir zeigst.
- Keine Spieländerung → tester, redakteur, speicher-waechter werden nicht gebraucht.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## Etappe A2 – Item-Designs (Wunsch des Nutzers 04.12.2026)

**Anlass:** Die Items zeigen heute **System-Emojis** (`js/data/items.js`, `bases[].icon`), die nicht ins Fantasy-Setting passen
und auf jedem Gerät anders aussehen – z. B. Kapuze = 🧢 Baseballkappe, Sandalen = 🩴 Badelatschen, Stab = 🦯 Blindenstock,
Speer = 📌 Pinnnadel, Helm = 🪖 Armeehelm, Lederwams = 🦺 Warnweste, Langbogen = 🎯 Zielscheibe. Für Steam braucht es ohnehin
einheitliche eigene Symbole.

1. **Eigene Item-Symbole** für alle 28 Basistypen, per Code gezeichnet (Canvas/Vektor wie `js/data/icons.js`, gecacht), im Stil
   des Stilblatts aus Etappe A: Umriss, 2–3 Schattierungen, Seltenheit über Rahmen/Leuchten (Normal schlicht, Episch, Legendär,
   MIMO mit Kanten/Glanz) – die Grundform bleibt je Typ gleich.
2. **Unpassende Typen umbenennen/umgestalten** (interne IDs bleiben, nur Anzeigename und Look): ✔ Sandalen → **„Schleichschuhe“** (entschieden
   04.12.2026). Prüfen, ob Item-Namen im Spielstand gespeichert sind → dann Migration
   bzw. Name beim Laden neu bilden; Legendär-/MIMO-Items dürfen dabei nichts verlieren (`release.test`).
3. Alle übrigen Emoji-Stellen für Items finden (Inventar, Shop, Kisten, Crafting, Typ-Symbole, Tooltips, Weltkarte) und auf die
   neuen Symbole umstellen – ein System, kein zweites.
4. **Waffen der Geistfüchsin** gleich mit anlegen (3 Basistypen für Etappe C). ✔ Entschieden 04.12.2026: **Geisterfächer**
   (Schaden), **Glöckchenstab** (magischer Schaden), **Fuchsmaske** (Mana).
5. Sichtbare Ausrüstung **an der Figur** (`js/entities/equipmentLook.js`, z. B. Sandalen-Riemen) nur dort anpassen, wo ein Typ
   umbenannt/umgestaltet wird; der große Umbau der Figuren-Ausrüstung kommt mit dem Visual-Overhaul der Figuren in 0.6.
6. Kontaktbogen aller Symbole (ein verkleinertes Bild) zur Freigabe; Patchnotes „Verbesserungen“.

**Abnahme:** Nutzer gibt den Symbol-Kontaktbogen frei und sieht die Symbole im Inventar/Shop.

### Prompt Etappe A2 (Entwurf – vor dem Einsatz nach dem Bericht zu Etappe A prüfen; Namen vorher freigeben)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe A2“), sonst nichts auf Vorrat. Für diese Aufgabe
zusätzlich: docs/art-direction.md (Abschnitt Item-Symbole aus Etappe A), docs/technik.md Abschnitt 7.

Etappe A2 – Item-Designs. Die Items zeigen heute System-Emojis (js/data/items.js, bases[].icon), die nicht ins Fantasy-
Setting passen (z. B. Kapuze 🧢, Sandalen 🩴, Stab 🦯, Speer 📌, Helm 🪖, Lederwams 🦺, Langbogen 🎯).

1. Eigene, per Code gezeichnete Item-Symbole für alle Basistypen (gecacht, wie js/data/icons.js – ein System, kein zweites),
   nach dem Stilblatt: Grundform je Typ gleich, Seltenheit (Normal, Episch, Legendär, MIMO) über Rahmen/Leuchten.
2. Umbenennen (interne IDs bleiben, nur Anzeigename über G.t() und Look): Sandalen → „Schleichschuhe“ (Symbol: weiche, leise Lederschuhe;
   Name im Spiel mit passender Endung, z. B. „Flinke Schleichschuhe“).
   Vorher prüfen und melden, ob Item-Namen im Spielstand gespeichert sind; falls ja: Name beim Laden neu bilden oder Migration
   (CURRENT_VERSION erhöhen, alte Schritte nie ändern). Legendär-/MIMO-Items dürfen nichts verlieren.
3. Alle Item-Emoji-Stellen finden (Inventar, Shop, Kisten, Crafting, Typ-Symbole, Tooltips, Weltkarte, Patchnotes-Anzeige)
   und auf die neuen Symbole umstellen; Liste der Fundstellen im Bericht.
4. Drei Waffen-Basistypen der Geistfüchsin anlegen (Geisterfächer – Schaden, Glöckchenstab – magischer Schaden,
   Fuchsmaske – Mana), classId wie in Etappe C festgelegt,
   noch nicht droppbar, solange die Klasse nicht spielbar ist.
5. Sichtbare Ausrüstung an der Figur (js/entities/equipmentLook.js) nur für umbenannte/umgestaltete Typen anpassen; der große
   Umbau kommt in 0.6.
6. Kontaktbogen aller Symbole (ein verkleinertes Bild) nach Ausgaben/0.5-a2-symbole.png – mir zeigen, auf Freigabe warten.
7. Tests: run-tests.ps1 -Only items,shop,crafting,release,save,patchnotes. Patchnotes + CHANGELOG (Verbesserungen, wortgleich).
   Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe A2: eigene Item-Symbole"), docs/uebergabe.md kurz aktualisieren,
   danach auflisten, was geändert wurde und wie ich es testen kann.

Team (Agenten in .claude/agents, du bist die Projektleitung, kein Agent ruft publish.ps1 auf):
- speicher-waechter: ZUERST prüfen, ob Item-Namen/Symbole im Spielstand gespeichert sind und was die Umbenennung für alte
  Stände bedeutet (Punkt 2) – parallel dazu ein Explore-Suchlauf nach allen Item-Emoji-Stellen (Punkt 3).
- Du selbst: Zeichensystem der Symbole und Umstellung der Anzeige bauen (Logik bleibt bei dir).
- daten-designer: drei Waffen-Basistypen der Geistfüchsin und die Symbol-Zuordnung je Basistyp in js/data/ eintragen (Punkt 4).
- art-director: Kontaktbogen gegen das Stilblatt prüfen, bevor du ihn mir zeigst.
- code-pruefer + speicher-waechter (parallel): fertige Änderung prüfen.
- tester: -Only items,shop,crafting,release,save,patchnotes.
- redakteur: Patchnotes/CHANGELOG (Verbesserungen, wortgleich) und den Namen „Schleichschuhe“ in allen Texten über G.t().

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## Etappe B – Elite-Varianten (zwei Teile)

**Ziel:** mehr Abwechslung und Gefahr in Standardwellen (`docs/ideen-0.5.md`).

**Achtung Begriff:** Es gibt schon **Elite-Gegner** (z. B. Gewitterwolke; Elite-Quests, Materialien). Die neuen Varianten
brauchen einen eigenen Namen im Spiel und im Code (Vorschlag intern `affixes`, im Spiel z. B. „Verstärkt“ – siehe Entscheidungen).

**Teil 1 – System + 3 Eigenschaften**
- Datendatei `js/data/affixes.js`: Eigenschaften, Gewichte, Häufigkeit je Welle/Welt (steigend), Ausschlüsse
  (keine Varianten bei Bossen, Mini-Bossen, in Mini-Boss-Wellen, bei Hindernissen wie Blitzstab).
- Häufigkeit (beschlossen 04.12.2026), gerechnet mit der **effektiven Welle** (inkl. Welten-Versatz): ab eff. Welle 8 eine
  Eigenschaft, Chance ca. 4 % steigend bis ca. 15 % (eff. Welle 40); ab eff. Welle 30 selten zwei Eigenschaften; MIMO-Dimension
  zusätzlich ×1,5–2.
- Logik getrennt (eigenes System, an Gegner-Erzeugung angehängt, Object Pooling, keine Allokation im Game Loop).
- Erste drei: **schnell**, **Schild** (erst brechen), **rasend** (unter 30 % schneller/stärker).
- Erkennbarkeit: Leuchtring/Umriss + Symbol über dem Kopf, nach Stilblatt aus Etappe A.
- Tests: Häufigkeit, Ausschlüsse, Leistung (80 Gegner mit Varianten, Grenze 12 ms Zeichnen wie bisher).

**Teil 2 – 3 weitere Eigenschaften + Belohnung + Balance**
- **explodiert beim Tod** (Vorwarnkreis, zählt zur Obergrenze von 36 Warnkreisen), **teilt sich** (kleinere Gegner aus dem Pool,
  keine Endlosteilung, kein Belohnungs-Ausnutzen), **heilt** Gegner in der Nähe (sichtbarer Strahl/Kreis).
- Höchstens 2 Eigenschaften je Gegner; Kombinationen mit unfairer Wirkung sperren (z. B. heilt + Schild in hohen Wellen prüfen).
- Belohnung: etwas mehr XP/Glüglü, **leicht** bessere Drop-Chance – Legendär-Ziel aus 0.3.1 (ca. 1 pro 10 Wellen) messen und halten.
- In der MIMO-Dimension dürfen Varianten häufiger sein (MIMO soll schwer sein), sonst moderat.
- Wiederverwendbar für den Turm (0.6: feste Ebenen-Regel).
- Speicher: voraussichtlich **keine** Formatänderung (Varianten leben nur in der Welle). Falls Statistik/Quests dazukommen → Migration.

**Abnahme:** Nutzer spielt Wald, Sturmgipfel, MIMO – „mehr Abwechslung, aber fair“.

### Prompt Etappe B Teil 2 (in VS Code nach `/clear`, wenn Teil 1 abgenommen ist; Punkte 1 und 5 vom Nutzer am 04.12.2026 entschieden)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe B“), sonst nichts auf Vorrat. Für diese Aufgabe zusätzlich:
docs/art-direction.md Abschnitte 13 und 14, docs/technik.md Abschnitt 3 (Entfesselte, Warnkreise), js/data/affixes.js.

Etappe B Teil 2 – Entfesselte: 3 weitere Eigenschaften, Belohnung, Balance, Restpunkte aus Teil 1.

1. Entscheidungen aus Teil 1 (vom Nutzer):
   a) Elite-Quests: ein Entfesselter zählt als HALBER Elite-Kill (Ziel: ca. 2–4× schneller statt 3–8×). Die Elite-Statistik im
      Journal zählt Entfesselte getrennt („Entfesselte besiegt“), die bisherige Elite-Zahl nur echte Elite. Falls dafür ein
      Zähler mit halben Schritten oder ein neues Feld gespeichert wird: Migration (CURRENT_VERSION 17 → 18, alte Schritte nie
      ändern), alte Stände verlieren nichts.
   b) Sturmgipfel/MIMO ab Welle 1 an der Obergrenze: so gewollt, nicht ändern.
   c) Bosswellen: KEINE Entfesselten in Bosswellen (wie Mini-Boss-Wellen) – Bossmuster und Warnkreis-Obergrenze bleiben fair.
2. Neue Eigenschaften (Daten in affixes.js, daten-designer):
   - explodiert beim Tod: Vorwarnkreis in der neuen Warnform (Warnorange, nicht Legendär-Gelb), dann Explosion; zählt zur
     Obergrenze von 36; keine Kettenreaktion zwischen Explodierenden.
   - teilt sich beim Tod: zwei kleinere Gegner aus dem Pool, nie erneut teilbar, nie entfesselt, Belohnung nur fürs Original
     (kein Ausnutzen über Teile), zählen nicht für Quests.
   - heilt: heilt Gegner in der Nähe (sichtbarer Kreis/Strahl, Plus-Symbol), gedeckelt, heilt keine Bosse; verwirrte/
     betäubte Heiler heilen nicht (Vorbereitung Mondbann in Etappe C).
   - Höchstens 2 Eigenschaften; unfaire Paare sperren (mindestens heilt+Schild, explodiert+teilt sich) – balance-analyst prüft weitere.
3. Belohnung: etwas mehr XP und Glüglü, leicht bessere Drop-Chance. Legendär-Ziel aus 0.3.1 (ca. 1 pro 10 Wellen) messen und
   halten; Werte vorher als Vorschlag zeigen. Legendär-/MIMO-Items nie automatisch verkaufen/löschen.
4. Restpunkte Teil 1: kartenweite Muster und Stromwand-Warnungen im Sturmgipfel auf die neue Warnform umstellen (Aeryx-Werte
   und Muster-Timing NICHT ändern, nur Optik); Regenbogenkristall der MIMO-Welt darf nie rot werden (Stilblatt-Befund).
5. Lesbarkeit (vom Nutzer entschieden): Entfesselte zeigen KEINEN Namen mehr über dem Kopf, nur Ring + Symbole; Namen wie
   bisher nur bei Elite/Mini-Boss. Der Name „Entfesselter …“ bleibt dort, wo er nützt (z. B. Journal, Treffer-/Kill-Hinweis,
   falls vorhanden). Bild mit 80 Gegnern in MIMO vorher/nachher in den Kontaktbogen.
6. Bilder: Ausgaben/0.5-b2-*.png (ein Kontaktbogen: drei neue Eigenschaften, Sturmgipfel-Muster neu, 80 Gegner MIMO).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Logik der Eigenschaften, Zählung, Musteroptik, Commits.
- daten-designer: affixes.js (neue Eigenschaften, Sperr-Paare, Belohnungswerte nach Freigabe).
- balance-analyst: Belohnung + Legendär-Rate messen, Elite-Quest-Tempo mit halber Zählung, Gefahr von explodiert/heilt in
  Sturmgipfel und MIMO (Welle 1, 10, 20).
- art-director: Kontaktbogen gegen Stilblatt 13/14 (Explosion warnorange, Heilkreis nicht grün wie „Sicherer Bereich“
  `#5ee08a` verwechselbar? – Farbe prüfen und vorschlagen).
- speicher-waechter: Zählung/Statistik (Punkt 1a), Migration falls nötig, release.test mit allen Fixtures.
- code-pruefer: nach dem Code (Pool für Teile, keine Allokation, keine Endlosketten).
- tester: run-tests.ps1 -Only enemies,worlds,balance,quests,game,polish,items,release,save (Leistung 80 Gegner, 12 ms).
- redakteur: Patchnotes + CHANGELOG wortgleich (Neu: weitere Eigenschaften; Balance: Belohnung, halbe Zählung).

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe B Teil 2: weitere Entfesselte-Eigenschaften und Belohnung"),
docs/uebergabe.md kurz aktualisieren, danach auflisten, was geändert wurde und wie ich es im Spiel teste.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Prompt Etappe B Teil 1 (erledigt 04.12.2026, Commit a00d955)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe B“), sonst nichts auf Vorrat. Für diese Aufgabe zusätzlich:
docs/art-direction.md Abschnitte 11, 13 (Warnregeln) und 14 (Elite-Varianten), docs/technik.md Abschnitt 3 und Abschnitt 9
„Zeichenhilfen“, docs/ideen-0.5.md.

Etappe B Teil 1 – Elite-Varianten: System + 3 Eigenschaften + neue Warnkreise.

1. Name im Spiel: Varianten heißen „Entfesselt“ (über G.t(), z. B. „Entfesselter Goblin“; intern `affixes`). Sie ZÄHLEN für
   Elite-Quests (Beschluss). Prüfen und melden, welche Quests/Herausforderungen Elite-Kills zählen und ob deren Ziele dadurch
   deutlich schneller erreicht werden – Zielzahlen NICHT ändern, nur Messung + Vorschlag.
2. Daten js/data/affixes.js (daten-designer): Eigenschaften schnell, Schild (erst brechen), rasend (unter 30 % schneller und
   stärker); Häufigkeit nach effektiver Welle (inkl. Welten-Versatz): ab eff. Welle 8, ca. 4 % steigend bis ca. 15 % bei eff.
   Welle 40; ab eff. Welle 30 selten zwei Eigenschaften; MIMO-Dimension ×1,5–2. Ausschlüsse: Bosse, Mini-Bosse,
   Mini-Boss-Wellen, Hindernisse (Blitzstab), Beschwörungen/geteilte Gegner. Werte so anlegen, dass Teil 2 (explodiert,
   teilt sich, heilt) und der Turm (0.6, feste Ebenen-Regel) nur Daten ergänzen.
3. Logik als eigenes System, an die Gegner-Erzeugung angehängt: Object Pooling, keine Allokation im Game Loop, Werte beim
   Zurückgeben in den Pool zurücksetzen. Kein zweites Gegnersystem.
4. Optik nach Stilblatt 14: rot-goldener Doppelring + Symbol-Plakette über dem Kopf (max. 2), Symbole aus der Zeichenhilfe.
   Dafür die benötigten Teile aus entwurf/stilprobe/ (artStyle.js, drawKit.js) sauber nach js/ übernehmen (Einbau-Plan
   technik.md Abschnitt 9, offene Hinweise des code-pruefers beheben: hexAlpha-Cache ohne Schlüssel-String, circle() nur einmal),
   in index.html eintragen. Abgrenzung zur bestehenden Kategorie Elite (gold, gestrichelt) und Mini-Boss bleibt sichtbar.
5. Neue Warnkreise für ALLE Gegner (Spielgefühl-Liste, Stilblatt 13): heller Innenrand + Puls, auf jedem Boden lesbar –
   Befund Vulkanwelt (Ausgaben/0.5-a-vulkan-warnkreise-heute.png) muss danach gelöst sein; Obergrenze 36 Warnkreise bleibt.
6. Belohnung erst in Teil 2; Speicherformat bleibt 17 (Varianten leben nur in der Welle) – sonst Migration und melden.
7. Bilder: Ausgaben/0.5-b1-*.png (ein Kontaktbogen: Wald, Vulkan, Sturmgipfel, MIMO mit Varianten + Warnkreis vorher/nachher).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): System, Logik, Einbau der Zeichenhilfen, Commits.
- daten-designer: js/data/affixes.js nach Punkt 2.
- art-director: Kontaktbogen gegen Stilblatt 13/14 prüfen (Ring, Symbole, Warnkreise auf allen Böden).
- balance-analyst: Häufigkeit je Welt/Welle messen (Wald 8–30, Sturmgipfel, MIMO) und Elite-Quest-Tempo vorher/nachher.
- code-pruefer: nach dem Code (Pooling, keine Allokation, kein doppeltes System, Daten getrennt).
- speicher-waechter: bestätigen, dass nichts gespeichert wird bzw. Format 17 reicht.
- tester: run-tests.ps1 -Only enemies,worlds,balance,quests,game,polish,release (Leistung: 80 Gegner mit Varianten,
  Grenze 12 ms Zeichnen).
- redakteur: Patchnotes + CHANGELOG (Neu: Entfesselte Gegner; Verbesserungen: besser lesbare Warnkreise), wortgleich.

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe B Teil 1: Entfesselte Gegner und neue Warnkreise"),
docs/uebergabe.md kurz aktualisieren, danach auflisten, was geändert wurde und wie ich es im Spiel teste.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## Etappe C – Neunschweif (drei Teile, Kern des Patches)

**Ziel:** Klasse 6 vollständig, im Aufbau gleich wie die anderen fünf (8 Fähigkeiten, 3 Talentbäume mit Ultimativ-Wahl,
Meisterschaft), im neuen Stil. Entwurf: `docs/klassen/neunschweif.md`. Checkliste neue Klasse: `docs/technik.md` Abschnitt 5.
Abgrenzung beachten: keine zurückkehrende Kugel + Bezaubern + drei kreisende Fuchsfeuer + Dreifach-Sprint als Kombination.

**Teil 1 – spielbar mit Kernmechanik**
- Klassendaten, Auswahl im Titelbildschirm/Charaktervorschau, Porträt (Stil aus Etappe A).
- Figur nach Stilprobe: Schweife fächern sich auf, Anzahl an der Figur ablesbar, Nachschwingen beim Laufen.
- **Kernmechanik „Neun Schweife“**: 1 Schweif je Welle, Geistenergie aus Kills/Treffern, max. 9, Bonus je Schweif.
- Grundangriff Geistfunke + Fuchsfährte, Schweifpeitsche, Fuchsgebrüll, Geistglut (brauchen keine neuen Bausteine;
  Werte und Schweif-Bezug im Klassenentwurf).
- Klassenname „Geistfüchsin „Mondschweif““ in Texten, Roadmap-Tabelle und Patchnotes; interne ID festlegen (Vorschlag `foxspirit`).
- Speicher: neue Klasse in allen klassenbezogenen Slices (Talente, Meisterschaft, Plätze, Titel) – **`CURRENT_VERSION` 17 → 18 +
  Migration**, falls Listen/Standardwerte je Klasse gespeichert werden; alte Stände unverändert laden (`release.test`).
- Controller und Touch funktionieren für die neue Klasse (nichts verschlechtern).

**Teil 2 – restliche Fähigkeiten + neue Bausteine**
- Neue Talent-/Fähigkeits-Bausteine (in `docs/technik.md` Abschnitt 4 dokumentieren, wiederverwendbar):
  **Illusion/Köder** (Trugbild), **Verwirrung** (Mondbann; Bosse nur verlangsamt), Verwandlung **gemeinsam** mit
  „Bestienform“ des Bestienzähmers (kein zweites System).
- Mondbann (Verwirrung), Geistkugel (Aufladen, verbraucht bis zu 4 Schweife), Ultimativ „Neunschwanz-Erwachen“ (verbraucht 9
  Schweife, danach 3). Trugbild (Köder) und Irrlichterkreis kommen als Talent-Fähigkeiten in Teil 3.
- Schweife verbrauchen/sparen: Fähigkeiten mit Verbrauch klar markieren (Anzeige an der Figur + Fähigkeitsleiste).
- Erwachen: Porträt-Einblendung (ca. 0,5 s, abschaltbar), goldener Zeichenkreis, eisblaue Effekte.

**Teil 3 – Spielgefühl (eingeschoben 04.12.2026, damit Teil 1 nicht zu groß wird; Liste aus Etappe A freigegeben)**
- Für alle Klassen: Treffer-Aufblitzen, Treffer-Stopp (Einstellung), Tod in Funken, Licht am Boden in dunklen Welten
  (Abdunklung ab Effektqualität Mittel), Gegnerschatten über drawKit.
- Nur Geistfüchsin (andere Klassen 0.6): Pinselstrich-Effekte, Zauberlichter, verblassende Bodenspuren.
- Budget je Effektqualität, gemessen gegen volles Spielfeld bei 1280×720 (Grenze 12 ms).
- ✔ Erledigt 08.12.2026 (Commit 20d4790), bis auf den Leistungstest: 12,83 ms bei 12 ms Grenze. Die Grundlast ohne neue Effekte
  liegt schon bei 11,5–12,1 ms. → **Teil 3b** (vom Berater empfohlen): Gegner-Zeichnen schneller machen, die Grenze bleibt bei 12 ms.

**Teil 3b – Leistung Gegner-Zeichnen + Treffer-Stopp-Takt (klein, vor Teil 4)**
- ✔ Erledigt 08.12.2026: ohne neue Effekte 11,84 → 9,28–9,32 ms, mit 12,58 → 10,14–10,43 ms (Median 5 Läufe); Treffer-Stopp höchstens 1×/s, Krit-Stopp nur gegen zähe Ziele.
- Messen, was beim Zeichnen von 80 Gegnern Zeit kostet, und dann gezielt optimieren. Die Optik bleibt gleich (Vorher/Nachher-Bild 1:1).
- Ziel (Median aus 5 Läufen): Zeichnen ohne neue Effekte ≤ 10 ms, mit den Effekten auf Hoch ≤ 11 ms. Grenze und Messszenario bleiben.
- Treffer-Stopp darf im späten Spiel nicht dauernd stocken: Mindestabstand einbauen und bei Krits nur gegen zähe Ziele auslösen.
- ✔ Erledigt 08.12.2026 (Commit 86ae832): ohne neue Effekte 9,3 ms, mit Effekten 10,1–10,4 ms, worlds 10,50 ms (grün). Die Optik ist
  gleich, der Treffer-Stopp kommt höchstens 1× pro Sekunde. Offen: `release` war im Sammellauf einmal rot („Schweife fehlen“) →
  Ursache klären in Teil 4a, Punkt 0. ✔ Geklärt in 4a: Testproblem (Füchsin starb zufällig in der Probe), Test korrigiert.

**Teil 4 – Talentbäume, Meisterschaft, Balance** (früher Teil 3; geteilt in **4a** = Katalog als Liste zur Freigabe, ohne Bau, und
**4b** = Bau + Meisterschaft + Balance nach Freigabe)
- Eingänge aus Teil 2 (Rechnung balance-analyst, im Spiel messen): Geistkugel gegen Einzelziel zu schwach (Vorschlag Grundschaden 70,
  +55 % je Schweif, Abklingzeit 16 s); Erwachen etwa alle 30 s bereit (andere Ultimative 70–75 s) – Empfehlung: danach nur **1** statt 3
  Schweife, erst wenn das nicht reicht zusätzlich eine Abklingzeit; Schaden bei 9 Schweifen (78 vs. Magier 61,5) im ganzen Kit messen.
- 3 Bäume (Fuchsfeuer, Trugbild, Erwachen), 6 Ebenen, Schlüsselsteine, Ultimativ als 4. Wahl auf Ebene 6 – Umfang wie die
  anderen Klassen (ca. 45–47 Talente). Katalog vorher als Liste dem Nutzer zeigen (wie `docs/talentkatalog-0.2.md`).
- Meisterschaft: Noten, Marken, Titel, Abzeichen für die neue Klasse.
- Quests/Herausforderungen, die „alle Klassen“ verlangen: prüfen, dass bestehende Spieler nicht plötzlich zurückfallen.
- Messung mit dem Messskript aus 0.4 (`Ausgaben/messung/`): Neunschweif im Schnitt ±15 % der anderen Klassen;
  Erwachen nicht übermächtig, Sparen muss sich lohnen, Ausgeben auch.
- Texte über `G.t()` (Deutsch mit Umlauten), Patchnotes.

**Abnahme je Teil:** Nutzer spielt die Klasse; nach Teil 4 Spieltest Wald → Sturmgipfel → MIMO.

### Zwischenschritt vor C Teil 1: echter 0.4-Spielstand als Fixture (klein, eigener Prompt)

Mitspieler-Stand vom 04.12.2026 (`Ausgaben/spielstand-0.4-mitspieler-waldlaeufer28-mimo.mbsave`): 0.4, Format 17, Waldläufer
Stufe 28, Prestige 0, **46 Minuten Spielzeit**, alle 7 Endbosse inkl. MIMO-Wächter besiegt, MIMO Welle 13, 17 Legendär + 1 MIMO
(Unikat „Prisma des Ewigen“), legendäre Sandalen (Umbenennung!), 16 Talentpunkte, Meisterschaft Stufe 3. Kein Prestige, keine
Verbesserungen, kein Crafting → ersetzt den eigenen weit gespielten Stand des Nutzers nur teilweise.

```text
Lies docs/uebergabe.md, sonst nichts auf Vorrat. Kleine Aufgabe vor Etappe C Teil 1:

Echter 0.4-Spielstand eines Mitspielers liegt in Ausgaben/spielstand-0.4-mitspieler-waldlaeufer28-mimo.mbsave (Format 17,
Waldläufer 28, alle 7 Endbosse, MIMO Welle 13, Legendär-Sandalen, MIMO-Unikat „Prisma des Ewigen“).
1. Lokal im privaten Fenster importieren: Migration 17 → 18 prüfen (Welt, Welle, Trophäen/Bosse, Talente, Meisterschaft,
   Quests/Titel, jedes Legendär-/MIMO-Item, „Flinke Sandalen des Windes“ heißt danach „Flinke Schleichschuhe des Windes“,
   Zähler „Entfesselte besiegt“ = 0).
2. Anonymisierte Fixture tests/fixtures/save-v0.4.js (Zeitstempel verfremden, Rest unverändert, nie mehr ändern) + Test in
   release.test (Werte nur als Mindestwerte). Die Felder der Fixture mir VOR dem Commit zeigen und auf OK warten.
3. Team: speicher-waechter prüft Migration und Fixture; tester: run-tests.ps1 -Only release,save,items.
4. Commit auf patch/0.5 (publish.ps1 -Message "0.5: echter 0.4-Spielstand als Test-Fixture"), docs/uebergabe.md kurz
   aktualisieren, danach auflisten, was geändert wurde.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Prompt Etappe C Teil 1 (in VS Code nach `/clear`, wenn B Teil 2 abgenommen ist; Punkt 0 vom Nutzer am 04.12.2026 entschieden)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe C“, Teil 1), sonst nichts auf Vorrat. Für diese Aufgabe
zusätzlich: docs/klassen/neunschweif.md (ganz), docs/technik.md Abschnitt 5 (Checkliste neue Klasse) und Abschnitt 9
„Zeichenhilfen“, docs/art-direction.md 12.1, entwurf/stilprobe/foxVisuals.js (freigegebene Figur, Runde 3).

Etappe C Teil 1 – Geistfüchsin „Mondschweif“ spielbar (ID foxspirit, nie ändern).

0. Vorab aus Etappe B (Entscheid des Nutzers):
   a) Belohnung der Entfesselten (×1,5 XP/Glüglü, ×1,25 Beute-Chance) bleibt wie eingebaut.
   b) Tempo-Kappe: greift NACH den Eigenschaften. Normale Gegner wie bisher höchstens 90 % der langsamsten Klasse; Entfesselte
      mit „schnell“/„rasend“ dürfen höchstens 100 % der langsamsten Klasse erreichen (nie schneller als ein Spieler). Wert als
      Daten, Test in balance/enemies.
   c) Halbe Zählung bleibt 0,5. Gestapelte Explosionen in MIMO: nicht ändern, in Etappe E nach Spieltest beobachten.
   d) Prüfen: Im Kontaktbogen B2 (Ausgaben/0.5-b2-kontaktbogen.png, Bild „80 Gegner NACHHER“, rechter Rand) steht noch ein
      Name „Entfesselter S…“. Ursache finden (Sonderfall Elite/Fernkämpfer/Rand?) und beheben, falls es ein Fehler ist.
1. Klassendaten nach Checkliste technik.md 5: Werte, Auswahl im Titelbildschirm + Charaktervorschau (auch schräg mit Gesicht wie
   die anderen), Porträt im Stil aus Etappe A, Klassentitel. Texte über G.t().
2. Figur: freigegebene Zeichnung aus entwurf/stilprobe/foxVisuals.js sauber nach js/ übernehmen (über drawKit/artStyle, keine
   zweite Zeichenwelt), offene Hinweise aus docs/uebergabe.md „Offen für Etappe C“ umsetzen (Kragen A fest verdrahten,
   awakenScale in drawFoxSpirit, look als Parameter durch classVisuals.draw, dt begrenzen). Schweife fächern sich auf, Anzahl
   ablesbar, Nachschwingen beim Laufen, Atmen im Stand, Bodenschein. Trefferfläche Radius 16, Schweife nur Optik. Ab 7 Schweifen
   dürfen Gegner dahinter nicht verschwinden.
3. Kernmechanik „Schweife“ (Werte als Daten): 1 Schweif je Welle, Geistenergie aus Treffern/Kills, max. 9 (Richtwert 1 → 9 in
   45–60 s normaler Welle), +2 % Schaden je Schweif; kleine Energieleiste in der Fähigkeitsleiste. Verbrauch (Geistkugel,
   Erwachen) kommt in Teil 2 – Schnittstelle schon vorsehen.
4. Fähigkeiten laut Klassenentwurf (Werte/Schweif-Bezug dort): Geistfunke (Grundangriff), Fuchsfährte, Schweifpeitsche,
   Fuchsgebrüll (bricht Schilde der Entfesselten doppelt schnell), Geistglut (Heilung gedeckelt). Nur vorhandene Bausteine,
   Effekte eisblau/weiß (nie rot/orange). Ränge mit der Stufe wie bei den anderen Klassen.
5. Ausrüstung: Geisterfächer/Glöckchenstab/Fuchsmaske droppbar machen, items.js stats[].classes um foxspirit ergänzen
   (Hauptwerte stimmen), Haltung/Zeichnung in equipmentLook.js (POSES); sichtbare Rüstung/Helm/Schuhe passen an die Figur.
6. Speicher: neue Klasse in allen klassenbezogenen Slices (Talente-Seiten leer, Meisterschaft, Plätze, Titel, Statistik) –
   CURRENT_VERSION 18 → 19 + Migration, falls nötig; alle Fixtures in release.test laden unverändert. Talentbäume und
   Meisterschafts-Details kommen in Teil 4 – bis dahin darf nichts abstürzen (leerer Baum mit Hinweis „folgt“ ist erlaubt
   als Zwischenstand auf dem Patch-Branch, nicht als Release).
7. Controller und Touch funktionieren für die Klasse (Zielen, Fähigkeiten, Menüs).
8. Kontaktbogen Ausgaben/0.5-c1-*.png: Figur 1/5/9 Schweife im Spiel (Wald, Schatten, MIMO), alle Fähigkeiten, Titelbildschirm.

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Klassenlogik, Schweif-Mechanik, Figur-Einbau, Commits.
- daten-designer: Klassen- und Fähigkeitsdaten, Item-Anpassungen (Punkt 1, 4, 5 – nur Daten).
- art-director: Kontaktbogen gegen Stilblatt 11–14 und freigegebene Figur (Runde 3), Abgrenzung zu den Vorbildern.
- balance-analyst: erste Messung Geistfüchsin gegen die anderen Klassen (nur Richtwert, Feinschliff in Teil 4) + Tempo-Kappe (0b).
- speicher-waechter: Migration 18 → 19, alle Fixtures, Slices der neuen Klasse.
- code-pruefer: nach dem Code (IIFE, Pooling, keine Allokation, kein doppeltes System).
- tester: run-tests.ps1 -Only classes,abilities,talents,mastery,items,title,controls,game,polish,enemies,balance,release,save,slots
- redakteur: Patchnotes + CHANGELOG wortgleich (Neu: Geistfüchsin „Mondschweif“ – Hinweis, dass Talente folgen, erst beim
  Release entfernen; Balance: Tempo-Kappe Entfesselte).

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe C Teil 1: Geistfüchsin spielbar"), docs/uebergabe.md und
docs/roadmap.md (Klassentabelle: in Arbeit) kurz aktualisieren, danach auflisten, was geändert wurde und wie ich es teste.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

### Prompt Etappe C Teil 2 (in VS Code nach `/clear`, wenn C Teil 1 abgenommen ist; Punkt 0 und Erwachen-Vorschlag vom Nutzer am 04.12.2026 bestätigt)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe C“, Teil 2), sonst nichts auf Vorrat. Für diese Aufgabe
zusätzlich: docs/klassen/neunschweif.md (Kernmechanik, Fähigkeiten, Im Spiel), docs/technik.md Abschnitt 4 (Bausteine,
Ultimative, Verwandlung/Bestienform), docs/art-direction.md 12.1 und 13.

Etappe C Teil 2 – Geistfüchsin: Mondbann, Geistkugel, Neunschwanz-Erwachen (neue Bausteine).

0. Vorab aus Teil 1 (Entscheid des Nutzers):
   a) Namen bleiben: MIMO-Item „Glöckchen des Mondschweifs“, Titel „Mondfürst/Mondfürstin“.
   b) Geistglut-Heilung: Deckel 1,2 % → 1,0 % (Daten), damit sie mit Abklingzeit-Verkürzung nicht dauerhaft heilt.
   c) Schaden bei 9 Schweifen (78 statt Magier 61,5): NICHT ändern – wird in Teil 4 mit dem ganzen Kit (Verbrauch durch
      Geistkugel/Erwachen) gemessen und eingestellt.
   d) Orange Segmente im MIMO-Seltenheitsring an Spielerfiguren: nicht ändern, als Aufgabe für 0.6 in docs/roadmap.md notieren.
1. Neuer Baustein Verwirrung (wiederverwendbar, technik.md 4): verwirrte Gegner greifen den nächsten Gegner an (Schaden
   gegen Gegner als Daten), Elite/Mini-Bosse kürzer, Bosse nur verlangsamt; verwirrte/betäubte Heiler-Entfesselte heilen nicht;
   klar erkennbar (Symbol/Farbe nach Stilblatt, nie rot/orange auf Spielerseite). Fähigkeit Mondbann laut Klassenentwurf.
2. Neuer Baustein Aufladen (klein, wiederverwendbar): Fähigkeit Geistkugel – 1,2 s aufladen (dabei langsamer, abbrechbar),
   verbraucht bis zu 4 Schweife über die Schnittstelle aus Teil 1, je Schweif +35 % Schaden, mit 0 Schweifen schwach.
   Vor dem Drücken an Figur/Fähigkeitsleiste sichtbar, wie viele Schweife verbraucht würden.
3. Neunschwanz-Erwachen: Verwandlung GEMEINSAM mit „Bestienform“ des Bestienzähmers (kein zweites System, Bestienform darf sich
   nicht verändern – Tests). Nur bei 9 Schweifen, ca. 8 s, Werte laut Klassenentwurf, danach 3 Schweife; Porträt-Einblendung
   (0,5 s, abschaltbar), goldener Zeichenkreis. Optik: Befund „wirkt wie weißer Tropfen mit kleinem Kopf“ beheben (Rumpf
   schlanker, Kopf größer, lodernde Schweife). Trefferkreis bleibt Radius 16.
   Platz/Taste: prüfen, wie Ultimative heute an Platz 5/G und Ebene 6 hängen. Vorschlag: Erwachen ist die Grund-Ultimative
   der Klasse auf G (nur bei 9 Schweifen auslösbar); die drei Ultimativ-Talente aus Teil 4 werden Varianten des Erwachens.
   Falls das mit dem bestehenden System kollidiert: mir vor dem Bau einen Vorschlag zeigen.
4. Speicher: voraussichtlich kein neues Format; sonst Migration + melden.
5. Kontaktbogen Ausgaben/0.5-c2-*.png: Mondbann (verwirrte Gegner, Boss nur verlangsamt), Geistkugel mit 0/2/4 Schweifen,
   Erwachen (Figur 1:1 und im Gewühl), Bestienform unverändert.

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Bausteine Verwirrung/Aufladen, gemeinsame Verwandlung, Erwachen, Commits.
- daten-designer: Fähigkeitsdaten Mondbann/Geistkugel/Erwachen, Geistglut-Deckel (0b).
- art-director: Kontaktbogen gegen Stilblatt und Abgrenzung (keine dunkle Kugel aus dem Maul, kein roter Mantel).
- balance-analyst: Geistkugel-Schaden je Schweifzahl, Erwachen-Stärke, ob Sparen und Ausgeben sich beide lohnen (Richtwerte,
  Feinschliff in Teil 4).
- code-pruefer: nach dem Code (Bausteine wiederverwendbar, kein doppeltes System, keine Allokation im Game Loop).
- speicher-waechter: nur falls gespeicherte Daten betroffen sind.
- tester: run-tests.ps1 -Only classes,abilities,talents,talentblocks,allies,enemies,balance,controls,game,polish,release,save
- redakteur: Patchnotes + CHANGELOG wortgleich (Neu: Mondbann, Geistkugel, Erwachen; Balance: Geistglut).

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe C Teil 2: Mondbann, Geistkugel und Erwachen"),
docs/uebergabe.md kurz aktualisieren, danach auflisten, was geändert wurde und wie ich es teste.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Prompt Etappe C Teil 3 (in VS Code nach `/clear`, wenn C Teil 2 abgenommen ist; Punkt 0 vom Nutzer am 08.12.2026 bestätigt)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe C“, Teil 3), sonst nichts auf Vorrat. Für diese Aufgabe
zusätzlich: docs/art-direction.md Abschnitt 6 und den Spielgefühl-Abschnitt des Stilblatts (Budget je Effektqualität),
docs/technik.md Abschnitt 9 (Effekte, Einstellungen, Zeichenhilfen).

C Teil 2 ist vom Nutzer abgenommen (in docs/uebergabe.md eintragen).

Etappe C Teil 3 – Spielgefühl (freigegebene Liste aus Etappe A).

0. Vorab aus Teil 2 (Entscheid des Nutzers):
   a) Angefangene Geistenergie bleibt beim Verbrauchen von Schweifen ERHALTEN (Geistkugel und Erwachen); Test dazu.
   b) Erwachen-Optik: In Ausgaben/0.5-c2-figur-1zu1.png wirkt die Fuchsgestalt in 1:1 noch wie ein weißer Pfeil/eine Rakete und
      kaum größer als die normale Figur. Ziel laut Entwurf: klar größere Fuchsgestalt (ca. ×1,5–1,7), erkennbarer Fuchskopf mit
      Ohren und Schnauze, Schweife als lodernder Fächer dahinter (Vorlage: awakened() in entwurf/art-direction-skizzen.html).
      Trefferkreis bleibt Radius 16. Vorher/nachher-Bild 1:1 zeigen und auf Freigabe warten.
   c) Balance-Vorschläge aus Teil 2 (Geistkugel, Erwachen-Häufigkeit) NICHT jetzt – kommen in Teil 4.
1. Für ALLE Klassen: Treffer-Aufblitzen der Gegner; kurzer Treffer-Stopp bei schweren Treffern (Krit/Ultimative/Boss-Treffer,
   in den Einstellungen abschaltbar, nie bei Dauerschaden); Gegner-Tod mit Auflösen in Funken statt Verschwinden (gepoolt);
   Licht am Boden in dunklen Welten (Spieler/Zauber als Lichtquelle, Abdunklung erst ab Effektqualität Mittel); Gegnerschatten
   über drawKit. Rot/Orange bleibt Gegner-Warnungen vorbehalten.
2. Nur Geistfüchsin (andere Klassen in 0.6): Pinselstrich-Effekte für ihre Fähigkeiten, Zauberlichter, verblassende
   Bodenspuren (gepoolt, mit Obergrenze).
3. Alles über die vorhandenen Systeme (G.ParticleSystem, Effektqualität, camera.shake), Budget je Effektqualität; Messung
   80 Gegner + Aeryx Phase 3 bei 1280×720, Grenze 12 ms Zeichnen; bei Überschreitung zuerst Budget senken, Grenze nicht erhöhen.
4. Neue Einstellungen ins Speichersystem (Settings-Slice), falls nötig Migration; Controller/Touch-Menüs bedienbar.
5. Kontaktbogen Ausgaben/0.5-c3-*.png (vorher/nachher je Punkt; Schattenreich und Kristallhöhlen für das Licht).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Effekte, Licht, Treffer-Stopp, Erwachen-Optik, Commits.
- art-director: Kontaktbogen gegen Stilblatt (Lesbarkeit im vollen Spielfeld, keine roten/orangen Spielereffekte).
- code-pruefer: Pooling, keine Allokation im Game Loop, nichts doppelt zu G.ParticleSystem.
- speicher-waechter: neue Einstellungen im Settings-Slice.
- tester: run-tests.ps1 -Only polish,game,worlds,enemies,classes,abilities,controls,title,save,release
- redakteur: Patchnotes + CHANGELOG wortgleich (Verbesserungen: Treffer-Gefühl, Licht; Neu: Einstellung Treffer-Stopp).

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe C Teil 3: Spielgefühl"), docs/uebergabe.md kurz
aktualisieren, danach auflisten, was geändert wurde und wie ich es teste.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Prompt Etappe C Teil 3b (in VS Code nach `/clear`; Entscheidung „Gegner-Zeichnen optimieren“ vom 08.12.2026)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe C“, Teil 3 und 3b), sonst nichts auf Vorrat. Für diese
Aufgabe zusätzlich: docs/technik.md Abschnitt 1 (Pool) und Abschnitt 9 (Effekte, Zeichenhilfen).

C Teil 3 ist abgenommen bis auf den Leistungstest (12,83 ms bei 12 ms) – in docs/uebergabe.md eintragen.
Entscheidung: Option 1 – das Gegner-Zeichnen wird schneller. Grenze (12 ms) und Messszenario (80 Gegner + Aeryx Phase 3,
1280×720, Hoch) bleiben unverändert; der Test wird NICHT aufgeweicht.

Etappe C Teil 3b – Leistung Gegner-Zeichnen + Treffer-Stopp-Takt.

1. Erst messen, dann ändern: Zeichenzeit je Abschnitt aufschlüsseln (Schatten, Körper, Details/Gesicht, Lebensbalken,
   Entfesselt-Ring/Symbole, Aufblitzen, Boss) und die 3 teuersten Stellen nennen. Messwerte als Median aus 5 Läufen.
2. Gezielt optimieren, z. B. (nur was die Messung bestätigt):
   - unveränderliche Gegner-Grafik je Typ/Variante/Größe einmal in eine Offscreen-Canvas vorzeichnen und mit drawImage
     setzen (Cache mit Obergrenze, bei Größenänderung/Effektqualität leeren); Aufblitzen als vorgezeichnete helle Version;
   - keine Verläufe (createRadialGradient/LinearGradient), kein shadowBlur und keine neuen Objekte pro Bild – Verläufe cachen;
   - Schatten und Lebensbalken gebündelt in je einem Pfad zeichnen, weniger save/restore und Zustandswechsel
     (nach Typ/Farbe gruppieren), Gegner außerhalb des Bildes überspringen.
   Lesbarkeit hat Vorrang: Warnkreise, Entfesselt-Doppelring und -Symbole sowie Bosse werden immer voll gezeichnet.
3. Ziel: ohne die neuen Effekte ≤ 10 ms, mit den Effekten auf Hoch ≤ 11 ms (1 ms Reserve unter der Grenze). Wird das nicht
   erreicht: stehen bleiben, Messwerte zeigen und mich fragen – nicht die Grenze oder das Szenario ändern.
4. Optik bleibt gleich: Kontaktbogen Ausgaben/0.5-c3b-vorher-nachher.png (1:1, je Welt ein Ausschnitt mit vielen Gegnern,
   auch Entfesselte und Aufblitzen).
5. Treffer-Stopp-Takt prüfen: Im späten Spiel töten viele Krits normale Gegner mit einem Schlag (≥ 25 % Leben) – das darf
   nicht dauernd stocken. Falls noch nicht vorhanden: Mindestabstand zwischen zwei Stopps (Vorschlag 1 s), Krit-Stopp nur gegen
   Elite/Entfesselte/Bosse; Ultimative und Phasenwechsel bleiben. Test dazu (viele Krit-Kills in kurzer Zeit → höchstens ein
   Stopp je Sekunde).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Messung, Optimierung, Treffer-Stopp-Takt, Commits.
- code-pruefer: Cache mit Obergrenze, keine Allokation im Game Loop, nichts doppelt zu drawKit/artStyle.
- art-director: Vorher/Nachher-Bild – Optik gleich, Lesbarkeit im vollen Spielfeld.
- tester: run-tests.ps1 -Only polish,game,worlds,enemies,classes,abilities,controls,title,save,release,patchnotes,i18n,slots
- redakteur: nur falls spürbar für Spieler (z. B. „Flüssigeres Bild bei vielen Gegnern“ unter Verbesserungen), wortgleich.

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe C Teil 3b: schnelleres Gegner-Zeichnen"),
docs/uebergabe.md kurz aktualisieren, danach Messwerte vorher/nachher, Änderungen und Testweg auflisten.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Prompt Etappe C Teil 4a (in VS Code nach `/clear`, wenn Teil 3b abgenommen ist – Katalog zur Freigabe, noch kein Bau)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe C“, Teil 4), sonst nichts auf Vorrat. Für diese Aufgabe
zusätzlich: docs/klassen/neunschweif.md, docs/talentkatalog-0.2.md (nur als Vorlage für Format und Umfang), docs/technik.md
Abschnitt 4 (Talent-Bausteine) und Abschnitt 5 (Checkliste neue Klasse).

C Teil 3b ist vom Nutzer abgenommen (in docs/uebergabe.md eintragen).

Etappe C Teil 4a – Talentkatalog Geistfüchsin „Mondschweif“ als Liste zur Freigabe. KEIN Talent einbauen, bevor ich den
Katalog freigegeben habe (der Bau folgt in Teil 4b).

0. Zufälliger Testfehler zuerst: release war im langen Sammellauf einmal rot („Schweife fehlen“, Geistfüchsin), allein
   dreimal grün. Ursache finden (z. B. Wartezeit/Timing im Test, Zustand aus einer vorherigen Seite, Welle/Schweif-Gutschrift
   beim Laden), dann richtig beheben – nicht die Prüfung lockern oder wiederholen lassen. Beleg: den vollen Sammellauf
   (run-tests.ps1 ohne -Only) 3× hintereinander grün. Fixtures nie ändern. Falls es ein echter Fehler im Spiel ist
   (Schweife gehen beim Laden verloren): sofort melden, das hat Vorrang.
1. Katalog als docs/talentkatalog-0.5-geistfuechsin.md, gleiches Format und gleicher Umfang wie die anderen Klassen:
   3 Bäume (Fuchsfeuer, Täuschung, Erwachen), 6 Ebenen, Schlüsselsteine, ca. 45–47 Talente, Ränge, Werte je Rang.
   - Fuchsfeuer: Geistfunke, Geistbrand, Geistglut (Heilung gedeckelt 1,0 %), Fuchsfährte; Talent-Fähigkeit „Irrlichterkreis“.
   - Täuschung: Mondbann, Verwirrung länger/stärker (Bosse nur verlangsamt), Ausweichen nach Fuchsfährte; Talent-Fähigkeit
     „Trugbild“ (Baustein Illusion/Köder aus Teil 2 nutzen).
   - Erwachen: Schweife schneller sammeln, Geistkugel, Schweifpeitsche/Fuchsgebrüll, Erwachen länger/stärker, „beim Erwachen
     bleiben mehr Schweife“.
   - Ebene 6: Ultimative als 4. Wahl = VARIANTEN des Erwachens (keine eigenen Fähigkeiten), Arbeitsnamen „Irrlichtsturm“,
     „Tausend Trugbilder“, „Mondfinsternis“ – je 2–3 Namensvorschläge, ich entscheide.
   - Wo ein Talent einen neuen Baustein bräuchte: markieren und vorhandene Bausteine bevorzugen (keine doppelten Systeme).
2. Balance-Eingänge aus Teil 2 in den Katalog einrechnen (noch nicht einbauen, nur als Grundwerte vorschlagen):
   Geistkugel Grundschaden 70, +55 % je Schweif, Abklingzeit 16 s; nach dem Erwachen bleibt nur 1 Schweif (statt 3) –
   das Talent „mehr Schweife beim Erwachen“ kann das auf 2/3 anheben. Der balance-analyst rechnet grob durch: Schaden mit
   9 Schweifen gegen die anderen Klassen (Ziel ±15 %), Erwachen-Häufigkeit mit und ohne Talente (Ziel ungefähr wie die anderen
   Ultimativen, 60–75 s), Sparen und Ausgeben müssen sich beide lohnen. Die Ergebnisse als kurze Tabelle in den Katalog.
3. Meisterschaft (Noten, Marken, Titel, Abzeichen) für die Geistfüchsin: Vorschlag nach dem Schema der anderen Klassen,
   Titel/Abzeichen-Namen auf Deutsch zur Auswahl.
4. Quests/Herausforderungen „alle Klassen“: auflisten, welche durch die 6. Klasse betroffen sind und wie bestehende Spieler
   nicht zurückfallen (Vorschlag, noch nicht umsetzen).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Testfehler (Punkt 0), Katalog-Aufbau, Abschluss.
- daten-designer: Katalog-Entwurf im Format des Talentkatalogs 0.2 (nur Dokument, keine Datendateien).
- balance-analyst: Rechnung zu Punkt 2 (ändert keine Werte).
- speicher-waechter: Punkte 3/4 – was davon später gespeichert wird und ob eine Migration nötig wird.
- tester: run-tests.ps1 ohne -Only, 3× (nur Zusammenfassung).
- redakteur: Talentnamen und -texte auf korrektes Deutsch prüfen.

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe C Teil 4a: Talentkatalog Geistfüchsin + Testfix"),
docs/uebergabe.md kurz aktualisieren. Dann den Katalog kurz zusammenfassen (Bäume, Ultimativ-Namen zur Wahl,
Balance-Tabelle, Meisterschaft, betroffene Quests) und auf meine Freigabe warten.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ 4a erledigt 08.12.2026 (Commit 1d60353). Testfehler in `release` war ein Testproblem: Die Füchsin starb in der Probe. Behoben,
10/10 grün. Die Leistungstests in `worlds` waren bei vollem Rechner rot (ein Spiele-Client lief nebenher) → vor „Patch hochladen“ bei
ruhigem Rechner wiederholen (Etappe E Punkt 6).
**Entscheidungen des Nutzers 08.12.2026:** Grundwerte wie empfohlen (Geistkugel 70 / +80 % je Schweif / 16 s; nach dem Erwachen
1 Schweif, „Nachglühen“ → 3; Erwachen-Abklingzeit 60 s). Ultimative: **Irrlichtsturm / Tausend Trugbilder / Mondfinsternis**. Titel
**Schweifkaiser/-in**. Alle 6 Namensvorschläge des Redakteurs übernommen. Vom Berater dazu entschieden: Trugbild als beschworener
Verbündeter mit Datenfeld „Bedrohung“ (kein eigenes Köder-System). Abzeichen bleiben gemeinsam; eigene Abzeichen je Klasse sind eine
Idee für 0.6.

### Prompt Etappe C Teil 4b (in VS Code nach `/clear`; Katalog am 08.12.2026 freigegeben)

```text
Lies docs/uebergabe.md, docs/patch-0.5-plan.md (Abschnitt „Etappe C“, Teil 4 und die Entscheidungen unter Prompt 4a) und
docs/talentkatalog-0.5-geistfuechsin.md, sonst nichts auf Vorrat. Für diese Aufgabe zusätzlich: docs/technik.md
Abschnitt 4 (Talent-Bausteine), 5 (Checkliste neue Klasse) und 6 (Verbündete).

Teil 4a ist abgenommen, der Katalog ist freigegeben (in docs/uebergabe.md eintragen).

Etappe C Teil 4b – Talente, Meisterschaft und Balance der Geistfüchsin bauen.

0. Entscheidungen zuerst in den Katalog übernehmen (Katalog = Vorlage für den Bau):
   - Grundwerte: Geistkugel 70 Schaden, +80 % je Schweif, Abklingzeit 16 s, verbraucht nie mehr als 4 Schweife (auch kein
     Talent); Erwachen lässt 1 Schweif übrig (tailsAfter 3 → 1), „Nachglühen“ hebt auf 3; Erwachen-Abklingzeit 60 s.
   - Ultimativ-Varianten: Irrlichtsturm (Fuchsfeuer), Tausend Trugbilder (Täuschung), Mondfinsternis (Erwachen).
   - Titel: Schweifkaiser/-in. Abzeichen bleiben die gemeinsamen.
   - Talentnamen: Früher Funke → Schweifvorsprung, Ewiges Glimmen → Brandstapel, Ewige Glut → Langer Glutschein,
     Mondvorbote → Früher Mondaufgang, Täuschertalent → Meister der Täuschung, Mondkraft → Erwachte Kraft.
   - Trugbild = beschworener Verbündeter mit neuem Datenfeld „Bedrohung“ (Gegner greifen bevorzugt an), Explosion wie
     „Knochenbersten“ – KEIN eigenes Köder-System. Das Bedrohungs-Feld allgemein bauen (später für andere Klassen nutzbar).
1. Alle 45 Talente + 3 Ultimativ-Varianten als Daten nach dem Schema der anderen Klassen; die 4 kleinen neuen Bausteine
   (Sammeltempo Schweife, Start mit mehr Schweifen, Auslöser „Schweif gewachsen“, Bedrohung) in docs/technik.md Abschnitt 4
   dokumentieren. Talent-Fähigkeiten Irrlichterkreis und Trugbild mit Optik im Stil aus Teil 3 (Pinselstrich, Zauberlichter;
   keine roten/orangen Spielereffekte). Talentbaum-Ansicht, Tooltips, Controller und Touch bedienbar.
2. Meisterschaft für die Geistfüchsin (Titel Schweifkaiser/-in), Speicherformat bleibt 18 – der speicher-waechter bestätigt das.
   Alte Spielstände laden unverändert (release.test).
3. Balance im Spiel messen (Messskript Ausgaben/messung/): Geistfüchsin im Schnitt ±15 % der anderen Klassen, Erwachen etwa
   alle 60–75 s (mit Talenten nicht unter ca. 50 s), Sparen und Ausgeben lohnen sich beide, jede Ultimativ-Variante ist eine
   echte Wahl (keine klar beste). Abweichungen: Werte als Vorschlag zeigen und mich fragen, nicht eigenmächtig weit drehen.
   Die Hebel aus der Katalog-Tabelle zuerst nutzen.
4. Texte über G.t() (Deutsch mit Umlauten), Patchnotes.
5. Kontaktbogen Ausgaben/0.5-c4-*.png: Talentbaum-Ansicht, Irrlichterkreis, Trugbild, die 3 Erwachen-Varianten (1:1).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Bausteine, Talent-Fähigkeiten, Erwachen-Varianten, Commits.
- daten-designer: Talentdaten nach Katalog (Fleißarbeit).
- balance-analyst: Messung Punkt 3 (ändert keine Werte).
- speicher-waechter: Talente/Meisterschaft im Speicher, kein neues Format, release.test.
- code-pruefer: keine doppelten Systeme (Bedrohung/Verbündete, Verwandlung mit Bestienform), Pooling, keine Allokation im Loop.
- art-director: Kontaktbogen gegen Stilblatt.
- redakteur: Patchnotes + CHANGELOG wortgleich (Neu: Talentbäume Geistfüchsin, Ultimative, Titel).
- tester: run-tests.ps1 -Only classes,abilities,talents,game,controls,title,save,release,patchnotes,i18n,slots
  (Seitennamen ggf. an die vorhandenen anpassen). Leistungstests nur bei ruhigem Rechner werten.

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe C Teil 4b: Talente, Meisterschaft, Balance Geistfüchsin"),
docs/uebergabe.md kurz aktualisieren, danach Messwerte, Änderungen und Testweg auflisten. Ich mache danach den Spieltest
Wald → Sturmgipfel → MIMO mit der Geistfüchsin.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ 4b gebaut am 08.12.2026 (Commit d2a3878), 16 Testseiten grün. Simulation: Schaden −6 % / +3 % (im Band), Täuschung −23 % (Schutz-Baum
wie beim Krieger), Erwachen mit Talenten zu kurz (49 s, mit Mondfinsternis 39 s), Brandstapel +32–41 %.
**Entscheidungen des Nutzers 08.12.2026:**
- Erwachen: Variante **A**, Abklingzeit 66 s und Mondfinsternis-Tempo 0,25 statt 0,5.
- Brandstapel: Explosion **110 → 70**.
- Eisring „verlangsamt“: **dünner und weißlicher**, gilt für alle Klassen.

**Nach Etappe E verschoben:**
- Glutkern des Magiers ist +76 % vorn (live seit 0.4) → im Balance-Befund mit Werten zeigen, nur nach OK ändern.
- Erwachen ohne Talente lag in der Simulation bei 80–104 s, im echten Spiel sammelt man eher noch langsamer → beim Spieltest des
  Nutzers darauf achten. Fühlt es sich zu selten an, Grund-Sammeltempo der Schweife leicht anheben (nicht die Abklingzeit).

### Prompt Etappe C Teil 4c (klein, in VS Code – ohne `/clear` direkt in derselben Sitzung möglich)

```text
Entscheidungen zu Teil 4b (Nutzer 08.12.2026):
1. Erwachen: Variante A – Abklingzeit 60 → 66 s, Mondfinsternis-Tempo 0,5 → 0,25. Test: Erwachen ohne Talente nie unter 55 s,
   mit allen Talenten nie unter ca. 48 s (Simulation wie in 4b).
2. Brandstapel: Explosion 110 → 70 Schaden; Katalog und Tooltip anpassen.
3. Eisring „verlangsamt“ (alle Klassen): dünner und weißlicher nach Vorschlag des art-director, weiter klar als Verlangsamung
   lesbar, keine Verwechslung mit Warnkreisen. Vorher/Nachher Ausgaben/0.5-c4c-eisring.png (volles Spielfeld, 1:1).
4. Glutkern des Magiers (+76 %): NICHT ändern – steht für Etappe E im Plan.
5. Katalog, docs/uebergabe.md und Patchnotes (Balance, wortgleich in patchnotes.js und CHANGELOG.md) nachziehen.

Team: balance-analyst (Nachmessung 1+2), art-director (Eisring), redakteur (Patchnotes), tester (-Only classes,abilities,
talents,game,release,patchnotes; Seitennamen wie in 4b). Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe C Teil 4c: Erwachen-Abklingzeit, Brandstapel, Eisring"),
dann kurz Messwerte vorher/nachher und Testweg.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ 4c umgesetzt 08.12.2026 (Commit f284ef4), Werte im Ziel: Erwachen mindestens 55,1 s, mit Mondfinsternis 48,2 s; Brandstapel +10–15 %.
Die Änderung an diesem Plan im Commit stammt vom Berater (harmlos).
**Offen:** Der Kontaktbogen `0.5-c4c-eisring.png` ist unbrauchbar, weil die Spielbilder auf etwa 40 px Höhe gestaucht sind. Der neue
Eisring wurde vom art-director nicht nachgeprüft → Nachtrag 4c.

### Nachtrag 4c – Eisring-Bild + Prüfung (in derselben VS-Code-Sitzung)

```text
Nachtrag zu 4c: Ausgaben/0.5-c4c-eisring.png ist unbrauchbar – die Spielbilder sind auf ca. 40 px Höhe gestaucht, man sieht
keinen Ring. Bitte neu erstellen: Wald und Eisreich je vorher/nachher, Seitenverhältnis 16:9 erhalten, mindestens 960×540 je
Bild, dazu je ein 1:1-Ausschnitt (ca. 400×400) um eine Gruppe verlangsamter Gegner neben einem Warnkreis und einem
„eingefroren“-Gegner. Kontaktbögen künftig vor dem Bericht selbst öffnen und prüfen.
Dann den art-director die neue Ring-Fassung prüfen lassen (Lesbarkeit im Eisreich, nicht dominant, nicht verwechselbar mit
„eingefroren“ und Warnkreisen). Nur bei Ablehnung nachbessern. Commit auf patch/0.5 nur, falls sich Code oder Dokumente
ändern (Ausgaben/ wird nie hochgeladen).

Team: art-director (Prüfung), tester nur bei Codeänderung (-Only polish,abilities). Kein Agent ruft publish.ps1 auf.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe D – Desktop-Version (interner Test, nichts veröffentlichen)

**Ziel:** prüfen, ob das Spiel als Desktop-Programm für Steam taugt. Kein Installer für Spieler, nichts hochladen.

- **Empfehlung: Electron** (gleicher Chromium auf allen Rechnern, Steam-Anbindung in 0.7 mit bekannten Bibliotheken einfacher;
  Tauri ist kleiner, braucht aber Rust und nutzt das System-WebView). Entscheidung siehe unten.
- Eigener Ordner (z. B. `desktop/`), Spiel selbst bleibt unverändert und läuft weiter per `file://` und unter mimofantasy.de.
  Ordner in `publish.ps1` vom Web-Upload ausschließen oder nur auf dem Patch-Branch liegen lassen (klären).
- Prüfpunkte: Vollbild/Fenster, Seitenverhältnisse (1280×800 = Steam Deck, 1920×1080, Ultrawide), Speichern als Datei im
  Benutzerordner zusätzlich zu localStorage (Anbindung an `.mbsave`-Export, kein zweites Speicherformat),
  Leistung (Zeichenzeit bei 80 Gegnern + Aeryx Phase 3 vs. Browser), Controller (DualSense), Beenden-Knopf statt Browser-Tab.
- Ergebnis als kurzer Bericht in `docs/desktop-test-0.5.md` (was geht, was fehlt für 0.7 Steam-Integration).

**Abnahme:** Nutzer startet die Desktop-Version einmal selbst und spielt eine Welle.

**Beschluss 08.12.2026 – Browser bleibt bei 0.5, Weiterentwicklung nur noch als Desktop-Version:**
Sobald 0.5 im Browser live ist und gut läuft, bekommt die Seite (Titelbildschirm, ggf. mimofantasy.de) einen **Download-Knopf für die
Desktop-Version** und einen gut sichtbaren **Hinweis**: Die Browser-Version bleibt dauerhaft auf Stand 0.5 spielbar, neue Inhalte
(ab 0.6) gibt es nur noch in der Desktop-Version. Kein Teil des 0.5-Releases selbst, sondern ein eigener Schritt danach
(z. B. 0.5.1), damit der Browser-Release nicht davon abhängt. Dafür in Etappe D schon vorbereiten bzw. klären:
- **Spielstand mitnehmen:** Die Desktop-Version kann den localStorage von mimofantasy.de nicht lesen → Weg über den vorhandenen
  `.mbsave`-Export/-Import (im Hinweis erklären: „Spielstand exportieren → in der Desktop-Version importieren“). Testen mit allen
  Fixtures und den echten Spielerständen.
- **Verteilung:** Windows-Installer (Electron, z. B. electron-builder), Download über GitHub Releases des Repos `mimo` (kein eigener
  Server nötig); Mac/Linux später. Ohne Code-Signatur warnt Windows (SmartScreen „unbekannter Herausgeber“) → Kosten/Weg für ein
  Zertifikat klären oder Warnung im Hinweis erklären.
- **Updates:** automatische Aktualisierung (z. B. electron-updater über GitHub Releases), sonst bleiben Spieler auf alten Ständen.
- **Releases:** `publish.ps1` und Release-Regeln in CLAUDE.md um Desktop-Builds erweitern (Browser = eingefroren auf `main`/Tag
  v0.5, Desktop = neue Versionen); Live-Seite ändert sich danach nur noch für Hinweis, Download und Fehlerbehebungen.
- **Rechtliches:** Impressum/Datenschutz um Download und Update-Prüfung ergänzen; Lizenzen (Electron/Chromium, ALTCHA) mitliefern.
- **Fahrplan:** Leitlinie 1 in `docs/roadmap.md` („Browserversion bleibt kostenlos online – Dauer-Demo“) anpassen: Browser = dauerhaft
  kostenlose Demo auf Stand 0.5; Steam-Integration (0.7) baut auf derselben Desktop-Version auf.
- ✔ **Entschieden 08.12.2026:** Desktop-Version bis zum Steam-Launch **kostenlos**; zuerst **nur Windows**; **keine Code-Signatur**
  (kein Geld ausgeben) → im Download-Hinweis kurz erklären, wie man die SmartScreen-Warnung „unbekannter Herausgeber“ bestätigt
  („Weitere Informationen → Trotzdem ausführen“), und dass der Download nur von GitHub/mimofantasy.de kommen soll.

**Stand 08.12.2026:** Etappe C ist vom Nutzer abgenommen (Spieltest: „Füchsin fühlt sich gut an, alles gut so“).
**Voraussetzung:** Auf dem Rechner sind **Node.js und npm nicht installiert** (am 08.12.2026 geprüft); Electron braucht beides. Der Nutzer
installiert Node.js LTS selbst (kostenlos, offizielle Seite nodejs.org oder `winget install OpenJS.NodeJS.LTS`), die Sitzung prüft nur.

**Stand 08.12.2026 abends:** Node.js v26.14.0 ist installiert. Etappe D gebaut und gemessen (Bericht `docs/desktop-test-0.5.md`),
wartet auf Abnahme (Nutzer startet `npm start` in `desktop/` und spielt eine Welle).

### Prompt Etappe D (in VS Code nach `/clear`; Etappe C am 08.12.2026 abgenommen)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe D“ komplett, mit Beschluss und Entscheidungen), sonst
nichts auf Vorrat. Für diese Aufgabe zusätzlich: docs/technik.md Abschnitt 1 (Grundlagen), Abschnitt 9 (Einstellungen,
schmale Bildschirme) und Abschnitt 10 (publish.ps1), sowie js/save/ nur die Stellen zu Export/Import (.mbsave).

Etappe C ist vom Nutzer abgenommen (Spieltest Geistfüchsin gut) – in docs/uebergabe.md eintragen. Falls der Nachtrag 4c
(Eisring-Bild + art-director) noch nicht abgeschlossen ist: kurz abschließen und im Bericht nennen.

Etappe D – Desktop-Version mit Electron, interner Test. NICHTS veröffentlichen, kein Installer für Spieler, kein GitHub-Release.

0. Voraussetzung prüfen: node --version und npm --version. Fehlt Node.js: SOFORT stehen bleiben und mir sagen, dass ich
   Node.js LTS selbst installieren soll (nodejs.org oder „winget install OpenJS.NodeJS.LTS“), dann das Terminal neu öffnen.
   Nichts selbst installieren, keine anderen Downloads.
1. Ordner desktop/ mit package.json, main.js, preload.js (Electron, aktuelle stabile Version, contextIsolation an,
   nodeIntegration aus, kein Fernzugriff auf Webseiten). Das Spiel selbst bleibt unverändert und lädt ../index.html per file://
   (läuft weiter per Doppelklick und unter mimofantasy.de). node_modules/ und Build-Ausgaben (dist/) werden NIE hochgeladen →
   in publish.ps1 ausschließen; desktop/ selbst (Quelltext) darf auf den Patch-Branch. Klären und melden, ob desktop/ beim
   Release auf main/GitHub Pages stört.
2. Kleine Brücke ins Spiel, ohne zweites System: preload stellt z. B. G.platform = 'desktop' bzw. window.mimoDesktop bereit
   (im Browser fehlt es → alles wie bisher). Nutzen: Beenden-Knopf im Titel/Pausenmenü nur in der Desktop-Version, später
   Download-Hinweis nur im Browser. Texte über G.t().
3. Speichern: localStorage bleibt das Hauptformat (gleiche Schlüssel magierballerung.save/.backup und gameId – nie ändern).
   ZUSÄTZLICH automatisch eine Sicherungsdatei im .mbsave-Format im Benutzerordner (app.getPath('userData')), über den
   vorhandenen Export – kein zweites Speicherformat. Import einer .mbsave aus dem Browser testen: mit allen Fixtures
   (save-v0.0 bis save-v0.4) und den echten Spielerständen aus Ausgaben/*.mbsave (nur lesen, nie ändern oder hochladen).
4. Prüfpunkte laut Plan: Fenster/Vollbild (F11 und Menüpunkt), Seitenverhältnisse 1280×800 (Steam Deck), 1920×1080,
   Ultrawide; Leistung Zeichenzeit 80 Gegner + Aeryx Phase 3 im Vergleich zum Browser (bei ruhigem Rechner); Controller
   (DualSense, falls angeschlossen – sonst als „nicht getestet“ melden); Touch nicht nötig.
5. Für den späteren Download-Schritt (0.5.1, NICHT jetzt bauen) nur prüfen und im Bericht festhalten: electron-builder
   (Windows-Installer, nsis), electron-updater über GitHub Releases von mimo, Größe des Installers, was ohne Code-Signatur
   passiert (SmartScreen), welche Lizenzen mitgeliefert werden müssen, welche Zeilen in Impressum/Datenschutz nötig wären.
6. Bericht docs/desktop-test-0.5.md: was geht, was fehlt, Messwerte, offene Punkte für 0.5.1 (Download) und 0.7 (Steam).
   Anleitung für mich: wie ich die Desktop-Version lokal starte (ein Befehl, z. B. „npm start“ in desktop/).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Electron-Gerüst, Brücke, Datei-Sicherung, Messung, Commits.
- speicher-waechter: Datei-Sicherung und Import – Schlüssel/gameId unverändert, Fixtures und echte Stände laden (Punkt 3).
- code-pruefer: Sicherheit des Electron-Gerüsts (contextIsolation, keine Node-Rechte im Spiel), keine doppelten Systeme,
  Spiel läuft unverändert per file:// und im Browser.
- art-director: Fenster-/Vollbild-Bilder Ausgaben/0.5-d-*.png (Seitenverhältnisse, Beenden-Knopf) gegen Stilblatt.
- tester: run-tests.ps1 -Only game,save,release,title,controls,slots,i18n (Browser darf nicht schlechter werden).
- redakteur: Texte Beenden-Knopf über G.t(); Patchnotes nur, falls im Browser etwas sichtbar wird (eigentlich nicht).

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe D: Desktop-Version (Electron, interner Test)"),
docs/uebergabe.md kurz aktualisieren, danach auflisten, was geändert wurde und wie ich die Desktop-Version starte.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

✔ **D gebaut 08.12.2026** (Commit b167111): Electron 45.6.1 in `desktop/`, Brücke `G.platform`, Knöpfe „Spiel beenden“/Vollbild nur in der
Desktop-Version, Sicherungsdateien je Platz in `%APPDATA%\MIMO\Sicherungen\`, Import aller Fixtures und 13 Stände ok, Zeichnen
1,6–1,7 ms (Desktop) vs. 1,8 ms (Edge) mit Grafikkarte. ✔ **Vom Nutzer abgenommen 08.12.2026** („läuft perfekt“), inkl. Desktop-
Verknüpfung „MIMO“ mit Spielsymbol (Commit 24cfa52). Kleinfassung des Symbols für 16–48 px: Vorschlag liegt vor, Berater empfiehlt sie.
Vorschläge der Sitzung, eingeordnet vom Berater:
- Rückfrage vor „Spiel beenden“ → 0.5.1 (Download-Schritt).
- Einstellbare UI-Größe ab 1080p und Abstand zum Bildschirmrand (Fernseher/Ultrawide) → **0.6** (wichtig für Steam/Steam Deck).
**Befund:** Die Fixture `save-v0.4.js` gibt es noch nicht, der Zwischenschritt vor C1 wurde nie ausgeführt → nachholen in E Teil 1.

### Nachtrag D – Desktop-Symbol zum Starten (Wunsch des Nutzers 08.12.2026; in derselben VS-Code-Sitzung)

```text
Nachtrag zu Etappe D: Ich möchte die Desktop-Version mit einem passenden Symbol auf meinem Windows-Desktop starten, ohne
Terminal und ohne schwarzes Konsolenfenster.
1. App-Symbol: aus assets/icon-512.png (dem vorhandenen Spielsymbol der Webseite) desktop/icon.ico erzeugen
   (mehrere Größen 16, 24, 32, 48, 64, 128, 256, damit es auf dem Desktop und in der Taskleiste scharf ist) und als Fenster-/
   Taskleisten-Symbol in desktop/main.js setzen. art-director prüft die Lesbarkeit in 16 und 32 px; falls es klein matschig
   wird, eine vereinfachte Kleinfassung vorschlagen (mir zeigen, nicht ohne OK ersetzen). Nichts herunterladen.
2. Skript desktop/verknuepfung-erstellen.ps1: legt auf meinem Desktop die Verknüpfung „MIMO“ an. Ziel ist die lokale Electron-Datei
   (desktop/node_modules/electron/dist/electron.exe) mit dem Ordner desktop/ als Argument, Arbeitsordner desktop/, Symbol
   desktop/icon.ico, also ohne Konsolenfenster. Mehrfach ausführbar (überschreibt nur die eigene Verknüpfung). Einmal für mich
   ausführen und zeigen, dass der Start per Doppelklick klappt.
3. Hinweis in docs/desktop-test-0.5.md: Das ist nur für den lokalen Test. Für Spieler legt in 0.5.1 der Installer
   (electron-builder) Desktop- und Startmenü-Verknüpfung mit demselben icon.ico an.
4. Das Spiel selbst und die Webseite bleiben unverändert. Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe D: App-Symbol
   und Desktop-Verknüpfung"), node_modules wird nicht hochgeladen.

Team: art-director (Symbol in klein), code-pruefer (Skript sicher, schreibt nur die eigene Verknüpfung), tester -Only title.
Kein Agent ruft publish.ps1 auf.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe E – Kleinkram, Beobachtung, Abschluss

1. **Beobachten/Balance** (nur mit Anlass ändern, Werte vorher zeigen): Krieger am MIMO-Wächter (Nahkampf), Tödliches Gespann
   (`ofBasic 2`), Blutmond 0,15 – Rückmeldungen der Spieler zu 0.4 und der echte Spielstand aus Etappe 0 als Grundlage.
   **Befund 04.12.2026 (echter 0.4-Stand, Waldläufer):** ein neuer Spieler hat in **46 Minuten** mit Stufe 28, ohne Prestige und
   ohne Verbesserungen alle 7 Welten durchgespielt und den MIMO-Wächter besiegt (je Welt nur bis Welle ~10–12, Wald/Vulkan ~18).
   Widerspricht dem Wunsch „MIMO wirklich schwer“ und ist für Steam (Spieldauer) wichtig. balance-analyst misst mit diesem Stand:
   Wie schnell erreicht man MIMO je Klasse? Ist der Waldläufer klar vorn (passt zur Messung aus 0.4, dort schaffte nur er den
   Wächter)? Vorschläge (z. B. Freischaltung der nächsten Welt, MIMO-Wächter-Werte) nur zeigen, nichts ohne OK ändern; Drop-Raten
   bleiben (Beschluss). Gestapelte Explosionen der Entfesselten in MIMO hier ebenfalls prüfen.
   Aus C Teil 4b: Glutkern des Magiers liegt +76 % vor den anderen Schlüsselsteinen (gleiches Muster wie der Brandstapel, der
   auf 70 gesenkt wurde) → Werte zeigen, nur nach OK ändern.
   Weitere echte 0.4-Spielstände von Spielern (gesichert 08.12.2026, noch nicht ausgewertet): `Ausgaben/spielbericht-0.4-*.mbsave`
   (u. a. Waldläufer Stufe 54 MIMO Welle 41, Magier Stufe 117 Sturmgipfel Welle 100) – hier mit auswerten.
2. **Controller Xbox / Steam Deck:** nur testen, wenn das Gerät vorhanden ist; sonst weiter nicht zusagen. „Datei wählen“ (Import)
   per Controller prüfen.
3. **`publish.ps1`:** Hotfix-Branch von `main` (`patch/X.Y.Z`) bis zum Release unterstützen; Löschen online ermöglichen
   (statt Handarbeit per gh-API); danach `README.md` online in `mimo` löschen.
4. Kleine Verbesserungen aus 0.4 (nur nach OK): ~~Sprite-Cache für Gegnerformen (Leistung)~~ (✔ erledigt in C Teil 3b), Markierung für Schattendiener in dichten
   Gruppen, eingefrorene Gegner im Eisreich besser abheben (hell auf hell, nur an den Sternen erkennbar; Hinweis des
   art-director aus Nachtrag 4c), Eisring vs. gestrichelter Ring unter Verbündeten kurz gegenprüfen, Hinweis auf der Weltkarte „MIMO wird je Welle steil schwerer“.
5. Datenschutz-„Stand“ prüfen, falls sich durch Desktop/Neunschweif etwas ändert (voraussichtlich nicht).
6. **Vor „Patch hochladen“:** alle Testseiten (`tests/run-tests.ps1`) **bei ruhigem Rechner** (keine Spiele/Clients im Hintergrund,
   sonst werden die Leistungstests in `worlds` rot), Fixture des echten Stands vorhanden, Spieltest aller
   6 Klassen, Patchnotes vollständig, Roadmap-Status – dann Ablauf laut `CLAUDE.md` (Version 0.5 + Datum, Zusammenfassung, „Ja“).

✔ **E Teil 1 fertig 08.12.2026** (Commit wartete auf die Freigabe der Fixture). **Entscheidungen des Nutzers 08.12.2026:**
- Fixture `save-v0.4.js` freigegeben; README.md auf patch/0.5 löschen.
- MIMO erst ab **Sturmgipfel Welle 30** freischalten, Migration 18 → 19 (wer MIMO schon hat, behält es); MIMO-Wächter unverändert.
- Glutkern des Magiers: Explosion **150 → 75**.
- Kleinkram 5.1–5.4: nicht beantwortet → **nicht** in 0.5 (später erneut vorlegen, ggf. 0.6).

**Vom Berater eingeordnet:**
- Befund d (Endspiel fehlt ein Ziel für Glüglü, niemand nutzt Prestige) → Fahrplan **0.6** (Endspiel/Prestige überarbeiten, passt
  zum Turm).
- CLAUDE.md und docs/ sind auf mimofantasy.de öffentlich lesbar. Es steht nichts Geheimes darin → für 0.5 so lassen; mit der
  Desktop-Umstellung (0.5.1/0.6) klären, ob Quelltext und Doku in ein privates Repo kommen und die Webseite nur noch das
  Browser-Spiel enthält.

### Prompt Etappe E Teil 2 (in derselben VS-Code-Sitzung direkt nach dem Bericht zu E Teil 1)

```text
Entscheidungen zu Etappe E Teil 1 (Nutzer 08.12.2026):
0. Fixture save-v0.4.js ist freigegeben → Commit wie vorgeschlagen („0.5 Etappe E Teil 1: Fixture 0.4, Balance-Befund,
   publish.ps1, Fahrplan“). Danach README.md auf patch/0.5 löschen (publish.ps1 -Delete README.md -Message "README.md entfernt").
1. a1/a2: MIMO wird erst nach Sturmgipfel Welle 30 freigeschaltet (statt nur nach dem Sturmgipfel-Boss). CURRENT_VERSION
   18 → 19 + Migrationsschritt: Wer MIMO schon freigeschaltet hat, behält es (auch mitten in MIMO); alte Schritte nie ändern.
   Weltkarte zeigt bei gesperrtem MIMO klar, was fehlt (z. B. „Erreiche Welle 30 im Sturmgipfel“, mit Fortschritt), über G.t().
   Tests: alle Fixtures (0.0 bis 0.4) laden, MIMO-Zugang bleibt bei allen, die ihn hatten; neuer Spieler: MIMO erst ab Welle 30.
   MIMO-Wächter bleibt unverändert (a3).
2. b: Glutkern des Magiers: Explosion 150 → 75. Tooltip/Katalog anpassen.
3. c1–c4 und a4: nichts ändern, nur beobachten. Kleinkram 5.1–5.4: NICHT in 0.5 (später).
4. d: in docs/roadmap.md unter 0.6 eintragen: „Endspiel überarbeiten: Ziel für Glüglü im Endspiel, Prestige attraktiver machen
   (niemand nutzt es, auch nicht mit Stufe 117/154)“.
5. Patchnotes wortgleich in patchnotes.js und CHANGELOG.md: Balance (Glutkern; MIMO-Freischaltung mit Hinweis, dass
   bestehende Spieler ihren Zugang behalten).

Team: speicher-waechter (Migration 18 → 19, alle Fixtures), balance-analyst (Nachrechnung Glutkern und Spielzeit bis MIMO),
code-pruefer, redakteur (Patchnotes + Weltkarten-Text), tester (-Only release,save,worlds,classes,talents,patchnotes,i18n,slots).
Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe E Teil 2: MIMO ab Sturmgipfel Welle 30, Glutkern"),
docs/uebergabe.md aktualisieren, danach Änderungen und Testweg auflisten. Danach ist 0.5 bereit für „Patch hochladen“ –
den Release startest du erst, wenn ich das ausdrücklich sage.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ **E Teil 2 fertig 09.12.2026** (Commits dc5ff5e, e6a5e39, d39c663): MIMO ab Sturmgipfel Welle 30 (Format 19, bestehender Zugang bleibt),
Glutkern 75, Endspiel und Kleinkram 5.1–5.4 im Fahrplan 0.6. Risiko laut Bot: Magier, Nekromant und Füchsin müssen vor Sturmgipfel
Welle 30 länger farmen → im Spieltest prüfen. Eigener weit gespielter Stand als Fixture: ersetzt durch den 0.4-Stand des Mitspielers
(reicht, Berater).

### Vor „Patch hochladen“ – Spieltest des Nutzers (Checkliste)
- Alle 6 Klassen kurz anspielen (je ein paar Wellen, Fähigkeiten, Talente öffnen).
- **Magier oder Nekromant bis Sturmgipfel Welle 20–30**: Ist der Weg zu MIMO machbar, oder zu zäh? Zu zäh → vor dem Release auf
  Welle 20 senken (nur eine Zahl, Migration bleibt gleich).
- Einen alten Stand importieren (z. B. den 0.4-Stand des Mitspielers): MIMO bleibt offen.
- Patchnotes im Spiel (N) einmal durchlesen.
- League und andere Programme schließen, dann in VS Code „Patch hochladen“.

### Prompt „Patch hochladen“ (in VS Code nach `/clear`, erst nach dem Spieltest)

```text
Lies docs/uebergabe.md und CLAUDE.md (Abschnitt „Release-Regeln“), sonst nichts auf Vorrat.

Patch hochladen – Version 0.5. Ablauf genau laut CLAUDE.md:
1. Alle Testseiten mit tests/run-tests.ps1 (ohne -Only) laufen lassen und das Ergebnis zeigen. Der Rechner ist ruhig. Bei
   Fehlern abbrechen und melden, nichts lockern.
2. G.VERSION auf 0.5 und Datum in patchnotes.js setzen (beides zusammen), CHANGELOG.md „## 0.5 (in Arbeit)“ → Version mit Datum.
   Roadmap-Status 0.5 auf erledigt.
3. Änderungen gegenüber Live (Tag v0.4) für mich spielerfreundlich zusammenfassen und auf mein „Ja“ warten.
4. Erst nach „Ja“: publish.ps1 -Message "0.5: Geistfüchsin „Mondschweif“, Art-Direction, Entfesselte" und danach
   publish.ps1 -Release -Tag v0.5. Danach prüfen, dass https://mimofantasy.de/ die Version 0.5 zeigt und ein alter Spielstand lädt.
5. Danach neuen Patch-Branch patch/0.5.1 anlegen ($devBranch in publish.ps1 und CLAUDE.md anpassen) – dort kommt der
   Download-Schritt (Desktop-Version) laut Plan Etappe D.

Team: tester (alle Seiten), redakteur (Patchnotes vollständig und wortgleich, Datum), speicher-waechter (Format 19, alle
Fixtures). Kein Agent ruft publish.ps1 auf – das macht nur die Hauptsitzung nach meinem „Ja“.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

**Aufteilung:** E Teil 1 = Fixture, Befund und Vorschläge, `publish.ps1`, Roadmap (nur Werte zeigen, keine Balance ändern) → Nutzer
entscheidet → E Teil 2 = freigegebene Änderungen umsetzen → „Patch hochladen“ (Punkt 6, Ablauf laut CLAUDE.md).

### Prompt Etappe E Teil 1 (in VS Code nach `/clear`, wenn D abgenommen ist)

```text
Lies docs/uebergabe.md und docs/patch-0.5-plan.md (Abschnitt „Etappe E“ und den Befund am Ende von „Etappe D“), sonst nichts
auf Vorrat. Für diese Aufgabe zusätzlich: docs/roadmap.md (Leitlinien und Abschnitte 0.5/0.6), docs/technik.md Abschnitt 3
(Balance) und Abschnitt 10 (publish.ps1).

Etappe D ist vom Nutzer abgenommen (Desktop-Version gestartet und gespielt) – in docs/uebergabe.md eintragen.

Etappe E Teil 1 – Fixture, Balance-Befund, publish.ps1, Fahrplan. Balance-Werte NUR zeigen, nichts ohne mein OK ändern.

1. Fixture nachholen (Zwischenschritt vor C1 wurde nie ausgeführt): aus Ausgaben/spielstand-0.4-mitspieler-waldlaeufer28-mimo.mbsave
   eine anonymisierte tests/fixtures/save-v0.4.js (Zeitstempel verfremden, sonst unverändert, danach nie mehr ändern) + Test in
   release.test (Werte nur als Mindestwerte; Migration 17 → 18, Legendär-/MIMO-Items, „Flinke Schleichschuhe des Windes“,
   Zähler „Entfesselte besiegt“ = 0). Felder der Fixture mir VOR dem Commit zeigen und auf OK warten.
2. Balance-Befund (balance-analyst) mit allen echten Ständen in Ausgaben/ (spielstand-0.4-*, spielbericht-0.4-*; nur lesen):
   a) „Spiel in 46 Minuten durch“: Wie schnell erreicht und besiegt man den MIMO-Wächter je Klasse (auch Geistfüchsin)?
      Ist der Waldläufer klar vorn? Vorschläge (z. B. Freischaltung der nächsten Welt, Wächter-Werte, Steigerung je Welle in
      MIMO) mit Zahlen und Folgen für bestehende Spieler. Drop-Raten bleiben (Beschluss).
   b) Glutkern des Magiers (+76 % vor den anderen Schlüsselsteinen) – Vorschlag nach Muster Brandstapel.
   c) Krieger am MIMO-Wächter, Tödliches Gespann (ofBasic 2), Blutmond 0,15, gestapelte Explosionen der Entfesselten in MIMO.
   d) Was zeigen die Spieler-Stände (Waldläufer 54 MIMO Welle 41, Magier 117 Sturmgipfel Welle 100) über Langzeit-Balance?
   Ergebnis als Tabelle in docs/balance-befund-0.5.md: Befund – Vorschlag – Wirkung – Risiko. Ich entscheide danach je Punkt.
3. publish.ps1: Hotfix-Branch von main (patch/X.Y.Z) bis zum Release unterstützen; Löschen von Dateien online ermöglichen
   (statt Handarbeit per gh-API). Mit -DryRun zeigen, NICHT auf main ausführen. README.md online in mimo erst löschen, wenn
   ich es bestätige (Befehl vorbereiten und zeigen).
4. Fahrplan docs/roadmap.md nach Beschluss 08.12.2026: Leitlinie 1 anpassen (Browser = dauerhaft kostenlose Version auf Stand
   0.5, neue Inhalte ab 0.6 nur in der Desktop-Version; Desktop kostenlos bis Steam, zuerst nur Windows, ohne Code-Signatur),
   Schritt 0.5.1 „Download-Knopf + Hinweis + Installer/Updates“ eintragen, in 0.6 „UI-Größe einstellbar + Bildschirmrand-Abstand“
   und „Kontakt-Mail reparieren“ (steht schon) prüfen.
5. Kleinkram aus Punkt 4 der Etappe E (Schattendiener-Markierung, eingefrorene Gegner im Eisreich, Eisring vs. Verbündeten-Ring,
   Weltkarten-Hinweis MIMO): je Punkt kurz Aufwand und Vorschlag, noch nicht bauen.
6. Datenschutz: prüfen, ob sich durch 0.5 im Browser etwas ändert (Desktop-Abschnitt erst in 0.5.1).

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Fixture, publish.ps1, Roadmap, Commits.
- speicher-waechter: Fixture und Migration (Punkt 1).
- balance-analyst: Befund Punkt 2 (ändert keine Werte).
- art-director: Kleinkram Punkt 5 (Lesbarkeit), kurze Einschätzung.
- code-pruefer: publish.ps1-Änderungen (nichts kann versehentlich auf main laden).
- tester: run-tests.ps1 -Only release,save,items,patchnotes
- redakteur: Roadmap-Texte; Patchnotes nur, falls im Spiel etwas sichtbar wird.

Abschluss: Commit auf patch/0.5 (publish.ps1 -Message "0.5 Etappe E Teil 1: Fixture 0.4, Balance-Befund, publish.ps1, Fahrplan"),
docs/uebergabe.md kurz aktualisieren, dann Befund-Tabelle kurz zusammenfassen und auf meine Entscheidungen warten.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## Reihenfolge & Abhängigkeiten

| Etappe | hängt ab von | kann parallel zu |
|---|---|---|
| 0 Start + Spielstand | Datei des Nutzers (Punkt 3) | allem (Punkt 3 jederzeit nachholbar) |
| A Art-Direction | – | – |
| A2 Item-Designs | A (Stilblatt) | – |
| B Elite-Varianten | A (Erkennbarkeit nach Stilblatt) | – |
| C Neunschweif | A (Stilprobe), A2 (Waffen-Symbole) | – |
| D Desktop-Test | am besten nach C (fertiger Inhalt messen) | E |
| E Kleinkram + Abschluss | B, C | D |

VS Code arbeitet Etappen nacheinander ab (ein Schreiber pro Dateien). Empfohlene Folge: **0 → A → A2 → B → C1 → C2 → C3 → D → E**.
B vor C, weil kleiner und es die Wellen für die Neunschweif-Balance schon realistisch macht.

---

## Entscheidungen, die der Nutzer treffen muss

1. ✔ Entschieden 04.12.2026: **Geistfüchsin „Mondschweif“** (englisch später Spirit Fox „Moontail“). Interne ID neutral und
   für immer fest (Vorschlag `foxspirit`), Anzeigename über `G.t()`.
2. ✔ Entschieden 04.12.2026: Elite-Varianten heißen im Spiel **„Entfesselt“** (z. B. „Entfesselter Goblin“, intern `affixes`). ✔ Entschieden 04.12.2026: Varianten **zählen für Elite-Quests**
   (in B Teil 2 prüfen, ob Quest-Ziele dadurch zu schnell erreicht werden; Zielzahlen nur mit OK anpassen).
3. ✔ Entschieden 04.12.2026: **Electron** für den Desktop-Test.
4. ✔ Entschieden 04.12.2026: Varianten ab effektiver Welle 8 (Werte siehe Etappe B Teil 1).
5. ✔ Entschieden 04.12.2026: Fähigkeiten Mondbann, Fuchsfährte, Schweifpeitsche, Fuchsgebrüll, Geistglut, Neunschwanz-Erwachen
   + Grundangriff Geistfunke + Geistkugel (Schweif-Verbraucher) – Details `docs/klassen/neunschweif.md`.
6. Offen (später, mit dem Talentkatalog in C Teil 3): Namen der drei Ultimativ-Talente.

---

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller,
Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
