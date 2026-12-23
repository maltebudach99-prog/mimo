# Plan 0.7 – Neuer Look (Visual-Overhaul, nur Desktop-Version)

Stand: 23.12.2026, Entwurf. **Noch nichts davon ist gebaut.** Arbeitsbranch `patch/0.7` (abgezweigt von `patch/0.6`), daneben
Desktop-Hotfixes `patch/0.6.Z` (Ablauf `CLAUDE.md` und `docs/technik.md` Abschnitt 10 „Desktop-Hotfix“). Veröffentlicht wird nur auf
„Patch hochladen“ + „Ja“.

Beiträge: art-director (Etappen, Abnahme-Kriterien, offene Punkte, Branchenblick), boss-designer (Hauptwelt-Bosse),
speicher-waechter (Formatregel). Verbindlich ist `docs/art-direction.md` (unten „AD n“ = Abschnitt n). Vorlagen:
`docs/figuren-optik-0.7.md`, `docs/welten-optik-0.7.md`, `docs/menue-optik-0.7.md`.

## Was in 0.7 gehört
1. **Figuren:** die 6 Klassen mit eigener Silhouette (Magier zuerst), Titelfiguren, Begleiter.
2. **Gegner und Effekte:** normale Gegner, Mini-Bosse, Entfesselte, Kampfeffekte der Klassen, Item-Drops und Lichtsäulen.
3. **Welten samt Bossen:** die 7 Hauptwelten nach den Steckbriefen, jede zusammen mit ihrem Boss (Boss-Regeln `docs/turm.md` 6e, Bausteine aus T4).
4. **Menüs:** gemeinsamer Rahmen, Knöpfe, Menüleiste, danach alle Menüs, Titelbildschirm und Kampfanzeige.
5. **Musik:** Musiksystem (heute gibt es keines), Melodie, Boss-Musik je Phase, Dröhnen der Turm-Kulisse.
6. **Kleinkram aus der Roadmap**, jeweils in der passenden Etappe: MIMO-Ring ohne Orange, Material-Symbole, Markierung der
   Schattendiener, eingefrorene Gegner im Eisreich, Eisring gegen Verbündeten-Ring, Weltkarten-Hinweis „MIMO je Welle steiler“.

**Nicht in 0.7:** Steam (Integration, Shopseite, Titel, Code-Signatur, KI-Angabe – frühestens 2027, der Nutzer sagt Bescheid).
Prestige-Ausbau P3, V2 und P6: „später, noch offen“ (Roadmap).

## Regeln für jede Etappe
- **Klein und einzeln spielbar:** Nach jeder Etappe ist das Spiel vollständig spielbar. Was noch nicht dran ist, bleibt im alten Look.
- **Erst Entwurf, dann Bau:** Bei Figuren, Welten und Menüs zuerst ein Entwurf als Bild und das OK des Nutzers.
- **Bilder zum Abnehmen** (nach `Ausgaben/0.7-…/`, nie hochladen): Vorher/Nachher, 1:1-Ausschnitte im Spielbild, Kontaktbogen 16:9
  ≥ 960×540. Ich öffne jedes Bild selbst, bevor ich berichte. Figuren: 8 Blickrichtungen, Laufen/Angriff, heller und dunkler Boden,
  80 Gegner, Silhouettentest (alle 6 einfarbig nebeneinander).
- **Nur per Code gezeichnet:** KI-Bilder sind nur Vorlage und kommen nie ins Spiel oder Repository (sie liegen nur in `Ausgaben/`).
- **Trefferflächen und Balance bleiben gleich:** Radien, Werte, IDs, Leben, Schaden und Belohnungen unverändert. Tests
  `balance`, `classes`, `enemies` und `game` grün. Bei Bossen kommt der Bot-Vergleich dazu (siehe Welten).
- **Leistung vorher und nachher messen:** vor dem ersten Strich und nach der Etappe, gleiche Szene, gleicher Rechnerzustand
  (CPU vorher notieren). Szene: Hauptspiel mit 80 Gegnern und 36 Warnungen (Grenze 12 ms, `tests/worlds`) und je nach Etappe die
  betroffene Welt oder das Menü. Gezeichnetes kommt weiter aus dem Cache (Zähler für „neu gebacken“ = 0 im Kampf).
- **Speicher:** Optik braucht kein neues Format. Wenn doch (z. B. UI-Größe), dann Migration, und vorher wird ein echter 0.6-Spielstand
  als `tests/fixtures/save-v0.6.js` abgelegt (Formatregel R3, `docs/technik.md` Abschnitt 10).
- **Prüfer je Etappe:** art-director (Abnahme nach AD), code-pruefer, tester (betroffene Seiten), redakteur (Patchnotes),
  boss-designer bei Bossen, speicher-waechter nur bei Speicherbezug.
