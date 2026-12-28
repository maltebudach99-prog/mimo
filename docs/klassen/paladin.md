# Klassenentwurf: Paladin – „Sonnenwächter“

Status: **in Arbeit** – Klasse 7 von 8, Patch **0.9** (Beschluss 28.12.2026), Bauplan `docs/patch-0.9-paladin-plan.md`.
Gewählte Variante: **A „Sonnenwächter“** (Beschützer). Alternative B „Lichtrichter“ (Zweihänder, offensiv) verworfen, weil der Krieger schon der offensive Nahkämpfer ist.

## Festgelegt (28.12.2026, nicht mehr ändern)
- ID `paladin`, Name „Paladin“, Beiname „Sonnenwächter“. Nahkämpfer und Beschützer: hält viel aus, heilt sich selbst, bestraft Gegner mit Licht.
- Waffen: **Sonnenhammer**, **Lichtflegel**, **Flügellanze**.
- Talentbäume: **Schutz**, **Gnade**, **Sonnenfinsternis** („Vergeltung“ entfällt). Alle Talente laut
  `Ausgaben/0.9-paladin/talente-vorschlag.md` (lokal) sind bestätigt, nur die Zahlen sind Startwerte; die Talente stehen im Bauplan.

## Kernmechanik „Glaube“ (0–100)
- Ausgeteilte **und** eingesteckte Treffer laden Glaube auf.
- Fähigkeiten verbrauchen Glaube für Heilung, Schild oder Lichtangriffe.
- Bei 100 kann der **Heilige Zorn** ausgelöst werden (einige Sekunden verstärkt; Werte im Bauplan).
- Kernentscheidung: Glaube jetzt zum Überleben ausgeben oder für den Zorn sparen?
- Anzeige: schmaler, sich füllender Ring unter der Figur, ohne Sonnenzeichen (darf nicht wie die Weihe aussehen).

## Fähigkeiten (8)
| Fähigkeit | Wirkung |
|---|---|
| Grundangriff: Lichthieb | Nahkampfschlag, jeder 3. Treffer sendet eine kleine Lichtwelle |
| Schildstoß | kurzer Vorstoß mit dem Schild, stößt Gegner weg und betäubt sie |
| Weihe | geweihter Boden: heilt dich, schadet Gegnern darin |
| Richtspruch | Lichthammer schlägt an der Zielposition vom Himmel ein |
| Gelöbnis | Schutzschild, der Schaden abfängt (kostet Glaube) |
| Sonnenkreis | Lichtwelle um dich, blendet und verlangsamt |
| Strahl der Gnade | Lichtstrahl aus der Waffe, jeder Treffer heilt dich ein wenig |
| Ultimativ: Himmelsurteil | Flügel aus Licht, Lichtsäulen regnen auf alle Gegner; Porträt-Einblendung |

## Dunkler Weg (hängt nur an den Punkten im Baum Sonnenfinsternis)
| Punkte | Stufe | Wirkung |
|---|---|---|
| 0–5 | Sonnenwächter | nichts |
| 6–17 | Zwielicht | Richtspruch, Sonnenkreis, Strahl der Gnade: +15 % Schaden, kosten je 3 % des aktuellen Lebens; −15 % erhaltene Heilung |
| 18 | Sonnenfinsternis | dieselben Fähigkeiten: +30 % Schaden, 6 % des aktuellen Lebens; −30 % erhaltene Heilung |

- Keine eigene Auswahl: Das Aussehen folgt den Talentpunkten. Mischen mit den anderen Bäumen bleibt erlaubt.
- Talente zurücksetzen macht ihn wieder hell.
- Der Lebenspreis ersetzt bei diesen drei Fähigkeiten den Glauben (Glaube bleibt für Gelöbnis und Zorn).
  Er wird vom **aktuellen** Leben berechnet, kann also nie töten, und zählt **nicht** als Treffer (kein Glaube, keine „hurt“-Auslöser).
- Abgrenzung: kein Lebensraub (Nekromant), keine Berserkerwut/Dornen/Parade/Bollwerk (Krieger).

## Optik & Farben (Draufsicht, `docs/art-direction.md`)
- Helle Rüstung in **Weiß, Silber, Himmelblau**, warmweißes Licht. **Gold nur bei legendärer Ausrüstung**, MIMO **türkis-weiß**.
- Flügel-Schulterpanzer, großer runder Schild (linke Hand), Waffe in der rechten Hand – die Hand umfasst bei allen drei Waffen den Griff.
- Helm von oben mit blauem Kamm, Umhang mit blauer Borte; im Stand kurz, schwingt beim Laufen nach.
- Sonnenhammer: deutlich sichtbarer Stiel, Kopf als Sonnenscheibe mit spitzen Strahlen (kein Zahnrad).
  Lichtflegel: Kugel mit stumpfen Zacken an Kette. Flügellanze: lang und schlank.
- Waffe höchstens 2,3 × Radius, Trefferkreis so groß wie bei den anderen Klassen.
- Dunkler Weg: **Schwarzstahl mit silberweißem Rand** (der helle Rand ist Pflicht, sonst verschwindet er auf dunklen Böden).
- Verboten: Violett (Nekromant, Episch), Rot/Orange (Gefahr, Gegner), Eisblau (Gegner „Todesritter“).
- „Getroffen“ und „Besiegt“ klar anders als „Stehen“ (Besiegt: Figur kippt, Schild und Waffe liegen daneben).

## Vorlagen
KI-Bilder in `Ausgaben/0.9-paladin/bilder/` (lokal) sind nur Vorlage – nie ins Spiel oder Repository.
Hauptvorlage `01-hauptvorlage-final.webp`, dunkler Weg `15` und `16`, Bauhinweise in `Ausgaben/0.9-paladin/notizen.md`.
