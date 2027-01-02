// Gemeinsame Bausteine der eigenen Turm-Bosse (0.6 T4 A1) – je EINMAL gebaut, datengetrieben (js/data/bosses.js), für alle 10 Bosse.
// Ein Boss mit behavior 'scripted' (js/data/enemies.js) wird statt von der normalen Gegner-KI von hier gesteuert (enemyAI.update ruft
// G.bossKit.update). Die Signatur-Mechanik je Boss liegt in einem eigenen Skript (G.bossScripts[id], z. B. js/systems/bossPyrkarun.js).
//
// B1 Phasenauftritt   _intro: Boss still und unverwundbar (rules.intro.still), eigene Warnungen + Bodenzonen-Warnungen + Muster des
//                     Bosses gelöscht, Kamera zum Boss (callbacks.onBossCamera), Ruftext über G.t (callbacks.onBossCall), Phasenmarke
//                     blitzt (bk.markFlash, waveHud), danach rules.intro.rest s Ruhe.
// B2 Kombo-Ketten     G.bossData.chains: Schritte nacheinander, zwischen Wirkungsende und nächster Warnung gapAfter (≥ combo.minGap).
// B3 Gelände-Befehle  terrain(e, c): c = { cmd 'remove' | 'add' | 'convert' | 'crumble', target (Kennung im Raum), to (Markierung mit
//                     becomes oder gemerkte Raum-Kennung), warn (s, ≥ terrain.minWarn; 0 = schon angekündigt), x, y, warnR (Warnkreis,
//                     wird auf ≥ Wirkform × warnGrow vergrößert), eject (Auswurf), loss (Anteil Leben beim Auswurf; crumble), onApply(e, c) }.
//                     Angewandt wird höchstens ein Befehl je terrain.every s (Teil-Neubacken: G.obstacles baut nur das Raster neu, der
//                     Maler nimmt die vorgewärmten Bilder). Auswurf: Wer in der neuen Wirkform steht, kommt per Flood-Fill (obstacles.
//                     reachFill + reachNearest) an den nächsten freien, erreichbaren Punkt – schadlos, bei crumble mit loss (nie tödlich).
//                     B10-Zerfall (crumble) braucht damit nur Daten.
// B4 Flug/Sprung      Manöver overfly/leap: Landeschatten folgt dem Ziel und friert ein; in der Luft rules.air.taken auf erlittenen
//                     Schaden (nie unverwundbar), keine Kollision mit Hindernissen, Landung immer frei (obstacles.freeSpot).
// B5 Rammen           Manöver charge mit ram: Prall an einem Block (Kennung ram.tag…) → Betäubung ram.stun s, Schaden × ram.taken.
// Kartenweite Muster  Manöver pattern → worldHazards.mapPattern (js/data/mapPatterns.js) mit Sicherheitsflächen aus den Andockpunkten.
// T4 A2 (Torgrund, Voltharr), ebenfalls je einmal und datengetrieben:
// Fenster             def.armor { taken } = Panzer (Faktor auf erlittenen Schaden für ALLE Quellen); Manöverfeld window { dur, mult }
//                     öffnet nach dem Manöver ein Fenster (Panzer aus bzw. Schaden × mult) – Zustand bk.winT/winMax, kein Teilziel.
// Takt                def.beat { period }: Zähler bk.beatN/beatT; neue Manöver beginnen nur auf einem Taktschlag (bk.tick), die
//                     Warnzeiten sind Vielfache (Test). Für Anzeige (Bodenring, Spulen) und spätere Bosse.
// Ringwelle           Manöver quake: Ringband (Warnform W_RING mit Korridoren) läuft nach außen; zweiter Ring versetzt (second).
// Salve / Stampfer    salvo (Kreise um das Ziel oder an Skript-Stellen, gestaffelt, optional Deckungsfelsen), stomp (Kreis um den Boss).
// Flug                def.airTaken überschreibt rules.air.taken; leap mit Skript-Haken leapTarget (fester Landepunkt, z. B. Spule).
// T4 A3 (Mini-Bosse Skorvash, Ylvara, Vrenn): def.intro = eigener, kürzerer Phasenauftritt; Manöver ground (Bodenflächen point/web/self),
//                     lash (Peitsche), salvo at 'row' + minion (Diener am Einschlag), leap burrow (nur Zeichnung); Skript-Haken late (nach der
//                     Bewegung, z. B. Glieder) und end (Kampfende). BossKit.rayLength für Skript-Manöver (Aal-Sturm, bossVrenn.js).
// T4 A4 (Saal der Risse): Zerfall-Modus der Ebene – crumbleStart(sys, step, apart) / crumbleStop() / crumbleTick(dt, sys) (enemySystem).
//                     Zeitplan als Daten (towerData risse.crumble.steps, Vorgrath T4 E gleiches Format), Stücke = room.crumble (Maler:
//                     sc.crumble, sc.markDef → 'chasm'). Jeder Bruch ist ein normaler Befehl terrain(null, { cmd 'crumble', noWarn, crumble: i })
//                     – auch ohne Boss (dann ruft crumbleTick _updateCmds). Auswurf beim Bruch: Spieler (mit loss, nie tödlich), Verbündete,
//                     Gegner (schadlos, sterben nie) und Beute (rutscht auf erreichbaren Boden, Legendär/MIMO gehen nie verloren).
//                     Gegner meiden gewarnte Stücke; feste Gegner stehen nie auf einem Stück (Auswahl + enemySystem._spawnSpot).
//                     Zustand nur zur Laufzeit (nie gespeichert). Zeichnen: sc.crumbleDraw (Maler, vorgebacken, „Weniger Effekte“).
// 0.7 WB0 (Welt-Bosse): läuft auch in der Hauptwelt. defs[…].arena = Gelände nur im Bosskampf (js/systems/bossArena.js, um den Spieler beim
//                     Auftritt; attach/detach/clear legen es an bzw. räumen es ab). Regel 2. Begegnung: phasesFor (e.encounter aus waves) → bk.phases.
// 0.7 WB1 (Aeryx):    Phase mit cycle = feste Reihenfolge (wie die klassischen Boss-Muster: Index je Phase ab 0, nicht ausführbare Schritte
//                     werden übersprungen); moves/chains sind dann Zusatzzüge mit Abklingzeit (Manöver/Kette every s, first s ab Kampfbeginn,
//                     cd = gemeinsamer Abklingschlüssel), fällige gehen dem nächsten Schritt vor. opener = erster Zug nach dem Phasenauftritt
//                     (einmal je Phase), speed = Lauftempo-Faktor der Phase. Manöver classic = Aktion der Gegner-KI (G.enemyAI.act/step, die
//                     alten Muster verhalten sich genau wie vorher), hold = danach ohne Angriff weiterlaufen, bis das kartenweite Muster endet;
//                     topple = Blitz fällt das Arena-Stück nächst dem Spieler (Warnkreis, Treffer, Gelände-Befehl remove, Schutt bleibt).
//                     Handler können can(e, m, kit, sys, p) haben: Zug geht gerade nicht → Auswahl nimmt einen anderen.
// T4 B1 (Merduun, Isvaldra), je einmal und datengetrieben:
// N8 Sichtlinie       Warnungen mit w.sight: Kegel (W_SECTOR) mit Quelle w.x/w.y bzw. Welle (W_BAND, Richtung w.ang, Schatten w.r px)
//                     treffen nicht, wo ein festes Hindernis (Maske SHOT) davorsteht – inWarn prüft das (Treffer, dangerAt, Tests); die
//                     Warnung zeichnet den Windschatten hell (_shadows, kleiner als der echte Schatten = sicher). Manöver-Art wave (Springflut).
// N9 Debuff-Pegel     def.gauge { max (Tempo-Abzug bei vollem Pegel), rise (s⁻¹, Grundanstieg), fall (s⁻¹ an sicheren Stellen), from
//                     (Phase 1–3), look, label }: Pegel gauge.v 0–1; das Skript meldet je Takt gauge.src (Zusatzanstieg) und gauge.safe;
//                     Manöverfeld gauge = Sofortzuschlag bei Treffer. Wirkung player.gaugeSlow = 1 − max·v (stärkster Slow gilt, nie
//                     Betäubung). Endet mit Boss (detach), Ebene (clear) und Tod. Anzeige: Bogen an der Figur (_renderGauge) + Balken im HUD.
// N11 Zeitplan        sched(s, start, every, left) / due(s, dt) / done(s): gemeinsamer Takt für Zerfall (T4 A4) und Gezeiten (Merduun).
//
// Verbündete: Schaden an ihnen × rules.ally.hitMult (summons.hitMult, nur solange ein Skript-Boss lebt); dangerAt() lässt sie Warnflächen
// meiden (allyAI). Fairness-Daten für Tests: maneuverFor(), WARN-Formen. Keine Allokation im Takt (Warnungen/Befehle in festen Vorräten).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const MAXW = 40;   // eigene Warnungen (Obergrenze rules.caps.warns ≤ MAXW)
  const MAXT = 16;   // laufende Gelände-Befehle (T4 B1: Gezeiten wechseln bis zu 9 Flächen auf einmal)
  const W_CIRCLE = 0, W_RECT = 1, W_SECTOR = 2, W_CHEV = 3, W_RING = 4; // Formen (Ring: Band um r mit Korridoren, T4 A2)
  const W_BAND = 5;  // Welle (T4 B1, N8): Band quer zur Richtung ang, Vorderkante bei len, Dicke 2·hw, halbe Breite lw, Schatten r px
  const S_GAZE = 3;  // Stil: Blick (kein Schaden, kühl gestrichelt – art-director T4 B1)
  const SHADE_MAX = 24; // Windschatten je Warnung (Zeichnung)
  const MAXR = 4;    // laufende Ringwellen (quake)
  const MAXC = 16;   // Randstücke je Raum (Zerfall, T4 A4)
  const CR_FALL = 0.45; // Bruch: Kippen + Ausblenden (s, art-director); „Weniger Effekte“: Überblendung 0,15 s
  const CR_IDLE = 0, CR_WARN = 1, CR_FALLING = 2, CR_GONE = 3;
  const CR_SHARD = '#1b1c27', CR_DUST = 'rgba(77, 90, 154, 0.4)'; // Splitter (Boden) und Staub (Lippe 40 %), art-director
  // Steht b (Spieler/Verbündeter) in der Wirkform d (Reichweite rr)? – ohne Closure je Geländebefehl
  function inReach(b, d, rr) { const dx = b.x - d.x, dy = b.y - d.y, q = rr + b.radius; return dx * dx + dy * dy <= q * q; }
  // Liegt (x, y) im Polygon P (flach, Welt) oder näher als r an seinem Rand? – Zerfall: wer steht auf dem Stück (T4 A4)
  function inPiece(P, x, y, r) {
    let inside = false, best = Infinity;
    for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) {
      const xi = P[i], yi = P[i + 1], xj = P[j], yj = P[j + 1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      const dx = xj - xi, dy = yj - yi, L = dx * dx + dy * dy || 1;
      const t = clamp(((x - xi) * dx + (y - yi) * dy) / L, 0, 1), ex = xi + dx * t - x, ey = yi + dy * t - y, d2 = ex * ex + ey * ey;
      if (d2 < best) best = d2;
    }
    return inside || best < r * r;
  }
  const S_NORMAL = 0, S_FOLLOW = 1, S_FROZEN = 2;                 // Stil (Landeschatten folgt / gefroren)
  const S_BUD = 4;   // Stil: Saat-Knospe in der Mitte wächst mit der Warnung (0.7 WB2 Hainhüter, salvo look 'bud'; Farben artStyle.bud)

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Manöver mit Phasen-Überschreibung (byPhase) – beim Anlegen des Bosses einmal je Phase zusammengesetzt
  function merged(m, phase) {
    if (!m.byPhase) return m;
    let out = m;
    for (const k of Object.keys(m.byPhase)) {
      if (Number(k) > phase) continue;
      out = Object.assign({}, out, m.byPhase[k]);
    }
    return out;
  }

  // Phasen eines Kampfs (0.7 WB0, Beschluss 2 der Welt-Bosse): ab der 2. Begegnung (Welle 20, 30 … – waves gibt encounter mit) kommt je Phase
  // eine Fähigkeit der nächsten Phase früher dazu – phases[i].early (Manöver-Id) oder sonst das erste Manöver der nächsten Phase, das
  // in dieser noch fehlt (Gewicht earlyWeight, Standard 1). Ohne Änderung bleiben die Daten-Objekte selbst (Ereignis beim Anlegen)
  function phasesFor(def, encounter) {
    if (encounter < 2) return def.phases;
    return def.phases.map((ph, i) => {
      const next = def.phases[i + 1];
      if (!next) return ph;
      const has = (id) => ph.moves.some((m) => m[0] === id);
      const early = ph.early || (next.moves.find((m) => !has(m[0])) || [])[0];
      if (!early || has(early)) return ph;
      return Object.assign({}, ph, { moves: ph.moves.concat([[early, def.earlyWeight || 1]]) });
    });
  }

  class BossKit {
    constructor() {
      this.boss = null;
      this.sys = null;
      this.warns = [];
      for (let i = 0; i < MAXW; i++) this.warns.push({ on: false, shape: 0, style: 0, x: 0, y: 0, r: 0, ang: 0, len: 0, hw: 0, half: 0, lw: 0, t: 0, dur: 1, tag: 0, after: null, sight: false, run: 0, death: false });
      this.rings = []; // Ringwellen (quake): Warnform W_RING wächst nach dem Start nach außen, trifft jeden einmal
      for (let i = 0; i < MAXR; i++) this.rings.push({ on: false, t: 0, delay: 0, r0: 0, speed: 0, reach: 0, dmg: 0, w: null, hitP: false, id: 0, man: null });
      this.ringSerial = 0;
      this.nWarn = 0;
      this.cmds = [];
      for (let i = 0; i < MAXT; i++) this.cmds.push({ on: false, c: null, t: 0, warn: 0, w: null, queued: false, x: 0, y: 0 });
      this.applyCd = 0;
      this.orig = new Map(); // Kennung → ursprüngliche Hindernis-Definition des Raums (zum Wiederherstellen, z. B. Amboss)
      this.safeList = new Float32Array(27);
      this._out = { x: 0, y: 0 };
      this._area = { x: 0, y: 0, hw: 0, hh: 0 };
      this._flag = [];
      this._old = null; // Umwandeln: altes Hindernis für den Rückfall
      this.stats = { terrain: 0, ejects: 0, ejectMax: 0, refused: 0, pockets: 0, maxWarns: 0, maxZones: 0, intros: 0, windows: 0, forced: 0 }; // Zähler (Test/Bot), nie im Spiel gelesen
      this.byManeuver = null; // optional (Bot): Treffer je Manöver zählen { id: Schaden }
      // 0.6.1 Turm-Bosse gefährlicher (G.bossData.towerHits): Ebene/Stufe des Laufs (setTower), Uhr, letzter Mindestanteil-Treffer, Todesangriff
      this.tFloor = 0; this.tTier = 1; this.clock = 0;
      this.flId = null; this.flAt = -1e9;   // Mindestanteil: Manöver und Zeitpunkt des letzten Treffers mit Anteil
      this.lethalUsed = false;
      this.curLethal = false;               // läuft gerade ein Todesangriff (neue Warnungen tragen das Todeszeichen)
      this.lethalAt = -1e9;
      this.lethalStats = { started: 0, blocked: 0, hits: 0, floorHits: 0 }; // Zähler (Test/Bot), nie im Spiel gelesen
      // Zerfall (T4 A4): Etagen-Modus, auch ohne Boss. Befehle je Stück fest angelegt (keine Allokation im Takt)
      const fell = (e, c) => this._crumbleFell(c.crumble);
      this.cr = { on: false, sys: null, sc: null, step: null, apart: 0, n: 0, t: 0, next: 0, every: 0, left: 0, // t/next/every/left = Zeitplan (N11)
        state: new Uint8Array(MAXC), st: new Float32Array(MAXC), dur: new Float32Array(MAXC), cmds: [] };
      for (let i = 0; i < MAXC; i++) this.cr.cmds.push({ cmd: 'crumble', to: null, warn: 0, loss: 0, eject: true, noWarn: true, crumble: i, onApply: fell });
      this.crStats = { warned: 0, fell: 0, ejects: 0, loss: 0, enemies: 0, allies: 0, loot: 0 }; // Zähler (Test/Bot), nie im Spiel gelesen
      // Debuff-Pegel (N9, T4 B1): v 0–1; src/safe meldet das Skript je Takt (danach zurückgesetzt); peak = Höchstwert (Test/Bot)
      this.gauge = { on: false, v: 0, src: 0, safe: false, def: null, peak: 0 };
      this.shade = new Float32Array(SHADE_MAX * 8); // Windschatten-Vierecke (Zeichnung, wiederverwendet)
    }

    // ---------- N11 Gelände-Zeitplan (gemeinsam: Zerfall T4 A4, Gezeiten T4 B1) ----------
    // s = { t, next, every, left }: fällig, sobald t ≥ next und left > 0; done() setzt den nächsten Termin (left zählt der Aufrufer)
    static sched(s, start, every, left) { s.t = 0; s.next = start; s.every = every; s.left = left; return s; }
    static due(s, dt) { s.t += dt; return s.left > 0 && s.t >= s.next; }
    static done(s) { s.next = s.t + s.every; }

    get live() { return this.boss !== null; }

    // ---------- Anlegen / Entfernen ----------

    // Turm-Ebene und Stufe des laufenden Laufs (main.js onFloorStart); 0 = kein Turm (Mindestanteil und Todesangriff aus)
    setTower(floor, tier) {
      this.tFloor = floor || 0;
      this.tTier = tier || 1;
    }

    // Mindestanteil (× Höchstleben) für einen Treffer des Manövers id; lethal = Treffer des Todesangriffs → kill.share. 0 = normaler Schaden.
    _floorFor(id, lethal) {
      const b = this.boss, H = G.bossData.towerHits;
      if (!b) return 0;
      const D = b.bk && b.bk.dg;
      if (D) { // Dungeon-Wächter (0.10 D4): Anteil je Angriff (dungeonHits), nie ein Todesangriff
        if (!id || !D.share[id] || this.clock - this.flAt < D.gap || (id === this.flId && this.clock - this.flAt < D.repeat)) return 0;
        return D.share[id];
      }
      if (this.tFloor <= 0) { // 0.7 WB8: Welt-Bosse der Hauptwelt (towerHits.world) – nur ihre großen Angriffe, nie ein Todesangriff
        const w = b.bk && b.bk.wh;
        if (!w || lethal || !id || w.moves.indexOf(id) < 0) return 0;
        if (this.clock - this.flAt < w.gap) return 0;
        if (id === this.flId && this.clock - this.flAt < w.repeat) return 0;
        return w.share;
      }
      if (!H.kills[b.def.boss]) return 0; // nur die zehn Bereichs-Bosse, nur im Turm
      if (lethal) return H.kill.share;
      if (!id || H.skip[id]) return 0;
      if (this.clock - this.flAt < H.gap) return 0;
      if (id === this.flId && this.clock - this.flAt < H.repeat) return 0;
      const F = H.floor, T = F.tiers[this.tTier] || F.tiers[1];
      const k = clamp((this.tFloor - F.from) / (F.to - F.from), 0, 1);
      return T[0] + (T[1] - T[0]) * k;
    }

    // Treffer eines Boss-Manövers am Spieler: Mindestanteil/Todesangriff + Todesursache (player.nextHit). Gibt den erlittenen Schaden zurück.
    // effect (optional): Wirkung des Treffers (klassische Aktionen über classicHit)
    hitPlayer(p, amount, id, lethal, effect) {
      if (lethal && this.lethalUsed) lethal = false; // Todestreffer nur einmal je Angriff (weitere Kreise/Formen: normaler Treffer)
      if (lethal && !p.dead) this.lethalUsed = true;
      const fl = this._floorFor(id, lethal);
      const nh = p.nextHit;
      if (nh) { nh.move = id || null; nh.kind = 0; nh.kill = fl >= 1; }
      const d = p.takeDamage(amount, effect || null, this.boss, fl);
      if (d > 0 && fl > 0) {
        if (fl >= 1) this.lethalStats.hits++;
        else { this.flId = id; this.flAt = this.clock; this.lethalStats.floorHits++; }
      }
      return d;
    }

    // 0.7 WB8: Treffer einer klassischen Gegner-KI-Aktion (Aeryx: Sturzflug = charge) am Spieler – über enemySystem.damageTarget.
    // Nur für Welt-Bosse der Hauptwelt, sonst null (normaler Weg); so gilt der Mindestanteil auch für diese Angriffe.
    // move (optional, 0.7 WB9): Manöver, das den Treffer ausgelöst hat (verzögerte Einschläge des Blitzkreuzes), sonst das laufende
    classicHit(e, p, amount, effect, move) {
      if (this.boss !== e || !e.bk || !e.bk.wh) return null;
      return this.hitPlayer(p, amount, move || e.bk.manId, false, effect);
    }

    // ---------- 0.7 WB8 Phasenschutz (Welt-Bosse der Hauptwelt, towerHits.world[…].main/hold) ----------
    // Je Takt: Solange der Hauptangriff der Phase (oder sein Ersatz) nicht ganz gezeigt wurde, setzt der Boss e.hpGuard = 1 Lebenspunkt
    // über der nächsten Phasengrenze (letzte Phase: 1) – Enemy.absorb hält jeden Schaden dort an. bk.guarded = der Schutz hält gerade
    // (Anzeige, Zwang zum Hauptangriff); bk.gHold zählt nur diese Zeit, ab hold s fällt der Schutz weg (nie ein hängender Kampf).
    // 0.8 W5: derselbe Schutz für die zehn Turm-Bosse (towerHits.tower) – bk.gd = Schutzdaten (Welt: bk.wh, Turm: eigener Satz)
    _guardTick(e, bk, dt) {
      const w = bk.gd, g = w.main && w.main[bk.phase];
      const early = w.min > 0 && this.clock - bk.phAt < w.min; // Dungeon (0.10 D4): jede Phase dauert mindestens min s
      if (!early && (!g || bk.gShown || bk.gHold >= w.hold)) { e.hpGuard = 0; bk.guarded = false; return; }
      const next = bk.phases[bk.phase + 1];
      const lim = next ? e.maxHp * next.at + 1 : 1;
      e.hpGuard = lim;
      bk.guarded = e.hp <= lim + 0.01;
      if (bk.guarded && bk.mode !== 'intro') bk.gHold += dt;
    }

    // Hauptangriff (oder Ersatz) als nächster Zug, solange der Schutz hält – true = gestartet
    _forceMain(e, sys, p) {
      const bk = e.bk, g = bk.gd.main[bk.phase];
      const S = !bk.wh && G.bossScripts ? G.bossScripts[bk.def.script] : null; // Turm: Skript-Sperren gelten auch beim Erzwingen (boss-designer W5)
      for (let k = 0; k < g.length; k++) {
        const id = g[k];
        if (!this._can(e, id, sys, p)) continue;
        if (S && S.allow && !S.allow(e, id, this)) continue;
        const pa = bk.ph.pattern;
        if (pa && pa.id === id) { // kartenweites Muster: nie während eines anderen Musters oder einer Gelände-Warnung
          if (!sys.hazards || sys.hazards.patternBusy() || this._cmdWarning()) continue;
          bk.patT = pa.every;
          this._start(e, id, sys, p);
        } else this._go(e, id, sys, p);
        if (bk.mode === 'man') {
          // 0.7 WB9: erzwungen zählt wie gewählt – Abklingzeit des Zusatzzugs setzen, in der festen Reihe nicht gleich noch einmal
          const x = G.bossData.chains[id] || bk.mans[Math.min(bk.mans.length - 1, bk.phase)][id];
          if (x && x.every) bk.cdAt[x.cd || id] = this.clock + x.every;
          const cy = bk.ph.cycle;
          if (cy && cy[bk.cyc % cy.length] === id) bk.cyc++;
          this.stats.forced++;
          return true;
        }
      }
      return false;
    }

    // Darf der Todesangriff jetzt starten? Nie zusammen mit einer anderen Warnung, einem Muster, einer Gelände-Warnung, einer Bodenzonen-
    // Warnung des Bosses, einer Fessel oder zu hohem Debuff-Pegel (sichere Stelle immer erreichbar, boss-designer 0.6.1)
    _lethalOk(e, sys, p, K) {
      const H = G.bossData.towerHits.kill;
      if (this.tFloor <= 0 || this.clock - this.lethalAt < H.gap) return false;
      if (this.nWarn > 0 || this._cmdWarning() || (sys.hazards && sys.hazards.patternBusy())) return false;
      if (this.cr.on) for (let i = 0; i < this.cr.n; i++) if (this.cr.state[i] === CR_WARN) return false;
      if (this.gauge.on && this.gauge.v > (K.gaugeMax !== undefined ? K.gaugeMax : H.gaugeMax)) return false;
      if (p.rootTime > 0) return false;
      if (sys.zones) {
        const l = sys.zones.active;
        for (let i = 0; i < l.length; i++) if (l[i].owner === e.serial && l[i].time < l[i].warn) return false;
      }
      return true;
    }

    attach(e, sys) {
      const def = G.bossData.defs[e.def.boss];
      if (!def) return;
      this.boss = e;
      this.sys = sys;
      this._clearWarns();
      this._clearRings();
      this._clearCmds(true); // Zerfall der Ebene läuft weiter (Mini-Boss Ebene 95)
      const mans = [];
      for (let p = 1; p <= Math.max(3, def.phases.length); p++) { // Manöver je Phase (1–3, Vorgrath 1–4) mit byPhase zusammengesetzt (Ereignis)
        const map = {};
        for (const id of Object.keys(G.bossData.maneuvers)) map[id] = merged(G.bossData.maneuvers[id], p);
        mans.push(map);
      }
      // Todesangriff (0.6.1): dasselbe Manöver mit längerer Warnzeit, je Phase einmal zusammengesetzt (Ereignis, keine Allokation im Takt)
      const K = G.bossData.towerHits.kills[e.def.boss] || null;
      const kmans = K ? mans.map((map) => Object.assign({}, map[K.move], K.set)) : null;
      const phases = phasesFor(def, e.encounter || 1);
      const WH = G.bossData.towerHits.world; // 0.7 WB8: Welt-Boss der Hauptwelt (nie im Turm)
      const wh = def.world && this.tFloor <= 0 && WH ? WH[e.def.boss] || null : null;
      if (wh && wh.hp !== 1) { e.maxHp = Math.round(e.maxHp * wh.hp); e.hp = e.maxHp; }
      // 0.8 W5: Turm-Bosse – Phasenschutz und Lebensfaktor je Stufe (towerHits.tower), einmal beim Auftritt zusammengesetzt
      const TW = G.bossData.towerHits.tower;
      const tw = !wh && this.tFloor > 0 && TW && TW[e.def.boss] ? Object.assign({}, TW.base, TW[e.def.boss]) : null;
      const thp = tw && tw.hp ? tw.hp[this.tTier] || 1 : 1;
      if (thp !== 1) { e.maxHp = Math.round(e.maxHp * thp); e.hp = e.maxHp; }
      const dg = (sys.bossArea && G.bossData.dungeonHits[e.def.boss]) || null; // Dungeon (0.10 D4)
      e.hpGuard = 0;
      e.bk = {
        def, phases, mans, kill: K, kmans, lethal: false, mode: 'rest', t: 0, dur: 1.2, phase: 0, ph: phases[0],
        man: null, chain: null, step: 0, last: null, pause: 1.2,
        air: false, burrow: false, z: 0, stunT: 0, stunMax: 0, stunTaken: 1, markFlash: 0, introT: 0, camOn: false,
        patT: Infinity, glow: 0, strafe: 1, strafeT: 2,
        winT: 0, winMax: 0, winMult: 1,      // Fenster (Panzer aus / Schaden × winMult), T4 A2
        speedMul: 1, still: false, takenMul: 1, // Lauftempo-Faktor / steht fest / Schaden-Faktor (Skript, T4 B1)
        cyc: 0, opened: false, t0: this.clock, cdAt: Object.create(null), breaks: 0, // feste Reihenfolge, Eröffnung, Abklingzeiten, Säulenbrüche (0.7 WB1)
        topCmd: { cmd: 'remove', target: null, warn: 0, x: 0, y: 0, r: 0, look: null, onApply: (b, c) => { if (G.bossArena) G.bossArena.rubble(c.x, c.y, c.r, c.look); } },
        beatT: 0, beatN: 0, tick: false,     // Takt (def.beat), T4 A2
        wh, dg, phAt: this.clock, gd: wh || tw || dg, manId: null, gShown: false, gHold: 0, guarded: false, // Phasenschutz (0.7 WB8): Werte, laufendes Manöver, Hauptangriff gezeigt, Haltezeit, hält gerade
        // Manöver-Zustand (wiederverwendet, keine Allokation je Manöver)
        st: { t: 0, id: 0, stage: 0, ang: 0, len: 0, ax: 0, ay: 0, bx: 0, by: 0, cx: 0, cy: 0, tag: null, hit: false, n: 0, w0: -1, w1: -1, dmgDone: false, recover: 0, abort: false, kept: 0, far: 0, stall: 0 },
      };
      if (def.links) { // Glieder hinter dem Kopf (nur Zeichnung, Treffer am Kopf): Vrenn (T4 A3), Merduun (T4 B1)
        e.bk.lx = new Float32Array(def.links);
        e.bk.ly = new Float32Array(def.links);
        const c = Math.cos(e.facing), s = Math.sin(e.facing);
        for (let i = 0; i < def.links; i++) { e.bk.lx[i] = e.x - c * def.linkGap * (i + 1); e.bk.ly[i] = e.y - s * def.linkGap * (i + 1); }
      }
      // Boss-Arena der Hauptwelt (0.7 WB0): Gelände nur im Bosskampf, um den Spieler beim Auftritt (im Turm hat der Raum sein eigenes Gelände)
      if (def.arena && G.bossArena && !G.obstacles.room && sys.player && sys.world) G.bossArena.start(def.arena, sys.player.x, sys.player.y, sys.world.width, sys.world.height);
      this.orig.clear();
      const O = G.obstacles;
      for (let k = 0; k < O.count; k++) if (O.alive[k] && O.tag[k]) this.orig.set(O.tag[k], O.def[k]);
      if (sys.allies) sys.allies.hitMult = G.bossData.rules.ally.hitMult;
      const S = G.bossScripts && G.bossScripts[def.script];
      if (S && S.init) S.init(e, this);
      e.state = 'boss';
      e.action = null;
    }

    // 0.7 WB5: ein Diener des Bosses ist gestorben (enemySystem._handleDeath, mit Belohnung, kein Hindernis) → Skript-Haken onMinionDeath
    minionDied(m, sys) {
      const b = this.boss;
      const S = b && G.bossScripts && G.bossScripts[b.bk.def.script];
      if (S && S.onMinionDeath) S.onMinionDeath(b, m, this, sys);
    }

    detach(e) {
      if (this.boss !== e) return;
      const S = G.bossScripts && G.bossScripts[e.bk.def.script];
      if (S && S.end) S.end(e, this);
      if (e.bk.camOn) this._camera(e, false);
      this._gaugeOff();
      this.curLethal = false;
      e.hpGuard = 0;
      this.boss = null;
      this._clearWarns();
      this._clearRings();
      this._clearCmds(true);
      if (this.sys && this.sys.allies) this.sys.allies.hitMult = 1;
      this.sys = null;
      if (G.bossArena) G.bossArena.stop(); // Hauptwelt wieder ohne Gelände (0.7 WB0)
    }

    clear() {
      if (this.boss) this.detach(this.boss);
      else if (G.bossArena) G.bossArena.stop();
      this.crumbleReset();
    }

    // ---------- Takt ----------

    update(e, dt, sys) {
      const bk = e.bk;
      if (!bk || this.boss !== e) return;
      const R = G.bossData.rules;
      const p = sys.targetFor ? sys.targetFor(e, dt) : sys.player;
      const phases = bk.phases;
      if (bk.gd) this._guardTick(e, bk, dt); // 0.7 WB8: vor der Schwelle (der Schutz hält 1 Lebenspunkt darüber)
      // B1: Phasenschwelle (großer Treffer: gleich in die tiefste Phase)
      if (bk.mode !== 'intro' && bk.phase + 1 < phases.length && e.hp <= e.maxHp * phases[bk.phase + 1].at) {
        let n = bk.phase + 1;
        while (n + 1 < phases.length && e.hp <= e.maxHp * phases[n + 1].at) n++;
        this._intro(e, n, sys);
      }
      if (bk.markFlash > 0) bk.markFlash -= dt;
      const I = bk.def.intro || R.intro; // Mini-Bosse (T4 A3): kürzerer Phasenauftritt (defs[…].intro)
      if (bk.camOn && bk.mode === 'intro' && bk.t >= I.camera) this._camera(e, false);
      this.clock += dt;
      const S = G.bossScripts[bk.def.script];
      if (S && S.update) S.update(e, dt, this, sys);
      this._updateWarns(dt);
      this._updateRings(dt, sys);
      this._updateCmds(dt, e, sys);
      if (bk.def.gauge) this._gaugeTick(e, dt, sys);
      if (bk.winT > 0) bk.winT -= dt;
      const B = bk.def.beat;
      bk.tick = false;
      if (B) { // Takt: Schlag, sobald beatT die Periode erreicht (Manöver beginnen nur auf einem Schlag)
        bk.beatT += dt;
        if (bk.beatT >= B.period) { bk.beatT -= B.period; bk.beatN++; bk.tick = true; }
      }
      const onBeat = !B || bk.tick;
      if (bk.ph.pattern && bk.mode !== 'intro') bk.patT -= dt;
      if (e.stunTime > 0) e.stunTime -= dt; // Betäubung durch Fähigkeiten: nur im Laufen wirksam (unten)
      bk.glow = 0;
      bk.t += dt;
      switch (bk.mode) {
        case 'intro':
          if (bk.t >= I.still) this._rest(e, I.rest);
          break;
        case 'rest':
        case 'stun':
          if (bk.mode === 'stun') bk.stunT -= dt;
          if (bk.t >= bk.dur) {
            bk.mode = 'walk';
            bk.t = 0;
          }
          break;
        case 'gap': // Kombo-Takt: Wirkungsende → nächste Warnung
          if (bk.t >= bk.dur && onBeat) this._next(e, sys, p);
          break;
        case 'walk':
          if (e.stunTime <= 0 && !bk.still) this._walk(e, dt, p, sys);
          else if (bk.still) e.facing = Math.atan2(p.y - e.y, p.x - e.x);
          bk.pause -= dt;
          if (bk.guarded && bk.gHold >= (bk.gd.force || 0) && bk.pause > bk.gd.gPause) bk.pause = bk.gd.gPause; // 0.7 WB9: Schutz hält → kurze Pause vor dem Hauptangriff
          if (bk.pause <= 0 && e.stunTime <= 0 && onBeat) this._next(e, sys, p);
          break;
        case 'man': {
          const H = HANDLERS[bk.man.kind] || (S && S.handlers && S.handlers[bk.man.kind]);
          if (!H || H.update(e, bk.st, bk.man, dt, this, sys, p)) this._finish(e, sys, p);
          break;
        }
      }
      // Schadensfaktor: Luft × Betäubung × Phase × Panzer/Fenster; unverwundbar nur im Auftritt
      const armor = bk.winT > 0 ? bk.winMult : bk.def.armor ? bk.def.armor.taken : 1;
      e.takenMult = (bk.air ? (bk.def.airTaken || R.air.taken) : 1) * (bk.mode === 'stun' ? bk.stunTaken : 1) * (bk.ph.taken || 1) * armor * bk.takenMul; // takenMul: Skript (T4 B1 Landkampf)
      if (bk.air || e.state === 'charge') e.knockX = e.knockY = 0;
      e.jumped = bk.air || e.jumped; // in der Luft über Gräben erlaubt (enemySystem._keepOffTrench)
      const W = sys.world;
      e.x = clamp(e.x, e.radius, W.width - e.radius);
      e.y = clamp(e.y, e.radius, W.height - e.radius);
      if (this.nWarn > this.stats.maxWarns) this.stats.maxWarns = this.nWarn;
      if (sys.zones && sys.zones.active.length > this.stats.maxZones) this.stats.maxZones = sys.zones.active.length;
      if (bk.lx) this._links(e); // Glieder ziehen nach (Kette, nach Bewegung und Randbegrenzung)
      if (S && S.late) S.late(e, dt, this, sys); // nach Bewegung und Randbegrenzung
    }

    // Glieder (def.links/linkGap): nur ziehen, wenn ein Glied zu weit vom Vorgänger ist
    _links(e) {
      const bk = e.bk, g = bk.def.linkGap;
      let px = e.x, py = e.y;
      for (let i = 0; i < bk.lx.length; i++) {
        const dx = bk.lx[i] - px, dy = bk.ly[i] - py;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > g) { bk.lx[i] = px + (dx / d) * g; bk.ly[i] = py + (dy / d) * g; }
        px = bk.lx[i]; py = bk.ly[i];
      }
    }

    // ---------- N9 Debuff-Pegel ----------
    // Je Takt: aktiv ab Phase def.gauge.from, nicht im Tod. Rate = sicher ? −fall : rise + src (src/safe meldet das Skript bzw. ein
    // Handler im Takt davor). Wirkung als eigener Slow am Spieler (player.slowMult nimmt den stärkeren), nie Betäubung.
    _gaugeTick(e, dt, sys) {
      const g = this.gauge, D = e.bk.def.gauge, p = sys.player;
      g.def = D;
      if (p.dead || e.bk.phase + 1 < (D.from || 1)) { g.on = false; g.v = 0; g.src = 0; g.safe = false; p.gaugeSlow = 1; return; }
      g.on = true;
      const rate = g.safe ? -D.fall : D.rise + g.src;
      g.v = clamp(g.v + rate * dt, 0, 1);
      if (g.v > g.peak) g.peak = g.v;
      g.src = 0;
      g.safe = false;
      p.gaugeSlow = 1 - D.max * g.v;
    }

    gaugeAdd(a) {
      const g = this.gauge;
      if (!g.on || !(a > 0)) return;
      g.v = Math.min(1, g.v + a);
      if (g.v > g.peak) g.peak = g.v;
    }

    _gaugeOff() {
      const g = this.gauge;
      g.on = false; g.v = 0; g.src = 0; g.safe = false; g.def = null;
      if (this.sys && this.sys.player) this.sys.player.gaugeSlow = 1;
    }

    _rest(e, dur) {
      const bk = e.bk;
      bk.mode = 'rest';
      bk.t = 0;
      bk.dur = dur;
      e.state = 'boss';
    }

    // Index des stehenden Hindernisses mit Kennungs-Anfang tag, das dem Ziel p am nächsten ist (Abstand der Mitten in near [min, max]) oder −1
    pieceNear(tag, p, near) {
      const O = G.obstacles;
      let best = -1, bd = Infinity;
      const lo = near ? near[0] * near[0] : 0, hi = near ? near[1] * near[1] : Infinity;
      for (let k = 0; k < O.count; k++) {
        const t = O.tag[k];
        if (!O.alive[k] || !t || t.indexOf(tag) !== 0) continue;
        const d = (O.cx[k] - p.x) * (O.cx[k] - p.x) + (O.cy[k] - p.y) * (O.cy[k] - p.y);
        if (d >= lo && d <= hi && d < bd) { bd = d; best = k; }
      }
      return best;
    }

    // Fenster (T4 A2): dur s Panzer aus (def.armor) bzw. Schaden × mult; ein neues Fenster verlängert nur, kürzt nie
    openWindow(e, dur, mult) {
      const bk = e.bk;
      if (!(dur > 0)) return;
      if (dur > bk.winT) { bk.winT = dur; bk.winMax = dur; }
      bk.winMult = mult || 1;
      this.stats.windows++;
    }

    // Kampffläche (0.10 D4): Mitte und halbe Maße. Turm und Hauptwelt: die ganze Karte (genau die Weltmitte wie bisher); Dungeon: die runde
    // Arena des Wächters (sys.bossArea = { x, y, r }, js/main.js). Ein wiederverwendetes Objekt – Werte sofort lesen, nicht behalten.
    area(sys) {
      const A = this._area, q = sys.bossArea;
      if (q) { A.x = q.x; A.y = q.y; A.hw = A.hh = q.r; } else { const W = sys.world; A.x = A.hw = W.width / 2; A.y = A.hh = W.height / 2; }
      return A;
    }

    // Liegt (x, y) mit Rand r in einer Freihalte-Fläche des Bosses (def.keep, relativ zur Raummitte)?
    kept(e, x, y, r, sys) {
      const K = e.bk.def.keep;
      if (!K) return false;
      const A = this.area(sys), cx = A.x, cy = A.y;
      for (let i = 0; i < K.length; i++) {
        const q = K[i];
        if (x + r >= cx + q[0] && x - r <= cx + q[0] + q[2] && y + r >= cy + q[1] && y - r <= cy + q[1] + q[3]) return true;
      }
      return false;
    }

    // B5: Betäubung mit offenem Schadensfenster
    stun(e, dur, taken) {
      const bk = e.bk;
      this._land(e);
      bk.mode = 'stun';
      bk.t = 0;
      bk.dur = dur;
      bk.stunT = bk.stunMax = dur;
      bk.stunTaken = taken || 1;
      bk.chain = null;
      e.state = 'boss';
    }

    _intro(e, n, sys) {
      const bk = e.bk;
      const I = bk.def.intro || G.bossData.rules.intro;
      if (bk.mode === 'man') {
        const H = HANDLERS[bk.man.kind] || ((G.bossScripts[bk.def.script] || {}).handlers || {})[bk.man.kind];
        if (H && H.cancel) H.cancel(e, bk.st, bk.man, this, sys);
      }
      this._land(e);
      this._clearWarns();
      this._clearRings();
      this._cancelCmdWarns();
      if (sys.zones) sys.zones.cancelOwner(e.serial); // Bodenzonen-Warnungen weg, aktive Flächen laufen aus
      if (sys.hazards) sys.hazards.clearOwner(e.serial);
      bk.phase = n;
      bk.ph = bk.phases[n];
      e.phase = n; // Lebensbalken (waveHud: Phasenmarken)
      bk.man = null;
      bk.chain = null;
      bk.gShown = false; bk.gHold = 0; bk.guarded = false; // Phasenschutz beginnt je Phase neu (0.7 WB8)
      bk.phAt = this.clock + I.still; // Mindestdauer der Phase (Dungeon) zählt ab dem Ende des Auftritts
      bk.cyc = 0; // feste Reihenfolge beginnt je Phase vorn (wie die klassischen Boss-Phasen)
      bk.opened = false;
      bk.mode = 'intro';
      bk.t = 0;
      bk.introT = 0;
      bk.markFlash = I.flash;
      e.invulnTime = I.still;
      e.state = 'boss';
      if (bk.ph.pattern) bk.patT = bk.ph.pattern.first;
      if (bk.ph.introFx && sys.particles) sys.particles.burst(bk.ph.introFx, e.x, e.y, 48); // Phasenauftritt mit Partikeln (WB2 Blütenregen)
      this.stats.intros++;
      const S = G.bossScripts[bk.def.script];
      if (S && S.onPhase) S.onPhase(e, n, this, sys);
      this._camera(e, true);
      const cb = sys.callbacks;
      if (cb && cb.onBossCall) cb.onBossCall(e, n, bk.ph.call || '', I.call, I.shake);
    }

    _camera(e, on) {
      e.bk.camOn = on;
      const cb = this.sys && this.sys.callbacks;
      if (cb && cb.onBossCamera) cb.onBossCamera(e, on);
    }

    // Nächstes Manöver: laufende Kette weiter, sonst Muster (fällig), Signatur des Skripts (fällig) oder gewichtete Wahl
    _next(e, sys, p) {
      const bk = e.bk;
      if (bk.chain) {
        bk.step++;
        if (bk.step < bk.chain.steps.length) {
          this._start(e, bk.chain.steps[bk.step].m, sys, p);
          return;
        }
        bk.chain = null;
        const pa = bk.ph.pattern; // Muster nicht direkt nach dieser Kette (pattern.notAfter = Ketten-Id, Abstand gap s)
        if (pa && pa.notAfter === bk.last) bk.patT = Math.max(bk.patT, pa.gap || 3);
      }
      if (bk.guarded && bk.gHold >= (bk.gd.force || 0) && this._forceMain(e, sys, p)) return; // 0.7 WB8: Schutz hält seit force s → Hauptangriff jetzt
      const ph = bk.ph;
      if (ph.pattern && bk.patT <= 0 && sys.hazards && !sys.hazards.patternBusy() && !this._cmdWarning()) { // nie während einer Gelände-Warnung (keine neue Lava auf den sicheren Flächen)
        bk.patT = ph.pattern.every;
        this._start(e, ph.pattern.id, sys, p);
        return;
      }
      const S = G.bossScripts[bk.def.script];
      const want = S && S.wants ? S.wants(e, this, sys) : null;
      if (want) {
        this._start(e, want, sys, p);
        return;
      }
      if (ph.cycle) { this._nextCycle(e, sys, p); return; } // 0.7 WB1: feste Reihenfolge + Zusatzzüge mit Abklingzeit
      // gewichtete Wahl (Manöver + Ketten), nie dasselbe zweimal hintereinander
      // S.allow(e, id, kit) (T4 B1): Skript sperrt Manöver/Ketten, die gerade nicht gehen (z. B. Tauchen nur bei Flut)
      const ok = (id) => id !== bk.last && (!S || !S.allow || S.allow(e, id, this));
      let total = 0;
      for (let i = 0; i < ph.moves.length; i++) if (ok(ph.moves[i][0])) total += ph.moves[i][1];
      for (let i = 0; i < ph.chains.length; i++) if (ok(ph.chains[i][0])) total += ph.chains[i][1];
      if (total <= 0) { bk.pause = 0.3; return; } // alles gesperrt (Skript-allow): kurz weiterlaufen, nicht jeden Takt neu wählen
      let r = Math.random() * total;
      for (let i = 0; i < ph.chains.length; i++) {
        const c = ph.chains[i];
        if (!ok(c[0])) continue;
        r -= c[1];
        if (r <= 0) {
          bk.last = c[0];
          bk.chain = G.bossData.chains[c[0]];
          bk.step = 0;
          this._start(e, bk.chain.steps[0].m, sys, p);
          return;
        }
      }
      let lastOk = -1;
      for (let i = 0; i < ph.moves.length; i++) if (ok(ph.moves[i][0])) lastOk = i;
      for (let i = 0; i < ph.moves.length; i++) {
        const m = ph.moves[i];
        if (!ok(m[0])) continue;
        r -= m[1];
        if (r <= 0 || i === lastOk) {
          bk.last = m[0];
          this._start(e, m[0], sys, p, true); // Einzelzug: darf der Todesangriff sein
          return;
        }
      }
    }

    // 0.7 WB1: Eröffnung (einmal je Phase) → fälliger Zusatzzug (gewichtet unter den fälligen, ausführbaren) → nächster Schritt der Reihe
    _nextCycle(e, sys, p) {
      const bk = e.bk, ph = bk.ph;
      if (ph.opener && !bk.opened) {
        bk.opened = true;
        if (this._can(e, ph.opener, sys, p)) { this._go(e, ph.opener, sys, p); return; }
      }
      let total = 0;
      for (let i = 0; i < ph.moves.length; i++) if (this._due(e, ph.moves[i][0], sys, p)) total += ph.moves[i][1];
      for (let i = 0; i < ph.chains.length; i++) if (this._due(e, ph.chains[i][0], sys, p)) total += ph.chains[i][1];
      if (total > 0) {
        let r = Math.random() * total;
        for (let pass = 0; pass < 2; pass++) {
          const list = pass ? ph.chains : ph.moves;
          for (let i = 0; i < list.length; i++) {
            const id = list[i][0];
            if (!this._due(e, id, sys, p)) continue;
            r -= list[i][1];
            if (r > 0) continue;
            const x = G.bossData.chains[id] || bk.mans[Math.min(bk.mans.length - 1, bk.phase)][id];
            bk.cdAt[x.cd || id] = this.clock + (x.every || 0);
            this._go(e, id, sys, p);
            return;
          }
        }
      }
      const n = ph.cycle.length;
      for (let k = 0; k < n; k++) {
        const id = ph.cycle[bk.cyc % n];
        bk.cyc++;
        if (this._can(e, id, sys, p)) { this._go(e, id, sys, p); return; }
      }
      bk.pause = 0.3; // nichts ausführbar: kurz weiterlaufen
    }

    // Manöver oder Kette (Id) jetzt ausführbar? (Handler-can des Manövers bzw. des ersten Kettenschritts)
    _can(e, id, sys, p) {
      const bk = e.bk;
      const c = G.bossData.chains[id];
      const m = bk.mans[Math.min(bk.mans.length - 1, bk.phase)][c ? c.steps[0].m : id];
      const S = G.bossScripts[bk.def.script];
      const H = m && (HANDLERS[m.kind] || (S && S.handlers && S.handlers[m.kind]));
      return !!H && (!H.can || H.can(e, m, this, sys, p));
    }

    // Zusatzzug fällig (Abklingzeit every, erster Einsatz first s nach Kampfbeginn) und ausführbar?
    _due(e, id, sys, p) {
      const bk = e.bk;
      const x = G.bossData.chains[id] || bk.mans[Math.min(bk.mans.length - 1, bk.phase)][id];
      if (!x) return false;
      const at = bk.cdAt[x.cd || id];
      const ready = at !== undefined ? this.clock >= at : this.clock - bk.t0 >= (x.first !== undefined ? x.first : x.every || 0);
      return ready && this._can(e, id, sys, p);
    }

    _go(e, id, sys, p) {
      const bk = e.bk;
      const c = G.bossData.chains[id];
      bk.last = id;
      if (c) {
        bk.chain = c;
        bk.step = 0;
        this._start(e, c.steps[0].m, sys, p);
      } else this._start(e, id, sys, p, true);
    }

    _start(e, id, sys, p, single) {
      const bk = e.bk;
      const pi = Math.min(bk.mans.length - 1, bk.phase);
      // Todesangriff (0.6.1): nur als Einzelzug, nur wenn keine Sperre greift – sonst dasselbe Manöver als normaler Treffer (ohne Todeszeichen)
      let lethal = false;
      if (single && bk.kill && bk.kill.move === id) { lethal = this._lethalOk(e, sys, p, bk.kill); if (!lethal && this.tFloor > 0) this.lethalStats.blocked++; }
      const m = lethal ? bk.kmans[pi] : bk.mans[pi][id];
      this.curLethal = lethal;
      bk.lethal = lethal;
      if (lethal) this.lethalUsed = false;
      const S = G.bossScripts[bk.def.script];
      const H = m && (HANDLERS[m.kind] || (S && S.handlers && S.handlers[m.kind]));
      const st = bk.st;
      st.t = 0; st.stage = 0; st.n = 0; st.kept = 0; st.hit = false; st.tag = null; st.w0 = st.w1 = -1; st.dmgDone = false; st.abort = false; st.recover = m ? m.recover || 0 : 0;
      if (!H || !H.start(e, st, m, this, sys, p)) { // geht gerade nicht (z. B. kein Platz) → kurz laufen
        this.curLethal = bk.lethal = false;
        bk.mode = 'walk';
        bk.pause = 0.4;
        bk.chain = null;
        return;
      }
      bk.man = m;
      bk.manId = id;
      bk.mode = 'man';
      bk.t = 0;
      if (lethal) {
        this.lethalAt = this.clock;
        this.lethalStats.started++;
        if (sys.audio) sys.audio.play(G.bossData.towerHits.kill.sound, 1);
      }
    }

    // Manöver fertig: in der Kette gapAfter, sonst Erholung (Fenster) und Pause
    _finish(e, sys, p) {
      const bk = e.bk;
      const st = bk.st;
      if (bk.man && bk.man.window) this.openWindow(e, bk.man.window.dur, bk.man.window.mult);
      if (bk.gd && !bk.gShown) this._shown(bk, st);
      this._land(e);
      e.state = 'boss';
      bk.man = null;
      bk.lethal = false;
      this.curLethal = false;
      if (bk.mode === 'stun') return; // B5 hat übernommen
      if (bk.chain && bk.step + 1 < bk.chain.steps.length && !st.abort) {
        bk.mode = 'gap';
        bk.t = 0;
        bk.dur = Math.max(G.bossData.rules.combo.minGap, bk.chain.steps[bk.step].gapAfter);
        return;
      }
      bk.chain = null;
      st.abort = false;
      this._rest(e, st.recover);
      bk.pause = bk.ph.pause;
    }

    // 0.7 WB8: Manöver zu Ende (auch Betäubung am Block) – war es der Hauptangriff der Phase bzw. sein Ersatz, oder die letzte Stufe
    // einer solchen Kette? Dann fällt der Phasenschutz weg.
    _shown(bk, st) {
      const g = bk.gd.main && bk.gd.main[bk.phase];
      if (!g || st.abort) return; // abgebrochen = nicht ganz gezeigt (code-pruefer); die Höchstdauer löst den Schutz trotzdem
      const chainDone = bk.chain && bk.step + 1 >= bk.chain.steps.length;
      for (let k = 0; k < g.length; k++) if (g[k] === bk.manId || (chainDone && g[k] === bk.last)) { bk.gShown = true; return; }
    }

    _land(e) {
      const bk = e.bk;
      if (!bk.air) return;
      bk.air = false;
      bk.burrow = false;
      bk.z = 0;
      const O = G.obstacles;
      if (O.active && O.overlaps(e.x, e.y, e.radius)) {
        O.freeSpot(e.x, e.y, e.radius, this._out);
        e.x = this._out.x;
        e.y = this._out.y;
      }
      e.prevX = e.x;
      e.prevY = e.y;
    }

    // Laufen im Wunschabstand (umläuft Hindernisse)
    _walk(e, dt, p, sys) {
      const bk = e.bk;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;
      bk.strafeT -= dt;
      if (bk.strafeT <= 0) { bk.strafeT = 1.5 + Math.random() * 2; bk.strafe = -bk.strafe; }
      let mx, my;
      const rg = bk.def.range;
      if (dist > rg[1]) { mx = nx; my = ny; } else if (dist < rg[0]) { mx = -nx; my = -ny; } else { mx = -ny * bk.strafe * 0.7; my = nx * bk.strafe * 0.7; }
      if (bk.def.turn && !e.guardOff) { // dreht nur langsam nach (Varkalon: umlaufen)
        const a = Math.atan2(dy, dx) - e.facing, d = Math.atan2(Math.sin(a), Math.cos(a)), q = bk.def.turn * dt;
        e.facing += clamp(d, -q, q);
      } else e.facing = Math.atan2(dy, dx);
      const O = G.obstacles;
      const spd = e.speed * (e.slowFactor || 1) * bk.speedMul * (bk.ph.speed || 1); // speedMul: Skript (T4 B1: schwimmt bei Flut, gestrandet bei Ebbe); ph.speed: Phase (0.7 WB1)
      if (O.active) {
        O.steer(e, mx, my, e.radius + 70, this._out, p.x, p.y);
        mx = this._out.x;
        my = this._out.y;
      }
      e.x += mx * spd * dt;
      e.y += my * spd * dt;
      e.moveWant = spd * dt;
      if (O.active) O.resolve(e);
    }

    // ---------- Warnungen (eigene, gezeichnet von renderWarn) ----------

    warn(shape, x, y, dur, style) {
      const R = G.bossData.rules.caps;
      if (this.nWarn >= R.warns) { this.stats.refused++; return null; }
      for (let i = 0; i < MAXW; i++) {
        const w = this.warns[i];
        if (w.on) continue;
        w.on = true; w.shape = shape; w.style = style || S_NORMAL; w.x = x; w.y = y;
        w.r = 0; w.ang = 0; w.len = 0; w.hw = 0; w.half = 0; w.lw = 0; w.t = 0; w.dur = dur; w.tag = 0; w.after = null; w.sight = false; w.run = 0; w.inward = false; w.death = this.curLethal;
        this.nWarn++;
        return w;
      }
      return null;
    }

    drop(w) {
      if (w && w.on) { w.on = false; this.nWarn--; }
    }

    _clearWarns() {
      for (let i = 0; i < MAXW; i++) this.warns[i].on = false;
      this.nWarn = 0;
    }

    _updateWarns(dt) {
      for (let i = 0; i < MAXW; i++) if (this.warns[i].on) this.warns[i].t += dt;
    }

    // ---------- Ringwellen (quake, T4 A2) ----------
    // Ring mit Warnform W_RING: delay s steht er als Warnung am Boss (Radius r0), danach läuft er mit speed px/s nach außen bis reach.
    // Trifft Spieler und Verbündete je einmal (Korridore der Warnform sind sicher).
    ring(e, x, y, delay, m, ang, reach) {
      let g = null;
      for (let i = 0; i < MAXR && !g; i++) if (!this.rings[i].on) g = this.rings[i];
      if (!g) { this.stats.refused++; return null; }
      const w = this.warn(W_RING, x, y, delay);
      if (!w) return null;
      const L = m.lanes;
      w.hw = m.band / 2; w.len = L ? L.count : 0; w.lw = L ? L.width / 2 : 0; w.half = L ? L.half * DEG : 0; w.ang = ang;
      w.r = e.radius + w.hw; w.tag = 7;
      g.on = true; g.t = 0; g.delay = delay; g.r0 = w.r; g.speed = m.speed;
      if (m.inward) { g.r0 = w.r = reach; g.speed = -m.speed; } // läuft von reach zur Mitte (Mortheos, Nachhall an der Mauer)
      g.reach = reach; g.dmg = this.damage(e, m.damage);
      g.w = w; g.hitP = false; g.id = ++this.ringSerial; g.man = m.id;
      return g;
    }

    _clearRings() {
      for (let i = 0; i < MAXR; i++) { this.rings[i].on = false; this.rings[i].w = null; }
    }

    _updateRings(dt, sys) {
      const edge = G.groundZoneData.zones.hitEdge;
      for (let i = 0; i < MAXR; i++) {
        const g = this.rings[i];
        if (!g.on) continue;
        g.t += dt;
        const w = g.w;
        if (!w || !w.on) { g.on = false; continue; }
        if (g.t < g.delay) continue;
        w.r = g.r0 + g.speed * (g.t - g.delay);
        if (g.speed < 0 ? w.r < w.hw : w.r - w.hw > g.reach) { this.drop(w); g.on = false; g.w = null; continue; }
        const p = sys.player;
        if (!g.hitP && !p.dead && BossKit.inWarn(w, p.x, p.y, p.radius * edge)) {
          g.hitP = true;
          const d = this.hitPlayer(p, g.dmg, g.man, w.death);
          if (this.byManeuver) this.byManeuver[g.man] = (this.byManeuver[g.man] || 0) + (d || g.dmg);
        }
        if (sys.allies) {
          const l = sys.allies.active;
          for (let j = l.length - 1; j >= 0; j--) {
            const a = l[j];
            if (a.ringHit !== g.id && BossKit.inWarn(w, a.x, a.y, a.radius * edge)) { a.ringHit = g.id; sys.allies.damageAlly(a, g.dmg, null); }
          }
        }
      }
    }

    // Liegt (x, y, r) in einer Warnfläche dieser Form?
    static inWarn(w, x, y, r) {
      const dx = x - w.x, dy = y - w.y;
      if (w.sight && BossKit.shaded(w, x, y)) return false; // N8: im Sicht-/Windschatten eines festen Hindernisses
      const Wl = G.obstacles.walls; // Dungeon (0.10 D2d): hinter einer Wand wirkt keine Warnfläche
      if (Wl && !Wl.sees(w.x, w.y, x, y, G.DungeonWalls.SIGHT_TOL)) return false;
      switch (w.shape) {
        case W_BAND: { // Welle: Band |u − len| ≤ hw quer über die Breite lw
          const c = Math.cos(w.ang), s = Math.sin(w.ang);
          const u = dx * c + dy * s, v = -dx * s + dy * c;
          return Math.abs(u - w.len) <= w.hw + r && Math.abs(v) <= w.lw + r;
        }
        case W_CIRCLE: return dx * dx + dy * dy <= (w.r + r) * (w.r + r);
        case W_RECT: case W_CHEV: {
          const c = Math.cos(w.ang), s = Math.sin(w.ang);
          const u = dx * c + dy * s, v = -dx * s + dy * c;
          return u >= -r && u <= w.len + r && Math.abs(v) <= w.hw + r;
        }
        case W_RING: { // Band |d − r| ≤ hw; Korridore (Streifen lw ∪ Keil half um len Achsen ab ang) sind sicher
          const d = Math.sqrt(dx * dx + dy * dy);
          if (Math.abs(d - w.r) > w.hw + r) return false;
          for (let k = 0; k < w.len; k++) {
            const a = w.ang + (k * TAU) / w.len;
            const c = Math.cos(a), s = Math.sin(a);
            const along = dx * c + dy * s;
            if (along <= 0) continue;
            const perp = Math.abs(-dx * s + dy * c);
            if (perp <= w.lw - r) return false;
            if (d > r && Math.atan2(perp, along) <= w.half - Math.asin(Math.min(1, r / d))) return false;
          }
          return true;
        }
        case W_SECTOR: {
          const d2 = dx * dx + dy * dy;
          if (d2 > (w.r + r) * (w.r + r)) return false;
          let a = Math.atan2(dy, dx) - w.ang;
          while (a > Math.PI) a -= TAU;
          while (a < -Math.PI) a += TAU;
          return Math.abs(a) <= w.half + (d2 > 1 ? Math.asin(Math.min(1, r / Math.sqrt(d2))) : Math.PI);
        }
      }
      return false;
    }

    // N8: Steht (x, y) im Schatten? Kegel/Blick (W_SECTOR): Sichtlinie von der Quelle (w.x, w.y) zum Punkt durch ein festes Hindernis
    // verdeckt. Welle (W_BAND): ein festes Hindernis liegt höchstens w.r px stromaufwärts. Nur feste Hindernisse (Gräben/Wasser nicht).
    static shaded(w, x, y) {
      const O = G.obstacles;
      if (!O.active) return false;
      if (w.shape === W_BAND) { const c = Math.cos(w.ang), s = Math.sin(w.ang); return O.shot(x, y, x - c * w.r, y - s * w.r) < 1; }
      return !O.sight(w.x, w.y, x, y);
    }

    // Verbündete meiden Warnflächen: Fluchtrichtung (Einheitsvektor) in out, true = in Gefahr. Auch Bodenzonen des Bosses.
    dangerAt(x, y, r, out) {
      const cr = this.cr;
      if (!this.boss && !cr.on) return false;
      const m = r + G.bossData.rules.ally.avoid;
      let ax = 0, ay = 0, hit = false;
      if (cr.on) { // gewarnte Randstücke (Zerfall): Flucht nach innen (Normale der Wand)
        for (let i = 0; i < cr.n; i++) {
          if (cr.state[i] !== CR_WARN) continue;
          const c = cr.sc.crumble[i];
          if (x < c.x0 - m || x > c.x1 + m || y < c.y0 - m || y > c.y1 + m) continue;
          ax += c.nx; ay += c.ny;
          hit = true;
        }
      }
      if (!this.boss) {
        if (!hit) return false;
        const l = Math.sqrt(ax * ax + ay * ay) || 1;
        out.x = ax / l;
        out.y = ay / l;
        return true;
      }
      for (let i = 0; i < MAXW; i++) {
        const w = this.warns[i];
        if (!w.on || w.shape === W_CHEV || !BossKit.inWarn(w, x, y, m)) continue;
        hit = true;
        let dx = x - w.x, dy = y - w.y;
        if (w.shape === W_RECT) { const c = Math.cos(w.ang), s = Math.sin(w.ang), v = -dx * s + dy * c; dx = -s * (v >= 0 ? 1 : -1); dy = c * (v >= 0 ? 1 : -1); }
        if (w.inward) { dx = -dx; dy = -dy; } // Kollaps von außen (T4 E1): Flucht zur Mitte
        const l = Math.sqrt(dx * dx + dy * dy) || 1;
        ax += dx / l; ay += dy / l;
      }
      const Z = this.sys && this.sys.zones;
      if (Z) {
        const l = Z.active;
        for (let i = 0; i < l.length; i++) {
          const z = l[i];
          if ((z.owner !== this.boss.serial && !z.tpl.danger) || !Z.contains(z, x, y, m)) continue; // danger: auch Wolken der Ableger (T4 B2b)
          Z._nearest(z, x, y);
          let dx = x - Z._pt.x, dy = y - Z._pt.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 1) { dx = x - z.x; dy = y - z.y; }
          const q = Math.sqrt(dx * dx + dy * dy) || 1;
          ax += dx / q; ay += dy / q;
          hit = true;
        }
      }
      if (!hit) return false;
      const l = Math.sqrt(ax * ax + ay * ay) || 1;
      out.x = ax / l;
      out.y = ay / l;
      return true;
    }

    // Schaden an Spieler und Verbündeten in einer Warnform (Verbündete × summons.hitMult in damageAlly)
    hitWarn(w, amount, id) {
      const sys = this.sys;
      const p = sys.player;
      const edge = G.groundZoneData.zones.hitEdge;
      let any = false;
      if (!p.dead && BossKit.inWarn(w, p.x, p.y, p.radius * edge)) {
        const d = this.hitPlayer(p, amount, id, w.death);
        if (this.byManeuver && id) this.byManeuver[id] = (this.byManeuver[id] || 0) + (d || amount);
        any = true;
        const M = id && G.bossData.maneuvers[id];
        if (M && M.gauge) this.gaugeAdd(M.gauge); // N9: Sofortzuschlag (z. B. Frostnova +20 % Kälte)
      }
      if (sys.allies) {
        const l = sys.allies.active;
        for (let i = l.length - 1; i >= 0; i--) if (BossKit.inWarn(w, l[i].x, l[i].y, l[i].radius * edge)) sys.allies.damageAlly(l[i], amount, null);
      }
      if (w.death) this.curLethal = false; // Todesangriff ausgelöst: spätere Warnungen (z. B. Nachschnappen) sind normale Treffer
      return any;
    }

    damage(e, mult) {
      return e.damage * mult * (e.markDealt || 1);
    }

    // ---------- B3 Gelände-Befehle ----------

    // Kennung → Definition: Markierung mit becomes (Raum-Szene) oder gemerkte Raum-Definition (Ausgangszustand)
    defFor(id) {
      const sys = this.sys || this.cr.sys; // Zerfall läuft auch ohne Boss
      const sc = sys && sys.roomScene ? sys.roomScene() : null;
      return (sc && sc.markDef(id)) || this.orig.get(id) || null;
    }

    static reach(d) {
      if (!d) return 0;
      if (d.shape === 'circle') return d.r;
      if (d.shape === 'rect') return Math.sqrt(d.w * d.w + d.h * d.h) / 2;
      let m = 0;
      for (let i = 0; i < d.pts.length; i += 2) m = Math.max(m, Math.sqrt(d.pts[i] * d.pts[i] + d.pts[i + 1] * d.pts[i + 1]));
      return m;
    }

    terrain(e, c) {
      const R = G.bossData.rules.terrain;
      let slot = null;
      for (let i = 0; i < MAXT && !slot; i++) if (!this.cmds[i].on) slot = this.cmds[i];
      if (!slot) { this.stats.refused++; return false; }
      slot.on = true;
      slot.c = c;
      slot.t = 0;
      slot.queued = false;
      slot.w = null;
      slot.warn = c.warn > 0 ? Math.max(R.minWarn, c.warn) : 0;
      if (slot.warn > 0 && !c.noWarn) { // Warnform größer als die Wirkform (noWarn: zeichnet der Aufrufer, z. B. Zerfall)
        const d = c.to ? this.defFor(c.to) : null;
        if (c.warnPad !== undefined && d && d.shape === 'rect') { // Streifen (T4 A2, z. B. Erdspalt): Rechteck + warnPad px je Seite, Achse längs
          const vert = d.h >= d.w;
          const len = (vert ? d.h : d.w) * R.warnGrow + 8, hw = (vert ? d.w : d.h) / 2 + c.warnPad;
          const w = this.warn(W_RECT, d.x - (vert ? 0 : len / 2), d.y - (vert ? len / 2 : 0), slot.warn);
          if (w) { w.ang = vert ? Math.PI / 2 : 0; w.len = len; w.hw = hw; w.tag = 8; }
          slot.w = w;
        } else {
          const eff = d ? BossKit.reach(d) : 0;
          const w = this.warn(W_CIRCLE, c.x, c.y, slot.warn);
          if (w) w.r = Math.max(c.warnR || 0, eff * R.warnGrow + 4);
          slot.w = w;
        }
      }
      return slot.w || true; // Warnform (für Abstandsregeln der Kombos) oder true
    }

    _cmdWarning() { // läuft noch eine angekündigte Geländeänderung (Warnung)?
      for (let i = 0; i < MAXT; i++) if (this.cmds[i].on && !this.cmds[i].queued) return true;
      return false;
    }

    _clearCmds(keepCrumble) { // keepCrumble: Zerfall der Ebene gehört nicht dem Boss (attach/detach)
      for (let i = 0; i < MAXT; i++) {
        const s = this.cmds[i];
        if (keepCrumble && s.on && s.c && s.c.noWarn && s.c.cmd === 'crumble') continue;
        if (s.on && s.c && s.c.cmd === 'crumble' && s.c.noWarn) this.cr.state[s.c.crumble] = CR_IDLE; // nie halb gewarnt stehen lassen
        s.on = false; s.c = null; s.w = null;
      }
    }

    // Phasenauftritt: angekündigte (noch nicht angewandte) Befehle verfallen; das Skript erfährt es über c.onCancel
    _cancelCmdWarns() {
      for (let i = 0; i < MAXT; i++) {
        const s = this.cmds[i];
        if (!s.on || s.queued || s.t >= s.warn || (s.c.cmd === 'crumble' && s.c.noWarn)) continue; // Zerfall der Ebene läuft weiter
        if (s.c.onCancel) s.c.onCancel(this.boss, s.c);
        s.on = false;
        s.c = null;
        s.w = null;
      }
    }

    _updateCmds(dt, e, sys) {
      this.applyCd -= dt;
      let pick = null;
      for (let i = 0; i < MAXT; i++) {
        const s = this.cmds[i];
        if (!s.on) continue;
        s.t += dt;
        if (s.t >= s.warn && !s.queued) { s.queued = true; this.drop(s.w); s.w = null; }
        if (s.queued && (!pick || s.t > pick.t)) pick = s; // ältester zuerst
      }
      const crumb = pick && pick.c.cmd === 'crumble' && pick.c.noWarn; // Zerfall der Ebene: bricht pünktlich (keine Sperre durch Boss-Befehle)
      if (!pick || (this.applyCd > 0 && !crumb)) return;
      if (!crumb) this.applyCd = G.bossData.rules.terrain.every;
      const c = pick.c;
      pick.on = false;
      pick.c = null;
      this._apply(e, c, sys);
    }

    _apply(e, c, sys) {
      const O = G.obstacles;
      if (!O.room) { if (c.onCancel) c.onCancel(e, c); return; } // Skripte geben ihre busy-Marken frei
      this.stats.terrain++;
      if (c.cmd === 'remove' || c.cmd === 'convert') {
        const k = O.indexOf(c.target);
        this._old = k >= 0 && c.cmd === 'convert' ? O.def[k] : null; // falls das Einsetzen scheitert: zurück (kein Loch im Gelände)
        if (k >= 0) O.remove(k);
      }
      if (c.cmd === 'crumble' && c.noWarn) { // Zerfall der Ebene (T4 A4): wer steht auf dem Stück? (vor dem Einsetzen – main.js schiebt danach heraus)
        const d = this.defFor(c.to), pc = this.cr.sc && this.cr.sc.crumble[c.crumble];
        let ok = false;
        if (d && pc && O.indexOf(c.to) < 0) {
          this._crumbleFlag(pc.pts, sys);
          ok = O.add(d) >= 0;
          if (ok) this._crumbleEject(c, sys);
          this._flag.length = 0;
        }
        if (ok) { if (c.onApply) c.onApply(e, c); }
        else if (this.cr.state[c.crumble] === CR_WARN) { this.cr.state[c.crumble] = CR_IDLE; this.cr.left++; } // nicht einsetzbar: Stück bleibt heil, später erneut
        return;
      }
      if (c.cmd === 'add' || c.cmd === 'convert' || c.cmd === 'crumble') {
        const d = this.defFor(c.to);
        if (d && O.indexOf(c.to) < 0) {
          // Wer steht in der neuen Wirkform? (vor dem Einsetzen merken – main.js schiebt danach schon heraus)
          const flag = this._flag;
          flag.length = 0;
          const rr = BossKit.reach(d);
          const p = sys.player;
          if (!p.dead && inReach(p, d, rr)) flag.push(p, p.x, p.y);
          if (sys.allies) { const A = sys.allies.active; for (let i = 0; i < A.length; i++) { const s = A[i]; if (inReach(s, d, rr)) flag.push(s, s.x, s.y); } }
          if (O.add(d) < 0) { if (this._old) O.add(this._old); this._old = null; if (c.onCancel) c.onCancel(e, c); return; }
          // Nie eine abgeschlossene Tasche (T5, „nie feststecken“): zuerst nahe Deckungsblöcke der Gegner zerbrechen; geht es ohne sie
          // nicht, bleibt das alte Gelände (wie ein gescheitertes Einsetzen)
          if (sys.clearPocket && !sys.clearPocket(d.x, d.y, rr)) {
            const k = O.indexOf(c.to);
            if (k >= 0) O.remove(k);
            if (this._old) O.add(this._old);
            this._old = null;
            this.stats.pockets++;
            flag.length = 0;
            if (c.onCancel) c.onCancel(e, c);
            return;
          }
          if (flag.length && c.eject !== false) this._eject(flag, c, sys);
        }
      }
      this._old = null;
      if (c.onApply) c.onApply(e, c);
    }

    // Auswurf per Flood-Fill: nächster freier Punkt der vom Startpunkt erreichbaren Fläche (nie in eine abgeschnittene Tasche)
    _eject(flag, c, sys) {
      const O = G.obstacles;
      const R = G.bossData.rules.terrain;
      O.reachFill(O.safeX, O.safeY, R.body, R.grid, 0);
      const out = this._out;
      for (let i = 0; i < flag.length; i += 3) {
        const b = flag[i];
        const ox = flag[i + 1], oy = flag[i + 2];
        const inside = O.overlaps(b.x, b.y, b.radius) || !O.reachHas(b.x, b.y);
        const moved = (b.x - ox) * (b.x - ox) + (b.y - oy) * (b.y - oy) > 1;
        if ((inside || moved) && O.reachNearest(ox, oy, b.radius, ox, oy, 0, 0, false, 0, out)) {
          const moved2 = Math.sqrt((out.x - ox) * (out.x - ox) + (out.y - oy) * (out.y - oy));
          if (moved2 > this.stats.ejectMax) this.stats.ejectMax = moved2;
          b.x = b.prevX = out.x;
          b.y = b.prevY = out.y;
          if (b.pushX !== undefined) b.pushX = b.pushY = 0;
        }
        this.stats.ejects++;
        if (c.loss > 0 && b === sys.player && b.hp > 1) b.hp = Math.max(1, b.hp - b.maxHp * c.loss); // crumble: nie tödlich
      }
      flag.length = 0;
    }

    // ---------- Zerfall (T4 A4): bröckelnde Kanten als Etagen-Modus ----------

    crumbleReset() {
      const cr = this.cr;
      this.crumbleStop();
      cr.sc = null;
      cr.sys = null;
      cr.n = 0;
      cr.state.fill(CR_IDLE);
    }

    // Ebenenbeginn (main.js onFloorStart): step = towerData-Zeitplan der Ebene, Stücke aus der Raum-Szene
    crumbleStart(sys, step, apart) {
      this.crumbleReset();
      const sc = sys && sys.roomScene ? sys.roomScene() : null;
      const list = sc && sc.crumble;
      if (!step || !list || !list.length) return false;
      const cr = this.cr;
      cr.on = true;
      cr.sys = sys;
      cr.sc = sc;
      cr.step = step;
      cr.apart = apart || 0;
      cr.n = Math.min(MAXC, list.length);
      BossKit.sched(cr, step.start, step.every, Math.min(step.n, cr.n)); // N11 Zeitplan
      return true;
    }

    // Ebene geschafft/verloren: Zerfall endet sofort; angekündigte Brüche verfallen, Gebrochenes bleibt bis zum Raumwechsel
    crumbleStop() {
      const cr = this.cr;
      if (!cr.on) return;
      cr.on = false;
      for (let i = 0; i < MAXT; i++) {
        const s = this.cmds[i];
        if (!s.on || !s.c || s.c.cmd !== 'crumble' || !s.c.noWarn) continue;
        cr.state[s.c.crumble] = CR_IDLE;
        s.on = false; s.c = null; s.w = null;
      }
    }

    // Takt (enemySystem.update, nach der Gegner-Bewegung): Zeitplan, Warnzeit, Fall, Ausweichen der Gegner
    crumbleTick(dt, sys) {
      const cr = this.cr;
      if (!cr.n) return;
      for (let i = 0; i < cr.n; i++) {
        const s = cr.state[i];
        if (s === CR_WARN) cr.st[i] += dt;
        else if (s === CR_FALLING) { cr.st[i] += dt; if (cr.st[i] >= CR_FALL) cr.state[i] = CR_GONE; }
      }
      if (!cr.on) return;
      if (!this.boss) this._updateCmds(dt, null, sys); // mit Boss (Ebene 95) ruft update() die Befehle
      if (BossKit.due(cr, dt) && this._crumbleIssue(sys)) BossKit.done(cr); // N11 Zeitplan
      this._crumbleAvoid(dt, sys);
    }

    // Nächste Brüche ankündigen: zufällig unter den heilen Stücken, nie unter einem festen Gegner, Paare ≥ apart px auseinander
    _crumbleIssue(sys) {
      const cr = this.cr, step = cr.step, L = cr.sc.crumble;
      const want = Math.min(step.together || 1, cr.left);
      let first = -1, got = 0;
      for (let k = 0; k < want; k++) {
        let pick = -1, seen = 0;
        for (let i = 0; i < cr.n; i++) {
          if (cr.state[i] !== CR_IDLE || this._crumbleFixedOn(L[i], sys)) continue;
          if (first >= 0) { const dx = L[i].cx - L[first].cx, dy = L[i].cy - L[first].cy; if (dx * dx + dy * dy < cr.apart * cr.apart) continue; }
          seen++;
          if (Math.random() * seen < 1) pick = i; // gleichverteilt (Reservoir)
        }
        if (pick < 0) break;
        const c = cr.cmds[pick];
        c.to = L[pick].id;
        c.warn = step.warn;
        c.loss = step.loss;
        if (!this.terrain(null, c)) break;
        cr.state[pick] = CR_WARN;
        cr.st[pick] = 0;
        cr.dur[pick] = step.warn;
        cr.left--;
        this.crStats.warned++;
        if (first < 0) first = pick;
        got++;
      }
      return got > 0;
    }

    _crumbleFixedOn(c, sys) { // steht ein fester Gegner (Geschütz, Totem …) auf dem Stück?
      const list = sys.pool.active;
      for (let i = 0; i < list.length; i++) {
        const e = list[i], d = e.def;
        if (!e.alive || !(d.fixed || d.turret || d.behavior === 'static')) continue;
        if (e.x > c.x0 - e.radius && e.x < c.x1 + e.radius && e.y > c.y0 - e.radius && e.y < c.y1 + e.radius) return true;
      }
      return false;
    }

    // Gegner meiden gewarnte Stücke: wer darauf steht, geht mit seinem Tempo nach innen (Bosse/feste Gegner ausgenommen)
    _crumbleAvoid(dt, sys) {
      const cr = this.cr;
      let any = false;
      for (let i = 0; i < cr.n; i++) if (cr.state[i] === CR_WARN) { any = true; break; }
      if (!any) return;
      const list = sys.pool.active, O = G.obstacles;
      for (let j = 0; j < list.length; j++) {
        const e = list[j], d = e.def;
        if (!e.alive || d.fixed || d.turret || d.behavior === 'static' || d.category === 'boss' || e === this.boss) continue;
        for (let i = 0; i < cr.n; i++) {
          if (cr.state[i] !== CR_WARN) continue;
          const c = cr.sc.crumble[i];
          if (e.x < c.x0 - e.radius || e.x > c.x1 + e.radius || e.y < c.y0 - e.radius || e.y > c.y1 + e.radius) continue;
          const v = (e.speed || 80) * dt;
          e.x += c.nx * v;
          e.y += c.ny * v;
          if (O.active) O.resolve(e, false);
        }
      }
    }

    // Bruch (onApply des Befehls): Zustand Fall, Splitter + Staub (gepoolte Teilchen, nicht bei „Weniger Effekte“)
    _crumbleFell(i) {
      const cr = this.cr;
      if (i < 0 || i >= cr.n || cr.state[i] !== CR_WARN) return;
      cr.state[i] = CR_FALLING;
      cr.st[i] = 0;
      this.crStats.fell++;
      const sys = cr.sys, c = cr.sc.crumble[i];
      if (sys && sys.particles && !(G.roomPainter && G.roomPainter.calm)) {
        const x = (c.x0 + c.x1) / 2 + c.nx * (c.x1 - c.x0) * 0.2, y = (c.y0 + c.y1) / 2 + c.ny * (c.y1 - c.y0) * 0.2;
        sys.particles.burst('debris', x, y, 4, CR_SHARD);
        sys.particles.burst('debris', x, y, 4, CR_DUST);
      }
    }

    // Wer steht auf dem Stück (halber Körper)? In _flag: Objekt, alter Platz, Art (0 Spieler, 1 Verbündeter/Begleiter, 2 Gegner, 3 Beute).
    // Wer nur mit dem Rand im Stück steht, schiebt main.js (obstacles.onChange) wie bei jedem neuen Gelände heraus.
    _crumbleFlag(P, sys) {
      const f = this._flag;
      f.length = 0;
      const p = sys.player;
      if (!p.dead && inPiece(P, p.x, p.y, p.radius * 0.5)) f.push(p, p.x, p.y, 0);
      if (sys.allies) { const A = sys.allies.active; for (let i = 0; i < A.length; i++) if (inPiece(P, A[i].x, A[i].y, A[i].radius * 0.5)) f.push(A[i], A[i].x, A[i].y, 1); }
      const cp = p.companion && p.companion.activeId ? p.companion.entity : null; // Begleiter (Haustier) des Spielers
      if (cp && inPiece(P, cp.x, cp.y, cp.radius * 0.5)) f.push(cp, cp.x, cp.y, 1);
      const E = sys.pool.active;
      for (let i = 0; i < E.length; i++) if (E[i].alive && inPiece(P, E[i].x, E[i].y, E[i].radius * 0.5)) f.push(E[i], E[i].x, E[i].y, 2);
      const L = sys.pickups && sys.pickups.pool.active;
      if (L) for (let i = 0; i < L.length; i++) if (inPiece(P, L[i].x, L[i].y, 12)) f.push(L[i], L[i].x, L[i].y, 3); // wie fitInto (Körper 12 px)
    }

    // Auswurf nach dem Bruch (das Stück ist schon Abgrund): vom alten Platz zum nächsten erreichbaren freien Punkt (Flood-Fill).
    // Spieler mit loss (nie tödlich, ein Wert), Verbündete/Begleiter und Gegner schadlos (sterben nie), Beute rutscht (Legendär/MIMO nie verloren).
    _crumbleEject(c, sys) {
      const O = G.obstacles;
      const R = G.bossData.rules.terrain;
      O.reachFill(O.safeX, O.safeY, R.body, R.grid, 0);
      const out = this._out, S = this.crStats, f = this._flag, p = sys.player;
      const mo = sys.abilities && sys.abilities.motion; // Rolle/Sprung: Ziel auf dem Stück → landet am nächsten erreichbaren Punkt
      if (mo && !p.dead && O.overlaps(mo.toX, mo.toY, p.radius * 0.5) && O.reachNearest(mo.toX, mo.toY, p.radius, mo.toX, mo.toY, 0, 0, false, 0, out)) { mo.toX = out.x; mo.toY = out.y; }
      for (let i = 0; i < f.length; i += 4) {
        const b = f[i], ox = f[i + 1], oy = f[i + 2], kind = f[i + 3];
        const r = kind === 3 ? 12 : b.radius;
        if (!O.reachNearest(ox, oy, r, ox, oy, 0, 0, false, 0, out)) { if (kind !== 3) continue; O.freeSpot(ox, oy, r, out); } // Beute nie im Abgrund
        b.x = out.x; b.y = out.y;
        if (kind === 3) { b.vx = b.vy = 0; S.loot++; continue; }
        b.prevX = out.x; b.prevY = out.y;
        if (kind === 2) { b.knockX = b.knockY = 0; b._obsX = b.x; b._obsY = b.y; S.enemies++; continue; } // kein Graben-Rücksetzen
        if (kind === 1) { S.allies++; continue; }
        if (b.pushX !== undefined) b.pushX = b.pushY = 0;
        const moved = Math.sqrt((out.x - ox) * (out.x - ox) + (out.y - oy) * (out.y - oy));
        if (moved > this.stats.ejectMax) this.stats.ejectMax = moved;
        if (mo && O.overlaps(mo.toX, mo.toY, p.radius * 0.5)) { mo.fromX = mo.toX = out.x; mo.fromY = mo.toY = out.y; } // ohne freies Ziel: bleibt am Auswurfpunkt
        if (c.loss > 0 && b.hp > 1) { const lost = Math.min(b.hp - 1, b.maxHp * c.loss); b.hp -= lost; S.loss += lost; } // nie tödlich
        S.ejects++;
        this.stats.ejects++;
      }
    }

    // ---------- Zeichnen ----------

    renderGround(ctx, time) {
      const cr = this.cr;
      if (cr.sc && cr.sys && cr.sys.roomScene() === cr.sc) { // Zerfall: Warnung, Fall, Bruchkante (auch nach Ebenenende bis zum Raumwechsel)
        for (let i = 0; i < cr.n; i++) if (cr.state[i]) cr.sc.crumbleDraw(ctx, i, cr.state[i], cr.st[i], cr.dur[i], time);
      }
      const e = this.boss;
      if (!e) return;
      const S = G.bossScripts[e.bk.def.script];
      if (S && S.renderGround) S.renderGround(ctx, e, this, time);
    }

    renderWarn(ctx, dense, time) {
      if (!this.boss) return;
      const kit = G.drawKit;
      for (let i = 0; i < MAXW; i++) {
        const w = this.warns[i];
        if (!w.on) continue;
        const k = Math.min(1, w.t / w.dur);
        switch (w.shape) {
          case W_CIRCLE:
            if (w.style === S_FOLLOW) { // Landeschatten folgt: gestrichelt, ruhig, schwache Füllung
              ctx.globalAlpha = 0.55;
              kit.warnCircle(ctx, w.x, w.y, w.r, 0.15, time, 1);
              ctx.globalAlpha = 1;
              ctx.setLineDash(DASH);
              ctx.strokeStyle = '#fff1e0';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(w.x, w.y, w.r - 6, 0, TAU);
              ctx.stroke();
              ctx.setLineDash(NODASH);
            } else {
              kit.warnCircle(ctx, w.x, w.y, w.r, k, time, dense);
              if (w.style === S_BUD) { // Saat-Knospe (WB2): wächst mit der Warnung, kurz vor dem Platzen öffnen sich Dornen
                const B = G.artStyle.bud, br = B.r * (0.55 + 0.45 * k);
                ctx.fillStyle = B.dark; ctx.beginPath(); ctx.arc(w.x, w.y, br + 2.5, 0, TAU); ctx.fill();
                ctx.fillStyle = B.fill; ctx.beginPath(); ctx.arc(w.x, w.y, br, 0, TAU); ctx.fill();
                ctx.strokeStyle = B.vein; ctx.lineWidth = 1.5; ctx.beginPath();
                for (let q = 0; q < 3; q++) { const a = q * 2.094 + 0.5; ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + Math.cos(a) * br * 0.8, w.y + Math.sin(a) * br * 0.8); }
                if (k > 0.7) for (let q = 0; q < 8; q++) { const a = q * 0.785, o = br + (k - 0.7) * 30; ctx.moveTo(w.x + Math.cos(a) * br, w.y + Math.sin(a) * br); ctx.lineTo(w.x + Math.cos(a) * o, w.y + Math.sin(a) * o); }
                ctx.stroke();
              }
              if (w.style === S_FROZEN) { // gefroren: dicker Innenrand + Ring von außen nach innen
                ctx.strokeStyle = '#fff1e0';
                ctx.lineWidth = 4;
                ctx.globalAlpha = 0.8;
                ctx.beginPath();
                ctx.arc(w.x, w.y, Math.max(4, w.r * (1 - ((w.t * 1.5) % 1))), 0, TAU);
                ctx.stroke();
                ctx.globalAlpha = 1;
              }
            }
            break;
          case W_RECT:
            if (w.after && w.after.on) { // Kette aus Streifen (Vrenn-Aalsturm): Fläche des vorigen Streifens aussparen → keine doppelte Füllung im Knick
              const a = w.after, c = Math.cos(a.ang), s = Math.sin(a.ang);
              ctx.save();
              ctx.beginPath();
              ctx.rect(w.x - w.len - w.hw - 50, w.y - w.len - w.hw - 50, (w.len + w.hw + 50) * 2, (w.len + w.hw + 50) * 2);
              ctx.moveTo(a.x - s * a.hw, a.y + c * a.hw);
              ctx.lineTo(a.x + c * a.len - s * a.hw, a.y + s * a.len + c * a.hw);
              ctx.lineTo(a.x + c * a.len + s * a.hw, a.y + s * a.len - c * a.hw);
              ctx.lineTo(a.x + s * a.hw, a.y - c * a.hw);
              ctx.closePath();
              ctx.clip('evenodd');
              kit.warnRect(ctx, w.x, w.y, w.ang, w.len, w.hw, k, time, dense);
              ctx.restore();
            } else kit.warnRect(ctx, w.x, w.y, w.ang, w.len, w.hw, k, time, dense);
            break;
          case W_RING:
            this._renderRing(ctx, w, k, time, dense);
            break;
          case W_SECTOR:
            if (w.style === S_GAZE) this._renderGaze(ctx, w, k, time);
            else kit.warnCone(ctx, w.x, w.y, w.ang, w.half, w.r, k, time, dense);
            if (w.sight) this._renderShade(ctx, w, time);
            break;
          case W_BAND:
            this._renderBand(ctx, w, k, time, dense);
            break;
          case W_CHEV: { // Flugrichtung: drei laufende Pfeilspitzen im Streifen (Überflug ≠ Ansturm)
            const c = Math.cos(w.ang), s = Math.sin(w.ang);
            ctx.strokeStyle = '#fff1e0';
            ctx.lineWidth = 4;
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            for (let j = 0; j < 3; j++) {
              const u = ((j / 3 + w.t * 0.5) % 1) * w.len;
              const px = w.x + c * u, py = w.y + s * u;
              const h = w.hw * 0.5;
              ctx.moveTo(px - c * 30 - s * h, py - s * 30 + c * h);
              ctx.lineTo(px, py);
              ctx.lineTo(px - c * 30 + s * h, py - s * 30 - c * h);
            }
            ctx.stroke();
            ctx.globalAlpha = 1;
            break;
          }
        }
      }
      const S = G.bossScripts[this.boss.bk.def.script];
      if (S && S.renderOver) S.renderOver(ctx, this.boss, this, time); // Wirkung über ihrer Warnfläche (0.7 WB7 Prismastrahl)
      this._renderGauge(ctx); // N9: Pegel an der Figur
    }
  }
  // ---------- 0.6.1: Warnungen ganz oben + Zeichen des Todesangriffs ----------
  // Pfad der Warnform w, um grow px nach außen (grow < 0 = nach innen); scale (0–1) verkleinert die Form zum Ursprung hin (Fortschritt)
  BossKit.prototype._warnPath = function (ctx, w, grow, scale) {
    ctx.beginPath();
    switch (w.shape) {
      case W_CIRCLE: ctx.arc(w.x, w.y, Math.max(1, w.r * scale + grow), 0, TAU); return true;
      case W_RING: {
        const ro = w.r + w.hw * scale + grow, ri = Math.max(1, w.r - w.hw * scale - grow);
        ctx.arc(w.x, w.y, ro, 0, TAU); ctx.moveTo(w.x + ri, w.y); ctx.arc(w.x, w.y, ri, 0, TAU, true); return true;
      }
      case W_SECTOR: {
        const r = Math.max(1, w.r * scale + grow);
        if (w.half < Math.PI) ctx.moveTo(w.x, w.y); ctx.arc(w.x, w.y, r, w.ang - w.half, w.ang + w.half); ctx.closePath(); return true;
      }
      case W_RECT: case W_BAND: {
        const c = Math.cos(w.ang), sn = Math.sin(w.ang);
        let u0 = -grow, u1 = w.len * scale + grow, hv = (w.shape === W_BAND ? w.lw : w.hw) + grow;
        if (w.shape === W_BAND) { u0 = w.len - w.hw - grow; u1 = w.len + w.hw + grow; }
        ctx.moveTo(w.x + c * u0 + sn * hv, w.y + sn * u0 - c * hv);
        ctx.lineTo(w.x + c * u1 + sn * hv, w.y + sn * u1 - c * hv);
        ctx.lineTo(w.x + c * u1 - sn * hv, w.y + sn * u1 + c * hv);
        ctx.lineTo(w.x + c * u0 - sn * hv, w.y + sn * u0 + c * hv);
        ctx.closePath(); return true;
      }
    }
    return false;
  };
  // Mittelpunkt für den Schädel (in this._out)
  BossKit.prototype._warnMid = function (w) {
    const o = this._out;
    o.x = w.x; o.y = w.y;
    if (w.shape === W_RECT) { o.x += Math.cos(w.ang) * w.len * 0.5; o.y += Math.sin(w.ang) * w.len * 0.5; }
    else if (w.shape === W_SECTOR) { o.x += Math.cos(w.ang) * w.r * 0.5; o.y += Math.sin(w.ang) * w.r * 0.5; }
    else if (w.shape === W_RING) { o.y -= w.r; }
    return o;
  };
  // Schädel (Form statt Farbe): heller Kopf mit dunkler Kontur, zwei dunkle Augen, Zähne
  BossKit.prototype._skull = function (ctx, x, y, s, D) {
    ctx.fillStyle = D.light; ctx.strokeStyle = D.dark; ctx.lineWidth = Math.max(2, s * 0.18);
    ctx.beginPath(); ctx.arc(x, y - s * 0.15, s, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(x + s * 0.55, y + s * 0.95); ctx.lineTo(x - s * 0.55, y + s * 0.95); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = D.dark;
    ctx.beginPath(); ctx.arc(x - s * 0.4, y - s * 0.15, s * 0.28, 0, TAU); ctx.arc(x + s * 0.4, y - s * 0.15, s * 0.28, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.2); ctx.lineTo(x - s * 0.14, y + s * 0.45); ctx.lineTo(x + s * 0.14, y + s * 0.45); ctx.closePath(); ctx.fill();
    ctx.lineWidth = Math.max(1.5, s * 0.1);
    ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(x + i * s * 0.22, y + s * 0.62); ctx.lineTo(x + i * s * 0.22, y + s * 0.95); } ctx.stroke();
  };
  // Todesangriff: Schleier, Fortschritt (helle Fläche von innen), schwarz-weißer Warnstreifen als Rand, Schädel
  BossKit.prototype._renderDeath = function (ctx, w, k, time) {
    const D = G.artStyle.warn.death;
    if (!this._warnPath(ctx, w, 0, 1)) return;
    ctx.fillStyle = D.veil; ctx.fill(w.shape === W_RING ? 'evenodd' : 'nonzero');
    if (this._warnPath(ctx, w, 0, Math.max(0.02, k))) { // Fortschritt: helle Fläche + helle Kante mit dunklem Saum (art-director 0.6.1)
      ctx.globalAlpha = D.fillAlpha; ctx.fillStyle = D.fill; ctx.fill(w.shape === W_RING ? 'evenodd' : 'nonzero'); ctx.globalAlpha = 1;
      ctx.lineWidth = D.progWidth + 2; ctx.strokeStyle = D.dark; ctx.stroke(); ctx.lineWidth = D.progWidth; ctx.strokeStyle = D.light; ctx.stroke();
    }
    this._warnPath(ctx, w, 0, 1);
    ctx.lineJoin = 'round';
    ctx.lineWidth = D.width; ctx.strokeStyle = D.dark; ctx.stroke();
    ctx.setLineDash(D.dash); ctx.lineDashOffset = -time * D.speed; ctx.lineWidth = D.width - 2; ctx.strokeStyle = D.light; ctx.stroke();
    ctx.setLineDash(NODASH); ctx.lineDashOffset = 0;
    const m = this._warnMid(w);
    const pulse = 1 + 0.12 * Math.sin(time * TAU * D.skullHz);
    const size = Math.min(D.skullMax, Math.max(D.skull, (w.r || w.len || 0) * D.skullScale)); // wächst mit der Fläche
    const p = this.sys && this.sys.player, dx = p ? p.x - m.x : 1e9, dy = p ? p.y - m.y : 0;
    if (dx * dx + dy * dy < size * size * 4) ctx.globalAlpha = D.skullUnder; // Figur darunter bleibt sichtbar
    this._skull(ctx, m.x, m.y, size * pulse, D);
    ctx.globalAlpha = 1;
  };
  // Ganz oben (main.js nach Partikeln/Schadenszahlen): Kontur jeder Boss-Warnung und der Bodenzonen-Warnungen des Bosses, Todesangriff voll
  BossKit.prototype.renderTop = function (ctx, time) {
    if (!this.boss) return;
    const T = G.artStyle.warn.top;
    for (let i = 0; i < MAXW; i++) {
      const w = this.warns[i];
      if (!w.on || w.shape === W_CHEV || w.style === S_GAZE || w.style === S_FOLLOW && !w.death) continue;
      if (w.death) { this._renderDeath(ctx, w, Math.min(1, w.t / w.dur), time); continue; }
      if (!this._warnPath(ctx, w, 0, 1)) continue;
      ctx.globalAlpha = T.alpha; ctx.lineWidth = T.width; ctx.strokeStyle = T.color; ctx.stroke();
      if (this._warnPath(ctx, w, -T.width * 1.5, 1)) { ctx.globalAlpha = T.innerAlpha; ctx.lineWidth = 1; ctx.strokeStyle = T.inner; ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    const Z = this.sys && this.sys.zones;
    if (!Z) return;
    const l = Z.active, serial = this.boss.serial;
    ctx.globalAlpha = T.alpha; ctx.lineWidth = T.width; ctx.strokeStyle = T.color;
    for (let i = 0; i < l.length; i++) {
      const z = l[i];
      if (z.owner !== serial || z.time >= z.warn || z.motion) continue;
      ctx.beginPath();
      if (z.shape === 0) ctx.arc(z.x, z.y, z.r, 0, TAU);
      else { // Linie mit runden Enden (Kapsel)
        const a = Math.atan2(z.y2 - z.y, z.x2 - z.x);
        ctx.arc(z.x, z.y, z.r, a + Math.PI / 2, a - Math.PI / 2);
        ctx.arc(z.x2, z.y2, z.r, a - Math.PI / 2, a + Math.PI / 2);
        ctx.closePath();
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  // Ringband (W_RING): Bandstücke zwischen den Korridoren in der Warnform, Korridore „sicher“ (#5ee08a, art-director T4 A2)
  BossKit.prototype._ringPath = function (ctx, w, grow) {
    const ro = w.r + w.hw - grow, ri = Math.max(1, w.r - w.hw + grow);
    ctx.beginPath();
    if (!w.len) { ctx.arc(w.x, w.y, ro, 0, TAU); ctx.moveTo(w.x + ri, w.y); ctx.arc(w.x, w.y, ri, 0, TAU, true); return; }
    const gap = Math.max(w.half, Math.asin(Math.min(1, w.lw / Math.max(1, w.r)))) + grow / Math.max(20, w.r);
    for (let k = 0; k < w.len; k++) {
      const a0 = w.ang + (k * TAU) / w.len + gap, a1 = w.ang + ((k + 1) * TAU) / w.len - gap;
      if (a1 <= a0) continue;
      ctx.moveTo(w.x + Math.cos(a0) * ro, w.y + Math.sin(a0) * ro);
      ctx.arc(w.x, w.y, ro, a0, a1);
      ctx.arc(w.x, w.y, ri, a1, a0, true);
      ctx.closePath();
    }
  };
  BossKit.prototype._renderRing = function (ctx, w, k, time, dense) {
    const kit = G.drawKit;
    if (w.inward) { // Kollaps (T4 E1): nur der nächste Ring in voller Warnform, spätere als gestrichelte Kontur
      for (let i = 0; i < MAXW; i++) { const o = this.warns[i]; if (o.on && o.inward && o.dur - o.t < w.dur - w.t - 0.01) { ctx.setLineDash(DASH); ctx.globalAlpha = 0.55; ctx.lineWidth = 2.5; ctx.strokeStyle = '#ff823c'; ctx.beginPath(); ctx.arc(w.x, w.y, w.r - w.hw, 0, TAU); ctx.stroke(); ctx.setLineDash(NODASH); ctx.globalAlpha = 1; return; } }
    }
    const inset = G.artStyle.warn.innerInset;
    this._ringPath(ctx, w, 0);
    kit.warnFill(ctx, k, dense, !w.len);
    kit.warnEdge(ctx, k, dense);
    this._ringPath(ctx, w, inset);
    kit.warnInner(ctx, time, dense);
    if (!w.len) return;
    // Korridore: grün, heller Rand, Pfeil nach außen
    const ro = w.r + w.hw, ri = Math.max(1, w.r - w.hw);
    const gap = Math.max(w.half, Math.asin(Math.min(1, w.lw / Math.max(1, w.r))));
    ctx.beginPath();
    for (let j = 0; j < w.len; j++) {
      const a = w.ang + (j * TAU) / w.len;
      ctx.moveTo(w.x + Math.cos(a - gap) * ro, w.y + Math.sin(a - gap) * ro);
      ctx.arc(w.x, w.y, ro, a - gap, a + gap);
      ctx.arc(w.x, w.y, ri, a + gap, a - gap, true);
      ctx.closePath();
    }
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#5ee08a';
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = '#dcffe9';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    for (let j = 0; j < w.len; j++) {
      const a = w.ang + (j * TAU) / w.len, c = Math.cos(a), s = Math.sin(a);
      const px = w.x + c * w.r, py = w.y + s * w.r;
      ctx.moveTo(px - c * 12 - s * 9, py - s * 12 + c * 9); ctx.lineTo(px + c * 6, py + s * 6); ctx.lineTo(px - c * 12 + s * 9, py - s * 12 - c * 9);
    }
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  // ---------- N8 Zeichnung (T4 B1, art-director): Blick kühl gestrichelt, Welle, Windschatten hell ----------
  const GAZE_DASH = [6, 6];
  const SHADE_FILL = '#cfeee8', SHADE_EDGE = '#9fe8d0';
  // Windschatten als Vierecke in this.shade (je 8 Werte), etwas kleiner als der echte Schatten (wer im hellen Feld steht, ist sicher).
  // Feste Hindernisse (Maske SHOT): Kreis mit a, Rechteck/Polygon mit 0,7 × kleinerer Halbachse als sicherem Kern.
  BossKit.prototype._shadows = function (w) {
    const O = G.obstacles, Ob = G.Obstacles, S = this.shade;
    if (!O.active) return 0;
    let n = 0;
    const band = w.shape === W_BAND;
    const c = Math.cos(w.ang), s = Math.sin(w.ang);
    for (let k = 0; k < O.count && n < SHADE_MAX; k++) {
      if (!O.alive[k] || !(O.mask[k] & Ob.SHOT)) continue;
      const circle = O.kind[k] === Ob.CIRCLE;
      const R = circle ? O.a[k] : Math.min(O.a[k], O.b[k]) * 0.7;
      if (R < 20) continue;
      const ox = O.cx[k] - w.x, oy = O.cy[k] - w.y;
      const o = 8 * n;
      if (band) {
        const u0 = ox * c + oy * s, v0 = -ox * s + oy * c;
        if (Math.abs(v0) > w.lw + R || u0 < -R || u0 > w.run) continue;
        const ext = circle ? R : O.a[k] * Math.abs(c) + O.b[k] * Math.abs(s); // Rückseite des Hindernisses
        const ua = u0 + ext, ub = u0 + Math.max(ext + 20, w.r * 0.92), hv = R * 0.8;
        S[o] = w.x + c * ua - s * (v0 - hv); S[o + 1] = w.y + s * ua + c * (v0 - hv);
        S[o + 2] = w.x + c * ub - s * (v0 - hv); S[o + 3] = w.y + s * ub + c * (v0 - hv);
        S[o + 4] = w.x + c * ub - s * (v0 + hv); S[o + 5] = w.y + s * ub + c * (v0 + hv);
        S[o + 6] = w.x + c * ua - s * (v0 + hv); S[o + 7] = w.y + s * ua + c * (v0 + hv);
      } else {
        const d = Math.sqrt(ox * ox + oy * oy);
        if (d < R + 10 || d - R > w.r) continue;
        const th = Math.atan2(oy, ox);
        let da = th - w.ang;
        while (da > Math.PI) da -= TAU;
        while (da < -Math.PI) da += TAU;
        const b = Math.asin(Math.min(1, (R * 0.85) / d));
        if (Math.abs(da) > w.half + b) continue;
        const r0 = d + (circle ? R : Math.max(O.a[k], O.b[k])), r1 = w.r;
        if (r1 <= r0) continue;
        const c0 = Math.cos(th - b), s0 = Math.sin(th - b), c1 = Math.cos(th + b), s1 = Math.sin(th + b);
        S[o] = w.x + c0 * r0; S[o + 1] = w.y + s0 * r0;
        S[o + 2] = w.x + c0 * r1; S[o + 3] = w.y + s0 * r1;
        S[o + 4] = w.x + c1 * r1; S[o + 5] = w.y + s1 * r1;
        S[o + 6] = w.x + c1 * r0; S[o + 7] = w.y + s1 * r0;
      }
      n++;
    }
    return n;
  };
  BossKit.prototype._renderShade = function (ctx, w, time) {
    const n = this._shadows(w), S = this.shade;
    if (!n) return;
    ctx.save();
    if (w.shape === W_SECTOR) { // nur im Kegel
      ctx.beginPath(); if (w.half < Math.PI) ctx.moveTo(w.x, w.y); ctx.arc(w.x, w.y, w.r, w.ang - w.half, w.ang + w.half); ctx.closePath(); ctx.clip();
    }
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const o = 8 * i; ctx.moveTo(S[o], S[o + 1]); ctx.lineTo(S[o + 2], S[o + 3]); ctx.lineTo(S[o + 4], S[o + 5]); ctx.lineTo(S[o + 6], S[o + 7]); ctx.closePath(); }
    ctx.globalAlpha = 0.35 + 0.05 * Math.sin(time * 3); // heller als Blickkegel und Warnband (Graustufenprobe T4 B1)
    ctx.fillStyle = SHADE_FILL;
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.setLineDash(GAZE_DASH);
    ctx.lineDashOffset = -time * 12;
    ctx.strokeStyle = SHADE_EDGE;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.setLineDash(NODASH);
    ctx.lineDashOffset = 0;
    ctx.restore();
  };
  // Blick (S_GAZE): kühles Steingrau, dunkle Kontur, gestrichelter heller Rand, feine Körnung – nie Orange (kein Schaden)
  BossKit.prototype._renderGaze = function (ctx, w, k, time) {
    ctx.beginPath(); if (w.half < Math.PI) ctx.moveTo(w.x, w.y); ctx.arc(w.x, w.y, w.r, w.ang - w.half, w.ang + w.half); ctx.closePath();
    ctx.globalAlpha = 0.12 + 0.18 * k;
    ctx.fillStyle = '#9aa8b8';
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 5; ctx.strokeStyle = '#0e1620'; ctx.stroke();
    ctx.setLineDash(GAZE_DASH);
    ctx.lineDashOffset = -time * 10;
    ctx.lineWidth = 2; ctx.strokeStyle = '#d8e0ea'; ctx.stroke();
    ctx.setLineDash(NODASH);
    ctx.lineDashOffset = 0;
    ctx.fillStyle = '#d8e0ea'; // Staubkörnung (feste Stellen, wandern langsam nach außen)
    ctx.globalAlpha = 0.35 * k + 0.1;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = w.ang + (((i * 0.618) % 1) * 2 - 1) * w.half * 0.9, rr = w.r * ((i * 0.37 + time * 0.15) % 1);
      const px = w.x + Math.cos(a) * rr, py = w.y + Math.sin(a) * rr;
      ctx.moveTo(px + 2, py); ctx.arc(px, py, 2, 0, TAU);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  };
  // Welle (W_BAND): in der Warnung die ganze überstrichene Fläche (Schaden = Orange) mit hellen Windschatten; danach die Wasserwand
  BossKit.prototype._renderBand = function (ctx, w, k, time, dense) {
    const kit = G.drawKit;
    const c = Math.cos(w.ang), s = Math.sin(w.ang);
    if (w.t < w.dur) {
      kit.warnRect(ctx, w.x, w.y, w.ang, w.run, w.lw, k, time, dense);
      // Pfeile in Laufrichtung an der Startkante
      ctx.strokeStyle = '#fff1e0'; ctx.lineWidth = 4; ctx.globalAlpha = 0.6;
      ctx.beginPath();
      for (let j = -3; j <= 3; j++) {
        const v = (j / 3.5) * w.lw, u = 60 + ((w.t * 80) % 60);
        const px = w.x + c * u - s * v, py = w.y + s * u + c * v;
        ctx.moveTo(px - c * 26 - s * 16, py - s * 26 + c * 16); ctx.lineTo(px, py); ctx.lineTo(px - c * 26 + s * 16, py - s * 26 - c * 16);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      const u0 = w.len - w.hw;
      ctx.save();
      ctx.translate(w.x, w.y); ctx.rotate(w.ang);
      ctx.globalAlpha = 0.55; ctx.fillStyle = '#2f7f86'; ctx.fillRect(u0, -w.lw, 2 * w.hw, 2 * w.lw);
      ctx.globalAlpha = 0.9; ctx.strokeStyle = '#0b161c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(w.len + w.hw, -w.lw); ctx.lineTo(w.len + w.hw, w.lw); ctx.stroke();
      ctx.strokeStyle = '#f4fffb'; ctx.lineWidth = 3; // Schaumkamm an der Vorderkante
      ctx.beginPath();
      for (let v = -w.lw; v <= w.lw; v += 40) { const q = w.len + w.hw - 6 + 6 * Math.sin(v * 0.05 + time * 8); if (v === -w.lw) ctx.moveTo(q, v); else ctx.lineTo(q, v); }
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    if (w.sight) this._renderShade(ctx, w, time);
  };
  // N9: Pegel an der Figur – Bogen um die Füße (Stein grau / Reif eisblau), nie Betäubungs-Sterne
  BossKit.prototype._renderGauge = function (ctx) {
    const g = this.gauge, sys = this.sys;
    if (!g.on || g.v <= 0.01 || !sys || !g.def) return;
    const p = sys.player;
    const col = g.def.look === 'frost' ? '#cfe6f5' : '#cfd6de';
    const r = p.radius + 11;
    ctx.lineWidth = 8; ctx.strokeStyle = '#0e1620'; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.globalAlpha = 0.95;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * g.v); ctx.stroke();
    if (g.v > 0.3) { // Risse (Stein) bzw. Kristalle (Reif) am Ring
      ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8;
      ctx.beginPath();
      const m = Math.round(g.v * 8);
      for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + (i + 0.5) * (TAU / 8); const x0 = p.x + Math.cos(a) * (r - 4), y0 = p.y + Math.sin(a) * (r - 4); ctx.moveTo(x0, y0); ctx.lineTo(p.x + Math.cos(a + 0.12) * (r + 7), p.y + Math.sin(a + 0.12) * (r + 7)); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  const DASH = [12, 10];
  const NODASH = [];

  // ---------- Manöver-Arten (gemeinsam für alle Bosse) ----------
  // start(e, st, m, kit, sys, p) → false = jetzt nicht möglich; update(...) → true = fertig; cancel(...) optional (Phasenauftritt)

  const O_ = () => G.obstacles;

  // Salve at 'ring' (T4 B1 Zapfenkranz): Kreis 0 auf dem Spieler, ring.count Kreise auf ring.radius rundum (zufällig gedreht). Der Gürtel
  // zwischen Mitte und Ring ist frei (radius − 2·r ≥ Körperdurchmesser). Gesetzt wird nur, wenn ringEscapes ≥ 2 Auswege in Richtungen
  // ≥ 90° auseinander findet (feste Hindernisse, Wand, Thron, Eisblöcke, stehende Zapfen zählen); sonst Ring gedreht, dann nur die Mitte,
  // sonst gar nicht (Manöver entfällt). Ausweg = auf freier Strecke in fair.speed · (windup − fair.react) aus allen Kreisen heraus.
  const ESC_DIRS = 16;
  function ringEscapes(P, n, r, p, W, budget) {
    const O = O_(), pr = p.radius;
    let mask = 0;
    for (let k = 0; k < ESC_DIRS; k++) {
      const a = (k / ESC_DIRS) * TAU, c = Math.cos(a), s = Math.sin(a);
      let ok = false;
      for (let d = 8; d <= budget; d += 8) {
        const x = p.x + c * d, y = p.y + s * d;
        if (x < pr || y < pr || x > W.width - pr || y > W.height - pr) break;
        if (O.active && O.overlaps(x, y, pr)) break;
        let inside = false;
        for (let i = 0; i < n && !inside; i++) { const dx = x - P[2 * i], dy = y - P[2 * i + 1], rr = r + pr; inside = dx * dx + dy * dy < rr * rr; }
        if (!inside) { ok = true; break; }
      }
      if (ok) mask |= 1 << k;
    }
    if (!mask) return 0;
    for (let a = 0; a < ESC_DIRS; a++) { // zwei Auswege ≥ 90° auseinander?
      if (!(mask & (1 << a))) continue;
      for (let b = a + ESC_DIRS / 4; b <= a + (3 * ESC_DIRS) / 4; b++) if (mask & (1 << (b % ESC_DIRS))) return 2;
    }
    return 1;
  }
  BossKit.ringEscapes = ringEscapes;
  function ringSpots(m, p, sys, P) {
    const W = sys.world, F = G.bossData.rules.fair, R0 = m.ring.radius, k0 = m.count - 1;
    const budget = F.speed * (m.windup - F.react), rot0 = Math.random() * TAU;
    for (let t = 0; t < 4; t++) {
      P[0] = p.x; P[1] = p.y;
      let n = 1;
      const rot = rot0 + t * (TAU / Math.max(1, k0)) / 4;
      for (let k = 0; k < k0 && n < 16; k++) {
        const a = rot + (k / k0) * TAU, x = p.x + Math.cos(a) * R0, y = p.y + Math.sin(a) * R0;
        if (x < 40 || y < 40 || x > W.width - 40 || y > W.height - 40) continue;
        P[2 * n] = x; P[2 * n + 1] = y; n++;
      }
      if (ringEscapes(P, n, m.r, p, W, budget) >= 2) return n;
    }
    P[0] = p.x; P[1] = p.y;
    return ringEscapes(P, 1, m.r, p, W, budget) >= 2 ? 1 : 0;
  }
  BossKit.ringSpots = ringSpots; // Prüfhaken (tests/tower.test.html)

  // Strecke von (x, y) in Richtung ang bis zum ersten Hindernis/Rand (Körperradius r) → Länge
  function rayLength(x, y, ang, r, max, W, need) { // need: Hindernis-Maske (Standard Laufen; SHOT = nur feste, über Wasser hinweg)
    const c = Math.cos(ang), s = Math.sin(ang);
    let len = max;
    // Raumgrenze
    if (c > 1e-6) len = Math.min(len, (W.width - r - x) / c); else if (c < -1e-6) len = Math.min(len, (r - x) / c);
    if (s > 1e-6) len = Math.min(len, (W.height - r - y) / s); else if (s < -1e-6) len = Math.min(len, (r - y) / s);
    len = Math.max(0, len);
    const O = O_();
    let hitK = -1;
    if (O.active && len > 0) {
      const f = O.segment(x, y, x + c * len, y + s * len, r, need);
      if (f < 1) { len *= f; hitK = O.hitIndex; }
    }
    rayLength.hit = hitK;
    return len;
  }
  rayLength.hit = -1;

  const HANDLERS = {
    // Glutfächer: Linien vom Boss zum Ziel, danach je Linie ein Geschoss
    fan: {
      start(e, st, m, kit, sys, p) {
        st.ang = Math.atan2(p.y - e.y, p.x - e.x);
        e.facing = st.ang;
        const n = m.lines;
        for (let i = 0; i < n; i++) {
          const a = st.ang + (n > 1 ? (i / (n - 1) - 0.5) * m.spread * DEG : 0);
          const w = kit.warn(W_RECT, e.x, e.y, m.windup);
          if (!w) continue;
          w.ang = a; w.len = m.length; w.hw = m.width / 2; w.tag = 1;
        }
        return true;
      },
      update(e, st, m, dt, kit, sys) {
        st.t += dt;
        e.facing = st.ang;
        e.bk.glow = clamp((st.t - (m.windup - m.glow)) / m.glow, 0, 1);
        if (st.t < m.windup) return false;
        const n = m.lines;
        for (let i = 0; i < n; i++) {
          const a = st.ang + (n > 1 ? (i / (n - 1) - 0.5) * m.spread * DEG : 0);
          sys.spawnHostile(e.x + Math.cos(a) * e.radius, e.y + Math.sin(a) * e.radius, a, m.projectile, kit.damage(e, m.damage), null);
        }
        for (let i = 0; i < MAXW; i++) if (kit.warns[i].on && kit.warns[i].tag === 1) kit.drop(kit.warns[i]);
        if (sys.audio) sys.audio.play('bossAppear', 0.3);
        return true;
      },
      cancel() {},
    },

    // Ansturm: Streifen bis zum ersten Hindernis/Wand; Prall am Block → B5 (Betäubung + Fenster), an der Wand kurze Erholung
    charge: {
      start(e, st, m, kit, sys, p) {
        st.ang = Math.atan2(p.y - e.y, p.x - e.x);
        if (m.lean) { // leichte Vorliebe für einen Block nahe der Linie (Skript entscheidet, Spieler bleibt im Streifen)
          const S = G.bossScripts[e.bk.def.script];
          if (S && S.aimCharge) st.ang = S.aimCharge(e, st.ang, m, p);
        }
        e.facing = st.ang;
        st.len = rayLength(e.x, e.y, st.ang, e.radius * 0.6, 2400, sys.world, m.over ? G.Obstacles.SHOT : 0);
        if (m.dive) { e.bk.air = true; e.bk.burrow = true; } // abgetaucht (T4 B1 Tauchangriff): nur Zeichnung + Luft-Faktor, über Wasser
        const k = rayLength.hit;
        st.tag = k >= 0 ? O_().tag[k] : null;
        st.ax = e.x; st.ay = e.y;
        st.far = 0; st.stall = 0;
        const w = kit.warn(W_RECT, e.x, e.y, m.windup);
        if (w) { w.ang = st.ang; w.len = st.len + e.radius; w.hw = m.width / 2; w.tag = 2; }
        st.w0 = w ? kit.warns.indexOf(w) : -1;
        return true;
      },
      update(e, st, m, dt, kit, sys, p) {
        st.t += dt;
        if (st.stage === 0) {
          e.facing = st.ang;
          if (st.t < m.windup) return false;
          st.stage = 1;
          e.state = 'charge';
          st.far = (e.x - st.ax) * Math.cos(st.ang) + (e.y - st.ay) * Math.sin(st.ang); // im Ausholen verschoben? Fortschritt zählt ab hier
          if (m.trail && sys.zones) { // Glutspur über die ganze Strecke (eigene Warnung ≥ 1 s, Spieler steht zu diesem Zeitpunkt schon seitlich)
            const c = Math.cos(st.ang), s = Math.sin(st.ang);
            sys.zones.add(m.trail, st.ax, st.ay, st.ax + c * st.len, st.ay + s * st.len, kit.damage(e, 1), e.serial);
          }
          if (st.w0 >= 0) kit.drop(kit.warns[st.w0]);
        }
        // Lauf
        const c = Math.cos(st.ang), s = Math.sin(st.ang);
        const done = (e.x - st.ax) * c + (e.y - st.ay) * s; // Weg in Laufrichtung (seitliches Abrutschen zählt nicht)
        const step = Math.min(m.speed * dt, Math.max(0, st.len - done));
        // Aufgehalten (Block neben der Linie, z. B. Start direkt am Altar): 0,25 s kaum Fortschritt zählt als Prall – sonst rennt er endlos auf der Stelle
        st.stall = done - st.far < m.speed * dt * 0.25 ? st.stall + dt : 0;
        st.far = Math.max(st.far, done);
        e.x += c * step;
        e.y += s * step;
        if (!st.hit) {
          const pr = p.radius + e.radius;
          if (!p.dead && (p.x - e.x) * (p.x - e.x) + (p.y - e.y) * (p.y - e.y) <= pr * pr) {
            st.hit = true;
            const d = kit.hitPlayer(p, kit.damage(e, m.damage), m.id, e.bk.lethal && kit.curLethal);
            if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
          }
        }
        if (sys.allies) {
          const l = sys.allies.active;
          for (let i = l.length - 1; i >= 0; i--) {
            const a = l[i];
            const r = a.radius + e.radius;
            if ((a.x - e.x) * (a.x - e.x) + (a.y - e.y) * (a.y - e.y) <= r * r && !a.bossHit) { a.bossHit = true; sys.allies.damageAlly(a, kit.damage(e, m.damage), null); }
          }
        }
        if (step > 0.5 && st.stall < 0.25) return false;
        if (sys.allies) for (const a of sys.allies.active) a.bossHit = false;
        // Ende: Prall
        if (sys.camera) sys.camera.shake(0.4);
        const O = O_();
        const k = m.ram && st.tag && st.tag.indexOf(m.ram.tag) === 0 ? O.indexOf(st.tag) : -1;
        // Unterwegs aufgehalten: Prall am Block zählt nur, wenn er wirklich dort steht
        const there = k >= 0 && (st.stall < 0.25 || Math.hypot(e.x - O.cx[k], e.y - O.cy[k]) <= Math.max(O.a[k], O.b[k] || 0) + e.radius + 40);
        if (there) {
          const S = G.bossScripts[e.bk.def.script];
          // T4 B2: ram.zones = Bodenzonen ringsum am Fuß des Blocks (Kaldrum: Zapfen fallen), eigene Warnung ≥ 1 s
          if (m.ram.zones && sys.zones) {
            const rz = m.ram.zones, bx = O.cx[k], by = O.cy[k], a0 = Math.atan2(e.y - by, e.x - bx), dmg = kit.damage(e, 1);
            const ring = rz.edge !== undefined ? O.a[k] + rz.edge : rz.ring; // edge: Abstand vom Blockrand (Kelvorn: Säulen r 44 und r 90)
            for (let j = 0; j < rz.count; j++) {
              const a = a0 + ((j + 0.5) / rz.count) * TAU;
              sys.zones.add(rz.zone, bx + Math.cos(a) * ring, by + Math.sin(a) * ring, bx + Math.cos(a) * ring, by + Math.sin(a) * ring, dmg, e.serial);
            }
          }
          if (S && S.onRam) S.onRam(e, st.tag, kit, sys);
          if (m.ram.stun > 0) kit.stun(e, m.ram.stun, m.ram.taken);
          else st.recover = Math.max(st.recover, m.wall || 0); // T4 B2: Prall ohne Betäubung (Kelvorn/Kaldrum/Gresmol)
          return true;
        }
        st.recover = Math.max(st.recover, m.wall || 0);
        st.abort = !!(st.tag); // an einem Hindernis gestoppt: Kette endet (kurze Erholung)
        return true;
      },
    },

    // Schwanzfegen: Sektor hinter dem Boss
    sweep: {
      start(e, st, m, kit, sys, p) {
        st.ang = Math.atan2(p.y - e.y, p.x - e.x) + Math.PI;
        e.facing = st.ang - Math.PI;
        const w = kit.warn(W_SECTOR, e.x, e.y, m.windup);
        if (!w) return false;
        w.ang = st.ang; w.r = m.r; w.half = m.half * DEG; w.tag = 3;
        st.w0 = kit.warns.indexOf(w);
        return true;
      },
      update(e, st, m, dt, kit, sys) {
        st.t += dt;
        if (st.t < m.windup) return false;
        const w = kit.warns[st.w0];
        if (w.on) {
          w.x = e.x; w.y = e.y;
          kit.hitWarn(w, kit.damage(e, m.damage), m.id);
          kit.drop(w);
        }
        if (m.trail && sys.zones) sys.zones.add(m.trail, e.x, e.y, e.x + Math.cos(st.ang) * m.r, e.y + Math.sin(st.ang) * m.r, kit.damage(e, 1), e.serial); // Spur hinten (T4 B1 Eisspur)
        return true;
      },
    },

    // Lavaausbruch: Kreise um das Ziel (Bodenzonen mit Treffer + Brandzone), Abstand untereinander und zu Schmelzwarnungen
    erupt: {
      start(e, st, m, kit, sys, p) {
        if (!sys.zones) return false;
        const O = O_();
        const W = sys.world;
        let n = 0;
        const pts = ERUPT_PTS;
        for (let tries = 0; tries < 60 && n < m.count; tries++) {
          let x, y;
          if (n === 0) { x = p.x; y = p.y; } else {
            const a = Math.random() * TAU, d = m.minGap + Math.random() * (m.spread - m.minGap * 0.5);
            x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d;
          }
          if (x < 80 || y < 80 || x > W.width - 80 || y > W.height - 80) continue;
          if (n > 0 && O.active && O.overlaps(x, y, 20)) continue;
          let ok = true;
          for (let j = 0; j < n && ok; j++) ok = (pts[2 * j] - x) ** 2 + (pts[2 * j + 1] - y) ** 2 >= m.minGap * m.minGap;
          for (let j = 0; j < MAXW && ok; j++) { // Kombo K2: nie auf die Schmelzkreise (deren Fluchtzone bleibt frei)
            const w = kit.warns[j];
            if (w.on && w.shape === W_CIRCLE && w.tag === 9) ok = (w.x - x) ** 2 + (w.y - y) ** 2 >= (m.awayFromMelt + w.r) ** 2 * 0.5;
          }
          if (!ok) continue;
          pts[2 * n] = x; pts[2 * n + 1] = y;
          n++;
        }
        for (let j = 0; j < n; j++) sys.zones.add(m.zone, pts[2 * j], pts[2 * j + 1], pts[2 * j], pts[2 * j + 1], kit.damage(e, 1), e.serial);
        st.n = n;
        e.facing = Math.atan2(p.y - e.y, p.x - e.x);
        return n > 0;
      },
      update(e, st, m, dt) {
        st.t += dt;
        return st.t >= m.zone.warn;
      },
    },

    // B4 Überflug-Feuerteppich: zum Startrand fliegen (Schatten folgt), Streifen quer durch die Arena über das Ziel, Teppich in Stücken
    overfly: {
      start(e, st, m, kit, sys, p) {
        if (!sys.zones) return false;
        const A = kit.area(sys), cx = A.x, cy = A.y;
        const sc = sys.roomScene ? sys.roomScene() : null;
        const rim = (sc && sc.rim) || Math.min(A.hw, A.hh) - 60;
        // Richtung: vom Boss über den Spieler hinweg
        let ang = Math.atan2(p.y - e.y, p.x - e.x);
        if (!isFinite(ang)) ang = 0;
        st.ang = ang;
        // Anfang/Ende auf dem Rand (Kreis um die Mitte, Radius rim − Boss)
        const R = rim - e.radius;
        const c = Math.cos(ang), s = Math.sin(ang);
        const ox = p.x - cx, oy = p.y - cy;
        const b = ox * c + oy * s;
        const q = b * b - (ox * ox + oy * oy - R * R);
        const sq = Math.sqrt(Math.max(0, q));
        const t0 = -b - sq, t1 = -b + sq;
        st.ax = p.x + c * t0; st.ay = p.y + s * t0;
        st.bx = p.x + c * t1; st.by = p.y + s * t1;
        st.len = t1 - t0;
        this._lay(e, st, m, kit, sys, st.ax, st.ay, 0);
        if (m.double) { // zweiter Streifen parallel, Lücke m.double.gap (zur Mitte hin)
          const side = (ox * -s + oy * c) > 0 ? -1 : 1;
          const off = m.width + m.double.gap;
          const nx = -s * side * off, ny = c * side * off;
          const ox2 = ox + nx, oy2 = oy + ny;
          const b2 = ox2 * c + oy2 * s;
          const q2 = b2 * b2 - (ox2 * ox2 + oy2 * oy2 - R * R);
          if (q2 > 0) {
            const sq2 = Math.sqrt(q2);
            st.n = 1;
            this._lay(e, st, m, kit, sys, p.x + nx + c * (-b2 - sq2), p.y + ny + s * (-b2 - sq2), 2 * sq2);
          }
        }
        const w = kit.warn(W_CHEV, st.ax, st.ay, m.windup);
        if (w) { w.ang = ang; w.len = st.len; w.hw = m.width / 2; w.tag = 4; }
        e.bk.air = true;
        e.state = 'leap';
        st.cx = e.x; st.cy = e.y;
        return true;
      },
      // Teppich-Stücke (Bodenzonen, je mit eigener Warnung ≥ 2 s, nacheinander aktiv)
      _lay(e, st, m, kit, sys, x0, y0, len) {
        const L = len || st.len;
        const c = Math.cos(st.ang), s = Math.sin(st.ang);
        const seg = L / m.segments;
        for (let i = 0; i < m.segments; i++) {
          const tpl = CARPET[Math.min(i, CARPET.length - 1)](m);
          sys.zones.add(tpl, x0 + c * seg * i, y0 + s * seg * i, x0 + c * seg * (i + 1), y0 + s * seg * (i + 1), kit.damage(e, 1), e.serial);
        }
      },
      update(e, st, m, dt, kit, sys) {
        st.t += dt;
        const bk = e.bk;
        if (st.t < m.takeoff) { // abheben, zum Startrand
          const k = st.t / m.takeoff;
          bk.z = k;
          e.x = st.cx + (st.ax - st.cx) * k;
          e.y = st.cy + (st.ay - st.cy) * k;
          e.facing = st.ang;
          return false;
        }
        if (st.t < m.windup) { e.x = st.ax; e.y = st.ay; bk.z = 1; e.facing = st.ang; return false; }
        const k = Math.min(1, (st.t - m.windup) / m.flight);
        e.x = st.ax + (st.bx - st.ax) * k;
        e.y = st.ay + (st.by - st.ay) * k;
        if (k < 1) return false;
        for (let i = 0; i < MAXW; i++) if (kit.warns[i].on && kit.warns[i].tag === 4) kit.drop(kit.warns[i]);
        if (sys.camera) sys.camera.shake(0.3);
        return true; // _finish landet (freeSpot) → Fenster m.recover
      },
    },

    // B4 Landesprung: Schatten folgt dem Ziel (follow s), friert ein (freeze s), Landung mit Druckring; zerstört Blöcke im Radius
    leap: {
      start(e, st, m, kit, sys, p) {
        let tx = p.x, ty = p.y;
        const S = G.bossScripts[e.bk.def.script];
        if (m.target && S && S.leapTarget) { // fester Landepunkt (T4 A2, z. B. Spule): Skript wählt, false = gerade keiner
          if (!S.leapTarget(e, m, p, kit._out)) return false;
          tx = kit._out.x; ty = kit._out.y;
        }
        const w = kit.warn(W_CIRCLE, tx, ty, m.follow + m.freeze, m.follow > 0 ? S_FOLLOW : S_FROZEN);
        if (!w) return false;
        w.r = m.r;
        st.w0 = kit.warns.indexOf(w);
        st.cx = e.x; st.cy = e.y;
        e.bk.air = true;
        e.bk.burrow = !!m.burrow; // unter der Erde statt in der Luft (Ylvara, T4 A3) – nur Zeichnung
        e.state = 'leap';
        return true;
      },
      update(e, st, m, dt, kit, sys, p) {
        st.t += dt;
        const w = kit.warns[st.w0];
        const bk = e.bk;
        if (st.t < m.follow) { // Schatten folgt
          if (!m.target) { w.x = p.x; w.y = p.y; }
          bk.z = Math.min(1, st.t / 0.4);
        } else if (w.style !== S_FROZEN || (m.follow <= 0 && st.stage === 0)) {
          st.stage = 1;
          w.style = S_FROZEN; // friert ein: ab jetzt durchgezogen + Puls (art-director)
          w.t = 0; w.dur = m.freeze;
          if (sys.audio) sys.audio.play('bossAppear', 0.25);
        }
        // Körper schwebt zum Schatten (in der Luft, keine Kollision)
        const k = Math.min(1, st.t / (m.follow + m.freeze));
        e.x = st.cx + (w.x - st.cx) * k;
        e.y = st.cy + (w.y - st.cy) * k;
        e.facing = Math.atan2(w.y - st.cy, w.x - st.cx);
        bk.z = st.t > m.follow + m.freeze - 0.3 ? Math.max(0, (m.follow + m.freeze - st.t) / 0.3) : 1;
        if (st.t < m.follow + m.freeze) return false;
        e.x = w.x; e.y = w.y;
        kit.hitWarn(w, kit.damage(e, m.damage), m.id);
        // Druckring: Spieler nach außen schieben (kein Schaden)
        const pl = sys.player;
        const dx = pl.x - w.x, dy = pl.y - w.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < m.r + m.push && pl.pushX !== undefined) { pl.pushX += (dx / d) * m.push * 4; pl.pushY += (dy / d) * m.push * 4; }
        const S = G.bossScripts[bk.def.script];
        if (m.breaks && S && S.onImpact) S.onImpact(e, w.x, w.y, m.r, m.breaks, kit, sys);
        if (S && S.onLand) S.onLand(e, m, w.x, w.y, kit, sys);
        kit.drop(w);
        if (sys.camera) sys.camera.shake(0.6);
        if (sys.particles) sys.particles.burst('dust', w.x, w.y, 18);
        return true;
      },
    },

    // Salve (T4 A2; at 'ring' T4 B1, siehe ringSpots): count Kreise r um das Ziel (erster auf dem Ziel, Abstand minGap, Streuung spread) oder an Skript-Stellen
    // (at 'script' → S.salvoSpots(e, m, p, SALVO) = Anzahl); stagger s zwischen den Kreisen (jeder mit eigener Warnung windup);
    // cover { block, life } = nach dem Einschlag Deckungsfelsen (enemySystem.placeCover, nie auf dem Spieler)
    salvo: {
      start(e, st, m, kit, sys, p) {
        const S = G.bossScripts[e.bk.def.script];
        const P = SALVO;
        let n = 0;
        if (m.at === 'script') n = S && S.salvoSpots ? S.salvoSpots(e, m, p, P) : 0;
        else if (m.at === 'ring') n = ringSpots(m, p, sys, P);
        else if (m.at === 'row' || m.at === 'front') { // front (T4 B1 Zapfenfront): Reihe quer zur Linie Boss → Ziel // Reihe (T4 A3, Funkenregen): count Kreise im Abstand minGap auf der Linie Boss → Ziel, mittig am Ziel
          const dx = p.x - e.x, dy = p.y - e.y, l = Math.sqrt(dx * dx + dy * dy) || 1, W = sys.world;
          for (let k = 0; k < m.count && n < 16; k++) {
            const ah = m.ahead ? (m.ahead + ((m.count - 1) / 2) * m.minGap) / l : 0; // ahead (0.7 WB3 Splitterreihe): Reihe beginnt ahead px vor dem Boss, feste Länge
            const bx = ah ? e.x + dx * ah : m.mid ? e.x + dx * m.mid : p.x, by = ah ? e.y + dy * ah : m.mid ? e.y + dy * m.mid : p.y; // mid (0.7 WB2 Dornenhecke): Reihe bei diesem Anteil der Strecke Boss → Ziel
            const o = (k - (m.count - 1) / 2) * m.minGap, ux = m.at === 'front' ? -dy / l : dx / l, uy = m.at === 'front' ? dx / l : dy / l, x = bx + ux * o, y = by + uy * o;
            if (x < 40 || y < 40 || x > W.width - 40 || y > W.height - 40) continue;
            P[2 * n] = x; P[2 * n + 1] = y; n++;
          }
        } else {
          const O = O_(), W = sys.world;
          for (let tries = 0; tries < 60 && n < m.count; tries++) {
            let x = p.x, y = p.y;
            if (n > 0) { const a = Math.random() * TAU, d = m.minGap + Math.random() * Math.max(1, m.spread - m.minGap); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; }
            if (x < 60 || y < 60 || x > W.width - 60 || y > W.height - 60) continue;
            if (n > 0 && O.active && O.overlaps(x, y, 24)) continue;
            let ok = true;
            for (let j = 0; j < n && ok; j++) ok = (P[2 * j] - x) ** 2 + (P[2 * j + 1] - y) ** 2 >= m.minGap * m.minGap;
            if (!ok) continue;
            P[2 * n] = x; P[2 * n + 1] = y; n++;
          }
        }
        if (!n) return false;
        st.n = n; st.stage = 0; // stage = angelegte Warnungen
        e.facing = Math.atan2(p.y - e.y, p.x - e.x);
        return true;
      },
      update(e, st, m, dt, kit, sys) {
        st.t += dt;
        const stg = m.stagger || 0;
        while (st.stage < st.n && st.t >= st.stage * stg) { // Warnung anlegen (nacheinander im Takt)
          const w = kit.warn(W_CIRCLE, SALVO[2 * st.stage], SALVO[2 * st.stage + 1], m.windup);
          if (w) { w.r = m.r; w.tag = 5; if (m.look === 'bud') w.style = S_BUD; }
          SALVO_W[st.stage] = w ? kit.warns.indexOf(w) : -1;
          st.stage++;
        }
        let left = 0;
        for (let i = 0; i < st.stage; i++) {
          const k = SALVO_W[i];
          if (k < 0) continue;
          if (st.t < i * stg + m.windup) { left++; continue; }
          const w = kit.warns[k];
          SALVO_W[i] = -1;
          if (!w.on) continue;
          kit.hitWarn(w, kit.damage(e, m.damage), m.id);
          if (sys.particles) sys.particles.burst('dust', w.x, w.y, 10);
          if (m.cover && sys.placeCover && st.kept < (m.cover.keep || 16) && !kit.kept(e, w.x, w.y, 44, sys) && sys.placeCover(m.cover.block, w.x, w.y, m.cover.life, m.cover.reach) !== false) st.kept++; // keep = höchstens so viele stehen bleiben, reach = nie einsperrend (Spieler + Begleiter)
          if (m.minion && sys.countMinions(e.serial) < m.minion.max && sys.canSpawnMore()) // Samenmörser (T4 A3): Keimling am Einschlag
            sys.spawnEnemy(m.minion.id, w.x, w.y, e.scaling, { summoned: true, ownerSerial: e.serial });
          kit.drop(w);
        }
        if (stg && sys.camera && left === 0 && st.stage === st.n) sys.camera.shake(0.2);
        return st.stage >= st.n && left === 0;
      },
      cancel(e, st) { st.stage = st.n; for (let i = 0; i < 16; i++) SALVO_W[i] = -1; },
    },

    // Stampfer / Klatsch / Überladung (T4 A2): Kreis r um den Boss (steht still), Einschlag nach windup; breaks = Kennungs-Anfang für
    // S.onImpact (z. B. Spulen); bk.glow = Aufladung (Zeichnung)
    stomp: {
      start(e, st, m, kit) {
        const w = kit.warn(W_CIRCLE, e.x, e.y, m.windup);
        if (!w) return false;
        w.r = m.r; w.tag = 6;
        st.w0 = kit.warns.indexOf(w);
        return true;
      },
      update(e, st, m, dt, kit, sys) {
        st.t += dt;
        e.bk.glow = Math.min(1, st.t / m.windup);
        if (st.t < m.windup) return false;
        const w = kit.warns[st.w0];
        if (w.on) {
          w.x = e.x; w.y = e.y;
          kit.hitWarn(w, kit.damage(e, m.damage), m.id);
          kit.drop(w);
        }
        if (m.push) { // T4 B2 Sogstoß: Druckring schiebt den Spieler nach außen (Schaden nur über hitWarn oben, der Stoß selbst trifft nicht)
          const pl = sys.player, dx = pl.x - e.x, dy = pl.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (!pl.dead && d < m.r + m.push && pl.pushX !== undefined) { pl.pushX += (dx / d) * m.push * 4; pl.pushY += (dy / d) * m.push * 4; }
        }
        const S = G.bossScripts[e.bk.def.script];
        if (m.breaks && S && S.onImpact) S.onImpact(e, e.x, e.y, m.r, m.breaks, kit, sys);
        if (sys.camera) sys.camera.shake(m.r > 300 ? 0.7 : 0.4);
        if (sys.particles) sys.particles.burst('dust', e.x, e.y, 14);
        return true;
      },
    },

    // Beben (T4 A2): Ringwelle mit Korridoren (lanes) vom Boss; second { delay, rotate, reach } = zweiter Ring, Warnung ab dem Schlag,
    // Korridore um rotate Grad versetzt, läuft nur bis reach (Fluchtweg gegen 95 px/s, Test). Der Boss ist nach dem Schlag fertig (Fenster).
    quake: {
      start(e, st, m, kit, sys, p) {
        st.ang = Math.atan2(p.y - e.y, p.x - e.x) + Math.PI / m.lanes.count; // Spieler steht zwischen zwei Korridoren
        if (!kit.ring(e, e.x, e.y, m.windup, m, st.ang, 2600)) return false;
        return true;
      },
      update(e, st, m, dt, kit, sys) {
        st.t += dt;
        e.bk.glow = Math.min(1, st.t / m.windup); // Fäuste heben sich
        if (st.t < m.windup) return false;
        if (m.second) kit.ring(e, e.x, e.y, m.second.delay, m, st.ang + m.second.rotate * DEG, m.second.reach);
        if (sys.camera) sys.camera.shake(0.6);
        if (sys.particles) sys.particles.burst('dust', e.x, e.y, 20);
        return true;
      },
    },

    // 0.7 WB1 klassisches Muster (Aeryx): act = Aktion der Gegner-KI (js/data/enemies.js, aeryx.classic) – Ausholen, Ansturm, Salve, Linien
    // und kartenweite Muster um das Ziel laufen in enemyAI wie vor 0.7 (der Boss greift während eines Musters weiter an). Erholung = recover
    // oder enemyAI.RECOVER der Art. hold: nach der Aktion ohne Angriff weiterlaufen, bis das kartenweite Muster vorbei ist (danach window).
    classic: {
      can(e, m, kit, sys) { return m.act.type !== 'mapPattern' || (!!sys.hazards && !sys.hazards.patternBusy()); }, // ein Muster gleichzeitig
      start(e, st, m, kit, sys) {
        if (!this.can(e, m, kit, sys)) return false;
        G.enemyAI.act(e, m.act, sys);
        st.recover = m.recover !== undefined ? m.recover : G.enemyAI.RECOVER[m.act.type] || 0.2;
        return true;
      },
      update(e, st, m, dt, kit, sys, p) {
        if (st.stage === 0) {
          if (G.enemyAI.step(e, dt, sys)) return false;
          st.stage = 1;
          e.state = 'boss';
          if (!m.hold) return true;
        }
        st.t += dt;
        kit._walk(e, dt, p, sys);
        return !sys.hazards || !sys.hazards.patternBusy() || st.t > 30; // Sicherung: nie länger als 30 s
      },
      cancel(e) { e.state = 'boss'; e.action = null; },
    },

    // 0.7 WB1 Säulenbruch (Aeryx): Blitz fällt das Arena-Stück (Kennung tag…) nächst dem Spieler, Abstand near [min, max] px; Warnkreis r um
    // das Stück (Splitter), nach windup Treffer (damage) und Gelände-Befehl remove – Schutt bleibt als Zeichnung (bossArena.rubble).
    // Höchstens def.breakMax je Kampf; ohne passendes Stück geht der Zug nicht (can → Auswahl nimmt einen anderen).
    topple: {
      can(e, m, kit, sys, p) { return e.bk.breaks < (e.bk.def.breakMax || 99) && kit.pieceNear(m.tag, p, m.near) >= 0; },
      start(e, st, m, kit, sys, p) {
        const O = G.obstacles;
        const k = this.can(e, m, kit, sys, p) ? kit.pieceNear(m.tag, p, m.near) : -1;
        if (k < 0) return false;
        const w = kit.warn(W_CIRCLE, O.cx[k], O.cy[k], m.windup);
        if (!w) return false;
        w.r = m.r;
        st.w0 = kit.warns.indexOf(w);
        const c = e.bk.topCmd;
        c.target = O.tag[k]; c.x = O.cx[k]; c.y = O.cy[k]; c.r = O.def[k].r || 30; c.look = O.def[k].look || null;
        e.bk.breaks++;
        e.facing = Math.atan2(c.y - e.y, c.x - e.x);
        return true;
      },
      update(e, st, m, dt, kit, sys) {
        st.t += dt;
        e.bk.glow = Math.min(1, st.t / m.windup);
        if (st.t < m.windup) return false;
        const w = kit.warns[st.w0];
        const c = e.bk.topCmd;
        if (w.on) {
          kit.hitWarn(w, kit.damage(e, m.damage), m.id);
          kit.drop(w);
        }
        if (G.obstacles.indexOf(c.target) >= 0) kit.terrain(e, c);
        if (m.bolt !== false && sys.hazards && sys.hazards.bolt) sys.hazards.bolt(c.x, c.y, m.r); // bolt: false = Säule stürzt ohne Blitz (Morvath, 0.7 WB5)
        if (sys.particles) sys.particles.burst('dust', c.x, c.y, 16);
        if (sys.camera) sys.camera.shake(0.4);
        return true;
      },
    },

    // Kartenweites Muster mit Sicherheitsflächen aus den Andockpunkten (Muster-Maske)
    pattern: {
      start(e, st, m, kit, sys) {
        const H = sys.hazards;
        if (!H || H.patternBusy()) return false;
        const data = G.mapPatterns[m.pattern];
        const sc = sys.roomScene ? sys.roomScene() : null;
        const A = kit.area(sys), cx = A.x, cy = A.y;
        const L = kit.safeList;
        let n = 0;
        if (sc) for (const mk of sc.marks) if (n < 8 && mk.id.indexOf(m.safeMarks) === 0) { L[3 * n] = mk.x; L[3 * n + 1] = mk.y; L[3 * n + 2] = mk.r; n++; }
        if (m.center) { L[3 * n] = cx; L[3 * n + 1] = cy; L[3 * n + 2] = m.center; n++; }
        const SP = G.bossScripts[e.bk.def.script];
        if (SP && SP.patternSafe) n = SP.patternSafe(e, kit, L, n); // Skript ergänzt Inseln (T4 C1: brennende Laternen)
        const pt = H.mapPattern(data, cx, cy, e.damage * (e.markDealt || 1), e.serial, L.subarray(0, 3 * n));
        if (!pt) return false;
        st.len = H._patternEnd(data) + (m.calm || 0); // Flut-Ruhe: kein Angriff bis calm s nach der Flut (boss-designer T4 A1)
        const cb = sys.callbacks;
        if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
        const S = G.bossScripts[e.bk.def.script];
        if (S && S.onPattern) S.onPattern(e, kit); // Signatur räumt die Sicherheitsflächen (z. B. Pfützen erstarren)
        return true;
      },
      update(e, st, m, dt, kit, sys, p) {
        st.t += dt;
        kit._walk(e, dt, p, sys); // Boss läuft weiter, greift aber nicht an (ein Muster gleichzeitig, keine zusätzlichen Warnungen)
        return st.t >= st.len;
      },
    },

    // T4 A3 (Mini-Bosse): Bodenflächen als Manöver – layout 'point' (count Zonen am Ziel, weitere im Abstand minGap…spread, nie in
    // Hindernissen), 'web' (count Linien durch das Ziel, Vorlage shape 'line' mit length), 'self' (am Boss). Wartet die Warnung ab.
    ground: {
      start(e, st, m, kit, sys, p) {
        if (!sys.zones) return false;
        const Z = sys.zones, tpl = m.zone, dmg = kit.damage(e, 1);
        let n = 0;
        if (m.layout === 'web') {
          const rot = Math.random() * Math.PI, h = tpl.length / 2;
          for (let k = 0; k < m.count; k++) {
            const a = rot + (Math.PI * k) / m.count, c = Math.cos(a) * h, s = Math.sin(a) * h;
            if (Z.add(tpl, p.x - c, p.y - s, p.x + c, p.y + s, dmg, e.serial)) n++;
          }
        } else if (m.layout === 'self') {
          for (let k = 0; k < m.count; k++) if (Z.add(tpl, e.x, e.y, e.x, e.y, dmg, e.serial)) n++;
        } else if (m.layout === 'grid') { // 0.7 WB4 Glutplatten: Kreiszonen auf den Mitten eines Rasters (Zelle m.cell) um den Kampfort; erst die
          // Nachbarzellen des Spielers bis m.reach Zellen weit (m.center: auch seine eigene), nie alle acht Nachbarn (Fluchtweg); Höchstzahl = zone.maxActive
          const A = G.bossArena, c = m.cell, ox = A && A.active ? A.cx : 0, oy = A && A.active ? A.cy : 0, W = sys.world, P = ERUPT_PTS;
          const i0 = Math.round((p.x - ox) / c), j0 = Math.round((p.y - oy) / c);
          for (let tries = 0, first = !!m.center; tries < 40 && n < m.count; tries++) { // center: Platte unter dem Spieler zuerst (sonst nie)
            const di = first ? 0 : Math.round((Math.random() * 2 - 1) * m.reach), dj = first ? 0 : Math.round((Math.random() * 2 - 1) * m.reach);
            first = false;
            if (!m.center && di === 0 && dj === 0) continue;
            const x = ox + (i0 + di) * c, y = oy + (j0 + dj) * c;
            if ((x - e.x) * (x - e.x) + (y - e.y) * (y - e.y) < c * c * 0.5) continue; // nie unter dem Boss
            if (x < 60 || y < 60 || x > W.width - 60 || y > W.height - 60) continue;
            let ok = true, near = 0;
            for (let q = 0; q < n && ok; q++) { const ex = P[2 * q], ey = P[2 * q + 1]; ok = Math.abs(ex - x) > 1 || Math.abs(ey - y) > 1; if (Math.abs(ex - ox - i0 * c) <= c + 1 && Math.abs(ey - oy - j0 * c) <= c + 1) near++; } // Float32-Vorrat: mit Toleranz vergleichen
            if (!ok || (Math.abs(di) <= 1 && Math.abs(dj) <= 1 && near >= 6)) continue; // höchstens 5 der 8 Nachbarn
            if (!Z.add(tpl, x, y, x, y, dmg, e.serial)) break;
            P[2 * n] = x; P[2 * n + 1] = y; n++;
          }
        } else if (m.layout === 'marks') { // T4 B2b (Morbarg, Giftlache): an den Raum-Markierungen mit Kennungs-Anfang m.marks
          const sc = sys.roomScene ? sys.roomScene() : null;
          if (sc) for (const mk of sc.marks) if (n < m.count && mk.id.indexOf(m.marks) === 0 && Z.add(tpl, mk.x, mk.y, mk.x, mk.y, dmg, e.serial)) n++;
        } else {
          const O = O_(), W = sys.world, P = ERUPT_PTS;
          for (let tries = 0; tries < 60 && n < m.count; tries++) {
            let x = p.x, y = p.y;
            if (n > 0) { const a = Math.random() * TAU, d = m.minGap + Math.random() * Math.max(1, m.spread - m.minGap); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; }
            if (x < 60 || y < 60 || x > W.width - 60 || y > W.height - 60) continue;
            if (n > 0 && O.active && O.overlaps(x, y, 20)) continue;
            let ok = true;
            for (let j = 0; j < n && ok; j++) ok = (P[2 * j] - x) ** 2 + (P[2 * j + 1] - y) ** 2 >= m.minGap * m.minGap;
            if (!ok) continue;
            if (!Z.add(tpl, x, y, x, y, dmg, e.serial)) break;
            P[2 * n] = x; P[2 * n + 1] = y; n++;
          }
        }
        e.facing = Math.atan2(p.y - e.y, p.x - e.x);
        return n > 0;
      },
      update(e, st, m, dt) {
        st.t += dt;
        e.bk.glow = Math.min(1, st.t / m.zone.warn);
        return st.t >= m.zone.warn;
      },
    },

    // T4 A3: Peitsche – count Streifen (length × width) vom Boss über spread Grad zum Ziel, Treffer nach windup (kein Geschoss)
    lash: {
      start(e, st, m, kit, sys, p) {
        const sx = SALVO[0] - e.x, sy = SALVO[1] - e.y, viaBud = m.aim === 'salvo' && sx * sx + sy * sy < 4 * m.length * m.length; // alter Punkt weit weg → Ziel
        st.ang = viaBud ? Math.atan2(sy, sx) : Math.atan2(p.y - e.y, p.x - e.x); // aim 'salvo' (0.7 WB2 Kombo): durch den ersten Punkt der letzten Salve (Knospe)
        if (m.aimOff) st.ang += m.aimOff * DEG; // 0.7 WB4 Flammenatem: zweiter Atem um aimOff Grad versetzt
        e.facing = st.ang;
        st.n = 0;
        const n = m.count || 1;
        for (let i = 0; i < n; i++) {
          const a = st.ang + (n > 1 ? (i / (n - 1) - 0.5) * m.spread * DEG : 0);
          const w = kit.warn(W_RECT, e.x, e.y, m.windup);
          if (!w) continue;
          w.ang = a; w.len = m.length; w.hw = m.width / 2; w.tag = 13;
          st.n++;
        }
        return st.n > 0;
      },
      update(e, st, m, dt, kit) {
        st.t += dt;
        e.facing = st.ang;
        e.bk.glow = Math.min(1, st.t / m.windup);
        if (st.t < m.windup) return false;
        for (let i = 0; i < MAXW; i++) {
          const w = kit.warns[i];
          if (!w.on || w.tag !== 13) continue;
          w.x = e.x; w.y = e.y;
          kit.hitWarn(w, kit.damage(e, m.damage), m.id);
          kit.drop(w);
        }
        return true;
      },
    },

    // T4 B1 (N8): Welle mit Windschatten. Zwei Formen aus denselben Daten:
    //   Raumwelle (Springflut, ohne from): Richtung zufällig aus m.dirs (Grad), Band quer über den ganzen Raum; count 2 = zweite Welle von
    //     gegenüber mit eigener voller Warnung, erst wenn die erste durch ist. Der Boss läuft, greift aber nicht an; Ruf m.call, calm s Ruhe.
    //   Walze (from 'boss'): Streifen width breit, length lang vom Boss zum Ziel; both = gleichzeitig nach hinten.
    // Warnung = ganze überstrichene Fläche, Windschatten (shadow px hinter festen Hindernissen) hell; nach windup läuft das Band (band
    // dick) mit speed px/s, trifft jeden einmal (Schaden, Stoß push in Laufrichtung), im Schatten nicht.
    wave: {
      _lay(e, st, m, kit, sys, ang, slot) {
        const A = kit.area(sys), c = Math.cos(ang), s = Math.sin(ang);
        let w;
        if (m.from === 'boss') {
          w = kit.warn(W_BAND, e.x, e.y, m.windup);
          if (!w) return null;
          w.run = m.length; w.lw = m.width / 2;
        } else {
          const ext = A.hw * Math.abs(c) + A.hh * Math.abs(s);
          w = kit.warn(W_BAND, A.x - c * ext, A.y - s * ext, m.windup);
          if (!w) return null;
          w.run = 2 * ext + m.band;
          w.lw = A.hw * Math.abs(s) + A.hh * Math.abs(c) + 40;
        }
        w.ang = ang; w.hw = m.band / 2; w.len = -w.hw; w.r = m.shadow; w.sight = true; w.tag = 15;
        if (slot) { st.w1 = kit.warns.indexOf(w); st.dmgDone = false; } else { st.w0 = kit.warns.indexOf(w); st.hit = false; }
        return w;
      },
      start(e, st, m, kit, sys, p) {
        let ang;
        if (m.from === 'boss') ang = Math.atan2(p.y - e.y, p.x - e.x);
        else { const D = m.dirs; ang = D[(Math.random() * D.length) | 0] * DEG; }
        st.id++;
        if (!this._lay(e, st, m, kit, sys, ang, 0)) return false;
        if (m.both) this._lay(e, st, m, kit, sys, ang + Math.PI, 1);
        st.ang = ang; st.n = 1; st.t = 0;
        e.facing = ang;
        const cb = sys.callbacks;
        if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
        return true;
      },
      _run(e, st, m, dt, kit, sys, p, w, slot) { // ein Band bewegen und treffen → true, solange es läuft
        if (!w || !w.on || w.tag !== 15) return false;
        w.len += m.speed * dt;
        const edge = G.groundZoneData.zones.hitEdge;
        const done = slot ? st.dmgDone : st.hit;
        if (!done && !p.dead && BossKit.inWarn(w, p.x, p.y, p.radius * edge)) {
          if (slot) st.dmgDone = true; else st.hit = true;
          const d = kit.hitPlayer(p, kit.damage(e, m.damage), m.id, false);
          if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
          if (p.pushX !== undefined) { p.pushX += Math.cos(w.ang) * m.push * 4; p.pushY += Math.sin(w.ang) * m.push * 4; }
        }
        if (sys.allies) {
          const l = sys.allies.active, id = st.id * 2 + slot;
          for (let i = l.length - 1; i >= 0; i--) {
            const a = l[i];
            if (a.waveHit !== id && BossKit.inWarn(w, a.x, a.y, a.radius * edge)) { a.waveHit = id; sys.allies.damageAlly(a, kit.damage(e, m.damage), null); }
          }
        }
        if (w.len - w.hw < w.run) return true;
        kit.drop(w);
        return false;
      },
      update(e, st, m, dt, kit, sys, p) {
        st.t += dt;
        if (m.from !== 'boss') kit._walk(e, dt, p, sys); // Raumwelle: Boss läuft weiter, greift nicht an
        else e.facing = st.ang;
        e.bk.glow = Math.min(1, st.t / m.windup);
        if (st.stage === 2) return st.t >= st.cx + (m.calm || 0); // Ruhe nach der letzten Welle
        if (st.t < m.windup) return false;
        const a0 = st.w0 >= 0 && this._run(e, st, m, dt, kit, sys, p, kit.warns[st.w0], 0);
        const a1 = st.w1 >= 0 && this._run(e, st, m, dt, kit, sys, p, kit.warns[st.w1], 1);
        if (!a0) st.w0 = -1;
        if (!a1) st.w1 = -1;
        if (a0 || a1) return false;
        if (st.n < (m.count || 1)) { // zweite Welle von gegenüber (volle Warnung)
          st.id++;
          if (!this._lay(e, st, m, kit, sys, st.ang + Math.PI, 0)) return true;
          st.ang += Math.PI; st.n++; st.t = 0;
          return false;
        }
        st.stage = 2;
        st.cx = st.t;
        return !(m.calm > 0);
      },
      cancel(e, st, m, kit) { for (let i = 0; i < MAXW; i++) if (kit.warns[i].on && kit.warns[i].tag === 15) kit.drop(kit.warns[i]); },
    },
  };

  const ERUPT_PTS = new Float32Array(32);
  const SALVO = new Float32Array(32);   // Salve: Punkte (x, y) – höchstens 16
  const SALVO_W = new Int16Array(16);   // Salve: Warnung je Punkt (−1 = erledigt)
  // Teppich-Vorlagen je Stück (Warnung staffelt sich, der Boss überfliegt sie nacheinander) – einmal je Manöver angelegt
  const carpetCache = new Map();
  function carpetTpl(i) {
    return (m) => {
      let a = carpetCache.get(m);
      if (!a) {
        a = [];
        for (let j = 0; j < 8; j++) a.push(Object.freeze(Object.assign({}, m.zone, { warn: m.windup + m.stagger * j })));
        carpetCache.set(m, a);
      }
      return a[i];
    };
  }
  const CARPET = [carpetTpl(0), carpetTpl(1), carpetTpl(2), carpetTpl(3), carpetTpl(4), carpetTpl(5), carpetTpl(6), carpetTpl(7)];

  BossKit.W_CIRCLE = W_CIRCLE;
  BossKit.W_RECT = W_RECT;
  BossKit.W_SECTOR = W_SECTOR;
  BossKit.W_CHEV = W_CHEV;
  BossKit.W_RING = W_RING;
  BossKit.S_FROZEN = S_FROZEN;
  BossKit.S_GAZE = S_GAZE;
  BossKit.W_BAND = W_BAND;
  BossKit.HANDLERS = HANDLERS;
  BossKit.rayLength = rayLength; // Strahl bis Wand/Hindernis (rayLength.hit = Hindernis-Index), für Skript-Manöver (Vrenn, T4 A3)
  BossKit.phasesFor = phasesFor; // Phasen eines Kampfs mit der Regel 2. Begegnung (0.7 WB0), für Tests
  G.BossKit = BossKit;
  G.bossKit = new BossKit();
  G.bossScripts = G.bossScripts || {};
})();
