// Eigene Turm-Bosse (0.6 T4) – nur Werte, keine Logik. Logik: js/systems/bossKit.js (gemeinsame Bausteine B1–B5) und je Boss ein
// Skript (js/systems/bossPyrkarun.js …). Zeichnung: js/entities/bossVisuals.js. Steckbriefe: docs/turm-bosse-ideen.md.
//
// rules     gemeinsame Bausteine (gelten für alle 10 Bosse)
//   intro   B1 Phasenauftritt: still (s, Boss steht und ist unverwundbar, Warnungen gelöscht), camera (s Kamera zum Boss),
//           shake (Wackeln danach), call (s Ruftext), rest (s Ruhe danach, verwundbar, keine Angriffe), flash (s Phasenmarke blitzt)
//   combo   B2 Kombo-Ketten: minGap = kleinster Abstand Wirkungsende → nächste Warnung (s)
//   terrain B3 Gelände-Befehle: minWarn (s), every (s, höchstens ein Befehl je Takt – Teil-Neubacken), grid/body = Raster und
//           Körperradius der Erreichbarkeit beim Auswurf (Flood-Fill), warnGrow = Warnform mindestens so viel größer als die Wirkform
//   air     B4 Flug/Sprung: taken = Faktor auf erlittenen Schaden in der Luft (nie unverwundbar)
//   ally    Verbündete im Bosskampf: hitMult = Faktor auf Schaden an Verbündeten, avoid = so weit (px) meiden sie Warnflächen
//   fair    Fluchtweg-Prüfung (tests): speed = langsamste Klasse mit Slow-Deckel (px/s), react = Reaktionszeit (s); fairWorld = dasselbe
//           für die Welt-Bosse der Hauptwelt (0.7, defs[…].world)
//   caps    Obergrenzen gleichzeitig (Leistung, Lesbarkeit): warns (eigene Warnungen des Bosses), zones = Bodenzonen gesamt
//
// maneuvers  Manöver als Daten (id = Schlüssel). Gemeinsam: kind, windup (Vorwarnung s, ≥ 1), damage (× Bossschaden), recover (s
//            Erholung/Fenster danach). phase = ab welcher Phase (1–3); byPhase { n: { … } } überschreibt Felder ab Phase n.
//   fan      Glutfächer: lines Linien (width breit, length lang) über spread Grad, je ein Geschoss (projectile) nach windup; glow = s Maul-Glimmen
//   charge   Ansturm: Streifen width bis zum ersten Hindernis/Wand; speed px/s; trail = Bodenzone der Spur (groundZones-Vorlage);
//            wall = Erholung an Wand/Fels, ram { tag (Kennungs-Anfang), stun s, taken } = Prall am Block → B5 Betäubung + offenes Fenster
//            lean { arc (°), keep (Anteil der halben Breite), beyond (px) } = leichte Vorliebe für einen Block (Skript aimCharge): liegt ein
//            Block höchstens arc° neben der Linie zum Spieler und höchstens beyond px hinter ihm, knickt der Ansturm zu ihm ab – nur so weit,
//            dass der Spieler im inneren keep-Anteil des Streifens bleibt (zielt weiter auf ihn; Warnung zeigt die echte Richtung)
//   sweep    Schwanzfegen: Sektor hinter dem Boss, half (halber Winkel, Grad), r
//   erupt    Lavaausbruch: count Kreise r (Bodenzone zone, hit + Brandzone), minGap (px zwischen Kreisen), spread (px um das Ziel),
//            awayFromMelt (px Abstand zu laufenden Schmelzwarnungen, Kombo K2)
//   overfly  Überflug-Feuerteppich: Streifen width quer durch die Arena über das Ziel; takeoff (s zum Startrand, Schatten folgt),
//            flight (s Überflug), segments (Teppich in Stücken, nacheinander), stagger (s), zone (Vorlage je Stück), double { gap } (2. Streifen)
//   leap     Landesprung: Schatten r folgt follow s dem Ziel, friert freeze s ein, Landung (damage), push (px Druckring), breaks (Kennungs-Anfang
//            zerstörter Blöcke im Radius)
//   melt     Signatur Pyrkarun (Skript): Warnkreis r um eine Amboss-Stelle, danach Gelände-Befehl (Schmelzzyklus, siehe defs.pyrkarun.melt)
//   pattern  kartenweites Muster (js/data/mapPatterns.js), safeMarks = Kennungs-Anfang der Andockpunkte, center = sichere Mitte (r), calm = s ohne Angriff nach der Flut
//   Torgrund (B3):
//   salvo    Salve: count Einschlagkreise r (Warnung windup), minGap (px zwischen Kreisen), spread (px um das Ziel); at: 'script' = Stellen
//            bestimmt das Skript (Voltharr, stagger s zwischen den Einschlägen); cover { block, life } = Einschlag lässt Deckungsfels (life s) stehen
//   quake    Beben: Ringband (band breit) läuft mit speed px/s vom Boss nach außen; lanes { count, width, half } = sichere Korridore
//            (Streifen width px ∪ Keil ±half°), second { delay, rotate, reach }
//            = zweite Welle nach delay s, um rotate° gedreht, reach px weit; window = offenes Fenster danach
//   stomp    Stampfer/Donnerklatsch: Kreis r um den Boss (Warnung windup, dann damage)
//   throw    Säulenwurf: Wurfkreis r auf dem Ziel, pillars = Kennungen der Säulen im Raum, die zerbrechen
//   rift     Erdspalt: sides [[a, b], …] = Riss-Markierungen je Seite (becomes chasm); Streifen-Warnung width breit, zweiter Riss stagger s später
//   roll     (an charge) roll: true = Felsrolle (rollt weiter, Pralle an Wand = wall s Erholung)
//   armor    (defs) Panzer: taken = Faktor auf erlittenen Schaden, solange kein Fenster offen ist
//   window   Manöverfeld { dur, mult }: offenes Fenster nach dem Manöver – Panzer aus (armor) bzw. Schaden × mult (Standard 1), dur s
//   keep     (defs) Rechtecke [x, y, w, h] relativ zur Raummitte, in denen keine Deckungsfelsen (salvo cover) liegen bleiben
//   Voltharr (B4):
//   boomerang Hammer-Bumerang: Linie length lang, width breit (Warnung windup); Hammer fliegt out s hin, back s zurück, trifft je Weg
//            einmal; count Hämmer über spread Grad (Skript bossVoltharr.js)
//   zones    Bodenzonen-Layout: zone (Vorlage), layout 'conduit' | 'triangle' (feste Muster, Skript legt die Linien)
//   swing    Kettenschwung: rotierender Ring r um den Boss, band breit, heads Köpfe (Radius headR), turn °/s, dur s
//   leap     (Voltharr) target: 'coil' = springt zur nächsten Spule statt zum Ziel
//   beat     (defs) Takt { period s }: Warnzeiten sind Vielfache; airTaken = Schaden-Faktor in der Luft; coils = Kennungs-Anfang der
//            Spulen; burnMax = so viele Spulen zerstört die Überladung (breaks) höchstens je Kampf (Brandfleck bleibt)
//   Mini-Bosse (T4 A3, Phasen 100/50, Präfixe sko./yl./vr.):
//   ground   Bodenflächen als Manöver: zone (Vorlage), layout 'point' (count am Ziel, weitere minGap…spread) | 'web' (count Linien durch
//            das Ziel) | 'self' (am Boss); wartet die Warnung ab
//   lash     Peitsche: count Streifen length × width über spread Grad vom Boss zum Ziel, Treffer nach windup
//   salvo    zusätzlich at 'row' (Reihe count Kreise im Abstand minGap auf der Linie Boss → Ziel) und minion { id, max } (Diener am Einschlag)
//   leap     zusätzlich burrow: true (unter der Erde statt in der Luft – nur Zeichnung)
//   eel      Aal-Sturm (Skript bossVrenn.js): S-Kurve aus segs Abschnitten (segLen, abwechselnd ±bend Grad), Streifen width, speed,
//            trail = Spur; stoppt an Hindernissen (Spule) ohne Betäubung; swap: true = vorher tauscht der Kopf ans Schwanzende (Kopftausch)
//            Treffer: Kopf trifft einmal je Sturm im Streifen width (wie die Warnung)
//   Merduun (B2, T4 B1, Präfix 'mer.'):
//   wave     N8 Welle mit Windschatten: band (Dicke), speed px/s, shadow (px Schatten hinter festen Hindernissen), push (px Stoß),
//            Raumwelle: dirs (Grad, zufällig gewählt), count 2 = zweite Welle von gegenüber, calm, call · Walze: from 'boss', width, length,
//            both (zugleich nach hinten)
//   gaze     Versteinernder Blick (Skript bossMerduun.js): Kegel half (Grad, halber Winkel) / r, Warnung windup (Lider öffnen lids s vorher),
//            danach dur s Blick; wer sichtbar im Kegel steht, dem steigt der Pegel (defs.merduun.gauge, gazeRise s⁻¹); twin = zweiter Kegel
//            (Zwillingsblick, um twinOff Grad versetzt); trifft der Kegel eine Gezeitenfläche aus tide.rockIds, wird sie Fels (tide.rock)
//   whirl    Strudelsog (Skript): count Strudel nächst dem Ziel ziehen dur s lang mit pull px/s (immer < 76 = langsamste Klasse versteinert)
//            im Ring r zur Mitte; Kern = Bodenzone zone (Warnung windup)
//   charge   zusätzlich over: true (nur feste Hindernisse stoppen, über Wasser) und dive: true (abgetaucht in der Warnzeit, Tauchangriff)
//   Isvaldra (B6, T4 B1, Präfix 'isv.'):
//   salvo    zusätzlich at 'front' (Reihe quer zur Linie Boss → Ziel, Zapfenfront)
//   sweep    zusätzlich trail (Bodenzone hinter dem Boss, Eisspur)
//   lance    Eislanze (Skript bossIsvaldra.js): Linie width bis zum ersten Hindernis; trifft sie einen Eisblock (shatter = Kennungs-Anfänge),
//            zerplatzt er in splinters Linien (splinterLen, splinterWarn s, ab splinterFrom px von der Mitte, Spalt ≥ 75 px); count/spread = Doppellanze
//   frost    Wärmekreis-Frost (Skript): ein Wärmekreis gefriert dur s (höchstens isvaldra.warm.maxFrozen, nie benachbart), Warnung windup
//   grow     Eiswuchs (Skript): neuer Eisblock an einer Markierung growMarks (life s, höchstens max), Gelände-Warnung windup
//   blizzard Muster (Skript): windup s Warnung, dur s Blizzard – außerhalb nutzbarer Wärmekreise steigt die Kälte × factor; bei vollem
//            Pegel leichter Treffer tick (× Bossschaden) je tickEvery s; nie Sofort-Tod, keine Sichtänderung
//   gauge    (Manöverfeld) Sofortzuschlag auf den Debuff-Pegel bei Treffer (Frostnova +0,2)
//   Aeryx (0.7 WB1, Welt-Boss, Präfix 'aer.'):
//   classic  klassisches Boss-Muster der Gegner-KI: act = Aktion aus js/data/enemies.js (aeryx.classic); hold: true = danach ohne Angriff
//            weiterlaufen, bis das kartenweite Muster endet (dann recover/window)
//   topple   Säulenbruch: Blitz fällt das Arena-Stück (Kennung tag…) nächst dem Spieler (Abstand near [min, max] px), Warnkreis r um das
//            Stück, nach windup Treffer (damage) und Gelände-Befehl remove; höchstens defs[…].breakMax je Kampf
//   every/first/cd  (Manöver und Ketten) Abklingzeit als Zusatzzug in einer Phase mit cycle: every s zwischen zwei Einsätzen, first s ab
//            Kampfbeginn bis zum ersten, cd = gemeinsamer Abklingschlüssel (z. B. Kette mit Wolkensturz = Wolkensturz)
// chains     B2 Kombo-Ketten: steps [{ m, gapAfter }] (gapAfter ≥ rules.combo.minGap), phase = ab welcher Phase
// defs       je Boss: enemy (Gegner-Id), script, spawn [x, y] relativ zur Arena-Mitte, phases [{ at (Lebensanteil), call (Ruftext als Getter mit G.t, damit der i18n-Test die Schlüssel prüfen kann),
//            moves [[id, Gewicht]], chains [[id, Gewicht]], pause (s zwischen Manövern), taken (Faktor auf erlittenen Schaden),
//            pattern { id, first, every, notAfter?: Ketten-Id, gap?: s } }], range [min, max] Wunschabstand beim Laufen
//            intro (optional, Mini-Bosse T4 A3): eigener, kürzerer Phasenauftritt statt rules.intro; crumbleMax (Skorvash): so viele Säulen
//            zerfallen höchstens je Kampf; links/linkGap (Vrenn, Merduun): Glieder hinter dem Kopf (nur Zeichnung, Treffer am Kopf)
//            gauge (T4 B1, N9 Debuff-Pegel): { max (Tempo-Abzug bei vollem Pegel), rise/fall (s⁻¹), from (Phase), look, label (Getter) }
//            Welt-Bosse (0.7): world: true (Hauptwelt, Trophäe, Fluchtweg rules.fairWorld), arena (WB0, js/systems/bossArena.js),
//            phases[].cycle (feste Reihenfolge, moves/chains werden Zusatzzüge mit Abklingzeit), opener (erster Zug der Phase, einmal),
//            speed (Lauftempo-Faktor), early (Fähigkeit der nächsten Phase ab der 2. Begegnung), breakMax (Säulenbrüche je Kampf)
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const rules = {
    intro: { still: 1.5, camera: 0.9, shake: 0.3, call: 2.0, rest: 1.0, flash: 1.2 },
    combo: { minGap: 0.4 },
    terrain: { minWarn: 1.2, every: 0.25, grid: 32, body: 12, warnGrow: 1.05 },
    air: { taken: 0.2 },
    ally: { hitMult: 0.5, avoid: 40 },
    fair: { speed: 95, react: 0.25 },
    fairWorld: { speed: 190, react: 0.25 }, // Welt-Bosse der Hauptwelt (0.7, Plan: Fluchtweg s ≤ 190·(windup − 0,25) px)
    caps: { warns: 36, zones: 24 },
  };

  // Turm-Bosse gefährlicher (0.6.1, Nutzer 23.12.2026; Auswahl boss-designer, Anteile balance-analyst). Nur die zehn Bereichs-Bosse, nur im Turm.
  // floor   Mindestanteil des Höchstlebens je angekündigtem Boss-Treffer (Warnform, Ringwelle, Ansturm, Welle), an Rüstung vorbei; es gilt der
  //         größere Wert aus heutigem Schaden und Anteil. tiers[Stufe] = [Anteil auf Ebene from, Anteil auf Ebene to], dazwischen linear.
  //         Nicht für Bodenflächen (groundZones), Geschosse, Begleiter/Diener und Treffer an Verbündeten.
  // repeat  derselbe Angriff (Manöver-Id) zählt höchstens einmal je repeat s mit Mindestanteil (Mehrfachtreffer: Salven, Hin- und Rückweg …)
  // gap     höchstens ein Mindestanteil-Treffer je gap s (zwei Angriffe kurz nacheinander summieren sich nicht zum Tod)
  // skip    Manöver ohne Mindestanteil (Dauer-Ticks)
  // kill    Todesangriff: share (× Höchstleben, an Rüstung vorbei; ≥ 1 = tötet aus vollem Leben), gap = s zwischen zwei Todesangriffen,
  //         gaugeMax = höchster Debuff-Pegel beim Start (Merduun/Isvaldra), sound = Klang beim Start (effects.js), deny = s Abstand zu
  //         eigenen Warnungen, Mustern, Gelände-Warnungen und Bodenzonen-Warnungen des Bosses. Nur als Einzelzug tödlich (in Ketten normaler Treffer).
  // kills   je Boss (defs-Schlüssel): move = Manöver-Id, set = überschriebene Felder (längere Warnzeit; leap: freeze = Zeit nach dem Einfrieren),
  //         gaugeMax (optional, sonst kill.gaugeMax)
  const towerHits = {
    floor: { from: 10, to: 100, tiers: { 1: [0.25, 0.45], 2: [0.35, 0.6], 3: [0.5, 0.8] } },
    repeat: 3.0,
    gap: 1.0,
    skip: { 'isv.blizzard': true, 'vol.kettenschwung': true }, // Dauer-Ticks bzw. kreisender Dauerring (trifft je Sekunde)
    kill: { share: 1.0, gap: 10, gaugeMax: 0.3, sound: 'deathKnell' },
    kills: {
      pyrkarun: { move: 'pyr.ansturm', set: { windup: 2.2 } },
      merduun: { move: 'mer.strandsprung', set: { windup: 3.4, freeze: 2.9 }, gaugeMax: 0.3 },
      torgrund: { move: 'tor.stampfer', set: { windup: 2.6 } },
      voltharr: { move: 'vol.ueberladung', set: { windup: 4.8 } },
      umbrakhal: { move: 'umb.kegel', set: { windup: 2.7 } },
      isvaldra: { move: 'isv.nova', set: { windup: 2.8 }, gaugeMax: 0.15 },
      morbarg: { move: 'mor.plumps', set: { windup: 3.2, freeze: 2.8 } },
      solvarael: { move: 'sol.sturz', set: { windup: 3.0 } },
      ferrumgor: { move: 'fer.armwurf', set: { windup: 3.2 } },
      vorgrath: { move: 'vor.brocken', set: { windup: 3.0 } },
    },
    // 0.7 WB8 Welt-Bosse schärfer (Spieltest des Nutzers 25.12.2026, freigegeben): gilt nur für die sieben Welt-Bosse in der Hauptwelt
    // (defs[…].world, nicht im Turm). Hauptangriffe boss-designer, Startwerte balance-analyst, nach Bot-Messung eingestellt.
    // 0.7 WB9: Schutz kurz (force/hold/gPause), Dauer über das Leben (Eis 1,6 und Sturmgipfel 6 / 32 % wegen schwacher Figuren gesenkt).
    // hp      Faktor auf das Höchstleben (beim Auftritt; Turm unverändert)
    // share   Mindestanteil des Höchstlebens je Treffer der Ids in moves (an Rüstung vorbei, größerer Wert gilt; kein Todesangriff)
    // gap / repeat  wie oben: höchstens ein Mindestanteil-Treffer je gap s, dieselbe Id höchstens einmal je repeat s (Mehrfachtreffer stapeln nicht)
    // main    Phasenschutz je Phase: [Hauptangriff, Ersatz] (Manöver-, Ketten- oder Muster-Id). Bis er einmal ganz gezeigt wurde, fällt das
    //         Leben nicht unter die nächste Phasengrenze (letzte Phase: stirbt nicht); hält der Schutz, kommt er als nächster Zug.
    // force   so viele s hält der Schutz, bevor der Hauptangriff erzwungen wird (0.7 WB9: 0–1 s, boss-designer: Flächen/Strahlen 0,5–1 s Luft)
    // hold    Höchstdauer je Phase (s, gezählt nur, solange der Schutz Schaden abhält), danach fällt der Schutz weg
    // gPause  hält der Schutz, wartet der Boss nach dem laufenden Zug höchstens so viele s bis zum Hauptangriff (Erholung recover bleibt)
    world: {
      forestSpirit: { hp: 1.1, share: 0.15, gap: 1.5, repeat: 5, force: 0, hold: 5, gPause: 0.5, moves: ['wg.saat', 'wg.wurzel', 'wg.wurzelKnospe'],
        main: [['wg.saat', 'wg.wurzel'], ['wg.k1', 'wg.saat']] },
      demonDragon: { hp: 1.15, share: 0.18, gap: 1.5, repeat: 5, force: 0, hold: 5, gPause: 0.5, moves: ['dd.lauf', 'dd.schwanz', 'dd.welle', 'dd.krater'],
        main: [['dd.lauf', 'dd.schwanz'], ['dd.welle', 'dd.lauf'], ['dd.kraterlandung', 'dd.lauf']] },
      frostGiant: { hp: 1.6, share: 0.25, gap: 1.5, repeat: 5, force: 0, hold: 5, gPause: 0.5, moves: ['ym.lauf', 'ym.stampf2', 'ym.brocken', 'ym.bruell'],
        main: [['ym.lauf', 'ym.k0'], ['ym.brocken', 'ym.lauf'], ['ym.bruell', 'ym.lauf']] },
      boneKing: { hp: 5, share: 0.3, gap: 1.5, repeat: 4, force: 0.5, hold: 5, gPause: 0.5, moves: ['mo.griff', 'mo.portal', 'mo.grab', 'mo.sturz'],
        main: [['mo.griff', 'mo.k0'], ['mo.portal', 'mo.griff'], ['mo.grab', 'mo.griff']] },
      crystalWarden: { hp: 10, share: 0.35, gap: 1.5, repeat: 4, force: 0.5, hold: 5, gPause: 0.5, moves: ['kr.spiegel', 'kr.schauer', 'kr.fokus', 'kr.resonanz', 'kr.sprung'],
        main: [['kr.spiegel', 'kr.lauf'], ['kr.schauer', 'kr.spiegel'], ['kr.fokus', 'kr.spiegel']] },
      aeryx: { hp: 6, share: 0.32, gap: 1.5, repeat: 4, force: 1, hold: 5, gPause: 0.5, moves: ['aer.sturzflug', 'aer.blitzkreuz', 'aer.wolkensturz', 'aer.saeulenbruch'],
        main: [['aer.sturzflug', 'aer.federhagel'], ['aer.blitzkreuz', 'aer.federhagel'], ['aer.k3', 'aer.blitzkreuz'], ['aer.blitzkreuz', 'aer.federhagel']] },
      mimoGuardian: { hp: 1.3, share: 0.45, gap: 1.5, repeat: 4, force: 1, hold: 5, gPause: 0.5, moves: ['pf.faecher', 'pf.lauf', 'pf.strahl', 'pf.strom'],
        main: [['pf.faecher', 'pf.stampf'], ['pf.k0', 'pf.lauf'], ['pf.strahl', 'pf.lauf'], ['pf.strom', 'pf.strahl']] },
    },
    // 0.8 W5 Turm-Bosse länger und gefährlicher (Spieltest des Nutzers 28.12.2026: „zu schnell tot und zu unbedrohlich“). Gilt nur für die zehn
    // Bereichs-Bosse im Turm. Derselbe Phasenschutz wie bei den Welt-Bossen (main/force/hold/gPause, siehe oben), Hauptangriffe boss-designer,
    // Werte nach Bot-Messung (balance-analyst, Ausgaben/0.8-w5). Ziel: Schutz im Mittel ≤ ≈ 35 % der Kampfzeit, auch mit starker Waffe.
    // base    Standardwerte je Boss (überschreibbar)
    // hp      Lebensfaktor je Stufe { 1: …, 2: …, 3: … } (fehlt = 1; Stufe II/III nicht verlängern, Kämpfe dort schon lang)
    // Mindestanteile und Todesangriffe (floor/kills oben) bleiben unverändert; ein Todesangriff ist nie Hauptangriff.
    tower: {
      base: { force: 0, hold: 5, gPause: 0.5 },
      pyrkarun: { hp: { 1: 1.25 }, main: [['pyr.schmelzdruck', 'pyr.fegen'], ['pyr.ueberflug', 'pyr.fegen'], ['pyr.lavaflut', 'pyr.ueberflug']] },
      merduun: { hp: { 1: 1.25 }, main: [['mer.blick', 'mer.walze'], ['mer.springflut', 'mer.strudel'], ['mer.zwillingsblick', 'mer.haarstich']] },
      torgrund: { hp: { 1: 1.1 }, main: [['tor.beben', 'tor.salve'], ['tor.felsrolle', 'tor.saeulenwurf'], ['tor.erdspalt', 'tor.felsrolle']] },
      voltharr: { hp: { 1: 1.25 }, main: [['vol.stromwand', 'vol.spulensprung'], ['vol.warnreihe', 'vol.stromwand'], ['vol.kettenschwung', 'vol.warnreihe']] },
      umbrakhal: { hp: { 1: 1.45 }, main: [['umb.kreuz', 'umb.schwanz'], ['umb.spaltung', 'umb.kreuz'], ['umb.loeschen', 'umb.neumond']] },
      isvaldra: { hp: { 1: 1.25 }, main: [['isv.lanze', 'isv.zapfen'], ['isv.frostnova', 'isv.schleppe'], ['isv.doppellanze', 'isv.eiswuchs']] },
      morbarg: { hp: { 1: 1.15 }, main: [['mor.aussaat', 'mor.sporenwurf'], ['mor.erntezeit', 'mor.giftlache'], ['mor.aura', 'mor.sporenwelle']] },
      solvarael: { hp: { 1: 1.1 }, main: [['sol.balken', 'sol.federsturm'], ['sol.urteil', 'sol.strahl'], ['sol.urteilkehr', 'sol.lichtschritt']] },
      ferrumgor: { hp: { 1: 1.2 }, main: [['fer.kolben', 'fer.geschuetz'], ['fer.irrgarten', 'fer.foerderung'], ['fer.dampf', 'fer.stampfer']] },
      vorgrath: { hp: { 1: 1.25 }, main: [['vor.frostspur', 'vor.zerreissen'], ['vor.spiegel', 'vor.zeitfalle'], ['vor.splitter', 'vor.salve'], ['vor.kernstoss', 'vor.rissregen']] },
    },
  };

  // Bodenzonen-Vorlagen (Format js/data/groundZones.js); perOwner hoch, weil der Boss in Phase 3 bis zu 12 Zonen legt
  const Z_TRAIL = { shape: 'line', radius: 30, warn: 1.0, active: 4.0, fade: 0.8, dps: 0.9, hitEvery: 0.5, look: 'ember', perOwner: 14 };
  const Z_ERUPT = { shape: 'circle', radius: 100, warn: 1.6, active: 3.0, fade: 0.8, hit: 1.0, dps: 0.9, hitEvery: 0.5, look: 'ember', perOwner: 14 };
  const Z_CARPET = { shape: 'line', radius: 110, warn: 2.0, active: 3.0, fade: 0.8, hit: 1.6, dps: 0.9, hitEvery: 0.5, look: 'ember', perOwner: 14 };

  // Mini-Bosse (T4 A3): Spur/Netz Skorvash, Fessel/Dornen/Pollen Ylvara, Funkensee/Spur Vrenn (perOwner hoch: ein Mini-Boss legt viele)
  const Z_SOOT = { shape: 'line', radius: 26, warn: 1.0, active: 3.0, fade: 0.8, dps: 0.5, hitEvery: 0.5, look: 'soot', perOwner: 14 };
  const Z_NET = { shape: 'line', radius: 16, length: 420, warn: 1.5, active: 0.3, fade: 0.6, hit: 0.5, look: 'soot', perOwner: 14 };
  const Z_GRIP = { shape: 'circle', radius: 70, warn: 1.5, active: 0.3, fade: 0.5, hit: 0.3, effect: { root: { duration: 1.0 } }, look: 'root', perOwner: 14 };
  const Z_THORN = { shape: 'circle', radius: 30, warn: 1.5, active: 12, fade: 1.0, dps: 0.4, hitEvery: 0.5, effect: { slow: { factor: 0.75, duration: 0.6 } },
    grow: { to: 70, time: 2.0 }, look: 'thorns', perOwner: 14, maxActive: 6 };
  const Z_POLLEN = { shape: 'circle', radius: 75, warn: 1.2, active: 6, fade: 1.0, dps: 0.05, hitEvery: 0.5, effect: { slow: { factor: 0.7, duration: 0.6 } },
    drift: { speed: 40, turn: 0.5 }, look: 'pollen', perOwner: 14, maxActive: 2 };
  const Z_SPARK = { shape: 'circle', radius: 70, warn: 1.5, active: 3.5, fade: 0.8, hit: 0.5, dps: 0.6, hitEvery: 0.5, look: 'sparkPool', perOwner: 14, maxActive: 3 };
  const Z_EELTRAIL = { shape: 'line', radius: 24, warn: 1.0, active: 2.5, fade: 0.6, dps: 0.5, hitEvery: 0.5, look: 'sparkPool', perOwner: 14 };

  // T4 B1: Strudelkern (Merduun), Eisspur (Isvaldra)
  const Z_WHIRL = { shape: 'circle', radius: 60, warn: 1.6, active: 3.0, fade: 0.6, dps: 0.6, hitEvery: 0.5, look: 'foam', perOwner: 14, maxActive: 4 };
  const Z_ICETRAIL = { shape: 'line', radius: 34, warn: 1.0, active: 4.0, fade: 0.8, dps: 0.3, hitEvery: 0.5, effect: { slow: { factor: 0.75, duration: 0.6 } }, look: 'frost', perOwner: 14, maxActive: 3 };

  const Z_WALL = { shape: 'line', radius: 30, warn: 1.8, active: 1.2, fade: 0.3, hit: 1.0, dps: 0.5, hitEvery: 0.6, look: 'beam', perOwner: 14 }; // Stromwand Voltharr (Warnung 3 Takte)

  const maneuvers = {
    // Phase 1
    'pyr.faecher': { kind: 'fan', phase: 1, windup: 1.2, glow: 0.6, lines: 5, spread: 56, width: 30, length: 900, damage: 0.8, recover: 1.6, byPhase: { 2: { recover: 1.2 } }, // 0.8 W5 kürzere Erholung ab P2
      projectile: { kind: 'orb', speed: 380, radius: 12, color: '#ff823c', rim: '#2a0806', core: '#fff1e0' } },
    'pyr.ansturm': { kind: 'charge', phase: 1, windup: 1.4, width: 150, speed: 900, damage: 2.0, recover: 0.6, wall: 1.5,
      trail: Z_TRAIL, ram: { tag: 'basalt-', stun: 3.5, taken: 1.3 }, lean: { arc: 30, keep: 0.6, beyond: 260 } },
    'pyr.schmelze': { kind: 'melt', phase: 1, windup: 2.0, r: 140, recover: 0.8 },
    'pyr.fegen': { kind: 'sweep', phase: 1, windup: 1.7, half: 100, r: 200, damage: 1.4, recover: 1.5, byPhase: { 2: { recover: 1.1 } } }, // 0.8 W5 kürzere Erholung ab P2
    'pyr.ausbruch': { kind: 'erupt', phase: 1, windup: 1.6, count: 3, zone: Z_ERUPT, minGap: 240, spread: 420, awayFromMelt: 260, recover: 1.0,
      byPhase: { 3: { count: 6 } } },
    // Phase 2
    'pyr.ueberflug': { kind: 'overfly', phase: 2, windup: 2.0, takeoff: 0.9, flight: 1.2, width: 220, segments: 4, stagger: 0.3, zone: Z_CARPET,
      recover: 2.0, byPhase: { 2: { recover: 1.4 }, 3: { recover: 1.4, double: { gap: 300 } } } }, // 0.8 W5 kürzere Erholung ab P2
    'pyr.landesprung': { kind: 'leap', phase: 2, windup: 2.6, follow: 0.6, freeze: 2.0, r: 140, damage: 2.0, push: 120, breaks: 'basalt-', recover: 2.5, byPhase: { 2: { recover: 1.8 } } }, // 0.8 W5 kürzere Erholung ab P2
    // Phase 3: Lavaflut (Muster)
    'pyr.lavaflut': { kind: 'pattern', phase: 3, pattern: 'lavaFlood', safeMarks: 'basaltinsel-', center: 300, calm: 1.0, recover: 0.5, get call() { return G.t('boss.pyrkarun.flood'); } },

    // ---- Torgrund (B3), Präfix 'tor.' ----
    'tor.salve': { kind: 'salvo', phase: 1, windup: 1.4, count: 3, r: 90, minGap: 200, spread: 360, damage: 1.0, recover: 1.2, cover: { block: 'boulder', life: 12 } },
    'tor.beben': { kind: 'quake', phase: 1, windup: 1.6, band: 70, speed: 150, lanes: { count: 3, width: 200, half: 22.5 },
      second: { delay: 1.8, rotate: 60, reach: 420 }, damage: 1.0, recover: 0.4, window: { dur: 4.0 }, byPhase: { 3: { window: { dur: 5.0 } } } },
    'tor.stampfer': { kind: 'stomp', phase: 1, windup: 1.5, r: 190, damage: 1.0, recover: 1.0 },
    'tor.saeulenwurf': { kind: 'throw', phase: 2, windup: 1.6, r: 110, damage: 1.6, recover: 1.5, pillars: ['saeule-1', 'saeule-2', 'saeule-3', 'saeule-4'], byPhase: { 2: { recover: 1.1 } } }, // 0.8 W5 kürzere Erholung ab P2
    'tor.felsrolle': { kind: 'charge', phase: 2, windup: 1.8, width: 200, speed: 520, damage: 1.6, recover: 0.3, wall: 0.3, roll: true,
      window: { dur: 4.5 }, byPhase: { 3: { window: { dur: 5.0 } } } },
    'tor.steinregen': { kind: 'salvo', phase: 2, windup: 1.6, count: 6, r: 100, minGap: 240, spread: 600, damage: 0.6, recover: 1.0 },
    'tor.erdspalt': { kind: 'rift', phase: 3, windup: 2.2, stagger: 1.0, width: 160, recover: 1.5, sides: [['spalt-1a', 'spalt-1b'], ['spalt-2a', 'spalt-2b']] },
    'tor.doppelbeben': { kind: 'pattern', phase: 2, pattern: 'doubleQuake', calm: 0.6, recover: 0.5, window: { dur: 4.0 }, byPhase: { 3: { window: { dur: 5.0 } } },
      get call() { return G.t('boss.torgrund.quake'); } },

    // ---- Voltharr (B4), Präfix 'vol.'; alle Warnzeiten sind Vielfache des Takts 0,6 s ----
    'vol.bumerang': { kind: 'boomerang', phase: 1, windup: 1.2, length: 900, width: 70, out: 0.6, back: 0.6, count: 1, spread: 0, damage: 1.0, recover: 0.6,
      byPhase: { 2: { count: 2, spread: 30 } } },
    'vol.spulensprung': { kind: 'leap', phase: 1, windup: 1.8, follow: 0, freeze: 1.8, r: 120, damage: 1.0, push: 80, target: 'coil', recover: 0.6, window: { dur: 1.8, mult: 1.5 } },
    'vol.stromwand': { kind: 'zones', phase: 1, windup: 1.8, zone: Z_WALL, layout: 'conduit', recover: 0.6, byPhase: { 2: { layout: 'triangle' } } },
    'vol.donnerklatsch': { kind: 'stomp', phase: 1, windup: 1.8, r: 200, damage: 1.0, recover: 0.6 },
    'vol.warnreihe': { kind: 'salvo', phase: 2, windup: 1.8, count: 4, r: 130, stagger: 0.6, at: 'script', damage: 0.6, recover: 0.6 },
    'vol.ueberladung': { kind: 'stomp', phase: 2, windup: 4.2, r: 420, damage: 1.6, recover: 3.0, window: { dur: 3.6, mult: 1.5 }, byPhase: { 3: { breaks: 'spule-' } } },
    'vol.kettenschwung': { kind: 'swing', phase: 3, windup: 1.8, r: 380, band: 120, heads: 3, headR: 60, turn: 60, dur: 4.0, damage: 1.6, recover: 0.6 },
    'vol.gewitterrad': { kind: 'pattern', phase: 2, pattern: 'thunderWheel', calm: 0.6, recover: 0.6, byPhase: { 3: { pattern: 'thunderWheelFast' } },
      get call() { return G.t('boss.voltharr.wheel'); } },

    // ---- Mini-Boss Skorvash, der Rußläufer (B1), Präfix 'sko.' – Werte balance-analyst T4 A3 ----
    'sko.russsturm': { kind: 'charge', phase: 1, windup: 1.2, width: 80, speed: 760, damage: 1.5, recover: 0.8, wall: 1.0, trail: Z_SOOT, ram: { tag: 'saeule-', stun: 2.0, taken: 1.3 } },
    'sko.schwanz': { kind: 'sweep', phase: 1, windup: 1.5, half: 80, r: 100, damage: 1.0, recover: 1.0 },
    'sko.funkenregen': { kind: 'salvo', phase: 1, windup: 1.5, at: 'row', count: 5, r: 50, minGap: 110, stagger: 0.15, damage: 0.6, recover: 1.2 },
    'sko.haeutung': { kind: 'fan', phase: 2, windup: 1.4, glow: 0.6, lines: 8, spread: 315, width: 30, length: 700, damage: 0.6, recover: 1.4,
      projectile: { kind: 'orb', speed: 340, radius: 10, color: '#d070b0', rim: '#2a0806', core: '#fff1e0' } },
    'sko.glutsprung': { kind: 'leap', phase: 2, windup: 1.8, follow: 0.5, freeze: 1.3, r: 80, damage: 1.5, push: 60, recover: 1.6, window: { dur: 1.5, mult: 1.3 } },
    'sko.glutnetz': { kind: 'ground', phase: 2, windup: 1.5, layout: 'web', count: 3, zone: Z_NET, recover: 1.2 },

    // ---- Mini-Boss Ylvara, die Dornenmutter (B3), Präfix 'yl.' ----
    'yl.moerser': { kind: 'salvo', phase: 1, windup: 1.5, count: 3, r: 60, minGap: 160, spread: 320, damage: 0.6, recover: 1.2, minion: { id: 'thornSprout', max: 4 } },
    'yl.wurzelgriff': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 1, minGap: 0, spread: 0, zone: Z_GRIP, recover: 1.2 },
    'yl.ranke': { kind: 'lash', phase: 1, windup: 1.4, count: 1, spread: 0, length: 380, width: 70, damage: 1.2, recover: 1.2, byPhase: { 2: { count: 2, spread: 40 } } },
    'yl.wurzelsprung': { kind: 'leap', phase: 2, windup: 1.8, follow: 0.5, freeze: 1.3, r: 80, damage: 1.4, push: 60, recover: 1.8, burrow: true, window: { dur: 1.5, mult: 1.3 } },
    'yl.bewuchs': { kind: 'ground', phase: 2, windup: 1.5, layout: 'point', count: 3, minGap: 180, spread: 420, zone: Z_THORN, recover: 1.0 },
    'yl.pollen': { kind: 'ground', phase: 2, windup: 1.2, layout: 'self', count: 1, zone: Z_POLLEN, recover: 1.0 },

    // ---- Mini-Boss Vrenn, der Zitteraal (B4), Präfix 'vr.' ----
    'vr.sturm': { kind: 'eel', phase: 1, windup: 1.2, segs: 3, segLen: 260, bend: 40, width: 70, speed: 900, damage: 1.4, recover: 1.0, trail: Z_EELTRAIL },
    'vr.sturm2': { kind: 'eel', phase: 2, swap: true, windup: 1.2, segs: 3, segLen: 260, bend: 40, width: 70, speed: 900, damage: 1.2, recover: 1.6, trail: Z_EELTRAIL, window: { dur: 1.5, mult: 1.3 } },
    'vr.schweif': { kind: 'stomp', phase: 1, windup: 1.5, r: 110, damage: 1.0, recover: 1.0 },
    'vr.funkenseen': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 3, minGap: 160, spread: 380, zone: Z_SPARK, recover: 1.0 },
    'vr.salve': { kind: 'fan', phase: 2, windup: 1.4, glow: 0.6, lines: 10, spread: 324, width: 26, length: 700, damage: 0.5, recover: 1.4,
      projectile: { kind: 'orb', speed: 320, radius: 9, color: '#ffe85a', rim: '#1a2440', core: '#fff6cf' } },
  };

  // ---- Merduun, die Gezeitengorgone (B2, Ebene 20, wasserkuppel), Präfix 'mer.' – Steckbrief Ideen-Runde 3; Abweichungen siehe Doku ----
  Object.assign(maneuvers, {
    'mer.haarstich': { kind: 'salvo', phase: 1, windup: 1.4, count: 3, r: 90, minGap: 200, spread: 380, damage: 1.0, recover: 1.0,
      byPhase: { 3: { count: 6, stagger: 0.45 } } }, // P3 zweite Reihe
    'mer.walze': { kind: 'wave', phase: 1, from: 'boss', windup: 1.8, width: 180, length: 1000, band: 80, speed: 420, shadow: 400, push: 120, damage: 1.2, recover: 1.0 },
    'mer.walze2': { kind: 'wave', phase: 3, from: 'boss', both: true, windup: 1.8, width: 180, length: 1000, band: 80, speed: 420, shadow: 400, push: 120, damage: 1.2, recover: 1.2 },
    'mer.blick': { kind: 'gaze', phase: 1, windup: 2.0, lids: 0.6, half: 25, r: 600, dur: 3.0, recover: 1.0 },
    'mer.zwillingsblick': { kind: 'gaze', phase: 3, windup: 2.0, lids: 0.6, half: 25, r: 600, dur: 3.0, twin: true, twinOff: 90, recover: 1.0 },
    'mer.strudel': { kind: 'whirl', phase: 1, windup: 1.6, count: 1, r: 240, pull: 60, dur: 3.0, zone: Z_WHIRL, recover: 1.0, byPhase: { 2: { count: 4 } } },
    'mer.tauchen': { kind: 'charge', phase: 2, dive: true, over: true, windup: 2.0, width: 280, speed: 700, damage: 1.4, recover: 0.6, wall: 0.6,
      window: { dur: 2.0, mult: 1.2 } },
    'mer.strandsprung': { kind: 'leap', phase: 2, windup: 2.8, follow: 0.5, freeze: 2.3, r: 170, damage: 1.4, push: 100, recover: 1.2 },
    'mer.springflut': { kind: 'wave', phase: 2, dirs: [45, 135, 225, 315], windup: 3.6, band: 260, speed: 300, shadow: 600, push: 80, damage: 1.6,
      calm: 1.0, recover: 0.5, byPhase: { 3: { count: 2 } }, get call() { return G.t('boss.merduun.flood'); } },
  });

  // ---- Isvaldra, die Reifwitwe (B6, Ebene 60, frostthron), Präfix 'isv.' ----
  const ICICLE = { block: 'icicle', life: 8, keep: 2, reach: true }; // höchstens 2 bleiben je Salve stehen, nie einsperrend (Spieler + Begleiter)
  Object.assign(maneuvers, {
    // Zapfenkranz (T4 B1, 23.12.2026): Mitte auf dem Spieler + 4 im Ring 200 px, freier Gürtel 48 px für den Körper (80 px ohne), ≥ 2 Auswege ≥ 90° auseinander (ringSpots)
    'isv.zapfen': { kind: 'salvo', phase: 1, at: 'ring', windup: 1.4, count: 5, r: 60, ring: { radius: 200 }, stagger: 0.1, damage: 0.8, recover: 1.0, cover: ICICLE },
    'isv.lanze': { kind: 'lance', phase: 1, windup: 1.4, width: 40, count: 1, spread: 0, damage: 1.2, recover: 1.0,
      shatter: ['eisblock-', 'eiswachstum-'], splinters: 6, splinterLen: 420, splinterWarn: 1.2, splinterFrom: 115, splinterDamage: 0.7 },
    'isv.doppellanze': { kind: 'lance', phase: 3, windup: 1.4, width: 40, count: 2, spread: 40, damage: 1.2, recover: 1.2, window: { dur: 2.0, mult: 1.3 },
      shatter: ['eisblock-', 'eiswachstum-'], splinters: 6, splinterLen: 420, splinterWarn: 1.2, splinterFrom: 115, splinterDamage: 0.7 },
    'isv.nova': { kind: 'stomp', phase: 1, windup: 2.0, r: 200, damage: 1.0, gauge: 0.2, recover: 1.2, byPhase: { 2: { windup: 2.5 } } }, // 0.8 W5 Fairness Nahkampf: ab P2 längere Warnung
    'isv.kreisnova': { kind: 'salvo', phase: 2, at: 'script', windup: 3.0, count: 1, r: 200, damage: 1.0, gauge: 0.2, recover: 1.2 }, // Nova auf den gefrorenen Kreis
    'isv.schleppe': { kind: 'sweep', phase: 1, windup: 1.8, half: 80, r: 260, damage: 1.2, recover: 1.2, trail: Z_ICETRAIL },
    'isv.teleport': { kind: 'leap', phase: 1, windup: 1.6, follow: 0, freeze: 1.6, r: 110, damage: 1.0, push: 80, target: 'throne', recover: 1.0 },
    'isv.frost': { kind: 'frost', phase: 2, windup: 1.4, dur: 8, recover: 0.8 },
    'isv.eiswuchs': { kind: 'grow', phase: 3, windup: 1.8, life: 14, max: 4, recover: 0.8 },
    'isv.blizzard': { kind: 'blizzard', phase: 2, windup: 3.0, dur: 6, factor: 4, tick: 0.15, tickEvery: 0.5, recover: 0.5, window: { dur: 5.0, mult: 1.5 }, // danach erschöpft: Fenster
      get call() { return G.t('boss.isvaldra.blizzard'); } },
  });

  const chains = {
    'pyr.glutstoss': { phase: 1, steps: [{ m: 'pyr.faecher', gapAfter: 0.5 }, { m: 'pyr.ansturm', gapAfter: 0 }] },            // K1
    'pyr.schmelzdruck': { phase: 1, steps: [{ m: 'pyr.schmelze', gapAfter: 0.4 }, { m: 'pyr.ausbruch', gapAfter: 0.6 }, { m: 'pyr.fegen', gapAfter: 0 }] }, // K2
    'pyr.himmelsritt': { phase: 2, steps: [{ m: 'pyr.ueberflug', gapAfter: 0.6 }, { m: 'pyr.landesprung', gapAfter: 0.4 }, { m: 'pyr.ansturm', gapAfter: 0 }] }, // K3
    'pyr.aschesturm': { phase: 3, steps: [{ m: 'pyr.ueberflug', gapAfter: 0.4 }, { m: 'pyr.schmelze', gapAfter: 0.4 }, { m: 'pyr.schmelze', gapAfter: 0 }] }, // K4

    'tor.steinhagel': { phase: 1, steps: [{ m: 'tor.salve', gapAfter: 0.6 }, { m: 'tor.stampfer', gapAfter: 0 }] },                                  // Torgrund K1
    'tor.bergsturz': { phase: 2, steps: [{ m: 'tor.saeulenwurf', gapAfter: 0.6 }, { m: 'tor.felsrolle', gapAfter: 0.6 }, { m: 'tor.beben', gapAfter: 0 }] }, // K2
    'tor.erdbruch': { phase: 3, steps: [{ m: 'tor.erdspalt', gapAfter: 1.0 }, { m: 'tor.erdspalt', gapAfter: 0.4 }, { m: 'tor.doppelbeben', gapAfter: 0 }] }, // K3

    'vol.donnerwurf': { phase: 1, steps: [{ m: 'vol.bumerang', gapAfter: 0.6 }, { m: 'vol.spulensprung', gapAfter: 0 }] },                           // Voltharr K1
    'vol.blitzfolge': { phase: 2, steps: [{ m: 'vol.warnreihe', gapAfter: 1.2 }, { m: 'vol.spulensprung', gapAfter: 0.6 }, { m: 'vol.donnerklatsch', gapAfter: 0 }] }, // K2
    'vol.kettensturm': { phase: 3, steps: [{ m: 'vol.kettenschwung', gapAfter: 1.2 }, { m: 'vol.ueberladung', gapAfter: 0 }] },                      // K3
  };

  // Mini-Bosse (T4 A3)
  Object.assign(chains, {
    'sko.russkette': { phase: 1, steps: [{ m: 'sko.funkenregen', gapAfter: 0.6 }, { m: 'sko.russsturm', gapAfter: 0 }] },
    'sko.glutfalle': { phase: 2, steps: [{ m: 'sko.glutnetz', gapAfter: 0.4 }, { m: 'sko.glutsprung', gapAfter: 0 }] },
    'yl.saat': { phase: 1, steps: [{ m: 'yl.moerser', gapAfter: 0.6 }, { m: 'yl.ranke', gapAfter: 0 }] },
    'yl.dickicht': { phase: 2, steps: [{ m: 'yl.bewuchs', gapAfter: 0.6 }, { m: 'yl.wurzelsprung', gapAfter: 0 }] },
    'vr.funkenjagd': { phase: 1, steps: [{ m: 'vr.funkenseen', gapAfter: 0.6 }, { m: 'vr.sturm', gapAfter: 0 }] },
    'vr.kopftausch': { phase: 2, steps: [{ m: 'vr.sturm', gapAfter: 0.5 }, { m: 'vr.sturm2', gapAfter: 0 }] }, // 2. Sturm vom Schwanzende (Kopftausch)
  });

  // T4 B1: Merduun, Isvaldra
  Object.assign(chains, {
    'mer.sogfalle': { phase: 1, steps: [{ m: 'mer.strudel', gapAfter: 0.4 }, { m: 'mer.haarstich', gapAfter: 0 }] },
    'mer.steinblick': { phase: 1, steps: [{ m: 'mer.blick', gapAfter: 2.0 }, { m: 'mer.walze', gapAfter: 0 }] }, // Walze ≥ 2 s nach dem Blick
    'mer.tiefenjagd': { phase: 2, steps: [{ m: 'mer.tauchen', gapAfter: 0.6 }, { m: 'mer.haarstich', gapAfter: 0 }] },
    'mer.strandritt': { phase: 2, steps: [{ m: 'mer.strandsprung', gapAfter: 0.6 }, { m: 'mer.walze', gapAfter: 0 }] },
    'mer.zwillingsflut': { phase: 3, steps: [{ m: 'mer.zwillingsblick', gapAfter: 2.0 }, { m: 'mer.walze2', gapAfter: 0 }] },
    'isv.zapfenlanze': { phase: 1, steps: [{ m: 'isv.zapfen', gapAfter: 0.6 }, { m: 'isv.lanze', gapAfter: 0 }] },
    'isv.eisfalle': { phase: 3, steps: [{ m: 'isv.eiswuchs', gapAfter: 0.6 }, { m: 'isv.lanze', gapAfter: 0 }] }, // Splitter folgen aus der Lanze
    'isv.frostnova': { phase: 2, steps: [{ m: 'isv.frost', gapAfter: 0.4 }, { m: 'isv.kreisnova', gapAfter: 0 }] },
    'isv.winterzorn': { phase: 3, steps: [{ m: 'isv.doppellanze', gapAfter: 0.6 }, { m: 'isv.nova', gapAfter: 0 }] },
  });

  // ---- T4 B2: Mini-Bosse Kelvorn (Flutsaal), Kaldrum (Frosthalle), Gresmol (Sporenkeller) – Phasen 100/50, keine Boss-Signatur
  // (keine Gezeiten/kein Blick, keine Kälte/Wärmekreise/kein Eiswuchs, keine reifenden Ableger). Präfixe kel./kal./gre.
  const Z_LURE = { shape: 'circle', radius: 70, warn: 1.5, active: 0.3, fade: 0.5, hit: 0.8, look: 'foam', perOwner: 14 };             // Köderblitz (hit 0.8 wie Zapfen, balance-analyst 23.12.2026)
  const Z_INK = { shape: 'circle', radius: 120, warn: 1.2, active: 5, fade: 1.0, dps: 0.05, hitEvery: 0.5, effect: { slow: { factor: 0.7, duration: 0.6 } },
    look: 'ink', perOwner: 14, maxActive: 2 };                                                                                           // Tintenwolke (nur langsam)
  const Z_ICEFALL = { shape: 'circle', radius: 55, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'frost', perOwner: 14 };          // Zapfenfall / Zapfen am Säulenfuß
  const Z_BILE = { shape: 'circle', radius: 50, warn: 1.5, active: 3.0, fade: 0.6, hit: 0.5, dps: 0.4, hitEvery: 0.5, look: 'poison', perOwner: 14, maxActive: 6 }; // Gallespucke
  const Z_GAS = { shape: 'circle', radius: 60, warn: 1.2, active: 6, fade: 1.0, dps: 0.3, hitEvery: 0.5, drift: { speed: 40, turn: 0.5 }, look: 'spore',
    perOwner: 14, maxActive: 3 };                                                                                                        // Gasblase (treibt)
  const Z_BARREL = { shape: 'circle', radius: 90, warn: 1.0, active: 6, fade: 1.0, dps: 0.5, hitEvery: 0.5, look: 'poison', perOwner: 14, maxActive: 3 }; // zerbrochenes Fass (6 s, stapelt nicht mit Galle/Gas – balance-analyst)
  Object.assign(maneuvers, {
    'kel.koeder': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 1, minGap: 0, spread: 0, zone: Z_LURE, recover: 1.0 },
    'kel.schnapper': { kind: 'charge', phase: 1, windup: 1.4, width: 80, speed: 760, damage: 1.4, recover: 0.8, wall: 1.0,
      ram: { tag: 'saeule-', stun: 0, zones: { zone: Z_LURE, count: 2, edge: 60 } } }, // an der Säule: zwei Köderblitze seitlich (boss-designer B2a, ohne Betäubung)
    'kel.tinte': { kind: 'ground', phase: 1, windup: 1.2, layout: 'self', count: 1, zone: Z_INK, recover: 0.8 },
    'kel.quallen': { kind: 'salvo', phase: 2, windup: 1.5, at: 'row', count: 4, r: 50, minGap: 110, stagger: 0.15, damage: 0.6, recover: 1.2,
      minion: { id: 'deepJelly', max: 3 } },
    'kel.sogstoss': { kind: 'stomp', phase: 2, windup: 1.5, r: 110, damage: 1.0, push: 90, recover: 1.0 },
    'kal.stoss': { kind: 'charge', phase: 1, windup: 1.4, width: 90, speed: 720, damage: 1.5, recover: 0.8, wall: 1.0,
      ram: { tag: 'saeule-', stun: 0, zones: { zone: Z_ICEFALL, count: 3, ring: 95 } } }, // an der Säule: Zapfen fallen am Säulenfuß (keine Betäubung)
    'kal.stampfen': { kind: 'stomp', phase: 1, windup: 1.5, r: 100, damage: 1.0, recover: 1.0 },
    'kal.zapfenfall': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 3, minGap: 160, spread: 380, zone: Z_ICEFALL, recover: 1.0 },
    'kal.brocken': { kind: 'salvo', phase: 2, windup: 1.5, at: 'row', count: 5, r: 50, minGap: 110, stagger: 0.15, damage: 0.6, recover: 1.2 },
    'gre.platzsprung': { kind: 'leap', phase: 1, windup: 1.8, follow: 0.5, freeze: 1.3, r: 80, damage: 1.4, push: 60, breaks: 'fass-', recover: 1.6,
      window: { dur: 1.5, mult: 1.3 } },
    'gre.waelzen': { kind: 'charge', phase: 1, windup: 1.4, width: 80, speed: 620, damage: 1.3, recover: 0.8, wall: 1.0, ram: { tag: 'fass-', stun: 0 } },
    'gre.galle': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 3, minGap: 120, spread: 300, zone: Z_BILE, recover: 1.0 },
    'gre.aufblaehen': { kind: 'stomp', phase: 2, windup: 1.5, r: 110, damage: 1.2, recover: 1.2 },
    'gre.gasblasen': { kind: 'ground', phase: 2, windup: 1.2, layout: 'self', count: 1, zone: Z_GAS, recover: 1.0 },
  });
  Object.assign(chains, {
    'kel.lockruf': { phase: 1, steps: [{ m: 'kel.koeder', gapAfter: 0.6 }, { m: 'kel.schnapper', gapAfter: 0 }] },
    'kel.truebung': { phase: 1, steps: [{ m: 'kel.tinte', gapAfter: 0.6 }, { m: 'kel.schnapper', gapAfter: 0 }] }, // Tinte verlangsamt, dann Schnapper (boss-designer B2a)
    'kel.doppelschnapper': { phase: 2, steps: [{ m: 'kel.schnapper', gapAfter: 0.6 }, { m: 'kel.schnapper', gapAfter: 0 }] },
    'kal.lawine': { phase: 1, steps: [{ m: 'kal.zapfenfall', gapAfter: 0.6 }, { m: 'kal.stampfen', gapAfter: 0 }] },
    'kal.doppelsturm': { phase: 2, steps: [{ m: 'kal.stoss', gapAfter: 0.6 }, { m: 'kal.stoss', gapAfter: 0 }] },
    'gre.gallsprung': { phase: 1, steps: [{ m: 'gre.galle', gapAfter: 0.6 }, { m: 'gre.platzsprung', gapAfter: 0 }] },
    'gre.blaehwalze': { phase: 2, steps: [{ m: 'gre.waelzen', gapAfter: 0.6 }, { m: 'gre.aufblaehen', gapAfter: 0 }] },
  });

  // ---- Mini-Bosse B5/B8 (T4 C3, 23.12.2026): Nyxara (Ebene 45, thronvorsaal), Aurivar (Ebene 75, rundtempel) – nur vorhandene Manöver-Arten ----
  const Z_MOTHDUST = { shape: 'circle', radius: 55, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'gravedust', perOwner: 14 };
  const Z_MOTHCLOUD = { shape: 'circle', radius: 70, warn: 1.2, active: 6, fade: 1.0, dps: 0.05, hitEvery: 0.5, effect: { slow: { factor: 0.7, duration: 0.6 } }, drift: { speed: 40, turn: 0.5 },
    look: 'gravedust', perOwner: 14, maxActive: 2 }; // Staubwolke: bremst, wandert
  const Z_MARBLE = { shape: 'circle', radius: 50, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'marble', perOwner: 14 };
  Object.assign(maneuvers, {
    'nyx.sturzflug': { kind: 'charge', phase: 1, windup: 1.4, width: 90, speed: 720, damage: 1.4, recover: 0.8, wall: 1.0,
      ram: { tag: 'saeule-', stun: 0, zones: { zone: Z_MOTHDUST, count: 3, ring: 95 } } }, // an der Säule rieselt Grabstaub
    'nyx.fluegelhieb': { kind: 'sweep', phase: 1, windup: 1.5, half: 80, r: 100, damage: 1.0, recover: 0.8 },
    'nyx.staubfall': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 3, minGap: 160, spread: 380, zone: Z_MOTHDUST, recover: 1.0 },
    'nyx.schuppen': { kind: 'fan', phase: 2, windup: 1.4, glow: 0.5, lines: 7, spread: 120, width: 26, length: 700, damage: 0.6, recover: 1.0,
      projectile: { kind: 'orb', speed: 320, radius: 9, color: '#c9a8ff', rim: '#120c22', core: '#f0e8ff' } },
    'nyx.flattersprung': { kind: 'leap', phase: 2, windup: 1.85, follow: 0.5, freeze: 1.35, r: 80, damage: 1.2, push: 60, recover: 1.4, window: { dur: 1.5, mult: 1.3 } },
    'nyx.staubwolke': { kind: 'ground', phase: 2, windup: 1.2, layout: 'self', count: 1, zone: Z_MOTHCLOUD, recover: 0.8 },
    'aur.ansturm': { kind: 'charge', phase: 1, windup: 1.4, width: 90, speed: 720, damage: 1.5, recover: 0.8, wall: 1.0,
      ram: { tag: 'altar-', stun: 0, zones: { zone: Z_MARBLE, count: 4, ring: 150 } } }, // am Altar springen Marmorsplitter ab
    'aur.schweif': { kind: 'sweep', phase: 1, windup: 1.5, half: 80, r: 100, damage: 1.0, recover: 0.8 },
    'aur.krallenspur': { kind: 'salvo', phase: 1, windup: 1.5, at: 'row', count: 5, r: 50, minGap: 110, stagger: 0.15, damage: 0.7, recover: 1.0 },
    'aur.prankensprung': { kind: 'leap', phase: 2, windup: 1.85, follow: 0.5, freeze: 1.35, r: 80, damage: 1.3, push: 60, recover: 1.4, window: { dur: 1.5, mult: 1.3 } },
    'aur.doppelpranke': { kind: 'lash', phase: 2, windup: 1.4, count: 2, spread: 40, length: 380, width: 70, damage: 0.9, recover: 0.8 },
    'aur.gebruell': { kind: 'stomp', phase: 2, windup: 1.5, r: 100, damage: 1.0, recover: 1.0 },
  });
  Object.assign(chains, {
    'nyx.staubhieb': { phase: 2, steps: [{ m: 'nyx.staubfall', gapAfter: 0.6 }, { m: 'nyx.fluegelhieb', gapAfter: 0 }] },
    'aur.pirsch': { phase: 1, steps: [{ m: 'aur.krallenspur', gapAfter: 0.6 }, { m: 'aur.schweif', gapAfter: 0 }] },
    'aur.doppelansturm': { phase: 2, steps: [{ m: 'aur.ansturm', gapAfter: 0.6 }, { m: 'aur.ansturm', gapAfter: 0 }] },
  });

  // ---- Mini-Bosse B9/B10 (T4 D2, 23.12.2026): Tickwerk (Ebene 85, zahnradring), Ysgrul (Ebene 95, mittelRiss) ----
  const Z_RIVET = { shape: 'circle', radius: 55, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'rivet', perOwner: 14 };
  const Z_COGCHIP = { shape: 'circle', radius: 45, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'rivet', perOwner: 14 };
  const Z_RIFTSPARK = { shape: 'circle', radius: 55, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'shardrift', perOwner: 14 };
  const Z_RIFTCHIP = { shape: 'circle', radius: 45, warn: 1.5, active: 0.2, fade: 0.4, hit: 0.8, look: 'shardrift', perOwner: 14 };
  Object.assign(maneuvers, {
    'tick.aufziehsturm': { kind: 'charge', phase: 1, windup: 1.4, width: 90, speed: 720, damage: 1.4, recover: 0.8, wall: 1.0,
      ram: { tag: 'zahnblock-', stun: 0, zones: { zone: Z_COGCHIP, count: 4, ring: 140 } } }, // am Zahnradblock springen Zähne ab
    'tick.schere': { kind: 'sweep', phase: 1, windup: 1.5, half: 80, r: 100, damage: 1.0, recover: 0.8 },
    'tick.nieten': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 3, minGap: 160, spread: 380, zone: Z_RIVET, recover: 1.0 },
    'tick.federsprung': { kind: 'leap', phase: 2, windup: 1.85, follow: 0.5, freeze: 1.35, r: 80, damage: 1.2, push: 60, recover: 1.4, window: { dur: 1.5, mult: 1.3 } },
    'tick.zeiger': { kind: 'lash', phase: 2, windup: 1.4, count: 2, spread: 40, length: 380, width: 70, damage: 0.9, recover: 0.8 },
    'tick.ticken': { kind: 'stomp', phase: 2, windup: 1.5, r: 95, damage: 1.0, recover: 1.0 },
    'ysg.gleitstoss': { kind: 'charge', phase: 1, windup: 1.4, width: 90, speed: 720, damage: 1.4, recover: 0.8, wall: 1.0,
      ram: { tag: 'splitter-', stun: 0, zones: { zone: Z_RIFTCHIP, count: 4, ring: 140 } } }, // nur an Felssplittern (Abgründe stoppen ihn ohne Zonen)
    'ysg.schwanz': { kind: 'sweep', phase: 1, windup: 1.5, half: 80, r: 100, damage: 1.0, recover: 0.8 },
    'ysg.funken': { kind: 'ground', phase: 1, windup: 1.5, layout: 'point', count: 3, minGap: 160, spread: 380, zone: Z_RIFTSPARK, recover: 1.0 },
    'ysg.gleitsprung': { kind: 'leap', phase: 2, windup: 1.85, follow: 0.5, freeze: 1.35, r: 80, damage: 1.2, push: 0, recover: 1.4, window: { dur: 1.5, mult: 1.3 } }, // ohne Stoß: nie in den Abgrund schieben
    'ysg.stacheln': { kind: 'fan', phase: 2, windup: 1.4, glow: 0.5, lines: 5, spread: 100, width: 26, length: 700, damage: 0.6, recover: 1.0,
      projectile: { kind: 'orb', speed: 320, radius: 9, color: '#e88ab8', rim: '#1a0c16', core: '#ffe4f2' } },
    'ysg.fluegel': { kind: 'stomp', phase: 2, windup: 1.5, r: 95, damage: 1.0, recover: 1.0 },
  });
  Object.assign(chains, {
    'tick.werkbank': { phase: 1, steps: [{ m: 'tick.nieten', gapAfter: 0.6 }, { m: 'tick.schere', gapAfter: 0 }] },
    'tick.doppelsturm': { phase: 2, steps: [{ m: 'tick.aufziehsturm', gapAfter: 0.6 }, { m: 'tick.aufziehsturm', gapAfter: 0 }] },
    'ysg.rissschlag': { phase: 1, steps: [{ m: 'ysg.funken', gapAfter: 0.6 }, { m: 'ysg.schwanz', gapAfter: 0 }] },
    'ysg.doppelstoss': { phase: 2, steps: [{ m: 'ysg.gleitstoss', gapAfter: 0.6 }, { m: 'ysg.gleitstoss', gapAfter: 0 }] },
  });

  // ---- Morbarg, der Schimmelfürst (B7, Ebene 70, seuchenbecken), Präfix 'mor.' – T4 B2b (23.12.2026) ----
  // Signatur Pilzgarten (N10 Ableger): Ableger (enemies.moldSprout, r 30, Reife-Uhr lifetime 6 s) platzen zur Giftwolke (burst Z_MOLDCLOUD,
  // r 150, 8 s, Warnung 2,0 s, höchstens 3 gleichzeitig); in einer Giftlache (Z_POOL) reifen sie in poolRipen s. defs.morbarg.garden.max je Phase.
  const Z_POOL = { shape: 'circle', radius: 90, warn: 1.5, active: 12, fade: 1.0, dps: 0.35, hitEvery: 0.5, look: 'poison', perOwner: 14, maxActive: 4 }; // Pfütze → Giftlache (P2)
  const Z_SPOREWAVE = { shape: 'circle', radius: 200, warn: 1.2, active: 20, fade: 1.0, dps: 0.3, hitEvery: 0.5, look: 'mold', perOwner: 14, maxActive: 5,
    drift: { speed: 70, turn: 0 } }; // Sporenwelle (P3): driftet geradeaus über die Arena (Richtung setzt das Skript), berührte Ableger reifen sofort
  const SPROUT = { id: 'moldSprout', max: 4 };
  Object.assign(maneuvers, {
    'mor.sporenwurf': { kind: 'salvo', phase: 1, windup: 1.4, count: 3, r: 60, minGap: 150, spread: 320, stagger: 0.15, damage: 0.7, recover: 1.0,
      minion: SPROUT, byPhase: { 2: { minion: { id: 'moldSprout', max: 6 } } } }, // Einschlag wird Ableger
    'mor.aussaat': { kind: 'salvo', phase: 1, at: 'script', windup: 1.5, count: 4, r: 50, stagger: 0.12, damage: 0.5, recover: 1.0,
      minion: SPROUT, byPhase: { 2: { count: 6, minion: { id: 'moldSprout', max: 6 } } } }, // Pilz-Plätze (pilz-platz-*)
    'mor.sporenstern': { kind: 'fan', phase: 1, windup: 1.6, glow: 0.6, lines: 9, spread: 320, width: 30, length: 900, damage: 0.8, recover: 1.2,
      projectile: { kind: 'orb', speed: 320, radius: 10, color: '#a8a848', rim: '#1e220c', core: '#e8e8b0' } }, // stumpfe Sporen (nie Limette)
    'mor.plumps': { kind: 'leap', phase: 1, windup: 2.6, follow: 0.4, freeze: 2.2, r: 150, damage: 1.3, push: 90, recover: 1.0, window: { dur: 2.0, mult: 1.3 },
      ring: { count: 3, radius: 230 } }, // Landung: Ableger-Ring (Skript onLand, höchstens garden.max)
    'mor.erntezeit': { kind: 'harvest', phase: 2, windup: 1.6, recover: 0.8, get call() { return G.t('boss.morbarg.harvest'); } }, // alle Ableger reifen
    'mor.giftlache': { kind: 'ground', phase: 2, layout: 'marks', marks: 'pfuetze-', count: 4, zone: Z_POOL, recover: 0.8 },
    'mor.aura': { kind: 'stomp', phase: 3, windup: 2.4, r: 260, damage: 1.2, recover: 1.0, window: { dur: 3.0, mult: 1.5 } }, // Aura-Atem, danach Lamellen offen
    'mor.sporenwelle': { kind: 'sporewave', phase: 3, windup: 2.0, zone: Z_SPOREWAVE, lanes: [[-800, 1], [0, 1], [800, 1], [-400, -1], [400, -1]], recover: 0.6,
      get call() { return G.t('boss.morbarg.wave'); } }, // 3 Wolken von Norden, 2 von Süden (Bahnen x, Richtung y)
  });
  Object.assign(chains, {
    'mor.sprungsaat': { phase: 1, steps: [{ m: 'mor.plumps', gapAfter: 0.6 }, { m: 'mor.sporenstern', gapAfter: 0 }] },
    'mor.ernte': { phase: 2, steps: [{ m: 'mor.erntezeit', gapAfter: 0.6 }, { m: 'mor.plumps', gapAfter: 0 }] },
    'mor.aurastern': { phase: 3, steps: [{ m: 'mor.aura', gapAfter: 0.6 }, { m: 'mor.sporenstern', gapAfter: 0 }] },
  });

  // ---- Umbrakhal, der Nachthetzer (B5, Ebene 50, thronsaal), Präfix 'umb.' – T4 C1 (23.12.2026) ----
  // Signatur Echo-Jagd (Skript bossUmbrakhal.js). Warnzeiten gegen 95 px/s gerechnet (Steckbrief rechnete mit 190 px/s).
  Object.assign(maneuvers, {
    'umb.kegel': { kind: 'cone', phase: 1, windup: 2.1, half: 30, r: 480, damage: 1.0, recover: 0.9 }, // Schattenkegel; P2: danach schnappt ein Scheinbild nach (defs.umbrakhal.echo.cone)
    'umb.sprung': { kind: 'leap', phase: 1, windup: 1.85, follow: 0.25, freeze: 1.6, r: 110, damage: 0.8, push: 40, recover: 0.3 },
    'umb.sprungende': { kind: 'leap', phase: 1, windup: 1.85, follow: 0.25, freeze: 1.6, r: 110, damage: 0.8, push: 40, recover: 0.8, window: { dur: 1.8, mult: 1.3 } },
    'umb.kreuz': { kind: 'mooncross', phase: 1, windup: 1.6, width: 110, length: 900, light: 3, damage: 0.9, recover: 0.8 }, // Arme bleiben light s als Lichtfeld (schadlos, entlarvt)
    'umb.schwanz': { kind: 'sweep', phase: 1, windup: 1.6, half: 60, r: 220, damage: 0.8, recover: 0.6 },
    'umb.spaltung': { kind: 'split', phase: 2, windup: 1.2, recover: 0.4, get call() { return G.t('boss.umbrakhal.split'); } },
    'umb.tausch': { kind: 'echoswap', phase: 2, windup: 1.2, recover: 0.3 },
    'umb.loeschen': { kind: 'douse', phase: 3, windup: 1.4, recover: 0.6, window: { dur: 3.0, mult: 1.3 } },
    'umb.orbs': { kind: 'fan', phase: 3, windup: 1.4, glow: 0.6, lines: 4, spread: 96, width: 34, length: 900, damage: 0.7, recover: 0.8,
      projectile: { kind: 'orb', speed: 140, radius: 13, color: '#5a5f9a', rim: '#0c0a1a', core: '#c9d1ff' } },
    'umb.neumond': { kind: 'pattern', phase: 1, pattern: 'newMoon', safeMarks: 'kein-', calm: 0.6, recover: 0.6, get call() { return G.t('boss.umbrakhal.moon'); } },
  });
  Object.assign(chains, {
    'umb.fang': { phase: 1, steps: [{ m: 'umb.kegel', gapAfter: 0.5 }, { m: 'umb.kreuz', gapAfter: 0 }] },
    'umb.hetze': { phase: 1, steps: [{ m: 'umb.sprung', gapAfter: 0.4 }, { m: 'umb.sprung', gapAfter: 0.4 }, { m: 'umb.sprungende', gapAfter: 0 }] },
    'umb.spiegelspiel': { phase: 2, steps: [{ m: 'umb.spaltung', gapAfter: 0.8 }, { m: 'umb.tausch', gapAfter: 0.5 }, { m: 'umb.kegel', gapAfter: 0 }] },
    'umb.finsternis': { phase: 3, steps: [{ m: 'umb.loeschen', gapAfter: 0.6 }, { m: 'umb.orbs', gapAfter: 0.8 }, { m: 'umb.kreuz', gapAfter: 0 }] },
  });

  // ---- Solvarael, der gefallene Erzengel (B8, Ebene 80, rundhalle), Präfix 'sol.' – T4 C2 (23.12.2026) ----
  // Signatur Gnadenkegel + Kokon mit Lichtstelen (Skript bossSolvarael.js). Warnzeiten und Drehtempo gegen 95 px/s (Steckbrief: 190 px/s).
  const Z_LIGHTBEAM = { shape: 'line', radius: 28, length: 900, warn: 2.0, active: 5.0, fade: 0.3, dps: 0.8, hitEvery: 0.4, look: 'lightbeam', motion: { kind: 'spin', speed: 12 }, ownerBound: true, perOwner: 6 };
  Object.assign(maneuvers, {
    'sol.balken': { kind: 'beam', phase: 1, windup: 2.0, count: 1, lead: 45, zone: Z_LIGHTBEAM, recover: 0.8, byPhase: { 3: { count: 2 } } }, // 12°/s: bis r 450 zu Fuß zu halten, P3 zwei gegenüber
    'sol.hagel': { kind: 'salvo', phase: 1, windup: 1.4, count: 7, r: 60, minGap: 190, spread: 460, stagger: 0.12, damage: 0.8, recover: 0.8, cover: { block: 'stone', life: 6, keep: 3, reach: true } },
    'sol.federn': { kind: 'fan', phase: 1, windup: 1.4, glow: 0.6, lines: 12, spread: 330, width: 26, length: 800, damage: 0.6, recover: 0.8,
      projectile: { kind: 'orb', speed: 300, radius: 9, color: '#7a9cc8', rim: '#1c2a40', core: '#f0f6ff' } },
    'sol.sturz': { kind: 'gracering', phase: 1, windup: 2.4, from: 0, to: 190, lift: true, breaks: 'saeule-', damage: 1.2, recover: 0.8, window: { dur: 2.0, mult: 1.3 }, // Himmelssturz: rein in den Kegel oder weit weg
      get call() { return G.t('boss.solvarael.fall'); } },
    'sol.kranz': { kind: 'gracering', phase: 1, windup: 1.6, from: -36, to: 36, damage: 0.8, recover: 0.6 },
    'sol.strahl': { kind: 'lash', phase: 2, windup: 1.5, count: 3, spread: 60, length: 900, width: 70, damage: 0.9, recover: 0.8 },
    'sol.stelenstrahl': { kind: 'stelebeam', phase: 2, windup: 1.6, count: 2, length: 900, width: 50, damage: 0.7, recover: 0.6 },
    'sol.schritt': { kind: 'leap', phase: 3, windup: 1.65, follow: 0.2, freeze: 1.45, r: 95, damage: 0.8, push: 40, recover: 0.3 },
    'sol.schrittende': { kind: 'leap', phase: 3, windup: 1.65, follow: 0.2, freeze: 1.45, r: 95, damage: 0.8, push: 40, recover: 0.8, window: { dur: 2.0, mult: 1.3 } },
    'sol.urteil': { kind: 'pattern', phase: 2, pattern: 'judgement', safeMarks: 'kein-', calm: 0.6, recover: 0.6, get call() { return G.t('boss.solvarael.judge'); } },
    'sol.urteilkehr': { kind: 'pattern', phase: 3, pattern: 'judgementTurn', safeMarks: 'kein-', calm: 0.6, recover: 0.6, get call() { return G.t('boss.solvarael.judge'); } },
  });
  Object.assign(chains, {
    'sol.federsturm': { phase: 1, steps: [{ m: 'sol.federn', gapAfter: 0.5 }, { m: 'sol.federn', gapAfter: 0 }] },
    'sol.gericht': { phase: 1, steps: [{ m: 'sol.kranz', gapAfter: 0.6 }, { m: 'sol.sturz', gapAfter: 0 }] },
    'sol.schwerttanz': { phase: 2, steps: [{ m: 'sol.hagel', gapAfter: 0.5 }, { m: 'sol.strahl', gapAfter: 0 }] },
    'sol.lichtschritt': { phase: 3, steps: [{ m: 'sol.schritt', gapAfter: 0.4 }, { m: 'sol.schritt', gapAfter: 0.4 }, { m: 'sol.schrittende', gapAfter: 0 }] },
  });

  // ---- Ferrumgor, der Maschinenkoloss (B9, Ebene 90, maschinenhalle), Präfix 'fer.' – T4 D1 (23.12.2026) ----
  // Signatur Raumumbau (Skript bossFerrumgor.js). Warnzeiten gegen 95 px/s gerechnet.
  Object.assign(maneuvers, {
    'fer.armsalve': { kind: 'salvo', phase: 1, windup: 1.4, count: 4, r: 70, minGap: 190, spread: 380, stagger: 0.18, damage: 0.9, recover: 0.8 }, // nur solange er Arme trägt (P1)
    'fer.kolben': { kind: 'piston', phase: 1, windup: 1.8, hold: 9, damage: 1.0, recover: 0.6, byPhase: { 3: { windup: 1.5 } } },               // Reihe nächst dem Ziel, hold s als Wand
    'fer.geschuetz': { kind: 'gunsalvo', phase: 1, windup: 1.5, count: 2, width: 40, damage: 0.8, recover: 0.5, byPhase: { 2: { count: 4 } } },
    'fer.band': { kind: 'belt', phase: 1, windup: 1.2, dur: 6, turn: false, recover: 0.2, byPhase: { 2: { turn: true } } },
    'fer.umbau': { kind: 'rebuild', phase: 1, windup: 1.8, hold: 7, damage: 0.8, volleys: 0, recover: 0.4, get call() { return G.t('boss.ferrumgor.rebuild'); } },
    'fer.armwurf': { kind: 'armthrow', phase: 2, windup: 1.9, r: 110, damage: 1.2, recover: 0.7 },
    'fer.raster': { kind: 'rebuild', phase: 2, windup: 1.8, hold: 11, damage: 0.8, volleys: 3, pause: 1.5, salvo: 1.5, gap: 240, width: 90, shot: 1.0, belt: 6, recover: 1.0,
      byPhase: { 3: { cross: true, pause: 2.1 } }, get call() { return G.t('boss.ferrumgor.grid'); } }, // Muster: Serpentine → 3 Salven durch die Gänge → Bänder
    'fer.stampfer': { kind: 'leap', phase: 3, windup: 2.35, follow: 0.3, freeze: 2.05, r: 150, damage: 1.2, push: 80, recover: 0.8, window: { dur: 3.0, mult: 1.3 } },
    'fer.dampf': { kind: 'stomp', phase: 3, windup: 2.4, r: 230, damage: 1.1, recover: 0.8, window: { dur: 3.0, mult: 1.5 } }, // Dampfstoß, danach Kern offen
  });
  Object.assign(chains, {
    'fer.presse': { phase: 1, steps: [{ m: 'fer.kolben', gapAfter: 0.5 }, { m: 'fer.geschuetz', gapAfter: 0 }] },
    'fer.irrgarten': { phase: 2, steps: [{ m: 'fer.umbau', gapAfter: 1.2 }, { m: 'fer.geschuetz', gapAfter: 0 }] },
    'fer.foerderung': { phase: 2, steps: [{ m: 'fer.band', gapAfter: 0.4 }, { m: 'fer.geschuetz', gapAfter: 0 }] },
    'fer.ueberdruck': { phase: 3, steps: [{ m: 'fer.stampfer', gapAfter: 0.6 }, { m: 'fer.dampf', gapAfter: 0 }] },
  });

  // ---- Vorgrath, der Chaosfürst (B10, Ebene 100, rissplattform), Präfix 'vor.' – T4 E1 (23.12.2026) ----
  // Remix der Bosse 1–9 in seinen Farben (Skript bossVorgrath.js, defs.vorgrath.sides). Warnzeiten gegen 95 px/s; Stöße fehlen (nie in den Abgrund).
  const Z_CHAOS = { shape: 'circle', radius: 100, warn: 1.6, active: 2.5, fade: 0.8, hit: 0.9, dps: 0.7, hitEvery: 0.5, look: 'shardrift', perOwner: 14 };
  const Z_RIFTLINE = { shape: 'line', radius: 28, length: 1100, warn: 1.6, active: 6, fade: 0.8, hit: 0.8, dps: 0.8, hitEvery: 0.5, look: 'riftline', perOwner: 14, maxActive: 2 }; // Spalt, heilt nach 6 s
  const COLD_ORB = { kind: 'orb', speed: 300, radius: 10, color: '#4d6bff', rim: '#0b0b12', core: '#c8d4ff' };
  const HOT_ORB = { kind: 'orb', speed: 330, radius: 11, color: '#d63a8c', rim: '#0b0b12', core: '#ffe4f2' };
  Object.assign(maneuvers, {
    // Kaltseite (Linien)
    'vor.lanze': { kind: 'lash', phase: 1, windup: 1.4, count: 1, spread: 0, length: 1300, width: 50, damage: 1.1, recover: 0.7, byPhase: { 3: { count: 2, spread: 40 } } }, // Eislanze (B6)
    'vor.walze': { kind: 'wave', phase: 1, from: 'boss', windup: 1.8, width: 180, length: 1000, band: 80, speed: 420, shadow: 400, push: 0, damage: 1.0, recover: 0.8 },     // Wasserwalze (B2)
    'vor.stromwand': { kind: 'lash', phase: 2, windup: 1.6, count: 3, spread: 120, length: 1200, width: 60, damage: 0.9, recover: 0.8 },                                       // Stromwand (B4)
    // Glutseite (Flächen)
    'vor.faecher': { kind: 'fan', phase: 1, windup: 1.3, glow: 0.6, lines: 5, spread: 60, width: 30, length: 900, damage: 0.7, recover: 0.8, projectile: HOT_ORB },              // Glutfächer (B1)
    'vor.salve': { kind: 'salvo', phase: 1, windup: 1.4, count: 4, r: 80, minGap: 200, spread: 380, stagger: 0.12, damage: 0.9, recover: 0.8 },                               // Steinsalve (B3)
    'vor.ausbruch': { kind: 'erupt', phase: 2, windup: 1.6, count: 3, zone: Z_CHAOS, minGap: 240, spread: 420, awayFromMelt: 0, recover: 0.8 },                               // Lavaausbruch (B1)
    // eigene
    'vor.riss': { kind: 'ground', phase: 1, windup: 1.6, layout: 'web', count: 1, zone: Z_RIFTLINE, recover: 0.5 },
    'vor.klone': { kind: 'clones', phase: 2, windup: 1.2, recover: 0.4, get call() { return G.t('boss.vorgrath.clones'); } },
    'vor.tausch': { kind: 'echoswap', phase: 2, windup: 1.2, recover: 0.3 },
    'vor.zeitriss': { kind: 'bubble', phase: 2, windup: 1.2, r: 220, dur: 7, recover: 0.3 },
    'vor.splitter': { kind: 'fan', phase: 3, windup: 1.4, glow: 0.6, lines: 10, spread: 324, width: 28, length: 800, damage: 0.7, recover: 0.8, projectile: COLD_ORB },
    'vor.brocken': { kind: 'salvo', phase: 3, windup: 2.1, count: 1, r: 140, minGap: 0, spread: 0, damage: 1.2, recover: 0.8, window: { dur: 2.0, mult: 1.3 }, cover: { block: 'boulder', life: 10, keep: 1, reach: true } }, // Fragmentwurf
    'vor.mitte': { kind: 'leap', phase: 4, windup: 1.6, follow: 0, freeze: 1.6, r: 100, target: 'center', damage: 0.8, push: 0, recover: 0.2 }, // Sprung zur Mitte vor dem Stoß
    'vor.stoss': { kind: 'merge', phase: 4, windup: 2.6, r: 290, gap: 80, turn: 60, damage: 1.2, recover: 0.8, window: { dur: 3.0, mult: 1.5 } },
    'vor.rissregen': { kind: 'collapse', phase: 4, windup: 6.0, rings: [[800, 1160, 6.0], [550, 800, 9.4], [300, 550, 12.8]], damage: 1.4, recover: 1.0, window: { dur: 3.0, mult: 1.3 },
      get call() { return G.t('boss.vorgrath.rain'); } },
  });
  Object.assign(chains, {
    'vor.zerreissen': { phase: 1, steps: [{ m: 'vor.riss', gapAfter: 0.5 }, { m: 'vor.salve', gapAfter: 0 }] },
    'vor.frostspur': { phase: 1, steps: [{ m: 'vor.riss', gapAfter: 0.5 }, { m: 'vor.lanze', gapAfter: 0 }] },
    'vor.spiegel': { phase: 2, steps: [{ m: 'vor.klone', gapAfter: 0.8 }, { m: 'vor.tausch', gapAfter: 0 }] },
    'vor.zeitfalle': { phase: 2, steps: [{ m: 'vor.zeitriss', gapAfter: 0.4 }, { m: 'vor.faecher', gapAfter: 0 }] },
    'vor.bruch': { phase: 3, steps: [{ m: 'vor.brocken', gapAfter: 0.6 }, { m: 'vor.splitter', gapAfter: 0 }] },
    'vor.verschmelzung': { phase: 4, steps: [{ m: 'vor.lanze', gapAfter: 0.5 }, { m: 'vor.salve', gapAfter: 0.6 }, { m: 'vor.mitte', gapAfter: 0.4 }, { m: 'vor.stoss', gapAfter: 0 }] },
    'vor.kernstoss': { phase: 4, steps: [{ m: 'vor.mitte', gapAfter: 0.4 }, { m: 'vor.stoss', gapAfter: 0 }] },
  });

  // ---- 0.8 W5 Kombinationen der letzten Phase (Turm-Bosse): zwei passende Angriffe mit sichtbarer Lücke zum Ausweichen, nie ein Todesangriff ----
  Object.assign(chains, {
    'pyr.kehraus': { phase: 3, steps: [{ m: 'pyr.fegen', gapAfter: 0.9 }, { m: 'pyr.faecher', gapAfter: 0 }] },
    'mer.brandung': { phase: 3, steps: [{ m: 'mer.walze', gapAfter: 1.0 }, { m: 'mer.haarstich', gapAfter: 0 }] },
    'tor.geroell': { phase: 3, steps: [{ m: 'tor.steinregen', gapAfter: 1.0 }, { m: 'tor.felsrolle', gapAfter: 0 }] },
    'vol.rueckschlag': { phase: 3, steps: [{ m: 'vol.bumerang', gapAfter: 1.2 }, { m: 'vol.donnerklatsch', gapAfter: 0 }] },
    'umb.nachtschnitt': { phase: 3, steps: [{ m: 'umb.kreuz', gapAfter: 1.0 }, { m: 'umb.schwanz', gapAfter: 0 }] },
    'isv.splitterstoss': { phase: 3, steps: [{ m: 'isv.zapfen', gapAfter: 1.0 }, { m: 'isv.doppellanze', gapAfter: 0 }] },
    'mor.atemzug': { phase: 3, steps: [{ m: 'mor.sporenwurf', gapAfter: 1.2 }, { m: 'mor.aura', gapAfter: 0 }] },
    'sol.federgericht': { phase: 3, steps: [{ m: 'sol.strahl', gapAfter: 1.0 }, { m: 'sol.federn', gapAfter: 0 }] },
    'fer.ventil': { phase: 3, steps: [{ m: 'fer.geschuetz', gapAfter: 1.2 }, { m: 'fer.dampf', gapAfter: 0 }] },
    'vor.nahtsturm': { phase: 4, steps: [{ m: 'vor.stromwand', gapAfter: 1.0 }, { m: 'vor.splitter', gapAfter: 0 }] },
  });

  // ---- Aeryx, Sturmfürst (0.7 WB1, Welt-Boss des Sturmgipfels W6), Präfix 'aer.' ----
  // classic = eines der zehn klassischen Muster (js/data/enemies.js aeryx.classic, ausgeführt von der Gegner-KI wie bis 0.6; Vorwarnung
  // ≥ 1,0 s); hold/recover/window an der Windstille = Gewitterherz, danach 4 s Ruhe mit Schadensfenster × 1,3 (Beschluss 4 der Welt-Bosse).
  // Wolkensturz-Schaden ≤ Sturzflug (1,2 ≤ 1,3, Plan WB1). every/first = Abklingzeit als Zusatzzug (s), cd = gemeinsamer Abklingschlüssel.
  const AC = G.enemies.aeryx.classic;
  Object.assign(maneuvers, {
    'aer.sturzflug': { kind: 'classic', act: AC.dive },
    'aer.federhagel': { kind: 'classic', act: AC.feathers },
    'aer.federsalve': { kind: 'classic', act: AC.volley },
    'aer.blitzlinie': { kind: 'classic', act: AC.line },
    'aer.blitzkreuz': { kind: 'classic', act: AC.cross },
    'aer.sturmruf': { kind: 'classic', act: AC.gale },
    'aer.donnernetz': { kind: 'classic', act: AC.net },
    'aer.sturmringe': { kind: 'classic', act: AC.rings },
    'aer.himmelsriss': { kind: 'classic', act: AC.rift },
    'aer.gewitterherz': { kind: 'classic', act: AC.heart, every: 30 }, // every nur als Zusatzzug (2. Begegnung, Phase 2)
    'aer.windstille': { kind: 'classic', act: AC.heart, hold: true, recover: 4.0, window: { dur: 4.0, mult: 1.3 } },
    'aer.wolkensturz': { kind: 'leap', follow: 0.5, freeze: 1.1, r: 110, damage: 1.2, push: 60, recover: 0.6, every: 14, first: 8 },
    'aer.saeulenbruch': { kind: 'topple', windup: 1.5, r: 90, damage: 1.0, tag: 'saeule-', near: [60, 400], recover: 0.5, every: 18, first: 6 },
  });
  Object.assign(chains, {
    'aer.k1': { phase: 2, every: 14, cd: 'aer.wolkensturz', steps: [{ m: 'aer.wolkensturz', gapAfter: 0.8 }, { m: 'aer.sturmringe', gapAfter: 0 }] }, // Aeryx K1
    'aer.k2': { phase: 3, every: 18, cd: 'aer.saeulenbruch', steps: [{ m: 'aer.saeulenbruch', gapAfter: 0.8 }, { m: 'aer.federhagel', gapAfter: 0 }] }, // K2
    'aer.k3': { phase: 3, steps: [{ m: 'aer.sturzflug', gapAfter: 0.6 }, { m: 'aer.federsalve', gapAfter: 0 }] },                                      // K3
  });
  // Runensäulen-Arena: 6 Säulen (r 34) im Ring 320 px um den Kampfort (60° + 15° versetzt), Deckung gegen Federhagel/-salve und Sturzflug
  const AERYX_PILLARS = [];
  for (let k = 0; k < 6; k++) {
    const a = ((15 + 60 * k) * Math.PI) / 180;
    AERYX_PILLARS.push({ id: 'saeule-' + (k + 1), dx: Math.round(Math.cos(a) * 320), dy: Math.round(Math.sin(a) * 320), r: 34, look: 'runePillar' });
  }

  // ---- Waldgeist „der Hainhüter“ (0.7 WB2, Welt-Boss des Verzauberten Waldes W1, Lehr-Boss), Präfix 'wg.' ----
  // Werte boss-designer (Nacht 25.12.2026). Lern-Regel: Warnfläche verlassen – nur Kreise und Linien, Kombo erst in Phase 2.
  // Saat = Knospe (artStyle.bud) wächst 2,0 s, platzt als Dornenring r 90; Hecke = Reihe quer bei 55 % der Strecke, danach Wurzelwand
  // (Deckungsblock rootWall, verdorrt nach 10 s, nie einsperrend); Kombo k1: Wurzelstoß durch die Knospe (aim 'salvo').
  const WC = G.enemies.forestSpirit.classic;
  Object.assign(maneuvers, {
    'wg.saat': { kind: 'salvo', windup: 2.0, count: 1, r: 90, minGap: 220, spread: 320, damage: 1.0, look: 'bud', recover: 0.5, byPhase: { 2: { count: 2 } } },
    'wg.pollen': { kind: 'classic', act: WC.pollen },
    'wg.federn': { kind: 'classic', act: WC.feathers },
    'wg.wurzel': { kind: 'lash', windup: 1.4, count: 1, length: 520, width: 60, damage: 1.1, recover: 0.5 },
    'wg.wurzelKnospe': { kind: 'lash', windup: 1.4, count: 1, length: 520, width: 60, damage: 1.1, recover: 0.5, aim: 'salvo' },
    'wg.stampfer': { kind: 'classic', act: WC.stomp },
    'wg.spinnen': { kind: 'classic', act: WC.spiders },
    'wg.astfaecher': { kind: 'classic', act: WC.branches, phase: 2 },
    'wg.hecke': { kind: 'salvo', at: 'front', mid: 0.55, windup: 1.6, count: 3, r: 34, minGap: 60, damage: 0.8, recover: 0.6, phase: 2,
      cover: { block: 'rootWall', life: 10, reach: true, keep: 3 } },
    'wg.fruehling': { kind: 'classic', act: WC.spring },
  });
  Object.assign(chains, {
    'wg.k1': { phase: 2, steps: [{ m: 'wg.saat', gapAfter: 0.6 }, { m: 'wg.wurzelKnospe', gapAfter: 0 }] }, // Saatwurf → Wurzelstoß durch die Knospe
  });
  // Findlinge: 4 (r 38) im Ring 240 px um den Kampfort bei 45/135/225/315°, Deckung gegen Pollen und Federn
  const GROVE_STONES = [];
  for (let k = 0; k < 4; k++) {
    const a = ((45 + 90 * k) * Math.PI) / 180;
    GROVE_STONES.push({ id: 'findling-' + (k + 1), dx: Math.round(Math.cos(a) * 240), dy: Math.round(Math.sin(a) * 240), r: 38, look: 'boulder' });
  }

  // ---- Frostriese Ymrak „der Eisbrecher“ (0.7 WB3, Welt-Boss des Eisreichs W3), Präfix 'ym.' ----
  // Werte boss-designer (Nacht 25.12.2026). Lern-Regel: Verwundbarkeitsfenster mit dem Gelände herbeiführen – der Gletscherlauf prallt an
  // einem Eisblock (Kennung 'eis…': Arena eisblock-1…3, Deckungsblock iceBlock eisbrocken-…) → 3 s betäubt, Schaden × 1,5 (Phase 3: 2 s).
  // Splitterreihe und Brocken lassen Eisblöcke stehen (Deckungsblock iceBlock, nie einsperrend). Frostatem = alte Eisnova (kein Kegel).
  const YC = G.enemies.frostGiant.classic;
  Object.assign(maneuvers, {
    'ym.splitter': { kind: 'salvo', at: 'row', ahead: 110, windup: 1.3, count: 4, r: 44, minGap: 100, damage: 0.9, recover: 0.8,
      cover: { block: 'iceBlock', life: 12, reach: true, keep: 4 } },
    'ym.lauf': { kind: 'charge', windup: 1.6, width: 116, speed: 640, damage: 1.7, recover: 0.8, wall: 1.0, ram: { tag: 'eis', stun: 3.0, taken: 1.5 },
      byPhase: { 3: { ram: { tag: 'eis', stun: 2.0, taken: 1.5 } } } },
    'ym.stampf1': { kind: 'stomp', windup: 1.5, r: 130, damage: 1.0, recover: 0.5 },
    'ym.stampf2': { kind: 'stomp', windup: 1.5, r: 200, damage: 1.2, recover: 1.0 },
    'ym.frostatem': { kind: 'classic', act: YC.breath },
    'ym.salve': { kind: 'classic', act: YC.volley },
    'ym.brocken': { kind: 'salvo', phase: 2, windup: 1.5, count: 1, r: 80, minGap: 220, spread: 200, damage: 1.3, recover: 0.8,
      cover: { block: 'iceBlock', life: 14, reach: true, keep: 2 } },
    'ym.eisrisse': { kind: 'lash', phase: 2, windup: 1.6, count: 3, spread: 240, length: 520, width: 60, damage: 1.0, recover: 1.0 },
    'ym.bruell': { kind: 'quake', phase: 3, windup: 1.6, band: 70, speed: 160, lanes: { count: 3, width: 200, half: 22.5 }, damage: 1.1, recover: 1.2 },
    'ym.golem': { kind: 'classic', act: YC.golem, phase: 3 },
    'ym.gletscher': { kind: 'classic', act: YC.glacier, phase: 3, hold: true },
  });
  Object.assign(chains, {
    'ym.k0': { phase: 1, steps: [{ m: 'ym.stampf1', gapAfter: 0.5 }, { m: 'ym.stampf2', gapAfter: 0 }] }, // Doppelstampf (r 130, dann r 200)
    'ym.k1': { phase: 2, steps: [{ m: 'ym.splitter', gapAfter: 0.6 }, { m: 'ym.stampf1', gapAfter: 0.5 }, { m: 'ym.stampf2', gapAfter: 0 }] }, // Splitterreihe → Doppelstampf
    'ym.k2': { phase: 2, steps: [{ m: 'ym.splitter', gapAfter: 0.6 }, { m: 'ym.lauf', gapAfter: 0 }] }, // Splitterreihe → Gletscherlauf in die neuen Blöcke
  });
  // Eisblöcke: 3 (r 40) im Ring 260 px um den Kampfort bei 30/150/270°, Rammziel und Deckung
  const ICE_BLOCKS = [];
  for (let k = 0; k < 3; k++) {
    const a = ((30 + 120 * k) * Math.PI) / 180;
    ICE_BLOCKS.push({ id: 'eisblock-' + (k + 1), dx: Math.round(Math.cos(a) * 260), dy: Math.round(Math.sin(a) * 260), r: 40, look: 'iceBlock' });
  }

  // ---- Dämonendrache „der Schlackenfürst“ (0.7 WB4, Welt-Boss der Vulkanischen Hölle W2), Präfix 'dd.' ----
  // Werte boss-designer (Nacht 25.12.2026). Bleibt am Boden (kein Überflug). Lern-Regel: Der Boden kann zur Gefahr werden.
  // Glutplatten: Raster 150 px (Kreiszone r 63 auf jeder Zellmitte um den Kampfort), 1,5 s Warnung, 3 s heiß; HÖCHSTENS 9 Platten
  // gleichzeitig (Warnung + heiß, Z_SLAG.maxActive) – ist die Grenze erreicht, fallen weitere aus. Bodenzonen ≤ 24 (Pool).
  // Die Platte unter dem Spieler kommt erst in Phase 3 dazu (center). Sturmlauf mit Glutspur; Prall an einer Basaltsäule = kurz benommen
  // (kein Schadensbonus – das Fenster ist Ymraks Signatur), Splitter fallen am Säulenfuß.
  const Z_SLAG = { shape: 'circle', radius: 63, warn: 1.5, active: 3.0, fade: 0.4, dps: 0.5, hitEvery: 0.5, look: 'slag', maxActive: 9, perOwner: 14 };
  const Z_SLAGTRAIL = { shape: 'line', radius: 30, warn: 1.2, active: 2.5, fade: 0.6, dps: 0.5, hitEvery: 0.5, look: 'slag', perOwner: 14, maxActive: 3 };
  const Z_STREAM = { shape: 'line', radius: 35, length: 520, warn: 1.6, active: 5.0, fade: 0.8, dps: 0.5, hitEvery: 0.5, look: 'lava', perOwner: 14 };
  const Z_SPLINTER = { shape: 'circle', radius: 60, warn: 1.2, active: 0.2, fade: 0.4, hit: 1.0, look: 'rock', perOwner: 14 };
  const DC = G.enemies.demonDragon.classic;
  Object.assign(maneuvers, {
    'dd.platten': { kind: 'ground', windup: 1.5, layout: 'grid', cell: 150, reach: 2, count: 3, zone: Z_SLAG, recover: 0.8,
      byPhase: { 2: { count: 5 }, 3: { count: 7, center: true } } },
    'dd.faecher': { kind: 'classic', act: DC.fan },
    'dd.salve': { kind: 'classic', act: DC.volley },
    'dd.schwanz': { kind: 'sweep', windup: 1.3, half: 90, r: 200, damage: 1.1, recover: 1.0 },
    'dd.lauf': { kind: 'charge', windup: 1.2, width: 90, speed: 680, damage: 1.5, recover: 0.8, wall: 1.0, trail: Z_SLAGTRAIL,
      ram: { tag: 'saeule', stun: 1.0, taken: 1.0, zones: { zone: Z_SPLINTER, count: 3, edge: 70 } } },
    'dd.imps': { kind: 'classic', act: DC.imps },
    'dd.welle': { kind: 'quake', phase: 2, windup: 1.6, band: 70, speed: 150, lanes: { count: 3, width: 200, half: 22.5 }, damage: 1.0, recover: 1.0 },
    'dd.stroeme': { kind: 'ground', phase: 2, windup: 1.6, layout: 'web', count: 3, zone: Z_STREAM, recover: 1.0 },
    'dd.atem1': { kind: 'lash', phase: 2, windup: 1.5, count: 3, spread: 56, length: 520, width: 44, damage: 1.0, recover: 0.3 },
    'dd.atem2': { kind: 'lash', phase: 2, windup: 1.2, count: 3, spread: 56, length: 520, width: 44, damage: 1.0, recover: 0.8, aimOff: 40 },
    'dd.nova': { kind: 'classic', act: DC.nova, phase: 2 },
    'dd.krater': { kind: 'stomp', phase: 3, windup: 1.5, r: 120, damage: 1.3, recover: 0.2 },
    'dd.kraterPlatten': { kind: 'ground', phase: 3, windup: 1.5, layout: 'grid', cell: 150, reach: 2, count: 4, zone: Z_SLAG, recover: 0.8 },
    'dd.schach': { kind: 'classic', act: DC.checker, phase: 3, hold: true },
  });
  Object.assign(chains, {
    'dd.k0': { phase: 1, steps: [{ m: 'dd.platten', gapAfter: 0.8 }, { m: 'dd.lauf', gapAfter: 0 }] },            // Platten → Sturmlauf
    'dd.k1': { phase: 2, steps: [{ m: 'dd.welle', gapAfter: 0.7 }, { m: 'dd.platten', gapAfter: 0 }] },           // Schlackenwelle → Platten
    'dd.atem': { phase: 2, steps: [{ m: 'dd.atem1', gapAfter: 0.4 }, { m: 'dd.atem2', gapAfter: 0 }] },           // Flammenatem: zweimal, versetzt
    'dd.k2': { phase: 3, steps: [{ m: 'dd.atem1', gapAfter: 0.6 }, { m: 'dd.platten', gapAfter: 0 }] },           // Atem → Platten
    'dd.kraterlandung': { phase: 3, steps: [{ m: 'dd.krater', gapAfter: 0.4 }, { m: 'dd.kraterPlatten', gapAfter: 0 }] }, // Stampf r 120, dann 4 Platten
  });
  // Basaltsäulen: 4 (r 36) im Ring 240 px bei 45/135/225/315°, Deckung gegen Feuerfächer und Ziel des Sturmlaufs
  const SLAG_PILLARS = [];
  for (let k = 0; k < 4; k++) {
    const a = ((45 + 90 * k) * Math.PI) / 180;
    SLAG_PILLARS.push({ id: 'saeule-' + (k + 1), dx: Math.round(Math.cos(a) * 240), dy: Math.round(Math.sin(a) * 240), r: 36, look: 'basaltColumn' });
  }

  // ----- Knochenkönig Morvath „der Gruftherr“ (0.7 WB5, Welt-Boss Schattenreich; Werte boss-designer) -----
  // Signatur Seelenernte (Skript js/systems/bossMorvath.js): stirbt ein Diener des Königs, fällt ein Seelenfunke (Gegner soulSpark, 1 Leben),
  // der zum König schwebt; 6 eingesogene Funken → nächster Zug Seelenlanze (ab Phase 2, in Phase 1 höchstens 4). Portalschritt an einen von
  // 3 festen Randorten (Skript leapTarget). Säulensturz = topple ohne Blitz (bolt: false), Totenglocke = Ringwelle vom König (Muster der Phase 3).
  const mvc = (act) => G.enemies.boneKing.classic[act];
  Object.assign(maneuvers, {
    'mo.gruftruf': { kind: 'classic', act: mvc('crypt'), recover: 0.8 },
    'mo.nova': { kind: 'classic', act: mvc('nova'), recover: 0.6 },
    'mo.faecher': { kind: 'classic', act: mvc('fan'), recover: 0.5 },
    'mo.stampfer': { kind: 'classic', act: mvc('slam'), recover: 0.6 },
    'mo.spirale': { kind: 'classic', phase: 2, act: mvc('spiral'), recover: 0.8 },
    'mo.griff': { kind: 'salvo', windup: 1.5, count: 4, r: 60, minGap: 130, spread: 170, stagger: 0.3, damage: 1.0, recover: 0.8 },
    'mo.portal': { kind: 'leap', phase: 2, windup: 1.2, follow: 0, freeze: 1.2, r: 90, damage: 1.2, push: 60, target: 'portal', recover: 1.0 },
    'mo.lanze': { kind: 'lash', phase: 2, windup: 1.6, count: 3, spread: 50, length: 560, width: 44, damage: 1.3, recover: 1.0 },
    'mo.grab': { kind: 'salvo', phase: 3, at: 'row', windup: 1.5, count: 3, r: 70, minGap: 150, damage: 1.0, recover: 1.0, minion: { id: 'skeletonWarrior', max: 6 } },
    'mo.sturz': { kind: 'topple', phase: 3, windup: 1.5, r: 90, damage: 1.0, tag: 'saeule-', near: [60, 400], bolt: false, recover: 0.5 },
    'mo.glocke': { kind: 'quake', phase: 3, windup: 2.5, band: 90, speed: 150, lanes: { count: 3, width: 200, half: 22.5 },
      second: { delay: 1.4, rotate: 25, reach: 420 }, damage: 1.1, recover: 1.0 },
  });
  Object.assign(chains, {
    'mo.k0': { phase: 1, steps: [{ m: 'mo.griff', gapAfter: 0.7 }, { m: 'mo.nova', gapAfter: 0 }] }, // Gruftgriff → Knochennova
  });

  // ----- Kristallwächter „der Prismenhüter“ (0.7 WB6, Welt-Boss Kristallhöhlen; Werte boss-designer) -----
  // Signatur Spiegelstrahl (Skript js/systems/bossPrisma.js, Art mirror): Strahl vom Boss über Kristallpfeiler zur Stelle des Spielers, ganze Bahn
  // ab Sekunde 0 gewarnt, ein Strahl = ein Treffer. Pfeiler sind Spiegel und Deckung; er lässt sie wachsen (regrow), zerschlägt sie (topple),
  // lässt sie schwingen (Resonanz, salvo at 'script') und springt zu ihnen (Prismensprung, leap target 'pillar'). Muster Prismenraster (P3).
  const mvk = (act) => G.enemies.crystalWarden.classic[act];
  Object.assign(maneuvers, {
    'kr.spiegel': { kind: 'mirror', windup: 1.6, count: 1, bounces: 1, length: 700, width: 40, damage: 1.3, recover: 0.8 },
    'kr.spirale': { kind: 'classic', act: mvk('spiral'), recover: 0.8 },
    'kr.nova': { kind: 'classic', act: mvk('nova'), recover: 0.6 },
    'kr.lauf': { kind: 'charge', windup: 1.4, width: 90, speed: 600, damage: 1.3, recover: 0.6, wall: 0.8, ram: { tag: 'kristall-', stun: 0 } },
    'kr.wuchs': { kind: 'regrow', windup: 1.6, max: 3, recover: 0.6 },
    'kr.resonanz': { kind: 'salvo', phase: 2, at: 'script', windup: 1.8, r: 150, stagger: 0, damage: 1.0, recover: 0.8 },
    'kr.schauer': { kind: 'salvo', phase: 2, windup: 1.4, count: 5, r: 60, minGap: 120, spread: 200, stagger: 0.2, damage: 1.0, recover: 0.8 },
    'kr.zerschlag': { kind: 'topple', phase: 2, windup: 1.5, r: 100, damage: 1.0, tag: 'kristall-', near: [60, 420], bolt: false, recover: 0.5 },
    'kr.sprung': { kind: 'leap', phase: 2, windup: 1.0, follow: 0, freeze: 1.0, r: 90, damage: 1.1, push: 60, target: 'pillar', recover: 0.8 },
    'kr.fokus': { kind: 'mirror', phase: 3, windup: 2.0, count: 3, bounces: 2, length: 700, width: 40, damage: 1.3, recover: 1.0 },
    'kr.raster': { kind: 'prismgrid', phase: 3, windup: 2.5, width: 36, damage: 1.2, recover: 1.0 },
  });
  Object.assign(chains, {
    'kr.k0': { phase: 1, steps: [{ m: 'kr.spiegel', gapAfter: 0.8 }, { m: 'kr.resonanz', gapAfter: 0 }] }, // Spiegelstrahl → Resonanz (ab P2)
    'kr.k1': { phase: 3, steps: [{ m: 'kr.sprung', gapAfter: 0.4 }, { m: 'kr.sprung', gapAfter: 0 }] },     // Doppelsprung
  });

  // ----- MIMO-Wächter „Hüter der Letzten Pforte“ (0.7 WB7, Welt-Boss der MIMO-Dimension W7; Werte boss-designer) -----
  // Signatur Torring-Portale (Skript js/systems/bossPforte.js): Was er in ein Portal schickt, kommt am Partner heraus; Warnungen zeigen beide Seiten.
  //   gatefan  Keil Wächter → Eingang (halfIn °) + Austrittskeil am Partner zum Ziel (r px, half °); gemeinsam ein Treffer
  //   gaterun  Streifen width Wächter → Eingang, zweiter Streifen Ausgang → durch das Ziel (length px), speed px/s; ein Treffer
  //            beide: Eingang from–reach px vom Wächter, Ausgang mindestens near px vom Ziel – sonst fällt der Zug aus
  //   gatemove ein Portalpaar zieht um, Zielkreise r · gatebeam zwei Sektoren (r, half °) aus einem Paar zur Mitte, Balken width in sweep s hindurch
  //   gatestream Bänder width durch jedes Paar, reach px ab Mitte; second { turn °, turnTime s, windup } = zweite Welle nach der Drehung
  const mvp = (act) => G.enemies.mimoGuardian.classic[act];
  Object.assign(maneuvers, {
    'pf.faecher': { kind: 'gatefan', windup: 1.5, halfIn: 12, half: 20, r: 420, from: 150, reach: 640, near: 130, damage: 1.2, recover: 0.8 },
    'pf.spirale': { kind: 'classic', act: mvp('spiral'), recover: 0.8 },
    'pf.nova': { kind: 'classic', act: mvp('nova'), recover: 0.6 },
    'pf.salve': { kind: 'classic', act: mvp('volley'), recover: 0.6 },
    'pf.stampf': { kind: 'salvo', windup: 1.3, count: 5, r: 70, minGap: 150, spread: 220, stagger: 0.15, damage: 1.1, recover: 0.8 },
    'pf.lauf': { kind: 'gaterun', phase: 2, windup: 1.6, width: 110, length: 700, speed: 680, from: 60, reach: 700, near: 150, damage: 1.4, recover: 1.0 },
    'pf.umzug': { kind: 'gatemove', phase: 2, windup: 1.5, r: 80, damage: 0.9, recover: 0.6 },
    'pf.regen': { kind: 'salvo', phase: 3, at: 'script', windup: 1.4, r: 64, minGap: 150, off: 90, stagger: 0.12, damage: 1.0, recover: 0.8 },
    'pf.strahl': { kind: 'gatebeam', phase: 3, windup: 1.6, sweep: 1.2, r: 360, half: 35, width: 40, damage: 1.2, recover: 1.0 },
    'pf.strom': { kind: 'gatestream', phase: 4, windup: 2.5, width: 160, reach: 900, damage: 1.3, recover: 1.5, second: { turn: 45, turnTime: 0.6, windup: 2.0 } },
  });
  Object.assign(chains, {
    'pf.k0': { phase: 2, steps: [{ m: 'pf.faecher', gapAfter: 0.8 }, { m: 'pf.lauf', gapAfter: 0 }] }, // Portalfächer → Sternenlauf
  });
  const RUIN_PILLARS = [];
  for (let k = 0; k < 4; k++) {
    const a = ((45 + 90 * k) * Math.PI) / 180;
    RUIN_PILLARS.push({ id: 'saeule-' + (k + 1), dx: Math.round(Math.cos(a) * 250), dy: Math.round(Math.sin(a) * 250), r: 34, look: 'ruinPillar' });
  }
  const PORTAL_SPOTS = [90, 210, 330].map((g) => [Math.round(Math.cos((g * Math.PI) / 180) * 380), Math.round(Math.sin((g * Math.PI) / 180) * 380)]);

  const CRYSTAL_PILLARS = []; // 4 stehende Pfeiler (Ring 270) + 2 Wuchsplätze (Ring 330, starten leer)
  for (let k = 0; k < 4; k++) {
    const a = ((45 + 90 * k) * Math.PI) / 180;
    CRYSTAL_PILLARS.push({ id: 'kristall-' + (k + 1), dx: Math.round(Math.cos(a) * 270), dy: Math.round(Math.sin(a) * 270), r: 30, look: 'crystalPillar' });
  }
  CRYSTAL_PILLARS.push({ id: 'kristall-5', dx: 330, dy: 0, r: 30, look: 'crystalPillar' }, { id: 'kristall-6', dx: -330, dy: 0, r: 30, look: 'crystalPillar' });

  const MINI_INTRO = { still: 0.8, camera: 0.4, shake: 0.2, call: 1.2, rest: 0.8, flash: 0.8 }; // Phasenauftritt Mini-Boss (≈ 3,4 s statt 5,9 s)

  const defs = {
    // Schlackenfürst (0.7 WB4): drei Phasen 100/60/25 %, Pausen 1,4 / 1,0 / 0,8 s, Schachbrettglut nur in Phase 3 (first 18 s, every 35 s), 2. Begegnung: Schwanzfegen früher.
    demonDragon: {
      enemy: 'demonDragon', world: true, range: [200, 380],
      arena: { pieces: SLAG_PILLARS, colors: { stone: '#3a3236', stoneTop: '#5a4e52', edge: '#14100f', shadow: '#0e0b0b', crack: '#6b5a44' } },
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1, early: 'dd.welle',
          moves: [['dd.platten', 3], ['dd.faecher', 3], ['dd.schwanz', 2], ['dd.lauf', 2], ['dd.imps', 1], ['dd.salve', 1]], chains: [['dd.k0', 2]] },
        { at: 0.6, get call() { return G.t('boss.demonDragon.call2'); }, pause: 1.0, taken: 1, introFx: 'ember',
          moves: [['dd.platten', 2], ['dd.faecher', 2], ['dd.schwanz', 2], ['dd.lauf', 3], ['dd.imps', 1], ['dd.welle', 2], ['dd.stroeme', 2], ['dd.nova', 1]],
          chains: [['dd.k0', 2], ['dd.k1', 2], ['dd.atem', 2]] },
        { at: 0.25, get call() { return G.t('boss.demonDragon.call3'); }, pause: 0.8, taken: 1, speed: 1.1, introFx: 'ember',
          pattern: { id: 'dd.schach', first: 18, every: 35, notAfter: 'dd.k2', gap: 3 },
          moves: [['dd.platten', 2], ['dd.faecher', 2], ['dd.schwanz', 1], ['dd.lauf', 3], ['dd.imps', 1], ['dd.welle', 2], ['dd.stroeme', 2]],
          chains: [['dd.k0', 2], ['dd.k1', 2], ['dd.atem', 2], ['dd.k2', 2], ['dd.kraterlandung', 3]] },
      ],
    },
    // Ymrak (0.7 WB3): drei Phasen 100/60/25 %, Pausen 1,4 / 1,0 / 0,8 s, Gletscherbruch nur in Phase 3 (first 18 s, every 35 s), 2. Begegnung: Brocken früher.
    // Morvath (0.7 WB5): Thron (Tempo 0,5) → Wanderung (Portalschritt, Seelenlanze) → Schattenkönig (Grabaufbruch, Säulensturz, Totenglocke).
    boneKing: {
      enemy: 'boneKing', script: 'morvath', world: true, range: [200, 380], airTaken: 1, breakMax: 2, sparkMax: 8, soulLance: 6, soulCapP1: 4,
      portals: PORTAL_SPOTS, sparkSpeed: 120,
      arena: { pieces: RUIN_PILLARS, colors: { stone: '#1f1a2e', stoneTop: '#3a3550', edge: '#0b0912', shadow: '#000000', crack: '#0b0912',
        rune: '#5a5380', runeGlow: '#2a2538' } },
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1, speed: 0.5, early: 'mo.portal',
          moves: [['mo.gruftruf', 3], ['mo.nova', 2], ['mo.faecher', 2], ['mo.stampfer', 2], ['mo.griff', 2]], chains: [['mo.k0', 2]] },
        { at: 0.6, get call() { return G.t('boss.boneKing.call2'); }, pause: 1.0, taken: 1, speed: 0.8,
          moves: [['mo.gruftruf', 3], ['mo.nova', 2], ['mo.faecher', 2], ['mo.stampfer', 1], ['mo.griff', 2], ['mo.portal', 3], ['mo.spirale', 1]],
          chains: [['mo.k0', 2]] },
        { at: 0.25, get call() { return G.t('boss.boneKing.call3'); }, pause: 0.8, taken: 1, speed: 1.1,
          pattern: { id: 'mo.glocke', first: 18, every: 35, notAfter: 'mo.k0', gap: 3 },
          moves: [['mo.gruftruf', 2], ['mo.nova', 1], ['mo.faecher', 2], ['mo.griff', 2], ['mo.portal', 2], ['mo.spirale', 1], ['mo.grab', 3], ['mo.sturz', 2]],
          chains: [['mo.k0', 2]] },
      ],
    },
    // MIMO-Wächter (0.7 WB7): vier Phasen 100/70/40/15 %, Pausen 1,3 / 1,0 / 0,85 / 0,7 s; keine Arena-Hindernisse (ruhige Mitte), nur Portale:
    // gate { ring (px Grundstellung), r (px), reach/moveMin (px, Umzug ab Mitte), apart (px zum anderen Paar), clear (px: kein Geschoss-Austritt so
    // nah am Spieler), spin (rad/s, Phase 4), leash (px: Kampf weitergezogen → Portale öffnen neu) }. Pfortenstrom nur in Phase 4.
    mimoGuardian: {
      enemy: 'mimoGuardian', script: 'pforte', world: true, range: [200, 360],
      gate: { ring: 300, r: 46, reach: 380, moveMin: 200, apart: 150, clear: 130, spin: 0.15, leash: 520,
        colors: { ringA: '#c9ced9', ringB: '#9fb4e8', hole: '#05040c', hot: '#f4f7ff', exit: '#ff823c', exitCore: '#fff1e0' } },
      phases: [
        { at: 1, call: null, pause: 1.3, taken: 1, speed: 0.7, early: 'pf.lauf',
          moves: [['pf.faecher', 3], ['pf.stampf', 3], ['pf.spirale', 2], ['pf.nova', 2], ['pf.salve', 2]], chains: [] },
        { at: 0.7, get call() { return G.t('boss.mimoGuardian.call2'); }, pause: 1.0, taken: 1, speed: 0.9, early: 'pf.regen',
          moves: [['pf.faecher', 3], ['pf.stampf', 2], ['pf.spirale', 1], ['pf.nova', 1], ['pf.salve', 1], ['pf.lauf', 3], ['pf.umzug', 2]], chains: [['pf.k0', 2]] },
        { at: 0.4, get call() { return G.t('boss.mimoGuardian.call3'); }, pause: 0.85, taken: 1,
          moves: [['pf.faecher', 2], ['pf.stampf', 1], ['pf.spirale', 1], ['pf.nova', 1], ['pf.salve', 1], ['pf.lauf', 2], ['pf.umzug', 1], ['pf.regen', 3], ['pf.strahl', 3]],
          chains: [['pf.k0', 2]] },
        { at: 0.15, get call() { return G.t('boss.mimoGuardian.call4'); }, pause: 0.7, taken: 1, speed: 1.1,
          pattern: { id: 'pf.strom', first: 8, every: 28, notAfter: 'pf.k0', gap: 3 },
          moves: [['pf.faecher', 2], ['pf.stampf', 1], ['pf.spirale', 2], ['pf.nova', 1], ['pf.salve', 1], ['pf.lauf', 3], ['pf.regen', 2], ['pf.strahl', 2]],
          chains: [['pf.k0', 2]] },
      ],
    },
    // Prismenhüter (0.7 WB6): drei Phasen 100/60/25 %, Pausen 1,4 / 1,0 / 0,8 s, Prismenraster nur in Phase 3 (first 18 s, every 35 s).
    crystalWarden: {
      enemy: 'crystalWarden', script: 'prisma', world: true, range: [200, 360], breakMax: 3,
      growSpots: ['kristall-5', 'kristall-6'], mirror: { hide: 110 }, ramRing: { r: 110, warn: 1.0, damage: 1.0 },
      needPillars: { 'kr.wuchs': 0, 'kr.resonanz': 2, 'kr.sprung': 2, 'kr.raster': 3, 'kr.k0': 2, 'kr.k1': 3 },
      arena: { pieces: CRYSTAL_PILLARS, colors: { body: '#7c6a74', facet: '#b79aaa', edge: '#1a1620', shine: '#f1e6ec', shadow: '#05080c' } },
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1, speed: 0.6, early: 'kr.spiegel',
          moves: [['kr.spiegel', 3], ['kr.spirale', 2], ['kr.nova', 2], ['kr.lauf', 2], ['kr.wuchs', 1]], chains: [] },
        { at: 0.6, get call() { return G.t('boss.crystalWarden.call2'); }, pause: 1.0, taken: 1, speed: 0.85,
          moves: [['kr.spiegel', 3], ['kr.spirale', 1], ['kr.nova', 1], ['kr.lauf', 2], ['kr.wuchs', 2], ['kr.resonanz', 2], ['kr.schauer', 2], ['kr.zerschlag', 2], ['kr.sprung', 2]],
          chains: [['kr.k0', 2]] },
        { at: 0.25, get call() { return G.t('boss.crystalWarden.call3'); }, pause: 0.8, taken: 1, speed: 1.1,
          pattern: { id: 'kr.raster', first: 18, every: 35, notAfter: 'kr.k0', gap: 3 },
          moves: [['kr.spiegel', 2], ['kr.fokus', 3], ['kr.lauf', 2], ['kr.wuchs', 2], ['kr.resonanz', 2], ['kr.schauer', 2], ['kr.zerschlag', 1], ['kr.sprung', 1]],
          chains: [['kr.k0', 2], ['kr.k1', 1]] },
      ],
    },
    frostGiant: {
      enemy: 'frostGiant', world: true, range: [160, 320],
      arena: { pieces: ICE_BLOCKS, colors: { stone: '#8fb4d8', stoneTop: '#dcebf8', edge: '#1e3048', shadow: '#1e3048', crack: '#4d6f93' } },
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1, early: 'ym.brocken',
          moves: [['ym.splitter', 3], ['ym.lauf', 3], ['ym.frostatem', 2], ['ym.salve', 1]], chains: [['ym.k0', 2]] },
        { at: 0.6, get call() { return G.t('boss.frostGiant.call2'); }, pause: 1.0, taken: 1, introFx: 'frost',
          moves: [['ym.splitter', 2], ['ym.lauf', 3], ['ym.frostatem', 1], ['ym.salve', 1], ['ym.brocken', 3], ['ym.eisrisse', 2]],
          chains: [['ym.k0', 2], ['ym.k1', 2], ['ym.k2', 2]] },
        { at: 0.25, get call() { return G.t('boss.frostGiant.call3'); }, pause: 0.8, taken: 1, speed: 1.1, introFx: 'frost',
          pattern: { id: 'ym.gletscher', first: 18, every: 35, notAfter: 'ym.k2', gap: 3 },
          moves: [['ym.splitter', 2], ['ym.lauf', 3], ['ym.frostatem', 1], ['ym.salve', 1], ['ym.brocken', 2], ['ym.eisrisse', 2], ['ym.bruell', 2], ['ym.golem', 1]],
          chains: [['ym.k0', 2], ['ym.k1', 2], ['ym.k2', 2]] },
      ],
    },
    // Hainhüter (0.7 WB2): zwei Phasen, Pausen 1,4 / 1,0 s, Muster Frühlingssturm nur in Phase 2 (first 18 s, every 40 s), 2. Begegnung: Astfächer früher.
    forestSpirit: {
      enemy: 'forestSpirit', world: true, range: [180, 340],
      arena: { pieces: GROVE_STONES, colors: { stone: '#5a5a4a', stoneTop: '#6e6c58', edge: '#15140e', shadow: '#060805' } },
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1, early: 'wg.astfaecher',
          moves: [['wg.saat', 3], ['wg.pollen', 2], ['wg.federn', 2], ['wg.wurzel', 2], ['wg.stampfer', 2], ['wg.spinnen', 1]], chains: [] },
        { at: 0.5, get call() { return G.t('boss.forestSpirit.call2'); }, pause: 1.0, taken: 1, introFx: 'petal',
          pattern: { id: 'wg.fruehling', first: 18, every: 40, notAfter: 'wg.k1', gap: 3 },
          moves: [['wg.saat', 3], ['wg.pollen', 1], ['wg.federn', 1], ['wg.wurzel', 2], ['wg.stampfer', 2], ['wg.spinnen', 1], ['wg.astfaecher', 2], ['wg.hecke', 2]],
          chains: [['wg.k1', 2]] },
      ],
    },
    // Aeryx (0.7 WB1, Welt-Boss): world = Hauptwelt (Fluchtweg rules.fairWorld, Trophäe bleibt), cycle = feste Reihenfolge der klassischen
    // Muster je Phase (wie bis 0.6), moves/chains = Zusatzzüge mit Abklingzeit, early = Fähigkeit der nächsten Phase ab der 2. Begegnung,
    // breakMax = höchstens so viele Säulenbrüche je Kampf. Phase 4 „Windstille“: Eröffnung Gewitterherz (einmal), danach Pausen × 0,7, Tempo × 1,2.
    aeryx: {
      enemy: 'aeryx', world: true, range: [160, 360], airTaken: 0.5, breakMax: 3,
      arena: { pieces: AERYX_PILLARS, colors: { stone: '#4b566e', stoneTop: '#5f6b86', edge: '#141927', shadow: '#05070d', rune: '#f3dc8e', runeGlow: '#e2b85a' } },
      phases: [
        { at: 1, call: null, pause: 1.0, taken: 1, early: 'aer.saeulenbruch',
          cycle: ['aer.sturzflug', 'aer.federhagel', 'aer.sturmruf', 'aer.blitzlinie', 'aer.federsalve'],
          moves: [['aer.wolkensturz', 1]], chains: [] },
        { at: 0.6, get call() { return G.t('boss.aeryx.call2'); }, pause: 1.0, taken: 1, early: 'aer.gewitterherz',
          cycle: ['aer.donnernetz', 'aer.federhagel', 'aer.sturmringe', 'aer.blitzkreuz', 'aer.himmelsriss', 'aer.federsalve'],
          moves: [['aer.saeulenbruch', 1]], chains: [['aer.k1', 1]] },
        { at: 0.25, get call() { return G.t('boss.aeryx.call3'); }, pause: 0.85, speed: 1.1, taken: 1,
          cycle: ['aer.gewitterherz', 'aer.federhagel', 'aer.himmelsriss', 'aer.k3', 'aer.donnernetz', 'aer.blitzkreuz'],
          moves: [], chains: [['aer.k1', 1], ['aer.k2', 1]] },
        { at: 0.1, get call() { return G.t('boss.aeryx.call4'); }, pause: 0.7, speed: 1.2, taken: 1, opener: 'aer.windstille',
          cycle: ['aer.federhagel', 'aer.himmelsriss', 'aer.k3', 'aer.donnernetz', 'aer.blitzkreuz'],
          moves: [], chains: [['aer.k1', 1], ['aer.k2', 1]] },
      ],
    },
    // Vorgrath (T4 E1): sides = geliehene Manöver je Seite, side = Wechsel (s), clone = Klone (P2), bubble.factor = Tempo der Geschosse im Zeitriss, rift.warn = Ankündigung des Bruchs
    vorgrath: {
      enemy: 'vorgrath', script: 'vorgrath', spawn: [0, 0], range: [230, 380],
      sides: { cold: ['vor.lanze', 'vor.walze', 'vor.stromwand', 'vor.frostspur'], hot: ['vor.faecher', 'vor.salve', 'vor.ausbruch', 'vor.zerreissen', 'vor.zeitfalle'] },
      side: { every: 10, warn: 1.0 },
      clone: { orbit: 300, speed: 85, echo: { windup: 1.5, width: 44, length: 700, damage: 0.6 } },
      bubble: { factor: 0.5 }, rift: { warn: 2.8 },
      phases: [
        { at: 1, call: null, pause: 1.0, taken: 1,
          moves: [['vor.lanze', 3], ['vor.walze', 2], ['vor.faecher', 3], ['vor.salve', 2]],
          chains: [['vor.zerreissen', 2], ['vor.frostspur', 2]] },
        { at: 0.75, get call() { return G.t('boss.vorgrath.call2'); }, pause: 0.7, taken: 1,
          moves: [['vor.lanze', 2], ['vor.walze', 1], ['vor.stromwand', 2], ['vor.faecher', 2], ['vor.salve', 1], ['vor.ausbruch', 2], ['vor.tausch', 2]],
          chains: [['vor.spiegel', 4], ['vor.zeitfalle', 2]] },
        { at: 0.5, get call() { return G.t('boss.vorgrath.call3'); }, pause: 0.7, taken: 1,
          moves: [['vor.lanze', 2], ['vor.stromwand', 2], ['vor.salve', 2], ['vor.ausbruch', 1], ['vor.splitter', 2], ['vor.brocken', 2]],
          chains: [['vor.bruch', 2]] },
        { at: 0.25, get call() { return G.t('boss.vorgrath.call4'); }, pause: 0.6, taken: 1, pattern: { id: 'vor.rissregen', first: 12, every: 50 },
          moves: [['vor.stromwand', 2], ['vor.ausbruch', 1], ['vor.splitter', 2], ['vor.walze', 1]],
          chains: [['vor.verschmelzung', 3], ['vor.kernstoss', 3], ['vor.bruch', 1], ['vor.nahtsturm', 2]] },
      ],
    },
    // Ferrumgor (T4 D1): rail = Schiene (y, half zur Mitte, speed), rows = y der Kolbenreihen, lanes = Gangmitten (Seitensalve des Rasters), arm = Teilziel (share Anteil Leben je Arm), belt.speed px/s (< halbe Laufgeschwindigkeit)
    ferrumgor: {
      enemy: 'ferrumgor', script: 'ferrumgor', spawn: [0, -780], range: [220, 380], floorSpeed: 1.0,
      rail: { y: -780, half: 640, speed: 110 }, rows: { a: -380, b: 40, c: 460 }, lanes: [-580, -170, 250, 640], belt: { speed: 45 },
      arm: { share: 0.08, window: { dur: 2.5, mult: 1.3 } },
      phases: [
        { at: 1, call: null, pause: 1.0, taken: 1,
          moves: [['fer.armsalve', 3], ['fer.kolben', 2], ['fer.geschuetz', 2], ['fer.band', 1]],
          chains: [['fer.presse', 2]] },
        { at: 0.6, get call() { return G.t('boss.ferrumgor.call2'); }, pause: 0.75, taken: 1, pattern: { id: 'fer.raster', first: 14, every: 55 },
          moves: [['fer.armwurf', 4], ['fer.kolben', 1], ['fer.geschuetz', 2]],
          chains: [['fer.presse', 1], ['fer.irrgarten', 2], ['fer.foerderung', 2]] },
        { at: 0.25, get call() { return G.t('boss.ferrumgor.call3'); }, pause: 0.6, taken: 1, pattern: { id: 'fer.raster', first: 16, every: 50 },
          moves: [['fer.stampfer', 3], ['fer.dampf', 2], ['fer.kolben', 1], ['fer.geschuetz', 1]],
          chains: [['fer.ueberdruck', 2], ['fer.foerderung', 1], ['fer.irrgarten', 1], ['fer.ventil', 2]] },
      ],
    },
    // Solvarael (T4 C2): cone = Gnadenkegel (r je Phase, speed px/s auf der Bahn orbit, mercy Schadensfaktor), cocoon = Kokon mit Stelen (P2), judge = Kreise des Urteils
    solvarael: {
      enemy: 'solvarael', script: 'solvarael', spawn: [0, -260], range: [240, 400], pillarMax: 2,
      cone: { r: [220, 220, 180], orbit: 250, speed: 75, mercy: 0.5 },
      cocoon: { limit: 45, rubble: 14, pause: 2.0, window: { dur: 8, mult: 1.3 } },
      judge: { r: 200, ring: 700, angle: 0 },
      phases: [
        { at: 1, call: null, pause: 1.1, taken: 1,
          moves: [['sol.balken', 2], ['sol.hagel', 2], ['sol.sturz', 2], ['sol.kranz', 1]],
          chains: [['sol.federsturm', 2], ['sol.gericht', 1]] },
        { at: 0.65, get call() { return G.t('boss.solvarael.call2'); }, pause: 0.75, taken: 1, pattern: { id: 'sol.urteil', first: 14, every: 55 },
          moves: [['sol.balken', 1], ['sol.hagel', 1], ['sol.sturz', 2], ['sol.kranz', 1], ['sol.strahl', 3], ['sol.stelenstrahl', 4]],
          chains: [['sol.federsturm', 2], ['sol.gericht', 1], ['sol.schwerttanz', 3]] },
        { at: 0.3, get call() { return G.t('boss.solvarael.call3'); }, pause: 0.6, taken: 1, pattern: { id: 'sol.urteilkehr', first: 12, every: 50 },
          moves: [['sol.balken', 3], ['sol.hagel', 1], ['sol.sturz', 2], ['sol.strahl', 2]],
          chains: [['sol.lichtschritt', 3], ['sol.federsturm', 1], ['sol.gericht', 1], ['sol.schwerttanz', 1], ['sol.federgericht', 2]] },
      ],
    },
    // Umbrakhal (T4 C1): echo = Scheinbilder (P2), light = was entlarvt, dark = Laternen in P3 (step je gelöschter Laterne, höchstens maxOut)
    umbrakhal: {
      enemy: 'umbrakhal', script: 'umbrakhal', spawn: [0, -260], range: [230, 400],
      echo: { count: 3, orbit: 290, speed: 85, cone: { windup: 1.6, half: 25, r: 320, damage: 0.6 } },
      light: { lantern: 190, moons: [[-300, -300, 120], [300, -300, 120], [-300, 300, 120], [300, 300, 120]] },
      dark: { step: 0.06, max: 0.75, touch: 1.0, reach: 74, maxOut: 5, island: 150, window: { dur: 2.0, mult: 1.3 } },
      phases: [
        { at: 1, call: null, pause: 1.1, taken: 1, pattern: { id: 'umb.neumond', first: 25, every: 50 },
          moves: [['umb.kegel', 3], ['umb.kreuz', 2], ['umb.schwanz', 1]],
          chains: [['umb.fang', 2], ['umb.hetze', 2]] },
        { at: 0.65, get call() { return G.t('boss.umbrakhal.call2'); }, pause: 0.75, taken: 1, pattern: { id: 'umb.neumond', first: 22, every: 50 },
          moves: [['umb.kegel', 3], ['umb.kreuz', 2], ['umb.schwanz', 1], ['umb.spaltung', 2], ['umb.tausch', 2]],
          chains: [['umb.fang', 1], ['umb.hetze', 2], ['umb.spiegelspiel', 3]] },
        { at: 0.3, get call() { return G.t('boss.umbrakhal.call3'); }, pause: 0.6, taken: 1, pattern: { id: 'umb.neumond', first: 18, every: 50 },
          moves: [['umb.kegel', 2], ['umb.kreuz', 2], ['umb.schwanz', 1], ['umb.loeschen', 3], ['umb.orbs', 2]],
          chains: [['umb.fang', 1], ['umb.hetze', 2], ['umb.finsternis', 2], ['umb.nachtschnitt', 2]] },
      ],
    },
    // Morbarg (T4 B2b): Signatur Pilzgarten (garden), Muster Sporenwelle in P3; Fenster nach Plumps (2 s ×1,3) und Aura-Atem (3 s ×1,5, Lamellen)
    morbarg: {
      enemy: 'morbarg', script: 'morbarg', spawn: [0, -260], range: [240, 420],
      garden: { max: [4, 6, 6], poolRipen: 3, spots: 'pilz-platz-' },
      phases: [
        { at: 1, call: null, pause: 1.2, taken: 1,
          moves: [['mor.sporenwurf', 3], ['mor.aussaat', 2], ['mor.sporenstern', 2], ['mor.plumps', 2]],
          chains: [['mor.sprungsaat', 2]] },
        { at: 0.6, get call() { return G.t('boss.morbarg.call2'); }, pause: 0.75, taken: 1,
          moves: [['mor.sporenwurf', 2], ['mor.aussaat', 2], ['mor.sporenstern', 2], ['mor.plumps', 1], ['mor.erntezeit', 2], ['mor.giftlache', 2]],
          chains: [['mor.sprungsaat', 1], ['mor.ernte', 2]] },
        { at: 0.25, get call() { return G.t('boss.morbarg.call3'); }, pause: 0.6, taken: 1, pattern: { id: 'mor.sporenwelle', first: 10, every: 55 },
          moves: [['mor.sporenwurf', 2], ['mor.aussaat', 1], ['mor.sporenstern', 2], ['mor.erntezeit', 1], ['mor.giftlache', 1], ['mor.aura', 2]],
          chains: [['mor.ernte', 1], ['mor.aurastern', 2], ['mor.sprungsaat', 1], ['mor.atemzug', 2]] },
      ],
    },
    pyrkarun: {
      enemy: 'pyrkarun', script: 'pyrkarun', spawn: [0, -620], range: [240, 420],
      phases: [
        { at: 1, call: null, pause: 1.1, taken: 1,
          moves: [['pyr.faecher', 3], ['pyr.ansturm', 3], ['pyr.fegen', 2], ['pyr.ausbruch', 2]],
          chains: [['pyr.glutstoss', 2], ['pyr.schmelzdruck', 1]] },
        { at: 0.6, get call() { return G.t('boss.pyrkarun.call2'); }, pause: 0.75, taken: 1,
          moves: [['pyr.faecher', 2], ['pyr.ansturm', 2], ['pyr.fegen', 1], ['pyr.ausbruch', 2], ['pyr.ueberflug', 2], ['pyr.landesprung', 2]],
          chains: [['pyr.glutstoss', 1], ['pyr.schmelzdruck', 1], ['pyr.himmelsritt', 2]] },
        { at: 0.25, get call() { return G.t('boss.pyrkarun.call3'); }, pause: 0.6, taken: 1.15, pattern: { id: 'pyr.lavaflut', first: 10, every: 55 },
          moves: [['pyr.faecher', 2], ['pyr.ansturm', 2], ['pyr.fegen', 1], ['pyr.ausbruch', 2], ['pyr.ueberflug', 1], ['pyr.landesprung', 2]],
          chains: [['pyr.himmelsritt', 2], ['pyr.aschesturm', 2], ['pyr.schmelzdruck', 1], ['pyr.kehraus', 2]] },
      ],
      // Signatur Schmelzzyklus: Amboss → Lava → Basaltblock → Schutt → Amboss. sites = Kennungen der Stellen (anvil = Hindernis im Raum,
      // lava/rock = Markierungen mit becomes). every/max je Phase (s, gleichzeitige Pfützen), lava = s bis zum Erstarren (cool s davor
      // dunkelt der Rand), rubble = s Schutt, rebuild = Warnring r/warn vor dem neuen Amboss (mit Auswurf)
      melt: {
        maneuver: 'pyr.schmelze',
        sites: [
          { id: 'so', anvil: 'amboss-so', lava: 'schmelze-so', rock: 'basalt-so' },
          { id: 'sw', anvil: 'amboss-sw', lava: 'schmelze-sw', rock: 'basalt-sw' },
          { id: 'nw', anvil: 'amboss-nw', lava: 'schmelze-nw', rock: 'basalt-nw' },
          { id: 'no', anvil: 'amboss-no', lava: 'schmelze-no', rock: 'basalt-no' },
        ],
        every: [8, 7, 6], max: [2, 3, 3], lava: 6, cool: 1.5, rubble: 20, rebuild: { r: 80, warn: 1.4 },
        // Hinweis (Nutzer 22.12.2026): einmal je Kampf, sobald der erste Basaltblock steht (Banner, nicht während eines Phasenauftritts)
        get hint() { return G.t('boss.pyrkarun.hint'); },
      },
    },
    torgrund: {
      enemy: 'torgrund', script: 'torgrund', spawn: [0, -150], range: [220, 400], armor: { taken: 0.3 },
      // Freihalten (Steckbrief): Rollbahnen waagrecht |y| ≤ 176 (mit Mittelbrücke) und senkrecht |x| ≤ 256 – dort bleiben keine Felsen liegen
      keep: [[-1100, -176, 2200, 352], [-256, -900, 512, 1800]],
      phases: [
        { at: 1, call: null, pause: 1.2, taken: 1,
          moves: [['tor.salve', 3], ['tor.beben', 3], ['tor.stampfer', 2]],
          chains: [['tor.steinhagel', 2]] },
        { at: 0.6, get call() { return G.t('boss.torgrund.call2'); }, pause: 0.75, taken: 1, pattern: { id: 'tor.doppelbeben', first: 8, every: 30, notAfter: 'tor.bergsturz', gap: 3.0 },
          moves: [['tor.salve', 1], ['tor.beben', 2], ['tor.stampfer', 1], ['tor.saeulenwurf', 2], ['tor.felsrolle', 2], ['tor.steinregen', 2]],
          chains: [['tor.steinhagel', 1], ['tor.bergsturz', 2]] },
        { at: 0.3, get call() { return G.t('boss.torgrund.call3'); }, pause: 0.6, taken: 1, pattern: { id: 'tor.doppelbeben', first: 6, every: 26, notAfter: 'tor.bergsturz', gap: 3.0 },
          moves: [['tor.beben', 2], ['tor.stampfer', 1], ['tor.saeulenwurf', 1], ['tor.felsrolle', 2], ['tor.steinregen', 2], ['tor.erdspalt', 3]],
          chains: [['tor.bergsturz', 1], ['tor.erdbruch', 2], ['tor.geroell', 2]] },
      ],
    },
    voltharr: {
      enemy: 'voltharr', script: 'voltharr', spawn: [0, -350], range: [240, 420], beat: { period: 0.6 }, airTaken: 0.5, coils: 'spule-', burnMax: 2,
      phases: [
        { at: 1, call: null, pause: 1.2, taken: 1,
          moves: [['vol.bumerang', 3], ['vol.spulensprung', 2], ['vol.stromwand', 2], ['vol.donnerklatsch', 2]],
          chains: [['vol.donnerwurf', 3]] },
        { at: 0.6, get call() { return G.t('boss.voltharr.call2'); }, pause: 0.6, taken: 1, pattern: { id: 'vol.gewitterrad', first: 8, every: 30 },
          moves: [['vol.bumerang', 2], ['vol.spulensprung', 2], ['vol.stromwand', 2], ['vol.donnerklatsch', 1], ['vol.warnreihe', 2], ['vol.ueberladung', 2]],
          chains: [['vol.donnerwurf', 1], ['vol.blitzfolge', 3]] },
        { at: 0.25, get call() { return G.t('boss.voltharr.call3'); }, pause: 0.6, taken: 1, pattern: { id: 'vol.gewitterrad', first: 6, every: 26 },
          moves: [['vol.bumerang', 2], ['vol.spulensprung', 1], ['vol.stromwand', 2], ['vol.donnerklatsch', 1], ['vol.warnreihe', 2], ['vol.ueberladung', 3], ['vol.kettenschwung', 2]],
          chains: [['vol.blitzfolge', 1], ['vol.kettensturm', 3], ['vol.rueckschlag', 2]] },
      ],
    },
    // Merduun (T4 B1): Signatur Gezeiten ab Phase 2 (tide), Blick-Fels; Debuff-Pegel Versteinerung (max −60 %, nie Betäubung)
    merduun: {
      enemy: 'merduun', script: 'merduun', spawn: [0, -320], range: [260, 460], links: 12, linkGap: 40,
      gauge: { max: 0.6, rise: 0, fall: 0.5, from: 1, look: 'stone', get label() { return G.t('boss.gauge.stone'); } },
      gazeRise: 1 / 3, // Pegel je s sichtbar im Blick (nach 3 s voll = −60 %)
      // Gezeiten: start s nach dem Phasenauftritt, every [P2, P3] s Wechsel Flut ↔ Ebbe, warn s Vorwarnung; swim px/s bei Flut; Ebbe: strand s
      // gestrandet (Tempo × strandSpeed, Schaden × strandMult = Fenster); P3: ab der dryAfter-ten Ebbe kein Wasser mehr (Landkampf: Schaden ×
      // landTaken, Strandsprung öffnet ein Fenster landWindow s). Sog-Löcher bei Ebbe: whirlR/whirlPull. rock = Blick-Fels (life s, max gleichzeitig)
      tide: {
        start: 2.0, every: [14, 10], warn: 1.8, swim: 200, strand: 2.5, strandSpeed: 0.4, strandMult: 1.4, dryAfter: 3, landTaken: 1.15, landWindow: 3.5,
        bows: ['wasser-1', 'wasser-2', 'wasser-3', 'wasser-4'], areas: ['gezeit-1', 'gezeit-2', 'gezeit-3', 'gezeit-4', 'gezeit-5'],
        rockIds: ['gezeit-2', 'gezeit-3', 'gezeit-4'], rock: { life: 14, max: 2, playerGap: 40 }, whirls: 'strudel-', whirlR: 160, whirlPull: 30,
      },
      phases: [
        { at: 1, call: null, pause: 1.2, taken: 1,
          moves: [['mer.haarstich', 3], ['mer.walze', 3], ['mer.blick', 2], ['mer.strudel', 2]],
          chains: [['mer.sogfalle', 1], ['mer.steinblick', 2]] },
        { at: 0.65, get call() { return G.t('boss.merduun.call2'); }, pause: 0.8, taken: 1, pattern: { id: 'mer.springflut', first: 10, every: 50 },
          moves: [['mer.haarstich', 2], ['mer.walze', 2], ['mer.blick', 2], ['mer.strudel', 1], ['mer.tauchen', 2], ['mer.strandsprung', 2]],
          chains: [['mer.sogfalle', 1], ['mer.steinblick', 1], ['mer.tiefenjagd', 2], ['mer.strandritt', 2]] },
        { at: 0.3, get call() { return G.t('boss.merduun.call3'); }, pause: 0.8, taken: 1, pattern: { id: 'mer.springflut', first: 8, every: 45 },
          moves: [['mer.haarstich', 2], ['mer.walze', 1], ['mer.blick', 1], ['mer.strudel', 1], ['mer.tauchen', 2], ['mer.strandsprung', 2], ['mer.zwillingsblick', 2]],
          chains: [['mer.tiefenjagd', 1], ['mer.strandritt', 1], ['mer.zwillingsflut', 3], ['mer.steinblick', 1], ['mer.brandung', 2]] },
      ],
    },
    // Isvaldra (T4 B1): Signatur Kälte ab Phase 2 (gauge, max −30 %) mit Wärmekreisen (warm), Eiswuchs in P3; P3 fest am Thron (Ausnahme Regel 5)
    isvaldra: {
      enemy: 'isvaldra', script: 'isvaldra', spawn: [0, -400], range: [240, 440],
      gauge: { max: 0.3, rise: 0.025, fall: 0.15, from: 2, look: 'frost', get label() { return G.t('boss.gauge.cold'); } },
      // Wärmekreise: Markierungen marks (r aus dem Raum), maxFrozen gleichzeitig gefroren, nie benachbart (Nachbarn = Ecken des Quadrats);
      // throne = Thron-Kennung, Teleport-Punkt dy px vor seiner Mitte, Aura (P3) r px um den Thron: Kälte × auraFactor; grow = Eiswuchs-Markierungen
      warm: { marks: ['waerme-platz-1', 'waerme-platz-2', 'waerme-platz-3', 'waerme-platz-4'], maxFrozen: 2, neighbors: [[1, 2], [0, 3], [0, 3], [1, 2]] },
      throne: { id: 'eisthron', dy: 130, auraR: 300, auraFactor: 2 },
      growMarks: ['eiswachstum-1', 'eiswachstum-2', 'eiswachstum-3', 'eiswachstum-4', 'eiswachstum-5', 'eiswachstum-6'],
      regrow: { after: 18, warn: 1.4 }, // zerplatzter Eisblock der Arena wächst nach (Deckung bleibt)
      phases: [
        { at: 1, call: null, pause: 1.2, taken: 1,
          moves: [['isv.zapfen', 3], ['isv.lanze', 3], ['isv.nova', 2], ['isv.schleppe', 2], ['isv.teleport', 1]],
          chains: [['isv.zapfenlanze', 2]] },
        { at: 0.6, get call() { return G.t('boss.isvaldra.call2'); }, pause: 0.8, taken: 1, pattern: { id: 'isv.blizzard', first: 12, every: 55 },
          moves: [['isv.zapfen', 2], ['isv.lanze', 2], ['isv.nova', 2], ['isv.schleppe', 2], ['isv.teleport', 1], ['isv.frost', 2]],
          chains: [['isv.zapfenlanze', 2], ['isv.frostnova', 2]] },
        { at: 0.25, get call() { return G.t('boss.isvaldra.call3'); }, pause: 0.8, taken: 1, pattern: { id: 'isv.blizzard', first: 10, every: 40 },
          moves: [['isv.zapfen', 2], ['isv.lanze', 2], ['isv.nova', 1], ['isv.frost', 2], ['isv.eiswuchs', 2], ['isv.doppellanze', 2]],
          chains: [['isv.eisfalle', 2], ['isv.frostnova', 1], ['isv.winterzorn', 2], ['isv.zapfenlanze', 1], ['isv.splitterstoss', 2]] },
      ],
    },
    skorvash: {
      enemy: 'skorvash', script: 'skorvash', spawn: [0, -260], range: [200, 380], intro: MINI_INTRO, crumbleMax: 2,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['sko.russsturm', 3], ['sko.schwanz', 2], ['sko.funkenregen', 2]],
          chains: [['sko.russkette', 1]] },
        { at: 0.5, get call() { return G.t('boss.skorvash.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['sko.russsturm', 2], ['sko.schwanz', 1], ['sko.funkenregen', 1], ['sko.haeutung', 2], ['sko.glutsprung', 2], ['sko.glutnetz', 2]],
          chains: [['sko.russkette', 1], ['sko.glutfalle', 2]] },
      ],
    },
    ylvara: {
      enemy: 'ylvara', spawn: [0, -300], range: [220, 420], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['yl.moerser', 3], ['yl.wurzelgriff', 2], ['yl.ranke', 2]],
          chains: [['yl.saat', 1]] },
        { at: 0.5, get call() { return G.t('boss.ylvara.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['yl.moerser', 2], ['yl.wurzelgriff', 1], ['yl.ranke', 2], ['yl.wurzelsprung', 2], ['yl.bewuchs', 2], ['yl.pollen', 1]],
          chains: [['yl.saat', 1], ['yl.dickicht', 2]] },
      ],
    },
    vrenn: {
      enemy: 'vrenn', script: 'vrenn', spawn: [0, 0], range: [200, 400], intro: MINI_INTRO, links: 7, linkGap: 20,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['vr.sturm', 3], ['vr.schweif', 2], ['vr.funkenseen', 2]],
          chains: [['vr.funkenjagd', 1]] },
        { at: 0.5, get call() { return G.t('boss.vrenn.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['vr.sturm', 2], ['vr.schweif', 1], ['vr.funkenseen', 2], ['vr.salve', 2]],
          chains: [['vr.kopftausch', 3], ['vr.funkenjagd', 1]] },
      ],
    },
    // T4 B2: Mini-Bosse B2/B6/B7 (Werte Ausgangspunkt nach turm.md 6d, Bot-Prüfung)
    kelvorn: {
      enemy: 'kelvorn', spawn: [560, 0], range: [220, 400], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['kel.koeder', 3], ['kel.schnapper', 3], ['kel.tinte', 1]],
          chains: [['kel.lockruf', 2], ['kel.truebung', 1]] },
        { at: 0.5, get call() { return G.t('boss.kelvorn.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['kel.koeder', 2], ['kel.schnapper', 2], ['kel.tinte', 1], ['kel.quallen', 2], ['kel.sogstoss', 2]],
          chains: [['kel.lockruf', 1], ['kel.doppelschnapper', 2]] },
      ],
    },
    kaldrum: {
      enemy: 'kaldrum', spawn: [0, -200], range: [220, 400], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['kal.stoss', 3], ['kal.stampfen', 2], ['kal.zapfenfall', 2]],
          chains: [['kal.lawine', 1]] },
        { at: 0.5, get call() { return G.t('boss.kaldrum.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['kal.stoss', 2], ['kal.stampfen', 1], ['kal.zapfenfall', 2], ['kal.brocken', 2]],
          chains: [['kal.lawine', 1], ['kal.doppelsturm', 2]] },
      ],
    },
    nyxara: {
      enemy: 'nyxara', spawn: [0, -200], range: [200, 400], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['nyx.sturzflug', 3], ['nyx.fluegelhieb', 1], ['nyx.staubfall', 2]], chains: [] },
        { at: 0.5, get call() { return G.t('boss.nyxara.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['nyx.sturzflug', 2], ['nyx.schuppen', 3], ['nyx.flattersprung', 2], ['nyx.staubwolke', 1]],
          chains: [['nyx.staubhieb', 2]] },
      ],
    },
    aurivar: {
      enemy: 'aurivar', spawn: [0, -200], range: [200, 400], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['aur.ansturm', 3], ['aur.schweif', 1], ['aur.krallenspur', 2]], chains: [['aur.pirsch', 2]] },
        { at: 0.5, get call() { return G.t('boss.aurivar.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['aur.prankensprung', 3], ['aur.doppelpranke', 2], ['aur.gebruell', 2], ['aur.krallenspur', 1]],
          chains: [['aur.doppelansturm', 2], ['aur.pirsch', 1]] },
      ],
    },
    tickwerk: {
      enemy: 'tickwerk', spawn: [0, -350], range: [200, 400], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['tick.aufziehsturm', 3], ['tick.schere', 1], ['tick.nieten', 2]], chains: [['tick.werkbank', 1]] },
        { at: 0.5, get call() { return G.t('boss.tickwerk.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['tick.federsprung', 3], ['tick.zeiger', 2], ['tick.ticken', 2]],
          chains: [['tick.doppelsturm', 2], ['tick.werkbank', 1]] },
      ],
    },
    ysgrul: {
      enemy: 'ysgrul', spawn: [0, -350], range: [200, 400], intro: MINI_INTRO,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['ysg.gleitstoss', 3], ['ysg.schwanz', 1], ['ysg.funken', 2]], chains: [['ysg.rissschlag', 1]] },
        { at: 0.5, get call() { return G.t('boss.ysgrul.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['ysg.gleitsprung', 2], ['ysg.stacheln', 3], ['ysg.fluegel', 2]],
          chains: [['ysg.doppelstoss', 2], ['ysg.rissschlag', 1]] },
      ],
    },
    // Gresmol: Platzsprung und Wälzen zerbrechen Fässer (Kennung fass-) → Giftlache, höchstens barrelMax je Kampf (Nutzer 23.12.2026: 3)
    gresmol: {
      enemy: 'gresmol', script: 'gresmol', spawn: [0, -200], range: [200, 380], intro: MINI_INTRO, barrelMax: 3, barrelZone: Z_BARREL,
      phases: [
        { at: 1, call: null, pause: 1.4, taken: 1,
          moves: [['gre.platzsprung', 3], ['gre.waelzen', 2], ['gre.galle', 2]],
          chains: [['gre.gallsprung', 1]] },
        { at: 0.5, get call() { return G.t('boss.gresmol.call2'); }, pause: 1.2, taken: 1.1,
          moves: [['gre.platzsprung', 2], ['gre.waelzen', 2], ['gre.galle', 1], ['gre.aufblaehen', 2], ['gre.gasblasen', 1]],
          chains: [['gre.gallsprung', 1], ['gre.blaehwalze', 2]] },
      ],
    },
  };

  // Anzeigenamen der Angriffe (0.6.1, Ergebnisfenster „Tödlicher Treffer“), Texte in lang/de.js unter boss.move.<Id>
  const moveNames = {
    get 'pyr.faecher'() { return G.t('boss.move.pyr.faecher'); }, get 'pyr.ansturm'() { return G.t('boss.move.pyr.ansturm'); },
    get 'pyr.schmelze'() { return G.t('boss.move.pyr.schmelze'); }, get 'pyr.fegen'() { return G.t('boss.move.pyr.fegen'); },
    get 'pyr.ausbruch'() { return G.t('boss.move.pyr.ausbruch'); }, get 'pyr.ueberflug'() { return G.t('boss.move.pyr.ueberflug'); },
    get 'pyr.landesprung'() { return G.t('boss.move.pyr.landesprung'); }, get 'pyr.lavaflut'() { return G.t('boss.move.pyr.lavaflut'); },
    get 'tor.salve'() { return G.t('boss.move.tor.salve'); }, get 'tor.beben'() { return G.t('boss.move.tor.beben'); },
    get 'tor.stampfer'() { return G.t('boss.move.tor.stampfer'); }, get 'tor.saeulenwurf'() { return G.t('boss.move.tor.saeulenwurf'); },
    get 'tor.felsrolle'() { return G.t('boss.move.tor.felsrolle'); }, get 'tor.steinregen'() { return G.t('boss.move.tor.steinregen'); },
    get 'tor.erdspalt'() { return G.t('boss.move.tor.erdspalt'); }, get 'tor.doppelbeben'() { return G.t('boss.move.tor.doppelbeben'); },
    get 'vol.bumerang'() { return G.t('boss.move.vol.bumerang'); }, get 'vol.spulensprung'() { return G.t('boss.move.vol.spulensprung'); },
    get 'vol.stromwand'() { return G.t('boss.move.vol.stromwand'); }, get 'vol.donnerklatsch'() { return G.t('boss.move.vol.donnerklatsch'); },
    get 'vol.warnreihe'() { return G.t('boss.move.vol.warnreihe'); }, get 'vol.ueberladung'() { return G.t('boss.move.vol.ueberladung'); },
    get 'vol.kettenschwung'() { return G.t('boss.move.vol.kettenschwung'); }, get 'vol.gewitterrad'() { return G.t('boss.move.vol.gewitterrad'); },
    get 'mer.haarstich'() { return G.t('boss.move.mer.haarstich'); }, get 'mer.walze'() { return G.t('boss.move.mer.walze'); },
    get 'mer.walze2'() { return G.t('boss.move.mer.walze2'); }, get 'mer.blick'() { return G.t('boss.move.mer.blick'); },
    get 'mer.zwillingsblick'() { return G.t('boss.move.mer.zwillingsblick'); }, get 'mer.strudel'() { return G.t('boss.move.mer.strudel'); },
    get 'mer.tauchen'() { return G.t('boss.move.mer.tauchen'); }, get 'mer.strandsprung'() { return G.t('boss.move.mer.strandsprung'); },
    get 'mer.springflut'() { return G.t('boss.move.mer.springflut'); }, get 'isv.zapfen'() { return G.t('boss.move.isv.zapfen'); },
    get 'isv.lanze'() { return G.t('boss.move.isv.lanze'); }, get 'isv.doppellanze'() { return G.t('boss.move.isv.doppellanze'); },
    get 'isv.nova'() { return G.t('boss.move.isv.nova'); }, get 'isv.kreisnova'() { return G.t('boss.move.isv.kreisnova'); },
    get 'isv.schleppe'() { return G.t('boss.move.isv.schleppe'); }, get 'isv.teleport'() { return G.t('boss.move.isv.teleport'); },
    get 'isv.frost'() { return G.t('boss.move.isv.frost'); }, get 'isv.eiswuchs'() { return G.t('boss.move.isv.eiswuchs'); },
    get 'isv.blizzard'() { return G.t('boss.move.isv.blizzard'); }, get 'mor.sporenwurf'() { return G.t('boss.move.mor.sporenwurf'); },
    get 'mor.aussaat'() { return G.t('boss.move.mor.aussaat'); }, get 'mor.sporenstern'() { return G.t('boss.move.mor.sporenstern'); },
    get 'mor.plumps'() { return G.t('boss.move.mor.plumps'); }, get 'mor.erntezeit'() { return G.t('boss.move.mor.erntezeit'); },
    get 'mor.giftlache'() { return G.t('boss.move.mor.giftlache'); }, get 'mor.aura'() { return G.t('boss.move.mor.aura'); },
    get 'mor.sporenwelle'() { return G.t('boss.move.mor.sporenwelle'); }, get 'umb.kegel'() { return G.t('boss.move.umb.kegel'); },
    get 'umb.sprung'() { return G.t('boss.move.umb.sprung'); }, get 'umb.sprungende'() { return G.t('boss.move.umb.sprungende'); },
    get 'umb.kreuz'() { return G.t('boss.move.umb.kreuz'); }, get 'umb.schwanz'() { return G.t('boss.move.umb.schwanz'); },
    get 'umb.spaltung'() { return G.t('boss.move.umb.spaltung'); }, get 'umb.tausch'() { return G.t('boss.move.umb.tausch'); },
    get 'umb.loeschen'() { return G.t('boss.move.umb.loeschen'); }, get 'umb.orbs'() { return G.t('boss.move.umb.orbs'); },
    get 'umb.neumond'() { return G.t('boss.move.umb.neumond'); }, get 'sol.balken'() { return G.t('boss.move.sol.balken'); },
    get 'sol.hagel'() { return G.t('boss.move.sol.hagel'); }, get 'sol.federn'() { return G.t('boss.move.sol.federn'); },
    get 'sol.sturz'() { return G.t('boss.move.sol.sturz'); }, get 'sol.kranz'() { return G.t('boss.move.sol.kranz'); },
    get 'sol.strahl'() { return G.t('boss.move.sol.strahl'); }, get 'sol.stelenstrahl'() { return G.t('boss.move.sol.stelenstrahl'); },
    get 'sol.schritt'() { return G.t('boss.move.sol.schritt'); }, get 'sol.schrittende'() { return G.t('boss.move.sol.schrittende'); },
    get 'sol.urteil'() { return G.t('boss.move.sol.urteil'); }, get 'sol.urteilkehr'() { return G.t('boss.move.sol.urteilkehr'); },
    get 'fer.armsalve'() { return G.t('boss.move.fer.armsalve'); }, get 'fer.kolben'() { return G.t('boss.move.fer.kolben'); },
    get 'fer.geschuetz'() { return G.t('boss.move.fer.geschuetz'); }, get 'fer.band'() { return G.t('boss.move.fer.band'); },
    get 'fer.umbau'() { return G.t('boss.move.fer.umbau'); }, get 'fer.armwurf'() { return G.t('boss.move.fer.armwurf'); },
    get 'fer.raster'() { return G.t('boss.move.fer.raster'); }, get 'fer.stampfer'() { return G.t('boss.move.fer.stampfer'); },
    get 'fer.dampf'() { return G.t('boss.move.fer.dampf'); }, get 'vor.lanze'() { return G.t('boss.move.vor.lanze'); },
    get 'vor.walze'() { return G.t('boss.move.vor.walze'); }, get 'vor.stromwand'() { return G.t('boss.move.vor.stromwand'); },
    get 'vor.faecher'() { return G.t('boss.move.vor.faecher'); }, get 'vor.salve'() { return G.t('boss.move.vor.salve'); },
    get 'vor.ausbruch'() { return G.t('boss.move.vor.ausbruch'); }, get 'vor.riss'() { return G.t('boss.move.vor.riss'); },
    get 'vor.klone'() { return G.t('boss.move.vor.klone'); }, get 'vor.tausch'() { return G.t('boss.move.vor.tausch'); },
    get 'vor.zeitriss'() { return G.t('boss.move.vor.zeitriss'); }, get 'vor.splitter'() { return G.t('boss.move.vor.splitter'); },
    get 'vor.brocken'() { return G.t('boss.move.vor.brocken'); }, get 'vor.mitte'() { return G.t('boss.move.vor.mitte'); },
    get 'vor.stoss'() { return G.t('boss.move.vor.stoss'); }, get 'vor.rissregen'() { return G.t('boss.move.vor.rissregen'); },
  };

  // Wächter des Dungeons (0.10 D4, js/data/dungeonBosses.js)
  const DB = G.dungeonBossData;
  if (DB) {
    Object.assign(maneuvers, DB.maneuvers);
    Object.assign(chains, DB.chains);
    Object.assign(defs, DB.defs);
    for (const id of Object.keys(DB.moveNames)) Object.defineProperty(moveNames, id, { get: DB.moveNames[id], enumerable: true });
  }

  function deepFreeze(o) {
    Object.freeze(o);
    for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object' && !Object.isFrozen(o[k])) deepFreeze(o[k]);
    return o;
  }
  for (const id of Object.keys(maneuvers)) maneuvers[id].id = id;
  for (const id of Object.keys(chains)) chains[id].id = id;
  for (const id of Object.keys(defs)) defs[id].id = id;
  G.bossData = deepFreeze({ rules, towerHits, moveNames, maneuvers, chains, defs, dungeonHits: DB ? DB.hits : {} });
})();
