// Controller (Gamepad API). Wird einmal pro Bild abgefragt (GameLoop.onFrame), auch in Pausen – nicht in update().
//   linker Stick  → input.virtualAxis (wie der Touch-Joystick)
//   rechter Stick → Zielrichtung, Auslenkung = Zielentfernung (aimPoint)
//   in Menüs      → Steuerkreuz/linker Stick: onNav(richtung) mit Wiederholung, rechter Stick: onScroll(pixel)
//   Knöpfe        → Aktionen laut G.controls.pad(); gehaltener Angriff → input.padAttack, alles andere einmal über onPress(aktion)
// Nur Controller mit Standard-Zuordnung, sonst lägen die Knöpfe je Browser falsch.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DEG = Math.PI / 180;
  const NAV = ['navLeft', 'navRight', 'navUp', 'navDown'];
  const DIRS = ['left', 'right', 'up', 'down'];
  const PLAYSTATION = /054c|playstation|dualsense|dualshock/i;

  class Gamepad {
    // isPlaying(): Kampf läuft; onPress(aktion); onConnect(); onLost(); onUnsupported(); source/hasFocus: für Tests ersetzbar
    constructor({ controls, input, settings, isPlaying, onPress, onNav, onScroll, onConnect, onLost, onUnsupported, source, hasFocus }) {
      this.controls = controls;
      this.data = controls.data;
      this.input = input;
      this.settings = settings;
      this.isPlaying = isPlaying;
      this.onPress = onPress;
      this.onNav = onNav;
      this.onScroll = onScroll;
      this.onConnect = onConnect;
      this.onLost = onLost;
      this.onUnsupported = onUnsupported;
      this.source = source || (() => (navigator.getGamepads ? navigator.getGamepads() : []));
      this.hasFocus = hasFocus || (() => document.hasFocus());
      this.index = -1;          // benutzter Controller
      this.warned = new Set();  // Hinweis „nicht unterstützt“ je Controller nur einmal
      this.names = Object.keys(this.data.padButtons);
      this.pressed = {};        // Knopfname → im letzten Bild gedrückt
      this.actionIds = Object.keys(this.data.actions).filter((id) => id !== 'attack' && !NAV.includes(id));
      this.wasPlaying = false;
      this.navDir = null;       // gehaltene Richtung im Menü
      this.navWait = false;     // Stick war beim Öffnen des Menüs schon ausgelenkt → erst loslassen
      this.navNext = 0;
      this.lastPoll = 0;
      this.left = { x: 0, y: 0, mag: 0 };
      this.right = { x: 0, y: 0, mag: 0 };
      this.moving = false;
      this.angle = 0;           // letzte Zielrichtung
    }

    _down(pad, name) {
      const b = pad.buttons[this.data.padButtons[name]];
      return !!b && (b.pressed || b.value >= this.data.pad.triggerPress);
    }

    // Runde Totzone; danach wächst der Wert wieder ab 0
    _stick(out, pad, i) {
      const P = this.data.pad;
      const dz = Math.max(P.deadzoneMin, Math.min(P.deadzoneMax, this.settings.get('deadzone')));
      const x = pad.axes[i] || 0;
      const y = pad.axes[i + 1] || 0;
      const m = Math.sqrt(x * x + y * y);
      if (m <= dz) {
        out.x = out.y = out.mag = 0;
        return;
      }
      out.mag = (Math.min(1, m) - dz) / (1 - dz);
      out.x = (x / m) * out.mag;
      out.y = (y / m) * out.mag;
    }

    // Benutzten Controller wählen: der bisherige, außer ein anderer wird gerade bedient
    _choose(pads) {
      let current = null;
      let other = null;
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i];
        if (!p || !p.connected) continue;
        if (p.mapping !== 'standard') {
          if (!this.warned.has(p.id)) {
            this.warned.add(p.id);
            if (this.onUnsupported) this.onUnsupported();
          }
          continue;
        }
        if (p.index === this.index) current = p;
        else if (!other && this._busy(p)) other = p;
      }
      return other || current;
    }

    _busy(p) {
      for (let i = 0; i < this.names.length; i++) if (this._down(p, this.names[i])) return true;
      for (let i = 0; i < 4; i++) if (Math.abs(p.axes[i] || 0) > 0.6) return true;
      return false;
    }

    poll() {
      let pads;
      try {
        pads = this.source() || [];
      } catch (err) {
        return; // Browser/Einbettung verbietet den Zugriff
      }
      const pad = this._choose(pads);
      if (!pad) {
        if (this.index >= 0) this._lost();
        return;
      }
      if (pad.index !== this.index) {
        const first = this.index < 0;
        this.index = pad.index;
        this.pressed = {};
        this.controls.setDevice('pad', PLAYSTATION.test(pad.id) ? 'playstation' : 'xbox'); // richtige Namen schon in der Meldung
        if (first && this.onConnect) this.onConnect();
      }
      const focus = this.hasFocus();
      this._stick(this.left, pad, 0);
      this._stick(this.right, pad, 2);
      const playing = focus && this.isPlaying();
      let used = this.left.mag > 0 || this.right.mag > 0;

      // Knöpfe: Wechsel auf „gedrückt“ löst die Aktion einmal aus (ohne Fokus nur den Zustand merken)
      let hits = null;
      for (let i = 0; i < this.names.length; i++) {
        const name = this.names[i];
        const down = this._down(pad, name);
        if (down && !this.pressed[name]) (hits || (hits = [])).push(name);
        this.pressed[name] = down;
        if (down) used = true;
      }
      if (focus && used) {
        this.input.aimSource = 'pad';
        this.controls.setDevice('pad', PLAYSTATION.test(pad.id) ? 'playstation' : 'xbox');
      }
      this._writeMove(playing);
      this.input.padAttack = playing && this._held('attack');
      if (this.controls.capture) { // Knopf wird gerade neu belegt: nichts auslösen, Gehaltenes erst loslassen
        this.navWait = true;
        if (hits && focus) this.controls.capture('pad', hits[0]);
        return;
      }
      if (hits && focus) {
        // Bereich vor dem ersten Druck festhalten: Ein Knopf, der ein Menü öffnet, wirkt nicht gleich auch darin
        const context = playing ? 'game' : 'menu';
        for (const name of hits) {
          for (const id of this.actionIds) {
            const c = this.controls.contextOf('pad', id);
            if ((c === context || c === 'global') && this.controls.pad(id).includes(name)) this.onPress(id);
          }
        }
      }
      this._menuInput(playing || !focus);
    }

    // Menüs: Auswahl mit Wiederholung beim Halten, Scrollen mit dem rechten Stick
    _menuInput(off) {
      const P = this.data.pad;
      const now = performance.now();
      const dt = Math.min(50, now - this.lastPoll) / 1000;
      this.lastPoll = now;
      if (off) {
        this.wasPlaying = true;
        this.navDir = null;
        return;
      }
      // Fenster mit eigener Stick-Bedienung (große Dungeon-Karte, 0.10 D2f): Sticks gehören dann ihm, keine Auswahl/kein Scrollen
      if (this.stickHook && this.stickHook(this.left, this.right, dt)) { this.navDir = null; return; }
      const s = this.left;
      let dir = null;
      for (let i = 0; i < 4; i++) if (this._held(NAV[i])) dir = DIRS[i];
      if (!dir && s.mag > P.navStick) dir = Math.abs(s.x) > Math.abs(s.y) ? (s.x < 0 ? 'left' : 'right') : s.y < 0 ? 'up' : 'down';
      if (this.wasPlaying) this.navWait = true;
      this.wasPlaying = false;
      if (!dir) this.navWait = false;
      if (this.navWait) dir = null;
      const fresh = dir !== this.navDir;
      this.navDir = dir;
      if (dir && (fresh || now >= this.navNext)) {
        this.navNext = now + (fresh ? P.navDelay : P.navRepeat);
        this.onNav(dir);
      }
      if (this.right.mag > 0) this.onScroll(this.right.y * P.scrollSpeed * dt);
    }

    _held(action) {
      const list = this.controls.pad(action);
      for (let i = 0; i < list.length; i++) if (this.pressed[list[i]]) return true;
      return false;
    }

    // Nur schreiben, solange der Stick benutzt wird (und einmal beim Loslassen) – sonst gehört die Achse dem Touch-Joystick
    _writeMove(playing) {
      const v = this.input.virtualAxis;
      const on = playing && this.left.mag > 0;
      if (on) {
        v.active = true;
        v.x = this.left.x;
        v.y = this.left.y;
      } else if (this.moving) {
        v.active = false;
        v.x = v.y = 0;
      }
      this.moving = on;
    }

    _lost() {
      this.index = -1;
      this.pressed = {};
      this.left.x = this.left.y = this.left.mag = 0;
      this.right.x = this.right.y = this.right.mag = 0;
      this._writeMove(false);
      this.input.padAttack = false;
      if (this.onLost) this.onLost();
    }

    // Zielpunkt in Weltkoordinaten. Ohne rechten Stick: Laufrichtung, sonst letzte Richtung.
    // groups: Listen möglicher Ziele für die Zielhilfe
    aimPoint(player, groups, out) {
      const P = this.data.pad;
      const aiming = this.right.mag > 0;
      if (aiming) this.angle = Math.atan2(this.right.y, this.right.x);
      else if (this.left.mag > 0) this.angle = Math.atan2(this.left.y, this.left.x);
      const dist = aiming ? P.aimMin + this.right.mag * (P.aimMax - P.aimMin) : P.aimIdle;
      const a = this.settings.get('aimAssist') && (aiming || this.input.padAttack) ? this.angle + this._assist(player, groups, this.angle) : this.angle;
      out.x = player.x + Math.cos(a) * dist;
      out.y = player.y + Math.sin(a) * dist;
      return out;
    }

    // Leichter Winkelzug zum Ziel, das der Richtung am nächsten liegt (nur innerhalb von assistAngle, also nie mehr als das)
    _assist(player, groups, angle) {
      const P = this.data.pad;
      let best = P.assistAngle * DEG;
      let pull = 0;
      for (let g = 0; g < groups.length; g++) {
        const list = groups[g];
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          if (!t.isAlive()) continue;
          const dx = t.x - player.x;
          const dy = t.y - player.y;
          if (dx * dx + dy * dy > P.assistRange * P.assistRange) continue;
          const diff = G.classVisuals.normalizeAngle(Math.atan2(dy, dx) - angle);
          if (Math.abs(diff) > best) continue;
          if (G.obstacles.active && !G.obstacles.sight(player.x, player.y, t.x, t.y)) continue; // Turm-Raum: nicht hinter Säulen
          best = Math.abs(diff);
          pull = diff * P.assistStrength;
        }
      }
      return pull;
    }

    // Kurze Vibration (Stärke 0–1); nur, wenn gerade mit dem Controller gespielt wird
    rumble(strength, ms) {
      if (this.index < 0 || this.input.aimSource !== 'pad' || !this.settings.get('vibration')) return false;
      const pad = [...(this.source() || [])].find((p) => p && p.index === this.index);
      const motor = pad && pad.vibrationActuator;
      if (!motor || !motor.playEffect) return false;
      const s = Math.max(0, Math.min(1, strength));
      const r = motor.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * 0.6 });
      if (r && r.catch) r.catch(() => {}); // z. B. Controller gerade getrennt
      return true;
    }
  }

  G.Gamepad = Gamepad;
})();
