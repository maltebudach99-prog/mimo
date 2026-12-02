// Gemeinsamer Schutz für Testseiten, die das echte Spiel im iframe laden (gleicher localStorage wie das Spiel bei file://):
// isolate() merkt sich ALLE Spielstand-Schlüssel dieses Browsers und räumt sie weg, restore() legt sie zurück.
(function () {
  'use strict';
  const PREFIX = 'magierballerung.';
  const current = () => Object.keys(localStorage).filter((k) => k.startsWith(PREFIX));
  let saved = null;
  window.SaveKeys = {
    isolate() {
      saved = {};
      for (const k of current()) saved[k] = localStorage.getItem(k);
      this.clear();
    },
    clear() {
      for (const k of current()) localStorage.removeItem(k);
    },
    restore() {
      this.clear();
      for (const k of Object.keys(saved)) localStorage.setItem(k, saved[k]);
    },
    // null = alles wie vorher, sonst der abweichende Schlüssel
    difference() {
      const keys = new Set([...current(), ...Object.keys(saved)]);
      for (const k of keys) if (localStorage.getItem(k) !== (k in saved ? saved[k] : null)) return k;
      return null;
    },
  };
})();