# Der Turm der 100 Prüfungen – Bestandsaufnahme & Umsetzungsplan (0.6)

Stand 10.12.2026, Etappe 0 (kein Spielcode). Grundlage: Idee des Nutzers `docs/turm-idee-nutzer.md` (wortgetreu), verbindlich angepasst
durch `docs/patch-0.6-plan.md` (Entscheidungen 1–6 vom 10.12.2026) und `docs/beschluss-turm-dungeons.md`.
Beiträge: speicher-waechter (Speicher), balance-analyst (Kurve, Loot, Endspiel; Gegner-/Boss-Konzept), art-director (Optik, Übersicht,
Zeichenhilfen, Recherche), daten-designer (Datenstruktur), redakteur (Namen). **Status: freigegeben 10.12.2026 – Entscheidungen in Teil C
(alle Empfehlungen, Frage 5 = echte Figur). 6a/6b auf die echte Figur angepasst; übrige Abschnitte unverändert (Stellen, die noch einen
„Turm-Ausrüstungssatz“ oder „ilvl = 30 + n“ nennen, gelten sinngemäß für die normale Ausrüstung bzw. werden in T3/T7 angeglichen).**

Alle Zahlen sind Handrechnungen mit den Ist-Formeln (nicht gemessen) und Startwerte für T7. Arbeitstitel der Bereiche: B1 Feuer, B2 Wasser,
B3 Erde, B4 Blitz, B5 Schatten, B6 Eis, B7 Gift, B8 Licht, B9 Maschinen, B10 Chaos (Reihenfolge der Idee).

---

# Teil A – Bestandsaufnahme (Abschnitt 1 der Idee)

Grundsatz: **keine zweite Kampf-, Inventar-, Shop- oder Speicher-Engine.** Der Turm ist eine neue Spielart, die die vorhandenen Systeme
mit eigenen Daten füttert.

| System | Heute (Fundstellen) | Turm: wiederverwenden | erweitern | neu |
|---|---|---|---|---|
| **Welten/Karten** | `js/data/worlds.js` (Thema: `theme.ground`, Deko `DECOR`, `waveOffset`, `difficulty`, `rewards`, `unlock`), `js/systems/worlds.js` (Fortschritt, Freischaltung, `switchTo`), `js/world/world.js` (offene Karte, Kachel-Culling, `PAINTERS` nur `skyIslands`) | Thema-Format, Boden-Culling, Tönung/Vignette, Wetter (`weather.js`) | `PAINTERS` um Plattenböden (Basalt, Fliesen, Gitter, Marmor, Riss) | **begrenzte Arena** mit Wandkante statt offener Karte; **Hindernisse mit Kollision** (Säulen, Becken, Blöcke) – gibt es heute nicht (nur Deko ohne Kollision) → größtes technisches Risiko für T2 |
| **Wellen** | `js/systems/waves.js` (`scalingFor`, `budgetFor`, `compose`, `maxAliveFor`, `startWave`, `_complete`, `_defeat`), `js/data/waves.js` (Budget 5 + 2,6·w + 0,06·w², Boss ×0,3, maxAlive 28–80, Pool 120) | Zusammenstellung über Budget/Threat, Spawnlogik, Abschluss „alle besiegt“ | Skalierungsquelle austauschbar: Turm liefert Leben/Schaden/Budget je Ebene aus `G.towerData.curve` statt aus Welle + `waveOffset` | Ebenen-Abfolge (Ebene → nächste Ebene ohne Weltkarte), Verstärkung gegen Verstecken nach 2× Sollzeit |
| **Gegner** | `js/data/enemies.js` (Felder category, hp, damage, speed, radius, behavior, movement, attack, abilities, patterns, phases, spawn, rewards, visual; `deepFreeze`), `js/systems/enemyAI.js` (Bewegung chase/zigzag/kite/boss/static; Aktionen melee, shoot, explode, groundStrike, strikeLine, tornado, mapPattern, vortex, rods, charge, blink, summon, nova, slam, spiral, barrage – alle mit `windup`), Entfesselte `js/data/affixes.js:47-60` (fast, shield, frenzy, explode, split, heal; Haken `floorRule` für den Turm) | alle Bewegungs-/Angriffsbausteine, Statuseffekte POISON/SLOW, Props (`lightningRod`), Elite/Entfesselt | Gegner-Schild als Feld (nutzt Affix-Schildlogik), `static` mit Angriff (Geschütz) | **7 gemeinsame Fundamente** (Teil B 6d): N1 Bodenzone, N2 Fessel, N3 Tarnung, N4 Schild/Frontschild, N5 Geschütz-Prop, N6 Rotation/Bumerang, N7 Platztausch/Portale; 40 Gegner in neuer Datei `js/data/enemiesTower.js` (IDs `tower_*`) |
| **Bosse, Phasen, mapPatterns** | Phasen-System `enemyAI.js:425-498` (`phases:[{threshold, patterns, cooldownMultiplier, speedMultiplier, pause}]`, Wechsel mit ≤ 1 s Pause), Muster-Liste mit `patternPause`, `intro`, `bossReward`; Aeryx `enemies.js:555-581` mit `mapPatterns.js` (field, grid, rings, wall, gale), Logik `worldHazards.js` (1 Muster gleichzeitig, ≤ 36 Warnkreise, Fairness-Test in `tests/enemies.test.html`) | Phasen, Muster, Kartenmuster, Boss-Intro, Lebensbalken (`waveHud.js`) | Lebensbalken mit Phasenmarken und Bereichsfarbe; Teilziele (Boss 9) | 10 Bosse mit eigenen Mustern |
| **Kampf** | `combat.js`, `abilities.js`, `talentEffects.js`, `player.js`, Getter für Spielerwerte (technik.md 2), `hitStop.js`, `damageNumbers.js` | vollständig | Kampf-Buffs als zusätzliche Modifikatoren über die vorhandenen Getter (nur im Turm aktiv) | Heiltrank/Buff-Taste (Tastatur + Controller) |
| **Loot, itemGenerator, Affixe, Symbole** | `js/data/items.js` (Seltenheiten Normal ×1,0 / Episch ×1,4 / Legendär ×1,9 / MIMO ×2,8, Legendär+MIMO `protected`; Drop-Tabellen je Kategorie, Boss 3 Teile 80/18/2 %; Unikate `items.js:119-131`; ilvl-Skalierung +4,5 %/Stufe bis Obergrenze), `js/systems/itemGenerator.js` (`rarityBoost` – wirkt auf Bosse kaum), `js/data/icons.js` / `G.icons` | Generator, Seltenheiten, Schutz, ilvl, Symbole | eigene Turm-Drop-Tabelle (sichtbar), 10 Waffen- + 10 Rüstungs-Basen, Bereichs-Unikate mit Passive, Affix-Gruppen je Bereich | Chancen-Anzeige im Turm-UI |
| **Inventar** | `js/systems/inventory.js` (ein Satz `equipped`, Tasche, Sperren, Verkaufen mit Schutz, Transmog, `removeUnprotectedForPrestige`) | Tasche, Sperren, Schutz, Vergleich, Verkauf | **zweiter Ausrüstungssatz „Turm“** (eigene Figur mit eigener Ausrüstung): gleiche Logik, Parameter `set` statt Kopie des Systems | – |
| **Shop** | `js/systems/shop.js` + `js/data/chests.js` = Kistenkauf in Glüglü, `shopMenu.js` | Menü-Rahmen, Kauf-Rückfrage, `inventory.add` mit Schutz | Preisfeld mit Währung (`glueglue` / `seals`), Kaufgrenzen, Doppelklick-Sperre | Turmhändler-Angebote (`js/data/towerShop.js`), Verbrauchsgegenstände |
| **Crafting-Materialien** | `js/data/crafting.js` (20 Materialien, Rezepte, Aufwertung +1…+10), `craftingMenu.js` | Materiallager, Aufwertung | 10 seltene Turm-Materialien (je Bereich 1) als Einträge in `crafting.js` | – |
| **Quests, Rangliste, Erfolge** | `js/systems/quests.js` (täglich/wöchentlich, Herausforderungen, geheime Erfolge, Titel), `js/systems/leaderboard.js` (Läufe je Platz + Gerätestand `serializeGlobal/applyGlobal`) | Titel-System, Herausforderungen, Gerätestand-Muster | Turm-Herausforderungen/Erfolge (z. B. Bereich X geschafft), Titel aus dem Turmshop über dasselbe Titel-System | Turm-Rangliste „höchste Ebene je Klasse“ (lokal, online erst mit Steam 0.7) |
| **Prestige** | `js/systems/prestige.js`, `main.js` `performPrestige` (:908-944), Punkte aus Stufe+Welle, Bedingung Stufe 100 | Prestige-Ablauf | Turm bleibt beim Prestige erhalten; Turm-Knoten (Endspiel-Variante V2) | – |
| **Speicher-Slices** | `js/main.js:1025-1043`: meta, progression, prestige, mastery, upgrades, skills, talents, inventory, shop, player, worlds, waves, stats, quests, leaderboard, companions, crafting, settings, patchnotes; Format 19 (`migrations.js:21`); Plätze `slots.js`, Gerätestand `GLOBAL_FORMAT` 1 | Anmeldung, Migration, Sicherung, `.mbsave` | – | Slice **`tower`** + Migration 20 → 21 (Teil B 6i; Format 20 seit S Teil 2) |
| **Menüs/UI** | Overlays in `menus` (`main.js:983`), `menuOverview.js`, `worldMenu.js`, `confirmDialog.js`, `toast.js`, `waveHud.js`, alle Texte über `G.t()` (`js/data/lang/de.js`) | Overlay-Rahmen, Rückfragen, Banner, Boss-Intro | Weltkarte/Menüübersicht: Eintrag „Turm“; HUD: „Ebene 24 / 100“ statt Welle | Turm-Übersicht (6h), Rast-Bildschirm |
| **Controller** | `js/core/gamepad.js` (Sticks, Knöpfe über `G.controls.pad()`), `js/ui/focusNav.js` (`data-focus`, `data-tabs`, `ensure()`), `controlTexts.js` (keine Tastennamen im Text), `bindingsView.js` | Fokus-Navigation, Belegungen | neue Aktionen „Heiltrank“, „Buff 1/2“ in `js/data/controls.js` (Tastatur + Controller, belegbar) | – |
| **Desktop** | `desktop/main.js` (Sicherungsdateien `Sicherungen/platz-N.mbsave`, Rückfrage beim Beenden, Versionshinweis) | Beenden-Rückfrage | Rückfrage im Turm: „Beenden zählt als Niederlage“ | – |

