// Einmaliger Hinweis nach der Umstellung auf ultimative Fähigkeiten (Spielstände von vor 0.4).
// Der Merker (skillTree.notice) kommt aus der Migration 14 → 15 und wird erst nach Bestätigung gelöscht.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Text passend zum Stand: was sich ändert, was frei ist, wie man an die Ultimative kommt
  function noticeText(notice, skillTree, talents) {
    const lines = [G.t('toast.migrated')]; // steht hier statt als Meldung, damit nichts verdeckt wird
    const def = skillTree.ultimateDef();
    if (notice.ultimate && def) {
      lines.push(G.t('notice.ultimate', { name: def.name, how: G.controlText.ultimateHow() }));
      if (!skillTree.ultimate()) lines.push(stateText(def, talents));
    }
    const pages = talents.pages();
    const freed = notice.soulBlade.map((n, i) => (n > 0 && pages[i] ? G.t('notice.pagePoints', { page: pages[i].name, count: n }) : '')).filter(Boolean);
    if (freed.length) lines.push(G.t('notice.soulBlade', { pages: freed.join(', ') }));
    return lines.join('\n\n');
  }

  function stateText(def, talents) {
    const last = talents.data.tiers.length - 1;
    const need = talents.data.tiers[last].requires + 1;
    const total = talents.totalPoints();
    if (total < need) return G.t('notice.missing', { count: need - total, need, per: talents.data.points.perLevels });
    const trees = talents.trees();
    if (trees.some((t) => talents.tierPoints(t, last) > 0)) return G.t('notice.keystone', { name: def.name });
    if (trees.some((t) => t.tiers[last].some((x) => x.ultimate && x.grants && talents.canAdd(x.id)))) return G.t('notice.ready', { name: def.name });
    // Freie Punkte reichen in einem Baum schon bis Ebene 6 (z. B. nach der Seelenklinge-Rückgabe)
    const free = talents.availablePoints();
    const near = trees.reduce((a, b) => (talents.treePoints(b) > talents.treePoints(a) ? b : a), trees[0]);
    if (near && talents.treePoints(near) + free >= need) return G.t('notice.place', { name: def.name, tree: near.name });
    return G.t('notice.redistribute', { need });
  }

  class UltimateNotice {
    constructor({ skillTree, talents, skillMenu, loop, input, canShow, onConfirmed }) {
      this.skillTree = skillTree;
      this.talents = talents;
      this.skillMenu = skillMenu;
      this.loop = loop;
      this.input = input;
      this.canShow = canShow;
      this.onConfirmed = onConfirmed;
      this._run = 0; // Nummer des zuletzt gezeigten Hinweises
    }

    async showIfPending() {
      const notice = this.skillTree.notice;
      if (!notice || G.confirmDialog.isOpen() || !this.canShow()) return;
      const text = noticeText(notice, this.skillTree, this.talents);
      const run = ++this._run;
      this.input.clear();
      this.loop.setPaused(true, 'notice');
      const ok = await G.confirmDialog({
        title: G.t('notice.title'), text, danger: false,
        confirmLabel: G.t('notice.openTalents'), cancelLabel: G.t('notice.later'),
      });
      if (run !== this._run) return; // schon der nächste Hinweis offen (anderer Stand geladen): dessen Pause gilt weiter
      this.loop.setPaused(false, 'notice');
      // null = von einer anderen Abfrage verdrängt: Hinweis bleibt offen (nächster Start)
      if (ok === null) return;
      // inzwischen anderer Stand geladen: dessen Hinweis zeigen, falls er einen hat
      if (this.skillTree.notice !== notice) return this.showIfPending();
      this.skillTree.notice = null;
      this.onConfirmed();
      if (ok) this.skillMenu.open('talents');
    }
  }

  G.UltimateNotice = UltimateNotice;
  G.ultimateNoticeText = noticeText;
})();
