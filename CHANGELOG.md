# Patchnotes – MIMO (früher Magierballerung)

Alle Versionen mit Datum und Änderungen, neueste oben. Inhalt identisch mit `js/data/patchnotes.js`
(dort für die Anzeige im Spiel). Kategorien: Neu, Balance, Verbesserungen, Fehlerbehebungen.
Versionsschema: kleine Fehlerbehebungen 0.0 → 0.0.1 · neue Inhalte → 0.1 · große Updates → 1.0

## 0.7 (in Arbeit) – Neuer Look

### Neu
- Der Magier hat ein neues Aussehen: Spitzhut mit weicher, nach hinten kippender Spitze, breiter Zacken-Umhang, der beim Laufen schwingt, und Kristallstab in der rechten Hand. Er sieht überall gleich aus: im Spiel, auf dem Titelbildschirm, in der Klassenwahl und im Inventar.
- Jedes Teil zeigt seine eigene Seltenheit und Herkunftswelt: Episch mit violetten Kanten, Legendär mit hellem Goldsaum am ganzen Umhang, MIMO mit türkisem Leuchtrand, Runen im Umhang und schwebenden Kristallen (ein Kristall je MIMO-Teil). Gold gibt es beim Magier nur noch bei Legendär: MIMO-Teile haben türkis-weiße Beschläge (Hutband, Stirnreif, Stabfassung) und eine hell leuchtende Kristallkugel. Hüte, Kapuzen, Helme, Stäbe, Kugeln und Bücher bleiben unterscheidbar.
- Die MIMO-Effekte beim Magier sind ruhiger, damit Hut, Umhang und Stab auch im dichten Kampf gut zu sehen sind: kleinere, blassere Flügel, nur noch ein dünner Ring am Boden und wenige türkise Funken statt bunter Sterne.
- Neue Angriffsbewegung beim Magier: Er stößt den Stab gerade nach vorn, der Kristall leuchtet auf, danach holt er kurz aus. Der Angriff kommt genauso schnell wie vorher.

### Balance
- Turm-Bosse sind gefährlicher: Jeder der zehn Turm-Bosse hat jetzt einen Todesangriff, der dich in jeder Stufe sofort besiegt (Pyrkarun Ansturm, Merduun Strandsprung, Torgrund Stampfer, Voltharr Überladung, Umbrakhal Schattenkegel, Isvaldra Frostnova, Morbarg Plumpser, Solvarael Himmelssturz, Ferrumgor Armwurf, Vorgrath Fragmentwurf). Er hat ein eigenes Warnzeichen (schwarz-weißer Warnstreifen mit Schädel, drei tiefe Glockentöne) und eine längere Warnzeit; eine sichere Stelle ist immer erreichbar, und er kommt nie zusammen mit einer anderen Warnung. Ausweichen, Blocken, Schilde, Unverwundbarkeit und „Letzter Widerstand“ retten dich weiterhin.
- Die übrigen angekündigten Treffer der Turm-Bosse kosten jetzt mindestens einen Teil deines Höchstlebens, egal wie viel Rüstung du hast: in Stufe I 25 % auf Ebene 10 bis 45 % auf Ebene 100, in Stufe II 35 % bis 60 %, in Stufe III 50 % bis 80 %. Mehrfachtreffer desselben Angriffs, Bodenflächen und Geschosse zählen nicht dazu.
- Mehr Gegner im Turm: Auf normalen Ebenen kommt zusätzliches Fußvolk aus den Nahkämpfern des Bereichs mit weniger Leben, insgesamt etwa 38 Gegner auf Ebene 1 bis etwa 95 in den letzten Bereichen; schon der erste Schub ist voller. Boss-Ebenen bleiben übersichtlich, auf Mini-Boss-Ebenen kommt nur wenig dazu. Erfahrung, Glüglü, Siegel, Materialien und Beute je Ebene bleiben gleich; das Fußvolk gibt keine Belohnung, zählt nicht für Quests und löst keine Effekte beim Besiegen und keinen Lebensraub aus.

### Verbesserungen
- Die Zauber des Magiers sind neu gezeichnet: Sein Feuer leuchtet jetzt gold-weiß mit türkisen Funken statt orange (Feuerball, Meteor, Feuerregen, Brennen auf Gegnern und die Feuer-Talente). Die Eisnova ist ein runder Kranz aus Eissplittern. Kettenblitz, Arkaner Strahl und Zaubergeschoss haben eine dunkle Kontur und sind auch auf hellem Boden gut zu sehen. Das Magier-Feuer hat weniger und dünnere Ringe, dafür Flammenzungen beim Einschlag. Das Zaubergeschoss schlägt als kleiner Funkenstern ein, den du leichter vom MIMO-Ring unterscheidest. Werte bleiben gleich.
- Die Einschlag-Vorschau deiner eigenen Zauber (Meteor, Feuerregen) ist jetzt ein dünner Ring, der sich zusammenzieht. Sie sieht nicht mehr wie eine Gegnerwarnung aus.
- Gegnerwarnungen liegen jetzt bei allen Klassen immer über deinen Zaubern, Geschossen und Explosionen und gehen nicht mehr darin unter. Schadenszahlen bleiben ganz oben.
- Magier-Feinschliff: Das Aufleuchten des Stabs beim Angriff ist kleiner und bei schnellen Angriffen schwächer. Epische und legendäre Rüstung hinterlässt keine Leuchtflecken mehr auf den Armen. Die MIMO-Kugel hat einen dunklen Rand, Kapuze, Hut und Helm haben in der Draufsicht einen hellen Rand, und das Eisglitzern ist weicher.
- Beute am Boden ist besser zu unterscheiden: Normale Gegenstände haben keine Lichtsäule mehr, die Lichtsäulen sind ein weicher Verlauf. Legendäre Beute hat einen Strahlenkranz, MIMO-Beute einen Doppelring mit kreisenden Kristallsplittern – so erkennst du beide auch ohne die Farbe sofort. MIMO-Beute am Boden leuchtet jetzt türkis-weiß statt rosa. Inventar, Kisten und Menüs folgen mit dem neuen Menü-Look.
- In dunklen Welten leuchtet MIMO-Beute kräftiger: mit hellem Kern, türkisem Leuchten und gut lesbarem Namen. Die Lichtsäulen epischer und legendärer Beute sind auf hellem Boden (Eis) kräftiger. Die Namen dicht beieinanderliegender Beute liegen nicht mehr übereinander.
- Schadenszahlen im Gedränge: Treffer auf denselben Gegner werden kurz zu einer Zahl zusammengefasst, und es werden nur begrenzt viele Zahlen gleichzeitig angezeigt. Nahe deiner Figur sind sie durchsichtiger, damit Warnungen sichtbar bleiben. Kritische Treffer bleiben eigene Zahlen mit Ausrufezeichen. Der Schaden selbst ändert sich nicht.
- Die Warnungen der Turm-Bosse liegen jetzt sichtbar über deinen Zaubern, Schadenszahlen und Partikeln.
- Im Ergebnisfenster des Turms steht nach einer Niederlage, welcher Angriff dich besiegt hat.

### Fehlerbehebungen
- In der Rast konntest du nach „In der Rast bleiben“ oder Esc nicht mehr weiter, weil die Weltkarte gesperrt ist. Jetzt gibt es in der Rast einen gut sichtbaren Knopf „Weiter zu Ebene …“, und die Taste M öffnet dort das Rast-Fenster.
- Goldene Turm-Unikate zeigen im Inventar jetzt den richtigen Effektnamen (z. B. „Donnerschlag“ beim Donnerhammer statt „Sternenregen“), und der Effektkasten legendärer Teile ist golden statt rosa.

## 0.6 (23.12.2026) – Der Turm der 100 Prüfungen

