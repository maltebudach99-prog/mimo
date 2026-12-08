# Talentkatalog – Patch 0.5, Geistfüchsin „Mondschweif“ (interne ID `foxspirit`)

Status: **Freigegeben 08.12.2026, Bau in Teil 4b.** Daten: `js/data/talents.js` (`foxspirit`), Texte: `js/data/lang/de.js` („Talente Geistfüchsin“). Entscheidungen des Nutzers sind unten eingearbeitet (Namen, Grundwerte, Titel).

**Entschieden (08.12.2026):**

- **Grundwerte:** Geistkugel 70 Schaden, +80 % je Schweif, Abklingzeit 16 s, verbraucht nie mehr als 4 Schweife (auch kein Talent erhöht das). Erwachen lässt 1 Schweif übrig (`tailsAfter` 1), „Nachglühen“ hebt auf 3; Erwachen-Abklingzeit 60 s (Teil 4c: 66 s).
- **Ultimativ-Varianten:** Irrlichtsturm, Tausend Trugbilder, Mondfinsternis (Alternativnamen gestrichen).
- **Titel:** Schweifkaiser / Schweifkaiserin. **Abzeichen:** die gemeinsamen (Variante A).
- **Umbenennungen:** Früher Funke → **Schweifvorsprung**, Ewiges Glimmen → **Brandstapel**, Ewige Glut → **Langer Glutschein**, Mondvorbote → **Früher Mondaufgang**, Täuschertalent → **Meister der Täuschung**, Mondkraft → **Erwachte Kraft**. Im Text unten stehen noch die alten Namen des Entwurfs; maßgeblich sind die neuen.
- **Trugbild:** beschworener Verbündeter mit Datenfeld `threat` (Bedrohung), Explosion über `allyExpired` + Bedingung `allyDef`, kein eigenes Köder-System.
- **Teil 4c (Nutzer 08.12.2026, nach Messung):** Erwachen-Abklingzeit 60 → **66 s**, Mondfinsternis `cooldownRate` 0,5 → **0,25** (Erwachen beschleunigt seine eigene Abklingzeit; Ziel: ohne Talente nie unter 55 s, mit allen Talenten nie unter ≈ 48 s). Brandstapel-Geistflamme 110 → **70** Schaden (Radius 90 bleibt). Glutkern des Magiers bleibt für Etappe E.

**Abweichungen beim Bau (Teil 4b):**

- **Ansteckender Wahn:** `spreadStatus` kann Verwirrung nicht übertragen (braucht Schaden pro Sekunde). Stattdessen: stirbt ein verwirrter Gegner, verwirrt eine Explosion ohne Schaden (Radius 120, Dauer 2 s, Werte wie Mondbann, Bosse nur verlangsamt) Gegner im Umkreis. Nicht mehr „bis zu 2 Gegner, 150 px“.
- **Gespiegeltes Licht:** `recast` wirkt sofort (keine 2 s Verzögerung), 60 % Schaden.
- **Irrlichterkreis:** wirkt sofort im ganzen Radius; der Ring ist nur die Optik.
- **Trugbild:** Explosion am Ende der Zeit (Radius 140, 90 Schaden, Element Geist); „bei Zerstörung“ nur, soweit `allyExpired` dann auslöst.
- **Schwere Kugel:** Brandfläche als `zone` (Radius 110, 3 s, 8 Schaden je 0,5 s, Geistbrand), Optik „ice“ (türkis).
- **Gebündelter Mond:** `mult.damage` 1,6 (= +160 %, ergibt ohne Schweife etwa den Schaden von 2 Schweifen), Abklingzeit +50 %.
- **Elemente/Farben:** Element `spirit` (Geistfeuer), nur Türkis/Eis/Mondlicht, keine roten oder orangen Spielereffekte.

Grundlage: `docs/talentkatalog-0.2.md` (Format), `docs/klassen/neunschweif.md` (Klassenentwurf), Fähigkeitswerte in `js/data/abilities.js` (`foxTrail`, `tailWhip`, `foxRoar`, `spiritEmber`, `moonBan`, `spiritOrb`, `foxAwaken`), Schweif-Werte in `js/data/classes.js` (`foxspirit.tails`).

