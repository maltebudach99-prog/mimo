// Erzeugt Items (Seltenheit, Werte, Namen, MIMO-Unikate) und würfelt Monster-Drops aus.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function randRange(a, b) {
    return a + Math.random() * (b - a);
  }

  function roundStat(def, v) {
    const r = def.percent && v < 10 ? Math.round(v * 10) / 10 : Math.round(v);
    return Math.max(def.percent ? 0.1 : 1, Math.min(def.max, r));
  }

  // Stärke eines Items (für Vergleich, Sortierung, Aufräumen)
  function computeScore(item, data) {
    let s = 0;
    for (const key of Object.keys(item.stats)) {
      const def = data.stats[key];
      if (def) s += def.weight * item.stats[key];
    }
    if (item.passive) s += 60 * (1 + data.levelScaling * (item.ilvl - 1));
    if (item.bonuses && G.weaponBonus) s += G.weaponBonus.score(item.bonuses); // Waffenboni (0.8 W2), unabhängig von der Verbesserung
    return Math.round(s);
  }

  // Name eines Teils der Bereichs-Ausrüstung (Turm, T5 Teil 2): fester Name je Bereich und Klasse (Waffe) bzw. Bereich (Rüstungsteil),
  // ab Episch mit dem Zusatz des ersten Nebenwerts (Reihenfolge der Werte bleibt beim Speichern erhalten). Beim Laden neu gebildet.
  function towerName(item, data) {
    const base = data.bases[item.baseId];
    const z = G.towerData.gear.zones[item.tower];
    let name = z.names[base.type === 'weapon' ? base.classId : 'armor'] || base.name;
    const keys = Object.keys(item.baseStats || item.stats);
    if (data.rarities[item.rarity].rank >= 1 && keys.length > 1 && data.nameParts.suffix[keys[1]]) name += ' ' + data.nameParts.suffix[keys[1]];
    return name;
  }

  // Grundgegenstand der Bereichs-Ausrüstung (kind 'weapon' | 'armor') oder null (unbekannter Bereich, Waffe ohne Klasse)
  // Waffen gesperrter Klassen (G.classRelease false, 0.9: Paladin bis P4) fallen nur für die Klasse selbst (Vorschau), nie zufällig
  function lockedFor(base, classId) {
    return base.type === 'weapon' && !!base.classId && base.classId !== classId && !!G.classRelease && G.classRelease[base.classId] === false;
  }

  function towerBase(zoneId, kind, classId) {
    const T = G.towerData && G.towerData.gear;
    const z = T && T.zones[zoneId];
    if (!z) return null;
    return kind === 'weapon' ? (classId && z.weapon[classId]) || null : z.armor;
  }

  function sellValue(item, data) {
    const r = data.rarities[item.rarity];
    return Math.round(r.sellBase * (1 + data.sellLevelScaling * (item.ilvl - 1)) * (1 + 0.15 * (item.upgrade || 0)));
  }

  // Werte eines verbesserten Items (+1 … +10): jede Stufe +X % (siehe js/data/crafting.js)
  function upgradedStats(baseStats, level, data) {
    const per = G.craftingData ? G.craftingData.upgrade.statBonusPerLevel : 0.06; // Ersatz nur ohne crafting.js (Testseiten), gleich wie dort
    const out = {};
    for (const key of Object.keys(baseStats)) {
      const def = data.stats[key];
      // Jede Stufe mindestens +0,1 (0.9 P3b: bei kleinen Werten sonst gleiche Zahl nach dem Runden)
      const v = Math.max(Math.round(baseStats[key] * (1 + per * level) * 10) / 10, Math.round((baseStats[key] + 0.1 * level) * 10) / 10);
      // Verbesserung darf die normale Obergrenze überschreiten (bis zum Doppelten)
      out[key] = def ? Math.min(def.max * 2, v) : v;
    }
    return out;
  }

  // Abflachung einer Ausrüstungssumme (0.9 P3b, Daten: G.balance.itemCurve): bis soft unverändert, darüber
  // soft + 2·scale·(√(1 + (x − soft)/scale) − 1) – stetig, ohne Knick, steigt immer weiter. Werte ohne Kurve bleiben gleich.
  function diminish(key, x) {
    const c = G.balance && G.balance.itemCurve ? G.balance.itemCurve[key] : null;
    if (!c || !(x > c.soft)) return x;
    return c.soft + 2 * c.scale * (Math.sqrt(1 + (x - c.soft) / c.scale) - 1);
  }

  class ItemGenerator {
    constructor(data) {
      this.data = data;
      this.worldProvider = null; // () => Welt-ID (optional)
    }

    rollRarity(weights) {
      let total = 0;
      for (const id of this.data.rarityOrder) total += weights[id] || 0;
      let roll = Math.random() * total;
      for (const id of this.data.rarityOrder) {
        roll -= weights[id] || 0;
        if (roll < 0) return id;
      }
      return 'normal';
    }

    _eligibleStats(classId) {
      return this.data.statOrder.filter((k) => {
        const c = this.data.stats[k].classes;
        return !c || (classId && c.includes(classId));
      });
    }

    _pickBase(classId, type) {
      const list = Object.values(this.data.bases).filter(
        (b) => b.droppable !== false && !lockedFor(b, classId) && (!type || b.type === type) && (b.type !== 'weapon' || !classId || b.classId === classId)
      );
      return list[Math.floor(Math.random() * list.length)];
    }

    _scale(key, factor, ilvl, rarity) {
      const def = this.data.stats[key];
      const level = 1 + this.data.levelScaling * (ilvl - 1);
      return roundStat(def, def.base * level * this.data.rarities[rarity].statMult * factor);
    }

    // options: { rarity, ilvl, classId, type?, uniqueId? }
    generate(options) {
      const d = this.data;
      const ilvl = Math.max(1, Math.floor(options.ilvl || 1));
      const rarity = options.rarity || 'normal';
      if (rarity === 'mimo' || options.uniqueId) return this._generateUnique(ilvl, options.classId, options.uniqueId, options.type);

      const fixed = options.baseId ? d.bases[options.baseId] : null; // Bereichs-Ausrüstung (generateTowerGear)
      const base = fixed || this._pickBase(options.classId, options.type);
      const eligible = this._eligibleStats(options.classId);
      const main = eligible.includes(base.main) ? base.main : 'damage';
      const stats = {};
      stats[main] = this._scale(main, randRange(1.1, 1.3), ilvl, rarity);

      const [minExtra, maxExtra] = d.rarities[rarity].extraStats;
      const extraCount = minExtra + Math.floor(Math.random() * (maxExtra - minExtra + 1));
      const pool = eligible.filter((k) => k !== main);
      const extras = [];
      for (let i = 0; i < extraCount && pool.length > 0; i++) {
        const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        stats[k] = this._scale(k, randRange(0.7, 1.05), ilvl, rarity);
        extras.push(k);
      }

      let name = `${d.nameParts.adjective[main]}${d.nameParts.endings[base.gender]} ${base.name}`;
      if (d.rarities[rarity].rank >= 1 && extras.length > 0) name += ` ${d.nameParts.suffix[extras[0]]}`;

      return this._finish({ baseId: base.id, rarity, ilvl, name, stats, passive: null, uniqueId: null });
    }

    // Vorschau eines Teils der Bereichs-Ausrüstung (Quillons Kammer): fester Grundgegenstand, Hauptwert-Spanne, Anzahl und mögliche
    // Zusatzwerte mit Spannen – dieselben Faktoren wie generate() (Hauptwert 1,1–1,3, Zusatzwerte 0,7–1,05). null wie generateTowerGear.
    towerGearPreview({ zone, kind, rarity, ilvl, classId }) {
      if (rarity === 'mimo') return null;
      const d = this.data, baseId = towerBase(zone, kind, classId) || towerBase(zone, 'armor');
      if (!baseId) return null;
      const base = d.bases[baseId], lv = Math.max(1, Math.floor(ilvl || 1));
      const eligible = this._eligibleStats(classId);
      const main = eligible.includes(base.main) ? base.main : 'damage';
      const span = (k, lo, hi) => ({ key: k, min: this._scale(k, lo, lv, rarity), max: this._scale(k, hi, lv, rarity) });
      const [minExtra, maxExtra] = d.rarities[rarity].extraStats;
      return { baseId, type: base.type, ilvl: lv, rarity, main: span(main, 1.1, 1.3), extra: { min: minExtra, max: maxExtra },
        pool: eligible.filter((k) => k !== main).map((k) => span(k, 0.7, 1.05)) };
    }

    // Teil der Bereichs-Ausrüstung (Turm, T5 Teil 2): Werte wie ein normales Teil derselben Seltenheit, fester Grundgegenstand und Name.
    // kind 'weapon' (Waffe der Klasse classId) | 'armor'. MIMO gibt es nur als Unikat → null. Ohne passende Waffe: Rüstungsteil.
    generateTowerGear({ zone, kind, rarity, ilvl, classId }) {
      if (rarity === 'mimo') return null;
      const baseId = towerBase(zone, kind, classId) || towerBase(zone, 'armor');
      if (!baseId) return null;
      const item = this.generate({ rarity, ilvl, classId, baseId });
      item.tower = zone;
      item.name = towerName(item, this.data);
      return item;
    }

    _generateUnique(ilvl, classId, uniqueId, type) {
      const d = this.data;
      let u = uniqueId ? d.uniques[uniqueId] : null;
      if (!u) { // Zufall: nur MIMO-Unikate, die nicht exklusiv sind (Turm-Unikate gibt es nur als Erstsieg-Teil)
        const list = Object.values(d.uniques).filter((x) => {
          const b = d.bases[x.base];
          return !x.exclusive && !lockedFor(b, classId) && (x.rarity || 'mimo') === 'mimo' && (!type || b.type === type) && (b.type !== 'weapon' || !classId || b.classId === classId);
        });
        u = list[Math.floor(Math.random() * list.length)];
      }
      const rarity = u.rarity || 'mimo';
      const stats = {};
      for (const key of Object.keys(u.stats)) stats[key] = this._scale(key, u.stats[key] * randRange(0.95, 1.1), ilvl, rarity);
      const item = this._finish({ baseId: u.base, rarity, ilvl, name: u.name, stats, passive: u.passive, uniqueId: u.id });
      if (u.tower) item.tower = u.tower;
      return item;
    }

    _finish(item) {
      const base = this.data.bases[item.baseId];
      item.id = null;
      item.type = base.type;
      item.classId = base.classId || null;
      item.locked = false;
      item.isNew = true;
      item.tower = null; // Bereich der Turm-Ausrüstung (T5 Teil 2), sonst null
      // Herkunftswelt bestimmt das Aussehen am Charakter (Vulkan glüht, Eis glitzert …)
      if (this.worldProvider) item.world = this.worldProvider();
      // Waffenboni (0.8 W2): sechs Boni je Waffe, MIMO-Waffen mit festen Startboni
      item.bonuses = G.weaponBonus ? G.weaponBonus.forNewItem(item) : null;
      item.score = computeScore(item, this.data);
      return item;
    }

    // Seltenheitsgewichte mit Bonus (Welt, Begleiter): Gewicht × (1 + b × Faktor), Faktoren in items.js drops.rarityBoost
    boostedWeights(weights, boost) {
      if (!boost) return weights;
      const f = this.data.drops.rarityBoost;
      return {
        normal: weights.normal,
        epic: weights.epic * (1 + boost * f.epic),
        legendary: weights.legendary * (1 + boost * f.legendary),
        mimo: weights.mimo * (1 + boost * f.mimo),
      };
    }

    // Zusatzwurf auf eine MIMO-Waffe beim Sieg über den Weltboss (worlds.js rewards.bossBonus, seit 0.4).
    // Dieselbe Zahl würfelt rollBossBonus() und zeigt das Weltenmenü; die allgemeinen Drop-Raten bleiben unberührt.
    bossBonusChance(world, firstWin) {
      const b = world && world.rewards && world.rewards.bossBonus;
      if (!b) return 0;
      return Math.max(0, Math.min(1, firstWin && b.firstWin !== undefined ? b.firstWin : b.mimoWeapon || 0));
    }

    rollBossBonus(world, firstWin, ilvl, classId) {
      const chance = this.bossBonusChance(world, firstWin);
      if (!classId || chance <= 0 || Math.random() >= chance) return null;
      return this.generate({ rarity: 'mimo', type: 'weapon', classId, ilvl });
    }

    // Drops eines besiegten Gegners. def.rewards.itemChance überschreibt die Kategorie-Chance.
    // bonus (optional): { chanceMult, rarityBoost }
    rollDrops(enemyDef, ilvl, classId, bonus) {
      const cat = this.data.drops.byCategory[enemyDef.category];
      if (!cat) return [];
      const base = enemyDef.rewards && enemyDef.rewards.itemChance !== undefined ? enemyDef.rewards.itemChance : cat.chance;
      const chance = Math.min(1, base * (bonus && bonus.chanceMult ? bonus.chanceMult : 1) * (G.balance ? G.balance.dropChance : 1));
      const own = bonus && bonus.table; // eigene Tabelle (Turm-Boss, T5): Chancen genau wie angezeigt, ohne Boni
      const weights = own ? own.rarityWeights : this.boostedWeights(cat.rarityWeights, bonus ? bonus.rarityBoost : 0);
      const gear = own && bonus.gear && G.towerData ? G.towerData.gear : null; // Turm-Boss: Bereichs-Ausrüstung (T5 Teil 2)
      const items = [];
      for (let i = 0; i < (own ? own.count : cat.count); i++) {
        if (!own && Math.random() >= chance) continue;
        const rarity = this.rollRarity(weights);
        let item = null;
        if (gear && (rarity === 'epic' || rarity === 'legendary') && Math.random() < gear.share) {
          item = this.generateTowerGear({ zone: bonus.gear, kind: Math.random() < gear.weapon ? 'weapon' : 'armor', rarity, ilvl, classId });
        }
        items.push(item || this.generate({ rarity, ilvl, classId }));
      }
      return items;
    }
  }

  G.ItemGenerator = ItemGenerator;
  G.itemMath = Object.freeze({ computeScore, sellValue, upgradedStats, towerName, diminish });
})();
