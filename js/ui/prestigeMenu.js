// Prestige-Menü (Taste P): Voraussetzung, Vorschau, Sicherheitsabfrage, permanente Boni, Titel.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const num = (n) => Math.round(n).toLocaleString('de-DE');

  class PrestigeMenu {
    // highestWave(): höchste erreichte Welle (für die Punkte); onPrestige(): führt das Prestige aus
    // previewSource(): Vorschau vorher → nachher (P4, main.js), sonst keine Tabelle
    constructor({ prestige, progression, highestWave, previewSource, loop, input, canOpen, onPrestige, onChanged }) {
      this.prestige = prestige;
      this.previewSource = previewSource || null;
      this.progression = progression;
      this.highestWave = highestWave;
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.onPrestige = onPrestige;
      this.onChanged = onChanged;
      this.isOpen = false;
      this.root = document.getElementById('prestige');
      this.content = document.getElementById('prestige-content');

      document.getElementById('prestige-button').addEventListener('click', () => this.toggle());
      document.getElementById('prestige-close').addEventListener('click', () => this.close());
      this.content.addEventListener('click', (e) => {
        const b = e.target.closest('[data-action]');
        if (b && !b.disabled) this._action(b.dataset.action, b.dataset.id);
      });
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
        if (G.controls.matches(e, 'menuPrestige')) {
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

    open() {
      if (this.isOpen || !this.canOpen()) return;
      this.isOpen = true;
      this.render();
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'prestige');
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'prestige');
    }

    async _action(action, id) {
      const p = this.prestige;
      if (action === 'buy') {
        if (p.buy(id)) G.toast(`${p.byId[id].name} verbessert!`, 'success');
      } else if (action === 'respec') {
        const ok = await G.confirmDialog({ title: G.t('prestige.respecTitle'), text: G.t('prestige.respecText'), confirmLabel: G.t('prestige.respecConfirm'), danger: false });
        if (!ok) return;
        p.respec();
      } else if (action === 'prestige') {
        const level = this.progression.level;
        const pts = p.pointsFor(level, this.highestWave());
        const d = G.prestigeData;
        // Sicherheitsabfrage, zweistufig: erst Übersicht, dann endgültige Bestätigung
        const v = this.previewSource ? this.previewSource() : null;
        const loss = v ? G.t('prestige.confirmLoss', { level: v.level[0], trophies: v.trophies[0], kept: v.trophies[1], items: v.items.items, materials: num(v.materials) }) + ' ' : '';
        const first = await G.confirmDialog({
          title: G.t('prestige.confirmTitle', { level: p.level + 1 }),
          text: loss + G.t('prestige.confirmText', { points: pts, resets: d.resets.join('; '), keeps: d.keeps.join('; ') }),
          confirmLabel: G.t('prestige.confirmNext'),
          danger: true,
        });
        if (!first) return;
        const second = await G.confirmDialog({
          title: G.t('prestige.sureTitle'),
          text: G.t('prestige.sureText'),
          confirmLabel: G.t('prestige.sureConfirm'),
          danger: true,
        });
        if (!second) return;
        this.onPrestige();
        this.close();
        return;
      }
      if (this.onChanged) this.onChanged();
      this.render();
    }

    // Tabelle vorher → nachher (P4): Prestige, Punkte, Stufe, Trophäen, Schaden/Leben aus Stufe und Trophäen, Glüglü, Verluste
    _previewHtml() {
      if (!this.previewSource) return '';
      const v = this.previewSource();
      const mult = (x) => '×' + x.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const row = (label, a, b, cls) => `<tr${cls ? ` class="${cls}"` : ''}><td>${esc(label)}</td><td>${esc(a)}</td><td class="pv-arrow">→</td><td>${esc(b)}</td></tr>`;
      let h = `<h4>${G.t('prestige.previewTitle')}</h4><table class="prestige-preview">` +
        row(G.t('prestige.pvPrestige'), String(v.prestige[0]), String(v.prestige[1]), 'gain') +
        row(G.t('prestige.pvPoints'), String(v.points[0]), String(v.points[1]) + ' (+' + v.gain + ')', 'gain') +
        row(G.t('prestige.pvLevel'), String(v.level[0]), String(v.level[1]), 'loss') +
        row(G.t('prestige.pvTrophies'), String(v.trophies[0]), String(v.trophies[1]), 'loss') +
        row(G.t('prestige.pvDamage'), mult(v.damage[0]), mult(v.damage[1]), 'loss') +
        row(G.t('prestige.pvHp'), mult(v.hp[0]), mult(v.hp[1]), 'loss') +
        row(G.t('prestige.pvGlueglue'), num(v.glueglue[0]), num(v.glueglue[1]), 'loss') +
        `<tr class="loss"><td>${esc(G.t('prestige.pvItems'))}</td><td colspan="3">${esc(G.t('prestige.pvItemsVal', { count: v.items.items, equipped: v.items.equipped }))}</td></tr>` +
        `<tr class="loss"><td>${esc(G.t('prestige.pvMaterials'))}</td><td colspan="3">${esc(G.t('prestige.pvMaterialsVal', { count: num(v.materials) }))}</td></tr>`;
      for (const t of v.titles) h += `<tr class="gain"><td>${esc(G.t('prestige.pvTitle'))}</td><td colspan="3">${esc(G.titleName(t))}</td></tr>`;
      return h + `</table><p class="muted small">${G.t('prestige.pvNote')}</p>`;
    }

    render() {
      const p = this.prestige;
      const d = G.prestigeData;
      const level = this.progression.level;
      const can = p.canPrestige(level);
      const pts = p.pointsFor(level, this.highestWave());
      const frac = Math.min(1, level / d.requiredLevel);

      let html = `<div class="prestige-hero"><div class="prestige-star">${G.menuArt ? `<svg viewBox="0 0 150 150" aria-hidden="true">${G.menuArt.prestigeCrystal}</svg>` : '🔱'}<span>${p.level}</span></div>` +
        `<div class="prestige-hero-text"><h2>${G.t('prestige.level', { level: p.level })}</h2><div class="prestige-points">${G.t('prestige.pointsAvailable', { count: p.points })}</div></div></div>`;

      html += `<section class="j-section"><h2>${G.t('prestige.newPrestige')}</h2>` +
        `<div class="q-progress"><div class="q-bar"><div class="q-fill ${can ? 'done' : ''}" style="width:${frac * 100}%"></div></div><span class="q-count">${G.t('prestige.levelProgress', { level, required: d.requiredLevel })}</span></div>` +
        (can ? `<p class="up">${G.t('prestige.ready', { points: `<strong>${G.t('prestige.points', { count: pts })}</strong>`, base: d.points.base, levelStep: d.points.levelStep, required: d.requiredLevel, waveStep: d.points.waveStep })}</p>`
          : `<p class="muted">${G.t('prestige.requires', { level: d.requiredLevel })}</p>`) +
        this._previewHtml() +
        `<div class="prestige-lists"><div><h4>${G.t('prestige.resets')}</h4><ul class="pl-reset">${d.resets.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` +
        `<div><h4>${G.t('prestige.keeps')}</h4><ul class="pl-keep">${d.keeps.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></div>` +
        `<button type="button" class="prestige-btn danger m-btn-warn" data-action="prestige" ${can ? '' : 'disabled'}>${icon('warn')}${G.t('prestige.doIt')}</button></section>`;

      html += `<section class="j-section"><h2>${G.t('prestige.perks')} <span class="j-reset">${G.t('prestige.perksNote')}</span></h2><div class="perk-grid">`;
      for (const perk of d.perks) {
        const rank = p.rank(perk.id);
        const err = p.buyError(perk.id);
        html += `<div class="perk-card${rank >= perk.maxRank ? ' maxed' : ''}"><div class="perk-head"><span class="perk-icon">${perk.icon}</span><strong>${esc(perk.name)}</strong></div>` +
          `<div class="muted">${G.t('prestige.perRank', { text: esc(perk.text) })}</div>` +
          `<div class="skill-pips">${Array.from({ length: perk.maxRank }, (_, i) => `<span class="pip ${i < rank ? 'on' : ''}"></span>`).join('')}</div>` +
          `<button type="button" class="${err ? 'm-btn-dark' : 'm-btn-go'}" data-action="buy" data-id="${perk.id}" ${err ? `disabled title="${esc(err)}"` : ''}>${rank >= perk.maxRank ? G.t('prestige.maxed') : G.t('prestige.buy', { cost: G.t('prestige.points', { count: perk.cost }) })}</button></div>`;
      }
      html += `</div><button type="button" class="small-button" data-action="respec" ${Object.keys(p.ranks).length ? '' : 'disabled'}>${G.t('prestige.respec')}</button></section>`;

      html += `<section class="j-section"><h2>${G.t('prestige.titles')}</h2><div class="title-list">`;
      for (const t of d.titles) {
        const have = p.level >= t.level;
        html += `<span class="title-btn ${have ? 'active' : ''}">${have ? icon('check') : icon('lock')}${esc(G.titleName(t.title))} <small>${G.t('prestige.titleLevel', { level: t.level })}</small></span>`;
      }
      html += `</div><p class="muted small">${G.t('prestige.titlesHint')}</p></section>`;
      this.content.innerHTML = html;
    }
  }

  const icon = (name) => (G.menuIcons ? G.menuIcons.html(name) : ''); // gezeichnete Symbole (0.7 M3)

  G.PrestigeMenu = PrestigeMenu;
})();