### Neu
- Der Turm der 100 Prüfungen ist offen, sobald du Aeryx besiegt hast (Weltkarte oder Menü-Übersicht). Er hat 100 Ebenen in 10 Bereichen: Alle 10 Ebenen wartet ein Boss, auf Ebene 5, 15 und so weiter ein Mini-Boss. Du spielst mit deiner eigenen Figur. Du hast 3 Versuche, jede Stunde lädt einer nach. Ein Tod beendet den Lauf, Beute und XP bleiben dir. Nach jedem Boss gibt es eine Rast, in der du sicher speichern und das Spiel schließen kannst (der Lauf ist an deinen PC gebunden). In allen 10 Bereichen warten eigene Gegner, Eliten, Mini-Bosse und Bosse.
- Turm, Bereich 1 „Halle der Glut“ hat eigene Räume statt der geliehenen Vulkan-Arena: Innenräume mit Felskante statt gerader Wand, Basaltplatten mit dunkelmagenta Glutadern, Lichtstrahlen, Asche und Funken. Drei Raumvarianten wechseln je Ebene: Kohlebecken-Ring (Deckung), zwei Plattenflure (Engstellen), Säulenhalle (zum Umlaufen). Ebene 10 kämpft in einer runden Schmiede mit Esse, Lavakanal und Ambossen.
- Turm: Lava-Gräben in den Räumen von Bereich 1 blockieren das Laufen, Geschosse und Zauber fliegen darüber hinweg. Gegner, Beute und Sprünge landen nie darin. Felsen haben jetzt freie Formen, und Warnkreise über Lava haben einen dunklen Rand und sind besser lesbar.
- Turm: Hindernisse mit Kollision – Säulen, Kohlebecken und Plattenwände halten Spieler, Gegner und Verbündete auf. Deckung wirkt in beide Richtungen: Geschosse von dir und von Gegnern prallen daran ab. Gegner laufen um Hindernisse herum, Fernkämpfer verstecken sich nicht dauerhaft dahinter; Zielhilfe und automatische Zielwahl bevorzugen Ziele mit freier Sicht. Sprünge, Teleports und Beute landen nie in einem Hindernis.
- Turm, Bereiche 2–5 haben eigene Räume mit je drei Raumvarianten und einer Bossarena: Flutsaal (Wasserbecken als Gräben mit Lichtspiel und Wasserfällen – Wasser blockiert das Laufen wie Lava, Geschosse fliegen darüber), Wurzelgewölbe (Säulenfeld, Wurzelwall und Geröllhalde; Felsen und Wurzeln sind feste Hindernisse), Donnersaal (Gitterboden, Spulen als feste Hindernisse, kurze Blitze) und Nachtgewölbe (abgedunkelt: Du bist die Lichtquelle, Laternen spenden zusätzlich Licht).
- Turm, Bereiche 6–8 haben eigene Räume mit je drei Raumvarianten und einer Bossarena (Ebenen 51–80): Frosthalle (51–60: Eisfläche, Säulenhalle, Thronvorhof, Boss im Frostthron; Eisberge sind feste Hindernisse, dazu Schneegestöber und Reif), Sporenkeller (61–70: Fässergewölbe, Pilzgarten, Rohrhalle, Boss im Seuchenbecken; Giftbecken blockieren das Laufen wie Wasser, Geschosse fliegen darüber, Fässer und Rohre sind Hindernisse, dazu schwebende Sporen) und Sonnenempore (71–80: Säulengang, Rundtempel, Treppenhof, Boss in der Rundhalle; Altäre aus Marmor sind Hindernisse, dazu Lichtstrahlen, Goldstaub und fallende Federn). Gegenstände am Boden: Eissplitter, eingefrorene Waffen und Schneewehen / Pilze, umgekippte Fässer, Knochen und Rohrstücke / Federn, Kerzenständer, Gebetsteppiche und Mosaiksplitter. Bei Effektqualität „Niedrig“ bleibt es ruhig.
- Turm, Bereiche 9 und 10 haben eigene Räume mit je drei Raumvarianten und einer Bossarena: Zahnradsaal (81–90, Maschinen: Konsolen und Zahnradblöcke als Hindernisse, drehende Wandzahnräder, Dampf und Funken, dazu Brummen und Kolbenzischen) und Saal der Risse (91–100, Chaos: Abgründe, schwebende Bruchstücke mit Böden der anderen Bereiche und glimmende Risse, dazu tiefes Dröhnen und fernes Knistern). Bei Effektqualität „Niedrig“ bleibt es ruhig.
- Neue Einstellung „Blitze und Aufblitzen im Raum“ (an/aus) im Einstellungsmenü.
- Neue Einstellung „Zielkreuz“: Der Mauszeiger über dem Spielfeld ist jetzt ein eigenes Zielkreuz mit dunklem Rand – auf jedem Boden gut zu sehen, auch auf hellen Turm-Ebenen. Farbe (Weiß, Gelb, Cyan, Grün, Magenta) und Größe (Normal, Groß) wählst du in den Einstellungen.
- Turm: Klangkulisse – im Feuer-Bereich (Ebenen 1–10) grollt es tief, Glut knistert, in der Ferne schlägt ein Hammer. Im Flutsaal (11–20) tropft es und Wasser rauscht fern, im Wurzelgewölbe (21–30) knarzt und rieselt es, im Donnersaal (31–40) summt es und ferner Donner grollt, im Nachtgewölbe (41–50) weht leiser Wind, im Frosthalle (51–60) heult der Wind und das Eis knackt, in der Sporenkeller (61–70) blubbert und tropft es, in der Sonnenempore (71–80) hallt ferner Chor und eine leise Glocke. Beim Betreten eines Raums erklingt ein kurzer Klang. Im Einstellungsmenü gibt es dafür die eigene Lautstärke „Umgebung“ (Standard leise). Das ist keine Musik.
- Turm: Lebendige Räume in den Bereichen 1–5 (Ebenen 1–50): Felsen und Säulen haben Licht und Schatten aus einer Richtung, von Hand gesetzte Gegenstände erzählen kleine Geschichten, jeder Raum hat 2–3 Lichtinseln und dunkle Ecken. Halle der Glut (1–10): Kohlebecken sind Metallschalen mit flackernder Glut, dazu Schmiede-Werkzeug, Ketten, Schlacke, ein umgestürztes Becken und zerbrochene Klingen; Lava fließt und blubbert, es gibt Funkenregen und rieselnden Staub, und Asche weicht dir aus. Flutsaal (11–20): Becken mit erhabenem Steinrand, Lichtspiel auf dem Wasser, Tropfen ziehen Ringe und fallen von der Decke, Algen an Säulen, dazu Netze, Muscheln, zerbrochene Fässer. Wurzelgewölbe (21–30): bemooste Felsen und Säulen, die Wurzelwand ist kühler (olivgrün) und hat jetzt einen Durchgang für bessere Sicht; Glühwürmchen in den Lichtinseln, rieselnde Erde, dazu Wurzelgeflecht, Pilze, Spitzhacke und eine umgekippte Lore. Donnersaal (31–40): Spulen aus Kupfer mit Isolator und Patina, an denen Funken springen, dazu Kupferdraht, verbrannte Spulen und Brandflecken. Nachtgewölbe (41–50): Laternen mit Glaskäfig flackern und leuchten etwas heller, halbdurchsichtiger Nebel zieht über den Boden, dazu Kerzenstummel, Spinnweben und kaputte Laternen. Bei Effektqualität „Niedrig“ (oder der Systemeinstellung „weniger Bewegung“) bleibt es ruhig; ist „Blitze“ aus, flackert das Licht sanfter.
- MIMO-Dimension: Wellen-Prämien – beim ersten Abschluss der Bosswellen 20, 30, 40 … gibt es einmalig einen MIMO-Gegenstand für deine Klasse und Welle × 1.500 Glüglü (Welle 20: 30.000). Einmalig je Spielstand, auch nach Prestige oder „Zurücksetzen“ nicht noch einmal. Wer schon weiter ist, bekommt die offenen Prämien beim nächsten Wellenabschluss in MIMO nachgezahlt. Die Weltkarte zeigt, bis zu welcher Welle du sie erhalten hast.
- Desktop-Version: Kleine Updates können jetzt direkt im Spiel geladen werden. Unter Einstellungen wählst du bei „Updates“ zwischen „Aus“, „Nur Hinweis“ und „Updates laden“. MIMO prüft jedes Update auf Echtheit und startet nie von selbst neu: Du entscheidest, wann die neue Version startet, und siehst danach einmal die Patchnotes. Startet eine neue Version nicht, wechselt MIMO selbstständig zur vorigen zurück. Mit „Vorige Version starten“ in den Einstellungen wechselst du selbst zurück, solange deine Spielstände dazu passen.
- Turm, Bereiche 1–4 (Ebenen 1–40: Glut, Flut, Wurzel, Donner) haben eigene Gegner statt geliehener: je Bereich vier Gegnerarten, zum Beispiel Lavagolem und Feuerspinne in der Glut, Sirene und Nesselqualle in der Flut, Tunnelwurm und Felswächter in der Wurzel, Blitzläufer und Wolkenreiter im Donner. Eigene Elite und Mini-Bosse stehen in eigenen Einträgen weiter unten.
- Neue Gegner-Fähigkeiten im Turm: Bodenzonen wie Lavaspur, Glutnetz, Funkenreihe, Wurzeln, Felseinschläge und springende Strahlen – immer mit Vorwarnung von mindestens 1 Sekunde in der gewohnten Warnform. Sprünge zeigen vorher einen Landeschatten. Gegner setzen Deckungsblöcke (Schlackeblock, Steinsäule), schützen sich mit einer Schutzschale, geben Verbündeten ein Blasenschild, verbinden sich mit Stromlinien und verstärken Nachbarn mit einer Tempo-Aura.
- Turm: Wurzeln halten dich höchstens 1,2 Sekunden fest (mit Vorwarnung, danach kurze Schutzzeit). Fähigkeiten und Sprung funktionieren auch gefesselt weiter.
- Turm, Bereiche 5–7 (Ebenen 41–70: Nachtgewölbe, Frosthalle, Sporenkeller) haben eigene Gegner statt geliehener. Nachtgewölbe: Nebelschleicher (getarnt, nur die helle Kontur ist zu sehen, bis er nah ist), Portalmagier (öffnet angekündigte Portale, aus denen Schattenlinge kommen – nie direkt neben dir), Schleierträger (Schild vorn – umlaufen!) und Flüsterschatten (verkleinert den Lichtkreis, solange er lebt; höchstens einmal, nie unter eine Mindestgröße). Frosthalle: Eiswolf (Rudel, Bisse kühlen dich ab – Kälte-Stapel), Schneehexe (Frostfeld), Gletscherklotz (Eiswand für 4 Sekunden, sperrt dich nie ein) und Kristallmutter (Eiskristalle, die platzen, wenn du sie nicht zerstörst). Sporenkeller: Sumpfnatter (Giftlache, die langsam wächst), Netzkriecher (Netz bremst), Sporenpilz (treibende Giftwolke) und Seuchenklumpen (Gift um sich herum, im Tod eine Wolke).
- Turm, Bereiche 8–10 (Ebenen 71–100: Sonnenempore, Zahnradsaal, Saal der Risse) haben eigene Gegner statt geliehener. Sonnenempore (Licht): Lichtschildner (Schild vorn, stößt dich beim Ansturm zurück – umlaufen!), Speerspringer (springt heran und wirft eine angekündigte Speerlinie), Sturzengel (Lichtperlen; hält einen langsam drehenden Lichtstrahl, die Pfeilspitze zeigt die Drehrichtung) und Schimmerblase (Schwarm, legt einem Verbündeten eine Schildblase um). Zahnradsaal (Maschinen): Salvenbot (3er-Salve mit Laserpunkt, der kurz vor dem Schuss stehen bleibt), Bolzenturm (festes Geschütz, dreht sich langsam, schießt nur mit freier Sicht, zerstörbar), Sägeschreck (wirft ein Sägeblatt, das zurückkommt, plus Ansturm) und Minenleger (legt Minen, die bei Annäherung kurz piepen und dann explodieren – nie direkt neben dir). Saal der Risse (Chaos): Wechselbalg (wechselt das Element bei jedem Angriff, die Farbe kündigt es an), Risswandler (tauscht mit einem weit entfernten Verbündeten den Platz, zwei Portale warnen vorher), Scherbenkern (zerfällt in zwei Scherbchen, begrenzt) und Wirrseher (eingebaute Raserei: unter 30 % Leben schneller und stärker; Stoßwelle nach vorn). Auf den Boss-Ebenen 80, 90 und 100 fehlen die Bereichsgegner mit Sondermechanik (Sturzengel, Bolzenturm, Wechselbalg, Risswandler, Scherbenkern).
- Turm, Ebene 10 (Halle der Glut): Eigener Boss Pyrkarun, der Aschedrache, in drei Phasen (Flügel bei 60 % Leben, Glutkern bei 25 %). Er schmilzt die Ambosse zu Lavapfützen, die zu Basaltblöcken erstarren – rammt er einen Block, ist er kurz betäubt und nimmt mehr Schaden. In Phase 3 kommt die Lavaflut: Rette dich auf eine der 8 Basaltinseln oder in die Mitte (Warnungen dauern mindestens 1 Sekunde, Diener des Nekromanten nehmen vom Boss nur halben Schaden und weichen Warnflächen aus). Ein Ruf erinnert dich daran, den Drachen in einen Basaltblock zu locken – sein Ansturm zieht leicht zu Blöcken nahe der Linie zu dir.
- Turm, Ebene 30 (Wurzelgewölbe): Eigener Boss Torgrund, der Erdtitan – ein gepanzerter Felsriese. Nach Beben und Felsrolle liegt sein Kern kurz frei: Zerstöre die Kristalle, sie erlöschen nacheinander. Er wirft Säulen aus der Arena, reißt Erdspalten auf, die später zu Abgründen werden, und löst Doppelbeben mit zwei Wellen aus.
- Turm, Ebene 40 (Donnersaal): Eigener Boss Voltharr, der Donnergott. Er kämpft im Takt – jeder Angriff beginnt auf einem sichtbaren Schlag. Er springt auf die Spulen der Arena (im Sprung nimmt er weniger Schaden), wirft seinen Hammer als Bumerang und lässt Stromwände zwischen den Spulen entstehen. Dazu kommt das Gewitterrad. In der letzten Phase zerstört seine Überladung Spulen, und er schleudert Hämmer an Ketten.
- Turm (Flutsaal): Eigener Boss Merduun, die Gezeitengorgone – eine Schlange mit versteinerndem Blick. Wer sichtbar in ihrem Blick steht, wird langsamer (Versteinerung, nie Betäubung); hinter Felsen und Säulen bist du sicher. Ab der zweiten Phase wechseln Flut und Ebbe: Bei Flut taucht sie durch die Wasserbögen, bei Ebbe strandet sie und ist kurz verwundbarer. Die Springflut rollt als Wasserwand über die Halle – nur im Windschatten der Steine bist du sicher („Hinter die Steine!“). Wer bei einem Gezeitenwechsel im Wasser steht, wird schadlos an Land gesetzt.
- Turm (Frosthalle): Eigener Boss Isvaldra, die Reifwitwe. Ihre Eislanze zerplatzt an Eisblöcken in Splitter. Ab der zweiten Phase steigt die Kälte und macht dich langsamer – in den Wärmekreisen taust du auf. Sie lässt Wärmekreise gefrieren, aber nie alle. Der Blizzard verstärkt die Kälte („Zu den Wärmekreisen!“). Ihr Zapfenkranz fällt unter dir und rings um dich nieder – es bleibt immer ein Ausweg, und stehen gebliebene Zapfen geben kurz Deckung. Nach dem Blizzard (in der letzten Phase auch nach der Doppellanze) ist sie erschöpft und besonders verwundbar. In der letzten Phase verschmilzt sie mit ihrem Thron und lässt neue Eisblöcke wachsen.
- Turm: Eigene Eliten in drei Bereichen. Sie können mehrfach je Ebene vorkommen, aber nie zwei gleiche gleichzeitig und höchstens zwei Eliten auf einmal im Raum. Brandhüter (Halle der Glut): ein Basalt-Träger mit Kohlenkorb – wirft Glutkohlen (brennende Felder), schwingt eine Kettenkugel um sich und wirft seinen Korb als Deckungsblock ab, danach ist er kurz erschöpft. Steinhirte (Wurzelgewölbe): ein Hirsch mit Wurzelgeweih – pflanzt eine Wurzelwand zwischen sich und dich (sie sperrt dich nie ein), sät zerstörbare Wurzelsamen um dich, die sonst platzen und dich kurz fesseln, und stampft um sich. Polwächter (Donnersaal): ein Magnet-Ritter, der den Pol wechselt – Plus zieht dich in einem Kegel heran und entlädt sich, Minus stößt dich mit einem Ring weg; das Zeichen auf seiner Brust zeigt den nächsten Pol. Außerdem verbindet er sich mit einer Magnetkette (Stromlinie) mit einem anderen Gegner. Er ersetzt die geliehene Gewitterwolke. Gemeinsame Regeln: Nach jedem Manöver macht ein Turm-Elite eine kurze Pause (nur im Nahkampf). Nach seinem schwersten Manöver ist er erschöpft – eine Plakette mit Doppelpfeil nach unten zeigt es, die Gestalt sinkt ein und wird grauer – und nimmt in dieser Zeit mehr Schaden. Der Nahkampf trifft selten und mäßig. Die Eliten ersetzen im Turm in Bereich 1 und 3 den Todesritter.
- Turm: Eigene Mini-Bosse mit Namen, Lebensbalken und kurzem Phasenauftritt – jeweils zwei Phasen (ab halbem Leben beginnt Phase 2), ohne Trophäe. Ebene 5, Skorvash, der Rußläufer (Salamander, Säulenhalle): Rußsturm mit Rußspur – prallt er gegen eine Säule, ist er kurz betäubt und nimmt mehr Schaden, die Säule zerfällt (höchstens zwei je Kampf); dazu Schwanzpeitsche und Funkenregen in einer Reihe. Phase 2: Häutung (Funkenring), Glutsprung mit Landeschatten und Glutnetz. Ebene 25, Ylvara, die Dornenmutter (Pflanze, Geröllhalde): Samenmörser – aus den Einschlägen hüpfen Keimlinge (begrenzt, sie verwelken mit ihr), dazu Wurzelgriff (Fessel) und Rankenpeitsche. Phase 2: Die Blüte öffnet sich, Wurzelsprung unter der Erde, wachsende Dornenfelder (begehbar, sie bremsen und brennen) und Pollenwolke (bremst). Ebene 35, Vrenn, der Zitteraal (Aal mit Gliedern, Spulenquadrat): schlängelt sich in einer angekündigten S-Kurve durch den Raum und hinterlässt Funken; an einer Spule endet der Sturm (ohne Betäubung). Dazu Schweifpeitsche und Funkenseen. Phase 2: ein zweiter Kopf am Schwanz – Kopftausch (zweiter Sturm vom anderen Ende) und Funken-Salve. Die Mini-Boss-Ebenen 5, 25 und 35 haben jetzt einen festen Raum (Säulenhalle, Geröllhalde, Spulenquadrat).
- Turm: Neue Eliten in drei weiteren Bereichen. Muschelbrecher (Flutsaal, Ebenen 11–19): eine Krabbe, die Blasenfelder legt und schwer anstürmt. Splitterjäger (Frosthalle, Ebenen 51–59): wirft Speerreihen, hinterlässt Splitterfelder und zieht Schneewälle hoch, die dich nie einsperren. Mahlsteinträger (Sporenkeller, Ebenen 61–69): hüllt sich in eine Staubwolke, legt Staubfelder und rollt nach seinem Ansturm einen Mahlstein als Deckung ab.
- Turm: Drei neue Mini-Bosse. Ebene 15, Kelvorn, der Tiefenangler (Flutsaal): ein Angler mit leuchtendem Köder, der zuschnappt; schnappt er gegen eine Säule, zucken daneben Köderblitze auf, und seine Tinte verlangsamt dich. Ab der Hälfte seines Lebens ruft er einen Schwarm Tiefenquallen und stößt dich mit einem Sogstoß weg. Ebene 55, Kaldrum, der Eiszahn (Frosthalle): ein Eis-Mammut. Prallt es beim Sturm gegen eine Säule, fallen ringsum Zapfen – lass es gegen Säulen laufen, aber bleib nicht daneben stehen. Ebene 65, Gresmol, der Fäulnisbalg (Sporenkeller): eine Kröte, deren Sprünge und Wälzen Fässer zerbrechen, die zu Giftlachen werden – aber nur wenige je Kampf. Ab der Hälfte bläht sie sich auf und spuckt treibende Gasblasen.
- Turm: Neue Eliten in zwei weiteren Bereichen. Sargschlepper (Nachtgewölbe, Ebenen 41–49): wirbelt Grabstaub um sich auf, lässt Knochen in einer Reihe aus dem Boden stoßen und rammt dich mit seinem Sargdeckel. Glockenträger (Sonnenempore, Ebenen 71–79): schlägt seine Glocke, wirft Marmorscherben und stürmt schwer an. Nach dem Ansturm sind beide kurz erschöpft.
- Turm: Zwei neue Mini-Bosse. Ebene 45, Nyxara, die Grabmotte (Nachtgewölbe): Prallt sie im Sturzflug gegen eine Säule, rieselt ringsum Grabstaub. Ab der Hälfte ihres Lebens wirft sie Schuppenfächer, springt flatternd auf dich zu und hinterlässt wandernde Staubwolken, die dich bremsen. Ebene 75, Aurivar, der Tempellöwe (Sonnenempore): Sein Ansturm lässt an Altären Marmorsplitter springen, seine Krallenspur läuft auf dich zu. Ab der Hälfte sträubt er die Mähne, springt dich an, schlägt mit beiden Pranken zu und brüllt.
- Turm: Neue Eliten in den letzten beiden Bereichen. Kesselheizer (Zahnradsaal, Ebenen 81–89): lässt Überdruck ab, schießt Nieten in einer Reihe und rammt dich mit seinem Kessel. Schollenwächter (Saal der Risse, Ebenen 91–99): trägt eine Bodenplatte als Schild, schlägt um sich, reißt eine Bruchspur auf und stürmt schwer an. Nach dem Ansturm sind beide kurz erschöpft. Damit haben alle zehn Bereiche eigene Eliten und Mini-Bosse.
- Turm: Zwei neue Mini-Bosse. Ebene 85, Tickwerk, der Unruhkäfer (Zahnradsaal): Prallt sein Aufziehsturm gegen einen Zahnradblock, springen ringsum Zähne ab. Ab der Hälfte seines Lebens klappt der Panzer auf, und er springt, schlägt mit seinen Zeigern und tickt um sich. Ebene 95, Ysgrul, der Rissrochen (Saal der Risse): gleitet über das Feld, während die Kanten bröckeln, und lässt an Felssplittern Rissfunken springen. Ab der Hälfte reißen seine Schwingen auf, und er verschießt Stachelfächer.
- Turm (Nachtgewölbe): Eigener Boss Umbrakhal, der Nachthetzer, auf Ebene 50 – ein dreiköpfiger Schattenhund. Er hetzt dich mit drei Sprüngen, legt ein Mondkreuz über dich und lässt bei Neumond die Hälfte der Halle zuschlagen („raus aus den roten Feldern!“). Ab der zweiten Phase ruft er Scheinbilder, mit denen er den Platz tauscht: Ein Treffer löst sie auf, und Licht entlarvt sie – locke sie zu Laternen, Mondflecken oder ins Licht des Mondkreuzes. In der letzten Phase löscht er die Laternen und es wird dunkler. Stell dich kurz neben eine erloschene Laterne, um sie wieder anzuzünden: Das blendet ihn kurz, er nimmt mehr Schaden, und brennende Laternen schützen dich bei Neumond.
- Turm (Sporenkeller): Eigener Boss Morbarg, der Schimmelfürst, auf Ebene 70. Er legt einen Pilzgarten an: Ableger mit sichtbarer Reife-Uhr, die zu Giftwolken platzen, wenn du sie nicht vorher zerstörst (Warnung 2 Sekunden, höchstens drei Wolken gleichzeitig). Ab der zweiten Phase lässt er in der Erntezeit alle Ableger auf einmal reifen und füllt Pfützen mit Gift, in denen sie schneller reifen. In der letzten Phase platzt sein Hut auf, und die Sporenwelle treibt große Wolken über die Arena. Nach seinem Sprung und nach dem Aura-Atem ist er kurz verwundbarer.
- Turm (Sonnenempore): Eigener Boss Solvarael, der gefallene Erzengel, auf Ebene 80. Ein Gnadenkegel aus Licht wandert durch die Halle: Wer darin steht, nimmt nur halben Schaden, und beim Himmelssturz ist er der sicherste Ort. Dazu drehen sich Lichtbalken, Schwerter hageln herab und lassen kurz Trümmer als Deckung liegen, und Federn fliegen in alle Richtungen. In der zweiten Phase hüllt er sich in einen Federkokon und ist unverwundbar, bis du seine vier Lichtstelen zerstört hast – danach ist er lange verwundbar. Beim Urteil retten dich fünf Lichtkreise. In der letzten Phase kehrt es sich um: Erst in die Kreise, dann schnell wieder hinaus!
- Turm (Zahnradsaal): Eigener Boss Ferrumgor, der Maschinenkoloss, auf Ebene 90. Er fährt auf seiner Schiene hin und her und baut den Raum um: Kolben schieben sich als Wände heraus, mal eine Reihe, mal ein ganzer Irrgarten. Die Wände sind auch deine Deckung, denn Geschütze und Rasterfeuer enden an ihnen. Fließbänder schieben dich zur Seite. In der zweiten Phase wirft er seine Arme ab und schleudert sie nach dir – zerstörst du einen Arm, verliert er einen Teil seines Lebens. In der letzten Phase steigt er herab: Nach Stampfer und Dampfstoß liegt sein Kern frei, und er nimmt mehr Schaden.
- Turm (Saal der Risse): Der letzte Boss wartet auf Ebene 100 – Vorgrath, der Chaosfürst, in vier Phasen. Er trägt zwei Seiten: Die Kaltseite kämpft mit Lanzen und Wellen, die Glutseite mit Feuer und Fels. Ring und ausgebreiteter Flügel zeigen, welche gerade kämpft. Er kennt Angriffe der anderen Turm-Bosse, ruft Klone, die ein Treffer auflöst, tauscht mit ihnen den Platz und öffnet Zeitrisse, in denen alle Geschosse langsamer fliegen – auch deine. In der dritten Phase zerbricht die Arena in Schollen, die nur noch Stege verbinden, und die Seiten tauschen ihre Kräfte. Zuletzt verschmelzen Kälte und Glut, und der Rissregen bricht von außen herein: Rette dich in die Mitte! Damit haben alle zehn Bereiche ihren eigenen Boss.
- Turm: Turmsiegel (◈) sind die eigene Währung des Turms. Du bekommst sie für geschaffte Ebenen, besiegte Gegner, Bosse und neue Bestleistungen, sie bleiben auch nach einem Tod. Der erste Sieg über jeden Turm-Boss bringt dazu einmalig das Unikat seines Bereichs, einen großen Schwung Siegel und einen eigenen Titel, zum Beispiel „Aschebezwinger“.
- Turm: Bereichs-Ausrüstung. Die Hälfte der epischen und legendären Teile eines Turm-Bosses stammt aus seinem Bereich und trägt einen festen Namen: eine eigene Waffe für jede Klasse (zum Beispiel Flammenklinge, Glutbogen, Glutstab, Aschenklinge, Feuerpeitsche, Glutfächer) und ein Rüstungsteil je Bereich (zum Beispiel Lavapanzer). Die Werte entsprechen normalen Teilen derselben Seltenheit. Im Tooltip steht, aus welchem Bereich das Teil stammt.
- Turm: Unikate der Turm-Bosse. Der erste Sieg über jeden Turm-Boss schenkt dir das Unikat seines Bereichs: neun legendäre Unikate mit eigenem Effekt (Basaltschwinge, Gezeitenschuppe, Steinherz, Donnerhammer, Nachtfang, Reifkrone, Schimmelhut, Seraphfeder, Getriebeherz) und auf Ebene 100 die MIMO-Krone „Chaoskrone“ mit dem neuen Effekt „Chaosriss“: Höchstens alle 4 Sekunden reißt ein Treffer einen Riss auf, der 200 % des Trefferschadens im großen Umkreis verursacht. Trägst du zwei Teile mit demselben Effekt, gilt das seltenere. Wie alle legendären und MIMO-Teile werden die Unikate nie automatisch verkauft.
- Turm: Neues Turm-Menü. Links stehen die zehn Bereiche mit ihrem Boss, rechts der gewählte Bereich mit Bossbild, seinen zehn Ebenen, deiner besten Ebene, den Versuchen und der Beute: Chancen je Seltenheit, Turmsiegel und beim ersten Sieg das Unikat des Bereichs. Du wählst jetzt, wo dein Lauf beginnt: am Anfang jedes Bereichs, dessen vorherigen Boss du mit dieser Klasse schon besiegt hast (zum Beispiel „Lauf starten (Ebene 31)“). Noch nicht erreichte Bosse bleiben Silhouetten.
- Turm: Quillons Kammer – der Siegelkrämer Quillon verkauft dir Bereichs-Ausrüstung für Turmsiegel. Für jeden Bereich, dessen Boss du auf diesem Spielstand besiegt hast, gibt es einmal die Waffe deiner Klasse und das Rüstungsteil, jeweils Episch (150 bis 330 Siegel) und Legendär (560 bis 1.460 Siegel, höhere Bereiche kosten mehr) – zusammen 25.000 Siegel. Dazu kommen drei Titel: „Quillons Stammgast“ (300), „Siegelhüter“ (500) und „Turmlegende“ (800). Quillon findest du oben rechts im Turm-Menü und in der Rast. Vor jedem Kauf zeigt er dir Platz, Item-Stufe und die möglichen Werte samt Vergleich mit deinem angelegten Teil (auch mit Controller). Bei vollem Inventar werden keine Siegel abgezogen. Nach einem Prestige kannst du gekaufte epische Teile erneut kaufen; Legendäres und Titel gibt es nur einmal.
- Turm: Quillon hat jetzt drei Reiter – Ausrüstung, Vorräte und Kosmetik. Unter „Vorräte“ gibt es den Heiltrank (25 Siegel, heilt 15 % deines Lebens, 20 Sekunden Abklingzeit, höchstens 3 je Lauf) und vier Kampf-Buffs: Zorn der Glut (+20 % Schaden), Steinhaut (−15 % erlittener Schaden), Windschritt (+15 % Lauftempo) und Klarer Geist (+20 % Abklingtempo). Trank und Buffs wirken nur in einer Turm-Ebene: Taste X bzw. Controller X trinkt, Taste V bzw. linker Stick (drücken) wirkt alle vorrätigen Buffs, jeden einmal je Lauf. Beides lässt sich in den Einstellungen neu belegen, Vorrat und Abklingzeit siehst du rechts neben der Fähigkeitsleiste. Außerdem verkauft Quillon einmal am Tag Materialien aus jedem Bereich, dessen Boss du besiegt hast, sowie zwei Abzeichen und zwei Namensrahmen, die du über deiner Spielfigur trägst und jederzeit an- oder ablegst.
- Turm: Neue Herausforderungen – „Turmgänger“ (Ebene 10), „Halber Weg nach oben“ (Ebene 50, mit legendärem Item), „Turmspitze“ (Ebene 100, mit MIMO-Item), „Turmbosshatz“ (25 Turm-Bosse, Titel „Turmjäger“) und „Sechs Wege hinauf“ (mit allen 6 Klassen Ebene 10, Titel „Meister aller Wege“) sowie ein neuer geheimer Erfolg. In der Rangliste steht jetzt auch der Turm: höchste Ebene je Klasse, mit dem Hinweis „ab Ebene …“, wenn du nicht ganz unten gestartet bist.
- Turm: Bosse und Mini-Bosse haben eine eigene Beute. Ein Boss lässt immer drei Teile fallen, mindestens episch, ein Mini-Boss zwei. Ab Bereich 4 kann auch ein MIMO-Teil dabei sein. Die Chancen des nächsten Bosses stehen im Turm-Menü. Epische Teile, die nach dem Boss noch am Boden liegen, kommen in deinen Beutel, solange dort Platz ist.
- Turm, Saal der Risse (Bereich 10, Ebenen 91–99): Die Kanten bröckeln. Randstücke des Bodens reißen erst sichtbar (Risse wachsen, weiß gestrichelter Rand, das Stück zittert) und brechen dann in den Abgrund. Wer noch darauf steht, wird auf sicheren Boden gerettet und verliert dabei etwas Leben, aber nie das letzte. Je höher die Ebene, desto mehr Stücke und desto kürzer die Warnung, auf den obersten Ebenen brechen zwei gleichzeitig. Beute rutscht auf sicheren Boden, nichts geht verloren. Bei „Weniger Effekte“ ist es ruhiger.
- Turm: Schwierigkeitsstufen II und III. Wer Ebene 100 schafft, schaltet die nächste Stufe frei und wählt sie oben links im Turm-Menü (auch mit LB/RB). Stufe II: Gegner mit 13-fachem Leben und 3,3-fachem Schaden, 1,5-mal so viele Turmsiegel, Beute mit Gegenstandsstufe +30. Stufe III: Leben ×169, Schaden ×10,9, dreimal so viele Siegel, Gegenstandsstufe +90. Jede Stufe hat ihre eigene beste Ebene je Klasse. Erstsieg-Belohnungen gibt es nur einmal je Bereich, über alle Stufen.
- Turm-Ausrüstung lässt sich im Crafting (Reiter „Verbessern“) bis +10 aufwerten. Das kostet Glüglü und Turmsiegel statt Material: von 10.000 Glüglü und 50 Turmsiegeln für +1 steigend bis rund 207.000 Glüglü und 1.033 Turmsiegel für +10.