- **Patchnotes** unter `## 0.7 (in Arbeit) – Neuer Look`. Fixes aus Hotfixes 0.6.Z kommen dort unter „Fehlerbehebungen“ dazu.

## Etappen
Reihenfolge: Figuren vor Gegnern, weil die Verwechslungstests (Goblinschütze ↔ Waldläufer, Minotaurus ↔ Bestienzähmer) die fertigen
Figuren brauchen. Menüs kommen nach den Figuren, weil Inventar, Klassenwahl und Titel sie zeigen. Musik ist unabhängig und kann
vorgezogen werden, wenn der Nutzer will.

### E0 – Grundlage (kein sichtbarer Inhalt)
- Skill `mimo-design` (`.claude/skills/mimo-design/SKILL.md`, nur lokal, verweist auf AD und die Vorlagen, Prüfschritte).
- Messvorlage Leistung (eine Szene, ein Befehl, Ergebnis als Textdatei) und Bildvorlage (Kontaktbogen, 1:1, Silhouettenblatt).
- Offene Entscheidungen 1–6 (unten) klären, AD 1, 11.5, 12 und 17 danach anpassen.

### Figuren (F1–F8)
| Etappe | Umfang | Abnahme (Bilder) | Risiko |
|---|---|---|---|
| **F1 Magier** | Spielfigur + Titelfigur, ohne / mit legendärer / mit MIMO-Ausrüstung, Mischungen (MIMO-Hut + normaler Umhang). Probe für „Klassenform bleibt, Ausrüstung ändert das Material“ | Matrix 3 Stufen × 8 Richtungen 1:1, Laufen/Angriff, heller/dunkler Boden | hoch (Krempe verdeckt viel, MIMO-Leuchten ohne geschlossenen Ring) |
| **F2 Magier-Effekte, Drops** | Feuer gold-weiß mit Türkis-Funken (AD 18), Schattenkugel, Eisnova als Splitterkranz; Drops und Lichtsäulen (Normal ohne Säule); **MIMO-Ring ohne Orange** | Kontaktbogen volles Feld | mittel |
| **F3 Krieger** | Figur, Titelfigur, drei klar verschiedene Schläge, Schildwall als Ring, Banner/Horn | wie F1 | mittel (Rot nur am Helmbusch) |
| **F4 Waldläufer** | Figur, Titelfigur, Effekte | wie F1 + Vergleich Goblinschütze | mittel (Bogen in Spielgröße, Grüntöne) |
| **F5 Nekromant** | Figur, Titelfigur, Effekte, **Markierung Schattendiener** | wie F1 auf dunklem Boden | hoch (dunkel auf dunkel, Violett dreifach belegt) |
| **F6 Bestienzähmer** | Figur, Titelfigur, Effekte, Bestienform | wie F1 + Vergleich Minotaurus | hoch (Haut/Fell nahe Orange) |
| **F7 Geistfüchsin** | nur angleichen (Kopf, Kragen, Konturen; Schweife unverändert, AD 12.1), **Eisring ↔ Verbündeten-Ring** | wie F1 | niedrig |
| **F8 Begleiter** | 5 Begleiter in Draufsicht, eine Zeichnung für Spiel und Menü | Gruppenbild 1:1 | niedrig bis mittel |

Abnahme-Kriterien F1–F8: AD 3, 8, 11.2, 11.3, 12 (Radius 16 px, Waffe/Schweif ≤ 2,3 × Radius, Kontur 2–2,4 px, Zeichenreihenfolge), 13
(eigene Effekte ≤ 55 %), F2 zusätzlich AD 11.4, 16, 18, 19.

### Gegner (G1–G2)
- **G1 normale Gegner** nach den Vorlagen 1–5 (`figuren-optik-0.7.md` „Vorlagen normale Gegner“), vorgebacken, Verwechslungstest mit den
  Spielfiguren (klein, nebeneinander, ohne Farbe). Bilder: Gruppenbögen, Silhouettenblatt. Risiko hoch (die meisten Zeichnungen) →
  bei Bedarf in G1a/G1b je Welt teilen.
- **G2 Mini-Bosse und Entfesselte** (ein Zusatz je Eigenschaft, Ring und Symbol bleiben) und **eingefrorene Gegner im Eisreich**.
- Abnahme: AD 4, 11.1, 12 („Lesbarkeit bei 80 Gegnern“), 13, 14.

### Welten samt Bossen (W0–W7)
Je Welt erst die Optik (Wa), dann der Boss (Wb). Jede Teil-Etappe ist einzeln spielbar. Reihenfolge nach `welten-optik-0.7.md`
„Vorgehen“ und Empfehlung des boss-designers.

