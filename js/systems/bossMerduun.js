// Merduun, die Gezeitengorgone (0.6 T4 B1) – Turm-Boss Ebene 20 (Bereich Flut, Arena wasserkuppel). Steckbrief: docs/turm-bosse-ideen.md B2.
// Signatur Gezeiten (ab Phase 2, defs.merduun.tide): Flut ↔ Ebbe im Zeitplan (N11, BossKit.sched – derselbe Takt wie der Zerfall T4 A4).
//   Flut: Wasserbögen (wasser-1..4) + Gezeitenflächen (gezeit-1..5) sind Wasser, der Boss schwimmt (tide.swim px/s).
//   Ebbe: Wasser weg (Gelände-Befehle remove), Strudel bleiben als Sog-Löcher (schwacher Zug), der Boss liegt tide.strand s gestrandet
//   (Tempo × strandSpeed, Fenster Schaden × strandMult). Wer im zurückkehrenden Wasser steht, wird schadlos ausgeworfen (bossKit _eject;
//   Begleiter und Beute schiebt main.js obstacles.onChange heraus). Phase 3: Takt tide.every[1]; ab der dryAfter-ten Ebbe kein Wasser mehr
//   (Landkampf: bk.takenMul = landTaken, Strandsprung öffnet ein Fenster landWindow s).
// Blick-Fels: trifft der Versteinernde Blick eine Gezeitenfläche aus tide.rockIds (frei sichtbar vom Boss), wird sie tide.rock.life s Fels
//   (Deckung), nie unter dem Spieler, höchstens tide.rock.max gleichzeitig.
// Debuff-Pegel Versteinerung (N9, defs.merduun.gauge): steigt nur, solange der Spieler sichtbar im Blick steht (gazeRise s⁻¹), sonst sinkt er.
// Eigene Manöver-Arten: gaze (Blick, Kegel mit Sichtlinie N8, Warnstil S_GAZE), whirl (Strudelsog). Haken: allow (Tauchen nur bei Flut,
// Strandsprung nur bei Ebbe), onLand (Fenster im Landkampf). Zeichnung des Körpers: js/entities/bossVisuals.js (drawMerduun).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;
  const T_GAZE = 16; // Warn-Kennung der Blick-Kegel
  const GROUND = 0, WATER = 1, ROCK = 2;
  const FLOOD_IDS = ['mer.tauchen', 'mer.tiefenjagd'];
  const EBB_IDS = ['mer.strandsprung', 'mer.strandritt'];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Gelände-Befehle je Fläche fest angelegt (keine Allokation im Takt); onApply/onCancel setzen den Zustand
  function applyWater(e, c) { c.ref.state = WATER; c.ref.busy = false; c.ref.pend = 0; }
  function applyGround(e, c) { c.ref.state = GROUND; c.ref.busy = false; c.ref.pend = 0; }
  function applyRock(e, c) { c.ref.state = ROCK; c.ref.busy = false; c.ref.pend = 0; c.ref.rockT = e ? e.bk.def.tide.rock.life : 0; }
  function cancel(e, c) { c.ref.busy = false; c.ref.pend = 0; }
  function cmd(kind, ref, to, target) {
    return { cmd: kind, to, target, warn: 0, noWarn: true, eject: true, x: ref.x, y: ref.y, ref, onApply: kind === 'remove' ? applyGround : to && to.indexOf(':rock') > 0 ? applyRock : applyWater, onCancel: cancel };
  }

  function issue(kit, e, c, warn, pendKind) {
    const a = c.ref;
    c.warn = warn;
    if (!kit.terrain(e, c)) return false;
    a.busy = true;
    a.pend = warn;
    a.pendMax = warn;
    a.pendKind = pendKind;
    return true;
  }

  const script = {
    init(e, kit) {
      const bk = e.bk, D = bk.def.tide;
      const sc = kit.sys && kit.sys.roomScene ? kit.sys.roomScene() : null;
      const mark = (id) => (sc ? sc.marks.find((m) => m.id === id) : null);
      bk.areas = D.areas.map((id) => {
        const m = mark(id);
        const a = { id, x: m ? m.x : 0, y: m ? m.y : 0, r: m ? m.r : 120, state: GROUND, busy: false, pend: 0, pendMax: 1, pendKind: 0, rockT: 0, canRock: D.rockIds.indexOf(id) >= 0 };
        a.cWater = cmd('add', a, id, null);
        a.cDry = cmd('remove', a, null, id);
        a.cRock = cmd('add', a, id + ':rock', null);
        a.cRockConv = cmd('convert', a, id + ':rock', id);
        return a;
      });
      bk.bows = D.bows.map((id) => {
        const d = kit.orig.get(id);
        const b = { id, def: d, x: d ? d.x : 0, y: d ? d.y : 0, state: d ? WATER : GROUND, busy: false, pend: 0, pendMax: 1, pendKind: 0, rockT: 0 };
        b.cWater = cmd('add', b, id, null);
        b.cDry = cmd('remove', b, null, id);
        return b;
      });
      bk.whirls = [];
      if (sc) for (const m of sc.marks) if (m.id.indexOf(D.whirls) === 0) bk.whirls.push({ x: m.x, y: m.y, on: false, k: 0, act: false });
      // Gezeiten-Zustand: on ab Phase 2, flood = Flut, s = Zeitplan (N11), strandIn/strandT = Stranden nach dem Ablaufen
      bk.T = { on: false, flood: false, dry: false, ebbs: 0, strandIn: 0, strandT: 0, s: { t: 0, next: 0, every: 0, left: 0 } };
      bk.exposed = false;
      bk.lids = 0; bk.gaze = 0; bk.gazeA = 0; bk.gazeB = 0; bk.twin = false;
    },

    onPhase(e, n, kit) {
      const T = e.bk.T, D = e.bk.def.tide;
      if (n < 1) return;
      if (T.on) { if (T.flood && !T.dry) this._wet(e, kit); else this._drain(e, kit); } // Phasenauftritt hat angekündigte Wechsel verworfen: Zustand nachziehen
      T.on = true;
      if (!T.dry) G.BossKit.sched(T.s, D.start + (e.bk.def.intro || G.bossData.rules.intro).still, D.every[n >= 2 ? 1 : 0], Infinity);
      if (n >= 2) T.ebbs = 0; // Phase 3 zählt die Ebben neu (ab der dryAfter-ten kein Wasser mehr)
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, T = bk.T, D = bk.def.tide;
      // Pegel Versteinerung (N9): steigt nur, wenn ein Blick den Spieler im Takt davor sichtbar traf
      if (bk.exposed) kit.gauge.src = bk.def.gazeRise; else kit.gauge.safe = true;
      bk.exposed = false;
      // Anzeige-Zeiten der angekündigten Flächen
      for (let i = 0; i < bk.areas.length; i++) {
        const a = bk.areas[i];
        if (a.pend > 0) a.pend -= dt;
        if (a.state === ROCK && !a.busy && a.rockT > 0) { // Blick-Fels zerfällt nach life s (Entfernen schadet nie)
          a.rockT -= dt;
          if (a.rockT <= 0 && !issue(kit, e, a.cDry, 0, 0)) a.rockT = 0.3; // Befehlsplätze voll: kurz warten
        }
      }
      for (let i = 0; i < bk.bows.length; i++) if (bk.bows[i].pend > 0) bk.bows[i].pend -= dt;
      // Zeitplan Flut ↔ Ebbe (nicht im Phasenauftritt – fällig wird der Wechsel dann gleich danach)
      if (T.on && !T.dry && G.BossKit.due(T.s, dt) && bk.mode !== 'intro') {
        if (T.flood) this._ebb(e, kit); else this._flood(e, kit);
        G.BossKit.done(T.s);
      }
      if (T.strandIn > 0) {
        T.strandIn -= dt;
        if (T.strandIn <= 0) { T.strandT = D.strand; kit.openWindow(e, D.strand, D.strandMult); }
      }
      if (T.strandT > 0) T.strandT -= dt;
      bk.speedMul = T.strandT > 0 ? D.strandSpeed : T.flood ? D.swim / Math.max(1, e.speed) : 1;
      // Sog-Löcher bei Ebbe: schwacher Zug zur Strudelmitte (immer langsamer als jede Klasse)
      const p = sys.player;
      if (T.on && !T.flood && !p.dead && bk.mode !== 'intro') {
        for (let i = 0; i < bk.whirls.length; i++) {
          const w = bk.whirls[i];
          const dx = w.x - p.x, dy = w.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d > 8 && d < D.whirlR) { const v = Math.min(d, D.whirlPull * dt); p.x += (dx / d) * v; p.y += (dy / d) * v; if (G.obstacles.active) G.obstacles.resolve(p); }
        }
      }
    },

    _flood(e, kit) {
      e.bk.T.flood = true;
      this._wet(e, kit);
    },

    // Befehle Wasser an / Wasser ab (nur Flächen, die noch nicht so sind) → Anzahl ausgegebener Befehle
    _wet(e, kit) {
      const bk = e.bk, W = bk.def.tide.warn;
      let n = 0;
      for (let i = 0; i < bk.bows.length; i++) { const b = bk.bows[i]; if (b.state !== WATER && !b.busy && b.def && issue(kit, e, b.cWater, W, 1)) n++; }
      for (let i = 0; i < bk.areas.length; i++) { const a = bk.areas[i]; if (a.state === GROUND && !a.busy && issue(kit, e, a.cWater, W, 1)) n++; }
      return n;
    },
    _drain(e, kit) {
      const bk = e.bk, W = bk.def.tide.warn;
      let n = 0;
      for (let i = 0; i < bk.bows.length; i++) { const b = bk.bows[i]; if (b.state === WATER && !b.busy && issue(kit, e, b.cDry, W, 2)) n++; }
      for (let i = 0; i < bk.areas.length; i++) { const a = bk.areas[i]; if (a.state === WATER && !a.busy && issue(kit, e, a.cDry, W, 2)) n++; }
      return n;
    },

    _ebb(e, kit) {
      const bk = e.bk, T = bk.T, D = bk.def.tide, W = D.warn;
      T.flood = false;
      const n = this._drain(e, kit);
      T.strandIn = W + G.bossData.rules.terrain.every * n + 0.3; // Wasser läuft ab (ein Befehl je terrain.every), dann liegt der Boss auf dem Trockenen
      if (bk.phase >= 2) {
        T.ebbs++;
        if (T.ebbs >= D.dryAfter) { T.dry = true; bk.takenMul = D.landTaken; } // Landkampf: kein Wasser mehr
      }
    },

    allow(e, id) {
      const T = e.bk.T;
      if (FLOOD_IDS.indexOf(id) >= 0) return T.on && T.flood && !T.dry && T.strandT <= 0 && T.strandIn <= 0;
      if (EBB_IDS.indexOf(id) >= 0) return T.on && (!T.flood || T.dry);
      return true;
    },

    onLand(e, m, x, y, kit) {
      const T = e.bk.T;
      if (m.id === 'mer.strandsprung' && T.dry) kit.openWindow(e, e.bk.def.tide.landWindow, e.bk.def.tide.strandMult);
    },

    // Blick-Fels: Gezeitenflächen im Kegel (frei sichtbar vom Boss) werden zum Blick Fels – angekündigt mit der Blick-Warnung
    _rocks(e, kit, sys, ang, m) {
      const bk = e.bk, R = bk.def.tide.rock, O = G.obstacles, p = sys.player;
      let n = 0;
      for (let i = 0; i < bk.areas.length; i++) if (bk.areas[i].state === ROCK || (bk.areas[i].busy && bk.areas[i].pendKind === 3)) n++;
      for (let i = 0; i < bk.areas.length && n < R.max; i++) {
        const a = bk.areas[i];
        if (!a.canRock || a.busy || a.state === ROCK) continue;
        const dx = a.x - e.x, dy = a.y - e.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d > m.r) continue;
        let da = Math.atan2(dy, dx) - ang;
        while (da > Math.PI) da -= TAU;
        while (da < -Math.PI) da += TAU;
        if (Math.abs(da) > m.half * DEG) continue;
        if (O.active && !O.sight(e.x, e.y, a.x, a.y)) continue;
        if (Math.hypot(p.x - a.x, p.y - a.y) < a.r * 0.75 + p.radius + R.playerGap) continue; // nie unter dem Spieler
        if (issue(kit, e, a.state === WATER ? a.cRockConv : a.cRock, m.windup, 3)) n++;
      }
    },

    handlers: {
      // Versteinernder Blick: Kegel (Sichtlinie, N8) – Warnung windup (Lider öffnen sich lids s vorher), danach dur s Blick
      gaze: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          const ang = Math.atan2(p.y - e.y, p.x - e.x);
          const K = G.BossKit;
          const dur = m.windup + m.dur;
          const w = kit.warn(K.W_SECTOR, e.x, e.y, dur, K.S_GAZE);
          if (!w) return false;
          w.ang = ang; w.half = m.half * DEG; w.r = m.r; w.sight = true; w.tag = T_GAZE;
          st.ang = ang; st.w0 = kit.warns.indexOf(w); st.w1 = -1;
          bk.gazeA = ang; bk.twin = false;
          script._rocks(e, kit, sys, ang, m);
          if (m.twin) { // Zwillingsblick: zweiter Kopf blickt um twinOff Grad versetzt
            const b = ang + (Math.random() < 0.5 ? -1 : 1) * m.twinOff * DEG;
            const w2 = kit.warn(K.W_SECTOR, e.x, e.y, dur, K.S_GAZE);
            if (w2) { w2.ang = b; w2.half = m.half * DEG; w2.r = m.r; w2.sight = true; w2.tag = T_GAZE; st.w1 = kit.warns.indexOf(w2); bk.gazeB = b; bk.twin = true; script._rocks(e, kit, sys, b, m); }
          }
          e.facing = ang;
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          const bk = e.bk;
          st.t += dt;
          e.facing = st.ang;
          bk.lids = clamp((st.t - (m.windup - m.lids)) / m.lids, 0, 1);
          bk.gaze = st.t >= m.windup ? 1 : 0;
          for (let j = 0; j < 2; j++) {
            const k = j ? st.w1 : st.w0;
            if (k < 0) continue;
            const w = kit.warns[k];
            if (!w.on) continue;
            w.x = e.x; w.y = e.y;
            if (bk.gaze && !p.dead && G.BossKit.inWarn(w, p.x, p.y, 0)) bk.exposed = true; // sichtbar im Kegel: Pegel steigt
          }
          if (st.t < m.windup + m.dur) return false;
          this.cancel(e, st, m, kit);
          return true;
        },
        cancel(e, st, m, kit) {
          for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === T_GAZE) kit.drop(kit.warns[i]);
          e.bk.lids = 0; e.bk.gaze = 0; e.bk.twin = false;
        },
      },

      // Strudelsog: count Strudel nächst dem Ziel ziehen dur s mit pull px/s zur Mitte (Ring r), Kern = Bodenzone (Warnung windup)
      whirl: {
        start(e, st, m, kit, sys, p) {
          const L = e.bk.whirls;
          if (!L.length || !sys.zones) return false;
          let n = 0;
          for (let k = 0; k < m.count && n < L.length; k++) { // nächste noch freie Strudel zum Spieler
            let best = -1, bd = Infinity;
            for (let i = 0; i < L.length; i++) {
              if (L[i].on) continue;
              const d = Math.hypot(L[i].x - p.x, L[i].y - p.y);
              if (d < bd) { bd = d; best = i; }
            }
            if (best < 0) break;
            const w = L[best];
            w.on = true; w.k = 0; w.act = false;
            sys.zones.add(m.zone, w.x, w.y, w.x, w.y, kit.damage(e, 1), e.serial);
            n++;
          }
          st.n = n;
          e.facing = Math.atan2(p.y - e.y, p.x - e.x);
          return n > 0;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          const L = e.bk.whirls;
          e.bk.glow = Math.min(1, st.t / m.windup);
          const act = st.t >= m.windup;
          for (let i = 0; i < L.length; i++) {
            const w = L[i];
            if (!w.on) continue;
            w.k = Math.min(1, st.t / m.windup);
            w.act = act;
            if (act && !p.dead) {
              const dx = w.x - p.x, dy = w.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
              if (d > 4 && d < m.r) { const v = Math.min(d, m.pull * dt); p.x += (dx / d) * v; p.y += (dy / d) * v; if (G.obstacles.active) G.obstacles.resolve(p); }
            }
          }
          if (st.t < m.windup + m.dur) return false;
          this.cancel(e, st, m, kit);
          return true;
        },
        cancel(e) { const L = e.bk.whirls; for (let i = 0; i < L.length; i++) { L[i].on = false; L[i].act = false; } },
      },
    },

    // Boden: angekündigte Flut (Mint schimmernd, nie Orange) / Ebbe (dunkler Rand), Blick-Fels (Stein gestrichelt), Strudel (Spirale)
    renderGround(ctx, e, kit, time) {
      const bk = e.bk, calm = G.roomPainter && G.roomPainter.calm;
      for (let i = 0; i < bk.areas.length; i++) {
        const a = bk.areas[i];
        if (!(a.pend > 0)) continue;
        const k = 1 - a.pend / Math.max(0.1, a.pendMax);
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r * 1.05, 0, TAU);
        if (a.pendKind === 3) { // Fels: Steingrau
          ctx.globalAlpha = 0.15 + 0.25 * k; ctx.fillStyle = '#7d8a96'; ctx.fill();
          ctx.globalAlpha = 0.9; ctx.lineWidth = 4; ctx.strokeStyle = '#0e1620'; ctx.stroke();
          ctx.setLineDash(DASH); ctx.lineWidth = 2; ctx.strokeStyle = '#d8e0ea'; ctx.stroke(); ctx.setLineDash(NODASH);
        } else if (a.pendKind === 1) { // Flut kommt: Mint
          ctx.globalAlpha = 0.12 + 0.2 * k * (calm ? 1 : 0.7 + 0.3 * Math.sin(time * 6)); ctx.fillStyle = '#2f7f86'; ctx.fill();
          ctx.globalAlpha = 0.9; ctx.lineWidth = 2; ctx.strokeStyle = '#9fe8d0';
          ctx.setLineDash(DASH); ctx.lineDashOffset = -time * 16; ctx.stroke(); ctx.setLineDash(NODASH); ctx.lineDashOffset = 0;
        } else if (a.pendKind === 2) { // Ebbe: Wasser läuft ab
          ctx.globalAlpha = 0.5 * (1 - k); ctx.lineWidth = 2; ctx.strokeStyle = '#9fe8d0'; ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      for (let i = 0; i < bk.bows.length; i++) {
        const b = bk.bows[i];
        if (!(b.pend > 0) || !b.def || !b.def.pts2) continue;
        const k = 1 - b.pend / Math.max(0.1, b.pendMax), P = b.def.pts2;
        ctx.beginPath();
        for (let j = 0; j < P.length; j++) { const x = b.x + P[j][0], y = b.y + P[j][1]; if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.closePath();
        ctx.globalAlpha = b.pendKind === 1 ? 0.15 + 0.2 * k : 0.4 * (1 - k);
        ctx.fillStyle = '#2f7f86'; ctx.fill();
        ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.strokeStyle = '#9fe8d0';
        ctx.setLineDash(DASH); ctx.lineDashOffset = -time * 16; ctx.stroke(); ctx.setLineDash(NODASH); ctx.lineDashOffset = 0;
        ctx.globalAlpha = 1;
      }
      // Strudel: bei Ebbe Sog-Loch (dunkle Spirale), beim Strudelsog Zugring r (gestrichelt, dreht sich)
      const T = bk.T, M = bk.man && bk.man.kind === 'whirl' ? bk.man : null;
      for (let i = 0; i < bk.whirls.length; i++) {
        const w = bk.whirls[i];
        const dry = T.on && !T.flood;
        if (!dry && !w.on) continue;
        if (dry) { // nasser Grund des Sog-Lochs (sichtbar auch in Graustufen – art-director T4 B1)
          ctx.beginPath(); ctx.arc(w.x, w.y, 124, 0, TAU);
          ctx.globalAlpha = 0.6; ctx.fillStyle = '#14282e'; ctx.fill();
          ctx.globalAlpha = 0.9; ctx.lineWidth = 3; ctx.strokeStyle = '#0b161c'; ctx.stroke();
        }
        ctx.save();
        ctx.translate(w.x, w.y);
        ctx.rotate(calm ? 0 : -time * (w.act ? 3 : 1.2));
        ctx.globalAlpha = 0.75; ctx.strokeStyle = '#0b161c'; ctx.lineWidth = 6;
        ctx.beginPath();
        for (let a = 0; a < TAU * 2.5; a += 0.3) { const rr = 6 + a * 7; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (a) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
        ctx.strokeStyle = '#4fa8a0'; ctx.lineWidth = 2; ctx.globalAlpha = 0.7; ctx.stroke();
        if (w.on && M) {
          ctx.globalAlpha = 0.25 + 0.5 * w.k; ctx.setLineDash(DASH); ctx.strokeStyle = '#9fe8d0'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, M.r, 0, TAU); ctx.stroke(); ctx.setLineDash(NODASH);
          if (w.act) { // Pfeile nach innen
            ctx.beginPath();
            for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU, r0 = M.r - 10 - ((time * 60) % 50); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a + 0.12) * (r0 - 18), Math.sin(a + 0.12) * (r0 - 18)); ctx.lineTo(Math.cos(a - 0.12) * (r0 - 18), Math.sin(a - 0.12) * (r0 - 18)); }
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
  const DASH = [10, 8];
  const NODASH = [];

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.merduun = script;
})();
