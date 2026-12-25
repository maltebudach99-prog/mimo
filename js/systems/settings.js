// Einstellungen: Lautstärke, Effektqualität, Schadenszahlen, Bildschirmwackeln, Steuerung.
// Werden gespeichert und überstehen "Spielstand zurücksetzen" (reset() behält die Werte).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class SettingsSystem {
    constructor({ data }) {
      this.data = data;
      this.values = Object.assign({}, data.settingsDefaults);
      this.listeners = [];
    }

    // Absichtlich ohne Wirkung: Einstellungen gehören dem Gerät, nicht dem Spielstand
    reset() {}

    get(key) {
      return this.values[key];
    }

    set(key, value) {
      const def = this.data.settingsDefaults;
      if (!(key in def)) return false;
      let v = value;
      if (typeof def[key] === 'number') v = Math.max(0, Math.min(1, Number(value) || 0));
      else if (typeof def[key] === 'boolean') v = !!value;
      else if (key === 'bindings') v = G.controls.normalize(value); // immer ein neues, geprüftes Objekt
      else if (key === 'quality' && !this.data.quality[value]) return false;
      else if (key === 'updateMode' && !(this.data.updateModes || []).includes(value)) return false;
      else if (key === 'crosshairColor' && !(this.data.crosshair && this.data.crosshair.colors[value])) return false;
      else if (key === 'crosshairSize' && !(this.data.crosshair && this.data.crosshair.sizes[value])) return false;
      else if (key === 'hudScale' && !(this.data.hudLook && this.data.hudLook.scales.includes(value))) return false;
      else if (key === 'hudMargin' && !(this.data.hudLook && this.data.hudLook.margins.includes(value))) return false;
      else if (key === 'questHud' && !(this.data.hudLook && this.data.hudLook.quests.includes(value))) return false;
      this.values[key] = v;
      for (const fn of this.listeners) fn(key, v);
      return true;
    }

    // Updates der Desktop-Version in drei Stufen (seit 0.6): 'off' | 'notice' | 'download', abgeleitet aus autoUpdate + updateMode
    updateLevel() {
      if (!this.values.autoUpdate) return 'off';
      return this.values.updateMode === 'download' ? 'download' : 'notice';
    }

    // Bewusste Wahl in den Einstellungen; „Updates laden“ zählt als Zustimmung (die einmalige Frage entfällt)
    setUpdateLevel(level) {
      if (level === 'off') return this.set('autoUpdate', false);
      if (level !== 'notice' && level !== 'download') return false;
      this.set('updateMode', level);
      if (level === 'download') this.set('updateAsked', true);
      return this.set('autoUpdate', true);
    }

    onChange(fn) {
      this.listeners.push(fn);
    }

    qualityPreset() {
      return this.data.quality[this.values.quality] || this.data.quality.high;
    }

    serialize() {
      return Object.assign({}, this.values);
    }

    deserialize(d) {
      const def = this.data.settingsDefaults;
      for (const key of Object.keys(def)) {
        if (d[key] === undefined) continue;
        if (typeof def[key] === typeof d[key]) this.set(key, d[key]);
      }
    }

    // Gerätestand (für alle Plätze): gewinnt gegen die Kopie im Spielstand; adopt = Import auf einem neuen Gerät
    serializeGlobal() {
      return this.serialize();
    }

    applyGlobal(d, { adopt }) {
      if (d && !adopt) this.deserialize(d);
    }
  }

  G.SettingsSystem = SettingsSystem;
})();