- Alle Zahlen sind **Startwerte** für den Balance-Durchgang.
- 3 Bäume mit je 6 Ebenen, Freischaltung wie 0.2: Ebene 2 ab 5 Punkten im Baum, 3 ab 6, 4 ab 11, 5 ab 12, 6 ab 17. Max. 18 Punkte pro Baum.
- Interne Baum-IDs (in `js/data/talents.js` geprüft, bisher nicht vergeben): `foxfire`, `trickery`, `awakening`. Talent-IDs mit Präfix `ff_`, `tr_`, `aw_`.
- **Umfang:** 15 Talente je Baum (6 in den Split-Ebenen E1/E3/E5, 6 in den Wahl-Ebenen E2/E4, 3 Schlüsselsteine in E6) = **45 normale Talente**, dazu je Baum **1 Ultimativ-Variante** des Erwachens als 4. Wahl auf Ebene 6 = **3 Varianten**. Zusammen 48 Einträge; das passt zu „ca. 45–47“ der anderen Klassen (dort zählen die Ultimativ-Wahlen ebenfalls extra).
- Die Varianten sind **keine eigenen Fähigkeiten**, sondern verändern das Neunschwanz-Erwachen (`foxAwaken`, Grund-Ultimative, innate). Das Grund-Erwachen bleibt ohne jedes Talent verfügbar; keine Variante ist Pflicht.
- Bosse werden von Verwirrung und Betäubung nie ausgeschaltet, sondern **immer nur verlangsamt** (so auch in allen Spieltexten).
- Heilung der Geistglut bleibt auf **höchstens 1,0 % max. Leben je Puls** gedeckelt. Kein Talent hebt diesen Deckel (`healMax` wird nie verändert), nur Radius, Dauer und Schaden.

**Format**

- **E1 / E3 / E5** = `A / B` – zwei Talente, 5 Punkte frei verteilbar. Wert pro Punkt = „/P“, Wert bei 5 Punkten in Klammern, wo nötig. Ränge = Punkte im Split-Talent.
- **E2 / E4** = `X | Y | Z` – genau eines wählen (1 Punkt), in der Reihenfolge Angriff | Schutz | Nutzen.
- **E6** = Schlüsselstein `X | Y | Z` + **4. Wahl: Ultimativ-Variante des Erwachens**.
- In Klammern der Baustein (aus `js/data/talents.js` / `js/systems/talentEffects.js`). **⚠ neu:** = braucht einen neuen Baustein, **⚠ klein:** = kleine, markierte Erweiterung.

---

## Baum 1: Fuchsfeuer (`foxfire`)

Thema: Geistfunke, Geistbrand (Brand), Geistglut, Fuchsfährte. Türkises Feuer, Dauerschaden.

