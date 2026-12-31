// Porträt-Einblendung beim Auslösen der Ultimativen (ca. 0,5 s, das Spiel läuft weiter).
// Schräger Streifen am linken oder rechten Rand. Er verdeckt nie Bildmitte, HUD oder Vorwarnungen: Liegt am linken Rand eine
// Vorwarnung, kommt er rechts, sonst gar nicht; taucht währenddessen eine auf, verschwindet er sofort.
// Bild: classes.js portraitUltimate (hell/dunkel nach dem dunklen Weg) bzw. portrait, nur das der gespielten Klasse, vorher dekodiert.
// Rahmen: classes.js portraitFrame (hell/dunkel), sonst Gold aus css/style.css.
// Fehlt es, passiert nichts.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DURATION = 550;
  const PAD = 8;

  class UltimatePortrait {
    constructor({ settings, camera, enemySystem }) {
      this.settings = settings;
      this.camera = camera;
      this.enemySystem = enemySystem;
      this.root = document.getElementById('ultimate-portrait');
      this.img = this.root ? this.root.querySelector('img') : null;
      this.reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
      this.src = '';
      this.ready = false;
      this.pending = null;   // Dekodieren des aktuellen Bilds (Promise), solange es läuft
      this.side = null;      // 'left' | 'right', solange sichtbar
      this.animation = null;
      this.rects = { left: null, right: null }; // Bildschirmflächen des Streifens, nur bei Größenänderung neu
      window.addEventListener('resize', () => { this.rects.left = this.rects.right = null; });
    }

    // Bild der gespielten Klasse vorbereiten (Klassenwahl, Laden, Wechsel des dunklen Wegs). path: player.darkPath()
    load(classId, path) {
      const def = classId && G.classes[classId];
      const ult = def && def.portraitUltimate;
      const src = (ult && (path === 'eclipse' ? ult.dark : ult.light)) || (def && def.portrait) || '';
      const fr = def && def.portraitFrame;
      if (this.root) this.root.style.backgroundColor = (fr && (path === 'eclipse' ? fr.dark : fr.light)) || ''; // leer = Gold aus dem CSS
      if (src === this.src || !this.img) return this.pending || Promise.resolve(this.ready); // gleiches Bild: laufendes Dekodieren abwarten
      this.src = src;
      this.ready = false;
      this.pending = null;
      if (!src) return Promise.resolve(false);
      const img = this.img;
      img.src = src;
      const decoded = img.decode ? img.decode() : new Promise((ok, fail) => { img.onload = ok; img.onerror = fail; });
      return (this.pending = decoded.then(() => { if (this.src === src) this.ready = true; return this.src === src && this.ready; }, () => false));
    }

    show() {
      if (!this.ready || !this.settings.get('ultimatePortrait') || !this.root.animate) return false;
      this.hide();
      const side = !this._blocked('left') ? 'left' : !this._blocked('right') ? 'right' : null;
      if (!side) return false;
      this.side = side;
      this.root.className = side;
      const off = side === 'left' ? 'translateX(-100%)' : 'translateX(100%)';
      const frames = this.reduced.matches
        ? [{ opacity: 0.92 }, { opacity: 0.92 }]
        : [{ opacity: 0, transform: off }, { opacity: 0.95, transform: 'none', offset: 0.2 }, { opacity: 0.95, transform: 'none', offset: 0.78 }, { opacity: 0, transform: off }];
      const a = this.animation = this.root.animate(frames, { duration: DURATION, easing: 'ease-out' });
      a.onfinish = () => { if (this.animation === a) this.hide(); };
      return true;
    }

    hide() {
      if (this.animation) this.animation.cancel();
      this.animation = null;
      this.side = null;
    }

    // Im Logik-Tick, nur während der Einblendung: neue Vorwarnung darunter → sofort weg
    update() {
      if (this.side && this._blocked(this.side)) this.hide();
    }

    _rect(side) {
      let r = this.rects[side];
      if (!r) {
        const w = this.root.offsetWidth;
        const x = side === 'left' ? 0 : window.innerWidth - w;
        r = this.rects[side] = { x0: x - PAD, x1: x + w + PAD, y0: this.root.offsetTop - PAD, y1: this.root.offsetTop + this.root.offsetHeight + PAD };
      }
      return r;
    }

    // Liegt eine Vorwarnung (Bodenkreis, Nahkampf, Ansturm, Explosion, Zauber) unter dem Streifen?
    _blocked(side) {
      const r = this._rect(side);
      const cx = this.camera.renderX;
      const cy = this.camera.renderY;
      const hit = (x, y, radius) => {
        const dx = x - cx - Math.max(r.x0, Math.min(r.x1, x - cx));
        const dy = y - cy - Math.max(r.y0, Math.min(r.y1, y - cy));
        return dx * dx + dy * dy <= radius * radius;
      };
      const aoes = this.enemySystem.groundAoes.active;
      for (let i = 0; i < aoes.length; i++) if (hit(aoes[i].x, aoes[i].y, aoes[i].radius)) return true;
      const list = this.enemySystem.enemies;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        const a = e.action;
        if (!e.alive || !a || (e.state !== 'windup' && e.state !== 'charge')) continue;
        if (a.type === 'charge') {
          const len = a.speed * a.duration + e.radius;
          for (let d = 0; d <= len; d += 20) if (hit(e.x + e.chargeDirX * d, e.y + e.chargeDirY * d, e.radius + 10)) return true;
        } else if (hit(e.x, e.y, a.type === 'melee' ? (a.aoe || a.range) + e.radius + 16 : a.type === 'explode' ? a.radius : e.radius + 24)) return true;
      }
      return false;
    }
  }

  G.UltimatePortrait = UltimatePortrait;
})();
