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
      this.device = 'keys';  // zuletzt benutztes Gerät: 'keys' (Tastatur/Maus) | 'pad' | 'touch'
      this.padType = 'xbox'; // 'xbox' | 'playstation' (nur Anzeige)
      this.listeners = [];   // bei Wechsel von Gerät oder Belegung
      this.capture = null;   // fn(gerät, eingabe): nächste Eingabe geht nur hierhin (js/ui/bindingsView.js)
      this.setBindings(null);
    }

    onChange(fn) {
      this.listeners.push(fn);
    }

    _notify() {
      for (const fn of this.listeners) fn();
    }

    setDevice(device, padType = this.padType) {
      if (device === this.device && padType === this.padType) return;
      this.device = device;
      this.padType = padType;
      document.body.dataset.device = device;
      this._notify();
    }

    // Gerät an der letzten Eingabe erkennen (der Controller meldet sich selbst, js/core/gamepad.js). Einmal beim Start.
    watchInput() {
      document.body.dataset.device = this.device;
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) this.setDevice('touch');
      const opt = { capture: true, passive: true };
      let x = null;
      let y = null;
      window.addEventListener('pointerdown', (e) => this.setDevice(e.pointerType === 'mouse' ? 'keys' : 'touch'), opt);
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        // Browser melden auch ohne Bewegung „pointermove“ (z. B. wenn ein Menü schließt)
        if (x !== null && Math.abs(e.screenX - x) + Math.abs(e.screenY - y) > 2) this.setDevice('keys');
        x = e.screenX;
        y = e.screenY;
      }, opt);
      window.addEventListener('keydown', (e) => {
        const typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
        if (e.code && !(typing && this.device === 'touch')) this.setDevice('keys'); // nicht bei der Bildschirmtastatur des Handys
        if (!this.capture) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat && e.code) this.capture('keys', e.code);
      }, true);
    }

    // Bereich, in dem eine Aktion auf diesem Gerät gilt
    contextOf(device, id) {
      const a = this.data.actions[id];
      return (device === 'pad' && a.padContext) || a.context;
    }

    _valid(device, input) {
      if (typeof input !== 'string') return false;
      return device === 'pad' ? Object.prototype.hasOwnProperty.call(this.data.padButtons, input) : /^[A-Za-z0-9]{2,24}$/.test(input);
    }

    // Gespeicherte Belegung prüfen: Unbekanntes, fest belegte Aktionen und Standardwerte fallen weg. Widerspricht sich danach
    // etwas im selben Bereich, gilt für dieses Gerät der Standard.
    // Neue Aktionen (added, 0.9: classPower) fehlen in alten Belegungen: Ihre Standard-Eingaben, die eine gespeicherte Aktion im
    // selben Bereich schon nutzt, fallen weg (die Aktion bleibt dann dort unbelegt), statt die ganze Belegung zu verwerfen.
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
        for (const id of Object.keys(this.data.actions)) {
          const def = this.data.actions[id];
          if (!def.added || def.fixed || Object.prototype.hasOwnProperty.call(src, id) || !Object.keys(clean).length) continue;
          const ctx = this.contextOf(device, id);
          const taken = (input) => Object.keys(clean).some((other) => {
            const c = this.contextOf(device, other);
            return (c === ctx || c === 'global' || ctx === 'global') && clean[other].includes(input);
          });
          if (def[device].some(taken)) clean[id] = def[device].filter((x) => !taken(x));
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
          const ca = this.contextOf(device, ids[i]);
          const cb = this.contextOf(device, ids[j]);
          if (ca !== cb && ca !== 'global' && cb !== 'global') continue;
          if (a.fixed && b.fixed) continue; // feste Aktionen sind aufeinander abgestimmt (Enter in Menü und Textfeld)
          for (const input of list(ids[i])) if (list(ids[j]).includes(input)) out.push({ input, actions: [ids[i], ids[j]] });
        }
      }
      return out;
    }

    // Neue Belegung planen, ohne etwas zu ändern: input (null = leeren) auf Feld index der Aktion.
    //   lists = alle Listen des Geräts danach, moved = [{ action, input }] verlieren die Eingabe und bekommen dafür die alte
    //   (input null = nichts), blocked = fest belegt, vom Browser gebraucht oder eine Pflichtaktion würde leer
    planBinding(device, action, index, input) {
      const acts = this.data.actions;
      const lists = {};
      for (const id of Object.keys(acts)) lists[id] = this.active[device][id].slice();
      const list = lists[action];
      const old = list[index];
      const moved = [];
      const blocked = { lists: null, moved, blocked: true };
      const twin = input === null ? -1 : list.indexOf(input);
      if (input === null) list.splice(index, 1);
      else if (device === 'keys' && this.data.reservedKeys.includes(input) || !this._valid(device, input)) return blocked;
      else if (twin >= 0) { // steht schon im anderen Feld derselben Aktion: Plätze tauschen
        if (old !== undefined) [list[index], list[twin]] = [input, old];
      } else {
        list[Math.min(index, list.length)] = input;
        for (const c of this.conflicts(device, lists)) {
          const other = c.actions[0] === action ? c.actions[1] : c.actions[0];
          if (acts[other].fixed) return blocked;
          const l = lists[other];
          l.splice(l.indexOf(input), 1);
          let gets = null;
          if (old !== undefined && !moved.some((m) => m.input)) {
            l.push(old);
            if (this.conflicts(device, lists).some((x) => x.input === old)) l.pop();
            else gets = old;
          }
          moved.push({ action: other, input: gets });
        }
      }
      if (Object.keys(acts).some((id) => acts[id].required && device === 'pad' && !lists[id].length)) return blocked;
      return { lists, moved, blocked: false };
    }

    setBindings(raw) {
      const before = JSON.stringify(this.bindings);
      this.bindings = this.normalize(raw);
      for (const device of DEVICES) {
        const changes = this.bindings[device] || {};
        for (const id of Object.keys(this.data.actions)) this.active[device][id] = changes[id] || this.data.actions[id][device];
      }
      if (before !== JSON.stringify(this.bindings)) this._notify();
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
