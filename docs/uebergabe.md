# Übergabe – Stand 02.12.2026

Zu Beginn jeder Sitzung nur diese Datei lesen. Ausführliches: `docs/technik.md` (technische Konventionen je System),
`docs/roadmap.md` (Fahrplan), `docs/patch-0.3-plan.md` (zuletzt umgesetzter Plan), `docs/klassen/` (Entwürfe 6–8),
`docs/art-direction.md`.

## Stand
- Live: **0.3.3 „MIMO“** unter **https://mimofantasy.de/** (Repository `maltebudach99-prog/mimo`, Tag `v0.3.3`,
  Commit 6a39385, veröffentlicht 02.12.2026). HTTPS erzwungen, `www` leitet um.
- Alte Adresse https://maltebudach99-prog.github.io/magierballerung/ = Umzugsseite (Commit 37c5dd3 im alten Repo,
  keine Custom Domain!). Einige Monate behalten, danach nur mit Zustimmung archivieren.
- `publish.ps1` zeigt auf `mimo`. Arbeitsbranch: `patch/0.4` (0.4 noch nicht begonnen; Prompts in
  `Ausgaben/prompts-0.4.md`)
- Speicherformat `CURRENT_VERSION` 13; Fixtures `tests/fixtures/save-v0.0.js`, `-v0.1.js`, `-v0.2.js` (nie ändern)
- Tests: 21 Seiten (neu `umzug`), 430/430 grün (02.12.2026)
- `Ausgaben/` = lokale Arbeitsnotizen des Nutzers: nie hochladen (in `publish.ps1` ausgeschlossen), nie löschen

## Release 0.3.3 „MIMO“ – veröffentlicht 02.12.2026
- Geprüft nach dem Release: neue Seite (Spiel startet, 5 Klassenkarten, keine fehlenden Texte, Impressum/Datenschutz/
  Kontakt/ALTCHA/Vorschaubild erreichbar), Umzugsseite (Titel, `umzug.js`, ohne Spielstand Link). **Offen:** echter
  Umzug mit dem eigenen Spielstand des Nutzers (alte Adresse → „Spielstand mitnehmen“)
- `-MovePage`-Prüfung verschärft (Groß-/Kleinschreibung, Spielskripte müssen erreichbar sein) – eine README mit
  „mimo“ im Titel hatte die alte Prüfung getäuscht
