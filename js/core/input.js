// Eingabe: merkt sich gedrückte Tasten (per KeyboardEvent.code, layoutunabhängig), Maus und virtuelle Achse
// (Touch-Joystick, linker Controller-Stick). Welche Taste was bedeutet, steht in js/data/controls.js.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const BLOCK_DEFAULT = new Set(G.controlData.scrollKeys);

  function isTypingTarget(el) {
    return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  }

  class Input {
    // Dauerangriff: linke Maustaste, Finger, Angriffstaste oder Controller (padAttack setzt js/core/gamepad.js)
    attackHeld() {
      return this.mouse.leftDown || this.padAttack || G.controls.isHeld(this.down, 'attack');
    }

    // canvas: Mausposition wird relativ zu diesem Element gemessen, Angriffe nur per Klick darauf.
    constructor(canvas) {
      this.down = new Set();
      this.aimSource = 'mouse'; // womit zuletzt gezielt wurde: 'mouse' (auch Touch) | 'pad'
      this.padAttack = false;
      this.axis = { x: 0, y: 0 }; // wird wiederverwendet, keine Allokation pro Frame

      // Mausposition in Bildschirm-Koordinaten (CSS-Pixel, relativ zum Canvas)
      this.mouse = { x: 0, y: 0, hasPosition: false, leftDown: false };
      // Virtueller Joystick (Touch): analoge Richtung, Länge 0..1 (js/ui/touchControls.js)
      this.virtualAxis = { x: 0, y: 0, active: false };
      this.uiHit = null; // fn(x, y) → true: Klick gehört einer Schaltfläche auf dem Canvas (main.js), kein Angriff

      window.addEventListener('keydown', (e) => {
        if (isTypingTarget(e.target)) return;
        this.down.add(e.code);
        if (BLOCK_DEFAULT.has(e.code)) e.preventDefault();
      });
      window.addEventListener('keyup', (e) => this.down.delete(e.code));
      window.addEventListener('blur', () => this.clear());

      window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        // Browser melden auch ohne Bewegung „mousemove“ (z. B. wenn ein Menü schließt)
        if (x !== this.mouse.x || y !== this.mouse.y) this.aimSource = 'mouse';
        this.mouse.x = x;
        this.mouse.y = y;
        this.mouse.hasPosition = true;
      });
      canvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        const rect = canvas.getBoundingClientRect();
        if (this.uiHit && this.uiHit(e.clientX - rect.left, e.clientY - rect.top)) { // Schaltfläche der Kampfanzeige (main.js): kein Angriff
          e.preventDefault();
          return;
        }
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        this.mouse.hasPosition = true;
        this.mouse.leftDown = true;
        this.aimSource = 'mouse';
        e.preventDefault();
      });
      window.addEventListener('mouseup', (e) => {
        if (e.button === 0) this.mouse.leftDown = false;
      });
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    isDown(code) {
      return this.down.has(code);
    }

    clear() {
      this.down.clear();
      this.padAttack = false;
      this.mouse.leftDown = false;
    }

    // Bewegungsrichtung aus den Bewegungstasten, auf Länge 1 normiert.
    readMoveAxis() {
      let x = 0;
      let y = 0;
      const C = G.controls;
      if (C.isHeld(this.down, 'moveLeft')) x -= 1;
      if (C.isHeld(this.down, 'moveRight')) x += 1;
      if (C.isHeld(this.down, 'moveUp')) y -= 1;
      if (C.isHeld(this.down, 'moveDown')) y += 1;
      if (x !== 0 && y !== 0) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      if (x === 0 && y === 0 && this.virtualAxis.active) {
        x = this.virtualAxis.x;
        y = this.virtualAxis.y;
      }
      this.axis.x = x;
      this.axis.y = y;
      return this.axis;
    }
  }

  G.Input = Input;
})();