| Etappe | Welt | Boss heute (`js/data/enemies.js`) | Kurz-Idee boss-designer (Arbeitstitel, Steckbrief erst in der Etappe) |
|---|---|---|---|
| **W0** | – | – | **Boss-Arena der Hauptwelt:** Hindernisse und Gelände nur im Bosskampf (heute hat die Hauptwelt kein Gelände, `main.js` ~98), prüfen, ob `bossKit` dort nutzbar ist. Baustein für alle Wb |
| **W1** Stilprobe | Vulkanische Hölle | Dämonendrache (`demonDragon`, :1276) | Basaltinseln über Lava, Überflug mit Feuerteppich, Landung zerbricht Basalt, Phase 3 Flut mit Inseln. **Klar von Pyrkarun (Turm) abgrenzen** |
| **W2** Stilprobe | MIMO-Dimension | MIMO-Wächter (`mimoGuardian`, :1589) | Aspektwechsel je Phase (Regenbogen ohne 0–35°), schaltende Bodenplattformen, Portale am Rand, mind. 1 Teleport + 1 kartenweites Muster |
| – | **Freigabe des Nutzers** nach W1 und W2, bevor die übrigen Welten folgen | | |
| **W3** | Verzauberter Wald | Waldgeist (`forestSpirit`, :1302) | „Der Wald wächst mit“: Wurzelhecken teilen das Feld, Sporenzonen, „Dickicht schließt sich“ mit Lichtungen, Abtauchen + Auftauchen |
| **W4** | Eisreich | Frostriese (`frostGiant`, :1322) | Eisblöcke erschaffen und zerschmettern, Wärmekreise, Blizzard als Fenster, Schlitten-Ansturm; keine rutschige Steuerung |
| **W5** | Schattenreich | Knochenkönig (`boneKing`, :1236) | Grabsteine als Deckung, Skelette aus Warnkreisen, Nebelsenken, Schattenportale, Phase 3 Lichtinseln |
| **W6** | Kristallhöhlen | Kristallwächter (`crystalWarden`, :1256) | Kristallsäulen spiegeln seinen Strahl (Spieler stellt sich passend), Säulen zerbrechen und wachsen nach, Kristallgitter; nie rot/orange |
| **W7** | Sturmgipfel | Aeryx (`aeryx`, :1344) | nur Feinschliff und behutsam: Phasenauftritt mit Ruf, Windkanal-Optik, höchstens ein zusätzlicher angekündigter Sturzflug |

- **Welt-Abnahme:** AD 5, 13, 15 (Helligkeitskurve, kein Boden über 85 %, Lava Y ≤ 47 %, Warnkreis über Lava), 16; Tests `worlds`, `polish`;
  Leistung ≤ 12 ms. Turm-Innenräume und Welten bewusst verschieden halten (Turm = Architektur, Welt = Landschaft).
- **Boss-Abnahme:** AD 4, 7, 13 (Vorwarnung, höchstens 36 Warnkreise); Regeln `docs/turm.md` 6e (Signatur, ≥ 6 Fähigkeiten, Neues je Phase,
  Raum spielt mit, Kombos, Bewegung). **Balance gleich:** Leben, Schaden, Radius (36–46), Belohnungen, Trophäen, Talentpunkte und IDs
  unverändert (kein Speicherbezug); Bot-Median der Kampfzeit vorher/nachher ±10 % (gleicher Bot, gleicher Stand), Tode „unachtsam“
  nicht steigend; `tests/balance` (Aeryx > Kristallwächter, < MIMO-Wächter). Die Boss-IDs hängen an Trophäen, Talentpunkten, Begleitern,
  Crafting und Wellen – nie umbenennen.
- **Neue Bausteine:** Hauptwelt-Arena (W0), Strahl mit Spiegelung (W6), Aspektwechsel (W2), wachsende Hindernisse (Grabsteine/Wurzeln, auf
  `grow` aus T4). Alles andere kommt aus T4: Phasenauftritt, Kombo-Ketten, Gelände-Befehle, Flug/Sprung, Fenster, Kartenmuster.

### Menüs (M1–M4)
Reihenfolge nach `menue-optik-0.7.md` („Ja, so machen“): gemeinsamer Rahmen → Talente → Inventar/Shop/Crafting → übrige Menüs → Titel und
Kampfanzeige. Je Menü zuerst ein Entwurf als Bild und das OK des Nutzers. Vorbild ist das Turm-Menü aus 0.6.
- **M1 Fundament:** Rahmen, Knöpfe, Symbole (`G.icons`), Knopffarben-Regel, Menüleiste links (breit in der Pause, sonst schmal), Pause,
  Einstellungen in Gruppen, die 4 Knöpfe oben rechts (kommen mit der Menüleiste, sonst sind Menüs per Maus/Touch nicht erreichbar).
  Controller, Touch und Tasten prüfen (`tests/controls`). Risiko hoch.
