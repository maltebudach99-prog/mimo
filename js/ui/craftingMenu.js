// Crafting-Menü (Taste H): Materialien, Items verbessern, Rezepte (Herstellen & Kombinieren), Waffenboni mit Hämmern (0.8 W3).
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
    // onHammer(): nach einem Hammer sofort speichern, false = misslungen (dann wird alles zurückgesetzt); calm(): Bewegung reduzieren
    // onForge(): nach einem Verbessern-Versuch sofort speichern (W4), false = misslungen → Versuch wird zurückgenommen
    constructor({ crafting, inventory, player, progression, loop, input, canOpen, onChanged, onHammer, onForge, audio, calm }) {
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
      // Waffenboni (W3) – nur Menüzustand, nie gespeichert: gewählte Waffe, gewählter Hammer, gewählter Bonus, geschützter Bonus
      this.onHammer = onHammer || null;
      this.onForge = onForge || null;
      this.stoneIn = null;     // W4: Waffe, auf die der Schmiedestein gezogen wurde (nur Anzeige – ausgelöst wird erst mit dem Knopf)
      this.forgeResult = null; // W4: { itemId, success, level } – Ergebniszeile nach dem letzten Versuch
      this.audio = audio || null;
      this.calm = calm || (() => false);
      this.hbWeaponId = null;
      this.armed = null;     // 'reroll' | 'fine' | null
      this.pickIndex = -1;   // Bonus für den Feinhammer bzw. den Goldenen Hammer
      this.protectIndex = -1; // Goldener Hammer: geschützter Platz beim nächsten Wandelhammer (nichts verbraucht, bis gewandelt wird)
      this.lastResult = null; // { itemId, before } – Anzeige alt blass / neu nach dem letzten Hammer
      this.hbNote = '';
      this._busy = false;    // Rückfrage offen oder Hammer läuft: kein zweiter Hammer (Doppelklick, gedrückte Taste)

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
        if (!this.isOpen) return; // nur das offene Menü wertet Klicks aus
        if (this._dragEnded) { this._dragEnded = false; return; } // Klick nach dem Ziehen nicht noch einmal auswerten
        if (this.tab === 'bonuses' && this._hbClick(e)) return;
        const sel = e.target.closest('[data-select]');
        if (sel) {
          if (sel.dataset.select !== this.selectedId) { this.stoneIn = null; this.forgeResult = null; }
          this.selectedId = sel.dataset.select;
          this._focusAfter = `[data-select="${this.selectedId}"]`;
          this.render();
          if (this.tab === 'upgrade') this._narrowScroll('.upg-detail'); // schmal: Chance, Kosten und Knopf ins Bild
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
      // Gehaltene Eingabe-/Leertaste wiederholt keinen Klick (W4: nie zwei Versuche bzw. Hämmer durch eine gedrückte Taste)
      this.content.addEventListener('keydown', (e) => { if (e.repeat && G.controls.matches(e, 'confirm')) e.preventDefault(); });
      // Hämmer ziehen (W3): Zeiger-Ereignisse, das Ziehbild ist ein einziges wiederverwendetes Element
      this.content.addEventListener('pointerdown', (e) => this._dragStart(e));
      window.addEventListener('pointermove', (e) => this._dragMove(e), { passive: false });
      window.addEventListener('pointerup', (e) => this._dragEnd(e));
      window.addEventListener('pointercancel', () => this._dragCancel());
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
        if (G.controls.matches(e, 'menuCrafting')) {
          if (this.isOpen && G.confirmDialog.isOpen()) { e.preventDefault(); return; } // offene Hammer-Rückfrage: Schmiede bleibt offen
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

    open(tab, itemId) {
      if (this.isOpen || !this.canOpen()) return;
      if (tab) this.tab = tab;
      if (itemId) this._hbSelect(itemId); // aus dem Inventar: Waffe gleich gewählt
      this.isOpen = true;
      this.render();
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'crafting');
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this._stopStrike();
      this._dragCancel();
      this.armed = null;
      this.protectIndex = -1; // Abbrechen kostet nichts
      this.stoneIn = null;     // W4: Anzeige beim nächsten Öffnen frisch
      this.forgeResult = null;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'crafting');
    }

    _action(action, id) {
      const c = this.crafting;
      if (action === 'upgrade') { this._forgeApply(id); return; }
      if (action === 'craft') {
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
      const r = { materials: () => this._materials(), upgrade: () => this._upgrade(), recipes: () => this._recipes(), bonuses: () => this._bonuses() };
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
          `<span class="muted">${esc(m.text)}</span><span class="mat-src">${esc(m.source || materialSources(id))}</span></div></div>`;
      }).join('');
      return `<section class="j-section"><h2>${G.t('crafting.materials')} <span class="j-reset">${G.t('crafting.materialsNote')}</span></h2><div class="mat-grid">${cards}</div>` +
        (G.craftingData.hammers ? `<p class="muted small">${esc(G.t('crafting.hammerSourceNote'))}</p>` : '') + '</section>';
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
      const weapon = !!(cost && item.type === 'weapon' && G.craftingData.upgrade.weapon);
      const stoneId = G.craftingData.upgrade.weapon ? G.craftingData.upgrade.weapon.stone : null;
      const loaded = weapon && this.stoneIn === item.id;
      // Waffe = Ablagefläche für den Schmiedestein (W4); eingelegt löst noch nichts aus
      let detail = `<div class="upg-title${weapon ? ' fg-drop' : ''}${loaded ? ' loaded' : ''}"${weapon ? ' data-forge-drop' : ''}>${G.icons.itemHtml(item, 56, true, 'upg-big')}<div><h3 class="r-text-${item.rarity}">${esc(inv.displayName(item))}</h3><div class="upg-level">${G.t('crafting.upgradeLevel', { level: `<strong>+${item.upgrade}</strong>`, max })}</div>` +
        (loaded ? `<div class="fg-loaded">${matIcon(stoneId, 20, 'fg-loaded-icon')}${esc(G.t('forge.stoneIn'))}</div>` : '') + '</div></div>';
      const fr = this.forgeResult && this.forgeResult.itemId === item.id ? this.forgeResult : null;
      if (fr) detail += fr.success
        ? `<div class="fg-result ok" role="status">${svgHtml('check', 'fg-result-icon')}${esc(G.t('forge.success'))} – +${fr.level}</div>`
        : `<div class="fg-result fail" role="status">${svgHtml('warn', 'fg-result-icon')}${esc(G.t('forge.failed'))}</div>`;
      else detail += '<div class="fg-result" role="status"></div>'; // Platz fest reserviert: das Ergebnis verschiebt den Knopf nicht
      // Rautenkette: erreichte Stufen hell, Stufe 10 türkis-weiß
      detail += `<div class="upg-bar${item.upgrade >= max ? ' full' : ''}">` + Array.from({ length: max }, (_, i) => `<span class="${i < item.upgrade ? 'on' : ''}"></span>`).join('') + '</div>';
      if (cost) {
        const next = G.itemMath.upgradedStats(item.baseStats, cost.level, G.itemData);
        detail += `<table class="upg-stats"><tr><th>${G.t('crafting.colStat')}</th><th>${G.t('crafting.colNow')}</th><th>+${cost.level}</th></tr>`;
        for (const k of G.itemData.statOrder) {
          if (item.stats[k] === undefined) continue;
          detail += `<tr><td>${G.itemData.stats[k].name}</td><td>${G.itemText.fmtStat(k, item.stats[k])}</td><td class="up">${G.itemText.fmtStat(k, next[k])}</td></tr>`;
        }
        detail += '</table>';
        if (weapon) {
          // Chance groß als Zahl; Hinweis zum Fehlschlag nur unter 100 %
          const pct = Math.round(cost.chance * 100);
          detail += `<div class="fg-chance" aria-label="${esc(G.t('forge.chanceAria', { percent: pct + '\u00a0%' }))}"><span class="fg-pct">${pct}\u00a0%</span><span class="fg-chance-label">${esc(G.t('forge.chance'))}</span></div>`;
          if (cost.chance < 1) detail += `<p class="fg-fail-note">${esc(G.t('forge.failNote'))}</p>`;
        }
        detail += `<h4>${G.t('crafting.cost')}</h4>` + this._costHtml(cost) + (item.tower ? `<p class="muted small">${esc(G.t('crafting.towerNote'))}</p>` : '');
        if (weapon) {
          const n = c.count(stoneId);
          detail += `<div class="fg-stone-row"><button type="button" class="fg-stone" data-forge-stone ${n > 0 ? '' : 'disabled'} aria-label="${esc(G.t('forge.stoneAria', { count: n }))}">${matIcon(stoneId, 32, 'fg-stone-icon')}<span>× ${n}</span></button>` +
            `<span class="muted small">${esc(n > 0 ? G.t('forge.dropHint') : G.t('forge.noStone'))}</span></div>`;
        } else if (G.craftingData.upgrade.weapon) detail += `<p class="muted small">${esc(G.t('forge.armorNote'))}</p>`;
        const err = c.upgradeError(item);
        // 0.8 W5 B3: Knopf in einer Leiste – schmal klebt sie unten im Fenster und zeigt die Chance noch einmal (ohne Scrollen sichtbar)
        detail += '<div class="fg-dock">' + (weapon ? `<span class="fg-dock-pct" aria-hidden="true">${Math.round(cost.chance * 100)}\u00a0%</span>` : '') +
          `<button type="button" class="craft-btn" data-action="upgrade" data-id="${item.id}" ${err ? `disabled title="${esc(err)}"` : ''}>${G.t('crafting.upgradeTo', { level: cost.level })}</button>`;
        if (err) detail += `<div class="craft-err">${esc(err)}</div>`;
        detail += '</div>';
      } else {
        detail += `<p class="up">${G.t('crafting.maxed')}</p>`;
      }
      return `<div class="upg-layout"><div class="upg-list">${list}</div><div class="upg-detail">${detail}<p class="muted small">${G.t('crafting.upgradeNote', { percent: Math.round(G.craftingData.upgrade.statBonusPerLevel * 100) })}${item.bonuses ? ' ' + G.t('bonus.noUpgrade') : ''}</p></div></div>`;
    }

    // ---------- Waffenboni (0.8 W3) ----------
    // Aufbau nach waffenmenue-final (nur Vorlage): Waffenliste, Waffe links (Ablagefläche), Boni rechts, drei Hämmer mit Anzahl unten.
    // Hammer auf die Waffe ziehen (Maus/Finger) oder: Hammer wählen → Waffe wählen → Rückfrage bestätigen (Klick, Tastatur, Controller).

    _hbWeapons() {
      const inv = this.inv;
      return inv.items.filter((it) => it.type === 'weapon' && Array.isArray(it.bonuses))
        .sort((a, b) => (inv.isEquipped(b.id) - inv.isEquipped(a.id)) || (b.score - a.score));
    }

    _hbSelect(id) {
      if (id === this.hbWeaponId) return;
      this.hbWeaponId = id;
      this.pickIndex = -1;
      this.protectIndex = -1;
      this.armed = null;
      this.hbNote = '';
      if (!this.lastResult || this.lastResult.itemId !== id) this.lastResult = null;
    }

    _bonuses() {
      const inv = this.inv;
      const W = G.weaponBonus;
      const weapons = this._hbWeapons();
      const head = `<p class="muted small hb-only">${esc(G.t('hammer.weaponsOnly'))}</p>`;
      if (!weapons.length) return head + `<p class="muted">${G.t('hammer.noWeapons')}</p>`;
      if (!this.hbWeaponId || !weapons.some((w) => w.id === this.hbWeaponId)) this._hbSelect(weapons[0].id);
      const item = inv.get(this.hbWeaponId);
      const list = weapons.map((it) =>
        `<button type="button" class="upg-row hb-row ${it.id === item.id ? 'selected' : ''}" data-hb-weapon="${it.id}" aria-pressed="${it.id === item.id}">${G.icons.itemHtml(it, 26, true, 'upg-icon')}` +
        `<span class="r-text-${it.rarity}">${esc(inv.displayName(it))}</span>${inv.isEquipped(it.id) ? '<span class="b-eq-inline">E</span>' : ''}${it.locked ? svgHtml('lock', 'hb-row-lock') : ''}</button>`).join('');

      // Waffe (Ablagefläche): großes Symbol, Name, Seltenheit · Art, Waffenkraft; gesperrt = Hinweis
      const rarity = G.itemData.rarities[item.rarity];
      const base = G.itemData.bases[item.baseId];
      const wp = W.weaponPower(item);
      const weaponBtn = `<button type="button" class="hb-weapon r-box-${item.rarity}${this.armed ? ' armed' : ''}${item.locked ? ' locked' : ''}" data-hb-apply aria-label="${esc(G.t('hammer.weaponAria', { name: inv.displayName(item) }))}">` +
        `${G.icons.itemHtml(item, 96, true, 'hb-weapon-icon')}<strong class="r-text-${item.rarity}">${esc(inv.displayName(item))}</strong>` +
        `<span class="muted">${esc(rarity ? rarity.name : item.rarity)}${base && base.name ? ' · ' + esc(base.name) : ''}</span>` +
        `<span class="hb-wp">${esc(G.t('bonus.weaponPower'))}: <strong>${wp > 0 ? '+' + W.num(wp) + '\u00a0%' : '–'}</strong></span>` +
        (item.locked ? `<span class="hb-locked">${svgHtml('lock', 'hb-lock-ico')}${esc(G.t('hammer.errLocked'))}</span>` : '') + '</button>';

      // Boni: rechts die aktuellen (wählbar), nach einem Hammer links die alten blass, rechts „NEU“ bzw. Pfeil bei gleicher Art
      const res = this.lastResult && this.lastResult.itemId === item.id ? this.lastResult : null;
      const row = (b, i) => {
        let mark = '';
        if (res) {
          const old = res.before.find((o) => o.type === b.type);
          if (!old) mark = `<span class="hb-new">${G.t('hammer.new')}</span>`;
          else if (Math.abs(b.value - old.value) >= 0.05) mark = `<span class="hb-arrow ${b.value > old.value ? 'up' : 'down'}" aria-hidden="true">${b.value > old.value ? '▲' : '▼'}</span>`;
          else mark = '<span class="hb-arrow same" aria-hidden="true">–</span>';
        }
        const picked = i === this.pickIndex, prot = i === this.protectIndex || (!!res && res.kept === i && this.protectIndex < 0);
        return `<button type="button" class="hb-bonus${picked ? ' picked' : ''}${prot ? ' protected' : ''}" data-hb-pick="${i}" aria-pressed="${picked}">` +
          `${W.iconHtml(b.type, 24, 'hb-bonus-icon')}<span class="hb-bonus-text">${esc(W.name(b.type))}</span>` +
          `${prot ? svgHtml('lock', 'hb-prot') : ''}<span class="hb-val">+${W.num(b.value)}\u00a0%</span>${mark}` +
          `${picked ? `<span class="hb-picked">◀ ${G.t('hammer.picked')}</span>` : ''}${prot ? `<span class="sr-only">${G.t('hammer.protected')}</span>` : ''}</button>`;
      };
      let bonusCols = '';
      if (res) {
        // Nur Anzeige (0.8 W4): gleiche Bonusart steht auf der Höhe des neuen Bonus, die übrigen alten füllen die freien Zeilen.
        // Gespeichert bleibt die Reihenfolge unverändert.
        const slots = new Array(Math.max(item.bonuses.length, res.before.length)).fill(null);
        const used = new Set();
        item.bonuses.forEach((b, i) => {
          const k = res.before.findIndex((o, j) => !used.has(j) && o.type === b.type);
          if (k >= 0) { slots[i] = res.before[k]; used.add(k); }
        });
        res.before.forEach((o, j) => { if (!used.has(j)) { const free = slots.indexOf(null); if (free >= 0) slots[free] = o; } });
        bonusCols += `<div class="hb-col hb-old"><h4>${G.t('hammer.colBefore')}</h4>` + slots.filter(Boolean).map((b) =>
          `<div class="hb-bonus gone">${W.iconHtml(b.type, 24, 'hb-bonus-icon')}<span class="hb-bonus-text">${esc(W.name(b.type))}</span><span class="hb-val">+${W.num(b.value)}\u00a0%</span></div>`).join('') + '</div>';
      }
      bonusCols += `<div class="hb-col hb-cur"><h4>${res ? G.t('hammer.colAfter') : G.t('hammer.colNow')}</h4>${item.bonuses.map(row).join('')}</div>`;

      // Hämmer unten mit Anzahl (gewählt = Rahmen; keiner vorhanden = gesperrt)
      const M = G.craftingData.materials;
      const card = (kind, id, desc) => {
        const n = this.crafting.count(id);
        const on = kind === 'gold' ? this.protectIndex >= 0 : this.armed === kind;
        return `<button type="button" class="hb-hammer hb-${kind}${on ? ' armed' : ''}" data-hb-hammer="${kind}" aria-pressed="${on}" ${n > 0 ? '' : 'disabled'}>` +
          `${matIcon(id, 56, 'hb-hammer-icon')}<span class="hb-hammer-text"><strong>${esc(M[id].name)}</strong><span>${esc(desc)}</span></span><span class="hb-count">× ${n}</span></button>`;
      };
      const hammers = card('reroll', 'hammerReroll', G.t('hammer.descReroll')) + card('fine', 'hammerFine', G.t('hammer.descFine')) + card('gold', 'hammerGold', G.t('hammer.descGold'));
      const note = this.hbNote || (this.protectIndex >= 0 ? G.t('hammer.goldOn', { bonus: W.name(item.bonuses[this.protectIndex].type) }) : G.t('hammer.howTo'));
      return head + `<div class="hb-layout"><div class="upg-list hb-list">${list}</div><div class="hb-main">` +
        `<div class="hb-top">${weaponBtn}<div class="hb-bonuses${res ? ' two' : ''}">${bonusCols}</div></div>` +
        `<p class="hb-note" role="status">${esc(note)}</p><div class="hb-hammers">${hammers}</div></div></div>`;
    }

    // Klicks im Bereich Waffenboni; true = behandelt
    _hbClick(e) {
      const w = e.target.closest('[data-hb-weapon]');
      if (w) { this._hbSelect(w.dataset.hbWeapon); this._focusAfter = `[data-hb-weapon="${w.dataset.hbWeapon}"]`; this.render(); return true; }
      const pick = e.target.closest('[data-hb-pick]');
      if (pick) { this._hbPick(Number(pick.dataset.hbPick)); return true; }
      const h = e.target.closest('[data-hb-hammer]');
      if (h) { if (!h.disabled) this._hbHammer(h.dataset.hbHammer); return true; }
      if (e.target.closest('[data-hb-apply]')) { this._hbApply(this.armed); return true; }
      return false;
    }

    _hbPick(i) {
      this.pickIndex = this.pickIndex === i ? -1 : i;
      this.hbNote = '';
      this._focusAfter = `[data-hb-pick="${i}"]`;
      this.render();
    }

    // Hammer wählen. Goldener Hammer: schützt den gewählten Bonus (noch nichts verbraucht) bzw. hebt den Schutz wieder auf.
    _hbHammer(kind) {
      const item = this.inv.get(this.hbWeaponId);
      const M = G.craftingData.materials;
      const W = G.weaponBonus;
      this.hbNote = '';
      if (kind === 'gold') {
        if (this.protectIndex >= 0) this.protectIndex = -1;
        else if (this.pickIndex >= 0) this.protectIndex = this.pickIndex;
        else this.hbNote = G.t('hammer.pickFirst', { name: M.hammerGold.name });
      } else {
        this.armed = this.armed === kind ? null : kind;
        if (this.armed === 'fine' && this.pickIndex < 0) this.hbNote = G.t('hammer.pickFirst', { name: M.hammerFine.name });
        else if (this.armed) {
          this.hbNote = G.t('hammer.armed', { name: kind === 'fine' ? M.hammerFine.name : M.hammerReroll.name });
          // Wandelhammer mit Schutz: beide Hinweise zeigen, sonst wirkt der Goldene Hammer wie vergessen.
          if (kind === 'reroll' && item && this.protectIndex >= 0 && item.bonuses[this.protectIndex])
            this.hbNote += ' ' + G.t('hammer.goldOn', { bonus: W.name(item.bonuses[this.protectIndex].type) });
        }
      }
      if (item && item.locked && kind !== 'gold') this.hbNote = G.t('hammer.errLocked');
      this._focusAfter = `[data-hb-hammer="${kind}"]`;
      this.render();
    }

    // Hammer auf die Waffe: Prüfen → Rückfrage → einsetzen und sofort speichern → Animation. Misslingt das Speichern: alles zurück.
    async _hbApply(kind) {
      if (this._busy) return;
      const item = this.inv.get(this.hbWeaponId);
      if (!item) return;
      if (!kind) { this.hbNote = G.t('hammer.howTo'); this.render(); return; }
      const opts = kind === 'fine' ? { index: this.pickIndex } : { protect: this.protectIndex };
      const err = this.crafting.hammerError(item, kind, opts);
      if (err) {
        this.hbNote = err;
        if (this.audio) this.audio.play('error');
        this._focusAfter = '[data-hb-apply]';
        this.render();
        return;
      }
      this._busy = true;
      const W = G.weaponBonus;
      let text;
      if (kind === 'fine') {
        text = G.t('hammer.confirmFineText', { bonus: W.text(item.bonuses[opts.index]) });
      } else {
        text = G.t('hammer.confirmRerollText');
        if (opts.protect >= 0) text += ' ' + G.t('hammer.confirmRerollProtect', { bonus: W.text(item.bonuses[opts.protect]) });
        const chance = W.worseWeaponPowerChance(item.bonuses, opts.protect);
        if (chance !== null && chance > 0) text += ' ' + G.t('hammer.confirmChance', { chance: `${W.num(Math.round(chance * 1000) / 10)}\u00a0%` });
      }
      text += ' ' + G.t('hammer.confirmKeep');
      if (item.rarity === 'mimo') text += ' ' + G.t('hammer.confirmMimo');
      let ok = false, used = false;
      try {
        ok = await G.confirmDialog({
          title: kind === 'fine' ? G.t('hammer.confirmFineTitle') : G.t('hammer.confirmRerollTitle'),
          text,
          confirmLabel: kind === 'fine' ? G.t('hammer.confirmFine') : G.t('hammer.confirmReroll'),
        });
        if (!ok || !this.isOpen || this.inv.get(item.id) !== item) return;
        const res = this.crafting.useHammer(item, kind, opts);
        if (!res) return;
        used = true;
        const saved = this.onHammer ? this.onHammer() : true; // Verbrauch, Wurf und neue Boni in einem Speichervorgang, vor der Animation
        if (saved === false) {
          res.undo();
          this.player.refreshBonuses(false);
          this.hbNote = G.t('hammer.saveFailed');
          G.toast(G.t('hammer.saveFailed'), 'error', 8000);
          this.render();
          return;
        }
        this.player.refreshBonuses(false);
        this.lastResult = { itemId: item.id, before: res.before, kept: res.protect != null ? res.protect : -1 };
        this.armed = null;
        this.protectIndex = -1;
        if (kind !== 'fine') this.pickIndex = -1;
        this.hbNote = G.t('hammer.done', { name: this.inv.displayName(item) });
        this._focusAfter = '[data-hb-apply]';
        this.render();
        this._narrowScroll('.hb-top'); // schmal (W4): neue Boni sofort sichtbar – Waffe und Boni oben ins Bild, ohne langes Scrollen
        this._strike();
      } finally {
        // nach einem Einsatz kurze Sperre: ein Doppelklick oder eine gedrückte Taste startet keinen zweiten Hammer (Abbrechen: sofort frei)
        if (used) setTimeout(() => { this._busy = false; }, 350);
        else this._busy = false;
      }
    }

    // Verbessern (0.8 W4): ein Versuch über den Knopf (Klick, Tastatur, Controller; Ziehen legt den Stein nur ein). Kosten und Wurf werden
    // sofort gespeichert, erst danach Anzeige und Animation; misslingt das Speichern, wird alles zurückgenommen. Quests/Statistik zählen
    // nur Erfolge und erst nach dem Speichern (danach noch einmal gesichert). _busy: ein Doppelklick startet keinen zweiten Versuch.
    _forgeApply(id) {
      if (this._busy) return;
      const item = this.inv.get(id);
      if (!item) return;
      const c = this.crafting;
      this._busy = true;
      let release = 0; // ms bis zur Freigabe (nach einem Versuch kurze Sperre gegen Doppelklick)
      try {
        const res = c.upgrade(item);
        if (!res) { this.render(); return; }
        const save = this.onForge || this.onChanged;
        if (save && save() === false) {
          res.undo();
          this.player.refreshBonuses(false);
          this.forgeResult = null;
          G.toast(G.t('forge.saveFailed'), 'error', 8000);
          this.render();
          return;
        }
        this.player.refreshBonuses(false);
        c.notifyUpgraded(res);
        if (res.success && this.onChanged && this.onChanged() === false) G.toast(G.t('crafting.unsaved'), 'error', 8000); // Quest/Statistik sichern
        this.stoneIn = null;
        this.forgeResult = { itemId: item.id, success: res.success, level: item.upgrade };
        if (res.success) G.toast(G.t('crafting.upgraded', { name: this.inv.displayName(item) }), 'success');
        else G.toast(G.t('forge.failedToast', { name: this.inv.displayName(item), level: item.upgrade }), 'info', 4000);
        this._focusAfter = '[data-action="upgrade"]:not(:disabled)';
        this._focusFallback = `[data-select="${this.selectedId}"]`;
        this.render();
        this._narrowScroll('.upg-detail');
        this._strike('.upg-title .upg-big', res.success ? 'ok' : 'fail'); // Funken/Bröckchen gehen vom Waffensymbol aus
        release = 350;
      } finally {
        if (release) setTimeout(() => { this._busy = false; }, release);
        else this._busy = false;
      }
    }

    // schmal (< 700 px): Liste und Detail stehen untereinander – den Teil, um den es gerade geht, oben ins Bild holen
    _narrowScroll(sel) {
      if (!window.matchMedia || !window.matchMedia('(max-width: 699px)').matches) return;
      const el = this.content.querySelector(sel);
      if (el) el.scrollIntoView({ block: 'start' });
    }

    // Hammerschlag (< 1 s, überspringbar): Schlag auf die Waffe, höchstens 8 weiße Funken aus einem festen Pool, heller Klang.
    // Bewegung reduzieren / Effekte niedrig: nur kurzes Aufblitzen ohne Wackeln.
    // W4: auch beim Verbessern – mode 'ok' (helle Funken, heller Klang) | 'fail' (dumpfer Schlag, Stein zerbröselt grau; „Fehlgeschlagen“ steht als Ergebniszeile im Menü)
    _strike(sel, mode) {
      const target = this.content.querySelector(sel || '[data-hb-apply]');
      if (!target) return;
      const fail = mode === 'fail';
      if (this.audio) this.audio.play(fail ? 'forgeFail' : 'hammerStrike');
      if (!this.fx) {
        this.fx = document.createElement('div');
        this.fx.className = 'hb-fx hidden';
        this.fx.setAttribute('aria-hidden', 'true');
        this.fx.innerHTML = '<span class="hb-fx-hammer"></span>' + '<i></i>'.repeat(8);
        this.root.appendChild(this.fx);
        this.fx.addEventListener('animationend', (e) => { if (e.target === this.fx) this._stopStrike(); });
        this._skip = () => this._stopStrike();
      }
      const icon = sel ? (G.craftingData.upgrade.weapon ? G.craftingData.upgrade.weapon.stone : 'hammerFine') : 'hammerReroll';
      if (this.fx.dataset.icon !== icon) { this.fx.firstChild.innerHTML = matIcon(icon, 72, ''); this.fx.dataset.icon = icon; }
      this.fx.classList.toggle('fail', fail);
      const r = target.getBoundingClientRect();
      const box = this.root.getBoundingClientRect();
      this.fx.style.left = `${r.left - box.left}px`;
      this.fx.style.top = `${r.top - box.top}px`;
      this.fx.style.width = `${r.width}px`;
      this.fx.style.height = `${r.height}px`;
      this.fx.classList.remove('hidden', 'run', 'calm');
      void this.fx.offsetWidth; // Animation neu starten
      this.fx.classList.add(this.calm() ? 'calm' : 'run');
      window.addEventListener('pointerdown', this._skip, true);
      window.addEventListener('keydown', this._skip, true);
    }

    _stopStrike() {
      if (!this.fx) return;
      this.fx.classList.remove('run', 'calm');
      this.fx.classList.add('hidden');
      window.removeEventListener('pointerdown', this._skip, true);
      window.removeEventListener('keydown', this._skip, true);
    }

    // Ziehen (Maus, Finger, Stift): Hammer auf die Waffe (oder Feinhammer/Goldener Hammer auf einen Bonus) – daneben loslassen bricht ab
    _dragStart(e) {
      if (!this.isOpen || this._busy || e.button > 0) return;
      if (this.tab === 'upgrade') { // W4: Schmiedestein auf die Waffe ziehen (legt ihn nur ein)
        const s = e.target.closest('[data-forge-stone]');
        if (s && !s.disabled) this._drag = { kind: 'stone', x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, icon: s.querySelector('.fg-stone-icon') };
        return;
      }
      if (this.tab !== 'bonuses') return;
      const h = e.target.closest('[data-hb-hammer]');
      if (!h || h.disabled) return;
      this._drag = { kind: h.dataset.hbHammer, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, icon: h.querySelector('.hb-hammer-icon') };
    }

    _dragMove(e) {
      const d = this._drag;
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
      if (!d.moved) {
        d.moved = true;
        if (!this.ghost) {
          this.ghost = document.createElement('div');
          this.ghost.className = 'hb-ghost';
          this.ghost.setAttribute('aria-hidden', 'true');
          document.body.appendChild(this.ghost);
        }
        this.ghost.innerHTML = d.icon ? d.icon.outerHTML : '';
        this.ghost.classList.remove('hidden');
        this.root.classList.add('hb-dragging');
      }
      this.ghost.style.transform = `translate(${e.clientX - 32}px, ${e.clientY - 32}px)`;
      e.preventDefault();
    }

    _dragEnd(e) {
      const d = this._drag;
      if (!d || e.pointerId !== d.id) return;
      const moved = d.moved;
      this._dragCancel();
      if (!moved) return; // nur geklickt: das click-Ereignis wählt den Hammer
      this._dragEnded = true;
      setTimeout(() => { this._dragEnded = false; }, 0);
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (d.kind === 'stone') {
        if (el && el.closest('[data-forge-drop]')) { this.stoneIn = this.selectedId; this._focusAfter = '[data-action="upgrade"]:not(:disabled)'; this.render(); }
        return;
      }
      const row = el && el.closest('[data-hb-pick]');
      const onWeapon = el && el.closest('[data-hb-apply]');
      if (d.kind === 'gold') {
        if (row) { this.pickIndex = Number(row.dataset.hbPick); this.protectIndex = this.pickIndex; this.hbNote = ''; this.render(); }
        else if (onWeapon && this.protectIndex < 0) this._hbHammer('gold'); // Ziehen setzt den Schutz nur, hebt ihn nie auf
        return;
      }
      if (row && d.kind === 'fine') { this.pickIndex = Number(row.dataset.hbPick); this.armed = 'fine'; this._hbApply('fine'); return; }
      if (onWeapon) { this.armed = d.kind; this._hbApply(d.kind); }
    }

    _dragCancel() {
      this._drag = null;
      if (this.ghost) this.ghost.classList.add('hidden');
      this.root.classList.remove('hb-dragging');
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