Plan freigegeben (Entscheidungen 1–8 wie empfohlen). Umgesetzt (keine Spieländerungen):
- Name „MIMO“: `<title>`, Meta/Linkvorschau (og/twitter mit https://mimofantasy.de/, canonical), Manifest, neues
  `assets/preview.jpg`/`.png` (Nutzer prüft es noch), `gameTitle`, Export-Datei `mimo-spielstand_….mbsave`.
  Unverändert: `gameId`, Speicherschlüssel, altes Export-Präfix, Dateinamen, Fixture-Kommentar
- `CNAME` (mimofantasy.de) im Projekt; `publish.ps1`: `$repo` = mimo, `-MovePage` (lädt `umzug/index.html` als
  `index.html` + `umzug/umzug.js` ins alte Repo; bricht ab, wenn https://mimofantasy.de/ nicht „MIMO“ liefert oder
  das alte Repo eine CNAME-Datei hat)
- Umzug: `umzug/` (eigenständige Umzugsseite: „Spielstand mitnehmen“ → `#umzug=z.`/`p.` + Datei-Download),
  `js/save/transfer.js` (Fragment sofort entfernen, entpacken) + `receiveTransfer` in `main.js` (inspectImport,
  Rückfrage nur bei vorhandenem Stand, Sicherung); Test `tests/umzug.test.html` (0.0/0.1/0.2/0.3, kaputt/manipuliert,
  Rückfrage, Fragment entfernt, Umzugsseite)
- Impressum: `impressum.html` (Text des Nutzers wortgleich, keine externen Ressourcen), `G.legal.imprint` =
  'impressum.html'; Links (`[data-legal]`) im Pausenmenü und auf der Klassenauswahl, Umzugsseite mit voller Adresse.
  Datenschutz: `G.legal.privacy` bleibt null (kein Link, keine Platzhalter), bis der Nutzer die Erklärung liefert
- **Datenschutzerklärung** `datenschutz.html` (Text des Nutzers wortgleich), `G.legal.privacy` = 'datenschutz.html';
  Links „Impressum“/„Datenschutz“ im Pausenmenü, auf der Klassenauswahl, Umzugsseite (volle Adressen), Impressum-,
  Datenschutz- und Kontaktseite. Abweichungen Text ↔ Umsetzung dem Nutzer gemeldet (nicht selbst umformuliert)
- **Kontaktformular** `kontakt.html` (Formdall, „nicht speichern – nur weiterleiten“, Senden per `fetch`), ALTCHA-
  Widget selbst ausgeliefert: `vendor/altcha/widget.js` (Version 3.2.1, geprüft, siehe `vendor/altcha/LIESMICH.md`);
  nur die Rechenaufgabe kommt von api.formdall.de. Impressum verlinkt wieder `kontakt.html`.
  **Offen (Release-Sperre):** verstecktes Honeypot-Feld aus dem Formdall-Dashboard an der markierten Stelle einfügen –
  `tests/umzug.test.html` schlägt bis dahin absichtlich fehl. Ordner `entwurf/` bleibt in `publish.ps1` ausgeschlossen
- CLAUDE.md (neue Adresse, Ausnahme Umzug, altes Repo nie Custom Domain, später archivieren), Patchnotes 0.3.3
  (Datum 02.12.2026, beim Release anpassen), Roadmap-Eintrag 0.3.3
- **Schritte des Nutzers:** Domain im GitHub-Profil verifizieren (TXT `_github-pages-challenge-maltebudach99-prog`),
  Pages für `mimo` aktivieren (main, /root), Custom Domain eintragen, DNS bei IONOS (A/AAAA `@` → 185.199.108–111.153
  bzw. 2606:50c0:8000–8003::153, CNAME `www` → `maltebudach99-prog.github.io`; „Default Site“-A/AAAA, alte www-
  und `*`-Einträge löschen, MX/SPF/DKIM bleiben), „Enforce HTTPS“
- **Veröffentlichen:** 1. alle Tests; 2. Release in `mimo` (`publish.ps1 -Message …`, `-Release -Tag v0.3.3`);
  3. https://mimofantasy.de/ prüfen (HTTPS, Spiel lädt); 4. erst dann `publish.ps1 -MovePage`; 5. Umzug echt testen;
  6. Roadmap/Übergabe auf „veröffentlicht“
- Danach: Patch 0.4 planen (Abschnitt unten); offene Punkte aus Spieltests in `docs/feedback-0.4.md`

## Hotfix 0.3.2 „Mehr Druck“ (veröffentlicht 01.12.2026)
- Spieltest nach 0.3.1: Standardgegner keine Bedrohung (zu langsam, zu wenige, zu viel Heilung)
- `js/data/enemies.js`: Standardgegner (normal/strong/ranged/magic + Elite) Tempo +35 %, höchstens 171; Nahkampf-
  Reichweite +50 % (Ausholzeiten gleich); schnelle Typen und Bosse unverändert
- `js/data/waves.js`: `speedPerWave` 0,005 (mit Welten-Versatz) und `speedCapFactor` 0,9 × langsamste Klasse
  (eingerechnet in `waves.scalingFor` → `Enemy.spawn`; Bosse bekommen kein Tempo pro Welle), maxAlive 28 + 1,5/Welle
  (max. 80), Spawn 0,8 s / min. 0,25 s, `waveClearHeal` 0,1, `encircle` (Ring ab Welle 4, 35 %, 8–12 Gegner, Abstand
  420, Warnung 1,2 s vorher, nie in Bosswellen/zweimal hintereinander) – Logik in `waves._planEncircle/encircle`
- Leistung: 80 Gegner ≈ 0,02 ms Logik, 1–3 ms Zeichnen pro Bild (Desktop) → **offen: auf dem Handy prüfen**, notfalls
  `maxAliveCap` für schmale Bildschirme senken; nach dem nächsten Spieltest Druck/Balance über die Daten nachjustieren
- Tests: `enemies.test` (Tempo/Deckel, Standard < langsamste Klasse, Ausholen ≥ 0,2 s, Umzingelung)

## Hotfix 0.3.1 (veröffentlicht 01.12.2026)
- Grundlage `docs/feedback-0.4.md` Abschnitt 1c; Release von `patch/0.4` (damals ohne 0.4-Spielcode)
- Nur Daten: Legendär-Gewichte ca. ×0,35 (`js/data/items.js`, Rest an Episch), Welt-Bonus-Faktoren als Daten
  `drops.rarityBoost` (Legendär 1,5 → 1), `balance.js` enemyHp 1,2 / enemyDamage 1,15, Heilkugel 15 %
  (`progression.js`), Holztruhe 140 / Legendäre Truhe 2.500 Glüglü (Chancen unverändert)
- Messung: Legendäre pro 10 Wellen vorher 2,2–2,8, nachher 0,8–0,9 (Wellen 11–20: 1,0–1,2); Kisten liefern auch
  in der MIMO-Welt höchstens ca. 1 pro 10 Wellen. Nach dem nächsten Spieltest über `balance.js` nachjustieren
- **Für künftige Hotfixes:** Liegt schon 0.4-Spielcode auf `patch/0.4`, eigenen Hotfix-Branch von `main` nehmen –
  dafür `publish.ps1` erweitern (Branch-Muster `patch/X.Y.Z`, Release von wählbarem Branch)

## Danach: Patch 0.4 planen (Controller & neue Welt, keine neue Klasse)
Wie bei 0.3: erst Analyse und Plan als `docs/patch-0.4-plan.md` (Etappen, je Ziel/Dateien/Speicher ja-nein/Tests/
Aufwand/Risiken, offene Entscheidungen mit Empfehlung), kein Spielcode, auf Freigabe warten. Grundlagen dafür:
- `docs/roadmap.md` Abschnitt 0.4 – Controller-Steuerung (Xbox/PlayStation/Steam Deck, Menüs komplett per Controller)
- `docs/welten/sturmgipfel.md` – Entwurf der neuen Welt „Sturmgipfel“
- `docs/feedback-0.4.md` – Spieltest-Feedback für 0.4 (u. a. Abschnitt 1: Ultimative Fähigkeiten als letzte
  Talentwahl, 1b: Reihenfolge der Welten, 2: Seelenklinge zu stark; 1c ist mit 0.3.1 erledigt)
- `docs/beschluss-turm-dungeons.md` – Turm (0.5), Dungeon-System + erster Dungeon (0.7), zweiter Dungeon (0.8),
  weitere als 1.x-Updates; schon in der Roadmap verwiesen. Für 0.4 nur so bauen, dass Turm/Dungeons später die
  vorhandenen Systeme (Kampf, Gegner, Wellen, Bosse, Rangliste) nutzen können
- **Festgelegt:** Der Sturmgipfel kommt VOR die MIMO-Dimension. Er bekommt den heutigen MIMO-Versatz
  (`waveOffset` 60), MIMO rückt eine Stufe weiter (+12 → 72). `difficulty.hp` (+6 % je Welt) und `scoreFactor`
  passend einordnen; Freischaltung (`unlock`), `tierOffset` und Belohnungen der MIMO-Dimension mit verschieben.
  Spielstände, die schon in der MIMO-Dimension sind, beim Planen bedenken (Freischaltung bleibt erhalten?).
- Ebenfalls einplanen: nach dem Spieltest von 0.3 Balance über `js/data/balance.js` nachjustieren (Spielermodell
  rechnete ohne Talente/Crafting/Begleiter); Nekromant/Bestienzähmer prüfen (Verbündete fallen seit 0.3);
  Noten der Meisterschaft (`js/data/mastery.js`) prüfen
- Neue Texte nur über `G.t()`; Controller so bauen, dass er später auch in der Desktop-Version (0.5) passt

## In 0.3 fertig (Kurzfassung)
- **Mehrsprachigkeit:** `G.t()`/`G.i18n.apply()` (`js/core/i18n.js`), Texte in `js/data/lang/de.js`; Anzeige, Menüs,
  `index.html` (`data-i18n`) und Meldungen umgestellt. Offen: Datendateien (talents, abilities, items, quests,
  enemies, worlds, companions, summons, classes, upgrades, prestige, crafting, chests) je eigene kurze Sitzung,
  `<title>/<meta>`, `questText`
- **Verbündete mit Leben:** Zielwahl `enemySystem.targetFor()`, Treffer über `damageTarget`/`hitArea`/`touching`,
  Leben/Tod/Rückkehr in `summons.js` (`damageAlly`, `absorbForPlayer`), 9 Original-Talente (IDs gleich)
- **Klassen-Meisterschaft:** `js/data/mastery.js` + `js/systems/mastery.js` (nur EventBus, Slice `mastery`),
  Reiter in Menü K, „Lauf beenden“, Häkchen „Auch Meisterschaft löschen“, 3. Talentseite (`talents.pageLock`)
- **Export/Import:** `.mbsave` (`MBSAVE2:` + Prüfsumme), `inspectImport()`/`importInspected()`, Vorschau
- **Balance:** `waveOffset` je Welt in `worlds.js` (0/12/24/36/48/60), `normalDamageFactor` 1,25,
  `damagePerWave` 0,075, `scoreFactor` für die Meisterschaft
- Bugs: gezähmte Gegner eigene Optik; Krieger-Talente „Klingenwirbel“/„Schildschlag“ (Namen frei für Klassen 7/8)

## Bekannte Baustellen
- Zustände (Gift/Verlangsamung) wirken nicht auf Verbündete (bewusst einfach gehalten)
- Feuer-Talente/Feuerball in Orange – laut Art-Direction für Gegner reserviert → beim Visual-Overhaul (0.6)
- `publish.ps1` löscht online nichts; Löschen per gh-API-Commit (zuletzt 6113db2, ab2887e auf `patch/0.3`)
- Kleinigkeit: `js/systems/talentEffects.js` `_statusArea` legt pro Aufruf ein Optionsobjekt an
- Online noch vorhanden, unbenutzt: Branches `dev`, `patch/0.1`, `patch/0.2`, `patch/0.3`

## Entscheidungen (mit Grund)
- 8 statt 10 Klassen bis 1.0 – lieber jede Klasse vollständig und hochwertig
- Ränge alle 7 Stufen – mit 6 war der Magier auf Stufe 30 doppelt so schnell wie in 0.1
- Talentpunkte aus Endbossen und die Meisterschaft überstehen Prestige – Prestige soll nicht alles wegnehmen
- Lebensraub nur bei eigenen Treffern; Talent-Folgeschaden ist `noProc` (keine Endlosketten)
- Verbündete mit Leben: Bosse zielen immer auf den Spieler, Begleiter unangreifbar, Leben als Anteil am Spielerleben
- Meisterschaft: Marken je Klasse, beim Stufenaufstieg nur Voraussetzung (nicht verbraucht); Meilenstein
  „1× B + 4 Läufe“ = 4 gewertete Läufe, davon ≥ 1× B; Klassentitel mit beiden Formen „m / f“
- Weltwechsel: Welle 1 einer neuen Welt ≈ Welle 13 der vorherigen (Variante B: Leben +6 % je Welt, Schaden 1)
- Release nur auf „Patch hochladen“ + „Ja“; `publish.ps1` lädt nur auf `patch/X.Y`

## Wo liegt was
- `js/main.js` – verbindet alle Systeme, Speicher-Slices, EventBus-Anbindungen, Prestige-Ablauf, Menüs
- `js/core/i18n.js` + `js/data/lang/de.js` – Texte; `js/core/events.js` – Ereignis-Bus (Liste der Ereignisse)
- `js/data/talents.js` / `js/systems/talents.js` / `js/systems/talentEffects.js` – Talente (Daten / Punkte / Kampf)
- `js/systems/skillTree.js`, `js/data/abilities.js`, `js/systems/abilities.js` – Fähigkeiten
- `js/systems/combat.js`, `js/entities/player.js` – Treffer, Zustände / Spielerwerte (Getter)
- `js/entities/enemy.js`, `js/systems/enemyAI.js`, `js/systems/enemySystem.js` – Gegner, Zielwahl, Treffer
- `js/systems/summons.js` / `js/systems/allyAI.js` / `js/data/summons.js` – Verbündete
- `js/data/mastery.js` / `js/systems/mastery.js` – Klassen-Meisterschaft
- `js/data/worlds.js`, `js/data/waves.js`, `js/systems/waves.js`, `js/data/balance.js` – Welten, Wellen, Balance
- `js/save/saveManager.js` / `js/save/migrations.js` – Speichern, Export/Import, Migrationen (alte nie ändern)
- `js/ui/skillTreeMenu.js` (Menü K inkl. Meisterschaft), `js/ui/saveMenu.js` (Pausenmenü), `js/ui/confirmDialog.js`
- `js/data/patchnotes.js` + `CHANGELOG.md` – Patchnotes (wortgleich)
- `publish.ps1` – Hochladen auf den Patch-Branch, Release, Tags (gh CLI)

## Tests
- Immer über `tests/run-tests.ps1` – gibt nur „name: x/y bestanden“ bzw. die fehlgeschlagenen Prüfungen aus
- Während der Arbeit nur betroffene Seiten: `powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1 -Only talents,abilities`
- Alle Seiten nur vor „Patch hochladen“ (einige Minuten); Seiten mit Spiel-iframe laufen in Echtzeit
- Seiten: abilities, allies, balance, classes, crafting, enemies, game, i18n, items, mastery, patchnotes, polish,
  quests, release, save, shop, talentblocks, talents, talenttrees, worlds