- **M2 Talente, Inventar, Fähigkeiten, Crafting, Shop mit Pilz-Händler**, dazu die **Material-Symbole** (20 Materialien + Rezeptkarten).
  Raster bis 300 Items flüssig.
- **M3 übrige Menüs:** Weltkarte (mit Hinweis „MIMO je Welle steiler“), Quests, Meisterschaft, Prestige, Klassenwahl, Begleiter,
  Verbesserungswahl, Niederlage, Truhe, „Gegenstand erhalten“.
- **M4 Titelbildschirm und Kampfanzeige:** Logo, Knöpfe, Titelfiguren aus F1–F7, HUD, Bossleiste mit Rauten an den Phasengrenzen.
- Abnahme: AD 11.4, 11.5, 17 (Schrift ab 12 px), 19 (Symbole lesbar von 24 bis 64 px).

### Musik (U1)
- Musiksystem neu (Web Audio wie die Klangkulisse aus 0.6, eigener Lautstärkeregler „Musik“, Einstellung im Speichersystem), Melodie je
  Welt bzw. Titel, Boss-Musik je Phase, Dröhnen der Turm-Kulisse. Abnahme: Hörprobe durch den Nutzer, AD 10. Leistung messen (Audio-Thread).
  Kann zeitlich vorgezogen werden. Neue Einstellung → speicher-waechter.

### A – Abschluss
Gesamtmessung, alle Welten × alle Klassen × volles Feld als Kontaktbogen, alle Testseiten, ehrliche Liste (Plan ↔ gebaut), Patchnotes.

## Offene Entscheidungen (Nutzer)
1. **UI-Rahmen:** Gold-Haarlinie (AD 11.5/17) oder violette Rahmen (Menü-Vorlage)? Fokus und „Episch“ sind schon violett.
2. **Schrift:** Systemschrift (AD 17) oder eine Zierschrift für Überschriften (Lizenz prüfen)?
3. **Legendär ↔ MIMO bei Bestienzähmer und Geistfüchsin:** Vorschlag sanft pulsierender Rand in Klassenfarbe (≤ 1 Hz). Vor F1 festlegen,
   damit der Magier nicht nachträglich geändert werden muss.
4. **Titelfiguren:** Der Beschluss vom 02.12. (alte Titelfigur) wird durch die neuen Titelfiguren ersetzt – bestätigen.
5. **Magier-Stab:** Vorlage links, Regel rechts → im Bild angleichen, nur bestätigen.
6. **Bestienzähmer ↔ Minotaurus:** reicht der helle Fellkragen, oder wird der Minotaurus geändert?
7. **Bosse:** je Welt eine eigene Etappe (Vorschlag oben) – einverstanden? Dämonendrache und Pyrkarun ähnlich (Feuer, Flug, Basalt):
   andere Signatur für den Drachen?
8. **Musik:** Stilwunsch oder Vorlage? Per Code erzeugt (wie bisher alle Klänge) oder Dateien (Lizenz)?
9. **Pilz-Händler-Name:** Glimmhut, Knuffel oder Morchel?
10. **UI-Größe einstellbar + Abstand zum Bildschirmrand** (Roadmap 0.7, Migration nötig): bleibt das in 0.7, obwohl Steam raus ist?
    Ebenso Controller-Tastenbilder im HUD.
11. **Abzeichen und Maskottchen** (Menü-Vorlage „später in 0.7“): einplanen oder streichen?
12. **Titel-Hintergrund:** fest Nachtlandschaft oder je Welt des Spielstands?
13. **Kleiner Zusatz (Branchenblick):** Regler „Deckkraft eigener Effekte“ (gibt es in anderen Spielen dieser Art, z. B. Brotato,
    Soulstone Survivors) – ja/nein? Braucht eine neue Einstellung.

## Branchenblick (art-director, Web-Recherche 23.12.2026, Quellen vor dem Zitieren prüfen)
- Lesbarkeit kommt aus Helligkeitsunterschieden, nicht aus Menge – passt zu „Gegner dunkel, Spieler hell, Warnungen am hellsten“.
- Randlicht hält Gegner unabhängig vom Szenenlicht unterscheidbar (Half Past Yellow, Unity-Blog) – passt zum hellen Rand für dunkle Figuren.
- Lange stehende Effekte verdecken Position und Gefahr – passt zu „eigene Effekte ≤ 55 %, Effekte unter den Gegnern“.
- Arena und Boss gleichzeitig umbauen und Phasenwechsel ankündigen; sichere Zonen über den Standort (boss-designer) – passt zu B1 + W0.