---

# Teil B – Umsetzungsplan (Etappen T1–T7)

## 6a) Hardcore-Regeln technisch, Lauflänge, Zugang

**Regeln (Entscheidung 1, geändert 22.12.2026):** Start am Anfang eines Bereichs (1, 11 … 91), frei, sobald der Boss davor mit dieser Klasse und Stufe besiegt ist (`TowerSystem.maxStart`, aus `best`, kein Speicherfeld), Tod = Lauf vorbei, 3 Versuche, Aufladung 1 pro Stunde (`rules.attempts` in den Daten).
Turmsiegel und Loot bleiben nach dem Tod.

- **Versuch** wird beim **Start** eines Laufs verbraucht (nicht beim Tod). Aufladung als absoluter Zeitstempel `nextAt`; bei mehreren
  verpassten Stunden höchstens bis 3.
- **Zurückgestellte Uhr:** `lastSeen` = höchste je gesehene Uhrzeit (wird nie kleiner). Liegt `Date.now()` darunter, rechnet die Aufladung
  mit `lastSeen` weiter (es lädt nichts auf, bis die echte Zeit wieder vorbei ist). Sprünge weit in die Zukunft bringen höchstens 3 Versuche.
- **Schließen/Neuladen/Absturz/Beenden = Tod:** Beim Start wird `run = { active, floor, classId, startedAt }` **sofort gespeichert**.
  Beim nächsten Laden gilt ein aktiver Lauf als Tod (Bestwert eintragen, `run = null`). Die Auswertung läuft nach dem Laden
  (`saveManager.on('loaded')`), `deserialize` baut nur Daten auf. Desktop: Rückfrage beim Beenden mit Zusatzsatz „zählt als Niederlage“.
- **Kein Wegladen über Plätze:** Versuche und `lastSeen` liegen im **Gerätestand** (wie die Rangliste), damit Kopieren/Importieren eines
  Platzes keine frischen Versuche erzeugt; der Platz enthält eine Kopie, beim Zusammenführen gilt das Minimum an Restversuchen.
- **Lauflänge** (balance-analyst; 90 normale + 10 Boss-Ebenen, je 5 s Übergang):

  | Variante | Normal / Boss | Voll-Lauf | je Bereich |
  |---|---|---|---|
  | Hauptspiel-Tempo | 30 s / 90 s | 68 min | 6,8 min |
  | **Empfehlung** | **45 s / 100 s** | **93 min** | **9,3 min** |
  | kurze Ebenen (Idee) | 60 s / 120 s | 118 min | 11,8 min |
  | lange Ebenen | 90 s / 150 s | 173 min | 17,3 min |

  Ohne Pause sind 1,5–3 h am Stück mit „Schließen = Tod“ nicht zumutbar (ein Absturz in Stunde 2 vernichtet alles).
  **Empfehlung: Rast + 45 s/100 s.** **Rast** nach jedem Boss (Ebene 10, 20 … 90): Der Lauf wird sauber gespeichert (`run.resting = true`)
  und darf beliebig lange liegen; in der Rast sind Turmhändler, Inventar und Ausrüstungswechsel erlaubt; Schließen in der Rast ist **kein**
  Tod, Schließen in einer Ebene bleibt Tod; ein Tod nach der Rast beendet den Lauf endgültig (kein Zurück zur Rast). Nur ein Lauf
  gleichzeitig. Ein Bereich ≈ 9 min = eine gute Sitzung; ein durchschnittlicher Lauf (Tod in Bereich 4–5) ≈ 40 min.
- **Ebenen-Ende:** alle Gegner besiegt (festes Budget in 2–3 Schüben). Gegen Verstecken: ab 3 Restgegnern markiert; nach 2× Sollzeit
  alle 15 s +10 % Tempo/Schaden für die Restgegner. „Zeit überleben“ abgelehnt (belohnt Weglaufen).
- **Zugang ab Sturmgipfel** – Vorschlag: **Aeryx besiegt** (`progression.bossKills.aeryx ≥ 1`, bleibt über Prestige, klares Ereignis
  „Nach Aeryx öffnet sich der Turm“). Alternative balance-analyst: Sturmgipfel Welle 13 (passt exakt zum Kurvenanker, geht aber beim
  Prestige verloren und braucht den Merker). In beiden Fällen ein **dauerhafter Merker** `tower.unlocked`; die Migration 20 → 21 setzt
  ihn für alle, die schon weiter sind (Aeryx-Sieg, MIMO-Dimension erreicht oder Sturmgipfel-Bestwelle ≥ 1). Nicht verwenden:
  `knownUnlocked.storm` (Migration 16 → 17 hat den Sturmgipfel für Altstände geöffnet, beweist nichts).
- **Echte Figur (Entscheidung Teil C, Frage 5, 10.12.2026):** Im Turm spielt die **aktuelle Figur des Spielers, wie sie ist**: Klasse,
  Stufe, Talente (aktive Talentseite) und die **normale angelegte Ausrüstung**. Keine feste Lauf-Stufe, kein zweiter Ausrüstungssatz,
  kein Gleichmacher. Rangliste lokal je Klasse (Klasse = Figur beim Start). Turm-Loot geht ins **normale Inventar** und hilft auch im
  Hauptspiel; er bleibt nach dem Tod. Ausrüstungswechsel nur in der Rast (nicht in einer Ebene). XP im Turm wie im Hauptspiel (Feinschliff
  in T7, Ergebnis der Stufen-Frage aus Etappe S). Ein „Ehrenlauf“ mit fester Stufe für faire Steam-Bestenlisten ggf. in 0.9.
- **Lauf-ID gegen Wegladen über die Rast (Berater, T1, mit Test):** Ein in der Rast exportierter Stand bzw. eine Desktop-Sicherungsdatei
  enthält `run.resting = true`; ohne Schutz würde ein Import nach dem Tod den Lauf wiederbeleben. Daher bekommt jeder Lauf eine **Lauf-ID**,
  die im **Gerätestand** geführt wird; beim Tod wird die ID dort als beendet markiert. Ein geladener/importierter Lauf mit beendeter
  (oder unbekannter, älterer) ID gilt als tot (Bestwert eintragen, `run = null`).
  **Entscheidung des Nutzers (13.12.2026): Variante 1, streng wie eingebaut.** Kennt der Gerätestand die ID nicht (anderer PC, neues Gerät
  oder 0.5.1 hat den Gerätestand ohne `tower` neu geschrieben), ist ein Lauf in der Rast beendet. Kein neuer Speicherschlüssel, `GLOBAL_FORMAT`
  bleibt 1. Die Rast-Ansicht sagt das deutlich (Lauf an diesen PC gebunden, endet auf einem anderen PC oder nach dem Spielen mit 0.5.1).

## 6b) Ebenen-Kurve 1–100 (zentral in `js/data/tower.js`)

n = Ebene, b = Bereich. Verankert an `waves.js:52-95` (Leben = (1 + 0,14·e)·`enemyHp` 1,2·Welt-hp, Schaden (1 + 0,075·e)·1,15·1,25)
und der Weltwechsel-Regel (Welle 1 der neuen Welt ≈ Welle 13 der vorherigen).

- **Normale Gegner, Leben:** H(n) = 17,3 · e^(0,02698·(n−1)) → +2,7 % je Ebene, **kein Sprung an Bereichsgrenzen**.
  Anker Ebene 1 = Sturmgipfel Welle 13 (×17,3), Ebene 100 = ×250 ≈ MIMO-Welle 17 ≈ 2,8× Wächter-Welle (×90).
- **Schaden:** D(n) = 9,2 · e^(0,01227·(n−1)) → Ebene 100 ≈ ×31 (MIMO-Welle 20 ≈ 30,9).
- **Boss-Leben:** (2000 + 194·(b−1)) · H(10·b) · Rollenfaktor 0,85–1,15; Schaden D/1,25 · k_b (0,9–1,3). Sollkampfzeit 60–90 s, max. 120 s.
- **Budget:** B(n) = 50 + 0,7·(n−1) + 0,002·(n−1)²; Boss-Ebenen ×0,3 Begleiter; maxAlive im Turm ≤ 40 (Leistung).
- **Elite-Anteil** 5 % → 20 % linear; **Mini-Boss** auf Ebene 5, 15, 25 …; **Entfesselte** über `affixWave` aus der Turm-Skalierung,
  nie in Boss-Ebenen.
- **Mischungen:** je Bereich ein neuer Gegnertyp ab Ebene 1/2/4/6; Ebenen 8–9 als „Mix-Raum“ mit einer überrepräsentierten Rolle.
  Höchstens 2 neue Mechaniken gleichzeitig.

