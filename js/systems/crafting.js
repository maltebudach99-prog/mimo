// Crafting: Materialbeutel, Material-Drops (je Welt/Boss), Items verbessern (+1 … +10),
// Materialien kombinieren, Items herstellen (auch MIMO), entdeckbare Rezepte. Wird gespeichert.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function randInt(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }

  class CraftingSystem {
    // levelSource(): Gegenstandsstufe für hergestellte Items
    constructor({ data, itemData, generator, inventory, progression, player, levelSource }) {
      this.data = data;
      this.itemData = itemData;
      this.generator = generator;
      this.inventory = inventory;
      this.progression = progression;
      this.player = player;
      this.levelSource = levelSource || (() => 1);
      this.onDiscover = null;   // (rezept) => void
      this.onCrafted = null;    // (rezept, ergebnis) => void
      this.onUpgraded = null;   // (item) => void
      this.onMaterial = null;   // (materialId, anzahl) => void
      this.materialMultProvider = null; // () => Faktor auf Material-Dropchancen
      this.extraMaterialsProvider = null; // () => [{ id, count }] – seltene Materialien am Boden (werden mitgespeichert)
      this.reset();
    }

    reset() {
      this.materials = {};
      this.discovered = {};
      for (const r of this.data.recipes) if (!r.discover) this.discovered[r.id] = true;
    }

    count(id) {
      return this.materials[id] || 0;
    }

    // ---------- Materialien ----------

    addMaterial(id, n) {
      if (!this.data.materials[id] || n <= 0) return;
      this.materials[id] = this.count(id) + n;
      if (this.onMaterial) this.onMaterial(id, n);
      for (const r of this.data.recipes) {
        if (r.discover && r.discover.material === id) this.discover(r.id);
      }
    }

    // Drops eines besiegten Gegners → [{ id, count }]
    rollMaterialDrops(enemyDef, worldId) {
      const d = this.data.drops;
      const mult = this.materialMultProvider ? this.materialMultProvider() : 1;
      const tables = [d.universal, d.byWorld[worldId] || [], d.byBoss[enemyDef.id] || []];
      const out = [];
      for (const table of tables) {
        for (const e of table) {
          if (e.categories && !e.categories.includes(enemyDef.category)) continue;
          if (Math.random() >= Math.min(1, e.chance * mult)) continue;
          const n = e.count ? randInt(e.count[0], e.count[1]) : 1;
          const existing = out.find((x) => x.id === e.material);
          if (existing) existing.count += n;
          else out.push({ id: e.material, count: n });
        }
      }
      return out;
    }

    // costs: { glueglue, seals?, materials: { id: n } } – seals = Turmsiegel (nur Turm-Ausrüstung), aus this.seals { have(), pay(n) } (main.js)
    missing(costs) {
      const lacks = [];
      if ((costs.glueglue || 0) > this.progression.glueglue) lacks.push(G.t('common.currency'));
      if ((costs.seals || 0) > (this.seals ? this.seals.have() : 0)) lacks.push(G.t('crafting.seals'));
      for (const id of Object.keys(costs.materials || {})) {
        if (this.count(id) < costs.materials[id]) lacks.push(this.data.materials[id].name);
      }
      return lacks;
    }

    _pay(costs) {
      this.progression.glueglue -= costs.glueglue || 0;
      if (costs.seals && this.seals) this.seals.pay(costs.seals);
      for (const id of Object.keys(costs.materials || {})) this.materials[id] -= costs.materials[id];
    }

    // ---------- Verbessern ----------

    upgradeCost(item) {
      const u = this.data.upgrade;
      const next = (item.upgrade || 0) + 1;
      if (next > u.maxLevel) return null;
      if (item.tower && u.tower) { // Turm-Ausrüstung: Glüglü + Turmsiegel, kein Material (6l V1)
        const f = Math.pow(u.tower.growth, next - 1);
        return this._weaponCost(item, { level: next, glueglue: Math.round(u.tower.glueglueBase * f), seals: Math.round(u.tower.sealsBase * f), materials: {} });
      }
      const tier = u.materialTiers.find((t) => next <= t.upTo);
      const materials = {};
      const raw = tier.materials(next);
      for (const id of Object.keys(raw)) if (raw[id] > 0) materials[id] = raw[id];
      const glueglue = Math.round(u.glueglueBase[item.rarity] * Math.pow(u.glueglueGrowth, next - 1));
      return this._weaponCost(item, { level: next, glueglue, materials });
    }

    // Waffen (0.8 W4): je Versuch zusätzlich Schmiedesteine und eine Chance (Daten upgrade.weapon). Rüstung/Schmuck: chance 1, kein Stein.
    _weaponCost(item, cost) {
      const w = this.data.upgrade.weapon;
      if (!w || item.type !== 'weapon') { cost.chance = 1; return cost; }
      cost.materials[w.stone] = w.stoneCost;
      cost.chance = w.chances[cost.level - 1];
      return cost;
    }

    // Chance des nächsten Versuchs (0–1) oder null bei +10
    upgradeChance(item) {
      const c = this.upgradeCost(item);
      return c ? c.chance : null;
    }

    upgradeError(item) {
      const cost = this.upgradeCost(item);
      if (!cost) return G.t('error.upgradeMaxed');
      const lacks = this.missing(cost);
      return lacks.length ? G.t('crafting.lacks', { list: lacks.join(', ') }) : null;
    }

    // Ein Versuch (0.8 W4): Kosten werden immer bezahlt, bei Erfolg Stufe +1, bei Fehlschlag bleibt alles andere (Stufe sinkt nie).
    // → false (nicht möglich) | { item, success, level, chance, cost, undo }. Keine Ereignisse: notifyUpgraded erst nach dem Speichern.
    // undo() stellt Glüglü, Siegel, Material und Stufe wieder her (Speichern misslungen).
    upgrade(item, rnd) {
      if (this.upgradeError(item)) return false;
      const cost = this.upgradeCost(item);
      const before = item.upgrade || 0;
      const gold = this.progression.glueglue;
      const mats = {};
      for (const id of Object.keys(cost.materials || {})) mats[id] = this.count(id);
      this._pay(cost);
      const success = cost.chance >= 1 || (rnd || Math.random)() < cost.chance;
      if (success) this.inventory.setUpgrade(item, cost.level);
      const undo = () => {
        this.progression.glueglue = gold;
        if (cost.seals && this.seals && this.seals.refund) this.seals.refund(cost.seals);
        for (const id of Object.keys(mats)) this.materials[id] = mats[id];
        if (success) this.inventory.setUpgrade(item, before);
      };
      return { item, success, level: cost.level, chance: cost.chance, cost, undo };
    }

    // Nach erfolgreichem Speichern: Quests, Statistik und Titel zählen nur gelungene Verbesserungen
    notifyUpgraded(res) {
      if (res && res.success && this.onUpgraded) this.onUpgraded(res.item);
    }

    // ---------- Funde zum Wellen-/Ebenenende (0.8 W4) ----------
    // Hämmer und Schmiedesteine von Bossen, Mini-Bossen und Eliten zählen erst, wenn die Welle bzw. Ebene geschafft ist (kein Bodenstück,
    // kein Wiederholen per Weltwechsel). main.js merkt besiegte Gegner vor (notePending) und ruft beim Abschluss grantPending.
    // ctx: { tower, tier }. Ergebnis [{ id, count }], direkt gutgeschrieben.
    notePending(enemyDef, ctx) {
      if (!enemyDef || enemyDef.prop) return;
      const cat = enemyDef.category;
      if (cat !== 'boss' && cat !== 'miniboss' && cat !== 'elite') return;
      if (!this.pending) this.pending = [];
      this.pending.push({ def: enemyDef, ctx: ctx || {} });
    }

    clearPending() {
      this.pending = null;
    }

    // wave: { tower, world, wave } – dazu Steine je geschaffter Welle/Ebene (perWave/perFloor) und sichere Wellen (sureWaves).
    // Liste zuerst entnehmen und leeren, dann gutschreiben (addMaterial kann über Quest/Rezept sofort speichern).
    grantPending(wave) {
      const list = this.pending || [];
      this.pending = null;
      const F = this.data.forgeStones;
      const sum = {};
      const add = (arr) => { for (const d of arr) sum[d.id] = (sum[d.id] || 0) + d.count; };
      let elite = 0;
      for (const p of list) {
        add(this.rollHammerDrops(p.def, p.ctx));
        const st = this.rollForgeStones(p.def, p.ctx);
        if (p.def.category === 'elite') { for (const d of st) elite += d.count; } else add(st);
      }
      if (F && elite > 0) add([{ id: F.id, count: Math.min(elite, F.eliteCap || 1) }]);
      add(this._rollPerWave(wave || {}));
      const out = [];
      const order = (this.data.hammers ? this.data.hammers.order : []).concat(this.data.forgeStones ? [this.data.forgeStones.id] : []);
      for (const id of order) if (sum[id] > 0) { this.addMaterial(id, sum[id]); out.push({ id, count: sum[id] }); }
      return out;
    }

    // Schmiedesteine eines Gegners (Boss, Mini-Boss, Elite) → [{ id, count }]
    rollForgeStones(enemyDef, ctx) {
      const F = this.data.forgeStones;
      if (!F || !enemyDef) return [];
      const place = ctx && ctx.tower ? F.tower : F.world;
      const e = place && place[enemyDef.category];
      if (!e) return [];
      let mult = 1;
      if (ctx && ctx.tower && F.tower.tierMult) mult = F.tower.tierMult[Math.max(0, Math.min(F.tower.tierMult.length - 1, (ctx.tier || 1) - 1))];
      let n = 0;
      for (let k = 0; k < (e.rolls || 1); k++) if (Math.random() < Math.min(1, e.chance * mult)) n += e.count ? randInt(e.count[0], e.count[1]) : 1;
      return n > 0 ? [{ id: F.id, count: n }] : [];
    }

    _rollPerWave(wave) {
      const F = this.data.forgeStones;
      if (!F) return [];
      let n = 0;
      const sure = !wave.tower && F.sureWaves && F.sureWaves[wave.world];
      if (sure && sure.includes(wave.wave)) n += 1;
      const e = wave.tower ? F.perFloor : F.perWave;
      if (e && Math.random() < e.chance) n += 1;
      return n > 0 ? [{ id: F.id, count: n }] : [];
    }

    // ---------- Hämmer (0.8 W3): Waffenboni neu würfeln, Daten in G.craftingData.hammers, Würfel in G.weaponBonus ----------

    // Hammer-Funde eines besiegten Gegners → [{ id, count }]. ctx: { tower, tier (1–3) } – Stufen-Faktor nur für Turm-Bosse
    rollHammerDrops(enemyDef, ctx) {
      const H = this.data.hammers;
      if (!H || !enemyDef || enemyDef.prop) return [];
      const place = ctx && ctx.tower ? H.tower : H.world;
      const table = place[enemyDef.category];
      if (!table) return [];
      let mult = 1;
      if (ctx && ctx.tower && enemyDef.category === 'boss') mult = H.tower.tierMult[Math.max(0, Math.min(H.tower.tierMult.length - 1, (ctx.tier || 1) - 1))];
      const out = [];
      for (const id of H.order) if (table[id] && Math.random() < Math.min(1, table[id] * mult)) out.push({ id, count: 1 });
      return out;
    }

    // Turm Ebene 100 geschafft: sichere Hämmer + Chancen, direkt gutgeschrieben → [{ id, count }]
    grantFloor100() {
      const H = this.data.hammers;
      if (!H) return [];
      const out = [];
      const F = this.data.forgeStones;
      if (F && F.floor100 > 0) { this.addMaterial(F.id, F.floor100); out.push({ id: F.id, count: F.floor100 }); }
      for (const id of H.order) {
        let n = H.floor100.sure[id] || 0;
        if (H.floor100.chance[id] && Math.random() < H.floor100.chance[id]) n += 1;
        if (n > 0) { this.addMaterial(id, n); out.push({ id, count: n }); }
      }
      return out;
    }

    // Hämmer aus einer Kiste (Shop), direkt gutgeschrieben → [{ id, count }]
    grantChest(chestId) {
      const H = this.data.hammers;
      const table = H && H.chests[chestId];
      if (!table) return [];
      const out = [];
      for (const id of H.order) if (table[id] && Math.random() < table[id]) { this.addMaterial(id, 1); out.push({ id, count: 1 }); }
      return out;
    }

    // Warum ein Hammer jetzt nicht geht (Text) oder null. kind: 'reroll' | 'fine'; opts: { index (Feinhammer), protect (Goldener Hammer) }
    hammerError(item, kind, opts) {
      const o = opts || {};
      if (!item || item.type !== 'weapon' || !Array.isArray(item.bonuses)) return G.t('hammer.errWeaponOnly');
      if (item.locked) return G.t('hammer.errLocked');
      if (kind === 'fine') {
        if (this.count('hammerFine') < 1) return G.t('hammer.errNone', { name: this.data.materials.hammerFine.name });
        if (!(o.index >= 0 && o.index < item.bonuses.length)) return G.t('hammer.errPickBonus');
        return null;
      }
      if (kind !== 'reroll') return G.t('hammer.errWeaponOnly');
      if (this.count('hammerReroll') < 1) return G.t('hammer.errNone', { name: this.data.materials.hammerReroll.name });
      if (o.protect >= 0 && (this.count('hammerGold') < 1 || o.protect >= item.bonuses.length)) return G.t('hammer.errNone', { name: this.data.materials.hammerGold.name });
      return null;
    }

    // Hammer einsetzen: Verbrauch und Wurf sofort (klappt immer, neue Boni gelten auch wenn schlechter). Stufe, Werte, Sperre und
    // MIMO-Bonus bleiben. Gibt { kind, before, after, used, undo } zurück oder null. undo() stellt Boni und Bestand wieder her
    // (wenn das Speichern misslingt). rnd: nur für Tests.
    useHammer(item, kind, opts, rnd) {
      if (this.hammerError(item, kind, opts)) return null;
      const o = opts || {};
      const W = G.weaponBonus;
      const r = rnd || Math.random;
      const before = item.bonuses;
      const used = {};
      let after;
      if (kind === 'fine') {
        after = W.rerollOne(before, o.index, r);
        used.hammerFine = 1;
      } else {
        const protect = o.protect >= 0 ? o.protect : -1;
        after = W.rerollAll(before, r, protect);
        used.hammerReroll = 1;
        if (protect >= 0) used.hammerGold = 1;
      }
      for (const id of Object.keys(used)) this.materials[id] -= used[id];
      this.inventory.setBonuses(item, after);
      const undo = () => {
        for (const id of Object.keys(used)) this.materials[id] = this.count(id) + used[id];
        this.inventory.setBonuses(item, before);
      };
      return { kind, before, after, used, index: o.index, protect: o.protect, undo };
    }

    // ---------- Rezepte ----------

    isDiscovered(id) {
      return !!this.discovered[id];
    }

    discover(id) {
      if (this.discovered[id] || !this.data.byRecipe[id]) return false;
      this.discovered[id] = true;
      if (this.onDiscover) this.onDiscover(this.data.byRecipe[id]);
      return true;
    }

    // Entdeckungen durch Bosse/Welten (Materialien werden in addMaterial geprüft)
    checkDiscoveries(ctx) {
      for (const r of this.data.recipes) {
        if (this.discovered[r.id] || !r.discover) continue;
        if (r.discover.boss && ctx.bossKills && ctx.bossKills[r.discover.boss]) this.discover(r.id);
        if (r.discover.world && ctx.worldId === r.discover.world) this.discover(r.id);
        if (r.discover.material && this.count(r.discover.material) > 0) this.discover(r.id);
      }
    }

    craftError(recipe) {
      if (!this.isDiscovered(recipe.id)) return G.t('error.recipeUnknown');
      if (recipe.type === 'item' && !this.player.classId) return G.t('error.chooseClass');
      const lacks = this.missing(recipe.cost);
      return lacks.length ? G.t('crafting.lacks', { list: lacks.join(', ') }) : null;
    }

    // Gibt { item } oder { material, count } zurück, sonst null
    craft(recipeId) {
      const recipe = this.data.byRecipe[recipeId];
      if (!recipe || this.craftError(recipe)) return null;
      this._pay(recipe.cost);
      let result;
      if (recipe.type === 'material') {
        this.materials[recipe.result.material] = this.count(recipe.result.material) + recipe.result.count;
        result = { material: recipe.result.material, count: recipe.result.count };
      } else {
        const r = recipe.result;
        const item = this.generator.generate({
          rarity: r.rarity,
          ilvl: Math.max(1, Math.floor(this.levelSource())),
          classId: this.player.classId,
          type: r.itemType,
          uniqueId: r.uniqueId,
        });
        // Hergestellte Items gehen nie verloren (auch bei vollem Inventar)
        this.inventory.add(item, true);
        result = { item };
      }
      if (this.onCrafted) this.onCrafted(recipe, result);
      return result;
    }

    // ---------- Prestige ----------

    // Normale und epische Materialien entfernen, legendäre und MIMO-Materialien behalten
    _lostOnPrestige(id) {
      if (this.data.materials[id].keep) return false; // Hämmer (0.8 W3) überstehen Prestige
      const tier = this.data.materials[id].tier;
      return tier === 'normal' || tier === 'epic';
    }

    // Anzahl Materialien, die ein Prestige wegnimmt (Vorschau P4)
    prestigeLoss() {
      let n = 0;
      for (const id of Object.keys(this.materials)) if (this._lostOnPrestige(id)) n += this.materials[id];
      return n;
    }

    resetForPrestige() {
      for (const id of Object.keys(this.materials)) if (this._lostOnPrestige(id)) delete this.materials[id];
    }

    // ---------- Speichern ----------

    serialize() {
      const materials = Object.assign({}, this.materials);
      // Legendäre/MIMO-Materialien, die noch am Boden liegen, gehen nie verloren
      if (this.extraMaterialsProvider) {
        for (const m of this.extraMaterialsProvider()) materials[m.id] = (materials[m.id] || 0) + m.count;
      }
      return { materials, discovered: Object.keys(this.discovered) };
    }

    deserialize(d) {
      this.reset();
      if (d.materials && typeof d.materials === 'object') {
        for (const id of Object.keys(d.materials)) {
          const n = d.materials[id];
          if (this.data.materials[id] && Number.isInteger(n) && n > 0) this.materials[id] = n;
        }
      }
      if (Array.isArray(d.discovered)) for (const id of d.discovered) if (this.data.byRecipe[id]) this.discovered[id] = true;
    }
  }

  G.CraftingSystem = CraftingSystem;
})();
