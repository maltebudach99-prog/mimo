// Runensteine (0.10, Plan Abschnitt 4 und 5): bisher nur der Speicher-Slice 'runen' – Vorrat ohne Oberfläche und ohne Wirkung
// (Sockel, Verbessern und Anzeige kommen in D7). Form: { vorrat: [{ id, art, seltenheit, stufe, xp }] }.
// Schutz: Nie einen Stein still verwerfen (auch Legendär/MIMO nie automatisch). deserialize repariert kaputte Felder und behält
// unbekannte Arten/Seltenheiten unverändert; nur Einträge, die gar kein Objekt sind, fallen weg.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class RuneStore {
    constructor() {
      this.reset();
    }

    reset() {
      this.vorrat = [];
    }

    serialize() {
      return { vorrat: this.vorrat.map((r) => Object.assign({}, r)) };
    }

    deserialize(d) {
      this.reset();
      if (!d || typeof d !== 'object' || !Array.isArray(d.vorrat)) return;
      let n = 0;
      for (const r of d.vorrat) {
        if (!r || typeof r !== 'object' || Array.isArray(r)) continue;
        const stone = Object.assign({}, r);
        if (typeof stone.id !== 'string' || !stone.id) stone.id = 'rune-' + Date.now().toString(36) + '-' + (n++);
        if (!Number.isInteger(stone.stufe) || stone.stufe < 1) stone.stufe = 1;
        if (!Number.isFinite(stone.xp) || stone.xp < 0) stone.xp = 0;
        this.vorrat.push(stone);
      }
    }
  }

  G.RuneStore = RuneStore;
})();
