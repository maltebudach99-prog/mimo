# Balance-Befund 0.6 (Etappe S Teil 1 – messen, nichts geändert)

Stand: 10.12.2026 · Autoren: balance-analyst (zwei Läufe: Klassen; Stufen/Beute/Prestige), Projektleitung (Kurzfassung, Fragen).
Es wurden **keine Werte im Spielcode** geändert. Alle Zahlen sind Vorschläge; der Nutzer entscheidet je Frage, Umsetzung in S Teil 2.
Mess-Skripte und Rohdaten lagen im Scratchpad der Sitzung (Kopien von `mb.js` aus 0.5 E als `mb2.js`/`mb3.js`/`mb4.js`), nicht in `tests/`.
Grundlage: `docs/balance-befund-0.5.md`, `docs/turm.md` 6a/6b/6f/6l (Entscheidung „echte Figur“ vom 10.12.2026).

## Entscheidungen des Nutzers (10.12.2026)

Fragen 1–11 wie empfohlen, mit vier Änderungen (Berater, `docs/patch-0.6-plan.md` „Etappe S Teil 1 fertig“):
1. **Waldläufer:** kleinste wirksame Kombination aus Hebel 1 (Grundschaden 10 → 9/8) und Hebel 2 (Sturmköcher `every` 5 → 7), gemessen in S2.
2. **Turm: Schwierigkeitsstufen II + III in 0.6** (Variante d; Bau in T6, Werte in T7), V3 „Ewiger Turm“ später.
3. **Krieger** erst nach der Waldläufer-Messung (Median neu), nur wenn Sturm 30/Aeryx dann noch unter −15 %.
4. **M2-Prämien einmalig je Spielstand** (nicht durch Prestige oder „Zurücksetzen“ neu erhältlich).
Übrige Fragen wie empfohlen: Nekromant/Geistfüchsin warten, Wächter 4800, Stufen-Bonus unverändert, keine Stufen-Kopplung, Kurve 6b ohne
Obergrenze, Turm-Bosse ohne Trophäen, M1 + M2 (nicht M3), Prestige P4 + P1 + P3 + V2/P6 in T6, Rangliste lokal, Ehrenlauf 0.9, Beobachtungspunkte.

## Ergebnis S Teil 2 (10.12.2026)

**Umgesetzt:** M1 (MIMO-Gegenstandsstufe 18 + 4·Welle, `worlds.js` `itemLevelPerWave`) und M2 (einmalige Wellen-Prämie ab Welle 20 alle 10
Wellen: MIMO-Teil + Welle × 1.500 Glüglü, `wavePrize`, Speicherfeld `worlds.prizeWaves`, Migration 19 → 20; Bestandsspieler bekommen offene
Prämien beim nächsten MIMO-Wellenabschluss nachgezahlt). **Klassenwerte nicht geändert** – die Entscheidungsregel ist mit keiner Variante erfüllbar (unten).

**Messung Waldläufer** (Profil C, Seeds 777/4242, 12 Versuche, Median; Boss-Schaden/s, Sturm 13 = Gruppe; Median der 6 Klassen ≈ 1.850 /
4.950 / 4.470 / 6.650, Band-Obergrenze ≈ 2.130 / 5.700 / 5.140 / 7.650):

| Variante | Sturm 13 | Sturm 30 | Aeryx | Wächter | Wächter besiegt |
|---|---|---|---|---|---|
| heute (damage 10, every 5) | 2.279 (+23 %) | 7.965 (+61 %) | 7.133 (+60 %) | 15.822 (+138 %) | 12/12 |
| damage 9 | 2.166 (+17 %) | 7.432 (+50 %) | 6.597 (+48 %) | 14.869 (+124 %) | 8/12 |
| damage 8 | 2.395 (+30 %) | 7.140 (+44 %) | 6.451 (+44 %) | 13.476 (+103 %) | 8/12 |
| damage 7 (zusätzlich) | 2.516 (+36 %) | 6.524 (+32 %) | 6.272 (+40 %) | 12.665 (+91 %) | 7/12 |
| damage 6 (zusätzlich) | 2.499 (+35 %) | 6.086 (+23 %) | 5.598 (+25 %) | 10.733 (+62 %) | 5/12 |
| every 7 | 2.398 (+30 %) | 7.957 (+61 %) | 7.132 (+60 %) | 16.805 (+153 %) | 8/12 |
| damage 9 + every 7 | 2.390 (+30 %) | 7.360 (+49 %) | 6.669 (+49 %) | 15.412 (+132 %) | 8/12 |
| damage 8 + every 7 | 1.941 (+5 %) | 7.393 (+49 %) | 6.439 (+44 %) | 13.812 (+108 %) | 10/12 |

- Kontrolle „heute“ gegen S1: −9 … +3 % (Rauschen). Sturm 13 streut ±10 % ohne Ordnung, Siegquote ±2.
- **Messlücke:** Der Bot verteilt nur Talentstufen 1–5 + Ultimative, **nie einen Schlussstein** (Stufe 6: Tödliche Serie / Sturmköcher /
  Meisterschuss). „every 7“ ist deshalb im Bot wirkungslos und sagt über echte Spieler mit Sturmköcher nichts. Gilt für alle Klassen.
- Der Grundschaden wirkt am Boss viel schwächer als erwartet (−40 % Grundschaden → Wächter nur −32 %). Der Vorsprung am Wächter (+138 % gegen
  +23 % bei Sturm 13) deutet auf einen **bossspezifischen** Waldläufer-Hebel (Kandidaten: Schwachstelle-Markierung, Präzisionsschuss/Scharfschütze,
  Ultimative Jagdmond, Durchschlag am großen Boss) – nicht geprüft.

**Krieger** (Median ändert sich durch die Waldläufer-Varianten nicht, der Waldläufer bleibt oben):

| Variante | Sturm 13 | Sturm 30 | Aeryx | Wächter | besiegt |
|---|---|---|---|---|---|
| heute (34) | 1.692 (−8 %) | 4.165 (−16 %) | 3.588 (−20 %) | 7.146 (+8 %) | 0/12 |
| 36 | 1.855 (−1 %) | 4.307 (−13 %) | 3.663 (−18 %) | 7.494 (+12 %) | 0/12 |
| 38 | 1.673 (−9 %) | 3.573 (−28 %) | 3.655 (−18 %) | 7.248 (+8 %) | 0/12 |

Aeryx bleibt mit 36 und 38 bei −18 % – der Grundschaden ist dort nicht der Hebel (vermutlich Zeit am Boss im Nahkampf). Kein Wert „reicht“.

**Nekromant – Diener-Anteil** (Quelle `opts.source === 'ally'` in `CombatSystem.dealDamage`, 12 Läufe; keine Änderung):

| Prüfpunkt | Gruppe/s | davon Diener | Boss/s | davon Diener |
|---|---|---|---|---|
| Sturm 13 | 1.866 | 275 (16 %) | – | – |
| Sturm 30 | 4.713 | 1.012 (22 %) | 4.186 | 529 (12 %) |
| Aeryx | 4.354 | 787 (19 %) | 4.233 | 588 (14 %) |
| Wächter | 6.228 | 509 (8 %) | 5.748 | 181 (4 %) |

Der Boss-Schaden des Nekromanten kommt zu 86–96 % von ihm selbst und seinen Fähigkeiten; die Wächter-Lücke liegt nicht an den Dienern.

**Offen (Nutzer entscheidet):** Waldläufer und Krieger – siehe Bericht S Teil 2 / `docs/uebergabe.md`.

## Kurzfassung

**Profile:** C = legendär +5, Gegenstandsstufe 30, Stufe 90, 11 Trophäen, kein Prestige (Seeds 777/4242, 12 Versuche je Zelle, Median;
Stufe wird jetzt vor jedem Versuch zurückgesetzt). D = Stufe 28 (nur Sturmgipfel 13). E = MIMO +10, Gegenstandsstufe 60, Stufe 150
(MIMO Welle 30/50, 10 Versuche). Der Bot weicht nur Warnkreisen aus → Untergrenze, benachteiligt besonders die Geistfüchsin.

**Abstand zum Median (Boss-Schaden/s; Sturmgipfel 13 = Gruppe), Band ±15 %:**

| Klasse | Sturm 13 | Sturm 30 | Aeryx | Wächter | MIMO 30 (E) | MIMO 50 (E) | Wächter besiegt (C) |
|---|---|---|---|---|---|---|---|
| Magier | −11 | +10 | +3 | −8 | −24 | −41 | 0/12 |
| Krieger | −7 | **−20** | **−18** | +9 | +4 | +55 | 0/12 |
| Waldläufer | **+35** | **+56** | **+67** | **+148** | **+65** | **+113** | 10/12 |
| Nekromant | +4 | −10 | −3 | −16 | **−31** | **−37** | 0/12 |
| Bestienzähmer | +20 | +19 | +14 | +8 | −4 | +37 | 8/12 |
| Geistfüchsin | −4 | −18 | −13 | **−24** | (+21, Frühtod) | **−57** | 0/12 |

Alle überleben Sturmgipfel 13/30 und Aeryx (12/12). MIMO 50 mit Profil E: 0/10 für alle Klassen.

**Befund 0.5 bestätigt:** Waldläufer klar vorn, Bestienzähmer knapp vorn; Magier/Krieger/Nekromant/Geistfüchsin am Wächter 0/12. Der Wächter
ist aber vor allem eine **Bosshärte-Frage gegen den Bot** (nötig ≈ 13.000 Boss-Schaden/s, nur der Waldläufer schafft 16.600, die anderen
5.000–7.300); echte Spieler legen ihn mit Schaden ×49–84 in 1–2 s. Einziger echter Ausreißer im Klassenvergleich ist der **Waldläufer**
(5 Schüsse/s lösen „jeder N. Normalangriff“-Talente 2,5-mal so oft aus, dazu Krit 35 % × 2,2 – Hypothese, nicht einzeln zerlegt).

