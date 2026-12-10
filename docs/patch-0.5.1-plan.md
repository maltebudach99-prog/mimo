# Plan Patch 0.5.1 – „Download der Desktop-Version“ (freigegeben 09.12.2026, ✔ veröffentlicht 09.12.2026)

**Ziel:** Spieler können die Desktop-Version kostenlos herunterladen, installieren und automatisch aktualisieren. Der Browser zeigt
einen gut sichtbaren Hinweis: Die Browser-Version bleibt dauerhaft auf Stand 0.5, neue Inhalte gibt es ab 0.6 nur in der Desktop-Version.
Grundlage: Beschluss 08.12.2026 und die Prüfergebnisse in `docs/desktop-test-0.5.md` (Abschnitt „Für den Download-Schritt 0.5.1“).

**Fest entschieden (08.12.2026):**
- Bis zum Steam-Launch kostenlos.
- Zuerst nur Windows.
- Keine Code-Signatur (kein Geld) → SmartScreen-Hinweis erklären.
- Download nur über GitHub/mimofantasy.de.

**Inhalt:** Kein neuer Spielinhalt. Das Speicherformat bleibt 19.

**Regeln wie immer:**
- Live ändert sich erst nach „Patch hochladen“ + „Ja“.
- Agenten rufen nie `publish.ps1` auf.
- Prompts nach `/clear`, Ende mit der Fahrplan-Zeile.

---

## Warum 0.5.1 einen eigenen Ablauf braucht (wichtigster Punkt)

Bisher galt: Patch-Branch → `publish.ps1 -Release` → `main` → mimofantasy.de. **Ab jetzt würde genau das den Browser auf 0.6 heben**,
was laut Beschluss nicht passieren darf. Deshalb wird der Release-Ablauf in Etappe A umgebaut. Vorschlag:

| Was | Wo | Wie veröffentlicht |
|---|---|---|
| Browser (eingefroren auf 0.5.x) | `main` → mimofantasy.de | nur Hinweis, Download-Seite, Fehlerbehebungen; über Hotfix-Branch `patch/0.5.x` |
| Desktop-Version (0.5.1, 0.6, 0.7 …) | Arbeitsbranch (z. B. `patch/0.6`) | **nie** nach `main` mergen; Installer als **GitHub Release** in `mimo` (Tag `vX.Y`) |
| Updates für Desktop-Spieler | GitHub Releases von `mimo` | electron-updater liest `latest.yml` aus dem neuesten Release |

**Folge:** `main` und die Entwicklungslinie laufen ab jetzt auseinander. Fehlerbehebungen, die beide brauchen, werden zweimal
eingespielt: im Hotfix für den Browser und im Arbeitsbranch.

**Einzige Ausnahme:** 0.5.1 selbst geht an beide, Browser (Hinweis + Download-Seite) und Desktop (erste Version).

**Stand nach dem Release 0.5:**
- `$devBranch` in `publish.ps1` ist schon `patch/0.6`.
- `patch/X.Y.Z` gilt als Hotfix-Branch, der nur die mit `-Files` genannten Dateien lädt.
- **`CLAUDE.md` ist noch veraltet:** Dort steht „0.4 live“ und `patch/0.5` → wird in Etappe 0 korrigiert.

---

## Etappe 0 – Start, CLAUDE.md, Release-Modell als Konzept (klein, nur Dokumente)
- `CLAUDE.md` auf den Stand nach dem Release bringen: live 0.5 (Tag `v0.5`), Arbeitsbranch `patch/0.6`, Rollback-Ziel `v0.5`.
- `CHANGELOG.md` + `patchnotes.js`: Abschnitt „## 0.5.1 (in Arbeit)“ anlegen.
- **Release-Modell** (Tabelle oben) als Konzept in `docs/technik.md` Abschnitt 10 ausarbeiten. Es muss klären:
  - Branch für die 0.5.1-Arbeit (Vorschlag `patch/0.5.1` von `main`, mit ganzen Ordnern statt `-Files`-Liste – prüfen, was
    `publish.ps1` dafür braucht),
  - Weg, damit `-Release` aus `patch/0.6` nie mehr nach `main` geht,
  - neuer Schalter für Desktop-Releases.
- Erst dem Nutzer zeigen, dann bauen (Etappe A).

## Etappe A – publish.ps1 + Release-Regeln umbauen
- Neuer Schalter (Vorschlag `-DesktopRelease -Tag vX.Y`):
  - baut mit electron-builder lokal,
  - legt per `gh release create` ein GitHub Release in `mimo` an (Installer `.exe`, `.blockmap`, `latest.yml`),
  - fasst `main` nicht an,
  - nur nach „Patch hochladen“ + „Ja“,
  - `-DryRun` zeigt nur an.
- `-Release` (nach `main`) nur noch von Hotfix-Branches `patch/0.5.x`. Von `patch/0.6` und später lehnt das Skript ab.
- Release-Regeln in `CLAUDE.md` neu fassen (Browser-Hotfix vs. Desktop-Release, Ablauf bei „Patch hochladen“ je Fall, Rollback:
  Browser per Revert auf `main`, Desktop per neuem Release mit höherer Nummer – ein Update kann man nicht „zurückziehen“).
- Release-Notizen des GitHub Release = Patchnotes der Version (aus `CHANGELOG.md`).

## Etappe B – Installer, Updates, Desktop-Feinschliff
- **electron-builder**, Ziel `nsis`:
  - Spieldateien (`index.html`, `css`, `js`, `assets`) ins Paket, `GAME_DIR` gepackt auf `process.resourcesPath`;
    `vendor/` nur, falls nötig,
  - nur Sprachen `de` + `en-US` (Installer ≈ 80–95 MB),
  - Symbol `desktop/icon.ico`, Desktop- und Startmenü-Verknüpfung „MIMO“,
  - App-ID fest wählen und **nie mehr ändern** (Vorschlag `de.mimofantasy.mimo`), damit Updates und Speicherort gleich bleiben.
