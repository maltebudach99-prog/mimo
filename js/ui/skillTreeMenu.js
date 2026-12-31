// Menü „Fähigkeiten und Talente“ (Taste K, Reiter mit T):
//   Fähigkeiten – Ränge steigen automatisch mit der Stufe, Fähigkeiten auf Plätze 1–4 legen
//   Talente     – Talentpunkte verteilen (3 Bäume, Seiten, Zurücksetzen); Desktop 3 Spalten, Handy Reiter je Baum
// DOM wird nur beim Öffnen und nach Änderungen neu aufgebaut, nie im Game Loop.
(function () {
  'use strict';
  const G = (window.G = window.G || {});


  function fmt(n) {
    return String(Math.round(n * 10) / 10).replace('.', ',');
  }

  function pct(n) {
    return `${Math.round(n * 100)} %`;
  }

  // Lesbare Zusammenfassung der aktuellen Werte
  function summarize(def, s) {
    const lines = [];
    if (s.damage) lines.push(G.t('skills.statDamage', { value: fmt(s.damage) }) + (s.ticks > 1 ? ` × ${s.ticks}` : '') + (s.hits > 1 ? ` × ${s.hits}` : ''));
    if (s.count > 1) lines.push(def.type === 'zone' ? G.t('skills.statImpacts', { count: s.count }) : G.t('skills.statProjectiles', { count: s.count }));
    if (s.splashRadius) lines.push(G.t('skills.statSplash', { value: fmt(s.splashRadius) }));
    if (s.radius && def.type !== 'projectile') lines.push(G.t('skills.statRadius', { value: fmt(s.radius) }));
    if (s.pierce === -1) lines.push(G.t('skills.statPierceAll'));
    else if (s.pierce > 0) lines.push(G.t('skills.statPierce', { count: s.pierce }));
    if (s.jumps) lines.push(G.t('skills.statJumps', { count: s.jumps }));
    if (s.length) lines.push(G.t('skills.statLength', { value: fmt(s.length) }));
    if (def.type === 'leap' || def.type === 'zone' || def.type === 'chain') if (s.range) lines.push(G.t('skills.statRange', { value: fmt(s.range) }));
    if (s.distance) lines.push(G.t('skills.statDistance', { value: fmt(s.distance) }));
    if (s.duration && def.type === 'buff') lines.push(G.t('skills.statDuration', { value: fmt(s.duration) }));
    if (s.damageTakenMult && s.damageTakenMult < 1) lines.push(G.t('skills.statDamageTakenLess', { value: pct(1 - s.damageTakenMult) }));
    if (s.damageTakenMult && s.damageTakenMult > 1.001) lines.push(G.t('skills.statDamageTakenMore', { value: pct(s.damageTakenMult - 1) }));
    if (s.damageMult) lines.push(G.t('skills.statDamageMult', { value: pct(s.damageMult - 1) }));
    if (s.attackSpeedMult) lines.push(G.t('skills.statAttackSpeed', { value: pct(s.attackSpeedMult - 1) }));
    if (s.lifesteal) lines.push(G.t('skills.statLifesteal', { value: pct(s.lifesteal) }));
    if (s.healOnCast) lines.push(G.t('skills.statHeal', { value: pct(s.healOnCast) }));
    if (s.executeThreshold) lines.push(G.t('skills.statExecute', { mult: s.executeMultiplier, threshold: pct(s.executeThreshold) }));
    if (s.guaranteedCrit) lines.push(G.t('skills.statAlwaysCrit'));
    if (s.extraCritMult) lines.push(G.t('skills.statCritDamage', { value: pct(s.extraCritMult) }));
    if (s.nextAttackCrit) lines.push(G.t('skills.statNextCrit'));
    if (s.pull) lines.push(G.t('skills.statPull'));
    if (s.finalDamage) lines.push(G.t('skills.statFinalDamage', { value: fmt(s.finalDamage) }));
    if (s.knockback) lines.push(G.t('skills.statKnockback'));
    if (s.critChance) lines.push(G.t('skills.statCritChance', { value: pct(s.critChance) }));
    if (s.shotCount > 1) lines.push(G.t('skills.statShots', { count: s.shotCount, damage: pct(s.shotDamage || 1) }));
    if (s.strikeDamage) lines.push(G.t('skills.statStrike', { value: fmt(s.strikeDamage), max: s.markOnHit.max }));
    if (def.type === 'field') {
      lines.push(G.t('skills.statDuration', { value: fmt(s.duration) }));
      lines.push(G.t('skills.statField', { damage: pct(s.fieldDamageMult - 1), speed: pct(s.fieldAttackSpeedMult - 1), taken: pct(1 - s.fieldTakenMult), slow: pct(1 - s.fieldSlow) }));
      if (s.extendPerKill) lines.push(G.t('skills.statExtend', { value: fmt(s.extendPerKill), max: fmt(s.extendMax) }));
    }
    if (def.type === 'summon' && s.mode === 'raise') lines.push(G.t('skills.statRaise', { count: Math.floor(s.maxMinions), duration: s.duration > 1e6 ? G.t('skills.permanent') : G.t('skills.seconds', { value: fmt(s.duration) }) }));
    if (def.type === 'sacrifice') lines.push(G.t('skills.statSacrifice', { value: pct(s.healPerMinion) }));
    if (def.type === 'summon' && s.mode === 'conjure') lines.push(G.t('skills.statConjure', { count: s.count, duration: fmt(s.duration) }));
    if (def.type === 'toggle') lines.push(G.t('skills.statToggle', { interval: fmt(s.interval), mana: fmt(s.manaPerSecond) }));
    if (s.charges > 1) lines.push(G.t('skills.statCharges', { count: Math.floor(s.charges) }));
    if (s.toAim) lines.push(G.t('skills.statToAim'));
    if (s.power && s.power !== 1) lines.push(G.t('skills.statPower', { value: pct(s.power) }));
    if (s.minionDamageMult) lines.push(G.t('skills.statMinionDamage', { value: pct(s.minionDamageMult - 1) }));
    if (s.minionSpeedMult) lines.push(G.t('skills.statMinionSpeed', { value: pct(s.minionSpeedMult - 1) }));
    if (s.beastDamageMult) lines.push(G.t('skills.statBeastDamage', { value: pct(s.beastDamageMult - 1) }));
    if (s.beastSpeedMult) lines.push(G.t('skills.statBeastSpeed', { value: pct(s.beastSpeedMult - 1) }));
    if (s.bossSouls) lines.push(G.t('skills.statBossSouls'));
    const e = s.effects || {};
    if (e.burn) lines.push(G.t('skills.statBurn', { dps: fmt(e.burn.dps), duration: fmt(e.burn.duration) }));
    if (e.poison) lines.push(G.t('skills.statPoison', { dps: fmt(e.poison.dps), duration: fmt(e.poison.duration) }));
    if (e.bleed) lines.push(G.t('skills.statBleed', { dps: fmt(e.bleed.dps), duration: fmt(e.bleed.duration) }));
    if (e.slow) lines.push(G.t('skills.statSlow', { value: pct(1 - e.slow.factor), duration: fmt(e.slow.duration) }));
    if (e.stun) lines.push(G.t('skills.statStun', { duration: fmt(e.stun.duration) }));
    lines.push(G.t('skills.statCooldown', { value: fmt(s.cooldown) }));
    const cd = def && G.classes ? G.classes[def.classId] : null;
    if (s.manaCost) lines.push(cd && cd.faith ? G.t('skills.statFaith', { value: s.manaCost }) : G.t('skills.statMana', { value: s.manaCost }));
    if (s.hpCost > 0) lines.push(G.t('skills.statLife', { value: fmt(s.hpCost * 100) })); // dunkler Weg (Paladin)
    return lines.join(' · ');
  }

  const PER_RANK_LABELS = {
    damage: (v) => G.t('perRank.damage', { value: `${v > 0 ? '+' : ''}${pct(v)}` }),
    cooldown: (v) => G.t('perRank.cooldown', { value: pct(v).replace('-', '−') }),
    radius: (v) => G.t('perRank.radius', { value: fmt(v) }),
    splashRadius: (v) => G.t('perRank.splashRadius', { value: fmt(v) }),
    range: (v) => G.t('perRank.range', { value: fmt(v) }),
    jumpRange: (v) => G.t('perRank.jumpRange', { value: fmt(v) }),
    length: (v) => G.t('perRank.length', { value: fmt(v) }),
    distance: (v) => G.t('perRank.distance', { value: fmt(v) }),
    duration: (v) => G.t('perRank.duration', { value: fmt(v) }),
    damageMult: (v) => G.t('perRank.damageMult', { value: pct(v) }),
    count: (v) => G.t('perRank.count', { value: v }),
    maxMinions: (v) => G.t('perRank.maxMinions', { value: v }),
    power: (v) => G.t('perRank.power', { value: pct(v) }),
    minionDamageMult: (v) => G.t('perRank.minionDamageMult', { value: pct(v) }),
    beastDamageMult: (v) => G.t('perRank.beastDamageMult', { value: pct(v) }),
    knockback: (v) => G.t('perRank.knockback', { value: fmt(v) }),
  };

  function perRankText(perRank) {
    return Object.keys(perRank).map((k) => (PER_RANK_LABELS[k] ? PER_RANK_LABELS[k](perRank[k]) : k)).join(', ');
  }

  const TAB_ICONS = { abilities: 'star', talents: 'tree', mastery: 'laurel' }; // Symbole der Reiter (js/data/menuIcons.js, wie in der Menüleiste)

  // Abzeichen der Meisterschaft als Zeichnung (js/data/menuArt.js), Name daneben als Text
  function badgeEl(badge) {
    const span = el('span', 'mastery-badge');
    const art = badge && G.menuArt && G.menuArt.badges[badge.id];
    if (art) span.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${art}</svg>`;
    else span.textContent = badge ? badge.icon : '·';
    return span;
  }
  const markSvg = (size) => (G.menuArt ? `<svg class="mastery-mark" viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true">${G.menuArt.mark}</svg>` : '');

  // Gezeichnetes Symbol (js/ui/icons.js, einmal gezeichnet und zwischengespeichert); Emoji nur, falls es keins gibt
  function art(className, id, size, accent, frame, fallback) {
    const span = el('span', className);
    const cv = id && G.icons ? G.icons.element(id, size, accent, frame) : null;
    if (cv) {
      span.classList.add('has-art');
      span.appendChild(cv);
    } else span.textContent = fallback;
    return span;
  }
  const abilityArt = (className, def, size, classId) => art(className, G.icons && G.icons.ability(def.id), size, def.color, (def.ultimate ? 'ult-' : 'cls-') + classId, def.icon);
  // Talent: Grundbild + Abzeichen (Weg A); Kapstein (Ultimative des Baums) eigens gezeichnet, Rahmen in Baumfarbe
  const talentArt = (className, t, tree, size) => {
    const id = G.icons && G.icons.talent(t.id);
    return art(className, id, size, tree.color, (id && id.startsWith('kap-') ? 'kap-' : 'tree-') + tree.id, t.icon || '•');
  };
  const treeArt = (className, tree, size) => art(className, G.icons && G.icons.has('tree-' + tree.id) ? 'tree-' + tree.id : null, size, tree.color, null, tree.icon);

  function el(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  // Gesperrt-Hinweis mit gezeichnetem Schloss vorn (0.7 M4, statt Emoji im Text)
  function lockNote(tag, className, text) {
    const n = el(tag, className, text);
    if (G.menuIcons) { const s = G.menuIcons.svg('lock'); s.classList.add('lock-ic'); n.prepend(s); }
    return n;
  }

  // Talenttext mit aktuellem Wert ({v} = Wert pro Punkt × Punkte, mindestens 1 Punkt für die Vorschau)
  function talentText(t, points) {
    if (!t.valuePerPoint) return t.text;
    return t.text.replace('{v}', fmt(t.valuePerPoint * Math.max(1, points)));
  }

  // Handy: ein Baum pro Reiter (hochkant, und quer, weil dort das Detailfeld daneben steht)
  const isNarrow = () => window.innerWidth < 640 || (window.innerHeight <= 480 && window.innerWidth < 1000);

  // Texte des Reiters „Meisterschaft“ (Funktionen: Schlüssel fest im Code, Sprachwechsel greift)
  const BADGE_TEXT = {
    bronze: () => G.t('mastery.badgeBronze'),
    silver: () => G.t('mastery.badgeSilver'),
    gold: () => G.t('mastery.badgeGold'),
    crystal: () => G.t('mastery.badgeCrystal'),
    cosmos: () => G.t('mastery.badgeCosmos'),
  };
  const SHOP_TEXT = {
    damage: () => G.t('mastery.shopDamage'),
    hp: () => G.t('mastery.shopHp'),
    talentPage: () => G.t('mastery.shopTalentPage'),
    glueglue: (item) => G.t('mastery.shopGlueglue', { amount: item.reward.glueglue.toLocaleString('de-DE') }),
    chest: () => G.t('mastery.shopChest'),
  };

  class SkillTreeMenu {
    constructor({ skillTree, talents, mastery, loop, input, canOpen, onChanged }) {
      this.tree = skillTree;
      this.talents = talents || null;
      this.mastery = mastery || null; // Reiter „Meisterschaft“ (Patch 0.3)
      this.loop = loop;
      this.input = input;
      this.canOpen = canOpen;
      this.onChanged = onChanged;
      this.root = document.getElementById('skill-tree');
      this.content = document.getElementById('skill-content');
      this.isOpen = false;
      this.tab = 'abilities'; // 'abilities' | 'talents' | 'mastery'
      this.treeTab = 0;       // Handy: angezeigter Baum
      this.selected = null;   // gewähltes Talent (Detailfeld)
      this._narrow = false;

      // Knöpfe oben rechts (0.7 M1): „Fähigkeiten“ und „Talente“ öffnen ihren Reiter; die Taste K bleibt toggle() (mit freien Punkten Talente)
      document.getElementById('skills-button').addEventListener('click', () => this.toggleTab('abilities'));
      const talentsButton = document.getElementById('talents-button'); // fehlt in älteren Einbettungen (Testseiten)
      if (talentsButton) talentsButton.addEventListener('click', () => this.toggleTab('talents'));
      const closeButton = document.getElementById('skill-close'); // Schließen-X oben rechts wie in den anderen Menüs (0.7 M2)
      if (closeButton) closeButton.addEventListener('click', () => this.close());
      // Erfassungsphase: K, T und Esc hier behandeln, bevor das Pausenmenü reagiert
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (G.controls.matches(e, 'menuSkills')) {
          if (this.isOpen || (!this.loop.paused && this.canOpen())) this.toggle();
          e.preventDefault();
        } else if (G.controls.matches(e, 'tabNext') && this.isOpen && this.talents && !G.confirmDialog.isOpen()) {
          const ids = this._tabIds();
          this.setTab(ids[(ids.indexOf(this.tab) + 1) % ids.length]);
          e.preventDefault();
        } else if (G.controls.matches(e, 'back') && this.isOpen && !G.confirmDialog.isOpen()) {
          this.close();
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }, true);
      // Wechsel zwischen Handy- und Desktop-Ansicht (nur Ereignis, nicht im Game Loop)
      window.addEventListener('resize', () => {
        if (this.isOpen && isNarrow() !== this._narrow) this.render();
      });
    }

    _tabIds() {
      const ids = ['abilities', 'talents'];
      if (this.mastery) ids.push('mastery');
      return ids;
    }

    setTab(tab) {
      this.tab = tab;
      this.selected = null;
      this.render();
      this._scrollTop();
    }

    // M2: schmal scrollt das ganze Fenster – neuer Reiter oder neues Öffnen beginnt oben
    _scrollTop() {
      const p = this.root.querySelector('.skill-scroll');
      if (p) p.scrollTop = 0;
    }

    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }

    // Reiter öffnen; ist das Menü schon auf diesem Reiter, schließt der Knopf es wieder (auch aus der Menüleiste genutzt)
    toggleTab(tab) {
      if (this.isOpen && this.tab === tab) this.close();
      else if (this.isOpen) this.setTab(tab);
      else this.open(tab);
    }

    open(tab) {
      if (this.isOpen || !this.canOpen()) return;
      this.isOpen = true;
      if (tab) this.tab = tab;
      // Freie Talentpunkte → direkt die Talente zeigen
      else if (this.talents && this.talents.trees().length && this.talents.availablePoints() > 0) this.tab = 'talents';
      this.render();
      this.root.classList.remove('hidden');
      this._scrollTop();
      this.input.clear();
      this.loop.setPaused(true, 'skills');
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.root.classList.add('hidden');
      this.loop.setPaused(false, 'skills');
    }

    _changed() {
      if (this.onChanged) this.onChanged();
      this.render();
    }

    render() {
      const t = this.tree;
      const c = this.content;
      c.textContent = '';
      this._narrow = isNarrow();
      if (!t.classId) return;

      // Kopf mit Reitern
      const head = el('div', 'skill-head');
      head.appendChild(el('h1', null, G.classes[t.classId].name));
      if (this.talents) {
        const tabs = el('div', 'skill-tabs');
        tabs.dataset.tabs = '';
        tabs.setAttribute('role', 'tablist');
        const free = this.talents.trees().length ? this.talents.availablePoints() : 0;
        const labels = {
          abilities: () => G.t('skills.tabAbilities'),
          talents: () => G.t('skills.tabTalents') + (free > 0 ? G.t('skills.tabTalentsFree', { count: free }) : ''),
          mastery: () => G.t('mastery.tab'),
        };
        for (const id of this._tabIds()) {
          const label = labels[id]();
          const b = el('button', `skill-tab${this.tab === id ? ' active' : ''}`, label);
          if (G.menuIcons) b.prepend(G.menuIcons.svg(TAB_ICONS[id])); // gezeichnete Symbole statt Emojis (0.7 M2)
          b.type = 'button';
          b.setAttribute('role', 'tab');
          b.setAttribute('aria-selected', String(this.tab === id));
          b.addEventListener('click', () => this.setTab(id));
          tabs.appendChild(b);
        }
        head.appendChild(tabs);
      }
      c.appendChild(head);

      if (this.talents && this.tab === 'talents') this._renderTalents(c);
      else if (this.mastery && this.tab === 'mastery') this._renderMastery(c);
      else this._renderAbilities(c);
    }

    // ---------- Reiter „Meisterschaft“ ----------

    _renderMastery(c) {
      const M = this.mastery;
      const D = G.masteryData;
      M.checkSeason();
      c.appendChild(el('p', 'skill-points', G.t('mastery.season', { season: M.season + 1, days: M.daysLeft() })));

      // Laufender Lauf mit Vorschau der Note
      const run = el('div', 'mastery-run');
      // 0.7 M3: großes Notenfeld vorn (Note der Vorschau oder „noch keine Note“)
      const gradeBox = el('div', 'mastery-grade', G.t('mastery.noGrade'));
      run.append(gradeBox, el('h3', null, G.t('mastery.runTitle')));
      if (M.run) {
        const r = M.run;
        const sc = M.score(r);
        if (r.waves >= D.minWaves) {
          const gr = M.gradeFor(sc.total);
          gradeBox.textContent = gr.id;
          gradeBox.classList.add('has');
          gradeBox.style.setProperty('--grade', gr.color);
        }
        run.appendChild(el('p', null, G.t('mastery.runInfo', { class: G.classes[r.classId].name, waves: r.waves, bosses: r.bosses, kills: r.kills })));
        run.appendChild(el('p', 'muted small', r.waves >= D.minWaves
          ? G.t('mastery.runPreview', { grade: M.gradeFor(sc.total).id, points: Math.round(sc.total) })
          : G.t('mastery.runTooShort', { min: D.minWaves, waves: r.waves })));
      } else {
        run.appendChild(el('p', 'muted', G.t('mastery.noRun')));
      }
      c.appendChild(run);

      // Alle Klassen
      const grid = el('div', 'mastery-grid');
      for (const id of G.classSelectOrder()) { // 0.9: gesperrte Klassen nur in der Vorschau
        const cs = M.classes[id] || null;
        const level = cs ? cs.level : 0;
        const card = el('div', `mastery-card${id === this.tree.classId ? ' current' : ''}${cs ? '' : ' unplayed'}`);
        if (G.menuArt) card.style.setProperty('--cls', G.menuArt.classColors[id] || 'var(--m-edge)');
        const badge = M.badge(id);
        const head = el('div', 'mastery-head');
        head.append(badgeEl(badge), el('strong', null, G.classes[id].name), el('span', 'muted small', G.t('mastery.level', { level })));
        card.appendChild(head);
        if (badge) card.appendChild(el('p', 'muted small', G.t('mastery.badge', { name: BADGE_TEXT[badge.id]() })));
        const need = M.xpForLevel(level + 1);
        const xp = cs ? cs.xp : 0;
        const bar = el('div', 'mastery-bar');
        const fill = el('div', 'mastery-fill');
        fill.style.width = `${Math.min(100, (xp / need) * 100)}%`;
        bar.appendChild(fill);
        card.append(bar, el('p', 'muted small', G.t('mastery.xp', { xp: Math.floor(xp), need })));
        if (cs && M.blockedByMarks(id)) card.appendChild(el('p', 'skill-lock', G.t('mastery.needsMarks', { marks: M.marksForLevel(level + 1), have: cs.totalMarks })));
        if (cs) {
          card.appendChild(el('p', null, G.t('mastery.marks', { marks: cs.marks, total: cs.totalMarks })));
          const m = M.currentMilestone(cs);
          const repeat = cs.milestone >= D.milestones.length;
          const mv = { count: m.count, grade: m.grade, runs: m.runs, hits: Math.min(cs.msHits, m.count), done: cs.msRuns, marks: m.marks };
          card.appendChild(el('p', 'small', (repeat ? G.t('mastery.milestoneRepeat', mv) : G.t('mastery.milestone', mv)) + (m.title ? G.t('mastery.milestoneTitle') : '')));
          card.appendChild(el('p', 'muted small', G.t('mastery.grades', { last: cs.lastGrade || '–', best: cs.bestGrade || '–', runs: cs.runs })));
          if (cs.title) card.appendChild(el('p', 'up small', G.t('mastery.titleActive', { title: G.masteryTitleText(id) })));
        } else {
          card.appendChild(el('p', 'muted small', G.t('mastery.notPlayed')));
        }
        grid.appendChild(card);
      }
      c.appendChild(grid);

      // Marken-Laden der gespielten Klasse
      const cur = M.classes[this.tree.classId] || { marks: 0, bonuses: {} };
      const shop = el('div', 'mastery-shop');
      const shopHead = el('h3', null, G.t('mastery.shop', { marks: cur.marks }));
      shopHead.insertAdjacentHTML('afterbegin', markSvg(24));
      shop.appendChild(shopHead);
      shop.appendChild(el('p', 'muted small', G.t('mastery.bonusInfo', {
        damage: cur.bonuses.damage || 0, hp: cur.bonuses.hp || 0, cap: D.bonusCap,
      })));
      const row = el('div', 'mastery-shop-row');
      for (const item of D.shop) {
        const err = M.buyError(item.id);
        const b = el('button', `small-button ${err ? 'm-btn-dark' : 'm-btn-go'}`, `${SHOP_TEXT[item.id](item)} · `); // Preis mit Marke im Knopf (0.7 M3)
        b.insertAdjacentHTML('beforeend', markSvg(18));
        b.append(G.t('mastery.cost', { count: item.cost }));
        b.type = 'button';
        b.disabled = !!err;
        if (err) b.title = err;
        b.addEventListener('click', () => {
          if (M.buy(item.id)) this._changed();
        });
        row.appendChild(b);
      }
      shop.appendChild(row);
      c.appendChild(shop);
      c.appendChild(el('p', 'muted small', G.t('mastery.rules', { min: D.minWaves })));
    }

    // ---------- Reiter „Fähigkeiten“ ----------

    _renderAbilities(c) {
      const t = this.tree;
      const every = G.abilityData.RANK_EVERY_LEVELS;
      c.appendChild(el('p', 'skill-points', G.t('skills.rankInfo', { level: t.level(), every })));

      // Belegte Plätze
      const slots = el('div', 'skill-slots');
      t.slots.forEach((id, i) => {
        const s = el('div', 'skill-slot');
        s.append(G.controlText.element('span', 'slot-key', 'slotKey', i), id ? abilityArt('slot-icon', G.abilityData.byId[id], 32, t.classId) : el('span', 'slot-icon', '–'), el('span', 'slot-name', id ? G.abilityData.byId[id].name : G.t('skills.empty')));
        if (id) {
          const rm = el('button', 'slot-remove', '×');
          rm.type = 'button';
          rm.title = G.t('skills.clearSlot');
          rm.addEventListener('click', () => {
            t.unequip(i);
            this._changed();
          });
          s.appendChild(rm);
        }
        slots.appendChild(s);
      });
      const ultDef = t.ultimateDef();
      if (t.ultimate()) {
        // fester Platz der Ultimativen: nur Anzeige, gewechselt wird im Talentbaum
        slots.classList.add('with-ultimate');
        const s = el('div', 'skill-slot ultimate');
        s.append(G.controlText.element('span', 'slot-key', 'slotKey', G.abilityData.ULTIMATE_SLOT), abilityArt('slot-icon', ultDef, 32, t.classId), el('span', 'slot-name', ultDef.name));
        slots.appendChild(s);
      }
      c.appendChild(slots);

      // Normalangriff
      const basic = G.abilityData.basicUpgrades[t.classId];
      const bCard = el('div', 'skill-card basic');
      bCard.style.setProperty('--skill-color', basic.color);
      bCard.append(this._cardHeader(art('skill-icon', G.icons && G.icons.basic(t.classId), 44, basic.color, 'cls-' + t.classId, basic.icon), G.t('skills.basicAttack', { name: basic.name }), t.basicRank, G.abilityData.BASIC_MAX_RANK));
      bCard.appendChild(el('p', 'skill-desc', G.t('skills.perRank', { text: perRankText(basic.perRank) })));
      const bNext = t.basicNextRankLevel();
      bCard.appendChild(el('p', bNext ? 'skill-next' : 'skill-stats', bNext ? G.t('skills.basicNext', { rank: t.basicRank + 1, level: bNext }) : G.t('skills.maxRank')));
      bCard.appendChild(this._milestones(basic.milestones, t.basicRank));
      c.appendChild(bCard);

      // Fähigkeiten – bei Klassen mit Richtungen (z. B. Armee/Schattenkrieger/Herrscher) gruppiert
      const branches = G.abilityData.branches && G.abilityData.branches[t.classId];
      if (branches) {
        for (const b of branches) {
          const list = t.abilities().filter((d) => d.branch === b.id);
          if (!list.length) continue;
          const head2 = el('div', 'skill-branch');
          const h2 = el('h2');
          const bt = (G.talentData.byClass[t.classId] || []).find((x) => x.id === b.id || x.name === b.name); // Richtung = gleichnamiger Talentbaum
          h2.append(bt ? treeArt('branch-icon', bt, 28) : el('span', 'branch-icon', b.icon), document.createTextNode(' ' + b.name));
          head2.append(h2, el('p', 'muted', b.description));
          c.appendChild(head2);
          const grid = el('div', 'skill-grid');
          for (const def of list) grid.appendChild(this._abilityCard(def));
          c.appendChild(grid);
        }
      } else {
        const grid = el('div', 'skill-grid');
        for (const def of t.abilities()) if (!def.talentOnly) grid.appendChild(this._abilityCard(def));
        c.appendChild(grid);
      }
      // Ultimative der Klasse (auch sichtbar, wenn sie noch nicht gewählt ist)
      if (ultDef) {
        const headU = el('div', 'skill-branch ultimate');
        headU.append(el('h2', null, G.t('skills.ultimateTitle')), el('p', 'muted', ultDef.talentOnly ? G.t('skills.ultimateHint') : G.t('skills.ultimateHintInnate', { level: ultDef.unlockLevel })));
        c.appendChild(headU);
        const grid = el('div', 'skill-grid');
        grid.appendChild(this._abilityCard(ultDef));
        c.appendChild(grid);
      }
      // Durch Talente freigeschaltete Fähigkeiten
      const granted = t.grantedAbilities();
      if (granted.length) {
        const head3 = el('div', 'skill-branch');
        head3.append(el('h2', null, G.t('skills.fromTalents')), el('p', 'muted', G.t('skills.fromTalentsHint')));
        c.appendChild(head3);
        const grid = el('div', 'skill-grid');
        for (const def of granted) grid.appendChild(this._abilityCard(def));
        c.appendChild(grid);
      }
    }

    // ---------- Reiter „Talente“ ----------

    _renderTalents(c) {
      const T = this.talents;
      const P = G.talentData.points;
      const trees = T.trees();
      const canRespec = T.canRespec();

      // Punkte, Seiten, Zurücksetzen
      const bar = el('div', 'talent-bar');
      bar.appendChild(el('p', 'skill-points',
        G.t('talents.points', { count: T.availablePoints(), spent: T.spentPoints(), total: T.totalPoints() })));
      bar.appendChild(el('p', 'muted small talent-sources',
        G.t('talents.sources', { level: T.pointsFromLevel(), maxLevel: P.maxFromLevel, per: P.perLevels, boss: T.bossPoints(), maxBoss: P.bossIds.length })));
      c.appendChild(bar);
      if (!trees.length) {
        c.appendChild(el('p', 'skill-lock', G.t('talents.noTrees')));
        return;
      }

      const tools = el('div', 'talent-tools');
      T.pages().forEach((p, i) => {
        const unlocked = T.isPageUnlocked(i);
        const b = el('button', `slot-btn talent-page${i === T.activePageIndex() ? ' active' : ''}`, unlocked || !G.menuIcons ? p.name : undefined);
        if (!unlocked && G.menuIcons) {
          b.innerHTML = G.menuIcons.html('lock'); // Schloss gezeichnet (0.7)
          b.appendChild(document.createTextNode(p.name));
        }
        b.type = 'button';
        b.disabled = (!canRespec && i !== T.activePageIndex()) || !unlocked;
        if (!unlocked) b.title = G.t('talents.pageLocked');
        b.addEventListener('click', () => {
          if (T.setActivePage(i)) this._changed();
        });
        tools.appendChild(b);
      });
      const reset = el('button', 'small-button', G.t('talents.resetPage'));
      reset.type = 'button';
      reset.disabled = !canRespec || T.spentPoints() === 0;
      reset.addEventListener('click', async () => {
        const ok = await G.confirmDialog({
          title: G.t('talents.resetTitle'),
          text: G.t('talents.resetText'),
          confirmLabel: G.t('talents.resetConfirm'),
        });
        if (ok && T.resetPage()) {
          this.selected = null;
          this._changed();
        }
      });
      tools.appendChild(reset);
      c.appendChild(tools);
      if (!canRespec) c.appendChild(el('p', 'skill-lock talent-lockbar', G.t('talents.betweenWaves')));

      // Handy: ein Baum pro Reiter
      if (this._narrow) {
        if (this.treeTab >= trees.length) this.treeTab = 0;
        const tabs = el('div', 'talent-tree-tabs');
        trees.forEach((tree, i) => {
          const b = el('button', `skill-tab${i === this.treeTab ? ' active' : ''}`);
          b.append(treeArt('tab-art', tree, 20), document.createTextNode(` ${tree.name} (${T.treePoints(tree)})`));
          b.type = 'button';
          b.addEventListener('click', () => {
            this.treeTab = i;
            this.render();
          });
          tabs.appendChild(b);
        });
        c.appendChild(tabs);
      }

      const wrap = el('div', `talent-trees${this._narrow ? ' narrow' : ''}`);
      trees.forEach((tree, i) => {
        if (!this._narrow || i === this.treeTab) wrap.appendChild(this._treeColumn(tree));
      });
      // Detailfeld (Touch: Tippen wählt, Knöpfe ändern)
      const body = el('div', 'talent-body');
      body.append(wrap, this._talentDetail());
      c.appendChild(body);
    }

    _treeColumn(tree) {
      const T = this.talents;
      const col = el('div', 'talent-tree');
      col.style.setProperty('--skill-color', tree.color || '#ffd23f');
      const h = el('div', 'talent-tree-head');
      const maxPoints = G.talentData.tiers.reduce((n, tier) => n + (tier.kind === 'split' ? tier.points : 1), 0);
      const hs = el('strong');
      hs.append(treeArt('tree-art', tree, 32), document.createTextNode(' ' + tree.name));
      h.append(hs, el('span', 'talent-count', `${T.treePoints(tree)} / ${maxPoints}`));
      col.appendChild(h);
      col.appendChild(el('p', 'muted small', tree.description));
      tree.tiers.forEach((list, ti) => {
        const tier = G.talentData.tiers[ti];
        const unlocked = T.tierUnlocked(tree, ti);
        const row = el('div', `talent-tier tier-${tier.kind}${unlocked ? '' : ' locked'}`);
        const label = el('div', 'talent-tier-label', `E${ti + 1}`);
        label.title = tier.kind === 'split' ? G.t('talents.tierSplit', { points: tier.points })
          : list.some((t) => t.ultimate) ? G.t('talents.tierUltimate')
            : tier.kind === 'keystone' ? G.t('talents.tierKeystone') : G.t('talents.tierChoice');
        row.appendChild(label);
        const items = el('div', 'talent-items');
        const single = tier.kind !== 'split';
        const taken = single && T.tierPoints(tree, ti) > 0; // Wahl-Ebene schon belegt: die anderen sind nur Alternativen
        for (const t of list) {
          const pts = T.points(t.id);
          const cls = ['talent'];
          if (pts > 0) cls.push('picked');
          else if (taken) cls.push('other');
          else if (T.canAdd(t.id)) cls.push('can');
          if (tier.kind === 'keystone') cls.push('keystone');
          if (t.ultimate) cls.push('ultimate');
          if (this.selected === t.id) cls.push('selected');
          const b = el('button', cls.join(' '));
          b.type = 'button';
          b.append(talentArt('talent-icon', t, tree, 40), el('span', 'talent-name', t.name));
          if (tier.kind === 'split') b.appendChild(el('span', 'talent-pts', `${pts}/${tier.points}`));
          if (t.ultimate) b.appendChild(el('span', 'talent-tag', G.t('talents.kindUltimate')));
          if (pts > 0 && single) b.appendChild(el('span', 'talent-check', `✓ ${G.t('talents.picked')}`));
          b.setAttribute('aria-pressed', pts > 0 ? 'true' : 'false');
          b.title = talentText(t, pts);
          b.dataset.talent = t.id;
          b.addEventListener('click', () => {
            // Controller: Das Talent ist schon durch die Auswahl angezeigt, A vergibt direkt einen Punkt
            if (G.controls.device === 'pad' && this.selected === t.id) {
              if (T.canSwitchTo(t.id) ? T.switchTo(t.id) : T.add(t.id)) this._changed();
              return;
            }
            this.selected = t.id;
            this.render();
          });
          b.addEventListener('focus', () => {
            if (G.controls.device === 'pad' && this.selected !== t.id) this._preview(t.id, b);
          });
          b.addEventListener('contextmenu', (e) => {
            if (G.controls.device !== 'pad') return; // Rechtsklick bleibt ohne Wirkung
            e.preventDefault();
            if (T.remove(t.id)) this._changed();
          });
          items.appendChild(b);
        }
        row.appendChild(items);
        if (!unlocked) row.appendChild(lockNote('div', 'talent-lock muted small', G.t('talents.tierLocked', { points: tier.requires, tree: tree.name })));
        col.appendChild(row);
      });
      return col;
    }

    // Controller: nur das Detailfeld tauschen (kein Neuaufbau des Baums bei jedem Schritt)
    _preview(id, button) {
      this.selected = id;
      for (const b of this.content.querySelectorAll('.talent.selected')) b.classList.remove('selected');
      button.classList.add('selected');
      const old = this.content.querySelector('.talent-detail');
      if (old) old.replaceWith(this._talentDetail());
    }

    _talentDetail() {
      const T = this.talents;
      const box = el('div', 'talent-detail');
      const info = this.selected ? T.info(this.selected) : null;
      if (!info) {
        box.appendChild(el('p', 'muted', G.t('talents.detailHint')));
        return box;
      }
      const t = info.talent;
      const tier = G.talentData.tiers[info.tierIndex];
      const pts = T.points(t.id);
      box.style.setProperty('--skill-color', info.tree.color || '#ffd23f');
      const head = el('div', 'skill-card-head');
      head.append(talentArt('skill-icon', t, info.tree, 56), el('strong', null, t.name));
      const kind = t.ultimate ? G.t('talents.kindUltimate') : tier.kind === 'split' ? G.t('talents.kindSplit', { points: pts, max: tier.points }) : tier.kind === 'keystone' ? G.t('talents.kindKeystone') : G.t('talents.kindChoice');
      head.appendChild(el('span', 'muted small', G.t('talents.detailHead', { tree: info.tree.name, tier: info.tierIndex + 1, kind })));
      box.appendChild(head);
      box.appendChild(el('p', 'skill-desc', talentText(t, pts)));
      if (t.ultimate) {
        // Ultimativ-Talent (grants) oder Variante der Grund-Ultimativen (variantOf, Geistfüchsin: Werte mit allen gewählten Talenten)
        const def = G.abilityData.byId[t.grants || t.variantOf];
        if (t.variantOf) box.appendChild(el('p', 'muted small', G.t('talents.variantInfo', { name: def.name })));
        box.appendChild(el('p', 'skill-stats', G.t('talents.ultimateInfo', { how: G.controlText.ultimateHow(), stats: summarize(def, this.tree.previewStats(def.id, Math.max(1, this.tree.autoRank(def.id)))) })));
      }
      if (tier.kind === 'split' && t.valuePerPoint) box.appendChild(el('p', 'skill-stats', G.t('talents.perPoint', { text: t.text.replace('{v}', fmt(t.valuePerPoint)) })));
      if (!T.tierUnlocked(info.tree, info.tierIndex)) box.appendChild(lockNote('p', 'skill-lock', G.t('talents.needsPoints', { points: tier.requires })));

      const actions = el('div', 'skill-actions');
      const btn = (label, enabled, fn) => {
        const b = el('button', null, label);
        b.type = 'button';
        b.disabled = !enabled;
        b.addEventListener('click', () => {
          if (fn()) this._changed();
        });
        actions.appendChild(b);
      };
      // Warum geht etwas gerade nicht? (Sperre während einer Welle klar benennen)
      const inWave = !T.canRespec();
      const unlocked = T.tierUnlocked(info.tree, info.tierIndex);
      let note = null;
      if (tier.kind === 'split') {
        btn('−', T.canRemove(t.id), () => T.remove(t.id));
        btn('+', T.canAdd(t.id), () => T.add(t.id));
        if (inWave && pts > 0) note = lockNote('p', 'skill-lock', G.t('talents.lockedInWave'));
      } else if (pts > 0) {
        btn(G.t('talents.remove'), T.canRemove(t.id), () => T.remove(t.id));
        if (inWave) note = lockNote('p', 'skill-lock', G.t('talents.lockedInWave'));
      } else if (T.canSwitchTo(t.id)) {
        btn(G.t('talents.switch'), true, () => T.switchTo(t.id));
      } else if (unlocked && T.tierPoints(info.tree, info.tierIndex) > 0) {
        btn(G.t('talents.switch'), false, () => false); // Ebene belegt, Tausch nur zwischen den Wellen
        if (inWave) note = lockNote('p', 'skill-lock', G.t('talents.lockedInWave'));
      } else {
        btn(G.t('talents.choose'), T.canAdd(t.id), () => T.add(t.id));
        if (inWave && T.canAdd(t.id)) note = el('p', 'skill-lock', G.t('talents.chooseInWave'));
      }
      box.appendChild(actions);
      if (note) box.appendChild(note);
      if (tier.kind !== 'split') box.appendChild(el('p', 'muted small', G.t('talents.choiceRule')));
      box.appendChild(G.controlText.element('p', 'muted small pad-hint', 'talentPad'));
      return box;
    }

    // icon: fertiges Element (art/abilityArt) oder Text
    _cardHeader(icon, name, rank, max) {
      const h = el('div', 'skill-card-head');
      h.append(typeof icon === 'string' ? el('span', 'skill-icon', icon) : icon, el('strong', null, name));
      const pips = el('span', 'skill-pips');
      for (let i = 1; i <= max; i++) pips.appendChild(el('span', i <= rank ? 'pip on' : 'pip'));
      h.appendChild(pips);
      return h;
    }

    _milestones(milestones, rank) {
      const ul = el('ul', 'skill-milestones');
      for (const r of Object.keys(milestones)) {
        ul.appendChild(el('li', Number(r) <= rank ? 'done' : '', G.t('skills.milestone', { rank: r, text: milestones[r].text })));
      }
      return ul;
    }

    _abilityCard(def) {
      const t = this.tree;
      const rank = t.rank(def.id);
      const unlocked = t.isUnlocked(def.id);
      const card = el('div', `skill-card${unlocked ? '' : ' locked'}`);
      card.style.setProperty('--skill-color', def.color);
      card.appendChild(this._cardHeader(abilityArt('skill-icon', def, 44, t.classId), def.name, rank, def.maxRank));
      card.appendChild(el('p', 'skill-desc', def.description));
      if (!unlocked) {
        card.appendChild(lockNote('p', 'skill-lock', def.ultimate && def.talentOnly ? G.t('skills.ultimateLocked') : G.t('skills.unlockAt', { level: def.unlockLevel })));
      }
      const stats = rank > 0 ? t.getAbilityStats(def.id) : t.previewStats(def.id, 1);
      card.appendChild(el('p', 'skill-stats', (rank > 0 ? G.t('skills.currentStats', { stats: summarize(def, stats) }) : G.t('skills.rank1Stats', { stats: summarize(def, stats) }))));
      const nextLevel = t.nextRankLevel(def.id);
      if (rank > 0 && nextLevel) {
        const next = rank + 1;
        const extra = def.milestones[next] ? ` + ${def.milestones[next].text}` : '';
        card.appendChild(el('p', 'skill-next', G.t('skills.nextRank', { rank: next, level: nextLevel, text: perRankText(def.perRank) }) + extra));
      }
      if (rank > t.autoRank(def.id)) card.appendChild(el('p', 'skill-stats', G.t('skills.legacyRank')));
      card.appendChild(this._milestones(def.milestones, rank));

      const actions = el('div', 'skill-actions');
      if (rank > 0 && def.ultimate) {
        actions.appendChild(G.controlText.element('span', 'muted', 'ultimateSlot'));
      } else if (rank > 0) {
        const equip = el('div', 'skill-equip');
        equip.appendChild(el('span', 'muted', G.t('skills.slot')));
        for (let i = 0; i < t.slots.length; i++) {
          const b = G.controlText.element('button', t.slots[i] === def.id ? 'slot-btn active' : 'slot-btn', 'slotKey', i);
          b.dataset.ability = def.id;
          b.type = 'button';
          b.addEventListener('click', () => {
            t.equip(def.id, i);
            this._changed();
          });
          equip.appendChild(b);
        }
        actions.appendChild(equip);
      }
      card.appendChild(actions);
      return card;
    }
  }

  G.SkillTreeMenu = SkillTreeMenu;
  G.skillText = Object.freeze({ summarize, perRankText, talentText });
})();
