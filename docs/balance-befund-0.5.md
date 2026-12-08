# Balance-Befund 0.5 (Etappe E Teil 1, Punkt 2)

Stand: 08.12.2026 · Autor: balance-analyst · Es wurden KEINE Werte im Spielcode geändert. Alle Zahlen sind Vorschläge, der Nutzer entscheidet je Punkt.

**Grundlage**
- Vier echte 0.4-Spielstände (anonym): Waldläufer 28 (46 min), Waldläufer 54, Magier 117 und Magier 154. Der Stand „message1“ ist derselbe Magier-Platz wie „message2“, nur rund 19 Minuten später gespeichert.
- Werte: `js/data/worlds.js`, `js/data/waves.js`, `js/data/balance.js`, `js/data/enemies.js`, `js/data/talents.js`, `js/data/affixes.js`, `js/systems/waves.js` (`scalingFor`), `js/systems/worlds.js` (`isUnlocked`).
- Messung 1: Kampf-Bot im echten Spiel (Edge headless, Teststände `teststand-alles-*`).
  - Profil C = legendär +5, Gegenstandsstufe 30, Stufe 90, Trophäen 11, kein Prestige. Gegenstände mit festem Zufalls-Seed (777 und 4242), je 5 Versuche pro Klasse und Seed.
  - Profil D = Stufe 28, legendär +0, Gegenstandsstufe 28.
- Messung 2: Glutkern (Dummys Stufe 90, Seeds 11/222, 150 s), Methode wie `Ausgaben/messung/fox-mess.txt`.
- „Handrechnung“ ist im Text jeweils gekennzeichnet.

## Haupttabelle