- **Installationsart (Nutzer entscheidet, Vorschlag):** für den aktuellen Benutzer ohne Admin-Rechte.
  Deinstallation löscht die Spielstände **nicht** (`%APPDATA%\MIMO` bleibt).
- **electron-updater** (GitHub Releases von `mimo`):
  - Prüfung beim Start, Download im Hintergrund,
  - im Spiel ein Hinweis „Update bereit – beim nächsten Start“ bzw. Knopf „Jetzt neu starten“ (G.t()),
  - vor dem Update automatisch eine Sicherungsdatei des Spielstands,
  - kein Update mitten im Kampf erzwingen.
- **Update-Prüfung abschaltbar** in den Einstellungen (Datenschutz-freundlich; Standard: an).
- **Rückfrage vor „Spiel beenden“** (Desktop).
- **Fenstergröße/-position merken**.
- **Lizenzen:** Electron/Chromium-Lizenzdateien bleiben im Paket; Mitwirkende im Spiel um „Electron (MIT), Chromium“ ergänzen.
- **Test auf dem eigenen Rechner:**
  - Installieren, starten, spielen, Spielstand importieren,
  - deinstallieren → Spielstand bleibt,
  - neu installieren → Spielstand da.
  - **Update-Test lokal**, ohne öffentliches Release: alte Testversion → neue Version, z. B. über einen lokalen Ordner/Server.
- SmartScreen-Ablauf mit Bildern festhalten (für die Download-Seite).

## Etappe C – Browser: Hinweis, Download-Seite, Rechtliches
- **Titelbildschirm (nur `G.platform === 'web'`):** gut sichtbarer Hinweis + Knopf „Desktop-Version herunterladen“.
  - Wegklickbar, kommt aber nicht bei jedem Start als Fenster wieder – ein kleiner Knopf bleibt dauerhaft sichtbar.
  - Mit Controller/Touch bedienbar; auf dem Handy statt Download der Hinweis „nur für Windows-PC“.
- **Neue Seite `download.html`** im Stil von `impressum.html`/`datenschutz.html`:
  1. Was ist neu / warum Desktop.
  2. Download-Knopf → neuestes GitHub Release (feste Adresse `…/releases/latest`).
  3. SmartScreen „Weitere Informationen → Trotzdem ausführen“ mit Bild.
  4. Spielstand mitnehmen (exportieren → importieren).
  5. Nur von GitHub/mimofantasy.de laden.
  6. Systemanforderungen (Windows 10/11, 64 Bit, ca. 400 MB).
  - Optional: SHA-256-Prüfsumme.
- **Datenschutz:** Abschnitt „Desktop-Version“: Download über GitHub, Update-Prüfung (IP + Version an GitHub, abschaltbar),
  Spielstand und Sicherungen nur lokal in `%APPDATA%\MIMO`, Deinstallation löscht sie nicht. Datum „Stand“ anpassen.
- **Impressum:** Satz „gilt auch für die Desktop-Version“.
- **Patchnotes 0.5.1** (spielerfreundlich): Desktop-Version zum Download, was im Browser bleibt.

## Etappe D – Release 0.5.1 (Reihenfolge wichtig)
1. Alle Tests grün (bei ruhigem Rechner), Patchnotes und `G.VERSION` 0.5.1 + Datum.
2. Zusammenfassung → „Ja“ des Nutzers.
3. **Zuerst Desktop:** `-DesktopRelease -Tag v0.5.1` → GitHub Release in `mimo`.
4. **Der Nutzer lädt den Installer selbst von GitHub** und installiert ihn wie ein Spieler (SmartScreen, Start, Import).
   Erst wenn das klappt:
5. **Dann Browser:** Hotfix-Release nach `main` (Hinweis, Download-Seite, Datenschutz) → mimofantasy.de prüfen
   (Knopf führt zum Installer, Version 0.5.1).
6. Fahrplan/Übergabe aktualisieren, weiter auf `patch/0.6` (nur noch Desktop-Releases).

**Abnahme:** Der Nutzer installiert die Version aus dem Netz auf seinem Rechner. Ideal: Ein Mitspieler probiert es auf einem zweiten
PC (SmartScreen-Erklärung verständlich? Import klappt?).

---

## Entscheidungen
✔ **Entschieden 09.12.2026 (Nutzer), Punkte 1–4 jeweils wie empfohlen:**
1. Release-Modell wie in der Tabelle.
2. Installation nur für den aktuellen Benutzer, ohne Admin-Rechte.
3. Updates werden automatisch geladen, vor dem Neustart wird gefragt; abschaltbar.
4. Hinweis im Browser einmal als Fenster, danach dauerhaft als kleiner Knopf.

Punkt 5 bleibt bis 0.7 offen.

1. **Release-Modell** wie in der Tabelle oben (Browser = `main` eingefroren, Desktop = GitHub Releases, kein Merge mehr nach `main`).
   Empfehlung: ja.
2. **Installationsart:** für den aktuellen Benutzer ohne Admin-Rechte (Empfehlung) oder mit Wahl des Ordners.
3. **Updates:** automatisch herunterladen, vor dem Neustart fragen, in den Einstellungen abschaltbar (Empfehlung) – oder nur benachrichtigen.
4. **Hinweis im Browser:** einmal als Fenster + danach dauerhaft kleiner Knopf (Empfehlung) – oder immer als Banner.
5. **Später (bis 0.7 Steam), nicht jetzt:** Bleibt das Repository `mimo` öffentlich? GitHub Pages (kostenlos) braucht ein öffentliches
   Repository. Heute sind dadurch Quelltext, Dokumente und ab 0.6 auch die Desktop-Inhalte öffentlich lesbar. Für Steam
   wahrscheinlich Aufteilung: `mimo` öffentlich (Webseite + Downloads), Entwicklung in einem privaten Repository.

## Risiken
- **Antivirus/SmartScreen** bei unsigniertem Installer: Falschmeldungen möglich → auf der Download-Seite ehrlich erklären.
  Bei vielen Meldungen über Signatur neu nachdenken.
