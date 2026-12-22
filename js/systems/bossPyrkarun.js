// Pyrkarun, der Aschedrache (0.6 T4 A1) – Signatur „Schmelzzyklus“ je Amboss-Stelle: Amboss → (Warnung) Lava → Basaltblock → Schutt →
// (Warnring) Amboss. Daten: G.bossData.defs.pyrkarun.melt, Manöver 'melt' (pyr.schmelze). Alle Geländewechsel laufen über die
// Gelände-Befehle des Boss-Kits (B3: Warnung, Auswurf, höchstens ein Befehl je 0,25 s). Der Basaltblock ist der Konter: Ansturm in den
// Block → Prall, Betäubung (B5), Block wird zu Schutt; der Landesprung zerstört Blöcke im Radius.
// Zustand gehört zum Kampf (nicht gespeichert); Raum beim nächsten Betreten wieder heil (G.obstacles.setRoom).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  const ANVIL = 0, MELTWARN = 1, LAVA = 2, ROCK = 3, RUBBLE = 4, REBUILD = 5, COOLING = 6;
  // Schuttbrocken (feste Lage je Stelle, flach, ohne Kollision): [dx, dy, r]
  const RUBBLE_BITS = [[-34, -10, 13], [22, -24, 10], [30, 18, 14], [-12, 28, 9], [-40, 22, 7], [6, -2, 11], [44, -6, 6], [-22, -36, 6]];

  function makeSite(sd, x, y) {
    const s = { sd, x, y, state: ANVIL, prev: ANVIL, t: 0, warnT: 0, warnDur: 1 };
    // Befehle je Stelle einmal angelegt (keine Allokation im Kampf)
    s.melt = { cmd: 'convert', target: sd.anvil, to: sd.lava, warn: 0, warnR: 0, x, y, eject: true, site: s, onApply: onMelted, onCancel: onCancelled };
    s.cool = { cmd: 'convert', target: sd.lava, to: sd.rock, warn: 0, x, y, eject: true, site: s, onApply: onCooled };
    s.brk = { cmd: 'remove', target: sd.rock, warn: 0, x, y, site: s, onApply: null };
    s.build = { cmd: 'add', to: sd.anvil, warn: 0, warnR: 0, x, y, eject: true, site: s, onApply: onBuilt, onCancel: onCancelled };
    return s;
  }
  function onMelted(e, c) { c.site.state = LAVA; c.site.t = 0; }
  function onCooled(e, c) { c.site.state = ROCK; c.site.t = 0; }
  function onBuilt(e, c) { c.site.state = ANVIL; c.site.t = 0; }
  function onCancelled(e, c) { // Phasenauftritt hat die Warnung gelöscht: Stelle bleibt, wie sie war
    const s = c.site;
    if (s.state === MELTWARN) s.state = s.prev;
    else if (s.state === REBUILD) { s.state = RUBBLE; s.t = Math.max(0, e.bk.def.melt.rubble - 2); }
  }

  function pools(bk) {
    let n = 0;
    for (let i = 0, L = bk.sites, s; i < L.length && (s = L[i]); i++) if (s.state === MELTWARN || s.state === LAVA) n++;
    return n;
  }

  function breakRock(s, kit, e) {
    if (s.state !== ROCK) return;
    s.state = RUBBLE;
    s.t = 0;
    kit.terrain(e, s.brk);
    const sys = kit.sys;
    if (sys.particles) sys.particles.burst('dust', s.x, s.y, 16);
  }

  const script = {
    init(e, kit) {
      const bk = e.bk;
      const M = bk.def.melt;
      bk.sites = [];
      for (const sd of M.sites) {
        const d = kit.orig.get(sd.anvil);
        if (d) bk.sites.push(makeSite(sd, d.x, d.y));
      }
      bk.meltT = M.every[0];
      bk.hinted = false;
    },

    update(e, dt, kit) {
      const bk = e.bk;
      const M = bk.def.melt;
      if (bk.mode !== 'intro') bk.meltT -= dt;
      for (let i = 0, L = bk.sites, s; i < L.length && (s = L[i]); i++) {
        s.t += dt;
        if (s.state === LAVA && s.t >= M.lava) { s.state = COOLING; kit.terrain(e, s.cool); }
        else if (s.state === RUBBLE && s.t >= M.rubble) {
          s.state = REBUILD;
          s.build.warn = M.rebuild.warn;
          s.build.warnR = M.rebuild.r;
          s.warnT = 0;
          s.warnDur = M.rebuild.warn;
          kit.terrain(e, s.build);
        }
        if (s.state === MELTWARN || s.state === REBUILD) s.warnT += dt;
        if (s.state === ROCK && !bk.hinted && bk.mode !== 'intro') { // Hinweis einmal je Kampf, sobald der erste Basaltblock steht (nicht im Phasenauftritt)
          bk.hinted = true;
          const cb = kit.sys.callbacks;
          if (cb && cb.onBossCall) cb.onBossCall(e, -1, M.hint, 2, 0);
        }
      }
    },

    // Ansturm-Vorliebe (Manöverdaten lean): nächstliegender Basaltblock höchstens arc° neben der Linie zum Spieler und höchstens
    // beyond px hinter ihm. Abknicken nur so weit, dass der Spieler im inneren keep-Anteil des Streifens bleibt.
    aimCharge(e, ang, m, p) {
      const L = m.lean, sites = e.bk.sites;
      const dp = Math.hypot(p.x - e.x, p.y - e.y);
      if (dp < 1) return ang;
      const arc = (L.arc * Math.PI) / 180;
      const maxDev = Math.min(arc, Math.asin(Math.min(1, (L.keep * m.width * 0.5) / dp)));
      let best = 0, bestAbs = Infinity;
      for (let i = 0; i < sites.length; i++) {
        const s = sites[i];
        if (s.state !== ROCK) continue;
        const ds = Math.hypot(s.x - e.x, s.y - e.y);
        if (ds < e.radius || ds > dp + L.beyond) continue;
        let d = Math.atan2(s.y - e.y, s.x - e.x) - ang;
        d -= TAU * Math.round(d / TAU);
        if (Math.abs(d) <= arc && Math.abs(d) < bestAbs) { bestAbs = Math.abs(d); best = d; }
      }
      if (bestAbs === Infinity) return ang;
      return ang + Math.max(-maxDev, Math.min(maxDev, best));
    },

    // Schmelze fällig? (Takt je Phase, Obergrenze gleichzeitiger Pfützen)
    wants(e) {
      const bk = e.bk;
      const M = bk.def.melt;
      const ph = Math.min(2, bk.phase);
      if (bk.meltT > 0 || pools(bk) >= M.max[ph]) return null;
      for (let i = 0, L = bk.sites, s; i < L.length && (s = L[i]); i++) if (s.state === ANVIL || s.state === ROCK) return M.maneuver;
      return null;
    },

    // Lavaflut beginnt: offene Pfützen erstarren sofort zu Basalt (nie Lava auf Inseln oder in der sicheren Mitte; boss-designer T4 A1)
    onPattern(e, kit) {
      for (let i = 0, L = e.bk.sites, s; i < L.length && (s = L[i]); i++) if (s.state === LAVA) { s.state = COOLING; s.t = 0; kit.terrain(e, s.cool); }
    },

    onRam(e, tag, kit) {
      for (let i = 0, L = e.bk.sites, s; i < L.length && (s = L[i]); i++) if (s.sd.rock === tag) breakRock(s, kit, e);
    },

    onImpact(e, x, y, r, prefix, kit) {
      for (let i = 0, L = e.bk.sites, s; i < L.length && (s = L[i]); i++) {
        if (s.state !== ROCK || s.sd.rock.indexOf(prefix) !== 0) continue;
        if ((s.x - x) * (s.x - x) + (s.y - y) * (s.y - y) <= (r + 60) * (r + 60)) breakRock(s, kit, e);
      }
    },

    handlers: {
      // Beckenschmelze: Warnkreis um eine Amboss-/Block-Stelle (die dem Ziel nächste), danach Lava
      melt: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk;
          const M = bk.def.melt;
          if (pools(bk) >= M.max[Math.min(2, bk.phase)]) return false;
          let best = null, bd = Infinity;
          for (let i = 0, L = bk.sites, s; i < L.length && (s = L[i]); i++) {
            if (s.state !== ANVIL && s.state !== ROCK) continue;
            const d = (s.x - p.x) * (s.x - p.x) + (s.y - p.y) * (s.y - p.y);
            if (d < bd) { bd = d; best = s; }
          }
          if (!best) return false;
          best.prev = best.state;
          best.melt.target = best.state === ROCK ? best.sd.rock : best.sd.anvil;
          best.melt.warn = m.windup;
          best.melt.warnR = m.r;
          const w = kit.terrain(e, best.melt);
          if (!w) return false;
          if (w !== true) w.tag = 9; // Schmelzkreis (Kombo K2: Ausbruch hält Abstand)
          best.state = MELTWARN;
          best.warnT = 0;
          best.warnDur = m.windup;
          bk.meltT = M.every[Math.min(2, bk.phase)];
          st.ax = best.x;
          st.ay = best.y;
          e.facing = Math.atan2(best.y - e.y, best.x - e.x);
          return true;
        },
        update(e, st, m, dt) {
          st.t += dt;
          e.facing = Math.atan2(st.ay - e.y, st.ax - e.x);
          e.bk.glow = Math.min(1, st.t / 0.6); // Glutball im Maul
          return st.t >= Math.min(m.windup, 0.8); // Boss wirft den Glutball; die Schmelze läuft als Gelände-Befehl weiter
        },
      },
    },

    // Boden: Glühen der schmelzenden Stelle, Erstarren der Pfütze, Schutt
    renderGround(ctx, e, kit, time) {
      const bk = e.bk;
      const M = bk.def.melt;
      const D = G.drawKit;
      for (let i = 0, L = bk.sites, s; i < L.length && (s = L[i]); i++) {
        if (s.state === MELTWARN) {
          const k = Math.min(1, s.warnT / s.warnDur);
          D.groundGlow(ctx, s.x, s.y, 60 + 70 * k, '#ff823c', 0.25 + 0.35 * k);
        } else if (s.state === LAVA && s.t > M.lava - M.cool) { // erstarrt: Rand dunkelt, Ring schrumpft, Block liegt schon in der Pfütze
          const k = Math.min(1, (s.t - (M.lava - M.cool)) / M.cool);
          ctx.strokeStyle = '#1e1418';
          ctx.globalAlpha = 0.5 + 0.4 * k;
          ctx.lineWidth = 10 + 30 * k;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 130 - 20 * k - ctx.lineWidth / 2, 0, TAU);
          ctx.stroke();
          ctx.globalAlpha = k;
          ctx.fillStyle = '#3a2a3a';
          ctx.beginPath();
          ctx.arc(s.x, s.y, 60 * (0.6 + 0.4 * k), 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (s.state === RUBBLE || s.state === REBUILD) {
          ctx.fillStyle = '#261c24';
          ctx.strokeStyle = '#4a3a44';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i < RUBBLE_BITS.length; i++) {
            const b = RUBBLE_BITS[i];
            ctx.moveTo(s.x + b[0] + b[2], s.y + b[1]);
            ctx.lineTo(s.x + b[0], s.y + b[1] + b[2] * 0.8);
            ctx.lineTo(s.x + b[0] - b[2], s.y + b[1] + b[2] * 0.2);
            ctx.lineTo(s.x + b[0] - b[2] * 0.4, s.y + b[1] - b[2] * 0.9);
            ctx.closePath();
          }
          ctx.fill();
          ctx.stroke();
        }
      }
    },
  };

  script.STATES = Object.freeze({ ANVIL, MELTWARN, LAVA, ROCK, RUBBLE, REBUILD, COOLING });
  G.bossScripts = G.bossScripts || {};
  G.bossScripts.pyrkarun = script;
})();
