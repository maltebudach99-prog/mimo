# Klassenentwurf: Geistfüchsin „Mondschweif“

Status: **gesetzt** – Klasse 6 von 8, kommt in **Patch 0.5** als Stilprobe der Art-Direction (erste Klasse im neuen Stil).
Name beschlossen am 04.12.2026 (vorher Arbeitstitel „Neunschweif“; Dateiname bleibt, weil Roadmap und Plan darauf verweisen).
Englisch später (0.9): Spirit Fox „Moontail“. Interne ID **`foxspirit` – festgelegt 04.12.2026 (Etappe A2), nie mehr ändern** (steht schon im Spielcode: Waffen-Basistypen
`spiritFan` Geisterfächer, `bellStaff` Glöckchenstab, `foxMask` Fuchsmaske in `js/data/items.js`, `droppable: false`, bis die Klasse spielbar
ist; Symbole in `js/data/icons.js`). Anzeigename über `G.t()`. Für Etappe C: `magicDamage`/`mana` in `items.js` `stats[].classes` um
`foxspirit` ergänzen, sonst würfeln Glöckchenstab/Fuchsmaske „Schaden“ statt ihres Hauptwerts; `droppable: false` entfernen; Zeichnung
und Haltung in `equipmentLook.js` (`POSES`) anlegen.

Halb Mensch, halb Fuchs – ein neunschwänziges Fabelwesen aus ostasiatischen Sagen (Kitsune/Kumiho/Huli Jing, gemeinfrei).

> **Abgrenzung:** Inspiriert vom *Gefühl* zweier bekannter Figuren (wendige, betörende Fuchsmagierin / rohe Kraft eines
> Fuchsungeheuers), aber **nichts davon nachbauen**: keine zurückkehrende Kugel, kein Bezauber-Geschoss, keine drei kreisenden
> Fuchsfeuer als Fähigkeit, kein Dreifach-Sprint, keine dunkle Energiekugel aus dem Maul, kein roter Chakra-Mantel.
> Eigene Namen, eigene Optik (weiß/türkis/gold/karmesin). Fremde Namen nie in Code, Texten oder Patchnotes.
> Den Namen „Neunschweif“/„Ninetails“ nicht im Spiel verwenden (Nähe zu einem bekannten Pokémon).

## Rolle
Wendige Fernkampf-Zauberin und Täuscherin, die innerhalb einer Welle immer mächtiger wird.

## Kernmechanik „Schweife“
- Jede Welle startet mit **1 Schweif**. Treffer und Kills laden **Geistenergie**; ist die Leiste voll, wächst ein Schweif, bis **9**.
  Richtwert: in einer normalen Welle von 1 auf 9 in ca. 45–60 s (Werte als Daten, nach Messung einstellen).
- Jeder Schweif gibt einen kleinen Dauerbonus (Richtwert +2 % Schaden) und verstärkt einige Fähigkeiten (siehe Tabelle).
- **Geistkugel** verbraucht Schweife (stärker je mehr), das **Erwachen** verbraucht alle 9, danach bleiben 3.
- Kernentscheidung: jetzt Geistkugel zünden oder auf das Erwachen sparen?
- Anzahl an der Figur ablesbar (Schweife fächern sich auf), kleine Energieleiste nur in der Fähigkeitsleiste.

## Optik & Farben
- Schneeweißes bis silbernes Fell, Fuchsohren; die Schweife fächern sich mit wachsender Zahl hinter ihr auf.
- Akzente in Gold und Karmesinrot (Schreinstil), fließende Gewänder. Karmesin nur als kleiner Akzent (Kragen), nie als Effekt
  (Regel `docs/art-direction.md` 11.3).
- **Fuchsfeuer türkis `#5fe3f0`** – klar getrennt vom Violett des Nekromanten und vom Orange des Magiers (Orange = Gegnergefahr).
- Erwachen: größere Fuchsgestalt, alle Schweife lodern türkis, goldene Zeichen am Boden.

## Im Spiel (Draufsicht, siehe `docs/art-direction.md` 12.1 – Figur freigegeben 04.12.2026, Runde 3)
- Von oben gut lesbar: große aufrechte Spitzohren mit rosa Innenseite, weißer Kopf mit goldener Stirnmarke, karmesinroter
  Kragen mit Goldrand, zwei türkise Fuchsfeuer an den Händen, weiße Blütenblatt-Schweife mit türkisen Spitzen.
- Trefferfläche bleibt Radius 16; Schweife und Erwachen sind nur Optik.
- ✔ Erledigt in C Teil 2: Erwachen mit schlankem Rumpf (Taille), Kopf × 1,32 und lodernden Schweifen – Tropfen-Befund behoben
  (art-director, `Ausgaben/0.5-c2-figur-1zu1.png`).
- Schweife schwingen beim Laufen nach; ein neuer Schweif fächert sich mit kleiner Animation auf.
- Ab 7 Schweifen leichter Schein an den Schweifspitzen (Funken-Partikel erst mit Etappe C), bei 9 ein goldener Zeichenkreis am Boden (Erwachen bereit).
- Türkiser Lichtschein am Boden – in dunklen Welten ist sie Lichtquelle.
- Eigene Effekte durchsichtig und unter den Gegnern (Regel aus 0.4), Gefahren der Gegner bleiben immer sichtbar.

## Fähigkeiten (alle 8 beschlossen 04.12.2026)
Werte sind Richtwerte für den ersten Bau; Feinwerte per Messung (±15 % zu den anderen Klassen). Anordnung auf Plätze/Tasten
nach dem bestehenden Schema der anderen Klassen (`docs/technik.md` Abschnitt 5) – Erwachen als Klassen-Ultimativ.

