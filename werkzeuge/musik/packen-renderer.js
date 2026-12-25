// Musik-Packer, Fensterteil (läuft in Electron mit Node-Zugriff, nur Werkzeug). Ablauf je Stück:
// WAV lesen → (loop: 0,25 s Ende vorn, 0,25 s Anfang hinten) → Opus (WebCodecs) → Ogg-Seiten → zur Probe dekodieren →
// Versatz des Decoders per Korrelation messen → Naht- und Qualitätswerte → js/music/<id>.js schreiben.
'use strict';
const fs = require('fs');
const path = require('path');
const { ipcRenderer } = require('electron');
const LISTE = require(require('path').join(__dirname, 'liste.js'));

const ROOT = path.resolve(__dirname, '..', '..');
const SRC_DIR = path.join(ROOT, 'Ausgaben', '0.7-musik');
const OUT_DIR = path.join(ROOT, 'js', 'music');
const PROBE_DIR = path.join(SRC_DIR, 'opus-proben');
const RATE = 48000;

const log = (m) => ipcRenderer.send('log', m);
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -999);
const r2 = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- WAV ----------
function readWav(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') throw new Error('kein WAV: ' + file);
  let off = 12, fmt = null, data = null;
  while (off + 8 <= b.length) {
    const id = b.toString('ascii', off, off + 4);
    const size = b.readUInt32LE(off + 4);
    const body = off + 8;
    if (id === 'fmt ') {
      let tag = b.readUInt16LE(body);
      const ch = b.readUInt16LE(body + 2), rate = b.readUInt32LE(body + 4), bits = b.readUInt16LE(body + 14);
      if (tag === 0xfffe) tag = b.readUInt16LE(body + 24); // WAVE_FORMAT_EXTENSIBLE: Untertyp
      fmt = { tag, ch, rate, bits };
    } else if (id === 'data') {
      data = { off: body, size: Math.min(size, b.length - body) };
    }
    off = body + size + (size & 1);
  }
  if (!fmt || !data) throw new Error('WAV ohne fmt/data: ' + file);
  if (fmt.rate !== RATE) throw new Error(`WAV mit ${fmt.rate} Hz (erwartet ${RATE}): ${file}`);
  const bps = fmt.bits / 8, frame = bps * fmt.ch, n = Math.floor(data.size / frame);
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 2; c++) {
      const p = data.off + i * frame + (fmt.ch > 1 ? c : 0) * bps;
      let v;
      if (fmt.tag === 3 && fmt.bits === 32) v = b.readFloatLE(p);
      else if (fmt.bits === 16) v = b.readInt16LE(p) / 32768;
      else if (fmt.bits === 24) v = b.readIntLE(p, 3) / 8388608;
      else if (fmt.bits === 32) v = b.readInt32LE(p) / 2147483648;
      else throw new Error('Bit-Tiefe ' + fmt.bits);
      (c ? R : L)[i] = v;
    }
  }
  return { L, R, n, bits: fmt.bits };
}

function writeWav16(file, L, R) {
  const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0, 'ascii'); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVE', 8, 'ascii');
  b.write('fmt ', 12, 'ascii'); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36, 'ascii'); b.writeUInt32LE(n * 4, 40);
  const q = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < n; i++) { b.writeInt16LE(q(L[i]), 44 + i * 4); b.writeInt16LE(q(R[i]), 46 + i * 4); }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, b);
}

function levels(L, R, a = 0, e = L.length) {
  let s = 0, pk = 0, pkAt = a;
  for (let i = a; i < e; i++) {
    s += L[i] * L[i] + R[i] * R[i];
    const m = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (m > pk) { pk = m; pkAt = i; }
  }
  return { rms: db(Math.sqrt(s / (2 * Math.max(1, e - a)))), peak: db(pk), peakAt: pkAt };
}

