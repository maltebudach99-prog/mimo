// Turm der 100 Prüfungen (0.6) – Lauf-Regeln und Speicher (Slice „tower“). Reine Logik ohne DOM und ohne Zeichnen;
// Werte in js/data/tower.js (G.towerData.rules). Ebenen, Gegner, Menü und Rast-Händler folgen in T1 Teil 2 (docs/turm.md 6a, 6i).
//
// Regeln (6a): 3 Versuche, Verbrauch beim Start, Aufladung 1 je Stunde (höchstens bis max). Uhr-Schutz: lastSeen = höchste je gesehene
// Uhrzeit (wird nie kleiner); liegt die Uhr darunter, lädt nichts auf. Ein aktiver Lauf beim Laden = Tod,
// ein Lauf in der Rast überlebt das Schließen. Jeder Lauf hat eine Lauf-ID und einen Zähler seq (+1 bei Start, Rast, Rast verlassen);
// beide stehen auch im Gerätestand. Ein geladener Lauf lebt nur, wenn er in der Rast ist, seine ID die offene ID des Geräts ist und
// sein seq nicht älter ist. Damit: Kopie eines Platzes / Rast-Export nach Weiterspielen oder nach dem Tod = tot, Absturz direkt nach
// dem Start = Tod, fremdes Gerät (oder Gerätestand ohne Turm, z. B. von 0.5.1 neu geschrieben) = tot (Spez, Entscheidung offen).
//
// Speicher: Platzteil (alles unten) + Gerätestand (serializeGlobal: Versuche, lastSeen, Bestwerte, offene Lauf-ID). Beim Laden gilt
// das Gerät, aus dem Platz kommen nur höheres lastSeen und höhere Bestwerte, bei den Versuchen das Minimum (beide vorher aufgeladen) –
// so erzeugt Kopieren, Importieren oder ein Gerätestand ohne Turm nie frische Versuche.
// Prestige ruft hier nichts auf (alles bleibt). „Zurücksetzen“ (reset mit keepDevice) löscht nur den Platzteil.
// tier/unlockedTiers, firstClears, seals, cosmetics, purchases gehören schon zum Speicherformat (v: 1, geprüft und zurückgesetzt),
// gefüllt werden sie erst ab T1 Teil 2 / T5 / T6 – so braucht es dafür keine weitere Migration.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const ID = /^[a-z0-9_]{1,40}$/;      // Bereiche, Angebote, Kosmetik, Verbrauchsgüter
  const RUN_ID = /^[a-z0-9-]{3,40}$/;

  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const count = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);       // Bestände: negativ/NaN → 0
  const stamp = (v) => (Number.isFinite(v) && v > 0 ? v : 0);                    // Zeitstempel (ms)
  const intIn = (v, min, max, fallback) => (Number.isInteger(v) && v >= min && v <= max ? v : fallback);

  function flags(d) {
    const out = {};
    if (isObject(d)) for (const k of Object.keys(d)) if (ID.test(k) && d[k] === true) out[k] = true;
    return out;
  }

  class TowerSystem {
    // rules: G.towerData.rules; classes: G.classes (gültige Klassen-IDs); save(reason): sofort speichern (Start, Rast, Tod)
    // now/random nur für Tests austauschbar
    constructor({ rules, classes, save, now, random }) {
      this.rules = rules;
      this.classes = classes || {};
      this._save = save || null;
      this.now = now || (() => Date.now());
      this.random = random || Math.random;
      this.reset();
    }

    // ---------- Grundzustand ----------

    _defaultAttempts() {
      return { left: this.rules.attempts.max, nextAt: 0 };
    }

    _clearSlotPart() {
      this.unlocked = false;
      this.run = null;
      this.tier = 1;
      this.unlockedTiers = 1;
      this.firstClears = {};
      this.seals = 0; // eigene Währung, getrennt von progression.glueglue
      this.cosmetics = { titles: {}, badges: {}, frames: {} };
      this.purchases = { day: null, counts: {} };
      this.stats = { runs: 0, deaths: 0, floorsCleared: 0, bossesBeaten: 0 };
    }

    // opts.keepDevice („Zurücksetzen“): Gerätestand bleibt (sonst wäre Zurücksetzen der Weg zu neuen Versuchen); ein offener Lauf
    // endet vorher als Tod. Ohne opts (Laden ohne Slice, Fehler, neuer Platz): alles Standard, das Gerät kommt per applyGlobal.
    reset(opts) {
      if (opts && opts.keepDevice) {
        if (this.run) this._endRun(true);
      } else {
        this.attempts = this._defaultAttempts();
        this.lastSeen = 0;
        this.best = {};
        this.runId = null;
        this.runSeq = 0;
      }
      this._clearSlotPart();
    }

    // ---------- Speichern ----------

    serialize() {
      return {
        v: 1,
        unlocked: this.unlocked,
        attempts: { left: this.attempts.left, nextAt: this.attempts.nextAt }, // Kopie des Gerätestands
        lastSeen: this.lastSeen,                                               // Kopie des Gerätestands
        run: this.run ? Object.assign({}, this.run, { consumables: Object.assign({}, this.run.consumables) }) : null,
        best: this._copyBest(this.best),                                       // Kopie des Gerätestands
        tier: this.tier,
        unlockedTiers: this.unlockedTiers,
        firstClears: Object.assign({}, this.firstClears),
        seals: this.seals,
        cosmetics: { titles: Object.assign({}, this.cosmetics.titles), badges: Object.assign({}, this.cosmetics.badges), frames: Object.assign({}, this.cosmetics.frames) },
        purchases: { day: this.purchases.day, counts: Object.assign({}, this.purchases.counts) },
        stats: Object.assign({}, this.stats),
      };
    }

    // Jedes Feld einzeln prüfen; Unbrauchbares → Standard. Die offene Lauf-ID kennt nur das Gerät (applyGlobal).
    deserialize(d) {
      this.reset();
      if (!isObject(d)) return;
      const r = this.rules;
      this.unlocked = d.unlocked === true;
      this.attempts = this._readAttempts(d.attempts);
      this.lastSeen = stamp(d.lastSeen);
      this.best = this._readBest(d.best);
      this.run = this._readRun(d.run);
      this.unlockedTiers = intIn(d.unlockedTiers, 1, r.tiers, 1);
      this.tier = intIn(d.tier, 1, this.unlockedTiers, 1);
      this.firstClears = flags(d.firstClears);
      this.seals = count(d.seals);
      const c = isObject(d.cosmetics) ? d.cosmetics : {};
      this.cosmetics = { titles: flags(c.titles), badges: flags(c.badges), frames: flags(c.frames) };
      const p = isObject(d.purchases) ? d.purchases : {};
      const counts = {};
      if (isObject(p.counts)) for (const k of Object.keys(p.counts)) if (ID.test(k) && count(p.counts[k]) > 0) counts[k] = count(p.counts[k]);
      this.purchases = { day: typeof p.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.day) ? p.day : null, counts };
      const s = isObject(d.stats) ? d.stats : {};
      this.stats = { runs: count(s.runs), deaths: count(s.deaths), floorsCleared: count(s.floorsCleared), bossesBeaten: count(s.bossesBeaten) };
    }

    _readAttempts(a) {
      const max = this.rules.attempts.max;
      if (!isObject(a)) return this._defaultAttempts();
      const left = Number.isFinite(a.left) ? Math.max(0, Math.min(max, Math.floor(a.left))) : 0; // NaN → 0 (vorsichtig)
      return { left, nextAt: left >= max ? 0 : stamp(a.nextAt) };
    }

    _readBest(b) {
      const out = {};
      if (!isObject(b)) return out;
      for (const classId of Object.keys(b)) {
        if (!this.classes[classId] || !isObject(b[classId])) continue;
        for (const tier of Object.keys(b[classId])) {
          const t = Number(tier);
          const e = b[classId][tier];
          if (!Number.isInteger(t) || t < 1 || t > this.rules.tiers || String(t) !== tier || !isObject(e)) continue;
          const floor = intIn(e.floor, 1, this.rules.floors, 0);
          if (!floor) continue;
          if (!out[classId]) out[classId] = {};
          out[classId][t] = { floor, at: stamp(e.at) };
        }
      }
      return out;
    }

    // Ungültiger Lauf → null (der Versuch ist ohnehin verbraucht, es gibt nichts zu gewinnen)
    _readRun(d) {
      const r = this.rules;
      if (!isObject(d) || d.active !== true || typeof d.id !== 'string' || !RUN_ID.test(d.id)) return null;
      if (!Number.isInteger(d.seq) || d.seq < 1 || !this.classes[d.classId]) return null;
      const consumables = {};
      if (isObject(d.consumables)) {
        for (const k of Object.keys(d.consumables)) {
          const n = Math.min(r.run.maxConsumableStack, count(d.consumables[k]));
          if (ID.test(k) && n > 0) consumables[k] = n;
        }
      }
      return {
        id: d.id,
        seq: d.seq,
        active: true,
        resting: d.resting === true,
        floor: intIn(d.floor, 0, r.floors, 0), // höchste geschaffte Ebene (0 = noch keine)
        tier: intIn(d.tier, 1, r.tiers, 1),
        classId: d.classId,
        startedAt: stamp(d.startedAt),
        level: Number.isInteger(d.level) && d.level >= 1 ? d.level : 1,
        consumables,
      };
    }

    _copyBest(best) {
      const out = {};
      for (const c of Object.keys(best)) {
        out[c] = {};
        for (const t of Object.keys(best[c])) out[c][t] = { floor: best[c][t].floor, at: best[c][t].at };
      }
      return out;
    }

    // ---------- Gerätestand (für alle Plätze) ----------

    serializeGlobal() {
      return {
        attempts: { left: this.attempts.left, nextAt: this.attempts.nextAt },
        lastSeen: this.lastSeen,
        best: this._copyBest(this.best),
        runId: this.runId,
        runSeq: this.runSeq,
      };
    }

    // d = Gerätestand oder null (neues Gerät; oder 0.5.1 hat den Gerätestand ohne „tower“ neu geschrieben) → Standardwerte des Geräts,
    // aber immer mit dem Platz zusammengeführt: Versuche = Minimum (beide zuerst mit der Schutz-Uhr aufgeladen), lastSeen und
    // Bestwerte = Maximum. Die offene Lauf-ID kommt nur vom Gerät.
    applyGlobal(d) {
      const dev = isObject(d) ? d : {};
      this.lastSeen = Math.max(this.lastSeen, stamp(dev.lastSeen));
      const t = this._time();
      const mine = this._recharged(this.attempts, t);
      const device = this._recharged(isObject(dev.attempts) ? this._readAttempts(dev.attempts) : this._defaultAttempts(), t);
      this.attempts = mine.left !== device.left ? (mine.left < device.left ? mine : device) : { left: mine.left, nextAt: Math.max(mine.nextAt, device.nextAt) };
      const best = this._readBest(dev.best);
      for (const c of Object.keys(this.best)) {
        for (const tier of Object.keys(this.best[c])) {
          const e = this.best[c][tier];
          if (!best[c]) best[c] = {};
          if (!best[c][tier] || best[c][tier].floor < e.floor) best[c][tier] = { floor: e.floor, at: e.at };
        }
      }
      this.best = best;
      this.runId = typeof dev.runId === 'string' && RUN_ID.test(dev.runId) ? dev.runId : null;
      this.runSeq = this.runId && Number.isInteger(dev.runSeq) && dev.runSeq >= 0 ? dev.runSeq : 0;
    }

    // ---------- Uhr und Versuche ----------

    // Geschützte Zeit: nie kleiner als lastSeen (zurückgestellte Uhr lädt nichts auf, bis die echte Zeit wieder vorbei ist).
    // Bewusst ohne Obergrenze: Eine Grenze würde lastSeen senken und zusammen mit der nextAt-Prüfung beim Zurückstellen aufladen.
    _time() {
      const now = this.now();
      const t = Math.max(now, this.lastSeen);
      this.lastSeen = t;
      return t;
    }

    // Versuche bis zur Zeit t aufladen (Kopie). Verpasste Stunden zählen, höchstens bis max.
    _recharged(a, t) {
      const { max, rechargeMs } = this.rules.attempts;
      let left = a.left;
      let nextAt = a.nextAt;
      if (left >= max) return { left: max, nextAt: 0 };
      if (!(nextAt > 0) || nextAt > t + rechargeMs) nextAt = t + rechargeMs; // fehlt oder unplausibel weit weg
      if (t >= nextAt) {
        const n = Math.floor((t - nextAt) / rechargeMs) + 1;
        left = Math.min(max, left + n);
        nextAt = left >= max ? 0 : nextAt + n * rechargeMs;
      }
      return { left, nextAt };
    }

    refresh() {
      this.attempts = this._recharged(this.attempts, this._time());
      return this.attempts.left;
    }

    attemptsLeft() {
      return this.refresh();
    }

    // ms bis zum nächsten Versuch (0 = voll)
    nextAttemptIn() {
      this.refresh();
      return this.attempts.nextAt ? Math.max(0, this.attempts.nextAt - this.lastSeen) : 0;
    }

    // ---------- Freischaltung ----------

    // Dauerhafter Merker: nach dem ersten Sieg über den Freischalt-Boss (bossKills bleibt über Prestige). true = gerade neu
    checkUnlock(bossKills) {
      if (this.unlocked || !isObject(bossKills) || !(bossKills[this.rules.unlock.bossId] >= 1)) return false;
      this.unlocked = true;
      return true;
    }

    // ---------- Lauf ----------

    canStart(classId) {
      return this.unlocked && !this.run && !!this.classes[classId] && this.refresh() >= 1;
    }

    // Verbraucht einen Versuch und speichert sofort (Schließen/Absturz danach = Tod). null = nicht möglich
    startRun({ classId, level, tier }) {
      if (!this.canStart(classId)) return null;
      const t = this.lastSeen;
      const { max, rechargeMs } = this.rules.attempts;
      if (this.attempts.left >= max) this.attempts.nextAt = t + rechargeMs;
      this.attempts.left -= 1;
      const id = `${Math.floor(t).toString(36)}-${Math.floor(this.random() * 2176782336).toString(36)}`;
      this.run = {
        id,
        seq: 1,
        active: true,
        resting: false,
        floor: 0,
        tier: intIn(tier, 1, this.unlockedTiers, 1),
        classId,
        startedAt: this.now(),
        level: Number.isInteger(level) && level >= 1 ? level : 1,
        consumables: {},
      };
      this.runId = id;
      this.runSeq = 1;
      this.stats.runs += 1;
      this._persist();
      return this.run;
    }

    _bump() {
      this.run.seq += 1;
      this.runSeq = this.run.seq;
      this._persist();
    }

    // Ebene geschafft (nur die nächste). 'rest' = Rast möglich (nach einem Boss), 'done' = alle Ebenen geschafft (Lauf endet), sonst 'next'
    clearFloor(floor) {
      const run = this.run;
      const r = this.rules;
      if (!run || run.resting || floor !== run.floor + 1 || floor > r.floors) return null;
      run.floor = floor;
      this.stats.floorsCleared += 1;
      if (floor % r.floorsPerZone === 0) this.stats.bossesBeaten += 1;
      if (floor >= r.floors) {
        this._endRun(false);
        this._persist();
        return 'done';
      }
      return floor % r.rest.everyFloors === 0 ? 'rest' : 'next';
    }

    // Rast nach einem Boss: sauber speichern, Schließen ist ab jetzt kein Tod
    rest() {
      const run = this.run;
      if (!run || run.resting || run.floor < 1 || run.floor % this.rules.rest.everyFloors !== 0) return false;
      run.resting = true;
      this._bump();
      return true;
    }

    // Weiter in die nächste Ebene: ab jetzt wieder Schließen = Tod; ältere Kopien des Laufs (gleiche ID, kleineres seq) sind tot
    leaveRest() {
      if (!this.run || !this.run.resting) return false;
      this.run.resting = false;
      this._bump();
      return true;
    }

    // Tod im Lauf (Siegel und Beute bleiben)
    die() {
      if (!this.run) return false;
      this._endRun(true);
      this._persist();
      return true;
    }

    // Nach jedem Laden/Import (saveManager 'loaded'): aktiver Lauf, fremde/beendete ID oder älteres seq = Tod. true = geändert (speichern)
    afterLoad() {
      const run = this.run;
      if (!run) return false;
      if (run.resting && run.id === this.runId && run.seq >= this.runSeq) {
        // Lebt: seq +1 (gilt auch, wenn der Platz nach einem Absturz neuer ist als das Gerät). Damit ist jede andere Kopie dieser
        // Rast (kopierter Platz, Export) ab jetzt tot – zwei Rasten desselben Laufs nebeneinander gibt es nicht.
        run.seq += 1;
        this.runSeq = run.seq;
        return true;
      }
      this._endRun(true);
      return true;
    }

    // Lauf beenden: Bestwert (höchste geschaffte Ebene je Klasse und Stufe), offene ID des Geräts schließen
    _endRun(death) {
      const run = this.run;
      if (run.floor > 0) {
        const byClass = this.best[run.classId] || (this.best[run.classId] = {});
        const old = byClass[run.tier];
        if (!old || old.floor < run.floor) byClass[run.tier] = { floor: run.floor, at: this.now() };
      }
      if (death) this.stats.deaths += 1;
      if (run.id === this.runId) {
        this.runId = null;
        this.runSeq = 0;
      }
      this.run = null;
    }

    _persist() {
      if (this._save) this._save('tower');
    }
  }

  G.TowerSystem = TowerSystem;
})();