| Ebene | Leben ×H | Schaden ×D | Boss-Leben | Budget | Elite | Vergleich |
|---|---|---|---|---|---|---|
| 1 | 17,3 | 9,2 | – | 50 | 5 % | = Sturmgipfel Welle 13 |
| 10 | 22,1 | 10,3 | 44.108 | 56 | 6 % | Boss ≈ 1,45 × Aeryx (30.514) |
| 11 | 22,7 | 10,4 | – | 57 | 7 % | +2,7 %, kein Sprung |
| 30 | 37,8 | 13,1 | 90.333 | 72 | 9 % | |
| 50 | 64,9 | 16,8 | 180.117 | 89 | 12 % | Boss < Wächter (262.851) |
| 60 | 85,0 | 19,0 | 252.379 | 98 | 14 % | Normal ≈ Wächter-Welle |
| 70 | 111,3 | 21,5 | 352.122 | 108 | 15 % | Boss > Wächter |
| 90 | 190,9 | 27,4 | 678.035 | 128 | 18 % | |
| 100 | 250,0 | 31,0 | 936.500 | 139 | 20 % | Boss = 3,6 × Wächter |

**Spielerseite = echte Figur (geändert 10.12.2026):** Die Figur bringt ihre eigene Stufe und Ausrüstung mit; der Turm gibt keine Stufe
vor. Zugang ab Aeryx-Sieg → der Mindestfall ist eine Figur, die Aeryx gerade geschafft hat (Bot-Profil C/D: Stufe ≈ 30–90, legendär
+0…+5); darauf bleibt Ebene 1 = Sturmgipfel Welle 13 verankert. Hohe Stufen (heute ohne Grenze: +5 % Leben, +3 % Schaden je Stufe)
laufen durch die ersten Bereiche schneller – gewollt. **Ergebnis Etappe S (Nutzer, 10.12.2026, `docs/balance-befund-0.6.md`):** Stufen-Bonus
unverändert, keine Stufen-Kopplung, Kurve 6b für Ebene 1–100 bleibt (Anker ×250; ×250 oder ×350 entscheidet T7 nach Messung). Die Formeln
H(n)/D(n) in `tower.js` **ohne Obergrenze** anlegen (keine Klammer auf n ≤ 100), damit V3 „Ebene 101+“ später nur Daten braucht. Die Lücke
zwischen Aeryx-Bezwinger (Boss-Wand ≈ Ebene 35–55 Bot) und Magier 154 (≈ 220) schließen die **Schwierigkeitsstufen** (unten), nicht die Kurve.
Drop-Gegenstandsstufe: aus Ebene und Bereich (Startwert 30 + n), Feinschliff T3/T7. Die frühere
Rechnung mit fester Lauf-Stufe 30 → 140 (Gegner ≈ ×16 gegen Spieler ≈ ×28) entfällt. Messung in T7 (Bot,
alle 6 Klassen). Test: Kurve stetig (kein Schritt > x % von n zu n+1), `G.balance` nicht doppelt eingerechnet.

### Schwierigkeitsstufen II + III (Entscheidung 10.12.2026, Variante d aus `docs/balance-befund-0.6.md` 2.5; Bau T6, Werte T7)

- **Prinzip:** fester Aufschlag je Stufe auf H(n) und D(n) (und damit Boss-Leben/-Schaden), **keine** Stufen- oder Ausrüstungsformel.
  Datenfeld in `js/data/tower.js`, z. B. `difficulties: [{ id: 1, hp: 1, dmg: 1 }, { id: 2, hp: 13, dmg: 3.3, seals: 1.5, ilvl: 30 },
  { id: 3, hp: 169, dmg: 10.9, seals: 3, ilvl: 90 }]` – Startwerte: Stufe II = Kurve mit s = 2,0 bei Ebene 100 (H ×13, D ×3,3, Boss-Leben
  ×13 – der Aufschlag gilt schon ab Ebene 1: Stufe II Ebene 1 ≈ MIMO-Welle 17–20, Stufe III Ebene 1 ≈ MIMO-Welle 38), Stufe III = II zweimal
  (Handrechnung, in T7 messen). Ein Multiplikator in der Kurvenfunktion, nicht drei Kurven. Weicht T7 ab: **zuerst D anpassen, nicht H**.
- **Freischaltung:** Stufe II nach dem **ersten Sieg über Ebene 100** (Boss 10) in Stufe I, Stufe III nach dem ersten Sieg über Ebene 100 in
  Stufe II. Dauerhaft (übersteht Prestige wie `tower.unlocked`); Wahl vor Laufbeginn in der Turm-Übersicht, im Lauf fest.
- **Belohnung:** Stufe II Siegel ×1,5, Gegenstandsstufe +30 (Beschluss); Stufe III Siegel ×3, Gegenstandsstufe +90 (Gegenprobe: sonst bringt die
  niedrigere Wand in III weniger als II; Turm-Beute bleibt unter dem MIMO-Wert 218 an Welle 50). Drop-Raten unverändert. Option T7: II +40.
- **Rangliste/Bestwert:** eigene Bestebene **je Klasse und Stufe** (lokal), Anzeige „Stufe II · Ebene 37“. Erst-Abschluss-Belohnungen
  (Siegel 100·b, Erstsieg-Teile) gibt es **einmal je Bereich** über alle Stufen – keine zweite Runde in Stufe II/III.
- **Erwartung (Gegenprobe balance-analyst S2, Handrechnung Bot–Mensch):** Magier 154: II ≈ 125–165 (schafft II), III ≈ 30–80; Magier 117:
  II ≈ 110–150, III ≈ 25–65. Waldläufer 28/54 und Profil C kommen als Mensch in II auf Ebene ≈ 10–50 (weicher Einstieg, Tor Ebene 100). Aeryx-Bezwinger
  erreichen Stufe II meist gar nicht. Unsicherste Zahl: III im Bot (Überleben bei D ×10,9) – T7 misst einen Stufen-Sweep Magier 117/154.
- **Speicher:** gleich in T1 im Slice `tower` vorsehen (6i: `tier`, `unlockedTiers`, `best` je Klasse und Stufe), damit T6 keine weitere
  Migration braucht.

## 6c) Bereichs-Steckbriefe (art-director; Namen siehe Teil C, Frage 1)

**Gemeinsame Regeln:** Innenräume (Arena-Platte mit Wandkante, Säulen im Feld, Licht aus Quellen im Raum, kein Horizont).
Bodenhelligkeit höchstens 55 %, meist 12–30 %. **Rot/Orange-Regel:** kein Turm-Boden und keine Deko im Farbton 0–30°; Wärme über
Violett-Magenta (300–345°) oder Gelb ab 50°; Deko pulsiert ≤ 1,5 Hz, nie mit hellem Innenrand, Helligkeit < 47 % oder Deckkraft < 60 %.
Warnungen behalten die Lösung aus 0.5 (dunkle Kontur `#2a0806`, heller pulsierender Innenrand `#fff1e0`, Füllung `#ff5a28`).
**Ausnahme Lava:** Lava ist orange (Kern `#b4661e`), aber nur als Gefahr/Graben (Gelände), Glühen ≤ 1,5 Hz (0,5 Hz); der Boden bleibt dunkel.
Jeder Bereich hat eine **Leitform** (Rune) auf Boden, Säulen und in der Übersicht – erkennbar auch ohne Farbe.
Kontaktbogen je Bereich: Spieler + 40 Gegner + 6 Warnungen auf jeder Raumvariante, 16:9 ≥ 960×540 + 1:1-Ausschnitt; heikle Farben
zuerst (B1, B3, B7, B8).