### Balance
- MIMO-Dimension: Die Gegenstandsstufe der Beute steigt jetzt mit der Welle (18 + 4 je Welle: Welle 20 → 98, Welle 50 → 218, vorher Welle + 18). Bisher lohnte sich der Sturmgipfel für Ausrüstung mehr als die schwerste Welt. Die Höchstwerte der Gegenstände bleiben unverändert.
- Waldläufer: Der Pfeilschuss (Grundangriff) hat auf Rang 3 jetzt „Mehr Reichweite (+120)“ statt „Zwei Pfeile“. Kritische Treffer machen ×1,6 statt ×2,2 Schaden, der Pfeil 9 statt 10 Grundschaden (Krit-Chance bleibt bei 35 %). Gegen Bosse trafen beide Pfeile den großen Körper und die hohen Krit-Werte stapelten sich mit dem Krit-Schaden der Ausrüstung: An Aeryx, dem MIMO-Wächter und den Sturmgipfel-Bossen machte der Waldläufer etwa 50–110 % mehr Schaden als der Durchschnitt der Klassen. Jetzt liegt er im Rahmen (höchstens etwa +15 %) und gehört gegen Gruppen weiter zu den stärksten Klassen.
- Turm: Flammenwicht und Sirene treffen etwas schwächer und seltener, ihre Geschosse sind langsamer und leichter auszuweichen. Die Funkenreihe hat 3 statt 4 Felder und kommt seltener.
- Turm: Alle Verlangsamungen zusammen bremsen dich höchstens auf die Hälfte – auch mit Kälte und Netz zusammen.
- Prestige: Die Hälfte deiner Boss-Trophäen bleibt erhalten (abgerundet; von 11 bleiben 5). Bisher gingen alle verloren.

