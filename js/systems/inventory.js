// Inventar: Besitz, Ausrüstung (7 Plätze), Werte-Summen, Vergleich, Doppelte, Aufräumen, Verkauf.
// Legendär und MIMO werden NIE automatisch markiert, verkauft oder gelöscht.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const EMPTY_PASSIVES = new Set();

  // Umbenannte Grundgegenstände (z. B. Sandalen → Schleichschuhe, 0.5): Der gespeicherte Name enthält den alten
  // Basisnamen; beim Laden durch den aktuellen ersetzen (nur ganze Wörter, Endung bleibt – gleiches Geschlecht).
  // Keine Migration nötig, der Rest des Items (Werte, Stufe, Verbesserung, Herkunft) bleibt unberührt.
  function renamed(name, base) {
    if (!base.formerNames) return name;
    for (const old of base.formerNames) {
      const at = name.split(' ').indexOf(old);
      if (at >= 0) {
        const words = name.split(' ');
        words[at] = base.name;
        return words.join(' ');
      }
    }
    return name;
  }

  class Inventory {
    constructor({ data }) {
      this.data = data;
      this.classIdProvider = () => null; // aktuelle Spielerklasse (für Waffen)
      this.extraItemsProvider = null;    // () => Items, die zusätzlich gespeichert werden (Legendär/MIMO am Boden)
      this.onChange = null;
      this.onItemAdded = null;           // (item) => void – neues Item erhalten
      this.onBulkSold = null;            // (anzahl) => void – Mehrfachverkauf
      this.reset();
    }

    reset() {
      this.items = [];
      this.byId = new Map();
      this.equipped = {};
      for (const s of this.data.slotOrder) this.equipped[s] = null;
      this.nextId = 1;
      // Transmog: Platz → Item-ID, dessen Aussehen angezeigt wird (Werte bleiben vom angelegten Item)
      this.transmog = {};
      this._invalidate();
    }

    _invalidate() {
      this._totals = null;
      this._dups = null;
      this.version = (this.version || 0) + 1; // Aussehen der Figur wird nur bei Änderung neu gebaut
      if (this.onChange) this.onChange();
    }

    // ---------- Aussehen / Transmog ----------

    // Item, dessen Aussehen auf dem Platz gezeigt wird (Transmog, sonst das angelegte Item)
    appearanceItem(slot) {
      const eq = this.equippedItem(slot);
      if (!eq) return null;
      const t = this.transmog[slot] ? this.byId.get(this.transmog[slot]) : null;
      return t && this.canTransmog(t, slot) ? t : eq;
    }

    canTransmog(item, slot) {
      const s = this.data.slots[slot];
      if (!s || s.accepts !== item.type) return false;
      return !item.classId || item.classId === this.classIdProvider();
    }

    setTransmog(slot, id) {
      if (id === null) {
        if (!this.transmog[slot]) return false;
        delete this.transmog[slot];
        this._invalidate();
        return true;
      }
      const item = this.get(id);
      if (!item || !this.canTransmog(item, slot)) return false;
      this.transmog[slot] = id;
      this._invalidate();
      return true;
    }

    // Nach Klassenwechsel/Laden: Summen neu berechnen
    refresh() {
      this._invalidate();
    }

    get count() {
      return this.items.length;
    }

    isFull() {
      return this.items.length >= this.data.capacity;
    }

    isProtected(item) {
      return !!this.data.rarities[item.rarity].protected;
    }

    // force: auch bei vollem Inventar (für Legendär/MIMO, die nie verloren gehen dürfen)
    add(item, force) {
      if (!force && this.isFull()) return false;
      item.id = `i${this.nextId++}`;
      if (item.world === undefined) item.world = this.worldProvider ? this.worldProvider() : null; // Herkunftswelt (Aussehen)
      // Grundwerte merken: item.stats sind die (ggf. verbesserten) wirksamen Werte
      if (!item.baseStats) item.baseStats = Object.assign({}, item.stats);
      if (!Number.isInteger(item.upgrade)) item.upgrade = 0;
      if (item.type === 'weapon' && !item.bonuses && G.weaponBonus) { // Waffe ohne Boni (z. B. von Hand gebaut): feste Vergabe aus der ID
        item.bonuses = G.weaponBonus.deterministic(item);
        item.score = undefined;
      }
      if (item.score === undefined) item.score = G.itemMath.computeScore(item, this.data);
      this.items.push(item);
      this.byId.set(item.id, item);
      this._invalidate();
      if (this.onItemAdded) this.onItemAdded(item);
      return true;
    }

    get(id) {
      return this.byId.get(id) || null;
    }

    slotOf(id) {
      for (const s of this.data.slotOrder) if (this.equipped[s] === id) return s;
      return null;
    }

    isEquipped(id) {
      return this.slotOf(id) !== null;
    }

    equippedItem(slot) {
      const id = this.equipped[slot];
      return id ? this.byId.get(id) : null;
    }

    // null = darf ausgerüstet werden, sonst Begründung
    equipError(item, slot) {
      const s = this.data.slots[slot];
      if (!s || s.accepts !== item.type) return G.t('error.wrongSlot');
      const classId = this.classIdProvider();
      if (item.classId && item.classId !== classId) return G.t('error.classOnly', { name: G.classes[item.classId].name });
      return null;
    }

    // Platz, in den ein Item beim Ausrüsten käme (Ring: freier Platz, sonst der schwächere)
    targetSlotFor(item) {
      if (item.type !== 'ring') return item.type;
      const r1 = this.equippedItem('ring1');
      const r2 = this.equippedItem('ring2');
      if (!r1 || r1.id === item.id) return 'ring1';
      if (!r2 || r2.id === item.id) return 'ring2';
      return r1.score <= r2.score ? 'ring1' : 'ring2';
    }

    // Item, das beim Ausrüsten ersetzt würde (für den Vergleich)
    comparisonTarget(item) {
      if (this.isEquipped(item.id)) return null;
      return this.equippedItem(this.targetSlotFor(item));
    }

    equip(id, slot) {
      const item = this.get(id);
      if (!item) return false;
      const target = slot || this.targetSlotFor(item);
      if (this.equipError(item, target)) return false;
      const current = this.slotOf(id);
      if (current) this.equipped[current] = null; // z. B. Ring von 1 nach 2 verschieben
      this.equipped[target] = id;
      item.isNew = false;
      this._invalidate();
      return true;
    }

    unequip(slot) {
      if (!this.equipped[slot]) return false;
      this.equipped[slot] = null;
      this._invalidate();
      return true;
    }

    // Verbesserungsstufe setzen und wirksame Werte neu berechnen (Kosten prüft das CraftingSystem)
    setUpgrade(item, level) {
      item.upgrade = level;
      item.stats = G.itemMath.upgradedStats(item.baseStats, level, this.data);
      item.score = G.itemMath.computeScore(item, this.data);
      this._invalidate();
    }

    // Waffenboni ersetzen (Hämmer, 0.8 W3): immer eine neue Liste zuweisen (nie in place), damit Zurücksetzen die alte Referenz nutzen kann
    setBonuses(item, bonuses) {
      item.bonuses = bonuses;
      item.score = G.itemMath.computeScore(item, this.data);
      this._invalidate();
    }

    // Anzeigename mit Verbesserungsstufe, z. B. "Wuchtige Axt +3"
    displayName(item) {
      return item.upgrade > 0 ? `${item.name} +${item.upgrade}` : item.name;
    }

    toggleLock(id) {
      const item = this.get(id);
      if (!item) return;
      item.locked = !item.locked;
      this._invalidate();
    }

    sellValue(item) {
      return G.itemMath.sellValue(item, this.data);
    }

    // Einzelverkauf durch den Spieler. Legendär/MIMO nur mit ausdrücklicher Bestätigung.
    sellOne(id, confirmedProtected) {
      const item = this.get(id);
      if (!item || this.isEquipped(id) || item.locked) return 0;
      if (this.isProtected(item) && !confirmedProtected) return 0;
      return this._remove([item]);
    }

    // Mehrfachverkauf (Aufräumen): überspringt IMMER Legendär/MIMO, Ausgerüstetes und Gesperrtes.
    sellMany(ids) {
      const list = [];
      for (const id of ids) {
        const item = this.get(id);
        if (item && !this.isProtected(item) && !this.isEquipped(id) && !item.locked) list.push(item);
      }
      const total = this._remove(list);
      if (list.length > 0 && this.onBulkSold) this.onBulkSold(list.length);
      return total;
    }

    _remove(list) {
      if (list.length === 0) return 0;
      let total = 0;
      const remove = new Set();
      for (const item of list) {
        total += this.sellValue(item);
        remove.add(item.id);
        this.byId.delete(item.id);
      }
      for (const slot of Object.keys(this.transmog)) if (remove.has(this.transmog[slot])) delete this.transmog[slot];
      this.items = this.items.filter((i) => !remove.has(i.id));
      this._invalidate();
      return total;
    }

    // Was ein Prestige wegnimmt (Vorschau P4): ungeschützte Items, davon angelegt
    prestigeLoss() {
      let items = 0, equipped = 0;
      for (const i of this.items) if (!this.isProtected(i)) { items++; if (this.isEquipped(i.id)) equipped++; }
      return { items, equipped };
    }

    // Prestige (vom Spieler ausdrücklich bestätigt): entfernt normale und epische Items.
    // Legendäre und MIMO-Items bleiben IMMER erhalten. Gibt die Anzahl entfernter Items zurück.
    removeUnprotectedForPrestige() {
      const keep = this.items.filter((i) => this.isProtected(i));
      const removed = this.items.length - keep.length;
      const keepIds = new Set(keep.map((i) => i.id));
      for (const slot of this.data.slotOrder) {
        if (this.equipped[slot] && !keepIds.has(this.equipped[slot])) this.equipped[slot] = null;
      }
      this.items = keep;
      this.byId = new Map(keep.map((i) => [i.id, i]));
      for (const slot of Object.keys(this.transmog)) if (!keepIds.has(this.transmog[slot])) delete this.transmog[slot];
      this._invalidate();
      return removed;
    }

    // ---------- Werte ----------

    // Summe aller Werte der Ausrüstung + passive Effekte (zwischengespeichert)
    totals() {
      if (this._totals) return this._totals;
      const t = { passives: new Set(), passiveDefs: {}, passiveRarity: {} }; // passives = Effekte; passiveDefs: Effekt → Werte (Turm-Unikate: eigene Werte, T5 Teil 2); passiveRarity: Effekt → Seltenheit des geltenden Teils (Anzeige, 0.6.1)
      for (const k of this.data.statOrder) t[k] = 0;
      if (G.weaponBonus) G.weaponBonus.emptyTotals(t); // Waffenboni (0.8 W2): weaponPower, bossDamage, lifesteal, groupDamage
      const classId = this.classIdProvider();
      for (const slot of this.data.slotOrder) {
        const item = this.equippedItem(slot);
        if (!item || (item.classId && item.classId !== classId)) continue;
        for (const k of Object.keys(item.stats)) t[k] += item.stats[k];
        if (item.bonuses && G.weaponBonus) G.weaponBonus.addTotals(t, item.bonuses);
        if (item.passive) {
          const def = this.data.passives[item.passive];
          const eff = (def && def.effect) || item.passive;
          const had = t.passiveDefs[eff];
          // gleicher Effekt zweimal: das Teil der höheren Seltenheit gilt (gleich: das erste)
          if (!had || this.data.rarities[item.rarity].rank > had.rank) { t.passiveDefs[eff] = { def, rank: this.data.rarities[item.rarity].rank }; t.passiveRarity[eff] = item.rarity; }
          t.passives.add(eff);
        }
      }
      for (const eff of Object.keys(t.passiveDefs)) t.passiveDefs[eff] = t.passiveDefs[eff].def;
      if (t.passives.size === 0) t.passives = EMPTY_PASSIVES;
      // Abflachung (0.9 P3b): t[k] = wirksamer Wert (davon lesen alle), t.raw[k] = reine Summe der Teile (nur Anzeige/Vergleich)
      t.raw = {};
      for (const k of this.data.statOrder) t.raw[k] = t[k];
      this._effective(t.raw, t);
      this._totals = t;
      return t;
    }

    // Einzige Rechenstelle der Abflachung (0.9 P3b): Rohsummen raw → wirksame Werte in out (G.itemMath.diminish, Daten
    // G.balance.itemCurve). Klassen mit magischem Angriff: Schaden + Magieschaden zählen zusammen als EIN Topf (Kurve „damage“),
    // anteilig zurückverteilt – sonst hätten sie zwei voll zählende Töpfe. Andere Werte je für sich.
    _effective(raw, out) {
      const f = G.itemMath && G.itemMath.diminish;
      for (const k of this.data.statOrder) out[k] = f ? f(k, raw[k]) : raw[k];
      const cls = G.classes ? G.classes[this.classIdProvider()] : null;
      if (f && cls && cls.attack && cls.attack.damageType === 'magic') {
        const sum = raw.damage + raw.magicDamage;
        const k = sum > 0 ? f('damage', sum) / sum : 1;
        out.damage = raw.damage * k;
        out.magicDamage = raw.magicDamage * k;
      }
      return out;
    }

    // Beitrag eines Teils zum Wert key in totals(): Werte + Waffenboni desselben Werts; klassenfremde Teile zählen nicht
    _contribution(item, key) {
      if (!item || (item.classId && item.classId !== this.classIdProvider())) return 0;
      let v = item.stats[key] || 0;
      if (item.bonuses) for (const b of item.bonuses) if (b.type === key) v += b.value;
      return v;
    }

    // Unterschied je Wert, wenn item statt target getragen würde (0.9 P3b, Vergleich im Tooltip): { raw, eff } = Änderung der
    // Rohsumme bzw. des wirksamen Werts (mit Abflachung, Boni und Klassenregel wie totals()); damped = die Abflachung greift.
    // Ohne target: item käme in einen leeren Platz. Nur bei Ereignissen (Tooltip), nicht im Spielablauf.
    effectiveDelta(item, target, key) {
      const t = this.totals();
      const swapOut = target && this.slotOf(target.id) ? target : null;
      const next = Object.assign({}, t.raw);
      for (const k of this.data.statOrder) next[k] += this._contribution(item, k) - this._contribution(swapOut, k);
      const eff = this._effective(next, {});
      const raw = next[key] - t.raw[key];
      const d = eff[key] - t[key];
      return { raw, eff: d, damped: Math.abs(d - raw) >= 0.05 };
    }

    // ---------- Doppelte & Aufräumen ----------

    _dupGroups() {
      if (this._dups) return this._dups;
      const groups = new Map();
      for (const item of this.items) {
        const key = item.uniqueId ? `u:${item.uniqueId}` : `${item.baseId}|${item.rarity}|${item.tower || ""}`; // Bereichs-Ausrüstung: je Bereich eigene Gruppe (T5 Teil 2)
        let g = groups.get(key);
        if (!g) {
          g = [];
          groups.set(key, g);
        }
        g.push(item);
      }
      const info = new Map(); // id → { count, best }
      for (const g of groups.values()) {
        g.sort((a, b) => b.score - a.score);
        for (let i = 0; i < g.length; i++) info.set(g[i].id, { count: g.length, best: i === 0 });
      }
      this._dups = info;
      return info;
    }

    duplicateCount(id) {
      const d = this._dupGroups().get(id);
      return d ? d.count : 1;
    }

    // Vergleich zur Ausrüstung: +1 besser, −1 schlechter, 0 gleich/kein Vergleich
    compareToEquipped(item) {
      if (this.isEquipped(item.id)) return 0;
      if (item.classId && item.classId !== this.classIdProvider()) return 0;
      const eq = this.comparisonTarget(item);
      if (!eq) return 1; // leerer Platz → Verbesserung
      return item.score > eq.score ? 1 : item.score < eq.score ? -1 : 0;
    }

    // Kandidaten für das Aufräumen: schwach (schlechter als Ausrüstung) oder doppelt (nicht das beste).
    // Nie: Legendär, MIMO, ausgerüstet, gesperrt, Waffen mit hoher Waffenkraft (0.8 W2: jede Seltenheit kann bis 70 % haben).
    // Die Stärke (score) enthält die Waffenboni, der Vergleich mit der Ausrüstung berücksichtigt sie also.
    cleanupCandidates() {
      const dups = this._dupGroups();
      const keepWp = G.weaponBonusData ? G.weaponBonusData.cleanupKeepWeaponPower : Infinity;
      const out = [];
      for (const item of this.items) {
        if (this.isProtected(item) || item.locked || this.isEquipped(item.id)) continue;
        if (item.upgrade > 0) continue; // 0.9 P3b: verbesserte Teile nie vormerken (+10 zählt jetzt +60 %, der Vergleich kann kippen)
        if (G.weaponBonus && G.weaponBonus.weaponPower(item) >= keepWp) continue;
        const d = dups.get(item.id);
        const duplicateNotBest = d && d.count > 1 && !d.best;
        const wrongClass = item.classId && item.classId !== this.classIdProvider();
        if (duplicateNotBest || wrongClass || this.compareToEquipped(item) < 0) out.push(item.id);
      }
      return out;
    }

    // ---------- Anzeige ----------

    // filter: { rarity: 'all'|id, type: 'all'|type, duplicatesOnly: bool }, sort: score|rarity|type|new
    view(filter, sort) {
      const d = this.data;
      const dups = filter.duplicatesOnly ? this._dupGroups() : null;
      const list = this.items.filter(
        (i) =>
          (filter.rarity === 'all' || i.rarity === filter.rarity) &&
          (filter.type === 'all' || i.type === filter.type) &&
          (!dups || dups.get(i.id).count > 1)
      );
      const rank = (i) => d.rarities[i.rarity].rank;
      const typeIdx = (i) => d.typeOrder.indexOf(i.type);
      const num = (i) => parseInt(i.id.slice(1), 10);
      const cmp = {
        score: (a, b) => b.score - a.score || rank(b) - rank(a),
        rarity: (a, b) => rank(b) - rank(a) || b.score - a.score,
        type: (a, b) => typeIdx(a) - typeIdx(b) || b.score - a.score,
        new: (a, b) => num(b) - num(a),
      }[sort] || ((a, b) => b.score - a.score);
      return list.sort(cmp);
    }

    clearNewFlags() {
      for (const i of this.items) i.isNew = false;
    }

    // ---------- Speichern ----------

    _serializeItem(i) {
      return {
        id: i.id, baseId: i.baseId, rarity: i.rarity, ilvl: i.ilvl, name: i.name,
        stats: Object.assign({}, i.baseStats || i.stats), // Grundwerte; Verbesserung wird beim Laden neu berechnet
        upgrade: i.upgrade || 0,
        uniqueId: i.uniqueId, locked: !!i.locked,
        world: i.world || null,
        tower: i.tower || null, // Bereich der Turm-Ausrüstung (T5 Teil 2); fehlt in älteren Spielständen
        bonuses: i.bonuses ? i.bonuses.map((b) => ({ type: b.type, value: b.value })) : null, // Waffenboni (0.8 W2, Format 23)
      };
    }

    serialize() {
      const items = this.items.map((i) => this._serializeItem(i));
      // Legendär/MIMO, die noch am Boden liegen, gehen nie verloren (landen beim Laden im Inventar)
      let nextId = this.nextId;
      if (this.extraItemsProvider) {
        for (const extra of this.extraItemsProvider()) {
          const s = this._serializeItem(extra);
          s.id = `i${nextId++}`;
          items.push(s);
        }
      }
      const transmog = {};
      for (const slot of Object.keys(this.transmog)) if (this.byId.has(this.transmog[slot])) transmog[slot] = this.transmog[slot];
      return { nextId, items, equipped: Object.assign({}, this.equipped), transmog };
    }

    deserialize(data) {
      this.reset();
      const d = this.data;
      let maxNum = 0;
      for (const raw of Array.isArray(data.items) ? data.items : []) {
        const base = d.bases[raw.baseId];
        if (!base || !d.rarities[raw.rarity] || typeof raw.id !== 'string' || this.byId.has(raw.id)) continue;
        // Unikate: MIMO immer, Legendär nur Turm-Unikate (T5 Teil 2); Seltenheit muss zum Unikat passen
        const u0 = typeof raw.uniqueId === 'string' && Object.prototype.hasOwnProperty.call(d.uniques, raw.uniqueId) ? d.uniques[raw.uniqueId] : null;
        const unique = u0 && (u0.rarity || 'mimo') === raw.rarity ? u0 : null;
        if (raw.rarity === 'mimo' && !unique) continue;
        const towerGear = G.towerData && G.towerData.gear;
        const tz = !unique && typeof raw.tower === 'string' && towerGear && Object.prototype.hasOwnProperty.call(towerGear.zones, raw.tower) ? towerGear.zones[raw.tower] : null;
        const tower = unique ? unique.tower || null : tz && (tz.armor === base.id || (base.classId && tz.weapon[base.classId] === base.id)) ? raw.tower : null; // Grundgegenstand muss zum Bereich gehören
        const stats = {};
        if (raw.stats && typeof raw.stats === 'object') {
          for (const k of Object.keys(raw.stats)) {
            const def = d.stats[k];
            const v = raw.stats[k];
            if (def && Number.isFinite(v) && v > 0) stats[k] = Math.min(v, def.max);
          }
        }
        const item = {
          id: raw.id,
          baseId: base.id,
          type: base.type,
          classId: base.classId || null,
          rarity: raw.rarity,
          ilvl: Number.isInteger(raw.ilvl) && raw.ilvl > 0 ? raw.ilvl : 1,
          name: unique ? unique.name : typeof raw.name === 'string' ? renamed(raw.name, base) : base.name,
          stats,
          passive: unique ? unique.passive : null, // nie aus dem Spielstand übernehmen
          uniqueId: unique ? unique.id : null,
          locked: !!raw.locked,
          isNew: false,
          world: typeof raw.world === 'string' && G.worldData && G.worldData.byId[raw.world] ? raw.world : null,
          tower,
        };
        if (tower && !unique) item.name = G.itemMath.towerName(Object.assign({}, item, { baseStats: stats }), d); // Name aus den Daten (Sprache)
        // Waffenboni (0.8 W2): gültige Boni aus dem Stand (auch bei MIMO-Waffen), sonst dieselbe feste Vergabe wie die Migration
        if (item.type === 'weapon' && G.weaponBonus) item.bonuses = G.weaponBonus.sanitize(raw.bonuses) || G.weaponBonus.deterministic(item);
        const maxUp = G.craftingData ? G.craftingData.upgrade.maxLevel : 10;
        item.baseStats = stats;
        item.upgrade = Number.isInteger(raw.upgrade) ? Math.max(0, Math.min(maxUp, raw.upgrade)) : 0;
        item.stats = item.upgrade > 0 ? G.itemMath.upgradedStats(stats, item.upgrade, d) : Object.assign({}, stats);
        item.score = G.itemMath.computeScore(item, d);
        this.items.push(item);
        this.byId.set(item.id, item);
        const n = parseInt(item.id.slice(1), 10);
        if (Number.isFinite(n)) maxNum = Math.max(maxNum, n);
      }
      this.nextId = Math.max(Number.isInteger(data.nextId) ? data.nextId : 1, maxNum + 1);
      if (data.equipped && typeof data.equipped === 'object') {
        for (const slot of d.slotOrder) {
          const id = data.equipped[slot];
          const item = id ? this.byId.get(id) : null;
          if (item && d.slots[slot].accepts === item.type && !this.slotOf(id)) this.equipped[slot] = id;
        }
      }
      if (data.transmog && typeof data.transmog === 'object') {
        for (const slot of d.slotOrder) {
          const id = data.transmog[slot];
          const item = typeof id === 'string' ? this.byId.get(id) : null;
          if (item && d.slots[slot].accepts === item.type) this.transmog[slot] = id;
        }
      }
      this._invalidate();
    }
  }

  G.Inventory = Inventory;
})();
