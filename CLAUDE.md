# Projektregeln – MIMO, Fantasy Survival RPG (Browsergame, früher „Magierballerung“)

- Bestehenden Code erweitern, NIE komplett ersetzen. Funktionierende Systeme nicht entfernen oder unnötig ändern.
- Keine doppelten Systeme, keine Platzhalter: Was eingebaut wird, muss wirklich funktionieren.
- Saubere Struktur: Spieldaten (Klassen, Monster, Items, Kisten, Quests) in eigenen Datenobjekten/Dateien, Logik getrennt davon.
- Alle Texte im Spiel in korrektem Deutsch mit ä, ö, ü, ß.
- Währung heißt "Glüglü". Seltenheiten: Normal, Episch, Legendär, MIMO (MIMO ist die stärkste Stufe).
- Legendäre und MIMO-Items dürfen nie automatisch verkauft oder gelöscht werden.
- Jedes neue System an das Speichersystem anbinden (mit Versionsnummer und Migration).
- Auf Performance achten (Object Pooling, keine unnötigen DOM-Updates im Game Loop).
- Nach jeder Änderung: kurz auflisten, was geändert wurde und wie man es testen kann.
- Antworten an den Nutzer auf Deutsch.
- Fahrplan: docs/roadmap.md beachten. Neue Systeme so bauen, dass sie zu späteren Patches passen (Mehrsprachigkeit, Controller, Desktop-Version). Nach jedem veröffentlichten Patch den Status in der Roadmap aktualisieren.

## Release-Regeln (verbindlich)
- **Zwei Linien ab 0.5.1** (Beschluss 08.12.2026):
  - **Browser** = Branch `main` im Repository `maltebudach99-prog/mimo` → GitHub Pages mit Custom Domain **https://mimofantasy.de/** (Datei `CNAME` im Projekt). Eingefroren auf 0.5.x: nur Hinweis, Download-Seite und Fehlerbehebungen, ausschließlich über Hotfix-Branches `patch/0.5.Z`. Tags `web-v0.5.Z` (nur Tag auf `main`, kein GitHub Release).
  - **Desktop** = Arbeitsbranch (`patch/0.5.1`, `patch/0.6`, seit 23.12.2026 `patch/0.7`, seit 26.12.2026 `patch/0.7.1`, dann `patch/0.8`, seit 28.12.2026 `patch/0.9`, seit 01.01.2027 `patch/0.10` …) plus Desktop-Hotfixes der veröffentlichten Linie (seit 01.01.2027: `patch/0.9.Z` ab 0.9.1, eigener Hotfix-Ordner, Ablauf unten; 0.8.Z gibt es nicht mehr). **Ausnahme 0.7.1** (Beschluss 26.12.2026, erledigt – veröffentlicht 26.12.2026): trotz dreistelliger Nummer Arbeitsbranch im Projektordner (Turm-Paket, normale Uploads), aber **ohne Formatänderung**. Geht **nie** nach `main`. Veröffentlicht wird nur als GitHub Release in `mimo` (Anhang immer `MIMO-windows.zip` + `.sha256.txt` – fester Name für den Direkt-Download auf `download.html`, nie ändern; lokal gebaut als `MIMO-<SemVer>-windows.zip`; die Desktop-Version zeigt einen Hinweis, sobald dort ein neueres freigegebenes Release liegt). Kein Installer, keine Code-Signatur: `MIMO.exe` muss die unveränderte `electron.exe` bleiben (Smart App Control, `docs/technik.md` Abschnitt 10). Tags `vX.Y` bzw. `vX.Y.Z`.
