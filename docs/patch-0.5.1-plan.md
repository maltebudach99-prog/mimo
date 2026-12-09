# Plan Patch 0.5.1 – „Download der Desktop-Version“ (freigegeben 09.12.2026)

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

*Prompts für B–D folgen nach dem Bericht zu Etappe A.*

Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller,
Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.
