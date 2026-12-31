# Patch 0.12 „Waffen-Erwachen“ – Plan (Entwurf, Reserve N7)

Stand 01.01.2027 (Nachtschicht). **Nur Vorschlag.**
Beschluss des Nutzers vom 31.12.2026: „Ja, so einplanen“, nach der Klingentänzerin (0.11).
Grundlage: `docs/roadmap.md` Abschnitt 0.12 und `Ausgaben/waffen-erwachen/notizen.md`.

## 1. Was beschlossen ist (B)
- Es gibt drei Formen: **Grundform → Erwacht → Vollendet**. Jede Form geht wieder von +0 bis +10.
- +0 der neuen Form ist mindestens so stark wie +10 der alten. Ein Erwachen ist nie ein Rückschritt.
- Erwachen gelingt immer und kostet seltenes Material, zum Beispiel von Dungeon-Bossen.
- Seltenheit, Waffenboni, Sockel bzw. Runenstein, Name und Verkaufsschutz bleiben erhalten.
- Die reine Stärke wächst wenig. Dafür bekommt jede Form einen sichtbaren neuen Effekt am Grundangriff.
- **Optik:** größer und wilder. Die Trefferfläche ändert sich nur, wenn man es auch sieht (Lehre aus P2b). Die Seltenheitsfarben bleiben.
- **Umfang:** 8 Klassen × 3 Waffen × 2 Formen = 48 neue Formen. Turmwaffen und MIMO-Unikate bekommen zuerst gemeinsame Zusatzteile.
- Es braucht eine Formatänderung mit Migration.

## 2. Rechnung (Vorschlag, passt in die Regeln aus 0.9 P3b)
In P3b gilt +10 = +60 % (keine Verdopplung), dazu höchstens × 2 je Wert und abflachende Summen.
Vorschlag für den Stärkefaktor der Waffe, nur auf die Grundwerte und vor dem Abflachen:

| Form | +0 | +10 | Zuwachs je Form |
|---|---|---|---|
| Grundform | × 1,00 | × 1,60 | (heute) |
| Erwacht | × 1,60 | × 1,80 | +12,5 % |
| Vollendet | × 1,80 | × 2,00 (= Obergrenze) | +11 % |

- Die Stufen innerhalb einer neuen Form wachsen gleichmäßig: Erwacht +0,02 je Stufe, Vollendet +0,02 je Stufe.
- Die Erfolgschancen von +4 bis +10 bleiben wie heute. Das Material ist das Glück, das schon drinsteckt.
- **Folge:** Eine vollendete +10-Waffe ist nur 25 % stärker als eine heutige +10-Waffe.
  Der eigentliche Gewinn ist der Effekt am Grundangriff (Abschnitt 3).
  Der balance-analyst rechnet mit den Messprofilen Krieger 85 und Waldläufer 136 nach.

## 3. Effekt je Form (Vorschlag, je Klasse gleich gebaut, im Aussehen je Waffe verschieden)
- **Erwacht:** Nachhall. Jeder dritte Grundangriff schlägt 0,15 s später ein zweites Mal mit 25 % Schaden zu, gleiche Fläche.
  So zeigt die Spur genau die Fläche.
- **Vollendet:** Spur. Der Grundangriff hinterlässt 1,0 s eine Spur in der Klassenfarbe, die 10 % Schaden je 0,5 s macht.
  Höchstens 6 Spuren gleichzeitig, Object Pooling.
- Beide Effekte sind Bausteine aus `talentEffects` (nova/zone). Es entsteht kein zweites System.

## 4. Speichern (speicher-waechter)
- **Item:** neues Feld `form` (0, 1 oder 2). Fehlt das Feld, gilt 0. Die Migration setzt `form: 0` nicht ein, das Lesen nimmt 0 an.
- **Format:** `CURRENT_VERSION` + 1, mit Sicherung vor 0.12 (wie `pre09`).
  So kann eine ältere Version erwachte Items nie still als Grundform lesen und dann überschreiben.
- **Prüfungen:** Verkaufen, Zerlegen, Aufräumen, Transmog, Export und Import, Turmwaffen, Unikate.
  Ein erwachtes Legendär- oder MIMO-Item wird nie automatisch verkauft.

## 5. Etappen (Vorschlag)
| Etappe | Inhalt |
|---|---|
| E1 | Plan, Werte (balance-analyst), Material und Quelle, Formatänderung |
| E2 | Erwachen in Schmiede und Verbessern-Menü, Rückfrage, Speichern, Tests |
| E3 | Effekte Nachhall und Spur, Treffer gleich Spur, Leistung ≤ 12 ms |
| E4 | 48 Formen zeichnen (art-director, Kontaktbögen je Klasse), Turmwaffen und Unikate mit Zusatzteilen |
| E5 | Balance mit allen 8 Klassen, Patchnotes, Release |

## 6. Offene Fragen (Empfehlung zuerst)
1. **Stärke je Form** wie in Abschnitt 2 (Vollendet +10 = × 2,0, die P3b-Obergrenze)? *Empfehlung: ja.*
2. **Material:** neues Material „Sonnensplitter“ nur von Dungeon-Bossen (1–2 je Boss), Erwachen kostet 5, Vollenden 15? *Empfehlung: ja, Werte in E1 messen.*
3. **Effekte** Nachhall und Spur für alle Klassen gleich gebaut? *Empfehlung: ja, das Aussehen je Klasse eigen.*