**Stufen-Frage:** Die **Ausrüstung** dominiert, nicht die Stufe. Gleiche Ausrüstung, Stufe 30 → 150: Turm-Boss-Wand des Waldläufers
Ebene ≈ 40 → ≈ 90 (Bot) – die Kurve trägt Stufe 40 und 150 also gleichzeitig. Der eigentliche Spalt: Profil C erreicht Boss-Ebene 35–55
(Bot; Mensch geschätzt 60–120), Waldläufer 28/54 ≈ 45/75, Magier 117/154 ≈ 220 (Turm-Boss 100 fällt in 1–3 s). Abflachen des
Stufen-Bonus (b) kostet Magier 154 −38 % Schaden und schließt den Spalt nicht; Kopplung an die Stufe (c) verfälscht die Rangliste und
trifft die Ausrüstung nicht; eine steilere Kurve (a) würde Aeryx-Bezwinger schon bei Ebene 20–40 stoppen.
**Empfehlung:** Stufen-Bonus unverändert, keine Stufen-Kopplung, Kurve 6b für 1–100 behalten und die Formel in `tower.js` ohne
Obergrenze anlegen (V3 „Ebene 101+“ wird später billig); Turm-Bosse geben **keine Trophäen** (jede Trophäe +4 % Leben / +3 % Schaden
ohne Grenze). Anker ×250 bleibt bis T7 (Messung mit echten Turm-Gegnern, Ebenen-Ketten, echter Spieltest).

## Entscheidungsfragen (mit Empfehlung)

1. **Waldläufer:** Grundschaden `classes.js:83` `damage` 10 → 8 (Handrechnung: Aeryx ≈ +34 % statt +67 %, Wächter ≈ 50–65 % statt 83 %
   Siegquote). Trifft echte Waldläufer-Spieler (≈ −20 % Schaden). **Empfehlung: ja, in S2 mit Nachmessung; reicht das nicht fürs Band,
   die „jeder N. Normalangriff“-Talente zerlegen.**
2. **Krieger:** `classes.js:55` `damage` 34 → 38 (Handrechnung: Sturmgipfel 30/Aeryx ≈ −8…−10 %, im Band). **Empfehlung: ja, mit Nachmessung.**
3. **Nekromant / Geistfüchsin:** kein Zahlenhebel jetzt. Nekromant: Diener-Anteil in S2 getrennt messen (Eigenschaden 18 → 20 brächte nur
   ≈ +5 %). Geistfüchsin: erst Spieltest mit echtem Ausweichen, Notbehelf `maxHp` 95 → 105. **Empfehlung: so.**
4. **MIMO-Wächter 4800** unverändert. **Empfehlung: ja.**
5. **Stufen-Bonus** unverändert (keine Variante b), **keine Stufen-Kopplung** im Turm (keine Variante c). **Empfehlung: ja.**
6. **Turm-Kurve:** 6b für Ebene 1–100 (×250) bleibt, Formel in `tower.js` ohne Obergrenze (für V3 später); ×250 vs. ×350 wird in T7 nach
   Messung entschieden. **Empfehlung: ja.**
7. **Turm-Bosse ohne Trophäen**, Erstsieg-Belohnungen nur einmal je Bereich. **Empfehlung: ja** (gehört in T3/T5).
8. **MIMO-Beute (Drop-Raten bleiben):** M1 Gegenstandsstufe in MIMO an die Welle koppeln (18 + 4·Welle: Welle 41 → 182, Welle 50 → 218,
   heute 61); M2 einmalige Erstsieg-Prämie (MIMO-Teil) für den Wächter auf Welle 20/30/40/50 … (Speicherfeld + Migration); M3 XP/Glüglü
   × 1,06^(Welle−1). Rollen: Sturmgipfel = Masse/XP, MIMO = höchste Gegenstandsstufe, Turm = Gezieltes (Bereichs-Unikate, Siegel).
   **Empfehlung: M1 + M2, M3 nicht.**
9. **Prestige (Bau T6):** heute ist Prestige ein Verlust (Magier 154: −76 % Schaden aus dem Fortschritt, 21 Trophäen, alle Welten weg, für
   18–27 Punkte; Perks nach ≈ 3 Prestiges ausgeschöpft). V2 allein bringt höchstens +6 Punkte und Komfort. Vorschläge: P1 Trophäen zur
   Hälfte behalten, P2 Perk „Weltenschlüssel“, P3 tieferer Perk-Pool, P4 Zahlenanzeige Verlust/Gewinn im Prestige-Fenster, P5 Talentpunkte
   als Meilenstein, P6 Turm-Knoten mit echter Stärke. **Empfehlung: P4 + P1 + P3 sowie V2 mit P6.**
10. **Rangliste / Ehrenlauf:** 0.6 lokal je Klasse mit echter Figur („meine beste Ebene“); fester Ehrenlauf-Satz (z. B. Stufe 100 +
    Profil-C-Ausrüstung) erst mit Steam 0.9. **Empfehlung: ja.**
11. **Beobachtungspunkte 0.5** (c2 Gespann, c3 Blutmond, c4 Entfesselten-Explosionen, Glutkern 75, Wächter 4800): alle **beobachten**, kein
    Eingriff; Blutmond-Heilung und Glutkern in T7 im Turm messen (Glutkern 60 nur bei Auffälligkeit).

Hinweis: `worlds.js:129` hat `mimo.unlock.bestWave: 30` bereits (0.5-Stand).

---

# Teil 1 – Klassen-Gleichgewicht (Teilbericht balance-analyst)


Stand: 10.12.2026. Es wurden KEINE Projektdateien und KEINE Werte im Spielcode geändert. Alle Hebel sind Vorschläge, der Nutzer entscheidet. Hilfsdateien liegen nur in `C:\Users\malte\AppData\Local\Temp\claude\s\241149062654\scratchpad\s1-klassen` (Bot `mb2.js`, Starter `runb2.ps1`/`runall.ps1`, Rohdaten `out-*.txt`, `sens-*.txt`, `noab-*.txt`, `rows.csv`).

## 1. Methode

- Kampf-Bot aus 0.5 E (`mb.js`), Kopie `mb2.js` mit vier Ergänzungen: (1) Schadenszähler (alle Lebensverluste von Gegnern über `G.Enemy.prototype.takeDamage`, also auch Diener, Begleiter, Fallen, Brennen; Schilde zählen nicht), (2) Boss-Schaden/s = Boss-Schaden ÷ Zeit, in der der Boss lebt, (3) Stufe und XP werden vor jedem Versuch zurückgesetzt (in 0.5 stieg die Stufe über die Versuche von 90 auf ≈ 92 und verfälschte spätere Versuche), (4) Profil E.
- Bot-Verhalten unverändert: Hauptbaum voll + Ultimative + zweiter Baum Ebene 1–4, Ziel = Boss bzw. nächster Gegner, Fernkämpfer halten ≈ 280 Abstand, Nahkämpfer (Krieger, Bestienzähmer) gehen heran, nur Warnkreise werden verlassen, Fähigkeiten 1–5 alle 0,25 s. Geistfüchsin mit dem Magier-Teststand geladen, dann `setClass('foxspirit')`, Plätze Geistkugel/Schweifpeitsche/Fuchsgebrüll/Geisterglut (wie 0.5 E).
- Profil C: legendär +5, Gegenstandsstufe 30, Stufe 90, Trophäen 11, kein Prestige. Gegenstände mit festem Zufalls-Seed 777 und 4242, je 6 Versuche je Klasse und Seed = 12 Versuche (Median). Prüfpunkte Sturmgipfel W13, W30, Aeryx (Sturmgipfel W10), MIMO-Wächter (MIMO W10).
- Profil D: Stufe 28, legendär +0, Gegenstandsstufe 28, nur Sturmgipfel W13, 6 Versuche je Seed = 12.
- **Profil E (neu, nur für MIMO W30/W50): MIMO-Gegenstände +10, Gegenstandsstufe 60, Stufe 150**, sonst wie C; 5 Versuche je Seed = 10. W30 und W50 sind Bosswellen (Wächter plus Gefolge).
- Abstand = (Wert ÷ Median der 6 Klassen − 1) in %. Ziel-Band ±15 %. Bei „erlitten“ ist weniger besser.
- Bot-Grenzen: Der Bot unterschätzt Menschen deutlich (0.5: echte Magier mit Schaden ×49–84 töten den Wächter in 1–2 s, der Bot nicht). Er weicht nur Warnkreisen aus, nicht Geschossen oder Flächenangriffen; bewegliche, lebensarme Klassen (Geistfüchsin, Magier) werden dadurch benachteiligt. „Gruppe“ ist Schaden an allen Gegnern pro Sekunde Kampfzeit (inkl. Dienern/Fallen), bei Bosswellen steckt der Boss darin. Es sind Kampfmessungen, keine Bildratenmessungen; die Simulation läuft im festen Zeitschritt und ist von der Rechnerlast unabhängig. Drift: Waldläufer-Schaden× 8,8 bei Stufe 90, Magier/Nekromant 11,6, Krieger/Bestienzähmer 9,0, Geistfüchsin 10,8.

## 2. Haupttabellen (je Klasse × Prüfpunkt)
### Sturmgipfel W13 (Profil C, storm Welle 13)

| Klasse | Gruppe-Schaden/s | Abstand | Boss-Schaden/s | Abstand | erlitten %Leben/s | Abstand | Überleben | Zeit s | Boss-Leben übrig | tiefstes Leben % |
|---|---|---|---|---|---|---|---|---|---|---|
| Magier | 1.649 | -11 % | – | – | 0,64 | +218 % | 12/12 | 9 | – | 93,5 |
| Krieger | 1.725 | -7 % | – | – | 0,26 | +30 % | 12/12 | 11 | – | 98 |
| Waldläufer | 2.494 | +35 % | – | – | 0,14 | -30 % | 12/12 | 7,5 | – | 99 |
| Nekromant | 1.910 | +4 % | – | – | 0,10 | -53 % | 12/12 | 10 | – | 99 |
| Bestienzähmer | 2.217 | +20 % | – | – | 0,12 | -40 % | 12/12 | 8 | – | 99 |
| Geistfüchsin | 1.780 | -4 % | – | – | 0,26 | +30 % | 12/12 | 10 | – | 97,5 |
| Median 6 | 1.845 | | – | | 0,20 | | | | | |

### Sturmgipfel W30 (Profil C, storm Welle 30)

