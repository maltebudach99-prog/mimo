// Turm-Vorräte im Kampf (T6 Teil 2, turm.md 6g): Heiltrank und Kampf-Buffs aus Quillons Kammer, nur in einer Turm-Ebene.
// Tasten „Turm-Trank“ / „Turm-Buff“ (js/data/controls.js) stellen nur eine Anfrage; ausgeführt wird in update(dt) (fester Zeitschritt).
// Vorrat und Verbrauch je Lauf liegen im TowerSystem (gespeichert); hier nur Laufzeit: Abklingzeit des Tranks, laufende Buffs.
// Die Buff-Werte wirken über abilities.externalBuffs → player.buffs (wie Fähigkeits-Stärkungen, nichts doppelt).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class TowerConsumables {
    // tower: TowerSystem; player; data: G.towerData.shop; onUse(kind, info): Rückmeldung (Text, Klang)
    constructor({ tower, player, data, onUse }) {
      this.tower = tower;
      this.player = player;
      this.data = data;
      this.onUse = onUse || null;
      this.active = []; // laufende Buffs { id, icon, art, stats, remaining, duration } – höchstens so viele wie Buff-Arten
      this.hud = { potionStock: 0, potionUsed: 0, potionMax: 0, potionCd: 0, potionCdMax: 0, buffStock: 0, active: this.active };
      this.clear();
    }

    // Lauf zu Ende, Laden, Verlassen des Turms: nichts läuft weiter
    clear() {
      this.potionCd = 0;
      this.active.length = 0;
      this.want = { potion: false, buff: false };
    }

    request(kind) {
      if (kind === 'potion' || kind === 'buff') this.want[kind] = true;
    }

    // inFloor: Spieler kämpft gerade in einer Turm-Ebene (main.js: towerPlace === 'floor')
    update(dt, inFloor) {
      if (!inFloor) {
        this.want.potion = this.want.buff = false;
        return;
      }
      if (this.potionCd > 0) this.potionCd = Math.max(0, this.potionCd - dt);
      for (let i = this.active.length - 1; i >= 0; i--) {
        const b = this.active[i];
        b.remaining -= dt;
        if (b.remaining <= 0) this.active.splice(i, 1);
      }
      if (this.want.potion) {
        this.want.potion = false;
        this._drinkPotion();
      }
      if (this.want.buff) {
        this.want.buff = false;
        this._castBuffs();
      }
    }

    _drinkPotion() {
      const P = this.data.potion, pl = this.player;
      if (this.potionCd > 0 || pl.dead) return this._say('potion', 'cooldown');
      if (pl.hp >= pl.maxHp) return this._say('potion', 'full');
      const r = this.tower.usePotion();
      if (r !== true) return this._say('potion', r);
      pl.heal(pl.maxHp * P.heal);
      this.potionCd = P.cooldown;
      return this._say('potion', 'ok');
    }

    _castBuffs() {
      if (this.player.dead) return this._say('buff', 'none');
      const list = this.tower.useBuffs();
      if (!list.length) return this._say('buff', 'none');
      for (const b of list) this.active.push({ id: b.id, icon: b.icon, art: b.art, stats: b.stats, remaining: b.duration, duration: b.duration });
      return this._say('buff', 'ok', list);
    }

    _say(kind, result, list) {
      if (this.onUse) this.onUse(kind, result, list);
      return result;
    }

    // für abilities._recomputeBuffs (jedes Bild, keine neue Liste)
    activeStats() {
      return this.active;
    }

    // Anzeige im HUD (Objekt wird wiederverwendet)
    hudInfo() {
      const t = this.tower, P = this.data.potion, h = this.hud, run = t.run;
      h.potionStock = t.purchases.counts['stock_' + P.id] || 0;
      h.potionUsed = run ? run.consumables[P.id] || 0 : 0;
      h.potionMax = P.perRun;
      h.potionCd = this.potionCd;
      h.potionCdMax = P.cooldown;
      let n = 0;
      for (const b of this.data.buffs) if ((t.purchases.counts['stock_' + b.id] || 0) > 0 && !(run && run.consumables[b.id])) n++;
      h.buffStock = n;
      return h;
    }
  }

  G.TowerConsumables = TowerConsumables;
})();