- **E1:** Funkenschlag (+2 % Geistschaden/P; `stats.spiritDamage`) / Geistbrand-Glut (+5 % Brennschaden/P, +25 % bei 5 P; `stats.burnDamage`)
- **E2:** Funkenregen (Angriff: Geistfunke hat 15 % Chance auf ein zusätzliches kleines zielsuchendes Fuchsfeuer mit 50 % Schaden; `effects on:basicAttack, chance, do:projectile`) | Glutmantel (Schutz: −8 % erlittener Schaden, solange ein Gegner in 200 px brennt; `conditional enemiesNear status:burn`, `stats.damageTaken`) | Brennende Beute (Nutzen: Gegner, der brennend stirbt, gibt 5 Mana; `effects on:kill, if targetStatus:burn, do:mana`)
- **E3:** Flackerndes Licht (+3 % Krit-Chance gegen Brennende/P; `critMods if targetStatus:burn`) / Weite Glut (Geistglut-Radius +4 %/P; `abilityMods spiritEmber mult pulseRadius`)
- **E4:** **Irrlichterkreis** (Angriff, neue Talent-Fähigkeit: ein Flammenring dehnt sich von dir aus, Radius 60 → 240 px in 1,2 s, trifft alle Gegner einmal für Schaden plus Geistbrand, 14 s Abklingzeit, 25 Mana; `grants` + `talentAbilities` Typ `nova`/`zone`, **kein neuer Baustein**) | Schnelles Pelzfeuer (Schutz: Fuchsfährte gibt beim Auslösen einen Schild von 6 % max. Leben; `effects on:cast, if ability:foxTrail, do:shield`) | Glimmende Spur (Nutzen: Spur der Fuchsfährte hält 1 s länger und ist 10 px breiter; `abilityMods foxTrail add trailDuration, trailRadius`)
- **E5:** Schwelbrand (+3 % Brennschaden/P; `stats.burnDamage`) / Lichterloh (Abklingzeit der Fuchsfährte −3 %/P, −15 % bei 5 P; `abilityMods foxTrail mult cooldown`)
- **E6:** Irrlichtschwarm (jeder 5. Geistfunke schickt zusätzlich 3 zielsuchende Fuchsfeuer mit je 60 % Schaden los; `effects on:basicAttack every:5 do:projectile`) | Ewiges Glimmen (Geistbrand stapelt bis 4×; bei 4 Stapeln verpufft das Ziel in einer kleinen Geistflamme (Radius 90, 70 Schaden – Teil 4c, vorher 110), Brennstapel danach weg; `stats.burnStacks`, `stacks`/`onMax` → `explode`) | Ewige Glut (Geistglut hält 6 s länger und hat +20 % Radius, aber +30 % Abklingzeit; Heilung bleibt gedeckelt; `abilityMods spiritEmber add duration, mult pulseRadius/cooldown`)
- **E6, 4. Wahl: Irrlichtsturm** (Ultimativ-Variante des Erwachens, Arbeitsname): Im Erwachen schickt die Füchsin alle 1,2 s einen Irrlichterkreis-artigen Flammenring (Radius 160 px, Geistschaden + Geistbrand) aus, die Geistfunke-Salve feuert 5 statt 3 Fuchsfeuer, Erwachen +2 s. Auch ohne das Talent „Irrlichterkreis“ nutzbar. (`abilityMods foxAwaken add duration, basicOverride.count`; `talentEffects on:interval every:1.2, if buff:foxAwaken, do:nova` – alles vorhanden). Namensvorschläge: **Irrlichtsturm** | Fuchsfeuerflut | Flammenreigen | Geisterfeuersturm.

*Abgrenzung:* keine kreisenden Fuchsfeuer als Fähigkeit, keine zurückkehrende Kugel, kein Bezauber-Geschoss, kein Dreifach-Sprint – der Flammenring ist eine einmalige, nach außen laufende Welle.

## Baum 2: Täuschung (`trickery`)

Thema: Mondbann, Verwirrung, Ausweichen nach der Fuchsfährte, Trugbild.

