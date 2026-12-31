// Klänge per Web Audio (läuft auch per file://). Erzeugte Klänge aus effectData.sounds; seit 0.7 U1 zusätzlich aufgenommene Klänge
// (js/music/sfx.js, ersetzen den erzeugten Klang, sonst Rückfall) und Musik (Stücke js/music/<file>.js, Daten G.musicData): Bus music →
// musLevel (Pause/Niederlage) → musDuck (Warnklänge senken die Musik kurz ab) → master → Begrenzer (0.7 M4, _limiter) → Ausgang. Stücke nahtlos per loopStart/loopEnd, Boss-Stufen
// laufen gleichzeitig und werden nur übergeblendet. Geladen wird nur, was gebraucht wird; Altes wird freigegeben (_musicGc).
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
    constructor({ data, settings, music }) {
      this.data = data;
      this.settings = settings;
      this.ctx = null;
      this.master = null;
      this.limiter = null; // Begrenzer am Ausgang (0.7 M4), this.out = letzter Knoten vor dem Ausgang
      this.out = null;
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
      this.ambCalls = 1;      // Lautstärke der einzelnen Kulissen-Klänge (leiser, solange Musik läuft)
      // Musik (0.7 U1): Daten G.musicData, Stücke js/music/<file>.js (bei Bedarf geladen)
      this.music = music === undefined ? G.musicData || null : music;
      this.mus = { buffers: Object.create(null), loads: Object.create(null), failed: Object.create(null), cur: null, want: null, stage: 0,
        level: 1, resume: null, preload: null, old: [], duckUntil: 0, duckDepth: 1, stats: { loads: 0, lastMs: 0, maxMs: 0 } };
      this.samples = Object.create(null); // aufgenommene Klänge: id → { buf, start, dur, gain }
      this.samplesState = 'none';
      // Browser erlauben Ton erst nach einer Nutzeraktion
      // keyup zusätzlich (0.7 U1): Menüs fangen keydown vorher ab (focusNav), die Nutzeraktion zählt trotzdem
      const unlock = () => this.unlock();
      window.addEventListener('pointerdown', unlock, true);
      window.addEventListener('keydown', unlock, true);
      window.addEventListener('keyup', unlock, true);
      if (settings) settings.onChange(() => this.applyVolume());
    }

    // Ton freischalten (Nutzeraktion; Desktop-Version gleich beim Start, dort darf Ton ohne Aktion laufen)
    unlock() {
      this._init();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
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
      this._limiter(); // master → Begrenzer → Ausgang
      for (const g of ['sfx', 'ui', 'ambient']) {
        this.groups[g] = this.ctx.createGain();
        this.groups[g].connect(this.master);
      }
      // 1 s weißes Rauschen, wird für alle Rauschklänge wiederverwendet
      const len = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      // Musik: Stück-Gain → music (Regler) → musLevel (Pause, Niederlage) → musDuck (Warnklänge) → master
      this.groups.music = this.ctx.createGain();
      this.musLevel = this.ctx.createGain();
      this.musDuck = this.ctx.createGain();
      this.groups.music.connect(this.musLevel);
      this.musLevel.connect(this.musDuck);
      this.musDuck.connect(this.master);
      this.musLevel.gain.value = this.mus.level;
      this.applyVolume();
      this._ambApply(); // Klangkulisse, die vor dem ersten Ton gesetzt wurde
      this._loadSamples();
      this._musicApply(); // Musik, die vor dem ersten Ton gewünscht wurde
    }

    // Sanfter Begrenzer am Ausgang (0.7 M4): nur Spitzen kurz unter 0 dBFS werden abgefangen, statt hart zu verzerren.
    // Daten musicData.limiter; trimDb gleicht die eingebaute Ausgleichsverstärkung des Kompressors aus (darunter bleibt alles gleich laut).
    // Ohne Daten oder ohne DynamicsCompressor geht master direkt zum Ausgang (wie vor 0.7 M4). this.out = letzter Knoten vor dem Ausgang.
    _limiter() {
      const c = this.ctx;
      const L = (this.music && this.music.limiter) || (G.musicData && G.musicData.limiter);
      this.limiter = null;
      this.out = this.master;
      if (!L || typeof c.createDynamicsCompressor !== 'function') { this.master.connect(c.destination); return; }
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = L.threshold;
      lim.knee.value = L.knee;
      lim.ratio.value = L.ratio;
      lim.attack.value = L.attack;
      lim.release.value = L.release;
      const trim = c.createGain();
      trim.gain.value = Math.pow(10, (L.trimDb || 0) / 20);
      this.master.connect(lim);
      lim.connect(trim);
      trim.connect(c.destination);
      this.limiter = lim;
      this.out = trim;
    }

    applyVolume() {
      if (!this.ctx || !this.settings) return;
      const s = this.settings;
      this.master.gain.value = s.get('masterVolume');
      this.groups.sfx.gain.value = s.get('sfxVolume');
      this.groups.ui.gain.value = s.get('uiVolume');
      this.groups.ambient.gain.value = s.get('ambientVolume');
      const mv = s.get('musicVolume');
      if (this.groups.music) this.groups.music.gain.value = typeof mv === 'number' ? mv : 0;
      this._ambApply(); // Musik an/aus ändert, ob das Dröhnen im Turm läuft
      if (this.groups.music) {
        this._musicApply(); // Regler von 0 auf: Stück starten; auf 0: anhalten und freigeben
        if (this.mus.preload && this._musicOn()) this._musicLoadAll(this._musicIds(this.mus.preload)).catch(() => {});
      }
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
      const cover = this._musicCovers(); // 0.7 U1: läuft Musik, ersetzt sie das Dröhnen; Rauschbett und Einzelklänge leiser
      const A = (this.music && this.music.ambience) || null;
      this.ambCalls = cover && A ? A.calls : 1;
      const D = def && def.drone;
      const v = D ? D.v * hold * (cover && A ? A.drone : 1) : 0;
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
      const wv = Wd ? Wd.v * hold * (cover && A ? A.wash : 1) : 0;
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
          this._noise(out, f, f * 0.8, now, d, C.v * this.ambCalls * (0.5 + Math.random() * 0.5));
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
      const hv = H.v * this.ambCalls;
      if (H.wave === 'noise') {
        this._noise(o, H.f, H.f1 || H.f * 0.7, now, d, hv);
        return;
      }
      this._tone(o, H.wave || 'triangle', H.f, H.f1 || H.f * 0.97, now, d, hv, H.noise === undefined ? 0.6 : H.noise); // Klang + Rauschanteil
      const pr = H.partial === undefined ? 2.76 : H.partial;
      if (pr) this._tone(o, 'sine', H.f * pr, H.f * pr * 0.978, now, d * 0.514, hv * 0.35);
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
      const since = now - (this.lastPlayed[id] === undefined ? -1e9 : this.lastPlayed[id]);
      if (since < (def.minGap || 0)) return false;
      const D = this.music && this.music.duck[id]; // Warnklang/Ankündigung: nie am Stimmenlimit scheitern, Musik kurz absenken
      if (this.voiceEnds.length >= this.maxVoices) this.voiceEnds = this.voiceEnds.filter((t) => t > now);
      if (this.voiceEnds.length >= this.maxVoices && !D) return false;
      const smp = this.samples[id];
      if (!smp && def.type === 'none') return false; // nur als Aufnahme vorhanden (Datei fehlt → still)
      this.lastPlayed[id] = now;
      const out = this.groups[def.group] || this.groups.sfx;
      if (D) this._duck(D[0], D[1]);
      if (smp) {
        this._sample(out, smp, now, volumeScale === undefined ? 1 : volumeScale, since);
        return true;
      }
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

    // ---------- Aufgenommene Klänge (0.7 U1, js/music/sfx.js) ----------
    // Einmal beim ersten Ton geladen. Fehlt die Datei oder geht Dekodieren nicht, bleiben die erzeugten Klänge (kein Fehler).
    _loadSamples() {
      const M = this.music;
      if (!M || this.samplesState !== 'none' || !this.ctx) return;
      this.samplesState = 'loading';
      this._pack(M.sfxFile).then((pack) => {
        const items = (pack && pack.items) || {};
        const jobs = Object.keys(items).filter((id) => M.samples[id]).map((id) => {
          const it = items[id];
          return this._decode(it.data, false).then((buf) => {
            this.samples[id] = { def: M.samples[id], buf, start: it.start || 0, dur: Math.min(it.dur || buf.duration, buf.duration), gain: Math.pow(10, (M.level.sfxTarget - (it.rms || M.level.sfxTarget) + (M.samples[id].db || 0)) / 20) };
          }, () => {});
        });
        return Promise.all(jobs);
      }).then(() => {
        // Vorläufige Klänge (0.9 Paladin): like = Aufnahme eines anderen Klangs mitbenutzen, eigene Lautstärke
        for (const id of Object.keys(M.samples)) {
          const like = M.samples[id].like;
          const src = like && !this.samples[id] ? this.samples[like] : null;
          if (src) this.samples[id] = Object.assign({}, src, { def: M.samples[id], gain: src.gain * Math.pow(10, ((M.samples[id].db || 0) - (src.def.db || 0)) / 20) });
        }
        this.samplesState = 'ready';
        this._unpack(M.sfxFile);
      }).catch(() => { this.samplesState = Object.keys(this.samples).length ? 'ready' : 'failed'; });
    }

    // Aufnahme abspielen: Tonhöhe/Lautstärke leicht zufällig; kommt derselbe Klang sehr schnell wieder (rapid), leiser und ohne scharfe Höhen
    _sample(out, smp, now, scale, since) {
      const S = smp.def;
      const c = this.ctx;
      const src = c.createBufferSource();
      src.buffer = smp.buf;
      const rate = (S.rate || 1) * (1 + (Math.random() * 2 - 1) * (S.pitch || 0)); // rate: feste Grundtonhöhe (0.9 P2b, nur Paladin-Klänge)
      src.playbackRate.value = rate;
      const R = S.rapid;
      const rapid = R && since < R[0];
      const g = c.createGain();
      g.gain.value = smp.gain * scale * (1 + (Math.random() * 2 - 1) * (S.vary || 0)) * (rapid ? R[1] : 1);
      if (rapid && R[2]) {
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = R[2];
        src.connect(lp);
        lp.connect(g);
      } else src.connect(g);
      g.connect(out);
      src.start(now, smp.start, smp.dur);
      this.voiceEnds.push(now + smp.dur / rate);
    }

    // ---------- Musik (0.7 U1) ----------
    // setMusic(key, stage): key = Stück aus musicData.tracks, 'boss' (alle Stufen gleichzeitig, stage = Phase-Stufe 0–2) oder null.
    // Gleiches Stück → nur die Boss-Stufe überblenden, nie neu starten. Anderes Stück → erst laden, dann überblenden.
    // Wechsel in den Shop merkt die Stelle des vorigen Stücks; danach geht es dort weiter.
    setMusic(key, stage) {
      const M = this.music;
      if (!M) return;
      const k = key && (key === 'boss' || M.tracks[key]) ? key : null;
      const st = k === 'boss' ? Math.max(0, Math.min(M.boss.stems.length - 1, stage | 0)) : 0;
      if (k === this.mus.want && st === this.mus.stage) return;
      this.mus.want = k;
      this.mus.stage = st;
      this._musicApply();
    }

    // Lautstärke der Musik je Zustand (1 = voll, musicData.level.pause in Menüs, 0 bei der Niederlage); weich
    setMusicLevel(v) {
      if (v === this.mus.level) return;
      this.mus.level = v;
      if (!this.musLevel) return;
      const g = this.musLevel.gain, now = this.ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(v, now + (v < 0.01 ? 0.6 : 0.5));
    }

    // Vorab laden, ohne zu spielen (z. B. 'boss' eine Welle vorher); null = nichts vorhalten
    preloadMusic(key) {
      const M = this.music;
      const k = key && (key === 'boss' || (M && M.tracks[key])) ? key : null;
      if (k === this.mus.preload) return;
      this.mus.preload = k;
      if (!this.ctx) return;
      if (k && this._musicOn()) this._musicLoadAll(this._musicIds(k)).catch(() => {});
      this._musicGc();
    }

    // Für Tests und Messungen: was spielt, was liegt im Speicher (dekodiert, Bytes), letzte Ladezeit
    musicInfo() {
      let bytes = 0;
      const loaded = Object.keys(this.mus.buffers);
      for (const id of loaded) { const b = this.mus.buffers[id].buf; bytes += b.length * b.numberOfChannels * 4; }
      const cur = this.mus.cur;
      return { want: this.mus.want, playing: cur ? cur.key : null, stage: cur ? cur.stage : 0, level: this.mus.level, loaded, bytes,
        loading: Object.keys(this.mus.loads), failed: Object.keys(this.mus.failed), samples: Object.keys(this.samples).length, samplesState: this.samplesState,
        loads: this.mus.stats.loads, lastMs: this.mus.stats.lastMs, maxMs: this.mus.stats.maxMs, position: cur ? this._musicPos(cur) : 0 };
    }

    _musicOn() {
      const s = this.settings;
      return !s || ((s.get('musicVolume') || 0) > 0 && (s.get('masterVolume') || 0) > 0);
    }

    _musicCovers() {
      const cur = this.mus.cur;
      return !!(cur && this.settings && (this.settings.get('musicVolume') || 0) > 0);
    }

    _musicIds(key) {
      return key === 'boss' ? this.music.boss.stems : [key];
    }

    // Stelle im Stück (s ab loopStart), für die Rückkehr aus dem Shop
    _musicPos(cur) {
      const b = cur.bufs[0];
      const d = b.loopEnd - b.loopStart;
      const p = (this.ctx.currentTime - cur.t0) % d;
      return p < 0 ? p + d : p;
    }

    _musicApply() {
      if (!this.ctx || !this.music) return;
      const M = this.music;
      const want = this.mus.want;
      const cur = this.mus.cur;
      if (!this._musicOn()) { // Musik oder Gesamtlautstärke auf 0: nichts laden, nichts spielen (beim Aufdrehen startet applyVolume neu)
        if (cur) { this._musicStop(cur, 0.2); this.mus.cur = null; } else if (!this.mus.resume && !Object.keys(this.mus.buffers).length) return;
        this.mus.resume = null;
        this._ambApply();
        this._musicGc();
        return;
      }
      if (cur && cur.key === want) {
        if (want === 'boss' && cur.stage !== this.mus.stage) this._bossStage(cur, this.mus.stage);
        return;
      }
      if (!want) {
        if (cur) this._musicStop(cur, M.level.fade);
        this.mus.cur = null;
        this._ambApply();
        this._musicGc();
        return;
      }
      const ids = this._musicIds(want);
      const bufs = ids.map((id) => this.mus.buffers[id]);
      if (bufs.some((b) => !b)) {
        // Erst laden; das laufende Stück spielt solange weiter. Fehlt eine Datei, bleibt es still (kein Fehler).
        if (ids.some((id) => this._failed(id))) {
          if (cur) this._musicStop(cur, M.level.fade);
          this.mus.cur = null;
          this._ambApply();
          return;
        }
        this._musicLoadAll(ids).then(() => {
          if (this.mus.want === want) this._musicApply();
        }, () => {
          if (this.mus.want === want) this._musicApply();
        });
        return;
      }
      // Shop: Stelle des vorigen Stücks merken; zurück aus dem Shop: dort weiter
      let pos = 0;
      if (cur) {
        if (want === 'shop' && cur.key !== 'shop' && cur.key !== 'title') this.mus.resume = { key: cur.key, pos: this._musicPos(cur) };
        this._musicStop(cur, M.level.fade);
      }
      const R = this.mus.resume;
      if (R && R.key === want) pos = R.pos;
      if (want !== 'shop') this.mus.resume = null;
      this.mus.cur = this._musicStart(want, ids, bufs, pos, cur ? M.level.fade : M.level.fadeIn);
      this._ambApply();
      this._musicGc();
    }

    _trackGain(id, buf) {
      const M = this.music;
      const T = M.tracks[id];
      return Math.pow(10, (M.level.target - (buf.rms === undefined ? M.level.target : buf.rms) + ((T && T.db) || 0)) / 20);
    }

    _musicStart(key, ids, bufs, pos, fade) {
      const c = this.ctx, M = this.music;
      const when = c.currentTime + 0.05;
      const stage = key === 'boss' ? this.mus.stage : 0;
      const nodes = [];
      for (let i = 0; i < ids.length; i++) {
        const b = bufs[i];
        const src = c.createBufferSource();
        src.buffer = b.buf;
        src.loop = true;
        src.loopStart = b.loopStart;
        src.loopEnd = b.loopEnd;
        const g = c.createGain();
        const target = this._trackGain(ids[i], b) * (key === 'boss' ? (i === stage ? Math.pow(10, M.boss.stageDb[i] / 20) : 0) : 1);
        g.gain.setValueAtTime(0, c.currentTime);
        g.gain.linearRampToValueAtTime(target, when + fade);
        src.connect(g);
        g.connect(this.groups.music);
        src.start(when, b.loopStart + Math.min(pos, b.loopEnd - b.loopStart - 0.01)); // alle Stufen mit derselben Startzeit → bleiben im Takt
        nodes.push({ src, g });
      }
      return { key, ids, bufs, nodes, stage, t0: when - pos };
    }

    _bossStage(cur, stage) {
      const c = this.ctx, M = this.music;
      const now = c.currentTime, f = M.boss.stageFade;
      for (let i = 0; i < cur.nodes.length; i++) {
        const g = cur.nodes[i].g.gain;
        const target = i === stage ? this._trackGain(cur.ids[i], cur.bufs[i]) * Math.pow(10, M.boss.stageDb[i] / 20) : 0;
        g.cancelScheduledValues(now);
        g.setValueAtTime(g.value, now);
        g.linearRampToValueAtTime(target, now + f);
      }
      cur.stage = stage;
    }

    _musicStop(cur, fade) {
      const now = this.ctx.currentTime;
      const end = now + fade;
      for (const n of cur.nodes) {
        const g = n.g.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(g.value, now);
        g.linearRampToValueAtTime(0, end);
        n.src.stop(end + 0.05);
      }
      const old = { ids: cur.ids, end: end + 0.1 };
      this.mus.old.push(old);
      cur.nodes[0].src.onended = () => {
        for (const n of cur.nodes) { n.src.disconnect(); n.g.disconnect(); }
        this.mus.old = this.mus.old.filter((o) => o !== old);
        this._musicGc();
      };
    }

    // Speicher: nur behalten, was spielt, gerade ausblendet, gewünscht/vorgemerkt ist oder nach dem Shop weitergeht
    _musicGc() {
      const keep = new Set();
      const add = (key) => { if (key) for (const id of this._musicIds(key)) keep.add(id); };
      if (this.mus.cur) for (const id of this.mus.cur.ids) keep.add(id);
      for (const o of this.mus.old) for (const id of o.ids) keep.add(id);
      if (this._musicOn()) {
        add(this.mus.want);
        add(this.mus.preload);
        if (this.mus.resume) add(this.mus.resume.key);
      }
      for (const id of Object.keys(this.mus.buffers)) if (!keep.has(id)) delete this.mus.buffers[id];
    }

    _failed(id) {
      const t = this.mus.failed[id];
      if (t === undefined) return false;
      if ((window.performance || Date).now() - t < 15000) return true;
      delete this.mus.failed[id];
      return false;
    }

    // Nacheinander laden (Boss-Stufen): kürzere Arbeit am Stück auf dem Hauptstrang
    _musicLoadAll(ids) {
      return ids.reduce((p, id) => p.then(() => this._musicLoad(id)), Promise.resolve());
    }

    _musicLoad(id) {
      const M = this.music;
      if (this.mus.buffers[id]) return Promise.resolve(this.mus.buffers[id]);
      if (this.mus.loads[id]) return this.mus.loads[id];
      if (this._failed(id)) return Promise.reject(new Error('fehlt'));
      const T = M.tracks[id];
      const t0 = (window.performance || Date).now();
      const p = this._pack(T.file).then((pack) => {
        if (!pack || pack.kind !== 'loop') throw new Error('kein Stück');
        return this._decode(pack.data, true).then((buf) => {
          const rate = buf.sampleRate;
          const a0 = Math.round(pack.loopStart * rate), b0 = Math.round((pack.loopStart + pack.loopDur) * rate);
          if (b0 > buf.length || a0 < 1) throw new Error('Länge');
          this._seamBlend(buf, a0, b0, Math.round(M.level.seam * rate));
          this._unpack(T.file);
          return { buf, loopStart: a0 / rate, loopEnd: b0 / rate, rms: pack.rms };
        });
      }).then((b) => {
        delete this.mus.loads[id];
        const ms = (window.performance || Date).now() - t0;
        this.mus.stats.loads++;
        this.mus.stats.lastMs = Math.round(ms);
        this.mus.stats.maxMs = Math.max(this.mus.stats.maxMs, Math.round(ms));
        // Nur behalten, wenn noch gebraucht (sonst sofort wieder frei)
        this.mus.buffers[id] = b;
        try { this._musicGc(); } catch (e) { /* Freigabe darf das Laden nie scheitern lassen */ }
        return b;
      }, (err) => {
        delete this.mus.loads[id];
        this.mus.failed[id] = (window.performance || Date).now(); // nach 15 s darf ein neuer Wunsch es wieder versuchen (_failed)
        this._unpack(T.file);
        throw err;
      });
      this.mus.loads[id] = p;
      return p;
    }

    // Naht: die letzten F Proben vor loopEnd in den Vorlauf (dasselbe Stück, aus der Datei) überblenden → kein Knacks beim Wiederholen.
    // Gleiche Rechnung wie werkzeuge/musik/packen-renderer.js (blendSeam).
    _seamBlend(buf, a0, b0, F) {
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const y = buf.getChannelData(c);
        for (let j = 0; j < F; j++) {
          const w = (j + 1) / F, k = b0 - F + j, i = a0 - F + j;
          if (i >= 0) y[k] = y[k] * (1 - w) + y[i] * w;
        }
      }
    }

    // Stück-Datei per <script> laden (läuft auch per file://); liefert G.musicPacks[file]
    _pack(file) {
      const P = G.musicPacks;
      if (P && P[file]) return Promise.resolve(P[file]);
      if (typeof document === 'undefined') return Promise.reject(new Error('kein Dokument'));
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = this.music.dir + file + '.js';
        s.async = true;
        s.onload = () => {
          s.remove();
          const pack = G.musicPacks && G.musicPacks[file];
          if (pack) resolve(pack); else reject(new Error('leer'));
        };
        s.onerror = () => { s.remove(); reject(new Error('fehlt: ' + file)); };
        document.head.appendChild(s);
      });
    }

    // Text der Datei freigeben (der dekodierte Klang bleibt, solange er gebraucht wird)
    _unpack(file) {
      if (G.musicPacks) delete G.musicPacks[file];
    }

    // base64 (Ogg Opus) → AudioBuffer. Musik mit level.decodeRate (spart Speicher), kurze Klänge mit der Rate des AudioContext.
    _decode(b64, music) {
      const bin = atob(b64);
      const u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      let dc = this.ctx;
      if (music && OAC) {
        try { dc = new OAC(2, 1, this.music.level.decodeRate); } catch (e) { dc = this.ctx; }
      }
      return new Promise((resolve, reject) => {
        const p = dc.decodeAudioData(u.buffer, resolve, reject);
        if (p && p.then) p.then(resolve, reject);
      });
    }

    // Musik kurz absenken (Warnklang, Ankündigung, Sieg/Niederlage); tiefere/längere Absenkung gewinnt
    _duck(depth, hold) {
      if (!this.musDuck) return;
      const now = this.ctx.currentTime;
      const until = now + hold;
      const active = now < this.mus.duckUntil;
      const d = active ? Math.min(depth, this.mus.duckDepth) : depth;
      const u = Math.max(until, active ? this.mus.duckUntil : 0);
      this.mus.duckDepth = d;
      this.mus.duckUntil = u;
      const g = this.musDuck.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(Math.max(0.0001, d), now + 0.08);
      g.setValueAtTime(Math.max(0.0001, d), u);
      g.linearRampToValueAtTime(1, u + 0.8);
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
