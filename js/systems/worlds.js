// Welten: aktuelle Welt, Wellenfortschritt pro Welt, Freischaltung, Erstsieg-Belohnungen.
// Das WaveSystem fragt hier Monsterauswahl, Boss, Mini-Bosse, Schwierigkeit und Belohnungen ab.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class WorldSystem {
    constructor({ data }) {
      this.data = data;
      this.waves = null;         // wird in main.js gesetzt (Quelle für den Fortschritt der aktuellen Welt)
      this.onUnlock = null;      // (welt) => void
      this.reset();
    }

    // opts.keepPrizes: Wellen-Prämien (rewards.wavePrize) bleiben – bei Prestige und „Zurücksetzen“, damit sie einmalig je Spielstand sind
    reset(opts) {
      const prizes = opts && opts.keepPrizes && this.prizeWaves ? this.prizeWaves : {};
      this.prizeWaves = prizes;  // id → [abgeholte Bosswellen] (0.6 Etappe S, M2)
      this.currentId = this.data.defaultWorld;
      this.progress = {};        // id → { wave, bestWave }
      for (const w of this.data.worlds) this.progress[w.id] = { wave: 1, bestWave: 0 };
      this.firstBossKills = {};  // id → true
      this.knownUnlocked = { [this.data.defaultWorld]: true };
      this.keepUnlocked = {};    // Bestandsschutz aus der Migration 16 → 17: id → true, verfällt beim Prestige
      this.notice = false;       // Hinweis auf den Sturmgipfel noch nicht gelesen (bis zum Öffnen der Weltkarte)
    }

    current() {
      return this.data.byId[this.currentId];
    }

    // Fortschritt der aktuellen Welt aus dem Wellensystem übernehmen
    _syncCurrent() {
      if (!this.waves) return;
      this.progress[this.currentId] = { wave: this.waves.wave, bestWave: this.waves.bestWave };
    }

    bestWave(id) {
      if (id === this.currentId && this.waves) return Math.max(this.waves.bestWave, this.progress[id].bestWave);
      return this.progress[id] ? this.progress[id].bestWave : 0;
    }

    isUnlocked(id) {
      const w = this.data.byId[id];
      if (!w) return false;
      if (!w.unlock || this.keepUnlocked[id]) return true;
      return this.bestWave(w.unlock.world) >= w.unlock.bestWave;
    }

    unlockText(w) {
      if (!w.unlock) return '';
      const u = w.unlock;
      const world = this.data.byId[u.world].name;
      if (u.hint === 'wave') return G.t('worlds.unlockWaveHint', { world, wave: u.bestWave, best: Math.min(this.bestWave(u.world), u.bestWave) });
      return G.t('worlds.unlockHint', { world, wave: u.bestWave });
    }

    // Nach jeder geschafften Welle: neu freigeschaltete Welten melden
    checkUnlocks() {
      const fresh = [];
      for (const w of this.data.worlds) {
        if (!this.knownUnlocked[w.id] && this.isUnlocked(w.id)) {
          this.knownUnlocked[w.id] = true;
          fresh.push(w);
          if (this.onUnlock) this.onUnlock(w);
        }
      }
      return fresh;
    }

    // Wechselt die Welt; das Wellensystem übernimmt den gespeicherten Fortschritt der Zielwelt.
    switchTo(id) {
      if (!this.isUnlocked(id) || id === this.currentId) return false;
      this._syncCurrent();
      this.currentId = id;
      if (this.waves) {
        const p = this.progress[id];
        this.waves.wave = p.wave;
        this.waves.bestWave = p.bestWave;
        this.waves.prepare(this.waves.cfg.firstCountdown);
      }
      return true;
    }

    // Erstsieg über den Weltboss? (true nur beim ersten Mal)
    registerBossKill(bossId) {
      const w = this.current();
      if (w.boss !== bossId || this.firstBossKills[w.id]) return false;
      this.firstBossKills[w.id] = true;
      return true;
    }

    // Wellen-Prämie (rewards.wavePrize): nach Abschluss von Welle `wave` alle noch offenen Prämien-Wellen ≤ wave abholen.
    // Liefert die neu abgeholten Wellen (aufsteigend); Bestandsspieler, die schon weiter sind, bekommen so die offenen nachgezahlt.
    claimWavePrizes(wave) {
      const w = this.current();
      const p = w.rewards.wavePrize;
      if (!p || !Number.isInteger(wave) || wave < p.from) return [];
      const done = this.prizeWaves[w.id] || (this.prizeWaves[w.id] = []);
      const claimed = [];
      for (let n = p.from; n <= wave; n += p.every) {
        if (done.includes(n)) continue;
        done.push(n);
        claimed.push(n);
      }
      if (claimed.length) done.sort((a, b) => a - b);
      return claimed;
    }

    // ---------- Schnittstelle für das WaveSystem ----------

    enemyPool() {
      return this.current().enemies;
    }

    bossId() {
      return this.current().boss;
    }

    minibossIds() {
      return this.current().minibosses;
    }

    tierOffset() {
      return this.current().tierOffset;
    }

    difficulty() {
      return this.current().difficulty;
    }

    // Wellen-Versatz der aktuellen Welt (Leben/Schaden der Gegner, Patch 0.3)
    waveOffset() {
      return this.current().waveOffset || 0;
    }

    rewards() {
      return this.current().rewards;
    }

    // ---------- Speichern ----------

    serialize() {
      this._syncCurrent();
      const progress = {};
      for (const id of Object.keys(this.progress)) progress[id] = Object.assign({}, this.progress[id]);
      return {
        current: this.currentId, progress, firstBossKills: Object.assign({}, this.firstBossKills), knownUnlocked: Object.keys(this.knownUnlocked),
        keepUnlocked: Object.keys(this.keepUnlocked), notice: this.notice, prizeWaves: this._copyPrizes(this.prizeWaves),
      };
    }

    // Nur bekannte Welten mit Prämie, nur ganze Prämien-Wellen (from, from + every …), ohne Doppelte
    _copyPrizes(src) {
      const out = {};
      if (!src || typeof src !== 'object') return out;
      for (const w of this.data.worlds) {
        const p = w.rewards.wavePrize;
        if (!p || !Array.isArray(src[w.id])) continue;
        const list = src[w.id].filter((n, i, a) => Number.isInteger(n) && n >= p.from && (n - p.from) % p.every === 0 && a.indexOf(n) === i);
        if (list.length) out[w.id] = list.sort((a, b) => a - b);
      }
      return out;
    }

    deserialize(d) {
      this.reset();
      if (d.progress && typeof d.progress === 'object') {
        for (const w of this.data.worlds) {
          const p = d.progress[w.id];
          if (!p) continue;
          this.progress[w.id] = {
            wave: Number.isInteger(p.wave) && p.wave >= 1 ? p.wave : 1,
            bestWave: Number.isInteger(p.bestWave) && p.bestWave >= 0 ? p.bestWave : 0,
          };
        }
      }
      if (d.firstBossKills && typeof d.firstBossKills === 'object') {
        for (const w of this.data.worlds) if (d.firstBossKills[w.id]) this.firstBossKills[w.id] = true;
      }
      if (Array.isArray(d.knownUnlocked)) for (const id of d.knownUnlocked) if (this.data.byId[id]) this.knownUnlocked[id] = true;
      if (Array.isArray(d.keepUnlocked)) for (const id of d.keepUnlocked) if (this.data.byId[id]) this.keepUnlocked[id] = true;
      this.notice = d.notice === true;
      this.prizeWaves = this._copyPrizes(d.prizeWaves); // Import/anderer Platz: immer die Werte dieses Spielstands
      // Gesperrte Welt im Spielstand (z. B. manipuliert) → Startwelt
      this.currentId = this.data.byId[d.current] ? d.current : this.data.defaultWorld;
      if (!this.isUnlocked(this.currentId)) this.currentId = this.data.defaultWorld;
    }
  }

  G.WorldSystem = WorldSystem;
})();
