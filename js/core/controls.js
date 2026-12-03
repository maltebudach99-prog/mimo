// Belegung der Aktionen: Standard aus js/data/controls.js plus eigene Änderungen des Spielers (Einstellung „bindings“).
// Alle Abfragen im Spiel laufen über Aktionen: G.controls.matches(e, 'menuSkills'), nie über feste Tasten.
//   bindings = { keys: { aktion: [codes] }, pad: { aktion: [knöpfe] } }, enthält nur Abweichungen vom Standard
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DEVICES = ['keys', 'pad'];
  const MAX_INPUTS = 4; // je Aktion und Gerät

  const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

  class Controls {
    constructor(data) {
      this.data = data;
      this.active = { keys: {}, pad: {} };
      this.setBindings(null);
    }

    _valid(device, input) {
      if (typeof input !== 'string') return false;
      return device === 'pad' ? Object.prototype.hasOwnProperty.call(this.data.padButtons, input) : /^[A-Za-z0-9]{2,24}$/.test(input);
    }

    // Gespeicherte Belegung prüfen: Unbekanntes, fest belegte Aktionen und Standardwerte fallen weg. Widerspricht sich danach
    // etwas im selben Bereich, gilt für dieses Gerät der Standard.
    normalize(raw) {
      const out = {};
      for (const device of DEVICES) {
        const src = isObject(raw) && isObject(raw[device]) ? raw[device] : {};
        const clean = {};
        for (const id of Object.keys(this.data.actions)) {
          const def = this.data.actions[id];
          if (def.fixed || !Object.prototype.hasOwnProperty.call(src, id) || !Array.isArray(src[id])) continue;
          const list = [...new Set(src[id])];
          if (list.length > MAX_INPUTS || !list.every((x) => this._valid(device, x))) continue;
          if (list.join() !== def[device].join()) clean[id] = list;
        }
        if (Object.keys(clean).length && !this.conflicts(device, clean).length) out[device] = clean;
      }
      return out;
    }

    // Doppelt belegte Eingaben im selben Bereich: [{ input, actions: [a, b] }]
    conflicts(device, changes) {
      const acts = this.data.actions;
      const ids = Object.keys(acts);
      const list = (id) => (changes && changes[id]) || acts[id][device];
      const out = [];
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const a = acts[ids[i]];
          const b = acts[ids[j]];
          if (a.context !== b.context && a.context !== 'global' && b.context !== 'global') continue;
          if (a.fixed && b.fixed) continue; // feste Aktionen sind aufeinander abgestimmt (Enter in Menü und Textfeld)
          for (const input of list(ids[i])) if (list(ids[j]).includes(input)) out.push({ input, actions: [ids[i], ids[j]] });
        }
      }
      return out;
    }

    setBindings(raw) {
      this.bindings = this.normalize(raw);
      for (const device of DEVICES) {
        const changes = this.bindings[device] || {};
        for (const id of Object.keys(this.data.actions)) this.active[device][id] = changes[id] || this.data.actions[id][device];
      }
    }

    keys(action) {
      return this.active.keys[action];
    }

    pad(action) {
      return this.active.pad[action];
    }

    // Tastaturereignis gehört zu dieser Aktion?
    matches(e, action) {
      return this.active.keys[action].includes(e.code);
    }

    // Erste passende Aktion aus einer Liste (-1 = keine)
    indexOf(e, list) {
      for (let i = 0; i < list.length; i++) if (this.matches(e, list[i])) return i;
      return -1;
    }

    // Gehaltene Taste? down = Menge der gedrückten Codes (input.down)
    isHeld(down, action) {
      const list = this.active.keys[action];
      for (let i = 0; i < list.length; i++) if (down.has(list[i])) return true;
      return false;
    }
  }

  G.Controls = Controls;
  G.controls = new Controls(G.controlData);
})();