| Klasse | Gruppe-Schaden/s | Abstand | Boss-Schaden/s | Abstand | erlitten %Leben/s | Abstand | Überleben | Zeit s | Boss-Leben übrig | tiefstes Leben % |
|---|---|---|---|---|---|---|---|---|---|---|
| Magier | 5.186 | +7 % | 5.455 | +10 % | 0,32 | -39 % | 12/12 | 10,5 | – | 98 |
| Krieger | 3.851 | -21 % | 3.988 | -20 % | 0,79 | +53 % | 12/12 | 14 | – | 89,5 |
| Waldläufer | 7.154 | +47 % | 7.734 | +56 % | 0,19 | -64 % | 12/12 | 8 | – | 98,5 |
| Nekromant | 4.538 | -7 % | 4.456 | -10 % | 0,36 | -30 % | 12/12 | 13 | – | 95 |
| Bestienzähmer | 5.400 | +11 % | 5.881 | +19 % | 1,17 | +126 % | 12/12 | 11 | – | 95 |
| Geistfüchsin | 4.394 | -10 % | 4.044 | -18 % | 0,67 | +30 % | 12/12 | 12,5 | – | 93,5 |
| Median 6 | 4.862 | | 4.955 | | 0,52 | | | | | |

### Aeryx (Profil C, storm Welle 10)

| Klasse | Gruppe-Schaden/s | Abstand | Boss-Schaden/s | Abstand | erlitten %Leben/s | Abstand | Überleben | Zeit s | Boss-Leben übrig | tiefstes Leben % |
|---|---|---|---|---|---|---|---|---|---|---|
| Magier | 4.586 | +5 % | 4.622 | +3 % | 0,12 | -24 % | 12/12 | 7 | – | 99 |
| Krieger | 3.715 | -15 % | 3.668 | -18 % | 0,46 | +189 % | 12/12 | 9 | – | 96 |
| Waldläufer | 6.614 | +51 % | 7.477 | +67 % | 0,11 | -30 % | 12/12 | 5 | – | 99,5 |
| Nekromant | 4.157 | -5 % | 4.312 | -3 % | 0,20 | +24 % | 12/12 | 8 | – | 98,5 |
| Bestienzähmer | 4.946 | +13 % | 5.091 | +14 % | 0,06 | -62 % | 12/12 | 7 | – | 99,5 |
| Geistfüchsin | 3.863 | -12 % | 3.866 | -13 % | 0,41 | +160 % | 12/12 | 8,5 | – | 96,5 |
| Median 6 | 4.371 | | 4.467 | | 0,16 | | | | | |

### MIMO-Wächter (Profil C, mimo Welle 10)

| Klasse | Gruppe-Schaden/s | Abstand | Boss-Schaden/s | Abstand | erlitten %Leben/s | Abstand | Überleben | Zeit s | Boss-Leben übrig | tiefstes Leben % |
|---|---|---|---|---|---|---|---|---|---|---|
| Magier | 7.210 | -4 % | 6.143 | -8 % | 6,28 | +6 % | 0/12 | 23,5 | 44 % | 0 |
| Krieger | 8.699 | +16 % | 7.258 | +9 % | 5,83 | -2 % | 0/12 | 19 | 51.5 % | 0 |
| Waldläufer | 17.672 | +136 % | 16.600 | +148 % | 3,91 | -34 % | 10/12 | 14 | 36 % | 28,5 |
| Nekromant | 6.357 | -15 % | 5.634 | -16 % | 5,04 | -15 % | 0/12 | 20,5 | 52.5 % | 0 |
| Bestienzähmer | 7.768 | +4 % | 7.233 | +8 % | 6,03 | +2 % | 8/12 | 27 | 63 % | 13 |
| Geistfüchsin | 5.997 | -20 % | 5.074 | -24 % | 6,41 | +8 % | 0/12 | 16 | 69.5 % | 0 |
| Median 6 | 7.489 | | 6.688 | | 5,93 | | | | | |

### MIMO W30 (E) (Profil E, mimo Welle 30)

| Klasse | Gruppe-Schaden/s | Abstand | Boss-Schaden/s | Abstand | erlitten %Leben/s | Abstand | Überleben | Zeit s | Boss-Leben übrig | tiefstes Leben % |
|---|---|---|---|---|---|---|---|---|---|---|
| Magier | 122.203 | -7 % | 97.271 | -24 % | 6,44 | +146 % | 8/10 | 22,5 | 73.5 % | 51,5 |
| Krieger | 165.235 | +26 % | 133.017 | +4 % | 2,59 | -1 % | 10/10 | 25,5 | – | 57,5 |
| Waldläufer | 243.507 | +86 % | 211.882 | +65 % | 1,64 | -37 % | 10/10 | 17 | – | 80,5 |
| Nekromant | 106.688 | -18 % | 87.833 | -31 % | 1,32 | -50 % | 10/10 | 39,5 | – | 83,5 |
| Bestienzähmer | 139.449 | +7 % | 123.381 | -4 % | 2,65 | +1 % | 10/10 | 30 | – | 79 |
| Geistfüchsin | 92.169 | -30 % | 154.850 | +21 % | 5,92 | +126 % | 5/10 | 18,5 | 100 % | 31,5 |
| Median 6 | 130.826 | | 128.199 | | 2,62 | | | | | |

### MIMO W50 (E) (Profil E, mimo Welle 50)

| Klasse | Gruppe-Schaden/s | Abstand | Boss-Schaden/s | Abstand | erlitten %Leben/s | Abstand | Überleben | Zeit s | Boss-Leben übrig | tiefstes Leben % |
|---|---|---|---|---|---|---|---|---|---|---|
| Magier | 201.979 | -37 % | 50.736 | -41 % | 21,11 | +63 % | 0/10 | 17 | 96 % | 0 |
| Krieger | 667.730 | +109 % | 133.415 | +55 % | 7,99 | -38 % | 0/10 | 15 | 95 % | 0 |
| Waldläufer | 496.354 | +55 % | 183.912 | +113 % | 3,72 | -71 % | 0/10 | 30,5 | 84 % | 0 |
| Nekromant | 147.358 | -54 % | 54.370 | -37 % | 4,34 | -66 % | 0/10 | 30 | 95 % | 0 |
| Bestienzähmer | 376.761 | +18 % | 118.333 | +37 % | 18,01 | +39 % | 0/10 | 44,5 | 83.5 % | 0 |
| Geistfüchsin | 263.470 | -18 % | 36.937 | -57 % | 17,91 | +38 % | 0/10 | 7 | 99 % | 0 |
| Median 6 | 320.116 | | 86.351 | | 12,95 | | | | | |

### Sturmgipfel W13 (D) (Profil D, storm Welle 13)

| Klasse | Gruppe-Schaden/s | Abstand | Boss-Schaden/s | Abstand | erlitten %Leben/s | Abstand | Überleben | Zeit s | Boss-Leben übrig | tiefstes Leben % |
|---|---|---|---|---|---|---|---|---|---|---|
| Magier | 534 | -46 % | – | – | 1,96 | +52 % | 10/12 | 35 | – | 29 |
| Krieger | 1.231 | +24 % | – | – | 1,31 | +2 % | 12/12 | 16 | – | 79,5 |
| Waldläufer | 1.430 | +44 % | – | – | 0,73 | -43 % | 12/12 | 12 | – | 91 |
| Nekromant | 552 | -44 % | – | – | 1,12 | -13 % | 10/12 | 34 | – | 63 |
| Bestienzähmer | 1.287 | +30 % | – | – | 1,26 | -2 % | 12/12 | 14 | – | 84,5 |
| Geistfüchsin | 751 | -24 % | – | – | 1,60 | +25 % | 11/12 | 21,5 | – | 66,5 |
| Median 6 | 991 | | – | | 1,28 | | | | | |


## 3. Zusammenfassung der Abstände (Boss-Schaden/s bzw. Gruppe bei W13, in %, Band ±15)

| Klasse | Sturm W13 (Gruppe) | Sturm W30 (Boss) | Aeryx (Boss) | Wächter (Boss) | MIMO W30 (Boss) | MIMO W50 (Boss) | Bewertung |
|---|---|---|---|---|---|---|---|
| Magier | -11 | +10 | +3 | -8 | -24 | -41 | im Band bis Wächter; bei MIMO W30/W50 unter dem Band (Boss-Schaden) |
| Krieger | -7 | -20 | -18 | +9 | +4 | +55 | Sturm W30/Aeryx knapp unter Band, sonst im Band |
| Waldläufer | +35 | +56 | +67 | +148 | +65 | +113 | durchgehend weit über dem Band |
| Nekromant | +4 | -10 | -3 | -16 | -31 | -37 | im Band bis Wächter, MIMO deutlich darunter |
| Bestienzähmer | +20 | +19 | +14 | +8 | -4 | +37 | knapp über Band bei Sturmgipfel, sonst im Band; erleidet viel Schaden (W30 +126 %) |
| Geistfüchsin | -4 | -18 | -13 | -24 | +21 (Wert durch Frühtod verzerrt) | -57 | unter dem Band; erlittener Schaden +30 bis +160 % (Bot-Artefakt zum Teil) |

## 4. Wächter-Tabelle (Profil C, MIMO Welle 10, Seeds 777 / 4242, 6 Versuche je Seed)

| Klasse | besiegt gesamt | Seed 777 | Seed 4242 | Zeit s (Spanne) | Boss-Leben übrig bei Tod (Median) | 0.5 (10 Versuche) |
|---|---|---|---|---|---|---|
| Waldläufer | 10/12 | 4/6 | 6/6 | 10–20 | 26–46 % (2 Tode), Median 36 % | 7/10 |
| Bestienzähmer | 8/12 | 3/6 | 5/6 | 15–43 | 54–65 %, Median 63 % | 6/10 |
| Magier | 0/12 | 0/6 | 0/6 | 15–30 | 18–57 %, Median 44 % | 0/10 |
| Krieger | 0/12 | 0/6 | 0/6 | 13–21 | 30–65 %, Median 51 % | 0/10 |
| Nekromant | 0/12 | 0/6 | 0/6 | 16–28 | 19–69 %, Median 53 % | 0/10 |
| Geistfüchsin | 0/12 | 0/6 | 0/6 | 10–30 | 28–81 %, Median 70 % | 0/10 |

**Ergebnis: Die Aussage aus 0.5 gilt unverändert.** Waldläufer (83 %) und Bestienzähmer (67 %) schaffen den Wächter, Magier, Krieger, Nekromant und Geistfüchsin 0/12. Der Glutkern-Wert 75 (`js/data/talents.js:306`, 0.5) hat den Magier nicht verändert: Boss-Leben übrig bei Tod 44 % (0.5: 25–71 %), Boss-Schaden/s 6.143 liegt −8 % unter dem Median.

