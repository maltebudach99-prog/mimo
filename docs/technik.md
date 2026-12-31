# Technische Konventionen – MIMO

Ausführliche Regeln je System (aus CLAUDE.md hierher verschoben, wortgleich). Nur den Abschnitt lesen, den die Aufgabe betrifft.
Die drei Kernregeln (Vanilla JS/IIFE, Speichern, update/render) stehen zusätzlich in CLAUDE.md.

## 1. Grundlagen & Architektur
- Vanilla JS + Canvas, KEINE ES-Module/Build-Tools: Das Spiel muss per Doppelklick auf `index.html` (file://) laufen. Jede Datei ist ein IIFE und hängt sich an den Namespace `window.G`. Neue Dateien in der richtigen Reihenfolge in `index.html` eintragen.
- Spieldaten nach `js/data/`, Logik nach `js/core/`, `js/systems/`, `js/entities/`, `js/world/`, UI nach `js/ui/`.
- Speichern: Jedes System mit `saveManager.register(key, { serialize, deserialize, reset })` in `js/main.js` anmelden. Formatänderung → `CURRENT_VERSION` in `js/save/migrations.js` erhöhen + Migrationsschritt ergänzen. Alte Schritte nie ändern.
- Spiel-Logik nur in `update(dt)` (fester Zeitschritt), Zeichnen nur in `render(alpha)`. DOM nur bei Ereignissen ändern.
- Kurzlebige Objekte (Projektile, Effekte, Schadenszahlen) nur über `G.Pool`.
- Ereignisse: Systeme melden Spielereignisse über `G.EventBus` (in main.js verdrahtet: enemyKilled, waveStarted, waveCompleted, levelUp, chestOpened, itemFound, glueglueGained, abilityUsed, …). Statistik, Quests und Rangliste hören nur zu – neue Zähler/Quests dort anbinden, nicht in die Spiellogik einbauen.

- Spielstand-Plätze (ab 0.4): Schlüssel in `G.config.save` (`slotKeys`, `preBackupKey`, `slotsKey`, `globalKey`); neue Schlüssel immer auch in
  `datenschutz.html` Abschnitt 5. `js/save/slots.js` verwaltet nicht gespielte Plätze, der SaveManager nur den geöffneten (`openSlot`, einmal pro
  Sitzung; Wechsel = Seite neu laden). `locked` = neuerer/unlesbarer Stand, wird erst durch Import/Sicherung/Zurücksetzen ersetzt.
  Werte für alle Plätze: im System `serializeGlobal()` und `applyGlobal(daten, { slot, adopt })` ergänzen (settings, leaderboard, patchnotes).
- Testseiten mit Spiel-iframe: `tests/save-keys.js` einbinden (`SaveKeys.isolate()` vor dem Laden, `SaveKeys.restore()` am Ende).
## 2. Kampf, Zielen & Spielerwerte
- Zielen: Mausposition immer über `camera.screenToWorld()` in Weltkoordinaten umrechnen (nie Bildschirmkoordinaten direkt mit Weltpositionen vergleichen).
- Kampfziele (Puppen, später Monster) brauchen: `x, y, radius, isAlive(), takeDamage(amount), update(dt), render(ctx)` und werden mit `combat.addTarget()` angemeldet.
- Spielerwerte immer über die Getter des Players abfragen (`getDamageMultiplier()`, `getCritChance()`, `getMoveSpeed()`, `getArmor()` …), nie direkt `classDef.stats` – dort fließen Stufe, Verbesserungen, Fähigkeitenbaum, Talente und Stärkungen ein.

## 3. Gegner, Wellen, Welten & Balance
- Neue Gegner: nur Daten in `js/data/enemies.js` (Aktionen aus vorhandenen Bausteinen kombinieren, jede Aktion braucht eine sichtbare Vorwarnzeit `windup` ≥ 0,2 s). Neue Aktionsarten in `js/systems/enemyAI.js` + Warnanzeige in `js/entities/enemyVisuals.js`.
- Wellen-Balance nur über `js/data/waves.js` und die Gegnerwerte, nicht in der Logik. Globale Faktoren (Spielerschaden/-leben, Gegnerleben/-schaden, XP, Drops, Glüglü) in `js/data/balance.js` – eingerechnet nur in den bestehenden Gettern/Formeln (Player.getDamageMultiplier, _computeMaxHp, waves.scalingFor, progression.addXp, itemGen.rollDrops, Münzen). Tests nie mit festen Balance-Zahlen schreiben, sondern Werte aus den Daten lesen.
- Welten: Daten in `js/data/worlds.js`. Das WaveSystem fragt Monsterauswahl/Boss/Schwierigkeit über `waves.worlds` ab (ohne Welt = altes Verhalten, für Tests). Wellenfortschritt ist pro Welt; die Welle der aktuellen Welt liegt in `waves`, die übrigen in `worlds.progress`.

- Welten-Skalierung (ab 0.3): Gegnerstärke einer Welt über `waveOffset` (Wellen-Versatz, in `waves.scalingFor` für Leben, Schaden und Bosse; Belohnungen nach echter Welle) plus kleinem `difficulty`-Faktor; neue Welten so einordnen, dass Welle 1 mindestens so schwer ist wie Welle 10 der vorherigen (`balance.test` prüft das). Grundschaden der Standardgegner `scaling.normalDamageFactor`, Bosse/Mini-Bosse über `bossDamageMult`. Notenfaktor der Meisterschaft getrennt: `scoreFactor`.
- Endgame-Wachstum (ab 0.4): optional `difficulty.growth: { hp, damage }` einer Welt = Zuwachs je Welle, zusammengesetzt (`(1 + growth) ^ (welle − 1)`, in `scalingFor` auf Standardgegner UND Bosse). Nur die MIMO-Dimension nutzt es: `{ hp: 2.2, damage: 1.3, growth: { hp: 0.12, damage: 0.04 } }`, MIMO-Wächter 4800 Leben. Andere Welten bleiben linear (`balance.test` prüft beides). Kein Spielinhalt (Quest, Herausforderung, Geheimnis, Titel) darf eine bestimmte MIMO-Welle verlangen – Wellenziele zählen die höchste Welle aller Welten.
- Bestandsschutz für Welten (ab 0.4): `worlds.keepUnlocked` (IDs, aus der Migration 16 → 17) hält eine Welt offen, obwohl `unlock` nicht erfüllt ist; verfällt mit `worlds.reset()` (Prestige). Seit 0.5 (Migration 18 → 19) auch für MIMO: `unlock { world: 'storm', bestWave: 30, hint: 'wave' }` – `hint: 'wave'` zeigt in der Weltkarte „Schaffe Welle X in „…“ (bisher N von X)“ (`worlds.unlockWaveHint`) statt des Boss-Hinweises. `worlds.notice` = Hinweis noch nicht gelesen (Meldung beim Laden, Kasten in der Weltkarte, weg nach dem Schließen).
- Gemalter Boden: `theme.ground.paint` = Name eines Malers in `PAINTERS` (`js/world/world.js`), nahtlose Kachel 1024×1024, einmal beim Weltwechsel gezeichnet. Dekoration in `DECOR`, Wetterarten in `KINDS` (`js/systems/weather.js`).
- Blitze der Gegner (ab 0.4): Aktionen `groundStrike` (Warnkreise auf dem Ziel), `strikeLine` (Linie, `lines: 2` = Kreuz, steht ab dem Ausholen fest) und `explode` mit `chain` (springt auf Nachbarn über) nutzen dieselben Einschläge wie das Wetter (`sys.hazards.volley/strikeLine/discharge`), auch in Bosswellen. Daten im Feld `strike` (wie `hazards.strikes`; `damage` = Anteil des Gegnerschadens, `enemyShare` = Leben getroffener Gegner). Höchstens 36 Warnkreise (`ENEMY_STRIKE_CAP`), dann warten Gegner; `hazards.busy()` zählt dabei auch die Kreise von Gegnern mit, die gerade ausholen (sonst kämen viele gleichzeitig durch). Das Wetter und Ketten von `explode` sind nicht begrenzt (nur durch den Pool). Ausweichbarkeit aller Blitze prüft `worlds.test` rechnerisch. Stoß bei Treffer: `push` (Pixel) an `melee` → `player.pushFrom()` (nur wenn der Treffer ankommt, 0,9 s Schutz). Feste Warnfarbe statt Gegnerfarbe: `visual.warn`. Jede Welt braucht mindestens eine Elite (Quests, seltene Materialien).
- Gefahren der Umgebung (ab 0.4): `js/systems/worldHazards.js` (`G.game.hazards`), kennt weder Welten noch Wellen. Daten `hazards` an der Welt (Felder im Kopf der Datei), `main.js` ruft `begin(daten, { level, damageMult, boss })` beim Wellenstart und `stop()` bei Wellenende, Niederlage, Weltwechsel, Prestige und Laden. Turm/Dungeons: eigene Daten an `begin()` geben. Einzeln: `gust(daten, winkel)`, `strike(x, y, daten, damageMult)`. Schub läuft nach der Bewegung von Spieler, Verbündeten und Gegnern. Nur im Kampf, Warnkreise über `enemyVisuals.drawGroundAoe`, Spielerschaden über `sys.hitArea()`. Fairness (Abstand der Kreise, Weg gegen den Wind) prüft `worlds.test` rechnerisch.
- Phasen (ab 0.4): `phases: [{ threshold, patterns?, abilities?, cooldownMultiplier?, speedMultiplier?, pause? }]` an Bossen und Mini-Bossen, Schwellen absteigend. `patterns` (Verhalten `boss`) bzw. `abilities` (Abklingzeiten) ersetzen die Liste der Phase davor. Wechsel: laufende Aktion bricht ab, Zustand `phase` für `pause` s (Standard 0,8), davon höchstens `enemyAI.MAX_INVULN` = 1 s unverwundbar (`e.invulnTime`: `takeDamage`, `combat.dealDamage` und Schaden über Zeit greifen nicht). `enrage` bleibt gültig und wird intern zur Phase ohne Pause (`enemyAI.phases(def)` liefert beide Formen einheitlich, auch für den Boss-Balken mit allen Schwellen). Höchstens `Enemy.MAX_ACTIONS` = 8 Aktionen (Grundangriff + 7) je Phase; `enemies.test` prüft das. Rückmeldung `onBossPhase(e, phase)`.
- Aktionen der Mini-Bosse (ab 0.4): `tornado` (wandernde Wirbel), `vortex` (Sog, dann Druckwelle mit `player.pushFrom`), `rods` (Blitzstäbe im Ring um das Ziel, Stromwände dazwischen). Wirbel, Sog und Wände leben in `worldHazards.js` (`tornado()`, `pull()`, `wall()`, `clearOwner()`), werden also mit `stop()` aufgeräumt; beim Tod des Bosses entfernt `enemySystem._handleDeath` seine Wirbel und Wände, seine Stäbe sterben als Diener mit. Orte von Stäben/Wirbeln legt `planSpots` beim Ausholen in `e.spots` fest (Vorschau = Ergebnis, höchstens `Enemy.MAX_SPOTS` = 8). Sog aller Quellen zusammen höchstens `WorldHazards.PULL_CAP` = 60 % des Lauftempos, Wirbel höchstens 4 und langsamer als die langsamste Klasse gegen diesen Sog. Blitzstab = Hindernis: `prop: true` (zählt nicht in `aliveCount()`, keine Belohnung, keine Kill-Rückmeldung an Talente/Quests), `behavior: 'static'` (kein Schub, Rückstoß, Schieben), `lifetime`. Ausweg (Weg aus Druckwelle/Ring vor dem Auslösen) prüft `enemies.test` rechnerisch für alle Daten.
- Kartenweite Muster (ab 0.4): Daten in `js/data/mapPatterns.js` (`G.mapPatterns`, Felder im Kopf der Datei), Logik `worldHazards.mapPattern(daten, x, y, damageMult, owner)` – kein eigenes System. Arten: `field` (Blitzregen außer Ruhepunkten, der erste höchstens `safe.near` vom Spieler), `grid` (gedrehtes Gitter aus Blitzlinien), `rings` (Ringe um den Spieler), `wall` (Sturmwand schrumpft bis `minRadius`, trifft alle `hitEvery` s), `gale` (Orkan über `gust()` + Trümmer über `volley()`). Immer nur eines gleichzeitig (`patternBusy()`, Pool mit 2 Plätzen, Ruhepunkte in einem `Float32Array`), Mitte = Ziel beim Auslösen. Treffer nur über `sys.hitArea()` an der Position von Spieler und Verbündeten, `inDanger(pt, x, y, r)` mit Trefferrand `HIT_EDGE`. Aufräumen über `stop()` und `clearOwner()` (Tod des Bosses). Gegneraktion `{ type: 'mapPattern', windup, pattern: '<id>' }`; Bossmuster überspringen sie, solange ein Muster läuft. Turm (0.6)/Dungeons (0.7): dieselben Daten über die Aktion oder direkt `hazards.mapPattern()`. Fairness: Vorwarnung ≥ 1 s, `enemies.test` sucht in echten Mustern den kürzesten Fluchtweg und verlangt ihn ≤ langsamste Klasse × (windup − 0,25 s); Wand ≤ halbes Tempo der langsamsten Klasse.
- Endboss Sturmfürst Aeryx (ab 0.4, `enemies.aeryx`): Weltboss des Sturmgipfels, 3000 Leben, 29 Schaden, Phasen bei 60 % und 25 % mit je einem Muster (Phase 3 mit `stormHeart`), ohne Sog. Sieben Weltbosse → `talentData.points.max` = 31 (`bossIds` + `maxFromLevel`). Belohnung: `rewards.bossBonus { mimoWeapon, firstWin }` an der Welt; `itemGen.bossBonusChance(welt, erstsieg)` liefert die Zahl für Wurf (`rollBossBonus`, MIMO-Waffe der Klasse, Herkunft über `worldProvider`) und Weltkarte. Gewürfelt nur in `main.js onBossDefeated` für den Weltboss selbst (nicht `e.summoned`); allgemeine Drop-Raten bleiben unberührt. Stärke zwischen Kristallwächter und MIMO-Wächter prüft `balance.test`, Leistung in Phase 3 mit Muster und 60 Gegnern `worlds.test`. Leistungstests in `worlds.test` prüfen die Zeichenzeit als Median der Sekundenwerte (`drawClock()`, Grenze 12 ms, nicht anheben); gezeichnet wird fast nur Linien-Rastern, die Logik braucht < 1 ms.
- **Entfesselte Gegner (seit 0.5, intern affixes):** Daten `js/data/affixes.js` (`chance` nach effektiver Welle = echte Welle +
  `waveOffset`, `second`, `worldMult`, `exclude`, `floorRule` für den Turm 0.6, `list` mit Werten je Eigenschaft, `gender` für
  „Entfesselter/Entfesselte/Entfesseltes“). Logik `js/systems/affixes.js` (`G.AffixSystem`, `enemySystem.affixes`): `roll` in
  `spawnEnemy` nur mit Wellen-Kontext aus `waves.scalingFor` (`affixWave`, `affixWorld`, `affixBlocked` = Mini-Boss-Welle) und ohne
  Spawn-Optionen (Beschwörungen/Teilungen/Blitzstäbe nie), `tick` je Tick nur für Entfesselte (rasend). Werte leben auf dem gepoolten
  `Enemy` (`affixCount`, `affixIds`, `affixSymbols`, `affixName`, `shield`, …; `spawn` setzt zurück); Schild über `enemy.absorb()` –
  jeder Schaden am Gegner (auch DoT) muss darüber laufen. Neue Eigenschaft: Daten + ggf. Zweig in `apply`/`tick` + Symbol in
  `drawKit.SYMBOLS`. Zählen als Elite nur über `enemyKilled.affixed`, nicht über `def.category` (Loot, Talente, Crafting bleiben
  unverändert).
  **Teil 2 (0.5):** sechs Eigenschaften (`fast`, `shield`, `frenzy`, `explode` mit `blast`, `split` mit `parts`, `heal` mit `heal`);
  `forbiddenPairs` (heilt+Schild, explodiert+teilt sich) und `skipAttack`/`skipOnDeath` je Eigenschaft (Feuerwichtel explodiert
  nicht zusätzlich, Schleime teilen sich nicht doppelt) prüft `_allowed` beim Würfeln und `apply`. Bosswellen gesperrt
  (`exclude.bossWaves` ↔ `scaling.affixBossWave`). Beim Tod ruft `enemySystem._handleDeath` `affixes.onDeath(e, sys)` (nicht bei
  `noReward`): **explodiert** = `spawnGroundAoe(…, blast = true)`, zählt in `enemySystem.blasts` und damit in `hazards.busy()`
  (Obergrenze 36; ist sie voll, entfällt die Explosion), trifft nur Spieler/Verbündete → keine Kette; **teilt sich** = Teile über
  `spawnEnemy` mit `{ summoned, noReward: true }` → nie entfesselt, nie erneut geteilt (Teile haben kein `affixParts`), keine Beute,
  kein `enemyKilled`. **heilt** = `tick(e, dt, sys)` → `_tickHeal` (Puls alle `every` s, nicht sich selbst, keine Bosse/Mini-Bosse/
  Hindernisse, höchstens `maxTargets`; `canAct(e)` = nicht betäubt – Mondbann ergänzt dort seinen Zustand), Effekte `healPulse`/
  `healPlus` in `artStyle.danger.variantHeal`. Belohnung `reward { xp, glueglue, dropChance }` in `_grantRewards` (Seltenheit
  unverändert). Kein Name über dem Kopf (nur Ring + Plaketten direkt über dem Lebensbalken); `affixName` bleibt für spätere Texte.
  **Zählung:** `stats.elitesKilled` = nur echte Elite, `stats.unleashedKilled` = Entfesselte (Speicherformat 18, Migration 17 → 18);
  Elite-Quests zählen einen Entfesselten mit `affixData.eliteShare` = 0,5 (`G.unleashedShare()` in `quests.js`),
  Herausforderungen über `stats.eliteKills()` = Elite + ⌊Entfesselte × 0,5⌋.
- **Welt-Belohnungen (`rewards`, 0.6 Etappe S):** Neben `multiplier`, `itemLevelBonus`, `rarityBoost`, `firstBoss` und `bossBonus` gibt es zwei optionale Felder, bisher nur in der MIMO-Welt.
  `itemLevelPerWave` = Gegenstandsstufe je Welle (Stufe = Welle × `itemLevelPerWave` + `itemLevelBonus`; fehlt das Feld, gilt 1), berechnet in `WaveSystem.scalingFor`.
  `wavePrize { from, every, gluegluePerWave, item }` = einmalige Prämie je Spielstand beim ersten Abschluss der Bosswellen `from`, `from + every` … (Welle × `gluegluePerWave` Glüglü + ein Gegenstand der Seltenheit `item` passend zur Klasse), ausgelöst über `WorldSystem.claimWavePrizes(welle)` aus `onWaveComplete` in `js/main.js`.
  Speicher: `worlds.prizeWaves` = { weltId: [Wellen] }, ab Speicherversion 20; bleibt bei Prestige (`worlds.reset({ keepPrizes: true })`) und „Zurücksetzen“ erhalten, ein neuer Platz bzw. Import bringt eigene Werte.
- **Turm-Räume (0.6 T2):** Daten `js/data/towerRooms.js` (je Bereich `palette`, `look`, 3 `rooms` + `bossArena`; Format im Kopfkommentar),
  Gelände-Arten `js/data/terrain.js` (fest / Graben / Deko), Kollision `js/systems/obstacles.js` (`G.obstacles`), Zeichnen
  `js/world/roomPainter.js` – EIN Maler für alle Bereiche, Boden per Code gemalt (Platten durch rekursives Teilen, Mitte ruhig, Rand
  kräftig; keine Bilddateien). Zwei Ebenen: Boden/feste Deko/Markierungen werden je Raum einmal gebacken (`roomPainter.stats.bakes`),
  Gelände (Gräben, Hindernisse, Licht) wird je Bild aus einem Cache je Bereich gezeichnet (Schlüssel = Form-Signatur ohne Lage, LRU
  ≤ 64 Stücke/40 MB, Leeren bei Bereichswechsel und `release()`). Laufzeit-Änderungen (T4-Bosse) nur über `G.obstacles.add/remove/move`
  – backen nie neu. Markierungen (`marks`) tragen Kennungen ohne Kollision; mit `becomes` liefert `scene.markDef(id)` die fertige
  Definition für `G.obstacles.add` (Bild beim Raumbau vorgewärmt). Nach der Abdunklung zeichnet `scene.renderLit` (über
  `world.renderLit`) Laternenlicht und Mondsilber-Konturen (B5). Einstellung `flashes` („Blitze“) schaltet das Aufblitzen (B4) ab.
- **Lebendiger Raum (0.6 T2 Teil 3b, Probe B1):** nur Bereiche mit `look.vibe` (ohne vibe malt der Maler unverändert). Lichtrichtung
  `vibe.light` → Hindernisse als Gegenstände (Becken als Metallschale + Glutbild `hot`, Säule mit Bruchkante, Fels mit Facetten),
  Schattenwurf in EINE Richtung (`castShadow`). `room.props` (Setzstücke, ≤ 12, `PROP_R` × s, nur Deko) werden VOR der Stimmungsebene
  gebacken; `room.lights` (Lichtinseln) und der Lichtschein der Becken pulsieren live; `vibe.overLight` legt nur den Nahbereich
  (`NEAR` 0,45) über die Hindernisse (Füllfläche!). Bewegung ohne Neubacken: Lava-Fluss = Muster aus `flowTexture` im `Path2D` der
  Form (einmal je Form/Kontext), Blasen und Ereignisse (Funkenregen, Staub) rein aus Zeit + `hash2` (kein Zustand; Zähler
  `stats.fx`). „Effekte reduzieren“ = Effektqualität Niedrig oder `prefers-reduced-motion` → `roomPainter.setCalm(true)`; ohne
  „Blitze“ flackert die Glut ≤ 0,8 Hz mit 40 % Ausschlag (`glowAlpha`). `room.mood` überschreibt tint/vignette je Raum.
  `scene.prepare()` backt beim Raumwechsel (`applyTowerArena`), nie im ersten Bild. Lava-`hot` in halber Auflösung.
  Asche/Funken weichen aus: `avoid` in den Partikel-Daten + `weather.setAvoid` je Tick.
  **Seit T2 Teil 3c haben B1–B5 vibe** (gleicher Maler, nur Daten). Zusätzliche vibe-Schlüssel: `growth` (Algen/Moos an Säulen und
  Felsen, `side` 1 Licht/−1 Schatten/0 rundum), `curb` (Steinrand der Wasserbecken, innen an der Kante = Kollision, Schatten aufs
  Wasser), `drift` (Kaustik treibt), `ripple` (Tropfen-Ringe auf dem Wasser, gleicher Baustein wie die Lava-Blasen `_bubbles`),
  `copper`/`copperLit` (Spulen-Wicklung, Patina – nie Orange), `motes` (Glühwürmchen je Lichtinsel), `fog` (Nebelbänke in
  `renderLit`: nach der Abdunklung, unter Gegnern/Warnungen), `islandsLit` (Lichtinseln additiv in `renderLit`, für dunkle Bereiche),
  `events.kinds` ('sparks' aus Becken UND Spulen, 'dust', 'drip'; ohne kinds = B1-Auswahl), `events.trail`/`size`.
  Hindernisse mit vibe: `vibeCoil`, `vibeLantern` (Glasbild `hot`, flackert in `renderLit` über `glowFlicker`). Setzstück-Arten je
  Bereich in `PROP_R` (B2 net/shells/barrel/algae, B3 rootTangle/mushrooms/pickaxe/cart, B4 wireCoil/burntCoil/scorch,
  B5 candles/cobweb/brokenLantern); Farben in `vibe.props` (Zusatzschlüssel accent/shell/root/cap/wax), alle ≥ 0,04 Y unter der
  dunkelsten Hindernis-Oberseite (Test).
  **Seit T2 Teil 4a – Setzstück-Regel (ersetzt die alte ≥ 0,04-Regel):** Flächenfarben bleiben ≥ 0,04 Y unter der dunkelsten
  Hindernis-Oberseite; nur `vibe.props.glint`/`flame` (Glanzpunkte) dürfen heller sein: ≤ 15 % der gezeichneten Fläche, Y ≤ 200, nie
  Warnfarbe (Farbton ≤ 30°, Sättigung ≥ 0,5). Setzstücke haben nie Schlagschatten, Höhe oder kräftige Kontur (Test zeichnet jede Art
  über `roomPainter.drawProp` und fängt shadowBlur/shadowOffset ab). `PROP_SCALE` 2,1 (1,4× von 1,5). Boden-Embleme: `vibe.wear`
  { alpha, erase, mark: stain|frost|ring|cable|scratch, … } → Rune blass, teils ausradiert, mit Gebrauchsspur (IDs bleiben für T4).
  `vibe.veins` (Adern in Eis/Marmor), `vibe.stain` (Lache unter Fässern), `vibe.gold` (dünne Goldlinie, B8 ≤ 1,5 px), `look.moonAlpha`.
  Neue Hindernisarten `ice`, `barrel`, `pipe`, `altar` (terrain.js, feste Kollision; Bild in `spriteFor`, ohne vibe Rückfall auf
  rock/pillar/slab). B6–B8-Setzstücke: iceShards/frozenWeapon/snowDrift, fungus/tippedBarrel/bones/pipeBits,
  feathers/candleStand/prayerRug/mosaicShards. Wetter-Teilchen `feather` (weather.js). Klang-Ereignisse zusätzlich crack/bubble/bell.
- **Klangkulisse (0.6 T2 Teil 3b/3c):** `zone.ambience` → `audio.setAmbience` beim Raumwechsel, Gruppe `ambient` (Einstellung
  `ambientVolume`, Standard 0,3, kein Formatwechsel). Feste Knoten (einmal gebaut): Grollen `drone` (zwei Oszillatoren + Tiefpass + LFO)
  und Rauschbett `wash` (Rauschen → Bandpass, LFO auf Lautstärke, `sweep` = Filter wandert → Wind). Kurze Stimmen in
  `audio.updateAmbience(dt)`: `crackle` und die Klang-Ereignisse `AMB_CALLS` hammer/drip/creak/thunder (gleicher Aufbau
  every/hits/gap/f/f1/d/v/wave/noise/partial/near; Standardwerte = Hammerschlag B1; `far` = Fern-Tiefpass). Pause →
  `loop.onPauseChange` → `holdAmbience`. Musik ist nicht Teil davon.
- **Daten-Schlüssel T2 Teil 4b (B1–B3, B5, B9, B10):**
  - Hindernis-Felder: `lit` (Laterne; Laufzeit `RoomScene.setLit/isLit`), `swallowedBy` (B3-Sockel verschwindet mit dem Riss), `edge`
    (Randstück darf an die Wand), `baked` (in den Boden gebacken, kein Laufzeitbild).
  - Markierungen: `becomes` ist ein Array (erste Art = Standard, weitere über `markDef(id, kind)`); Arten rail, piston (rest, row),
    belt (dir, speed), mount.
  - `rift` (B10): center, fragments, inner/outer/gap/bridge/strip/overlap/reach/rim, seams, drift { angle, radial, period, maxSpeed }
    → `RoomScene.riftOpen()`, `riftPose(rot, d)`.
  - `G.obstacles.pose(k, x, y, ang)` + `commit()`: viele Teile bewegen, das Raster nur einmal neu bauen.
  - Deko `gear` dreht sich (steht bei „Effekte reduzieren“); Ereignisse steam/glimmer; neue Terrain-Arten console, cog; Klang hiss.
  - Regel B9: Sind die Kolbenreihen A+B+C ausgefahren, gibt es höchstens einen Querkolben (sonst abgeschlossene Tasche).
- **Eigene Turm-Gegner (0.6 T3 Teil 1, B1–B4):** Gegner mit `tower: 'B1'…` und `role` (swarm, melee, ranged, tank, summoner, support)
  in `js/data/enemies.js`; Basiswerte in den Rollen-Bändern aus docs/turm.md 6d (Test `enemies`), die Kurve H(n)/D(n) kommt über
  `hpMult`/`damageMult`. Normale Wellen schließen `d.tower` aus. Bereiche nennen sie in `js/data/tower.js` `zones[].roster`
  ([{ id, from }], from = erste lokale Ebene) und `mix` ({ id, floors, weight }); `tower.rosterAt(zone, n)` baut daraus die Kandidaten
  für `planFloor`. Eliten/Mini-Bosse/Bosse bleiben bis T4 in `borrowed`.
  - **N1 Bodenzonen** (`js/data/groundZones.js` + `js/systems/groundZones.js`, `enemySystem.zones`): Pool ≤ 24 (voll → neue Zone
    entfällt, `dropped` zählt), ≤ 4 je Gegner (`perOwner`), Warnung ≥ 1 s (Fessel ≥ 0,6 s, erzwungen in `add`) → aktiv → verblassen.
    Vorlage an der Aktion `zone` (Layouts point, row, web, beam + bounce) oder `trail` (Spur). `dps`/`hit` = Anteil des Gegnerschadens,
    `effect` { slow } | { root }. Flächen zeichnet `renderZones` unter allen Warnungen, Warnungen in der gemeinsamen Warnform.
  - **N2 Fessel** (`player.root(d)`): ≤ `root.maxDuration` 1,2 s, danach Schutzzeit `guard` (nie nahtlos), nicht bei Sprung/Rolle;
    Laufen gesperrt, Fähigkeiten gehen.
  - **Neue Aktionen** (`enemyAI`): `zone`, `leap` (Zustand `leap`, Landepunkt per `freeSpot` beim Ausholen und erneut beim Landen;
    air 0 = Auftauchen), `cover` (Deckungsblock über `enemySystem.placeCover`: ≤ 6, nie auf Spieler/Gegner/Hindernis, verschwindet
    nach life), `shell` (Schale, `shellFactor`), `bubble` (Blasenschild für Nachbarn), `link` (Stromwand zwischen zwei Gegnern über
    `hazards.wall`), `blink mode 'side'`, `vortex cone`, `charge pushSide/endBlast`; Tempo-Aura `def.aura`.
  - Gräben: `enemySystem._keepOffTrench` setzt Gegner, die in einem Takt über einen Graben geschoben würden, auf die letzte freie Stelle
    zurück (außer Sprung/Blinzeln, `e.jumped`); `G.obstacles.crossesTrench`.
  - **Warn-Obergrenzen** (ein Baustein): `G.groundZoneData.warnCaps` je Art (cone, charge, row, web, beam, link); `enemyAI.capped()`
    zählt alle Gegner jeder Art in windup/channel/charge plus laufende Zonen-Gruppen (`zones.warnGroups`) bzw. Stromlinien. Neue
    Linien-/Kegel-Aktion → Art in `warnKind()` eintragen und Obergrenze in warnCaps setzen (Test `enemies`).
  - Aussehen B1–B4: visual `rim` (helle Kontur), `core` (Glutkern gelbweiß, kein Warn-Orange), `crack`, `plate`; Formen magmaGolem, warden.
    `G.enemyVisuals.stats.builds` zählt gebackene Formen-Bilder (Messung: 0× im ersten Bild/Kampf).
- **Eigene Turm-Gegner B5–B7 (0.6 T3 Teil 2):** 12 Gegner + Diener `voidling` + Prop `iceShard`; Bereichs-Daten wie oben, zusätzlich
  `bossSkip` (Gegner-ID, die auf der Boss-Ebene `local === floorsPerZone` nicht erscheint). Bausteine (Werte in `G.groundZoneData`):
  - **N1 erweitert:** Vorlage `grow` { to, time } (wachsende Lache), `drift` { speed, turn } (wandernde Wolke, dreht höchstens turn rad/s
    zum Spieler, im Raum geklemmt), `maxActive` (höchstens so viele Zonen dieser Vorlage gleichzeitig), Layout `'self'`, `onDeath.zone`.
    Zonen mit slow/cold warnen `slow.slowWarn` 1,2 s. `zones.cancelOwner(e)` räumt noch nicht ausgelöste Zonen eines Gegners.
  - **Slow-Deckel:** `player.slowMult()` = max(`slow.cap` 0,5, slowFactor·(1 − Kältestapel·perStack)); alle Bremsen laufen darüber.
    Kälte `effect.cold` (Stapel ≤ 5, je 10 %, 3 s, Abbau 1 Stapel/s).
  - **Sicht** (`def.sight`): kleinster Wert lebender Gegner → `enemySystem.sightScale` (weich), `groundLight.lightRadius()` ≥ `sight.min`
    210 px; dunkelt nur den Boden ab (Gegner/Warnungen bleiben sichtbar, nie stapelnd).
  - **N3 Tarnung** (`def.stealth` { range }): `e.stealthK` 0…1; Körper-Alpha ≥ `stealth.body`, Kontur + Augen immer (`stealth.rim`),
    Warnungen nie getarnt; aufgedeckt bei Nähe, eigener Aktion oder Treffer.
  - **N4 Frontschild** (`def.frontShield` { arc, factor, turn }): `enemy.guardFactor(x,y)` in `combat.dealDamage` für Treffer aus
    Spielerrichtung; begrenzte Drehrate, in `recover` offen.
  - **N7 Portale** (Aktion `portal`, `enemySystem.portals` Pool ≤ 2): Ausgang ≥ `portal.playerGap` vom Spieler, per `freeSpot`, 1 s
    Ankündigung als Zone (Warnart portal); danach Diener und `carry` (fernster Gegner ≥ 520 px wird zum Ausgang geholt).
  - **Eiswand** (Aktion `wall`, Block `cover.blocks.iceWall`, gedreht über `obstacles.pose`): höchstens eine, quer zwischen Golem und
    Spieler, nie näher als playerGap; danach `enemySystem.reachable()` (Flutfüllung auf 32-px-Raster bis Fläche π·reach²) – sperrt die
    Wand ein, wird sie sofort entfernt (`wallsRefused`). Blinkt in den letzten 0,8 s.
  - `def.fixed` (Kristallmutter, Sporenpilz): bewegt sich nicht, kein Rückstoß, nicht verschoben. Prop `iceShard` legt kurz vor Ablauf
    seine Splitterzone (`burst`), stirbt er vorher, entfällt sie.
  - Geschosse können optional `rim` (Kontrastrand) und `core` (Kernfarbe statt Weiß) tragen; B7 nutzt `P.venom` (dunkel ≤ 40 %).
    Helle Limette (Farbton 65–110°, satt, Helligkeit 0,45–0,8) ist für B7-Konturen/Zonen/Geschosse tabu (Test `enemies`).
  - Eiskristall: Form `icicle` + Zündschnur-Uhr in `draw()` (für jeden Gegner mit `burst` + `lifetime`); Kristallmutter `extra: 'anchor'`.
  - Aussehen: Formen `dangler` (Netzkriecher, ≠ Feuerspinne), Extras tail, ring, arc, eyes, diamond, spikes, vents, lumps, bubbles; `halo`.
    Gift-Grün ≤ 40 % Helligkeit, helle Limette bleibt Heil-Signal (Test `enemies`).
- **T3 Teil 3 – B8 Licht, B9 Maschinen, B10 Chaos (20.12.2026):**
  - **Wege-Sicherung (alle Ebenen, `groundZones.reach`):** `obstacles.reachFill/reachHas/reachNearest` (eine Flutfüllung, auch von
    `enemySystem.reachable()` genutzt; Karte gilt, solange `obstacles.version` gleich bleibt). `enemySystem._guard` alle `every` 0,5 s:
    Gegner ohne Weg > `cutoff` 8 s oder (bei ≤ `endgameAt` 3 Rest) ohne Sicht > `hidden` 8 s → `_relocate` an die nächste erreichbare
    freie Stelle (≥ playerGap, möglichst mit Sicht). Feste Gegner/Geschütze entstehen über `_spawnSpot` ≥ `edge` 140 px vom Rand und
    erreichbar. Ausgenommen: Bosse, Mini-Bosse, Props, Sprung/Ansturm/Kanal. Zähler `relocCut`, `relocHidden`, `reachFills`.
  - **N5 Geschütz** (`def.turret` { turn, arc } + `static`/`fixed`): `enemyAI.updateTurret` dreht höchstens `turn` rad/s, schießt nur,
    wenn |Winkel| ≤ arc und Sicht frei; Aktion mit `lock` (Ziel friert `lock` s vor Ende der Ausholzeit ein, Laserlinie als Warnung).
  - **N6 Rotation/Bumerang** (Zonen-Vorlage `motion`): `'spin'` (Strahl dreht `spin` °/s um den Werfer, `ownerBound` → endet mit ihm,
    Start `spinOffset` neben dem Spieler, Drehsinn weg vom Spieler), `'boomerang'` (Klinge fliegt `len` hin und zurück, nur der
    Klingenkreis trifft). Warnarten `sweep`/`saw` in `warnCaps`.
  - **Minen** (Zonen-Vorlage `trigger` { radius, delay, body }): scharf nach `warn`, Annäherung ≤ radius → Explosionswarnung `delay`
    → Treffer `mineR`; `perOwner`, `maxActive`, `minGap` (nie direkt am Spieler).
  - **Aktionen** `element` (Unteraktionen im Wechsel, `e.cycleIdx` → `visual.cycle` färbt vor), `swap` (Platztausch mit fernstem
    Verbündeten ≥ minDist, zwei Portal-Warnungen, Cap 'portal'), Ansturm mit `push`, Blink `mode: 'toward'` mit `keep`.
  - **Eingebaute Eigenschaft** (`def.innate`, Liste in `affixes.innate`): `e.affixInnate` – zählt nicht als Variante (kein Ring, keine
    Variantenbelohnung). Teilung (`split`) mit `cap` über `countFamily(family)`.
  - Formen turret, robot, seraph, shard; Extras nimbus, saw, cracks; Waffe spear.
- **Eigene Turm-Bosse (0.6 T4 A1, Boss-Bausteine):** Gegner mit `behavior: 'scripted'` + `boss: '<id>'` laufen nicht über enemyAI,
  sondern über `G.bossKit` (`js/systems/bossKit.js`, ein Boss gleichzeitig). Daten `G.bossData` (`js/data/bosses.js`):
  `rules` (Werte unten), `maneuvers` (je Id: kind, phase, windup, Form-Werte, `byPhase` {n: Überschreibungen}), `chains`
  (steps [{ m, gapAfter }]), `defs[id]` (enemy, script, spawn [dx, dy] relativ zur Raummitte, range [min, max], phases
  [{ at, call, pause, taken, pattern { id, first, every, notAfter (Ketten-Id: Muster frühestens gap s nach deren Ende) }, moves [[id, Gewicht]], chains [[id, Gewicht]] }], Signatur-Daten des Skripts).
  Signatur je Boss als Skript `G.bossScripts[script]` (`init`, `update`, `wants` (erzwingt ein Manöver), `onRam`, `onImpact`,
  `handlers` (eigene kinds), `renderGround`, `end`). Aussehen `G.bossVisuals.shapes[shape]` (`js/entities/bossVisuals.js`,
  `visual.boss: true`). Turm: `tower.js` Zone `boss: { id, role, damage, adds? }` (adds = Begleiter-Budget statt `budget.bossFactor`) statt `borrowed.boss`; `planFloor` liefert `bossAt`;
  der Boss entsteht weiter mit `{ borrowed: true }` (Kategorie 'tower', keine Trophäe, Belohnungen erst T5/T6). Speicherformat unberührt.
  - **B1 Phasenauftritt** (`rules.intro` still 1,5 / rest 1,0 / camera 0,9 / shake / call 2,0 / flash 1,2): Schwelle aus `phases[n].at`
    → Handler abbrechen, landen, eigene Warnungen + angekündigte Geländebefehle verfallen (`onCancel`), Zonen/Muster des Bosses enden,
    `invulnTime` 1,5 s, `callbacks.onBossCamera(e, on)`, `callbacks.onBossCall(e, n, call, dur, shake)` (`call` ist in den Daten ein Getter `get call() { return G.t(…) }`, damit der i18n-Test die Schlüssel findet) (main.js: Banner),
    `bk.markFlash` lässt die Phasenmarke im Lebensbalken blinken (waveHud), danach Ruhe 1,0 s.
  - **B2 Kombo-Ketten:** `chains` wie Manöver gewichtet gewählt; zwischen Wirkungsende und nächster Warnung `max(combo.minGap 0,4,
    gapAfter)`; `st.abort` beendet die Kette. Regel „spätere Schritte überdecken nie die Fluchtzone davor“ steckt in den Handlern
    (z. B. Ausbruch hält `awayFromMelt` zu Warnungen mit `tag 9` Abstand).
  - **B3 Gelände-Befehle:** `kit.terrain(e, c)` mit c = { cmd: remove|convert|add|crumble, target, to, warn ≥ `terrain.minWarn` 1,2,
    warnR (Warnform ×`warnGrow` größer als die Wirkform), eject, loss (crumble: Lebensverlust beim Auswurf, nie tödlich), onApply,
    onCancel }. Neue Formen kommen aus Raum-Markierungen mit `becomes` (vorgebacken, kein Neubacken) oder dem Original im Raum
    (`kit.orig`). Angewandt höchstens ein Befehl je `terrain.every` 0,25 s (ältester zuerst); Wer in der neuen Form steht, wird per
    Flood-Fill (`obstacles.reachFill` + `reachNearest`, Raster `grid` 32, Körper `body` 12) an den nächsten erreichbaren freien Punkt
    gesetzt. Scheitert beim Umwandeln das Einsetzen, kommt das alte Hindernis zurück. Fixes Feld: 12 Befehle.
  - **B4 Flug/Sprung:** `bk.air`/`bk.z`; in der Luft erlittener Schaden × `air.taken` 0,2 (nie unverwundbar). Landeschatten =
    Warnkreis Stil „folgt“ (gestrichelt) → „gefroren“ (durchgezogen + Puls) ab `follow` s; Landung über `freeSpot`.
  - **B5 Rammen:** `kit.stun(e, dur, taken)` – Ansturm trifft ein Hindernis mit `ram.tag` → `script.onRam`, Boss betäubt `stun` s,
    erlittener Schaden × `taken` (offenes Fenster, Sterne + Ring).
  - **Kartenweites Muster:** Manöver `kind 'pattern'` → `worldHazards.mapPattern(data, cx, cy, dmg, owner, safeList)`, kind `islands`
    (`js/data/mapPatterns.js`): Sicherheitsflächen = Raum-Markierungen mit Kennung `safeMarks` + Mitte r `center` (höchstens 9), grün
    wie Ruhepunkte. Start nur ohne offene Gelände-Warnung; der Boss greift während Warnung + Flut + `calm` s nicht an.
  - **Fairness (`rules.fair`):** jede Warnung ≥ 1 s; Fluchtweg (Körper 12 eingerechnet) ≤ 95 px/s × (Warnzeit − 0,25 s). Geprüft in
    `tests/tower.test.html` (Daten-Test je Manöver/Phase, Lauf-Test: Lavaflut-Raster mit kürzestem Weg, Erreichbarkeit nach jeder
    Geländeänderung, Obergrenzen `caps` warns 36 / zones 24). Verbündete: Bossschaden × `ally.hitMult` 0,5 (`summons.hitMult`, gilt
    während des Kampfs für allen Gegnerschaden auf Diener), Diener meiden Warnflächen + Zonen des Bosses (`allyAI`, `env.danger` →
    `bossKit.dangerAt`, Abstand `ally.avoid` 40).
  - Erster eigener Boss: **Pyrkarun** (Ebene 10, Schmiede; `js/systems/bossPyrkarun.js` Schmelzzyklus Amboss → Warnung → Lava →
    Basalt → Schutt → Neubau; Stellen `melt.sites` aus Markierungen `schmelze-*`/`basalt-*`).
  - **Bausteine T4 A2** (alle datengetrieben, Werte in `bosses.js`/`mapPatterns.js`):
    - **Panzer + Kern-Fenster:** `def.armor { taken }` = erlittener Schaden außerhalb eines Fensters (Torgrund 0,3). Manöverfeld
      `window { dur, mult? }` (auch über `byPhase`) öffnet nach Wirkungsende `kit.openWindow(e, dur, mult)` (verlängert nur, kürzt nie);
      Zustand `bk.winT/winMax/winMult` (Standard-mult 1). Wirkt über `e.takenMult` auf jede Schadensquelle. Zählt `stats.windows`.
    - **Takt:** `def.beat { period }` → `bk.beatT/beatN/tick`; Manöver und Kettenschritte beginnen nur auf einem Schlag (`tick`).
      Alle Warnzeiten des Bosses sind Vielfache der Periode (Test). `def.airTaken` ersetzt `air.taken` für diesen Boss (Voltharr 0,5).
    - **Warnform `W_RING` (4) + Art `quake`:** wandernde Ringwelle (Band `band`, `speed`, Reichweite `reach`) mit sicheren Korridoren
      `lanes { count, width, half }` = Streifen der Breite `width` ∪ Keil ±`half`° je Achse; `second { delay, offset, reach }` = zweiter
      Ring mit versetzten Korridoren. Ring-Pool `MAXR` 4, jeder Ring trifft jedes Ziel einmal (`ringHit`). Korridore grün mit Pfeilen.
    - **Arten `salvo`** (count Einschläge r, `minGap`, `spread`, `stagger`, `at: 'script'` → `S.salvoSpots`; optional `cover` = Deckung
      aus Trümmern, nie in `def.keep`), **`stomp`** (Kreis um den Boss r, Warnung ab Körperrand), **`leap` mit `target`** (`S.leapTarget`
      liefert das Ziel; `follow` ≤ 0 = sofort gefroren; `S.onLand`).
    - **Gelände-Warnung als Rechteck:** `kit.terrain(e, c)` mit `c.warnPad` (px um die Rechteckform) statt Kreis (`tag 8`).
    - **Schutzflächen `def.keep`** [[x, y, w, h], …] relativ zur Raummitte: `kit.kept(e, x, y, r)` – dort entsteht nie neues Gelände
      (Rollbahnen, Mittelbrücke 340 px).
    - **Musterart `alternate`** (`mapPatterns.js`): `layout 'bands'` (count × width, senkrechte Streifen) oder `'wedges'` (count Keile,
      grüne Mitte r `center`); Gruppe `first` ('odd'/'even') schlägt nach `windup`, die andere `second` s später (die zweite ist von
      Anfang an schraffiert zu sehen). `worldHazards.altIn(pt, x, y, r, g)` (auch für Tests), `pt.stage` 0/1/2. Test: zweistufige
      Rasterprüfung (`altGrid`) – sicher vor A erreichbar und von dort B rechtzeitig verlassbar.
    - **Auswurf-Grenze:** `stats.ejectMax` ≤ 100 px (Test).
  - **Torgrund** (Ebene 30, Plateau; `bossTorgrund.js`): eigene Arten `throw` (Säulenwurf reißt eine innere Säule heraus; Trümmer-Deckung
    höchstens 6 je 12 s) und `rift` (Erdspalt: Rechteck-Warnung → Abgrund, Sockel darin werden verschluckt).
  - **Voltharr** (Ebene 40, Gitterpodest; `bossVoltharr.js`): Spulen aus Markierungen `def.coils` ('spule-'), Leitbahnen ('conduit');
    eigene Arten `boomerang`, `zones` (Stromwand an Leitbahn oder Dreieck aus Spulen), `swing` (Kettenschwung, Köpfe mit Abklingzeit 1 s);
    Überladung (P3) zerstört höchstens `burnMax` 2 Spulen, Mitte r 520 bleibt frei.
  - **Bausteine T4 A3** (Turm-Eliten + Mini-Bosse):
    - **Turm-Eliten** `def.elite { lock, tired, taken }` (Konstante `ELITE` in `enemies.js`): `enemyAI.enterRecover` → `eliteAfter` –
      E1 Sperre `eliteLock` nach jeder Aktion außer dem Grundangriff (dann nur Grundangriff), E2 nach einer Aktion mit `heavy: true`
      `tired` s offen (recover, `tiredTime`, Zeichnung grau + Plakette) mit Schaden × `taken` über `takenMult`. Auch ein betäubter
      Ansturm zählt; ein Korb (`cover`) ohne Platz nicht. E4 `rules.elite { perType, max }` (`data/tower.js`): `waves` stellt Eliten
      zurück, die `enemySystem.eliteAllowed(id, cap)` ablehnt. Zonen je Turmzone `zone.elites`, Mini-Boss `zone.mini { id, room }`
      (fester Raum, Ebenen n % 10 = 5). `placeCover(kind, x, y, life, reach)` baut mit `reach` zurück, wenn der Spieler sonst
      eingesperrt wäre (`wallsRefused`); Zonenfeld `block`/`blockLife` legt so Wurzelwände. Weitere Zonenfelder: `push` (Stoß nach
      Treffer), `grow` (Radius wächst), `drift` (wandert zum Spieler); Gegnerfeld `lifetime` (s, auch für bewegliche Diener, ohne Beute).
    - **Todesritter im Turm:** eigener Eintrag `deathKnightTower` (`towerOf: 'deathKnight'`); das Hauptspiel behält `deathKnight`
      unverändert (Test: JSON-Abbild). `waves.compose` und der Mini-Boss-Pool nehmen keine Gegner mit `tower`.
    - **Mini-Bosse** über das Boss-Kit ohne Signatur: `def.intro` (kürzerer Auftritt, `MINI_INTRO`), 2 Phasen, `bossReward.trophy`
      false. Neue Arten: `ground` (Bodenzonen: point/row/web/self), `lash` (Rankenpeitsche, Rechteck), `salvo at 'row'` + `minion`
      (Diener am Einschlag, `max`), `leap burrow` (unter der Erde, nicht treffbar), Skript-Hook `late(e, dt, kit, sys)` am Ende von
      `BossKit.update` (nach der Bewegung), `BossKit.rayLength` für Skripte. Ein Boss ohne `script` ist erlaubt (Ylvara).
    - **Skorvash** (B1, Säulenhalle; `bossSkorvash.js`): Rammen an Säulen (`ram.tag 'saeule-'`) lässt höchstens `crumbleMax` 2 bröckeln.
      **Vrenn** (B4, Spulenquadrat; `bossVrenn.js`): Glieder `def.links`/`linkGap` (nur Zeichnung, Treffer am Kopf), Art `eel`
      (S-Kurve aus `segs` Strecken mit Rechteck-Warnungen, endet an Spule/Wand ohne Betäubung; `swap` = Kopftausch, erst wenn die
      Strecke steht). **Ylvara** (B3, Geröllhalde): nur Bausteine; ihre Keimlinge verschwinden mit ihr (Standard-Aufräumen der Diener).
    - **Zeichnung:** Rechteck-Warnungen einer Kette setzen `w.after` (vorige Warnung) → `renderWarn` spart deren Fläche per `clip('evenodd')`
      aus (kein doppelt gefüllter Knick). Wachsende Bodenzonen (`grow`) zeigen die Endgröße in der Warnung als gestrichelten Außenring.
      Erschöpfte Eliten: Plakette seitlich oben, atmender Bodenring, Elite-Ring gedimmt und still. Mini-Fenster-Ring kühlweiß (nie violett).
  - **Bausteine T4 A4** (bröckelnde Kanten, Saal der Risse 91–99; ein System, auch für Vorgrath T4 E):
    - **Daten:** Zeitplan `towerData.zones[risse].crumble = { apart, steps[1–9]: { n, warn, together, loss, start, every } }` →
      `tower.planFloor` gibt `plan.crumble`/`crumbleApart`; Stücke `room.crumble: [{ id, side, x, y, points }]` (Außenseite 40 px hinter
      der Wand, Tiefe im Raum ≤ 180, Länge 200–360, ≥ 180 px von Ecken, ≥ 300 px vom Start, Setzstücke/Deko ≥ 40 px entfernt – Tests in obstacles).
    - **Ablauf (bossKit, auch ohne Boss):** `crumbleStart(sys, step, apart)` in main.js `onFloorStart`, `crumbleStop()` bei Ebenenende/Tod,
      `crumbleTick` aus enemySystem.update. Jeder Bruch = normaler Befehl `terrain(null, { cmd 'crumble', noWarn, crumble: i })`; ohne Boss
      ruft crumbleTick `_updateCmds`; Zerfall-Befehle überleben attach/detach/Phasenauftritt und sind nicht an `applyCd` gebunden.
      Vor `O.add` merkt `_crumbleFlag`, wer auf dem Stück steht (halber Körper, Beute 12 px) – main.js schiebt nach add alle heraus;
      `_crumbleEject` setzt vom alten Platz per reachNearest um (Spieler −loss, nie tödlich; Verbündete, Begleiter, Gegner schadlos;
      Beute notfalls freeSpot). Rolle/Sprung: Ziel im Stück → Ziel umgesetzt (`enemySystem.abilities`). Gegner meiden gewarnte Stücke
      (`_crumbleAvoid`), feste Gegner: nie gewählt, Erzeugung ≥ 180 + r vom Rand. `dangerAt` kennt gewarnte Stücke (Verbündete, Bot).
      Zähler `bossKit.crStats` (Test/Bot). Nichts gespeichert.
    - **Zeichnung (Maler):** `sc.crumble[i]` (Float32-Punkte, Innenlinie, Risse mit kumulierten Längen, Bruchkante, Funken, Narben) beim
      Raumaufbau; Bodenbild je Stück in `bakeGround` ausgeschnitten. `sc.crumbleDraw(ctx, i, st, t, dur, time)`: 1 Warnung, 2 Fall (0,45 s),
      3 Kante; „Weniger Effekte“ ohne Zittern/Puls/Kippen/Pfeil/Teilchen. Farben `G.roomPainter.crumbleLook` (kühl, nie warm wie Gegner-Warnungen).
  - **Bausteine T4 B1** (Merduun `bossMerduun.js`, Isvaldra `bossIsvaldra.js`; je einmal im Baukasten, datengetrieben):
    - **N8 Sichtlinie/Windschatten:** Warnung mit `w.sight = true` trifft nicht, wo ein festes Hindernis (Maske SHOT) davorsteht –
      `BossKit.shaded(w, x, y)`: Kegel/Kreis per `O.sight` vom Ursprung, Band (`W_BAND`) per Strahl `w.r` px gegen die Laufrichtung.
      `inWarn` prüft das zuerst (Treffer, `dangerAt`, Tests). Zeichnung: Schattenvierecke hinter festen Hindernissen (`_shadows`, hell
      `#cfeee8`/Rand `#9fe8d0`), Blick-Kegel mit Stil `S_GAZE` (kühl gestrichelt, `_renderGaze`). Neue Form `W_BAND` (Wasserwand: Breite `hw`,
      Querbreite `lw`, Fortschritt `len`, Strecke `run`) und Manöver-Art `wave` (`from: 'boss'` = Walze aus dem Boss, sonst Raumwelle aus einer
      Richtung `dirs` über den ganzen Raum; `band`, `speed`, `shadow`, `push`, `count` 2 = zweite Welle von gegenüber, `calm`, `both`).
      `rayLength(..., need)` reicht die Maske an `O.segment` (Lanze/Tauchen gehen über Wasser hinweg). `charge` kennt `over` (SHOT) und `dive`
      (abgetaucht), `sweep` `trail` (Zone hinter dem Boss), `salvo` `at: 'front'` (Reihe quer zur Linie Boss → Ziel).
    - **N9 Debuff-Pegel:** `defs.<boss>.gauge = { max, rise, fall, from, look, label }` → `bossKit.gauge { on, v, src, safe, peak }`; je Takt
      `_gaugeTick`: aktiv ab Phase `from` (1-basiert), Rate = `safe` ? −fall : rise + src (Skript meldet `src`/`safe` im Takt davor),
      `player.gaugeSlow = 1 − max·v` (`player.slowMult` nimmt den stärkeren Slow, nie Betäubung). `gaugeAdd(a)` (Manöver-Feld `gauge`, z. B.
      Frostnova +20 % beim Treffer). Endet mit Boss/Ebene/Tod (`_gaugeOff` in detach, `gaugeSlow = 1` in `_die`/`revive`/`clearClass`).
      Anzeige: Bogen + Risse an der Figur (`_renderGauge`) und schmaler Balken unter dem Boss-Lebensbalken (`waveHud`, Text `label`). Nicht gespeichert.
    - **N11 Gelände-Zeitplan:** `BossKit.sched(s, start, every, left)`, `due(s, dt)`, `done(s)` – ein Zeitplan für Zerfall (A4, `cr`) und
      Gezeiten (`bk.T.s`); kein zweites System. Wechsel laufen als normale Gelände-Befehle (Auswurf per Flood-Fill, `noWarn` + eigene Zeichnung).
    - **Allgemein:** `def.links`/`linkGap` = Glieder hinter dem Kopf (`bk.lx/ly`, `_links`, vorher nur Vrenn); Skript-Haken `allow(e, id, kit)`
      sperrt Manöver/Ketten (Tauchen nur bei Flut); `bk.speedMul`, `bk.still` (fest am Ort, dreht zum Spieler), `bk.takenMul`. Raum-Markierungen
      mit `becomes: 'ice'|'rock'` aus Kreisen werden facettierte Polygone (`sc.markDef(id[, kind])`, Schlüssel `id:kind`).
    - **Merduun:** `defs.merduun.tide` (Bögen, Gezeitenflächen, Blick-Fels `rockIds`/`rock`, Strudel, Stranden mit Fenster, Landkampf ab der
      `dryAfter`-ten Ebbe in P3), Arten `gaze` (Versteinerung steigt nur sichtbar im Kegel) und `whirl` (Sog < 76 px/s). **Isvaldra:**
      `warm` (Wärmekreise, `maxFrozen`, `neighbors` – nie benachbart gefroren, Frost nie kurz vor dem Blizzard), `throne` (Teleport, Aura,
      P3 `bk.still`), `growMarks` + Art `grow` (Eiswuchs, Gelände-Warnung), Art `lance` (Linie bis zum ersten festen Hindernis; Eisblock mit
      Kennungs-Anfang aus `shatter` zerplatzt in `splinters` Linien ab `splinterFrom` px, wächst nach `regrow.after` s nach), Arten `frost`, `blizzard`.
    - **Fairness-Ausnahmen (begründet, Tests in `tower`):** Springflut per Raster mit Frist (Windschatten, 95 px/s, in Flut und Ebbe);
      Blizzard-Raster mit 133 px/s ab halbem Pegel (Steckbrief: Kälte-Wege mit 133 px/s, der Blizzard trifft nicht, nur leichter Tick bei vollem Pegel).

- **Phasenschutz (Welt-Bosse 0.7.1, Turm-Bereichsbosse 0.8 W5):** ein System für beide (`bossKit._guardTick/_forceMain/_shown`), Daten in `bk.gd`:
  Welt-Bosse `G.bossData.towerHits.world`, die zehn Turm-Bereichsbosse `towerHits.tower` (`base` + je Boss, nur im Turm, `tFloor > 0`; Mini-Bosse,
  Fußvolk und normale Gegner nie). Felder: `main` [Phase] = Liste von Hauptangriffen (der erste erlaubte zählt, weitere sind Ersatz), `force` s bis der
  Hauptangriff erzwungen wird (Turm prüft dabei `script.allow`), `hold` s Höchstdauer des Schutzes je Phase, `gPause` Pausendeckel solange geschützt,
  `hp` { Stufe: Faktor } (Lebensfaktor je Stufe, Standard 1, beim Anhängen auf `maxHp`). Ablauf: Bis der Hauptangriff einmal gezeigt wurde, hält
  `e.hpGuard` das Leben 1 HP über der nächsten Phasengrenze (`Enemy._guarded` kappt Schaden), HUD „Geschützt – ausweichen!“; nach `hold` endet der Schutz
  immer (keine Endlosschleife). Kombis der letzten Phase sind normale `chain`-Einträge in `defs.<boss>.moves` (Gewicht im Phasenpool), nie mit Todesangriffen
  (`towerHits.kills`); Pausen und `recover` je Phase über `byPhase`. Messung: Bot `Ausgaben/0.8-w5/bot` (Schutzanteil = Zeit mit `hpGuard` / Kampfzeit, Ziel ≤ 35 %).
- **Welt-Bosse (0.7 WB0):** `bossKit` läuft auch in der Hauptwelt (ein Weltboss mit `behavior: 'scripted'` + `G.bossData.defs`).
  - **Boss-Arena der Hauptwelt** (`js/systems/bossArena.js`, `G.bossArena`): `defs.<boss>.arena = { pieces: [{ id, dx, dy, r, block?, look }], colors }` –
    Gelände nur im Bosskampf, um den Spieler beim Auftritt (nach innen geschoben, ≥ 160 px zur Weltkante). `attach` → `start` (nur ohne eigenen
    Raum, also nie im Turm; vor dem Merken der Raum-Kennungen, damit Gelände-Befehle die Stücke kennen), `detach`/`clear` → `stop` (Sieg, Tod,
    Weltwechsel, `enemySystem.clear`). Kollision, Geschoss-Deckung und Laufzeit-Befehle über `G.obstacles` (`setRoom([])` + `add`, Auswurf über
    `onChange` in main.js); danach `setRoom(null)` = Hauptwelt wieder ohne Abfragen. Aussehen `G.worldLooks.arena[look]` (`boulder`, je Welt
    ergänzen), Bilder je Aussehen/Größe beim Start gebacken, `render` nur drawImage (nach `world.render`). Nichts gespeichert.
  - **2. Begegnung** (Beschluss 2): `waves.startWave` gibt dem Weltboss `{ encounter: Welle / bossEvery }` mit (`e.encounter`);
    `BossKit.phasesFor(def, encounter)` → `bk.phases`: ab 2 je Phase `phases[i].early` oder das erste Manöver der nächsten Phase, das noch fehlt
    (Gewicht `def.earlyWeight`, Standard 1). Alle Phasenzugriffe im Kit über `bk.phases`, nie `def.phases`.
  - **Beiname vorn** (Beschluss 1): `def.epithet` (Getter mit `G.t`) → Lebensbalken `G.t('wave.bossEpithet')` = „Beiname · Name“
    (`WaveHud.bossLabel`); der alte Name bleibt in den Daten. Test: `obstacles` „Welt-Boss-Bausteine (0.7 WB0)“.
- **Welt-Boss-Bausteine aus WB1 (Aeryx, 0.7):**
  - `ph.cycle` = feste Zugreihenfolge (Manöver oder Ketten, Index `bk.cyc` je Phase neu), `ph.opener` = erster Zug der Phase (einmal), `ph.speed` = Lauftempo.
    Zusatzzüge in `ph.moves`/`ph.chains` mit `every` (s Abklingzeit), `first` (frühester Zeitpunkt), `cd` (gemeinsamer Schlüssel) gehen fällig vor den nächsten
    Zyklus-Schritt; `can` des Handlers (bzw. des ersten Kettenschritts) entscheidet, ob ein Zug gerade geht.
  - Manöver-Art `classic`: `act` = Aktion der Gegner-KI (`enemies.<id>.classic`), läuft über `G.enemyAI.act/step` wie vor 0.7 (Vorwarnung zeichnet
    `enemyVisuals.drawTelegraph`, auch bei `scripted`); `hold` = nach der Aktion weiterlaufen, bis das kartenweite Muster vorbei ist, dann `window`.
  - Manöver-Art `topple`: fällt das Arena-Stück `tag…` nächst dem Spieler (`near [min,max]`, `kit.pieceNear`), Warnkreis r, danach Treffer,
    `remove`-Befehl und Schutt (`bossArena.rubble`, höchstens 8 gezeichnet); `def.breakMax` je Kampf. `def.airTaken` = Schadensfaktor in der Luft.
  - Fairness der Welt-Bosse: `rules.fairWorld { speed: 190, react: 0.25 }` (Test `tower` „Boss-Bausteine (Daten)“ für `def.world`).
  - Fenster eines Welt-Bosses: kühlweißer Bogen in `enemyVisuals.draw` (Turm-Bosse in `bossVisuals`).
  - Wetter `under: true` (Gewitterwolken-Schatten) zeichnet `weather.renderUnder` unter Figuren und Warnungen (main.js vor `bossArena.render`).
- **Welt-Boss-Bausteine aus WB2 (Hainhüter, 0.7):**
  - `salvo`: `mid` = Reihe bei diesem Anteil der Strecke Boss → Ziel (Dornenhecke quer, `at: 'front'`), `look: 'bud'` = Warnstil S_BUD (Knospe aus `artStyle.bud`, wächst mit, Dornen ab 70 %).
  - `lash` `aim: 'salvo'` = Stoß durch den ersten Punkt der letzten Salve (Kombo Saat → Wurzel); liegt der Punkt weiter als 2 × `length` weg, zielt er auf den Spieler.
  - `ph.introFx` = Partikel-Ausbruch beim Phasenwechsel (`_intro`). `visual.bloom` = zweites Aussehen ab Phase 2 (`enemyVisuals.draw`).
  - Deckungsblöcke `kind: 'root'` ohne gebackenes Aussehen zeichnet `bossArena._root` als Vektor (`artStyle.rootWall`, Punkte `pts2`) – sonst wären sie in der Hauptwelt unsichtbar.
  - Kartenmuster `field` mit `thorns: true`: Dornen-Partikel statt Blitz (`worldHazards._patternBolts`).
  - Waldlook: Boden `meadow`, Rand `groveRim`, Deko `grove` (`js/world/worldLooks.js`, Farben in `worlds.js` forest).
- **Welt-Boss-Bausteine aus WB3 (Ymrak, 0.7):**
  - Deckungsblock mit `tag` (`groundZones cover.blocks.iceBlock.tag`): `placeCover` vergibt die Kennung `tag + Platz` – so sind vom Boss erzeugte Blöcke Rammziele (`charge ram.tag` als Präfix, z. B. 'eis' für Arena `eisblock-…` und Deckung `eisbrocken-…`).
  - `salvo` `ahead` = Reihe (at 'row') beginnt ahead px vor dem Boss, feste Länge (Splitterreihe). `visual.bloomAt` = ab welcher Phase (0-basiert) `visual.bloom` gilt.
  - Fensterbogen der Welt-Bosse auch während der Betäubung (`bk.mode === 'stun'`). Eisblöcke mit Kennung zeichnet `bossArena._root` (`artStyle.iceBlock`), Arena-Look `worldLooks.arena.iceBlock`.
  - Eislook: Boden `snowfield`, Rand `iceRim`, Deko `frost` (Farben in `worlds.js` ice). Ymrak ist auch Turm-Boss: Arena nur in der Hauptwelt.
- **Welt-Boss-Bausteine aus WB4 (Schlackenfürst, 0.7):**
  - `ground` Layout `grid`: Platten auf einem Raster (`cell`) um die Arena-Mitte, Zellen bis `reach` um den Spieler, nie unter dem Boss, `center: true` = auch die Spielerzelle; Höchstzahl gleichzeitig = `zone.maxActive` (Schlacke 9).
  - `lash` `aimOff` (Grad) = Peitsche versetzt zum Ziel (zweiter Flammenatem). Bodenlook `slag` (groundZones). Arena-Look `basaltColumn` (= Sechseckblock). Form `slag` (enemyVisuals.drawSlag), `bloom.molten` = P3-Risse.

- **Welt-Boss-Bausteine aus WB6 (Prismenhüter, 0.7):** Skript-Arten in `bossPrisma.js` (`S.handlers`): `mirror` (Reflexions-Linie: Kette aus W_RECT-Segmenten mit `w.after`, `w.r` = Strahl-Nummer, ein Treffer je Strahl; ganze Bahn ab Start fest), `prismgrid` (Linien zwischen Pfeilern + Speichen), `regrow` (leere Arena-Plätze per `kit.terrain` add wieder einsetzen; Wuchsplätze werden in init entfernt, `kit.orig` kennt sie). Skript-Haken `allow` mit `def.needPillars`. Arena-Look `crystalPillar`; Welt-Look `cave`/`caveRim`/Deko `cave`. Tower-Datentest kennt mirror/prismgrid/regrow.
- **Welt-Boss-Bausteine aus WB7 (MIMO-Wächter, 0.7):** Portalpaare in `bossPforte.js` (Zustand `e.bk.gates`, kein Gelände, Daten `defs.mimoGuardian.gate`): `update` versetzt Gegnergeschosse einmal je Geschoss (Pool-Feld `h.gated`, in `spawnHostile` zurückgesetzt). Arten `gatefan`, `gaterun`, `gatemove`, `gatebeam`, `gatestream`; `bk.gateBusy` hält die Portale während eines Portal-Zugs fest (jeder Handler gibt es in update-Ende und `cancel` frei), `allow` sperrt Züge ohne passendes Portal. Neuer Skript-Haken `renderOver(ctx, e, kit, time)` = Zeichnung über den Warnflächen (`bossKit.renderWarn`, Ende). Alle sieben Endbosse laufen damit im bossKit; die alte Wut-Phase (`enrage`) nutzt kein Gegner mehr, die Tests prüfen sie mit einem Testgegner. `G.bossKit.clear()` in `makeWorld` (tests/enemies): ein roter Boss-Test reißt die folgenden nicht mehr mit.
- **Welt-Boss-Bausteine aus WB5 (Morvath, 0.7):**
  - `bossKit.minionDied(m, sys)` (aus `enemySystem._handleDeath`, nur Diener mit Belohnung) → Skript-Haken `onMinionDeath`. Seelenfunken = Gegner `soulSpark` (prop, 1 Leben) ohne `ownerSerial` (sonst zählten sie gegen die Diener-Grenze), erkannt über `sparkOf` + def; Skript bossMorvath.js bewegt und räumt sie.
  - `topple` `bolt: false` = Säulensturz ohne Blitz. Arena-Look `ruinPillar` (mit Schutt + offenem Grab). `visual.bloom.bloom` = zweite Aussehensstufe (Schleife in enemyVisuals.draw, je Stufe eigenes `bloomAt`).
## 4. Fähigkeiten & Talente
- Fähigkeiten-Ränge (ab 0.2) steigen automatisch mit der Stufe (`RANK_EVERY_LEVELS`, `BASIC_UNLOCK_LEVEL` in abilities.js; `skillTree.rank()`); es gibt keine Fähigkeitspunkte mehr. Alte verteilte Ränge gelten als Bestandsschutz (`legacyRanks`) bis zum Prestige. Neu freigeschaltete Fähigkeiten legt `skillTree.sync()` einmalig auf freie Plätze.
- Talente: Daten in `js/data/talents.js` (Bäume, Ebenen split/choice/keystone, Punkte), Logik in `js/systems/talents.js` (Punkte, Seiten, Regeln, `stat()`, `abilityModsFor()`) und `js/systems/talentEffects.js` (Auslöser → Wirkung, Stapel, bedingter Schaden). Talente sind reine Daten aus den Bausteinen `stats`, `abilityMods`, `damageMods`, `critMods`, `effects` (Auslöser → Bedingung → Wirkung), `stacks`, `meters`, `auras`, `conditional`, `grants` – keine Sonderlogik pro Talent; neue Auslöser/Wirkungen nur in talentEffects.js (Liste im Dateikopf, `G.talentTriggers`/`G.talentActions`) und mit Test in `tests/talentblocks.test.html`. Fähigkeiten nur für Talente: `talentAbilities` in abilities.js. Zustände aus Angriffen immer über `combat.applyStatusFromPlayer()` (skaliert Schaden über Zeit mit dem Spielerschaden). Gegner: `hasStatus()`, `applyMark()`, Stapel (`burnStacks` …), `frozenTime`. Lebensraub nur bei eigenen Treffern (nicht `noProc`). Bosse/Mini-Bosse: Betäubung bricht die Vorwarnung nicht ab. Verbündete: Treffer tragen `source: 'ally'` + `allyKind` (beast/servant/conjured/companion) und lösen `allyHit`/`allyKill` aus; Talentwerte für Verbündete (`minion*`, `beast*`, `extraBeast`, `soul*`, `noServants`) wertet `summons.js` aus, Schaden über `allyDamageMods`. Talent-Folgeschaden stößt nur zurück, wenn `knockback` ausdrücklich angegeben ist. Neue Talent-Bäume immer mit Rauchtest + gezielten Prüfungen in `tests/talenttrees.test.html`. Spielerwerte fließen über `player.talents` in die Getter. Nur eigene Treffer zählen (`noProc` = Verbündete/Folgeschaden lösen keine Talente aus); Treffer tragen `opts.source` (basic/ability/talent). Umverteilen nur zwischen den Wellen (`talents.canRespec`). Prestige: `talents.resetForPrestige()`, Endboss-Punkte bleiben.
- Ultimative (ab 0.4): `ultimates[classId]` in abilities.js (nicht in `byClass`, aber in `byId`; `ultimate: true`). talents.js erzeugt daraus je Baum das Talent `<baum>_ultimate` auf der Schlüsselstein-Ebene (`grants`; `talentEffects` der Ultimativen werden zu dessen `effects`). Baum-IDs müssen deshalb über alle Klassen eindeutig bleiben. Platz: `skillTree.ultimate()`/`idAt(ULTIMATE_SLOT)` ergibt sich aus dem Talent und wird nicht gespeichert; `equip()` lehnt sie auf 1–4 ab. Alle Eingaben laufen über `abilities.queueCast(platz)`. Klassen ohne Eintrag: keine 4. Wahl, kein Knopf. Hinweis für alte Stände: `skillTree.notice` (Migration 14 → 15) → `js/ui/ultimateNotice.js`, gelöscht erst nach Bestätigung. `confirmDialog` liefert `null`, wenn eine andere Abfrage ihn verdrängt.
- Bausteine für Ultimative (0.4, Tests in `talentblocks`): Typ `field` (ortsfest, `abilities.fields`; Wirkung im Kreis, `extendPerKill` über `abilities.onEnemyKilled`, aufgerufen von `talentFx.onEnemyDeath`), Buff-Werte `critChance`, `shotCount/shotSpread/shotPierce/shotDamage/shotStyle` (wertet `combat.fireProjectiles` nur für eigene Schüsse aus), `markOnHit` + `strikeDamage` (Markierung mit `max` stapelt, `enemy.consumeMark`). Optik immer unter Gegnern: fx-Arten `groundRing`/`pillar`, `_renderBanner`, `_renderMoon`.
- Porträt-Einblendung: `classes.js portrait` (assets/portraets/<Klassen-ID>.jpg), `js/ui/ultimatePortrait.js`, Einstellung `ultimatePortrait`. Weicht Vorwarnungen aus (`_blocked`): neue Arten von Vorwarnungen dort ergänzen. Neue Klassen brauchen nur Bild + Feld. Optional (0.9 P4, Paladin) `portraitUltimate: { light, dark }` geht vor `portrait`; `load(classId, path)` wählt mit `player.darkPath()` ('eclipse' → dark) und wird bei Klassenwahl, Laden und `talents.onChanged` aufgerufen (lädt nur bei Wechsel neu). Sichtbar ist im 1:2-Streifen nur etwa x 115–525 des 640×800-Bilds (unten rechts schmaler): Wichtiges in die Mitte.
- Kampfanzeige (0.7 M4): Lage aller Felder berechnet `G.hudFit(vw, vh, hudOpts)` in `js/ui/hud.js` (Ergebnis `G.hudLayout`; nur neu bei anderer Signatur aus Bildgröße, Einstellungen und Inhalt). Prüft Feld oben links, Welle/Boss, Menüknöpfe (gemessen von waveHud per Resize-/Mutation-Observer), Feld unten links, Fähigkeitenleiste, Quests und die Bildmitte (eigene Figur); passt etwas nicht, erst gestapelt (Leiste unter dem Feld links), dann in Schritten × 0,96 kleiner. `G.hudLayout.ok` = ohne Überdeckung (Test in `controls`). Einstellungen `hudScale`/`hudMargin` (Stufen in `effectData.hudLook`), Rand höchstens 8vmin; Knöpfe oben rechts über CSS-Variablen `--hud-dm`, `--hud-btn-scale`(`-touch`, nie < 1). Gemeinsame Zeichenhelfer: `G.hudKit`. Texte nur über Memos (`hudKit.memo`), Schriften als Konstanten.
- Neue Fähigkeiten: Daten in `js/data/abilities.js` aus den vorhandenen Bausteinen (projectile, chain, nova, zone, beam, melee, leap, dash, buff, summon, command; Zusatzwerte z. B. knockback, aura, minion-/beast-Boni). Richtungen im Fähigkeitenbaum über `branch` + `branches[classId]`. PowerShell-Hinweis: Texte mit typografischen Anführungszeichen nie per PowerShell-String einfügen (werden als Stringende gelesen) – Editor benutzen. Neue Bausteine in `js/systems/abilities.js`.
- Bausteine seit 0.5 C Teil 1 (Geistfüchsin, Tests in `abilities`): `perTail { add, mult }` (wird beim Wirken in `_withTails` mit der Schweif-Anzahl verrechnet; `hits`/`count`/`ticks`/`jumps` abgerundet), Buff-Spur `trailEvery/trailRadius/trailDuration/trailTick` (Zonen mit Optik `foxTrail`), Buff-Puls `pulseRadius/pulseInterval` + `healPerBurning/healMax` (Heilung je brennendem Gegner im Kreis, gedeckelt, Anteil der max. Leben), Nahkampf `fx: 'wave'` (Kegel-Welle), `shieldBreak` (Faktor gegen Schilde: `enemy.takeDamage(n, mult)`/`absorb`), `stun.bossSlow` (Bosse/Mini-Bosse werden statt betäubt verlangsamt). Element `spirit` (effects.js; Brand türkis über `enemy.burnSpirit`). `abilityElements` in effects.js überschreibt `params.element`.
- Bausteine seit 0.5 C Teil 2 (Tests in `abilities`): **Verwirrung** `effects.confuse { duration, eliteFactor, hit, every, seekRange, bossSlow }` – `combat.applyStatusFromPlayer` skaliert `hit` mit dem Spielerschaden (Dauer + Talentwert `confuseDuration`), `enemy._confuse` setzt den Zustand (Bosse nur verlangsamt, Elite/Entfesselte/Mini-Bosse × `eliteFactor`, normale Gegner brechen die Vorwarnung ab, Mini-Bosse erst nach ihrer Aktion), `enemyAI.updateConfused` läuft zum nächsten Gegner (`confuseFoe` + `confuseFoeSerial` gegen Pool-Wiederverwendung) und schlägt alle `every` s ohne Talente/Lebensraub/Schweif-Energie; `affixes.canAct` (Heiler heilen nicht), `hasStatus('confuse')`, Symbol Mondsicheln in `enemyVisuals.drawStatuses`, Zone `visual: 'moon'`, `drawKit.crescentPath`. **Aufladen** `chargeTime`/`chargeMoveMult` (alle Typen): `tryCast` startet `abilities.charging`, gleiche Taste = Abbruch (`'cancel'`), andere Fähigkeit bricht ab und wirkt; Mana/Abklingzeit/Schweife erst beim Auslösen (`_updateCharge` → `_commit`). **Schweife verbrauchen** `tailMin` (Pflicht, sonst `'tails'` + Hinweis), `tailMax`, `tailMult` (je verbrauchtem Schweif, Punkt-Schlüssel erlaubt), `tailsAfter`; Anzeige `tailSpendFor()` in der Fähigkeitsleiste („−n“ bzw. „n/9“) und `SpiritTails.setPreview` an der Figur. `perTail.add/mult` kennen jetzt auch Punkt-Schlüssel (`'effects.confuse.duration'`). **Verwandlung** = ein Baustein für Bestienform und Erwachen (`buff`): `basicOverride` (unverändert oder `inherit: true` + `damageMult` auf dem eigenen Grundangriff, einmal je Wirken in `_basicFor`), `transformScale` (ganze Figur größer) oder `transformForm` (Klasse zeichnet eine eigene Gestalt; Geistfüchsin: `artStyle.fox.awakenForm`, Überblendung in `classVisuals.updateLook`), `abilitySet { id: Werte }`, `cooldownRate` (+1 = Abklingzeiten doppelt so schnell). Bestienform-Daten und -Verhalten sind per Test festgeschrieben.
- Grund-Ultimative ohne Talent: `innate: true` in `ultimates[classId]` → `talentOnly = false`, freigeschaltet ab `unlockLevel` auf Platz 5/G; talents.js erzeugt dafür **keine** `<baum>_ultimate`-Talente (Geistfüchsin: die drei Ultimativ-Talente aus Teil 4 werden Varianten des Erwachens über `abilityMods`).
- Bausteine seit 0.5 C Teil 4b (Geistfüchsin, allgemein nutzbar, Tests in `talentblocks`): **Varianten** einer Grund-Ultimativen = normale Talente auf der Schlüsselstein-Ebene mit `ultimate: true, variantOf: '<ultimative-id>'` und ohne `grants` (eigene id, z. B. `aw_moonEclipse`); sie verändern sie über `abilityMods` (`add` auch verschachtelt, z. B. `basicOverride: { count: 2 }`, oder Text wie `sky: 'eclipse'`) und `effects` mit `if: { buff: '<id>' }`; Menü zeigt „Variante“ (`talents.variantInfo`). **Spielerwert `tailEnergy`** (Anteil, Geistenergie aus eigenen Treffern/Kills, `SpiritTails.onHit`) und **`tailStart`** (ganze Schweife mehr zum Wellenbeginn, `SpiritTails.reset`). **Auslöser `tailGained`** (main.js `tails.onGrow` → `talentFx.event('tailGained', null)`; Nova ohne `at` am Spieler). **Bedrohung `threat`** je Gestalt in `js/data/summons.js` (siehe Abschnitt 6). Bedingung **`allyDef`** (Gestalt-id oder Liste, nur bei Verbündeten-Auslösern). Nova-Feld **`fx: 'brushRing'`** (Talent-Nova und Fähigkeit Typ `nova`: Pinselstrich-Ring über `abilities.spawnFx`, mit Zauberlicht in `groundLight`). Himmel `sky: 'eclipse'` (Mondfinsternis) neben `'moon'`. Geistkugel verbraucht nie mehr als 4 Schweife, Geistglut-`healMax` bleibt fest (beides prüft `talents`).

## 5. Klassen & Prestige
- Neue Klasse: Eintrag in classes.js + `G.classOrder`, Fähigkeiten/Normalangriff/ggf. Richtungen in abilities.js, Elemente in effects.js, Waffen (+ ggf. Werte `classes`) und MIMO-Unikat in items.js, Zeichnung in classVisuals.js und Körper/Kopf/Waffen in equipmentLook.js, Tests in tests/classes.test.html.
- Schweife (Geistfüchsin, 0.5): Werte `classes.js → foxspirit.tails`, Logik `js/systems/spiritTails.js` (`G.SpiritTails`, eine Instanz als `player.tails`/`combat.tails`/`abilities.tails`). Nicht gespeichert; `reset()` bei Wellenstart, Niederlage und Klassenwechsel. Energie nur aus eigenen Treffern/Kills (`combat` → `onHit`, keine Hindernisse), Zusatzschuss in `onBasicAttack`, Schaden über `player.getDamageMultiplier`. Verbrauch für Teil 2: `spend(n, after)`. Anzeige: Energieleiste über den Fähigkeiten (`hud.js`), Anzahl an der Figur (`foxLook.tails`).
- Prestige: Daten in `js/data/prestige.js`, Ablauf in `performPrestige()` (main.js). `keeps`/`resets` in den Daten müssen zur Logik passen. Legendär und MIMO bleiben IMMER erhalten (Projektregel). Prestige-Boni laufen über `player.prestige`.

- Klassen-Meisterschaft (ab 0.3): Daten `js/data/mastery.js`, Logik `js/systems/mastery.js` (Slice `mastery`, übersteht Prestige und „Zurücksetzen“ – `reset()` verwirft nur den laufenden Lauf, `wipe()` löscht alles). Anbindung nur über den EventBus: hört auf `waveStarted` (mit `world`, `classId`), `waveCompleted`, `enemyKilled`, `playerDamaged` (mit `maxHp`), `defeat`, `worldSwitched`, `prestige`, `runEndRequested`; meldet `runEnded`, `masteryChanged`, `masteryReward` (main.js zeigt Ergebnisse, vergibt Belohnungen über `grantReward`, gleicht Saison-Titel mit `syncMasteryTitles()` ab). Uhr über `now` austauschbar (Tests); Saisons laufen nie rückwärts (`maxTime`). Boni über `player.mastery` (Getter), 3. Talentseite über `talents.pageLock`. Test: `tests/mastery.test.html`.

## 6. Verbündete & Begleiter
- Verbündete: Folgen/Jagen/Angreifen aller Verbündeten steckt in `js/systems/allyAI.js` (nicht duplizieren). Begleiter (`companions.js`, frei wählbar) und beschworene Wesen (`js/systems/summons.js`: Klassenbestie, Schattendiener aus Seelen, gerufene Wölfe/Ritter; Daten in `js/data/summons.js`) nutzen es gemeinsam. Beschworenes ist gepoolt, wird nicht gespeichert, hat eine harte Obergrenze (`servants.maxHard`) und trifft immer mit `noProc`. Klassen mit `summons: { souls }` bzw. `summons: { beast }` in classes.js bekommen Seelen bzw. eine Bestie.
- Begleiter: Daten in `js/data/companions.js`. Angriffe immer mit `noProc: true` (keine MIMO-Effekte durch Begleiter). Boni laufen über `player.companion`.
- Leben der Verbündeten (ab 0.3): nur Beschworenes (Bestie, Diener, gerufene Wesen) hat Leben, Begleiter bleiben unangreifbar. Leben als Anteil `hpFrac` (max. Leben = Spielerleben × `hpShare` × `hpMult` × Talente, wächst mit), Rüstung = Spieler-Rüstung × Faktor; Werte in `G.summonData.allies`. Schaden nur über `summons.damageAlly()`, Entfernen nur über `summons._release()` (erhöht `gen`, damit Gegner ein wiederverwendetes Pool-Objekt nicht weiter anvisieren). Gegner wählen ihr Ziel über `enemySystem.targetFor()` (alle 0,5 s, Bosse/Mini-Bosse immer Spieler); Treffer in `enemyAI.js` nur über `sys.damageTarget()` / `sys.hitArea()` / `sys.touching()`, nie direkt `player.takeDamage()`. Talentwerte: `minionHp`, `beastHp`, `beastArmor`, `beastRespawn`, `beastShare`, `beastThorns`, `beastSoulBond`. Test: `tests/allies.test.html`.
- Köder (ab 0.5 C Teil 4b, kein eigenes System): Gestalt mit `threat` (Gewicht in `targetFor`, Standard 1; Trugbild 8), `attack: null` (bleibt stehen, `allyAI.update`), `expireOnDeath` (meldet `allyExpired` auch beim Zerstören) und `visual.mirror` (zeichnet die Spielerfigur durchscheinend, `summons._renderMirror`). Explosion/Wirkung kommt aus dem Talent: `on: 'allyExpired', if: { allyDef }` + `explode at: 'ally'`. Bosse/Mini-Bosse bleiben immer auf dem Spieler.

## 7. Items, Shop, Crafting, Ausrüstung
- Items: Daten in `js/data/items.js`. Legendär/MIMO haben `protected: true` – jede neue Lösch-/Verkaufs-/Aufräumlogik muss das prüfen (`inventory.isProtected()`); am Boden verschwinden sie nie und werden mitgespeichert.
- Shop: Kisten in `js/data/chests.js` (Chancen in Prozent, Summe 100). Angezeigte Chancen kommen immer aus `shop.effectiveChances()` – dieselbe Funktion wird zum Würfeln benutzt (Transparenz). Item wird beim Kauf sofort ins Inventar gelegt und gespeichert, die Animation ist nur Anzeige.
- Crafting: Daten in `js/data/crafting.js`. Items haben `baseStats` (Grundwerte, werden gespeichert) und `stats` (wirksam, inkl. Verbesserung +1…+10); Werte nur über `inventory.setUpgrade()` ändern. Legendäre/MIMO-Materialien verschwinden nie (wie geschützte Items).
- Sichtbare Ausrüstung: `js/entities/equipmentLook.js` (Ebenen, Offscreen-Cache – nur bei Ausrüstungswechsel neu zeichnen). Items haben `world` (Herkunft, bestimmt die Optik). Aussehen immer über `inventory.appearanceItem(slot)` (berücksichtigt Transmog; Werte kommen weiter vom angelegten Item). Neue Grundgegenstände in `items.js` brauchen eine Zeichnung in `equipmentLook.js`. Ohne Ausrüstung bleibt `classVisuals.js` unverändert (Ausnahme seit 0.7 F1: Magier, siehe unten).
- Detailstufe (große Ansichten, z. B. Titelbildschirm): `equipmentLook.draw(…, { detail: true })`, Aussehen auch ohne Ausrüstung mit `build(classId, getItem, { bare: true })`. Dieselben Zeichenfunktionen, zusätzlich Umriss (`contour`), Schattierung (`tone`), Materialkanten (`edge`), weiches Leuchten und versetzte Teile. Immer über die Variable `detail` abzweigen – ohne sie muss jedes Pixel gleich bleiben. Neue Waffe: Haltung in `POSES` ergänzen.
- Verbündete in der Detailstufe: `allyAI.render(…, { detail: true })` → `enemyVisuals.drawDetail` (Wolf sitzend, Humanoide stehend; nutzt `equipmentLook.withDetail`).
- MIMO-Rüstung, Umhang, Stoff und Schuhe tragen die Klassenfarbe (`cosmic(def)` in `equipmentLook.js`, abgeleitet aus `body`/`outline`, einzelne Werte über `colors.cosmic` in `classes.js`). Waffen und Schild bleiben kosmisch.
- **Magier seit 0.7 F1:** eigene Zeichnung `js/entities/mageLook.js` (`drawTop` Draufsicht, `drawFront` Titelfigur), Farben/Regeln in `G.artStyle.mage`. Grundlage bleibt `equipmentLook.build` (kein zweites System): Hut = Helm-Platz (Stirnreif/Helm/Kapuze), Fächer-Umhang + Gewand = Rüstung (Robe/Brustpanzer/Lederwams), Stab/Zauberstab = Waffe (Kugel/Buch zeichnet `equipmentLook.drawMageHeld`), Stiefel = Schuhe; jedes Teil zeigt Seltenheit (Episch Violett, Legendär heller Goldsaum, MIMO Türkis) und Herkunftswelt (`worldTint`). `equipmentLook.draw` leitet den Magier an `drawMage` weiter (Auren, Flügel, Füße, Schimmer bleiben gemeinsam, MIMO dort über `mimoTint` Türkis). Der Spieler-Magier baut sein Aussehen immer mit `{ bare: true }` (Umhang schwingt auch ohne Ausrüstung). Vorgebacken: Umhang, Körper, Leuchtrand (ab `rimFrom` MIMO-Teilen; heller Außenschein auf Böden mit Abdunklung) in drei LRU-Speichern (Spiel, Inventarvorschau `opts.preview`, Titel); pro Bild live nur Stab mit rechter Hand, schwebende Kristalle und die Deckkraft des Rands. Die Deckkraft des Aufrufers (unsichtbar, tot) bleibt erhalten. MIMO beim Magier ruhig: ein dünner Bodenring (entfällt bei Set-Aura), kleinere Flügel, türkise Funken am Rand (`build`: `fx.color`), kein Ring über Hut/Rüstung; MIMO-Metall `mimoMetal`, Gold nur Legendär. Angriff: `drawStaffTop` stößt bei progress 0 gerade nach vorn (Zeichnung, Schaden bleibt in `player.update`). Prüfung: `tests/polish.test.html` „Magier 0.7 F1“ und „… Runde 2“.
- **Eigene Zeichnung je Klasse (ab 0.7 F3):** `js/entities/<klasse>Look.js` mit `drawTop` (Spiel, Inventar) und `drawFront` (Titelfigur), ausgewählt in `equipmentLook.classLook`; Farben/Maße `G.artStyle.<klasse>`, gemeinsame Helfer `G.drawKit.fig`. Optik-Felder: `glow` (MIMO-Leuchten in Klassenfarbe), `hands` (Lage der Ring-Auren). Feuer der Spielfigur je Klasse über `effectData.classElementLooks` (Magier `mageFire`, sonst `goldFire`), nie orange.
- **Krieger seit 0.7 F3:** eigene Zeichnung `js/entities/warriorLook.js` (`drawTop`, live ohne Zwischenspeicher, keine Objekte pro Bild), Farben/Maße in `G.artStyle.warrior`. `equipmentLook.draw` zeichnet Auren, Flügel, Füße und Schimmer wie bisher und zweigt danach zu `warriorLook.drawTop` ab (Detailansicht = Titelfigur von vorn `warriorLook.drawFront`, live, Waffe vor dem Körper aufgestützt; Inventarvorschau bleibt Draufsicht); ohne Ausrüstung über `classVisuals.drawWarrior`. Rang je Teil aus `look.pieces` (Helm, Rüstung, Waffe), Waffenform aus `weapon.baseId`, Schwung aus `attack.arcDegrees`/`attack.range` (nur Zeichnung). Der alte Krieger-Pfad in `drawDetail`/`drawTopView` wird nicht mehr erreicht. Prüfung: `tests/polish.test.html` „Krieger 0.7 F3“. Fähigkeiten-Optik über Daten-Schlüssel (nur Zeichnung): `params.fx` 'heavy'/'cross' → Effektarten `heavySlash`/`crossSlash` (`abilities._renderWarriorSlash`, Doppelschlag wechselt die Seite über das Vorzeichen von `fx.arc`), `params.ring` 'shield'/'thin' (nicht `aura`: das ist eine Farbe für `player.buffs.aura`) → Buff-Aura in `renderTop` (`_renderShieldRing`, dünner weißer Ring); Farben `G.artStyle.warrior.fx`; Prüfung `tests/abilities.test.html` „Krieger 0.7 F3 Fähigkeiten“.
- Elemente (`effects.js`): `arcane` und `void` gehören dem Magier (Türkis/Gold, Petrol/Gold). Magische Fähigkeiten anderer Klassen nutzen `force`, der Nekromant `shadow`. Zweite Farbe eines Strahls oder Schwarzen Lochs: `params.core`.
- Titelbildschirm, Weltszenen: reine Daten in `js/data/titleData.js` (`scenes[<Welt-ID>]`, Felder dort erklärt), gezeichnet von `js/ui/titleBackdrop.js` (stehendes Bild + Leuchtbild einmal je Größe/Szene, live nur Teilchen, Nebel, Blitze, Kerzen). Neue Welt: Szene + Symbol `trophy-<Boss-ID>` in `icons.js`, sonst nichts (Test `title`). Sturmgipfel: Bausteine `clouds`, `flash` (ferne Blitze), `drift` mit `stretch` (Windstreifen) gibt es schon. Unterer Himmel immer warm.
- Titelbildschirm, Bildfläche: scrollt mit dem Inhalt, beim Scrollen wird nichts neu gezeichnet. Unter 900 px steht alles untereinander (gleiche Grenze in `titleScene.js` und `style.css`), unter 640 px Handy-Raster. `_watchSpeed` senkt die Auflösung, wenn es dauerhaft unter ca. 40 Bilder/s läuft.
- Banner: Farben `titleData.bannerColors`, sonst `body`/`trim` der Klasse. Neue Speicherschlüssel müssen in `datenschutz.html` Abschnitt 5 stehen (Test `title`; Wortlaut nur mit Freigabe des Nutzers).
- Große Flächen des Spielers dürfen nichts verdecken: Füllung höchstens ca. 20 % deckend, Wirkbereich als klarer Rand, unter Gegnern zeichnen. Geschosse: `ground: true` in `ORB_KINDS` (`projectile.js`) → `combat.renderGround` statt `renderEffects`. Schattenwesen: `summons.renderGround` mit Rand `servants.rim`.
- Größe einzelner Verbündeter nur über `s.radius` ändern (Trefferfläche = Zeichnung). Rein optisch wächst nur die Bestie (`beastScale`).
- Gezeichnete Symbole (seit 0.5 für alle Items, keine Emojis mehr): Daten `js/data/icons.js` (Pfade im Raster 64 × 64, Schlüssel = `baseId`; `frames` = Seltenheitsrahmen nach Stilblatt 19 und `slot` = Silhouette leerer Plätze), Zeichnen/Cache `js/ui/icons.js`: `G.icons.draw(ctx, id, x, y, size, accent, ratio, frame)` / `drawItem(ctx, item, x, y, size, framed)` fürs Canvas (HUD-Leiste, Beute am Boden; Cache ohne Strings je Bild), `itemHtml(item, size, framed, cls)` / `slotHtml(slot, size, cls)` für HTML-Vorlagen (`<img>` mit zwischengespeicherter Adresse), `element()` fürs DOM. **Zellen mit CSS-Seltenheitsrahmen (Inventar, Ausrüstung) bekommen das Symbol ohne gezeichneten Rahmen** (`framed: false`), sonst doppelt; gezeichnete Rahmen: HUD, Boden, Shop-Ergebnis, Crafting-Verbessern. Leere Plätze: `slots[].symbol` in `items.js`. Neue Grundgegenstände brauchen einen Eintrag in `icons.js` (Tests `title`, `items`). Materialien/Rezepte haben noch Emojis (→ 0.6, `docs/roadmap.md`).
- Umbenannte Grundgegenstände: interne ID bleibt, Name über `G.t()`, alte Namen in `formerNames` – `inventory.deserialize` ersetzt das ganze Wort im gespeicherten Itemnamen (keine Migration; Beispiel `sandals` → „Schleichschuhe“, 0.5). `droppable: false` = Basistyp wird nie zufällig erzeugt (Waffen der noch nicht spielbaren Geistfüchsin `foxspirit`).
- Patchnotes-Karte auf dem Titelbildschirm: Feld `short` in `js/data/patchnotes.js` (höchstens 3 Zeilen mit je 45 Zeichen, nicht im CHANGELOG). Jede neue Version braucht es (Test `patchnotes`).

## 8. Quests & Rangliste
- Quests/Erfolge/Titel: Daten in `js/data/quests.js`. Geheime Erfolge dürfen in der UI vor der Freischaltung weder Name noch Bedingung zeigen.
- Rangliste: `leaderboard.reset()` behält absichtlich alle Einträge (übersteht "Spielstand zurücksetzen").

- Titel-Texte immer über `G.titleName(id)` (js/systems/quests.js) – kennt Quest-/Prestige-Titel und die Saison-Klassentitel der Meisterschaft (`mastery_<klasse>`, beide Formen „m / f“).

## 9. UI, Effekte, Einstellungen, Geräte
- HUD-Buttons oben rechts sind kompakt (Symbol + Taste); neue Menüs dort ergänzen und in `menus` (main.js) eintragen, damit immer nur eins offen ist.
- Effekte/Klänge/Einstellungen: Daten in `js/data/effects.js` (Partikel-Vorlagen, Elemente, Welt-/Seltenheitsoptik, Klänge, Qualitätsstufen). Partikel nur über `G.ParticleSystem` (gepoolt, Limit je Effektqualität), Klänge über `G.AudioSystem` (Web Audio, keine Dateien; UI nutzt `G.sfx(id)`). Effekte sind reine Anzeige: Systeme bekommen optional `particles`/`audio`/`camera` gesetzt und laufen ohne sie unverändert.
- **Element-Optik je Klasse (0.7 F2):** Das Spiel-Element bleibt (z. B. `fire` für Talente, Brennen, Schadensfaktoren); nur das Aussehen wird über `G.effectData.classElementLooks` getauscht (`drawKit.setLookClass` aus `player.refreshLook`, Abfrage `drawKit.elementLookId(id)` / `elementLook(id)`). Nie `elements[id]` direkt für Spieler-Optik nehmen; Verbündete (`allyKind`) und Gegner behalten das Original. Magier-Farben in `G.effectData.mageFx`.
- **Zeichenebenen (0.7 F2, AD 13):** eigene Zauber (`abilities.renderTop`) und Geschosse/Explosionen (`combat.renderShots`) werden in `main.js` vor `enemySystem.renderZones`/`hazards.renderGround`/`enemySystem.render` gezeichnet, also unter allen Gegnerwarnungen; oben bleiben nur Partikel und `combat.renderNumbers`. `combat.renderEffects` = beides (Testseiten).
- **Beute-Optik:** Farben und Maße in `G.itemData.dropLook` (Säulen vorgebacken in `itemVisuals`), MIMO-Bodenrahmen `mimoDrop` in `G.iconData.frames`; MIMO-Leuchten `dropLook.mimoGlow` als vorgebackenes Sprite (`itemVisuals.prewarm()` aus `main.js`). Namen dicht liegender Beute weichen pro Bild nach oben aus (`pickups._nameY`, Abstand `dropLook.nameGap`, feste Float32Array-Puffer, keine Allokation).
- **Schadenszahlen (0.7 F2b):** Treffer immer über `damageNumbers.spawnHit(ziel, x, y, betrag, krit)` – gleicher Gegner + gleiche Krit-Art innerhalb `config.combat.damageNumberMerge` s wird addiert; höchstens `damageNumberCap` Schadenszahlen gleichzeitig (+`damageNumberCritExtra` für Krits); Hinweise (Glüglü, Items, Stufe) über `spawn()` sind nie begrenzt. Nahe der Figur (`damageNumberNearFade` px) auf `damageNumberNearAlpha` ausgeblendet. `owner` wird beim Freigeben gelöscht.
- **Einschläge (0.7 F2b):** `drawKit.impact(ctx, stil, x, y, r, t, farbe)` – `flame` (dünner Ring + Flammenzungen) und `spark` (Ring + Funkenstrahlen), Maße in `G.effectData.mageFx.impact`. `combat.spawnEffect(..., own, style)`: mit `style` keine Druckwelle; nur eigene Effekte mit Magier-Optik setzen einen Stil.
- Einstellungen (`settings`-Slice): `reset()` behält die Werte absichtlich (wie Rangliste). Anwenden zentral in `applySettings()` (main.js). Bildschirmwackeln nur über `camera.shake(0..1)` – reiner Anzeige-Versatz, Zielen nutzt weiter `renderX/renderY`.
- Schmale Bildschirme (< 640 px): main.js zeichnet das Canvas-HUD skaliert (`hudScale`), die Questliste erscheint erst ab 700 × 520 px; HUD-Buttons werden per CSS zur Spalte rechts.
- Touch: `js/ui/touchControls.js` (Joystick → `input.virtualAxis`, Tippen rechts = Zielen/Angriff, Fähigkeits-Buttons). Aktiv erst ab der ersten Berührung.
- Texte (ab 0.3): Anzeige-Texte nur über `G.t('bereich.name', { werte })` (`js/core/i18n.js`), Texte in `js/data/lang/de.js` (Deutsch = Standard und Rückfall; fehlt ein Schlüssel überall → `⟦schlüssel⟧`). Mehrzahl als `{ one, other }` mit `count`. Schlüssel immer als fester Text schreiben (kein `G.t(variable)`) – `tests/i18n.test.html` prüft, dass jeder verwendete Schlüssel in de.js steht und jeder Eintrag benutzt wird. Zahlen vorerst weiter mit `toLocaleString('de-DE')` an der Aufrufstelle. Neue Testseiten, die Spieldateien einzeln laden, binden `lang/de.js` + `core/i18n.js` direkt nach `config.js` ein. Feste Texte in `index.html` tragen `data-i18n="schlüssel"` (bzw. `data-i18n-title`/`-aria`/`-placeholder`), der deutsche Text bleibt zusätzlich im HTML stehen; `G.i18n.apply()` setzt sie beim Start (main.js). Elemente mit `data-i18n` enthalten nur Text (sonst Text in ein `<span>` packen); absichtlich nicht übersetzte Texte (Tastennamen, Codeformat) bekommen `translate="no"`. Texte in Konstanten, die beim Laden entstehen, als Funktion schreiben (`label: () => G.t('…')`), damit ein späterer Sprachwechsel greift. Grammatik nie aus Bausteinen zusammensetzen (z. B. „Episch“ + „es“) – je Fall ein eigener Schlüssel; Mehrzahl über `{ one, other }`.

### Steuerung (ab 0.4)
- Nie feste Tasten abfragen: Aktionen mit Standardbelegung stehen in `js/data/controls.js`, Abfrage über `G.controls.matches(e, 'aktion')`, `isHeld(input.down, 'aktion')`, `pad('aktion')` (`js/core/controls.js`). `tests/controls.test.html` durchsucht alle Dateien aus `index.html` nach festen Tasten. Neue Tasten/Knöpfe: nur eine Aktion ergänzen. `context` legt fest, wo sich Belegungen widersprechen dürfen; `padContext` ersetzt `context` am Controller (Schnellmenüs nur im Kampf). Tausch beim Umbelegen: `planBinding()` (ändert nichts), Oberfläche `js/ui/bindingsView.js`, `controls.capture` fängt die nächste Eingabe ab. Neue belegbare Aktion: auch in `NAMES` (bindingsView) benennen.
- Menüs per Controller: `js/ui/focusNav.js` auf dem obersten `.overlay` (`topMenu()` in main.js, höchster z-index). Neues Menü = `class="overlay"`, in `menus` eintragen, optional `back()` für Zwischenebenen. Auszeichnung: `data-focus` (beim Öffnen gewählt), `data-tabs` (Reiterleiste, aktiver Knopf `.active`), `tabindex="-1"` für anklickbare Nicht-Knöpfe. X löst `contextmenu` aus. Nach einem Neuaufbau findet `ensure()` das Element über `id`/`data-*` wieder, also Listen mit `data-…` kennzeichnen. Textfelder: `G.padKeyboard`. Übersicht aller Menüs: `js/ui/menuOverview.js` (liest `.hud-buttons`). Nur bei `controls.device === 'pad'` aktiv, Maus/Tastatur unverändert.
- Texte je Gerät: nie Tastennamen oder „Maus…“ in Texte schreiben (Beschreibungen: „Zielpunkt“, „Zielrichtung“). `js/core/controlTexts.js`: `hint()`, `tag()`, `slotLabel()` für Canvas/Meldungen (zwischengespeichert), `data-control-text="name"` fürs DOM, `data-menu-action`/`data-close-action` für Knöpfe. Gerät: `controls.device` ('keys'/'pad'/'touch'), auch als `body[data-device]` für CSS. Beim Wechsel wird nur Text gesetzt, nie ein Menü neu gebaut (sonst ginge ein Klick verloren).
- Eigene Belegung: Einstellung `bindings` (nur Abweichungen, geprüft von `controls.normalize`), gilt fürs Gerät. Ändern über `settings.set('bindings', …)`.
- Controller: `js/core/gamepad.js`, abgefragt über `loop.onFrame` (auch in Pausen). Linker Stick → `input.virtualAxis`, rechter Stick → `aimPoint` (Werte in `controlData.pad`), Angriff → `input.padAttack`, Rest über `onPress(aktion)` in `main.js`. `input.aimSource` ('mouse'/'pad') entscheidet, wer zielt. Angriff immer über `input.attackHeld()` abfragen. Nur `mapping: 'standard'`. Tests ersetzen `gamepad.source` und `gamepad.hasFocus`.

### Zeichenhilfen und Stildaten (eingebaut seit 0.5 Etappe B; Rest des Entwurfs folgt mit Etappe C)
Regeln dazu: `docs/art-direction.md` Abschnitte 11–19. Entwurf (nie hochladen): `entwurf/stilprobe/artStyle.js`, `drawKit.js`,
`foxVisuals.js`, Testseite `entwurf/stilprobe-geistfuechsin.html`.
- **Daten** `js/data/artStyle.js` → `G.artStyle` (deepFreeze), eingebaut: `danger` (Farbrollen Gefahr), `warn` (Deckkraft, Innenrand,
  Puls 3 Hz, `denseFrom` 24), `variant` (Ringabstände [8, 4,5], Atmen 0,6 Hz, max. 2 Plaketten, `symbolSize`); seit C Teil 1 auch
  `figure` (Umriss, Atmen), `shadow` und `fox` (Einheit 18, Farben inkl. Halsband, Schweif-Maße, `swing`, `awakenScale` 1,3, `glow`).
  Später aus dem Entwurf ergänzen: `ally`/`ui`, `feel`. Nicht wiederholen: Klassenfarben (`classes.js`), Spielerradius; Symbol-IDs
  stehen nur in `drawKit.SYMBOLS`.
- **Zeichenhilfen** `js/entities/drawKit.js` → `G.drawKit`, geladen VOR `classVisuals.js`/`enemyVisuals.js` (liest `G.artStyle` erst
  beim Zeichnen): `rgba(hex, a)` (nur `#rrggbb`; Cache Map je Farbe + Array je 0,025-Stufe, kein Schlüssel-String;
  `enemyVisuals.hexAlpha` ist Alias), `circle` (die gemeinsame Kreisfunktion; `classVisuals`/`enemyVisuals` nutzen sie,
  `equipmentLook.circle` bleibt bewusst die Detail-Variante mit Schattierung), `circlePath`, `ring`,
  `warnCircle(ctx, x, y, r, progress, t, dense)`, `warnRect(ctx, x, y, angle, len, halfWidth, progress, t, dense)`,
  `warnCone(ctx, x, y, angle, half, r, progress, t, dense)`, `variantRing(ctx, x, y, r, t)`, `variantSymbols(ctx, x, y, ids, n)`,
  `prewarm(G.enemies)` (in `main.js` beim Start), `SYMBOLS` (fast, shield, frenzy, explode, split, heal); seit C Teil 1 `outline`,
  `shadow`, `glowSprite`/`groundGlow` (radiales Sprite je Farbe, gecacht) und `sigil` (Zeichenkreis); seit C Teil 3 `hitFlash`,
  `brushStroke`, `light`, `darkness`, `groundMark` (Abschnitt „Spielgefühl“ unten).
- **Warnungen:** alle Gegner-Vorwarnungen (`drawTelegraph`: Nahkampf Kreis/Kegel, Ansturm, Explosion, Wirbel-Orte, Druckwelle) und
  Bodenflächen (`drawGroundAoe`, damit auch Welt-Einschläge) nutzen `warn*`. `dense` = ab `warn.denseFrom` gleichzeitigen Warnungen
  (`enemySystem.dense`, einmal je Tick in `update`): ohne orangen Rand und Fortschrittsring, Füllung +0,06 – nötig für die 12-ms-Grenze
  (jeder Strich kostet beim Software-Rastern gleich viel; große Sprites und gebündelte Pfade waren langsamer). Kartenweite Muster
  (`worldHazards._patternPath` + `drawKit.warnFill`/`warnEdge`/`warnInner` auf beliebigen Pfaden), Sturmwand-Rand und
  Stromwand-Vorwarnung (`warnRect`) nutzen seit 0.5 B Teil 2 dieselbe Warnform. Gemalte Welten (0.7 WO): Boden, Rand
  und Deko-Bilder in `js/world/worldLooks.js` (Farben in `worlds.js`, beim Weltwechsel vorgezeichnet); MIMO-Farben nur 50–320°, Rot/Orange nie
  (Test „MIMO-Dimension (0.7 WO2)“ in `worlds.test`, Vulkan: Rot/Orange ≤ 47 % im Test „Vulkan (0.7 WO1)“).
- **Entfesselt:** Ring und Plaketten sind einmal gerenderte kleine Sprites (doppelte Auflösung, je Radius bzw. Symbol) – Striche je Bild
  kosteten bei 80 Entfesselten ≈ 5 ms.
- **Regeln für die Helfer:** keine Allokation je Bild (Farben über den Cache, Verläufe/Ringe nur in Sprites), Zustand des Canvas
  zurücksetzen (`globalAlpha` des Aufrufers übernehmen; `lineCap`/`lineJoin`/Mischmodus zurück), nur zeichnen, nie Zustand verändern.
- **Gegnerschatten** (seit C Teil 3): `enemyVisuals.draw` nutzt `drawKit.shadow` (gleiche Maße wie vorher, `artStyle.shadow`).
- **Formen-Bilder (seit C Teil 3b, Leistung):** normale Gegnerformen sind in Ebenen zerlegt (`L_*` in `enemyVisuals.js`: `motion` =
  Bewegung der ganzen Form, `under`/`over` = bewegte Teile live, `body` = fester Teil, `base` = Grundgestalt, `phases` = fester Teil
  wiederholt sich periodisch, nur Gewitterwolke 16 Phasen je π s). `drawShape(ctx, def, r, t)` setzt `body` als Bild (doppelte
  Auflösung `drawKit.SPRITE_SCALE`, beim Aufbau per `getImageData` auf den sichtbaren Rand zugeschnitten – nur beim Aufbau, nie je
  Bild), Schlüssel `def.visual` + Radius (0,5 px) + Phase, höchstens `SPRITE_MAX` 160 Bilder (danach Cache leeren). Bosse, Mini-Bosse,
  Hindernisse und die Detailstufe (`pen`) zeichnen live über `SHAPES` (dieselben Ebenen). `prewarm(G.enemies)` beim Start,
  `clearSprites()` bei Wechsel von Effektqualität/Pixeldichte (`main.js`). Neue Form: Ebenen nur, wenn sie viele Umrisse hat
  (Messung: Umriss ≈ 5,5 µs, Füllung ≈ 2 µs, gedrehtes Bild ≈ 3 µs + 7 ns je Pixel) – Windgeist bleibt deshalb live. Fester Teil hinter
  einen bewegten rücken nur, wenn sie sich nicht überlappen; Canvas-Zustand (lineJoin/lineCap) in `under`/`over` selbst setzen.
  Messwerkzeuge (nur lokal): `Ausgaben/messung/zeichnen-bench.html` (Aufschlüsselung je Abschnitt), `formen-bench.html` (µs je
  Form), `vergleich.html` (Vorher/Nachher-Bild gegen `alt/enemyVisuals-alt.js`), Start über `Ausgaben/messung/bench.ps1`.
- **Geistfüchsin (eingebaut C Teil 1):** `DRAWERS.foxspirit` in `classVisuals.js` (`drawFoxSpirit(ctx, def, r, progress, swing,
  look, gear)`, inkl. `awakenScale` und Atmen), Bodenebene `GROUND_DRAWERS` (`drawGround`: Schein, Zeichenkreis ab 9 Schweifen,
  Schatten) über `player.renderGround` unter den Gegnern. `player.foxLook` (Schweife, `grow`, `swing`, `moving`, `time`, `awaken`;
  nicht `player.look` = Ausrüstung) entsteht in `setClass` über `classVisuals.createLook()` und wird nur in `update(dt)` über
  `updateLook(look, dt, vx, vy, facing, maxSpeed)` verändert (dt gekappt). Die Figur wird live gezeichnet (kein Körper-Cache):
  `equipmentLook.drawFox` (Auren, Flügel, Füße, Figur mit `foxGear`, Waffe `drawFoxWeapon`, Schimmer); `CLASS_WEAPON` gilt nicht
  für sie. Trefferkreis bleibt Radius 16. Porträt: per Code aus `entwurf/portraet-geistfuechsin.js` (nie hochladen).
  Fuchsgestalt (C Teil 3, vom Nutzer freigegeben): `foxAwakened` nach Entwurf `awakened()`, `fox.awakenScale` 1,6, `fox.awaken`
  (Versatz, Schweifansatz an der Hüfte, Schweiflänge), `fox.flame.spread` 205° (fester Fächer).
- **Spielgefühl (eingebaut C Teil 3, Werte in `artStyle.feel`, Budget je Effektqualität `low/medium/high`):**
  - **Treffer-Stopp** `js/core/hitStop.js` (`G.HitStop`): `request(s)` (gekappt auf `feel.hitStop.cap`; Mindestabstand `gap` 1 s
    von Beginn zu Beginn, gilt für alle Auslöser → höchstens ein Stopp je Sekunde, seit C Teil 3b),
    `tick(dt)` → true = Spielwelt anhalten. `main.js update()` springt dann nach `camera.update`/`waveHud.update` zurück (Eingaben
    bleiben gepuffert), `render` zeichnet mit alpha 1. Auslöser: `combat.dealDamage` bei Krit ≥ `critShare` × Gegnerleben gegen zähe
    Ziele (`G.HitStop.tough`: Kategorie in `feel.hitStop.critOn` = Elite/Mini-Boss/Boss oder Entfesselt; normale Gegner nie), nur
    `source` 'basic'/'ability' ohne `noProc`/`repeat`; Ultimative (`abilities.onCast`), Boss-Phase (`onBossPhase`, `feel.hitStop.boss`).
    Dauerschaden: DoT läuft in `enemyAI` direkt über `e.hp`; Puls/Flächen-Ticks/Strahl rufen `abilities._repeatOpts` (`opts.repeat`).
    Einstellung `hitStop` (Standard an, `settingsDefaults`; fehlt in alten Ständen → Standard, keine Migration nötig).
  - **Aufblitzen:** `drawKit.hitFlash(ctx, x, y, r, k, noRing)` (Fläche immer, Ring nur für `feel.flashRings[q]` Gegner je Bild:
    `enemyVisuals.beginFrame(n)` aus `enemySystem.render`).
  - **Gegner-Tod:** Pool `enemySystem.dying` (höchstens `feel.dyingMax`, Eintrag `{ def, x, y, r, facing, t, time }`), `_dissolve(e)`
    statt Trümmern (Bosse/Mini-Bosse zusätzlich wie bisher Trümmer/Konfetti), Funken `particles.emit('dissolve', …)` genau
    `feel.deathSparks[q]` (nicht mit der Dichte verrechnet), gezeichnet über `enemyVisuals.drawDying(ctx, d, k)` unter den Lebenden.
  - **Bodenspuren** `js/systems/groundMarks.js` (`G.GroundMarks`, `combat.groundMarks`): Pool, Obergrenze `feel.groundMarks[q]`
    (älteste weicht), verblassen in `feel.markLife`; Quellen: Explosionen von Elementen mit `mark` (`effectData.elements`, 0.5 nur
    `spirit`) und Pfotenspur in der Verwandlung `fox.awakenForm` (`trackPlayer`). Gezeichnet nach der Abdunklung (Fuchsfeuer leuchtet).
  - **Licht am Boden** `js/systems/groundLight.js` (`G.GroundLight`): direkt nach `world.render`. Abdunklung je Welt-ID
    (`feel.darkness`, ab `feel.darkFrom[q]`) mit `drawKit.darkness` (Sprite in Zielgröße + 4 Rechtecke); Zauberlichter
    (`drawKit.light`, additiv, Sprites je Farbe/Größe) unter Spieler-Geschossen, Zonen und Feldern – in dunklen Welten alle Klassen,
    sonst nur Klassen mit `spellLights` (0.5: Geistfüchsin) auf Böden unter `feel.lightGround`. Budget `feel.lights[q]` (Lichtkreis
    des Spielers zählt mit). Lichtfarben im Bereich 0–35° → warmes Weiß (`GroundLight.safeColor`).
  - **Pinselstrich (nur Geistfüchsin):** `stats.brush` 'sweep' (ersetzt den Hieb) bzw. 'roar' (zur Schockwelle) → Fx 'brush'/'brushRoar'
    in `abilities._renderGroundFx` über `drawKit.brushStroke`; Richtung wechselt je Schlag. Andere Klassen in 0.6 über dieselben Daten.
- **Messen:** jede Stufe gegen volles Spielfeld im Leistungstest von `tests/worlds.test.html` (Grenze 12 ms); `getImageData` je
  Bild nur in Tests, nie im Spiel. Messung C Teil 3 (Aeryx Phase 3 + 79 Gegner, Schattenreich-Boden, 1280 × 720, Hoch): ohne neue
  Effekte 11,5–12,1 ms, mit 12,5–13,3 ms (Mehrkosten ≈ 1 ms nach Budgetsenkung: Lichter 1/5/8, Funken 4/6/10, Ringe 0/4/6;
  Abdunklung als Sprite in Zielgröße 0,6 → 0,2 ms). C Teil 3b (Formen-Bilder, Median aus 5 Läufen, Grenze/Szenario unverändert):
  ohne neue Effekte 11,84 → 9,28–9,32 ms, mit 12,58 → 10,14–10,43 ms. Aufschlüsselung vorher: Formen normaler Gegner 6,8 ms (davon Details
  5,2), Weltgefahren/Aeryx-Muster 1,85, Warnungen 1,47, Boss-Form 0,74, Schatten 0,67, Lebensbalken/Ring/Aufblitzen je ≤ 0,23.

### Symbole statt Emojis (0.7 S1–S3, Restliste M4)
- Canvas (HUD): `G.icons.draw` (gebacken, Cache) mit Rückfall auf das alte Emoji. Turm-Vorräte: Daten `art` in `tower.js` (`sup-potion`, Buffs
  `bd-<Wirkung>`, Knopf `sup-buff` in `hud.js`), Farbe der Abzeichen aus `G.symbolData.badgeColors` nur für `bd-`-Ids.
- DOM-Menüs: `G.menuIcons` (SVG, `lock`, `check`, `warn`, `tower` …). Gesperrt-Hinweise im Talentbaum über `lockNote()` (skillTreeMenu), im
  Turm-Menü `mi()`; die Texte in `de.js` enthalten kein Emoji mehr (das Symbol kommt aus dem Code). Klassen `.lock-ic`/`.mi-ic` (≥ 16 px).
- Talente/Fähigkeiten breit (≥ 700 px): `.skill-head` ist sticky im Scrollbereich `.skill-scroll`, Eckrauten liegen per `#skill-tree .skill-panel::after` darüber.

### Musik und aufgenommene Klänge (0.7 U1)
- **Begrenzer am Ausgang (0.7 M4):** `master → DynamicsCompressor → trim → destination` (`AudioSystem._limiter`, Daten `musicData.limiter`,
  Schwelle −2,5 dBFS, Knie 2, 20:1, 1 ms / 250 ms). Chromium hebt alles unter der Schwelle um ≈ 1,09 dB an (Ausgleichsverstärkung des
  Kompressors) → `trimDb −1,09` nimmt das zurück. Bei geänderten Werten nachmessen: `Ausgaben/0.7-werkzeug/audio/begrenzer-messung.js`
  (über `shot.ps1`, misst vor/nach dem Begrenzer); Test music prüft ±0,15 dB bei leisen Signalen und < 0 dBFS bei +6 dBFS.
  Neue Ton-Knoten immer an `master` oder eine Gruppe hängen, nie direkt an `destination`.
- **Herkunft:** Musik und Soundeffekte wurden mithilfe von OpenAI Sound für MIMO erstellt und nachbearbeitet. Im Spiel steht der Hinweis
  unter Einstellungen → Ton (`settings.musicCredit`) und bei „Mitwirkende“ (`title.creditsSound`). Das unhörbare Wasserzeichen (SynthID)
  bleibt in den Dateien, nicht gezielt entfernen. Musik nie als von Menschen gemacht ausgeben; Steam: KI-Inhalte im Fragebogen angeben.
  Hochgeladen werden nur die komprimierten Fassungen in `js/music/`; die WAV-Originale bleiben lokal in `Ausgaben/0.7-musik/` (Klang-Plan dort).
- **Dateien:** `js/music/<file>.js` = Ogg Opus als base64 (`G.musicPacks[file] = { kind: 'loop', loopStart, loopDur, rms, peak, data }`,
  kurze Klänge zusammen in `js/music/sfx.js` mit `items`). Grund: der Updater 0.6.1 nimmt nur .js unter js/ (keine Tondateien), und file://
  verbietet fetch – <script> geht. Erzeugt mit `werkzeuge/musik/packen.js` (Electron aus desktop/node_modules, WebCodecs AudioEncoder,
  72 kbit/s Musik, 64 kbit/s Klänge, kein ffmpeg nötig):
  `& desktop\node_modules\electron\dist\electron.exe werkzeuge\musik\packen.js [id,…] [--proben]`. Quellen und Anlauf-Schnitt in
  `werkzeuge/musik/liste.js`; --proben schreibt Nahtproben nach Ausgaben/0.7-musik/opus-proben. Naht: der Packer legt 0,25 s Ende vor und
  0,25 s Anfang hinter das Stück, misst den Decoder-Versatz und schreibt loopStart/loopDur; beim Laden blendet `_seamBlend` die letzten
  20 ms vor loopEnd in den Vorlauf über (gleiche Rechnung im Packer) → nahtlos. Angriffe: Anlauf bis 25 ms vor der lautesten Stelle
  abgeschnitten, 4 ms eingeblendet. Grenzen von 0.6.1 prüft `tests/musik.node.js` (Endungen, ASCII, ≤ 8 MB je Datei, ≤ 40 MB entpackt,
  ≤ 20 MB gepackt, Ziel ≤ 16 MB; Stand 12,8 MB gepackt).
- **Daten** `js/data/music.js` (`G.musicData`): tracks (Datei + Feinabgleich db), worlds (Welt-Id → Stück), boss (stems, stageDb, map je
  Phasenzahl, stageFade), level (target −18 dB, fade, fadeIn, pause, seam, decodeRate 32000), ambience (Turm-Kulisse bei Musik), duck
  (Warnklang → [Tiefe, Dauer]), samples (Klang-Id → db, pitch, vary, rapid [s, Faktor, Tiefpass]).
- **Logik** im bestehenden `AudioSystem` (kein zweites System): Bus music (Regler `musicVolume`) → musLevel (Pause/Niederlage) → musDuck →
  master. `setMusic(key, stage)` lädt erst und blendet dann über (das laufende Stück spielt solange weiter); Boss = drei Quellen mit gleicher
  Startzeit, Phase → nur Gain-Überblendung. Shop merkt die Stelle des vorigen Stücks (`mus.resume`). `preloadMusic('boss')` eine Welle/Ebene
  vorher. `_musicGc` gibt alles frei, was nicht spielt, ausblendet, gewünscht, vorgemerkt oder für die Shop-Rückkehr nötig ist; der Text
  der Datei wird nach dem Dekodieren freigegeben. `play(id)`: Aufnahme vor erzeugtem Klang; `type: 'none'` in effectData.sounds = nur Aufnahme;
  Klänge aus `duck` umgehen das Stimmenlimit und senken die Musik ab. Läuft Musik, ersetzt sie im Turm das Dröhnen (`ambience`).
  Fehlt eine Datei/kein Ton: still bzw. erzeugter Klang, keine Ausnahme. Desktop: `audio.unlock()` gleich beim Start (Electron erlaubt Ton
  ohne Nutzeraktion); Browser zusätzlich keyup (focusNav fängt keydown ab).
- **Steuerung** `musicTick()` in js/main.js (Spiel-Update + `loop.onReasonsChange`, per Microtask zusammengefasst): Titel/Klassenwahl →
  title, Pausengrund shop → shop, lebender Boss (`enemySystem.featured`, category boss) → boss mit `musicBossStage` (bk.phase/bk.phases bzw.
  e.phase/def.phases+1), Turm → tower, sonst `musicData.worlds[worlds.currentId]`.
- **Messung (25.12.2026, Electron 45):** Laden + Dekodieren je Stück 180–260 ms (asynchron, kein Ruckeln), dekodiert bei 32 kHz 17–28 MB je
  Stück; im Spiel liegen meist 1 Stück (≤ 28 MB), vor/bei Bossen zusätzlich die drei Stufen (60 MB), im Shop Shop + vorheriges Stück.
  Test: `tests/music.test.html`.

## 10. Veröffentlichen & Hosting
- Veröffentlichen: GitHub Pages, Repo `maltebudach99-prog/mimo`, Adresse https://mimofantasy.de/ (Custom Domain, Datei `CNAME`; DNS bei IONOS: A/AAAA `@` auf GitHub Pages, CNAME `www` → `maltebudach99-prog.github.io`, TXT `_github-pages-challenge-maltebudach99-prog` zur Verifizierung). Altes Repo `magierballerung` = nur Umzugsseite (`publish.ps1 -MovePage`, nie Custom Domain). Hochladen mit `publish.ps1` (nur gh CLI, kein Git nötig; lädt nur geänderte Dateien als ein Commit hoch) – siehe Release-Regeln. Seit 0.5 E Teil 1: Online löschen nur ausdrücklich mit `-Delete "a,b"`
  (nur Patch-Branches, die Datei muss in der Quelle fehlen – Projektordner bzw. `-Source` –, geschützt: CNAME/index.html/manifest; auf `main` gelangt die Löschung nur über den nächsten Browser-Release, nicht über Desktop-Releases). Browser-Hotfix und Desktop-Release:
  siehe „Release-Modell ab 0.5.1 – Anleitung“ unten. `-Release -DryRun` und `-TagOnly -DryRun` zeigen nur an (vorher hätte `-Release -DryRun` wirklich gemergt). Linkvorschau-Bild: `assets/preview.jpg` (klein halten, < 300 KB für WhatsApp).
- Hosting: Das Spiel ist eine statische Website (GitHub Pages/Netlify). Nur relative Pfade, kein Build-Schritt. Linkvorschau/Icons in `assets/` + Meta-Tags in `index.html`, `manifest.webmanifest`. Spielstände liegen im localStorage der Domain → Adresse beim Update nie ändern; Formatänderungen nur mit Migration.

- Desktop-Version (ab 0.5 Etappe D, interner Test; Bericht `docs/desktop-test-0.5.md`): Ordner `desktop/` (Electron, `npm install` +
  `npm start`), lädt `../index.html` unverändert per `file://`. Sicherheit: contextIsolation/Sandbox, Netz gesperrt, IPC nur vom Spiel.
  Brücke `js/core/platform.js`: `G.platform` ('desktop'/'web'), `G.desktop` (im Browser `null`), Elemente mit `data-platform="desktop"`
  bzw. `"web"` zeigt `G.applyPlatform()` nur dort. Sicherungsdatei über das Ereignis `saved` → `exportString()` nach
  `<userData>/Sicherungen/platz-N.mbsave` (kein zweites Format). Prüfschalter nur ungepackt (`--profil` immer setzen, sonst wird der
  echte Desktop-Spielstand benutzt). `publish.ps1` überspringt `node_modules`/`dist`/`out` in jeder Tiefe.
  **Spieltest des Arbeitsbranchs nur mit eigenem Profil** (ab 0.6 S Teil 2b): `desktop\verknuepfung-erstellen.ps1 -Test` legt die
  Desktop-Verknüpfung „MIMO 0.6 Test“ an (ungepackt, ohne Konsole, `--profil=%LOCALAPPDATA%\MIMO-Test`); `%APPDATA%\MIMO` bleibt unberührt.
  Bis T1 den Format-19-Schutz bringt, `patch/0.6` (Format 20) nie mit echtem Profil starten – sonst sperrt die installierte 0.5.1 den Platz.
  **NIE ÄNDERN (seit 0.5.1):** `appId` = `de.mimofantasy.mimo` und `productName` = `MIMO` in `desktop/package.json` (oben und unter
  `build`). Daraus entstehen der Benutzerordner `%APPDATA%\MIMO` (localStorage = Spielstände, Sicherungen) und die Zuordnung von
  Verknüpfungen – eine Änderung ließe alle Desktop-Spieler ohne Spielstand starten.
  **NIE ÄNDERN ohne neuen Smart-App-Control-Test:** `build.asar: false`, `build.win.signAndEditExecutable: false`, `build.win.target: zip`.
  Ohne Code-Signatur (Beschluss 09.12.2026: alles kostenlos) startet Windows mit eingeschaltetem Smart App Control nur die unveränderte,
  weltweit bekannte `electron.exe` (im ZIP nur umbenannt in `MIMO.exe`); jede bearbeitete Programmdatei (Symbol, asar-Prüfsumme) und
  jeder eigene Installer wird ohne „Trotzdem ausführen“ blockiert (Befund 0.5.1 Etappe B). `publish.ps1 -DesktopRelease` prüft die
  Schalter und vergleicht vor dem Veröffentlichen die SHA-256 von `MIMO.exe` mit `node_modules/electron/dist/electron.exe`. Jede neue
  Electron-Version vor dem Einsatz einmal mit eingeschaltetem Smart App Control starten.
  **Geprüfte electron.exe als Konstante (seit 0.5.1 Etappe D):** `$electronExeSha256` in `publish.ps1` =
  `31AD458E4D8D04164652574F4CBF9CF05E3E661975110E58585BBDCD1B035F32` (Electron 45.6.1, mit Smart App Control getestet). Weicht
  `electron.exe` davon ab, bricht `-DesktopRelease` ab („Neue Electron-Version – erst mit eingeschaltetem Smart App Control testen, dann
  Konstante anpassen“). **Regel:** Konstante nur ändern, nachdem die neue Electron-Version als entpacktes ZIP außerhalb des Projekts mit
  eingeschaltetem Smart App Control gestartet ist. Electron (ab 4x) lädt seine Programmdatei nicht mehr per `postinstall`; nach `npm ci`
  holt `publish.ps1` sie mit `node node_modules/electron/install.js` nach (sonst fehlt der Vergleichswert).
  **Spieler-Fassung (seit 0.5.1):** ZIP `MIMO-<SemVer>-windows.zip` – entpacken, `MIMO.exe` starten; Spiel unter `resources/game`, Hauptprozess
  unter `resources/app`. Beim ersten Start fragt das Spiel nach Verknüpfungen (Desktop + Startmenü, `shell.writeShortcutLink`, Antwort in
  `<userData>/einrichtung.json`, erneut über Einstellungen → Knopf). Fenster in `<userData>/fenster.json`. Neue Versionen: Hauptprozess fragt
  einmal pro Start (Einstellung `autoUpdate`, Standard an) `api.github.com/repos/maltebudach99-prog/mimo/releases/latest` in eigener Session
  ab (nie Vorabversionen/Entwürfe); ist der Tag neuer als `app.getVersion()`, Hinweis per `js/ui/updateNotice.js` (nur Titel/Pausenmenü) mit
  Knopf zur festen Seite `https://mimofantasy.de/download.html` im Standardbrowser. Kein Download, keine Installation durch das Spiel.
  **Anhang mit festem Namen (seit 0.5.1 Etappe C, NIE ÄNDERN):** Auf GitHub heißt das ZIP immer `MIMO-windows.zip` (+ `MIMO-windows.zip.sha256.txt`,
  `$desktopAsset` in `publish.ps1`), damit `download.html` direkt über `…/releases/latest/download/MIMO-windows.zip` lädt (GitHub leitet
  immer auf das neueste freigegebene Release um, nie auf Vorabversionen). Lokal bleibt der Bau `desktop/dist/MIMO-<SemVer>-windows.zip`.
- **Download-Seite und Browser-Hinweis (seit 0.5.1 Etappe C):** `download.html` (Stil wie Impressum/Datenschutz, ohne Fremd-Einbindungen;
  Bild der Windows-Warnung als `<figure id="warning-picture" hidden>` vorbereitet → `assets/download-windows-warnung.png` ablegen, `hidden`
  entfernen). Im Browser `js/ui/desktopHint.js` (`G.DesktopHint`, nur `G.platform === 'web'`): einmal ein `confirmDialog` beim Öffnen des
  Titels (nicht während eines Umzugs; in iframes – Testseiten – nur über `offer()`), danach dauerhaft der Titel-Knopf `#title-desktop`
  (`data-platform="web"`, Symbol `menuDesktop`, auf dem Handy Rasterzeile `m5` wie `#title-quit` der Desktop-Version) → `G.downloadPage`
  (`config.js`, relativ). Handy/Tablet (nur grober Zeiger, kein feiner): Text „nur für Windows-PC“ statt Download-Aufforderung.
  „Gesehen“ = `patchNotes.desktopHint` im Slice `patchnotes` (fehlt → nicht gesehen, einmal true bleibt true, auch über `applyGlobal`;
  Format 19 unverändert), auf dem Titel über `slots.updateGlobal`.
- Spielstand-Export (ab 0.3): immer über `saveManager.exportString()` (Format 2 „MBSAVE2:“, Prüfsumme, `summary` aus der Option `summarize` in main.js). Import erst `inspectImport()` (wirft `SaveError`, ändert nichts), dann `importInspected()` – sichert vorher den aktuellen Stand. Alte Formate nie entfernen.

### Release-Modell ab 0.5.1 – Anleitung (gebaut in 0.5.1 Etappe A, 09.12.2026)
Beschluss 08.12.2026: Die Browser-Version bleibt auf 0.5.x, neue Inhalte ab 0.6 gibt es nur in der Desktop-Version. Die
verbindlichen Regeln stehen in `CLAUDE.md` (Release-Regeln); hier steht, wie `publish.ps1` sie umsetzt.

| Linie | Branch | Veröffentlichung | Tags |
|---|---|---|---|
| Browser (eingefroren auf 0.5.x) | `main` → mimofantasy.de, Änderungen nur über Hotfix-Branches `patch/0.5.Z` | `-Release -Branch patch/0.5.Z -Tag web-v0.5.Z` | `web-v0.5.Z` (nur Tag auf `main`) |
| Desktop (0.5.1, 0.6, 0.7 …) | Arbeitsbranch `$devBranch` (`patch/0.5.1`, danach `patch/0.6` …), **nie** nach `main` | `-DesktopRelease -Tag vX.Y` (Vorabversion) → `-Promote` | `vX.Y` / `vX.Y.Z` (GitHub Release) |
| Hinweis auf neue Versionen | GitHub Releases von `mimo` | das Spiel fragt `/releases/latest` ab (nie Vorabversionen) und zeigt einen Hinweis mit Knopf zur Download-Seite; Spieler laden das neue ZIP selbst | – |

Alte Tags `v0.0` … `v0.5` bleiben unverändert (Browser-Geschichte). 0.5.1 erscheint in beiden Linien, deshalb zwei Tags
(`v0.5.1` Desktop, `web-v0.5.1` Browser) – ein Tag kann nur auf einen Commit zeigen. Reine Tags ohne Release stören den Versionshinweis nicht
(er fragt nur `/releases/latest` ab; mit dem ersten echten Release in Etappe D bestätigen).

**Eingearbeitete Entscheidungen (Nutzer, 09.12.2026):** (2 und 3 ersetzt am selben Tag nach dem Smart-App-Control-Befund: **ZIP statt
Installer, Hinweis statt Auto-Update**, keine Code-Signatur – Text unten nur noch Geschichte) 1. Modell wie Tabelle. 2. Installation nur für den aktuellen Benutzer
ohne Admin-Rechte (electron-builder `nsis.perMachine: false` → `%LOCALAPPDATA%\Programs\MIMO`; Updates ohne UAC-Abfrage;
Spielstände getrennt in `%APPDATA%\MIMO`). 3. Updates automatisch laden (`autoDownload`), Neustart erst nach Rückfrage
(`quitAndInstall` nur auf Knopf, nie im Kampf), in den Einstellungen abschaltbar (Standard an; Einstellung im Speichersystem →
speicher-waechter in Etappe B). 4. Browser-Hinweis einmal als Fenster, danach dauerhaft kleiner Knopf (Merker „gesehen“ im
Speichersystem → Etappe C).

**Einstellungen oben in `publish.ps1`:** `$devBranch` (Arbeitsbranch), `$browserLine = '0.5'` (daraus: Branch-Muster
`patch/0.5.Z`, Tag-Muster `web-v0.5.Z`), `$repo`/`$desktopRepo` = `maltebudach99-prog/mimo` (fest), `$oldRepo` nur für `-MovePage`.

**Schalter im Überblick** (alle mit `-DryRun` als reine Probe; ohne `-DryRun` nur nach „Patch hochladen“ + „Ja“, Agenten nie):

| Aufruf | Wirkung | Prüfungen |
|---|---|---|
| `-Message "..."` | ganzen Ordner auf `$devBranch` laden | oberste CHANGELOG-Überschrift = Branch-Version |
| `-Branch patch/0.5.Z -Files "a,b" -Source <Ordner> -Message "..."` | Browser-Hotfix: nur diese Dateien (Branch wird von `main` angelegt) | Quelle muss 0.5.x sein (CHANGELOG **und** `desktop/package.json`); `-Delete` auf Hotfix-Branches nur zusammen mit `-Files` |
| `-Release -Branch patch/0.5.Z -Tag web-v0.5.Z` | Hotfix-Branch → `main` (Merge genau des geprüften Commits) + Tag | `-Branch` Pflicht, nur `patch/0.5.Z`; online auf dem Branch: `G.VERSION` = Tag, CHANGELOG und `package.json` 0.5.x; Tag existiert noch nicht. `-DryRun` zeigt Dateiliste und alle Prüfergebnisse |
| `-TagOnly -Tag web-v0.5.Z` | nur Tag auf `main` | nur `web-v0.5.Z`; `G.VERSION` auf `main` = Tag |
| `-DesktopRelease -Tag vX.Y` | ZIP bauen, GitHub Release als **Vorabversion** | siehe unten |
| `-DesktopRelease -Tag vX.Y -Promote` | Vorabversion → für alle freigeben (`--prerelease=false --latest`) | genau zwei Anhänge `MIMO-windows.zip` + `MIMO-windows.zip.sha256.txt` (fester Name, Form `<sha256>  MIMO-windows.zip`, passt zum SHA-256 des Anhangs); Tag zeigt nicht auf `main`, Ziel-SHA = Tag |
| `-FetchMain <Ordner> [-Tag web-v0.5.Z \| v0.5 \| vX.Y[.Z]] [-Branch patch/…]` (Alias `-Fetch`) | Live-Stand, einen Tag (Browser **oder** Desktop, seit 0.7 Etappe 0) oder einen Patch-Branch in einen leeren Ordner **außerhalb** des Projekts laden – nur lesen | Ordner außerhalb, leer (überschreibt nie etwas); `-Tag` oder `-Branch`, nicht beides |
| `-DesktopRelease -Tag vX.Y.Z -Source <Hotfix-Ordner>` | Desktop-Hotfix bauen/veröffentlichen (auch `-DryRun [-LocalBuild]`, `-Promote`) | siehe „Desktop-Hotfix“ unten |
| `-MovePage -Message "..."` | Umzugsseite im alten Repository | neue Seite per HTTPS erreichbar, keine CNAME im alten Repository; `-DryRun` zeigt „gleich/geändert“ |

**Sicherungen, die immer gelten:**
- Schalter-Ausschluss ganz am Anfang: höchstens einer von `-MovePage`, `-Release`, `-TagOnly`, `-DesktopRelease`, `-FetchMain`;
  `-Promote` nur mit `-DesktopRelease`; `-Source` nur mit `-Files` oder (Desktop-Hotfix) `-DesktopRelease`; die Release-Schalter nehmen kein `-Files`/`-Delete`.
- Tag-Format `vX.Y[.Z]` oder `web-vX.Y.Z`; `-Release`/`-TagOnly` verlangen `web-v0.5.Z`, `-DesktopRelease` verbietet `web-`.
- `-MovePage` benutzt eine eigene Variable (`$moveRepo`), `$repo` bleibt immer `mimo`.
- Uploads gehen nur auf `patch/…`, nie auf `main`. Jeder Schreibweg steht in einer eigenen `if (-not $DryRun)`-Klammer.
- Schutz gegen den wahrscheinlichsten Unfall (0.6-Inhalt im Browser): Sobald lokal `## 0.6 (in Arbeit)` oben im CHANGELOG steht,
  lehnt das Skript jeden Upload auf `patch/0.5.*` ab, wenn die Quelle nicht 0.5.x ist → Hotfix nur mit `-FetchMain` + `-Source`.

**`-DesktopRelease -Tag vX.Y` im Einzelnen:**
1. Prüfungen (auch bei `-DryRun`, alle auf einmal gemeldet): Repository fest `mimo`; Branch = `$devBranch` bzw. `-Branch`, Muster
   `patch/…`, Version = Tag, Branch ≠ `main` und nicht auf demselben Commit; Online-Stand des Branches = lokaler Ordner (auch „nur
   online“ zählt als Abweichung → erst hochladen); lokal `G.VERSION` = Tag; oberste CHANGELOG-Überschrift = Version **mit Datum**;
   `desktop/package.json` `version` = Tag als SemVer (`v0.6` → `0.6.0`), `electron-builder` in `devDependencies`, `build.asar` und
   `build.win.signAndEditExecutable` = false, `build.win.target` = zip, appId/productName unverändert; Abschnitt der
   Version im CHANGELOG nicht leer (= Release-Notizen); Tag und Release existieren noch nicht (auch kein Entwurf). Ausnahme
   Wiederaufnahme: eine eigene Vorabversion auf genau diesem Commit bekommt ihre Anhänge per `gh release upload --clobber` ersetzt.
2. Bauen (nur ohne `-DryRun`): in `desktop/` `npm ci` (fehlt danach `node_modules/electron/dist/electron.exe`: `node
   node_modules/electron/install.js`), dann `npx --no-install electron-builder --win zip --publish never` →
   `desktop/dist/MIMO-<SemVer>-windows.zip` (Name ohne Leerzeichen). Abbruch, wenn `electron.exe` nicht `$electronExeSha256` entspricht
   (neue Electron-Version) oder `dist/win-unpacked/MIMO.exe` nicht bitgleich mit `node_modules/electron/dist/electron.exe` ist. Dann `<zip>.sha256.txt` (`<sha256>  <zip>`). `dist/` wird nie hochgeladen.
   Für den Upload: Kopie nach `%TEMP%\mimo-publish\upload-vX.Y\MIMO-windows.zip` (Hash-Vergleich) + `MIMO-windows.zip.sha256.txt`
   (`<sha256>  MIMO-windows.zip`) – fester Anhang-Name für den Direkt-Download.
3. Veröffentlichen (nur ohne `-DryRun`): `gh release create vX.Y MIMO-windows.zip MIMO-windows.zip.sha256.txt --repo maltebudach99-prog/mimo
   --target <SHA des Branches> --title "MIMO X.Y" --notes-file <CHANGELOG-Abschnitt> --prerelease`. Vorher erneut: Branch-SHA
   unverändert, Repository richtig. Keine Schreibzugriffe auf `refs/heads/*` – `main` bleibt unberührt.
4. Der Nutzer lädt das ZIP von der Release-Seite, entpackt es wie ein Spieler (mit eingeschaltetem Smart App Control) und spielt kurz; danach `-Promote`.

**Browser-Hotfix ab 0.5.2 (wenn der Ordner schon 0.6 ist):** `publish.ps1 -FetchMain C:\mimo-main` → Fix, `G.VERSION`, CHANGELOG
und patchnotes dort ändern → `-Branch patch/0.5.2 -Files "…" -Source C:\mimo-main -Message "..."` → `-Release -Branch patch/0.5.2
-Tag web-v0.5.2 -DryRun` → ohne `-DryRun` → Fix auch im Arbeitsbranch. Fehlerbehebungen, die beide Linien brauchen, werden so
zweimal eingespielt.

**Übergang zu 0.6:** 0.5.1 wird zuerst fertig, der lokale Ordner geht danach nahtlos in 0.6 über. Nach dem Release 0.5.1:
oberste CHANGELOG-Überschrift `## 0.6 (in Arbeit)` (erster Schritt, vor jedem Code), `$devBranch = 'patch/0.6'`; der erste normale
Upload bringt `patch/0.6` (heute 1 Doku-Commit vor `main`) inhaltlich auf den Stand 0.5.1 + 0.6 (das Skript vergleicht Inhalte,
nicht Verläufe; `patch/0.6` wird nie gemergt). Browser-Hinweis und Knopf hängen an `data-platform="web"` bzw. `G.platform === 'web'`
→ in der Desktop-Version unsichtbar. `download.html` liegt mit im Arbeitsbranch, wird von der Desktop-Version nie verlinkt (Pflege nur
im Browser-Zweig; vor Steam 0.7 entscheiden, ob sie aus der Desktop-Linie verschwindet).

**Rollback:** Browser per Revert-Commit auf `main` zum letzten guten Tag. Desktop: Release wieder auf Vorabversion stellen und eine
höhere Nummer nachschieben, nie eine ältere Nummer neu veröffentlichen (Einzelheiten in `CLAUDE.md`).

### Desktop-Hotfix 0.6.Z neben dem Arbeitsbranch (gebaut 0.7 Etappe 0, 23.12.2026)
Ab 0.7 laufen zwei Desktop-Linien: der Arbeitsbranch (`$devBranch = 'patch/0.7'`) und Hotfixes der veröffentlichten Linie
(`patch/0.6.1`, `patch/0.6.2` …). Der Projektordner ist immer der Arbeitsstand; ein Hotfix lebt in einem **eigenen Ordner
außerhalb des Projekts** (Hotfix-Ordner) und geht nur mit `-Files … -Source <Ordner>` hoch.

**Abzweig neuer Branches** (beim ersten Upload, `publish.ps1` Upload-Teil): `patch/0.5.Z` ← `main` (Browser); `$devBranch` ← `$devBase`
(`patch/0.6`, nie `main`); Desktop-Hotfix `patch/X.Y.Z` ← **neuestes freigegebene Release der Linie X.Y unter X.Y.Z** (`Get-HotfixBase`:
für 0.6.1 und 0.6.2 heute `v0.6`, nach Freigabe von 0.6.1 für 0.6.2 dann `v0.6.1`). Andere neue Branches lehnt das Skript ab.

**Ablauf Desktop-Hotfix** (verbindlich auch in `CLAUDE.md`):
1. `publish.ps1 -FetchMain <Ordner> -Tag v0.6` (erster Hotfix) bzw. `-Branch patch/0.6.Z` (Weiterarbeit, z. B. nach Neustart).
2. Im Hotfix-Ordner zuerst `## 0.6.Z (in Arbeit) – …` in CHANGELOG.md und patchnotes.js, dann der Fix. Tests im Hotfix-Ordner:
   `<Ordner>\tests\run-tests.ps1` (rechnet relativ zu seinem eigenen Ordner; Fixtures liegen im Tag mit).
3. Upload: `publish.ps1 -Branch patch/0.6.Z -Files "…" -Source <Ordner> -Message "..."` (legt den Branch beim ersten Mal vom Basis-Tag an).
4. Release wie gewohnt, nur mit `-Source`: `-DesktopRelease -Tag v0.6.Z -Source <Ordner> -DryRun`, `… -DryRun -LocalBuild`, ohne
   `-DryRun`, nach dem Test `-Promote -Source <Ordner>`. Ohne `-Branch` leitet das Skript den Branch aus dem Tag ab (`v0.6.1` → `patch/0.6.1`).
5. Den Fix samt Patchnotes-Eintrag auch in den Arbeitsbranch übernehmen (Projektordner, normaler Upload). In 0.7 steht er unter
   `## 0.7 (in Arbeit)` → Fehlerbehebungen; die Überschrift `## 0.6.Z` gibt es nur in der Hotfix-Linie.

**Schutz: nie 0.7-Inhalt in einem 0.6.Z-Release** (`Get-HotfixProblems`, bricht immer ab, auch im Probebau; alle bisherigen Prüfungen bleiben):
- Gebaut, geprüft und signiert wird **nur** aus dem Hotfix-Ordner (`$buildRoot`): `npm ci`, `dist/`, Spieldaten-Paket, Schlüsselprüfung,
  `G.MIN_DESKTOP`, Rundlauf und `-Promote`-Prüfung (updater.js/main.js/`build.files`) lesen dort. Ohne `-Source` → Abbruch; der Ordner muss
  außerhalb des Projekts liegen. `-Source` beim Arbeitsbranch → Abbruch.
- Online-Stand des Hotfix-Branches = Hotfix-Ordner (wie bisher beim Arbeitsbranch: Datei für Datei, auch „nur online“).
- Quelle enthält keine höhere Version: keine CHANGELOG-Überschrift und kein `version:` in patchnotes.js über X.Y.Z; `desktop/package.json`
  = X.Y.x; `G.VERSION` = X.Y bzw. X.Y.x. Uploads auf `patch/X.Y.Z` lehnen eine Quelle aus der falschen Linie schon vorher ab (`Assert-SourceVersion`).
- Abstammung (Compare-API): der Branch enthält den Basis-Tag, und der gemeinsame Stand mit `$devBranch` liegt nicht nach dem Basis-Tag
  (sonst stecken Arbeitsbranch-Commits drin). Ausgabe: Dateiliste gegenüber dem Basis-Tag.
- Speicherformat = Basis-Tag (siehe Formatregel).
- Kein freigegebenes Release mit höherer Nummer (`Get-HigherPublished`): sonst würde `/releases/latest` (Updater, Download-Seite) auf eine
  ältere Version zurückspringen. Vorabversion: Abbruch (im Probebau nur Hinweis); `-Promote`: immer Abbruch. Folge: **Nach der Freigabe
  von 0.7 gibt es keine 0.6.Z-Hotfixes mehr**, Fehler werden dann als 0.7.Z behoben.

**Formatregel (speicher-waechter, 23.12.2026):** Formatnummern sind `CURRENT_VERSION` (`js/save/migrations.js`, Spielstand, 0.6 = 22) und
`GLOBAL_FORMAT` (`js/save/saveManager.js`, Gerätestand, 0.6 = 1); der Updater liest sie mit denselben Mustern (`desktop/updater.js`
`readBundledFormats`) und nimmt nie eine Fassung mit niedrigerem Format als das schon gesehene.
- **R1:** Ein Hotfix ändert kein Format (22/1 bleibt für alle 0.6.Z). Neue Felder nur lesetolerant in `deserialize` (fehlt → Standard).
  `publish.ps1` prüft das beim Upload und beim Release gegen den Basis-Tag.
- **R2 (nur mit ausdrücklicher Freigabe des Nutzers, Skript lehnt sonst ab):** Der Hotfix nimmt die nächste Nummer (23), solange 0.7 noch
  kein Format 23 veröffentlicht hat. 0.7 übernimmt denselben Schritt **wortgleich** als `22:`; seine eigenen, unveröffentlichten Schritte rücken
  um eins nach hinten (Fixtures/Tests anpassen). Veröffentlichte Schritte behalten immer Nummer und Inhalt. Hotfix-Schritte nur additiv.
- **R3:** 0.7 darf eigene Formatschritte frei umnummerieren, solange sie in keinem Release stehen. Vor der ersten Formatänderung in 0.7 einen
  echten 0.6-Spielstand als Fixture `tests/fixtures/save-v0.6.js` ablegen. Die festen Prüfungen `=== 22` (save, tower, release) zeigen im
  Hotfix-Ordner absichtlich jede Formatänderung an; in 0.7 werden sie bei der ersten Formatänderung angepasst.

### Auto-Update der Spieldateien (gebaut 0.6 Etappe A Teil 2a + 2b, 19.12.2026)
**Stand 2b (Release-Weg, Schlüssel, Testbau; gebaut, lokal getestet, nichts veröffentlicht):**
- **Schlüssel:** echter Ed25519-Schlüssel in `desktop/main.js` `PUBLIC_KEYS` (`Enc7TPDD…`), privater Teil nur
  `%USERPROFILE%\MIMO-Schluessel\mimo-update-privat.pem` (PEM ohne Passwort, ACL nur Benutzer, Sicherung auf USB). **Verloren** = keine
  Spieldaten-Updates mehr für installierte Versionen; dann nur noch volles ZIP-Release mit neuem öffentlichem Schlüssel in main.js (Spieler
  laden es von der Download-Seite). Gelangt er in fremde Hände: sofort neuer Schlüssel + volles ZIP-Release; zusammen mit einem übernommenen
  GitHub-Konto könnte sonst Spielcode verteilt werden. Test-Schlüssel nie in main.js; `updater.TEST_PUBLIC_KEYS` sperrt den 2a-Test-Schlüssel.
- **Ersatzschlüssel (seit 0.6 T3 Teil 1, 19.12.2026):** zweiter Eintrag in `PUBLIC_KEYS` (`U3Fme62q…`); ein Paket ist gültig, wenn es mit
  EINEM der beiden Schlüssel signiert ist (`verifySignature` prüft die Liste). Privater Teil `mimo-update-ersatz-privat.pem` liegt **nur auf dem
  USB-Stick** des Nutzers (nicht auf dem PC, nie im Projekt, nie in `Ausgaben/`). `publish.ps1` signiert immer mit dem Hauptschlüssel
  (`$signKeyFile`); die Prüfung „privater Schlüssel passt“ (`spieldaten-paket.js schluessel`) akzeptiert jeden Eintrag der Liste.
  **Hauptschlüssel verloren:** (1) Ersatz-PEM vom USB-Stick nach `%USERPROFILE%\MIMO-Schluessel\mimo-update-privat.pem` kopieren (der Name ist
  fest in `publish.ps1`); (2) Probebau `-DesktopRelease -Tag vX.Y -DryRun -LocalBuild` – die Schlüsselprüfung meldet den Ersatz-Eintrag;
  (3) normales Release: alle installierten Versionen ab 0.6 nehmen das Paket an. (4) Im **selben** Release einen neuen Ersatzschlüssel
  erzeugen und in `main.js` eintragen (der verlorene Hauptschlüssel bleibt drin, bis ein volles ZIP-Release ihn entfernt) – sonst gibt es
  beim nächsten Verlust keinen Rückweg. **Hauptschlüssel in fremden Händen:** Ersatz hilft nicht (der fremde Schlüssel bleibt gültig) →
  volles ZIP-Release, in dem der kompromittierte Schlüssel aus `PUBLIC_KEYS` entfernt ist. Test: `updater.node.js` „Ersatzschlüssel: …“.
- **`G.MIN_DESKTOP`** (`js/data/config.js`, seit 0.6.1 `0.6.1`, vorher `0.6.0`) = Hauptprozess, den die Spieldateien brauchen → `minDesktop` im Paket.
  Nur erhöhen, wenn main.js/preload.js/updater.js sich ändern müssen (dann bekommen ältere Desktop-Versionen nur den Hinweis). 0.6.1: Updater-Fix
  (siehe „Netz“) – 0.6 tauscht deshalb nie nur die Spieldateien, sondern zeigt den Hinweis zur Download-Seite (volles ZIP).
- **Netz (0.6.1, Befund 24.12.2026):** GitHub schickt API-Antworten gzip-komprimiert; `content-length` ist dann die gepackte Größe, Electron `net`
  liefert entpackt → 0.6 verwarf `tags/…` und `latest` still als „unvollständig“ (gemessen: alt 0/4, neu 10/10). Seit 0.6.1 sendet `_netFetch`
  bei allen Abfragen `Accept-Encoding: identity` und vergleicht die Größe nur ohne `Content-Encoding` (bzw. `identity`); die Obergrenze gilt immer
  (Kopfzeile und jedes Byte), Signatur/SHA unverändert. Echter Netztest: `Ausgaben/a-probe/0.6.1-netz/netz-echt.js` (Electron gegen GitHub).
- **Suche fehlgeschlagen (0.6.1):** `check()` meldet bei jedem Fehler (Netz, 404, Ratenlimit, kaputtes JSON) den Zustand `checkfail` (ohne
  `offerInfo`, `publicState()` → `{ phase: 'checkfail' }`), kein Fenster: nur die Zeile unter „Updates“ in den Einstellungen mit Knopf „Erneut prüfen“
  (`#update-recheck`, IPC `mimo:update-recheck` → `recheck()`: nur nach `checkfail`, nie parallel, höchstens alle 3 s; meldet `searching`, danach
  `checkfail` oder `idle`). Spieldaten erkennen den Knopf über `G.desktop.canRecheckUpdates()` (ältere Hauptprozesse: kein Knopf).
- **`desktop/spieldaten-paket.js`** (nicht in „files“): `bauen` (extraResources → ZIP mit eigenem Schreiber, `/`, spieldaten.json zuerst, sonst
  alphabetisch, feste Zeit → bitgleich wiederholbar; Formate über `readBundledFormats`; Signatur; bricht ab bei Test-Marker, fremden Endungen,
  Schlüssel ≠ main.js, minDesktop > Version), `vergleichen` (Paket = `resources/game`), `schluessel` (Schlüssel passt?).
- **Rundlauf:** `node desktop/updater.js --pruefen <zip> <sha> <X.Y.Z> <main.js>` = `verifyRelease`: dieselben Funktionen wie der Download
  (`checkSignedSha`, `checkPackageZip`), dann Einbau in einen Temp-Ordner + `checkInstalled` (Startprüfung). Schlüssel aus dem Text von
  `PUBLIC_KEYS` (streng zeilenweise, auskommentierte zählen nicht; Test-Marker/-Schlüssel → Abbruch).
- **`publish.ps1 -DesktopRelease`:** Vorprüfungen (auch in `-DryRun`): privater Schlüssel da/außerhalb des Projekts/passt, kein Test-Marker in
  `desktop/*.js|json`, kein `desktop/testbau.json`, `allowScripts {"electron-winstaller": false}`, `build.files` ohne testbau, `G.MIN_DESKTOP` ≤ Version.
  Bau: Hash `package.json`/Lockfile vor = nach `npm ci`/electron-builder, MIMO.exe = electron.exe, ZIP-Scan (`Test-DesktopZip`: resources/app =
  genau „files“, nirgends `testbau.json`, kein Marker in app/game), Spieldaten bauen + Rundlauf mit `resources/app/updater.js` + `main.js` **aus dem
  Bau** + Vergleich mit `resources/game`, vier Anhänge (`MIMO-windows.zip`, `.sha256.txt`, `MIMO-spieldaten.zip`, `.sha256.txt`).
  **`-DryRun -LocalBuild`** = Probebau: alles wie echt (Version per `-c.extraMetadata.version`, package.json bleibt), Release-Stand (G.VERSION,
  CHANGELOG, Online-Stand) nur als Hinweis, Ergebnis in `%TEMP%\mimo-publish\upload-<Tag>`, kein Upload/Tag/Release. Vor jedem echten Lauf Pflicht.
  **`-Promote`** verlangt genau vier Anhänge, lädt beide ZIPs und prüft erneut (ZIP-Scan, Rundlauf der Spieldaten, Digest).
  Abbruch-Proben 19.12.2026 (alle wie erwartet): Schlüssel fehlt, Schlüssel passt nicht, testbau.json im Projekt, Marker in desktop/*.js,
  allowScripts falsch, testbau.json in „files“, G.MIN_DESKTOP zu hoch, Marker + testbau.json in den Spieldateien (ZIP-Scan).
- **Testbau** (`resources/app/testbau.json` `{ "MIMO-TESTSCHLUESSEL": true, "testbau": true, "updateTest", "publicKeys", "profil"? }`, nur in einer
  entpackten Kopie außerhalb des Projekts): nur gepackt; Prüfschalter wie ungepackt, lokaler Server, Test-Schlüssel **zusätzlich**, Profil Pflicht
  (Standard `%LOCALAPPDATA%\MIMO-Testbau`; `%APPDATA%\MIMO` wird umgeleitet), keine Verknüpfungen, Titel „MIMO – Testbau“. Begründung: wer resources/app
  beschreiben kann, kann auch main.js ändern – kein neuer Angriffsweg. Release-Bau ohne die Datei ignoriert `--update-test`/`--profil`/`--pruefung`
  (gepackter Test: 0 Anfragen an localhost). Für eigene Profile im Release-Bau: `MIMO.exe --user-data-dir=<Ordner>` (Electron beachtet es).
- **Vorab-Testweg:** `<userData>\vorabtest.json` `{ "tag": "v0.6.1" }` (von Hand, ≤ 1 KB) → Abfrage nur `api.github.com/repos/…/mimo/releases/tags/<Tag>`,
  Vorabversion nur mit genau diesem Tag, Signatur/`hoechste`/`defekt` unverändert Pflicht; gilt nur, solange der Tag > aktive Version (danach wieder
  `releases/latest`, eine vergessene Datei blockiert nichts). Titel „MIMO – Vorabtest vX“. Nur in einem Testprofil (`--user-data-dir`), nie im echten
  Profil (ein höheres Format bliebe dort). Ablauf: CLAUDE.md „Desktop-Release“ Schritt 5 (ab 0.6.1).
- **Prüfschalter neu:** `--zoom=1.5` (ungepackt/Testbau): Seitenzoom, 960-px-Fenster = 640 CSS-px (Bilder schmaler Ansichten).
- Tests: `tests/updater.node.js` (180, u. a. Vorabtest, Bau-Skript, Rundlauf, Sperrliste, seit 0.6.1 nachgebautes Electron `net` mit gzip/Abbruch/
  unkomprimiert und „Erneut prüfen“); gepackt: `Ausgaben/a-probe/2b/e2e-gepackt.js` (lokaler Server), seit 0.6.1 `Ausgaben/a-probe/0.6.1-netz/
  e2e-github.js` (Probebau als 0.6.0 ausgegeben, Testbau ohne `updateTest` = echtes GitHub, Import, Update, Neustart, Spielstand; Fall „Suche fehlgeschlagen“).

**Stand 2a (gebaut, lokal getestet):** alles im Spiel und im Hauptprozess; `publish.ps1`, echter Schlüssel, gepacktes ZIP und SAC-Test
folgen in **Teil 2b**. Bis dahin steht in `desktop/main.js` ein **TEST-Schlüssel** (`PUBLIC_KEYS`, Marker `MIMO-TESTSCHLUESSEL` –
`publish.ps1` muss in 2b ein Release mit diesem Marker ablehnen); der private Teil liegt nie im Projekt.
- **`desktop/updater.js`** (eine Datei, ohne `require('electron')` auf oberster Ebene → mit reinem Node testbar, `tests/updater.node.js`,
  läuft über `run-tests.ps1 -Only updater`): ZIP-Leser, Namensregeln, Manifest, Signatur, `zustand.json`, Wahl beim Start, Probelauf,
  Abfrage/Download (Electron `net.request`, eigene Session `mimo-spieldaten` ohne Cache/Cookies, `redirect: 'manual'`), IPC.
- **`main.js`**: `GAME_DIR` ist `let` und wird in `start()` genau einmal über `setGameDir(updater.chooseAtStart().dir)` gesetzt
  (`realpathSync.native`, zweites Setzen wirft) – nach `requestSingleInstanceLock`/`setPath('userData')`, vor dem Netzfilter.
  `isGameUrl`/`gameRelative` liefern vorher nichts. Die alte Versionsabfrage (0.5.1) ist in den Updater umgezogen (eine Abfrage für
  Hinweis und Paket). `vertrieb.json` in `resources/app` (`{ "kanal": "zip" }`, in `package.json` „files“): `steam` = keine Abfrage,
  kein Paket, `Spiel\` ignoriert; **fehlt/kaputt = nur Hinweis wie 0.5.1, keine Pakete** (vorsichtige Wahl).
- **Signatur (Entscheidung 3, gebaut):** Die `.sha256.txt` hat sechs Zeilen: `<zipSha>  MIMO-spieldaten.zip`, `# mimo-spieldaten 1`,
  `# version X.Y.Z`, `# min-desktop X.Y.Z`, `# manifest <sha256 von spieldaten.json>`, `# ed25519 <Base64>`. Signiert ist genau
  `mimo-spieldaten:1:<version>:<minDesktop>:<zipSha>:<manifestSha>`. Geprüft **vor** dem Lesen des ZIP; danach ZIP-Hash, Manifest-Hash,
  Manifest (Version = Tag, minDesktop = signiert), jede Datei. Im Ordner liegt die signierte Datei als `signatur.txt` und wird **bei jedem
  Start** erneut geprüft (Signatur, Manifest, Dateimenge in beiden Richtungen, SHA-256 jeder Datei, realpath jeder Datei im Ordner, keine
  Verknüpfungen). minDesktop steht damit schon in der kleinen Datei → „Programm zu alt“ wird erkannt, ohne das ZIP zu laden.
- **Grenzen:** ZIP ≤ 20 MB, ≤ 500 Einträge, Datei ≤ 8 MB, Summe ≤ 40 MB, `.sha256.txt` ≤ 4 KB, API ≤ 1 MB; Download gesamt 120 s, Leerlauf 20 s,
  Größe wird beim Laden mitgezählt, ≤ 5 Weiterleitungen, höchstens 3 Versuche je Start, immer nur ein Download. ZIP-Leser lehnt zusätzlich ab:
  Data-Descriptor, lokaler Kopf ≠ Verzeichnis, CRC32 falsch, überlappende Daten, Nicht-ASCII-Namen. Endungen: `.html`/`.webmanifest` nur oben,
  `.js` nur unter `js/`, `.css` nur unter `css/`, `.png`/`.jpg` nur unter `assets/`, `.json` nur `spieldaten.json`.
- **Hosts (geprüft 19.12.2026** per Kopfzeilen-Abfrage auf das vorhandene Asset `v0.5.1/MIMO-windows.zip.sha256.txt`, kein Test-Paket):
  `github.com/maltebudach99-prog/mimo/releases/download/…` → 302 → `release-assets.githubusercontent.com`. Erlaubt: `api.github.com` (nur
  `releases/latest`, ohne Weiterleitung), `github.com` (nur dieser Pfad), `release-assets.githubusercontent.com`, `objects.githubusercontent.com`;
  nur `https`, ohne Port/Anmeldedaten. Die Download-Adresse baut der Hauptprozess selbst aus dem Tag (nicht aus der API).
- **`zustand.json`** `{ v: 1, aktiv, vorher, hoechste, probe: { version, starts, fehl }, ok, defekt, meldung, maxFormat: { save, global } }`:
  nur bekannte Felder mit Versionsmuster, ≤ 64 KB, tmp + `fsync` + `rename` mit Wiederholung, Kopie `.bak`. `hoechste` = höchste je
  installierte Version: angenommen wird nur ein Paket > aktive **und** > `hoechste` (kein Zurückspielen nach Rückfall). `defekt` = nicht
  erneut anbieten (Fehlstart **oder** „Vorige Version starten“).
- **Probelauf (Punkt 1):** `fehl` bei `did-fail-load`, `render-process-gone` oder 60 s nach dem ersten Laden ohne „bereit“ (Neuladen setzt
  die Frist nicht zurück); `starts` zählt Starts ohne „bereit“ – ab zwei folgt beim nächsten Start der Rückfall. Fenster vor „bereit“ schließen
  (sauberes „close“) zählt weder als Fehlstart noch als Start; Abstürze/harte Abbrüche zählen. Paketdateien werden vor dem Umbenennen mit `fsync` geschrieben. Alte Ordner werden erst nach „bereit“ gelöscht (behalten: aktiv, vorher, laufende); Löschen folgt nie Junctions.
- **Speicherschutz:** Lücke A geschlossen (`writeBackup` in `main.js`, Format aus der Hülle gelesen): eine Datei mit höherem Format wird nie
  überschrieben, der Stand einer älteren Version landet in `platz-N.format-<v>.mbsave`; bei Formatsprung bleibt der letzte ältere Stand einmalig
  als `platz-N.vor-format-<neu>.mbsave`; `.vorher` rotiert nie über einen neueren Stand. `maxFormat` meldet das Spiel mit „bereit“
  (`slots.maxFormats()`: alle Plätze inkl. `.backup`/vor-0.6/vor-0.4 und Gerätestand) und nach jedem Speichern (nur steigend); es sinkt nie.
  Für den Rückfall zählen zusätzlich die Sicherungsdateien (`backupsMaxFormat`). Mitgelieferte Fassung: Formate per Text aus
  `js/save/migrations.js`/`saveManager.js` gelesen; nicht gefunden = kein Rückfallziel. Passt keine Fassung: beste gültige startet, das Spiel
  zeigt sofort „Neueres Spielstand-Format“ mit Knopf zur Download-Seite (T1-Sperre schützt die Plätze).
- **Spiel:** Einstellung „Updates“ = drei Chips (`settings.updateLevel()`/`setUpdateLevel()`, Schlüssel `autoUpdate` + `updateMode` +
  `updateAsked`, ohne Migration). „Nur Hinweis“ + ladbares Paket → einmalige Frage „Updates automatisch laden?“ (Ja = „Updates laden“,
  Nein = nur noch Hinweise). „Updates laden“ lädt ohne weitere Frage; „Update bereit“ mit „Jetzt neu starten“ / „Später“ nur im Titel oder
  Pausenmenü (Neustart = `app.relaunch` nach dem Speichern, nur mit fertigem Paket oder gewählter voriger Version). Nach einem Update
  öffnet beim ersten Start einmal das Menü 📰. Rückfall/beschädigt/Format → Meldung beim Start. „Vorige Version starten“ in den
  Einstellungen nur mit aktivem Paket und passendem Format. Logik in `js/ui/updateNotice.js` (erweitert, kein zweites System).
- **Brücke (`preload.js`):** `updates.setMode/onState/info/ready/formats/retry/restart/startPrevious/openDownload`, alle Werte geprüft;
  im Hauptprozess jeder Kanal mit `fromGame`, Pakete nur bei `packagesOn` (gepackt bzw. Testmodus, Kanal `zip`, Schlüssel vorhanden).
- **Testschalter (nur ungepackt):** `--update-test=http://127.0.0.1:PORT` (erlaubt dann nur diesen Ursprung per http), `--bereit-ms=N`,
  `--strom-weg=vor-umbenennen|vor-zustand` (harter Abbruch per `process.kill`; `process.exit` liefe in Electron bis zum nächsten Ereignis weiter).
  Immer mit `--profil` (eigenes userData und eigene Einzelinstanz-Sperre).
- Abweichungen vom Konzept unten: keine Kanäle `mimo:pkg-accept`/`mimo:pkg-state` als Zustimmung – zugestimmt wird über die Stufe
  (`mimo:update-mode` = `download`); `mimo:update-auto`/`mimo:update-available` ersetzt durch `mimo:update-mode`/`mimo:pkg-state`.

**Konzept (Teil 1, 17.12.2026 – Grundlage des Baus, Abweichungen siehe „Stand 2a“ oben):**
Ziel: kleine Updates tauschen nur die Spieldateien (`resources/game` → Kopie unter `<userData>\Spiel\<Version>\`), nie `MIMO.exe`
oder den Hauptprozess (`resources/app`) – Smart App Control prüft nur Programmdateien, die bleiben bitgleich. Braucht ein Paket einen
neueren Hauptprozess (`minDesktop`), bleibt es beim heutigen Hinweis mit Download-Seite. Bau in Teil 2 (zwischen T2 und T3).

**Ergebnis der Probe** (Probe-Code nur im Scratchpad, Profil-Kopien; `%APPDATA%\MIMO` und `MIMO-Test` vorher/nachher bitgleich geprüft):

| Punkt | Ergebnis | Beleg |
|---|---|---|
| 1 Spielstände aus anderem Ordner | **ja** – derselbe localStorage, dieselben Sicherungsdateien | Kopie von `MIMO-Test`: Lauf aus `profil\Spiel\0.6.0-probe\` schreibt Marker, Lauf aus dem Projektordner liest ihn; `magierballerung.save/.global/.slots` gleiche SHA-256; `location.origin` beide `file://`; `writeBackup` landet in derselben `Sicherungen\`. Kein Speicherschlüssel hängt am Pfad (speicher-waechter) |
| 2 Ladeort / nur ein Ordner | **ja**, alles hängt schon an `GAME_DIR` | Fremde Datei außerhalb → `ERR_BLOCKED_BY_CLIENT` (Netzfilter); fremde Datei *im* Spielordner bekommt zwar `window.mimoDesktop` (preload läuft immer), jeder Aufruf scheitert an `fromGame` (`writeBackup` → false) |
| 3 Smart App Control | **lokal ja**, Spielertest offen | SAC an (`VerifiedAndReputablePolicyState = 1`); gepackte `MIMO.exe` (= `electron.exe`, SHA `31AD…5F32`) aus `dist\win-unpacked`-Kopie mit Probe-`main.js` lädt aus `%LOCALAPPDATA%\MIMO-SAC-Probe\Spiel\0.5.1-probe\`, Brücke ok, kein neues CodeIntegrity-Ereignis. **Befund nebenbei:** der jeweils erste Start von `electron.exe` nach längerer Pause wurde schon heute einmal gesperrt (Ereignis 3077, 08.12./09.12./17.12. je 1×), zweiter Start läuft – unabhängig vom Ladeort |
| 4 Sicher tauschen | **ja** | Node-Probe mit lokalem Server: falsche Prüfsumme, Abbruch im Download, Pfad `../`, Datei nicht im Manifest → abgelehnt, `Spiel\` unverändert, Reste weg; „Strom weg“ vor dem Umbenennen bzw. vor dem Zustand → nächster Start nimmt die alte Fassung, `.neu-*` wird entfernt |
| 5 Speicherformat beim Rückfall | **ja, mit zwei Lücken** | T1-Schutz greift für Platz, `.backup` und Gerätestand (Platz gesperrt, nichts geschrieben). Lücke A: `writeBackup` (Hauptprozess) prüft kein Format – nach „neu beginnen“ im gesperrten Platz überschreibt die ältere Fassung `platz-N.mbsave`, nach 1 h auch `.vorher`. Lücke B: Migration beim ersten `load()` – nach „bereit“ ist kein automatischer Rückfall mehr sinnvoll |
| 6 Lokaler Update-Test | **ja** | gültig → aktiv ab nächstem Start; Probelauf ohne „bereit“ → Rückfall auf die **vorige Paket-Version**, Paket als defekt gemerkt und nicht erneut angeboten; `minDesktop` zu hoch → Hinweis-Weg |
| 7 Datenschutz/Netz | Entwurf unten | nur GitHub, keine Kennung |
| 8 `publish.ps1` | Konzept unten | – |

**Ablauf** (nur Hauptprozess; das Spiel bekommt nur Status und darf zustimmen):
```
Start ─► wähleFassung()  (Spiel\zustand.json lesen, .neu-* löschen)
          ├─ probe offen & kein „bereit“ beim letzten Start ─► aktiv = vorher, Paket → defekt, Meldung „Rückfall“
          ├─ Ordner aktiv ungültig (Manifest/SHA) ───────────► vorher, sonst mitgeliefert
          └─ GAME_DIR festlegen (für die ganze Laufzeit) ─► Netzfilter + isGameUrl nur dafür ─► Fenster laden
Spiel: Titel sichtbar ─► mimo:ready ─► probe erledigt, alte Ordner aufräumen (aktiv + vorher bleiben)
Abfrage releases/latest (wie heute, Einstellung) ─► neuer als aktive Spielversion?
          ├─ Paket fehlt / defekt bekannt / minDesktop > app.getVersion() ─► heutiger Hinweis + Download-Seite
          └─ Rückfrage im Titel/Pausenmenü ─► Ja:
               Download ZIP + .sha256.txt nach Spiel\.neu-<Ver>-<Zufall>\ (Größen-/Zeitlimit, nur erlaubte Hosts)
               ─► SHA-256 ZIP = .sha256.txt (+ Signatur, Entscheidung 3) ─► ZIP lesen (Pfadprüfung)
               ─► spieldaten.json: version = Tag, minDesktop, jede Datei SHA-256, keine fremde Datei
               ─► nach .neu-…\spiel\ schreiben ─► rename → Spiel\<Ver>\ ─► zustand.json atomar (tmp + rename): vorher = aktiv, aktiv = Ver
               ─► „Jetzt neu starten“ (app.relaunch + app.exit, nur aus Titel/Pausenmenü, nach save) / „Später“ = beim nächsten Start
```

**Dateien** (`<userData>` = `%APPDATA%\MIMO`, mit `--profil` das Test-Profil):
- `Spiel\zustand.json` – `{ v: 1, aktiv, vorher, probe: { version, start } | null, ok: [], defekt: [], meldung }`; nur der Hauptprozess schreibt.
- `Spiel\<Version>\` – `index.html`, `manifest.webmanifest`, `css\`, `js\`, `assets\` (dieselbe Liste wie `extraResources`) + `spieldaten.json`.
- `Spiel\.neu-<Version>-<Zufall>\` – nur während des Downloads, beim Start immer gelöscht.
- Manifest `spieldaten.json`: `{ format: 1, version, minDesktop, saveFormat, globalFormat, files: { "<pfad>": "<sha256>" } }`.
- GitHub Release: fester Anhang `MIMO-spieldaten.zip` + `MIMO-spieldaten.zip.sha256.txt` (`<sha256>  MIMO-spieldaten.zip`), neben `MIMO-windows.zip`.
- Größe heute: rund 3,4 MB entpackt (js 2,0 MB, assets 1,3 MB), als ZIP etwa 1 MB.

**Änderungen in `desktop/main.js` (Teil 2):**
- `GAME_DIR` nicht mehr als feste Konstante beim Laden, sondern einmal in `start()` vor `lockDownSession()` gewählt und danach
  eingefroren; `GAME_INDEX`, `GAME_URL`, `isGameUrl`, `gameRelative`/`insideGameDir` (Netzfilter, `openOutside`) leiten sich wie heute
  nur davon ab → genau **ein** Ordner gilt als Spiel; die mitgelieferte Fassung und andere `Spiel\…`-Ordner sind während des Laufs
  gesperrt. Kein Umschalten zur Laufzeit, nur per Neustart.
- Erlaubt sind nur `resources\game` oder ein Unterordner direkt unter `<userData>\Spiel\` mit gültigem Manifest (Name = Versionsmuster,
  `path.relative` ohne `..`, keine Verknüpfungen/Junctions: `fs.realpathSync` muss im selben Ordner liegen).
- Der Hauptprozess lädt **nie** Code aus `Spiel\` (`require`, `preload`, `icon` bleiben in `resources\app`); `preload.js` unverändert
  bis auf neue Kanäle. Neue IPC (alle mit `fromGame`): `mimo:ready`, `mimo:pkg-state` (Status/Fortschritt an das Spiel),
  `mimo:pkg-accept`, `mimo:pkg-restart`. Download-URL kommt nie aus dem Spiel.
- Mitgelieferte Fassung neuer als `aktiv` (Spieler hat ein neues ZIP entpackt) → mitgeliefert gewinnt, `zustand.json` wird geleert.
- Versionsvergleich der Abfrage gegen die **aktive Spielversion** (Manifest bzw. `app.getVersion()` für die mitgelieferte), `minDesktop`
  gegen `app.getVersion()`. Die heutige Abfrage hat `redirect: 'error'` – der Download braucht Weiterleitungen, nur zu `github.com`,
  `objects.githubusercontent.com`, `release-assets.githubusercontent.com` (in Teil 2 gegen die echte Weiterleitung prüfen).
- ZIP lesen ohne Zusatzpaket: zentrales Verzeichnis + `zlib.inflateRawSync` (Probe: rund 30 Zeilen). `\` in Namen (Compress-Archive
  von PowerShell 5.1) → `/`; nur `[\w.-]`-Pfadteile, keine `..`; nur Endungen `.html .js .css .json .webmanifest .png .jpg` (Liste in Teil 2 festlegen).

**Verbindlich für Teil 2 (Prüfung code-pruefer 17.12.2026):**
1. **Defekt nur bei echtem Fehlstart:** `did-fail-load`, `render-process-gone` oder 60 s offenes Fenster ohne „bereit“ – oder zwei Starts
   hintereinander ohne „bereit“. Schließt der Spieler das Fenster vor „bereit“, zählt das nicht (sonst wäre ein gutes Paket dauerhaft gesperrt).
2. `aktiv`/`vorher` aus `zustand.json` beim Lesen gegen das Versionsmuster prüfen (kein Pfadausbruch über eine manipulierte Datei);
   `GAME_DIR` per `fs.realpathSync.native` wählen (Junctions, 8.3-Namen, Schreibweise), nur einmal setzbar (zweites Setzen wirft), Wahl erst
   nach `requestSingleInstanceLock` und nach `setPath('userData')`; `zustand.json` nur aus `app.getPath('userData')`. Tests: Junction
   `Spiel\0.6.1` → Fremdordner wird abgelehnt; Benutzerordner mit Leerzeichen/Umlaut.
3. ZIP-Leser: ZIP ≤ 20 MB, ≤ 500 Einträge, je Datei ≤ 8 MB, Summe ≤ 40 MB, `inflateRawSync(raw, { maxOutputLength })`; ZIP64, Verschlüsselung,
   Methode ≠ 0/8, doppelte Namen (auch nur Groß-/Kleinschreibung verschieden), reservierte Windows-Namen (`CON`, `NUL` …), Punkt/Leerzeichen
   am Ende ablehnen; Grenzprüfung aller Offsets; Dateimenge = Manifest genau, in beide Richtungen. Endungen klein geprüft; `.js` nur unter
   `js/`, `.json` nur `spieldaten.json`; nie `.exe .dll .node .asar .cjs .mjs`.
4. `zustand.json`: tmp schreiben + `fsyncSync` + `rename`, bei `EPERM`/`EBUSY` (Virenscanner) 3–5 Wiederholungen mit 50–200 ms, sonst bleibt die
   alte Fassung; Kopie `zustand.json.bak`; kaputte/leere Datei → `.bak`, sonst mitgeliefert. Dasselbe Wiederholen beim Ordner-`rename`;
   liegt `Spiel\<Ver>\` schon (nie aktiv gewesen), wird er vorher gelöscht. Mitgelieferte Fassung auch bei **gleicher** Version vorziehen.
5. Signatur (Entscheidung 3): signiert wird `spieldaten.json` inkl. ZIP-Hash und Version (`crypto.verify(null, …)` mit Ed25519, kein
   Zusatzpaket), nur Version > aktive annehmen (kein Zurückspielen eines alten signierten Pakets), Ersatzschlüssel in `main.js`;
   Signieren als interaktiver Schritt in `publish.ps1`, privater Schlüssel nur offline.
6. Rückfallziel nur mit `saveFormat` ≥ zuletzt gesehenem Format, sonst Meldung statt Start in eine Sperre.
7. Updater in **einer** Datei `desktop/updater.js` (`main.js` ruft nur `wähleFassung()`/`init()`), Vertriebs-Schalter in `resources/app`
   (z. B. `vertrieb.json` `{ "kanal": "zip" | "steam" }`): bei Steam (0.7) keine Abfrage, kein Download, `Spiel\` wird ignoriert.
   Eine `checkForUpdate`-Abfrage liefert Tag und Anhänge; Download in eigener Session `mimo-spieldaten` (ohne Cache), `redirect: 'manual'`,
   jeder Sprung nur `https:` zu den erlaubten Hosts. Neue IPC zusätzlich nur bei `app.isPackaged` und eingeschalteter Einstellung.

**Fehlerfälle → Verhalten:**
| Fall | Verhalten |
|---|---|
| kein Netz, 404, Zeitüberschreitung, Abbruch | still bzw. Meldung „Update fehlgeschlagen“, alte Fassung läuft, `.neu-*` weg |
| Prüfsumme/Signatur/Manifest falsch, fremde Datei, `../` | „Datei beschädigt“, verworfen, nicht als defekt gemerkt (nächster Start darf neu laden) |
| `minDesktop` zu hoch | heutiger Hinweis mit Download-Seite |
| Strom weg in jedem Schritt | Umschalten ist nur das `rename` von `zustand.json` → vorher alt, danach neu; Reste beim Start gelöscht |
| neue Fassung meldet kein „bereit“ | nächster Start: vorige **Paket**-Fassung (sonst mitgeliefert), Paket `defekt`, Meldung „Rückfall“ |
| Fehler erst nach „bereit“ (z. B. im Kampf) | kein automatischer Rückfall (Platz kann schon migriert sein) → Entscheidung 5 |
| Rückfall auf Fassung mit kleinerem Format | T1-Schutz: Platz gesperrt, nichts überschrieben, Hinweis „neueres Format“; Sicherungsdatei siehe Lücke A |

**Speicherformat (speicher-waechter):** „bereit“ wird auf dem Titel gemeldet – vor jeder Platzwahl, also vor der Migration des Platzes
(Gerätestand ist durch `GLOBAL_FORMAT` geschützt). Rückfall bevorzugt die vorige Paket-Version (Manifest `saveFormat` ≥ gespeichertes Format),
erst dann die mitgelieferte. Alte Ordner erst löschen, wenn die neue Fassung einmal „bereit“ gemeldet hat; behalten werden `aktiv` + `vorher`.
In Teil 2 nötig: **Lücke A** schließen – `writeBackup` überschreibt nie eine Datei mit höherem Format (Format vom Spiel mitgeben oder
im Hauptprozess aus dem Kopf lesen; sonst nach `platz-N.neuer.mbsave` ausweichen) und rotiert `.vorher` nicht über einen neueren Stand;
beim Umschalten auf ein Paket mit höherem `saveFormat` einmalig `platz-N.vor-<Version>.mbsave` (Muster `writeBackupOnce`).
Nachprüfung speicher-waechter (17.12.2026):
- Signal „bereit“ in `js/main.js` direkt nach `title.open()` (heute Zeile 1581). Bis dahin schreibt das Spiel nichts. Danach schreiben erst
  Aktionen des Spielers (Einstellungen/Patchnotes → Gerätestand, geschützt durch `GLOBAL_FORMAT`; Kopieren/Importieren/Löschen von Plätzen;
  `playSlot` → Migration). Für diese Fälle gibt es nur die Format-Sperre und keinen automatischen Rückfall (Entscheidung 5).
- **Höchstes Format melden:** Der Hauptprozess kann den localStorage nicht lesen. Das Spiel schickt deshalb mit „bereit“ und nach jedem
  Speichern das höchste gefundene Format (Plätze, `.backup`, Gerätestand). Der Hauptprozess merkt es als `maxFormat` in `zustand.json`.
  Als Rückfallziel kommt nur eine Fassung mit `saveFormat` ≥ `maxFormat` in Frage. Passt keine (auch die mitgelieferte nicht), startet
  das Spiel trotzdem nicht in die Sperre: Es kommt die Meldung „neueres Format – bitte neue Version laden“ mit Knopf zur Download-Seite.
- `hold`/gesperrter Platz darf kein `saved` auslösen (heute so, `saveManager.save` bricht vorher ab). Test mit Fixture „Format höher als
  Fassung“ in Teil 2. Testseiten beim Bau: save, release, slots, title, patchnotes.

**Datenschutz (`datenschutz.html` Punkt 7, nur Entwurf – erst mit dem Bau übernehmen):** zusätzlich zur Versionsabfrage bei
`api.github.com` lädt die Desktop-Version **nur nach Zustimmung** `MIMO-spieldaten.zip` + Prüfsummendatei von `github.com` (Weiterleitung
auf `*.githubusercontent.com`). Übertragen werden technisch nur IP-Adresse, Zeitpunkt und der User-Agent „MIMO-Desktop“; keine
Kennung, keine Cookies (eigene Session ohne Cache), kein Spielstand. Gespeichert unter `%APPDATA%\MIMO\Spiel`. Abschaltbar.
Satz „baut außer dieser Abfrage keine Verbindungen auf“ → „außer diesen Abfragen und Downloads“. Volltext-Entwurf sowie Rückfrage-,
Status-, Fehler- und Einstellungstexte (redakteur, mit `G.t()`-Schlüsseln): lokal `Ausgaben/a-probe/texte-entwurf.md`. SAC-Spielertest:
`Ausgaben/a-probe/LIESMICH.txt` + `sac-main.js`, Ablauf-Probe `Ausgaben/a-probe/updater-probe.js` (alles nur lokal).

**`publish.ps1` (Konzept Teil 1 – gebaut in Teil 2b, siehe „Stand 2b“ oben):**
- `-DesktopRelease` baut zusätzlich `MIMO-spieldaten.zip` aus genau der `extraResources`-Liste + `spieldaten.json` (version = Tag,
  `minDesktop` aus einer Konstante – Vorschlag `desktop/package.json` `version` des Hauptprozesses, den das Paket braucht, in
  `js/data/config.js` als `G.MIN_DESKTOP`; `saveFormat`/`globalFormat` aus `migrations.js`/`saveManager.js` gelesen), prüft das ZIP
  mit demselben Leser wie das Spiel (Rundlauf) und hängt beide Dateien an; `-Promote` verlangt dann genau vier Anhänge.
- Nach `npm ci`: SHA-256 von `desktop/package.json` (und `package-lock.json`) vorher/nachher gleich, sonst Abbruch (npm 11 schreibt bei `--dry-run`).
- `allowScripts` mit `{"electron-winstaller": false}` im 0.6-Build (Beschluss turm.md Teil C, 13) – Änderung an `package.json` vor dem
  Release, danach gilt die Gleichheitsprüfung.
- ZIP mit `/` in den Namen erzeugen (nicht Compress-Archive von PowerShell 5.1, sondern `System.IO.Compression.ZipFile` mit eigenen Namen
  oder Node), feste Reihenfolge.

**Entschieden (Nutzer, 17.12.2026: „Ja, so übernehmen“):** alle sieben Empfehlungen unten gelten, dazu drei Ergänzungen:
- Nach jedem Update werden einmal die Patchnotes gezeigt (vorhandenes Menü 📰), damit niemand still neue Regeln bekommt.
- Ein altes `autoUpdate: true` gilt als **„Nur Hinweis“**, bis die einmalige Frage („künftig automatisch laden?“) mit Ja beantwortet ist.
- Der private Signatur-Schlüssel (Ed25519) liegt **außerhalb** des Projektordners, wird nie hochgeladen und hat eine Sicherungskopie
  (z. B. USB-Stick). Schlüssel verloren = nur noch volles ZIP-Release mit neuem öffentlichem Schlüssel.
Gebaut wird Etappe A Teil 2 **nach T2** (vor T3). Offen bleibt nur der SAC-Spielertest des Nutzers (`Ausgaben/a-probe/LIESMICH.txt`).

**Entscheidungen 1–7 (Vorlage, alle wie empfohlen entschieden):**
1. Rückfrage **vor jedem Update** oder **einmal** („künftig automatisch laden“, Neustart immer selbst). Empfehlung: einmal fragen, Standard aus bis zur Zustimmung.
2. Einstellung: heute `autoUpdate` (an/aus). Empfehlung: **ein** Schalter mit drei Stufen „Aus / Nur Hinweis / Updates laden“. `autoUpdate`
   bleibt für „Aus“ bzw. „An“ maßgeblich, ein zusätzlicher Text-Schlüssel (Standard in `js/data/effects.js`, Prüfung in `settings.set` wie bei
   `quality`) unterscheidet nur „Hinweis“ und „Laden“. Dafür ist keine Migration nötig: `settings.deserialize` nimmt fehlende Schlüssel als
   Standard und verwirft Werte mit falschem Typ. Bekannte Grenze: Startet der Spieler zwischendurch die 0.5.1, geht der neue Schlüssel
   verloren, und es gilt wieder der Standard (harmlos).
3. **Signatur** zusätzlich zur Prüfsumme (Ed25519, öffentlicher Schlüssel fest in `main.js`, privater nur offline beim Nutzer)? Ohne sie schützt
   nur HTTPS + GitHub-Konto: wer das Konto/Token übernimmt, könnte Spielcode mit Brücke verteilen. Empfehlung: ja.
4. Wie viele alte Fassungen behalten: Empfehlung 2 (`aktiv` + `vorher`), mitgelieferte bleibt sowieso.
5. Fehler nach „bereit“: Knopf „Vorige Version starten“ in den Einstellungen anbieten oder nur das nächste Update abwarten? Empfehlung: Knopf (mit Hinweis auf Format-Sperre).
6. Wartezeit für „bereit“: Empfehlung 60 s nach Laden der Seite (langsame Rechner).
7. Gilt für 0.6 → 0.6.x nur, oder auch 0.6 → 0.7 (wenn Electron gleich bleibt)? Empfehlung: jede Version, solange `minDesktop` passt.

## 11. Tests
- Tests: alle Seiten in `tests/` im Browser öffnen (save, game, enemies, abilities, items, shop, quests, worlds, crafting, polish, release, patchnotes, classes, balance, talents, talentblocks, talenttrees) (oder headless mit Edge `--dump-dom`). Node.js ist installiert (für `desktop/`: npm, electron-builder); die Testseiten laufen trotzdem nur im Browser bzw. über `tests/run-tests.ps1`. Headless mit `--virtual-time-budget` läuft `requestAnimationFrame` nicht (Loop per `loop._frame()` antreiben) und Web Audio kann hängen (Ton stumm schalten).
- Spieltests der Desktop-Version (ungepackt) nur über die Verknüpfung „MIMO 0.6 Test“ bzw. mit `--profil=<Ordner ohne Leerzeichen>`, nie mit dem echten Benutzerordner (Abschnitt 10).
- Leistungstests (tower „40 Gegner je Raum“, obstacles „B1-Raum“) nutzen den getrimmten Mittelwert: Von 60 Bildern werden die 3 langsamsten verworfen, die Grenze bleibt 12 ms. Grund: einzelne Aussetzer des Mess-Browsers (Headless-Stalls, etwa +4 ms aufs Mittel je Aussetzer). Bewusst kein Median.

- Agenten-Team (ab 04.12.2026, Dateien `.claude/agents/*.md`, nur lokal): Ablauf je Aufgabe – Hauptagent baut (oder `daten-designer` für reine Datenarbeit) → `code-pruefer`, bei Speicherbezug `speicher-waechter` → `tester` mit den betroffenen Seiten → `redakteur` für Patchnotes → Commit durch den Hauptagenten. `balance-analyst` und `art-director` liefern nur Vorschläge; `art-director` schreibt auf Wunsch Trendberichte (RPG/Roguelike/Branche, mit Quellen, nur Inspiration, nichts kopieren). `boss-designer` (Sonnet, seit 17.12.2026) liefert Boss-Steckbriefe – Aussehen in Draufsicht, Fähigkeiten, Phasen, Raum-Interaktion – mit Ideen-Recherche im Web; nur Vorschläge, ändert nichts. Nur `redakteur` und `daten-designer` dürfen Dateien ändern, kein Agent ruft `publish.ps1` auf.
