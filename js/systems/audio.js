// Klänge per Web Audio (keine Audiodateien nötig → läuft auch per file://).
// Lautstärke: Gesamt × Gruppe (sfx/ui/ambient). Gleiche Klänge werden gedrosselt (minGap).
// Klangkulisse (0.6 T2 Teil 3b): setAmbience(def) je Turm-Bereich (Daten zone.ambience): Grollen aus zwei Oszillatoren + Tiefpass +
// langsamem LFO (einmal angelegt, danach nur Frequenz-/Lautstärke-Rampen), Knistern und ferne Hammerschläge als kurze Stimmen
// (updateAmbience im Spiel-Update, Zähler), Klang beim Betreten (ambienceEnter). Pause → Grollen leise (holdAmbience).
// T2 Teil 3c (B2–B5): Rauschbett `wash` (Rauschen mit Bandpass, langsames Schwellen, optional wandernder Filter = Wind; einmal angelegt)
// und Klang-Ereignisse AMB_CALLS mit gleichem Aufbau wie die Hammerschläge (hammer, drip, creak, thunder; seit 4a crack, bubble, bell;
// seit 4b hiss = Kolbenzischen B9, als wave 'noise'):
//   { every: [min, max] s, hits: [min, max], gap, f, f1 (Endfrequenz), d (Dauer), v, wave ('triangle' | 'sine' | 'sawtooth' | 'noise'),
//     noise (Rauschanteil), partial (Oberton, 0 = keiner), near (true = nicht durch den Fern-Tiefpass) } – Standard = Hammerschlag B1.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const AMB_CALLS = Object.freeze(['hammer', 'drip', 'creak', 'thunder', 'crack', 'bubble', 'bell', 'hiss']); // 4a: Eisknacken B6, Blubbern B7, Glocke B8; 4b: Kolbenzischen B9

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
      this.ambT = new Float32Array(AMB_CALLS.length); // je Klang-Ereignis: s bis zum nächsten Klang
      this.ambN = new Int8Array(AMB_CALLS.length);    // je Klang-Ereignis: restliche Klänge der laufenden Folge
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
      for (let i = 0; i < AMB_CALLS.length; i++) {
        const H = def ? def[AMB_CALLS[i]] : null;
        this.ambT[i] = H ? H.every[0] * 0.5 : 0;
        this.ambN[i] = 0;
      }
      this._ambApply();
    }

    holdAmbience(on) {
      this.ambHold = !!on;
      this._ambApply();
    }

    _ambApply() {
      if (!this.ctx) return;
      const def = this.amb;
      if (def && (def.drone || def.wash) && !this.ambNodes) this._ambBuild();
      const N = this.ambNodes;
      if (!N) return;
      const now = this.ctx.currentTime;
      const hold = this.ambHold ? 0.25 : 1;
      const D = def && def.drone;
      const v = D ? D.v * hold : 0;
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
      const Wd = def && def.wash; // Rauschbett (Wasser rauscht, Wind)
      const wv = Wd ? Wd.v * hold : 0;
      N.wGain.gain.cancelScheduledValues(now);
      N.wGain.gain.setValueAtTime(N.wGain.gain.value, now);
      N.wGain.gain.linearRampToValueAtTime(wv, now + 1.5);
      if (Wd) {
        N.wBp.frequency.setTargetAtTime(Wd.f, now, 0.4);
        N.wBp.Q.setValueAtTime(Wd.q || 0.7, now);
        N.wLfo.frequency.setValueAtTime(Wd.lfo, now);
      }
      N.wLfoGain.gain.setTargetAtTime(Wd ? wv * Wd.depth : 0, now, 0.4);
      N.wSweep.gain.setTargetAtTime(Wd && Wd.sweep ? Wd.sweep : 0, now, 0.4); // Wind: Filter wandert ± sweep Hz
      const far = def && (def.far || (def.hammer && def.hammer.far));
      if (far) N.far.frequency.setValueAtTime(far, now);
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
      // Rauschbett: endloses Rauschen → Bandpass → Lautstärke; LFO schwellt die Lautstärke und (Wind) verschiebt den Filter
      const wSrc = c.createBufferSource();
      wSrc.buffer = this.noiseBuffer;
      wSrc.loop = true;
      const wBp = c.createBiquadFilter();
      wBp.type = 'bandpass';
      wBp.frequency.value = 600;
      wBp.Q.value = 0.7;
      const wGain = c.createGain();
      wGain.gain.value = 0;
      wSrc.connect(wBp);
      wBp.connect(wGain);
      wGain.connect(out);
      const wLfo = c.createOscillator();
      const wLfoGain = c.createGain();
      wLfoGain.gain.value = 0;
      const wSweep = c.createGain();
      wSweep.gain.value = 0;
      wLfo.connect(wLfoGain);
      wLfoGain.connect(wGain.gain);
      wLfo.connect(wSweep);
      wSweep.connect(wBp.frequency);
      o1.start();
      o2.start();
      lfo.start();
      wSrc.start();
      wLfo.start();
      this.ambNodes = { o1, o2, lp, gain, lfo, lfoGain, far, wBp, wGain, wLfo, wLfoGain, wSweep };
    }

    // Spiel-Update (fester Zeitschritt): Knistern und ferne Hammerschläge planen. Zufall nur als Zahl, keine Allokation außer
    // den kurzen Stimmen selbst (Stimmenlimit wie alle Klänge).
    updateAmbience(dt) {
      const def = this.amb;
      if (!def || this.ambHold || !this.ctx || this.ctx.state !== 'running') return;
      if (this.settings && (this.settings.get('masterVolume') <= 0 || this.settings.get('ambientVolume') <= 0)) return;
      if (!this.ambNodes && (def.drone || def.wash)) this._ambApply();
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
      for (let i = 0; i < AMB_CALLS.length; i++) { // Klang-Ereignisse (Folgen aus hits Klängen im Abstand gap)
        const H = def[AMB_CALLS[i]];
        if (!H || (this.ambT[i] -= dt) > 0) continue;
        if (this.ambN[i] <= 0) this.ambN[i] = H.hits[0] + Math.floor(Math.random() * (H.hits[1] - H.hits[0] + 1));
        this.ambN[i]--;
        this.ambT[i] = this.ambN[i] > 0 ? H.gap * (0.9 + Math.random() * 0.2) : H.every[0] + Math.random() * (H.every[1] - H.every[0]);
        if (this._voiceFree(now) && this.ambNodes) this._ambCall(H, now);
      }
    }

    // Ein Klang-Ereignis (Standardwerte = ferner Hammerschlag B1: Dreieck, Rauschanteil 0,6, Oberton 2,76)
    _ambCall(H, now) {
      const o = H.near ? this.groups.ambient : this.ambNodes.far;
      const d = H.d || 0.35;
      if (H.wave === 'noise') {
        this._noise(o, H.f, H.f1 || H.f * 0.7, now, d, H.v);
        return;
      }
      this._tone(o, H.wave || 'triangle', H.f, H.f1 || H.f * 0.97, now, d, H.v, H.noise === undefined ? 0.6 : H.noise); // Klang + Rauschanteil
      const pr = H.partial === undefined ? 2.76 : H.partial;
      if (pr) this._tone(o, 'sine', H.f * pr, H.f * pr * 0.978, now, d * 0.514, H.v * 0.35);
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
