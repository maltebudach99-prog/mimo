# Übergabe – Stand 02.12.2026

Zu Beginn jeder Sitzung nur diese Datei lesen. Ausführliches: `docs/technik.md` (technische Konventionen je System),
`docs/roadmap.md` (Fahrplan), `docs/patch-0.3-plan.md` (zuletzt umgesetzter Plan), `docs/klassen/` (Entwürfe 6–8),
`docs/art-direction.md`.

## Stand
- Live: **0.3.3 „MIMO“** unter **https://mimofantasy.de/** (Repository `maltebudach99-prog/mimo`, Tag `v0.3.3`).
  HTTPS erzwungen, `www` leitet um. Impressum, Datenschutzerklärung und Kontaktformular (Formdall) sind live.
- Altes Repository `magierballerung` = Umzugsseite (Spielstand-Übergabe per Adress-Fragment, keine Custom Domain!).
  Bleibt einige Monate, danach **nur mit Zustimmung des Nutzers archivieren** (nicht löschen).
- Arbeitsbranch: **`patch/0.4`** in `mimo` (`publish.ps1` zeigt auf `mimo`)
- Speicherformat `CURRENT_VERSION` 13; Fixtures `tests/fixtures/save-v0.0.js`, `-v0.1.js`, `-v0.2.js` (nie ändern)
- Tests: 21 Seiten, 433/433 grün beim Release 0.3.3
- `Ausgaben/` = lokale Arbeitsnotizen des Nutzers, `entwurf/` = unfertige Seiten: beide nie hochladen (in
  `publish.ps1` ausgeschlossen), `Ausgaben/` nie löschen

## Nächster Schritt: Patch 0.4 starten (Controller & neue Welt, keine neue Klasse)
Prompts in `Ausgaben/prompts-0.4.md`: **Prompt 1 = Plan** (`docs/patch-0.4-plan.md`, wie bei 0.3: Etappen mit
Ziel/Dateien/Speicher/Tests/Aufwand/Risiken, offene Entscheidungen mit Empfehlung, kein Spielcode, auf Freigabe
warten), **Prompt 1b = Titelbildschirm als Etappe 0**. Grundlagen:
- `docs/feedback-0.4.md` – Beschlüsse: Ultimative als 4. Wahl auf Ebene 6 (inkl. Jagdmond/Kriegsbanner),
  Seelenklinge → Seelenraub, Sturmgipfel-Versatz vor MIMO, Balance-Notizen
- `docs/welten/sturmgipfel.md` – neue Welt; kommt VOR die MIMO-Dimension: Sturmgipfel bekommt `waveOffset` 60,
  MIMO rückt auf 72 (`difficulty.hp`, `scoreFactor`, `unlock`, `tierOffset`, Belohnungen mit verschieben;
  Spielstände, die schon in MIMO sind, bedenken)
- `docs/roadmap.md` Abschnitt 0.4 – Controller (Xbox/PlayStation/Steam Deck, Menüs komplett per Controller)
- `docs/beschluss-turm-dungeons.md` – Turm 0.5, Dungeons ab 0.7: Systeme so bauen, dass sie wiederverwendbar sind
- `docs/ideen-0.5.md` – Ideen für 0.5 (Elite-Varianten), nicht in 0.4
- Restliche Texte auf `G.t()`: in kurzen eigenen Sitzungen pro Datei (Datendateien: talents, abilities, items,
  quests, enemies, worlds, companions, summons, classes, upgrades, prestige, crafting, chests) – **nicht in Etappe E**

## Offene Punkte aus 0.3.3
- Echter Umzug mit dem eigenen Spielstand des Nutzers prüfen (alte Adresse → „Spielstand mitnehmen“)
- Testnachricht über https://mimofantasy.de/kontakt.html (Formdall lässt nur die echte Domain zu)
- Handy-Leistung bei bis zu 80 Gegnern prüfen: `js/data/waves.js:42` (`maxAliveCap`), notfalls für schmale
  Bildschirme senken
- Nach dem nächsten Spieltest nachjustieren: `js/data/balance.js:16` (Gegner), Noten der Meisterschaft
  `js/data/mastery.js:23`; Nekromant/Bestienzähmer prüfen (Verbündete fallen seit 0.3)
- ALTCHA-Lizenztext (MIT) für Steam/App mit ausliefern: `vendor/altcha/LIESMICH.md`
- `README.md` liegt nur online in `mimo` (aus dem Anlegen des Repos) – harmlos, bei Gelegenheit löschen
  (`publish.ps1` löscht nichts, siehe unten)

## Bekannte Baustellen
- Zustände (Gift/Verlangsamung) wirken nicht auf Verbündete: `js/systems/summons.js:67` (`damageAlly` ignoriert
  Effekte, bewusst einfach)
