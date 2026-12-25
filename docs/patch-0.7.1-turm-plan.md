# Plan Turm-Paket nach 0.7 (nur Text, noch kein Code)

Stand: 26.12.2026, Nachtschicht. Den Dateinamen „0.7.1“ trägt der Plan nur als Arbeitstitel. **Die Versionsnummer legt der Nutzer fest**
(denkbar: 0.7.1 als Desktop-Hotfix ohne Formatänderung oder Teil von 0.8).
Grundlage sind zwei Beschlüsse des Nutzers vom 24.12.2026 (`docs/roadmap.md` „Turm-Paket direkt nach 0.7“, `docs/patch-0.6-plan.md` am Ende:
„Notiz für NACH 0.7“ und „Spielbericht Mitspieler“). Die Beschlüsse werden hier nicht neu verhandelt. Offen ist nur, was in ihnen noch nicht festgelegt ist.

## 1. Ziel
1. **Stufe II und III ohne Schübe:** Alle Gegner einer Ebene kommen sofort. Höchstens 40 leben gleichzeitig, der Rest rückt sofort nach.
2. **Stufe I schneller:** Die Schübe bleiben, aber ab Ebene 11 kommt der nächste Schub früher. Ebene 1 bis 9 bleibt unverändert (Fußvolk aus 0.6.1 erst im letzten Schub).
3. **Ebene 100: Zeit zum Looten.** Nach dem letzten Boss bleibt man im Raum, die Beute fällt sichtbar, und ein Knopf „Turm verlassen“ ersetzt das sofortige Ergebnis. Sieg und Bestwert werden sofort gespeichert.

## 2. Heutiger Stand im Code (geprüft am 26.12.2026)
- `js/data/tower.js` `rules.floor`: `pushes: [0.45, 0.35, 0.2]`, `pushesBoss: [0.6, 0.4]`, `nextPushAt: 6`, `maxAlive: 40`, `transitionSec: 5`.
- `js/systems/waves.js` (aktive Ebene, etwa Zeile 263): Der nächste Schub kommt erst, wenn die Warteschlange und das Fußvolk leer sind und höchstens `nextPushAt` Gegner leben.
  Danach geht es über den `spawnTimer` in Gruppen (`spawn.groupMax`) weiter, solange `canSpawnMore()` (maxAlive 40) gilt.
- `js/systems/tower.js` (etwa Zeile 835) gibt `maxAlive` und `nextPushAt` in den Ebenenplan weiter. Hier wird die Stufe eingehen.
- `js/main.js` `onFloorComplete` bei `r === 'done'` (etwa Zeile 925): `pickups.clear(true, true)` nimmt nur Legendär und MIMO (immer), Episch (solange Platz ist) und seltene Materialien mit.
  Glüglü, normale Teile und einfache Materialien verfallen. Danach sofort `showTowerResult` und `saveManager.save('tower')`.

## 3. Bauweise (Vorschlag)
### 3a Schübe je Stufe (reine Daten + kleine Logik)
- Neue Werte in `js/data/tower.js` je Stufe in `difficulties` (oder `rules.floor.byTier`), keine zweite Spawn-Logik:
  - Stufe II/III: `pushes: [1]`, `pushesBoss: [1]` (ein Schub mit allem). Die Warteschlange rückt über `maxAlive 40` und `spawnTimer` nach.
    Zu prüfen: Das Nachrücktempo heute sind Gruppen alle `spawn.interval`. Wenn „sofort“ wörtlich gemeint ist, braucht es einen kürzeren Takt, solange die Warteschlange voll ist (Wert des balance-analyst).
  - Stufe I ab Ebene 11: `nextPushAt` höher (Vorschlag 12 statt 6, Wert des balance-analyst). Ebene 1–10 behält 6.