Warum das so ist (Handrechnung): Der Wächter hat 262.851 Leben (0.5-Befund a3). Alle Klassen sterben nach 15–30 s (erlitten 5–7 % Leben/s, Waldläufer 3,9 %). Zum Besiegen wären ≈ 13.000 Boss-Schaden/s nötig (262.851 ÷ 20 s). Nur der Waldläufer erreicht das (16.600), die übrigen liegen bei 5.000–7.300. Selbst wenn alle fünf Klassen auf das ±15-%-Band zum Median (6.688 → 5.700–7.700) rückten, bliebe der Wächter für sie unschaffbar; das ist keine Klassenfrage, sondern die Bosshärte gegen den Bot.

### Empfindlichkeit (nur Messung, Schaden-Multiplikator zur Laufzeit, Wächter, 10 Versuche je Zelle)

| Klasse | ×0,75 | ×1,0 (12) | ×1,5 | ×2,0 |
|---|---|---|---|---|
| Waldläufer | 5/10 | 10/12 | 8/10 | 9/10 |
| Bestienzähmer | 2/5 | 8/12 | 10/10 | 9/10 |
| Magier | 0/10 | 0/12 | 3/10 | 5/10 |
| Nekromant | 0/10 | 0/12 | 0/10 | 4/10 |
| Krieger | 0/10 | 0/12 | 1/10 | 4/10 |
| Geistfüchsin | 0/10 | 0/12 | 0/10 | 0/10 |

Lesart: Der Waldläufer verliert ab ×0,75 die Hälfte seiner Siege. Magier, Krieger, Nekromant brauchen etwa ×2 Schaden für eine ≈ 40–50-%-Chance. Die Geistfüchsin gewinnt auch mit ×2 nicht (erlitten steigt auf 9,8 %/s, Tod nach 11 s): hier bremst der Bot (Ausweichen) bzw. das niedrige Leben, nicht der Schaden.

Ohne Fähigkeiten (nur Grundangriff und Talente, Boss-Schaden/s MIMO W10): Waldläufer 13.054 (4/8 siegen trotzdem), Magier 6.434, Geistfüchsin 5.086, Nekromant 5.038, Krieger 4.271, Bestienzähmer 4.051. Der Waldläufer-Vorsprung kommt also fast vollständig aus Grundangriff und Talenten, nicht aus den gedrückten Fähigkeiten.

## 5. Ursachen und Hebel (alle Vorschläge, Handrechnung gekennzeichnet)

### 5.1 Waldläufer weit über dem Band (+35 bis +148 %)
- Ursache (Hypothese aus Messung plus Talentdaten, nicht einzeln zerlegt): Grundangriff 10 Schaden alle 0,2 s (`js/data/classes.js:83-84`) = 5 Schüsse/s gegenüber 2 (Magier 0,5 s) bzw. 1,5 (Krieger 0,65 s). Alle „jeder N. Normalangriff“-Talente (Sturmköcher alle 5., Meisterschuss alle 10., `js/data/talents.js` Treffsicherheit, Ebene 6) und Durchschlag +1 / Jagdmond (3 Pfeile je 60 %) feuern pro Schuss und werden dadurch 2,5× so oft ausgelöst; dazu Krit 35 % × 2,2 (`classes.js:77-78`). Nebenbei: Er hat die geringste Schaden× (8,8), der Vorsprung kommt also nicht aus dem Multiplikator.
- Hebel 1 (Vorschlag): `js/data/classes.js:83` Waldläufer `damage` 10 → 8 (×0,8). Handrechnung auf Basis der Empfindlichkeitsmessung (×0,75 → Wächter 5/10): Boss-Schaden/s Wächter 16.600 → ≈ 13.300, Aeryx 7.477 → ≈ 6.000 (+34 % statt +67 %), Sturm W30 7.734 → ≈ 6.200 (+25 % statt +56 %). Wächter dann ≈ 50–65 % statt 83 %. Im Band wäre er damit noch nicht (Medianverschiebung ≈ −3 %).
- Hebel 2 (Vorschlag, nicht gemessen): `every: 5` → `7` bei Sturmköcher, wenn Hebel 1 nicht genügt; Handrechnung: dieser Proc liefert 5 Pfeile × 60 % = 3 Basisschüsse je 5 Schuss ≈ +60 % Schuss-Schaden ohne Krit; bei 7 ≈ +43 %, also ≈ −10 % Gesamtschaden. Erst nach Messung übernehmen.
- Zielkonflikt: Wird nur der Waldläufer gesenkt, sinkt seine Wächter-Quote Richtung 0; dann schafft den Wächter im Bot keiner mehr. Das ist nur dann ein Problem, wenn echte Spieler ihn nicht mehr schaffen; die schafften ihn mit Schaden ×49–84 in 1–2 s (0.5 d). Empfehlung: Hebel 1 allein, Wächter-Leben unverändert.

### 5.2 Krieger (Sturm W30 −20 %, Aeryx −18 %)
- Ursache: Grundangriff 34 alle 0,65 s (`classes.js:55-56`) = 52 dps, niedrigster Wert nach Zähmer (43) und Nekromant (45) bei Nahkampfrisiko; erlittener Schaden Aeryx +189 % (0,46 gegen 0,16 %/s), Sturm W30 +53 %. Nahkämpfer stehen im Bot in der Angriffs-Fläche des Bosses.
- Hebel (Vorschlag): `js/data/classes.js:55` `damage` 34 → 38 (+12 %). Handrechnung (Schaden proportional): Sturm W30 3.988 → ≈ 4.460 (−10 % statt −20 %), Aeryx 3.668 → ≈ 4.100 (−8 % statt −18 %). Der Wächter-Befund bleibt 0/12.

### 5.3 Nekromant (MIMO W30 −31 %, W50 −37 %, Wächter −16 %)
- Ursache: Eigen-Grundangriff 18 alle 0,4 s (`classes.js:110-111`) = 45 dps; sein Schaden kommt aus Dienern (zählen in meiner Messung mit), die bei Gegnerzahl und Boss-Leben in MIMO nicht mehr mitkommen. Dafür erleidet er in MIMO W30 am wenigsten Schaden (−50 %) und hat die längste Kampfzeit (39,5 s): Diener tanken.
- Hebel (Vorschlag): `classes.js:110` `damage` 18 → 20 (+11 %); Handrechnung: wirkt auf Eigenschaden und (über `getDamageMultiplier`) nicht auf Diener, also nur ≈ +5 % Gesamtschaden. Besser als Zahlenhebel: Diener-Schaden/Anzahl in `js/data/summons.js` messen (nicht Teil dieses Auftrags). Mit Vorbehalt: nicht empfohlen, nur die Beobachtung festhalten.

### 5.4 Geistfüchsin (Wächter −24 %, W50 −57 %, erlittener Schaden bis +160 %)
- Ursache: größtenteils Bot-Schwäche (weicht nur Warnkreisen aus, keine Geschosse; 731 Leben bei Stufe 90). Auffällig: MIMO W30 stirbt sie in 5/10 Fällen früh (Zeit 18,5 s) bei „Boss-Leben 100 %“, also an den Gegnern vor dem Boss (erlitten 5,9 %/s gegenüber Median 2,6 %), nicht am Boss. Mögliches Muster Entfesselten-Explosion (`js/data/affixes.js`, `blast`), nicht geprüft.
- Hebel: Kein Zahlenhebel empfohlen; vor jedem Eingriff einen Spieltest mit echtem Ausweichen. Falls nötig (Vorschlag): `classes.js:161` `maxHp` 95 → 105 (+10 %). Handrechnung: Leben 731 → ≈ 790 (+8 %, Rüstungsanteil unverändert); erlittener Schaden/s sinkt relativ −7 %, Tod nach ≈ +8 % Zeit. Löst das Problem nicht (×2 Schaden gewinnt ebenfalls nicht), deshalb nur Notbehelf.

### 5.5 Bestienzähmer / Magier
- Bestienzähmer: Schaden im Band bis +19 % (Sturm W30), aber erlittener Schaden W30 +126 %, Wächter-Zeit 15–43 s mit starker Streuung (Zufall der Gefährten). Kein Eingriff, in 0.5 c2 schon festgehalten.
- Magier: Boss-Schaden im Band bis zum Wächter (−8 %), bei MIMO W30/W50 −24/−41 %; erlittener Schaden Sturm W13 +218 % (0,64 gegen 0,20 %/s, aber nur 0,6 % Leben/s absolut, bedeutungslos). Kein Eingriff; Glutkern 75 wirkt wie vorgesehen (Einzel +3 % am Aeryx).

## 6. Vergleich zu 0.5
- Wächter: gleiches Bild (Waldläufer 10/12 gegen 7/10, Bestienzähmer 8/12 gegen 6/10, übrige 0). Die höheren Quoten kommen aus der Stufen-Korrektur (kein Drift auf Stufe 92) und der größeren Versuchszahl, nicht aus Wertänderungen.
- Magier: Glutkern 75 vorhanden (`talents.js:306`), Boss-Leben übrig am Wächter 44 % (Median) wie vorher (25–71 %).
- Sturmgipfel W13 mit Profil D (Stufe 28): Waldläufer 12/12, Krieger 12/12, Bestienzähmer 12/12, Geistfüchsin 11/12, Magier 10/12, Nekromant 10/12; Magier und Nekromant brauchen 34–35 s (Waldläufer 12 s) und das Leben fällt auf 29 % bzw. 63 % (Median tiefstes Leben); gleiche Reihenfolge wie 0.5.
- Neu gegenüber 0.5: Schaden/s-Werte, MIMO W30/W50 (Profil E). Bei W50 stirbt in Profil E jede Klasse (0/10), Boss-Leben übrig 84–99 %, Zeit 7–44 s (Geistfüchsin 7 s, Magier 17 s, Krieger 15 s, Nekromant 30 s, Waldläufer 30,5 s, Bestienzähmer 44,5 s). Das passt zur Wand bei W50–60 aus 0.5 d und ist für Profil E (Stufe 150, MIMO +10, Gegenstandsstufe 60) kein klassenspezifischer Befund; echte Spieler lagen mit Welle 35–41 darunter.
- Ausreißer-Hinweis MIMO W30 Geistfüchsin: Boss-Schaden/s +21 % ist verzerrt (Boss lebt nur kurz im Median der wenigen Versuche, die ihn erreichen).

## 7. Offen / nicht geprüft
- Kein Hebel wurde mit der echten Änderung nachgemessen (nur Empfindlichkeit über Laufzeit-Multiplikator).
- Waldläufer-Ursache nicht auf einzelne Talente zerlegt (Hypothese oben).
- Diener-/Begleiter-Anteil nicht getrennt ausgewiesen.
---