- **Auto-Update verteilt Fehler sofort an alle** → vor jedem Desktop-Release Tests und die Sicherungsdatei vor dem Update. Notfall:
  sofort eine Version mit höherer Nummer nachschieben.
- **Zwei Linien (Browser/Desktop):** Fehlerbehebungen ggf. doppelt einspielen; Speicherformat-Änderungen ab 0.6 nur in Desktop
  (Import Browser → Desktop klappt, umgekehrt nicht – auf der Download-Seite erwähnen).

---

### Prompt Etappe 0 (in VS Code nach `/clear`)

```text
Lies docs/uebergabe.md und docs/patch-0.5.1-plan.md, sonst nichts auf Vorrat. Für diese Aufgabe zusätzlich: CLAUDE.md
(Release-Regeln), docs/technik.md Abschnitt 10 (publish.ps1), docs/desktop-test-0.5.md (Abschnitt „Für den Download-Schritt 0.5.1“).

0.5 ist live und läuft gut (Spieltest aller Klassen vom Nutzer: „passt alles“) – in docs/uebergabe.md eintragen, offenen Punkt
„Spieltest aller 6 Klassen“ schließen. Die Fixture save-v0.3-nutzer.js entfällt (ersetzt durch die echten Mitspieler-Stände 0.3 und 0.4).

Patch 0.5.1, Etappe 0 – nur Dokumente, kein Spielcode, nichts veröffentlichen.
1. CLAUDE.md auf den Stand nach dem Release bringen: live 0.5 (Tag v0.5, 09.12.2026), Arbeitsbranch patch/0.6, Rollback-Ziel v0.5.
2. CHANGELOG.md und js/data/patchnotes.js: Abschnitt „0.5.1 (in Arbeit)“ anlegen (wortgleich, tests/patchnotes grün).
3. Release-Modell als Konzept in docs/technik.md Abschnitt 10 (Tabelle aus dem Plan): Browser = main eingefroren auf 0.5.x, nur
   über Hotfix-Branches patch/0.5.x; Desktop = GitHub Releases in mimo, nie mehr Merge nach main. Konkret klären und vorschlagen:
   a) Auf welchem Branch 0.5.1 entsteht (Vorschlag patch/0.5.1 von main) und was publish.ps1 braucht, damit dort ganze Ordner
      (desktop/, neue Seite download.html, Titelbildschirm, Datenschutz) hochgeladen werden können, nicht nur -Files.
   b) Wie -Release künftig nur noch von patch/0.5.x nach main geht und von patch/0.6+ abgelehnt wird.
   c) Neuer Schalter für Desktop-Releases (Vorschlag -DesktopRelease -Tag vX.Y: lokal bauen, gh release create mit Installer,
      .blockmap und latest.yml, main unberührt, -DryRun zeigt nur an).
   d) Wie patch/0.6 die 0.5.1-Änderungen bekommt (Desktop-Gerüst, Updater), ohne dass Browser-Hinweis und Download-Seite stören.
   e) Neue Release-Regeln für CLAUDE.md als Entwurf (Browser-Hotfix vs. Desktop-Release, Rollback je Fall) – noch NICHT in
      CLAUDE.md übernehmen, erst nach meiner Freigabe.
4. Die Entscheidungen 1–4 sind am 09.12.2026 gefallen (siehe Plan, Abschnitt „Entscheidungen“) – ins Konzept einarbeiten.
   Das Release-Modell ist damit grundsätzlich freigegeben; die Details (a–e) zeigst du mir trotzdem vor dem Umbau.

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): CLAUDE.md, Konzept, Commit.
- code-pruefer: Konzept gegen publish.ps1 lesen – kann irgendein Weg versehentlich main oder die Umzugsseite treffen?
- redakteur: Patchnotes-Abschnitt 0.5.1 wortgleich.
- tester: run-tests.ps1 -Only patchnotes

Abschluss: Commit (Branch laut Konzept a – falls patch/0.5.1 erst durch Umbau in publish.ps1 möglich ist, vorerst auf patch/0.6
und das melden; publish.ps1 -Message "0.5.1 Etappe 0: Stand nach Release 0.5, Release-Modell Desktop"), docs/uebergabe.md
aktualisieren, dann Konzept kurz zusammenfassen und auf meine Freigabe warten.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ **Etappe 0 erledigt am 09.12.2026** (Commit 81a262d auf `patch/0.5.1`). Das Konzept steht in `docs/technik.md` Abschnitt 10.
**Konzept a–e vom Berater geprüft und vom Nutzer am 09.12.2026 freigegeben:**
- Tags: `vX.Y` für Desktop, `web-v0.5.Z` für den Browser.
- `patch/0.5.1` ist während 0.5.1 der Arbeitsbranch.
- `-DesktopRelease` erscheint erst als Vorabversion und wird mit `-Promote` freigegeben.
- Regelentwurf.

⚠ **Bis zum Umbau gilt: kein `publish.ps1 -Release`.** Ohne `-Branch` würde es `patch/0.6` live stellen.

**Ergänzungen des Beraters für Etappe A:**
- Spätere Browser-Hotfixes brauchen eine lokale Kopie von `main` (`-Source`). Dafür einen einfachen Weg ins Skript einbauen, der den
  Stand von `main` bzw. einem `web-v…`-Tag in einen eigenen Ordner außerhalb des Arbeitsordners lädt.
- In `docs/technik.md` Abschnitt 11 steht noch „Node.js ist nicht installiert“ → korrigieren.

### Prompt Etappe A (in VS Code nach `/clear`)

```text
Lies docs/uebergabe.md, docs/patch-0.5.1-plan.md (Etappe A und die Notiz nach Etappe 0) und docs/technik.md Abschnitt 10
(Konzept „Release-Modell ab 0.5.1“ inkl. Prüfung code-pruefer), sonst nichts auf Vorrat. Für diese Aufgabe zusätzlich publish.ps1
und CLAUDE.md (Release-Regeln).