- Stand: Desktop 0.9 „Paladin“ ist veröffentlicht (01.01.2027, GitHub Release `v0.9`, Commit ff18efc auf `patch/0.9`, Speicherformat 24 mit Migration 23 → 24 und Sicherung vor 0.9; `G.MIN_DESKTOP` bleibt 0.6.1; 0.10 Dungeon in Arbeit seit 01.01.2027 auf `patch/0.10`). Davor 0.8 „Waffen-Update“ (28.12.2026, GitHub Release `v0.8`, Commit 5497504 auf `patch/0.8`, Speicherformat 23 mit Migration 22 → 23 und Sicherung vor 0.8). Davor 0.7.1 „Turm-Feinschliff“ (26.12.2026, GitHub Release `v0.7.1`, Commit eb0f999 auf `patch/0.7.1`, ohne Formatänderung). Davor 0.7 „Neuer Look“ (26.12.2026, GitHub Release `v0.7`, Commit 6774608 auf `patch/0.7`; wer 0.6 hat, lädt 0.7 einmal von der Download-Seite). Davor Desktop-Hotfix 0.6.1 (24.12.2026, GitHub Release `v0.6.1`, Commit 23eeae6 auf `patch/0.6.1`: Turm-Bosse mit Todesangriff, Fußvolk, Updater-Fix, `G.MIN_DESKTOP` 0.6.1 – wer 0.6 hat, lädt 0.6.1 einmal von der Download-Seite). Davor 0.6 „Der Turm der 100 Prüfungen“ (23.12.2026, nur Desktop, GitHub Release `v0.6`, Commit 0412d93). 0.5.1 „Desktop-Version“ (09.12.2026): Desktop als GitHub Release `v0.5.1` (erstes Desktop-Release, `MIMO-windows.zip`), Browser auf mimofantasy.de als `web-v0.5.1`. Davor `v0.5` „Mondschweif“ (09.12.2026), `v0.4` (04.12.2026), `v0.3.3`. Die alten Tags `v0.0` … `v0.5` sind Browser-Geschichte und bleiben unverändert. Rollback-Ziel Browser: der neueste `web-v0.5.Z` (zurzeit `web-v0.5.1`, davor `v0.5`). Bis 0.3.2 lief das Spiel im Repository `maltebudach99-prog/magierballerung` (Tags `v0.0` … `v0.3.2` liegen dort).
- Altes Repository `magierballerung`: bekommt NIE eine Custom Domain (sonst leitet GitHub um und die Umzugsseite kann die Spielstände nicht mehr lesen). Ab 0.3.3 ist es nur noch die Umzugsseite (`umzug/` → `publish.ps1 -MovePage`). Es bleibt einige Monate online und wird danach nur mit Zustimmung des Nutzers **archiviert** (nicht gelöscht).
- Live (Browser **und** Desktop-Releases) bleibt unverändert, bis der Nutzer ausdrücklich „Patch hochladen“ sagt und die Zusammenfassung mit „Ja“ bestätigt. NIE selbstständig auf `main` pushen, mergen oder taggen und nie selbstständig ein GitHub Release anlegen oder ändern – auch nicht kurz oder zum Testen.
- Gearbeitet wird auf dem Arbeitsbranch (eingestellt als `$devBranch` in `publish.ps1`, seit 01.01.2027 **`patch/0.10`** (Dungeon „Versunkene Sonnenzitadelle“), abgezweigt von `$devBase` = `patch/0.9`, nie von `main`; 0.6, 0.7, 0.7.1, 0.8 und 0.9 (01.01.2027, `v0.9`) sind veröffentlicht; 0.10 ist die erste zweistellige Nebennummer (publish.ps1, Versionsanzeige und Update-Vergleich geprüft: `Ausgaben/0.10-dungeon/nummer-0.10.md`; echter Update-Weg 0.9 → 0.10 erst beim Vorabtest), danach 0.11 Klingentänzerin + Demo). Es gibt nur einen Arbeitsordner (der Projektordner); ein Desktop-Hotfix lebt in einem eigenen Ordner außerhalb des Projekts. Erster Schritt jeder neuen Version ist die Überschrift `## X.Y (in Arbeit)` in `CHANGELOG.md` und `patchnotes.js` (vor jedem Code), dann `$devBranch` anpassen. Die Ordner `Ausgaben/` (lokale Arbeitsnotizen) und `entwurf/` werden nie hochgeladen. Lokal ist kein Git installiert: Repository-Aktionen laufen über `publish.ps1` (gh CLI). Ohne Schalter lädt es nur auf einen Patch-Branch; direkte Uploads auf `main` lehnt es ab. Zu Beginn den Stand prüfen: `publish.ps1 -DryRun` (gegen den Arbeitsbranch) bzw. `-DryRun -Branch main` (gegen Live).
- Schutz in `publish.ps1`: Ein Upload des ganzen Ordners verlangt, dass die oberste Überschrift in `CHANGELOG.md` zur Branch-Version passt (`## 0.5.1 …` ↔ `patch/0.5.1`). Jeder Upload auf `patch/0.5.*` (auch mit `-Files`) verlangt eine 0.5.x-Quelle (CHANGELOG **und** `desktop/package.json`). `-Release` geht nur mit `-Branch patch/0.5.Z` und Tag `web-v0.5.Z`; von `patch/0.6` und später lehnt das Skript ab. `-DesktopRelease` fasst `main` nie an.
- Tags und GitHub Releases nur über `publish.ps1` und nur nach Rückfrage setzen; nie ohne Zustimmung löschen.
- Versionsnummer zentral in `G.VERSION` (`js/data/config.js`), angezeigt im Pausenmenü; die Desktop-Version zusätzlich in `desktop/package.json` (`version` als SemVer: `0.6` → `0.6.0`). Schema: Fehlerbehebungen 0.5 → 0.5.1, neue Inhalte → 0.6, große Updates → 1.0. Änderungen unter „## X.Y (in Arbeit)“ in `CHANGELOG.md` sammeln (Deutsch, spielerfreundlich – das sind die Patchnotes und zugleich die Notizen des GitHub Release). Nach jeder Aufgabe ein Commit auf den Arbeitsbranch (`publish.ps1 -Message "..."`, klare deutsche Nachricht). Ideen/gefundene Bugs vorschlagen, nicht ungefragt umsetzen.
- Patchnotes: Jede Änderung gleichzeitig in `js/data/patchnotes.js` (Anzeige im Spiel, Menü 📰/N) und `CHANGELOG.md` eintragen – wortgleich, gleiche Kategorien (Neu, Balance, Verbesserungen, Fehlerbehebungen); `tests/patchnotes.test.html` prüft das. Beim Release: `date` setzen und `G.VERSION` erhöhen (beides zusammen). Die zuletzt gesehene Version speichert der Slice `patchnotes` (übersteht „Zurücksetzen“).
- Spielstände der Spieler schützen: Formatänderung nur mit Migration (`CURRENT_VERSION` erhöhen, alte Schritte nie ändern). `tests/release.test.html` lädt echte Spielstände aus 0.0, 0.1 und 0.2 (`tests/fixtures/save-v0.0.js`, `save-v0.1.js`, `save-v0.2.js`, nie ändern) – muss vor jedem Patch grün sein. Werte darin nur als Mindestwerte prüfen (beim Laden werden erreichte Herausforderungen gutgeschrieben). Speicherschlüssel (`magierballerung.save`, `.backup`) und `gameId` nie ändern.
- Adresse https://mimofantasy.de/ und relative Pfade nie ändern. Einmalige, dokumentierte Ausnahme: Umzug 0.3.3 von https://maltebudach99-prog.github.io/magierballerung/ nach mimofantasy.de mit Umzugsseite (Spielstand-Übergabe per Adress-Fragment, `umzug/`, `js/save/transfer.js`). Reihenfolge beim Umzug: erst neue Seite online und geprüft (HTTPS), dann alte Seite zur Umzugsseite.
- Ablauf bei „Patch hochladen“ – **Desktop-Release** (0.6, 0.7 …):
  1. Alle Tests in `tests/` laufen lassen und das Ergebnis zeigen (bei Fehlern abbrechen und melden).
  2. `G.VERSION`, `desktop/package.json` und `CHANGELOG.md`/`patchnotes.js` aktualisieren („in Arbeit“ → Version mit Datum).
  3. Änderungen gegenüber der letzten Desktop-Version zusammenfassen und auf „Ja“ warten.
  4. Erst dann: `publish.ps1 -Message "..."` (Arbeitsbranch), `publish.ps1 -DesktopRelease -Tag vX.Y -DryRun` und den Probebau `-DryRun -LocalBuild` (baut alles lokal mit allen Prüfungen, lädt nichts hoch) zeigen, dann `publish.ps1 -DesktopRelease -Tag vX.Y` (baut das ZIP, prüft `MIMO.exe` gegen `electron.exe`, baut und signiert das Spieldaten-Paket mit dem privaten Schlüssel `%USERPROFILE%\MIMO-Schluessel\mimo-update-privat.pem` und legt eine **Vorabversion** mit vier Anhängen an; Versionshinweis und Download-Seite sehen sie noch nicht).
  5. Der Nutzer lädt das ZIP von der Release-Seite, entpackt es wie ein Spieler (Smart App Control an), startet `MIMO.exe` und spielt kurz.
     Ab 0.6.1 zusätzlich das Update aus der Vorversion prüfen (Vorversion mindestens 0.6.1 – der Updater von 0.6 findet Updates meist nicht,
     Befund 24.12.2026; mit 0.6 nur den Umstieg testen: 0.6 und danach das neue ZIP mit demselben Testprofil starten, Spielstand muss bleiben):
     vorige Desktop-Version mit eigenem Profil starten (`MIMO.exe --user-data-dir=<Testordner>`,
     nie `%APPDATA%\MIMO`), dort `vorabtest.json` `{ "tag": "vX.Y" }` anlegen, Einstellung „Updates laden“ → Update wird geladen (Fenstertitel
     „MIMO – Vorabtest vX.Y“), Neustart, kurz spielen (`docs/technik.md` Abschnitt 10 „Vorab-Testweg“).
  6. Erst auf sein OK: `publish.ps1 -DesktopRelease -Tag vX.Y -Promote` (ab jetzt bekommen alle das Update).