- **E1:** Mondgespinst (+4 % Verwirrungsdauer/P; Talentwert `confuseDuration`) / Flinke Pfoten (+2 % Bewegung/P; `stats.moveSpeed`)
- **E2:** Verwirrter Hass (Angriff: verwirrte Gegner nehmen +15 % Schaden von dir; `damageMods if targetStatus:confuse`) | Nebelfell (Schutz: 10 % Chance, einen Treffer ganz abzuwehren; `effects on:damaged, chance:0.10, do:block`) | Mondlichternte (Nutzen: verwirrt besiegte Gegner geben 3 Mana; `effects on:kill, if targetStatus:confuse, do:mana`)
- **E3:** Tiefe Verwirrung (Schläge verwirrter Gegner gegeneinander +5 %/P; `abilityMods moonBan mult effects.confuse.hit`) / Lange Nacht (Abklingzeit Mondbann −2 %/P, −10 % bei 5 P; `abilityMods moonBan mult cooldown`)
- **E4:** **Trugbild** (Angriff/Köder, neue Talent-Fähigkeit: eine Illusion von dir erscheint an der Zielstelle, 6 s, 16 s Abklingzeit, 30 Mana; Gegner laufen auf sie zu und greifen sie an, am Ende (oder bei Zerstörung) explodiert sie, Radius 140 px, Geistschaden; Bosse zielen **weiter immer auf dich** und werden nicht gelockt; **⚠ klein**, siehe unten) | Nachbild (Schutz: nach der Fuchsfährte 0,6 s unverwundbar; `effects on:cast, if ability:foxTrail, do:invulnerable`) | Mondpfad (Nutzen: Fuchsfährte −2 s Abklingzeit; `abilityMods foxTrail add cooldown`)
- **E5:** Dichter Nebel (Mondbann-Radius +4 %/P; `abilityMods moonBan mult radius`) / Täuschertalent (+3 % Fähigkeitsschaden/P; `stats.abilityDamage`)
- **E6:** Ansteckender Wahn (stirbt ein verwirrter Gegner, werden bis zu 2 Gegner im Umkreis 150 px ebenfalls verwirrt; Bosse nur verlangsamt; `effects on:enemyDeath, if targetStatus:confuse, do:spreadStatus`) | Gespiegeltes Licht (Mondbann wirkt 2 s später ein zweites Mal an derselben Stelle mit 60 % Schaden; `effects on:cast, if ability:moonBan, do:recast`) | Nebelgestalt (nach der Fuchsfährte 2 s unsichtbar, Gegner verlieren dich; Bosse ausgenommen; `effects on:cast, if ability:foxTrail, do:invisible`)
- **E6, 4. Wahl: Tausend Trugbilder** (Ultimativ-Variante des Erwachens, Arbeitsname): Im Erwachen entsteht alle 1,5 s ein kleines Trugbild (3 s, explodiert am Ende mit Radius 100 px), das Gegner anlockt; Erwachen +2 s. Nutzt dieselbe kleine Erweiterung wie „Trugbild“ (Bedrohung), sonst nur vorhandene Bausteine (`abilityMods foxAwaken add duration`; `talentEffects on:interval every:1.5, if buff:foxAwaken, do:conjure` + `allyExpired`/`explode at:'ally'`). Namensvorschläge: **Tausend Trugbilder** | Spiegelreigen | Nebeltanz | Schleierspiel.

**Baustein-Hinweis Trugbild (wichtig):** Einen **Köder-Baustein gibt es noch nicht** (Teil 2 hat ihn nicht gebaut). Vorschlag **ohne neues System**:
- Das Trugbild ist ein beschworener Verbündeter (`summons.conjure`, Art `conjured`, greift nicht an).
- Gegner wählen ihr Ziel über `enemySystem.targetFor` bereits unter den Verbündeten. **Nötig ist nur ein neues Datenfeld „Bedrohung“ je Gestalt** (z. B. `threat: 3` statt dem bisherigen Gewicht 1), damit Gegner das Trugbild bevorzugen. Bosse zielen weiter immer auf den Spieler.
- Die Explosion läuft über den vorhandenen Auslöser `allyExpired` + `do: explode at: 'ally'` (wie „Knochenbersten“ des Nekromanten), gegebenenfalls mit einer neuen Bedingung `allyDef` (nur Trugbilder lösen aus). **⚠ klein:** Feld `threat` (+ evtl. `allyDef`).

## Baum 3: Erwachen (`awakening`)

Thema: Schweife sammeln, Geistkugel, Schweifpeitsche/Fuchsgebrüll, Erwachen länger/stärker.

**Hinweis zum Grundwert:** Im Code steht `tailsAfter: 3` (Erwachen lässt 3 Schweife übrig). Vorschlag (Nutzer entscheidet, siehe Balance): Grundwert **1** (Datenänderung in `foxAwaken.params` in Teil 4b); das Talent „Nachglühen“ hebt ihn wieder auf 3. Falls die Abstufung 1 → 2 → 3 gewünscht ist, ginge alternativ ein E5-Split mit Schwellen (2 P = 2 Schweife, 4 P = 3 Schweife) – das wäre aber ein Sonderfall im Punktesystem.

