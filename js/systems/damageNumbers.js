// Aufsteigende Schadenszahlen und kurze Hinweise in der Welt (gepoolt).
// Seit 0.7: Treffer auf denselben Gegner werden kurz zu einer Zahl zusammengefasst (spawnHit), und die Zahl gleichzeitiger
// Schadenszahlen ist begrenzt (Krit-Zahlen haben Vorrang). Nur Anzeige – der Schaden selbst ändert sich nicht.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const STYLES = Object.freeze({
    normal: Object.freeze({ font: 'bold 15px system-ui, sans-serif', color: '#ffffff', life: 0.7 }),
    crit: Object.freeze({ font: 'bold 22px system-ui, sans-serif', color: '#ffd23f', life: 0.9 }),
    info: Object.freeze({ font: 'bold 14px system-ui, sans-serif', color: '#8fc8ff', life: 0.9 }),
    player: Object.freeze({ font: 'bold 16px system-ui, sans-serif', color: '#ff5a5a', life: 0.8 }),
    heal: Object.freeze({ font: 'bold 15px system-ui, sans-serif', color: '#5ee08a', life: 0.9 }),
    gold: Object.freeze({ font: 'bold 13px system-ui, sans-serif', color: '#ffd23f', life: 0.9 }),
    dot: Object.freeze({ font: 'bold 12px system-ui, sans-serif', color: '#ffae5a', life: 0.6 }),
    'item-normal': Object.freeze({ font: 'bold 13px system-ui, sans-serif', color: '#c9d1d9', life: 1.4 }),
    'item-epic': Object.freeze({ font: 'bold 14px system-ui, sans-serif', color: '#b072ff', life: 1.6 }),
    'item-legendary': Object.freeze({ font: 'bold 16px system-ui, sans-serif', color: '#ffb020', life: 2 }),
    'item-mimo': Object.freeze({ font: 'bold 18px system-ui, sans-serif', color: '#ff7ad9', life: 2.6 }),
  });

  class DamageNumbers {
    // opts: { merge (s), cap, critExtra } – Werte aus G.config.combat
    constructor(maxCount, opts) {
      this.pool = new G.Pool(
        () => ({ x: 0, y: 0, vx: 0, text: '', style: STYLES.normal, life: 0, pop: false, owner: null, value: 0, age: 0, born: 0, crit: false, hit: false }),
        32,
        maxCount
      );
      this.enabled = true; // Einstellung "Schadenszahlen" (Hinweise wie Item-Funde bleiben immer sichtbar)
      const o = opts || {};
      this.merge = o.merge || 0;
      this.cap = o.cap || Infinity;
      this.critExtra = o.critExtra || 0;
      this.nearFade = o.nearFade || 0; // Zahlen näher als dieser Abstand zur Spielfigur blasser (Mitte bleibt lesbar)
      this.nearAlpha = o.nearAlpha === undefined ? 1 : o.nearAlpha;
      this.hits = 0; // aktive Schadenszahlen (normal, Krit, Brand/Gift)
    }

    // Schadenszahl an einem Gegner: innerhalb von merge Sekunden derselbe Gegner + gleiche Art (Krit/normal) → Zahl wird größer
    spawnHit(owner, x, y, amount, crit) {
      if (!this.enabled) return;
      const active = this.pool.active;
      if (this.merge > 0 && owner) {
        for (let i = active.length - 1; i >= 0; i--) {
          const n = active[i];
          if (n.owner !== owner || n.crit !== crit || n.age > this.merge) continue;
          n.value += amount;
          n.text = crit ? n.value + '!' : String(n.value);
          n.x = x; // bleibt am Gegner statt hochzuwandern
          n.y = y;
          n.age = 0;
          n.life = n.style.life; // Aufploppen nur beim ersten Erscheinen (born), sonst wird die Mitte unruhig
          return;
        }
      }
      const n = this.spawn(x, y, crit ? amount + '!' : String(amount), crit ? 'crit' : 'normal');
      if (!n) return;
      n.owner = owner;
      n.value = amount;
      n.crit = crit;
    }

    spawn(x, y, text, styleName) {
      const dmg = styleName === 'normal' || styleName === 'crit' || styleName === 'dot';
      if (!this.enabled && dmg) return null;
      // Gedränge: Schadenszahlen begrenzen (Krit hat Vorrang), Hinweise wie Item-Funde nie
      if (dmg && this.hits >= this.cap + (styleName === 'crit' ? this.critExtra : 0)) return null;
      const n = this.pool.acquire();
      if (!n) return null; // Limit erreicht: lieber eine Zahl weglassen als ruckeln
      n.x = x;
      n.y = y;
      n.vx = (Math.random() - 0.5) * 30;
      n.text = text;
      n.style = STYLES[styleName] || STYLES.normal;
      n.life = n.style.life;
      n.pop = styleName === 'crit';
      n.owner = null;
      n.value = 0;
      n.age = 0;
      n.born = 0;
      n.crit = false;
      n.hit = dmg;
      if (dmg) this.hits++;
      return n;
    }

    update(dt) {
      const active = this.pool.active;
      for (let i = active.length - 1; i >= 0; i--) {
        const n = active[i];
        n.life -= dt;
        n.age += dt;
        n.born += dt;
        if (n.life <= 0) {
          if (n.hit) this.hits--;
          n.owner = null; // keinen Gegner festhalten
          n.hit = false;
          this.pool.releaseAt(i);
          continue;
        }
        n.x += n.vx * dt;
        n.y -= 45 * dt;
      }
    }

    // px/py: Spielfigur (optional) – Zahlen in ihrer Nähe blasser, damit Warnungen in der Mitte sichtbar bleiben
    render(ctx, px, py) {
      const active = this.pool.active;
      if (active.length === 0) return;
      const near = this.nearFade > 0 && px !== undefined ? this.nearFade * this.nearFade : 0;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // dunkle Kontur (0.7 M4): Zahlen bleiben auf hellen Böden und über Effekten lesbar
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(10, 6, 24, 0.92)';
      for (let i = 0; i < active.length; i++) {
        const n = active[i];
        ctx.globalAlpha = Math.min(1, n.life / (n.style.life * 0.4));
        if (near && n.hit) {
          const dx = n.x - px, dy = n.y - py;
          if (dx * dx + dy * dy < near) ctx.globalAlpha *= this.nearAlpha;
        }
        ctx.font = n.style.font;
        ctx.fillStyle = n.style.color;
        if (n.pop) {
          // Krit: kurzes "Aufploppen" (groß → normal in den ersten 0,15 s, nach dem Zusammenfassen erneut)
          const age = n.born;
          const s = age < 0.15 ? 1.7 - (age / 0.15) * 0.7 : 1;
          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.scale(s, s);
          ctx.strokeText(n.text, 0, 0);
          ctx.fillText(n.text, 0, 0);
          ctx.restore();
          continue;
        }
        ctx.strokeText(n.text, n.x, n.y);
        ctx.fillText(n.text, n.x, n.y);
      }
      ctx.globalAlpha = 1;
      ctx.lineJoin = 'miter';
    }

    clear() {
      const active = this.pool.active;
      for (let i = 0; i < active.length; i++) { active[i].owner = null; active[i].hit = false; }
      this.pool.releaseAll();
      this.hits = 0;
    }
  }

  G.DamageNumbers = DamageNumbers;
})();
