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