| # | Befund | Vorschlag | Wirkung | Risiko |
|---|--------|-----------|---------|--------|
| a1 | Alle 7 Welten in 46 min (≈ 31 s je Welle, 90 Wellen). Freischaltung ist nur „Boss der Vorwelt besiegt“ (`unlock.bestWave: 10`), ohne Stufe oder Stärke. Bot: Stufe 28 mit legendär +0 schafft Sturmgipfel Welle 10–30 (Waldläufer, Krieger, Bestienzähmer). | Empfehlung: MIMO erst nach Sturmgipfel Welle 30: `mimo.unlock.bestWave` 10 → 30 (Text „Welle {wave}“ passt automatisch). Alternative: 20. Weitere Alternative: zusätzlich Mindeststufe (neues Feld, Code nötig). | Welle 30 ≈ +8–10 min und +9 Stufen (28 → 37, gemessen). Welle 20 ≈ +4–5 min. | Allein kleine Wirkung. Bestehende Spieler: Migration nötig (a2). Bei Prestige verfällt die Freischaltung und muss neu verdient werden. |
| a2 | Bestandsschutz: Das Muster `worlds.keepUnlocked` aus Migration 16 → 17 gibt es schon. | Neue Migration 18 → 19 (alte Schritte nie ändern): Wer MIMO schon hatte (`knownUnlocked` enthält `mimo`, `progress.mimo.bestWave > 0` oder aktuelle Welt MIMO), bekommt `keepUnlocked.mimo`. Release-Test mit `save-v0.4.js` ergänzen. | Niemand verliert Zugang oder Fortschritt. | Gering. `keepUnlocked` wird beim Prestige geleert (wie heute). |
| a3 | Wächter (Welle 10, 262.851 Leben, Handrechnung), Profil C, 10 Versuche je Klasse: Waldläufer 7/10 (15–22 s), Bestienzähmer 6/10 (29–41 s, nur mit guten Zufallswerten), Magier/Krieger/Nekromant 0/10 (19–78 % Boss-Leben übrig), Geistfüchsin 0/10 (51–75 %). Profil D: niemand. Echte Spieler schaffen ihn alle (Waldläufer 28 mit Schaden ×4,1, Waldläufer 54, Magier 117/154). | Optionaler Hebel: `mimoGuardian.hp` 4800 → 6000 (×1,25). Ohne Anlass nichts ändern. | Mit ×1,25 (Tendenz gemessen): Waldläufer 3/6 statt 7/10, Bestienzähmer 1/6. | Bot unterschätzt Menschen deutlich. Bei ×1,5 schafft ihn praktisch nur ein sehr guter Waldläufer – trifft echte Spieler härter als den Bot. |
| a4 | Waldläufer vorn, aber nicht allein: Bestienzähmer ähnlich, Rest weit dahinter. Echte Spieler haben bisher nur Waldläufer und Magier gespielt. | Kein Eingriff, beobachten. | – | – |
| a5 | MIMO Welle 1 = Gegner-Leben ×29,3, Sturmgipfel Welle 10 = ×16,6 (Sprung ×1,76, Absicht aus 0.4 E: hp 2,2). Wächter-Leben 30.514 (Aeryx) → 262.851 (×8,6). | Nichts ändern, nur festhalten. | – | – |
| b | Glutkern (Magier) Einzel +52 % über dem Median der 9 Magier-Schlüsselsteine, Gruppe −3 %. Ausreißer nur am Einzelziel (Brennen stapelt sich auf der unsterblichen Puppe ständig neu, 1,44 Explosionen/s). Frühere Reihe: +76 %, gleiches Muster. | Muster Brandstapel: Explosion `damage` 150 → 75 (`mf_emberCore`, Text „150 Schaden“ → „75 Schaden“). Alternative 90. | Einzel 3665 → 2919 dps (+21 % statt +52 %); Gruppe im Rauschen (1627 → 1706). Für das ±15-%-Band wäre ≈ 60 nötig. | Magier etwas schwächer gegen Bosse (Einzel), Gruppe unberührt. |
| c1 | Krieger am Wächter: 0/10, 19–69 % Boss-Leben übrig, stirbt nach 13–26 s – so wie Magier und Nekromant. | Kein Eingriff (Nahkampf nicht auffällig schlechter). | – | Nur Bot, echter Krieger-Stand fehlt. |
| c2 | Tödliches Gespann (`bh_duo`) ist ein **Bestienzähmer**-Schlüsselstein. Duo 1,37–1,42× gegenüber Köcher 1,9–3×. | `ofBasic` bleibt 2. Nur bei Anlass 1,5 (Handrechnung: ≈ 1,42 → ≈ 1,32). | – | Eine Senkung schwächt den ohnehin knappen Bestienzähmer. |
| c3 | Blutmond `bleedLeech` 0,15 (seit 0.4). Handrechnung: Urinstinkt-Heilung ≈ 10 %/s statt 19,4 %/s. | Kein Eingriff, beobachten. | – | Nicht neu gemessen. |
| c4 | Gestapelte Entfesselten-Explosionen in MIMO (`blast` Radius 70, Verzögerung 1 s, Schaden 1). Spieler-Stände zeigen keinen Todesfall dadurch. Handrechnung: Radius 60 / Schaden 0,8 → Fläche ×0,73, Schaden ×0,8, zusammen ×0,58. | Kein Eingriff; in MIMO Welle 30+ nach Spieltest erneut ansehen. | – | Nicht gemessen. |
| d | Sturmgipfel ist das bessere Farmgebiet, MIMO-Wand etwa bei Welle 50–60, Prestige 0 trotz Stufe 117/154, Glüglü-Senken fehlen im Endspiel. | Siehe Abschnitt d; Weltkarten-Hinweis „MIMO wird je Welle steil schwerer“ (Punkt 5.4). Drop-Raten bleiben (Beschluss). | – | – |

## Detailabschnitte

### a) Freischaltung und Tempo
- Quelle: `js/data/worlds.js` (Welt n+1 braucht `bestWave ≥ 10` der Vorwelt), `js/systems/waves.js` (`bestWave` zählt die abgeschlossene Welle, also den Boss auf Welle 10), `js/systems/worlds.js`.
- 46-min-Stand: 2774 s für 90 Wellen ≈ 31 s je Welle; nötig sind 70 Wellen (7 Bosse). Ein großer Teil ist Vorlauf (4 s Start, 5 s Pause je Welle).
- Profil D (Stufe 28, legendär +0): Sturmgipfel Welle 20 schaffen Krieger, Waldläufer und Bestienzähmer; Magier, Nekromant und Geistfüchsin sterben vor Aeryx.
- Waldläufer D im Sturmgipfel Welle 11–30: je Welle 10–17 s Kampf, +9 Stufen (28 → 37). Wellen-Gates verlängern also nur um ≈ 5 min je 10 Wellen.
- Hinweis zur Messung D: Der Bot hatte 30 statt 15 Talentpunkte, die Werte sind eher zu hoch.
- Stärkerer Hebel (Handrechnung): Mindeststufe 60 ≈ 285.000 XP ab Stufe 28 ≈ 60 Sturmgipfel-Wellen (≈ 25–30 min). Braucht neues Feld `unlock.level` und Anzeige.
- Migration: `CURRENT_VERSION` +1, neuer Schritt nach Muster von Schritt 16 (`keepUnlocked.mimo = true` für alle, die MIMO schon hatten).