### Verbesserungen
- Der gemalte Boden der „Halle der Glut“ im Turm wirkt natürlicher: ruhige Mitte, große Platten innen und kleinere Bruchstücke zum Rand hin, weiche Kanten und wenige feine Risse. Der Lava-Schein ist dezenter, Hindernisse sind etwas heller. In der Mitte hat der Boden etwas mehr Tonvariation.
- Gegenstände am Boden der Turm-Räume (Bereiche 1–5) sind größer, liegen eher am Rand und werfen keinen Schatten mehr, damit sie nie wie Hindernisse wirken; nur kleine Glanzpunkte dürfen leuchten. Die Bodenzeichen in der Raummitte sind stark zurückgenommen und wirken wie abgetretene Spuren. Die Spulen im Donnersaal sind heller und kontrastreicher, im Nachtgewölbe ist der Mondfleck dezenter.
- Turm-Räume werden beim Betreten vorbereitet, damit es im ersten Bild nicht ruckelt. Die Lava braucht weniger Speicher.
- Die Bossarenen der Ebenen 20, 30 und 50 haben eigenes Gelände: Ruinenpfeiler als Deckung (Ebene 20), Risse im Boden (Ebene 30) und Laternen (Ebene 50).
- Warnkreise über Lava und Abgründen sind deutlich besser lesbar: dunklere Unterlage und ein heller Außenring.
- Das Altartuch in der Bossarena auf Ebene 80 ist jetzt schieferblau, damit es nicht mit Seltenheitsfarben verwechselt wird.
- Turm: Es gibt eine Obergrenze für gleichzeitige Warnungen derselben Art, damit Fluchtwege lesbar bleiben: höchstens 3 Ansturm-Streifen, 2 Sog-Kegel, 3 Reihen, 2 Glutnetze, 2 Kettenstrahlen und 3 Stromlinien. Weitere Gegner warten mit dieser Fähigkeit, bis wieder Platz ist.
- Turm: Flächen mit Verlangsamung warnen 1,2 Sekunden vorher. Auf den Boss-Ebenen 50, 60 und 70 fehlen Flüsterschatten, Gletscherklotz und Sporenpilz, auf Ebene 70 auch der Netzkriecher.
- Turm: Feuergegner in der Halle der Glut sind auf dem dunklen Boden besser zu erkennen: helle Kontur und ein heller Glutkern. Der Lavagolem hat eine neue Gestalt (Schultern, Arme, Fäuste, Glutrisse), der Flammenwicht sieht jetzt wie eine Flamme aus, und der Felswächter hat eine eigene Form. Kettenmagier und Blitzläufer sind heller.
- Turm: Gift im Sporenkeller ist dunkelgrün und klar vom hellen Limettengrün der Heilung getrennt: Die Geschosse des Netzkriechers sind dunkel mit fahlem Rand, die Konturen von Sumpfnatter, Seuchenklumpen und Giftlachen sind gedeckter. Eiskristalle sind kleiner, sehen wie Eiszapfen aus und zeigen eine ablaufende Uhr, bis sie platzen; die Kristallmutter steht auf einem Sockel.
- Sicherung von vor 0.6: Bevor 0.6 einen Spielstand-Platz zum ersten Mal speichert, legt das Spiel dafür eine dauerhafte Sicherung an (Spielstand-Verwaltung → Exportieren). Sie lässt sich in Version 0.5.1 importieren; in der Desktop-Version liegt sie zusätzlich als Datei im Ordner „Sicherungen“. Sicherungskopien und Sicherungsdateien einer neueren Version werden von einer älteren nie durch einen älteren Stand ersetzt oder überschrieben.
- Ist der Speicher beim ersten Start von 0.6 voll, führt „Abbrechen“ jetzt ohne Änderung zurück zum Titelbildschirm. In der Desktop-Version reicht dann auch die Sicherungsdatei.
- Desktop: Die Meldung „Update wird geladen“ verschwindet, sobald das Update bereit ist oder fehlschlägt.
- Desktop-Testbau: Der Knopf „Verknüpfungen“ erscheint nur noch in der echten Desktop-Version, und die Statuszeile der Updates ist besser lesbar.
- Turm: Die Zahnblöcke im Zahnradsaal und im Kontrollraum sind etwas kleiner, damit Gegner seltener lange verdeckt sind.
- Turm, Frosthalle (Ebenen 51–60): Facettierte Eisberge mit Schneekappe und Wasserlinie statt der alten Eisblöcke – sie blockieren Laufen und Geschosse. Zusätzlich wachsen große Eisberge am Rand und in den Ecken aus der Wand, und der helle Kern aller Eisberge ist abgedunkelt (bläulich statt weiß). Die Bossarena bleibt unverändert.
- Prestige-Fenster: Eine Tabelle „Vorher → nachher“ zeigt, was ein Prestige jetzt bringt und was verloren geht – Prestige-Stufe und Punkte, Stufe, Boss-Trophäen, Schaden und Leben aus Stufe und Trophäen, Glüglü sowie die Zahl der normalen und epischen Items und Materialien. Die Sicherheitsabfrage nennt dieselben Zahlen.

