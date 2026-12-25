// MIMO-Wächter „Hüter der Letzten Pforte“ (0.7 WB7) – Welt-Boss der MIMO-Dimension. Steckbrief: docs/welt-bosse-ideen.md W7.
// Signatur Torring-Portale: flache Bodenringe in Paaren (Zustand e.bk.gates, kein Gelände, für den Spieler ohne Wirkung). Was der Wächter
//   hineinschickt, kommt in gleicher Richtung am Partner wieder heraus – Geschosse (einmal je Geschoss), Keile, Streifen und er selbst.
//   Paar A (Portale 0/1) ab Phase 1, Paar B (2/3) ab Phase 2, Phase 4: alle kreisen langsam, stehen aber still, solange ein Portal-Zug läuft.
//   Jede Warnung zeigt ab Sekunde 0 beide Seiten (Warnform = Wirkform); ein Zug trifft den Spieler je Welle höchstens einmal.
// Arten: gatefan (Portalfächer), gaterun (Sternenlauf), gatemove (Portalverschiebung), gatebeam (Prismastrahl), gatestream (Muster Pfortenstrom);
//   Sternenregen = salvo at 'script' (Kreis auf dem Ziel + Spiegelpaare neben den Portalen). Zieht der Kampf weiter als gate.leash px,
//   schließen sich die Portale und öffnen ohne Schaden um den Wächter neu. Werte: js/data/bosses.js pf.* und defs.mimoGuardian.gate.
// Nur Laufzeit-Zustand, nichts wird gespeichert.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const T_FAN = 51, T_RUN = 52, T_MOVE = 53, T_BEAM = 54, T_STREAM = 55;

  function dropTag(kit, tag) {
    for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (w.on && w.tag === tag) kit.drop(w); }
  }

  function rect(kit, x, y, ang, len, hw, dur, tag) {
    const w = kit.warn(G.BossKit.W_RECT, x, y, dur);
    if (!w) return null;
    w.ang = ang; w.len = len; w.hw = hw; w.tag = tag;
    return w;
  }

  function sector(kit, x, y, ang, r, half, dur, tag) {
    const w = kit.warn(G.BossKit.W_SECTOR, x, y, dur);
    if (!w) return null;
    w.ang = ang; w.r = r; w.half = half; w.tag = tag;
    return w;
  }

  // Alle Warnungen mit Kennung tag schlagen ein: Spieler höchstens einmal, Verbündete je Fläche
  function strike(kit, sys, tag, dmg, id) {
    const p = sys.player, edge = G.groundZoneData.zones.hitEdge;
    let target = null;
    for (let i = 0; i < kit.warns.length && !target; i++) { const w = kit.warns[i]; if (w.on && w.tag === tag && !p.dead && G.BossKit.inWarn(w, p.x, p.y, p.radius * edge)) target = w; }
    for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (w.on && w.tag === tag && (!target || w === target)) kit.hitWarn(w, dmg, id); }
    dropTag(kit, tag);
    return !!target;
  }

  const live = (bk) => (bk.phase >= 1 ? 4 : 2); // benutzbare Portale (Paar B ab Phase 2)

  // Eingang für einen Zug m: der Ausgang (Partner) liegt m.near–hi px vom Ziel, der Eingang m.from–m.reach px vom Wächter; bevorzugt wird der
  // Ausgang nächst dem Ziel. −1 = gerade keiner (Zug fällt aus, allow)
  function pickGate(e, p, m, hi) {
    const g = e.bk.gates, n = live(e.bk);
    let best = -1, bs = Infinity;
    for (let i = 0; i < n; i++) {
      const o = g[i ^ 1];
      const din = Math.hypot(g[i].x - e.x, g[i].y - e.y), dout = Math.hypot(o.x - p.x, o.y - p.y);
      if (din > m.reach || din < m.from || dout < m.near || dout > hi) continue;
      if (dout < bs) { bs = dout; best = i; }
    }
    return best;
  }

  function burst(sys, e, x, y, n) { if (sys.particles) sys.particles.burst('spark', x, y, n, e.def.visual.particle); }

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.pforte = {
    init(e, kit) {
      const bk = e.bk, D = bk.def.gate, sys = kit.sys, W = sys.world, p = sys.player;
      bk.gates = [];
      for (let i = 0; i < 4; i++) bk.gates.push({ x: 0, y: 0, open: 0, hot: 0, out: 0 }); // open 0–1 sichtbar, hot 0–1 aktiv, out 0–1 Austritt
      this._place(bk, p.x, p.y, W, D); // Kampfort: wo der Spieler beim Auftritt steht (wie bossArena)
      bk.gateBusy = false;  // ein Portal-Zug läuft: Portale stehen still
      bk.gateMove = false;  // Kampf ist weitergezogen: Portale schließen sich und öffnen um den Wächter neu
      bk.beam = { on: false, i: 0, a0: 0, a1: 0, r: 0, hw: 0 };
      bk.pass = 0;         // Geschosse durch Portale (Test)
    },

    // Grundstellung um (x, y): Paar A bei 0°/180°, Paar B bei 90°/270° auf dem Ring, genug Abstand zum Weltrand
    _place(bk, x, y, W, D) {
      const mx = Math.min(D.reach + 80, W.width / 2), my = Math.min(D.reach + 80, W.height / 2);
      bk.gx = Math.max(mx, Math.min(W.width - mx, x));
      bk.gy = Math.max(my, Math.min(W.height - my, y));
      for (let i = 0; i < 4; i++) {
        const a = ((i & 1) * 180 + (i >> 1) * 90) * DEG;
        bk.gates[i].x = bk.gx + Math.cos(a) * D.ring;
        bk.gates[i].y = bk.gy + Math.sin(a) * D.ring;
      }
    },

    update(e, dt, kit, sys) {
      const bk = e.bk, g = bk.gates, D = bk.def.gate, n = live(bk);
      if (!bk.gateBusy && !bk.gateMove && bk.mode !== 'intro' && Math.hypot(e.x - bk.gx, e.y - bk.gy) > D.leash) {
        // Nur umziehen, wenn der neue Kampfort wirklich woanders liegt (am Weltrand bleibt er, wo er ist)
        const mx = Math.min(D.reach + 80, sys.world.width / 2), my = Math.min(D.reach + 80, sys.world.height / 2);
        const nx = Math.max(mx, Math.min(sys.world.width - mx, e.x)), ny = Math.max(my, Math.min(sys.world.height - my, e.y));
        bk.gateMove = Math.hypot(nx - bk.gx, ny - bk.gy) > 120;
      }
      // Läuft gerade ein Portal-Zug (Pfortenstrom, Kettenschritt), ruht der Umzug bis zu seinem Ende – Warnung und Portale bleiben beieinander
      const shots = bk.man && bk.man.kind === 'classic'; // Spirale, Nova, Salve: alle Portale glühen ab der Vorwarnung (beide Seiten können Austritt sein)
      for (let i = 0; i < 4; i++) {
        g[i].open = Math.min(1, Math.max(0, g[i].open + (i < n && (!bk.gateMove || bk.gateBusy) ? dt : -dt) / 0.6));
        g[i].hot = shots && i < n ? 1 : Math.max(0, g[i].hot - dt * 2.5);
        g[i].out = shots && i < n ? 1 : Math.max(0, g[i].out - dt * 2.5);
      }
      if (bk.gateMove && !bk.gateBusy && g[0].open <= 0 && g[2].open <= 0) { this._place(bk, e.x, e.y, sys.world, D); bk.gateMove = false; }
      if (bk.phase >= 3 && !bk.gateBusy && bk.mode !== 'intro') this._turn(bk, D.spin * dt); // Phase 4: kreisen
      // Geschosse: wer von außen in ein Portal fliegt, tritt am Partner aus (einmal; nie direkt neben dem Spieler)
      const l = sys.hostile ? sys.hostile.active : null, p = sys.player, R2 = D.r * D.r;
      if (!l) return;
      for (let k = 0; k < l.length; k++) {
        const h = l[k];
        if (h.gated) continue;
        for (let i = 0; i < n; i++) {
          const a = g[i], dx = h.x - a.x, dy = h.y - a.y;
          if (dx * dx + dy * dy > R2 || a.open < 1) continue;
          const px = h.prevX - a.x, py = h.prevY - a.y;
          if (px * px + py * py <= R2) break; // schon drin (z. B. im Portal entstanden oder Portal kam zu ihm)
          const b = g[i ^ 1];
          if (Math.hypot(p.x - b.x, p.y - b.y) < D.clear) break; // Austritt zu nah am Spieler: fliegt einfach weiter
          h.gated = true;
          h.x = h.prevX = b.x + dx;
          h.y = h.prevY = b.y + dy;
          a.hot = b.hot = 1;
          bk.pass++;
          break;
        }
      }
    },

    _turn(bk, a) {
      const c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < 4; i++) {
        const q = bk.gates[i], dx = q.x - bk.gx, dy = q.y - bk.gy;
        q.x = bk.gx + dx * c - dy * s;
        q.y = bk.gy + dx * s + dy * c;
      }
    },

    onPhase(e, n, kit, sys) {
      const bk = e.bk;
      bk.gateBusy = false;
      bk.beam.on = false;
      if (n >= 3) this._place(bk, bk.gx, bk.gy, sys.world, bk.def.gate); // „Letzte Pforte“: zurück aufs Kreuz, damit die Bänder des Pfortenstroms sich kreuzen
      if (n >= 1) for (let i = 2; i < 4; i++) if (bk.gates[i].open <= 0) burst(sys, e, bk.gates[i].x, bk.gates[i].y, 10);
    },

    allow(e, id, kit) {
      const m = G.bossData.maneuvers[id] || G.bossData.maneuvers[G.bossData.chains[id].steps[0].m];
      const p = kit.sys.player;
      if (m.kind.indexOf('gate') === 0 && (e.bk.gateMove || e.bk.gates[0].open < 1)) return false; // Portale (noch) nicht offen
      if (m.kind === 'gatefan') return pickGate(e, p, m, m.r) >= 0;
      if (m.kind === 'gaterun') return pickGate(e, p, m, m.length - 80) >= 0;
      return true;
    },

    // Sternenregen: ein Kreis auf dem Ziel, dazu je offenem Portalpaar Spiegelpaare – derselbe Versatz an beiden Portalen („wo kommt es heraus?“);
    // Kreise überlappen sich nie (Lücke m.minGap zwischen den Mitten)
    salvoSpots(e, m, p, P) {
      const g = e.bk.gates, W = G.bossKit.sys.world;
      let n = 1;
      P[0] = p.x; P[1] = p.y;
      for (let i = 0; i < live(e.bk); i += 2) {
        if (g[i].open < 1 || g[i + 1].open < 1) continue; // geschlossen oder im Umzug: hier kommt nichts heraus
        const a0 = Math.random() * TAU;
        for (let k = 0; k < 2; k++) {
          const ox = Math.cos(a0 + k * Math.PI) * m.off, oy = Math.sin(a0 + k * Math.PI) * m.off;
          for (let j = 0; j < 2 && n < 9; j++) {
            const x = g[i + j].x + ox, y = g[i + j].y + oy;
            if (x < 60 || y < 60 || x > W.width - 60 || y > W.height - 60) continue;
            let ok = true;
            for (let q = 0; q < n && ok; q++) ok = (P[2 * q] - x) ** 2 + (P[2 * q + 1] - y) ** 2 >= m.minGap * m.minGap;
            if (!ok) continue;
            P[2 * n] = x; P[2 * n + 1] = y; n++;
            g[i + j].hot = g[i + j].out = 1;
          }
        }
      }
      return n;
    },

    // Portale (art-director): durchgehender Silberring mit 8 kurzen Zähnen nach innen und dunklem Loch; Paar A ein Keil außen (oben), Paar B
    // zwei Keile (links/rechts), die Keile drehen nie mit. Aktiv: Zähne eingefahren, heller Bogen zieht nach innen; Austritt: orangeroter Punkt.
    // Liegt unter allen Warnungen. Der Strahlbalken liegt in seinem (weiter gezeigten) Warnsektor.
    renderGround(ctx, e, kit, time) {
      const bk = e.bk, D = bk.def.gate, C = D.colors;
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const q = bk.gates[i];
        if (q.open <= 0.25) continue; // ganz klein: nichts zu sehen (und nie ein negativer Radius)
        const R = D.r * q.open, pairB = i > 1, col = pairB ? C.ringB : C.ringA;
        ctx.globalAlpha = 0.85 * q.open;
        ctx.fillStyle = C.hole;
        ctx.beginPath(); ctx.arc(q.x, q.y, R, 0, TAU); ctx.fill();
        ctx.globalAlpha = q.open;
        ctx.strokeStyle = C.hole; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(q.x, q.y, R - 3, 0, TAU); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(q.x, q.y, R - 3, 0, TAU); ctx.stroke();
        const tooth = 8 * (1 - q.hot);
        if (tooth > 0.5) {
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) { const a = (k + 0.5) * (TAU / 8), c = Math.cos(a), s = Math.sin(a); ctx.moveTo(q.x + c * (R - 5), q.y + s * (R - 5)); ctx.lineTo(q.x + c * (R - 6 - tooth), q.y + s * (R - 6 - tooth)); }
          ctx.stroke();
        }
        ctx.fillStyle = col; ctx.strokeStyle = C.hole; ctx.lineWidth = 2;
        for (let k = 0; k < (pairB ? 2 : 1); k++) { // Keile
          const a = pairB ? k * Math.PI : -Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
          ctx.beginPath();
          ctx.moveTo(q.x + c * (R + 14), q.y + s * (R + 14));
          ctx.lineTo(q.x + c * (R - 1) - s * 9, q.y + s * (R - 1) + c * 9);
          ctx.lineTo(q.x + c * (R - 1) + s * 9, q.y + s * (R - 1) - c * 9);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        if (q.hot > 0) {
          const k = (time * 0.9) % 1;
          ctx.globalAlpha = q.hot * q.open * (1 - k * 0.6);
          ctx.strokeStyle = C.hot; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(6, (R - 8) * (1 - k * 0.75)), time * 2, time * 2 + 4.2); ctx.stroke();
        }
        if (q.out > 0) {
          ctx.globalAlpha = q.out * q.open;
          ctx.fillStyle = C.hole; ctx.beginPath(); ctx.arc(q.x, q.y, 12, 0, TAU); ctx.fill();
          ctx.fillStyle = C.exit; ctx.beginPath(); ctx.arc(q.x, q.y, 10, 0, TAU); ctx.fill();
          ctx.fillStyle = C.exitCore; ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    },

    // Balken des Prismastrahls: über seinem Warnsektor (sonst verdeckt ihn dessen Füllung)
    renderOver(ctx, e) {
      const B = e.bk.beam, C = e.bk.def.gate.colors;
      if (!B.on) return;
      for (let j = 0; j < 2; j++) {
        const q = e.bk.gates[B.i + j];
        ctx.save();
        ctx.translate(q.x, q.y); ctx.rotate(j ? B.a1 : B.a0);
        ctx.fillStyle = C.hole; ctx.fillRect(40, -B.hw, B.r - 40, 2 * B.hw);
        ctx.fillStyle = C.exit; ctx.fillRect(40, -B.hw + 3, B.r - 40, 2 * B.hw - 6);
        ctx.fillStyle = C.exitCore; ctx.fillRect(40, -B.hw * 0.4, B.r - 40, B.hw * 0.8);
        ctx.restore();
      }
    },

    end(e, kit) {
      for (let t = T_FAN; t <= T_STREAM; t++) dropTag(kit, t);
      if (kit.sys && kit.sys.allies) for (const s of kit.sys.allies.active) s.bossHit = false; // Tod mitten im Lauf/Strahl
    },

    handlers: {
      // Portalfächer: Keil vom Wächter ins Eintrittsportal, Austrittskeil am Partner zum Ziel – ein Treffer
      gatefan: {
        start(e, st, m, kit, sys, p) {
          const g = e.bk.gates, i = pickGate(e, p, m, m.r);
          if (i < 0) return false;
          const a = g[i], b = g[i ^ 1], ang = Math.atan2(a.y - e.y, a.x - e.x);
          const w = sector(kit, e.x, e.y, ang, Math.hypot(a.x - e.x, a.y - e.y), m.halfIn * DEG, m.windup, T_FAN);
          const w2 = w && sector(kit, b.x, b.y, Math.atan2(p.y - b.y, p.x - b.x), m.r, m.half * DEG, m.windup, T_FAN);
          if (!w2) { dropTag(kit, T_FAN); return false; } // Warnungsgrenze: nie eine halbe Bahn
          st.id = i; st.ang = ang;
          e.bk.gateBusy = true;
          e.facing = ang;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const g = e.bk.gates;
          e.facing = st.ang;
          e.bk.glow = Math.min(1, st.t / m.windup);
          g[st.id].hot = g[st.id ^ 1].hot = g[st.id ^ 1].out = 1;
          if (st.t < m.windup) return false;
          strike(kit, sys, T_FAN, kit.damage(e, m.damage), m.id);
          burst(sys, e, g[st.id ^ 1].x, g[st.id ^ 1].y, 14);
          if (sys.camera) sys.camera.shake(0.25);
          e.bk.gateBusy = false;
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_FAN); e.bk.gateBusy = false; },
      },

      // Sternenlauf: hinein ins Portal, am Partner heraus und durch das Ziel; Streifen so breit wie der Wächter, trifft höchstens einmal
      gaterun: {
        start(e, st, m, kit, sys, p) {
          const g = e.bk.gates, W = sys.world, i = pickGate(e, p, m, m.length - 80);
          if (i < 0) return false;
          const a = g[i], b = g[i ^ 1];
          st.ang = Math.atan2(a.y - e.y, a.x - e.x);
          st.len = Math.hypot(a.x - e.x, a.y - e.y);
          st.cx = Math.atan2(p.y - b.y, p.x - b.x); // Richtung am Austritt
          st.cy = G.BossKit.rayLength(b.x, b.y, st.cx, e.radius, m.length, W, 0);
          const w = rect(kit, e.x, e.y, st.ang, st.len, m.width / 2, m.windup, T_RUN);
          const w2 = w && rect(kit, b.x, b.y, st.cx, st.cy + e.radius, m.width / 2, m.windup, T_RUN);
          if (!w2) { dropTag(kit, T_RUN); return false; }
          st.id = i; st.far = 0;
          st.ax = e.x; st.ay = e.y;
          e.bk.gateBusy = true;
          e.facing = st.ang;
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          const g = e.bk.gates, a = g[st.id], b = g[st.id ^ 1];
          a.hot = b.hot = b.out = 1;
          if (st.stage === 0) {
            e.facing = st.ang;
            e.x = st.ax; e.y = st.ay; // Rückstöße im Ausholen verschieben die angekündigte Bahn nicht
            e.bk.glow = Math.min(1, st.t / m.windup);
            if (st.t < m.windup) return false;
            st.stage = 1;
            e.state = 'charge';
          }
          st.far += m.speed * dt;
          if (st.stage === 1 && st.far >= st.len) { // Durchtritt
            st.stage = 2;
            st.far = 0;
            e.x = e.prevX = b.x; e.y = e.prevY = b.y;
            e.facing = st.cx;
            burst(sys, e, a.x, a.y, 12);
            burst(sys, e, b.x, b.y, 16);
            if (sys.camera) sys.camera.shake(0.3);
          } else {
            const an = st.stage === 1 ? st.ang : st.cx, d = Math.min(st.far, st.stage === 1 ? st.len : st.cy);
            e.x = (st.stage === 1 ? st.ax : b.x) + Math.cos(an) * d;
            e.y = (st.stage === 1 ? st.ay : b.y) + Math.sin(an) * d;
          }
          const dmg = kit.damage(e, m.damage);
          if (!st.hit && !p.dead) {
            const q = p.radius + e.radius;
            if ((p.x - e.x) * (p.x - e.x) + (p.y - e.y) * (p.y - e.y) <= q * q) {
              st.hit = true;
              const d = kit.hitPlayer(p, dmg, m.id, false);
              if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
            }
          }
          if (sys.allies) {
            const l = sys.allies.active;
            for (let i = l.length - 1; i >= 0; i--) {
              const s = l[i], q = s.radius + e.radius;
              if (!s.bossHit && (s.x - e.x) * (s.x - e.x) + (s.y - e.y) * (s.y - e.y) <= q * q) { s.bossHit = true; sys.allies.damageAlly(s, dmg, null); }
            }
          }
          if (st.stage !== 2 || st.far < st.cy) return false;
          this._stop(e, kit);
          return true;
        },
        _stop(e, kit) {
          const sys = kit.sys;
          dropTag(kit, T_RUN);
          e.bk.gateBusy = false;
          e.state = 'boss';
          if (sys && sys.allies) for (const s of sys.allies.active) s.bossHit = false;
        },
        cancel(e, st, m, kit) { this._stop(e, kit); },
      },

      // Portalverschiebung: ein Paar zieht um – ein Portal zum Ziel, der Partner gegenüber; die Öffnung (Zielkreis) trifft
      gatemove: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk, g = bk.gates, D = bk.def.gate;
          const i = 2 * ((Math.random() * (live(bk) / 2)) | 0);
          const dx = p.x - bk.gx, dy = p.y - bk.gy, near = Math.max(D.moveMin, Math.min(D.reach, Math.hypot(dx, dy)));
          const a0 = Math.atan2(dy, dx), o = g[i ^ 2], q = g[i ^ 3], both = live(bk) > 2;
          let ok = false;
          for (let k = 0; k < 7 && !ok; k++) { // Richtung des Ziels, sonst in 15°-Schritten daneben, bis beide Orte frei vom anderen Paar sind
            const a = a0 + (k & 1 ? 1 : -1) * ((k + 1) >> 1) * 15 * DEG, c = Math.cos(a), s = Math.sin(a);
            st.ax = bk.gx + c * near; st.ay = bk.gy + s * near;
            st.bx = bk.gx - c * D.ring; st.by = bk.gy - s * D.ring; // Partner gegenüber
            ok = !both || Math.min(Math.hypot(o.x - st.ax, o.y - st.ay), Math.hypot(q.x - st.ax, q.y - st.ay), Math.hypot(o.x - st.bx, o.y - st.by), Math.hypot(q.x - st.bx, q.y - st.by)) >= D.apart;
          }
          if (!ok) return false;
          const w = kit.warn(G.BossKit.W_CIRCLE, st.ax, st.ay, m.windup), w2 = w && kit.warn(G.BossKit.W_CIRCLE, st.bx, st.by, m.windup);
          if (w) { w.r = m.r; w.tag = T_MOVE; }
          if (!w2) { dropTag(kit, T_MOVE); return false; }
          w2.r = m.r; w2.tag = T_MOVE;
          st.id = i;
          bk.gateBusy = true;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const bk = e.bk, a = bk.gates[st.id], b = bk.gates[st.id ^ 1];
          bk.glow = Math.min(1, st.t / m.windup);
          a.open = b.open = Math.max(0, 1 - st.t / (m.windup * 0.8)); // altes Paar schließt sich sichtbar
          if (st.t < m.windup) return false;
          strike(kit, sys, T_MOVE, kit.damage(e, m.damage), m.id);
          a.x = st.ax; a.y = st.ay; b.x = st.bx; b.y = st.by;
          a.hot = b.hot = 1;
          a.open = b.open = 1;
          burst(sys, e, a.x, a.y, 14);
          burst(sys, e, b.x, b.y, 14);
          bk.gateBusy = false;
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_MOVE); e.bk.gateBusy = false; },
      },

      // Prismastrahl: aus beiden Portalen des Paars nächst dem Ziel, zur Kampfmitte gerichtet. Warnung = die ganze überstrichene Fläche (zwei
      // Sektoren, bleiben bis zum Ende stehen), dann streicht je ein Balken hindurch – beide zusammen ein Treffer
      gatebeam: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk, g = bk.gates;
          let i = 0, bd = Infinity;
          for (let k = 0; k < live(bk); k++) { const d = Math.hypot(g[k].x - p.x, g[k].y - p.y); if (d < bd) { bd = d; i = k & 2; } }
          st.ax = Math.atan2(bk.gy - g[i].y, bk.gx - g[i].x);
          st.bx = Math.atan2(bk.gy - g[i + 1].y, bk.gx - g[i + 1].x);
          const w = sector(kit, g[i].x, g[i].y, st.ax, m.r, m.half * DEG, m.windup, T_BEAM);
          const w2 = w && sector(kit, g[i + 1].x, g[i + 1].y, st.bx, m.r, m.half * DEG, m.windup, T_BEAM);
          if (!w2) { dropTag(kit, T_BEAM); return false; }
          st.id = i;
          st.cx = Math.random() < 0.5 ? 1 : -1; // Drehrichtung
          bk.gateBusy = true;
          e.facing = Math.atan2(p.y - e.y, p.x - e.x);
          return true;
        },
        update(e, st, m, dt, kit, sys, p) {
          st.t += dt;
          const B = e.bk.beam, g = e.bk.gates, a = g[st.id], b = g[st.id + 1];
          a.hot = b.hot = a.out = b.out = 1;
          e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          const k = Math.min(1, (st.t - m.windup) / m.sweep);
          const off = (2 * k - 1) * (m.half - 5) * DEG * st.cx; // 5° Rand: der Balken bleibt in seinem Sektor
          B.on = true; B.i = st.id; B.a0 = st.ax + off; B.a1 = st.bx + off; B.r = m.r - 10; B.hw = m.width / 2;
          const edge = G.groundZoneData.zones.hitEdge;
          if (!st.hit && !p.dead && (this._on(a, B.a0, B, p.x, p.y, p.radius * edge) || this._on(b, B.a1, B, p.x, p.y, p.radius * edge))) {
            st.hit = true;
            const d = kit.hitPlayer(p, kit.damage(e, m.damage), m.id, false);
            if (kit.byManeuver) kit.byManeuver[m.id] = (kit.byManeuver[m.id] || 0) + (d || 0);
          }
          if (sys.allies) {
            const l = sys.allies.active;
            for (let i = l.length - 1; i >= 0; i--) {
              const s = l[i];
              if (!s.bossHit && (this._on(a, B.a0, B, s.x, s.y, s.radius * edge) || this._on(b, B.a1, B, s.x, s.y, s.radius * edge))) { s.bossHit = true; sys.allies.damageAlly(s, kit.damage(e, m.damage), null); }
            }
          }
          if (k < 1) return false;
          this._stop(e, kit);
          return true;
        },
        _on(q, a, B, x, y, r) { // Balken aus Portal q in Richtung a (ab 40 px: davor wäre er breiter als der Sektor)
          const c = Math.cos(a), s = Math.sin(a), dx = x - q.x, dy = y - q.y, u = dx * c + dy * s;
          return u >= 40 && u <= B.r + r && Math.abs(-dx * s + dy * c) <= B.hw + r;
        },
        _stop(e, kit) {
          dropTag(kit, T_BEAM);
          e.bk.beam.on = false;
          e.bk.gateBusy = false;
          if (kit.sys && kit.sys.allies) for (const s of kit.sys.allies.active) s.bossHit = false;
        },
        cancel(e, st, m, kit) { this._stop(e, kit); },
      },

      // Pfortenstrom (Muster der Phase 4): je Paar ein Band durch beide Portale, reach px weit nach beiden Seiten der Mitte; danach drehen alle
      // Portale um second.turn Grad weiter, stehen, und es strömt noch einmal (eigene volle Warnung)
      gatestream: {
        _lay(e, m, kit, dur) {
          const g = e.bk.gates;
          for (let i = 0; i < 4; i += 2) {
            const a = Math.atan2(g[i + 1].y - g[i].y, g[i + 1].x - g[i].x), mx = (g[i].x + g[i + 1].x) / 2, my = (g[i].y + g[i + 1].y) / 2;
            if (!rect(kit, mx - Math.cos(a) * m.reach, my - Math.sin(a) * m.reach, a, 2 * m.reach, m.width / 2, dur, T_STREAM)) { dropTag(kit, T_STREAM); return false; }
          }
          return true;
        },
        start(e, st, m, kit, sys) {
          if (live(e.bk) < 4 || !this._lay(e, m, kit, m.windup)) return false;
          e.bk.gateBusy = true;
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.2);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const bk = e.bk, g = bk.gates, S = m.second;
          for (let i = 0; i < 4; i++) g[i].hot = g[i].out = 1;
          if (st.stage === 1) { // Portale drehen zur zweiten Welle
            const step = Math.min(dt, S.turnTime - st.cx);
            G.bossScripts.pforte._turn(bk, (S.turn * DEG * step) / S.turnTime);
            st.cx += dt;
            if (st.cx < S.turnTime) return false;
            if (!this._lay(e, m, kit, S.windup)) { bk.gateBusy = false; return true; }
            st.stage = 2; st.t = 0;
            return false;
          }
          const dur = st.stage === 2 ? S.windup : m.windup;
          bk.glow = Math.min(1, st.t / dur);
          if (st.t < dur) return false;
          strike(kit, sys, T_STREAM, kit.damage(e, m.damage), m.id);
          for (let i = 0; i < 4; i++) burst(sys, e, g[i].x, g[i].y, 8);
          if (sys.camera) sys.camera.shake(0.4);
          if (st.stage === 0 && S) { st.stage = 1; st.cx = 0; return false; }
          bk.gateBusy = false;
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_STREAM); e.bk.gateBusy = false; },
      },
    },
  };
})();