- Das Fußvolk (0.6.1) zieht seine Schübe aus denselben Anteilen und muss bei einem einzigen Schub vollständig im ersten Schub kommen (`fodderPushes`).
- Eliten (E4, `eliteCap`): Die Regel „zurückgestellt“ bleibt. Sie kommen trotzdem, nur später.
- Überzeit (`overtime`) bleibt unverändert.

### 3b Ebene 100: Zeit zum Looten
- Bei `r === 'done'` wird kein `pickups.clear` und kein `showTowerResult` mehr aufgerufen. Neu ist ein Zustand „Turm geschafft“:
  - Sieg, Bestwert, Stufenfreischaltung und Siegel speichert das Spiel **sofort** (wie heute `saveManager.save('tower')`, vorgezogen vor das Aufsammeln).
  - Keine Gegner, keine Überzeit, Beute liegt sichtbar, Magnet wie üblich.
  - Knopf „Turm verlassen“ (Maus, Finger, Controller; im Kampf-HUD oben mittig oder als Banner). Er ruft das heutige Ende auf: `pickups.clear(true, true)` und danach `showTowerResult`.
  - Das Ergebnisfenster nennt zusätzlich die Beute des Bosses (Liste der aufgehobenen Teile ab Episch).
- Wird das Spiel in dieser Zeit geschlossen, bleiben Sieg und Bestwert erhalten. Legendär/MIMO am Boden sind beim nächsten Laden im Inventar (wie heute beim Abbruch, Regel „nie automatisch verkaufen oder löschen“).
- Zeitgrenze: keine. Wer wartet, verliert nichts (Vorschlag; siehe Frage 2).

### 3c Speichern
- Voraussichtlich **keine Formatänderung**. Der Zustand „Turm geschafft“ lebt nur im Lauf.
  Gilt nur, wenn der Laufzustand beim Schließen nicht gespeichert wird. Der speicher-waechter prüft das vor dem Bau.
  Ohne Formatänderung wäre das Paket auch als Desktop-Hotfix erlaubt (Formatregel R1).

## 4. Prüfen und messen (vor dem Bau festlegen)
- Bot-Läufe Stufe I, II und III, jeweils mit einer starken Figur (Waldläufer 115, Stand des Mitspielers) und einer schwachen Figur. Gemessen werden Tode je Ebene, Kampfzeit und die gleichzeitig Lebenden.
- Bildzeit bei 40 gleichzeitig plus Fußvolk plus Effekten: Ziel wie in 0.7 (≤ 12 ms in `worlds`, Spiel deutlich darunter).
- Tests: `tower` (Schübe je Stufe, Ebene 1–10 unverändert, Ebene 100 ohne sofortiges Ergebnis, Knopf, Sieg vor dem Aufsammeln gespeichert),
  `release` (alte Spielstände), `controls` (Knopf mit Controller).

## 5. Etappen
1. T-P1 Schübe je Stufe (Daten, waves.js, Tests, Messung).
2. T-P2 Ebene 100 mit Beute und „Turm verlassen“ (main.js, HUD-Knopf, Ergebnisfenster, Tests, Bilder).
3. T-P3 Abschluss: Patchnotes, Bilder, Bot-Läufe, Bericht.

## 6. Offene Fragen an den Nutzer (nichts davon ist entschieden)
1. **Versionsnummer:** 0.7.1 (Desktop-Hotfix nach 0.7, ohne Formatänderung) oder zusammen mit 0.8? Empfehlung: 0.7.1, weil es klein ist und Spieler darauf warten.
2. **Zeitgrenze auf Ebene 100:** keine (Empfehlung) oder z. B. 60 s mit automatischem Verlassen?
3. **„Sofort nachrücken“ auf Stufe II/III:** wörtlich, also jede frei werdende Stelle sofort füllen, oder im heutigen Spawn-Takt? Empfehlung: sofort, solange die Warteschlange voll ist, aber Gegner am Rand verteilt, nie direkt neben der Figur.
4. **Stufe I ab Ebene 11:** wie viel früher? Empfehlung: Wert vom balance-analyst nach einer Bot-Messung.
