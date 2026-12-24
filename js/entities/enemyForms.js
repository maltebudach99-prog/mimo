// Normale Gegner im neuen Look (seit 0.7 G1), strenge Draufsicht nach den Vorlagen Ausgaben/0.7-gegner/ (docs/figuren-optik-0.7.md).
// Je Gegner Ebenen wie in js/entities/enemyVisuals.js: body = fester Teil (wird dort je Radius einmal vorgebacken, darf aufwendig
// sein), under/over = bewegte Teile (live, wenige Pfade, KEINE Allokationen), motion = Bewegung der ganzen Form. Beine, Flügel und
// Schwänze werden über moving() in PHASES Bewegungsstufen mit vorgebacken (Messung 24.12.2026: live 95 % 1,4 → 1,7 ms bei 80 Gegnern).
// visual.form (js/data/enemies.js) wählt die Form; visual.shape bleibt für Diener, Bosse und die Detailstufe. +x = Blickrichtung.
// Nur Aussehen: Radius (Trefferfläche), Werte und Vorwarnungen unverändert. Farben in G.artStyle.enemyForms.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const A = () => G.artStyle.enemyForms;

  // ---------- Helfer für den festen Teil (nur beim Backen) ----------
  function shape(ctx, r, pts, fill, w) { // geschlossener Zug: [x, y] = Ecke, [cx, cy, x, y] = Kurve (Anteile von r)
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      if (p.length === 4) ctx.quadraticCurveTo(p[0] * r, p[1] * r, p[2] * r, p[3] * r);
      else ctx.lineTo(p[0] * r, p[1] * r);
    }
    ctx.closePath();
    paint(ctx, fill, w);
  }
  function mirror(ctx, r, pts, fill, w) { // dieselbe Form links und rechts
    for (const s of [-1, 1]) shape(ctx, r, pts.map((p) => (p.length === 4 ? [p[0], p[1] * s, p[2], p[3] * s] : [p[0], p[1] * s])), fill, w);
  }
  function paint(ctx, fill, w) {
    const lw = w === undefined ? A().line : w;
    ctx.lineJoin = 'round';
    if (lw > 0) {
      ctx.lineWidth = lw * 2;
      ctx.strokeStyle = A().outline;
      ctx.stroke();
    }
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function disc(ctx, x, y, rx, ry, fill, w, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
    paint(ctx, fill, w);
  }
  function stroke(ctx, r, pts, color, w) { // offener Zug mit runden Enden
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      if (p.length === 4) ctx.quadraticCurveTo(p[0] * r, p[1] * r, p[2] * r, p[3] * r);
      else ctx.lineTo(p[0] * r, p[1] * r);
    }
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function limb(ctx, r, pts, color, w) { // Glied mit Kontur
    stroke(ctx, r, pts, A().outline, w + A().line * 2);
    stroke(ctx, r, pts, color, w);
  }
  function eyes(ctx, r, x, y, len, color) { // schräge Schlitzaugen, vorn am Kopf
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo((x - len * 0.4) * r, s * y * 0.45 * r); // innen hinten, außen vorn = böser Blick
      ctx.lineTo((x + len * 0.55) * r, s * (y + len * 0.6) * r);
      ctx.lineTo((x - len * 0.35) * r, s * (y + len * 0.45) * r);
      ctx.closePath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = A().outline;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function furRing(ctx, r, cx, rx, ry, n, tip, fill, a0, a1) { // zackiger Fellrand
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      if (!i) ctx.moveTo((cx + Math.cos(a) * rx) * r, Math.sin(a) * ry * r);
      else {
        const m = a - ((a1 - a0) / n) * 0.35;
        ctx.lineTo((cx + Math.cos(m) * rx * tip) * r, Math.sin(m) * ry * tip * r);
        ctx.lineTo((cx + Math.cos(a) * rx) * r, Math.sin(a) * ry * r);
      }
    }
    ctx.closePath();
    paint(ctx, fill);
  }

  // ---------- Helfer für bewegte Teile (live, ohne Allokation) ----------
  function liveStroke(ctx, color, w) { // aktueller Pfad: Kontur + Farbe
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = w + 3.2;
    ctx.strokeStyle = A().outline;
    ctx.stroke();
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function paws(ctx, r, t, x1, x2, y, len, wd, color) { // vier Pfoten in einem Pfad, laufen über Kreuz
    const step = Math.sin(t * 14) * r * 0.2;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const s = k % 2 ? 1 : -1, x = (k < 2 ? x1 : x2) * r + (k === 0 || k === 3 ? step : -step);
      ctx.moveTo(x - len * r, s * y * r);
      ctx.lineTo(x + len * r, s * y * r);
    }
    liveStroke(ctx, color, wd * r);
  }

  function legs(ctx, r, t, x1, x2, color) { // vier angewinkelte Läufe in einem Pfad, laufen über Kreuz
    const step = Math.sin(t * 14) * r * 0.18;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const s = k % 2 ? 1 : -1, x = (k < 2 ? x1 : x2) * r, d = k === 0 || k === 3 ? step : -step;
      ctx.moveTo(x, s * r * 0.4);
      ctx.lineTo(x + r * 0.02 + d * 0.5, s * r * 1.0);
      ctx.lineTo(x + r * 0.36 + d, s * r * 1.08);
    }
    liveStroke(ctx, color, r * 0.24);
    ctx.beginPath(); // Krallen
    for (let k = 0; k < 4; k++) {
      const s = k % 2 ? 1 : -1, x = (k < 2 ? x1 : x2) * r + r * 0.46 + (k === 0 || k === 3 ? step : -step);
      ctx.moveTo(x, s * r * 0.99);
      ctx.lineTo(x + r * 0.2, s * r * 0.96);
      ctx.moveTo(x, s * r * 1.15);
      ctx.lineTo(x + r * 0.2, s * r * 1.19);
    }
    ctx.lineWidth = Math.max(1.4, r * 0.09);
    ctx.strokeStyle = A().claw;
    ctx.stroke();
  }
  function brush(ctx, r, t, color) { // buschige Rute mit spitzem Ende
    const w = Math.sin(t * 7) * r * 0.32;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.14);
    ctx.quadraticCurveTo(-r * 1.3, -r * 0.5 + w * 0.6, -r * 2.15, w);
    ctx.quadraticCurveTo(-r * 1.4, r * 0.42 + w * 0.6, -r * 0.7, r * 0.14);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4.4;
    ctx.strokeStyle = A().outline;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function wobble(ctx, r, t) {
    const s = Math.sin(t * 6) * 0.08;
    ctx.scale(1 + s, 1 - s);
  }
  function sway(ctx, r, t) {
    ctx.rotate(Math.sin(t * 8) * 0.06);
  }

  // Feiner matter Rand außen um die dunkle Kontur (Farbe artStyle.enemyForms.<id>.rim): dunkle Gegner bleiben auf dunklem Boden
  // lesbar. Nur beim Backen: Umriss der fertigen Form eingefärbt und rundum versetzt darunter gelegt, im Kampf kostenlos
  const RIM_PX = 1.4;
  let rimCanvas = null;
  function rimmed(id, form) {
    const body = form.body;
    return Object.assign({}, form, {
      body(ctx, r, v, t) {
        body(ctx, r, v, t);
        const src = ctx.canvas, m = ctx.getTransform(); // Ursprung der Form = Mitte der Arbeitsfläche (enemyVisuals.buildSprite)
        const h = Math.ceil(r * 2.6 * m.a), x0 = Math.max(0, Math.floor(m.e - h)), y0 = Math.max(0, Math.floor(m.f - h)), n = h * 2;
        const c = rimCanvas || (rimCanvas = document.createElement('canvas'));
        const g = c.getContext('2d', { willReadFrequently: true });
        if (c.width < n) c.width = c.height = n;
        g.globalCompositeOperation = 'source-over';
        g.clearRect(0, 0, n, n);
        g.drawImage(src, x0, y0, n, n, 0, 0, n, n);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = A()[id].rim;
        g.fillRect(0, 0, n, n);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'destination-over';
        const o = RIM_PX * G.drawKit.SPRITE_SCALE;
        for (let k = 0; k < 8; k++) ctx.drawImage(c, 0, 0, n, n, x0 + Math.cos((k * TAU) / 8) * o, y0 + Math.sin((k * TAU) / 8) * o, n, n);
        ctx.restore();
      },
    });
  }

  // Bewegte Teile mitbacken: hz = Kreisfrequenz (rad/s) der Bewegung, alle Schwingungen in under müssen Vielfache davon sein
  const PHASES = 12;
  function moving(hz, form) {
    const under = form.under, body = form.body;
    return { motion: form.motion, over: form.over, phases: { period: TAU / hz, count: PHASES }, body(ctx, r, v, t) { under(ctx, r, t); body(ctx, r, v); } };
  }

  // ---------- Schleime ----------
  function slimeBody(ctx, r, C) {
    // Tropfen: vorn rund, hinten ausgezogen, zähe Nasen am Rand
    shape(ctx, r, [[0.95, 0], [1.05, 0.5, 0.62, 0.78], [0.5, 1.02, 0.18, 0.96], [-0.1, 0.84, -0.42, 0.98], [-0.74, 0.96, -0.8, 0.6], [-0.95, 0.34, -1.3, 0.2],
      [-1.38, 0.0, -1.16, -0.1], [-0.92, -0.3, -0.86, -0.62], [-0.66, -0.98, -0.28, -0.88], [0.02, -0.84, 0.3, -0.98], [0.62, -0.94, 0.72, -0.66], [1.05, -0.4, 0.95, 0]], C.rim);
    shape(ctx, r, [[0.76, 0], [0.82, 0.42, 0.46, 0.62], [0, 0.86, -0.46, 0.7], [-0.76, 0.4, -1.0, 0.08], [-0.76, -0.4, -0.46, -0.66], [0, -0.8, 0.46, -0.66], [0.82, -0.42, 0.76, 0]], C.body, 0);
    ctx.globalAlpha = 0.6;
    disc(ctx, -r * 0.2, r * 0.25, r * 0.44, r * 0.3, C.inner, 0, 0.4);
    ctx.globalAlpha = 1;
  }
  const slime = {
    motion: wobble,
    body(ctx, r) {
      const C = A().slime;
      slimeBody(ctx, r, C);
      ctx.globalAlpha = 0.75; // verschluckter Schädel, blass
      disc(ctx, -r * 0.34, -r * 0.2, r * 0.24, r * 0.21, C.bone, 0);
      disc(ctx, -r * 0.14, -r * 0.2, r * 0.12, r * 0.12, C.bone, 0);
      disc(ctx, -r * 0.27, -r * 0.29, r * 0.06, r * 0.06, C.body, 0);
      disc(ctx, -r * 0.27, -r * 0.11, r * 0.06, r * 0.06, C.body, 0);
      ctx.globalAlpha = 1;
      disc(ctx, r * 0.25, -r * 0.62, r * 0.17, r * 0.08, C.hi, 0, -0.35);
      disc(ctx, -r * 0.62, r * 0.42, r * 0.09, r * 0.09, C.rim, 0);
      disc(ctx, r * 0.05, r * 0.58, r * 0.07, r * 0.07, C.rim, 0);
      eyes(ctx, r, 0.52, 0.3, 0.3, C.eye);
    },
  };
  const smallSlime = {
    motion: wobble,
    body(ctx, r) {
      const C = A().smallSlime;
      shape(ctx, r, [[1.0, 0], [1.04, 0.62, 0.44, 0.88], [0.1, 1.08, -0.3, 0.84], [-0.82, 0.86, -0.84, 0.36], [-0.98, 0.12, -1.42, 0.06], [-1.0, -0.16, -0.86, -0.4], [-0.8, -0.92, -0.24, -0.82], [0.2, -1.06, 0.5, -0.84], [1.04, -0.6, 1.0, 0]], C.rim);
      disc(ctx, r * 0.02, 0, r * 0.74, r * 0.64, C.body, 0);
      disc(ctx, r * 0.1, -r * 0.48, r * 0.24, r * 0.13, C.hi, 0, -0.35);
      eyes(ctx, r, 0.46, 0.32, 0.34, C.eye);
    },
  };

  // ---------- Goblins ----------
  function goblinBase(ctx, r, C) {
    disc(ctx, -r * 0.18, 0, r * 0.62, r * 0.84, C.cloth); // Rumpf
    if (C.pad) for (const s of [-1, 1]) { disc(ctx, r * 0.02, s * r * 0.92, r * 0.36, r * 0.32, C.pad); stroke(ctx, r, [[-0.18, s * 0.92], [0.02, s * 1.12, 0.22, s * 0.96]], A().outline, 1.2); }
  }
  function goblinHead(ctx, r, C) {
    mirror(ctx, r, [[0.5, 0.34], [0.36, 0.98, -0.42, 1.62], [-0.2, 0.8, 0.0, 0.3]], C.ear); // große Ohren schräg nach hinten
    mirror(ctx, r, [[0.38, 0.44], [0.2, 0.88, -0.2, 1.28], [-0.04, 0.72, 0.1, 0.42]], C.skin, 0);
    shape(ctx, r, [[1.06, 0], [0.8, 0.14, 0.72, 0.36], [0.5, 0.56, 0.2, 0.5], [0.2, -0.5], [0.5, -0.56, 0.72, -0.36], [0.8, -0.14, 1.06, 0]], C.skin); // Gesicht mit spitzer Nase
    shape(ctx, r, [[0.38, 0], [0.4, 0.54, -0.06, 0.54], [-0.5, 0.5, -0.8, 0.14], [-1.1, 0.12, -1.42, 0.42], [-1.36, -0.06, -0.84, -0.22], [-0.5, -0.54, -0.06, -0.54], [0.4, -0.54, 0.38, 0]], C.hood); // Kapuze mit geknicktem Zipfel
    shape(ctx, r, [[0.24, 0.1], [0.2, 0.44, -0.08, 0.44], [-0.5, 0.4, -0.86, 0.1], [-0.4, 0.2, 0.24, 0.1]], C.hoodLo, 0); // Schattenseite
    eyes(ctx, r, 0.62, 0.25, 0.26, C.eye);
  }
  const goblin = {
    motion: sway,
    body(ctx, r) {
      const C = A().goblin;
      goblinBase(ctx, r, C);
      limb(ctx, r, [[0, 0.8], [0.62, 0.78]], C.skin, r * 0.24);
      limb(ctx, r, [[0, -0.8], [0.55, -0.78]], C.skin, r * 0.24);
      shape(ctx, r, [[0.72, 0.66], [1.2, 0.56, 1.72, 0.84], [1.24, 0.98, 0.72, 0.92]], C.blade, 2); // krummer Dolch
      limb(ctx, r, [[0.66, 0.64], [0.66, 0.96]], C.wood, 2.4);
      disc(ctx, r * 0.58, r * 0.79, r * 0.17, r * 0.17, C.skin, 1.6);
      disc(ctx, r * 0.6, -r * 0.78, r * 0.17, r * 0.17, C.skin, 1.6);
      goblinHead(ctx, r, C);
    },
  };
  const goblinArcher = {
    motion: sway,
    body(ctx, r) {
      const C = A().goblinArcher;
      shape(ctx, r, [[-0.3, -0.34], [-0.96, -0.86], [-1.12, -0.62], [-0.5, -0.1]], C.wood); // Köcher
      for (const k of [0, 1, 2]) stroke(ctx, r, [[-0.92 - k * 0.05, -0.84 + k * 0.1], [-1.22 - k * 0.04, -1.04 + k * 0.12]], C.fletch, 2);
      goblinBase(ctx, r, C);
      stroke(ctx, r, [[0.8, -0.98], [0.72, 0], [0.8, 0.98]], C.string, 1.2); // Sehne
      stroke(ctx, r, [[0.8, -1.0], [1.5, -0.55, 1.36, 0], [1.5, 0.55, 0.8, 1.0]], A().outline, 7);
      stroke(ctx, r, [[0.8, -1.0], [1.5, -0.55, 1.36, 0], [1.5, 0.55, 0.8, 1.0]], C.wood, 3.2);
      stroke(ctx, r, [[0.72, 0], [1.66, 0]], C.blade, 1.8);
      shape(ctx, r, [[1.9, 0], [1.6, 0.13], [1.6, -0.13]], C.blade, 1.4);
      limb(ctx, r, [[0, -0.7], [0.75, -0.6], [1.3, -0.1]], C.skin, r * 0.2);
      limb(ctx, r, [[0, 0.7], [0.5, 0.62], [0.78, 0.1]], C.skin, r * 0.2);
      goblinHead(ctx, r, C);
    },
  };

  // ---------- Tiere ----------
  const giantRat = moving(7, {
    under(ctx, r, t) {
      const C = A().giantRat, w = Math.sin(t * 7) * r * 0.5;
      ctx.beginPath(); // nackter Schwanz
      ctx.moveTo(-r * 0.9, 0);
      ctx.bezierCurveTo(-r * 1.5, -r * 0.7 - w * 0.4, -r * 1.9, r * 0.8 + w, -r * 2.6, w * 0.7);
      liveStroke(ctx, C.tail, Math.max(1.6, r * 0.12));
      paws(ctx, r, t, 0.55, -0.62, 0.86, 0.14, 0.2, C.ear);
    },
    body(ctx, r) {
      const C = A().giantRat;
      furRing(ctx, r, -0.3, 0.95, 0.68, 11, 1.2, C.body, 0.5, TAU - 0.5); // struppiger Rücken
      stroke(ctx, r, [[-1.0, 0], [-0.2, 0]], C.hi, r * 0.2);
      stroke(ctx, r, [[-0.8, 0.32], [-0.4, 0.36]], C.lo, 1.6);
      stroke(ctx, r, [[-0.8, -0.32], [-0.4, -0.36]], C.lo, 1.6);
      disc(ctx, -r * 0.62, r * 0.26, r * 0.13, r * 0.13, C.boil, 1.2); // Pestbeulen
      disc(ctx, -r * 0.36, r * 0.38, r * 0.09, r * 0.09, C.boil, 1);
      for (const s of [-1, 1]) { disc(ctx, r * 0.42, s * r * 0.62, r * 0.3, r * 0.3, C.body); disc(ctx, r * 0.45, s * r * 0.64, r * 0.18, r * 0.18, C.ear, 0); }
      shape(ctx, r, [[1.72, 0], [1.24, 0.16, 0.86, 0.42], [0.5, 0.5, 0.26, 0.24], [0.26, -0.24], [0.5, -0.5, 0.86, -0.42], [1.24, -0.16, 1.72, 0]], C.body);
      stroke(ctx, r, [[0.5, 0], [1.15, 0]], C.hi, r * 0.14);
      shape(ctx, r, [[1.82, 0.07], [1.5, 0.14], [1.5, -0.14], [1.82, -0.07]], C.tooth, 1);
      disc(ctx, r * 1.56, 0, r * 0.11, r * 0.11, C.ear, 1);
      eyes(ctx, r, 1.02, 0.28, 0.24, C.eye);
    },
  });
  const shadowWolf = moving(7, {
    under(ctx, r, t) {
      const C = A().shadowWolf;
      brush(ctx, r, t, C.body);
      legs(ctx, r, t, 0.5, -0.8, C.hi);
    },
    body(ctx, r) {
      const C = A().shadowWolf;
      furRing(ctx, r, -0.4, 0.86, 0.62, 9, 1.24, C.lo, 0.5, TAU - 0.5);
      furRing(ctx, r, 0.0, 0.72, 0.74, 9, 1.28, C.body, 0.75, TAU - 0.75); // Mähne
      shape(ctx, r, [[0.1, 0], [-0.3, 0.2], [-0.95, 0], [-0.3, -0.2]], C.hi, 0);
      mirror(ctx, r, [[0.92, 0.4], [0.3, 0.98], [0.42, 0.24]], C.body);
      mirror(ctx, r, [[0.76, 0.46], [0.42, 0.78], [0.52, 0.34]], C.lo, 0);
      shape(ctx, r, [[1.82, 0], [1.62, 0.15, 1.2, 0.2], [1.02, 0.54, 0.62, 0.5], [0.3, 0.3, 0.3, 0], [0.3, -0.3, 0.62, -0.5], [1.02, -0.54, 1.2, -0.2], [1.62, -0.15, 1.82, 0]], C.body);
      shape(ctx, r, [[1.3, 0], [0.8, 0.14], [0.36, 0], [0.8, -0.14]], C.hi, 0);
      disc(ctx, r * 1.68, 0, r * 0.1, r * 0.1, A().outline, 0);
      eyes(ctx, r, 1.0, 0.28, 0.24, C.eye);
    },
  });
  const poisonSpider = moving(14, {
    under(ctx, r, t) {
      const C = A().poisonSpider;
      for (let part = 0; part < 2; part++) { // acht geknickte Beine, danach die grünen Spitzen
        ctx.beginPath();
        for (let side = -1; side <= 1; side += 2) {
          for (let k = 0; k < 4; k++) {
            const w = Math.sin(t * 14 + k * 1.3 + (side > 0 ? 1.5 : 0)) * 0.14;
            const a = side * (0.62 + k * 0.52 + w);
            const kx = r * 0.2 + Math.cos(a) * r * 1.05, ky = Math.sin(a) * r * 1.12;
            const ex = kx + Math.cos(a * 0.78) * r * 0.72, ey = ky + Math.sin(a) * r * 0.5;
            if (!part) { ctx.moveTo(r * 0.25, side * r * 0.2); ctx.lineTo(kx, ky); ctx.lineTo(ex, ey); }
            else { ctx.moveTo(kx + (ex - kx) * 0.55, ky + (ey - ky) * 0.55); ctx.lineTo(ex, ey); }
          }
        }
        if (!part) liveStroke(ctx, C.leg, Math.max(2.4, r * 0.19));
        else { ctx.lineWidth = Math.max(1.8, r * 0.14); ctx.strokeStyle = C.tip; ctx.stroke(); }
      }
    },
    body(ctx, r) {
      const C = A().poisonSpider;
      disc(ctx, -r * 0.72, 0, r * 0.84, r * 0.76, C.body);
      disc(ctx, -r * 0.6, -r * 0.24, r * 0.4, r * 0.22, C.leg, 0, -0.2);
      shape(ctx, r, [[-0.14, 0], [-0.44, 0.12], [-0.5, 0.4], [-0.74, 0.18], [-0.98, 0.42], [-0.98, 0.12], [-1.4, 0], [-0.98, -0.12], [-0.98, -0.42], [-0.74, -0.18], [-0.5, -0.4], [-0.44, -0.12]], C.mark, 0); // Giftzeichnung
      mirror(ctx, r, [[0.78, 0.1], [1.1, 0.34, 1.26, 0.1], [1.02, 0.12, 0.84, 0.3]], C.fang, 1.4);
      disc(ctx, r * 0.45, 0, r * 0.5, r * 0.46, C.body);
      stroke(ctx, r, [[0.1, 0], [0.5, 0]], C.leg, 2.4);
      eyes(ctx, r, 0.7, 0.24, 0.26, C.eye);
      for (const s of [-1, 1]) disc(ctx, r * 0.84, s * r * 0.06, r * 0.05, r * 0.05, C.eye, 0);
    },
  });

  // ---------- Flieger: schlagende Flügel live ----------
  function wings(ctx, r, flap, C, reach) {
    for (let s = -1; s <= 1; s += 2) {
      const f = s * reach * r;
      ctx.beginPath();
      ctx.moveTo(r * 0.25, s * r * 0.25);
      ctx.quadraticCurveTo(r * 0.5, f * 0.55 * flap, r * 0.2, f * flap);
      ctx.quadraticCurveTo(-r * 0.1, f * 0.78 * flap, -r * 0.46, f * 0.86 * flap);
      ctx.quadraticCurveTo(-r * 0.4, f * 0.6 * flap, -r * 0.86, f * 0.52 * flap);
      ctx.quadraticCurveTo(-r * 0.6, f * 0.34 * flap, -r * 0.5, s * r * 0.2);
      ctx.closePath();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4.4;
      ctx.strokeStyle = A().outline;
      ctx.stroke();
      ctx.fillStyle = C.wing;
      ctx.fill();
      ctx.beginPath(); // Flügelknochen
      ctx.moveTo(r * 0.2, s * r * 0.3);
      ctx.lineTo(r * 0.18, f * 0.94 * flap);
      ctx.moveTo(r * 0.2, f * 0.4 * flap);
      ctx.lineTo(-r * 0.44, f * 0.8 * flap);
      ctx.moveTo(r * 0.15, f * 0.28 * flap);
      ctx.lineTo(-r * 0.78, f * 0.5 * flap);
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = C.bone;
      ctx.stroke();
    }
  }
  const bloodBat = moving(16, {
    under(ctx, r, t) {
      wings(ctx, r, 0.72 + 0.28 * Math.sin(t * 16), A().bloodBat, 2.35);
    },
    body(ctx, r) {
      const C = A().bloodBat;
      furRing(ctx, r, -0.2, 0.62, 0.46, 9, 1.25, C.lo, 0.4, TAU - 0.4);
      mirror(ctx, r, [[0.62, 0.36], [0.02, 0.8], [0.12, 0.16]], C.ear);
      shape(ctx, r, [[0.98, 0], [0.92, 0.42, 0.46, 0.46], [0.02, 0.42, -0.02, 0], [0.02, -0.42, 0.46, -0.46], [0.92, -0.42, 0.98, 0]], C.body);
      mirror(ctx, r, [[0.86, 0.1], [1.22, 0.16], [0.9, 0.26]], C.fang, 1);
      eyes(ctx, r, 0.62, 0.24, 0.26, C.eye);
    },
  });
  // Federflügel: Sichel mit fünf Federfingern, Spitzen nach vorn gezogen (live, ein Pfad je Seite)
  function featherWings(ctx, r, flap, C) {
    for (let s = -1; s <= 1; s += 2) {
      const y = s * r * flap;
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, s * r * 0.2);
      ctx.quadraticCurveTo(r * 0.1, y * 1.2, r * 0.7, y * 1.62);
      ctx.lineTo(r * 1.3, y * 1.5); // vorderste Feder
      ctx.lineTo(r * 0.92, y * 1.86);
      ctx.lineTo(r * 0.94, y * 2.1);
      ctx.lineTo(r * 0.42, y * 2.02);
      ctx.lineTo(r * 0.28, y * 2.28);
      ctx.lineTo(-r * 0.08, y * 1.9);
      ctx.lineTo(-r * 0.4, y * 2.02);
      ctx.lineTo(-r * 0.44, y * 1.5);
      ctx.lineTo(-r * 0.86, y * 1.46);
      ctx.lineTo(-r * 0.6, y * 0.9);
      ctx.lineTo(-r * 0.7, s * r * 0.2);
      ctx.closePath();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4.4;
      ctx.strokeStyle = A().outline;
      ctx.stroke();
      ctx.fillStyle = C.wing;
      ctx.fill();
      ctx.beginPath(); // Federkiele
      ctx.moveTo(-r * 0.3, y * 0.5);
      ctx.quadraticCurveTo(r * 0.0, y * 1.36, r * 0.74, y * 1.78);
      ctx.moveTo(-r * 0.2, y * 0.9);
      ctx.lineTo(r * 0.2, y * 1.98);
      ctx.moveTo(-r * 0.36, y * 0.8);
      ctx.lineTo(-r * 0.32, y * 1.76);
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = C.bone;
      ctx.stroke();
    }
  }
  const harpy = moving(10, {
    under(ctx, r, t) {
      featherWings(ctx, r, 0.88 + 0.12 * Math.sin(t * 10), A().harpy);
    },
    body(ctx, r) {
      const C = A().harpy;
      shape(ctx, r, [[-0.4, 0.3], [-1.4, 0.42], [-1.1, 0.12], [-1.62, 0], [-1.1, -0.12], [-1.4, -0.42], [-0.4, -0.3]], C.lo); // Schwanzfedern
      disc(ctx, -r * 0.2, 0, r * 0.6, r * 0.5, C.body);
      for (const s of [-1, 1]) for (const k of [-1, 0, 1]) limb(ctx, r, [[0.5, s * 0.44], [0.86, s * 0.46], [1.24, s * (0.46 + k * 0.19)]], C.claw, 2); // Krallen vorn
      furRing(ctx, r, 0.18, 0.52, 0.5, 9, 1.32, C.body, 0.7, TAU - 0.7); // Federhaube
      shape(ctx, r, [[0.96, 0], [0.8, 0.3, 0.5, 0.38], [0.22, 0.3, 0.2, 0], [0.22, -0.3, 0.5, -0.38], [0.8, -0.3, 0.96, 0]], C.face, 1.8); // helles Gesicht
      shape(ctx, r, [[0.62, 0], [0.3, 0.2], [-0.3, 0], [0.3, -0.2]], C.wing, 0);
      eyes(ctx, r, 0.66, 0.2, 0.22, C.eye);
    },
  });

  // ---------- Große Humanoide ----------
  const orcBrute = {
    motion: sway,
    body(ctx, r) {
      const C = A().orcBrute;
      disc(ctx, -r * 0.2, 0, r * 0.7, r * 0.86, C.cloth);
      limb(ctx, r, [[0.05, 0.86], [0.7, 0.78]], C.skin, r * 0.34);
      limb(ctx, r, [[0.05, -0.86], [0.66, -0.74]], C.skin, r * 0.34);
      limb(ctx, r, [[0.4, 0.78], [1.56, 0.6]], C.wood, 3.6); // Axt
      shape(ctx, r, [[1.2, 0.56], [1.1, 0.1, 1.42, -0.12], [1.84, 0.12, 1.9, 0.58], [1.62, 0.44, 1.52, 0.66]], C.steel);
      stroke(ctx, r, [[1.42, -0.04], [1.78, 0.18, 1.84, 0.5]], C.trim, 1.8);
      disc(ctx, r * 0.72, r * 0.76, r * 0.21, r * 0.21, C.skin, 2);
      disc(ctx, r * 0.72, -r * 0.72, r * 0.21, r * 0.21, C.skin, 2);
      mirror(ctx, r, [[0.34, 0.52], [0.42, 1.04, -0.08, 1.16], [-0.56, 1.1, -0.5, 0.56]], C.pad); // Schulterplatten mit Dornen
      mirror(ctx, r, [[0.1, 1.06], [0.02, 1.5], [-0.18, 1.08]], C.trim, 1.8);
      mirror(ctx, r, [[-0.26, 1.02], [-0.52, 1.36], [-0.46, 0.92]], C.trim, 1.8);
      furRing(ctx, r, -0.32, 0.46, 0.4, 7, 1.4, C.mane, 0.9, TAU - 0.9);
      mirror(ctx, r, [[0.36, 0.38], [0.1, 0.72], [0.06, 0.34]], C.skin, 2);
      shape(ctx, r, [[0.72, 0], [0.74, 0.42, 0.32, 0.46], [-0.12, 0.44, -0.16, 0], [-0.12, -0.44, 0.32, -0.46], [0.74, -0.42, 0.72, 0]], C.skin);
      stroke(ctx, r, [[0.14, 0.24], [0.3, 0, 0.14, -0.24]], C.skinLo, 1.8);
      mirror(ctx, r, [[0.62, 0.12], [1.0, 0.2], [0.62, 0.32]], C.tusk, 1.4); // Hauer
      eyes(ctx, r, 0.46, 0.22, 0.2, C.eye);
    },
  };
  const zombie = {
    motion(ctx, r, t) { // schlurft
      ctx.rotate(Math.sin(t * 4) * 0.1);
    },
    body(ctx, r) {
      const C = A().zombie;
      limb(ctx, r, [[0, 0.7], [0.7, 0.84], [1.24, 0.6]], C.skin, r * 0.24); // ungleich ausgestreckte Arme
      limb(ctx, r, [[0, -0.7], [0.6, -0.8], [0.92, -0.56]], C.skin, r * 0.24);
      for (const [x, y] of [[1.24, 0.6], [0.92, -0.56]]) {
        for (const k of [-1, 0, 1]) limb(ctx, r, [[x, y], [x + 0.32, y + k * 0.17]], C.skin, 2);
        disc(ctx, x * r, y * r, r * 0.17, r * 0.17, C.skin, 1.6);
      }
      furRing(ctx, r, -0.24, 0.84, 0.9, 10, 1.22, C.cloth, 0.62, TAU - 0.62); // zerfetzter Umhang
      stroke(ctx, r, [[-0.9, 0.3], [-0.4, 0.42]], C.clothLo, 2.4);
      stroke(ctx, r, [[-0.96, -0.2], [-0.42, -0.3]], C.clothLo, 2.4);
      shape(ctx, r, [[0.7, 0], [0.72, 0.4, 0.3, 0.44], [-0.2, 0.42, -0.22, 0], [-0.2, -0.42, 0.3, -0.44], [0.72, -0.4, 0.7, 0]], C.skin);
      disc(ctx, r * 0.02, r * 0.18, r * 0.12, r * 0.08, C.wound, 0, 0.5); // offene Wunde
      stroke(ctx, r, [[-0.1, -0.24], [0.12, -0.16]], C.skinLo, 1.6);
      eyes(ctx, r, 0.44, 0.22, 0.22, C.eye);
    },
  };
  const deathKnight = {
    motion: sway,
    body(ctx, r) {
      const C = A().deathKnight;
      shape(ctx, r, [[0, 0.8], [-0.9, 1.0], [-1.5, 0.78], [-1.3, 0.42], [-1.72, 0.2], [-1.36, 0], [-1.7, -0.26], [-1.3, -0.46], [-1.48, -0.8], [-0.9, -1.0], [0, -0.8]], C.cape); // zerfetzter Umhang
      stroke(ctx, r, [[-0.5, 0.4], [-1.2, 0.5]], C.capeLo, 2.4);
      stroke(ctx, r, [[-0.5, -0.4], [-1.2, -0.52]], C.capeLo, 2.4);
      disc(ctx, 0, 0, r * 0.62, r * 0.84, C.steelLo);
      limb(ctx, r, [[0.1, 0.8], [0.72, 0.44]], C.steelLo, r * 0.28);
      limb(ctx, r, [[0.1, -0.8], [0.62, 0.1]], C.steelLo, r * 0.28);
      shape(ctx, r, [[0.7, 0.1], [1.72, 0.08], [2.04, 0.26], [1.72, 0.44], [0.7, 0.42]], C.blade); // Großschwert mit Rune
      stroke(ctx, r, [[0.94, 0.26], [1.66, 0.26]], C.rune, 2.2);
      limb(ctx, r, [[0.74, -0.12], [0.74, 0.64]], C.trim, 3);
      disc(ctx, r * 0.6, r * 0.27, r * 0.17, r * 0.17, C.steel, 1.8);
      mirror(ctx, r, [[0.36, 0.5], [0.44, 1.02, -0.06, 1.12], [-0.54, 1.06, -0.46, 0.5]], C.steel); // Schulterplatten
      mirror(ctx, r, [[0.08, 1.04], [0.06, 1.46], [-0.2, 1.06]], C.trim, 1.8);
      stroke(ctx, r, [[0.32, 0.56], [0.36, 0.98, -0.04, 1.04]], C.trim, 1.6);
      stroke(ctx, r, [[0.32, -0.56], [0.36, -0.98, -0.04, -1.04]], C.trim, 1.6);
      mirror(ctx, r, [[-0.04, 0.34], [0.1, 1.12, 1.3, 0.92], [0.62, 0.86, 0.42, 0.24]], C.horn, 2.2); // Hörner seitlich nach vorn
      shape(ctx, r, [[0.72, 0], [0.62, 0.4, 0.16, 0.46], [-0.36, 0.4, -0.38, 0], [-0.36, -0.4, 0.16, -0.46], [0.62, -0.4, 0.72, 0]], C.steel);
      shape(ctx, r, [[0.78, 0], [0.2, 0.1], [-0.38, 0], [0.2, -0.1]], C.trim, 0); // Kamm
      eyes(ctx, r, 0.5, 0.2, 0.22, C.eye);
    },
  };

  // Minotaurus (Vorlage 3 Bestien): massiger Rücken, ausladende Hörner, große Doppelaxt vorn in beiden Fäusten.
  // Gegen den Bestienzähmer: deutlich größer, dunkles Fell ohne hellen Kragen, keine Klauen. Trefferfläche bleibt der Radius.
  const minotaur = {
    motion(ctx, r, t) { // schwerer, langsamer Gang
      ctx.rotate(Math.sin(t * 5) * 0.05);
    },
    body(ctx, r) {
      const C = A().minotaur;
      furRing(ctx, r, -0.26, 0.9, 1.14, 12, 1.13, C.fur, 0.85, TAU - 0.85); // breiter Rücken mit zottigem Rand
      for (const s of [-1, 1]) stroke(ctx, r, [[-0.24, s * 0.24], [-0.66, s * 0.52, -0.92, s * 0.36]], C.furLo, 2.6); // Fellsträhnen
      stroke(ctx, r, [[-0.34, 0], [-0.96, 0]], C.furLo, 2.6);
      for (const s of [-1, 1]) disc(ctx, r * 0.02, s * r * 0.84, r * 0.36, r * 0.33, C.arm, 2.2); // mächtige Schultern
      for (const s of [-1, 1]) {
        limb(ctx, r, [[0.06, s * 0.9], [0.62, s * 1.04], [1.16, s * 0.26]], C.arm, r * 0.36); // Arme nach vorn zur Axt
        stroke(ctx, r, [[0.3, s * 0.94], [0.6, s * 0.96]], C.armLo, 2.2); // Muskelfurche
        stroke(ctx, r, [[0.7, s * 0.9], [0.8, s * 0.72]], C.band, 2.4); // eisernes Armband
      }
      limb(ctx, r, [[0.86, 0], [2.14, 0]], C.wood, 4.2); // Stiel
      mirror(ctx, r, [[1.68, 0.1], [1.54, 0.4, 1.42, 0.8], [1.84, 0.66, 2.26, 0.8], [2.1, 0.42, 2.02, 0.1]], C.steel); // Doppelblatt ragt über den Körperumriss
      for (const s of [-1, 1]) stroke(ctx, r, [[1.48, s * 0.74], [1.86, s * 0.62, 2.18, s * 0.76]], C.steelHi, 1.8); // Schneiden
      shape(ctx, r, [[1.62, 0.15], [2.06, 0.15], [2.06, -0.15], [1.62, -0.15]], C.steelLo); // Mittelstück
      shape(ctx, r, [[2.06, 0.08], [2.34, 0], [2.06, -0.08]], C.steel, 1.6); // Dorn vorn
      for (const s of [-1, 1]) disc(ctx, r * 1.2, s * r * 0.17, r * 0.2, r * 0.18, C.arm, 2); // Fäuste am Stiel
      furRing(ctx, r, 0.16, 0.42, 0.5, 8, 1.18, C.mane, 1.1, TAU - 1.1); // dunkle Mähne hinter dem Kopf
      mirror(ctx, r, [[0.42, 0.24], [-0.02, 0.56, -0.1, 1.08], [-0.1, 1.54, 0.46, 1.58], [0.2, 1.34, 0.2, 1.02], [0.24, 0.7, 0.36, 0.44]], C.horn); // ausladende Hörner über den Schultern
      for (const s of [-1, 1]) stroke(ctx, r, [[0.3, s * 0.42], [0.08, s * 0.68, 0.06, s * 0.98]], C.hornLo, 2.6);
      shape(ctx, r, [[0.82, 0], [0.86, 0.3, 0.64, 0.38], [0.3, 0.46, 0.1, 0.3], [0.02, 0, 0.1, -0.3], [0.3, -0.46, 0.64, -0.38], [0.86, -0.3, 0.82, 0]], C.fur); // Stierkopf
      shape(ctx, r, [[0.12, 0.22], [0.46, 0.17], [0.36, 0.06], [0.56, 0], [0.36, -0.06], [0.46, -0.17], [0.12, -0.22]], C.furLo, 0); // Stirnlocke
      disc(ctx, r * 0.76, 0, r * 0.15, r * 0.25, C.muzzle, 1.8); // Maul
      for (const s of [-1, 1]) disc(ctx, r * 0.83, s * r * 0.1, r * 0.04, r * 0.05, C.nostril, 0);
      limb(ctx, r, [[0.86, 0.12], [1.02, 0, 0.86, -0.12]], C.ring, 1.6); // Nasenring
      eyes(ctx, r, 0.52, 0.22, 0.2, C.eye);
    },
  };

  // ---------- Vulkan ----------
  const fireImp = moving(7, {
    under(ctx, r, t) { // Flammenschweif, ruhig lodernd (kein schneller Takt: der gehört der Warnung)
      const C = A().fireImp, w = Math.sin(t * 7) * r * 0.16;
      for (let k = 0; k < 2; k++) {
        const s = k ? 0.6 : 1;
        ctx.beginPath();
        ctx.moveTo(-r * 0.3, -r * 0.55 * s);
        ctx.quadraticCurveTo(-r * 0.9 * s, -r * 0.8 * s, -r * 1.35 * s, -r * 0.42 * s + w);
        ctx.quadraticCurveTo(-r * 1.1 * s, -r * 0.2 * s, -r * 2.35 * s, w * 1.6);
        ctx.quadraticCurveTo(-r * 1.15 * s, r * 0.25 * s, -r * 1.4 * s, r * 0.5 * s + w);
        ctx.quadraticCurveTo(-r * 0.9 * s, r * 0.75 * s, -r * 0.3, r * 0.55 * s);
        ctx.closePath();
        if (!k) { ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = A().outline; ctx.stroke(); }
        ctx.fillStyle = k ? C.flameHi : C.flame;
        ctx.fill();
      }
      paws(ctx, r, t, 0.34, -0.5, 0.84, 0.16, 0.24, C.claw);
    },
    body(ctx, r) {
      const C = A().fireImp;
      disc(ctx, -r * 0.18, 0, r * 0.72, r * 0.7, C.lo);
      disc(ctx, r * 0.18, 0, r * 0.68, r * 0.64, C.body);
      mirror(ctx, r, [[0.1, 0.44], [0.06, 1.12, 1.16, 0.98], [0.62, 0.84, 0.46, 0.34]], C.horn, 2);
      shape(ctx, r, [[0.66, 0], [0.3, 0.14], [-0.3, 0], [0.3, -0.14]], C.lo, 0);
      eyes(ctx, r, 0.48, 0.26, 0.28, C.eye);
    },
  });
  const fireDemon = moving(5, {
    under(ctx, r, t) {
      wings(ctx, r, 0.86 + 0.14 * Math.sin(t * 5), A().fireDemon, 1.95);
    },
    body(ctx, r) {
      const C = A().fireDemon;
      disc(ctx, -r * 0.2, 0, r * 0.74, r * 0.78, C.lo);
      for (const s of [-1, 1]) { // schwere Klauenarme mit Glutrissen
        limb(ctx, r, [[0, s * 0.78], [0.62, s * 0.92], [1.0, s * 0.62]], C.body, r * 0.36);
        stroke(ctx, r, [[0.3, s * 0.84], [0.52, s * 0.96], [0.72, s * 0.8]], C.glow, 2);
        for (const k of [-1, 0, 1]) shape(ctx, r, [[1.0, s * (0.62 + k * 0.16) - 0.07], [1.42, s * (0.52 + k * 0.2)], [1.0, s * (0.62 + k * 0.16) + 0.07]], C.hi, 1.4);
      }
      furRing(ctx, r, -0.1, 0.7, 0.84, 8, 1.2, C.body, 0.7, TAU - 0.7);
      stroke(ctx, r, [[-0.66, 0.3], [-0.36, 0.44], [-0.2, 0.26]], C.glow, 2);
      stroke(ctx, r, [[-0.66, -0.3], [-0.36, -0.44], [-0.2, -0.26]], C.glow, 2);
      mirror(ctx, r, [[0.06, 0.3], [-0.16, 0.98, 0.94, 0.86], [0.46, 0.7, 0.34, 0.24]], C.horn, 2.2);
      shape(ctx, r, [[0.94, 0], [0.72, 0.34, 0.36, 0.4], [-0.1, 0.34, -0.12, 0], [-0.1, -0.34, 0.36, -0.4], [0.72, -0.34, 0.94, 0]], C.body);
      shape(ctx, r, [[0.7, 0], [0.3, 0.1], [-0.1, 0], [0.3, -0.1]], C.hi, 0);
      eyes(ctx, r, 0.58, 0.2, 0.22, C.eye);
    },
  });
  const hellhound = moving(7, {
    under(ctx, r, t) {
      const C = A().hellhound;
      brush(ctx, r, t, C.lo);
      legs(ctx, r, t, 0.5, -0.8, C.hi);
    },
    body(ctx, r) {
      const C = A().hellhound;
      furRing(ctx, r, -0.5, 0.86, 0.68, 7, 1.26, C.lo, 0.5, TAU - 0.5);
      furRing(ctx, r, -0.18, 0.62, 0.74, 7, 1.28, C.body, 0.9, TAU - 0.9);
      for (const p of [[[-1.12, 0.1], [-0.92, 0.3], [-0.98, 0.46]], [[-0.8, -0.12], [-0.62, -0.34], [-0.74, -0.52], [-0.5, -0.6]], [[-0.62, 0.16], [-0.4, 0.3], [-0.44, 0.52], [-0.2, 0.6]], [[-0.3, -0.1], [-0.08, -0.26], [-0.14, -0.48]], [[-0.62, 0.02], [-0.3, 0.06], [-0.1, 0.2]]]) stroke(ctx, r, p, C.glow, 2.2); // unregelmäßige Glutrisse
      limb(ctx, r, [[0, 0], [0.7, 0]], C.body, r * 0.5); // Hals
      mirror(ctx, r, [[1.12, 0.36], [0.44, 1.0], [0.62, 0.2]], C.body); // Ohren
      mirror(ctx, r, [[0.98, 0.42], [0.62, 0.76], [0.74, 0.32]], C.glow, 0);
      shape(ctx, r, [[2.02, 0.12], [1.72, 0.22, 1.4, 0.24], [1.24, 0.54, 0.86, 0.48], [0.56, 0.3, 0.56, 0], [0.56, -0.3, 0.86, -0.48], [1.24, -0.54, 1.4, -0.24], [1.72, -0.22, 2.02, -0.12]], C.hi);
      stroke(ctx, r, [[1.92, 0.12], [1.7, 0], [1.92, -0.12]], C.glow, 2.2); // glühendes Maul
      stroke(ctx, r, [[1.34, 0], [0.8, 0]], C.lo, 2);
      eyes(ctx, r, 1.18, 0.26, 0.26, C.eye);
    },
  });
  function robe(ctx, r, C, spikes) { // Umhang mit zerfranstem Saum nach hinten
    furRing(ctx, r, -0.28, 0.96, 0.9, spikes, 1.2, C.robe, 0.7, TAU - 0.7);
    stroke(ctx, r, [[-0.3, 0.36], [-1.0, 0.44]], C.robeLo, 2.4);
    stroke(ctx, r, [[-0.4, 0], [-1.12, 0]], C.robeLo, 2.4);
    stroke(ctx, r, [[-0.3, -0.36], [-1.0, -0.44]], C.robeLo, 2.4);
  }
  function hood(ctx, r, C) { // Spitzkapuze mit dunkler Öffnung nach vorn
    shape(ctx, r, [[0.66, 0], [0.62, 0.46, 0.16, 0.5], [-0.34, 0.44, -0.92, 0], [-0.34, -0.44, 0.16, -0.5], [0.62, -0.46, 0.66, 0]], C.hood);
    shape(ctx, r, [[0.62, 0], [0.56, 0.3, 0.24, 0.3], [0.02, 0.16, 0.02, 0], [0.02, -0.16, 0.24, -0.3], [0.56, -0.3, 0.62, 0]], A().outline, 0);
    stroke(ctx, r, [[0.22, 0.4], [0.62, 0.36, 0.64, 0], [0.62, -0.36, 0.22, -0.4]], C.trim, 1.8);
    eyes(ctx, r, 0.38, 0.17, 0.22, C.eye);
  }
  function orbLive(ctx, x, y, s, t, hi) { // ruhiges Leuchten der Stabkugel
    ctx.beginPath();
    ctx.arc(x, y, s * (0.5 + 0.08 * Math.sin(t * 3)), 0, TAU);
    ctx.fillStyle = hi;
    ctx.fill();
  }
  const darkMage = {
    motion: sway,
    body(ctx, r) {
      const C = A().darkMage;
      robe(ctx, r, C, 8);
      limb(ctx, r, [[0, 0.7], [0.66, 0.72]], C.robe, r * 0.26);
      limb(ctx, r, [[0, -0.7], [0.6, -0.56]], C.robe, r * 0.26);
      limb(ctx, r, [[-0.2, 0.86], [1.3, 0.64]], C.wood, 3);
      stroke(ctx, r, [[1.3, 0.64], [1.6, 0.36, 1.72, 0.7], [1.66, 1.0, 1.36, 0.92]], A().outline, 7);
      stroke(ctx, r, [[1.3, 0.64], [1.6, 0.36, 1.72, 0.7], [1.66, 1.0, 1.36, 0.92]], C.wood, 3);
      disc(ctx, r * 1.48, r * 0.74, r * 0.18, r * 0.18, C.orb, 1.4);
      shape(ctx, r, [[0.62, -1.0], [1.24, -0.98], [1.24, -0.16], [0.62, -0.18]], C.trim, 2); // aufgeschlagenes Buch
      shape(ctx, r, [[0.7, -0.92], [1.16, -0.9], [1.16, -0.62], [0.7, -0.62]], C.page, 0);
      shape(ctx, r, [[0.7, -0.54], [1.16, -0.54], [1.16, -0.24], [0.7, -0.26]], C.page, 0);
      stroke(ctx, r, [[0.66, -0.58], [1.2, -0.58]], A().outline, 1.6);
      disc(ctx, r * 0.62, r * 0.73, r * 0.14, r * 0.14, C.trim, 1.6);
      hood(ctx, r, C);
    },
    over(ctx, r, t) {
      const C = A().darkMage;
      orbLive(ctx, r * 1.48, r * 0.74, r * 0.18, t, C.orbHi);
    },
  };
  // ---------- Skelette ----------
  function ribs(ctx, r, C) {
    disc(ctx, -r * 0.16, 0, r * 0.5, r * 0.62, C.boneLo);
    for (const x of [-0.42, -0.2, 0.02]) stroke(ctx, r, [[x, -0.46], [x + 0.1, 0, x, 0.46]], C.bone, r * 0.12);
    stroke(ctx, r, [[-0.6, 0], [0.2, 0]], C.bone, r * 0.12);
  }
  function skull(ctx, r, C, x) {
    shape(ctx, r, [[x + 0.5, 0.16], [x + 0.34, 0.24], [x + 0.2, 0.42, x - 0.08, 0.42], [x - 0.42, 0.36, x - 0.42, 0], [x - 0.42, -0.36, x - 0.08, -0.42], [x + 0.2, -0.42, x + 0.34, -0.24], [x + 0.5, -0.16]], C.bone);
  }
  const skeletonWarrior = {
    motion: sway,
    body(ctx, r) {
      const C = A().skeletonWarrior;
      for (const x of [-1.02, -0.8, -0.58, -0.36]) limb(ctx, r, [[x + 0.1, -0.5], [x - 0.12, 0, x + 0.1, 0.5]], C.bone, r * 0.11); // Rippen und Wirbelsäule
      limb(ctx, r, [[-1.24, 0], [0, 0]], C.bone, r * 0.13);
      limb(ctx, r, [[0, 0.78], [0.66, 0.78]], C.bone, r * 0.15);
      limb(ctx, r, [[0, -0.78], [0.62, -0.74]], C.bone, r * 0.15);
      shape(ctx, r, [[0.86, 0.66], [1.76, 0.62], [2.08, 0.78], [1.76, 0.94], [0.86, 0.9]], C.blade, 2.2); // breites Schwert
      stroke(ctx, r, [[0.98, 0.78], [1.72, 0.78]], C.steel, 1.6);
      limb(ctx, r, [[0.84, 0.52], [0.84, 1.04]], C.trim, 2.8);
      disc(ctx, r * 0.68, r * 0.78, r * 0.16, r * 0.16, C.bone, 1.6);
      disc(ctx, r * 0.66, -r * 0.74, r * 0.16, r * 0.16, C.bone, 1.6);
      for (const s of [-1, 1]) { disc(ctx, 0, s * r * 0.78, r * 0.36, r * 0.32, C.steel); stroke(ctx, r, [[-0.2, s * 0.9], [0.04, s * 1.02, 0.22, s * 0.86]], C.trim, 1.6); }
      skull(ctx, r, C, 0.44);
      shape(ctx, r, [[0.38, 0], [0.36, 0.48, 0, 0.5], [-0.44, 0.42, -0.44, 0], [-0.44, -0.42, 0, -0.5], [0.36, -0.48, 0.38, 0]], C.steel); // Helm mit Kamm
      shape(ctx, r, [[0.56, 0], [0.1, 0.12], [-0.6, 0], [0.1, -0.12]], C.trim, 1.6);
      eyes(ctx, r, 0.6, 0.24, 0.22, C.eye);
    },
  };

  // ---------- Eisreich ----------
  const skeletonArcher = {
    motion: sway,
    body(ctx, r) {
      const C = A().skeletonArcher;
      shape(ctx, r, [[-0.3, -0.36], [-0.94, -0.9], [-1.14, -0.64], [-0.5, -0.12]], C.wood);
      for (const k of [0, 1, 2]) stroke(ctx, r, [[-0.94 - k * 0.05, -0.88 + k * 0.11], [-1.3 - k * 0.04, -1.12 + k * 0.13]], C.fletch, 2.6);
      ribs(ctx, r, C);
      stroke(ctx, r, [[1.12, -1.12], [0.92, 0], [1.12, 1.12]], A().outline, 3);
      stroke(ctx, r, [[1.12, -1.12], [0.92, 0], [1.12, 1.12]], C.string, 1.4); // Sehne
      stroke(ctx, r, [[1.12, -1.14], [1.72, -0.66, 1.6, 0], [1.72, 0.66, 1.12, 1.14]], A().outline, 7.4);
      stroke(ctx, r, [[1.12, -1.14], [1.72, -0.66, 1.6, 0], [1.72, 0.66, 1.12, 1.14]], C.bone, 3.4); // Knochenbogen
      limb(ctx, r, [[0.92, 0], [1.96, 0]], C.wood, 1.8);
      shape(ctx, r, [[2.26, 0], [1.88, 0.16], [1.88, -0.16]], C.blade, 1.4);
      limb(ctx, r, [[0, -0.7], [0.86, -0.62], [1.54, -0.1]], C.bone, r * 0.14);
      limb(ctx, r, [[0, 0.7], [0.6, 0.7], [0.94, 0.08]], C.bone, r * 0.14);
      skull(ctx, r, C, 0.34);
      shape(ctx, r, [[0.42, 0], [0.42, 0.56, -0.04, 0.58], [-0.5, 0.5, -0.96, 0], [-0.5, -0.5, -0.04, -0.58], [0.42, -0.56, 0.42, 0]], C.hood);
      stroke(ctx, r, [[0.24, 0], [-0.7, 0]], C.hoodLo, 2);
      eyes(ctx, r, 0.6, 0.2, 0.2, C.eye);
    },
  };
  const frostWitch = {
    motion: sway,
    body(ctx, r) {
      const C = A().frostWitch;
      robe(ctx, r, C, 7);
      limb(ctx, r, [[0, 0.72], [0.84, 0.86]], C.robe, r * 0.24);
      limb(ctx, r, [[0, -0.72], [0.8, -0.74]], C.robe, r * 0.24);
      disc(ctx, r * 0.88, -r * 0.74, r * 0.14, r * 0.14, C.hair, 1.6);
      limb(ctx, r, [[-0.1, 1.0], [1.3, 0.84]], C.wood, 3);
      shape(ctx, r, [[2.14, 0.74], [1.64, 1.12], [1.2, 0.86], [1.56, 0.44]], C.ice, 2); // großer Stabkristall
      shape(ctx, r, [[2.02, 0.74], [1.58, 0.82], [1.56, 0.54]], C.iceHi, 0);
      disc(ctx, r * 0.88, r * 0.89, r * 0.16, r * 0.16, C.hair, 1.6); // Hand am Stab
      for (const s of [-1, 1]) shape(ctx, r, [[0.6, s * 0.16], [1.3, s * 0.3], [1.06, s * 0.44], [1.22, s * 0.56], [0.5, s * 0.6]], C.hair, 1.8); // helle Haarsträhnen
      for (const k of [-2.3, -1.45, 1.45, 2.3]) shape(ctx, r, [[Math.cos(k - 0.13) * 0.8, Math.sin(k - 0.13) * 0.8], [Math.cos(k) * 1.2, Math.sin(k) * 1.2], [Math.cos(k + 0.13) * 0.8, Math.sin(k + 0.13) * 0.8]], C.ice, 1.4); // Eiszapfen
      // runde Krempe mit drei Rissen
      shape(ctx, r, [[0.86, 0], [0.88, 0.5, 0.5, 0.76], [0.36, 0.58], [0.22, 0.88], [-0.3, 1.0, -0.66, 0.6], [-0.48, 0.5], [-0.84, 0.3], [-0.98, -0.2, -0.7, -0.56], [-0.46, -0.52], [-0.46, -0.78], [0, -1.04, 0.42, -0.8], [0.88, -0.5, 0.86, 0]], C.hat);
      disc(ctx, r * 0.02, 0, r * 0.5, r * 0.5, C.trim, 1.6); // Hutband rundum
      shape(ctx, r, [[0.36, 0], [0.32, 0.34, 0.02, 0.36], [-0.24, 0.32, -0.42, 0.44], [-0.6, 0.62, -0.5, 1.04], [-0.98, 0.7, -0.76, 0.22], [-0.6, -0.12, -0.34, -0.24], [-0.16, -0.36, 0.02, -0.36], [0.32, -0.34, 0.36, 0]], C.hatLo, 2); // Kegel, seitlich abgeknickt
      stroke(ctx, r, [[0.12, -0.14], [-0.3, -0.08, -0.56, 0.3]], C.hat, 2.4);
      eyes(ctx, r, 0.74, 0.17, 0.22, C.eye);
    },
  };
  const iceGolem = {
    motion(ctx, r, t) {
      ctx.rotate(Math.sin(t * 3) * 0.05);
    },
    body(ctx, r) {
      const C = A().iceGolem;
      disc(ctx, -r * 0.2, 0, r * 0.7, r * 0.78, C.lo);
      for (const s of [-1, 1]) { // Fäuste aus Eis
        limb(ctx, r, [[0, s * 0.76], [0.62, s * 0.84]], C.body, r * 0.34);
        shape(ctx, r, [[0.56, s * 0.58], [0.96, s * 0.46], [1.24, s * 0.66], [1.2, s * 1.0], [0.84, s * 1.16], [0.54, s * 0.98]], C.ice);
        shape(ctx, r, [[0.66, s * 0.64], [0.96, s * 0.56], [0.9, s * 0.86]], C.iceHi, 0);
        shape(ctx, r, [[0.9, s * 0.9], [1.16, s * 0.94], [0.84, s * 1.08]], C.iceLo, 0);
      }
      const spike = (x, y, a, l, w) => { // Eiszacke mit heller und dunkler Seite
        const c = Math.cos(a), q = Math.sin(a), px = -q * w, py = c * w;
        shape(ctx, r, [[x + px, y + py], [x + c * l, y + q * l], [x - px, y - py], [x - c * l * 0.35, y - q * l * 0.35]], C.ice, 2);
        shape(ctx, r, [[x + c * l * 0.9, y + q * l * 0.9], [x - px * 0.8, y - py * 0.8], [x - c * l * 0.25, y - q * l * 0.25]], C.iceHi, 0);
      };
      spike(-0.34, 0.74, 2.2, 0.72, 0.3); spike(-0.34, -0.74, -2.2, 0.72, 0.3);
      spike(-0.02, 0.86, 1.75, 0.5, 0.22); spike(-0.02, -0.86, -1.75, 0.5, 0.22);
      shape(ctx, r, [[0.36, 0.5], [-0.2, 0.76], [-0.66, 0.4], [-0.66, -0.4], [-0.2, -0.76], [0.36, -0.5]], C.body);
      spike(-0.56, 0, Math.PI, 0.78, 0.34); spike(-0.36, 0.36, 2.7, 0.52, 0.2); spike(-0.36, -0.36, -2.7, 0.52, 0.2);
      shape(ctx, r, [[0.78, 0], [0.7, 0.3], [0.34, 0.4], [0.02, 0.24], [0.02, -0.24], [0.34, -0.4], [0.7, -0.3]], C.body);
      shape(ctx, r, [[0.6, 0], [0.34, 0.12], [0.06, 0], [0.34, -0.12]], C.ice, 0);
      eyes(ctx, r, 0.54, 0.2, 0.2, C.eye);
    },
  };

  // ---------- Schattenreich ----------
  const necromancer = moving(4, {
    motion: sway,
    under(ctx, r, t) { // matte grüne Seelenflamme am Schädelstab
      const C = A().necromancer, w = Math.sin(t * 4) * r * 0.08;
      ctx.beginPath();
      ctx.moveTo(r * 1.1, r * 0.44);
      ctx.lineTo(r * 1.5, r * 0.12 + w); // drei zackige Zungen
      ctx.lineTo(r * 1.62, r * 0.38);
      ctx.lineTo(r * 2.02, r * 0.3 + w);
      ctx.lineTo(r * 1.86, r * 0.6);
      ctx.lineTo(r * 2.34, r * 0.74 - w);
      ctx.lineTo(r * 1.84, r * 0.86);
      ctx.lineTo(r * 1.96, r * 1.16 - w);
      ctx.lineTo(r * 1.56, r * 1.04);
      ctx.lineTo(r * 1.4, r * 1.3 - w);
      ctx.lineTo(r * 1.12, r * 0.98);
      ctx.closePath();
      ctx.lineWidth = 3.6;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = A().outline;
      ctx.stroke();
      ctx.fillStyle = C.orb;
      ctx.fill();
    },
    body(ctx, r) {
      const C = A().necromancer;
      robe(ctx, r, C, 7);
      limb(ctx, r, [[0, 0.7], [0.68, 0.74]], C.robe, r * 0.26);
      limb(ctx, r, [[0, -0.7], [0.6, -0.62]], C.robe, r * 0.26);
      limb(ctx, r, [[-0.3, 0.84], [1.2, 0.7]], C.wood, 3.2);
      shape(ctx, r, [[1.74, 0.56], [1.76, 0.82], [1.6, 0.86], [1.46, 1.0, 1.26, 0.92], [1.08, 0.72, 1.24, 0.5], [1.44, 0.4, 1.58, 0.52]], C.bone, 1.8); // Schädel am Stab
      disc(ctx, r * 1.5, r * 0.6, r * 0.06, r * 0.07, A().outline, 0);
      disc(ctx, r * 1.52, r * 0.79, r * 0.06, r * 0.07, A().outline, 0);
      disc(ctx, r * 0.66, r * 0.75, r * 0.14, r * 0.14, C.bone, 1.6);
      disc(ctx, r * 0.64, -r * 0.62, r * 0.14, r * 0.14, C.bone, 1.6);
      hood(ctx, r, C);
    },
  });
  const vampire = {
    motion: sway,
    body(ctx, r) {
      const C = A().vampire;
      shape(ctx, r, [[0.1, 0.86], [-0.5, 1.4, -1.24, 1.24], [-1.0, 0.8], [-1.6, 0.5], [-1.16, 0.2], [-1.6, 0], [-1.16, -0.2], [-1.6, -0.5], [-1.0, -0.8], [-1.24, -1.24], [-0.5, -1.4, 0.1, -0.86]], C.lining); // Fledermausumhang
      shape(ctx, r, [[0.06, 0.7], [-0.5, 1.08, -0.98, 0.98], [-0.8, 0.6], [-1.22, 0.36], [-0.9, 0.14], [-1.22, 0], [-0.9, -0.14], [-1.22, -0.36], [-0.8, -0.6], [-0.98, -0.98], [-0.5, -1.08, 0.06, -0.7]], C.cape, 0);
      stroke(ctx, r, [[-0.3, 0.4], [-0.86, 0.62]], C.capeLo, 2.2);
      stroke(ctx, r, [[-0.3, -0.4], [-0.86, -0.62]], C.capeLo, 2.2);
      for (const s of [-1, 1]) { // Klauenhände
        limb(ctx, r, [[0.1, s * 0.6], [0.66, s * 0.72]], C.cape, r * 0.22);
        for (const k of [-1, 0, 1]) limb(ctx, r, [[0.72, s * 0.72], [1.08, s * (0.68 + k * 0.17)]], C.skin, 1.7);
      }
      mirror(ctx, r, [[0.5, 0.14], [0.62, 0.62], [0.16, 1.08], [-0.24, 0.62, -0.3, 0.2]], C.lining); // hoher Kragen
      shape(ctx, r, [[0.96, 0], [0.84, 0.36, 0.46, 0.4], [-0.04, 0.36, -0.06, 0], [-0.04, -0.36, 0.46, -0.4], [0.84, -0.36, 0.96, 0]], C.skin, 2);
      shape(ctx, r, [[0.52, 0], [0.28, 0.12], [0.3, 0.36], [-0.12, 0.42], [-0.56, 0.16], [-0.76, 0], [-0.56, -0.16], [-0.12, -0.42], [0.3, -0.36], [0.28, -0.12]], C.hair, 1.8); // Haar mit spitzem Ansatz
      eyes(ctx, r, 0.62, 0.2, 0.22, C.eye);
    },
  };
  const shadowAssassin = moving(6, {
    motion: sway,
    under(ctx, r, t) { // langer Schal weht nach hinten
      const C = A().shadowAssassin, w = Math.sin(t * 6) * r * 0.3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.34); // breit und ausgefranst
      ctx.quadraticCurveTo(-r * 0.9, -r * 0.7 + w, -r * 1.5, -r * 0.3 + w);
      ctx.lineTo(-r * 2.2, -r * 0.42 + w);
      ctx.lineTo(-r * 1.86, -r * 0.02 + w);
      ctx.lineTo(-r * 2.36, r * 0.2 + w);
      ctx.lineTo(-r * 1.7, r * 0.26 + w);
      ctx.quadraticCurveTo(-r * 0.9, -r * 0.02 + w, -r * 0.2, r * 0.3);
      ctx.closePath();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4.4;
      ctx.strokeStyle = A().outline;
      ctx.stroke();
      ctx.fillStyle = C.scarf;
      ctx.fill();
    },
    body(ctx, r) {
      const C = A().shadowAssassin;
      shape(ctx, r, [[0.4, 0.6], [-0.3, 0.86], [-1.0, 0.44], [-0.8, 0], [-1.0, -0.44], [-0.3, -0.86], [0.4, -0.6]], C.body);
      for (const s of [-1, 1]) {
        limb(ctx, r, [[0, s * 0.76], [0.66, s * 0.86]], C.hi, r * 0.2);
        shape(ctx, r, [[0.76, s * 0.74], [1.72, s * 0.62], [0.8, s * 0.98]], C.blade, 2); // zwei Dolche
        limb(ctx, r, [[0.74, s * 0.68], [0.76, s * 1.02]], C.steel, 2.2);
        disc(ctx, r * 0.64, s * r * 0.86, r * 0.14, r * 0.14, C.hi, 1.6);
        shape(ctx, r, [[0.3, s * 0.52], [0.1, s * 1.06], [-0.4, s * 0.94], [-0.34, s * 0.5]], C.steel, 2);
      }
      disc(ctx, 0, 0, r * 0.56, r * 0.5, C.scarf);
      stroke(ctx, r, [[-0.36, 0.2], [0, 0.4, 0.34, 0.24]], C.scarfLo, 2);
      shape(ctx, r, [[0.72, 0], [0.62, 0.36, 0.2, 0.4], [-0.1, 0.42], [-0.44, 0.3], [-0.34, 0.12], [-0.72, 0], [-0.34, -0.12], [-0.44, -0.3], [-0.1, -0.42], [0.2, -0.4], [0.62, -0.36, 0.72, 0]], C.lo);
      shape(ctx, r, [[0.5, 0], [0.1, 0.12], [-0.5, 0], [0.1, -0.12]], C.hi, 0);
      eyes(ctx, r, 0.46, 0.2, 0.24, C.eye);
    },
  });
  const voidPriest = {
    motion: sway,
    under(ctx, r, t) { // fünf Steinbrocken kreisen um ihn
      const C = A().voidPriest;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = t * 0.8 + k * 1.2566, x = Math.cos(a) * r * 1.5, y = Math.sin(a) * r * 1.5, s = r * (k % 2 ? 0.13 : 0.2), f = k % 2 ? 1 : -1;
        ctx.moveTo(x + s * 1.3, y + s * 0.2 * f);
        ctx.lineTo(x + s * 0.1, y + s * 0.7 * f);
        ctx.lineTo(x - s * 0.9, y + s * 0.5 * f);
        ctx.lineTo(x - s * 0.6, y - s * 0.7 * f);
        ctx.lineTo(x + s * 0.4, y - s * 0.5 * f);
        ctx.closePath();
      }
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = A().outline;
      ctx.stroke();
      ctx.fillStyle = C.bone;
      ctx.fill();
    },
    body(ctx, r) {
      const C = A().voidPriest;
      robe(ctx, r, C, 6);
      for (const s of [-1, 1]) { // weite Glockenärmel mit hellem Saum
        shape(ctx, r, [[0, s * 0.56], [0.6, s * 0.52], [1.02, s * 0.56], [0.92, s * 1.06], [0.4, s * 0.98], [-0.1, s * 0.9]], C.robe);
        stroke(ctx, r, [[1.0, s * 0.6], [0.92, s * 1.02]], C.trim, 2.4);
      }
      shape(ctx, r, [[0.62, 0.3], [0.1, 0.76], [-0.4, 0.6], [-0.4, -0.6], [0.1, -0.76], [0.62, -0.3]], C.trim); // Schulterkragen
      shape(ctx, r, [[0.5, 0.24], [0.06, 0.6], [-0.3, 0.5], [-0.3, -0.5], [0.06, -0.6], [0.5, -0.24]], C.robeLo, 0);
      hood(ctx, r, C);
      disc(ctx, r * 0.3, 0, r * 0.34, r * 0.34, A().outline, 0); // große leere Kapuze
      eyes(ctx, r, 0.4, 0.18, 0.22, C.eye);
      disc(ctx, r * 0.4, 0, r * 0.07, r * 0.07, C.eye, 0); // drittes Auge
    },
  };

  // ---------- Mini-Bosse der Hauptwelten (0.7 G2, Vorlage 6) ----------
  // Klar größer und reicher als normale Gegner, Masse innerhalb des Radius, nur Waffen und Beine ragen bis ≈ 1,6 r hinaus.
  // Alle drei mit feinem hellem Rand (RIMMED), damit sie auch im Schattenreich vom Boden abstehen. Turm-Mini-Bosse: js/entities/bossVisuals.js.
  function rock(ctx, r, pts, C) { // kantiger Felsbrocken: helle Oberseite, dunklere Flanke (Fächer über die zweite Hälfte der Ecken)
    shape(ctx, r, pts, C.stoneHi);
    let cx = 0, cy = 0;
    for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; }
    const h = Math.ceil(pts.length / 2);
    shape(ctx, r, [[cx, cy]].concat(pts.slice(h), [pts[0]]), C.stone, 0);
  }
  function lumps(ctx, r, cx, rx, ry, n, bulge, fill, a0, a1) { // weicher, knubbeliger Rand (Moos)
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n, x = (cx + Math.cos(a) * rx) * r, y = Math.sin(a) * ry * r;
      if (!i) ctx.moveTo(x, y);
      else {
        const m = a - ((a1 - a0) / n) * 0.5;
        ctx.quadraticCurveTo((cx + Math.cos(m) * rx * bulge) * r, Math.sin(m) * ry * bulge * r, x, y);
      }
    }
    ctx.closePath();
    paint(ctx, fill);
  }
  // Riesentroll: Steinhaut, knubbeliger Moosmantel mit Felsbrocken über Rücken und Schultern, grünes Gesicht unter steinerner Stirn,
  // Hauer, schwere Holzkeule vorn rechts (verdeckt das Gesicht nicht)
  const giantTroll = {
    motion(ctx, r, t) { // schwerer, stampfender Gang
      ctx.rotate(Math.sin(t * 4) * 0.05);
    },
    body(ctx, r) {
      const C = A().giantTroll;
      disc(ctx, -r * 0.2, 0, r * 0.8, r * 0.9, C.stone); // breiter Steinrücken
      limb(ctx, r, [[0.05, -0.84], [0.6, -0.96], [1.0, -0.62]], C.stone, r * 0.36); // linker Arm hängt schwer nach vorn
      limb(ctx, r, [[0.05, 0.84], [0.56, 0.96], [0.8, 0.76]], C.stone, r * 0.36); // rechter Arm hält die Keule
      for (const s of [-1, 1]) stroke(ctx, r, [[0.3, s * 0.97], [0.58, s * 0.95]], C.stoneLo, 2.4); // Steinfurche
      shape(ctx, r, [[0.84, 0.85], [1.44, 0.72], [1.64, 0.6, 1.55, 0.4], [1.45, 0.19, 1.24, 0.28], [0.76, 0.67]], C.wood); // Keule, Spitze ≤ 1,7 r
      stroke(ctx, r, [[0.88, 0.75], [1.46, 0.49]], C.woodLo, 2.2); // Maserung
      disc(ctx, r * 1.4, r * 0.6, r * 0.07, r * 0.06, C.woodLo, 0); // Astloch
      stroke(ctx, r, [[1.31, 0.78], [1.1, 0.35]], A().outline, 6.4); // Strick um das dicke Ende
      stroke(ctx, r, [[1.31, 0.78], [1.1, 0.35]], C.band, 3.2);
      disc(ctx, r * 0.8, r * 0.76, r * 0.25, r * 0.24, C.stone, 2.2); // Fäuste
      disc(ctx, r * 1.02, -r * 0.62, r * 0.27, r * 0.25, C.stone, 2.2);
      stroke(ctx, r, [[1.16, -0.74], [1.22, -0.52]], C.stoneLo, 1.8); // Knöchel
      stroke(ctx, r, [[0.94, 0.9], [1.0, 0.68]], C.stoneLo, 1.8);
      lumps(ctx, r, -0.26, 0.76, 0.98, 9, 1.22, C.moss, 0.85, TAU - 0.85); // Moosmantel über Rücken und Schultern
      for (const s of [-1, 1]) stroke(ctx, r, [[-0.16, s * 0.3], [-0.56, s * 0.58, -0.86, s * 0.44]], C.mossLo, 2.8);
      stroke(ctx, r, [[-0.36, 0], [-1.0, 0]], C.mossLo, 2.8);
      ctx.globalAlpha = 0.6; // hellere Moosflecken, weich
      disc(ctx, -r * 0.5, -r * 0.5, r * 0.2, r * 0.12, C.mossHi, 0, 0.6);
      disc(ctx, -r * 0.34, r * 0.5, r * 0.18, r * 0.11, C.mossHi, 0, -0.5);
      disc(ctx, -r * 0.24, -r * 0.14, r * 0.14, r * 0.09, C.mossHi, 0, 0.2);
      ctx.globalAlpha = 1;
      rock(ctx, r, [[0.18, -0.66], [0.1, -0.98], [-0.2, -1.06], [-0.38, -0.82], [-0.2, -0.6]], C); // Brocken auf den Schultern
      rock(ctx, r, [[0.14, 0.66], [0.06, 0.98], [-0.24, 1.04], [-0.4, 0.8], [-0.18, 0.6]], C);
      rock(ctx, r, [[-0.46, -0.18], [-0.62, -0.42], [-0.9, -0.36], [-0.94, -0.06], [-0.66, 0.04]], C); // Brocken im Rückenmoos
      rock(ctx, r, [[-0.58, 0.24], [-0.8, 0.16], [-0.92, 0.4], [-0.7, 0.52]], C);
      mirror(ctx, r, [[0.5, 0.34], [0.34, 0.62, 0.1, 0.8], [0.22, 0.5, 0.3, 0.28]], C.skin); // spitze Ohren seitlich nach hinten
      shape(ctx, r, [[1.0, 0], [1.0, 0.32, 0.76, 0.42], [0.46, 0.48, 0.3, 0.3], [0.22, 0], [0.3, -0.3], [0.46, -0.48, 0.76, -0.42], [1.0, -0.32, 1.0, 0]], C.skin); // tief vorgeschobener Kopf
      shape(ctx, r, [[0.6, 0.36], [0.66, 0.2], [0.56, 0.11], [0.66, 0], [0.56, -0.11], [0.66, -0.2], [0.6, -0.36], [0.34, -0.38], [0.18, 0, 0.34, 0.38]], C.stone, 1.8); // Steinstirn mit Zacken
      lumps(ctx, r, 0.3, 0.12, 0.16, 5, 1.35, C.moss, 0, TAU); // Moosbüschel auf dem Kopf
      stroke(ctx, r, [[0.74, 0.32], [0.9, 0.08]], C.skinLo, 1.6);
      stroke(ctx, r, [[0.74, -0.32], [0.9, -0.08]], C.skinLo, 1.6);
      mirror(ctx, r, [[0.88, 0.12], [1.16, 0.26], [0.9, 0.31]], C.tusk, 1.4); // Hauer nach vorn
      eyes(ctx, r, 0.74, 0.2, 0.2, C.eye);
    },
  };

  // Spinnenkönigin: viel größer als die Giftspinne, Gelege aus hellen Eiern vorn auf dem Hinterleib, Dornenkranz am Rand,
  // grünes Kronenzeichen statt Stern, kleine Knochenkrone auf dem Vorderleib, dicke Beine mit Kniedornen
  const spiderQueen = moving(10, {
    under(ctx, r, t) {
      const C = A().spiderQueen;
      const legW = Math.max(2.6, r * 0.15);
      for (let part = 0; part < 3; part++) { // Beine, grüne Spitzen, Kniedornen
        ctx.beginPath();
        for (let side = -1; side <= 1; side += 2) {
          for (let k = 0; k < 4; k++) {
            const w = Math.sin(t * 10 + k * 1.3 + (side > 0 ? 1.5 : 0)) * 0.12;
            const a = side * (0.55 + k * 0.55 + w);
            const ca = Math.cos(a), sa = Math.sin(a);
            const kx = r * 0.2 + ca * r * 0.84, ky = sa * r * 0.84; // Fußspitzen ≤ 1,45 r (art-director)
            const ex = kx + Math.cos(a * 0.8) * r * 0.42, ey = ky + sa * r * 0.34;
            if (part === 0) { ctx.moveTo(r * 0.25, side * r * 0.2); ctx.lineTo(kx, ky); ctx.lineTo(ex, ey); }
            else if (part === 1) { ctx.moveTo(kx + (ex - kx) * 0.5, ky + (ey - ky) * 0.5); ctx.lineTo(ex, ey); }
            else { ctx.moveTo(kx - sa * r * 0.08, ky + ca * r * 0.08); ctx.lineTo(kx + ca * r * 0.26, ky + sa * r * 0.26); ctx.lineTo(kx + sa * r * 0.08, ky - ca * r * 0.08); ctx.closePath(); }
          }
        }
        if (part === 0) liveStroke(ctx, C.leg, legW);
        else if (part === 1) { ctx.lineCap = 'round'; ctx.lineWidth = legW * 0.72; ctx.strokeStyle = C.tip; ctx.stroke(); }
        else paint(ctx, C.spike, 0.7);
      }
    },
    body(ctx, r) {
      const C = A().spiderQueen;
      for (let k = 0; k < 7; k++) { // Dornenkranz am hinteren Rand
        const a = Math.PI - 1.25 + (k * 2.5) / 6, ca = Math.cos(a), sa = Math.sin(a);
        const x = -0.55 + ca * 0.72, y = sa * 0.68;
        shape(ctx, r, [[x - sa * 0.11, y + ca * 0.11], [x + ca * 0.28, y + sa * 0.28], [x + sa * 0.11, y - ca * 0.11]], C.spike, 1.6);
      }
      disc(ctx, -r * 0.55, 0, r * 0.8, r * 0.76, C.body); // großer Hinterleib
      disc(ctx, -r * 0.72, -r * 0.3, r * 0.36, r * 0.2, C.hi, 0, -0.25); // matter Glanz
      shape(ctx, r, [[-0.3, 0.36], [-0.8, 0.42], [-0.58, 0.17], [-1.06, 0], [-0.58, -0.17], [-0.8, -0.42], [-0.3, -0.36], [-0.42, 0]], C.mark, 0); // Kronenzeichen
      shape(ctx, r, [[-0.44, 0.12], [-0.68, 0], [-0.44, -0.12], [-0.52, 0]], C.body, 0);
      const egg = (a, d) => { // Gelege: Bogen aus Eiern vorn auf dem Hinterleib
        const x = -0.55 + Math.cos(a) * d, y = Math.sin(a) * d;
        disc(ctx, x * r, y * r, r * 0.15, r * 0.14, C.egg, 1.6);
        disc(ctx, (x + 0.04) * r, (y + 0.05) * r, r * 0.07, r * 0.05, C.eggLo, 0);
      };
      for (const a of [-0.62, 0, 0.62]) egg(a, 0.34);
      for (const a of [-0.92, -0.46, 0, 0.46, 0.92]) egg(a, 0.52);
      mirror(ctx, r, [[0.84, 0.1], [1.14, 0.32, 1.2, 0.08], [1.0, 0.12, 0.88, 0.26]], C.fang, 1.4); // Giftklauen
      disc(ctx, r * 0.42, 0, r * 0.44, r * 0.42, C.body); // Vorderleib
      shape(ctx, r, [[0.56, 0.2], [0.24, 0.26], [0.36, 0.12], [0.12, 0], [0.36, -0.12], [0.24, -0.26], [0.56, -0.2], [0.5, 0]], C.crown, 1.4); // Knochenkrone, Zacken nach hinten
      disc(ctx, r * 0.8, 0, r * 0.22, r * 0.26, C.leg); // Kopf
      eyes(ctx, r, 0.8, 0.2, 0.22, C.eye);
      for (const s of [-1, 1]) { disc(ctx, r * 0.93, s * r * 0.06, r * 0.045, r * 0.045, C.eye, 0); disc(ctx, r * 0.66, s * r * 0.08, r * 0.04, r * 0.04, C.eye, 0); }
    },
  });

  // Ork-Kriegsherr: größer als der Ork-Schläger, zwei Äxte nach außen, Schulterplatten mit Dornen und Schädeln,
  // dunkler Haarkamm, Kriegsbanner von oben als flaches Tuch hinter ihm (weht leicht, mitgebacken)
  const orcWarlord = moving(6, {
    under(ctx, r, t) {
      const C = A().orcWarlord, w = Math.sin(t * 6) * 0.08, w2 = Math.sin(t * 6 + 1.6) * 0.1;
      ctx.beginPath(); // Tuch mit Schwalbenschwanz, bis 1,5 r nach hinten (art-director)
      ctx.moveTo(-r * 0.5, -r * 0.56);
      ctx.quadraticCurveTo(-r * 0.95, -r * (0.58 - w), -r * 1.5, -r * (0.5 - w2));
      ctx.lineTo(-r * 1.26, r * w2 * 0.6);
      ctx.lineTo(-r * 1.5, r * (0.5 + w2));
      ctx.quadraticCurveTo(-r * 0.95, r * (0.58 + w), -r * 0.5, r * 0.56);
      ctx.closePath();
      paint(ctx, C.banner);
      ctx.beginPath(); // dunkler Saum innen
      ctx.moveTo(-r * 0.62, -r * 0.4);
      ctx.quadraticCurveTo(-r * 0.95, -r * (0.4 - w), -r * 1.32, -r * (0.4 - w2));
      ctx.moveTo(-r * 0.62, r * 0.4);
      ctx.quadraticCurveTo(-r * 0.95, r * (0.4 + w), -r * 1.32, r * (0.4 + w2));
      ctx.lineWidth = 2;
      ctx.strokeStyle = C.bannerLo;
      ctx.stroke();
      const ex = -r * 0.98, ey = r * (w + w2) * 0.35; // Schädelzeichen
      disc(ctx, ex, ey, r * 0.17, r * 0.19, C.emblem, 0);
      disc(ctx, ex + r * 0.15, ey, r * 0.08, r * 0.12, C.emblem, 0);
      for (const s of [-1, 1]) disc(ctx, ex + r * 0.02, ey + s * r * 0.08, r * 0.05, r * 0.05, C.banner, 0);
      limb(ctx, r, [[-0.48, -0.64], [-0.48, 0.64]], C.wood, 3.4); // Querstange
      for (const s of [-1, 1]) disc(ctx, -r * 0.48, s * r * 0.68, r * 0.09, r * 0.09, C.trim, 1.6);
    },
    body(ctx, r) {
      const C = A().orcWarlord;
      disc(ctx, -r * 0.16, 0, r * 0.66, r * 0.84, C.armor); // Rumpf in dunklem Leder
      for (const s of [-1, 1]) stroke(ctx, r, [[0.1, s * 0.62], [-0.72, -s * 0.5]], A().outline, 7.4); // Riemenkreuz auf dem Rücken
      for (const s of [-1, 1]) stroke(ctx, r, [[0.1, s * 0.62], [-0.72, -s * 0.5]], C.strap, 4);
      disc(ctx, -r * 0.33, 0, r * 0.17, r * 0.17, C.steel, 1.8); // Beschlag in der Mitte
      disc(ctx, -r * 0.33, 0, r * 0.07, r * 0.07, C.padLo, 0);
      for (const s of [-1, 1]) {
        limb(ctx, r, [[0.05, s * 0.84], [0.5, s * 0.94], [0.8, s * 0.72]], C.skin, r * 0.32); // Arme nach vorn
        stroke(ctx, r, [[0.42, s * 0.82], [0.48, s * 1.06]], C.armor, 3); // Armschiene
        limb(ctx, r, [[0.64, s * 0.76], [1.34, s * 0.6]], C.wood, 3.4); // Axtstiel
        shape(ctx, r, [[1.1, s * 0.66], [1.0, s * 0.94, 1.16, s * 1.1], [1.4, s * 0.98, 1.48, s * 0.78], [1.36, s * 0.62]], C.steel); // Blatt nach außen, ≤ 1,7 r
        stroke(ctx, r, [[1.18, s * 1.02], [1.37, s * 0.94, 1.43, s * 0.79]], C.steelHi, 1.8); // Schneide
        disc(ctx, r * 0.8, s * r * 0.72, r * 0.2, r * 0.2, C.skin, 2); // Faust
      }
      mirror(ctx, r, [[-0.1, 0.7], [-0.3, 1.18], [-0.44, 1.0], [-0.6, 1.16], [-0.62, 0.66]], C.cloth); // zerfetztes Tuch unter den Platten
      mirror(ctx, r, [[0.4, 0.5], [0.46, 1.06, -0.04, 1.2], [-0.56, 1.14, -0.48, 0.52]], C.pad); // Schulterplatten
      for (const s of [-1, 1]) stroke(ctx, r, [[0.3, s * 0.6], [0.32, s * 1.0, -0.06, s * 1.08]], C.padLo, 2.2);
      mirror(ctx, r, [[0.26, 1.08], [0.3, 1.46], [0.06, 1.14]], C.spike, 1.6); // Dornen
      mirror(ctx, r, [[-0.2, 1.16], [-0.36, 1.5], [-0.42, 1.08]], C.spike, 1.6);
      for (const s of [-1, 1]) { // Schädel auf den Platten
        disc(ctx, -r * 0.06, s * r * 0.86, r * 0.2, r * 0.18, C.skull, 1.6);
        shape(ctx, r, [[0.08, s * 0.78], [0.2, s * 0.78], [0.2, s * 0.94], [0.08, s * 0.94]], C.skull, 1.2); // Kiefer
        for (const k of [-1, 1]) disc(ctx, -r * 0.02, s * r * 0.86 + k * r * 0.075, r * 0.05, r * 0.055, C.socket, 0);
      }
      mirror(ctx, r, [[0.32, 0.38], [0.02, 0.66], [0.12, 0.32]], C.skin, 2); // Ohren
      shape(ctx, r, [[0.78, 0], [0.8, 0.4, 0.36, 0.44], [-0.08, 0.42, -0.1, 0], [-0.08, -0.42, 0.36, -0.44], [0.8, -0.4, 0.78, 0]], C.skin);
      stroke(ctx, r, [[0.5, 0.28], [0.62, 0, 0.5, -0.28]], C.skinLo, 1.8); // Stirnfalte
      shape(ctx, r, [[0.58, 0], [0.42, 0.07], [0.3, 0.04], [0.16, 0.1], [0.0, 0.05], [-0.14, 0.1], [-0.42, 0], [-0.14, -0.1], [0.0, -0.05], [0.16, -0.1], [0.3, -0.04], [0.42, -0.07]], C.hair, 1.4); // schmaler Haarkamm bis in den Nacken
      mirror(ctx, r, [[0.66, 0.12], [1.02, 0.22], [0.66, 0.3]], C.tusk, 1.4); // Hauer
      eyes(ctx, r, 0.52, 0.22, 0.2, C.eye);
    },
  });

  const RIMMED = { hellhound, fireDemon, darkMage, shadowWolf, deathKnight, minotaur, frostWitch, necromancer, shadowAssassin, voidPriest, giantTroll, spiderQueen, orcWarlord };
  const forms = { slime, smallSlime, goblin, goblinArcher, giantRat, poisonSpider, shadowWolf, bloodBat, harpy, orcBrute, minotaur, zombie, deathKnight, fireImp, fireDemon, hellhound, darkMage, skeletonWarrior, skeletonArcher, frostWitch, iceGolem, necromancer, vampire, shadowAssassin, voidPriest, giantTroll, spiderQueen, orcWarlord };
  for (const id in RIMMED) forms[id] = rimmed(id, RIMMED[id]);
  G.enemyForms = Object.freeze(forms);
})();