// ---------- Opus (WebCodecs) ----------
async function encodeOpus(L, R, bitrate) {
  const packets = [];
  let preSkip = 312, err = null;
  const enc = new AudioEncoder({
    output: (chunk, meta) => {
      const d = meta && meta.decoderConfig && meta.decoderConfig.description;
      if (d) {
        const u = new Uint8Array(d instanceof ArrayBuffer ? d : d.buffer);
        if (u.length >= 12 && String.fromCharCode(...u.subarray(0, 8)) === 'OpusHead') preSkip = u[10] | (u[11] << 8);
      }
      const a = new Uint8Array(chunk.byteLength);
      chunk.copyTo(a);
      packets.push({ data: a, samples: Math.round((chunk.duration || 20000) * RATE / 1e6) });
    },
    error: (e) => { err = e; },
  });
  const config = { codec: 'opus', sampleRate: RATE, numberOfChannels: 2, bitrate, opus: { complexity: 10, frameDuration: 20000, application: 'audio', signal: 'music' } };
  const sup = await AudioEncoder.isConfigSupported(config);
  if (!sup.supported) throw new Error('Opus-Encoder nicht verfügbar');
  enc.configure(config);
  const n = L.length + 2 * 960; // Nachlauf aus Stille, damit der Encoder alles ausgibt (wird per Granule abgeschnitten)
  const STEP = 4800;
  for (let i = 0; i < n; i += STEP) {
    const k = Math.min(STEP, n - i), buf = new Float32Array(k * 2);
    for (let j = 0; j < k; j++) {
      const s = i + j;
      buf[j] = s < L.length ? L[s] : 0;
      buf[k + j] = s < R.length ? R[s] : 0;
    }
    enc.encode(new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / RATE), data: buf }));
  }
  await enc.flush();
  enc.close();
  if (err) throw err;
  return { packets, preSkip };
}

// ---------- Ogg ----------
const OGG_CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let r = i << 24;
    for (let k = 0; k < 8; k++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1;
    t[i] = r >>> 0;
  }
  return t;
})();
function oggCrc(u) {
  let c = 0;
  for (let i = 0; i < u.length; i++) c = ((c << 8) ^ OGG_CRC[((c >>> 24) ^ u[i]) & 0xff]) >>> 0;
  return c >>> 0;
}
function oggPage(packets, granule, seq, flags) {
  const lacing = [];
  for (const p of packets) {
    let l = p.length;
    while (l >= 255) { lacing.push(255); l -= 255; }
    lacing.push(l);
  }
  if (lacing.length > 255) throw new Error('Ogg-Seite zu voll');
  const bodyLen = packets.reduce((s, p) => s + p.length, 0);
  const u = new Uint8Array(27 + lacing.length + bodyLen);
  const dv = new DataView(u.buffer);
  u.set([0x4f, 0x67, 0x67, 0x53], 0); u[4] = 0; u[5] = flags;
  dv.setUint32(6, granule % 4294967296, true); dv.setUint32(10, Math.floor(granule / 4294967296), true);
  dv.setUint32(14, 0x4d494d4f, true); dv.setUint32(18, seq, true); dv.setUint32(22, 0, true);
  u[26] = lacing.length; u.set(lacing, 27);
  let o = 27 + lacing.length;
  for (const p of packets) { u.set(p, o); o += p.length; }
  dv.setUint32(22, oggCrc(u), true);
  return u;
}
function oggOpus({ packets, preSkip }, totalSamples) {
  const head = new Uint8Array(19), hv = new DataView(head.buffer);
  head.set([...'OpusHead'].map((c) => c.charCodeAt(0)), 0);
  head[8] = 1; head[9] = 2; hv.setUint16(10, preSkip, true); hv.setUint32(12, RATE, true); hv.setInt16(16, 0, true); head[18] = 0;
  const vendor = [...'MIMO musik-packen (WebCodecs)'].map((c) => c.charCodeAt(0));
  const tags = new Uint8Array(8 + 4 + vendor.length + 4), tv = new DataView(tags.buffer);
  tags.set([...'OpusTags'].map((c) => c.charCodeAt(0)), 0); tv.setUint32(8, vendor.length, true); tags.set(vendor, 12); tv.setUint32(12 + vendor.length, 0, true);
  const pages = [oggPage([head], 0, 0, 0x02), oggPage([tags], 0, 1, 0)];
  let seq = 2, gran = preSkip;
  const end = preSkip + totalSamples;
  for (let i = 0; i < packets.length; i += 50) {
    const grp = packets.slice(i, i + 50);
    for (const p of grp) gran += p.samples;
    const last = i + 50 >= packets.length;
    pages.push(oggPage(grp.map((p) => p.data), last ? Math.min(gran, end) : gran, seq++, last ? 0x04 : 0));
  }
  const total = pages.reduce((s, p) => s + p.length, 0), out = new Uint8Array(total);
  let o = 0;
  for (const p of pages) { out.set(p, o); o += p.length; }
  return out;
}