Das Konzept a–e aus Etappe 0 ist von mir freigegeben (Tag-Schema vX.Y / web-v0.5.Z, patch/0.5.1 als Arbeitsbranch,
-DesktopRelease mit Vorabversion und -Promote, Regelentwurf).

Patch 0.5.1, Etappe A – publish.ps1 umbauen und Release-Regeln übernehmen. Kein Spielcode, nichts veröffentlichen, kein Release.
1. publish.ps1 genau nach Konzept a–c umbauen, mit allen 7 Muss-Punkten des code-pruefer und den Kann-Punkten:
   $devBranch = 'patch/0.5.1'; Schalter-Ausschluss ganz oben; -Release nur mit -Branch ^patch/0\.5\.\d+$ und Tag web-v…;
   -TagOnly nur web-v0.5.Z; Schutzprüfung CHANGELOG/package.json für jeden Upload auf patch/0.5.*; -DesktopRelease mit allen
   Vorprüfungen (auch bei -DryRun), Bau nur ohne -DryRun, gh release create --prerelease --target <SHA>, -Promote mit Prüfung
   der Anhänge und latest.yml. Jeder Schreibweg in eigener if (-not $DryRun)-Klammer.
2. Zusatz (Berater): einfacher Weg, den Stand von main bzw. eines web-v…-Tags in einen eigenen Ordner AUSSERHALB des
   Arbeitsordners zu laden (z. B. -FetchMain <Ordner>, nur lesen, überschreibt nichts ohne Rückfrage), damit spätere
   Browser-Hotfixes eine saubere -Source haben.
3. Nur mit -DryRun ausprobieren und die Ausgaben zeigen – mindestens: normaler Upload auf patch/0.5.1; -Release ohne -Branch
   (muss ablehnen); -Release -Branch patch/0.6 (muss ablehnen); -Release -Branch patch/0.5.1 -Tag v0.5.1 (muss ablehnen, web-
   fehlt); -Release -Branch patch/0.5.1 -Tag web-v0.5.1 -DryRun; -DesktopRelease -Tag v0.5.1 -DryRun (darf an „Version/Datum“
   oder fehlendem electron-builder scheitern, aber nichts schreiben); -Promote ohne -DesktopRelease (muss ablehnen);
   -MovePage -DryRun (Umzugsseite unverändert); Upload mit 0.6-Überschrift im CHANGELOG auf patch/0.5.x (in einer Kopie
   simulieren, muss ablehnen). Kein Aufruf ohne -DryRun außer dem Commit-Upload am Ende.
4. Release-Regeln in CLAUDE.md durch den Entwurf e ersetzen (zwei Linien Browser/Desktop, Ablauf „Patch hochladen“ je Fall,
   Ausnahme 0.5.1, Rollback je Fall), Arbeitsbranch während 0.5.1 = patch/0.5.1. docs/technik.md Abschnitt 10 vom Konzept zur
   Anleitung umschreiben; Abschnitt 11 „Node.js ist nicht installiert“ korrigieren.

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Umbau publish.ps1, DryRun-Proben, CLAUDE.md, Commit.
- code-pruefer: publish.ps1 nach dem Umbau gegen alle 7 Muss-Punkte – kann irgendein Weg main, die Umzugsseite oder das alte Repo
  treffen? Erst nach seinem OK committen.
- redakteur: CLAUDE.md und technik.md – klares Deutsch, Regeln eindeutig.
- tester: run-tests.ps1 -Only patchnotes,release (Spiel unverändert).

Abschluss: Commit auf patch/0.5.1 (publish.ps1 -Message "0.5.1 Etappe A: publish.ps1 Release-Modell Browser/Desktop"),
docs/uebergabe.md aktualisieren, danach die DryRun-Ergebnisse als Tabelle (Aufruf – erwartet – Ergebnis) zeigen.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ **Etappe A erledigt 09.12.2026** (Commit 4724714): `publish.ps1` umgebaut und `-FetchMain` neu. Alle 24 Proben im Probemodus verhielten
sich wie erwartet: Jeder Weg, der Live, die Umzugsseite oder das alte Repo treffen könnte, wird abgelehnt.
Release-Regeln in `CLAUDE.md` übernommen.
Offen für D: Prüfen, ob reine `web-v…`-Tags den Updater stören. Laut Berater ist das Risiko gering, weil electron-updater ohne
Vorabversionen nur `releases/latest` liest. Beim ersten echten Release trotzdem prüfen.

### Prompt Etappe B (in VS Code nach `/clear`)