| Fähigkeit | Wirkung | Schweif-Bezug | Abklingzeit | Baustein |
|---|---|---|---|---|
| **Grundangriff: Geistfunke** | türkis-weißes Flammengeschoss | je Schweif +6 % Chance auf ein kleines zielsuchendes Fuchsfeuer zusätzlich | – | vorhanden (Geschoss, Zielsuche) |
| **Fuchsfährte** | kurzer Sprint (ca. 1,2 s, +60 % Tempo), hinterlässt eine türkis brennende Spur (3 s, Schaden über Zeit „Geistbrand“) | Spur +0,2 s je Schweif | ca. 8 s | vorhanden (Tempo, Bodenfläche) |
| **Schweifpeitsche** | die Schweife schlagen im Halbkreis vor ihr, Schaden + Rückstoß | Schläge = 1 + Schweife ÷ 3 (1–4) | ca. 6 s | vorhanden (Kegel, Rückstoß) |
| **Fuchsgebrüll** | türkise Schockwelle im Kegel, Schaden + 1 s betäubt (Bosse/Mini-Bosse nur 2 s verlangsamt); bricht Schilde der Elite-Varianten doppelt schnell | Reichweite +4 % je Schweif | ca. 12 s | vorhanden (Kegel, Betäubung) |
| **Geistglut** | 6 s brennende Aura um sie; heilt leicht je brennendem Gegner (gedeckelt) – ersetzt die Heilung des gestrichenen „Seelenhauch“ | Radius +5 % je Schweif; ab 7 Schweifen sichtbar kreisende Glutfunken (nur Optik) | ca. 15 s | vorhanden (Aura) |
| **Mondbann** | Mondlichtkreis an der Zielstelle (4 s); Gegner darin sind **verwirrt** (2,5 s) und greifen den nächsten Gegner an; Elite/Mini-Bosse kürzer, Bosse nur verlangsamt; verwirrte Heiler-Varianten heilen nicht | Dauer +0,1 s je Schweif | ca. 18 s | **neu: Verwirrung** |
| **Geistkugel** | die Schweife bündeln türkis-weiße Energie (1,2 s aufladen, dabei langsamer), dann große langsame Kugel mit Explosion | verbraucht bis zu 4 Schweife, je Schweif +35 % Schaden; mit 0 verbrauchten Schweifen schwach | ca. 20 s | neu: Aufladen (klein, wiederverwendbar) |
| **Ultimativ: Neunschwanz-Erwachen** | nur bei 9 Schweifen; ca. 8 s große Fuchsgestalt: +25 % Tempo, Geistfunke wird zur Fuchsfeuer-Salve, Abklingzeiten −50 %, Peitsche immer 4 Schläge; Anime-Porträt-Einblendung (ca. 0,5 s, abschaltbar) | verbraucht 9, danach bleiben 3 | durch Schweife begrenzt | **neu: Verwandlung** gemeinsam mit „Bestienform“ des Bestienzähmers |

**Gestrichen als Fähigkeit (werden Talente):** Trugbild (Illusion/Köder) → Baum Täuschung; Irrlichterkreis → Baum Fuchsfeuer;
Geisterschritt → durch Fuchsfährte ersetzt; Seelenhauch → Heilung steckt in Geistglut.

**Bau-Reihenfolge (Plan 0.5, Etappe C):**
- Teil 1 (ohne neue Bausteine): Geistfunke, Schweif-Mechanik, Fuchsfährte, Schweifpeitsche, Fuchsgebrüll, Geistglut.
- Teil 2 (neue Bausteine): Mondbann (Verwirrung), Geistkugel (Aufladen), Neunschwanz-Erwachen (Verwandlung).

**Beschluss 04.12.2026:** Das Erwachen ist die Grund-Ultimative der Klasse auf Platz 5/G (nur bei 9 Schweifen auslösbar). Die drei
Ultimativ-Talente (4. Wahl auf Ebene 6) sind **Varianten des Erwachens**, keine eigenen Fähigkeiten. Geistglut-Heilung gedeckelt auf 1,0 %.

## Talentbäume (Format aus Patch 0.2, Ultimative als 4. Wahl auf Ebene 6 wie seit 0.4)
- **Fuchsfeuer:** Geistfunke, Geistbrand, Geistglut, Fuchsfährte; Talent-Fähigkeit „Irrlichterkreis“ (Flammenring dehnt sich aus).
  Ultimativ-Vorschlag: „Irrlichtsturm“.
- **Täuschung:** Mondbann, Verwirrung länger/stärker, Ausweichen nach Fuchsfährte; Talent-Fähigkeit „Trugbild“ (Illusion lockt
  Gegner an und explodiert, neuer Baustein Köder). Ultimativ-Vorschlag: „Tausend Trugbilder“.
- **Erwachen:** Schweife schneller sammeln, Geistkugel, Schweifpeitsche/Fuchsgebrüll, Erwachen länger/stärker, beim Erwachen
  bleiben mehr Schweife. Ultimativ-Vorschlag: „Mondfinsternis“.
- Umfang wie die anderen Klassen (ca. 45–47 Talente), Katalog vor dem Bau dem Nutzer als Liste zeigen.

## Offene Punkte
- Namen der Ultimative-Talente.
- ✔ Interne ID `foxspirit` festgelegt (04.12.2026, Etappe A2) – nie mehr ändern.