- `js/systems/talentEffects.js:807` `_statusArea` legt pro Aufruf ein Optionsobjekt an (Kleinigkeit)
- `publish.ps1:173` löscht online nichts („nur online“) – Löschen per gh-API-Commit (Beispiel 6113db2)
- Nicht über `G.t()`: `<title>`/Meta in `index.html:6` (Linkvorschau), Rechtsseiten `impressum.html`,
  `datenschutz.html`, `kontakt.html` und `umzug/index.html` (bewusst deutsch, bei Englisch 0.9 übersetzen)
- Feuer-Talente/Feuerball in Orange – laut Art-Direction für Gegner reserviert → beim Visual-Overhaul (0.6)
- Altes Repo `magierballerung`: unbenutzte Branches `dev`, `patch/0.1`–`patch/0.4` (verschwinden mit dem Archivieren)
- Künftige Hotfixes, wenn schon 0.4-Spielcode auf `patch/0.4` liegt: eigenen Branch von `main` – dafür `publish.ps1`
  erweitern (Release von wählbarem Branch; Muster `patch/X.Y.Z` ist bereits erlaubt)

## Entscheidungen (mit Grund)
- 8 statt 10 Klassen bis 1.0 – lieber jede Klasse vollständig und hochwertig
- Ränge alle 7 Stufen – mit 6 war der Magier auf Stufe 30 doppelt so schnell wie in 0.1
- Talentpunkte aus Endbossen und die Meisterschaft überstehen Prestige – Prestige soll nicht alles wegnehmen
- Lebensraub nur bei eigenen Treffern; Talent-Folgeschaden ist `noProc` (keine Endlosketten)
- Verbündete mit Leben: Bosse zielen immer auf den Spieler, Begleiter unangreifbar, Leben als Anteil am Spielerleben
- Meisterschaft: Marken je Klasse, beim Stufenaufstieg nur Voraussetzung (nicht verbraucht)
- Weltwechsel: Welle 1 einer neuen Welt ≈ Welle 13 der vorherigen (Leben +6 % je Welt, Schaden 1)
- Umzug 0.3.3: neues Repo mit Custom Domain, altes Repo ohne Domain als Umzugsseite; Speicherschlüssel/`gameId`
  bleiben `magierballerung`
- Release nur auf „Patch hochladen“ + „Ja“; `publish.ps1` lädt nur auf `patch/X.Y`

## Wo liegt was
- `js/main.js` – verbindet alle Systeme, Speicher-Slices, EventBus, Umzug (`receiveTransfer`), Rechts-Links
- `js/core/i18n.js` + `js/data/lang/de.js` – Texte; `js/core/events.js` – Ereignis-Bus
- `js/data/talents.js` / `js/systems/talents.js` / `js/systems/talentEffects.js` – Talente
- `js/systems/skillTree.js`, `js/data/abilities.js`, `js/systems/abilities.js` – Fähigkeiten
- `js/systems/combat.js`, `js/entities/player.js` – Treffer, Zustände / Spielerwerte (Getter)
- `js/entities/enemy.js`, `js/systems/enemyAI.js`, `js/systems/enemySystem.js` – Gegner, Zielwahl, Treffer
- `js/systems/summons.js` / `js/systems/allyAI.js` / `js/data/summons.js` – Verbündete
- `js/data/mastery.js` / `js/systems/mastery.js` – Klassen-Meisterschaft
- `js/data/worlds.js`, `js/data/waves.js`, `js/systems/waves.js`, `js/data/balance.js` – Welten, Wellen, Balance
- `js/save/saveManager.js`, `js/save/migrations.js`, `js/save/transfer.js` – Speichern, Export/Import, Umzug
- `js/data/config.js` – Version, Speicherschlüssel, `G.legal` (Impressum/Datenschutz/Kontakt)
- `umzug/` – Umzugsseite der alten Adresse (`publish.ps1 -MovePage`); `impressum.html`, `datenschutz.html`,
  `kontakt.html`, `vendor/altcha/` – Rechtsseiten und Kontaktformular
- `js/data/patchnotes.js` + `CHANGELOG.md` – Patchnotes (wortgleich)
- `publish.ps1` – Hochladen auf den Patch-Branch, Release, Tags, Umzugsseite (gh CLI)

## Tests
- Immer über `tests/run-tests.ps1` – gibt nur „name: x/y bestanden“ bzw. die fehlgeschlagenen Prüfungen aus
- Während der Arbeit nur betroffene Seiten: `powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1 -Only talents,abilities`
- Alle Seiten nur vor „Patch hochladen“ (einige Minuten); Seiten mit Spiel-iframe laufen in Echtzeit
- Seiten: abilities, allies, balance, classes, crafting, enemies, game, i18n, items, mastery, patchnotes, polish,
  quests, release, save, shop, talentblocks, talents, talenttrees, umzug, worlds
