// Turm der 100 Prüfungen (0.6, docs/turm.md 6h): ein Fenster mit drei Ansichten – Übersicht (100 Ebenen, Bestwert, Versuche,
// Lauf starten/fortsetzen), Rast (nach jedem Boss: gesichert, weiter oder zurück) und Ergebnis (Tod/Aufgeben/Turm geschafft).
// Nur Anzeige und Knöpfe; die Regeln liegen in js/systems/tower.js, der Ablauf (Ebenen betreten, verlassen) in js/main.js.
// Übersicht seit 0.6 im neuen Menü-Stil (Entwurf vom Nutzer abgenommen): Bereiche, Bossbilder, Beute (T5), wählbare Start-Ebene.
// Noch nicht gezeigt: Turmhändler (T6), Schwierigkeitsstufen.
// DOM nur bei Ereignissen (Öffnen, Knopf, 1×/s Restzeit bei offenem Fenster), nie im Game Loop.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Gezeichnetes Menü-Symbol vor einem Text (0.7 M4, statt Emoji); ohne Symbole das alte Zeichen
  // menuIcons.html() liefert class="micon" (menuIcons.js template) – die Ersetzung hängt daran
  const mi = (name, fallback) => (G.menuIcons ? G.menuIcons.html(name).replace('class="micon"', name === 'lock' ? 'class="micon lock-ic"' : 'class="micon mi-ic"') : fallback);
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
      this.sel = undefined; // gewählter Bereich der Übersicht (= Start-Ebene); beim Öffnen neu bestimmt
      window.addEventListener('resize', () => { if (this.isOpen) this._fit(); }); // Ereignis, nicht im Game Loop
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
        if (b && !b.disabled) this._act(b.dataset.tower, b);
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
      if (!this.isOpen || (view !== this.view && this.view !== 'shop' && view !== 'shop')) this._paged = false; // Auswahl der Übersicht beim Öffnen neu bestimmen
      this.view = view;
      if (result) this.result = result;
      this.isOpen = true;
      this.render();
      this.root.classList.remove('hidden');
      this.input.clear();
      this.loop.setPaused(true, 'tower');
      if (this.onToggle) this.onToggle(true); // Rast-Knopf im HUD (0.6.1)
      if (!this._timer) this._timer = setInterval(() => this._tick(), 1000);
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'tower');
      clearInterval(this._timer);
      this._timer = null;
      if (this.onToggle) this.onToggle(false);
    }

    // Esc/B: Ergebnis = zurück ins Hauptspiel (eine Entscheidung gibt es dort nicht), sonst schließen
    back() {
      if (this.view === 'result') this._act('to-main');
      else if (this.view === 'shop') this._act(this._preview ? 'buy-cancel' : 'shop-back');
      else this.close();
    }

    async _act(what, el) {
      const a = this.actions;
      switch (what) {
        case 'close':
          this.close();
          break;
        case 'start': {
          const start = this.tower.unlocked && this.sel !== undefined ? this.sel * this.tower.rules.floorsPerZone + 1 : 1; // Start-Ebene = gewählter Bereich
          const ok = await G.confirmDialog({ title: G.t('tower.startTitle'), text: G.t('tower.startText'), confirmLabel: G.t('tower.startOk'), danger: false });
          if (ok) await a.start(start, this.tierSel || 1);
          break;
        }
        case 'tier': { // Schwierigkeitsstufe wählen (turm.md 6b): nur freigeschaltete, nicht im Lauf; Bereich = der offene dieser Stufe
          const n = el ? +el.dataset.tier || 1 : 1;
          if (this.tower.run || n < 1 || n > this.tower.unlockedTiers) break;
          this.tierSel = n;
          const per = this.tower.rules.floorsPerZone, zl = this.tower.data.zones.length;
          this.sel = Math.min(zl - 1, Math.floor(this._bestFloor(this.player.classId, n) / per));
          this.render();
          const f = this.root.querySelector('[data-tower="tier"][data-tier="' + n + '"]');
          if (f) f.focus();
          break;
        }
        case 'zone': // Bereich wählen (Maus, Tastatur, Controller): Ansicht rechts + Start-Ebene
          if (el) {
            this.sel = Math.max(0, Math.min(this.tower.data.zones.length - 1, +el.dataset.zone || 0));
            this.render();
            const f = this.root.querySelector('[data-tower="zone"][data-zone="' + this.sel + '"]');
            if (f) f.focus();
          }
          break;
        case 'resume': {
          const ok = await G.confirmDialog({ title: G.t('tower.resumeTitle'), text: G.t('tower.startText'), confirmLabel: G.t('tower.resumeOk'), danger: false });
          if (ok) await a.resume();
          break;
        }
        case 'next':
          a.next();
          break;
        case 'shop': // Quillons Kammer aus Übersicht oder Rast
          this._shopFrom = this.view === 'rest' ? 'rest' : 'overview';
          this._preview = null;
          if (!this._shopTab) this._shopTab = 'gear';
          this.show('shop');
          break;
        case 'shop-tab': // Reiter Ausrüstung / Vorräte / Kosmetik
          if (el && el.dataset.tab) {
            this._shopTab = el.dataset.tab;
            this.render();
            const f = this.root.querySelector('[data-tab="' + this._shopTab + '"]');
            if (f) f.focus();
          }
          break;
        case 'wear': { // gekauftes Abzeichen/Namensrahmen anlegen oder ablegen
          const o = el ? this.tower.shopOffer(el.dataset.offer) : null;
          if (!o || !o.bought) break;
          const res = a.wear(o.kind, o.worn ? null : o.item);
          if (res && res.saved === false) G.toast(G.t('tower.wearUnsaved'), 'error', 6000);
          this.render();
          const f = this.root.querySelector('[data-offer="' + o.id + '"]');
          if (f) f.focus();
          break;
        }
        case 'shop-back':
          this._preview = null;
          this.show(this._shopFrom || this._defaultView());
          break;
        case 'buy': { // Ware antippen → Vorschau (Werte, Item-Stufe, Vergleich); gekauft wird erst dort
          const o = el ? this.tower.shopOffer(el.dataset.offer) : null;
          if (!o || this._buying) break;
          this._preview = o.id;
          this.render();
          const f = this.root.querySelector('[data-tower="buy-ok"]:not([disabled])') || this.root.querySelector('[data-tower="buy-cancel"]');
          if (f) f.focus();
          break;
        }
        case 'buy-cancel': {
          const id = this._preview;
          this._preview = null;
          this.render();
          const f = this.root.querySelector('[data-offer="' + id + '"]') || this.root.querySelector('[data-focus]');
          if (f) f.focus();
          break;
        }
        case 'buy-ok': {
          const o = this._preview ? this.tower.shopOffer(this._preview) : null;
          if (!o || this._buying) break;
          this._buying = true; // Sperre gegen Doppelklick/Doppeldruck, bis der Kauf fertig ist
          try {
            const name = this._offerName(o);
            const res = a.shopBuy(o.id);
            if (res.ok) G.toast(res.saved === false ? G.t('tower.shopUnsaved', { name }) : G.t('tower.shopDone', { name }), res.saved === false ? 'error' : 'success', res.saved === false ? 8000 : 4000);
            else G.toast(this._shopErrText(res.error), 'error', 5000);
            this._preview = null;
            if (this.isOpen && this.view === 'shop') {
              this.render();
              const f = this.root.querySelector('[data-offer="' + o.id + '"]:not([disabled])') || this.root.querySelector('[data-focus]');
              if (f) f.focus();
            }
          } finally { this._buying = false; }
          break;
        }
        case 'retry-save':
          a.retrySave();
          this.render();
          break;
        case 'to-main':
          this.close();
          a.toMain();
          break;
      }
    }

    _tick() {
      const el = this.root.querySelector('[data-attempts]');
      if (el) el.innerHTML = this.root.classList.contains('tm-on') ? this._tmAttempts() : this._attemptsHtml();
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

    render() {
      const neu = (this.view === 'overview' || this.view === 'shop') && this.tower.unlocked; // neuer Menü-Stil (Übersicht, Händler); Rast/Ergebnis wie bisher
      const html = this.view === 'rest' ? this._renderRest() : this.view === 'result' ? this._renderResult() : this.view === 'shop' && this.tower.unlocked ? this._renderShop() : this._renderOverview();
      this.root.classList.toggle('tm-on', neu);
      this.root.innerHTML = neu ? html : `<div class="journal-panel tower-panel${this.view === 'overview' ? '' : ' compact'}">${html}</div>`;
      if (neu) this._fit();
    }

    _bestFloor(classId, tier = 1) {
      const b = this.tower.best[classId];
      return b && b[tier] ? b[tier].floor : 0;
    }

    // ---------- Übersicht im neuen Menü-Stil (0.6, Entwurf entwurf/0.6-turm-menue/entwurf-turm-menue.js, vom Nutzer abgenommen) ----------
    // Fenster 1800 × 980 in Entwurfs-Pixeln, als Ganzes auf das Browserfenster skaliert (_fit). Links zehn Bereiche (Auswahl = Start-Ebene),
    // rechts Boss, Beute (T5), Ebenen des Bereichs, beste Ebene, Versuche, Knöpfe. Bossbilder einmal je Boss vorgebacken (_bossImg).

    // Bossbild (Blick nach unten) als Bild-URL, Silhouette für unbekannte – einmal je Boss und Art gebacken, danach aus dem Zwischenspeicher
    _bossImg(id, hidden) {
      const key = id + (hidden ? ':s' : '');
      if (!this._imgs) this._imgs = new Map();
      let url = this._imgs.get(key);
      if (url !== undefined) return url;
      url = '';
      const draw = G.bossVisuals && G.bossVisuals.shapes && G.bossVisuals.shapes[id];
      if (draw && G.enemies[id]) {
        const s = document.createElement('canvas');
        s.width = s.height = 640;
        const q = s.getContext('2d');
        if (q) {
          q.translate(320, 320);
          q.rotate(Math.PI / 2);
          draw(q, 96, 1.3, G.enemies[id].visual);
          if (hidden) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#211d40'; q.fillRect(0, 0, 640, 640); }
          url = s.toDataURL();
        }
      }
      this._imgs.set(key, url);
      return url;
    }

    // Skalierung des Fensters (Entwurf 1920 × 1080 um das 1800 × 980 große Fenster); nur beim Öffnen und bei Größenänderung
    _fit() {
      const w = this.root.querySelector('.tm-win');
      if (!w) return;
      // 0.8 W5: schmale Bildschirme (unter 700 px) – Übersicht einspaltig (rechte Spalte unter der Liste), auf Fensterbreite gezoomt, nur senkrecht scrollbar
      const narrow = window.innerWidth < 700 && !!w.querySelector('.tm-colR');
      w.classList.toggle('tm-narrow', narrow);
      w.parentNode.classList.toggle('tm-narrow-stage', narrow);
      const k = narrow ? window.innerWidth / 920 : Math.max(0.3, Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
      w.style.setProperty('--k', String(k));
    }

    _zoneState(i, beaten) {
      return i < beaten ? 'done' : i === beaten ? 'open' : 'locked';
    }

    // Beute des Bereichs-Bosses (T5, echte Werte aus G.towerData.loot und .gear) – links und rechts im Bossfeld
    _tmLoot(zone, hidden) {
      const t = this.tower, D = G.itemData, per = t.rules.floorsPerZone, n = (zone + 1) * per, T = t.lootTable('boss', n), z = t.data.zones[zone];
      if (!T) return '';
      const S = t.data.loot.seals;
      const rows = ['epic', 'legendary', 'mimo'].filter((r) => T.rarityWeights[r] > 0)
        .map((r) => `<li><span class="r-text-${r}">${esc(D.rarities[r].name)}</span><strong>${T.rarityWeights[r]} %</strong></li>`).join('');
      const left = `<div class="tm-loot tm-loot-l"><h3>${esc(G.t('tower.tmLootTitle'))}</h3>` +
        `<p>${esc(G.t('tower.tmLootCount', { count: T.count }))}</p><ul>${rows}</ul>` +
        `<p class="tm-seal">◈ ${esc(G.t('tower.tmLootSeals', { count: Math.round((S.boss.base + S.boss.perZone * (zone + 1)) * t.difficulty(this.tierSel || 1).seals).toLocaleString('de-DE') }))}</p></div>`;
      const gz = t.data.gear && t.data.gear.zones[z.id];
      const u = gz ? D.uniques[gz.unique] : null;
      let right;
      if (t.firstClears[z.id]) right = `<p class="tm-got">✔ ${esc(G.t('tower.tmFirstDone'))}</p>`;
      else {
        const r = u ? u.rarity || 'mimo' : 'legendary';
        right = `<p class="tm-uname r-text-${r}">${esc(hidden || !u ? G.t('tower.tmUniqueHidden') : u.name)}</p>` +
          `<p>${esc(D.rarities[r].name)}${u && !hidden ? ' · ' + esc(D.typeNames[D.bases[u.base].type]) : ''}</p>` +
          `<p class="tm-seal">◈ ${esc(G.t('tower.tmLootSeals', { count: (S.firstClear.perZone * (zone + 1)).toLocaleString('de-DE') }))}</p>` +
          `<p>${esc(G.t('tower.tmFirstTitle', { title: hidden ? '???' : G.titleName('tower_' + z.id) }))}</p>`;
      }
      return left + `<div class="tm-loot tm-loot-r"><h3>${esc(G.t('tower.tmFirstHead'))}</h3>${right}` +
        `<p class="tm-own">${esc(G.t('tower.tmOwnSeals', { count: t.seals.toLocaleString('de-DE') }))}</p></div>`;
    }

    // Feld „Versuche“ (Entwurf: Punkte Radius 15, Text „2 von 3“, Wartezeit); auch von _tick neu geschrieben (nur das Feld)
    _tmAttempts() {
      const t = this.tower, max = t.rules.attempts.max, left = t.attemptsLeft();
      let dots = '';
      for (let k = 0; k < max; k++) dots += `<span class="tm-dot${k < left ? ' on' : ''}" style="left:${44 + k * 46}px" aria-hidden="true"></span>`;
      const wait = left < max ? G.t('tower.tmNext', { min: Math.max(1, Math.ceil(t.nextAttemptIn() / 60000)) }) : G.t('tower.tmFull');
      return this._txt('tm-sub18', 26, 32, G.t('tower.tmAttempts')) + dots + this._txt('tm-left', 44 + max * 46 + 8, 79, G.t('tower.tmOf', { left, max })) +
        this._txt('tm-wait', 26, 118, wait);
    }

    // Formen des Entwurfs als SVG (abgeschrägte Ecken „cut“, Spitzknopf „point“); Füllung/Linie über CSS-Klassen (.f Füllung, .g Leuchtsaum, .s Linie)
    _shape(cls, x, y, w, h, q, kind, inner) {
      const p = kind === 'point'
        ? `${q},0 ${w - q},0 ${w},${h / 2} ${w - q},${h} ${q},${h} 0,${h / 2}`
        : `${q},0 ${w - q},0 ${w},${q} ${w},${h - q} ${w - q},${h} ${q},${h} 0,${h - q} 0,${q}`;
      return `<svg class="tm-svg ${cls}" style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">` +
        `<polygon class="f" points="${p}"/>${inner ? inner(p) : ''}<polygon class="g" points="${p}"/><polygon class="s" points="${p}"/></svg>`;
    }

    _gem(x, y, r, cls) {
      const k = 0.7 * r;
      return `<svg class="tm-svg tm-gem${cls ? ' ' + cls : ''}" style="left:${x - r}px;top:${y - r}px" width="${2 * r}" height="${2 * r}" viewBox="${-r} ${-r} ${2 * r} ${2 * r}" aria-hidden="true">` +
        `<polygon points="0,${-r} ${k},0 0,${r} ${-k},0"/></svg>`;
    }

    // kleine Zeichen des Entwurfs (Haken, Ring, Schloss), Mittelpunkt (x, y)
    _icon(kind, x, y) {
      const body = kind === 'tick' ? '<path class="tick" d="M-9,0 L-2,8 L11,-9"/>'
        : kind === 'ring' ? '<circle class="ring" r="8"/>'
          : '<path class="lock-b" d="M-8,-5 A8,8 0 0 1 8,-5"/><rect class="lock-f" x="-12" y="-4" width="24" height="18" rx="4"/>';
      return `<svg class="tm-svg tm-icon" style="left:${x - 16}px;top:${y - 16}px" width="32" height="32" viewBox="-16 -16 32 32" aria-hidden="true">${body}</svg>`;
    }

    _txt(cls, x, y, s, align) {
      return `<span class="tm-t ${cls}${align === 'center' ? ' c' : ''}" style="left:${x}px;top:${y}px">${esc(s)}</span>`;
    }

    // Fenster mit Eck-Rauten und Überschrift samt Zierlinie (Entwurf); auch für Quillons Kammer
    _frameHtml(title) {
      let h = this._shape('tm-window', 60, 50, 1800, 980, 34);
      for (const [a, b] of [[77, 67], [1843, 67], [77, 1013], [1843, 1013]]) h += this._gem(a, b, 13);
      return h + `<span class="tm-line" style="left:${960 - 640}px"></span><span class="tm-line" style="left:${960 + 372}px"></span>` +
        this._gem(960 - 372, 104, 8) + this._gem(960 + 372, 104, 8) +
        `<h1 id="tower-title" class="tm-t tm-title c" style="left:960px;top:104px">${esc(title)}</h1>`;
    }

    _shopErrText(e) {
      return e === 'seals' ? G.t('tower.shopErrSeals') : e === 'full' ? G.t('tower.shopErrFull') : e === 'locked' ? G.t('tower.shopErrLocked')
        : e === 'bought' ? G.t('tower.shopErrBought') : e === 'daily' ? G.t('tower.shopErrDaily') : e === 'stock' ? G.t('tower.shopErrStock') : e === 'floor' ? G.t('tower.lockedFloor') : e === 'class' ? G.t('tower.noClass') : G.t('tower.shopErrGrant');
    }

    // echter Platz der Ware (Waffe, Ring, Schuhe, Rüstung …) aus dem Grundgegenstand des Bereichs
    _offerType(o) {
      const D = G.itemData, gz = this.tower.data.gear.zones[o.zone];
      const id = o.part === 'weapon' ? gz.weapon[this.player.classId] : gz.armor;
      return id && D.bases[id] ? D.typeNames[D.bases[id].type] : G.t('tower.shopWeapon');
    }

    _offerName(o) {
      if (o.kind === 'title') return G.titleName(o.title);
      if (o.kind === 'potion') return this.tower.data.shop.potion.name;
      if (o.kind === 'buff') return o.def.name;
      if (o.kind === 'material') return G.t('tower.shopMatName', { n: o.n, name: G.craftingData.materials[o.material].name });
      if (o.kind === 'badge' || o.kind === 'frame') return o.name;
      const n = this.tower.data.gear.zones[o.zone].names;
      return (o.part === 'weapon' ? n[this.player.classId] : n.armor) || '';
    }

    // Vorschau vor dem Kauf (Maus, Tastatur, Controller): Item-Stufe, Hauptwert-Spanne, Zahl und Spannen der zufälligen Zusatzwerte,
    // daneben das Teil, das ersetzt würde; „Kaufen“ hat den Fokus, Zurück/B schließt.
    _previewHtml(o) {
      if (!o) return '';
      const D = G.itemData, fmt = G.itemText ? G.itemText.fmtStat : (k, v) => String(v), t = this.tower;
      const err = t.shopError(o.id), name = this._offerName(o);
      const range = (sp) => `${fmt(sp.key, sp.min, false)}–${fmt(sp.key, sp.max, false)}`;
      let body = '';
      if (o.kind === 'title') {
        body = this._txt('tm-pv-sub c', 960, 300, G.t('tower.shopPvTitleSub')) +
          `<p class="tm-t tm-pv-text c" style="left:960px;top:420px">${esc(G.t('tower.shopPvTitleText'))}</p>`;
      } else if (o.kind !== 'gear') {
        const S = t.data.shop, P = S.potion;
        const sub = o.kind === 'potion' || o.kind === 'buff' ? G.t('tower.shopPvStock', { stock: o.stock, max: o.max }) : o.kind === 'material' ? G.t('tower.shopPvDaily') : G.t('tower.shopPvLook');
        const text = o.kind === 'potion' ? G.t('tower.potionText', { percent: Math.round(P.heal * 100), cd: P.cooldown, perRun: P.perRun, key: G.controlText.tag('towerPotion') })
          : o.kind === 'buff' ? G.t('tower.buffText', { effect: this._buffEffect(o.def), duration: o.def.duration, key: G.controlText.tag('towerBuff') })
          : o.kind === 'material' ? G.t('tower.shopMatText', { zone: t.data.zones[o.zoneIndex].name })
          : o.kind === 'badge' ? G.t('tower.badgeText', { icon: o.icon }) : G.t('tower.frameText');
        body = this._txt('tm-pv-sub c', 960, 300, sub) + `<p class="tm-t tm-pv-text c" style="left:960px;top:400px">${esc(text)}</p>` + this._supplyArt(o, 960, 560, 120);
      } else {
        const pv = this.actions.shopPreview ? this.actions.shopPreview(o) : null;
        const zone = t.data.zones[o.zoneIndex];
        body = this._txt('tm-pv-sub c', 960, 300, G.t('tower.shopPvSub', { rarity: D.rarities[o.rarity].name, type: this._offerType(o), ilvl: o.ilvl, zone: zone.name }));
        if (!pv) body += `<p class="tm-t tm-pv-text c" style="left:960px;top:420px">${esc(G.t('tower.noClass'))}</p>`;
        else {
          const eq = pv.equipped, now = (k) => (eq && eq.stats[k] > 0 ? ` <span class="tm-pv-now">${esc(G.t('tower.shopPvNow', { value: fmt(k, eq.stats[k], false) }))}</span>` : '');
          let left = `<h3>${esc(G.t('tower.shopPvGet'))}</h3><p class="tm-pv-main">${esc(D.stats[pv.gear.main.key].name)} <b>${range(pv.gear.main)}</b>${now(pv.gear.main.key)}</p>` +
            `<p class="tm-pv-hint">${esc(pv.gear.extra.min === pv.gear.extra.max ? G.t('tower.shopPvExtraFix', { min: pv.gear.extra.min }) : G.t('tower.shopPvExtra', { min: pv.gear.extra.min, max: pv.gear.extra.max }))}</p><ul>`;
          for (const sp of pv.gear.pool) left += `<li><span>${esc(D.stats[sp.key].name)}</span><b>${range(sp)}</b>${now(sp.key)}</li>`;
          left += '</ul>';
          if (D.rarities[o.rarity].protected) left += `<p class="tm-pv-safe">${esc(G.t('tower.shopPvSafe'))}</p>`;
          let right = `<h3>${esc(G.t('tower.shopPvEquipped'))}</h3>`;
          if (!eq) right += `<p class="tm-pv-hint">${esc(G.t('tower.shopPvNone'))}</p>`;
          else {
            right += `<p class="tm-pv-eqname r-text-${eq.rarity}">${esc(eq.name)}</p><p class="tm-pv-hint">${esc(G.t('tower.shopPvEqSub', { rarity: D.rarities[eq.rarity].name, ilvl: eq.ilvl }))}</p><ul>`;
            for (const k of D.statOrder) if (eq.stats[k] > 0) right += `<li><span>${esc(D.stats[k].name)}</span><b>${fmt(k, eq.stats[k], false)}</b></li>`;
            right += '</ul>';
          }
          body += `<div class="tm-pv-col l">${left}</div><div class="tm-pv-col r">${right}</div>`;
        }
      }
      const price = G.t('tower.shopBuyFor', { price: o.price.toLocaleString('de-DE') });
      return `<div class="tm-modal" role="dialog" aria-modal="true" aria-label="${esc(name)}"><span class="tm-modal-bg"></span>` +
        this._shape('tm-box tm-pv-box', 420, 180, 1080, 720, 22) +
        `<h2 class="tm-t tm-pv-name c r-text-${o.kind === 'gear' ? o.rarity : o.kind === 'potion' || o.kind === 'buff' || o.kind === 'material' ? 'epic' : 'legendary'}" style="left:960px;top:246px">${esc(o.kind === 'title' ? '„' + name + '“' : name)}</h2>` + body +
        `<button type="button" class="tm-start" data-tower="buy-ok" style="left:540px;top:780px;width:500px"${err ? ' disabled' : ''}>` +
        `<svg class="tm-svg" width="500" height="92" viewBox="0 0 500 92" aria-hidden="true"><defs><linearGradient id="tm-go" x1="0" y1="0" x2="0" y2="1"><stop class="a" offset="0"/><stop class="b" offset="1"/></linearGradient></defs>` +
        '<polygon class="f" points="34,0 466,0 500,46 466,92 34,92 0,46"/><polygon class="s" points="34,0 466,0 500,46 466,92 34,92 0,46"/></svg>' +
        this._txt('tm-btxt', 250, 47, err ? this._shopErrText(err) : price, 'center') + '</button>' +
        `<button type="button" class="tm-back" data-tower="buy-cancel" style="left:1100px;top:780px">` +
        this._shape('tm-back-shape', 0, 0, 260, 92, 34, 'point') + this._txt('tm-btxt', 130, 47, G.t('common.cancel'), 'center') + '</button></div>';
    }

    // Quillons Kammer (T6 Teil 1): links je Bereich vier Waren (Waffe/Rüstungsteil × Episch/Legendär), rechts Siegel und Kauf-Titel
    // Wirkung eines Kampf-Buffs als kurzer Text („+20 % Schaden“)
    _buffEffect(def) {
      const st = def.stats, pc = (v) => Math.round(v * 100);
      if (st.damageMult) return G.t('tower.buffFxDamage', { n: pc(st.damageMult - 1) });
      if (st.damageTakenMult) return G.t('tower.buffFxArmor', { n: pc(1 - st.damageTakenMult) });
      if (st.moveSpeedMult) return G.t('tower.buffFxSpeed', { n: pc(st.moveSpeedMult - 1) });
      return G.t('tower.buffFxCooldown', { n: pc(st.cooldownRate) });
    }

    // Bild einer Vorrats-/Kosmetik-Ware: Symbol in einem Edelstein-Kreis, Rahmen als farbiges Namensschild
    _supplyArt(o, cx, cy, size) {
      const icon = o.kind === 'potion' ? '🧪' : o.kind === 'buff' ? o.def.icon : o.kind === 'material' ? G.craftingData.materials[o.material].icon : o.kind === 'badge' ? o.icon : '';
      if (o.kind === 'frame') {
        return `<span class="tm-framepv" style="left:${cx - 130}px;top:${cy - 24}px;border-color:${o.color};color:#fff">${esc(G.t('tower.framePvName'))}</span>`;
      }
      // Materialien (0.7 M2, wie im Crafting), Heiltrank und Kampf-Buffs (0.7 M4) mit dem gezeichneten Symbol, sonst Emoji
      const sym = o.kind === 'potion' ? this.tower.data.shop.potion.art : o.kind === 'buff' ? o.def.art : null;
      const art = o.kind === 'material' && G.icons && G.icons.has('mat-' + o.material)
        ? G.icons.html('mat-' + o.material, Math.round(size * 0.72), G.icons.accentFor(G.craftingData.materials[o.material].tier))
        : sym && G.icons && G.icons.has(sym)
          ? G.icons.html(sym, Math.round(size * 0.72), o.kind === 'potion' ? '#ff6b8a' : (sym.startsWith('bd-') && G.symbolData && G.symbolData.badgeColors[sym.slice(3)]) || null)
          : esc(icon);
      return `<span class="tm-supart" style="left:${cx - size / 2}px;top:${cy - size / 2}px;width:${size}px;height:${size}px;font-size:${Math.round(size * 0.5)}px">${art}</span>`;
    }

    _renderShop() {
      const t = this.tower, D = G.itemData, offers = t.shopOffers(), per = t.rules.floorsPerZone, X0 = 100, W0 = 1180, RX = 1320, RW = 500;
      const tab = this._shopTab || 'gear';
      let h = this._frameHtml(G.t('tower.shopTitle')), focus = false;
      const tile = (o, x, y, w, hh, label, line2, tip) => {
        const wear = (o.kind === 'badge' || o.kind === 'frame') && o.bought; // Gekaufte Kosmetik: Kachel legt an/ab
        const err = t.shopError(o.id), can = !err || wear, f = can && !focus && !this._preview;
        if (f) focus = true;
        const priceTxt = wear ? (o.worn ? '✔ ' + G.t('tower.shopWorn') : G.t('tower.shopWear'))
          : o.bought ? '✔ ' + (o.kind === 'material' ? G.t('tower.shopBoughtToday') : G.t('tower.shopBought'))
          : err === 'stock' ? G.t('tower.shopFull') : G.t('tower.shopPrice', { price: o.price.toLocaleString('de-DE') });
        return `<button type="button" class="tm-offer${o.bought && !wear ? ' bought' : ''}${o.worn ? ' worn' : ''}${o.open ? '' : ' locked'}" data-tower="${wear ? 'wear' : 'buy'}" data-offer="${o.id}" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px"${tip ? ` title="${esc(tip)}"` : ''}` +
          `${(o.bought && !wear) || !o.open ? ' disabled' : ''}${f ? ' data-focus' : ''}>` + this._shape('tm-offer-shape', 0, 0, w, hh, 10) + label +
          this._txt('tm-oprice' + (o.bought || o.worn ? ' ok' : err === 'seals' || err === 'stock' ? ' short' : ''), 14, hh - 18, priceTxt) + line2 + '</button>';
      };
      // Reiter
      h += '<div class="tm-tabs" data-tabs>';
      [['gear', G.t('tower.shopTabGear')], ['supply', G.t('tower.shopTabSupply')], ['look', G.t('tower.shopTabLook')]].forEach(([id, label], k) => {
        h += `<button type="button" class="tm-tab${tab === id ? ' on active' : ''}" data-tower="shop-tab" data-tab="${id}" aria-pressed="${tab === id}" style="left:${X0 + k * 236}px;top:150px">` +
          this._shape('tm-tab-shape', 0, 0, 220, 46, 14) + this._txt('tm-tabt', 110, 24, label, 'center') + '</button>';
      });
      h += '</div>';
      if (tab === 'supply') h += this._shopSupply(offers, tile, X0, W0);
      else if (tab === 'look') h += this._shopLook(offers, tile, X0, W0);
      else t.data.zones.forEach((z, i) => {
        const y = 212 + i * 78, open = !!t.firstClears[z.id];
        h += `<div class="tm-srow${open ? '' : ' tm-locked'}" style="left:${X0}px;top:${y}px">` + this._shape('tm-row-shape', 0, 0, W0, 70, 14) +
          `<svg class="tm-svg tm-num" style="left:20px;top:8px" width="54" height="54" viewBox="-27 -27 54 54" aria-hidden="true"><circle r="24"/></svg>` +
          this._txt('tm-numt', 47, 36, String(i + 1), 'center') + this._txt('tm-zname', 92, 24, z.name) +
          this._txt('tm-zfloors', 92, 51, open ? G.t('tower.shopZoneOpen', { floor: (i + 1) * per }) : G.t('tower.shopZoneLocked', { floor: (i + 1) * per })) + '</div>';
        offers.filter((o) => o.kind === 'gear' && o.zoneIndex === i).forEach((o, k) => {
          const label = this._txt('tm-oname r-text-' + o.rarity, 14, 18, this._offerName(o));
          h += tile(o, X0 + 400 + k * 195, y + 7, 180, 56, label, `<span class="tm-sr">${esc(this._offerType(o))}</span>`, D.rarities[o.rarity].name);
        });
      });
      // rechts: Quillon, Siegel, Hinweis, Titel
      h += this._shape('tm-box', RX, 160, RW, 300, 18) + this._shape('tm-banner', RX + 30, 178, RW - 60, 58, 24, 'point') +
        this._txt('tm-bname', RX + RW / 2, 207, G.t('tower.shopMerchant'), 'center') +
        this._txt('tm-sub18', RX + 30, 272, G.t('tower.shopSeals')) + this._txt('tm-seals', RX + 30, 318, '◈ ' + t.seals.toLocaleString('de-DE')) +
        `<p class="tm-t tm-shint" style="left:${RX + 30}px;top:350px">${esc(G.t('tower.shopHint'))}</p>` +
        (G.quillonPortrait && G.quillonPortrait.url() ? `<img class="tm-quillon" src="${G.quillonPortrait.url()}" alt="" style="left:${RX + RW - 192}px;top:244px">` : '');
      h += this._txt('tm-sub19', RX + 30, 494, G.t('tower.shopTitles'));
      offers.filter((o) => o.kind === 'title').forEach((o, k) => {
        h += tile(o, RX, 516 + k * 108, RW, 92, this._txt('tm-otitle', 18, 32, '„' + this._offerName(o) + '“'), '');
      });
      h += `<button type="button" class="tm-back" data-tower="shop-back"${focus || this._preview ? '' : ' data-focus'} style="left:${RX + RW - 260}px;top:892px">` +
        this._shape('tm-back-shape', 0, 0, 260, 92, 34, 'point') + this._txt('tm-btxt', 130, 47, G.t('tower.back'), 'center') + '</button>';
      if (this._preview) h = `<div class="tm-under" inert>${h}</div>` + this._previewHtml(t.shopOffer(this._preview)); // darunter weder Maus noch Fokus
      return `<div class="tm-stage"><div class="tm-win tm-shop" role="document">${h}</div></div>`;
    }

    // Reiter „Vorräte“: Heiltrank und Kampf-Buffs (nur im Turm), darunter Materialien je Bereich (einmal am Tag)
    _shopSupply(offers, tile, X0, W0) {
      const t = this.tower;
      let h = this._txt('tm-sub19', X0, 236, G.t('tower.shopFight'));
      offers.filter((o) => o.kind === 'potion' || o.kind === 'buff').forEach((o, k) => {
        const name = this._offerName(o), fx = o.kind === 'potion' ? G.t('tower.potionShort', { percent: Math.round(t.data.shop.potion.heal * 100) }) : this._buffEffect(o.def) + ' · ' + G.t('tower.seconds', { n: o.def.duration });
        h += tile(o, X0 + k * 240, 262, 220, 150, this._supplyArt(o, 36, 36, 48) + this._txt('tm-oname wide', 14, 84, name) + this._txt('tm-ofx', 14, 108, fx), `<span class="tm-sr">${esc(G.t('tower.shopStock', { stock: o.stock, max: o.max }))}</span>`);
      });
      h += `<p class="tm-t tm-note" style="left:${X0}px;top:432px;width:${W0}px">${esc(G.t('tower.shopFightHint', { potion: G.controlText.tag('towerPotion'), buff: G.controlText.tag('towerBuff'), perRun: t.data.shop.potion.perRun }))}</p>`;
      h += this._txt('tm-sub19', X0, 520, G.t('tower.shopMaterials'));
      offers.filter((o) => o.kind === 'material').forEach((o, k) => {
        const m = G.craftingData.materials[o.material];
        h += tile(o, X0 + (k % 5) * 240, 546 + Math.floor(k / 5) * 130, 220, 116, this._supplyArt(o, 30, 30, 38) + this._txt('tm-ofx', 58, 30, t.data.zones[o.zoneIndex].name) +
          this._txt('tm-oname wide', 14, 66, G.t('tower.shopMatName', { n: o.n, name: m.name })), '', o.open ? '' : G.t('tower.shopZoneLocked', { floor: (o.zoneIndex + 1) * t.rules.floorsPerZone }));
      });
      return h + `<p class="tm-t tm-note" style="left:${X0}px;top:820px;width:${W0}px">${esc(G.t('tower.shopMatHint'))}</p>`;
    }

    // Reiter „Kosmetik“: Abzeichen vor dem Namen, Namensrahmen; gekauft → Kachel legt an/ab
    _shopLook(offers, tile, X0, W0) {
      let h = '';
      [['badge', G.t('tower.shopBadges'), 236], ['frame', G.t('tower.shopFrames'), 470]].forEach(([kind, head, y]) => {
        h += this._txt('tm-sub19', X0, y, head);
        offers.filter((o) => o.kind === kind).forEach((o, k) => {
          const art = kind === 'badge' ? this._supplyArt(o, 40, 40, 52) : ''; // Rahmen: die Vorschau „Dein Name“ zeigt ihn
          // kleine Vorschau, wie es über der Spielfigur aussieht
          const nx = kind === 'badge' ? 84 : 18;
          const look = `<span class="tm-lookpv" style="left:${nx}px;${kind === 'frame' ? 'border-color:' + o.color : 'border-color:transparent;background:none'}">${esc((kind === 'badge' ? o.icon + ' ' : '') + G.t('tower.framePvName'))}</span>`;
          h += tile(o, X0 + k * 400, y + 26, 380, 150, art + this._txt('tm-oname wide', nx, 30, this._offerName(o)) + look, '');
        });
      });
      return h + `<p class="tm-t tm-note" style="left:${X0}px;top:720px;width:${W0}px">${esc(G.t('tower.shopLookHint'))}</p>`;
    }

    // Stufen-Reiter oben links (Stufe I–III, turm.md 6b): gesperrte mit Schloss und Hinweis, im Lauf fest; LB/RB über data-tabs
    _tierTabs(tier) {
      const t = this.tower, fmt = (v) => v.toLocaleString('de-DE');
      let h = '<div class="tm-tabs" data-tabs>';
      t.data.difficulties.forEach((d, k) => {
        const open = d.id <= t.unlockedTiers, on = d.id === tier;
        const tip = open ? G.t('tower.tierInfo', { tier: d.name, hp: fmt(d.hp), damage: fmt(d.damage), seals: fmt(d.seals), ilvl: d.ilvl })
          : G.t('tower.tierLocked', { prev: t.difficulty(d.id - 1).name });
        h += `<button type="button" class="tm-tab tm-tier${on ? ' on active' : ''}${open ? '' : ' tm-tlock'}" data-tower="tier" data-tier="${d.id}" aria-pressed="${on}"` +
          ` title="${esc(tip)}" aria-label="${esc(d.name)}" style="left:${100 + k * 72}px;top:79px"${!open || (t.run && !on) ? ' disabled' : ''}>` +
          this._shape('tm-tab-shape', 0, 0, 64, 50, 12) + (open ? this._txt('tm-tabt', 32, 26, d.short, 'center') : this._icon('lock', 32, 25)) + '</button>';
      });
      return h + '</div>';
    }

    _renderOverview() {
      const t = this.tower;
      const classId = this.player.classId;
      if (!t.unlocked) {
        return `<header class="journal-head"><h1 id="tower-title">${mi('tower', '')}${esc(G.t('tower.title'))}</h1>` +
          `<button type="button" class="inv-close" data-tower="close" title="${esc(G.t('common.close'))}">✕</button></header>` +
          `<div class="journal-content"><p class="tower-locked">${mi('lock', '🔒 ')}${esc(G.t('tower.lockedHint'))}</p>` +
          `<div class="tower-actions"><button type="button" data-tower="close" data-focus>${esc(G.t('tower.back'))}</button></div></div>`;
      }
      const run = t.run, zones = t.data.zones, per = t.rules.floorsPerZone;
      if (run) this.tierSel = run.tier; // im Lauf fest
      else if (!this._paged || !(this.tierSel >= 1 && this.tierSel <= t.unlockedTiers)) this.tierSel = Math.max(1, Math.min(t.unlockedTiers, t.tier || 1));
      const tier = this.tierSel, diff = t.difficulty(tier);
      const best = classId ? this._bestFloor(classId, tier) : 0;
      const beaten = Math.min(zones.length, Math.floor(best / per)); // Bereiche, deren Boss diese Klasse besiegt hat
      if (this.sel === undefined || !this._paged) { // Auswahl beim Öffnen: Bereich des Laufs, sonst der offene
        this.sel = run ? Math.min(zones.length - 1, Math.floor(run.floor / per)) : Math.min(zones.length - 1, beaten);
        this._paged = true;
      }
      const sel = this.sel, X0 = 100, W0 = 880, RX = 1020, RW = 800;
      // Fenster, Überschrift mit Zierlinie
      let h = this._frameHtml(G.t('tower.tmTitle')) +
        `<button type="button" class="tm-shopbtn" data-tower="shop" style="left:1630px;top:80px">` + this._shape('tm-back-shape', 0, 0, 200, 50, 18, 'point') +
        this._txt('tm-sbtxt', 100, 26, G.t('tower.shopOpen'), 'center') + '</button>';
      h += this._tierTabs(tier);
      // links: zehn Bereiche (Auswahl = Start-Ebene)
      zones.forEach((z, i) => {
        const st = this._zoneState(i, beaten), on = i === sel, y = 160 + i * 84, img = this._bossImg(z.boss.id, st === 'locked');
        const r = 40 / 96 * 320; // Bild 640 px, Boss mit Radius 96 → 40 px
        const inner = (p) => `<clipPath id="tm-c${i}"><polygon points="${p}"/></clipPath><g clip-path="url(#tm-c${i})">` +
          `<rect class="band" x="${W0 - 250}" y="0" width="250" height="80" style="fill:${st === 'locked' ? '#0e0d1f' : z.color}"/>` +
          `<rect x="${W0 - 262}" y="0" width="262" height="80" fill="url(#tm-fade-${st}${on ? '-on' : ''})"/>` +
          (img ? `<image href="${img}" x="${W0 - 100 - r}" y="${30 - r}" width="${2 * r}" height="${2 * r}"/>` : '') + '</g>';
        const label = st === 'done' ? this._icon('tick', 420, 37) + this._txt('tm-st-done', 448, 37, G.t('tower.tmDone'))
          : st === 'open' ? this._icon('ring', 420, 37) + this._txt('tm-st-open', 448, 37, G.t('tower.tmOpen'))
            : this._icon('lock', 420, 37) + this._txt('tm-st-lock' + (i === beaten + 1 ? ' small' : ''), 448, 37, i === beaten + 1 ? G.t('tower.tmBeatFirst') : G.t('tower.tmLocked'));
        h += `<button type="button" class="tm-row tm-${st}${on ? ' on' : ''}" data-tower="zone" data-zone="${i}" style="left:${X0}px;top:${y}px"${on ? (run && run.resting ? '' : ' data-focus') + ' aria-current="true"' : ''}>` +
          this._shape('tm-row-shape', 0, 0, W0, 74, 14, 'cut', inner) +
          `<svg class="tm-svg tm-num" style="left:${48 - 28}px;top:${37 - 28}px" width="56" height="56" viewBox="-28 -28 56 56" aria-hidden="true"><circle r="25"/></svg>` +
          this._txt('tm-numt', 48, 38, String(i + 1), 'center') + this._txt('tm-zname', 92, 26, z.name) +
          this._txt('tm-zfloors', 92, 54, G.t('tower.tmFloors', { from: i * per + 1, to: i * per + per })) + label + '</button>';
      });
      // rechts: Bereich sel – Boss mit Beute (T5), Ebenen, beste Ebene, Versuche, Knöpfe (0.8 W5: eigene Gruppe, schmal unter die Liste geschoben)
      h += '<div class="tm-colR">';
      const z = zones[sel], hid = this._zoneState(sel, beaten) === 'locked', bigImg = this._bossImg(z.boss.id, hid);
      const bossName = hid ? G.t('tower.tmUnknown') : G.enemies[z.boss.id] ? G.enemies[z.boss.id].name : '';
      const R = 118 / 96 * 320;
      h += `<div class="tm-boss" style="left:${RX}px;top:160px">` + this._shape('tm-boss-shape', 0, 0, RW, 372, 18, 'cut', (p) =>
        `<radialGradient id="tm-bg" gradientUnits="userSpaceOnUse" cx="${RW / 2}" cy="170" r="420" fx="${RW / 2}" fy="170">` +
        `<stop offset="0.095" style="stop-color:${z.color}"/><stop offset="1" style="stop-color:#0b0a1c"/></radialGradient>` +
        `<clipPath id="tm-cb"><polygon points="${p}"/></clipPath><g clip-path="url(#tm-cb)"><rect class="glow" width="${RW}" height="372" fill="url(#tm-bg)"/>` +
        (bigImg ? `<image href="${bigImg}" x="${RW / 2 - R}" y="${158 - R}" width="${2 * R}" height="${2 * R}"/>` : '') + '</g>') +
        this._tmLoot(sel, hid) + '</div>';
      h += this._shape('tm-banner', RX + 90, 486, RW - 180, 62, 26, 'point') + this._txt('tm-bname', RX + RW / 2, 518, bossName, 'center');
      h += this._txt('tm-sub19', RX + 30, 586, G.t('tower.tmZoneFloors'));
      if (!hid && G.groupInfo) { // 0.8 W1: häufige Monstergruppen des Bereichs (Symbol + Name, rechts neben der Überschrift)
        const GI = G.groupInfo;
        h += `<div class="tm-groups" style="left:${RX + 300}px;top:562px;width:${RW - 300}px"><span class="tm-groups-label">${esc(G.t('tower.tmGroups'))}</span>` +
          GI.common(GI.zoneIds(z)).map((x) => GI.badge(x.id, { n: x.n, size: 24 })).join('') + '</div>';
      }
      for (let k = 0; k < per; k++) {
        const n = sel * per + k + 1, boss = k === per - 1, mini = k === 4, ok = n <= best;
        const deco = (boss ? '<polygon class="crown" points="20,20 18,6 26,13 32,4 38,13 46,6 44,20"/>' : '') +
          (mini ? '<polygon class="mini" points="32,5 40,13 32,21 24,13"/>' : '') +
          (ok ? '<path class="tick" d="M43,54 L50,62 L63,45"/>' : '');
        h += `<span class="tm-tile${boss ? ' boss' : ''}${mini ? ' mini' : ''}${ok ? ' ok' : ''}" style="left:${RX + 30 + k * 75}px;top:606px" title="${esc(boss ? G.t('tower.tileBoss', { floor: n }) : G.t('tower.tile', { floor: n }))}">` +
          this._shape('tm-tile-shape', 0, 0, 64, 62, 9, 'cut', () => '') +
          (deco ? `<svg class="tm-svg tm-deco" width="64" height="62" viewBox="0 0 64 62" aria-hidden="true">${deco}</svg>` : '') +
          this._txt('tm-tnum', 32, boss || mini ? 40 : 32, String(n), 'center') + '</span>';
      }
      h += `<svg class="tm-svg tm-gem-s" style="left:${RX + 33}px;top:688px" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><polygon points="7,0 14,7 7,14 0,7"/></svg>` +
        this._txt('tm-sub16', RX + 56, 696, G.t('tower.tmLegendMini')) + this._txt('tm-sub16', RX + 160, 696, G.t('tower.tmLegendBoss')) +
        this._txt('tm-sub16', RX + 284, 696, G.t('tower.tmLegendDone'));
      const cls = classId && G.classes[classId] ? G.classes[classId].name : '';
      h += this._shape('tm-box', RX, 722, 390, 140, 14) + this._txt('tm-sub18', RX + 26, 754, G.t('tower.bestLabel')) +
        this._txt('tm-best', RX + 26, 806, String(best)) + this._txt('tm-cls', RX + Math.max(110, 26 + String(best).length * 29 + 12), 814, tier > 1 ? cls + ' · ' + diff.name : cls);
      h += this._shape('tm-box', RX + 410, 722, 390, 140, 14) + `<div class="tm-tries" data-attempts style="left:${RX + 410}px;top:722px">${this._tmAttempts()}</div>`;
      // Knöpfe: Start (Hauptaktion, grün) und Zurück
      const start = sel * per + 1, lockText = this.actions.lockText();
      let attr, label, note = '';
      if (run && run.resting) {
        const wrong = run.classId !== classId;
        attr = `data-tower="resume" data-focus ${wrong || lockText ? 'disabled' : ''}`;
        label = G.t('tower.resume', { floor: run.floor + 1 });
        if (wrong) note = G.t('tower.wrongClass', { name: G.classes[run.classId].name });
      } else if (hid) {
        attr = 'data-tower="start" disabled';
        label = G.t('tower.tmStillLocked');
      } else {
        const noTry = t.attemptsLeft() < 1;
        attr = `data-tower="start" data-start="${start}" ${run || lockText || noTry ? 'disabled' : ''}`;
        label = tier > 1 ? G.t('tower.tmStartTier', { floor: start, tier: diff.short }) : G.t('tower.tmStart', { floor: start });
        if (noTry) note = G.t('tower.tmNoTry');
      }
      if (lockText) note = lockText;
      h += `<button type="button" class="tm-start" ${attr} style="left:${RX}px;top:892px">` +
        `<svg class="tm-svg" width="510" height="92" viewBox="0 0 510 92" aria-hidden="true"><defs><linearGradient id="tm-go" x1="0" y1="0" x2="0" y2="1"><stop class="a" offset="0"/><stop class="b" offset="1"/></linearGradient></defs>` +
        `<polygon class="f" points="34,0 476,0 510,46 476,92 34,92 0,46"/><polygon class="s" points="34,0 476,0 510,46 476,92 34,92 0,46"/></svg>` +
        this._txt('tm-btxt', 255, 47, label, 'center') + '</button>';
      h += `<button type="button" class="tm-back" data-tower="close" style="left:${RX + 540}px;top:892px">` +
        this._shape('tm-back-shape', 0, 0, 260, 92, 34, 'point') + this._txt('tm-btxt', 130, 47, G.t('tower.back'), 'center') + '</button>';
      if (note) h += `<p class="tm-t tm-note" style="left:${RX}px;top:1006px">${esc(note)}</p>`;
      h += '</div>';
      // Verläufe der Zeilen (Bossbild zum Text hin ausblenden), je Zustand einmal
      const fade = (id, col) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${W0 - 260}" y1="0" x2="${W0 - 150}" y2="0"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
      const defs = `<svg class="tm-defs" width="0" height="0" aria-hidden="true"><defs>${fade('tm-fade-done', '#13112b')}${fade('tm-fade-open', '#13112b')}${fade('tm-fade-locked', '#0e0d1f')}` +
        `${fade('tm-fade-done-on', '#2a1f55')}${fade('tm-fade-open-on', '#2a1f55')}${fade('tm-fade-locked-on', '#2a1f55')}</defs></svg>`;
      return `<div class="tm-stage"><div class="tm-win" role="document">${defs}${h}</div></div>`;
    }

    _renderRest() {
      const t = this.tower;
      const run = t.run;
      if (!run) return this._renderOverview();
      const saved = t.saved;
      return `<header class="journal-head"><h1 id="tower-title">${esc(G.t('tower.restTitle', { floor: run.floor }))}</h1></header>` +
        `<div class="journal-content tower-body tower-rest">` +
          (saved
            ? `<p class="tower-saved">${mi('check', '✔ ')}${esc(G.t('tower.restSaved'))}</p>`
            : `<p class="tower-unsaved">${mi('warn', '⚠ ')}${esc(G.t('tower.restUnsaved'))}</p>`) +
          `<p class="tower-device">${esc(G.t('tower.restDevice'))}</p>` +
          `<p class="muted">${esc(G.t('tower.restAllowed'))}</p>` +
          `<div class="tower-stat" data-attempts>${this._attemptsHtml()}</div>` +
          `<div class="tower-actions">` +
            (saved ? '' : `<button type="button" data-tower="retry-save" data-focus>${esc(G.t('tower.retrySave'))}</button>`) +
            `<button type="button" class="tower-main" data-tower="next" ${saved ? 'data-focus' : ''}>${esc(G.t('tower.next', { floor: run.floor + 1 }))}</button>` +
            `<button type="button" data-tower="shop">${esc(G.t('tower.shopOpen'))}</button>` +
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
      return `<header class="journal-head"><h1 id="tower-title" class="tower-deco">${esc(title)}</h1></header>` + // 0.7.1: Zierschrift wie die Menü-Titel
        `<div class="journal-content tower-body tower-result">` +
          // Start-Ebene (T5): gefallen/aufgegeben auf der Ebene NACH der zuletzt geschafften; geschafft im Lauf = floor − start + 1 (Sofort-Tod ab 31: 0)
          `<p class="tower-big">${esc(r.reason === 'done' ? G.t('tower.resultFloor', { floor: r.floor }) : G.t('tower.resultFell', { floor: r.floor + 1 }))}</p>` +
          (r.reason !== 'done' ? `<p>${esc(G.t('tower.resultCleared', { n: Math.max(0, r.floor - (r.start || 1) + 1), start: r.start || 1 }))}</p>` : '') +
          (r.reason === 'death' && r.cause ? `<p class="tower-cause">${esc(G.t('tower.resultCause', { cause: r.cause }))}</p>` : '') + // 0.6.1: welcher Angriff getötet hat
          `<p>${esc((r.tier || 1) > 1 ? G.t('tower.resultBestTier', { name: G.classes[r.classId] ? G.classes[r.classId].name : '', tier: this.tower.difficulty(r.tier).name, floor: r.best }) : G.t('tower.resultBest', { name: G.classes[r.classId] ? G.classes[r.classId].name : '', floor: r.best }))}${newBest ? ` <strong class="tower-new">${esc(G.t('tower.newBest'))}</strong>` : ''}</p>` +
          (r.seals > 0 ? `<p>◈ ${esc(G.t('tower.resultSeals', { count: r.seals.toLocaleString('de-DE'), total: this.tower.seals.toLocaleString('de-DE') }))}</p>` : '') +
          (r.loot ? this._lootHtml(r.loot) : '') +
          `<div class="tower-stat" data-attempts>${this._attemptsHtml()}</div>` +
          `<p class="muted">${esc(G.t('tower.resultKeep'))}</p>` +
          `<div class="tower-actions"><button type="button" class="btn-go" data-tower="to-main" data-focus>${esc(G.t('tower.toMain'))}</button></div>` +
        `</div>`;
    }

    // Ebene 100 (0.7.1, Turm-Plan 3b): aufgehobene Beute ab Episch, beste zuerst; Seltenheit als Wort (nicht nur Farbe)
    _lootHtml(loot) {
      const R = G.itemData.rarities, MAX = 10;
      const list = loot.slice().sort((a, b) => R[b.rarity].rank - R[a.rarity].rank);
      const rows = list.slice(0, MAX).map((l) => `<li class="r-${esc(l.rarity)}"><span title="${esc(l.name)}">${esc(l.name)}</span> <small>${esc(R[l.rarity].name)}</small></li>`).join('');
      return `<div class="tower-loot"><h2>${esc(G.t('tower.lootTitle'))}</h2>` +
        (list.length ? `<ul>${rows}</ul>` : `<p class="muted">${esc(G.t('tower.lootNone'))}</p>`) +
        (list.length > MAX ? `<p class="muted">${esc(G.t('tower.lootMore', { n: list.length - MAX }))}</p>` : '') +
        `</div>`;
    }
  }

  G.TowerMenu = TowerMenu;
})();
