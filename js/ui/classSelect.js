// Klassenauswahl beim Spielstart. Karten werden einmalig aus G.classes erzeugt.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function dps(def) {
    const a = def.attack;
    const s = def.stats;
    return (a.damage / a.cooldown) * (1 + s.critChance * (s.critMultiplier - 1));
  }

  function range(def) {
    return def.attack.type === 'melee' ? def.attack.range : def.attack.projectile.range;
  }

  // Werte für die Balken; Maximum wird aus allen Klassen ermittelt.
  const STAT_ROWS = [
    { label: () => G.t('classSelect.statHp'), value: (d) => d.stats.maxHp, format: (v) => String(v) },
    { label: () => G.t('classSelect.statArmor'), value: (d) => d.stats.armor, format: (v) => String(v) },
    { label: () => G.t('classSelect.statSpeed'), value: (d) => d.stats.speed, format: (v) => String(v) },
    { label: () => G.t('classSelect.statDps'), value: dps, format: (v) => String(Math.round(v)) },
    { label: () => G.t('classSelect.statAttackSpeed'), value: (d) => 1 / d.attack.cooldown, format: (v) => v.toFixed(1).replace('.', ',') },
    { label: () => G.t('classSelect.statCrit'), value: (d) => d.stats.critChance, format: (v) => `${Math.round(v * 100)} %` },
    { label: () => G.t('classSelect.statRange'), value: range, format: (v) => String(v) },
  ];

  class ClassSelect {
    constructor({ onSelect }) {
      this.root = document.getElementById('class-select');
      this.onSelect = onSelect;
      this._buildCards();
    }

    _buildCards() {
      const container = document.getElementById('class-cards');
      const defs = G.classSelectOrder().map((id) => G.classes[id]); // 0.9: dazu Vorschau-Klassen (nur ungepackte Desktop-Version)
      // 0.7 M3: Liste links (je Klasse eine Zeile mit Figur und Merkmal), gewählte Klasse groß rechts; nur echte Klassen, keine Platzhalter
      const layout = document.createElement('div');
      layout.className = 'cls-layout';
      const list = document.createElement('div');
      list.className = 'cls-list';
      list.setAttribute('role', 'tablist');
      container.parentNode.insertBefore(layout, container);
      layout.append(list, container);
      this.cards = [];
      this.rows = [];
      const maxima = STAT_ROWS.map((row) => Math.max(...defs.map(row.value)));

      for (const def of defs) {
        const card = document.createElement('div');
        card.className = 'class-card';
        card.style.setProperty('--class-color', def.colors.trim);
        const menuColor = (G.menuArt && G.menuArt.classColors[def.id]) || def.colors.trim; // Menüfarbe passend zur Figur (js/data/menuArt.js)
        card.style.setProperty('--cls', menuColor);

        const preview = document.createElement('canvas');
        preview.className = 'class-preview';
        // 0.7 M3: groß gezeigt (bis 300 px) – darum in 6-facher Auflösung gezeichnet, gleiche Lage wie bisher
        preview.width = 480;
        preview.height = 360;
        const pctx = preview.getContext('2d');
        pctx.scale(6, 6);
        // Geistfüchsin: Schweife fächern sich nach hinten (unten links) auf → etwas kleiner und weiter rechts oben
        if (def.tails) G.classVisuals.draw(pctx, def, 46, 25, 12, -0.5, -0.5, -1);
        else if (def.faith) G.classVisuals.draw(pctx, def, 41, 30, 11, -0.5, -0.5, -1); // Paladin: Flügel, Schild und Waffe reichen bis 2,3 × Radius (0.9 P4)
        else G.classVisuals.draw(pctx, def, 30, 32, 16, -0.5, -0.5, -1);

        const title = document.createElement('h2');
        title.textContent = def.name;

        const desc = document.createElement('p');
        desc.className = 'muted';
        desc.textContent = def.description;

        const traits = document.createElement('ul');
        traits.className = 'class-traits';
        for (const trait of def.traits) {
          const li = document.createElement('li');
          li.textContent = trait;
          traits.appendChild(li);
        }

        const stats = document.createElement('div');
        stats.className = 'class-stats';
        STAT_ROWS.forEach((row, i) => {
          const v = row.value(def);
          const label = document.createElement('span');
          label.textContent = row.label();
          const track = document.createElement('span');
          track.className = 'stat-track';
          const fill = document.createElement('span');
          fill.className = 'stat-fill';
          fill.style.width = `${Math.round((v / maxima[i]) * 100)}%`;
          track.appendChild(fill);
          const num = document.createElement('span');
          num.className = 'stat-num';
          num.textContent = row.format(v);
          stats.append(label, track, num);
        });

        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = G.t('classSelect.choose', { name: def.name });
        button.className = 'm-btn-go';
        button.id = 'class-choose-' + def.id;
        button.addEventListener('click', () => this.onSelect(def.id));

        card.append(preview, title, desc, traits, stats, button);
        container.appendChild(card);

        // Zeile der Liste: Figur (Kopie der Vorschau), Name, erstes Merkmal; wählt nur aus, übernommen wird mit dem grünen Knopf
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'cls-row';
        row.setAttribute('role', 'tab');
        row.style.setProperty('--cls', menuColor);
        row.dataset.navRight = button.id; // Steuerkreuz rechts: zum Knopf der gezeigten Klasse (sonst lägen die Fußzeilen-Links näher)
        const mini = document.createElement('canvas');
        mini.width = 112;
        mini.height = 84;
        mini.getContext('2d').drawImage(preview, 0, 0, 112, 84);
        const info = document.createElement('span');
        const nm = document.createElement('strong');
        nm.textContent = def.name;
        const tr = document.createElement('small');
        tr.textContent = def.traits[0] || '';
        info.append(nm, tr);
        row.append(mini, info);
        const index = this.cards.length;
        row.addEventListener('click', () => this.select(index));
        row.addEventListener('focus', () => this.select(index)); // Steuerkreuz/Tab zeigt die Klasse gleich groß
        list.appendChild(row);
        this.cards.push(card);
        this.rows.push(row);
      }
      this.select(0);
    }

    // Gewählte Klasse groß zeigen (nur Anzeige; der Knopf „… wählen“ übernimmt wie bisher)
    select(i) {
      this.cards.forEach((c, k) => c.classList.toggle('sel', k === i));
      this.rows.forEach((r, k) => {
        r.classList.toggle('sel', k === i);
        r.setAttribute('aria-selected', String(k === i));
      });
    }

    open() {
      this.root.classList.remove('hidden');
    }

    close() {
      this.root.classList.add('hidden');
    }
  }

  G.ClassSelect = ClassSelect;
})();