```text
Lies docs/uebergabe.md, docs/patch-0.5.1-plan.md (Etappe B und Abschnitt „Entscheidungen“) und docs/desktop-test-0.5.md
(Abschnitt „Für den Download-Schritt 0.5.1“), sonst nichts auf Vorrat. Für diese Aufgabe zusätzlich: desktop/ (main.js, preload.js,
package.json), docs/technik.md Abschnitt 9 (Einstellungen) und 10 (-DesktopRelease-Prüfungen), js/save/ nur Export/Sicherung.

Etappe A ist abgenommen (in docs/uebergabe.md eintragen). Bis Etappe D: kein „Patch hochladen“, kein Release.

Patch 0.5.1, Etappe B – Installer, Updater, Desktop-Feinschliff. Nichts veröffentlichen (electron-builder nur mit --publish never).
1. electron-builder (devDependency) + Konfiguration nsis nach Entscheidung 2: Installation nur für den aktuellen Benutzer ohne
   Admin (perMachine false, oneClick, kein Ordner-Wählen), Desktop- und Startmenü-Verknüpfung „MIMO“ mit desktop/icon.ico,
   deleteAppDataOnUninstall false, nur Sprachen de + en-US, Installer-Name ohne Leerzeichen (MIMO-Setup-${version}.exe,
   passend zu den Prüfungen in publish.ps1). appId fest „de.mimofantasy.mimo“ und productName „MIMO“ – beides in docs/technik.md
   als NIE ÄNDERN vermerken. Spieldateien (index.html, css, js, assets; vendor nur falls nötig) ins Paket, GAME_DIR gepackt =
   process.resourcesPath, ungepackt weiter „..“. desktop/package.json version 0.5.1 (G.VERSION bleibt bis zum Release 0.5).
2. Speicherort darf sich NICHT ändern: Prüfen, dass die installierte Version denselben Benutzerordner (%APPDATA%\MIMO) und
   denselben Browser-Speicher nutzt wie die bisherige Test-Version per Verknüpfung – mein Spielstand aus dem Test muss in der
   installierten Version da sein. Falls nicht: stehen bleiben und melden, nichts migrieren ohne mein OK.
3. electron-updater nach Entscheidung 3: Prüfung beim Start (nur im Hauptprozess, das Spiel bleibt ohne Netz), Vorabversionen
   ignorieren, Download im Hintergrund, im Spiel Hinweis „Update bereit“ mit „Jetzt neu starten“ / „Beim Beenden installieren“
   (G.t(), nie mitten im Kampf aufdrängen), vor der Installation automatisch Sicherungsdatei des Spielstands. Neue Einstellung
   „Automatisch nach Updates suchen“ (Standard an, nur in der Desktop-Version sichtbar, Settings-Slice, Speicherformat bleibt 19).
4. Rückfrage vor „Spiel beenden“ (Desktop), Fenstergröße/-position/Vollbild merken (in userData, nicht im Spielstand).
5. Lizenzen: Electron/Chromium-Lizenzdateien bleiben im Paket; Mitwirkende im Spiel um „Electron (MIT), Chromium“ ergänzen.
6. Test auf meinem Rechner (keine öffentlichen Uploads): Installer bauen, installieren, starten, spielen, .mbsave importieren,
   deinstallieren → Spielstand bleibt, neu installieren → Spielstand da. Update-Test LOKAL: Version 0.5.1-test1 installieren und
   auf 0.5.1-test2 aktualisieren über eine lokale Quelle (z. B. generic-Provider auf lokalen Ordner/Server, nur für den Test,
   danach entfernen) – Hinweis im Spiel, Sicherungsdatei, Neustart, Spielstand erhalten. Danach die Test-Installation entfernen.
   Hinweis: Lokal gebaute Installer zeigen keine SmartScreen-Warnung – die Bilder dafür kommen in Etappe D nach dem Download.
7. Bericht: Installer-Größe, installierte Größe, Ablauf mit Bildern Ausgaben/0.5.1-b-*.png (Installation, Update-Hinweis,
   Rückfrage Beenden, Einstellung). Am Ende eine fertige Installer-Datei in desktop/dist/ lassen, damit ich selbst installieren kann.

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Installer, Updater, Tests, Commits.
- code-pruefer: Sicherheit (Updater nur im Hauptprozess, contextIsolation bleibt, keine Node-Rechte im Spiel, Update nur von
  GitHub Releases in mimo), Test-Provider vor dem Commit entfernt, keine doppelten Systeme.
- speicher-waechter: Punkt 2 (gleicher Speicherort) und Punkt 3 (Einstellung im Settings-Slice, Sicherung vor Update).
- art-director: Update-Hinweis, Rückfrage und Einstellung im Stil (Bilder aus Punkt 7).
- redakteur: Texte über G.t(); Patchnotes 0.5.1 (Neu: Desktop-Version mit Installer und automatischen Updates) wortgleich.
- tester: run-tests.ps1 -Only game,save,release,title,controls,slots,i18n,patchnotes (Browser unverändert).

Abschluss: Commit auf patch/0.5.1 (publish.ps1 -Message "0.5.1 Etappe B: Installer, Updater, Desktop-Feinschliff"),
docs/uebergabe.md aktualisieren, danach Änderungen, Messwerte und Testweg auflisten.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

⚠ **Etappe B, Befund 09.12.2026:** **Smart App Control** (auf dem Rechner des Nutzers an, Standard bei neu eingerichtetem Windows 11)
blockiert den eigenen Installer und die selbst gebaute `MIMO.exe`, ohne „Trotzdem ausführen“.
- Die Test-Version lief nur, weil sie die **unveränderte, weltweit bekannte `electron.exe`** startet.
- Ohne Signatur könnten Spieler mit Smart App Control den NSIS-Installer also gar nicht nutzen.

**Entscheidung des Nutzers 09.12.2026:** alles kostenlos, also **keine Signatur**.

**Neuer Weg (Berater):** Portable ZIP mit unveränderter Electron-Datei statt Installer.
- `electron-builder` mit `signAndEditExecutable: false`, damit die Programmdatei nicht verändert wird. Umbenennen in `MIMO.exe`
  ändert die Prüfsumme nicht. Spielcode und Bilder liegen als Daten daneben, Smart App Control prüft sie nicht.
- Kein Installer: entpacken und starten.
- Das Spiel bietet beim ersten Start an, die Desktop- und Startmenü-Verknüpfung „MIMO“ mit `icon.ico` selbst anzulegen.
- Deinstallieren = Ordner löschen. Spielstände bleiben in `%APPDATA%\MIMO`.
- **Updates (Nutzer 09.12.2026): erst Bescheid geben, Auto-Update später.** Das Spiel prüft beim Start (abschaltbar) das neueste
  GitHub Release. Bei einer neuen Version zeigt es den Hinweis „Neue Version verfügbar“ und einen Knopf, der die Download-Seite öffnet.
  electron-updater entfällt (unter Windows nur mit NSIS). Ein eigenes Auto-Update, das nur die Spieldateien tauscht, kommt in den
  Fahrplan 0.6.
- **Risiken:**
  - Jede neue Electron-Version muss vor dem Einsatz einmal mit eingeschaltetem Smart App Control geprüft werden.
  - Ob ein Download aus dem Netz (mit „Internet-Markierung“) genauso läuft, zeigt sich erst in Etappe D. Darum dort zwingend der
    Selbsttest des Nutzers.
- **Ersetzt:** Entscheidung 2 (Installer) und 3 (Auto-Update) für 0.5.1. Signatur später neu bewerten, spätestens zu Steam 0.7.
  Kostenlose Möglichkeit wäre SignPath (nur für Open Source, also Lizenzfrage).

### Prompt Etappe B Teil 2 (in derselben VS-Code-Sitzung, falls noch offen; sonst nach `/clear` mit „Lies docs/uebergabe.md und docs/patch-0.5.1-plan.md (Etappe B Befund)“ davor)

```text
Entscheidung zum Smart-App-Control-Befund (Nutzer 09.12.2026): alles bleibt kostenlos, KEINE Code-Signatur. Smart App Control
NICHT ausschalten, keine Signatur recherchieren.