- Ablauf bei „Patch hochladen“ – **Browser-Hotfix** (`patch/0.5.Z`, ab 0.5.2):
  1. Alle Tests wie oben.
  2. Main-Fassung holen: `publish.ps1 -FetchMain <Ordner außerhalb des Projekts>`; dort Fix, `G.VERSION` 0.5.Z und CHANGELOG/patchnotes (mit Datum) einbauen.
  3. Änderungen zusammenfassen und auf „Ja“ warten.
  4. `publish.ps1 -Branch patch/0.5.Z -Files "…" -Source <Ordner> -Message "..."`, dann `publish.ps1 -Release -Branch patch/0.5.Z -Tag web-v0.5.Z -DryRun` zeigen, dann dasselbe ohne `-DryRun`.
  5. Den Fix auch in den Arbeitsbranch übernehmen (normaler Upload).
- Ablauf **Desktop-Hotfix** (seit 0.9: `patch/0.9.Z` ab 0.9.1 neben 0.10; Einzelheiten `docs/technik.md` Abschnitt 10 „Desktop-Hotfix“). Arbeiten nur auf Anweisung, veröffentlichen nur auf „Patch hochladen“ + „Ja“:
  1. `publish.ps1 -FetchMain <leerer Ordner außerhalb des Projekts> -Tag v0.9` (neuestes freigegebenes 0.9.x, seit 01.01.2027 `v0.9`; Weiterarbeit: `-Branch patch/0.9.Z`).
     Dort zuerst `## 0.9.Z (in Arbeit)` in CHANGELOG.md und patchnotes.js, dann der Fix. Hotfixes **ohne Formatänderung** (Formatregel R1; das Skript prüft es).
  2. Tests im Hotfix-Ordner: `<Ordner>\tests\run-tests.ps1` (betroffene Seiten, vor dem Release alle) – Ergebnis zeigen.
  3. Upload: `publish.ps1 -Branch patch/0.9.Z -Files "…" -Source <Ordner> -Message "..."` (Branch entsteht vom Basis-Tag, nie von main oder 0.10).
  4. Bei „Patch hochladen“: `G.VERSION` 0.9.Z, `desktop/package.json` 0.9.Z, CHANGELOG/patchnotes mit Datum (im Hotfix-Ordner), hochladen, Zusammenfassung, „Ja“ abwarten.
  5. Dann wie beim Desktop-Release, jeweils mit `-Source <Ordner>`: `-DesktopRelease -Tag v0.9.Z -Source <Ordner> -DryRun`, `… -DryRun -LocalBuild`,
     ohne `-DryRun` (Vorabversion), Test durch den Nutzer, auf sein OK `-Promote -Source <Ordner>`.
  6. Den Fix samt Patchnotes in den Arbeitsbranch übernehmen (Projektordner, Eintrag unter `## 0.10 (in Arbeit)` → Fehlerbehebungen; ist 0.10 noch nicht begonnen, zuerst diese Überschrift anlegen).
  Nach der Freigabe von 0.10 gibt es keine 0.9.Z mehr (seit 0.9 keine 0.8.Z, seit 0.8 keine 0.7.Z, seit 0.7 keine 0.6.Z) (das Skript lehnt Releases unter einem höheren freigegebenen Release ab).
