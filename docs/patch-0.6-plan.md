# Plan 0.6 – Der Turm der 100 Prüfungen & Spiel-Balance (nur Desktop)

Beratungs-Chat, 10.12.2026. **Neufassung:** Der Nutzer hat den Umfang geändert: **0.6 = nur Turm + Spiel-Balance, dafür soll der Turm
richtig gut werden.** Grundlage ist seine Turm-Idee `docs/turm-idee-nutzer.md` (wortgetreu) plus `docs/beschluss-turm-dungeons.md`.
Status: **freigegeben 10.12.2026** – Entscheidungen 1–6 siehe „Entscheidungsverlauf“. Prompt Etappe 0 kann an VS Code.

Arbeitsbranch `patch/0.6`, `## 0.6 (in Arbeit) – Turm` steht schon. Release nur als **Desktop-Release `v0.6`** (Vorabversion → Nutzer
testet ZIP aus dem Netz → `-Promote`). Browser bleibt auf 0.5.x.

## Entscheidungsverlauf
- 10.12.2026 (erste Fassung, überholt): alles aus Roadmap 0.6 außer Shopseite; Steam-Shopseite → 0.7; Steamworks-Konto legt der
  Nutzer in der Woche ab 14.12.2026 an; Turm erst ab Sturmgipfel; eigene Figur; Rangliste lokal je Klasse.
- 10.12.2026 (Neufassung): **nur Turm + Spiel-Balance**. Alles andere wandert aus 0.6 heraus (siehe „Was aus 0.6 herausfällt“).
  Weiter gültig: Turm erst ab Sturmgipfel, eigene Figur mit eigener Ausrüstung, Rangliste lokal je Klasse (online erst mit Steam),
  Shopseite in 0.7, Steamworks-Konto nächste Woche.
- **10.12.2026 – Entscheidungen zur Neufassung:**
  1. Lauf-Regeln: **Hardcore wie früher beschlossen (Variante A)** – jeder Lauf ab Ebene 1, Tod = raus, **3 Versuche**, die sich über die
     Zeit aufladen, Schließen/Neuladen = Tod. (Folgefrage für Etappe 0: Lauflänge, siehe Prompt Punkt 6a.)
  2. Gegner: **4 eigene normale Gegner je Bereich, individuell zum Bereich** (40) + 10 komplett eigene Bosse.
  3. Bereichsnamen/Optik: nicht ausdrücklich beantwortet → Empfehlung gilt vorläufig (Innenräume, eigene Namen); der redakteur legt in
     Etappe 0 Namen vor, der Nutzer wählt.
  4. Shop wie empfohlen: Heiltränke + 3–4 Kampf-Buffs (nur im Turm, mit Abklingzeit), Turm-Ausrüstung, seltene Materialien, Kosmetik
     nur Titel/Abzeichen/Rahmen.
  5. Fahrplan neu ordnen: **ja** (0.7 Visual-Overhaul + Steam-Integration + Shopseite, 0.8 Paladin + erster Dungeon, 0.9 Klingentänzerin
     + Demo, danach Feinschliff/Beta → 1.0). Nutzer: „bevor wir auf Steam launchen, muss es richtig gut sein“.
  6. **Auto-Update der Spieldateien in 0.6** (eigene Etappe A vor F).

---

## Turm-Idee: Abgleich mit MIMO (Befund des Beraters)

Die Idee passt gut zu MIMO und wird Grundlage. An diesen Stellen muss sie an Projektregeln oder frühere Beschlüsse angepasst werden:

| Punkt in der Idee | Befund | Vorschlag |
|---|---|---|
| Browser, Smartphone, Touch, mimofantasy.de | Neue Inhalte gibt es nur noch in der Desktop-Version; Handy-Fokus erst als App nach 1.0 | Turm nur Desktop; **Controller** voll unterstützen (statt Touch); Touch darf nur nicht kaputtgehen |
| Serverseitige Speicherung | MIMO hat keinen Server (und soll keinen bekommen: Kosten, Datenschutz) | Bestehendes Speichersystem + `.mbsave` mit Prüfsumme + Sicherungsdateien der Desktop-Version; Steam Cloud ab 0.7. Manipulation im Einzelspieler nur grob abfangen |
| „MIMO-Gold“ | Währung heißt Glüglü | Turmsiegel getrennt von Glüglü speichern |
| Bereichsnamen Feuerreich, Eisreich, Schattenreich, Blitzreich | **Eisreich** und **Schattenreich** sind schon Namen bestehender Welten; Feuer/Blitz ähneln Vulkanische Hölle/Sturmgipfel | Eigene Turm-Namen (z. B. „Halle der Glut“, „Frosthalle“ …) und Innenraum-Optik (Wände, Säulen, Arena) statt Landschaft – Entscheidung 3 |
| Feuer: rote/orange Lichter und Lava | Art-Direction: Rot/Orange ist für Gefahr/Warnkreise reserviert; in der Vulkanwelt verschwanden genau deshalb die Warnkreise (0.5) | Glut eher dunkelrot/violett-braun, Warnkreise mit der Lösung aus 0.5 B Teil 1; art-director prüft jeden Bereich mit Kontaktbogen |
| Speichern erst in Phase 7 | In MIMO hängt jedes System von Anfang an am Speichersystem (Migration) | Speicher-Slice + Migration 19 → 20 gleich im Grundgerüst (Etappe T1) |
| Fortschritt soll beim Neuladen nicht verloren gehen | Früherer Beschluss: **Hardcore**, Tod = raus, 3 Versuche mit Aufladung, Neuladen = Tod | Entscheidung 1 (Lauf-Regeln) |
| Heiltränke, temporäre Buffs | Ein System für Verbrauchsgegenstände gibt es noch nicht | neu bauen, aber schlank (nur im Turm benutzbar, Taste/Controller-Belegung) – Entscheidung 4 |
| Kosmetische Gegenstände | Kein Kosmetik-System; sichtbare Ausrüstung kommt erst mit dem Visual-Overhaul | in 0.6 nur Titel, Abzeichen, Rahmen/Leuchtspur – Entscheidung 4 |
| Bereichs-Ausrüstung (Flammenklinge …) | Muss in die Item-Basen, Affixe und Item-Symbole (`G.icons`) passen; Legendär/MIMO nie automatisch verkaufen | Turm-Sets als eigene Unikate/Affix-Gruppen, Werte vom balance-analyst |
| 40 neue Gegner + 10 Bosse mit eigenen Mechaniken | Sehr groß (Sturmgipfel hatte 6 Gegner + 3 Bosse und brauchte zwei Etappen) – aber 0.6 macht ja nur noch den Turm | machbar in mehreren Teilen; Bosse nutzen das Phasen-System von Aeryx und `mapPatterns.js` – Entscheidung 2 |
| Neuer Grafikstil | Leitlinie 6: Neues direkt im neuen Stil | Turm = Stilprobe für den späteren Visual-Overhaul der Gegner |
| Gegner-Schwemme vs. Leistung | Leistungstest ≤ 12 ms (0.5 C 3b) | jeder Teil mit Leistungstest `worlds` + Turm-Probe |

**Namen:** Leviathan, Erzengel, Donnergott sind allgemeine Begriffe (keine fremde Marke) – ok. Die Namen der Bosse sollten trotzdem
eigen klingen („Der Leviathan“ → z. B. „Thalassor, der Leviathan“); Vorschläge macht der redakteur in Etappe 0.

---

## Was aus 0.6 herausfällt (Vorschlag zur Einordnung)

| Punkt | Bisher | Vorschlag |
|---|---|---|
| Visual-Overhaul Teil 1 (Figuren, Effekte, Feuer gold-weiß, MIMO-Ring, Material-Symbole, sichtbare Ausrüstung) | 0.6 | **0.7** zusammen mit Teil 2 |
| UI-Größe + Bildschirmrand | 0.6 | 0.7 (gehört zu Steam/Steam Deck) |
| Auto-Update der Spieldateien | 0.6 | **bleibt in 0.6** (Entscheidung 6, Etappe A) |
| Kleinkram 5.1–5.4 | 0.6 | 0.7 (Optik) |
| Steam-Shopseite, internationaler Titel | 0.6 | 0.7 (schon entschieden) |
| Paladin, Dungeon-System | 0.7 | Folge: 0.7 wird zu voll → **Fahrplan neu ordnen** (Vorschlag: 0.7 = Visual-Overhaul + Steam-Integration + Shopseite, 0.8 = Paladin + erster Dungeon, 0.9 = Klingentänzerin + Demo, danach Feinschliff/Beta → 1.0). Entscheidung 5 |
| npm audit / Installationsskripte | 0.6 | bleibt als kleine Wartung in Etappe 0 |
| Endspiel / Prestige | 0.6 | **bleibt** als Teil „Spiel-Balance“; Turm-Händler + Turmsiegel sind das neue Endspiel-Ziel |

---

## Etappen (Vorschlag)

Die acht Phasen aus der Idee sind übernommen, aber an MIMO angepasst: Speichern gleich ins Grundgerüst, die Balance des Hauptspiels
**vor** die Turm-Werte (die Turm-Kurve hängt an den Grundwerten), große Phasen in Teile geteilt.

| Etappe | Inhalt | Phase der Idee |
|---|---|---|
| **0** | Bestandsaufnahme + Umsetzungsplan `docs/turm.md` (Analyse aller betroffenen Systeme, Namen, Bereichs-Steckbriefe, Gegner-/Boss-Liste, Loot, Shop, Speicher-Skizze), Prüfung Speicherformat in zwei Linien, npm audit, Fahrplan-Vorschlag | 1 |
| **S** | Spiel-Balance Hauptspiel: Befunde aus `docs/balance-befund-0.5.md`, Spielerstände in `Ausgaben/`, Krieger/Duo, Glutkern-Folgen, Endspiel/Prestige-Vorschlag (Bau mit T5/T6) | (neu) |
| **T1** | Turm-Grundgerüst: Datendatei (Bereiche, Ebenen-Kurve zentral), Turm-Übersicht mit 100 Ebenen, Betreten/Ebene-Abschluss, Hardcore-Regeln (Tod = raus, 3 Versuche mit Aufladung, Uhr-Schutz, Schließen/Neuladen = Tod), Zugang ab Sturmgipfel, Speicher-Slice + Migration 19 → 20; Gegner vorerst aus bestehenden Welten geliehen (wie bei Sturmgipfel C1, nur auf dem Branch) | 2 + 7 |
| **T2** | Raumgestaltung der 10 Bereiche (Boden, Wände, Licht, Partikel, Hindernisse, Bossarenen), zwei Teile à 5 Bereiche, Kontaktbögen | 3 |
| **T3** | Normale Gegner: 4 je Bereich = 40, drei Teile (Bereiche 1–4, 5–7, 8–10) | 4 |
| **T4** | Bosse: 10 mit eigenen Mechaniken und Lebensleiste, drei bis vier Teile | 4 |
| **T5** | Loot + Turmsiegel: Bereichs-Ausrüstung, Boss-Belohnungen, Siegel-Quellen, Chancen sichtbar | 5 |
| **T6** | Turmshop (magischer Händler, nutzt das bestehende Shop-System), Verbrauchsgegenstände/Buffs, Kosmetik laut Entscheidung 4, Endspiel/Prestige-Bau | 6 |
| **T7** | Turm-Balance: Messung je Klasse (Bot/Simulation, alle 6 Klassen), Kurve 1–100, Quests/Erfolge/Rangliste, Feinschliff | 8 |
| **A** | Auto-Update der Spieldateien (Entscheidung 6): Machbarkeitsprobe zuerst; neue Spieldaten nach `%APPDATA%\MIMO\Spiel\<Version>\` mit Prüfsumme, mitgelieferte Fassung bleibt Rückfall, Manifest mit `minDesktop`, Rückfrage + abschaltbar; `publish.ps1 -DesktopRelease` hängt `MIMO-spieldaten.zip` + `.sha256.txt` an; lokaler Update-Test. Kann zeitlich auch zwischen T-Etappen laufen (unabhängig vom Turm) | – |
| **F** | Abschluss: Spieltest des Nutzers, alle Tests, Patchnotes, „Patch hochladen“ → `v0.6` | – |

Jede Etappe bzw. jeder Teil endet mit Spieltest-Hinweis, Commit auf `patch/0.6` und `docs/uebergabe.md`.

---

## Entscheidungsvorlage (beantwortet am 10.12.2026, Ergebnis im „Entscheidungsverlauf“ oben)

1. **Lauf-Regeln im Turm** (wichtigste Frage – deine Idee und der alte Beschluss widersprechen sich):
   - **A Hardcore (alter Beschluss):** jeder Lauf ab Ebene 1, Tod = raus, 3 Versuche mit Aufladung, Neuladen = Tod. Sehr spannend,
     aber 100 Ebenen von vorn sind lang.
   - **B Checkpoints (Empfehlung):** Nach jedem besiegten Boss ist der nächste Bereich freigeschaltet; ein Lauf startet am Anfang des
     höchsten freigeschalteten Bereichs. Tod = zurück an den Bereichsanfang (Turmsiegel bleiben). Neuladen mitten in einer Ebene zählt
     als Tod (kein Wegladen), erreichte Bereiche gehen nie verloren. Keine Versuchs-Grenze. Rangliste = höchste Ebene je Klasse.
   - **C wie B plus Hardcore-Ehrenlauf** (später, z. B. 0.9): ein freiwilliger Modus ab Ebene 1 ohne Checkpoints für eine eigene
     Ranglisten-Spalte.
2. **Gegner-Umfang:** Empfehlung: 4 eigene normale Gegner je Bereich (40) im neuen Stil, dazu dürfen Elite-/Entfesselt-Varianten der
   Turm-Gegner vorkommen; alle 10 Bosse komplett eigen. Alternative zum Sparen: 3 eigene + 1 umgestalteter bestehender Gegner je Bereich.
3. **Bereichsnamen und Optik:** Empfehlung: Innenräume eines Turms (Hallen, Säulen, Arena) statt Landschaften, eigene Namen, damit
   nichts mit Eisreich/Schattenreich/Vulkan/Sturmgipfel verwechselt wird. Der redakteur legt in Etappe 0 Namen vor (Bereiche + Bosse).
   Reihenfolge der 10 Bereiche wie in deiner Idee.
4. **Shop-Umfang:** Empfehlung: Heiltränke + 3–4 Kampf-Buffs (nur im Turm benutzbar, mit Abklingzeit), Turm-Ausrüstung, seltene
   Materialien, als Kosmetik in 0.6 nur Titel/Abzeichen/Rahmen; echte Skins erst mit dem Visual-Overhaul.
5. **Fahrplan neu ordnen** wie in der Tabelle oben (0.7 Visual + Steam, 0.8 Paladin + Dungeon, 0.9 Klingentänzerin + Demo).
   Ja/Nein? (1.0 rückt dadurch etwas nach hinten.)
6. **Auto-Update der Spieldateien:** Empfehlung: **doch in 0.6** als kleine eigene Etappe vor F. Der Turm ist groß, nach dem Release
   kommen sicher Fehlerbehebungen 0.6.1/0.6.2 – ohne Auto-Update müsste jeder Spieler jedes Mal 137 MB neu laden und entpacken.
   Alternative: wie besprochen erst 0.7.

**Bei dir (kein Code):** Steamworks-Konto (Woche ab 14.12.2026); Kontakt-Mail vor der Shopseite (0.7).

---

## Etappe 0 – Bestandsaufnahme & Umsetzungsplan Turm

**Ziel:** Phase 1 deiner Idee – Analyse und ein konkreter Umsetzungsplan in `docs/turm.md`, dazu die Prüfung „Speicherformat in zwei
Linien“. Kein Spielcode (Ausnahme: `desktop/package-lock.json`, falls `npm audit` gefahrlos lösbar ist). Erst nach deiner Freigabe des
Umsetzungsplans wird gebaut.

### Prompt Etappe 0 (in VS Code nach /clear einfügen)

```text
Lies docs/uebergabe.md und docs/patch-0.6-plan.md (ganz) – sonst nichts auf Vorrat. Die Turm-Idee des Nutzers steht wortgetreu in
docs/turm-idee-nutzer.md; verbindlich sind die Anpassungen und Entscheidungen in docs/patch-0.6-plan.md. Weitere Dateien nur
gezielt (erst suchen, dann nur die betroffenen Zeilen).

0.6 hat einen neuen Umfang: nur „Der Turm der 100 Prüfungen“ + Spiel-Balance. Wir starten auf patch/0.6 mit Etappe 0
(Phase 1 der Idee: Bestandsaufnahme und Umsetzungsplan). Kein Spielcode in dieser Etappe.

1. Stand prüfen: publish.ps1 -DryRun (gegen patch/0.6) und -DryRun -Branch main (gegen Live = web-v0.5.1). Kurz melden, ob lokal
   und online zusammenpassen. CHANGELOG.md/patchnotes.js: Überschrift „## 0.6 (in Arbeit) – Der Turm der 100 Prüfungen“ (Titel in
   beiden Dateien gleich, Einträge noch leer).

2. docs/roadmap.md nach dem „Entscheidungsverlauf“ in docs/patch-0.6-plan.md anpassen: 0.6 = Turm + Spiel-Balance (inkl. Endspiel/
   Prestige) + Auto-Update der Spieldateien; herausfallende Punkte laut Tabelle „Was aus 0.6 herausfällt“ verschieben; Fahrplan neu
   ordnen (0.7 Visual-Overhaul Teil 1+2 + Steam-Integration + Shopseite + UI-Größe, 0.8 Paladin + erster Dungeon, 0.9 Klingentänzerin
   + Demo, danach Feinschliff/Beta → 1.0 – auch die Tabelle in docs/beschluss-turm-dungeons.md); Steamworks-Konto: Nutzer legt es in
   der Woche ab 14.12.2026 an. Leitlinien unverändert lassen.

3. Zwei Linien, Speicherformat: 0.6 wird Format 20, Browser und Desktop 0.5.1 kennen nur 19. Prüfe im Code (js/save/saveManager.js,
   js/save/migrations.js, Import/.mbsave, Sicherungsdateien der Desktop-Version), was passiert, wenn
   a) ein .mbsave mit Format 20 im Browser 0.5.1 importiert wird,
   b) die Desktop-Version 0.5.1 einen Spielplatz/eine Sicherungsdatei mit Format 20 vorfindet (jemand geht von 0.6 zurück).
   Mit einer Wegwerf-Probe (Kopie einer Fixture mit erhöhter Versionsnummer, nicht committen). Erwartet: klare Ablehnung mit
   verständlicher Meldung, nichts wird überschrieben. Falls nicht: NICHTS reparieren, sondern einen Vorschlag für einen Browser-
   Hotfix web-v0.5.2 (Ablauf laut CLAUDE.md) und den passenden Schutz in 0.6 machen.

4. desktop/: npm audit und die npm-11-Warnung zu Installationsskripten (electron-winstaller) ansehen. Gefahrlos lösbar (Electron
   bleibt 45.6.1, $electronExeSha256 bleibt gültig, ZIP-Inhalt unverändert) → beheben und per lokalem Probe-Build zeigen, dass MIMO.exe
   bitgleich zu electron.exe bleibt. Sonst nur auflisten mit Empfehlung.

5. Bestandsaufnahme (Abschnitt 1 der Idee) als erster Teil von docs/turm.md: Wie funktionieren heute Welten/Karten, Wellen,
   Gegner und Bosse (inkl. Phasen-System und mapPatterns.js von Aeryx), Kampf, Loot/itemGenerator/Affixe/Item-Symbole, Inventar,
   Shop, Crafting-Materialien, Quests/Rangliste/Erfolge, Prestige, Speicher-Slices, Menüs/UI, Controller-Bedienung. Je System: was
   der Turm wiederverwendet, was erweitert wird, was neu entsteht – keine zweite Kampf-, Inventar- oder Shop-Engine.

6. Umsetzungsplan in docs/turm.md (zweiter Teil), passend zu den Etappen T1–T7 im Plan:
   a) Hardcore-Regeln (Entscheidung 1) technisch: jeder Lauf ab Ebene 1, Tod = Lauf vorbei, 3 Versuche mit Aufladung (Richtwert
      1 pro Stunde, Wert in den Daten), zurückgestellte Uhr abfangen, Schließen/Neuladen/Absturz/Beenden der Desktop-Version = Tod
      (laufender Lauf im Spielstand, beim nächsten Laden als Tod werten). Wichtig – Lauflänge: Wie lange dauert ein Lauf bis Ebene 100
      bei der vorgeschlagenen Ebenen-Dauer? Ziel und Varianten vorlegen (z. B. kurze Ebenen von 60–90 s; oder eine „Rast“ an jeder
      Bereichsgrenze nach dem Boss: Lauf sauber unterbrechen und später fortsetzen, Tod bleibt trotzdem endgültig). Turmsiegel und
      Loot bleiben auch nach dem Tod. Zugang ab Sturmgipfel – genauer Zeitpunkt als Vorschlag (Sturmgipfel erreicht
      vs. Aeryx besiegt; wer schon weiter ist, bekommt den Zugang sofort).
   b) Ebenen-Kurve 1–100 (Leben, Schaden, Gegnerzahl, Mischungen) zentral in einer Datendatei (Vorschlag js/data/tower.js), verankert
      an balance.js und der Weltwechsel-Regel; Ebene 1 ≈ Sturmgipfel, Ebene 100 klar über dem MIMO-Wächter; keine Sprünge.
   c) 10 Bereichs-Steckbriefe in der Reihenfolge der Idee: Name (eigener Turm-Name, keine Verwechslung mit bestehenden Welten,
      Optik als Innenräume eines Turms), Farbpalette nach
      docs/art-direction.md (Rot/Orange nur für Gefahr – Lösung für Glut/Lava nennen), Boden/Wände/Licht/Partikel, Raumvarianten mit
      Hindernissen, Bossarena.
   d) Gegnerliste: 4 eigene normale Gegner je Bereich, individuell zum Bereich (keine bloß umgefärbten Gegner), mit Rolle, Bewegungs- und Angriffsmuster, ungefähren Werten; was aus bestehenden
      Gegnerbausteinen wiederverwendet werden kann.
   e) 10 Bosse: Name, 3–5 Fähigkeiten, Phasen, was ihn spielerisch von den anderen unterscheidet, Belohnung.
   f) Loot: Bereichs-Ausrüstung (Namen aus der Idee als Ausgangspunkt) eingebettet in Item-Basen/Affixe/Seltenheiten, Boss-Belohnungen,
      Chancen sichtbar, Legendär/MIMO nie automatisch verkaufen; Turmsiegel-Quellen und -Mengen.
   g) Turmshop nach Entscheidung 4 – Heiltränke + 3–4 Kampf-Buffs nur im Turm mit Abklingzeit, Turm-Ausrüstung, seltene Materialien,
      Kosmetik nur Titel/Abzeichen/Rahmen (bestehendes Shop-System erweitern, Preise in Turmsiegeln, Schutz gegen negative Bestände und
      Doppelklicks), Verbrauchsgegenstände/Buffs (Bedienung mit Tastatur und Controller), Kosmetik.
   h) Turm-Übersicht (Abschnitt 9 der Idee) als Skizze: 100-Ebenen-Anzeige, Markierungen, nächster Boss hervorgehoben, Controller-
      Bedienung, alle Texte über G.t().
   i) Speicher-Slice „tower“ + Migration 19 → 20 (Skizze), betroffene Tests, neue Testseite tests/tower.test.html.
   j) Fehlende Grafiken: MIMO zeichnet per Code – je Bereich auflisten, welche Zeichenhilfen neu nötig sind.
   k) Risiken: Leistung (≤ 12 ms), Umfang je Etappe, Balance.
   l) Endspiel/Prestige: 2–3 Varianten, wie Turmsiegel/Turm-Händler und Prestige das Endspiel-Ziel liefern (Befund d in
      docs/balance-befund-0.5.md).

7. Bericht im Chat: Ergebnisse 1–4 kurz, dann die Entscheidungsfragen aus docs/turm.md als nummerierte Liste mit Empfehlung (vor allem
   Namen, Zugang, Lauflänge/Rast, Endspiel-Variante, Werte-Eckpunkte) und ein Vorschlag, wann Etappe A (Auto-Update) zwischen
   die T-Etappen passt. Nichts davon bauen, bevor ich freigegeben habe.

Team:
- Hauptsitzung (Projektleitung): Punkte 1–4, Bestandsaufnahme 5, schreibt und fasst docs/turm.md zusammen.
- speicher-waechter: Punkt 3 und die Speicher-Skizze 6i.
- balance-analyst: Ebenen-Kurve 6b, Gegner-/Boss-Werte 6d/6e, Loot-Chancen und Siegel-Mengen 6f, Endspiel-Varianten 6l – anhand von
  balance.js, docs/balance-befund-0.5.md und den Spielständen in Ausgaben/ (spielbericht-0.4-*.mbsave, spielstand-0.4-mitspieler-*.mbsave).
- art-director: Bereichs-Steckbriefe 6c (Paletten, Licht, Partikel, Bossarenen, Rot/Orange-Regel), Skizze der Turm-Übersicht 6h,
  Liste neuer Zeichenhilfen 6j; dazu Web-Recherche: wie andere Survivor-/Roguelike-/RPG-Spiele Turm-Modi, Etagen-Übersichten und
  Händler gestalten (3–5 Beispiele, nur Ideen, nichts übernehmen).
- daten-designer: Datenstruktur-Entwurf für js/data/tower.js (Bereiche, Kurve, Gegnerlisten, Loot, Shop) im Konzept – noch keine Datei in js/.
- redakteur: Namensvorschläge für die 10 Bereiche und 10 Bosse (eigen, gut auf Deutsch, später übersetzbar, keine fremden Marken),
  Patchnotes-Überschrift prüfen.
- code-pruefer + tester (-Only release,save) nur, falls in Punkt 4 etwas geändert wurde. Unabhängige Prüfungen parallel starten.
- Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe 0: Bestandsaufnahme und Umsetzungsplan Turm", docs/uebergabe.md
kurz aktualisieren (neuer Umfang 0.6, Ergebnis der Formatprüfung, nächster Schritt: Freigabe docs/turm.md, danach Etappe S bzw. T1).

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## ✔ Etappe 0 fertig (Commit 32a5126) – vom Berater geprüft 10.12.2026

Ergebnis: Roadmap neu geordnet (0.6 Turm + Balance + Auto-Update, 0.7 Visual/Steam/Shopseite/UI-Größe/Signatur, 0.8 Paladin + Dungeon,
0.9 Klingentänzerin + Demo). Speicherformat zwei Linien: 0.5.1 lehnt Format 20 sauber ab, Platz wird gesperrt – kein Browser-Hotfix
nötig, Schutz (Format-19-Vorsicherung) kommt in T1. npm: nichts geändert (Audit nur Bauwerkzeuge; `allowScripts` mit dem 0.6-Build).
Umsetzungsplan: `docs/turm.md` (Teil C = 14 Fragen).

**Befund des Beraters zu `docs/turm.md`:**
1. **Frage 5 (eigene Figur) widerspricht dem Beschluss.** Beschlossen war „eigene Figur mit eigener Ausrüstung, Stufe und Talenten
   (kein Gleichmacher)“ = die Figur des Spielers, wie sie ist. `turm.md` macht daraus eine feste Lauf-Stufe 30 → 140 und einen zweiten,
   getrennten Ausrüstungssatz. Probleme: Womit startet der leere Turm-Satz (Ebene 1 = Sturmgipfel Welle 13 – mit leerem Satz im
   Hardcore kaum schaffbar)? Talentpunkte kommen in MIMO aus Endbossen (max. 31), nicht aus der Stufe – „Talente nach Lauf-Stufe“
   muss geprüft werden. Zweiter Satz = viel Code (Inventar, UI, Speicher) und Verwirrung. **Empfehlung:** echte Figur (Stufe, Talente,
   normale Ausrüstung), Turm-Loot geht ins normale Inventar und hilft damit auch im Hauptspiel. Die Rangliste ist ohnehin lokal (nur
   eigene Bestwerte), Fairness zwischen Spielern spielt erst mit Steam-Bestenlisten eine Rolle → dann ggf. ein „Ehrenlauf“ mit fester
   Stufe (0.9). Die Kurve bleibt an Sturmgipfel Welle 13 verankert; hohe Stufen laufen durch die ersten Bereiche schneller – gewollt.
2. **Lücke „Wegladen über die Rast“:** Ein Spielstand, der in der Rast exportiert bzw. als Desktop-Sicherungsdatei liegt, enthält
   `run.resting = true`. Stirbt man danach und importiert ihn, lebt der Lauf wieder. Versuche liegen zwar im Gerätestand, der Lauf aber
   nicht. **Empfehlung:** Lauf-ID im Gerätestand; beim Tod wird die ID dort als beendet markiert; ein geladener/importierter Lauf mit
   beendeter ID gilt als tot. In T1 mit Test.
3. **Erster Boss zu hart für den Einstieg?** Boss Ebene 10 ≈ 1,45 × Aeryx – direkt nach dem Aeryx-Sieg und im Hardcore. **Empfehlung:**
   Werte so übernehmen, aber in T7 ausdrücklich prüfen, dass Boss 10 für eine Figur, die Aeryx gerade geschafft hat, machbar ist
   (Ziel ≈ 1,0–1,2 × Aeryx).
4. **npm 11 schreibt beim `--dry-run` in `desktop/package.json`.** Gefahr beim Release-Build (ZIP mit unbeabsichtigter Änderung).
   **Empfehlung:** `publish.ps1 -DesktopRelease` prüft nach `npm ci`, dass `package.json` unverändert ist, sonst Abbruch (in Etappe A).
5. Rest von `turm.md` (Kurve ohne Sprünge, Rast, Uhr-Schutz, Versuche im Gerätestand, Ebenen-Ende mit Verstärkung, Loot-Tabelle mit
   Erstsieg-Garantie, Siegel-Mengen, Shop-Schutz, V1 + V2, Hindernisse in T2, Reihenfolge) ist schlüssig → Empfehlungen übernehmen.

**Entscheidungen des Nutzers zu Teil C (10.12.2026): „Ja, so übernehmen“** – alle 14 Empfehlungen aus `docs/turm.md` Teil C,
**Frage 5 aber in der Fassung des Beraters:**
- 1 Namen wie vorgeschlagen (Bereiche Halle der Glut … Saal der Risse, Bosse Pyrkarun … Zerrovax, Händler Quillon, der Siegelkrämer,
  Währung Turmsiegel) – vor dem Festschreiben je Name kurze Websuche, Treffer melden.
- 2 Zugang: Aeryx besiegt (Merker `tower.unlocked`, Migration setzt ihn für alle, die schon weiter sind).
- 3 45 s / 100 s, Rast nach jedem Boss (Schließen in der Rast kein Tod). 4 Drei Versuche, 1/h, Verbrauch beim Start.
- **5 Echte Figur:** Stufe, Talente und normale Ausrüstung des Spielers; kein zweiter Ausrüstungssatz, keine feste Lauf-Stufe;
  Turm-Loot ins normale Inventar; Klasse = aktuelle Figur, Rangliste lokal je Klasse. (Ehrenlauf mit fester Stufe ggf. 0.9 mit Steam.)
- 6 Kurve ×250 übernehmen, Feinschliff in T7 – dort ausdrücklich: Boss Ebene 10 machbar für eine Figur, die Aeryx gerade geschafft hat
  (Ziel ≈ 1,0–1,2 × Aeryx). 7 Ebenen-Ende: alle Gegner besiegt + Verstärkung. 8 Loot-Tabelle wie vorgeschlagen.
- 9 Siegel/Preise übernehmen, in T7 messen. 10 Endspiel V1 + V2 in 0.6 (Bau T6), V3 später. 11 Hindernisse als erster Teil von T2.
- 12 Schutz zwei Linien in T1, kein Browser-Hotfix. 13 `allowScripts` mit dem 0.6-Build; zusätzlich (Berater) prüft
  `-DesktopRelease` nach `npm ci`, dass `desktop/package.json` unverändert ist (Etappe A). 14 A-Probe nach T1, Bau zwischen T2 und T3.
- Zusätzlich für T1 (Berater): **Lauf-ID im Gerätestand** gegen Wegladen über einen Rast-Export/eine Sicherungsdatei, mit Test.

Reihenfolge: **S → T1 → A-Probe → T2 → A → T3 → T4 → T5 → T6 → T7 → F.**

**Wichtig für S (Befund des Beraters):** Mit der echten Figur hängt der Turm an der Stufe – die wächst heute ohne Grenze (+5 % Leben,
+3 % Schaden je Stufe; Magier 154 legt den MIMO-Wächter in 1–2 s). Und die Klassen liegen weit auseinander (Waldläufer ≈ 13.000 Schaden/s
im Bot, Krieger/Magier etwa die Hälfte; am Wächter 0/10 für Magier, Krieger, Nekromant, Geistfüchsin). Beides muss Etappe S klären,
bevor die Turm-Kurve in T1 fest in die Daten geht.

---

## Etappe S – Spiel-Balance (Hauptspiel)

**Teil 1 = Messen und Vorschläge (kein Werte-Eingriff), Teil 2 = Umsetzen nach Freigabe.** Grundlage: `docs/balance-befund-0.5.md`,
Spielerstände in `Ausgaben/`, Bot/Leistungstests aus 0.5 E.

### Prompt Etappe S Teil 1 (in VS Code nach /clear einfügen)

```text
Lies docs/uebergabe.md und in docs/patch-0.6-plan.md die Abschnitte „Etappe 0 fertig“ (inkl. Entscheidungen zu Teil C) und
„Etappe S“ – sonst nichts auf Vorrat. Dazu gezielt docs/balance-befund-0.5.md und in docs/turm.md nur 6a, 6b (Kurve) und 6l (Endspiel).
Weitere Dateien nur gezielt (erst suchen, dann nur die betroffenen Zeilen).

Zuerst: Der Nutzer hat alle 14 Fragen aus docs/turm.md Teil C wie empfohlen entschieden, Frage 5 aber anders: ECHTE FIGUR (Stufe,
Talente, normale Ausrüstung des Spielers), kein zweiter Ausrüstungssatz, keine feste Lauf-Stufe, Turm-Loot ins normale Inventar.
Dazu Lauf-ID im Gerätestand gegen Wegladen über die Rast (kommt in T1). Trage die Entscheidungen in docs/turm.md Teil C ein und
passe 6a/6b an (Spielerseite = echte Figur); den Rest von turm.md nicht umbauen.

Etappe S Teil 1 „Spiel-Balance messen“ – keine Werte ändern, nur messen und vorschlagen. Ergebnis: docs/balance-befund-0.6.md.

1. Klassen-Gleichgewicht (wichtigster Punkt, weil die Turm-Rangliste je Klasse zählt): alle 6 Klassen mit dem Bot aus 0.5 E
   (gleiche Profile, mehrere Versuche, Median) an festen Prüfpunkten: Sturmgipfel Welle 13 und 30, Aeryx, MIMO-Wächter, MIMO Welle
   30/50. Schaden/s Einzel und Gruppe, erlittener Schaden, Überleben. Ziel-Band wie bisher ±15 % um den Median. Wo eine Klasse
   herausfällt: Ursache (Grundwerte, Fähigkeiten, Schlüsselsteine, Nahkampf) und 1–2 Hebel mit Handrechnung. Waldläufer und
   Bestienzähmer vorn, Magier/Krieger/Nekromant/Geistfüchsin am Wächter 0/10 (Befund a3/a4/c1) – nachprüfen.
2. Stufen-Wachstum: heute +5 % Leben / +3 % Schaden je Stufe ohne Grenze (Magier 154: Wächter in 1–2 s). Mit der echten Figur im Turm
   entscheidet das, ob die Turm-Kurve (Ebene 1 = Sturmgipfel Welle 13, Ebene 100 ×250) für Stufe 40 und für Stufe 150 gleichzeitig
   funktioniert. Rechne für typische Stände (Stufe 30, 60, 100, 150 mit passender Ausrüstung, dazu die echten Stände in Ausgaben/
   und die teststand-alles-*.mbsave), bis zu welcher Ebene sie kommen. Varianten mit Vor- und Nachteilen:
   a) nichts ändern, Turm-Kurve steiler; b) Stufen-Bonus ab Stufe X abflachen (Bestandsspieler werden schwächer – Auswirkung
      beziffern); c) Turm skaliert zusätzlich mit der Stufe (Mindeststärke je Ebene ab Stufe Y). Empfehlung begründen.
3. Endspiel-Beute: Sturmgipfel ist das bessere Farmgebiet als MIMO (Befund d: Beute-Faktor und Gegenstandsstufe). Vorschlag, wie
   MIMO sich wieder lohnt, ohne die Drop-Raten (Beschluss) zu ändern – und wie das zum Turm-Loot (turm.md 6f) passt.
4. Prestige (Befund d, alle Stände Prestige 0): was heute fehlt und wie V2 aus turm.md 6l (Turm-Punkte, Turm-Knoten) das löst; ob
   zusätzlich am Prestige-Grundsystem etwas nötig ist. Nur Vorschlag, Bau in T6.
5. Beobachtungspunkte aus 0.5 kurz neu bewerten: c2 Tödliches Gespann, c3 Blutmond, c4 Entfesselten-Explosionen in MIMO 30+,
   Glutkern nach der Senkung auf 75, MIMO-Wächter 4800.
6. Bericht im Chat: Tabelle je Klasse (Prüfpunkte, Abstand zum Median), die Stufen-Frage mit Empfehlung, dann nummerierte
   Entscheidungsfragen mit Empfehlung. Nichts davon einbauen, bevor ich entschieden habe.

Team:
- Hauptsitzung (Projektleitung): turm.md-Nachtrag, Zusammenfassung, Entscheidungsfragen.
- balance-analyst: Messungen 1–5 (Bot, Handrechnungen, Spielerstände) – Klassen-Messungen in mehreren Läufen parallel, wenn der
  Rechner es zulässt (Leistungsmessungen nur bei ruhigem Rechner).
- tester: nur falls Mess-Werkzeuge im Projekt geändert werden (dann -Only balance,classes); Mess-Skripte möglichst außerhalb von tests/.
- code-pruefer: nur bei Code-Änderungen an Werkzeugen.
- Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe S Teil 1: Balance-Messung und turm.md-Entscheidungen",
docs/uebergabe.md kurz aktualisieren (Stand, nächster Schritt: Entscheidungen zu S, dann S Teil 2).

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## ✔ Etappe S Teil 1 fertig (Commit 2fa7cc1) – vom Berater geprüft 10.12.2026

Ergebnis in `docs/balance-befund-0.6.md` (11 Fragen). Turm-relevanter Bereich (Sturmgipfel 13 bis MIMO-Wächter): nur der **Waldläufer**
fällt klar heraus (+35 … +148 %), Krieger knapp darunter (−20/−18 % bei Sturm 30/Aeryx), Geistfüchsin am Wächter −24 %. MIMO 30/50
liegt jenseits von Turm-Ebene 100 (H(100) ≈ MIMO-Welle 17) und ist für die Turm-Rangliste zweitrangig.

**Befund des Beraters:**
1. **Waldläufer 10 → 8 reicht laut eigenem Bericht nicht fürs Band** (Aeryx +34 %, Wächter-Siegquote noch 50–65 %), trifft aber jeden
   echten Waldläufer mit −20 %. Die Ursache sind die „jeder N. Angriff“-Talente (5 Schüsse/s). **Empfehlung:** in S2 Hebel 1
   (Grundschaden 10 → 9 oder 8) und Hebel 2 (Sturmköcher `every` 5 → 7) einzeln und kombiniert messen und die **kleinste** Kombination
   nehmen, die Sturm 30, Aeryx und Wächter ins Band bringt – so wird die Ursache getroffen statt nur alles pauschal gesenkt.
2. **Die eigentliche Lücke steht nicht in den 11 Fragen:** Laut Bericht (Abschnitt Stufen-Frage) räumen Magier 117/154 den ganzen Turm
   beim ersten Lauf ab (Wand bei Ebene ≈ 220, Boss 100 fällt in 1–3 s) – für die stärksten Spieler wäre Hardcore bedeutungslos. Eine
   steilere Kurve ist keine Lösung (die Mehrheit sähe nur Bereich 2–3). Der Bericht schlägt selbst **Schwierigkeitsstufen** vor
   (Variante d): Nach dem ersten Sieg über Ebene 100 öffnet sich „Stufe II“ (fester Aufschlag, Boss-Leben ≈ ×14), später „Stufe III“,
   eigene Bestebene/Rangliste, Siegel ×1,5, Gegenstandsstufe +30. Nur ein Multiplikator in `tower.js` + Anzeige + Rangliste, keine neue
   Kunst. **Empfehlung: Stufe II + III in 0.6** (Bau in T6, Werte in T7); V3 „Ewiger Turm“ bleibt später.
3. **Krieger 34 → 38:** ok, aber **nach** der Waldläufer-Änderung nachmessen (Median verschiebt sich) und nur übernehmen, wenn er dann noch
   unter −15 % liegt.
4. **M1 + M2:** ok. Gegenstandswerte sind gedeckelt, M1 erhöht vor allem Leben/Rüstung – die Spitzen-Spieler werden dadurch noch zäher;
   das fangen die Schwierigkeitsstufen (Punkt 2) auf. M2-Prämien **einmalig je Spielstand** (nicht durch Prestige neu farmbar). M2 bringt
   Migration 19 → 20; T1 folgt dann mit 20 → 21 (die Formatprüfung „0.5.1 lehnt Neueres ab“ gilt weiter).
5. Rest (Nekromant/Geistfüchsin warten, Wächter 4800, Stufen-Bonus unverändert, Kurve ohne Obergrenze, Turm-Bosse ohne Trophäen,
   Prestige P4 + P1 + P3 + V2/P6 in T6, Rangliste lokal, Ehrenlauf 0.9, Beobachtungspunkte) → Empfehlungen übernehmen.

**Entscheidungen des Nutzers zu S (10.12.2026): „Ja, übernehmen“** – Fragen 1–11 wie im Bericht, mit den Änderungen 1–4 des Beraters (Waldläufer kleinste Kombination, Schwierigkeitsstufen II + III in 0.6, Krieger erst nach Waldläufer, M2 einmalig je Spielstand).

### Prompt Etappe S Teil 2 (in VS Code nach /clear einfügen – freigegeben)

```text
Lies docs/uebergabe.md und in docs/patch-0.6-plan.md den Abschnitt „Etappe S Teil 1 fertig“ (Befund des Beraters + Entscheidungen) –
sonst nichts auf Vorrat. Dazu gezielt docs/balance-befund-0.6.md (Kurzfassung, Abschnitte 5.1/5.2 und MIMO-Beute). Weitere Dateien nur
gezielt (erst suchen, dann nur die betroffenen Zeilen).

Der Nutzer hat die 11 Fragen aus balance-befund-0.6.md wie empfohlen entschieden, mit diesen Änderungen: Waldläufer über die kleinste
wirksame Kombination (Punkt 1), Schwierigkeitsstufen II + III für den Turm in 0.6 (Punkt 2), Krieger erst nach der Waldläufer-Messung
(Punkt 3), M2-Prämien einmalig je Spielstand (Punkt 4). Trage das oben in balance-befund-0.6.md als „Entscheidungen“ ein.

Etappe S Teil 2 „Balance umsetzen“:

1. Waldläufer: Hebel 1 (classes.js Grundschaden 10 → 9 und 10 → 8) und Hebel 2 (Sturmköcher every 5 → 7) einzeln und kombiniert mit
   Profil C an Sturm 13/30, Aeryx, Wächter messen (12 Versuche, Median, Seeds wie in S1). Die kleinste Änderung nehmen, die Sturm 30,
   Aeryx und Wächter ins Band ±15 % bringt (Wächter: Siegquote nicht über der des Bestienzähmers). Tabelle im Bericht; Talenttext
   anpassen, falls sich „alle 5“ ändert (G.t()).
2. Krieger: danach mit dem neuen Median nachmessen; nur wenn Sturm 30/Aeryx noch unter −15 % liegen, Grundschaden 34 → 38 (oder den
   kleineren Wert, der reicht). Nekromant: Diener-Schaden getrennt messen und im Befund festhalten (keine Änderung). Geistfüchsin: nichts.
3. MIMO-Beute M1: Gegenstandsstufe in MIMO an die Welle koppeln (neues Feld in den Welt-Daten, z. B. itemLevelPerWave, 18 + 4·Welle),
   Deckel der Werte unverändert. Sturmgipfel und andere Welten unverändert.
4. MIMO-Beute M2: einmalige MIMO-Prämie beim ersten Sieg über die Wächter-Bosswellen 20, 30, 40 … (wie im Befund), einmalig je Spielstand
   (übersteht Prestige und „Zurücksetzen“ nicht doppelt), Anzeige beim Sieg. Speicherfeld + Migration 19 → 20 (CURRENT_VERSION erhöhen,
   alte Schritte nie ändern, Fixtures 0.0/0.1/0.2/0.3/0.4 laden weiter; Release-Test ergänzen). Der Turm folgt in T1 mit 20 → 21.
5. docs/turm.md nachtragen: Kurve ohne Obergrenze; Schwierigkeitsstufen II + III (Variante d aus balance-befund-0.6.md: fester Aufschlag
   auf H/D, Freischaltung nach erstem Sieg über Ebene 100 bzw. Stufe II, eigene Bestebene und Rangliste je Klasse und Stufe, Siegel ×1,5,
   Gegenstandsstufe +30; Bau in T6, Werte in T7; im Speicher-Slice tower gleich vorsehen); Turm-Bosse geben keine Trophäen; Erstsieg-Teile
   einmalig; Prestige-Plan P4 + P1 + P3 + V2/P6 für T6.
6. Patchnotes (Kategorie Balance bzw. Neu) in CHANGELOG.md und js/data/patchnotes.js wortgleich unter „## 0.6 (in Arbeit)“:
   Waldläufer/Krieger-Änderung mit kurzer, ehrlicher Begründung, MIMO-Beute (höhere Gegenstandsstufe, Wellen-Prämien).
7. Bericht: Messtabelle vorher/nachher je Klasse, gewählte Werte, Migration, Testergebnis, kurzer Spieltest-Vorschlag für mich
   (Waldläufer und Krieger je 10 min Sturmgipfel; MIMO-Prämie mit einem Teststand aus Ausgaben/).

Team:
- Hauptsitzung (Projektleitung): Werte und M1/M2 einbauen, Migration, Zusammenfassung.
- balance-analyst: Messungen 1–2 (parallel, wenn der Rechner ruhig ist), Nachmessung nach dem Einbau, Gegenprobe Turm-Wände in turm.md.
- daten-designer: Datenfelder M1/M2 in worlds.js nach technik.md Abschnitt 3.
- speicher-waechter: Migration 19 → 20 und M2-Feld (Prestige/Zurücksetzen/Import), Fixtures.
- code-pruefer: nach dem Einbau.
- redakteur: Patchnotes und geänderte Talenttexte.
- tester: -Only balance,classes,talents,worlds,items,release,save,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe S Teil 2: Klassen-Balance und MIMO-Beute", docs/uebergabe.md kurz
aktualisieren (Stand, nächster Schritt: Spieltest des Nutzers, dann Etappe T1).

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## Etappe S Teil 2 – halb fertig (Commit 8432e6f, 13.12.2026) – vom Berater geprüft

Eingebaut: **M1** (Gegenstandsstufe MIMO 18 + 4·Welle), **M2** (einmalige MIMO-Prämie bei Welle 20, 30, 40 … + Welle × 1.500 Glüglü,
Feld `worlds.prizeWaves`, **Migration 19 → 20**), turm.md (Kurve ohne Obergrenze, Stufen II/III, keine Trophäen, Prestige-Plan,
Turm = Migration 20 → 21). 286/286 Tests. **Nicht** geändert: Waldläufer, Krieger – keine Variante erfüllt die Regel.

**Befund des Beraters:**
1. **Variante 1 (Mess-Bot verbessern) ist richtig.** Der Bot wählt nie einen Schlussstein (Stufe 6) – damit waren alle Klassenvergleiche
   aus S1 schief, und „Sturmköcher alle 7“ konnte gar nicht wirken. Ohne Korrektur würde auch die Turm-Messung in T7 daneben liegen.
2. **Spur für den Waldläufer-Vorsprung am Boss** (−40 % Grundschaden senken den Wächter-Schaden nur um 32 %): Mehrfachtreffer am großen
   Boss-Körper prüfen – Durchschlag (`rm_pierce`), Mehrfachpfeile (Jagdmond 3 Pfeile, Sturmköcher 5 Pfeile), durchbohrende Projektile
   mit `pierce: -1` (Meisterschuss, `piercingArrow`): Trifft ein Pfeil den Boss mehrmals oder treffen alle Pfeile eines Fächers den
   großen Körper, wirkt das nur an Bossen. Schaden je Quelle am Wächter zerlegen.
3. **M2-Nachzahlung** für Spieler jenseits von Welle 20: einverstanden (begrenzt, sonst gingen sie leer aus). Randfall „gesperrten
   Platz zurücksetzen“: hinnehmbar. **Stufe III** Siegel ×3 / Gegenstandsstufe +90: einverstanden (Ebene 100 + 90 ≈ MIMO-Wand Welle 50).
4. **⚠ Spieltest-Falle:** `patch/0.6` speichert jetzt Format 20, der Format-19-Schutz kommt aber erst in T1. Die ungepackte Version
   (`npm start`) nutzt **denselben** Ordner `%APPDATA%\MIMO` und denselben Spielstand wie die installierte 0.5.1. Wer jetzt testet,
   migriert seinen echten Spielstand auf 20 – die 0.5.1 sperrt danach den Platz. **Testen nur mit eigenem Profil** (`--profil=…`,
   `desktop/main.js:42`). → In S Teil 2b eine Test-Verknüpfung „MIMO 0.6 Test“ mit eigenem Profil anlegen; der M2-Spieltest wartet bis dahin.

**Entscheidung des Nutzers (13.12.2026): „Ja, Variante 1“** – mit den Punkten 2–4 des Beraters (Spur Mehrfachtreffer, M2-Nachzahlung und Stufe III bestätigt, Test-Verknüpfung mit eigenem Profil).

### Prompt Etappe S Teil 2b (in VS Code nach /clear einfügen – freigegeben)

```text
Lies docs/uebergabe.md und in docs/patch-0.6-plan.md den Abschnitt „Etappe S Teil 2 – halb fertig“ – sonst nichts auf Vorrat.
Dazu gezielt docs/balance-befund-0.6.md (Entscheidungen, Ergebnis S Teil 2). Weitere Dateien nur gezielt.

Der Nutzer hat Variante 1 gewählt: erst den Mess-Bot verbessern, dann gezielt ändern. Bestätigt: M2-Nachzahlung, Randfall „gesperrten
Platz zurücksetzen“ hinnehmen, Stufe III mit Siegel ×3 / Gegenstandsstufe +90. Trage das in balance-befund-0.6.md ein.

0. Test-Verknüpfung: Lege mir auf dem Desktop eine Verknüpfung „MIMO 0.6 Test“ an, die die ungepackte Version von patch/0.6 mit
   eigenem Profil startet (--profil=<Ordner ohne Leerzeichen, z. B. %LOCALAPPDATA%\MIMO-Test>), ohne Konsolenfenster, wie die
   Verknüpfung aus 0.5 Etappe D. Prüfe, dass der echte Ordner %APPDATA%\MIMO dabei unberührt bleibt (Änderungszeit vorher/nachher),
   und dass meine bisherige Verknüpfung nicht auf patch/0.6 mit echtem Profil zeigt – falls doch, im Bericht deutlich warnen.
   Lege docs/technik.md Abschnitt 10/11 einen Satz dazu an. Bis T1 den Format-19-Schutz bringt, gilt: patch/0.6 nie mit echtem Profil.

1. Mess-Bot: wählt künftig auch einen Schlussstein (Stufe 6). Für jede Klasse alle Schlusssteine an Aeryx und Wächter messen und für
   den Klassenvergleich den stärksten nehmen (echte Spieler wählen das Stärkste); Tabelle je Klasse und Schlussstein im Befund.
   Der Bot bleibt Werkzeug (nicht im ZIP), Änderung dokumentieren.

2. Alle sechs Klassen neu messen wie in S1 (Profil C; Sturm 13/30, Aeryx, Wächter; MIMO 30/50 mit Profil E), neuer Median.

3. Waldläufer: Schaden am Wächter und an Aeryx nach Quelle zerlegen (Grundangriff, jedes Talent, Fähigkeit, Ultimative). Spur des
   Beraters: Mehrfachtreffer am großen Boss-Körper (Durchschlag rm_pierce, Fächer aus Jagdmond/Sturmköcher, pierce: -1 bei
   Meisterschuss/piercingArrow) – trifft ein Pfeil den Boss mehrmals oder trifft der ganze Fächer? Dann die kleinste GEZIELTE Änderung
   an der Ursache (z. B. ein Projektil trifft dasselbe Ziel nur einmal, Fächerschaden am selben Ziel begrenzen) – wirkt das für alle
   Klassen mit ähnlichen Projektilen, die anderen mitmessen. Grundschaden nur als letzter Hebel.
   Regel: einbauen, wenn Sturm 30, Aeryx und Wächter danach im Band ±15 % liegen (Toleranz: Messrauschen aus S2 – Sturm 13 ±10 %,
   Siegquote ±2); sonst nichts einbauen, Varianten mit Zahlen vorlegen.

4. Krieger, danach Magier, Nekromant, Geistfüchsin: mit dem neuen Median neu bewerten. Krieger: kleinste gezielte Änderung nach derselben
   Regel. Für die anderen nur berichten (Geistfüchsin weiter erst nach Spieltest).

5. Patchnotes (Balance) in CHANGELOG.md und js/data/patchnotes.js wortgleich, ehrlich begründet, falls Werte geändert wurden.

6. Bericht: Tabellen vorher/nachher, Zerlegung Waldläufer, gewählte Änderung, Tests, Spieltest-Anleitung über „MIMO 0.6 Test“
   (Waldläufer und Krieger je 10 min Sturmgipfel; M2-Prämie mit teststand-0.6-mimo-welle19-praemie.mbsave inkl. Prestige-Probe).

Team:
- Hauptsitzung (Projektleitung): Bot-Erweiterung, Test-Verknüpfung, gezielte Änderung, Zusammenfassung.
- balance-analyst: Messungen 1–4 und die Zerlegung 3 (parallel, wenn der Rechner ruhig ist).
- code-pruefer: nach jeder Code-Änderung (Bot und Spielcode getrennt bewerten).
- speicher-waechter: Punkt 0 (echter Ordner unberührt).
- redakteur: Patchnotes, geänderte Talenttexte.
- tester: -Only balance,classes,talents,abilities,release,save,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe S Teil 2b: Mess-Bot mit Schlussstein, Klassen-Balance",
docs/uebergabe.md kurz aktualisieren (Stand, nächster Schritt: Spieltest des Nutzers mit „MIMO 0.6 Test“, dann T1).

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

---

## Etappe S Teil 2b – fertig (Commit 0d71a47, 13.12.2026) – vom Berater geprüft, vom Nutzer abgenommen

Eingebaut: Waldläufer Pfeilschuss Rang 3 „Mehr Reichweite (+120)“ statt „Zwei Pfeile“, Krit-Faktor ×2,2 → ×1,6, Grundschaden 10 → 9.
Nachher (stärkste Wahl): Sturm 13 +12 %, Sturm 30 +15,4 %, Aeryx +3 %, Wächter +10 %. Krieger und übrige Klassen unverändert.
Test-Verknüpfung „MIMO 0.6 Test“ geprüft (Ziel, eigenes Profil, echter Ordner zuletzt am 09.12. geändert). Der Commit nahm
`roadmap.md`, `patch-0.6-plan.md` und `welten-optik-0.7.md` mit – das waren Änderungen aus dem Beratungs-Chat, in Ordnung.

**Befund des Beraters:**
1. **Waldläufer: einverstanden**, Sturm 30 +15,4 % ist Messrauschen. Offen ist nur das Spielgefühl: Rang 3 war ein sichtbarer Meilenstein,
   +120 Reichweite (Grundwert 850) merkt man kaum. Nicht gemessen wurde „Zwei Pfeile mit weniger Schaden je Pfeil“. Das ist der
   **Plan B**, falls sich ein Pfeil im Spieltest lahm anfühlt (nur dann messen).
2. **Patchnote hat zwei Fehler:** (a) „60–120 % mehr Schaden“ stammt aus der Messung ohne Dauerschaden; die gültige Tabelle sagt
   +51/+55/+110 %, also „etwa 50–110 %“. (b) „bleibt gegen Gruppen die stärkste Klasse“ stimmt nicht: Sturm 13 Bestienzähmer
   2.413 (+17 %), Waldläufer 2.318 (+12 %). Richtig: „gehört gegen Gruppen weiter zu den stärksten Klassen“. Korrektur in T1 Teil 1.
3. **Krieger-Variante nicht einbauen.** Er macht am Wächter zwar +19 % Schaden, besiegt ihn im Bot aber 0/12-mal (Waldläufer 4/12,
   Bestienzähmer 12/12). Mehr Schaden gleicht also fehlendes Überleben aus. Die Variante drückt außerdem Duellant (Sturm 30 −27 %).
4. **T7-Eingang:** Krieger am Wächter/in MIMO, Magier in MIMO −34/−32 %, Nekromant Wächter/MIMO −29…−39 %, Geistfüchsin Wächter −32 %,
   Bestienzähmer Aeryx +23 % bei 12/12 Siegen, Jagdmond am Boss ×1,8. Schaden **und** Siegquote zusammen bewerten.
5. **Mess-Bot liegt nur im Temp-Ordner** und wird in T7 gebraucht → in T1 Teil 1 nach `Ausgaben/messung/bot-0.6/` sichern.
6. **M2-Spieltest gekürzt:** „Prestige und erneut Welle 20“ ist von Hand nicht sinnvoll, weil Prestige die Welten zurücksetzt und MIMO erst
   nach Sturmgipfel Welle 30 wieder öffnet. Der Fall ist in `release.test` geprüft. Von Hand: Welle 20 abschließen, Prämie ansehen, fertig.
7. **T1 wird geteilt:** Teil 1 = Sicherheit (Schutz zwei Linien, Slice `tower`, Migration 20 → 21, Lauf-Regeln als Logik mit Tests),
   Teil 2 = Spielbares (Kurve, Ebenen mit geliehenen Gegnern, Übersicht, Rast). Die vorhandene Vorsicherung `slots.ensurePreBackup`
   gilt nur für Platz 1 und ist durch den Merker `preBackup` verbraucht, also kann sie für 0.6 nicht einfach wiederverwendet werden.

**Zweitberater (13.12.2026, unabhängig):** einverstanden mit Einschränkung. Waldläufer vertretbar, +15,4 % annehmbar; Krieger-Variante
erst nach dem Spieltest bewerten; MIMO-Schwächen erst in T7; in T1 den Schutz zwei Linien zuerst bauen. Die Patchnote-Fehler hat er nicht gemeldet.

**Entscheidung des Nutzers (13.12.2026):** Krieger bleibt unverändert, T1 in zwei Teilen. Spieltest: „alles gut so“ → Etappe S abgenommen, Plan B entfällt.

### Prompt Etappe T1 Teil 1 (in VS Code nach /clear einfügen – freigegeben)

```text
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md den Abschnitt „Etappe S Teil 2b – fertig“, sonst
nichts auf Vorrat. Dazu gezielt docs/turm.md 6a und 6i. Weitere Dateien nur gezielt.

Mein Spieltest zu S Teil 2b (Waldläufer, Krieger, M2-Prämie): „alles gut so“. Etappe S ist damit abgenommen.
Krieger bleibt unverändert, die gemessene Variante wird nicht eingebaut. Trage das in docs/balance-befund-0.6.md ein, dazu die Punkte
aus „T7-Eingang“.

Etappe T1 Teil 1: Schutz der Spielstände und Speicher-Grundgerüst des Turms. Noch keine Ebenen, kein Menü, nichts im Spiel sichtbar.

0. Nacharbeiten S Teil 2b:
   a) Mess-Bot sichern: mb5.js, runk.ps1, agg5.ps1, aggq.ps1 und die Eingabedaten, die er braucht, aus dem Scratchpad
      …\s\339137635956\scratchpad\s2b nach Ausgaben/messung/bot-0.6/ kopieren, mit kurzer LIESMICH.txt (Aufruf, Profile C/D/E).
      Pfad in balance-befund-0.6.md und uebergabe.md berichtigen.
   b) Patchnote Waldläufer berichtigen (CHANGELOG.md und patchnotes.js wortgleich): „etwa 50–110 %“ statt „60–120 %“ und „gehört
      gegen Gruppen weiter zu den stärksten Klassen“ statt „bleibt … die stärkste Klasse“.

1. Schutz zwei Linien (zuerst bauen, turm.md 6i):
   a) Bevor 0.6 einen Platz zum ersten Mal schreibt: den Rohtext jedes Platzes mit Format 19 oder älter dauerhaft wegsichern, je Platz
      eigener Schlüssel, danach nie überschreiben oder rotieren. Vorbild ist slots.ensurePreBackup, das gilt aber nur für Platz 1 und
      ist durch den Merker preBackup verbraucht. Also erweitern, ohne die alte 0.4-Vorsicherung anzufassen. Speicher voll = nichts
      schreiben und nachfragen, wie heute.
   b) Desktop: zusätzlich Sicherungen/platz-N.vor-0.6.mbsave, nur anlegen, wenn sie fehlt.
   c) Eine lesbare Sicherung mit höherem Format nie still durch eine mit niedrigerem ersetzen (saveManager._backupCurrentState,
      slots._backup).
   d) Meldung bei neuerem Format mit Hinweis auf die neue Version. Die Vorsicherung muss der Spieler wiederfinden und exportieren
      können; nutze dafür die vorhandene Spielstand-Ansicht.
   e) GLOBAL_FORMAT, Hülle MBSAVE2, Speicherschlüssel und gameId bleiben unverändert.

2. Slice „tower“ + Migration 20 → 21 nach turm.md 6i: Platzteil und Gerätestand getrennt, deserialize prüft jedes Feld einzeln,
   Merker unlocked für alle, die Aeryx besiegt haben oder schon weiter sind. Prestige behält alles, „Zurücksetzen“ löscht nur den
   Platzteil. applyGlobal(null) arbeitet mit Defaults, weil 0.5.1 den Gerätestand ohne tower schreibt. Alte Schritte nie ändern.

3. Lauf-Regeln als reine Logik in js/systems/tower.js, Werte in js/data/tower.js (rules): 3 Versuche, Verbrauch beim Start, 1 je Stunde,
   Uhr-Schutz über lastSeen, aktiver Lauf beim Laden = Tod, Rast beim Laden = kein Tod, Lauf-ID im Gerätestand gegen Wegladen und
   Import. Prüfe dabei ausdrücklich: Kopieren eines Platzes, Import eines Rast-Exports nach dem Tod, Absturz direkt nach dem Start.
   Findest du einen Widerspruch zwischen Lauf-ID und „anderes Gerät / neu installiert“, baue nichts Geratenes, sondern leg mir die Wahl vor.

4. Tests: Fixture tests/fixtures/save-v0.5.1.js (Format 19). Erzeuge sie ohne meine echten Daten: web-v0.5.1 mit publish.ps1 -FetchMain
   in einen Ordner außerhalb des Projekts holen, dort save-v0.4.js laden und neu speichern. Neu tests/tower.test.html (Liste in turm.md
   6i, nur was es in Teil 1 schon gibt). save, release und slots um Format 21 und den Schutz ergänzen. Gegenprobe: Die geholte 0.5.1
   kann die Vorsicherung laden und lehnt Format 21 sauber ab.

5. Desktop-Probe nur mit eigenem Profil: Kopie eines Format-19-Profils in einem Wegwerf-Ordner starten, Sicherungsdatei platz-N.vor-0.6
   prüfen, Änderungszeit von %APPDATA%\MIMO vorher/nachher vergleichen. Auch nach T1 gilt: patch/0.6 bis zum Release nur über
   „MIMO 0.6 Test“, weil die installierte 0.5.1 Plätze mit neuerem Format sperrt.

6. Keine Patchnote für den Turm (noch nichts sichtbar); für den Schutz eine kurze unter Verbesserungen.

Nicht in Teil 1: Kurve, Ebenen, Gegner, Übersicht, Shop, Siegel-Quellen. Das kommt in T1 Teil 2 bzw. T5/T6.

Team:
- Hauptsitzung (Projektleitung): Punkte 1–3, Fixture, Desktop-Probe, Zusammenfassung, Commit.
- speicher-waechter: vor dem Bau den Plan zu 1 und 2 prüfen, danach den fertigen Code und die Tests (Pflicht, Muss-Funde beheben).
- daten-designer: js/data/tower.js (nur rules).
- code-pruefer: nach jeder Code-Änderung, parallel zum speicher-waechter.
- redakteur: Patchnotes 0b und 6, Meldungstexte über G.t.
- tester: -Only tower,save,release,slots,title,umzug,worlds,quests,mastery,patchnotes,i18n.
- Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T1 Teil 1: Schutz der Spielstände, Speicher-Grundgerüst Turm",
docs/uebergabe.md kurz aktualisieren (Stand, nächster Schritt: T1 Teil 2). Bericht mit Tabelle: Fall → erwartet → Ergebnis.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe T1 Teil 1 – fertig (Commit 277cd0b, 13.12.2026) – vom Berater geprüft

**Geprüft:** Code von Turm-Logik, Vorsicherung, Migration und Desktop-Datei gelesen; `tower,save,slots,release` selbst wiederholt: 107/107.
Lauf-Regeln zusätzlich mit einem eigenen Skript durchgespielt. Desktop-Probe, Gegenprobe mit 0.5.1 und die übrigen Testseiten nicht wiederholt.

**Befund** (1, 3 und 4 standen nicht im Bericht):
1. **Zweiter Platz tötet die Rast still:** Platz 1 in der Rast, in Platz 2 einen Lauf starten → `canStart` erlaubt es, die Geräte-ID wird
   überschrieben, der Lauf in Platz 1 ist beim nächsten Laden tot (nachgestellt). Die Regel „nur ein Lauf gleichzeitig“ stimmt, es fehlt die Rückfrage.
2. **Uhr ein Jahr vor und zurück:** ein Jahr lang lädt kein Versuch auf (nachgestellt; auch nach 30 Tagen nichts). Milderung ohne Lücke:
   Liegt die Uhr hinter `lastSeen`, zählt die **gespielte Zeit** (monotone Uhr) weiter, also 1 Versuch je echter Spielstunde. `lastSeen` nie senken.
3. **Desktop, Speicher voll:** `ensurePre06Backup` bricht mit `failed` ab, bevor die Desktop-Datei geschrieben wird – genau dann, wenn sie gebraucht wird.
4. **`_saveGlobal` schluckt Fehler:** `save()` meldet Erfolg, obwohl die Lauf-ID nicht im Gerätestand steht → die Rast gilt beim Laden als Tod.
   Den Rückgabewert von `save` zu prüfen reicht also nicht.
5. Aus dem Bericht bestätigt: „Abbrechen“ im Dialog „Speicher voll“ speichert trotzdem; Start/Rast prüfen das Speichern nicht;
   `isGameUrl` unterscheidet `c:` und `C:`.

**Zweitberater (getrennt): einverstanden mit Einschränkung.** „Abbrechen“ und Rückgabewerte vor Teil 2 beheben. Lauf-ID: streng bleiben, dazu
`GLOBAL_FORMAT = 2`, damit 0.5.1 den Gerätestand nicht mehr überschreibt. Uhr: `lastSeen` zurücksetzen, wenn es mehr als 7 Tage vorgeht.

**Berater dazu:** `GLOBAL_FORMAT = 2` nicht: 0.5.1 könnte dann Einstellungen und Rangliste nicht mehr im Gerätestand speichern (Beschluss
turm.md 6i: bleibt 1). 7-Tage-Rücksetzung nicht: Uhr wiederholt 8 Tage vor und zurück ergäbe immer wieder volle Versuche.

**Lauf-ID – Empfehlung des Beraters: Variante 1 (streng, wie eingebaut).** Betroffen ist nur ein Lauf in der Rast, und nur wenn jemand von 0.6
zurück in 0.5.1 geht oder den PC wechselt. Dafür lohnt kein zweiter Speicherweg (Variante 3). Variante 2 öffnet das Wiederbeleben.
Dafür klarer Hinweistext in der Rast. **Entscheidung des Nutzers (13.12.2026): Variante 1.**

### Prompt Etappe T1 Teil 2 (in VS Code nach /clear einfügen – freigegeben)
```text
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md den Abschnitt „Etappe T1 Teil 1 – fertig“, sonst nichts
auf Vorrat. Dazu gezielt docs/turm.md 6a, 6b und 6h. Weitere Dateien nur gezielt.

Entscheidung Lauf-ID: Variante 1, streng wie eingebaut. Kein neuer Speicherschlüssel, GLOBAL_FORMAT bleibt 1. Trage das in turm.md 6a/6i und
in den Kommentar von js/systems/tower.js ein („Entscheidung offen“ entfernen).

Etappe T1 Teil 2: Der Turm wird spielbar, mit Kurve, Ebenen mit geliehenen Gegnern, Übersicht und Rast.

0. Nacharbeiten Teil 1 (zuerst, mit Tests):
   a) „Speicher voll“ mit „Abbrechen“ oder Esc: nichts schreiben, zurück zum Titel. Text der Rückfrage anpassen. Gilt für beide Vorsicherungen.
   b) Desktop: Passt die Vorsicherung nicht in den localStorage, trotzdem platz-N.vor-0.6.mbsave aus dem Rohtext schreiben. Liegt die Datei
      danach nachweislich mit genau diesem Stand, darf normal weitergespielt werden; sonst bleibt es bei der Rückfrage.
   c) Start, Rast und Rast verlassen gelten nur, wenn Platz UND Gerätestand gespeichert sind. _saveGlobal schluckt Fehler heute still, also
      Erfolg zurückmelden. Start misslungen = vollständig zurückgerollt, kein Versuch weg, Meldung. Rast misslungen = Meldung „noch nicht
      gesichert“ mit „Erneut versuchen“. Auch halbe Fälle testen (Platz geschrieben, Gerätestand nicht).
   d) Offener Lauf in einem anderen Platz: Vor dem Start nachsehen, ob ein anderer Platz den offenen Lauf (runId) in der Rast enthält. Wenn ja,
      Rückfrage mit Platznummer und Ebene („Dieser Lauf endet dann“). Heute stirbt er ohne Warnung. Liegt er in keinem Platz mehr: keine Frage.
   e) Uhr: Liegt die Uhr hinter lastSeen, zählt die gespielte Zeit (monotone Uhr, in Tests austauschbar) weiter, also 1 Versuch je
      Spielstunde. lastSeen nie senken, keine Aufladung durch Hin- und Herstellen.
   f) desktop/main.js isGameUrl: unter Windows Groß-/Kleinschreibung des Laufwerks ignorieren.

1. Kurve in js/data/tower.js (curve) nach 6b: H(n), D(n), Boss-Leben, Budget, Elite-Anteil, ohne Klammer auf n ≤ 100. Ein Aufschlag je Stufe
   als Parameter, Stufe II/III noch nicht wählbar (T6). G.balance nicht doppelt einrechnen. Prüfe die Tabelle aus 6b im Test.

2. Ebenen: vorhandene Systeme nutzen (enemySystem, Spawnlogik und Zusammensetzung aus waves.js, affixes), kein zweites Gegner- oder
   Wellensystem. Lies die Andockpunkte und leg den Plan vor dem Bau dem code-pruefer vor.
   - Gegner, Mini-Bosse (Ebene 5, 15 …) und Bosse (Ebene 10, 20 …) vorerst aus bestehenden Welten geliehen, je Bereich in den Daten
     festgelegt und als „geliehen bis T3/T4“ markiert. Arena vorerst aus einer vorhandenen Welt (T2 baut die Räume).
   - Ebene geschafft = alle besiegt, 2–3 Schübe, höchstens 40 gleichzeitig. Ab 3 Restgegnern markieren, nach 2× Sollzeit alle 15 s +10 %
     Tempo/Schaden. 5 s Übergang, Heilung wie zwischen zwei Wellen. „1× pro Welle“-Talente gelten je Ebene. Rast heilt voll.
   - Das Hauptspiel bleibt unberührt: Welt, Welle, Bestwelle, höchste Welle, Rangliste, Wellen-Prämien und Wellen-Quests. Geliehene Bosse
     zählen NICHT für bossKills, Welt-Freischaltung, Talentpunkte, Begleiter und Rezepte. XP und Beute wie im Hauptspiel. Nach dem Lauf
     geht es dort weiter, wo man war, mit Countdown.
   - Legendäre und MIMO-Beute am Boden geht bei Ebenenwechsel, Tod und Verlassen nie verloren.

3. Lauf-Regeln anschließen: Tod im Turm zeigt ein eigenes Ergebnis (Ebene, Bestwert, Versuche) statt der Niederlage im Hauptspiel. In einer Ebene
   gesperrt: Weltwechsel, Klassenwechsel, Prestige, Ausrüstung, Talente, Begleiter, Crafting, Shop, Import und Zurücksetzen. In der Rast
   erlaubt: Ausrüstung, Talente, Begleiter, Crafting, Shop und Rückkehr ins Hauptspiel; Prestige bleibt gesperrt. Fortsetzen nur mit der Klasse
   des Laufs. Aufgeben in der Pause = Tod mit Rückfrage. „Spiel beenden“ und „Zum Titel“ sagen in einer Ebene „zählt als Niederlage“.
   Nach 3: Tests grün, Zwischen-Commit.

4. Übersicht nach 6h (js/ui/towerMenu.js, Overlay in menus): 100 Ebenen, Bestwert, Versuche mit Restzeit, Lauf starten/fortsetzen mit
   Rückfrage. Keine Platzhalter: Turmhändler, Siegel, Boss-Porträts und Schwierigkeitsstufen erst zeigen, wenn es sie gibt (T4–T6).
   Bestwert je Klasse darf schon stehen. Zugang über Weltkarte und Menü-Übersicht, vor Aeryx gesperrt mit Hinweis, einmalige Meldung bei
   Freischaltung. Bereichsnamen aus turm.md Teil C, vorher je Name eine kurze Websuche; Treffer melden statt umbenennen.
   Rast-Ansicht: „Gesichert. Du kannst das Spiel jetzt schließen“, dazu der Hinweis, dass der Lauf an diesen PC gebunden ist und auf einem
   anderen PC oder nach dem Spielen mit Version 0.5.1 endet. Tastatur, Controller, Touch und schmales Fenster bedienbar, alle Texte über G.t.

5. Tests: tower.test.html erweitern: Punkte 0a–e, Kurve stetig, Ebene 1 → 10 → Rast → 11, Tod, Aufgeben, Schließen in Ebene/Rast, Platz
   kopieren, „Hauptspiel unberührt“ (Vorher/Nachher-Vergleich der Slices), geliehener Aeryx zählt nicht, Beute bleibt. Leistung: 40 Gegner im
   Turm, Zeichenzeit ≤ 12 ms. Speicherformat bleibt 21; braucht es doch ein neues Feld, erst melden.

6. Kurze Bot-Probe (Ausgaben/messung/bot-0.6): ein Profil direkt nach Aeryx und Magier 117, je Wand-Ebene und Dauer je Ebene. Nur messen und
   melden, keine Werte ändern (T7). Geht der Bot nicht mit wenig Aufwand im Turm, sag das und lass es.

7. Bilder nach Ausgaben/turm-t1/: Übersicht, Ebene mit vielen Gegnern, Rast, Ergebnis; 16:9, mindestens 960×540, dazu Übersicht schmal.
   Selbst ansehen, bevor du berichtest.

8. Teststand für mich: Ausgaben/teststand-0.6-turm.mbsave (Aeryx besiegt, starker Magier, 3 Versuche), geprüft in einem Wegwerf-Profil.
   patch/0.6 weiter nur über „MIMO 0.6 Test“, nie mit %APPDATA%\MIMO.

Nicht in Teil 2: eigene Räume, eigene Gegner und Bosse, Siegel, Turmshop, Erstsieg-Belohnungen, Schwierigkeitsstufen.

Team:
- Hauptsitzung (Projektleitung): Punkte 0, 2, 3, 4, Bot-Probe, Bilder, Zusammenfassung, Commits.
- daten-designer: Punkt 1 und die geliehenen Gegner je Bereich in js/data/tower.js.
- balance-analyst: Kurve gegen 6b prüfen, Bot-Probe auswerten.
- speicher-waechter: Punkt 0 und 3 vor dem Bau und danach (Pflicht, Muss-Funde beheben).
- code-pruefer: Plan zu 2, danach jede Code-Änderung.
- art-director: Übersicht und Rast an den Bildern prüfen, Websuche zu den Bereichsnamen.
- redakteur: alle Texte, Patchnotes unter „Neu“ (nur was wirklich drin ist, wortgleich in CHANGELOG.md und patchnotes.js).
- tester: -Only tower,save,release,slots,title,worlds,quests,mastery,game,patchnotes,i18n und weitere betroffene Seiten.
- Kein Agent ruft publish.ps1 auf.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T1 Teil 2: Turm spielbar (Kurve, Ebenen, Übersicht, Rast)",
docs/uebergabe.md kurz aktualisieren (Stand, nächster Schritt: mein Spieltest, dann A-Probe). Bericht mit Tabelle Fall → erwartet → Ergebnis,
den Bildpfaden und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe T1 Teil 2 – fertig (Commit 19ad058, 15.12.2026) – vom Berater geprüft 17.12.2026

**Geprüft:** Bericht, Übergabe, Kurve 6b, Bild `Ausgaben/turm-t1/3-rast.png` (gut lesbar, Texte stimmen). Tests nicht wiederholt.

**Bot-Probe – Empfehlung des Beraters: jetzt keine Werte ändern.** Ein Lauf je Profil, geliehene Bosse mit fremden Mechaniken, Rast-Heilung im Bot
nicht nachgestellt → die Wand bei Ebene 20 ist noch kein Befund. Boss 2 hat ≈ 2194 · H(20) ≈ 63.000 Leben (≈ 2,1 × Aeryx), eine Wand dort ist
für eine Figur „gerade nach Aeryx“ denkbar. Gemessen wird in T7 mit eigenen Gegnern/Bossen (≥ 5 Läufe je Profil, Rast-Heilung nachgestellt);
erst dann ggf. zuerst D senken (9,2 → 8,5), wie in 6b festgelegt. Rollenfaktoren in die Boss-Tabelle von 6b: ja, als Doku-Nachtrag in T2.
**Sollzeit:** 12–26 s je Ebene sind kein Fehler – die Sollzeit ist nur der Auslöser der Überzeit (gegen Verstecken); dass sie selten greift, ist gut.
Ob die Ebenen länger werden sollen (Budget), entscheidet der Spieltest bzw. T7 mit eigenen Gegnern. Voll-Lauf heute ≈ 40–50 min statt 93.

**Anders gebaut – alles annehmbar.** Zwei Tabs betrifft praktisch nur Testseiten (0.6 gibt es nur als Desktop, ein Fenster). Überzeit nach
Phasenwechsel → T4 (eigene Bosse). Emojis/Runen → T2/T4. Fehlende Elite in Flut/Frost → T3. Name „Turm der 100 Prüfungen“ bleibt (Idee des
Nutzers, Risiko gering; vor der Steam-Shopseite 0.7 noch einmal prüfen).

**Offen:** worlds-Leistungstest 13–14 ms → vor „Patch hochladen“ bei ruhigem Rechner. Im Rast-Bild roter Bildschirmrand trotz vollem Leben –
im Spieltest klären (Rot = Gefahr, Rast ist sicher).

**Nächster Schritt:** Spieltest des Nutzers über „MIMO 0.6 Test“ mit `Ausgaben/teststand-0.6-turm.mbsave`, danach Prompt Etappe A (Probe Auto-Update).

**Spieltest T1 Teil 2 (Nutzer, 17.12.2026): „das passt so“** → T1 abgenommen (Ebenenlänge und Rast-Rand bleiben, wie sie sind).

## Etappe A – Auto-Update der Spieldateien

Teil 1 = **Machbarkeitsprobe** (jetzt, nichts im Release-Weg), Teil 2 = Bau zwischen T2 und T3 (Beschluss turm.md Teil C, Frage 14).

### Prompt Etappe A Teil 1 – Probe (in VS Code nach /clear einfügen – freigegeben)
```text
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md die Zeile „A“ in der Etappen-Tabelle sowie den Abschnitt
„Etappe A – Auto-Update der Spieldateien“. Dazu gezielt docs/technik.md Abschnitt 10 und desktop/main.js. Sonst nichts auf Vorrat.

Spieltest T1 Teil 2 ist vom Nutzer abgenommen („das passt so“). Trag das in docs/uebergabe.md ein.

Etappe A Teil 1: Machbarkeitsprobe für das Auto-Update der Spieldateien. Ziel: Die Desktop-Version tauscht bei einem Update nur die
Spieldateien (resources/game), nie MIMO.exe oder den Hauptprozess, damit Smart App Control weiter nichts blockiert. In diesem Teil wird
nur geprüft und ein Konzept vorgelegt. Nichts davon kommt in den Release-Weg, publish.ps1 bleibt unverändert.

Grundsätze (Vorschlag aus dem Plan, die Probe prüft sie):
- Neue Spieldaten liegen unter <userData>\Spiel\<Version>\ (mit --profil also im Test-Profil). Die mitgelieferte Fassung in resources/game
  bleibt immer der Rückfall.
- Manifest je Paket: Version, minDesktop (kleinste nötige Version des Hauptprozesses), SHA-256 je Datei bzw. des ZIP. Quelle ist nur das
  GitHub Release von mimo (fester Anhang MIMO-spieldaten.zip + .sha256.txt, wie bei MIMO-windows.zip).
- Vorher fragen und abschaltbar: die vorhandene Einstellung autoUpdate und der vorhandene Hinweis (updateNotice) werden erweitert. Kein
  zweites System. Braucht das Paket einen neueren Hauptprozess (minDesktop), bleibt es beim heutigen Hinweis mit Download-Seite.

Prüfen, je Punkt mit Ergebnis ja/nein und Beleg:
1. Spielstände: Liegt das Spiel in einem anderen Ordner, sieht es dann denselben localStorage und dieselben Sicherungsdateien? Prüf das
   mit einer Kopie des Test-Profils, nicht nur in der Theorie. Wenn nein: Lösungsvorschlag (z. B. eigenes Protokoll statt file://), sonst
   ist der Weg tot.
2. Ladeort: Was muss sich in desktop/main.js ändern (GAME_INDEX, isGameUrl, Netzfilter, preload-Brücke), damit nur genau dieser eine Ordner
   als Spiel gilt und fremde Dateien nie die Brücke bekommen?
3. Smart App Control: Startet MIMO.exe (bitgleich electron.exe) mit SAC an und lädt die Spieldateien aus <userData>\Spiel\…? Probe auf
   dem Rechner des Nutzers vorbereiten (kurze Anleitung für ihn), selbst nur mit dem Test-Profil.
4. Sicher tauschen: Download in einen Temp-Ordner → Prüfsumme → Entpacken → Manifest prüfen → erst dann umschalten. Abbruch, Strom weg
   oder kaputte Datei in jedem Schritt = alte Fassung läuft weiter. Startet die neue Fassung nicht (kein „bereit“ binnen X s), beim nächsten
   Start zurück auf die vorige und die neue als fehlerhaft merken.
5. Speicherformat: Das neue Paket hebt das Format an, danach fällt das Spiel auf eine ältere Fassung zurück. Was passiert? Der Schutz
   „neueres Format“ aus T1 muss greifen (Platz gesperrt, nichts überschrieben). Vorschlag: lieber auf die vorige Paket-Version zurückfallen
   als auf die mitgelieferte, und alte Ordner erst löschen, wenn die neue Fassung einmal sauber lief.
6. Lokaler Update-Test: ein falsches Release lokal nachstellen (wie in 0.5.1 Etappe B), ohne echte GitHub-Anfrage. Fälle: gültig, falsche
   Prüfsumme, minDesktop zu hoch, Abbruch mitten im Download, Paket startet nicht.
7. Datenschutz/Netz: welche Anfragen zusätzlich anfallen (nur GitHub, keine Kennung). Text für datenschutz.html Punkt 7 nur als Entwurf.
8. publish.ps1 (nur Konzept, nicht bauen): -DesktopRelease hängt MIMO-spieldaten.zip + .sha256.txt an; dazu die Prüfung aus dem Plan,
   dass desktop/package.json nach npm ci unverändert ist, und allowScripts {"electron-winstaller": false} mit dem 0.6-Build.

Ergebnis: Abschnitt „Auto-Update der Spieldateien (Konzept)“ in docs/technik.md 10, mit Ablaufbild, Dateiliste, Fehlerfällen und offenen
Entscheidungen für mich (z. B. Rückfrage vor jedem Update oder nur einmal, wie viele alte Fassungen behalten). Probe-Code nur im
Scratchpad oder auf einem Wegwerf-Stand, nicht committen. Läuft etwas grundsätzlich nicht (vor allem Punkt 1 oder 3), sofort melden und
nicht weiterbauen.

Sicherheit: patch/0.6 nur mit --profil (Verknüpfung „MIMO 0.6 Test“), nie mit %APPDATA%\MIMO, kein npm start mit echtem Profil. Kein
echtes GitHub Release anlegen oder ändern.

Team:
- Hauptsitzung (Projektleitung): Proben 1–6, Konzept, Zusammenfassung, Commit.
- speicher-waechter: Punkte 1, 4 und 5 (Pflicht, vor und nach der Probe).
- code-pruefer: Konzept zu Punkt 2 und 4 (Brücke, nur ein Ordner, kein Nachladen fremden Codes).
- redakteur: Rückfrage-Texte und der Entwurf für den Datenschutz (nur Entwurf, keine Patchnotes, solange nichts gebaut ist).
- tester: nur falls doch Spielcode berührt wird: -Only save,slots,release,title.
- Kein Agent ruft publish.ps1 auf.

Abschluss: Commit nur der Doku auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe A Teil 1: Machbarkeitsprobe Auto-Update (Konzept)",
docs/uebergabe.md kurz aktualisieren (Stand, nächster Schritt: meine Entscheidungen, dann T2). Bericht mit Tabelle Punkt → Ergebnis → Beleg
und der Anleitung für meinen SAC-Test.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe A Teil 1 – Probe fertig (Commit b9123f3, 17.12.2026) – vom Berater geprüft

**Ergebnis:** machbar, kein Punkt blockiert (Spielstände gleich, Ursprung file://, SAC lokal ok). Lücken A/B (Sicherungsdatei ohne Formatsperre,
Platz schon migriert nach „bereit“) sind für Teil 2 eingeplant. `Ausgaben/a-probe/sac-main.js` vom Berater gelesen: nur lokal, eigenes Profil
`%LOCALAPPDATA%\MIMO-SAC-Probe-Nutzer`, kein Netz, schreibt nur dort → unbedenklich.

**Empfehlungen des Beraters zu den Entscheidungen 1–7:**
1. Einmal fragen („künftig automatisch“) – ja; nach jedem Update einmal die Patchnotes zeigen (vorhandenes Menü 📰), damit niemand still neue Regeln bekommt.
2. Drei Stufen Aus / Nur Hinweis / Updates laden – ja. Altes `autoUpdate: true` → „Nur Hinweis“, bis die einmalige Frage mit Ja beantwortet ist.
3. Pakete signieren – ja (Ed25519 mit Node, kostenlos; ist keine Code-Signatur der Exe). Privater Schlüssel **außerhalb** des Projektordners,
   nie hochladen, mit Sicherungskopie (z. B. USB-Stick). Schlüssel weg = nur noch volles ZIP-Release mit neuem öffentlichen Schlüssel.
4. Zwei alte Fassungen – ja. 5. Knopf „Vorige Version starten“ – ja (mit Hinweis auf den Formatschutz). 6. 60 s – ja.
7. Auch 0.6 → 0.7 – ja, solange `minDesktop` passt; Formatsprünge sichern die Migrationen + Formatmeldung ab.

**Beobachten:** Windows sperrt gelegentlich den ersten Start von electron.exe (08./09./17.12.). Vor dem 0.6-Release klären, ob das auch Spieler
trifft → ggf. Satz auf download.html („Startet MIMO beim ersten Mal nicht, einfach noch einmal starten“).

**Nächster Schritt:** SAC-Test des Nutzers nach `Ausgaben/a-probe/LIESMICH.txt`, Entscheidungen 1–7 → Prompt T2 Teil 1.

**Entscheidungen des Nutzers zu A 1–7 (17.12.2026): „Ja, so übernehmen“** – alle Vorschläge von VS Code plus die drei Ergänzungen des Beraters
(Patchnotes nach Update zeigen; altes `autoUpdate: true` → „Nur Hinweis“ bis zum Ja; Signatur-Schlüssel außerhalb des Projekts mit Sicherung).
**Offen:** SAC-Test des Nutzers (`Ausgaben/a-probe/LIESMICH.txt`) – spätestens vor A Teil 2.

## Etappe T2 – Räume der 10 Bereiche

Vorschlag Berater: **drei Teile statt zwei** (turm.md 6k: Hindernis-System als eigener erster Teil):
Teil 1 = Hindernis-System + Raum-Grundgerüst + **B1 Feuer als Stilprobe** (heikelste Farbe), Teil 2 = B2–B5, Teil 3 = B6–B10. A Teil 2 (Bau Auto-Update) nach T2.

### Prompt Etappe T2 Teil 1 (in VS Code nach /clear einfügen – freigegeben)
```text
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md die Abschnitte „Etappe A Teil 1 – Probe fertig“ (nur die
Entscheidungen) und „Etappe T2“. Dazu gezielt docs/turm.md 6c, 6j, 6k und Teil C Frage 11, docs/art-direction.md nur die Abschnitte zu
Farbrollen, Warnungen und Weltstimmung. Weitere Dateien nur gezielt.

0. Entscheidungen Etappe A (Nutzer 17.12.2026, „Ja, so übernehmen“): alle sieben Vorschläge aus deinem Bericht, dazu: nach jedem Update
   einmal die Patchnotes zeigen; altes autoUpdate true → „Nur Hinweis“, bis die einmalige Frage mit Ja beantwortet ist; privater
   Signatur-Schlüssel außerhalb des Projektordners, nie hochladen, mit Sicherungskopie. Trag das in docs/technik.md 10 (Konzept) als
   entschieden ein. Gebaut wird A Teil 2 erst nach T2. Der SAC-Test des Nutzers steht noch aus.

Etappe T2 Teil 1: Hindernis-System, Raum-Grundgerüst und Bereich 1 (Feuer) als Stilprobe. T2 hat drei Teile: 1 = dies, 2 = B2–B5,
3 = B6–B10.

1. Hindernis-System (neu, eigene Datei in js/systems/, Daten getrennt), so gebaut, dass die Dungeons ab 0.8 es wiederverwenden:
   - Formen Kreis und Rechteck, statisch je Raum. Kollision für Spieler, Gegner, Verbündete/Beschwörungen und Geschosse beider Seiten
     (Deckung wirkt in beide Richtungen). Räumliches Raster, keine neuen Objekte im Game Loop, Pool wo nötig.
   - Gegner laufen um Hindernisse herum (Gleiten an der Kante + einfache Umleitung), kein volles Pathfinding. Bleibt ein Gegner hängen,
     wird er nach kurzer Zeit freigesetzt. Kein Gegner darf sich dauerhaft hinter einer Säule verstecken (passt zur Überzeit-Regel).
   - Nie in einem Hindernis: Spawn, Beute, Fuchsfährte/Sprünge/Teleports, Rückstoß, Sog, Platztausch. Warnungen und Bodenzonen liegen
     darüber und werden nicht blockiert.
   - Wandkante als Grenze der Arena (Innenraum, kein Horizont). Prüfe, wie heute die Spielfeldgrenze funktioniert, und nutze sie,
     statt eine zweite zu bauen.
   - Zielhilfe (Controller) und automatische Zielwahl bevorzugen Ziele ohne Hindernis dazwischen.
   - Das Hauptspiel bleibt unberührt: Ohne Raum-Daten gibt es keine Hindernisse und keine zusätzliche Rechenlast (im Test belegen).
   Den Plan vor dem Bau dem code-pruefer vorlegen.

2. Raum-Grundgerüst: Raum-Daten je Bereich (Boden, Wand, Licht, Partikel, 3 Raumvarianten, Bossarena, Hindernis-Layouts) in
   js/data/ (zum Beispiel in tower.js oder eigener Datei, nicht doppelt). Neue Zeichenhilfen nach turm.md 6j: Plattenboden-Maler als
   einmal vorgemalte Kachel, Wandkante + Wandschatten (drawKit), Lichtstrahl von oben, Partikel-Vorlagen. Die Ebene wählt die
   Raumvariante aus den Daten, Boss-Ebenen nutzen die Bossarena. Bereiche ohne eigene Raum-Daten (B2–B10) laufen weiter wie heute.

3. B1 Feuer nach 6c: dunkelmagenta Glut mit rosa-weißem Kern, nie Rot/Orange (kein Farbton 0–30° in Boden und Deko), Leitform-Rune auf
   Boden und Säulen. Raumvarianten: Kohlebecken-Ring (Deckung), zwei Plattenflure (Engstelle), Halle mit 6 Säulen (Umlaufen).
   Bossarena: runde Schmiede mit 4 Amboss-Sockeln. Raumgefühl wie ein echter Ort: Die heutige Weltoptik im Spiel ist die Untergrenze,
   nicht das Ziel.

4. Spielbarkeit: Fernkampf (Magier, Waldläufer), Nahkampf (Krieger), Verbündete (Nekromant, Bestienzähmer) und Geistfüchsin (Fuchsfährte,
   Erwachen) je kurz im Raum prüfen: nichts bleibt hängen, kein Ziel unerreichbar, Engstellen sind nicht unfair. 40 Gegner + Boss-Ebene.

5. Tests: neue Testseite für das Hindernis-System (Kollision je Form und Teilnehmer, Geschosse, Gleiten, Freisetzen, Spawn/Beute/Sprung
   nie im Hindernis, Hauptspiel ohne Hindernisse unverändert). tower.test erweitern (Raumvariante aus Daten, Bossarena). Leistung:
   40 Gegner im B1-Raum mit Hindernissen und Partikeln, Zeichnen + Logik ≤ 12 ms. Speicherformat bleibt 21 (Räume sind nicht gespeichert);
   braucht es doch ein Feld, erst melden.

6. Bilder nach Ausgaben/turm-t2/: Kontaktbogen B1 nach 6c (Spieler + 40 Gegner + 6 Warnungen auf jeder Raumvariante und der Bossarena),
   16:9, mindestens 960×540, dazu 1:1-Ausschnitte. Vorher/Nachher gegenüber T1 (geliehene Arena). Selbst ansehen, bevor du berichtest.

Nicht in Teil 1: B2–B10, eigene Gegner/Bosse (T3/T4), Bodenzonen und andere Gegner-Fundamente N1–N7 (T3).

Team:
- Hauptsitzung (Projektleitung): Punkte 0, 1, 2, 4, Bilder, Zusammenfassung, Commits.
- daten-designer: Raum-Daten B1 und Hindernis-Layouts.
- art-director: B1 vor dem Bau gegen 6c und das Stilblatt (Farbtöne nachrechnen), danach Kontaktbogen prüfen; Muss-Funde beheben.
- code-pruefer: Plan zu Punkt 1 vor dem Bau, danach jede Code-Änderung (Pool, keine Allokation im Loop, kein zweites Grenzsystem).
- balance-analyst: Engstellen und Deckung gegen Nah-/Fernkampf (gefühlt fair?), Bot-Kurzprobe in B1 nur messen.
- speicher-waechter: nur kurz bestätigen, dass nichts Gespeichertes berührt ist.
- redakteur: Patchnotes unter „Neu“ nur für das, was wirklich drin ist (wortgleich CHANGELOG.md und patchnotes.js).
- tester: -Only tower,worlds,enemies,allies,abilities,game,polish,patchnotes und die neue Hindernis-Seite.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 1: Hindernis-System, Raum-Grundgerüst, Bereich Feuer",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest des Nutzers in B1, dann T2 Teil 2). Bericht mit Tabelle Fall → erwartet →
Ergebnis, Bildpfaden und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe T2 Teil 1 – fertig (Commit 9ad555e, 17.12.2026) – vom Berater geprüft

**Geprüft:** Bericht, `Ausgaben/turm-t2/b1-kontaktbogen.png` und `b1-vorher-nachher.png` selbst angesehen. Tests nicht wiederholt.

**Gut:** Warnkreise lesen sich auf dem dunklen Magenta-Boden deutlich besser als in der geliehenen Vulkan-Arena; kein Rot/Orange im Raum;
Plattenflur-Wände klar erkennbar. Hindernis-System laut Tabelle sauber (0 im Hindernis, 0–2 Durchlässe, alle 6 Klassen Ebene 1–11).
Abweichungen (Fortschritt statt Stillstand, Nahkampf/Flächen/Strahlen gehen durch, runde Arena per Eckrundung, Kamera) annehmbar.

**Befund Berater:**
1. **Hindernisse heben sich zu wenig ab** – Säulen und Kohlebecken sind dunkle Scheiben fast im Bodenton, die Glut ist kaum zu sehen. Was den
   Weg versperrt, muss man auf einen Blick erkennen → die Vorschläge des art-director (Säulen-Oberkante heller, Kohlebecken-Kern größer/heller,
   Runen kräftiger, Schattenkante an den Plattenfluren) sind **Muss**, nicht Kann.
2. **Bossarena kaum von der Säulenhalle zu unterscheiden** – „runde Schmiede“ und Amboss-Sockel sind im Bild fast nicht erkennbar → Glutspalt an den
   Sockeln + sichtbarer Arenarand/Mittelpunkt (Schmiede-Esse o. ä.).
3. **„Echter Ort“ noch nicht erreicht** – Raum wirkt flach; Licht und Deko kräftiger (in den Grenzen 6c: Helligkeit < 47 %, Pulsieren ≤ 1,5 Hz).
4. **Leistung worlds:** Grundwert ohne Effekte jetzt 12,0 ms, in 0.5 C 3b waren es 9,3 ms. Nicht nur auf „Rechnerlast“ schieben: einmal bei
   ruhigem Rechner messen und **gleichzeitig 0.5.1 (main) gegen patch/0.6** auf demselben Rechner vergleichen. Liegt 0.6 klar darüber → Ursache suchen
   (z. B. Hindernis-Abfragen im Hauptspiel trotz „keine Raumdaten“).
5. code-pruefer-Vorschlag (Umgehungsseite nach ~1 s zurücksetzen): einbauen, klein.

**Nächster Schritt:** Spieltest des Nutzers in B1, danach T2 Teil 2 mit Punkt 0 = Befund 1–5.

### Wunsch des Nutzers nach dem Spieltest B1 (17.12.2026): „Bosse müssen noch wilder werden, zu langweilig, mehr einzigartige Skills“
Die Turm-Bosse sind bis T4 geliehen. Der Wunsch hebt den Anspruch an **T4** (Entwurf turm.md 6e reicht nicht). Vorschlag Berater, **Boss-Regeln T4**:
1. Je Boss **eine Signatur-Mechanik**, die es sonst nirgends gibt, und **mindestens 6 Fähigkeiten** (heute 3–4 geplant).
2. **Jede Phase bringt etwas Neues** (neue Fähigkeit oder neue Regel), nicht nur „mehr davon“; Phasenwechsel mit Auftritt (kurzer Stopp, Kamera, Ruf).
3. **Der Raum spielt mit:** Bosse zerstören, verschieben oder erschaffen Hindernisse (Hindernis-System aus T2), Boden verändert sich.
4. **Kombos:** 2–3 Angriffe hintereinander mit klarer Vorwarnung; dazu ein kartenweites Muster je Boss (wie bei Aeryx, das kam gut an).
5. **Bewegung:** Bosse springen, fliegen weg und landen (Schatten zeigt den Punkt), stürmen, teleportieren – sie stehen nicht still.
6. Fairness bleibt: Vorwarnung ≥ 1 s, Fluchtweg rechnerisch geprüft, keine Steuerungsumkehr.
Beispiele: Pyrkarun schmilzt Kohlebecken (Deckung verschwindet) und fliegt für einen Feuerteppich hoch; Torgrund reißt Säulen heraus und wirft
sie, rollt als Felsbrocken durch den Raum; Umbrakhal löscht das Licht (nur Spielerlicht, Boss nur an leuchtenden Augen erkennbar); Ferrumgor
fährt Wände hoch und baut den Raum um; Zerrovax mischt Mechaniken der Bosse 1–9 und zerbricht die Arena in Plattformen.
Ablauf: zu Beginn von T4 je Boss ein Steckbrief nach diesen Regeln zur Freigabe; T4 ggf. in 5 statt 4 Teile.
**Nutzer (17.12.2026): „Alle Bosse“** – die Boss-Regeln gelten auch für die Bosse der Hauptwelten. Vorschlag Berater: Turm-Bosse in T4 (0.6),
**Hauptwelt-Bosse in 0.7** zusammen mit dem Visual-Overhaul der Welten (Teil 2), mit den Bausteinen aus T4. Grund: 0.6 bleibt Turm, und für
Steam-Screenshots/Trailer (0.7) zählen wilde Bosse besonders. Aeryx ist Vorbild (vom Nutzer „sehr gut so“) und wird nur behutsam ergänzt.
Kein Speicherbezug (Trophäen, Erstsiege, Talentpunkte bleiben). Eintrag in roadmap.md 0.7 macht VS Code (T2 Teil 2, Punkt 0).

### Prompt Etappe T2 Teil 2 (in VS Code nach /clear einfügen – freigegeben)
```text
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md die Abschnitte „Etappe T2 Teil 1 – fertig“ und „Wunsch des
Nutzers nach dem Spieltest B1“ (mit dem Zusatz „Alle Bosse“). Dazu gezielt docs/turm.md 6c (Zeilen B2–B5) und 6e. Weitere Dateien nur gezielt.

Spieltest B1 vom Nutzer gemacht. Seine Rückmeldung: „Bosse müssen noch wilder werden, zu langweilig, mehr einzigartige Skills“ – und zwar für
alle Bosse.

0. Vorweg:
   a) Boss-Regeln: Übernimm die sechs Boss-Regeln aus dem Plan in docs/turm.md 6e als verbindlich für T4 (Tabelle bleibt Entwurf, wird zu
      Beginn von T4 je Boss als Steckbrief zur Freigabe neu gefasst). In docs/roadmap.md unter 0.7 neuer Punkt „Bosse der Hauptwelten
      überarbeiten (Wunsch Nutzer 17.12.2026)“ mit Verweis auf die Regeln, zusammen mit Visual-Overhaul Teil 2; Aeryx ist Vorbild und wird nur
      behutsam ergänzt. Nichts davon jetzt bauen.
   b) Lesbarkeit B1 (Befund Berater, Muss): Säulen und Kohlebecken heben sich kaum vom Boden ab. Was den Weg versperrt, muss man auf einen Blick
      erkennen: Säulen-Oberkante heller, Kohlebecken-Kern größer und heller, Runen kräftiger, Schattenkante an den Plattenfluren (alle in den
      Grenzen von 6c). Als Regel für alle Bereiche ins Stilblatt (Hindernis = deutlich heller/kontrastreicher als der Boden, eigene Kontur).
   c) Bossarena B1 muss sich klar von der Säulenhalle unterscheiden: sichtbarer runder Arenarand, Mitte (z. B. Esse), Glutspalt an den Ambossen.
   d) Raumgefühl: B1 wirkt noch flach. Licht und Deko kräftiger, damit es wie ein echter Ort wirkt (in den Grenzen von 6c).
   e) Leistung worlds: Grundwert ohne Effekte jetzt 12,0 ms, in 0.5 C 3b waren es 9,3 ms. Bei ruhigem Rechner (League und andere Spiele zu)
      messen und gleichzeitig main (0.5.1, z. B. über publish.ps1 -FetchMain in einen Ordner außerhalb des Projekts) gegen patch/0.6 auf
      demselben Rechner vergleichen. Liegt 0.6 klar darüber: Ursache suchen und beheben (z. B. Hindernis-Abfragen im Hauptspiel trotz fehlender
      Raumdaten) – Ziel: im Hauptspiel wirklich null Zusatzkosten. Grenze 12 ms nicht lockern.
   f) code-pruefer-Vorschlag umsetzen: gemerkte Umgehungsseite nach etwa 1 s ohne Kontakt zurücksetzen.

1. Räume B2–B5 nach 6c, je drei Raumvarianten + Bossarena, mit dem Grundgerüst aus Teil 1 (keine neuen Systeme, nur Daten und Zeichenhilfen):
   B2 Wasser (Kaustik, Wasserfall-Bänder; Abgrenzung Kristallhöhlen), B3 Erde (olivgrau, nie braun; Säulenfeld, Wurzelwall, Geröllhalde),
   B4 Blitz (Gitter, Spulen; Aufblitzen ≤ 0,15 s und Einstellung „Blitze“ beachten), B5 Schatten (Spieler als Lichtquelle, darkness 0,45 –
   Warnungen und Hindernisse müssen trotzdem lesbar sein). Regel aus 0b gilt für alle. Heikle Farbe zuerst: B3.
   Bossarenen so anlegen, dass T4-Bosse Hindernisse zerstören, verschieben oder erschaffen können (Boss-Regel 3): Hindernisse in den Daten mit
   Kennung, Hindernis-System bekommt dafür nur die nötigen Andockpunkte (hinzufügen/entfernen zur Laufzeit, gepoolt) – ohne Boss-Logik, mit Test.

2. Spielbarkeit je Bereich wie in Teil 1 (alle 6 Klassen über den Mess-Bot, Ebenen der Bereiche ohne Hängen, Engstellen fair). In B5 zusätzlich:
   Zielhilfe und Sichtbarkeit im Dunkeln.

3. Tests: obstacles erweitern (Hindernis zur Laufzeit hinzufügen/entfernen, niemand wird eingeschlossen; Hauptspiel null Hindernis-Abfragen),
   tower (Varianten B2–B5, Bossarenen). Leistung je Bereich mit 40 Gegnern ≤ 12 ms, B5 mit Dunkelheit eigens. Speicherformat bleibt 21.

4. Bilder nach Ausgaben/turm-t2/: B1 vorher/nachher (Punkte 0b–d), Kontaktbogen je Bereich B2–B5 (Spieler + 40 Gegner + 6 Warnungen auf jeder
   Raumvariante und der Bossarena), 16:9, mindestens 960×540, dazu 1:1-Ausschnitte. Selbst ansehen, bevor du berichtest.

Nicht in Teil 2: B6–B10 (Teil 3), eigene Gegner/Bosse (T3/T4), Bosse der Hauptwelten (0.7).

Team:
- Hauptsitzung (Projektleitung): Punkte 0a, 0e, 0f, Andockpunkte in 1, 2, Bilder, Zusammenfassung, Commits.
- daten-designer: Raum-Daten und Hindernis-Layouts B2–B5.
- art-director: 0b–0d umsetzen lassen und prüfen, B2–B5 vor dem Bau gegen 6c und Stilblatt (Farbtöne nachrechnen, B3 zuerst), danach jeden
  Kontaktbogen prüfen; Muss-Funde beheben, Kann-Funde melden.
- code-pruefer: 0e/0f und Andockpunkte vor dem Bau, danach jede Code-Änderung.
- balance-analyst: 0e (Vergleich auswerten), Engstellen/Deckung B2–B5, Bot-Kurzprobe nur messen.
- redakteur: 0a (turm.md, roadmap.md), Patchnotes unter „Neu“ nur für das, was wirklich drin ist (wortgleich CHANGELOG.md und patchnotes.js).
- speicher-waechter: kurz bestätigen, dass nichts Gespeichertes berührt ist.
- tester: -Only tower,obstacles,worlds,enemies,allies,abilities,game,polish,patchnotes.
- Kein Agent ruft publish.ps1 auf (Ausnahme: -FetchMain für 0e macht die Hauptsitzung selbst, nur lesend).

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 2: Räume Wasser, Erde, Blitz, Schatten; Lesbarkeit B1",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest des Nutzers B1–B5, dann T2 Teil 3). Bericht mit Tabelle Fall → erwartet →
Ergebnis, dem Leistungsvergleich 0.5.1 ↔ 0.6, Bildpfaden und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Wunsch des Nutzers zum Raum-Look (17.12.2026, mit Referenzbild)
Referenz: `Ausgaben/turm-t2/referenz/boden-referenz-nutzer-ki.webp` (vom Nutzer **selbst mit KI erzeugt** → darf als Textur ins Spiel; für Steam
später KI-Inhalt angeben). Wunsch: Räume mit Hindernissen und Gelände (Lava, Erde …), optisch **deutlich besser als das Hauptspiel**, mehr Details,
**keine Rechtecke im Hintergrund**, bessere Farbverläufe – gemalter Stil wie im Bild (unregelmäßige Steinplatten, Risse, Felsbrocken und Moos am
Rand, weiche Nebel-/Lichtverläufe, ruhige Mitte).
**Entscheidung Lava (Nutzer): orange, aber nur als Gefahr** – Lava ist ein Graben (nicht begehbar, Geschosse fliegen darüber), Orange heißt dann
immer „Gefahr“; der Boden selbst bleibt dunkel/entsättigt, Warnkreise behalten ihre dunkle Kontur. Ersetzt für Lava die Magenta-Regel aus 6c.
**Folge:** Der alte Prompt T2 Teil 2 (oben) ist **ersetzt**. Neue Aufteilung: Teil 2 = neuer Look als Stilprobe B1 + Gelände-Arten,
Teil 3 = B2–B5, Teil 4 = B6–B10. Der Look wird zugleich Vorbild für den Welten-Overhaul in 0.7.

### Prompt Etappe T2 Teil 2 – NEU (ersetzt den Prompt oben; in VS Code nach /clear einfügen – freigegeben)
```text
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md die Abschnitte „Etappe T2 Teil 1 – fertig“, „Wunsch des Nutzers
nach dem Spieltest B1“ (mit „Alle Bosse“) und „Wunsch des Nutzers zum Raum-Look“. Dazu gezielt docs/turm.md 6c und 6j, docs/art-direction.md nur
Farbrollen und Warnungen. Sieh dir Ausgaben/turm-t2/referenz/boden-referenz-nutzer-ki.webp und Ausgaben/turm-t2/b1-kontaktbogen.png an.
Weitere Dateien nur gezielt.

Rückmeldung des Nutzers nach dem Spieltest B1:
- Bosse zu langweilig, „wilder, mehr einzigartige Skills“ – für alle Bosse.
- Räume: mit Hindernissen und Gelände (Lava, Erde usw.), optisch deutlich besser als das Hauptspiel, mehr Details, keine Rechtecke im
  Hintergrund, bessere Farbverläufe – Stil wie im Referenzbild (selbst mit KI erzeugt, darf als Textur ins Spiel).
- Lava: orange, aber nur als Gefahr (Graben). Der Boden selbst bleibt dunkel, Warnkreise bleiben lesbar.

0. Vorweg (klein):
   a) Boss-Regeln: Übernimm die sechs Boss-Regeln aus dem Plan in docs/turm.md 6e als verbindlich für T4 (Tabelle bleibt Entwurf, zu Beginn von
      T4 je Boss ein Steckbrief zur Freigabe). docs/roadmap.md unter 0.7: „Bosse der Hauptwelten überarbeiten (Wunsch Nutzer 17.12.2026)“ zusammen
      mit Visual-Overhaul Teil 2 (Aeryx ist Vorbild, nur behutsam ergänzen) und „KI-Inhalte auf der Steam-Seite angeben“. Nichts davon bauen.
   b) Leistung worlds: Grundwert ohne Effekte jetzt 12,0 ms, in 0.5 C 3b waren es 9,3 ms. Bei ruhigem Rechner (League und andere Spiele zu)
      main (0.5.1, über publish.ps1 -FetchMain in einen Ordner außerhalb des Projekts) gegen patch/0.6 auf demselben Rechner vergleichen. Liegt 0.6
      klar darüber: Ursache suchen und beheben (z. B. Hindernis-Abfragen im Hauptspiel trotz fehlender Raumdaten). Grenze 12 ms nicht lockern.
   c) code-pruefer-Vorschlag: gemerkte Umgehungsseite nach etwa 1 s ohne Kontakt zurücksetzen.

1. Gelände-Arten im Hindernis-System (Daten getrennt, wiederverwendbar für Dungeons 0.8):
   - fest (Säule, Fels, Kohlebecken): blockiert Laufen und Geschosse (wie heute),
   - Graben (Lava, Wasserbecken, später Abgrund): blockiert Laufen von Spieler, Gegnern und Verbündeten, Geschosse fliegen darüber; freie Formen
     (Polygon oder zusammengesetzte Kreise), keine Rechtecke,
   - Deko (Geröll, Moos, Risse): nur Optik, keine Kollision.
   Nie in Graben/fest: Spawn, Beute, Sprünge/Teleports, Rückstoß, Sog. Niemand wird eingeschlossen (Test: jede freie Fläche erreichbar).
   Anfügepunkte für T4 gleich mit: Gelände zur Laufzeit hinzufügen/entfernen/verschieben (gepoolt), damit Bosse den Raum verändern können –
   ohne Boss-Logik, mit Test. Hauptspiel ohne Raumdaten: null Zusatzkosten.

2. Neuer Raum-Look, Stilprobe nur B1 (Halle der Glut), zwei Wege im Vergleich – der Nutzer entscheidet am Bild:
   Weg A „Textur“: Bodentexturen als Bilder (WebP) unter assets/turm/b1/, nahtlos kachelbar (Kanten selbst angleichen), Herkunft und Prompt in
   assets/turm/HERKUNFT.md. Aus dem Referenzbild links eine Probe-Kachel ableiten; Farbe im Code dunkler/entsättigter, damit kein Orange im
   Boden bleibt (Orange nur in der Lava). Unter file:// nur drawImage, nie getImageData (Canvas wäre „tainted“).
   Weg B „gemalt per Code“: Maler, der einmal beim Raumaufbau in Offscreen-Kacheln vorrendert: unregelmäßige Steinplatten (Voronoi o. ä.), Fugen,
   Risse, Rauschen/Schattierung, Licht- und Nebelverläufe, Rand-Deko.
   Für beide gilt: keine Rechtecke im Hintergrund; ruhige Mitte, Details zum Rand hin (40 Gegner und Warnkreise müssen lesbar bleiben); weiche
   Farbverläufe und Vignette; Felsbrocken, Geröll und Moos am Rand; Hindernisse und Gräben mit eigener Kontur und Schatten, deutlich heller bzw.
   kontrastreicher als der Boden (gilt als Regel für alle Bereiche, ins Stilblatt). Lava: orange, animiert (Glühen ≤ 1,5 Hz), dunkler Rand,
   Hitzeflimmern nur dezent. Bossarena klar erkennbar (runde Schmiede, Esse in der Mitte, Lavarinne, Ambosse).
   Drei Raumvarianten + Bossarena jeweils mit Lava und Felsen neu anlegen (Deckung, Engstelle, Umlaufen bleiben als Zweck). Leistung: Boden vorgerendert,
   Zeichnen + Logik ≤ 12 ms mit 40 Gegnern.

3. Spielbarkeit: alle 6 Klassen über den Mess-Bot in allen B1-Räumen (nichts hängt, nichts in Lava, jedes Ziel erreichbar, Engstellen fair).

4. Tests: obstacles erweitern (Graben vs. Geschoss, Polygon-Kollision, Laufzeit-Änderung, Erreichbarkeit, Hauptspiel ohne Abfragen), tower
   (Räume B1). Speicherformat bleibt 21. Größe der neuen Bilddateien nennen.

5. Bilder nach Ausgaben/turm-t2/: B1 Weg A und Weg B nebeneinander je Raum + Bossarena (Spieler, 40 Gegner, 6 Warnungen), dazu 1:1-Ausschnitte und
   vorher (T2 Teil 1) / nachher. 16:9, mindestens 960×540. Selbst ansehen, bevor du berichtest. Nur der vom Nutzer gewählte Weg bleibt danach im Code.

Nicht in Teil 2: B2–B10 (Teile 3 und 4 mit dem gewählten Weg), eigene Gegner/Bosse (T3/T4), Hauptwelten (0.7).

Team:
- Hauptsitzung (Projektleitung): 0b, 0c, Punkt 1 (Plan vorher an code-pruefer), Maler/Texturen-Einbau, Bilder, Zusammenfassung, Commits.
- art-director: Look B1 nach Referenz und Stilblatt (Farbtöne nachrechnen, Orange nur Lava, Warnkreise lesbar), beide Wege an den Bildern
  bewerten; Web-Recherche, wie gute Top-down-Spiele Boden ruhig und Rand detailreich halten. Muss-Funde beheben.
- daten-designer: Raum- und Gelände-Daten B1 (Formen, Varianten, Kennungen für T4).
- code-pruefer: Plan zu 1 vor dem Bau, danach jede Code-Änderung (Pool, Vorrendern, keine Allokation im Loop, kein zweites Grenzsystem).
- balance-analyst: 0b auswerten, Lava-Engstellen und Deckung fair?, Bot-Kurzprobe nur messen.
- redakteur: 0a (turm.md, roadmap.md), assets/turm/HERKUNFT.md, Patchnotes „Neu“ nur für Fertiges (wortgleich CHANGELOG.md/patchnotes.js).
- speicher-waechter: kurz bestätigen, dass nichts Gespeichertes berührt ist.
- tester: -Only tower,obstacles,worlds,enemies,allies,abilities,game,polish,patchnotes.
- Kein Agent ruft publish.ps1 auf (Ausnahme: -FetchMain für 0b macht die Hauptsitzung selbst, nur lesend).

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 2: Gelände-Arten, neuer Raum-Look B1 (Stilprobe)", docs/uebergabe.md
kurz aktualisieren (nächster Schritt: Nutzer wählt Weg A oder B, dann T2 Teil 3 = B2–B5). Bericht mit Tabelle Fall → erwartet → Ergebnis, dem
Leistungsvergleich 0.5.1 ↔ 0.6, Bildpfaden, Dateigrößen und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

**Neuer Agent `boss-designer` (17.12.2026, Wunsch des Nutzers):** `.claude/agents/boss-designer.md` (Sonnet, nur Read/Grep/Glob/WebSearch/WebFetch,
ändert nichts). Entwirft Boss-Steckbriefe nach den Boss-Regeln (Aussehen in Draufsicht, ≥ 6 Fähigkeiten, Phasen, Raum-Interaktion, Fairness-Check)
und sucht im Internet nach Ideen (nur Inspiration, Namen auf Kollision prüfen). In CLAUDE.md eingetragen; Zeile in technik.md 11 ergänzt VS Code im
nächsten Prompt. Einsatz: T3 (Mini-Bosse), T4 (Steckbriefe aller 10 Turm-Bosse zuerst), 0.7 Hauptwelt-Bosse, 0.8 Dungeon-Bosse.

## Etappe T2 Teil 2 – fertig (Commit 9597a54, 17.12.2026) – vom Berater geprüft 18.12.2026

**Geprüft:** Bericht, Bilder `t2b-1-kohlebeckenring-a-b.png` und `t2b-4-bossarena-schmiede-a-b.png` selbst angesehen. Tests nicht wiederholt.
**Gut:** Lava-Gräben sehen gut aus (orange, dunkler Rand), Warnkreise auch über Lava lesbar, Bossarena jetzt klar (Esse, Lavarinnen). Leistung:
0.6 gegen 0.5.1 gleich schnell – der Anstieg seit 9,3 ms liegt am Rechner (Launcher im Hintergrund), damit ist Befund 4 aus Teil 1 erledigt.
Test-Lockerung 150 → 135 Ticks annehmbar.

**Weg A gegen B – Empfehlung Berater: Weg B** (wie art-director), aber nachbessern:
- A ist so stark abgedunkelt, dass von der KI-Textur fast nichts übrig bleibt (beinahe einfarbig) – kaum besser als das Hauptspiel.
- B wirkt wie ein Ort, ist aber über die ganze Fläche gleich laut (Fugen überall gleich stark, Platten fast gleich groß, wirkt etwas wie Wabenmuster).
  Nachbessern Richtung Referenz: Fugen zur Mitte hin schwächer (ruhige Mitte), Plattengrößen stark variieren, je Platte leichte Farb-/Helligkeits-
  schwankung und weiche Kantenschattierung, wenige feine Risse, größere Felsbrocken/Geröll am Rand, weiche Verläufe (Licht vom Raum, Schein um die
  Lava nur sehr dezent), Hindernisse ~10 % heller. Vorteil B: keine KI-Datei → keine KI-Angabe auf Steam, alle 10 Bereiche aus einem Maler.
**Wichtiger Befund für T4:** Der Boden wird je Raum in ein Bild gebacken; ändert sich Gelände, wird neu gebacken (Ruckeln). Viele Boss-Ideen ändern
Gelände oft (Gezeiten B2, Labyrinth B9, Plattformen B10, Schmelzzyklus B1). → In T2 Teil 3 trennen: **nur Boden + feste Deko backen**, Lava/Wasser/
veränderliches Gelände in eine eigene Ebene (eigener kleiner Cache je Gelände-Stück), damit Änderungen nie den ganzen Boden neu backen.

**Nächster Schritt:** Nutzer wählt Weg A oder B (Empfehlung B), dann Prompt T2 Teil 3 (B2–B5 + Nachbesserung B + Gelände-Ebene).

**Entscheidung des Nutzers (18.12.2026): Weg B** (per Code gemalt). Weg A wird entfernt.

### Prompt Etappe T2 Teil 3 (in VS Code nach /clear einfügen – freigegeben)
```text
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md die Abschnitte „Etappe T2 Teil 2 – fertig“ (mit Entscheidung)
und „Neuer Agent boss-designer“. Dazu gezielt docs/turm.md 6c (B2–B5), docs/turm-bosse-ideen.md (nur Übersichtstabelle und B2–B5),
docs/art-direction.md nur Farbrollen, Warnungen und Abschnitt 15. Sieh dir Ausgaben/turm-t2/referenz/boden-referenz-nutzer-ki.webp und
Ausgaben/turm-t2/t2b-1-kohlebeckenring-a-b.png an. Weitere Dateien nur gezielt.

Entscheidung Nutzer (18.12.2026): Weg B (per Code gemalt) bleibt.

0. Vorweg:
   a) Weg A vollständig entfernen: Textur-Weg im Code, setFloorStyle-Umschalter, assets/turm/b1/boden.webp, assets/turm/HERKUNFT.md (die
      Referenz bleibt nur lokal in Ausgaben/). Damit ist keine KI-Datei im Spiel; den Roadmap-Punkt „KI-Inhalte auf der Steam-Seite angeben“
      so umformulieren, dass er nur greift, falls später KI-Inhalte ins Spiel kommen.
   b) docs/technik.md Abschnitt 11: Agent boss-designer in die Agenten-Zeile aufnehmen (in CLAUDE.md steht er schon).

1. Weg B nachbessern, näher an die Referenz (B1 zuerst, Kontaktbogen vorher/nachher):
   - ruhige Mitte: Fugen und Details zur Raummitte hin deutlich schwächer, zum Rand hin kräftiger,
   - Plattengrößen stark variieren (große ruhige Platten, kleine Bruchstücke zum Rand), kein gleichmäßiges Wabenmuster,
   - je Platte leichte Farb- und Helligkeitsschwankung, weiche Kantenschattierung (Licht von oben), wenige feine Risse,
   - größere Felsbrocken und Geröll am Rand, weiche Lichtverläufe im Raum, Schein um die Lava nur sehr dezent,
   - Hindernisse etwa 10 % heller (art-director),
   - Lava nach art-direction.md Abschnitt 15 nachmessen (war offen).
   Der Maler ist ein gemeinsamer Maler für alle Bereiche, nur Daten (Farben, Plattenart, Deko) unterscheiden sich.

2. Gelände-Ebene trennen (wichtig für T4): Heute wird bei jeder Geländeänderung der ganze Raum neu gebacken (Ruckeln). Viele Boss-Ideen ändern
   Gelände oft (Gezeiten, Labyrinth, treibende Plattformen, schmelzende Becken). Deshalb: nur Boden + feste Rand-Deko backen; Lava, Wasser und
   alles, was sich zur Laufzeit ändern kann, in eine eigene Ebene mit eigenem kleinen Cache je Gelände-Stück. Hinzufügen/Entfernen/Verschieben
   darf nie den ganzen Boden neu backen. Messen: 10 Geländeänderungen pro Sekunde mit 40 Gegnern bleiben ≤ 12 ms, ohne Ruckler (längstes Bild
   nennen). Speicher je Raum nennen (heute ~16 MB).

3. Räume B2–B5 nach 6c mit Weg B, je drei Raumvarianten + Bossarena, Gelände-Arten wie in B1. Heikle Farbe zuerst: B3 Erde (olivgrau, nie braun).
   - B2 Wasser: Wasserbecken als Graben (nicht Lava-Orange, eigener kalter Ton), Kaustik, Wasserfall-Bänder; Abgrenzung zu den Kristallhöhlen.
   - B3 Erde: Säulenfeld, Wurzelwall, Geröllhalde; Felsen als festes Gelände.
   - B4 Blitz: Gitter, Spulen als festes Gelände; Aufblitzen ≤ 0,15 s und Einstellung „Blitze“ beachten.
   - B5 Schatten: Spieler als Lichtquelle (darkness 0,45); Warnungen und Hindernisse trotzdem lesbar, Warnungen immer oberste Ebene.
   Bossarenen so anlegen, dass die empfohlenen Boss-Ideen aus docs/turm-bosse-ideen.md darin funktionieren (B2 Gezeiten: Plattenflächen, die zu
   Wasser werden können; B3 Säulen, die herausgerissen werden; B4 sechs Spulen; B5 Laternen) – nur Gelände und Kennungen, keine Boss-Logik.
   Mindestbreite aller Durchgänge wie in B1, Erreichbarkeit jeder freien Stelle prüfen.

4. Spielbarkeit: Mess-Bot alle 6 Klassen in allen Räumen B1–B5 (niemand steckt fest, nichts im Graben, jedes Ziel erreichbar). B5 zusätzlich
   Zielhilfe und Sichtbarkeit im Dunkeln.

5. Tests: obstacles (Gelände-Ebene: Änderung backt Boden nicht neu, Wasser-Graben wie Lava), tower (Räume B2–B5, Bossarenen). Leistung je Bereich
   mit 40 Gegnern ≤ 12 ms, B5 mit Dunkelheit eigens; Leistungstests bei geschlossenen Launchern (Riot, Epic), sonst Messung mit 0.5.1 als Vergleich.
   Speicherformat bleibt 21.

6. Bilder nach Ausgaben/turm-t2/: B1 vorher/nachher (Punkt 1), Kontaktbogen je Bereich B2–B5 (Spieler + 40 Gegner + 6 Warnungen, davon 2 über
   Graben, jede Raumvariante + Bossarena), 16:9, mindestens 960×540, dazu 1:1-Ausschnitte. Selbst ansehen, bevor du berichtest.

Nicht in Teil 3: B6–B10 (Teil 4), eigene Gegner/Bosse (T3/T4), Hauptwelten (0.7).

Team:
- Hauptsitzung (Projektleitung): 0a, Punkt 2 (Plan vorher an code-pruefer), Maler-Nachbesserung, Bilder, Zusammenfassung, Commits.
- art-director: Punkt 1 gegen die Referenz und das Stilblatt prüfen, B2–B5 vor dem Bau (Farbtöne nachrechnen, B3 zuerst), Lava nach Abschnitt 15,
  danach jeden Kontaktbogen; Muss-Funde beheben, Kann-Funde melden.
- boss-designer: Bossarenen B2–B5 vor dem Bau prüfen – passen sie zu den Boss-Ideen (Gelände, Kennungen, Platz für Flug/Sprung)? Nur Vorschläge.
- daten-designer: Raum- und Gelände-Daten B2–B5.
- code-pruefer: Plan zu Punkt 2 vor dem Bau, danach jede Code-Änderung (Pool, Caches, keine Allokation im Loop).
- balance-analyst: Engstellen/Deckung B2–B5, Bot-Kurzprobe nur messen.
- redakteur: 0a/0b (roadmap.md, technik.md), Patchnotes „Neu“ nur für Fertiges (wortgleich CHANGELOG.md und patchnotes.js).
- speicher-waechter: kurz bestätigen, dass nichts Gespeichertes berührt ist.
- tester: -Only tower,obstacles,worlds,enemies,allies,abilities,game,polish,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 3: Räume Wasser, Erde, Blitz, Schatten; Gelände-Ebene; Maler verfeinert",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest des Nutzers B1–B5, dann T2 Teil 4 = B6–B10). Bericht mit Tabelle Fall → erwartet →
Ergebnis, Leistungs- und Speicherwerten, Bildpfaden und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe T2 Teil 3 – fertig (Commit 5481869, 18.12.2026) – Prüfung Beratungs-Chat

369/369 grün, Format 21, Weg A entfernt, Gelände-Ebene getrennt (0× Neubacken bei 100 Änderungen), B2–B5 gebaut, neue Einstellung „Blitze“.

Selbst angesehen (t3-b1-vorher-nachher, t3-b2 … t3-b5-kontaktbogen):
- B1 nachher: deutlich besser, kein Wabenmuster mehr, große ruhige Platten – nah an der Referenz. ✔
- B3 Erde: olivgrau, nie braun, Felsen gut lesbar. Wurzelwall-Wände gehen Richtung Senf (Kann-Punkt art-director bestätigt). ✔
- B2, B4, B5: Boden besteht aus **rechteckigen Fliesen** – widerspricht dem Nutzerwunsch „keine Rechtecke im Hintergrund“. Thematisch (gebaute Hallen) vertretbar, aber Nutzerentscheidung nach seinem Spieltest.
- B5 wirkt leer und flach (wenig Deko, dünne Wandbalken im Wandelgang); Lesbarkeit im Dunkeln ok.
- Räume insgesamt eher spärlich bestückt (viel leere Fläche) – im Spieltest beobachten.

Offen zur Leistung/Speicher (in den nächsten Prompt):
- Längstes Bild 340,6 ms (B1-Schmiede) nur als Test-Umgebung erklärt → längstes Bild von 0.5.1 im selben Lauf nennen; erster Aufbau der Gelände-Caches beim Raumstart darf nicht ins Spiel fallen (vorab bauen).
- Speicher je Raum jetzt 21–23 MB Bild + bis 12,3 MB Gelände-Cache (Schmiede) → bestätigen, dass der vorige Raum beim Wechsel freigegeben wird; Gelände-Cache der Schmiede prüfen.
- Leistungstests bei geschlossenen Launchern wiederholen (weiterhin offen).

Empfehlung: Kann-Punkte und Wurzelwall-Teilung NICHT einzeln vorziehen, sondern nach dem Spieltest des Nutzers in einer kurzen Etappe **T2 Teil 3b (Feinschliff)** zusammen mit seinen Funden und der Rechteck-Entscheidung. Für T3 vormerken: Wegfindung/Positionswechsel für eigene Gegner (Sichtlinien 8–12 s), B3-Plateau-Risse 40–46 px an Säulen (T4).

### Nutzer-Rückmeldung 18.12.2026: „mehr Spielgefühl, mehr Vibe – sieht noch künstlich generiert aus, sonst gut“

Diagnose Beratungs-Chat (warum es „generiert“ wirkt):
1. Alles ist gleichmäßig zufällig verteilt, nichts ist bewusst gesetzt – kein Blickfang, keine „Geschichte“ im Raum.
2. Hindernisse sehen aus wie Spielmarken (runde Scheiben mit Symbol: Säulen, Spulen, Laternen, Becken) statt wie Gegenstände mit Höhe.
3. Der Raum steht still: Boden, Lava, Wasser sind gebacken und bewegen sich kaum; Licht kommt nicht sichtbar von Lichtquellen.
4. Gleicher Kontrast überall – keine dunklen Ecken, keine Lichtinseln.
5. Kein Raumklang: audio.js erzeugt nur Effekt-Klänge, es gibt keine Klangkulisse je Bereich (Roadmap-Frage Musik noch offen).

Vorgehen: erst eine **Vibe-Probe an einem Raum** (B1 Kohlebecken-Ring + Bossarena Schmiede), Nutzer urteilt, dann Ausrollen auf B2–B5 (zusammen mit den Kann-Punkten aus Teil 3). Der Feinschliff „T2 Teil 3b“ wird dadurch zu dieser Probe + Ausrollen.

## Prompt Etappe T2 Teil 3b – Vibe-Probe B1

```
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md den Abschnitt „Etappe T2 Teil 3 – fertig … Prüfung
Beratungs-Chat“ und die Nutzer-Rückmeldung darunter. Gezielt: js/world/roomPainter.js (nur Hindernis-Zeichnen, Licht, Vignette),
js/data/towerRooms.js (nur B1), js/systems/audio.js (Aufbau), docs/art-direction.md (Farbrollen, Warnungen, Abschnitt 15).

Nutzer (18.12.2026): „Wir brauchen mehr Spielgefühl, mehr Vibe – es sieht noch künstlich generiert aus, sonst sieht es gut aus.“
Ziel: Ein Raum, der sich lebendig und von Hand gebaut anfühlt. Erst NUR B1 (Kohlebecken-Ring + Bossarena Schmiede) als Probe;
B2–B5 erst nach dem OK des Nutzers.

0. Recherche (art-director, vor dem Bau): Woran liegt „Vibe“ in Draufsicht-Actionspielen (z. B. Hades, Death's Door, Children of Morta,
   Tunic, Hyper Light Drifter)? Kurzbericht mit 5–8 konkreten Mitteln, die mit Canvas 2D und unserem Stil machbar sind. Nichts kopieren.

1. Hindernisse als Gegenstände statt Spielmarken: keine runden Scheiben mit Symbol mehr. Kohlebecken als Metallschale mit Glut und Ruß-Rand,
   Felsen mit Oberseite hell / Seiten dunkel, Säulen mit Bruchkante oben. Schatten fallen in EINE Lichtrichtung (passend zum Raumlicht),
   nicht gleichmäßig rundum. Kollisionsform bleibt gleich (nur Zeichnung).

2. Setzstücke von Hand (Daten, nicht Zufall): je Raum 6–12 bewusst platzierte Details, die eine kleine Geschichte erzählen – z. B. Amboss,
   Ketten, Zangen und Schlacke an der Schmiede, zerbrochene Waffen, Asche-Spuren, ein umgestürztes Becken. Nur Deko (kein Gelände, keine
   Kollision), nie in Durchgängen, nie heller als Warnungen. Dazu dunkle Ecken und 2–3 Lichtinseln je Raum (Blickfang), Mitte bleibt ruhig.

3. Bewegung (ohne den Boden neu zu backen, alles auf der Gelände-/Effektebene): Lava fließt langsam und blubbert vereinzelt, Glut in den
   Becken flackert, Lichtschein um Lichtquellen pulsiert leicht, Asche/Funken treiben und weichen dem Spieler aus, ab und zu ein kleines
   Ereignis (Funkenregen aus einem Becken, Staub rieselt). Alles respektiert „Effekte reduzieren“ und „Blitze“.

4. Licht: sichtbares Licht von den Quellen (Lava, Becken) auf Boden und Hindernisse, Rand dunkler, Farbstimmung je Raum über Daten.
   Warnungen bleiben immer oberste und hellste Ebene (Abschnitt 15).

5. Klangkulisse (Web Audio, keine Dateien): je Bereich eine leise Raum-Schleife aus Daten (B1: tiefes Grollen, Knistern, ferne Hammerschläge),
   eigene Lautstärke-Gruppe „Umgebung“ in den Einstellungen (ohne Formatänderung, Standard leise), kurzer Klang beim Betreten eines Raums.
   Musik ist NICHT Teil davon (Roadmap-Frage bleibt offen).

6. Offene Punkte aus Teil 3 klären:
   - längstes Bild 340,6 ms (Schmiede): längstes Bild von 0.5.1 im selben Lauf nennen; Gelände-Caches beim Laden des Raums vorab bauen, nie
     im ersten Spielbild.
   - Speicher: bestätigen, dass der vorige Raum beim Wechsel freigegeben wird; Gelände-Cache der Schmiede (12,3 MB) verkleinern, wenn möglich.
   - Leistung je Raum mit 40 Gegnern ≤ 12 ms inklusive aller neuen Effekte; bei geschlossenen Launchern messen, sonst mit 0.5.1 vergleichen.

7. Bilder nach Ausgaben/turm-t2/: t3b-b1-vorher-nachher (Kohlebecken-Ring und Schmiede, 16:9, ≥ 960×540, 1:1-Ausschnitte) und ein kurzes
   Bewegungs-Beispiel als Bildfolge (4–6 Bilder im Abstand von 0,25 s), damit die Bewegung beurteilbar ist. Selbst ansehen, bevor du berichtest.

Tests: obstacles, tower, polish (Effekte reduzieren / Blitze), settings falls vorhanden; Speicherformat bleibt 21.

Nicht in 3b: B2–B5 (erst nach Nutzer-OK), Kann-Punkte aus Teil 3 (kommen beim Ausrollen), Musik, eigene Gegner/Bosse.

Team:
- Hauptsitzung (Projektleitung): Bau, Bilder, Zusammenfassung, Commit.
- art-director: Punkt 0 Recherche, danach Plan für 1–4 vor dem Bau, danach Bilder prüfen (Lesbarkeit Warnungen, Abschnitt 15); Muss-Funde beheben.
- boss-designer: prüfen, ob die Schmiede-Setzstücke zur Boss-Idee für B1 passen (später zerstörbar/nutzbar?). Nur Vorschläge.
- daten-designer: Setzstücke, Licht- und Klang-Daten für B1.
- code-pruefer: Plan vor dem Bau, danach jede Änderung (Pool, keine Allokation im Loop, Audio-Knoten wiederverwenden).
- redakteur: Patchnotes „Neu“ für Klangkulisse und lebendige Räume, Einstellungstext (wortgleich CHANGELOG.md und patchnotes.js).
- speicher-waechter: neue Einstellung „Umgebung“ – bestätigen, dass sie ohne Formatänderung sauber gespeichert wird.
- tester: -Only tower,obstacles,polish,game,patchnotes (+ Einstellungs-Seite, falls vorhanden).
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 3b: Vibe-Probe B1 – Hindernisse, Setzstücke, Bewegung, Licht, Klangkulisse",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Nutzer beurteilt B1 im Spiel, danach Ausrollen auf B2–B5). Bericht mit Tabelle Fall →
erwartet → Ergebnis, Leistungs- und Speicherwerten, Bildpfaden und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Etappe T2 Teil 3b – fertig (Commit 88debff, 18.12.2026) – Prüfung Beratungs-Chat

Technisch sauber: 279/279 grün, Format 21, Vorbacken (0× Neubacken im ersten Bild), vorige Räume werden freigegeben, Schmiede-Cache 12,3 → 4,6 MB,
Hauptspiel 0.6 = 0.5.1 (längstes Bild 162–210 vs. 172–202 ms). Leistung Turm-Mittel 12,4–15,1 ms nur mit Launchern – Messung mit geschlossenen
Launchern bleibt Pflicht vor „Patch hochladen“.

Bilder selbst angesehen: Der Sprung beim „Vibe“ ist **zu vorsichtig** – im Spielbild sind vorher/nachher kaum zu unterscheiden.
- Kohlebecken wirken weiter wie Marken (runde Bullaugen mit Nieten), keine sichtbare Flamme, kein Lichtwurf.
- Rauten-Embleme (Runen-Deko) stehen weiter wie Spielmarken im Raum.
- Setzstücke klein, grau, nur Umriss (wirken wie Symbole); nur am Rand.
- Funken winzig; Lavafluss dezent, aber ok. Lichtinseln (≤ 0,22) kaum sichtbar.
Empfehlung: Nutzer spielt B1 mit Ton (Bewegung/Klang wirken live stärker). Danach vermutlich eine **mutigere Runde 3c** an B1:
Becken mit Flamme + Lichtwurf, Embleme als Bodengravur statt Marke, Setzstücke größer/farbig/schattiert, Lichtinseln kräftiger, mehr Hell-Dunkel.
Warnungen bleiben oberste Ebene.

### Nutzerwunsch 18.12.2026: Testfigur mit allem freigeschaltet (für Spieltests)

## Prompt Testfigur (nur Entwicklung)

```
Lies docs/uebergabe.md (nur den obersten Abschnitt). Gezielt: desktop/main.js (DEV, --profil), js/save/slots.js, js/save/saveManager.js,
die Speicher-Slices in js/main.js. Weitere Dateien nur gezielt.

Nutzerwunsch (18.12.2026): Für Spieltests brauche ich eine Testfigur, bei der alles freigeschaltet ist.

1. Startschalter --testfigur, der NUR wirkt, wenn alle drei gelten: ungepackt (DEV = !app.isPackaged), --profil=… ist gesetzt, und der
   Profilordner ist nicht %APPDATA%\MIMO. In der Browser-Fassung und im ZIP gibt es den Weg nicht (kein Knopf, kein Menüpunkt, kein
   verstecktes Tastenkürzel). Test, der das prüft.
2. Der Schalter legt auf einem freien Spielstand-Platz (sonst fragt er, nie stillschweigend überschreiben) die Testfigur „Testfigur“ an –
   über die normalen Speicher-Slices (serialize/deserialize), kein eigenes Format, Speicherformat bleibt 21. Inhalt:
   - alle 6 Klassen freigeschaltet, Stufe maximal, alle Talente/Fähigkeiten auf Höchstrang, Prestige wie im Endspiel,
   - je Klasse eine starke Ausrüstung (auch MIMO-Seltenheit), Begleiter/Verbündete freigeschaltet, viele Glüglü und Materialien,
   - alle Welten freigeschaltet, Turm: jede Ebene 1–100 direkt wählbar, Hardcore-Versuche voll,
   - Herausforderungen/Quests nicht künstlich als erledigt markieren (sonst verfälscht das Tests), außer was zum Freischalten nötig ist.
   Alle Werte aus den Datenobjekten ableiten (keine fest eingetippten Listen, die bei neuen Inhalten veralten).
3. Nur im DEV-Test zusätzlich: Taste F9 schaltet „unverwundbar“ an/aus (kleiner Hinweis oben im Bild), damit Räume in Ruhe angesehen
   werden können. Nicht gespeichert.
4. Eine zweite Desktop-Verknüpfung „MIMO 0.6 Testfigur“ = wie „MIMO 0.6 Test“, nur mit zusätzlich --testfigur.
5. Tests: neuer Testfall (Testfigur entsteht, lädt, alles freigeschaltet; ohne Bedingungen aus Punkt 1 passiert nichts), dazu save, release,
   slots, tower. publish.ps1 -DryRun zeigen, dass nichts davon die gepackte Fassung verändert.

Team:
- Hauptsitzung (Projektleitung): Bau, Verknüpfung, Commit.
- speicher-waechter: Testfigur nur über die normalen Slices, kein Überschreiben fremder Spielstände, Format 21; nie %APPDATA%\MIMO.
- code-pruefer: Absicherung Punkt 1 (kein Weg in Browser/ZIP), keine doppelten Systeme.
- daten-designer: Auswahl der Ausrüstung je Klasse aus den Datenobjekten.
- tester: -Only save,release,slots,tower (+ neue Testseite).
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO. Keine Patchnotes (nur Entwicklung).

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6: Testfigur für Spieltests (nur Entwicklung)", docs/uebergabe.md kurz
aktualisieren (wie man die Testfigur startet). Kurzer Bericht: Fall → erwartet → Ergebnis.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

**Ersetzt (18.12.2026):** Der Nutzer will keine Testfigur im Code, nur einen Test-Spielstand. Der Prompt „Testfigur“ oben wird NICHT verwendet.

## Prompt Test-Spielstand (ohne Code-Änderung am Spiel)

```
Lies docs/uebergabe.md (nur den obersten Abschnitt). Gezielt nur, was du für den Spielstand brauchst (js/save/, Speicher-Slices in js/main.js).

Nutzerwunsch (18.12.2026): Ein Test-Spielstand im Profil „MIMO 0.6 Test“, bei dem alles frei ist – alle Welten/Maps, alle Turm-Ebenen
direkt wählbar, alle Klassen, hohe Stufe, gute Ausrüstung, viele Glüglü. Keine neue Funktion im Spiel, keine Code-Änderung am Spiel.

- Spielstand per Skript in Ausgaben/ erzeugen (z. B. Spiel im Testprofil starten und über die normalen Slices speichern) – nur im Profil
  C:\Users\malte\AppData\Local\MIMO-Test, nie %APPDATA%\MIMO. Bestehende Spielstände dort vorher sichern (Kopie in Ausgaben/), nicht
  stillschweigend überschreiben: freien Platz nehmen.
- Speicherformat 21, nur gültige Werte aus den Datenobjekten, Quests/Herausforderungen nicht künstlich abhaken.
- Danach einmal laden und prüfen (Welten offen, Turm-Ebene 10 wählbar).
- Kein Commit nötig (nichts am Spiel geändert); Skript bleibt in Ausgaben/. Kurz melden, auf welchem Platz der Stand liegt.

Sicherheit: nur „MIMO 0.6 Test“ (--profil), nie %APPDATA%\MIMO. Kein Agent ruft publish.ps1 auf.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Spieltest Nutzer 18.12.2026 (Platz 3, Testprofil)
„Test war soweit gut … Maps sind soweit gut, das passt so. Bosse müssen besser werden (kommt in T4).“
→ Keine mutigere Runde 3c an B1. Rechteck-Fliesen in B2/B4/B5 bleiben (Nutzer zufrieden). Weiter mit Ausrollen auf B2–B5.

## Prompt Etappe T2 Teil 3c – Vibe auf B2–B5 übertragen

```
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md die Abschnitte „Etappe T2 Teil 3b – fertig“ und
„Spieltest Nutzer 18.12.2026“. Gezielt: js/data/towerRooms.js (B2–B5), js/world/roomPainter.js (nur was 3b für B1 eingeführt hat),
js/systems/audio.js (Klangkulisse), docs/art-direction.md (Farbrollen, Warnungen, Abschnitt 15).

Nutzer (18.12.2026): B1 im Spiel getestet – „Maps sind soweit gut, das passt so.“ Jetzt die Mittel aus 3b auf B2–B5 übertragen,
nur über Daten, kein zweites System. Die Rechteck-Fliesen in B2/B4/B5 bleiben.

1. Je Bereich (B2 Wasser, B3 Erde, B4 Blitz, B5 Schatten), jede Raumvariante + Bossarena:
   - Hindernisse als Gegenstände (wie 3b): Säulen, Spulen, Laternen, Wasserbecken mit Höhe und Schatten in eine Lichtrichtung.
   - Setzstücke von Hand, 6–12 je Raum, passend zum Bereich, z. B. B2 Netze, Muscheln, zerbrochene Fässer, Algen; B3 Wurzeln, Pilze,
     Spitzhacke, umgekippte Lore; B4 Kupferdraht, durchgebrannte Spulen, Brandspuren; B5 Kerzenreste, Spinnweben, zerbrochene Laternen.
     Nie in Durchgängen, nie heller als Warnungen, Mitte ruhig.
   - Bewegung: B2 Kaustik/Wasserfall-Bänder fließen, Tropfen; B3 Staub rieselt, Glühwürmchen oder Sporen; B4 Funken an den Spulen,
     kurzes Aufblitzen (≤ 0,15 s, Einstellung „Blitze“); B5 Laternen flackern, Nebel treibt (halbtransparent, unter Warnungen und Gegnern).
   - Lichtinseln 2–3 je Raum, dunkle Ecken; Farbstimmung über Daten.
   - Klangkulisse je Bereich: B2 Tropfen und fernes Rauschen, B3 Knarzen und Erdrieseln, B4 Summen und fernes Donnern, B5 leiser Wind.
     Gleiche Gruppe „Umgebung“, Standard leise.
2. Kann-Punkte aus Teil 3 mitnehmen: B1 etwas mehr Tonvariation in der Mitte; B2 hellere Wasserkante; B3 Wurzelwall kühler (nicht Senf);
   B5 Boden minimal heller, Laternenlicht 0,28. Wurzelwall-Wände in zwei Teile mit Lücke teilen (balance-analyst: Sichtlinien), Durchgänge
   ≥ 180 px bleiben, Erreichbarkeit neu prüfen.
3. Vorbacken wie in B1 (0× Neubacken im ersten Bild), Speicher je Raum nennen.
4. Mess-Bot 6 Klassen über B1–B5 (niemand steckt fest, nichts im Graben), B5 Sicht/Zielhilfe im Dunkeln.
5. Leistung je Raum mit 40 Gegnern inkl. aller Effekte; Messung in Einzelteilen mit Zeitgrenze (wie 3b). Wenn möglich bei geschlossenen
   Launchern, sonst Vergleich mit 0.5.1 im selben Lauf (Mittel UND längstes Bild).
6. Bilder nach Ausgaben/turm-t2/: t3c-b2 … t3c-b5 vorher/nachher (16:9, ≥ 960×540, 1:1-Ausschnitte), je Bereich eine kurze Bildfolge
   (6 Bilder à 0,25 s). Selbst ansehen, bevor du berichtest.

Tests: tower, obstacles, polish, game, patchnotes; Speicherformat bleibt 21.

Nicht in 3c: B6–B10 (Teil 4), eigene Gegner/Bosse (T3/T4).

Team:
- Hauptsitzung (Projektleitung): Bau, Bilder, Messung, Zusammenfassung, Commit.
- art-director: Plan je Bereich vor dem Bau (Farben, Setzstücke, Licht), danach jede Bildreihe; Muss-Funde beheben, Kann-Funde melden.
- boss-designer: Bossarenen B2–B5 – passen Setzstücke und Licht zu den Boss-Ideen (Gezeiten, Säulen, 6 Spulen, Laternen)? Nur Vorschläge.
- daten-designer: Setzstücke, Licht-, Bewegungs- und Klang-Daten B2–B5.
- balance-analyst: Wurzelwall-Teilung (Sichtlinien vorher/nachher), Bot-Kurzprobe nur messen.
- code-pruefer: jede Code-Änderung (Pool, keine Allokation im Loop, Audio-Knoten wiederverwenden).
- redakteur: Patchnotes nur, wenn sich für Spieler etwas Neues ergibt (wortgleich CHANGELOG.md und patchnotes.js).
- tester: -Only tower,obstacles,polish,game,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO. Test-Spielstand Platz 3 nicht überschreiben.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 3c: lebendige Räume für Wasser, Erde, Blitz, Schatten",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: T2 Teil 4 = B6–B10 gleich mit diesen Mitteln). Bericht mit Tabelle Fall → erwartet →
Ergebnis, Leistungs- und Speicherwerten, Bildpfaden und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Entscheidung Nutzer 18.12.2026: Boss-Varianten – „Empfehlungen übernehmen“
Gilt für B1–B10 laut docs/turm-bosse-ideen.md (Spalte „Empfehlung“). Steckbriefe schreibt der boss-designer vor T4 (zuerst B1, B3, B4).

### Etappe T2 Teil 3c – fertig (18.12.2026, Commit 7d28f93), Spieltest Nutzer: „passt alles“
Befund Berater (Bilder B2/B4/B5 geprüft): technisch sauber, optisch vorsichtig – Setzstücke winzig/dunkel, B4-Spulen dunkler als vorher
(weniger Pop), Boden-Embleme (Blitz-Sechseck, Wellen-, Mond-Zeichen) bleiben. Ursache: Testregel „Setzstücke ≥ 0,04 dunkler als dunkelste
Hindernis-Oberseite“. Empfehlung: Regel umbauen statt lockern → Punkt 0 in T2 Teil 4a. Teil 4 geteilt: **4a = B6 Eis, B7 Gift, B8 Licht**,
**4b = B9 Maschinen, B10 Chaos** (bewegliche/zerbrochene Räume, mehr Andockpunkte für T4). Danach Etappe A Teil 2 (SAC-Test des Nutzers vorher).

### Etappe T2 Teil 4b – gebaut (Commit edc1527), Messungen offen
Befund Berater (Bilder B9/B10/Lava geprüft): B9 Maschinenlook stark, Konsolen/Kolben lesbar; großes Boden-Zahnrad im Zahnradring wirkt wie
ein Hindernis (Höhe/Schatten) – im Spieltest prüfen, ob man es für begehbar hält. B10 Abgründe klar lesbar, Rissplattform mit Bruchstücken
gelungen. Lava-Warnung deutlich besser. Empfehlungen: B3-Engstelle 196 px annehmen (≥ 180 wie überall, Ausnahme fest), B9-Regel „A+B+C ⇒
höchstens 1 Querkolben“ als T4-Pflicht, getrimmtes Mittel (57/60) ok. Nächster Schritt: Messung nachholen (Prompt unten), Spieltest B6–B10,
dann laut Reihenfolge **Etappe A Teil 2** (SAC-Test des Nutzers vorher), danach T3. T4-Hinweise aus 4b in den T4-Prompt übernehmen.

**Messung 4b fertig (c034328, 19.12.2026):** Median 0,5–0,6 ms = 0.5.1, 0× Neubacken, B10 Drift 0,09 ms/Bild, Speicher max. 29,8 + 13,2 MB
(Rissplattform). Bot: niemand im Abgrund; Verdeckung Krieger zahnradring 6,2 s, kontrollraum 5,5–5,9 s. Für **T3 Punkt 0** vormerken:
zahnradring/kontrollraum Verdeckung knapp senken; bruchstueckringe – Gegner „schlüpfen durch“ (vermutlich Notfall-Durchlass nach Einklemmen –
über Abgrund prüfen); Bestienmeister-Begleiter > 650 px entfernt (Leine). Alles nicht dringend.

**Spieltest B6–B10 + SAC-Test: Nutzer 19.12.2026 „alles gut soweit“ → T2 abgenommen.** Etappe A Teil 2 geteilt:
**2a** = Spiel + Hauptprozess (Updater, Rückfall, Lücke A, maxFormat, Einstellung, lokaler Test mit Test-Schlüssel),
**2b** = `publish.ps1` (Paket, Signatur mit echtem Schlüssel des Nutzers, Rundlauf) + Ende-zu-Ende mit gepacktem ZIP und SAC.

## Prompt Etappe A Teil 2a – Auto-Update im Spiel (ohne Release-Weg)

```
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/technik.md Abschnitt 10 nur „Auto-Update der Spieldateien (Konzept …)“
bis einschließlich „Entscheidungen 1–7“. Gezielt: desktop/main.js, desktop/preload.js, js/core/platform.js, js/ui/updateNotice.js,
js/save/ (nur was du für maxFormat/Lücke A brauchst), js/systems/settings.js bzw. wo autoUpdate liegt, Ausgaben/a-probe/ (Probe-Code).

Nutzer (19.12.2026): T2 abgenommen (Spieltest B6–B10 „alles gut“), SAC-Test der Probe erledigt. Jetzt Etappe A Teil 2 bauen – geteilt:
2a (dieser Prompt) = alles im Spiel und im Hauptprozess, getestet mit lokalem Server und einem TEST-Schlüssel. Nichts im Release-Weg,
publish.ps1 bleibt unverändert (kommt in 2b).

1. Hauptprozess nach dem Konzept (Ablauf-Diagramm, Ordner <userData>\Spiel\, aktiv + vorher, mitgeliefert als letzter Rückfall,
   zustand.json, „bereit“ 60 s nach Laden der Seite, Probelauf ohne „bereit“ → Rückfall + Paket als defekt gemerkt, minDesktop zu hoch →
   heutiger Hinweis). Alle 7 Punkte „Verbindlich für Teil 2 (code-pruefer)“ umsetzen und im Bericht einzeln abhaken (ZIP-Leser mit
   Grenzprüfung, Dateimenge = Manifest in beide Richtungen, Endungs-Liste, Pfadprüfung, Signaturprüfung Ed25519 über spieldaten.json inkl.
   ZIP-Hash, erlaubte Hosts gegen die echte GitHub-Weiterleitung prüfen, GAME_DIR nur resources\game oder gültiger Spiel\-Unterordner).
   Öffentlicher Schlüssel fest in main.js – in 2a ein TEST-Schlüssel (Paar nur im Scratchpad, nie im Projekt, im Code als Test markiert;
   2b ersetzt ihn durch den echten).
2. Speicherschutz: Lücke A schließen (writeBackup überschreibt nie eine Datei mit höherem Format, auch nicht .vorher), maxFormat melden
   (höchstes Format aus Plätzen, .backup, Gerätestand) und in zustand.json merken; Rückfall nur auf Fassungen mit saveFormat ≥ maxFormat,
   sonst Hinweis statt Start einer zu alten Fassung. speicher-waechter prüft vorher und nachher.
3. Einstellung (Entscheidung 2): ein Schalter „Aus / Nur Hinweis / Updates laden“ ohne Migration (zusätzlicher Text-Schlüssel, Standard
   in den Daten, Prüfung in settings.set). Altes autoUpdate: true = „Nur Hinweis“, bis die einmalige Frage „Künftig Updates automatisch
   laden?“ mit Ja beantwortet ist. Neustart immer durch den Spieler („Update bereit – beim nächsten Start aktiv“).
4. Nach einem Update einmal die Patchnotes zeigen (vorhandenes Menü 📰). Knopf „Vorige Version starten“ in den Einstellungen (Entscheidung 5),
   mit Hinweis auf die Format-Sperre. Alle Texte über G.t (Deutsch, korrekte Umlaute).
5. Lokaler Test aller Fälle aus der Fehlertabelle im Konzept (lokaler Server, Test-Schlüssel, ungepackt mit --profil): gültiges Update,
   falsche Prüfsumme, falsche Signatur, fremde Datei, ../, Abbruch im Download, „Strom weg“ vor Umbenennen und vor zustand.json, Probelauf
   ohne „bereit“, minDesktop zu hoch, Rückfall bei kleinerem saveFormat, Einstellung Aus/Hinweis/Laden, Patchnotes nach Update.
   Tabelle Fall → erwartet → Ergebnis.
6. Datenschutz/Doku: prüfen, ob datenschutz.html Punkt 7 noch stimmt (jetzt auch Download von Spieldaten über GitHub) – Text-Entwurf nur
   vorschlagen, nicht live; technik.md Abschnitt 10 von „Konzept“ auf „gebaut (2a)“ umschreiben.

Tests: save, release, slots, title, patchnotes, controls (+ neue Testseite für den ZIP-Leser/Manifest-Prüfer, falls im Browser testbar).
Speicherformat bleibt 21 (speicher-waechter bestätigt).

Nicht in 2a: publish.ps1, echter Schlüssel, gepacktes ZIP, SAC-Test (alles 2b).

Team:
- Hauptsitzung (Projektleitung): Bau, lokaler Test, Zusammenfassung, Commit.
- code-pruefer: vor dem Bau die 7 Pflichtpunkte als Prüfliste, danach jede Änderung in desktop/main.js, preload.js, platform.js (Sicherheit!).
- speicher-waechter: Lücke A, maxFormat, Rückfall-Regel, Einstellung ohne Migration.
- redakteur: alle neuen Texte (Einstellung, Frage, Update-bereit, Vorige Version), Patchnotes „Neu“ wortgleich CHANGELOG.md und patchnotes.js,
  Datenschutz-Entwurf.
- art-director: Einstellungszeile und Update-Hinweis (Lesbarkeit, Goldknopf-Regel wie bisher).
- tester: -Only save,release,slots,title,patchnotes,controls (+ neue Seite).
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO. Keine echte Anfrage an GitHub mit Test-Paketen, kein
Release, kein Tag. Test-Schlüssel nie ins Projekt.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe A Teil 2a: Auto-Update der Spieldateien im Spiel",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: A Teil 2b – publish.ps1, echter Schlüssel, Ende-zu-Ende mit SAC). Bericht mit
Fehlertabelle, abgehakten 7 Punkten und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Etappe A Teil 2a – fertig (f938b9d, 19.12.2026)
Befund Berater: sehr gründlich (316/316 + E2E 29/29, 7 Pflichtpunkte ok). Abweichungen annehmbar (Signatur in .sha256.txt des Spieldaten-
Pakets, „keine Fassung passt“ startet mit Meldung – T1-Sperre schützt). Lücken für 2b: (1) e2e.js + Test-Schlüssel liegen nur im flüchtigen
Scratchpad → sichern; (2) Release-main.js darf den Test-Schlüssel gar nicht enthalten (nicht nur markiert); (3) echtes Auto-Update lässt sich
vor einem Release nicht testen, weil `releases/latest` Vorabversionen ignoriert → Vorab-Testweg (nur GitHub mimo, nur Tag, Signatur bleibt
Pflicht) für 0.6.1+; (4) Einstellungszeile bei 960/640 px ungesehen; (5) Patchnote „Sicherungsdateien“ überschneidet sich → zusammenlegen;
(6) Datenschutz: Satz zu `Spiel\` in „Speicherung auf deinem PC“ ja.

## Prompt Etappe A Teil 2b – Release-Weg, echter Schlüssel, Ende-zu-Ende

```
Lies docs/uebergabe.md (nur den obersten Abschnitt) und docs/technik.md Abschnitt 10 „Stand 2a“ + „publish.ps1 (nur Konzept …)“.
Gezielt: publish.ps1 (nur -DesktopRelease/-Promote/-DryRun), desktop/main.js + desktop/updater.js (Schlüssel, Kanäle), desktop/package.json,
datenschutz.html Punkt 7 + „Speicherung auf deinem PC“, download.html (Abschnitt neue Version), CLAUDE.md Ablauf „Desktop-Release“.

Nutzer (19.12.2026): 2a abgenommen. Jetzt 2b.

0. Sichern: e2e.js, Testskripte und das TEST-Schlüsselpaar aus dem Scratchpad der 2a-Sitzung
   (C:\Users\malte\AppData\Local\Temp\claude\s\793220345760\scratchpad\a2\) nach Ausgaben/a-probe/2a/ kopieren (Ausgaben wird nie hochgeladen),
   LIESMICH mit Startbefehl. Falls der Ordner schon weg ist: melden und Test-Schlüssel neu erzeugen.
1. Echter Schlüssel (Ed25519): Paar mit Node erzeugen, privater Teil nach C:\Users\malte\MIMO-Schluessel\mimo-update-privat.pem (außerhalb des
   Projekts, ohne Passwort – publish.ps1 muss ohne Eingabe signieren können), öffentlicher Teil in desktop/main.js. Den Test-Schlüssel
   NICHT im Release-Code lassen: Test-Schlüssel nur noch zuschaltbar über einen Testbau (siehe 4), nie in einem ZIP, das publish.ps1 baut.
   Mir am Ende genau sagen, welche Datei ich auf einen USB-Stick kopieren muss (Sicherung) und was passiert, wenn sie verloren geht.
2. publish.ps1 -DesktopRelease nach Konzept: MIMO-spieldaten.zip aus genau der extraResources-Liste (eigener ZIP-Schreiber, „/“, feste
   Reihenfolge), spieldaten.json (version = Tag, minDesktop, saveFormat/globalFormat aus dem Code gelesen), Signatur in die .sha256.txt
   (wie in 2a), Rundlauf mit demselben Leser wie das Spiel (node desktop/updater.js-Prüfer), vier Anhänge; -Promote verlangt genau vier.
   Abbruch, wenn: Test-Marker MIMO-TESTSCHLUESSEL oder Testbau-Datei im Build, privater Schlüssel fehlt/passt nicht zum öffentlichen in
   main.js, package.json/Lockfile nach npm ci verändert, MIMO.exe ≠ electron.exe. allowScripts {"electron-winstaller": false} jetzt einbauen
   (Beschluss turm.md Teil C 13) und mit dem Hash-Vergleich abdecken. Alles nur mit -DryRun probieren – kein Release, kein Tag, kein Upload.
3. Vorab-Testweg für spätere Updates: releases/latest ignoriert Vorabversionen, ein Update ließe sich also erst nach -Promote echt testen.
   Vorschlag: Datei vorabtest.json in <userData> (nur von Hand angelegt) nennt einen Tag; der Updater fragt dann genau dieses Release in
   maltebudach99-prog/mimo ab (keine anderen Hosts/Repos, Signatur bleibt Pflicht, nur höhere Versionen). In CLAUDE.md Ablauf Desktop-Release
   Schritt 5 ergänzen: ab 0.6.1 zusätzlich Update aus der Vorversion über vorabtest.json prüfen. Wenn du einen sichereren Weg siehst: vorschlagen.
4. Ende-zu-Ende gepackt: ZIP lokal bauen (ohne Upload), außerhalb des Projekts entpacken, mit --profil im Scratchpad starten. Testbau
   (zusätzliche Datei in resources/app, nur lokal) erlaubt localhost + Test-Schlüssel: gültiges Update aus <userData>\Spiel\ starten,
   falsche Signatur, Rückfall. Der Release-Bau ohne diese Datei muss localhost ablehnen (prüfen). Danach eine Anleitung für mich, wie ich mit
   Smart App Control AN den Testbau entpacke, starte und das Update aus dem lokalen Paket bekomme (wie a-probe/LIESMICH.txt).
5. Einstellungen: Zeile „Updates“ als Bild bei 1280, 960 und 640 px (Chips, Statuszeile, Knopf) – selbst ansehen, art-director prüft.
6. Texte: datenschutz.html Punkt 7 nach dem Entwurf des redakteurs übernehmen, dazu in „Speicherung auf deinem PC“ ein Satz zu
   %APPDATA%\MIMO\Spiel; Stand-Datum. download.html: Abschnitt „neue Version“ um Auto-Update ergänzen (ohne Versprechen für 0.5.1-Nutzer:
   die bekommen 0.6 noch als ZIP). Patchnote „Sicherungsdateien“ mit „Sicherung von vor 0.6“ zusammenlegen (wortgleich in beiden Dateien).
   Alles bleibt auf patch/0.6 (nicht live).

Tests: updater, save, release, slots, title, patchnotes, controls. Speicherformat bleibt 21.

Team:
- Hauptsitzung (Projektleitung): Bau, DryRun-Proben, gepackter Test, Zusammenfassung, Commit.
- code-pruefer: publish.ps1-Änderungen, Schlüssel-Handhabung, Vorab-Testweg, Testbau-Sperre (Sicherheit!).
- speicher-waechter: kurz gegenprüfen, dass Rückfall/maxFormat im gepackten Bau gleich wirken.
- redakteur: Datenschutz, download.html, zusammengelegte Patchnote, Anleitung für mich.
- art-director: Bilder der Einstellungszeile.
- tester: -Only updater,save,release,slots,title,patchnotes,controls.
- Kein Agent ruft publish.ps1 auf (nur die Hauptsitzung, und nur mit -DryRun bzw. normalem Commit-Upload auf patch/0.6).

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ bzw. Scratchpad-Profile, nie %APPDATA%\MIMO. Kein Release, kein Tag, kein -Promote. Der private
Schlüssel kommt nie ins Projekt, nie in Ausgaben/, nie in einen Commit.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe A Teil 2b: Release-Weg für Spieldaten-Updates, Schlüssel, Datenschutz",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: SAC-Test des Testbaus durch mich, dann T3). Bericht: Tabelle Fall → erwartet →
Ergebnis (DryRun-Proben, gepackter Test), Pfad der Schlüsseldatei für die USB-Sicherung, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Etappe A Teil 2b – fertig (3e1291a, 19.12.2026)
Gut (314/314, alle DryRun-/Testbau-Fälle grün, %APPDATA%\MIMO unverändert). Panne: Testbau hat die Verknüpfungen „MIMO“ (Desktop + Startmenü)
überschrieben, wurden gelöscht; auf C: gibt es keine echte MIMO.exe → Nutzer lädt 0.5.1 neu (download.html), Spielstand liegt unberührt in
%APPDATA%\MIMO. Für **T3 Punkt 0** (bzw. spätestens vor F) vormerken: (1) **Ersatzschlüssel** – zweiter öffentlicher Schlüssel in main.js,
privater nur auf USB (muss in 0.6 drin sein, sonst später nicht nachrüstbar ohne volles ZIP); (2) Datenschutz Z. 127 f.: lit. f bleibt, aber
„nur mit deiner Zustimmung“ → „nur, wenn du ‚Updates laden‘ gewählt hast“ (sonst klingt es nach Einwilligung lit. a); (3) Testbau: Knopf
„Verknüpfungen anlegen“ ausblenden; (4) art-director Kann: Statuszeile kontrastreicher, Chips bündig; (5) npm audit 13 beim Release ansehen.

**SAC-Test Testbau (20.12.2026, vom Berater per Computer-Steuerung durchgeführt, Nutzer sah zu): bestanden.** SAC an (Richtlinie 1),
MIMO.exe startete beim ersten Mal, 0 CodeIntegrity-Sperren. Frage „Updates automatisch laden?“ → Ja → „Update bereit“ → Neustart → läuft aus
Spiel\0.6.1, Patchnotes öffneten sich selbst („Du spielst Version 0.6.1“), Titel zeigt 0.6.1, „Vorige Version starten“ vorhanden (unten in den
Einstellungen), Spiel startet (Magier, Welle 1). Falsche Signatur → „Update fehlgeschlagen – Datei beschädigt und verworfen“, nichts eingebaut.
Fund für T3 Punkt 0: (6) die Meldung unten rechts „Update 0.6.1 wird geladen …“ bleibt stehen, nachdem „Update bereit“ bzw.
„Update fehlgeschlagen“ erschienen ist – soll verschwinden. Aufgeräumt bis auf C:\MIMO-Testbau (Löschen wurde blockiert → Nutzer löscht selbst).

## Prompt Etappe T3 Teil 1 – eigene Gegner B1–B4 (+ Punkt 0 Kleinkram)

Schnitt laut turm.md 6e: T3 Teil 1 = B1–B4 (N1 Bodenzone, N2 Fessel), Teil 2 = B5–B7, Teil 3 = B8–B10. B1 nach den Ideen des Nutzers
(Lavagolem, Flammengeist, Magmaschnecke, Feuerspinne) statt der Arbeitstitel; Rollenregel „1 Schwarm/Beschwörer“ über Spinnenjunge.

```
Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/patch-0.6-plan.md die Abschnitte „Etappe A Teil 2b – fertig“ (inkl. SAC-Test)
und „Messung 4b fertig“, in docs/turm.md 6d (ganz), 6b (nur Gegner-Zusammenstellung/Elite/Mini-Boss) und 6j. Gezielt: js/data/tower.js
(zones, geliehene Gegner), js/data/enemies.js bzw. Gegner-Daten, js/systems/enemies.js (Muster/Bausteine), js/entities/enemyVisuals.js,
js/entities/drawKit.js, js/data/artStyle.js, docs/technik.md Abschnitt 3 (Gegner) und 9 (Formen-Bilder).

Nutzer (20.12.2026): Etappe A abgenommen (SAC-Test Testbau bestanden). Jetzt T3 Teil 1 = eigene Gegner für B1–B4 (Ebenen 1–40).

0. Kleinkram vorweg (eigener Abschnitt im Bericht):
   a) Ersatzschlüssel: zweites Ed25519-Paar; öffentlicher Teil zusätzlich in desktop/main.js (Updates mit einem der beiden Schlüssel gültig),
      privater Teil nach C:\Users\malte\MIMO-Schluessel\mimo-update-ersatz-privat.pem – ich verschiebe ihn danach auf den USB-Stick und lösche
      ihn vom PC. publish.ps1 signiert weiter nur mit dem Hauptschlüssel; Prüfung „privater Schlüssel passt“ gegen die Liste. Doku technik.md 10
      (was tun bei Verlust des Hauptschlüssels). Test updater: Paket mit Ersatzschlüssel gültig, mit fremdem ungültig.
   b) Update-Meldung unten rechts („Update 0.6.1 wird geladen …“) verschwindet, sobald „Update bereit“ oder „Update fehlgeschlagen“ erscheint
      (im SAC-Test blieb sie stehen).
   c) Testbau: Knopf „Verknüpfungen … anlegen“ ausblenden. Einstellungen: Statuszeile kontrastreicher, Chips bündig zur Häkchen-Spalte (art-director).
   d) datenschutz.html Punkt 7, Absatz Updates: „der Download der Pakete erfolgt nur mit deiner Zustimmung“ → „… nur, wenn du ‚Updates laden‘
      gewählt hast“ (Rechtsgrundlage bleibt lit. f, sonst klingt es nach Einwilligung).
   e) Räume: Verdeckung zahnradring (Krieger 6,2 s) und kontrollraum (5,5–5,9 s) knapp unter 5 s senken (z. B. Zahnradblock kleiner);
      bruchstueckringe: Gegner „schlüpfen durch“ – prüfen, ob das der Notfall-Durchlass nach Einklemmen ist; über Abgrund/Graben darf er nie
      greifen (dann lieber zurück zur letzten freien Stelle); Begleiter des Bestienmeisters > 650 px entfernt → an den Spieler binden (Leine).
1. Gemeinsame Bausteine N1 Bodenzone (gepoolt, ≤ 24, Warnung → aktiv → verblassen, Schaden/Slow, nie über Warnungen gezeichnet) und
   N2 Fessel (≤ 1,2 s, nie nahtlos, sichtbare Vorwarnung) – je EINMAL bauen, als Daten-Bausteine nutzbar (auch für T4-Bosse).
   Gegner kennen das Hindernis-System: Deckung, Umwege, Fernkämpfer schießen nur mit Sicht (vorhanden), Sprung-/Grabgegner landen nie in
   Hindernis/Graben.
2. 16 Gegner nach turm.md 6d, Werte als Faktoren auf die Kurve (Rollen-Bänder einhalten):
   - B1 Feuer nach den Ideen des Nutzers (6d „Ideen für T3“): Lavagolem (Tank, kriecht, hinterlässt Schlackeblöcke als Deckung – über das
     Hindernis-System, begrenzt und gepoolt, verschwinden nach Zeit; rammt), Flammengeist (Fernkampf, schwebt, Seitensprung, Funkenreihen),
     Magmaschnecke (langsam, Lavaspur als N1, Schale = Deckung), Feuerspinne (Sprung mit Landeschatten, Glutnetz aus Linien; legt 2–3
     Spinnenjunge = Schwarm-Rolle). Basalt/Magenta, Orange nur für Lava/Spur/Warnung.
   - B2 Wasser, B3 Erde, B4 Blitz laut Tabelle 6d (Namen = Arbeitstitel; redakteur schlägt endgültige Namen vor, Schema Motiv + Rolle).
   - Je Bereich die Elite-Fassung bzw. den Mini-Boss so, wie 6b es vorsieht (falls dort festgelegt; sonst melden statt erfinden).
   - Die geliehenen Gegner in js/data/tower.js zones für B1–B4 ersetzen; B5–B10 bleiben geliehen.
3. Aussehen per Code in Draufsicht nach Stilblatt (Silhouette in 1:1 unterscheidbar, Rolle auf einen Blick: Tank groß/schwer, Schwarm klein,
   Fernkampf mit Waffe/Leuchten), Formen-Bilder-Cache nutzen (technik.md 9), Tod/Treffer wie bisher. Warnungen in der gemeinsamen Warnform
   (drawKit), auch über Lava lesbar (overTrench).
4. Fairness: jede Vorwarnung ≥ 1 s (Fessel ≥ 0,6 s Ankündigung), Fluchtweg rechnerisch geprüft, Bodenzonen-Obergrenze im Gewimmel.
   tests/enemies.test.html erweitern (Daten vollständig, Rollen-Bänder, Vorwarnzeiten, Pool-Obergrenzen, nichts landet im Hindernis).
5. Mess-Bot 6 Klassen über Ebenen 1–40 (Profil „direkt nach Aeryx“ und Voll-MIMO): Tode je Ebene, Zeit je Ebene, wer stirbt woran
   (Schadensquelle je Gegnerart), Vergleich mit den geliehenen Gegnern (probe-t4a/t4b). balance-analyst bewertet; Werte nur innerhalb der
   Bänder anpassen, Kurve nicht anfassen (T7).
6. Leistung: B1–B4 mit 40 eigenen Gegnern + max. Bodenzonen, Median/getrimmtes Mittel/längstes Bild, Vorbacken der Formen-Bilder
   (0× im ersten Bild). Discord/League/Epic vorher schließen lassen (frag mich).
7. Bilder nach Ausgaben/turm-t3/: Kontaktbogen je Bereich (alle 4 Gegner 1:1 + Kampfszene 16:9 ≥ 960×540), Warnungen über Lava, Fessel,
   Spinnenjunge im Gewimmel. Selbst ansehen, bevor du berichtest.

Tests: enemies, tower, obstacles, worlds, polish, game, patchnotes, updater (+ save, release, falls Daten gespeichert werden). Speicherformat
bleibt 21 (speicher-waechter bestätigt; nichts Neues speichern).

Nicht in Teil 1: B5–B10 (Teil 2/3), eigene Bosse (T4), Loot/Siegel/Shop (T5/T6).

Team:
- Hauptsitzung (Projektleitung): Bausteine N1/N2, Gegnerlogik, Punkt 0, Messung, Zusammenfassung, Commit.
- daten-designer: Gegner-Datenobjekte B1–B4 (Werte, Muster, Zusammenstellung je Ebene).
- art-director: Aussehen je Gegner vor dem Bau (Skizze/Beschreibung), danach Kontaktbögen; Muss-Funde beheben.
- boss-designer: Elite/Mini-Boss je Bereich – passt die Mechanik zum späteren Boss (Pyrkarun, Merduun, Torgrund, Voltharr)? Nur Vorschläge.
- balance-analyst: Bot-Auswertung, Rollen-Bänder, Fairness-Rechnung (Fluchtwege).
- code-pruefer: jede Code-Änderung (Pool, keine Allokation im Loop, kein DOM im Loop), Ersatzschlüssel/updater (Sicherheit).
- speicher-waechter: bestätigt Format 21 / nichts Neues gespeichert.
- redakteur: Gegnernamen (Vorschläge), Patchnotes „Neu“ wortgleich CHANGELOG.md + patchnotes.js, Datenschutz-Satz.
- tester: -Only enemies,tower,obstacles,worlds,polish,game,patchnotes,updater.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie %APPDATA%\MIMO. Test-Spielstand Platz 3 nicht überschreiben. Der private
Ersatzschlüssel nie ins Projekt, nie nach Ausgaben/, nie in einen Commit. Kein Release, kein Tag.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T3 Teil 1: eigene Gegner Feuer, Wasser, Erde, Blitz; Ersatzschlüssel",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest Ebenen 1–40, dann T3 Teil 2 = B5–B7). Bericht: Tabelle Fall → erwartet →
Ergebnis, Gegnerliste mit Werten, Bot- und Leistungswerte, Bildpfade, Namensvorschläge zur Entscheidung, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

### Etappe T3 Teil 1 – gebaut (929e957, 20.12.2026), Leistung offen
Befund Berater (b1-/b4-Kontaktbogen): B1-Gegner magenta/violett auf violettem Basalt → heben sich kaum ab; Lavagolem = „Kiste mit Griffen“,
Flammengeist = violetter Tropfen ohne Feuer. B4 im Gewimmel (Ebene 36): ~10 Ansturm-Warnstreifen der Donnerbullen gleichzeitig →
Warnungs-Spaghetti, Muss wie bei Sirenen-Kegeln (Obergrenze). Funkenkette/Wolkenreiter gut, Kettenmagier zu dunkel. Nachbesserung als
Anhang an die laufende VS-Code-Sitzung (nach der Leistungsmessung), Namen + Mischebenen 8–9 nach dem Spieltest.

**Nachbesserung T3 Teil 1 fertig (a2722be):** Leistung = 0.5.1, gemeinsame Warn-Obergrenzen (`warnCaps`), B1-Gegner lesbar. Namen vom Nutzer
entschieden (20.12.2026, „Namen so“ = Tabelle Berater). Spieltest 1–40 verschoben (Nutzer testet später 1–70 am Stück). Ersatzschlüssel noch
nicht auf USB → Pflicht vor F.

## Prompt Etappe T3 Teil 2 – eigene Gegner B5 Schatten, B6 Eis, B7 Gift

```
Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/patch-0.6-plan.md die Abschnitte „Etappe T3 Teil 1 – gebaut“ und
„Nachbesserung T3 Teil 1 fertig“, in docs/turm.md 6d (Zeilen B5–B7, Fundamente, Rollen-Bänder) und die Anmerkungen oben in
docs/turm-bosse-ideen.md (Sicht-Einschränkung nicht stapeln, Kälte-Fluchtwege). Gezielt: js/data/groundZones.js (N1, warnCaps),
js/data/tower.js (zones), die Gegner-Daten und enemyAI aus T3 Teil 1, js/entities/enemyVisuals.js, docs/art-direction.md (Farbrollen, Abschnitt 15).

Nutzer (20.12.2026): T3 Teil 1 abgenommen, Spieltest kommt später für 1–70 am Stück. Jetzt T3 Teil 2 = eigene Gegner für B5–B7 (Ebenen 41–70).

0. Namen (Nutzer: „Namen so“) – nur Anzeigenamen über G.t ändern, IDs bleiben, Patchnotes wortgleich anpassen:
   Flammengeist → Flammenwicht, Spinnenjunges → Glutspinnling, Brandungsgeist → Gischtbrecher, Quallenschirm → Nesselqualle,
   Wurzelgreifer → Dornenwürger, Steinschleuderer → Felswerfer, Erdwächter → Felswächter, Grabwurm → Tunnelwurm, Funkenkette → Blitzläufer.
   Bleiben: Lavagolem, Magmaschnecke, Feuerspinne, Sirene, Tiefseeschlinger, Donnerbulle, Kettenmagier, Wolkenreiter.
   Für B5–B7 schlägt der redakteur gleich Namen nach denselben Regeln vor (kein „Geist“, keine Vorsilbe öfter als zweimal, kurz und
   verständlich) – im Spiel erst die Arbeitstitel, Liste im Bericht zur Entscheidung.
1. Fundamente: N3 Tarnung (Kontur bleibt immer sichtbar, Warnungen nie getarnt), N4 Gegner-Schild + Frontschild und N7 Portale/Platztausch
   werden schon hier gebraucht (B5) – je EINMAL als Daten-Baustein bauen (Teil 3 und T4 nutzen sie wieder). N1 erweitern um wachsende und
   wandernde Zonen (B7), weiter in der gemeinsamen Obergrenze 24. Neue Warnarten in warnCaps eintragen.
2. 12 Gegner nach turm.md 6d, Werte als Faktoren auf die Kurve, Rollen-Bänder einhalten, je Bereich 1 Schwarm/Beschwörer, 1 Fernkampf/
   Unterstützer, 1 Nahkampf/Tank:
   - B5 Schatten: Nebelschleicher, Portalmagier, Schleierwächter, Albtraumflüsterer.
     Regeln: Sicht-Einschränkung nicht stapeln (B5-Raum ist schon dunkel): Albtraumflüsterer höchstens einer gleichzeitig wirksam, Sichtkreis
     nie unter einen festen Mindestwert (Vorschlag balance-analyst), Warnungen und getarnte Konturen bleiben immer lesbar. Portale: Gegner
     kommen nie direkt neben dem Spieler heraus (Mindestabstand), Ausgang 1 s vorher angekündigt.
   - B6 Eis: Frostwolf (Rudel, Kälte-Stapel), Eishexe (Frostfeld), Frostgolem (Eiswand 4 s über das Hindernis-System), Kristallmutter
     (fest, Kristalle platzen, wenn nicht zerstört).
     Regeln: nur Verlangsamung, nie Betäubung; alle Verlangsamungen zusammen gedeckelt (Vorschlag ≤ 50 %, auch mit Fessel); Eiswand
     sperrt den Spieler nie ein (Erreichbarkeit beim Setzen prüfen, sonst nicht setzen), Fluchtwege mit verlangsamtem Tempo rechnen.
   - B7 Gift: Sumpfnatter (wachsende Lache), Webspinne (Netz-Slow), Sporenpilz (fest, treibende Wolke), Seuchenklumpen (Aura, Tod = Wolke).
     Regeln: Gift-Grün dunkel (≤ 40 %), helle Limette bleibt Heil-Signal; Netz-Slow zählt in den Slow-Deckel; Webspinne sieht anders aus als
     Feuerspinne (Silhouette, nicht nur Farbe).
   - Eliten/Mini-Bosse bleiben geliehen (wie Teil 1). Geliehene Gegner in tower.js zones für B5–B7 ersetzen; B8–B10 bleiben geliehen.
3. Aussehen von Anfang an mit Kontrast zum Boden des Bereichs (Lehre aus B1: helle Kontur/Unterschatten, kleiner heller Kern, Silhouette
   zeigt die Rolle). B6 nicht wie die Welt Eisreich, B5 nicht im Schwarz verschwinden. art-director beschreibt jede Figur vor dem Bau.
4. Fairness: Vorwarnung ≥ 1 s, Fluchtweg rechnerisch (mit Slow-Deckel), Pool-Obergrenzen. tests/enemies.test.html erweitern (wie Teil 1:
   Daten, Bänder, Vorwarnzeiten, Obergrenzen, Landeplätze, Eiswand sperrt nie ein, Slow-Deckel, Sicht-Mindestwert).
5. Mess-Bot 6 Klassen über Ebenen 41–70 (Profil „direkt nach Aeryx“ und Voll-MIMO): Tode/Zeit je Ebene, Schadensquelle je Gegnerart,
   Vergleich mit den geliehenen Gegnern (probe-t4a). Werte nur innerhalb der Bänder anpassen, Kurve nicht (T7).
6. Leistung B5–B7 mit 40 eigenen Gegnern + vollen Bodenzonen (Median, getrimmtes Mittel, längstes Bild, Formen-Bilder 0× neu). Vorher
   fragen: League und Epic zu, Discord nur im Leerlauf; CPU-Last nennen, über ~15 % melden statt messen.
7. Bilder nach Ausgaben/turm-t3/: b5-, b6-, b7-kontaktbogen (1:1 + 3× + Kampfszene 16:9 mit 40 Gegnern), dazu Tarnung im Dunkeln,
   Eiswand, wachsende Lache. Selbst ansehen, bevor du berichtest.

Tests: enemies, tower, obstacles, worlds, polish, game, patchnotes, i18n. Speicherformat bleibt 21 (speicher-waechter bestätigt).

Nicht in Teil 2: B8–B10 (Teil 3, dazu N5 Geschütz-Prop, N6 Rotation), eigene Bosse (T4).

Team:
- Hauptsitzung (Projektleitung): Fundamente N3/N4/N7, N1-Erweiterung, Gegnerlogik, Messung, Zusammenfassung, Commit.
- daten-designer: Gegner-Datenobjekte B5–B7, Zusammenstellung je Ebene.
- art-director: Figuren vor dem Bau beschreiben, danach Kontaktbögen; Muss-Funde beheben.
- boss-designer: passen die Gegner zu Umbrakhal, Isvaldra, Morbarg (keine Mechanik vorwegnehmen, die der Boss als Signatur braucht)? Nur Vorschläge.
- balance-analyst: Sicht-Mindestwert, Slow-Deckel, Bot-Auswertung, Fluchtweg-Rechnung.
- code-pruefer: jede Code-Änderung (Pool, keine Allokation im Loop, kein DOM im Loop).
- speicher-waechter: bestätigt Format 21.
- redakteur: Umbenennung Punkt 0, Namen B5–B7 (Vorschläge), Patchnotes wortgleich CHANGELOG.md + patchnotes.js.
- tester: -Only enemies,tower,obstacles,worlds,polish,game,patchnotes,i18n.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie %APPDATA%\MIMO. Test-Spielstand Platz 3 nicht überschreiben. Kein Release, kein Tag.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T3 Teil 2: eigene Gegner Schatten, Eis, Gift; neue Gegnernamen",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest Ebenen 1–70, dann T3 Teil 3 = B8–B10). Bericht: Tabelle Fall → erwartet →
Ergebnis, Gegnerliste mit Werten, Bot- und Leistungswerte, Bildpfade, Namensliste B5–B7 zur Entscheidung, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Prompt Etappe T2 Teil 4b – Messung nachholen + Aufräumen

```
Lies docs/uebergabe.md (nur den obersten Abschnitt).

Discord, League und Epic sind geschlossen (prüfe kurz die CPU-Last; über ~15 % bitte melden statt messen).

1. Punkte 4–6 aus T2 Teil 4b nachholen, in Einzelteilen mit Zeitgrenze wie in 4a: Mess-Bot 6 Klassen über B9 und B10 (niemand steckt fest,
   nichts im Graben/Abgrund, längste Verdeckung ≤ 6 s, Kills plausibel gegenüber B6–B8); Leistung je Raum mit 40 Gegnern inkl. aller Effekte
   (Median, getrimmtes Mittel, längstes Bild), dazu B10 während Bruch/Drift und B9 mit A+B+C + 1 Querkolben; Vorbacken je Raum (ms, 0×
   Neubacken im ersten Bild); Speicher je Raum + Gelände-Cache. Im selben Lauf einmal 0.5.1 Hauptspiel als Vergleich.
2. Danach alle Leistungstests einmal: -Only tower,obstacles,worlds.
3. Entscheidungen Nutzer: B3-Engstelle 196 px bleibt (Grenze ≥ 180 px wie in allen Räumen – Ausnahme im Test als feste Regel umformulieren);
   B9-Regel „A+B+C ⇒ höchstens 1 Querkolben“ in docs/turm.md 6e als Pflicht für T4 eintragen.
4. docs/turm.md: alte Boss-Liste um Zeile 415 auf die neuen Beinamen aus 6e angleichen. Die T4-Hinweise aus 4b (B2 Spalt ~52 px an gezeit-1/5,
   B10 Lücke Mitte–Keil 140 px, B9 Bänder halten bei Kolbenwarnung, Arme relativ zur Boss-x, Geschützsockel vs. Eckblöcke, Glimmen folgt Drift)
   als Liste in turm.md 6e „Offen für T4“ sammeln.

Kein neuer Spielinhalt, Speicherformat bleibt 21, keine Patchnotes.

Team:
- Hauptsitzung (Projektleitung): Messung, Zusammenfassung, Commit.
- balance-analyst: Bot-Auswertung B9/B10 (Verdeckung, Kills, Engstellen) – nur messen.
- tester: -Only tower,obstacles,worlds.
- redakteur: turm.md-Angleichung gegenlesen.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO. Test-Spielstand Platz 3 nicht überschreiben.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 4b: Messung B9/B10, turm.md angeglichen",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest B6–B10, dann Etappe A Teil 2). Kurzer Bericht mit Messtabelle.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Prompt Etappe T2 Teil 4a – Räume B6 Eis, B7 Gift, B8 Licht

```
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md den Abschnitt „Etappe T2 Teil 3c – fertig“.
Gezielt: docs/turm.md (Tabelle Bereiche B6–B8, Zeile „Je Bereich“, 6e Bossarenen), docs/turm-bosse-ideen.md (B6–B8, Anmerkungen oben),
js/data/towerRooms.js (Aufbau B1–B5 als Vorlage), js/data/terrain.js, js/world/roomPainter.js (nur was du brauchst), der Test mit der
Farbregel für Setzstücke, docs/art-direction.md (Farbrollen, Warnungen, Abschnitt 15).

Nutzer (18.12.2026): Spieltest B1–B5 „passt alles“. Jetzt B6–B8 vollständig bauen – Räume UND lebendiger Look in einem Schritt, nur
über Daten, ein Maler, ein Audiosystem, kein zweites System.

0. Farbregel für Setzstücke umbauen (nicht einfach lockern). Ziel: Setzstücke sichtbar, aber nie mit Hindernissen verwechselbar.
   - Große Flächen eines Setzstücks bleiben dunkler als die Hindernis-Oberseiten (Regel bleibt dafür bestehen).
   - Kleine Glanzpunkte dürfen heller sein (Kupferglanz, Kerzenflamme, Muschelschimmer, Metallgriff, Eissplitter): höchstens ~15 %
     der Fläche eines Setzstücks, nie heller als Warnungen und nie in Warnfarben. Test entsprechend umbauen (Fläche vs. Glanzpunkte).
   - Setzstücke haben nie Schlagschatten, Höhe oder kräftige Kontur – das bleibt den Hindernissen (Test prüft das).
   - Setzstücke ca. 1,3–1,5× größer, gern dichter am Rand; Mitte bleibt ruhig, nie in Durchgängen.
   - Boden-Embleme/Symbole (Blitz-Sechseck B4, Wellen B2, Mond B5 usw.) deutlich zurücknehmen oder durch Gebrauchsspuren ersetzen
     (Brandflecken, Pfützenränder, Kabel, Kratzer). IDs für T4 bleiben erhalten.
   - Feste Hindernisse müssen sofort als Hindernis lesbar sein: B4-Spulen wieder etwas heller/kontrastreicher (Kupfer bleibt).
   - Auf B1–B5 nur diese Regel nachziehen (art-director-Kann-Punkte: mehr/hellere Setzstücke B2/B4, Spitzhacken-Griff B3), keine neue
     Runde an den Räumen. Vorher/nachher-Bild je Bereich.
1. Räume B6 Eis, B7 Gift, B8 Licht nach docs/turm.md: je 3 Raumvarianten + Bossarena, mit IDs für T4 (Andockpunkte aus den Boss-Ideen:
   B6 Thronplattform + Eisblöcke am Rand als Deckung; B7 Becken mit Brücken, Pfützen, die sich später füllen können, Pilzgarten-Plätze;
   B8 Rundhalle mit 4 Stelen-/Altar-Plätzen, Weg für den wandernden Lichtkegel). Durchgänge ≥ 180 px, Erreichbarkeit inkl. Radius 12,
   keine langen Sichtblockaden (Ziel wie Wurzelwall: ≤ 6 s).
   Farbregeln: B6 Eis ≠ Eisreich-Welt (dunkler, drinnen); B7 Gift-Grün dunkel (≤ 40 %) – helle Limette ist das Heil-Signal; B8 Gold nur
   als dünne Linien (Legendär-Nähe), Boss-/Licht-Weiß nie wie der helle Warnrand (#fff1e0) – silberblau betonen.
2. Lebendiger Look wie 3b/3c je Raum: Hindernisse als Gegenstände (Eisblöcke mit Frostader, Fässer/Rohre, Altäre/Säulen mit Marmor),
   Setzstücke nach neuer Regel (6–12 je Raum, z. B. B6 Eiszapfen-Bruch, gefrorene Waffen, Schneewehen; B7 Pilzbüschel, umgekippte Fässer,
   Knochen, Rohrstücke; B8 Federn, umgestürzte Kerzenständer, Gebetsteppiche, Mosaik-Bruch), 2–3 Lichtinseln, dunkle Ecken,
   Bewegung (B6 Schneetreiben, Reif glitzert; B7 Sporen treiben, Pfützen blubbern; B8 Lichtstrahlen von oben, Goldstaub, Federn sinken),
   alles ruhig bei „Effekte reduzieren“. Klang Gruppe „Umgebung“: B6 Wind + Eisknacken, B7 Blubbern + Tropfen, B8 ferner Chor-Hall/Glocke
   (leise, nicht nervig).
3. Vorbacken (0× Neubacken im ersten Bild), Speicher je Raum nennen.
4. Mess-Bot 6 Klassen über B6–B8 (niemand steckt fest, nichts im Graben), Kills im Vergleich zu B1–B5 plausibel.
5. Leistung je Raum mit 40 Gegnern inkl. aller Effekte, Messung in Einzelteilen mit Zeitgrenze. VOR der Messung League, Epic, Discord u. ä.
   schließen lassen (frag mich, wenn sie laufen) – dann auch den roten tower-Leistungstest wiederholen.
6. Bilder nach Ausgaben/turm-t2/: t4a-b6…b8 Kontaktbogen (16:9, ≥ 960×540, 1:1-Ausschnitte), je Bereich eine kurze Bildfolge, dazu
   t4a-regel-b1…b5-vorher-nachher. Selbst ansehen, bevor du berichtest.

Tests: tower, obstacles, polish, game, patchnotes; Speicherformat bleibt 21.

Nicht in 4a: B9, B10 (Teil 4b), eigene Gegner/Bosse (T3/T4).

Team:
- Hauptsitzung (Projektleitung): Bau, Bilder, Messung, Zusammenfassung, Commit.
- art-director: zuerst die neue Setzstück-Regel (Glanzpunkte, Größe, Embleme) und Plan je Bereich B6–B8, danach jede Bildreihe;
  Muss-Funde beheben, Kann-Funde melden.
- boss-designer: Bossarenen B6–B8 – passen Andockpunkte, Deckung und Licht zu Isvaldra, Morbarg, Solvarael? Nur Vorschläge.
- daten-designer: Raumdaten, Setzstücke, Licht-, Bewegungs- und Klang-Daten B6–B8.
- balance-analyst: Durchgänge, Sichtlinien, Bot-Kurzprobe nur messen.
- code-pruefer: jede Code-Änderung (Pool, keine Allokation im Loop, Audio-Knoten wiederverwenden), auch der umgebaute Test.
- redakteur: Patchnotes nur für Spieler-Neues (wortgleich CHANGELOG.md und patchnotes.js).
- tester: -Only tower,obstacles,polish,game,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie mit %APPDATA%\MIMO. Test-Spielstand Platz 3 nicht überschreiben.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T2 Teil 4a: Räume Eis, Gift, Licht; Regel für Setzstücke",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: T2 Teil 4b = B9, B10). Bericht mit Tabelle Fall → erwartet → Ergebnis,
Leistungs- und Speicherwerten, Bildpfaden und allem, was du anders gebaut hast.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Boss-Steckbriefe freigegeben (20.12.2026)
Nutzer: „Ja, alles freigeben“. Alle 10 Steckbriefe in docs/turm-bosse-ideen.md (Runde 2 + 3, Abschnitt „Freigabe Nutzer“). Zerrovax → Vorgrath.
Für den T4-A-Prompt (Punkt 0): turm.md 6e/6k anpassen (Name Vorgrath überall, T4 in 5 Teilen A = B1+B3+B4, B = B2+B6+B7, C = B5+B8,
D = B9, E = B10), Bausteine N8–N12 aus Runde 3 in turm.md übernehmen. Offene art-director/balance-Punkte aus Runde 3 im jeweiligen Teil.

## T3 Teil 2 abgeschlossen (3595eb8 + de4202d, 20.12.2026)
Nutzer: „das passt schon so“ (kein eigener Spieltest 1–70 vor Teil 3; Mischebenen 8–9 bleiben). Offener Bot-Fund (Zeitlimit 600 s in
B6/B7, Ursache unklar) → T3 Teil 3 Punkt 0.

## Prompt Etappe T3 Teil 3 – eigene Gegner B8 Licht, B9 Maschinen, B10 Chaos

```
Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/patch-0.6-plan.md „T3 Teil 2 abgeschlossen“ und „Boss-Steckbriefe freigegeben“,
in docs/turm.md 6c (Farbregeln B8–B10), 6d (Zeilen B8–B10, Fundamente, Rollen-Bänder), in docs/turm-bosse-ideen.md nur „Freigabe Nutzer“ und
die Kurzfassungen der Steckbriefe B8 Solvarael, B9 Ferrumgor, B10 Vorgrath (damit kein Gegner eine Boss-Signatur vorwegnimmt). Gezielt:
js/data/groundZones.js (warnCaps), js/data/tower.js (zones), Gegner-Daten/enemyAI aus T3 Teil 1/2 (N1–N4, N7), js/entities/enemyVisuals.js.

Nutzer (20.12.2026): T3 Teil 2 abgenommen („passt so“). Jetzt T3 Teil 3 = eigene Gegner für B8–B10 (Ebenen 71–100) – danach hat der
ganze Turm eigene Gegner.

0. Vorweg:
   a) Hängende Gegner (Bot-Fund aus Teil 2: drei Ebenen in B6/B7 liefen ins Zeitlimit 600 s, Ursache unklar). Ursache suchen
      (Bot-Protokoll der übrigen Gegner nutzen; Verdacht: feste Gegner Kristallmutter/Sporenpilz an unerreichbarer Stelle, Eiswand,
      Gegner hinter Hindernis/Graben). Dazu eine allgemeine Sicherung für ALLE Ebenen: Ein Gegner, der > 8 s keinen Weg zum Spieler hat
      bzw. außerhalb der erreichbaren Fläche steht, wird an die nächste freie erreichbare Stelle versetzt (feste Gegner: nie an
      unerreichbarer Stelle erzeugen). Test: Ebene endet immer; Bot über B1–B10 ohne Zeitlimit-Treffer.
   b) docs/turm.md nachziehen (freigegeben 20.12.): Boss 10 heißt „Vorgrath, der Chaosfürst“ (Zerrovax überall ersetzen, auch Doku/Kommentare;
      Spieltexte nur falls schon vorhanden), T4 in 5 Teilen (A = B1+B3+B4, B = B2+B6+B7, C = B5+B8, D = B9, E = B10), Bausteine N8–N12 aus
      turm-bosse-ideen.md Runde 3 in 6d/6e übernehmen.
1. Fundamente N5 Geschütz-Prop (`static` mit Angriff, Sichtlinie nötig, zerstörbar) und N6 Rotation/Bumerang je EINMAL als Daten-Baustein
   (Ferrumgor und Solvarael/Voltharr nutzen sie in T4). N4 (Schild/Frontschild) und N7 (Portal/Platztausch) aus Teil 2 wiederverwenden.
   Neue Warnarten in warnCaps.
2. 12 Gegner nach turm.md 6d (Rollen-Bänder, je Bereich 1 Schwarm/Beschwörer, 1 Fernkampf/Unterstützer, 1 Nahkampf/Tank):
   - B8 Licht: Lichtwächter (Frontschild + Stoß), Himmelskrieger (Speerlinie + Schritt-Teleport – EIN Schritt; Solvaraels Lichtschritt
     ist die 3er-Reihe), Gefallener Engel (drehender Strahl über N6, langsam, höchstens 2 gleichzeitig), Seraphkugel (Schildblase für
     Verbündete). Farben: Gold nur als dünne Linien; Kern nie reinweiß (Warn-Innenrand #fff1e0); Silberblau ist Solvaraels Kegel – Gegner
     anders. Schildblase klar anders als Heil-Signal.
   - B9 Maschinen: Kampfroboter (Salve mit Laserpunkt), Geschützturm (N5, fest, 2er-Salve, zerstörbar, nie an unerreichbarer Stelle),
     Sägewächter (Säge + Ansturm), Minendrohne (Minen; Minen zählen in eine Obergrenze, 1 s scharf-Warnung). Messing #8a7a3e, kein Kupfer;
     Plasma #8fe8ff mit Abstand zum Verbündeten-Ring #7ad7ff.
   - B10 Chaos: Wechselbalg (wechselt Element je Angriff, Farbwechsel kündigt an – NICHT als längs geteilte Zweifarb-Figur, das ist Vorgrath),
     Risswandler (Platztausch über N7, Mindestabstand/Ankündigung wie Portale), Dimensionssplitter (Teilung, Gesamtzahl gedeckelt),
     Verderbter (Tank mit eingebauter Entfesselt-Eigenschaft). Kein Gold, kein Orange außer Warnung.
   - Eliten/Mini-Bosse bleiben geliehen. Geliehene Gegner in tower.js zones für B8–B10 ersetzen; Boss-Ebenen 80/90/100 ohne Signatur-Gegner.
3. Aussehen mit Kontrast zum jeweiligen Boden von Anfang an (helle Kontur/Unterschatten, Silhouette zeigt Rolle), art-director beschreibt
   jede Figur vor dem Bau.
4. Fairness: Vorwarnung ≥ 1 s, Fluchtweg rechnerisch (auch mit Slow-Deckel), Strahl-Drehtempo am Rand erreichbar, Pool-/Warn-Obergrenzen.
   tests/enemies.test.html erweitern (Daten, Bänder, Vorwarnzeiten, Obergrenzen, Landeplätze, Geschütz/Minen nie unerreichbar, Teilungs-Deckel).
5. Mess-Bot 6 Klassen über Ebenen 71–100 (Profil „direkt nach Aeryx“ und Voll-MIMO) + einmal B1–B10 komplett mit Voll-MIMO (Zeitlimit-Treffer
   = 0, siehe 0a). Vergleich mit geliehenen Gegnern. Werte nur innerhalb der Bänder, Kurve nicht (T7).
6. Leistung B8–B10 mit 40 Gegnern + vollen Bodenzonen. Vorher fragen (League/Epic zu, Discord Leerlauf, kein Bot/keine Testseite parallel,
   CPU-Last nennen, über ~15 % melden statt messen).
7. Bilder nach Ausgaben/turm-t3/: b8-, b9-, b10-kontaktbogen (1:1 + 3× + Kampfszene 16:9 mit 40 Gegnern), dazu drehender Strahl, Geschütze +
   Minen, Teilung im Gewimmel. Selbst ansehen, bevor du berichtest. Namen: redakteur schlägt gleich nach den bekannten Regeln vor
   (kein „Geist“, keine Vorsilbe öfter als zweimal), Liste zur Entscheidung im Bericht.

Tests: enemies, tower, obstacles, worlds, polish, game, i18n, patchnotes. Speicherformat bleibt 21 (speicher-waechter bestätigt).

Nicht in Teil 3: eigene Bosse (T4), Eliten/Mini-Bosse (T4), Loot/Siegel/Shop (T5/T6).

Team:
- Hauptsitzung (Projektleitung): Punkt 0, Fundamente N5/N6, Gegnerlogik, Messung, Zusammenfassung, Commit.
- daten-designer: Gegner-Datenobjekte B8–B10, Zusammenstellung je Ebene.
- art-director: Figuren vor dem Bau, Kontaktbögen, Farbregeln B8–B10; Muss-Funde beheben.
- boss-designer: prüft Abgrenzung zu Solvarael, Ferrumgor, Vorgrath (keine Signatur vorweggenommen). Nur Vorschläge.
- balance-analyst: Bot-Auswertung 71–100, Strahl-/Fluchtweg-Rechnung, Teilungs- und Minen-Deckel.
- code-pruefer: jede Code-Änderung (Pool, keine Allokation/kein DOM im Loop), Versetz-Sicherung aus 0a.
- speicher-waechter: bestätigt Format 21.
- redakteur: Namen B8–B10 (Vorschläge), Vorgrath in Doku, Patchnotes wortgleich CHANGELOG.md + patchnotes.js.
- tester: -Only enemies,tower,obstacles,worlds,polish,game,i18n,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: patch/0.6 nur über „MIMO 0.6 Test“ (--profil), nie %APPDATA%\MIMO. Test-Spielstand Platz 3 nicht überschreiben. Kein Release, kein Tag.

Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T3 Teil 3: eigene Gegner Licht, Maschinen, Chaos; hängende Gegner",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: T4 Teil A = Pyrkarun, Torgrund, Voltharr). Bericht: Tabelle Fall → erwartet →
Ergebnis, Ursache der hängenden Gegner, Gegnerliste mit Werten, Bot- und Leistungswerte, Bildpfade, Namensliste B8–B10, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Spieltest T3 (Ebenen 1–100) – Nutzer, 22.12.2026
- „Spieltest fertig“ → T3 abgenommen, mit drei Funden:
  1. **Mauszeiger ab Ebene 71 nicht zu sehen** (B8 Licht hell). Ursache: `#game { cursor: crosshair }` (css/style.css:12) = dünnes
     System-Fadenkreuz ohne Rand. → eigenes Zielkreuz (zweifarbig mit dunklem Rand) + Einstellung Farbe/Größe, ganzes Spiel.
  2. **B6 Frost braucht „so etwas wie Eisberge“** – heute nur kleine Eisblöcke (×0,75). → große Eisberge als Hindernisse (nur Daten/Maler).
  3. **B10 „Saal der Risse“ soll gefährlicher werden, z. B. Boss-Arena bricht langsam weg.** Steckbrief Vorgrath hat Bruch erst ab 50 %
     + Rissregen (Ringe stürzen kurz ein). → Steckbrief um dauerhaftes Abbröckeln ergänzen; Ebenen 91–99 mit bröckelnden Kanten.
     Braucht Baustein 3 (Gelände-Befehle + Warnung + Auswurf) aus T4 A → Bau in T4 E (Vorgrath) bzw. Ebenen 91–99 direkt nach T4 A.

## Prompt Etappe T3 Nachbesserung – Zielkreuz, Eisberge, Vorgrath-Steckbrief

```
Lies docs/uebergabe.md (nur den obersten Abschnitt) und in docs/patch-0.6-plan.md „Spieltest T3 (Ebenen 1–100)“. Gezielt:
css/style.css (#game cursor), Einstellungen (js/data/effects.js wie `flashes`, js/main.js), js/data/towerRooms.js (B6 frost), js/world/roomPainter.js (ice),
docs/turm-bosse-ideen.md nur „Steckbrief B10 Vorgrath“.

Nutzer (22.12.2026): Spieltest Ebenen 1–100 fertig, T3 abgenommen. Drei Funde – 1 und 2 jetzt bauen, 3 nur planen.

1. Zielkreuz (ganzes Spiel, nicht nur Turm): Ab Ebene 71 (B8 hell) sieht man den Mauszeiger nicht. Ursache: `#game { cursor: crosshair }`
   (System-Fadenkreuz, dünn, ohne Rand). Neu: eigenes Zielkreuz als CSS-Cursor (SVG/PNG als data-URL, Hotspot Mitte) – KEIN Zeichnen im
   Canvas (Eingabeverzögerung, Game Loop unberührt). Immer zweifarbig: helle Farbe + dunkler Rand 1,5–2 px, damit es auf jedem Boden lesbar
   ist. Einstellung „Zielkreuz“: Farbe (Weiß [Standard], Gelb, Cyan, Grün, Magenta – keine Warnfarbe Rot/Orange) und Größe (Normal/Groß).
   Nur bei Ereignissen setzen (Einstellung ändern, Start), Menüs behalten ihren Zeiger. Texte über G.t (de.js). Speichern im
   Einstellungs-Slice; fehlender Wert = Standard (speicher-waechter: Format 21 bleibt oder Migration). art-director: Form + Farben prüfen
   auf allen Böden (Hauptwelten + B1–B10). Bild: Zielkreuz je Farbe auf B5 (dunkel), B6, B8 (hell), Vulkan – 1:1-Ausschnitte.
2. Eisberge B6 frost (Ebenen 51–60): Die Räume haben nur kleine Eisblöcke. Neu: 2–4 große Eisberge je Raum (Polygon, deutlich größer als
   die Blöcke, facettiert mit heller Kante/Glanz nach Setzstück-Regel, dunklerer Fuß/Wasserlinie), fest (blockt Laufen + Geschosse) – nur
   Daten + Maler, kein neues System. Regeln bleiben: Erreichbarkeit (auch r 12), Gänge ≥ 180 px, Verdeckung beobachten (Bot-Probe 6 Klassen
   wie in T2: blockiert ≤ 1 s, längste Verdeckung ≤ 6 s), Bossarena-Andockpunkte für Isvaldra (T4 B) NICHT verschieben. Vorgebacken,
   Leistung wie vorher. Bilder: B6-Kontaktbogen vorher/nachher.
3. Nur planen, nicht bauen – B10 gefährlicher („Boss-Arena bricht langsam weg“): boss-designer ergänzt den Steckbrief Vorgrath um ein
   dauerhaftes Abbröckeln (z. B. ab Phase 2 alle ~20 s bricht ein äußeres Randstück mit Warnung ≥ 2 s weg und bleibt Abgrund; Kern
   bleibt immer; Fluchtweg/Flood-Fill auch im kleinsten Zustand; Auswurf), passend zu Bruch ab 50 % und Rissregen. Dazu Vorschlag für die
   Ebenen 91–99: bröckelnde Kanten im Raum (wenige Stücke, Warnung, Obergrenze, nie Weg abschneiden), Steigerung 91 → 99. Beides nutzt
   Baustein 3 (Gelände-Befehle) aus T4 A → in docs/turm.md 6e eintragen: Ebenen 91–99 direkt nach T4 A, Vorgrath in T4 E.
   balance-analyst rechnet Fluchtwege. Nutzer entscheidet nach dem Bericht.

Tests: controls, title (Zielkreuz), tower, obstacles, polish, game, i18n, patchnotes, save. Patchnotes: Zielkreuz (Neu bzw.
Verbesserungen), Eisberge (Verbesserungen) – wortgleich CHANGELOG.md + patchnotes.js.

Team:
- Hauptsitzung: Zielkreuz + Einstellung, Commit.
- daten-designer: Eisberge in towerRooms.js (B6).
- art-director: Zielkreuz-Form/Farben, Eisberge, Bilder prüfen; Muss beheben.
- boss-designer: Punkt 3 (nur Vorschlag).
- balance-analyst: Fluchtwege Punkt 3, Verdeckung Eisberge.
- code-pruefer: jede Code-Änderung (kein DOM im Loop).
- speicher-waechter: Einstellungsfeld Zielkreuz.
- redakteur: Texte (G.t, Deutsch), Patchnotes.
- tester: -Only controls,title,tower,obstacles,polish,game,i18n,patchnotes,save (nur vorhandene Seiten).
- Kein Agent ruft publish.ps1 auf.

Sicherheit: nur „MIMO 0.6 Test“ (--profil), Platz 3 nicht überschreiben. Kein Release, kein Tag.
Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T3: Zielkreuz einstellbar, Eisberge in B6, Plan B10 gefährlicher",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: T4 Teil A). Bericht: Fall → erwartet → Ergebnis, Bildpfade, Vorschlag Punkt 3.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## T3 Nachbesserung gebaut (b27b238, 22.12.2026) – Entscheidungen
- Zielkreuz 40/56 px, Farben/Größe, 237/237 grün → ok (Nutzer testet im Profil).
- Eisberge: wegen 6-s-Verdeckung nur 140–250 px → wirken im Bild wie helle Edelsteine, nicht wie Eisberge. Entscheidung Nutzer
  (22.12.): große Eisberg-Formationen am Raumrand/in den Ecken (verdecken nichts), Mitte bleibt; weißen Kern abdunkeln → T4 A Teil 1 Punkt 0.
- B10-Zerfall (turm.md 6e): Rausstoßen kostet Leben wie vorgeschlagen (Vorgrath 6 %, Ebenen 91–99 4 → 7 %), **ein Wert, keine
  Extra-Strafe**, Zerfall **ab Ebene 91** (1 Stück). Bau: Ebenen 91–99 als kleiner Teil direkt nach T4 A, Vorgrath in T4 E.
- T4 A geteilt: **A1** = Boss-Bausteine + Pyrkarun (B1 ist der größte), **A2** = Torgrund + Voltharr + eigene Eliten/Mini-Bosse B1/B3/B4
  (Vorschläge boss-designer aus A1). Danach Zerfall 91–99, dann T4 B.

## Prompt Etappe T4 Teil A1 – Boss-Bausteine + Pyrkarun (B1)

```
Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/patch-0.6-plan.md „T3 Nachbesserung gebaut … Entscheidungen“, in docs/turm.md
6e (Boss-Regeln, B10-Zerfall, „Pflicht/Offen für T4“) und 6b (Boss-Leben Ebene 10), in docs/turm-bosse-ideen.md „Gemeinsame Regeln“
(Phasenauftritt, Gelände-Befehle, Kombo-Takt, Schaden grob), „Steckbrief B1 Pyrkarun“, „Freigabe Nutzer“. Gezielt: Phasen-System und
Muster von Aeryx (js/data/mapPatterns.js, Boss-Logik), js/systems/obstacles.js (add/remove/move, onChange), js/data/towerRooms.js
(Bossarena schmiede, basaltinsel-1..8), js/data/groundZones.js (warnCaps), js/data/tower.js (geliehener Boss Ebene 10).

Nutzer (22.12.2026): T3 abgenommen. Entscheidungen: Eisberge an den Rand, B10-Zerfall wie im Plan (ein Wert, ab 91). Jetzt T4 = eigene
Bosse. Teil A ist geteilt: A1 (dieser Prompt) = gemeinsame Boss-Bausteine + Pyrkarun; A2 = Torgrund + Voltharr + Eliten/Mini-Bosse B1/B3/B4.

0. Vorweg – Eisberge B6 (Entscheidung Nutzer): Die Berge in der Mitte bleiben wie in b27b238. Dazu je Raum 2–3 GROSSE Eisberg-Formationen
   am Raumrand bzw. in den Ecken (aus der Wand wachsend, ca. 400–700 px, facettiert, Schneekappe, Wasserlinie), nur Daten + Maler. Weißen
   Kern aller Eisberge abdunkeln (bläulich-weiß, nie reinweiß – Abstand zu hellen Warnflächen). Regeln: Erreichbarkeit (r 12), Gänge
   ≥ 180 px, Sichtprobe 6 Klassen ≤ 6 s / blockiert ≤ 1 s, Spawnring und Isvaldra-Andockpunkte unberührt. art-director prüft diesmal die
   Endfassung. Bild: b6-eisberge-rand-vorher-nachher.png (16:9 + 1:1).
1. Gemeinsame Boss-Bausteine (je EINMAL, datengetrieben, für alle 10 Bosse; Doku technik.md Abschnitt 3):
   B1 Phasenauftritt (Stopp 1,5 s unverwundbar, Warnflächen gelöscht, Kamera, Ruftext über G.t, Phasenmarke im Lebensbalken, 1,0 s Ruhe).
   B2 Kombo-Ketten als Daten (Schritte, Abstände ≥ 0,4 s, spätere Schritte verdecken die Fluchtzone des vorigen nicht).
   B3 Gelände-Befehle remove/convert/add mit Warnung (≥ 1,2 s, Warnform größer als Wirkform) + Auswurf (Flood-Fill zum nächsten freien
      erreichbaren Punkt, schadlos) – so gebaut, dass der B10-Zerfall (`crumble`, Auswurf mit Lebensverlust) später nur Daten braucht.
      Teil-Neubacken nur im Bereich, höchstens 1× je 0,25 s.
   B4 Flug/Sprung mit Landeschatten (Schatten folgt, friert ein; im Flug Schadensabzug laut Steckbrief, nie unverwundbar).
   B5 Rammen → Betäubung + offenes Schadensfenster.
   Kartenweites Muster über mapPatterns.js wie bei Aeryx (Muster-Maske, Sicherheitsflächen aus Andockpunkten).
   Eigene Bosse wie geliehene: keine Trophäe, Kategorie 'tower', Belohnung/Unikat erst T5/T6.
2. Pyrkarun, der Aschedrache (Ebene 10, Arena schmiede) GENAU nach Steckbrief: Aussehen je Phase (kein Orange am Körper), Signatur
   Schmelzzyklus (Amboss → Lava → Basaltblock → Schutt → Amboss), alle 8 Manöver, Kombos K1–K4, Muster Lavaflut mit 8 Basaltinseln + Mitte,
   Phasen 100/60/25, Raum-Regeln (Achsenlücken immer frei), Nekromant: Diener meiden Warnflächen + Bossschaden auf Diener ×0,5.
   Werte (Leben aus 6b, Schaden leicht/mittel/schwer) vom balance-analyst. Abweichungen vom Steckbrief nur mit Begründung im Bericht.
3. Fairness als Test (tests/enemies.test.html bzw. tower): jede Warnung ≥ 1 s, Fluchtweg je Manöver gegen 95 px/s (langsamste Klasse mit
   Slow-Deckel), Lavaflut-Rastertest, Kombo-Abstände, Erreichbarkeit in jedem Zustand des Schmelzzyklus, Warn-/Zonen-Obergrenzen.
4. Bot: 6 Klassen gegen Pyrkarun (Profil C „direkt nach Aeryx“ und E Voll-MIMO), Vergleich mit dem geliehenen Boss auf Ebene 10:
   Kampfdauer, Siege, Schadensquellen, Tode je Manöver, Block-Konter genutzt. Ziel: fordernd, aber kein Manöver mit > 40 % der Tode.
5. Leistung Bossarena (Phase 3, Lavaflut + volle Zonen + Gelände-Wechsel): Median/getrimmt gegen 0.5.1. Vorher fragen (League/Epic zu,
   Discord ganz zu, kein Bot/Test parallel, CPU > 15 % nur melden).
6. boss-designer: prüft den gebauten Pyrkarun auf „wild genug“ und fair (Bilder/Bildfolge) UND schreibt Vorschläge für eigene Elite +
   Mini-Boss je Bereich B1, B3, B4 (Rollen-Band 6d, keine Boss-Signatur vorwegnehmen; Hinweis: geliehene Elite Todesritter macht bei
   Profil C 58–78 % des Schadens in B8 – keine Elite darf so dominieren). Nur Vorschläge, Bau in A2.
7. Bilder nach Ausgaben/turm-t4/: pyrkarun-phasen (3 Phasen 1:1), Bildfolge Schmelzzyklus, Lavaflut mit Inseln, Kombo K3. Selbst ansehen.

Tests: enemies, tower, obstacles, worlds, polish, game, i18n, patchnotes. Speicherformat bleibt 21 (speicher-waechter bestätigt).
Patchnotes: Pyrkarun (Neu), Eisberge-Zeile anpassen – wortgleich CHANGELOG.md + patchnotes.js.

Nicht in A1: Torgrund, Voltharr, Eliten/Mini-Bosse (A2), Zerfall 91–99 (eigener Teil nach A), Loot/Unikate (T5/T6), Kurve (T7).

Team:
- Hauptsitzung (Projektleitung): Bausteine B1–B5, Boss-Logik Pyrkarun, Messung, Commit.
- daten-designer: Pyrkarun-Daten (Manöver, Kombos, Phasen), Eisberge am Rand (towerRooms.js).
- boss-designer: Punkt 6 (nur Vorschläge).
- art-director: Pyrkarun vor dem Bau beschreiben + Bilder prüfen, Eisberge-Endfassung; Muss beheben.
- balance-analyst: Boss-Werte, Fluchtwege, Bot-Auswertung.
- code-pruefer: jede Code-Änderung (Pool, keine Allokation/kein DOM im Loop, Teil-Neubacken).
- speicher-waechter: bestätigt Format 21.
- redakteur: Ruftexte (G.t, Deutsch), Patchnotes.
- tester: -Only enemies,tower,obstacles,worlds,polish,game,i18n,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: nur „MIMO 0.6 Test“ (--profil), Platz 3 nicht überschreiben. Kein Release, kein Tag.
Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T4 Teil A1: Boss-Bausteine, Pyrkarun, Eisberge am Rand",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest Pyrkarun, dann T4 A2). Bericht: Fall → erwartet → Ergebnis,
Bausteine mit Daten-Schnittstelle, Boss-Werte, Bot- und Leistungswerte, Bildpfade, Vorschläge Eliten/Mini-Bosse, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## T4 A1 gebaut (869c294, 22.12.2026) – Befund Berater
- Bausteine B1–B5 + Pyrkarun sauber, 380/380 + 225/225, Leistung Boss +0,1 ms. Bild Phasen geprüft = gut (Silhouette, Flügel, Kern).
- **Problem Kampfdauer:** Pyrkarun stirbt bei C in 8–27 s, bei E in 5–9 s → Phase 3/Lavaflut sieht kaum jemand. Empfehlung: Boss-Leben
  Ebene 10 ×6,0, Schaden ×1,3 statt 1,6 (erster Boss eines Hardcore-Laufs; bei 1,6 fiel C bis 24 % Leben, Überflug bis 90 % des Schadens).
  Endgültig in T7.
- **Spieltest:** Platz 3 (Magier 100, MIMO +10) tötet ihn in Sekunden → Teststand Profil C in freiem Platz anlegen (erzeugen.ps1).
- Hinweis „Lock den Drachen in den Block!“ + leichte Ansturm-Vorliebe: ja (Bot nutzt den Konter nie, Spieler finden ihn sonst nicht).
- Eliten/Mini-Bosse B1/B3/B4: frei, aber Eliten OHNE Eigennamen (treten mehrfach je Ebene auf): Brandhüter, Steinhirte, Polwächter.
  Mini-Boss-Namen bleiben, Vrenn Namenssuche nachholen.
- Eisberge am Rand: besser, wirken aber wie flache helle Glasplatten, an der Wand gerade abgeschnitten → Feinschliff A2 Punkt 0, nach Nutzerblick.

## Spieltest Pyrkarun + Eisberge (Nutzer, 22.12.2026)
- Teststand Profil C in Platz 1 (935cb11; alter Platz 1 gesichert in `Ausgaben/teststand-0.6-alles/sicherung-platz1-fuchsgeist-stufe2.mbsave`).
- **Pyrkarun: „spielt sich gut, genau richtig als ersten Boss“** → Werte ×6,0 Leben / ×1,3 Schaden bleiben bis T7.
- **Eisberge am Rand: passen** → kein Feinschliff, bleiben wie in 869c294.
- Entscheidung Berater: Teil A2 wird geteilt, damit eine Sitzung nicht zu groß wird:
  A2 = Torgrund (B3) + Voltharr (B4) · A3 = Eliten + Mini-Bosse B1/B3/B4 + Todesritter im Turm.
- Todesritter steht auch in 5 Hauptwelten (`worlds.js`) → Nachziehen NUR für den Turm (Turm-Variante bzw. Turm-Werte), Hauptwelten unverändert.

## Prompt Etappe T4 Teil A2 – Torgrund (B3) + Voltharr (B4)

```
Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/patch-0.6-plan.md „Spieltest Pyrkarun + Eisberge“ und „T4 A1 gebaut …
Befund Berater“, in docs/turm.md 6e (Boss-Regeln, „Pflicht/Offen für T4“) und 6b (Boss-Leben Ebene 30/40), in docs/turm-bosse-ideen.md
„Gemeinsame Regeln“, „Steckbrief B3 Torgrund“, „Steckbrief B4 Voltharr“, „Datenformat Manöver als Daten“. Gezielt: js/data/bosses.js
(rules, maneuvers, chains, defs von Pyrkarun als Vorbild), bossKit.js, bossVisuals.js, js/data/mapPatterns.js, js/data/towerRooms.js
(Arenen plateau, gitterpodest), js/data/tower.js (geliehene Bosse Ebene 30/40).

Nutzer (22.12.2026): Spieltest Pyrkarun „genau richtig als erster Boss“, Werte bleiben bis T7. Eisberge passen (kein Feinschliff).
A2 ist geteilt: A2 (dieser Prompt) = Torgrund + Voltharr; A3 = Eliten + Mini-Bosse B1/B3/B4 + Todesritter.

0. Vorweg: offene Kann-Punkte des code-pruefers aus A1 (869c294/f95f1fd), falls klein; sonst nur auflisten.
1. Torgrund, der Erdtitan (Ebene 30, Arena plateau) GENAU nach Steckbrief: Aussehen aus Brocken + 7 Smaragd-Kristallen je Phase
   (Restzeit des Kern-Fensters an den erlöschenden Kristallen ablesbar), Signatur Panzer −70 % / Kern-Fenster 4,0 s nach jedem Beben
   (4,5 s nach Rolle, 5,0 s in Phase 3) als ZUSTAND für alle Quellen, alle 7 Manöver, Kombos K1–K3, Muster Doppelbeben, Phasen
   100/60/30. Raum: Säulenwurf entfernt innere Säulen (remove), Erdspalt → Abgrund (convert), Sockel verschluckt, Trümmer max. 6 / 12 s,
   nie verschieben, Auswurf ≤ 100 px, Rollbahnen und Mittelbrücke 340 px immer frei. Erreichbarkeit in jedem Zustand (3 Plateaus).
   Neue Bausteine nur, wenn die A1-Bausteine nicht reichen (Verwundbarkeitsfenster als kleiner Zustand im Boss-Baukasten, nicht
   im Boss-Code) – dann einmal und datengetrieben, Doku technik.md Abschnitt 3.
2. Voltharr, der Donnergott (Ebene 40, Arena gitterpodest) GENAU nach Steckbrief: Aussehen je Phase (kein Gold/Orange, keine großen
   Flügel), Signatur Taktschlag 0,6 s (alle Warnzeiten Vielfache) + Spulennetz, ohne Ton lesbar (Bodenring, pulsierende Spulen, Umhang),
   alle 7 Manöver, Kombos K1–K3, Muster Gewitterrad (12 Keile, Mitte r 220 sicher; Phase 3 schneller), Phasen 100/60/25. Raum:
   Überladung zerstört in Phase 3 bis zu 2 Spulen (Brandfleck), Mitte r 520 frei, Gänge ≥ 240. Im Flug −50 % Schaden, nie unverwundbar.
   Takt-Zähler als Teil des Boss-Baukastens (später für andere Bosse nutzbar).
3. Werte (balance-analyst): Leben aus 6b mit demselben Ansatz wie Pyrkarun (Grundfaktor, Kampfdauer), Schaden leicht/mittel/schwer.
   Ziel Bot: Profil C Kampfdauer Median ca. 60–100 s, alle Phasen erreicht, geringstes Leben möglichst ≥ 20 %, kein Manöver > 40 % der
   Tode, Krieger beim Donnerklatsch (146/180) gesondert prüfen. Für Ebene 30/40 passendes Profil vorschlagen (C reicht oder C+?),
   begründen. Bot nutzt die Kern-Fenster / Überladungs-Fenster mit; Anteil Schaden im Fenster melden.
4. Fairness als Test (enemies/tower): jede Warnung ≥ 1 s (Voltharr: Vielfache des Takts), Fluchtweg je Manöver gegen 95 px/s,
   Rastertest Doppelbeben und Gewitterrad, Kombo-Abstände ≥ 0,4 s, Erreichbarkeit nach jedem Gelände-Befehl, Warn-/Zonen-Obergrenzen.
5. Leistung je Bossarena in Phase 3 (Torgrund: Doppelbeben + Erdspalt + Trümmer; Voltharr: Gewitterrad + Kettenschwung): Median/
   getrimmt gegen 0.5.1. Vorher fragen (League/Epic zu, Discord ganz zu, kein Bot/Test parallel, CPU > 15 % nur melden).
6. boss-designer prüft beide gebauten Bosse auf „wild genug“ und fair (Bilder). art-director prüft Aussehen/Lesbarkeit vor dem Bau
   (Beschreibung) und an den Bildern; Muss beheben.
7. Spieltest-Weg (nur Vorschlag, NICHT bauen): Wie kann ich Torgrund und Voltharr im Testprofil direkt spielen, ohne 30/40 Ebenen zu
   laufen? Nur für „MIMO 0.6 Test“, nie für Spieler sichtbar, kein zweites System (z. B. Teststand per erzeugen.ps1 mit Turm-Fortschritt?).
   Mit Aufwand und Risiko im Bericht.
8. Bilder nach Ausgaben/turm-t4/: torgrund-phasen, voltharr-phasen (je 3 Phasen 1:1), Doppelbeben mit Plateaus, Gewitterrad,
   Kern-Fenster (Kristalle erlöschen). Selbst ansehen (16:9 ≥ 960×540 bzw. 1:1-Ausschnitte).

Tests: enemies, tower, obstacles, worlds, polish, game, i18n, patchnotes. Speicherformat bleibt 21 (speicher-waechter bestätigt).
Patchnotes: Torgrund und Voltharr (Neu), ohne Zahlenwerte (ändern sich in T7) – wortgleich CHANGELOG.md + patchnotes.js.

Nicht in A2: Eliten/Mini-Bosse + Todesritter (A3), Zerfall 91–99 (eigener Teil), Loot/Unikate/Titel (T5/T6), Kurve (T7).

Team:
- Hauptsitzung (Projektleitung): Boss-Logik Torgrund/Voltharr, ggf. Baustein-Erweiterung, Messung, Commit.
- daten-designer: Manöver, Kombos, Phasen, Muster beider Bosse in bosses.js / mapPatterns.js.
- boss-designer: Punkt 6 (nur Prüfung/Vorschläge).
- art-director: Aussehen vorab beschreiben + Bilder prüfen; Muss beheben.
- balance-analyst: Punkt 3, Fluchtwege, Bot-Auswertung.
- code-pruefer: jede Code-Änderung (Pool, keine Allokation/kein DOM im Loop, Teil-Neubacken ≤ 1× je 0,25 s).
- speicher-waechter: bestätigt Format 21.
- redakteur: Ruftexte (G.t, Deutsch), Patchnotes.
- tester: -Only enemies,tower,obstacles,worlds,polish,game,i18n,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: nur „MIMO 0.6 Test“ (--profil), Platz 1 (Teststand C) und Platz 3 nicht überschreiben. Kein Release, kein Tag.
Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T4 Teil A2: Torgrund und Voltharr",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest, dann T4 A3). Bericht: Fall → erwartet → Ergebnis, neue
Bausteine mit Daten-Schnittstelle, Boss-Werte, Bot- und Leistungswerte, Bildpfade, Spieltest-Weg, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## T4 A2 gebaut (d0ca33c, 22.12.2026) – Befund Berater
- Torgrund gut: Kern-Fenster ablesbar (Kristalle + Bodenring), 60 % des Schadens im Fenster = Signatur greift. Median 82 s, 17/18.
  Magier-Bot 6–29 % Leben → im Spieltest beobachten.
- **Voltharr Aussehen schwach** (Bild voltharr-phasen): wirkt wie blauer Klotz mit zwei Rechtecken; Hörner, Helm, Hammer mit Stiel nicht
  erkennbar, Phase 1/2 kaum unterscheidbar. Neben Pyrkarun/Torgrund klar schwächer → Nachbesserung Silhouette (Blitzhörner groß genug,
  Hammer als Kopf + Stiel, Kopf/Helm sichtbar, Phase 2 zweiter Hammer schwebend erkennbar).
- **Voltharr Kampf:** Fenster-Anteil 0–10 %, Schaden kommt v. a. von normalen Gegnern → Boss selbst eher zahm; im Spieltest prüfen.
- Gewitterrad lesbar (B-Einschlag mit Blitzen klar); Nummern 1/2 (Soll boss-designer) mitnehmen.
- Wackelnder Turm-Test (1 von 9) muss vor Release gefunden werden: Meldung festhalten (Seed/Log), nicht wegdiskutieren.
- Spieltest-Weg `-Ebene 29|39`: ja, aber Platz 1 neu erzeugen (Teststand C ist per Skript jederzeit wiederherstellbar), Platz 2/3 nicht anfassen.
- Leistungsmessung: MIMO-Testversion lief seit 18:20 und Riot-Client im Hintergrund → vorher schließen.

## T4 A2 Nachbesserung (b45fb3d, 22.12.2026) – Befund Berater
- Leistung Phase 3 gleichauf mit 0.5.1 (0,5–0,7 ms). Voltharr jetzt erkennbar (Blitzhörner, Helm mit Augen, Hämmer mit Stiel,
  Phase 2 schwebender Hammer); Hammerköpfe wirken noch etwas wie Tafeln – nur nachbessern, falls es im Spieltest stört.
- Doppelbeben mit Nummern 1/2 sehr gut lesbar. Voltharr: Begleiter 15 %, ×1,8, Fenster-Anteil ≈ 19 %; nächste Hebel laut Bericht
  (Begleiter 10 %/0 → Überladung P3 öfter → ×2,0), Warnzeiten bleiben.
- Turm-Test: 1 Fehler in 29 Läufen, jetzt mit „[Zufall N]“ + ?seed=N nachstellbar – vor Release noch einmal 20× prüfen.
- Spieltest-Weg: `Ausgaben/teststand-0.6-alles/erzeugen-profil-c.ps1 -Platz 1 -Ersetzen -Ebene 29|39`. Nächster Schritt: Spieltest
  Torgrund + Voltharr, dann Prompt T4 A3.
- Spieltest Nutzer 22.12.2026: **Torgrund spielt sich gut.** Platz 1 danach auf Ebene 39 gesetzt (Magier 90, Leben 555 – zufällig schwächer als zuvor 771).
- Spieltest Nutzer 22.12.2026: **Voltharr „alles geil“** → Torgrund + Voltharr abgenommen, Werte bleiben bis T7.

## Prompt Etappe T4 Teil A3 – Eliten + Mini-Bosse B1/B3/B4, Todesritter im Turm

Entscheidungen Berater zu den offenen Fragen des boss-designers (vom Nutzer mit dem Prompt bestätigt):
Todesritter in B1/B3 durch die neuen Eliten ersetzen (B4: Polwächter ersetzt die Gewitterwolke) · Todesritter in B8/B9 bleibt, wird
aber NUR im Turm nachgezogen (steht in 5 Hauptwelten, dort unverändert) · Zitteraal mit Gliedern, Starrkörper nur als Rückfall.

```
Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/patch-0.6-plan.md „Spieltest Pyrkarun + Eisberge“ bis hier, in
docs/turm-bosse-ideen.md „T4 A1 – Vorschläge Eliten und Mini-Bosse B1/B3/B4“ (Elite-Regeln E1–E5, Tabelle, Freigabe) und „Gemeinsame
Regeln“, in docs/turm.md 6d (Rollen-Bänder Elite/Mini-Boss) und den Abschnitt zu Elite-Anteil/Mini-Boss-Ebenen. Gezielt: js/data/tower.js
(borrowed.elites/miniboss je Bereich, miniboss hpFactor), js/data/enemies.js (deathKnight, thunderCloud), js/data/bosses.js + bossKit.js
(Bausteine aus A1/A2 wiederverwenden), js/data/towerRooms.js (B1/B3/B4-Räume, Säulen für Rammen).

Nutzer (22.12.2026): Pyrkarun, Torgrund und Voltharr im Spieltest abgenommen. Jetzt A3 = eigene Eliten und Mini-Bosse für B1/B3/B4.

1. Drei Eliten OHNE Eigennamen (treten mehrfach je Ebene auf): Brandhüter (B1), Steinhirte (B3), Polwächter (B4) GENAU nach Tabelle.
   Muss-Regeln E1–E5: 2,5 s Sperre nach jedem Schadensmanöver, 1,5 s Erschöpfung (×1,25) nach dem schwersten Manöver, Nahkampf
   ≤ 1 Treffer je 2,0 s und ≤ 0,6 × Elite-Schaden, höchstens 1 Elite je Typ und 2 im Raum, Sprints/Rammen windup ≥ 1,2 s und
   Direktschaden ≤ 28. Ersetzen in tower.js: B1/B3 statt Todesritter, B4 statt Gewitterwolke. Arbeitstitel (Kohlenträger usw.) nie im Spiel.
2. Drei Mini-Bosse mit Namen, Phasen 100/50, auf den Mini-Boss-Ebenen des Bereichs (5/15/25/35 usw. laut turm.md):
   Skorvash, der Rußläufer (B1) · Ylvara, die Dornenmutter (B3) · Vrenn, der Zitteraal (B4, mit Gliedern; Starrkörper nur, wenn
   Kollision/Leistung es verlangen – dann begründen). Je Mini-Boss Phasenauftritt (B1-Baustein, kürzer erlaubt), Lebensbalken mit Namen,
   keine Trophäe, keine Boss-Signatur vorwegnehmen (keine Lava/Amboss bei Skorvash, kein Panzer bei Ylvara, kein Takt bei Vrenn).
   Höchstens 2 Säulen zerfallen je Skorvash-Kampf; Vrenns Sturm an einer Spule endet ohne Betäubung. Glutsprung: Rastertest (knapp).
3. Todesritter NUR im Turm nachziehen (B8/B9 bleiben mit ihm): Ansturm windup ≥ 1,2 s, Nahkampf ≥ 2,0 s, Erschöpfung nach dem Ansturm.
   Über Turm-Werte/Turm-Variante, die 5 Hauptwelten bleiben exakt unverändert (Test, der das prüft).
4. Werte (balance-analyst): Bänder aus 6d (Elite 330–450 / 20–28, Mini-Boss 1100–1600 / 28–34 als Ausgangspunkt, dann Turm-Skalierung).
   Bot Profil C, 6 Klassen: erlittener Schaden je Gegnertyp und Aktion. Ziel: kein Typ > 35 %, Eliten zusammen ≤ 45 %, kein Manöver
   > 40 % der Tode; Gegenprobe B8 mit/ohne nachgezogenen Todesritter (vorher 58–78 %).
5. Fairness als Test: jede Warnung ≥ 1 s, Fluchtweg gegen 95 px/s, E1–E5 als Prüfung, Erreichbarkeit nach jedem Gelände-Befehl
   (Wurzelblöcke, Dornenfelder, Säulenzerfall), Warn-/Zonen-Obergrenzen mit Boss + Eliten gleichzeitig.
6. Leistung: nur wenn Vrenns Glieder oder Ylvaras Keimlinge spürbar kosten – dann vorher fragen (Programme zu, CPU < 15 %).
7. Teststand: erzeugen-profil-c.ps1 -Ebene für die Mini-Boss-Ebenen nutzbar machen (z. B. -Ebene 4/24/34), nur Platz 1, Sicherung wie bisher.
8. art-director beschreibt vorab und prüft die Bilder; boss-designer prüft „wild genug“ und fair. Bilder nach Ausgaben/turm-t4/:
   eliten-b1-b3-b4 (1:1), skorvash-phasen, ylvara-phasen, vrenn-phasen. Selbst ansehen.

Tests: enemies, tower, obstacles, worlds, polish, game, i18n, patchnotes. Speicherformat bleibt 21 (speicher-waechter bestätigt).
Patchnotes: neue Eliten und Mini-Bosse (Neu), Todesritter im Turm (Balance), ohne Zahlenwerte – wortgleich CHANGELOG.md + patchnotes.js.

Nicht in A3: Eliten/Mini-Bosse der übrigen Bereiche (T4 B), Zerfall 91–99 (eigener Teil), Loot/Unikate (T5/T6), Kurve (T7).

Team:
- Hauptsitzung (Projektleitung): Logik, Turm-Variante Todesritter, Messung, Commit.
- daten-designer: Eliten/Mini-Bosse als Datenobjekte, tower.js-Einträge.
- boss-designer: Prüfung „wild genug“/fair (nur Vorschläge).
- art-director: Aussehen vorab + Bilder; Muss beheben.
- balance-analyst: Punkt 4, Fluchtwege, Bot-Auswertung.
- code-pruefer: jede Code-Änderung (Pool, Glieder ohne Allokation im Loop, kein DOM im Loop).
- speicher-waechter: bestätigt Format 21.
- redakteur: Namen/Ruftexte (G.t, Deutsch), Patchnotes.
- tester: -Only enemies,tower,obstacles,worlds,polish,game,i18n,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: nur „MIMO 0.6 Test“ (--profil), nur Platz 1 überschreiben (mit Sicherung), Platz 2 und 3 nicht. Kein Release, kein Tag.
Abschluss: Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T4 Teil A3: Eliten und Mini-Bosse B1/B3/B4, Todesritter im Turm",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest, dann Zerfall 91–99 bzw. T4 B). Bericht: Fall → erwartet → Ergebnis,
Werte, Bot-Anteile je Gegnertyp, Bildpfade, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Nutzerwunsch Turm-Menü (22.12.2026) – Bau NACH allen Bossen (nach T4 B, vor T5)
Vorlage des Nutzers: Bild eines Stockwerk-Fensters (links Liste der Stockwerke mit Bossbild, rechts Einzelheiten). „Ungefähr so, dass
es zu MIMO passt“ → nur den Aufbau übernehmen; Bilder, Farben, Texte und Rahmen bleiben eigener MIMO-Stil. Umbau der vorhandenen
Übersicht in `js/ui/towerMenu.js`, kein zweites Menü; ersetzt die Skizze in turm.md 6h (Rast- und Ergebnis-Ansicht bleiben).
- **Aufbau verbindlich (Nutzer 22.12.2026, „soll so aussehen wie geschickt“):** ein Fenster, links die Zeilen untereinander (Name links,
  Schloss in der Mitte, Bossbild rechts, „Geschafft“ in Grün), rechts gestapelte Felder (oben Boss + Bedingungen + Belohnung, darunter
  Versuche), unten rechts die Knöpfe. Gestaltung (Rahmen, Farben, Schrift, Symbole, Bossbilder) aus MIMO, nichts nachzeichnen.
  Vor dem Bau einen Entwurf als Bild zeigen und auf das OK des Nutzers warten.
- **Entwurf vom Nutzer/ChatGPT (22.12.2026):** `Ausgaben/turm-t4/entwurf-turm-menue-chatgpt.webp` = Vorlage für Aufbau und Stimmung.
  Beim Bau berichtigen: echte Bereichsnamen aus `tower.zone.*` (die Namen ab Zeile 3 sind erfunden) · keine erfundenen Belohnungen
  (Mengen, Kristalle, Flammen, Truhe); Feld erst mit T5 aus echten Daten, vorher weglassen · Währung Glüglü und Turmsiegel ·
  Zustände „Geschafft“, „Offen“, „Gesperrt“ (Auswahl = nur der violette Rahmen, auch geschaffte Bereiche sind wählbar) · Schloss-Hinweis
  „Besiege erst den Boss davor“ · je Bereich die eigene Silhouette statt zehnmal derselben · Bossbilder aus `bossVisuals.js`
  (Pyrkarun ohne Orange am Körper, Merduun petrol) · Ebenen-Kacheln zeigen geschafft/offen, Boss-Ebene mit Krone, Mini-Boss markiert ·
  beste Ebene und Zeit bis zum nächsten Versuch fehlen im Bild · Schrift und Rahmen wie in den übrigen MIMO-Menüs, Zierrat sparsam.
- **Links:** 10 große Bereichszeilen (Name, „Ebene 1–10“, Bossbild rechts in der Zeile). Zustände: geschafft (grüner Haken + Text),
  aktuell/ausgewählt (violetter Fokus), noch nicht erreicht (Schloss, Boss nur als dunkle Silhouette, Name verdeckt).
- **Rechts:** Bossname + großes Bild, Ebenen des Bereichs (10 kleine Kacheln), beste Ebene, Belohnungen (Inhalt erst mit T5),
  Versuche + Zeit bis zum nächsten, darunter „Lauf starten/fortsetzen“; Rangliste erst, wenn es sie gibt (T7).
- **Bossbilder** aus den vorhandenen Boss-Zeichnungen einmal vorgebacken, keine neuen Bilddateien.
- **Entscheidung Nutzer (22.12.2026): Start-Ebene wählbar** – ersetzt „jeder Lauf ab Ebene 1“ (turm.md Entscheidung 1, `tower.rules`).
  Auswahl links bestimmt den Start, Knopf z. B. „Lauf starten (Ebene 21)“. Ausgestaltung (Vorschlag Berater):
  - Start nur am Anfang eines Bereichs (1, 11, 21 … 91), frei, sobald der Boss davor mit DIESER Klasse (und Stufe) besiegt ist.
    Ableitbar aus `best.<classId>.<tier>.floor` → voraussichtlich kein neues Speicherfeld (speicher-waechter prüft).
  - Bleibt: 1 Versuch je Lauf, Tod beendet den Lauf, Rast nach jedem Boss. Bestwert zählt von jeder Start-Ebene.
  - T5 (Siegel/Loot): Dauer-Farmen hoher Bereiche einrechnen; Erstsieg-Belohnungen bleiben einmalig; Bonus für einen vollen Aufstieg
    ab Ebene 1 vorschlagen. Die Siegel-Schätzungen in 6f gehen noch von Läufen ab Ebene 1 aus.
  - T7: Rangliste zeigt die Start-Ebene bzw. wertet volle Aufstiege getrennt.
  - Beim Bau: turm.md, `tower.rules`, Patchnotes und Tests anpassen.
- Controller/Tastatur, schmale Bildschirme und G.t wie in 6h. Keine Platzhalter-Knöpfe.

## T4 A3 gebaut (Commit noch offen, 22.12.2026) – Befund Berater
- Bilder geprüft: Ylvara und Vrenn sehr gut erkennbar, Eliten unterscheidbar (Geweih, Korb, Plus/Minus). Skorvash Phase 1 dunkel auf
  dunklem Boden, liest sich eher als Skorpion als Salamander → im Spieltest ansehen, noch nichts ändern.
- worlds 2/42 rot nur bei Zeitmessung unter Last (League, Discord, Opera offen; alter Stand unter gleicher Last ebenso) → erst Programme
  schließen, worlds wiederholen, dann Commit.
- **Beobachten:** Eliten machen beim Bot nur 0–6 % des Schadens und Mini-Boss-Ebenen dauern 11–28 s → evtl. zu harmlos/zu kurz, Phase 2
  kaum zu sehen (gleiches Bild wie Pyrkarun vor ×6). Entscheidung nach Spieltest Skorvash (4), Ylvara (24), Vrenn (34).
- Vorschläge boss-designer (Dornen 9 s, Pollen 0,12, Vrenn P2 wilder, weniger Ruß) erst nach Spieltest. Ylvara ohne eigene Raum-Idee: bleibt.
- T7: chainMage 38 % (Waldläufer), flameWisp 52 % (Nekromant), siren 49 % (Geistfüchsin) einzeln prüfen.
- A3 hochgeladen als 84d1883 (22.12.2026). **Zeitmessung noch nicht geklärt:** A3 13,17 / 13,42 / 12,35 ms gegen nur EINEN Lauf vor A3
  (12,30 ms). Der Bericht vergleicht nur mit dem schnellsten A3-Lauf; Median A3 13,17 ms → bis ca. 7 % langsamer möglich, bei wechselnder
  Last nicht entscheidbar. Vor Beginn von T4 B bei ruhigem Rechner im Wechsel messen: je 5 Läufe b45fb3d / 84d1883, Mediane vergleichen.
- Spieltest Nutzer 22.12.2026: **Skorvash passt** (Werte und Aussehen bleiben).
- Spieltest Nutzer 22.12.2026: **Ylvara passt** (Werte bleiben, keine Nachbesserung).
- Spieltest Nutzer 22.12.2026: **Vrenn „sehr gut“** → **T4 A komplett abgenommen** (3 Bosse, 3 Mini-Bosse, 3 Eliten, Todesritter im Turm).

## Prompt Etappe T4 Teil A4 – Saal der Risse: bröckelnde Kanten (Ebenen 91–99)

```
Antworte auf Deutsch. Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/turm.md 6e den Absatz „B10 gefährlicher … Ebenen 91–99“,
in docs/patch-0.6-plan.md „T3 Nachbesserung gebaut – Entscheidungen“ (B10-Zerfall) und in docs/technik.md Abschnitt 3 „B3 Gelände-Befehle“.
Gezielt: js/systems/bossKit.js (terrain, crumble, reachFill), js/data/towerRooms.js (Räume B10), js/systems/obstacles.js, js/systems/tower.js.

Nutzer (22.12.2026): Skorvash, Ylvara und Vrenn im Spieltest abgenommen, T4 A ist fertig. Die offenen Spieltest-Vorschläge aus A3 werden
nicht umgesetzt. Jetzt sein Wunsch aus dem T3-Spieltest: Der Saal der Risse soll gefährlicher werden, der Boden bricht langsam weg.

0. Vorweg – Zeitmessung A3 klären (falls noch nicht geschehen; vorher fragen, ob der Rechner frei ist): im Wechsel je 5 Läufe b45fb3d und
   84d1883, gleicher Test, CPU-Last je Lauf notieren, alle Werte und beide Mediane melden. A3 > 3 % langsamer: Ursache suchen, Vorschlag
   machen. Die 12-ms-Grenze nicht anheben. Punkt 1 darf vorher beginnen, wenn der Rechner nicht frei ist.
1. Bröckelnde Kanten auf den Ebenen 91–99 (nicht 100) nach turm.md 6e: Stücke nur am Raumrand (≤ 180 px tief, 200–360 px lang), feste Liste
   je Raum als Daten (`crumble`), nie ≤ 300 px an Tür/Spawner/Truhe, nie an Engstellen. Steigerung 91 → 99: 1 → 6 Stücke, Warnung
   3,0 → nie unter 2,4 s, ab 97 zwei gleichzeitig (≥ 400 px auseinander), Auswurf 4 → 7 % Leben, nie tödlich, ein Wert ohne Extra-Strafe.
   Vorhandenen Befehl `crumble` nutzen und aus dem Boss-Zusammenhang heraus nutzbar machen, kein zweites System. Zeitplan als Daten, so
   dass Vorgrath (T4 E) ihn später mitbenutzt.
2. Zeitplan prüfen, BEVOR die Werte feststehen: Wie lange dauern die Ebenen 91–99 wirklich (Bot C und E)? Mit „Start nach 15 s, dann alle
   12 s“ sähe man bei kurzen Ebenen kaum ein Stück fallen. Zeiten so wählen, dass auf 91 das eine Stück und auf 99 mindestens 4 von 6
   Stücken im normalen Kampf fallen. Abweichung vom Plan begründen.
3. Randfälle, je mit Test: Spieler steht/rollt/springt auf dem Stück; Begleiter und Diener werden mitversetzt (ohne Schaden); Gegner meiden
   Warnstücke und werden sonst versetzt, sterben nicht (kein Gratis-Loot); feste Gegner stehen nie auf einem Stück; Beute und Glüglü auf dem
   Stück rutschen auf erreichbaren Boden, legendäre und MIMO-Items gehen nie verloren; kein Stück unter dem Ausgang; Mini-Boss auf Ebene 95.
   Ebene geschafft → Zerfall stoppt sofort. Zustand wird nicht gespeichert.
4. Fairness als Test: Fluchtweg gegen 95 px/s, alle Stücke weg → Kern zusammenhängend (r 12), Gänge ≥ 180 px, jeder Punkt erreichbar;
   Warnung hebt sich klar vom dunklen Boden und den Riss-Farben ab und ist nicht mit Gegner-Warnflächen verwechselbar.
5. Optik (art-director vorab + Bilder): Risse wachsen in der Warnzeit, das Stück zittert, kippt weg und fällt in den Abgrund, danach klare
   Bruchkante. Vorgebacken, Einstellung für reduzierte Effekte beachten. Kein Ton-Zwang (Musik/Dröhnen kommt in 0.7).
6. Bot: 91–99 mit/ohne Zerfall, 6 Klassen, Profile C und E: Stücke gefallen, Auswürfe, Anteil am Schaden, Tode. Ziel: spürbar, aber nie
   Hauptursache der Tode.
7. Teststand: erzeugen-profil-c.ps1 für -Ebene 90 und 96 nutzbar (Rast davor), nur Platz 1 mit Sicherung. Am Ende Platz 1 auf 90 stellen,
   wenn die Testversion zu ist.
8. Bilder nach Ausgaben/turm-t4/: zerfall-bildfolge (Warnung → Fall → Kante), zerfall-ebene-91-und-99 (16:9 + 1:1). Selbst ansehen.

Tests: enemies, tower, obstacles, worlds, polish, game, loot (falls vorhanden), i18n, patchnotes. Speicherformat bleibt 21.
Patchnotes (Neu): bröckelnder Boden im Saal der Risse, ohne Zahlen – wortgleich CHANGELOG.md + patchnotes.js.

Nicht in A4: Vorgrath und Ebene 100 (T4 E), Bosse B2/B6/B7 (T4 B), Turm-Menü (nach allen Bossen), Loot (T5), Figuren-Optik (0.7).

Team:
- Hauptsitzung (Projektleitung): Zerfalls-Zeitplan, Befehl crumble außerhalb der Bosse, Messung, Commit.
- daten-designer: crumble-Listen der B10-Räume.
- art-director: Optik vorab + Bilder; Muss beheben.
- boss-designer: prüft, ob es bedrohlich wirkt und fair bleibt (nur Vorschläge).
- balance-analyst: Punkt 2 und 6, Fluchtwege.
- code-pruefer: jede Code-Änderung (kein Neubacken im Kampf, keine Allokation/kein DOM im Loop).
- speicher-waechter: bestätigt Format 21 und dass keine Beute verloren geht.
- redakteur: Patchnotes, Texte (G.t, Deutsch).
- tester: betroffene Seiten über run-tests.ps1 -Only.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: nur „MIMO 0.6 Test“ (--profil), nur Platz 1 mit Sicherung, Platz 2 und 3 nicht anfassen. Kein Release, kein Tag.
Abschluss: Tests grün → Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T4 Teil A4: Bröckelnde Kanten im Saal der Risse",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest, dann T4 B = Merduun, Isvaldra, Morbarg). Bericht: Fall → erwartet →
Ergebnis, Zeitplan, Bot-Werte, Messwerte aus Punkt 0, Bildpfade, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Bildvorlagen für T4 B (Nutzer/ChatGPT, nur Vorlage, Steckbriefe bleiben verbindlich)
- **Merduun (22.12.2026):** `Ausgaben/turm-t4/vorlage-merduun-chatgpt.webp`. Übernehmen: S-förmiger Schuppenleib, 9 Schlangensträhnen als
  Fächer, Schwimmhäute, Gischtkamm (P2) → große Brandung (P3); Phasen klar an der Form unterscheidbar.
  Anpassen: Draufsicht (Gesicht im Bild schräg; Blickrichtung über Kopfform, Augenlicht und Arme zeigen) · echter Boden der Wasserkuppel ist
  petrol, nicht dunkelblau wie im Bild → Kontur/heller Rand dort prüfen · Gischt klar von Gefahrenwasser und Warnflächen trennen ·
  P3 Doppelköpfe wirklich doppelt oder weglassen · Leib folgt dem Kopf in Gliedern (wie Vrenn, nur Zeichnung).
- **Isvaldra, stehend (22.12.2026):** `Ausgaben/turm-t4/vorlage-isvaldra-stehend-chatgpt.webp`. NICHT als Spielfigur bauen: Ansicht von vorn,
  Kleid fällt nach vorn statt als Schleppe nach hinten. Gut für Stimmung, Farben, Kontrast zum Boden, Krone, Eisplatten und Thronform
  (auch als Vorlage für ein Bossbild im Turm-Menü). Draufsicht-Fassung folgt.
- **Isvaldra, Draufsicht = VORLAGE (22.12.2026):** `Ausgaben/turm-t4/vorlage-isvaldra-chatgpt.webp`. Übernehmen: Zapfenkrone als Stern,
  Schleppe nach hinten (P1 schmal, P2 Fächer aus Eisplatten), P3 Thron als Halbkreis, Lanze rechts, Brustkristall zeigt nach vorn.
  Anpassen: Schleppe P1 etwas breiter auslaufend und weich nachschwingend · Reifrisse am Boden nur schwache Deko (nicht mit Eisspur/
  Warnflächen verwechselbar) · Thronzacken dunkler als `eisblock-*`/Eisberge, damit klar ist, was Boss und was Hindernis ist ·
  Trefferfläche P3 passt zur sichtbaren Form.
- **Morbarg = VORLAGE (22.12.2026):** `Ausgaben/turm-t4/vorlage-morbarg-chatgpt.webp`. Übernehmen: riesiger getupfter Hut, Krallen an den
  Seiten, Pilzfinger, Augen unter dem Hutrand, P2 Risse mit Austrieben, P3 aufgeplatzter Hut mit Lamellen. Anpassen: Boden im Spiel ist
  grünlich (Kontur `#c8d8b8` dort prüfen) · Austriebe auf dem Hut deutlich kleiner/matter als angreifbare Ableger am Boden (keine
  Reife-Uhr am Hut) · schwebende Sporen P3 nur Deko, blasser als echte Giftwolken · Lamellen leuchten nur im Schadensfenster.

## Prompt Etappe T4 Teil B1 – Merduun (Wasser) + Isvaldra (Eis)  [freigegeben 22.12.2026, A4 ist abgenommen]

T4 B ist geteilt, damit eine Sitzung nicht zu groß wird: **B1** = Merduun + Isvaldra (teilen sich Sichtlinie und Debuff-Pegel) ·
**B2** = Morbarg + Eliten + Mini-Bosse der Bereiche Flutsaal, Frosthalle und Sporenkeller.

```
Antworte auf Deutsch. Lies docs/uebergabe.md (nur den obersten Abschnitt), in docs/patch-0.6-plan.md „Bildvorlagen für T4 B“, in
docs/turm.md 6e (Boss-Regeln) und 6b (Boss-Leben Ebene 20/60), in docs/turm-bosse-ideen.md „Gemeinsame Regeln“, „Steckbrief B2 Merduun“,
„Steckbrief B6 Isvaldra“, „Neue Bausteine“ (N8, N9, N11) und „Freigabe Nutzer (20.12.2026)“. Gezielt: js/data/bosses.js, js/systems/bossKit.js,
js/entities/bossVisuals.js, js/data/towerRooms.js (Arenen wasserkuppel, frostthron), js/data/tower.js. Sieh dir die Vorlagen
Ausgaben/turm-t4/vorlage-merduun-chatgpt.webp und vorlage-isvaldra-chatgpt.webp an.

Nutzer: T4 A und A4 (bröckelnde Kanten) sind abgenommen; die beiden Vorschläge des boss-designers zu A4 werden NICHT umgesetzt.
Die Bilder sind Vorlagen für Form und Stimmung (KI-Bilder: nie ins Spiel oder Repository, alles per Canvas
zeichnen). Bei Widerspruch gelten Steckbrief, art-direction.md und die Notizen unter „Bildvorlagen für T4 B“.

1. Neue Bausteine, je EINMAL und datengetrieben im Boss-Baukasten (Doku technik.md Abschnitt 3):
   N8 Sichtlinie/Windschatten (Linie oder Welle endet an Hindernissen, sicherer Schatten wird in der Warnung hell gezeigt).
   N9 Debuff-Pegel (steigt/sinkt, Höchstwert, sichtbare Anzeige an der Figur bzw. im HUD, nie Betäubung, endet mit Boss/Ebene/Tod).
   N11 Gelände-Zeitplan: den Zeitplan aus A4 (Zerfall) mitbenutzen, kein zweites System.
2. Merduun, die Gezeitengorgone (Ebene 20, wasserkuppel) GENAU nach Steckbrief: Gezeiten ab P2, Blick-Fels, alle Manöver, Kombos, Muster
   Springflut, Phasen 100/65/30. „Gischtnebel“ (Kann) weglassen. Leib als Glieder hinter dem Kopf (Technik von Vrenn). Blickrichtung
   muss in P1–P3 eindeutig sein. Flut/Ebbe: Spieler, Begleiter und Beute werden schadlos auf freien Boden gesetzt.
3. Isvaldra, die Reifwitwe (Ebene 60, frostthron) GENAU nach Steckbrief: Kälte ab P2 mit Wärmekreisen, alle Manöver, Kombos, Muster
   Blizzard, Phasen 100/60/25, in P3 fest am Thron. Block → 6 Splitterlinien. Thron und Eisblöcke klar unterscheidbar.
   Es sind immer mindestens 2 Wärmekreise nutzbar und erreichbar.
4. Werte (balance-analyst) mit den Lehren aus T4 A: Ziel Bot Profil C Median 60–100 s, alle Phasen erreicht, der BOSS ist die Hauptgefahr
   (Begleiter über `adds`/`bossSkip`), Schadensfenster lohnen sich, kein Manöver > 40 % der Tode, Krieger und Magier gesondert prüfen.
   Wirkung von Kälte/Versteinerung auf die langsamste Klasse nachrechnen.
5. Fairness als Test: jede Warnung ≥ 1 s, Fluchtwege mit den Steckbrief-Tempi (Kälte 133 px/s) und gegen 95 px/s bzw. begründete
   Ausnahme, Rastertest Springflut und Blizzard, Erreichbarkeit in jedem Zustand (Flut, Ebbe, Fels, Eiswuchs), Obergrenzen Warnungen/Zonen.
6. Optik: art-director beschreibt vorab, wie die Vorlage auf den echten Boden kommt, und prüft die Bilder. Pflicht: Merduun auf petrolem Boden
   und Isvaldra auf Eisboden heben sich ab (Graustufenprobe), Gischt und Reif sind nicht mit Gefahrenflächen verwechselbar.
   boss-designer prüft „wild genug“ und fair.
7. boss-designer schreibt Vorschläge für eigene Eliten (ohne Eigennamen) und Mini-Bosse (mit Namen + Namenssuche) für Flutsaal, Frosthalle
   und Sporenkeller nach den Elite-Regeln E1–E5, keine Boss-Signatur vorwegnehmen. NUR Vorschläge, Bau in B2 nach Freigabe des Nutzers.
8. Leistung je Arena in Phase 3 gegen den Stand vor diesem Teil, im Wechsel gemessen (je 5 Läufe, Mediane, alle Werte zeigen). Vorher
   fragen, ob der Rechner frei ist (League/Riot/Opera zu; Discord darf offen bleiben).
9. Teststand: erzeugen-profil-c.ps1 -Ebene 19 und 59 prüfen; am Ende Platz 1 auf 19 stellen, wenn die Testversion zu ist.
10. Bilder nach Ausgaben/turm-t4/: merduun-phasen, merduun-gezeiten (Flut/Ebbe), merduun-springflut, isvaldra-phasen, isvaldra-blizzard,
    dazu je ein Vergleich Vorlage ↔ Spielbild. Selbst ansehen.

Tests: enemies, tower, obstacles, worlds, polish, game, i18n, patchnotes. Speicherformat bleibt 21 (speicher-waechter bestätigt).
Patchnotes (Neu): Merduun und Isvaldra, ohne Zahlenwerte – wortgleich CHANGELOG.md + patchnotes.js.

Nicht in B1: Morbarg, Eliten/Mini-Bosse (B2), übrige Bosse, Turm-Menü (nach allen Bossen), Loot/Unikate/Titel (T5/T6), Kurve (T7).

Team:
- Hauptsitzung (Projektleitung): Bausteine N8/N9, Boss-Logik, Messung, Commit.
- daten-designer: Manöver, Kombos, Phasen, Muster beider Bosse.
- art-director: Punkt 6; Muss beheben.
- boss-designer: Prüfung + Punkt 7 (nur Vorschläge).
- balance-analyst: Punkt 4, Fluchtwege, Bot-Auswertung.
- code-pruefer: jede Code-Änderung (Pool, keine Allokation/kein DOM im Loop, kein Neubacken im Kampf).
- speicher-waechter: bestätigt Format 21.
- redakteur: Ruftexte (G.t, Deutsch), Patchnotes.
- tester: -Only enemies,tower,obstacles,worlds,polish,game,i18n,patchnotes.
- Kein Agent ruft publish.ps1 auf.

Sicherheit: nur „MIMO 0.6 Test“ (--profil), nur Platz 1 mit Sicherung, Platz 2 und 3 nicht anfassen. Kein Release, kein Tag.
Abschluss: Tests grün → Commit auf patch/0.6 mit publish.ps1 -Message "0.6 Etappe T4 Teil B1: Merduun und Isvaldra",
docs/uebergabe.md kurz aktualisieren (nächster Schritt: Spieltest, dann T4 B2). Bericht: Fall → erwartet → Ergebnis, Bausteine mit
Daten-Schnittstelle, Boss-Werte, Bot- und Messwerte, Bildpfade, Vorschläge Eliten/Mini-Bosse, alles anders Gebaute.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

## Bildvorlagen für T4 C, D und E (Nutzer/ChatGPT, 22.12.2026; nur Vorlage, Steckbriefe bleiben verbindlich)
Alle in `Ausgaben/turm-t4/`, echte Draufsicht, Phasen an der Form unterscheidbar. KI-Bilder nie ins Spiel oder Repository.
- **Umbrakhal (T4 C):** `vorlage-umbrakhal-chatgpt.webp`. Drei Köpfe, Rückenplatten → Stacheln → Schattenrauch. Anpassen: P1 zu dunkel für
  den dunklen Thronsaal → durchgehende mondblaue Außenkontur, Augen immer sichtbar (auch bei Dunkelheit 0,75) · 3 Scheinbilder laut
  Steckbrief als kleine einköpfige Hunde (60 %), nicht als Flammengeister · Rauch in P3 verdeckt keine Warnflächen.
- **Solvarael (T4 C):** `vorlage-solvarael-chatgpt.webp`. Sechs Flügel → Federkokon → vier graue, zerrissene Flügel. Anpassen: echter Boden der
  Sonnenempore ist hell, im Bild dunkel → dunkle Kontur und Schatten kräftig, Graustufenprobe · P2 Kokon ohne Schwert, ganz geschlossen
  (= unverwundbar) · Flügel sind Optik, Trefferfläche bleibt r 60 · abgefallenes Flügelpaar nur kurz als Deko.
- **Ferrumgor (T4 D):** `vorlage-ferrumgor-chatgpt.webp`. Kastenrumpf, Stachelfaust + Kolbenarm, Arme fallen ab, Kern frei mit Dampf. Anpassen:
  abgetrennte Arme klar als Hindernis erkennbar · Dampf als Deko blass, Dampfstoß als echte Warnfläche getrennt · Kern leuchtet voll nur im
  Schadensfenster.
- **Vorgrath (T4 E):** `vorlage-vorgrath-chatgpt.webp`. Kristall-/Rauchflügel, geteilter gehörnter Kopf, Riss wächst, P4 doppelte Flügel.
  Anpassen: aktive Seite muss zusätzlich zur Farbe an der Form erkennbar sein (Flügel ausgebreitet/angelegt) · Ring auch in P3 zeigen (im
  Bild fehlt er) · Klone als ganze blasse Gestalten statt nur Köpfe · Seitenlage (Kaltseite links aus Sicht des Bosses) einmal festlegen.

## Nutzerwunsch Menü-Optik (22.12.2026) – entschieden: Turm-Menü als Probe in 0.6, Rest in 0.7
**Alles dazu steht in `docs/menue-optik-0.7.md`** (Vorlagen, Stil, Regeln je Menü, Pilz-Händler), Begleiter-Figuren in
`docs/figuren-optik-0.7.md`. Nicht Teil von T4.
- Turm-Menü (nach allen Bossen, vor T5) wird das erste Menü im neuen Stil. Das ersetzt im Abschnitt „Nutzerwunsch Turm-Menü“ die Vorgabe
  „Schrift und Rahmen wie in den übrigen MIMO-Menüs“; Aufbau und übrige Berichtigungen dort gelten weiter. Vor dem Bau Entwurf als Bild + OK.
- Alle anderen Menüs, die Begleiter-Figuren und der Pilz-Händler im Glüglü-Shop kommen in 0.7.
- Beim nächsten Doku-Update der Arbeitssitzung: in `docs/roadmap.md` bei 0.7 „Visual-Overhaul Teil 2“ auf `docs/menue-optik-0.7.md` verweisen.

## T4 A4 gebaut (b732098, 22.12.2026) – Befund Berater
Geprüft: Bericht, Bilder, `tower.js`, `bossKit.js`, Bot-Dateien `out-t4a4*`, Messwerte in uebergabe.md. **Technisch gut, bereit für den Spieltest.**
- **Zeitmessung A3 geklärt:** je 5 Läufe im Wechsel, alle Werte notiert, Mediane nachgerechnet: 11,03 → 10,37 ms, A3 ist nicht langsamer.
- **Zeitplan erfüllt:** Ebene 91 in allen Bot-Läufen 1 Stück, Ebene 99 bei 5 von 6 Klassen 4–6 (Waldläufer 2, nach 13 s fertig). Warnung 3,0 → 2,4 s,
  Auswurf 4 → 7 %, nie tödlich. Format 21, Commit liegt auf `patch/0.6`.
- **Bilder:** Warnung klar erkennbar und nicht wie eine Gegner-Warnung. Kippen/Fallen ist auf dem dunklen Boden kaum zu sehen → Spieltest.
- **Berichtigung zum Bericht:** Nach 5–7 s beginnt die WARNUNG (`start`), der erste Bruch folgt erst nach rund 7,5–10 s (Ebene 91: 10 s).
- **Schwach belegt:** Ebenen 97–99 nur mit Profil E (Endausrüstung); Profil C kam nie über 93. Unachtsamer Bot: 2 Auswürfe in 5 E-Läufen
  (Ebene 92 und 97). Raumnamen in den Bot-Dateien sind unzuverlässig (Raum wird erst nach dem Wechsel notiert).
- **Kern:** „gefährlicher“ ist noch knapp. Stücke werden gleichverteilt im großen Raum gewählt, oft außerhalb des Bildes; wer Abstand zum Rand hält,
  merkt wenig. Empfehlung: beide boss-designer-Vorschläge (erstes Stück je Schritt nahe am Spieler, `start` 4–5 s auf 91–94) nach dem
  Spieltest umsetzen, falls der Nutzer den Zerfall zu zahm findet; dann als Punkt 0 von T4 B1. Warnzeiten und Lebensverlust nicht ändern.
- Vorgrath zerschlägt Stücke selbst: gut, für T4 E vormerken. Beute als Köder auf der Kante: erst mit T5 entscheiden (Legendär/MIMO nie als Köder).
- **Spieltest Nutzer (22.12.2026): „Gut so“ → A4 abgenommen.** Der Zerfall bleibt wie gebaut, die beiden boss-designer-Vorschläge (näher am Spieler,
  früherer Start) werden nicht umgesetzt. Nächster Schritt: T4 B1.

## T4 B1 Zwischenstand (Merduun + Isvaldra) – Befund Berater (23.12.2026, vor der Leistungsmessung)
Bilder angesehen, Bot-Rohdaten nachgerechnet (`Ausgaben/messung/bot-0.6/out-t4b1-mer-f14`, `out-t4b1-isv-f15`). Tests (398/398, 324/324) nur laut Bericht.
- **Mediane stimmen:** Merduun 72 s, Isvaldra 95,5 s; je 18/18 geschafft, alle Phase 3.
- **Im Bericht nicht erwähnt: Isvaldra trifft den Bot fast nie.** In 11 von 18 Läufen kein Lebensverlust (niedrigstes Leben 100 %). Boss-Schaden nur in 3 Läufen
  (2× Zapfen, 1× Zone), sonst nur Eiswölfe. Ziel aus Prompt Punkt 4 („der BOSS ist die Hauptgefahr“) damit nicht belegt. Merduun erfüllt es (Walze, Springflut).
- **Schadensfenster Isvaldra:** in 6 von 18 Läufen gar nicht genutzt (0 %), sonst 4–9 % des Schadens. Merduun 0–19 %.
- **Ausreißer Isvaldra** (Magier 291 s, Nekromant 219 s): dort 85 s bzw. 54 s verdeckt (vermutlich ohne freie Schusslinie), Magier fiel auf 11 % Leben.
- **Optik Merduun: noch nicht abnahmereif.** Leib wirkt wie eine Perlenkette aus Kreisen statt wie ein Schlangenleib, Haare wie Pfeile statt Schlangen,
  Phasen 1–3 fast gleich, Schaumkamm kaum sichtbar, Farbe nahe am Boden. Blickrichtung ist klar.
- **Optik Isvaldra:** Krone, Schleppe, Fächer und Lanze gut erkennbar. Phase 3 zu wenig gesteigert, Eis insgesamt matt gegenüber der Vorlage.
- Gut: Flut/Ebbe, Windschatten, Wärmekreise, Lanze endet am Eisblock und Splitterlinien sind klar lesbar.
- **Empfehlung:** erst Optik und Isvaldra klären, dann einmal messen (sonst müsste die Leistung doppelt gemessen werden).

## T4 B1 zweiter Zwischenstand – Befund Berater (23.12.2026, noch vor der Leistungsmessung)
Bilder angesehen, Rohdaten `out-t4b1-{isv,mer}-{d18,u6}` nachgerechnet. Tests (309/309) nur laut Bericht.
- **Merduun-Optik angenommen:** durchgehender Schlangenleib, Schlangenköpfe, helles Gesicht, Phasen am Umriss unterscheidbar. Rest: Gischt wirkt wie lose
  weiße Halbmonde statt wie ein zusammenhängender Schaumkamm (eine kleine Runde, sonst 0.7).
- **Isvaldra-Optik angenommen:** Phase 3 mit hohen Eisprismen sehr nah an der Vorlage.
- **Ursache bestätigt:** achtsamer Bot 18/18 geschafft (Median 89,5 s), unachtsamer Bot stirbt in 4 von 6 Läufen. Merduun lassen.
- **Fenster-Vorschlag (5 s, dazu P3 2 s): ja.**
- **Zapfen-Ring: ja, aber geändert.** 1 + 6 Kreise (r 60, Ring 150) lassen zwischen Mitte und Ring nur 30 px, also keinen Platz für die Figur; es gäbe nur EINEN
  Ausweg. Zapfen bleiben außerdem 8 s als feste Hindernisse stehen und könnten den Spieler einsperren. Nötig: mindestens zwei Auswege, kein Einsperren.
- **Lanzenfächer: vorerst nein.** 98 px ist der Abstand der Linienmitten bei 280 px; frei sind rund 57 px, im Nahkampf nichts. P2 hätte 3 Linien, die
  Doppellanze in P3 nur 2 (Steigerung verkehrt), und bis zu 3 Blöcke könnten gleichzeitig zersplittern.
- Zielwerte des perfekten Bots sind nur Richtwerte; über die Schwierigkeit entscheidet der Spieltest.

## T4 B1 gebaut (0af726f, 23.12.2026) – Befund Berater
Bot-Rohdaten `out-t4b1-isv-{n18,nu6,a18,au6}` nachgerechnet, Bild merduun-phasen angesehen. Tests (378/378) und Commit nur laut Bericht. Leistung offen.
- Zahlen stimmen: 18/18 geschafft, Median 91 s (alt 89 s), Boss-Schaden 5/18 (alt 6/18), unachtsam tot 5/6 (alt 3/6), längster Lauf 151 s.
- Der Zapfenkranz macht Isvaldra fair, für den achtsamen Bot aber nicht gefährlicher. Nicht weiter verschärfen; der Spieltest entscheidet, auch über die
  vier Ideen des boss-designers. Lanze UND Zapfen liegen mit je 2 von 5 Toden genau bei 40 % (nur 6 Läufe).
- Merduun: Schaumkamm liegt jetzt zusammenhängend an. Optik für 0.6 abgenommen (Berater), Spieltest offen.
- **B2, Empfehlung zu den 5 Fragen:** Namen und Tiere ja · Muschelschluss nein (kein neuer Zustand) · Kaldrum: Zapfen an der Säule ·
  Mahlsteinträger: Giftlache nur kurz beim Einschlag, bleibt nicht liegen (Morbarg lebt von liegenden Lachen) · Gresmol zerbricht Fässer, höchstens 3 Lachen je Kampf.

## Nachtarbeit 23.12.2026 (T4 B2 bis T5 Teil 2a, 10 Commits 25a5d10 … 4351db5) – Befund Berater
Commits auf GitHub geprüft, `main` und Release unverändert (0.5.1). Phasenbilder der fünf neuen Bosse und Menü-Entwurf 1 angesehen, Bot-Rohdaten Ebene 10/20/30/90/100
nachgerechnet: stimmen (Vorgrath zählt im Bot als „tot“, Boss 0 % in 18/18). Tests (26 Seiten) nur laut Bericht.
- **T4 komplett gebaut**, Spieltest aller neuen Bosse steht aus. Optik: Vorgrath, Solvarael und Umbrakhal stark, Ferrumgor gut; Morbarg am schwächsten
  (P1 und P2 sehr ähnlich, dunkelgrün auf dunkelgrünem Boden).
- **Außerhalb der Richtwerte:** Vorgrath 131 s und Solvarael 102,5 s Kampfdauer; unachtsam 5/6 tot bei Morbarg, Solvarael, Ferrumgor, Vorgrath (Richtwert 4/6).
- **Offen:** Leistung B2b–E ohne Vorher-Vergleich; Mini-Bosse nach der Ansturm-Korrektur nicht neu gemessen; seltene Wackeltests bei Isvaldra und Pyrkarun
  (abgeschnittene Tasche von 4–5 Feldern): vor dem Release klären, weil ein Spieler dort festsitzen könnte.
- **Empfehlungen (Nutzer entscheidet):** Waffen je Klasse eigene Fassung · vorhandene Effekte, nur Chaoskrone neu · legendäre Unikate ja (steht so in turm.md) ·
  Händler: 25.000 Siegel gelten, Preise senken · Bestleistungs-Siegel so lassen · Randzerfall bei Vorgrath erst nach dem Spieltest ·
  Turm-Menü bauen, Startknopf grün (Stilregel), Belohnungsfeld mit echten Werten aus T5.
- **Entscheidung Nutzer (23.12.2026): „die bosse lassen wir erstmal so“** → Werte, Manöver und Aussehen aller Turm-Bosse bleiben vorerst unverändert, auch Morbarg
  (keine Optik-Runde). Spieltest der neuen Bosse später. Ausnahme (Berater): Fehler, durch die ein Spieler feststecken kann, werden trotzdem behoben.
- **Turm-Menü: Entwurf vom Nutzer abgenommen (23.12.2026, „find ich sehr gut“)** → `Ausgaben/turm-menue-entwurf/entwurf-1-offen.png` und `entwurf-2-gesperrt.png`
  sind die verbindliche Vorlage: Aufbau, Farben, Rahmen und Schrift so übernehmen. Dazu nur: wählbare Start-Ebene, Belohnungen aus T5, Startknopf grün (Stilregel).

## T5 Teil 2, Turm-Menü, T6 Teil 1 (e1b605e, e769bf1, ec48bf2; Bodentaschen adae1dc) – Befund Berater (23.12.2026)
Commits auf GitHub geprüft, `main` unverändert. Bilder angesehen, Preise nachgerechnet: 4.800 (Episch) + 20.200 (Legendär) = 25.000. Tests nur laut Bericht.
- **Turm-Menü: sehr nah am abgenommenen Entwurf**, Beute und Erstsieg gut lesbar, Startknopf grün. Händler-Knopf oben rechts passt.
- **Quillons Kammer:** übersichtlich, gleicher Stil. Verbessern: „Rüstungsteil“ durch den echten Platz ersetzen (Sturmring = Ring, Dimensionsstiefel = Schuhe);
  vor dem Kauf Werte und Item-Stufe zeigen; im leeren Feld rechts Quillon als gezeichnete Figur.
- **Prestige, Empfehlung:** gekaufte epische Teile dürfen nach einem Prestige erneut gekauft werden (kostet wieder Siegel), Legendäres bleibt einmalig.
- **T7:** Bosse bleiben (Entscheidung Nutzer) → nur messen und vorschlagen, Boss-Werte nicht ändern. Spieltest der neuen Bosse vor dem Release.

## T7 – Messung und Ergebnis (23.12.2026, Hauptagent; wiederholt mit Bot tb12 = tb11, ersetzt die tb2-Fassung)

Rohdaten und Tabelle: `Ausgaben/messung/bot-0.6/t7-ergebnis.md` (Bot tb12 aus tb11 mit `mk-tb12.js`, `runt5.ps1`, Ausgabe `out-t7b/`). Die erste Fassung lief mit dem
alten Bot tb2 (ohne Ausweichen vor Boss-Warnungen, ohne Sichtsuche). Ihre Aussagen zu Pyrkarun, Isvaldra und Vorräten waren Bot-Fehler und sind hier ersetzt.

| Klasse | C (nach Aeryx) | C + Vorräte | E (MIMO +10) | R (Teststand) |
|---|---|---|---|---|
| Magier | 18 | 27 | 63 (1× 86) | 100 (1× 63) |
| Krieger | 46 (1× 9) | 46 | 100 | 100 |
| Waldläufer | 46 | 47 | 100 | 100 |
| Nekromant | 16 | 22 | 100 (1× 86) | 85 (1× 100) |
| Bestienzähmer | 67 | 67 | 100 | 100 |
| Geistfüchsin | 19 | 26 | 100 | 100 |

- **Bosse (nichts geändert):** Pyrkarun mit Profil C 56/57 Kämpfe gewonnen, alle 6 Klassen kommen vorbei → **keine Wand**. Isvaldra 45/45
  (C 10/10 mit Bestienzähmer, E 17/17, R 18/18), keine Zeitüberschreitung → **Phase 3 hängt nicht**. Das alte Steckenbleiben lag am Bot ohne Sichtsuche.
  Pyrkarun ist aber knapp: 6/57 Kämpfe mit ≤ 10 % Leben, Magier 100–116 s bei 1–5 % Leben. Merduun (Ebene 20) bremst Magier und Geistfüchsin
  (C 17/20, mit Vorräten 24/24). Boss-Kampfzeit Profil C (Median): 80–100 s je Boss, im Soll 60–90 s bis knapp darüber. E/R 6–13 s.
- **Wo Profil C endet:** Magier, Nekromant und Geistfüchsin auf Ebene 14–30, meist auf normalen Ebenen (Geschosse in Bereich 2, Zonen in Bereich 3), teils an Merduun;
  Krieger und Waldläufer auf normalen Ebenen 46–48 (Portalmagier, Schleierwächter), Bestienzähmer auf 67–77 (Seuchenblob).
- **Kurve 1–100:** bleibt (×250). Normale Ebene E/R 9 s → 20 s, C 16 s → 58 s (Bereich 8). Vorschlag für den Spieltest: Prüfen, ob die drei Fernkämpfer in Bereich 2/3
  zu früh enden. Erst dann über Gegner-Schaden dort reden.
- **Vorräte:** Magier 18 → 27, Geistfüchsin 19 → 26 (etwa ein Bereich), Nekromant 16 → 22 (in der Streuung). Krieger, Waldläufer und Bestienzähmer bleiben gleich:
  Vorräte helfen, wo ein Boss bremst, nicht auf normalen Ebenen → Trank bleibt. Je Zelle 5 Läufe (E/R 3), also dünn (balance-analyst).
- **Siegel je Lauf:** voller Erstlauf ≈ 9.380, Wiederholung ≈ 3.375 (≈ 34 je Ebene, ≈ 26–35 min). Keine Änderung.
- **Zeitüberschreitungen:** 7 von 36 E/R-Läufen, nur Magier und Nekromant, auf Ebene 54, 64 und 84–87. Übrig sind dann feste Gegner
  (Geschütztürme, Kristallmütter, Sporenpilz), teils hinter Deckung. Hauptursache ist der Bot: Er wählt den nächsten Gegner und sucht nur beim Boss eine Schusslinie.
  Spielseitig setzt das Sicherheitsnetz versteckte Gegner erst bei ≤ 3 übrigen um (`reach.endgameAt`). Vorschlag (nicht umgesetzt): Feste Gegner unabhängig davon umsetzen.
- **Gebaut in T7:** Turm-Herausforderungen (Ebene 10/50/100, 25 Bosse, 6 Klassen), geheimer Erfolg „Auf Messers Schneide“, Turm-Rangliste je Klasse/Stufe mit Start-Ebene (best.start, run.start, ohne Migration).

## Stand 0.6 – ehrliche Liste (23.12.2026, neu nach Restumfang 2a–2c, alle Testseiten)

**Tests:** alle 26 Browser-Testseiten und `updater.node.js` grün – zusammen 985/985 (Seiten 826, Updater 159). Gelaufen nach Commit d9c94fe.

**Gebaut seit der letzten Liste (Auftrag Nutzer 23.12.2026):**
1. T7-Messung mit Bot tb12 (tb11) wiederholt. Ergebnis im Abschnitt T7 und in `Ausgaben/messung/bot-0.6/t7-ergebnis.md`. Trank, Bosse und Kurve sind unverändert.
2. Turm-Ergebnis nach Sofort-Tod bei Start ab Ebene 31 korrigiert. „Auf Messers Schneide“ im echten Kampf gegen Pyrkarun ausgelöst und getestet (288b862).
3. **2a Stufen II + III**: Freischaltung nach Ebene 100, Reiter I/II/III im Turm-Menü (LB/RB), Bestebene je Klasse und Stufe, Erstsieg einmal je Bereich über alle Stufen, Messung (49f082d).
4. **2b Endspiel V1**: Turm-Ausrüstung im bestehenden Crafting mit Glüglü und Turmsiegeln aufwerten, +1 bis +10 (becd5e8).
5. **2c Prestige P4 + P1**: Tabelle „vorher → nachher“ mit Verlusten im Prestige-Fenster. Die Hälfte der Boss-Trophäen bleibt, abgerundet (d9c94fe).
6. P3 und V2/P6 stehen in `docs/roadmap.md` unter 0.7 als „Endspiel/Prestige Teil 2“.

**Im Plan für 0.6, aber nicht gebaut:**
1. **P3** tieferer Perk-Pool und **V2/P6** Turm-Prestige-Punkte und Turm-Knoten. Beides auf Wunsch des Nutzers verschoben, steht in der Roadmap.
2. **Tägliche und wöchentliche Turm-Quests:** bewusst nicht gebaut, weil sie Spielern ohne Turmzugang zugelost würden. Gebaut sind Herausforderungen, ein geheimer Erfolg und die Rangliste.
3. **Etappe F:** Spieltest des Nutzers. Offen sind alle neuen Bosse, der Turm 1–100 am Stück, die Stufen II/III, Vorräte, Händler, Aufwerten und Prestige-Fenster.

**Gebaut, aber nicht (voll) geprüft:**
- Die Stufen II/III sind nur mit dem Bot gemessen, mit je 1 Lauf.
  - Ergebnis Stufe II: 6/12 Läufe ganz geschafft. Ergebnis Stufe III: 0–98 Ebenen.
  - Magier, Nekromant und Geistfüchsin sterben in Stufe III schon in Bereich 1.
  - Profil E ist auffällig schwächer als R. Das ist vermutlich ein Profil- oder Bot-Artefakt und ungeklärt.
  - Vorschlag balance-analyst nach dem Spieltest: Schaden in Stufe III 10,9 → ≈ 8.
- Pyrkarun ist mit Profil C keine Wand (56/57), aber knapp. Der Magier gewinnt bei 1–5 % Leben. Merduun bremst Magier und Geistfüchsin (17/20, mit Vorräten 24/24). Ein Mensch-Test mit Profil C fehlt.
- ~~Hänger Ebene 54/64/84–87~~ erledigt (Funktionsstopp-Fixes): Ebene 64 nachgestellt, der Pilz war von 631,1128 aus durch ein Fass verdeckt und ist
  von erreichbaren Stellen aus für alle 6 Klassen treffbar. Feste Gegner ohne Schusslinie werden jetzt sofort umgesetzt, unabhängig von der Gegnerzahl.
  Test über alle 40 Räume: 0 Taschen. Bot tb14 mit Sichtsuche: Magier/Nekromant E/R 12 volle Läufe, 0 Zeitüberschreitungen (vorher 7), längste Ebene 63 s.
  Normale (bewegliche) verdeckte Gegner setzt weiter erst die Ende-Regel (≤ 3 übrig) um, sie laufen aber selbst zum Spieler.
- Ein laufender Kampf-Buff geht beim Laden aus der Rast verloren und gilt als benutzt. Das ist bewusst so, die Restzeit wird nicht gespeichert.
- ~~„Ebene geschafft“ hinter dem Ergebnis nach Sofort-Tod~~ und ~~fehlende Warnung bei misslungenem Speichern nach dem Crafting~~: behoben.
- Das Zurücksetzen eines Platzes setzt die freigeschalteten Stufen zurück, so wie Turm-Zugang, Erstsiege und Siegel (Platzteil).
- Desktop: Der Update-Weg aus der Vorversion (Vorab-Testweg) lässt sich erst beim Release prüfen.

**Seltene Wackler:**
- `tower` – „Zerfall (Spiel) Ebene 99: 2 gebrochen nach 22 s (erwartet 6)“: einmal, während 5 Bot-Browser parallel liefen (Zufall 590303428), ohne Last grün → zeitabhängig.
- `tower` – Ferrumgor „nicht auf der Schiene (1)“, einmal (Zufall 580996731), mit demselben Zufall wiederholt grün.
- Sonst war in dieser Sitzung keine Seite unregelmäßig rot.

## T6 Teil 1b/2 und T7 (c6d9846, ad707d2, c48a7d3, 2b787da) – Befund Berater (23.12.2026)
Commits auf GitHub geprüft, `main` unverändert. Bilder angesehen (Händler, Vorräte, HUD, Rangliste): gut. Tests (974, 159) nur laut Bericht.
- **T7-Messung taugt nicht für Boss-Aussagen: Sie lief mit dem alten Bot `tb2.js`**, der weder Boss-Warnungen/Zonen meidet noch freie Schusslinien sucht. Mit dem T4-Bot
  (Profil C, Start direkt an der Boss-Ebene) schaffen alle 6 Klassen Pyrkarun 18/18 (`out-st10n`) und Isvaldra 18/18 (`out-t4b1-isv-n18`). Die „Wand“ an Ebene 10,
  das Hängen bei Isvaldra und der starke Vorräte-Effekt sind damit sehr wahrscheinlich Bot-Fehler. Deshalb KEINE Änderung an Trank, Bossen oder Kurve.
  → Volle Läufe mit dem neuesten Bot (tb11) wiederholen.
- **Empfehlung Restumfang 0.6 (Nutzer entscheidet):** Schwierigkeitsstufen II/III, Aufwerten mit Glüglü + Siegeln (V1), Prestige-Fenster mit Zahlen (P4) und halbe
  Trophäen (P1) noch in 0.6. Tieferer Perk-Pool (P3) und Turm-Prestige-Punkte/-Knoten (V2/P6) später, erst nach dem Spieltest.

## Restumfang 0.6 (288b862, 8304288, 49f082d, becd5e8, d9c94fe, dbf90d2) – Befund Berater (23.12.2026)
Commits auf GitHub geprüft, `main` unverändert. Bilder angesehen, Bot-Rohdaten `out-t7b` nachgezählt (alle Profile): Pyrkarun 92 von 93, Merduun 77 von 80, Isvaldra 45 von 45 gewonnen.
Tests (985/985) nur laut Bericht.
- **Angenommen:** Stufen II/III mit Reitern, Aufwerten im Crafting, Prestige-Tabelle, Ergebnis nach Start ab Ebene 31. Siegel-Faktor der Stufe ist im Menü eingerechnet (Code gelesen).
- **Vor dem Release klären:** Hänger auf Ebene 54/64/84–87. Sporenpilz auf Ebene 64 bekommt trotz „Sicht frei“ keinen Schaden (Rohdaten: Pilz 848,912 · Spieler 631,1128).
  Eine Ebene darf nie unlösbar sein, in der Hardcore-Regel kostet das den ganzen Lauf. Feste Gegner (`fixed`) unabhängig von `endgameAt` prüfen.
- Stufe III erst nach dem Spieltest anpassen, Datenlage (1 Lauf je Zelle) zu dünn.
- **Danach Funktionsstopp für 0.6:** nur noch Fehler und Ergebnisse aus dem Spieltest des Nutzers.

## Hänger-Fix (ba641e9) – Befund Berater (23.12.2026)
Commit auf GitHub geprüft, `main` unverändert. Bot-Daten `out-t8` nachgezählt: 12 volle Läufe, 1.188 Ebenen geschafft, 0 Zeitüberschreitungen; die 12 „tot“ stehen alle auf Ebene 100
mit 100 % Leben (bekannter Zählfehler des Bots nach dem Sieg). Tests (303) nur laut Bericht.
- **Angenommen.** Fass stand in der Schusslinie, kein Spielfehler; Sicherung für feste Gegner trotzdem gut.
- 0.6 ist damit bereit für Etappe F (Spieltest). Runde 1: Merduun (19), Umbrakhal (49), Isvaldra (59). Runde 2: Morbarg (69), Solvarael (79), Ferrumgor (89), Vorgrath (99).
  Runde 3: Quillon, Vorräte, Aufwerten, Prestige-Fenster. Danach alle Testseiten, dann „Patch hochladen“ nur auf Wort des Nutzers.

### Etappe F – Entscheidung des Nutzers zu den Bossen (23.12.2026)

- Wortlaut: „bosse passen so find das gut balacing werden wir dann sehen wenn wir mehr spieltests haben“.
- Die Bosse bleiben, wie sie sind. Keine Änderung an Bossen, Stufe III (×10,9) oder Randzerfall Vorgrath für 0.6; Feinschliff an den Werten erst, wenn mehr Spieltests vorliegen.
- Welche Bosse im Einzelnen gespielt wurden, hat der Nutzer nicht gesagt.
- Noch offen: Runde 3 (Quillon, Vorräte, Aufwerten, Prestige-Fenster), danach alle Testseiten. „Patch hochladen“ nur auf Wort des Nutzers.

### Etappe F – Runde 3 (23.12.2026)

- Rückmeldung des Nutzers zu Quillon, Vorräten, Aufwerten und Prestige-Fenster: „ja alles gut“. Keine Änderungswünsche, Spieltest damit abgenommen.
- Nächster Schritt in VS Code: alle Testseiten, Patchnotes prüfen, Zusammenfassung gegenüber 0.5.1. Version, Datum und Release erst, wenn der Nutzer dort „Patch hochladen“ sagt.

### Release-Vorbereitung 0.6 (323bedf) – Befund Berater (23.12.2026)

- Angenommen. Selbst geprüft: 323bedf ist die Spitze von `patch/0.6`, `main` unverändert 1a6318f, neuestes Release weiter v0.5.1; Testsumme ergibt 986; Patchnotes 47/5/17/10; alte Bereichsnamen sind raus. Testlauf und Spielstand-Prüfung selbst nur laut Bericht.
- **Herkunft der 5 Klassenporträts geklärt:** per Code gezeichnet, nicht aus einem Bildgenerator. Quelle: `Ausgaben/klassen-portraets-neu.html` (SVG-Pfade, keine eingebetteten Bilder, 02.12.2026), Ergebnis `Ausgaben/klassen-portraets-neu.png`; die fünf Dateien in `assets/portraets/` sind bytegleich mit `Ausgaben/portraets/`. Kein Hindernis für 0.6. Quelle nicht löschen.
- Für Steam (0.7) klären: Ob von einer KI geschriebener Zeichencode im KI-Fragebogen angegeben werden muss. Im Zweifel angeben.
- Update aus der Vorversion: 0.5.1 kann sich noch nicht selbst aktualisieren, dort kommt nur der Hinweis auf das neue Release. Der Prüfschritt gilt laut CLAUDE.md ab 0.6.1.
- Übrige offene Punkte (feste deutsche Texte, Raumnamen, Stufen II/III, Pyrkarun/Merduun, wackelige Tests) blockieren 0.6 nicht.

### 0.6 veröffentlicht – Befund Berater (23.12.2026)

- Test der Vorabversion durch den Nutzer: „Ja, alles passt“ (Start, Spielstand, Turm-Ebene, Neustart). Danach freigegeben.
- Selbst geprüft: v0.6 ist neuestes Release, Prüfsumme gleich der getesteten Vorabversion, Download-Knopf auf mimofantasy.de führt auf v0.6, `main` unverändert 1a6318f.
- Nächstes: Rückmeldungen zu 0.6 sammeln (Balancing der Bosse, Stufen II/III); Fehler gehen in 0.6.1. 0.7 beginnt erst auf Wort des Nutzers.

### Entscheidung des Nutzers: Steam wartet (23.12.2026)

- Wortlaut: „lass mit steam noch warten bin noch nicht soweit nächtest jahr erst“.
- Steam (Konto, Erfolge, Cloud, Online-Rangliste, Shopseite, Trailer) kommt aus 0.7 heraus und frühestens 2027, Zeitpunkt nennt der Nutzer. Ein genauer Patch ist nicht festgelegt.
- 0.7 damit: Optik (Figuren, Gegner, Effekte, Welten samt Bossen, Menüs) und Musik. Prestige-Ausbau (P3, V2, P6): Empfehlung Berater später, vom Nutzer noch nicht entschieden.
- `docs/roadmap.md` nennt Steam noch unter 0.7: beim Start von 0.7 in VS Code anpassen.

### Entscheidung des Nutzers: 0.7 jetzt bauen, Hotfixes für 0.6 nebenher (23.12.2026)

- Wortlaut: „können 0.7 doch schon fertig machen daswenn wir soweit sind direkt hochladen und zwischendurch hotfixes an 0.6 geht doch klar“.
- Fund in `publish.ps1` (nur gelesen): Für Desktop-Hotfixes neben 0.7 fehlt der Weg. `-DesktopRelease` baut aus dem Ordner des Skripts und nimmt kein `-Source`; `-FetchMain` lehnt den Tag `v0.6` ab. Vor dem ersten 0.7-Code als Etappe 0 lösen und mit Probelauf prüfen.
- Speicherformat: Ein 0.6.x-Hotfix darf keine Formatnummer benutzen, die 0.7 schon anders belegt.

### 0.7 Etappe 0 und Plan – Befund Berater (23.12.2026)

- **Hotfix-Weg angenommen.** Selbst geprüft: `patch/0.6.1` (e4c76ef) stammt direkt von v0.6 (0412d93), ein Commit, nur CHANGELOG.md und patchnotes.js; `patch/0.7` (ef3d3ce) von `patch/0.6` (02b38a2); `main` 1a6318f, neuestes Release v0.6, kein neuer Tag. Tests und Probebau nur laut Bericht. `patch/0.6.1` darf stehen bleiben.
- **Plan 0.7: Reihenfolge gut, Boss-Teil muss korrigiert werden.** Die am 19.12.2026 vom Nutzer beschlossenen Steckbriefe (`Ausgaben/welt-bosse-ideen-2026-12-19.md`, „Ja, alle übernehmen“) und die Vorlagen `Ausgaben/0.7-bosse/` fehlen. Ursache: Der Berater-Prompt für 0.7 hat sie nicht genannt.
  - Widersprüche: Drache mit Überflug (Beschluss: bleibt am Boden); MIMO-Wächter mit Aspektwechsel/Teleport (Beschluss: nur Portal-Regel); Waldgeist, Frostriese, Knochenkönig, Kristallwächter mit neuen Ideen statt der beschlossenen Signaturen; Aeryx ohne Phase 4 „Windstille“.
  - „Radius 36–46, alles unverändert“ passt nicht zu den Steckbriefen (r 40–58, Vorwarnungen ≥ 1,0 s, mehr Phasen) → Boss-Balance gezielt nachmessen.
  - Bau-Reihenfolge der Bosse laut Beschluss: Aeryx → Waldgeist → Frostriese → Drache → Knochenkönig → Kristallwächter → MIMO-Wächter. Stilprobe Vulkan und MIMO nur für die Optik.
- Offene Entscheidungen, schon früher geklärt: 1 violett · 2 Zierschrift nur für Überschriften · 4 neue Titelfiguren · 5 Stab rechts · 6 Fellkragen und Klauen, Test nebeneinander · 7 siehe oben · 12 Hintergrund je Welt, Nacht als Standard.
- Empfehlung Berater, gilt mit Absenden der Nachricht durch den Nutzer: 3 sanft pulsierender Rand in Klassenfarbe für MIMO. 8–11 und 13 erst in der jeweiligen Etappe.

- **0.7, offene Entscheidung 9 geklärt (Nutzer, 23.12.2026: „Ja, Glimmhut“):** Der Pilz-Händler im Glüglü-Shop heißt Glimmhut. In `docs/patch-0.7-plan.md` beim nächsten VS-Code-Auftrag nachtragen. Entscheidung 11: Vorlagen für Abzeichen liegen vor (`docs/menue-optik-0.7.md`), Einbau mit den Menüs.

### 0.7 E0 und Magier-Entwurf 1 (5366c17) – Befund Berater (23.12.2026)

- **Plan und E0 angenommen.** Welt-Bosse entsprechen den Steckbriefen, Reihenfolge stimmt. Geprüft: Commit nur Doku, `main` 1a6318f, Live v0.6.
- **Magier: Empfehlung zweite Runde, noch nicht einbauen** (alle 5 Bilder angesehen, mit `konzept-magier-final` und `vorlage-titel-final` verglichen).
  - Gut: Blickrichtung sofort erkennbar, Stab rechts, drei Stufen auch klein trennbar, klare Silhouette, kein Orange.
  - Spielfigur: Hutspitze zu schmal und kantig (wirkt wie Dolch/Kompassnadel) → breiter, runder Kegel nach hinten. Umhang zu schmal und kurz (wirkt wie eine Krone) → breiter Fächer, der seitlich über die Krempe reicht. Schultern und Hände kaum sichtbar.
  - Titelfigur: deutlich einfacher als die Vorlage (großes glattes Gesicht, dünner Umhang ohne Zacken und Kragen, schlichter Stab).
- Leistung `worlds` 13,2/13,9 ms (Grenze 12) bei unverändertem Spielcode: offen, in Ruhe wiederholen und mit dem Stand v0.6 vergleichen, bevor F1 eingebaut wird.

### 0.7 Magier-Entwurf 2 (f9e141e) – Befund Berater (23.12.2026)

- 6 der 7 Bilder angesehen (nicht `magier-gross-dunkel`), Commit nur Doku, `main` 1a6318f, Live v0.6. **Empfehlung: abnehmen und einbauen**, Kleinigkeiten beim Einbau mitnehmen. Die Abnahme liegt beim Nutzer.
- Gut: Umhang-Fächer, Hutkegel, Ärmel und Hände, MIMO auch auf Eis klar erkennbar; Titelfigur viel näher an der Vorlage.
- Beim Einbau: Legendär-Goldsaum zu matt und nur eine goldene Zacke im Stand → durchgehender heller Saum. Titelfigur: Leuchten bei MIMO nur am Hut, Goldlinien ragen neben den Händen heraus, Umhang dreieckig.
- Leistung: Grenze 12 ms im Test nicht lockern. Für F1 zählt der Vergleich vorher/nachher im Wechsel auf demselben Rechner. Vor dem Release muss `worlds` trotzdem grün sein oder die Messumgebung geklärt werden.

- **Abnahme durch den Nutzer (23.12.2026): „Ja, gefällt mir“.** F1 darf eingebaut werden, sobald er die Nachricht an VS Code schickt.

### Erster echter Spielstand aus 0.6 (Nutzer, 23.12.2026 21:46) – Befund Berater
- Kopie: `Ausgaben/spieltest-nutzer-0.6-ebene40.mbsave` (nur gelesen, Original unverändert). Format 22, Geistfüchsin, Stufe 51, 0 Prestige.
- Turm: Lauf aktiv, Ebene 40 geschafft (4 Bosse besiegt: Pyrkarun, Merduun, Torgrund, Voltharr; 1 Tod insgesamt, vor diesem Lauf). Zweiter Lauf Ebene 11–40 ohne Tod in etwa 47 Minuten Uhrzeit (Pausen eingeschlossen). 1.782 Turmsiegel, davon bisher fast nichts ausgegeben.
- Nutzer trägt teils sehr alte Teile (Rüstung Stufe 13, Stiefel 18, Helm 27), obwohl im Rucksack Stufe 47–70 liegt; 5 Talentpunkte frei. Prüfen, ob das Spiel bessere Gegenstände und freie Talentpunkte deutlich genug zeigt (Etappe M2). Einzelfall, noch kein Balance-Befund.
- Gesamtlautstärke steht auf 0: Rückmeldungen zu Klang und Klangkulisse sind mit diesem Stand nicht möglich.
- Als echter 0.6-Stand für die Formatregel R3 geeignet; Aufnahme ins öffentliche Repository nur mit Zustimmung des Nutzers.

### Neue Idee: Waffenboni und Wandelsteine (Nutzer, 23.12.2026) – beschlossen: direkt nach 0.7
- Original, Skizze und Abgleich: `Ausgaben/waffen-idee/`. Reihenfolge: 0.7 wie geplant fertig, dann Waffen-Update, danach Paladin + erster Dungeon. Hämmer statt Steine: Wandelhammer, Feinhammer, Goldener Hammer. Fahrplan (`docs/roadmap.md`) trägt VS Code nach.

### 0.7 F1 Magier eingebaut (cafbf1d, 23.12.2026) – Befund Berater
- Alle 9 Bilder angesehen. Commit auf `patch/0.7`, `main` 1a6318f und Release v0.6 unverändert. Tests (478/478) und Messung laut Bericht, nicht selbst gelaufen.
- Erfüllt: heller Goldsaum, MIMO-Leuchtrand um die ganze Titelfigur, Striche an den Händen weg, gezackter runder Umhang, Mischungen stimmig, Gegenstände unterscheidbar.
- Problem: Im echten Spiel verdecken bei voller MIMO-Ausrüstung Flügel, zwei Ringe und Leuchten die Figur (`f1-szene-80-mimo.png`). Empfehlung wie art-director: Flügel und Bodenring abschwächen, Helm-Goldring weg; nie zwei Ringe gleichzeitig, nichts gestrichelt.
- Empfehlung: MIMO-Hutband und Stabfassung türkis/weiß, weil ein einzelnes MIMO-Teil sonst wie Legendär aussieht. Entscheidung Nutzer (Entwurf 2 war mit Gold abgenommen).
- Prüfen: MIMO-Kugel ist in der Draufsicht eine dunkle Scheibe, in der Titelansicht weiß; einzelner heller Punkt nur auf einer Schulter bei Episch und Brustpanzer (`f1-teile.png`, `f1-stufen.png`).

### Fehlersammlung 0.6 (für 0.6.1, noch kein Auftrag)
1. **Goldene Turm-Unikate zeigen den Namen eines MIMO-Effekts** (Nutzer, 23.12.2026, Donnerhammer). `js/ui/inventoryMenu.js:354` (auch in v0.6) nimmt den Namen über den Grundeffekt (`t.passives`), nicht über das getragene Teil (`t.passiveDefs[eff]`). Beispiel: Donnerhammer steht in „Werte durch Ausrüstung“ als „Sternenregen“ statt „Donnerschlag“. Nur Anzeige: `player.passiveDef` rechnet mit den richtigen, schwächeren Werten.
   Dazu `css/style.css` `.tt-passive`/`.tot-passive`: Kasten immer MIMO-Rosa, auch bei Legendär → bei legendären Teilen Gold. Test: jedes der neun legendären Unikate zeigt seinen eigenen Effektnamen; mit MIMO-Teil gleichen Effekts gilt der MIMO-Name. Auch in 0.7 beheben.
2. **Sackgasse in der Rast mit Maus und Tastatur** (Nutzer, 23.12.2026). „In der Rast bleiben“ oder Esc schließt das Rast-Fenster. Danach öffnet es sich nicht wieder: Der Turm-Knopf steht nur in der Weltkarte (in der Rast gesperrt, `TOWER_REST_OK`) und in „Alle Menüs“ (nur Controller, `padOnly`). Gleich in v0.6. Umweg: Esc → „Zum Titelbildschirm“ → Spielen → M → Turm → „Lauf fortsetzen“.
   Vorschlag: in der Rast gut sichtbarer Knopf „Weiter zu Ebene X“ in der Kampfanzeige, dazu M öffnet in der Rast das Rast-Fenster statt der Sperrmeldung. Test: Rast schließen, dann nur mit Tastatur, nur mit Maus, nur mit Controller und per Touch weiterkommen. **Wichtigster Fund für 0.6.1.** Auch in 0.7 beheben.

### 0.7 F1 Magier Runde 2 (0d7b929, 23.12.2026) – Befund Berater
- Bilder angesehen (Kampf, Ausschnitte vorher/nachher, Titel, Angriff, drei Prüfblätter). Empfehlung: abnehmen. Hut, Umhang und Stab sind bei voller MIMO-Ausrüstung im Kampf klar erkennbar. `main` 1a6318f und Release v0.6 unverändert. Tests und Messung laut Bericht.
- Mit F2 erledigen: Aufleuchten beim Angriff ist groß und deckend → kleiner und durchsichtiger, bei hohem Tempo schwächer. Legendär/Episch: Amulett- und Ringflecken liegen noch auf den Armen → wie bei MIMO klein und blass. MIMO-Kugel verschwindet auf hellem Boden → dunkle Kontur. Kapuze und Helm: hellerer Rand. Eis-Glitzern weicher.
- `worlds` weiter über 12 ms (auch vorher): vor dem Release von 0.7 klären.
- **Abnahme durch den Nutzer (23.12.2026): „Ja, gefällt mir“.** F1 ist fertig, F2 beginnt, sobald er die Nachricht an VS Code schickt.

### Zweiter echter Spielstand aus 0.6 (Nutzer, 23.12.2026 23:01): „es ist einfach zu leicht“ – Befund Berater
- Kopie: `Ausgaben/spieltest-nutzer-0.6-waldlaeufer-ebene100.mbsave` (nur gelesen). Waldläufer, Stufe 95, 0 Prestige, MIMO-Welle 44.
- **Turm Stufe I ganz geschafft: Ebene 1–100 in einem Lauf, 0 Tode im Turm** (2 Läufe, 110 Ebenen, 11 Boss-Siege). Ausrüstung gemischt: 3 MIMO, 4 legendär, nur die Waffe aufgewertet (+8). 9.927 Siegel, nichts gekauft. Stufe II ist frei, noch nicht gespielt.
- **Hauptverdacht: Lebensraub ohne Grenze** (`combat.js`: Heilung = Schaden × Anteil). Handrechnung ohne Aufwertung, Begleiter und Durchschlag, Dauerfeuer auf ein Ziel: ≈ 20.000–23.000 Schaden/s, 3 % Lebensraub ≈ 600–700 Leben/s bei 1.239 Leben → in etwa 2 s wieder voll. Der erste Spielstand
  (Geistfüchsin, Ebene 11–40 ohne Tod) hatte 6 %. Zwei Spielstände desselben Spielers, noch kein Beweis.
- Zweiter Punkt: Krit-Chance am Deckel (95 %) und Krit-Schaden ≈ ×5,3. Boss 100 rechnerisch ≈ 40–45 s (Soll 60–90 s).
- **Vorschlag, noch kein Auftrag:** Heilung durch Lebensraub pro Sekunde auf einen Anteil des Höchstlebens begrenzen (Startwert zum Messen: 8–10 %), trifft starke Figuren und lässt schwache in Ruhe. Mit beiden Spielständen und Profil C vorher/nachher messen.
  Gegnerwerte und Bosse erst danach anfassen. Kein Speicherformat betroffen, also auch in 0.6.1 möglich. Vorher Rückmeldung zu Stufe II abwarten (Leben ×13, Schaden ×3,3).
- **Korrektur nach Rückfrage (Nutzer: Lebensraub nicht das Hauptproblem, „die Bosse müssten einen auch one-hitten, wenn du in der roten Zone stehst, so ungefähr“): Er hat recht.** Handrechnung für diesen Waldläufer (1.239 Leben, Rüstung ≈ 70 → 76 % weniger Schaden, `armorConstant` 22, Turm Stufe I):
  der jeweils stärkste Treffer kostet bei Pyrkarun 12 %, Merduun 13 %, Torgrund 11 %, Voltharr 19 %, Umbrakhal 15 %, Isvaldra 20 %, Morbarg 25 %, Solvarael 26 %, Ferrumgor 22 %, Vorgrath 26 % des Lebens. Niemand muss ausweichen.
  Gerechnet mit der Endausrüstung, im Lauf war er teils schwächer; Einzeltreffer, ohne Mehrfachtreffer. Ursache: Rüstung wächst je Stufe und hat keine Grenze, Leben wächst mit, Boss-Schaden ist fest.
- **Neuer Vorschlag, noch kein Auftrag:** Große angekündigte Boss-Angriffe (rote Zone) kosten mindestens einen Anteil des Höchstlebens, an Rüstung vorbei. Wert je Treffer = der größere aus heutigem Schaden und Mindestanteil.
  Startwerte zum Messen, Stufe I: normale rote Zone 25 % (Ebene 10) bis 45 % (Ebene 100), der große Signatur-Angriff je Boss 50 % bis 90 %. Stufe II/III: Signatur-Angriff tödlich.
  Nicht für Dauerflächen, Mehrfachtreffer und Begleiter (sonst Tod durch Summe). Ausweichen, Block, Schild und „Letzter Widerstand“ wirken weiter. Nur wo die Warnzeit für die langsamste Klasse reicht; schwache Figuren (Profil C) mitmessen, Pyrkarun ist für Magier schon knapp.
  Lebensraub-Grenze zurückgestellt, erst nach dieser Messung neu bewerten. Ersetzt „Bosse nicht ändern“ nur, wenn der Nutzer zustimmt.
- **Entscheidung des Nutzers (23.12.2026): Der große Angriff jedes Turm-Bosses ist in allen Stufen, auch Stufe I ab Ebene 10, sofort tödlich** (statt 50–90 %). Hebt „Bosse nicht ändern“ dafür auf. Normale rote Zonen: 25 % (Ebene 10) bis 45 % (Ebene 100) des Höchstlebens als Startwert, Stufe II/III mehr.
  Umsetzung beachten: genau ein großer Angriff je Boss, eigenes unverwechselbares Warnzeichen (Form und Ton, nicht nur Rot), längere Warnzeit, sichere Stelle für die langsamste Klasse immer erreichbar, nie zusammen mit einer zweiten Warnung, die den Weg versperrt, nie aus einem Begleiter oder einer Dauerfläche.
  Vorschlag Berater: Ausweichrolle, Block/Schild und „Letzter Widerstand“ retten weiter (dafür trägt man sie). Im Ergebnisfenster steht, welcher Angriff getötet hat. Welt-Bosse noch offen. Zeitpunkt (0.6.1 oder 0.7) noch offen.
- **0.6.1 beauftragt (Nutzer, 23.12.2026: „ja 0.6.1“):** nach F2, drei Punkte: Boss-Treffer, Weg aus der Rast, Effektname/-farbe goldener Unikate. Nachricht an VS Code geliefert. Veröffentlichen nur auf „Patch hochladen“ + „Ja“.
- **Vierter Punkt für 0.6.1 (Nutzer, 23.12.2026): „Im Turm muss es mehr Mobs geben. Dass nicht so viel durch die Gegend fliegt, ist ganz gut.“** Handrechnung aus Budget und Kosten je Gegner (Mittelwerte, ohne Eliten): Bereich 1 nur 12–14 Gegner je Ebene, davon 45 % im ersten Schub, also etwa 6; Bereich 5 18–24;
  übrige Bereiche am Anfang 43–92, auf Ebene 9 nur 23–41. Zum Bereichsende werden es weniger, weil teure Gegner dazukommen. Obergrenze gleichzeitig 40 wird selten erreicht.
  Vorschlag: zusätzliches „Fußvolk“ nur aus Nahkämpfern des Bereichs mit weniger Leben, eigener Zähler neben dem Budget; Fernkämpfer und Geschosse nicht mehr als heute. Ziel 35–50 (früh) bis 80–110 (spät) je Ebene.
  EP, Glüglü, Siegel und Beute je Ebene insgesamt gleich, sonst wird der Spieler noch schneller stark. Gleichzeitig höchstens 40, mehr nur nach Messung. Bereich 10 beginnt schon mit ≈ 90, dort vor allem das Ende auffüllen.

### 0.7 F2 Magier-Effekte und Beute (930d326, 23.12.2026) – Befund Berater
- Bilder (Kampf, Zauberblätter, Beuteblatt, je vorher/nachher) angesehen. In den Datendateien `abilities.js`, `talents.js`, `effects.js`, `items.js` nur Farben und Aussehen geändert, soweit der Vergleich sichtbar ist. `main` 1a6318f, v0.6 und patch/0.6.1 (e4c76ef) unverändert. Tests und Messung laut Bericht.
- Sehr gut: Meteor-Vorschau sieht nicht mehr wie eine Gegnerwarnung aus, rote Warnungen liegen über den eigenen Zaubern, Legendär und MIMO unterscheiden sich durch die Form. Empfehlung: abnehmen.
- Noch in F2: gestapelte Schadenszahlen verdecken in der Kampfszene die Mitte samt Warnungen; MIMO-Beute wirkt im dunklen Schattenreich blass und grau; Säulen von Episch/Legendär auf Eis schwach; Beutenamen überlappen; Feuer besteht vor allem aus vielen dünnen Goldringen → weniger Ringe, mehr Flammenform.
- „Gold nur Legendär“ gilt für Gegenstände, nicht für Zauber (Empfehlung): Magier-Feuer bleibt gold-weiß. Deckkraft-Regler: Empfehlung nicht bauen.
- **Für 0.6.1 wichtig:** Die neue Reihenfolge „eigene Zauber unter Gegnerwarnungen“ gibt es in 0.6 nicht. Das Zeichen des Todesangriffs muss dort trotzdem über Zaubern, Schadenszahlen und Partikeln liegen.

### 0.7 F2b Nachbesserung (abc5d85) und Nachtauftrag 24.12.2026 – Befund Berater
- Kampfszene und Beuteblatt angesehen: Schadenszahlen verdecken die Mitte nicht mehr, Beutenamen überlappen nicht, MIMO-Beute im Schattenreich etwas kräftiger, der Name dort noch gedämpft. `main` 1a6318f und v0.6 unverändert. Tests laut Bericht.
- Der Nutzer hat für die Nacht ab 3:20 Uhr selbstständige Arbeit samt Entscheidungen freigegeben: 0.6.1 fertig bauen, danach F3–F8. Auftrag: `Ausgaben/nachtauftrag-2026-12-24.md`. Kein Release.

### Nachtarbeit 24.12.2026 (0.6.1 und 0.7 F3–F8, G1) – Befund Berater
- Per GitHub geprüft: `patch/0.6.1` 168dbb4, `patch/0.7` 3b12dce, `main` 1a6318f und v0.6 unverändert, kein neues Release, kein Tag. Tests und Messungen laut Bericht (`Ausgaben/nachtbericht-2026-12-24.md`), nicht selbst wiederholt. Nach dem letzten Commit lief nur die Turm-Seite, kein Gesamtlauf.
- Angesehen: Vorderansichten aller fünf Klassen, Begleiterblatt, Blatt Vulkan/Eis/Schatten, Szenen Wald, Eis, Schatten, Waldläufer, Nekromant, 0.6.1 Pyrkarun und Ebene 1. Klassen klar unterscheidbar, Seltenheitsfarben stimmen, Todeszeichen (schwarz-weißer Rand, Schädel) unverwechselbar. Empfehlung: Look abnehmen.
- Offen beim Look: Im Schattenreich sind dunkle Gegner trotz Rand schwer zu sehen (bei Welten/Hintergrund mitlösen). Minotaurus als einziger normaler Gegner im alten Look, Empfehlung: neu zeichnen.
- **Vor der Freigabe von 0.6.1 klären:** Schwache Figuren kommen mit Fußvolk im Bot-Lauf oft früher zu Fall (Magier Ebene 28/18/3/28 → 6/1/5/18, Füchsin 28/19/8/27 → 7/17/5/33; nur vier Läufe je Klasse, stark schwankend). Der starke Spielstand des Nutzers zeigt das nicht.
  Weniger Fußvolk-Schaden hilft kaum (nur 3–5 % des Schadens). Vorschlag: im ersten Bereich Fußvolk erst ab dem zweiten Schub, danach mit mehr Läufen neu messen.
- **Entscheidung des Nutzers (24.12.2026): Minotaurus wird neu gezeichnet** (Doppelaxt, ohne hellen Kragen, passend zu den übrigen G1-Gegnern). Nur Aussehen, Werte bleiben.

### 0.7 G1-Nachtrag Minotaurus (58dc108, 24.12.2026) – Befund Berater
- Alle drei Bilder angesehen, Commit geprüft: in `enemies.js` nur `form: 'minotaur'` ergänzt, Werte gleich. `main`, v0.6 und `patch/0.6.1` (168dbb4) unverändert. Tests und Messung laut Bericht. Empfehlung: abnehmen, Kann-Punkte (Augen, Hörner) nicht nötig.
- Im Spieltest beachten: Das Bild ist mit Hörnern etwa 68 px hoch, die Trefferfläche nur 40 px. Falls Schüsse sichtbar durch Hörner oder Fell gehen, das Bild etwas verkleinern, nicht die Trefferfläche ändern.
- Nächster Schritt: 0.6.1 (Fußvolk im ersten Bereich erst ab dem zweiten Schub, Messung), Nachricht geliefert, noch nicht bearbeitet.

### 0.6.1 Fußvolk ab Schub 2 (24.12.2026, nur lokal) – Befund Berater
- Laut Bericht (12 Seeds je Klasse) reicht es nicht: Geistfüchsin 20,5 ohne Fußvolk / 8,8 vorher / 10,6 nachher, Magier 17,3 / 11,6 / 9,7, Nekromant 12,0 / 8,4 / 11,5. Fußvolk fängt eigene Geschosse ab und deckt so die Fernkämpfer. Messdaten nicht selbst nachgerechnet.
- Empfehlung: Variante A (Fußvolk im ersten Bereich erst im letzten Schub), gemessen mit einem Bot, der Fußvolk zuletzt angreift, 24 Seeds. Reicht das nicht, dort zusätzlich halb so viel Fußvolk, dann Schluss mit Messen und Spieltest durch den Nutzer.
- Variante B (Geschosse fliegen durch Fußvolk) nicht im Hotfix: ändert das Kampfgefühl aller Klassen in allen Bereichen.

### 0.6.1 Fußvolk erst im letzten Schub (0fff9bc, in 0.7: 3461dd6, 24.12.2026) – Befund Berater
- Änderung am Commit geprüft: nur Bereich 1 (`fromPush: 2`), Gesamtzahl gleich, kein Speicherformat. Hotfix-Ordner und Branch bei beiden Spieldateien gleich. `main` 1a6318f und v0.6 unverändert. Tests (987/987) und Messung (16,8 → 15,2 Ebenen, Grenze 3) laut Bericht.
- Bau von 0.6.1 abgeschlossen, keine weitere Messung. Es fehlen: Spieltest des Nutzers (besonders Ebene 7–9), dann „Patch hochladen“ + „Ja“, Vorabversion, Updatetest, Freigabe.

### Update 0.6 → 0.6.1 lädt nicht (24.12.2026) – Befund Berater, blockiert die Freigabe
- Vom Nutzer im Updatetest gefunden, mit Profilkopien nachgestellt und mit einer Protokollkopie belegt: `check()` in `desktop/updater.js` bricht mit NetError „unvollständig“ ab, ohne Meldung an den Spieler.
- Ursache: GitHub schickt die API-Antwort gzip-komprimiert. `content-length` ist die komprimierte Größe, Electron liefert entpackte Daten. `_netFetch` vergleicht beides (`total !== expected`).
  Gemessen mit Electron: `tags/v0.6.1` 2.610 gegen 10.787 Byte, `latest` 16.606 gegen 43.431 Byte, je 3 von 3. Mit `Accept-Encoding: identity` stimmen beide Größen, 6 von 6. Ein früherer Lauf mit einer Profilkopie hat geladen, der Fehler tritt also nicht immer auf.
- Betrifft auch `releases/latest`, also alle Spieler mit 0.6, Hinweis und Laden. `updater.js` gehört zum Programm und kommt nicht mit dem Spieldaten-Paket: Wer 0.6 hat, braucht einmal das volle ZIP.
- Paket v0.6.1 selbst ist in Ordnung (Signatur, Inhalt, Einbau geprüft).
- Empfehlung: in 0.6.1 beheben, `minDesktop` auf 0.6.1, Vorabversion v0.6.1 ersetzen (Zustimmung des Nutzers nötig), nicht freigeben.

### 0.6.1 Updater-Reparatur (23eeae6, in 0.7: 2cd3d33, 24.12.2026) – Befund Berater
- Änderung an `desktop/updater.js` gelesen: Abfrage ohne Kompression, Größenvergleich nur bei unkomprimierter Antwort, Obergrenzen gelten weiter, Signaturprüfung nicht verändert. `MIN_DESKTOP` 0.6.1, im signierten Anhang ebenso.
- Vorabversion v0.6.1 neu angelegt (Tag 23eeae6, vier Anhänge), freigegeben ist weiter v0.6, `main` 1a6318f. Testordner `Desktop\MIMO-Test-0.6.1` und Verknüpfungen geprüft (eigene Profile). Netztest, Testbau und Testseiten (1008/1008) laut Bericht.
- Es fehlt nur der Test des Nutzers (A und B) und sein OK. Nach der Freigabe Mitspieler informieren: einmal von Hand laden.

### 0.6.1 freigegeben (24.12.2026) – Befund Berater
- Geprüft: neuestes Release v0.6.1 mit vier Anhängen, Download-Seite führt auf v0.6.1 (144.348.631 Byte), `main` 1a6318f unverändert.
- Updates kommen ab 0.6.1 nur mit der Einstellung „Updates laden“ von selbst, sonst als Hinweis. Mitspieler-Text entsprechend berichtigt.
- Nächster Schritt 0.7: G2, zuerst nur die Mini-Bosse, danach Entfesselte und eingefrorene Gegner (Wochenlimit 88 %, Reset 29.12.).

### 0.7 G2 Mini-Bosse, Entfesselte, Eingefrorene (07ddbf3, 3e50359, 94b1bce, 24.12.2026) – Befund Berater
- Drei Übersichtsblätter, Gedränge-Blatt und Eisreich-Szene angesehen. In `enemies.js` nur `form` bei drei Mini-Bossen ergänzt, Werte gleich. `main` 1a6318f und v0.6.1 unverändert. Tests und Messung laut Bericht. Empfehlung: abnehmen.
- Einziger Punkt: Windstreifen bei „schnell“ sind in Originalgröße kaum zu sehen, vor allem bei großen und dunklen Gegnern (Höllenhund). Etwas länger und kräftiger, sonst bleibt nur das Symbol.
- Nächster Schritt laut Plan: WO1 Vulkanische Hölle und WO2 MIMO-Dimension, nur Optik, als Stilprobe. Danach Freigabe des Nutzers, bevor Bosse und weitere Welten folgen. Dunkle Gegner im Schattenreich gehören zu WB5.

### 0.7 WO1 Vulkan, WO2 MIMO-Dimension, Windstreifen (4e05285, f0dfc4e, 53aa523, 24.12.2026) – Befund Berater
- Zehn Bilder angesehen (Ecke, 80 Gegner, Boss, Beute, leer, Windstreifen). `main` 1a6318f und v0.6.1 unverändert. Tests und Messung laut Bericht.
- Sehr gut: Gegner, Beute und Warnkreise heben sich klar vom Boden ab, Ränder mit Lava und All sehen stark aus, Windstreifen jetzt gut sichtbar.
- Verbessern: Die Vulkanmitte wirkt ohne Rand eher wie eine graue Höhle, es fehlt die Hitze. Etwas wärmerer Basalt und einige Glutfugen mehr, weiter matt und unter den Warnfarben. MIMO-Mitte sehr dunkel, Glasplatten und Runen etwas deutlicher.
- Empfehlung: Stil freigeben, diese Punkte nachbessern. Freigabe des Nutzers steht noch aus. Danach WB0 (Bausteine) und WB1 Aeryx.

### Notiz für NACH 0.7 (Nutzer, Spieltest 24.12.2026): Beute nach dem letzten Turm-Boss – jetzt nicht bauen
- Beobachtung: Nach Vorgrath (Ebene 100), dem Boss mit der höchsten MIMO-Chance, fliegt man sofort raus und hat keine Zeit zum Looten.
- Code (`js/main.js`, `onFloorComplete`, `r === 'done'`): `pickups.clear(true, true)` und direkt `showTowerResult`. Legendäre und MIMO-Teile sollen dabei ins Inventar kommen, der Spieler sieht sie aber nicht fallen und erfährt nicht, was er bekommen hat. Im Spiel nicht nachgestellt.
- Vorschlag: Nach dem Sieg im Raum bleiben, Beute fällt sichtbar und lässt sich in Ruhe aufsammeln, Knopf „Turm verlassen“ statt sofortigem Ergebnis. Ergebnisfenster zeigt die Beute des Bosses. Vergessenes wird wie bisher mitgenommen.
- Beim Bau prüfen: Sieg und Bestwert sofort speichern, Schließen des Spiels in dieser Zeit darf weder Sieg noch Beute kosten.
- Laut `pickups.clear` werden nur Legendär/MIMO (immer), Episch (solange Platz ist) und seltene Materialien mitgenommen. Glüglü, normale Teile und einfache Materialien am Boden verfallen, auf Ebene 100 also wirklich ein Verlust.

### Spielbericht Mitspieler (Waldläufer 115, 24.12.2026) – Vorschlag für NACH 0.7, noch nicht entschieden
- Stand: `Ausgaben/spieltest-freund-0.6-waldlaeufer115.mbsave`, gespielt mit **0.6** (ohne Fußvolk und Todesangriffe aus 0.6.1). Turm Stufe I und II je von Ebene 1 bis 100 geschafft, Stufe III bis Ebene 11. Vier Läufe, ein Tod im Turm. Prestige 0, 16 MIMO-Teile gefunden.
- Stufe I und II waren in 0.6 damit auch für diese starke Figur schaffbar. Ein zweiter Hinweis, dass der Turm für starke Figuren zu leicht war; mit 0.6.1 neu beurteilen.
- Wunsch: „Bitte lasse alle Gegner im Turm zur selben Zeit spawnen.“ Heute: drei Schübe (45/35/20 %), der nächste erst bei höchstens 6 lebenden Gegnern (`nextPushAt`), höchstens 40 gleichzeitig.
- Vorschlag: Stufe II und III ohne Schübe, alles sofort (bis 40 gleichzeitig, der Rest rückt sofort nach). Stufe I behält Schübe, der nächste kommt aber früher. Bereich 1 in Stufe I nicht anfassen (Fußvolk erst im letzten Schub, 0.6.1). Vorher messen, starke und schwache Figuren, dazu die Leistung.
- **Entscheidung des Nutzers (24.12.2026): so einplanen, nach 0.7.** Stufe II und III ohne Schübe (alles sofort, höchstens 40 gleichzeitig, Rest rückt nach); Stufe I behält Schübe, ab Ebene 11 kommt der nächste früher, Ebene 1 bis 9 bleibt. Zusammen mit der Beute nach dem letzten Turm-Boss bauen. Muss noch in `docs/roadmap.md` (macht VS Code).

### Nachtschicht auf den 25.12.2026 (geplant)
- Auftrag `Ausgaben/nachtauftrag-2026-12-25.md`: WB1 bis WB7 der Reihe nach. Schicht 1 VS Code bis zum Limit, Schicht 2 geplante Aufgabe `mimo-nachtarbeit-0345` um 3:45 Uhr. Bericht `Ausgaben/nachtbericht-2026-12-25.md`.

### 0.7 WB1 bis WB7, Nacht auf den 25.12.2026 (314e26b … 59a3403) – Befund Berater
- Alle sieben Welt-Bosse und die fehlenden Welten hochgeladen, M1 nur als Entwurfsbilder. `main` 1a6318f und v0.6.1 unverändert. Tests und Messwerte laut Bericht (26 Seiten grün). Selbst angesehen: je Boss ein Bild (MIMO-Wächter zwei), Wald, Eis, Schatten und Kristall mit 80 Gegnern, vier Menü-Entwürfe.
- Gut: klare eigene Formen, Warnungen gut lesbar, Eisreich und Kristallhöhlen stark. Menü-Rahmen trifft die Vorlage, Empfehlung: freigeben, mit kurzen Erklärungen und Eckrauten, Säulen schlicht.
- **Zu leicht:** Mit starken Figuren liegen die ersten sechs Bosse im Bot-Median nach 5 bis 14 s, tiefstes Leben 96 bis 100 %. Mit MIMO-Ausrüstung liegt der MIMO-Wächter nach 7 bis 9 s. Phasen und neue Angriffe sieht man so kaum. Für typische Figuren ist er dagegen von 9 auf 73 von 96 Siegen leichter geworden. Vorschlag nach dem Spieltest: mehr Boss-Leben und stärkere neue Angriffe, getrennt messen, Anfänger in den ersten Welten schonen.
- **Schattenreich:** Gegner und Morvath noch zu dunkel (Bilder neu-g80, wb5-p3-glocke). Kontur und Umhang heller, das war Ziel der Etappe.
- Klein: Beiname im Lebensbalken beginnt klein („der Hainhüter · …“), besser „Der Hainhüter“. Wald-Mitte wirkt wie Wiese, weiche Kronenschatten ergänzen.
- Offen: Turm mit Prismenhüter, Morvath und Ymrak nicht angespielt laut Bericht; laut Plan haben alle Turm-Bereiche eigene Bosse. Prismenfokus in Phase 3 wirkt dicht, selbst spielen.

### 0.7 Nachbesserung Welten, M1 gebaut, M2-Entwürfe, 25.12.2026 (cf171cf, 8c134ef, bff5495, 3b68c6b) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert. Tests (1033 grün) und Leistung laut Bericht, nicht wiederholt. Selbst angesehen: M1 Pause, Einstellungen, Kampfbild, Inventar (breit und schmal), alle breiten M2-Bilder, vier schmale M2-Bilder, Vergleiche Schattenreich und Wald.
- Gut: M1 trifft den freigegebenen Entwurf. Gegner und Morvath im Schattenreich besser erkennbar, Beiname richtig groß. Wald-Mitte nur wenig verändert, reicht vorerst.
- M2-Empfehlung: freigeben, beim Bau nachbessern:
  - Talente und Fähigkeiten haben kein Schließen-X (auch heute nicht), Inventar, Crafting und Shop schon. Überall gleich, oben rechts.
  - Talente schmal: Die Knöpfe − und + liegen hinter der Menüleiste, Punkte wären dort nicht verteilbar. Reiter brauchen drei Zeilen. Fähigkeiten, Inventar und Shop schmal: X oben rechts.
  - Crafting: zwei Rezepte gleichzeitig ausgewählt (Items und Materialien), zwei Detailfelder. Besser eine Auswahl, ein festes Detailfeld. Text in den kleinen grünen Knöpfen sitzt zu eng.
  - MIMO-Truhe leuchtet noch rosa, laut Beschluss vom 23.12. türkis-weiß.
  - „Verbessern“ zeigt bei +4 noch die Grundwerte (75 % statt 105 %). Ursache ist das Bilder-Werkzeug (setzt nur `it.upgrade = 4`), kein nachgewiesener Spielfehler. Beim Bau mit echt verbessertem Teil aufnehmen.
- Empfehlung Kartennamen der Fähigkeiten: schlicht fett. Zierschrift nur für Überschriften.

### Spieltest Welt-Bosse durch den Nutzer (25.12.2026)
- Nutzer wörtlich: „hab die bosse sterben zu schnell und sind zu ungefährlich“. Deckt sich mit den Messungen WB1 bis WB7 (starke Figuren: 5 bis 14 s, tiefstes Leben 96 bis 100 %; neue Angriffe nur wenige Prozent des Schadens).
- **Vorschlag Berater, vom Nutzer freigegeben („Ja, passt so“, 25.12.2026), nach dem M2-Einbau:**
  1. Phasenschutz: Der Boss fällt erst unter die nächste Phasengrenze, wenn er seinen Hauptangriff der laufenden Phase einmal gezeigt hat, mit fester Höchstdauer. So sterben Bosse auch bei MIMO-Ausrüstung nicht in 7 s, ohne dass schwächere Figuren länger kämpfen müssen.
  2. Mehr Leben für die ersten sechs Bosse, Verzauberter Wald am wenigsten. MIMO-Wächter kaum, dort dauern Kämpfe typischer Figuren schon 34 bis 89 s.
  3. Große angekündigte Angriffe nehmen mindestens einen festen Anteil des Höchstlebens (Baustein `_floorFor`/`towerHits` gibt es für den Turm). Startwerte 15 % im Wald bis 45 % beim MIMO-Wächter. Kein Todesangriff in den Welten.
  4. Normale Geschosse der Bosse nicht stärker, sie töten schwache Figuren schon jetzt am häufigsten.
  - Zielzeiten: passende Figur 30 bis 60 s, starke Figur mindestens etwa 20 s. Einzeln und zusammen messen.
  - **Auftrag an die VS-Code-Sitzung erteilt 25.12.2026** (nach M2/M3): Punkte 1–4 wie oben, Phasenschutz auch in der letzten Phase und klar sichtbar,
    Mindestanteil nur für Hauptangriff und große Phasenangriffe (Mehrfachtreffer stapeln nicht), Turm-Bosse/Turm-Werte und Belohnungen unverändert.
    Umsetzung als Etappe **WB8** in `docs/patch-0.7-plan.md`.

### 0.7 M2 gebaut, M3-Entwürfe, 25.12.2026 (3fede03, 0f95d02) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert. Tests (1037 grün) und Messung laut Bericht, nicht wiederholt. Selbst angesehen: M2 breit fast alle, fünf schmale Bilder, alle breiten M3-Menüs, fünf schmale M3-Bilder.
- M2 gut: X überall gleich, − und + schmal frei, ein Rezept, eigene Material-Symbole, MIMO türkis-weiß, „Verbessern“ rechnet richtig.
- M2 nachbessern: Im Shop (1600×900) sind die grünen Knöpfe der unteren Kistenreihe unten abgeschnitten (`g2-shop`), im Entwurf passten sie. Schmal verdeckt das X beim Scrollen Inhalt, besser feste Kopfzeile.
- M3-Empfehlung: freigeben, beim Bau nachbessern:
  - Insel der MIMO-Dimension graubraun, Sturmgipfel blassgelb. Beide an den gebauten Weltenstil anpassen.
  - Kosmos-Abzeichen orange-magenta, soll türkis-weiß werden.
  - Klassenwahl: Magier-Figur petrol, Menüfarbe gold, fast wie die Geistfüchsin. Farben zur Figur passend, keine zwei Klassen gleich (art-direction.md).
  - Klassenwahl: die zwei Plätze „Weitere Klasse kommt später“ weglassen, bis es die Klassen gibt (Regel: keine Platzhalter).
  - Schmal: Zahl im Prestige-Kristall rutscht unten heraus, Pause-Knopf überdeckt den Rahmen der Klassenwahl, bei „Gegenstand erhalten“ müssen alle Knöpfe sichtbar sein.
- Empfehlungen zu den offenen Fragen: Legendär-Gold etwas gelber und heller (Abstand zu Gefahr-Orange). Baumfarben Feuer und Arkan behalten. Waldläufer-Baum Wildnis deutlich anders als Fallensteller. Weltkarte schmal als Liste. Ähnliche Materialien über die Form trennen.
- Fehlende Symbole: 159 Einträge bei Talenten, 64 bei Fähigkeiten, 10 bei Verbesserungen. Eigene Etappe nach M3, Fähigkeiten zuerst (im Kampf sichtbar), Vorlagen in `Ausgaben/0.7-symbole/`.

### 0.7 WB8 Welt-Bosse schärfer, 25.12.2026 (afc8f40) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert. Tests (1038 grün) laut Bericht, nicht wiederholt. Messdaten selbst nachgerechnet, zwei Bilder der Schutz-Anzeige angesehen (gut erkennbar).
- **Hauptbefund: Die längeren Kämpfe bestehen überwiegend aus Unverwundbarkeit.** Aus den Rohdaten `out6/r7-pw1-neu-*` (Feld gT, Median, gewonnene Kämpfe Welle 10) ist der Boss so lange geschützt:
  - Passende Figur: Wald 15 %, Vulkan 22 %, Eis 60 %, Schatten 71 %, Kristall 75 %, Sturmgipfel 81 %, MIMO-Wächter 65 % der Kampfzeit.
  - Sehr starke Figur: 80 bis 84 % in allen Welten.
  - Der Bericht nennt das nicht. Ursache ist auch der Vorschlag des Beraters (Schutz bis zum Hauptangriff) zusammen mit `force` 3 bis 9 s.
- Gefahr: fühlt sich an, als mache der eigene Schaden nichts. Vorschlag: Schutz kurz (Hauptangriff sofort), Dauer über mehr Leben, Ziel höchstens ein Drittel Schutzzeit bei passender und die Hälfte bei sehr starker Figur. Dafür dürfen Kämpfe kürzer sein (20 bis 40 s, stark mindestens etwa 12 s).
- Gut: Anfänger sterben nicht öfter, Turm und Belohnungen unverändert, Sturmgipfel jetzt gefährlich. Sonst sinkt das Leben passender Figuren weiter kaum (82 bis 98 %), der Bot weicht aber fast immer aus. Spieltest nötig.
- Klein: Blitzkreuz von Aeryx (Hauptangriff Phase 2 und 4) hat keinen Mindestanteil. Hinweistext schmal kürzen („Geschützt – ausweichen!“).
- **Auftrag WB9 an die VS-Code-Sitzung (25.12.2026), umgesetzt:** Hauptangriff sofort (force 0–1 s), hold 5 s, Dauer über mehr Leben, Blitzkreuz mit Mindestanteil, schmal „Geschützt – ausweichen!“.
  Ergebnis: Schutzanteil passende Figur 10–51 % (≤ 1/3 bei Wald, Vulkan, Schatten, Kristall; Eis 44 %, Sturmgipfel 47 %, MIMO 51 %), sehr starke Figur 63–69 % statt 80–84 %.
  Unter 50 % für sehr starke Figuren geht mit 5 s Höchstdauer nicht: Sie stehen an jeder Phasengrenze sofort, der Schutz ist dann Rest-Zug + Hauptangriff (≈ 3 s je Phase).
  Messung `Ausgaben/messung/bot-0.6/wb9-auswertung.md`. Spieltest nötig.

### 0.7 WB9 Phasenschutz kürzer, 25.12.2026 (7a24fc3) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert. Dauer und Schutzzeit aus den Rohdaten (r11, r12a) nachgerechnet, stimmen mit dem Bericht überein. Tests nicht wiederholt.
- Schutz je Phase jetzt meist nur wenige Sekunden (hold 5). Sehr starke Figur weiter 63 bis 69 %, weil sie jede Phasengrenze sofort erreicht. Mehr Leben hilft dort nicht.
- **Empfehlung: nicht weiter kürzen.** Sonst käme der große Angriff nicht mehr sicher, und genau das war der Wunsch des Nutzers („sterben zu schnell und sind zu ungefährlich“). Entscheidung nach dem Spieltest.
- Im Spieltest beachten: Schutz auf Sturmgipfel und beim MIMO-Wächter (47 % und 51 %), Kristall mit zehnfachem Leben, Gefahr der großen Angriffe.

### 0.7 M2 nachgebessert, M3 gebaut, Symbol-Entwürfe, 25.12.2026 (87f1084, 7a2c9b9, 28f48ba) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert. Tests laut Bericht (1039 von 1040, der Fehler danach behoben, kein zweiter Gesamtlauf), nicht wiederholt. Bilder selbst angesehen: Weltkarte, Klassenwahl, Shop, Meisterschaft, „Gegenstand erhalten“, alle acht Symbolbögen, Übersicht der übrigen Menüs.
- **M3 gut:** Shop zeigt alle acht Kisten samt Knopf, Klassenwahl schmal mit allen sechs Klassen, Kopfzeile fest, Klassenfarben getrennt.
- Klein: Schild „Turm der 100 Prüfungen“ stößt rechts an den Kartenrand. „Noch eine (2.500)“ ohne „Glüglü“. Kleine graue Schrift auf Weltkarte, Meisterschaft, Prestige. Emojis in Rangliste, Statistik, Verbesserungswahl, Begleitern.
- **Symbole:** Stil gut und einheitlich. Vor dem Einbau die offene Liste aus `pruefung-art-director.md` abarbeiten, zusätzlich: Phasensprung wirkt wie eine Figur auf einem Einrad, Kriegsbanner liest sich als „b“, Hinrichtung wie ein Koch mit Mütze, Kettenblitz wie ein Teilen-Symbol, Schattenlegion wie eine Burg, Pfeilhagel wie ein Vorhang, Durchschlagender Pfeil und Speerwurf wie verknotet, Schattenrolle wie ein Auge, Geistkugel wie ein Spielzeug.
- Empfehlung Talente: Weg A plus die 18 obersten Talente je Baum, noch in 0.7.
- **Musik-Einbau, wichtiger Fund:** Der veröffentlichte Updater (0.6.1) erlaubt im Spieldaten-Paket nur .html, .webmanifest, .js, .css, .png, .jpg und höchstens 20 MB gepackt, 8 MB je Datei, 40 MB entpackt (`desktop/updater.js` LIMITS und checkName). Audiodateien mit eigener Endung würde er ablehnen, dann bekäme niemand 0.7 automatisch. Musik deshalb als .js-Daten und klein genug.

### 0.7 Symbole eingebaut, 25.12.2026 (d161d97, e01d139, f3064ea) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert. Bilder angesehen (Kampfanzeige, Talente, Fähigkeiten, Touch, Quests, Weltkarte, Bögen Krieger und Bestienzähmer v2): Symbole deutlich besser lesbar, Weg A sieht einheitlich aus, Weltkarte sauber.
- **Tests: tatsächlich 1041 von 1041 grün** (Originalausgabe gelesen, Turm 84 und Updater 180 selbst wiederholt). Der Bericht nannte nur 777, weil der tester beim Abschreiben Turm und Updater ausgelassen hat. Künftig die Zeile „GESAMT“ wörtlich übernehmen.
- Klein: Quest-Symbole mit etwa 16 px zu klein. „Talentpunkte frei“ über der Leiste dunkelgelb auf dunkel, kaum lesbar. Vorhängeschloss im Talentbaum noch Emoji. Talentmenü breit: Beim Scrollen liegt das X über dem Inhalt (Kopfzeile nur schmal fest). Rudelruf wirkt eher wie eine Katze als ein heulender Wolf. Turm-Buffs und Turm-Menü noch mit Emojis. Diese Punkte zu M4.

### Spieltest Welt-Bosse nach WB9, 25.12.2026 – Entscheidung Nutzer
- Nutzer hat getestet: „Bosse passen so“. Die Werte aus 7a24fc3 gelten für 0.7, Phasenschutz wird nicht weiter gekürzt. Offene Fragen aus WB8 und WB9 dazu sind erledigt.

### 0.7 U1 Musik und Klänge eingebaut, 25.12.2026 (f50a10b) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert, kein neues Release. Keine WAV/MP3/OGG und kein `Ausgaben/` im Branch. Hinweis „OpenAI Sound“ steht unter Einstellungen → Ton, in Patchnotes, CHANGELOG und technik.md.
- Selbst wiederholt: music 12/12, patchnotes 11/11, save 29/29, musik.node.js 7/7 (Paketgrenzen von 0.6.1). Kein Gesamtlauf, der kommt im Abschluss.
- Alle 13 Nahtproben nachgemessen: keine Lücke (leisestes 10-ms-Stück um die Naht −27 bis −36 dB). Kein Knackser außerhalb dessen, was im Stück selbst vorkommt; am auffälligsten Wald, MIMO, Kristall (dort zuerst hinhören).
- **Verzerrung bestätigt:** Boss-Stufe 3 hat Spitze −1,3 dB und bekommt +2,5 dB, also +1,2 dB bei beiden Reglern auf 100 %. Effekte kommen noch dazu, einen Begrenzer am Ausgang gibt es nicht. Vor 0.7 beheben.
- **Hörurteil Nutzer (25.12.2026): „Ich finde die Musik mega, kann von mir aus so bleiben, wenn alles passt.“** Stücke und Lautstärken bleiben. Einzige Änderung: Verzerrung bei voller Lautstärke verhindern (mit M4).

### 0.7 M4 Teil 1–3, 25.12.2026 (2089169, 995ce2f, 015231d) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert, keine Vorlagen im Branch. Selbst wiederholt: music 13, patchnotes 11, quests 21, talents 25 = GESAMT 70/70. Messwerte des Begrenzers nur gelesen, nicht nachgemessen.
- Entwürfe angesehen (Titel, Kampf, Boss, Turm, Eis, Handy hoch/quer, Einstellungen): Stil gut, Empfehlung freigeben. Vor bzw. beim Bau beheben:
  1. Handy hoch bei 130 % + Rand 40: Fähigkeiten liegen über dem Lebensbalken.
  2. Lebens- und Manabalken nur etwa 6 px hoch (heute etwa 16 px), im Kampf zu dünn.
  3. Handy quer im Bosskampf: Bossbalken überlappt das Feld oben links.
  4. Nachtszene: Magier und Podest orange-braun eingefärbt, obwohl kein Lagerfeuer da ist (im Wald richtig türkis).
  5. Titel: alle Ausrüstungskreise haben einen Goldrand, auch leere. Gold gehört zu Legendär.
  6. Titel 1280×720: Namensfeld unten abgeschnitten, Impressum/Datenschutz/Kontakt nicht sichtbar.
  7. Knöpfe oben rechts folgen Größe und Randabstand nicht.
  8. Name, Titel und Klassen-Abzeichen liegen über dem Begleiter.
  9. Überschriften: Ziffer 0 sieht aus wie ein kleines o („Version o.6“).
- Empfehlung Fragen: Nacht im Startwald ja; Einstellungen ja; Banner in Klassenfarbe; Lagerfeuer nur Wald, Eis, Vulkan und nie bei Nacht; Kleinkram ja.

### 0.7 M4 gebaut, 25.12.2026 (391104a, 05642fd, 253a8e6, 819b10c, efaa019) – Befund Berater
- `main` 1a6318f und v0.6.1 unverändert. Selbst wiederholt: controls 38, polish 47, release 35, save 29, title 27 = GESAMT 176/176. Elf gebaute Bilder angesehen: alle neun Punkte behoben. Bildzeit nur gelesen, nicht nachgemessen.
- Grenze des Randabstands (höchstens 8 % der kürzeren Seite) ist sinnvoll, Handy quer bleibt lesbar.
- Klein, nicht zwingend: Bossleiste bei 1920×1080 etwa 24 px rechts der Mitte; Halskette liegt beim Magier vor dem Mond; Handy hoch mit 130 % und Rand 64 rückt das Lebensfeld weit nach oben (nur Extremwert).
- Nächster Schritt: Spieltest Nutzer (Titel, Kampfanzeige), dann Abschluss A mit allen Tests.

### Spieltest Titelbildschirm, 25.12.2026 – Fund Nutzer
- „Die Items im Titelbildschirm fliegen nicht sauber um einen rum, dabei ruckeln die.“ Ursache: `_clearBanner` in `js/ui/titleScene.js` schiebt die Kreise in festen Stufen (0,04 × Figurgröße) vom Banner weg, dadurch Sprünge. Empfehlung: feste glatte Bahn ohne Ausweichen, Kreise hinten hinter dem Banner, Banner deckt sie kurz ab.

### Spieltest Kampfanzeige, 25.12.2026 – Wunsch Nutzer
- „Das Quest-Fenster oben rechts muss man wegmachen können.“ Heute gibt es dafür keine Einstellung. Vorschlag für 0.7: Einstellung „Quests im Kampf“ An / Klein / Aus (Standard An), dazu ein kleiner Knopf direkt am Fenster zum Ein- und Ausklappen.

### Nachtschicht 26.12.2026 (17feb0d, 45d857f, 010908b, 6eeafe0, a2b9b68) – Befund Berater
- `main` 1a6318f, Releases und Tags unverändert. Selbst wiederholt: controls 39, patchnotes 11, polish 47, release 35, save 29, title 28 = GESAMT 189/189. Gesamtlauf 1064/1064, Dauerlauf und Bildzeit nur gelesen.
- Bilder angesehen: Titelkreise laufen hinter dem Banner durch, Quest-Fenster An/Klein/Aus sauber.
- **Fund A1 ist falsch gedeutet:** Die weiße Fuchsform ist keine Fähigkeit über der Figur, sondern die Spielerfigur selbst im Neunschwanz-Erwachen (`foxAwakened` in `js/entities/classVisuals.js`, `awakenScale` 1,6 = Entscheid des Nutzers). Empfehlung: Größe und Deckkraft so lassen, nicht durchsichtig machen.
- A2 (Figur im Gewühl), A3 (Hinweis „Erst ab 9 Schweifen“ über dem Namen), A4 (Warnkreise im Eisreich blass) bestätigt, Empfehlung: klein beheben.
- Controller-Tastenbilder: Empfehlung nach 0.7 verschieben, die Tastennamen stehen als Text da.
- Waffenplan: Empfehlungen meist gut. Abweichung bei Frage 7: Der Nutzer sprach nur von Waffen, Rüstung gelingt heute immer → Empfehlung nur Waffen. Widerspruch im Plan: Frage 6 (Hämmer auf Unikate erlaubt) passt nicht zu Abschnitt 8 Muss 1 (Boni von Unikaten kommen beim Laden aus den Daten), sonst wären gewandelte Boni nach dem Neuladen weg.

### 0.7 Abschluss Funde A1–A4, 26.12.2026 (f773d49) – Befund Berater
- `main` 1a6318f, Releases und Tags unverändert. Selbst wiederholt: controls 39, patchnotes 11, polish 48 = GESAMT 98/98. Codeänderung gelesen, vier Vergleichsbilder angesehen: Fundring, Hinweise über dem Namen und Eis-Konturen passen, Erwachen unverändert.
- Arena auf Eisboden: kräftige Kontur dort behalten (gleicher heller Boden, gleiches Problem).
- Im Spieltest beachten: Der erlittene Schaden steht jetzt ebenfalls über Name und Titel, also weiter weg von der Figur.
- Nächster Schritt: Spieltest Nutzer, dann „Patch hochladen“.

### 0.7 vor dem Release, 26.12.2026 – Befund Berater
- Spieltest Nutzer bestanden („find alles gut“). Selbst geprüft: G.VERSION 0.7, desktop 0.7.0, MIN_DESKTOP 0.6.1, Datum gesetzt, release 35, patchnotes 11, title 28, save 29, updater 180 = 283/283. `main` 1a6318f, 0.7 noch bei f773d49, kein Release v0.7.
- Fund: In CHANGELOG/patchnotes fehlt der Abschnitt 0.6.1. Dessen Einträge (3 Balance, 3 Fehlerbehebungen) stehen als neu unter 0.7. Empfehlung: eigenen Abschnitt 0.6.1 (24.12.2026) einfügen, Doppelte aus 0.7 nehmen, dann veröffentlichen.

### Vorabversion v0.7, 26.12.2026 (6774608) – Befund Berater
- Release v0.7 ist Vorabversion mit vier Anhängen, Tag auf 6774608. „Neueste“ Version bleibt v0.6.1, `main` 1a6318f. Prüfsumme des Online-ZIP gleich dem lokal gebauten ZIP (A8FCABDF…).
- Abschnitt 0.6.1 steht jetzt in den Patchnotes. Selbst wiederholt: patchnotes 12, release 35 = 47/47.
- Offen: Test Nutzer (neues ZIP und Update von 0.6.1, je eigenes Testprofil), dann `-Promote`. Danach den Probebau-Ordner löschen und den Nutzer an das Turm-Paket erinnern.

### Vorabtest v0.7, 26.12.2026 – Befund Berater
- Test 1 (Nutzer, ZIP aus dem Browser): startet, 0.7, Look gut. „Keine Musik“ war nur die ausgeschaltete Gesamtlautstärke.
- Test 2 (Berater im Auftrag des Nutzers, 0.6.1 von der Release-Seite, eigenes Testprofil, stumm): Vorabtest v0.7 gefunden, Paket geladen (0.7.0), nach Neustart läuft 0.7 aus dem Paket, zweiter Start ebenso. Test-Spielstand (Waldläufer, Stufe 95, 148 Gegenstände, 54 legendäre/MIMO) ohne Abweichung, Musik läuft in Titel und Wald, 0 Fehler.
- Ein beim Start abgebrochener Download schadete nicht, der nächste Start lud vollständig nach. Einstellung „Updates laden“ per Spielfunktion gesetzt, nicht per Mausklick im Menü.
- Empfehlung: freigeben.
- Schönheitsfehler, kein Hindernis: Einstellungen, Patchnotes und Rückfragen, die vom Titelbildschirm aus aufgehen, haben noch den alten braunen Stil (`body.title-open …` in `css/style.css`, ab Zeile 1117 und 1602), im Spiel sind sie nachtblau-violett. Passt seit M4 nicht mehr zum kühlen Titel. Vorschlag für 0.7.1: an den neuen Menü-Look angleichen.

### Desktop 0.7 freigegeben, 26.12.2026 (f521de7) – Befund Berater
- Selbst geprüft: v0.7 ist die neueste Version, Prüfsumme gleich der getesteten Vorabversion, der Download-Knopf führt zu v0.7, mimofantasy.de erreichbar, `main` 1a6318f unverändert.
- Nächster Schritt 0.7.1: Turm-Paket und nachtblaue Fenster im Titel. Empfehlungen zu den vier Fragen im Turm-Plan: 0.7.1, keine Zeitgrenze, sofort nachrücken (am Rand), Stufe I nach Messung.
- Achtung Stufe III: Im Bot sterben Totenbeschwörer auf Ebene 1, Magier und Geistfüchsin auf Ebene 2. „Alle sofort“ macht es dort noch schwerer, deshalb vorher/nachher messen und dem Nutzer vor dem Release zeigen.

### 0.7.1 T-P1 Turm-Schübe, 26.12.2026 (d1fec84) – Befund Berater
- `main` 1a6318f und v0.7 unverändert, Messtabelle `Ausgaben/messung/bot-0.6/tab71.md` gelesen, patchnotes 12/12 selbst wiederholt.
- Stufe I: Wert 12 behalten. Bei 18 kommen schwächere Figuren im Bot eher etwas weniger weit als in 0.7 (Bestienzähmer 65 → 55, Magier 17 → 9, Waldläufer 47 → 42), nur 4 Läufe, also Hinweis, kein Beweis.
- Grenze 40: Teilungen und Beschwörungen mitzählen, passt zum Beschluss „höchstens 40 gleichzeitig“. Danach Stufe II/III neu messen (Stufe II: 17 → 10 von 48 geschafft).
- **Stufe III ist mit der falschen Ausrüstung gemessen:** Bot-Figur E trägt MIMO +10 der Gegenstandsstufe 60 (`tb17.js` Zeile 39). Wer Stufe III freischaltet, hat Stufe II geschafft, dort fällt Beute bis Gegenstandsstufe 160 (30 + Ebene + 30). Vor jeder Werteänderung mit realistischer Ausrüstung (etwa 130–160) neu messen, dazu Diener-Schaden und Bot-Ausweichen prüfen.

### 0.7.1 Grenze 40, Ebene 100, Titel-Fenster, 26.12.2026 (79e61c3) – Befund Berater
- `main` 1a6318f und v0.7 unverändert. Selbst wiederholt: patchnotes 12, release 35, save 29, title 28 = 104/104. Bilder angesehen: Ebene 100 mit Knopf (breit und quer) und Titel-Fenster gut.
- **Bosse auf Stufe III hängen nicht.** Alle 25 Abbrüche liegen genau an der 600-s-Grenze des Bots. Geschaffte Kämpfe dauern dort bis 582 s (264 geschaffte Kämpfe auf Ebene 10/20/30), die Bosse waren nur noch nicht tot. Kein Fix nötig, aber Bosskämpfe von oft 4–9 Minuten sind lang.
- Stufe III: Werte in 0.7.1 nicht ändern. Das Waffen-Update bringt bis 2,38-fachen Schaden, danach neu messen und erst dann über Werte und schwache Klassen (Nekromant, Geistfüchsin, Magier) entscheiden.
- Ergebnisfenster „Turm bezwungen!“ wirkt alt: jetzt angleichen und die Beute ab Episch auflisten (stand im Plan 3b, fehlt auf dem Bild).
- Testskript: Zwei Läufe gleichzeitig benutzen denselben Ordner `%TEMP%\magierballerung-tests` und liefern falsche Ergebnisse. Nie parallel starten.

### 0.7.1 T-P3 Abschluss, 26.12.2026 (6141327) – Befund Berater
- `main` 1a6318f und v0.7 unverändert, kein Code unter `js/save/` geändert. Selbst wiederholt: tower 88, title 29, patchnotes 12, release 35, save 29 = 193/193, zwei Läufe gleichzeitig, beide Ergebnisse vollständig.
- Bilder angesehen: Ergebnis Sieg (breit, quer), Niederlage, Rückfrage – gut. Schmales Ergebnisfenster verdeckt oben die Anzeige: so lassen, der Lauf ist vorbei und der Knopf sichtbar.
- Rote Löschknöpfe in der Spielstand-Verwaltung: so lassen (Rot = Gefahr passt zur Farbregel). Offen: Spieltest des Nutzers.

### Vorabversion v0.7.1, 26.12.2026 (eb0f999) – Befund Berater
- Neue Installation: vom Nutzer als passend gemeldet. `main` 1a6318f, für alle weiter v0.7.
- Update-Test 0.7 → 0.7.1 mit dem veröffentlichten 0.7-ZIP (a8fcabdf…) und eigenem Profil bestanden: Angebot erkannt, geladen in rund 5 s, nach Neustart 0.7.1 aus dem Paket, zweiter Start ebenso. Spielstand (Waldläufer 95, 148 Gegenstände, 54 Legendär/MIMO) ohne Abweichung, Musik in Titel und Wald, 0 Fehler. Echtes Profil unverändert.

### Freigabe v0.7.1, 26.12.2026 – Befund Berater
- Selbst geprüft: v0.7.1 ist die neueste freigegebene Version, Download-Link führt auf v0.7.1, Prüfsumme 876e5d5a…, Tag auf eb0f999, `main` 1a6318f unverändert, Branch 9f73c69. 0.7.1 ist abgeschlossen.

### 0.8 Start und W1 Monstergruppen, 26.12.2026 (9ee4a07) – Befund Berater
- `main` 1a6318f, neuestes Release v0.7.1, Format weiter 22. Selbst wiederholt: tower 88, enemies 109, worlds 43, title 29, patchnotes 12, release 35, save 29 = 345/345.
- Bilder angesehen: sechs Symbole auch klein gut zu unterscheiden, Weltkarte und Turm-Übersicht gut, grüner Knopf passt. Kleinigkeit: hinter dem Bossnamen bleibt am Zeilenende ein einzelner Punkt „·“ stehen (Weltkarte, breit und schmal).
- Empfehlungen: MIMO-Waffen feste Startboni; alte legendäre Waffen einmalig WK mindestens 15; Ebene 100 behält einen sicheren Wandelhammer (Belohnung, kein Pechschutz); Schattenling zu Schatten und Dämonen; übrige Zuordnungen so lassen; Turm-Waffen in W4 mit Messung entscheiden.
- Neu aufgefallen: Weil jede Seltenheit bis 70 % kommt, kann auch eine normale Waffe wertvoll sein. Sammelverkauf braucht in W2 einen Schutz für starke Waffen.

### 0.8 W2 Waffenboni und Migration, 28.12.2026 (6efc06e) – Befund Berater
- `main` 1a6318f, neuestes Release v0.7.1. Selbst wiederholt: items 46, save 29, release 36, slots 29, crafting 21, patchnotes 12, tower 88, enemies 109, i18n 8, title 29 = 407/407.
- Code gelesen: Migration 22 → 23 ergänzt nur `bonuses`, Sicherung vor 0.8 wird nie überschrieben, Aufräumen lässt Waffen ab 40 % Waffenkraft aus. Die Ablehnung durch 0.7.1 (7/7) ist aus dem Bericht übernommen, nicht selbst wiederholt.
- Bilder angesehen (Inventar, Aufräumen, Fundbanner breit und schmal, Schmiede breit): Boni gut lesbar. Schwach: Aufräum-Leiste schmal gequetscht, Kachel rot, Krone als Boss-Symbol.
- **Turm-Bosse:** MIMO-Waffen starten mit 45 % Waffenkraft und 10 % Bossbonus. Wer eine trägt, liegt ab dem ersten Start von 0.8 nahe am gemessenen Fall (Ebene 50: 75 → 36 s, Ebene 100: 101 → 59 s, dort noch mit passender Gruppe). Das ist also kein Ausnahmefall. Empfehlung: in W3 nichts ändern, nach W3 Spieltest des Nutzers, Entscheidung in W5.
- Spitzenwerte nach etwa 7 Stunden: so lassen (Beschluss 10). Gilt für Waffen jeder Seltenheit; nur Legendäre gerechnet etwa 190 Stunden.
- „Elementar“ bleibt (Wortwahl des Nutzers). Mini-Bosse zählen weiter nicht als Bosse. Übertragener Schaden über Zeit soll den Bonus des neuen Ziels nutzen (W3).

### 0.8 W3 Die drei Hämmer, 28.12.2026 (0234234) – Befund Berater
- `main` 1a6318f, neuestes Release v0.7.1, Format 23. Selbst wiederholt: crafting 32, i18n 8, items 46, patchnotes 12, release 36, save 29, shop 17, slots 29, controls 39, enemies 109, quests 21, talentblocks 49, title 29, tower 88 = 544/544. polish und worlds nicht wiederholt.
- Code gelesen: Verbrauch und Wurf zusammen gespeichert, bei misslungenem Speichern kommen Hammer und alte Boni zurück, Sperre gegen doppelten Einsatz, keine doppelten Bonusarten.
- Testdatei gelesen: Magier Stufe 90, Stab des Kosmos (WK 45, Boss 10, unverbessert) angelegt, Hämmer 10/5/3, Turm Stufe I bis Ebene 100, 3 Versuche. Der Import selbst ist nicht nachgestellt.
- Bilder angesehen (breit und schmal, Auswahl): Hämmer gut unterscheidbar, Rückfrage klar. Offen: Reiter „Materialien“ steht breit allein in der zweiten Zeile; schmal muss man nach dem Wandeln weit scrollen, bis die neuen Boni kommen; gleiche Bonusarten stehen vorher/nachher nicht nebeneinander.
- **Boss-Wiederholung** (etwa 42 statt 5,5 Wandelhämmer je Stunde): in W4 schließen, Hämmer und Schmiedesteine von Welt- und Mini-Bossen erst beim Abschluss der Welle.
- **Schmiedestein am Anfang:** Heute kann man ab der ersten Stunde mit Eisen und Glüglü verbessern. Kommen Steine nur von Bossen, wäre das für Anfänger gesperrt. W4 braucht eine frühe Quelle.
- Berichtigung zu W2: Die Desktop-Testversion legt beim Formatwechsel zusätzlich Dateien `platz-N.vor-format-23.mbsave` an (im Testprofil für Platz 2 und 3 gesehen).

### Spieltest Nutzer Turm-Bosse mit Waffenboni, 28.12.2026
- Urteil auf die Frage nach Ebene 50 und 100 (Testdatei W3, MIMO-Waffe WK 45): **„Zu leicht“**. Passt zur Messung aus W2 (Kampfzeit etwa halbiert, Ebene 50 fast ohne Lebensverlust). Vor den Boni (0.6.1/0.7) hieß es „Bosse passen so“.
- Folge: Boss-Ausgleich in W5 ist nötig, nur für den Turm. W4 bleibt unverändert, dort keine Boss-Werte ändern.
- Empfehlung für W5: Mindestdauer je Phase wie bei den Welt-Bossen, damit starke Waffen die Phasen nicht überspringen, Figuren mit schwacher Waffe aber nichts merken. Reicht das nicht, etwas mehr Leben dazu. Vorher/nachher messen, auch Stufe II und III, mit schwacher und starker Waffe. Ziel: mit starker Waffe wieder nahe an die Kampfzeit von 0.7.1 (Ebene 50 etwa 75 s, Ebene 100 etwa 100 s).
- Nachfrage beim Nutzer (28.12.2026): Bosse sind **„zu schnell tot und zu unbedrohlich“**. W5 braucht also beides: längere Kämpfe und mehr Gefahr.
- Empfehlung Gefahr: nicht einfach mehr Schaden (Treffer nehmen schon 25–80 % des Lebens), sondern dafür sorgen, dass Angriffe öfter kommen und schwerer zu umgehen sind: jede Phase zeigt ihre wichtigsten Angriffe sicher, kürzere Pausen, in der letzten Phase Angriffe kombiniert. Immer mit klarer Warnung. Vorher messen, wie viele Angriffe je Kampf überhaupt kommen, wie viele treffen und wie viel Lebensraub/Heilung ausgleicht.
- Grenze: Der Krieger gewann Ebene 50 im Bot schon in 0.7.1 nur 1 von 4 Kämpfen (wenige Läufe). Nahkämpfer dürfen nicht unfair getroffen werden, je Klasse prüfen.

### 0.8 W4 Verbessern mit Chance, 28.12.2026 (969b51f) – Befund Berater
- `main` 1a6318f, neuestes Release v0.7.1, Format 23. Alle 16 Seiten selbst wiederholt: 643/643.
- Code gelesen: Chancen wie beschlossen, Kosten auch bei Fehlschlag, Stufe sinkt nie, Rücknahme bei misslungenem Speichern, Sperre gegen Doppelklick. Funde erst bei Wellenende, bei Tod und Weltwechsel gelöscht. Die sicheren Steine im Wald (Welle 2, 4, 7) sind laut Rechnung nicht wiederholbar, weil jede Welle nur einmal abgeschlossen wird. Steine und Hämmer je Stunde sind gerechnet, nicht gemessen.
- Bilder angesehen (Auswahl breit und schmal): gut. Offen: Das große Fundbanner steht mitten im Bild, während die nächste Welle schon läuft, und verdeckt Warnflächen. Schmal rutscht „%“ in eine zweite Zeile, und der Knopf „Verbessern“ ist erst nach Scrollen zu sehen.
- **Rucksack-Fehler bestätigt** (`js/systems/pickups.js` Zeile 196 und `_collect`): Voll wird nur einmal je Takt geprüft, ein zweites Item im selben Takt geht verloren. In W5 beheben, auch für Begleiter.
- Patchnotes: Hämmer und Schmiedesteine sind für Spieler ganz neu. Sätze wie „gibt es jetzt erst“ oder „nicht mehr per Weltwechsel“ beschreiben etwas, das nie veröffentlicht war → streichen, aus Sicht von 0.7.1 schreiben.
- Empfehlungen: Preise der Turmwaffen und Fundchancen so lassen; Ebene 100 wie gebaut; Quest-Steine in der Statistik so lassen.
- W5 Boss-Ausgleich: Der Phasenschutz (`bossKit._guardTick`) ist vorhanden, gilt aber nur für Welt-Bosse. Bei diesen lag sein Anteil bei starken Figuren trotz Kürzung noch bei etwa 65 %. Im Turm deshalb Anteil begrenzen (höchstens etwa 35 %) und mit etwas Leben und dichteren Angriffen mischen.

### 0.8 W5 Turm-Bosse und Abschluss, 28.12.2026 (a3007c5) – Befund Berater
- `main` 1a6318f, neuestes Release v0.7.1, Format 23. Die 16 Seiten selbst wiederholt, 657/657 bestanden
- Code gelesen: ein gemeinsamer Phasenschutz (`bk.gd`), Höchstdauer 5 s je Phase, Leben nur auf Stufe I erhöht, Kombinationen mit 0,9–1,2 s Lücke. Rucksack wird je Item neu geprüft. Messwerte aus dem Bericht übernommen, nicht nachgemessen.
- Bilder angesehen (Auswahl breit und schmal): gut. Verbessern schmal mit fester Leiste, Turm-Übersicht passt, Fundmeldung klein.
- Zielabweichung vertretbar: Der Magier, den der Nutzer testet, liegt mit starker Waffe bei 79 s (Ebene 50) und 103 s (Ebene 100). Auf Ebene 50 bleibt es im Bot aber fast verlustfrei (tiefstes Leben 90 %). Darauf im Spieltest achten.
- **Testdatei W5 ist nicht vergleichbar:** Magier 100, Prestige 10, alles MIMO +10, aber keine Talente verteilt (31 Punkte frei). Das Urteil „zu leicht“ kam mit der W3-Datei (Magier 90, übrige Ausrüstung legendär Stufe 30 +5, Talente verteilt). Für den Vergleich deshalb wieder `teststand-0.8-w3-magier-mimo-haemmer.mbsave` nehmen.
- **Patchnotes unvollständig:** Das höhere Leben der Turm-Bosse auf Stufe I (10 bis 45 %) fehlt unter Balance. Vor dem Release ergänzen.
- **Spieltest Nutzer nach W5 (28.12.2026): „Passt so“** (Frage nach Ebene 50 und 100). Turm-Bosse und Vorgraths Leben bleiben, wie sie sind. Nächster Schritt: Patchnotes ergänzen, dann Release-Ablauf 0.8 (Vorabversion, Update-Test 0.7.1 → 0.8 durch den Berater, Freigabe).

### 0.8 Vorabversion und Update-Test, 28.12.2026 (v0.8, Commit 5497504) – Befund Berater
- GitHub: v0.8 ist Vorabversion mit vier Anhängen, `releases/latest` bleibt v0.7.1, `main` 1a6318f. ZIP selbst geladen, Prüfsumme 1aca4f72… stimmt. `MIMO.exe` in 0.7.1 und 0.8 gleich.
- **Update 0.7.1 → 0.8 im eigenen Testprofil bestanden:** Paket in rund 3 s geladen, Neustart läuft als 0.8.0 aus dem Paket, zweiter Start ebenso, keine Skriptfehler.
- Spielstand (Waldläufer 95, 148 Gegenstände, 54 legendär/MIMO): Gegenstände, Ausrüstung, Fortschritt, Talente, Prestige, Turm, Begleiter und Handwerk unverändert. Format 22 → 23, 19 Waffen mit je sechs verschiedenen Boni, legendäre mindestens 15 % Waffenkraft. Nach dem Neustart dieselben Boni. Bei der Meisterschaft weichen nur Uhrzeit und laufender Durchgang ab (Test wechselte in den Wald).
- Sicherung vor 0.8 im Speicher und als `platz-1.vor-format-23.mbsave` vorhanden.
- 0.8 direkt aus dem ZIP mit einem 0.7.1-Profil: Stand ebenfalls vollständig, gleiche Boni wie beim Update-Weg.
- 0.7.1 mit einem 0.8-Stand: Platz gesperrt („Neuere Spielversion nötig“), Stand unverändert.
- Offen: kurzer Spieltest des Nutzers mit dem ZIP, danach sein OK zur Freigabe.
- **0.8 freigegeben (28.12.2026, OK des Nutzers):** `releases/latest` = v0.8, Direkt-Download liefert das 0.8-ZIP, `main` 1a6318f unverändert, Doku-Commit 477a6ac. Nächster Schritt: Dungeon-Plan für 0.9 mit dem Nutzer.
- **Aufteilung entschieden (Nutzer 28.12.2026: „Ja, so aufteilen“):** 0.9 = Paladin, 0.10 = Dungeon „Versunkene Sonnenzitadelle“ mit Runensteinen, 0.11 = Klingentänzerin + Demo. Dungeon-Ideen in `Ausgaben/0.9-dungeon/notizen.md`, Einzelheiten noch offen. Paladin in vier Etappen: P1 Plan + Figur-Entwurf, P2 spielbar, P3 Talente + dunkler Weg, P4 Titel, Porträt, Balance, Abschluss.

### 0.9 P1 Bauplan und Figur-Entwurf, 28.12.2026 (afb5202) – Befund Berater
- `patch/0.9` = afb5202, `main` 1a6318f, neuestes Release v0.8. Unter `js/` nur `patchnotes.js` geändert, kein Paladin-Code im Spiel. Alle sieben Bilder selbst angesehen. Keine Tests wiederholt (nur Doku und Überschrift).
- **Plan gut:** vollständige Stellenliste, Glaube als umbenanntes Mana statt zweitem System, Format 24 mit Sicherung schlüssig, gefährliche Kombinationen mit Gegenmaßnahme. Leertaste und Controller B sind laut `controls.js` nur in Menüs belegt.
- **Figur noch nicht auf dem Stand der Vorlage** (`01-hauptvorlage-final.webp`): Kontur zu dick, Hammer wirkt wie ein Morgenstern mit losen Zacken, Flügel wie Flossen statt Federn, Schild als offener Bogen statt breiter Turmschild, linker Arm fehlt, Umhang ein Kasten. Neben den anderen Klassen (Bogen e) einfacher gezeichnet. Bogen g: Weihe auf Eis blass. Bogen c: Flegelkugel verschwindet im Schwung hinter dem Schild.
- Gut: dunkler Weg in drei Stufen klar, Seltenheiten klar, Umriss eindeutig, kein Verwechseln mit dem Todesritter, Glaube-Ring gut lesbar.
- Klären: Himmelsurteil ist laut bestätigter Liste die 4. Wahl auf E6 (wie bei Magier, Krieger usw.), keine Grund-Ultimative ab Stufe 18. Vorschau-Schalter muss im Teststand des Nutzers an und im Release sicher aus sein.
- Empfehlung: alle sechs offenen Fragen wie vorgeschlagen. Figur überarbeiten und P2 in einem Auftrag; die Zeichnung liegt in einer eigenen Datei und bleibt änderbar.

## Prüfung 0.9 P2 (31.12.2026, Berater, Commit 5ce1b47): bereit für den Spieltest
- `main` 1a6318f und neuestes Release v0.8 unverändert. 1005 Tests auf 22 Seiten selbst wiederholt, alle bestanden (VS Code: 1147/1147).
- Vorschau-Schalter im Code geprüft: nur ungepackt mit eigenem Testprofil. Release gesperrt, solange `G.classRelease.paladin` false ist.
- Figur deutlich näher an der Vorlage und gut erkennbar.
- Für P3 (Optik):
  1. Lichtsäulen beim Himmelsurteil zeigen sichtbare Kästchen-Stufen → weicher Verlauf.
  2. Sonnenhammer: Strahlen sitzen durch die Kontur lose an der Scheibe → direkt an die Scheibe ansetzen, eine gemeinsame Außenkontur.
  3. Bei Sonnenkreis und Himmelsurteil fliegen noch violette Funken → Weiß/Himmelblau.
  4. Heiliger Zorn ist im Gedränge kaum zu sehen → deutlich stärker.
  5. Sonnenkreis und Gelöbnis brauchen eine eigene Optik.
- Offene Fragen aus dem Bericht: erst nach dem Spieltest entscheiden.

## Spieltest 0.9 P2 (31.12.2026, Nutzer)
- Paladin und Fähigkeiten gefallen soweit. Grundangriff nicht: Reichweite nicht einschätzbar, zu unspektakulär („als würde er nur zucken mit dem Arm“). Er soll richtig schwingen und mit der Lanze richtig pieksen.
- Ursache im Code: Treffer reichen bis 95 Pixel (120°), die Waffe endet aber schon bei etwa 37 (Radius 16 × 2,3). Lanze stößt nur 0,2 × Radius = rund 3 Pixel vor (`paladinLook.pose`). Krieger und Bestienzähmer zeichnen ihre Schlagfläche bis `def.attack.range`, `paladinLook.attackFx` nicht.
- Auftrag P2b (vor P3): Schwung, Stoß und sichtbare Reichweite; Vorschlag Lanze schmaler und weiter (dem Nutzer mit dem Prompt vorgelegt, gilt erst, wenn er ihn abschickt).

## 0.10 Dungeon: Bilder komplett, Bauplan liegt bereit (31.12.2026)
Alle 19 Vorlagen in `Ausgaben/0.9-dungeon/bilder/`, Bauplan `Ausgaben/0.9-dungeon/bauplan-0.10.md` (Etappen D1–D8, durchgehendes Labyrinth). Start erst nach dem Release von 0.9.

## Balance: Items zu stark (31.12.2026)
Mit echtem 0.8-Spielstand nachgerechnet, Einzelheiten: `Ausgaben/spielstaende-0.8/notizen.md`.
**Beschluss Nutzer („Ja, so einplanen“):** eigene Balance-Etappe **P3b** in 0.9, nach P3 (Talente) und vor P4 (Abschluss). Reihenfolge 0.9: P2b → P3 → P3b Balance → P4 → Release. In den P3-Prompt aufnehmen, damit VS Code Roadmap und Paladin-Plan anpasst.

## Prüfung 0.9 P2b (31.12.2026, Berater, Commits 7ecfa8f und f075a60): in Ordnung, P3 freigegeben
- `main` 1a6318f, neuestes Release v0.8 unverändert. 409 Tests auf 10 Seiten selbst wiederholt, alle bestanden. Laut VS Code 1147/1148, Ausnahme Leistungstest worlds „Aeryx“ (12,6 ms), auch ohne P2b so → in P3 bei ruhigem Rechner wiederholen.
- Hammer schwingt über den ganzen Bogen, Lanze stößt bis zum Ende, Lichtspur deckt sich mit der echten Trefferfläche. Waffen 206/202/210 Schaden je Sekunde.
- Nutzer 31.12.2026: „vs soll anfangen“ → P3 startet. Rückmeldung zum Gefühl von P2b folgt.
- Entscheidungen für P3 (Berater, dem Nutzer mit dem Prompt genannt): Fähigkeiten im Zorn bleiben kostenlos, Restzeit des Zorns hält zwischen den Wellen an und läuft danach weiter.
- Reihenfolge: P3 Talente → P3b Balance → P4 Abschluss.
- **Spieltest P2b bestanden (Nutzer 31.12.2026: „ja waffen sind soweit gut“).** Grundangriff abgenommen, keine Nacharbeit.

## Vision Spielefamilie (31.12.2026)
Idee des Nutzers für die Zeit nach MIMO: Website mit Forum, Wiki, Patchnotes und Downloads, später mehrere Spiele und MIMO-Launcher auf Steam. Notiert in `Ausgaben/vision-mimo-spielefamilie.md`. Ändert nichts an 0.9 bis 0.11.

## Idee Waffen weiterentwickeln (31.12.2026)
Wunsch des Nutzers: nach +10 wird die Waffe zu einer neuen, größeren, wilderen Form, zweimal. Notizen und Vorschlag (eigenes Update nach 0.11): `Ausgaben/waffen-erwachen/notizen.md`. **Beschluss Nutzer („Ja, so einplanen“): Update 0.12 „Waffen-Erwachen“ nach 0.11.** Beim nächsten Prompt (P3b) von VS Code in docs/roadmap.md eintragen lassen. Für P3b beachten: Werte müssen Platz für zwei weitere Formen lassen.

## Prüfung 0.9 P3 (31.12.2026, Berater, Commit 687e8ba): in Ordnung, wartet auf Spieltest
- `main` 1a6318f und v0.8 unverändert, Paladin gesperrt. 309 Tests auf acht Seiten selbst wiederholt, alle bestanden (VS Code: 1167/1168, Ausnahme Aeryx-Leistungstest).
- Selbst nachgeholt (bei VS Code nur gelesen): Klassenwechsel Paladin → Krieger → Paladin, Seite zurücksetzen und Prestige mit voller Sonnenfinsternis. Stufe, Punkte und Aussehen stimmen, keine Fehler. Weiter offen: Talentmenü mit echtem Controller und Touch.
- Drei Stufen, Gelöbnis, Zorn und Sonnenkreis klar unterscheidbar.
- Messung nur zwei Läufe je Bau; Paladin dunkel ≈ 25–30 % über dem Krieger in Welle 13. In P3b mitmessen.
- Aeryx-Leistung: 12,3–13,2 ms über der Grenze von 12, auch vor P2b → „Rechner“ ist nicht bewiesen, vor dem Release einmal gegen v0.8 messen.
- Klein für P4: Symbol Verschlungenes Licht ohne Violett; durchgestrichener Tropfen bei zu wenig Glaube sollte das Glaube-Zeichen sein; Zorn kommt in kurzen Wellen erst am Ende (nach P3b neu messen, weil Wellen dann länger dauern).
- Vorschlag: Verschlungenes Licht darf auch im Schwarzen Zorn erstatten (Rückgabe des Preises, keine Heilung; E6 schließt beide Schlüsselsteine zusammen aus: „Nur ein Schlüsselstein je Build“).
- Testprofil: `teststand-0.9-p3-sonnenfinsternis` in Platz 1, Platz 2 und 3 unverändert, Sicherung `Ausgaben/0.9-p3/sicherung-testprofil-vor-p3/`.
- **Spieltest P3 bestanden (Nutzer 31.12.2026: „find ich sehr gut so“).** Talente und dunkler Weg abgenommen. P3b-Prompt übergeben: messen, Werte auf patch/0.9 einbauen, dann Spieltest des Nutzers vor P4.

## Klingentänzerin 0.11: Bildvorlagen vollständig (31.12.2026)
14 Bilder und Bewertung in `Ausgaben/0.11-klingentaenzerin/notizen.md`. Drei Waffen (Wellenklinge, Zwillingsklingen, Flutgleve), Mantel indigoblau mit weißen Wellen. Talentbäume noch offen.

## Prüfung 0.9 P3b Balance (31.12.2026, Berater, Commit b08073b): in Ordnung, Spieltest offen
- `main` 1a6318f und neuestes Release v0.8 unverändert. Keine Spielstände und nichts aus `Ausgaben/` hochgeladen. Eine Rechenstelle (`inventory._effective`) bestätigt, Format bleibt 24.
- 10 Testseiten selbst wiederholt: 361 von 362 bestanden. **Ausnahme:** tower „Skorvash (Ebene 5, Spiel)“ mit Zufall 1307049277, `Cannot read properties of null (reading 'mode')`. Zweimal mit diesem Zufallswert gescheitert, zwei Läufe mit anderem Zufall grün. Vermutlich ist `e.bk` leer, nachdem Skorvash gefallen ist; ob Test oder Spiel schuld ist, ist nicht geklärt → P4, Aufgabe 1.
- Sehr starker Waldläufer auf rund ein Sechstel des Ausrüstungsfaktors, trotzdem weiter alles schaffbar. Neue und mittlere Spieler kaum betroffen.
- Im Auge behalten: MIMO Welle 45 beim Krieger-Spielstand nur noch 15 % Leben (vorher 64 %), ein Lauf. Turm III Ebene 100 beim Krieger jetzt Niederlage statt Zeitablauf (vorher auch nicht geschafft).
- P4 darf parallel zum Spieltest laufen, Balance-Werte bleiben dabei unverändert.

## Prüfung 0.9 P4 Paladin-Abschluss (31.12.2026, Berater, Commit 06a6be5): gut, Porträts nacharbeiten (P4b)
- `main` 1a6318f und neuestes Release v0.8 unverändert, kein neuer Tag, nichts aus `Ausgaben/` hochgeladen, Paladin gesperrt.
- Selbst wiederholt: abilities 52, classes 24, i18n 8, music 14, patchnotes 12, save 29, talents 26 und tower 88 mit Zufall 1307049277 – 253 von 253 bestanden. Die übrigen Seiten nicht wiederholt.
- Titelfigur trifft Vorlage 02 sehr gut. **Porträts nicht:** Gesicht realistisch und starr statt rund und frech, Hammerkopf schwebt hinter dem Helm, Schild schwebt ohne Arm vor der Brust, wenig Wucht. Vorlagen 03, 04, 18 neu umsetzen, Kopf wie bei der Titelfigur.
- Empfehlungen (gelten, sobald der Nutzer den P4b-Prompt abschickt): Im Heiligen Zorn kosten Fähigkeiten offiziell keinen Glauben und werden nie wegen Glauben gesperrt. Letzte Zuflucht rettet weiter auch vor Todesangriffen der Turm-Bosse (Phönixfeder kann das auch). Rahmen der Einblendung beim Paladin hellblau, dunkel silberweiß; andere Klassen unverändert.
- Ewiger Glaube (35) und Sterblichkeit in Finsternis (3 von 6 Bot-Läufen) erst nach dem Spieltest entscheiden.

## Prüfung Nachtschicht 01.01.2027 (Berater, Commits 5564902 bis 113af56): in Ordnung
- `main` 1a6318f und neuestes Release v0.8 unverändert, nichts Privates hochgeladen, Paladin gesperrt, `G.VERSION` 0.8. Selbst wiederholt: 273/273 auf 8 Seiten (abilities, balance, classes, items, obstacles, patchnotes, release, save). Vor dem Release alle Seiten noch einmal in einem Stand laufen lassen (letzter Gesamtlauf 1179/1180, der Fehler danach behoben).
- Porträts P4b gut: gleicher Kopf wie die Titelfigur. Aurelith und Klingentänzerin nah an den Vorlagen.
- Nacharbeiten beim Einbau: **Finsterwolf** wirkt trotz Freigabe des art-directors eher wie ein Käfer als wie ein Wolf (Schnauze, Ohren, Beine, Schweif deutlicher). **Flutgleve** zu kurz.
- Empfehlung für 0.9, wartet auf den Nutzer: Mana-Kosten des Grundangriffs ÷ √Angriffstempo, nur Magier und Nekromant (`Ausgaben/0.9-n3/auswertung-2.md`). Grund: P3b verlängert ihre Boss-Kämpfe weiter (Magier Ebene 10: 91 → 137 s).
- Schicht 2 lief nur von 3:00 bis 3:34 Uhr, das Limit wurde nicht ausgeschöpft.

## Beschluss Nutzer 01.01.2027: Mana-Änderung in 0.9 („Ja, in 0.9 einbauen“)
Grundangriff von Magier und Nekromant kostet Mana ÷ √Angriffstempo. Übrige Klassen unverändert. Die Geistfüchsin zahlt ebenfalls Mana (6): nur messen und melden.

## Prüfung 0.9 P5 (01.01.2027, Berater, Commit 7bf8cc0): in Ordnung
- `main` 1a6318f, neuestes Release v0.8 unverändert. Code richtig, nur eine Rechenstelle. Selbst wiederholt: 228/228 auf 8 Seiten (abilities, balance, classes, patchnotes, i18n, save, talents, talenttrees). enemies und worlds (Leistung) nicht wiederholt, weil der Nutzer gerade spielte.
- **Fehler bestätigt (auch in 0.8 live): Bestienform des Bestienzähmers greift nicht an.** `basicOverride` ohne `manaCost` (abilities.js, beastForm) → Kosten NaN → `mana >= NaN` immer falsch. Eigener Nachweis: 3 s Dauerangriff ohne Form 6 Angriffe, mit Form 0. Mit `manaCost: 0` greift sie an. `animTime` fehlt dort ebenfalls.
- Geistfüchsin: am Boss scheitern 39–58 % der Grundangriffe am Mana. Empfehlung: dieselbe Regel, wartet auf den Nutzer.
- Aeryx-Leistung: 12,87–12,92 ms bei Grenze 12, in der Nacht im Ruhezustand 7–11 ms. Vor dem Release bei geschlossenem Spiel wiederholen.

## Spieltest Paladin (01.01.2027, Nutzer): „paladin erstmal gut so“
Keine Änderungswünsche, damit inhaltlich abgenommen. Nach P5b: Freischaltung (`Ausgaben/0.9-release/freischaltung.md`), alle Tests, dann Release-Ablauf laut CLAUDE.md auf „Patch hochladen“.

## Prüfung 0.9 P5b (01.01.2027, Berater, Commit 898a762): in Ordnung, 0.9 inhaltlich fertig
- `main` 1a6318f, Release v0.8 unverändert. Code und Bild angesehen, 273/273 auf 8 Seiten selbst wiederholt (VS Code: 1187/1187). Leistung enemies/worlds offen, MIMO lief.
- Vor der Freigabe: Leistung bei geschlossenem MIMO. Danach Freischaltung und Release-Ablauf, sobald der Nutzer „Patch hochladen“ sagt.
- Für später (nach 0.9): Angriffsbereitschaft im HUD rechnet in der Bestienform mit der Klassen-Abklingzeit (hud.js, nur optisch), Krallenstriche spitzer. Lebensraub der Bestienform im Spiel beobachten.

## Prüfung Release 0.9, Schritte 1 bis 3 (01.01.2027, Berater): bereit für die Vorabversion
- Freischaltung, `G.VERSION` 0.9, `desktop/package.json` 0.9.0, Format 24 und `G.MIN_DESKTOP` 0.6.1 richtig. `main` 1a6318f, `patch/0.9` 898a762 und Release v0.8 unverändert, kein v0.9 angelegt.
- Alle 30 Testseiten selbst wiederholt: 1186/1186. Ein Test weniger als bei P5b, weil in vorschau.node.js 7 Freigabe-Prüfungen statt der Sperr-Prüfungen laufen (20 → 19).
- Empfehlung: Textfunde 1 (Quest „Mit 6 Klassen …“) und 2 („Ultimative Fähigkeit Himmelsurteil“) einbauen, Fund 3 (Sprung 0.7.x → 0.9) so lassen.
- Für später: Pause-Knopf überlappt die Ecke der Klassenwahl bei 1280 × 720, Untertitel von Füchsin und Paladin kürzen, Wackler in enemies (1 von 9 Läufen, Test unbekannt) beobachten.

## Release 0.9 „Paladin“ (01.01.2027, Berater): richtig online
- v0.9 ist neuestes Release (16:49 UTC, Tag ff18efc), vier Anhänge mit denselben Prüfsummen wie die getestete Vorabversion. Der feste Download-Link führt zu v0.9, `main` 1a6318f unverändert, nach ff18efc nur vier Dokumente geändert (fc9c8d0).
- Der Nutzer hat neues ZIP und Update 0.8 → 0.9 getestet, beides hat geklappt (Krieger noch da).
- Nächstes: offene Dungeon-Fragen (`docs/patch-0.10-dungeon-plan.md` Abschnitt 9, `docs/patch-0.10-bosse.md` Abschnitt 8) mit dem Nutzer klären, dann 0.10 beginnen.

## Beschluss Nutzer 01.01.2027: Dungeon 0.10 („Passt alles so“)
Damit sind die offenen Fragen aus `docs/patch-0.10-dungeon-plan.md` Abschnitt 9 und `docs/patch-0.10-bosse.md` Abschnitt 8 nach Empfehlung entschieden.
- Dem Nutzer einzeln gezeigt und bestätigt: Eingang in der Mitte mit vier Flügeln und Wächter am Ende, Sonnenstein als Rückweg, schlafende Gegner, Todesangriff nur bei Aurelith Phase 4, mindestens 12 s je Bossphase, Zwillinge mit zwei Lebensbalken (Überlebender wird stärker), Mortheos behält Name und Bilder (nur Angriffsnamen klar verschieden), Varkalon schiefergrau.
- Als Technik und Zahlen nach Empfehlung, dem Nutzer nur zusammengefasst genannt: Eingang zählt zu den Räumen, Aufwachen bei 40 und Einschlafen ab 70 Kacheln, Kosten der Runensteine, Fokus mit Untergrenze 0,3, Gegner als Aussehens-Varianten. Zahlen in D7 nachmessen.
- Ablauf: D2 in zwei Aufträgen, Teil 1 = Start von 0.10 und D2a bis D2d, Teil 2 = D2e bis D2h mit Spieltest.

## Prüfung 0.10 D2 Teil 1 (D2a bis D2d, 01.01.2027, Berater, Commits 40701ff bis 39d411d): in Ordnung
- `main` 1a6318f und neuestes Release v0.9 unverändert, kein Zugang für Spieler. Code der Einstiege, Karte und Bilder angesehen. Selbst wiederholt: 509/509 auf 12 Seiten (dungeon, obstacles, abilities, allies, classes, tower, enemies, worlds, save, release, patchnotes, game), kein Wackler.
- GitHub zeigt in `publish.ps1` 954 geänderte Zeilen. Geprüft: inhaltlich nur `$devBranch` und `$devBase`, keine Syntaxfehler.
- Empfehlungen für Teil 2: Gegner im Gang leicht auffächern statt Gänsemarsch. Siegeltor und Arenatür sind im einfachen Look noch goldfarben (`js/data/dungeon.js`, gates), Gold ist aber Legendär vorbehalten, also warmweiß bzw. hellblau.
- Im Spieltest beobachten: Die Karte verzweigt sich wenig (Baum mit höchstens einer Schleife je Flügel). Ob es sich wie ein Labyrinth anfühlt, entscheidet der Nutzer nach Teil 2.

## Prüfung 0.10 D2 Teil 2 (D2e bis D2h, 01.01.2027, Berater, Stand 387ac2e): in Ordnung, Spieltest frei
- `main` 1a6318f und neuestes Release v0.9 unverändert, Dungeon gesperrt (`G.dungeonRelease.zitadelle = false`), Migration 24 → 25 legt nur zwei Bereiche an. Selbst wiederholt: 491/491 auf 12 Seiten (dungeon, save, slots, release, vorschau, patchnotes, i18n, obstacles, allies, tower, enemies, worlds). VS Code: 1234/1234.
- Testordner `Desktop\MIMO-Dungeon-Test` nutzt ein eigenes Profil, spielt aber den Arbeitsstand aus dem Projektordner: nicht testen, während VS Code baut.
- Nach dem Spieltest entscheiden: Labyrinth-Gefühl (Median 5 Abzweigungen, nur 2 Sackgassen ohne Ziel), Lauflänge (6 bis 7 min ohne Bosse, Ziel gesamt 20 bis 30), Gegnerdichte, Tod in der Statistik, Meisterschafts-Lauf im Dungeon.
- Für D3: Held im Gedränge schlecht zu sehen (heller Schein), Wandkante kräftiger, Höchstwert beim Bildaufbau (35,6 ms unter Last, Ziel 25), übrig gebliebene Gegner bei Startwert 11 klären.

## Erster Spieltest Dungeon 0.10 (01.01.2027, Nutzer, ohne Bosse)
- Wörtlich: „ohne bosse ging schnell, monster haben sich zu leicht angefühlt, da man auch sehr schnell ist und denen einfach weglaufen kann, erkunden ist gut, der Aufbau ist gut so, Karte ist auch top“.
- **Abgenommen:** Labyrinth-Aufbau, Erkunden, Karte. Nicht mehr umbauen.
- **Ursache für „zu leicht“ im Code:** Die Gegner haben die Stärke von Welle 20 der Welt, in der man zuletzt war (`js/main.js` dungeonPopulate, `scalingWave: 20`). Im Wald gestartet ist der Dungeon also viel leichter als vom Sturmgipfel aus. Er braucht eine eigene, feste Stärke, unabhängig von der Welt (Einsteiger = Krieger Stufe 85, erst ab Aeryx offen).
- **Weglaufen:** Normale Räume sind offen, Gegner 95 bis 235 schnell. Empfehlung: Die Arenatür eines Wächters öffnet erst, wenn die Kampfräume seines Flügels geräumt sind, dazu holen verfolgende Gegner auf. Den Spieler nicht verlangsamen. Wartet auf den Nutzer.
- **Look, Nutzer wörtlich:** „optisch muss auch auf jeden Fall noch mehr gehen, mehr Texturen, Steine im Weg, sowas“. In D3: deutlich mehr Textur, Geröll, Trümmer und Säulen, davon ein Teil mit Kollision. Maßstab sind b18, b11 und b19.
- Türregel und Aufholen: vom Nutzer nicht ausdrücklich bestätigt, als Empfehlung in D3 Teil 1 aufgenommen und im Spieltest zu prüfen (abschaltbar per Datenwert).