0. Zwischenstand jetzt committen: publish.ps1 -Message "0.5.1 Etappe B Teil 1: Installer, Updater, Desktop-Feinschliff (ohne
   Installationstest)". NIE-ÄNDERN-Vermerk für appId/productName in docs/technik.md dabei nachtragen.
1. Machbarkeitsprobe ZUERST (vor allem anderen Umbau): Portable-Fassung mit electron-builder, Ziel „dir“/„zip“,
   signAndEditExecutable: false (Programmdatei bleibt unverändert, nur umbenannt in MIMO.exe; Prüfsumme gegen die originale
   electron.exe derselben Electron-Version vergleichen und zeigen). Spiel weiter unter resources/game. Auf meinem Rechner mit
   eingeschaltetem Smart App Control: ZIP in einen neuen Ordner außerhalb des Projekts entpacken und MIMO.exe starten.
   Läuft es nicht: sofort stehen bleiben und melden (nichts weiter umbauen). Läuft es: weiter mit 2.
2. Umbau auf den neuen Weg (Plan, Abschnitt „Neuer Weg“):
   - NSIS und electron-updater entfernen (keine toten Reste); ZIP-Name ohne Leerzeichen (MIMO-0.5.1-windows.zip).
   - Erster Start: Frage „Verknüpfung auf dem Desktop und im Startmenü anlegen?“ (Ja/Nein, merken in userData, später in den
     Einstellungen erneut möglich); Verknüpfung mit desktop/icon.ico, über Electron (shell.writeShortcutLink), keine Skripte.
   - Update-Hinweis: beim Start (Einstellung „Automatisch nach Updates suchen“ bleibt, Standard an) im Hauptprozess die Version
     des neuesten GitHub Release in mimo abfragen (nur releases/latest, Vorabversionen nie), bei neuerer Version Hinweis auf dem
     Titelbildschirm/Pausenmenü „Neue Version X verfügbar“ + Knopf „Zur Download-Seite“ (öffnet im normalen Browser,
     feste Adresse mimofantasy.de/download.html bzw. GitHub releases/latest). Kein Download, keine Installation durch das Spiel.
   - Speicherort bleibt %APPDATA%\MIMO (prüfen wie in Punkt 2 von Etappe B: mein Test-Spielstand muss im entpackten Spiel da sein;
     Sicherung aus Ausgaben/0.5.1-b-sicherung-appdata-MIMO/ nur bei Bedarf und nach Rückfrage zurückspielen).
   - Rückfrage Beenden, Fenster merken, Mitwirkende, Einstellung bleiben wie gebaut.
   - publish.ps1 -DesktopRelease auf ZIP umstellen: Anhänge = ZIP + SHA-256-Prüfsumme (Textdatei); keine latest.yml/blockmap;
     Prüfungen (-DryRun, Vorabversion, -Promote) sinngemäß anpassen.
   - docs/technik.md Abschnitt 10 und CLAUDE.md (Ablauf Desktop-Release) nachziehen; docs/roadmap.md: 0.5.1 „ZIP statt Installer
     (Smart App Control, keine Signatur)“, 0.6 „Auto-Update der Spieldateien“, 0.7 „Signatur neu bewerten“.
   - Patchnotes 0.5.1 anpassen (ZIP zum Entpacken, Hinweis auf neue Versionen) – wortgleich.
3. Test auf meinem Rechner: ZIP entpacken, starten, Verknüpfung anlegen lassen und darüber starten, spielen, .mbsave importieren,
   Ordner löschen → Spielstand bleibt, neu entpacken → Spielstand da. Update-Hinweis lokal testen (Abfrage zum Test auf eine
   lokale Antwort umbiegen, danach entfernen). Bilder Ausgaben/0.5.1-b2-*.png (erster Start mit Frage, Update-Hinweis).
   Am Ende das ZIP in desktop/dist/ lassen, damit ich es selbst entpacken und testen kann.

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Probe, Umbau, Tests, Commits.
- code-pruefer: Programmdatei wirklich unverändert; Update-Abfrage nur im Hauptprozess, nur GitHub mimo; Verknüpfung ohne
  Skripte; NSIS/Updater-Reste entfernt; Test-Umleitung vor dem Commit entfernt; publish.ps1 -DesktopRelease weiter sicher.
- speicher-waechter: Speicherort und Spielstand unverändert, Einstellung im Settings-Slice (Format 19).
- art-director: Frage beim ersten Start und Update-Hinweis (goldener Hauptknopf wie vorgeschlagen).
- redakteur: Texte G.t(), Patchnotes wortgleich.
- tester: run-tests.ps1 -Only game,save,release,title,controls,slots,i18n,patchnotes

