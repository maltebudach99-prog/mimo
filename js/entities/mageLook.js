// Magier-Figur 0.7 F1 (Entwurf 2, abgenommen 23.12.2026; docs/figuren-optik-0.7.md, docs/patch-0.7-plan.md F1).
// Kein eigenes Ausrüstungssystem: Grundlage ist immer das Aussehen aus G.equipmentLook.build (look.pieces).
// Aufgerufen von equipmentLook.draw (Spiel, Inventar, Titel) und classVisuals.draw (Klassenwahl, Doppelgänger).
//   drawTop   – Draufsicht in lokalen Koordinaten (+x = Blickrichtung, +y = rechte Hand mit dem Stab)
//   drawFront – Titelfigur von vorn (Füße 1,4 Radien unter dem Ursprung)
// Jedes Teil zeigt seine eigene Seltenheit und Herkunftswelt: Hut = Helm-Platz, Fächer-Umhang/Gewand = Rüstung,
// Stab = Waffe, Stiefel = Schuhe. Gold erst ab Legendär (heller Saum), MIMO in Türkis mit Runen und Kristallen.
// Leistung: Umhang, Körper und Leuchtrand werden je Aussehen und Auflösung einmal vorgebacken (Offscreen-Canvas, LRU);
// live gezeichnet werden nur Stab mit rechter Hand, schwebende Kristalle und die Deckkraft des Leuchtrands.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const S = () => G.artStyle.mage;

  // ---------- Hilfen ----------
  function mix(a, b, k) {
    const x = parseInt(a.slice(1), 16);
    const y = parseInt(b.slice(1), 16);
    let out = 0;
    for (const s of [16, 8, 0]) out |= Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k) << s;
    return '#' + out.toString(16).padStart(6, '0');
  }
  function hex(c) {
    return typeof c === 'string' && c.charAt(0) === '#' && c.length === 7;
  }
  function easeOut(p) {
    return 1 - (1 - p) * (1 - p);
  }
  function pulse(t) {
    return 0.5 + 0.5 * Math.sin(TAU * S().pulseHz * t);
  }
  function scaleOf(ctx) {
    const m = ctx.getTransform();
    return Math.hypot(m.a, m.b) || 1;
  }
  function lg(ctx, x0, y0, x1, y1, a, b) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function crystal(ctx, x, y, len, wid, ang, lw, fill, C) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang || 0);
    ctx.beginPath();
    ctx.moveTo(len, 0);
    ctx.lineTo(0, -wid);
    ctx.lineTo(-len * 0.75, 0);
    ctx.lineTo(0, wid);
    ctx.closePath();
    ctx.fillStyle = fill || C.crystal;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = C.outline;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(len * 0.8, 0);
    ctx.lineTo(0, -wid * 0.75);
    ctx.lineTo(-len * 0.1, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fill();
    ctx.restore();
  }

  // ---------- Ausrüstung → Teile (je Aussehen einmal berechnet) ----------
  // stage: none (kein Teil) · normal · epic · legendary · mimo
  function part(p, C) {
    const rank = p ? p.rank : -1;
    const world = p && rank < 3 && p.world !== 'none' ? p : null; // Herkunftswelt färbt (MIMO bleibt Klassenfarbe)
    const k = S().worldTint;
    return {
      p,
      base: p ? p.baseId : null,
      rank,
      epic: rank === 1,
      leg: rank === 2,
      mimo: rank === 3,
      tint: (c) => (world && hex(world.cloth) ? mix(c, world.cloth, k) : c),
      // Zierfarbe: Normal Klassenpetrol (Welt: ihr Leuchten), Episch Violett, Legendär Gold, MIMO Türkis bzw. Gold am Hut
      trim: (normal, mimoColor) => (rank === 3 ? mimoColor : rank === 2 ? C.gold : rank === 1 ? C.epic : world && hex(world.glow) ? mix(normal, world.glow, 0.45) : normal),
      gem: rank === 3 ? C.crystalCore : world && hex(world.glow) ? world.glow : C.crystal,
    };
  }

  const gearCache = new Map();
  function gear(look) {
    const key = look ? look.key : 'mage|bare';
    let g = gearCache.get(key);
    if (g) return g;
    const C = S().colors;
    const P = look ? look.pieces : {};
    const mimoN = look ? look.mimo : 0;
    g = {
      key,
      cape: part(P.armor, C),
      hat: part(P.helmet, C),
      staff: part(P.weapon, C),
      boots: P.boots || null,
      amulet: P.amulet || null,
      mimoN,
      rim: mimoN >= S().rimFrom,
      crystals: Math.min(S().maxCrystals, mimoN),
      memo: { game: null, preview: null, front: null }, // letzter vorgebackener Eintrag je Art (siehe remembered)
    };
    gearCache.set(key, g);
    if (gearCache.size > 40) gearCache.delete(gearCache.keys().next().value);
    return g;
  }

  // ---------- Vorbacken ----------
  // Drei getrennte Zwischenspeicher (LRU): Spiel, Inventarvorschau (viele Aussehen beim Überfahren) und Titelfigur –
  // so verdrängt die Vorschau nie die Spielfigur. Jedes Teile-Objekt merkt sich zusätzlich seinen letzten Eintrag je Art,
  // damit im Spiel pro Bild weder Schlüssel noch Funktionen neu entstehen (nur bei Wechsel von Aussehen oder Auflösung).
  const caches = { game: new Map(), preview: new Map(), front: new Map() };
  const LIMIT = { game: 8, preview: 8, front: 6 };
  const stats = { bakes: 0 };
  function lru(kind, key, make) {
    const cache = caches[kind];
    let e = cache.get(key);
    if (e) {
      cache.delete(key);
      cache.set(key, e);
      return e;
    }
    e = make();
    e.alive = true;
    e.key = key;
    cache.set(key, e);
    if (cache.size > LIMIT[kind]) {
      const old = cache.keys().next().value;
      cache.get(old).alive = false;
      cache.delete(old);
    }
    stats.bakes++;
    return e;
  }
  // Letzter Eintrag je Art am Teile-Objekt; ein Treffer frischt nur die LRU-Reihenfolge auf (ohne neue Objekte)
  function remembered(g, kind, r, res, dark) {
    const m = g.memo[kind];
    if (!m || !m.e.alive || m.r !== r || m.res !== res || m.dark !== dark) return null;
    const cache = caches[kind];
    cache.delete(m.e.key);
    cache.set(m.e.key, m.e);
    return m.e;
  }
  function remember(g, kind, r, res, dark, e) {
    g.memo[kind] = { r, res, dark, e };
    return e;
  }
  // Fläche um den Punkt (0, cy) in Spielkoordinaten, halbe Breite/Höhe, Auflösung res
  function layer(halfW, halfH, res, cy, fn) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(halfW * 2 * res));
    c.height = Math.max(1, Math.ceil(halfH * 2 * res));
    const x = c.getContext('2d');
    x.setTransform(res, 0, 0, res, halfW * res, (halfH - cy) * res);
    x.lineJoin = 'round';
    x.lineCap = 'round';
    fn(x);
    return { canvas: c, halfW, halfH, cy };
  }
  // Leuchtrand aus der Umrissform vorgebacken (Schatten-Trick: nur der eingefärbte Schatten landet auf der Fläche)
  function glowOf(srcs, pad, res, passes) {
    const L0 = srcs[0];
    const halfW = L0.halfW + pad;
    const halfH = L0.halfH + pad;
    const c = document.createElement('canvas');
    c.width = Math.ceil(halfW * 2 * res);
    c.height = Math.ceil(halfH * 2 * res);
    const x = c.getContext('2d');
    const off = c.width + 50;
    for (const [color, blur, alpha] of passes) {
      x.save();
      x.globalAlpha = alpha;
      x.shadowColor = color;
      x.shadowBlur = blur * res;
      x.shadowOffsetX = off;
      for (const L of srcs) x.drawImage(L.canvas, (halfW - L.halfW) * res - off, (halfH - L.halfH + L.cy - L0.cy) * res, L.canvas.width, L.canvas.height);
      x.restore();
    }
    return { canvas: c, halfW, halfH, cy: L0.cy };
  }
  function blit(ctx, L) {
    ctx.drawImage(L.canvas, -L.halfW, L.cy - L.halfH, L.halfW * 2, L.halfH * 2);
  }
  function quant(res) {
    return Math.max(1, Math.ceil(res * 4) / 4);
  }

  // ================= Draufsicht =================
  const FAN_N = 5; // 6 ungleiche Zacken
  const TIPS = [0.84, 1.0, 0.9, 1.06, 0.95, 0.8];
  const L0 = 1.66; // Zackenlänge im Stand (Laufen streckt den vorgebackenen Umhang um bis zu 10 %): ≤ 2,0 r, Regel ≤ 2,3 r
  const PT = [0, 0];
  function fanPoint(i, r, out) {
    const a0 = Math.PI * 0.47;
    const a1 = Math.PI * 1.53;
    const a = a1 - ((a1 - a0) * i) / (2 * FAN_N);
    const side = Math.abs(Math.sin(a));
    const R = i % 2 === 0 ? r * (L0 * TIPS[i / 2] - 0.2 * side) : r * (1.1 + 0.06 * (1 - side));
    out[0] = Math.cos(a) * R;
    out[1] = Math.sin(a) * R;
  }
  function fanPath(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0.1 * r, -0.72 * r);
    let qx = 0.1 * r;
    let qy = -0.72 * r;
    for (let i = 0; i <= 2 * FAN_N; i++) {
      fanPoint(i, r, PT);
      if (i === 0) ctx.lineTo(PT[0], PT[1]);
      else ctx.quadraticCurveTo(((qx + PT[0]) / 2) * 1.1, ((qy + PT[1]) / 2) * 1.1, PT[0], PT[1]);
      qx = PT[0];
      qy = PT[1];
    }
    ctx.lineTo(0.1 * r, 0.72 * r);
    ctx.closePath();
  }
  function conePath(ctx, r) {
    const cx = -0.02 * r;
    const R = 0.42 * r;
    ctx.beginPath();
    ctx.arc(cx, 0, R, -Math.PI / 2, Math.PI / 2);
    ctx.bezierCurveTo(-0.3 * r, 0.42 * r, -0.58 * r, 0.22 * r, -0.7 * r, 0.02 * r);
    ctx.quadraticCurveTo(-0.84 * r, -0.2 * r, -0.66 * r, -0.32 * r);
    ctx.bezierCurveTo(-0.5 * r, -0.38 * r, -0.3 * r, -0.44 * r, cx, -R);
    ctx.closePath();
  }
  function hoodPath(ctx, r) { // Kapuze: runde Haube, fällt nach hinten
    ctx.beginPath();
    ctx.moveTo(0.36 * r, -0.5 * r);
    ctx.quadraticCurveTo(-0.2 * r, -0.72 * r, -0.66 * r, -0.36 * r);
    ctx.quadraticCurveTo(-0.92 * r, 0, -0.66 * r, 0.36 * r);
    ctx.quadraticCurveTo(-0.2 * r, 0.72 * r, 0.36 * r, 0.5 * r);
    ctx.quadraticCurveTo(0.58 * r, 0, 0.36 * r, -0.5 * r);
    ctx.closePath();
  }
  const RUNES = [0.62, 0.8, 1.0, 1.2, 1.38];

  function bakeCapeTop(g, r, res) {
    const C = S().colors;
    const cp = g.cape;
    return layer(2.15 * r, 2.15 * r, res, 0, (ctx) => {
      fanPath(ctx, r);
      ctx.fillStyle = cp.tint(C.fan); // MIMO nicht dunkler als Normal (Pracht über Rand, Runen, Kristalle)
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.lineWidth = 1;
      ctx.strokeStyle = C.fold;
      for (let i = 1; i < 2 * FAN_N; i += 2) {
        fanPoint(i, r, PT);
        ctx.beginPath();
        ctx.moveTo(PT[0] * 0.55, PT[1] * 0.55);
        ctx.lineTo(PT[0], PT[1]);
        ctx.stroke();
      }
      if (cp.p && cp.p.world === 'storm' && !cp.mimo) { // Gewitterwelt: Blitzadern im Umhang
        ctx.strokeStyle = 'rgba(255, 240, 168, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (const s of [-1, 1]) {
          ctx.moveTo(-0.9 * r, s * 0.2 * r);
          ctx.lineTo(-1.15 * r, s * 0.5 * r);
          ctx.lineTo(-1.05 * r, s * 0.62 * r);
          ctx.lineTo(-1.4 * r, s * 0.95 * r);
        }
        ctx.stroke();
      }
      fanPath(ctx, r);
      if (cp.leg) { // durchgehender, heller Goldsaum am ganzen Umhang (im Umriss geklippt), feine dunkle Innenkante
        ctx.lineWidth = 0.42 * r + 2.4;
        ctx.strokeStyle = C.goldDark;
        ctx.stroke();
        ctx.lineWidth = 0.42 * r;
        ctx.strokeStyle = C.goldBright;
        ctx.stroke();
      } else {
        ctx.lineWidth = 2.4 * 2;
        ctx.strokeStyle = cp.trim(C.capeEdge, C.glow);
        ctx.stroke();
      }
      if (cp.mimo) { // feine Runen (dunkle Unterlage für hellen Boden, dann hell)
        const s = 0.14 * r;
        for (let pass = 0; pass < 2; pass++) {
          ctx.lineWidth = pass ? 1.3 : 2.7;
          ctx.strokeStyle = pass ? C.rune : C.runeUnder;
          ctx.beginPath();
          for (const f of RUNES) {
            const a = Math.PI * f;
            const rx = Math.cos(a) * 1.12 * r;
            const ry = Math.sin(a) * 1.12 * r;
            ctx.moveTo(rx - s, ry - s);
            ctx.lineTo(rx + s * 0.8, ry);
            ctx.lineTo(rx - s, ry + s);
            ctx.moveTo(rx + s * 0.2, ry - s * 1.1);
            ctx.lineTo(rx + s * 0.2, ry + s * 1.1);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
      fanPath(ctx, r);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(3,25,29,0.9)';
      ctx.stroke();
    });
  }

  function shoulderFill(cp, C) {
    if (cp.mimo) return C.plateMimo;
    if (cp.base === 'plate') return cp.p.world === 'none' ? C.plate : cp.p.metal;
    if (cp.base === 'leather') return cp.p.leather;
    if (cp.leg) return C.plate;
    return cp.tint(C.cloth);
  }

  function bakeBodyTop(g, r, res) {
    const C = S().colors;
    const cp = g.cape;
    const h = g.hat;
    return layer(1.2 * r, 1.2 * r, res, 0, (ctx) => {
      // Körper (Gewand = Rüstung)
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.86, 0, TAU);
      ctx.fillStyle = cp.base === 'leather' ? mix(C.robe, cp.p.leather, 0.6) : cp.tint(C.robe);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = cp.base === 'leather' ? mix(C.robeShade, cp.p.leather, 0.5) : cp.tint(C.robeShade);
      ctx.fillRect(-r, -r, r * 0.9, r * 2);
      ctx.restore();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      // Schultern: Brustpanzer = Metallplatten (größer, Nieten), Lederwams = Leder, Robe = Stoff
      const plate = cp.base === 'plate';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(0, s * 0.76 * r, (plate ? 0.34 : 0.3) * r, (plate ? 0.27 : 0.24) * r, 0, 0, TAU);
        ctx.fillStyle = shoulderFill(cp, C);
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        if (cp.rank >= 1) {
          ctx.beginPath();
          ctx.ellipse(0, s * 0.76 * r, 0.2 * r, 0.14 * r, 0, 0, TAU);
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = cp.trim(C.capeEdge, C.glow);
          ctx.stroke();
        }
        if (plate) {
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          for (const u of [-0.18, 0.18]) {
            ctx.beginPath();
            ctx.arc(u * r, s * 0.76 * r, 1, 0, TAU);
            ctx.fill();
          }
        }
      }
      // linker Ärmel und linke Hand (die rechte hält den Stab und wird live gezeichnet)
      sleeveHand(ctx, r, -1, 0.74 * r, -0.62 * r, g, C);
      // Amulett vorn auf der Brust (vor der Krempe sichtbar)
      if (g.amulet) {
        const am = g.amulet;
        ctx.lineWidth = 1;
        ctx.strokeStyle = am.rank === 3 ? C.mimoMetal : am.rank === 2 ? C.gold : C.silver;
        ctx.beginPath();
        ctx.arc(0.1 * r, 0, 0.66 * r, -0.6, 0.6);
        ctx.stroke();
        const gem = am.rank === 3 ? C.crystalCore : am.rank === 2 ? C.gold : am.rank === 1 ? C.epic : am.world === 'none' ? C.crystal : am.glow;
        ctx.beginPath();
        ctx.arc(0.76 * r, 0, am.baseId === 'talisman' ? 3.2 : 2.6, 0, TAU);
        ctx.fillStyle = gem;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
      }
      drawHatTop(ctx, r, h, C);
    });
  }

  function drawHatTop(ctx, r, h, C) {
    const trim = h.trim(C.hatTrim, C.glow);
    if (h.base === 'hood') { // Kapuze statt Spitzhut; vorn schaut das Gesicht heraus (auch 1:1 vom Hut unterscheidbar)
      ctx.beginPath();
      ctx.ellipse(0.5 * r, 0, 0.17 * r, 0.3 * r, 0, 0, TAU);
      ctx.fillStyle = C.skin;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      hoodPath(ctx, r);
      ctx.fillStyle = h.tint(C.brim);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = h.tint(C.hatDark);
      ctx.fillRect(-r, 0.05 * r, 2 * r, r);
      if (G.effectData) { // heller Innenrand (0.7 F2): Kapuze hebt sich in der Draufsicht vom dunklen Boden ab
        hoodPath(ctx, r);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = mix(h.tint(C.brim), G.effectData.mageFx.rimLight, G.effectData.mageFx.rimMix);
        ctx.stroke();
      }
      ctx.restore();
      hoodPath(ctx, r);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.beginPath(); // Saum der Kapuze vorn
      ctx.moveTo(0.36 * r, -0.5 * r);
      ctx.quadraticCurveTo(0.58 * r, 0, 0.36 * r, 0.5 * r);
      ctx.lineWidth = h.leg ? 2 : 1.6;
      ctx.strokeStyle = trim;
      ctx.stroke();
      ctx.beginPath(); // Naht
      ctx.moveTo(0.1 * r, 0);
      ctx.lineTo(-0.7 * r, 0);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,15,18,0.5)';
      ctx.stroke();
      if (h.rank >= 2) crystal(ctx, 0.3 * r, 0, 0.13 * r, 0.09 * r, 0, 1, h.gem, C);
      return;
    }
    // Krempe (Helm: Metallrand mit Nieten)
    const helm = h.base === 'helm';
    const metal = helm ? (h.mimo ? C.plateMimo : h.p.world === 'none' ? C.plate : h.p.metal) : null;
    ctx.beginPath();
    ctx.arc(0.04 * r, 0, 0.64 * r, 0, TAU);
    ctx.fillStyle = h.tint(C.brim);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0.04 * r, 0, 0.64 * r - (helm ? 2 : 1.5), 0, TAU);
    ctx.lineWidth = helm ? 2.6 : h.leg ? 1.7 : 1.2;
    ctx.strokeStyle = helm ? metal : trim;
    ctx.stroke();
    // heller Rand (0.7 F2): Lichtkante außen an der Krempe bzw. Glanz auf dem Helmrand
    const fx = G.effectData && G.effectData.mageFx;
    if (fx) {
      ctx.beginPath();
      ctx.arc(0.04 * r, 0, 0.64 * r - (helm ? 2.4 : 0.9), 0, TAU);
      ctx.lineWidth = helm ? 0.9 : 0.8;
      ctx.strokeStyle = helm ? (hex(metal) ? mix(metal, fx.rimLight, fx.rimMix + 0.1) : fx.helmRim) : mix(h.tint(C.brim), fx.rimLight, fx.rimMix);
      ctx.stroke();
    }
    if (helm) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6 + 0.5;
        ctx.beginPath();
        ctx.arc(0.04 * r + Math.cos(a) * (0.64 * r - 2), Math.sin(a) * (0.64 * r - 2), 0.8, 0, TAU);
        ctx.fill();
      }
    }
    conePath(ctx, r);
    ctx.fillStyle = h.tint(C.cone);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = h.tint(C.coneShade);
    ctx.fillRect(-r, 0.02 * r, 2 * r, r);
    ctx.beginPath();
    ctx.moveTo(0.2 * r, -0.04 * r);
    ctx.quadraticCurveTo(-0.3 * r, -0.1 * r, -0.66 * r, -0.04 * r);
    ctx.lineWidth = 0.08 * r;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.stroke();
    ctx.restore();
    conePath(ctx, r);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    // Hutband (Stirnreif: Metallband mit drei Steinen)
    const circlet = h.base === 'circlet';
    ctx.beginPath();
    ctx.arc(-0.02 * r, 0, 0.38 * r, -0.95, 0.95);
    ctx.lineWidth = circlet ? 2.4 : h.leg ? 2.2 : 1.7;
    ctx.strokeStyle = circlet ? (h.rank === 3 ? C.mimoMetal : h.rank === 2 ? C.gold : C.silver) : helm ? metal : trim;
    ctx.stroke();
    if (circlet) {
      for (const a of [-0.6, 0.6]) {
        ctx.beginPath();
        ctx.arc(-0.02 * r + Math.cos(a) * 0.38 * r, Math.sin(a) * 0.38 * r, 1.3, 0, TAU);
        ctx.fillStyle = h.gem;
        ctx.fill();
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
      }
    }
    crystal(ctx, 0.34 * r, 0, 0.18 * r, 0.13 * r, 0, 1.2, h.p ? h.gem : null, C);
  }

  function sleeveHand(ctx, r, s, px, py, g, C) {
    const cp = g.cape;
    ctx.beginPath();
    ctx.moveTo(0.12 * r, s * 0.7 * r);
    ctx.lineTo(px - 0.12 * r, py);
    ctx.lineWidth = 0.28 * r + 2.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = 0.28 * r;
    ctx.strokeStyle = cp.mimo ? C.fanMimo : cp.base === 'leather' ? mix(C.coat, cp.p.leather, 0.6) : cp.tint(C.coat);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, 0.16 * r, 0, TAU);
    ctx.fillStyle = C.skin;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
  }

  function topLayers(g, r, res, darkFloor, kind) {
    const dark = darkFloor && !g.rim;
    const hit = remembered(g, kind, r, res, dark);
    if (hit) return hit;
    const key = g.key + '@t' + r + '@' + res + (dark ? '@h' : '');
    return remember(g, kind, r, res, dark, lru(kind, key, () => {
      const C = S().colors;
      const cape = bakeCapeTop(g, r, res);
      const body = bakeBodyTop(g, r, res);
      let capeGlow = null;
      let bodyGlow = null;
      if (g.rim) { // pulsierender Rand in Klassenfarbe mit weißlichem Kern
        const passes = [[C.glow, 0.8 * r, 1], [C.crystalCore, 0.25 * r, 0.7]];
        capeGlow = glowOf([cape], 0.9 * r, res, passes);
        bodyGlow = glowOf([body], 0.9 * r, res, passes);
      } else if (dark) { // heller Außenschein nur auf dunklen Böden
        const passes = [['rgba(255,255,255,0.55)', 2.5, 1]];
        capeGlow = glowOf([cape], 4, res, passes);
        bodyGlow = glowOf([body], 4, res, passes);
      }
      return { cape, body, capeGlow, bodyGlow };
    }));
  }

  // Stab/Zauberstab mit rechter Hand (live: Stoß beim Zaubern). Kristallkugel und Zauberbuch zeichnet equipmentLook (opts.front).
  // flash (0.7 F2): Stärke des Aufleuchtens 0.25 … 1 – bei hohem Angriffstempo schwächer, damit es nicht dauernd leuchtet
  function drawStaffTop(ctx, g, r, cast, t, C, flash) {
    const fl = flash === undefined ? 1 : flash;
    const st = g.staff;
    const wand = st.base === 'wand';
    // Angriff (cast 0 = Schaden ausgelöst … 1, Zeitpunkt unverändert): im selben Bild gerade nach vorn gestoßen, Kristall
    // leuchtet auf; danach zurück mit kurzem Rückschwung = Ausholen für den nächsten Angriff. Bei hohem Angriffstempo beginnt
    // der nächste Stoß schon im Rückschwung (kürzere Bewegung, kein Zappeln). figuren-optik-0.7.md „Vorlagen Bewegungen“.
    let fwd = 0;
    let back = 0;
    if (cast >= 0) {
      if (cast < 0.55) fwd = 1 - easeOut(cast / 0.55);
      else back = Math.sin((Math.PI * (cast - 0.55)) / 0.45);
    }
    const dir = 0.36 - 0.3 * fwd + 0.12 * back; // beim Stoß zeigt der Stab gerade in Zielrichtung
    const dx = Math.cos(dir);
    const dy = Math.sin(dir);
    const hx = 0.72 * r + (0.28 * fwd - 0.16 * back) * r; // Kristallspitze höchstens 2,3 r
    const hy = 0.64 * r - 0.12 * fwd * r;
    const reach = wand ? 0.6 : 1.0;
    const kx = hx + dx * reach * r;
    const ky = hy + dy * reach * r;
    const wood = st.p && st.p.world !== 'none' && st.rank < 3 && hex(st.p.leather) ? mix(C.wood, st.p.leather, 0.5) : C.wood;
    ctx.beginPath();
    ctx.moveTo(hx - dx * (wand ? 0.2 : 0.55) * r, hy - dy * (wand ? 0.2 : 0.55) * r);
    ctx.lineTo(kx - dx * 0.22 * r, ky - dy * 0.22 * r);
    const w = wand ? 0.13 * r : 0.2 * r;
    ctx.lineWidth = w + 2;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = w;
    ctx.strokeStyle = wood;
    ctx.stroke();
    if (!wand) { // geschwungene Fassung: Holz ohne Ausrüstung, Violett bei Episch, Gold ab Legendär
      const prong = st.rank === 3 ? C.mimoMetal : st.rank === 2 ? C.gold : st.epic ? C.epic : C.woodDark;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(kx - dx * 0.3 * r, ky - dy * 0.3 * r);
        ctx.quadraticCurveTo(kx - dx * 0.1 * r - s * dy * 0.3 * r, ky - dy * 0.1 * r + s * dx * 0.3 * r, kx + dx * 0.1 * r - s * dy * 0.15 * r, ky + dy * 0.1 * r + s * dx * 0.15 * r);
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = prong;
        ctx.stroke();
      }
    } else if (st.rank >= 1) { // Zauberstab: Ring unter dem Stein
      ctx.beginPath();
      ctx.moveTo(kx - dx * 0.24 * r - dy * 0.1 * r, ky - dy * 0.24 * r + dx * 0.1 * r);
      ctx.lineTo(kx - dx * 0.24 * r + dy * 0.1 * r, ky - dy * 0.24 * r - dx * 0.1 * r);
      ctx.lineWidth = 2;
      ctx.strokeStyle = st.rank === 3 ? C.mimoMetal : st.rank === 2 ? C.gold : C.epic;
      ctx.stroke();
    }
    const glowA = cast >= 0 ? 1 - cast : 0;
    const gem = st.p ? st.gem : C.crystal;
    const a0 = ctx.globalAlpha; // Deckkraft des Aufrufers (z. B. unsichtbar/tot) bleibt erhalten
    if (st.mimo || glowA > 0) {
      ctx.globalAlpha = a0 * (st.mimo ? 0.25 + 0.25 * pulse(t) + 0.25 * glowA * fl : 0.12 + 0.25 * glowA * fl);
      ctx.fillStyle = st.mimo ? C.glow : gem;
      ctx.beginPath();
      ctx.arc(kx, ky, 0.3 * r + 0.25 * r * glowA * fl, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a0;
    }
    crystal(ctx, kx, ky, (wand ? 0.22 : 0.3) * r, (wand ? 0.13 : 0.17) * r, dir, 1.4, gem, C);
    if (cast >= 0 && cast < 0.3) { // Aufleuchten: weißer Kern im Kristall direkt beim Stoß
      ctx.globalAlpha = a0 * 0.7 * fl * (1 - cast / 0.3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(kx, ky, 0.12 * r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a0;
    }
    if (cast >= 0 && cast < 0.5) {
      ctx.beginPath();
      ctx.arc(kx, ky, 0.35 * r + 1.0 * r * cast, 0, TAU);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = a0 * 0.5 * fl * (1 - cast * 2);
      ctx.stroke();
      ctx.globalAlpha = a0;
    }
    HAND[0] = hx;
    HAND[1] = hy;
    return HAND;
  }
  const HAND = [0, 0]; // Lage der rechten Hand (wiederverwendet, keine Allokation pro Bild)

  // Schwebende MIMO-Kristalle der Draufsicht (einer je MIMO-Teil, höchstens 4)
  function floatingCrystals(ctx, n, r, t, C) {
    const a0 = ctx.globalAlpha;
    for (let i = 0; i < n; i++) {
      const a = t * 0.5 + i * (TAU / 4) + 0.4;
      const rr = 1.55 * r + 0.08 * r * Math.sin(t * 1.3 + i);
      const cx = Math.cos(a) * rr;
      const cy = Math.sin(a) * rr;
      ctx.globalAlpha = a0 * (0.3 + 0.25 * pulse(t + i * 0.3));
      ctx.fillStyle = C.glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 0.22 * r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a0;
      crystal(ctx, cx, cy, 0.2 * r, 0.11 * r, a + Math.PI / 2, 1.3, C.crystalCore, C);
    }
  }

  // Draufsicht in lokalen Koordinaten (Aufrufer hat verschoben und gedreht). opts: time, walk, res, darkFloor, preview, front(ctx)
  function drawTop(ctx, look, def, r, progress, opts) {
    const o = opts || {};
    const C = S().colors;
    const g = gear(look);
    const t = o.time || 0;
    const res = quant(o.res || scaleOf(ctx));
    const L = topLayers(g, r, res, !!o.darkFloor, o.preview ? 'preview' : 'game');
    // Umhang schwingt: Laufen streckt ihn (bis 10 %) und lässt ihn seitlich nachpendeln, im Stand ruhiges Wehen
    const w = Math.sin(o.walk || 0);
    const stretch = 1 + 0.1 * Math.abs(w);
    const sway = 0.3 * w + 0.05 * Math.sin(t * 1.1);
    const a0 = ctx.globalAlpha; // Deckkraft des Aufrufers (unsichtbar, tot, unverwundbar) bleibt erhalten
    const glowA = g.rim ? a0 * (0.55 + 0.3 * pulse(t)) : a0;
    ctx.save();
    ctx.transform(stretch, -0.33 * sway, 0, 1, 0, 0);
    if (L.capeGlow) {
      ctx.globalAlpha = glowA;
      blit(ctx, L.capeGlow);
      ctx.globalAlpha = a0;
    }
    blit(ctx, L.cape);
    ctx.restore();
    if (L.bodyGlow) {
      ctx.globalAlpha = glowA;
      blit(ctx, L.bodyGlow);
      ctx.globalAlpha = a0;
    }
    blit(ctx, L.body);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const base = g.staff.base;
    let hx = 0.72 * r;
    let hy = 0.64 * r;
    if (base === 'orb' || base === 'tome') {
      if (o.front) o.front(ctx);
    } else {
      const iv = o.interval || 0; // Sekunden zwischen Angriffen; 0 = unbekannt (volle Stärke)
      const F = G.effectData && G.effectData.mageFx && G.effectData.mageFx.flash;
      const flash = iv > 0 && F ? Math.max(F.min, Math.min(1, (iv - F.fast) / F.range)) : 1;
      const hand = drawStaffTop(ctx, g, r, progress, t, C, flash);
      hx = hand[0];
      hy = hand[1];
    }
    sleeveHand(ctx, r, 1, hx, hy, g, C);
    if (g.crystals > 0) floatingCrystals(ctx, g.crystals, r, t, C);
  }

  // ================= Titelfigur von vorn =================
  // Umhang: runde Schultern, nach außen gewölbt, Saum mit 7 deutlichen, ungleichen Zacken (weniger dreieckig als Entwurf 2)
  const HEM_TIPS = [0.0, -0.18, 0.12, -0.08, 0.1, -0.2, 0.04];
  function capePath(ctx, u) {
    ctx.beginPath();
    ctx.moveTo(-1.7 * u, -5.65 * u);
    ctx.bezierCurveTo(-3.4 * u, -5.4 * u, -4.5 * u, -3.6 * u, -4.2 * u, -1.0 * u);
    const n = HEM_TIPS.length;
    let qx = -4.2 * u;
    let qy = -1.0 * u;
    for (let i = 0; i < 2 * n; i++) {
      const kk = (i + 1) / (2 * n);
      const x = (-4.2 + 8.4 * kk) * u;
      const bow = 0.45 * Math.sin(Math.PI * kk); // Saum in der Mitte tiefer
      const y = (i % 2 === 0 ? -0.05 + HEM_TIPS[i >> 1] + bow * 0.4 : -1.25 + bow) * u;
      ctx.quadraticCurveTo((qx + x) / 2, (qy + y) / 2 + 0.12 * u, x, y);
      qx = x;
      qy = y;
    }
    ctx.bezierCurveTo(4.5 * u, -3.6 * u, 3.4 * u, -5.4 * u, 1.7 * u, -5.65 * u);
    ctx.closePath();
  }
  function hatPath(ctx, u) {
    ctx.beginPath();
    ctx.moveTo(-1.6 * u, -8.05 * u);
    ctx.bezierCurveTo(-1.2 * u, -9.4 * u, -0.6 * u, -10.5 * u, 0.4 * u, -10.9 * u);
    ctx.bezierCurveTo(1.3 * u, -11.2 * u, 2.2 * u, -10.8 * u, 2.6 * u, -10.0 * u);
    ctx.quadraticCurveTo(2.75 * u, -9.6 * u, 2.45 * u, -9.55 * u);
    ctx.bezierCurveTo(2.0 * u, -9.9 * u, 1.3 * u, -9.9 * u, 1.05 * u, -9.4 * u);
    ctx.bezierCurveTo(1.3 * u, -8.9 * u, 1.55 * u, -8.4 * u, 1.65 * u, -8.05 * u);
    ctx.closePath();
  }
  function hoodFrontPath(ctx, u) {
    ctx.beginPath();
    ctx.moveTo(-1.85 * u, -5.3 * u);
    ctx.bezierCurveTo(-2.3 * u, -7.0 * u, -1.6 * u, -8.9 * u, 0, -9.0 * u);
    ctx.bezierCurveTo(1.6 * u, -8.9 * u, 2.3 * u, -7.0 * u, 1.85 * u, -5.3 * u);
    ctx.lineTo(1.25 * u, -5.5 * u);
    ctx.bezierCurveTo(1.6 * u, -6.6 * u, 1.2 * u, -7.95 * u, 0, -8.0 * u);
    ctx.bezierCurveTo(-1.2 * u, -7.95 * u, -1.6 * u, -6.6 * u, -1.25 * u, -5.5 * u);
    ctx.closePath();
  }
  const FRONT_RUNES = [[-3.2, -2.0], [3.2, -2.0], [-2.7, -3.7], [2.7, -3.7], [-3.6, -1.1], [3.6, -1.1], [-1.9, -1.4], [1.9, -1.4]];

  function bakeCapeFront(g, u, res) {
    const C = S().colors;
    const cp = g.cape;
    return layer(4.8 * u, 6.0 * u, res, -5.6 * u, (ctx) => {
      capePath(ctx, u);
      ctx.fillStyle = cp.mimo ? lg(ctx, -4.2 * u, -5 * u, 4.2 * u, -0.5 * u, C.capeMimoLight, C.capeMimoDark) : lg(ctx, -4.2 * u, -5 * u, 4.2 * u, -0.5 * u, cp.tint(C.fanLight), cp.tint(C.fanDark));
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Falten: von den Schultern zu jeder Kerbe, dazu helle Faltenkanten auf der Lichtseite (links oben)
      const n = HEM_TIPS.length;
      for (let i = 0; i < n; i++) {
        const kk = (2 * i + 2) / (2 * n);
        const x = (-4.2 + 8.4 * kk) * u;
        const bow = 0.45 * Math.sin(Math.PI * kk);
        const y = (-1.25 + bow) * u;
        ctx.beginPath();
        ctx.moveTo(x * 0.42, -5.1 * u);
        ctx.quadraticCurveTo(x * 0.92, -3.0 * u, x, y);
        ctx.lineWidth = 0.17 * u;
        ctx.strokeStyle = 'rgba(0,15,18,0.42)';
        ctx.stroke();
        const lx = x - 0.32 * u;
        ctx.beginPath();
        ctx.moveTo(lx * 0.42, -5.0 * u);
        ctx.quadraticCurveTo(lx * 0.92, -3.0 * u, lx, y + 0.2 * u);
        ctx.lineWidth = 0.08 * u;
        ctx.strokeStyle = x < 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)';
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,10,14,0.22)'; // Schatten unter dem Kragen
      ctx.beginPath();
      ctx.ellipse(0, -5.4 * u, 3.0 * u, 0.9 * u, 0, 0, TAU);
      ctx.fill();
      capePath(ctx, u);
      ctx.lineWidth = (cp.leg ? 0.62 : cp.rank >= 0 ? 0.42 : 0.36) * u; // Saum innen (Hälfte sichtbar)
      ctx.strokeStyle = cp.leg ? C.goldBright : cp.trim(C.capeEdge, C.glow);
      ctx.stroke();
      if (cp.leg) {
        ctx.save();
        ctx.translate(0, -3.2 * u);
        ctx.scale(0.93, 0.9);
        ctx.translate(0, 3.2 * u);
        capePath(ctx, u);
        ctx.restore();
        ctx.lineWidth = 0.07 * u;
        ctx.strokeStyle = C.goldDark;
        ctx.stroke();
      }
      if (cp.mimo) {
        for (let pass = 0; pass < 2; pass++) {
          ctx.lineWidth = (pass ? 0.1 : 0.2) * u;
          ctx.strokeStyle = pass ? C.rune : C.runeUnder;
          ctx.beginPath();
          for (const [rx, ry] of FRONT_RUNES) {
            ctx.moveTo((rx - 0.2) * u, (ry - 0.22) * u);
            ctx.lineTo((rx + 0.18) * u, ry * u);
            ctx.lineTo((rx - 0.2) * u, (ry + 0.22) * u);
            ctx.moveTo((rx + 0.04) * u, (ry - 0.28) * u);
            ctx.lineTo((rx + 0.04) * u, (ry + 0.28) * u);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
      capePath(ctx, u);
      ctx.lineWidth = Math.max(0.09 * u, 0.6);
      ctx.strokeStyle = C.outline;
      ctx.stroke();
    });
  }

  function bootColors(b, C) {
    if (!b) return [C.boot, C.bootShade];
    if (b.rank === 3) return [C.bootMimo, C.bootMimoShade];
    if (b.baseId === 'sandals') return [C.sandal, C.sandalShade];
    if (b.tier >= 2) {
      const m = b.world === 'none' ? C.plate : b.metal;
      return [mix(m, '#ffffff', 0.15), mix(m, '#000000', 0.35)];
    }
    return [mix(C.boot, b.leather, 0.5), C.bootShade];
  }

  function bakeBodyFront(g, u, res) {
    const C = S().colors;
    const cp = g.cape;
    const h = g.hat;
    const st = g.staff;
    const lw = 0.09 * u;
    return layer(4.8 * u, 6.0 * u, res, -5.6 * u, (ctx) => {
      // --- Stiefel (Schuhe-Platz)
      const [b1, b2] = bootColors(g.boots, C);
      const bootTrim = g.boots && g.boots.rank >= 1 ? (g.boots.rank === 3 ? C.glow : g.boots.rank === 2 ? C.gold : C.epic) : null;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * 0.75 * u, -0.38 * u, 0.62 * u, 0.42 * u, 0, 0, TAU);
        ctx.fillStyle = lg(ctx, 0, -0.8 * u, 0, 0, b1, b2);
        ctx.fill();
        ctx.lineWidth = lw;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        if (g.boots && g.boots.baseId === 'sandals') { // Schleichschuhe: zwei helle Wickelbänder
          ctx.beginPath();
          for (const k of [-0.18, 0.12]) {
            ctx.moveTo(s * 0.75 * u - 0.45 * u, (-0.5 + k) * u);
            ctx.quadraticCurveTo(s * 0.75 * u, (-0.38 + k) * u, s * 0.75 * u + 0.45 * u, (-0.5 + k) * u);
          }
          ctx.lineWidth = 0.08 * u;
          ctx.strokeStyle = C.sandalWrap;
          ctx.stroke();
        }
        if (bootTrim) {
          ctx.beginPath();
          ctx.ellipse(s * 0.75 * u, -0.38 * u, 0.5 * u, 0.3 * u, 0, Math.PI, TAU);
          ctx.lineWidth = 0.1 * u;
          ctx.strokeStyle = bootTrim;
          ctx.stroke();
        }
      }
      // --- Untergewand (innere Stoffebene)
      const leather = cp.base === 'leather';
      const coatC = (c) => (leather ? mix(c, cp.p.leather, 0.6) : cp.tint(c));
      ctx.beginPath();
      ctx.moveTo(-1.2 * u, -4.8 * u);
      ctx.lineTo(1.2 * u, -4.8 * u);
      ctx.quadraticCurveTo(1.8 * u, -2.4 * u, 2.0 * u, -0.6 * u);
      ctx.quadraticCurveTo(0, -0.25 * u, -2.0 * u, -0.6 * u);
      ctx.quadraticCurveTo(-1.8 * u, -2.4 * u, -1.2 * u, -4.8 * u);
      ctx.closePath();
      ctx.fillStyle = lg(ctx, -2 * u, 0, 2 * u, 0, cp.tint(C.innerLight), cp.tint(C.inner));
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.beginPath(); // Falten im Untergewand
      for (const fx of [-0.9, 0.3, 1.2]) {
        ctx.moveTo(fx * 0.7 * u, -2.6 * u);
        ctx.quadraticCurveTo(fx * 0.95 * u, -1.6 * u, fx * u, -0.55 * u);
      }
      ctx.lineWidth = 0.08 * u;
      ctx.strokeStyle = 'rgba(0,15,18,0.4)';
      ctx.stroke();
      if (cp.rank >= 1) { // Zierband am Untergewand
        ctx.beginPath();
        ctx.moveTo(-1.9 * u, -0.75 * u);
        ctx.quadraticCurveTo(0, -0.42 * u, 1.9 * u, -0.75 * u);
        ctx.lineWidth = 0.16 * u;
        ctx.strokeStyle = cp.trim(C.capeEdge, C.glow);
        ctx.stroke();
      }
      // --- Obergewand (offener Mantel, zwei Hälften mit Zacken)
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.25 * u, -5.0 * u);
        ctx.lineTo(s * 1.5 * u, -5.1 * u);
        ctx.quadraticCurveTo(s * 2.1 * u, -3.0 * u, s * 2.35 * u, -1.25 * u);
        ctx.lineTo(s * 1.9 * u, -1.55 * u);
        ctx.lineTo(s * 1.5 * u, -1.15 * u);
        ctx.lineTo(s * 1.05 * u, -1.6 * u);
        ctx.quadraticCurveTo(s * 0.55 * u, -3.0 * u, s * 0.25 * u, -5.0 * u);
        ctx.closePath();
        ctx.fillStyle = s < 0 ? lg(ctx, -2.3 * u, -4 * u, -0.3 * u, -2 * u, coatC(C.coatLight), coatC(C.coat)) : lg(ctx, 0.3 * u, -4 * u, 2.3 * u, -2 * u, coatC(C.coat), coatC(C.coatDark));
        ctx.fill();
        ctx.lineWidth = lw;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        if (cp.rank >= 1) {
          ctx.beginPath();
          ctx.moveTo(s * 0.3 * u, -4.9 * u);
          ctx.quadraticCurveTo(s * 0.6 * u, -3.0 * u, s * 1.05 * u, -1.7 * u);
          ctx.lineWidth = 0.14 * u;
          ctx.strokeStyle = cp.trim(C.capeEdge, C.glow);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(s * 1.3 * u, -3.9 * u);
        ctx.quadraticCurveTo(s * 1.55 * u, -2.6 * u, s * 1.55 * u, -1.5 * u);
        ctx.moveTo(s * 0.9 * u, -3.4 * u);
        ctx.quadraticCurveTo(s * 1.05 * u, -2.4 * u, s * 1.2 * u, -1.6 * u);
        ctx.lineWidth = 0.09 * u;
        ctx.strokeStyle = 'rgba(0,15,18,0.45)';
        ctx.stroke();
      }
      // Gürtel mit Stein
      ctx.beginPath();
      ctx.moveTo(-1.75 * u, -3.45 * u);
      ctx.quadraticCurveTo(0, -3.15 * u, 1.75 * u, -3.45 * u);
      ctx.lineTo(1.7 * u, -2.95 * u);
      ctx.quadraticCurveTo(0, -2.65 * u, -1.7 * u, -2.95 * u);
      ctx.closePath();
      ctx.fillStyle = lg(ctx, 0, -3.4 * u, 0, -2.8 * u, leather ? cp.p.leather : C.belt, C.beltShade);
      ctx.fill();
      ctx.lineWidth = lw * 0.8;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      crystal(ctx, 0, -3.08 * u, 0.3 * u, 0.24 * u, -Math.PI / 2, lw * 0.8, cp.p ? cp.gem : C.beltGem, C);

      // --- Waffe (rechte Hand = links im Bild)
      const sx = -2.95 * u;
      const sy = -3.3 * u;
      const rightHand = drawWeaponFront(ctx, g, u, lw, sx, sy, C);

      // --- Ärmel (Glockenärmel) + Hände
      const arms = [[-1.4, -4.8, rightHand[0], rightHand[1]], [1.4, -4.8, 1.85, -2.55]];
      for (const [ax, ay, hx, hy] of arms) {
        const s = hx < 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo((ax - s * 0.35) * u, ay * u);
        ctx.quadraticCurveTo((hx + s * 0.1) * u, (ay + 0.3) * u, (hx + s * 0.55) * u, (hy - 0.15) * u);
        ctx.lineTo((hx - s * 0.55) * u, (hy + 0.35) * u);
        ctx.quadraticCurveTo((ax + s * 0.2) * u, (ay + 1.7) * u, (ax + s * 0.45) * u, (ay + 0.6) * u);
        ctx.closePath();
        ctx.fillStyle = cp.mimo ? C.fanMimo : s < 0 ? lg(ctx, -3 * u, -4 * u, -1 * u, -3 * u, coatC(C.coatLight), coatC(C.coat)) : lg(ctx, 1 * u, -4 * u, 3 * u, -3 * u, coatC(C.coat), coatC(C.coatDark));
        ctx.fill();
        ctx.lineWidth = lw;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        ctx.beginPath(); // Ärmelfalte
        ctx.moveTo((ax + s * 0.1) * u, (ay + 0.5) * u);
        ctx.quadraticCurveTo((hx + ax) * 0.5 * u, (ay + 0.9) * u, hx * u, (hy + 0.05) * u);
        ctx.lineWidth = 0.08 * u;
        ctx.strokeStyle = 'rgba(0,15,18,0.4)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx * u, hy * u, 0.4 * u, 0, TAU);
        ctx.fillStyle = lg(ctx, (hx - 0.4) * u, (hy - 0.4) * u, (hx + 0.4) * u, (hy + 0.4) * u, C.skin, C.skinShade);
        ctx.fill();
        ctx.lineWidth = lw * 1.25;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
      }
      if (st.base === 'tome') drawTomeFront(ctx, g, u, lw, C); // Buch liegt vor der linken Hand

      // --- Kragen und Schultern (Rüstung)
      const plate = cp.base === 'plate';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.45 * u, -5.25 * u);
        ctx.quadraticCurveTo(s * 1.3 * u, -6.0 * u, s * 2.25 * u, -6.55 * u);
        ctx.quadraticCurveTo(s * 2.0 * u, -5.6 * u, s * 1.75 * u, -4.95 * u);
        ctx.closePath();
        ctx.fillStyle = s < 0 ? cp.tint(C.collar) : cp.tint(C.fan);
        ctx.fill();
        ctx.lineWidth = lw;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.6 * u, -5.3 * u);
        ctx.quadraticCurveTo(s * 1.35 * u, -5.95 * u, s * 2.1 * u, -6.4 * u);
        ctx.lineWidth = 0.12 * u;
        ctx.strokeStyle = cp.leg ? C.goldBright : cp.trim(C.capeEdge, C.glow);
        ctx.stroke();
        const sw = plate ? 0.92 : 0.8;
        const sh = plate ? 0.58 : 0.5;
        ctx.beginPath();
        ctx.ellipse(s * 1.45 * u, -4.95 * u, sw * u, sh * u, s * 0.25, 0, TAU);
        const m = shoulderFill(cp, C);
        ctx.fillStyle = cp.mimo ? C.plateMimo : lg(ctx, 0, -5.4 * u, 0, -4.5 * u, mix(m, '#ffffff', 0.3), mix(m, '#000000', 0.3));
        ctx.fill();
        ctx.lineWidth = lw;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        if (cp.rank >= 1) {
          ctx.beginPath();
          ctx.ellipse(s * 1.45 * u, -4.95 * u, (sw - 0.25) * u, (sh - 0.2) * u, s * 0.25, 0, TAU);
          ctx.lineWidth = 0.13 * u;
          ctx.strokeStyle = cp.trim(C.capeEdge, C.glow);
          ctx.stroke();
        }
        if (plate) {
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          for (const k of [-0.45, 0.45]) {
            ctx.beginPath();
            ctx.arc((s * 1.45 + k) * u, (-4.95 + s * k * 0.25) * u, 0.07 * u, 0, TAU);
            ctx.fill();
          }
        }
      }
      // Amulett (Kette + Anhänger)
      if (g.amulet) {
        const am = g.amulet;
        ctx.beginPath();
        ctx.moveTo(-0.55 * u, -5.2 * u);
        ctx.quadraticCurveTo(0, -4.3 * u, 0.55 * u, -5.2 * u);
        ctx.lineWidth = 0.07 * u;
        ctx.strokeStyle = am.rank === 3 ? C.mimoMetal : am.rank === 2 ? C.gold : C.silver;
        ctx.stroke();
        const gem = am.rank === 3 ? C.crystalCore : am.rank === 2 ? C.gold : am.rank === 1 ? C.epic : am.world === 'none' ? C.crystal : am.glow;
        ctx.beginPath();
        ctx.arc(0, -4.55 * u, (am.baseId === 'talisman' ? 0.22 : 0.17) * u, 0, TAU);
        ctx.fillStyle = gem;
        ctx.fill();
        ctx.lineWidth = lw * 0.7;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
      }

      // --- Kopf
      ctx.beginPath();
      ctx.moveTo(-1.55 * u, -7.6 * u);
      ctx.quadraticCurveTo(-1.95 * u, -6.2 * u, -1.6 * u, -5.0 * u);
      ctx.lineTo(-1.2 * u, -5.35 * u);
      ctx.lineTo(-0.95 * u, -5.0 * u);
      ctx.lineTo(0.95 * u, -5.0 * u);
      ctx.lineTo(1.2 * u, -5.35 * u);
      ctx.lineTo(1.6 * u, -5.0 * u);
      ctx.quadraticCurveTo(1.95 * u, -6.2 * u, 1.55 * u, -7.6 * u);
      ctx.closePath();
      ctx.fillStyle = lg(ctx, -1.6 * u, -7 * u, 1.6 * u, -5 * u, C.hair, C.hairShade);
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -6.45 * u, 1.25 * u, 0, TAU);
      ctx.fillStyle = lg(ctx, -1.2 * u, -7.4 * u, 1.2 * u, -5.4 * u, C.skin, C.skinShade);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(10,20,30,0.42)';
      ctx.beginPath();
      ctx.ellipse(0, -7.45 * u, 2.2 * u, 1.2 * u, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(0, -6.45 * u, 1.25 * u, 0, TAU);
      ctx.lineWidth = lw;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-1.5 * u, -7.5 * u);
      ctx.lineTo(-1.45 * u, -5.6 * u);
      ctx.lineTo(-1.05 * u, -6.5 * u);
      ctx.lineTo(-0.75 * u, -6.85 * u);
      ctx.lineTo(-0.45 * u, -6.55 * u);
      ctx.lineTo(-0.1 * u, -6.95 * u);
      ctx.lineTo(0.3 * u, -6.6 * u);
      ctx.lineTo(0.7 * u, -6.9 * u);
      ctx.lineTo(1.05 * u, -6.5 * u);
      ctx.lineTo(1.45 * u, -5.6 * u);
      ctx.lineTo(1.5 * u, -7.5 * u);
      ctx.closePath();
      ctx.fillStyle = lg(ctx, -1.5 * u, -7.6 * u, 1.5 * u, -6 * u, C.hairLight, C.hairShade);
      ctx.fill();
      ctx.lineWidth = lw * 0.9;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * 0.47 * u, -6.15 * u, 0.15 * u, 0.25 * u, 0, 0, TAU);
        ctx.fillStyle = C.eye;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(s * 0.47 * u + 0.05 * u, -6.24 * u, 0.085 * u, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
      drawHatFront(ctx, h, u, lw, C);
    });
  }

  function drawHatFront(ctx, h, u, lw, C) {
    const trim = h.trim(C.hatTrim, C.glow);
    if (h.base === 'hood') {
      hoodFrontPath(ctx, u);
      ctx.fillStyle = lg(ctx, -2 * u, -8.5 * u, 2 * u, -5.5 * u, h.tint(C.hatLight), h.tint(C.hatDark));
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      ctx.beginPath(); // Saum um das Gesicht
      ctx.moveTo(1.25 * u, -5.5 * u);
      ctx.bezierCurveTo(1.6 * u, -6.6 * u, 1.2 * u, -7.95 * u, 0, -8.0 * u);
      ctx.bezierCurveTo(-1.2 * u, -7.95 * u, -1.6 * u, -6.6 * u, -1.25 * u, -5.5 * u);
      ctx.lineWidth = (h.leg ? 0.2 : 0.14) * u;
      ctx.strokeStyle = trim;
      ctx.stroke();
      if (h.rank >= 2) crystal(ctx, 0, -8.45 * u, 0.32 * u, 0.24 * u, -Math.PI / 2, lw * 0.8, h.gem, C);
      return;
    }
    const helm = h.base === 'helm';
    const metal = helm ? (h.mimo ? C.plateMimo : h.p.world === 'none' ? C.plate : h.p.metal) : null;
    ctx.beginPath();
    ctx.ellipse(0, -7.85 * u, 3.2 * u, 0.9 * u, -0.05, 0, TAU);
    ctx.fillStyle = lg(ctx, -3 * u, -8.6 * u, 3 * u, -7.1 * u, h.tint(C.hatLight), h.tint(C.hatDark));
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -7.85 * u, 2.98 * u, 0.74 * u, -0.05, 0.12, Math.PI - 0.12);
    ctx.lineWidth = (helm ? 0.26 : h.leg ? 0.2 : 0.14) * u;
    ctx.strokeStyle = helm ? metal : trim;
    ctx.stroke();
    hatPath(ctx, u);
    ctx.fillStyle = lg(ctx, -1.6 * u, -9.5 * u, 1.9 * u, -9.0 * u, h.tint(C.hatLight), h.tint(C.hatDark));
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(-0.9 * u, -8.3 * u);
    ctx.bezierCurveTo(-0.6 * u, -9.5 * u, -0.2 * u, -10.3 * u, 0.5 * u, -10.65 * u);
    ctx.lineWidth = 0.18 * u;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.stroke();
    ctx.restore();
    hatPath(ctx, u);
    ctx.lineWidth = lw;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    const circlet = h.base === 'circlet';
    ctx.beginPath();
    ctx.moveTo(-1.55 * u, -8.25 * u);
    ctx.quadraticCurveTo(0, -7.95 * u, 1.6 * u, -8.25 * u);
    ctx.lineTo(1.5 * u, -8.75 * u);
    ctx.quadraticCurveTo(0, -8.45 * u, -1.42 * u, -8.75 * u);
    ctx.closePath();
    ctx.fillStyle = circlet ? (h.rank === 3 ? C.mimoMetal : h.rank === 2 ? C.gold : C.silver) : helm ? lg(ctx, 0, -8.8 * u, 0, -8.0 * u, mix(metal, '#ffffff', 0.3), metal) : trim;
    ctx.fill();
    ctx.lineWidth = lw * 0.8;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    if (helm) { // Nieten im Metallband
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const k of [-1.1, -0.55, 0.55, 1.1]) {
        ctx.beginPath();
        ctx.arc(k * u, -8.43 * u - Math.abs(k) * 0.05 * u, 0.06 * u, 0, TAU);
        ctx.fill();
      }
    }
    if (circlet) {
      for (const k of [-0.95, 0.95]) {
        ctx.beginPath();
        ctx.arc(k * u, -8.45 * u, 0.13 * u, 0, TAU);
        ctx.fillStyle = h.gem;
        ctx.fill();
        ctx.lineWidth = lw * 0.6;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
      }
    }
    crystal(ctx, 0, -8.45 * u, 0.42 * u, 0.32 * u, -Math.PI / 2, lw * 0.8, h.p ? h.gem : null, C);
  }

  // Waffe von vorn; gibt die Lage der rechten Hand zurück (in u)
  function drawWeaponFront(ctx, g, u, lw, sx, sy, C) {
    const st = g.staff;
    const base = st.base || 'staff';
    const gem = st.p ? st.gem : C.crystal;
    const wood = st.p && st.p.world !== 'none' && st.rank < 3 && hex(st.p.leather) ? mix(C.wood, st.p.leather, 0.5) : C.wood;
    if (base === 'orb') { // Kristallkugel schwebt über der rechten Hand
      const ox = sx + 0.05 * u;
      const oy = sy - 1.25 * u;
      ctx.save();
      ctx.globalAlpha = st.mimo ? 0.45 : 0.25; // MIMO: hell türkis leuchtend wie in der Draufsicht
      ctx.fillStyle = st.mimo ? C.glow : gem;
      ctx.beginPath();
      ctx.arc(ox, oy, (st.mimo ? 1.3 : 1.05) * u, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(ox, oy, 0.7 * u, 0, TAU);
      ctx.fillStyle = lg(ctx, ox - 0.6 * u, oy - 0.6 * u, ox + 0.6 * u, oy + 0.6 * u, '#ffffff', st.mimo ? C.glow : gem);
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = C.outline;
      ctx.stroke();
      if (st.rank >= 1) {
        ctx.beginPath();
        ctx.ellipse(ox, oy + 0.62 * u, 0.55 * u, 0.16 * u, 0, 0, TAU);
        ctx.lineWidth = 0.12 * u;
        ctx.strokeStyle = st.rank === 3 ? C.mimoMetal : st.rank === 2 ? C.gold : C.epic;
        ctx.stroke();
      }
      return [sx / u + 0.1, sy / u];
    }
    if (base === 'tome') return [sx / u + 0.45, sy / u + 0.2]; // Buch: rechte Hand gesenkt, Buch zeichnet drawTomeFront
    const wand = base === 'wand';
    const top = wand ? -5.6 : -8.4;
    ctx.beginPath();
    ctx.moveTo(sx + (wand ? 0.12 : 0.3) * u, (wand ? -2.4 : -0.1) * u);
    ctx.lineTo(sx - 0.15 * u, top * u);
    const w = (wand ? 0.22 : 0.36) * u;
    ctx.lineWidth = w + lw * 1.6;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.lineWidth = w;
    ctx.strokeStyle = wood;
    ctx.stroke();
    ctx.lineWidth = 0.1 * u;
    ctx.strokeStyle = 'rgba(255,230,190,0.25)';
    ctx.beginPath();
    ctx.moveTo(sx + 0.22 * u, (wand ? -2.6 : -0.4) * u);
    ctx.lineTo(sx - 0.2 * u, (top + 0.2) * u);
    ctx.stroke();
    const kx = sx - 0.18 * u;
    const ky = (top - (wand ? 0.6 : 0.95)) * u;
    if (!wand) { // geschwungene Fassung, Krallen offen und nach außen gerollt
      const prong = st.rank === 3 ? C.mimoMetal : st.rank === 2 ? C.gold : st.epic ? C.epic : C.prongWood;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(kx, ky + 1.05 * u);
        ctx.bezierCurveTo(kx + s * 1.2 * u, ky + 0.7 * u, kx + s * 1.15 * u, ky - 0.4 * u, kx + s * 0.78 * u, ky - 1.0 * u);
        ctx.quadraticCurveTo(kx + s * 0.6 * u, ky - 1.3 * u, kx + s * 0.95 * u, ky - 1.45 * u);
        ctx.lineWidth = 0.24 * u + lw * 1.4;
        ctx.strokeStyle = C.outline;
        ctx.stroke();
        ctx.lineWidth = 0.24 * u;
        ctx.strokeStyle = prong;
        ctx.stroke();
      }
    } else if (st.rank >= 1) {
      ctx.beginPath();
      ctx.moveTo(kx - 0.3 * u, ky + 0.45 * u);
      ctx.lineTo(kx + 0.3 * u, ky + 0.45 * u);
      ctx.lineWidth = 0.14 * u;
      ctx.strokeStyle = st.rank === 3 ? C.mimoMetal : st.rank === 2 ? C.gold : C.epic;
      ctx.stroke();
    }
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = st.mimo ? C.glow : gem;
    ctx.beginPath();
    ctx.arc(kx, ky, (wand ? 0.6 : 0.95) * u, 0, TAU);
    ctx.fill();
    ctx.restore();
    crystal(ctx, kx, ky, (wand ? 0.5 : 0.8) * u, (wand ? 0.3 : 0.45) * u, -Math.PI / 2, lw, gem, C);
    return [sx / u + 0.1, sy / u];
  }

  function drawTomeFront(ctx, g, u, lw, C) {
    const st = g.staff;
    const cover = st.mimo ? C.mimoDeep : st.p && st.p.world !== 'none' ? st.tint(st.p.cloth || st.p.leather || C.tome) : C.tome;
    const x = 1.6 * u;
    const y = -2.95 * u;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.25);
    ctx.beginPath();
    ctx.rect(-0.75 * u, -0.95 * u, 1.5 * u, 1.9 * u);
    ctx.fillStyle = cover;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.fillStyle = C.page;
    ctx.fillRect(-0.6 * u, -0.85 * u, 0.2 * u, 1.7 * u);
    ctx.lineWidth = 0.1 * u;
    ctx.strokeStyle = st.rank === 3 ? C.mimoMetal : st.rank === 2 ? C.gold : st.epic ? C.epic : C.tomeTrim;
    ctx.strokeRect(-0.55 * u, -0.75 * u, 1.15 * u, 1.5 * u);
    crystal(ctx, 0.05 * u, 0, 0.3 * u, 0.22 * u, -Math.PI / 2, lw * 0.7, st.gem, C);
    ctx.restore();
  }

  function frontLayers(g, u, res) {
    const hit = remembered(g, 'front', u, res, false);
    if (hit) return hit;
    const key = g.key + '@f' + u + '@' + res;
    return remember(g, 'front', u, res, false, lru('front', key, () => {
      const C = S().colors;
      const cape = bakeCapeFront(g, u, res);
      const body = bakeBodyFront(g, u, res);
      // Leuchtrand um die ganze Figur (Umhang, Gewand, Hut, Stab, Stiefel)
      const glow = g.rim ? glowOf([cape, body], 1.2 * u, res, [[C.glow, 0.9 * u, 1], [C.crystalCore, 0.28 * u, 0.6]]) : null;
      return { cape, body, glow };
    }));
  }

  const FRONT_SPOTS = [[-4.0, -6.9], [3.9, -7.5], [-4.3, -3.4], [4.2, -3.9]];
  // Titelfigur von vorn um (x, y) (= Mitte der Draufsicht-Figur); Füße 1,4 r darunter
  function drawFront(ctx, look, def, x, y, r, time, res) {
    const C = S().colors;
    const g = gear(look);
    const u = r * S().frontUnit;
    const t = time || 0;
    const L = frontLayers(g, u, quant(res || scaleOf(ctx)));
    const a0 = ctx.globalAlpha;
    ctx.save();
    ctx.translate(x, y + 1.4 * r);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.0 * u, 0.75 * u, 0, 0, TAU);
    ctx.fill();
    if (L.glow) {
      ctx.globalAlpha = a0 * (0.35 + 0.4 * pulse(t));
      blit(ctx, L.glow);
      ctx.globalAlpha = a0;
    }
    // Umhang weht: Saum pendelt, Schultern bleiben
    const sway = 0.12 * Math.sin(t * 1.1);
    ctx.save();
    ctx.translate(0, -5.6 * u);
    ctx.transform(1, 0, -sway / 5.6, 1, 0, 0);
    ctx.translate(0, 5.6 * u);
    blit(ctx, L.cape);
    ctx.restore();
    blit(ctx, L.body);
    if (g.crystals > 0) {
      ctx.lineJoin = 'round';
      for (let i = 0; i < g.crystals; i++) {
        const cx = FRONT_SPOTS[i][0] * u;
        const cy = (FRONT_SPOTS[i][1] + Math.sin(t * 1.4 + i * 1.7) * 0.18) * u;
        ctx.globalAlpha = a0 * (0.25 + 0.25 * pulse(t + i * 0.3));
        ctx.fillStyle = C.glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 0.55 * u, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = a0;
        crystal(ctx, cx, cy, 0.42 * u, 0.24 * u, -Math.PI / 2, 0.072 * u, C.crystalCore, C);
      }
    }
    ctx.restore();
  }

  function clearCache() {
    for (const kind of Object.keys(caches)) {
      for (const e of caches[kind].values()) e.alive = false;
      caches[kind].clear();
    }
    gearCache.clear();
  }

  G.mageLook = Object.freeze({ drawTop, drawFront, stats, clearCache });
})();
