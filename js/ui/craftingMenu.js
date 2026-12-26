// Crafting-Menü (Taste H): Materialien, Items verbessern, Rezepte (Herstellen & Kombinieren).
// Unentdeckte Rezepte zeigen weder Namen noch Zutaten.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function gold(n) {
    return n.toLocaleString('de-DE');
  }

  // Wo ein Material fällt (aus den Drop-Tabellen abgeleitet)
  function materialSources(id) {
    const d = G.craftingData.drops;
    const parts = [];
    const cats = new Set();
    for (const e of d.universal) if (e.material === id) e.categories.forEach((c) => cats.add(c));
    if (cats.size) parts.push(G.t('crafting.sourceEverywhere', { categories: [...cats].map((c) => G.enemyCategories[c]).join(', ') }));
    for (const w of Object.keys(d.byWorld)) {
      if (d.byWorld[w].some((e) => e.material === id) && G.worldData) parts.push(G.worldData.byId[w].name);
    }
    for (const b of Object.keys(d.byBoss)) if (d.byBoss[b].some((e) => e.material === id)) parts.push(G.enemies[b].name);
    if (G.craftingData.recipes.some((r) => r.type === 'material' && r.result.material === id)) parts.push(G.t('crafting.sourceCraftable'));
    return parts.join(' · ');
  }

  const TYPE_NAMES = {
    weapon: () => G.t('itemType.weapon'),
    helmet: () => G.t('itemType.helmet'),
    armor: () => G.t('itemType.armor'),
    boots: () => G.t('itemType.boots'),
    amulet: () => G.t('itemType.amulet'),
    ring: () => G.t('itemType.ring'),
  };
  // Ergebnis „Normales / Episches / Legendäres Item: Typ“ – je Seltenheit ein eigener Text (Grammatik je Sprache)
  const RESULT_TEXTS = {
    normal: (type) => G.t('crafting.resultNormal', { type }),
    epic: (type) => G.t('crafting.resultEpic', { type }),
    legendary: (type) => G.t('crafting.resultLegendary', { type }),
  };

  // Gezeichnete Symbole (0.7 M2): Materialien „mat-<id>“ aus js/data/icons.js, Rezepte zeigen ihr Ergebnis
  // (Material bzw. Gegenstand; MIMO-Unikat = sein Grundgegenstand, zufälliges MIMO = Waffe der eigenen Klasse)
  const TYPE_BASE = { helmet: 'helm', armor: 'plate', boots: 'boots', amulet: 'amulet', ring: 'ring' };
  function matIcon(id, size, cls) {
    const tier = G.craftingData.materials[id].tier;
    return G.icons.html('mat-' + id, size, G.icons.accentFor(tier), size >= 40 && tier !== 'normal' ? tier : null, cls);
  }
  function recipeBase(r, classId) {
    const res = r.result;
    if (res.uniqueId) return G.itemData.uniques[res.uniqueId].base;
    if (res.itemType && res.itemType !== 'weapon') return TYPE_BASE[res.itemType];
    const B = G.itemData.bases;
    return Object.keys(B).find((k) => B[k].type === 'weapon' && B[k].classId === classId) || 'sword';
  }
  function recipeIcon(r, size, classId, cls) {
    if (r.type === 'material') return matIcon(r.result.material, size, cls);
    return G.icons.html(recipeBase(r, classId), size, G.icons.accentFor(r.result.rarity), size >= 40 ? r.result.rarity : null, cls);
  }
  const svgHtml = (name, cls) => { if (!G.menuIcons) return ''; const s = G.menuIcons.svg(name); if (cls) s.classList.add(cls); return s.outerHTML; };

  function resultText(r) {
    const res = r.result;
    if (r.type === 'material') {
      const m = G.craftingData.materials[res.material];
      return `${res.count}× ${m.name}`;
    }
    if (res.uniqueId) return G.t('crafting.resultUnique', { name: G.itemData.uniques[res.uniqueId].name });
    if (res.rarity === 'mimo') return G.t('crafting.resultRandomMimo');
    return RESULT_TEXTS[res.rarity](TYPE_NAMES[res.itemType]());
  }

  class CraftingMenu {
    constructor({ crafting, inventory, player, progression, loop, input, canOpen, onChanged }) {
      this.crafting = crafting;
      this.inv = inventory;
      this.player = player;
      this.progression = progression;
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.onChanged = onChanged;
      this.isOpen = false;
      this.tab = 'recipes';
      this.selectedId = null;
      this.recipeId = null; // gewähltes Rezept (nur Anzeige, nicht gespeichert)

      const $ = (id) => document.getElementById(id);
      this.root = $('crafting');
      this.content = $('crafting-content');
      this.tabsEl = $('crafting-tabs');
      this.goldEl = $('crafting-gold');

      $('crafting-button').addEventListener('click', () => this.toggle());
      $('crafting-close').addEventListener('click', () => this.close());
      this.tabsEl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        this.tab = b.dataset.tab;
        this.render();
      });
      this.content.addEventListener('click', (e) => {
        const sel = e.target.closest('[data-select]');
        if (sel) {
          this.selectedId = sel.dataset.select;
          this._focusAfter = `[data-select="${this.selectedId}"]`;
          this.render();
          return;
        }
        const rcp = e.target.closest('[data-recipe]');
        if (rcp) {
          this.recipeId = rcp.dataset.recipe; // genau ein Rezept ausgewählt (Items und Materialien teilen das Detailfeld)
          this._focusAfter = `[data-recipe="${this.recipeId}"]`;
          this.render();
          return;
        }
        const b = e.target.closest('[data-action]');
        if (b && !b.disabled) this._action(b.dataset.action, b.dataset.id);
      });
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
        if (G.controls.matches(e, 'menuCrafting')) {
          if (this.isOpen || (!this.loop.paused && this.canOpen())) this.toggle();
          e.preventDefault();
        } else if (G.controls.matches(e, 'back') && this.isOpen && !G.confirmDialog.isOpen()) {
          this.close();
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }, true);
    }

    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }

    open(tab) {
      if (this.isOpen || !this.canOpen()) return;
      if (tab) this.tab = tab;
      this.isOpen = true;
      this.render();
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'crafting');
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'crafting');
    }

    _action(action, id) {
      const c = this.crafting;
      if (action === 'upgrade') {
        const item = this.inv.get(id);
        if (item && c.upgrade(item)) {
          this.player.refreshBonuses(false);
          G.toast(G.t('crafting.upgraded', { name: this.inv.displayName(item) }), 'success');
        }
      } else if (action === 'craft') {
        const res = c.craft(id);
        if (res && res.item) G.toast(G.t('crafting.crafted', { name: res.item.name }), 'success');
        else if (res) G.toast(G.t('crafting.craftedMaterial', { count: res.count, name: G.craftingData.materials[res.material].name }), 'success');
      }
      if (this.onChanged && this.onChanged() === false) G.toast(G.t('crafting.unsaved'), 'error', 8000); // Speichern misslungen: warnen
      // Fokus bleibt nach dem Herstellen/Verbessern auf dem Knopf (Controller/Tastatur), ist er jetzt gesperrt, auf der gewählten Zeile
      this._focusAfter = `[data-action="${action}"]:not(:disabled)`;
      this._focusFallback = action === 'upgrade' ? `[data-select="${this.selectedId}"]` : `[data-recipe="${this.recipeId}"]`;
      this.render();
    }

    render() {
      for (const b of this.tabsEl.querySelectorAll('[data-tab]')) b.classList.toggle('active', b.dataset.tab === this.tab);
      this.goldEl.textContent = G.t('common.glueglue', { amount: gold(this.progression.glueglue) });
      const r = { materials: () => this._materials(), upgrade: () => this._upgrade(), recipes: () => this._recipes() };
      this.content.innerHTML = (r[this.tab] || r.recipes)();
      // Nach einer Auswahl bleibt der Fokus auf der gewählten Zeile (Tastatur und Controller)
      if (this._focusAfter) {
        const f = this.content.querySelector(this._focusAfter) || (this._focusFallback && this.content.querySelector(this._focusFallback));
        this._focusAfter = this._focusFallback = null;
        if (f) f.focus({ preventScroll: true });
      }
    }

    // Kostenzeilen: Symbol, Name, Bestand / Bedarf. Fehlt etwas, ist die Zeile schraffiert, mit Warnzeichen (nie nur Farbe, nie Rot)
    _costHtml(cost) {
      const c = this.crafting;
      const warn = svgHtml('warn', 'cost-warn');
      let html = '<ul class="cost-list">';
      if (cost.glueglue) {
        const ok = this.progression.glueglue >= cost.glueglue;
        html += `<li class="${ok ? 'ok' : 'lack'}">${ok ? '' : warn}<span class="coin-sm"></span> <span class="cost-name">${G.t('common.glueglue', { amount: gold(cost.glueglue) })}</span></li>`;
      }
      if (cost.seals) {
        const have = c.seals ? c.seals.have() : 0;
        const ok = have >= cost.seals;
        html += `<li class="${ok ? 'ok' : 'lack'}">${ok ? '' : warn}<span class="cost-name">◈ ${esc(G.t('crafting.sealsCost', { have: gold(have), need: gold(cost.seals) }))}</span></li>`;
      }
      for (const id of Object.keys(cost.materials || {})) {
        const m = G.craftingData.materials[id];
        const need = cost.materials[id];
        const have = c.count(id);
        const ok = have >= need;
        html += `<li class="${ok ? 'ok' : 'lack'}">${ok ? '' : warn}${matIcon(id, 22, 'cost-icon')}<span class="cost-name">${esc(m.name)}</span> <strong>${have} / ${need}</strong></li>`;
      }
      return `${html}</ul>`;
    }

    _materials() {
      const c = this.crafting;
      const cards = G.craftingData.materialOrder.map((id) => {
        const m = G.craftingData.materials[id];
        const n = c.count(id);
        return `<div class="mat-card tier-${m.tier} ${n ? '' : 'empty'}">${matIcon(id, 48, 'mat-icon')}` +
          `<div class="mat-info"><strong class="r-text-${m.tier}">${esc(m.name)}</strong><span class="mat-count">× ${n}</span>` +
          `<span class="muted">${esc(m.text)}</span><span class="mat-src">${esc(materialSources(id))}</span></div></div>`;
      }).join('');
      return `<section class="j-section"><h2>${G.t('crafting.materials')} <span class="j-reset">${G.t('crafting.materialsNote')}</span></h2><div class="mat-grid">${cards}</div></section>`;
    }

    _upgrade() {
      const inv = this.inv;
      const items = inv.items.slice().sort((a, b) => (inv.isEquipped(b.id) - inv.isEquipped(a.id)) || (b.upgrade - a.upgrade) || (b.score - a.score));
      if (!items.length) return `<p class="muted">${G.t('crafting.noItems')}</p>`;
      if (!this.selectedId || !inv.get(this.selectedId)) this.selectedId = items[0].id;
      const list = items.map((it) =>
        `<div class="upg-row ${it.id === this.selectedId ? 'selected' : ''}" tabindex="-1" data-select="${it.id}">${G.icons.itemHtml(it, 26, true, 'upg-icon')}` +
        `<span class="r-text-${it.rarity}">${esc(inv.displayName(it))}</span>${inv.isEquipped(it.id) ? '<span class="b-eq-inline">E</span>' : ''}${it.id === this.selectedId ? svgHtml('check', 'row-check') : ''}</div>`).join('');
      const item = inv.get(this.selectedId);
      const c = this.crafting;
      const cost = c.upgradeCost(item);
      const max = G.craftingData.upgrade.maxLevel;
      let detail = `<div class="upg-title">${G.icons.itemHtml(item, 56, true, 'upg-big')}<div><h3 class="r-text-${item.rarity}">${esc(inv.displayName(item))}</h3><div class="upg-level">${G.t('crafting.upgradeLevel', { level: `<strong>+${item.upgrade}</strong>`, max })}</div></div></div>`;
      // Rautenkette: erreichte Stufen hell, Stufe 10 türkis-weiß
      detail += `<div class="upg-bar${item.upgrade >= max ? ' full' : ''}">` + Array.from({ length: max }, (_, i) => `<span class="${i < item.upgrade ? 'on' : ''}"></span>`).join('') + '</div>';
      if (cost) {
        const next = G.itemMath.upgradedStats(item.baseStats, cost.level, G.itemData);
        detail += `<table class="upg-stats"><tr><th>${G.t('crafting.colStat')}</th><th>${G.t('crafting.colNow')}</th><th>+${cost.level}</th></tr>`;
        for (const k of G.itemData.statOrder) {
          if (item.stats[k] === undefined) continue;
          detail += `<tr><td>${G.itemData.stats[k].name}</td><td>${G.itemText.fmtStat(k, item.stats[k])}</td><td class="up">${G.itemText.fmtStat(k, next[k])}</td></tr>`;
        }
        detail += `</table><h4>${G.t('crafting.cost')}</h4>` + this._costHtml(cost) + (item.tower ? `<p class="muted small">${esc(G.t('crafting.towerNote'))}</p>` : '');
        const err = c.upgradeError(item);
        detail += `<button type="button" class="craft-btn" data-action="upgrade" data-id="${item.id}" ${err ? `disabled title="${esc(err)}"` : ''}>${G.t('crafting.upgradeTo', { level: cost.level })}</button>`;
        if (err) detail += `<div class="craft-err">${esc(err)}</div>`;
      } else {
        detail += `<p class="up">${G.t('crafting.maxed')}</p>`;
      }
      return `<div class="upg-layout"><div class="upg-list">${list}</div><div class="upg-detail">${detail}<p class="muted small">${G.t('crafting.upgradeNote', { percent: Math.round(G.craftingData.upgrade.statBonusPerLevel * 100) })}${item.bonuses ? ' ' + G.t('bonus.noUpgrade') : ''}</p></div></div>`;
    }

    // Detailfeld rechts: großes Symbol, Ergebnis, Kosten, Knopf (gesperrt mit Grund)
    _recipeDetail(r) {
      const err = this.crafting.craftError(r);
      const res = r.result.rarity ? `res-${r.result.rarity}` : 'res-material';
      return `<div class="recipe-card rcp-detail ${res}"><div class="recipe-head">${recipeIcon(r, 64, this.player.classId, 'recipe-icon')}<div><h3>${esc(r.name)}</h3>` +
        `<div class="recipe-result">→ ${esc(resultText(r))}</div></div></div>${r.text ? `<p class="muted">${esc(r.text)}</p>` : ''}` +
        `<h4>${G.t('crafting.cost')}</h4>` + this._costHtml(r.cost) +
        `<button type="button" class="craft-btn" data-action="craft" data-id="${r.id}" ${err ? `disabled title="${esc(err)}"` : ''}>${r.type === 'item' ? G.t('crafting.craft') : G.t('crafting.combine')}</button>` +
        (err ? `<div class="craft-err">${esc(err)}</div>` : '') + '</div>';
    }

    // Rezepte: Liste links (Items, dann Materialien; Haken = herstellbar), genau ein Rezept gewählt, ein festes Detailfeld rechts
    _recipes() {
      const c = this.crafting;
      const all = G.craftingData.recipes;
      const known = all.filter((r) => c.isDiscovered(r.id));
      if (!this.recipeId || !known.some((r) => r.id === this.recipeId)) this.recipeId = known.length ? known[0].id : null;
      const section = (type, title) => {
        const list = all.filter((r) => r.type === type);
        const rows = list.filter((r) => c.isDiscovered(r.id)).map((r) => {
          const ok = !c.craftError(r);
          const sel = r.id === this.recipeId;
          return `<button type="button" class="rcp-row ${r.result.rarity ? `res-${r.result.rarity}` : 'res-material'} ${ok ? 'ok' : 'no'}${sel ? ' sel' : ''}" data-recipe="${r.id}" aria-pressed="${sel}">` +
            `${recipeIcon(r, 28, this.player.classId, 'rcp-icon')}<span class="rcp-name">${esc(r.name)}</span>${svgHtml(ok ? 'check' : 'x', 'rcp-state')}</button>`;
        });
        const hidden = list.length - rows.length;
        for (let i = 0; i < hidden; i++) {
          rows.push(`<div class="rcp-row unknown" title="${esc(G.t('crafting.unknownRecipeHint'))}">${svgHtml('lock', 'rcp-icon')}<span class="rcp-name">${G.t('crafting.unknownRecipe')}</span></div>`);
        }
        return `<h2>${title}</h2><div class="rcp-list">${rows.join('')}</div>`;
      };
      const cur = this.recipeId ? G.craftingData.byRecipe[this.recipeId] : null;
      return `<p class="muted">${G.t('crafting.discovered', { known: known.length, total: all.length })}</p>` +
        `<div class="rcp-layout"><div class="rcp-side">${section('item', G.t('crafting.sectionItems'))}${section('material', G.t('crafting.sectionMaterials'))}</div>` +
        `<div class="rcp-main">${cur ? this._recipeDetail(cur) : `<p class="muted">${G.t('crafting.unknownRecipeHint')}</p>`}</div></div>`;
    }
  }

  G.CraftingMenu = CraftingMenu;
  G.craftingText = Object.freeze({ resultText, materialSources });
})();
