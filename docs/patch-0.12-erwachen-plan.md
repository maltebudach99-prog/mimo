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
- **Umfang:** im Beschluss stehen 8 Klassen × 3 Waffen × 2 Formen = 48. **Nachgezählt in `items.js` sind es 52:** Krieger und Magier haben je vier Waffentypen, heute sind es 23, mit der Klingentänzerin 26, mal zwei Formen. Turmwaffen und MIMO-Unikate bekommen zuerst gemeinsame Zusatzteile.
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
- **Erwacht:** Echo (Arbeitsname; „Nachhall“ ist in 0.11 als Talent vorgesehen). Jeder dritte Grundangriff schlägt 0,15 s später ein zweites Mal mit 25 % Schaden zu, gleiche Fläche.
  So zeigt die Spur genau die Fläche.
- **Vollendet:** Spur. Der Grundangriff hinterlässt 1,0 s eine Spur in der Klassenfarbe, die 5 % Schaden je 0,5 s macht (erster Ansatz war 10 %, siehe Rechnung).
  Höchstens 6 Spuren gleichzeitig, Object Pooling.
- **Was das an Schaden bringt (gerechnet, ein Ziel, das stehen bleibt):** Echo ein Drittel × 25 % = **+8 %**. Mit dem ersten Ansatz brächte die Spur je Hieb 2 Ticks × 10 % = **+20 %**, aber nur solange höchstens 6 Spuren liegen;
  bei sehr hohem Tempo (12 Hiebe je Sekunde) sinkt sie auf etwa +10 %. Zusammen mit der Stärke (× 1,25) ist eine vollendete Waffe damit rund **× 1,6** so stark wie heute +10.
  Das ist für „wenig zusätzliche Stärke“ zu viel. Vorschlag: Die Spur macht 5 % je Tick (+10 %), dann sind es rund × 1,48, und der größte Teil davon ist sichtbar.
- Beide Effekte sind `noProc`: Sie lösen keine Talente aus, geben keinen Glauben und keine Kombopunkte.
- Beide Effekte sind Bausteine aus `talentEffects` (nova/zone). Es entsteht kein zweites System.

### 3.1 Aussehen je Waffe (Vorschlag; Trefferfläche bleibt überall gleich)
Regel: **Erwacht** ändert die Form der Waffe, **Vollendet** löst zusätzlich Teile, die um sie schweben. Seltenheitsfarbe nur an Kante und Schein, der Effekt trägt die Klassenfarbe. Nichts in Rot oder Orange.
| Klasse | Waffe | Erwacht | Vollendet | Echo / Spur |
|---|---|---|---|---|
| Krieger | Schwert | breite Klinge mit Kerbe | gespaltene Doppelspitze | zweite Schnittlinie / Kerbe im Boden |
| | Axt | zweites Blatt hinten | Blätter schweben am Stiel | Gegenschwung / Spalt |
| | Zweihänder | gezackte Schneide | Klinge aus drei Platten | schwerer Nachschlag / lange Kerbe |
| | Streitkolben | Kopf mit Dornen | Kopf aus schwebenden Blöcken | Nachbeben / Risse im Kreis |
| Waldläufer | Bogen | Arme wie Geweih | zwei Sehnen | zweiter, blasser Pfeil / Blätterspur |
| | Langbogen | lange Blattklingen an den Enden | Ranken, die mitschwingen | wie Bogen / schmale Rankenspur |
| | Armbrust | doppelte Arme | Bolzen schweben bereit | Nachzügler-Bolzen / Splitterspur |
| Magier | Stab | Kristallkrone | Krone kreist frei | Funke folgt / Runenspur |
| | Zauberstab | gedrehter Schaft | drei kreisende Splitter | Funke folgt / dünne Runenspur |
| | Kristallkugel | Ring um die Kugel | zwei gegenläufige Ringe | Lichtring / Kreis am Einschlag |
| | Zauberbuch | aufgeschlagen mit Zacken | Seiten fliegen mit | Seite folgt / Schriftzeichen am Boden |
| Nekromant | Schattenklinge | Haken an der Rückseite | zweite Geisterklinge | Geisterschnitt / Schattenfetzen |
| | Knochenstab | Rippenkranz | schwebende Wirbel | Knochensplitter / Knochenstaub |
| | Schädel | Hörner | Kiefer löst sich, Seelen kreisen | Seele folgt / Nebel |
| Bestienzähmer | Peitsche | Dornen am Riemen | drei Enden | Rückschnalzen / Kratzspur |
| | Speer | breite Blattspitze mit Federn | zwei Nebenspitzen | zweiter Stich / Krallenspur |
| | Horn | gewundenes Horn | zweites Horn | zweiter Ton / Schallbogen |
| Geistfüchsin | Geisterfächer | sieben Rippen mit Spitzen | Blätter lösen sich | Fuchsfeuer folgt / Glutspur in Türkis |
| | Glöckchenstab | drei Glöckchen | Glöckchen kreisen | zweiter Klang / Ring |
| | Fuchsmaske | größere Ohren, Bänder | zweite Maske schwebt | Fuchsfeuer folgt / Pfotenabdrücke |
| Paladin | Sonnenhammer | Sonnenzacken am Kopf | schwebender Strahlenkranz | Lichtsplitter / helle Einschlagstelle |
| | Lichtflegel | größere Dornenkugel | zweite Kugel | zweiter Schwung / Lichtbogen |
| | Flügellanze | Flügel an der Spitze | Federn schweben mit | zweiter Stoß / schmaler Lichtstreifen |
| Klingentänzerin | Wellenklinge | Welle im Klingenrücken | Wasser umfließt die Klinge | zweite Welle / Wasserbogen |
| | Zwillingsklingen | breitere Klauenform | beide durch ein Wasserband verbunden | Kreuzwelle / zwei Bögen |
| | Flutgleve | doppelte Rückenwelle | Klinge aus drei Wellen | Nachwelle / breiter Wasserbogen |

**Gemeinsame Zusatzteile** für Turmwaffen und MIMO-Unikate: Erwacht = zwei Kantenstücke und ein Edelstein in der Farbe des Turm-Bereichs, Vollendet = dazu ein Kranz aus vier schwebenden Splittern.
Sie werden an den Ankern gezeichnet, die jede Waffe schon hat (Griff, Spitze). So genügt eine Zeichnung für alle 80 Turmwaffen.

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
| E3 | Effekte Echo und Spur, Treffer gleich Spur, Leistung ≤ 12 ms |
| E4 | 48 bis 52 Formen zeichnen (je nach Frage 4) (art-director, Kontaktbögen je Klasse), Turmwaffen und Unikate mit Zusatzteilen |
| E5 | Balance mit allen 8 Klassen, Patchnotes, Release |

## 6. Offene Fragen (Empfehlung zuerst)
1. **Stärke je Form** wie in Abschnitt 2 (Vollendet +10 = × 2,0, die P3b-Obergrenze)? *Empfehlung: ja.*
2. **Material:** neues Material „Sonnensplitter“ nur von Dungeon-Bossen (1–2 je Boss), Erwachen kostet 5, Vollenden 15? *Empfehlung: ja, Werte in E1 messen.*
3. **Effekte** Echo und Spur (5 % je Tick) für alle Klassen gleich gebaut? *Empfehlung: ja, das Aussehen je Klasse eigen.*
4. **52 statt 48 Formen** zeichnen oder bei Krieger und Magier die vierte Waffe zuerst nur mit Zusatzteilen versehen? *Empfehlung: erst Zusatzteile, eigene Formen in einem späteren kleinen Patch.*
