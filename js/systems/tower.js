// Turm der 100 Prüfungen (0.6) – Lauf-Regeln und Speicher (Slice „tower“). Reine Logik ohne DOM und ohne Zeichnen;
// Werte in js/data/tower.js (G.towerData.rules). Ebenen, Gegner, Menü und Rast-Händler folgen in T1 Teil 2 (docs/turm.md 6a, 6i).
//
// Regeln (6a): 3 Versuche, Verbrauch beim Start, Aufladung 1 je Stunde (höchstens bis max). Uhr-Schutz: lastSeen = höchste je gesehene
// Uhrzeit (wird nie kleiner); liegt die Uhr darunter, lädt nichts auf. Ein aktiver Lauf beim Laden = Tod,
// ein Lauf in der Rast überlebt das Schließen. Jeder Lauf hat eine Lauf-ID und einen Zähler seq (+1 bei Start, Rast, Rast verlassen);
// beide stehen auch im Gerätestand. Ein geladener Lauf lebt nur, wenn er in der Rast ist, seine ID die offene ID des Geräts ist und
// sein seq nicht älter ist. Damit: Kopie eines Platzes / Rast-Export nach Weiterspielen oder nach dem Tod = tot, Absturz direkt nach
// dem Start = Tod, fremdes Gerät (oder Gerätestand ohne Turm, z. B. von 0.5.1 neu geschrieben) = tot (Entscheidung des Nutzers
// 13.12.2026: Variante 1, streng; kein neuer Speicherschlüssel, GLOBAL_FORMAT bleibt 1).
//
// Speicher: Platzteil (alles unten) + Gerätestand (serializeGlobal: Versuche, lastSeen, Bestwerte, offene Lauf-ID). Beim Laden gilt
// das Gerät, aus dem Platz kommen nur höheres lastSeen und höhere Bestwerte, bei den Versuchen das Minimum (beide vorher aufgeladen) –
// so erzeugt Kopieren, Importieren oder ein Gerätestand ohne Turm nie frische Versuche.
// Prestige ruft nur onPrestige auf (gekaufte epische Waren wieder kaufbar), sonst bleibt alles. „Zurücksetzen“ (reset mit keepDevice) löscht nur den Platzteil.
// tier/unlockedTiers, firstClears, seals, cosmetics, purchases gehören schon zum Speicherformat (v: 1, geprüft und zurückgesetzt),
// gefüllt werden sie erst ab T1 Teil 2 / T5 / T6 – so braucht es dafür keine weitere Migration.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const ID = /^[a-z0-9_]{1,40}$/;      // Bereiche, Angebote, Kosmetik, Verbrauchsgüter
  const RUN_ID = /^[a-z0-9-]{3,40}$/;
  const ALL_IN_ONE = Object.freeze([1]); // Stufe II/III (0.7.1): ein Schub mit allen Gegnern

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
    // rules: G.towerData.rules; data: G.towerData (Kurve, Stufen, Bereiche – optional, für Ebenen); classes: G.classes (gültige
    // Klassen-IDs); save(reason): sofort Platz UND Gerätestand speichern (Start, Rast, Tod) → true nur, wenn beides geschrieben ist.
    // now (Uhrzeit), clock (monotone Spielzeit in ms) und random nur für Tests austauschbar.
    constructor({ rules, data, classes, save, now, clock, random }) {
      this.rules = rules;
      this.data = data || null;
      this.classes = classes || {};
      this._save = save || null;
      this.now = now || (() => Date.now());
      this.clock = clock || (() => (typeof performance !== 'undefined' ? performance.now() : Date.now()));
      this.random = random || Math.random;
      this._lastClock = this.clock();
      this._ended = new Set();  // in diesem Tab beendete Lauf-IDs (mergeGlobal übernimmt sie nie wieder aus dem Speicher)
      this.saved = true;       // false: letzter Start/Rast-Schritt nicht vollständig gesichert (Rast-Ansicht „Erneut versuchen“)
      this.lastError = null;   // 'save' = Speichern misslungen, 'rollback' = auch das Zurückschreiben misslang, 'foreign' = anderer Lauf offen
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
      this.newTier = 0; // nur Laufzeit: eben freigeschaltete Stufe (Ebene 100 geschafft), main.js zeigt den Hinweis und setzt 0
      this.firstClears = {};
      this.seals = 0; // eigene Währung, getrennt von progression.glueglue
      this.earned = { floor: 0, run: 0, kills: 0 }; // nur Laufzeit: Siegel der letzten Ebene / des Laufs, Siegel-Anteile der Gegner dieser Ebene
      this.cosmetics = { titles: {}, badges: {}, frames: {}, badge: null, frame: null }; // badge/frame = angelegt (seit Format 22)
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
        cosmetics: { titles: Object.assign({}, this.cosmetics.titles), badges: Object.assign({}, this.cosmetics.badges), frames: Object.assign({}, this.cosmetics.frames), badge: this.cosmetics.badge, frame: this.cosmetics.frame },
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
      this.cosmetics = { titles: flags(c.titles), badges: flags(c.badges), frames: flags(c.frames), badge: null, frame: null };
      if (typeof c.badge === 'string' && this.cosmetics.badges[c.badge]) this.cosmetics.badge = c.badge; // nur Gekauftes anlegbar
      if (typeof c.frame === 'string' && this.cosmetics.frames[c.frame]) this.cosmetics.frame = c.frame;
      const p = isObject(d.purchases) ? d.purchases : {};
      const counts = {};
      if (isObject(p.counts)) for (const k of Object.keys(p.counts)) if (ID.test(k) && count(p.counts[k]) > 0) counts[k] = count(p.counts[k]);
      // Vorrat (Trank/Buffs) nie über das Kauf-Maximum (manipulierte Stände); T6 Teil 2
      const S = this.data.shop;
      for (const k of Object.keys(counts)) if (k.indexOf('stock_') === 0) counts[k] = Math.min(counts[k], k === 'stock_' + S.potion.id ? S.potion.stock : S.buffStock);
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
          out[classId][t] = { floor, at: stamp(e.at), start: this._readStart(e.start, floor) };
        }
      }
      return out;
    }

    // Start-Ebene eines Laufs/Bestwerts (T7, Rangliste): Bereichsanfang 1, 11 … 91, höchstens eine Ebene über dem Geschafften; fehlt = 1 (alte Stände)
    _readStart(v, floor) {
      const per = this.rules.floorsPerZone;
      return Number.isInteger(v) && v >= 1 && (v - 1) % per === 0 && v <= this.rules.floors && v <= floor + 1 ? v : 1;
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
        start: this._readStart(d.start, intIn(d.floor, 0, r.floors, 0)),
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
        for (const t of Object.keys(best[c])) out[c][t] = { floor: best[c][t].floor, at: best[c][t].at, start: best[c][t].start || 1 };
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
          if (!best[c][tier] || best[c][tier].floor < e.floor) best[c][tier] = { floor: e.floor, at: e.at, start: e.start || 1 };
        }
      }
      this.best = best;
      this.runId = typeof dev.runId === 'string' && RUN_ID.test(dev.runId) ? dev.runId : null;
      this.runSeq = this.runId && Number.isInteger(dev.runSeq) && dev.runSeq >= 0 ? dev.runSeq : 0;
    }

    // ---------- Uhr und Versuche ----------

    // Geschützte Zeit: nie kleiner als lastSeen. Liegt die Uhr dahinter (zurückgestellt), zählt die gespielte Zeit (monotone Uhr)
    // weiter – also 1 Versuch je Spielstunde, aber keine Aufladung durch Hin- und Herstellen (lastSeen bleibt vorn).
    // Bewusst ohne Obergrenze: Eine Grenze würde lastSeen senken und zusammen mit der nextAt-Prüfung beim Zurückstellen aufladen.
    // Grenze (hingenommen): Uhr vorstellen lädt wie echtes Warten auf (höchstens bis max).
    _time() {
      const wall = this.now();
      const mono = this.clock();
      const played = Number.isFinite(mono) && mono > this._lastClock ? mono - this._lastClock : 0;
      if (Number.isFinite(mono)) this._lastClock = mono; // in jedem Zweig nachführen (sonst zählt Spielzeit doppelt)
      this.lastSeen = wall >= this.lastSeen ? wall : this.lastSeen + played;
      return this.lastSeen;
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

    // ---------- Quillons Kammer (T6 Teil 1) ----------
    // Angebote: Bereichs-Ausrüstung „gear_<Bereich>_<Seltenheit>_<Teil>“ (je einmal, purchases.counts) und Kauf-Titel (cosmetics.titles).
    // Keine neuen Speicherfelder: purchases und cosmetics gehören seit v: 1 zum Platzteil.
    shopOffers() {
      const S = this.data.shop, per = this.rules.floorsPerZone, out = [];
      this.data.zones.forEach((z, i) => {
        for (const rarity of ['epic', 'legendary']) {
          for (const part of S.parts) {
            const id = `gear_${z.id}_${rarity}_${part}`;
            out.push({ id, kind: 'gear', zone: z.id, zoneIndex: i, rarity, part, price: S.gear[rarity].base + S.gear[rarity].perZone * i, ilvl: this.data.curve.itemLevel.base + this.data.curve.itemLevel.perFloor * (i + 1) * per,
              open: !!this.firstClears[z.id], bought: (this.purchases.counts[id] || 0) > 0 });
          }
        }
      });
      for (const c of S.titles) out.push({ id: 'cos_' + c.id, kind: 'title', title: c.id, price: c.price, open: true, bought: !!this.cosmetics.titles[c.id] });
      // T6 Teil 2: Vorräte (Trank, Buffs), Materialien (Tagesgrenze), Abzeichen, Namensrahmen
      const P = S.potion, st = (id) => this.purchases.counts['stock_' + id] || 0;
      out.push({ id: 'use_' + P.id, kind: 'potion', item: P.id, price: P.price, open: true, bought: false, stock: st(P.id), max: P.stock });
      for (const b of S.buffs) out.push({ id: 'use_' + b.id, kind: 'buff', item: b.id, price: b.price, open: true, bought: false, stock: st(b.id), max: S.buffStock, def: b });
      const today = this.dayKey(), M = S.materials;
      this.data.zones.forEach((z, i) => {
        const m = M.zones[z.id];
        if (!m) return;
        const id = 'mat_' + z.id;
        out.push({ id, kind: 'material', zone: z.id, zoneIndex: i, material: m.id, n: m.n, price: M.price.base + M.price.perZone * i, open: !!this.firstClears[z.id],
          bought: this.purchases.day === today && (this.purchases.counts[id] || 0) > 0 });
      });
      for (const c of S.badges) out.push({ id: 'badge_' + c.id, kind: 'badge', item: c.id, name: c.name, icon: c.icon, price: c.price, open: true, bought: !!this.cosmetics.badges[c.id], worn: this.cosmetics.badge === c.id });
      for (const c of S.frames) out.push({ id: 'frame_' + c.id, kind: 'frame', item: c.id, name: c.name, color: c.color, price: c.price, open: true, bought: !!this.cosmetics.frames[c.id], worn: this.cosmetics.frame === c.id });
      return out;
    }

    // Kalendertag (Ortszeit) für die Tagesgrenze der Materialien
    dayKey() {
      const d = new Date(this.now());
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    // Abzeichen/Rahmen anlegen (id) oder ablegen (null); nur Gekauftes. kind 'badge' | 'frame'
    wearCosmetic(kind, id) {
      const owned = kind === 'badge' ? this.cosmetics.badges : kind === 'frame' ? this.cosmetics.frames : null;
      if (!owned || (id !== null && !owned[id])) return false;
      this.cosmetics[kind] = id;
      return true;
    }

    // Verbrauch im Lauf (nur in einer Ebene; main.js prüft den Ort). Trank: Vorrat −1, höchstens perRun je Lauf → true/Grund.
    usePotion() {
      const P = this.data.shop.potion, run = this.run, key = 'stock_' + P.id;
      if (!run || run.resting) return 'place';
      if ((run.consumables[P.id] || 0) >= P.perRun) return 'limit';
      if (!(this.purchases.counts[key] > 0)) return 'none';
      this.purchases.counts[key] -= 1;
      if (this.purchases.counts[key] <= 0) delete this.purchases.counts[key];
      run.consumables[P.id] = (run.consumables[P.id] || 0) + 1;
      return true;
    }

    // Buffs: alle vorrätigen, die in diesem Lauf noch nicht benutzt wurden (je Art 1) → Liste der Buff-Daten (leer = keiner)
    useBuffs() {
      const run = this.run, out = [];
      if (!run || run.resting) return out;
      for (const b of this.data.shop.buffs) {
        const key = 'stock_' + b.id;
        if (run.consumables[b.id] || !(this.purchases.counts[key] > 0)) continue;
        this.purchases.counts[key] -= 1;
        if (this.purchases.counts[key] <= 0) delete this.purchases.counts[key];
        run.consumables[b.id] = 1;
        out.push(b);
      }
      return out;
    }

    // Prestige (Nutzer 23.12.2026): gekaufte EPISCHE Teile darf man danach wieder kaufen (Prestige entfernt sie aus dem Inventar);
    // Legendäres und Titel bleiben einmalig. Gibt die Zahl freigegebener Waren zurück.
    onPrestige() {
      let n = 0;
      for (const o of this.shopOffers()) if (o.kind === 'gear' && o.rarity === 'epic' && this.purchases.counts[o.id]) { delete this.purchases.counts[o.id]; n++; }
      return n;
    }

    shopOffer(id) {
      return this.shopOffers().find((o) => o.id === id) || null;
    }

    // null = kaufbar, sonst Grund: 'unknown' | 'locked' | 'bought' | 'daily' | 'stock' | 'seals'
    shopError(id) {
      const o = this.shopOffer(id);
      if (!o) return 'unknown';
      if (o.bought) return o.kind === 'material' ? 'daily' : 'bought';
      if (!o.open) return 'locked';
      if ((o.kind === 'potion' || o.kind === 'buff') && o.stock >= o.max) return 'stock';
      if (this.seals < o.price) return 'seals';
      return null;
    }

    // grant(offer) legt die Ware ab (Gegenstand ins Inventar); falsch = nichts gekauft. Siegel erst danach abziehen, nie unter 0.
    buy(id, grant) {
      const err = this.shopError(id);
      if (err) return { ok: false, error: err };
      const o = this.shopOffer(id);
      const got = grant ? grant(o) : true;
      if (!got) return { ok: false, error: 'grant' };
      this.seals = Math.max(0, this.seals - o.price);
      if (o.kind === 'title') this.cosmetics.titles[o.title] = true;
      else if (o.kind === 'badge') this.cosmetics.badges[o.item] = true;
      else if (o.kind === 'frame') this.cosmetics.frames[o.item] = true;
      else if (o.kind === 'potion' || o.kind === 'buff') this.purchases.counts['stock_' + o.item] = o.stock + 1;
      else if (o.kind === 'material') {
        const today = this.dayKey();
        if (this.purchases.day !== today) { // neuer Tag: Tageszähler der Materialien leeren
          for (const k of Object.keys(this.purchases.counts)) if (k.indexOf('mat_') === 0) delete this.purchases.counts[k];
          this.purchases.day = today;
        }
        this.purchases.counts[o.id] = 1;
      } else this.purchases.counts[o.id] = 1;
      return { ok: true, offer: o, got };
    }

    // Turmsiegel zurückgeben (0.8 W4: Verbessern rückgängig, weil das Speichern misslang) – zählt nicht als verdient (earned)
    refundSeals(n) {
      this.seals += Math.max(0, Math.round(n));
    }

    // Turmsiegel ausgeben (Aufwerten der Turm-Ausrüstung im Crafting, 6l V1); false = zu wenig, nichts abgezogen
    spendSeals(n) {
      const k = Math.max(0, Math.round(n));
      if (k > this.seals) return false;
      this.seals -= k;
      return true;
    }

    // ---------- Lauf ----------

    // Wählbare Start-Ebene (Nutzer 22.12.2026, Turm-Menü): nur der Anfang eines Bereichs (1, 11 … 91), frei, sobald der Boss davor mit
    // DIESER Klasse auf dieser Stufe besiegt ist (abgeleitet aus best, kein eigenes Speicherfeld). → höchste erlaubte Start-Ebene
    maxStart(classId, tier = 1) {
      const per = this.rules.floorsPerZone;
      const b = this.best[classId] && this.best[classId][tier];
      return Math.min(this.data.zones.length - 1, Math.floor((b ? b.floor : 0) / per)) * per + 1;
    }

    canStartAt(classId, start, tier = 1) {
      return Number.isInteger(start) && start >= 1 && (start - 1) % this.rules.floorsPerZone === 0 && start <= this.maxStart(classId, tier);
    }

    canStart(classId) {
      return this.unlocked && !this.run && !!this.classes[classId] && this.refresh() >= 1;
    }

    // saveManager ruft das vor jedem Schreiben des Gerätestands auf, main.js zusätzlich vor dem Start (d = was gerade im Speicher steht). Ein zweiter Tab schreibt so
    // nie alte Werte zurück: Versuche = Minimum, lastSeen/Bestwerte = Maximum. Lauf-ID: Hat dieser Tab selbst einen Lauf, gilt
    // seine; sonst bleibt die offene ID des Speichers stehen (Lauf in einem anderen Tab/Platz) – außer dieser Tab hat sie beendet.
    mergeGlobal(d) {
      if (!isObject(d) || this._rollingBack) return; // Zurückrollen nach misslungenem Start: eigener Stand gilt
      const mine = { runId: this.runId, runSeq: this.runSeq };
      this.applyGlobal(Object.assign({}, d, { runId: mine.runId, runSeq: mine.runSeq }));
      const devId = typeof d.runId === 'string' && RUN_ID.test(d.runId) ? d.runId : null;
      const devSeq = Number.isInteger(d.runSeq) && d.runSeq >= 0 ? d.runSeq : 0;
      if (this.run || (mine.runId && mine.runId === devId)) {
        this.runId = mine.runId;
        this.runSeq = Math.max(mine.runSeq, mine.runId && devId === mine.runId ? devSeq : 0);
      } else {
        // ohne eigenen Lauf spiegelt runId nur den Speicher (eine selbst beendete ID nie wieder)
        const open = devId && !this._ended.has(devId);
        this.runId = open ? devId : null;
        this.runSeq = open ? devSeq : 0;
      }
    }

    // Verbraucht einen Versuch und speichert sofort Gerät + Platz (Schließen/Absturz danach = Tod). null = nicht möglich;
    // misslingt das Speichern, wird alles zurückgenommen (lastError 'save'; 'rollback', wenn auch das Zurückschreiben misslang –
    // dann ist der Versuch im Gerät womöglich verbraucht, ein Lauf liegt aber nirgends).
    // start = erste Ebene des Laufs (Standard 1; nur erlaubte Bereichsanfänge, siehe maxStart)
    startRun({ classId, level, tier, start }) {
      this.lastError = null;
      this.failedRunId = null;
      if (!this.canStart(classId)) return null;
      const first = start === undefined ? 1 : start;
      if (!this.canStartAt(classId, first, intIn(tier, 1, this.unlockedTiers, 1))) return null;
      const before = {
        attempts: { left: this.attempts.left, nextAt: this.attempts.nextAt },
        runId: this.runId,
        runSeq: this.runSeq,
        stats: Object.assign({}, this.stats),
        tier: this.tier,
      };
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
        floor: first - 1, // geschaffte Ebene vor dem Start (Bereichsanfang: Ebene davor gilt als geschafft)
        start: first, // für die Rangliste (T7)
        tier: intIn(tier, 1, this.unlockedTiers, 1),
        classId,
        startedAt: this.now(),
        level: Number.isInteger(level) && level >= 1 ? level : 1,
        consumables: {},
      };
      this.runId = id;
      this.runSeq = 1;
      this.tier = this.run.tier; // zuletzt gewählte Stufe (Vorauswahl im Turm-Menü)
      this.stats.runs += 1;
      this.earned = { floor: 0, run: 0, kills: 0 };
      if (this._persist()) return this.run;
      this.run = null;
      this.attempts = before.attempts;
      this.runId = before.runId;
      this.runSeq = before.runSeq;
      this.stats = before.stats;
      this.tier = before.tier;
      this._ended.add(id);
      this.failedRunId = id; // main.js prüft damit, ob der Gerätestand den Start trotzdem enthält
      this._rollingBack = true;
      try {
        this.lastError = this._persist() ? 'save' : 'rollback';
      } finally {
        this._rollingBack = false;
      }
      this.saved = true;
      return null;
    }

    // seq +1 und speichern. Misslingt es, bleibt das neue seq im Speicher (nie dasselbe seq mit anderem Inhalt) – jede halb
    // geschriebene Kopie ist dann älter als der nächste Versuch.
    _bump() {
      this.run.seq += 1;
      this.runSeq = this.run.seq;
      return this._persist();
    }

    // Ebene geschafft (nur die nächste). 'rest' = Rast möglich (nach einem Boss), 'done' = alle Ebenen geschafft (Lauf endet), sonst 'next'
    clearFloor(floor) {
      const run = this.run;
      const r = this.rules;
      if (!run || run.resting || floor !== run.floor + 1 || floor > r.floors) return null;
      this.earned.floor = 0;
      this._addSeals(this.floorSeals(floor, run.tier) + this._takeKills());
      run.floor = floor;
      this.stats.floorsCleared += 1;
      if (floor % r.floorsPerZone === 0) this.stats.bossesBeaten += 1;
      if (floor >= r.floors) {
        if (run.tier >= this.unlockedTiers && this.unlockedTiers < r.tiers) this.newTier = this.unlockedTiers = run.tier + 1; // Stufe II/III frei (turm.md 6b)
        this._endRun(false);
        this._persist();
        return 'done';
      }
      return floor % r.rest.everyFloors === 0 ? 'rest' : 'next';
    }

    // Rast nach einem Boss: sauber speichern, Schließen ist ab jetzt kein Tod – aber nur, wenn Platz UND Gerät geschrieben sind.
    // Rückgabe: 'saved' | 'unsaved' (in der Rast, noch nicht gesichert → resave()) | false (keine Rast möglich)
    rest() {
      const run = this.run;
      if (!run || run.resting || run.floor < 1 || run.floor % this.rules.rest.everyFloors !== 0) return false;
      run.resting = true;
      this.saved = this._bump();
      return this.saved ? 'saved' : 'unsaved';
    }

    // „Erneut versuchen“ in der Rast (immer mit neuem seq). true = jetzt gesichert
    resave() {
      if (!this.run || !this.run.resting) return false;
      this.saved = this._bump();
      return this.saved;
    }

    // Ein normales Speichern (Autosave) ist gelungen: auch die Rast steht damit im Platz und im Gerät
    markSaved() {
      if (this.run && this.run.resting) this.saved = true;
    }

    // Weiter in die nächste Ebene: ab jetzt wieder Schließen = Tod; ältere Kopien des Laufs (gleiche ID, kleineres seq) sind tot.
    // Misslingt das Speichern, bleibt der Lauf in der Rast (mit noch neuerem seq, erneut gespeichert) → false
    leaveRest() {
      if (!this.run || !this.run.resting) return false;
      this.run.resting = false;
      if (this._bump()) {
        this.saved = true;
        return true;
      }
      this.run.resting = true;
      this.saved = this._bump();
      return false;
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

    // ---------- Turmsiegel und Beute (T5 Teil 1, Werte in G.towerData.loot) ----------

    _addSeals(n) {
      const k = Math.max(0, Math.round(n));
      this.seals += k;
      this.earned.floor += k;
      this.earned.run += k;
      return k;
    }

    // Siegel für das Schaffen der Ebene n (Boss-Ebene mit Boss-Anteil), × Siegel-Faktor der Stufe; Erst-Abschluss kommt in firstClear dazu
    floorSeals(n, tier) {
      const S = this.data.loot.seals;
      const base = S.floor.base + S.floor.perFloor * n + (this.isBossFloor(n) ? S.boss.base + S.boss.perZone * this.zoneNumber(n) : 0);
      return base * this.difficulty(tier || 1).seals;
    }

    // Gegner einer Ebene: Bruchteile sammeln, gutgeschrieben beim Schaffen der Ebene bzw. am Laufende (Diener und Boss zählen hier nicht)
    killSeals(category) {
      if (!this.run || this.run.resting) return;
      const K = this.data.loot.seals.kill;
      this.earned.kills += category === 'boss' ? 0 : category === 'elite' || category === 'miniboss' ? K[category] : K.normal;
    }

    _takeKills() {
      const f = this.difficulty(this.run.tier).seals;
      const k = Math.floor(this.earned.kills * f + 1e-6); // 1e-6: zehnmal 0,1 ist als Gleitkommazahl knapp unter 1
      this.earned.kills = Math.max(0, this.earned.kills - k / f); // Rest zählt für die nächste Ebene weiter
      return k;
    }

    // Erster Boss-Sieg im Bereich der Ebene n (je Spielstand einmal, über alle Stufen): Merker setzen, Siegel gutschreiben → Seltenheit des Teils oder null
    firstClear(n) {
      if (!this.isBossFloor(n)) return null;
      const z = this.zoneOf(n), b = this.zoneNumber(n), F = this.data.loot.firstClear;
      if (this.firstClears[z.id]) return null;
      this.firstClears[z.id] = true;
      this._addSeals(this.data.loot.seals.firstClear.perZone * b);
      return b >= this.data.zones.length ? F.last : F.rarity;
    }

    // Eigene Beutetabelle für Boss/Mini-Boss der Ebene n, sonst null (normale Tabelle des Hauptspiels)
    lootTable(category, n) {
      const list = this.data.loot[category];
      if (!Array.isArray(list)) return null;
      const b = Math.min(this.data.zones.length, this.zoneNumber(n));
      return list.find((t) => b >= t.zones[0] && b <= t.zones[1]) || null;
    }

    // Lauf beenden: Bestwert (höchste geschaffte Ebene je Klasse und Stufe), offene ID des Geräts schließen
    _endRun(death) {
      const run = this.run;
      if (this.earned.kills > 0) this._addSeals(this._takeKills()); // Gegner der angefangenen Ebene
      if (run.floor > 0) {
        const byClass = this.best[run.classId] || (this.best[run.classId] = {});
        const old = byClass[run.tier];
        this._addSeals(this.data.loot.seals.best * Math.max(0, run.floor - (old ? old.floor : 0))); // neue Bestleistung
        if (!old || old.floor < run.floor) byClass[run.tier] = { floor: run.floor, at: this.now(), start: run.start || 1 };
      }
      if (death) this.stats.deaths += 1;
      this._ended.add(run.id); // nie wieder aus dem Speicher übernehmen (mergeGlobal)
      if (run.id === this.runId) {
        this.runId = null;
        this.runSeq = 0;
      }
      this.run = null;
    }

    _persist() {
      return this._save ? !!this._save('tower') : true;
    }

    // ---------- Kurve (docs/turm.md 6b, Werte in G.towerData.curve) – ohne Obergrenze bei n = 100 ----------
    // H(n)/D(n) enthalten G.balance (enemyHp/enemyDamage), Welt-Leben und normalDamageFactor schon: nicht noch einmal einrechnen.

    hpAt(n) {
      const c = this.data.curve.hp;
      return c.base * Math.exp(c.growth * (n - 1));
    }

    damageAt(n) {
      const c = this.data.curve.damage;
      return c.base * Math.exp(c.growth * (n - 1));
    }

    // Bereich (1 …) einer Ebene; über Ebene 100 hinaus zählt die Kurve weiter, die Daten des letzten Bereichs gelten
    zoneNumber(n) {
      return Math.floor((n - 1) / this.rules.floorsPerZone) + 1;
    }

    zoneOf(n) {
      const zones = this.data.zones;
      return zones[Math.min(zones.length, this.zoneNumber(n)) - 1];
    }

    // Boss-Leben (absolut): (hpBase + hpPerZone·(b−1)) · H(10·b) · Rollenfaktor
    bossHpAt(b, role) {
      const c = this.data.curve.boss;
      return (c.hpBase + c.hpPerZone * (b - 1)) * this.hpAt(this.rules.floorsPerZone * b) * (role || 1);
    }

    budgetAt(n) {
      const c = this.data.curve.budget;
      const k = n - 1;
      return c.base + c.linear * k + c.quadratic * k * k;
    }

    eliteAt(n) {
      const c = this.data.curve.elite;
      return c.start + (c.end - c.start) * Math.min(1, Math.max(0, (n - 1) / (this.rules.floors - 1)));
    }

    isBossFloor(n) {
      return n % this.rules.floorsPerZone === 0;
    }

    // Raum der Ebene n aus G.towerRooms (0.6 T2): Boss-Ebene → bossArena, sonst die Raumvarianten der Reihe nach
    // (Ebene 1, 4, 7 = Variante 1 …). null = Bereich ohne eigene Räume (geliehene Welt wie bisher).
    roomOf(n) {
      const zone = this.zoneOf(n);
      const rooms = G.towerRooms && G.towerRooms[zone.id];
      if (!rooms) return null;
      if (this.isBossFloor(n)) return { zoneId: zone.id, zone: rooms, room: rooms.bossArena };
      if (zone.mini && zone.mini.room && this.isMiniBossFloor(n)) { // eigener Mini-Boss (T4 A3): fester Raum
        for (const r of rooms.rooms) if (r.id === zone.mini.room) return { zoneId: zone.id, zone: rooms, room: r };
      }
      const k = ((n - 1) % this.rules.floorsPerZone) % rooms.rooms.length;
      return { zoneId: zone.id, zone: rooms, room: rooms.rooms[k] };
    }

    // Startpunkt eines eigenen Bosses/Mini-Bosses (G.bossData.defs[…].spawn, relativ zur Raummitte), sonst null
    _spawnAt(id) {
      const d = id && G.bossData && G.enemies[id] && G.enemies[id].boss ? G.bossData.defs[G.enemies[id].boss] : null;
      return d ? d.spawn : null;
    }

    isMiniBossFloor(n) {
      return n % this.rules.floorsPerZone === this.rules.floorsPerZone / 2;
    }

    difficulty(tier) {
      const list = this.data.difficulties;
      return list.find((d) => d.id === tier) || list[0];
    }

    // Eigene Gegner eines Bereichs (0.6 T3, zone.roster/mix): Ebene n → Kandidaten für composeFrom. Ein neuer Typ je Stufe
    // (roster[].from = Ebene im Bereich), in den Mix-Ebenen (mix.floors) bekommt mix.id das Gewicht × mix.weight. composeFrom liest
    // nur id und spawn { threat, weight } – deshalb leichte Hüllen (einmal je Ebene, nicht im Takt).
    rosterAt(zone, n) {
      const local = ((n - 1) % this.rules.floorsPerZone) + 1;
      const mix = zone.mix && zone.mix.floors.indexOf(local) >= 0 ? zone.mix : null;
      const out = [];
      for (const r of zone.roster) {
        const d = G.enemies[r.id];
        if (!d || !d.spawn || !d.spawn.threat || r.from > local) continue;
        if (zone.bossSkip && local === this.rules.floorsPerZone && zone.bossSkip.indexOf(r.id) >= 0) continue; // Boss-Ebene: Signatur frei
        const w = mix && mix.id === r.id ? d.spawn.weight * mix.weight : d.spawn.weight;
        out.push({ id: d.id, spawn: { threat: d.spawn.threat, weight: w } });
      }
      return out;
    }

    // Plan einer Ebene für waves.enterFloors (Spawnen, Schübe, Skalierung). waves: WaveSystem (scalingFor mit Ankerwelt, composeFrom).
    // Gegner: eigene (zones[].roster, seit T3); Eliten/Mini-Bosse eigene in B1/B3/B4 (zones[].elites/mini, T4 A3), sonst geliehen (zones[].borrowed).
    planFloor(n, waves) {
      const c = this.data.curve;
      const f = this.rules.floor;
      const zone = this.zoneOf(n);
      const b = zone.borrowed;
      const tier = this.difficulty(this.run ? this.run.tier : 1);
      const own = zone.boss || null; // eigener Boss (seit T4) statt des geliehenen
      const boss = this.isBossFloor(n) ? (own ? own.id : b.boss) : null;
      const miniboss = !boss && this.isMiniBossFloor(n) ? (zone.mini ? zone.mini.id : b.miniboss) : null; // eigener Mini-Boss seit T4 A3
      const spawnWave = c.anchor.wave + n - 1;
      // Grundlage: Sturmgipfel an der entsprechenden Welle (Tempo, Belohnung, Seltenheit, Entfesselte); Leben/Schaden aus der Kurve
      const s = waves.scalingFor(spawnWave, G.worldData.byId[c.anchor.world]);
      const H = this.hpAt(n) * tier.hp;
      const D = this.damageAt(n) * tier.damage;
      s.hpMult = H;
      s.damageMult = D;
      if (boss) {
        s.bossHpMult = (this.bossHpAt(this.zoneNumber(n), own ? own.role : b.bossRole) * tier.hp) / G.enemies[boss].hp;
        s.bossDamageMult = (D / c.boss.damageDivisor) * ((own ? own.damage : b.bossDamage) || 1);
      } else {
        s.bossHpMult = H * c.miniboss.hpFactor;
        s.bossDamageMult = D / c.miniboss.damageDivisor;
      }
      s.itemLevel = c.itemLevel.base + c.itemLevel.perFloor * n + (tier.ilvl || 0);
      s.affixBlocked = !!miniboss;
      s.affixBossWave = !!boss;
      let budget = this.budgetAt(n);
      if (boss) budget *= own && own.adds !== undefined ? own.adds : c.budget.bossFactor; // eigener Boss: zone.boss.adds (Begleiter-Menge)
      else if (miniboss) budget *= c.budget.miniBossFactor;
      const pick = (ids) => ids.map((id) => G.enemies[id]).filter((d) => d && d.spawn && d.spawn.threat);
      const enemies = waves.composeFrom(budget, zone.roster ? this.rosterAt(zone, n) : pick(b.enemies), this.eliteAt(n), pick(zone.elites || b.elites)); // eigene Eliten seit T4 A3
      // Schübe: Anteile aus den Daten, der letzte Schub bekommt den Rest; Stufe II/III (tier.push.all, 0.7.1): ein Schub mit allem
      const tp = tier.push || null;
      const shares = tp && tp.all ? ALL_IN_ONE : boss || miniboss ? f.pushesBoss : f.pushes;
      const pushes = [];
      let at = 0;
      for (let k = 0; k < shares.length; k++) {
        const end = k === shares.length - 1 ? enemies.length : Math.min(enemies.length, at + Math.round(enemies.length * shares[k]));
        pushes.push(enemies.slice(at, end));
        at = end;
      }
      // Fußvolk (0.6.1): Differenz zum Ziel, gleichmäßig auf die Schübe ab fz.fromPush verteilt (davor keins); Boss-Ebenen nie
      const F = this.data.fodder;
      const fz = F && F.zones[zone.id];
      let fodderN = 0;
      if (fz && !boss) {
        let target = F.base + F.perFloor * (n - 1);
        if (miniboss) target *= F.miniFactor;
        fodderN = Math.max(0, Math.round(target - enemies.length));
      }
      const fodderPushes = [];
      const from = Math.min((fz && fz.fromPush) || 0, pushes.length - 1);
      let left = fodderN;
      for (let k = 0; k < pushes.length; k++) {
        const share = k < from ? 0 : k === pushes.length - 1 ? left : Math.round(fodderN / (pushes.length - from));
        fodderPushes.push(Math.min(left, share));
        left -= fodderPushes[k];
      }
      return {
        floor: n,
        zone,
        scaling: s,
        boss,
        miniboss,
        pushes,
        fodder: fodderN > 0 ? { id: fz.id, hp: fz.hp * (F.hpScale || 1), dmg: F.damage || 1, plain: F.plain, minDist: F.minDist, group: F.group, firstGroup: F.firstGroup, pushes: fodderPushes } : null,
        spawnWave,
        maxAlive: f.maxAlive,
        nextPushAt: tp && tp.lateFrom && n >= tp.lateFrom ? tp.nextPushAt : f.nextPushAt, // Stufe I ab Ebene 11 früher (0.7.1)
        refill: tp && tp.all ? tp.refill : null, // Stufe II/III: sofort nachrücken (waves.js)
        capFree: f.capFree, // Grenze maxAlive auch für Teilungen/Beschwörungen, ausgenommen diese Ids (0.7.1, enemySystem.spawnEnemy)
        markAt: f.markAt,
        targetSec: boss ? f.bossTargetSec : f.targetSec,
        // Startpunkt eigener Bosse (G.bossData.defs[…].spawn, relativ zur Raummitte), sonst frei gewählt
        bossAt: this._spawnAt(boss || miniboss), // eigene Bosse/Mini-Bosse: G.bossData.defs[…].spawn
        eliteCap: this.rules.elite || null, // E4 (T4 A3)
        crumble: zone.crumble ? zone.crumble.steps[n % 10] || null : null, // bröckelnde Kanten (T4 A4): Schritt dieser Ebene, sonst null
        crumbleApart: zone.crumble ? zone.crumble.apart : 0,
        overtime: f.overtime,
      };
    }
  }

  G.TowerSystem = TowerSystem;
})();