### Fehlerbehebungen
- Die Desktop-Version erkannte sich bei einem kleinen Laufwerksbuchstaben im Pfad nicht und legte dann keine Sicherungsdateien an.
- Gegner werden nicht mehr durch Rückstoß oder Gedränge über Gräben und Lava geschoben.
- Der Begleiter des Bestienzähmers bleibt im Turm nicht mehr weit zurück: Ist er mehr als 650 Pixel entfernt, kommt er zu dir.
- Turm und Welten: Gegner, die keinen Weg zu dir finden oder sich hinter Hindernissen verstecken, tauchen nach einigen Sekunden an einer erreichbaren Stelle wieder auf – Ebenen enden nicht mehr in der Zeitgrenze, weil ein fester Gegner am Rand oder hinter Felsen steht. Feste Gegner entstehen nur noch an erreichbaren Stellen.
- Turm, Ebene 90: Die Pfeile auf dem südlichen Fließband zeigen jetzt in die richtige Richtung.
- Turm: Zwischen Deckungsblöcken der Gegner (Schlackeblock, Steinsäule, Felsbrocken, Eiswand) und dem Gelände der Bosse (Amboss und Lava bei Pyrkarun, Eisblöcke bei Isvaldra) konnte selten eine kleine abgeschlossene Bodentasche entstehen, in der man feststecken konnte. Ein Deckungsblock, der eine solche Tasche schließen würde, wird nicht mehr gesetzt; wächst Boss-Gelände nach, zerbrechen die Deckungsblöcke daneben.
- Turm: Das Ergebnis nach einem Lauf zeigt jetzt die Ebene, bis zu der du gekommen bist, und wie viele Ebenen du in diesem Lauf geschafft hast – auch wenn du nicht auf Ebene 1 gestartet bist.
- Turm: Feste Gegner (Sporenpilz, Geschützturm, Kristallmutter), die du von keiner erreichbaren Stelle aus treffen kannst, tauchen sofort an einer treffbaren Stelle wieder auf – auch wenn noch viele Gegner übrig sind. Sichtbare feste Gegner bleiben stehen.
- Turm: Nach einem Tod gleich zu Beginn einer Ebene steht hinter dem Ergebnis nicht mehr kurz „Ebene geschafft“.
- Herstellen und Verbessern: Misslingt danach das Speichern, warnt dich das Spiel jetzt.

## 0.5.1 (09.12.2026) – Desktop-Version

### Neu
- Desktop-Version zum Download: Auf der neuen Download-Seite (mimofantasy.de/download.html) lädst du MIMO kostenlos für Windows herunter – mit Schritt-für-Schritt-Anleitung und Erklärung, wie du deinen Spielstand aus dem Browser mitnimmst.
- Hinweis im Browser: Beim ersten Start erklärt der Titelbildschirm einmal, wie es weitergeht: Die Browser-Version bleibt dauerhaft spielbar, bekommt aber nur noch Fehlerbehebungen. Neue Inhalte gibt es ab 0.6 nur in der kostenlosen Desktop-Version für Windows. Danach bleibt der Knopf „Desktop-Version“ im Titelbildschirm. Auf Handy und Tablet spielst du einfach weiter im Browser.
- Desktop-Version für Windows als ZIP: Entpacken und MIMO.exe starten – keine Installation und keine Administratorrechte nötig. Beim ersten Start bietet MIMO an, eine Verknüpfung auf dem Desktop und im Startmenü anzulegen (auch später in den Einstellungen). Zum Entfernen löschst du einfach den Ordner; deine Spielstände bleiben erhalten (sie liegen im Benutzerordner).
- Hinweis auf neue Versionen (Desktop-Version): MIMO prüft beim Start, ob eine neue Version erschienen ist, und zeigt dann einen Hinweis mit Knopf zur Download-Seite (nie mitten im Kampf). Abschaltbar unter Einstellungen: „Automatisch nach Updates suchen“. Für eine neue Version entpackst du einfach das neue ZIP – deine Spielstände bleiben erhalten.

### Verbesserungen
- Desktop-Version: Vor „Spiel beenden“ fragt MIMO nach. Fenstergröße, Fensterposition und Vollbild werden gemerkt.
- Desktop-Version: Unter Mitwirkende werden Electron und Chromium genannt.
- Datenschutzerklärung und Impressum gelten jetzt auch für die Desktop-Version und erklären, was sie auf deinem PC speichert.

## 0.5 (09.12.2026) – Mondschweif

### Neu
- Entfesselte Gegner: Ab Welle 8 (in schwereren Welten früher) tauchen manchmal entfesselte Varianten normaler Gegner auf. Du erkennst sie am rot-goldenen Doppelring und an Symbolen über dem Kopf. Sie haben besondere Eigenschaften: Schnell (läuft schneller), Schild (muss zuerst gebrochen werden), Rasend (unter 30 % Leben schneller und stärker), Explodiert (beim Tod erscheint ein Warnkreis, nach einer Sekunde explodiert er – rechtzeitig raus), Teilt sich (zerfällt beim Tod in zwei kleinere Gegner) und Heilt (heilt Gegner in der Nähe in regelmäßigen Pulsen, erkennbar am Plus-Symbol und einem hellgrünen Ring; betäubte Heiler heilen nicht, Bosse werden nie geheilt). Ab Welle 30 haben sie selten zwei Eigenschaften, in der MIMO-Dimension häufiger – nie mehr als zwei. Besonders unfaire Paare (Heilt + Schild, Explodiert + Teilt sich) gibt es nicht.
- Neue Statistik im Journal: „Entfesselte besiegt“.
- Neue Klasse: Geistfüchsin „Mondschweif“, die sechste Klasse. Eine magische Fernkämpferin mit Fuchsfeuer. Jede Welle startet sie mit einem Schweif; Treffer und Siege laden Geistenergie (Leiste über den Fähigkeiten), bis zu neun Schweife. Jeder Schweif macht sie stärker (+2 % Schaden, Chance auf ein zusätzliches zielsuchendes Fuchsfeuer) und verstärkt ihre Fähigkeiten: Fuchsfährte (Sprint mit Spur aus Geistfeuer), Schweifpeitsche (Rundumschlag, mehr Treffer je Schweif), Fuchsgebrüll (Kegel-Welle, betäubt, bricht Schilde doppelt so schnell) und Geistglut (Aura, die Gegner in Brand setzt und dich je brennendem Gegner leicht heilt).
- Eigene Waffen der Geistfüchsin (Glöckchenstab, Fuchsmaske, Geisterfächer) können jetzt erbeutet werden; dazu das MIMO-Item „Glöckchen des Mondschweifs“.
- Talentbäume der Geistfüchsin: Fuchsfeuer, Täuschung und Erwachen mit je 15 Talenten auf 6 Ebenen. Dazu zwei Talent-Fähigkeiten: Irrlichterkreis (ein Ring aus Fuchsfeuer) und Trugbild (ein Spiegelbild lockt Gegner als Köder an und zerplatzt in Geistfeuer; Bosse lassen sich nicht locken).
- Drei Varianten des Neunschwanz-Erwachens als vierte Wahl auf Ebene 6: Irrlichtsturm, Tausend Trugbilder und Mondfinsternis.
- Meisterschaftstitel der Geistfüchsin: Schweifkaiser / Schweifkaiserin.
- Mondbann (Geistfüchsin, ab Stufe 10): Ein Kreis aus Mondlicht am Zielpunkt verwirrt Gegner 2,5 Sekunden (+0,1 Sekunden je Schweif) – sie greifen den nächsten Gegner an statt dich. Elite, Entfesselte und Mini-Bosse sind kürzer verwirrt, Bosse werden nur verlangsamt; verwirrte Heiler heilen nicht.
- Geistkugel (Geistfüchsin, ab Stufe 13): Lädt 1,2 Sekunden auf (du bist dabei langsamer, erneutes Drücken bricht ab), dann fliegt eine große Kugel mit Explosion. Sie verbraucht bis zu 4 Schweife, je Schweif mehr Schaden. Die Fähigkeitsleiste zeigt, wie viele Schweife sie verbrauchen würde.
- Neunschwanz-Erwachen (Ultimative der Geistfüchsin, ab Stufe 18, ohne Talent auf Taste G / Platz 5): Nur mit 9 Schweifen. 8 Sekunden lang bist du eine große Fuchsgestalt: +25 % Tempo, der Geistfunke wird zur Fuchsfeuer-Salve, Abklingzeiten laufen doppelt so schnell und die Schweifpeitsche schlägt immer 4-mal. Mit Porträt-Einblendung (abschaltbar wie bei den anderen Ultimativen). Danach bleibt 1 Schweif.
- Einstellung „Treffer-Stopp bei schweren Treffern“ (Einstellungen, Standard an): Bei kritischen Treffern gegen Elite-Gegner, Entfesselte, Mini-Bosse und Bosse, die mindestens ein Viertel des Gegnerlebens nehmen, sowie bei ultimativen Fähigkeiten und beim Phasenwechsel eines Bosses hält das Bild für einen Wimpernschlag an. Höchstens einmal pro Sekunde, damit es bei vielen kritischen Treffern im späten Spiel nicht dauernd stockt. Nie bei Schaden über Zeit.