| # | Palette (Boden · Wand · Akzent · Licht · Extra) | Boden / Wände | Licht · Partikel | Raumvarianten (Zweck) | Bossarena | Abgrenzung |
|---|---|---|---|---|---|---|
| B1 Feuer | `#2a1f28` · `#1b141c` · Glutadern `#8a2a5e` · Glutkern `#e0a0c8` · Rauch `#4a3a48` | Basaltplatten, **Glut dunkelmagenta mit rosa-weißem Kern, nie Rot/Orange**; Gussrippen-Wände, Säulen mit Kohlebecken | Rosa-weiß aus Becken, 1,2 Hz · Funken, Asche | Kohlebecken-Ring (Deckung) · zwei Plattenflure (Engstelle) · Halle mit 6 Säulen (Umlaufen) | runde Schmiede, 4 Amboss-Sockel, Adern leuchten in Phase 2 (≤ 70 %) | Vulkan = Landschaft mit Lava/Orange |
| B2 Wasser | `#1d3a40` · `#102428` · Kaustik `#4fa8a0` · `#9fe8d0` · `#0b161c` | überflutete Fliesen, Kaustik-Kachel (verschoben), Wasserfall-Bänder | kalt-grün von oben · Blasen | Becken mit Inselplatten · Wasserfall-Gasse · Kammer mit Mittelsäule | Wasserkuppel mit Gitterrost, Wasserspiegel steigt (Tönung) | Kristallhöhlen = blau/violett |
| B3 Erde | `#34362c` (olivgrau, **nicht braun** – Braun 20–35° liegt im Gefahrbereich) · `#22241c` · Moos `#4f6b3a` · Wurzel `#5b4a34` · Rune `#d9d2b8` | Steinplatten mit Moosfugen, Wurzeln brechen durch | fahles Weißgelb aus Runensteinen · Staub | Säulenfeld (Deckung gegen Fernkampf) · Wurzelwall (Engstellen) · Geröllhalde | Plateau mit 4 Wurzelsockeln, Risse in Phase 2 | Wald = hell, draußen |
| B4 Blitz | `#171a2e` · `#0f1120` · Leitbahn `#3e4a8c` · Blitz `#fff6b0` · Funke `#bfe8ff` | Metallgitter mit Leitbahnen, Spulentürme | kurzes Aufblitzen ≤ 0,15 s (Einstellung Blitze) · Funkenbögen | 4 Spulen im Quadrat · zwei Gitterbrücken · Platte mit Mittelspule | Gitterpodest mit 6 Spulen | Sturmgipfel = draußen, Wolken, Gold |
| B5 Schatten | `#10131f` · `#0a0c14` · Mondsilber `#8fa0c8` · Portalrand `#c9d1ff` · `#050610` | schwarze Fliesen mit Silberfugen, Spitzbögen, Portalringe | Spieler als Lichtquelle (`darkness` 0,45), Mondstrahlen · Nebel | Portalhalle · Wandelgang · Thronsaal | Thronsaal, Lichtkreis −20 % in Phase 2 | Schattenreich = violetter Nebel |
| B6 Eis | `#3a5470` · `#1e3048` · Frostader `#cfe6f5` · Reif `#eaf6ff` · `#1c2c44` | dunkles Eisglas (~35 %), Eisblockwände | kaltweiße Kristall-Leuchter · Schnee | Eisfläche (nur Optik) · Säulenhalle mit Blöcken · Thronvorhof | Thronplattform, Eisblöcke wachsen am Rand (Deckung) | Eisreich = hell (81 %), draußen |
| B7 Gift | `#252e1f` · `#161c14` · Schleim `#3d5a1e` · Spore `#c8d8b8` · Pilz `#d8d890` | Moderboden, flache Pfützen, Rohre, Fässer | gelblich-weißes Pilzlicht · Sporen | Fässer-Gewölbe · Pilzgarten · Rohrhalle mit Giftpfützen | Becken mit Brücken, Pfützen füllen sich | Gift-Grün bleibt dunkel (≤ 40 %) – helle Limette ist das Heil-Signal |
| B8 Licht | `#6a6e8c` · `#4a4e6a` · Gold-Intarsie `#d8c27a` · `#9ec5f0` · `#fffaf0` | Marmormosaik, Gold **nur als dünne Linien** (Legendär-Nähe) | weiße Strahlen von oben · Goldstaub, Federn | Säulengang · Rundtempel mit 4 Altären · Treppenhof | Rundhalle, Lichtkegel wandert | Sturmgipfel = kühl, draußen |
| B9 Maschinen | `#2c3036` · `#1c1f24` · Messing `#8a7a3e` (kein Kupfer – Orange) · Plasma `#8fe8ff` · Lampe `#c8f04a` | Rasterplatten, Zahnräder in der Wand, Kolben | blasses Plasma-Cyan (dünn, Abstand zum Verbündetenring `#7ad7ff`) · Funken, Dampf | Fließbandhalle · Zahnradring · Kontrollraum mit Konsolen | Plattform mit Boden-Zahnrad, Kolben schließen Lücken | keine Kristalle, kein Eis |
| B10 Chaos | `#0b0818` · `#06040f` · Riss `#e6d8ff` · Magenta `#b02a9c` · Indigo `#3a2a8a` | zerbrochene Plattformen über Abgrund (nur Optik), Bruchstücke der anderen Bereiche | weißviolettes Pulsieren ≤ 1 Hz · Splitter | Bruchstückringe · zwei Plattformen mit Riss-Steg · Mittel-Riss | Rissplattform, Fragmente aller Bereiche kreisen | MIMO-Dimension = Gold/Regenbogen (hier kein Gold) |

## 6d) Normale Gegner (4 je Bereich, eigene Mechanik je Bereich)

Werte = Faktor auf den Basis-Gegner der Kurve (Leben/Schaden/Tempo). Basiswerte ändern sich je Bereich **nicht**, Schwierigkeit nur über
H(n)/D(n). Je Bereich mindestens: 1 Schwarm/Beschwörer, 1 Fernkampf/Unterstützer, 1 Nahkampf/Tank. Namen: Schema **Bereichs-Motiv + Rolle**
(Läufer, Schütze/Magier, Wächter, Brecher) – Namen unten sind Arbeitstitel.

**Neue gemeinsame Fundamente (je einmal bauen):** N1 Bodenzone (gepoolt, ≤ 24, Warnung → aktiv → verblassen; Schaden/Slow), N2 Fessel
(≤ 1,2 s, nie nahtlos), N3 Tarnung (Kontur bleibt), N4 Gegner-Schild + Frontschild, N5 Geschütz-Prop (`static` mit Angriff),
N6 Rotation/Bumerang, N7 Platztausch/Portale. Dazu das **Hindernis-System** aus T2.

**Gebaut in T3 Teil 3 (20.12.2026):** N5 = `def.turret` (`{ turn, arc }`, dreht begrenzt, schießt nur mit Sichtlinie, zerstörbar; Aufstellung ≥ `reach.edge` 140 px vom Rand und erreichbar) · N6 = Zonen-Bewegung `motion: 'spin'` (Strahl dreht um den Werfer, `ownerBound`) und `'boomerang'` (nur die Klinge trifft) · Minen = Zone mit `trigger` (Scharfschalten → Auslösung bei Annäherung → Explosion nach Warnung) · N7 Platztausch = Aktion `swap` mit zwei Portal-Warnungen · Element-Wechsel = Aktion `element` · eingebaute Eigenschaft = `def.innate` (zählt nicht als Variante). **Wege-Sicherung (alle Ebenen):** `groundZones.reach` – Gegner ohne Weg > 8 s oder versteckt im Endspiel (≤ 3 Rest) springen an die nächste erreichbare freie Stelle.

**Neue Bausteine für T4 (turm-bosse-ideen.md, Runde 3):** N8 Sichtlinie/Windschatten (B2, B6, B9, B10) · N9 Debuff-Pegel (B2 Versteinerung max −60 %, B6 Kälte max −30 %) · N10 Mini-Entität mit Zeitzünder (B5 Scheinbild, B7 Ableger, B10 Klon) · N11 Gelände-Zeitplan (B2, B6, B7, B9, B10) · N12 Muster-Masken in `mapPatterns.js` (Schachbrett, Ringe, Umkehr, Windschatten, Raster) · Teilziele (B8 Stelen, B9 Arme).

| Bereich (Thema) | Gegner: Rolle · Muster · Leben/Schaden/Tempo | Bausteine wieder / neu |
|---|---|---|
| B1 Feuer (Bodenflächen) | Glutkrabbler: Schwarm, Funkenfleck beim Tod · 0,4/0,5/1,2 – Lavahund: Ansturm mit Glutspur · 0,9/1,0/1,1 – Aschemagier: Glutball wird Feld · 0,7/0,9/0,9 – Magmagolem: Tank, Stampfen, Lavatropfen, Tod = Pfütze · 3,2/1,4/0,6 | charge, kite, groundStrike, slam / **N1** |
| B2 Wasser (Strömung) | Brandungsgeist: Schwarm, Schub · 0,5/0,5/1,2 – Sirene: Sog-Kegel · 0,8/0,8/0,9 – Tiefseeschlinger: Walze schiebt seitlich · 3,0/1,2/0,6 – Quallenschirm: Blasenschild für Verbündete · 0,8/0,4/0,8 | zigzag/push, vortex, strikeLine/gust / Kegelwarnung, N4 |
| B3 Erde (Wachstum, Fallen, Deckung) | Wurzelgreifer: Fessel aus dem Boden · 1,2/0,8/0,7 – Steinschleuderer: Felsen in 3er-Linie · 1,0/1,0/0,7 – Erdwächter: setzt Steinsäulen (Deckung für Verbündete) · 1,6/0,9/0,7 – Grabwurm: taucht unter dem Spieler auf · 0,5/0,7/1,0 | groundStrike, strikeLine, summon/Prop, blink / **N2**, Säulen blockieren Schüsse |
| B4 Blitz (Ketten – nicht der Einschlagsregen des Sturmgipfels) | Funkenkette: Paar mit Stromlinie · 0,4/0,6/1,2 – Donnerbulle: Aufladen, Ansturm, Entladung · 1,6/1,3/1,0 – Kettenmagier: springender Strahl · 0,8/0,9/0,9 – Wolkenreiter: Tempo-Aura · 0,9/0,5/1,0 | rods, charge, explode chain, discharge / Paarlogik |
| B5 Schatten (Tarnung, Teleport, Sicht) | Nebelschleicher: unsichtbar bis 160 px · 0,7/1,3/1,1 – Portalmagier: Portale für Gegner · 0,8/0,8/0,9 – Schleierwächter: Frontschild · 3,0/1,2/0,7 – Albtraumflüsterer: Sichtkreis −30 % · 0,8/0,7/0,9 | melee, blink, shoot / **N3**, N4, N7 |
| B6 Eis (Verlangsamung, nie Betäubung) | Frostwolf: Rudel, Kälte-Stapel · 0,5/0,7/1,2 – Eishexe: Frostfeld · 0,8/0,8/0,9 – Frostgolem: Eiswand blockiert 4 s · 3,2/1,3/0,6 – Kristallmutter: Kristalle platzen, wenn nicht zerstört · 1,5/0,8/0 | SLOW, frostWitch, slam, nova, Prop / N1 |
| B7 Gift (Flächen über Zeit) | Sumpfnatter: wachsende Lache · 0,7/0,8/1,0 – Webspinne: Netz-Slow · 1,0/0,9/1,1 – Sporenpilz: treibende Wolke · 1,0/0,5/0 – Seuchenklumpen: Aura, Tod = Wolke · 3,0/1,0/0,6 | POISON, poisonSpider, tornado-Logik, slime-Teilung / N1 wachsend/wandernd |
| B8 Licht (Schilde, Strahlen) | Lichtwächter: Frontschild + Stoß · 3,0/1,2/0,7 – Himmelskrieger: Speerlinie + Schritt-Teleport · 1,0/1,2/1,1 – Gefallener Engel: drehender Strahl · 0,8/1,0/0,9 – Seraphkugel: Schildblase · 0,6/0,3/1,0 | strikeLine, blink, push / **N4, N6** |
| B9 Maschinen (Geschütze) | Kampfroboter: Salve mit Laserpunkt · 1,0/1,0/0,9 – Geschützturm: fest, 2er-Salve · 1,5/0,9/0 – Sägewächter: Säge + Ansturm · 3,0/1,3/0,6 – Minendrohne: Minen · 0,4/0,7/1,2 | barrage, charge, explode / **N5** |
| B10 Chaos (Mischung, Regelbruch) | Wechselbalg: wechselt Element je Angriff (Farbwechsel kündigt an) · 1,2/1,0/1,0 – Risswandler: Platztausch · 0,9/0,7/0,9 – Dimensionssplitter: Teilung · 0,5/0,6/1,2 – Verderbter: eingebaute Entfesselt-Eigenschaft · 3,5/1,5/0,7 | Bausteine aller Bereiche, split, Affixe / N7 |