### a3) Wächter je Klasse (Messung, Profil C)

| Klasse | Besiegt (10 Versuche) | Zeit | Boss-Leben übrig bei Tod |
|---|---|---|---|
| Waldläufer | 7/10 | 15–22 s | 14–28 % |
| Bestienzähmer | 6/10 | 29–41 s | 64–71 % bei Seed 777, sonst alle besiegt |
| Magier | 0/10 | stirbt nach 11–31 s | 25–71 % |
| Krieger | 0/10 | 13–26 s | 19–69 % |
| Nekromant | 0/10 | 13–22 s | 47–78 % |
| Geistfüchsin | 0/10 | 15–22 s | 51–75 % |

- Der Bot ist nur eine Untergrenze (weicht nur Warnkreisen aus). Die Geistfüchsin (beweglich, wenig Leben) ist im Bot besonders benachteiligt.
- Der Waldläufer-28-Stand (Schaden ×4,1, 513 Leben) hat den Wächter geschafft; der Bot mit gleichen Werten stirbt nach 6–18 s.
- Wächter-Leben Welle 10 (Handrechnung): 4800 × (1 + 0,08 × 81) × 1,2 × 2,2 × 1,12⁹ = 262.851.
- `bossHp` ×1,25: Waldläufer 3/6, Bestienzähmer 1/6, Magier 0/6. ×1,5: Waldläufer 3/6, Bestienzähmer 0/6 (unterschiedliche Gegenstands-Qualität, nur Tendenz).
- Wachstum in MIMO (Handrechnung, Gegner-Leben): Welle 10 ×90, Welle 20 ×312, Welle 41 ×4098, Welle 60 ×40.919. `growth.hp` 0,12 → 0,10 halbiert etwa Welle 41. Nur bei Anlass.

### b) Glutkern (Messung)
- Einzel (dps, 9 Schlüsselsteine): Median 2412; Glutkern 3665 (+52 %), Mana-Verbrennung 3094, Frostecho 2719. Gruppe: Glutkern 1627 bei Median 1672 (−3 %).
- Explosion (Einzel dps): 150 → 3665, 120 → 3365, 105 → 3217, 90 → 3068, 75 → 2919. Gruppe 1549–1706 (Rauschen).
- Für das ±15-%-Band ≈ 60 oder zusätzlich `burnStacks` 5 → 4 (nicht gemessen).
- Selbstauslösung geprüft: Die Explosion ist `noProc` (`js/systems/talentEffects.js`).

### c) Beobachtungspunkte
- c1 Krieger: nimmt 4,0–7,9 % Leben/s bei 1500–1600 Leben. Waldläufer macht im Bot ≈ 13.000 Schaden/s, Krieger und Magier etwa die Hälfte.
- c2 Gespann: Bestienzähmer-Schlüsselstein (`js/data/talents.js`), bei `ofBasic` 2 unter dem Köcher.
- c3 Blutmond: keine neue Messung.
- c4 Entfesselten-Explosion (`js/data/affixes.js`, `blast`): nur Handrechnung.

### d) Spieler-Stände (Langzeit-Balance)

| Stand | Stufe | Spielzeit | Wellen gesamt | MIMO-Bestwelle | Sturmgipfel-Bestwelle | Ausrüstung |
|---|---|---|---|---|---|---|
| Waldläufer 28 | 28 | 46 min | 90 | 13 | 11 | 6 Legendär, 1 MIMO, alle +0 |
| Waldläufer 54 | 54 | 153 min | 103 | 41 | 11 | 6 MIMO, +0…+7 |
| Magier 117 | 117 | 106 min | 186 | 35 | 100 | 5 MIMO, +4…+10 |
| Magier 154 | 154 | 125 min | 215 | 41 | 123 | 7 MIMO, +8…+10 |