### Balance
- Entfesselte geben 50 % mehr Erfahrung und Glüglü und haben eine etwas höhere Beute-Chance (die Seltenheit bleibt gleich).
- Für Elite-Quests und -Herausforderungen zählt ein Entfesselter als halber Elite-Kill (echte Elite zählen weiter ganz).
- In Bosswellen erscheinen keine Entfesselten mehr (wie schon in Mini-Boss-Wellen).
- Tempo-Kappe: Entfesselte Gegner mit „schnell“ oder „rasend“ werden nie schneller als die langsamste Klasse (normale Gegner weiterhin höchstens 90 %).
- Geistglut: Die Heilung je Puls beträgt höchstens 1,0 % statt 1,2 % der Lebenspunkte.
- Geistkugel stärker: 70 Schaden, +80 % je verbrauchtem Schweif, Abklingzeit 16 Sekunden statt 20. Sie verbraucht höchstens 4 Schweife.
- Neunschwanz-Erwachen: Abklingzeit 66 Sekunden (statt 20; da es im Erwachen die eigene Abklingzeit beschleunigt, ist sie real etwas kürzer), danach bleibt 1 Schweif (statt 3) – das Talent „Nachglühen“ lässt 3 Schweife.
- Geistfüchsin, Mondfinsternis: Die Abklingzeiten laufen im Erwachen 2,25-mal statt 2,5-mal so schnell.
- Geistfüchsin, Brandstapel: Die Geistflamme macht 70 statt 110 Schaden.
- Magier, Glutkern: Die Explosion bei 5 Brennstapeln macht 75 statt 150 Schaden.
- Die MIMO-Dimension wird erst freigeschaltet, wenn du im Sturmgipfel Welle 30 geschafft hast (bisher reichte der Sturmgipfel-Boss). Die Weltkarte zeigt deinen Fortschritt. Wer MIMO schon freigeschaltet hat, behält den Zugang.

### Verbesserungen
- Flüssigeres Bild bei vielen Gegnern: Normale Gegner werden deutlich schneller gezeichnet, ohne dass sich ihr Aussehen ändert – besonders spürbar bei vollem Spielfeld und auf schwächeren Rechnern.
- Entfesselte zeigen keinen Namen mehr über dem Kopf, nur noch den rot-goldenen Ring und ihre Symbole – im Gewühl deutlich übersichtlicher.
- Die kartenweiten Angriffe im Sturmgipfel (Himmelsriss, Donnernetz, Blitzkreise, Gewitterherz) und die Vorwarnung der Stromwände nutzen jetzt dieselbe gut lesbare Warnform wie alle anderen Angriffe.
- Die Regenbogenkristalle der MIMO-Dimension leuchten nicht mehr rot oder orange – keine Verwechslung mit Warnungen.
- Besser lesbare Warnkreise: Alle Angriffs- und Bodenwarnungen haben jetzt eine dunkle Kontur und einen hellen, pulsierenden Innenrand und sind auf jedem Boden (z. B. Vulkan, Sturmgipfel) gut zu sehen.
- Alle Ausrüstungsgegenstände haben eigene, gezeichnete Symbole statt Emojis – im Inventar, an der Ausrüstung, im Shop, beim Verbessern im Crafting, in der Ausrüstungsleiste im Kampf und als Beute am Boden. Im Shop, beim Verbessern, in der Ausrüstungsleiste und am Boden zeigt ein neuer Rahmen die Seltenheit: schlicht (Normal), violett leuchtend (Episch), Gold mit Eckzier (Legendär), Regenbogen mit Sternfunken (MIMO).
- Die Sandalen heißen jetzt Schleichschuhe – leise, weiche Lederschuhe. Vorhandene Sandalen werden automatisch umbenannt, Werte bleiben gleich.
- Treffer-Gefühl: Getroffene Gegner blitzen hell mit kurzem Ring auf; besiegte Gegner lösen sich in Funken auf, statt einfach zu verschwinden (Anzahl der Funken je Effektqualität).
- Licht: Im Schattenreich, in den Kristallhöhlen und in der MIMO-Dimension wird der Boden außerhalb eines Lichtkreises um dich dunkler (ab Effektqualität Mittel); deine Zauber und Geschosse erhellen den Boden. Gegner, Warnungen und deine Figur bleiben immer gut sichtbar.
- Geistfüchsin: Schweifpeitsche und Fuchsgebrüll ziehen Pinselstriche, ihre Zauber werfen Licht auf dunkle Böden, und in der Fuchsgestalt hinterlässt sie eine leuchtende Pfotenspur, die langsam verblasst.
- Geistfüchsin: Die Fuchsgestalt im Neunschwanz-Erwachen ist deutlich größer, mit klar erkennbarem Fuchskopf und einem lodernden Fächer aus neun Schweifen.
- Geistfüchsin: Angefangene Geistenergie bleibt erhalten, wenn Geistkugel oder Erwachen Schweife verbrauchen.
- Der Eisring „verlangsamt“ an Gegnern ist feiner, gestrichelt und hat einen dunklen Rand: Viele verlangsamte Gegner überladen das Bild nicht mehr, und auf hellen Welten wie dem Eisreich bleibt er gut zu sehen (alle Klassen).

## 0.4 (04.12.2026) – Sturmgipfel

### Neu
- Neue Welt: Sturmgipfel. Er liegt zwischen den Kristallhöhlen und der MIMO-Dimension und öffnet sich, sobald du den Kristallwächter besiegt hast. Der Erstsieg bringt 11.000 Glüglü und ein legendäres Item.
- Wetter auf dem Sturmgipfel: Windböen schieben dich und die Gegner in eine Richtung, Blitze schlagen in markierte Kreise ein und treffen alle darin – locke Gegner hinein. Beides beginnt ab Welle 3, kündigt sich immer an und ruht in Wellen mit Boss oder Mini-Boss.
- Sechs Gegner leben auf dem Sturmgipfel: Der Funkenwicht explodiert, und die Entladung springt auf Nachbarn über. Der Windgeist stößt dich beim Treffer weg. Der Donnerschamane ruft Blitze auf deine Position. Der Blitzgolem schlägt auf den Boden und verschießt einen Funkenring. Die Gewitterwolke (Elite) zeichnet Blitzlinien und Kreuze. Die Sturmharpyie schießt Federn. Jeder Angriff kündigt sich in Rot oder Orange an.
- Zwei eigene Mini-Bosse auf dem Sturmgipfel, jeder mit drei Phasen und großem Auftritt: Der Zyklonwächter schickt wandernde Wirbel los, die dich anziehen, stürmt im Wirbel heran und saugt alles zu sich, bevor eine Druckwelle es wegstößt. Der Blitzschmied rammt Blitzstäbe im Ring um dich in den Boden, die sich zu Stromwänden verbinden – zerstörst du einen Stab, reißt die Wand auf. Dazu kommen Hammerschlag, Funkenregen und Blitzlinien. Wer wegläuft, kommt immer frei.
- Neuer Endboss auf dem Sturmgipfel: Sturmfürst Aeryx, ein riesiger Donnervogel mit drei Phasen. Er jagt dich mit Sturzflügen, Federhagel und einem Orkan voller Trümmer, malt dann Blitzmuster über die ganze Arena – Donnernetz, Blitzkreise und den Himmelsriss mit wenigen sicheren Ruhepunkten – und zieht zuletzt eine Sturmwand um dich zusammen, deren Mitte ruhig bleibt. Jedes Muster kündigt sich über eine Sekunde vorher an und lässt immer einen Weg frei.
- Jeder Sieg über Aeryx hat eine Chance von 5 % auf eine zusätzliche MIMO-Waffe für deine Klasse, beim Erstsieg 15 %. Die Chance steht in der Weltkarte.
- Ausrüstung vom Sturmgipfel hat ein eigenes Aussehen mit Blitzadern und Gewitterglühen. Dazu kommen die Materialien Gewitterstein und Blitzherz mit zwei neuen Rezepten, darunter die legendären Sturmstiefel.
- Neue ultimative Fähigkeit für den Krieger: Kriegsbanner. Schockwelle beim Aufstellen, im Bannerkreis bist du stärker und zäher, Kills im Kreis verlängern es, am Ende folgt eine zweite Schockwelle.
- Neue ultimative Fähigkeit für den Waldläufer: Jagdmond. Jeder Schuss teilt sich in 3 durchbohrende Pfeile (je 60 % Schaden) und setzt Mondmale, am Ende trifft der Mondfall alle markierten Gegner.
- Ultimative Fähigkeiten: Schwarzes Loch (Magier), Schattenmonarch (Nekromant) und Bund der Wildnis (Bestienzähmer) haben einen eigenen Platz mit eigener Taste, am Handy den goldenen Knopf. Deine vier anderen Plätze bleiben frei.
- Beim Auslösen der ultimativen Fähigkeit erscheint am Bildrand kurz das Porträt deiner Klasse. In den Einstellungen abschaltbar.
- Neuer Titelbildschirm mit drei Spielstand-Plätzen und Charaktervorschau: Dein bisheriger Spielstand liegt auf Platz 1.
- Spielstände verwalten: umbenennen, kopieren, exportieren, importieren, löschen und Sicherungen wiederherstellen – auch die von vor 0.4.
- Controller im Kampf: linker Stick läuft, rechter Stick zielt (Auslenkung = Entfernung), RT greift an, LT, LB, RB und A wirken Fähigkeiten, Y die Ultimative, die Menü-Taste pausiert. Zielhilfe, Vibration und Totzone stehen in den Einstellungen.
- Controller in allen Menüs: Steuerkreuz oder linker Stick wählt aus, A bestätigt, B geht zurück, LB und RB wechseln die Reiter, der rechte Stick scrollt. X legt Items an und ab und nimmt Talentpunkte zurück.
- Schnellmenüs am Controller: Das Steuerkreuz öffnet im Kampf Talente, Inventar, Shop und Quests (die Richtung steht groß im Kampfbild), die Ansicht-Taste zeigt alle Menüs. Namen schreibst du mit einer Bildschirmtastatur.
- Steuerung frei belegen: In den Einstellungen unter „Steuerung belegen“ legst du jede Aktion auf andere Tasten oder Controller-Knöpfe. Ist etwas schon belegt, fragt das Spiel, ob es tauschen soll. „Standard wiederherstellen“ setzt alles zurück.