- **E1:** Geisthunger (+4 % Geistenergie/P, +20 % bei 5 P – Schweife wachsen schneller; **⚠ neu:** Talentwert `tailEnergy`, Faktor auf Treffer-/Kill-Energie) / Geduldige Ladung (Aufladezeit der Geistkugel −4 %/P, −20 % bei 5 P; `abilityMods spiritOrb mult chargeTime`)
- **E2:** Schweifschlag (Angriff: Schweifpeitsche schlägt 1× öfter zu; `abilityMods tailWhip add hits`) | Brüllschild (Schutz: Fuchsgebrüll gibt einen Schild von 10 % max. Leben; `effects on:cast, if ability:foxRoar, do:shield`) | Früher Funke (Nutzen: jede Welle beginnt mit 2 statt 1 Schweif; **⚠ neu:** Talentwert `tailStart`)
- **E3:** Mondkugel (Geistkugel +8 % Schaden und +3 % Explosionsradius/P; `abilityMods spiritOrb mult damage, splashRadius`) / Schweifwirbel (Reichweite von Schweifpeitsche und Fuchsgebrüll +4 %/P; `abilityMods tailWhip/foxRoar mult range`)
- **E4:** Schwere Kugel (Angriff: die Explosion der Geistkugel hinterlässt 3 s eine Geistbrand-Fläche in Explosionsgröße; `abilityMods spiritOrb add onImpact` – der Verbrauch bleibt bei höchstens 4 Schweifen, siehe Balance) | Schweifmantel (Schutz: beim Erwachen ein Schild von 25 % max. Leben; `effects on:cast, if ability:foxAwaken, do:shield`) | **Nachglühen** (Nutzen: nach dem Erwachen bleiben 3 statt 1 Schweif; `abilityMods foxAwaken add tailsAfter: 2`)
- **E5:** Lange Verwandlung (Erwachen +0,25 s/P, +1,25 s bei 5 P; `abilityMods foxAwaken add duration`) / Mondkraft (+3 % Schaden während des Erwachens/P; `conditional if buff:foxAwaken, stats.damage`)
- **E6:** Sturmschweife (jeder neu gewachsene Schweif löst eine kleine türkise Schockwelle aus, Radius 140 px; **⚠ neu:** Auslöser `tailGained`, Wirkung `nova` vorhanden) | Gebündelter Mond (Geistkugel verbraucht keine Schweife mehr, hat aber +50 % Abklingzeit und festen Schaden von etwa 2 Schweifen; `abilityMods spiritOrb add tailMax:-4, mult damage/cooldown`) | Mondvorbote (Erwachen schon ab 7 statt 9 Schweifen, dafür 3 s kürzer; `abilityMods foxAwaken add tailMin:-2, tailMax:-2, duration:-3`)
- **E6, 4. Wahl: Mondfinsternis** (Ultimativ-Variante des Erwachens, Arbeitsname): Der Himmel verdunkelt sich: Im Erwachen laufen deine Abklingzeiten 2,25-mal so schnell (statt doppelt; Teil 4c, vorher 2,5-mal), alle Gegner im Bild sind 35 % langsamer (Bosse nur verlangsamt, wie immer), Erwachen +2 s. (`abilityMods foxAwaken add cooldownRate:0.5, duration:2`; `talentEffects on:interval every:1, if buff:foxAwaken, do:statusAll slow` – alles vorhanden). Namensvorschläge: **Mondfinsternis** | Schattenmond | Dunkler Himmel | Finsternis der Nacht.

**Begründung „Nachglühen“ als E4-Wahl (nicht E5-Split):** Eine Wahl-Ebene stellt die Entscheidung klar gegen Angriff (Schwere Kugel) und Schutz (Schweifmantel). Ein Split mit zwei Rangstufen (2 bzw. 3 Schweife) wäre ein Sonderfall im Punktesystem (Wert nicht linear pro Punkt). Die Wirkung ist als Wahl klar lesbar: 1 Punkt = 3 Schweife danach.

---

## Neue Bausteine (Übersicht)

Ziel ≤ 4, tatsächlich **4** (alle klein, Daten-getrieben):

1. **Talentwert `tailEnergy`** (Geisthunger): Faktor auf die Geistenergie aus Treffern und Kills (`foxspirit.tails.hitEnergy` usw.). Ohne ihn lässt sich das Sammeltempo nicht über Talente ändern.
2. **Talentwert `tailStart`** (Früher Funke): Wellenbeginn mit mehr Schweifen (Grund `tails.start` = 1). Alternative ohne neuen Baustein: `effects on:waveStart` mit einer Wirkung, die Schweife gibt – dafür gäbe es aber ebenfalls keinen vorhandenen Typ.
3. **Auslöser `tailGained`** (Sturmschweife): feuert, wenn ein Schweif wächst; Wirkung `nova` ist vorhanden.
4. **Datenfeld `threat`** je beschworener Gestalt (Trugbild, Tausend Trugbilder; ggf. mit Bedingung `allyDef`): Gewicht für `enemySystem.targetFor`, Bosse unverändert auf den Spieler. Explosion über vorhandenes `allyExpired` + `explode at:'ally'`.

