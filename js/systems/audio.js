// Klänge per Web Audio (keine Audiodateien nötig → läuft auch per file://).
// Lautstärke: Gesamt × Gruppe (sfx/ui/ambient). Gleiche Klänge werden gedrosselt (minGap).
// Klangkulisse (0.6 T2 Teil 3b): setAmbience(def) je Turm-Bereich (Daten zone.ambience): Grollen aus zwei Oszillatoren + Tiefpass +
// langsamem LFO (einmal angelegt, danach nur Frequenz-/Lautstärke-Rampen), Knistern und ferne Hammerschläge als kurze Stimmen
// (updateAmbience im Spiel-Update, Zähler), Klang beim Betreten (ambienceEnter). Pause → Grollen leise (holdAmbience).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  class AudioSystem {
    constructor({ data, settings }) {
      this.data = data;
      this.settings = settings;
      this.ctx = null;
      this.master = null;
      this.groups = {};
      this.noiseBuffer = null;
      this.lastPlayed = Object.create(null);
      this.voiceEnds = []; // Endzeiten laufender Stimmen (zeitbasiert, unabhängig von onended)
      this.maxVoices = 24;
      this.amb = null;        // aktuelle Klangkulisse (Daten) oder null
      this.ambNodes = null;   // Grollen: { o1, o2, lp, gain, lfo, lfoGain, far } – einmal angelegt, wiederverwendet
      this.ambHold = false;   // Pause: Grollen leise, kein Knistern/Hämmern
      this.ambCrackle = 0;    // s bis zum nächsten Knistern
      this.ambHammer = 0;     // s bis zur nächsten Schlagfolge
      this.ambHits = 0;       // restliche Schläge der laufenden Folge
      // Browser erlauben Ton erst nach einer Nutzeraktion
      const unlock = () => {
        this._init();
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      };
      window.addEventListener('pointerdown', unlock, true);
      window.addEventListener('keydown', unlock, true);
      if (settings) settings.onChange(() => this.applyVolume());
    }

    _init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
      } catch (e) {
        return;
      }
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      for (const g of ['sfx', 'ui', 'ambient']) {
        this.groups[g] = this.ctx.createGain();
        this.groups[g].connect(this.master);
      }
      // 1 s weißes Rauschen, wird für alle Rauschklänge wiederverwendet
      const len = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      this.applyVolume();
      this._ambApply(); // Klangkulisse, die vor dem ersten Ton gesetzt wurde
    }

    applyVolume() {
      if (!this.ctx || !this.settings) return;
      const s = this.settings;
      this.master.gain.value = s.get('masterVolume');
      this.groups.sfx.gain.value = s.get('sfxVolume');
      this.groups.ui.gain.value = s.get('uiVolume');
      this.groups.ambient.gain.value = s.get('ambientVolume');
    }

    // Klangkulisse setzen (Raumwechsel, Ereignis); null = aus. Ohne AudioContext nur merken.
    setAmbience(def) {
      this.amb = def || null;
      this.ambCrackle = 0.5;
      this.ambHammer = def && def.hammer ? def.hammer.every[0] * 0.5 : 0;
      this.ambHits = 0;
      this._ambApply();
    }

    holdAmbience(on) {
      this.ambHold = !!on;
      this._ambApply();
    }

    _ambApply() {
      if (!this.ctx) return;
      const def = this.amb;
      if (def && def.drone && !this.ambNodes) this._ambBuild();
      const N = this.ambNodes;
      if (!N) return;
      const now = this.ctx.currentTime;
      const D = def && def.drone;
      const v = D ? D.v * (this.ambHold ? 0.25 : 1) : 0;
      N.gain.gain.cancelScheduledValues(now);
      N.gain.gain.setValueAtTime(N.gain.gain.value, now);
      N.gain.gain.linearRampToValueAtTime(v, now + 1.2);
      if (D) {
        N.o1.frequency.setTargetAtTime(D.f[0], now, 0.4);
        N.o2.frequency.setTargetAtTime(D.f[1], now, 0.4);
        N.lp.frequency.setTargetAtTime(D.lowpass, now, 0.4);
        N.lfo.frequency.setValueAtTime(D.lfo, now);
      }
      N.lfoGain.gain.setTargetAtTime(D ? v * D.depth : 0, now, 0.4); // Schwellen geht mit der Lautstärke (aus → 0)
      if (def && def.hammer) N.far.frequency.setValueAtTime(def.hammer.far, now);
    }

    _ambBuild() {
      const c = this.ctx;
      const out = this.groups.ambient;
      const gain = c.createGain();
      gain.gain.value = 0;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 170;
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.connect(lp);
      o2.connect(lp);
      lp.connect(gain);
      gain.connect(out);
      const lfo = c.createOscillator(); // langsames Schwellen des Grollens
      const lfoGain = c.createGain();
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      const far = c.createBiquadFilter(); // „fern“: alle Hammerschläge laufen durch diesen Tiefpass
      far.type = 'lowpass';
      far.frequency.value = 900;
      far.connect(out);
      o1.start();
      o2.start();
      lfo.start();
      this.ambNodes = { o1, o2, lp, gain, lfo, lfoGain, far };
    }

    // Spiel-Update (fester Zeitschritt): Knistern und ferne Hammerschläge planen. Zufall nur als Zahl, keine Allokation außer
    // den kurzen Stimmen selbst (Stimmenlimit wie alle Klänge).
    updateAmbience(dt) {
      const def = this.amb;
      if (!def || this.ambHold || !this.ctx || this.ctx.state !== 'running') return;
      if (this.settings && (this.settings.get('masterVolume') <= 0 || this.settings.get('ambientVolume') <= 0)) return;
      if (!this.ambNodes && def.drone) this._ambApply();
      const out = this.groups.ambient;
      const now = this.ctx.currentTime;
      const C = def.crackle;
      if (C && (this.ambCrackle -= dt) <= 0) {
        this.ambCrackle = (0.3 + Math.random() * 1.4) / C.rate;
        if (this._voiceFree(now)) {
          const d = C.d[0] + Math.random() * (C.d[1] - C.d[0]);
          const f = C.f[0] + Math.random() * (C.f[1] - C.f[0]);
          this._noise(out, f, f * 0.8, now, d, C.v * (0.5 + Math.random() * 0.5));
        }
      }
      const H = def.hammer;
      if (H && (this.ambHammer -= dt) <= 0) {
        if (this.ambHits <= 0) this.ambHits = H.hits[0] + Math.floor(Math.random() * (H.hits[1] - H.hits[0] + 1));
        this.ambHits--;
        this.ambHammer = this.ambHits > 0 ? H.gap * (0.9 + Math.random() * 0.2) : H.every[0] + Math.random() * (H.every[1] - H.every[0]);
        if (this._voiceFree(now) && this.ambNodes) {
          const far = this.ambNodes.far;
          this._tone(far, 'triangle', H.f, H.f * 0.97, now, 0.35, H.v, 0.6); // Klang des Metalls + Rauschanteil
          this._tone(far, 'sine', H.f * 2.76, H.f * 2.7, now, 0.18, H.v * 0.35);
        }
      }
    }

    // Kurzer Klang beim Betreten eines Raums (tiefes Aufschwellen mit Rauschen)
    ambienceEnter() {
      const E = this.amb && this.amb.enter;
      if (!E || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (!this._voiceFree(now)) return;
      const out = this.groups.ambient;
      this._tone(out, 'sine', E.f[0], E.f[1], now, E.d, E.v, 0.3);
    }

    _voiceFree(now) {
      if (this.voiceEnds.length >= this.maxVoices) this.voiceEnds = this.voiceEnds.filter((t) => t > now);
      return this.voiceEnds.length < this.maxVoices;
    }

    play(id, volumeScale) {
      const def = this.data.sounds[id];
      if (!def || !this.ctx || this.ctx.state !== 'running') return false;
      if (this.settings && this.settings.get('masterVolume') <= 0) return false;
      const now = this.ctx.currentTime;
      if (now - (this.lastPlayed[id] || -1) < (def.minGap || 0)) return false;
      if (this.voiceEnds.length >= this.maxVoices) this.voiceEnds = this.voiceEnds.filter((t) => t > now);
      if (this.voiceEnds.length >= this.maxVoices) return false;
      this.lastPlayed[id] = now;
      const out = this.groups[def.group] || this.groups.sfx;
      const vol = def.v * (volumeScale === undefined ? 1 : volumeScale);
      if (def.notes) {
        for (let i = 0; i < def.notes.length; i++) {
          this._tone(out, def.type, def.notes[i], def.notes[i], now + i * def.d * 0.8, def.d * 1.6, vol * 0.8, def.noise);
        }
      } else if (def.type === 'noise') {
        this._noise(out, def.f[0], def.f[1], now, def.d, vol);
      } else {
        this._tone(out, def.type, def.f[0], def.f[1], now, def.d, vol, def.noise);
      }
      return true;
    }

    _envelope(gain, start, dur, vol) {
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + Math.min(0.01, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    }

    _track(node, end) {
      this.voiceEnds.push(end);
      node.stop(end + 0.02);
    }

    get playing() {
      return this.voiceEnds.length;
    }

    _tone(out, type, f0, f1, start, dur, vol, noise) {
      const c = this.ctx;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, start);
      if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur);
      this._envelope(gain, start, dur, vol);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      this._track(osc, start + dur);
      if (noise) this._noise(out, f0 * 2, f1 * 2, start, dur * 0.7, vol * noise);
    }

    _noise(out, f0, f1, start, dur, vol) {
      const c = this.ctx;
      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.2;
      filter.frequency.setValueAtTime(Math.max(40, f0), start);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, f1), start + dur);
      const gain = c.createGain();
      this._envelope(gain, start, dur, vol);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(start, Math.random() * 0.5);
      this._track(src, start + dur);
    }
  }

  G.AudioSystem = AudioSystem;
})();