### Balance
- Du wählst die ultimative Fähigkeit jetzt auf Ebene 6 eines beliebigen Talentbaums, anstelle eines Schlüsselsteins. Sie kommt nicht mehr automatisch mit Stufe 18. Zwischen den Wellen kannst du kostenlos tauschen.
- Ultimative Fähigkeiten sind jetzt seltene Höhepunkte: 70 s Abklingzeit (Jagdmond 75 s), dafür deutlich stärker.
- Schwarzes Loch: Abklingzeit 20 → 70 s (wird nicht mehr je Rang kürzer), Schaden je Treffer 14 → 21, Radius 150 → 180, Schlussexplosion 150 → 350.
- Schattenmonarch: Abklingzeit 30 → 70 s, Dauer 8 → 11 s, Diener +50 → +80 % Schaden, eigener Schaden +10 → +25 %.
- Bund der Wildnis: Abklingzeit 30 → 70 s, Wolf +80 → +120 % Schaden, eigener Schaden +15 → +25 %.
- Lag sie auf einem deiner vier Plätze, rückt dort eine andere Fähigkeit nach. Beim ersten Start erklärt dir ein Hinweis, was sich bei dir ändert.
- Nekromant: „Seelenklinge“ gibt jetzt 2 % Leben und 3 Mana, wenn du einen Gegner mit dem Normalangriff tötest. Wer sie gewählt hatte, bekommt die Punkte aus Ebene 4 bis 6 des Baums „Schattenkrieger“ zurück.
- Nekromant: Während der Schattenmonarch aktiv ist, werden mit dem Normalangriff getötete Gegner für 8 s zu Schattendienern.
- Nekromant: „Ewiger Monarch“ verkürzt jetzt alle Abklingzeiten um 0,5 s, wenn ein verfluchter Gegner durch dich stirbt (höchstens 1,5 s pro Sekunde).
- Magier: „Schwerkraftbrunnen“ vergrößert jetzt auch alle anderen Flächenzauber um 15 %.
- Waldläufer: Die Elementarexplosion von „Elementarköcher“ richtet jetzt 300 % Angriffsschaden an statt fester 80 Schaden. Sie wächst damit mit deinem Normalangriff und ist nicht mehr weit stärker als die anderen Schlüsselsteine.
- Die MIMO-Dimension folgt jetzt auf den Sturmgipfel und ist das neue Endgame – spürbar schwerer: Ihre Gegner haben schon ab Welle 1 rund doppelt so viel Leben und machen rund 50 % mehr Schaden als bisher, und mit jeder MIMO-Welle werden sie zusätzlich um 12 % zäher und um 4 % stärker (in Welle 10 rund fünfmal so viel Leben wie bisher). Der MIMO-Wächter hat 4800 statt 3200 Leben. Dafür gibt es mehr XP und Glüglü (×4 statt ×3,5) und höhere Item-Stufen (+18 statt +16).
- Bestienzähmer: „Blutmond“ heilt dich jetzt um 15 % statt 30 % des Blutungsschadens. Zusammen mit vielen Blutungen heilte Urinstinkt sonst fast 20 % deines Lebens pro Sekunde.
- In der MIMO-Dimension kämpfst du jetzt auch gegen die sechs Gegner vom Sturmgipfel – samt ihren Blitzen, Windstößen und Explosionen.
- Wer die MIMO-Dimension schon freigeschaltet hatte, behält den Zugang mit Welle und Bestwerten und kann auch den Sturmgipfel sofort betreten. Nach einem Prestige gilt die neue Reihenfolge.
- Aeryx ist der siebte Welt-Endboss: Sein erster Sieg bringt dir einen Talentpunkt, insgesamt gibt es jetzt höchstens 31 statt 30.

### Verbesserungen
- Der Titelbildschirm zeigt deine Figur jetzt größer ausgearbeitet auf einem Steinpodest am Lagerfeuer, und jeder Gegenstand hat dort ein eigenes gezeichnetes Symbol.
- Der Hintergrund des Titelbildschirms passt jetzt zu der Welt, in der du gerade spielst. Neben dem Podest steht dein Banner mit deinem Anfangsbuchstaben, davor je besiegtem Endboss eine Trophäe.
- Der Titelbildschirm ist für Handy und kleine Bildschirme angepasst: größere Knöpfe und Schrift, ruhiges Scrollen; auf langsamen Geräten sinkt die Auflösung des Bildes von selbst.
- Die Datenschutzerklärung beschreibt die drei Spielstand-Plätze und ihre Sicherungskopien.
- Der Magier trägt jetzt Petrol und Gold statt Violett – samt Zaubergeschoss, Arkanem Strahl, Schattenkugel und Schwarzem Loch. So unterscheidet er sich klar vom Nekromanten.
- Schwarzes Loch und Schattenkugel verdecken keine Gegner, Vorwarnungen und Beute mehr: Ihre Flächen sind fast durchsichtig und liegen unter den Gegnern, der Rand zeigt weiter genau den Wirkbereich.
- Nekromant: Schattendiener, Schattenkoloss und Fluchfeld verdecken keine Gegner und Vorwarnungen mehr. Schattenwesen tragen einen hellen violetten Rand, das Fluchfeld ist fast durchsichtig mit klarem Rand.
- Nekromant: Unter jedem Schattendiener leuchtet ein heller Ring am Boden. So siehst du deine Diener auch mitten in dichten Gegnergruppen.
- Verbündete blitzen bei einem Treffer nicht mehr rot auf, sondern weiß, Schattenwesen hellviolett. Ihr heller Rand bleibt dabei sichtbar.
- MIMO-Ausrüstung behält die Farbe deiner Klasse: Rüstung, Umhang und Stoff sind nicht mehr bei allen dunkelviolett. Regenbogenkanten, Leuchten und Sterne bleiben.
- Nach einem Update öffnen sich die Patchnotes nicht mehr von selbst. Ein „NEU“-Abzeichen auf dem Titelbildschirm zeigt dir, dass es Neues gibt.
- Auf dem Handy passt das Menü „Fähigkeiten und Talente“ jetzt in die Breite. Im Querformat steht das Detailfeld neben dem Talentbaum, statt ihn zu verdecken.
- Die Glüglü-Anzeige hat eine eigene Zeile mit Tausenderpunkten, und die Wellenanzeige weicht den Menüknöpfen aus: Auf dem Handy überdeckt sich oben nichts mehr.
- Handy hochkant: Einblendungen wie „Welle geschafft!“ passen komplett auf den Bildschirm und liegen nicht mehr unter den Menüknöpfen. Der Hinweis auf freie Talentpunkte überdeckt die Ausrüstungsleiste nicht mehr.
- Lange Hinweise und Abfragen zeigen ihre Knöpfe immer an, nur der Text scrollt.
- Über das Menü kommst du zurück zum Titelbildschirm.
- Im Shop sind die Kaufknöpfe auch auf kleineren Bildschirmen ganz zu sehen, und im Inventar bleibt der Schließen-Knopf immer oben rechts.
- Tastennamen und Symbole passen jetzt zu dem, womit du gerade spielst: Tastatur, Controller oder Touch. Am Handy stehen keine Tasten und keine „Mausposition“ mehr in den Texten.
- Dein bisheriger Spielstand wird beim ersten Start mit 0.4 einmalig zusätzlich gesichert, bevor etwas geändert wird.
- Beim Importieren bleiben deine Einstellungen auf diesem Gerät erhalten, und die Ranglisten werden zusammengeführt.
- Ist der Speicher des Browsers voll, wird beim Importieren und Zurücksetzen nichts mehr ohne Sicherung ersetzt.
- Der Lebensbalken von Bossen zeigt jetzt alle Schwellen, an denen sie stärker werden. Bosse mit mehreren Phasen halten beim Wechsel kurz inne und sind dabei höchstens 1 s unverwundbar (schimmernde Hülle).

### Fehlerbehebungen
- Spielstände aus einer neueren Spielversion oder beschädigte Spielstände werden nicht mehr überschrieben: Sie bleiben liegen, bis du bewusst importierst, die Sicherung wiederherstellst oder neu beginnst.
- Der Schattenhauptmann ist jetzt wirklich doppelt so groß gezeichnet, nicht viermal so groß. Auch andere vergrößerte oder verkleinerte Verbündete (Elite-Diener, zweite Bestie) haben jetzt genau die Größe ihrer Trefferfläche. Werte bleiben gleich.
- Bestienzähmer: „Blutmond“ heilt dich nicht mehr an Gegnern, die gerade unverwundbar sind und durch die Blutung keinen Schaden nehmen.
- Talente: Während einer Welle kannst du Punkte vergeben, aber nichts umwählen, entfernen, zurücksetzen oder die Seite wechseln. Das Menü sagt das jetzt deutlich, nennt am Talent den Grund und warnt, bevor du im Kampf eine Wahl-Ebene festlegst. In der Pause nach der Welle tauschst du zum Beispiel einen Schlüsselstein gegen die Ultimative.
- Talente: Gewählte Talente tragen einen Haken „Gewählt“, das nur angesehene Talent einen gestrichelten Rahmen. Auf Wahl-Ebenen sind die anderen Möglichkeiten blasser, und das Detailfeld erklärt, wie du umwählst.

## 0.3.3 (02.12.2026) – MIMO

### Neu
- Das Spiel heißt jetzt MIMO und ist unter mimofantasy.de zu finden – bitte speichere dir die neue Adresse.
- So nimmst du deinen Spielstand mit: Öffne die alte Adresse, unter der du bisher gespielt hast, und wähle „Spielstand mitnehmen“. Dein Stand wird direkt im Browser übergeben (an keinen Server gesendet); liegt hier schon ein Spielstand, fragt das Spiel vorher nach und legt eine Sicherung an. Alternativ dort „Als Datei herunterladen“ wählen und hier im Menü (Esc) unter „Spielstand importieren“ laden.

### Verbesserungen
- Neuer Name und neues Vorschaubild auch beim Teilen des Links und auf dem Startbildschirm deines Handys.
- Exportierte Spielstand-Dateien heißen jetzt „mimo-spielstand_…“. Ältere Dateien und Codes lassen sich weiter importieren.
- Impressum ergänzt – zu finden im Menü (Esc) und auf der Klassenauswahl.
- Datenschutzerklärung und Kontaktformular ergänzt – zu finden im Menü und auf der Klassenauswahl.

## 0.3.2 (01.12.2026) – Mehr Druck

### Balance
- Gegner sind schneller, zahlreicher und umzingeln dich: Standardgegner laufen 35 % schneller und werden mit jeder Welle noch etwas schneller – bleiben aber immer langsamer als du. Es sind mehr Gegner gleichzeitig unterwegs, sie erscheinen schneller, und ab Welle 4 kann dich ein Ring aus Gegnern umzingeln (mit kurzer Warnung vorher).
- Standardgegner treffen im Nahkampf aus etwas größerer Entfernung; die Vorwarnung vor dem Schlag bleibt gleich.
- Weniger Heilung nach jeder Welle: 10 % statt 25 % deines Lebens.
- Unverändert: der Schaden der Gegner, schnelle Gegner wie Wölfe und Fledermäuse sowie alle Bosse.

## 0.3.1 (01.12.2026) – Balance-Hotfix

### Balance
- Legendäre Gegenstände sind seltener und wertvoller: Gegner, Mini-Bosse und Bosse lassen nur noch etwa ein Drittel so oft Legendäres fallen (im Schnitt rund ein legendäres Item pro 10 Wellen), dafür häufiger Episches. Der Welt-Bonus erhöht Legendär nicht mehr zusätzlich. MIMO-Chancen bleiben gleich, und deine vorhandenen legendären Items bleiben natürlich erhalten.
- Gegner sind zäher: alle Gegner haben 20 % mehr Leben und richten 15 % mehr Schaden an.
- Heilkugeln heilen 15 % statt 20 % deines Lebens.
- Holztruhe und Legendäre Truhe kosten etwas mehr (140 bzw. 2.500 Glüglü), die Chancen bleiben gleich.

## 0.3 (01.12.2026) – Meisterschaft

