// Isvaldra, die Reifwitwe (0.6 T4 B1) – Turm-Boss Ebene 60 (Bereich Frost, Arena frostthron). Steckbrief: docs/turm-bosse-ideen.md B6.
// Signatur Kälte (ab Phase 2): Debuff-Pegel (N9, defs.isvaldra.gauge, Tempo −30 % × Pegel, nie Betäubung) steigt stetig; in einem nutzbaren
//   Wärmekreis (Markierungen warm.marks) sinkt er. Wärmekreis-Frost (P2) lässt einen Kreis dur s gefrieren – höchstens warm.maxFrozen, nie
//   benachbart, damit immer mindestens 2 nutzbar sind. Muster Blizzard: Kälte außerhalb × factor, bei vollem Pegel leichter Treffer.
// Phase 3: fest am Thron (Ausnahme Boss-Regel 5, Nutzer 20.12.2026; bk.still), Eiswuchs an den Markierungen growMarks, Doppellanze,
//   Thron-Aura (Kälte × auraFactor im Umkreis auraR des Throns).
// Eislanze: Linie bis zum ersten Hindernis; ist es ein Eisblock (Kennungs-Anfang aus m.shatter), zerplatzt er in m.splinters Linien.
//   Zerplatzte Arena-Blöcke wachsen nach regrow.after s wieder (Gelände-Warnung regrow.warn, Auswurf) – die Deckung bleibt.
// Haken: leapTarget (Thronteleport), salvoSpots (Nova auf den zuletzt gefrorenen Kreis), allow (Frost nie kurz vor dem Blizzard, nie im
// Blizzard; Eiswuchs nur mit freier Stelle). Zeichnung des Körpers: js/entities/bossVisuals.js (drawIsvaldra).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;
  const T_LANCE = 17, T_SPLINTER = 18;
  const MAXL = 2;              // Lanzen je Manöver
  const MAXS = 12;             // Splitterlinien gleichzeitig (2 Blöcke × 6)
  const DASH = [4, 6];
  const WARM_FILL = '#f6e6b0';
  const NODASH = [];

  function prefixed(tag, list) { if (!tag) return false; for (let i = 0; i < list.length; i++) if (tag.indexOf(list[i]) === 0) return true; return false; }

  // Gelände-Befehle (fest angelegt): Eiswuchs, Zerplatzen, Nachwachsen
  function onGrow(e, c) { c.ref.state = 1; c.ref.life = c.ref.lifeMax; c.ref.busy = false; }
  function onGone(e, c) { c.ref.state = 0; c.ref.busy = false; if (c.ref.regrowAfter > 0) c.ref.regrowT = c.ref.regrowAfter; }
  function onBack(e, c) { c.ref.state = 1; c.ref.busy = false; }
  function onCancel(e, c) { c.ref.busy = false; }

  const script = {
    init(e, kit) {
      const bk = e.bk, def = bk.def;
      const sc = kit.sys && kit.sys.roomScene ? kit.sys.roomScene() : null;
      const mark = (id) => (sc ? sc.marks.find((m) => m.id === id) : null);
      bk.warm = def.warm.marks.map((id) => { const m = mark(id); return { x: m ? m.x : 0, y: m ? m.y : 0, r: m ? m.r : 110, frozen: 0, freeze: 0, freezeMax: 1 }; });
      const th = kit.orig.get(def.throne.id);
      bk.throne = { x: th ? th.x : e.x, y: th ? th.y : e.y - 170, h: th && th.h ? th.h : 120 };
      bk.grow = def.growMarks.map((id) => {
        const m = mark(id);
        const g = { id, x: m ? m.x : 0, y: m ? m.y : 0, state: 0, busy: false, life: 0, lifeMax: 14, regrowAfter: 0, regrowT: 0 };
        g.cAdd = { cmd: 'add', to: id, warn: 0, x: g.x, y: g.y, eject: true, ref: g, onApply: onGrow, onCancel };
        g.cRem = { cmd: 'remove', target: id, warn: 0, x: g.x, y: g.y, ref: g, onApply: onGone, onCancel };
        return g;
      });
      // Arena-Eisblöcke (zerplatzen durch die Lanze, wachsen nach)
      bk.blocks = [];
      for (const [id, d] of kit.orig) {
        if (id.indexOf('eisblock-') !== 0) continue;
        const b = { id, x: d.x, y: d.y, state: 1, busy: false, regrowAfter: def.regrow.after, regrowT: 0 };
        b.cRem = { cmd: 'remove', target: id, warn: 0, x: d.x, y: d.y, ref: b, onApply: onGone, onCancel };
        b.cAdd = { cmd: 'add', to: id, warn: 0, x: d.x, y: d.y, eject: true, ref: b, onApply: onBack, onCancel };
        bk.blocks.push(b);
      }
      bk.lance = { n: 0, tag: [null, null], ex: new Float32Array(MAXL), ey: new Float32Array(MAXL), w: new Int16Array(MAXL) };
      bk.spl = { n: 0, w: new Int16Array(MAXS), t: 0, dmg: 0, id: null };
      bk.lastFrozen = -1;
      bk.bliz = 0;       // 0 aus, (0, 1) Warnung, 1 Blizzard
      bk.tickT = 0;
      bk.frostPick = -1;
    },

    onPhase(e, n, kit) {
      const bk = e.bk;
      if (n >= 2) { // „Der Thron erwacht!“: fest am Thron (im Phasenauftritt, still und unverwundbar)
        e.x = e.prevX = bk.throne.x;
        e.y = e.prevY = bk.throne.y + bk.def.throne.dy;
        bk.still = true;
      }
    },

    _inWarm(bk, x, y) {
      for (let i = 0; i < bk.warm.length; i++) {
        const w = bk.warm[i];
        if (w.frozen > 0) continue;
        if ((x - w.x) * (x - w.x) + (y - w.y) * (y - w.y) <= w.r * w.r) return true;
      }
      return false;
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, def = bk.def, D = def.gauge, p = sys.player;
      // Kälte (N9): Wärmekreis = sicher; Blizzard außerhalb × factor; Thron-Aura (P3) × auraFactor
      const warm = this._inWarm(bk, p.x, p.y);
      if (warm) kit.gauge.safe = true;
      else {
        let src = 0;
        if (bk.bliz >= 1 && bk.man) src += D.rise * (bk.man.factor - 1);
        if (bk.phase >= 2) { const dx = p.x - bk.throne.x, dy = p.y - bk.throne.y; if (dx * dx + dy * dy < def.throne.auraR * def.throne.auraR) src += D.rise * (def.throne.auraFactor - 1); }
        kit.gauge.src = src;
        if (bk.bliz >= 1 && bk.man && kit.gauge.v >= 0.999 && !p.dead) { // voller Pegel im Blizzard: leichter Treffer, nie Sofort-Tod
          bk.tickT -= dt;
          if (bk.tickT <= 0) { bk.tickT = bk.man.tickEvery; const d = kit.hitPlayer(p, kit.damage(e, bk.man.tick), 'isv.blizzard', false); if (kit.byManeuver) kit.byManeuver['isv.blizzard'] = (kit.byManeuver['isv.blizzard'] || 0) + (d || 0); }
        }
      }
      for (let i = 0; i < bk.warm.length; i++) { const w = bk.warm[i]; if (w.frozen > 0) w.frozen -= dt; if (w.freeze > 0) w.freeze -= dt; }
      // Eiswuchs-Blöcke vergehen, Arena-Blöcke wachsen nach
      for (let i = 0; i < bk.grow.length; i++) {
        const g = bk.grow[i];
        if (g.state === 1 && !g.busy && g.life > 0) { g.life -= dt; if (g.life <= 0 && kit.terrain(e, g.cRem)) g.busy = true; }
      }
      for (let i = 0; i < bk.blocks.length; i++) {
        const b = bk.blocks[i];
        if (b.state !== 0 || b.busy || !(b.regrowT > 0)) continue;
        b.regrowT -= dt;
        if (b.regrowT <= 0) { b.cAdd.warn = def.regrow.warn; if (kit.terrain(e, b.cAdd)) b.busy = true; else b.regrowT = 1; }
      }
      // Splitterlinien: Treffer nach ihrer Warnung
      const S = bk.spl;
      if (S.n > 0) {
        S.t -= dt;
        if (S.t <= 0) {
          for (let i = 0; i < S.n; i++) { const w = kit.warns[S.w[i]]; if (w.on && w.tag === T_SPLINTER) { kit.hitWarn(w, S.dmg, S.id); kit.drop(w); } }
          S.n = 0;
        }
      }
    },

    // Thronteleport: Punkt vor dem Thron (false = steht schon dort)
    leapTarget(e, m, p, out) {
      const bk = e.bk;
      const x = bk.throne.x, y = bk.throne.y + bk.def.throne.dy;
      if (Math.hypot(e.x - x, e.y - y) < 160) return false;
      out.x = x; out.y = y;
      return true;
    },

    // Nova auf den zuletzt gefrorenen Wärmekreis (Kombo Frost → Nova), sonst am Boss
    salvoSpots(e, m, p, P) {
      const bk = e.bk;
      const w = bk.lastFrozen >= 0 ? bk.warm[bk.lastFrozen] : null;
      P[0] = w ? w.x : e.x; P[1] = w ? w.y : e.y;
      return 1;
    },

    _canFreeze(bk) { // ein Kreis, der gefrieren darf: nicht gefroren, Obergrenze, nicht neben einem gefrorenen
      const N = bk.def.warm.neighbors;
      let n = 0;
      for (let i = 0; i < bk.warm.length; i++) if (bk.warm[i].frozen > 0 || bk.warm[i].freeze > 0) n++;
      if (n >= bk.def.warm.maxFrozen) return -2;
      return n;
    },

    allow(e, id, kit) {
      const bk = e.bk;
      if (id === 'isv.frost' || id === 'isv.frostnova') {
        if (bk.bliz > 0 || this._canFreeze(bk) < 0) return false;
        const F = G.bossData.maneuvers['isv.frost'], pa = bk.ph.pattern;
        return !pa || bk.patT > F.windup + F.dur + 2; // nie kurz vor dem Blizzard: dann sind alle 4 Wärmekreise nutzbar
      }
      if (id === 'isv.eiswuchs' || id === 'isv.eisfalle') {
        let n = 0, free = 0;
        for (let i = 0; i < bk.grow.length; i++) { if (bk.grow[i].state === 1 || bk.grow[i].busy) n++; else free++; }
        return free > 0 && n < G.bossData.maneuvers['isv.eiswuchs'].max;
      }
      if (id === 'isv.teleport') return !bk.still;
      return true;
    },

    handlers: {
      // Eislanze: Linie (width) bis zum ersten festen Hindernis; Eisblock → zerplatzt in Splitterlinien
      lance: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk, L = bk.lance, K = G.BossKit;
          const a0 = Math.atan2(p.y - e.y, p.x - e.x);
          L.n = 0;
          for (let i = 0; i < Math.min(MAXL, m.count); i++) {
            const a = a0 + (m.count > 1 ? (i / (m.count - 1) - 0.5) * m.spread * DEG : 0);
            const len = K.rayLength(e.x, e.y, a, m.width / 2, 1800, sys.world, G.Obstacles.SHOT);
            const k = K.rayLength.hit;
            const w = kit.warn(K.W_RECT, e.x, e.y, m.windup);
            if (!w) continue;
            w.ang = a; w.len = len + 10; w.hw = m.width / 2; w.tag = T_LANCE;
            L.tag[L.n] = k >= 0 ? G.obstacles.tag[k] : null;
            L.ex[L.n] = e.x + Math.cos(a) * len; L.ey[L.n] = e.y + Math.sin(a) * len;
            L.w[L.n] = kit.warns.indexOf(w);
            L.n++;
          }
          e.facing = a0;
          st.ang = a0;
          return L.n > 0;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          e.facing = st.ang;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const bk = e.bk, L = bk.lance;
          for (let i = 0; i < L.n; i++) {
            const w = kit.warns[L.w[i]];
            if (w.on && w.tag === T_LANCE) { kit.hitWarn(w, kit.damage(e, m.damage), m.id); kit.drop(w); }
            if (prefixed(L.tag[i], m.shatter)) script._shatter(e, kit, sys, L.tag[i], st.ang + i * 0.7, m);
          }
          L.n = 0;
          if (sys.camera) sys.camera.shake(0.2);
          return true;
        },
        cancel(e, st, m, kit) { for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === T_LANCE) kit.drop(kit.warns[i]); e.bk.lance.n = 0; },
      },

      // Wärmekreis-Frost: der nutzbare Kreis nächst dem Spieler (nie neben einem gefrorenen) gefriert nach windup für dur s
      frost: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk, N = bk.def.warm.neighbors;
          if (script._canFreeze(bk) < 0) return false;
          let pick = -1, bd = Infinity;
          for (let i = 0; i < bk.warm.length; i++) {
            const w = bk.warm[i];
            if (w.frozen > 0 || w.freeze > 0) continue;
            let near = false;
            for (let q = 0; q < N[i].length; q++) { const j = N[i][q]; if (bk.warm[j].frozen > 0 || bk.warm[j].freeze > 0) near = true; }
            if (near) continue;
            const d = Math.hypot(w.x - p.x, w.y - p.y);
            if (d < bd) { bd = d; pick = i; }
          }
          if (pick < 0) return false;
          bk.warm[pick].freeze = m.windup; bk.warm[pick].freezeMax = m.windup;
          st.n = pick;
          e.facing = Math.atan2(bk.warm[pick].y - e.y, bk.warm[pick].x - e.x);
          return true;
        },
        update(e, st, m, dt) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const w = e.bk.warm[st.n];
          w.freeze = 0; w.frozen = m.dur;
          e.bk.lastFrozen = st.n;
          return true;
        },
        cancel(e, st) { const w = e.bk.warm[st.n]; if (w) w.freeze = 0; },
      },

      // Eiswuchs (P3): neuer Eisblock an einer freien Markierung nahe dem Spieler (Gelände-Warnung windup, Auswurf), life s
      grow: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          let pick = -1, bd = Infinity;
          for (let i = 0; i < bk.grow.length; i++) {
            const g = bk.grow[i];
            if (g.state !== 0 || g.busy) continue;
            const d = Math.hypot(g.x - p.x, g.y - p.y);
            if (d < bd) { bd = d; pick = i; }
          }
          if (pick < 0) return false;
          const g = bk.grow[pick];
          g.lifeMax = m.life;
          g.cAdd.warn = m.windup;
          if (!kit.terrain(e, g.cAdd)) return false;
          g.busy = true;
          e.facing = Math.atan2(g.y - e.y, g.x - e.x);
          return true;
        },
        update(e, st, m, dt) {
          st.t += dt;
          e.bk.glow = Math.min(1, st.t / m.windup);
          return st.t >= m.windup;
        },
      },

      // Blizzard (Muster): Warnung windup, dann dur s – Kälte außerhalb nutzbarer Wärmekreise × factor (update oben); Boss greift nicht an
      blizzard: {
        start(e, st, m, kit, sys) {
          const bk = e.bk;
          for (let i = 0; i < bk.warm.length; i++) if (bk.warm[i].frozen > 0 || bk.warm[i].freeze > 0) return false; // alle 4 nutzbar
          bk.bliz = 0.01;
          bk.tickT = 0;
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          if (!e.bk.still) kit._walk(e, dt, p, sys);
          e.bk.bliz = st.t < m.windup ? Math.max(0.01, st.t / m.windup) : 1;
          if (st.t < m.windup + m.dur) return false;
          e.bk.bliz = 0;
          return true;
        },
        cancel(e) { e.bk.bliz = 0; },
      },
    },

    // Block zerplatzt: Befehl entfernen (sofort), Splitterlinien ab splinterFrom px um die Mitte (Spalt ≥ 75 px)
    _shatter(e, kit, sys, tag, ang, m) {
      const bk = e.bk, O = G.obstacles, K = G.BossKit, S = bk.spl;
      const k = O.indexOf(tag);
      if (k < 0) return;
      const cx = O.cx[k], cy = O.cy[k];
      let ref = null;
      for (let i = 0; i < bk.blocks.length && !ref; i++) if (bk.blocks[i].id === tag) ref = bk.blocks[i];
      for (let i = 0; i < bk.grow.length && !ref; i++) if (bk.grow[i].id === tag) ref = bk.grow[i];
      if (!ref || ref.busy) return;
      if (!kit.terrain(e, ref.cRem)) return;
      ref.busy = true;
      if (sys.particles && !(G.roomPainter && G.roomPainter.calm)) sys.particles.burst('debris', cx, cy, 10, '#cfe6f5');
      S.dmg = kit.damage(e, m.splinterDamage);
      S.id = m.id;
      S.t = m.splinterWarn;
      for (let j = 0; j < m.splinters && S.n < MAXS; j++) {
        const a = ang + (j + 0.5) * (TAU / m.splinters);
        const w = kit.warn(K.W_RECT, cx + Math.cos(a) * m.splinterFrom, cy + Math.sin(a) * m.splinterFrom, m.splinterWarn);
        if (!w) break;
        w.ang = a; w.len = m.splinterLen; w.hw = m.width / 2; w.tag = T_SPLINTER;
        S.w[S.n++] = kit.warns.indexOf(w);
      }
    },

    // Boden: Wärmekreise (Elfenbein, gepunktet, langsam), gefroren (Blauweiß + Kristalle), Frost-Ankündigung, Thron-Aura (P3), Blizzard-Schlieren
    renderGround(ctx, e, kit, time) {
      const bk = e.bk, calm = G.roomPainter && G.roomPainter.calm;
      const cold = bk.phase >= 1;
      for (let i = 0; i < bk.warm.length; i++) {
        const w = bk.warm[i];
        const frozen = w.frozen > 0;
        const puls = calm ? 0 : 0.04 * Math.sin(time * Math.PI); // 0,5 Hz
        ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU);
        ctx.globalAlpha = frozen ? 0.42 : (cold ? 0.22 : 0.12) + puls + (bk.bliz > 0 ? 0.12 : 0);
        ctx.fillStyle = frozen ? '#bfe0ff' : WARM_FILL;
        ctx.fill();
        if (!frozen) { // warmer Schein von der Mitte (Elfenbein statt Grau – art-director T4 B1)
          ctx.globalAlpha = cold ? 0.1 : 0.05; ctx.beginPath(); ctx.arc(w.x, w.y, w.r * 0.55, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU);
        }
        ctx.globalAlpha = cold || frozen ? 0.85 : 0.4;
        ctx.setLineDash(DASH);
        ctx.lineWidth = 2;
        ctx.strokeStyle = frozen ? '#eaf6ff' : '#f0e4c0';
        ctx.stroke();
        ctx.setLineDash(NODASH);
        if (frozen || w.freeze > 0) { // Eiskristalle am Rand (wachsen in der Ankündigung)
          const k = frozen ? 1 : 1 - w.freeze / Math.max(0.1, w.freezeMax);
          ctx.globalAlpha = 0.9; ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let j = 0; j < 10; j++) {
            const a = (j / 10) * TAU, x0 = w.x + Math.cos(a) * w.r, y0 = w.y + Math.sin(a) * w.r, l = 16 * k;
            ctx.moveTo(x0, y0); ctx.lineTo(x0 - Math.cos(a) * l, y0 - Math.sin(a) * l);
            ctx.moveTo(x0 - Math.cos(a + 0.5) * l * 0.5, y0 - Math.sin(a + 0.5) * l * 0.5); ctx.lineTo(x0, y0);
          }
          ctx.stroke();
          if (frozen && w.frozen < 1.2) { // vor dem Auftauen: Elfenbein-Aufleuchten
            ctx.globalAlpha = 0.5 * (1 - w.frozen / 1.2); ctx.fillStyle = '#f0e4c0';
            ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.fill();
          }
        } else if (cold && !calm) { // Funken steigen auf (Elfenbein)
          ctx.fillStyle = '#f0e4c0'; ctx.globalAlpha = 0.7;
          ctx.beginPath();
          for (let j = 0; j < 5; j++) { const q = (time * 0.4 + j * 0.2) % 1, a = j * 1.3 + i; const x = w.x + Math.cos(a) * w.r * 0.6, y = w.y + Math.sin(a) * w.r * 0.6 - q * 30; ctx.moveTo(x + 2, y); ctx.arc(x, y, 2, 0, TAU); }
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (bk.phase >= 2) { // Thron-Aura: kühler gestrichelter Ring
        ctx.globalAlpha = 0.5; ctx.setLineDash(DASH); ctx.lineDashOffset = calm ? 0 : -time * 8;
        ctx.strokeStyle = '#9cc4e0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bk.throne.x, bk.throne.y, bk.def.throne.auraR, 0, TAU); ctx.stroke();
        ctx.setLineDash(NODASH); ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
      }
      if (bk.bliz > 0 && !calm) { // Schlieren um den Spieler (nie Sicht nehmend)
        const p = kit.sys && kit.sys.player;
        if (p) {
          ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 2; ctx.globalAlpha = 0.5 * Math.min(1, bk.bliz * 1.5);
          ctx.beginPath();
          for (let j = 0; j < 56; j++) {
            const q = (j * 0.618 + time * 0.9) % 1, x = p.x - 700 + ((j * 97) % 1400) + q * 120, y = p.y - 500 + q * 1000;
            ctx.moveTo(x, y); ctx.lineTo(x + 26, y + 34);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.isvaldra = script;
})();