**Ideen für T3 (Nutzer 18.12.2026):** Feuer-Gegner Lavagolem (kriecht, hinterlässt Schlackeblöcke als Deckung, rammt), Flammengeist (schwebt, Seitensprung, Funkenreihen), Magmaschnecke (langsam, Lavaspur als Bodenzone, Schale = Deckung), Feuerspinne (Sprung mit Landeschatten, Glutnetz aus Linien); Basalt/Magenta, Orange nur Lava/Spur.

**Rollen-Bänder (Basis vor H(n)):** Schwarm 20–45 Leben / 7–10 Schaden / Tempo 160–210; Nahkampf 60–180 / 12–22 / 135–160;
Fernkampf 35–75 / 7–14 / 140–175; Tank 250–400 / 22–28 / 85–100; Beschwörer 80–120 (2 Diener/6 s, max. 6); Unterstützer 60–90
(heilt ≤ 4 %/s, in < 5 s tötbar); Elite 330–450 / 20–28; Mini-Boss 1100–1600 / 28–34.

## 6e) Die 10 Bosse

**Boss-Regeln T4 (verbindlich, Nutzer 17.12.2026):**
1. Je Boss eine Signatur-Mechanik, die es sonst nirgends gibt, und mindestens 6 Fähigkeiten.
2. Jede Phase bringt etwas Neues (neue Fähigkeit oder neue Regel), nicht nur „mehr davon“; Phasenwechsel mit Auftritt (kurzer Stopp, Kamera, Ruf).
3. Der Raum spielt mit: Bosse zerstören, verschieben oder erschaffen Hindernisse (Hindernis-System aus T2; Gelände zur Laufzeit hinzufügen/entfernen/verschieben seit T2 Teil 2), der Boden verändert sich.
4. Kombos: 2–3 Angriffe hintereinander mit klarer Vorwarnung; dazu ein kartenweites Muster je Boss (wie bei Aeryx).
5. Bewegung: Bosse springen, fliegen weg und landen (Schatten zeigt den Punkt), stürmen, teleportieren – sie stehen nicht still.
6. Fairness bleibt: Vorwarnung ≥ 1 s, Fluchtweg rechnerisch geprüft, keine Steuerungsumkehr.

Beispiele: Pyrkarun, Torgrund, Umbrakhal, Ferrumgor, Vorgrath (Pyrkarun schmilzt Kohlebecken und fliegt für einen Feuerteppich hoch; Torgrund reißt Säulen heraus und rollt als Felsbrocken; Umbrakhal löscht das Licht; Ferrumgor baut den Raum um; Vorgrath mischt Mechaniken der Bosse 1–9 und zerbricht die Arena in Plattformen).

Die Tabelle unten bleibt Entwurf; zu Beginn von T4 wird je Boss ein Steckbrief nach diesen Regeln zur Freigabe neu gefasst (T4 in 5 Teilen, siehe „Aufwand und Schnitt“). Die Regeln gelten auch für die Bosse der Hauptwelten (0.7, siehe roadmap.md); Aeryx ist Vorbild und wird nur behutsam ergänzt.

Alle mit Phasen-System, Muster-Liste und Lebensbalken mit Phasenmarken. Fairness: `windup ≥ 1 s`, sichere Zone in `windup − 0,25 s`
erreichbar (`tests/enemies.test.html` erweitern). Namen: Vorschlag redakteur (Teil C, Frage 1).

| # | Boss (Vorschlag) | Fähigkeiten | Phasen | Spielerisch anders durch | Belohnung (grob) |
|---|---|---|---|---|---|
| 1 | Pyrkarun, der Aschedrache | Feuerball-Fächer, Ansturm mit Glutspur, Überflug-Linie, Lavaausbruch | 100 % Flächen · 60 % Überflug · 25 % Insel schrumpft (`wall`) | Platzmanagement: der Boden verbrennt | Feuer-Unikat, Siegel, Titel |
| 2 | Merduun, die Gezeitengorgone | Tentakel aus dem Boden, Wasserwalze, wechselnde Strömung, Abtauchen | 100 · 65 (Strömung) · 30 (Doppeltentakel) | Bewegung gegen die Strömung | Wasser-Unikat |
| 3 | Torgrund, der Erdtitan | Steinwurf, Beben (`rings`), Säulen zerschlagen, Panzer −70 % mit offenem Kern nach dem Beben | 100 · 60 (Säulen weg) · 30 (Doppelbeben) | Takt: Deckung nutzen, Schadensfenster abpassen | Erd-Unikat |
| 4 | Voltharr, der Donnergott | Hammer-Bumerang, Pfeilernetz, Kettensprung im Rhythmus, Warnreihe | 100 · 60 (zwei Hämmer) · 25 (Ketten kreisen) | Rhythmus und Reihenfolge lesen | Blitz-Unikat |
| 5 | Umbrakhal, der Nachthetzer | Teleport hinter den Spieler, Scheinbilder (1 echt), Verdunkelung, Schattenorbs | 100 · 65 (3 Klone) · 30 (Dunkelheit) | Zielwahl statt Ausweichen | Schatten-Unikat |
| 6 | Isvaldra, die Reifwitwe | Eisregen, Frostwand, steigende Kälte mit Wärmekreisen als Ruhepunkten, Eislanze | 100 · 60 (Kälte) · 25 (Eisthron) | Ressource: Wärmepunkte erreichen | Eis-Unikat |
| 7 | Morbarg, der Schimmelfürst | Sporenträger (bersten), wandernde Wolken, wachsende Aura | 100 · 60 (mehr Träger) · 25 (Aura) | Diener priorisieren unter Zeitdruck | Gift-Unikat |
| 8 | Solvarael, der gefallene Erzengel | rotierende Lichtbalken, Schwerterhagel, Schildphase (4 Stelen zerstören), Himmelssturz | 100 · 65 (Schild) · 30 (Doppelbalken) | Rotationsrhythmus + Schildphase | Licht-Unikat |
| 9 | Ferrumgor, der Maschinenkoloss | Geschütze aktivieren, Armsalven, Fließbandschub, 2 abtrennbare Arme | 100 · 60 (Arme) · 25 (Kern) | Teilziele, die die Fläche steuern | Maschinen-Unikat |
| 10 | Vorgrath, der Chaosfürst | Remix der Bosse 1–9, Platztausch, kurzer Regelbruch, Klone | 100 · 75 · 50 · 25 (4 Phasen) | jede Phase anders | MIMO-Unikat „Chaoskrone“ (Erstsieg garantiert), Titel |

**Aufwand und Schnitt:** B1 groß (trägt N1), B2/B3 mittel, B4 klein–mittel, B5 mittel–groß, B6 klein, B7 mittel, B8/B9/B10 groß.
T3 Teil 1 = B1–B4 (zuerst N1/N2), Teil 2 = B5–B7 (N3, wachsende Zonen), Teil 3 = B8–B10 (N4–N7).
T4 in 5 Teilen (freigegeben 20.12.2026): A = B1 + B3 + B4 · B = B2 + B6 + B7 (N9, N11, N8, N10-Ableger) · C = B5 + B8 (N10-Scheinbild, Dunkelheit, Teilziele, Rotation) · D = B9 (Raumumbau, N5, N8) · E = B10 (nutzt alles, N12). Bausteine N8–N12 siehe 6d. Jeder Teil mit Leistungstest.
Steckbriefe/Skizzen: docs/turm-bosse-ideen.md, Ideen-Runde 2.

**B10 gefährlicher (Spieltest T3, Nutzer 22.12.2026 – Plan, Entscheidung offen):** „Boss-Arena bricht langsam weg“.
- **Ebenen 91–99 – bröckelnde Kanten:** nur am Raumrand (Streifen ≤ 180 px tief, 200–360 px lang), nie ≤ 300 px an Tür/Spawner/Truhe,
  nie an Engstellen; feste Liste je Raum (`crumble`), Test „alle Stücke weg“ (Kern zusammenhängend, r 12, Gänge ≥ 180). Steigerung
  91 → 99: 1 → 6 Stücke, Takt einmalig → alle 12 s, Fläche 2 → 12 % (nur in Räumen ab ≈ 3,2 Mio. px², sonst weniger Stücke),
  Warnung 3,0 → **nie unter 2,4 s** (verlangsamt nötig (180 + 16) / 95 + 0,25 = 2,31 s). Ab 97 zwei gleichzeitig (≥ 400 px auseinander).
  Start 15 s nach Betreten, Zustand nicht gespeichert, Auswurf 4 % (91) → 7 % (99), nie tödlich.
- **Vorgrath (T4 E):** Randzerfall ab P2, Kern/Stege/Anker bleiben – Steckbrief-Ergänzung in docs/turm-bosse-ideen.md (Warnung 2,8/2,8/2,7 s, Tiefe 200).
- **Baustein:** beides braucht Baustein 3 (Gelände-Befehle + Warnung + Auswurf) aus T4 A, dazu Zerfalls-Zeitplan (N11), Befehl `crumble`,
  Auswurf per Flood-Fill, Warnform Ringsektor, Maler-Overlays je Stück, Validator (Fluchtzeit gegen 95 px/s), Gegner meiden Warnstücke.
- **Reihenfolge:** Ebenen 91–99 direkt nach T4 A (eigener kleiner Teil), Vorgrath-Randzerfall in T4 E.

