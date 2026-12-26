// Monstergruppen anzeigen (0.8 W1): Zählung je Welt bzw. Turmbereich und HTML-Bausteine (Symbol + Name als Text).
// Daten: js/data/enemyGroups.js (Reihenfolge, Farben, Symbol-Ids), Gruppe je Gegner: G.enemies[id].group.
// Nur bei Ereignissen (Menü öffnen/wechseln), nie im Game Loop. Im Kampf gibt es keine Symbole über Gegnern.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const data = () => G.enemyGroupData;
  // Gruppe eines Gegnertyps (Objekte haben keine)
  function of(id) {
    const d = G.enemies[id];
    return d && !d.prop ? d.group || null : null;
  }
  // Namen als feste Schlüssel (i18n-Prüfung: nur Text-Schlüssel); dieselben Schlüssel stehen als nameKey/hintKey in enemyGroups.js
  const NAMES = { undead: () => G.t('group.undead'), shadow: () => G.t('group.shadow'), beast: () => G.t('group.beast'),
    humanoid: () => G.t('group.humanoid'), elemental: () => G.t('group.elemental'), cosmic: () => G.t('group.cosmic') };
  function name(gid) { return NAMES[gid](); }

  // Gegnerarten einer Welt: Auswahl, Mini-Bosse, Boss
  function worldIds(w) { return [].concat(w.enemies || [], w.minibosses || [], w.boss ? [w.boss] : []); }
  // Gegnerarten eines Turmbereichs: Liste, Eliten, Mini-Boss, Bereichs-Boss (je 7 Einträge)
  function zoneIds(z) {
    return [].concat((z.roster || []).map((r) => r.id), z.elites || [], z.mini ? [z.mini.id] : [], z.boss ? [z.boss.id] : []);
  }

  // Anzahl der Arten je Gruppe (jede Art einmal), in fester Reihenfolge
  function count(ids) {
    const seen = new Set(), n = {};
    for (const id of ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      const g = of(id);
      if (g) n[g] = (n[g] || 0) + 1;
    }
    return data().order.filter((g) => n[g]).map((g) => ({ id: g, n: n[g] }));
  }

  // „Häufige Gruppen“: bis zu max Gruppen mit mindestens min Arten, die meisten zuerst, bei Gleichstand feste Reihenfolge
  function common(ids, max = 3, min = 2) {
    const order = data().order;
    const list = count(ids).sort((a, b) => b.n - a.n || order.indexOf(a.id) - order.indexOf(b.id));
    const hit = list.filter((x) => x.n >= min);
    return (hit.length ? hit : list.slice(0, 1)).slice(0, max);
  }

  // Symbol + Name (+ Anzahl, + „vor allem im Turm“ bei Turm-Gruppen, wenn hint)
  function badge(gid, opts = {}) {
    const g = data().groups[gid];
    const size = opts.size || 18;
    const hint = opts.hint && g.towerOnly && g.hintKey ? ` <small class="grp-hint">(${esc(G.t('group.cosmicHint'))})</small>` : '';
    const num = opts.n ? ` <small class="grp-n">· ${opts.n}</small>` : '';
    // Symbol, Name und Anzahl bleiben zusammen; nur der Zusatz (vor allem im Turm) darf auf schmalen Bildschirmen umbrechen
    return `<span class="grp grp-${gid}"><span class="grp-main">${G.icons ? G.icons.html(g.icon, size, g.color, null, 'grp-icon') : ''}<span class="grp-name">${esc(name(gid))}</span>${num}</span>${hint}</span>`;
  }

  G.groupInfo = Object.freeze({ of, name, worldIds, zoneIds, count, common, badge });
})();