Nicht nötig: Bedingung `tailsMin` (Mondvorbote läuft über `tailMin`/`tailMax` der Fähigkeit), eigener Köder-Baustein, neuer Fähigkeitstyp (Irrlichterkreis = `nova`/`zone`).

---

## Entschieden (Namen, Prüfung redakteur, 08.12.2026)

Rechtschreibung, Umlaute, Anführungszeichen und Schreibweisen sind in Ordnung, keine doppelten Talentnamen (auch nicht gegen die anderen Klassen).
Alle Vorschläge wurden vom Nutzer angenommen und sind in den Daten umgesetzt:

| Talent | Problem | Alternative |
|---|---|---|
| Früher Funke (E2 Erwachen) | verwechselbar mit „Geistfunke“ | **Schweifvorsprung** |
| Ewiges Glimmen / Ewige Glut (beide E6 Fuchsfeuer) | klingen zu ähnlich | „Brandstapel“ bzw. „Langer Glutschein“ |
| Mondvorbote (E6 Erwachen) | Wirkung nicht erkennbar | „Früher Mondaufgang“ |
| Täuschertalent (E5 Täuschung) | sperrig | „Meister der Täuschung“ |
| Mondkraft (E5 Erwachen) | zu viel „Mond-“ im Baum | „Erwachte Kraft“ |

## Talent-IDs (gespeichert, endgültig)

- `foxfire`: E1 `ff_sparkStrike`, `ff_burnGlow`; E2 `ff_sparkRain`, `ff_emberMantle`, `ff_burningPrey`; E3 `ff_flicker`, `ff_wideGlow`; E4 `ff_willoRing`, `ff_swiftFur`, `ff_glimmerTrail`; E5 `ff_smolder`, `ff_blaze`; E6 `ff_willoSwarm`, `ff_burnStack`, `ff_longGlow`, Variante `ff_willoStorm`.
- `trickery`: E1 `tr_moonWeb`, `tr_nimblePaws`; E2 `tr_confusedHate`, `tr_mistFur`, `tr_moonHarvest`; E3 `tr_deepConfusion`, `tr_longNight`; E4 `tr_mirage`, `tr_afterimage`, `tr_moonPath`; E5 `tr_denseFog`, `tr_masterDeception`; E6 `tr_contagiousMadness`, `tr_mirroredLight`, `tr_mistForm`, Variante `tr_thousandMirages`.
- `awakening`: E1 `aw_spiritHunger`, `aw_patientCharge`; E2 `aw_tailStrike`, `aw_roarShield`, `aw_tailHead`; E3 `aw_moonOrb`, `aw_tailSwirl`; E4 `aw_heavyOrb`, `aw_tailMantle`, `aw_afterglow`; E5 `aw_longTransform`, `aw_awakenedPower`; E6 `aw_stormTails`, `aw_boundMoon`, `aw_earlyMoonrise`, Variante `aw_moonEclipse`.

## Balance

Grobe Handrechnung des balance-analyst (08.12.2026, ±20 %, keine Messung; Rang 1, ohne Talente, Krit eingerechnet). Gemessen wird
in Teil 4b mit dem Messskript (`Ausgaben/messung/`). Sammeltempo aus der Messung C1: Welle 18, 1 → 9 Schweife ≈ 46 s (≈ 5,75 s je Schweif).

**Grundwerte – Vorschlag zur Entscheidung (noch nicht eingebaut):**