- Alle vier: Prestige 0, obwohl die Magier es ab Stufe 100 hätten nutzen können.
- Talente ab Stufe ≈ 72 plus 7 Bosse voll (31 Punkte), danach wächst nur noch die Stufe (+5 % Leben, +3 % Schaden je Stufe, ohne Grenze).
- Sturmgipfel ist das bessere Farmgebiet: Beute-Faktor Welle 123 ≈ ×17,6 und Gegenstandsstufe 137 gegen MIMO Welle 41 ×10,4 und Stufe 59. Sturmgipfel wächst linear (Gegner-Leben Welle 123 ≈ ×41), MIMO exponentiell. Die MIMO-Teile hoher Stufe der Magier stammen aus dem Sturmgipfel.
- Wand in MIMO (Bot, Stände unverändert): Magier 154 schafft Welle 50, Welle 60/70 knapp, stirbt bei 100; Magier 117 schafft 50 knapp; Waldläufer 54 schafft 35–45 nicht. Die echten Spieler liegen mit 35–41 etwas vor dem Bot.
- Bei Magier 117/154 fällt der Wächter in 1–2 s (Schaden ×49–84).
- Magier 154: 1,09 Mio. Glüglü verdient, 355.734 im Besitz – Glüglü-Senken fehlen im Endspiel (nur Befund).

### Offen / nicht gemessen
- Kein echter Krieger-, Nekromant-, Bestienzähmer- oder Geistfüchsin-Stand → nur Bot-Werte.
- c3 und c4 nur Handrechnung.

---

## Punkt 5 – Kleinkram (art-director, nichts gebaut)

| # | Problem | Vorschlag | Aufwand | Priorität |
|---|---|---|---|---|
| 5.1 | Schattendiener: Bodenring (`servants.ring`, violett/cyan, flach) liegt unter den Gegnern und wird in dichten Gruppen verdeckt. | Zusätzlich kleiner heller Marker (Raute/Punkt `#7ad7ff`) über dem Diener, im Verbündeten-Layer über den Gegnern; bei vielen Dienern über `denseFrom` abschalten. | klein–mittel (`js/data/summons.js`, `js/systems/summons.js`) | 0.5, zusammen mit 5.3 |
| 5.2 | Eingefrorene Gegner im Eisreich: Eismantel hell auf hell, ohne dunkle Kontur. | Dunkle Unterkontur wie beim Eisring (3 px, rgba(30,70,120,.6)) unter dem hellen Rand, dazu 3 helle Risslinien (Kristall-Facetten). | klein (`js/entities/enemyVisuals.js`) | 0.5 |
| 5.3 | Eisring „verlangsamt“ (gestrichelt, hellblau, Vollkreis) vs. Verbündeten-Ring: Laut Stilblatt 11.2 ist der Verbündeten-Ring ebenfalls gestrichelt/bläulich; im Code ist der Diener-Ring aber durchgezogen – Stilblatt und Code weichen ab. | Trennung über die Form: Verbündete = flacher Boden-Ellipsenring, nie Vollkreis um die Figur; Eisring = Vollkreis mit dunkler Kontur, kürzere Striche [2,4] oder Schneeflocken-Zeichen. Stilblatt 11.2 an den Code angleichen. | klein | 0.5, zusammen mit 5.1 |
| 5.4 | Weltkarte zeigt für MIMO nur feste „Schwierigkeit“, nicht das Wachstum je Welle (+12 % Leben, +4 % Schaden). | Zeile „Steigerung je Welle“ in den Welt-Fakten der MIMO-Karte (wie „MIMO-Waffe“), Wert aus den Daten, Text über `G.t()` (`worlds.waveGrowth`/`worlds.waveGrowthValue`): „Leben +12 %, Schaden +4 % – steil wachsend“. | klein (`js/ui/worldMenu.js`, `js/data/lang/de.js`) | 0.5 (hilft sofort; sichtbar → Patchnotes) |

Reihenfolge laut art-director: 5.3 + 5.1, dann 5.2, dann 5.4.

## Punkt 6 – Datenschutz (Hauptsitzung)
Im Browser bringt 0.5 keinen neuen Speicherschlüssel (weiter die 9 Schlüssel `magierballerung.*` aus Abschnitt 5) und keinen Netzzugriff
(einzige Adresse im Spielcode ist die eigene Seite). Neue Daten (Statistik „Entfesselte besiegt“, Einstellung Treffer-Stopp) liegen im Spielstand bzw.
in den Einstellungen und sind schon abgedeckt. Die Brücke `js/core/platform.js` ist im Browser untätig. → **Keine Änderung nötig**, Stand „4. Dezember 2026“
bleibt. Desktop-Abschnitt (Sicherungsdateien, Update-Prüfung) kommt mit 0.5.1.