- **Ausnahme 0.5.1** (erledigt 09.12.2026, nur zur Nachvollziehbarkeit; erschien in beiden Linien): Tests, Version 0.5.1 überall, Zusammenfassung, „Ja“ → erst Desktop (`-DesktopRelease -Tag v0.5.1` als Vorabversion → Nutzer installiert → `-Promote`), dann Browser `publish.ps1 -Release -Branch patch/0.5.1 -Tag web-v0.5.1` (vorher mit `-DryRun`). Danach `## 0.6 (in Arbeit)` anlegen, `$devBranch = 'patch/0.6'` und weiter wie oben.
- Rollback nur auf Anweisung „zurückrollen“:
  - **Browser:** `main` per Revert-Commit auf den letzten guten Tag (neuester `web-v0.5.Z`, sonst `v0.5`) zurücksetzen, kein Force-Push ohne Zustimmung.
  - **Desktop:** Ein installiertes Update lässt sich nicht zurückziehen. Das fehlerhafte Release sofort wieder auf Vorabversion stellen (`gh release edit vX.Y --prerelease`, nach Rückfrage; neue Installationen bekommen dann das vorige Release), dann eine Version mit **höherer** Nummer nachschieben. Nie eine ältere Nummer neu veröffentlichen (das Speicherformat könnte neuer sein). Tags und Releases nie ohne Zustimmung löschen.

