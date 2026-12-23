// Ferrumgor, der Maschinenkoloss (0.6 T4 D1) – Turm-Boss Ebene 90 (Bereich Zahnrad, Arena maschinenhalle). Steckbrief: docs/turm-bosse-ideen.md B9.
// Signatur Raumumbau: Kolben (Markierungen kolben-*, Reihen a/b/c/q) fahren als Wände aus (Gelände-Befehl, Warnstreifen 120 px, Auswurf statt
//   Einklemmen) und nach hold s wieder ein. Zustände: eine Reihe (Kolbenschlag) oder Serpentine a+b+c (Umbau); Phase 3 dazu höchstens EIN
//   Querkolben (Regel aus technik.md: sonst abgeschlossene Tasche). Wände blocken Geschütz- und Rasterfeuer.
// P1/P2 fährt er auf der Schiene schiene-n (bk.still, rail). P2: Arme fallen ab und werden Teilziele (enemies.ferrumArm) – jeder zerstörte Arm kostet
//   ihn arm.share seines Lebens; solange einer lebt, kann er ihn werfen (armthrow). P3 steigt er herab, der Kern liegt frei.
// Fließbänder (band-*) schieben beim Bandlauf mit belt.speed px/s; Geschütze (geschuetz-*) zielen sichtbar mit.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const T_PISTON = 26, T_GUN = 27, T_GRID = 28, T_ARM = 29;

  function onOut(e, c) { // Wand steht: Spieler und Verbündete wirft der Baukasten aus, hier Boss und liegende Arme
    c.ref.state = 1; c.ref.busy = false;
    const O = G.obstacles, bk = e.bk;
    if (!O.active) return;
    if (!bk.rail && !bk.air) O.resolve(e);
    for (let i = 0; i < bk.arms.length; i++) O.resolve(bk.arms[i].o);
  }
  function onIn(e, c) { c.ref.state = 0; c.ref.busy = false; }
  function onCancel(e, c) { c.ref.busy = false; }

  function dropTag(kit, tag) { for (let i = 0; i < kit.warns.length; i++) if (kit.warns[i].on && kit.warns[i].tag === tag) kit.drop(kit.warns[i]); }
  function hitTag(e, kit, tag, amount, id) { // alle Warnungen der Art schlagen zu, der Spieler wird höchstens einmal getroffen
    let hit = false;
    for (let i = 0; i < kit.warns.length; i++) { const w = kit.warns[i]; if (!w.on || w.tag !== tag) continue; if (!hit) hit = kit.hitWarn(w, amount, id); kit.drop(w); }
  }

  const script = {
    init(e, kit) {
      const bk = e.bk, W = kit.sys.world, sc = kit.sys.roomScene ? kit.sys.roomScene() : null;
      bk.cx = W.width / 2; bk.cy = W.height / 2;
      bk.pistons = []; bk.belts = []; bk.guns = [];
      if (sc) for (const m of sc.marks) {
        if (m.kind === 'piston') { // Reihe steckt in der Kennung (kolben-a1 → a)
          const q = { id: m.id, row: m.id.charAt(7), x: m.x, y: m.y, w: m.w, h: m.h, state: 0, busy: false, hold: 0 };
          q.cAdd = { cmd: 'add', to: m.id, warn: 1, x: m.x, y: m.y, noWarn: true, eject: true, ref: q, onApply: onOut, onCancel };
          q.cRem = { cmd: 'remove', target: m.id, warn: 0, x: m.x, y: m.y, ref: q, onApply: onIn, onCancel };
          bk.pistons.push(q);
        } else if (m.kind === 'belt') bk.belts.push({ x: m.x, y: m.y, w: m.w, h: m.h, dir: m.dir === 'west' ? -1 : 1 });
        else if (m.kind === 'mount') bk.guns.push({ x: m.x, y: m.y, ang: 0, flash: 0 });
      }
      bk.beltT = 0; bk.beltWarn = 0; bk.beltFlip = 0; bk.beltRun = 0;
      bk.arms = [];
      bk.rail = true; bk.still = true;
      bk.count = { row: 0, maze: 0, guns: 0, grid: 0, arms: 0, thrown: 0, belt: 0 };
      e.x = e.prevX = bk.cx; e.y = e.prevY = bk.cy + bk.def.rail.y;
    },

    onPhase(e, n, kit) {
      const bk = e.bk, sys = kit.sys;
      bk.beltT = 0; bk.beltWarn = 0;
      if (n === 1) bk.dropArms = true; // Arme fallen nach dem Auftritt
      if (n >= 2) { // steigt von der Schiene
        bk.dropArms = false; this._clearArms(bk);
        if (bk.rail) { bk.rail = false; bk.still = false; e.y = e.prevY = bk.cy + bk.def.rail.y + 170; bk.speedMul = bk.def.floorSpeed; }
        for (let i = 0; i < bk.pistons.length; i++) bk.pistons[i].hold = 0; // Raum öffnet sich (auch eine gerade ausfahrende Wand fährt gleich wieder ein)
      }
      if (sys) this._retract(e, 0, kit);
    },

    _clearArms(bk) { for (let i = 0; i < bk.arms.length; i++) { const a = bk.arms[i]; if (a.o && a.o.alive && a.o.serial === a.serial) { a.o.alive = false; a.o.noReward = true; } } bk.arms.length = 0; },

    // Reihen ausfahren (Warnstreifen + Befehl); Rückgabe Anzahl Kolben
    _extend(e, kit, row, warn, hold) {
      const L = e.bk.pistons, B = G.BossKit;
      let n = 0;
      for (let i = 0; i < L.length; i++) {
        const q = L[i];
        if (q.row !== row && q.id !== row) continue;
        if (q.state === 1) { q.hold = Math.max(q.hold, hold + warn); continue; }
        if (q.busy) continue;
        q.cAdd.warn = warn;
        if (!kit.terrain(e, q.cAdd)) continue;
        q.busy = true; q.hold = hold + warn; n++;
        const hor = q.w >= q.h, w = kit.warn(B.W_RECT, hor ? q.x - q.w / 2 : q.x, hor ? q.y : q.y - q.h / 2, warn);
        if (w) { w.ang = hor ? 0 : Math.PI / 2; w.len = hor ? q.w : q.h; w.hw = 60; w.tag = T_PISTON; }
      }
      return n;
    },

    _retract(e, dt, kit) {
      const L = e.bk.pistons;
      for (let i = 0; i < L.length; i++) {
        const q = L[i];
        if (q.hold > 0) q.hold -= dt;
        if (q.state === 1 && !q.busy && q.hold <= 0 && kit.terrain(e, q.cRem)) q.busy = true;
      }
    },

    rowOut(bk, row) { for (let i = 0; i < bk.pistons.length; i++) { const q = bk.pistons[i]; if (q.row === row && (q.state === 1 || q.busy)) return true; } return false; },
    armsUp(bk) { return bk.arms.length; },

    update(e, dt, kit, sys) {
      const bk = e.bk, D = bk.def, p = sys.player;
      this._retract(e, dt, kit);
      if (bk.rail) { // Schiene: folgt dem Spieler seitlich (nicht im Auftritt, nicht während er zielt)
        e.y = bk.cy + D.rail.y;
        if (bk.mode === 'walk' || bk.mode === 'rest') { const want = Math.max(-D.rail.half, Math.min(D.rail.half, p.x - bk.cx)) + bk.cx, d = want - e.x, s = D.rail.speed * dt; e.x += Math.abs(d) < s ? d : Math.sign(d) * s; }
      }
      // Arme fallen ab (P2) – Teilziele
      if (bk.dropArms && bk.mode !== 'intro') {
        bk.dropArms = false;
        for (let k = -1; k <= 1; k += 2) {
          const o = sys.spawnEnemy('ferrumArm', e.x + k * 190, e.y + 150, e.scaling, { summoned: true, ownerSerial: e.serial });
          if (o) { o.facing = Math.PI / 2; bk.arms.push({ o, serial: o.serial, side: k }); }
        }
        if (sys.camera) sys.camera.shake(0.5);
      }
      for (let i = bk.arms.length - 1; i >= 0; i--) {
        const a = bk.arms[i];
        if (a.o.alive && a.o.serial === a.serial) continue;
        bk.arms.splice(i, 1); // Ereignis: Arm zerstört
        bk.count.arms++;
        e.hp = Math.max(e.maxHp * 0.02, e.hp - e.maxHp * D.arm.share);
        kit.openWindow(e, D.arm.window.dur, D.arm.window.mult);
      }
      for (let i = 0; i < bk.guns.length; i++) { const g = bk.guns[i]; if (g.flash > 0) g.flash -= dt; if (g.flash <= 0) g.ang = Math.atan2(p.y - g.y, p.x - g.x); }
      // Fließbänder
      if (bk.beltWarn > 0) { bk.beltWarn -= dt; if (bk.beltWarn <= 0) { bk.beltT = bk.beltDur; bk.beltFlip = 1; } }
      if (bk.beltT > 0) {
        bk.beltT -= dt;
        if (bk.beltTurn && bk.beltT < bk.beltDur / 2) bk.beltFlip = -1;
        bk.beltRun += bk.beltFlip * D.belt.speed * dt;
        for (let i = 0; i < bk.belts.length; i++) {
          const b = bk.belts[i];
          if (p.dead || Math.abs(p.x - b.x) > b.w / 2 || Math.abs(p.y - b.y) > b.h / 2) continue;
          p.x += b.dir * bk.beltFlip * D.belt.speed * dt;
          if (G.obstacles.active) G.obstacles.resolve(p);
        }
      }
    },

    end(e) { // Arme weg, Wände räumen (Befehle leert detach danach)
      const O = G.obstacles, L = e.bk.pistons;
      this._clearArms(e.bk);
      if (O.room) for (let i = 0; i < L.length; i++) { const k = O.indexOf(L[i].id); if (k >= 0) O.remove(k); }
    },

    allow(e, id, kit) {
      const bk = e.bk;
      if (id === 'fer.armsalve') return bk.phase === 0;
      if (id === 'fer.armwurf') return bk.arms.length > 0;
      if (id === 'fer.kolben' || id === 'fer.umbau' || id === 'fer.presse' || id === 'fer.irrgarten') return !this.rowOut(bk, 'a') && !this.rowOut(bk, 'b') && !this.rowOut(bk, 'c');
      if (id === 'fer.band') return bk.beltT <= 0 && bk.beltWarn <= 0;
      return true;
    },

    _belts(bk, warn, dur, turn) { bk.beltWarn = warn; bk.beltDur = dur; bk.beltTurn = turn; bk.beltT = 0; bk.count.belt++; },

    // Rasterfeuer, je Salve aus einer anderen Richtung: 0 Nord (senkrecht), 1 Seite (waagerecht durch die Gangmitten), 2 Süd – jede Bahn endet an
    // der ersten Wand; so muss man in jedem Gang ausweichen (boss-designer)
    _lane(kit, sys, m, x, y, ang) {
      const B = G.BossKit, len = B.rayLength(x, y, ang, m.width * 0.3, 2400, sys.world, G.Obstacles.SHOT);
      if (len < 80) return;
      const w = kit.warn(B.W_RECT, x, y, m.salvo);
      if (w) { w.ang = ang; w.len = len; w.hw = m.width / 2; w.tag = T_GRID; }
    },
    _grid(e, kit, sys, m, n) {
      const W = sys.world, bk = e.bk, L = bk.def.lanes;
      if (n % 3 === 1) {
        const west = Math.random() < 0.5;
        for (let i = 0; i < L.length; i++) this._lane(kit, sys, m, west ? 200 : W.width - 200, bk.cy + L[i], west ? 0 : Math.PI);
        return;
      }
      const south = n % 3 === 2, y0 = bk.cy + (south ? 900 : -700);
      for (let x = m.gap / 2 + (south ? m.gap / 2 : 0); x < W.width - 40; x += m.gap) this._lane(kit, sys, m, x, y0, south ? -Math.PI / 2 : Math.PI / 2);
    },

    handlers: {
      // Kolbenschlag: die Reihe nächst dem Ziel fährt aus
      piston: {
        start(e, st, m, kit, sys, p) {
          const bk = e.bk, R = bk.def.rows;
          let row = null, bd = Infinity;
          for (const k of Object.keys(R)) { const d = Math.abs(bk.cy + R[k] - p.y); if (d < bd && !script.rowOut(bk, k)) { bd = d; row = k; } }
          if (!row || !script._extend(e, kit, row, m.windup, m.hold)) return false;
          return true;
        },
        update(e, st, m, dt, kit) {
          st.t += dt; e.bk.glow = Math.min(1, st.t / m.windup);
          if (st.t < m.windup) return false;
          hitTag(e, kit, T_PISTON, kit.damage(e, m.damage), m.id);
          e.bk.count.row++;
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_PISTON); },
      },

      // Umbau zur Serpentine (a+b+c, P3 + ein Querkolben), danach volleys Rasterfeuer durch die Gänge, dann laufen die Bänder
      rebuild: {
        start(e, st, m, kit, sys) {
          let n = 0;
          for (const r of ['c', 'b', 'a']) n += script._extend(e, kit, r, m.windup, m.hold);
          if (!n) return false;
          const cb = sys.callbacks;
          if (m.call && cb && cb.onBossCall) cb.onBossCall(e, -1, m.call, 2, 0.4);
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt; e.bk.glow = 0.5 + 0.5 * Math.sin(st.t * 6);
          if (st.stage === 0) {
            if (st.t < m.windup) return false;
            hitTag(e, kit, T_PISTON, kit.damage(e, m.damage), m.id);
            if (m.cross) script._extend(e, kit, 'kolben-q' + (1 + Math.floor(Math.random() * 4)), m.windup, m.hold - m.windup);
            st.stage = 1; st.t = 0; st.n = 0; e.bk.count.maze++;
            return !m.volleys;
          }
          if (st.stage === 1) { // Pause, bis alle Wände stehen (ein Befehl je Takt), dann nächste Salve anlegen
            if (st.n === 0 && !st.hit && st.t >= m.windup && m.cross) { st.hit = true; hitTag(e, kit, T_PISTON, kit.damage(e, m.damage), m.id); } // Querkolben schlägt mit dem Ende seiner Warnung zu
            if (st.t < m.pause) return false;
            script._grid(e, kit, sys, m, st.n);
            st.stage = 2; st.t = 0;
            return false;
          }
          if (st.t < m.salvo) return false;
          hitTag(e, kit, T_GRID, kit.damage(e, m.shot), m.id);
          e.bk.count.grid++;
          if (sys.camera) sys.camera.shake(0.15);
          st.n++;
          if (st.n < m.volleys) { st.stage = 1; st.t = m.pause - 0.35; return false; }
          script._belts(e.bk, 1.0, m.belt, true);
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_PISTON); dropTag(kit, T_GRID); },
      },

      // Geschützsalve: count Geschütze nächst dem Ziel schießen eine Linie bis zur ersten Wand
      gunsalvo: {
        start(e, st, m, kit, sys, p) {
          const L = e.bk.guns, B = G.BossKit;
          for (let i = 0; i < L.length; i++) L[i].pick = false;
          for (let n = 0; n < m.count; n++) {
            let g = null, bd = Infinity;
            for (let i = 0; i < L.length; i++) if (!L[i].pick) { const d = (L[i].x - p.x) * (L[i].x - p.x) + (L[i].y - p.y) * (L[i].y - p.y); if (d < bd) { bd = d; g = L[i]; } }
            if (!g) break;
            g.pick = true;
            const w = kit.warn(B.W_RECT, g.x, g.y, m.windup);
            if (!w) break;
            g.ang = Math.atan2(p.y - g.y, p.x - g.x); g.flash = m.windup + 0.25;
            w.ang = g.ang; w.len = B.rayLength(g.x, g.y, g.ang, 8, 2600, sys.world, G.Obstacles.SHOT); w.hw = m.width / 2; w.tag = T_GUN; st.n++;
          }
          return st.n > 0;
        },
        update(e, st, m, dt, kit) {
          st.t += dt;
          if (st.t < m.windup) return false;
          hitTag(e, kit, T_GUN, kit.damage(e, m.damage), m.id);
          e.bk.count.guns++;
          return true;
        },
        cancel(e, st, m, kit) { dropTag(kit, T_GUN); },
      },

      // Bandlauf: Bänder laufen dur s (P2: Richtungswechsel zur Hälfte); kein Schaden
      belt: {
        start(e, st, m) { script._belts(e.bk, m.windup, m.dur, m.turn); return true; },
        update(e, st, m, dt) { st.t += dt; return st.t >= m.windup; },
        cancel() {},
      },

      // Armwurf: ein abgetrennter Arm fliegt auf das Ziel und bleibt dort als Teilziel liegen
      armthrow: {
        start(e, st, m, kit, sys, p) {
          const a = e.bk.arms[0];
          if (!a) return false;
          const w = kit.warn(G.BossKit.W_CIRCLE, p.x, p.y, m.windup);
          if (!w) return false;
          w.r = m.r; w.tag = T_ARM; st.w0 = kit.warns.indexOf(w);
          st.o = a.o; st.id = a.serial; st.ax = a.o.x; st.ay = a.o.y;
          return true;
        },
        update(e, st, m, dt, kit, sys) {
          st.t += dt;
          const w = kit.warns[st.w0], o = st.o, up = o.alive && o.serial === st.id, k = Math.min(1, st.t / m.windup);
          if (up) { o.x = st.ax + (w.x - st.ax) * k; o.y = st.ay + (w.y - st.ay) * k; o.facing += dt * 7; }
          if (st.t < m.windup) return false;
          if (up) { // zerstörter Arm trifft nicht mehr
            kit.hitWarn(w, kit.damage(e, m.damage), m.id);
            if (G.obstacles.active) G.obstacles.resolve(o);
            if (sys.camera) sys.camera.shake(0.35);
          }
          kit.drop(w);
          if (e.bk.arms.length > 1) e.bk.arms.push(e.bk.arms.shift()); // nächstes Mal der andere (Arm kann im Flug zerstört worden sein)
          e.bk.count.thrown++;
          return true;
        },
        cancel() {},
      },
    },

    // Boden: Geschützläufe auf den Sockeln, laufende Bänder (helle Pfeile), Bandwarnung (blinkend)
    renderGround(ctx, e, kit, time) {
      const bk = e.bk;
      if (bk.beltT > 0 || bk.beltWarn > 0) {
        const on = bk.beltT > 0, a = on ? 0.75 : 0.3 + 0.35 * (Math.sin(time * 14) > 0 ? 1 : 0);
        ctx.lineCap = 'round';
        for (let i = 0; i < bk.belts.length; i++) {
          const b = bk.belts[i], dir = b.dir * (on ? bk.beltFlip : 1), off = (((bk.beltRun * b.dir) % 150) + 150) % 150;
          ctx.beginPath();
          for (let x = b.x - b.w / 2 + off; x < b.x + b.w / 2 - 20; x += 150) { ctx.moveTo(x - dir * 20, b.y - b.h * 0.24); ctx.lineTo(x + dir * 12, b.y); ctx.lineTo(x - dir * 20, b.y + b.h * 0.24); }
          ctx.globalAlpha = a; ctx.lineWidth = 11; ctx.strokeStyle = '#14151a'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#d4f0e0'; ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      for (let i = 0; i < bk.guns.length; i++) {
        const g = bk.guns[i];
        ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.ang);
        ctx.beginPath(); ctx.roundRect(-8, -9, 58, 18, 4); ctx.lineWidth = 5; ctx.strokeStyle = '#14151a'; ctx.stroke(); ctx.fillStyle = g.flash > 0 ? '#8a7a3e' : '#4a5058'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#3a4048'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#a0a6ae'; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fillStyle = g.flash > 0 ? '#ff823c' : '#d4f0e0'; ctx.fill();
        ctx.restore();
      }
    },
  };

  G.bossScripts = G.bossScripts || {};
  G.bossScripts.ferrumgor = script;
})();