| Wert | heute | Vorschlag aus Teil 2 | Empfehlung nach Rechnung |
|---|---|---|---|
| Geistkugel Grundschaden | 55 | 70 | 70 |
| Geistkugel je verbrauchtem Schweif | +35 % | +55 % | **+80 %** (mit +55 % lohnt sich Sparen noch klar mehr) |
| Geistkugel Abklingzeit | 20 s | 16 s | 16 s |
| Geistkugel max. Verbrauch | 4 | 4 | 4 – **kein Talent erhöht das** |
| Erwachen: Schweife danach (`tailsAfter`) | 3 | 1 | 1 (Talent „Nachglühen“: 3) |
| Erwachen Abklingzeit | 20 s | – | **60 s** (`tailsAfter` 1 allein ergibt nur ≈ 46 s) |
| Hebel, falls zu stark | – | – | `extraShot.damage` 0,5 → 0,4 (≈ −3 %) oder `damagePerTail` 0,02 → 0,018 |

**Schaden mit 9 Schweifen gegen die anderen Klassen (Schaden je Sekunde, grob):**

| Klasse | Einzelziel | Gruppe (5 Ziele) |
|---|---|---|
| Magier | 139 | 368 |
| Krieger | 163 | 420 |
| Waldläufer | 200 | 375 |
| Nekromant | 137 | 262 |
| Bestienzähmer | 139 | 222 |
| **Schnitt der 5 (Band ±15 %)** | **156 (133–179)** | **329 (280–378)** |
| Füchsin heute | 147 (−6 %) | 326 (−1 %) |
| Füchsin mit Vorschlag, im Mittel (≈ 7 Schweife) | ≈ 155 (±0 %) | ≈ 340 (+3 %) |
| Füchsin mit Vorschlag, Obergrenze (immer 9 Schweife, mit Erwachen) | ≈ 174 (+12 %) | ≈ 372 (+13 %) |

Mit 5 Schweifen nur ≈ 108 (−30 %): frühe Sekunden einer Welle sind bewusst schwach.

**Erwachen-Häufigkeit (Ziel 60–75 s wie die anderen Ultimativen: Krieger, Magier, Nekromant, Bestienzähmer 70 s, Waldläufer 75 s):**

| Schweife danach | Sammelzeit ohne / mit +25 % Tempo | Zyklus bei Abkl. 20 s (heute) | bei 45 s | bei 60 s | 60 s mit −15 % Abkl. + 25 % Tempo |
|---|---|---|---|---|---|
| 3 | 35 / 28 s | 35 / 28 s | 45 / 38 s | 60 s | 51 s |
| 2 | 40 / 32 s | 40 / 32 s | 45 / 38 s | 60 s | 51 s |
| 1 | 46 / 37 s | 46 / 37 s | 46 / 38 s | 60 s | 51 s |

- Das Erwachen lädt durch seine Salve selbst nach (≈ 5–10 s schneller); deshalb wurden in Teil 2 ≈ 30 s gemessen.
- Jede Geistkugel mit 4 Schweifen verlängert den Weg zum nächsten Erwachen um ≈ 23 s → mit Abkl. 60 s und einer Kugel je Zyklus ≈ 69 s.
- Mit allen Tempo-Talenten ≈ 51 s – knapp unter dem Ziel; Boden für Talente: Abklingzeit nicht unter 50 s, Sammeltempo aus allen Quellen ≤ +40 %.

**Sparen gegen Ausgeben (Geistkugel, Grundschaden 70, Abkl. 16 s):**

| | Schaden beim Wirken | Kosten | Ergebnis |
|---|---|---|---|
| Kugel mit 0 Schweifen | ≈ 103 | keine | Füller |
| 4 Schweife, +55 % je Schweif, Einzelziel | ≈ 284 (+181) | ≈ −370 (9 → 5 Schweife, 23 s Nachladen) | Sparen lohnt mehr (−190) |
| 4 Schweife, +80 % je Schweif, Einzelziel | ≈ 367 (+264) | ≈ −370 | knapp Sparen (−100), als Burst auf Elite/Boss sinnvoll |
| 4 Schweife, +80 % je Schweif, Gruppe | ≈ +900 | ≈ −600 bis −900 | Ausgeben lohnt (+200 bis +300) |

→ Mit +80 % lohnen sich beide Wege: Sparen gegen Einzelziele und fürs Erwachen, Ausgeben gegen Gruppen und als Burst.