Abschluss: Commit auf patch/0.5.1 (publish.ps1 -Message "0.5.1 Etappe B Teil 2: ZIP mit unveränderter Electron-Datei,
Update-Hinweis"), docs/uebergabe.md aktualisieren, danach Ergebnis der Probe, Änderungen, Größe und Testweg auflisten.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ **Etappe B Teil 2 erledigt 09.12.2026** (Commits 369e240, cf8fbfc).
- **Probe bestanden:** `MIMO.exe` ist bitgleich mit `electron.exe` 45.6.1 und startet trotz Smart App Control. Nötig sind dafür die drei
  Schalter `zip`, `signAndEditExecutable: false` und `asar: false` (NIE ÄNDERN, `publish.ps1` prüft sie).
- **ZIP:** 137 MB, entpackt 313 MB.
- **Test:** Spielstand erhalten, Verknüpfung angelegt, Update-Hinweis lokal getestet.
- **Offen:** Start eines ZIPs, das aus dem Netz geladen wurde → Etappe D. Download-Seite → Etappe C.

### Prompt Etappe C (in VS Code nach `/clear`)

```text
Lies docs/uebergabe.md und docs/patch-0.5.1-plan.md (Etappe C, Befund und „Neuer Weg“ bei Etappe B), sonst nichts auf Vorrat.
Für diese Aufgabe zusätzlich: impressum.html, datenschutz.html (Aufbau/Stil), docs/technik.md Abschnitt 9 (Titelbildschirm,
schmale Bildschirme, Touch/Controller) und Abschnitt 10 (-DesktopRelease, Anhänge).

Etappe B ist abgenommen (in docs/uebergabe.md eintragen).

Patch 0.5.1, Etappe C – Browser: Hinweis, Download-Seite, Rechtliches. Nichts veröffentlichen.
1. Titelbildschirm, NUR im Browser (G.platform === 'web'), Entscheidung 4: beim ersten Start ein gut sichtbarer Hinweis
   (Fenster): „Die Browser-Version bleibt dauerhaft auf Stand 0.5 spielbar. Neue Inhalte gibt es ab 0.6 nur in der kostenlosen
   Desktop-Version für Windows.“ + Knopf „Desktop-Version“ (öffnet download.html) + „Später“. Danach dauerhaft ein kleiner Knopf
   „Desktop-Version“ im Titel. „Gesehen“ im vorhandenen Slice speichern (übersteht „Zurücksetzen“ wie patchnotes; Format bleibt 19,
   speicher-waechter prüft). Auf Handy/Tablet statt Download-Aufforderung: „Nur für Windows-PC – auf dem Handy weiter hier spielen.“
   Controller und Touch bedienbar, Texte über G.t(). In der Desktop-Version unsichtbar.
2. Neue Seite download.html im Stil von impressum.html/datenschutz.html (mit Zurück zum Spiel), Inhalt verständlich für Spieler:
   a) Was ist die Desktop-Version, warum (Browser bleibt 0.5, neue Inhalte nur Desktop, kostenlos).
   b) Großer Download-Knopf. Am liebsten Direkt-Download über eine FESTE Adresse
      (…/releases/latest/download/<fester Name>.zip) – dafür prüfen, ob der ZIP-Anhang zusätzlich bzw. stattdessen einen festen
      Namen ohne Version bekommen kann (publish.ps1 und -Promote-Prüfung entsprechend); sonst Knopf auf …/releases/latest.
      Daneben die SHA-256-Prüfsumme bzw. Verweis auf die .sha256.txt.
   c) Schritt für Schritt: ZIP herunterladen → Rechtsklick „Alle extrahieren“ (nicht aus dem ZIP heraus starten!) → Ordner z. B.
      nach C:\Spiele\MIMO → MIMO.exe starten → Frage nach Verknüpfungen. Falls Windows warnt („Der Computer wurde durch Windows
      geschützt“): „Weitere Informationen → Trotzdem ausführen“ – Platz für ein Bild vorsehen, das Bild kommt in Etappe D.
   d) Spielstand mitnehmen: im Browser „Spielstand exportieren → Als Datei herunterladen“, in der Desktop-Version „Spielstand
      importieren → Datei wählen“. Hinweis: Umgekehrt (Desktop → Browser) geht es ab 0.6 nicht mehr.
   e) Neue Version: Das Spiel meldet sie; neues ZIP laden und den alten Ordner ersetzen – Spielstände bleiben (liegen in %APPDATA%\MIMO).
   f) Entfernen: Ordner löschen (Spielstände bleiben, Pfad nennen). Systemanforderungen: Windows 10/11, 64 Bit, ca. 350 MB frei.
   g) Nur von mimofantasy.de oder GitHub (mimo) herunterladen.
   Seite ohne Fremd-Einbindungen (keine externen Schriften/Skripte), schmale Bildschirme lesbar.
3. Datenschutz: neuer Abschnitt „Desktop-Version“: Download über GitHub (GitHub Inc., wie bestehender Abschnitt); Abfrage nach neuen
   Versionen beim Start an die GitHub-Schnittstelle (dabei IP-Adresse und Programmversion an GitHub), in den Einstellungen
   abschaltbar, Rechtsgrundlage wie die übrigen Abschnitte; alles Weitere nur lokal in %APPDATA%\MIMO (Spielstand, Sicherungen,
   Fenstereinstellungen), nichts wird übertragen, Ordner bleibt beim Löschen des Spiels liegen. „Stand“-Datum anpassen.
   Impressum: Satz „gilt auch für die Desktop-Version“. Nichts erfinden, was das Programm nicht tut – vorher im Code prüfen.
4. Verlinkung: Titel-Knopf und Hinweis → download.html; download.html verlinkt Impressum/Datenschutz; Mitwirkende/Fußzeile
   wo passend. Die Desktop-Version öffnet download.html über den Update-Hinweis im normalen Browser (schon gebaut, Adresse prüfen).
5. Patchnotes 0.5.1 (wortgleich): Neu – Desktop-Version zum Download; Hinweis im Browser; Download-Seite.
6. Bilder Ausgaben/0.5.1-c-*.png (Hinweis-Fenster, kleiner Knopf, download.html Desktop + schmal, Handy-Hinweis) – vor dem
   Bericht selbst öffnen und prüfen.

Team (Agenten aus .claude/agents, unabhängige Prüfungen parallel, kein Agent ruft publish.ps1 auf):
- Hauptsitzung (Projektleitung): Titel-Hinweis, download.html, Commits.
- redakteur: alle Texte (Hinweis, download.html, Datenschutz) – klares, freundliches Deutsch; Patchnotes wortgleich.
- art-director: Hinweis/Knopf und download.html im Stil, auch schmal.
- speicher-waechter: „Gesehen“-Speicherung, Format 19.
- code-pruefer: nur im Browser sichtbar, keine Fremd-Einbindungen, Links korrekt, publish.ps1-Änderung (fester Name) sicher.
- tester: run-tests.ps1 -Only title,game,save,release,controls,i18n,patchnotes,slots

Abschluss: Commit auf patch/0.5.1 (publish.ps1 -Message "0.5.1 Etappe C: Download-Hinweis, Download-Seite, Datenschutz"),
docs/uebergabe.md aktualisieren, danach Änderungen und Testweg auflisten.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

✔ **Etappe C erledigt 09.12.2026** (wartet auf Abnahme): Browser-Hinweis + Knopf, `download.html` mit **Direkt-Download über den festen Anhang-Namen
`MIMO-windows.zip`** (publish.ps1 `$desktopAsset`), Datenschutz Punkt 7 / Impressum. Abweichung vom Plan: Die Update-Abfrage sendet **keine**
Programmversion (nur IP/Zeit, Kennung „MIMO-Desktop“) – so steht es im Datenschutz. Bild der Windows-Warnung: in `download.html` als
verstecktes `<figure id="warning-picture" hidden>` vorbereitet (Etappe D: Bild ablegen, `hidden` entfernen).

✔ **Etappe C erledigt und vom Berater geprüft (09.12.2026, Commit ba3f21b):** Hinweis im Browser, `download.html`, Datenschutz Punkt 7 (nennt
richtig IP-Adresse an GitHub, keine Versionsnummer), fester Anhang-Name `MIMO-windows.zip` für den Direkt-Download (empfohlen, so lassen).
Der Download-Knopf geht erst nach `-Promote` → Reihenfolge in D passt.

### Prompt Etappe D – „Patch hochladen“ 0.5.1 (in VS Code nach `/clear`, erst wenn C abgenommen ist; Rechner ruhig)

```text
Lies docs/uebergabe.md, CLAUDE.md (Release-Regeln, Ausnahme 0.5.1) und docs/patch-0.5.1-plan.md (Etappe D), sonst nichts auf Vorrat.

Patch hochladen – Version 0.5.1 (Ausnahme laut CLAUDE.md: erst Desktop, dann Browser). Nach JEDEM Schritt mit Rückfrage an mich
stehen bleiben, wo unten „warten“ steht.
1. Alle Testseiten mit tests/run-tests.ps1 (ohne -Only), Ergebnis zeigen. Bei Fehlern abbrechen und melden.
2. G.VERSION 0.5.1 + Datum in patchnotes.js und CHANGELOG.md (beides zusammen), desktop/package.json 0.5.1, Roadmap-Status.
3. Zusammenfassung der Änderungen gegenüber Live (v0.5) für Spieler → warten auf mein „Ja“.
4. Nach „Ja“: publish.ps1 -Message "0.5.1: Desktop-Version zum Download", dann publish.ps1 -DesktopRelease -Tag v0.5.1 -DryRun
   (Ausgabe zeigen), dann publish.ps1 -DesktopRelease -Tag v0.5.1 (Vorabversion). Link zur Release-Seite nennen → warten.
5. ICH lade das ZIP selbst von der GitHub-Release-Seite, entpacke und starte es (Smart App Control an). Du hilfst nur mit
   Erklärungen. Falls eine Windows-Warnung kommt: Ich mache ein Bildschirmfoto für download.html. Zeigt sich ein Problem
   (Sperre ohne „Trotzdem ausführen“): NICHT freigeben, Vorabversion stehen lassen, melden.
6. Nach meinem OK: publish.ps1 -DesktopRelease -Tag v0.5.1 -Promote. Falls ich ein Warnungsbild geliefert habe: in download.html
   einbauen (Upload auf patch/0.5.1, Tests title,patchnotes).
7. Dann Browser: publish.ps1 -Release -Branch patch/0.5.1 -Tag web-v0.5.1 -DryRun (zeigen), danach ohne -DryRun. Prüfen:
   mimofantasy.de zeigt 0.5.1, Hinweis erscheint, Download-Knopf lädt das ZIP, alter Spielstand lädt.
8. Danach: $devBranch = 'patch/0.6', CHANGELOG/patchnotes „## 0.6 (in Arbeit)“ als ERSTER Schritt, CLAUDE.md/Übergabe/Roadmap
   (0.5.1 ✔) aktualisieren, Upload auf patch/0.6. Prüfen, ob die reinen web-v…-Tags den Update-Hinweis stören (nein erwartet).

Team: tester (alle Seiten), redakteur (Patchnotes vollständig, Datum, Release-Notizen), speicher-waechter (Format 19, alle Fixtures),
code-pruefer (publish.ps1-Aufrufe vor dem Ausführen gegenlesen). Kein Agent ruft publish.ps1 auf – nur die Hauptsitzung nach meinem „Ja“.

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
```

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller,
Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.

---

## ✔ Veröffentlicht 09.12.2026
- **Desktop:** GitHub Release `v0.5.1` für alle freigegeben (`MIMO-windows.zip`, 137,2 MB). Download-Test des Nutzers mit Smart App Control:
  funktioniert, keine Windows-Warnung.
- **Browser:** mimofantasy.de auf 0.5.1 (Tag `web-v0.5.1`, `main` = `1a6318f`).
- Danach Arbeitsbranch `patch/0.6`, `## 0.6 (in Arbeit) – Turm` angelegt.
- **Für 0.6 notiert:**
  - `npm audit` (12 Warnungen in den Build-Werkzeugen von `desktop/`, nicht im ZIP) und nicht freigegebene Installationsskripte unter npm 11 ansehen.
  - Auto-Update der Spieldateien (Fahrplan).
