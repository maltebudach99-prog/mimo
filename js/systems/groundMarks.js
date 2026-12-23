// Bodenspuren (seit 0.5 C Teil 3): verblassende Abdrücke am Boden – Pfoten der Fuchsgestalt, Fuchsfeuer-Brandflecken.
// Reine Anzeige, gepoolt, Obergrenze je Effektqualität (artStyle.feel.groundMarks: Niedrig 0 / Mittel 24 / Hoch 48).
// Ist der Pool voll, ersetzt die neue Spur die älteste. Zeichnen über drawKit.groundMark (unter Gegnern).
// Quellen: Elemente mit `mark` (js/data/effects.js, Explosionen über combat.groundMarks) und
// Pfotenspur der Verwandlung (artStyle.fox.awakenForm, trackPlayer).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class GroundMarks {
    constructor() {
      const max = G.artStyle.feel.groundMarks.high;
      this.pool = new G.Pool(() => ({ kind: '', x: 0, y: 0, rot: 0, size: 1, color: '', life: 0, maxLife: 1 }), 16, max);
      this.limit = max;
      this._stepDist = 0;  // zurückgelegter Weg seit dem letzten Pfotenabdruck
      this._side = 1;      // abwechselnd links/rechts
      this._lastX = NaN;
      this._lastY = NaN;
    }

    // quality: Schlüssel aus effectData.quality (low/medium/high)
    setQuality(quality) {
      const table = G.artStyle.feel.groundMarks;
      this.limit = table[quality] !== undefined ? table[quality] : table.high;
      while (this.pool.active.length > this.limit) this.pool.releaseAt(this._oldest());
    }

    // Index der ältesten Spur (kleinste Restzeit; der Pool tauscht beim Freigeben, die Reihenfolge ist nicht das Alter)
    _oldest() {
      const list = this.pool.active;
      let best = 0;
      for (let i = 1; i < list.length; i++) if (list[i].life < list[best].life) best = i;
      return best;
    }

    add(kind, x, y, rot, size, color) {
      if (this.limit <= 0) return null;
      if (this.pool.active.length >= this.limit) this.pool.releaseAt(this._oldest()); // älteste Spur weicht
      const m = this.pool.acquire();
      if (!m) return null;
      m.kind = kind;
      m.x = x;
      m.y = y;
      m.rot = rot;
      m.size = size;
      m.color = color;
      m.maxLife = m.life = G.artStyle.feel.markLife;
      return m;
    }

    // Spur eines Elements (effectData.elements[id].mark) an einer Explosion; Elemente ohne `mark` hinterlassen nichts
    addElement(element, x, y, radius) {
      const el = element && G.drawKit.elementLook(element); // Optik je Klasse (0.7 F2)
      if (!el || !el.mark) return;
      this.add(el.mark, x, y, 0, Math.max(6, radius * 0.45), el.color);
    }

    // Pfotenspur, solange der Spieler in der Fuchsgestalt läuft (nur Optik)
    trackPlayer(player) {
      const look = player.foxLook;
      const fox = G.artStyle.fox;
      if (!look || !player.buffs || player.buffs.transformForm !== fox.awakenForm) {
        this._lastX = NaN;
        return;
      }
      if (this._lastX !== this._lastX) { // NaN: Start einer neuen Spur
        this._lastX = player.x;
        this._lastY = player.y;
        this._stepDist = 0;
        return;
      }
      const dx = player.x - this._lastX, dy = player.y - this._lastY;
      this._lastX = player.x;
      this._lastY = player.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= 0 || d > 200) return; // Stillstand oder Sprung (Teleport)
      this._stepDist += d;
      const paw = G.artStyle.feel.paw;
      if (this._stepDist < paw.step) return;
      this._stepDist = 0;
      const rot = Math.atan2(dy, dx);
      const s = this._side * paw.spread;
      this._side = -this._side;
      this.add('paw', player.x - Math.sin(rot) * s, player.y + Math.cos(rot) * s, rot, fox.awakenScale * paw.size, fox.colors.fire);
    }

    clear() {
      this.pool.releaseAll();
      this._lastX = NaN;
    }

    update(dt) {
      const list = this.pool.active;
      for (let i = list.length - 1; i >= 0; i--) {
        list[i].life -= dt;
        if (list[i].life <= 0) this.pool.releaseAt(i);
      }
    }

    render(ctx, viewX, viewY, viewW, viewH) {
      const list = this.pool.active;
      if (!list.length) return;
      const kit = G.drawKit;
      const x0 = viewX - 40, y0 = viewY - 40, x1 = viewX + viewW + 40, y1 = viewY + viewH + 40;
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        if (m.x < x0 || m.x > x1 || m.y < y0 || m.y > y1) continue;
        kit.groundMark(ctx, m, m.life / m.maxLife);
      }
    }
  }

  G.GroundMarks = GroundMarks;
})();