**Grenzen für die Talentwerte in diesem Katalog** (eingearbeitet): Geistenergie +4 %/P (alle Quellen ≤ +40 %); Erwachen-Dauer
+0,25 s/P; Varianten je +2 s; `cooldownRate` im Erwachen höchstens +0,5; Geistkugel-Schaden +8 %/P; Geistkugel-Verbrauch nie
über 4 („Schwere Kugel“ deshalb mit Brandfläche statt mehr Verbrauch). „Nachglühen“ bringt bei Abkl. 60 s nur ≈ +8 % Schaden –
passt zu einer E4-Wahl. Zu prüfen in 4b: „Mondvorbote“ (Erwachen ab 7 Schweifen) – die Abklingzeit 60 s begrenzt ihn.

## Meisterschaft

Prüfung speicher-waechter (08.12.2026): Die Meisterschaft ist schon heute klassenunabhängig gebaut (Slice `mastery`, Einträge je
Klasse werden bei Bedarf angelegt). **Kein neues Speicherformat, keine Migration.** Die Geistfüchsin bekommt dasselbe Schema wie die anderen:

- **Noten** S/A/B/C/D und Punkte (Wellen, Bosse, wenig Schaden, Kills/Minute) – gemeinsam für alle Klassen, keine Änderung.
- **Marken**, Meilensteine der Saison und Marken-Laden (Schaden/Leben +1 %, 3. Talentseite, Glüglü, Kiste) – gemeinsam, keine Änderung.
  Die 3. Talentseite gilt für alle Klassen, also auch für die Füchsin.
- **Titel** (4. Meilenstein der Saison, Form männlich/weiblich) – schon eingetragen als Vorschlag „Mondfürst/Mondfürstin“. Zur Auswahl:
  1. **Mondfürst / Mondfürstin** (Vorschlag aus C Teil 1; ähnelt im Aufbau „Seelenfürst“ des Nekromanten)
  2. **Schweifkaiser / Schweifkaiserin**
  3. **Mondhüter / Mondhüterin**
  4. **Irrlichtkönig / Irrlichtkönigin**
- **Abzeichen** (Bronze 🥉, Silber 🥈, Gold 🥇, Kristall 💎, MIMO-Kosmos 🌌 nach Meisterschaftsstufe) sind heute für alle Klassen gleich.
  - Variante A (empfohlen, ohne Aufwand): gleiche Abzeichen wie alle Klassen.
  - Variante B (nur Daten + Texte, kein Speicherformat): eigene Namen für die Füchsin, Stufen gleich: **Glimmschweif** (1) –
    **Silberschweif** (3) – **Goldschweif** (5) – **Mondkristall** (8) – **Neun Monde** (10). Dann sollte es später für alle
    Klassen eigene Namen geben (sonst Sonderfall) → eher Idee für 0.6.

## Quests/Herausforderungen

Prüfung speicher-waechter (08.12.2026): **Keine Quest, Herausforderung, Trophäe, Meisterschafts-Belohnung und kein Titel hängt an der
Anzahl oder Liste der Klassen.** Alle Quests (`js/data/quests.js`) zählen nur Kills, Endbosse, Wellen, Items, Prestige.
Klassentitel und Übersicht laufen über alle vorhandenen Klassen (`Object.keys(G.classes)`), die 3. Talentseite ist ein einziger Merker.
→ **Kein bestehender Spieler fällt zurück**, nichts wird kleiner, nichts geht verloren. Für 4b ist hier nichts umzubauen.

- Nur Text: `js/data/lang/de.js` „3. Talentseite (alle Klassen)“ bleibt richtig. Alte Patchnotes („alle fünf Klassen“) bleiben unverändert
  (Geschichte); die Patchnotes 0.5 nennen „sechs Klassen“.
- Regel für später (falls je eine „alle Klassen“-Aufgabe kommt): Bedingung nie rückwirkend verschärfen, feste Zahl eintragen
  („mindestens 5 Klassen“) statt aus der Klassenliste zu zählen, oder eine neue Zusatzstufe „alle 6 Klassen“ anlegen. Solange die
  Bedingung aus gespeicherten Daten berechnet wird (z. B. Meisterschaftsstufen), braucht es keinen Merker und keine Migration;
  erfüllte Herausforderungen werden beim Laden gutgeschrieben (`quests.checkChallenges()`).
