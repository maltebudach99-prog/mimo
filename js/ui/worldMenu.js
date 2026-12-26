// Weltauswahl (Taste M): Arenen mit Vorschau, Schwierigkeit, Belohnungen, Boss, Monstern,
// Fortschritt und Freischaltbedingung.
// Braucht js/data/menuArt.js (Inseln der Weltkarte) und js/ui/menuIcons.js – Testseiten müssen beide laden.
(function () {
  'use strict';
  const ISLE_RX = 64; // halbe Breite des Inselbilds (px), Wege enden dort
  const ISLE_RY = 42;
  const ISLE_UP = 14; // Inselbild liegt um so viel über dem Platzpunkt (Schild darunter)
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
      window.addEventListener('resize', () => { if (this.isOpen) this._fitWays(); }); // Wege an die neue Kartengröße anpassen
      this.sel = null; // gewählte Insel (nur Anzeige, 0.7 M3)
      this.grid.addEventListener('click', (e) => {
        const b = e.target.closest('[data-enter]');
        if (b && !b.disabled) this._enter(b.dataset.enter);
        const pick = e.target.closest('[data-pick]');
        if (pick) this._select(pick.dataset.pick);
        if (e.target.closest('[data-tower-map]')) document.getElementById('worlds-tower').click(); // gleicher Weg wie der Knopf im Kopf
      });
      // Steuerkreuz/Tab: die fokussierte Insel zeigt gleich ihre Einzelheiten
      this.grid.addEventListener('focusin', (e) => {
        const pick = e.target.closest('[data-pick]');
        if (pick) this._select(pick.dataset.pick);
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
      this._fitWays(); // erst jetzt hat die Karte ihre Größe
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
        const GI = G.groupInfo; // 0.8 W1: Monstergruppen (Symbol + Name als Text; Gruppe auch als Tooltip am Monsternamen)
        const mons = w.enemies.slice(0, 7).map((id) => { const g = GI.of(id); return `<span${g ? ` title="${esc(GI.name(g))}"` : ''}>${esc(G.enemies[id].name)}</span>`; }).join(', ');
        const bossGroup = GI.of(w.boss);
        const t = w.theme;
        const preview = `background: radial-gradient(circle at 50% 70%, ${t.ground.variant}, ${t.background} 70%);`;
        parts.push(
          `<div class="world-card ${unlocked ? '' : 'locked'} ${current ? 'current' : ''} world-${w.id}">` +
            `<div class="world-preview" style="${preview}">${isleSvg(w)}${unlocked ? '' : `<span class="world-lock">${icon('lock')}</span>`}</div>` +
            `<div class="world-body">` +
              `<h2>${esc(w.name)}${current ? ` <span class="world-here">${G.t('worlds.here')}</span>` : ''}</h2>` +
              `<p class="muted">${esc(w.description)}</p>` +
              `<div class="world-facts">` +
                `<div><span>${G.t('worlds.difficulty')}</span><strong>${G.t('worlds.difficultyValue', { hp: n(w.difficulty.hp), damage: n(w.difficulty.damage) })}</strong></div>` +
                `<div><span>${G.t('worlds.rewards')}</span><strong>${r.itemLevelPerWave ? G.t('worlds.rewardsValuePerWave', { mult: n(r.multiplier), ilvl: r.itemLevelBonus, per: r.itemLevelPerWave }) : G.t('worlds.rewardsValue', { mult: n(r.multiplier), ilvl: r.itemLevelBonus })}${r.rarityBoost ? G.t('worlds.rewardsRarity', { percent: Math.round(r.rarityBoost * 100) }) : ''}</strong></div>` +
                `<div><span>${G.t('worlds.boss')}</span><strong>${esc(G.enemies[w.boss].name)}${bossDone ? ' ✔' : ''}${bossGroup ? ` <span class="grp-sep">·</span> ${GI.badge(bossGroup, { hint: true })}` : ''}</strong></div>` +
                `<div><span>${G.t('worlds.firstWin')}</span><strong class="${bossDone ? 'done' : ''}">${G.t('worlds.firstWinValue', { glueglue: first.glueglue.toLocaleString('de-DE'), item: RARITY_NAMES[first.item]() })}${bossDone ? G.t('worlds.received') : ''}</strong></div>` +
                this._bonusRow(w, bossDone) +
                this._prizeRow(w, ws) +
                `<div><span>${G.t('worlds.monsters')}</span><strong class="world-monsters">${mons}${monsters.length > 7 ? G.t('worlds.moreMonsters', { count: monsters.length - 7 }) : ''}</strong></div>` +
                `<div class="world-groups"><span>${G.t('worlds.commonGroups')}</span><strong>${GI.common(GI.worldIds(w)).map((x) => GI.badge(x.id, { n: x.n, hint: true })).join('')}</strong></div>` +
                this._growthRow(w) +
                (w.hazards ? `<div><span>${G.t('worlds.hazards')}</span><strong>${G.t('worlds.hazardsStorm', { wave: w.hazards.fromWave })}</strong></div>` : '') +
              `</div>` +
              (unlocked
                ? `<div class="world-progress">${G.t('worlds.progress', { best: `<strong>${best}</strong>`, wave: `<strong>${wave}</strong>` })}</div>`
                : `<div class="world-unlock">${icon('lock')} ${esc(ws.unlockText(w))}</div>`) +
              `<button type="button" class="${!unlocked || current ? 'm-btn-dark' : 'm-btn-go'}" data-enter="${w.id}" ${!unlocked || current ? 'disabled' : ''}>${current ? G.t('worlds.current') : unlocked ? G.t('worlds.enter') : G.t('worlds.locked')}</button>` +
            `</div>` +
          `</div>`
        );
      }
      // 0.7 M3: Karte mit Inseln (breit) bzw. Liste (schmal) + Einzelheiten der gewählten Welt (alle Karten bleiben im Dokument, sichtbar nur die gewählte)
      const notice = ws.notice ? parts.shift() : '';
      if (!this.sel || !ws.data.byId[this.sel]) this.sel = ws.currentId;
      this.grid.innerHTML = notice + this._mapHtml() +
        `<div class="wm-side"><div class="wm-list">${this._listHtml()}</div><div class="wm-cards">${parts.join('')}</div><p class="wm-next"></p></div>`;
      this._select(this.sel);
      this._fitWays();
    }

    // Wege enden am Inselrand statt in der Inselmitte: Kurve in Bildpunkten nachrechnen und an beiden Enden kürzen.
    // Nur beim Öffnen und bei Größenänderung (Ereignisse), nie im Game Loop.
    _fitWays() {
      const map = this.grid && this.grid.querySelector('.wm-map');
      if (!map) return;
      const W = map.clientWidth, H = map.clientHeight;
      if (!W || !H) return;
      const svg = map.querySelector('.wm-path');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const spots = G.menuArt.isle.spots;
      const px = (p) => [(p[0] / 100) * W, (p[1] / 100) * H];
      // Inselbild (132 × 96) sitzt über dem Schild: Mitte etwas über dem Platzpunkt
      const inside = (p, c) => ((p[0] - c[0]) / ISLE_RX) ** 2 + ((p[1] - c[1] + ISLE_UP) / ISLE_RY) ** 2 < 1;
      for (const el of svg.querySelectorAll('[data-way]')) {
        const i = Number(el.dataset.way);
        const a = px(spots[i - 1]), b = px(spots[i]);
        const c = [(a[0] + b[0]) / 2 + 0.06 * W, (a[1] + b[1]) / 2 - 0.08 * H];
        const at = (t) => [0, 1].map((k) => (1 - t) * (1 - t) * a[k] + 2 * (1 - t) * t * c[k] + t * t * b[k]);
        let t0 = 0, t1 = 1;
        while (t0 < 0.5 && inside(at(t0), a)) t0 += 0.01;
        while (t1 > 0.5 && inside(at(t1), b)) t1 -= 0.01;
        // Teilkurve t0…t1 (de Casteljau)
        const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        const p0 = at(t0), p1 = at(t1);
        const q = lerp(lerp(a, c, t0), lerp(c, b, t0), (t1 - t0) / (1 - t0 || 1));
        const n = (v) => v.toFixed(1);
        el.setAttribute('d', `M${n(p0[0])} ${n(p0[1])} Q ${n(q[0])} ${n(q[1])} ${n(p1[0])} ${n(p1[1])}`);
      }
    }

    // Insel als gewählt zeigen (Karte, Liste, Einzelheiten, Hinweis) – nur bei Ereignissen
    _select(id) {
      const list = G.worldData.worlds;
      const i = list.findIndex((w) => w.id === id);
      if (i < 0) return;
      this.sel = id;
      for (const el of this.grid.querySelectorAll('[data-pick]')) el.classList.toggle('sel', el.dataset.pick === id);
      this.grid.querySelectorAll('.world-card').forEach((c, k) => c.classList.toggle('sel', k === i));
      const next = list[i + 1];
      const hint = this.grid.querySelector('.wm-next');
      if (hint) hint.textContent = !next ? G.t('worlds.lastWorld')
        : this.worlds.isUnlocked(next.id) ? G.t('worlds.nextOpen', { name: next.name })
        : G.t('worlds.nextLocked', { name: next.name, unlock: this.worlds.unlockText(next) });
    }

    _state(w) {
      if (!this.worlds.isUnlocked(w.id)) return 'locked';
      return this.worlds.firstBossKills[w.id] ? 'done' : 'open';
    }

    _mapHtml() {
      const A = G.menuArt.isle;
      const list = G.worldData.worlds;
      let path = '';
      for (let i = 1; i < list.length && i < A.spots.length; i++) {
        const a = A.spots[i - 1], b = A.spots[i], open = this.worlds.isUnlocked(list[i].id);
        path += `<path class="wm-way${open ? ' open' : ''}" data-way="${i}" d="M${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 + 6} ${(a[1] + b[1]) / 2 - 8} ${b[0]} ${b[1]}"/>`;
      }
      let isles = '';
      list.forEach((w, i) => {
        const st = this._state(w), spot = A.spots[i] || [50, 50];
        isles += `<button type="button" class="wm-isle ${st}" data-pick="${w.id}" style="left:${spot[0]}%;top:${spot[1]}%" aria-label="${esc(w.name + ' – ' + stateText(st))}">` +
          (w.id === this.worlds.currentId ? `<span class="wm-here">${G.t('worlds.here')}</span>` : '') + isleSvg(w) +
          `<span class="wm-sign">${icon(st === 'locked' ? 'lock' : st === 'done' ? 'check' : 'flag')}${esc(w.name)}</span></button>`;
      });
      const t = A.towerSpot;
      isles += `<button type="button" class="wm-isle wm-tower" data-tower-map style="left:${t[0]}%;top:${t[1]}%"><svg class="wm-art" viewBox="0 0 90 120" aria-hidden="true">${A.tower}</svg>` +
        `<span class="wm-sign">${icon('tower')}${esc(G.t('worlds.tower'))}</span></button>`;
      return `<div class="wm-map" role="group" aria-label="${esc(G.t('worlds.mapLabel'))}"><svg class="wm-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${path}</svg>` +
        `${isles}<p class="wm-keys">${esc(G.t('worlds.mapHint'))}</p></div>`;
    }

    // Schmal: Liste mit denselben Zuständen statt Karte
    _listHtml() {
      return G.worldData.worlds.map((w) => {
        const st = this._state(w);
        const label = w.id === this.worlds.currentId ? G.t('worlds.here') : stateText(st);
        return `<button type="button" class="wm-row ${st}" data-pick="${w.id}">${isleSvg(w)}<span>${esc(w.name)}</span>` +
          `<span class="wm-st">${icon(st === 'locked' ? 'lock' : st === 'done' ? 'check' : 'flag')}${esc(label)}</span></button>`;
      }).join('');
    }
  }

  const icon = (name) => (G.menuIcons ? G.menuIcons.html(name) : '');
  const stateText = (st) => (st === 'locked' ? G.t('worlds.stateLocked') : st === 'done' ? G.t('worlds.stateDone') : G.t('worlds.stateOpen')); // feste Schlüssel (tests/i18n prüft sie)
  // Schwebeinsel einer Welt (Farben und Zeichen aus js/data/menuArt.js)
  function isleSvg(w) {
    const A = G.menuArt.isle;
    const c = A.worlds[w.id] || A.fallback;
    return `<svg class="wm-art" viewBox="0 0 132 96" aria-hidden="true"><path d="${A.side}" fill="${c.side}"${c.glow ? ` stroke="${c.glow}" stroke-opacity="0.35" stroke-width="1.5"` : ''}/>` +
      `<path d="${A.top}" fill="${c.top}" stroke="${c.rim}" stroke-width="1.5"/>${c.sign}</svg>`;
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

  // Zeile „Zuwachs je Welle“ (difficulty.growth, MIMO-Dimension): Leben und Schaden wachsen je Welle zusammengesetzt (js/systems/waves.js)
  WorldMenu.prototype._growthRow = function (w) {
    const g = w.difficulty.growth;
    if (!g) return '';
    const pc = (v) => String(Math.round(v * 1000) / 10).replace('.', ',');
    return `<div class="world-growth"><span>${G.t('worlds.waveGrowth')}</span><strong>${G.t('worlds.waveGrowthValue', { hp: pc(g.hp || 0), damage: pc(g.damage || 0) })}</strong></div>`;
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
