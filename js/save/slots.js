// Spielstand-Plätze (ab 0.4): Schlüssel je Platz, einmalige Sicherung, schreibgeschützte Vorschau, Verwaltung.
// Reine Speicher-Logik ohne DOM – der Titelbildschirm (Etappe 0b) nutzt genau diese Funktionen.
//
// Geschrieben wird nur in: select(), ensurePreBackup(), ensurePre06Backup(), ensurePre08Backup(), ensurePre09Backup(), ensurePre010Backup(), ensureGlobal(), copy(), remove(), restoreBackup(),
// importTo(), rename(), restorePreBackup(), updateGlobal(). Alles andere (preview, list, rawText, globalData …) liest nur.
// Schutz zwei Linien (ab 0.6): Vor jedem Schreiben eines Platzes sichert ensurePre06Backup() einen Stand im Format 19 oder älter (0.5.1)
// dauerhaft weg; eine lesbare Sicherung mit höherem Format wird nie durch eine mit niedrigerem ersetzt (_backup).
// Der gerade gespielte Platz gehört dem SaveManager: Verwaltungsfunktionen lehnen ihn ab.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const F = G.SaveFormat;

  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

  // Kurzfassung eines Spielstands (Vorschau, Kopf der .mbsave-Datei; nur Anzeige)
  G.summarizeSave = function summarizeSave(data) {
    const kills = (data.progression && data.progression.bossKills) || {};
    return {
      classId: data.player && G.classes[data.player.classId] ? data.player.classId : null,
      level: data.progression ? data.progression.level : 0,
      wave: data.waves ? data.waves.wave : 0,
      world: data.worlds && G.worldData.byId[data.worlds.current] ? data.worlds.current : null,
      prestige: data.prestige ? data.prestige.level || 0 : 0,
      name: data.stats && typeof data.stats.playerName === 'string' ? data.stats.playerName : '',
      playTime: data.meta && Number.isFinite(data.meta.playTime) ? data.meta.playTime : 0,
      // Welten mit besiegtem Endboss (teilen sich zwei Welten einen Boss, zählt er nur für die erste)
      bosses: G.worldData.worlds.filter((w, i, all) => kills[w.boss] > 0 && all.findIndex((x) => x.boss === w.boss) === i).map((w) => w.id),
    };
  };

  class SaveSlots {
    // config: G.config.save; activeSlot: () => Nummer des gespielten Platzes oder null
    // onPre06: (slot, mbsaveText) => … nach jeder Prüfung, wenn die Sicherung von vor 0.6 vorliegt (Desktop: Datei, nur wenn sie fehlt)
    constructor({ gameId, config, migrations, storage, summarize, activeSlot, onPre06 }) {
      this.gameId = gameId;
      this.config = config;
      this.migrations = migrations;
      this.storage = storage;
      this.summarize = summarize || null;
      this.activeSlot = activeSlot || (() => null);
      this.onPre06 = onPre06 || null;
      this.count = config.slotKeys.length;
    }

    keys(slot) {
      const k = this.config.slotKeys[slot - 1];
      if (!k) throw new Error(`Platz ${slot} gibt es nicht.`);
      return k;
    }

    _get(key) {
      return this.storage ? this.storage.getItem(key) : null;
    }

    _set(key, text) {
      try {
        this.storage.setItem(key, text);
      } catch (err) {
        throw new G.SaveError(G.t('slots.writeFailed'));
      }
    }

    // ---------- Gewählter Platz, einmalige Sicherung ----------

    _meta() {
      try {
        const m = JSON.parse(this._get(this.config.slotsKey));
        return isObject(m) ? m : {};
      } catch (err) {
        return {};
      }
    }

    _setMeta(changes) {
      const text = JSON.stringify(Object.assign(this._meta(), changes));
      if (text === this._get(this.config.slotsKey)) return;
      try {
        this.storage.setItem(this.config.slotsKey, text);
      } catch (err) {
        // nur Komfort (gewählter Platz) bzw. Merker – die Sicherung selbst wird nie doppelt geschrieben
      }
    }

    selected() {
      const s = this._meta().selected;
      return Number.isInteger(s) && s >= 1 && s <= this.count ? s : 1;
    }

    select(slot) {
      this.keys(slot);
      if (this.storage) this._setMeta({ selected: slot });
    }

    // Einmalig vor dem ersten Schreiben durch 0.4: Rohtext von Platz 1 wegsichern, danach nie überschreiben.
    // 'done' = angelegt, 'none' = nicht (mehr) nötig, 'failed' = Speicher voll (nichts schreiben, Nutzer fragen)
    ensurePreBackup() {
      if (!this.storage || this._meta().preBackup) return 'none';
      const raw = this._get(this.keys(1).storageKey);
      let status = 'none';
      if (raw !== null && this._get(this.config.preBackupKey) === null && !this._isCurrentFormat(raw)) {
        try {
          this.storage.setItem(this.config.preBackupKey, raw);
        } catch (err) {
          return 'failed';
        }
        status = 'done';
      }
      this._setMeta({ preBackup: true });
      return status;
    }

    _isCurrentFormat(raw) {
      try {
        return JSON.parse(raw).version >= 14; // 14 = erstes Format von 0.4
      } catch (err) {
        return false; // unlesbar: erst recht aufheben
      }
    }

    preBackupText() {
      return this._get(this.config.preBackupKey);
    }

    // Einmalig je Platz, bevor 0.6 ihn zum ersten Mal schreibt: lesbaren Stand im Format 19 oder älter (0.5.1) unverändert unter
    // pre06Key ablegen, danach nie überschreiben oder rotieren (belegter Schlüssel = erledigt; die alte 0.4-Sicherung bleibt unberührt).
    // Kein Merker nötig: Nach dem ersten Schreiben hat der Platz Format 21. Grenze: Spielt man danach wieder mit 0.5.1 in diesem Platz,
    // schützt den neuen Stand nur noch die normale Sicherung des Platzes.
    // 'done' = angelegt, 'none' = nicht nötig/schon vorhanden, 'failed' = Speicher voll (nichts schreiben, Nutzer fragen),
    // 'file' = Speicher voll, aber die Desktop-Datei platz-N.vor-0.6.mbsave liegt nachweislich mit genau diesem Stand vor
    // (onPre06 liefert true nur dann) → weiterspielen wie bei 'none'
    ensurePre06Backup(slot) {
      const k = this.keys(slot);
      if (!this.storage || !k.pre06Key) return 'none';
      const status = this._lineBackup(slot, k.pre06Key, (raw) => this._isPre06(raw), (raw) => {
        let onFile = false;
        if (this.onPre06) {
          try { onFile = this.onPre06(slot, this._exportRaw(raw)) === true; } catch (e) { onFile = false; }
        }
        return onFile ? 'file' : 'failed';
      });
      if (status === 'failed' || status === 'file') return status;
      if (this.onPre06) {
        const text = this.pre06Export(slot);
        if (text) {
          try { this.onPre06(slot, text); } catch (err) { /* Desktop-Datei ist zusätzlich, nie das Spiel stören */ }
        }
      }
      return status;
    }

    // Einmalig je Platz, bevor 0.8 ihn zum ersten Mal schreibt (Waffenboni, Format 23): lesbaren Stand im Format 20 … 22 (0.6 bis 0.7.1)
    // unverändert unter pre08Key ablegen, danach nie überschreiben (gleiche Regeln wie ensurePre06Backup, ohne Desktop-Datei).
    // Ältere Stände (≤ 19) sichert schon ensurePre06Backup. Rückgabe 'done' | 'none' | 'failed' (Speicher voll: nichts schreiben).
    ensurePre08Backup(slot) {
      const k = this.keys(slot);
      if (!this.storage || !k.pre08Key) return 'none';
      return this._lineBackup(slot, k.pre08Key, (raw) => this._isPre08(raw), () => 'failed');
    }

    // Einmalig je Platz, bevor 0.9 ihn zum ersten Mal schreibt (Paladin, Format 24): lesbaren Stand im Format 23 (0.8) unverändert unter
    // pre09Key ablegen, danach nie überschreiben (gleiche Regeln wie ensurePre08Backup). Rückgabe 'done' | 'none' | 'failed'.
    ensurePre09Backup(slot) {
      const k = this.keys(slot);
      if (!this.storage || !k.pre09Key) return 'none';
      return this._lineBackup(slot, k.pre09Key, (raw) => this._versionOf(raw) === 23, () => 'failed');
    }

    pre09Text(slot) {
      const k = this.keys(slot);
      return k.pre09Key ? this._get(k.pre09Key) : null;
    }

    pre09Preview(slot) {
      const raw = this.pre09Text(slot);
      return raw === null ? null : this._previewText(raw);
    }

    // Unveränderter Stand von vor 0.9 als .mbsave – 0.8 kann ihn importieren. null = keine oder unlesbare Sicherung
    pre09Export(slot) {
      return this._exportRaw(this.pre09Text(slot));
    }

    // Einmalig je Platz, bevor 0.10 ihn zum ersten Mal schreibt (Dungeon, Format 25): lesbaren Stand im Format 24 (0.9) unverändert unter
    // pre010Key ablegen, danach nie überschreiben (gleiche Regeln wie ensurePre09Backup). Rückgabe 'done' | 'none' | 'failed'.
    ensurePre010Backup(slot) {
      const k = this.keys(slot);
      if (!this.storage || !k.pre010Key) return 'none';
      return this._lineBackup(slot, k.pre010Key, (raw) => this._versionOf(raw) === 24, () => 'failed');
    }

    pre010Text(slot) {
      const k = this.keys(slot);
      return k.pre010Key ? this._get(k.pre010Key) : null;
    }

    pre010Preview(slot) {
      const raw = this.pre010Text(slot);
      return raw === null ? null : this._previewText(raw);
    }

    // Unveränderter Stand von vor 0.10 als .mbsave – 0.9 kann ihn importieren. null = keine oder unlesbare Sicherung
    pre010Export(slot) {
      return this._exportRaw(this.pre010Text(slot));
    }

    // Gemeinsamer Ablauf der Linien-Sicherungen: Schlüssel frei und Stand passt (test) → Rohtext ablegen. onFull(raw) entscheidet bei
    // vollem Speicher ('failed' | 'file'). Sonst 'done' (angelegt) oder 'none' (nicht nötig, schon vorhanden).
    _lineBackup(slot, key, test, onFull) {
      if (this._get(key) !== null) return 'none';
      const raw = this._get(this.keys(slot).storageKey);
      if (raw === null || !test(raw)) return 'none';
      try {
        this.storage.setItem(key, raw);
      } catch (err) {
        return onFull(raw);
      }
      return 'done';
    }

    // Lesbarer Spielstand mit Format 20 … 22 (0.6 bis 0.7.1)
    _isPre08(raw) {
      const v = this._versionOf(raw);
      return v >= 20 && v <= 22;
    }

    pre08Text(slot) {
      const k = this.keys(slot);
      return k.pre08Key ? this._get(k.pre08Key) : null;
    }

    pre08Preview(slot) {
      const raw = this.pre08Text(slot);
      return raw === null ? null : this._previewText(raw);
    }

    // Unveränderter Stand von vor 0.8 als .mbsave – 0.7.1 kann ihn importieren. null = keine oder unlesbare Sicherung
    pre08Export(slot) {
      return this._exportRaw(this.pre08Text(slot));
    }

    // Lesbarer Spielstand (auch ohne Migration) mit Format 1 … 19
    _isPre06(raw) {
      const v = this._versionOf(raw);
      return v >= 1 && v <= 19;
    }

    // Format eines Rohtexts: lesbar (gültiger Spielstand, auch neuer) → version, sonst -1 (G.SaveFormat.versionOf)
    _versionOf(raw) {
      return F.versionOf(raw, this.gameId);
    }

    // Höchstes vorhandenes Format (Desktop, Update der Spieldateien seit 0.6): alle Schlüssel aller Plätze (Stand, .backup, vor 0.6, vor 0.8, vor 0.9, vor 0.10),
    // die Sicherung von vor 0.4 und der Gerätestand. Nur lesen, nichts schreiben; unlesbar zählt nicht (-1 bzw. 0).
    maxFormats() {
      let save = -1;
      if (this.storage) {
        for (const k of this.config.slotKeys) {
          for (const key of [k.storageKey, k.backupKey, k.pre06Key, k.pre08Key, k.pre09Key, k.pre010Key]) if (key) save = Math.max(save, this._versionOf(this._get(key)));
        }
        if (this.config.preBackupKey) save = Math.max(save, this._versionOf(this._get(this.config.preBackupKey)));
      }
      let global = 0;
      try {
        const g = JSON.parse(this._get(this.config.globalKey));
        if (isObject(g) && g.game === this.gameId && Number.isInteger(g.format) && g.format > 0) global = g.format;
      } catch (err) {
        global = 0;
      }
      return { save, global };
    }

    pre06Text(slot) {
      const k = this.keys(slot);
      return k.pre06Key ? this._get(k.pre06Key) : null;
    }

    // Wie preview(), null = gibt es nicht
    pre06Preview(slot) {
      const raw = this.pre06Text(slot);
      return raw === null ? null : this._previewText(raw);
    }

    // Unveränderter Stand (nicht migriert) als .mbsave – 0.5.1 kann ihn importieren. null = keine oder unlesbare Sicherung
    pre06Export(slot) {
      return this._exportRaw(this.pre06Text(slot));
    }

    // Rohtext eines Spielstands unverändert als .mbsave (deterministisch: gleicher Rohtext = gleicher Text)
    _exportRaw(raw) {
      if (this._versionOf(raw) < 1) return null;
      const save = JSON.parse(raw);
      let summary = null;
      try {
        const r = this._readText(raw);
        if (r.save && this.summarize) summary = this.summarize(r.save.data);
      } catch (err) {
        summary = null; // Vorschau ist nur Anzeige
      }
      return F.MBSAVE_PREFIX + G.base64.encode(JSON.stringify(F.buildEnvelope(save, null, summary)));
    }

    // ---------- Gerätestand ----------

    // Gespeicherter Gerätestand; fehlt er (erster Start mit 0.4), abgeleitet aus dem ersten lesbaren Platz. Schreibt nichts.
    globalData() {
      try {
        const g = JSON.parse(this._get(this.config.globalKey));
        if (isObject(g) && g.game === this.gameId && isObject(g.data)) return g.data;
      } catch (err) {
        // unlesbar → neu ableiten
      }
      for (let slot = 1; slot <= this.count; slot++) {
        const save = this.read(slot).save;
        if (!save) continue;
        const { settings, leaderboard, patchnotes } = save.data;
        const out = {};
        if (settings) out.settings = settings;
        if (leaderboard) out.leaderboard = { runs: leaderboard.runs, nextId: leaderboard.nextId };
        if (patchnotes) out.patchnotes = patchnotes;
        return out;
      }
      return null;
    }

    // Vor dem Laden eines Platzes: Gerätestand anlegen, falls er fehlt
    ensureGlobal() {
      if (!this.storage) return;
      const data = this.globalData();
      if (data) this._writeGlobal(data);
    }

    // Einzelne Werte ändern, ohne dass ein Platz gespielt wird (Einstellungen/gesehene Patchnotes auf dem Titelbildschirm)
    updateGlobal(changes) {
      if (this.storage) this._writeGlobal(Object.assign({}, this.globalData(), changes));
    }

    _writeGlobal(data) {
      let stored = null;
      try {
        stored = JSON.parse(this._get(this.config.globalKey));
      } catch (err) {
        // unlesbar → ersetzen
      }
      if (isObject(stored) && stored.format > F.GLOBAL_FORMAT) return;
      const text = JSON.stringify({ game: this.gameId, format: F.GLOBAL_FORMAT, data });
      if (text === this._get(this.config.globalKey)) return;
      try {
        this.storage.setItem(this.config.globalKey, text);
      } catch (err) {
        // Speicher voll: jeder Platz enthält dieselben Werte noch einmal
      }
    }

    // Der laufende Ranglisten-Eintrag eines gelöschten/ersetzten Platzes ist beendet (bleibt in der Liste)
    _endRuns(slot) {
      const data = this.globalData();
      if (!data || !data.leaderboard || !Array.isArray(data.leaderboard.runs)) return;
      const runs = data.leaderboard.runs.map((r) => (r && r.slot === slot ? Object.assign({}, r, { slot: null }) : r));
      this._writeGlobal(Object.assign({}, data, { leaderboard: Object.assign({}, data.leaderboard, { runs }) }));
    }

    // ---------- Lesen (verändert nie etwas) ----------

    rawText(slot) {
      return this._get(this.keys(slot).storageKey);
    }

    // Turm (0.6): Lauf in diesem Platz ({ id, seq, resting, floor } aus dem Slice „tower“) oder null. Liest nur, migriert nicht;
    // ältere Formate haben keinen Turm, neuere/unlesbare Stände liefern null.
    towerRunOf(slot) {
      try {
        const save = JSON.parse(this.rawText(slot));
        if (!save || save.game !== this.gameId || !(save.version >= 21) || save.version > this.migrations.CURRENT_VERSION) return null;
        const run = save.data && save.data.tower && save.data.tower.run;
        if (!run || typeof run !== 'object' || typeof run.id !== 'string' || !Number.isInteger(run.seq)) return null;
        return { id: run.id, seq: run.seq, resting: run.resting === true, floor: Number.isInteger(run.floor) ? run.floor : 0 };
      } catch (err) {
        return null;
      }
    }

    // { status: 'empty'|'ok'|'newer'|'unreadable', save } – save ist eine migrierte Kopie, nur bei 'ok'
    read(slot) {
      return this._readText(this.rawText(slot));
    }

    _readText(raw) {
      if (raw === null) return { status: 'empty', save: null };
      let parsed = null;
      try {
        parsed = JSON.parse(raw);
        F.validateSave(parsed, this.gameId);
        const r = F.migrateSave(parsed, this.migrations.CURRENT_VERSION, this.migrations.steps);
        F.validateSave(r.save, this.gameId);
        return { status: 'ok', save: r.save };
      } catch (err) {
        return { status: F.isNewerSave(parsed, this.gameId, this.migrations.CURRENT_VERSION) ? 'newer' : 'unreadable', save: null };
      }
    }

    // Angaben für die Platz-Karte. save: migrierte Kopie (z. B. für das Aussehen der Figur)
    // vacant: leer oder nur geöffnet, ohne je eine Klasse zu wählen („Neues Spiel“)
    preview(slot) {
      return Object.assign({ slot, hasBackup: this._get(this.keys(slot).backupKey) !== null }, this._previewText(this.rawText(slot)));
    }

    backupPreview(slot) {
      return this._previewText(this._get(this.keys(slot).backupKey));
    }

    // Einmalige Sicherung von vor 0.4: wie preview(), null = gibt es nicht
    preBackupPreview() {
      const raw = this.preBackupText();
      return raw === null ? null : this._previewText(raw);
    }

    _previewText(raw) {
      const { status, save } = this._readText(raw);
      const out = { status, save, summary: null, savedAt: null, protectedItems: 0, vacant: status === 'empty' || this._isVacant(save) };
      if (!save) return out;
      out.savedAt = save.savedAt || null;
      try {
        if (this.summarize) out.summary = this.summarize(save.data);
        const items = save.data.inventory && Array.isArray(save.data.inventory.items) ? save.data.inventory.items : [];
        out.protectedItems = items.filter((i) => i && (i.rarity === 'legendary' || i.rarity === 'mimo')).length;
      } catch (err) {
        out.status = 'unreadable';
        out.save = null;
      }
      return out;
    }

    _isVacant(save) {
      if (!save || (save.data.player && save.data.player.classId)) return false;
      const { mastery, inventory, progression } = save.data;
      const has = (v) => Array.isArray(v) && v.length > 0;
      return !(mastery && mastery.classes && Object.keys(mastery.classes).length) && !has(inventory && inventory.items) && !(progression && progression.level > 1);
    }

    // Alten Text als Sicherung des Platzes ablegen. Ein leerer oder unlesbarer Stand verdrängt keine lesbare Sicherung.
    // Eine lesbare Sicherung mit höherem Format (neuere Spielversion) wird nie still durch einen lesbaren älteren Stand ersetzt:
    // SaveError, es ändert sich nichts.
    _backup(slot, raw) {
      const key = this.keys(slot).backupKey;
      const old = this._readText(raw);
      const existing = this._get(key);
      const worse = old.status === 'unreadable' || this._isVacant(old.save);
      if (worse && ['ok', 'newer'].includes(this._readText(existing).status)) return;
      if (this._versionOf(existing) > this._versionOf(raw)) throw new G.SaveError(G.t('slots.backupNewer', { slot }));
      this._set(key, raw);
    }

    list() {
      const out = [];
      for (let slot = 1; slot <= this.count; slot++) out.push(this.preview(slot));
      return out;
    }

    // ---------- Verwalten ----------

    _editable(slot) {
      this.keys(slot);
      if (this.activeSlot() === slot) throw new G.SaveError(G.t('slots.active'));
      if (!this.storage) throw new G.SaveError(G.t('saveError.noStorageSave'));
    }

    // Jeder Schreibweg der Verwaltung auf einen Platz läuft hier durch: unmittelbar vorher die Sicherung von vor 0.6 anlegen
    // (Speicher voll → SaveError, nichts verändert). Scheitert das Schreiben danach, wird eine gerade angelegte Sicherung wieder
    // entfernt – so bleibt bei jedem Fehler alles, wie es war.
    // Seit 0.8 genauso die Sicherung von vor 0.8 (Format 20 … 22), seit 0.9 die von vor 0.9 (Format 23), seit 0.10 die von vor 0.10 (Format 24).
    _withPre06(slot, write) {
      const status = this.ensurePre06Backup(slot);
      if (status === 'failed') throw new G.SaveError(G.t('slots.pre06Failed'));
      const status08 = this.ensurePre08Backup(slot);
      if (status08 === 'failed') {
        if (status === 'done') this.storage.removeItem(this.keys(slot).pre06Key);
        throw new G.SaveError(G.t('slots.pre08Failed'));
      }
      const status09 = this.ensurePre09Backup(slot);
      if (status09 === 'failed') {
        if (status === 'done') this.storage.removeItem(this.keys(slot).pre06Key);
        if (status08 === 'done') this.storage.removeItem(this.keys(slot).pre08Key);
        throw new G.SaveError(G.t('slots.pre09Failed'));
      }
      const status010 = this.ensurePre010Backup(slot);
      if (status010 === 'failed') {
        if (status === 'done') this.storage.removeItem(this.keys(slot).pre06Key);
        if (status08 === 'done') this.storage.removeItem(this.keys(slot).pre08Key);
        if (status09 === 'done') this.storage.removeItem(this.keys(slot).pre09Key);
        throw new G.SaveError(G.t('slots.pre010Failed'));
      }
      try {
        write();
      } catch (err) {
        if (status === 'done') this.storage.removeItem(this.keys(slot).pre06Key);
        if (status08 === 'done') this.storage.removeItem(this.keys(slot).pre08Key);
        if (status09 === 'done') this.storage.removeItem(this.keys(slot).pre09Key);
        if (status010 === 'done') this.storage.removeItem(this.keys(slot).pre010Key);
        throw err;
      }
    }

    _readable(slot) {
      const r = this.read(slot);
      if (r.status === 'empty') throw new G.SaveError(G.t('slots.empty'));
      if (!r.save) throw new G.SaveError(G.t('saveError.corruptStored'));
      return r.save;
    }

    // Spielstand in einen Platz schreiben. Belegter Platz nur mit overwrite; er liegt danach als Sicherung des Platzes vor.
    _put(slot, save, overwrite) {
      const k = this.keys(slot);
      const old = this._get(k.storageKey);
      if (old !== null && !overwrite && !this._isVacant(this._readText(old).save)) throw new G.SaveError(G.t('slots.occupied'));
      this._withPre06(slot, () => {
        const oldBackup = this._get(k.backupKey);
        if (old !== null) this._backup(slot, old);
        try {
          this._set(k.storageKey, JSON.stringify(save));
        } catch (err) {
          // Platz ist unverändert, die vorherige Sicherung zurücklegen
          if (old !== null && oldBackup !== null) this._set(k.backupKey, oldBackup);
          else if (old !== null) this.storage.removeItem(k.backupKey);
          throw err;
        }
      });
      if (old !== null) this._endRuns(slot);
    }

    // Kopie bekommt beim ersten Spielen einen eigenen Ranglisten-Eintrag
    copy(from, to, { overwrite = false } = {}) {
      if (from === to) throw new Error('Quelle und Ziel sind gleich.');
      this._editable(to);
      const save = this._readable(from);
      const lb = save.data.leaderboard;
      if (lb) lb.currentRunId = null;
      this._put(to, save, overwrite);
    }

    // Import prüfen, ohne etwas zu ändern: wirft SaveError, sonst Angaben wie preview()
    inspect(text) {
      const parsed = F.parseSaveText(text);
      F.validateSave(parsed, this.gameId);
      const { save } = F.migrateSave(parsed, this.migrations.CURRENT_VERSION, this.migrations.steps);
      F.validateSave(save, this.gameId);
      return this._previewText(JSON.stringify(save));
    }

    // Prüft wie ein Import im Spiel (Format, Prüfsumme, Migration). Wirft SaveError, ohne etwas zu ändern.
    importTo(slot, text, { overwrite = false } = {}) {
      this._editable(slot);
      const { save } = this.inspect(text);
      this.ensureGlobal(); // Gerätestand vorher festhalten: Einstellungen bleiben wie auf dem Gerät
      this._put(slot, save, overwrite);
    }

    // Export eines Platzes im Format der .mbsave-Datei
    exportString(slot, gameVersion) {
      const save = this._readable(slot);
      const summary = this.summarize ? this.summarize(save.data) : null;
      return F.MBSAVE_PREFIX + G.base64.encode(JSON.stringify(F.buildEnvelope(save, gameVersion, summary)));
    }

    rename(slot, name) {
      this._editable(slot);
      const save = this._readable(slot);
      if (!save.data.stats) save.data.stats = {};
      save.data.stats.playerName = G.cleanPlayerName(name) || G.questData.defaultName;
      this._withPre06(slot, () => this._set(this.keys(slot).storageKey, JSON.stringify(save)));
    }

    // Löschen: Der Stand bleibt als Sicherungskopie des Platzes, außer withBackup („Sicherungskopie auch löschen“) –
    // dann verschwindet auch sie und die Sicherung von vor 0.6 dieses Platzes, bei Platz 1 zusätzlich die von vor 0.4
    // (die Rückfrage nennt beide). Die Desktop-Datei platz-N.vor-0.6.mbsave bleibt liegen.
    // Andere Plätze, Einstellungen und Rangliste bleiben.
    remove(slot, { withBackup = false } = {}) {
      this._editable(slot);
      const k = this.keys(slot);
      const raw = this._get(k.storageKey);
      this.ensureGlobal(); // Einstellungen und Rangliste nicht mit dem letzten Platz verlieren
      if (withBackup) {
        this.storage.removeItem(k.backupKey);
        if (k.pre06Key) this.storage.removeItem(k.pre06Key);
        if (k.pre08Key) this.storage.removeItem(k.pre08Key);
        if (k.pre09Key) this.storage.removeItem(k.pre09Key);
        if (k.pre010Key) this.storage.removeItem(k.pre010Key);
        if (slot === 1) {
          this.storage.removeItem(this.config.preBackupKey);
          this._setMeta({ preBackup: true });
        }
      } else if (raw !== null) {
        this._withPre06(slot, () => this._backup(slot, raw));
      }
      this.storage.removeItem(k.storageKey);
      this._endRuns(slot);
    }

    // Einmalige Sicherung von vor 0.4 zurück in Platz 1. Der aktuelle Stand wird vorher zur Sicherungskopie des Platzes,
    // die Sicherung von vor 0.4 bleibt liegen.
    restorePreBackup() {
      this._editable(1);
      const { status, save } = this._readText(this.preBackupText());
      if (status === 'empty') throw new G.SaveError(G.t('saveError.noBackup'));
      if (!save) throw new G.SaveError(G.t('saveError.corruptStored'));
      this.ensureGlobal();
      this._put(1, save, true);
    }

    // Tauscht Platz und Sicherung (leerer Platz: Sicherung wird zum Spielstand)
    restoreBackup(slot) {
      this._editable(slot);
      const k = this.keys(slot);
      const backup = this._get(k.backupKey);
      if (backup === null) throw new G.SaveError(G.t('saveError.noBackup'));
      if (!this._readText(backup).save) throw new G.SaveError(G.t('saveError.corruptStored'));
      const raw = this._get(k.storageKey);
      this._withPre06(slot, () => {
        this._set(k.storageKey, backup);
        if (raw === null) this.storage.removeItem(k.backupKey);
        else {
          try {
            this._set(k.backupKey, raw);
          } catch (err) {
            this._set(k.storageKey, raw); // zurück auf den Stand davor
            throw err;
          }
        }
      });
    }
  }

  G.SaveSlots = SaveSlots;
})();