**Pflicht für T4 (Nutzer 19.12.2026):**
- **B9 Ferrumgor:** Sind die Kolbenreihen A+B+C ausgefahren, darf höchstens **ein** Querkolben (q1–q4) dazukommen – zwei schließen eine Tasche ab (Gegenprobe in `tests/obstacles.test.html`).
- **B3 Plateau:** Die Engstelle 196 px (Säule ↔ Rand) bleibt; es gilt wie in allen Räumen die Grenze ≥ 180 px (die Bossarenen-Grenze 240 px gilt hier nicht).

**Offen für T4 (Hinweise aus T2 Teil 4b, boss-designer/code-pruefer):**
- B2 Merduun: Wird gezeit-1 oder gezeit-5 zu Fels, bleibt zum Ruinenpfeiler (ruine-2/ruine-1) nur ein Spalt von ≈ 52 px – Fels dort nur mit ≥ 100 px Rest-Spalt zulassen oder Pfeiler verschieben.
- B10 Vorgrath: Lücke Mitte–Keil nur 140 px (Stege 260 px); gegenmessen und Doku bzw. `rift.inner` anpassen. Jede Keil-Warnung lässt einen sicheren Teil des Keils oder die Mitte frei.
- B9 Ferrumgor: Fließbänder während jeder Kolbenwarnung anhalten (oder ≤ 45 px/s).
- B9 Ferrumgor: abgetrennte Arme relativ zur aktuellen Boss-x auf der Schiene entstehen lassen (nicht fest bei ±260).
- B9 Ferrumgor: Geschützsockel geschuetz-sw/so (±900, 760) schneiden die Eckblöcke um ≈ 14–22 px – bekommen sie Kollision, nach innen (≈ ±840, ±720) schieben.
- B10 Vorgrath: Das Glimmen der Risse (Ereignis glimmer) folgt der Drift noch nicht – nach dem Bruch mitdrehen oder nur vor dem Bruch zeigen.

## 6f) Loot und Turmsiegel

- **Bereichs-Ausrüstung:** je Bereich 1 Waffe + 1 Rüstungsteil als **Item-Basen** (Namen aus der Idee als Ausgangspunkt: Flammenklinge,
  Lavapanzer …) mit passender Hauptwert-Verteilung, dazu **Bereichs-Unikate** (Legendär/MIMO) mit eigener Passive nach dem Muster
  `items.js:119-131` und **Affix-Gruppe** je Bereich. Werte über ilvl = 30 + n und die vorhandene Skalierung, **keine neuen Obergrenzen**.
  Alles in `items.js`/`affixes.js`, Symbole in `G.icons`. Legendär/MIMO `protected` → nie automatisch verkauft oder gelöscht.
- **Eigene Turm-Drop-Tabelle** (sichtbar in der Turm-Übersicht und beim Boss), bestehende Raten des Hauptspiels bleiben unberührt:

  | Bereich | Boss-Teil (3 Teile): Episch / Legendär / MIMO | Erstsieg |
  |---|---|---|
  | 1–3 | 82 / 18 / 0 % (gebaut 23.12.2026; 80 / 18 ergab nur 98 %) | Bereichs-Legendär garantiert |
  | 4–6 | 74 / 24 / 2 % | wie oben |
  | 7–9 | 68 / 29 / 3 % | wie oben |
  | 10 | 60 / 35 / 5 % | MIMO-Unikat „Chaoskrone“ garantiert |

  Normale Ebenen: vorhandene Normaltabelle; Mini-Boss 2 Teile (Episch 74 %, Legendär 10 %, MIMO 1 % ab Bereich 4).
- **Keine Trophäen (Entscheidung S, 10.12.2026):** Turm-Bosse und Turm-Mini-Bosse geben **keine** Trophäe (`bossReward.trophy` in
  `js/systems/enemySystem.js` ≈ :371 für Turm-Gegner aus) und zählen nicht in `progression.bossKills` (kein Endboss-Talentpunkt, keine
  Begleiter-/Rezept-Freischaltung über den Turm). Grund: jede Trophäe +4 % Leben / +3 % Schaden ohne Grenze – im Turm beliebig wiederholbar.
- **Erstsieg-Teile einmalig:** garantiertes Bereichs-Legendär bzw. „Chaoskrone“ nur beim **ersten** Bosssieg je Bereich und Spielstand
  (Merker im Slice `tower`, übersteht Prestige; „Zurücksetzen“ löscht ihn mit den Platzteilen), unabhängig von der Schwierigkeitsstufe.
- **Turmsiegel** (eigene Währung im Slice `tower`, nie mit Glüglü verrechnet): Ebene 4 + 0,16·n; Gegner 0,1 / Elite 1 / Mini-Boss 10;
  Boss 50 + 20·b; Erst-Abschluss Bereich b einmalig 100·b; neue Bestleistung +5 je Ebene Fortschritt. Ziel: Durchschnittslauf
  (Tod ≈ Ebene 45) ≈ 800, Voll-Lauf ≈ 3000; Gesamtangebot des Händlers ≈ 25.000 (≈ 8–10 Voll-Läufe).

## 6g) Turmshop (Entscheidung 4)

Händler-Vorschlag: **Quillon, der Siegelkrämer** („Quillons Kammer“). Erreichbar in der Turm-Übersicht und in der **Rast**.

**Gebaut T6 Teil 1 (23.12.2026, Nutzer: Gesamtangebot 25.000 gilt, Preise senken, Kosmetik dazu):** je Bereich mit Erstsieg (`firstClears`) einmal
Waffe der Klasse + Rüstungsteil, Preis je Bereich b: Episch 150 + 20·(b−1), Legendär 560 + 100·(b−1) → 25.000; Titel 300 / 500 / 800 (`G.towerData.shop`, `TowerSystem.shopOffers/buy`,
`purchases.counts`, `cosmetics.titles`, kein neues Speicherfeld). Ansicht `shop` in `js/ui/towerMenu.js`. Noch offen (T6 Teil 2): Heiltrank, Kampf-Buffs
(Tasten, HUD), Abzeichen, Namensrahmen, Materialien mit Tagesgrenze. Die Tabelle unten ist der ursprüngliche Vorschlag.

| Ware | Preis (Siegel) | Regeln |
|---|---|---|
| Heiltrank (15 % Leben) | 25 | Vorrat höchstens 3 je Lauf, Abklingzeit, nur im Turm |
| 3–4 Kampf-Buffs (z. B. Zorn +25 % Schaden, Steinhaut, Eile, Fokus) | 60–120 | 60–90 s Dauer, Abklingzeit, 1 je Art und Lauf, nur im Turm |
| Turm-Ausrüstung Episch / Legendär / Bereichs-Set | 250 / 1200 / ≈ 4000 | nur bereits erreichte Bereiche; Legendär `protected` |
| Seltene Materialien (1 je Bereich) | 150–400 | Tagesgrenze |
| Kosmetik: Titel / Abzeichen / Rahmen | 300 / 500 / 800 | einmalig; Titel über das bestehende Titel-System |

**Technik:** bestehendes Shop-System erweitern (Preis mit Währungsfeld `seals`, Kaufgrenzen `perRun`/`perDay`/`total`), kein zweiter Shop.
Schutz: Abzug nur bei `Bestand ≥ Preis`, Bestände nie negativ (deserialize klemmt auf 0), Kauf-Sperre gegen Doppelklick/Doppeldruck
(Sperre bis zur nächsten Anzeige), Kauf erst nach Rückfrage bei teuren Waren. **Verbrauchsgegenstände:** zwei neue Aktionen in
`js/data/controls.js` („Heiltrank“, „Buff“ – Tastatur + Controller, belegbar, Texte über `controlTexts`), Anzeige mit Abklingzeit-Ring im HUD.
**Kosmetik:** Titel (Text), Abzeichen (Symbol am Namen/Rangliste), Namensrahmen (Rahmenform, keine rote/orange Fläche).

## 6h) Turm-Übersicht (Skizze, art-director)

```
┌──────────────────────────────────────────────────────────────────────┐
│  DER TURM DER 100 PRÜFUNGEN                      Turmsiegel: ◈ 1.240 │
│  Bereich 3 · <Name>               Beste Ebene: 27   Lauf: Ebene 24   │
├──────────────────────────────────────────┬───────────────────────────┤
│ B10 <Name>  [ 91 92 … 99 ♛100 ]          │ Nächster Boss: Ebene 30   │
│ …                                        │  <Bossname> (Porträt)     │
│ B3  <Name>  [ ■ ■ ■ ■ ■ ■ ▣ □ □ ♛30 ]    │  Belohnung: Siegel 110    │
│ B2  <Name>  [ ■ ■ ■ ■ ■ ■ ■ ■ ■ ♚20 ]    │  Chancen: Ep/Leg/MIMO     │
│ B1  <Name>  [ ■ ■ ■ ■ ■ ■ ■ ■ ■ ♚10 ]    │ Versuche ● ● ○  (41 min)  │
├──────────────────────────────────────────┴───────────────────────────┤
│  [ Lauf starten ]   [ Turmhändler ]   [ Rangliste ▾ Klasse ]  [Zurück]│
└──────────────────────────────────────────────────────────────────────┘
■ geschafft · ▣ aktueller Lauf/Rast · □ offen · ♚ Boss besiegt · ♛ Boss offen · nächster Boss: Goldrahmen + Puls ≤ 0,6 Hz
```

- Von unten nach oben gelesen, je Bereich eine Zeile mit 10 Kacheln (10. = Boss, größer, Krone) und Leitform vorn; gesperrte Bereiche
  gedämpft, Bossname verdeckt. Aktueller Lauf: violetter Fokusrahmen `#b48cff`; Bestwert: heller Haken.
- Versuche als 3 Punkte + Zeit bis zum nächsten; Siegel immer oben rechts. „Lauf starten“ fragt nach: „Schließen oder Neuladen zählt als
  Niederlage.“ (in der Rast: „Lauf fortsetzen“).
