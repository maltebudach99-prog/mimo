// Weltauswahl (Taste M): Arenen mit Vorschau, Schwierigkeit, Belohnungen, Boss, Monstern,
// Fortschritt und Freischaltbedingung.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function n(v) {
    return String(Math.round(v * 100) / 100).replace('.', ',');
  }

  const RARITY_NAMES = {
    epic: () => G.t('worlds.rewardEpic'),
    legendary: () => G.t('worlds.rewardLegendary'),
    mimo: () => G.t('worlds.rewardMimo'),
  };

  class WorldMenu {
    // onSwitch(worldId): Welt wechseln (main.js räumt auf und startet die Welle neu)
    constructor({ worlds, waves, loop, input, itemGen, canOpen, onSwitch }) {
      this.worlds = worlds;
      this.itemGen = itemGen || null; // Chance des MIMO-Zusatzwurfs (bossBonusChance), dieselbe Zahl wie beim Wurf
      this.waves = waves;
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.onSwitch = onSwitch;
      this.isOpen = false;
      this.root = document.getElementById('worlds');
      this.grid = document.getElementById('worlds-grid');

      document.getElementById('worlds-button').addEventListener('click', () => this.toggle());
      document.getElementById('worlds-close').addEventListener('click', () => this.close());
      this.grid.addEventListener('click', (e) => {
        const b = e.target.closest('[data-enter]');
        if (b && !b.disabled) this._enter(b.dataset.enter);
      });
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
        if (G.controls.matches(e, 'menuWorlds')) {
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
      this.loop.setPaused(true, 'worlds');
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.worlds.notice = false; // gelesen; gespeichert mit dem nächsten Speichern
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'worlds');
    }

    async _enter(id) {
      if (this.waves.state === 'active') {
        const ok = await G.confirmDialog({
          title: G.t('worlds.switchTitle'),
          text: G.t('worlds.switchText'),
          confirmLabel: G.t('worlds.switchConfirm'),
          danger: false,
        });
        if (!ok) return;
      }
      if (this.onSwitch(id)) this.close();
    }

    render() {
      const ws = this.worlds;
      const parts = [];
      if (ws.notice) parts.push(`<p class="world-notice">${esc(G.t('worlds.stormNotice'))}</p>`);
      for (const w of G.worldData.worlds) {
        const unlocked = ws.isUnlocked(w.id);
        const current = ws.currentId === w.id;
        const p = ws.progress[w.id];
        const best = ws.bestWave(w.id);
        const wave = current ? this.waves.wave : p.wave;
        const r = w.rewards;
        const first = r.firstBoss;
        const bossDone = !!ws.firstBossKills[w.id];
        const monsters = w.enemies.map((id) => G.enemies[id].name);
        const t = w.theme;
        const preview = `background: radial-gradient(circle at 30% 30%, ${t.ground.variant}, ${t.ground.base} 55%, ${t.background});`;
        parts.push(
          `<div class="world-card ${unlocked ? '' : 'locked'} ${current ? 'current' : ''} world-${w.id}">` +
            `<div class="world-preview" style="${preview}"><span class="world-icon">${w.icon}</span>${unlocked ? '' : '<span class="world-lock">🔒</span>'}</div>` +
            `<div class="world-body">` +
              `<h2>${esc(w.name)}${current ? ` <span class="world-here">${G.t('worlds.here')}</span>` : ''}</h2>` +
              `<p class="muted">${esc(w.description)}</p>` +
              `<div class="world-facts">` +
                `<div><span>${G.t('worlds.difficulty')}</span><strong>${G.t('worlds.difficultyValue', { hp: n(w.difficulty.hp), damage: n(w.difficulty.damage) })}</strong></div>` +
                `<div><span>${G.t('worlds.rewards')}</span><strong>${r.itemLevelPerWave ? G.t('worlds.rewardsValuePerWave', { mult: n(r.multiplier), ilvl: r.itemLevelBonus, per: r.itemLevelPerWave }) : G.t('worlds.rewardsValue', { mult: n(r.multiplier), ilvl: r.itemLevelBonus })}${r.rarityBoost ? G.t('worlds.rewardsRarity', { percent: Math.round(r.rarityBoost * 100) }) : ''}</strong></div>` +
                `<div><span>${G.t('worlds.boss')}</span><strong>${esc(G.enemies[w.boss].name)}${bossDone ? ' ✔' : ''}</strong></div>` +
                `<div><span>${G.t('worlds.firstWin')}</span><strong class="${bossDone ? 'done' : ''}">${G.t('worlds.firstWinValue', { glueglue: first.glueglue.toLocaleString('de-DE'), item: RARITY_NAMES[first.item]() })}${bossDone ? G.t('worlds.received') : ''}</strong></div>` +
                this._bonusRow(w, bossDone) +
                this._prizeRow(w, ws) +
                `<div><span>${G.t('worlds.monsters')}</span><strong class="world-monsters">${esc(monsters.slice(0, 7).join(', '))}${monsters.length > 7 ? G.t('worlds.moreMonsters', { count: monsters.length - 7 }) : ''}</strong></div>` +
                (w.hazards ? `<div><span>${G.t('worlds.hazards')}</span><strong>${G.t('worlds.hazardsStorm', { wave: w.hazards.fromWave })}</strong></div>` : '') +
              `</div>` +
              (unlocked
                ? `<div class="world-progress">${G.t('worlds.progress', { best: `<strong>${best}</strong>`, wave: `<strong>${wave}</strong>` })}</div>`
                : `<div class="world-unlock">🔒 ${esc(ws.unlockText(w))}</div>`) +
              `<button type="button" data-enter="${w.id}" ${!unlocked || current ? 'disabled' : ''}>${current ? G.t('worlds.current') : unlocked ? G.t('worlds.enter') : G.t('worlds.locked')}</button>` +
            `</div>` +
          `</div>`
        );
      }
      this.grid.innerHTML = parts.join('');
    }
  }

  // Zeile „MIMO-Waffe“: Chance aus itemGen.bossBonusChance(), vor dem Erstsieg mit dem Erstsieg-Wert
  WorldMenu.prototype._bonusRow = function (w, bossDone) {
    if (!this.itemGen || !w.rewards.bossBonus) return '';
    const pct = (v) => (Math.round(v * 1000) / 10).toLocaleString('de-DE');
    const always = this.itemGen.bossBonusChance(w, false);
    const first = this.itemGen.bossBonusChance(w, true);
    const value = bossDone || first === always
      ? G.t('worlds.mimoBonusValue', { percent: pct(always) })
      : G.t('worlds.mimoBonusFirst', { first: pct(first), percent: pct(always) });
    return `<div class="world-mimo-bonus"><span>${G.t('worlds.mimoBonus')}</span><strong>${value}</strong></div>`;
  };

  // Zeile „Wellen-Prämie“ (rewards.wavePrize, 0.6 Etappe S): einmalig je Spielstand, abgeholt bis zur höchsten Prämien-Welle
  WorldMenu.prototype._prizeRow = function (w, ws) {
    const p = w.rewards.wavePrize;
    if (!p) return '';
    const done = ws.prizeWaves[w.id] || [];
    const value = G.t('worlds.wavePrizeValue', { from: p.from, next: p.from + p.every, item: RARITY_NAMES[p.item](), glueglue: p.gluegluePerWave.toLocaleString('de-DE') }) +
      (done.length ? G.t('worlds.wavePrizeDone', { wave: done[done.length - 1] }) : '');
    return `<div><span>${G.t('worlds.wavePrize')}</span><strong>${value}</strong></div>`;
  };

  G.WorldMenu = WorldMenu;
})();
