# Beschluss: Turm und Dungeons (01.12.2026)

Ideen aus den Spieltests, vom Nutzer bestätigt.

> Zeitplan am 01.12.2026 in `docs/roadmap.md` übernommen (dort nur Verweise). Die Konzepte bleiben hier, bis sie in eigene Entwürfe wandern (`docs/turm.md`, `docs/dungeons/`).

## Zeitplan
| Patch | Inhalt (neu geordnet 10.12.2026, Plan `docs/patch-0.6-plan.md`) |
|---|---|
| 0.5 | Neunschweif, Desktop-Version (interner Test), Art-Direction, Elite-Varianten, Test mit weit gespieltem Spielstand – erledigt |
| 0.6 | **Turm „Der Turm der 100 Prüfungen“** (Hardcore, Ebene 1–100, Turm-Rangliste lokal je Klasse) + Spiel-Balance inkl. Endspiel/Prestige + Auto-Update der Spieldateien (nur Desktop) |
| 0.7 | Visual-Overhaul Teil 1 + 2, Steam-Integration, Steam-Shopseite (zeigt Turm + Dungeon-Teaser), UI-Größe |
| 0.8 | ~~Paladin + Dungeon~~ → Waffen-Update (Beschluss 23.12.2026, veröffentlicht 28.12.2026) |
| 0.9 | **Paladin** (Beschluss Nutzer 28.12.2026) |
| 0.10 | **Dungeon-System + erster Dungeon „Versunkene Sonnenzitadelle“** mit Runensteinen (Beschluss Nutzer 28.12.2026, Einzelheiten folgen) |
| 0.11 | Klingentänzerin + Next-Fest-Demo; **zweiter Dungeon** hier oder im Feinschliff (dann entscheiden) |
| Feinschliff/Beta | Englisch, Balance von Turm und Dungeons, Beta-Test |
| 1.0 | Steam-Launch mit Turm und 2 Dungeons |
| 1.x | **je ein neuer Dungeon pro Welt** als kostenlose Updates |

Hinweis (01.12.2026, überholt durch die Neuordnung vom 10.12.2026): 0.7 wird voll. Wenn es eng wird, wandert der Paladin oder der erste Dungeon auf 0.8 (dann entscheiden).

## Turm (Patch 0.6)
Am 04.12.2026 vom Nutzer von 0.5 nach 0.6 verschoben.

- **Hardcore bis Ebene 100**, jede Ebene eine Kampfprüfung, wird immer härter.
- Zusatzregeln je Ebene möglich (z. B. „Gegner schneller“, „keine Heilkugeln“).
- Nutzt vorhandene Systeme (Kampf, Gegner, Wellen, Bosse); in Zehnerebenen ein Boss.
- **Tod = raus.** Danach gilt: **3 Versuche**, die sich über die Zeit wieder aufladen (Richtwert: 1 Versuch pro Stunde, Wert in den Daten). Ohne Versuch kein Neustart, bis einer aufgeladen ist.
- **Schließen/Neuladen mitten im Turm zählt als Tod** (kein „Wegladen“). Zurückgestellte Uhr abfangen.
- **Besonderer Loot** nur im Turm (Art und Chancen beim Planen festlegen, Chancen transparent anzeigen; Legendär-Rate passend zum Ziel aus 0.3.1).
- **Turm-Rangliste** (höchste Ebene je Klasse) – an die bestehende Rangliste anbinden.
- Speichern: höchste Ebene, Versuche + Aufladezeit, laufender Turm-Lauf (für die Tod-bei-Neuladen-Regel) – mit Migration.

## Dungeons (System ab Patch 0.10, neu geordnet 10.12.2026, zuletzt 28.12.2026)
- **Hinweis 01.01.2027:** Für den ersten Dungeon „Versunkene Sonnenzitadelle“ (0.10) gilt der Bauplan mit den Beschlüssen des Nutzers vom 28. und 31.12.2026
  (eine durchgehende Labyrinth-Karte, 21–25 Räume je Lauf, vier Wächter + Aurelith, drei Wiederbelebungen, Runensteine). Er **ersetzt** die „10 Räume
  hintereinander“ unten. Plan: `docs/patch-0.10-dungeon-plan.md`, Bosse: `docs/patch-0.10-bosse.md`. Die übrigen Punkte unten gelten als Ideenstand für spätere Dungeons.
- Zu den bestehenden Welten je ein Dungeon.
- **10 Räume** hintereinander, man läuft durch und muss jeden Raum besiegen; **Raum 10: großer, aufwendiger Boss**.
- **Voll mit neuen Gegnern** und sehr umfangreichen Bossen.
- Designs für die Bosse liefert der Nutzer → Ordner `docs/dungeons/`.
- Erst **nach dem Visual-Overhaul** bauen (neuer Stil, nichts doppelt zeichnen).
- Offen: Welche Welten bekommen die ersten zwei Dungeons (vor 1.0)?