- **Controller/Tastatur:** Fokus Lauf starten (`data-focus`) → Turmhändler → Rangliste → Zurück; Bereichszeilen mit Steuerkreuz/Stick
  erreichbar (nur Anzeige), Boss-Info öffnet Detail; Zurück = B/Esc. Overlay in `menus`, alle Texte `G.t('tower.…')`, keine Tastennamen.
- Schmal (< 640 px): nur aktueller Bereich mit Blätterpfeilen, Seitenleiste darunter.

## 6i) Speicher: Slice `tower` + Migration 20 → 21 (speicher-waechter; 19 → 20 belegt seit S Teil 2: `worlds.prizeWaves`)

```
tower: {
  v: 1,
  unlocked: false,                   // dauerhaft, überlebt Prestige
  attempts: { left: 3, nextAt: 0 },  // Gerätestand (Kopie im Platz)
  lastSeen: 0,                       // höchste je gesehene Uhrzeit, Gerätestand
  run: null | { active, floor, classId, startedAt, resting, level, consumables },
  best: { <classId>: { <tier>: { floor, at } } },// Gerätestand (lokale Rangliste je Klasse und Schwierigkeitsstufe 1–3)
  tier: 1, unlockedTiers: 1,         // gewählte / höchste freigeschaltete Stufe (6b), dauerhaft, überlebt Prestige
  firstClears: { <bereich>: true },  // Erstsieg-Teile und Erst-Abschluss-Siegel einmalig je Bereich (6f)
  seals: 0,                          // getrennt von progression.glueglue
  cosmetics: { titles: {}, badges: {}, frames: {} },
  purchases: { <offerId>: n, day: 'JJJJ-MM-TT' },
  stats: { runs, deaths, floorsCleared, bossesBeaten }
}
```
- Anmeldung `saveManager.register('tower', …)` in `js/main.js` neben `mastery`, mit `serializeGlobal/applyGlobal` für Versuche, `lastSeen`,
  Bestwerte (Muster `leaderboard.js:106-134`); Zusammenführen: Gerät maßgeblich, aus dem Platz nur höheres `lastSeen`/höhere Bestwerte,
  bei Versuchen das Minimum. `applyGlobal(null)` arbeitet mit Defaults (0.5.1 schreibt den Gerätestand ohne `tower`).
  **Lauf-ID (entschieden 13.12.2026, Variante 1):** die offene ID steht nur im Gerätestand; fehlt sie dort (anderer PC, 0.5.1 schrieb den
  Gerätestand), ist der Rast-Lauf tot. Kein neuer Speicherschlüssel, `GLOBAL_FORMAT` bleibt 1.
- **deserialize** robust: jedes Feld einzeln prüfen, negative/NaN-Bestände auf 0, `attempts.left` 0..max, Zeitstempel plausibel,
  unbekannte IDs verwerfen. Aktiver Lauf (nicht in Rast) → nach dem Laden als Tod werten.
- **Prestige:** `tower` bleibt komplett (Prestige im laufenden Turm gesperrt). **Zurücksetzen:** löscht Platzteile (Siegel, Kosmetik,
  Käufe, `unlocked`, Statistik), Gerätestand (Versuche, `lastSeen`, Bestwerte) bleibt – sonst wäre Zurücksetzen der Weg zu neuen Versuchen.
- **Migration 20 → 21:** nur Default anlegen + `unlocked` einmalig setzen (Aeryx besiegt `progression.bossKills.aeryx` oder MIMO-Dimension
  erreicht oder Sturmgipfel-Bestwelle ≥ 1); zusätzlich setzt die Freischalt-Prüfung beim Laden den Merker. Alte Schritte unverändert.
- **Schutz zwei Linien (aus Punkt 3, gehört in T1; gilt schon ab Format 20 aus S Teil 2):** (1) vor dem ersten Speichern in Format ≥ 20 eine dauerhafte Format-19-Sicherung je Platz
  ablegen (localStorage-Vorsicherung wie `slots.ensurePreBackup`, Desktop zusätzlich `Sicherungen/platz-N.vor-0.6.mbsave`, nie rotiert);
  (2) eine lesbare Sicherung mit höherem Format nie stillschweigend durch ein niedrigeres ersetzen (`_backupCurrentState`, `slots._backup`);
  (3) `GLOBAL_FORMAT` bleibt 1, Hülle `MBSAVE2:` und Prüfsumme unverändert; (4) Meldung für „noch neueres Format“ mit Update-Hinweis.
  Turmdaten nur im Slice (nicht als neues Feld im Gerätestand außerhalb von `tower`), damit 0.5.1 nichts davon zerstört.
- **Tests:** `save` (Kette 18→19→20→21), `release` (Fixtures 0.0–0.4 bis Format 21, nur Mindestwerte), `slots` (Kopieren/Import erzeugt keine
  Versuche, Format 22 = gesperrt), dazu `title`, `umzug`, `worlds`, `quests`, `mastery`. **Neu `tests/tower.test.html`:** Defaults/Reset,
  kaputte/negative Felder, Rundlauf, aktiver Lauf beim Laden = Tod, Rast beim Laden ≠ Tod, Uhr zurückgestellt, Aufladung gedeckelt,
  Siegel getrennt von Glüglü, Prestige/Zurücksetzen, Zusammenführen Gerät/Platz, Migration mit neuer Fixture `tests/fixtures/save-v0.5.1.js`
  (nie ändern), Legendär/MIMO nie automatisch verkauft, Kurve stetig, Shop ohne negative Bestände/Doppelkauf.

## Datenstruktur (daten-designer, Entwurf – noch keine Datei)

- `js/data/tower.js` → `G.towerData` (`deepFreeze`): `rules` (floors 100, floorsPerZone 10, attempts {max 3, rechargeMs 3 600 000},
  rest, unlock, floor.targetSec), `curve` (Formel-Parameter statt 100 Zeilen + optionale `overrides`), `zones[10]` (id, Getter `name`/`text`
  über `G.t('tower.zone.<id>.…')`, palette, theme, rooms, bossArena, enemies[4], boss, loot), `lootTables`, `seals`, `zoneOfFloor()`.
- `js/data/towerShop.js` → `G.towerShopData`: `offers` (kind potion/buff/gear/material/cosmetic, price, limit), `buffs` (Dauer, Abklingzeit,
  mods, onlyInTower), `cosmetics`.
- `js/data/enemiesTower.js`: 40 Gegner + 10 Bosse im **gleichen Format** wie `enemies.js`, IDs `tower_*`, `spawn: null` (spawnt die
  Turm-Logik); vor dem Bau prüfen, ob `enemies.js` ein Anhängen erlaubt (sonst kleiner Registrier-Haken statt Kopie).
  Item-Basen/Unikate/Affixe/Materialien/Symbole als Einträge in den vorhandenen Dateien.
- Logik: `js/systems/tower.js` (Lauf, Regeln, Kurve → `waves`), Menü `js/ui/towerMenu.js`; Reihenfolge in `index.html`: Daten nach
  `prestige.js`, Logik nach `worlds.js`/`shop.js`/`prestige.js`, vor `waves.js` (beim Bau gegen die Datei prüfen).

## 6j) Neue Zeichenhilfen (MIMO zeichnet per Code)

| Was | vorhanden | neu |
|---|---|---|
| Boden/Bühne | `theme.ground`, `PAINTERS`, `DECOR`, Tönung, Vignette | Plattenboden-Maler (Basalt, Fliesen, Gitter, Marmor, Riss) als vorgemalte Kachel; Hindernis-Objekte mit Kollision |
| Wände | Randfarbe | Wandkante um die Arena (`drawKit.wall`), Wandschatten |
| Licht | `drawKit.light`, `darkness`, `groundGlow` | schräger Lichtstrahl von oben; Flackern über die Zeit |
| Partikel | `ParticleSystem`, `effects.js` | Vorlagen: Asche, Blasen, Staub, Funken, Nebel, Sporen, Goldstaub, Splitter |
| Warnungen | `warnCircle/Rect/Cone` | nichts Neues, Kontaktbogen je Bereich |
| HUD | Boss-Balken, Intro, Wellenanzeige (`waveHud.js`) | Phasenmarken + Bereichsfarbe; „Ebene 24 / 100“ + Bereichsname; Trank/Buff mit Abklingzeit-Ring |
| Symbole | `G.icons`, `drawItem` | Turmsiegel (Raute mit Rune, 24/32/64 px), Trank (Flasche nach Wirkung), Buffs (Schild, Klinge, Pfeil, Stern), Abzeichen, Namensrahmen, 10 Bereichs-Runen |
| Übersicht/Händler | Menü-Stil (dunkel, Goldlinie, violetter Fokus) | Kachelzeile je Bereich, Händler-Porträt |
| Je Bereich | – | B1 Kohlebecken · B2 Wasserfall-Band, Kaustik · B3 Wurzel, Runenstein · B4 Spule, Leitbahn · B5 Portalring, Fensterstrahl · B6 Eisblock, Frostader · B7 Pfütze, Pilz, Fass · B8 Altar, Mosaik-Siegel · B9 Zahnrad (Sprite), Kolben, Förderband · B10 Riss, Bruchstück |

Leistung: Böden einmal als Kachel malen, Zahnräder/Becken als Sprites, Lichter 1/5/8 je Effektqualität, Messung je Bereich.

**Stand T2 Teil 2:** Gelände-Arten fest/Graben/Deko (`js/data/terrain.js`), freie Formen (Polygone), Laufzeit add/remove/move. Raum-Look B1 als Stilprobe in zwei Wegen. Entscheidung 18.12.2026: Der Boden wird per Code gemalt (Weg B); Weg A (Textur aus KI-Referenz) ist entfernt, die Referenz liegt nur lokal. Damit ist keine KI-Datei im Spiel. T2 Teil 3 = B2–B5.