## Spar-Regeln (Usage sparen)
- Zu Beginn einer Sitzung nur `docs/uebergabe.md` lesen, sonst nichts auf Vorrat.
- Dateien gezielt lesen: erst suchen (Grep), dann nur die betroffenen Zeilen lesen – große Dateien nie komplett.
- `docs/roadmap.md`, `docs/talentkatalog-0.2.md`, `docs/klassen/` und `docs/technik.md` nur lesen, wenn die Aufgabe sie braucht (in technik.md nur den passenden Abschnitt).
- Tests nur über `tests/run-tests.ps1` (gibt nur eine Zusammenfassung aus): während der Arbeit nur die betroffenen Seiten (`-Only name1,name2`), alle Seiten nur vor „Patch hochladen“.
- Am Ende jeder Etappe/Aufgabe `docs/uebergabe.md` kurz aktualisieren (Stand, nächste Schritte) – das ist die Übergabe an die nächste Sitzung.

## Agenten-Team (`.claude/agents/`, nur lokal – `publish.ps1` lädt `.claude` nie hoch)
- Der Hauptagent ist die Projektleitung und verteilt Arbeit an: `tester` (Haiku, Tests), `code-pruefer`, `speicher-waechter`, `balance-analyst`, `redakteur` (Patchnotes/Texte), `art-director` (Look + Branchen-Recherche im Web), `daten-designer` (Datenobjekte), `boss-designer` (seit 17.12.2026: Boss-Steckbriefe –
  Aussehen, Fähigkeiten, Phasen, Raum-Interaktion – mit Ideen-Recherche im Web; nur Vorschläge, ändert nichts). Details: `docs/technik.md` Abschnitt 11.
- Kein Agent darf `publish.ps1` aufrufen; Releases bleiben beim Hauptagenten und nur auf „Patch hochladen“ + „Ja“.

## Technische Kernregeln (gelten für jede Codeänderung)
- Vanilla JS + Canvas, KEINE ES-Module/Build-Tools: Das Spiel muss per Doppelklick auf `index.html` (file://) laufen. Jede Datei ist ein IIFE und hängt sich an den Namespace `window.G`. Neue Dateien in der richtigen Reihenfolge in `index.html` eintragen.
- Speichern: Jedes System mit `saveManager.register(key, { serialize, deserialize, reset })` in `js/main.js` anmelden. Formatänderung → `CURRENT_VERSION` in `js/save/migrations.js` erhöhen + Migrationsschritt ergänzen. Alte Schritte nie ändern.
- Spiel-Logik nur in `update(dt)` (fester Zeitschritt), Zeichnen nur in `render(alpha)`. DOM nur bei Ereignissen ändern.

## Weitere technische Konventionen → `docs/technik.md`
- Abschnitt 1 – Grundlagen & Architektur (Ordner, Pool, Ereignisse)
- Abschnitt 2 – Kampf, Zielen & Spielerwerte (Getter)
- Abschnitt 3 – Gegner, Wellen, Welten & Balance (`balance.js`)
- Abschnitt 4 – Fähigkeiten & Talente (Ränge, Talent-Bausteine)
- Abschnitt 5 – Klassen & Prestige (Checkliste neue Klasse)
- Abschnitt 6 – Verbündete & Begleiter
- Abschnitt 7 – Items, Shop, Crafting, sichtbare Ausrüstung
- Abschnitt 8 – Quests & Rangliste
- Abschnitt 9 – UI, Effekte, Einstellungen, schmale Bildschirme, Touch
- Abschnitt 10 – Veröffentlichen & Hosting (`publish.ps1`)
- Abschnitt 11 – Tests
