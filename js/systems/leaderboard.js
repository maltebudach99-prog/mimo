// Lokale Rangliste: ein Eintrag pro Durchlauf (vom Klassenstart bis zum Zurücksetzen).
// Bleibt beim Zurücksetzen des Spielstands erhalten – dafür ist sie da. Gilt für alle Spielstand-Plätze (Gerätestand);
// ein laufender Eintrag trägt seinen Platz (slot 1–3), beendete haben slot null.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const MAX_STORED = 50;
  const keyOf = (r) => `${r.classId}|${r.date}`; // erkennt denselben Durchlauf in Gerätestand, Plätzen und Importen

  class Leaderboard {
    constructor({ size }) {
      this.size = size || 10;
      this.runs = [];
      this.nextId = 1;
      this.currentRunId = null;
      this.slot = 1; // aktiver Platz (applyGlobal)
    }

    // Beim Zurücksetzen nur den laufenden Durchlauf beenden, Einträge behalten
    reset() {
      this._endCurrent();
    }

    _endCurrent() {
      const run = this.current();
      if (run) run.slot = null;
      this.currentRunId = null;
    }

    current() {
      return this.runs.find((r) => r.id === this.currentRunId) || null;
    }

    startRun(classId, date, prestige) {
      this._endCurrent();
      const run = { id: this.nextId++, classId, wave: 1, level: 1, date: (date || new Date()).toISOString(), title: null, world: null, prestige: prestige || 0, slot: this.slot };
      this.runs.push(run);
      this.currentRunId = run.id;
      this._trim();
      return run;
    }

    // Fortschritt des laufenden Durchlaufs (nur Bestwerte)
    update(wave, level, title, worldId) {
      const run = this.current();
      if (!run) return;
      if (wave > run.wave || (wave === run.wave && !run.world)) {
        run.wave = wave;
        if (worldId) run.world = worldId; // Welt, in der die beste Welle erreicht wurde
      }
      if (level > run.level) run.level = level;
      if (title !== undefined) run.title = title;
    }

    sorted() {
      return this.runs.slice().sort((a, b) => b.wave - a.wave || b.level - a.level || a.date.localeCompare(b.date));
    }

    top() {
      return this.sorted().slice(0, this.size);
    }

    rankOf(runId) {
      return this.sorted().findIndex((r) => r.id === runId) + 1;
    }

    _trim() {
      if (this.runs.length <= MAX_STORED) return;
      const keep = new Set(this.sorted().slice(0, MAX_STORED - 1).map((r) => r.id));
      if (this.currentRunId) keep.add(this.currentRunId);
      for (const r of this.runs) if (r.slot) keep.add(r.id); // laufende Durchläufe der anderen Plätze
      this.runs = this.runs.filter((r) => keep.has(r.id));
    }

    serialize() {
      return { runs: this.runs.map((r) => Object.assign({}, r)), nextId: this.nextId, currentRunId: this.currentRunId };
    }

    deserialize(d) {
      this.runs = [];
      if (Array.isArray(d.runs)) {
        for (const r of d.runs) {
          if (!r || !Number.isInteger(r.id) || !G.classes[r.classId] || typeof r.date !== 'string') continue;
          this.runs.push({
            id: r.id,
            classId: r.classId,
            wave: Number.isInteger(r.wave) && r.wave > 0 ? r.wave : 1,
            level: Number.isInteger(r.level) && r.level > 0 ? r.level : 1,
            date: r.date,
            title: typeof r.title === 'string' ? r.title : null,
            world: typeof r.world === 'string' && (!G.worldData || G.worldData.byId[r.world]) ? r.world : null,
            prestige: Number.isInteger(r.prestige) && r.prestige > 0 ? r.prestige : 0,
            slot: Number.isInteger(r.slot) && r.slot >= 1 ? r.slot : null,
          });
        }
      }
      const maxId = this.runs.reduce((m, r) => Math.max(m, r.id), 0);
      this.nextId = Math.max(Number.isInteger(d.nextId) ? d.nextId : 1, maxId + 1);
      this.currentRunId = this.runs.some((r) => r.id === d.currentRunId) ? d.currentRunId : null;
      this._trim();
    }

    // ---------- Gerätestand (für alle Plätze) ----------

    serializeGlobal() {
      const { runs, nextId } = this.serialize();
      return { runs, nextId };
    }

    // Einträge des geladenen Spielstands mit denen des Geräts zusammenführen. Das Gerät ist maßgeblich; aus dem Spielstand
    // kommen nur unbekannte Einträge und höhere Bestwerte dazu.
    applyGlobal(d, { slot }) {
      this.slot = slot || 1;
      const own = this.runs;
      const current = this.current();
      this.deserialize(d || {});
      const known = new Map(this.runs.map((r) => [keyOf(r), r]));
      const ids = new Set(this.runs.map((r) => r.id));
      let mine = null;
      for (const r of own) {
        let run = known.get(keyOf(r));
        if (!run) {
          run = Object.assign({}, r, { slot: null });
          if (ids.has(run.id)) run.id = this.nextId;
          this.nextId = Math.max(this.nextId, run.id + 1);
          ids.add(run.id);
          known.set(keyOf(run), run);
          this.runs.push(run);
        } else {
          if (r.wave > run.wave) {
            run.wave = r.wave;
            run.world = r.world;
          }
          if (r.level > run.level) run.level = r.level;
        }
        if (r === current) mine = run;
      }
      for (const r of this.runs) if (r.slot === this.slot && r !== mine) r.slot = null;
      // Derselbe Durchlauf läuft schon in einem anderen Platz (kopierter/importierter Stand): hier beginnt ein eigener Eintrag
      if (mine && mine.slot && mine.slot !== this.slot) mine = null;
      if (mine) mine.slot = this.slot;
      this.currentRunId = mine ? mine.id : null;
      this._trim();
    }
  }

  G.Leaderboard = Leaderboard;
})();