## 6k) Risiken

- **Leistung (≤ 12 ms):** Bodenzonen (Obergrenze 24, gepoolt, keine Schatten), Projektile ≤ 256 ohne neue Arrays pro Schuss, Warnkreise ≤ 36,
  maxAlive im Turm ≤ 40, Tarnung/Verdunkelung nur als Kreisausschnitt bzw. Offscreen-Cache, Strahlen aus wenigen Linien, Props und
  Teilziele mit eigener Obergrenze. Jeder Teil mit Leistungstest `worlds` + Turm-Probe.
- **Umfang:** 40 Gegner + 10 Bosse + 10 Räume + Hindernis-System + Shop + Verbrauchsgegenstände ist das größte Paket bisher
  (Sturmgipfel: 6 Gegner + 3 Bosse in zwei Etappen). Schnitt in T3 (3 Teile) und T4 (4 Teile); Hindernis-System als eigener erster Teil
  von T2. Falls es eng wird: B8–B10 dürfen in 0.6 mit 3 eigenen + 1 Elite-Variante starten (nur nach Rückfrage).
- **Balance:** Kurve ist Handrechnung; Bot unterschätzt Menschen. T7 misst alle 6 Klassen; Etappe S (Hauptspiel) vor den Turm-Werten.
- **Hardcore-Frust:** Absturz/Stromausfall = Tod. Abfederung: Rast, Siegel/Loot bleiben, 3 Versuche.
- **Lesbarkeit:** Farbfallen Braun/Kupfer (Orange), Gold (Legendär), Limette (Heilung), Cyan (Verbündetenring) – Kontaktbögen.

## 6l) Endspiel/Prestige (Befund d: Prestige 0 trotz Stufe 117/154, 355.734 Glüglü ungenutzt)

- **V1 – Glüglü-Senke beim Turmhändler:** Turm-Ausrüstung aufwerten (+1…+10, wie `crafting.js`) kostet Glüglü **und** Siegel
  (10.000 · 1,4^k, zusammen ≈ 0,7 Mio. Glüglü). Wenig Code, Siegel bleiben getrennt.
- **V2 – Prestige-Verknüpfung:** Turm bleibt beim Prestige erhalten und gibt Prestige-Punkte (+1 je 20 beste Ebenen, max. +5, +1 für
  Boss 10); neue Prestige-Knoten nur für den Turm (+1 Versuch, Aufladung −10 %, +5 % Siegel, je 3–5 Ränge). Gibt Prestige einen Grund.
- **V3 – „Ewiger Turm“ (Ebene 101+):** Kurve läuft weiter, Boss-Rotation, Rangliste. Meiste Arbeit.
- **Empfehlung:** V1 + V2 in 0.6 (Bau in T6), V3 nach dem Spieltest (frühestens 0.7).
- **Entscheidung S (10.12.2026), Prestige-Plan für T6:** **P4** Zahlenanzeige im Prestige-Fenster (was geht verloren, was kommt dazu – Schaden/Leben
  vorher → nachher, Punkte) · **P1** Trophäen zur Hälfte behalten (abgerundet) · **P3** tieferer Perk-Pool (heute nach ≈ 3 Prestiges ausgeschöpft)
  · **V2 mit P6** Turm bleibt beim Prestige, gibt Prestige-Punkte, Turm-Knoten mit echter Stärke. Nicht: P2 „Weltenschlüssel“, P5. Grundlage
  `docs/balance-befund-0.6.md` Punkt 4. V3 „Ewiger Turm“ bleibt später; die Schwierigkeitsstufen II + III (6b) kommen in 0.6.

---

# Teil C – Entscheidungsfragen (bitte beantworten, dann Bau ab Etappe S/T1)

> **Entschieden am 10.12.2026 vom Nutzer: „Ja, so übernehmen“** – alle 14 Empfehlungen unten gelten, mit diesen Ergänzungen:
> - **Frage 5 anders als empfohlen: ECHTE FIGUR** – Stufe, Talente und normale Ausrüstung des Spielers; kein zweiter Ausrüstungssatz,
>   keine feste Lauf-Stufe; Turm-Loot ins normale Inventar; Klasse = aktuelle Figur, Rangliste lokal je Klasse (6a/6b angepasst).
> - **Lauf-ID im Gerätestand** gegen Wegladen über einen Rast-Export/eine Sicherungsdatei (T1, mit Test; 6a).
> - Frage 1: vor dem Festschreiben je Name kurze Websuche, Treffer melden. Frage 2: Merker `tower.unlocked`, Migration setzt ihn für alle,
>   die schon weiter sind. Frage 6: in T7 ausdrücklich prüfen, dass Boss Ebene 10 für eine Figur, die Aeryx gerade geschafft hat, machbar
>   ist (Ziel ≈ 1,0–1,2 × Aeryx). Frage 13 zusätzlich: `-DesktopRelease` prüft nach `npm ci`, dass `desktop/package.json` unverändert ist
>   (Etappe A).
> - Vor T1 klärt Etappe S die Stufen-Frage (unbegrenztes Stufen-Wachstum vs. Turm-Kurve) und das Klassen-Gleichgewicht.
> - Reihenfolge: S → T1 → A-Probe → T2 → A → T3 → T4 → T5 → T6 → T7 → F.

1. **Namen** (redakteur; Innenräume, keine Verwechslung mit Eisreich/Schattenreich/Vulkan/Sturmgipfel/Kristallhöhlen):
   Bereiche: Halle der Glut · Flutsaal · Wurzelgewölbe · Donnersaal (Alt.: Funkenkuppel) · Nachtgewölbe · Frosthalle · Sporenkeller ·
   Sonnenempore · Zahnradsaal · Saal der Risse.
   Bosse: Pyrkarun, der Aschedrache · Merduun, die Gezeitengorgone · Torgrund, der Erdtitan · Voltharr, der Donnergott · Umbrakhal, der
   Nachthetzer · Isvaldra, die Reifwitwe · Morbarg, der Schimmelfürst · Solvarael, der gefallene Erzengel · Ferrumgor, der
   Maschinenkoloss · Vorgrath, der Chaosfürst (Beinamen am 19.12.2026 an 6e angeglichen). Händler: Quillon, der Siegelkrämer. Währung: Turmsiegel.
   Vor dem Festschreiben je Name eine kurze Websuche (Steam/Wikis). **Empfehlung: so übernehmen.**
2. **Zugang:** Aeryx besiegt (dauerhaft, auch nach Prestige) oder Sturmgipfel Welle 13. Wer schon weiter ist, bekommt den Zugang sofort.
   **Empfehlung: Aeryx besiegt.**
3. **Lauflänge/Rast:** 45 s normale / 100 s Boss-Ebene (≈ 93 min Voll-Lauf), **Rast nach jedem Boss** (Schließen in der Rast kein Tod).
   **Empfehlung: ja.**
4. **Versuche:** 3, Aufladung 1/h, Verbrauch beim Start. **Empfehlung: ja** (mit V2 im Prestige verkürzbar).
5. **Eigene Figur:** Klasse beim Lauf frei wählbar, Lauf-Stufe 30 → 140 fest je Ebene, Talente nach Lauf-Stufe, eigener Turm-
   Ausrüstungssatz (zweiter Satz im Inventar). **Empfehlung: ja.** → **Entschieden: echte Figur** (siehe Kasten oben).
6. **Werte-Eckpunkte:** Ebene 1 = Sturmgipfel Welle 13; Ebene 100 normal ×250 (≈ 2,8× Wächter-Welle), Boss 100 ≈ 936.500 Leben
   (3,6× Wächter); +2,7 %/Ebene ohne Sprünge; Bosskampf 60–90 s. Alternative härter: ×350. **Empfehlung: ×250, Feinschliff in T7.**
7. **Ebenen-Ende:** alle Gegner besiegt + Verstärkung nach 2× Sollzeit. **Empfehlung: ja.**
8. **Loot:** MIMO-Drops erst ab Bereich 4 (2–5 %), Erstsieg je Bereich garantiert ein Bereichs-Legendär, Bereich 10 ein MIMO-Unikat;
   Chancen sichtbar. **Empfehlung: ja.**
9. **Siegel/Preise:** Durchschnittslauf ≈ 800, Voll-Lauf ≈ 3000, Gesamtangebot ≈ 25.000. **Empfehlung: übernehmen, in T7 messen.**
10. **Endspiel:** V1 (Glüglü-Senke) + V2 (Prestige-Verknüpfung) in 0.6, V3 später. **Empfehlung: ja.**
11. **Hindernisse mit Kollision** (neu, nötig für Deckung/Säulen): als erster Teil von T2 bauen. **Empfehlung: ja.**
12. **Schutz zwei Linien in T1** (Format-19-Vorsicherung, höhere Sicherung nie still ersetzen). **Empfehlung: ja.** Browser-Hotfix web-v0.5.2
    nur für einen besseren Meldungstext – **Empfehlung: nicht nötig** (kein Datenverlust ohne zwei bewusste Aktionen).
13. **npm-Wartung:** `allowScripts` (electron-winstaller ablehnen) erst mit dem 0.6-Build einbauen (fügt eine harmlose Zeile in die
    `package.json` im ZIP ein – bei 0.6 ändert sich dort ohnehin die Version). Audit-Meldungen abwarten (siehe uebergabe). **Empfehlung: ja.**
14. **Etappe A (Auto-Update):** Machbarkeitsprobe nach T1, Bau zwischen T2 und T3 (unabhängig vom Turm, Abwechslung, Risiko früh
    bekannt, rechtzeitig vor F für den Test mit dem echten Release-Ablauf). **Empfehlung: ja.**

Reihenfolge danach: S → T1 → (A-Probe) → T2 → A → T3 (3 Teile) → T4 (4 Teile) → T5 → T6 → T7 → F.