// ---------- Prüfen ----------
async function decode(bytes, rate) {
  const t0 = performance.now();
  const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const buf = await new OfflineAudioContext(2, 1, rate).decodeAudioData(ab);
  return { buf, ms: performance.now() - t0 };
}
// Versatz: an welcher Stelle im dekodierten Signal liegt Probe 0 der Eingabe? (Korrelation um die lauteste Stelle)
function findLag(xL, yL, center, maxLag) {
  const W = 8192, a = Math.max(maxLag, Math.min(center - W / 2, xL.length - W - maxLag));
  let best = 0, bestV = -Infinity;
  for (let lag = -maxLag; lag <= maxLag; lag++) {
    let s = 0, ey = 0;
    for (let i = a; i < a + W; i++) { const y = yL[i + lag] || 0; s += xL[i] * y; ey += y * y; }
    const v = s / Math.sqrt(ey + 1e-12);
    if (v > bestV) { bestV = v; best = lag; }
  }
  return best;
}
function snr(xL, xR, y, lag, a, e) {
  const yL = y.getChannelData(0), yR = y.getChannelData(1);
  let s = 0, n = 0;
  for (let i = a; i < e; i++) {
    const j = i + lag;
    if (j < 0 || j >= yL.length) continue;
    s += xL[i] * xL[i] + xR[i] * xR[i];
    n += (xL[i] - yL[j]) ** 2 + (xR[i] - yR[j]) ** 2;
  }
  return 10 * Math.log10(s / (n + 1e-12));
}

// Gleiche Rechnung wie AudioSystem._seamBlend (js/systems/audio.js): b0 = loopEnd-Probe, a0 = loopStart-Probe
function blendSeam(buf, a0, b0, F) {
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const y = buf.getChannelData(c);
    for (let j = 0; j < F; j++) {
      const w = (j + 1) / F, k = b0 - F + j, i = a0 - F + j;
      if (i >= 0 && k >= 0) y[k] = y[k] * (1 - w) + y[i] * w;
    }
  }
}

function writePack(id, meta, bytes) {
  const b64 = Buffer.from(bytes).toString('base64');
  const obj = JSON.stringify(Object.assign({ v: 1 }, meta, { bytes: bytes.length })).slice(0, -1) + `,"data":"${b64}"}`;
  const text = `// Erzeugt von werkzeuge/musik/packen.js – nicht von Hand ändern. Ogg Opus als base64. Musik und Soundeffekte: OpenAI Sound, für MIMO nachbearbeitet.\n`
    + `(function () { 'use strict'; var G = (window.G = window.G || {}); (G.musicPacks = G.musicPacks || {})[${JSON.stringify(id)}] = ${obj}; })();\n`;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const file = path.join(OUT_DIR, id + '.js');
  fs.writeFileSync(file, text, 'utf8');
  return text.length;
}

