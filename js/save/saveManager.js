// Zentrales Speichersystem.
//
// Jedes Spielsystem meldet sich mit einem eindeutigen Schlüssel an:
//   saveManager.register('player', {
//     serialize()      { return { x, y }; },   // aktuellen Zustand als reines Datenobjekt liefern
//     deserialize(d)   { ... },                // Zustand aus gespeicherten Daten wiederherstellen
//     reset()          { ... },                // Neuer Spielstand / Daten fehlen
//   });
//
// Format im localStorage:
//   { game: 'magierballerung', version: 1, savedAt: '2026-…', data: { player: {...}, ... } }
//
// Plätze (ab 0.4, js/save/slots.js): Ohne aktiven Platz (storageKey null, Titelbildschirm) wird nichts geschrieben;
// openSlot() legt genau einen Platz fest. Neuere oder unlesbare Stände sperren den Platz (locked): Geschrieben wird erst
// nach bewusster Wahl (Import, Sicherung, Zurücksetzen).
// Gerätestand (globalKey): Systeme mit serializeGlobal()/applyGlobal(daten, { slot, adopt }) teilen Werte zwischen den
// Plätzen (Einstellungen, Rangliste, gesehene Patchnotes). Sie stehen zusätzlich in jedem Spielstand.
//
// Export (ab 0.3, Datei „.mbsave“ und kopierbarer Text – gleicher Inhalt, taugt später als Steam-Cloud-Datei):
//   'MBSAVE2:' + Base64(JSON { game, format: 2, gameVersion, savedAt, summary, checksum, save })
//   save = Spielstand wie oben, checksum = FNV-1a (32 Bit, hex) über JSON.stringify(save) – erkennt beschädigte
//   oder von Hand veränderte Dateien. Ältere Exporte ('MAGIERBALLERUNG-SAVE:' + Base64, reines JSON) bleiben lesbar.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const EXPORT_PREFIX = 'MAGIERBALLERUNG-SAVE:'; // bis 0.2 (wird weiter gelesen)
  const MBSAVE_PREFIX = 'MBSAVE2:';               // ab 0.3
  const FILE_EXTENSION = '.mbsave';
  const GLOBAL_FORMAT = 1;                        // Gerätestand (globalKey)

  class SaveError extends Error {
    constructor(message) {
      super(message);
      this.name = 'SaveError';
    }
  }

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  // ---------- Reine Hilfsfunktionen (ohne Seiteneffekte, testbar) ----------

  function validateSave(save, gameId) {
    if (!isPlainObject(save)) throw new SaveError(G.t('saveError.notObject'));
    if (save.game !== gameId) throw new SaveError(G.t('saveError.wrongGame'));
    if (!Number.isInteger(save.version) || save.version < 1) {
      throw new SaveError(G.t('saveError.noVersion'));
    }
    if (!isPlainObject(save.data)) throw new SaveError(G.t('saveError.noData'));
  }

  // Bringt einen Spielstand Schritt für Schritt auf targetVersion. Das Original bleibt unverändert.
  function migrateSave(save, targetVersion, steps) {
    const fromVersion = save.version;
    if (fromVersion > targetVersion) {
      throw new SaveError(
        G.t('saveError.newerVersion', { from: fromVersion, to: targetVersion })
      );
    }
    let current = JSON.parse(JSON.stringify(save));
    let version = fromVersion;
    while (version < targetVersion) {
      const step = steps[version];
      if (typeof step !== 'function') {
        throw new SaveError(G.t('saveError.noMigration', { from: version, to: version + 1 }));
      }
      const next = step(current);
      if (!isPlainObject(next) || !isPlainObject(next.data)) {
        throw new SaveError(G.t('saveError.migrationFailed', { from: version, to: version + 1 }));
      }
      version += 1;
      next.version = version;
      current = next;
    }
    return { save: current, fromVersion, migrated: version !== fromVersion };
  }

  // Format eines gespeicherten Rohtexts: lesbarer Spielstand (auch aus einer neueren Version) → version, sonst -1.
  // Grundlage des Schutzes zwei Linien (≤ 19 = 0.5.1, höheres Format nie still ersetzen) – nur hier definiert.
  function versionOf(raw, gameId) {
    if (raw == null) return -1;
    try {
      const s = JSON.parse(raw);
      validateSave(s, gameId);
      return s.version;
    } catch (err) {
      return -1;
    }
  }

  // Gültiger Spielstand aus einer neueren Spielversion?
  function isNewerSave(save, gameId, version) {
    return isPlainObject(save) && save.game === gameId && Number.isInteger(save.version) && save.version > version;
  }

  // Prüfsumme FNV-1a (32 Bit) als 8-stellige Hexzahl
  function checksum(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  }

  // Exporthülle (Format 2) um einen Spielstand
  function buildEnvelope(save, gameVersion, summary) {
    return { game: save.game, format: 2, gameVersion: gameVersion || null, savedAt: save.savedAt, summary: summary || null, checksum: checksum(JSON.stringify(save)), save };
  }

  // Hülle prüfen (Format, Prüfsumme) und den Spielstand darin zurückgeben
  function openEnvelope(env) {
    if (!isPlainObject(env) || env.format !== 2 || !isPlainObject(env.save)) throw new SaveError(G.t('saveError.unknownFormat'));
    if (typeof env.checksum !== 'string' || env.checksum !== checksum(JSON.stringify(env.save))) throw new SaveError(G.t('saveError.checksum'));
    return env.save;
  }

  // Liest Text aus Export-Code (Format 2 „MBSAVE2:“, alter Code „MAGIERBALLERUNG-SAVE:“) oder reinem JSON.
  function parseSaveText(text) {
    const trimmed = String(text == null ? '' : text).trim();
    if (!trimmed) throw new SaveError(G.t('saveError.empty'));

    let json;
    if (trimmed.startsWith(MBSAVE_PREFIX)) {
      let env;
      try {
        env = JSON.parse(G.base64.decode(trimmed.slice(MBSAVE_PREFIX.length)));
      } catch (err) {
        throw new SaveError(G.t('saveError.corruptCode'));
      }
      return openEnvelope(env);
    }
    if (trimmed.startsWith(EXPORT_PREFIX)) {
      try {
        json = G.base64.decode(trimmed.slice(EXPORT_PREFIX.length));
      } catch (err) {
        throw new SaveError(G.t('saveError.corruptCode'));
      }
    } else if (trimmed.startsWith('{')) {
      json = trimmed;
    } else {
      throw new SaveError(G.t('saveError.unknownFormat'));
    }

    let parsed;
    try {
      parsed = JSON.parse(json);
    } catch (err) {
      throw new SaveError(G.t('saveError.invalidData'));
    }
    // Hülle als reines JSON (z. B. ausgepackte .mbsave-Datei)
    return isPlainObject(parsed) && parsed.format === 2 && 'checksum' in parsed ? openEnvelope(parsed) : parsed;
  }

  function defaultStorage() {
    try {
      return window.localStorage;
    } catch (err) {
      return null;
    }
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  // ---------- SaveManager ----------

  class SaveManager {
    constructor(options) {
      this.gameId = options.gameId;
      this.storageKey = options.storageKey || null; // null = kein Platz aktiv
      this.backupKey = options.backupKey || null;
      this.slot = options.storageKey ? 1 : null;
      this.globalKey = options.globalKey || null;
      // () => true: Das Gerät hat schon einen Spielstand → Import ändert Einstellungen/gesehene Patchnotes nicht
      this.keepDevice = options.keepDevice || (() => true);
      // () => true: Es gibt Fortschritt. Ein leerer Platz wird erst dann beschrieben (bleibt sonst frei)
      this.hasProgress = options.hasProgress || (() => true);
      this.locked = null; // Meldung, wenn der Platz nicht überschrieben werden darf
      this.hold = false;  // true: Speichern ruht, bis eine Rückfrage beantwortet ist
      this._globalText = null;
      this.autosaveIntervalMs = options.autosaveIntervalMs;
      this.exportFilePrefix = options.exportFilePrefix || 'spielstand';
      this.version = options.migrations.CURRENT_VERSION;
      this.steps = options.migrations.steps;
      this.storage = options.storage !== undefined ? options.storage : defaultStorage();

      this.gameVersion = options.gameVersion || null;
      this.summarize = options.summarize || null; // (data) => { classId, level, wave, world, … } für Vorschau/Exporthülle
      this.systems = new Map();
      this.listeners = new Map();
      this.lastSavedAt = null;
      this._autosaveTimer = null;

      this._onPageHide = () => this.save('close');
      this._onVisibilityChange = () => {
        if (document.visibilityState === 'hidden') this.save('hidden');
      };
    }

    // Legt den Platz für diese Sitzung fest. Wechsel nur über Neuladen der Seite, sonst würden sich Plätze vermischen
    // (reset() von Meisterschaft, Rangliste und Einstellungen behält absichtlich Werte).
    openSlot(slot, storageKey, backupKey) {
      if (this.storageKey && this.storageKey !== storageKey) throw new Error('Es ist schon ein anderer Platz aktiv.');
      this.slot = slot;
      this.storageKey = storageKey;
      this.backupKey = backupKey;
    }

    // ----- Registrierung & Events -----

    register(key, handlers) {
      if (this.systems.has(key)) throw new Error(`Speicher-Schlüssel "${key}" ist bereits registriert.`);
      for (const fn of ['serialize', 'deserialize', 'reset']) {
        if (typeof handlers[fn] !== 'function') {
          throw new Error(`System "${key}" braucht eine Funktion "${fn}".`);
        }
      }
      this.systems.set(key, handlers);
    }

    on(eventName, callback) {
      if (!this.listeners.has(eventName)) this.listeners.set(eventName, []);
      this.listeners.get(eventName).push(callback);
    }

    _emit(eventName, payload) {
      const list = this.listeners.get(eventName);
      if (!list) return;
      for (const cb of list) cb(payload);
    }

    // ----- Speichern -----

    createSnapshot() {
      const data = {};
      for (const [key, system] of this.systems) data[key] = system.serialize();
      return { game: this.gameId, version: this.version, savedAt: new Date().toISOString(), data };
    }

    save(reason = 'manual') {
      if (!this.storageKey || this.hold) return false;
      if (this.locked) {
        // Nicht bei jedem Autosave melden, nur wenn jemand bewusst speichert oder neu beginnt
        if (reason === 'manual' || reason === 'class') this._emit('error', { action: 'save', message: this.locked });
        return false;
      }
      if (!this.storage) {
        this._emit('error', { action: 'save', message: G.t('saveError.noStorageSave') });
        return false;
      }
      if (!this.hasProgress() && this.storage.getItem(this.storageKey) === null) {
        this._saveGlobal();
        return false;
      }
      try {
        this.storage.setItem(this.storageKey, JSON.stringify(this.createSnapshot()));
        this.lastSavedAt = new Date();
        this.lastGlobalOk = this._saveGlobal(); // Turm: Rast gilt erst mit Gerätestand als gesichert
        this._emit('saved', { reason });
        return true;
      } catch (err) {
        const detail = err && err.name === 'QuotaExceededError' ? G.t('saveError.quota') : String(err && err.message);
        this._emit('error', { action: 'save', message: G.t('saveError.saveFailed', { detail }) });
        return false;
      }
    }

    // ----- Gerätestand (für alle Plätze) -----

    _collectGlobal() {
      const data = {};
      for (const [key, system] of this.systems) if (system.serializeGlobal) data[key] = system.serializeGlobal();
      return data;
    }

    // Gespeicherter Gerätestand oder null (fehlt/unlesbar)
    readGlobal() {
      if (!this.storage || !this.globalKey) return null;
      try {
        const g = JSON.parse(this.storage.getItem(this.globalKey));
        return isPlainObject(g) && g.game === this.gameId && isPlainObject(g.data) ? g : null;
      } catch (err) {
        return null;
      }
    }

    // true = Gerätestand steht so im Speicher (geschrieben oder unverändert), false = nicht geschrieben (Speicher voll,
    // neueres Format liegt dort). Normales Speichern übergeht ein false (der Platz enthält dieselben Werte noch einmal);
    // saveBoth() verlangt beides (Turm: Start, Rast).
    _saveGlobal() {
      if (!this.storage || !this.globalKey) return false;
      // Erst einrechnen, was gerade im Speicher steht (zweiter Tab): Systeme mit mergeGlobal(daten) schreiben so nie Altes zurück
      const current = this.readGlobal();
      if (current && !(current.format > GLOBAL_FORMAT)) {
        for (const [key, system] of this.systems) if (system.mergeGlobal) system.mergeGlobal(current.data[key] || null);
      }
      const text = JSON.stringify({ game: this.gameId, format: GLOBAL_FORMAT, data: this._collectGlobal() });
      // unverändert – geprüft gegen den Speicher selbst (ein zweiter Tab oder ein Fehler kann ihn geändert haben)
      if (text === this._globalText && this.storage.getItem(this.globalKey) === text) return true;
      const stored = this.readGlobal();
      if (stored && stored.format > GLOBAL_FORMAT) return false; // von einer neueren Spielversion: nicht überschreiben
      try {
        this.storage.setItem(this.globalKey, text);
        this._globalText = text;
        return true;
      } catch (err) {
        return false;
      }
    }

    // Erst Gerätestand, dann Platz; gilt nur, wenn beides geschrieben ist ({ device, slot, ok }). Reihenfolge Gerät zuerst: Misslingt
    // schon das Gerät, ist der Platz unberührt. Für Schritte, die beides brauchen (Turm: Lauf starten, Rast, Rast verlassen).
    saveBoth(reason = 'manual') {
      if (!this.storageKey || this.hold || this.locked || !this.storage || !this.globalKey) return { device: false, slot: false, ok: false };
      const device = this._saveGlobal();
      if (!device) return { device: false, slot: false, ok: false };
      const slot = this.save(reason);
      const ok = slot && this._saveGlobal(); // save() schreibt den Gerätestand erneut (unverändert → true)
      return { device, slot, ok };
    }

    // device: Gerätestand ({ systemKey: Daten }) oder null; adopt: Werte aus dem geladenen Stand gelten für das Gerät
    _applyGlobal(device, adopt) {
      if (!this.globalKey) return;
      for (const [key, system] of this.systems) {
        if (system.applyGlobal) system.applyGlobal((device && device[key]) || null, { slot: this.slot, adopt: !!adopt });
      }
    }

    // ----- Laden -----

    load() {
      if (!this.storageKey) throw new Error('Kein Platz aktiv.');
      this.locked = null;
      const stored = this.readGlobal();
      const device = stored ? stored.data : null;
      if (!this.storage) {
        this._resetSystems();
        this._emit('error', { action: 'load', message: G.t('saveError.noStorageLoad') });
        return this._finishLoad('unavailable');
      }

      const raw = this.storage.getItem(this.storageKey);
      if (raw === null) {
        this._resetSystems();
        this._applyGlobal(device);
        return this._finishLoad('new');
      }

      let prepared;
      let parsed;
      try {
        try {
          parsed = JSON.parse(raw);
        } catch (err) {
          throw new SaveError(G.t('saveError.corruptStored'));
        }
        prepared = this._prepare(parsed);
      } catch (err) {
        // Neuere oder unlesbare Stände bleiben unverändert liegen, der Platz wird gesperrt
        const status = isNewerSave(parsed, this.gameId, this.version) ? 'newer' : 'corrupt';
        this._resetSystems();
        this._applyGlobal(device);
        this.locked = G.t('saveError.locked', { error: err.message });
        this._emit('error', { action: 'load', message: this.locked });
        return this._finishLoad(status);
      }
      const complete = this._applyData(prepared.save.data);
      this._applyGlobal(device);
      // Original aufbewahren – außer die Sicherung stammt aus einer neueren Spielversion (z. B. hat 0.5.1 einen gesperrten 0.6-Platz
      // zurückgesetzt: dann liegt der 0.6-Stand nur noch in der Sicherung und darf nicht durch den älteren ersetzt werden)
      if ((prepared.migrated || !complete) && !this._backupIsNewer(raw)) this._writeBackup(raw);
      if (prepared.migrated) {
        this.save('migration');
        return this._finishLoad('migrated', { fromVersion: prepared.fromVersion });
      }
      this.lastSavedAt = parsed.savedAt ? new Date(parsed.savedAt) : null;
      return this._finishLoad('loaded');
    }

    _finishLoad(status, extra) {
      const result = Object.assign({ status }, extra);
      this._emit('loaded', result);
      return result;
    }

    // Prüfen + migrieren, ohne den aktuellen Spielzustand anzufassen.
    _prepare(parsed) {
      validateSave(parsed, this.gameId);
      const result = migrateSave(parsed, this.version, this.steps);
      validateSave(result.save, this.gameId);
      return result;
    }

    _applyData(data) {
      const failed = [];
      for (const [key, system] of this.systems) {
        const slice = data[key];
        try {
          if (slice === undefined) system.reset();
          else system.deserialize(slice);
        } catch (err) {
          failed.push(key);
          system.reset();
        }
      }
      if (failed.length > 0) {
        this._emit('error', {
          action: 'load',
          message: G.t('saveError.partial', { keys: failed.join(', ') }),
        });
      }
      return failed.length === 0;
    }

    // opts nur aus resetAll(): Systeme können damit Einmaliges behalten (z. B. worlds.reset({ keepPrizes }))
    _resetSystems(opts) {
      for (const system of this.systems.values()) system.reset(opts);
    }

    // ----- Sicherung (ein Slot) -----

    // false = Sicherung konnte nicht geschrieben werden (Speicher voll)
    _writeBackup(raw) {
      if (!this.storage || !this.backupKey || raw == null) return true;
      try {
        this.storage.setItem(this.backupKey, raw);
        return true;
      } catch (err) {
        return false; // beim Laden ohne Folgen; vor dem Überschreiben siehe _backupCurrentState
      }
    }

    // Vor dem Überschreiben (Import, Wiederherstellen, Zurücksetzen): Ohne Sicherung wird nichts ersetzt.
    // Gesperrter Platz: Gesichert wird der liegende Rohtext, nicht der leere Spielzustand. Ist er unlesbar, bleibt eine
    // vorhandene lesbare Sicherung stehen (außer sie wird gerade zurückgeholt: force).
    // Ab 0.6: Eine lesbare Sicherung mit höherem Format wird nie still durch einen niedrigeren Stand ersetzt → SaveError, nichts geändert
    // (außer sie wird gerade zurückgeholt: force).
    _backupCurrentState(force) {
      let raw;
      if (this.locked && this.storage) {
        raw = this.storage.getItem(this.storageKey);
        const backup = this.storage.getItem(this.backupKey);
        if (!force && this._readable(backup) && !this._readable(raw)) return;
      } else {
        raw = JSON.stringify(this.createSnapshot());
      }
      if (!force && this._backupIsNewer(raw)) throw new SaveError(G.t('saveError.backupNewer'));
      if (!this._writeBackup(raw)) throw new SaveError(G.t('saveError.backupFailed'));
    }


    // Liegt als Sicherung ein lesbarer Stand mit höherem Format als raw?
    _backupIsNewer(raw) {
      if (!this.storage || !this.backupKey) return false;
      return versionOf(this.storage.getItem(this.backupKey), this.gameId) > versionOf(raw, this.gameId);
    }

    // Lesbar = gültiger Spielstand, auch aus einer neueren Spielversion
    _readable(raw) {
      try {
        validateSave(JSON.parse(raw), this.gameId);
        return true;
      } catch (err) {
        return false;
      }
    }

    hasBackup() {
      return !!this.storage && !!this.backupKey && this.storage.getItem(this.backupKey) !== null;
    }

    // Tauscht aktuellen Stand und Sicherung (zweimal ausführen = rückgängig).
    restoreBackup() {
      const raw = this.storage && this.storage.getItem(this.backupKey);
      if (!raw) throw new SaveError(G.t('saveError.noBackup'));
      const prepared = this._prepare(parseSaveText(raw));
      const device = this._collectGlobal();
      this._backupCurrentState(true);
      this._emit('replacing', { reason: 'restore' }); // Bodenbeute u. Ä. vor dem Speichern des neuen Stands verwerfen (0.8 W4)
      this.locked = null;
      this._applyData(prepared.save.data);
      this._applyGlobal(device);
      this.save('restore');
      return this._finishLoad('restored');
    }

    // ----- Export / Import -----

    // Export im Format 2 (Text und .mbsave-Datei identisch)
    exportString() {
      const save = this.createSnapshot();
      const summary = this.summarize ? this._safeSummary(save.data) : null;
      return MBSAVE_PREFIX + G.base64.encode(JSON.stringify(buildEnvelope(save, this.gameVersion, summary)));
    }

    _safeSummary(data) {
      try {
        return this.summarize(data);
      } catch (err) {
        return null; // Vorschau ist nur Anzeige – ein ungewöhnlicher Stand darf den Export nie verhindern
      }
    }

    // Import prüfen, ohne etwas zu ändern: wirft SaveError, sonst Vorschau für die Rückfrage
    inspectImport(text) {
      const prepared = this._prepare(parseSaveText(text));
      return {
        prepared,
        fromVersion: prepared.fromVersion,
        savedAt: prepared.save.savedAt || null,
        summary: this.summarize ? this._safeSummary(prepared.save.data) : null,
      };
    }

    exportFileName(date = new Date()) {
      const stamp =
        `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}` +
        `_${pad2(date.getHours())}-${pad2(date.getMinutes())}`;
      return `${this.exportFilePrefix}_${stamp}${FILE_EXTENSION}`;
    }

    downloadExport() {
      this.downloadText(this.exportString());
    }

    downloadText(text) {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = this.exportFileName();
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    // Wirft SaveError bei ungültigem Text; der aktuelle Stand bleibt dann unverändert.
    // Vor dem Überschreiben wird der aktuelle Stand als Sicherung abgelegt (inkl. Legendär/MIMO, auch vom Boden).
    importString(text) {
      return this.importInspected(this.inspectImport(text));
    }

    importInspected(info) {
      const prepared = info.prepared;
      const device = this._collectGlobal();
      const adopt = !this.keepDevice();
      this._backupCurrentState();
      this._emit('replacing', { reason: 'import' });
      this.locked = null;
      this._applyData(prepared.save.data);
      this._applyGlobal(device, adopt);
      this.save('import');
      return this._finishLoad('imported', { fromVersion: prepared.fromVersion });
    }

    // ----- Zurücksetzen -----

    resetAll() {
      this._backupCurrentState();
      this._emit('replacing', { reason: 'reset' });
      this.locked = null;
      if (this.storage) this.storage.removeItem(this.storageKey);
      // „Zurücksetzen“: einmalige Wellen-Prämien bleiben abgeholt (worlds), der Turm behält seinen Gerätestand (Versuche, Bestwerte)
      this._resetSystems({ keepPrizes: true, keepDevice: true });
      this.save('reset');
      return this._finishLoad('reset');
    }

    // ----- Autosave -----

    startAutosave() {
      if (this._autosaveTimer !== null) return;
      this._autosaveTimer = setInterval(() => this.save('autosave'), this.autosaveIntervalMs);
      window.addEventListener('pagehide', this._onPageHide);
      window.addEventListener('beforeunload', this._onPageHide);
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }

    stopAutosave() {
      if (this._autosaveTimer === null) return;
      clearInterval(this._autosaveTimer);
      this._autosaveTimer = null;
      window.removeEventListener('pagehide', this._onPageHide);
      window.removeEventListener('beforeunload', this._onPageHide);
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
  }

  G.SaveError = SaveError;
  G.SaveManager = SaveManager;
  G.SaveFormat = Object.freeze({ EXPORT_PREFIX, MBSAVE_PREFIX, FILE_EXTENSION, validateSave, versionOf, migrateSave, isNewerSave, parseSaveText, checksum, buildEnvelope, GLOBAL_FORMAT });
})();