### Neu
- Klassen-Meisterschaft: Jeder Lauf wird am Ende mit einer Note von D bis S bewertet – nach geschafften Wellen (schwere Welten zählen mehr), besiegten Bossen, wenig erlittenem Schaden und Kills pro Minute (auch die deiner Verbündeten). Gewertet wird ab 3 Wellen. Mit „Lauf beenden“ im Pausenmenü lässt du deinen Lauf jederzeit werten.
- Jede Klasse sammelt Meisterschafts-XP und steigt unbegrenzt auf. Die Abzeichen Bronze, Silber, Gold, Kristall und ab Stufe 10 MIMO-Kosmos erscheinen vor deinem Namen.
- Saisons (4 Wochen): Für Saison-Meilensteine gibt es Marken, für den vierten Meilenstein einen Klassentitel bis zum Saisonende (z. B. „Erzmagier / Erzmagierin“). Ab Meisterschaftsstufe 5 braucht jede Stufe zusätzlich gesammelte Marken – sie werden dabei nicht verbraucht.
- Marken-Laden: dauerhafte Boni für Schaden und Leben (zusammen bis +5 % je Klasse), eine 3. Talentseite für alle Klassen, Glüglü oder ein episches Item. Ungenutzte Marken verfallen zum Saisonende, Stufe und Abzeichen bleiben.
- Neuer Reiter „Meisterschaft“ im Menü K (wechseln mit T) mit allen Klassen, deinem laufenden Lauf und dem Marken-Laden.
- Die Meisterschaft übersteht Prestige und „Spielstand zurücksetzen“. Wer sie mitlöschen möchte, setzt im Zurücksetzen-Dialog das Häkchen „Auch Meisterschaft löschen“.
- Verbündete mit Leben: Gegner greifen jetzt auch deine Bestie, deine Diener und gerufenen Wesen an – je nach Nähe und Bedrohung. Bosse und Mini-Bosse nehmen weiterhin immer dich ins Visier. Verbündete fangen feindliche Geschosse ab, und beschädigte Verbündete zeigen einen kleinen Lebensbalken.
- Fällt deine Bestie, kehrt sie nach 10 Sekunden zurück. Diener und gerufene Wesen verschwinden, wenn sie fallen. Zum Wellenende erholen sich alle Verbündeten um 50 %, die Bestie heilt sich außerdem langsam selbst.
- Neun Talente erhalten ihre ursprünglich geplante Wirkung: Zähe Knochen (+4 % Dienerleben pro Punkt), Schattenhauptmann (doppelte Größe, dreifaches Leben), Dickes Fell (+4 % Bestienleben pro Punkt), Treuer Gefährte (die Bestie fängt 20 % deines Schadens ab), Kriegsbestie (+30 % Rüstung mit sichtbaren Rüstungsteilen), Wiederkehr (Rückkehr nach 3 statt 10 s), Urkraft (+3 % Bestienleben pro Punkt), Seelenbund (Schaden und Heilung geteilt, die Bestie fällt nicht, solange du lebst) und Dornenfell (20 % Rückschaden). Bereits verteilte Punkte bleiben erhalten.

### Balance
- Neue Welten sind ab der ersten Welle eine echte Herausforderung: Jede Welt setzt die Gegnerstärke dort fort, wo die vorherige aufgehört hat – Welle 1 einer neuen Welt ist etwa so schwer wie Welle 13 der vorherigen. Bisher war der Anfang jeder neuen Welt viel zu leicht.
- Gegner sind gefährlicher: Standardgegner richten 25 % mehr Grundschaden an, und der Schaden aller Gegner steigt pro Welle um 7,5 % statt 5,5 %. Bosse und Mini-Bosse behalten ihren Grundschaden.
- Wichtig für laufende Spielstände: Deine Welle bleibt erhalten, aber die Gegner dort können nach dem Patch deutlich schwerer sein – besonders, wenn du gerade erst in eine neue Welt gewechselt bist. Wird es zu hart, hilft ein Abstecher in eine frühere Welt, um stärker zu werden.

### Verbesserungen
- Spielstand-Export im neuen .mbsave-Format: als Datei zum Herunterladen oder als Text zum Kopieren (praktisch fürs Handy). Eine Prüfsumme erkennt beschädigte oder veränderte Dateien.
- Vor dem Import siehst du eine Vorschau (Name, Klasse, Stufe, Welle, Datum). Dein bisheriger Stand wird automatisch als Sicherung abgelegt und lässt sich über „Sicherung wiederherstellen“ zurückholen. Ältere Exporte bleiben importierbar.
- Vorbereitung auf weitere Sprachen: Die Texte von Spielanzeige, Menüs, Einblendungen und Meldungen stehen jetzt gesammelt an einer Stelle. Im Spiel ändert sich dadurch nichts.
- Krieger: Die Talente „Klingensturm“ und „Schildstoß“ heißen jetzt „Klingenwirbel“ und „Schildschlag“ (Wirkung unverändert) – die alten Namen sind für kommende Klassen reserviert.

### Fehlerbehebungen
- Bestienzähmer: Durch „Ruf der Wildnis“ gezähmte Gegner sehen nicht mehr wie Schattendiener des Nekromanten aus, sondern behalten ihre eigenen Farben mit warmem Leuchten.

## 0.2 (01.12.2026) – Talente

### Neu
- Fähigkeiten werden jetzt automatisch stärker: Jede Fähigkeit startet bei ihrer Freischaltung auf Rang 1 und steigt alle 7 Stufen einen Rang auf – bis Rang 5. Auch dein Normalangriff verbessert sich so.
- Talente: Mit Talentpunkten (1 alle 3 Stufen und 1 für den ersten Sieg über jeden Welt-Endboss, bis zu 30) wählst du in Talentbäumen Werte, Wahl-Talente und einen Schlüsselstein, der eine Spielregel verändert.
- Je drei Talentbäume für alle fünf Klassen – 225 Talente: Magier (Feuer, Frost, Arkan), Krieger (Waffen, Schutz, Berserker), Waldläufer (Treffsicherheit, Fallensteller, Wildnis), Nekromant (Armee, Schattenkrieger, Herrscher) und Bestienzähmer (Rudel, Jagd, Urinstinkt).
- Neue Fähigkeiten durch Talente: Phasensprung und Wintersturm (Magier), Opfergabe (Nekromant) und Bestienform (Bestienzähmer).
- Nekromant: Fluchfeld verflucht Gegner jetzt sichtbar – mehrere Herrscher-Talente bauen darauf auf. Neue Diener-Gestalten: Schattenkoloss und Schattenklon.
- Bestienzähmer: Mit dem Talent „Zwillingsbestie“ kämpfen zwei Wölfe an deiner Seite.
- Zwei Talentseiten pro Klasse. Seite wechseln und Punkte umverteilen geht zwischen den Wellen jederzeit kostenlos.
- Das Menü „Fähigkeiten und Talente“ (Taste K) hat zwei Reiter (wechseln mit T). Auf dem Handy hat jeder Talentbaum einen eigenen Reiter.
- Talente mit Stapeln oder Ladeanzeigen zeigen ihren Stand direkt über deiner Fähigkeitenleiste.
- Neue Zustände an Gegnern: eingefroren (Eisschicht), Markierungen und Flüche (Raute über dem Kopf) und gestapelte Effekte (×-Zahl).

### Balance
- Gegner gewinnen pro Welle etwas mehr Leben (+14 % statt +13 %) – als Ausgleich für die neuen Talente. Die erste Welle bleibt gleich.
- Brennen, Gift und Blutung werden jetzt mit deinem Schaden stärker – sie lohnen sich auch im späteren Spiel.
- Bosse und Mini-Bosse lassen sich durch Betäubungen nicht mehr aus ihren angekündigten Angriffen reißen. Betäubungen wirken bei ihnen weiterhin kürzer.
- Lebensraub heilt nur noch durch deine eigenen Treffer, nicht mehr durch den Schaden von Begleitern, Dienern oder der Bestie.

### Verbesserungen
- Deine bisher verteilten Fähigkeitspunkte gehen nicht verloren: Ränge aus deinem alten Spielstand bleiben erhalten, bis die Stufe sie einholt (bis zum nächsten Prestige). Alle Talentpunkte sind sofort frei.
- Prestige: Die Talentpunkte aus Endboss-Siegen bleiben erhalten – nur die Verteilung wird zurückgesetzt.

### Fehlerbehebungen
- Bestienzähmer: Nach dem Befehl „Fass!“ lösten deine Fähigkeiten keine MIMO-Effekte und keinen Lebensraub mehr aus. Behoben.

## 0.1 (30.11.2026) – Patch 0.1

### Neu
- Patchnotes im Spiel: Neuerungen siehst du jetzt über den Button 📰 (Taste N). Nach einem Update öffnen sie sich einmal automatisch.
- Die Versionsnummer wird im Pausenmenü und in den Patchnotes angezeigt.
- Neue Klasse: Nekromant – ein düsterer Schattenbeschwörer. Besiegte Gegner hinterlassen kurz eine Seele, die er mit „Schattenruf“ als Schattendiener für sich kämpfen lässt.
- Der Nekromant hat 8 Fähigkeiten in drei Richtungen (Armee, Schattenkrieger, Herrscher) – bis hin zur ultimativen Fähigkeit „Schattenmonarch“ – sowie eigene Waffen: Schattenklinge, Knochenstab und Schädel.
- Neues MIMO-Unikat für den Nekromanten: „Schädel der stillen Legion“.
- Neue Klasse: Bestienzähmer – kämpft Seite an Seite mit seinem treuen Wolf, der ihm immer folgt. Mit „Fass!“ schickt er ihn auf ein Ziel, mit „Rudelruf“ holt er weitere Wölfe dazu.
- Der Bestienzähmer hat 8 Fähigkeiten bis hin zur ultimativen Fähigkeit „Bund der Wildnis“ sowie eigene Waffen: Peitsche, Speer und Horn. Normale Begleiter kann er zusätzlich mitnehmen.
- Neues MIMO-Unikat für den Bestienzähmer: „Horn der Urwildnis“.
- Die Klassenauswahl zeigt jetzt alle fünf Klassen.

### Balance
- Gegner werden mit jeder Welle stärker (+13 % statt +10 % Leben, +5,5 % statt +4,5 % Schaden, Bosse +8 % statt +6 % Leben). Die ersten Wellen bleiben gleich.
- Stufenaufstiege geben etwas weniger Bonus (+3 % Schaden und +5 % Leben pro Stufe statt +4 % und +6 %), und für höhere Stufen brauchst du mehr Erfahrung.
- Boss-Trophäen geben +3 % Schaden und +4 % Leben (vorher je +5 %).
- Verbesserungen beim Stufenaufstieg: Kraft +8 % (vorher +10 %), Schnelligkeit +10 % (vorher +15 %), Wucht +20 % (vorher +25 %), Blutdurst +1,5 % (vorher +2 %).
- Normalangriff-Ränge geben pro Rang +7 % Schaden und −2 % Abklingzeit (vorher +10 % und −3 %).
- Neu gefundene Items sind etwas schwächer und legendäre Funde bei normalen und Elite-Gegnern etwas seltener. Deine vorhandenen Items bleiben unverändert.
- Item-Verbesserungen auf hohe Stufen kosten mehr Glüglü.

## 0.0 (30.11.2026) – Erste Veröffentlichung

### Neu
- Drei Klassen (Magier, Krieger, Waldläufer) mit je 8 Fähigkeiten, Fähigkeitenbaum und Verbesserungen beim Stufenaufstieg
- Über 30 Monster in 8 Kategorien, Wellen, Mini-Bosse und Endbosse alle 10 Wellen
- 6 Welten mit eigenem Aussehen, eigenen Monstern und steigender Schwierigkeit
- Items in vier Seltenheiten (Normal, Episch, Legendär, MIMO) mit sichtbarer Ausrüstung am Charakter und Transmog
- Glüglü-Shop mit 8 Kisten, offenen Chancen und Glücksbonus
- Quests, Herausforderungen, geheime Erfolge, Titel, Statistik und Rangliste
- 5 Begleiter, Crafting mit Verbesserungen bis +10, Prestige ab Stufe 100
- Effekte, Klänge, Einstellungen (Lautstärke, Effektqualität, Schadenszahlen, Bildschirmwackeln)
- Touch-Steuerung für Handy und Tablet
- Automatisches Speichern, Export/Import, Zurücksetzen