async function packLoop(job, proben) {
  const w = readWav(path.join(SRC_DIR, job.src));
  const N = w.n, P = Math.round(LISTE.pad * RATE), M = N + 2 * P;
  const L = new Float32Array(M), R = new Float32Array(M);
  L.set(w.L.subarray(N - P), 0); R.set(w.R.subarray(N - P), 0);
  L.set(w.L, P); R.set(w.R, P);
  L.set(w.L.subarray(0, P), P + N); R.set(w.R.subarray(0, P), P + N);
  const lv = levels(w.L, w.R);
  const t0 = performance.now();
  const enc = await encodeOpus(L, R, job.bitrate || LISTE.bitrate);
  const encMs = performance.now() - t0;
  const ogg = oggOpus(enc, M);
  const d48 = await decode(ogg, RATE);
  const d32 = await decode(ogg, 32000);
  const yL = d48.buf.getChannelData(0);
  const lag = findLag(L, yL, P + lv.peakAt, 2000);
  const loopStart = (P + lag) / RATE, loopDur = N / RATE;
  // Naht: Abweichung zwischen den beiden dekodierten Kopien (Ende-Nachlauf ↔ Anfang) relativ zum Signal
  let e = 0, s = 0;
  const yR = d48.buf.getChannelData(1), a0 = P + lag, b0 = P + N + lag;
  for (let j = -480; j < 2400; j++) {
    const i = a0 + j, k = b0 + j;
    if (k >= yL.length || i < 0) break;
    e += (yL[k] - yL[i]) ** 2 + (yR[k] - yR[i]) ** 2;
    s += yL[i] ** 2 + yR[i] ** 2;
  }
  const seam = 10 * Math.log10((s + 1e-12) / (e + 1e-12));
  const q = snr(L, R, d48.buf, lag, P, P + N);
  const dl = levels(yL, yR, a0, a0 + N);
  // Wie im Spiel (AudioSystem._seamBlend): die letzten 20 ms vor loopEnd in den Vorlauf überblenden
  blendSeam(d48.buf, a0, b0, Math.round(0.02 * RATE));
  // Naht nach dem Überblenden: Fehler gegen das Original im Fenster ±50 ms um die Naht, verglichen mit dem Fehler im ganzen Stück
  let se = 0, ss = 0, smax = 0;
  for (let j = -2400; j < 2400; j++) {
    const k = j < 0 ? b0 + j : a0 + j, o = P + (j < 0 ? N + j : j);
    for (const [y, x] of [[yL, L], [yR, R]]) {
      const d = (y[k] - x[o]) ** 2;
      se += d; ss += x[o] ** 2;
      if (Math.abs(j) < 48) smax = Math.max(smax, Math.abs(y[k] - x[o]));
    }
  }
  const seamBlend = 10 * Math.log10(ss / (se + 1e-12));
  const size = writePack(job.id, { kind: 'loop', loopStart: r2(loopStart, 6), loopDur: r2(loopDur, 6), rms: r2(lv.rms, 1), peak: r2(lv.peak, 1) }, ogg);
  if (proben) {
    // Hörprobe wie im Spiel: letzte 10 s der Schleife, dann ohne Bruch die ersten 10 s (Naht bei Sekunde 10)
    const T = 10 * RATE, oL = new Float32Array(2 * T), oR = new Float32Array(2 * T);
    for (let j = 0; j < 2 * T; j++) {
      const src = j < T ? a0 + N - T + j : a0 + (j - T);
      oL[j] = yL[src]; oR[j] = yR[src];
    }
    writeWav16(path.join(PROBE_DIR, `Naht ${job.id} (Opus).wav`), oL, oR);
  }
  log(`${job.id}: ${r2(N / RATE, 2)} s, Opus ${(ogg.length / 1024).toFixed(0)} KB, Datei ${(size / 1024).toFixed(0)} KB, `
    + `Encoder ${encMs.toFixed(0)} ms, Dekodieren 48k ${d48.ms.toFixed(0)} ms / 32k ${d32.ms.toFixed(0)} ms, Länge dekodiert ${d48.buf.length} (Eingabe ${M}), `
    + `Versatz ${lag}, preSkip ${enc.preSkip}, Naht roh ${seam.toFixed(1)} dB / überblendet ${seamBlend.toFixed(1)} dB (größter Fehler an der Naht ${db(smax).toFixed(1)} dB), SNR ${q.toFixed(1)} dB, Pegel ${lv.rms.toFixed(1)} → ${dl.rms.toFixed(1)} dB, Spitze ${lv.peak.toFixed(1)} → ${dl.peak.toFixed(1)} dB`);
  return { id: job.id, bytes: ogg.length, file: size };
}