# Teil 2 – Stufen, Endspiel-Beute, Prestige, Beobachtungspunkte (Teilbericht balance-analyst)


Es wurden KEINE Projektdateien und KEINE Werte im Spielcode geändert. Alle Zahlen sind Messungen oder Handrechnungen (gekennzeichnet), alle Änderungen sind Vorschläge – der Nutzer entscheidet.
Messskripte und Rohausgaben liegen in `C:\Users\malte\AppData\Local\Temp\claude\s\241149062654\scratchpad\s1-stufen\` (`mb3.js` Turm-Simulation, `mb4.js` Beute je Minute, `out-*.txt` Rohdaten, `fit*.js` Rechnung).

## Methode und Grenzen (gilt für Punkt 2)

- **Turm-Simulation (Messung, Bot):** Der Kampf-Bot aus 0.5 E läuft im echten Spiel (Edge headless, Ports 9700–10400). Eine „Ebene n“ ist Sturmgipfel-Welle 13 (= Anker, `js/data/worlds.js:105`), bei der `scalingFor` überschrieben wird auf Leben H(n) = 17,3·e^(0,02698·(n−1)), Schaden D(n) = 9,2·e^(0,01227·(n−1)), Budget 50 + 0,7(n−1) + 0,002(n−1)² (Formeln aus turm.md 6b). Boss-Ebene n = MIMO-Wächter mit Leben (2000 + 194(b−1))·H(10b) und Schaden D/1,25. Jede Ebene beginnt mit vollem Leben (kein Mitnehmen von Leben) → eher zu freundlich als echter Hardcore-Lauf.
- **Wand** = erste Ebene, an der der Bot stirbt oder 120–150 s nicht fertig wird (Mittel aus letzter geschaffter und erster verlorener Stufe im Raster 20–30–40–50–60–80–100–130–160–200 …). Einzelläufe, Bot-Rauschen etwa ±1 Rasterstufe.
- **Bot = Untergrenze.** Menschen-Vergleich (Messung + Spielerstände): Waldläufer 54 stirbt im Bot am MIMO-Boss Welle 20 (Boss-Leben ≈ 0,9 Mio.), der echte Spieler erreichte MIMO Welle 41 (Boss Welle 40 ≈ 10 Mio.). Waldläufer 28 schafft den Wächter (262.851), der Bot nicht (11 % Schaden). Menschenfaktor beim Boss-Leben deshalb **×3 bis ×10** (Spanne, Handrechnung aus zwei Stichproben).
- **Gegenprobe (Handrechnung):** Magier 154 – Turm-Boss-Wand Ebene ≈ 220 → Boss-Leben 38,7 Mio.; MIMO Welle 50 (Bot-Wand dort) → Boss-Leben ≈ 35 Mio. (4800 · (1+0,08·121) · 1,2 · 2,2 · 1,12^49), Schaden 103 gegen 114. Die Boss-Simulation passt also zur echten MIMO-Wand. Die **normalen Ebenen** hängen dagegen an Gegneranzahl und -mischung (Turm: höchstens 40 gleichzeitig, Sturmgipfel-Gegner) – dort sind die Wände nur grobe Anhaltswerte; in T7 mit den echten Turm-Gegnern neu messen.
- Armor-Konstante 22 (`js/data/config.js:56`): Schadensreduktion = Rüstung/(Rüstung+22). „eHP“ = Leben · (1 + Rüstung/22).

---

## Punkt 2 – Stufen-Wachstum und Turm-Kurve

### 2.1 Befund: Was wächst mit der Stufe wirklich?

Quellen: `js/data/progression.js:11-12`, `js/systems/progression.js:53-65`, `js/entities/player.js:106-119, 253-257`.

- Stufen-Bonus: +5 % Leben, +3 % Schaden, +0,4 Rüstung je Stufe; Trophäen (jeder Endboss-Sieg, auch Wiederholungen!) +4 % Leben / +3 % Schaden, ebenfalls ohne Grenze. Alle Werte additiv innerhalb des Fortschritts-Faktors, danach mal Ausrüstung/Talente.
- Messung (Magier 154, `-Flat`-Variante, Bot): der Fortschritts-Faktor ist nur ein Teil. Magier 154 hat Schaden ×84,1, davon Fortschritt (Stufe + 21 Trophäen) ×6,2 (Handrechnung: 1+0,03·153+0,03·21), der Rest Ausrüstung/Talente ≈ ×13,5. Das Leben (3040) besteht zu ≈ 75 % aus festem Ausrüstungsleben (Messung: Stufen-Bonus halbiert → Leben nur −10 %).
- Grenzwert je Stufe bei Stufe 154 (Handrechnung): +0,5 % Schaden, +0,13 % Leben, +0,17 % Rüstung. Von Stufe 154 auf 300: Schaden ×1,7, eHP ≈ ×1,2.
- **Ausrüstung dominiert, nicht die Stufe.** Gegenstandswerte sind gedeckelt (`js/data/items.js:20-28`: Schaden 60, Krit-Chance 20, Angriffstempo 35, Magie 75, Krit-Schaden 120 je Teil, Verbesserung +10 verdoppelt den Deckel, `itemGenerator.js:38-39`). MIMO-Teile erreichen den Schadens-Deckel ab Gegenstandsstufe ≈ 95 (Handrechnung: 4·(1+0,045(i−1))·2,8 = 60), Krit-Chance ab ≈ 58. Nur Leben/Rüstung/Mana wachsen bis Stufe 217–377 weiter.

### 2.2 Messung: Wand je Spielstand (Turm-Simulation)

Echte Stände (Prestige 0, Dateien aus `Ausgaben/`):

| Stand | Stufe | Schaden× | Leben | Rüstung (Red.) | eHP | Wand normale Ebene (Bot) | Wand Boss-Ebene (Bot) | Boss-Leben an der Wand | Schätzung Mensch (Boss-Ebene, ×3 … ×10) |
|---|---|---|---|---|---|---|---|---|---|
| Waldläufer 28 | 28 | 4,1 | 513 | 37 (63 %) | 1.390 | ≈ 115 (100 geschafft, 130 verloren) | ≈ 45 (40 ok, 50 tot) | ≈ 130 k | 70 … 100 |
| Waldläufer 54 | 54 | 12,0 | 887 | 52 (70 %) | 3.010 | ≈ 115 (100 ok, 130 tot) | ≈ 75 (70 ok, 80 tot) | ≈ 350 k | 100 … 140 |
| Magier 117 | 117 | 48,8 | 2.191 | 145 (87 %) | 16.800 | ≈ 330 (300 knapp, 400 tot) | ≈ 220 (200 ok in 127 s, 250 nicht) | ≈ 39 Mio. | > 250 |
| Magier 154 | 154 | 84,1 | 3.040 | 238 (92 %) | 36.400 | ≈ 440 (400 knapp, 500 tot) | ≈ 220 (200 ok in 40 s, 250 nicht) | ≈ 39 Mio. | > 250 |

Typischer Aeryx-Bezwinger (Profil C: Stufe 90, legendär +5, Gegenstandsstufe 30, 11 Trophäen, Seed 777):

| Klasse | Schaden× | Leben | Wand normal | Wand Boss | Mensch-Schätzung Boss (×3 … ×10) |
|---|---|---|---|---|---|
| Waldläufer | 8,8 | 913 | ≈ 115 | 50–60 | 80 … 120 |
| Bestienzähmer | 9,0 | 1.153 | ≈ 50 | 50–55 | 80 … 120 |
| Krieger | 9,0 | 1.526 | ≈ 70 | ≈ 35 | 60 … 90 |
| Nekromant | 11,6 | 772 | ≈ 80 | ≈ 35 | 60 … 90 |
| Magier | 11,6 | 652 | ≈ 90 | ≈ 35 | 60 … 90 |

Kalibrierung zum Wächter (Beschluss-Bezug a3): Turm-Boss Ebene 60 hat 252.379 Leben ≈ Wächter (262.851). Profil C: Waldläufer schafft Ebene 60 im Bot (1 von 2), Bestienzähmer/Krieger/Nekromant/Magier nicht – deckt sich mit der a3-Messung (Waldläufer 7/10, Bestienzähmer 6/10, Rest 0/10).

### 2.3 Messung: Stufen-Sweep bei fester Ausrüstung (Profil C-Teile, Seed 777)

Nur die Stufe ändert sich (Talente werden nach Stufe vergeben). Wand in Ebenen (Bot):

| Stufe | Waldläufer normal | Waldläufer Boss | Magier normal | Magier Boss | Schaden× / Leben (Waldläufer) |
|---|---|---|---|---|---|
| 30 | ≈ 70 | ≈ 40 | < 30 | < 20 | 4,8 / 576 |
| 60 | ≈ 90 | ≈ 45 | ≈ 50 | < 20 | 6,8 / 745 |
| 100 | ≈ 115 | ≈ 55 | ≈ 90 | ≈ 45 | 9,5 / 969 |
| 150 | ≈ 145 | ≈ 90 | ≈ 115 | ≈ 55 | 12,7 / 1.249 |
| 250 | ≈ 180 | ≈ 115 | ≈ 145 | ≈ 70 | 19,3 / 1.810 |

Ergebnisse:
- **Stufe 30 → 150 verschiebt die Boss-Wand beim Waldläufer von Ebene ≈ 40 auf ≈ 90 (Boss-Leben ≈ 130 k → 680 k, ×5; Handrechnung aus der Boss-Leben-Formel).** Das ist ein Faktor ≈ 2 in Ebenen, also innerhalb der 100 Ebenen. Die Kurve „funktioniert“ für Stufe 40 **und** Stufe 150 bei gleicher Ausrüstung.
- Das Boss-Leben an der Wand wächst etwa mit Stufe^1,2 (Waldläufer 30 → 250: ×11,6 bei Stufe ×8,3; Handrechnung).
- Der eigentliche Spalt ist die **Ausrüstung**: Profil C (L100) Boss-Wand 45–55 (≈ 150–210 k) gegen Magier 117/154 ≈ 220 (≈ 39 Mio.) = Faktor ≈ 200–260 im Boss-Leben. Stufen-Wachstum erklärt davon nur Faktor ≈ 2–3.
- Anpassung (Handrechnung, kleinste Quadrate über 12 Stände, R² = 0,76): Boss-Leben-Wand ≈ e^3,25 · eHP^0,78 · Schaden^1,27 (Schaden zählt stärker als Leben).

### 2.4 Zusatzbefund: Obere Stände sprengen die 100 Ebenen

- Magier 117/154 töten Turm-Boss 100 (936.500 Leben) in 1–3 s (Bot) und liegen mit der Wand bei Ebene ≈ 220 (Mensch > 250). Die 100 Ebenen sind für sie keine Herausforderung, Hardcore wäre bedeutungslos.
- Waldläufer 28/54 (Bot) scheitern an Boss 50 bzw. 80 – in der Menschen-Schätzung kommen sie aber bis ≈ 100–140. Auch ein Aeryx-Bezwinger (Profil C) schafft mit Menschenfaktor 3–10 etwa Boss 80–120, also **alle 100 Ebenen im oberen Bereich der Schätzung**. Heißt: Kurve ×250 ist eher zu flach als zu steil (Bot ist nur Untergrenze).
- Der Sturmgipfel ist keine Wand: Magier 154 schafft Sturmgipfel-Welle 300 in 35 s (Messung), Waldläufer/Magier im Turm-Test haben bei Ebene 100 nur zwischen 20 und 100 s je Ebene.

### 2.5 Varianten

**a) Nichts ändern, Turm-Kurve steiler.** Steigung s als Faktor auf beide Exponenten (s = 1 ist die Kurve aus 6b):

| s | Leben/Ebene | Schaden/Ebene | H(100) | D(100) | Boss 100 | Boss-Wand Waldläufer C (Bot / Mensch ×3) | Waldläufer 54 (Bot / Mensch ×3) | Magier 154 (Bot / Mensch ×3) |
|---|---|---|---|---|---|---|---|---|
| 1,0 (6b) | +2,7 % | +1,2 % | 250 | 31 | 0,94 Mio. | 50 / 80 | 70 / 100 | 220 / 250 |
| 1,5 | +4,1 % | +1,9 % | 951 | 57 | 3,6 Mio. | 30 / 50 | 50 / 70 | 150 / 170 |
| 2,0 | +5,5 % | +2,5 % | 3.615 | 104 | 13,5 Mio. | 20 / 40 | 30 / 50 | 110 / 130 |
| 2,5 | +7,0 % | +3,1 % | 13.743 | 192 | 51,5 Mio. | 20 / 30 | 30 / 40 | 90 / 110 |

- Vorteil: nur Zahlen in `js/data/tower.js`, kein Code. Nachteil: Eine Kurve kann nicht gleichzeitig die Stände von Boss-Wand 40 und 220 (Faktor 200+ im Boss-Leben) bedienen. s = 1,5 trifft die oberen Stände noch nicht (Wand 150 von 100), lässt aber typische Aeryx-Bezwinger schon bei Bereich 3–5 enden; s = 2,5 macht Ebene 100 für Magier 154 knapp, aber der Aeryx-Bezwinger sieht nur Bereich 2–3 (Bot). Das schneidet die Hälfte der Bereichs-Inhalte (Kunst, Bosse) für die Mehrheit ab.
- **Alternative zu a):** Kurve 6b für 1–100 behalten (oder der in turm.md erwähnte härtere Anker ×350 = +3,1 %/Ebene, H(100) = 350) und die **gleiche Formel über Ebene 100 hinaus laufen lassen** (Ebene 101–250, Boss-Rotation, vgl. V3 in 6l). Dann trifft der Magier 154 seine Wand bei ≈ 220 (Bot) bis > 250 (Mensch), die Aeryx-Bezwinger stoßen bei 40–100 an. Kosten: nur Boss-Rotation/Anzeige/Rangliste, keine neue Kunst.

**b) Stufen-Bonus ab Stufe X abflachen** (gemessen mit überschriebenem `hpMultiplier()`/`damageMultiplier()`, Bot am echten Stand; Zahlen vorher → nachher):

| Variante | Magier 154 Schaden× / Leben | Magier 117 Schaden× / Leben | Waldläufer 54 | MIMO-Wand Magier 154 (Bot) | MIMO-Wand Magier 117 (Bot) | Sturmgipfel | Boss-Wand Turm (Fit, Handrechnung) Mag. 154 / 117 |
|---|---|---|---|---|---|---|---|
| heute | 84,1 / 3040 | 48,8 / 2191 | 12,0 / 887 | Welle 50 (110 s) | Welle 45 (80 s), 50 nicht | Welle 300 in 35 s | 206 / 164 |
| ab 60: +1 % Leben, +0,5 % Schaden | 52,4 (−38 %) / 2739 (−10 %) | 34,9 (−28 %) / 2008 (−8 %) | unverändert (Stufe 54 < 60) | Welle 45 (61 s), 50 nicht | Welle 45 (118 s), 50 nicht | unverändert (Welle 300) | 183 / 148 |
| ab 100: +1 % / +0,5 % | 65,9 (−22 %) / 2867 (−6 %) | 44,6 (−9 %) / 2136 (−3 %) | unverändert | Welle 50 (124 s) | Welle 45 (68 s), 50 nicht | unverändert | 194 / 159 |

- Wirkung auf Bestandsspieler: Magier 154 −22 … −38 % Schaden und −6 … −10 % Leben, Magier 117 −9 … −28 % / −3 … −8 %; **Waldläufer 28/54 gar nicht** (beide unter Stufe 60). Die MIMO-Wand rutscht um 0–1 Rasterstufen (≈ 0–5 Wellen: ×0,62 Schaden ≙ ln(1/0,62)/ln(1,12) ≈ 4 Wellen, Handrechnung). Sturmgipfel bleibt Farm ohne Wand.
- Vorteil: bremst die weiteren Zuwächse der Stufe (+0,5 %/Stufe bei 154). Nachteil: nimmt Bestandsspielern spürbar Stärke (Schaden −38 %), trifft den Spalt Ausrüstung/Stufe nicht (der Spalt ist Faktor 200+, die Flachung bewirkt ×0,6), und es kostet Migration/Patchnotes/Vertrauen („Nerf“ nur zur Turm-Balance). **Nicht empfohlen.**

**c) Turm skaliert zusätzlich mit der Stufe** (Mindeststärke je Ebene ab Stufe Y). Formel-Vorschlag: Turm-Faktor f(L) = max(1, L/Y)^p auf Leben H und Boss-Leben, Schaden D mit f^(p/3). Gemessener Exponent p ≈ 1,2 (Boss-Leben-Wand gegen Stufe bei fester Ausrüstung); mit p = 0,6 wird die Stufen-Wirkung etwa halbiert:

| Stufe L | f bei Y = 60, p = 0,6 | f bei Y = 60, p = 1,2 |
|---|---|---|
| 40 | 1,00 | 1,00 |
| 100 | 1,36 | 1,85 |
| 150 | 1,73 | 3,10 |
| 250 | 2,38 | 6,00 |

- Vorteil: löst das Stufen-Wachstum im Turm, Ebene 1 bleibt für alle machbar. Nachteil: entwertet Stufen im Turm; löst das eigentliche Problem (Ausrüstung ≈ Faktor 200) **nicht**; Rangliste je Klasse wird von der Stufe verfälscht; Spieler können die Stufe nicht „verstecken“ (kein Zurücksetzen), aber Prestige-Stand (Stufe 1) wäre im Turm plötzlich leichter – schwer zu erklären. Zweiter Nachteil: Turm-Bosse geben Trophäen, falls nicht ausgeschlossen (s. u.), was ein dritter unbegrenzter Faktor wäre.

**d) Zusätzlich vorgeschlagen: Schwierigkeitsstufen statt Stufen-Skalierung.** Nach dem ersten Sieg über Ebene 100 öffnet sich „Stufe II“ mit festem Aufschlag auf H und D (z. B. H ×13, D ×3,3 = entspricht s = 2,0 bei Ebene 100; Boss-Leben ≈ ×14), eigene Bestebene/Rangliste, höhere Siegel (×1,5) und Gegenstandsstufe (+30). Fester Aufschlag, keine Stufenformel, bis zu 3 Stufen. Aufwand: ein Multiplikator-Feld in `tower.js`, Anzeige, eine Rangliste je Klasse und Stufe. (Alternative: V3 „Ewiger Turm“, s. o.; die Formel ist dieselbe Idee.)

### 2.6 Empfehlung Punkt 2

1. **Stufen-Bonus nicht ändern** (Variante b nicht bauen). Messung: Stufen-Wachstum ist beim Spielerstand kein Problem für die Turm-Kurve (Stufe 40 und 150 mit gleicher Ausrüstung liegen im selben Bereich), und der Eingriff trifft die Magier hart (−22 … −38 % Schaden) ohne den Spalt zu schließen.
2. **Turm nicht an die Stufe koppeln** (Variante c nicht bauen) – die Ausrüstung dominiert, und die Rangliste je Klasse bleibt so fair genug lokal.
3. **Kurve 6b für Ebene 1–100 behalten** (Ebene 1 = Sturmgipfel Welle 13, +2,7 %/Ebene), aber **die Formel darüber hinaus nutzen** (Stufe II oder Ebene 101+). Für das Ziel „Aeryx-Bezwinger kommt in Bereich 4–8, Magier 154 braucht > 100 Ebenen“ reicht eine Kurve nicht; Begründung: Spalt Boss-Leben 150 k … 39 Mio. bei gleichem Zugang.
4. **Messung wiederholen, sobald der Turm läuft (T7)**: Bot gegen echte Turm-Gegner, Ebenen-Ketten mit Leben-Mitnahme; Menschenfaktor an einem echten Spieltest festmachen (heute: ×3 … ×10 Spanne).
5. **Turm-Bosse dürfen keine Trophäen geben** (`bossReward.trophy`, `js/systems/enemySystem.js:371`): Jeder Boss-Sieg gäbe +4 % Leben / +3 % Schaden ohne Grenze – bei Magier 154 stecken so schon +63 % Schaden / +84 % Leben (21 Trophäen, Stand `progression.trophies`). Ebenso Erstsieg-Belohnungen nur einmal je Bereich.
6. **Ehrenlauf Steam 0.9 / Rangliste je Klasse:** lokal je Klasse mit der echten Figur ist als Fortschrittsanzeige sinnvoll („meine beste Ebene“). Für einen fairen Vergleich später ein **fester Ehrenlauf-Satz** (Stufe 100, definiertes Ausrüstungsprofil, z. B. Profil C: Boss-Wand 35–55, normal 50–115) – die Bot-Daten dieses Berichts eignen sich als Kalibrierung.

Entscheidungsfragen Punkt 2:
- A. Soll der Turm für die oberen Stände (Magier 117/154) eine Wand haben (Ebene 101+/Stufe II) oder genügt „macht Ebene 100 leicht, aber sicher“?
- B. Ehrenlauf: fester Ausrüstungssatz in 0.9 oder Rangliste je Klasse mit eigener Figur genügt?
- C. Anker ×250 oder ×350 (turm.md Teil C, Frage 6)? Die Messung spricht für „eher härter“ (Menschenfaktor).

---

## Punkt 3 – Endspiel-Beute: Sturmgipfel besser als MIMO

### 3.1 Befund (Nachrechnung mit Quelle)

| Größe | Sturmgipfel | MIMO | Quelle |
|---|---|---|---|
| Gegenstandsstufe der Drops | Welle + 14 | Welle + 18 | `js/systems/waves.js:66, 91`, `js/data/worlds.js:110, 137` |
| Seltenheits-Bonus | 0,8 (Legendär ×1,8, MIMO ×2,6) | 1,0 (Legendär ×2,0, MIMO ×3,0) | `worlds.js:110, 137`, `js/data/items.js:150`, `itemGenerator.js:139-147` |
| XP/Glüglü-Faktor | (1+0,04·(w−1))·3 | (1+0,04·(w−1))·4 | `data/waves.js:30`, `systems/waves.js:61, 90` |
| Drop-Raten je Gegner | gleich (Kategorie-Tabelle, nicht weltabhängig) | gleich | `items.js:138-148` |
| Gegner-Leben (normal) | Welle 123: ×41 | Welle 41: ×4.098 | `systems/waves.js:58-60`, `worlds.js:132` |

Bei gleicher Wellennummer ist MIMO also etwas besser (Gegenstandsstufe +4, Bonus 1,0 statt 0,8). Der Unterschied entsteht allein durch die erreichbare Wellennummer: Sturmgipfel wächst linear (+14 %/Welle) ohne Wand, MIMO exponentiell (+12 % **zusammengesetzt**, Wand bei Welle ≈ 50).

### 3.2 Messung: Beute je Minute (Magier 154 und 117, 180 s je Zeile, Bot, Einzelläufe)

| Gebiet / Welle | Magier 154: Kills/min | Items/min | Legendär/min | MIMO/min | mittlere Gegenstandsstufe | XP/min | Glüglü/min |
|---|---|---|---|---|---|---|---|
| MIMO 20 | 103 | 21,3 | 1,67 | 0 | 45 | 23.100 | 8.400 |
| MIMO 30 | 139 | 19,3 | 1,67 | 0 | 52 | 23.200 | 7.100 |
| MIMO 41 (Bestwelle) | 106 | 14,0 | 0,33 | 0 | 61 | 16.800 | 3.300 |
| MIMO 50 (Wand) | 50 | 5,3 | 0 | 0 | 69 | 12.600 | 5.800 |
| Sturmgipfel 60 | 356 | 50,3 | 2,0 | 0,33 | 80 | 83.100 | 21.300 |
| Sturmgipfel 100 | 561 | 80,3 | 2,7 | 0 | 118 | 172.000 | 37.100 |
| Sturmgipfel 123 (Bestwelle) | 639 | 96,7 | 2,3 | 0,33 | 140 | 225.900 | 45.200 |
| Sturmgipfel 200 | 722 | 102 | 2,0 | 0,67 | 216 | 385.000 | 81.900 |

Magier 117 gleiches Muster (MIMO 41: 6,7 Items/min, Gegenstandsstufe 60; Sturmgipfel 123: 97 Items/min, Gegenstandsstufe 140; MIMO 50: 0,7 Items/min). MIMO-Teile je Minute sind bei kleinen Zahlen Rauschen; Erwartungswert (Handrechnung aus den Kategorie-Gewichten, `items.js:140-147`): ≈ 0,25–0,4/min im Sturmgipfel gegen ≈ 0,05–0,1/min in MIMO 30.

Warum: In MIMO brauchen die Gegner exponentiell länger (Kills/min 5× weniger), die Gegenstandsstufe liegt 2,3× niedriger und das MIMO-Gebiet hat keine eigene Belohnung (anders als Aeryx: `rewards.bossBonus`, `worlds.js:110`). Der Wächter-Boss gibt nur die allgemeine Boss-Tabelle (3 Teile) plus den Erstsieg (`firstBoss`, `worlds.js:137`).

Zusatz: Gegenstandswerte sind gedeckelt (s. 2.1) – die hohe Gegenstandsstufe aus dem Sturmgipfel verbessert nur noch Leben/Rüstung/Mana (und den Verbesserungs-Deckel). Eine hohe Gegenstandsstufe ist trotzdem ein echter Anreiz, weil das feste Ausrüstungsleben bei Magier 154 ≈ 75 % des Lebens ausmacht (2.1).

### 3.3 Vorschlag (ohne Drop-Raten zu ändern)

| # | Maßnahme | alt → neu | Wirkung (Handrechnung, mit Messung) | Risiko |
|---|---|---|---|---|
| M1 | Gegenstandsstufe in MIMO an die Welle koppeln (neues Feld in den Welt-Daten, z. B. `itemLevelPerWave`) | Welle + 18 → 18 + 4·Welle (W20: 98, W30: 138, W41: 182, W50: 218) | MIMO-Wand-Wellen liefern Gegenstandsstufe wie Sturmgipfel Welle 170–200; Leben je MIMO-Teil ×2,5 (Handrechnung: Basis 12·(1+0,045(i−1))·2,8·1,2 = 146 bei 59 → 369 bei 182, vor Verbesserung) | Gleichmäßig ab Welle 1: dort 22 statt 19 – unbedenklich. Deckel der Werte bleiben. |
| M2 | Erstsieg-Prämie je Bosswelle (nicht Drop-Rate): erster Sieg über den Wächter auf Welle 20, 30, 40, 50 … = 1 MIMO-Teil (Klasse passend) + Glüglü | nur Welle 10 hat `firstBoss` → zusätzlich je 10 Wellen einmalig | Lohnt das Hocharbeiten an der Wand (Magier 154: Wand 50 = 5 Prämien), kein Farmen (einmalig je Welle) | braucht Speicherfeld (Migration) für erreichte Bosswellen; Beschluss „Drop-Raten unverändert“ bleibt gewahrt |
| M3 (optional) | XP/Glüglü an das Gegnerwachstum koppeln: `rewardMult` in MIMO × 1,06^(Welle−1) | W41: ×10,4 → ×113 | XP/min MIMO 41 ≈ 180.000 (heute 16.800) ≈ Sturmgipfel 100–123. Wirkt hauptsächlich auf XP (Stufenbonus bei 154 nur +0,5 % je Stufe) und Glüglü (Senke fehlt, 355.734 ungenutzt) – deshalb nur optional | Verschärft „zu viel Glüglü“ ohne Senken (V1 in turm.md 6l löst das Teil) |
| M4 | Sturmgipfel unverändert lassen | – | bleibt „Masse“: Kills/min, Materialien, Stufen | – |

### 3.4 Rollen mit dem Turm-Loot (turm.md 6f)

| Gebiet | Rolle | Gegenstandsstufe | Besonderes |
|---|---|---|---|
| Sturmgipfel | Masse: Materialien, XP, Glüglü, viele Teile zum Verbessern | Welle + 14 (ohne Wand, bis ≥ 200) | schnelle Kills (550–700/min) |
| MIMO | höchste Gegenstandsstufe je Beute, Wellen-Prämien (M1/M2) | 18 + 4·Welle (bis ≈ 220 an der Wand) | exponentielle Wand ≈ 50 |
| Turm | gezielt: Bereichs-Unikate und Affix-Gruppen, Turmsiegel → Händler (keine Zufallsbeute), Fortschritt Bereich 1–10 | 30 + Ebene (max. 130; Schadenswerte ab ≈ 95 am Deckel) | Hardcore mit Versuchen; keine Konkurrenz um Stückzahl |

Wichtig: Der Turm gibt keine **höhere** Gegenstandsstufe als MIMO/Sturmgipfel (130 gegen ≥ 140), dafür **einmalige** Passive und Siegel. Beim Turm gilt zusätzlich: Turm-Bosse geben keine Trophäen (Punkt 2.6/5) und die Erstsieg-Teile sind einmalig.

Entscheidungsfragen Punkt 3: M1 ja/nein (Faktor 4 oder 3?); M2 ja/nein; M3 ja/nein.

---

## Punkt 4 – Prestige

### 4.1 Befund im Code

Quellen: `js/data/prestige.js:12-47`, `js/systems/prestige.js:21-30`, `js/main.js:908-953`, `js/ui/prestigeMenu.js:75-116`.

| Punkt | Heute | Bewertung |
|---|---|---|
| Zugang | Stufe ≥ 100 | beide Magier-Stände hätten es lange gekonnt |
| Punkte je Prestige | 5 + (Stufe−100)/5 + höchste Welle/10 | Magier 154 (Welle 124): 5 + 10 + 12 = **27**; Magier 117 (Welle ≈ 100): 5 + 3 + 10 = **18** (Handrechnung) |
| Perks | 9 Perks, zusammen **78 Punkte** (Schaden max +50 %, Leben +50 %, Tempo +15 %, Krit +10 %, Abklingzeit −15 %, XP/Glüglü/Material je +50 %, Startkapital +3.000) | nach 3 Prestiges alles gekauft, danach nichts mehr außer Titel bei 1/3/5/10 |
| Verlust | Stufe 1, XP, Trophäen auf 0 (Boss-Siege bleiben als Zahl), Glüglü (auf Startkapital), Talentverteilung, normale/epische Items, **Wellenfortschritt aller Welten (Welten neu freischalten)** | Legendär/MIMO bleiben (Pflicht laut Projektregeln) |
| Anzeige | Listen „Verlierst/Behältst“ als Text, Punktezahl (`prestigeMenu.js:105-116`) | keine Zahlen zum Verlust (Schaden/Leben/Zeit), keine Vorschau auf Gewinn |

### 4.2 Warum Prestige 0 (Rechnung, Handrechnung auf Basis der Messwerte)

- Magier 154 vor Prestige: Fortschritts-Faktor Schaden ×6,2 (Stufe 154 + 21 Trophäen), Leben ×9,5. Nach Prestige: ×1,0 (Stufe 1, Trophäen 0) plus Perks (bei 27 Punkten höchstens Schaden +50 %, Leben +50 %) → **unmittelbar −76 % Schaden aus dem Fortschritts-Faktor** (6,2 → 1,5).
- Wieder erreichen: Stufe 100 braucht ≈ 1,19 Mio. XP, Stufe 154 ≈ 3,5 Mio. (Handrechnung, `xpBase 30 · Stufe^1,5`, `progression.js` Daten Zeile 8-9). Mit behaltener Ausrüstung (Magier 154: 83.000 XP/min bei Sturmgipfel Welle 60, 172.000 bei Welle 100) hängt der Wiederaufbau vor allem an der **Weltenfreischaltung** (alle Welten gesperrt, 6 Boss-Siege; Spieler brauchten dafür 46 min, Befund 0.5 a1) und der Aufwärtsarbeit: Schätzung **1–2 Stunden** bis Stufe 100 (Spanne, Handrechnung).
- Gewinn ist am Ende ≈ Verlust: Perks +50 % Schaden/+50 % Leben gegen die Trophäen (+63 % Schaden/+84 % Leben bei 21 Trophäen), die erst durch erneute Boss-Siege zurückkommen. Prestige ist also im besten Fall neutral, deshalb gibt es keinen Grund (alle vier Stände Prestige 0).
- Zusatzbefund: Die Trophäen verfallen beim Prestige, die Boss-Siege (`bossKills`) bleiben – daher könnte der Turm-Zugang („Aeryx besiegt“) aus `bossKills.aeryx` ohne Merker funktionieren (`main.js:925` Kommentar).

### 4.3 Wie löst V2 aus turm.md 6l das?

V2 (Turm bleibt, gibt +1 Prestige-Punkt je 20 beste Ebenen (max. +5) und +1 für Boss 10; neue Turm-Knoten: +1 Versuch, Aufladung −10 %, +5 % Siegel, je 3–5 Ränge):
- Gewinn: höchstens +6 Punkte je Prestige (+22 % gegen die 27 von Magier 154, +33 % gegen die 18 von Magier 117). Die Turm-Knoten sind Komfort (mehr Versuche, schnellere Aufladung), **keine Stärke** – ändern am Verlust (Faktor −76 % Schaden, 1–2 h Wiederaufbau) nichts.
- Pool: heutige 78 Punkte + z. B. 48 Turm-Punkte (4 Knoten · 4 Ränge · 3 Punkte, Annahme) = 126 → 5–6 Prestiges bis alles gekauft. Danach wieder Sackgasse.
- Mit dem Turm als echter Figur kommt ein **Konflikt**: Wer Prestige macht (Stufe 1), ist im Turm schwächer (Fortschritts-Faktor −76 %) – Turm-Spieler werden Prestige also meiden, bis der Turm abgeschlossen ist. V2 allein löst das Problem nicht.
- Fazit: V2 ist als Zusatz sinnvoll (Turm lohnt Prestige-Punkte), aber **kein Ersatz** für Maßnahmen am Grundsystem.

### 4.4 Vorschläge am Prestige-Grundsystem (nur Vorschlag, Bau in T6)

| # | Vorschlag | alt → neu | Begründung / Wirkung | Aufwand |
|---|---|---|---|---|
| P1 | Trophäen nicht verlieren, sondern teilweise behalten | Trophäen 0 → Hälfte bleibt (Magier 154: 10 statt 0; ≈ +30 % Schaden/+40 % Leben) | Der größte unbeachtete Verlust (+63 %/+84 %) entfällt zur Hälfte; Anreiz Boss-Wiederholungen bleibt | klein (`main.js:925`, Migration nicht nötig) |
| P2 | Weltenschlüssel (neuer Perk, 3 Ränge, je 3 Punkte): behält die freigeschalteten Welten (Rang 1 bis Eisreich, 2 bis Kristall, 3 bis Sturmgipfel) | alle Welten gesperrt → je Rang behalten | Halbiert den Wiederaufbau (46 min Freischaltung entfallen) | mittel (`keepUnlocked` gibt es, Perk + Anzeige) |
| P3 | Mehr Tiefe beim Perk-Pool: Ränge mit steigenden Kosten (z. B. Schaden/Leben 11–20 mit 2 Punkten) oder eine zweite Perk-Reihe ab Prestige 3 | 78 Punkte Deckel → ≈ 150–200 | verhindert die Sackgasse nach Prestige 3 | klein (nur Daten) |
| P4 | Anzeige mit Zahlen im Prestige-Fenster („Du verlierst: Schaden −X %, Leben −Y %, Trophäen N; Du bekommst: N Punkte“, grobe Wiederaufbau-Zeit) | nur Textlisten | wichtigster Hebel gegen Prestige „aus Versehen“ und „aus Unwissen“ | klein (`prestigeMenu.js`, `G.t`-Texte) |
| P5 | Meilensteine als Belohnung (Prestige 3: +1 Talentpunkt, Prestige 5: +1 Talentpunkt, Prestige 10: +2) | nur Titel | Talentpunkte sind bei 31 gedeckelt (`talents.js:1135`) – ein dauerhafter Zusatzpunkt ist ein spürbarer Grund | klein–mittel (Punktzahl in `talents.points`) |
| P6 | Turm-Knoten aus V2 mit **Stärke** statt nur Komfort (z. B. Rang: Startebene 11/21/31 nach bestandenem Bereich, +1 Rast-Heilung) | Komfort → Wirkung | gibt dem Turm einen Prestige-Sinn, ohne den Verlust zu ändern | mittel |

Empfehlung: P4 (Anzeige) + P1 + P3 + V2 mit P6. P2 und P5 als Option. Alles in T6.

Entscheidungsfragen Punkt 4: P1 (Hälfte, Drittel oder alle Trophäen?); P2 (Weltenschlüssel ja/nein); P5 (Talentpunkte als Prestige-Meilenstein ja/nein).

---

## Punkt 5 – Beobachtungspunkte aus 0.5 neu bewertet

| # | Stand heute (Code) | Bewertung (Quelle) | Empfehlung |
|---|---|---|---|
| c2 Tödliches Gespann (`bh_duo`) | `ofBasic: 2`, Radius 25, alle 4 Treffer (`js/data/talents.js:890-893`) | Messung dieser Sitzung (Profil C, Seed 777): Bestienzähmer hat den **niedrigsten** normalen Turm-Wandwert aller Klassen (≈ 50 gegen 70–115), Boss-Wand 50–55 ≈ Waldläufer. Kein Ausreißer nach oben. 0.5-Messung: Duo 1,37–1,42× gegen Köcher 1,9–3× | **Beobachten**, kein Eingriff |
| c3 Blutmond (`bleedLeech` 0,15) | 15 % des Blutungsschadens als Heilung, 3 Stapel (`talents.js:940`, Heilung `js/systems/enemyAI.js:565-568`) | Nicht gemessen (Bot wählt den Talentast nicht). Handrechnung: Heilung = 0,15 · Σ Blutungsschaden/s aller blutenden Gegner → wächst mit Schaden und Gegnerzahl (Turm: bis 40 gleichzeitig, kein Leben-Reset zwischen Ebenen). Bei Schaden ×50–80 plausibel zu stark | **Im Turm-Test (T7) messen**: Heilung/s gegen Max-Leben; Schwelle: > 10–15 % Leben/s dauerhaft → Deckel (z. B. höchstens 3 % Max-Leben/s) einbauen, vorher nicht |
| c4 Entfesselten-Explosion (`blast`: Radius 70, Verzögerung 1 s, Schaden 1) | `js/data/affixes.js:53` | Handrechnung für MIMO Welle 30: Gegnerschaden-Faktor ≈ 50 (e = 101: (1+0,075·101)·1,15·1,3·1,04^29), bei Waldläufer 54 (Rüstung 70 %) etwa 14–25 % Leben je Treffer (Annahme: Grundschaden 8–15); Magier 117/154 (Rüstung 87/92 %) < 3 %. Warnkreis 1 s, kein Todesfall in den Stand-Daten. Turm Ebene 100 ist MIMO Welle ≈ 17–20 (D 31) – dort kein Risiko | **Beobachten**; bei Spieltest MIMO 30+ (Waldläufer-Typ) nur dann Radius 60/Schaden 0,8 (Fläche ×0,73, Schaden ×0,8 → ×0,58) |
| Glutkern (`mf_emberCore`) | Explosion 90 Radius, 75 Schaden (`talents.js:303-306`, auf 75 gesenkt) | Messung 0.5: Einzelziel +21 % über dem Median (Zielband ±15 % um 6 Prozentpunkte überschritten), Gruppe −3 %. Im Turm kommen lange Boss-Kämpfe (936 k Leben); der Einzelziel-Bonus zählt dort stärker | **Beobachten**; falls T7 den Magier im Boss-Kampf auffällig vorn zeigt: 60 (laut 0.5-Messung nötig für das ±15-%-Band) |
| MIMO-Wächter 4800 (`mimoGuardian.hp`) | `js/data/enemies.js:584`, Welle 10 = 262.851 Leben | Bot Profil C (11 Trophäen): Waldläufer schafft Turm-Boss Ebene 60 (252.379, ≈ Wächter) 1 von 2 Mal, Bestienzähmer/Krieger/Nekromant/Magier nicht – deckt sich mit a3 (7/10, 6/10, 0/10). Echte Stände schaffen ihn. Durch den neuen MIMO-Zugang (Sturmgipfel Welle 30, `worlds.js:129`) kommen Spieler im Schnitt ≈ 9 Stufen stärker an (Handrechnung) | **Unverändert 4800**, beobachten. Turm-Boss Ebene 60 liegt auf dem Wächter-Niveau (passt zu 6b) |

---

## Gesamt-Entscheidungsliste

1. Obere Stände: Ebene 101+/Stufe II (Formel 6b weiterlaufen) – ja/nein? (2.6 A)
2. Anker ×250 oder ×350? (2.6 C)
3. Fester Ehrenlauf-Satz für Steam 0.9? (2.6 B)
4. MIMO: M1 (Gegenstandsstufe 18 + 4·Welle), M2 (Erstsieg-Prämien je Bosswelle), M3 (XP/Glüglü-Kopplung) – welche? (Punkt 3)
5. Prestige: P1 (Trophäen teilweise behalten), P2 (Weltenschlüssel), P4 (Anzeige mit Zahlen), P5 (Talentpunkte) – welche in T6? (Punkt 4)
6. Turm-Bosse ohne Trophäen und Erstsiege einmalig – ja (Empfehlung).