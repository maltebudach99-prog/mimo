// Turm der 100 Prüfungen (0.6, docs/turm.md 6h): ein Fenster mit drei Ansichten – Übersicht (100 Ebenen, Bestwert, Versuche,
// Lauf starten/fortsetzen), Rast (nach jedem Boss: gesichert, weiter oder zurück) und Ergebnis (Tod/Aufgeben/Turm geschafft).
// Nur Anzeige und Knöpfe; die Regeln liegen in js/systems/tower.js, der Ablauf (Ebenen betreten, verlassen) in js/main.js.
// Noch nicht gezeigt (gibt es erst mit dem neuen Turm-Menü bzw. T6): Turmhändler, Boss-Porträts, Schwierigkeitsstufen.
// DOM nur bei Ereignissen (Öffnen, Knopf, 1×/s Restzeit bei offenem Fenster), nie im Game Loop.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Restzeit mm:ss bzw. h:mm:ss
  function clock(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = String(s % 60).padStart(2, '0');
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  }

  class TowerMenu {
    // tower: TowerSystem; player: aktuelle Figur (classId); canOpen(): darf geöffnet werden;
    // actions: { start(), resume(), next(), toMain(), retrySave(), lockText() → Grund, warum Starten nicht geht, oder null }
    constructor({ tower, player, loop, input, canOpen, actions }) {
      this.tower = tower;
      this.player = player;
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.actions = actions;
      this.isOpen = false;
      this.view = 'overview';
      this.result = null;
      this.page = 0; // schmales Fenster: angezeigter Bereich (0 = Bereich 1)
      this._timer = null;
      this.root = document.createElement('div');
      this.root.id = 'tower';
      this.root.className = 'overlay hidden';
      this.root.setAttribute('role', 'dialog');
      this.root.setAttribute('aria-modal', 'true');
      this.root.setAttribute('aria-labelledby', 'tower-title');
      document.body.appendChild(this.root);
      this.root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tower]');
        if (b && !b.disabled) this._act(b.dataset.tower);
      });
      window.addEventListener('keydown', (e) => {
        if (!this.isOpen || G.confirmDialog.isOpen() || !G.controls.matches(e, 'back')) return;
        this.back();
        e.stopImmediatePropagation();
        e.preventDefault();
      }, true);
    }

    // Übersicht öffnen (Weltkarte, Menü-Übersicht); in der Rast die Rast-Ansicht
    open(view) {
      if (this.isOpen) return this.show(view || this._defaultView());
      if (!this.canOpen()) return;
      this.show(view || this._defaultView());
    }

    _defaultView() {
      const run = this.tower.run;
      return run && run.resting && this.actions.atRest() ? 'rest' : 'overview';
    }

    // Ansicht zeigen, auch ohne canOpen (Rast und Ergebnis kommen aus dem Ablauf, nicht vom Spieler)
    show(view, result) {
      if (!this.isOpen || view !== this.view) this._paged = false; // Seite im schmalen Fenster: aktueller Bereich
      this.view = view;
      if (result) this.result = result;
      this.isOpen = true;
      this.render();
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'tower');
      if (!this._timer) this._timer = setInterval(() => this._tick(), 1000);
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'tower');
      clearInterval(this._timer);
      this._timer = null;
    }

    // Esc/B: Ergebnis = zurück ins Hauptspiel (eine Entscheidung gibt es dort nicht), sonst schließen
    back() {
      if (this.view === 'result') this._act('to-main');
      else this.close();
    }

    async _act(what) {
      const a = this.actions;
      switch (what) {
        case 'close':
          this.close();
          break;
        case 'start': {
          const ok = await G.confirmDialog({ title: G.t('tower.startTitle'), text: G.t('tower.startText'), confirmLabel: G.t('tower.startOk'), danger: false });
          if (ok) await a.start();
          break;
        }
        case 'resume': {
          const ok = await G.confirmDialog({ title: G.t('tower.resumeTitle'), text: G.t('tower.startText'), confirmLabel: G.t('tower.resumeOk'), danger: false });
          if (ok) await a.resume();
          break;
        }
        case 'next':
          a.next();
          break;
        case 'retry-save':
          a.retrySave();
          this.render();
          break;
        case 'to-main':
          this.close();
          a.toMain();
          break;
        case 'prev-zone':
          this.page = Math.max(0, this.page - 1);
          this.render();
          break;
        case 'next-zone':
          this.page = Math.min(this.tower.data.zones.length - 1, this.page + 1);
          this.render();
          break;
      }
    }

    _tick() {
      const el = this.root.querySelector('[data-attempts]');
      if (el) el.innerHTML = this._attemptsHtml();
    }

    _attemptsHtml() {
      const t = this.tower;
      const max = t.rules.attempts.max;
      const left = t.attemptsLeft();
      let dots = '';
      for (let k = 0; k < max; k++) dots += `<span class="tower-dot ${k < left ? 'on' : ''}" aria-hidden="true">${k < left ? '●' : '○'}</span>`;
      const wait = left < max ? ` <span class="muted">${esc(G.t('tower.nextAttempt', { time: clock(t.nextAttemptIn()) }))}</span>` : '';
      return `<span class="tower-attempts"><span class="tower-label">${esc(G.t('tower.attempts', { left, max }))}</span> ${dots}</span>${wait}`;
    }

    // Beute des nächsten Bosses: echte Chancen aus G.towerData.loot, Erstsieg-Teil nur, solange es noch aussteht (T5)
    _lootHtml(zone) {
      const t = this.tower, n = (zone + 1) * t.rules.floorsPerZone, T = t.lootTable('boss', n), z = t.data.zones[zone];
      if (!T) return '';
      const parts = ['epic', 'legendary', 'mimo'].filter((r) => T.rarityWeights[r] > 0).map((r) => `<li>${esc(G.itemData.rarities[r].name)}<strong>${T.rarityWeights[r]} %</strong></li>`).join('');
      const vars = { count: (t.data.loot.seals.firstClear.perZone * (zone + 1)).toLocaleString('de-DE'), title: G.titleName('tower_' + z.id) };
      const first = t.firstClears[z.id] ? '' : `<p class="muted">${esc(zone + 1 >= t.data.zones.length ? G.t('tower.lootFirstLast', vars) : G.t('tower.lootFirst', vars))}</p>`;
      return `<h2>${esc(G.t('tower.lootTitle', { floor: n }))}</h2><ul class="tower-bests">${parts}</ul><p class="muted">${esc(G.t('tower.lootCount', { count: T.count }))}</p>${first}`;
    }

    render() {
      const html = this.view === 'rest' ? this._renderRest() : this.view === 'result' ? this._renderResult() : this._renderOverview();
      this.root.innerHTML = `<div class="journal-panel tower-panel${this.view === 'overview' ? '' : ' compact'}">${html}</div>`;
    }

    _bestFloor(classId) {
      const b = this.tower.best[classId];
      return b && b[1] ? b[1].floor : 0;
    }

    _renderOverview() {
      const t = this.tower;
      const classId = this.player.classId;
      const head =
        `<header class="journal-head">` +
          `<h1 id="tower-title">${esc(G.t('tower.title'))}</h1>` +
          `<button type="button" class="inv-close" data-tower="close" title="${esc(G.t('common.close'))}">✕</button>` +
        `</header>`;
      if (!t.unlocked) {
        return head + `<div class="journal-content"><p class="tower-locked">🔒 ${esc(G.t('tower.lockedHint'))}</p>` +
          `<div class="tower-actions"><button type="button" data-tower="close" data-focus>${esc(G.t('tower.back'))}</button></div></div>`;
      }
      const run = t.run;
      const best = classId ? this._bestFloor(classId) : 0;
      const runFloor = run ? run.floor : -1;
      const zones = t.data.zones;
      const perZone = t.rules.floorsPerZone;
      // aktueller Bereich: der des Laufs, sonst der nächste offene Bereich nach dem Bestwert
      const curZone = Math.min(zones.length - 1, Math.floor((run ? run.floor : best) / perZone));
      if (!this._paged) { this.page = curZone; this._paged = true; }
      const rows = [];
      for (let z = zones.length - 1; z >= 0; z--) {
        const zone = zones[z];
        const first = z * perZone + 1;
        const reached = best >= first - 1 || (run && run.floor >= first - 1); // Bereich gesehen?
        let tiles = '';
        for (let n = first; n < first + perZone; n++) {
          const boss = n % perZone === 0;
          const done = n <= best || n <= runFloor;
          const here = run && n === runFloor + 1;
          const sym = boss ? (done ? '♚' : '♛') : done ? '■' : here ? '▣' : '□';
          const label = boss ? G.t('tower.tileBoss', { floor: n }) : G.t('tower.tile', { floor: n });
          tiles += `<span class="tower-tile ${boss ? 'boss' : ''} ${done ? 'done' : ''} ${here ? 'here' : ''} ${n <= best ? 'best' : ''}" title="${esc(label)}" aria-label="${esc(label)}">${sym}</span>`;
        }
        rows.push(
          `<div class="tower-zone ${reached ? '' : 'dim'} ${z === curZone ? 'current' : ''} ${z === this.page ? 'on-page' : ''}" style="--zone:${zone.color}">` +
            `<span class="tower-rune" aria-hidden="true">${zone.rune}</span>` +
            `<span class="tower-zone-name">${esc(G.t('tower.zoneLabel', { n: z + 1, name: zone.name }))}</span>` +
            `<span class="tower-tiles">${tiles}</span>` +
          `</div>`
        );
      }
      const pager =
        `<div class="tower-pager">` +
          `<button type="button" data-tower="prev-zone" ${this.page <= 0 ? 'disabled' : ''} aria-label="${esc(G.t('tower.prevZone'))}">◀</button>` +
          `<span>${esc(G.t('tower.zoneOf', { n: this.page + 1, total: zones.length }))}</span>` +
          `<button type="button" data-tower="next-zone" ${this.page >= zones.length - 1 ? 'disabled' : ''} aria-label="${esc(G.t('tower.nextZone'))}">▶</button>` +
        `</div>`;
      // Seitenleiste: Lauf, Versuche, Bestwert je Klasse
      const status = run
        ? (run.resting ? G.t('tower.runResting', { floor: run.floor }) : G.t('tower.runActive', { floor: run.floor + 1 }))
        : G.t('tower.noRun');
      const bests = Object.keys(G.classes)
        .map((id) => ({ id, floor: this._bestFloor(id) }))
        .filter((e) => e.floor > 0)
        .sort((a, b) => b.floor - a.floor)
        .map((e) => `<li${e.id === classId ? ' class="mine"' : ''}>${esc(G.classes[e.id].name)}<strong>${esc(G.t('tower.floorShort', { floor: e.floor }))}</strong></li>`)
        .join('');
      const lockText = this.actions.lockText();
      let main;
      if (run && run.resting) {
        const wrong = run.classId !== classId;
        main = `<button type="button" data-tower="resume" data-focus ${wrong || lockText ? 'disabled' : ''}>${esc(G.t('tower.resume', { floor: run.floor + 1 }))}</button>` +
          (wrong ? `<p class="tower-note">${esc(G.t('tower.wrongClass', { name: G.classes[run.classId].name }))}</p>` : '');
      } else {
        main = `<button type="button" data-tower="start" data-focus ${run || lockText || t.attemptsLeft() < 1 ? 'disabled' : ''}>${esc(G.t('tower.start'))}</button>`;
      }
      if (lockText) main += `<p class="tower-note">${esc(lockText)}</p>`;
      return head +
        `<div class="journal-content tower-body">` +
          `<p class="muted tower-sub">${esc(G.t('tower.subtitle'))}</p>` +
          `<div class="tower-grid">` +
            `<div class="tower-zones">${rows.join('')}${pager}</div>` +
            `<aside class="tower-side">` +
              `<div class="tower-stat"><span>${esc(G.t('tower.bestLabel'))}</span><strong>${esc(best ? G.t('tower.floorShort', { floor: best }) : G.t('tower.none'))}</strong></div>` +
              `<div class="tower-stat"><span>${esc(G.t('tower.runLabel'))}</span><strong>${esc(status)}</strong></div>` +
              `<div class="tower-stat" data-attempts>${this._attemptsHtml()}</div>` +
              `<div class="tower-stat"><span>${esc(G.t('tower.seals'))}</span><strong>◈ ${t.seals.toLocaleString('de-DE')}</strong></div>` +
              this._lootHtml(curZone) +
              (bests ? `<h2>${esc(G.t('tower.bestByClass'))}</h2><ul class="tower-bests">${bests}</ul>` : '') +
              `<p class="muted tower-rules">${esc(G.t('tower.rules'))}</p>` +
            `</aside>` +
          `</div>` +
          `<div class="tower-actions">${main}<button type="button" data-tower="close">${esc(G.t('tower.back'))}</button></div>` +
        `</div>`;
    }

    _renderRest() {
      const t = this.tower;
      const run = t.run;
      if (!run) return this._renderOverview();
      const saved = t.saved;
      return `<header class="journal-head"><h1 id="tower-title">${esc(G.t('tower.restTitle', { floor: run.floor }))}</h1></header>` +
        `<div class="journal-content tower-body tower-rest">` +
          (saved
            ? `<p class="tower-saved">✔ ${esc(G.t('tower.restSaved'))}</p>`
            : `<p class="tower-unsaved">⚠ ${esc(G.t('tower.restUnsaved'))}</p>`) +
          `<p class="tower-device">${esc(G.t('tower.restDevice'))}</p>` +
          `<p class="muted">${esc(G.t('tower.restAllowed'))}</p>` +
          `<div class="tower-stat" data-attempts>${this._attemptsHtml()}</div>` +
          `<div class="tower-actions">` +
            (saved ? '' : `<button type="button" data-tower="retry-save" data-focus>${esc(G.t('tower.retrySave'))}</button>`) +
            `<button type="button" class="tower-main" data-tower="next" ${saved ? 'data-focus' : ''}>${esc(G.t('tower.next', { floor: run.floor + 1 }))}</button>` +
            `<button type="button" data-tower="close">${esc(G.t('tower.restStay'))}</button>` +
            `<button type="button" data-tower="to-main">${esc(G.t('tower.toMain'))}</button>` +
          `</div>` +
          `<p class="muted">${esc(G.t('tower.restWaits'))}</p>` +
        `</div>`;
    }

    // result: { floor, best, reason: 'death' | 'giveUp' | 'done', classId }
    _renderResult() {
      const r = this.result || { floor: 0, best: 0, reason: 'death' };
      const title = r.reason === 'done' ? G.t('tower.resultDone') : r.reason === 'giveUp' ? G.t('tower.resultGiveUp') : G.t('tower.resultDeath');
      const newBest = r.floor > 0 && r.floor >= r.best && r.newBest;
      return `<header class="journal-head"><h1 id="tower-title">${esc(title)}</h1></header>` +
        `<div class="journal-content tower-body tower-result">` +
          `<p class="tower-big">${esc(G.t('tower.resultFloor', { floor: r.floor }))}</p>` +
          `<p>${esc(G.t('tower.resultBest', { name: G.classes[r.classId] ? G.classes[r.classId].name : '', floor: r.best }))}${newBest ? ` <strong class="tower-new">${esc(G.t('tower.newBest'))}</strong>` : ''}</p>` +
          (r.seals > 0 ? `<p>◈ ${esc(G.t('tower.resultSeals', { count: r.seals.toLocaleString('de-DE'), total: this.tower.seals.toLocaleString('de-DE') }))}</p>` : '') +
          `<div class="tower-stat" data-attempts>${this._attemptsHtml()}</div>` +
          `<p class="muted">${esc(G.t('tower.resultKeep'))}</p>` +
          `<div class="tower-actions"><button type="button" data-tower="to-main" data-focus>${esc(G.t('tower.toMain'))}</button></div>` +
        `</div>`;
    }
  }

  G.TowerMenu = TowerMenu;
})();