async function packSfx(jobs) {
  const items = {};
  const parts = [];
  for (const job of jobs) {
    const w = readWav(path.join(SRC_DIR, job.src));
    let a = 0;
    const lv0 = levels(w.L, w.R);
    if (job.lead != null) a = Math.max(0, lv0.peakAt - Math.round(job.lead * RATE / 1000));
    const N = w.n - a, L = w.L.slice(a), R = w.R.slice(a);
    const F = Math.round((job.fade || 0) * RATE / 1000);
    for (let i = 0; i < F && i < N; i++) { const g = i / F; L[i] *= g; R[i] *= g; }
    const lv = levels(L, R);
    const enc = await encodeOpus(L, R, LISTE.sfxBitrate);
    const ogg = oggOpus(enc, N);
    const d = await decode(ogg, RATE);
    const lag = findLag(L, d.buf.getChannelData(0), lv.peakAt, 1200);
    const q = snr(L, R, d.buf, lag, 0, N);
    items[job.id] = { start: r2(Math.max(0, lag) / RATE, 6), dur: r2(N / RATE, 4), rms: r2(lv.rms, 1), peak: r2(lv.peak, 1), skipped: r2(a / RATE * 1000, 0), b64: Buffer.from(ogg).toString('base64') };
    parts.push(ogg.length);
    log(`${job.id}: ${r2(N / RATE, 3)} s (Anlauf ${r2(a / RATE * 1000, 0)} ms übersprungen), Opus ${(ogg.length / 1024).toFixed(1)} KB, Versatz ${lag}, SNR ${q.toFixed(1)} dB, Pegel ${lv.rms.toFixed(1)} dB, Spitze ${lv.peak.toFixed(1)} dB`);
  }
  const body = Object.keys(items).map((k) => {
    const { b64, ...m } = items[k];
    return `${JSON.stringify(k)}:${JSON.stringify(m).slice(0, -1)},"data":"${b64}"}`;
  }).join(',');
  const text = `// Erzeugt von werkzeuge/musik/packen.js – nicht von Hand ändern. Kurze Klänge als Ogg Opus (base64). Musik und Soundeffekte: OpenAI Sound, für MIMO nachbearbeitet.\n`
    + `(function () { 'use strict'; var G = (window.G = window.G || {}); (G.musicPacks = G.musicPacks || {}).sfx = {"v":1,"kind":"sfx","items":{${body}}}; })();\n`;
  fs.writeFileSync(path.join(OUT_DIR, 'sfx.js'), text, 'utf8');
  log(`sfx.js: ${(text.length / 1024).toFixed(0)} KB (${jobs.length} Klänge)`);
}

(async () => {
  try {
    const args = JSON.parse(new URLSearchParams(location.search).get('args') || '[]');
    const proben = args.includes('--proben');
    const ids = args.filter((a) => !a.startsWith('--')).join(',').split(',').filter(Boolean);
    const loops = LISTE.loops.filter((j) => !ids.length || ids.includes(j.id));
    for (const job of loops) await packLoop(job, proben);
    if (!ids.length || ids.includes('sfx')) await packSfx(LISTE.sfx);
    ipcRenderer.send('done', 0);
  } catch (e) {
    log('FEHLER: ' + (e && e.stack || e));
    ipcRenderer.send('done', 1);
  }
})();
